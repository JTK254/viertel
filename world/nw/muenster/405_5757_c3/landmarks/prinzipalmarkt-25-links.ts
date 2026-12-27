// The front of No 25: three round arches on columns, and above them brown sandstone carved from sill to top: windows in threes and
// twos, fluted pilasters, strapwork, scrolls, a half-round stone on top. Measured on two photos taken from across the street.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, sweep } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import {
  arcade,
  type Bow,
  bracketOf,
  columnOf,
  eggs,
  fanOf,
  flat,
  flower,
  fluted,
  HEAD,
  knob,
  leaded,
  leaves,
  mirrored,
  ridge,
  scales,
  slab,
  stepped,
  strapped,
  tone,
  toward,
  voussoirs,
} from './prinzipalmarkt-25-zier.ts'
import { back, edges, F, houseNo, name, solid, spotOf } from './markt-parts.ts'

export const L25 = 7.66
/** Thickness of the front wall below, and of the gable. */
export const DEEP = 0.62
const T = 0.45,
  WALL: Paint = { mat: 'dressed', tint: '#998e7b', uv: 1.25 },
  STONE: Paint = { mat: 'stone', tint: '#978b77' },
  JOINT: Paint = { mat: 'stone', tint: '#b9ad95' },
  PLINTH: Paint = { mat: 'stone', tint: '#3a3837' },
  LEAD: Paint = { mat: 'metal', tint: '#384341' }, // sheet on every cornice
  COPPER: Paint = { mat: 'copper', tint: '#74a596' }, // on the round edges of the scrolls; one sees it when one comes along the street
  WHITE = '#e4e1d8'
export const BOWS: Bow[] = [
  { c: 1.252, r: 1.012, v: 3.31, foot: HEAD.top },
  { c: 3.832, r: 1.01, v: 3.31, foot: HEAD.top },
  { c: 6.41, r: 1.005, v: 3.31, foot: HEAD.top },
]
/** Stones in every arch. */
export const ARCS = 11
/** Axes of the two free columns, and of the half one at the right party wall. */
const POSTS = [2.55, 5.14, 7.69]

