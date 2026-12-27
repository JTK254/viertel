// The new Hüffer-Campus behind the old hospital. The survey does not have it yet. Outlines from the official aerial picture of
// 27 February 2026, storeys from the official surface model. That model is older: it does not have the three long storeys on top of
// the southern building yet. Their height comes from the shadow they cast on the roof below (7.4 m long, sun 29.6 degrees high).
// The fronts are simple because no free photo of them was found; the window grid is the same as in 404_5757_a3 and a2.
import { stoneWindow, wall, type Opening, holeOf } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, prism, sweep } from '../../../../../kit/shapes.ts'
import { sheet, span } from './dach.ts'

const AT: [number, number] = [52, 40],
  CLINKER: Paint = { mat: 'brick-fine', tint: '#7a5145' },
  RIM: Paint = { mat: 'concrete', tint: '#a19d93' },
  ROOF: Paint = { mat: 'gravel', tint: '#67604f' },
  UPPER_ROOF: Paint = { mat: 'gravel', tint: '#77736a' },
  PANEL: Paint = { mat: 'metal', tint: '#20262f' },
  RACK: Paint = { mat: 'metal', tint: '#6b6862' },
  GLASS: Paint = { mat: 'metal', tint: '#aeb6bb' },
  WALL: Paint = { mat: 'concrete', tint: '#7f7b73' },
  SLAB: Paint = { mat: 'paving', tint: '#7d786e' },
  DARK: Paint = { mat: 'paint', tint: '#17191a' },
  SOIL: Paint = { mat: 'soil', tint: '#574a38' },
  // deep enough for the wall beside the bicycle ramp, which goes down more than 3 m
  FOOT = -4,
  TERRACE = 17.4,
  TOP = 21.7,
  STOREY = 3.34

const NORTH: V2[] = [
    [19.7, 52],
    [64.4, 81.9],
    [51.3, 103],
    [44.4, 103],
    [43.6, 92.5],
    [8.9, 69],
  ],
  SHAFT: V2[] = [
    [20.2, 67.5],
    [26.4, 71.6],
    [28.7, 68.1],
    [22.2, 63.6],
  ],
  SOUTH: V2[] = [
    [8.4, 20.8],
    [33.5, -16.9],
    [84.2, 16.8],
    [80.7, 21.5],
    [94.2, 29.3],
    [74.4, 58.7],
    [62, 51],
    [58.5, 54.7],
  ],
  /** the two corners that are one storey lower */
  LOW_NORTH: V2[] = [
    [58.5, 54.7],
    [62, 51],
    [74.4, 58.7],
    [71.5, 63.2],
  ],
  LOW_SOUTH: V2[] = [
    [84.2, 16.8],
    [97, 25.2],
    [94.2, 29.3],
    [80.7, 21.5],
  ],
  // the light wells end on a roof three storeys up
  COURTS: V2[][] = [
    [
      [29.2, 20],
      [41.6, 27.4],
      [53, 12],
      [40.8, 3.8],
    ],
    [
      [52.4, 34.5],
      [64.2, 42.4],
      [75, 26.6],
      [62.8, 18],
    ],
  ],
  WELL = 9.6,
  /** the storeys on top: west, south, east and north corner */
  BARS: V2[][] = [
    [
      [15.5, 17],
      [32.6, -9],
      [42.4, -2.3],
      [25.4, 23.3],
    ],
    [
      [39.5, 32.8],
      [56.4, 7.6],
      [65.2, 13.6],
      [48.4, 38.7],
    ],
    [
      [62.1, 48.1],
      [79.4, 22.9],
      [89.5, 29.9],
      [72.4, 55.1],
    ],
  ],
  /** round bed with a tree in the open space to the west */
  PLANTER: V2[] = [
    [-1.6, 43],
    [1.8, 36.8],
    [3.6, 36.4],
    [10.3, 40],
    [11.2, 42.2],
    [9.6, 47.9],
    [8.3, 49.2],
    [1.4, 49.7],
    [0.2, 48.7],
  ]

