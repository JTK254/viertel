// Fürstbischöfliches Schloss, today the main building of the University of Münster (Johann Conrad Schlaun, 1767–1787).
// Seen from the city: x runs from the south wing (−) to the north wing (+), the front looks to −y, the garden is at +y.
// The ground plan follows the official survey to about 5 cm, heights come from the laser survey, details from photos.
import {
  balustrade,
  band,
  banded,
  clock,
  column,
  dormer,
  figure,
  front,
  GOLD,
  hole,
  holeOf,
  IRON,
  ironBalcony,
  lump,
  pilaster,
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

const BRICK: Paint = { mat: 'brick', tint: '#79473a' },
  ASHLAR: Paint = { mat: 'dressed', tint: '#c1ae8b' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#33343a' }
const COPPER: Paint = { mat: 'copper', tint: '#5f907d' },
  GUTTER: Paint = { mat: 'paint', tint: '#37413d' },
  PALE: Paint = { mat: 'plain', tint: '#dcd5c3' },
  WHITE: Paint = { mat: 'paint', tint: '#ecebe4' }
const arc = (x: number, y: number, r: number, a0: number, a1: number, n = 5): V2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180
    return [x + Math.cos(a) * r, y + Math.sin(a) * r]
  })
const mirror = (p: V2[]): V2[] => p.map(q => [-q[0], q[1]] as V2).reverse()

/** Outline of the northern half, from the middle pavilion along the court, round the head pavilion and back through the garden side. */
const HALF: V2[] = [
  [11.5, 3.24],
  [19.95, 3.24],
  [19.95, 3.14],
  [26.4, 3.14],
  [26.4, 3.24],
  [35.4, 3.24],
  [35.4, -1.78],
  [35.3, -1.78],
  [35.3, -5.81],
  [35.4, -5.81],
  [35.4, -10.88],
  ...arc(35.03, -11.56, 0.68, 90, 180),
  [34.35, -14.46],
  [34.25, -14.46],
  [34.25, -18.42],
  [34.35, -18.42],
  ...arc(35.03, -21.46, 0.68, 180, 270),
  [38.53, -22.14],
  [38.53, -22.24],
  [46.68, -22.24],
  [46.68, -22.14],
  ...arc(50.2, -21.46, 0.68, 270, 360),
  [51.52, -18.6],
  [51.62, -18.6],
  [51.62, -14.5],
  [51.52, -14.5],
  [51.18, -11.9],
  [51, -11.45],
  [50.75, -11.2],
  [50.4, -11.08],
  [47.64, -11.08],
  [47.64, 17.1],
  ...arc(46.15, 17.1, 1.75, 0, 90, 7),
  [46.15, 18.75],
  [40.46, 18.75],
  [40.46, 18.85],
  [36.03, 18.85],
  [36.03, 18.75],
  ...arc(29.6, 18.74, 1.55, 0, 90, 7),
  [29.6, 20.19],
  [23.7, 20.19],
  [23.7, 20.29],
  [17.75, 20.29],
  [17.75, 20.19],
  [11.5, 20.19],
]
/** The same without small steps, for the roof. */
const ROOF: V2[] = [
  [10, 3.24],
  [35.4, 3.24],
  [35.4, -10.88],
  [34.35, -10.88],
  [34.35, -22.14],
  [50.95, -22.14],
  [51.5, -18.6],
  [51.5, -14.5],
  [50.95, -11.08],
  [47.64, -11.08],
  [47.64, 17.1],
  ...arc(46.05, 17.15, 1.6, 0, 90, 3),
  ...arc(29.6, 18.7, 1.5, 0, 90, 3),
  [10, 20.2],
]
/** How far the lower roof has moved in at height z above the eaves: steep and slightly hollow. */
const CURVE: V2[] = [
  [0.12, 13.95],
  [-0.2, 14.5],
  [-0.44, 15.2],
  [-0.64, 16],
  [-0.8, 16.9],
  [-0.92, 17.8],
  [-1, 18.6],
]
const inset = (z: number) => {
  for (let i = 0; i + 1 < CURVE.length; i++)
    if (z <= CURVE[i + 1][1]) {
      const [a, b] = [CURVE[i], CURVE[i + 1]]
      return a[0] + ((b[0] - a[0]) * Math.max(0, z - a[1])) / (b[1] - a[1])
    }
  return -1
}

type Hole = Opening
const rect = holeOf
const ellipse = (f: Face, u: number, v: number, w: number, h: number, d = 0, n = 22): V3[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 6.28319
    return f.at(u + (Math.cos(a) * w) / 2, v + (Math.sin(a) * h) / 2, d)
  })

/** Round or oval window in a carved frame. Origin: its centre. */
function roundWindow(w: number, h: number, fine: boolean): Part {
  const p = new Part(),
    f = front(),
    m = p.m,
    look = {
      w,
      h,
      sill: 0,
      sashes: 2,
      transom: 0,
      bars: [2, 4] as [number, number],
      frame: '#f1efe8',
      fw: 0.05,
      deep: 0.25,
      arch: 0,
      room: 'office' as const,
    },
    g = new Face([-w / 2, 0, -h / 2], [0, -1, 0])
  if (!fine) {
    p.panes.add(g, 0, 0, w, h, 0.03, { ...look, arch: w / 2 }, 0.5)
    return p
  }
  p.panes.add(g, 0, 0, w, h, -0.25, look, 0.4)
  const ring = (k: number, d: number) => ellipse(f, 0, 0, w + 2 * k, h + 2 * k, d),
    tier = (A: V3[], B: V3[], q: Paint) => {
      m.paint(q)
      for (let i = 0; i < A.length; i++) {
        const j = (i + 1) % A.length
        m.face([A[i], A[j], B[j], B[i]])
      }
    }
  tier(ring(0, 0.1), ring(0, -0.25), STONE)
  tier(ring(0, -0.19), ring(-0.07, -0.19), WHITE)
  tier(ring(0.13, 0.1), ring(0, 0.1), STONE)
  tier(ring(0.13, 0.15), ring(0.13, 0.1), STONE)
  tier(ring(0.3, 0.15), ring(0.13, 0.15), STONE)
  tier(ring(0.3, 0), ring(0.3, 0.15), STONE)
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * 6.283,
      k = 0.24 + (i % 2) * 0.06
    lump(m, f.at((Math.cos(a) * (w + 2 * k)) / 2, (Math.sin(a) * (h + 2 * k)) / 2, 0.15), 0.13 + (i % 3) * 0.02, STONE, 1, i + 1, 6)
  }
  relief(m, f, 0, h / 2 + 0.5, 1.1, 0.75, { depth: 0.26, seed: 8, cols: 12, rows: 8, p: STONE })
  relief(m, f, 0, -h / 2 - 0.42, 1, 0.5, { depth: 0.2, seed: 12, cols: 12, rows: 6, p: STONE })
  return p
}

