// Prinzipalmarkt 20, the corner house at Rothenburg: rose-brown roughcast, three sunk window bays between flat strips, a gable
// with hollow sides and small volutes under a broad keel-shaped cornice, and an arcade that goes round the corner.
//
// Measured on two photos whose cameras were solved: 0405a (frontal) for the front and 0274 for the side to Rothenburg.
import { arc } from '../../../../../kit/arcade.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, mitres, random, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { shop } from './markt-laden.ts'
import { back, edges, eyeOf, F, hopper, lampOf, lineOf, PALE, PIPE, reveal, site, spotOf, type Win } from './markt-parts.ts'

type Stone = Exclude<Paint, string>
const L = 7.46,
  /** The front piece of the survey ends here. The real passage is 1.5 m deeper, but there the body of the house begins. */ D = 2.74,
  TOP = 3.62, // ceiling of the passage
  t = 0.62, // thickness of the walls on the ground floor
  T = 0.45, // and of the gable
  SUNK = 0.09, // depth of the window bays
  FLUSH = 0.008, // the dressings lie even with the plaster; this keeps the two apart
  LAP = 0.05, // the plaster runs on behind them, so that nobody looks through the gap from the side
  DEEP = 0.25, // the pavement slopes, so everything reaches a little below it
  C = 3.883, // axis of the gable
  PLASTER: Stone = { mat: 'plaster', tint: '#8e7864' },
  STONE: Stone = { mat: 'stone', tint: '#c0a786' },
  PIER: Stone = { mat: 'stone', tint: '#93826f' },
  /** The picture of the material 'stone' has an upright joint every 0.6 m, which no column has. */ SHAFT: Stone = {
    mat: 'plaster',
    tint: '#93826f',
  },
  KEELSTONE: Stone = { mat: 'stone', tint: '#806c58' },
  SLATE: Stone = { mat: 'stone', tint: '#5b5753' },
  /** New sheet metal, dull and pale. As metal it would mirror the dark side of the sky. */ ZINC: Stone = { mat: 'paint', tint: '#b2b9bd' },
  LEAD: Stone = { mat: 'metal', tint: '#6d6f72' },
  COPPER: Stone = { mat: 'copper', tint: '#6d9385' },
  /** Like the body behind, which the recipe paints. The real tiles are a little redder. */ TILE: Stone = {
    mat: 'roof-tile',
    tint: '#7f4f3a',
  },
  WHITE: Stone = { mat: 'paint', tint: '#dddcd6' },
  GOLD: Stone = { mat: 'metal', tint: '#c99a3c' },
  GREY: Stone = { mat: 'paint', tint: '#92908a' },
  PLATE: Stone = { mat: 'paint', tint: '#2a2c2e', turn: true },
  /** The side to Rothenburg as a sheet of paper, from the neighbour on the left to the corner on the right. */
  S = new Face([-0.27, 2.87, 0], [-0.99561, -0.09366, 0]),
  SL = 2.883

// ---- lines ------------------------------------------------------------------------------------------------
const quarter = (c: number, v: number, a: number, b: number, n: number): V2[] =>
  Array.from({ length: n + 1 }, (_, i): V2 => [c + a * Math.cos((i / n) * Math.PI * 0.5), v + b * Math.sin((i / n) * Math.PI * 0.5)])
/** The three arches of the front, from the left foot to the right one. The third is lopsided: its right half is wider and comes down lower, to the older head of the pier it shares with No 21. */
const arches = (n: number): V2[][] => [
  lineOf({ u0: 0.688, u1: 2.457, spring: 2.527 }, n),
  lineOf({ u0: 3.033, u1: 4.793, spring: 2.527 }, n),
  [
    [5.411, 2.5],
    ...quarter(6.19, 2.6, -0.779, 0.752, n / 2),
    ...quarter(6.19, 2.15, 1.017, 1.202, n / 2 + 1)
      .reverse()
      .slice(1),
  ],
]
/** The one arch of the side. On the left it stands on the ground, on the right on the corner column. */
const sideArch = (n: number): V2[] => [[0.2, -DEEP], ...lineOf({ u0: 0.2, u1: 2.183, spring: 2.4, rise: 0.97 }, n), [2.183, 2.32]]
/** The same line `w` further out. The feet of an arch move level, so that its stones sit flat on the springers. */
const beside = (l: readonly V2[], w: number, arch = true): V2[] => {
  const o = mitres(l, false)
  return l.map((q, i): V2 =>
    arch && !i ? [q[0] - w, q[1]] : arch && i === l.length - 1 ? [q[0] + w, q[1]] : [q[0] - o[i][0] * w, q[1] - o[i][1] * w],
  )
}
/** The hollow sides of the gable from the foot up to the volute: outer edge, inner edge of its stones. */
type Pair = readonly [u: number, v: number, inU: number, inV: number]
const LEFT: readonly Pair[] = [
    [0, 13.17, 0.06, 13.05],
    [0.275, 13.23, 0.31, 13.065],
    [0.5, 13.325, 0.585, 13.155],
    [0.7, 13.45, 0.8, 13.3],
    [0.9, 13.61, 1.02, 13.505],
    [1.05, 13.775, 1.18, 13.69],
    [1.2, 14, 1.33, 13.9],
    [1.3, 14.2, 1.44, 14.11],
    [1.375, 14.39, 1.53, 14.335],
    [1.425, 14.575, 1.585, 14.545],
    [1.455, 14.75, 1.625, 14.755],
    [1.4625, 14.9, 1.637, 14.92],
    [1.445, 15.05, 1.605, 15.085],
    [1.425, 15.12, 1.545, 15.19],
    [1.41, 15.19, 1.46, 15.265],
    [1.37, 15.255, 1.38, 15.303],
    [1.32, 15.275, 1.31, 15.3],
  ],
  RIGHT: readonly Pair[] = [
    [7.46, 13.135, 7.4, 13],
    [7.225, 13.238, 7.15, 13.088],
    [6.975, 13.355, 6.86, 13.255],
    [6.775, 13.575, 6.63, 13.475],
    [6.625, 13.788, 6.485, 13.69],
    [6.5, 14, 6.365, 13.9],
    [6.423, 14.18, 6.285, 14.13],
    [6.363, 14.375, 6.213, 14.36],
    [6.32, 14.6, 6.165, 14.6],
    [6.305, 14.8, 6.145, 14.8],
    [6.3125, 15.025, 6.1625, 14.99],
    [6.335, 15.1, 6.2, 15.125],
    [6.345, 15.17, 6.27, 15.225],
    [6.36, 15.24, 6.345, 15.29],
    [6.4, 15.255, 6.42, 15.298],
  ],
  /** Lower edge of the cornice on the wall, left half: nearly level at its end, steep at the point. */
  HALF: readonly V2[] = [
    [1.293, 15.3125],
    [1.45, 15.3125],
    [1.8, 15.375],
    [2.15, 15.46],
    [2.45, 15.56],
    [2.78, 15.69],
    [3.05, 15.812],
    [3.36, 16.005],
    [3.633, 16.205],
    [C, 16.42],
  ],
  KEEL: readonly V2[] = [
    ...HALF,
    ...HALF.slice(0, -1)
      .reverse()
      .map((q): V2 => [2 * C - q[0], q[1]]),
  ],
  /** Its profile, [out, up] from below: fillet, hollow, fillet, a deep hollow, fillet, and an S-curve that carries the copper. */
  PROFILE: readonly V2[] = [
    [0, 0],
    [0.024, 0.006],
    [0.024, 0.034],
    [0.06, 0.04],
    [0.098, 0.052],
    [0.106, 0.064],
    [0.106, 0.104],
    [0.16, 0.116],
    [0.225, 0.143],
    [0.258, 0.174],
    [0.258, 0.2],
    [0.29, 0.214],
    [0.318, 0.245],
    [0.33, 0.285],
  ]

