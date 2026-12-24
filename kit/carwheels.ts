// Wheels and brakes of the cars. A wheel stands upright with its hub at the origin: x is the axle, the outer face looks towards +x.
import { ONLY, type CarKind, type Detail } from './cars.ts'
import { loft, place, turned } from './loft.ts'
import { add, cross, Mesh, sub, unit, type Paint, type V3 } from './mesh.ts'

/** Half the width of the tyre in metres, and the sizes of the plain and of the better rim in inches. */
export const TYRES: Record<CarKind, { half: number; inches: readonly [number, number] }> = {
  hatch: { half: 0.1025, inches: [16, 17] },
  small: { half: 0.0925, inches: [14, 15] },
  estate: { half: 0.1025, inches: [17, 18] },
  saloon: { half: 0.105, inches: [17, 18] },
  suv: { half: 0.11, inches: [18, 19] },
  van: { half: 0.1075, inches: [16, 17] },
}
/** Radius of a rim up to its outer edge: half of what is written on the tyre, and the flange that holds it. */
const rimOf = (inches: number) => inches * 0.0127 + 0.0175

type Tint = { mat: 'plain' | 'lacquer'; tint: string }
const RUBBER: Tint = { mat: 'plain', tint: '#0e0f10' },
  GROOVE: Tint = { mat: 'plain', tint: '#030304' },
  SILVER: Tint = { mat: 'lacquer', tint: '#a3a8ab' },
  /** Bare metal under clear varnish. */ BRIGHT: Tint = { mat: 'lacquer', tint: '#b0b5b7' },
  /** Silver paint on plastic. */ COVER: Tint = { mat: 'lacquer', tint: '#8b9093' },
  BLACK: Tint = { mat: 'lacquer', tint: '#141618' },
  GREY: Tint = { mat: 'lacquer', tint: '#3a3e41' },
  DARK: Tint = { mat: 'plain', tint: '#0a0b0c' },
  STEEL: Tint = { mat: 'lacquer', tint: '#5c6062' },
  /** A steel wheel. */ PAINTED: Tint = { mat: 'lacquer', tint: '#7f8486' },
  CAST: Tint = { mat: 'plain', tint: '#2c2c2c' }

/** A spoke from the hub (0) to the edge of the rim (1): how far it lies to the side, half its width, and how deep its face lies behind the
 *  edge of the rim. In metres, for a rim of 16 inches. */
type Bar = [t: number, side: number, half: number, deep: number][]
/** A line along a spoke: how far from its middle, as a share of half the width and in metres on top; how far behind its face; how far the
 *  normal leans to the side, radians; light. The last one is the paint of the strip that begins here. */
