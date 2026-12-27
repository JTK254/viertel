// What stands round the halls of Hittorfstraße 62: the offices at no. 56 with their low wing, the covered way along the southern hall, a long shed in the
// yard and three small flat roofs. The survey has them too short, under pyramids or not at all.
// The front of no. 56 to the street is measured in a street picture with a solved camera, the glazed bands in an aerial photo of 2014, outlines in the
// orthophoto, heights in the surface model. Fronts that no picture shows go on as the others do.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, sweep } from '../../../../../kit/shapes.ts'
import { coping, DARK, far, inset, lid, PANE, quad, side, soffit } from './bauteile.ts'

type At = (x: number, y: number) => V2
const BRICK: Paint = { mat: 'brick', tint: '#6b3c35', uv: 1.27 },
  WHITE: Paint = { mat: 'paint', tint: '#c9ccca' },
  FRAME = '#d3d5d2',
  /** Boards of dark red paint under the windows. */ BOARD: Paint = { mat: 'paint', tint: '#5f2a2a' },
  BAND: Paint = { mat: 'concrete', tint: '#a9a6a0' },
  EDGE: Paint = { mat: 'concrete', tint: '#8f8b7e' },
  SHEET: Paint = { mat: 'roof-flat', tint: '#a8a295' },
  FOOT: Paint = { mat: 'concrete', tint: '#77736a' },
  MOSS: Paint = { mat: 'roof-flat', tint: '#514a3d' },
  FELT: Paint = { mat: 'roof-flat', tint: '#545144' },
  DOOR: Paint = { mat: 'wood', tint: '#4d463c' },
  PALE: Paint = { mat: 'paint', tint: '#a9aaa4' }
/** The sheets and frames of the halls: grey with some blue in it. */
export const SLATE: Paint = { mat: 'paint', tint: '#66727c' }
const LOOK = { ...PANE, frame: '#c6c9c6', fw: 0.04 },
  SASH: Paint = { mat: 'paint', tint: '#cdd0cd' },
  /** Two panes between broad posts. */ PAIR = 3.275

/** Rows of a window of the halls, measured in the street picture 905301775380242: a low light, the pane, a light under the roof. */
const ROWS = [0.89, 1.35, 1.47, 2.97, 3.09, 3.54] as const,
  [FOOT_, HEAD] = [0.79, 3.62]
/** Two windows in white sashes between broad slate posts as they go round the halls. Zero is the ground floor at the left post. */
function pair(fine: boolean, seed: number): Part {
  const p = new Part(),
    f = new Face([0, 0, 0], [0, -1, 0])
  if (!fine) return p
  const m = p.m,
    [a, b, c, d] = [0.29, 1.51, 1.76, PAIR - 0.29]
  for (const u of [0, PAIR - 0.21]) f.block(m, u, FOOT_, u + 0.21, HEAD, -0.14, 0, SLATE)
  for (const [u, w] of [[0.21, a], [b, c], [d, PAIR - 0.21]]) f.block(m, u, FOOT_, w, HEAD, -0.13, -0.03, SASH) // prettier-ignore
  for (const [k, [u, w]] of [[a, b], [c, d]].entries()) sashes(p, f, u, w, FOOT_, ROWS, (seed + k * 0.37) % 1) // prettier-ignore
  f.block(m, -0.02, FOOT_ - 0.08, PAIR + 0.02, FOOT_ + 0.01, -0.12, 0.04, PALE)
  return p
}
/** Bars and panes between two posts, from the foot up. */
function sashes(p: Part, f: Face, u: number, w: number, foot: number, rows: readonly number[], seed: number) {
  for (let i = 0; i <= rows.length; i += 2) f.block(p.m, u, i ? rows[i - 1] : foot, w, rows[i] ?? HEAD, -0.12, -0.04, SASH)
  for (let i = 0; i < rows.length; i += 2) p.panes.add(f, u, rows[i], w, rows[i + 1], -0.09, LOOK, (seed + i * 0.03) % 1)
}
/** The bay with the way out beside the tower: a glazed leaf in a white frame, then two windows over painted boards. */
function exit(fine: boolean): Part {
  const p = new Part(),
    f = new Face([0, 0, 0], [0, -1, 0])
  if (!fine) return p
  const m = p.m,
    BOARD_: Paint = { mat: 'paint', tint: '#b3b5b0' }
  for (const u of [0, PAIR - 0.21]) f.block(m, u, 0.1, u + 0.21, HEAD, -0.14, 0, SLATE)
  for (const [u, w] of [[0.21, 0.3], [1.03, 1.2], [2.25, 2.37], [PAIR - 0.27, PAIR - 0.21]]) f.block(m, u, 0.1, w, HEAD, -0.13, -0.02, SASH) // prettier-ignore
  sashes(p, f, 0.3, 1.03, 0.1, [0.32, 1.35, 1.44, 2.97, 3.09, 3.54], 0.3)
  for (const [k, [u, w]] of [
    [1.2, 2.25],
    [2.37, PAIR - 0.27],
  ].entries()) {
    sashes(p, f, u, w, 1.5, [1.58, 2.97, 3.09, 3.54], 0.55 + k * 0.3) // prettier-ignore
    m.face(quad(f, u, 0.1, w, 1.5, -0.06), BOARD_)
  }
  // the handle
  f.block(m, 0.93, 1.05, 0.99, 1.09, -0.04, 0.03, SLATE)
  f.block(m, 0.84, 1.055, 0.99, 1.085, 0.01, 0.03, SLATE)
  return p
}
/** A wall of the halls, glazed from `u0` on with whole pairs, brick below them and at the ends. `h` is the height of the wall. Beside the tower the
 *  second bay is a way out and the parapets are painted boards. */
