// The iron sign on the corner of Prinzipalmarkt 13: a pole on the wall, an arm that curls out over the corner, a wreath of
// iron leaves hanging from it and a black board below. It stands out along the line that halves the corner, so that both
// streets see it from the side. The places of its parts are the middle of two photos (2022 and 2019), which differ by up to
// 20 cm along the arm. The figure in the real wreath is by an unknown hand and is left out; a gilded pretzel, the old sign
// of bakers, hangs in its place and fits the made-up bakery below.
import type { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, tube } from '../../../../../kit/shapes.ts'
import { bow, GOLD, IRON, L, ribbon2, spiral, tone } from './prinzipalmarkt-13-zier.ts'

const K = Math.SQRT1_2,
  /** Point of the sign: `r` out from the corner, `v` its height, `o` metres to its left as seen from the market. */
  at = (q: V2, o = 0): V3 => [L + K * (q[0] + o), -K * (q[0] - o), q[1]],
  IRONS: Paint = tone(IRON, 0.92),
  BOARD: Paint = { mat: 'lacquer', tint: '#28292b' },
  C = 0.93 // middle of the wreath
/** Round iron, seen from every side. */
const rod = (m: Mesh, l: V2[], r: number, n = 4, p = IRONS) =>
  tube(
    m,
    l.map(q => at(q)),
    r,
    n,
    p,
  )
/** Flat iron. */
const strap = (m: Mesh, l: V2[], w: number, p = IRONS) => ribbon2(m, l, w, q => at(q), p)
/** Flat leaf, seen from both sides. */
function leaf(m: Mesh, r: number, v: number, a: number, b: number, tilt: number, p = IRONS) {
  const [c, s] = [Math.cos(tilt), Math.sin(tilt)],
    l = bow(0, 0, 1, 0, 360, 6)
      .slice(0, 6)
      .map(([x, y]): V2 => [r + x * a * c - y * b * s, v + x * a * s + y * b * c])
  m.face(
    l.map(q => at(q, -0.002)),
    p,
  )
  m.face(l.map(q => at(q, 0.002)).reverse())
}