type Line = [share: number, more: number, back: number, lean: number, k: number, paint: Tint]
type Ring = [r: number, d: number, k?: number, lean?: number]
type Hub = { r: number; deep: number; paint: Tint; cap: Tint; nuts: number }
type Look = {
  /** The outer edge of the rim, and the inside of its barrel. */ edge: Tint
  barrel: Tint
  // The other levels have to be as bright as the closest one, in the sun and in the shade. These numbers were measured in pictures.
  /** From 12 metres on: how far the light of a spoke leans to both sides, how much there is of it, and how far all of it leans to one side. */
  mid: [lean: number, k: number, aside?: number]
  /** From 36 metres on: colours of spokes and gaps, for those with few spokes. */ star?: [Tint, Tint]
  /** From 130 metres on, and before for all others: one colour for the whole face. */ far: Tint
}
type Spoked = Look & {
  /** How often the pattern repeats around the wheel. */ n: number
  bars: Bar[]
  /** Shape across a spoke, from one side to the other. `b`: how far back its sides reach there. */ across: (b: number) => Line[]
  hub: Hub
}
/** A closed face with holes in it: a pressed steel wheel or a plastic cover. Radius and depth in metres for a rim of 16 inches. */
type Pressed = Look & {
  face: Ring[]
  paint: Tint
  /** The two rings that stay from 12 metres on; within the second one the face is a bowl. */ few: [number, number]
  /** `r`: where they sit; `high` and `wide`: half their size along the radius and across; `square`: like a window, or else round. */
  holes: { n: number; r: number; high: number; wide: number; square: boolean }
  hub: Hub
}
type Rim = Spoked | Pressed
const mix = (a: number, b: number, t: number) => a + (b - a) * t,
  swap = (b: Bar): Bar => b.map(([t, s, h, d]) => [t, -s, h, d]),
  /** Cast and painted: the edges are rounded off, and the face is a little crowned. */
  round =
    (p: Tint, bevel: number, crown: number) =>
    (b: number): Line[] => [
      [-1, -0.003, b, -1.5, 0.3, p],
      [-1, 0, bevel * 1.1, -1.05, 0.9, p],
      [-1, bevel, 0, -crown, 1, p],
      [1, -bevel, 0, crown, 1, p],
      [1, 0, bevel * 1.1, 1.05, 0.9, p],
      [1, 0.003, b, 1.5, 0.3, p],
    ],
  /** The same for slender spokes, with fewer lines. */
  slim =
    (p: Tint) =>
    (b: number): Line[] => [
      [-1, -0.003, b, -1.5, 0.3, p],
      [-1, 0, 0, -0.75, 1, p],
      [1, 0, 0, 0.75, 1, p],
      [1, 0.003, b, 1.5, 0.3, p],
    ],
  /** Painted dark, then the face turned off on a lathe: bright, with sharp edges. */
  turnedOff =
    (p: Tint, side: Tint) =>
    (b: number): Line[] => [
      [-1, -0.002, b, -1.5, 0.35, side],
      [-1, 0, 0, -1.3, 1, side],
      [-1, 0, 0, -0.16, 1, p],
      [1, 0, 0, 0.16, 1, side],
      [1, 0, 0, 1.3, 1, side],
      [1, 0.002, b, 1.5, 0.35, side],
    ],
  /** The same with a dark hollow down the middle. */
  hollow =
    (p: Tint, side: Tint, q: number, deep: number) =>
    (b: number): Line[] => [
      [-1, -0.002, b, -1.5, 0.35, side],
      [-1, 0, 0, -1.3, 1, side],
      [-1, 0, 0, -0.16, 1, p],
      [-q, 0, 0, 0.1, 1, side],
      [-q, 0, 0, 1.2, 0.9, side],
      [-q * 0.8, 0, deep, 0.5, 0.6, side],
      [q * 0.8, 0, deep, -0.5, 0.6, side],
      [q, 0, 0, -1.2, 0.9, side],
      [q, 0, 0, -0.1, 1, p],
      [1, 0, 0, 0.16, 1, side],
      [1, 0, 0, 1.3, 1, side],
      [1, 0.002, b, 1.5, 0.35, side],
    ],
  /** Broad and cast, with a channel down the middle. */
  channel =
    (p: Tint, bevel: number, q: number, deep: number) =>
    (b: number): Line[] => [
      [-1, -0.003, b, -1.5, 0.3, p],
      [-1, 0, bevel * 1.1, -1.05, 0.9, p],
      [-1, bevel, 0, -0.15, 1, p],
      [-q, 0, deep, 0.6, 0.8, p],
      [q, 0, deep, -0.6, 0.8, p],
      [1, -bevel, 0, 0.15, 1, p],
      [1, 0, bevel * 1.1, 1.05, 0.9, p],
      [1, 0.003, b, 1.5, 0.3, p],
    ],
  /** One side lies farther back: a blade. */
  blade =
    (p: Tint, bevel: number, tilt: number) =>
    (b: number): Line[] => [
      [-1, -0.003, b, -1.5, 0.3, p],
      [-1, 0, bevel * 1.1, -1.05, 0.9, p],
      [-1, bevel, 0, -0.1, 1, p],
      [1, 0, tilt, 0.6, 0.95, p],
      [1, 0.002, b, 1.5, 0.3, p],
    ],
  /** Thin plastic, seen only from outside. */
  shell = (p: Tint) => (): Line[] => [
    [-1, -0.002, 0.012, -1.3, 0.35, p],
    [-1, 0, 0.001, -0.7, 0.95, p],
    [0, 0, -0.003, 0, 1, p],
    [1, 0, 0.001, 0.7, 0.95, p],
    [1, 0.002, 0.012, 1.3, 0.35, p],
  ]
const PAIR: Bar = [
    [0, 0.013, 0.0118, 0.036],
    [0.4, 0.0238, 0.0105, 0.0205],
    [0.87, 0.0395, 0.0103, 0.006],
    [1, 0.0448, 0.0152, 0.0035],
  ],
  ARM: Bar = [
    [0.43, 0.01, 0.01, 0.0224], // begins under the end of the piece it grows out of
    [0.64, 0.0228, 0.0096, 0.0132],
    [0.9, 0.0498, 0.0114, 0.0052],
    [1, 0.0598, 0.019, 0.003],
  ],
  TWIN: Bar = [
    [0, 0.0155, 0.0125, 0.036],
    [0.45, 0.0245, 0.0125, 0.0205],
    [0.88, 0.0335, 0.0148, 0.0058],
    [1, 0.0362, 0.0205, 0.003],
  ],
  CROSS: Bar = [
    [0, -0.012, 0.0085, 0.032],
    [0.5, 0.015, 0.0075, 0.015],
    [1, 0.056, 0.0125, 0.003],
  ]
