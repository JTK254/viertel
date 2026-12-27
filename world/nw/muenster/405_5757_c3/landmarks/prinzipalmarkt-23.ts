// Prinzipalmarkt 23: a white plastered front of the 1920s. Yellow bands of three rolls run up from the cornice and close
// into three round arches, the middle one a storey higher; the same band edges the stepped gable with its split top.
import { mould } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, tube } from '../../../../../kit/shapes.ts'
import { shop } from './markt-laden.ts'
import {
  type Arch,
  back,
  body,
  circle,
  course,
  F,
  front,
  houseNo,
  lampOf,
  lineOf,
  name,
  PALE,
  reveal,
  row,
  site,
  solid,
  spotOf,
  type Win,
  windowOf,
} from './markt-parts.ts'

const L = 8.31,
  M = 4.295, // axis of the gable and of the middle bay
  T = 0.36, // the gable wall behind its face
  t = 0.6, // the wall over the arcade
  D = 3.6, // from the front to the shop
  TOP = 3.23, // ceiling of the passage, hardly higher than the arches
  DEEP = 0.33, // the windows sit this far back
  WALL = { mat: 'plaster', tint: '#cfcbc2' } satisfies Paint,
  BAND = { mat: 'plaster', tint: '#cdb999' } satisfies Paint,
  STONE: Paint = { mat: 'stone', tint: '#b9a384' }, // columns and the pier on the left
  OLD: Paint = { mat: 'stone', tint: '#a68b69' }, // the half column on the right, older and browner than the others
  LEDGE: Paint = { mat: 'stone', tint: '#b3a58a' },
  COVER: Paint = { mat: 'metal', tint: '#3b3937' },
  ZINC: Paint = { mat: 'metal', tint: '#7f878a' },
  GOLD: Paint = { mat: 'metal', tint: '#c29a45' },
  TILE: Paint = { mat: 'roof-tile', tint: '#85503c' }

// ---- the arcade: outer edge of the ring round every arch, and the height at which its upright foot stands on the column
const ARCHES: Arch[] = [
    { u0: 0.441, u1: 2.684, spring: 2.198 },
    { u0: 3.085, u1: 5.41, spring: 2.156 },
    { u0: 5.825, u1: 8.12, spring: 2.172 },
  ],
  FEET = [1.614, 1.925, 1.925, 1.9],
  RING = 0.12,
  NEAR = 7.8, // the thick wall across the passage begins here, half of it belongs to the neighbour
  CROSS = 1.47 // and its arch at this height
// ---- the bands above: middle, height of the centre, outer radius
const BOWS: [u: number, v: number, r: number][] = [
    [1.7625, 12.2, 1.262],
    [4.2915, 15.71, 1.242],
    [6.7875, 12.21, 1.2575],
  ],
  FOOT = 4.15, // the bands stand on the cornice
  /** Three rolls, each a little prouder than the one further in: [out of the wall, from the outer edge]. */
  ROLLS: V2[] = [
    // dirt settles in the steps between them, see GROOVES
    [0, -0.24],
    [0.022, -0.231],
    [0.026, -0.205],
    [0.041, -0.193],
    [0.036, -0.15],
    [0.054, -0.138],
    [0.056, -0.095],
    [0.047, -0.077],
    [0.064, -0.065],
    [0.067, -0.02],
    [0.05, -0.002],
  ],
  GROOVES = [0, 2, 4, 7],
  /** Outer edge of the stepped gable from left to right. */
  STEPS: V2[] = [
    [0.262, 15.3],
    [1.315, 15.3],
    [1.315, 17.3],
    [2.325, 17.3],
    [2.325, 19.26],
    [3.335, 19.26],
    [3.335, 21.2],
    [4.205, 21.2],
    [4.205, 20.25],
    [4.385, 20.25],
    [4.385, 21.2],
    [5.275, 21.2],
    [5.275, 19.26],
    [6.275, 19.26],
    [6.275, 17.3],
    [7.275, 17.3],
    [7.275, 15.3],
    [L - 0.01, 15.3],
  ],
  /** The low shoulder on the left, rounded towards the neighbour. */
  SHOULDER: V2[] = [
    [0.262, 14.22],
    [0.19, 14.21],
    [0.1, 14.15],
    [0.03, 14.05],
    [0, 13.94],
  ]
// ---- windows: middle axes of the six columns, below and in the round-topped rows
const LOW = [1.306, 2.247, 3.816, 4.746, 6.316, 7.246],
  HIGH = [1.355, 2.217, 3.852, 4.708, 6.352, 7.208],
  /** Coved sill with a flat strip below it, [out of the wall, up]. */
  SILL: V2[] = [
    [0, -0.245],
    [0.012, -0.242],
    [0.012, -0.126],
    [0.02, -0.12],
    [0.028, -0.06],
    [0.052, -0.022],
    [0.054, 0],
    [0, 0.004],
  ],
  /** The strong cornice over the arcade: small fillet, wave, fillet, hollow strip, round roll. */
  CORNICE: V2[] = [
    [0, -0.285],
    [0.045, -0.28],
    [0.05, -0.258],
    [0.06, -0.245],
    [0.085, -0.21],
    [0.135, -0.178],
    [0.168, -0.168],
    [0.172, -0.148],
    [0.152, -0.138],
    [0.15, -0.1],
    [0.17, -0.082],
    [0.19, -0.064],
    [0.206, -0.04],
    [0.202, -0.018],
    [0.18, -0.002],
    [0, 0.02],
  ]

