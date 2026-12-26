// The gable of Prinzipalmarkt 13: three storeys of white plaster between sandstone scrolls, a string with small teeth over
// each, and a crown with ball, cross and weathercock. It is the same on both sides of its axis, so only the left half is
// written down and mirrored. It is 18 cm wider than the house: at the corner a console carries it out over the side street.
import { Part } from '../../../../../kit/landmark.ts'
import { Mesh, type V2 } from '../../../../../kit/mesh.ts'
import { lathe, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { F, reveal } from './markt-parts.ts'
import {
  ball,
  bar,
  bow,
  BRONZE,
  flat,
  fresh,
  gaps,
  IRON,
  knob,
  LEAD,
  mirrored,
  pyramid,
  ridge,
  run,
  SASH,
  SHADE,
  spiral,
  STONE,
  THIRD,
  tone,
  WHITE,
} from './prinzipalmarkt-13-zier.ts'

/** Axis of the gable and thickness of its wall. */
export const AXIS = 5.35,
  THICK = 0.36
const OUT = 0.03 // the scrolls stand a finger before the plaster
/** Outer edge of the stone on each storey, from below, and where the plaster begins. Read off photo 2226 to about 3 cm. */
const EDGE: { v0: number; v1: number; field: number; line: V2[] }[] = [
  {
    v0: 13.63,
    v1: 15.87,
    field: 1.5,
    line: [
      [0, 13.63],
      [-0.02, 13.8],
      ...bow(0.22, 14.0, 0.25, 195, 80, 4),
      [0.4, 14.3],
      [0.57, 14.38],
      [0.7, 14.51],
      [0.75, 14.64],
      [0.64, 14.68],
      [0.58, 14.79],
      [0.68, 14.9],
      [0.8, 14.92],
      [0.98, 15.0],
      [1.12, 15.15],
      [1.21, 15.33],
      [1.24, 15.46],
      ...bow(1.17, 15.66, 0.21, 265, 115, 5),
      [1.12, 15.87],
    ],
  },
  {
    v0: 16.03,
    v1: 18.21,
    field: 2.63,
    line: [
      [1.38, 16.03],
      ...bow(1.47, 16.28, 0.24, 215, 70, 5),
      [1.64, 16.42],
      [1.73, 16.36],
      [1.8, 16.48],
      [1.9, 16.69],
      [2.03, 16.85],
      [2.2, 16.96],
      [2.2, 17.14],
      [2.43, 17.14],
      [2.43, 17.78],
      ...bow(2.32, 17.97, 0.2, 265, 100, 5),
      [2.32, 18.21],
    ],
  },
  {
    v0: 18.42,
    v1: 20.74,
    field: 4.3,
    line: [
      [2.78, 18.42],
      [2.62, 18.54],
      ...bow(2.78, 18.72, 0.23, 195, 70, 4),
      [3.03, 18.8],
      [3.22, 18.72],
      [3.38, 18.75],
      [3.54, 18.87],
      [3.68, 19.03],
      [3.78, 19.2],
      [3.6, 19.22],
      ...bow(3.58, 19.4, 0.18, 230, 60, 4),
      [3.78, 19.5],
      [3.78, 19.78],
      [4.05, 19.78],
      [4.05, 20.3],
      ...bow(3.97, 20.48, 0.2, 265, 100, 5),
      [3.98, 20.74],
    ],
  },
]
/** Strings between the storeys: height of the lower and the upper edge, how far they stand out, and their outer end. */
const STRINGS: [v0: number, v1: number, out: number, end: number][] = [
  [13.42, 13.63, 0.12, 0],
  [15.86, 16.03, 0.1, 1.0],
  [18.2, 18.42, 0.12, 2.09],
  [20.73, 20.95, 0.14, 3.74],
]
const PROFILE = (v0: number, v1: number, p: number): V2[] => {
  const h = v1 - v0
  return [
    [0, v0],
    [p * 0.25, v0 + 0.01],
    [p * 0.25, v0 + h * 0.24],
    [p * 0.45, v0 + h * 0.28],
    [p * 0.45, v0 + h * 0.6],
    [p * 0.85, v0 + h * 0.68],
    [p, v0 + h * 0.8],
    [p, v0 + h * 0.92],
    [0, v1 + 0.015],
  ]
}
const LOOK: WindowLook = {
  w: 1,
  h: 2,
  sill: 0,
  sashes: 2,
  transom: 0,
  bars: [1, 1],
  frame: SASH,
  fw: 0.09,
  deep: 0.25,
  arch: 0,
  room: 'office',
}
const box4 = (u0: number, v0: number, u1: number, v1: number): V2[] => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
]
/** Windows of the gable: outer edge of the stone frame and the openings in it. */
const WINDOWS: { frame: [number, number, number, number]; holes: [number, number, number, number][]; sashes: number; rail?: number }[] = [
  ...[2.06, 4.61, 7.18].map(u => ({
    frame: [u, 13.41, u + 1.565, 15.58] as [number, number, number, number],
    holes: [[u + 0.17, 13.58, u + 1.395, 15.41] as [number, number, number, number]],
    sashes: 2,
  })),
  {
    frame: [3.79, 16.7, 6.93, 18.21],
    holes: [
      [3.96, 16.87, 4.73, 18.03],
      [4.93, 16.87, 5.71, 18.03],
      [5.93, 16.87, 6.72, 18.03],
    ],
    sashes: 2,
    rail: 0.38,
  },
  { frame: [4.8, 19.08, 5.95, 20.54], holes: [[4.95, 19.27, 5.73, 20.37]], sashes: 2 },
]