export function cornerSign(out: Part, fine: boolean) {
  const m = out.m
  if (!fine) {
    // from afar only the board and the dark ring of the wreath count
    for (const o of [0.02, -0.02]) {
      const flip = (q: V3[]) => m.face(o < 0 ? q : q.reverse(), BOARD)
      flip([at([0.5, 3.23], o), at([1.5, 3.23], o), at([1.5, 3.54], o), at([0.5, 3.54], o)])
      flip([at([0.67, 3.7], o), at([1.19, 3.7], o), at([1.28, 4.1], o), at([0.93, 4.42], o), at([0.58, 4.1], o)])
    }
    return
  }
  // the pole on the wall, the arm that springs from it, a branch upwards
  rod(
    m,
    [
      [0.03, 3.3],
      [0.03, 4.2],
      [0.04, 4.4],
      [0.095, 4.55],
      [0.19, 4.71],
    ],
    0.014,
  )
  for (const v of [3.45, 4.12]) box(m, at([0.02, v]), 0.07, 0.06, 0.03, -Math.PI / 4, IRONS, true)
  rod(
    m,
    [
      [0.19, 4.71],
      [0.35, 4.81],
      [0.505, 4.866],
      [0.69, 4.893],
      [0.85, 4.87],
      [0.98, 4.81],
      [1.06, 4.716],
      [1.08, 4.61],
      [1.03, 4.51],
      [0.95, 4.5],
    ],
    0.016,
  )
  rod(
    m,
    [
      [0.19, 4.71],
      [0.23, 4.87],
      [0.19, 5.0],
      [0.13, 5.1],
      [0.03, 5.15],
    ],
    0.011,
  )
  // small scrolls along both, each starting where the bar carries it
  for (const [r, v, a, t] of [
    [0.07, 5.2, -90, -300],
    [0.24, 5.07, -120, 300],
    [0.13, 5.02, -20, -300],
    [0.35, 4.865, -90, 300],
    [0.56, 4.935, -90, -300],
    [0.77, 4.95, -90, 300],
    [1.01, 4.865, -118, 300],
    [1.13, 4.715, 180, -300],
    [1.11, 4.54, 200, 300],
    [0.09, 4.8, -10, -300],
  ] as const)
    strap(m, spiral(r, v, 0.045, a, t, 5, 0.35), 0.014)
  // hoops from the pole with a leaf at their ends
  for (const [i, v] of [4.495, 4.24, 3.99, 3.74].entries()) {
    strap(
      m,
      [
        [0.03, v - 0.09],
        [0.07, v + 0.0],
        [0.14, v + 0.045],
        [0.21, v + 0.01],
      ],
      0.014,
    )
    leaf(m, 0.215, v - 0.03, 0.055, 0.08, 0.2, i % 2 ? GOLD : IRONS)
  }
  // the wreath: a ring open below, an upright window in it, leaves between, gilded clasps at its shoulders
  const [rx, ry, cv] = [0.45, 0.435, 3.985],
    round = (a: number): V2 => [C + rx * Math.cos((a * Math.PI) / 180), cv + ry * Math.sin((a * Math.PI) / 180)]
  rod(m, [[C + 0.277, 3.54], ...Array.from({ length: 12 }, (_, i) => round(-52 + (284 * i) / 11)), [C - 0.277, 3.54]], 0.013)
  strap(
    m,
    [
      [C + 0.26, 3.54],
      [C + 0.26, 4.2],
      [C + 0.21, 4.27],
      [C - 0.21, 4.27],
      [C - 0.26, 4.2],
      [C - 0.26, 3.54],
    ],
    0.022,
  )
  for (const s of [-1, 1]) {
    for (const v of [3.76, 3.87, 3.98, 4.09, 4.2]) {
      const x = rx * Math.sqrt(Math.max(0, 1 - ((v - cv) / ry) ** 2))
      leaf(m, C + (s * (0.26 + x)) / 2, v, ((x - 0.26) / 2) * 0.9, 0.05, s * 0.6)
    }
    strap(
      m,
      [
        [C + s * 0.21, 4.24],
        [C + s * 0.31, 4.31],
      ],
      0.07,
      GOLD,
    )
  }
  strap(m, [60, 75, 90, 105, 120].map(round), 0.05, GOLD)
  rod(
    m,
    [
      [C, 4.42],
      [C, 4.5],
    ],
    0.01,
  )
  strap(m, bow(C, 4.53, 0.032, 0, 360, 6), 0.012)
  // the pretzel: thin arms that cross, a thick belly below
  const [px, py] = [C, 3.9],
    q: V2[] = [
      [-0.09, -0.06],
      [-0.03, 0.0],
      [0.05, 0.09],
      [0.12, 0.13],
      [0.185, 0.08],
      [0.18, -0.02],
      [0.12, -0.1],
      [0, -0.14],
      [-0.12, -0.1],
      [-0.18, -0.02],
      [-0.185, 0.08],
      [-0.12, 0.13],
      [-0.05, 0.09],
      [0.03, 0.0],
      [0.09, -0.06],
    ]
  tube(
    m,
    q.map(([x, y]) => at([px + x, py + y])),
    i => 0.016 + 0.02 * Math.max(0, 1 - Math.abs(i - 7) / 3),
    5,
    GOLD,
  )
  rod(
    m,
    [
      [C, 4.26],
      [C, 4.02],
    ],
    0.006,
    3,
  )
  // the board, lettered on both sides
  box(m, at([1.0, 3.23]), 1.0, 0.03, 0.31, -Math.PI / 4, BOARD, true)
  for (const [o, b] of [
    [0.018, 45],
    [-0.018, 225],
  ])
    out.signs.push({ text: 'Backhaus am Turm', at: at([1.0, 3.385], o), bearing: b, w: 0.86, h: 0.16, kind: 'letters', fg: '#e4dccb' })
}
