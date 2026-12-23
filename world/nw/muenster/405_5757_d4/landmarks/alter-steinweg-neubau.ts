// Alter Steinweg 3 and Alter Fischmarkt 27: two houses the official survey does not have.
//
// Alter Fischmarkt 27 is an old neighbour. Its brick gable is on a photo of the house next door, its roof is in the
// surface model of 2024 and in the aerial picture.
// Alter Steinweg 3 was a building site when the aerial picture was taken. ITS FRONTS ARE ASSUMED: no photo and no public
// drawing was found. Outline: OpenStreetMap and the walls of the neighbours. Ridges, valleys and the round opening in the
// court: read from the aerial picture, where the tiles were already on. Heights: from the old house in the surface model
// and the eaves next door.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import type { BuildingEdit, FacadeRow } from '../../../../../kit/types.ts'
import { gabled, houses, type House, type Mass } from './alter-steinweg-haus.ts'
import { court, fischmarktFront, steinwegFronts } from './alter-steinweg-teile.ts'

const TILE: Paint = { mat: 'roof-tile', tint: '#a35c3f' },
  SAND: Paint = { mat: 'dressed', tint: '#c9b78f' },
  FRAME: Paint = { mat: 'stone', tint: '#cbbb98' }

// Alter Steinweg 3 stands in a grid of its own: w runs west along the street from the corner of No 5, l runs into the block
const O: V2 = [81.8, 66.2],
  T: V2 = [0.5741, 0.8188],
  P = (w: number, l: number): V2 => [O[0] - T[1] * w + T[0] * l, O[1] + T[0] * w + T[1] * l],
  /** On the street front, which is not quite square to the grid. */ F = (w: number, d = 0) => P(w, d - 0.1125 * w),
  WEST: V2 = [66.88, 74.34],
  K1: V2 = [92.68, 81.72],
  K2: V2 = [84.7, 89.3],
  B: V2 = [79.4, 82.5],
  RIDGE = 78.3,
  MAIN = gabled(P(7.1, 0), P(7.1, 10), RIDGE)

const small = { sashes: 1, transom: 0, bars: [1, 1] as [number, number] },
  row = (z: number, at: number[], w = 1.05, h = 1.85): FacadeRow => ({ z, at, w, h }),
  NEW: BuildingEdit = {
    style: 'town-brick',
    wall: { mat: 'brick', tint: '#775a4e' },
    trim: FRAME,
    base: null,
    roof: TILE,
    lift: 0.1,
    surround: 'frame',
    eave: 0.12,
    verge: 0.06,
    gutter: '#6f6d68',
    dormers: 'none',
    skylights: 0,
    chimneys: 0,
    door: 'none',
    doorPaint: { mat: 'wood', tint: '#5a4636' },
    win: { w: 1.05, h: 1.85, sill: 0.75, sashes: 1, transom: 0, bars: [1, 1], frame: '#4a4742', fw: 0.06, deep: 0.2, room: 'home' },
  },
  shop = { ...small, room: 'shop' as const, frame: '#3a3835', deep: 0.3 },
  blind = { rows: [] as FacadeRow[] },
  at = (p: V2, q: V2) => `${((p[0] + q[0]) / 2).toFixed(2)},${((p[1] + q[1]) / 2).toFixed(2)}`

