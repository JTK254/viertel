// The old royal stables (Marstall) on the north side of the palace forecourt, about 1900, today university institutes.
// Seen from the square: x runs from the west pavilion (−) to the east pavilion (+), the front looks to −y.
// Outline from the official survey, roof heights from the laser survey, everything else counted and measured in photos.
import {
  band,
  dormer,
  front,
  GOLD,
  hole,
  holeOf,
  IRON,
  lump,
  mould,
  relief,
  STONE,
  stoneWindow,
  vase,
  wall,
  type Opening,
} from '../../../../../kit/classical.ts'
import { landmark, Part, type Context } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, sweep, tube } from '../../../../../kit/shapes.ts'

const BRICK: Paint = { mat: 'brick', tint: '#98634a' },
  ASHLAR: Paint = { mat: 'dressed', tint: '#c0a477' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#3b3937' },
  WHITE: Paint = { mat: 'paint', tint: '#ecebe4' }
const COPPER: Paint = { mat: 'copper', tint: '#7fae9b' },
  GUTTER: Paint = { mat: 'paint', tint: '#2f3231' },
  TRIM: Paint = { mat: 'stone', tint: '#c3a87c' }
/** Middle of the front: door, great window and gable stand on this line. */ const C = -0.24
/** Heights: string course, top of the walls, break of the mansard roof. */ const Z = { course: 2.4, eaves: 11.1, brk: 14.1 }

/** The house without its low hall, counter-clockwise, with cut corners instead of rounded ones. */
const PLAN: V2[] = [
  [-30.39, -2.05],
  [-29.35, -3.1],
  [-24.35, -3.1],
  [-23.35, -2.17],
  [-6.88, -2.17],
  [-6.88, -2.84],
  [6.38, -2.84],
  [6.38, -2.17],
  [22.85, -2.17],
  [23.85, -3.1],
  [28.9, -3.1],
  [29.94, -2.05],
  [29.94, 13.1],
  [28.88, 14.2],
  [28.88, 24.15],
  [29.8, 25.2],
  [29.78, 54.6],
  [28.8, 55.6],
  [14.4, 55.6],
  [13.42, 54.7],
  [13.42, 24.8],
  [14.5, 23.8],
  [19.66, 23.8],
  [19.66, 13.98],
  [6.16, 14.05],
  [6.16, 15.4],
  [5.2, 16.32],
  [-6, 16.36],
  [-6.98, 15.5],
  [-6.98, 14.1],
  [-28.83, 14.22],
  [-30.3, 13],
]
/** The same without the arches of the pavilions and the middle, where cornice and gutter stop. */
const CORNICE: V2[][] = [
  [[-25.03, -3.1], ...PLAN.slice(2, 5)],
  [...PLAN.slice(7, 10), [24.55, -3.1]],
  [[28.19, -3.1], ...PLAN.slice(10), ...PLAN.slice(0, 2), [-28.67, -3.1]],
]
/** The lower roof: steep, slightly hollow, [distance from the wall, height]. */
const SLOPE: V2[] = [
  [0.42, 11.12],
  [0.1, 11.36],
  [-0.22, 11.8],
  [-0.52, 12.5],
  [-0.78, 13.3],
  [-0.95, 14],
]
const inset = (z: number) => {
  for (let i = 0; i + 1 < SLOPE.length; i++) {
    const [a, b] = [SLOPE[i], SLOPE[i + 1]]
    if (z <= b[1]) return a[0] + ((b[0] - a[0]) * Math.max(0, z - a[1])) / (b[1] - a[1])
  }
  return -0.95
}
const len = (a: V2, b: V2) => Math.hypot(b[0] - a[0], b[1] - a[1])
/** Bows between straight pieces: x and height for angles a0 to a1 of an ellipse. */
const arc = (cx: number, cz: number, rx: number, rz: number, a0: number, a1: number, n: number): V2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180
    return [cx + Math.cos(a) * rx, cz + Math.sin(a) * rz]
  })

