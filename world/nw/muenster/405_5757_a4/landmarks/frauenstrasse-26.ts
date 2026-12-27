// South side of Frauenstraße at Schlossplatz: the dark clinker corner house and the red house with sandstone windows, both Schlossplatz 42,
// then the brown house with the restaurant (no. 26) and the one with the white shop front (no. 25).
//
// MEASURED: outlines from the survey; both west fronts from two photos of KartaView (2021), nos. 26 and 25 from Mapillary (2025), about
// 0.1 to 0.2 m; the two roofs at the corner from the aerial picture and the surface model, because the survey's are too simple. ASSUMED: the north front of Schlossplatz 42, which stood behind a scaffold in the photos and
// follows the west front here; the ground floor of no. 26 behind its fence. The names on the shops are invented.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, lathe, sweep, tube } from '../../../../../kit/shapes.ts'
import type { BuildingEdit, SurveyBuilding } from '../../../../../kit/types.ts'
import {
  bond,
  bump,
  chimney,
  clinker,
  DARK,
  dormerBox,
  dormerGable,
  eaves,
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
  railing,
  recess,
  rect,
  skin,
  sunk,
  WHITE,
  windows,
  ZINC,
  type Grid,
  type Behind,
} from './fronts.ts'
import { sheet } from './gabled.ts'
import { PLANS } from './plans.ts'

const BOARDS: Paint = { mat: 'wood', tint: '#5b4638' },
  GREY: Paint = { mat: 'concrete', tint: '#5c5b58' },
  PLASTER: Paint = { mat: 'plaster', tint: '#dcdad3' }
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
/** A roof plane from corners in metres, heights above the pavement at the corner. */
const plane = (...q: [number, number, number][]) => [
  q.flatMap(([x, y, z]) => [Math.round(x * 100), Math.round(y * 100), Math.round(z * 100) + 5741]),
]

/** The same house with its roof coming down to `z` (centimetres above the sea) at the given corners. */
const lowered = (plan: SurveyBuilding, corners: readonly V2[], z: number): SurveyBuilding => {
  const fix = (l: number[]) =>
    l.map((v, i) => (i % 3 === 2 && v > 6500 && corners.some(c => c[0] * 100 === l[i - 2] && c[1] * 100 === l[i - 1]) ? z : v))
  return { ...plan, walls: plan.walls.map(fix), roofs: plan.roofs.map(r => r.map(fix)) }
}
/** Nos. 26 and 25 share a deep, level eaves and one gutter. The survey takes the dormers of no. 25 for its roof. */
const CORNERS: V2[] = [
    [80.68, 118.93],
    [73.02, 118.65],
    [62.68, 117.65],
  ],
  LEVEL = 69.62,
  TAN = 0.92,
  SOFFIT: Paint = { mat: 'wood', tint: '#4b423c' },
  HUNG: Paint = { mat: 'roof-tile', tint: '#8f4a38' },
  RIM: Paint = { mat: 'metal', tint: '#3f4346' }