/** Two outlines with the same corners, one round the other, joined to a moulded frame. A step is [way from the inner outline (0) to the outer one (1), out of the wall]. */
function framed(m: Mesh, inner: readonly V2[], outer: readonly V2[], steps: readonly V2[], p: Paint) {
  m.paint(p)
  const at = (i: number, [s, d]: V2) => {
    const [a, b] = [inner[i % inner.length], outer[i % inner.length]]
    return F.at(a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, d)
  }
  for (let k = 0; k + 1 < steps.length; k++)
    for (let i = 0; i < inner.length; i++) m.face([at(i, steps[k]), at(i, steps[k + 1]), at(i + 1, steps[k + 1]), at(i + 1, steps[k])])
}
/** One of the yellow bands along a line. Every step from roll to roll is a dark line, even in full sun. */
function rolls(m: Mesh, line: readonly V2[]) {
  let from = 0
  const run = (to: number, p: Paint) => {
    if (to > from) mould(m, F, line, ROLLS.slice(from, to + 1), p)
    from = to
  }
  for (const g of GROOVES) {
    run(g, BAND)
    run(g + 1, { ...BAND, k: 0.85 })
  }
  run(ROLLS.length - 1, BAND)
}
const square = (u0: number, v0: number, u1: number, v1: number): V2[] => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
]
/** A square whose four corners are cut out: half widths and heights of the narrow and the wide part, round the axis. */
const crossed = (n: number, w: number, v0: number, h0: number, h1: number, v1: number): V2[] => [
  [-n, v0],
  [n, v0],
  [n, h0],
  [w, h0],
  [w, h1],
  [n, h1],
  [n, v1],
  [-n, v1],
  [-n, h1],
  [-w, h1],
  [-w, h0],
  [-n, h0],
]

