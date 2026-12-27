// Tools shared by both houses of the museum: colours, plain walls with things cut out of them, stone laid course by course.
// Everything is in metres of the block, x east and y north; z = 0 lies 60.00 m above sea level, the floor of the museum.
import { front } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, random, type Random } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

export const WHITE: Paint = { mat: 'plaster', tint: '#dedad1' },
  CONCRETE: Paint = { mat: 'plaster', tint: '#d8d4cb' },
  COPING: Paint = { mat: 'stone', tint: '#cbc8c0' },
  BLACK: Paint = { mat: 'paint', tint: '#211f1e' },
  UMBER: Paint = { mat: 'paint', tint: '#2d2523' },
  GRAVEL: Paint = { mat: 'roof-flat', tint: '#6f695f' },
  SLAB: Paint = { mat: 'paving', tint: '#c9c5bb' },
  STEP: Paint = { mat: 'stone', tint: '#b1aea6' },
  STEEL: Paint = { mat: 'metal', tint: '#8f9294' }

/** Rectangle on a wall: from u0, v0 (lower left) to u1, v1. */
export type Rect = readonly [u0: number, v0: number, u1: number, v1: number]
export const span = (a: V2, b: V2) => Math.hypot(b[0] - a[0], b[1] - a[1])
/** Point on the line from a to b, `u` metres from a and `d` metres out of the wall (to the right). */
export const along = (a: V2, b: V2, u: number, d = 0): V2 => {
  const L = span(a, b),
    x = (b[0] - a[0]) / L,
    y = (b[1] - a[1]) / L
  return [a[0] + x * u + y * d, a[1] + y * u - x * d]
}
/** What is left of a rectangle once others are cut out of it. */
export function minus(whole: Rect, cuts: readonly Rect[]): Rect[] {
  let left: Rect[] = [whole]
  for (const c of cuts)
    left = left.flatMap(r => {
      if (c[0] >= r[2] - 1e-6 || c[2] <= r[0] + 1e-6 || c[1] >= r[3] - 1e-6 || c[3] <= r[1] + 1e-6) return [r]
      const lo = Math.max(r[1], c[1]),
        hi = Math.min(r[3], c[3]),
        o: Rect[] = []
      if (lo > r[1] + 1e-6) o.push([r[0], r[1], r[2], lo])
      if (hi < r[3] - 1e-6) o.push([r[0], hi, r[2], r[3]])
      if (c[0] > r[0] + 1e-6) o.push([r[0], lo, c[0], hi])
      if (c[2] < r[2] - 1e-6) o.push([c[2], lo, r[2], hi])
      return o
    })
  return left
}
export const flat = (m: Mesh, f: Face, whole: Rect, cuts: readonly Rect[], p: Paint, d = 0) => {
  m.paint(p)
  for (const r of minus(whole, cuts)) f.panel(m, r[0], r[1], r[2], r[3], d)
}

/**
 * A plain wall, and a hidden second skin a hand's breadth behind it. The sun shines a few centimetres past a wall of one
 * thin sheet, which draws bright lines along its foot and its corners; the skin stops that light. `more` lets it run on
 * past the ends, where the next wall comes towards us.
 */
export function screen(m: Mesh, f: Face, whole: Rect, cuts: readonly Rect[], p: Paint, fine: boolean, more: V2 = [0, 0]) {
  flat(m, f, whole, cuts, p)
  if (fine) skin(m, f, whole, cuts, p, more)
}
export const skin = (m: Mesh, f: Face, w: Rect, cuts: readonly Rect[], p: Paint, more: V2 = [0, 0]) =>
  flat(m, f, [w[0] + (more[0] ? -more[0] : 0.02), w[1], w[2] + (more[1] ? more[1] : -0.02), w[3] - 0.45], cuts, p, -0.25)

