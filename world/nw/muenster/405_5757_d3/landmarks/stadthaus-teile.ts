// Shared by all parts of Stadthaus 1: colours, plain walls, the windows of the brick wings, the window grid of the two slabs, railings.
// Axes of the whole model: the origin is the south-west corner of the long slab, x runs along Klemensstrasse to the east,
// y along Heinrich-Bruening-Strasse to the north, z = 0 lies 61.00 m above sea level.
import { band, front, hole } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

export const BRICK: Paint = { mat: 'brick', tint: '#905c4a' }, // the low wings; the block's recipe uses the same colour for the surveyed ones
  CLINKER: Paint = { mat: 'brick', tint: '#914a36' }, // the two slabs, clad anew in 2006/07 with clinker made after the old one
  SAND: Paint = { mat: 'stone', tint: '#cdbb93' },
  CONCRETE: Paint = { mat: 'plaster', tint: '#bebcb5' },
  POST: Paint = { mat: 'plaster', tint: '#d3cec2' },
  CREAM: Paint = { mat: 'plaster', tint: '#dccda8' },
  BRONZE: Paint = { mat: 'metal', tint: '#5a4a42' },
  DARK: Paint = { mat: 'paint', tint: '#2b2e31' },
  GREY: Paint = { mat: 'metal', tint: '#6d7276' },
  ROOF: Paint = { mat: 'roof-flat', tint: '#737d7d' },
  SOFFIT: Paint = { mat: 'plain', tint: '#c9c7c0' },
  INNER: Paint = { mat: 'plaster', tint: '#a5a196', k: 0.75 },
  BASALT: Paint = { mat: 'stone', tint: '#6d757c' },
  STEP: Paint = { mat: 'stone', tint: '#a8a59c' }
/** Lowest edge of all walls: the ground falls by a metre towards Klemensstrasse. */
export const FOOT = -1.6

export type Rect = readonly [u0: number, v0: number, u1: number, v1: number]
export const pane = (room: WindowLook['room'], frame = '#e9e8e4', o: Partial<WindowLook> = {}): WindowLook => ({
  w: 1,
  h: 1,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame,
  fw: 0.055,
  deep: 0,
  arch: 0,
  room,
  ...o,
})
/** The wall from a to b; its outside lies to the right of the way, so houses are walked round counter-clockwise. */
export const side = (a: V2, b: V2): { f: Face; L: number } => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1])
  return { f: new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]), L }
}
export const rectHole = (f: Face, [u0, v0, u1, v1]: Rect, d = 0): V3[] => [
  f.at(u0, v0, d),
  f.at(u0, v1, d),
  f.at(u1, v1, d),
  f.at(u1, v0, d),
]
export const level = (ring: readonly V2[], z: number): V3[] => ring.map(([x, y]): V3 => [x, y, z])
/** Ceiling over a counter-clockwise outline: seen from below. */
export const ceiling = (m: Mesh, ring: readonly V2[], z: number, p: Paint = SOFFIT) => m.face(level(ring, z).reverse(), p)
/** Something solid to bump into, from corner to corner. */
export const solid = (p: Part, x0: number, y0: number, x1: number, y1: number, z0: number, z1: number) =>
  box(p.hit, [(x0 + x1) / 2, (y0 + y1) / 2, z0], x1 - x0, y1 - y0, z1 - z0)

