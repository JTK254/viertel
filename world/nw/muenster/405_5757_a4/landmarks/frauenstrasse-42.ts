// Frauenstraße 42 at the corner of Jüdefelderstraße, of the fifties: a closed wall of brick with balconies beside it under a deep eaves, then
// a grid of pale posts with white windows over aprons of upright bricks, all of it above a long shop front under a shallow canopy.
//
// MEASURED: outline and roof from the survey; the edge of the roof, the flat strip behind the attic, roof windows and chimney from the
// aerial picture and the surface model; the grid, the shop front, the canopy and the attic from four street photos of February 2026 whose
// cameras were solved together with the corners of nos. 9, 11 and 41 (they fit to 1 pixel, about 0.1 m; the attic then ends where the laser
// has it, 14.45 m up); the balconies from those of 2024.
// ASSUMED: the wall on Jüdefelderstraße and the back, the rooms, what stands in the shop. The advertisements on the yellow panels and on the
// clock are left out, the name on the glass is invented.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, tube } from '../../../../../kit/shapes.ts'
import type { BuildingEdit } from '../../../../../kit/types.ts'
import {
  bond,
  bump,
  chimney,
  clinker,
  foot,
  gap,
  grid,
  gridAt,
  house,
  letters,
  line,
  number,
  overhang,
  pipe,
  recess,
  rect,
  roofWindow,
  skin,
  WHITE,
  windows,
  ZINC,
} from './fronts.ts'
import { PLANS } from './plans.ts'

const A: V2 = [226.08, 141.64],
  B: V2 = [246.52, 150.54],
  Z = 55.6,
  EAVE = 14.44,
  OVER = 1.05, // how far the roof comes out over wall and balconies
  U = 7, // here the grid begins
  BAY = 1.51,
  BRICK = clinker('#a3705f'),
  UPRIGHT = clinker('#935b4a', true),
  POST: Paint = { mat: 'concrete', tint: '#c2bfb3' },
  BAND: Paint = { mat: 'concrete', tint: '#b4b1a6' },
  LIME: Paint = { mat: 'plaster', tint: '#dcdbd4' },
  SHEET: Paint = { mat: 'paint', tint: '#d3cfc0' }, // painted sheet metal round the canopy
  ALU: Paint = { mat: 'paint', tint: '#d9dcda' },
  AMBER: Paint = { mat: 'paint', tint: '#cf9a45' }

const plain: BuildingEdit = {
  style: 'town-brick',
  surround: 'none',
  course: 'none',
  base: null,
  dormers: 'none',
  chimneys: 0,
  skylights: 0,
  gutter: null,
}