export function glazed(out: Part, f: Face, L: number, u0: number, n: number, h: number, wall: Paint, fine: boolean, street = false) {
  const m = out.m,
    u1 = u0 + n * PAIR,
    under: Paint = street ? { mat: 'paint', tint: '#737a77' } : wall
  m.face(quad(f, 0, -0.8, u0, h), wall)
  m.face(quad(f, u1, -0.8, L, h), wall)
  m.face(quad(f, u0, -0.8, u1, FOOT_), under, street && fine ? [quad(f, u0 + PAIR + 0.01, 0.1, u0 + 2 * PAIR - 0.01, FOOT_ - 0.001)] : [])
  if (h > HEAD) m.face(quad(f, u0, HEAD, u1, h), SLATE)
  if (!fine) {
    m.face(quad(f, u0, FOOT_, u1, HEAD), SLATE)
    out.panes.add(f, u0, FOOT_ + 0.05, u1, HEAD - 0.05, 0.02, { ...LOOK, sashes: 2 * n, transom: 0.84, fw: 0.16 }, 0.4)
    return
  }
  const kinds = [pair(fine, 0.12), pair(fine, 0.45), pair(fine, 0.71)],
    way = street ? exit(fine) : undefined
  for (let i = 0; i < n; i++) out.on(f, way && i === 1 ? way : kinds[(i * 2 + (i >> 1)) % 3], u0 + i * PAIR, 0, 0)
  if (way) out.m.face(quad(f, u0 + PAIR, 0.02, u0 + 2 * PAIR, 0.1, 0.02), PALE)
  // the underside of the strip above the windows: without it the sky shines through the joint
  m.face([f.at(u0, HEAD, -0.14), f.at(u1, HEAD, -0.14), f.at(u1, HEAD, 0), f.at(u0, HEAD, 0)], SLATE)
  out.stain('sill', f, u0, 0.1, u1, FOOT_ - 0.1, 0.5)
}

export function yard(out: Part, at: At, base: number, fine: boolean) {
  offices(out, at, 62.46 - base, fine)
  wing(out, at, 62.46 - base, fine)
  way(out, at, 62.46 - base, fine)
  sheds(out, at, 62.2 - base, fine)
}