/** The left half of the stone work. */
function half(m: Mesh) {
  for (const e of EDGE) {
    const p = tone(STONE, 1)
    flat(m, [[e.field, e.v0], [e.field, e.v1], ...[...e.line].reverse()], OUT, p)
    // its back shows over the roof
    m.face([[AXIS, e.v0], [AXIS, e.v1], ...[...e.line].reverse()].map(q => F.at(q[0], q[1], -THICK)).reverse(), tone(STONE, 0.9))
    // through the wall to its back
    m.paint(tone(STONE, 0.93))
    for (let i = 0; i + 1 < e.line.length; i++) {
      const [a, b] = [e.line[i], e.line[i + 1]]
      m.face([F.at(...b, -THICK), F.at(...a, -THICK), F.at(...a, OUT), F.at(...b, OUT)])
    }
    m.face([F.at(e.field, e.v0, OUT), F.at(e.field, e.v0, 0), F.at(e.field, e.v1, 0), F.at(e.field, e.v1, OUT)])
  }
  const strap = tone(STONE, 1.05),
    eye = (u: number, v: number, r: number) => knob(m, u, v, r, OUT, 0.045, tone(STONE, 1.05), 7),
    line = (l: V2[], w: number | ((k: number) => number) = 0.09, h = 0.04) => ridge(m, l, w, h, strap, OUT)
  // first storey: a scroll that lies on the block, a slab, a scroll that carries the next string
  line([[0.93, 14.62], [0.88, 14.45], [0.75, 14.28], [0.56, 14.17], [0.36, 14.13], ...spiral(0.21, 13.98, 0.17, 60, 430, 7)], 0.075)
  line(
    [
      [0.8, 14.66],
      [0.76, 14.5],
      [0.62, 14.36],
      [0.42, 14.26],
      [0.22, 14.21],
      [0.06, 14.13],
      [0.01, 13.98],
      [0.06, 13.84],
    ],
    0.05,
    0.025,
  )
  eye(0.21, 13.98, 0.06)
  bar(m, F, 0.66, 14.86, 1.5, 14.92, OUT, OUT + 0.045, strap)
  bar(m, F, 0.72, 14.62, 1.5, 14.67, OUT, OUT + 0.03, strap)
  line([[1.05, 14.93], [1.24, 15.08], [1.35, 15.28], [1.38, 15.48], [1.35, 15.68], ...spiral(1.18, 15.65, 0.15, 65, 400, 6)], 0.075)
  eye(1.18, 15.65, 0.055)
  // second storey
  line([[1.95, 16.1], [1.78, 16.09], ...spiral(1.47, 16.28, 0.2, -55, -480, 7)], 0.07)
  line([[1.66, 16.2], [1.8, 16.35], [1.92, 16.58], [2.06, 16.76], [2.22, 16.87], ...spiral(2.31, 16.74, 0.14, 70, -430, 7)], 0.075)
  eye(1.47, 16.28, 0.06)
  eye(2.31, 16.74, 0.05)
  bar(m, F, 2.2, 17.08, 2.63, 17.14, OUT, OUT + 0.04, strap)
  line([[2.56, 17.3], [2.56, 17.9], [2.5, 18.07], [2.36, 18.13], ...spiral(2.32, 17.97, 0.14, 95, 400, 6)], 0.07)
  eye(2.32, 17.97, 0.05)
  // third storey
  line(
    [[4.08, 19.22], [3.95, 18.98], [3.74, 18.74], [3.46, 18.58], [3.14, 18.52], [2.86, 18.54], ...spiral(2.78, 18.72, 0.17, 255, -420, 7)],
    0.085,
  )
  line(
    [
      [3.78, 19.18],
      [3.6, 18.93],
      [3.38, 18.79],
      [3.2, 18.76],
    ],
    0.05,
    0.025,
  )
  eye(2.78, 18.72, 0.055)
  bar(m, F, 3.66, 19.44, 4.3, 19.5, OUT, OUT + 0.045, strap)
  line([[4.3, 19.29], [3.8, 19.29], ...spiral(3.58, 19.4, 0.13, -40, -400, 6)], 0.06)
  eye(3.58, 19.4, 0.045)
  line([[4.2, 19.95], [4.2, 20.4], [4.14, 20.57], [4.0, 20.62], ...spiral(3.97, 20.48, 0.13, 95, 400, 6)], 0.07)
  eye(3.97, 20.48, 0.045)

  // the block at the foot: a plinth, two cut stones and strapwork between them
  flat(m, box4(0, THIRD, 1.5, 13.43), OUT, STONE)
  m.face([F.at(1.5, THIRD, OUT), F.at(1.5, THIRD, 0), F.at(1.5, 13.63, 0), F.at(1.5, 13.63, OUT)])
  bar(m, F, 0, THIRD, 1.52, 12.94, OUT, OUT + 0.025, tone(STONE, 0.98))
  for (const u of [0.03, 1.31]) pyramid(m, u, 13.0, u + 0.16, 13.37, OUT + 0.004, 0.035, tone(STONE, 1.04))
  const work = tone(STONE, 1.02),
    d = OUT + 0.028,
    b = (u0: number, v0: number, u1: number, v1: number) => bar(m, F, u0, v0, u1, v1, OUT, d, work)
  for (const s of [0, 1]) {
    // from the middle outwards: a clasp, a hook up and one down, a strap with square ears
    const x = (u: number) => (s ? 1.5 - u : u),
      B = (u0: number, v0: number, u1: number, v1: number) => b(Math.min(x(u0), x(u1)), v0, Math.max(x(u0), x(u1)), v1)
    B(0.3, 13.3, 0.7, 13.35)
    B(0.3, 13.24, 0.36, 13.3)
    B(0.27, 13.04, 0.33, 13.2)
    B(0.33, 13.04, 0.47, 13.09)
    B(0.47, 13.04, 0.53, 13.24)
    B(0.59, 13.09, 0.65, 13.3)
    B(0.6, 13.03, 0.7, 13.08)
  }
  ridge(m, bow(0.75, 13.19, 0.1, 0, 360, 8), 0.045, 0.03, work, OUT)
  knob(m, 0.75, 13.19, 0.06, OUT, 0.05, tone(STONE, 1.06), 8)

  // the crown: a small scroll beside the arch
  const top: V2[] = [
    [4.3, 20.95],
    [4.3, 21.06],
    [4.42, 21.08],
    ...bow(4.5, 21.25, 0.18, 215, 60, 5),
    [4.64, 21.36],
    [4.7, 21.5],
    ...bow(5.35, 21.32, 0.65, 157, 90, 5),
  ]
  flat(m, [[AXIS, 20.95], ...[...top].reverse()], OUT, STONE)
  m.face([[AXIS, 20.95], ...[...top].reverse()].map(q => F.at(q[0], q[1], -THICK)).reverse(), tone(STONE, 0.9))
  m.paint(tone(STONE, 0.93))
  for (let i = 0; i + 1 < top.length; i++)
    m.face([F.at(...top[i + 1], -THICK), F.at(...top[i], -THICK), F.at(...top[i], OUT), F.at(...top[i + 1], OUT)])
  bar(m, F, 4.3, 20.95, AXIS, 21.06, OUT, OUT + 0.035, STONE)
  line([[4.86, 21.08], [4.82, 21.35], ...bow(5.35, 21.32, 0.5, 168, 90, 6)], 0.09, 0.045)
  line([[4.68, 21.2], ...spiral(4.5, 21.25, 0.13, -20, 400, 6)], 0.055)
  eye(4.5, 21.25, 0.045)
}