function palace({ fine }: Context): Part {
  const out = new Part(),
    m = out.m,
    bars: [number, number] = [3, 4]
  // ---- the parts everything is made of
  const G = stoneWindow({ w: 1.37, h: 2.55, surround: 0.2, transom: 0, bars: [3, 5] }, fine),
    M = stoneWindow({ w: 1.45, h: 3.2, arch: 0.24, surround: 0.22, transom: 0.72, bars, key: true, apron: 0.8 }, fine),
    Z = stoneWindow({ w: 1.37, h: 1.5, surround: 0.2, transom: 0, bars }, fine)
  const DR = (z: number) => -0.06 - inset(14.95 + z),
    D = dormer({ w: 0.95, h: 1.6, e: 0.3, back: DR, slate: SLATE, bars: [3, 5] }, fine),
    balcony = ironBalcony(1.95, 0.4, 0.92, fine)
  const axis = (u: number, main = M): Hole[] => [
    { u, v: 1.4, part: G, ring: rect(1.37, 2.55) },
    { u, v: 6.2, part: main, ring: rect(1.45, 3.2, 0.24) },
    { u, v: 11.2, part: Z, ring: rect(1.37, 1.5) },
  ]
  const chimney = new Part()
  box(chimney.m, [0, 0, 0], 1.5, 0.8, 2.6, 0, { mat: 'plaster', tint: '#d9d0b4' })
  box(chimney.m, [0, 0, 2.6], 1.75, 1.05, 0.14, 0, STONE, true)
  if (fine) {
    for (const s of [-1, 1]) box(chimney.m, [s * 0.6, 0, 2.74], 0.08, 0.8, 0.35, 0, GUTTER)
    box(chimney.m, [0, 0, 3.09], 1.7, 1, 0.09, 0, COPPER, true)
  }
  const vent = new Part()
  vent.m.face(
    [
      [-0.42, 0, 0],
      [0.42, 0, 0],
      [0, 0, 0.55],
    ],
    fine ? GUTTER : SLATE,
  )
  vent.m.face(
    [
      [0.42, 0, 0],
      [0, 1, 0.55],
      [0, 0, 0.55],
    ],
    SLATE,
  )
  vent.m.face(
    [
      [-0.42, 0, 0],
      [0, 0, 0.55],
      [0, 1, 0.55],
    ],
    SLATE,
  )

  // ---- wings: the same plan mirrored
  for (const side of [1, -1] as const) {
    /** One stretch of wall; `axes` are distances from its first corner, `iron` the ones with a balcony, `roof` the ones with a dormer above. */
    const run = (a: V2, b: V2, axes: number[], o: { stone?: boolean; iron?: number[]; roof?: number[] } = {}) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        at = (u: number) => (side > 0 ? u : L - u),
        [p, q]: V2[] =
          side > 0
            ? [a, b]
            : [
                [-b[0], b[1]],
                [-a[0], a[1]],
              ],
        f = wall(
          out,
          p,
          q,
          0,
          13.05,
          o.stone ? ASHLAR : BRICK,
          axes.flatMap(u => axis(at(u))),
          fine,
        )
      if (o.stone) {
        m.paint(ASHLAR)
        m.face([f.at(0, 0, -0.14), f.at(0, 0), f.at(0, 13.05), f.at(0, 13.05, -0.14)])
        m.face([f.at(L, 0), f.at(L, 0, -0.14), f.at(L, 13.05, -0.14), f.at(L, 13.05)])
        if (fine)
          for (const u of [0.3, L - 0.3]) {
            f.block(m, u - 0.3, 0.7, u + 0.3, 4.85, 0, 0.06, ASHLAR)
            f.block(m, u - 0.3, 5.27, u + 0.3, 12.95, 0, 0.06, ASHLAR)
          }
      }
      for (const u of o.iron ?? []) out.on(f, balcony, at(u), 6.16, 0.06)
      for (const u of o.roof ?? []) out.on(f, D, at(u), 14.95, -0.06)
      return f
    }
    const x = (v: number) => side * v,
      X = (k: number, from: number) => 21.685 + 2.97 * (k - 4) - from,
      bend = (pts: V2[]) => {
        const q = side > 0 ? pts : mirror(pts)
        for (let i = 0; i + 1 < q.length; i++) wall(out, q[i], q[i + 1], 0, 13.05, BRICK, [], fine)
      }
    run(
      [11.5, 3.24],
      [19.95, 3.24],
      [1, 2, 3].map(k => X(k, 11.5)),
      { roof: [X(2, 11.5), X(3, 11.5)] },
    )
    run([19.95, 3.14], [26.4, 3.14], [X(4, 19.95), X(5, 19.95)], {
      stone: true,
      iron: [X(4, 19.95), X(5, 19.95)],
      roof: [X(4, 19.95), X(5, 19.95)],
    })
    run(
      [26.4, 3.24],
      [35.4, 3.24],
      [6, 7, 8].map(k => X(k, 26.4)),
      { roof: [X(6, 26.4), X(7, 26.4)] },
    )
    run([35.4, 3.24], [35.4, -1.78], [2.7], { roof: [2.7] })
    run([35.3, -1.78], [35.3, -5.81], [2.015], { stone: true, iron: [2.015], roof: [2.015] })
    run([35.4, -5.81], [35.4, -10.88], [2.4], { roof: [2.4] })
    bend([[35.4, -10.88], ...arc(35.03, -11.56, 0.68, 90, 180)])
    run([34.35, -11.56], [34.35, -14.46], [1.35], { roof: [1.35] })
    run([34.25, -14.46], [34.25, -18.42], [1.98], { stone: true, iron: [1.98], roof: [1.98] })
    run([34.35, -18.42], [34.35, -21.46], [1.65], { roof: [1.65] })
    bend(arc(35.03, -21.46, 0.68, 180, 270))
    // front of the head pavilion
    run([35.03, -22.14], [38.53, -22.14], [2], { roof: [2] })
    const F = run([38.53, -22.24], [46.68, -22.24], [2.095, 6.055], { stone: true, iron: [2.095, 6.055] })
    run([46.68, -22.14], [50.2, -22.14], [1.52], { roof: [1.52] })
    bend(arc(50.2, -21.46, 0.68, 270, 360))
    if (fine) {
      F.panel(m, 3.4, 5.4, 4.75, 12.9, 0.012, BRICK)
      relief(m, F, 4.075, 9.2, 1.15, 6.4, {
        depth: 0.3,
        seed: 21,
        lumps: 34,
        cols: 12,
        rows: 44,
        p: STONE,
        mask: (a, b) =>
          Math.max(0, 1 - Math.abs(a) ** 3 / (0.35 + 0.65 * Math.abs(Math.sin(b * 6.5 + 0.4)))) * Math.min(1, (1 - Math.abs(b)) * 6),
      })
    }
    gable(F.o[0] + 4.075 * F.t[0], F.o[1])
    bend([
      [50.88, -21.46],
      [51.52, -18.6],
    ])
    run([51.62, -18.6], [51.62, -14.5], [2.05], { stone: true, iron: [2.05], roof: [2.05] })
    bend([
      [51.52, -14.5],
      [51.18, -11.9],
      [51, -11.45],
      [50.75, -11.2],
      [50.4, -11.08],
      [47.64, -11.08],
    ])
    run(
      [47.64, -11.08],
      [47.64, 17.1],
      Array.from({ length: 9 }, (_, i) => 2.2 + i * 2.97),
      { roof: [1, 3, 5, 7].map(i => 2.2 + i * 2.97) },
    )
    {
      const c: V2[] = [[47.6, 17.1], ...arc(46.15, 17.1, 1.75, 0, 90, 7), [46.15, 18.7]],
        q = side > 0 ? c : mirror(c)
      for (let i = 0; i < 9; i++) wall(out, q[i], q[i + 1], 0, 13.05, ASHLAR, [], fine)
    }
    run([46.15, 18.75], [40.46, 18.75], [1.45, 4.25], { roof: [2.85] })
    run([40.46, 18.85], [36.03, 18.85], [2.215], { stone: true, iron: [2.215], roof: [2.215] })
    run([36.03, 18.75], [31.15, 18.75], [1.35, 3.6], { roof: [2.5] })
    {
      const c: V2[] = [...arc(29.6, 18.74, 1.55, 0, 90, 7), [29.6, 20.1]],
        q = side > 0 ? c : mirror(c)
      for (let i = 0; i < 8; i++) wall(out, q[i], q[i + 1], 0, 13.05, ASHLAR, [], fine)
    }
    run([29.6, 20.19], [23.7, 20.19], [1.47, 4.43])
    run([23.7, 20.29], [17.75, 20.29], [1.49, 4.46], { stone: true, iron: [1.49, 4.46], roof: [1.49, 4.46] })
    run([17.75, 20.19], [11.5, 20.19], [1.6, 4.57])

    // mouldings all the way round, then the roof
    const P = side > 0 ? HALF : mirror(HALF),
      R = side > 0 ? ROOF : mirror(ROOF)
    if (fine) {
      sweep(
        m,
        P,
        [
          [0.09, 0],
          [0.09, 0.6],
          [0.02, 0.72],
          [0, 0.72],
        ],
        0,
        STONE,
      )
      sweep(
        m,
        P,
        [
          [0, 4.84],
          [0.08, 4.9],
          [0.08, 5.06],
          [0.14, 5.12],
          [0.14, 5.22],
          [0, 5.28],
        ],
        0,
        STONE,
      )
      sweep(
        m,
        P,
        [
          [0, 12.9],
          [0.05, 12.95],
          [0.05, 13.12],
          [0.16, 13.26],
          [0.18, 13.42],
          [0.4, 13.55],
          [0.44, 13.78],
          [-0.5, 14],
        ],
        0,
        STONE,
      )
      sweep(
        m,
        P,
        [
          [0.42, 13.8],
          [0.55, 13.8],
          [0.58, 13.9],
          [0.5, 13.9],
          [0.4, 13.86],
        ],
        0,
        GUTTER,
      )
    } else
      sweep(
        m,
        R,
        [
          [0, 12.9],
          [0.42, 13.6],
          [0.42, 13.85],
          [0, 14],
        ],
        0,
        STONE,
      )
    sweep(m, R, CURVE, 0, SLATE, false, false)
    sweep(
      m,
      R,
      [
        [-1, 18.52],
        [-0.84, 18.58],
        [-0.8, 18.82],
        [-1.1, 18.9],
      ],
      0,
      PALE,
      false,
      false,
    )
    const T = 23.3,
      e = 18.86,
      q = (l: V3[]) => {
        const p = l.map(v => [x(v[0]), v[1], v[2]] as V3)
        m.face(side > 0 ? p : p.reverse(), SLATE)
      }
    q([
      [8, 4.24, e],
      [36.4, 4.24, e],
      [41.5, 11.7, T],
      [8, 11.7, T],
    ])
    q([
      [28.7, 19.2, e],
      [8, 19.2, e],
      [8, 11.7, T],
      [28.7, 11.7, T],
    ])
    q([
      [28.7, 17.7, e],
      [28.7, 19.2, e],
      [28.7, 11.7, T],
    ])
    q([
      [41.5, 17.72, e],
      [28.7, 17.72, e],
      [28.7, 11.7, T],
      [41.5, 11.7, T],
    ]) // link
    q([
      [8, 4.1, e - 0.03],
      [36.6, 4.1, e - 0.03],
      [36.6, -12, e - 0.03],
      [46.8, -12, e - 0.03],
      [46.8, 17.6, e - 0.03],
      [30.3, 17.8, e - 0.03],
      [29.2, 19.2, e - 0.03],
      [8, 19.25, e - 0.03],
    ])
    q([
      [36.4, 6, e],
      [36.4, -12, e],
      [41.5, -12, T],
      [41.5, 13.2, T],
    ])
    q([
      [46.64, -12, e],
      [46.64, 17.6, e],
      [41.5, 13.2, T],
      [41.5, -12, T],
    ])
    q([
      [46.64, 17.7, e],
      [36, 17.7, e],
      [41.5, 13.2, T],
    ]) // wing
    q([
      [35.35, -21.14, e],
      [50.1, -21.14, e],
      [42.7, -16, T],
    ])
    q([
      [35.35, -11.9, e],
      [35.35, -21.14, e],
      [42.7, -16, T],
      [42.7, -14.9, T],
    ])
    q([
      [50.1, -21.14, e],
      [50.5, -16.5, e],
      [50.1, -12.1, e],
      [42.7, -14.9, T],
      [42.7, -16, T],
    ])
    q([
      [50.1, -12.1, e],
      [35.35, -11.9, e],
      [42.7, -14.9, T],
    ]) // head pavilion
    for (const [u, v] of [
      [17.3, 14],
      [30, 14],
      [43.4, 9.5],
      [43.6, -10.6],
    ])
      out.put(chimney, [x(u), v, 21.7], u > 40 ? Math.PI / 2 : 0)
    for (const u of [15.7, 21.7, 27.7]) out.put(vent, [x(u), 7.6, e + 2.05])
    if (fine)
      for (const [u, v] of [
        [11.95, 3.08],
        [35.22, 3.06],
        [47.8, -10.9],
        [11.95, 20.35],
      ]) {
        tube(
          m,
          [
            [x(u), v, 0],
            [x(u), v, 13.4],
          ],
          0.06,
          7,
          GUTTER,
        )
        for (const z of [2, 5.6, 9.4])
          lathe(
            m,
            [x(u), v, z],
            [
              [0.085, 0],
              [0.085, 0.1],
            ],
            7,
            GUTTER,
          )
      }
    for (const s of [-1, 1])
      if (fine)
        for (const u of [14, 20, 26, 32])
          tube(
            m,
            [
              [x(u), s < 0 ? 4.5 : 19, e + 0.3],
              [x(u + 5.5), s < 0 ? 4.5 : 19, e + 0.3],
            ],
            0.02,
            4,
            IRON,
          ) // snow rails
  }

  /** The curved stone gable over the four middle windows of a head pavilion. */
  function gable(cx: number, y: number) {
    const p = new Part(),
      f = front(0, 0),
      g = p.m,
      right: V2[] = [
        [3.95, 13.9],
        [3.95, 14.35],
        [3.62, 14.7],
        [3.5, 15.4],
        [3.46, 17.1],
        [3.62, 17.5],
        [3.62, 17.95],
        [2.35, 17.95],
        [2.3, 18.25],
      ],
      top = Array.from({ length: 11 }, (_, i): V2 => {
        const a = Math.PI * (0.12 + (0.76 * i) / 10)
        return [Math.cos(a) * 2.35, 17.42 + Math.sin(a) * 1.95]
      }),
      ring = [...right, ...top, ...right.map(v => [-v[0], v[1]] as V2).reverse()]
    const W = stoneWindow({ w: 1.3, h: 1.55, surround: 0.16, transom: 0, bars }, fine),
      at = (l: V2[], d: number) => l.map(v => f.at(v[0], v[1], d))
    g.face(at(ring, 0.1), ASHLAR, fine ? [-1.98, 1.98].map(u => hole(new Face([0, -0.1, 0], [0, -1, 0]), u, 14.95, 1.3, 1.55)) : [])
    for (const u of [-1.98, 1.98]) p.put(W, [u, -0.1, 14.95])
    g.paint(ASHLAR)
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length]
      if (a[1] < 14 && b[1] < 14) continue
      g.face([f.at(a[0], a[1], 0.1), f.at(a[0], a[1], -2.2), f.at(b[0], b[1], -2.2), f.at(b[0], b[1], 0.1)])
    }
    if (fine) {
      const rim: V2[] = [...top].reverse(),
        low: V2[] = [
          [-3.75, 0],
          [-2.3, 0],
        ]
      for (const l of [low, low.map(v => [-v[0], 0] as V2).reverse()])
        sweep(
          g,
          l.map(v => [v[0], -0.1] as V2),
          [
            [0, 17.55],
            [0.08, 17.62],
            [0.22, 17.78],
            [0.26, 17.98],
            [-1.2, 18.06],
          ],
          0,
          STONE,
        )
      for (let i = 0; i + 1 < rim.length; i++) {
        const [a, b] = [rim[i], rim[i + 1]],
          out2 = (v: V2, k: number): V2 => {
            const l = Math.hypot(v[0], v[1] - 17.42)
            return [v[0] * (1 + k / l), 17.42 + (v[1] - 17.42) * (1 + k / l)]
          },
          [A, B, C, E] = [out2(a, -0.3), out2(b, -0.3), out2(b, 0.06), out2(a, 0.06)]
        g.paint(STONE)
        g.face([f.at(A[0], A[1], 0.28), f.at(B[0], B[1], 0.28), f.at(C[0], C[1], 0.34), f.at(E[0], E[1], 0.34)])
        g.face([f.at(A[0], A[1], 0.1), f.at(B[0], B[1], 0.1), f.at(B[0], B[1], 0.28), f.at(A[0], A[1], 0.28)])
        g.face([f.at(E[0], E[1], 0.34), f.at(C[0], C[1], 0.34), f.at(C[0], C[1], -0.6), f.at(E[0], E[1], -0.6)])
      }
      relief(g, new Face([0, -0.1, 0], [0, -1, 0]), 0, 16.5, 1.9, 4.4, { depth: 0.42, seed: 5, lumps: 38, cols: 20, rows: 38, p: STONE })
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) lump(g, f.at(s * (3.68 - i * 0.03), 14.5 + i * 0.4, 0.12), 0.17, STONE, 1, i, 6)
      lathe(
        g,
        [0, 0.5, 19.2],
        [
          [0.55, 0],
          [0.5, 0.3],
          [0.3, 0.4],
          [0.26, 0.75],
        ],
        10,
        STONE,
      )
      for (const s of [-1, 1])
        lathe(
          g,
          [s * 3.1, 0.35, 18],
          [
            [0.24, 0],
            [0.2, 0.15],
            [0.1, 0.22],
            [0.26, 0.5],
            [0.2, 0.72],
            [0.05, 0.95],
            [0, 1.0],
          ],
          9,
          STONE,
        )
    }
    p.put(vase(1.95, STONE, fine, 7), [0, 0.5, fine ? 19.9 : 19.3])
    out.put(p, [cx, y, 0])
  }
  pavilion(out, fine)
  gates(out, fine)
  // ---- solid bodies
  for (const q of [HALF, mirror(HALF)]) prism(out.hit, q, -0.5, 20)
  prism(out.hit, [...mirror(FRONT), ...FRONT, [11.66, 22.3], [-11.66, 22.3]], -0.5, 24)
  return out
}