const RIMS = {
  /** Five pairs of spokes. */
  pairs: {
    n: 5,
    bars: [PAIR, swap(PAIR)],
    across: slim(SILVER),
    edge: BRIGHT,
    barrel: SILVER,
    hub: { r: 0.07, deep: 0.031, paint: SILVER, cap: SILVER, nuts: 5 },
    mid: [0.75, 1.2],
    far: { mat: 'lacquer', tint: '#50545a' },
    star: [
      { mat: 'lacquer', tint: '#74777a' },
      { mat: 'lacquer', tint: '#1f2021' },
    ],
  },
  /** Ten slender spokes. */
  ten: {
    n: 10,
    bars: [
      [
        [0, 0, 0.0132, 0.036],
        [0.4, 0, 0.0106, 0.0205],
        [0.87, 0, 0.0098, 0.006],
        [1, 0, 0.0155, 0.0035],
      ],
    ],
    across: slim(SILVER),
    edge: BRIGHT,
    barrel: SILVER,
    hub: { r: 0.07, deep: 0.0295, paint: SILVER, cap: SILVER, nuts: 5 },
    mid: [0.75, 1.18],
    far: { mat: 'lacquer', tint: '#4d5156' },
  },
  /** Five wide spokes with a dark hollow between bright edges. */
  hollow: {
    n: 5,
    bars: [
      [
        [0, 0, 0.0255, 0.034],
        [0.4, 0, 0.0255, 0.021],
        [0.87, 0, 0.0345, 0.0055],
        [1, 0, 0.0465, 0.003],
      ],
    ],
    across: hollow(BRIGHT, BLACK, 0.62, 0.009),
    edge: BRIGHT,
    barrel: BLACK,
    hub: { r: 0.066, deep: 0.034, paint: BLACK, cap: BLACK, nuts: 5 },
    mid: [0.16, 1],
    far: { mat: 'lacquer', tint: '#3e4248' },
    star: [
      { mat: 'lacquer', tint: '#5a5d5f' },
      { mat: 'lacquer', tint: '#101112' },
    ],
  },
  /** Five broad spokes with a channel. */
  broad: {
    n: 5,
    bars: [
      [
        [0, 0, 0.0285, 0.036],
        [0.42, 0, 0.0262, 0.0215],
        [0.88, 0, 0.0325, 0.0056],
        [1, 0, 0.042, 0.003],
      ],
    ],
    across: channel(SILVER, 0.0045, 0.36, 0.007),
    edge: BRIGHT,
    barrel: SILVER,
    hub: { r: 0.072, deep: 0.033, paint: SILVER, cap: SILVER, nuts: 5 },
    mid: [0.25, 1.14],
    far: { mat: 'lacquer', tint: '#50545a' },
    star: [
      { mat: 'lacquer', tint: '#888b8d' },
      { mat: 'lacquer', tint: '#242526' },
    ],
  },
  /** Seven blades that sweep sideways. */
  blades: {
    n: 7,
    bars: [
      [
        [0, -0.004, 0.0198, 0.03],
        [0.35, 0.004, 0.0165, 0.02],
        [0.82, 0.027, 0.0178, 0.0066],
        [1, 0.0405, 0.0255, 0.003],
      ],
    ],
    across: blade(SILVER, 0.0035, 0.009),
    edge: BRIGHT,
    barrel: SILVER,
    hub: { r: 0.067, deep: 0.0255, paint: SILVER, cap: SILVER, nuts: 4 },
    mid: [0.35, 1.1, 0.25],
    far: { mat: 'lacquer', tint: '#50545a' },
    star: [
      { mat: 'lacquer', tint: '#96999b' },
      { mat: 'lacquer', tint: '#242526' },
    ],
  },
  /** Five spokes that fork, bright on dark. */
  forked: {
    n: 5,
    bars: [
      [
        [0, 0, 0.022, 0.036],
        [0.46, 0, 0.02, 0.0208],
      ],
      ARM,
      swap(ARM),
    ],
    across: turnedOff(BRIGHT, BLACK),
    edge: BRIGHT,
    barrel: BLACK,
    hub: { r: 0.066, deep: 0.036, paint: BLACK, cap: BLACK, nuts: 5 },
    mid: [0.16, 1],
    far: { mat: 'lacquer', tint: '#484c52' },
    star: [
      { mat: 'lacquer', tint: '#5d6063' },
      { mat: 'lacquer', tint: '#101112' },
    ],
  },
  /** Five pairs of spokes, bright on dark. */
  twin: {
    n: 5,
    bars: [TWIN, swap(TWIN)],
    across: turnedOff(BRIGHT, BLACK),
    edge: BRIGHT,
    barrel: BLACK,
    hub: { r: 0.072, deep: 0.036, paint: BLACK, cap: BLACK, nuts: 5 },
    mid: [0.16, 1],
    far: { mat: 'lacquer', tint: '#4e5258' },
    star: [
      { mat: 'lacquer', tint: '#747779' },
      { mat: 'lacquer', tint: '#1c1d1e' },
    ],
  },
  /** Crossed slender spokes, dark. One half of them runs a little deeper, or they would fight for the same place where they cross. */
  mesh: {
    n: 10,
    bars: [CROSS, swap(CROSS).map(([t, side, half, deep]) => [t, side, half, deep + 0.0016])],
    across: slim(GREY),
    edge: BRIGHT,
    barrel: GREY,
    hub: { r: 0.068, deep: 0.028, paint: GREY, cap: BLACK, nuts: 5 },
    mid: [0.75, 1],
    far: { mat: 'lacquer', tint: '#34383c' },
  },
  /** Eight plain spokes. */
  eight: {
    n: 8,
    bars: [
      [
        [0, 0, 0.0195, 0.036],
        [0.82, 0, 0.0142, 0.007],
        [1, 0, 0.0205, 0.0035],
      ],
    ],
    across: round(SILVER, 0.0035, 0.3),
    edge: BRIGHT,
    barrel: SILVER,
    hub: { r: 0.072, deep: 0.031, paint: SILVER, cap: BLACK, nuts: 5 },
    mid: [0.4, 1.05],
    far: { mat: 'lacquer', tint: '#4e5258' },
    star: [
      { mat: 'lacquer', tint: '#96999b' },
      { mat: 'lacquer', tint: '#242526' },
    ],
  },
  /** Plastic cover over a steel wheel: a fan of nine. */
  cover: {
    n: 9,
    bars: [
      [
        [0.1, 0, 0.0175, 0.013],
        [0.62, 0, 0.0392, 0.002],
        [1, 0, 0.0565, 0.003],
      ],
    ],
    across: shell(COVER),
    edge: COVER,
    barrel: DARK,
    hub: { r: 0.06, deep: 0.011, paint: COVER, cap: COVER, nuts: 0 },
    mid: [0.7, 1.1],
    far: { mat: 'lacquer', tint: '#7a7d7f' },
  },
  /** Another cover: a dish with a ring of openings. */
  vents: {
    face: [
      [0.2095, 0.003, 0.9, 0.7],
      [0.191, -0.0015, 1, 0.1],
      [0.191, -0.0015, 1, -0.32],
      [0.128, 0.0105, 1, -0.12],
      [0.03, 0.012, 1, 0.04],
    ],
    paint: COVER,
    few: [2, 4],
    holes: { n: 8, r: 0.161, high: 0.021, wide: 0.027, square: true },
    edge: COVER,
    barrel: DARK,
    hub: { r: 0.05, deep: 0.0115, paint: COVER, cap: COVER, nuts: 0 },
    mid: [0, 1.02],
    far: { mat: 'lacquer', tint: '#838789' },
  },
  /** Painted steel wheel with a small cap. */
  steel: {
    face: [
      [0.2067, 0.012, 0.6],
      [0.1907, 0.034, 0.4],
      [0.157, 0.034, 0.6],
      [0.126, 0.013],
      [0.104, 0.012],
      [0.077, 0.036, 0.7],
      [0.03, 0.036, 0.8],
    ],
    paint: PAINTED,
    few: [1, 4],
    holes: { n: 10, r: 0.1425, high: 0.0125, wide: 0.0195, square: false },
    edge: PAINTED,
    barrel: PAINTED,
    hub: { r: 0.036, deep: 0.03, paint: PAINTED, cap: BLACK, nuts: 5 },
    mid: [0, 1],
    far: { mat: 'lacquer', tint: '#525659' },
  },
} satisfies Record<string, Rim>
/** The plain and the better wheel of every kind. */
const FITTED: Record<CarKind, [keyof typeof RIMS, keyof typeof RIMS]> = {
  hatch: ['cover', 'hollow'],
  small: ['vents', 'blades'],
  estate: ['ten', 'forked'],
  saloon: ['pairs', 'mesh'],
  suv: ['broad', 'twin'],
  van: ['steel', 'eight'],
}
/** Where spokes begin, and how much of the rim's edge they leave free. */
const ROOT = 0.045,
  LIP = 0.012