/** Dark clinker with flat strips between the axes, French windows behind zigzag railings and a wide wooden eaves. */
function corner(fine: boolean) {
  const CLINKER: Paint = clinker('#76604f'),
    UPRIGHT: Paint = clinker('#6b5445', true),
    LEDGE: Paint = { mat: 'concrete', tint: '#7a7b6c' },
    NW: V2 = [52.01, 116.91],
    SW: V2 = [50.83, 107.09],
    NE: V2 = [62.68, 117.65],
    Z = 57.41,
    TOP = 11.8,
    R: [number, number, number] = [55.33, 111.73, 17.45], // the ridge ends here, then the roof falls to the west as well
    P: [number, number, number] = [62.75, 112.21, 17.45],
    out = house(
      {
        ...PLANS.s42,
        walls: PLANS.s42.walls.map(w => (w[0] === 6268 || w[3] === 6275 ? w : w.map((v, i) => (i % 3 === 2 ? Math.min(v, 6925) : v)))),
        roofs: [
          plane(P, [62.62, 118.53, 11.95], [51.22, 117.74, 11.95], R),
          plane(R, [51.22, 117.74, 11.95], [49.84, 106.38, 11.95]),
          plane(R, [49.84, 106.38, 11.95], [57.87, 104.95, 11.95], [62.96, 105.66, 11.95], P),
        ],
      },
      {
        ...plain,
        wall: CLINKER,
        roof: { mat: 'roof-tile', tint: '#a75b3e' },
        floors: 4,
        bay: 2.4,
        win: { w: 1.2, h: 1.7, frame: '#e6e5df', arch: 0, sashes: 2, bars: [2, 3], transom: 0, deep: 0.2 },
        eave: 0,
        wear: 1,
      },
      [
        [NW, SW],
        [NE, [52.02, 116.92]],
      ],
      fine,
    ),
    m = out.m,
    W = 1.22,
    base = {
      w: W,
      sashes: [0.5, 0.5],
      deep: 0.2,
      side: CLINKER,
      sill: IRON,
      ledge: [0.03, 0.03, 0.02] as [number, number, number],
      lintel: UPRIGHT,
      e: 0.055,
    },
    low = windows({ ...base, h: 1.47, bars: [2, 4], room: 'office' }, fine),
    tall = windows({ ...base, h: 1.95, bars: [2, 5], shutter: '#4a3b34' }, fine),
    mid = windows({ ...base, h: 1.65, bars: [2, 4], shutter: '#54372c' }, fine),
    top = windows({ ...base, h: 1.42, bars: [2, 3], shutter: '#a9adad', lintel: undefined }, fine),
    fence = railing(W + 0.06, 0.74, 'zigzag', WHITE, fine, 0),
    guard = railing(W + 0.06, 0.3, 'zigzag', WHITE, fine, 0),
    D = 0.045
  const side = (a: V2, b: V2, axes: number[], down: number[][]) => {
    const { f, L } = line(a, b, Z),
      R = W / 2 + 0.06,
      bays = axes.map(c => [c - R, 1.18, c + R, TOP] as const)
    skin(
      out,
      f,
      rect(0, 0.98, L, TOP),
      CLINKER,
      bays.map(q => gap(...q)),
      fine,
      0,
      0,
    )
    skin(
      out,
      f,
      rect(0, -0.5, L, 0.98),
      CLINKER,
      axes.map(c => cellar(c + 0.05, 0.25)),
      fine,
      0.02,
      0.3,
    )
    axes.forEach((c, i) => {
      const [u0, v0, u1, v1] = bays[i]
      if (fine) sunk(m, f, u0, v0, u1, v1, D, CLINKER)
      skin(
        out,
        f,
        rect(u0, v0, u1, v1),
        CLINKER,
        [low(c, 1.78), tall(c, 4, down[0][i]), mid(c, 7.05, down[1][i]), top(c, 10, down[2][i])],
        fine,
        fine ? -D : 0.004,
        0,
      )
      if (!fine) return
      out.on(f, fence, c, 4.02)
      out.on(f, guard, c, 7.07)
      // panels of brick under the windows and rows of upright bricks between the floors
      for (const [y0, y1] of [
        [1.26, 1.7],
        [9.3, 9.92],
      ])
        f.block(m, c - 0.54, y0, c + 0.54, y1, -D, -D + 0.02, CLINKER)
      for (const y of [6.32, 9.04]) f.block(m, u0, y, u1, y + 0.13, -D, -D + 0.022, UPRIGHT)
      // the case of the topmost shutter stands out from the wall
      f.block(m, c - 0.68, 11.42, c + 0.68, 11.69, -D, 0.17, { mat: 'metal', tint: '#9fa3a2' })
    })
    f.block(m, 0, 0.88, L, 1.0, 0, 0.035, UPRIGHT)
    bump(out, f, 0, -0.5, L, TOP)
    return { f, L }
  }
  const cellar = gridAt(
      {
        w: 0.55,
        h: 0.5,
        cols: [[0, [[0, 'solid']]]],
        frame: WHITE,
        fill: { mat: 'metal', tint: '#b9bbb6' },
        e: 0.05,
        deep: 0.1,
        side: CLINKER,
        sill: CLINKER,
      },
      fine,
    ),
    w = side(
      NW,
      SW,
      [1.43, 3.62, 5.81, 8],
      [
        [0, 0.08, 0, 0.05],
        [1, 1, 1, 0.22],
        [1, 1, 0.42, 0.3],
      ],
    ),
    n = side(
      NE,
      [52.02, 116.92],
      [1.75, 4.15, 6.55, 8.95],
      [
        [0.1, 0, 0, 0.6],
        [0, 0.35, 1, 0],
        [0, 0.5, 0, 1],
      ],
    )
  if (fine) {
    sweep(
      m,
      [
        [62.68, 117.65],
        [52.01, 116.91],
        [50.83, 107.09],
      ],
      [
        [0, 0],
        [0.05, 0.01],
        [0.05, 0.06],
        [0.09, 0.08],
        [0.09, 0.15],
        [0, 0.18],
      ],
      Z + 3.62,
      LEDGE,
    )
    // plates of the offices, a meter box, the pipe beside the red house
    for (const [y, h, t] of [
      [2.32, 0.15, 'Kanzlei'],
      [1.98, 0.34, 'Praxis'],
      [1.74, 0.18, 'Notariat'],
      [1.52, 0.18, 'Verlag'],
    ] as const) {
      w.f.block(m, 8.75, y, 9.3, y + h, 0, 0.02, { mat: 'lacquer', tint: '#d7dadb' })
      letters(out, w.f, 9.02, y + h / 2, 0.44, Math.min(0.12, h * 0.6), t, '#4b5a66', 0.03)
    }
    w.f.block(m, 9.4, 1.25, 9.85, 1.7, 0, 0.2, WHITE)
    pipe(out, n.f, 0.14, TOP + 0.15, 0.05, 0.92, ZINC)
  }
  eaves(out, [NE, NW, SW, [58.02, 105.81], [62.83, 106.53]], 0.87, Z + TOP, BOARDS, fine, 0.2)
  // three box dormers with flat metal lids
  const loft = windows({ w: 1.5, h: 1.25, sashes: [0.5, 0.5], deep: 0.05, side: WHITE, sill: IRON, e: 0.07 }, fine),
    SLATE: Paint = { mat: 'roof-slate', tint: '#4a4b4d' }
  dormerBox(
    out,
    w.f,
    {
      u0: 3.35,
      u1: 6.4,
      v0: 13.05,
      v1: 14.95,
      eave: 12.94,
      tan: 1.27,
      skin: SLATE,
      lid: { mat: 'metal', tint: '#8b9494' },
      list: [loft(4.1, 13.35), loft(5.65, 13.35)],
    },
    fine,
  )
  for (const u of [0.95, 4.45])
    dormerBox(
      out,
      n.f,
      {
        u0: u,
        u1: u + 1.95,
        v0: 13.05,
        v1: 14.75,
        eave: 12.72,
        tan: 0.87,
        skin: SLATE,
        lid: { mat: 'metal', tint: '#6f7678' },
        list: [loft(u + 0.975, 13.3)],
      },
      fine,
    )
  chimney(out, 62.55, 111.75, Z + 15.4, Z + 18.7, 3.3, 1.1, Math.PI / 2 + 0.05, { mat: 'plaster', tint: '#b9b3a6' }, fine ? 7 : 0)
  chimney(out, 55.9, 113.2, Z + 15.2, Z + 17.9, 0.75, 0.75, 0.07, undefined, fine ? 1 : 0)
  return out
}

