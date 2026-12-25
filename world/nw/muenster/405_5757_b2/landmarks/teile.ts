// Small shared pieces for the plain modern buildings of this block: a volume from its outline, with rows of windows.
// Everything is written in block metres; `at` of the landmark is taken off when a point is drawn.
import { front, holeOf, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { Part, type Landmark } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import type { Face } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

export const ccw = (r: V2[]): V2[] =>
  r.reduce((s, a, i) => s + a[0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * a[1], 0) < 0 ? [...r].reverse() : r
/** Shifts block metres to the landmark's origin. */
export const local = (r: V2[], at: readonly [number, number]): V2[] => r.map(p => [p[0] - at[0], p[1] - at[1]])

/** A plain window: no stone round it, only a sill if wanted. */
export function pane(
  fine: boolean,
  w: number,
  h: number,
  o: Partial<WindowLook> & { sill?: number; trim?: Paint; surround?: number; proud?: number } = {},
) {
  const part = stoneWindow(
    {
      w,
      h,
      arch: 0,
      sashes: 1,
      bars: [1, 1],
      transom: 0,
      frame: '#d9d9d6',
      fw: 0.07,
      room: 'home',
      deep: 0.16,
      surround: 0,
      sill: 0,
      ...o,
    },
    fine,
  )
  return (u: number, v: number): Opening => ({ u, v, part, ring: holeOf(w, h, o.arch ?? 0) })
}
/** Openings at even distances of about `step`, `edge` from both corners. */
export const evenly = (L: number, step: number, edge = 1.4): number[] => {
  const n = Math.max(1, Math.round((L - edge * 2) / step) + 1)
  return Array.from({ length: n }, (_, i) => (n === 1 ? L / 2 : edge + ((L - edge * 2) * i) / (n - 1)))
}
/** Upright walls over an outline. `openings` is asked once for every edge. */
export function volume(
  out: Part,
  ring: V2[],
  z0: number,
  z1: number,
  p: Paint,
  lid: Paint | null,
  fine: boolean,
  openings: (i: number, L: number, f: V2) => Opening[] = () => [],
  skip: number[] = [],
): Face[] {
  const faces = ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length],
      L = Math.hypot(b[0] - a[0], b[1] - a[1])
    return skip.includes(i)
      ? wall(new Part(), a, b, z0, z1, p, [], false)
      : wall(out, a, b, z0, z1, p, openings(i, L, [(b[1] - a[1]) / L, (a[0] - b[0]) / L]), fine)
  })
  if (lid)
    out.m.face(
      ring.map(q => [q[0], q[1], z1] as V3),
      lid,
    )
  return faces
}
/** Low rim round a flat roof. */
export function rim(out: Part, ring: V2[], z: number, h: number, p: Paint, w = 0.3) {
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n: V2 = [(b[1] - a[1]) / L, (a[0] - b[0]) / L],
      q = (c: V2, d: number, y: number): V3 => [c[0] + n[0] * d, c[1] + n[1] * d, y]
    out.m.face([q(a, 0.04, z), q(b, 0.04, z), q(b, 0.04, z + h), q(a, 0.04, z + h)], p)
    out.m.face([q(b, -w, z), q(a, -w, z), q(a, -w, z + h), q(b, -w, z + h)], p)
    out.m.face([q(a, 0.04, z + h), q(b, 0.04, z + h), q(b, -w, z + h), q(a, -w, z + h)], p)
  })
}
/** Gabled roof between two parallel eaves a0→a1 and b1→b0 with its ridge r0→r1; ends closed with `end`. */
export function saddle(out: Part, a0: V2, a1: V2, b1: V2, b0: V2, r0: V2, r1: V2, ze: number, zr: number, p: Paint, end: Paint) {
  const e = (q: V2): V3 => [q[0], q[1], ze],
    r = (q: V2): V3 => [q[0], q[1], zr]
  out.m.face([e(a0), e(a1), r(r1), r(r0)], p)
  out.m.face([e(b1), e(b0), r(r0), r(r1)], p)
  out.m.face([e(b0), e(a0), r(r0)], end)
  out.m.face([e(a1), e(b1), r(r1)], end)
}
type Sheet = Part['m']
/** A flat face that looks towards `n`, whatever way round its corners are given. */
export function facing(m: Sheet, pts: V3[], n: V3, p: Paint) {
  let s = 0
  for (let i = 1; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]].map(q => [q[0] - pts[0][0], q[1] - pts[0][1], q[2] - pts[0][2]])
    s += (a[1] * b[2] - a[2] * b[1]) * n[0] + (a[2] * b[0] - a[0] * b[2]) * n[1] + (a[0] * b[1] - a[1] * b[0]) * n[2]
  }
  m.face(s < 0 ? [...pts].reverse() : pts, p)
}
/** A roof slope with an underside, so that the eaves can be seen from the street. */
export function slope(m: Sheet, pts: V3[], p: Paint, thick = 0.12) {
  facing(m, pts, [0, 0, 1], p)
  facing(
    m,
    pts.map(q => [q[0], q[1], q[2] - thick] as V3),
    [0, 0, -1],
    p,
  )
}
/** A closed doorway: walls of the reveal, a ceiling and the leaf at its back. */
export function portal(w: number, h: number, deep: number, reveal: Paint, leaf: Paint): Part {
  const p = new Part(),
    f = front(),
    a = w / 2
  facing(p.m, [f.at(-a, 0, 0), f.at(-a, 0, -deep), f.at(-a, h, -deep), f.at(-a, h, 0)], [1, 0, 0], reveal)
  facing(p.m, [f.at(a, 0, 0), f.at(a, 0, -deep), f.at(a, h, -deep), f.at(a, h, 0)], [-1, 0, 0], reveal)
  facing(p.m, [f.at(-a, h, 0), f.at(-a, h, -deep), f.at(a, h, -deep), f.at(a, h, 0)], [0, 0, -1], reveal)
  facing(p.m, [f.at(-a, 0, 0), f.at(-a, 0, -deep), f.at(a, 0, -deep), f.at(a, 0, 0)], [0, 0, 1], reveal)
  facing(p.m, [f.at(-a, 0, -deep), f.at(a, 0, -deep), f.at(a, h, -deep), f.at(-a, h, -deep)], [0, -1, 0], leaf)
  return p
}
export const set = (part: Part, w: number, h: number, u: number, v: number): Opening => ({ u, v, part, ring: holeOf(w, h) })
/** A boxy dormer with a flat lid: its front lies `d` behind the wall `f`, its back `back` behind it. */
export function dormer(
  out: Part,
  f: Face,
  u0: number,
  u1: number,
  z0: number,
  z1: number,
  d: number,
  back: number,
  p: Paint,
  lid: Paint,
  windows: [number, number][],
  frame = '#ecebe6',
) {
  f.block(out.m, u0, z0, u1, z1, -back, -d, p)
  f.block(out.m, u0 - 0.14, z1, u1 + 0.14, z1 + 0.13, -back - 0.2, -d + 0.2, lid)
  for (const [a, b] of windows)
    out.panes.add(
      f,
      a,
      z0 + 0.25,
      b,
      z1 - 0.12,
      -d + 0.02,
      { w: b - a, h: z1 - z0 - 0.37, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame, fw: 0.07, deep: 0, arch: 0, room: 'home' },
      (a * 3.7 + 9) % 1,
    )
}
/** Iron railing before a window. */
export function rail(out: Part, f: Face, u0: number, u1: number, z0: number, z1: number, d: number, p: Paint, step = 0.13) {
  for (const z of [z0, z1]) f.block(out.m, u0, z - 0.02, u1, z + 0.02, d - 0.03, d, p)
  const n = Math.round((u1 - u0) / step)
  for (let i = 0; i <= n; i++)
    f.block(out.m, u0 + ((u1 - u0) * i) / n - 0.009, z0, u0 + ((u1 - u0) * i) / n + 0.009, z1, d - 0.024, d - 0.006, p)
  for (const u of [u0, u1]) f.block(out.m, u - 0.015, z1 - 0.02, u + 0.015, z1 + 0.02, 0, d, p)
}
/** Several houses of one street as one landmark. Each has its own file, its own origin and the bearing 180. */
export function row(title: string, houses: Landmark[]): Landmark {
  const [x, y] = houses[0].at,
    z = houses[0].z!
  return {
    title,
    sources: [...new Set(houses.flatMap(h => h.sources))],
    at: [x, y],
    bearing: 180,
    z,
    build(c) {
      const out = new Part()
      for (const h of houses) out.put(h.build(c), [h.at[0] - x, h.at[1] - y, h.z! - z])
      return out
    },
  }
}
export { front }