/** Turned part around the axle. The path starts at the back, goes around the outside and comes in over the face: the skin is on its left.
 *  Each point: radius, how far out, share of light, and how far the normal leans away from the axle, radians; without that it follows from
 *  the shape. */
function turn(m: Mesh, path: Ring[], sides: number, p: Paint | ((row: number, col: number) => Paint | null), edge?: number) {
  const at = Array.from({ length: sides }, (_, i) => (i / sides) * Math.PI * 2),
    lean = path.map(q => q[3] ?? 0)
  loft(
    m,
    path.map(([r, d]) => at.map((a): V3 => [d, r * Math.cos(a), r * Math.sin(a)])),
    p,
    {
      ring: true,
      out: 'grid',
      edge,
      shade: (_, r) => path[r][2] ?? 1,
      normal:
        path[0][3] === undefined
          ? undefined
          : (r, c) => [Math.cos(lean[r]), Math.sin(lean[r]) * Math.cos(at[c]), Math.sin(lean[r]) * Math.sin(at[c])],
    },
  )
}
/** Flat patch with `sides` corners, looking outwards. */
function patch(m: Mesh, r: number, a: number, d: number, size: number, sides: number, p: Paint, lean = 0) {
  const [y, z] = [r * Math.cos(a), r * Math.sin(a)],
    first = m.verts
  m.face(
    Array.from({ length: sides }, (_, i): V3 => {
      const b = a + (i / sides) * Math.PI * 2
      return [d, y + size * Math.cos(b), z + size * Math.sin(b)]
    }),
    p,
  )
  for (let i = 0; lean && i < sides; i++) {
    const b = a + (i / sides) * Math.PI * 2
    ;[Math.cos(lean), Math.sin(lean) * Math.cos(b), Math.sin(lean) * Math.sin(b)].forEach(
      (v, k) => (m.nor[(first + i) * 4 + k] = Math.round(v * 127)),
    )
  }
}
/** Something round and domed that looks outwards: its light is rounder than its surface. */
function dome(m: Mesh, y: number, z: number, d: number, size: number, high: number, sides: number, lean: number, p: Paint) {
  const turns = Array.from({ length: sides }, (_, i) => (i / sides) * Math.PI * 2),
    [c, s] = [Math.cos(lean), Math.sin(lean)]
  loft(m, [turns.map((a): V3 => [d, y + size * Math.cos(a), z + size * Math.sin(a)]), turns.map((): V3 => [d + high, y, z])], p, {
    ring: true,
    out: [1, 0, 0],
    normal: (r, k) => (r ? [1, 0, 0] : [c, s * Math.cos(turns[k]), s * Math.sin(turns[k])]),
  })
}
/** Cap in the middle, and nuts in their hollows on a circle of 107 mm, between the spokes if there are as many. */
function middle(m: Mesh, h: Hub, f: number, n: number) {
  dome(m, 0, 0, f + 0.0005, h.nuts ? 0.0305 : 0.034, 0.004, 12, 0.28, h.cap)
  for (let i = 0; i < h.nuts; i++) {
    const a = (i / h.nuts) * Math.PI * 2 + Math.PI / n + Math.PI / 2,
      r = 0.0535
    patch(m, r, a, f + 0.0007, 0.0128, 6, DARK)
    dome(m, r * Math.cos(a), r * Math.sin(a), f + 0.0012, 0.0086, 0.005, 5, 0.7, STEEL)
  }
}

