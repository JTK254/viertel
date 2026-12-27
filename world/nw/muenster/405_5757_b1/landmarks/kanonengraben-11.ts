// Am Kanonengraben 11: a town villa of about 1910 with curved gables, an oriel under a wavy hood and a tiled mansard.
// Seen from the street: x runs to the right (west), y into the house, the street gable looks to −y. z = 0 is 58.18 m a.s.l.
// Outline from the official survey. Heights and axes were measured in three photos whose cameras were solved together
// (7 pixels of error at 1280 pixels width). The south side and the ground floor of the east side hide behind trees: guessed.
import { balustrade, band, front, hole, holeOf, mould, relief, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part, type Context } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

const WALL: Paint = { mat: 'plaster', tint: '#efe8d0' },
  TRIM: Paint = { mat: 'plaster', tint: '#eceae3' },
  GREY: Paint = { mat: 'plaster', tint: '#cbc8c4' },
  WHITE: Paint = { mat: 'paint', tint: '#f1f0ec' },
  TILE: Paint = { mat: 'roof-tile', tint: '#772f21' },
  METAL: Paint = { mat: 'metal', tint: '#3b3c3f' },
  FLUE: Paint = { mat: 'paint', tint: '#55504c' },
  ZINC: Paint = { mat: 'metal', tint: '#8f979c' },
  STONE: Paint = { mat: 'stone', tint: '#a2988a' },
  BRICK: Paint = { mat: 'brick', tint: '#7b4a3e' },
  CLINKER: Paint = { mat: 'brick', tint: '#4d4342' },
  PILLAR: Paint = { mat: 'plaster', tint: '#d9d2bd' },
  OAK: Paint = { mat: 'paint', tint: '#5b3a2a' }
const PANE: WindowLook = {
  w: 1,
  h: 1,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame: '#f1f0ec',
  fw: 0.06,
  deep: 0,
  arch: 0,
  room: 'office',
}

/** Half width and depth of the house, wall top, and the mansard: how far its slope has moved in at height z. */
const W = 6.88,
  D = 14.44,
  TOP = 9.6,
  FOOT = 9.65,
  inset = (z: number) => (z - FOOT) * 0.476 - 0.3,
  KNEE = 12.8,
  EAVE = 13.02,
  RIDGE = 17.8,
  RY: V2 = [4.6, 9.9]

/** Both ways round, so that mirrored faces still look outward. */
const quad = (m: Mesh, q: V3[], flip: boolean, p?: Paint) => m.face(flip ? [...q].reverse() : q, p)
/** Turned rings standing on a wall, [radius, depth] from the outside in; sx stretches them into an oval. */
function rings(m: Mesh, f: Face, u: number, v: number, profile: readonly V2[], p: Paint, sx = 1, n = 24) {
  m.paint(p)
  const at = (r: number, d: number, k: number) => {
    const a = (k / n) * Math.PI * 2
    return f.at(u + Math.cos(a) * r * sx, v + Math.sin(a) * r, d)
  }
  for (let i = 0; i + 1 < profile.length; i++) {
    const [[r0, d0], [r1, d1]] = [profile[i], profile[i + 1]]
    for (let k = 0; k < n; k++) {
      const q = [at(r0, d0, k), at(r0, d0, k + 1), at(r1, d1, k + 1), at(r1, d1, k)]
      m.face(r1 < 0.001 ? q.slice(0, 3) : q)
    }
  }
}
const oval = (f: Face, u: number, v: number, a: number, b: number, n = 24): V3[] =>
  Array.from({ length: n }, (_, k) => f.at(u + Math.cos((k / n) * Math.PI * 2) * a, v + Math.sin((k / n) * Math.PI * 2) * b))

type Win = {
  w: number
  h: number
  /** Sashes side by side; share of the height above the meeting rail; bars in the upper lights. */ n?: number
  up?: number
  bars?: [number, number]
  /** Eared frame with a grey field, as on the show sides. */ ears?: boolean
  key?: boolean
  /** Height of a hood cornice over the opening. */ hood?: number
  plain?: boolean
  seed?: number
  /** How far the glass sits back. */ deep?: number
  room?: WindowLook['room']
}
function win(o: Win, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = front(),
    { w, h } = o,
    a = w / 2,
    n = o.n ?? 1,
    up = o.up ?? 0.34,
    g = new Face([-a, 0, 0], [0, -1, 0]),
    s = (o.seed ?? 1) * 0.137 + 0.1,
    look = { ...PANE, sashes: n, room: o.room ?? 'office' },
    E = o.ears ? 0.33 : 0
  if (!fine) {
    if (E) f.panel(m, -a - E, -0.15, a + E, h + E, 0.02, TRIM)
    p.panes.add(g, 0, 0, w, h, 0.04, { ...look, fw: 0.09, transom: up ? 1 - up : 0 }, s % 1)
    return p
  }
  const k = -(o.deep ?? 0.2),
    t = h * (1 - up)
  m.paint(TRIM)
  m.face([f.at(-a, 0, 0), f.at(-a, h, 0), f.at(-a, h, k), f.at(-a, 0, k)].reverse())
  m.face([f.at(a, 0, 0), f.at(a, h, 0), f.at(a, h, k), f.at(a, 0, k)])
  m.face([f.at(-a, h, 0), f.at(-a, h, k), f.at(a, h, k), f.at(a, h, 0)])
  m.face([f.at(-a, 0, 0), f.at(a, 0, 0), f.at(a, 0, k), f.at(-a, 0, k)])
  p.panes.add(g, 0, 0, w, up ? t - 0.03 : h, k, look, s % 1)
  if (up) {
    p.panes.add(g, 0, t + 0.03, w, h, k, { ...look, bars: o.bars ?? [4, 3], fw: 0.05 }, (s * 3) % 1)
    f.block(m, -a, t - 0.045, a, t + 0.045, k - 0.02, k + 0.05, WHITE)
  }
  if (E) {
    band(m, f, w, h, 0, 0.14, 0.02, GREY)
    band(m, f, w, h, 0, 0.09, 0.08, TRIM, 0, 0.13)
    band(m, f, w, h, 0, 0.05, 0.05, TRIM, 0, 0.21)
    for (const q of [-1, 1]) {
      const c = q * (a + 0.29)
      f.block(m, c - 0.045, h - 0.42, c + 0.045, h + 0.26, 0, 0.075, TRIM)
      for (const v of [0, 0.09]) f.block(m, c - 0.04, h - 0.56 - v, c + 0.04, h - 0.5 - v, 0, 0.05)
    }
  }
  if (!o.plain) {
    f.block(m, -a - E - 0.05, -0.17, a + E + 0.05, -0.02, k, 0.11, TRIM)
    f.block(m, -a - E - 0.07, -0.02, a + E + 0.07, 0.005, k, 0.13, METAL)
    p.stain('sill', f, -a - E, -1, a + E, -0.17, 0.6)
  }
  if (o.key) {
    const K = (v: number, b: number, d: number): V3[] => [f.at(-b, v, d), f.at(b, v, d), f.at(b, v, 0), f.at(-b, v, 0)],
      [c, e] = [K(h - 0.03, 0.13, 0.12), K(h + 0.5, 0.21, 0.17)]
    m.paint(TRIM)
    for (const [i, j] of [
      [0, 1],
      [1, 2],
      [3, 0],
    ])
      m.face([c[i], c[j], e[j], e[i]])
    m.face(e)
    m.face([...c].reverse())
  }
  if (o.hood) {
    const b = a + 0.72,
      v = o.hood
    f.block(m, -b + 0.12, v - 0.12, b - 0.12, v, 0, 0.1, TRIM)
    f.block(m, -b + 0.05, v, b - 0.05, v + 0.1, 0, 0.2)
    f.block(m, -b, v + 0.1, b, v + 0.2, 0, 0.29)
    f.block(m, -b - 0.02, v + 0.2, b + 0.02, v + 0.225, 0, 0.31, METAL)
  }
  return p
}
const set = (u: number, v: number, o: Win, fine: boolean): Opening => ({ u, v, part: win(o, fine), ring: holeOf(o.w, o.h) })

