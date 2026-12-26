// Rothenburg 12 and 13 under one mansard roof. No 12 is the narrow front of pale sandstone with the world clock, its bells and the copper oriel;
// No 13 is built of red brick with grey-white stone frames, geraniums in every window. The survey draws the border between the two half a metre too
// far to the left: in all four photos No 12 is 5.3 m wide. Measures come from those photos, whose cameras were solved together with the front (they
// agree to about 2 cm). The steep roof starts 1.2 m behind the cornice and meets the height the survey gives for the eaves; what lies behind it
// is known only from the aerial picture. Left out: the small relief and the plates beside the doors, the office sign over the door of No 13.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { circle, course, F, houseNo, name, reveal, site } from './markt-parts.ts'
import { P, plate, SHEET } from './rothenburg-3-teile.ts'
import {
  bottle,
  cheese,
  doors,
  frame,
  glass,
  ham,
  light,
  parcels,
  pier,
  pyramid,
  slabs,
  soffit,
  STEEL,
  store,
} from './rothenburg-12-laden.ts'
import { HOUSES, PLACE, SITE, without } from './rothenburg-12-plan.ts'
import { arch, AXIS, bells, clock, hood as canopy, line, NICHE, oriel, SAND, shrine } from './rothenburg-12-uhr.ts'
import { BRICK, dim, dormer, flowers, frieze, hood, leads, lunette, PALE, scroll, window, ZINC } from './rothenburg-12-ziegel.ts'
import { type House, raise } from './rothenburg-plan.ts'

/** Width of No 12, and where its front stands: it bends away from the front of No 13 by 3.6 degrees. */
const L = 5.28,
  AT: V3 = [-4.86, 0.3, 0],
  BEND = -0.0635,
  /** Where the brick of No 13 begins and ends. */ [A, B] = [0.41, 8.2],
  STONE: Paint = { mat: 'dressed', tint: '#d8c8ae' },
  /** Foot of the steep roof, its upper edge, and how far back it lies at a given height. */ FOOT: V2 = [1.22, 12.03],
  EDGE: V2 = [2.5, 16.31],
  slope = (z: number) => FOOT[0] + ((z - FOOT[1]) * (EDGE[0] - FOOT[0])) / (EDGE[1] - FOOT[1]),
  TILES: Paint = { mat: 'roof-tile', tint: '#5f524b' }
const LOOK: WindowLook = {
  w: 1,
  h: 1,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame: '#463b3c',
  fw: 0.05,
  deep: 0.1,
  arch: 0,
  room: 'home',
}

/** Leaded window of No 12 in a bevelled opening: outer edge, and how far frame and glass lie inside and behind it. */
function leaded(out: Part, u0: number, v0: number, u1: number, v1: number, e: number, D: number, seed: number, fine: boolean) {
  const m = out.m
  if (!fine) return void out.panes.add(F, u0, v0, u1, v1, 0.03, { ...LOOK, w: u1 - u0, h: v1 - v0, bars: [3, 4], fw: 0.09 }, seed)
  const [a, b, c, f] = [u0 + e, v0 + e * 0.6, u1 - e, v1 - e]
  m.face([P(u0, v0), P(u1, v0), P(c, b, -D), P(a, b, -D)], dim(SAND, 1.02))
  m.face([P(u1, v0), P(u1, v1), P(c, f, -D), P(c, b, -D)], dim(SAND, 0.94))
  m.face([P(u1, v1), P(u0, v1), P(a, f, -D), P(c, f, -D)], dim(SAND, 0.72))
  m.face([P(u0, v1), P(u0, v0), P(a, b, -D), P(a, f, -D)], dim(SAND, 0.94))
  out.panes.add(F, a, b, c, f, -D, { ...LOOK, w: c - a, h: f - b }, seed)
  leads(m, a + 0.05, b + 0.05, c - 0.05, f - 0.05, 5, 5, -D + 0.012, { mat: 'metal', tint: '#3c3f41' }, 0.012)
}

