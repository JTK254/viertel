// What the houses along the Bäckergasse share. They were rebuilt after the war by many hands to one rule: two storeys of brick, a steep roof
// of clay tiles close behind the wall, and on it one wide dormer under a slanting lid.
//
// MEASURED: the outlines and ridges from the survey; dormers, chimneys and roof windows from the aerial picture; every opening from 27 street
// photos whose cameras were solved together (Mapillary, 10 February 2026), their heights checked house by house against the laser model of the
// surface. The survey takes the wide dormers for the eaves and puts these up to 1.8 m too high, so each front slope is laid anew: from the edge
// that photos and laser agree on up to the ridge of the survey. The lids of the dormers climb 0.8 m to the metre, the roofs 1.1 to 1.45.
import type { Opening } from '../../../../../kit/classical.ts'
import type { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, sweep, tube } from '../../../../../kit/shapes.ts'
import type { BuildingEdit, SurveyBuilding } from '../../../../../kit/types.ts'
import { bump, clinker, foot, house, line, overhang, pipe, rect, skin, WHITE, windows, type Ring, type Win } from './fronts.ts'
import { ground } from './plans.ts'

/** Where one house ends and the next begins, from Schlossplatz to Krummer Timpen. */
export const J: readonly V2[] = [
  [49.45, 90.37],
  [56.63, 86.9],
  [59.7, 85.41],
  [66.55, 82.02],
  [72.18, 79.28],
  [81.39, 74.78],
  [86.25, 72.78],
  [90.93, 70.86],
  [95.61, 68.93],
  [99.96, 67.14],
  [106.47, 64.85],
  [111.36, 63.05],
  [123.1, 59.36],
  [129.09, 57.05],
  [131.98, 55.94],
  [140.3, 53.04],
  [143.59, 51.98],
  [147.39, 50.75],
  [150.83, 49.64],
]
export const SAND: Paint = { mat: 'dressed', tint: '#cfbf97' },
  LIGHT = '#e8e7e1',
  BOARDS: Paint = { mat: 'paint', tint: '#4a423c' },
  GUTTER: Paint = { mat: 'paint', tint: '#7b8184' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#69727a' },
  CEMENT: Paint = { mat: 'concrete', tint: '#8f8b84' },
  SOOT: Paint = { mat: 'plain', tint: '#1f1d1b' },
  PIPE: Paint = { mat: 'paint', tint: '#5b5250' }
export const tiles = (tint: string): Paint => ({ mat: 'roof-tile', tint }),
  /** Bricks standing upright: over openings and as sills. */
  upright = (tint: string) => clinker(tint, true)

export const PLAIN: BuildingEdit = {
  style: 'town-brick',
  surround: 'none',
  course: 'none',
  base: null,
  dormers: 'none',
  chimneys: 0,
  skylights: 0,
  gutter: null,
  floors: 2,
  bay: 2.6,
  win: { frame: '#e6e5df', w: 1.05, h: 1.3, sashes: 2, transom: 0, bars: [2, 3], deep: 0.12 },
  eave: 0,
  verge: 0.05,
  wear: 1,
}

/** The other way round. */
export const flip = (v: V3): V3 => [-v[0], -v[1], -v[2]]
/** A ring in whole centimetres, as the survey has them. */
export const cm = (...l: readonly V3[]) => l.flatMap(p => p.map(c => Math.round(c * 100)))
/** Walls from a base up to the given heights. The ring runs clockwise, `[x, y, top]`; `peaks` puts points into the upper edge behind a corner. */
export const shell = (base: number, ring: readonly V3[], peaks: Record<number, readonly V3[]> = {}) =>
  ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length]
    return cm(a, ...(peaks[i] ?? []), b, [b[0], b[1], base], [a[0], a[1], base])
  })