type Gable = { u: number; half: number; foot: number; shoulder: number; apex: number; disc: V2; r: number }
/** Curved gable on a wall face: ringed discs at the foot, hollow flanks, a flat triangular pediment. */
function gable(out: Part, f: Face, g: Gable, list: Opening[], holes: V3[][], fine: boolean) {
  const m = out.m,
    { u, half: h, shoulder: S, apex: A, r } = g,
    [x, z] = g.disc,
    // right flank from the shoulder down, mirrored for the left one
    flank: V2[] = [
      [h, S],
      [h + 0.02, S - 0.4],
      [h + 0.1, S - 0.78],
      [h + 0.27, S - 1.1],
      [x - 0.05, z + r + 0.16],
      [x, z + r + 0.02],
      [x + r * 0.72, z + r * 0.72],
      [x + r + 0.02, z],
      [x + r + 0.02, g.foot],
    ],
    right = flank.map(q => [u + q[0], q[1]] as V2),
    left = flank.map(q => [u - q[0], q[1]] as V2).reverse(),
    ring = [...left, [u, A] as V2, ...right]
  m.face(
    [...ring].reverse().map(q => f.at(q[0], q[1])),
    WALL,
    fine ? [...list.map(o => o.ring(f, o.u, o.v)), ...holes] : [],
  )
  for (const o of list) out.on(f, o.part, o.u, o.v)
  // the flanks are clad with dark sheet metal as far back as the roof
  for (const [line, s] of [
    [left, -1],
    [right, 1],
  ] as const)
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i], line[i + 1]]
      m.face([f.at(a[0], a[1], 0.05), f.at(b[0], b[1], 0.05), f.at(b[0], b[1], -1.5), f.at(a[0], a[1], -1.5)], METAL)
      if (s && fine) m.face([f.at(a[0], a[1], 0.05), f.at(a[0], a[1], 0), f.at(b[0], b[1], 0), f.at(b[0], b[1], 0.05)], METAL)
    }
  // pediment roof, running back into the main roof
  const back = (v: number) => -Math.max(1.3, 1 + ((v - EAVE) * 5.9) / (RIDGE - EAVE) + 0.3)
  for (const s of [-1, 1]) {
    const q = [
      f.at(u + s * (h + 0.34), S + 0.1, 0.34),
      f.at(u + s * (h + 0.34), S + 0.1, -1.4),
      f.at(u, A + 0.08, back(A)),
      f.at(u, A + 0.08, 0.34),
    ]
    quad(m, q, s < 0, METAL)
  }
  if (!fine) {
    f.block(m, u - h - 0.25, S - 0.15, u + h + 0.25, S + 0.1, 0, 0.25, TRIM)
    return
  }
  const edge: V2[] = [
    [0, -0.17],
    [0.05, -0.17],
    [0.05, 0],
  ]
  mould(m, f, left.slice(3), edge, TRIM)
  mould(m, f, right.slice(0, -3), edge, TRIM)
  for (const s of [-1, 1]) {
    rings(
      m,
      f,
      u + s * x,
      z,
      [
        [r, 0],
        [r, 0.09],
        [r * 0.86, 0.12],
        [r * 0.8, 0.07],
        [r * 0.68, 0.07],
        [r * 0.62, 0.11],
        [r * 0.5, 0.11],
        [r * 0.45, 0.06],
        [r * 0.26, 0.06],
        [r * 0.2, 0.14],
        [0, 0.16],
      ],
      TRIM,
    )
    // little pilaster under the pediment
    f.block(m, u + s * (h - 0.17) - 0.15, S - 0.62, u + s * (h - 0.17) + 0.15, S - 0.2, 0, 0.07, TRIM)
  }
  f.block(m, u - h, S - 0.42, u + h, S - 0.2, 0, 0.025, GREY)
  const c = (q: V2[]): V2[] => q
  mould(
    m,
    f,
    c([
      [u - h - 0.3, S],
      [u + h + 0.3, S],
    ]),
    [
      [0, -0.22],
      [0.07, -0.2],
      [0.1, -0.1],
      [0.24, -0.03],
      [0.28, 0.06],
      [0, 0.09],
    ],
    TRIM,
  )
  f.panel(m, u - h - 0.3, S + 0.085, u + h + 0.3, S + 0.1, 0.29, METAL)
  for (const s of [-1, 1]) f.block(m, u + s * (h + 0.15) - 0.15, S - 0.2, u + s * (h + 0.15) + 0.15, S + 0.09, -0.55, 0.27, TRIM)
  mould(
    m,
    f,
    c([
      [u - h - 0.34, S + 0.1],
      [u, A + 0.08],
      [u + h + 0.34, S + 0.1],
    ]),
    [
      [0, -0.42],
      [0.06, -0.4],
      [0.1, -0.24],
      [0.24, -0.14],
      [0.3, -0.04],
      [0.34, -0.03],
      [0.34, 0.01],
    ],
    TRIM,
  )
  out.stain('ledge', f, u - h, S - 1.4, u + h, S - 0.42, 0.4)
}

/** Oval shield with curls and leaves round it. */
function shield(m: Mesh, f: Face, u: number, v: number, a: number, b: number, seed: number) {
  relief(m, f, u, v, a * 2.9, b * 2.7, {
    depth: 0.16,
    seed,
    lumps: 30,
    cols: 16,
    rows: 18,
    mask: (x, y) => {
      const r = Math.hypot(x, y * 0.95)
      return r > 0.62 ? Math.max(0, 1.1 - r + 0.12 * Math.cos(Math.atan2(y, x) * 6)) * 2.4 : 0
    },
    p: TRIM,
  })
  rings(
    m,
    f,
    u,
    v,
    [
      [b, 0],
      [b, 0.1],
      [b * 0.84, 0.13],
      [b * 0.76, 0.07],
      [0, 0.12],
    ],
    TRIM,
    a / b,
    20,
  )
}