// ---- windows -------------------------------------------------------------------------------------------
type Lights = {
  u0: number
  u1: number
  v0: number
  v1: number
  /** Lights side by side. */ n: number
  /** Lower and upper edge of the stone transom. */ bar: V2
  /** Leading of the upper lights. */ lead?: V2
  /** White board on the sill. */ board?: boolean
}
const LIGHTS: Lights[] = [
  ...(
    [
      [0.35, 2.3],
      [2.765, 4.873],
      [5.354, 7.296],
    ] as V2[]
  ).map(([u0, u1]) => ({ u0, u1, v0: 5.21, v1: 8.27, n: 3, bar: [6.79, 6.86] as V2, lead: [4, 6] as V2, board: true })),
  ...(
    [
      [0.715, 2.09],
      [3.138, 4.508],
      [5.592, 6.958],
    ] as V2[]
  ).map(([u0, u1]) => ({ u0, u1, v0: 9.69, v1: 11.785, n: 2, bar: [10.79, 10.9] as V2, lead: [4, 4] as V2, board: true })),
  ...(
    [
      [1.677, 2.292],
      [2.92, 3.515],
      [4.173, 4.78],
      [5.396, 6.0],
    ] as V2[]
  ).map(([u0, u1]) => ({ u0, u1, v0: 13.1, v1: 14.87, n: 1, bar: [14.11, 14.19] as V2 })),
  { u0: 3.342, u1: 4.396, v0: 15.81, v1: 17.39, n: 2, bar: [16.68, 16.735] },
]
const look = (w: number, h: number, o: Partial<WindowLook> = {}): WindowLook => ({
  w,
  h,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame: WHITE,
  fw: 0.068,
  deep: 0.2,
  arch: 0,
  room: 'office',
  ...o,
})
/** Lights between stone posts, with a stone transom; every edge is splayed towards the glass. */
function lights(out: Part, g: Lights, i: number, fine: boolean) {
  const m = out.m,
    { u0, u1, v0, v1, n, bar } = g,
    [e, post, face, D] = [0.05, 0.125, 0.052, -0.2],
    w = (u1 - u0 - 2 * e - (n - 1) * post) / n,
    seed = (k: number) => (0.137 * (i * 5 + k) + 0.21) % 1
  if (fine) {
    const o: V2[] = [
        [u0, v0],
        [u1, v0],
        [u1, v1],
        [u0, v1],
      ],
      q: V2[] = [
        [u0 + e, v0 + 0.03],
        [u1 - e, v0 + 0.03],
        [u1 - e, v1 - 0.07],
        [u0 + e, v1 - 0.07],
      ]
    o.forEach((a, k) => m.face([F.at(...a, 0), F.at(...o[(k + 1) % 4], 0), F.at(...q[(k + 1) % 4], D), F.at(...q[k], D)], STONE))
  }
  if (!fine) {
    // from afar one pane for all lights; its frame has the colour of the stone posts with a little of the white wood
    out.panes.add(
      F,
      u0 + 0.03,
      v0 + 0.03,
      u1 - 0.03,
      v1 - 0.06,
      0.02,
      look(u1 - u0, v1 - v0, { sashes: n, transom: (v1 - bar[0]) / (v1 - v0), frame: '#b7ac99', fw: 0.09 }),
      seed(0),
    )
    return
  }
  for (let k = 0; k < n; k++) {
    const a = u0 + e + k * (w + post),
      b = a + w,
      // in front the light is as wide as the posts leave it there
      [A, B] = [k ? a - (post - face) / 2 : u0, k < n - 1 ? b + (post - face) / 2 : u1]
    if (k) {
      F.panel(m, a - post + (post - face) / 2, v0, A, v1, -0.004, STONE)
      m.face([F.at(A, v0, -0.004), F.at(a, v0, D), F.at(a, v1, D), F.at(A, v1, -0.004)])
      m.face([F.at(a - post, v0, D), F.at(A - face, v0, -0.004), F.at(A - face, v1, -0.004), F.at(a - post, v1, D)])
    }
    m.paint(STONE)
    m.face([F.at(A, bar[0], -0.006), F.at(B, bar[0], -0.006), F.at(B, bar[1], -0.006), F.at(A, bar[1], -0.006)])
    m.face([F.at(a, bar[0] - 0.08, D), F.at(b, bar[0] - 0.08, D), F.at(B, bar[0], -0.006), F.at(A, bar[0], -0.006)], tone(STONE, 0.95))
    m.face([F.at(A, bar[1], -0.006), F.at(B, bar[1], -0.006), F.at(b, bar[1] + 0.01, D), F.at(a, bar[1] + 0.01, D)], STONE)
    const [lo, hi] = [v0 + 0.03, bar[0] - 0.08]
    out.panes.add(F, a, lo, b, hi, D, look(w, hi - lo), seed(k))
    if (g.board) F.panel(m, a, lo, b, lo + 0.075, D + 0.02, { mat: 'paint', tint: WHITE })
    // the upper light: white frame, and inside it a second pane that carries nothing but the dark leading
    const [y0, y1] = [bar[1] - 0.05, v1 - 0.07]
    out.panes.add(F, a, y0, b, y1, D, look(w, y1 - y0), seed(k + 7))
    if (n === 3 && k === 1)
      for (const y of [7.28, 7.66]) F.panel(m, a + 0.05, y - 0.035, b - 0.05, y + 0.035, D + 0.02, { mat: 'paint', tint: WHITE })
    if (g.lead) leaded(out, a + 0.066, y0 + 0.066, b - 0.066, y1 - 0.066, D + 0.004, g.lead, seed(k + 7))
  }
}
const hole = (g: Lights): V2[] => [
  [g.u0, g.v0],
  [g.u1, g.v0],
  [g.u1, g.v1],
  [g.u0, g.v1],
]

// ---- outline of the gable, left half from below; the right half mirrors it a little further on, as the photo shows -----
const LEFT: V2[][] = [
    // beside the first row of gable windows
    [
      [0.46, 12.52],
      [0.46, 13.0],
      [0.405, 13.13],
      [0.36, 13.28],
      [0.337, 13.45],
      [0.345, 13.6],
      [0.385, 13.76],
      [0.45, 13.89],
      [0.54, 14.0],
      [0.64, 14.09],
      [0.73, 14.15],
      [0.73, 14.32],
      [0.955, 14.32],
      [0.93, 14.45],
      [0.94, 14.56],
      [0.98, 14.63],
      [1.04, 14.66],
      [1.1, 14.63],
      [1.14, 14.67],
      [1.19, 14.79],
      [1.23, 14.89],
      [1.265, 14.89],
      [1.265, 15.3],
    ],
    // beside the pair above
    [
      [1.42, 15.3],
      [1.42, 15.78],
      [1.5, 15.87],
      [1.54, 15.94],
      [1.505, 16.05],
      [1.485, 16.2],
      [1.5, 16.35],
      [1.55, 16.5],
      [1.63, 16.62],
      [1.73, 16.72],
      [1.85, 16.79],
      [1.97, 16.84],
      [2.06, 16.86],
      [2.06, 17.1],
      [2.14, 17.18],
      [2.115, 17.27],
      [2.14, 17.355],
      [2.21, 17.39],
      [2.3, 17.345],
      [2.36, 17.44],
      [2.335, 17.5],
      [2.36, 17.555],
      [2.42, 17.55],
      [2.504, 17.47],
      [2.504, 17.86],
    ],
    // the block on top
    [
      [2.75, 17.86],
      [2.75, 18.22],
      [2.8, 18.27],
      [2.765, 18.38],
      [2.735, 18.55],
      [2.727, 18.7],
      [2.745, 18.88],
      [2.8, 19.04],
      [2.88, 19.17],
      [2.98, 19.27],
      [3.08, 19.32],
      [3.28, 19.34],
      [3.35, 19.41],
      [3.35, 19.45],
    ],
  ],
  AXIS = [3.838, 3.865, 3.888]
