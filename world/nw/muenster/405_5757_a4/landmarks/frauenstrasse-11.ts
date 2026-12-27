// The end of Frauenstraße on its south side: no. 11, a new house of flecked brick with black windows, and the corner house Krummer Timpen 67.
//
// MEASURED: outlines and roofs from the survey; openings from street photos whose cameras were solved with the survey's house corners
// (Mapillary 2025), about 0.1 to 0.3 m; roof terrace and roof windows from the aerial picture.
// ASSUMED: doors on the lane.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { tube } from '../../../../../kit/shapes.ts'
import type { BuildingEdit } from '../../../../../kit/types.ts'
import {
  bond,
  bump,
  chimney,
  clinker,
  COOL,
  DARK,
  eaves,
  flecks,
  flush,
  foot,
  gap,
  grid,
  gridAt,
  house,
  letters,
  line,
  number,
  pipe,
  railing,
  recess,
  rect,
  roofWindow,
  skin,
  windows,
  ZINC,
} from './fronts.ts'
import { PLANS } from './plans.ts'

const plain: BuildingEdit = {
    style: 'town-brick',
    surround: 'none',
    course: 'none',
    base: null,
    dormers: 'none',
    chimneys: 0,
    skylights: 0,
    gutter: '#4b4d4e',
  },
  GREY: Paint = { mat: 'concrete', tint: '#8a8984' },
  BLACK: Paint = { mat: 'metal', tint: '#2a2c2e' }