/** The surveyed house with its front slope laid anew: it meets the wall a→b at `top`, comes out `over` in front of it and keeps its ridge. */
export function settle(p: SurveyBuilding, a: V2, b: V2, top: number, over: number) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [n, e] = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L],
    deep = (x: number, y: number) => (x / 100 - a[0]) * n + (y / 100 - a[1]) * e,
    front = p.roofs.map(r => r[0]).filter(r => r.some((_, i) => i % 3 === 0 && Math.abs(deep(r[i], r[i + 1])) < 0.12)),
    corners = front.flatMap(r => Array.from({ length: r.length / 3 }, (_, i) => [deep(r[i * 3], r[i * 3 + 1]), r[i * 3 + 2] / 100])),
    old = Math.max(...corners.filter(c => Math.abs(c[0]) < 0.12).map(c => c[1])),
    ridge = Math.max(...corners.map(c => c[1])),
    far = corners.filter(c => c[1] > ridge - 0.3).map(c => c[0]),
    D = far.reduce((s, d) => s + d, 0) / far.length,
    tan = (ridge - top) / D,
    lay = (r: number[], out: number) => {
      const q = [...r]
      for (let i = 0; i < r.length; i += 3) {
        const [d, z] = [deep(r[i], r[i + 1]), r[i + 2] / 100]
        if (Math.abs(z - (old + ((ridge - old) * d) / D)) > 0.35 || d > D - 0.1) continue
        const o = Math.abs(d) < 0.12 ? out : -d
        if (Math.abs(d) < 0.12) {
          q[i] = Math.round(r[i] - n * out * 100)
          q[i + 1] = Math.round(r[i + 1] - e * out * 100)
        }
        q[i + 2] = Math.round((top - tan * o) * 100)
      }
      return q
    }
  return { tan, plan: { ...p, walls: p.walls.map(w => lay(w, 0)), roofs: p.roofs.map(r => [lay(r[0], over)]) } }
}

/** A plan without its walls along these lines: they are drawn by hand. */
export const without = (p: SurveyBuilding, ...lines: readonly (readonly [V2, V2])[]): SurveyBuilding => ({
  ...p,
  walls: p.walls.filter(
    w =>
      !lines.some(([a, b]) => {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          [s, t] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
        return w.every((_, i) => {
          if (i % 3) return true
          const [x, y] = [w[i] / 100 - a[0], w[i + 1] / 100 - a[1]],
            u = x * s + y * t
          return Math.abs(x * t - y * s) < 0.12 && u > -0.15 && u < l + 0.15
        })
      }),
  ),
})
/** A gable or another wall beside the front, in whatever shape its roof gives it. */
export function blank(out: Part, f: Face, ring: Ring, p: Paint, list: readonly Opening[], fine: boolean) {
  const us = ring.map(q => q[0]),
    [u0, u1, v0] = [Math.min(...us), Math.max(...us), Math.min(...ring.map(q => q[1]))]
  skin(out, f, ring, p, list, fine, 0, 0)
  bump(out, f, u0, v0, u1, v0 + 6)
  if (fine) foot(out, f, u1 - u0, 0.5)
}
/** Boards under wide eaves with a rim in another colour, closed at both ends, and the gutter in front of them. */
export function boards(
  out: Part,
  path: readonly [V2, V2],
  top: number,
  over: number,
  tan: number,
  under: Paint,
  rim: Paint,
  fine: boolean,
  drip: Paint = GUTTER,
) {
  overhang(out, path, top, over, tan, under, fine, rim, drip)
  if (!fine) return
  const { f, L } = line(path[0], path[1], 0),
    low = top - tan * over - 0.07
  for (const u of [0, L]) {
    const q = [f.at(u, low, 0), f.at(u, low, over + 0.015), f.at(u, low + 0.21, over + 0.015), f.at(u, top + 0.05, 0)]
    out.m.face(u ? q.reverse() : q, rim)
  }
}

