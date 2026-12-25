// What all wings of the Juridicum share: paints, the outline from the survey, windows with their bricks on end, walls on a stone base, eaves.
import type { Opening } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import { normalOf, type Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { Face, random, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

export const BRICK: Paint = { mat: 'brick', tint: '#734a3f', uv: 1.27 },
  /** Bricks standing on end over every opening, a shade more purple than the wall. */
  UPRIGHT: Paint = { mat: 'brick', tint: '#67433d', uv: 1.27, turn: true },
  STONE: Paint = { mat: 'dressed', tint: '#b8ad99' },
  PALE: Paint = { mat: 'stone', tint: '#bfb29a' },
  TILE: Paint = { mat: 'roof-tile', tint: '#5d463d' },
  ZINC: Paint = { mat: 'metal', tint: '#a9adab' },
  FASCIA: Paint = { mat: 'paint', tint: '#b9b9b5' },
  SOFFIT: Paint = { mat: 'paint', tint: '#8d7a64' },
  CREAM: Paint = { mat: 'paint', tint: '#ddd9c1' },
  WHITE: Paint = { mat: 'paint', tint: '#e9e8e2' },
  DARK: Paint = { mat: 'paint', tint: '#2b3237' },
  STEEL: Paint = { mat: 'metal', tint: '#546066' }

/** The model stands on the arch of the street front; its axes are those of the map. */
export const ORIGIN: V2 = [191.85, 174.85]
export const map = (x: number, y: number): V2 => [x - ORIGIN[0], y - ORIGIN[1]]
/** Corners of the outline, counter-clockwise from the south-west, in metres of the block (LoD2). */
export const A1 = map(150.03, 190.07),
  P1 = map(215.56, 166.18),
  H1 = map(221.33, 143.23),
  H2 = map(236.57, 146.52),
  P2 = map(230.77, 171.15),
  E2 = map(263.61, 260.55),
  E3 = map(249.06, 265.94),
  N1 = map(240.65, 242.57),
  N2 = map(199.01, 257.95),
  W3 = map(202.55, 267.53),
  W2 = map(188.04, 272.89),
  W1 = map(162.07, 202.59),
  A2 = map(155.37, 205.04),
  // the court, clockwise, so that it lies to the right as well
  C1 = map(176.57, 197.26),
  C4 = map(193.6, 243.34),
  C3 = map(235.11, 228.0),
  C2 = map(217.95, 182.13)

/** Top of the stone base, wall top under the eaves, how far the roof stands out, roof height on the ridge, slope, roof height on the wall line.
 *  Metres above 56.19. */
export const BASE = 1.2,
  TOP = 12.86,
  OVER = 0.95,
  RIDGE = 18.27,
  RISE = 0.567,
  WALL = 13.9,
  /** Every small window of the house stands on this grid; the tall ones on one and a half of it. */
  GRID = 1.634,
  TALL = 2.451

export const between = (a: V2, b: V2, t: number): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
export const far = (a: V2, b: V2) => Math.hypot(b[0] - a[0], b[1] - a[1])
/** The point `d` metres from a towards b. */
export const along = (a: V2, b: V2, d: number): V2 => between(a, b, d / far(a, b))
/** Where the lines ab and cd meet. */
export function meet(a: V2, b: V2, c: V2, d: V2): V2 {
  const r = [b[0] - a[0], b[1] - a[1]],
    s = [d[0] - c[0], d[1] - c[1]],
    k = r[0] * s[1] - r[1] * s[0]
  return between(a, b, ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / k)
}
/** The wall from a to b as a Face; outside is on the right of the way. */
export const side = (a: V2, b: V2, z = 0) => {
  const l = far(a, b)
  return new Face([a[0], a[1], z], [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0])
}
export const angle = (f: Face) => Math.atan2(f.t[1], f.t[0])

/** A flat piece of wall that looks towards `n`, whichever way its corners were listed. */
export function flat(m: Mesh, ring: V3[], n: V3, p: Paint, holes: V3[][] = []) {
  const q = normalOf(ring)
  m.face(q[0] * n[0] + q[1] * n[1] + q[2] * n[2] < 0 ? [...ring].reverse() : ring, p, holes)
}

export type Look = Partial<WindowLook> & {
  /** Height of the bricks on end above the opening, 0 for none. */ upright?: number
  /** What the reveal is made of. */ reveal?: Paint
  /** Thin metal sill. */ ledge?: boolean
}
const OFFICE: WindowLook = {
    w: 1.24,
    h: 2.16,
    sill: 0,
    sashes: 1,
    transom: 0.67,
    bars: [1, 1],
    frame: '#eceae4',
    fw: 0.095,
    deep: 0.13,
    arch: 0,
    room: 'office',
  },
  LEDGE: Paint = { mat: 'metal', tint: '#4d4f4d' }
const r2 = (v: number) => Math.round(v * 100) / 100
/** Makes windows by size and look and keeps them, so that a hundred alike are stored once. */
export function windows(fine: boolean) {
  const made = new Map<string, Part>()
  return (u: number, v: number, w: number, h: number, look: Look = {}): Opening => {
    const key = JSON.stringify([r2(w), r2(h), look]),
      top = h + (look.upright ?? 0)
    let part = made.get(key)
    if (!part) made.set(key, (part = pane(w, h, look, fine)))
    // the bricks on end lie in the plane of the wall, so the hole takes them in: nothing can flicker
    const ring = (f: Face, a: number, b: number): V3[] => [
      f.at(a - w / 2, b),
      f.at(a + w / 2, b),
      f.at(a + w / 2, b + top),
      f.at(a - w / 2, b + top),
    ]
    return { u, v, part, ring }
  }
}
function pane(w: number, h: number, o: Look, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    look = { ...OFFICE, ...o, w, h } as WindowLook,
    f = new Face([-w / 2, 0, 0], [0, -1, 0])
  if (!fine) {
    p.panes.add(f, 0, 0, w, h, 0.1, { ...look, fw: look.fw * 1.4 }, 0.5)
    return p
  }
  const d = look.deep,
    up = o.upright ?? 0
  m.paint(o.reveal ?? BRICK)
  m.face([f.at(0, 0, 0), f.at(0, 0, -d), f.at(0, h, -d), f.at(0, h, 0)])
  m.face([f.at(w, 0, -d), f.at(w, 0, 0), f.at(w, h, 0), f.at(w, h, -d)])
  m.face([f.at(0, h, -d), f.at(w, h, -d), f.at(w, h, 0), f.at(0, h, 0)])
  m.face([f.at(0, 0, 0), f.at(w, 0, 0), f.at(w, 0, -d), f.at(0, 0, -d)])
  p.panes.add(f, 0, 0, w, h, -d, look, random(w * 7 + h)())
  if (up) m.face([f.at(0, h), f.at(w, h), f.at(w, h + up), f.at(0, h + up)], UPRIGHT)
  if (o.ledge !== false) {
    f.block(m, 0, -0.018, w, 0.014, -d, 0.018, LEDGE)
    p.stain('sill', f, -0.1, -0.9, w + 0.1, -0.04, 0.55)
  }
  return p
}
/** n centres from a to b. */
export const spread = (n: number, a: number, b: number) =>
  Array.from({ length: n }, (_, i) => (n > 1 ? a + ((b - a) * i) / (n - 1) : (a + b) / 2))

/** Something that breaks through base and wall alike: an arch, a door. `top` is its outline above the base from left to right, `foot` its width in
 *  the base where that differs. */
export type Gap = { l: number; r: number; top: V2[]; foot?: V2 }
export const doorway = (u: number, w: number, h: number): Gap => ({
  l: u - w / 2,
  r: u + w / 2,
  top: [
    [u - w / 2, h],
    [u + w / 2, h],
  ],
})
/** Clinker on a base of smooth stone between u0 and u1, with windows in both and gaps through both. */
export function front(out: Part, f: Face, u0: number, u1: number, low: Opening[], up: Opening[], gaps: Gap[], fine: boolean, lined = true) {
  const m = out.m,
    sorted = [...gaps].sort((p, q) => p.l - q.l),
    foot = sorted.flatMap(g => [f.at(g.l, BASE), ...g.top.map(([u, v]) => f.at(u, v)), f.at(g.r, BASE)])
  m.face([f.at(u0, BASE), ...foot, f.at(u1, BASE), f.at(u1, TOP), f.at(u0, TOP)], BRICK, fine ? up.map(o => o.ring(f, o.u, o.v)) : [])
  for (const o of [...up, ...low]) out.on(f, o.part, o.u, o.v)
  let l = u0
  for (const g of [...sorted, { l: u1, r: u1, foot: undefined }]) {
    const r = g.foot?.[0] ?? g.l,
      holes = low.filter(o => o.u > l && o.u < r).map(o => o.ring(f, o.u, o.v))
    m.face([f.at(l, -1.2), f.at(r, -1.2), f.at(r, BASE), f.at(l, BASE)], STONE, fine ? holes : [])
    if (fine) {
      out.stain('damp', f, l, -0.35, r, 0.5, 0.5)
      // A second skin inside the wall, out of sight. The shadow of a wall as thin as paper begins a hand's breadth beside it and leaves a bright
      // line at its foot; this one stands far enough behind it to close the gap.
      const [a, b] = [l === u0 ? l + 0.8 : l + 0.3, r === u1 ? r - 0.8 : r - 0.3]
      if (lined && b - a > 1) {
        f.panel(m, a, -1.2, b, TOP + 0.3, -0.8, STONE)
        // both ends of the gap between the two are closed from the very corner, for a sun that shines along the wall
        // (beside a door only as high as the base: above it they would stand before the glass)
        for (const [u, w, h] of [
          [l + 0.03, a, l === u0 ? TOP + 0.3 : BASE],
          [r - 0.03, b, r === u1 ? TOP + 0.3 : BASE],
        ]) {
          const end = [f.at(u, -1.2, -0.03), f.at(w, -1.2, -0.85), f.at(w, h, -0.85), f.at(u, h, -0.03)]
          m.face(end, STONE)
          m.face([...end].reverse(), STONE)
        }
      }
    }
    l = g.foot?.[1] ?? g.r
  }
  if (fine) out.stain('ledge', f, u0, TOP - 0.6, u1, TOP - 0.05, 0.4)
}
/** A straight front from corner to corner. u counts from a to b. */
export function facade(out: Part, a: V2, b: V2, low: Opening[], up: Opening[], fine: boolean, gaps: Gap[] = [], lined = true): Face {
  const f = side(a, b)
  front(out, f, 0, far(a, b), low, up, gaps, fine, lined)
  return f
}
/** A rain pipe with its collars, from the gutter down the wall. */
export function pipe(m: Mesh, f: Face, u: number, fine: boolean, low = -0.4) {
  if (!fine) return
  tube(m, [f.at(u, TOP + 0.12, OVER - 0.2), f.at(u, TOP - 0.12, OVER - 0.24), f.at(u, TOP - 0.62, 0.1), f.at(u, low, 0.1)], 0.052, 8, ZINC)
  tube(m, [f.at(u, low, 0.1), f.at(u, 1.45, 0.1)], 0.066, 8, STEEL)
  for (let v = 0.9; v < TOP - 0.8; v += 2.35) tube(m, [f.at(u, v, 0.1), f.at(u, v + 0.06, 0.1)], 0.068, 8, ZINC)
}
/** The broad eaves: a flat soffit, a sharp-edged box of pale metal and the gutter behind it. */
export function eaves(m: Mesh, line: readonly V2[], fine: boolean) {
  const lip = 0.13,
    h = 0.59,
    run = (profile: V2[], p: Paint) => sweep(m, line, profile, TOP, p, true)
  run(
    [
      [0, 0],
      [OVER, lip],
    ],
    SOFFIT,
  )
  run(
    [
      [OVER, lip],
      [OVER, h],
      [OVER - 0.06, h],
      [OVER - 0.07, h - 0.12],
    ],
    FASCIA,
  )
  if (!fine) return
  // out of sight above the joint of wall and eaves, or sunlight slips through it and draws a line on the ground behind the house
  run(
    [
      [-0.6, 0.2],
      [0.6, 0.2],
    ],
    SOFFIT,
  )
  run(
    [
      [OVER - 0.07, h - 0.12],
      [OVER - 0.2, h - 0.15],
      [OVER - 0.3, h - 0.02],
    ],
    ZINC,
  )
}