/** No. 11: grey-brown brick with pale flecks, tall black windows behind bars, a garage, a terrace cut into the roof. */
function no11(fine: boolean) {
  const A: V2 = [223.97, 123.26],
    B: V2 = [215.36, 120.39],
    Z = 56.42,
    EAVE = 8.75,
    { f, L } = line(A, B, Z),
    BRICK: Paint = flush('#8b716a'),
    out = house(
      PLANS.s11,
      {
        ...plain,
        wall: BRICK,
        roof: { mat: 'roof-tile', tint: '#9a5a42' },
        floors: 3,
        bay: 2.6,
        win: { frame: '#2f3133', w: 1.1, h: 2.1, sashes: 1, transom: 0, bars: [1, 1], deep: 0.2 },
        eave: 0.05,
        verge: 0.05,
        wear: 0.5,
      },
      [[A, B]],
      fine,
    ),
    m = out.m,
    tall = windows(
      {
        w: 1.12,
        h: 2.1,
        sashes: [1],
        deep: 0.24,
        side: BRICK,
        sill: { mat: 'metal', tint: '#b9bbba' },
        ledge: [0.04, 0.03, 0.02],
        frame: '#2f3133',
        e: 0.07,
      },
      fine,
    ),
    rail = railing(1.1, 1.0, 'bars', BLACK, fine, -0.1)
  // the survey lets the eaves rise to the west; the wall follows the roof, and over its middle it goes on up for a third pair of windows
  const west = 10.68,
    slant = (u: number) => EAVE + ((west - EAVE) * u) / L,
    [r0, r1, TOP] = [0.9, 5.95, 11.5],
    ring: V2[] = [
      [0, -0.5],
      [L, -0.5],
      [L, west],
      [r1, slant(r1)],
      [r1, TOP],
      [r0, TOP],
      [r0, slant(r0)],
      [0, EAVE],
    ],
    upper = [1.9, 3.48].map(u => tall(u, 8.75))
  skin(
    out,
    f,
    ring,
    BRICK,
    [
      ...[3.0, 5.9].flatMap(v => [tall(1.9, v), tall(3.48, v)]),
      ...upper,
      gridAt(
        {
          w: 1.45,
          h: 5.3,
          cols: [
            [
              0,
              [
                [2.3, 'glass'],
                [0.35, 'solid'],
                [0, 'glass'],
              ],
            ],
          ],
          frame: BLACK,
          e: 0.07,
          deep: 0.24,
          side: BRICK,
          sill: BRICK,
          room: 'hall',
          seed: 112,
        },
        fine,
      )(5.2, 3.05),
      gap(1.0, -0.3, 4.25, 2.35),
      gap(5.2, -0.3, 6.7, 2.95),
    ],
    fine,
    0,
    0,
  )
  for (const [a, b, c, d] of [
    [0, -0.5, 1, EAVE],
    [4.25, -0.5, 5.2, EAVE],
    [6.7, -0.5, L, EAVE],
    [1, 2.35, 4.25, EAVE],
    [5.2, 2.95, 6.7, EAVE],
  ])
    bump(out, f, a, b, c, d)
  // its cheeks and its flat lid, back to where they meet the tiles
  const back = (u: number) => -(TOP - slant(u)) / 0.62
  m.face([f.at(r0, slant(r0) - 0.4, 0), f.at(r0, TOP, 0), f.at(r0, TOP, back(r0)), f.at(r0, slant(r0) - 0.4, back(r0))], BRICK)
  m.face([f.at(r1, slant(r1) - 0.4, 0), f.at(r1, slant(r1) - 0.4, back(r1)), f.at(r1, TOP, back(r1)), f.at(r1, TOP, 0)], BRICK)
  f.block(m, r0 - 0.03, TOP, r1 + 0.03, TOP + 0.09, back(r0) - 0.3, 0.05, { mat: 'paint', tint: '#6f7274' })
  // glass before the terrace on the roof of the next house
  if (fine) {
    for (const u of [0.02, 0.84]) f.block(m, u, EAVE - 0.1, u + 0.04, EAVE + 1.02, -0.06, -0.02, BLACK)
    f.block(m, 0.02, EAVE + 0.98, 0.88, EAVE + 1.02, -0.065, -0.015, BLACK)
    out.clear.face(
      [f.at(0.04, EAVE + 0.08, -0.04), f.at(0.86, EAVE + 0.08, -0.04), f.at(0.86, EAVE + 0.96, -0.04), f.at(0.04, EAVE + 0.96, -0.04)],
      'plain',
    )
  }
  // the garage
  const g = recess(out, f, 1.0, -0.3, 4.25, 2.35, 0.75, BRICK, GREY, BRICK),
    GATE: Paint = { mat: 'metal', tint: '#4d5053' }
  g.panel(m, 0, 0, 3.25, 2.65, 0, { ...GATE, k: 0.7 })
  if (fine) for (let v = 0.24; v < 2.6; v += 0.3) g.block(m, 0.02, v, 3.23, v + 0.285, 0, 0.018, GATE)
  bump(out, g, 0, 0, 3.25, 2.65)
  // the door, with glass beside and above it
  const h = recess(out, f, 5.2, -0.3, 6.7, 2.95, 0.4, BRICK, GREY, BLACK)
  if (fine) {
    out.on(
      h,
      grid(
        {
          w: 1.5,
          h: 2.95,
          cols: [
            [
              0,
              [
                [2.35, 'wood'],
                [0, 'glass'],
              ],
            ],
            [0.42, [[0, 'glass']]],
          ],
          frame: BLACK,
          door: { mat: 'metal', tint: '#45484a' },
          leaf: 'flat',
          deep: 0,
          side: BLACK,
          room: 'hall',
          seed: 11,
        },
        fine,
      ),
      0,
      0.3,
      0.06,
    )
    tube(m, [h.at(0.9, 0.65, 0.16), h.at(0.9, 2.35, 0.16)], 0.02, 8, { mat: 'metal', tint: '#c6c8c8' }, true)
    f.block(m, 5.0, 2.35, 5.2, 2.42, 0, 0.2, BLACK)
  } else h.panel(m, 0, 0.3, 1.5, 3.25, 0.02, BLACK)
  h.block(m, 0, 0, 1.5, 0.3, 0, 0.42, GREY)
  bump(out, h, 0, 0, 1.5, 3.25)
  if (fine) {
    for (const v of [3.0, 5.9, 8.75])
      for (const u of [1.9, 3.48]) {
        out.on(f, rail, u, v, 0)
        // between the bars one sees next to nothing: a sheet of dark mesh hangs behind them
        f.panel(m, u - 0.53, v + 0.03, u + 0.53, v + 0.97, -0.1, { mat: 'paint', tint: '#26282b' })
      }
    out.on(f, railing(1.43, 1.0, 'bars', BLACK, fine, -0.1), 5.925, 3.08, 0)
    // plate with bells and letter boxes, number, bricks on end over the garage
    f.block(m, 6.95, 1.25, 7.95, 1.7, 0, 0.012, { mat: 'metal', tint: '#6d6660' })
    for (let i = 0; i < 4; i++) f.block(m, 7.02 + i * 0.225, 1.55, 7.21 + i * 0.225, 1.585, 0.012, 0.016, DARK)
    letters(out, f, 6.98, 2.1, 0.3, 0.26, '11', '#c9cbcb', 0.02)
    f.panel(m, 1.0, 2.35, 4.25, 2.6, 0.008, flush('#806963', true))
    flecks(
      out,
      f,
      0.1,
      0.8,
      L - 0.1,
      EAVE - 0.1,
      [
        ...[3.0, 5.9].flatMap(v => [tall(1.9, v), tall(3.48, v)]),
        gap(5.2, -0.3, 6.65, 8.35),
        gap(1.0, -0.3, 4.25, 2.7),
        gap(6.9, 1.2, 8, 1.75),
      ],
      170,
    )
    flecks(out, f, r0, EAVE + 0.2, r1, TOP - 0.05, upper, 40)
    f.block(m, 0.35, 5.35, 0.52, 5.55, 0, 0.12, { mat: 'metal', tint: '#c9cbcb' })
    pipe(out, f, 0.12, EAVE - 0.1, 0, 0.12, ZINC)
    pipe(out, f, L - 0.1, west - 0.1, 0, 0.12, ZINC)
    // terrace in the roof: a pale frame of sheet metal round a hole that lies in the shade
    const at = (u: number, s: number, up = 0): V3 => {
        const base = EAVE + ((west - EAVE) * u) / L
        return f.at(u, base + s * (0.72 - (0.25 * u) / L) + up, -s)
      },
      PALE: Paint = { mat: 'metal', tint: '#c9ccca' }
    m.face([at(0.9, 1.2, 0.07), at(5.0, 1.2, 0.07), at(5.0, 4.4, 0.07), at(0.9, 4.4, 0.07)], { mat: 'plain', tint: '#3a3f42' })
    for (const [a, b] of [
      [
        [0.9, 1.2],
        [5.0, 1.2],
      ],
      [
        [5.0, 1.2],
        [5.0, 4.4],
      ],
      [
        [5.0, 4.4],
        [0.9, 4.4],
      ],
      [
        [0.9, 4.4],
        [0.9, 1.2],
      ],
    ] as [V2, V2][])
      tube(m, [at(a[0], a[1], 0.14), at(b[0], b[1], 0.14)], 0.13, 4, PALE, true)
    foot(out, f, L, 0.4)
  }
  chimney(out, 216.7, 114.4, Z + 14, Z + 16.4, 0.7, 0.9, 0.3, clinker('#7a5a4c'), fine ? 2 : 0)
  return out
}