/** A window of the long fronts: a narrow sash between two broad panes, each with a light below, over a painted board. */
function wide(fine: boolean, seed: number): Part {
  const p = new Part(),
    f = new Face([0, 0, 0], [0, -1, 0]),
    look = { ...PANE, frame: FRAME, fw: 0.05 },
    [W, S, T] = [3.7, 0.95, 2.85]
  if (!fine) {
    p.panes.add(f, 0, S, W, T, 0.02, { ...look, sashes: 3, fw: 0.12 }, seed)
    p.m.face(quad(f, 0, 0, W, S, 0.015), BOARD)
    return p
  }
  const m = p.m
  m.face(quad(f, 0, 0, W, S, -0.03), BOARD)
  m.paint(WHITE)
  for (const [a, b] of [[0, 0.07], [1.42, 1.6], [2.1, 2.28], [W - 0.07, W]]) f.block(m, a, S, b, T, -0.12, -0.01) // prettier-ignore
  f.block(m, 0, S - 0.05, W, S + 0.07, -0.12, 0.03)
  f.block(m, 0, T - 0.07, W, T, -0.12, -0.01)
  for (const [i, [a, b]] of [
    [0.07, 1.42],
    [2.28, W - 0.07],
  ].entries()) {
    f.block(m, a, S + 0.35, b, S + 0.47, -0.12, -0.02)
    p.panes.add(f, a, S + 0.07, b, S + 0.35, -0.08, look, seed)
    p.panes.add(f, a, S + 0.47, b, T - 0.07, -0.08, look, (seed + 0.3 * i) % 1)
  }
  p.panes.add(f, 1.6, S + 0.07, 2.1, T - 0.07, -0.08, look, seed)
  for (const u of [0, W]) m.face(u ? [f.at(u, 0, -0.12), f.at(u, 0, 0), f.at(u, T, 0), f.at(u, T, -0.12)] : [f.at(u, 0, 0), f.at(u, 0, -0.12), f.at(u, T, -0.12), f.at(u, T, 0)], BRICK) // prettier-ignore
  return p
}
/** A window of the stairs: stands on the band of its storey, a low light under a high one. */
function stairs(fine: boolean): Part {
  const p = new Part(),
    f = new Face([0, 0, 0], [0, -1, 0]),
    [W, H] = [1.6, 2.4],
    look = { ...PANE, frame: FRAME, fw: 0.06, room: 'dark' as const }
  if (!fine) {
    p.panes.add(f, 0, 0, W, H, 0.02, { ...look, transom: 0.35, fw: 0.12 }, 0.3)
    return p
  }
  const m = p.m
  m.paint(WHITE)
  for (const [a, b, c, d] of [[0, 0, 0.1, H], [W - 0.1, 0, W, H], [0.1, 0, W - 0.1, 0.1], [0.1, 0.68, W - 0.1, 0.86], [0.1, H - 0.14, W - 0.1, H]]) f.block(m, a, b, c, d, -0.1, 0.02) // prettier-ignore
  p.panes.add(f, 0.1, 0.1, W - 0.1, 0.68, -0.06, look, 0.3)
  p.panes.add(f, 0.1, 0.86, W - 0.1, H - 0.14, -0.06, look, 0.7)
  return p
}