/** Window of the brick wings: a square opening in a flat frame of yellow sandstone, dark casing, pale sash. Its origin is the middle of the lower edge. */
export function framed(
  w: number,
  h: number,
  fine: boolean,
  o: { e?: number; room?: WindowLook['room']; panel?: number; open?: boolean } = {},
): Part {
  const p = new Part(),
    f = front(),
    m = p.m,
    e = o.e ?? 0.22,
    low = -(o.panel ?? 0),
    look = pane(o.room ?? 'office')
  if (!fine) {
    f.panel(m, -w / 2 - e, low - e, w / 2 + e, h + e, 0.02, SAND)
    p.panes.add(f, -w / 2, 0, w / 2, h, 0.04, look, w)
    return p
  }
  m.paint(SAND)
  // the frame, standing 4 cm out of the brick, with the reveal
  band(m, f, w, h, 0, e, 0.04, SAND, -0.16)
  f.block(m, -w / 2 - e, low - e, w / 2 + e, low, -0.02, 0.04, SAND)
  if (o.panel) {
    // the frame reaches down past a panel of upright bricks, every other one pushed forward
    f.block(m, -w / 2 - e, low, -w / 2, 0, -0.02, 0.04, SAND)
    f.block(m, w / 2, low, w / 2 + e, 0, -0.02, 0.04, SAND)
    f.panel(m, -w / 2, low, w / 2, 0, -0.05, { mat: 'brick', tint: '#a9624a', k: 0.82 })
    const cols = 11,
      rows = 4,
      g = 0.012
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const u = -w / 2 + (w * i) / cols,
          v = low + ((0.02 - low - 0.06) * (j + (i % 2 ? 0.25 : 0))) / rows
        f.block(m, u + g, v + g, u + w / cols - g, Math.min(-0.05, v - low / rows - g), -0.05, (i + j) % 2 ? 0.015 : -0.02, {
          mat: 'plain',
          tint: (i * 3 + j) % 4 ? '#a45b43' : '#b56a4e',
        })
      }
  }
  // dark casing, and a sill of dark metal
  f.block(m, -w / 2, 0, -w / 2 + 0.05, h, -0.16, -0.1, DARK)
  f.block(m, w / 2 - 0.05, 0, w / 2, h, -0.16, -0.1, DARK)
  f.block(m, -w / 2, h - 0.05, w / 2, h, -0.16, -0.1, DARK)
  f.block(m, -w / 2 - 0.02, -0.03, w / 2 + 0.02, 0.07, -0.16, 0.07, DARK)
  p.panes.add(f, -w / 2 + 0.05, 0.07, w / 2 - 0.05, h - 0.05, -0.13, look, w * 7)
  return p
}
export type Spot = { u: number; v: number; w: number; h: number; part: Part }
/** Flat wall from a to b between two heights with windows hung into it, and doors cut out of it. */
export function brick(
  out: Part,
  a: V2,
  b: V2,
  z0: number,
  z1: number,
  list: readonly Spot[],
  fine: boolean,
  p: Paint = BRICK,
  cuts: readonly Rect[] = [],
) {
  const { f, L } = side(a, b)
  out.m.face([f.at(0, z0), f.at(L, z0), f.at(L, z1), f.at(0, z1)], p, [
    ...(fine ? list.map(q => hole(f, q.u, q.v, q.w, q.h)) : []),
    ...cuts.map(c => rectHole(f, c)),
  ])
  for (const q of list) out.on(f, q.part, q.u, q.v)
  return { f, L }
}

/** How one field of the slabs' concrete grid is divided: narrow, wide, wide, narrow, with pale posts between. */
const fields = (w: number) => {
  const [edge, post, slim] = [0.12, 0.2, 0.62],
    wide = (w - 2 * edge - 3 * post - 2 * slim) / 2,
    cuts: V2[] = []
  let u = edge
  for (const q of [slim, wide, wide, slim]) {
    cuts.push([u, u + q])
    u += q + post
  }
  return cuts
}
/** One storey of one field: concrete beam with a ledge, brick under the wide windows and pale render under the narrow ones, dark sill, four windows. */
export function field(w: number, h: number, fine: boolean, seed: number, kind: 'office' | 'core' = 'office'): Part {
  const p = new Part(),
    f = front(),
    m = p.m,
    look = pane('office'),
    sill = 1.44
  if (!fine) {
    f.panel(m, 0, 0, w, 0.5, 0, CONCRETE)
    if (kind === 'core') {
      f.panel(m, 0, 0.5, w, h, -0.1, CLINKER)
      p.panes.add(f, w - 1.2, 0.5, w - 0.1, h, -0.05, look, seed)
      return p
    }
    f.panel(m, 0, 0.5, w, sill, -0.06, CLINKER)
    p.panes.add(f, 0, sill, w, h, -0.2, pane('office', '#e2ded3', { sashes: 4, fw: 0.1 }), seed)
    return p
  }
  f.block(m, 0, 0, w, 0.42, -0.34, 0, CONCRETE)
  f.block(m, 0, 0.42, w, 0.5, -0.14, 0.08, { mat: 'plaster', tint: '#cac8c1' })
  if (kind === 'core') {
    // next to the end wall by the stairs: closed brick and one upright window
    const u = w - 1.12
    f.panel(m, 0, 0.5, u, h, -0.1, CLINKER)
    m.face([f.at(u, 0.5, -0.1), f.at(u, 0.5, -0.34), f.at(u, h, -0.34), f.at(u, h, -0.1)], CLINKER)
    f.block(m, u, 1.62, w, 1.72, -0.32, -0.2, POST)
    p.panes.add(f, u, 0.5, w, 1.62, -0.3, pane('dark', '#eceae5', { fw: 0.08 }), seed)
    p.panes.add(f, u, 1.72, w, h, -0.3, pane('office', '#eceae5', { fw: 0.08 }), seed * 3)
    return p
  }
  const cuts = fields(w),
    [l, r] = [cuts[1][0] - 0.1, cuts[2][1] + 0.1]
  f.panel(m, 0, 0.5, l, sill, -0.1, CREAM)
  f.panel(m, l, 0.5, r, sill, -0.1, CLINKER)
  f.panel(m, r, 0.5, w, sill, -0.1, CREAM)
  f.block(m, 0, sill, w, sill + 0.06, -0.34, 0.0, DARK)
  let u = 0
  for (const [a, b] of [...cuts, [w, w] as V2]) {
    f.block(m, u, sill + 0.06, a, h, -0.34, -0.09, POST)
    u = b
  }
  // by day most of the rooms are dark, a few have a lamp on or the blinds down
  const lit = Math.round(seed * 100)
  cuts.forEach(([a, b], i) =>
    p.panes.add(f, a, sill + 0.06, b, h, -0.28, (lit * 3 + i * 2) % 7 < 2 ? look : pane('dark'), (seed * 0.37 + i * 0.21) % 1),
  )
  return p
}