// Alter Fischmarkt 27
const A: V2 = [59.42, 100.98],
  D: V2 = [65.74, 107.2],
  af27: House = {
    id: 'alter-fischmarkt-27',
    // the roof runs on into the slope of the new house, as in the aerial picture
    foot: [A, B, [81.96, 80.13], [86, 87.4], K2, D],
    roof: gabled([62.26, 103.78], [81.79, 85.56], 77.9, 1.1),
    z: 59.4,
    ground: 60.32,
    nr: '27',
    edit: {
      style: 'town-brick',
      wall: { mat: 'brick', tint: '#704c44' },
      trim: { mat: 'stone', tint: '#c3ab7a' },
      base: null,
      roof: TILE,
      lift: 0.1,
      ground: 4.55,
      storey: 3.4,
      surround: 'frame',
      eave: 0.2,
      gutter: '#5d5a56',
      dormers: 'none',
      skylights: 0.15,
      chimneys: 0,
      door: 'none',
      doorPaint: { mat: 'wood', tint: '#4a3a2e' },
      win: { w: 1.05, h: 1.5, sashes: 2, transom: 0, bars: [2, 5], frame: '#4a3a2e', fw: 0.05, deep: 0.16, room: 'office' },
      sides: {
        [at(D, A)]: {
          base: { mat: 'dressed', tint: '#c2ab7c' },
          baseH: 4.5,
          rows: [
            { z: 4.72, at: [1.35, 7.55], w: 1.5, h: 2.6, sashes: 2, bars: [2, 6] },
            { z: 4.72, at: [4.45], w: 2.95, h: 2.6, sashes: 4, bars: [2, 6] },
            { z: 8.35, at: [1.3, 3.4, 5.45, 7.55], w: 1.05, h: 2 },
            { z: 11.35, at: [2.45, 4.45, 6.45], w: 1, h: 1.75 },
            { z: 14.35, at: [4.75], w: 0.75, h: 1.2, bars: [1, 4] },
            { z: 0.35, at: [1.75], w: 1.9, h: 2.3, ...shop },
            { z: 0.35, at: [7.1], w: 1.9, h: 2.3, ...shop },
          ],
          doors: [{ at: 4.45, kind: 'glass', w: 2, h: 2.65 }],
        },
        [at(K2, D)]: blind,
        [at([81.96, 80.13], [86, 87.4])]: blind,
        [at([86, 87.4], K2)]: blind,
      },
    },
  }

// Alter Steinweg 3: the wide gable with its long wing to Kirchherrngasse, the narrow gable, the link to No 5
const wide: House = {
    id: 'alter-steinweg-3',
    foot: [F(11.4), F(2.8), P(2.8, 4.6), P(11.4, 4.6)],
    roof: MAIN,
    z: 59.4,
    ground: 61.12,
    nr: '3',
    edit: {
      ...NEW,
      sides: {
        [at(F(11.4), F(2.8))]: {
          base: SAND,
          baseH: 4,
          rows: [
            { z: 0.45, at: [1.62, 7.03], w: 2.2, h: 2.85, ...shop },
            row(4.95, [1.35, 3.33, 5.32, 7.3]),
            row(7.85, [1.35, 3.33, 5.32, 7.3]),
            row(10.75, [1.35, 3.33, 5.32, 7.3], 1.05, 1.65),
            row(13.55, [3.33, 5.32], 0.95, 1.4),
          ],
          doors: [{ at: 4.32, kind: 'glass', w: 2.2, h: 3.25 }],
        },
        [at(P(2.8, 4.6), P(11.4, 4.6))]: { rows: [row(7.85, [7.4], 1), row(10.75, [7.4], 1)] },
        [at(F(2.8), P(2.8, 4.6))]: blind,
      },
    },
  },
  wing: House = {
    id: 'alter-steinweg-3-wing',
    foot: [P(0, 4.6), K1, K2, B, P(9.1, 12.1), P(9.1, 4.6)],
    roof: MAIN,
    z: 57.4,
    ground: 58.2,
    edit: {
      ...NEW,
      skylights: 0.25,
      sides: {
        [at(K1, K2)]: {
          base: SAND,
          baseH: 3.6,
          // beyond 3.75 m the low yard buildings of Alter Fischmarkt 26 stand in front, up to 8 m
          rows: [
            row(4.85, [1.9], 1.15),
            row(8.4, [1.5, 4.15, 6.8, 9.4], 1.15),
            row(11.3, [1.6, 4.15, 6.8, 9.4], 1.15, 1.65),
            row(14.2, [4.15, 6.8, 9.2], 1, 1.4),
            row(16.85, [7.1], 0.8, 1.1),
          ],
          doors: [{ at: 1.9, kind: 'glass', w: 2.2, h: 2.75 }],
        },
        [at(P(9.1, 12.1), P(9.1, 4.6))]: {
          rows: [7.65, 10.55, 13.45].map(z => row(z, [1.3, 3.75, 6.2], 1.5, z < 8 ? 2.1 : 1.9)),
        },
        [at(B, P(9.1, 12.1))]: blind,
        [at(P(0, 4.6), K1)]: blind,
      },
    },
  },
  narrow: House = {
    id: 'alter-steinweg-3-west',
    foot: [WEST, F(11.4), P(11.4, 4.6), [70.84, 79.5]],
    roof: gabled(P(14.14, 0), P(14.14, 5), 76.5),
    z: 59.4,
    ground: 61.12,
    edit: {
      ...NEW,
      wall: SAND,
      trim: { mat: 'stone', tint: '#d3c5a4' },
      surround: 'sill',
      sides: {
        [at(WEST, F(11.4))]: {
          rows: [
            { z: 0.45, at: [1.75], w: 2.2, h: 2.85, ...shop },
            row(4.95, [1.55, 3.95], 1.25),
            row(7.85, [1.55, 3.95], 1.25),
            row(10.75, [1.55, 3.95], 1.25, 1.55),
            row(13.2, [2.75], 0.9, 1.1),
          ],
          doors: [{ at: 4.3, kind: 'panel', w: 1.25, h: 2.9 }],
        },
        [at(P(11.4, 4.6), [70.84, 79.5])]: { rows: [row(7.85, [1.6, 3.7]), row(10.75, [1.6, 3.7])] },
        [at([70.84, 79.5], WEST)]: blind,
      },
    },
  },
  link: House = {
    id: 'alter-steinweg-3-link',
    foot: [F(2.8), F(0), F(0, 11.4), F(6.9, 11.4), F(6.9, 2), F(2.8, 2)],
    roof: gabled(F(0, 5.5), F(6.9, 5.5), 76.9),
    z: 59.4,
    ground: 61.3,
    edit: {
      ...NEW,
      eave: 0.3,
      sides: {
        [at(F(2.8), F(0))]: {
          base: SAND,
          baseH: 3.82,
          rows: [row(4.95, [1.4]), row(7.85, [1.4], 1.05, 1.6)],
          doors: [{ at: 1.4, kind: 'panel', w: 1.5, h: 2.85 }],
        },
        [at(F(0), F(0, 11.4))]: blind,
      },
    },
  }