/** Hittorfstraße 56: three storeys of dark brick between pale bands, a flat roof behind a leaning edge of concrete. */
function offices(out: Part, at: At, z: number, fine: boolean) {
  const m = out.m,
    ring = [at(119.61, 9.21), at(149.85, 11.85), at(149.19, 19.38), at(148.73, 24.64), at(146.21, 24.42), at(118.49, 21.99)],
    /** Top of the band under every storey. */ floors = [0.9, 4.2, 7.5],
    TOP = 10.5,
    kinds = [wide(fine, 0.15), wide(fine, 0.5), wide(fine, 0.8)],
    stair = stairs(fine)
  for (let i = 0; i < 6; i++) {
    const [p, q] = [ring[i], ring[(i + 1) % 6]],
      f = side(p, q, z),
      L = far(p, q),
      n = i === 0 ? 7 : i === 4 ? 6 : 0,
      from = (L - 3.7 - (n - 1) * 4.16) / 2,
      us = Array.from({ length: n }, (_, k) => from + k * 4.16),
      holes = fine ? floors.flatMap(v => (i === 5 ? [quad(f, 5.85, v, 7.45, v + 2.4)] : us.map(u => quad(f, u, v, u + 3.7, v + 2.85)))) : []
    m.face(quad(f, 0, -0.5, L, TOP), BRICK, holes)
    for (const [k, v] of floors.entries()) {
      if (i === 5) out.on(f, stair, 5.85, v)
      for (const [j, u] of us.entries()) out.on(f, kinds[(j * 2 + k) % 3], u, v)
    }
    if (fine && i !== 1 && i !== 2) {
      for (const v of [4, 7.3, TOP]) out.stain('ledge', f, 0.05, v - 1, L - 0.05, v - 0.14, 0.45)
      out.stain('damp', f, 0.05, 0, L - 0.05, 0.85, 0.5)
    }
  }
  const run = (lo: number, hi: number, d: number, p: Paint) => sweep(m, ring, [[0, lo], [d, lo], [d, hi], [0, hi]], z, p, true) // prettier-ignore
  run(-0.5, 0.32, 0.025, FOOT)
  for (const v of [4.2, 7.5]) run(v - 0.35, v, 0.03, BAND)
  sweep(m, ring, [[0, TOP], [0.04, TOP], [0.04, TOP + 0.32], [0.01, TOP + 0.36], [-0.2, TOP + 0.94], [-0.3, TOP + 0.96]], z, EDGE, true) // prettier-ignore
  sweep(m, ring, [[0.045, TOP + 0.01], [0.045, TOP + 0.31]], z, BAND, true) // prettier-ignore
  lid(m, inset(ring, 0.3), z + TOP + 0.96, SHEET)
  prism(m, inset(ring, 0.5), z - 0.4, z + TOP + 0.5, DARK)
  prism(out.hit, ring, z - 1, z + TOP + 0.96)
  // the stairs on the garden side, lower, under pale ribbed sheet
  const box4 = [at(149.05, 19.42), at(151.75, 19.65), at(151.3, 24.86), at(148.6, 24.62)]
  prism(m, box4, z + 4, z + 6.35, BRICK, false)
  coping(m, box4, z + 6.35, z + 6.55, PALE, 0.05, 0.12, z + 6.5)
  lid(m, inset(box4, 0.12), z + 6.5, SHEET)
  prism(out.hit, box4, z + 4, z + 6.55)
}

/** The wing between no. 56 and the halls: one storey, glazed as the halls are. */
function wing(out: Part, at: At, z: number, fine: boolean) {
  const m = out.m,
    H = 4.24,
    ring = [
      at(149.78, 12.58),
      at(162.2, 13.8),
      at(161.0, 25.0),
      at(159.85, 42.1),
      at(144.77, 40.79),
      at(146.21, 24.42),
      at(148.73, 24.64),
      at(149.19, 19.38),
    ]
  for (const [i, u0, n] of [
    [0, 1.2, 3],
    [1, 0.7, 3],
    [2, 2, 4],
    [4, 0.2, 5],
  ]) {
    const [p, q] = [ring[i], ring[i + 1]]
    glazed(out, side(p, q, z), far(p, q), u0, n, H - 0.36, BRICK, fine)
  }
  m.face(quad(side(ring[3], ring[4], z), 0, 3.4, far(ring[3], ring[4]), H - 0.36), BRICK)
  coping(m, ring, z + H - 0.38, z + H, SLATE, 0.05, 0.3, z + H - 0.12)
  lid(m, inset(ring, 0.3), z + H - 0.12, FELT)
  prism(m, inset(ring, 0.5), z - 0.4, z + H - 0.3, DARK)
  prism(out.hit, ring, z - 1, z + H)
  // the terraces on the garden side: a roof over one, two screens
  const roof = [at(161.1, 20.5), at(164.05, 20.75), at(163.5, 26.05), at(160.85, 25.85)]
  prism(m, roof, z + 2.5, z + 2.68, PALE, MOSS)
  soffit(m, roof, z + 2.5, PALE)
  prism(out.hit, roof, z + 2.5, z + 2.68)
  for (const [x, y] of [
    [163.85, 20.95],
    [163.4, 25.85],
  ]) {
    // prettier-ignore
    box(m, [...at(x, y), z - 0.3], 0.09, 0.09, 2.8, 0.1, SLATE)
    box(out.hit, [...at(x, y), z - 0.3], 0.14, 0.14, 2.8, 0.1)
  }
  for (const [x, y] of [
    [163.3, 20.45],
    [163.55, 15.6],
  ]) {
    // prettier-ignore
    box(m, [...at(x, y), z - 0.3], 3.3, 0.12, 2.2, 0.09, BRICK)
    box(m, [...at(x, y), z + 1.9], 3.36, 0.18, 0.05, 0.09, PALE, true)
    box(out.hit, [...at(x, y), z - 0.3], 3.3, 0.14, 2.25, 0.09)
  }
}