/** The oriel on the first floor. Origin: middle of the wall at z = 0 of the house. */
function oriel(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    f = front(),
    a = 1.7,
    P = 1.0,
    body: V2[] = [
      [-a, 0],
      [-a, -P],
      [a, -P],
      [a, 0],
    ],
    big = win({ w: 1.34, h: 1.95, bars: [6, 4], up: 0.42, plain: true, seed: 5 }, fine),
    slim = win({ w: 0.42, h: 1.95, bars: [2, 4], up: 0.42, plain: true, seed: 6 }, fine)
  wall(out, body[0], body[1], 5.6, 9.45, WALL, [{ u: 0.5, v: 6.6, part: slim, ring: holeOf(0.42, 1.95) }], fine)
  const g = wall(out, body[1], body[2], 5.6, 9.45, WALL, [{ u: a, v: 6.6, part: big, ring: holeOf(1.34, 1.95) }], fine)
  wall(out, body[2], body[3], 5.6, 9.45, WALL, [{ u: 0.5, v: 6.6, part: slim, ring: holeOf(0.42, 1.95) }], fine)
  // crown: level ends, a hollow, a round shoulder and a small peak in the middle
  const half: V2[] = [
      [1.98, 9.5],
      [1.72, 9.52],
      [1.5, 9.72],
      [1.34, 10.02],
      [1.12, 10.26],
      [0.86, 10.38],
      [0.6, 10.42],
      [0.34, 10.46],
      [0.15, 10.58],
      [0, 10.77],
    ],
    line = [
      ...half.map(q => [a - q[0], q[1]] as V2),
      ...half
        .slice(0, -1)
        .reverse()
        .map(q => [a + q[0], q[1]] as V2),
    ]
  m.face(
    [
      g.at(0, 9.45),
      g.at(2 * a, 9.45),
      ...line
        .filter(q => q[0] > 0 && q[0] < 2 * a)
        .reverse()
        .map(q => g.at(q[0], q[1] - 0.02)),
    ],
    WALL,
  )
  // the metal roof carries this wave back to the wall
  for (let i = 0; i + 1 < line.length; i++) {
    const [p, q] = [line[i], line[i + 1]]
    if (fine)
      m.face(
        [g.at(p[0], p[1] - 0.01, 0.36), g.at(q[0], q[1] - 0.01, 0.36), g.at(q[0], q[1] + 0.05, 0.36), g.at(p[0], p[1] + 0.05, 0.36)],
        METAL,
      )
    m.face(
      [g.at(p[0], p[1] + 0.05, 0.36), g.at(q[0], q[1] + 0.05, 0.36), g.at(q[0], q[1] + 0.05, -P - 0.3), g.at(p[0], p[1] + 0.05, -P - 0.3)],
      METAL,
    )
  }
  m.face([g.at(0, 5.6, 0), g.at(0, 5.6, -P), g.at(2 * a, 5.6, -P), g.at(2 * a, 5.6, 0)], TRIM)
  if (!fine) {
    f.block(m, -a - 0.2, 5.45, a + 0.2, 5.65, 0, P + 0.2, TRIM)
    return out
  }
  mould(
    m,
    g,
    line,
    [
      [0, -0.3],
      [0.06, -0.28],
      [0.1, -0.16],
      [0.22, -0.08],
      [0.3, 0],
      [0.32, 0.05],
    ],
    TRIM,
  )
  sweep(
    m,
    body,
    [
      [0, -0.2],
      [0.1, -0.16],
      [0.18, -0.04],
      [0.24, 0],
      [0.24, 0.06],
      [0, 0.1],
    ],
    5.62,
    TRIM,
  )
  sweep(
    m,
    body,
    [
      [0, -0.08],
      [0.08, -0.05],
      [0.14, 0.02],
      [0.14, 0.05],
      [0, 0.08],
    ],
    6.5,
    TRIM,
  )
  // corner piers with sunk joints, cap and flutes
  for (const s of [-1, 1]) {
    const c: V3 = [s * (a - 0.13), -P + 0.13, 0]
    for (let k = 0; k < 6; k++) box(m, [c[0], c[1], 6.6 + k * 0.37], 0.42, 0.42, 0.345, 0, TRIM)
    box(m, [c[0], c[1], 5.72], 0.4, 0.4, 0.72, 0, TRIM)
    box(m, [c[0], c[1], 8.8], 0.37, 0.37, 0.34, 0, TRIM)
    for (const [z, w] of [
      [8.76, 0.48],
      [9.1, 0.5],
      [9.28, 0.6],
    ])
      box(m, [c[0], c[1], z], w, w, 0.1, 0, TRIM, true)
    box(m, [c[0], c[1], 9.36], 0.44, 0.44, 0.14, 0, TRIM)
    for (const i of [-1, 0, 1])
      g.block(m, a + s * (a - 0.13) + i * 0.1 - 0.025, 8.42, a + s * (a - 0.13) + i * 0.1 + 0.025, 8.56, 0.05, 0.12, GREY)
  }
  band(m, new Face([0, -P, 6.6], [0, -1, 0]), 1.34, 1.95, 0, 0.16, 0.05, GREY)
  band(m, new Face([0, -P, 6.6], [0, -1, 0]), 1.34, 1.95, 0, 0.1, 0.09, TRIM, 0, 0.14)
  g.block(m, a - 0.42, 8.72, a + 0.42, 8.98, 0, 0.1, TRIM)
  for (const u of [-0.92, 0, 0.92]) {
    g.block(m, a + u - 0.4, 5.78, a + u + 0.4, 6.36, 0, 0.03, TRIM)
    rings(
      m,
      g,
      a + u,
      6.07,
      [
        [0.2, 0.03],
        [0.2, 0.06],
        [0.17, 0.06],
        [0.16, 0.035],
        [0, 0.035],
      ],
      WALL,
      1.45,
      18,
    )
  }
  shield(m, g, a, 9.62, 0.3, 0.42, 11)
  // garlands: strings of small fruit
  for (const s of [-1, 1]) {
    const rope = (t: number): V3 => g.at(a + s * (0.42 + 0.66 * t), 9.82 - 0.34 * Math.sin(Math.PI * t) - 0.02 * t, 0.07)
    tube(
      m,
      Array.from({ length: 9 }, (_, i) => rope(i / 8)),
      i => 0.035 + 0.035 * Math.sin((Math.PI * i) / 8),
      6,
      TRIM,
    )
    tube(
      m,
      [g.at(a + s * 1.09, 9.82, 0.06), g.at(a + s * 1.12, 9.55, 0.08), g.at(a + s * 1.1, 9.24, 0.05)],
      i => [0.03, 0.055, 0.02][i],
      6,
      TRIM,
    )
    // scroll brackets underneath
    const x = s * 1.28,
      prof: V2[] = [
        [0, 5.48],
        [P + 0.05, 5.48],
        [P + 0.1, 5.3],
        [P, 5.12],
        [0.82, 5.06],
        [0.6, 5.1],
        [0.42, 4.98],
        [0.3, 4.74],
        [0.22, 4.5],
        [0.1, 4.36],
        [0, 4.36],
      ]
    m.paint(TRIM)
    for (const e of [-1, 1])
      quad(
        m,
        prof.map(q => [x + e * 0.17, -q[0], q[1]] as V3),
        e < 0,
      )
    for (let i = 1; i + 1 < prof.length; i++) {
      const [p, q] = [prof[i], prof[i + 1]]
      m.face([
        [x + 0.17, -p[0], p[1]],
        [x - 0.17, -p[0], p[1]],
        [x - 0.17, -q[0], q[1]],
        [x + 0.17, -q[0], q[1]],
      ])
    }
    for (const e of [-1, 1])
      rings(
        m,
        new Face([x + e * 0.17, -0.86, 5.27], [e, 0, 0]),
        0,
        0,
        [
          [0.17, 0],
          [0.17, 0.03],
          [0.12, 0.03],
          [0.1, 0.01],
          [0.05, 0.01],
          [0, 0.04],
        ],
        TRIM,
        1,
        14,
      )
  }
  return out
}