/** Star with eight rays in a frame of wavy rolls. Origin in its middle. */
function starOf(): Part {
  const out = new Part(),
    m = out.m.paint(WALL),
    n = 6,
    turn = (q: V2, s: number): V2 => (s ? turn([-q[1], q[0]], s - 1) : q),
    // one side of the frame, lying below the star: its outer edge, its back and its inner edge
    side = (i: number, k: number): [V2, number] => {
      const x = (i / n) * 2 - 1,
        bow = 1 - x * x,
        jag = Math.abs(x) < 0.7 ? (i % 2 ? 0.011 : -0.011) : 0
      if (k === 0) return [[x * 0.276, -0.276 + 0.022 * bow + jag], 0]
      if (k === 1) return [[x * 0.236, -0.236 + 0.014 * bow], 0.022 + 0.026 * Math.min(1, bow * 2)]
      return [[x * 0.192, -0.186 + jag], 0.004]
    }
  for (let s = 0; s < 4; s++)
    for (let i = 0; i < n; i++)
      for (const k of [0, 1])
        m.face([side(i, k), side(i + 1, k), side(i + 1, k + 1), side(i, k + 1)].map(([q, d]) => F.at(...turn(q, s), d)))
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      at = (r: number, w: number, d: number) => F.at(Math.cos(a) * r - Math.sin(a) * w, Math.sin(a) * r + Math.cos(a) * w, d),
      tip = at(i % 2 ? 0.1 : 0.126, 0, 0.003),
      ridge = at(0.034, 0, 0.022)
    m.face([at(0.034, -0.016, 0), tip, ridge])
    m.face([ridge, tip, at(0.034, 0.016, 0)])
  }
  const [a, b] = [circle(0.02, 8), circle(0.038, 8)]
  a.forEach((q, i) => {
    const j = (i + 1) % 8
    m.face([F.at(...q, 0.03), F.at(...b[i], 0.03), F.at(...b[j], 0.03), F.at(...a[j], 0.03)])
    m.face([F.at(...b[i], 0.03), F.at(...b[i], 0), F.at(...b[j], 0), F.at(...b[j], 0.03)])
  })
  return out
}
/** Three tiers of leaves that hang into a point, and the stone on them. In truth two figures stand there; their maker is not known, so a plain stone of the same size stands in for each. */
function bracketOf(): Part {
  const out = new Part()
  lathe(
    out.m,
    [0, 0, 0],
    [
      [0.012, 0],
      [0.022, 0.1],
      [0.06, 0.2],
      [0.042, 0.206],
      [0.058, 0.3],
      [0.112, 0.39],
      [0.08, 0.396],
      [0.1, 0.48],
      [0.165, 0.575],
      [0.001, 0.58],
    ],
    5,
    WALL,
    Math.PI,
    Math.PI * 2,
  )
  // a block with bevelled edges, as a mason hands it to the sculptor
  const plan: V2[] = [
      [-0.14, 0],
      [-0.14, -0.13],
      [-0.1, -0.17],
      [0.1, -0.17],
      [0.14, -0.13],
      [0.14, 0],
    ],
    at = (i: number, k: number, z: number): V3 => [plan[i][0] * k, plan[i][1] * k, z]
  for (let i = 0; i < 5; i++)
    for (const [a, b, c, d] of [
      [0.9, 0.578, 1, 0.66],
      [1, 0.66, 1, 1.78],
      [1, 1.78, 0.8, 1.83],
    ])
      out.m.face([at(i, a, b), at(i + 1, a, b), at(i + 1, c, d), at(i, c, d)])
  out.m.face(plan.map((_, i) => at(i, 0.8, 1.83)))
  return out
}
/** Slab built of rectangles one above the other, [half width, half depth, height]. `side` cuts it at the party wall. */
function slab(m: Mesh, u: number, list: readonly V3[], side: number, p: Paint) {
  m.paint(p)
  const at = ([w, d, z]: V3): V3[] => {
      const [a, b] = [side < 0 ? u : u - w, side > 0 ? u : u + w]
      return [
        [a, t / 2 - d, z],
        [b, t / 2 - d, z],
        [b, t / 2 + d, z],
        [a, t / 2 + d, z],
      ]
    },
    r = list.map(at)
  m.face([...r[0]].reverse())
  m.face(r[r.length - 1])
  for (let k = 0; k + 1 < r.length; k++)
    for (let i = 0; i < 4; i++) {
      if ((side < 0 && i === 3) || (side > 0 && i === 1)) continue
      const j = (i + 1) % 4
      m.face([r[k][i], r[k][j], r[k + 1][j], r[k + 1][i]])
    }
}
/** Round column of drums with a collar, a ring under the slab and, if it has one, a worn cushion for a foot. */
function column(
  out: Part,
  u: number,
  o: { r: number; top: number; cushion: boolean; side: number; p: Paint; /** Half width of the slab. */ w: number },
  fine: boolean,
) {
  const { r, top, side, p, w } = o,
    h = top - 0.118,
    from = side > 0 ? Math.PI / 2 : 0
  box(out.hit, [side ? u - r / 2 : u, t / 2, -0.25], side ? r : 2 * r, t, top + 0.25, 0, 'plain')
  if (!fine) return box(out.m, [side ? u - r / 2 : u, t / 2, -0.25], side ? r : 2 * r, t, top + 0.25, 0, p)
  const joint = (z: number): V2[] => [
      [r, z - 0.007],
      [r - 0.01, z],
      [r, z + 0.007],
    ],
    foot: V2[] = o.cushion
      ? [
          [r + 0.082, -0.25],
          [r + 0.096, 0.09],
          [r + 0.08, 0.2],
          [r + 0.03, 0.278],
          [r + 0.032, 0.31],
          [r, 0.36],
        ]
      : [
          [r + 0.012, -0.25],
          [r + 0.012, 0.05],
          [r, 0.07],
        ]
  lathe(
    out.m,
    [u, t / 2, 0],
    [
      ...foot,
      ...joint(0.93),
      ...joint(1.205),
      [r - 0.004, h - 0.298],
      [r + 0.016, h - 0.28],
      [r + 0.016, h - 0.256],
      [r - 0.008, h - 0.242],
      [r - 0.008, h - 0.082],
      [r + 0.034, h - 0.044],
      [r + 0.03, h - 0.012],
      [r + 0.01, h],
    ],
    side ? 8 : 16,
    p,
    from,
    side ? from + Math.PI : Math.PI * 2,
  )
  slab(
    out.m,
    u,
    [
      [w - 0.042, 0.378, h],
      [w - 0.042, 0.378, h + 0.05],
      [w - 0.02, 0.4, h + 0.058],
      [w, 0.42, h + 0.07],
      [w, 0.42, h + 0.088],
      [w - 0.012, 0.408, h + 0.096],
      [w, 0.42, h + 0.1],
      [w, 0.42, top],
    ],
    side,
    p,
  )
}
/** The neighbour on the right stands a little turned: how far the passage reaches at a certain depth. */
const end = (y: number) => L - 0.065 * y
/** The passage behind the arches. On the right it ends in a round arch that is as wide as the passage and half a metre deep; the left end is not on any photo. */
function walk(out: Part, arches: Arch[], fine: boolean) {
  const m = out.m,
    lid = (e: number, y1 = D): V3[] => [
      [0, 0.05, TOP + e],
      [0, y1, TOP + e],
      [end(y1), y1, TOP + e],
      [end(0.05), 0.05, TOP + e],
    ]
  m.face(lid(0), PALE)
  out.hit.face(lid(0))
  // inner side of the front wall, a trace smaller than the openings so that no light gets through the joint
  const feet = arches.flatMap((a, i): V2[] => [
    [a.u0 + 0.004, FEET[i]],
    ...lineOf({ ...a, u0: a.u0 + 0.004, u1: a.u1 - 0.004 }, fine ? 18 : 6),
    [a.u1 - 0.004, FEET[i + 1]],
  ])
  if (fine)
    m.face([[0, FEET[0]] as V2, ...feet, [L, FEET[3]] as V2, [L, TOP] as V2, [0, TOP] as V2].map(q => F.at(q[0], q[1], -t)).reverse())
  if (!fine) {
    new Face([0.3, 0, 0], [1, 0, 0]).panel(m, t, -0.25, D, TOP, 0)
    return new Face([NEAR, D, 0], [-1, 0, 0]).panel(m, 0, -0.25, D - t, TOP, 0)
  }
  // skins above the ceiling throw the shadow that keeps the sun from shining through its edge
  for (const e of [0.12, 0.32]) m.face(lid(e, D + 0.4))
  // right end: at the shops the arch springs from low down, at the front it stands on the slab of the column. The wall over it lies partly behind the opening of the last arch, so a strip of it looks at the street
  const last = arches[2],
    r = (D - t) / 2,
    from = Math.asin((FEET[3] - CROSS) / r),
    wide = Array.from({ length: 17 }, (_, i): V2 => {
      const a = Math.PI + ((from - Math.PI) * i) / 16
      return [r + r * Math.cos(a), CROSS + r * Math.sin(a)]
    }),
    near = ([u, v]: V2): V3 => [NEAR, D - u, v],
    far = ([u, v]: V2): V3 => [end(D - u), D - u, v],
    rest = (v: number): V2[] => [
      [D - t, FEET[3]],
      [D - t, v],
      [0, v],
    ]
  m.face([...wide, ...rest(TOP)].map(near))
  // the neighbour's passage is higher, so this side goes on above the ceiling
  m.face([...wide, ...rest(4.75)].reverse().map(far))
  for (let i = 0; i + 1 < wide.length; i++) m.face([near(wide[i]), far(wide[i]), far(wide[i + 1]), near(wide[i + 1])])
  // the corner of his house reaches into the opening beside the shops: a block of wall covers it, so that only a line is left of the arch there
  const deep = 0.8,
    nib = [0, 0.03, 0.12, 0.3, 0.52, deep].map((u): V2 => [u, CROSS + Math.sqrt(r * r - (r - u) ** 2)]),
    blind: V2[] = [[0, -0.25], [deep, -0.25], ...nib.reverse()],
    sunk = ([u, v]: V2): V3 => [NEAR + 0.04, D - u, v]
  m.face(blind.map(sunk))
  m.face([...blind].reverse().map(far))
  m.face([sunk([deep, -0.25]), far([deep, -0.25]), far(nib[0]), sunk(nib[0])])
  box(out.hit, [(NEAR + L) / 2, D - deep / 2, -0.25], L - NEAR, deep, TOP, 0, 'plain')
  const mid = (last.u0 + last.u1) / 2,
    w = (last.u1 - last.u0) / 2,
    up = Math.acos((NEAR - mid) / w),
    rim = [0, 1, 2, 3, 4].map((i): V2 => [mid + w * Math.cos((up * i) / 4), last.spring + w * Math.sin((up * i) / 4)])
  m.face([[NEAR, FEET[3]] as V2, [last.u1, FEET[3]] as V2, ...rim].map(q => F.at(q[0], q[1], -t)))
  // left end: the opening fits the one the neighbour has, and closes what lies beyond its shops
  const gate: V2[] = [[0.68, -0.25], ...lineOf({ u0: 0.68, u1: 2.36, spring: 1.7 }, 12), [2.36, -0.25]],
    side = new Face([0.3, 0, 0], [1, 0, 0]),
    back = new Face([0, D, 0], [-1, 0, 0]),
    ring: V2[] = [[t, -0.25], ...gate, [D, -0.25], [D, TOP], [t, TOP]]
  m.face(ring.map(q => side.at(...q)))
  m.face([...ring].reverse().map(q => back.at(D - q[0], q[1])))
  for (let i = 0; i + 1 < gate.length; i++)
    m.face([side.at(...gate[i]), side.at(...gate[i], -0.3), side.at(...gate[i + 1], -0.3), side.at(...gate[i + 1])])
  box(out.hit, [0.15, (2.36 + D) / 2, -0.25], 0.3, D - 2.36, TOP, 0, 'plain')
  // small lamps under the ceiling
  const lamp = new Part()
  lathe(
    lamp.m,
    [0, 0, -0.2],
    [
      [0.001, 0],
      [0.07, 0.012],
      [0.085, 0.12],
    ],
    7,
    { mat: 'glow', tint: '#f4e3bd', k: 0.9 },
  )
  lathe(
    lamp.m,
    [0, 0, -0.09],
    [
      [0.085, 0],
      [0.11, 0.004],
      [0.11, 0.024],
      [0.03, 0.05],
      [0.03, 0.09],
    ],
    7,
    { mat: 'metal', tint: '#6b5736' },
  )
  for (const x of [1.56, 4.25, 6.6]) out.put(lamp, [x, 2.1, TOP])
}
/** Gilded anchor of wrought iron: bars that end in curls, a hand's breadth before the wall. */
function curls(m: Mesh, lines: readonly (readonly V2[])[]) {
  for (const l of lines)
    tube(
      m,
      l.map(q => F.at(q[0], q[1], 0.055)),
      0.014,
      4,
      GOLD,
    )
}