/** The covered way along the south of the halls: thin sheet on steel posts, with battens across. */
function way(out: Part, at: At, z: number, fine: boolean) {
  const m = out.m,
    [a, b] = [at(159.95, 42.12), at(188.6, 44.66)],
    L = far(a, b),
    f = side(a, b, z),
    [lo, hi] = [3.5, 3.62],
    deep = 2.02,
    ring = [f.at(0, 0, deep), f.at(L, 0, deep), f.at(L, 0, 0), f.at(0, 0, 0)].map((q): V2 => [q[0], q[1]])
  prism(m, ring, z + lo, z + hi, { mat: 'paint', tint: '#7e7d78' }, { mat: 'metal', tint: '#8b857b' })
  soffit(m, ring, z + lo, { mat: 'paint', tint: '#85847d' })
  prism(out.hit, ring, z + lo, z + hi)
  const n = 7
  for (let i = 0; i <= n; i++) {
    const q = f.at(0.25 + ((L - 0.5) * i) / n, 0, deep - 0.18),
      p: V3 = [q[0], q[1], z - 0.4]
    box(m, p, 0.08, 0.08, 3.9, 0.087, SLATE)
    box(out.hit, p, 0.14, 0.14, 3.9, 0.087)
  }
  if (!fine) return
  f.block(m, 0, lo - 0.12, L, lo, deep - 0.23, deep - 0.13, SLATE)
  for (let i = 1; i < 28; i++) f.block(m, (L * i) / 28 - 0.03, hi, (L * i) / 28 + 0.03, hi + 0.04, 0.02, deep - 0.02, PALE)
}