/** Entrance porch on the west side under its own two-tier roof; steps lead up to it from the front. */
function porch(out: Part, fine: boolean) {
  const m = out.m,
    X = 8.8,
    y0 = 2.67,
    y1 = 5.62,
    fl = 1.7
  wall(
    out,
    [X, y0],
    [X, y1],
    -0.6,
    5.2,
    WALL,
    [set(1.56, 2.35, { w: 1.95, h: 2.15, n: 3, up: 0.37, bars: [1, 1], plain: true, room: 'dark' }, fine)],
    fine,
  )
  wall(out, [X, y1], [W, y1], -0.6, 5.2, WALL, [], fine)
  const n = new Face([W, y0, 0], [0, -1, 0]),
    L = X - W
  m.face([n.at(0, -0.6), n.at(L, -0.6), n.at(L, fl), n.at(0, fl)], WALL)
  m.face([n.at(0, 4.45), n.at(L, 4.45), n.at(L, 5.2), n.at(0, 5.2)], WALL)
  n.block(m, 0, fl, 0.3, 4.45, -0.4, 0, WALL)
  n.block(m, L - 0.5, fl, L, 4.45, -0.5, 0, WALL)
  // inside: floor, back wall with the oak door, ceiling
  m.face(
    [
      [W, y0, fl],
      [X, y0, fl],
      [X, y1, fl],
      [W, y1, fl],
    ],
    STONE,
  )
  const b = new Face([W, y0 + 1.5, 0], [0, -1, 0])
  b.panel(m, 0, fl, L - 0.3, 4.45, 0, WALL)
  b.block(m, 0.35, fl, 1.4, 3.95, 0, 0.06, OAK)
  if (fine) out.panes.add(b, 0.55, 2.7, 1.2, 3.7, 0.075, { ...PANE, room: 'dark', frame: '#5b3a2a' }, 0.4)
  m.face(
    [
      [W, y0, 4.45],
      [W, y0 + 1.5, 4.45],
      [X, y0 + 1.5, 4.45],
      [X, y0, 4.45],
    ],
    WALL,
  )
  const plan: V2[] = [
    [W, y0],
    [X, y0],
    [X, y1],
    [W, y1],
  ]
  if (fine) {
    for (const [z, d, p] of [
      [2.12, 0.1, TRIM],
      [4.5, 0.05, TRIM],
    ] as const)
      sweep(
        m,
        plan,
        [
          [0, 0],
          [d, 0.02],
          [d, 0.12],
          [0, 0.16],
        ],
        z,
        p,
      )
    sweep(
      m,
      plan,
      [
        [0, -0.2],
        [0.08, -0.16],
        [0.14, -0.05],
        [0.3, 0],
        [0.3, 0.06],
      ],
      5.18,
      TRIM,
    )
    tube(
      m,
      [
        [W, y0 - 0.38, 5.24],
        [X + 0.38, y0 - 0.38, 5.24],
        [X + 0.38, y1 + 0.38, 5.24],
        [W, y1 + 0.38, 5.24],
      ],
      0.055,
      6,
      METAL,
    )
  }
  const tier = (o0: number, z0: number, o1: number, z1: number) => {
    const r = (o: number, z: number): V3[] => [
        [W, y0 - o, z],
        [X + o, y0 - o, z],
        [X + o, y1 + o, z],
        [W, y1 + o, z],
      ],
      [a, c] = [r(o0, z0), r(o1, z1)]
    for (let i = 0; i < 3; i++) m.face([a[i], a[i + 1], c[i + 1], c[i]], TILE)
    if (fine) for (const i of [1, 2]) tube(m, [a[i], c[i]], 0.08, 6, TILE)
  }
  tier(0.38, 5.26, -0.14, 6.6)
  const e = 0.3,
    cy = (y0 + y1) / 2,
    top: V3 = [W + 0.7, cy, 7.9],
    end: V3 = [W, cy, 7.9],
    q: V3[] = [
      [W, y0 + 0.2 - e, 6.52],
      [X - 0.2 + e, y0 + 0.2 - e, 6.52],
      [X - 0.2 + e, y1 - 0.2 + e, 6.52],
      [W, y1 - 0.2 + e, 6.52],
    ]
  m.face([q[0], q[1], top, end], TILE)
  m.face([q[1], q[2], top], TILE)
  m.face([q[2], q[3], end, top], TILE)
  if (fine) {
    tube(m, [q[1], top, q[2]], 0.08, 6, TILE)
    tube(m, [top, end], 0.08, 6, TILE)
    // lead where the roof meets the wall
    m.face(
      [
        [W + 0.02, y0 - 0.36, 5.3],
        [W + 0.02, y0 + 0.2, 6.62],
        [W + 0.02, y0 + 0.02, 6.7],
        [W + 0.02, y0 - 0.54, 5.36],
      ].map(v => v as unknown as V3),
      ZINC,
    )
  }
  // steps, eight up, with a white scrolled rail
  const N = 10,
    run = 0.29,
    up = (fl + 0.02) / N,
    sx0 = W + 0.3,
    sx1 = X - 0.1
  for (let i = 0; i < N; i++) {
    const y = y0 - (N - i) * run,
      z = up * (i + 1)
    m.face(
      [
        [sx0, y, z - up - 0.02],
        [sx1, y, z - up - 0.02],
        [sx1, y, z],
        [sx0, y, z],
      ].map(v => v as unknown as V3),
      STONE,
    )
    m.face(
      [
        [sx0, y, z],
        [sx1, y, z],
        [sx1, y + run, z],
        [sx0, y + run, z],
      ].map(v => v as unknown as V3),
      STONE,
    )
    for (const s of [0, 1])
      quad(
        m,
        [
          [s ? sx1 : sx0, y, -0.4],
          [s ? sx1 : sx0, y + run, -0.4],
          [s ? sx1 : sx0, y + run, z],
          [s ? sx1 : sx0, y, z],
        ].map(v => v as unknown as V3),
        !s,
        WALL,
      )
  }
  const foot = y0 - N * run,
    ramp: V3[] = [
      [sx0, foot, -0.05],
      [sx1, foot, -0.05],
      [sx1, y0, fl],
      [sx0, y0, fl],
    ]
  out.hit.face(ramp)
  for (const s of [0, 1])
    quad(
      out.hit,
      [
        [s ? sx1 : sx0, foot, -0.5],
        [s ? sx1 : sx0, y0, -0.5],
        [s ? sx1 : sx0, y0, fl],
        [s ? sx1 : sx0, foot, -0.05],
      ].map(v => v as unknown as V3),
      !s,
    )
  if (fine) {
    const rail = (z: number, r: number) =>
      tube(
        m,
        [
          [sx1 - 0.06, foot, z + 0.1],
          [sx1 - 0.06, y0, z + fl],
        ].map(v => v as unknown as V3),
        r,
        5,
        WHITE,
      )
    rail(0.9, 0.025)
    rail(0.15, 0.014)
    for (let i = 0; i <= 6; i++) {
      const y = foot + ((y0 - foot) * i) / 6,
        z = 0.1 + ((fl - 0.1) * i) / 6
      tube(
        m,
        [
          [sx1 - 0.06, y, z],
          [sx1 - 0.06, y, z + 0.9],
        ].map(v => v as unknown as V3),
        0.014,
        4,
        WHITE,
      )
      if (i < 6) curl(m, (u, v) => [sx1 - 0.06, y + 0.24 + u, z + 0.62 + v], 0.17, i % 2 ? 1 : -1)
    }
  }
  prism(out.hit, plan, -0.6, fl, 'plain')
  for (const [x, y, w, d] of [
    [X - 0.12, cy, 0.24, y1 - y0],
    [(W + X) / 2, y0 + 1.75, L, 0.5],
  ])
    box(out.hit, [x, y, fl], w, d, 6)
}

