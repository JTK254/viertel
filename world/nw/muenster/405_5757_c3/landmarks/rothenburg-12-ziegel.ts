// The brick front of Rothenburg 13: windows in stone frames with leaf reliefs, boxes of geraniums, strings and cornice, and the dormers of both houses.
// Heights and widths come from the photo from the left, laid flat with its solved camera; u and v as in rothenburg-12-plan.ts.
import { relief } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face, random, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { F } from './markt-parts.ts'
import { ledge, P, plate, SHEET, stud } from './rothenburg-3-teile.ts'
import { line } from './rothenburg-12-uhr.ts'

export const BRICK: Paint = { mat: 'brick', tint: '#924c40' },
  /** Grey-white stone of frames and strings. */ PALE: Paint = { mat: 'plaster', tint: '#cfc7bd' },
  WOOD: Paint = { mat: 'paint', tint: '#33292a' },
  LEAD: Paint = { mat: 'metal', tint: '#2c2c2d' },
  /** Sheet metal of the dormers. */ ZINC: Paint = { mat: 'metal', tint: '#8b949a' },
  /** How deep the windows lie. */ DEEP = 0.19
/** Shade of a paint. */
export const dim = (p: Paint, k: number): Paint => ({ ...(p as { mat: 'plaster'; tint: string }), k }) as Paint
const LOOK: WindowLook = {
  w: 1,
  h: 1,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame: '#33292a',
  fw: 0.06,
  deep: DEEP,
  arch: 0,
  room: 'home',
}

/** Leaded lights: `cols` and `rows` of small panes between u0, v0 and u1, v1. */
export function leads(m: Mesh, u0: number, v0: number, u1: number, v1: number, cols: number, rows: number, d: number, p = LEAD, w = 0.013) {
  for (let i = 1; i < cols; i++) line(m, [u0 + ((u1 - u0) * i) / cols, v0], [u0 + ((u1 - u0) * i) / cols, v1], w, d, p)
  for (let i = 1; i < rows; i++) line(m, [u0, v0 + ((v1 - v0) * i) / rows], [u1, v0 + ((v1 - v0) * i) / rows], w, d, p)
}
/** A window of dark wood with everything that frames it. u counts from its middle, v from the pavement: sill, transom and head of the opening.
 *  `ears` are the bossed blocks that stand out of the frame, as heights of their lower edges. */