export function gable(out: Part, fine: boolean) {
  const m = out.m,
    at = (l: readonly V2[], d = 0) => l.map(q => F.at(q[0], q[1], d)),
    fields: [number, number, number, number][] = EDGE.map((e, i) => [e.field, i ? e.v0 : THIRD, 2 * AXIS - e.field, e.v1])
  out.hit.face(
    at([
      [0, THIRD],
      [10.7, THIRD],
      [10.7, 13.6],
      [6.5, 21.4],
      [4.2, 21.4],
      [0, 13.6],
    ]),
  )
  if (!fine) {
    const rough = (e: (typeof EDGE)[number]): V2[] => [
      [e.line[0][0], e.v0],
      e.line[Math.round(e.line.length * 0.45)],
      [e.line[e.line.length - 1][0], e.v1],
    ]
    for (const [i, e] of EDGE.entries()) {
      const l = rough(e),
        r = [...l].reverse().map((q): V2 => [2 * AXIS - q[0], q[1]])
      flat(m, [...l, ...r], 0, STONE)
      m.face(at([...l, ...r], -THICK), STONE)
      const [a, b, c, d] = fields[i]
      F.panel(m, a, b, c, d, 0.012, WHITE)
      m.paint(STONE)
      for (const s of [l, r.map((q): V2 => q)])
        for (let k = 0; k + 1 < s.length; k++)
          m.face([F.at(...s[k + 1], -THICK), F.at(...s[k], -THICK), F.at(...s[k], 0), F.at(...s[k + 1], 0)])
    }
    flat(m, box4(0, THIRD, 1.5, 13.63), 0.012, STONE)
    flat(m, box4(9.2, THIRD, 10.7, 13.63), 0.012, STONE)
    m.face([F.at(10.7, THIRD, 0.012), F.at(10.7, THIRD, -THICK), F.at(10.7, 13.63, -THICK), F.at(10.7, 13.63, 0.012)])
    flat(
      m,
      [
        [4.35, 20.95],
        [6.35, 20.95],
        [6.3, 21.4],
        [5.9, 21.75],
        [5.35, 21.97],
        [4.8, 21.75],
        [4.4, 21.4],
      ],
      0,
      STONE,
    )
    for (const [v0, v1, p, u] of STRINGS.slice(1))
      run(
        m,
        [
          [u, 0],
          [2 * AXIS - u, 0],
        ],
        [
          [0, v0],
          [p, v1 - 0.03],
          [0, v1],
        ],
        0,
        tone(STONE, 0.8),
        [false, false],
      )
    for (const w of WINDOWS) {
      F.panel(m, ...w.frame, 0.024, STONE)
      for (const h of w.holes) out.panes.add(F, ...h, 0.04, LOOK, 0.4)
    }
    return
  }

  // plaster with holes for the windows
  fields.forEach((f, i) => {
    const w = WINDOWS.filter(e => e.frame[1] > f[1] && e.frame[3] <= f[3] + 0.02 && e.frame[1] < f[3])
    fresh(m, () =>
      m.face(
        at(box4(...f)),
        WHITE,
        w.flatMap(e => e.holes.map(h => at(box4(...h)))),
      ),
    )
    for (const e of w) {
      flat(
        m,
        box4(...e.frame),
        0.014,
        STONE,
        e.holes.map(h => box4(...h)),
      )
      for (const h of e.holes) {
        reveal(m, box4(...h), 0.25, tone(STONE, 0.97), 0.014)
        out.panes.add(
          F,
          ...h,
          -0.24,
          { ...LOOK, w: h[2] - h[0], h: h[3] - h[1], sashes: e.sashes, fw: i === 0 ? 0.1 : 0.085 },
          (h[0] * 0.37 + h[1]) % 1,
        )
        if (!e.rail) continue
        // thin iron rails keep the flower boxes from falling
        for (const v of [0.03, e.rail]) F.block(m, h[0], h[1] + v - 0.009, h[2], h[1] + v + 0.009, -0.05, -0.032, IRON)
        for (let k = 1; k < 5; k++)
          F.panel(
            m,
            h[0] + ((h[2] - h[0]) * k) / 5 - 0.006,
            h[1] + 0.03,
            h[0] + ((h[2] - h[0]) * k) / 5 + 0.006,
            h[1] + e.rail,
            -0.034,
            IRON,
          )
      }
      if (i === 0) out.stain('sill', F, e.frame[0], e.frame[1] - 0.4, e.frame[2], e.frame[1], 0.2)
    }
  })
  // stone work, left and mirrored right
  const left = new Mesh()
  left.solid = false
  half(left)
  m.append(left)
  mirrored(m, left, AXIS)
  m.face([F.at(10.7, THIRD, OUT), F.at(10.7, THIRD, -THICK), F.at(10.7, 13.63, -THICK), F.at(10.7, 13.63, OUT)], STONE)
  m.face([F.at(0, THIRD, -THICK), F.at(0, THIRD, OUT), F.at(0, 13.63, OUT), F.at(0, 13.63, -THICK)], STONE)

  // strings between the storeys; they turn round the edge and run back to the roof
  for (const [i, [v0, v1, p, u]] of STRINGS.entries()) {
    const ways: V2[][] = i
        ? [
            [
              [u, THICK],
              [u, 0],
              [2 * AXIS - u, 0],
              [2 * AXIS - u, THICK],
            ],
          ]
        : [
            [
              [0, THICK],
              [0, 0],
              [1.54, 0],
            ],
            [
              [2 * AXIS - 1.54, 0],
              [2 * AXIS, 0],
              [2 * AXIS, THICK],
            ],
          ],
      h = v1 - v0
    // the string is longer than the stones under it are wide: closed below and above
    if (i) {
      m.face([F.at(u, v0, -THICK), F.at(2 * AXIS - u, v0, -THICK), F.at(2 * AXIS - u, v0, 0), F.at(u, v0, 0)], tone(STONE, 0.9))
      m.face([F.at(u, v1, 0), F.at(2 * AXIS - u, v1, 0), F.at(2 * AXIS - u, v1, -THICK), F.at(u, v1, -THICK)], LEAD)
    }
    for (const w of ways) {
      run(m, w, PROFILE(v0, v1, p), 0, tone(STONE, 0.96))
      if (i < 2) gaps(m, w, { step: 0.1, w: 0.036, d: p * 0.45 + 0.003, v0: v0 + h * 0.33, v1: v0 + h * 0.56 }, SHADE)
    }
  }
  for (const [a, b, v] of [
    [1.5, 9.2, 15.86],
    [2.63, 8.07, 18.2],
    [4.3, 6.4, 20.73],
  ])
    out.stain('ledge', F, a, v - 0.4, b, v, 0.2)

  // ball, cross and weathercock
  const c = F.at(AXIS, 0, -THICK / 2)
  lathe(
    m,
    c,
    [
      [0.05, 21.94],
      [0.05, 22.1],
    ],
    7,
    STONE,
  )
  ball(m, [c[0], c[1], 22.22], 0.14, BRONZE, 10)
  const iron = (a: V2, b: V2, r = 0.014) => tube(m, [F.at(a[0], a[1], -THICK / 2), F.at(b[0], b[1], -THICK / 2)], r, 4, IRON)
  iron([AXIS, 22.3], [AXIS, 23.35], 0.016)
  iron([AXIS - 0.34, 22.78], [AXIS + 0.34, 22.78])
  const ring = bow(AXIS, 22.78, 0.165, 0, 360, 12)
  for (let i = 0; i + 1 < ring.length; i++) iron(ring[i], ring[i + 1], 0.011)
  m.paint(IRON)
  const plate = (l: V2[]) => {
    const q = l.map(e => F.at(e[0], e[1], -THICK / 2))
    m.face(q)
    m.face([...q].reverse())
  }
  for (const [u, v, a] of [
    [AXIS - 0.34, 22.78, 0],
    [AXIS + 0.34, 22.78, 2],
    [AXIS, 22.5, 1],
    [AXIS, 23.08, 3],
  ]) {
    // little arrow heads at the ends of the cross
    const w = [
      [-0.05, 0],
      [0.03, -0.045],
      [0.03, 0.045],
    ].map(
      ([x, y]): V2 =>
        [
          [u + x, v + y],
          [u - y, v + x],
          [u - x, v - y],
          [u + y, v - x],
        ][a] as readonly number[] as V2,
    )
    plate(w)
  }
  plate([
    [5.17, 23.33],
    [5.3, 23.3],
    [5.42, 23.31],
    [5.5, 23.38],
    [5.55, 23.5],
    [5.6, 23.52],
    [5.55, 23.58],
    [5.49, 23.6],
    [5.45, 23.5],
    [5.33, 23.44],
    [5.24, 23.55],
    [5.13, 23.55],
  ])
}
