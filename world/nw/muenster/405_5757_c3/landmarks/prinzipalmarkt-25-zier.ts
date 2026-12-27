// Carved work of Prinzipalmarkt 25 and 26: cornices that step round pilasters, capitals, strapwork, scrolls, pierced fans, columns.
// Everything is drawn on the front as a sheet of paper (F: u to the right, v up, d out to the street), in the metres read off the photos.
// What sits ten metres up is cheap on purpose: from the street one sees its light and shade, not its underside.
import { Part } from '../../../../../kit/landmark.ts'
import { cross, dot, type Mesh, type Paint, sub, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { box, type Face, lathe, mitres, random, sweep } from '../../../../../kit/shapes.ts'
import { F } from './markt-parts.ts'

/** The same paint, darker or lighter: hollows and freshly cut stones. */
export const tone = (p: Paint, k: number): Paint => (typeof p === 'object' ? { ...p, k: (p.k ?? 1) * k } : { mat: p, k })
const area = (r: readonly V2[]) => r.reduce((s, a, i) => s + a[0] * r[(i + 1) % r.length][1] - a[1] * r[(i + 1) % r.length][0], 0)
/** Flat shape on the front, whichever way round it was written down. */
export function flat(m: Mesh, ring: readonly V2[], d: number, p?: Paint, holes: readonly (readonly V2[])[] = []) {
  m.face(
    (area(ring) < 0 ? [...ring].reverse() : ring).map(q => F.at(q[0], q[1], d)),
    p,
    holes.map(h => h.map(q => F.at(q[0], q[1], d))),
  )
}
/** Face that has to look towards `out`. */
export function toward(m: Mesh, q: V3[], out: V3, p?: Paint) {
  m.face(dot(cross(sub(q[1], q[0]), sub(q[2], q[0])), out) < 0 ? [...q].reverse() : q, p)
}
/** Bar before a wall without its hidden sides: an upright one shows its flanks, a lying one its upper and lower side. */
export function bar(m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, d0: number, d1: number, p?: Paint) {
  if (p) m.paint(p)
  f.panel(m, u0, v0, u1, v1, d1)
  if (v1 - v0 > u1 - u0) {
    m.face([f.at(u0, v0, d0), f.at(u0, v0, d1), f.at(u0, v1, d1), f.at(u0, v1, d0)])
    m.face([f.at(u1, v0, d1), f.at(u1, v0, d0), f.at(u1, v1, d0), f.at(u1, v1, d1)])
  } else {
    m.face([f.at(u0, v0, d0), f.at(u1, v0, d0), f.at(u1, v0, d1), f.at(u0, v0, d1)])
    m.face([f.at(u0, v1, d1), f.at(u1, v1, d1), f.at(u1, v1, d0), f.at(u0, v1, d0)])
  }
}
/** Pane with lead bars, across and down. The window shader draws every bar 2.6 cm wide; told that the pane is `k` times as large as it is, it draws them as thin as lead. */
export function leaded(
  out: Part,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  d: number,
  bars: readonly [number, number],
  seed: number,
  k = 2.2,
) {
  const { uv, dim } = out.panes,
    [a, b] = [uv.length, dim.length]
  out.panes.add(
    F,
    u0,
    v0,
    u1,
    v1,
    d,
    {
      w: u1 - u0,
      h: v1 - v0,
      sill: 0,
      sashes: 1,
      transom: 0,
      bars: [bars[0], bars[1]],
      frame: '#2e2e2c',
      fw: 0.012,
      deep: 0.2,
      arch: 0,
      room: 'office',
    },
    seed,
  )
  for (let i = a; i < uv.length; i++) uv[i] *= k
  for (let i = b; i < dim.length; i += 4) {
    dim[i] *= k
    dim[i + 1] *= k
  }
}
/** Part of a circle, from angle a0 to a1 in degrees. */
export const bow = (u: number, v: number, r: number, a0: number, a1: number, n: number): V2[] =>
  Array.from({ length: n + 1 }, (_, i): V2 => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180
    return [u + Math.cos(a) * r, v + Math.sin(a) * r]
  })