/** Wall line of the middle pavilion, centre to north corner: it swells out towards the city. */
const FRONT: V2[] = [
  [1.67, 0.07],
  [3.28, 0.32],
  [5.73, 1.23],
  [7.44, 2.43],
  [9.74, 2.39],
  [11.6, 2.48],
]
/** Line of the entablature, in front of the columns. */
const ENTABLATURE: V2[] = [
  [1.75, -0.7],
  [2.98, -0.52],
  [6.36, 0.74],
  [7.6, 1.44],
  [7.75, 1.86],
  [9.6, 1.84],
  [10.9, 1.6],
  [11.45, 1.85],
  [11.98, 2.35],
  [11.98, 22.6],
  [11.5, 23.15],
  [7.7, 23.4],
  [7.7, 23.75],
  [1.6, 24.1],
]
const lineY = (x: number) => {
  const a = Math.abs(x)
  if (a < 1.75) return -0.7
  for (let i = 0; i + 1 < 4; i++) {
    const [p, q] = [ENTABLATURE[i], ENTABLATURE[i + 1]]
    if (a <= q[0]) return p[1] + ((q[1] - p[1]) * (a - p[0])) / (q[0] - p[0])
  }
  return 1.6
}

function pavilion(out: Part, fine: boolean) {
  const m = out.m,
    bars: [number, number] = [3, 5]
  const french = stoneWindow({ w: 1.55, h: 3.35, surround: 0.16, sill: 0, transom: 0.74, bars: [3, 4] }, fine),
    main = (w: number) => stoneWindow({ w, h: 3.4, arch: 0.28, surround: 0.26, proud: 0.09, transom: 0.72, bars, key: true }, fine),
    upper = stoneWindow({ w: 1.7, h: 2.1, surround: 0.26, proud: 0.1, transom: 0, bars }, fine),
    eye = roundWindow(2, 2, fine),
    oval = roundWindow(1.45, 1.9, fine)
  if (fine) {
    relief(upper.m, front(), 0, 2.55, 1.5, 0.6, { depth: 0.24, seed: 3, cols: 14, rows: 7, p: STONE })
    relief(upper.m, front(), 0, -0.3, 1.6, 0.34, { depth: 0.16, seed: 6, cols: 14, rows: 5, p: STONE })
  }
  const three = (u: number, w: number, top: 'eye' | 'upper' | 'oval', door = false): Hole[] => [
    ...(door ? [] : [{ u, v: 1.05, part: french, ring: rect(1.55, 3.35) }]),
    { u, v: 6.6, part: main(w), ring: rect(w, 3.4, 0.28) },
    top === 'upper'
      ? { u, v: 12.1, part: upper, ring: rect(1.7, 2.1) }
      : {
          u,
          v: 13.15,
          part: top === 'eye' ? eye : oval,
          ring: (f: Face, a: number, b: number) => ellipse(f, a, b, top === 'eye' ? 2 : 1.45, top === 'eye' ? 2 : 1.9),
        },
  ]
  /** A stretch of wall: rusticated stone below, brick or stone above. */
  const bay = (a: V2, b: V2, brick: boolean, list: Hole[]) => {
    const f = wall(
      out,
      a,
      b,
      0,
      5.55,
      ASHLAR,
      list.filter(h => h.v < 5),
      fine,
    )
    wall(
      out,
      a,
      b,
      5.55,
      15,
      brick ? BRICK : ASHLAR,
      list.filter(h => h.v > 5),
      fine,
    )
    return f
  }
  const rust = (f: Face, L: number, w: number) => {
    if (!fine) return
    for (const [a, b] of w
      ? [
          [0, L / 2 - w / 2 - 0.17],
          [L / 2 + w / 2 + 0.17, L],
        ]
      : [[0, L]])
      if (b - a > 0.1) banded(m, f, a, 0.7, b, 5.5, 0.48, 0.05, ASHLAR)
    if (w) banded(m, f, L / 2 - w / 2 - 0.17, 4.55, L / 2 + w / 2 + 0.17, 5.5, 0.48, 0.05, ASHLAR)
  }

  // city side: five bays between columns
  const col = column({ r: 0.47, h: 8.35, cap: 1.05 }, fine),
    pier = new Part()
  if (fine) {
    box(pier.m, [0, 0.1, 0], 1.32, 0.95, 0.7, 0, STONE)
    for (let i = 0; i < 10; i++) box(pier.m, [0, 0.1, 0.72 + i * 0.48], 1.2, 0.85, 0.44, 0, ASHLAR)
    box(pier.m, [0, 0.12, 0.7], 1.12, 0.8, 4.8, 0, ASHLAR)
    box(pier.m, [0, 0.1, 5.5], 1.4, 1.05, 0.42, 0, STONE, true)
    box(pier.m, [0, 0.12, 5.92], 1.2, 0.86, 0.56, 0, STONE)
    box(pier.m, [0, 0.1, 6.48], 1.3, 0.95, 0.1, 0, STONE, true)
  } else box(pier.m, [0, 0.1, 0], 1.25, 0.95, 6.6, 0, STONE)
  pier.put(col, [0, 0, 6.58])
  const flat = pilaster({ w: 0.95, h: 8.35, d: 0.3 }, fine),
    slim = pilaster({ w: 0.55, h: 8.35, d: 0.14 }, fine)
  const centre = bay([-1.67, 0.07], [1.67, 0.07], false, three(1.67, 2.05, 'eye', true))
  if (fine) {
    banded(m, centre, 0, 4.98, 3.34, 5.5, 0.48, 0.05, ASHLAR)
  }
  const iron = [ironBalcony(3.1, 0.55, 0.95, fine), ironBalcony(2.35, 0.5, 0.95, fine), ironBalcony(2, 0.45, 0.95, fine)]
  out.on(centre, iron[0], 1.67, 5.93)
  for (const side of [1, -1] as const) {
    const W = (a: V2, b: V2): [V2, V2] =>
      side > 0
        ? [a, b]
        : [
            [-b[0], b[1]],
            [-a[0], a[1]],
          ]
    for (const [i, brick, w, top, k] of [
      [1, true, 1.7, 'upper', 1],
      [3, true, 1.7, 'oval', 2],
    ] as const) {
      const [a, b] = W(FRONT[i], FRONT[i + 1]),
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        f = bay(a, b, brick, three(L / 2, w, top))
      rust(f, L, 1.55)
      out.on(f, iron[k], L / 2, 5.93)
      if (fine) {
        for (const u of [0.13, L - 0.13]) f.block(m, u - 0.13, 5.95, u + 0.13, 15, 0, 0.1, ASHLAR)
        f.block(m, 0.26, 10.65, L - 0.26, 11.35, 0, 0.05, ASHLAR)
        relief(m, f, L / 2, 11, 1.7, 0.55, { depth: 0.16, seed: 30 + i, cols: 16, rows: 6, p: STONE })
      }
    }
    for (const i of [0, 2, 4]) {
      const [a, b] = W(FRONT[i], FRONT[i + 1])
      rust(bay(a, b, false, []), Math.hypot(b[0] - a[0], b[1] - a[1]), 0)
    }
    out.put(pier, [side * 2.36, -0.25, 0], side * 0.152)
    out.put(pier, [side * 6.8, 1.36, 0], side * 0.517)
    if (fine) {
      const base = new Part()
      for (let i = 0; i < 10; i++) box(base.m, [0, -0.15, 0.72 + i * 0.48], 1.2, 0.34, 0.44, 0, ASHLAR)
      box(base.m, [0, -0.15, 0], 1.3, 0.45, 0.7, 0, STONE)
      box(base.m, [0, -0.12, 0.7], 1.12, 0.3, 4.8, 0, ASHLAR)
      box(base.m, [0, -0.15, 5.5], 1.34, 0.5, 0.42, 0, STONE, true)
      box(base.m, [0, -0.14, 5.92], 1.1, 0.36, 0.66, 0, STONE)
      base.put(flat, [0, 0, 6.58])
      out.put(base, [side * 10.25, 2.12, 0], -side * 0.19)
    } else out.put(flat, [side * 10.25, 2.12, 6.58])
    out.put(slim, [side * 11.35, 2.44, 6.58])
    for (const [x, y, t] of [
      [1.5, 0.07, 0],
      [3.42, 0.4, 0.36],
      [5.6, 1.18, 0.36],
      [7.62, 2.42, 0],
    ])
      if (fine) out.put(slim, [side * x, y, 6.58], side * t)
    // side walls and garden side
    {
      const [a, b] = W([11.6, 2.48], [11.66, 22.4])
      wall(out, a, b, 0, 17.2, ASHLAR, [], fine)
    }
    const g = W([11.66, 22.4], [10.95, 23.04])
    wall(out, g[0], g[1], 0, 15, ASHLAR, [], fine)
    const [a, b] = W([10.95, 23.04], [7.32, 23.04]),
      f = bay(a, b, false, three(side > 0 ? 2.35 : 3.63 - 2.35, 1.55, 'oval'))
    void f
    const [c, d] = W([7.32, 23.04], [1.75, 23.42]),
      h = bay(c, d, false, three(side > 0 ? 2.75 : Math.hypot(5.57, 0.38) - 2.75, 1.7, 'upper'))
    void h
    for (const [x, y, t] of [
      [10.35, 23.04, Math.PI],
      [6.67, 23.1, Math.PI],
      [2.4, 23.4, Math.PI],
    ] as const) {
      out.put(flat, [side * x, y, 6.58], t)
      if (fine) {
        const q = new Part()
        banded(q.m, front(), -0.6, 0.7, 0.6, 5.5, 0.48, 0.3, ASHLAR)
        box(q.m, [0, -0.15, 0], 1.3, 0.4, 0.7, 0, STONE)
        box(q.m, [0, -0.15, 5.92], 1.1, 0.36, 0.66, 0, STONE)
        out.put(q, [side * x, y, 0], t)
      }
    }
  }
  const back = bay([1.75, 23.42], [-1.75, 23.42], false, three(1.75, 2.05, 'eye', true))
  out.on(back, ironBalcony(2.5, 0.5, 0.95, fine), 1.75, 5.93)
  if (fine) {
    const p: V2[] = [
      [11.7, 22.4],
      [11, 23.04],
      [7.3, 23.06],
      [1.75, 23.44],
      [-1.75, 23.44],
      [-7.3, 23.06],
      [-11, 23.04],
      [-11.7, 22.4],
    ]
    sweep(
      m,
      p,
      [
        [0, 5.5],
        [0.14, 5.58],
        [0.14, 5.8],
        [0.34, 5.86],
        [0.34, 5.95],
        [0, 6],
      ],
      0,
      STONE,
    )
    sweep(
      m,
      p,
      [
        [0.1, 0],
        [0.1, 0.66],
        [0, 0.72],
      ],
      0,
      STONE,
    )
  }
  if (fine) {
    const p = [...mirror(FRONT), ...FRONT]
    sweep(
      m,
      p,
      [
        [0, 5.5],
        [0.12, 5.56],
        [0.12, 5.8],
        [0.3, 5.86],
        [0.3, 5.95],
        [0, 6],
      ],
      0,
      STONE,
    )
    sweep(
      m,
      p,
      [
        [0.08, 0],
        [0.08, 0.66],
        [0, 0.72],
      ],
      0,
      STONE,
    )
  }

  // doors: white, glazed, under a flat arch
  const door = new Part()
  {
    const w = 3.1,
      h = 4.35,
      f = front(),
      d = door.m,
      look = {
        w,
        h,
        sill: 0,
        sashes: 4,
        transom: 0.7,
        bars: [2, 4] as [number, number],
        frame: '#f1efe8',
        fw: 0.08,
        deep: 0.4,
        arch: 0.62,
        room: 'hall' as const,
      }
    door.panes.add(new Face([-w / 2, 0, 0], [0, -1, 0]), 0, 0, w, h, 0.07, look, 0.3)
    band(d, f, w, h, 0.62, 0.3, 0.14, STONE)
    band(d, f, w, h, 0.62, 0.07, 0.2, STONE, 0, 0.25)
    if (fine) {
      for (let i = 0; i < 4; i++) {
        const u = -w / 2 + 0.1 + i * 0.74
        f.block(d, u, 0.04, u + 0.68, 1.02, 0.07, 0.12, WHITE)
        f.block(d, u + 0.1, 0.16, u + 0.58, 0.9, 0.12, 0.14, WHITE)
      }
      f.block(d, -0.04, 0, 0.04, 3, 0.07, 0.15, WHITE)
      relief(d, f, 0, h + 0.3, 1.4, 0.8, { depth: 0.3, seed: 9, cols: 14, rows: 8, p: STONE })
      for (const s of [-1, 1])
        lathe(
          d,
          f.at(s * 0.16, 1.35, 0.17),
          [
            [0.03, 0],
            [0.035, 0.05],
            [0.0, 0.09],
          ],
          7,
          GOLD,
        )
    }
  }
  out.put(door, [0, 0.07, 0.47])
  out.put(door, [0, 23.42, 0.47], Math.PI)

  // entablature with the founder's inscription
  const line: V2[] = [...mirror(ENTABLATURE), ...ENTABLATURE.slice(0)],
    E = line.slice(0, -1),
    z = 14.93
  m.face(
    [...line].reverse().map(q => [q[0], q[1], z] as V3),
    STONE,
  )
  sweep(
    m,
    line,
    fine
      ? [
          [0, 0],
          [0, 0.22],
          [0.04, 0.24],
          [0.04, 0.46],
          [0.1, 0.52],
          [0.1, 0.58],
          [0.02, 0.6],
          [0.02, 1.42],
          [0.08, 1.46],
          [0.08, 1.66],
          [0.3, 1.72],
          [0.32, 1.84],
          [0.58, 1.94],
          [0.6, 2.12],
          [0.7, 2.24],
          [-1.4, 2.32],
        ]
      : [
          [0, 0],
          [0.02, 1.42],
          [0.6, 1.94],
          [0.7, 2.24],
          [-1.4, 2.32],
        ],
    z,
    STONE,
    true,
  )
  void E
  if (fine)
    for (let i = 0; i + 1 < line.length; i++) {
      const a = line[i],
        b = line[i + 1],
        L = Math.hypot(b[0] - a[0], b[1] - a[1])
      if (L < 0.5 || Math.abs(a[0]) + Math.abs(b[0]) > 23) continue
      const f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]),
        n = Math.floor(L / 0.26)
      for (let k = 0; k < n; k++) f.block(m, (k + 0.28) * (L / n), z + 1.5, (k + 0.72) * (L / n), z + 1.66, 0.08, 0.2, STONE)
    }
  for (const [text, x, w] of [
    ['MAXIMILIANO', -8.7, 1.75],
    ['FRIDERICO', -4.65, 2.5],
    ['AR·EL·C·E·P·M', 0, 3.1],
    ['PRINCIPE', 4.65, 2.3],
    ['MDCCLXVII', 8.7, 1.7],
  ] as const) {
    const a = Math.abs(x) > 7.7 ? 0 : Math.abs(x) > 3 ? Math.sign(x) * Math.atan2(1.26, 3.38) : 0,
      y = Math.abs(x) > 7.7 ? 1.85 : lineY(x)
    out.signs.push({
      kind: 'letters',
      text,
      fg: '#d9a233',
      bg: '#c9b994',
      at: [x + Math.sin(a) * 0.045, y - Math.cos(a) * 0.045, z + 1.01],
      bearing: 180 - (a * 180) / Math.PI,
      w: w * 1.15,
      h: 0.46,
    })
  }

  // pediment, bent with the wall
  const peak = 20.75,
    foot = 17.25,
    half = 7.9,
    up = (x: number) => foot + (peak - foot) * (1 - Math.abs(x) / half),
    xs = [-7.9, -6.36, -4.6, -2.98, -1.75, 0, 1.75, 2.98, 4.6, 6.36, 7.9]
  for (let i = 0; i + 1 < xs.length; i++) {
    const [a, b] = [xs[i], xs[i + 1]],
      [p, q] = [lineY(a) + 0.05, lineY(b) + 0.05]
    m.face(
      [
        [a, p, foot],
        [b, q, foot],
        [b, q, up(b)],
        [a, p, up(a)],
      ] as V3[],
      Math.abs(a + b) / 2 > 3.4 ? BRICK : STONE,
    )
  }
  sweep(
    m,
    xs.map(x => [x, lineY(x) + 0.05, up(x)] as V3),
    fine
      ? [
          [0, -0.42],
          [0.1, -0.36],
          [0.1, -0.2],
          [0.32, -0.12],
          [0.34, 0],
          [0.6, 0.1],
          [0.66, 0.34],
          [-1.2, 0.5],
        ]
      : [
          [0, -0.4],
          [0.6, 0.1],
          [0.66, 0.34],
          [-1.2, 0.5],
        ],
    0,
    STONE,
  )
  for (const s of [-1, 1])
    for (let i = 0; i < 5; i++) {
      const a = s * (1.6 * i),
        b = s * (1.6 * (i + 1)),
        q: V3[] = [
          [a, lineY(a) - 0.8, up(a) + 0.48],
          [b, lineY(b) - 0.8, up(b) + 0.48],
          [b, 4, up(b) + 0.5],
          [a, 4, up(a) + 0.5],
        ]
      m.face(s > 0 ? q : q.reverse(), GUTTER)
    }
  if (fine) {
    const f = new Face([0, -0.72, 0], [0, -1, 0])
    relief(m, f, 0, 19.15, 10.4, 3.9, {
      depth: 0.75,
      seed: 17,
      lumps: 130,
      cols: 64,
      rows: 30,
      p: STONE,
      bend: u => (Math.abs(u) < 1.6 ? 0 : (lineY(u) + 0.7) * 0.96),
      mask: (x, y) => {
        const a = Math.abs(x) * 5.2,
          top = 1.95 - Math.max(0, a - 0.9) * 0.5,
          low = -1.85 + Math.max(0, a - 3.4) * 0.12,
          z = y * 1.95
        return Math.max(0, Math.min(1, (top - z) * 2.4, (z - low) * 3.4, (5.1 - a) * 1.4))
      },
    })
    relief(m, new Face([0, -1.25, 0], [0, -1, 0]), 0, 18.9, 1.9, 2.5, {
      depth: 0.4,
      seed: 4,
      lumps: 26,
      cols: 16,
      rows: 18,
      p: STONE,
      mask: (x, y) => Math.max(0, 1 - Math.abs(x) ** 4 - Math.max(0, -y) ** 2 * x * x * 2 - y ** 6),
    })
    for (const s of [-1, 1]) {
      out.put(figure({ h: 2.2, seed: 11 + s, arms: 'wide' }, fine), [s * 1.95, -1.1, 17.8], s * 0.35)
      out.put(figure({ h: 1.35, seed: 15 + s, arms: 'up' }, fine), [s * 3.5, -0.6, 17.6], s * 0.7)
    }
    lathe(
      m,
      [0, -1.25, 20.1],
      [
        [0.55, 0],
        [0.6, 0.18],
        [0.42, 0.3],
        [0.5, 0.55],
        [0.2, 0.8],
        [0, 0.9],
      ],
      12,
      STONE,
    )
    for (const [s, p] of [
      [-1, COPPER],
      [1, GOLD],
    ] as const) {
      const a: V3 = [s * 0.35, -1.35, 23.05],
        b: V3 = [s * 1.15, -1.75, 23.35]
      tube(m, [a, b], 0.035, 6, p)
      tube(m, [b, [s * 1.42, -1.88, 23.45]], i => [0.05, 0.2][i], 9, p)
    }
  }
  out.put(figure({ h: 2.6, seed: 5, arms: 'wide', wings: true }, fine), [0, -1.05, 20.8])

  // attic: brick panels under interlaced stone, sculpture on the posts
  const attic: V2[] = [
      [2.6, 0.2],
      [6.7, 1.75],
      [7.4, 2.25],
      [9.3, 2.3],
      [11.1, 2.3],
      [11.72, 2.9],
      [11.72, 6.2],
    ],
    ring = new Part()
  if (fine) {
    const n = 18,
      r0 = 0.47,
      r1 = 0.62
    ring.m.paint(STONE)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.28319,
        b = ((i + 1) / n) * 6.28319,
        P = (t: number, r: number, d: number): V3 => [Math.cos(t) * r, -d, Math.sin(t) * r]
      ring.m.face([P(a, r0, 0.07), P(a, r1, 0.07), P(b, r1, 0.07), P(b, r0, 0.07)].reverse())
      ring.m.face([P(a, r1, 0.07), P(a, r1, 0), P(b, r1, 0), P(b, r1, 0.07)].reverse())
      ring.m.face([P(b, r0, 0.07), P(b, r0, 0), P(a, r0, 0), P(a, r0, 0.07)].reverse())
    }
  }
  for (const side of [1, -1] as const) {
    const p = side > 0 ? attic : mirror(attic)
    for (let i = 0; i + 1 < p.length; i++) {
      const f = wall(out, p[i], p[i + 1], 17.2, 19.6, BRICK, [], fine),
        L = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1])
      if (!fine || L < 0.9) {
        f.panel(m, 0, 17.2, L, 19.6, 0.08, STONE)
        continue
      }
      f.block(m, 0, 17.2, L, 17.95, -0.1, 0.1, STONE)
      for (const u of [0.2, L - 0.2]) f.block(m, u - 0.2, 17.9, u + 0.2, 19.6, 0, 0.1, STONE)
      const n = Math.max(1, Math.floor((L - 0.5) / 0.92))
      for (let k = 0; k < n; k++) out.on(f, ring, 0.4 + ((L - 0.8) * (k + 0.5)) / n, 18.74)
      for (let k = 0; k <= n; k++) {
        const u = 0.4 + ((L - 0.8) * k) / n
        m.face([f.at(u, 18.42, 0.05), f.at(u + 0.2, 18.74, 0.05), f.at(u, 19.06, 0.05), f.at(u - 0.2, 18.74, 0.05)], STONE)
      }
    }
    sweep(
      m,
      p,
      [
        [0.1, 19.5],
        [0.2, 19.58],
        [0.26, 19.74],
        [0.26, 19.86],
        [-0.5, 19.92],
      ],
      0,
      STONE,
    )
    for (const [x, y, w] of [
      [6.95, 1.75, 0.95],
      [9.3, 2.2, 0.85],
      [11.25, 2.45, 1.25],
    ]) {
      box(m, [side * x, y, 17.2], w, w, 2.85, side * (x < 8 ? 0.4 : 0), STONE)
      box(m, [side * x, y, 20.05], w + 0.24, w + 0.24, 0.16, side * (x < 8 ? 0.4 : 0), STONE, true)
    }
    const guard = figure({ h: 2.35, seed: 20 + side, plinth: 0.3 }, fine)
    if (fine && side < 0)
      tube(
        guard.m,
        [
          [-0.42, -0.3, 0.3],
          [-0.42, -0.3, 3.15],
        ],
        0.025,
        5,
        GOLD,
      )
    out.put(guard, [side * 9.3, 2.2, 20.2])
    out.put(figure({ h: 2, seed: 33 + side, arms: 'wide', plinth: 0.25 }, fine), [side * 6.95, 1.75, 20.2], side * 0.4)
    out.put(vase(2.7, STONE, fine, 3 + side), [side * 11.25, 2.45, 20.2])
    if (fine) {
      out.put(figure({ h: 2.1, seed: 40 + side, plinth: 0.3 }, fine), [side * 6.9, 23.1, 17.3], Math.PI)
      out.put(vase(2.1, STONE, fine, 12 + side), [side * 11.2, 22.7, 17.3])
    }
  }

  // garden pediment
  const gy = 23.75,
    gp = 7.4,
    rise = 3.1,
    gf = new Face([0, gy, 0], [0, 1, 0])
  m.face([gf.at(-gp, 17.25), gf.at(gp, 17.25), gf.at(0, 17.25 + rise)], ASHLAR)
  sweep(
    m,
    [
      [gp + 0.3, gy, 17.1],
      [0, gy, 17.25 + rise],
      [-gp - 0.3, gy, 17.1],
    ] as V3[],
    [
      [0, -0.3],
      [0.12, -0.2],
      [0.4, 0],
      [0.56, 0.1],
      [0.6, 0.32],
      [-1.2, 0.44],
    ],
    0,
    STONE,
  )
  for (const s of [-1, 1]) {
    const q: V3[] = [
      [s * (gp + 0.4), gy, 17.5],
      [0, gy, 17.7 + rise],
      [0, 18, 17.7 + rise],
      [s * (gp + 0.4), 18, 17.5],
    ]
    m.face(s < 0 ? q.reverse() : q, GUTTER)
  }
  if (fine) {
    relief(m, gf, 0, 18.35, 6.4, 1.9, {
      depth: 0.4,
      seed: 51,
      lumps: 60,
      cols: 40,
      rows: 14,
      p: STONE,
      mask: (x, y) => Math.max(0, 1 - Math.abs(x) - Math.max(0, y) * 0.8) * 2.2,
    })
    out.put(figure({ h: 2.2, seed: 61, plinth: 0.4 }, fine), [0, 23.5, 20.5], Math.PI)
  }
  sweep(
    m,
    [
      [11.6, 6],
      [11.6, 22.5],
      [11.2, 22.95],
      [7.6, 23.2],
    ],
    [
      [0.35, 17.27],
      [-0.45, 17.95],
    ],
    0,
    COPPER,
    false,
    false,
  )
  sweep(
    m,
    [
      [-7.6, 23.2],
      [-11.2, 22.95],
      [-11.6, 22.5],
      [-11.6, 6],
    ],
    [
      [0.35, 17.27],
      [-0.45, 17.95],
    ],
    0,
    COPPER,
    false,
    false,
  )

  // steep roof, pale cornice, low pyramid
  const lo = 17.9,
    hi = 23.4,
    steps = 5,
    at = (t: number): [number, number, number] => {
      const k = 1 - (1 - t) ** 1.7
      return [11.15 - 1.4 * k, 2.55 + 1.05 * k, 22.5 - 2 * k]
    },
    rings = Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps,
        [x, y0, y1] = at(t),
        h = lo + (hi - lo) * t
      return [
        [-x, y0, h],
        [x, y0, h],
        [x, y1, h],
        [-x, y1, h],
      ] as V3[]
    })
  for (let i = 0; i < steps; i++)
    for (let k = 0; k < 4; k++) m.face([rings[i][k], rings[i][(k + 1) % 4], rings[i + 1][(k + 1) % 4], rings[i + 1][k]], SLATE)
  const K: V2[] = [
    [-9.75, 3.6],
    [9.75, 3.6],
    [9.75, 20.5],
    [-9.75, 20.5],
  ]
  sweep(
    m,
    K,
    [
      [0, -0.12],
      [0.12, -0.04],
      [0.16, 0.2],
      [0.24, 0.3],
      [-0.3, 0.36],
    ],
    hi,
    PALE,
    true,
  )
  const T: V2[] = [
    [-1.7, 10.55],
    [1.7, 10.55],
    [1.7, 13.95],
    [-1.7, 13.95],
  ]
  for (let k = 0; k < 4; k++) {
    const j = (k + 1) % 4
    m.face(
      [
        [K[k][0], K[k][1], hi + 0.33],
        [K[j][0], K[j][1], hi + 0.33],
        [T[j][0], T[j][1], 26.7],
        [T[k][0], T[k][1], 26.7],
      ],
      SLATE,
    )
  }
  if (fine) {
    const r = K.map(q => [q[0] * 0.985, 12.05 + (q[1] - 12.05) * 0.985, hi + 0.72] as V3)
    tube(m, [...r, r[0]], 0.022, 4, IRON)
    for (let k = 0; k < 4; k++)
      for (let i = 0; i < 9; i++) {
        const a = r[k],
          b = r[(k + 1) % 4],
          t = i / 9
        tube(
          m,
          [
            [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, hi + 0.34],
            [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, hi + 0.72],
          ],
          0.014,
          3,
          IRON,
        )
      }
  }
  const lucarne = (w: number, h: number) =>
      dormer({ w, h, e: 0.16, back: v => 0.25 + v * 0.3, slate: SLATE, trim: WHITE, bars: [3, 5] }, fine),
    big = lucarne(1.5, 1.95)
  for (const s of [-1, 1]) {
    out.put(big, [s * 4.55, 2.75, 20.75])
    out.put(lucarne(1.1, 1.3), [s * 10.75, 8.5, 20.6], (s * Math.PI) / 2)
    out.put(big, [s * 4.55, 22.3, 20.55], Math.PI)
  }
  out.put(dormer({ w: 2.2, h: 0.75, e: 0.14, back: v => 0.4 + v * 2.4, slate: SLATE, trim: WHITE, bars: [4, 2] }, fine), [0, 4.6, 24.15])
  tower(out, fine)

  // steps and ramps in front of the door
  const low: Paint = { mat: 'dressed', tint: '#a99c83' }
  for (let i = 0; i < 3; i++) box(m, [0, -2 + i * 0.19 - 0.35, 0], 6.4 - i * 0.1, 3.5 - i * 0.7 + 0.9, 0.155 * (i + 1), 0, low)
  for (const s of [-1, 1]) {
    const q: V3[] = [
      [s * 3.1, -3.35, 0.465],
      [s * 9.2, -2.2, 0.02],
      [s * 9.2, -0.5, 0.02],
      [s * 3.1, -0.9, 0.465],
    ]
    m.face(s > 0 ? q : q.reverse(), low)
    const e: V3[] = [
      [s * 3.1, -3.35, 0],
      [s * 9.2, -2.2, 0],
      [s * 9.2, -2.2, 0.03],
      [s * 3.1, -3.35, 0.47],
    ]
    m.face(s > 0 ? e : e.reverse(), low)
    if (!fine) continue
    for (const h of [0.5, 0.95])
      tube(
        m,
        [
          [s * 3.2, -3.3, 0.465 + h],
          [s * 9.1, -2.18, 0.03 + h],
        ],
        0.022,
        6,
        IRON,
      )
    for (let i = 0; i < 6; i++) {
      const t = i / 5
      tube(
        m,
        [
          [s * (3.2 + 5.9 * t), -3.3 + 1.12 * t, 0.4 - 0.4 * t],
          [s * (3.2 + 5.9 * t), -3.3 + 1.12 * t, 1.415 - 0.435 * t],
        ],
        0.02,
        6,
        IRON,
      )
    }
    const l = new Part()
    lathe(
      l.m,
      [0, 0, 0],
      [
        [0.12, 0],
        [0.05, 0.2],
        [0.045, 2.3],
        [0.09, 2.35],
        [0.06, 2.45],
      ],
      9,
      IRON,
    )
    lathe(
      l.m,
      [0, 0, 2.45],
      [
        [0.11, 0],
        [0.19, 0.42],
      ],
      6,
      { mat: 'glow', tint: '#efe9d8' },
    )
    lathe(
      l.m,
      [0, 0, 2.87],
      [
        [0.24, 0],
        [0.05, 0.2],
        [0.02, 0.34],
      ],
      6,
      IRON,
    )
    out.put(l, [s * 3.15, -3.6, 0])
    out.put(l, [s * 2.55, -0.95, 0.46])
  }
  for (let i = 0; i < 3; i++) box(m, [0, 24.6 - i * 0.35, 0], 5.6 - i * 0.3, 2.4 - i * 0.7, 0.155 * (i + 1), 0, low)
  {
    const H = out.hit
    H.face([
      [-9.2, -2.3, 0],
      [9.2, -2.3, 0],
      [3.2, -2.3, 0.46],
      [-3.2, -2.3, 0.46],
    ])
    H.face([
      [-3.2, -3.9, 0],
      [3.2, -3.9, 0],
      [3.2, -3, 0.46],
      [-3.2, -3, 0.46],
    ])
    H.face([
      [-3.2, -3, 0.46],
      [3.2, -3, 0.46],
      [3.2, 0.3, 0.46],
      [-3.2, 0.3, 0.46],
    ])
    for (const s of [-1, 1]) {
      const q: V3[] = [
        [s * 3.2, -3, 0.46],
        [s * 9.2, -2.2, 0],
        [s * 9.2, 0, 0],
        [s * 3.2, 0, 0.46],
      ]
      H.face(s > 0 ? q : q.reverse())
    }
    H.face([
      [3, 26, 0],
      [-3, 26, 0],
      [-3, 24.9, 0.46],
      [3, 24.9, 0.46],
    ])
    H.face([
      [3, 24.9, 0.46],
      [-3, 24.9, 0.46],
      [-3, 23, 0.46],
      [3, 23, 0.46],
    ])
  }
}