/** Spokes and hub. `e`: radius of the rim's edge, `x`: how far out it lies. */
function spokes(m: Mesh, d: Spoked, e: number, x: number) {
  const part = new Mesh(),
    u = e / rimOf(16)
  part.solid = false
  for (const bar of d.bars) {
    const at = bar.map(([t, side, , deep]): V3 => [x - deep, mix(ROOT, e - LIP, t), side * u]),
      lines = bar.map(([t]) => d.across(mix(0.034, 0.02, t))),
      way = at.map((_, i) => unit(sub(at[Math.min(at.length - 1, i + 1)], at[Math.max(0, i - 1)]))),
      front = way.map(w => unit(cross(w, [0, 0, 1])))
    loft(
      part,
      at.map(([d, r, z], i) =>
        lines[i].map(([share, more, back]): V3 => {
          const s = z + share * bar[i][2] * u + more
          return [d - back, Math.sqrt(Math.max(1e-6, r * r - s * s)), s]
        }),
      ),
      (_, c) => lines[0][c][5],
      {
        out: [1, 0, 0],
        shade: (_, r, c) => lines[r][c][4] * mix(0.75, 1, Math.min(1, bar[r][0] * 1.6)),
        normal: (r, c) => {
          // where a spoke forks, its arms begin in the light of the piece they grow out of
          const a = !r && bar[0][0] > 0.2 && lines[r][c][0] * bar[0][1] < 0 ? 0 : lines[r][c][3]
          return add(add([0, 0, 0], front[r], Math.cos(a)), cross(front[r], way[r]), Math.sin(a))
        },
      },
    )
  }
  for (let i = 0; i < d.n; i++) place(m, part, [0, 0, 0], ...turned('x', (i / d.n) * Math.PI * 2 + Math.PI / 2))
  const h = d.hub,
    f = x - h.deep + 0.001
  // crowned, so that it is not one flat grey
  turn(
    m,
    [
      [h.r, f - 0.03, 0.3, 1.5],
      [h.r, f, 0.95, 0.75],
      [0.03, f, 0.7, 0.05],
    ],
    12,
    h.paint,
  )
  middle(m, h, f, d.n)
}
/** Depth of a pressed face at a radius. */
const pressed = (face: Ring[], r: number) => {
  const i = Math.max(
      1,
      face.findIndex((q, i) => i && q[0] <= r && face[i - 1][0] > r),
    ),
    [p, q] = [face[i - 1], face[i]]
  return mix(p[1], q[1], (p[0] - r) / (p[0] - q[0]))
}
/** The holes, as dark patches with 8 corners, or with 3 or 4 that cover as much. `u`: scale of the rim, `at`: how far out they lie. */
function holes(m: Mesh, { holes: { n, r, high, wide, square } }: Pressed, u: number, sides: number, at: (r: number) => number) {
  const big = square ? 1.69 : sides < 8 ? 1.55 : 1,
    most = square ? 1 : big
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.2,
      [c, s] = [Math.cos(a), Math.sin(a)]
    m.face(
      Array.from({ length: sides }, (_, k): V3 => {
        const b = ((k + (square ? 0.5 : 0)) / sides) * Math.PI * 2,
          q = r + Math.max(-most, Math.min(most, Math.cos(b) * big)) * high,
          // windows get wider towards the edge
          t = Math.max(-most, Math.min(most, Math.sin(b) * big)) * wide * (square ? (q / r) ** 2 : 1)
        return [at(q), (q * c - t * s) * u, (q * s + t * c) * u]
      }),
      DARK,
    )
  }
}
/** A closed face with holes in it. */
function plate(m: Mesh, d: Pressed, e: number, x: number) {
  const u = e / rimOf(16)
  turn(
    m,
    d.face.map(([r, deep, ...q]): Ring => [r * u, x - deep, ...q]),
    20,
    d.paint,
  )
  holes(m, d, u, 8, q => x - pressed(d.face, q) + 0.0015)
  middle(m, d.hub, x - d.hub.deep, 5)
}

