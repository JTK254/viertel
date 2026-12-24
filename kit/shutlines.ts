// Narrow strips on the skin of a car: the gaps between its panels, and lines of metal. From a few metres on they are thinner than a pixel and
// would fall apart into dots that flicker with every step. So every corner of such a strip is told how wide the strip is and which way it may
// grow, and engine/paint.ts keeps the line a good pixel wide, only fainter the farther away it is.
import { LAYER } from './materials.ts'
import type { Packed } from './mesh.ts'

/** What a corner belongs to: a dark gap, a line of metal or a strip of dark plastic. `RIDGE` is added for corners along the middle of a line,
 *  which stay where they are. `LIP`: where the paint bends down into a gap; it stays as well, and only its bend goes. */
export const GAP = 1,
  METAL = 2,
  DARK = 3,
  RIDGE = 4,
  LIP = RIDGE
/** Metres that the last byte of a corner reaches to. Wider strips are no lines. */
export const WIDEST = 0.0255
/** Widest single facet of a line, how far it may lie off the skin, and the edge of the cells for looking things up, metres. */
const FACET = 0.0115,
  OFF = 0.005,
  CELL = 0.05
type V3 = [number, number, number]
const dot = (a: ArrayLike<number>, b: ArrayLike<number>) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  add = (a: V3, b: V3, k: number): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  long = (a: V3) => Math.hypot(a[0], a[1], a[2]),
  unit = (a: V3): V3 => add([0, 0, 0], a, 1 / (long(a) || 1))

/** Four bytes per corner: what it belongs to (0 for whatever is no line), the way across the line towards this corner, folded into two bytes,
 *  and the width of the whole line. Gaps get the colour of the body, because that is what they fade into, and all lines its gloss. */
