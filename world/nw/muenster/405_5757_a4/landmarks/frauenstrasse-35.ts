// Frauenstraße 35 to 38, a recent building that the survey does not know: it has nothing between no. 34 and no. 39, the aerial picture
// and the street photos show a house.
//
// MEASURED: outline from the walls of the neighbours, seven axes, sills, balconies and eaves from street photos whose cameras were solved
// with the survey's house corners (Mapillary, 29 August 2025), about 0.2 m; dormers from the aerial picture, their height from the photos.
// ASSUMED: the ridge (from where the lids of the dormers meet the roof), the yard side, the door behind the building site before it.
import { wall } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { prism, tube, type Face } from '../../../../../kit/shapes.ts'
import type { Opening } from '../../../../../kit/classical.ts'
import {
  bond,
  bump,
  clinker,
  dormerBox,
  flecks,
  foot,
  gap,
  grid,
  gridAt,
  IRON,
  letters,
  line,
  number,
  pipe,
  recess,
  rect,
  skin,
  windows,
} from './fronts.ts'
import { far, gabled, sheet } from './gabled.ts'

const Z = 56.4,
  FOOT = -2.2, // the yards behind lie lower than the street
  EAVE = 10.6,
  RIDGE = 16.9,
  CLINKER: Paint = clinker('#664340'),
  BLACK: Paint = { mat: 'paint', tint: '#2b2d30' },
  TILE: Paint = { mat: 'roof-tile', tint: '#a4583d' },
  LID: Paint = { mat: 'gravel', tint: '#7b7672' },
  SHEET: Paint = { mat: 'paint', tint: '#8d95a1' },
  TRAY: Paint = { mat: 'metal', tint: '#696d73' },
  SOLAR: Paint = { mat: 'metal', tint: '#2c333d' },
  GREY: Paint = { mat: 'concrete', tint: '#8f8a80' },
  WHITE: Paint = { mat: 'paint', tint: '#dcdcd8' }