/** The red house south of it, three storeys with windows framed in yellow sandstone, slate dormers and a white lantern. */
function red(fine: boolean) {
  const RED: Paint = clinker('#87493a'),
    UPRIGHT: Paint = clinker('#7d4335', true),
    SAND: Paint = { mat: 'dressed', tint: '#c3ab7e' },
    TILE: Paint = { mat: 'roof-tile', tint: '#9c4f36' },
    A: V2 = [51.32, 107.03],
    B: V2 = [50.32, 98.11],
    Z = 57.41,
    TOP = 10,
    R0: [number, number, number] = [53.8, 97.68, 14.5],
    R1: [number, number, number] = [54.97, 108.6, 14.5],
    out = house(
      {
        ...PLANS.s42b,
        // the survey knows this roof only as a flat lid: walls up to the eaves, gables up to the ridge
        walls: PLANS.s42b.walls.filter((_, i) => i < 3).map(w => w.map((v, i) => (i % 3 === 2 ? Math.min(v, 5741 + 1000) : v))),
        roofs: [plane(R0, R1, [50.57, 107.11, 10.05], [49.57, 98.19, 10.05]), plane(R1, R0, [57.55, 97.1, 10.05], [58.45, 107, 10.05])],
      },
      {
        ...plain,
        wall: RED,
        roof: TILE,
        floors: 3,
        bay: 2.4,
        win: { w: 1.2, h: 1.6, frame: '#e6e5df', arch: 0, sashes: 2, bars: [2, 4], transom: 0, deep: 0.2 },
        eave: 0,
        wear: 1,
      },
      [[A, B]],
      fine,
    ),
    { f, L } = line(A, B, Z),
    m = out.m,
    stone = { e: 0.14, foot: 0.17, d: 0.02, p: SAND },
    base = { w: 1.24, sashes: [0.5, 0.5], deep: 0.2, side: SAND, sill: null, stone, shutter: '#cfcdc6', e: 0.055 },
    axes = [3.31, 5.31, 7.33],
    rows = [
      { v: 1.5, h: 1.97, win: windows({ ...base, h: 1.97, bars: [2, 5], shutter: undefined }, fine), down: [0, 0, 0] },
      { v: 4.65, h: 1.65, win: windows({ ...base, h: 1.65, bars: [2, 4] }, fine), down: [0.16, 0.2, 0.04] },
      { v: 7.62, h: 1.53, win: windows({ ...base, h: 1.53, bars: [2, 4] }, fine), down: [0.04, 0.04, 0.06] },
    ],
    small = (h: number, bars: [number, number]) =>
      windows(
        {
          w: 0.68,
          h,
          sashes: [1],
          bars,
          deep: 0.2,
          side: RED,
          sill: UPRIGHT,
          ledge: [0.03, 0.07, 0.04],
          lintel: UPRIGHT,
          e: 0.06,
          room: 'hall',
        },
        fine,
      ),
    cellar = gridAt(
      {
        w: 0.56,
        h: 0.38,
        cols: [
          [0, [[0, 'solid']]],
          [0, [[0, 'solid']]],
        ],
        frame: WHITE,
        fill: { mat: 'metal', tint: '#b9bbb6' },
        e: 0.05,
        deep: 0.08,
        side: RED,
        sill: RED,
      },
      fine,
    )
  skin(
    out,
    f,
    rect(0, -0.5, L, TOP),
    RED,
    [
      ...rows.flatMap(r => axes.map((u, i) => r.win(u, r.v, r.down[i]))),
      small(1.15, [1, 2])(0.88, 5.13),
      small(1, [1, 2])(0.9, 8.1),
      windows({ w: 0.98, h: 0.46, sashes: [1], deep: 0.12, side: RED, sill: ZINC, lintel: UPRIGHT, e: 0.05, room: 'hall' }, fine)(
        0.68,
        3.06,
      ),
      gridAt(
        {
          w: 1.15,
          h: 2.52,
          cols: [[0, [[0, 'wood']]]],
          frame: SAND,
          e: 0.02,
          deep: 0.36,
          side: SAND,
          sill: SAND,
          door: { mat: 'wood', tint: '#4a382b' },
          leaf: 'panels',
          hand: -1,
        },
        fine,
      )(0.02, 0.2),
      ...axes.map(u => cellar(u - 0.1, 0.38)),
    ],
    fine,
    0,
    0.45,
  )
  bump(out, f, 0, -0.5, L, TOP)
  if (fine) {
    const guard = railing(1.24, 0.32, 'zigzag', WHITE, fine, -0.12)
    for (const u of axes) {
      out.on(f, guard, u, 1.5)
      for (const r of rows) f.block(m, u - 0.76, r.v + r.h + 0.145, u + 0.76, r.v + r.h + 0.39, 0, 0.008, UPRIGHT)
      f.block(m, u - 0.18, 0.77, u + 0.54, 0.99, 0, 0.008, UPRIGHT)
    }
    // the stone portal
    f.block(m, 0, -0.4, 0.02, 2.72, 0, 0.03, SAND)
    f.block(m, 1.17, -0.4, 1.33, 2.72, 0, 0.03, SAND)
    f.block(m, 0, 2.72, 1.33, 2.9, 0, 0.04, SAND)
    f.block(m, 0, -0.4, 1.4, 0.2, 0, 0.14, SAND)
    number(out, f, 1.55, 2.86, '42')
    pipe(out, f, 0.12, TOP + 0.05, 0.05, 0.75, ZINC)
    pipe(out, f, 8.86, TOP + 0.05, 0.05, 0.75, ZINC)
    // a white lantern on an arm, on the wall of the inn next door
    const lamp = f.at(9.45, 2.25, 0.36)
    lathe(
      m,
      lamp,
      [
        [0.13, 0],
        [0.2, 0.42],
      ],
      4,
      { mat: 'lacquer', tint: '#d9d8cf' },
    )
    lathe(
      m,
      lamp,
      [
        [0.235, 0.42],
        [0.235, 0.45],
        [0.05, 0.56],
        [0, 0.56],
      ],
      4,
      WHITE,
    )
    lathe(
      m,
      lamp,
      [
        [0, -0.03],
        [0.14, -0.03],
        [0.14, 0],
      ],
      4,
      WHITE,
    )
    tube(m, [f.at(9.45, 2.24, 0.36), f.at(9.45, 2.12, 0.3), f.at(9.45, 2.12, 0)], 0.018, 6, WHITE)
  }
  eaves(out, [A, B], 0.74, Z + TOP - 0.02, BOARDS, fine, 0.1)
  const loft = windows({ w: 0.82, h: 1.12, sashes: [0.5, 0.5], bars: [1, 3], deep: 0.04, side: WHITE, sill: ZINC, e: 0.06 }, fine)
  for (const u of [3.4, 5.4, 7.42])
    dormerGable(
      out,
      f,
      {
        u0: u - 0.6,
        u1: u + 0.6,
        back: 0.2,
        v0: 10.85,
        v1: 12.35,
        top: 13.05,
        eave: 10.86,
        tan: 1.09,
        skin: { mat: 'roof-slate', tint: '#474c50' },
        tile: TILE,
        list: [loft(u, 11.13)],
      },
      fine,
    )
  for (const [x, y, w] of [
    [53.5, 105.3, 1.05],
    [54, 102.2, 1.2],
    [56.4, 102, 1.05],
  ])
    chimney(out, x, y, Z + 11.5, Z + 15.9, w, 0.75, 0.05, clinker('#6d4c40'), fine ? 2 : 0)
  return out
}