/** Brake of one wheel. The disc turns with the wheel. The caliper stands still, towards the rear at the front axle and towards the front at
 *  the rear axle. Both in the frame of a wheel on the car's left; mirror the caliper in x for the right. */
export function brake(R: number, detail: Detail, front: boolean): { disc: Mesh; caliper: Mesh } {
  const disc = new Mesh(),
    caliper = new Mesh(),
    r = (front ? 0.146 : 0.134) * (R / 0.32)
  disc.solid = caliper.solid = false
  if (detail < 3) return { disc, caliper }
  turn(
    disc,
    [
      [r, 0.012, 1, 0.5],
      [r * 0.6, 0.012, 0.55, -0.2],
    ],
    22,
    { mat: 'lacquer', tint: '#3e4143' },
  )
  const n = 4,
    row = (i: number): V3[] => {
      const t = (Math.min(n, Math.max(0, i)) / n) * 2 - 1,
        a = (front ? 0.3 : Math.PI - 0.3) + t * (front ? 0.62 : 0.52),
        slim = 1 - 0.18 * t ** 4,
        closed = i < 0 || i > n
      return (
        [
          [r + 0.013, 0.006],
          [r + 0.013 * slim, 0.03 * slim],
          [r - 0.006, 0.041 * slim],
          [r * 0.72, 0.04 * slim],
          [r * 0.66, 0.014],
        ] as const
      ).map(([q, d]) => [closed ? 0.006 : d, q * Math.cos(a), q * Math.sin(a)])
    }
  loft(
    caliper,
    Array.from({ length: n + 3 }, (_, i) => row(i - 1)),
    CAST,
    { out: [1, 0, 0] },
  )
  return { disc, caliper }
}

/** Where a spoke is and how wide, anywhere between hub and edge. */
function along(b: Bar, t: number): [side: number, half: number, deep: number] {
  const i = Math.max(
      1,
      b.findIndex(q => q[0] >= t),
    ),
    [p, q] = [b[i - 1], b[i]],
    k = (t - p[0]) / (q[0] - p[0])
  return [mix(p[1], q[1], k), mix(p[2], q[2], k), mix(p[3], q[3], k)]
}