/** No 12, in the coordinates of its own front. */
function twelve(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    mirror = ([a, b]: V2): V2 => [2 * AXIS - b, 2 * AXIS - a],
    low: V2 = [0.645, 1.495],
    high: V2 = [0.724, 1.653],
    rect = ([a, b]: V2, v0: number, v1: number): V3[] => [P(a, v0), P(b, v0), P(b, v1), P(a, v1)],
    niche: V2[] = [[AXIS - 1.055, 4.95], [AXIS + 1.055, 4.95], ...arch(fine ? 10 : 4)], // prettier-ignore
    holes = [
      rect(low, 4.9, 6.45),
      rect(mirror(low), 4.9, 6.45),
      rect(high, 8.666, 10.296),
      rect(mirror(high), 8.666, 10.296),
      niche.map(q => P(...q)),
    ]
  m.face(rect([0, L], 4.76, 11.83), STONE, fine ? holes : [])
  out.hit.face(rect([0, L], -0.3, 11.9))
  for (const [i, [a, b]] of [low, mirror(low)].entries()) leaded(out, a, 4.9, b, 6.45, 0.08, 0.1, 0.3 + i * 0.4, fine)
  for (const [i, [a, b]] of [high, mirror(high)].entries()) leaded(out, a, 8.666, b, 10.296, 0.055, 0.09, 0.2 + i * 0.5, fine)
  course(out, 0, L, 11.56, [[0, -0.07], [0.03, -0.06], [0.034, -0.03], [0.018, -0.02], [0.018, 0], [0.045, 0.015], [0.045, 0.04], [0, 0.055]], SAND, fine) // prettier-ignore
  course(
    out,
    0,
    L,
    11.94,
    [
      [0, -0.13],
      [0.13, -0.125],
      [0.165, -0.11],
      [0.17, 0],
    ],
    SAND,
    fine,
    0.3,
  )
  F.block(m, -0.02, 11.94, L + 0.01, 12.05, 0, 0.21, ZINC)
  F.block(m, 0, 4.7, L, 4.82, 0, 0.1, dim(SAND, 1.03))
  out.put(clock(fine), [0, 0, 0])
  out.put(shrine(fine), [0, 0, 0])
  out.put(canopy(fine), [0, 0, 0])
  out.put(oriel(fine), [0, 0, 0])
  if (!fine) {
    m.face(rect([0, L], -0.3, 4.72), SAND)
    F.panel(m, 0.52, 0.1, 4.7, 3.2, 0.03, { mat: 'paint', tint: '#38322d' })
    return out
  }
  out.stain('ledge', F, 0, 3.7, L, 4.7, 0.35)
  // niche of the bells under its flat arch, and the step of the ledge that covers the clock
  m.face(niche.map(q => P(q[0], q[1], NICHE)), STONE) // prettier-ignore
  reveal(m, niche, -NICHE, dim(SAND, 0.86))
  F.block(m, 1.54, 4.82, 3.685, 4.95, NICHE, 0.115, dim(SAND, 1.02))
  out.put(bells(), [0, 0, 0])
  // flat bands beside and over the lower windows
  for (const [a, b] of [low, mirror(low)]) for (const q of [[a - 0.09, 4.82, a, 6.52], [b, 4.82, b + 0.055, 6.52], [a, 6.45, b, 6.52]]) F.block(m, q[0], q[1], q[2], q[3], 0, 0.014, dim(SAND, 1.04)) // prettier-ignore
  // ground floor
  const TOP = 3.27,
    D = 0.16,
    POST: Paint = { mat: 'metal', tint: '#c3bcae' }
  slabs(m, [0, 1.56, 3.67, L], [TOP, 3.98, 4.7], 'platten12')
  pier(m, 0, 0.52, TOP, D, 1.6)
  pier(m, 4.7, L, TOP, D, 1.6, 1.02)
  for (const u of [1.5, 3.55]) F.block(m, u, 0.02, u + 0.15, TOP, -D - 0.03, -0.03, POST)
  light(out, 0.52, 1.5, TOP, D, STEEL)
  light(out, 3.7, 4.7, TOP, D, STEEL)
  F.block(m, 1.65, 2.5, 3.55, 2.56, -D - 0.03, -D + 0.03, STEEL)
  F.block(m, 1.65, 3.2, 3.55, TOP, -D - 0.03, -D + 0.03, STEEL)
  glass(out, 1.65, 2.56, 3.55, 3.2, -D)
  soffit(m, 1.5, 3.7, TOP, D)
  F.block(m, 1.5, -0.12, 3.7, 0.06, -D - 0.1, 0.02, { mat: 'stone', tint: '#8b857b' })
  doors(out, 1.66, 2.58, 3.54, 0.07, 2.49, D)
  const SWEETS = ['#6b2d3a', '#d9c9a8', '#8b5a3a', '#3d5a57', '#b98b8d', '#c9a45c', '#4a332a', '#e0dacb'] // prettier-ignore
  store(
    out,
    { u: [0.06, 4.96], z: [0.06, 3.22], y: [0.2, 3], wall: '#a08668', back: '#6a4c38', floor: '#9a7650', goods: SWEETS, shelves: [[0.15, 1.95], [2.95, 4.9]], counter: [2.35, 1.2, 2.1], lamps: [[1.55, 1.3], [2.45, 1.7], [3.4, 1.3]], tall: false, seed: 'pralinen' }, // prettier-ignore
    w => {
      // a door in the back wall; things for sale in both windows and on the counter
      F.panel(w.m, 2.02, 0.06, 2.88, 2.2, -2.985, { mat: 'paint', tint: '#3b2b22', k: 0.7 })
      w.put(parcels(0.8, SWEETS, 'fenster1'), [1.0, 0.52, 0.06], 0)
      w.put(parcels(0.82, SWEETS, 'fenster2'), [4.2, 0.52, 0.06], 0)
      w.put(pyramid('#5a3524'), [0.82, 0.56, 0.64], 0)
      w.put(pyramid('#d8c39c'), [4.42, 0.56, 0.64], 0)
      w.put(pyramid('#6b4129'), [2.0, 2.0, 1.05], 0)
      w.put(pyramid('#c79a72'), [2.65, 2.0, 1.05], 0)
    },
  )
  name(out, 'Pralinen Haselnuss', 2.6, 2.86, 1.5, 0.2, '#e3d3a8', -D + 0.045)
  // the box that hangs beside the shop
  box(m, [0.27, -0.29, 2.86], 0.1, 0.46, 0.46, 0, { mat: 'paint', tint: '#e2dccd' }, true)
  box(m, [0.27, -0.03, 3.02], 0.04, 0.07, 0.14, 0, SHEET)
  for (const s of [-1, 1]) for (const [t, v, h] of [['Pralinen', 3.18, 0.075], ['Haselnuss', 3.04, 0.085]] as const) out.signs.push({ text: t, at: P(0.27 + s * 0.062, v, 0.29), bearing: s > 0 ? 90 : 270, w: 0.38, h, kind: 'letters', fg: '#5a3524' }) // prettier-ignore
  houseNo(out, '12', 4.99, 2.2)
  return out
}