/** The same for the far version, with the corners only. */
const FAR: V2[][] = [
  [
    [0.4, 12.52],
    [0.4, 13.7],
    [1.2, 14.75],
    [1.265, 15.3],
  ],
  [
    [1.45, 15.4],
    [1.55, 16.5],
    [2.4, 17.5],
    [2.504, 17.86],
  ],
  [
    [2.72, 17.9],
    [2.76, 18.95],
    [3.3, 19.45],
  ],
]
const gable = (parts: V2[][]): V2[] => {
  const l: V2[] = [[0, 12.52], ...parts.flat()],
    r = parts.flatMap((p, i) => p.map((q): V2 => [2 * AXIS[i] - q[0], q[1]]))
  return [[L25, 12.52], ...r, ...l.reverse()]
}

// ---- scrolls beside the gable, left ones -----------------------------------------------------------------
/** Beside the first row: a big wheel with a rim of coins, two smaller ones above it, tied to the pilaster by a bracket. */
function lowScroll(): Part {
  const out = new Part(),
    m = out.m
  scales(
    m,
    [
      [0.735, 14.13],
      [0.64, 14.075],
      [0.55, 13.995],
      [0.465, 13.89],
      [0.4, 13.765],
      [0.36, 13.62],
      [0.348, 13.5],
      [0.35, 13.38],
      [0.375, 13.25],
      [0.42, 13.13],
      [0.49, 13.035],
      [0.6, 12.985],
      [0.73, 12.97],
      [0.86, 12.995],
      [0.975, 13.065],
    ],
    [
      [0.745, 13.965],
      [0.675, 13.93],
      [0.62, 13.86],
      [0.57, 13.79],
      [0.525, 13.7],
      [0.5, 13.6],
      [0.488, 13.5],
      [0.49, 13.4],
      [0.51, 13.3],
      [0.55, 13.21],
      [0.61, 13.13],
      [0.69, 13.085],
      [0.78, 13.08],
      [0.86, 13.11],
      [0.915, 13.16],
    ],
    0.032,
    STONE,
  )
  ridge(
    m,
    [
      [0.75, 13.97],
      [0.62, 13.855],
      [0.525, 13.7],
      [0.488, 13.5],
      [0.51, 13.3],
      [0.61, 13.13],
      [0.78, 13.075],
    ],
    0.035,
    0.03,
    STONE,
  )
  // the wheel itself, rolled in from the rim
  ridge(
    m,
    [
      [0.98, 13.07],
      [1.012, 13.22],
      [0.98, 13.41],
      [0.885, 13.525],
      [0.76, 13.545],
      [0.65, 13.485],
      [0.595, 13.37],
      [0.612, 13.26],
      [0.69, 13.21],
      [0.785, 13.225],
      [0.85, 13.3],
    ],
    0.055,
    0.045,
    STONE,
  )
  knob(m, 0.755, 13.355, 0.082, 0, 0.06, 8)
  // coins that hang down between the two upper wheels
  scales(
    m,
    [
      [0.75, 13.93],
      [0.758, 13.8],
      [0.78, 13.68],
      [0.835, 13.585],
    ],
    [
      [0.865, 13.93],
      [0.865, 13.82],
      [0.88, 13.73],
      [0.915, 13.655],
    ],
    0.028,
    STONE,
  )
  ridge(
    m,
    [
      [0.83, 13.585],
      [0.91, 13.535],
      [1.0, 13.555],
      [1.055, 13.64],
      [1.055, 13.74],
      [0.99, 13.805],
      [0.91, 13.79],
    ],
    0.042,
    0.035,
    STONE,
  )
  knob(m, 0.93, 13.69, 0.055, 0, 0.045, 7)
  ridge(
    m,
    [
      [0.9, 14.12],
      [1.03, 14.13],
      [1.16, 14.08],
      [1.222, 13.965],
      [1.205, 13.85],
      [1.11, 13.785],
      [1.01, 13.815],
      [0.985, 13.9],
    ],
    0.045,
    0.04,
    STONE,
  )
  knob(m, 1.085, 13.93, 0.062, 0, 0.05, 7)
  m.paint(STONE)
  knob(m, 1.165, 14.17, 0.06, 0, 0.03, 6, true)
  flower(m, 0.82, 14.045, 0.075, STONE)
  flower(m, 1.135, 13.505, 0.075, STONE)
  F.block(m, 1.0, 13.2, 1.262, 13.37, 0, 0.03, STONE)
  F.panel(m, 1.03, 13.235, 1.25, 13.33, 0.034, tone(STONE, 0.7))
  // plain foot with a thin moulding
  F.block(m, 0.69, 12.83, 1.262, 12.885, 0, 0.035, STONE)
  // a small cornice over the wheels, and one more curl on it
  const path: V2[] = [
    [0.725, T],
    [0.725, -0.01],
    [1.27, -0.01],
  ]
  sweep(
    m,
    path,
    [
      [0, 0],
      [0.03, 0.03],
      [0.075, 0.085],
    ],
    14.19,
    STONE,
    false,
    false,
  )
  sweep(
    m,
    path,
    [
      [0.071, 0.081],
      [0.088, 0.108],
      [0, 0.122],
    ],
    14.19,
    LEAD,
    false,
    false,
  )
  ridge(
    m,
    [
      [1.17, 14.42],
      [1.06, 14.4],
      [0.97, 14.46],
      [0.955, 14.56],
      [1.01, 14.635],
      [1.09, 14.62],
      [1.125, 14.55],
      [1.08, 14.49],
    ],
    0.045,
    0.035,
    STONE,
  )
  knob(m, 1.045, 14.56, 0.036, 0, 0.04, 6)
  for (const [a, b] of [
    [
      [1.17, 14.45],
      [1.23, 14.72],
    ],
    [
      [1.14, 14.52],
      [1.17, 14.68],
    ],
  ] as [V2, V2][])
    ridge(m, [a, b], 0.05, 0.03, STONE)
  return out
}
/** Beside the pair: one long strap that ends in a roll, a flat spiral in its lap, a curl on a small block above. */
function midScroll(): Part {
  const out = new Part(),
    m = out.m,
    lap: V2[] = [
      [1.675, 16.05],
      [1.69, 16.2],
      [1.71, 16.32],
      [1.76, 16.43],
      [1.82, 16.515],
      [1.9, 16.58],
      [1.98, 16.625],
      [2.06, 16.65],
    ]
  scales(
    m,
    (
      [
        [1.515, 16.06],
        [1.5, 16.2],
        [1.515, 16.35],
        [1.565, 16.49],
        [1.64, 16.6],
        [1.74, 16.7],
        [1.86, 16.77],
        [1.99, 16.82],
      ] as V2[]
    ).reverse(),
    [...lap].reverse(),
    0.03,
    STONE,
  )
  ridge(m, lap, 0.035, 0.035, STONE)
  ridge(
    m,
    [
      [2.05, 16.83],
      [2.2, 16.815],
      [2.32, 16.735],
      [2.362, 16.6],
      [2.32, 16.475],
      [2.21, 16.41],
      [2.1, 16.43],
      [2.045, 16.52],
    ],
    0.05,
    0.045,
    STONE,
  )
  knob(m, 2.145, 16.565, 0.08, 0, 0.06, 8)
  ridge(
    m,
    [
      [2.2, 15.78],
      [2.245, 15.93],
      [2.215, 16.09],
      [2.1, 16.2],
      [1.96, 16.2],
      [1.855, 16.11],
      [1.835, 15.98],
      [1.9, 15.87],
    ],
    0.055,
    0.035,
    STONE,
  )
  knob(m, 1.985, 16.02, 0.085, 0, 0.055, 7)
  ridge(
    m,
    [
      [1.56, 15.94],
      [1.62, 15.82],
      [1.74, 15.735],
      [1.9, 15.71],
    ],
    0.05,
    0.025,
    STONE,
  )
  F.block(m, 1.6, 15.6, 2.5, 15.68, 0, 0.04, STONE)
  F.block(m, 2.045, 17.05, 2.5, 17.1, -T, 0.03, STONE)
  ridge(
    m,
    [
      [2.36, 17.46],
      [2.41, 17.38],
      [2.4, 17.25],
      [2.32, 17.165],
      [2.22, 17.16],
      [2.15, 17.23],
      [2.16, 17.32],
      [2.24, 17.355],
    ],
    0.045,
    0.04,
    STONE,
  )
  m.paint(STONE)
  knob(m, 2.215, 17.29, 0.046, 0, 0.05, 7)
  knob(m, 2.39, 17.505, 0.042, 0, 0.05, 7)
  // stone at the foot of the scroll, on the end of the cornice
  solid(m, 1.215, 15.3, 1.585, 15.62, -T, 0.07, STONE)
  solid(m, 1.195, 15.62, 1.605, 15.665, -T, 0.095, LEAD)
  return out
}
/** Beside the block on top. */
function topScroll(): Part {
  const out = new Part(),
    m = out.m,
    lap: V2[] = [
      [2.9, 18.5],
      [2.9, 18.62],
      [2.905, 18.75],
      [2.925, 18.86],
      [2.965, 18.96],
      [3.02, 19.04],
      [3.08, 19.1],
      [3.13, 19.135],
    ]
  scales(
    m,
    (
      [
        [2.79, 18.45],
        [2.755, 18.6],
        [2.742, 18.72],
        [2.758, 18.87],
        [2.81, 19.02],
        [2.885, 19.14],
        [2.97, 19.23],
        [3.07, 19.29],
      ] as V2[]
    ).reverse(),
    [...lap].reverse(),
    0.03,
    STONE,
  )
  ridge(m, lap, 0.03, 0.035, STONE)
  ridge(
    m,
    [
      [3.14, 19.31],
      [3.26, 19.28],
      [3.33, 19.19],
      [3.34, 19.08],
      [3.3, 18.99],
      [3.21, 18.95],
      [3.12, 18.99],
      [3.1, 19.07],
    ],
    0.045,
    0.045,
    STONE,
  )
  knob(m, 3.2, 19.13, 0.085, 0, 0.06, 8)
  ridge(
    m,
    [
      [2.83, 18.4],
      [2.93, 18.285],
      [3.1, 18.25],
      [3.25, 18.32],
      [3.33, 18.47],
      [3.315, 18.62],
      [3.22, 18.71],
      [3.1, 18.71],
      [3.01, 18.64],
      [2.985, 18.54],
      [3.03, 18.47],
    ],
    0.05,
    0.045,
    STONE,
  )
  knob(m, 3.085, 18.565, 0.07, 0, 0.055, 8)
  solid(m, 2.42, 17.86, 2.785, 18.18, -T, 0.07, STONE)
  solid(m, 2.4, 18.18, 2.805, 18.225, -T, 0.095, LEAD)
  return out
}