/** Steel railing in the plane y = 0 from x = 0 to w: flat bars, two rails. */
export function railing(w: number, h: number, fine: boolean, p: Paint = DARK): Part {
  const out = new Part(),
    f = front(),
    m = out.m
  if (!fine) {
    f.panel(m, 0, h - 0.08, w, h, 0, p)
    return out
  }
  f.block(m, 0, h - 0.045, w, h, -0.03, 0.03, p)
  for (const v of [0.08, h - 0.2]) f.block(m, 0, v, w, v + 0.03, -0.015, 0.015, p)
  const n = Math.max(2, Math.round(w / 0.13))
  for (let i = 0; i <= n; i++) {
    const u = 0.01 + ((w - 0.02) * i) / n,
      thick = i % 9 === 0 || i === n ? 0.02 : 0.009
    const [a, b, lo, hi] = [u - thick, u + thick, i % 9 === 0 || i === n ? -0.08 : 0.08, h - 0.03]
    m.face([f.at(a, lo, thick), f.at(b, lo, thick), f.at(b, hi, thick), f.at(a, hi, thick)])
    m.face([f.at(b, lo, -thick), f.at(a, lo, -thick), f.at(a, hi, -thick), f.at(b, hi, -thick)])
    m.face([f.at(b, lo, thick), f.at(b, lo, -thick), f.at(b, hi, -thick), f.at(b, hi, thick)])
    m.face([f.at(a, lo, -thick), f.at(a, lo, thick), f.at(a, hi, thick), f.at(a, hi, -thick)])
  }
  return out
}
/** Tall glazing for ground floors: `n` lights between dark mullions, a transom, and a door leaf where `door` says so. `clear`: a built room stands behind it. */
export function shopfront(
  w: number,
  h: number,
  n: number,
  fine: boolean,
  seed: number,
  door = -1,
  room: WindowLook['room'] | 'clear' = 'dark',
  kick = 0.14, // height of the closed strip at the foot; it hides the edge of a floor that lies higher than the pavement
): Part {
  const p = new Part(),
    f = front(),
    m = p.m,
    s = w / n,
    t = Math.min(2.45, h - 0.5)
  if (!fine) {
    p.panes.add(f, 0, 0, w, h, 0, pane(room === 'clear' ? 'dark' : room, '#2b2e31', { sashes: n, fw: 0.08 }), seed)
    return p
  }
  m.paint(DARK)
  f.block(m, 0, h - 0.08, w, h, -0.06, 0.06)
  f.block(m, 0, t, w, t + 0.07, -0.05, 0.05)
  for (let i = 0; i <= n; i++) f.block(m, Math.max(0, i * s - 0.035), 0, Math.min(w, i * s + 0.035), h, -0.06, 0.07)
  for (let i = 0; i < n; i++) {
    const [a, b] = [i * s + 0.035, (i + 1) * s - 0.035]
    if (room === 'clear') {
      p.clear.face([f.at(a, 0), f.at(b, 0), f.at(b, h - 0.08), f.at(a, h - 0.08)], 'plain')
      if (i === door) for (const u of [a, b - 0.09]) f.block(m, u, 0, u + 0.09, t, -0.04, 0.04, DARK)
    } else {
      p.panes.add(f, a, t + 0.07, b, h - 0.08, 0, pane(room, '#2b2e31', { fw: 0.03 }), (seed * 0.31 + i * 0.13) % 1)
      p.panes.add(f, a, 0, b, t, 0, pane(room, '#2b2e31', { fw: i === door ? 0.09 : 0.03 }), (seed * 0.31 + i * 0.13) % 1)
    }
    if (i === door) f.block(m, b - 0.2, 0.9, b - 0.16, 1.7, 0.05, 0.1, GREY)
    if (i !== door || kick > 0.14) f.block(m, a, 0, b, kick, -0.02, 0.05, DARK)
  }
  return p
}
/**
 * The slabs' concrete grid on a lower wing: `bays` fields between u0 and u1 of the wall from a to b, `rows` storeys from z0 up,
 * a glazed ground floor set back between the piers and a concrete band up to `top`.
 */