/** Middle and width of the three windows of No 13. */
const ROW: V2[] = [[1.94, 1.68], [4.725, 1.17], [6.56, 1.17]] // prettier-ignore
/** No 13: the brick front over its shop. */
function thirteen(out: Part, fine: boolean) {
  const m = out.m,
    first: [number, number, number] = [4.8, 6.22, 6.95],
    second: [number, number, number] = [8.42, 9.79, 10.47],
    wall = (v0: number, v1: number): V3[] => [P(A, v0), P(B, v0), P(B, v1), P(A, v1)]
  m.face(wall(4.7, 11.9), BRICK, fine ? ROW.flatMap(([u, w]) => [first, second].map(([a, , b]) => [P(u - w / 2, a), P(u + w / 2, a), P(u + w / 2, b), P(u - w / 2, b)])) : []) // prettier-ignore
  out.hit.face(wall(-0.3, 11.9))
  ROW.forEach(([u, w], i) => {
    out.put(window(w, first, [5.53, 6.28], i ? 2 : 3, i, fine), [u, 0, 0])
    out.put(window(w, second, [9.0, 9.68], i ? 2 : 3, i + 3, fine), [u, 0, 0])
    for (const [v, k] of [
      [4.79, 0],
      [8.42, 7],
    ])
      // prettier-ignore
      if (i) out.put(flowers(w - 0.04, i + k, k > 0, fine), P(u, v), 0)
      else for (const s of [-1, 1]) out.put(flowers(w / 2 - 0.03, s + 2 + k, k > 0, fine), P(u + (s * w) / 4, v), 0)
  })
  course(out, A, B, 8.2, [[0, -0.2], [0.03, -0.19], [0.03, -0.155], [0.055, -0.15], [0.055, -0.06], [0.09, -0.05], [0.125, -0.03], [0.125, 0], [0, 0.16]], PALE, fine) // prettier-ignore
  course(out, A, B, 11.92, [[0, -0.57], [0.03, -0.56], [0.055, -0.52], [0.055, -0.44], [0.025, -0.43], [0.025, -0.25], [0.06, -0.21], [0.11, -0.12], [0.18, -0.06], [0.23, -0.05], [0.23, 0.03]], PALE, fine, 0.35) // prettier-ignore
  F.block(m, A, 11.95, B + 0.02, 12.06, 0, 0.27, ZINC)
  F.block(m, A - 0.03, 4.64, B, 4.78, 0, 0.12, { mat: 'metal', tint: '#8e8d89' })
  if (!fine) {
    m.face(wall(-0.3, 4.72), SAND)
    F.panel(m, 0.45, 0.1, 6.1, 3.2, 0.03, { mat: 'paint', tint: '#38342f' })
    F.panel(m, 6.72, 0.1, 7.68, 3.2, 0.03)
    return
  }
  // under the string: stone bands, lintels, leaves under flat arches of brick and stone
  F.panel(m, A, 8.34, B, 8.43, 0.012, PALE)
  for (const [a, b, v0, v1, d] of [[A, 0.86, 7.2, 7.42, 0.03], [0.85, 1.12, 7.17, 7.57, 0.035], [2.76, 3.03, 7.17, 7.57, 0.035], [3.02, 4.14, 7.2, 7.42, 0.03], [5.31, 5.975, 7.2, 7.42, 0.03], [7.145, B, 7.2, 7.42, 0.03], [A, 0.91, 10.24, 10.46, 0.03], [2.97, 3.95, 10.24, 10.46, 0.03], [5.5, 5.785, 10.24, 10.46, 0.03], [7.335, B, 10.24, 10.46, 0.03]]) F.block(m, a, v0, b, v1, 0, d, PALE) // prettier-ignore
  ROW.forEach(([u, w], i) => {
    F.block(m, u - w / 2 - 0.25, 6.95, u + w / 2 + 0.25, 7.18, 0, 0.055, PALE)
    F.panel(m, u - w / 2 - 0.05, 6.975, u + w / 2 + 0.05, 6.99, 0.059, dim(PALE, 0.62))
    lunette(m, u, 7.18, w / 2 - 0.02, i ? 0.25 : 0.28, i ? 0.2 : 0.25, i ? 6 : 7, !i, i + 1)
    if (i) scroll(m, u, 7.4, 7.77, 0.12, 0.165, 0.15)
    frieze(m, u, w, 10.47, i + 11)
  })
  hood(m, 0.72, 3.16, 11.06)
  hood(m, 3.77, 7.52, 11.06)
  plate(m, circle(0.135, 9, 7.72, 7.62), 0.035, 0, PALE)
  plate(m, circle(0.13, 9, 7.74, 10.95), 0.03, 0, { mat: 'paint', tint: '#a58c5c' })
  // gaps between the small blocks of the string and the flutes under the cornice: dark strips do, so high up
  for (let i = 0, n = 58; i < n; i++)
    line(m, [A + ((i + 0.5) * (B - A)) / n, 8.06], [A + ((i + 0.5) * (B - A)) / n, 8.135], 0.052, 0.059, dim(PALE, 0.5))
  for (let i = 0, n = 50; i < n; i++)
    line(m, [A + ((i + 0.5) * (B - A)) / n, 11.51], [A + ((i + 0.5) * (B - A)) / n, 11.65], 0.045, 0.03, dim(PALE, 0.7))

  // ground floor
  const TOP = 3.28,
    D = 0.14,
    METAL: Paint = { mat: 'metal', tint: '#7b766f' }
  slabs(m, [A, 2, 3.55, 5.15, 6.73, B], [TOP, 3.98, 4.66], 'platten13')
  for (const [a, b, k] of [[A - 0.01, 0.43, 1], [1.4, 2, 1], [4.53, 5.15, 1.03], [6.1, 6.72, 0.98], [7.68, B, 1.02]]) pier(m, a, b, TOP, D, 1.62, k) // prettier-ignore
  light(out, 0.43, 1.4, TOP, D, METAL)
  light(out, 5.15, 6.1, TOP, D, METAL)
  // wide entrance between glass sides
  frame(m, 2, 0.02, 4.53, TOP, 0.05, -D - 0.03, -D + 0.04, METAL)
  glass(out, 2.05, 2.52, 4.48, 3.23, -D)
  glass(out, 4.24, 0.07, 4.48, 2.52, -D)
  F.block(m, 2.05, 2.46, 4.48, 2.5, -D - 0.015, -D + 0.015, STEEL)
  soffit(m, 2, 4.53, TOP, D)
  F.block(m, 2, -0.12, 4.53, 0.06, -D - 0.1, 0.03, { mat: 'stone', tint: '#8b857b' })
  doors(out, 2.06, 3.15, 4.22, 0.07, 2.45, D)
  // door to the floors above
  frame(m, 6.72, 0.04, 7.68, TOP, 0.06, -D - 0.03, -D + 0.04, METAL)
  F.block(m, 6.78, 2.36, 7.62, 2.43, -D - 0.02, -D + 0.04, METAL)
  frame(m, 6.78, 0.1, 7.62, 2.36, 0.09, -D - 0.02, -D + 0.02, dim(METAL, 0.9))
  glass(out, 6.87, 0.19, 7.53, 2.27, -D)
  glass(out, 6.78, 2.43, 7.62, 3.22, -D)
  tube(m, [P(7.46, 0.95, -D + 0.02), P(7.46, 0.95, -D + 0.075), P(7.46, 1.35, -D + 0.075), P(7.46, 1.35, -D + 0.02)], 0.013, 5, STEEL)
  F.block(m, 6.72, -0.12, 7.68, 0.05, -D - 0.1, 0.02, { mat: 'stone', tint: '#8b857b' })
  soffit(m, 6.72, 7.68, TOP, D)
  const GOODS = ['#7a3b2a', '#b98a3f', '#56693e', '#8f2f2a', '#c9b487', '#3f4b32', '#a65f2e', '#5a2f3a'] // prettier-ignore
  store(
    out,
    { u: [0.45, 6.4], z: [0.06, 3.23], y: [0.18, 2.9], wall: '#a3967c', back: '#5f5a49', floor: '#a08a68', goods: GOODS, shelves: [[0.55, 2.5], [3.5, 6.3]], counter: [4.6, 1.9, 2.0], lamps: [[1.4, 1.3], [2.9, 1.6], [4.5, 1.3], [5.7, 1.4]], tall: true, seed: 'feinkost' }, // prettier-ignore
    w => {
      F.panel(w.m, 2.58, 0.06, 3.42, 2.2, -2.885, { mat: 'paint', tint: '#2f2a24', k: 0.7 })
      // cheese and bottles in the windows, hams on a rail over the counter
      for (const [x, tints] of [
        [0.92, 0],
        [5.62, 3],
      ] as const) {
        // prettier-ignore
        box(w.m, [x, 0.5, 0.06], 0.86, 0.45, 0.5, 0, { mat: 'wood', tint: '#7d5b3c' })
        w.put(cheese(0.15, 0.13, '#d0a24a'), [x - 0.22, 0.5, 0.56], 0)
        w.put(cheese(0.12, 0.1, '#c8b98c'), [x - 0.2, 0.52, 0.69], 0)
        for (const [i, d] of [0.02, 0.15, 0.28].entries()) w.put(bottle(0.045, 0.34 - i * 0.05, GOODS[(i + tints) % 8], ['#8c2f2a', '#c9a45c', '#2c2c2c'][i]), [x + d, 0.44 + (i % 2) * 0.12, 0.56], 0) // prettier-ignore
      }
      tube(
        w.m,
        [
          [3.7, 1.95, 2.5],
          [5.5, 1.95, 2.5],
        ],
        0.012,
        4,
        STEEL,
      )
      for (const [x, l, r] of [[3.95, 0.52, 0.12], [4.3, 0.42, 0.045], [4.5, 0.46, 0.05], [4.85, 0.56, 0.13], [5.2, 0.4, 0.045]]) w.put(ham(l, r, l > 0.5 ? '#9c5a3c' : '#7e3a2c'), [x, 1.95, 2.5], 0.2) // prettier-ignore
      w.put(cheese(0.17, 0.12, '#d2ad5c'), [4.0, 1.95, 1.05], 0)
      w.put(bottle(0.06, 0.26, '#b98a3f', '#d9cfae'), [4.4, 1.92, 1.05], 0)
    },
  )
  // hall behind the house door
  m.paint({ mat: 'plaster', tint: '#8d857a' })
  m.face(
    [
      [6.6, 1.5, 0.05],
      [7.8, 1.5, 0.05],
      [7.8, 1.5, 3.25],
      [6.6, 1.5, 3.25],
    ],
    dim(SAND, 0.55),
  )
  m.face(
    [
      [6.6, 0.16, 0.05],
      [7.8, 0.16, 0.05],
      [7.8, 1.5, 0.05],
      [6.6, 1.5, 0.05],
    ],
    { mat: 'stone', tint: '#77716a' },
  )
  m.face(
    [
      [6.6, 0.16, 0.05],
      [6.6, 1.5, 0.05],
      [6.6, 1.5, 3.25],
      [6.6, 0.16, 3.25],
    ],
    dim(SAND, 0.5),
  )
  m.face(
    [
      [7.8, 1.5, 0.05],
      [7.8, 0.16, 0.05],
      [7.8, 0.16, 3.25],
      [7.8, 1.5, 3.25],
    ],
    dim(SAND, 0.5),
  )
  m.face(
    [
      [6.6, 1.5, 3.25],
      [7.8, 1.5, 3.25],
      [7.8, 0.16, 3.25],
      [6.6, 0.16, 3.25],
    ],
    dim(SAND, 0.45),
  )
  // name on a board behind the glass over the door, and on the sign that hangs out
  const BOARD: Paint = { mat: 'paint', tint: '#34493b' }
  F.panel(m, 2.52, 2.62, 4.02, 3.1, -0.26, BOARD)
  name(out, 'Feinkost Pfeffersack', 3.27, 2.86, 1.3, 0.17, '#e3d3a8', -0.245)
  box(m, [1.66, -0.47, 3.54], 0.05, 0.8, 0.34, 0, BOARD, true)
  box(m, [1.66, -0.04, 3.58], 0.03, 0.09, 0.26, 0, SHEET)
  for (const s of [-1, 1]) for (const [t, v, h] of [['Feinkost', 3.785, 0.085], ['Pfeffersack', 3.655, 0.1]] as const) out.signs.push({ text: t, at: P(1.66 + s * 0.037, v, 0.47), bearing: s > 0 ? 90 : 270, w: 0.66, h, kind: 'letters', fg: '#e3d3a8' }) // prettier-ignore
  houseNo(out, '13', 7.94, 2.2)
}