/** One wrought-iron scroll drawn on any surface. */
function curl(m: Mesh, at: (u: number, v: number) => V3, r: number, dir: number, from = 0, turns = 1.3) {
  tube(
    m,
    Array.from({ length: 19 }, (_, i) => {
      const t = i / 18,
        a = from + dir * t * turns * Math.PI * 2,
        k = r * (1 - 0.78 * t)
      return at(Math.cos(a) * k, Math.sin(a) * k)
    }),
    0.011,
    4,
    WHITE,
  )
}
/** Lyre-shaped scroll: a curl at each end and a long bow between them, drawn in fractions of a panel. */
const LYRE = (() => {
  const q: V2[] = [],
    spin = (x: number, y: number, r: number, a0: number, a1: number, k0: number, k1: number) => {
      for (let i = 0; i <= 15; i++) {
        const t = i / 15,
          a = a0 + (a1 - a0) * t,
          k = r * (k0 + (k1 - k0) * t)
        q.push([x + Math.cos(a) * k, y + Math.sin(a) * k])
      }
    }
  spin(0.27, 0.3, 0.17, 7.2, -0.3, 0.2, 1)
  q.push([0.33, 0.06], [0.2, 0.03], [0.09, 0.16], [0.08, 0.36], [0.2, 0.55], [0.34, 0.66])
  spin(0.27, 0.8, 0.12, -0.6, 7, 1, 0.2)
  return q
})()
/** Fence field between two stone posts: arched panels of white scrollwork. Origin: its left end at the ground. */
function field(w: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    n = Math.max(1, Math.round(w / 1.22)),
    s = w / n,
    lo = 0.42,
    at = (u: number, v: number): V3 => [u, 0, v]
  if (!fine) {
    for (const v of [0.45, 1.2]) box(m, [w / 2, 0, v], w, 0.03, 0.05, 0, WHITE)
    return p
  }
  tube(m, [at(0, lo), at(w, lo)], 0.018, 4, WHITE)
  for (let k = 0; k <= n; k++) tube(m, [at(k * s, 0.3), at(k * s, 1.17)], 0.017, 4, WHITE)
  for (let k = 0; k < n; k++) {
    const u = k * s,
      c = u + s / 2
    tube(
      m,
      Array.from({ length: 9 }, (_, i): V3 => at(u + (s * i) / 8, 1.13 + 0.19 * Math.sin((Math.PI * i) / 8))),
      0.02,
      5,
      WHITE,
    )
    for (const d of [-1, 1]) {
      tube(
        m,
        LYRE.map(q => at(c + d * q[0] * s * 0.98, lo + 0.02 + q[1] * 0.76)),
        0.0125,
        4,
        WHITE,
      )
      curl(m, (x, y) => at(c + d * 0.09 + x, 1.16 + y), 0.08, -d, 1.57)
      curl(m, (x, y) => at(c + d * s * 0.42 + x, 1.03 + y), 0.07, d, 1.57)
      curl(m, (x, y) => at(c + d * 0.07 + x, 0.55 + y), 0.065, d, -1.57)
    }
  }
  return p
}
/** Gate leaf: upright bars below, scrolls above; its top climbs from `h0` to `h1`. */
function gate(w: number, h0: number, h1: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    at = (u: number, v: number): V3 => [u, 0, v],
    top = (t: number) => h0 + (h1 - h0) * t * t * (3 - 2 * t) + (h0 === h1 ? 0.16 * Math.sin(Math.PI * t) : 0),
    mid = h0 * 0.66,
    knee = h0 * 0.34,
    n = Math.round(w / 0.16)
  tube(
    m,
    Array.from({ length: fine ? 11 : 3 }, (_, i): V3 => at((w * i) / (fine ? 10 : 2), top(i / (fine ? 10 : 2)))),
    0.024,
    fine ? 5 : 3,
    WHITE,
  )
  for (const v of [0.08, knee]) tube(m, [at(0, v), at(w, v)], 0.018, fine ? 4 : 3, WHITE)
  for (const u of [0, w]) tube(m, [at(u, 0), at(u, top(u / w))], 0.024, fine ? 5 : 3, WHITE)
  if (!fine) return p
  // plain bars up to the scrolls; below the cross bar a wavy one stands between each pair
  for (let i = 1; i < n; i++) tube(m, [at((w * i) / n, 0.08), at((w * i) / n, mid + (i % 2 ? 0.05 : 0.12))], 0.011, 4, WHITE)
  for (let i = 0; i < n; i++)
    tube(
      m,
      Array.from({ length: 13 }, (_, j): V3 =>
        at((w * (i + 0.5)) / n + 0.02 * Math.sin((Math.PI * j) / 3), 0.08 + ((knee - 0.08) * j) / 12),
      ),
      0.009,
      4,
      WHITE,
    )
  const k = Math.max(2, Math.round(w / 0.42))
  for (let i = 0; i < k; i++) {
    const c = (w * (i + 0.5)) / k,
      hi = top(c / w),
      R = Math.min((hi - mid) * 0.27, w / k / 2.1)
    curl(m, (x, y) => at(c + x, mid + R * 1.1 + y), R, i % 2 ? 1 : -1, -1.57)
    curl(m, (x, y) => at(c + x, hi - R * 1.15 + y), R, i % 2 ? -1 : 1, 1.57)
  }
  return p
}
/** Garden front: stone posts and plinth with white iron between them, gates, and the brick wall along the lane. */
function garden(out: Part, fine: boolean) {
  const m = out.m,
    post = new Part(),
    pier = new Part()
  box(post.m, [0, 0, -0.5], 0.34, 0.34, 1.86, 0, STONE)
  if (fine) {
    box(post.m, [0, 0, 1.24], 0.4, 0.4, 0.05, 0, STONE, true)
    box(post.m, [0, 0, 1.36], 0.46, 0.46, 0.09, 0, STONE, true)
    box(post.m, [0, 0, 1.45], 0.38, 0.38, 0.05, 0, STONE)
  }
  // the two posts of the drive carry a swept coping: a volute on the side of the drive, from there a hollow slope outwards
  box(pier.m, [0, 0, -0.5], 0.58, 0.44, 2.05, 0, STONE)
  if (fine) {
    const cap: V2[] = [
        [-0.34, 1.52],
        [0.32, 1.52],
        [0.32, 1.74],
        [0.28, 1.83],
        [0.2, 1.86],
        [0.12, 1.83],
        [0.04, 1.75],
        [-0.05, 1.67],
        [-0.17, 1.61],
        [-0.34, 1.58],
      ],
      at = (q: V2, y: number): V3 => [q[0], y, q[1]]
    pier.m.face(
      cap.map(q => at(q, -0.26)),
      STONE,
    )
    pier.m.face(cap.map(q => at(q, 0.26)).reverse())
    cap.forEach((a, i) => {
      const b = cap[(i + 1) % cap.length]
      pier.m.face([at(a, -0.26), at(a, 0.26), at(b, 0.26), at(b, -0.26)])
    })
    box(pier.m, [0, 0, 1.24], 0.63, 0.49, 0.06, 0, STONE, true)
    tube(
      pier.m,
      Array.from({ length: 15 }, (_, i): V3 => {
        const a = (i / 14) * Math.PI * 3,
          k = 0.075 - i * 0.004
        return [0.215 + Math.cos(a) * k, -0.262, 1.755 + Math.sin(a) * k]
      }),
      0.012,
      5,
      STONE,
    )
  } else box(pier.m, [0, 0, 1.48], 0.6, 0.46, 0.26, 0, STONE)
  const g = -0.12,
    run = (a: V2, b: V2) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        t = Math.atan2(b[1] - a[1], b[0] - a[0]),
        c: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
      box(m, [c[0], c[1], g - 0.5], L, 0.28, 0.98, t, STONE)
      box(out.hit, [c[0], c[1], g - 0.5], L, 0.24, 1.8, t)
      out.put(field(L - 0.34, fine), [a[0] + Math.cos(t) * 0.17, a[1] + Math.sin(t) * 0.17, g], t)
    }
  // The posts stand where the sight lines of photos A and C cross the edge of the surveyed footway; the aerial picture
  // and two street photos put the corner pillar in the same place.
  const line: V2[] = [
      [-10, -0.6],
      [-8.6, -4.3],
      [-5.95, -4.68],
      [-1.41, -4.88],
      [2.97, -5.08],
      [7.33, -5.02],
      [9.03, -4.95],
      [10.41, -4.88],
      [13.2, -4.72],
    ],
    low = g - 0.13
  line.forEach((q, i) => {
    out.put(i > 6 ? pier : post, [q[0], q[1], g], i > 7 ? Math.PI : 0)
    box(out.hit, [q[0], q[1], g - 0.5], 0.4, 0.4, 2)
    if (i && i < 6) run(line[i - 1], q)
  })
  // small gate, open; between it and the drive a low stone pier with a round grille
  out.put(gate(1.1, 1.25, 1.25, fine), [7.57, -4.97, low], 1.25)
  // the panel between them: base, ledge, a wall with an arched niche behind white bars, and a cornice
  const niche = new Part(),
    q = niche.m
  box(q, [0, 0, -0.5], 1.05, 0.32, 0.98, 0, STONE)
  box(q, [0, 0, 0.48], 1.05, 0.26, 0.72, 0, STONE)
  box(niche.hit, [0, 0, -0.5], 1.05, 0.3, 1.8)
  if (fine) {
    box(q, [0, -0.02, 0.46], 1.08, 0.42, 0.07, 0, STONE, true)
    box(q, [0, -0.02, 1.12], 1.08, 0.36, 0.05, 0, STONE, true)
    box(q, [0, -0.03, 1.17], 1.1, 0.44, 0.06, 0, STONE, true)
    const arch = (k: number): V2[] => [
      [-0.17 * k, 0.6],
      [0.17 * k, 0.6],
      ...Array.from({ length: 11 }, (_, i): V2 => [
        Math.cos((Math.PI * i) / 10) * 0.17 * k,
        0.84 + Math.sin((Math.PI * i) / 10) * 0.17 * k,
      ]),
    ]
    q.face(
      arch(1).map(([x, z]): V3 => [x, -0.134, z]),
      { mat: 'stone', tint: '#2e2b28' },
    )
    tube(
      q,
      [...arch(1.06), arch(1.06)[0]].map(([x, z]): V3 => [x, -0.137, z]),
      0.018,
      5,
      STONE,
    )
    for (const x of [-0.085, 0, 0.085])
      tube(
        q,
        [
          [x, -0.15, 0.6],
          [x, -0.15, x ? 0.98 : 1.01],
        ],
        0.008,
        4,
        WHITE,
      )
    for (const z of [0.7, 0.84])
      tube(
        q,
        [
          [-0.17, -0.15, z],
          [0.17, -0.15, z],
        ],
        0.008,
        4,
        WHITE,
      )
  }
  out.put(niche, [9.72, -4.91, g], 0.05)
  // the drive is closed by one wide leaf that climbs towards the lane
  out.put(gate(2.12, 1.25, 1.85, fine), [10.74, -4.87, low], 0.057)
  box(out.hit, [11.8, -4.8, low], 2.15, 0.1, 1.7)
  // plastered corner pillar with a pointed cap
  const c: V2 = [13.87, -4.63]
  box(m, [c[0], c[1], -0.8], 0.78, 0.78, 0.92, 0, PILLAR)
  box(m, [c[0], c[1], 0.1], 0.7, 0.7, 1.32, 0, PILLAR)
  box(m, [c[0], c[1], 1.36], 0.76, 0.76, 0.1, 0, PILLAR, true)
  for (let i = 0; i < 4; i++) {
    const p = (k: number): V3 => [
      c[0] + Math.cos(Math.PI / 4 + (k * Math.PI) / 2) * 0.53,
      c[1] + Math.sin(Math.PI / 4 + (k * Math.PI) / 2) * 0.53,
      1.46,
    ]
    m.face([p(i), p(i + 1), [c[0], c[1], 1.66]], PILLAR)
  }
  box(out.hit, [c[0], c[1], -0.8], 0.78, 0.78, 2.4)
  // lane side: patched brick with flush stone strips and a dark clinker coping; a clipped hedge looks over it
  // its line comes from the aerial picture: in the photo the far posts are too flat to measure their distance
  const lane: V2[] = [
    [13.75, -4.25],
    [13.6, -2],
    [13, 1.07],
    [12.45, 3.7],
    [11.95, 6.08],
    [11.19, 9.99],
    [10.32, 14.35],
    [9.51, 19.09],
  ]
  for (let i = 0; i + 1 < lane.length; i++) {
    const [a, b] = [lane[i], lane[i + 1]],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      t = Math.atan2(b[1] - a[1], b[0] - a[0]),
      c: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
    box(m, [c[0], c[1], -0.8], L, 0.26, 1.85, t, BRICK)
    box(m, [c[0], c[1], 1.05], L + 0.05, 0.34, 0.1, t, CLINKER, true)
    box(out.hit, [c[0], c[1], -0.8], L, 0.3, 2.1, t)
    box(m, [b[0], b[1], -0.8], 0.34, 0.3, 1.86, t, STONE)
  }
}