/** Adds a part a second time, mirrored at the upright line u = mid: the left half of a gable makes the right one. */
export function mirrored(to: Mesh, from: Mesh, mid: number) {
  const first = to.verts
  for (let i = 0; i < from.verts; i++) {
    const k = to.vert(2 * mid - from.pos[i * 3], from.pos[i * 3 + 1], from.pos[i * 3 + 2], 0, 0, 0, -from.uv[i * 2], from.uv[i * 2 + 1])
    to.uv.set([-from.uv[i * 2], from.uv[i * 2 + 1]], k * 2)
    to.nor.set([-from.nor[i * 4], from.nor[i * 4 + 1], from.nor[i * 4 + 2], from.nor[i * 4 + 3]], k * 4)
    to.col.set(from.col.subarray(i * 4, i * 4 + 4), k * 4)
  }
  for (let i = 0; i < from.inds; i += 3) to.tri(first + from.idx[i], first + from.idx[i + 2], first + from.idx[i + 1])
}

// ---- arches --------------------------------------------------------------------------------------------
/** A round arch: its middle, its radius, the height of its middle and of the slab it stands on. */
export type Bow = { c: number; r: number; v: number; foot: number }
/** Outline of a wall above its arches, from the lower left corner to the lower right one. */
export const arcade = (L: number, bows: readonly Bow[], n: number, grow = 0): V2[] => [
  [0, bows[0].foot],
  ...bows.flatMap((b): V2[] => [[b.c - b.r - grow, b.foot], ...bow(b.c, b.v, b.r + grow, 180, 0, n), [b.c + b.r + grow, b.foot]]),
  [L, bows[bows.length - 1].foot],
]
/** The stones of such an arch: they lie flush in the wall, their front edge is cut off, and they reach through the wall. `lo` and `hi` bound the ring where two arches meet on one column, `span` says between which angles the edge is cut, `vary` how much the stones differ. */
export function voussoirs(
  m: Mesh,
  b: Bow,
  o: {
    w: number
    t: number
    n: number
    cut: number
    span: V2
    vary?: number
    p: Paint
    edge?: Paint
    joint?: Paint
    lo: number
    hi: number
    seed: number
  },
) {
  const { w, t, n, cut, p, lo, hi } = o,
    r = random(`bogen${o.seed}`),
    k = n * 2,
    side = (u: number) => Math.min(hi, Math.max(lo, u)),
    [a, c, e] = [
      bow(b.c, b.v, b.r, 180, 0, k),
      bow(b.c, b.v, b.r + cut, 180, 0, k),
      bow(b.c, b.v, b.r + w, 180, 0, k).map((q): V2 => [side(q[0]), q[1]]),
    ],
    lip = 0.004
  for (let i = 0; i < k; i++) {
    // the cut runs out a hand above the slab
    const on = (j: number) => (180 - (180 * j) / k > o.span[0] && 180 - (180 * j) / k < o.span[1] ? 1 : 0),
      f0 = on(i),
      f1 = on(i + 1),
      c0 = f0 ? c[i] : a[i],
      c1 = f1 ? c[i + 1] : a[i + 1],
      q = tone(p, 1 - r.range(-0.4, 0.7) * (o.vary ?? 0.14))
    if (i % 2 === 0) m.paint(q)
    m.face([F.at(...c0, lip), F.at(...c1, lip), F.at(...e[i + 1], lip), F.at(...e[i], lip)])
    if (f0 || f1) {
      if (o.edge) m.paint(o.edge)
      m.face([F.at(...a[i], f0 ? -cut : lip), F.at(...a[i + 1], f1 ? -cut : lip), F.at(...c1, lip), F.at(...c0, lip)])
      if (o.edge) m.paint(p)
    }
    m.face([F.at(...a[i], f0 ? -cut : lip), F.at(...a[i], -t), F.at(...a[i + 1], -t), F.at(...a[i + 1], f1 ? -cut : lip)])
  }
  if (o.joint) {
    m.paint(o.joint)
    for (let i = 2; i < k; i += 2) {
      const l = Math.hypot(e[i][0] - c[i][0], e[i][1] - c[i][1]) / 0.006,
        [x, y] = [(e[i][1] - c[i][1]) / l, (c[i][0] - e[i][0]) / l]
      m.face([
        F.at(c[i][0] - x, c[i][1] - y, lip + 0.002),
        F.at(c[i][0] + x, c[i][1] + y, lip + 0.002),
        F.at(e[i][0] + x, e[i][1] + y, lip + 0.002),
        F.at(e[i][0] - x, e[i][1] - y, lip + 0.002),
      ])
    }
  }
  if (b.v - b.foot < 0.01) return
  m.paint(p)
  for (const s of [-1, 1]) {
    const [u, x] = [b.c + s * b.r, side(b.c + s * (b.r + w))]
    F.panel(m, Math.min(u, x), b.foot, Math.max(u, x), b.v, lip)
    toward(m, [F.at(u, b.foot, lip), F.at(u, b.v, lip), F.at(u, b.v, -t), F.at(u, b.foot, -t)], [-s, 0, 0])
  }
}

