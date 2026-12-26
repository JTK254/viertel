// Parts that the fronts of this block share. Everything is written in the metres of the block (x east, y north).
// A front is a sheet of paper: u runs right seen from the street, v up from the lowest corner of the house, d towards the street.
import type { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face } from '../../../../../kit/shapes.ts'

/** Height above sea level that counts as zero in all landmarks of this block. */
export const ZERO = 61
export const paint = (mat: string, tint: string) => ({ mat, tint }) as Paint
export const WHITE = paint('stone', '#dcd8cd'),
  ZINC = paint('metal', '#6f777c')

/** The front from its left to its right end, `z` as in the survey of the house. */
export const front = (a: V2, b: V2, z: number) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1])
  return { L, f: new Face([a[0], a[1], z - ZERO], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]) }
}

/** A window with a frame, set against a surface that stands `d` in front of the wall. */
export function pane(
  out: Part,
  f: Face,
  u: number,
  v: number,
  w: number,
  h: number,
  d: number,
  fine: boolean,
  bars: [number, number] = [1, 1],
  trim: Paint = WHITE,
) {
  const m = out.m
  if (!fine) return f.panel(m, u - w / 2, v, u + w / 2, v + h, d + 0.03, paint('paint', '#4c5559'))
  const e = 0.13
  f.block(m, u - w / 2 - e, v - 0.1, u + w / 2 + e, v, d, d + 0.12, trim)
  f.block(m, u - w / 2 - e, v + h, u + w / 2 + e, v + h + e, d, d + 0.08, trim)
  f.block(m, u - w / 2 - e, v, u - w / 2, v + h, d, d + 0.06, trim)
  f.block(m, u + w / 2, v, u + w / 2 + e, v + h, d, d + 0.06, trim)
  out.panes.add(
    f,
    u - w / 2,
    v,
    u + w / 2,
    v + h,
    d + 0.02,
    { w, h, sill: 0, sashes: w > 0.8 ? 2 : 1, transom: 0.7, bars, frame: '#e6e4dc', fw: 0.07, deep: 0.05, arch: 0, room: 'home' },
    (u * 7.3 + v) % 1,
  )
}

/** Steep front of a mansard roof before a wall that the survey draws up to the top: from v0 to v1, leaning back. Returns its depth at a height. */
export function mansard(m: Mesh, f: Face, L: number, v0: number, v1: number, tile: Paint, trim: Paint = WHITE) {
  const D = 0.62,
    d = (v: number) => D - ((v - v0) / (v1 - v0)) * (D - 0.05)
  f.block(m, 0, v0 - 0.55, L, v0 - 0.2, 0, 0.3, trim)
  f.block(m, 0, v0 - 0.2, L, v0, 0, D + 0.06, trim)
  m.paint(tile)
  m.face([f.at(0, v0, D), f.at(L, v0, D), f.at(L, v1, 0.05), f.at(0, v1, 0.05)])
  m.face([f.at(L, v0, D), f.at(L, v0, 0), f.at(L, v1, 0), f.at(L, v1, 0.05)])
  m.face([f.at(0, v0, 0), f.at(0, v0, D), f.at(0, v1, 0.05), f.at(0, v1, 0)])
  f.block(m, 0, v1 - 0.05, L, v1 + 0.12, -0.1, 0.12, ZINC)
  return d
}

/** Dormer on such a mansard: a box with a window and a small gabled hood. */
export function dormer(out: Part, f: Face, u: number, v: number, w: number, h: number, d: number, fine: boolean, box: Paint, hood: Paint) {
  const m = out.m,
    W = w / 2 + 0.2,
    top = v + h + 0.18
  f.block(m, u - W, v - 0.15, u + W, top, 0, d, box)
  pane(out, f, u, v, w, h, d, fine, [1, 1], box)
  const p = (x: number, y: number, z: number) => f.at(u + x, y, z),
    X = W + 0.14
  m.paint(box)
  m.face([p(-X, top, d + 0.02), p(X, top, d + 0.02), p(0, top + 0.55, d + 0.02)])
  m.paint(hood)
  m.face([p(X, top, d + 0.15), p(X, top, 0), p(0, top + 0.6, 0), p(0, top + 0.6, d + 0.15)])
  m.face([p(-X, top, 0), p(-X, top, d + 0.15), p(0, top + 0.6, d + 0.15), p(0, top + 0.6, 0)])
}