/** Arched metal hood on a chimney. */
function hood(m: Mesh, at: V3, w: number, d: number, rise: number) {
  const n = 8,
    p = (i: number, y: number): V3 => {
      const t = -1 + (2 * i) / n
      return [at[0] + t * (w / 2) * 1.12, at[1] + y, at[2] + rise * (1 - t * t) - (Math.abs(t) === 1 ? 0.03 : 0)]
    }
  m.paint(METAL)
  for (let i = 0; i < n; i++) {
    m.face([p(i, -d / 2), p(i + 1, -d / 2), p(i + 1, d / 2), p(i, d / 2)])
    m.face([p(i, -d / 2), p(i, d / 2), p(i + 1, d / 2), p(i + 1, -d / 2)])
  }
}

function roof(out: Part, fine: boolean) {
  const m = out.m,
    // a point of the lower slope: side, place along it, height
    N = (x: number, z: number): V3 => [x, inset(z), z],
    S = (x: number, z: number): V3 => [x, D - inset(z), z],
    L = (y: number, z: number): V3 => [-W + inset(z), y, z],
    R = (y: number, z: number): V3 => [W - inset(z), y, z],
    k = inset(KNEE),
    low = 10.34,
    e = 0.3
  // the slopes leave a gap where a gable stands on the wall
  m.face([N(-W - e, FOOT), N(-6.2, FOOT), N(-6.2, low), N(6.2, low), N(6.2, FOOT), N(W + e, FOOT), N(W - k, KNEE), N(-W + k, KNEE)], TILE)
  m.face([S(W + e, FOOT), S(-W - e, FOOT), S(-W + k, KNEE), S(W - k, KNEE)], TILE)
  m.face([R(-e, FOOT), R(D + e, FOOT), R(D - k, KNEE), R(k, KNEE)], TILE)
  m.face([L(D + e, FOOT), L(11.42, FOOT), L(11.42, low), L(3.05, low), L(3.05, FOOT), L(-e, FOOT), L(k, KNEE), L(D - k, KNEE)], TILE)
  // dark upright strip under the upper roof
  const strip: V2[] = [
    [-W + k, k],
    [W - k, k],
    [W - k, D - k],
    [-W + k, D - k],
  ]
  prism(m, strip, KNEE - 0.05, EAVE + 0.05, METAL, false)
  const o = k - 0.2,
    c: V3[] = [
      [-W + o, o, EAVE],
      [W - o, o, EAVE],
      [W - o, D - o, EAVE],
      [-W + o, D - o, EAVE],
    ],
    r0: V3 = [0, RY[0], RIDGE],
    r1: V3 = [0, RY[1], RIDGE]
  m.face([c[0], c[1], r0], TILE)
  m.face([c[1], c[2], r1, r0], TILE)
  m.face([c[2], c[3], r1], TILE)
  m.face([c[3], c[0], r0, r1], TILE)
  // dormers let into the west slope
  const dorm = new Part(),
    f = front(),
    b = 0.88,
    SET = 0.27,
    back = (z: number) => Math.max(0, inset(10.75 + z) - SET)
  if (fine) {
    dorm.m.face([f.at(-b, 0), f.at(b, 0), f.at(b, 2.2), f.at(-b, 2.2)], METAL, [hole(f, 0, 0.2, 1.3, 1.4)])
    dorm.put(win({ w: 1.3, h: 1.4, n: 1, up: 0, plain: true, room: 'home', seed: 8, deep: 0.05 }, true), [0, 0, 0.2])
    band(dorm.m, new Face([0, 0, 0.2], [0, -1, 0]), 1.3, 1.4, 0, 0.07, 0.04, WHITE)
    f.block(dorm.m, -b - 0.05, 2.17, b + 0.05, 2.24, -back(2.2) - 0.3, 0.12, METAL)
    for (const s of [-1, 1]) {
      quad(dorm.m, [f.at(s * b, 0), f.at(s * b, 0, -0.1), f.at(s * b, 2.2, -back(2.2)), f.at(s * b, 2.2)], s < 0, METAL)
      // zinc gutters beside the dormer
      quad(
        dorm.m,
        [
          f.at(s * b, 0, -back(0) + 0.05),
          f.at(s * (b + 0.13), 0, -back(0) + 0.05),
          f.at(s * (b + 0.13), 2.05, -back(2.05) + 0.05),
          f.at(s * b, 2.05, -back(2.05) + 0.05),
        ],
        s < 0,
        ZINC,
      )
    }
  } else {
    f.block(dorm.m, -b, 0, b, 2.2, -1, 0, METAL)
    dorm.put(win({ w: 1.3, h: 1.42, up: 0 }, false), [0, 0, 0.2])
  }
  for (const y of [3.5, 7.1, 10.6]) out.put(dorm, [W - SET, y, 10.75], Math.PI / 2)
  // chimneys: one tall and clad in sheet metal, one low
  box(m, [-1.32, 4.4, 15.5], 1.35, 0.95, 3.1, 0, FLUE)
  box(m, [0.92, 9.57, 15.8], 1.9, 0.95, 1.95, 0, FLUE)
  hood(m, [-1.32, 4.4, 18.68], 1.6, 1.2, 0.22)
  hood(m, [0.92, 9.57, 17.92], 2, 1.15, 0.26)
  if (!fine) return
  box(m, [-1.32, 4.4, 18.5], 1.5, 1.08, 0.12, 0, METAL, true)
  for (const x of [-1.32]) for (const u of [-0.33, 0.33]) box(m, [x + u, 3.915, 16.5], 0.03, 0.03, 2, 0, METAL)
  for (const q of [
    [N(-W - e, FOOT), N(-W + k, KNEE)],
    [N(W + e, FOOT), N(W - k, KNEE)],
    [S(W + e, FOOT), S(W - k, KNEE)],
    [S(-W - e, FOOT), S(-W + k, KNEE)],
    [c[0], r0, c[1]],
    [c[2], r1, c[3]],
    [r0, r1],
  ])
    tube(m, q, 0.1, 6, TILE)
  // gutters stop at the gables
  const g = 0.36,
    G = 9.7
  tube(
    m,
    [
      [-6.25, -g, G],
      [-W - g, -g, G],
      [-W - g, 3, G],
    ].map(v => v as unknown as V3),
    0.075,
    6,
    METAL,
  )
  tube(
    m,
    [
      [-W - g, 11.45, G],
      [-W - g, D + g, G],
      [W + g, D + g, G],
      [W + g, -g, G],
      [6.25, -g, G],
    ].map(v => v as unknown as V3),
    0.075,
    6,
    METAL,
  )
  // lightning rods and three small roof windows
  for (const [x, y, z, h] of [
    [0, -0.2, 16.4, 1],
    [-5.2, -0.2, 12.95, 1],
    [5.2, -0.2, 12.95, 1],
    [-W - 0.2, 7.23, 14.95, 1],
    [0.92, 9.57, 18.1, 2],
    [-1.32, 4.4, 18.85, 1.4],
  ])
    tube(
      m,
      [
        [x, y, z],
        [x + 0.06, y, z + h],
      ].map(v => v as unknown as V3),
      0.012,
      3,
      ZINC,
    )
  const slope = (x: number) => RIDGE - (Math.abs(x) * (RIDGE - EAVE)) / (W - o)
  for (const [x, y] of [
    [-2.9, 6.1],
    [-2.3, 9],
    [3.4, 5.2],
    [3.2, 8.2],
  ]) {
    const s = Math.sign(x),
      P = (u: number, v: number): V3 => [x + u, y + v, slope(x + u) + 0.07]
    quad(m, [P(-0.35, -0.3), P(0.35, -0.3), P(0.35, 0.3), P(-0.35, 0.3)], false, s > 0 ? METAL : ZINC)
  }
}