export function ribbon(
  p: Part,
  a: V2,
  b: V2,
  [u0, u1]: V2,
  bays: number,
  z0: number,
  rows: number,
  H: number,
  top: number,
  fine: boolean,
  o: { clear?: (y0: number, y1: number) => boolean; doors?: readonly number[]; n?: number; foot?: number } = {},
) {
  const { f, L } = side(a, b),
    m = p.m,
    PIER = 0.5,
    w = (u1 - u0 - (bays - 1) * PIER) / bays,
    kinds = [0, 1, 2, 3].map(i => field(w, H, fine, 0.13 + i * 0.23)),
    back = -0.5,
    lintel = z0 - 0.45,
    n = o.n ?? 4,
    foot = o.foot ?? 0.3,
    // from afar a sheet does instead of a block
    block = (a: number, v0: number, b: number, v1: number, d0: number, d1: number, q: Paint) =>
      fine ? f.block(m, a, v0, b, v1, d0, d1, q) : f.panel(m, a, v0, b, v1, d1, q)
  for (let i = 0; i < bays; i++) {
    const u = u0 + i * (w + PIER),
      ys = [f.at(u, 0)[1], f.at(u + w, 0)[1]].sort((s, t) => s - t),
      clear = o.clear?.(ys[0], ys[1]) ?? false
    for (let k = 0; k < rows; k++) p.on(f, kinds[(i * 3 + k * 5 + ((i * k) % 3)) % 4], u, z0 + k * H)
    if (i) block(u - PIER, FOOT, u, z0 + rows * H, back, 0.12, CONCRETE)
    if (clear && fine) {
      behind(m, f, u - PIER, 0, u, lintel, back - 0.02)
      behind(m, f, u, 0, u + w, foot, back - 0.02)
    }
    block(u, FOOT, u + w, foot, back, back + 0.12, { mat: 'stone', tint: '#8b8a86' })
    block(u, lintel, u + w, z0, back - 0.1, -0.02, CONCRETE)
    p.on(f, shopfront(w, lintel - foot, n, fine, 0.2 + i * 0.13, o.doors?.includes(i) ? 1 : -1, clear ? 'clear' : 'dark'), u, foot, back)
  }
  // the bits of wall at both ends
  for (const [s, t] of [
    [0, u0],
    [u1, L],
  ])
    if (t - s > 0.05 && t - s < 1) f.block(m, s, FOOT, t, z0 + rows * H, back, 0.12, CONCRETE)
  f.block(m, 0, z0 + rows * H, L, top, -0.36, 0.1, CONCRETE)
  return { f, L, w, step: w + PIER }
}
/** A wall sheet with openings, seen from the street and, a hand behind it, from the room. */
export function sheet(m: Mesh, f: Face, [u0, v0, u1, v1]: Rect, cuts: readonly Rect[], p: Paint, inside: Paint) {
  m.face([f.at(u0, v0), f.at(u1, v0), f.at(u1, v1), f.at(u0, v1)], p, cuts.map(c => rectHole(f, c))) // prettier-ignore
  const d = -0.07
  m.face([f.at(u0, v1, d), f.at(u1, v1, d), f.at(u1, v0, d), f.at(u0, v0, d)], inside, cuts.map(c => rectHole(f, c, d).reverse())) // prettier-ignore
}
/** The back of something that stands before a room. */
export const behind = (m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, d: number, p: Paint = INNER) =>
  m.face([f.at(u1, v0, d), f.at(u0, v0, d), f.at(u0, v1, d), f.at(u1, v1, d)], p)
export const pillar = (p: Part, x: number, y: number, z0: number, z1: number, r: number, paint: Paint, fine: boolean) => {
  lathe(
    p.m,
    [x, y, z0],
    [
      [r, 0],
      [r, z1 - z0],
    ],
    fine ? 16 : 6,
    paint,
  )
  box(p.hit, [x, y, z0], r * 1.7, r * 1.7, z1 - z0)
}
/** Ventilation cowl for the flat roofs. */
export function cowl(fine: boolean): Part {
  const p = new Part()
  lathe(
    p.m,
    [0, 0, 0],
    [
      [0.09, 0],
      [0.09, 0.45],
      [0.19, 0.47],
      [0.19, 0.6],
      [0, 0.68],
    ],
    fine ? 10 : 4,
    { mat: 'metal', tint: '#b9bcbb' },
  )
  return p
}