function stables({ fine }: Context): Part {
  const out = new Part(),
    m = out.m
  // ---- everything that repeats
  const grille = (w: number, h: number) => {
    const p = new Part()
    if (fine) {
      for (let i = 0; i < 5; i++) box(p.m, [-w / 2 + ((i + 0.5) * w) / 5, 0.05, 0.04], 0.022, 0.022, h - 0.08, 0, WHITE)
      for (const z of [0.35, h - 0.4]) box(p.m, [0, 0.05, z], w, 0.03, 0.03, 0, WHITE, true)
    }
    return p
  }
  const low = stoneWindow(
    { w: 1.02, h: 1.8, surround: 0.02, proud: 0.01, sill: 0, transom: 0, bars: [2, 4], deep: 0.26, trim: ASHLAR, room: 'dark' },
    fine,
  ).put(grille(1.02, 1.8), [0, 0, 0])
  const sill = (p: Part, w: number) => {
    if (fine) for (const s of [-1, 1]) front().block(p.m, s * (w / 2 - 0.22) - 0.09, -0.36, s * (w / 2 - 0.22) + 0.09, -0.13, 0, 0.11, TRIM)
    return p
  }
  const first = sill(
      stoneWindow({ w: 1.24, h: 2.32, surround: 0.24, proud: 0.04, transom: 0.66, bars: [3, 6], key: true, trim: TRIM }, fine),
      1.9,
    ),
    second = stoneWindow({ w: 1.24, h: 2.45, arch: 0.17, surround: 0.24, proud: 0.04, transom: 0.68, bars: [3, 6], trim: TRIM }, fine)
  const slim = stoneWindow(
      { w: 0.72, h: 2.07, surround: 0.2, proud: 0.04, sashes: 1, transom: 0.66, bars: [2, 5], key: true, trim: TRIM },
      fine,
    ),
    slimUp = stoneWindow({ w: 0.74, h: 2.5, surround: 0.2, proud: 0.04, sashes: 1, transom: 0.7, bars: [2, 6], trim: TRIM }, fine)
  const wide = sill(
      stoneWindow({ w: 2.28, h: 2.33, surround: 0.26, proud: 0.05, sashes: 4, transom: 0.66, bars: [2, 6], key: true, trim: TRIM }, fine),
      2.9,
    ),
    bow = stoneWindow(
      { w: 2.22, h: 2.6, arch: 0.85, surround: 0.3, proud: 0.06, sashes: 3, transom: 0.6, bars: [2, 6], key: true, trim: TRIM },
      fine,
    )
  if (fine) front().block(wide.m, -0.09, 0, 0.09, 2.33, -0.2, 0.02, TRIM)
  const top = dormer(
    { w: 1.07, h: 1.3, e: 0.23, back: z => 0.35 - inset(12.1 + z), slate: SLATE, bars: [3, 4], trim: { mat: 'paint', tint: '#d9cdb0' } },
    fine,
  )
  const at = (u: number, v: number, part: Part, w: number, h: number, arch = 0): Opening => ({ u, v, part, ring: holeOf(w, h, arch) })
  const axis = (u: number): Opening[] => [at(u, 0.1, low, 1.02, 1.8), at(u, 3.54, first, 1.24, 2.32), at(u, 7.5, second, 1.24, 2.45, 0.17)],
    pair = (u: number): Opening[] => [
      at(u - 1.03, 0.1, low, 1.02, 1.8),
      at(u + 1.03, 0.1, low, 1.02, 1.8),
      at(u, 3.55, wide, 2.28, 2.33),
      at(u, 7.66, bow, 2.22, 2.6, 0.85),
    ]
  /** Sunk field in the stone between two windows of an axis. */
  const field = (f: Face, u: number, w: number) => {
    if (fine) {
      f.block(m, u - w / 2, 6.3, u + w / 2, 7.05, 0, 0.035, TRIM)
      f.panel(m, u - w / 2 + 0.09, 6.39, u + w / 2 - 0.09, 6.96, 0.04, ASHLAR)
    }
  }
  const roofed = (f: Face, us: number[]) => {
    for (const u of us) out.on(f, top, u, 12.1, -0.35)
  }

  // ---- the front: stone with brick between the axes, pavilions at both ends
  for (const s of [-1, 1]) {
    const W = (a: V2, b: V2): [V2, V2] =>
        s < 0
          ? [a, b]
          : [
              [2 * C - b[0], b[1]],
              [2 * C - a[0], a[1]],
            ],
      us = [1.43, 4.23, 7.03, 9.83, 12.63, 15.43],
      [a, b] = W([-23.35, -2.17], [-6.88, -2.17]),
      L = len(a, b),
      u = (x: number) => (s < 0 ? x : L - x),
      f = wall(
        out,
        a,
        b,
        0,
        Z.eaves,
        ASHLAR,
        us.flatMap(x => axis(u(x))),
        fine,
      )
    for (let i = 0; i <= us.length; i++) {
      const l = i ? us[i - 1] + 0.91 : 0.06,
        r = i < us.length ? us[i] - 0.91 : L - 0.1
      if (r - l > 0.15) f.panel(m, Math.min(u(l), u(r)), 3.97, Math.max(u(l), u(r)), 9.66, 0.012, BRICK)
    }
    for (const x of us) field(f, u(x), 1.7)
    roofed(f, us.map(u))
    // pavilion: rounded stone corners, a brick field and a cornice that jumps up over the great window
    const [p, q] = W([-29.35, -3.1], [-24.35, -3.1]),
      g = wall(out, p, q, 0, Z.eaves, ASHLAR, pair(2.5), fine),
      k = 1.79,
      A = arc(2.5, 11, k, 1.05, 180, 0, fine ? 14 : 6),
      rise = (d: number): V2[] => [
        [2.5 - k - d, 11],
        ...A.map(v => [2.5 + (v[0] - 2.5) * (1 + d / k), 11 + (v[1] - 11) * (1 + d / 1.05)] as V2),
        [2.5 + k + d, 11],
      ]
    const G = new Face(g.at(0, 0, 0.012), g.n, g.t),
      field2: V2[] = [
        [2.5 - k, 3.97],
        [1.05, 3.97],
        [1.05, 7.2],
        [3.95, 7.2],
        [3.95, 3.97],
        [2.5 + k, 3.97],
        [2.5 + k, 11],
        ...[...A].reverse().slice(1, -1),
        [2.5 - k, 11],
      ]
    m.face(A.map(v => g.at(v[0], v[1])).reverse(), ASHLAR)
    m.face(
      field2.map(v => G.at(v[0], v[1])),
      BRICK,
      fine ? [hole(G, 2.5, 7.36, 2.76, 3.16, 1.1)] : [],
    )
    if (fine) {
      field(g, 2.5, 2.7)
      g.block(m, 1.85, 10.95, 3.15, 11.75, 0.01, 0.09, TRIM)
      lump(m, g.at(2.5, 11.8, 0.1), 0.2, TRIM, 1, 4, 7)
      mould(
        m,
        g,
        rise(0),
        [
          [0, 0],
          [0.1, 0.03],
          [0.1, 0.14],
          [0.26, 0.2],
          [0.44, 0.3],
          [0.46, 0.42],
          [-0.3, 0.5],
        ],
        TRIM,
      )
    } else
      mould(
        m,
        g,
        rise(0),
        [
          [0, 0],
          [0.42, 0.2],
          [0.42, 0.4],
          [-0.3, 0.5],
        ],
        TRIM,
      )
    m.paint(SLATE)
    for (let i = 0; i + 1 < A.length; i++) {
      const [v, w] = [rise(0.42)[i + 1], rise(0.42)[i + 2]]
      m.face([g.at(v[0], v[1] + 0.04, 0.3), g.at(w[0], w[1] + 0.04, 0.3), g.at(w[0], w[1] + 0.5, -1.6), g.at(v[0], v[1] + 0.5, -1.6)])
    } // the roof bulges over it
    for (const [c, d] of [
      [
        [-30.39, -2.05],
        [-29.35, -3.1],
      ],
      [
        [-24.35, -3.1],
        [-23.35, -2.17],
      ],
    ] as [V2, V2][]) {
      const [v, w] = W(c, d),
        h = wall(out, v, w, 0, Z.eaves, ASHLAR, [], fine)
      if (fine) {
        const mid = h.at(len(v, w) / 2, 0, -0.42)
        lathe(
          m,
          [mid[0], mid[1], Z.course],
          [
            [0.86, 0],
            [0.86, 8.1],
          ],
          20,
          ASHLAR,
        )
        lathe(
          m,
          [mid[0], mid[1], 0],
          [
            [0.92, 0],
            [0.92, Z.course],
          ],
          20,
          ASHLAR,
        )
      }
    }
    // narrow axis beside the middle
    const [x, y] = W([-6.88, -2.84], [-3.95, -2.84]),
      h = wall(
        out,
        x,
        y,
        0,
        11.6,
        ASHLAR,
        [
          at(s < 0 ? 1.72 : 1.21, 0.1, low, 1.02, 1.8),
          at(s < 0 ? 1.72 : 1.21, 3.9, slim, 0.72, 2.07),
          at(s < 0 ? 1.72 : 1.21, 7.4, slimUp, 0.74, 2.5),
        ],
        fine,
      ),
      n = s < 0 ? 1.72 : 1.21
    for (const e of [-1, 1]) h.panel(m, n + (e < 0 ? -0.79 : 0.57), 3.85, n + (e < 0 ? -0.57 : 0.79), 10.3, 0.012, BRICK)
    for (const [c, d] of [
      [6.24, 7.26],
      [10.1, 10.32],
    ])
      h.panel(m, n - 0.57, c, n + 0.57, d, 0.012, BRICK)
    wall(out, ...W([-6.88, -2.17], [-6.88, -2.84]), 0, 11.6, ASHLAR, [], fine)
    if (fine)
      for (const v of [-4.3, -6.98])
        tube(
          m,
          [
            [C + s * (v - C) * -1, v < -5 ? -2.32 : -2.98, 0],
            [C + s * (v - C) * -1, v < -5 ? -2.32 : -2.98, 11.2],
          ],
          0.06,
          7,
          GUTTER,
        )
    out.put(vase(2.15, TRIM, fine, 3), [C + s * 3.75, -2.5, 11.98])
    out.put(vase(2.05, TRIM, fine, 5), [C + s * 6.2, -2.4, 11.98])
    for (const v of [3.75, 6.2]) box(m, [C + s * v, -2.45, 11.55], 0.62, 0.62, 0.45, 0, TRIM)
  }
  middle(out, fine)

  // ---- the other sides: brick, stone frames, the same rows
  const brick = (
    a: V2,
    b: V2,
    n: number,
    o: { corner?: boolean; from?: number; to?: number; two?: boolean; roof?: boolean; z?: number } = {},
  ) => {
    const L = len(a, b),
      from = o.from ?? 0.4,
      to = o.to ?? L - 0.4,
      us = Array.from({ length: n }, (_, i) => from + ((to - from) * (i + 0.5)) / n),
      f = wall(
        out,
        a,
        b,
        o.z ?? 0,
        Z.eaves,
        BRICK,
        us.flatMap(u => (o.two ? pair(u) : axis(u)).filter(h => h.v > (o.z ?? 0))),
        fine,
      )
    if (o.corner !== false) for (const u of [0, L - 0.55]) f.panel(m, u, Z.course, u + 0.55, 10.2, 0.014, ASHLAR)
    if (o.roof !== false) roofed(f, us)
    return f
  }
  brick([29.94, -2.05], [29.94, 4.2], 1, { two: true })
  brick([29.94, 4.2], [29.94, 8.2], 1, { two: true, roof: false })
  brick([29.94, 8.2], [29.94, 13.1], 1, { two: true })
  brick([28.88, 14.2], [28.88, 24.15], 3)
  brick([29.8, 25.2], [29.78, 35.3], 3, { corner: false })
  brick([29.78, 35.3], [29.78, 44.9], 3)
  brick([29.78, 44.9], [29.78, 54.6], 3, { corner: false })
  brick([28.8, 55.6], [14.4, 55.6], 4, { roof: false })
  brick([13.42, 54.7], [13.42, 45.8], 3)
  brick([13.42, 45.8], [13.42, 33.5], 4, { corner: false, z: 6.5 })
  brick([13.42, 33.5], [13.42, 24.8], 3)
  brick([14.5, 23.8], [19.66, 23.8], 1, { corner: false })
  brick([19.66, 23.8], [19.66, 13.98], 3, { corner: false })
  brick([19.66, 13.98], [6.16, 14.05], 5, { corner: false })
  brick([5.2, 16.32], [-6, 16.36], 4, { from: 1.4, to: 9.8 })
  brick([-6.98, 14.1], [-23.4, 14.2], 6, { corner: false })
  brick([-23.4, 14.2], [-28.83, 14.22], 1, { two: true })
  brick([-30.3, 13], [-30.35, 8.1], 1, { two: true })
  brick([-30.35, 8.1], [-30.36, 4.1], 1, { two: true, roof: false })
  brick([-30.36, 4.1], [-30.39, -2.05], 1, { two: true })
  for (const [a, b] of [
    [
      [29.94, 13.1],
      [28.88, 14.2],
    ],
    [
      [28.88, 24.15],
      [29.8, 25.2],
    ],
    [
      [29.78, 54.6],
      [28.8, 55.6],
    ],
    [
      [14.4, 55.6],
      [13.42, 54.7],
    ],
    [
      [13.42, 24.8],
      [14.5, 23.8],
    ],
    [
      [6.16, 14.05],
      [6.16, 15.4],
    ],
    [
      [6.16, 15.4],
      [5.2, 16.32],
    ],
    [
      [-6, 16.36],
      [-6.98, 15.5],
    ],
    [
      [-6.98, 15.5],
      [-6.98, 14.1],
    ],
    [
      [-28.83, 14.22],
      [-30.3, 13],
    ],
  ] as [V2, V2][])
    wall(out, a, b, 0, Z.eaves, ASHLAR, [], fine)

  // ---- mouldings and roof
  const back: V2[] = [...PLAN.slice(7), ...PLAN.slice(0, 5)],
    string: V2[] = [
      [0, -0.06],
      [0.09, 0],
      [0.09, 0.1],
      [0, 0.2],
    ]
  if (fine) {
    sweep(
      m,
      PLAN,
      [
        [0.06, 0],
        [0.06, 0.5],
        [0, 0.56],
      ],
      0,
      ASHLAR,
      true,
    )
    sweep(m, back, string, Z.course, TRIM)
    for (const s of [-1, 1])
      sweep(
        m,
        s < 0
          ? [
              [-6.88, -2.17],
              [-6.88, -2.84],
              [C - 2.2, -2.84],
            ]
          : [
              [C + 2.2, -2.84],
              [6.38, -2.84],
              [6.38, -2.17],
            ],
        string,
        3.42,
        TRIM,
      )
  }
  const crown: V2[] = fine
    ? [
        [0, 10.05],
        [0.05, 10.08],
        [0.05, 10.2],
        [0.02, 10.24],
        [0.02, 10.62],
        [0.1, 10.68],
        [0.12, 10.78],
        [0.32, 10.88],
        [0.36, 11.02],
        [0.42, 11.08],
      ]
    : [
        [0, 10.1],
        [0.03, 10.6],
        [0.42, 11.08],
      ]
  for (const l of CORNICE) {
    sweep(m, l, crown, 0, TRIM)
    sweep(
      m,
      l,
      [
        [0.4, 11.04],
        [0.5, 11.04],
        [0.5, 11.14],
        [0.38, 11.14],
      ],
      0,
      GUTTER,
    )
    sweep(
      m,
      l,
      [
        [0.42, 11.12],
        [0.1, 11.36],
        [0, 11.5],
      ],
      0,
      SLATE,
      false,
      false,
    )
  }
  for (const s of [-1, 1])
    sweep(
      m,
      s < 0
        ? [
            [-6.88, -1.4],
            [-6.88, -2.84],
            [C - 3.7, -2.84],
          ]
        : [
            [C + 3.7, -2.84],
            [6.38, -2.84],
            [6.38, -1.4],
          ],
      [...crown, [-1.4, 11.2]],
      0.52,
      TRIM,
    )
  sweep(m, PLAN, [[0, 11.5], ...SLOPE.slice(2)], 0, SLATE, true)
  sweep(
    m,
    PLAN,
    [
      [-0.95, 13.96],
      [-0.8, 14],
      [-0.78, 14.12],
      [-1.4, 14.2],
    ],
    0,
    GUTTER,
    true,
  )
  const t = Z.brk + 0.04,
    hip = (r: V3[]) => m.face(r, SLATE),
    lid = (r: V2[]) =>
      m.face(
        r.map(q => [q[0], q[1], t] as V3),
        SLATE,
      )
  lid([
    [-29.4, -1.2],
    [28.95, -1.2],
    [28.95, 13.1],
    [-29.4, 13.1],
  ])
  hip([
    [-29.4, -1.2, t],
    [28.95, -1.2, t],
    [21.5, 6, 18.2],
    [-21.9, 6, 18.2],
  ])
  hip([
    [28.95, 13.1, t],
    [-29.4, 13.1, t],
    [-21.9, 6, 18.2],
    [21.5, 6, 18.2],
  ])
  hip([
    [28.95, -1.2, t],
    [28.95, 13.1, t],
    [21.5, 6, 18.2],
  ])
  hip([
    [-29.4, 13.1, t],
    [-29.4, -1.2, t],
    [-21.9, 6, 18.2],
  ]) // front range
  lid([
    [-6, 13],
    [5.2, 13],
    [5.2, 15.4],
    [-6, 15.4],
  ])
  hip([
    [5.2, 8, t],
    [5.2, 15.35, t],
    [1.4, 11.8, 17.5],
    [1.4, 6.6, 17.9],
  ])
  hip([
    [-6, 15.35, t],
    [-6, 8, t],
    [-2, 6.6, 17.9],
    [-2, 11.8, 17.5],
  ])
  hip([
    [5.2, 15.35, t],
    [-6, 15.35, t],
    [-2, 11.8, 17.5],
    [1.4, 11.8, 17.5],
  ])
  hip([
    [1.4, 6.6, 17.9],
    [1.4, 11.8, 17.5],
    [-2, 11.8, 17.5],
    [-2, 6.6, 17.9],
  ]) // staircase
  lid([
    [20.6, 12],
    [27.9, 12],
    [27.9, 26],
    [20.6, 26],
  ])
  hip([
    [27.95, 11, t],
    [27.95, 27, t],
    [24.1, 27, 17.15],
    [24.1, 11, 17.15],
  ])
  hip([
    [20.6, 27, t],
    [20.6, 11, t],
    [24.1, 11, 17.15],
    [24.1, 27, 17.15],
  ]) // link
  lid([
    [14.4, 24.8],
    [28.8, 24.8],
    [28.8, 54.6],
    [14.4, 54.6],
  ])
  hip([
    [14.4, 24.8, t],
    [28.8, 24.8, t],
    [21.6, 31.4, 19.4],
  ])
  hip([
    [28.8, 24.8, t],
    [28.8, 54.6, t],
    [21.6, 49, 19.4],
    [21.6, 31.4, 19.4],
  ])
  hip([
    [14.4, 54.6, t],
    [14.4, 24.8, t],
    [21.6, 31.4, 19.4],
    [21.6, 49, 19.4],
  ])
  hip([
    [28.8, 54.6, t],
    [14.4, 54.6, t],
    [21.6, 49, 19.4],
  ]) // east wing
  for (const [x, y, z] of [
    [-10, 6.8, 17],
    [10.9, 6.8, 17],
    [22.6, 36, 18],
  ]) {
    box(m, [x, y, z], 0.95, 1.25, 2.2, 0, BRICK)
    box(m, [x, y, z + 2.2], 1.1, 1.4, 0.16, 0, TRIM, true)
  }
  for (const x of [-21.9, 21.5])
    lathe(
      m,
      [x, 6, 18.1],
      [
        [0.16, 0],
        [0.05, 0.3],
        [0.12, 0.45],
        [0.02, 0.6],
        [0, 1.1],
      ],
      fine ? 8 : 4,
      GUTTER,
    )
  if (fine)
    for (const x of [-15, -6.2, 6.8, 15.5]) {
      const p = new Part()
      p.m.face(
        [
          [-0.6, 0, 0],
          [0.6, 0, 0],
          [0, 0, 0.7],
        ],
        GUTTER,
      )
      p.m.face(
        [
          [0.6, 0, 0],
          [0, 1.25, 0.7],
          [0, 0, 0.7],
        ],
        SLATE,
      )
      p.m.face(
        [
          [-0.6, 0, 0],
          [0, 0, 0.7],
          [0, 1.25, 0.7],
        ],
        SLATE,
      )
      out.put(p, [x, 2.7, 16.36])
    }

  // ---- the low hall in the courtyard
  const HALL: Paint = { mat: 'plaster', tint: '#b9aa90' },
    ribbon = stoneWindow(
      { w: 3, h: 1.5, surround: 0, sashes: 4, transom: 0, bars: [1, 1], fw: 0.06, frame: '#dad9d2', trim: HALL, room: 'hall' },
      fine,
    ),
    h: V2[] = [
      [-16.5, 31],
      [8.55, 31],
      [8.55, 48.45],
      [-16.5, 48.45],
    ]
  for (let i = 0; i < 4; i++) {
    const a = h[i],
      b = h[(i + 1) % 4],
      n = Math.round(len(a, b) / 4.2)
    wall(
      out,
      a,
      b,
      0,
      7.3,
      HALL,
      Array.from({ length: n }, (_, k) => at(((k + 0.5) * len(a, b)) / n, 4.6, ribbon, 3, 1.5)),
      fine,
    )
  }
  prism(
    m,
    [
      [8.5, 33.5],
      [13.5, 33.5],
      [13.5, 45.8],
      [8.5, 45.8],
    ],
    0,
    6.4,
    HALL,
    { mat: 'metal', tint: '#8d9092' },
  )
  const e = 0.5,
    METAL: Paint = { mat: 'metal', tint: '#8a8d90' }
  m.face(
    [
      [-16.5 - e, 31 - e, 7.25],
      [8.55 + e, 31 - e, 7.25],
      [8.55 + e, 39.7, 9.05],
      [-16.5 - e, 39.7, 9.05],
    ],
    METAL,
  )
  m.face(
    [
      [8.55 + e, 48.45 + e, 7.25],
      [-16.5 - e, 48.45 + e, 7.25],
      [-16.5 - e, 39.7, 9.05],
      [8.55 + e, 39.7, 9.05],
    ],
    METAL,
  )
  m.face(
    [
      [8.55, 31, 7.2],
      [8.55, 48.45, 7.2],
      [8.55, 39.7, 9],
    ],
    HALL,
  )
  m.face(
    [
      [-16.5, 48.45, 7.2],
      [-16.5, 31, 7.2],
      [-16.5, 39.7, 9],
    ],
    HALL,
  )
  sweep(
    m,
    h,
    [
      [0.02, 7.1],
      [e, 7.18],
      [e, 7.3],
      [0, 7.32],
    ],
    0,
    METAL,
    true,
  )

  prism(out.hit, PLAN, -0.5, 14)
  prism(out.hit, h, -0.5, 8)
  return out
}