/** Bell tower: clocks, four open arches, bells, copper dome, gold angel. */
function tower(out: Part, fine: boolean) {
  const t = new Part(),
    m = t.m,
    n = fine ? 24 : 10
  lathe(
    m,
    [0, 0, 26.2],
    [
      [2.55, 0],
      [1.95, 0.5],
      [1.75, 1],
    ],
    8,
    SLATE,
  )
  box(m, [0, 0, 26.6], 2.7, 2.7, 1.55, 0, COPPER)
  if (fine)
    for (let k = 0; k < 4; k++) {
      const f = new Face(
          [Math.sin((k * Math.PI) / 2) * 1.35, -Math.cos((k * Math.PI) / 2) * 1.35, 27.35],
          [Math.sin((k * Math.PI) / 2), -Math.cos((k * Math.PI) / 2), 0],
        ),
        R = 1.02,
        rim = 14
      m.paint(COPPER)
      for (let i = 0; i < rim; i++) {
        const a = -0.35 + (3.84 * i) / rim,
          b = -0.35 + (3.84 * (i + 1)) / rim,
          P = (q: number, r: number, d: number) => f.at(Math.cos(q) * r, Math.sin(q) * r, d)
        m.face([P(a, 0.8, 0.16), P(a, R, 0.22), P(b, R, 0.22), P(b, 0.8, 0.16)])
        m.face([P(a, R, 0.22), P(a, R, -0.3), P(b, R, -0.3), P(b, R, 0.22)])
        m.face([P(b, 0.8, 0.16), P(b, 0.8, 0), P(a, 0.8, 0), P(a, 0.8, 0.16)])
      }
    }
  const dial = clock(0.8, fine)
  for (let k = 0; k < 4; k++)
    t.put(dial, [Math.sin((k * Math.PI) / 2) * 1.37, -Math.cos((k * Math.PI) / 2) * 1.37, 27.35], (k * Math.PI) / 2)
  lathe(
    m,
    [0, 0, 28.1],
    [
      [1.5, 0],
      [1.72, 0.08],
      [1.75, 0.22],
      [1.5, 0.34],
      [0, 0.36],
    ],
    n,
    COPPER,
  )
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + (k * Math.PI) / 2,
      w = 0.46
    lathe(
      m,
      [0, 0, 28.4],
      [
        [1.42, 0],
        [1.42, 3.5],
      ],
      fine ? 6 : 2,
      COPPER,
      a - w,
      a + w,
    )
    lathe(
      m,
      [0, 0, 28.4],
      [
        [1.12, 3.5],
        [1.12, 0],
      ],
      fine ? 4 : 2,
      COPPER,
      a - w,
      a + w,
    )
    for (const s of [-1, 1]) {
      const b = a + s * w,
        q: V3[] = [
          [Math.cos(b) * 1.12, Math.sin(b) * 1.12, 28.4],
          [Math.cos(b) * 1.42, Math.sin(b) * 1.42, 28.4],
          [Math.cos(b) * 1.42, Math.sin(b) * 1.42, 31.9],
          [Math.cos(b) * 1.12, Math.sin(b) * 1.12, 31.9],
        ]
      m.face(s > 0 ? q.reverse() : q)
    }
    if (fine)
      for (const s of [-0.7, 0.7]) {
        const b = a + s * w
        lathe(
          m,
          [Math.cos(b) * 1.4, Math.sin(b) * 1.4, 28.4],
          [
            [0.15, 0],
            [0.15, 0.25],
            [0.11, 0.3],
            [0.1, 2.95],
            [0.15, 3.05],
            [0.17, 3.3],
            [0.17, 3.5],
          ],
          8,
          COPPER,
        )
      }
    if (!fine) continue
    const c = (k * Math.PI) / 2,
      h: V3[] = []
    for (let i = 0; i <= 6; i++) {
      const b = c - 0.33 + (0.66 * i) / 6
      h.push([Math.cos(b) * 1.38, Math.sin(b) * 1.38, 0])
    }
    for (const z of [28.75, 29.05, 29.35])
      tube(
        m,
        h.map(q => [q[0], q[1], z] as V3),
        0.025,
        5,
        COPPER,
      )
    for (let i = 1; i < 6; i++)
      tube(
        m,
        [
          [h[i][0], h[i][1], 28.4],
          [h[i][0], h[i][1], 29.35],
        ],
        0.018,
        4,
        COPPER,
      )
    for (let i = 0; i < 6; i++) {
      const top = (j: number) => 31.35 + 0.45 * Math.sin((j / 6) * Math.PI)
      m.face(
        [
          [h[i][0], h[i][1], top(i)],
          [h[i + 1][0], h[i + 1][1], top(i + 1)],
          [h[i + 1][0], h[i + 1][1], 31.9],
          [h[i][0], h[i][1], 31.9],
        ],
        COPPER,
      )
      m.face(
        [
          [h[i][0] * 0.97, h[i][1] * 0.97, 31.9],
          [h[i + 1][0] * 0.97, h[i + 1][1] * 0.97, 31.9],
          [h[i + 1][0] * 0.97, h[i + 1][1] * 0.97, top(i + 1)],
          [h[i][0] * 0.97, h[i][1] * 0.97, top(i)],
        ],
        COPPER,
      )
    }
  }
  if (fine) {
    for (const [x, y, z, r] of [
      [0, 0, 30.5, 0.42],
      [0.35, 0.2, 29.7, 0.3],
      [-0.35, -0.2, 29.7, 0.3],
      [0.1, -0.4, 29.05, 0.24],
      [-0.15, 0.4, 29.05, 0.24],
    ])
      lathe(
        m,
        [x, y, z],
        [
          [r, 0],
          [r * 0.88, r * 0.2],
          [r * 0.62, r * 0.7],
          [r * 0.55, r * 1.2],
          [r * 0.3, r * 1.5],
          [0.03, r * 1.55],
          [0.03, r * 2],
        ],
        12,
        { mat: 'metal', tint: '#3f4a42' },
      )
    for (const z of [29.6, 30.4, 31.3]) {
      box(m, [0, 0, z], 2.1, 0.08, 0.08, 0.3, IRON)
      box(m, [0, 0, z], 0.08, 2.1, 0.08, 0.3, IRON)
    }
  } else
    lathe(
      m,
      [0, 0, 28.4],
      [
        [1, 0],
        [1, 3.5],
      ],
      8,
      IRON,
    )
  lathe(
    m,
    [0, 0, 31.9],
    [
      [1.45, 0],
      [1.5, 0.16],
      [1.8, 0.3],
      [1.98, 0.42],
      [2, 0.56],
      [1.62, 0.72],
      [1.56, 0.76],
      [1.56, 1.02],
      [1.64, 1.08],
      [1.6, 1.16],
      [1.52, 1.44],
      [1.34, 1.8],
      [1.06, 2.1],
      [0.7, 2.34],
      [0.34, 2.5],
      [0.26, 2.62],
      [0.24, 2.95],
      [0.36, 3.02],
      [0.34, 3.12],
      [0.12, 3.25],
      [0.09, 3.4],
    ],
    n,
    COPPER,
  )
  m.face(
    Array.from({ length: n }, (_, i): V3 => [Math.cos(-(i / n) * 6.28319) * 1.45, Math.sin(-(i / n) * 6.28319) * 1.45, 31.9]),
    COPPER,
  )
  if (fine)
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * 6.28319
      tube(
        m,
        (
          [
            [1.62, 33.06],
            [1.54, 33.34],
            [1.36, 33.7],
            [1.08, 34],
            [0.72, 34.24],
            [0.36, 34.4],
          ] as V2[]
        ).map(q => [Math.cos(a) * q[0], Math.sin(a) * q[0], q[1]] as V3),
        0.035,
        5,
        COPPER,
      )
    }
  lathe(
    m,
    [0, 0, 35.2],
    [
      [0.05, 0],
      [0.2, 0.06],
      [0.29, 0.2],
      [0.31, 0.32],
      [0.29, 0.44],
      [0.2, 0.57],
      [0.04, 0.63],
    ],
    fine ? 16 : 6,
    GOLD,
  )
  const angel = figure({ h: 2.75, seed: 9, p: GOLD, arms: 'up', wings: true }, fine)
  t.put(angel, [0, 0, 35.8])
  if (fine) {
    const w: V3[] = Array.from({ length: 13 }, (_, i) => [
      0.52 + Math.cos((i / 12) * 6.283) * 0.24,
      -0.28,
      39.05 + Math.sin((i / 12) * 6.283) * 0.24,
    ])
    tube(m, w, 0.04, 5, GOLD)
  }
  out.put(t, [0, 12.25, 0])
}