// ---- cornices --------------------------------------------------------------------------------------------
/** Profiles over a wall: the thin moulding below a frieze, and the cornice above it. */
const lower = (e: number, h: number): V2[] => [
    [0, 0],
    [e * 0.95, h * 0.66],
    [e, h],
  ],
  upper = (e: number, h: number): V2[] => [
    [0, 0],
    [e * 0.28, h * 0.12],
    [e * 0.34, h * 0.42],
    [e * 0.85, h * 0.8],
    [e, h],
  ]
type Order = {
  strips: V2[]
  /** Lower moulding, cornice: lower edge, height, overhang. */ low: [number, number, number]
  high: [number, number, number]
  deep?: number
}
const ORDERS: Order[] = [
  {
    strips: [
      [0.075, 0.335],
      [2.425, 2.685],
      [4.975, 5.235],
      [7.33, 7.59],
    ],
    low: [8.56, 0.085, 0.05],
    high: [8.83, 0.15, 0.1],
  },
  {
    strips: [0.225, 1.41, 2.56, 3.785, 5.105, 6.27, 7.455].map((u): V2 => [u - 0.135, u + 0.135]),
    low: [12.04, 0.105, 0.05],
    high: [12.36, 0.15, 0.12],
  },
  {
    strips: [
      [1.265, 1.515],
      [2.458, 2.708],
      [3.735, 3.988],
      [4.988, 5.238],
      [6.16, 6.411],
    ],
    low: [14.885, 0.085, 0.08],
    high: [15.18, 0.12, 0.14],
    deep: T,
  },
  {
    strips: [
      [2.504, 2.754],
      [4.976, 5.226],
    ],
    low: [17.46, 0.09, 0.09],
    high: [17.72, 0.13, 0.15],
    deep: T,
  },
]