export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    inner = ARCHES.map(a => ({ ...a, u0: a.u0 + RING, u1: a.u1 - RING }))
  // ---- ground floor
  walk(out, inner, fine)
  shop(
    out,
    {
      L: end(D),
      D,
      top: TOP,
      wall: { mat: 'plaster', tint: '#c9c6bd' },
      goods: 'mode',
      seed: 23,
      frame: '#3c3d3e',
      bays: [
        { u0: 0.5, u1: 2.86, kind: 'glass', v0: 0.16, v1: 2.56 },
        { u0: 3.1, u1: 5.05, kind: 'door', v1: 2.56 },
        { u0: 5.27, u1: 7.48, kind: 'glass', v0: 0.16, v1: 2.56 },
      ],
      name: { text: 'Samt & Seide', fg: '#e4dfd2', bg: { mat: 'lacquer', tint: '#1f1f20' }, w: 2.04, h: 0.36, u: 4.48, v: 2.72 },
    },
    fine,
  )
  // a grey rail runs over all the shop windows
  if (fine) F.block(m, 0.3, 2.56, NEAR, 2.68, -D, 0.05 - D, { mat: 'paint', tint: '#a5a39d' })
  const between = (i: number) => (ARCHES[i].u1 + ARCHES[i + 1].u0) / 2
  for (const i of [0, 1]) column(out, between(i) + 0.005, { r: 0.32, top: 1.925, cushion: true, side: 0, p: STONE, w: 0.423 }, fine)
  // the slab of the last one is long, as the arch across the passage stands on it too
  column(out, L, { r: 0.375, top: FEET[3], cushion: false, side: 1, p: OLD, w: 0.92 }, fine)
  // at the left party wall a square pier with a stepped head, lower than the others
  box(out.hit, [0.28, t / 2, -0.25], 0.56, t + 0.06, 1.86, 0, 'plain')
  if (!fine) box(m, [0.28, t / 2, -0.25], 0.56, t + 0.06, 1.86, 0, STONE)
  else {
    slab(
      m,
      0,
      [
        [0.56, 0.33, -0.25],
        [0.56, 0.33, 1.318],
        [0.575, 0.345, 1.326],
        [0.575, 0.345, 1.342],
        [0.59, 0.36, 1.352],
        [0.592, 0.362, 1.44],
        [0.604, 0.374, 1.448],
        [0.604, 0.374, 1.462],
        [0.63, 0.4, 1.474],
        [0.644, 0.414, 1.5],
        [0.638, 0.408, 1.532],
        [0.618, 0.388, 1.545],
        [0.634, 0.404, 1.552],
        [0.634, 0.404, FEET[0]],
      ],
      -1,
      STONE,
    )
    // round every arch a hollow painted yellow, then a white rim and the soffit
    ARCHES.forEach((a, i) => {
      const l: V2[] = [[a.u0, FEET[i]], ...lineOf(a, 18), [a.u1, FEET[i + 1]]]
      mould(
        m,
        F,
        l,
        [
          [-t, -RING],
          [-0.034, -RING],
          [-0.034, -0.062],
        ],
        WALL,
      )
      mould(
        m,
        F,
        l,
        [
          [-0.034, -0.062],
          [-0.043, -0.036],
          [-0.03, -0.012],
          [0, 0],
        ],
        BAND,
      )
    })
  }

  // ---- the front
  const rail = { p: WALL, sashes: 1, fw: 0.07, deep: DEEP, sillOut: null, frame: '#dedbd1' },
    wins = {
      first: windowOf({ ...rail, w: 0.757, h: 1.99, bars: [3, 6], seed: 1 }, fine),
      second: windowOf({ ...rail, w: 0.757, h: 1.564, bars: [3, 4], seed: 2 }, fine),
      over: windowOf({ ...rail, w: 0.757, h: 0.808, bars: [3, 2], seed: 3 }, fine),
      third: windowOf({ ...rail, w: 0.684, h: 1.163, bars: [3, 3], seed: 4 }, fine),
      fan: windowOf({ ...rail, w: 0.684, h: 0.462, bars: [3, 1], arch: 0.342, fw: 0.1, seed: 5 }, fine),
      top: windowOf({ ...rail, w: 0.74, h: 1.163, bars: [3, 3], seed: 6 }, fine),
      topFan: windowOf({ ...rail, w: 0.74, h: 0.37, bars: [3, 1], arch: 0.36, fw: 0.1, seed: 7 }, fine),
    },
    pair = [3.834, 4.75],
    feet: V2[] = ARCHES.flatMap((a, i): V2[] => [[a.u0, FEET[i]], ...lineOf(a, fine ? 18 : 6), [a.u1, FEET[i + 1]]]),
    top: V2[] = [[L, 15.3], ...[...STEPS].reverse(), ...SHOULDER],
    ring: V2[] = [[0, FEET[0]], ...feet, [L, FEET[3]], ...top]
  front(
    out,
    ring,
    WALL,
    [
      ...row(wins.first, 4.2, LOW),
      ...row(wins.second, 7.368, LOW),
      ...row(wins.over, 9.102, LOW),
      ...row(wins.third, 11.007, HIGH),
      ...row(wins.top, 14.547, pair),
      ...(fine
        ? [
            ...row(blank(), 6.365, LOW),
            ...row(wins.fan, 12.325, HIGH),
            ...row(wins.topFan, 15.868, pair),
            { u: M, v: 0, win: crossWindow() },
          ]
        : [{ u: M, v: 17.39, win: windowOf({ ...rail, w: 0.72, h: 0.72, bars: [4, 3] }, false) }]),
    ],
    fine,
  )
  back(m, top.slice(1), T, WALL)
  // the shoulder shows its side above the neighbour's roof
  m.paint(WALL)
  for (const [a, b] of [...SHOULDER.slice(1).map((q, i) => [SHOULDER[i], q]), [SHOULDER[4], [0, 11] as V2]])
    m.face([F.at(...a, -T), F.at(...b, -T), F.at(...b, 0), F.at(...a, 0)])

  // ---- bands and gable
  const edge: V2[] = [[STEPS[0][0], FOOT], ...STEPS, [L - 0.01, FOOT]],
    bows = BOWS.map(([u, v, r]): V2[] => [[u - r, FOOT], ...lineOf({ u0: u - r, u1: u + r, spring: v }, fine ? 14 : 6), [u + r, FOOT]])
  if (fine) {
    rolls(m, edge)
    mould(
      m,
      F,
      edge,
      [
        [0.05, 0],
        [-T, 0],
      ],
      BAND,
    )
    for (const b of bows) {
      rolls(m, b)
      mould(m, F, b, [ROLLS[ROLLS.length - 1], [0, 0]], BAND)
    }
    // where two bands run side by side the joint between them is dark
    for (const [a, b] of [
      [BOWS[0][0] + BOWS[0][2], BOWS[1][0] - BOWS[1][2]],
      [BOWS[2][0] + BOWS[2][2], L - 0.25],
    ])
      F.panel(m, a - 0.004, FOOT, b + 0.004, BOWS[0][1], 0.006, { ...BAND, k: 0.55 })
    // thin dark sheets on every step
    for (let i = 0; i + 1 < STEPS.length; i++) {
      const [a, b] = [STEPS[i], STEPS[i + 1]]
      if (a[1] !== b[1]) continue
      const l = i > 0 && STEPS[i - 1][1] > a[1] ? 0 : 0.018,
        r = i + 2 < STEPS.length && STEPS[i + 2][1] > a[1] ? 0 : 0.018
      solid(m, a[0] - l, a[1] - 0.006, b[0] + r, a[1] + 0.016, -T - 0.03, 0.092, COVER)
    }
  } else {
    mould(
      m,
      F,
      edge,
      [
        [0.05, -0.24],
        [0.05, 0],
        [-T, 0],
      ],
      BAND,
    )
    for (const b of bows)
      mould(
        m,
        F,
        b,
        [
          [0.04, -0.24],
          [0.04, 0],
        ],
        BAND,
      )
  }
  course(out, 0.17, L + 0.12, 4.17, CORNICE, LEDGE, fine, 0.75)

  if (fine) {
    // sills; the rain washes dark streaks from them
    for (const u of LOW) course(out, u - 0.385, u + 0.385, 7.362, SILL, WALL, fine, 0.4)
    for (const u of HIGH) course(out, u - 0.352, u + 0.352, 11.002, SILL, WALL, fine, 0.4)
    course(out, 3.462, 5.124, 14.543, SILL.slice(2), WALL, fine, 0.55)
    const star = starOf(),
      stone = bracketOf()
    for (const u of HIGH) out.on(F, star, u - 0.008, 10.465)
    for (const s of [-1, 1]) out.on(F, stone, M + s * 1.98, 14.55)
    // a fine line scratched into the plaster over every pair of windows
    for (const [u, v, r] of [
      [1.787, 12.23, 0.79],
      [4.28, 12.42, 0.77],
      [6.78, 12.24, 0.79],
      [4.295, 15.75, 0.832],
    ] as const)
      mould(
        m,
        F,
        lineOf({ u0: u - r, u1: u + r, spring: v }, 16),
        [
          [0.004, -0.006],
          [0.004, 0.006],
        ],
        { ...WALL, k: 0.62 },
      )
    // framed panel under the top windows; the writing on it is left out
    const [out0, mid, in0] = [square(3.45, 13.48, 5.112, 14.268), square(3.626, 13.652, 4.938, 14.092), square(3.69, 13.712, 4.874, 14.03)]
    framed(
      m,
      mid,
      out0,
      [
        [0, 0.012],
        [0.06, 0.03],
        [0.4, 0.036],
        [0.48, 0.024],
        [0.56, 0.048],
        [0.82, 0.062],
        [0.97, 0.046],
        [1, 0],
      ],
      BAND,
    )
    framed(
      m,
      in0,
      mid,
      [
        [0, 0.002],
        [0.25, 0.02],
        [0.75, 0.024],
        [1, 0.012],
      ],
      WALL,
    )
    // the small window in the gable has its corners cut out, and so has its frame
    framed(
      m,
      crossed(0.293, 0.43, 17.39, 17.555, 17.995, 18.137).map(q => [q[0] + M, q[1]]),
      crossed(0.53, 0.635, 17.15, 17.28, 18.19, 18.31).map(q => [q[0] + M, q[1]]),
      [
        [0, 0],
        [0.02, 0.02],
        [0.44, 0.03],
        [0.5, 0.022],
        [0.58, 0.042],
        [0.78, 0.062],
        [0.95, 0.05],
        [1, 0],
      ],
      BAND,
    )
  }

  // ---- the roof: its ridge is the survey's, but the eaves lie lower than there. The slope on the left flattens out before it reaches them.
  roofs(out, fine)

  // ---- what hangs on the front
  out.on(F, lampOf(fine), 0.2, 3.35)
  const spot = spotOf(fine)
  out.on(F, spot, 2.885, 2.72)
  out.on(F, spot, 5.635, 2.745)
  if (fine) {
    curls(m, [
      [
        [0.385, 3.6],
        [0.385, 2.76],
        [0.4, 2.68],
        [0.45, 2.61],
        [0.52, 2.595],
        [0.575, 2.64],
        [0.57, 2.705],
        [0.52, 2.725],
        [0.495, 2.69],
        [0.52, 2.665],
      ],
      [
        [0.38, 2.76],
        [0.365, 2.68],
        [0.315, 2.61],
        [0.25, 2.6],
        [0.205, 2.645],
        [0.215, 2.71],
        [0.265, 2.725],
        [0.29, 2.69],
        [0.265, 2.665],
      ],
      [
        [0.36, 3.19],
        [0.88, 3.205],
        [0.94, 3.17],
        [0.955, 3.1],
        [0.925, 3.04],
        [0.87, 3.03],
        [0.83, 3.07],
        [0.85, 3.12],
      ],
      [
        [8.27, 3.68],
        [8.2, 3.685],
        [8.15, 3.64],
        [8.135, 3.55],
        [8.135, 2.86],
        [8.1, 2.78],
        [8.04, 2.745],
        [7.96, 2.76],
        [7.92, 2.82],
        [7.95, 2.87],
        [8.005, 2.86],
      ],
      [
        [8.16, 3.235],
        [7.86, 3.235],
        [7.78, 3.21],
        [7.735, 3.14],
        [7.75, 3.06],
        [7.81, 3.025],
        [7.865, 3.055],
        [7.87, 3.115],
        [7.835, 3.13],
      ],
    ])
    for (const [u, v] of [
      [0.47, 3.19],
      [8.135, 3.235],
    ])
      F.block(m, u - 0.024, v - 0.03, u + 0.024, v + 0.03, 0.02, 0.085, GOLD)
  }
  name(out, 'Samt & Seide', 4.3, 3.61, 3, 0.46, '#94743f')
  houseNo(out, '23', 2.885, 2.36, 0.02)
  return out
}