// what stands around, simplified from the survey
const around: Mass[] = [
  {
    top: 81.8,
    foot: [
      [65.1, 71.92],
      [66.88, 74.34],
      [70.54, 79.15],
      [70.84, 79.5],
      [66.8, 82.4],
      [53.3, 93.9],
      [47.7, 86.5],
    ],
  },
  {
    top: 81.3,
    foot: [
      [59.42, 100.98],
      [53.48, 93.74],
      [65.85, 83.16],
      [71.46, 89.8],
    ],
  },
  {
    top: 75.2,
    foot: [
      [71.46, 89.8],
      [65.85, 83.16],
      [67.58, 82.21],
      [70.84, 86.12],
      [72.42, 84.82],
      [74.46, 87.02],
    ],
  },
  {
    top: 66.3,
    foot: [
      [65.74, 107.2],
      [84.7, 89.3],
      [89.96, 84.3],
      [113.49, 108.36],
      [99.28, 116.42],
      [87.14, 107.35],
      [74.39, 114.72],
    ],
  },
  {
    top: 76,
    foot: [
      [81.6, 65.91],
      [94.27, 59.92],
      [125.13, 96.6],
      [120.05, 101.5],
      [96.77, 77.72],
      [92.68, 81.72],
    ],
  },
]

const ROADS: [V2, V2][] = [
  [
    [62, 70],
    [87, 57],
  ],
  [
    [54, 104],
    [62, 111],
  ],
]

export default landmark({
  title: 'Alter Steinweg 3 and Alter Fischmarkt 27',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Alter_Fischmarkt_26_Gesch%C3%A4ftshaus_A_IMG_0728.jpg (the gable of No 27 at the right edge)',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Alter_Steinweg,_Giebel_--_2019_--_3595.jpg (neighbours on Alter Steinweg)',
    'Geobasis NRW, aerial picture and surface model 2024 (dl-de/zero-2-0): roofs',
    'OpenStreetMap: outlines of Alter Steinweg 3 and Alter Fischmarkt 27',
    'the fronts of Alter Steinweg 3 are assumed',
  ],
  at: [O[0], O[1]],
  bearing: 180, // the program works in the block's own axes
  z: 0,
  build({ fine }) {
    const out = new Part(),
      body = new Part()
    houses(body, [af27, wide, wing, narrow, link], around, ROADS, fine)
    court(body, P, fine)
    if (fine) {
      fischmarktFront(body, D, A, 60.42)
      steinwegFronts(body, F, WEST, K1, K2)
    }
    return out.put(body, [-O[0], -O[1], 0])
  },
})