/** The long shed at the end of the yard, what stands on the hut beside it, and two small flat roofs at the halls. */
function sheds(out: Part, at: At, z: number, fine: boolean) {
  const m = out.m,
    [a, b] = [at(208.05, 142), at(209.35, 119.8)],
    ring = [a, b, at(214.8, 120.1), at(213.5, 142.35)],
    f = side(a, b, z),
    L = far(a, b),
    n = 7,
    bay = L / n,
    holes = Array.from({ length: n }, (_, i) => quad(f, i * bay + 0.3, 0.02, (i + 1) * bay - 0.3, 2.14))
  // ---- the shed: seven gates of dark boards between piers of brick
  m.face(quad(f, 0, -0.5, L, 2.4), BRICK, fine ? holes : [])
  for (let i = 1; i < 4; i++) {
    const g = side(ring[i], ring[(i + 1) % 4], z)
    m.face(quad(g, 0, -0.5, far(ring[i], ring[(i + 1) % 4]), 2.4), BRICK)
  }
  for (let i = 0; i < n; i++) {
    const [u0, u1] = [i * bay + 0.3, (i + 1) * bay - 0.3],
      mid = (u0 + u1) / 2,
      d = fine ? -0.12 : 0.01
    m.face(quad(f, u0, 0.02, u1, 2.14, d), DOOR)
    if (!fine) continue
    for (const u of [u0, u1]) m.face(u === u1 ? [f.at(u, 0, d), f.at(u, 0, 0), f.at(u, 2.14, 0), f.at(u, 2.14, d)] : [f.at(u, 0, 0), f.at(u, 0, d), f.at(u, 2.14, d), f.at(u, 2.14, 0)], BRICK) // prettier-ignore
    m.face([f.at(u0, 2.14, d), f.at(u1, 2.14, d), f.at(u1, 2.14, 0), f.at(u0, 2.14, 0)], BRICK)
    f.block(m, mid - 0.012, 0.03, mid + 0.012, 2.12, d, d + 0.012, DARK)
    for (const v of [0.35, 1.7]) for (const [p, q] of [[u0 + 0.03, mid - 0.16], [mid + 0.16, u1 - 0.03]]) f.block(m, p, v, q, v + 0.05, d, d + 0.015, DARK) // prettier-ignore
  }
  coping(m, ring, z + 2.36, z + 2.6, EDGE, 0.12, 0.25, z + 2.52)
  lid(m, inset(ring, 0.25), z + 2.52, MOSS)
  prism(out.hit, ring, z - 1, z + 2.6)
  if (fine) out.stain('damp', f, 0.05, 0, L - 0.05, 0.6, 0.6)
  // cores that nobody sees, in the shed and in the kit's garages opposite: they keep the sun from shining through to the gates on the shaded side
  if (fine) for (const q of [ring, [at(196.47, 116.68), at(206.31, 117.54), at(204.2, 141.55), at(194.36, 140.69)]]) prism(m, inset(q, 0.5), z - 0.5, z + 2.2, DARK, false) // prettier-ignore
  // ---- the raised part on the roof of the hut: sheet metal with upright ribs
  const up = [at(195.95, 122.4), at(199.5, 122.7), at(198.55, 133.6), at(195.0, 133.3)]
  prism(m, up, z + 2.7, z + 4.5, { mat: 'metal', tint: '#7f8483' }, { mat: 'metal', tint: '#8d918f' })
  prism(out.hit, up, z + 2.7, z + 4.5)
  if (fine)
    for (let i = 0; i < 4; i++) {
      const g = side(up[i], up[(i + 1) % 4], z),
        l = far(up[i], up[(i + 1) % 4])
      for (let k = 1; k * 0.45 < l; k++) g.block(m, k * 0.45 - 0.02, 2.9, k * 0.45 + 0.02, 4.42, 0, 0.03, { mat: 'metal', tint: '#6f7473' })
      g.block(m, 0, 4.42, l, 4.52, -0.05, 0.05, PALE)
    }
  // ---- a lean-to at the eastern wing, and a porch where the southern hall meets the low wing
  const lean = [at(198.78, 93.75), at(204.55, 94.25), at(204.3, 96.95), at(198.52, 96.45)]
  prism(m, lean, z - 0.4, z + 2.42, BRICK, false)
  coping(m, lean, z + 2.4, z + 2.58, PALE, 0.08, 0.1, z + 2.55)
  lid(m, inset(lean, 0.1), z + 2.55, { mat: 'roof-flat', tint: '#5a3633' })
  prism(out.hit, lean, z - 1, z + 2.58)
  const g = side(lean[0], lean[1], z)
  m.face(quad(g, 2.2, 0.05, 4.1, 2.1, 0.02), { mat: 'metal', tint: '#6b6f6d' })
  if (fine) for (const [u0, v0, u1, v1] of [[2.12, 0, 2.2, 2.18], [4.1, 0, 4.18, 2.18], [2.2, 2.1, 4.1, 2.18], [3.14, 0.05, 3.16, 2.1]]) g.block(m, u0, v0, u1, v1, 0, 0.05, SLATE) // prettier-ignore
  const porch = [at(138.05, 37.95), at(144.93, 38.55), at(144.75, 40.75), at(137.85, 40.15)]
  prism(m, porch, z + 2.95, z + 3.13, PALE, MOSS)
  soffit(m, porch, z + 2.95, PALE)
  prism(out.hit, porch, z + 2.95, z + 3.13)
  for (const [x, y] of [
    [138.2, 38.15],
    [138.05, 39.95],
  ]) {
    // prettier-ignore
    box(m, [...at(x, y), z - 0.3], 0.1, 0.1, 3.25, 0.087, SLATE)
    box(out.hit, [...at(x, y), z - 0.3], 0.16, 0.16, 3.25, 0.087)
  }
}