function no42(fine: boolean) {
  const { f, L } = line(A, B, Z),
    cm = (...l: V3[]) => [l.flatMap(p => p.map(c => Math.round(c * 100)))],
    out = house(
      {
        ...PLANS.n42,
        roofs: [
          cm(
            f.at(0, EAVE - OVER, OVER),
            f.at(U, EAVE - OVER, OVER),
            f.at(U, EAVE + 0.9, -0.9),
            f.at(L, EAVE + 0.9, -0.9),
            [245.27, 155.77, 75.32],
            [224, 146.51, 75.32],
          ),
          PLANS.n42.roofs[1],
        ],
      },
      {
        ...plain,
        wall: BRICK,
        roof: { mat: 'roof-tile', tint: '#a65f42' },
        floors: 4,
        bay: 2.7,
        win: { frame: '#e6e5df', w: 1.2, h: 1.45, sashes: 1, transom: 0, bars: [1, 1], deep: 0.12 },
        eave: 0,
        verge: 0.1,
        wear: 1,
      },
      [[A, B]],
      fine,
    ),
    m = out.m

  // ---- the corner: brick without a window, then a white wall behind balconies
  skin(out, f, rect(0, -0.5, 4.7, EAVE), BRICK, [], fine, 0, 0.6)
  const floors = [5, 7.8, 10.6],
    loggia = (seed: number) =>
      gridAt(
        {
          w: 2,
          h: 2.2,
          cols: [
            [0.8, [[0, 'leaf']]],
            [0.6, [[0, 'glass']]],
            [0, [[0, 'glass']]],
          ],
          frame: WHITE,
          e: 0.07,
          deep: 0.08,
          side: LIME,
          room: 'home',
          seed,
        },
        fine,
      ),
    low = gridAt(
      {
        w: 1.86,
        h: 1.05,
        cols: [
          [0, [[0, 'glass']]],
          [0, [[0, 'glass']]],
        ],
        frame: WHITE,
        e: 0.07,
        deep: 0.08,
        side: LIME,
        sill: WHITE,
        room: 'dark',
        seed: 42,
      },
      fine,
    )
  skin(out, f, rect(4.7, -0.5, U, EAVE), LIME, [low(4.78, 3.08), ...floors.map((v, i) => loggia(420 + i)(4.85, v + 0.04))], fine, 0, 0.3)
  f.block(m, 4.76, 0.95, 6.62, 2.98, 0, 0.03, { mat: 'paint', tint: '#c9a93a' })
  f.block(m, 4.72, 2.98, 6.66, 3.04, 0, 0.06, WHITE)
  // the wall that screens the balconies from the grid; towards the church it is painted amber
  f.block(m, U - 0.14, 4.87, U, EAVE - OVER + 0.1, 0, 0.98, LIME)
  m.face(
    [f.at(U + 0.012, 4.9, 0.98), f.at(U + 0.012, 4.9, 0.02), f.at(U + 0.012, EAVE - OVER, 0.02), f.at(U + 0.012, EAVE - OVER, 0.98)],
    AMBER,
  )
  f.block(m, U - 0.3, -0.5, U, 4.87, -0.1, 0.02, BAND)
  floors.forEach((v, i) => {
    f.block(m, 4.7, v - 0.17, U - 0.14, v, 0, 0.98, POST)
    // plain to the side, boards along the front
    f.block(m, 4.7, v - 0.17, 4.75, v + 0.94, 0, 1, { mat: 'paint', tint: '#e2e2dc' })
    if (!fine) return f.block(m, 4.75, v - 0.17, U, v + 0.94, 0.96, 1.02, { mat: 'paint', tint: '#cfd0c9' })
    for (let k = 0; k < 6; k++)
      f.block(m, 4.75, v - 0.17 + k * 0.186, U, v - 0.17 + k * 0.186 + 0.168, 0.975, 1.02, {
        mat: 'paint',
        tint: '#d9dad3',
        k: 0.96 + ((k * 7) % 5) * 0.015,
      })
    f.panel(m, 4.75, v - 0.17, U, v + 0.94, 0.965, { mat: 'plain', tint: '#5d5e5a' })
    m.face([f.at(U - 0.14, v, 0.96), f.at(4.75, v, 0.96), f.at(4.75, v + 0.94, 0.96), f.at(U - 0.14, v + 0.94, 0.96)], {
      mat: 'paint',
      tint: '#cfd0c9',
    })
    for (const [u, w] of [
      [5.6 + i * 0.12, 0.55],
      [6.45, 0.5],
    ])
      f.block(m, u - w / 2, v + 0.86, u + w / 2, v + 1.03, 1.02, 1.2, { mat: 'paint', tint: '#3b3a37' })
  })
  bump(out, f, 0, -0.5, U, EAVE)
  overhang(
    out,
    [A, [f.at(U, 0)[0], f.at(U, 0)[1]]],
    Z + EAVE,
    OVER,
    1,
    { mat: 'paint', tint: '#d6d5cd' },
    fine,
    { mat: 'paint', tint: '#6a6c6b' },
    ZINC,
  )
  // the roof above the balconies ends beside the attic
  m.face(
    [
      f.at(U, EAVE - OVER - 0.07, 0),
      f.at(U, EAVE - OVER - 0.07, OVER),
      f.at(U, EAVE - OVER + 0.13, OVER),
      f.at(U, EAVE + 0.13, 0),
    ].reverse(),
    LIME,
  )

  // ---- the grid: ten bays, three storeys
  const posts = Array.from({ length: 11 }, (_, k) => L - 0.09 - k * BAY),
    look = {
      w: BAY - 0.22,
      h: 1.58,
      sashes: [1],
      deep: 0.03,
      side: WHITE,
      sill: WHITE,
      ledge: [0.05, 0.05, 0] as [number, number, number],
      e: 0.115,
    },
    kinds = [7, 8, 9].map(seed => windows({ ...look, seed, room: seed === 8 ? 'office' : 'home' }, fine))
  for (const [k, v] of [4.97, 7.77, 10.57].entries()) {
    skin(
      out,
      f,
      rect(U, v, L, v + 2.8),
      UPRIGHT,
      posts.slice(0, 10).map((u, i) => kinds[(i * 5 + k * 2 + ((i * i) % 3)) % 3](u - BAY / 2, v + 0.93)),
      fine,
      -0.05,
      0,
    )
    f.block(m, U, v + 2.53, L, v + 2.8, -0.1, 0.02, POST)
    if (fine) out.stain('sill', f, U, v + 0.06, L, v + 0.88, 0.3, -0.04)
  }
  for (const u of posts) f.block(m, Math.max(U, u - 0.105), 4.97, Math.min(L, u + 0.105), 13.24, -0.1, 0.035, POST)
  f.block(m, U, 4.2, L, 4.97, -0.1, 0.03, BAND)
  // the attic hangs a hand before the wall, with a dark gap beneath it and a row of small holes in it
  f.panel(m, U, 13.2, L, 13.44, -0.04, { mat: 'plain', tint: '#4a463d' })
  f.block(m, U, 13.42, L, 14.4, -0.12, 0.09, POST)
  f.block(m, U, 14.4, L, EAVE + 0.03, -0.16, 0.12, ZINC)
  if (fine)
    for (let u = U + 0.3; u < L - 0.2; u += 0.41) f.panel(m, u - 0.06, 13.84, u + 0.06, 14.02, 0.094, { mat: 'plain', tint: '#57534a' })
  // behind the attic a flat strip, then the tiles begin with a step
  m.face([f.at(U, EAVE - 0.1, 0), f.at(L, EAVE - 0.1, 0), f.at(L, EAVE - 0.1, -0.95), f.at(U, EAVE - 0.1, -0.95)], {
    mat: 'roof-flat',
    tint: '#8d897f',
  })
  m.face([f.at(U, EAVE - 0.1, -0.92), f.at(L, EAVE - 0.1, -0.92), f.at(L, EAVE + 1.05, -0.92), f.at(U, EAVE + 1.05, -0.92)], ZINC)
  bump(out, f, U, -0.5, 18.3, EAVE)
  bump(out, f, 20.2, -0.5, L, EAVE)
  bump(out, f, 18.3, 3.75, 20.2, EAVE)

  // ---- the shop front, flush with the wall: a door, three wide panes with rails across them, the way in, one more pane
  const dark: Paint = { mat: 'paint', tint: '#8d918f' },
    pane = (w: number, seed: number, rails: readonly number[], goods: 'plants' | 'books' | 'none' = 'none') =>
      gridAt(
        {
          w,
          h: 2.62,
          cols: [[0, [...rails.map(h => [h, 'show'] as const), [0, 'show'] as const]]],
          frame: ALU,
          e: 0.05,
          deep: 0.05,
          side: ALU,
          sill: ALU,
          ledge: [0.06, 0.05, 0.02],
          goods,
          behind: [{ cloth: '#b4ccbe' }],
          stage: 1.6,
          wall: '#4a4640',
          seed,
        },
        fine,
      ),
    LOWER = [0.67, 0.95],
    MANY = [0.67, 0.38, 0.57, 0.37]
  skin(
    out,
    f,
    rect(U, -0.5, L, 4.2),
    BAND,
    [
      gridAt(
        {
          w: 1.12,
          h: 3.05,
          cols: [
            [
              0,
              [
                [2.35, 'leaf'],
                [0, 'glass'],
              ],
            ],
          ],
          frame: dark,
          e: 0.07,
          deep: 0.08,
          side: dark,
          sill: BAND,
          room: 'shop',
          hand: 1,
          seed: 420,
        },
        fine,
      )(7.03, 0.56),
      pane(2.88, 421, LOWER)(8.45, 1),
      pane(2.93, 422, MANY)(11.63, 1),
      pane(2.93, 423, MANY)(14.82, 1),
      gap(18.3, 0.2, 20.2, 3.75),
      pane(1.7, 424, MANY)(20.42, 1),
    ],
    fine,
    0,
    0,
  )
  // white posts between the panes, a pale strip above the glass
  for (const [a, b] of [
    [8.15, 8.43],
    [11.35, 11.61],
    [14.57, 14.8],
    [17.77, 17.95],
    [20.2, 20.4],
  ])
    f.block(m, a, 0.5, b, 3.64, -0.02, 0.05, ALU)
  f.block(m, U, 0.4, 18.3, 0.62, 0, 0.05, { mat: 'concrete', tint: '#a19d92' })
  const g = recess(out, f, 18.3, 0.2, 20.2, 3.75, 1.3, BAND, { mat: 'paving', tint: '#85827b' }, { mat: 'paint', tint: '#6b6d69' })
  out.on(
    g,
    grid(
      {
        w: 1.9,
        h: 3.3,
        cols: [
          [
            0.55,
            [
              [2.5, 'glass'],
              [0, 'glass'],
            ],
          ],
          [
            0,
            [
              [2.5, 'leaf'],
              [0, 'glass'],
            ],
          ],
        ],
        frame: { mat: 'paint', tint: '#6d7173' },
        deep: 0,
        side: dark,
        room: 'shop',
        hand: -1,
        seed: 425,
      },
      fine,
    ),
    0,
    0.25,
    0.06,
  )
  bump(out, g, 0, 0, 1.9, 3.6)
  // the canopy: a shallow box of painted sheet metal, dark beneath
  f.block(m, U - 0.1, 3.84, L, 4.2, 0, 0.52, SHEET)
  f.block(m, U - 0.12, 4.2, L + 0.01, 4.245, 0, 0.55, { mat: 'metal', tint: '#b9bab2' })
  f.block(m, U - 0.11, 3.8, L + 0.01, 3.87, 0.46, 0.54, { mat: 'paint', tint: '#a9a698' })
  m.face([f.at(U - 0.1, 3.835, 0), f.at(L, 3.835, 0), f.at(L, 3.835, 0.5), f.at(U - 0.1, 3.835, 0.5)], { mat: 'paint', tint: '#75776f' })
  chimney(out, 228.95, 147.05, Z + 17.6, Z + 20.4, 0.75, 1.05, 0.41, { mat: 'plaster', tint: '#a9a69d' }, fine ? 2 : 0)
  if (!fine) return out

  // triangles of white steel that once held signs
  for (const u of [14.85, 17.2, 18.55, 19.85])
    for (const [a, b] of [
      [f.at(u, 4.86, 0.03), f.at(u, 4.55, 0.46)],
      [f.at(u, 4.5, 0.03), f.at(u, 4.53, 0.46)],
      [f.at(u, 4.88, 0.05), f.at(u, 4.48, 0.05)],
    ])
      tube(m, [a, b], 0.016, 5, { mat: 'paint', tint: '#c9c8c0' })
  out.stain('ledge', f, U, 4.26, L, 4.95, 0.35, 0.045)
  out.stain('ledge', f, U, 13.5, L, 14.38, 0.4, 0.105)
  // the clock at the foot of the amber wall looks towards the church
  const c = new Face(f.at(U + 0.012, 5.42, 0.5), f.t, [-f.n[0], -f.n[1], 0]),
    INK: Paint = { mat: 'plain', tint: '#23242a' },
    hand = (turn: number, l: number, w: number, d: number) => {
      const [x, y] = [Math.sin(turn), Math.cos(turn)]
      m.face(
        [
          c.at(-y * w - x * 0.07, x * w - y * 0.07, d),
          c.at(y * w - x * 0.07, -x * w - y * 0.07, d),
          c.at(x * l + y * w * 0.7, y * l - x * w * 0.7, d),
          c.at(x * l - y * w * 0.7, y * l + x * w * 0.7, d),
        ],
        INK,
      )
    }
  c.block(m, -0.45, -0.45, 0.45, 0.45, 0, 0.09, { mat: 'paint', tint: '#e9e8e1' })
  for (let i = 0; i < 12; i++) {
    const t = (i * Math.PI) / 6,
      [x, y] = [Math.sin(t), Math.cos(t)],
      w = i % 3 ? 0.012 : 0.02,
      r = i % 3 ? 0.31 : 0.28
    m.face(
      [
        c.at(x * r - y * w, y * r + x * w, 0.094),
        c.at(x * r + y * w, y * r - x * w, 0.094),
        c.at(x * 0.39 + y * w, y * 0.39 - x * w, 0.094),
        c.at(x * 0.39 - y * w, y * 0.39 + x * w, 0.094),
      ].reverse(),
      INK,
    )
  }
  hand(-0.87, 0.23, 0.02, 0.098)
  hand(0.94, 0.34, 0.014, 0.102)
  for (const [u, s, w, h] of [
    [2.34, 2.7, 1.1, 1.15],
    [5.6, 2.7, 0.75, 1],
    [9.55, 2.7, 1.05, 1.1],
    [12.4, 2.85, 0.55, 0.7],
    [15.9, 2.7, 1.05, 1.1],
    [18.3, 2.7, 1.05, 1.1],
  ])
    roofWindow(out, f, u, s, EAVE, 1, w, h)
  number(out, f, U - 0.45, 2.4, '42')
  pipe(out, f, 4.52, EAVE - OVER - 0.05, 0.75, OVER + 0.05, { mat: 'paint', tint: '#b9bab4' })
  foot(out, f, U, 0.6)
  return out
}

export default landmark({
  title: 'Frauenstraße 42',
  sources: [
    'Geobasis NRW, building models, surface model and aerial picture (dl-de/zero-2-0)',
    'https://www.mapillary.com/app/?pKey=1478215313874018', // the ride of 27 February 2026
    'https://www.mapillary.com/app/?pKey=1189450005826234', // 25 June 2024
    'https://www.mapillary.com/app/?pKey=1302814541496611', // the ride of 29 August 2025, on to its 69th picture
  ],
  at: [236, 146],
  bearing: 180, // the program works in the block's own axes
  z: 57,
  build({ fine }) {
    const out = new Part()
    out.put(no42(fine), [-236, -146, -57])
    return bond(out)
  },
})
