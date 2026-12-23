// Small tools for the two buildings of alter-steinweg-ost.ts. Heights are metres above sea level, places are metres of the block.
import { opening } from '../../../../../kit/building.ts'
import type { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

export const WHITE = '#ebe8e0'
export const pane = (o: Partial<WindowLook> = {}): WindowLook => ({
  w: 1,
  h: 1,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame: WHITE,
  fw: 0.07,
  deep: 0.18,
  arch: 0,
  room: 'office',
  ...o,
})
/** The wall from a to b as a sheet: u from a, v is the height above sea level. Outside is to the right of the way from a to b. */
export function wallFace(a: V2, b: V2): Face & { L: number } {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1])
  return Object.assign(new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]), { L })
}
export type Win = { u: number; v: number; w: number; h: number; look: WindowLook; seed?: number; level?: number }
/** A wall with windows set into it. From afar the windows lie on the wall. */
export function sheet(out: Part, f: Face, ring: V2[], p: Paint, wins: Win[], fine: boolean, reveal: Paint = p) {
  const m = out.m,
    at = (q: V2) => f.at(q[0], q[1]),
    holes = wins.map(w => opening(w.u - w.w / 2, w.v, w.u + w.w / 2, w.v + w.h, w.look.arch))
  m.face(ring.map(at), p, fine ? holes.map(h => h.map(at)) : [])
  wins.forEach((w, i) => {
    const d = fine ? -w.look.deep : 0.03
    out.panes.add(f, w.u - w.w / 2, w.v, w.u + w.w / 2, w.v + w.h, d, w.look, w.seed ?? ((i * 7 + 3) % 11) / 11, w.level ?? 0)
    if (!fine) return
    m.paint(reveal)
    holes[i].forEach((a, k) => {
      const c = holes[i][(k + 1) % holes[i].length]
      m.face([f.at(a[0], a[1], 0), f.at(c[0], c[1], 0), f.at(c[0], c[1], d), f.at(a[0], a[1], d)])
    })
  })
}
export const rect = (u0: number, v0: number, u1: number, v1: number): V2[] => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
]
/** Raised frame of width `e` round an arched opening, without its foot. */
export function frame(m: Mesh, f: Face, w: Win, e: number, d: number, p: Paint) {
  const a = opening(w.u - w.w / 2, w.v, w.u + w.w / 2, w.v + w.h, w.look.arch),
    b = opening(w.u - w.w / 2 - e, w.v, w.u + w.w / 2 + e, w.v + w.h + e, w.look.arch ? w.look.arch + e * 0.6 : 0)
  m.paint(p)
  for (let i = 1; i + 1 < a.length + 1; i++) {
    const j = (i + 1) % a.length,
      [p0, p1, q0, q1] = [a[i], a[j], b[i], b[j]]
    m.face([f.at(p0[0], p0[1], d), f.at(q0[0], q0[1], d), f.at(q1[0], q1[1], d), f.at(p1[0], p1[1], d)])
    m.face([f.at(q0[0], q0[1], d), f.at(q0[0], q0[1], 0), f.at(q1[0], q1[1], 0), f.at(q1[0], q1[1], d)])
  }
}
/** Points on a circle, angles in degrees, counter-clockwise. */
export const arc = (c: V2, r: number, degrees: readonly number[]): V2[] =>
  degrees.map(a => [c[0] + r * Math.cos((a * Math.PI) / 180), c[1] + r * Math.sin((a * Math.PI) / 180)])
/** Keeps the part of a convex outline where `ok` is not negative. */
export function clip(p: V2[], ok: (q: V2) => number): V2[] {
  const o: V2[] = []
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length],
      x = ok(a),
      y = ok(b)
    if (x >= -1e-9) o.push(a)
    if ((x > 1e-9 && y < -1e-9) || (x < -1e-9 && y > 1e-9))
      o.push([a[0] + ((b[0] - a[0]) * x) / (x - y), a[1] + ((b[1] - a[1]) * x) / (x - y)])
  })
  return o
}
/** How far a point lies inside the line from a to b, when the house is on the left of the way. */
export const depthTo = (a: V2, b: V2) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1])
  return (q: V2) => ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])) / l
}
export const lift = (p: V2, z: number): V3 => [p[0], p[1], z]