const flat = (l: readonly V2[], f: Face, d = 0): V3[] => l.map(q => f.at(q[0], q[1], d))
const rect = (u0: number, v0: number, u1: number, v1: number): V2[] => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
]

// ---- stones ----------------------------------------------------------------------------------------------
/** Flush stones side by side, every one in a shade of its own: [u0, v0, u1, v1]. */
function panels(m: Mesh, f: Face, list: readonly (readonly [number, number, number, number])[], p: Stone, seed: number, d = FLUSH) {
  const r = random(`stein${seed}`)
  for (const q of list) f.panel(m, ...q, d, { ...p, k: r.range(0.9, 1.07) })
}
/** A level band cut into stones of uneven length. */
function belt(m: Mesh, f: Face, u0: number, u1: number, v0: number, v1: number, p: Stone, seed: number) {
  const r = random(`band${seed}`),
    l: [number, number, number, number][] = []
  for (let u = u0; u < u1 - 0.01;) {
    let e = u + r.range(0.45, 1.05)
    if (e > u1 - 0.4) e = u1
    l.push([u, v0, e, v1])
    u = e
  }
  panels(m, f, l, p, seed)
}
/** The stones round an arch: their face, the small moulding on its edge, and the underside through the wall. */
function ring(m: Mesh, f: Face, l: readonly V2[], wide: number, edge: readonly V2[], per: number, seed: number) {
  const r = random(`bogen${seed}`),
    at = edge.map(e => beside(l, e[0])),
    n = edge.length - 1,
    outer = beside(l, wide)
  for (let i = 0; i + 1 < l.length; i++) {
    if (i % per === 0) m.paint({ ...STONE, k: r.range(0.88, 1.05) })
    const j = i + 1
    m.face([f.at(...at[n][i], FLUSH), f.at(...at[n][j], FLUSH), f.at(...outer[j], FLUSH), f.at(...outer[i], FLUSH)])
    if (n) m.face([f.at(...at[n][i], FLUSH), f.at(...at[n][i], edge[n][1]), f.at(...at[n][j], edge[n][1]), f.at(...at[n][j], FLUSH)])
    for (let k = 0; k < n; k++)
      m.face([
        f.at(...at[k][i], edge[k][1]),
        f.at(...at[k][j], edge[k][1]),
        f.at(...at[k + 1][j], edge[k + 1][1]),
        f.at(...at[k + 1][i], edge[k + 1][1]),
      ])
    m.face([f.at(...l[i], edge[0][1]), f.at(...l[i], -t), f.at(...l[j], -t), f.at(...l[j], edge[0][1])])
  }
  // small ledges where the moulding ends on the springers
  if (n)
    for (const [a, b] of [
      [at[n][0], l[0]],
      [l[l.length - 1], at[n][l.length - 1]],
    ])
      m.face([f.at(a[0], a[1], FLUSH), f.at(b[0], b[1], FLUSH), f.at(b[0], b[1], -0.05), f.at(a[0], a[1], -0.05)])
}
/** Soot and splashes: darkens everything drawn since vertex `from` by a factor that depends on the height. */
function soot(m: Mesh, from: number, k: (z: number) => number) {
  for (let i = from; i < m.verts; i++) for (const j of [0, 1, 2]) m.col[i * 4 + j] *= k(m.pos[i * 3 + 2])
}
/** Edge of the arches: a chamfer and a flat fillet behind the face. */
const MOULDED: readonly V2[] = [
    [0, -0.05],
    [0.014, -0.03],
    [0.032, -0.02],
    [0.046, -0.02],
  ],
  PLAIN: readonly V2[] = [[0, FLUSH]]

// ---- windows ---------------------------------------------------------------------------------------------
const W = 1.3,
  /** Half the width of the stone frame, and how far it reaches above and below the opening. */ FRAME = [0.808, 0.15, 0.13] as const