function build({ fine }: Context): Part {
  const out = new Part(),
    m = out.m,
    big: Win = { w: 1.2, h: 2.3, ears: true, key: true, n: 1, bars: [1, 1], up: 0.35 },
    tall: Win = { w: 0.86, h: 2.05, ears: true, key: true, bars: [3, 4], up: 0.4 },
    small: Win = { w: 0.95, h: 1.43, ears: true, key: true, bars: [4, 3], up: 0.36, room: 'home' }
  // street front
  const N = wall(
    out,
    [-W, 0],
    [W, 0],
    -0.6,
    TOP,
    WALL,
    [
      set(W - 3.95, 2.45, { ...big, hood: 2.97, seed: 1 }, fine),
      set(W, 2.45, { ...big, w: 1.36, key: false, seed: 2 }, fine),
      set(W + 3.95, 2.45, { ...big, hood: 2.97, seed: 3 }, fine),
      ...[-5.3, -2.42, 2.42, 5.3].map((x, i) => set(W + x, 6.65, { ...tall, seed: i + 4 }, fine)),
    ],
    fine,
  )
  const g: Gable = { u: W, half: 4.9, foot: 9.7, shoulder: 12.86, apex: 16.3, disc: [5.55, 10.7], r: 0.6 }
  gable(
    out,
    N,
    g,
    [-2.4, 0, 2.4].map((x, i) => set(W + x, 10.9, { ...small, seed: i + 9 }, fine)),
    [oval(N, W, 14.4, 0.8, 0.62)],
    fine,
  )
  // oval window: a square pane behind an oval hole
  const o = new Face([0, 0, 0], [0, -1, 0])
  if (fine) {
    out.panes.add(o, -1, 13.6, 1, 15.2, -0.2, { ...PANE, sashes: 3, bars: [1, 3], room: 'home', fw: 0.07 }, 0.7)
    const a = oval(o, 0, 14.4, 0.8, 0.62),
      b = a.map(q => [q[0], 0.22, q[2]] as V3)
    a.forEach((q, i) => m.face([q, a[(i + 1) % a.length], b[(i + 1) % a.length], b[i]], TRIM))
    rings(
      m,
      o,
      0,
      14.4,
      [
        [0.86, 0],
        [0.86, 0.07],
        [0.76, 0.1],
        [0.7, 0.05],
        [0.62, 0.05],
      ],
      TRIM,
      1.2,
      28,
    )
    // leaf crest over the upper half
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI * (0.06 + (0.88 * i) / 16),
        q = o.at(Math.cos(a) * 1.09, 14.4 + Math.sin(a) * 0.93)
      box(m, [q[0], q[1] - 0.05, q[2] - 0.05], 0.1, 0.1, 0.1 + (i === 8 ? 0.18 : 0), 0.4, TRIM, true)
    }
    o.block(m, -0.14, 14.96, 0.14, 15.3, 0, 0.17, TRIM)
  } else out.panes.add(o, -0.7, 13.9, 0.7, 14.9, 0.03, { ...PANE, sashes: 3, bars: [1, 3], fw: 0.1 }, 0.7)
  out.put(oriel(fine), [0, 0, 0])

  // west side with the entrance
  const w1 = wall(
    out,
    [W, 0],
    [W, D],
    -0.6,
    TOP,
    WALL,
    [
      set(1.49, 2.35, { w: 1.41, h: 1.85, n: 2, up: 0.36, bars: [1, 1], plain: true, seed: 2 }, fine),
      set(6.31, 6.4, { w: 0.46, h: 1.5, up: 0, plain: true, room: 'dark' }, fine),
      set(8.12, 5.97, { w: 1.45, h: 2.1, n: 3, up: 0.45, bars: [1, 1], plain: true, room: 'hall' }, fine),
      set(8.12, 9.04, { w: 1.45, h: 0.33, n: 3, up: 0, plain: true, room: 'hall' }, fine),
      set(7.94, 2.4, { w: 0.42, h: 1.85, up: 0, plain: true, room: 'dark' }, fine),
      set(8.95, 2.94, { w: 0.7, h: 0.81, up: 0, plain: true, room: 'dark' }, fine),
      set(10.55, 2.94, { w: 0.7, h: 0.81, up: 0, plain: true, room: 'dark' }, fine),
      set(12.32, 2.4, { w: 2.15, h: 2.7, n: 3, up: 0.34, bars: [1, 1], plain: true, seed: 4 }, fine),
    ],
    fine,
  )
  if (fine) {
    const fr = (u: number, v: number, w: number, h: number, e: number, d: number, p: Paint) =>
      band(m, new Face([W, u, v], [1, 0, 0]), w, h, 0, e, d, p)
    fr(1.49, 2.35, 1.41, 1.85, 0.44, 0.03, GREY)
    w1.block(m, 0.3, 4.72, 2.62, 4.84, 0, 0.12, TRIM)
    w1.block(m, 0.25, 4.84, 2.66, 4.95, 0, 0.2, TRIM)
    w1.block(m, 0.24, 4.95, 2.66, 4.975, 0, 0.22, METAL)
    w1.block(m, 0.35, 2.05, 2.66, 2.2, 0, 0.12, TRIM)
    w1.block(m, 0.33, 2.2, 2.66, 2.225, 0, 0.14, METAL)
    fr(8.12, 5.97, 1.45, 2.1, 0.32, 0.04, TRIM)
    fr(8.12, 9.04, 1.45, 0.33, 0.12, 0.04, TRIM)
    w1.block(m, 7.08, 5.72, 9.16, 5.9, 0, 0.16, TRIM)
    w1.block(m, 7.06, 5.9, 9.18, 5.925, 0, 0.18, METAL)
    w1.block(m, 7.25, 8.39, 9, 8.92, 0, 0.045, TRIM)
    w1.block(m, 7.75, 8.5, 8.5, 8.8, 0.045, 0.07, WALL)
    w1.block(m, 9.5, 8.95, 14.2, 9.05, 0, 0.05, TRIM)
    fr(6.31, 6.4, 0.46, 1.5, 0.12, 0.03, TRIM)
    // white scrolled grilles
    for (const [u, v, w, h] of [
      [7.94, 2.4, 0.5, 1.95],
      [8.95, 2.94, 0.8, 0.95],
      [10.55, 2.94, 0.8, 0.95],
    ]) {
      const at = (x: number, y: number) => w1.at(u + x, v + y, 0.09)
      for (const s of [-1, 0, 1]) tube(m, [at((s * w) / 2, -0.05), at((s * w) / 2, h)], 0.012, 4, WHITE)
      for (const y of [0, h - 0.06]) tube(m, [at(-w / 2, y), at(w / 2, y)], 0.012, 4)
      const n = Math.round(h / 0.45)
      for (let i = 0; i < n; i++)
        for (const s of [-1, 1])
          curl(m, (x, y) => at((s * w) / 4 + x, (h * (i + 0.5)) / n + y), Math.min(w * 0.23, 0.18), s * (i % 2 ? 1 : -1), 1.57)
      w1.block(m, u - w / 2 - 0.05, v - 0.15, u + w / 2 + 0.05, v - 0.05, 0, 0.12, TRIM)
    }
    tube(
      m,
      [
        [W + 0.36, 6.05, 9.68],
        [W + 0.3, 6.05, 9.4],
        [W + 0.09, 6.05, 9.15],
        [W + 0.09, 6.05, 5.6],
      ].map(v => v as unknown as V3),
      0.05,
      7,
      METAL,
    )
    out.stain('damp', w1, 5.7, 7.4, 6.4, 9.2, 0.4)
  }
  porch(out, fine)

  // east side: second gable over a terrace on pillars
  const e1 = wall(
      out,
      [-W, D],
      [-W, 0],
      -0.6,
      TOP,
      WALL,
      [
        ...[5.15, 7.2, 9.3].map((y, i) =>
          set(D - y, i === 1 ? 5.55 : 6.65, i === 1 ? { ...tall, h: 3.1, seed: 14 } : { ...tall, seed: i + 13 }, fine),
        ),
        ...[1.9, 12.7].map((y, i) => set(D - y, 2.45, { ...big, w: 1, seed: i + 17 }, fine)),
        ...[5.6, 7.4, 9.2].map((y, i) => set(D - y, 1.5, { w: 1.2, h: 3, n: 2, up: 0.3, bars: [1, 1], plain: true, seed: i + 19 }, fine)),
      ],
      fine,
    ),
    eg: Gable = { u: D - 7.23, half: 3.4, foot: 9.7, shoulder: 12.86, apex: 14.9, disc: [3.6, 10.55], r: 0.5 }
  gable(
    out,
    e1,
    eg,
    [5.15, 7.2, 9.25].map((y, i) => set(D - y, 10.8, { ...small, w: 0.9, seed: i + 23 }, fine)),
    [],
    fine,
  )
  if (fine) {
    shield(m, e1, D - 7.23, 13.72, 0.23, 0.36, 21)
    tube(
      m,
      [
        [-W - 0.36, 11.45, 9.68],
        [-W - 0.28, 11.45, 9.4],
        [-W - 0.09, 11.45, 9.15],
        [-W - 0.09, 11.45, 0],
      ].map(v => v as unknown as V3),
      0.05,
      7,
      METAL,
    )
  }
  const T: V2[] = [
    [-W, 10.3],
    [-9.35, 10.3],
    [-9.35, 4.6],
    [-W, 4.6],
  ]
  prism(m, T, 4.95, 5.42, WALL, STONE)
  m.face(
    [...T].reverse().map(q => [q[0], q[1], 4.95] as V3),
    WALL,
  )
  sweep(
    m,
    T,
    [
      [0, -0.18],
      [0.1, -0.1],
      [0.18, 0],
      [0.18, 0.05],
      [0, 0.06],
    ],
    5.4,
    TRIM,
  )
  balustrade(
    out,
    T.map((q, i) => (i === 1 || i === 2 ? [q[0] + 0.15, q[1] + (i === 1 ? -0.15 : 0.15)] : [q[0], q[1] + (i ? 0.15 : -0.15)]) as V2),
    5.44,
    { h: 0.95, p: TRIM },
    fine,
  )
  for (const y of [4.85, 7.45, 10.05]) {
    box(m, [-9.08, y, 1.2], 0.46, 0.46, 3.75, 0, WALL)
    if (fine) box(m, [-9.08, y, 4.72], 0.56, 0.56, 0.14, 0, TRIM, true)
  }
  prism(m, T, -0.6, 1.3, WALL, STONE)
  if (fine)
    balustrade(
      out,
      [
        [-9.2, 9.8],
        [-9.2, 5.1],
      ].map(v => v as unknown as V2),
      1.3,
      { h: 0.85, p: TRIM },
      true,
    )
  prism(out.hit, T, -0.6, 1.3, 'plain')
  box(out.hit, [-9.2, 7.45, 1.3], 0.3, 5.7, 0.9)
  prism(out.hit, T, 4.95, 6.4, 'plain')

  // garden side and the low wing with its roof terrace: hidden behind trees in every photo, laid out by analogy
  wall(
    out,
    [W, D],
    [-W, D],
    -0.6,
    TOP,
    WALL,
    [
      ...[2.2, 5, 8.8, 11.6].map((u, i) => set(u, 6.65, { w: 0.95, h: 2, up: 0.36, bars: [3, 3], seed: i + 30 }, fine)),
      ...[1.7, 3.9].map((u, i) => set(u, 2.45, { w: 1.1, h: 2.2, up: 0.35, bars: [1, 1], seed: i + 34 }, fine)),
    ],
    fine,
  )
  const X: V2[] = [
    [-W, D],
    [-W, 17.78],
    [1.18, 17.78],
    [1.18, D],
  ]
  wall(
    out,
    X[2],
    X[1],
    -0.6,
    5,
    WALL,
    [1.6, 4.03, 6.46].map((u, i) => set(u, 1.9, { w: 1.7, h: 2.4, n: 2, up: 0.3, bars: [1, 1], seed: i + 37 }, fine)),
    fine,
  )
  wall(out, X[3], X[2], -0.6, 5, WALL, [], fine)
  wall(out, X[1], X[0], -0.6, 5, WALL, [set(1.67, 1.9, { w: 1.7, h: 2.4, n: 2, up: 0.3, bars: [1, 1], seed: 41 }, fine)], fine)
  m.face(
    [
      [-W, D, 4.98],
      [1.18, D, 4.98],
      [1.18, 17.78, 4.98],
      [-W, 17.78, 4.98],
    ].map(v => v as unknown as V3),
    STONE,
  )
  sweep(
    m,
    [...X].reverse(),
    [
      [0, -0.25],
      [0.08, -0.2],
      [0.2, 0],
      [0.2, 0.12],
      [-0.3, 0.12],
      [-0.3, 0],
    ],
    5,
    TRIM,
  )
  if (fine)
    for (let i = 0; i < 4; i++) {
      // frosted wind screens in dark frames stand on the terrace edge
      const y = D + 0.42 + i * 0.84
      box(m, [-W + 0.13, y, 5.12], 0.05, 0.82, 1.2, 0, METAL)
      box(m, [-W + 0.13, y, 5.2], 0.07, 0.68, 1.02, 0, { mat: 'paint', tint: '#dfe4e6' })
    }
  if (fine)
    for (const z of [5.5, 5.95])
      tube(
        m,
        [
          [1.05, D, z],
          [1.05, 17.65, z],
          [-W + 0.13, 17.65, z],
          [-W + 0.13, D, z],
        ].map(v => v as unknown as V3),
        0.022,
        5,
        ZINC,
      )

  // main cornice all round; at the corners it turns with the wall
  sweep(
    m,
    [
      [-W, 0],
      [W, 0],
      [W, D],
      [-W, D],
    ],
    fine
      ? [
          [0, -0.34],
          [0.05, -0.32],
          [0.07, -0.22],
          [0.14, -0.18],
          [0.17, -0.08],
          [0.27, 0],
          [0.31, 0.08],
          [0, 0.12],
        ]
      : [
          [0, -0.3],
          [0.3, 0],
          [0, 0.1],
        ],
    TOP,
    TRIM,
    true,
  )
  // sheet metal over the cornice at the foot of the gables
  m.face([N.at(0.6, 9.71, 0.33), N.at(2 * W - 0.6, 9.71, 0.33), N.at(2 * W - 0.6, 9.8, 0), N.at(0.6, 9.8, 0)], METAL)
  m.face([e1.at(3.05, 9.71, 0.33), e1.at(11.4, 9.71, 0.33), e1.at(11.4, 9.8, 0), e1.at(3.05, 9.8, 0)], METAL)
  roof(out, fine)
  garden(out, fine)
  prism(
    out.hit,
    [
      [-W, 0],
      [W, 0],
      [W, D],
      [-W, D],
    ],
    -0.6,
    17,
    'plain',
  )
  prism(out.hit, [...X].reverse(), -0.6, 5, 'plain')
  return out
}

export default landmark({
  title: 'Am Kanonengraben 11',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Am_Kanonengraben_11_Wohnhaus_A_IMG_1220.jpg',
    'https://commons.wikimedia.org/wiki/File:Am_Kanonengraben_11_Wohnhaus_C_IMG_1215.jpg',
    'https://commons.wikimedia.org/wiki/File:Am_Kanonengraben_11_Wohnhaus_D_IMG_1217.jpg',
    'Official 3D building model and aerial picture, Geobasis NRW',
  ],
  at: [106.56, 97.565],
  bearing: 348.9,
  z: 58.18,
  build,
})