const RIDGE: [V3, V3] = [
    [4.214, T, 19.68],
    [3.37, 21.99, 19.68],
  ],
  LEFT: V2[] = [
    [-0.12, D],
    [-0.21, 6.95],
    [0.23, 16.36],
    [0.285, 19],
    [0.34, 21.82],
  ],
  RIGHT: V2[] = [
    [7.91, D],
    [7.17, 16.65],
    [7.2, 22.2],
  ],
  /** The kick: so far from the ridge the steep slope ends, seen from above. */ KICK = 3.2
/** Height of the roof over a point, left or right of the ridge. */
function heightAt(q: V2, side: -1 | 1): number {
  const [[ax, ay, az], [bx, by]] = RIDGE,
    far = Math.abs((q[0] - ax) * (by - ay) - (q[1] - ay) * (bx - ax)) / Math.hypot(bx - ax, by - ay)
  return side > 0 ? az - 1.5 * far : az - 1.56 * Math.min(far, KICK) - 0.98 * Math.max(0, far - KICK)
}
function roofs(out: Part, fine: boolean) {
  const m = out.m,
    [a, b] = RIDGE,
    along = (y: number) => a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]),
    kick = KICK * Math.hypot(1, (b[0] - a[0]) / (b[1] - a[1])),
    over = (q: V2, side: -1 | 1, up = 0): V3 => [q[0], q[1], heightAt(q, side) + up],
    knee = (y: number, up = 0): V3 => over([along(y) - kick, y], -1, up),
    top = (y: number, up = 0): V3 => [along(y), y, a[2] + up],
    low = (q: V3, z: number): V3 => [q[0], q[1], z],
    U = 0.13 // the kit lays its tiles this far above the planes it is given
  // the piece between the gable and the body of the house
  const [l0, l1, e0, e1] = [over([0, T], -1, U), over(LEFT[0], -1, U), over([L, T], 1, U), over(RIGHT[0], 1, U)]
  m.paint(TILE)
  m.face([l0, knee(T, U), knee(D, U), l1])
  m.face([knee(T, U), top(T, U), top(D, U), knee(D, U)])
  m.face([top(T, U), e0, e1, top(D, U)])
  m.face([l0, l1, low(l1, 11.4), low(l0, 11.4)], WALL)
  m.face([e1, e0, low(e0, 11.4), low(e1, 11.4)])
  if (fine) tube(m, [top(T, U + 0.015), top(D, U + 0.015)], 0.1, 6, { mat: 'roof-tile', tint: '#85503c', k: 0.88 })
  // the body behind it, built by the kit
  const A = LEFT.map(q => over(q, -1)),
    B = RIGHT.map(q => over(q, 1)),
    [n, k] = [A.length - 1, B.length - 1],
    // where the kick runs out at the wall, as the house gets narrower towards the yard
    end = A[3]
  body(
    out,
    {
      id: 'prinzipalmarkt-23',
      foot: [LEFT[0], ...RIGHT, ...LEFT.slice(1).reverse()],
      walls: [
        [low(A[0], 8), low(B[0], 8), B[0], top(D), knee(D), A[0]],
        ...B.slice(1).map((q, i) => [low(B[i], -0.5), low(q, -0.5), q, B[i]]),
        [low(B[k], -0.5), low(A[n], -0.5), A[n], b, B[k]],
        ...A.slice(1).map((q, i) => [low(q, -0.5), low(A[i], -0.5), A[i], q]),
      ],
      roofs: [
        [...B, b, top(D)],
        [knee(D), top(D), b, A[n], end],
        [A[0], knee(D), end, A[2], A[1]],
      ],
      near: [
        {
          top: 18,
          ring: [
            [8.3, 0],
            [8, 2.8],
            [18.5, 3.9],
            [19, 0.6],
            [11.4, 0],
          ],
        },
        {
          top: 17.8,
          ring: [
            [8, 2.8],
            [7.2, 16.8],
            [8.2, 16.9],
            [8.2, 16.7],
            [16.4, 17.2],
            [18.5, 3.9],
          ],
        },
        {
          top: 17.8,
          ring: [
            [-4.7, 0.3],
            [-4.7, 3.2],
            [-0.1, 3.1],
            [0, 0],
          ],
        },
        {
          top: 17.5,
          ring: [
            [-4.7, 3.2],
            [-4.4, 21.6],
            [-5.1, 27.6],
            [0.5, 28.1],
            [0.1, 24.9],
            [0.3, 21.8],
            [-0.2, 6.9],
            [-0.1, 3.1],
          ],
        },
      ],
      edit: {
        style: 'town-plaster',
        wall: { mat: 'plaster', tint: '#cbc7bd' },
        roof: TILE,
        chimneys: 0,
        skylights: 0,
        sides: { s: { rows: [] } },
      },
    },
    fine,
  )
  if (!fine) return
  // a dormer with a flat roof and a small chimney, both placed after the aerial picture; their heights are guessed
  const sheet: Paint = { mat: 'metal', tint: '#8f9395' },
    [x0, x1, y0, y1, z0, z1] = [0.96, 2.05, 10.7, 13.4, heightAt([0.96, 12], -1) + U, 17],
    south = new Face([x0, y1, 0], [-1, 0, 0]),
    look = {
      w: 2.3,
      h: 1.05,
      sill: 0,
      sashes: 3,
      transom: 0,
      bars: [1, 1] as [number, number],
      frame: '#dedbd1',
      fw: 0.07,
      deep: 0.05,
      arch: 0,
      room: 'home' as const,
    }
  south.panel(m, 0, z0, y1 - y0, z1, 0, sheet)
  out.panes.add(south, 0.2, z1 - 1.2, 2.5, z1 - 0.15, 0.012, look, 0.42)
  m.face([
    [x0, y0, z0],
    [x1, y0, z1],
    [x0, y0, z1],
  ])
  m.face([
    [x0, y1, z1],
    [x1, y1, z1],
    [x0, y1, z0],
  ])
  box(m, [(x0 + x1) / 2 - 0.04, (y0 + y1) / 2, z1 - 0.02], x1 - x0 + 0.2, y1 - y0 + 0.2, 0.1, 0, sheet, true)
  box(m, [3.57, 8.28, 19], 0.42, 0.58, 1.45, 0, { mat: 'plaster', tint: '#b4afa5' })
  box(m, [3.57, 8.28, 20.45], 0.52, 0.68, 0.07, 0, { mat: 'stone', tint: '#8c877d' }, true)
  // dark gutter over the neighbour's lower roof, and its pipe of zinc
  tube(m, [[-0.04, T + 0.04, l0[2] - 0.07], ...A.map((q): V3 => [q[0] - 0.04, q[1], q[2] + U - 0.07])], 0.06, 6, COVER)
  tube(
    m,
    [
      [-0.05, T + 0.12, l0[2] - 0.1],
      [-0.05, T + 0.12, 12],
    ],
    0.045,
    6,
    ZINC,
  )
}