export type Front = {
  plan: SurveyBuilding
  /** Further houses of the survey behind the same wall. */ also?: readonly SurveyBuilding[]
  a: V2
  b: V2
  /** Height where the slope meets the wall. */ top: number
  brick: Paint
  tile: Paint
  /** How far the eaves come out. */ over?: number
  /** Pitch, when the plan already has its true roof. */ tan?: number
  /** Lower edge of the wall. */ low?: number
  /** Everything set into the wall. */ list?: readonly Opening[]
  /** No boards under the eaves: a cornice takes their place. */ bare?: boolean
  edit?: BuildingEdit
}
/** The house, its front with all openings, the eaves with the gutter. The zero of the front is sea level: v is a height in metres. */
export function front(o: Front, fine: boolean) {
  const { a, b, top, over = 0.36 } = o,
    { f, L } = line(a, b, 0),
    { plan, tan } = o.tan ? { plan: o.plan, tan: o.tan } : settle(o.plan, a, b, top, over),
    out = house(plan, { ...PLAIN, wall: o.brick, roof: o.tile, ...o.edit }, [[a, b]], fine),
    list = o.list ?? [],
    // a door that reached below the wall would be filled with bricks again
    low = Math.min(o.low ?? Math.min(ground(...a), ground(...b)) - 0.4, ...list.flatMap(h => h.ring(f, h.u, h.v).map(q => q[2] - 0.05)))
  for (const p of o.also ?? [])
    out.put(house(settle(p, a, b, top, over).plan, { ...PLAIN, wall: o.brick, roof: o.tile, ...o.edit }, [[a, b]], fine), [0, 0, 0])
  skin(out, f, rect(0, low, L, top), o.brick, list, fine, 0, 0.35)
  bump(out, f, 0, low, L, top)
  if (!o.bare) overhang(out, [a, b], top, over, tan, BOARDS, fine, BOARDS, GUTTER)
  if (fine) foot(out, f, L, 0.5)
  return { out, m: out.m, f, L, tan }
}

/** The usual window: two white sashes with glazing bars, bare brick at its sides, a thin dark sill. */
export const casements = (w: number, h: number, side: Paint, fine: boolean, more: Partial<Win> = {}) =>
  windows(
    {
      w,
      h,
      sashes: [0.5, 0.5],
      bars: [2, 3],
      frame: LIGHT,
      e: 0.052,
      deep: 0.13,
      side,
      sill: { mat: 'concrete', tint: '#6b605a' },
      ledge: [0.045, 0.05, 0.05],
      room: 'home',
      ...more,
    },
    fine,
  )
/** A window in a frame of pale sandstone; `w` and `h` are the opening inside it. */
export const framed = (w: number, h: number, fine: boolean, more: Partial<Win> = {}) =>
  casements(w, h, SAND, fine, { sill: null, deep: 0.2, stone: { e: 0.12, foot: 0.12, d: 0.015, p: SAND }, ...more })
/** The stone frame of a door: two jambs and a lintel round the opening, `e` wide. */
export function portal(m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, e = 0.12, d = 0.03, p: Paint = SAND) {
  f.block(m, u0 - e, v0, u0, v1, 0, d, p)
  f.block(m, u1, v0, u1 + e, v1, 0, d, p)
  f.block(m, u0 - e, v1, u1 + e, v1 + e, 0, d, p)
}
/** Bricks standing upright above an opening. */
export const lintel = (m: Mesh, f: Face, u0: number, u1: number, v: number, p: Paint, h = 0.25) =>
  f.panel(m, u0 - 0.06, v, u1 + 0.06, v + h, 0.006, p)