export function shutLines({ pos, nor, col, idx }: Packed): Uint8Array {
  const n = pos.length / 3,
    out = new Uint8Array(n * 4),
    at = (i: number): V3 => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]],
    faces = (i: number): V3 => unit([nor[i * 4], nor[i * 4 + 1], nor[i * 4 + 2]]),
    /** Corners of one line point to one of them. */ root = Int32Array.from({ length: n }, (_, i) => i),
    head = (i: number) => {
      while (root[i] !== i) i = root[i] = root[root[i]]
      return i
    },
    strips: { c: number[]; high: number; kind: number }[] = [],
    /** Corners of dark plastic that is wider than a line: sills, cladding, aprons. */ broad: number[] = [],
    /** Narrow strips of paint. */ thin: { c: number[]; wide: number }[] = [],
    skin: { c: number[]; o: V3; u: V3; v: V3; f: V3 }[] = []
  for (let t = 0; t < idx.length; t += 3) {
    const c = [idx[t], idx[t + 1], idx[t + 2]],
      rgb = col.subarray(c[0] * 4, c[0] * 4 + 3),
      low = Math.min(...rgb),
      high = Math.max(...rgb),
      gloss = col[c[0] * 4 + 3] === LAYER.lacquer,
      kind = !gloss && high < 24 ? GAP : !gloss && high < 40 ? DARK : gloss && low > 90 && low > high * 0.85 ? METAL : 0
    if (!kind) continue
    const [o, p, q] = c.map(at),
      [u, v] = [sub(p, o), sub(q, o)],
      f = cross(u, v),
      wide = long(f) / Math.max(long(u), long(v), long(sub(u, v)), 1e-6)
    const line = wide > 5e-4 && wide < FACET && long(f) > 2 * wide * wide
    if (low === 255) {
      skin.push({ c, o, u, v, f })
      if (line) thin.push({ c, wide })
    } else if (line) {
      strips.push({ c, high: wide, kind })
      for (const i of c) root[head(i)] = head(c[0])
    } else if (kind === DARK && wide >= FACET) broad.push(...c)
  }
  // cladding is cut into narrow triangles here and there, and would tear if these moved
  const cladding = new Set(broad.map(head))
  // how much of every line lies on the skin, and how far along it: dark or bright strips elsewhere are bars, seals and lamps, and what only
  // stands on it with one end is a rod, like the aerial, which has no paint around it to fade into
  const cells = new Map<number, number[]>(),
    key = (x: number, y: number, z: number) => (Math.floor(x) + 512) * 1048576 + (Math.floor(y) + 512) * 1024 + Math.floor(z) + 512,
    corners = [...new Set(strips.flatMap(s => s.c))],
    lies = new Map<
      number,
      {
        all: number
        on: number
        /** Its box and that of its corners on the skin, as furthest ways to all six sides. */ box: number[]
        foot: number[]
      }
    >(),
    stretch = (b: number[], p: V3) => p.forEach((v, k) => ((b[k] = Math.max(b[k], v)), (b[k + 3] = Math.max(b[k + 3], -v)))),
    reach = (b: number[]) => Math.max(0, Math.hypot(b[0] + b[3], b[1] + b[4], b[2] + b[5]))
  for (const i of corners) cells.set(key(pos[i * 3] / CELL, pos[i * 3 + 1] / CELL, pos[i * 3 + 2] / CELL), [])
  skin.forEach(({ c }, t) => {
    const p = c.map(at),
      [lo, hi] = [-OFF, OFF].map(d => [0, 1, 2].map(k => Math.floor((Math[d < 0 ? 'min' : 'max'](p[0][k], p[1][k], p[2][k]) + d) / CELL)))
    for (let x = lo[0]; x <= hi[0]; x++)
      for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) cells.get(key(x, y, z))?.push(t)
  })
  for (const i of corners) {
    const p = at(i),
      l = lies.get(head(i)) ?? { all: 0, on: 0, box: Array(6).fill(-1e3), foot: Array(6).fill(-1e3) }
    lies.set(head(i), l)
    l.all++
    stretch(l.box, p)
    if (
      !cells.get(key(p[0] / CELL, p[1] / CELL, p[2] / CELL))!.some(t => {
        const { o, u, v, f } = skin[t],
          w = sub(p, o),
          a = dot(f, f),
          b = dot(cross(w, v), f) / a,
          g = dot(cross(u, w), f) / a
        return Math.abs(dot(w, f)) < OFF * Math.sqrt(a) && Math.min(b, g, 1 - b - g) > -0.03 && dot(faces(i), f) > 0.3 * Math.sqrt(a)
      })
    )
      continue
    l.on++
    stretch(l.foot, p)
  }
  // `way`: outwards, which cancels out on a ridge between two facets
  const ends = new Map<number, { way: V3; high: number; times: number; kind: number }>()
  for (const { c, high, kind } of strips) {
    const { all, on, box, foot } = lies.get(head(c[0]))!
    if (kind === DARK && cladding.has(head(c[0]))) continue
    if (on < all * (kind === GAP ? 0.6 : 0.3) || reach(foot) < reach(box) / 2) continue
    // the shortest side of the triangle goes across the strip; its third corner lies on the side of the one that leans like it, or of the nearer one
    const p = c.map(at),
      far = (a: number, b: number) => long(sub(p[a], p[b])),
      [a, b, r] = [[0, 1, 2], [1, 2, 0], [2, 0, 1]].sort((x, y) => far(x[0], x[1]) - far(y[0], y[1]))[0], // prettier-ignore
      way = unit(sub(p[a], p[b])),
      lean = dot(faces(c[r]), sub(faces(c[a]), faces(c[b])))
    for (const [i, k] of [
      [a, 1],
      [b, -1],
      [r, (Math.abs(lean) > 0.05 ? lean > 0 : far(r, a) < far(r, b)) ? 1 : -1],
    ]) {
      let e = ends.get(c[i])
      if (!e) ends.set(c[i], (e = { way: [0, 0, 0], high: 0, times: 0, kind }))
      e.way = add(e.way, way, k)
      e.high += high
      e.times++
    }
  }
  /** Which way the skin faces around a corner: the slopes on both sides of a ridge cancel out. */
  const around = new Map<number, V3>(),
    face = (of: Map<number, V3>, i: number) => unit(of.get(i) ?? [0, 0, 0]),
    flat = (a: V3, up: V3) => add(a, up, -dot(a, up))
  for (const { c } of strips) for (const i of c) for (const k of c) around.set(i, add(around.get(i) ?? [0, 0, 0], faces(k), 1))
  const mid = new Set([...ends].filter(([i, e]) => e.kind !== GAP && long(flat(e.way, face(around, i))) < e.times * 0.5).map(([i]) => i)),
    /** The same under a rim, where only the ridge beside it knows. */ under = new Map<number, V3>(),
    lines = new Map<number, { rim: number; ridges: number; wide: number; across: number }>()
  for (const { c } of strips)
    for (const r of c) if (mid.has(r)) for (const i of c) if (!mid.has(i)) under.set(i, add(under.get(i) ?? [0, 0, 0], faces(r), 1))
  for (const [i, e] of ends) {
    const l = lines.get(head(i)) ?? { rim: 0, ridges: 0, wide: 0, across: 0 }
    lines.set(head(i), l)
    l.wide = Math.max(l.wide, e.high / e.times)
    l[mid.has(i) ? 'ridges' : 'rim']++
    // a facet slopes, but the line lies along the skin, and there it grows
    e.way = mid.has(i) ? [0, 0, 0] : flat(unit(e.way), face(under, i))
    l.across += long(e.way)
  }
  // on a ridge both ways are right
  for (const { c } of strips)
    for (const r of c)
      if (mid.has(r))
        for (const i of c) {
          const [to, e] = [ends.get(i)?.way, ends.get(r)!]
          if (to && !mid.has(i)) e.way = add(e.way, to, dot(e.way, to) < 0 ? -1 : 1)
        }
  for (const [i, e] of ends) {
    const { rim, ridges, wide, across } = lines.get(head(i))!,
      facets = 1 + (2 * ridges) / Math.max(1, rim)
    if (wide * facets > WIDEST) continue // all of a line or nothing
    out.set(
      [
        e.kind + (mid.has(i) ? RIDGE : 0),
        ...fold(e.way),
        Math.round(((e.high / e.times) * facets * (across / Math.max(1, rim)) * 255) / WIDEST),
      ],
      i * 4,
    )
    if (e.kind === GAP) col.set([255, 255, 255, LAYER.lacquer], i * 4)
    else col[i * 4 + 3] = LAYER.lacquer
  }
  // the paint beside a gap has corners of its own in the same places
  const spot = (i: number) => at(i).join(),
    rims = new Map([...ends.keys()].filter(i => out[i * 4] === GAP).map(i => [spot(i), i]))
  for (const { c, wide } of thin)
    for (const i of c) {
      const rim = rims.get(spot(i))
      if (rim !== undefined) out.set([LIP, out[rim * 4 + 1], out[rim * 4 + 2], Math.round((wide * 255) / WIDEST)], i * 4)
    }
  return out
}
/** A direction in two bytes: laid onto an octahedron, whose lower half is folded outwards. The shader does the opposite. */
export function fold([x, y, z]: V3): [number, number] {
  const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1,
    [a, b] = z < 0 ? [(1 - Math.abs(y / s)) * (x < 0 ? -1 : 1), (1 - Math.abs(x / s)) * (y < 0 ? -1 : 1)] : [x / s, y / s]
  return [Math.round(a * 127.5 + 127.5), Math.round(b * 127.5 + 127.5)]
}