// ---- mouldings -----------------------------------------------------------------------------------------
export type Cornice = {
  /** Height of its lower edge. */ v: number
  /** Strips it steps round, left to right; the outer ones are its ends. */ strips: readonly V2[]
  step: number
  /** [out of the wall, up], from below. */ profile: readonly V2[]
  /** How far the ends run back round the edges of the wall. */ deep?: number
}
/** A cornice that steps forward over every pilaster, under a cover of dark sheet metal. */
export function stepped(out: Part, o: Cornice, p: Paint, cover: Paint | null, fine: boolean, dirt = 0.5) {
  const { v, strips, step, profile, deep = 0.05 } = o,
    end = profile[profile.length - 1],
    [u0, u1] = [strips[0][0], strips[strips.length - 1][1]]
  if (!fine) {
    F.block(out.m, u0 - end[0], v + end[1] * 0.4, u1 + end[0], v + end[1] + (cover ? 0.03 : 0), 0, step + end[0], p)
    return
  }
  const path = strips.flatMap(([a, b], i): V2[] => [
    [a, i ? 0 : deep],
    [a, -step],
    [b, -step],
    [b, i < strips.length - 1 ? 0 : deep],
  ])
  sweep(out.m, path, profile, v, p, false, false) // open on top where no sheet lies: nobody sees it from above
  if (cover) {
    const [e, z, y] = [step + end[0] + 0.014, v + end[1] + 0.026, Math.max(0, deep - 0.05)]
    sweep(
      out.m,
      path,
      [
        [end[0] - 0.004, end[1] - 0.004],
        [end[0] + 0.014, end[1] + 0.026],
      ],
      v,
      cover,
      false,
      false,
    )
    out.m.face([F.at(u0 - e + step, z, e), F.at(u1 + e - step, z, e), F.at(u1 + e - step, z + 0.02, -y), F.at(u0 - e + step, z + 0.02, -y)])
  }
  if (dirt) out.stain('ledge', F, u0, v - 0.7, u1, v, dirt)
}
/** Small panel with four leaves, as it sits on every strip between two mouldings. */
export function leaves(m: Mesh, u0: number, v0: number, u1: number, v1: number, d: number, p: Paint) {
  const [u, v, w, h] = [(u0 + u1) / 2, (v0 + v1) / 2, (u1 - u0) / 2, (v1 - v0) / 2]
  F.panel(m, u0, v0, u1, v1, d, tone(p, 0.8))
  m.paint(tone(p, 1.04))
  for (const [x, y] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    const tip = F.at(u + x * w * 0.88, v + y * h * 0.86, d + 0.022)
    toward(m, [F.at(u, v, d + 0.012), F.at(u + x * w * 0.75, v + y * h * 0.12, d + 0.006), tip], [0, -1, 0])
    toward(m, [F.at(u, v, d + 0.012), F.at(u + x * w * 0.2, v + y * h * 0.8, d + 0.006), tip], [0, -1, 0])
  }
}

