// The long house 22 to 24: a steep slate roof that comes down low, with terraces cut into it under slate hoods, balconies with solid
// light parapets below, and awnings. The kit's flat dormers and hung balconies look like another house.
import { holeOf, stoneWindow, type Opening, wall } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { box, Face } from '../../../../../kit/shapes.ts'

const WALL: Paint = { mat: 'plaster', tint: '#b9b6ab' },
  PARAPET: Paint = { mat: 'plaster', tint: '#c3bfb0' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#565350' },
  VERGE: Paint = { mat: 'metal', tint: '#aeb0ae' },
  ORANGE: Paint = { mat: 'plaster', tint: '#a8431c' },
  CREAM: Paint = { mat: 'plaster', tint: '#b9ab86' },
  DECK: Paint = { mat: 'paving', tint: '#8f897c' }
const L = 45.6,
  DEEP = 12.07,
  FOOT = -1.2,
  EAVES = 8.27,
  RIDGE = 14.37,
  HALF = DEEP / 2,
  K = (RIDGE - EAVES) / HALF
/** Terraces cut into the street side of the roof: from, to along the house (aerial picture). */
const CUTS: [number, number][] = [
  [7.7, 14.2],
  [16, 23.8],
  [30.3, 35.7],
  [38.2, 44],
]
/** Balconies in front of the wall, seen from above: from, to. */
const BALCONIES: [number, number][] = [
  [4.8, 16.2],
  [23.5, 40],
]
/** Roof windows on the street side: along the house, depth from the front. */
const LIGHTS: [number, number][] = [
  [1.7, 0.95],
  [5.1, 0.7],
  [6.6, 0.85],
  [10.7, 3.6],
  [15.5, 3.7],
  [17.5, 3.8],
  [20.1, 3.8],
  [25.1, 0.8],
  [27.8, 0.8],
  [26, 3.8],
  [30.9, 3.8],
  [34.5, 3.8],
  [41, 3.8],
]

export default landmark({
  title: 'Terraced apartment house',
  at: [216.6, 124.58],
  bearing: 145.8,
  z: 61.6,
  sources: [
    'Geobasis NRW: footprint, eaves and ridge (survey); terraces, balconies, roof windows and chimneys (aerial picture)',
    'Mapillary, "Morina", 10 August 2025, pictures 1043383424295850, 4143859822563619, 2147518895775968 and 1060869109579266, CC BY-SA 4.0: slate hoods, solid parapets, orange and cream awnings. The yard side is guessed.',
  ],
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      look = {
        frame: '#5a4f45',
        fw: 0.08,
        transom: 0,
        bars: [1, 1] as [number, number],
        surround: 0,
        sill: 0,
        room: 'home' as const,
        trim: WALL,
      },
      wide = stoneWindow({ ...look, w: 2.7, h: 2.1, sashes: 3, deep: 0.16 }, fine),
      small = stoneWindow({ ...look, w: 1.5, h: 1.4, sashes: 2, deep: 0.16 }, fine),
      W = (us: number[], v: number): Opening[] => us.map(u => ({ u, v, part: wide, ring: holeOf(2.7, 2.1) })),
      S = (us: number[], v: number): Opening[] => us.map(u => ({ u, v, part: small, ring: holeOf(1.5, 1.4) })),
      even = (n: number) => Array.from({ length: n }, (_, i) => (L * (i + 0.5)) / n),
      z = (y: number) => EAVES + K * (y < HALF ? y : DEEP - y),
      BACK = 2.4,
      HOOD = z(BACK) + 0.04

    wall(
      out,
      [0, 0],
      [L, 0],
      FOOT,
      EAVES,
      WALL,
      [0.35, 3, 5.7].flatMap(v => W(even(11), v)),
      fine,
    )
    wall(
      out,
      [L, DEEP],
      [0, DEEP],
      FOOT,
      EAVES,
      WALL,
      [1.1, 3.8, 6.4].flatMap(v => S(even(13), v)),
      fine,
    )
    // ends with their gables
    for (const x of [0, L]) {
      const r: V3[] = [
        [x, DEEP, FOOT],
        [x, 0, FOOT],
        [x, 0, EAVES],
        [x, HALF, RIDGE],
        [x, DEEP, EAVES],
      ]
      m.face(x ? r.reverse() : r, WALL)
    }
    // roof: whole above the terraces, in strips between them
    const quad = (x0: number, x1: number, y0: number, y1: number, p: Paint = SLATE) =>
      m.face(
        [
          [x0, y0, z(y0)],
          [x1, y0, z(y0)],
          [x1, y1, z(y1)],
          [x0, y1, z(y1)],
        ],
        p,
      )
    quad(-0.2, L + 0.2, BACK, HALF)
    let from = -0.2
    for (const [a, b] of [...CUTS, [L + 0.2, 0]] as [number, number][]) {
      quad(from, a, -0.35, BACK)
      m.face(
        [
          [from, -0.35, z(-0.35) - 0.2],
          [a, -0.35, z(-0.35) - 0.2],
          [a, -0.35, z(-0.35)],
          [from, -0.35, z(-0.35)],
        ],
        VERGE,
      )
      from = b
    }
    m.face(
      [
        [L + 0.2, DEEP + 0.35, z(DEEP + 0.35)],
        [-0.2, DEEP + 0.35, z(DEEP + 0.35)],
        [-0.2, HALF, RIDGE],
        [L + 0.2, HALF, RIDGE],
      ],
      SLATE,
    )
    // light boards along the gables, seen from outside and from below
    for (const x of [-0.2, L + 0.2])
      for (const [ya, yb] of [
        [-0.35, HALF],
        [HALF, DEEP + 0.35],
      ]) {
        const r: V3[] = [
          [x, ya, z(ya) - 0.25],
          [x, yb, z(yb) - 0.25],
          [x, yb, z(yb) + 0.02],
          [x, ya, z(ya) + 0.02],
        ]
        m.face(r, VERGE)
        m.face([...r].reverse(), VERGE)
      }

    CUTS.forEach(([a, b], i) => {
      const w = b - a,
        f = new Face([a, BACK - 0.05, 0], [0, -1, 0]),
        n = 3
      m.face(
        [
          [a, -0.1, EAVES],
          [b, -0.1, EAVES],
          [b, BACK, EAVES],
          [a, BACK, EAVES],
        ],
        DECK,
      )
      for (let k = 0; k < n; k++)
        out.panes.add(
          f,
          (w * k) / n + 0.05,
          EAVES + 0.05,
          (w * (k + 1)) / n - 0.05,
          EAVES + 2.05,
          0,
          { ...look, w: w / n, h: 2, sill: 0, sashes: 2, deep: 0, arch: 0 },
          (i * 3 + k) / 13,
        )
      f.block(m, 0, EAVES + 2.05, w, HOOD, -0.02, 0.05, WALL)
      // slate hood with a deep front
      box(m, [(a + b) / 2, (0.7 + BACK) / 2 + 0.1, HOOD - 0.82], w + 0.16, BACK - 0.7 + 0.2, 0.82, 0, SLATE, true)
      for (const x of [a, b]) {
        const r: V3[] = [
          [x, -0.1, EAVES - 0.1],
          [x, BACK, EAVES - 0.1],
          [x, BACK, HOOD],
          [x, 0.7, HOOD],
          [x, 0.7, z(0.7) + 0.05],
          [x, -0.1, z(-0.1) + 0.05],
        ]
        m.face(r, SLATE)
        m.face([...r].reverse(), SLATE)
      }
      box(m, [(a + b) / 2, -0.12, EAVES - 0.45], w + 0.1, 0.14, 1.4, 0, PARAPET, true)
      awning(a + 0.3, b - 0.3, 0.68, HOOD - 0.85, i % 2 ? 0.7 : 1.5, CREAM)
    })

    /** Sloping cloth with a short valance. */
    function awning(a: number, b: number, y: number, top: number, out: number, p: Paint) {
      const low = top - out * 0.32,
        r: V3[] = [
          [a, y - out, low],
          [b, y - out, low],
          [b, y, top],
          [a, y, top],
        ],
        v: V3[] = [
          [a, y - out, low - 0.2],
          [b, y - out, low - 0.2],
          [b, y - out, low],
          [a, y - out, low],
        ]
      for (const q of [r, v]) {
        m.face(q, p)
        m.face([...q].reverse(), p)
      }
    }
    for (const floor of [2.95, 5.6])
      for (const [a, b] of BALCONIES) {
        const c = (a + b) / 2,
          w = b - a,
          D = 1.6
        box(m, [c, -D / 2, floor - 0.2], w, D, 0.2, 0, PARAPET, true)
        box(m, [c, -D + 0.06, floor], w, 0.12, 0.95, 0, PARAPET)
        for (const x of [a, b]) box(m, [x, -D / 2, floor], 0.12, D, 0.95, 0, PARAPET)
        // walls between the flats
        for (let k = 1, n = Math.round(w / 5.6); k < n; k++)
          box(m, [a + (w * k) / n, -D / 2 + 0.05, floor], 0.14, D - 0.1, 2.45, 0, PARAPET)
        box(out.hit, [c, -D / 2, floor - 0.2], w, D, 1.15, 0)
      }
    for (const [a, b] of [
      [5.2, 10.3],
      [10.8, 15.8],
      [29.4, 34.2],
    ])
      awning(a, b, -0.02, 7.95, 1.75, ORANGE)

    if (fine)
      for (const [x, y] of LIGHTS) {
        const n = Math.hypot(K, 1),
          f = new Face([x - 0.45, y, z(y)], [0, -K / n, 1 / n])
        f.block(m, -0.07, -0.67, 0.97, 0.67, -0.02, 0.07, VERGE)
        out.panes.add(
          f,
          0,
          -0.6,
          0.9,
          0.6,
          0.08,
          { ...look, frame: '#4a4a48', room: 'dark', w: 0.9, h: 1.2, sill: 0, sashes: 1, deep: 0, arch: 0 },
          x / 50,
        )
      }
    // yard side: two flat dormers; chimneys on the ridge
    for (const x of [11.7, 34.6]) {
      const y0 = HALF + 0.9,
        y1 = 10,
        f = new Face([x + 2.35, y1, 0], [0, 1, 0])
      box(m, [x, (y0 + y1) / 2, EAVES + 1.9], 4.7, y1 - y0, 3.1, 0, SLATE)
      box(m, [x, (y0 + y1) / 2, EAVES + 5], 4.9, y1 - y0 + 0.2, 0.1, 0, VERGE, true)
      out.panes.add(f, 0.4, EAVES + 2.6, 4.3, EAVES + 4.5, 0.02, { ...look, w: 3.9, h: 1.9, sill: 0, sashes: 4, deep: 0, arch: 0 }, x / 40)
    }
    for (const x of [14.1, 31.8, 37]) {
      box(m, [x, HALF + 0.2, RIDGE - 1.2], 1.3, 0.8, 2.1, 0, SLATE)
      box(m, [x, HALF + 0.2, RIDGE + 0.9], 1.45, 0.95, 0.1, 0, VERGE, true)
    }
    box(out.hit, [L / 2, HALF, FOOT], L, DEEP, EAVES - FOOT, 0)
    box(out.hit, [L / 2, HALF, EAVES], L, 6, 4, 0)
    return out
  },
})