/** The pier at the left party wall: square above, the right half of a stout pillar with a flaring head below, which it shares with the neighbour. */
function leftPier(m: Mesh, D: number) {
  const W = 0.4,
    c = 0.14,
    // the cut corner closes towards the head while the head flares out
    ring = (t: number): V3[] => {
      const f = 0.055 * (1 - Math.cos((t * Math.PI) / 2)),
        k = c * (1 - t ** 1.4),
        z = 1.42 + 0.15 * t
      return [
        [0, -f, z],
        [W + f - k, -f, z],
        [W + f, k - f, z],
        [W + f, D, z],
      ]
    },
    foot = ring(0).map((q): V3 => [q[0], q[1], -0.25]),
    rings = [foot, ring(0), ring(0.4), ring(0.75), ring(1)]
  m.paint(STONE)
  for (const [i, j] of [
    [0, 1],
    [1, 4],
  ])
    m.face([rings[i][3], rings[i][0], rings[j][0], rings[j][3]])
  for (let i = 0; i + 1 < rings.length; i++)
    for (let k = 0; k < 3; k++)
      m.face(
        i === 3 && k === 1
          ? [rings[i][k], rings[i][k + 1], rings[i + 1][k]]
          : [rings[i][k], rings[i][k + 1], rings[i + 1][k + 1], rings[i + 1][k]],
      )
  const ledge = (z0: number, z1: number, e: number) => box(m, [(W + e) / 2, (D - e) / 2, z0], W + e, D + e, z1 - z0, 0, STONE, true)
  ledge(1.57, 1.61, 0.055)
  ledge(1.61, 1.71, 0.11)
  // the square shaft
  const [w, d] = [0.35, D - 0.12]
  box(m, [w / 2, d / 2 + 0.01, 1.71], w, d, HEAD.v - 1.71, 0, STONE)
  for (const z of [2.87, 2.47, 1.94]) box(m, [w / 2, d / 2 + 0.01, z], w + 0.003, d + 0.003, 0.013, 0, z > 2.8 ? tone(STONE, 0.7) : JOINT)
  box(m, [w / 2, d / 2 + 0.01, 2.99], w + 0.04, d + 0.04, 0.06, 0, tone(STONE, 0.96), true)
  box(m, [w / 2, d / 2 + 0.01, 3.05], w + 0.06, d + 0.06, 0.11, 0, tone(STONE, 0.75))
  eggs(m, 4, STONE, i => ({ at: [0.05 + i * 0.09, -0.02, 3.108], out: [0, -1, -0.35], side: [1, 0, 0] }))
  eggs(m, 9, STONE, i => ({ at: [w + 0.03, 0.05 + i * 0.1, 3.108], out: [1, 0, -0.35], side: [0, 1, 0] }))
  slab(m, [0, w + 0.085], [-0.075, d + 0.08], STONE)
}