// ---- capitals and pilasters ------------------------------------------------------------------------------
/** Knob in front of the wall: the eye of a scroll, a fruit, a coin. Its light is that of a round thing, though it has few corners. `low` leaves out the middle ring. */
export function knob(m: Mesh, u: number, v: number, r: number, d: number, h: number, n = 7, low = false) {
  const put = (i: number, k: number, e: number, out: number) => {
      const a = (i / n) * Math.PI * 2,
        [x, y] = [Math.cos(a), Math.sin(a)],
        q = F.at(u + x * r * k, v + y * r * k, d + e),
        s = Math.sqrt(1 - out * out)
      return m.vert(q[0], q[1], q[2], x * s, -out, y * s, q[0], q[2])
    },
    first = m.verts
  for (let i = 0; i < n; i++) put(i, 1, 0, 0.3)
  if (!low) for (let i = 0; i < n; i++) put(i, 0.74, h * 0.78, 0.75)
  const c = put(0, 0, h, 1),
    e = low ? first : first + n
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    m.tri(e + i, e + j, c)
    if (low) continue
    m.tri(first + i, first + j, e + j)
    m.tri(first + i, e + j, e + i)
  }
}
/** Bracket with two scrolls, fruit between them and tassels below. Heads and masks some of them carry are left out: fruit stands in for them. Origin: middle of its upper edge on the wall. */
export function bracketOf(p: Paint, w = 0.33, h = 0.29): Part {
  const out = new Part(),
    m = out.m,
    x = w / 2,
    r = 0.056
  m.paint(tone(p, 0.94))
  const ring = (v: number, a: number, d: number): V3[] => [F.at(-a, v, 0), F.at(-a, v, d), F.at(a, v, d), F.at(a, v, 0)],
    [lo, hi] = [ring(-h * 0.93, x * 0.45, 0.03), ring(-0.02, x * 0.8, 0.1)]
  for (const i of [0, 1, 2]) m.face([lo[i], lo[i + 1], hi[i + 1], hi[i]])
  m.paint(p)
  for (const s of [-1, 1]) {
    // the scroll is a short roll that shows its end
    const c: V2 = [s * (x - r), -r - 0.005],
      e = bow(c[0], c[1], r, 0, 360, 7).slice(1)
    flat(m, e, 0.125, tone(p, 0.95))
    e.forEach((q, i) => {
      const k = e[(i + 1) % 7]
      // only what one sees from below and from the outer side
      const x = -s * (q[0] + k[0] - 2 * c[0]) + (q[1] + k[1] - 2 * c[1])
      if (x < 0.05) m.face([F.at(...q, 0.125), F.at(...q, 0), F.at(...k, 0), F.at(...k, 0.125)])
    })
    m.paint(tone(p, 1.05))
    knob(m, c[0], c[1], r * 0.55, 0.125, 0.02, 5, true)
    // tassel
    const [a, b] = [s * (x - 0.012), s * (x - 0.062)],
      [l, g] = [Math.min(a, b), Math.max(a, b)]
    m.paint(tone(p, 0.94))
    m.face([F.at(l - 0.008, -h, 0.05), F.at(g + 0.008, -h, 0.05), F.at(g - 0.01, -0.12, 0.075), F.at(l + 0.01, -0.12, 0.075)])
    toward(
      m,
      [F.at(a + s * 0.008, -h, 0), F.at(a + s * 0.008, -h, 0.05), F.at(a - s * 0.01, -0.12, 0.075), F.at(a - s * 0.01, -0.12, 0)],
      [s, 0, 0],
    )
  }
  m.paint(tone(p, 1.04))
  for (const [u, v, q] of [
    [-0.055, -0.135, 0.056],
    [0.056, -0.13, 0.054],
    [0, -0.215, 0.06],
  ])
    knob(m, u, v, q, 0.055, 0.065, 5, true)
  return out
}
/** Fluted shaft between u0 and u1, standing `d` before the wall. */
export function fluted(m: Mesh, u0: number, u1: number, v0: number, v1: number, d: number, p: Paint, n = 5) {
  const w = (u1 - u0) / (n * 2.6 + 1),
    line: V2[] = [
      [u0, 0],
      [u0, d],
    ]
  for (let i = 0; i < n; i++) {
    const a = u0 + w * (1 + i * 2.6)
    line.push([a, d], [a + w * 0.8, d - 0.026], [a + w * 1.6, d])
  }
  line.push([u1, d], [u1, 0])
  line.slice(1).forEach((b, i) => {
    const a = line[i]
    m.face(
      [F.at(a[0], v0, a[1]), F.at(b[0], v0, b[1]), F.at(b[0], v1, b[1]), F.at(a[0], v1, a[1])],
      tone(p, Math.abs(a[1] - b[1]) > 0.02 && i && i < line.length - 2 ? 0.9 : 1),
    )
  })
}
/** Pilaster with strapwork: a hollow ground, on it a pattern of straps, plates and studs that repeats about every 45 cm. */
export function strapped(m: Mesh, u0: number, u1: number, v0: number, v1: number, d: number, p: Paint) {
  const c = (u0 + u1) / 2,
    w = (u1 - u0) / 2,
    n = Math.round((v1 - v0) / 0.456),
    h = (v1 - v0) / n,
    e = d + 0.012
  for (const [a, s] of [
    [u0, -1],
    [u1, 1],
  ])
    toward(m, [F.at(a, v0, 0), F.at(a, v0, d), F.at(a, v1, d), F.at(a, v1, 0)], [s, 0, 0], p)
  F.panel(m, u0, v0, u1, v1, d, tone(p, 0.84))
  m.paint(p)
  F.panel(m, u0, v0, u0 + 0.022, v1, e)
  F.panel(m, u1 - 0.022, v0, u1, v1, e)
  for (let i = 0; i < n; i++) {
    const v = v0 + (i + 0.5) * h
    // crossed straps with a stud on them, and a plate held by two lugs
    for (const s of [-1, 1]) {
      const [a, b] = [-w + 0.03, w - 0.03]
      m.face([
        F.at(c + a, v - s * 0.125 - 0.017, e),
        F.at(c + b, v + s * 0.125 - 0.017, e),
        F.at(c + b, v + s * 0.125 + 0.017, e),
        F.at(c + a, v - s * 0.125 + 0.017, e),
      ])
    }
    flat(m, bow(c, v, 0.052, 0, 300, 5), e + 0.008, tone(p, 1.05))
    const q = v + h / 2 - (i === n - 1 ? 0.07 : 0)
    F.panel(m, u0 + 0.02, q - 0.016, u1 - 0.02, q + 0.016, e - 0.002, p)
    F.panel(m, c - 0.056, q - 0.075, c + 0.056, q + 0.075, e + 0.005)
    F.panel(m, c - 0.03, q - 0.05, c + 0.03, q + 0.05, e + 0.009, tone(p, 0.8))
    m.paint(p)
  }
}