export function window(w: number, [v0, vt, v1]: [number, number, number], ears: V2, cols: number, seed: number, fine: boolean): Part {
  const o = new Part(),
    m = o.m,
    a = w / 2,
    r = random(`fenster${seed}`)
  if (!fine) {
    F.panel(m, -a - 0.2, v0, a + 0.2, v1 + 0.2, 0.02, PALE)
    o.panes.add(F, -a, v0, a, v1, 0.05, { ...LOOK, w, h: v1 - v0, sashes: 2, transom: 0.66, fw: 0.1 }, r())
    return o
  }
  const D = DEEP
  m.paint(dim(PALE, 0.94))
  m.face([P(-a, v0, 0.04), P(-a, v0, -D), P(-a, v1, -D), P(-a, v1, 0.04)])
  m.face([P(a, v0, -D), P(a, v0, 0.04), P(a, v1, 0.04), P(a, v1, -D)])
  m.face([P(-a, v1, -D), P(a, v1, -D), P(a, v1, 0.04), P(-a, v1, 0.04)], dim(PALE, 0.7))
  for (const [z0, z1] of [[v0, vt - 0.04], [vt + 0.04, v1]]) o.panes.add(F, -a, z0, a, z1, -D, { ...LOOK, w, h: z1 - z0, sashes: 2 }, r()) // prettier-ignore
  F.block(m, -a, vt - 0.055, a, vt + 0.045, -D, -D + 0.06, WOOD)
  F.block(m, -0.05, v0, 0.05, v1, -D, -D + 0.04, WOOD)
  for (const s of [-1, 1]) {
    const [x0, x1] = s < 0 ? [-a + 0.06, -0.05] : [0.05, a - 0.06]
    leads(m, x0, v0 + 0.06, x1, vt - 0.1, cols, 4, -D + 0.012)
    leads(m, x0, vt + 0.09, x1, v1 - 0.06, cols, 2, -D + 0.012)
    // jamb with a sunk line, and its two blocks
    const [j0, j1] = s < 0 ? [-a - 0.19, -a] : [a, a + 0.19]
    F.panel(m, j0, v0, j1, v1, 0.04, PALE)
    m.face([P(j0, v0, 0), P(j0, v0, 0.04), P(j0, v1, 0.04), P(j0, v1, 0)])
    m.face([P(j1, v0, 0.04), P(j1, v0, 0), P(j1, v1, 0), P(j1, v1, 0.04)])
    F.panel(m, s * (a + 0.055) - 0.007, v0, s * (a + 0.055) + 0.007, v1, 0.044, dim(PALE, 0.62))
    for (const v of ears)
      F.block(m, s < 0 ? -a - 0.27 : a + 0.02, v, s < 0 ? -a - 0.02 : a + 0.27, v + 0.155, 0, 0.085, dim(PALE, r.range(0.94, 1.02)))
  }
  return o
}
/** Leaves in the field over a window, under a flat arch. a = half its width, h = its rise; the ring of wedge stones round it is t wide. */
export function lunette(m: Mesh, u: number, v: number, a: number, h: number, t: number, n: number, stones: boolean, seed: number) {
  const R = (a * a + h * h) / (2 * h),
    A = Math.asin(a / R),
    r = random(`keil${seed}`)
  relief(m, F, u, v + h / 2, a * 2, h, { depth: 0.075, cols: 9, rows: 4, lumps: 34, seed, p: PALE, mask: (x, y) => Math.max(0, (1.02 - x * x - (y + 1) / 2) * 3) }) // prettier-ignore
  const q = (i: number, e: number, d: number) =>
    P(u + Math.sin(-A + (2 * A * i) / n) * (R + e), v + h - R + Math.cos(-A + (2 * A * i) / n) * (R + e), d)
  for (let i = 0; i < n; i++) {
    const s = stones && i % 2 === 1,
      d = s ? 0.045 : 0.03,
      e = s ? t + 0.05 : t
    m.paint(s ? PALE : dim(BRICK, r.range(0.86, 1.06)))
    m.face([q(i, 0, d), q(i + 1, 0, d), q(i + 1, e, d), q(i, e, d)])
    m.face([q(i, 0, 0), q(i + 1, 0, 0), q(i + 1, 0, d), q(i, 0, d)], dim(PALE, 0.7))
    if (s) for (const j of [i, i + 1]) m.face(j === i ? [q(j, 0, 0), q(j, 0, d), q(j, e, d), q(j, e, 0)] : [q(j, 0, d), q(j, 0, 0), q(j, e, 0), q(j, e, d)], dim(PALE, 0.8)) // prettier-ignore
  }
}
/** Scroll on a tapering block: keystone (upright) or console under a hood. */
export function scroll(m: Mesh, u: number, v0: number, v1: number, a: number, b: number, d: number) {
  const s = v1 - v0
  m.paint(PALE)
  m.face([P(u - a, v0, d * 0.45), P(u + a, v0, d * 0.45), P(u + b, v1 - s * 0.3, d * 0.8), P(u - b, v1 - s * 0.3, d * 0.8)])
  m.face([P(u - a, v0, 0), P(u - a, v0, d * 0.45), P(u - b, v1 - s * 0.3, d * 0.8), P(u - b, v1 - s * 0.3, 0)], dim(PALE, 0.9))
  m.face([P(u + a, v0, d * 0.45), P(u + a, v0, 0), P(u + b, v1 - s * 0.3, 0), P(u + b, v1 - s * 0.3, d * 0.8)], dim(PALE, 0.9))
  m.face([P(u - a, v0, 0), P(u + a, v0, 0), P(u + a, v0, d * 0.45), P(u - a, v0, d * 0.45)], dim(PALE, 0.6))
  tube(m, [P(u - b - 0.01, v1 - s * 0.32, d * 0.72), P(u + b + 0.01, v1 - s * 0.32, d * 0.72)], s * 0.24, 7, PALE)
  F.block(m, u - b - 0.02, v1 - s * 0.12, u + b + 0.02, v1, 0, d, PALE)
}
/** Frieze of scrolls and leaves between two consoles over a window, v = lower edge. */
export function frieze(m: Mesh, u: number, w: number, v: number, seed: number) {
  const a = w / 2
  F.block(m, -a - 0.19 + u, v, a + 0.19 + u, v + 0.14, 0, 0.045, PALE)
  F.panel(m, u - a - 0.19, v + 0.14, u + a + 0.19, v + 0.46, 0.03, dim(PALE, 0.8))
  relief(m, new Face([0, -0.03, 0], [0, -1, 0]), u, v + 0.3, w - 0.1, 0.27, { depth: 0.075, cols: Math.round(w * 8), rows: 3, lumps: Math.round(w * 26), seed, p: PALE, mask: (x, y) => 1.2 - Math.abs(x) ** 9 - Math.abs(y) ** 5 }) // prettier-ignore
  for (const s of [-1, 1]) scroll(m, u + s * (a + 0.07), v + 0.15, v + 0.45, 0.07, 0.1, 0.15)
}
/** Hood that lies on the consoles, z = its upper edge. */
export function hood(m: Mesh, u0: number, u1: number, z: number) {
  const line: V2[] = [[u0 + 0.12, 0], [u0 + 0.12, 0.08], [u1 - 0.12, 0.08], [u1 - 0.12, 0]] // prettier-ignore
  ledge(m, line, z, [[0, -0.15], [0.03, -0.14], [0.05, -0.1], [0.1, -0.075], [0.12, -0.06], [0.125, 0]], PALE) // prettier-ignore
  ledge(m, line, z, [[0.12, 0], [0.135, 0], [0.135, 0.01], [-0.06, 0.07]], { ...SHEET, tint: '#8f8c86' } as Paint) // prettier-ignore
}
/** White box with geraniums, w wide; origin at the middle of its lower edge, on the wall. */
export function flowers(w: number, seed: number, white: boolean, fine: boolean): Part {
  const o = new Part(),
    m = o.m,
    r = random(`geranie${seed}`),
    red = white ? ['#b32b28', '#ded8d0', '#ded8d0', '#cf6d86'] : ['#c4483c', '#b32b28', '#c9506e', '#cf6d86']
  if (!fine) {
    F.panel(m, -w / 2, 0, w / 2, 0.17, 0.1, { mat: 'paint', tint: '#e4e2da' })
    F.panel(m, -w / 2, 0.17, w / 2, 0.32, 0.1, { mat: 'paint', tint: white ? '#a87a76' : '#a8524c' })
    return o
  }
  F.block(m, -w / 2, 0, w / 2, 0.17, -0.06, 0.12, { mat: 'paint', tint: '#e4e2da' })
  F.panel(m, -w / 2, 0.135, w / 2, 0.145, 0.124, { mat: 'paint', tint: '#b9b7b0' })
  const n = Math.max(4, Math.round(w * 5)),
    at = (i: number) => -w / 2 + ((i + 0.5) * w) / n
  for (let i = 0; i < n; i++) {
    m.paint({ mat: 'paint', tint: '#3d5230', k: r.range(0.75, 1.15) })
    stud(m, at(i) + r.range(-0.02, 0.02), 0.2, 0.1, -0.04, 0.17 + r.range(0, 0.06))
  }
  for (let i = 0; i < n + 1; i++) {
    m.paint({ mat: 'paint', tint: r.pick(red), k: r.range(0.9, 1.12) })
    stud(m, at(i * 0.95) + r.range(-0.05, 0.05), 0.25 + r.range(-0.04, 0.09), r.range(0.036, 0.055), 0.07 + r.range(-0.03, 0.05), 0.045)
  }
  return o
}
/** Dormer: a box of sheet metal with a window deep in it. Origin in the middle of its front at the gutter; `back(z)` = where the roof meets it. */
export function dormer(w: number, h: number, back: (z: number) => number, fine: boolean): Part {
  const o = new Part(),
    m = o.m,
    a = w / 2,
    y = back(h)
  m.paint(ZINC)
  // cheeks and lid; the lid falls a little towards the street
  m.face([P(-a, 0, -back(0)), P(-a, 0, 0), P(-a, h, 0), P(-a, h + 0.04, -y)])
  m.face([P(a, 0, 0), P(a, 0, -back(0)), P(a, h + 0.04, -y), P(a, h, 0)])
  m.face([P(-a, h, 0), P(a, h, 0), P(a, h + 0.04, -y), P(-a, h + 0.04, -y)], dim(ZINC, 1.05))
  const [u, v] = [a - 0.16, h - 0.19],
    e = -0.27,
    low = 0.72
  if (!fine) {
    F.panel(m, -a, 0, a, h, 0, ZINC)
    o.panes.add(F, -u, low, u, v, 0.03, { ...LOOK, w: u * 2, h: v - low, sashes: 2, fw: 0.1, frame: '#4b3331' }, 0.3)
    return o
  }
  F.panel(m, -a, 0, -u, h, 0, ZINC)
  F.panel(m, u, 0, a, h, 0, ZINC)
  F.panel(m, -u, v, u, h, 0, ZINC)
  F.panel(m, -u, 0, u, low - 0.03, 0, dim(ZINC, 0.96))
  m.face([P(-u, low - 0.03, 0), P(u, low - 0.03, 0), P(u, low, e), P(-u, low, e)])
  m.face([P(-u, low - 0.03, 0), P(-u, low, e), P(-u, v, e), P(-u, v, 0)], dim(ZINC, 0.8))
  m.face([P(u, low, e), P(u, low - 0.03, 0), P(u, v, 0), P(u, v, e)], dim(ZINC, 0.95))
  m.face([P(-u, v, e), P(u, v, e), P(u, v, 0), P(-u, v, 0)], dim(ZINC, 0.55))
  o.panes.add(F, -u, low, u, v, e, { ...LOOK, w: u * 2, h: v - low, sashes: 2, fw: 0.09, frame: '#4b3331' }, w * 3)
  plate(
    m,
    [
      [-a - 0.02, h - 0.03],
      [a + 0.02, h - 0.03],
      [a + 0.02, h + 0.02],
      [-a - 0.02, h + 0.02],
    ],
    0.02,
    -0.05,
    dim(ZINC, 1.08),
  )
  return o
}