/** A window in its flush stone frame: two sashes of small panes, a white board and a strip of metal as sill. Origin: middle of the opening's lower edge. */
function windowOf(h: number, rows: number, seed: number, fine: boolean): Win {
  const part = new Part(),
    m = part.m,
    [o, up, down] = FRAME,
    look: WindowLook = {
      w: W,
      h: h - 0.06,
      sill: 0,
      sashes: 2,
      transom: 0,
      bars: [2, rows],
      frame: '#e6e4de',
      fw: 0.055,
      deep: 0.13,
      arch: 0,
      room: 'office',
    },
    win: Win = { part, ring: rect(-o + 0.01, -down + 0.01, o - 0.01, h + up - 0.01) }
  if (!fine) {
    F.panel(m, -o, -down, o, h + up, 0.02, STONE)
    part.panes.add(F, -W / 2, 0.06, W / 2, h, 0.035, { ...look, fw: 0.08 }, 0.5)
    return win
  }
  const r = random(`gewaende${seed}`),
    [a, b] = [r.range(0.35, 0.68) * h, r.range(0.35, 0.68) * h]
  panels(
    m,
    F,
    [
      [-o, h, o, h + up],
      [-o, -down, o, 0],
      [-o, 0, -W / 2, a],
      [-o, a, -W / 2, h],
      [W / 2, 0, o, b],
      [W / 2, b, o, h],
    ],
    STONE,
    seed,
    0.006,
  )
  reveal(m, rect(-W / 2, 0, W / 2, h), 0.13, { ...STONE, k: 0.94 }, 0.006)
  part.panes.add(F, -W / 2, 0.06, W / 2, h, -0.13, look, random(`glas${seed}`)())
  F.block(m, -W / 2 + 0.008, 0.012, W / 2 - 0.008, 0.066, -0.13, 0.03, WHITE)
  F.block(m, -W / 2, -0.012, W / 2, 0.012, -0.05, 0.04, LEAD)
  part.stain('sill', F, -W / 2 - 0.04, -down - 0.7, W / 2 + 0.04, -down, 0.45)
  return win
}