// ---- scrolls -------------------------------------------------------------------------------------------
/** Raised line, rounded: the rolled-up straps of a scroll. */
export function ridge(m: Mesh, line: readonly V2[], w: number, h: number, p: Paint, d = 0) {
  const o = mitres(line, false) // to the right of the way
  m.paint(p).sheet(line.length, 3, (i, c) => {
    const k = (c - 1) * (w / 2),
      q = F.at(line[i][0] + o[i][0] * k, line[i][1] + o[i][1] * k, d + (c === 1 ? h : 0)),
      s = (c - 1) * 0.8,
      l = Math.hypot(...o[i]) || 1
    return { p: q, n: [(o[i][0] / l) * s, c === 1 ? -1 : -0.6, (o[i][1] / l) * s], u: q[0], v: q[2] }
  })
}
/** Band of coins that overlap like scales, between an outer and an inner line. The lower edge of every coin is round and throws a small shadow. */
export function scales(m: Mesh, outer: readonly V2[], inner: readonly V2[], h: number, p: Paint) {
  for (let i = 0; i + 1 < outer.length; i++) {
    const [a, b, c, e] = [outer[i], inner[i], inner[i + 1], outer[i + 1]],
      way: V2 = [(e[0] - a[0] + c[0] - b[0]) / 2, (e[1] - a[1] + c[1] - b[1]) / 2],
      mid: V2 = [(c[0] + e[0]) / 2 + way[0] * 0.42, (c[1] + e[1]) / 2 + way[1] * 0.42],
      q = [F.at(...a, 0.002), F.at(...b, 0.002), F.at(...c, h * 0.8), F.at(...mid, h), F.at(...e, h * 0.8)]
    m.face(area([a, b, c, e]) > 0 ? q : q.reverse(), tone(p, 1.03))
    m.paint(tone(p, 0.76))
    for (const [x, y] of [
      [e, mid],
      [mid, c],
    ])
      toward(m, [F.at(...x, h * 0.9), F.at(...y, h * 0.9), F.at(...y, 0), F.at(...x, 0)], [way[0], 0, way[1]])
  }
}
/** Flower with five petals. */
export function flower(m: Mesh, u: number, v: number, r: number, p: Paint, d = 0) {
  const at = (i: number, k: number, e: number) =>
    F.at(u + Math.cos((i / 10) * Math.PI * 2 + 0.3) * r * k, v + Math.sin((i / 10) * Math.PI * 2 + 0.3) * r * k, d + e)
  m.paint(p)
  for (let i = 0; i < 10; i += 2) {
    m.face([at(i - 1, 0.45, 0), at(i, 1, 0.008), at(i, 0.45, r * 0.4)])
    m.face([at(i, 1, 0.008), at(i + 1, 0.45, 0), at(i, 0.45, r * 0.4)])
  }
}
/** Half-round top stone with a stepped rim, pierced by drops through which the sky shows. Origin: middle of its lower edge on the front; it is `T` deep. */
export function fanOf(
  o: {
    r: number
    T: number
    p: Paint
    field: number
    /** Angle, inner and outer end, half width of every hole. */ drops: readonly (readonly [number, number, number, number])[]
    hub?: number
    /** Sheet on its round back. */ cover?: Paint
  },
  fine: boolean,
): Part {
  const out = new Part(),
    m = out.m,
    { r, T, p, field, drops } = o,
    n = fine ? 11 : 6,
    [a, b, c] = [bow(0, 0, r, 0, 180, n), bow(0, 0, (r + field) / 2 + 0.03, 0, 180, n), bow(0, 0, field, 0, 180, n)],
    e = 0.05
  m.paint(p)
  if (!fine) {
    // from afar: a disc with a dark middle
    flat(m, a, e)
    flat(m, bow(0, 0, field, 0, 180, 5), e + 0.02, tone(p, drops.length ? 0.62 : 0.9))
    m.face(
      [...a].reverse().map(q => F.at(q[0], q[1], -T)),
      p,
    )
    return out
  }
  for (let i = 0; i < n; i++) {
    m.face([F.at(...b[i], e), F.at(...a[i], e), F.at(...a[i + 1], e), F.at(...b[i + 1], e)], p)
    m.face([F.at(...c[i], -0.03), F.at(...b[i], e), F.at(...b[i + 1], e), F.at(...c[i + 1], -0.03)], tone(p, 0.86))
    m.face([F.at(...a[i], e), F.at(...a[i], -T), F.at(...a[i + 1], -T), F.at(...a[i + 1], e)], o.cover ?? p)
  }
  const holes = drops.map(([w, r0, r1, h]): V2[] => {
    const [x, y] = [Math.cos((w * Math.PI) / 180), Math.sin((w * Math.PI) / 180)],
      at = (k: number, s: number): V2 => [x * k - y * s, y * k + x * s]
    return [at(r0 - 0.02, 0), at(r1 - h, -h), at(r1 - h * 0.25, -h * 0.72), at(r1, 0), at(r1 - h * 0.25, h * 0.72), at(r1 - h, h)]
  })
  flat(m, c, -0.03, p, holes)
  // the back stays closed: a face that looks away hides nothing from the street
  m.face([...a].reverse().map(q => F.at(q[0], q[1], -T)))
  m.paint(tone(p, 0.8))
  for (const h of holes)
    h.forEach((q, i) => {
      const k = h[(i + 1) % h.length]
      if (k[0] - q[0] < 0.75 * Math.hypot(k[0] - q[0], k[1] - q[1]))
        m.face([F.at(...q, -0.03), F.at(...k, -0.03), F.at(...k, -T), F.at(...q, -T)])
    })
  if (o.hub) {
    flat(m, bow(0, 0, o.hub, 0, 180, 5), -0.02, tone(p, 1.05))
  }
  return out
}