/** The low gatehouse on the north side and the open gate wall on the south side. */
function gates(out: Part, fine: boolean) {
  const m = out.m,
    y = -21.6,
    ring: V2[] = [
      [50.6, y],
      [58.5, y],
      [58.5, -6.35],
      [50.6, -6.35],
    ],
    arch = (cx: number, w: number, h: number) => (f: Face) => {
      const n = 12,
        o: V3[] = [f.at(cx - w / 2, 0), f.at(cx + w / 2, 0)]
      for (let i = 0; i <= n; i++) {
        const a = (Math.PI * i) / n
        o.push(f.at(cx + (Math.cos(a) * w) / 2, h - w / 2 + (Math.sin(a) * w) / 2))
      }
      return o
    }
  const f = front(0, 0),
    N = new Face([0, y, 0], [0, -1, 0])
  m.face([N.at(50.6, 0), N.at(58.5, 0), N.at(58.5, 5), N.at(50.6, 5)], ASHLAR, fine ? [arch(55.3, 3.4, 3.75)(N)] : [])
  void f
  for (const [a, b] of [
    [ring[1], ring[2]],
    [ring[2], ring[3]],
  ] as const)
    wall(out, a, b, 0, 5, BRICK, [], fine)
  m.face(
    ring.map(q => [q[0], q[1], 5.02] as V3),
    'roof-flat',
  )
  const south = (d: number) => new Face([0, d, 0], [0, d < -21 ? -1 : 1, 0]),
    S0 = south(-21.7),
    S1 = south(-20.8)
  m.face([S0.at(-59.6, 0), S0.at(-50.8, 0), S0.at(-50.8, 5), S0.at(-59.6, 5)], ASHLAR, [arch(-55.5, 3.3, 3.9)(S0)])
  m.face([S1.at(50.8, 0), S1.at(59.6, 0), S1.at(59.6, 5), S1.at(50.8, 5)], ASHLAR, [arch(55.5, 3.3, 3.9)(S1)])
  m.face(
    [
      [-59.6, -20.8, 0],
      [-59.6, -21.7, 0],
      [-59.6, -21.7, 5],
      [-59.6, -20.8, 5],
    ],
    ASHLAR,
  )
  m.face(
    [
      [-59.6, -21.7, 5],
      [-50.8, -21.7, 5],
      [-50.8, -20.8, 5],
      [-59.6, -20.8, 5],
    ],
    ASHLAR,
  )
  {
    const o = arch(-55.5, 3.3, 3.9)(S0)
    m.paint(ASHLAR)
    for (let i = 1; i < o.length; i++) {
      const a = o[i],
        b = o[(i + 1) % o.length]
      m.face([a, b, [b[0], -20.8, b[2]], [a[0], -20.8, a[2]]])
    }
  }
  for (const [line, solid] of [
    [
      [
        [50.6, y],
        [58.5, y],
        [58.5, -6.35],
      ],
      false,
    ],
    [
      [
        [-59.6, -20.8],
        [-59.6, -21.7],
        [-50.8, -21.7],
      ],
      true,
    ],
  ] as [V2[], boolean][]) {
    sweep(
      m,
      line,
      [
        [0, 4.55],
        [0.08, 4.6],
        [0.08, 4.8],
        [0.26, 4.92],
        [0.3, 5.08],
        [-0.3, 5.12],
      ],
      0,
      STONE,
    )
    if (fine)
      sweep(
        m,
        line,
        [
          [0.06, 0],
          [0.06, 0.5],
          [0, 0.56],
        ],
        0,
        STONE,
      )
    if (!solid)
      balustrade(
        out,
        line.map(q => [q[0] - 0.18, q[1] + 0.18] as V2),
        5.1,
        { h: 0.95 },
        fine,
      )
    else if (fine)
      balustrade(
        out,
        [
          [-59.4, -21.3],
          [-51, -21.3],
        ],
        5.1,
        { h: 0.95 },
        fine,
      )
  }
  if (!fine) return
  for (const [cx, w, h, Y] of [
    [55.3, 3.4, 3.75, y],
    [-55.5, 3.3, 3.9, -21.7],
  ]) {
    const g = new Face([cx, Y, 0], [0, -1, 0]),
      n = 12,
      P = (a: number, r: number, d: number) => g.at(Math.cos(a) * r, h - w / 2 + Math.sin(a) * r, d)
    m.paint(STONE)
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * i) / n,
        b = (Math.PI * (i + 1)) / n,
        r0 = w / 2,
        r1 = r0 + 0.42
      m.face([P(a, r0, 0.1), P(a, r1, 0.1), P(b, r1, 0.1), P(b, r0, 0.1)])
      m.face([P(a, r1, 0.1), P(a, r1, 0), P(b, r1, 0), P(b, r1, 0.1)])
      m.face([P(b, r0, 0.1), P(b, r0, 0), P(a, r0, 0), P(a, r0, 0.1)])
    }
    for (const s of [-1, 1])
      banded(
        m,
        new Face([cx + s * (w / 2 + 0.5), Y, 0], [0, -1, 0]),
        s > 0 ? -0.5 : -0.36,
        0.56,
        s > 0 ? 0.36 : 0.5,
        h - w / 2,
        0.42,
        0.08,
        STONE,
      )
    for (const s of [-1, 1]) banded(m, new Face([cx + s * 3.45, Y, 0], [0, -1, 0]), -0.45, 0.56, 0.45, 4.55, 0.44, 0.07, STONE)
  }
  {
    const g = new Face([55.3, y + 0.3, 0], [0, -1, 0]),
      o = arch(0, 3.4, 3.75)(g)
    m.face(o, WHITE)
    m.paint(ASHLAR)
    const a = arch(55.3, 3.4, 3.75)(N)
    for (let i = 1; i < a.length; i++) {
      const p = a[i],
        q = a[(i + 1) % a.length]
      m.face([p, q, [q[0], y + 0.3, q[2]], [p[0], y + 0.3, p[2]]])
    }
    for (let i = 0; i < 17; i++) {
      const u = -1.6 + i * 0.2,
        h = 2.05 + Math.sqrt(Math.max(0, 1.7 ** 2 - u * u)) - 0.06
      g.block(m, u - 0.012, 0.05, u + 0.012, h, 0, 0.025, { mat: 'paint', tint: '#c9c8c0' })
    }
    g.block(m, -1.68, 2.0, 1.68, 2.12, 0, 0.05, WHITE)
  }
  {
    const w = 3.3
    for (let i = 0; i <= 20; i++) {
      const u = -1.6 + i * 0.16,
        h = 3.9 - w / 2 + Math.sqrt(Math.max(0, (w / 2) ** 2 - u * u))
      tube(
        m,
        [
          [-55.5 + u, -21.25, 0.05],
          [-55.5 + u, -21.25, h - 0.04],
        ],
        0.013,
        4,
        IRON,
      )
    }
    for (const z of [0.25, 1.3, 2.25])
      tube(
        m,
        [
          [-57.12, -21.25, z],
          [-53.88, -21.25, z],
        ],
        0.02,
        5,
        IRON,
      )
  }
  for (const [x, z] of [
    [58.3, 6.05],
    [50.9, 6.05],
    [-59.4, 6.05],
    [-51.2, 6.05],
  ])
    out.put(vase(1.1, STONE, fine, 6), [x, y + 0.2, z])
}
export default landmark({
  title: 'Schloss Münster',
  at: [227.09, 146.39],
  bearing: 93.82,
  z: 60.36,
  sources: [
    'Geobasis NRW: LoD2 ground plan DENW49AL00009MyN and surface model',
    'https://commons.wikimedia.org/wiki/Category:Schloss_(Münster)',
    'https://de.wikipedia.org/wiki/Schloss_Münster',
  ],
  build: c => {
    const p = palace(c),
      H = p.hit
    prism(
      H,
      [
        [50.6, -21.6],
        [58.5, -21.6],
        [58.5, -6.35],
        [50.6, -6.35],
      ],
      -0.5,
      5,
    )
    for (const [a, b] of [
      [-59.6, -57.15],
      [-53.85, -50.8],
    ])
      prism(
        H,
        [
          [a, -21.7],
          [b, -21.7],
          [b, -20.8],
          [a, -20.8],
        ],
        -0.5,
        5,
      )
    prism(
      H,
      [
        [-57.15, -21.3],
        [-53.85, -21.3],
        [-53.85, -21.2],
        [-57.15, -21.2],
      ],
      -0.5,
      3.5,
    )
    return p
  },
})