/** A step or a slab in front of the wall, also for the feet. */
export function slab(out: Part, f: Face, u0: number, v0: number, u1: number, v1: number, d: number, p: Paint = CEMENT) {
  f.block(out.m, u0, v0, u1, v1, 0, d, p)
  out.hit.face([f.at(u0, v1, d), f.at(u1, v1, d), f.at(u1, v1, -0.1), f.at(u0, v1, -0.1)], 'plain')
  out.hit.face([f.at(u0, v0, d), f.at(u1, v0, d), f.at(u1, v1, d), f.at(u0, v1, d)], 'plain')
}
/** A window of the cellar just above the pavement, behind bars. */
export function cellar(m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, fine: boolean) {
  f.panel(m, u0, v0, u1, v1, 0.008, SOOT)
  if (!fine) return
  for (let u = u0 + 0.08; u < u1 - 0.03; u += 0.11) f.block(m, u - 0.008, v0, u + 0.008, v1, 0.01, 0.026, { mat: 'paint', tint: '#5a5753' })
}

/** A half-round gutter along the front, its lower edge at v, its back `d` in front of the wall. */
export const gutter = (m: Mesh, f: Face, u0: number, u1: number, v: number, d: number, p: Paint = GUTTER) =>
  sweep(
    m,
    [f.at(u0, 0, d), f.at(u1, 0, d)].map((q): V2 => [q[0], q[1]]),
    [
      [0, 0.03],
      [0.03, -0.01],
      [0.1, -0.01],
      [0.13, 0.03],
      [0.13, 0.11],
      [0.11, 0.11],
    ],
    v,
    p,
  )
/** A cornice in place of boards, `[from, to, depth, paint]` from below; the gutter lies on it. */
export function cornice(out: Part, f: Face, L: number, steps: readonly (readonly [number, number, number, Paint])[], p: Paint = GUTTER) {
  for (const [v, w, d, paint] of steps) f.block(out.m, 0, v, L, w, 0, d, paint)
  const [, top, d] = steps[steps.length - 1]
  gutter(out.m, f, 0, L, top, d - 0.02, p)
}
/** Louvred shutters folded back left and right of a window that is `w` wide. */
export function louvres(m: Mesh, f: Face, u: number, v: number, w: number, h: number, fine: boolean, p: Paint = WHITE, s = 0.5) {
  for (const k of [-1, 1]) {
    const u0 = k < 0 ? u - w / 2 - s - 0.02 : u + w / 2 + 0.02
    f.block(m, u0, v, u0 + s, v + h, 0.03, 0.07, p)
    if (!fine) continue
    f.panel(m, u0 + 0.055, v + 0.06, u0 + s - 0.055, v + h - 0.06, 0.071, { mat: 'paint', tint: '#a9aaa5' })
    for (let z = v + 0.075; z < v + h - 0.1; z += 0.062) f.panel(m, u0 + 0.055, z, u0 + s - 0.055, z + 0.04, 0.078, p)
  }
}

/** The wide dormer of this row: a front of windows `back` behind the wall, slate at its sides, a lid that climbs until it meets the slope at
 *  the depth `meet`. */