// ---- columns ---------------------------------------------------------------------------------------------
/** Head of the round columns, `r` is the radius of the neck: a lip, a row of upright tongues, a fillet, eggs between leaves, and a slab in two steps with a hollow between. Origin: middle of the upper side of the slab. */
function headOf(r: number, slab: number, tongues: number, flower: boolean, sides: number): Part {
  const out = new Part(),
    m = out.m,
    n = 16,
    spin = (a: number, R: number) => new Face([Math.cos(a) * R, Math.sin(a) * R, 0], [Math.cos(a), Math.sin(a), 0]),
    front = -Math.PI / 2
  lathe(
    m,
    [0, 0, 0],
    [
      [r, -0.327],
      [r + 0.032, -0.32],
      [r + 0.032, -0.292],
      [r + 0.006, -0.282],
      [r + 0.006, -0.208],
      [r + 0.03, -0.202],
      [r + 0.03, -0.186],
      [r + 0.014, -0.182],
      [r + 0.03, -0.122],
    ],
    sides,
    { ...PIER, k: 0.9 },
  )
  for (let i = 0; i < tongues; i++) {
    const a = front + ((i + 0.5) / tongues) * Math.PI * 2,
      f = spin(a, r + 0.005),
      w = ((r + 0.02) * Math.PI * 0.64) / tongues,
      [lo, hi, d] = [-0.29, -0.212, 0.017]
    if (flower && (!i || i === tongues - 1)) continue
    m.paint({ ...PIER, k: 1.05 })
    m.face([f.at(-w, lo, d), f.at(w, lo, d), f.at(w * 0.8, hi, d), f.at(-w * 0.8, hi, d)])
    m.face([f.at(w, lo, d), f.at(w, lo, 0), f.at(w * 0.8, hi, 0), f.at(w * 0.8, hi, d)])
    m.face([f.at(-w, lo, 0), f.at(-w, lo, d), f.at(-w * 0.8, hi, d), f.at(-w * 0.8, hi, 0)])
  }
  if (flower) {
    const f = spin(front, r + 0.004)
    for (let i = 0; i < 8; i++) {
      const [a, b] = [(i / 8) * Math.PI * 2, ((i + 1) / 8) * Math.PI * 2],
        q = (t: number, R: number, d: number) => f.at(Math.cos(t) * R, -0.246 + Math.sin(t) * R, d)
      m.face([q(a, 0.034, 0.004), q(b, 0.034, 0.004), q(b, 0.026, 0.02), q(a, 0.026, 0.02)], { ...PIER, k: 1.04 })
      m.face([q(a, 0.026, 0.02), q(b, 0.026, 0.02), q(0, 0, 0.014)])
    }
  }
  for (let i = 0; i < n; i++) {
    const a = front + (i / n) * Math.PI * 2,
      f = spin(a, r),
      w = ((r + 0.05) * Math.PI) / n
    // an egg with its thick end up
    m.paint({ ...PIER, k: 1.08 })
    m.sheet(3, 4, (row, c) => {
      const t = -1.45 + (c * 2.9) / 3,
        [v, half, base, bulge, up] = [
          [-0.187, 0.01, 0.012, 0.012, -1.1],
          [-0.166, 0.028, 0.014, 0.036, -0.45],
          [-0.121, 0.033, 0.022, 0.042, 0],
        ][row],
        q = f.at(Math.sin(t) * half, v, base + Math.cos(t) * bulge),
        [x, y] = [Math.sin(t), Math.cos(t)],
        l = Math.hypot(1, up)
      return { p: q, n: [(f.t[0] * x + f.n[0] * y) / l, (f.t[1] * x + f.n[1] * y) / l, up / l], u: q[0], v: q[2] }
    })
    // the tip of a leaf beside it
    m.paint({ ...PIER, k: 0.98 })
    const g = spin(a + Math.PI / n, r)
    m.face([g.at(0, -0.186, 0.024), g.at(0, -0.12, 0.054), g.at(-w * 0.4, -0.12, 0.034)])
    m.face([g.at(0, -0.186, 0.024), g.at(w * 0.4, -0.12, 0.034), g.at(0, -0.12, 0.054)])
  }
  // the slab is cut from two stones
  box(m, [0, 0, -0.122], 2 * slab - 0.05, 2 * slab - 0.05, 0.044, 0, { ...PIER, k: 1.06 }, true)
  box(m, [0, 0, -0.078], 2 * slab - 0.075, 2 * slab - 0.075, 0.018, 0, { ...PIER, k: 0.8 })
  box(m, [0, 0, -0.06], 2 * slab, 2 * slab, 0.06, 0, { ...PIER, k: 1.14 }, true)
  return out
}
/** Shaft and base of a column. `joints` are the heights where one drum lies on the next: every drum has its own shade. Only its upper edge is worn round, because one looks down on the joints. */
function column(m: Mesh, u: number, y: number, r: number, top: number, joints: readonly number[], thick: boolean) {
  const neck = top - 0.327,
    R = random(`saeule${u}`),
    from = m.verts,
    sides = thick ? 20 : 18,
    at = (z: number) => r * (1 - (0.045 * z) / neck),
    foot: V2[] = thick
      ? [
          [r + 0.09, -DEEP],
          [r + 0.085, 0.004],
          [r + 0.03, 0.008],
          [r + 0.045, 0.034],
          [r + 0.045, 0.072],
          [r + 0.02, 0.102],
          [at(0.108), 0.108],
        ]
      : [
          [r + 0.14, -DEEP],
          [r + 0.13, 0.03],
          [r + 0.075, 0.034],
          [r + 0.094, 0.062],
          [r + 0.094, 0.108],
          [r + 0.066, 0.142],
          [r + 0.012, 0.172],
          [at(0.2), 0.2],
        ]
  lathe(m, [u, y, 0], foot, sides, { ...SHAFT, k: 0.96 })
  const cuts = [foot[foot.length - 1][1], ...joints, neck]
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [a, b] = [cuts[i], cuts[i + 1]],
      line: V2[] = thick
        ? [
            [at(a), a],
            [at(0.5), 0.5],
            [at(1.5), 1.5],
            [at(b), b],
          ]
        : [[at(a), a], ...(b < neck ? [[at(b), b - 0.012] as V2, [at(b) - 0.012, b] as V2] : [[at(b), b] as V2])]
    lathe(m, [u, y, 0], line, sides, { ...SHAFT, k: thick ? 0.97 : R.range(0.93, 1.07) })
  }
  // feet and rain make the lower part dark, and the head keeps soot below it
  soot(m, from, z => (z < 0.55 ? 0.8 + 0.2 * Math.max(0, z / 0.55) : 1) * (z > neck - 0.05 ? 0.9 : 1))
}
/** Left half of the pier shared with No 21: a round shaft under an older, lower head, a slab with cut corners over small brackets. */
function sharedPier(out: Part, fine: boolean) {
  const m = out.m,
    y = 0.31,
    r = 0.325,
    top = 1.78
  box(out.hit, [L - r / 2, y, -DEEP], r, 2 * r, top + DEEP, 0, 'plain')
  if (!fine) return box(m, [L - r / 2, y, -DEEP], r, 2 * r, top + DEEP, 0, PIER)
  const [from, to] = [Math.PI / 2, Math.PI * 1.5]
  lathe(
    m,
    [L, y, 0],
    [
      [r + 0.07, -DEEP],
      [r + 0.05, 0.02],
      [r + 0.012, 0.09],
      [r, 0.17],
      [r, 0.96],
      [r - 0.011, 0.967],
      [r, 0.974],
      [r, 1.46],
      [r + 0.026, 1.472],
      [r + 0.026, 1.49],
      [r - 0.03, 1.5],
      [r - 0.03, 1.63],
    ],
    9,
    SHAFT,
    from,
    to,
  )
  // the brackets that carry the corners of the slab, with hollows between them
  for (let i = 0; i < 5; i++) {
    const a = from + (i * Math.PI) / 4,
      f = new Face([L + Math.cos(a) * (r - 0.03), y + Math.sin(a) * (r - 0.03), 0], [Math.cos(a), Math.sin(a), 0]),
      far = i % 2 ? 0.17 : 0.085,
      [u0, u1] = [i === 4 ? -0.07 : -0.07, i === 4 ? 0 : i === 0 ? 0.07 : 0.07].map((u, k) => (i === 0 && !k ? 0 : u)),
      line: V2[] = [
        [0.05, 1.49],
        [0.055, 1.52],
        [far * 0.62, 1.545],
        [far * 0.7, 1.59],
        [far, 1.63],
      ]
    m.paint({ ...PIER, k: 1.04 })
    for (let k = 0; k + 1 < line.length; k++)
      m.face([
        f.at(u0, line[k][1], line[k][0]),
        f.at(u1, line[k][1], line[k][0]),
        f.at(u1, line[k + 1][1], line[k + 1][0]),
        f.at(u0, line[k + 1][1], line[k + 1][0]),
      ])
    const side = [[0, 1.49] as V2, ...line, [0, 1.63] as V2]
    if (u0 < 0) m.face(side.map(q => f.at(u0, q[1], q[0])))
    if (u1 > 0) m.face(side.map(q => f.at(u1, q[1], q[0])).reverse())
    m.face([f.at(u0, 1.49, 0), f.at(u1, 1.49, 0), f.at(u1, 1.49, 0.05), f.at(u0, 1.49, 0.05)])
  }
  const plan: V2[] = [
    [L, y + 0.4],
    [L - 0.334, y + 0.4],
    [L - 0.451, y + 0.283],
    [L - 0.451, y - 0.283],
    [L - 0.334, y - 0.4],
    [L, y - 0.4],
  ]
  sweep(
    m,
    plan,
    [
      [-0.09, 0],
      [-0.02, 0.004],
      [0, 0.022],
      [0, 0.05],
      [-0.022, 0.07],
      [-0.022, 0.078],
      [0, 0.084],
      [0, 0.15],
    ],
    1.63,
    PIER,
    false,
    false,
  )
  for (const [z, up] of [
    [1.63, false],
    [top, true],
  ] as const) {
    const q = plan.map(c => [c[0], c[1], z] as V3)
    m.face(up ? q : q.reverse())
  }
}