/** The tyre from close by, up to the rim's edge `e`. */
function tyre(m: Mesh, R: number, e: number, w: number) {
  const n = 36,
    s = R - e
  turn(
    m,
    [
      [e, 0.02 - w, 0.5],
      [R - 0.003, 0.02 - w, 0.8],
    ],
    n / 2,
    RUBBER,
  )
  // Tread, shoulder and side with a moulded ring where it is widest. Beside the rim a rib that keeps kerbs off it, and the dark of the bead.
  turn(
    m,
    [
      [R, 0.02 - w, 0.8, 1.55],
      [R, w - 0.031, 0.95, 1.4],
      [R, w - 0.031, 1, 1.05],
      [R - 0.0135, w - 0.0085, 1, 0.45],
      [e + 0.55 * s, w, 1, 0.12],
      [e + 0.55 * s, w, 1, -0.08],
      [e + 0.0265, w - 0.0022, 0.9, -0.2],
      [e + 0.0265, w - 0.0022, 1, 0.45],
      [e + 0.0145, w - 0.0065, 0.7, -0.6],
      [e - 0.002, w - 0.017, 0.3, -0.9],
    ],
    n,
    RUBBER,
  )
  for (const d of [-0.028, 0.022])
    turn(
      m,
      [
        [R + 0.0008, d - 0.0045],
        [R + 0.0008, d + 0.0045],
      ],
      n,
      GROOVE,
    )
  m.paint(GROOVE)
  // cuts between the blocks of the shoulder, two on every flat piece of it
  const f = Math.cos(Math.PI / n) / Math.cos(Math.PI / n / 2)
  for (let i = 0; i < n * 2; i++) {
    const a = ((i + 0.5) / n) * Math.PI,
      p = (k: number, t: number): V3 => {
        const r = (R - 0.0135 * k) * f + 0.0007
        return [w - 0.031 + 0.0225 * k + 0.0005, r * Math.cos(a) - t * Math.sin(a), r * Math.sin(a) + t * Math.cos(a)]
      }
    m.face([p(0.02, -0.0032), p(0.02, 0.0032), p(0.9, 0)])
  }
}
/** Tyre, both wheel designs of the kind and the brake disc. `R`: radius of the tyre. */
export function wheel(R: number, detail: Detail, kind: CarKind, front = true): Mesh {
  const m = new Mesh(),
    { half: w, inches } = TYRES[kind],
    /** Edges of the two rims. The larger one lies farther out, because there the side of the tyre is higher. */
    designs = FITTED[kind].map((name, i) => ({ d: RIMS[name] as Rim, e: rimOf(inches[i]), x: w - (i ? 0.0065 : 0.0115) })),
    [e, far] = designs.map(q => q.e)
  m.solid = false
  const own = (i: number, f: (o: Mesh) => void) => {
    const o = new Mesh()
    o.solid = false
    o.wear = ONLY.rim[i]
    f(o)
    place(m, o)
  }
  if (detail === 3) {
    tyre(m, R, e, w)
    turn(
      m,
      [
        [far - 0.02, -0.032, 0.4],
        [ROOT, -0.034, 0.2],
      ],
      12,
      DARK,
    )
    place(m, brake(R, 3, front).disc)
    designs.forEach(({ d, e, x }, i) =>
      own(i, o => {
        // one strip, lit like a rounded lip
        turn(
          o,
          [
            [e + 0.001, x - 0.003, 0.85, 0.75],
            [e - LIP - 0.0005, x - 0.0025, 0.95, -0.6],
          ],
          48,
          d.edge,
        )
        // inside of the barrel, seen between the spokes; its corners hide behind the edge
        turn(
          o,
          [
            [(e - LIP) / Math.cos(Math.PI / 16), x - 0.004, 0.8],
            [e - 0.03, -0.03, 0.3],
          ],
          16,
          d.barrel,
        )
        if ('face' in d) plate(o, d, e, x)
        else spokes(o, d, e, x)
        if (!d.hub.nuts) return
        const a = Math.PI / 2 + Math.PI / ('n' in d ? d.n : 10),
          stem = (r: number, q: number) =>
            [0, 1, 2, 3].map((k): V3 => {
              const [b, c] = [Math.cos((k * Math.PI) / 2) * 0.0052, Math.sin((k * Math.PI) / 2) * 0.0052]
              return [
                q + b * 0.8,
                r * Math.cos(a) - c * Math.sin(a) + b * 0.6 * Math.cos(a),
                r * Math.sin(a) + c * Math.cos(a) + b * 0.6 * Math.sin(a),
              ]
            })
        // valve
        loft(o, [stem(e - 0.014, x - 0.03), stem(e - 0.034, x - 0.017)], DARK, { ring: true })
      }),
    )
    return m
  }
  if (detail === 2) {
    const n = 16
    turn(
      m,
      [
        [e, 0.02 - w, 0.5, 1.5],
        [R, 0.028 - w, 0.8, 1.55],
        [R, w - 0.028, 0.95, 1.25],
        [R - 0.0135, w - 0.0065, 1, 0.45],
        [e + 0.022, w - 0.002, 1, -0.1],
        [e - 0.003, w - 0.016, 0.5, -0.8],
      ],
      n,
      RUBBER,
    )
    turn(
      m,
      [
        [far - 0.008, w - 0.021, 0.5],
        [0.146, -0.03, 0.4],
      ],
      n / 2,
      DARK,
    )
    patch(m, 0, 0, -0.03, 0.146, 8, { ...STEEL, k: 0.5 })
    designs.forEach(({ d, e, x }, i) =>
      own(i, o => {
        const u = e / rimOf(16)
        if ('face' in d) {
          const rows = d.few.map(i => d.face[i]),
            [r, deep] = rows[1],
            capped = d.hub.cap !== d.hub.paint
          turn(o, [[e + 0.001, x - 0.0005, 0.95], ...rows.map(([r, deep, k]): Ring => [r * u, x - deep, (k ?? 1) * d.mid[1]])], n, d.paint)
          patch(o, 0, 0, x - deep, r * u, 8, { ...d.paint, k: d.mid[1] * (capped ? 0.7 : 1) }, capped ? -0.5 : 0)
          if (capped) patch(o, 0, 0, x - deep + 0.003, 0.036, 6, d.hub.cap)
          holes(o, d, u, d.holes.square ? 4 : 3, q => x - pressed(rows, q) + 0.004)
          return
        }
        turn(
          o,
          [
            [e + 0.001, x - 0.0005, 1, 0.6],
            [e - 0.0135, x - 0.0005, 0.95, -0.5],
          ],
          n,
          d.edge,
        )
        const part = new Mesh(),
          quad = (b: Bar, wide: number, lift: number, lean: number, p: Paint) =>
            loft(
              part,
              ends(b).map(([side, half, deep, r]) =>
                [-1, 1].map((k): V3 => {
                  const z = (side + k * half * wide) * u
                  return [x - deep + lift, Math.sqrt(Math.max(1e-6, r * r - z * z)), z]
                }),
              ),
              p,
              {
                out: [1, 0, 0],
                shade: (_, r) => (r || !d.hub.nuts ? 1 : 0.76),
                normal: (_, c) => {
                  const a = (c ? lean : -lean) + (d.mid[2] ?? 0)
                  return [Math.cos(a), -climb(b), Math.sin(a)]
                },
              },
            ),
          /** Both ends of a spoke: aside, half its width before it flares into the edge, how deep, and how far from the axle. */
          ends = (b: Bar) =>
            [b[0][0], b[b.length - 1][0]].map(t => {
              const [, half, deep] = along(b, Math.min(t, 0.9))
              return [along(b, Math.min(t, 0.95))[0], half, deep, mix(ROOT, e - LIP, t)]
            }),
          /** It rises towards the edge, so its face looks to the axle: the lower ones mirror the sky, the upper ones the street. */
          climb = (b: Bar) => {
            const [p, q] = ends(b)
            return (p[2] - q[2]) / (q[3] - p[3])
          }
        part.solid = false
        const lines = d.across(0.03)
        for (const b of d.bars) {
          quad(b, 1, 0, d.mid[0], { ...lines[2][5], k: d.mid[1] })
          // the hollow of some, and the channel of others
          if (lines.length === 12) quad(b, 0.62, 0.002, 0.2, lines[6][5])
          if (lines.length === 8) quad(b, 0.4, 0.002, -0.5, { ...lines[3][5], k: 0.8 })
        }
        for (let k = 0; k < d.n; k++) place(o, part, [0, 0, 0], ...turned('x', (k / d.n) * Math.PI * 2 + Math.PI / 2))
        patch(o, 0, 0, x - d.hub.deep + 0.004, d.hub.r * 0.85, 8, { ...d.hub.paint, k: d.hub.nuts ? 0.85 : 1.05 }, 0.35)
        if (d.hub.cap !== d.hub.paint) patch(o, 0, 0, x - d.hub.deep + 0.006, 0.031, 6, d.hub.cap)
      }),
    )
    return m
  }
  const n = detail ? 12 : 8,
    /** Corners of a disc as large as one with this radius, but round. */ around = (r: number) =>
      r * Math.sqrt((2 * Math.PI) / n / Math.sin((2 * Math.PI) / n))
  turn(
    m,
    [
      [around(R), 0.02 - w, 0.9],
      [around(R), w - 0.02],
      [around(e), w - 0.006, 1.1],
    ],
    n,
    RUBBER,
    0.9,
  )
  designs.forEach(({ d, e }, i) =>
    own(i, o => {
      const edge = around(e),
        u = e / rimOf(16)
      if (!detail || !d.star || 'face' in d) return patch(o, 0, 0, w - 0.012, edge, n, d.far)
      // Spokes, gaps and hub share one shallow cone: from afar the depth buffer could not keep layers apart.
      const hub = 0.055,
        at = (r: number, q: number): V3 => {
          const a = (q / d.n) * Math.PI * 2 + Math.PI / 2
          return [w - 0.034 + (0.016 * r) / edge, r * Math.cos(a), r * Math.sin(a)]
        },
        // how far the spokes reach to both sides near the edge, as shares of the pattern
        [lo, hi] = [-1, 1].map(k => {
          const far = Math.max(
            ...d.bars.map(b => {
              const [side, half] = along(b, 0.9)
              return k * side + half
            }),
          )
          return (((k * far * u) / (0.9 * e)) * d.n) / Math.PI / 2
        }),
        // between two spokes the edge is straight, so its ends have to lie farther out, under the tyre
        out = edge / Math.cos(((1 - hi + lo) / d.n) * Math.PI),
        [spoke, gap] = d.star
      for (let k = 0; k < d.n; k++) {
        o.face([at(hub, k - 0.5), at(out, k + lo), at(out, k + hi), at(hub, k + 0.5)], spoke)
        o.face([at(hub, k + 0.5), at(out, k + hi), at(out, k + 1 + lo)], gap)
      }
      o.face(
        Array.from({ length: d.n }, (_, k) => at(hub, k + 0.5)),
        spoke,
      )
    }),
  )
  return m
}