/** The middle of the front: porch under a copper roof, the great window, the curved gable with the royal eagle. */
function middle(out: Part, fine: boolean) {
  const m = out.m,
    f = new Face([C, -3, 0], [0, -1, 0]),
    half: V2[] = [
      [4.3, 11.62],
      [3.55, 11.72],
      [2.95, 12.02],
      [2.5, 12.55],
      [2.18, 13.12],
      [1.72, 13.72],
      [1.15, 14.12],
      [0.55, 14.3],
      [0, 14.34],
    ],
    line: V2[] = [...half.map(q => [-q[0], q[1]] as V2), ...half.slice(0, -1).reverse()]
  m.face(
    [
      f.at(-3.71, 0),
      f.at(3.71, 0),
      f.at(3.71, 11.62),
      ...half.slice(1).map(q => f.at(q[0], q[1])),
      ...half
        .slice(1, -1)
        .map(q => f.at(-q[0], q[1]))
        .reverse(),
      f.at(-3.71, 11.62),
    ],
    ASHLAR,
    fine ? [hole(f, 0, 5.75, 3.7, 6.2, 1.8)] : [],
  )
  for (const s of [-1, 1]) {
    const a = f.at(s * 3.71, 0),
      q: V3[] = [
        [a[0], -3, 0],
        [a[0], -2.8, 0],
        [a[0], -2.8, 11.7],
        [a[0], -3, 11.7],
      ]
    m.face(s > 0 ? q : q.reverse(), ASHLAR)
  }
  mould(
    m,
    f,
    line,
    fine
      ? [
          [0, -0.34],
          [0.08, -0.3],
          [0.08, -0.2],
          [0.24, -0.14],
          [0.4, -0.04],
          [0.44, 0.1],
          [-3, 0.2],
        ]
      : [
          [0, -0.3],
          [0.4, -0.05],
          [0.4, 0.1],
          [-3, 0.2],
        ],
    TRIM,
  )
  m.face(
    [...line].reverse().map(q => f.at(q[0], q[1] + 0.1, -3)),
    ASHLAR,
  )
  // great window: three lights, three tiers, the middle one highest
  const look = { sill: 0, transom: 0, frame: '#f1efe8', fw: 0.055, deep: 0.3, room: 'hall' as const },
    g = new Face([C, -3, 0], [0, -1, 0]),
    d = fine ? -0.3 : 0.04,
    pane = (u: number, v: number, w: number, h: number, arch: number, sashes: number, bars: [number, number], s: number) =>
      out.panes.add(g, u - w / 2, v, u + w / 2, v + h, d + 0.02, { ...look, w, h, arch, sashes, bars }, s)
  if (fine) {
    f.panel(m, -1.95, 5.6, 1.95, 12.1, -0.3, TRIM)
    const ring = hole(f, 0, 5.75, 3.7, 6.2, 1.8)
    m.paint(TRIM)
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length]
      m.face([a, b, [b[0], b[1] + 0.3, b[2]], [a[0], a[1] + 0.3, a[2]]])
    })
  }
  for (const s of [-1, 1]) {
    pane(s * 1.24, 5.85, 0.86, 1.02, 0, 1, [4, 4], 0.2)
    pane(s * 1.24, 7.2, 0.86, 2.45, 0, 1, [4, 9], 0.4)
  }
  pane(0, 5.85, 1.4, 1.02, 0, 1, [6, 4], 0.3)
  pane(0, 7.2, 1.4, 2.95, 0.22, 1, [6, 10], 0.5)
  pane(0, 10.32, 3.46, 1.55, 1.5, 3, [5, 6], 0.6)
  if (fine) {
    for (const s of [-1, 1]) {
      f.block(m, s * 0.77 - 0.09, 5.75, s * 0.77 + 0.09, 11.7, -0.3, 0.04, TRIM)
      f.block(m, s * 1.77 - 0.1, 5.75, s * 1.77 + 0.1, 10.2, -0.3, 0.02, TRIM)
    }
    f.block(m, -2.25, 6.95, 2.25, 7.14, -0.3, 0.3, TRIM)
    f.block(m, -2.1, 5.62, 2.1, 5.8, -0.3, 0.2, TRIM)
    mould(
      m,
      f,
      [[-1.95, 9.72], [-0.95, 9.8], ...arc(0, 9.72, 0.95, 0.62, 160, 20, 8), [0.95, 9.8], [1.95, 9.72]],
      [
        [-0.3, 0],
        [0.2, 0],
        [0.26, 0.12],
        [0.2, 0.24],
        [-0.3, 0.3],
      ],
      TRIM,
    )
    const p = new Part()
    band(p.m, front(), 3.7, 6.2, 1.8, 0.34, 0.1, TRIM)
    band(p.m, front(), 3.7, 6.2, 1.8, 0.1, 0.17, TRIM, 0, 0.26)
    out.on(f, p, 0, 5.75)
    for (const s of [-1, 1]) {
      f.block(m, s * 3.3 - 0.42, 3.6, s * 3.3 + 0.42, 11.2, 0, 0.1, ASHLAR)
      relief(m, f, s * 2.12, 6.35, 0.36, 0.9, { depth: 0.12, seed: 4, cols: 5, rows: 9, p: TRIM })
    }
  }
  // eagle, shield and crown
  if (fine) {
    relief(m, f, 0, 13.45, 2.3, 2.5, {
      depth: 0.55,
      seed: 17,
      lumps: 40,
      cols: 26,
      rows: 26,
      p: { mat: 'stone', tint: '#cfc3a6' },
      mask: (x, y) => Math.max(0, 1 - Math.abs(x) ** 2 / (0.25 + 0.75 * Math.max(0, y + 0.4))) * Math.min(1, (1 - Math.abs(y)) * 5),
    })
    for (const s of [-1, 1])
      for (let i = 0; i < 6; i++)
        lump(
          m,
          f.at(s * (0.55 + i * 0.13), 14.6 + Math.sin(i * 0.6) * 0.25, 0.16),
          0.26 - i * 0.02,
          { mat: 'stone', tint: '#cfc3a6' },
          1.3,
          i + 2,
          7,
        )
  }
  lathe(
    m,
    [C, -2.95, 14.3],
    [
      [0.42, 0],
      [0.5, 0.3],
      [0.3, 0.75],
      [0.26, 0.95],
    ],
    fine ? 12 : 6,
    { mat: 'stone', tint: '#cfc3a6' },
  )
  lathe(
    m,
    [C, -2.95, 15.25],
    [
      [0.3, 0],
      [0.32, 0.12],
      [0.4, 0.34],
      [0.34, 0.5],
      [0.1, 0.62],
      [0.1, 0.7],
      [0, 0.8],
    ],
    fine ? 14 : 6,
    GOLD,
  )
  // porch: a half drum with a portal in front
  const y = -3.05,
    n = fine ? 24 : 10
  lathe(
    m,
    [C, y, 0],
    [
      [2.35, 0],
      [2.35, 3.42],
    ],
    n,
    ASHLAR,
    Math.PI,
    2 * Math.PI,
  )
  lathe(
    m,
    [C, y, 3.42],
    [
      [2.35, 0],
      [2.5, 0.06],
      [2.5, 0.16],
      [2.74, 0.26],
      [2.78, 0.4],
    ],
    n,
    TRIM,
    Math.PI,
    2 * Math.PI,
  )
  lathe(
    m,
    [C, y, 3.8],
    [
      [2.86, 0],
      [2.7, 0.12],
      [2.3, 0.34],
      [1.95, 0.72],
      [1.45, 1.14],
      [0.8, 1.42],
      [0.3, 1.54],
    ],
    n,
    COPPER,
    Math.PI,
    2 * Math.PI,
  )
  lathe(
    m,
    [C, y - 0.15, 5.3],
    [
      [0.3, 0],
      [0.16, 0.12],
      [0.1, 0.4],
      [0.15, 0.55],
      [0.05, 0.75],
      [0, 1.0],
    ],
    fine ? 10 : 5,
    COPPER,
  )
  const P = new Face([C, -6, 0], [0, -1, 0]),
    A = arc(0, 3.52, 1.62, 0.92, 180, 0, fine ? 14 : 6)
  m.face(
    [P.at(-1.62, 0), P.at(1.62, 0), ...[...A].reverse().map(q => P.at(q[0], q[1]))],
    ASHLAR,
    fine ? [hole(P, 0, 0.42, 1.62, 3.1, 0.75)] : [],
  )
  for (const s of [-1, 1]) {
    const q = [P.at(s * 1.62, 0), P.at(s * 1.62, 0, -2.6), P.at(s * 1.62, 3.52, -2.6), P.at(s * 1.62, 3.52)]
    m.face(s > 0 ? q : q.reverse(), ASHLAR)
  }
  mould(
    m,
    P,
    [[-1.75, 3.5], ...A, [1.75, 3.5]],
    fine
      ? [
          [0, 0],
          [0.1, 0.05],
          [0.1, 0.16],
          [0.28, 0.24],
          [0.3, 0.36],
          [-2.4, 0.44],
        ]
      : [
          [0, 0],
          [0.28, 0.24],
          [-2.4, 0.44],
        ],
    TRIM,
  )
  const door = { ...look, w: 1.62, h: 3.1, sashes: 2, transom: 0.73, bars: [2, 3] as [number, number], fw: 0.09, arch: 0.75 }
  out.panes.add(new Face([C, -6, 0.42], [0, -1, 0]), -0.81, 0, 0.81, 3.1, fine ? -0.36 : 0.03, door, 0.7)
  if (fine) {
    const ring = hole(P, 0, 0.42, 1.62, 3.1, 0.75)
    m.paint(TRIM)
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length]
      m.face([a, b, [b[0], b[1] + 0.4, b[2]], [a[0], a[1] + 0.4, a[2]]])
    })
    const p = new Part()
    band(p.m, front(), 1.62, 3.1, 0.75, 0.26, 0.1, TRIM)
    out.on(P, p, 0, 0.42)
    lump(m, P.at(0, 3.72, 0.16), 0.2, TRIM, 1.2, 6, 7)
    for (const s of [-1, 1]) {
      P.block(m, s * 0.4 - 0.3, 0.46, s * 0.4 + 0.3, 1.35, -0.36, -0.3, WHITE)
      P.block(m, s * 0.4 - 0.22, 0.56, s * 0.4 + 0.22, 1.24, -0.3, -0.28, WHITE)
      tube(m, [P.at(s * 1.18, 2.5, 0.02), P.at(s * 1.18, 2.62, 0.3), P.at(s * 1.18, 2.85, 0.34)], 0.02, 5, IRON)
      lathe(
        m,
        P.at(s * 1.18, 2.85, 0.34),
        [
          [0.05, 0],
          [0.11, 0.05],
          [0.13, 0.3],
          [0.03, 0.42],
          [0, 0.5],
        ],
        6,
        IRON,
      )
    }
    for (const s of [-1, 1]) {
      const a = Math.PI * 1.5 + s * 1.05,
        w = stoneWindow({ w: 0.5, h: 2, surround: 0.1, sashes: 1, transom: 0, bars: [2, 6], trim: TRIM, deep: 0.06 }, fine),
        q = new Part()
      w.put(grille(0.5), [0, 0, 0])
      q.put(w, [0, 0, 0])
      out.put(q, [C + Math.cos(a) * 2.42, y + Math.sin(a) * 2.42, 1], a + Math.PI / 2)
    }
  }
  function grille(w: number) {
    const p = new Part()
    for (let i = 0; i < 4; i++) {
      const x = -w / 2 + ((i + 0.5) * w) / 4
      tube(
        p.m,
        [
          [x, -0.05, 0],
          [x, -0.05, 0.5],
          [x, -0.2, 0.75],
          [x, -0.2, 1],
          [x, -0.05, 1.25],
          [x, -0.05, 1.95],
        ],
        0.012,
        4,
        WHITE,
      )
    }
    return p
  }
  for (let i = 0; i < 3; i++)
    box(m, [C, -6.35 + i * 0.16, 0], 3.3 - i * 0.3, 1.3 - i * 0.02, 0.14 * (i + 1), 0, { mat: 'stone', tint: '#8f897c' })
  box(out.hit, [C, -6.3, 0], 3.1, 1.2, 0.3)
  prism(
    out.hit,
    [
      [C - 2.2, -3],
      [C - 1.62, -6],
      [C + 1.62, -6],
      [C + 2.2, -3],
    ],
    -0.5,
    5,
  )
}

export default landmark({
  title: 'Marstall',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Schlossplatz_05-7_Marstall_B_IMG_3052.jpg',
    'https://commons.wikimedia.org/wiki/File:Schlossplatz_05-7_Marstall_E_IMG_3053.jpg',
    'https://commons.wikimedia.org/wiki/File:Schlossplatz_05-7_Marstall_Hofseite_A_IMG_3047.jpg',
    'Geobasis NRW: building outline and laser surface model',
  ],
  at: [90, 230],
  bearing: 183.8,
  build: stables,
})