function no26(fine: boolean) {
  const BROWN: Paint = clinker('#b39c96'),
    CLAD: Paint = { mat: 'dressed', tint: '#857c70' },
    WOOD: Paint = { mat: 'paint', tint: '#3a302a' },
    A: V2 = [73.02, 118.65],
    B: V2 = [62.68, 117.65],
    Z = 57.37,
    EAVE = LEVEL - Z,
    TILE: Paint = { mat: 'roof-tile', tint: '#855841' },
    out = house(
      lowered(PLANS.s26, CORNERS, LEVEL * 100),
      {
        ...plain,
        wall: BROWN,
        roof: TILE,
        eave: 0,
        floors: 4,
        bay: 2.6,
        win: { w: 1.3, h: 1.5, frame: '#e6e5df', sashes: 2, bars: [1, 1], transom: 0, deep: 0.13 },
        wear: 1,
      },
      [[A, B]],
      fine,
    ),
    annexe = house(PLANS.s26b, { ...plain, wall: BROWN, floors: 1 }, [], fine),
    { f, L } = line(A, B, Z),
    m = out.m,
    three = windows({ w: 2.4, h: 1.5, sashes: [0.3, 0.4, 0.3], deep: 0.05, side: BROWN, sill: ZINC, shutter: '#8f8a83', e: 0.08 }, fine),
    french = windows({ w: 1.05, h: 1.95, sashes: [0.5, 0.5], deep: 0.05, side: BROWN, sill: ZINC, shutter: '#8f8a83', e: 0.07 }, fine),
    rail = railing(1.12, 0.92, 'bars', { mat: 'metal', tint: '#c9cbca' }, fine, 0),
    down = [
      [0, 0, 0.4],
      [0, 0.3, 0],
      [0.35, 0, 0],
    ],
    big = (w: number, goods: Grid['goods'], seed: number): Grid => ({
      w,
      h: 2.55,
      cols: [
        [
          0,
          [
            [1.85, 'show'],
            [0, 'glass'],
          ],
        ],
        [
          0,
          [
            [1.85, 'show'],
            [0, 'glass'],
          ],
        ],
      ],
      frame: WOOD,
      e: 0.08,
      deep: 0.18,
      side: CLAD,
      sill: CLAD,
      goods,
      stage: 1.5,
      behind: [{ cafe: 0.42 }, { cafe: 0.42 }],
      seed,
    })
  out.put(annexe, [0, 0, 0])
  skin(
    out,
    f,
    rect(0, 3.95, L, EAVE),
    BROWN,
    [4.45, 7.28, 10.12].flatMap((v, k) => [
      three(3.35, v, down[k][0]),
      french(6.8, v - 0.36, down[k][1]),
      french(9.45, v - 0.36, down[k][2]),
    ]),
    fine,
    0,
    0.5,
  )
  if (fine) for (const v of [4.45, 7.28, 10.12]) for (const u of [6.8, 9.45]) out.on(f, rail, u, v - 0.34, 0.01)
  skin(
    out,
    f,
    rect(0, -0.4, L, 3.95),
    CLAD,
    [gridAt(big(3.3, 'pots', 31), fine)(0.55, 0.62), gap(4.35, -0.1, 5.85, 3.17), gridAt(big(3.6, 'none', 32), fine)(6.3, 0.62)],
    fine,
    0.05,
    0.5,
  )
  f.block(m, 0, 3.9, L, 4.02, 0, 0.12, DARK)
  bump(out, f, 0, -0.4, L, EAVE)
  if (fine) {
    const g = recess(out, f, 4.35, -0.1, 5.85, 3.17, 0.95, CLAD, GREY)
    out.on(
      g,
      grid(
        {
          w: 1.5,
          h: 3.27,
          cols: [
            [0.3, [[0, 'glass']]],
            [
              0,
              [
                [2.35, 'wood'],
                [0, 'glass'],
              ],
            ],
            [0.3, [[0, 'glass']]],
          ],
          frame: WOOD,
          door: { mat: 'wood', tint: '#5a3f2c' },
          leaf: 'panels',
          deep: 0,
          side: CLAD,
          seed: 6,
        },
        fine,
      ),
      0,
      0,
      0.06,
    )
    number(out, f, 6.05, 2.1, '26', 0.07)
    letters(out, f, 7.6, 3.56, 2.6, 0.36, 'Goldene Gabel', '#d9c79a', 0.07)
    // two blinds rolled up in their cases, a strip of cloth showing
    for (const [a, b] of [
      [0.4, 4.0],
      [6.2, 10.05],
    ]) {
      f.block(m, a, 4.02, b, 4.2, 0, 0.2, { mat: 'metal', tint: '#b9b5ac' })
      f.block(m, a + 0.05, 3.86, b - 0.05, 4.03, 0.12, 0.17, { mat: 'plain', tint: '#7a2f2c' })
    }
    pipe(out, f, 10.2, EAVE - 0.2, 0.05, 0.95, IRON)
  } else f.panel(m, 4.35, 0, 5.85, 3.2, 0.06, { mat: 'plain', tint: '#3a332d' })
  overhang(out, CORNERS, LEVEL - 0.18, 0.9, 0, SOFFIT, fine, RIM, IRON)
  // the lowest rows of tiles lie flatter and carry the rain over the boards
  sweep(
    out.m,
    [CORNERS[1], CORNERS[2]],
    [
      [0.96, -0.12],
      [-0.5, 0.5],
    ],
    LEVEL,
    TILE,
    false,
    false,
  )
  // three small dormers, their places from the surface model
  for (const [u, w] of [
    [1.95, 2],
    [5.5, 1.8],
    [8.55, 1.4],
  ]) {
    const sash = windows({ w: w - 0.36, h: 0.95, sashes: w > 1.5 ? [0.5, 0.5] : [1], deep: 0.05, side: WHITE, sill: ZINC, e: 0.07 }, fine)
    dormerBox(
      out,
      f,
      {
        u0: u - w / 2,
        u1: u + w / 2,
        v0: 12.62,
        v1: 13.8,
        eave: EAVE,
        tan: TAN,
        skin: WHITE,
        cheek: HUNG,
        lid: RIM,
        list: [sash(u, 12.76)],
      },
      fine,
    )
  }
  chimney(out, 73.45, 111.6, Z + 15.5, Z + 18.6, 3.2, 0.7, Math.PI / 2, clinker('#5f4a42'), fine ? 7 : 0)
  return out
}