// ---- columns -------------------------------------------------------------------------------------------
export type Stones = { p: Paint; joint: Paint; plinth: Paint }
/** −1 builds only what lies left of the axis, 1 only what lies right of it: columns at a party wall. */
export type Half = -1 | 0 | 1
/** Head shared by round columns and square piers: egg-and-dart under a square slab. */
export const HEAD = { slab: 0.385, v: 3.16, top: 3.23 }
const angles = (half: Half): [number, number] => (half ? [(-half * Math.PI) / 2, (-half * Math.PI) / 2 + Math.PI] : [0, Math.PI * 2])
/** Outline of an eight-sided pillar with flat sides `a` from its axis, counter-clockwise; of a half one the cut side comes last. */
export function eightSided(a: number, half: Half): V2[] {
  const c = a / Math.cos(Math.PI / 8),
    [from] = angles(half),
    at = (k: number): V2 => [Math.cos(k) * c, Math.sin(k) * c]
  if (!half) return Array.from({ length: 8 }, (_, i) => at(((i + 0.5) / 8) * Math.PI * 2))
  return [[0, -half * a], ...Array.from({ length: 4 }, (_, i) => at(from + ((i + 0.5) / 4) * Math.PI)), [0, half * a]]
}
/** Upright sides over such an outline. */
export function upright(m: Mesh, ring: readonly V2[], z0: number, z1: number, half: Half, p: Paint) {
  m.paint(p)
  ring.forEach((a, i) => {
    if (half && i === ring.length - 1) return
    const b = ring[(i + 1) % ring.length]
    m.face([
      [a[0], a[1], z0],
      [b[0], b[1], z0],
      [b[0], b[1], z1],
      [a[0], a[1], z1],
    ])
  })
}
/** Foot of a round column: a dark eight-sided plinth `h` high, a light disc of the same shape, a bulging ring. It ends 0.22 above the plinth. */
function footOf(m: Mesh, r: number, a: number, h: number, half: Half, o: Stones) {
  const ring = eightSided(a, half),
    z = h + 0.105
  upright(m, ring, -0.25, h, half, o.plinth)
  upright(m, ring, h, z, half, o.p)
  m.face(
    ring.map(q => [q[0], q[1], z] as V3),
    o.p,
  )
  lathe(
    m,
    [0, 0, z],
    [
      [r + 0.05, 0],
      [r + 0.062, 0.042],
      [r + 0.03, 0.083],
      [r, 0.115],
    ],
    half ? 8 : 16,
    o.p,
    ...angles(half),
  )
}
/** Round column of No 25 on its own axis: drums with light joints, a ring under the neck, a cushion of eggs under a square slab. */
export function columnOf(o: Stones & { r: number; joints: readonly number[]; half?: Half }): Part {
  const out = new Part(),
    m = out.m,
    { r, p, half = 0 } = o,
    [from, to] = angles(half),
    turn = (l: V2[], q: Paint) => lathe(m, [0, 0, 0], l, half ? 8 : 16, q, from, to)
  footOf(m, r, 0.377, 0.315, half, o)
  turn(
    [
      [r, 0.535],
      [r - 0.006, 2.99],
    ],
    p,
  )
  for (const z of o.joints)
    turn(
      [
        [r + 0.0015, z - 0.007],
        [r + 0.0015, z + 0.007],
      ],
      o.joint,
    )
  turn(
    [
      [r - 0.006, 2.862],
      [r + 0.022, 2.888],
      [r - 0.006, 2.914],
    ],
    p,
  )
  turn(
    [
      [r - 0.006, 2.985],
      [r + 0.032, 3.055],
    ],
    tone(p, 0.96),
  )
  turn(
    [
      [r + 0.032, 3.055],
      [r + 0.08, 3.162],
    ],
    tone(p, 0.72),
  )
  const n = half ? 9 : 18
  eggs(m, n, p, i => {
    const a = from + ((i + 0.5) / n) * (to - from)
    return {
      at: [Math.cos(a) * (r + 0.05), Math.sin(a) * (r + 0.05), 3.108],
      out: [Math.cos(a), Math.sin(a), -0.35],
      side: [-Math.sin(a), Math.cos(a), 0],
    }
  })
  slab(m, half < 0 ? [-HEAD.slab, 0] : [half ? 0 : -HEAD.slab, HEAD.slab], [-HEAD.slab, HEAD.slab], p)
  return out
}
/** Square head of No 26 round an axis: a band of tiny dentils, a hollow, a thin slab. `w` is half its width below, `v` its upper edge. */
export function dentilHead(m: Mesh, w: number, v: number, half: Half, p: Paint) {
  const path: V2[] =
      half < 0
        ? [
            [0, w],
            [-w, w],
            [-w, -w],
            [0, -w],
          ]
        : half
          ? [
              [0, -w],
              [w, -w],
              [w, w],
              [0, w],
            ]
          : [
              [-w, -w],
              [w, -w],
              [w, w],
              [-w, w],
            ],
    ring = path.map(q => [q[0], q[1], v - 0.135] as V3)
  m.face([...ring].reverse(), tone(p, 0.8))
  sweep(
    m,
    path,
    [
      [0, 0],
      [0.012, 0],
      [0.012, 0.05],
    ],
    v - 0.135,
    tone(p, 0.62),
    !half,
    false,
  )
  sweep(
    m,
    path,
    [
      [0.012, 0.05],
      [0.03, 0.056],
      [0.078, 0.108],
      [0.082, 0.135],
    ],
    v - 0.135,
    p,
    !half,
    false,
  )
  m.face(
    path.map(q => [q[0] * (1 + 0.082 / w), q[1] * (1 + 0.082 / w), v] as V3),
    p,
  )
  m.paint(tone(p, 1.08))
  for (let i = 0; i < (half ? 3 : 4); i++) {
    const [a, b] = [path[i], path[(i + 1) % 4]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      [x, y] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      n = Math.round(l / 0.067),
      at = (t: number, z: number): V3 => [a[0] + x * t + y * 0.021, a[1] + y * t - x * 0.021, v - 0.135 + z]
    for (let k = 0; k < n; k++) {
      const t = ((k + 0.5) * l) / n
      m.face([at(t - 0.02, 0.007), at(t + 0.02, 0.007), at(t + 0.02, 0.043), at(t - 0.02, 0.043)])
    }
  }
}
/** Round column of No 26: a smooth shaft that gets a little thinner, a low head of leaves with one curled over every corner. */
export function leafColumnOf(o: Stones & { r: number; a: number; h: number; v: number; half?: Half }): Part {
  const out = new Part(),
    m = out.m,
    { r, p, v, half = 0 } = o,
    [from, to] = angles(half),
    t = half ? r : r * 0.95,
    z = v - 0.285,
    turn = (l: V2[], q: Paint) => lathe(m, [0, 0, 0], l, half ? 8 : 16, q, from, to),
    at = (a: number, k: number, h: number): V3 => [Math.cos(a) * k, Math.sin(a) * k, z + h]
  footOf(m, r, o.a, o.h, half, o)
  turn(
    [
      [r, o.h + 0.22],
      [t, z],
    ],
    p,
  )
  turn(
    [
      [t, z - 0.02],
      [t + 0.018, z - 0.004],
      [t + 0.012, z + 0.012],
    ],
    p,
  )
  turn(
    [
      [t - 0.004, z + 0.01],
      [t + 0.02, z + 0.15],
    ],
    tone(p, 0.7),
  )
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    if (half && Math.cos(a) * half < 0.1) continue
    if (i % 2) {
      // a leaf rolls out over the corner of the slab
      const spine = [at(a, t, 0.012), at(a, t + 0.075, 0.05), at(a, t + 0.115, 0.1), at(a, t + 0.075, 0.148)]
      for (const s of [-1, 1]) {
        const rim = [
          at(a + s * 0.24, t, 0.02),
          at(a + s * 0.36, t + 0.02, 0.07),
          at(a + s * 0.3, t + 0.045, 0.125),
          at(a + s * 0.16, t + 0.05, 0.148),
        ]
        for (let k = 0; k < 3; k++)
          toward(m, [spine[k], rim[k], rim[k + 1], spine[k + 1]], [Math.cos(a + s), Math.sin(a + s), 0], tone(p, k === 1 ? 1.05 : 0.92))
      }
    } else
      for (const s of [-1, 1])
        toward(
          m,
          [at(a, t + 0.012, 0.02), at(a + s * 0.17, t + 0.026, 0.14), at(a, t + 0.034, 0.12)],
          [Math.cos(a), Math.sin(a), 0],
          tone(p, 1.02),
        )
  }
  const head = new Part()
  dentilHead(head.m, 0.335, v, half, p)
  out.put(head, [0, 0, 0])
  return out
}
/** Eggs in a row, with the points of the darts between them. */
export function eggs(m: Mesh, n: number, p: Paint, place: (i: number) => { at: V3; out: V3; side: V3 }) {
  m.paint(tone(p, 1.08))
  for (let i = 0; i < n; i++) {
    const { at, out, side } = place(i),
      put = (s: number, z: number, d: number, o: number) => {
        const q: V3 = [at[0] + side[0] * s + out[0] * d, at[1] + side[1] * s + out[1] * d, at[2] + z + out[2] * d],
          l = Math.hypot(s, z) || 1,
          k = Math.sqrt(1 - o * o),
          g: V3 = [out[0] * o + ((side[0] * s) / l) * k, out[1] * o + ((side[1] * s) / l) * k, out[2] * o + (z / l) * k],
          w = Math.hypot(...g)
        return m.vert(q[0], q[1], q[2], g[0] / w, g[1] / w, g[2] / w, s, z)
      },
      first = m.verts
    for (const [s, z, d] of [
      [0, -0.05, -0.012],
      [0.033, -0.026, -0.002],
      [0.036, 0.03, 0.016],
      [-0.036, 0.03, 0.016],
      [-0.033, -0.026, -0.002],
    ])
      put(s, z, d, 0.35)
    const c = put(0, 0.004, 0.036, 1)
    for (let k = 0; k < 5; k++) m.tri(first + k, first + ((k + 1) % 5), c)
  }
}
/** The slab on top, with the thin fillet below it. */
export function slab(m: Mesh, x: readonly [number, number], y: readonly [number, number], p: Paint) {
  const [cx, cy, w, h] = [(x[0] + x[1]) / 2, (y[0] + y[1]) / 2, x[1] - x[0], y[1] - y[0]]
  box(m, [cx, cy, HEAD.v], w, h, HEAD.top - HEAD.v, 0, p, true)
}
