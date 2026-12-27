// North side of Frauenstraße from the bicycle racks to the bend: the low white house no. 31, the brick gable of the inn no. 32, the white
// corner house no. 33 at the lane and the long red house no. 34.
//
// MEASURED: outlines from the survey, eaves and ridges from the surface model, everything on the four fronts from street photos whose
// cameras were solved with the survey's house corners (Mapillary 2025), about 0.1 to 0.3 m, dormers from the aerial picture.
// The survey knows no. 33 only as a block 6 m high and no. 31 as one of 9.7 m; both are built anew here.
// ASSUMED: the backs, the rooms, the drawing of the inn's door behind the parked cars. The names on the shops are invented.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import type { BuildingEdit } from '../../../../../kit/types.ts'
import {
  awning,
  blossoms,
  bond,
  bump,
  chimney,
  clinker,
  coping,
  DARK,
  dormerBox,
  eaves,
  foot,
  gap,
  grid,
  gridAt,
  house,
  IRON,
  letters,
  line,
  number,
  overhang,
  pipe,
  recess,
  rect,
  REVEAL,
  skin,
  WHITE,
  windows,
  ZINC,
  type Behind,
} from './fronts.ts'
import { tub } from './gruen.ts'
import { walk } from './kerbs.ts'
import { flat, sheet } from './gabled.ts'
import { PLANS } from './plans.ts'