function neubau(fine: boolean) {
  const out = new Part(),
    m = out.m,
    SW: V2 = [151.74, 125.81],
    SE: V2 = [174.68, 124.35],
    NE: V2 = [174.87, 137.2],
    NW: V2 = [152.99, 137.95],
    { f, L } = line(SW, SE, Z),
    // tall windows whose lower third is a fixed pane; behind the upper edge sits the case of a white blind
    tall = (w: number, h: number, seed: number, leaves = w > 1.7 ? 2 : 1) =>
      gridAt(
        {
          w,
          h,
          cols: Array.from(
            { length: leaves },
            () =>
              [
                0,
                [
                  [0.78, 'glass'],
                  [0, 'glass'],
                  [0.2, 'solid'],
                ],
              ] as const,
          ),
          frame: BLACK,
          fill: WHITE,
          e: 0.06,
          deep: 0.2,
          side: CLINKER,
          sill: BLACK,
          ledge: [0.04, 0.035, 0.05],
          room: 'home',
          seed,
        },
        fine,
      ),
    rows = [
      [4.4, 2.2],
      [7.35, 2.25],
    ],
    list = [
      // ground floor
      ...[
        [1.2, 1.95],
        [4.25, 1.75],
        [6.7, 1.5],
        [15.1, 1.5],
        [17.8, 1.4],
        [20.6, 1.7],
      ].map(([u, w], i) => tall(w, 1.7, i)(u, 2.05)),
      // two floors above it
      ...rows.flatMap(([v, h], k) =>
        [
          [1.2, 1.9],
          [4.2, 1.7],
          [6.7, 1.5],
          [15.1, 1.5],
          [17.8, 1.6],
          [20.6, 1.7],
        ].map(([u, w], i) => tall(w, h, 10 * (k + 1) + i)(u, v)),
      ),
      // the slot of the stairs
      gridAt(
        {
          w: 0.9,
          h: 5.2,
          cols: [
            [
              0,
              [
                [1.35, 'glass'],
                [0.75, 'solid'],
                [1.35, 'glass'],
                [0.4, 'solid'],
                [0, 'glass'],
              ],
            ],
          ],
          frame: BLACK,
          e: 0.06,
          deep: 0.2,
          side: CLINKER,
          sill: BLACK,
          room: 'hall',
          seed: 7,
        },
        fine,
      )(11, 4.4),
      gap(9.3, -0.4, 13.6, 3.75),
    ]
  skin(out, f, rect(0, FOOT, L, EAVE), CLINKER, list, fine, 0, 0.35)
  bump(out, f, 0, FOOT, 9.3, EAVE)
  bump(out, f, 13.6, FOOT, L, EAVE)
  bump(out, f, 9.3, 3.75, 13.6, EAVE)
  // the way in: black panels in a recess, a glazed door, two round lamps
  const g = recess(out, f, 9.3, -0.4, 13.6, 3.75, 1.5, BLACK, GREY, BLACK)
  if (fine) {
    out.on(
      g,
      grid(
        {
          w: 4.3,
          h: 3.7,
          cols: [
            [1.2, [[0, 'solid']]],
            [
              0.9,
              [
                [2.4, 'glass'],
                [0, 'glass'],
              ],
            ],
            [
              1.1,
              [
                [2.4, 'leaf'],
                [0, 'glass'],
              ],
            ],
            [0, [[0, 'solid']]],
          ],
          frame: BLACK,
          fill: { mat: 'metal', tint: '#3f4246' },
          deep: 0,
          side: BLACK,
          room: 'hall',
          seed: 36,
        },
        fine,
      ),
      0,
      0.45,
      0.06,
    )
    for (let i = 0; i < 8; i++)
      g.block(m, 0.25 + (i % 2) * 0.4, 1.2 + Math.floor(i / 2) * 0.32, 0.6 + (i % 2) * 0.4, 1.47 + Math.floor(i / 2) * 0.32, 0.03, 0.06, {
        mat: 'metal',
        tint: '#8f9395',
      })
  } else g.panel(m, 0, 0, 4.3, 4.15, 0.02, BLACK)
  g.block(m, 0, 0, 4.3, 0.45, 0, 1.45, GREY)
  bump(out, g, 0, 0, 4.3, 4.15)
  // balconies one can only stand in: a tray of sheet steel hardly deeper than a step, on three sides flat bars that stand edge on
  const balcony = (u0: number, u1: number, v: number) => {
    const [low, high] = [v + 0.06, v + 0.98]
    f.block(m, u0, v - 0.42, u1, low, 0, 0.36, TRAY)
    if (!fine) return f.block(m, u0, low, u1, high, 0.3, 0.34, BLACK)
    const n = Math.round((u1 - u0) / 0.105)
    for (let i = 0; i <= n; i++) {
      const u = u0 + 0.012 + ((u1 - u0 - 0.024) * i) / n
      f.block(m, u - 0.007, low, u + 0.007, high, 0.292, 0.342, BLACK)
    }
    for (const s of [u0, u1 - 0.05]) {
      for (const d of [0.015, 0.1, 0.19]) f.block(m, s, low, s + 0.05, high, d, d + 0.014, BLACK)
      f.block(m, s, high, s + 0.05, high + 0.022, 0, 0.345, BLACK)
    }
    f.block(m, u0, high, u1, high + 0.022, 0.288, 0.346, BLACK)
    // rain runs off through a bent pipe
    const c = u0 + (u1 - u0) * 0.62
    tube(m, [f.at(c, v - 0.4, 0.2), f.at(c + 0.02, v - 0.52, 0.2), f.at(c + 0.09, v - 0.66, 0.2)], 0.017, 6, WHITE, true)
  }
  for (const [v] of rows) {
    balcony(4.02, 5.86, v)
    balcony(17.62, 19.42, v)
  }
  // on the ground floor every second course has bricks that stand out by two centimetres
  if (fine) {
    const free = [...list].filter(o => o.v < 4.2 || o.u === 0).map(o => o.ring(f, o.u, o.v).map(q => f.uv(q))),
      box2 = free.map(r => [
        Math.min(...r.map(q => q[0])) - 0.12,
        Math.min(...r.map(q => q[1])) - 0.12,
        Math.max(...r.map(q => q[0])) + 0.12,
        Math.max(...r.map(q => q[1])) + 0.12,
      ])
    m.solid = false
    for (let i = 0; i < 20; i++)
      for (let u = 0.35 + (i % 2) * 0.26; u < L - 0.3; u += 0.52) {
        const v = 0.42 + i * 0.1667
        if (box2.some(([a, b, c, d]) => u > a && u < c && v > b && v < d)) continue
        f.block(m, u - 0.057, v, u + 0.057, v + 0.068, 0, 0.022, CLINKER)
      }
    m.solid = true
  }

  const wide = windows({ w: 1.9, h: 2.2, sashes: [0.5, 0.5], deep: 0.15, side: CLINKER, sill: BLACK, frame: '#3b3d40', e: 0.06 }, fine),
    back = line(NE, NW, Z)
  skin(
    out,
    back.f,
    rect(0, FOOT, back.L, EAVE),
    CLINKER,
    [0, 1, 2, 3, 4, 5].flatMap(i => [1.2, 4.4, 7.35].map(v => wide(2.2 + i * 3.5, v))),
    fine,
    0,
    0,
  )
  for (const [a, b] of [
    [SE, NE],
    [NW, SW],
  ] as [V2, V2][]) {
    const s = wall(out, a, b, Z + FOOT, Z + EAVE, CLINKER, [], fine),
      l = far(a, b)
    m.face([s.at(0, Z + EAVE), s.at(l, Z + EAVE), s.at(l / 2, Z + RIDGE)], CLINKER)
  }
  const at = (p: V2): V2 => p
  gabled(
    out,
    [at(SW), at(SE)],
    [at(NW), at(NE)],
    { eave: Z + EAVE, ridge: Z + RIDGE, out: 0.2, verge: 0.01, tile: TILE, edge: BLACK },
    fine,
  )
  f.block(m, -0.02, EAVE - 0.06, L + 0.02, EAVE + 0.2, -0.12, 0.17, BLACK)
  back.f.block(m, -0.02, EAVE - 0.05, back.L + 0.02, EAVE + 0.3, -0.2, 0.3, BLACK)
  // dormers clad in pale sheet metal, close to each other: they stand right on the eaves and hide the roof from the street
  const slope = (RIDGE - EAVE) / 6.2,
    hatch = windows({ w: 1.32, h: 1.8, sashes: [1], deep: 0.2, side: SHEET, sill: SHEET, frame: '#2f3235', e: 0.06 }, fine),
    pair = windows({ w: 2.2, h: 1.8, sashes: [0.5, 0.5], deep: 0.2, side: SHEET, sill: SHEET, frame: '#2f3235', e: 0.06 }, fine),
    gaube = (g: Face, u: number, w: number, list: Opening[]) => {
      dormerBox(
        out,
        g,
        { u0: u - w / 2, u1: u + w / 2, v0: EAVE + 0.2, v1: 13.3, eave: EAVE, tan: slope, skin: SHEET, lid: LID, list, over: 0 },
        fine,
      )
      // the edge of its flat roof
      g.block(m, u - w / 2 - 0.02, 13.22, u + w / 2 + 0.02, 13.45, -0.25, -0.15, SHEET)
      for (const s of [-w / 2 - 0.03, w / 2 - 0.05]) g.block(m, u + s, 13.22, u + s + 0.08, 13.45, -2.7, -0.2, SHEET)
    }
  for (const [u, w] of [
    [2.15, 1.95],
    [4.5, 1.95],
    [6.9, 1.95],
    [11.05, 2.9],
    [15.1, 1.95],
    [17.6, 1.95],
    [20.6, 1.95],
  ])
    gaube(f, u, w, [(w > 2 ? pair : hatch)(u, 11.08)])
  for (const [u, w] of [
    [2.7, 1.9],
    [8.2, 4.3],
    [14.6, 4.3],
    [19.1, 1.9],
  ])
    gaube(back.f, u, w, w > 3 ? [pair(u - 1, 11.08), hatch(u + 1.1, 11.08)] : [hatch(u, 11.08)])
  // solar panels on the upper half of the street side
  const roofAt = (u: number, d: number): V3 => f.at(u, EAVE + d * slope + 0.1, -d)
  for (const [a, b] of [
    [0.8, 10.2],
    [11.9, 22.2],
  ])
    sheet(out, [roofAt(a, 3.05), roofAt(b, 3.05), roofAt(b, 5.75), roofAt(a, 5.75)], 0.05, SOLAR)
  prism(out.hit, [SW, SE, NE, NW], Z + FOOT, Z + FOOT + 0.1)
  bump(out, back.f, 0, FOOT, back.L, EAVE)
  if (!fine) return out
  letters(out, f, 14.05, 3.0, 0.5, 0.3, '37', '#d8d9d7', 0.02)
  number(out, f, 8.9, 2.6, '35')
  pipe(out, f, 0.14, EAVE - 0.05, 0.3, 0.12, IRON)
  pipe(out, f, L - 0.16, EAVE - 0.05, -0.1, 0.12, IRON)
  foot(out, f, 9.3, 0.4)
  flecks(out, f, 0.1, 1.2, L - 0.1, EAVE - 0.3, list, 420)
  return out
}

export default landmark({
  title: 'Frauenstraße 35 to 38',
  sources: [
    'https://www.mapillary.com/app/?pKey=1302814541496611',
    'https://www.mapillary.com/app/?pKey=1060322176091775',
    'Geobasis NRW: building models, aerial picture, normalised surface model (dl-de/zero-2-0)',
  ],
  at: [163, 131],
  bearing: 180, // the program works in the block's own axes
  z: 57,
  build({ fine }) {
    return bond(new Part().put(neubau(fine), [-163, -131, -57]))
  },
})