/** Sunk panel between the storeys. Its relief is left out, as its maker is not known; a smooth field stands in for it. */
function blank(): Win {
  const part = new Part(),
    [w, h, d] = [0.757 / 2, 0.75, 0.022],
    ring = square(-w, 0, w, h)
  reveal(part.m, ring, d, WALL)
  F.panel(part.m, -w, 0, w, h, -d, WALL)
  F.block(part.m, -w + 0.07, 0.07, w - 0.07, h - 0.07, -d, 0.002, WALL)
  return { part, ring }
}
/** The small gable window with its cut corners. Its origin is the axis at pavement height. */
function crossWindow(): Win {
  const part = new Part(),
    m = part.m,
    ring = crossed(0.293, 0.43, 17.39, 17.555, 17.995, 18.137),
    inset = crossed(0.233, 0.37, 17.45, 17.615, 17.935, 18.077),
    look = {
      w: 0.86,
      h: 0.747,
      sill: 0,
      sashes: 1,
      transom: 0,
      bars: [5, 3] as [number, number],
      frame: '#dedbd1',
      fw: 0.06,
      deep: DEEP,
      arch: 0,
      room: 'home' as const,
    }
  reveal(m, ring, DEEP, WALL)
  part.panes.add(F, -0.43, 17.39, 0.43, 18.137, -DEEP, look, 0.31)
  // the frame follows the cut corners
  m.paint({ mat: 'paint', tint: '#dedbd1' })
  ring.forEach((q, i) => {
    const j = (i + 1) % ring.length
    m.face([F.at(...inset[i], -DEEP + 0.02), F.at(...q, -DEEP + 0.02), F.at(...ring[j], -DEEP + 0.02), F.at(...inset[j], -DEEP + 0.02)])
  })
  return { part, ring }
}

export default landmark({
  title: 'Prinzipalmarkt 23',
  sources: [
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster-Altstadt-Prinzipalmarkt-WUS05186.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_22_--_2017_--_9774.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_22_--_2017_--_9778.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Prinzipalmarkt_7752.jpg',
    'https://commons.wikimedia.org/wiki/File:Prinzipalmarkt23_Straeter_A_IMG_0407a.jpg',
    'Geobasis NRW: building models and terrain',
  ],
  ...site([198.52, 130.65], [202.23, 138.09], 59.85),
  build: ({ fine }) => build(fine),
})