// the survey lets the eaves of no. 67 climb by 0.8 m towards no. 11; the photos show them level
const LEVEL: Readonly<Record<number, number>> = { 6655: 6598, 6575: 6598, 6706: 6638 },
  level = (ring: readonly number[]) => ring.map((v, i) => (i % 3 === 2 ? (LEVEL[v] ?? v) : v)),
  EVEN: typeof PLANS.s67 = { ...PLANS.s67, walls: PLANS.s67.walls.map(level), roofs: PLANS.s67.roofs.map(q => q.map(level)) }

/** Krummer Timpen 67: three floors of red-brown brick under a hipped roof with a wide eaves. */
function no67(fine: boolean) {
  const A: V2 = [231.53, 125.88],
    B: V2 = [223.97, 123.26],
    Z = 56.38,
    EAVE = 9.1,
    { f, L } = line(A, B, Z),
    BRICK: Paint = clinker('#8f645c'),
    out = house(
      EVEN,
      {
        ...plain,
        wall: BRICK,
        roof: { mat: 'roof-tile', tint: '#a4573d' },
        floors: 3,
        bay: 2.9,
        win: { frame: '#e6e5df', w: 1.6, h: 1.45, sashes: 2, transom: 0, bars: [1, 1], deep: 0.14 },
        eave: 0.55,
        verge: 0.1,
        wear: 0.9,
      },
      [[A, B]],
      fine,
    ),
    m = out.m,
    base = {
      h: 1.42,
      sashes: [0.5, 0.5],
      deep: 0.1,
      side: BRICK,
      sill: clinker('#6f4740', true),
      ledge: [0.03, 0.06, 0.04] as [number, number, number],
      shutter: '#d9d8d2',
      frame: COOL,
      e: 0.11,
    },
    a = windows({ ...base, w: 1.78 }, fine),
    b = windows({ ...base, w: 1.85 }, fine)
  skin(
    out,
    f,
    rect(0, -0.5, L, EAVE),
    BRICK,
    [1.6, 4.55, 7.25].flatMap((v, k) => [a(1.42, v, k ? 0 : 1), b(5.92, v, k ? (k === 2 ? 0.35 : 0) : 1)]),
    fine,
    0,
    0.5,
  )
  bump(out, f, 0, -0.5, L, EAVE)
  eaves(out, [A, B], 0.55, Z + EAVE - 0.22, { mat: 'paint', tint: '#8b8177' }, fine, 0.2)
  if (!fine) return out
  pipe(out, f, L - 0.14, EAVE - 0.2, 0, 0.5, ZINC)
  roofWindow(out, f, 4.6, 2.2, EAVE, 0.95, 0.8, 1.1)
  number(out, f, 0.4, 2.4, '67')
  // a round mirror for the corner on a grey post, its back towards the street
  const [x, y] = f.at(3.2, 0, 0.45),
    BACK: Paint = { mat: 'paint', tint: '#a3abb0' },
    disc = (r: number, d: number): V3[] =>
      Array.from({ length: 22 }, (_, i) => f.at(3.2 + Math.cos((i / 22) * 6.2832) * r, 3.05 + Math.sin((i / 22) * 6.2832) * r * 0.82, d))
  tube(
    m,
    [
      [x, y, Z - 0.1],
      [x, y, Z + 3.4],
    ],
    0.035,
    8,
    ZINC,
    true,
  )
  m.face(disc(0.36, 0.56), { mat: 'lacquer', tint: '#b9c4c8' })
  m.face(disc(0.36, 0.5).reverse(), BACK)
  for (let i = 0; i < 22; i++) {
    const [a, b] = [disc(0.36, 0.5), disc(0.36, 0.56)],
      j = (i + 1) % 22
    m.face([b[i], a[i], a[j], b[j]], BACK)
  }
  foot(out, f, L, 0.7)
  return out
}

export default landmark({
  title: 'Frauenstraße 11, Krummer Timpen 67',
  sources: [
    'Geobasis NRW, building models, surface model and aerial picture (dl-de/zero-2-0)',
    'https://www.mapillary.com/app/?pKey=1302814541496611',
    'https://www.mapillary.com/app/?pKey=2214318792308326',
  ],
  at: [232, 122],
  bearing: 180, // the program works in the block's own axes
  z: 57,
  build({ fine }) {
    const out = new Part()
    for (const part of [no11(fine), no67(fine)]) out.put(part, [-232, -122, -57])
    return bond(out)
  },
})