// ---- cornice of the gable ----------------------------------------------------------------------------------
/** It follows the keel line, turns round both corners and runs back over the thickness of the wall, under a sheet of copper. */
function cornice(m: Mesh, fine: boolean) {
  const B = T + 0.02,
    line = fine ? KEEL : KEEL.filter((_, i) => i % 3 === 0),
    prof = fine
      ? PROFILE
      : ([
          [0, 0],
          [0.1, 0.08],
          [0.33, 0.285],
        ] as V2[]),
    o = mitres(line, false),
    n = line.length - 1,
    top = prof.length - 1,
    r = random('traufe'),
    at = (i: number, k: number, d = prof[k][0], lift = 0): V3 => {
      const [e, up] = [prof[k][0], prof[k][1] + lift]
      // at both ends the profile is mitred to go on round the corner
      return i % n === 0
        ? F.at(line[i][0] + (i ? e : -e), line[i][1] + up, d)
        : F.at(line[i][0] - o[i][0] * up, line[i][1] - o[i][1] * up, d)
    }
  for (let i = 0; i < n; i++) {
    if (i % 3 === 1) m.paint({ ...KEELSTONE, k: r.range(0.92, 1.05) })
    else if (!i) m.paint(KEELSTONE)
    for (let k = 0; k < top; k++) m.face([at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1)])
  }
  m.paint(KEELSTONE)
  for (let k = 0; k < top; k++) {
    m.face([at(0, k, -B), at(0, k), at(0, k + 1), at(0, k + 1, -B)])
    m.face([at(n, k), at(n, k, -B), at(n, k + 1, -B), at(n, k + 1)])
  }
  // the cut ends at the back
  const end = (i: number) => [...prof.map((_, k) => at(i, k, -B)), F.at(line[i][0], line[i][1] + prof[top][1], -B)]
  m.face(end(0))
  m.face(end(n).reverse())
  m.paint(COPPER)
  for (let i = 0; i < n; i++) {
    m.face([at(i, top, 0.331, 0.018), at(i + 1, top, 0.331, 0.018), at(i + 1, top, -B, 0.018), at(i, top, -B, 0.018)])
    m.face([at(i, top, 0.331), at(i + 1, top, 0.331), at(i + 1, top, 0.331, 0.018), at(i, top, 0.331, 0.018)])
  }
  for (const i of [0, n]) {
    const q = [at(i, top, -B), at(i, top, 0.331), at(i, top, 0.331, 0.018), at(i, top, -B, 0.018)]
    m.face(i ? q.reverse() : q)
  }
  return line.map((_, i): V2 => {
    const q = at(i, top)
    return [q[0], q[2]]
  })
}

// ---- small things ------------------------------------------------------------------------------------------
/** Gilded end of an iron tie: two bars side by side, all four ends rolled in, held by a collar. Origin on the wall, in the middle. */
function anchorOf(): Part {
  const out = new Part(),
    m = out.m,
    d = 0.075,
    q = 0.048
  for (const s of [-1, 1])
    for (const k of [-1, 1]) {
      const c: V2 = [s * 0.066, k * 0.107],
        roll = Array.from({ length: 8 }, (_, i): V3 => {
          const a = Math.PI - (i / 7) * 5.4,
            e = i < 6 ? q : q - (i - 5) * 0.011
          return F.at(c[0] + s * Math.cos(a) * e, c[1] + k * Math.sin(a) * e, d)
        })
      tube(m, [F.at(s * 0.016, 0, d), ...roll], 0.0165, 4, GOLD, true)
    }
  F.block(m, -0.037, -0.024, 0.037, 0.024, 0, d + 0.024, GOLD)
  F.block(m, -0.03, 0.045, 0.03, 0.072, d - 0.02, d + 0.02, GOLD)
  return out
}
/** Gilded letters that stand a little off the wall: behind them lies the same word in the colour of its shadow. */
function letters(out: Part, f: Face, text: string, u: number, v: number, w: number, h: number, proud = 0.05) {
  const bearing = ((Math.atan2(f.n[0], f.n[1]) * 180) / Math.PI + 360) % 360
  for (const [du, dv, d, fg] of [
    [proud * 0.24, -proud * 0.28, proud * 0.32, '#33261a'],
    [0, 0, proud, '#a87c34'],
  ] as const)
    out.signs.push({ text, at: f.at(u + du, v + dv, d), bearing, w, h, kind: 'letters', fg })
}

// ---- the arcade --------------------------------------------------------------------------------------------
/** Ceiling, the inner side of both walls, and the arch across the passage at the party wall to No 21. */
function hall(out: Part, front: V2[][], side: V2[], fine: boolean) {
  const m = out.m,
    lid: V3[] = [
      [0, 0, TOP],
      [-0.258, D, TOP],
      [L, D, TOP],
      [L, 0, TOP],
    ]
  m.face(lid, PALE)
  out.hit.face(lid)
  // hidden skins above it: the sun would shine through the edge between ceiling and shop
  if (fine)
    for (const e of [0.12, 0.3])
      m.face(
        [
          [0.05, 0.1, TOP + e],
          [-0.2, D + 0.4, TOP + e],
          [L, D + 0.4, TOP + e],
          [L, 0.1, TOP + e],
        ],
        PALE,
      )
  const inner: V2[] = [
    [0.564, 2.32],
    [front[0][0][0], 2.32],
  ]
  front.forEach((l, i) => {
    inner.push(...l)
    const next = front[i + 1]
    if (next) inner.push([l[l.length - 1][0], 2.31], [next[0][0], 2.31])
  })
  inner.push([7.207, 1.78], [L, 1.78], [L, TOP], [0.564, TOP])
  m.face(flat(inner, F, -t).reverse(), PALE)
  m.face(flat([[0, -DEEP], ...side, [2.318, 2.32], [2.318, TOP], [0, TOP]], S, -t).reverse(), PALE)
  // the arch to the neighbour, wide enough to walk through, and the stone pier it stands on at the back
  const k = 0.17,
    f = new Face([L - k, D, 0], [-1, 0, 0]),
    [a, b] = [0.32, D - t - 0.02],
    l = arc('round', a, b, 2.1, (b - a) / 2, fine ? 14 : 6).reverse()
  m.face(flat([[0, 2.1], ...l, [D, 2.1], [D, TOP], [0, TOP]], f), PALE)
  for (let i = 0; i + 1 < l.length; i++) m.face([f.at(...l[i], 0), f.at(...l[i], -k), f.at(...l[i + 1], -k), f.at(...l[i + 1], 0)])
  box(m, [L - k / 2, D - 0.16, -DEEP], k, 0.32, 2.1 + DEEP, 0, PIER)
  if (fine) box(m, [L - k / 2, D - 0.17, 2.01], k + 0.05, 0.4, 0.09, 0, PIER, true)
  box(out.hit, [L - k / 2, D - 0.16, -DEEP], k, 0.32, 2.1 + DEEP, 0, 'plain')
}