function no25(fine: boolean) {
  const BROWN: Paint = clinker('#99827b'),
    BASE: Paint = { mat: 'concrete', tint: '#54565a' },
    A: V2 = [80.68, 118.93],
    B: V2 = [73.02, 118.65],
    Z = 57.33,
    EAVE = LEVEL - Z,
    TILE: Paint = { mat: 'roof-tile', tint: '#9e5035' },
    out = house(
      lowered(PLANS.s25, CORNERS, LEVEL * 100),
      {
        ...plain,
        wall: BROWN,
        roof: TILE,
        eave: 0,
        floors: 4,
        bay: 2.57,
        win: { w: 1.2, h: 1.4, frame: '#e6e5df', sashes: 1, bars: [1, 1], transom: 0, deep: 0.14 },
        wear: 0.9,
      },
      [[A, B]],
      fine,
    ),
    { f, L } = line(A, B, Z),
    m = out.m,
    win = windows({ w: 1.18, h: 1.4, sashes: [1], deep: 0.06, side: BROWN, sill: ZINC, shutter: '#a09b93', e: 0.08 }, fine),
    axes = [1.72, 3.3, 5.3, 6.78],
    down = [
      [0, 0, 0.3, 0],
      [0.5, 0, 0, 0],
      [0, 0.25, 0, 0.7],
    ],
    show = (w: number, h: number, seed: number, sheets: Behind['sheets']): Grid => ({
      w,
      h,
      cols: [[0, [[0, 'show']]]],
      frame: WHITE,
      e: 0.06,
      deep: 0.1,
      side: PLASTER,
      sill: ZINC,
      goods: 'books',
      stage: 1.1,
      behind: [{ sheets }],
      seed,
    })
  skin(
    out,
    f,
    rect(0, 3.95, L, EAVE),
    BROWN,
    [4.6, 7.4, 10.28].flatMap((v, k) => axes.map((u, i) => win(u, v, down[k][i]))),
    fine,
    0,
    0.5,
  )
  skin(
    out,
    f,
    rect(0, -0.4, L, 3.95),
    PLASTER,
    [
      gap(0.85, -0.05, 2.15, 3.2),
      gridAt(show(1.42, 2.4, 41, [1, 2, 0.1, 0.5]), fine)(2.8, 1.02),
      gridAt(
        {
          w: 1.02,
          h: 3.25,
          cols: [
            [
              0,
              [
                [2.35, 'leaf'],
                [0, 'glass'],
              ],
            ],
          ],
          frame: WHITE,
          deep: 0.35,
          side: PLASTER,
          seed: 42,
          hand: -1,
        },
        fine,
      )(4.92, 0.15),
      gridAt(show(1.45, 2.4, 43, [2, 4, 0.5, 0.97]), fine)(6.1, 1.02),
    ],
    fine,
    0.03,
    0.45,
  )
  f.block(m, 0, 3.92, L, 4.05, 0, 0.14, { mat: 'metal', tint: '#6b6f71' })
  bump(out, f, 0, -0.4, L, EAVE)
  if (fine) {
    const g = recess(out, f, 0.85, -0.05, 2.15, 3.2, 1.6, PLASTER, GREY)
    out.on(
      g,
      grid(
        {
          w: 1.3,
          h: 3.25,
          cols: [
            [
              0,
              [
                [2.3, 'leaf'],
                [0, 'glass'],
              ],
            ],
          ],
          frame: { mat: 'paint', tint: '#6d5b49' },
          deep: 0,
          side: PLASTER,
          room: 'hall',
          seed: 7,
        },
        fine,
      ),
      0,
      0,
      0.06,
    )
    // the dark plinth between the openings
    for (const [a, b] of [
      [0, 0.85],
      [2.15, 4.92],
      [5.94, L],
    ])
      f.block(m, a, -0.4, b, 0.92, 0, 0.05, BASE)
    // blue panels over the windows, a box on an arm, the number
    for (const [u, w] of [
      [3.51, 1.4],
      [6.82, 1.43],
    ]) {
      f.block(m, u - w / 2, 3.44, u + w / 2, 3.78, 0.02, 0.05, { mat: 'lacquer', tint: '#2f5b9c' })
      letters(out, f, u, 3.61, w * 0.8, 0.22, 'Fernweh Reisen', '#eef0f2', 0.06)
    }
    box(m, [...f.at(1.5, 3.3, 0.5)], 0.14, 0.95, 0.52, Math.atan2(f.t[1], f.t[0]), { mat: 'glow', tint: '#8e9296' }, true)
    for (const s of [-1, 1])
      out.signs.push({
        text: 'Fernweh',
        at: f.at(1.5 + s * 0.08, 3.56, 0.5),
        bearing: 357.9 + s * 90 + 180,
        w: 0.8,
        h: 0.3,
        kind: 'letters',
        fg: '#28508a',
      })
    number(out, f, 2.45, 2.35, '25', 0.05)
    pipe(out, f, 7.5, EAVE - 0.2, 0.05, 0.95, { mat: 'paint', tint: '#6d7274' })
  } else f.panel(m, 0.85, 0, 2.15, 3.2, 0.05, { mat: 'plain', tint: '#8d8b86' })
  sweep(
    m,
    [A, B],
    [
      [0.96, -0.12],
      [-0.5, 0.5],
    ],
    LEVEL,
    TILE,
    false,
    false,
  )
  // the wide dormer: a row of white windows under a lid of tiles that runs up to the roof
  {
    const [u0, u1, D, S] = [0.8, 6.6, -0.25, 0.5],
      top = 14.02 // of the tiles at their front edge
    out.on(
      f,
      grid(
        {
          w: u1 - u0,
          h: top - 12.5,
          cols: [0, 1, 2, 3].flatMap((i): Grid['cols'] => [
            [i ? 0.3 : 0.16, [[0, 'solid']]],
            [
              0,
              [
                [0.2, 'solid'],
                [0, 'glass'],
              ],
            ],
            ...(i === 3 ? [[0.16, [[0, 'solid']]] as Grid['cols'][number]] : []),
          ]),
          frame: WHITE,
          fill: WHITE,
          e: 0.06,
          deep: 0.02,
          side: WHITE,
          room: 'home',
          seed: 25,
        },
        fine,
      ),
      u0,
      12.45,
      D,
    )
    const end = (u: number) => [f.at(u, 12.4, D), f.at(u, top + 0.05, D), f.at(u, 15.9, -3.9)]
    m.face(end(u0), HUNG)
    m.face(end(u1).reverse(), HUNG)
    sheet(
      out,
      [f.at(u0 - 0.25, top, 0.1), f.at(u1 + 0.25, top, 0.1), f.at(u1 + 0.25, top + 4 * S, -3.9), f.at(u0 - 0.25, top + 4 * S, -3.9)],
      0.13,
      TILE,
      RIM,
    )
    f.block(m, u0 - 0.25, top - 0.17, u1 + 0.25, top - 0.02, 0.09, 0.2, RIM)
  }
  return out
}

export default landmark({
  title: 'Schlossplatz 42, Frauenstraße 26 and 25',
  sources: [
    'Geobasis NRW, building models, terrain and aerial picture (dl-de/zero-2-0)',
    'https://kartaview.org/details/4007709/190',
    'https://kartaview.org/details/4007709/191',
    'https://www.mapillary.com/app/?pKey=771863885779287',
  ],
  at: [66, 113],
  bearing: 180, // the program works in the block's own axes
  z: 57,
  build({ fine }) {
    const out = new Part()
    for (const part of [corner(fine), red(fine), no26(fine), no25(fine)]) out.put(part, [-66, -113, -57])
    return bond(out)
  },
})
