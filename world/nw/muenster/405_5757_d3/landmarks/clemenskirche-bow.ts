// Curved walls for the Clemenskirche. Hardly a wall of this church is flat, and the kit's walls are, so here is a wall
// that bends: u runs along the curve (to the right, seen from outside), v up, d out of the wall. Bricks and light run smoothly round it.
import { add, cross, dot, sub, unit, type Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import type { Panes } from '../../../../../kit/glass.ts'
import { Face, mitres } from '../../../../../kit/shapes.ts'

export const BRICK: Paint = { mat: 'brick', tint: '#855d49' },
  FRONT: Paint = { mat: 'brick', tint: '#704535' },
  DARK_BRICK: Paint = { mat: 'brick', tint: '#87694f' },
  PALE: Paint = { mat: 'stone', tint: '#c8bda7' },
  SAND: Paint = { mat: 'stone', tint: '#b9ad90' },
  BASE: Paint = { mat: 'dressed', tint: '#8c7551' },
  /** Undersides of cornices: rain never washes them, so they are dark with soot and draw the lines one sees from the street. */
  SOOT: Paint = { mat: 'stone', tint: '#8e8471' },
  COPPER: Paint = { mat: 'copper', tint: '#86b8a4' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#41464e' },
  LEAD: Paint = { mat: 'copper', tint: '#80878c' },
  WHITE: Paint = { mat: 'paint', tint: '#e6e4dc' },
  GUTTER: Paint = { mat: 'paint', tint: '#2c3d38' },
  GILT: Paint = { mat: 'metal', tint: '#e3ad38' }

const D = Math.PI / 180
/** Point in the frame of one of the twelve sides: `deg` from the front (90 is the right side), t along it to the right, r out from the middle. */
export const spot = (deg: number, t: number, r: number): V2 => {
  const s = Math.sin(deg * D),
    c = Math.cos(deg * D)
  return [s * r + c * t, -c * r + s * t]
}
/** Turn that brings a part modelled for the front (−y) round to that side. */
export const turnOf = (deg: number) => deg * D

/** A piece of wall in plan, from a to b with the outside on the right. */
export type Bow = {
  a: V2
  b: V2
  /** How far its middle bends out (+) or in (−), and the radius that gives. */ sag: number
  R: number
  /** Length along the curve. */ L: number
  /** Direction straight out of the wall at u. */ nor: (u: number) => V2
  /** Point in plan, and in space at height v, d in front of the wall. */ at: (u: number, d?: number) => V2
  p: (u: number, v: number, d?: number) => V3
  /** Flat sheet touching the wall at u, for things that are flat themselves. */ face: (u: number, d?: number) => Face
  /** Where to break the curve so that it looks round. */ cuts: (u0: number, u1: number, step: number) => number[]
  /** The same piece on the other side of the church. */ mirror: () => Bow
}
export function bow(a: V2, b: V2, sag = 0): Bow {
  const c = Math.hypot(b[0] - a[0], b[1] - a[1]),
    R = sag ? (c * c) / 8 / Math.abs(sag) + Math.abs(sag) / 2 : 0,
    half = sag ? Math.asin(Math.min(1, c / 2 / R)) : 0,
    L = sag ? 2 * half * R : c,
    s = Math.sign(sag),
    t: V2 = [(b[0] - a[0]) / c, (b[1] - a[1]) / c],
    n: V2 = [t[1], -t[0]],
    // the middle of the circle lies behind the wall when it bends out, in front of it when it bends in
    k = -s * R * Math.cos(half),
    mid: V2 = [(a[0] + b[0]) / 2 + n[0] * k, (a[1] + b[1]) / 2 + n[1] * k]
  const nor = (u: number): V2 => {
      if (!sag) return n
      const f = (u / R - half) * s
      return [t[0] * Math.sin(f) + n[0] * Math.cos(f), t[1] * Math.sin(f) + n[1] * Math.cos(f)]
    },
    at = (u: number, d = 0): V2 => {
      const q = nor(u)
      return sag ? [mid[0] + q[0] * (s * R + d), mid[1] + q[1] * (s * R + d)] : [a[0] + t[0] * u + n[0] * d, a[1] + t[1] * u + n[1] * d]
    },
    p = (u: number, v: number, d = 0): V3 => {
      const q = at(u, d)
      return [q[0], q[1], v]
    }
  return {
    a,
    b,
    sag,
    R,
    L,
    nor,
    at,
    p,
    face: (u, d = 0) => new Face(p(u, 0, d), [nor(u)[0], nor(u)[1], 0]),
    cuts: (u0, u1, step) => {
      const m = sag ? Math.max(1, Math.ceil(Math.abs(u1 - u0) / R / (step * D))) : 1
      return Array.from({ length: m + 1 }, (_, i) => u0 + ((u1 - u0) * i) / m)
    },
    mirror: () => bow([-b[0], b[1]], [-a[0], a[1]], sag),
  }
}

/** Something cut out of a wall: a ring in u, v, and its lower and upper edge over u. */
export type Cut = { ring: V2[]; u0: number; u1: number; lo: (u: number) => number; hi: (u: number) => number; us: number[] }
/** Opening with a straight or bowed top. `rise` is the height of the bow, w/2 a half circle. */
export function arched(u: number, v: number, w: number, h: number, rise = 0, n = 8): Cut {
  const R = rise ? (w * w) / 8 / rise + rise / 2 : 0,
    half = R ? Math.asin(Math.min(1, w / 2 / R)) : 0,
    top: V2[] = rise
      ? Array.from({ length: n + 1 }, (_, i) => {
          const f = half - (2 * half * i) / n
          return [u + Math.sin(f) * R, v + h - R + Math.cos(f) * R] as V2
        })
      : [
          [u + w / 2, v + h],
          [u - w / 2, v + h],
        ]
  return {
    ring: [[u - w / 2, v], [u + w / 2, v], ...top],
    u0: u - w / 2,
    u1: u + w / 2,
    lo: () => v,
    hi: q => (rise ? v + h - R + Math.sqrt(Math.max(0, R * R - (q - u) ** 2)) : v + h),
    us: top.map(q => q[0]),
  }
}
/** Low, wide opening that follows the bend of its wall. */
export function field(b: Bow, u: number, v: number, w: number, h: number): Cut {
  const us = b.cuts(u - w / 2, u + w / 2, 5)
  return {
    ring: [...us.map((q): V2 => [q, v]), ...[...us].reverse().map((q): V2 => [q, v + h])],
    u0: u - w / 2,
    u1: u + w / 2,
    lo: () => v,
    hi: () => v + h,
    us,
  }
}
/** Closes the small steps between pieces of wall that stand one behind the other. */
export function joints(m: Mesh, list: readonly Bow[], z0: number, z1: number, closed: boolean, p?: Paint) {
  if (p) m.paint(p)
  list.forEach((b, i) => {
    const c = list[(i + 1) % list.length]
    if ((i + 1 === list.length && !closed) || Math.hypot(b.b[0] - c.a[0], b.b[1] - c.a[1]) < 1e-3) return
    m.face([
      [...b.b, z0],
      [...c.a, z0],
      [...c.a, z1],
      [...b.b, z1],
    ])
  })
}
/** Oval opening around u, v. */
export function oval(u: number, v: number, w: number, h: number, n = 28): Cut {
  const ring = Array.from({ length: n }, (_, i): V2 => {
      const a = -Math.PI + (i / n) * 2 * Math.PI
      return [u + (Math.cos(a) * w) / 2, v + (Math.sin(a) * h) / 2]
    }),
    k = (q: number) => (h / 2) * Math.sqrt(Math.max(0, 1 - ((q - u) / (w / 2)) ** 2))
  return { ring, u0: u - w / 2, u1: u + w / 2, lo: q => v - k(q), hi: q => v + k(q), us: ring.map(q => q[0]) }
}

/** Skin over rows of points: rows[i] is one cross-section from bottom to top, the next one stands to its right. Gentle bends are
 *  shaded round, corners stay sharp. Faces that look down are painted with `under`. */
export function drape(m: Mesh, rows: readonly (readonly V3[])[], p: Paint, under: Paint = p, closed = false) {
  const n = rows.length,
    K = rows[0].length - 1,
    N = closed ? n : n - 1,
    row = (i: number) => rows[(i + n) % n],
    nor = (i: number, k: number): V3 | null => {
      if (!closed && (i < 0 || i >= N)) return null
      const [a, b] = [row(i), row(i + 1)],
        c = cross(add(sub(b[k], a[k]), sub(b[k + 1], a[k + 1])), add(sub(a[k + 1], a[k]), sub(b[k + 1], b[k])))
      return Math.hypot(...c) < 1e-7 ? null : unit(c)
    },
    soft = (a: V3, b: V3 | null): V3 => (b && dot(a, b) > 0.96 ? unit(add(a, b)) : a)
  let v = 0
  for (let k = 0; k < K; k++) {
    const h = Math.hypot(...sub(rows[0][k + 1], rows[0][k]))
    let u = 0
    for (let i = 0; i < N; i++) {
      const c = nor(i, k),
        [a, b] = [row(i), row(i + 1)],
        w = Math.hypot(...sub(b[k], a[k]))
      if (c) {
        m.paint(c[2] < -0.55 ? under : p)
        const [q, r] = [soft(c, nor(i - 1, k)), soft(c, nor(i + 1, k))],
          put = (e: V3, g: V3, s: number, t: number) => m.vert(e[0], e[1], e[2], g[0], g[1], g[2], s, t),
          [e, f, g, j] = [put(a[k], q, u, v), put(b[k], r, u + w, v), put(b[k + 1], r, u + w, v + h), put(a[k + 1], q, u, v + h)]
        m.tri(e, f, g)
        m.tri(e, g, j)
      }
      u += w
    }
    v += h
  }
}
/** Cornice along a line in plan, like the kit's sweep, but smooth where the wall bends. The profile runs from bottom to top. */
export function cornice(m: Mesh, path: readonly V2[], profile: readonly V2[], z: number, p: Paint, closed = false) {
  const off = mitres(path, closed)
  drape(
    m,
    path.map((q, i) => profile.map(([d, h]): V3 => [q[0] + off[i][0] * d, q[1] + off[i][1] * d, z + h])),
    p,
    SOOT,
    closed,
  )
}

type Span = { u0?: number; u1?: number; v0: number; v1: number; d?: number; holes?: Cut[]; step?: number }
/** The wall itself, cut into upright strips; holes leave gaps in them. */
export function skin(m: Mesh, b: Bow, o: Span, p?: Paint) {
  if (p) m.paint(p)
  const u0 = o.u0 ?? 0,
    u1 = o.u1 ?? b.L,
    d = o.d ?? 0,
    holes = o.holes ?? [],
    us = [...b.cuts(u0, u1, o.step ?? 5), ...holes.flatMap(h => h.us)]
      .filter(u => u >= u0 - 1e-6 && u <= u1 + 1e-6)
      .sort((x, y) => x - y)
      .filter((u, i, l) => !i || u - l[i - 1] > 1e-4),
    v = (u: number, z: number) => {
      const n = b.nor(u),
        q = b.at(u, d)
      return m.vert(q[0], q[1], z, n[0], n[1], 0, u, z)
    }
  for (let i = 0; i + 1 < us.length; i++) {
    const [a, c] = [us[i], us[i + 1]],
      mid = (a + c) / 2,
      in_ = holes.filter(h => mid > h.u0 && mid < h.u1).sort((x, y) => x.lo(mid) - y.lo(mid))
    let [la, lc] = [o.v0, o.v0]
    const quad = (ha: number, hc: number) => {
      if (ha - la < 1e-5 && hc - lc < 1e-5) return
      const q = [v(a, la), v(c, lc), v(c, hc), v(a, ha)]
      m.tri(q[0], q[1], q[2])
      m.tri(q[0], q[2], q[3])
    }
    for (const h of in_) {
      quad(h.lo(a), h.lo(c))
      la = h.hi(a)
      lc = h.hi(c)
    }
    quad(o.v1, o.v1)
  }
}
/** The sides of a hole, from depth d0 (front) back to d1. */
export function reveal(m: Mesh, b: Bow, ring: readonly V2[], d0: number, d1: number, p?: Paint) {
  if (p) m.paint(p)
  ring.forEach((q, i) => {
    const r = ring[(i + 1) % ring.length]
    m.face([b.p(q[0], q[1], d0), b.p(r[0], r[1], d0), b.p(r[0], r[1], d1), b.p(q[0], q[1], d1)])
  })
}
/** Raised frame between two rings with the same number of points. `open` leaves out the lowest side. */
export function rim(m: Mesh, b: Bow, inner: readonly V2[], outer: readonly V2[], d: number, p?: Paint, open = true, d0 = 0) {
  if (p) m.paint(p)
  const at = (q: V2, k: number) => b.p(q[0], q[1], k)
  for (let i = open ? 1 : 0; i < inner.length; i++) {
    const j = (i + 1) % inner.length,
      [q, r, s, t] = [inner[i], inner[j], outer[j], outer[i]]
    m.face([at(q, d), at(t, d), at(s, d), at(r, d)])
    m.face([at(t, d), at(t, d0), at(s, d0), at(s, d)])
    m.face([at(q, d0), at(q, d), at(r, d), at(r, d0)])
  }
}
/** Bent box on the wall between depths d0 and d1. */
export function slab(m: Mesh, b: Bow, u0: number, v0: number, u1: number, v1: number, d0: number, d1: number, p?: Paint, step = 5) {
  if (p) m.paint(p)
  const us = b.cuts(u0, u1, step)
  skin(m, b, { u0, u1, v0, v1, d: d1, step })
  for (let i = 0; i + 1 < us.length; i++) {
    const [a, c] = [us[i], us[i + 1]]
    m.face([b.p(a, v1, d1), b.p(c, v1, d1), b.p(c, v1, d0), b.p(a, v1, d0)])
    m.face([b.p(a, v0, d0), b.p(c, v0, d0), b.p(c, v0, d1), b.p(a, v0, d1)])
  }
  m.face([b.p(u0, v0, d0), b.p(u0, v0, d1), b.p(u0, v1, d1), b.p(u0, v1, d0)])
  m.face([b.p(u1, v0, d1), b.p(u1, v0, d0), b.p(u1, v1, d0), b.p(u1, v1, d1)])
}
/** Sunk field in a wall: call it with the same `cut` the wall was given as a hole. */
export function sunk(m: Mesh, b: Bow, cut: Cut, deep: number, p: Paint, holes: Cut[] = []) {
  // darker edges: they are thinner than the game's shadows are exact, and would shine out of a wall in the shade
  reveal(m, b, cut.ring, 0, -deep, typeof p === 'string' ? p : { ...p, k: 0.78 })
  m.paint(p)
  const lo = Math.min(...cut.ring.map(q => q[1])),
    hi = Math.max(...cut.ring.map(q => q[1]))
  skin(m, b, { u0: cut.u0, u1: cut.u1, v0: lo, v1: hi, d: -deep, holes })
}
/** Row of bricks standing upright on the wall between u0 and u1, foot at height v. */
export function soldiers(m: Mesh, b: Bow, u0: number, u1: number, v: number, d: number, p: Paint, h = 0.24) {
  slab(m, b, u0, v, u1, v + h, d - 0.02, d + 0.012, { ...(p as { mat: 'brick' }), turn: true, k: 0.9 })
}
/** Turns the last `n` windows of a set a little towards the ground. Old leaded panes are never quite upright: seen from the street
 *  they mirror the houses, not the sky, and that is what makes church windows look dark. */
export function dull(panes: Panes, n = 1) {
  for (let i = panes.nor.length - n * 16; i < panes.nor.length; i += 4) {
    panes.nor[i] = Math.round(panes.nor[i] * 0.95)
    panes.nor[i + 1] = Math.round(panes.nor[i + 1] * 0.95)
    panes.nor[i + 2] = -30
  }
}
/** The line of several pieces one after the other, for cornices. */
export function line(list: readonly Bow[], step: number, d = 0): V2[] {
  const o: V2[] = []
  for (const b of list)
    for (const u of b.cuts(0, b.L, step)) {
      const q = b.at(u, d),
        l = o[o.length - 1]
      if (!l || Math.hypot(q[0] - l[0], q[1] - l[1]) > 0.02) o.push(q)
    }
  return o
}