// ---- the house ---------------------------------------------------------------------------------------------
export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    AX = [1.566, 3.914, 6.268], // window axes
    BAY: readonly V2[] = [
      [0.655, 2.445],
      [3.02, 4.78],
      [5.372, 7.133],
    ], // the sunk bays
    [low, high] = [3.985, 11.675], // from the string course to the shadow line
    n = fine ? 14 : 6,
    front = arches(n),
    side = sideArch(n)

  // ---- ground floor
  hall(out, front, side, fine)
  // the pavement climbs by 0.2 m from the street to the shop, whose floor would otherwise lie below it
  const UP = 0.2,
    inside = new Part()
  shop(
    inside,
    {
      L,
      D,
      top: TOP - UP,
      wall: { mat: 'plaster', tint: '#b3a892' },
      base: { mat: 'stone', tint: '#35312e' },
      goods: 'mode',
      seed: 20,
      frame: '#7d7c77',
      bays: [
        { u0: 0.45, u1: 2.95, kind: 'glass', v0: 0.42, v1: 2.25 },
        { u0: 3.42, u1: 4.6, kind: 'door', v1: 2.25 },
        { u0: 4.95, u1: 6.85, kind: 'glass', v0: 0.26, v1: 2.4 },
      ],
    },
    fine,
  )
  out.put(inside, [0, 0, UP])
  if (fine) {
    // grey boards above and below the long window, stone beside the door with the bell on it
    const G = new Face([0, D, 0], [0, -1, 0])
    G.block(m, 0.38, 2.45, 3.02, 2.7, 0, 0.09, GREY)
    G.block(m, 0.38, 0.48, 3.02, 0.62, 0, 0.09, GREY)
    G.block(m, 4.88, 0.37, 6.92, 0.46, 0, 0.05, GREY)
    panels(
      m,
      G,
      [
        [3.08, 0, 3.36, 0.95],
        [3.08, 0.95, 3.36, 1.8],
        [3.08, 1.8, 3.36, 2.7],
        [6.98, 0, 7.29, 1.2],
        [6.98, 1.2, 7.29, 2.1],
      ],
      STONE,
      10,
    )
    G.block(m, 3.16, 1.44, 3.28, 1.76, 0, 0.022, { mat: 'metal', tint: '#b4b4b0' })
  }
  const COLS = [
    { u: 0.365, y: 0.335, r: 0.325, top: 2.32 },
    { u: 2.755, y: 0.32, r: 0.285, top: 2.31 },
    { u: 5.115, y: 0.32, r: 0.288, top: 2.29 },
  ]
  COLS.forEach((c, i) => {
    box(out.hit, [c.u, c.y, -DEEP], 2 * c.r, 2 * c.r, c.top + DEEP, 0, 'plain')
    if (!fine) return box(m, [c.u, c.y, -DEEP], 2 * c.r, 2 * c.r, c.top + DEEP, 0, PIER)
    column(m, c.u, c.y, c.r, c.top, [[], [0.5, 0.91, 1.41], [0.67, 1.13, 1.6]][i], !i)
  })
  sharedPier(out, fine)

  // ---- the front: one sheet from the arches to the cornice, with the three sunk bays cut into it
  const FOOT = [
      [2.32, 2.31],
      [2.31, 2.29],
      [2.29, 1.78],
    ] as const, // where the wall stands on the heads
    under = front.map((l, i): V2[] => {
      const o = fine ? beside(l, 0.2 - LAP) : l
      return [[o[0][0], FOOT[i][0]], ...o, [o[o.length - 1][0], FOOT[i][1]]]
    }),
    crown = cornice(m, fine),
    lift = (l: readonly V2[]) => l.map((q): V2 => [q[0], q[1] + 0.1]),
    pick = <X>(l: readonly X[]) => (fine ? l : l.filter((_, i) => i % 4 === 0 || i === 12)),
    edge = (l: readonly Pair[], cut: number) => pick(l.slice(0, cut)).map((q): V2 => [q[0], q[1]]),
    [lo, ro] = [edge(LEFT, 14), edge(RIGHT, 12)],
    sheet: V2[] = [
      [0, 2.32],
      ...under.flat(),
      [L, 1.78],
      ...ro,
      [6.34, 15.33],
      ...lift(KEEL.slice(2, -2)).reverse(),
      [1.425, 15.33],
      ...[...lo].reverse(),
    ],
    eye = eyeOf({ r: 0.64, ring: 0.18, proud: FLUSH, deep: 0.21, bars: [4, 4], p: STONE, seed: 20 }, fine),
    ground = windowOf(1.813, 5, 1, fine),
    middle = windowOf(1.8, 5, 2, fine),
    upper = windowOf(1.494, 4, 3, fine),
    ROWS = [
      [4.337, ground],
      [7.132, middle],
      [9.904, upper],
    ] as const,
    shift = (l: readonly V2[], u: number, v: number) => l.map((q): V2 => [q[0] + u, q[1] + v])
  m.face(
    flat(sheet, F),
    PLASTER,
    fine ? [...BAY.map(b => flat(rect(b[0], low, b[1], high), F)), flat(shift(eye.ring, 3.824, 13.81), F)] : [],
  )
  out.hit.face(flat(sheet, F))
  out.on(F, eye.part, 3.824, 13.81)
  BAY.forEach(([u0, u1], i) => {
    for (const [v, win] of ROWS) out.on(F, win.part, AX[i], v, fine ? -SUNK : 0)
    if (!fine) return
    m.face(
      flat(rect(u0, low, u1, high), F, -SUNK),
      PLASTER,
      ROWS.map(([v, win]) => flat(shift(win.ring, AX[i], v), F, -SUNK)),
    )
    reveal(
      m,
      [
        [u0, low],
        [u1, low],
        [u1, high],
        [u0, high],
      ],
      SUNK,
      PLASTER,
    )
  })
  // from afar the arches only need their undersides
  const plain = (f: Face, l: readonly V2[]) =>
    l.slice(1).forEach((q, i) => m.face([f.at(...l[i], 0), f.at(...l[i], -t), f.at(...q, -t), f.at(...q, 0)], STONE))
  for (const [i, l] of front.entries()) fine ? ring(m, F, l, 0.2, MOULDED, 3, 20 + i) : plain(F, under[i])

  // ---- the side to Rothenburg: one axis, no sunk bay
  const wall: V2[] = [[0, -DEEP], ...(fine ? beside(side, 0.115 - LAP) : side), [SL, 2.32], [SL, 12.16], [0, 12.16]],
    AT = 1.075
  m.face(flat(wall, S), PLASTER, fine ? ROWS.map(([v, win]) => flat(shift(win.ring, AT, v), S)) : [])
  out.hit.face(flat(wall, S))
  for (const [v, win] of ROWS) out.on(S, win.part, AT, v)
  box(out.hit, S.at(0.1, -DEEP, -t / 2), t, 0.2, 2.6, 0, 'plain')
  fine ? ring(m, S, side, 0.115, PLAIN, 3, 24) : plain(S, side)

  // ---- string course, bands and quoins
  F.block(m, 0, 3.935, L, 3.985, -SUNK, 0.055, SLATE)
  if (fine) {
    belt(m, F, 0, L, 3.77, 3.935, STONE, 1)
    belt(m, S, 0, SL, 3.785, 3.975, STONE, 2)
    belt(m, F, 0, L, 12.12, 12.295, STONE, 3)
    // springers: stones on the heads of the columns, with their faces towards the openings
    const jamb = (f: Face, u: number, v0: number, v1: number, s: -1 | 1) => {
      // The sun stands in line with these faces and would show every grain of them. Their normal leans down a little, so they stay in the shade like the arch above.
      m.paint({ ...STONE, k: 0.96 })
      m.sheet(2, 2, (r, c) => ({
        p: f.at(u, r ? v1 : v0, (c ? 1 : 0) === (s > 0 ? 1 : 0) ? -t : FLUSH),
        n: [f.t[0] * s * 0.94, f.t[1] * s * 0.94, -0.34],
        u: (c ? t : 0) + u,
        v: r ? v1 : v0,
      }))
    }
    panels(
      m,
      F,
      [
        [0, 2.32, 0.19, 2.735],
        [0.19, 2.32, 0.42, 2.527],
        [0.42, 2.32, 0.688, 2.527],
        [0, 2.735, 0.19, 2.9],
        [0, 2.9, 0.135, 3.2],
        [0, 3.2, 0.12, 3.345],
        [0, 3.345, 0.128, 3.57],
        [0.19, 2.527, 0.45, 2.74],
      ],
      STONE,
      4,
    )
    panels(
      m,
      F,
      [
        [2.457, 2.31, 2.7, 2.527],
        [2.79, 2.31, 3.033, 2.527],
        [4.793, 2.29, 5.0, 2.527],
        [5.17, 2.29, 5.411, 2.5],
        [7.207, 1.78, L, 2.15],
      ],
      STONE,
      5,
    )
    panels(
      m,
      F,
      [
        [2.7, 2.31, 2.79, 2.527],
        [5.0, 2.29, 5.17, 2.527],
      ],
      { ...STONE, k: 1.06 },
      6,
    )
    for (const [u, v0, v1, s] of [
      [0.688, 2.32, 2.527, 1],
      [2.457, 2.31, 2.527, -1],
      [3.033, 2.31, 2.527, 1],
      [4.793, 2.29, 2.527, -1],
      [5.411, 2.29, 2.5, 1],
      [7.207, 1.78, 2.15, -1],
    ] as const)
      jamb(F, u, v0, v1, s)
    // beside the last arch the wall is stone as well, up to the plaster
    const far = beside(front[2], 0.2).filter(q => q[0] > 7 && q[1] < 2.7)
    m.face(flat([[far[far.length - 1][0], 2.15], [L, 2.15], [L, far[0][1]], ...far.slice(0, -1)], F, FLUSH), STONE)
    panels(
      m,
      S,
      [
        [SL - 0.25, 2.32, SL, 2.93],
        [SL - 0.58, 2.32, SL - 0.25, 2.55],
        [SL - 0.22, 2.93, SL, 3.21],
        [SL - 0.2, 3.21, SL, 3.57],
      ],
      STONE,
      7,
    )
    // the hollow sides and the key patterns on the shoulders of the gable
    for (const [l, right] of [
      [LEFT, false],
      [RIGHT, true],
    ] as const) {
      const r = random(right ? 'rechts' : 'links')
      for (let i = 0; i + 1 < l.length; i++) {
        if (i % 4 === 0) m.paint({ ...STONE, k: r.range(0.92, 1.05) })
        const [a, b] = [l[i], l[i + 1]],
          q = [F.at(a[0], a[1], FLUSH), F.at(b[0], b[1], FLUSH), F.at(b[2], b[3], FLUSH), F.at(a[2], a[3], FLUSH)]
        m.face(right ? q : q.reverse())
      }
      // the volute is a roll of stone that goes right through the wall
      const [u, v] = right ? [6.4, 15.155] : [1.3175, 15.175]
      tube(m, [F.at(u, v, FLUSH + 0.004), F.at(u, v, -T - 0.02)], 0.1, 12, { ...STONE, k: 1.02 }, true)
    }
    panels(
      m,
      F,
      [
        [0, 12.295, 0.158, 12.775],
        [0, 12.775, 0.158, 13.06],
        [0.158, 12.305, 0.96, 12.49],
        [0.8, 12.49, 0.96, 12.782],
        [0.49, 12.782, 0.965, 12.945],
      ],
      STONE,
      8,
    )
    panels(
      m,
      F,
      [
        [7.33, 12.455, L, 12.75],
        [7.33, 12.75, L, 13.02],
        [6.521, 12.295, L, 12.455],
        [6.521, 12.455, 6.688, 12.752],
        [6.521, 12.752, 6.78, 12.924],
        [6.78, 12.752, 6.997, 12.924],
      ],
      STONE,
      9,
    )
    out.stain('ledge', F, 0, 11.7, L, 12.12, 0.4)
    out.stain('ledge', F, 1.5, 14.6, 6.3, 15.4, 0.35)
    out.stain('ledge', S, SL - 0.9, 8.6, SL, 12.05, 0.9)
    out.stain('ledge', S, 0, 11.4, SL - 0.9, 12.05, 0.6)
  }

  // ---- edges and back of the gable: sheet metal on the hollow sides, standing a little over the stones
  const lip = fine ? 0.02 : 0,
    rim = (l: V2[]) => (fine ? beside(l, -0.016, false) : l),
    [rr, lr] = [
      [...rim(ro), [6.34, 15.33] as V2],
      [[1.425, 15.33] as V2, ...rim([...lo].reverse())],
    ]
  edges(m, [[L, 11.6], ...ro.slice(0, 1)], T, ZINC)
  m.paint(LEAD)
  for (const l of [rr, lr])
    for (let i = 0; i + 1 < l.length; i++) m.face([F.at(...l[i], -T), F.at(...l[i + 1], -T), F.at(...l[i + 1], lip), F.at(...l[i], lip)])
  // the cornice reaches a little past the wall on both sides
  for (const u of [1.3, 6.33]) F.block(m, u, 15.25, u + 0.14, 15.33, -T, -0.004, KEELSTONE)
  S.block(m, SL - T, 12.13, SL, 13.17, -0.02, 0.022, ZINC)
  if (fine)
    for (const [a, b] of [
      [rr.slice(0, -1), ro],
      [lr.slice(1), [...lo].reverse()],
    ] as const)
      for (let i = 0; i + 1 < a.length; i++)
        m.face([F.at(...a[i], 0.02), F.at(...a[i + 1], 0.02), F.at(...b[i + 1], 0.02), F.at(...b[i], 0.02)], LEAD)
  back(
    m,
    [[0, 11.9], [L, 11.9], ...ro, [6.47, 15.33], ...[...crown].reverse().slice(1, -1), [1.3, 15.33], ...[...lo].reverse()],
    T,
    PLASTER,
  )

  // ---- roof of the front piece on the planes of the survey, with a box gutter over the side
  const e0 = S.at(SL - T + 0.01, 12.225, 0.055),
    e1 = S.at(0, 12.225, 0.055),
    [r0, r1]: V3[] = [
      [3.7, 0.3, 16.66],
      [3.45, 2.83, 16.75],
    ],
    [k0, k1]: V3[] = [
      [L - 0.03, 0.25, 12.37],
      [7.17, 2.76, 12.37],
    ]
  m.face([e0, r0, r1, e1], TILE)
  m.face([r0, k0, k1, r1], TILE)
  m.face([k1, e1, r1], PLASTER)
  m.face([k1, k0, [k0[0], k0[1], 9.4], [k1[0], k1[1], 9.4]], PLASTER)
  if (fine)
    tube(
      m,
      [
        [r0[0], r0[1], r0[2] + 0.015],
        [r1[0], r1[1], r1[2] + 0.015],
      ],
      0.1,
      6,
      { ...TILE, k: 0.88 },
      true,
    )
  S.block(m, 0, 12.105, SL - T, 12.235, -0.02, 0.075, { mat: 'paint', tint: '#566067' })

  // ---- what hangs on the walls
  letters(out, F, 'Zwirn & Faden', 3.92, 3.765, 2.35, 0.31)
  letters(out, S, 'Zwirn & Faden', 1.42, 3.64, 2.25, 0.3)
  letters(out, F, '20', 0.6, 3.35, 0.24, 0.17, 0.024)
  // name of the street, above and beside it boards without lettering
  F.block(m, 0.5, 3.773, 1.28, 3.904, 0, 0.02, PLATE)
  out.signs.push({
    text: 'Prinzipalmarkt',
    at: F.at(0.89, 3.838, 0.026),
    bearing: 180,
    w: 0.74,
    h: 0.11,
    kind: 'plate',
    fg: '#dcdcd8',
    bg: '#25272a',
  })
  if (!fine) return out
  F.block(m, 0.5, 3.61, 1.28, 3.752, 0, 0.02, PLATE)
  F.block(m, 6.18, 3.62, 6.965, 3.78, 0, 0.02, PLATE)
  out.on(F, lampOf(fine), 0.31, 3.3)
  const spot = spotOf(fine),
    anchor = anchorOf()
  for (const [u, v] of [
    [2.717, 2.915],
    [5.1, 2.895],
  ])
    out.on(F, spot, u, v)
  out.on(F, anchor, 0.339, 2.735)
  out.on(S, anchor, SL - 0.26, 2.74)
  // iron ties across the arches at the corner
  tube(
    m,
    [
      [0.69, 0.33, 2.785],
      [2.455, 0.33, 2.785],
    ],
    0.012,
    4,
    WHITE,
  )
  tube(m, [S.at(0.2, 2.8, -0.33), S.at(2.18, 2.8, -0.33)], 0.012, 4, WHITE)

  // heads of the columns
  COLS.forEach((c, i) => out.put(headOf(c.r * 0.955, i ? 0.385 : 0.404, i ? 30 : 20, i > 0, i ? 18 : 20), [c.u, c.y, c.top]))

  // the rain pipe on the joint to No 21 collects both roofs in a hopper
  const pipe = (path: V2[], r: number) =>
    tube(
      m,
      path.map(q => F.at(q[0], q[1], 0.11)),
      r,
      7,
      PIPE,
    )
  pipe(
    [
      [L + 0.03, 11.7],
      [L + 0.03, 10.26],
      [L + 0.075, 10.14],
    ],
    0.035,
  )
  hopper(m, L + 0.16, 9.74, PIPE)
  pipe(
    [
      [L + 0.16, 9.72],
      [L + 0.15, 9.58],
      [L + 0.06, 9.42],
      [L + 0.045, 9.28],
      [L + 0.045, 0.02],
    ],
    0.052,
  )
  for (const v of [9.2, 6.8, 4.25, 1.98])
    lathe(
      m,
      F.at(L + 0.045, v, 0.11),
      [
        [0.05, 0],
        [0.066, 0.008],
        [0.066, 0.05],
        [0.05, 0.056],
      ],
      7,
      PIPE,
    )
  return out
}
export default landmark({
  title: 'Prinzipalmarkt 20',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Prinzipalmarkt20_Freisfeld_IMG_0405a.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2014_--_0274.jpg',
    'https://commons.wikimedia.org/wiki/File:Prinzipalmarkt21-22_Mephisto_IMG_0403a.jpg',
    'https://commons.wikimedia.org/wiki/File:Rothenburg53-54_Geschaeftshaus_A_IMG_0406a.jpg',
    'Geobasis NRW: building models and terrain',
  ],
  ...site([189.59, 116.07], [193.72, 122.28], 59.67),
  build: ({ fine }) => build(fine),
})