/** Mansard with its dormers, and what the aerial picture shows behind it. */
function above(out: Part, fine: boolean) {
  const m = out.m,
    [y0, z0] = FOOT,
    [y1, z1] = EDGE,
    [a, b] = [-4.9, 8.21]
  // flat strip behind the gutters, the steep slope with dark tiles and the boards under its upper edge
  m.face([[-4.86, 0.25, 12.02], [A, -0.05, 12.02], [B, -0.05, 12.02], [b, y0, z0], [a, y0, z0]], dim(ZINC, 0.8)) // prettier-ignore
  m.face(
    [
      [a, y0, z0],
      [b, y0, z0],
      [b, y1, z1],
      [a, y1, z1],
    ],
    TILES,
  )
  const BOARDS: Paint = { mat: 'wood', tint: '#5e3a30' }
  m.face(
    [
      [a, 2.32, 16.02],
      [b, 2.32, 16.02],
      [b, 2.12, 16.3],
      [a, 2.12, 16.3],
    ],
    BOARDS,
  )
  m.face(
    [
      [a, 2.42, 16.03],
      [b, 2.42, 16.03],
      [b, 2.32, 16.02],
      [a, 2.32, 16.02],
    ],
    dim(BOARDS, 0.6),
  )
  for (const u of [-3.69, -0.68, 2.25, 5.05, 7.0])
    out.put(
      dormer(1.32, 2.12, z => slope(z + 12.03) - 1.15, fine),
      [u, 1.15, 12.03],
      0,
    )
  const plain = { gutter: false, course: 'none', cornice: 'none', surround: 'none', quoins: false, dormers: 'none', chimneys: 0, skylights: 0, gable: 'none', verge: 0, eave: 0, door: 'none', shop: [] } as unknown as House['edit'], // prettier-ignore
    lay = (id: string, walls: V3[][], roofs: V3[][], foot: V2[], edit: House['edit']) => {
      const part = new Part()
      // the kit lays its tiles 0.13 m above the planes it is given
      raise(
        { id, z: -0.06, foot, walls, roofs: roofs.map(r => r.map((q): V3 => [q[0], q[1], q[2] - 0.13])), edit: { ...plain, ...edit } },
        PLACE,
        part,
        false,
      )
      out.put(part, [0, 0, 0])
    }
  // its gables: plain brick, the neighbours cover most of them
  const GABLE: Paint = { mat: 'brick', tint: '#7b5246' }
  m.face([[8.17, 1.24, -0.06], [8.34, 12.19, -0.06], [8.34, 12.19, 16.31], [8.25, 5.8, 20.24], [8.21, 2.5, 16.3], [8.17, 1.24, 12]], GABLE) // prettier-ignore
  m.face([[0.7, 12.35, 0], [0.43, 7.55, 0], [0.43, 7.55, 16.2], [0.3, 3.6, 16.2], [0.3, 2.5, 16.3], [0.33, 5.94, 20.24], [0.7, 12.35, 16.31]], GABLE) // prettier-ignore
  // No 13: ridge and rear slope as the survey has them, the front slope down to the edge of the mansard
  lay(
    'DENW49AL00009Owg',
    [...without('00009Owg', '00009Owg/2').filter(w => w.every(q => q[1] > 12) && Math.abs(w[0][0] - w[1][0]) > 1)],
    [
      [[0.27, 2.1, 16.33], [8.24, 2.1, 16.33], [8.25, 5.8, 20.26], [0.33, 5.94, 20.26]], // prettier-ignore
      [[8.36, 12.35, 16.2], [0.7, 12.5, 16.2], [0.33, 5.94, 20.26], [8.25, 5.8, 20.26]], // prettier-ignore
    ],
    [[0.3, 1.3], [8.17, 1.3], [8.34, 12.19], [0.7, 12.35]], // prettier-ignore
    { style: 'town-brick', wall: { mat: 'brick', tint: '#7b5246' }, roof: { mat: 'roof-tile', tint: '#7d5a4b' } },
  )
  // No 12: a short slope behind the edge, then the flat roof
  lay(
    'UUID_7366484d-2e3a-421f-b244-14300188bfc0',
    [([[0.25, 3.56, 16.2], [-4.89, 3.95, 16.2], [-4.89, 3.95, 18.2], [0.25, 3.56, 18.2]] as V3[]).reverse()], // prettier-ignore
    [[[-4.9, 2.1, 16.33], [0.27, 2.1, 16.33], [0.25, 3.56, 18.3], [-4.89, 3.95, 18.4]]], // prettier-ignore
    [[-4.86, 1.5], [0.27, 1.3], [0.2, 3.53], [-4.89, 3.95]], // prettier-ignore
    { style: 'town-brick', wall: { mat: 'plaster', tint: '#b9b1a3' }, roof: { mat: 'roof-tile', tint: '#6f564a' } },
  )
  lay(
    'UUID_06ef18ec-c807-48fa-ad38-892e6a058bae',
    without('6a058bae', '6a058bae/0', '6a058bae/4'),
    [[[-4.89, 3.95, 16.31], [0.2, 3.53, 16.31], [0.43, 7.55, 16.31], [-4.91, 7.6, 16.31]]], // prettier-ignore
    HOUSES['6a058bae'].foot as V2[],
    { style: 'town-brick', wall: { mat: 'brick', tint: '#7b5246' }, roof: { mat: 'roof-flat', tint: '#6f6a64' } },
  )
}
export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  out.put(twelve(fine), AT, BEND)
  thirteen(out, fine)
  above(out, fine)
  if (fine) {
    // two skylights in the rear slope
    for (const [u, y] of [[5.88, 6.9], [1.9, 7.2]]) m.face([[u + 0.4, y - 0.45, 0], [u - 0.4, y - 0.45, 0], [u - 0.4, y + 0.45, 0], [u + 0.4, y + 0.45, 0]].map((q): V3 => [q[0], q[1], 20.26 - (q[1] - 5.87) * 0.617 + 0.08]).reverse(), { mat: 'paint', tint: '#dfe3e2' }) // prettier-ignore
  }
  // a hidden sheet inside the house: its walls are thin and would let the sun through to the street
  m.face([P(-4.7, 3.6, -0.9), P(0.4, 3.6, -0.62), P(8.1, 3.6, -0.62), P(8.1, 11.9, -0.62), P(0.4, 11.9, -0.62), P(-4.7, 11.9, -0.9)], SAND)
  return out
}

export default landmark({
  title: 'Rothenburg 12 and 13, the world clock',
  sources: [
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Rothenburg,_Weltuhr_mit_Glockenspiel_--_2018_--_1790.jpg',
    'https://commons.wikimedia.org/wiki/File:Rothenburg12-13_Geschaeftshaus_A_IMG_0493.jpg',
    'https://commons.wikimedia.org/wiki/File:Rothenburg12-13_Geschaeftshaus_B_IMG_0496.jpg',
    'https://commons.wikimedia.org/wiki/File:Weltzeituhr_in_M%C3%BCnster_auf_der_Rothenburg.jpg',
    'Geobasis NRW: building models and terrain',
  ],
  ...site(...SITE),
  build: ({ fine }) => build(fine),
})