export default landmark({
  title: 'Hüffer-Campus',
  sources: [
    'aerial picture and surface model, Geobasis NRW (dl-de/zero-2-0)',
    'https://www.uni-muenster.de/FB2/aktuelles/campus_der_theologien.html (clinker, up to five storeys)',
  ],
  at: AT,
  bearing: 180,
  z: 60.3,
  build({ fine }) {
    const P = new Part(),
      m = P.m,
      W = 1.45,
      H = 2.35,
      win = stoneWindow(
        {
          w: W,
          h: H,
          sashes: 1,
          transom: 0,
          bars: [1, 1],
          frame: '#3a3d40',
          fw: 0.06,
          deep: 0.28,
          surround: 0,
          sill: 0,
          trim: CLINKER,
          room: 'office',
        },
        fine,
      ),
      ring = holeOf(W, H),
      storeys = (from: number, to: number, h = STOREY) => Array.from({ length: to - from }, (_, i) => (from + i) * h + 0.55)
    /** Walls round an outline with rows of windows starting at the given heights; a side may have rows of its own. */
    const walls = (r: V2[], z0: number, z1: number, rows: number[], own: Record<number, number[]> = {}) =>
      r.forEach((a, i) => {
        const b = r[(i + 1) % r.length],
          L = span(a, b),
          n = Math.max(0, Math.floor((L - 1) / 2.75)),
          list: Opening[] = []
        for (const v of own[i] ?? rows) for (let k = 0; k < n; k++) list.push({ u: (L * (k + 0.5)) / n, v, part: win, ring })
        wall(P, a, b, z0, z1, CLINKER, list, fine)
      })
    /** Flat roof with a rim. Courts are listed clockwise, so their walls look inwards. */
    const lid = (r: V2[], top: number, paint: Paint, courts: V2[][] = []) => {
      m.face(
        r.map((q): V3 => [q[0], q[1], top - 0.35]),
        paint,
        courts.map(c => c.map((q): V3 => [q[0], q[1], top - 0.35])),
      )
      const rim: V2[] = [
        [0, -0.35],
        [0.06, -0.35],
        [0.06, 0.05],
        [-0.4, 0.05],
        [-0.4, -0.35],
      ]
      for (const c of [r, ...courts]) sweep(m, c, rim, top, RIM, true)
    }
    const block = (r: V2[], top: number, rows: number[], own: Record<number, number[]> = {}) => {
      walls(r, FOOT, top, rows, own)
      lid(r, top, ROOF)
      prism(P.hit, r, FOOT, top)
    }

    // northern building: five storeys, with lower wings to the west
    walls(NORTH, FOOT, 18.9, storeys(0, 5, 3.54))
    walls(SHAFT, 9, 18.9, storeys(3, 5, 3.54))
    m.face(
      SHAFT.map((q): V3 => [q[0], q[1], 9]).reverse(),
      ROOF,
    )
    lid(NORTH, 18.9, ROOF, [SHAFT])
    prism(P.hit, NORTH, FOOT, 18.9)
    block(
      [
        [0.2, 81.4],
        [9.2, 68.9],
        [28.2, 81.8],
        [20.1, 94.8],
      ],
      11.2,
      storeys(0, 3),
      { 1: [] },
    )
    block(
      [
        [20.1, 94.8],
        [28.2, 81.8],
        [43.6, 92.5],
      ],
      5.2,
      storeys(0, 1),
      { 0: [], 1: [] },
    )
    block(
      [
        [19, 104.4],
        [36.6, 100.6],
        [37.6, 109],
        [27.4, 110.4],
      ],
      7.6,
      storeys(0, 2),
      { 1: [], 2: [] },
    )

    // southern building: five storeys round two light wells, two lower corners, three long storeys on top
    const last = storeys(4, 5)
    walls(SOUTH, FOOT, TERRACE, storeys(0, 5), { 2: last, 3: last, 5: last, 6: last })
    for (const c of COURTS) {
      walls(c, WELL, TERRACE, storeys(3, 5))
      m.face(
        c.map((q): V3 => [q[0], q[1], WELL]).reverse(),
        ROOF,
      )
    }
    lid(SOUTH, TERRACE, ROOF, COURTS)
    prism(P.hit, SOUTH, FOOT, TERRACE)
    for (const r of [LOW_NORTH, LOW_SOUTH]) block(r, TERRACE - STOREY, storeys(0, 4), r === LOW_NORTH ? { 0: [], 1: [] } : { 2: [], 3: [] })
    for (const r of BARS) {
      walls(r, TERRACE - 0.4, TOP, [TERRACE + 0.75])
      lid(r, TOP, UPPER_ROOF)
      prism(P.hit, r, TERRACE, TOP)
    }

    // what lies on the roofs, as the aerial picture shows it
    const t = Math.atan2(25.4, -17) - Math.PI / 2
    if (fine) {
      // [middle x, middle y, length] of the rows of panels
      for (const [x, y, w] of [
        [49.3, 96.8, 5.8],
        [49.3, 93.8, 5.8],
        [43.6, 89, 3.5],
        [42.9, 86, 10.2],
        [39.1, 83.7, 8],
        [37.6, 81, 3.4],
        [30.9, 80.6, 4.4],
        [29, 77.7, 8],
        [27.5, 75.1, 8],
        [55.1, 80.8, 5.8],
        [47.6, 78.5, 6.9],
        [44.9, 75.9, 11.5],
        [42.7, 73.3, 5.5],
        [18.8, 71.3, 6.9],
        [16.6, 66.2, 5.8],
        [34.9, 71.4, 4.4],
        [35.2, 68.8, 8],
        [32.5, 65.9, 5.8],
        [21.4, 59.9, 10.5],
        [26.5, 62.6, 3.5],
        [20.5, 57.5, 3.4],
      ])
        box(m, [x, y, 18.55], w, 1.9, 0.3, 0, PANEL)
      for (const [x, y] of [
        [10, 81],
        [13.1, 83.2],
        [16.2, 85.3],
        [19.3, 87.3],
        [12, 78],
      ])
        box(m, [x, y, 10.85], 1.5, 1.5, 0.45, t, GLASS)
      for (const [a, b, c, d] of BARS) {
        // along the bar from its northern end, across from its western side
        const at = (s: number, q: number): V2 => {
          const e = (i: 0 | 1) => (d[i] * (1 - q) + a[i] * q) * (1 - s) + (c[i] * (1 - q) + b[i] * q) * s
          return [e(0), e(1)]
        }
        for (const q of [0.2, 0.4, 0.6, 0.8])
          for (const s of [0.27, 0.68]) box(m, [...at(s, q), TOP - 0.35], 1.1, 9, 0.35, t, RACK)
        for (const [s, q] of [
          [0.08, 0.6],
          [0.475, 0.5],
          [0.9, 0.45],
        ])
          box(m, [...at(s, q), TOP - 0.35], 2.4, 1.5, 0.5, t, GLASS)
      }
    }
    box(m, [55, 91.5, 18.5], 2.6, 4.2, 2, 0.1, RIM)

    // The red bicycle ramp east of the southern building goes down to the north-west, like its counterpart in 404_5757_a3.
    // Its walls and the dark entrance at its foot are guesses; the surveyed terrain has the ramp and a pit before it.
    const A: V2 = [71.6, 63.1],
      B: V2 = [75.4, 65.2],
      C: V2 = [92.2, 39.2],
      gate = sheet(A, B)
    for (const r of [
      [A, B, [75.23, 65.5], [71.43, 63.4]],
      [B, C, [92.45, 39.36], [75.65, 65.36]],
    ] as V2[][]) {
      prism(m, r, FOOT, 0.8, WALL)
      prism(P.hit, r, FOOT, 0.8)
    }
    gate.block(m, 0.6, FOOT, span(A, B) - 0.6, -0.65, 0, 0.02, DARK)
    // paving over the pit, and a slope from it down to the lower ground beside the wall
    const deck: V3[] = (
        [
          [54, 51.7],
          [71.6, 63.1],
          [76, 65.6],
          [77, 66.8],
          [74.5, 73.2],
          [68, 74],
          [65, 71],
          [59, 65],
          [52.5, 57.5],
        ] as V2[]
      ).map((q): V3 => [q[0], q[1], -0.17]),
      slope: V3[] = [
        [46, 46.3, -0.55],
        [54, 51.7, -0.17],
        [52.5, 57.5, -0.17],
      ]
    for (const q of [deck, slope]) {
      m.face(q, SLAB)
      P.hit.face(q)
    }

    sweep(
      m,
      PLANTER,
      [
        [0, -0.6],
        [0, 0.35],
        [-0.7, 0.35],
        [-0.7, 0],
      ],
      0,
      RIM,
      true,
    )
    m.face(
      PLANTER.map((q): V3 => [q[0], q[1], 0.15]),
      SOIL,
    )
    prism(P.hit, PLANTER, -0.6, 0.35)
    return new Part().put(P, [-AT[0], -AT[1], 0])
  },
})