/** Where the smooth stone of the scrolls meets the coursed wall: behind the pilasters, out of sight. */
const SEAM = [1.39, 2.63, 3.35],
  STEP = [12.52, 15.3, 17.86, 19.45]
export function links(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    top = gable(fine ? LEFT : FAR),
    ring: V2[] = [...arcade(L25, BOWS, fine ? 8 : 5, fine ? 0.1 : 0), ...top]
  if (!fine)
    m.face(
      ring.map(q => F.at(q[0], q[1])),
      WALL,
    )
  else {
    const right = SEAM.flatMap((u, i): V2[] => [
        [2 * AXIS[i] - u, STEP[i]],
        [2 * AXIS[i] - u, STEP[i + 1]],
      ]),
      left = SEAM.flatMap((u, i): V2[] => [
        [u, STEP[i]],
        [u, STEP[i + 1]],
      ]).reverse()
    flat(m, [...arcade(L25, BOWS, 8, 0.1), [L25, STEP[0]], ...right, ...left, [0, STEP[0]]], 0, WALL, LIGHTS.map(hole))
    LEFT.forEach((l, i) => {
      const r: V2[] = [...l, [SEAM[i], STEP[i + 1]], [SEAM[i], STEP[i]]]
      flat(m, r, 0, tone(STONE, 0.97))
      flat(
        m,
        r.map((q): V2 => [2 * AXIS[i] - q[0], q[1]]),
        0,
      )
    })
  }
  out.hit.face(ring.map(q => F.at(q[0], q[1])))
  LIGHTS.forEach((g, i) => lights(out, g, i, fine))
  back(m, gable(FAR), T, WALL)
  for (let i = 0; i + 1 < top.length; i++) {
    const [a, b] = [top[i], top[i + 1]]
    edges(m, [a, b], T, Math.abs(a[0] - b[0]) > 0.015 && Math.abs(a[1] - b[1]) > 0.015 ? COPPER : STONE)
  }

  // ---- arches and columns
  const pin = { p: STONE, joint: JOINT, plinth: PLINTH }
  if (fine) {
    const mid = [0, (BOWS[0].c + BOWS[1].c) / 2, (BOWS[1].c + BOWS[2].c) / 2, L25]
    BOWS.forEach((b, i) => {
      voussoirs(m, b, {
        w: 0.3,
        t: DEEP,
        n: ARCS,
        cut: 0.05,
        span: [7, 173],
        p: STONE,
        joint: JOINT,
        lo: mid[i],
        hi: mid[i + 1],
        seed: 25 + i,
      })
      // keystone; the head it carries is left out, its maker is not known
      const [y0, y1, a, c] = [4.3, 4.63, 0.135, 0.17],
        key = (k: number, d: number) =>
          [
            [-a * k, y0 + (1 - k) * 0.16],
            [a * k, y0 + (1 - k) * 0.16],
            [c * k, y1 - (1 - k) * 0.16],
            [-c * k, y1 - (1 - k) * 0.16],
          ].map(q => F.at(b.c + q[0], q[1], d)),
        [r0, r1, r2, r3] = [key(1, 0), key(1, 0.05), key(0.74, 0.05), key(0.62, 0.075)]
      m.paint(STONE)
      for (let k = 0; k < 4; k++) {
        const j = (k + 1) % 4
        m.face([r0[k], r0[j], r1[j], r1[k]])
        m.face([r1[k], r1[j], r2[j], r2[k]])
        m.face([r2[k], r2[j], r3[j], r3[k]], tone(STONE, 0.86))
        m.paint(STONE)
      }
      m.face(r3)
    })
    const full = columnOf({ ...pin, r: 0.298, joints: [1.265, 1.854, 2.335] })
    out.put(full, [POSTS[0], DEEP / 2, 0])
    out.put(full, [POSTS[1], DEEP / 2, 0], Math.PI)
    out.put(columnOf({ ...pin, r: 0.298, joints: [1.19, 1.69, 2.18, 2.57], half: -1 }), [POSTS[2], DEEP / 2, 0])
    leftPier(m, 1)
    const spot = spotOf(true)
    for (const u of [2.542, 5.12]) out.on(F, spot, u, 3.4)
  } else {
    for (const [a, b] of [
      [0, 0.36],
      [POSTS[0] - 0.29, POSTS[0] + 0.29],
      [POSTS[1] - 0.29, POSTS[1] + 0.29],
      [POSTS[2] - 0.29, L25],
    ])
      box(m, [(a + b) / 2, DEEP / 2, -0.25], b - a, DEEP, HEAD.top + 0.25, 0, STONE)
  }
  for (const [a, b] of [
    [0, 0.4],
    [POSTS[0] - 0.36, POSTS[0] + 0.36],
    [POSTS[1] - 0.36, POSTS[1] + 0.36],
    [POSTS[2] - 0.36, L25],
  ])
    box(out.hit, [(a + b) / 2, DEEP / 2, -0.25], b - a, DEEP + 0.1, HEAD.top + 0.25, 0, 'plain')

  // ---- the four orders of the front
  ORDERS.forEach(o => {
    if (fine)
      stepped(out, { v: o.low[0], strips: o.strips, step: 0.07, profile: lower(o.low[2], o.low[1]), deep: o.deep }, STONE, null, fine, 0)
    stepped(
      out,
      { v: o.high[0], strips: o.strips, step: 0.07, profile: upper(o.high[2], o.high[1]), deep: o.deep },
      STONE,
      LEAD,
      fine,
      0.55,
    )
  })
  // the top: a plain block; the panel's relief is left out, its maker is not known
  const [t0, t1] = [3.35, 4.426],
    round = 19.95
  if (!fine) {
    F.block(m, 3.24, 19.7, 4.54, 19.88, -T, 0.14, STONE)
    out.on(F, fanOf({ r: 0.52, T: 0.55, p: STONE, field: 0.4, drops: [] }, false), 3.888, round - 0.12)
    return out
  }
  ORDERS.forEach((o, k) => {
    for (const [u0, u1] of o.strips) {
      const [v0, v1] = [o.low[0] + o.low[1], o.high[0]]
      for (const [a, s] of [
        [u0, -1],
        [u1, 1],
      ])
        toward(m, [F.at(a, v0, 0), F.at(a, v0, 0.07), F.at(a, v1, 0.07), F.at(a, v1, 0)], [s, 0, 0], STONE)
      F.panel(m, u0, v0, u1, v1, 0.07, STONE)
      leaves(m, u0 + 0.03, v0 + 0.025, u1 - 0.03, v1 - 0.02, 0.074, STONE)
      if (k > 1) strapped(m, u0, u1, k === 2 ? 12.55 : 15.31, o.low[0], 0.07, STONE)
    }
  })
  const bracket = bracketOf(STONE)
  for (const k of [0, 1]) for (const [u0, u1] of ORDERS[k].strips) out.on(F, bracket, (u0 + u1) / 2, ORDERS[k].low[0])
  // fluted pilasters on pedestals between the pairs of windows
  ORDERS[1].strips.forEach(([u0, u1], i) => {
    if (i % 2) return
    const rim = (v0: number, v1: number, e: number, d: number) => F.block(m, u0 - e, v0, u1 + e, v1, 0, d, STONE)
    rim(8.98, 9.62, 0, 0.075)
    F.panel(m, u0 + 0.035, 9.06, u1 - 0.035, 9.58, 0.079, tone(STONE, 0.72))
    leaves(m, u0 + 0.05, 9.08, u1 - 0.05, 9.32, 0.082, STONE)
    leaves(m, u0 + 0.05, 9.32, u1 - 0.05, 9.56, 0.082, STONE)
    rim(9.62, 9.69, 0.035, 0.115)
    rim(9.69, 9.8, 0.02, 0.1)
    rim(9.8, 9.87, 0.008, 0.085)
    fluted(m, u0 + 0.01, u1 - 0.01, 9.87, 11.8, 0.07, STONE)
  })
  // blocks at both ends of the first gable storey
  const low = lowScroll()
  solid(low.m, 0.09, 12.5, 0.455, 12.87, -T, 0.07, STONE)
  solid(low.m, 0.07, 12.87, 0.475, 12.91, -T, 0.095, LEAD)
  for (const [part, axis] of [
    [low, AXIS[0]],
    [midScroll(), AXIS[1]],
    [topScroll(), AXIS[2]],
  ] as const) {
    out.put(part, [0, 0, 0])
    mirrored(m, part.m, axis)
  }
  for (const [u0, u1] of [[1.265, 6.411]]) F.block(m, u0, 12.5, u1, 12.6, 0, 0.03, STONE)
  // ---- the top
  F.block(m, 2.8, 17.95, 4.976, 18.03, 0, 0.05, STONE)
  F.block(m, 2.8, 18.16, 4.976, 18.22, 0, 0.05, STONE)
  F.block(m, 3.58, 18.64, 4.196, 19.2, 0, 0.022, STONE)
  F.panel(m, 3.61, 18.67, 4.166, 19.17, 0.026, tone(STONE, 0.9))
  const crown: V2[] = [
    [t0, T + 0.1],
    [t0, -0.0],
    [t1, -0.0],
    [t1, T + 0.1],
  ]
  sweep(
    m,
    crown,
    [
      [0, 0],
      [0.02, 0.01],
      [0.03, 0.04],
      [0.075, 0.075],
    ],
    19.4,
    STONE,
    false,
    false,
  )
  sweep(
    m,
    crown,
    [
      [0.071, 0.071],
      [0.088, 0.1],
      [0, 0.115],
    ],
    19.4,
    LEAD,
    false,
    false,
  )
  F.block(m, t0, 19.48, t1, 19.72, -T - 0.1, 0.012, STONE)
  sweep(
    m,
    crown,
    [
      [0.01, 0],
      [0.045, 0.02],
      [0.05, 0.07],
      [0.125, 0.14],
      [0.14, 0.17],
    ],
    19.7,
    STONE,
    false,
    false,
  )
  sweep(
    m,
    crown,
    [
      [0.136, 0.166],
      [0.153, 0.196],
      [-0.3, 0.215],
    ],
    19.7,
    LEAD,
    false,
    false,
  )
  // its back
  m.face([F.at(t1, 19.3, -T - 0.1), F.at(t0, 19.3, -T - 0.1), F.at(t0, 19.9, -T - 0.1), F.at(t1, 19.9, -T - 0.1)], STONE)
  F.block(m, 3.37, 19.88, 4.406, round, -T - 0.05, 0.05, STONE)
  out.on(
    F,
    fanOf(
      {
        r: 0.52,
        T: 0.55,
        p: STONE,
        cover: COPPER,
        field: 0.34,
        drops: [
          [146, 0.14, 0.31, 0.045],
          [90, 0.06, 0.275, 0.047],
          [34, 0.14, 0.31, 0.045],
        ],
      },
      true,
    ),
    3.888,
    round,
  )
  name(out, 'Buchhandlung Federkiel', 3.83, 4.93, 2.7, 0.27, '#c29f50')
  houseNo(out, '25', 0.17, 2.55, -0.002, 0.22)
  return out
}