/** Gable wall that rises from the front, `back` metres deep into the roof. `line` is its outline from left to right, above v0. */
export function gable(m: Mesh, f: Face, line: V2[], v0: number, d: number, back: number, wall: Paint, edge: Paint, tile: Paint) {
  const [l, r] = [line[0], line[line.length - 1]]
  m.paint(wall)
  m.face([f.at(l[0], v0, d), f.at(r[0], v0, d), ...[...line].reverse().map(q => f.at(q[0], q[1], d))])
  if (l[1] > v0 + 0.01) {
    m.face([f.at(l[0], v0, -back), f.at(l[0], v0, d), f.at(l[0], l[1], d), f.at(l[0], l[1], -back)])
    m.face([f.at(r[0], v0, d), f.at(r[0], v0, -back), f.at(r[0], r[1], -back), f.at(r[0], r[1], d)])
  }
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]],
      s = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      n: V2 = [-(b[1] - a[1]) / s, (b[0] - a[0]) / s],
      q = (p: V2, e: number, z: number) => f.at(p[0] + n[0] * e, p[1] + n[1] * e, z)
    // the roof behind the edge, then the light moulding along it
    m.paint(tile)
    m.face([q(a, 0.08, d - 0.1), q(b, 0.08, d - 0.1), q(b, 0.08, -back), q(a, 0.08, -back)])
    m.paint(edge)
    m.face([q(a, -0.2, d + 0.12), q(b, -0.2, d + 0.12), q(b, 0.12, d + 0.12), q(a, 0.12, d + 0.12)])
    m.face([q(a, 0.12, d + 0.12), q(b, 0.12, d + 0.12), q(b, 0.12, d - 0.1), q(a, 0.12, d - 0.1)])
    m.face([q(b, -0.2, d + 0.12), q(a, -0.2, d + 0.12), q(a, -0.2, d), q(b, -0.2, d)])
  }
}

/** Oriel with slanting sides from v0 to v1, `out` metres deep, with a window row at each height in `rows`. */
export function oriel(
  o: Part,
  f: Face,
  u0: number,
  u1: number,
  v0: number,
  v1: number,
  deep: number,
  rows: number[],
  h: number,
  wall: Paint,
  trim: Paint,
  fine: boolean,
  bars: [number, number],
) {
  const m = o.m,
    s = deep * 0.85,
    plan: V2[] = [
      [u0, 0],
      [u0 + s, deep],
      [u1 - s, deep],
      [u1, 0],
    ],
    at = (q: V2, v: number, e = 0) => f.at(q[0] + (q[0] < (u0 + u1) / 2 ? -e : e), v, q[1] ? q[1] + e : 0)
  for (let i = 0; i < 3; i++) {
    const [a, b] = [plan[i], plan[i + 1]]
    m.paint(wall)
    m.face([at(a, v0), at(b, v0), at(b, v1), at(a, v1)])
    // it swells out of the wall below
    m.face([f.at(a[0] * 0.8 + (u0 + u1) * 0.1, v0 - 0.8, 0), f.at(b[0] * 0.8 + (u0 + u1) * 0.1, v0 - 0.8, 0), at(b, v0), at(a, v0)])
    m.paint(trim)
    for (const v of [v0, v1 - 0.3]) {
      m.face([at(a, v, 0.1), at(b, v, 0.1), at(b, v + 0.3, 0.1), at(a, v + 0.3, 0.1)])
      m.face([at(a, v + 0.3, 0.1), at(b, v + 0.3, 0.1), at(b, v + 0.3), at(a, v + 0.3)])
      m.face([at(b, v, 0.1), at(a, v, 0.1), at(a, v), at(b, v)])
    }
  }
  m.face([at(plan[0], v1), at(plan[1], v1), at(plan[2], v1), at(plan[3], v1)], trim)
  const mid = (u0 + u1) / 2,
    w = u1 - u0 - 2 * s
  for (const v of rows) {
    if (w > 2) for (const k of [-1, 1]) pane(o, f, mid + (k * w) / 4, v, w / 2 - 0.42, h, deep, fine, bars, trim)
    else pane(o, f, mid, v, w - 0.5, h, deep, fine, bars, trim)
    for (const i of [0, 2]) {
      const [a, b] = [plan[i], plan[i + 1]],
        A = f.at(a[0], 0, a[1]),
        B = f.at(b[0], 0, b[1]),
        l = Math.hypot(B[0] - A[0], B[1] - A[1]),
        side = new Face(A, [(B[1] - A[1]) / l, -(B[0] - A[0]) / l, 0])
      pane(o, side, l / 2, v, Math.min(0.6, l - 0.5), h, 0, fine, [1, bars[1]], trim)
    }
  }
}

/** Plaster round the head of an arched window. The plinth of the kit leaves a square hole there, so the wall above would show. */
export function archWall(m: Mesh, f: Face, u: number, v: number, w: number, h: number, arch: number, p: Paint) {
  const spring = v + h - arch,
    top = v + h + 0.3,
    e = 0.3,
    n = 10,
    line: V2[] = Array.from({ length: n + 1 }, (_, i) => {
      const a = Math.PI - (i * Math.PI) / n
      return [u + (Math.cos(a) * w) / 2, spring + Math.sin(a) * arch]
    })
  m.paint(p)
  for (let i = 0; i < n; i++) {
    const [a, b] = [line[i], line[i + 1]]
    m.face([f.at(a[0], a[1], 0.02), f.at(b[0], b[1], 0.02), f.at(b[0], top, 0.02), f.at(a[0], top, 0.02)])
  }
  f.panel(m, u - w / 2 - e, spring, u - w / 2, top, 0.02)
  f.panel(m, u + w / 2, spring, u + w / 2 + e, top, 0.02)
}