/** Moves every edge of a closed ring outwards by its own distance. */
export const grow = (ring: readonly V2[], by: readonly number[]): V2[] =>
  ring.map((p, i) => {
    const n = ring.length,
      a = ring[(i + n - 1) % n],
      b = ring[(i + 1) % n],
      P = along(a, p, 0, by[(i + n - 1) % n]),
      d: V2 = [p[0] - a[0], p[1] - a[1]],
      Q = along(p, b, 0, by[i]),
      e: V2 = [b[0] - p[0], b[1] - p[1]],
      k = d[0] * e[1] - d[1] * e[0]
    if (Math.abs(k) < 1e-3) return Q
    const t = ((Q[0] - P[0]) * e[1] - (Q[1] - P[1]) * e[0]) / k
    return [P[0] + d[0] * t, P[1] + d[1] * t]
  })

/** How a wall is built: height of the courses, length of the stones, their colours with weights, and how far they stand out. */
export type Bond = {
  row: readonly number[]
  len: readonly [number, number]
  mat: 'stone' | 'dressed' | 'rustic' | 'ashlar' | 'plaster'
  tints: readonly (readonly [string, number])[]
  joint: Paint
  out: readonly [number, number]
  /** Rough stones bulge by this much between their edges. */ boss?: number
}
/** The old house above its base: smooth grey-yellow blocks. The look `plaster` has the grain of the tuff; `stone` would draw slabs of its own across the blocks. */
export const ASHLAR: Bond = {
  row: [0.34, 0.34, 0.31],
  len: [0.55, 1.15],
  mat: 'plaster',
  tints: [
    ['#cbc4b1', 9],
    ['#c6beaa', 8],
    ['#d0c9b7', 6],
    ['#bfb7a3', 3],
    ['#cdc1a5', 2],
  ],
  joint: { mat: 'plaster', tint: '#a79f8b' },
  out: [0.01, 0.016],
}
/** Its base: rock-faced blocks. */
export const ROCK: Bond = {
  row: [0.44, 0.38, 0.42],
  len: [0.6, 1.25],
  mat: 'plaster',
  tints: [
    ['#b9b09a', 8],
    ['#b0a792', 7],
    ['#c0b7a1', 5],
    ['#a59c88', 4],
    ['#bdac8c', 2],
  ],
  joint: { mat: 'plaster', tint: '#92897a' },
  out: [0.03, 0.06],
  boss: 0.12,
}
/** Lays a wall stone by stone. Seen from far away it is one plain sheet. */
export function lay(m: Mesh, f: Face, whole: Rect, cuts: readonly Rect[], b: Bond, r: Random, fine: boolean) {
  if (!fine) return flat(m, f, whole, cuts, { mat: b.mat, tint: b.tints[0][0] })
  flat(m, f, whole, cuts, b.joint)
  const g = b.boss ? 0.009 : 0.006
  for (let v = whole[1], i = 0; v < whole[3] - 0.03; i++) {
    let h = Math.min(b.row[i % b.row.length], whole[3] - v)
    if (whole[3] - v - h < 0.12) h = whole[3] - v
    for (let u = whole[0] - r() * b.len[0]; u < whole[2];) {
      const e = u + r.range(b.len[0], b.len[1]),
        tint = r.weighted(b.tints),
        d = r.range(b.out[0], b.out[1]),
        k = r.range(0.95, 1.04)
      for (const q of minus([Math.max(u, whole[0]), v, Math.min(e, whole[2]), v + h], cuts)) {
        const [v0, v1] = [q[1], q[3]],
          // at the end of a wall the stones reach round the corner to meet those of the next one
          u0 = q[0] > whole[0] + 1e-3 ? q[0] + g : q[0] - d,
          u1 = q[2] < whole[2] - 1e-3 ? q[2] - g : q[2] + d
        if (u1 - u0 < 0.05 || v1 - v0 < 0.05) continue
        m.paint({ mat: b.mat, tint, k })
        if (!b.boss) {
          f.panel(m, u0, v0 + g, u1, v1 - g, d)
          continue
        }
        // a rock-faced stone: tidy edges, and between them a surface broken with the hammer
        const n = Math.max(2, Math.round((u1 - u0) / 0.19)),
          rows = 4,
          [w, y] = [(u1 - u0) / n, (v1 - v0 - 2 * g) / (rows - 1)],
          lift = Array.from({ length: rows * (n + 1) }, (_, i) => {
            const [a, c] = [Math.floor(i / (n + 1)), i % (n + 1)]
            return a && c && a < rows - 1 && c < n ? b.boss! * r.range(0.15, 1) : 0
          }),
          up = (a: number, c: number) => lift[Math.min(rows - 1, Math.max(0, a)) * (n + 1) + Math.min(n, Math.max(0, c))],
          jog = Array.from({ length: rows * (n + 1) }, () => r.range(-0.2, 0.2))
        m.sheet(rows, n + 1, (a, c) => {
          const free = a && c && a < rows - 1 && c < n ? jog[a * (n + 1) + c] : 0,
            u = u0 + w * (c + free),
            v = v0 + g + y * (a + free),
            x = ((up(a, c - 1) - up(a, c + 1)) / w) * 0.95,
            // leaning over further than this, the game takes a face for the underside of a ledge and blackens it with a hard edge
            z = Math.max(-0.5, ((up(a - 1, c) - up(a + 1, c)) / y) * 0.95),
            l = Math.hypot(1, x, z)
          return {
            p: f.at(u, v, d + up(a, c)),
            n: [0, 1, 2].map(k => (f.n[k] + f.t[k] * x + f.b[k] * z) / l) as unknown as V3,
            u,
            v,
          }
        })
      }
      u = e
    }
    v += h
  }
}
/** The new house: big pale blocks, a warmer one now and then, tooled all over in rough strokes that run level. */
const SPLIT = {
  /** Heights of the courses, counted from the lower edge of the upper storeys so that they meet round every corner. */ row: [
    0.4, 0.3, 0.4, 0.4, 0.3, 0.4, 0.4,
  ],
  from: 4.2,
  len: [1.1, 1.5, 1.9, 2.3],
  tints: [
    ['#ddd2ba', 6],
    ['#d8ccb1', 5],
    ['#e2d8c3', 4],
    ['#dbcca9', 1],
    ['#d4cab5', 3],
  ] as [string, number][],
  joint: { mat: 'stone', tint: '#bdb299' } as Paint,
}
/** One block: every stroke of the tool leaves a ledge that leans out at its foot and catches the light. */
function tooled(m: Mesh, f: Face, [u0, v0, u1, v1]: Rect, tint: string, r: Random) {
  const n = Math.max(1, Math.round((v1 - v0) / 0.1))
  // the same stone behind the strokes, so that only the joints between blocks are drawn as lines
  f.panel(m, u0, v0, u1, v1, 0.005, { mat: 'stone', tint, k: 0.9 })
  let lo = v0
  for (let i = 0; i < n; i++) {
    const hi = i + 1 < n ? v0 + ((v1 - v0) * (i + 1 + r.range(-0.24, 0.24))) / n : v1
    for (let u = u0; u < u1 - 1e-4;) {
      let e = u + r.range(0.3, 0.9)
      if (u1 - e < 0.28) e = u1
      const top = r.range(0.006, 0.018),
        foot = top + (r.chance(0.2) ? 0.002 : r.range(0.008, 0.024))
      m.face([f.at(u, lo, foot), f.at(e, lo, foot), f.at(e, hi, top), f.at(u, hi, top)], { mat: 'stone', tint, k: r.range(0.98, 1.025) })
      u = e
    }
    lo = hi
  }
}
const blocks = new Map<string, Part>()
/** Whole blocks are cut once, in a few sizes and shades, and used again and again; only those at edges are cut to fit. */
function block(h: number, L: number, tint: string, no: number): Part {
  const key = `${h}/${L}/${tint}/${no}`
  let p = blocks.get(key)
  if (!p) {
    p = new Part()
    tooled(p.m, front(), [0.005, 0.005, L - 0.005, h - 0.005], tint, random(key))
    blocks.set(key, p)
  }
  return p
}
/** Lays a wall of the new house. Seen from far away it is one plain sheet. */
export function split(p: Part, f: Face, whole: Rect, cuts: readonly Rect[], r: Random, fine: boolean) {
  if (!fine) return flat(p.m, f, whole, cuts, { mat: 'stone', tint: SPLIT.tints[0][0], k: 0.97 })
  flat(p.m, f, whole, cuts, SPLIT.joint)
  skin(p.m, f, whole, cuts, SPLIT.joint)
  const round = SPLIT.row.reduce((s, h) => s + h, 0)
  let v = SPLIT.from - Math.ceil((SPLIT.from - whole[1]) / round) * round
  for (let i = 0; v < whole[3] - 0.03; i++) {
    const h = SPLIT.row[i % SPLIT.row.length],
      lo = Math.max(v, whole[1]),
      hi = whole[3] - v - h < 0.1 ? whole[3] : v + h
    if (hi - lo > 0.03)
      for (let u = whole[0] - r() * SPLIT.len[1]; u < whole[2] - 0.02;) {
        const L = r.pick(SPLIT.len),
          e = u + L,
          tint = r.weighted(SPLIT.tints),
          no = Math.floor(r() * 3),
          left = minus([Math.max(u, whole[0]), lo, Math.min(e, whole[2]), hi], cuts),
          q = left[0]
        if (left.length === 1 && Math.abs(q[2] - q[0] - L) < 1e-6 && Math.abs(q[3] - q[1] - h) < 1e-6) p.on(f, block(h, L, tint, no), u, v)
        else
          for (const q of left) {
            // at the end of a wall the stones reach round the corner to meet those of the next one
            const cut: Rect = [
              q[0] > whole[0] + 1e-3 ? q[0] + 0.005 : q[0] - 0.02,
              q[1] + 0.005,
              q[2] < whole[2] - 1e-3 ? q[2] - 0.005 : q[2] + 0.02,
              q[3] - 0.005,
            ]
            if (cut[2] - cut[0] > 0.03 && cut[3] - cut[1] > 0.02) tooled(p.m, f, cut, tint, r)
          }
        u = e
      }
    v += h
  }
}
/** The four sides of an opening, from depth d0 in the wall to d1 at its front. `skip` leaves out b(ottom), t(op), l(eft) or r(ight). */
export function reveal(m: Mesh, f: Face, q: Rect, d0: number, d1: number, p: Paint, skip = '') {
  const [u0, v0, u1, v1] = q
  m.paint(p)
  if (!skip.includes('b')) m.face([f.at(u0, v0, d1), f.at(u1, v0, d1), f.at(u1, v0, d0), f.at(u0, v0, d0)])
  if (!skip.includes('t')) m.face([f.at(u1, v1, d1), f.at(u0, v1, d1), f.at(u0, v1, d0), f.at(u1, v1, d0)])
  if (!skip.includes('l')) m.face([f.at(u0, v1, d1), f.at(u0, v0, d1), f.at(u0, v0, d0), f.at(u0, v1, d0)])
  if (!skip.includes('r')) m.face([f.at(u1, v0, d1), f.at(u1, v1, d1), f.at(u1, v1, d0), f.at(u1, v0, d0)])
}
export const PANE: WindowLook = {
  w: 1,
  h: 1,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame: '#262322',
  fw: 0.07,
  deep: 0,
  arch: 0,
  room: 'hall',
}
/** Glass set `d` out of the wall plane (negative: behind it). */
export const glaze = (p: Part, f: Face, q: Rect, d: number, look: Partial<WindowLook> = {}, seed = 0.3) =>
  p.panes.add(f, q[0], q[1], q[2], q[3], d, { ...PANE, ...look, w: q[2] - q[0], h: q[3] - q[1] }, seed)

/** A wall being built, as a part of its own: inside it u runs from 0 to L and v is the height over z = 0. */
export type Wall = { p: Part; m: Mesh; f: Face; L: number; r: Random }
/** Builds a wall from a to b, with the outside on its right, and hangs it into the house. */
export function raise(out: Part, a: V2, b: V2, seed: string, make: (w: Wall, L: number) => void) {
  const p = new Part(),
    L = span(a, b)
  make({ p, m: p.m, f: front(), L, r: random(seed) }, L)
  out.on(new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]), p, 0, 0)
}
/** Flat polygon at height z, seen from above or, with `down`, from below. */
export const deck = (m: Mesh, ring: readonly V2[], z: number, p: Paint, down = false, holes: readonly (readonly V2[])[] = []) => {
  const at = (q: V2): V3 => [q[0], q[1], z]
  m.face(
    down ? ring.map(at).reverse() : ring.map(at),
    p,
    holes.map(h => h.map(at)),
  )
}
