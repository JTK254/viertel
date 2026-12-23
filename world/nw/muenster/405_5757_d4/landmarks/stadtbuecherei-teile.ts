// Colours and small tools shared by the two bodies of the city library.
// Everything in these files is written in the block's own metres (x east, y north) and in metres above sea level, exactly as in
// survey.json, so that a number here can be compared with the survey, the plan and the aerial picture without any arithmetic.
import { stoneWindow, holeOf, type Opening } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import { add, cross, dot, normalOf, sub, unit, type Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { Face } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

export const WHITE: Paint = { mat: 'plaster', tint: '#f3f0e9' },
  /** Painted steel and smooth concrete: the gate, the struts of the canopy. */ SMOOTH: Paint = { mat: 'plain', tint: '#efede7' },
  CLINKER: Paint = { mat: 'brick', tint: '#46474b' },
  RUSTY: Paint = { mat: 'brick', tint: '#514648' },
  /** Copper that has only turned brown so far. */ BRONZE: Paint = { mat: 'plain', tint: '#50463f' },
  SEAM: Paint = { mat: 'plain', tint: '#3d3530' },
  /** Copper that lies flatter and has gone greyer. */ DULL: Paint = { mat: 'plain', tint: '#66665f' },
  /** The same copper lying flat, where rain has begun to turn it green. */ PATINA: Paint = { mat: 'copper', tint: '#6b746f' },
  SHADE: Paint = { mat: 'plain', tint: '#362e29' }
export const BLACK: Paint = { mat: 'plain', tint: '#23262a' },
  STEEL: Paint = { mat: 'metal', tint: '#a5a7a6' },
  LEAD: Paint = { mat: 'lacquer', tint: '#9c9e9e' },
  GRAVEL: Paint = { mat: 'roof-flat', tint: '#a3978a' },
  FRAME = '#24272b'
/** Glass seen from far away. */ export const GLASS: Paint = { mat: 'lacquer', tint: '#2c3640' }

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const mix3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
export const dist = (a: V2 | V3, b: V2 | V3) => Math.hypot(b[0] - a[0], b[1] - a[1])
export const up = (p: V2, z: number): V3 => [p[0], p[1], z]

/** A plain window set into a wall: dark frame, white reveal, thin dark sill. */
export function pane(w: number, h: number, fine: boolean, o: Partial<WindowLook> & { trim?: Paint; nosill?: boolean } = {}): Part {
  const p = stoneWindow(
    {
      w,
      h,
      surround: 0,
      sill: 0,
      trim: WHITE,
      sashes: 1,
      transom: 0,
      bars: [1, 1],
      frame: FRAME,
      fw: 0.07,
      deep: 0.16,
      room: 'office',
      ...o,
    },
    fine,
  )
  if (fine && !o.nosill) new Face([-w / 2, 0, 0], [0, -1, 0]).block(p.m, -0.06, -0.09, w + 0.06, 0, -0.1, 0.06, BLACK)
  return p
}
/** Puts a window into a wall that runs from `a`: `u` metres along it, lower edge at height `z`. */
export const set = (part: Part, w: number, h: number, u: number, z: number): Opening => ({ u, v: z, part, ring: holeOf(w, h) })

/** A thin raised line from p to q on a sheet of metal with the outward normal n: a standing seam. */
export function seam(m: Mesh, p: V3, q: V3, n: V3, w = 0.035, h = 0.05, paint: Paint = SEAM) {
  const s = unit(cross(n, sub(q, p))),
    a = (e: V3, k: number, d: number) => add(add(e, s, (k * w) / 2), n, d)
  m.face([a(p, -1, h), a(q, -1, h), a(q, 1, h), a(p, 1, h)].reverse(), paint)
  m.face([a(p, -1, 0), a(q, -1, 0), a(q, -1, h), a(p, -1, h)].reverse())
  m.face([a(p, 1, h), a(q, 1, h), a(q, 1, 0), a(p, 1, 0)].reverse())
}
/** Sheet metal stretched between a lower and an upper line, both given from left to right as seen from outside, with a seam every `every` metres. */
export function skin(m: Mesh, low: readonly [V3, V3], high: readonly [V3, V3], p: Paint, fine: boolean, every = 0.62, rib: Paint = SEAM) {
  const ring = [low[0], low[1], high[1], high[0]],
    n = normalOf(ring)
  m.face([low[0], low[1], high[1]], p)
  m.face([low[0], high[1], high[0]], p)
  if (!fine || !every) return
  const k = Math.max(1, Math.round(Math.hypot(...sub(low[1], low[0])) / every))
  for (let i = 0; i <= k; i++) seam(m, mix3(low[0], low[1], i / k), mix3(high[0], high[1], i / k), n, 0.035, 0.05, rib)
}
/** Window lying in such a sheet, between the parts t0…t1 of its length and s0…s1 of its height. */
export function rooflight(
  out: Part,
  low: readonly [V3, V3],
  high: readonly [V3, V3],
  t0: number,
  t1: number,
  s0: number,
  s1: number,
  n = 2,
) {
  const at = (t: number, s: number) => mix3(mix3(low[0], low[1], t), mix3(high[0], high[1], t), s),
    [a, b, c] = [at(t0, s0), at(t1, s0), at(t1, s1)],
    nor = unit(cross(sub(b, a), sub(c, b))),
    f = new Face(a, nor, unit(sub(b, a))),
    [w] = f.uv(b),
    [, h] = f.uv(at(t0, s1))
  f.block(out.m, -0.08, -0.08, w + 0.08, h + 0.08, 0, 0.1, BLACK)
  for (let i = 0; i < n; i++)
    f.panel(out.m, (i * w) / n + 0.05, 0.05, ((i + 1) * w) / n - 0.05, h - 0.05, 0.112, { mat: 'lacquer', tint: '#8fa3b3' })
}
/** Glass wall in a dark steel grid from a to b (outside on the right). `top` gives its height at a and b, `rows` the heights of the bars.
 * Behind it: small dark rooms, or `rooms` large ones side by side, or, with `floor`, the real inside of the house from that height up. */
export function curtain(
  out: Part,
  a: V2,
  b: V2,
  z0: number,
  top: V2,
  cols: number,
  rows: readonly number[],
  fine: boolean,
  look: Partial<WindowLook> = {},
  { half = 0.03, rooms = 0, floor = 0 }: { /** Half the width of the upright bars. */ half?: number; rooms?: number; floor?: number } = {},
) {
  const L = dist(a, b),
    f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]),
    zt = (u: number) => lerp(top[0], top[1], u / L)
  if (!fine) return void out.m.face([f.at(0, z0), f.at(L, z0), f.at(L, zt(L)), f.at(0, zt(0))], GLASS)
  const back = floor ? [floor, floor] : [zt(L), zt(0)]
  out.m.face([f.at(0, z0, -0.14), f.at(L, z0, -0.14), f.at(L, back[0], -0.14), f.at(0, back[1], -0.14)], { mat: 'plain', tint: '#1b2126' })
  if (floor) out.clear.face([f.at(0, floor, -0.05), f.at(L, floor, -0.05), f.at(L, zt(L), -0.05), f.at(0, zt(0), -0.05)], GLASS)
  const W: WindowLook = {
    w: 1,
    h: 1,
    sill: 0,
    sashes: 1,
    transom: 0,
    bars: [1, 1],
    frame: FRAME,
    fw: 0.03,
    deep: 0,
    arch: 0,
    room: 'dark',
    ...look,
  }
  for (let i = 0; i < rooms; i++) {
    const u1 = ((i + 1) * L) / rooms
    out.panes.add(f, (i * L) / rooms, z0, u1, Math.min(zt((i * L) / rooms), zt(u1)), -0.1, W, (i * 5 + 2) / 13)
  }
  for (let i = 0; i < cols; i++) {
    const u0 = (i * L) / cols,
      u1 = ((i + 1) * L) / cols,
      zs = [z0, ...rows.filter(z => z < Math.min(zt(u0), zt(u1)) - 0.25), Math.min(zt(u0), zt(u1))]
    for (let k = 0; k + 1 < zs.length; k++) {
      if (!floor && !rooms) out.panes.add(f, u0, zs[k], u1, zs[k + 1], -0.1, W, (i * 7 + k * 3) / 41 - Math.floor((i * 7 + k * 3) / 41))
      if (k) f.block(out.m, u0, zs[k] - 0.027, u1, zs[k] + 0.027, -0.08, 0.02, BLACK)
    }
  }
  for (let i = 0; i <= cols; i++) {
    const u = Math.min(L - half, Math.max(half, (i * L) / cols))
    f.block(out.m, u - half, z0, u + half, zt(u), -0.1, 0.04, BLACK)
  }
}
/** Square beam between two points. */
export function beam(m: Mesh, p: V3, q: V3, w: number, h: number, paint: Paint) {
  const d = unit(sub(q, p)),
    s = unit(cross(d, Math.abs(d[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1])),
    t = cross(s, d),
    c = (e: V3, i: number, k: number) => add(add(e, s, (i * w) / 2), t, (k * h) / 2),
    R: V2[] = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]
  m.paint(paint)
  for (let i = 0; i < 4; i++) {
    const [a, b] = [R[i], R[(i + 1) % 4]],
      ring = [c(p, a[0], a[1]), c(p, b[0], b[1]), c(q, b[0], b[1]), c(q, a[0], a[1])],
      mid = add(p, q),
      out = sub(add(ring[0], ring[2]), mid)
    m.face(dot(normalOf(ring), out) > 0 ? ring : ring.reverse())
  }
  for (const [e, k] of [
    [p, -1],
    [q, 1],
  ] as const) {
    const ring = R.map(r => c(e, r[0], r[1]))
    m.face(dot(normalOf(ring), d) * k > 0 ? ring : ring.reverse())
  }
}
/** A flat polygon that is made to look up or down, whichever way round its corners are listed. */
export function level(m: Mesh, ring: readonly V3[], p: Paint, down = false) {
  const n = normalOf(ring)
  m.face(n[2] > 0 !== down ? ring : [...ring].reverse(), p)
}
/** Clinker wall with a few rusty courses, as in the photos. */
export function courses(m: Mesh, f: Face, u0: number, u1: number, zs: readonly number[], fine: boolean) {
  if (fine) for (const z of zs) f.panel(m, u0, z, u1, z + 0.085, 0.012, RUSTY)
}