export function lid(
  out: Part,
  f: Face,
  o: {
    u0: number
    u1: number
    back: number
    /** Upper edge of its front. */ v1: number
    meet: number
    eave: number
    tan: number
    tile: Paint
    skin?: Paint
    /** Its two sides, if they are not like its front. */ cheek?: Paint
    list?: (foot: number) => readonly Opening[]
  },
  fine: boolean,
) {
  const { u0, u1, back, v1, meet, eave, tan, tile } = o,
    m = out.m,
    side = o.skin ?? SLATE,
    v0 = eave + tan * back,
    top = eave + tan * meet,
    rise = (top - v1) / (meet - back),
    [E, F, T] = [0.1, 0.22, 0.1], // the lid stands out at the sides and in front; its thickness
    a = (u: number, v: number, d: number) => f.at(u, v, d),
    low = v1 - rise * F
  skin(out, f, rect(u0, v0 - 0.06, u1, v1 + 0.02), side, o.list?.(v0) ?? [], fine, -back, 0)
  m.face([a(u0, v0, -back), a(u0, v1, -back), a(u0, top, -meet)], o.cheek ?? side)
  m.face([a(u1, v0, -back), a(u1, top, -meet), a(u1, v1, -back)], o.cheek ?? side)
  const [p, q] = [low + T, top + T + 0.02]
  m.face([a(u0 - E, p, F - back), a(u1 + E, p, F - back), a(u1 + E, q, -meet - 0.06), a(u0 - E, q, -meet - 0.06)], tile)
  m.face([a(u0 - E, low - 0.05, F - back), a(u1 + E, low - 0.05, F - back), a(u1 + E, p, F - back), a(u0 - E, p, F - back)], BOARDS)
  if (!fine) return v0
  m.face([a(u0 - E, low - 0.05, F - back), a(u0 - E, p, F - back), a(u0 - E, q, -meet), a(u0 - E, q - T - 0.06, -meet)], BOARDS)
  m.face([a(u1 + E, p, F - back), a(u1 + E, low - 0.05, F - back), a(u1 + E, q - T - 0.06, -meet), a(u1 + E, q, -meet)], BOARDS)
  m.face(
    [a(u1 + E, low - 0.05, F - back), a(u0 - E, low - 0.05, F - back), a(u0 - E, q - T - 0.06, -meet), a(u1 + E, q - T - 0.06, -meet)],
    BOARDS,
  )
  // a strip of lead where its front stands on the tiles, a gutter and the pipe that lets it out on the roof
  f.block(m, u0 - 0.05, v0 - 0.03, u1 + 0.05, v0 + 0.05, -back, -back + 0.05, { mat: 'paint', tint: '#74797c' })
  gutter(m, f, u0 - E - 0.03, u1 + E + 0.03, low - 0.02, F - back)
  tube(
    m,
    [a(u1 + E - 0.02, low, F - back + 0.05), a(u1 + E - 0.02, low - 0.16, F - back + 0.03), a(u1 + 0.02, low - 0.32, -back + 0.06)],
    0.035,
    6,
    GUTTER,
  )
  return v0
}

/** A lantern on an iron arm. */
export function lantern(
  out: Part,
  f: Face,
  u: number,
  v: number,
  frame: Paint = { mat: 'paint', tint: '#e6e4dc' },
  d = 0.3,
  s = 1,
  glass = '#e9d9b0',
) {
  const m = out.m,
    ring = (w: number, h: number): V3[] => [
      f.at(u - w, v + h, d + w),
      f.at(u + w, v + h, d + w),
      f.at(u + w, v + h, d - w),
      f.at(u - w, v + h, d - w),
    ],
    [a, b, c] = [ring(0.09 * s, 0), ring(0.15 * s, 0.33 * s), ring(0.05 * s, 0.46 * s)]
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    m.face([a[i], a[j], b[j], b[i]], { mat: 'plain', tint: glass })
    m.face([b[i], b[j], c[j], c[i]], frame)
    tube(m, [a[i], b[i]], 0.012 * s, 4, frame)
    tube(m, [b[i], b[j]], 0.016 * s, 4, frame)
  }
  m.face([...a].reverse(), frame)
  m.face(c, frame)
  tube(m, [f.at(u, v - 0.02, d), f.at(u, v - 0.09, d), f.at(u, v - 0.16, 0.12), f.at(u, v - 0.16, 0)], 0.017 * s, 5, frame)
  f.block(m, u - 0.05, v - 0.24, u + 0.05, v - 0.06, 0, 0.03, frame)
}
/** Down from the gutter of the front. `from`: how far out the gutter hangs. */
export const drain = (out: Part, f: Face, u: number, o: { top: number; tan: number; over?: number }, p: Paint = GUTTER) => {
  const [x, y] = f.at(u, 0),
    over = o.over ?? 0.36
  pipe(out, f, u, o.top - o.tan * over + 0.02, ground(x, y), over + 0.07, p)
}