const LIME: Paint = { mat: 'plaster', tint: '#e3e6e7' },
  GREY: Paint = { mat: 'concrete', tint: '#6b6a67' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#3f454a' },
  GRAVEL: Paint = { mat: 'roof-flat', tint: '#8b8c7c' },
  FOOT = -3 // the yards behind lie lower than the street
const plain: BuildingEdit = {
  style: 'town-brick',
  surround: 'none',
  course: 'none',
  base: null,
  dormers: 'none',
  chimneys: 0,
  skylights: 0,
  gutter: '#4b4d4e',
}

/** No. 31: a white box of two storeys, narrow windows below, a sheet of glass over the door. */
function no31(fine: boolean) {
  const out = new Part(),
    m = out.m,
    A: V2 = [94.31, 130.89],
    B: V2 = [104.22, 131.21],
    Z = 57.21,
    TOP = 7.35,
    { f, L } = line(A, B, Z),
    inner = 0.75, // the body stands behind the front, so that windows and door have room
    z = (h: number) => Z + h
  flat(
    out,
    [
      [A[0], A[1] + inner],
      [B[0], B[1] + inner],
      [104.5, 140.4],
      [94.02, 140.4],
    ],
    z(FOOT),
    z(TOP - 0.1),
    LIME,
    GRAVEL,
    ZINC,
    fine,
  )
  for (const [ring, top] of [
    [
      [
        [94.02, 140.4],
        [104.5, 140.4],
        [104.39, 143.86],
        [104.2, 149.2],
        [93.85, 150.19],
      ],
      10,
    ],
    [
      [
        [97.4, 149.7],
        [104.2, 149.2],
        [103.07, 156.71],
        [97.4, 156.2],
      ],
      7,
    ],
    [
      [
        [90.95, 150.13],
        [97.4, 150.13],
        [97.4, 156.17],
        [90.84, 156.17],
      ],
      3.8,
    ],
  ] as [V2[], number][])
    flat(out, ring, z(FOOT), z(top), LIME, GRAVEL, ZINC, fine)
  const wide = (w: number) =>
      windows(
        { w, h: 1.55, sashes: [0.5, 0.5], deep: 0.16, side: LIME, sill: ZINC, ledge: [0.05, 0.03, 0.04], shutter: '#d9d8d2', e: 0.08 },
        fine,
      ),
    slim = windows(
      { w: 0.56, h: 2.05, sashes: [1], deep: 0.12, side: LIME, sill: ZINC, ledge: [0.04, 0.03, 0.02], e: 0.075, room: 'office' },
      fine,
    )
  skin(
    out,
    f,
    rect(0, FOOT, L, TOP),
    LIME,
    [
      wide(2.6)(2.7, 5.05, 0.86),
      wide(2.55)(7.08, 5.05, 1),
      ...[1.85, 2.9, 6.78, 7.75, 8.75].map(u => slim(u, 0.9)),
      gap(4.35, 0.36, 5.65, 3.0),
    ],
    fine,
    0,
    0.35,
  )
  for (const [a, b] of [
    [B, [B[0], B[1] + inner]],
    [[A[0], A[1] + inner], A],
  ] as [V2, V2][]) {
    const s = line(a, b, Z)
    skin(out, s.f, rect(0, FOOT, s.L, TOP), LIME, [], fine, 0, 0)
  }
  f.block(m, -0.03, TOP, L + 0.03, TOP + 0.14, -inner - 0.2, 0.04, { mat: 'metal', tint: '#c9ccca' })
  bump(out, f, 0, FOOT, L, TOP)
  if (!fine) {
    f.panel(m, 4.35, 0.36, 5.65, 3, 0.02, { mat: 'plain', tint: '#8c9a9c' })
    f.panel(m, 0, FOOT, L, 0.45, 0.02, GREY)
    return out
  }
  const g = recess(out, f, 4.35, 0.36, 5.65, 3, 0.68, LIME, GREY)
  out.on(
    g,
    grid(
      {
        w: 1.3,
        h: 2.64,
        cols: [
          [0, [[0, 'leaf']]],
          [0.34, [[0, 'glass']]],
        ],
        frame: WHITE,
        deep: 0,
        side: LIME,
        room: 'hall',
        seed: 31,
      },
      fine,
    ),
    0,
    0,
    0.06,
  )
  f.block(m, 0, FOOT, 4.35, 0.45, 0, 0.03, GREY)
  f.block(m, 5.65, FOOT, L, 0.45, 0, 0.03, GREY)
  f.block(m, 4.05, FOOT, 5.95, 0.36, 0, 0.42, GREY)
  f.block(m, 3.75, FOOT, 6.25, 0.18, 0, 0.78, GREY)
  // the glass over the door hangs from three rods
  const q = (u: number, v: number, d: number) => f.at(u, v, d),
    pane = [q(3.4, 3.12, 0.05), q(6.7, 3.12, 0.05), q(6.7, 3.42, 1.1), q(3.4, 3.42, 1.1)],
    rim: Paint = { mat: 'lacquer', tint: '#a9c4b9' }
  out.clear.face([...pane].reverse(), { mat: 'plain', tint: '#b9d2c6' })
  out.clear.face(pane, { mat: 'plain', tint: '#b9d2c6' })
  tube(m, [q(3.4, 3.12, 0.05), q(3.4, 3.42, 1.1), q(6.7, 3.42, 1.1), q(6.7, 3.12, 0.05)], 0.014, 5, rim)
  for (const u of [3.8, 4.95, 6.1]) {
    tube(m, [q(u, 4.05, 0.01), q(u, 3.38, 0.92)], 0.012, 5, ZINC)
    f.block(m, u - 0.05, 4.0, u + 0.05, 4.1, 0, 0.03, ZINC)
  }
  // plates of glass with the names of the practices
  for (const u of [3.86, 6.06]) {
    f.block(m, u - 0.29, 0.95, u + 0.29, 2.85, 0.03, 0.045, { mat: 'lacquer', tint: '#a8c6c9' })
    for (const [v, t] of [
      [2.62, 'Haus Nr. 31'],
      [2.38, 'Praxis'],
      [2.14, 'Kanzlei'],
      [1.9, 'Büro'],
    ] as const)
      letters(out, f, u, v, 0.42, 0.09, t, '#3f5f66', 0.05)
  }
  number(out, f, 4.12, 3.02, '31', 0.02)
  pipe(out, f, 0.16, TOP - 0.02, 0.1, 0.12, ZINC)
  foot(out, f, L, 0.45)
  return out
}

/** No. 32, the inn: brick, windows framed in sandstone, a gable that rises as a shield above the roof. */
function no32(fine: boolean) {
  const A: V2 = [104.22, 131.21],
    B: V2 = [113.05, 131.24],
    Z = 57.09,
    { f, L } = line(A, B, Z),
    BRICK: Paint = clinker('#8a544d'),
    SAND: Paint = { mat: 'dressed', tint: '#c6b48f' },
    WOOD: Paint = { mat: 'paint', tint: '#2f2925' },
    out = house(
      PLANS.n32,
      {
        ...plain,
        wall: BRICK,
        roof: { mat: 'roof-tile', tint: '#584840' },
        floors: 3,
        bay: 2.6,
        win: { frame: '#eceae2', w: 1.1, h: 1.35, sashes: 1, transom: 0, bars: [1, 1], deep: 0.14 },
        verge: 0,
        eave: 0.25,
        wear: 1.1,
        sides: { W: { wall: { mat: 'plaster', tint: '#b9af92' }, rows: [] } },
      },
      [[A, B]],
      fine,
    ),
    m = out.m,
    top: V2[] = [
      [0, 11.05],
      [0.5, 11.05],
      [1.3, 11.95],
      [2.3, 13.35],
      [3.2, 14.85],
      [3.95, 16.05],
      [L - 3.95, 16.05],
      [L - 3.2, 14.85],
      [L - 2.3, 13.35],
      [L - 1.3, 11.95],
      [L - 0.5, 11.05],
      [L, 11.05],
    ],
    stone = { e: 0.17, foot: 0.2, d: 0.03, p: SAND },
    win = windows({ w: 1.16, h: 1.32, sashes: [1], deep: 0.14, side: SAND, sill: null, stone, e: 0.075 }, fine),
    attic = windows({ w: 1.42, h: 1.25, sashes: [0.5, 0.5], deep: 0.14, side: SAND, sill: null, stone, e: 0.07 }, fine),
    axes = [2.1, 4.4, 6.65],
    back = new Part()
  skin(
    out,
    f,
    [[0, 3.55], [L, 3.55], ...[...top].reverse()],
    BRICK,
    [...[5, 7.88].flatMap(v => axes.map(u => win(u, v))), attic(4.42, 10.82)],
    fine,
    0,
    0,
  )
  for (const u of axes) for (const v of [4.8, 7.68]) if (fine) out.stain('sill', f, u - 0.75, v - 1, u + 0.75, v, 0.5)
  // the back of the shield, where it stands above the roof
  back.m.face(
    [[0, 9.3], ...top, [L, 9.3]].map(([u, v]) => f.at(u, v, -0.42)),
    BRICK,
  )
  out.put(back, [0, 0, 0])
  coping(out, f, top, -0.46, 0.05, 0.09, SAND)
  for (const [a, b, s] of [
    [0, 9.3, -1],
    [L, 9.3, 1],
  ] as const) {
    const q = [f.at(a, b, -0.42), f.at(a, b, 0), f.at(a, 11.05, 0), f.at(a, 11.05, -0.42)]
    m.face(s < 0 ? q : [...q].reverse(), BRICK)
  }
  // shoulders of brick on small brackets
  for (const [a, b] of [
    [-0.06, 0.5],
    [L - 0.5, L + 0.06],
  ]) {
    f.block(m, a, 10.55, b, 11.05, -0.44, 0.06, BRICK)
    f.block(m, a, 10.42, b, 10.55, -0.42, 0.03, SAND)
  }
  // the inn below: pale piers, a dark front of timber set back between them
  const pier: Paint = { mat: 'dressed', tint: '#93866e' }
  skin(
    out,
    f,
    rect(0, -0.4, L, 3.55),
    pier,
    [
      gridAt(
        {
          w: 2.0,
          h: 3.0,
          cols: [
            [
              0.32,
              [
                [0.75, 'solid'],
                [0, 'glass'],
                [0.55, 'glass'],
              ],
            ],
            [
              0,
              [
                [2.45, 'leaf'],
                [0, 'glass'],
              ],
            ],
            [
              0,
              [
                [2.45, 'leaf'],
                [0, 'glass'],
              ],
            ],
            [
              0.32,
              [
                [0.75, 'solid'],
                [0, 'glass'],
                [0.55, 'glass'],
              ],
            ],
          ],
          frame: WOOD,
          deep: 0.42,
          side: pier,
          room: 'shop',
          seed: 32,
        },
        fine,
      )(2.8, 0.15),
      gridAt(
        {
          w: 1.85,
          h: 2.75,
          cols: [
            [0, [[0, 'leaf']]],
            [0, [[0, 'leaf']]],
          ],
          frame: WOOD,
          deep: 0.3,
          side: pier,
          sill: GREY,
          room: 'shop',
          seed: 33,
        },
        fine,
      )(5.6, 0.35),
      gridAt(
        { w: 0.75, h: 1.9, cols: [[0, [[0, 'glass']]]], frame: WOOD, deep: 0.2, side: pier, sill: SAND, room: 'shop', seed: 34 },
        fine,
      )(1.05, 1.1),
    ],
    fine,
    0,
    0,
  )
  bump(out, f, 0, -0.4, L, 10)
  awning(out, f, 0.85, L + 0.15, 4.1, 0.85, 1.85, { mat: 'plain', tint: '#9c4148' }, fine, 0.1)
  chimney(out, 109.1, 138.2, Z + 14.4, Z + 16.6, 0.9, 0.6, 0, clinker('#5d4237'), fine ? 2 : 0)
  if (!fine) return out
  // the case of the awning, lanterns, the card with the dishes, a white sign on an arm
  f.block(m, 0.8, 4.08, L + 0.1, 4.26, 0, 0.2, { mat: 'metal', tint: '#4b4340' })
  tube(m, [f.at(0.85, 3.2, 1.87), f.at(L + 0.15, 3.2, 1.87)], 0.05, 8, { mat: 'metal', tint: '#4b4340' }, true)
  for (const u of [2.45, 5.2, 7.75]) {
    f.block(m, u - 0.03, 2.35, u + 0.03, 2.42, 0, 0.12, IRON)
    lathe(
      m,
      f.at(u, 2.08, 0.14),
      [
        [0.05, 0],
        [0.075, 0.22],
        [0.09, 0.24],
        [0, 0.32],
      ],
      6,
      { mat: 'lacquer', tint: '#d8cfb4' },
    )
  }
  f.block(m, 7.95, 1.2, 8.5, 1.95, 0, 0.09, { mat: 'metal', tint: '#3b3a38' })
  f.panel(m, 8.0, 1.25, 8.45, 1.9, 0.092, { mat: 'lacquer', tint: '#d8d2c2' })
  const a = Math.atan2(f.t[1], f.t[0])
  box(m, [...f.at(0.55, 4.0, 0.62)], 0.13, 0.95, 0.72, a, { mat: 'lacquer', tint: '#e6e4dc' }, true)
  prism(
    m,
    (
      [
        [-0.065, -0.33],
        [0.065, -0.33],
        [0.065, 0.33],
        [-0.065, 0.33],
      ] as V2[]
    ).map(([u, d]): V2 => [f.at(0.55 + u, 0, 0.62 + d)[0], f.at(0.55 + u, 0, 0.62 + d)[1]]),
    Z + 4.72,
    Z + 4.86,
    { mat: 'lacquer', tint: '#e6e4dc' },
  )
  for (const s of [-1, 1])
    out.signs.push({
      text: 'Zur Linde',
      at: f.at(0.55 + s * 0.072, 4.36, 0.62),
      bearing: 180 + s * -90,
      w: 0.8,
      h: 0.3,
      kind: 'letters',
      fg: '#5c3a2c',
    })
  tube(m, [f.at(0.55, 4.8, 0), f.at(0.55, 4.8, 0.2)], 0.02, 6, IRON)
  number(out, f, 2.45, 2.75, '32')
  // a dish and a box plant beside the door
  out.put(tub(0.72, 0.95, { r: 0.28, h: 0.42, p: { mat: 'plain', tint: '#4c4f52' } }, BOX, fine, 'inn'), onWalk(f.at(0.5, 0, 0.5)))
  foot(out, f, L, 0.6)
  return out
}

/** Clipped evergreens, brighter where the shoots are new. */
const onWalk = (p: V3): V3 => [p[0], p[1], walk(p[0], p[1])],
  BOX = ['#4f6d34', '#5d7d3d', '#6f8f49', '#46622d']

/** No. 33, white plaster, its corner to the lane cut off for the door of the hairdresser. */
function no33(fine: boolean) {
  const out = new Part(),
    m = out.m,
    A: V2 = [121.11, 130.16],
    B: V2 = [130.95, 128.7],
    C: V2 = [132.47, 139.7],
    D: V2 = [120.41, 141.36],
    E: V2 = [120.04, 131.57],
    Z = 56.93,
    EAVE = 9.55,
    top = 14.05,
    P: V3 = [125.75, 134.4, Z + top],
    east: V3 = [131.7, 134.2, Z + top],
    north: V3 = [126.4, 140.55, Z + top],
    TILE: Paint = { mat: 'roof-tile', tint: '#5f5048' },
    BLACK: Paint = { mat: 'paint', tint: '#2a2b2c' },
    // the red house across the lane throws far more colour onto these two sides here than it does in the photos: they are painted against it
    LANE: Paint = { mat: 'plaster', tint: '#c9e6ec' },
    BEVEL: Paint = { mat: 'plaster', tint: '#d6e6ea' },
    { f, L } = line(A, B, Z),
    cut = line(E, A, Z),
    west = line(D, E, Z),
    base = { deep: 0.16, side: LIME, sill: GREY, ledge: [0.05, 0.04, 0.04] as [number, number, number], shutter: '#d5d4cd', e: 0.075 },
    two = windows({ ...base, w: 1.4, h: 1.6, sashes: [0.5, 0.5] }, fine),
    one = windows({ ...base, w: 0.88, h: 1.6, sashes: [1] }, fine),
    slim = windows({ ...base, w: 0.58, h: 1.65, sashes: [1], shutter: undefined }, fine),
    french = windows({ ...base, w: 1.05, h: 2.2, sashes: [0.5, 0.5], shutter: undefined }, fine),
    show = (w: number, h: number, seed: number, behind: Behind) =>
      gridAt(
        {
          w,
          h,
          cols: [[0, [[0, 'show']]]],
          frame: WHITE,
          e: 0.05,
          deep: 0.16,
          side: LIME,
          sill: GREY,
          goods: 'plants',
          stage: 1.3,
          behind: [behind],
          seed,
        },
        fine,
      )
  skin(
    out,
    f,
    rect(0, FOOT, L, EAVE),
    LIME,
    [
      two(2.25, 4.42),
      one(4.78, 4.42),
      two(7.65, 4.42),
      two(2.25, 7.55),
      one(4.78, 7.55),
      two(7.65, 7.55),
      show(1.8, 1.85, 41, { print: [0.14, 0.66, 0.6] })(1.1, 1.1),
      show(1.7, 1.85, 42, { sheets: [2, 1, 0.1, 0.62] })(3.6, 1.1),
      slim(7.2, 1.5),
      slim(8.22, 1.5),
    ],
    fine,
    0,
    0.12,
  )
  skin(
    out,
    cut.f,
    rect(0, FOOT, cut.L, EAVE),
    BEVEL,
    [
      french(cut.L / 2, 4.3),
      windows({ ...base, w: 1.05, h: 1.6, sashes: [0.5, 0.5] }, fine)(cut.L / 2, 7.55),
      gridAt(
        {
          w: 1.1,
          h: 2.75,
          cols: [
            [
              0,
              [
                [2.15, 'leaf'],
                [0, 'glass'],
              ],
            ],
          ],
          frame: WHITE,
          deep: 0.25,
          side: LIME,
          sill: GREY,
          room: 'shop',
          behind: [{ sheets: [1, 3, 0.1, 0.9] }],
          seed: 43,
        },
        fine,
      )(cut.L / 2 - 0.55, 0.28),
    ],
    fine,
    0,
    0.12,
  )
  skin(
    out,
    west.f,
    rect(0, FOOT, west.L, EAVE),
    LANE,
    [
      ...[1.7, 4.8, 8].flatMap((u, i) => [two(u, 4.42, i === 2 ? 0.42 : 0), two(u, 7.55, i === 2 ? 0.5 : i ? 0.25 : 0)]),
      show(2.3, 1.85, 44, { print: [0.3, 0.6, 0.5] })(6.75, 1.1),
      two(1.7, 1.35),
      two(4.6, 1.35),
    ],
    fine,
    0,
    0.12,
  )
  // a moulding between shop and flats, a grey plinth
  const path: V2[] = [D, E, A, B]
  if (fine) {
    sweep(
      m,
      path,
      [
        [0, 0],
        [0.035, 0.01],
        [0.035, 0.1],
        [0.08, 0.13],
        [0.08, 0.19],
        [0.035, 0.21],
        [0.035, 0.4],
        [0.07, 0.43],
        [0.07, 0.47],
        [0, 0.5],
      ],
      Z + 3.7,
      LIME,
    )
    for (const [g, u0, u1] of [
      [west.f, 0, west.L],
      [cut.f, 0, cut.L / 2 - 0.55],
      [cut.f, cut.L / 2 + 0.55, cut.L],
      [f, 0, L],
    ] as const)
      g.block(m, u0, FOOT, u1, 0.86, 0, 0.03, { mat: 'plaster', tint: '#9a9b98' })
  } else for (const w of [west, cut, { f, L }]) w.f.block(m, 0, 3.8, w.L, 4.15, 0, 0.06, LIME)
  for (const w of [west, cut, { f, L }]) bump(out, w.f, 0, FOOT, w.L, EAVE)
  // party walls that follow the roof
  for (const [a, b, k] of [
    [B, C, east],
    [C, D, north],
  ] as [V2, V2, V3][]) {
    const s = line(a, b, Z)
    skin(out, s.f, rect(0, FOOT, s.L, EAVE), LIME, [], fine, 0, 0)
    m.face([s.f.at(0, EAVE), s.f.at(s.L, EAVE), k], LIME)
  }
  // roof: hipped round the corner, with a wide white eaves
  const s = (p: V2, x: number, y: number): V3 => [p[0] + x, p[1] + y, Z + EAVE + 0.02],
    roof = (r: V3[]) => sheet(out, r, 0.14, TILE, DARK),
    [e0, e1, e2, e3] = [s(D, -0.5, 0), s(E, -0.5, -0.14), s(A, -0.12, -0.5), s(B, -0.07, -0.5)]
  roof([e2, e3, east, P])
  roof([e0, e1, P, north])
  roof([e1, e2, P])
  roof([[...C, Z + EAVE + 0.4], P, east] as V3[])
  roof([[...C, Z + EAVE + 0.4], north, P] as V3[])
  eaves(out, path, 0.46, Z + EAVE - 0.16, WHITE, fine, 0.13)
  const slope = (top - EAVE) / 4.75,
    loft = windows({ w: 0.78, h: 1.05, sashes: [1], deep: 0.03, side: WHITE, sill: ZINC, e: 0.06 }, fine)
  for (const u of [3.2, 5.05, 6.85, 8.65])
    dormerBox(
      out,
      f,
      {
        u0: u - 0.58,
        u1: u + 0.58,
        v0: 10,
        v1: 11.6,
        eave: EAVE + 0.45,
        tan: slope,
        skin: SLATE,
        lid: { mat: 'metal', tint: '#565b60' },
        list: [loft(u, 10.3)],
        over: 0.1,
      },
      fine,
    )
  dormerBox(
    out,
    west.f,
    {
      u0: 4.7,
      u1: 6.1,
      v0: 10,
      v1: 11.6,
      eave: EAVE + 0.45,
      tan: slope,
      skin: SLATE,
      lid: { mat: 'metal', tint: '#565b60' },
      list: [loft(5.4, 10.3)],
      over: 0.1,
    },
    fine,
  )
  chimney(out, 125, 134.6, Z + 12.8, Z + 15.6, 0.7, 0.7, -0.15, SLATE, fine ? 1 : 0)
  chimney(out, 131.4, 135, Z + 12.8, Z + 15.4, 0.6, 1.5, -0.15, SLATE, fine ? 3 : 0)
  if (!fine) return out
  tube(
    m,
    [e0, e1, e2, e3].map(([x, y, z]): V3 => [x - 0.04, y - 0.04, z - 0.03]),
    0.07,
    8,
    ZINC,
    true,
  )
  tube(
    m,
    [east, P, north].map(([x, y, z]): V3 => [x, y, z + 0.02]),
    0.09,
    8,
    TILE,
    true,
  )
  tube(m, [P, e1], 0.08, 6, TILE)
  tube(m, [P, e2], 0.08, 6, TILE)
  pipe(out, f, L - 0.12, EAVE - 0.05, 0.05, 0.42, ZINC)
  // the shop: small roofs of sheet metal over its windows, dark boards with the name, flowers, a white rail upstairs
  for (const [g, a, b, t] of [
    [f, 1.0, 3.0, 'Kamm & Schere'],
    [f, 3.5, 5.4, 'Friseur'],
    [west.f, 6.65, 9.15, 'Damen und Herren'],
  ] as const) {
    g.block(m, a, 2.95, b, 3.2, 0, 0.05, BLACK)
    letters(out, g, (a + b) / 2, 3.075, (b - a) * 0.72, 0.15, t, '#e9e6dc', 0.06)
    const q = [g.at(a - 0.08, 3.22, 0.26), g.at(b + 0.08, 3.22, 0.26), g.at(b + 0.08, 3.36, 0), g.at(a - 0.08, 3.36, 0)]
    m.face(q, ZINC)
    g.block(m, a - 0.08, 3.18, b + 0.08, 3.22, 0, 0.26, ZINC)
  }
  for (const u of [7.2, 8.22]) {
    f.block(m, u - 0.3, 1.36, u + 0.3, 1.52, 0.02, 0.2, { mat: 'paint', tint: '#6b4a38' })
    blossoms(m, f, u - 0.28, u + 0.28, 1.52, 0.11, ['#b8433f', '#c9605a', '#d9d3c6'])
  }
  for (const v of [4.36, 5.2]) cut.f.block(m, cut.L / 2 - 0.56, v, cut.L / 2 + 0.56, v + 0.03, 0.02, 0.05, WHITE)
  for (let i = 0; i <= 10; i++) cut.f.block(m, cut.L / 2 - 0.55 + i * 0.108, 4.39, cut.L / 2 - 0.535 + i * 0.108, 5.2, 0.028, 0.044, WHITE)
  cut.f.block(m, cut.L / 2 - 0.75, FOOT, cut.L / 2 + 0.75, 0.14, 0, 0.34, GREY)
  number(out, cut.f, cut.L / 2 + 0.72, 2.7, '33')
  // a bench, and beside it a box tree in a tub
  for (const u of [2.6, 3.55]) f.block(m, u, 0.02, u + 0.05, 0.42, 0.18, 0.5, IRON)
  f.block(m, 2.5, 0.42, 3.7, 0.47, 0.16, 0.52, { mat: 'wood', tint: '#5d4736' })
  for (const [g, u, seed] of [
    [f, 0.6, 'right'],
    [west.f, west.L - 0.35, 'left'],
  ] as const) {
    out.put(tub(0.56, 0.92, { r: 0.33, h: 0.42, p: { mat: 'plain', tint: '#3f4447' } }, BOX, fine, seed), onWalk(g.at(u, 0, 0.46)))
  }
  foot(out, f, L, 0.5)
  foot(out, west.f, west.L, 0.5)
  return out
}

/** No. 34: bright red brick, six window axes, a white storey set back above a broad dark eaves, a passage to the yard. */
function no34(fine: boolean) {
  const A: V2 = [130.95, 128.7],
    B: V2 = [151.74, 125.81],
    Z = 56.7,
    EAVE = 9.6,
    { f, L } = line(A, B, Z),
    RED: Paint = clinker('#a9554d'),
    SOLAR: Paint = { mat: 'metal', tint: '#7c8783' },
    look: BuildingEdit = {
      ...plain,
      wall: RED,
      roof: { mat: 'roof-tile', tint: '#8f7560' },
      floors: 3,
      bay: 3.3,
      win: { frame: '#e6e5df', w: 1.4, h: 1.3, sashes: 1, bars: [1, 1], transom: 0, deep: 0.13 },
      eave: 0.32,
      gutter: null,
      verge: 0,
      wear: 0.8,
    },
    out = house(PLANS.n34, look, [[A, [148.14, 126.31]]], fine),
    m = out.m,
    axes = [1.95, 5.25, 8.55, 11.85, 15.15, 18.45],
    win = windows(
      { w: 1.4, h: 1.3, sashes: [1], deep: 0.07, side: REVEAL, sill: ZINC, ledge: [0.05, 0.035, 0.04], shutter: '#dcdbd5', e: 0.085 },
      fine,
    ),
    cellar = gridAt(
      {
        w: 0.8,
        h: 0.4,
        cols: [[0, [[0, 'solid']]]],
        frame: WHITE,
        fill: { mat: 'metal', tint: '#8f928f' },
        e: 0.05,
        deep: 0.1,
        side: RED,
        sill: RED,
      },
      fine,
    ),
    down = [
      [1, 0, 0.35, 0, 0.2, 0],
      [1, 1, 0.9, 1, 0.3, 0.7],
    ]
  out.put(house(PLANS.n34b, look, [[[148.14, 126.31], B]], fine), [0, 0, 0])
  skin(
    out,
    f,
    rect(0, -0.6, L, EAVE),
    RED,
    [
      ...axes.flatMap((u, i) => [win(u, 4.55, down[0][i]), win(u, 7.2, down[1][i])]),
      ...axes.slice(0, 5).flatMap((u, i) => [win(u, 1.62, i === 2 ? 0.5 : 0), cellar(u - 0.4, 0.28)]),
      gap(17.8, -0.3, 20.8, 2.95),
    ],
    fine,
    0,
    0.55,
  )
  bump(out, f, 0, -0.6, 17.8, EAVE)
  bump(out, f, 17.8, 2.95, L, EAVE)
  bump(out, f, 20.8, -0.6, L, 2.95)
  // the passage to the yard, a gate at its far end
  const g = recess(out, f, 17.8, -0.3, 20.8, 2.95, 5, RED, { mat: 'asphalt-old', tint: '#66676a' }, LIME)
  g.panel(m, 0, 0, 3, 3.25, 0, { mat: 'metal', tint: '#4d5552' })
  bump(out, g, 0, 0, 3, 3.25)
  // a dark eaves and the white storey behind it
  overhang(
    out,
    [A, B],
    Z + EAVE,
    0.32,
    0.95,
    { mat: 'paint', tint: '#a9a8a3' },
    fine,
    { mat: 'paint', tint: '#53575b' },
    { mat: 'paint', tint: '#43474a' },
  )
  const loft = windows({ w: 0.75, h: 0.95, sashes: [1], deep: 0.05, side: WHITE, sill: ZINC, frame: '#3f4144', e: 0.05 }, fine)
  dormerBox(
    out,
    f,
    {
      u0: 2.6,
      u1: 19.2,
      v0: 9.95,
      v1: 11.75,
      eave: EAVE,
      tan: 0.93,
      skin: LIME,
      lid: { mat: 'metal', tint: '#8c9491' },
      over: 0.2,
      list: [3.9, 6.6, 9.3, 12, 14.7, 17.4].map(u => loft(u, 10.35)),
    },
    fine,
  )
  for (const [a, b] of [
    [1.2, 10.2],
    [11.4, 20.4],
  ]) {
    const at = (u: number, d: number): V3 => f.at(u, EAVE + d * 0.93 + 0.2, -d)
    sheet(out, [at(a, 2.9), at(b, 2.9), at(b, 5.7), at(a, 5.7)], 0.05, SOLAR)
  }
  chimney(out, 143, 131.4, Z + 13.4, Z + 16.4, 0.8, 1.3, -0.14, LIME, fine ? 2 : 0)
  if (!fine) return out
  pipe(out, f, 0.18, EAVE - 0.5, 0.1, 0.4, ZINC)
  number(out, f, 17.45, 2.5, '34')
  foot(out, f, L, 0.6)
  return out
}

export default landmark({
  title: 'Frauenstraße 31 to 34',
  sources: [
    'Geobasis NRW, building models, surface model and aerial picture (dl-de/zero-2-0)',
    'https://www.mapillary.com/app/?pKey=1302814541496611',
    'https://www.mapillary.com/app/?pKey=771863885779287',
  ],
  at: [122, 134],
  bearing: 180, // the program works in the block's own axes
  z: 57,
  build({ fine }) {
    const out = new Part()
    for (const part of [no31(fine), no32(fine), no33(fine), no34(fine)]) out.put(part, [-122, -134, -57])
    return bond(out)
  },
})
