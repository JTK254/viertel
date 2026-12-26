// Prinzipalmarkt 24: a broad plastered front, five windows in every storey, each in a flat frame of yellow sandstone. On top it
// wears a small castle: battlements along the cornice and a stepped gable of weathered stone with blind tracery.
import { arc } from '../../../../../kit/arcade.ts'
import { mould } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { mannequin, shop } from './markt-laden.ts'
import {
  type Arch,
  archStones,
  back,
  edges,
  F,
  front,
  frontRing,
  houseNo,
  lampOf,
  lineOf,
  name,
  PALE,
  passage,
  pipe,
  reveal,
  row,
  site,
  type Win,
} from './markt-parts.ts'

const L = 10.73,
  R = 10.595, // the top storey is a hand's breadth narrower, so its right corner stands free
  T = 0.28, // the gable is a thin wall; steel struts hold it from behind
  t = 0.64, // the wall over the arcade
  D = 3.5, // from the front to the shop
  TOP = 4.63, // ceiling of the passage, just above the crowns of the arches
  AXES = [1.69, 3.54, 5.37, 7.14, 8.98],
  SPRING = 3.05,
  ARCHES: Arch[] = [
    { u0: 0.47, u1: 3.39, spring: SPRING },
    { u0: 3.91, u1: 6.88, spring: SPRING },
    { u0: 7.51, u1: 10.51, spring: SPRING },
  ],
  // ---- colours, measured against the white window frames of three photos and against the plaster of No 23, which is lighter and less red
  PLASTER: Paint = { mat: 'plaster', tint: '#bfb0a1' },
  FRAME = { mat: 'stone', tint: '#9a856a' } as const,
  CHEEK = { mat: 'stone', tint: '#a48b66' } as const, // the reveals, less washed out by the rain
  BAND: Paint = { mat: 'stone', tint: '#85735b' },
  ARCH = { mat: 'stone', tint: '#8c7963' } as const,
  SHAFT: Paint = { mat: 'stone', tint: '#96846c' },
  WORN: Paint = { mat: 'stone', tint: '#a68b69' }, // the half column shared with No 23
  OLD = { mat: 'stone', tint: '#7f7461' } as const, // the gable
  BLOCKS = { mat: 'dressed', tint: '#7f7461' } as const,
  SOOT: Paint = { mat: 'stone', tint: '#544c41' }, // the cornices of its steps
  FLANK: Paint = { ...OLD, k: 0.72 }, // what looks to the sides is black with age
  CAP: Paint = { mat: 'stone', tint: '#48423a' }, // so are the tops of the battlements
  SHEET: Paint = { mat: 'metal', tint: '#3b3937' },
  CLAD: Paint = { mat: 'metal', tint: '#4a342c' },
  SEAM: Paint = { mat: 'metal', tint: '#8f8a86' },
  WHITE = '#dcdcd2',
  WOOD: Paint = { mat: 'paint', tint: WHITE },
  MAHOGANY = '#4d2b20',
  IRON: Paint = { mat: 'paint', tint: '#26282a' },
  TILE: Paint = { mat: 'roof-tile', tint: '#834e3b' }

// ---- mouldings: [out of the wall, up] from below, the front edge of their top lies at 0
const STRING: V2[] = [
    [0, -0.17],
    [0.022, -0.165],
    [0.022, -0.148],
    [0.034, -0.14],
    [0.05, -0.1],
    [0.086, -0.052],
    [0.12, -0.036],
    [0.12, 0],
  ],
  LEDGE: V2[] = [
    [0, -0.125],
    [0.024, -0.12],
    [0.03, -0.1],
    [0.06, -0.075],
    [0.12, -0.045],
    [0.17, -0.032],
    [0.17, 0],
  ],
  CROWN: V2[] = [
    [0, -0.22],
    [0.03, -0.205],
    [0.042, -0.17],
    [0.034, -0.135],
    [0.05, -0.115],
    [0.09, -0.085],
    [0.122, -0.07],
    [0.122, -0.055],
    [0.16, -0.055],
    [0.16, 0],
  ],
  HOOD: V2[] = [
    [0, -0.2],
    [0.03, -0.185],
    [0.036, -0.14],
    [0.06, -0.11],
    [0.1, -0.08],
    [0.112, -0.05],
    [0.15, -0.045],
    [0.15, 0],
  ]
/** A cornice that turns round the corners of its wall, under a cover of dark sheet metal. The path runs from left to right, seen from above. */
function cornice(out: Part, path: readonly V2[], v: number, profile: readonly V2[], rise: number, p: Paint, fine: boolean, dirt = 0) {
  const o = Math.max(...profile.map(q => q[0])),
    // the sheet metal hangs over the front edge, which draws a dark line along the top of every cornice
    cover: V2[] = fine
      ? [
          [o + 0.004, -0.028],
          [o + 0.012, -0.028],
          [o + 0.012, 0.014],
          [0, rise],
        ]
      : [
          [o, 0],
          [0, rise],
        ]
  sweep(out.m, path, fine ? profile : [profile[0], [o, -0.05], [o, 0]], v, p, false, false)
  sweep(out.m, path, cover, v, SHEET, false, false)
  if (!fine) return
  // the cut ends; sweep() would turn them inside out
  const end = (q: V2, b: V2) => {
    const l = Math.hypot(b[0] - q[0], b[1] - q[1])
    return [...profile, ...cover.slice(1)].map(([d, h]): V3 => [q[0] + ((b[1] - q[1]) / l) * d, q[1] - ((b[0] - q[0]) / l) * d, v + h])
  }
  const n = path.length - 1,
    [a, b] = path.filter(q => q[1] === 0),
    [q, r] = [path[n], path[n - 1]]
  out.m.face(end(path[0], path[1]), p)
  out.m.face(end(q, [2 * q[0] - r[0], 2 * q[1] - r[1]]).reverse())
  if (dirt) out.stain('ledge', F, a[0], v + profile[0][1] - 0.9, b[0], v + profile[0][1], dirt)
}

// ---- windows ------------------------------------------------------------------------------------------
type Light = {
  /** Frame of stone, and the opening in it. */ W: number
  H: number
  w: number
  h: number
  /** The one level joint in the jambs. */ joint: number
  /** Lower edge of the wooden frame, and the middle of its transom. */ foot: number
  mid: number
  rows: number
}
const DEEP = 0.18, // from the face of the stone back to the wooden frame
  PANE = -DEEP - 0.01,
  // measured heights: first floor 5.74 to 8.31, second 9.53 to 11.99, top floor 13.21 to 15.20
  FIRST: Light = { W: 1.46, H: 2.57, w: 1.07, h: 2.38, joint: 1.2, foot: 0.095, mid: 1.715, rows: 3 },
  SECOND: Light = { W: 1.46, H: 2.46, w: 1.07, h: 2.26, joint: 1.21, foot: 0.07, mid: 1.655, rows: 3 },
  THIRD: Light = { W: 1.31, H: 1.99, w: 0.925, h: 1.8, joint: 0.87, foot: 0.09, mid: 1.145, rows: 2 },
  /** Transom with its drip edge, before the glass. */
  DRIP: V2[] = [
    [0, -0.085],
    [0.015, -0.078],
    [0.02, -0.035],
    [0.05, -0.025],
    [0.05, 0.005],
    [0.015, 0.035],
    [0.012, 0.085],
  ]
/** The stones of the frame lie flush with the plaster, so they are let into the wall. */
function light(o: Light, seed: number, rail: Part | null, fine: boolean): Win {
  const part = new Part(),
    m = part.m,
    [a, b] = [o.W / 2, o.w / 2],
    { h, joint, foot, mid } = o,
    look: WindowLook = {
      w: o.w,
      h,
      sill: 0,
      sashes: 2,
      transom: (mid - foot) / (h - foot),
      bars: [1, o.rows],
      frame: WHITE,
      fw: 0.1,
      deep: DEEP,
      arch: 0,
      room: 'office',
    },
    ring: V2[] = [
      [-a, 0],
      [a, 0],
      [a, o.H],
      [-a, o.H],
    ]
  if (!fine) {
    F.panel(m, -a, 0, a, o.H, 0.02, FRAME)
    part.panes.add(F, -b, foot, b, h, 0.03, look, 0.5)
    return { part, ring }
  }
  const r = random(`stein24${seed}`),
    // the face of a stone, and the side it turns into the opening
    stone = (face: V3[], cheek: V3[]) => {
      const k = r.range(0.92, 1.05)
      m.face(face, { ...FRAME, k })
      m.face(cheek, { ...CHEEK, k })
    }
  for (const [v0, v1] of [
    [0, joint],
    [joint, h],
  ]) {
    stone([F.at(-a, v0), F.at(-b, v0), F.at(-b, v1), F.at(-a, v1)], [F.at(-b, v0), F.at(-b, v0, PANE), F.at(-b, v1, PANE), F.at(-b, v1)])
    stone([F.at(b, v0), F.at(a, v0), F.at(a, v1), F.at(b, v1)], [F.at(b, v0, PANE), F.at(b, v0), F.at(b, v1), F.at(b, v1, PANE)])
  }
  stone([F.at(-a, h), F.at(a, h), F.at(a, o.H), F.at(-a, o.H)], [F.at(-b, h, PANE), F.at(b, h, PANE), F.at(b, h), F.at(-b, h)])
  m.face([F.at(-b, 0), F.at(b, 0), F.at(b, foot, PANE), F.at(-b, foot, PANE)], SHEET)
  part.panes.add(F, -b, foot, b, h, PANE, look, random(`glas24${seed}`)())
  // what stands out of the wooden frame: transom, sill and the strip on the middle post
  const before = (l: V2[], v: number) =>
      mould(
        m,
        F,
        [
          [-b, v],
          [b, v],
        ],
        l.map((q): V2 => [q[0] + PANE, q[1]]),
        WOOD,
      ),
    strip: V2[] = [
      [-0.024, PANE],
      [-0.016, PANE + 0.018],
      [0.016, PANE + 0.018],
      [0.024, PANE],
    ]
  before(DRIP, mid)
  before(
    [
      [0, -0.03],
      [0.04, -0.026],
      [0.04, -0.006],
      [0, 0.02],
    ],
    foot,
  )
  for (const [v0, v1] of [
    [foot + 0.02, mid - 0.08],
    [mid + 0.08, h],
  ])
    for (let i = 0; i < 3; i++)
      m.face([
        F.at(strip[i][0], v0, strip[i][1]),
        F.at(strip[i + 1][0], v0, strip[i + 1][1]),
        F.at(strip[i + 1][0], v1, strip[i + 1][1]),
        F.at(strip[i][0], v1, strip[i][1]),
      ])
  if (rail) part.on(F, rail, 0, 0)
  return { part, ring }
}
/** Cast-iron rail in the lower part of the top windows: four pointed arches with a leaf in each. */
function railOf(w: number): Part {
  const out = new Part(),
    m = out.m.paint(IRON),
    d = -0.11,
    s = w / 4,
    curve: V2[] = [
      [0.112, 0.05],
      [0.104, 0.18],
      [0.07, 0.3],
      [0, 0.4],
    ],
    leaf: V2[] = [
      [0, 0.08],
      [0.03, 0.12],
      [0.026, 0.17],
      [0.078, 0.18],
      [0.06, 0.23],
      [0.034, 0.25],
      [0.036, 0.29],
      [0, 0.36],
    ]
  for (const [v0, v1] of [
    [0.4, 0.435],
    [0.035, 0.06],
  ])
    F.block(m, -w / 2, v0, w / 2, v1, d - 0.025, d + 0.01)
  for (let i = 0; i < 4; i++) {
    const c = (i - 1.5) * s
    for (const k of [-1, 1])
      for (let j = 0; j < 3; j++) {
        const [a, b] = [curve[j], curve[j + 1]],
          q = [
            F.at(c + k * a[0], a[1], d),
            F.at(c + k * b[0], b[1], d),
            F.at(c + k * Math.max(0, b[0] - 0.02), b[1] - (j === 2 ? 0.028 : 0.004), d),
            F.at(c + k * (a[0] - 0.02), a[1], d),
          ]
        m.face(k > 0 ? q : q.reverse())
      }
    m.face(
      [
        ...leaf,
        ...leaf
          .slice(1, -1)
          .reverse()
          .map((q): V2 => [-q[0], q[1]]),
      ].map(q => F.at(c + q[0], q[1], d - 0.004)),
    )
  }
  return out
}

// ---- blind tracery --------------------------------------------------------------------------------------
/** Right half of an arch of three foils, from its foot to the point, on an axis at 0. */
const FOIL: V2[] = [
    [0.142, 0],
    [0.142, 0.13],
    [0.11, 0.197],
    [0.066, 0.214],
    [0.088, 0.29],
    [0, 0.378],
  ],
  whole = (half: readonly V2[], u: number): V2[] => [
    ...half.map((q): V2 => [u - q[0], q[1]]),
    ...half
      .slice(0, -1)
      .reverse()
      .map((q): V2 => [u + q[0], q[1]]),
  ]
/** A field of stone with openings that reach down to its lower edge. Behind them lies the back of the recess. */
function pierced(
  m: Mesh,
  w: number,
  h: number,
  half: readonly V2[],
  at: number[],
  d: number,
  deep: number,
  p: { mat: 'stone'; tint: string },
) {
  m.face(
    [[-w, 0] as V2, ...at.flatMap(u => whole(half, u)), [w, 0] as V2, [w, h] as V2, [-w, h] as V2].map(q => F.at(q[0], q[1], d)),
    p,
  )
  // dirt gathers in the hollows, they are a little darker than the face
  for (const u of at) reveal(m, [...whole(half, u)].reverse(), deep, { ...p, k: 0.8 }, d)
  F.panel(m, -w, 0, w, h, -deep, { ...p, k: 0.8 })
}
/** Four small arches in a row over every top window and under the cornices of the gable. Its origin is the middle of its lower edge. */
function friezeOf(fine: boolean): Win {
  const part = new Part(),
    m = part.m,
    ring: V2[] = [
      [-0.64, 0],
      [0.64, 0],
      [0.64, 0.44],
      [-0.64, 0.44],
    ]
  if (!fine) F.panel(m, -0.64, 0, 0.64, 0.44, 0.02, { ...OLD, k: 0.8 })
  else {
    pierced(m, 0.64, 0.44, FOIL, [-0.48, -0.16, 0.16, 0.48], 0, 0.075, OLD)
    // a small corbel hangs from every joint
    for (const u of [-0.612, -0.32, 0, 0.32, 0.612]) {
      const [a, b, c, e] = [F.at(u, 0.005, 0), F.at(u - 0.028, 0.12, 0.035), F.at(u + 0.028, 0.12, 0.035), 0]
      m.face([a, c, b])
      m.face([a, b, F.at(u - 0.028, 0.12, e)])
      m.face([a, F.at(u + 0.028, 0.12, e), c])
      m.face([b, c, F.at(u + 0.028, 0.12, e), F.at(u - 0.028, 0.12, e)])
    }
  }
  return { part, ring }
}
/** Sunk panel with two tall lancets, `h` high. */
function panelOf(h: number, fine: boolean): Win {
  const part = new Part(),
    m = part.m,
    [w, e, d] = [0.55, 0.066, 0.05],
    ring: V2[] = [
      [-w, 0],
      [w, 0],
      [w, h],
      [-w, h],
    ]
  if (!fine) {
    F.panel(m, -w, 0, w, h, 0.02, { ...OLD, k: 0.88 })
    return { part, ring }
  }
  m.paint(OLD)
  m.face([F.at(-w, 0), F.at(-w + e, 0, -d), F.at(-w + e, h - e, -d), F.at(-w, h)])
  m.face([F.at(w - e, 0, -d), F.at(w, 0), F.at(w, h), F.at(w - e, h - e, -d)])
  m.face([F.at(-w + e, h - e, -d), F.at(w - e, h - e, -d), F.at(w, h), F.at(-w, h)])
  const y = h - 0.13,
    lancet: V2[] = [
      [0.212, 0],
      [0.212, y - 0.42],
      [0.186, y - 0.325],
      [0.112, y - 0.275],
      [0.15, y - 0.19],
      [0.105, y - 0.085],
      [0, y],
    ]
  pierced(m, w - e, h - e, lancet, [-0.24, 0.24], -d, 0.14, OLD)
  return { part, ring }
}

// ---- battlements ------------------------------------------------------------------------------------------
/** One tooth of the battlements: a stone under a cap with a hollow lip in front, which rises steeply and then flatter to the back. Without `sides` it is the low piece between two teeth. */
function tooth(m: Mesh, u0: number, u1: number, foot: number, top: number, sides: boolean, fine: boolean) {
  const [lip, deep] = [0.055, T - 0.02],
    l: V2[] = fine
      ? [
          [0, foot],
          [0, top - 0.12],
          [lip, top - 0.05],
          [lip, top],
          [-0.08, top + 0.12],
          [-deep, top + 0.2],
          [-deep, foot],
        ]
      : [
          [0, foot],
          [lip, top],
          [-deep, top + 0.2],
        ],
    p: Paint[] = fine ? [OLD, CAP, CAP, CAP, CAP, FLANK] : [OLD, CAP]
  l.slice(1).forEach((b, i) =>
    m.face([F.at(u0, l[i][1], l[i][0]), F.at(u1, l[i][1], l[i][0]), F.at(u1, b[1], b[0]), F.at(u0, b[1], b[0])], p[i]),
  )
  if (!sides) return
  m.face(
    l.map(q => F.at(u0, q[1], q[0])),
    FLANK,
  )
  m.face(l.map(q => F.at(u1, q[1], q[0])).reverse())
}
/** A row of teeth between two ends, with the low pieces between them. */
function battlement(m: Mesh, from: number, to: number, teeth: readonly V2[], foot: number, low: number, top: number, fine: boolean) {
  for (const [a, b] of teeth) tooth(m, a, b, foot, top, true, fine)
  const cuts = [from, ...teeth.flat(), to]
  for (let i = 0; i < cuts.length; i += 2) if (cuts[i + 1] - cuts[i] > 0.1) tooth(m, cuts[i], cuts[i + 1], foot, low, false, fine)
}

// ---- the arcade -------------------------------------------------------------------------------------------
/** What carries the arches: a round shaft of one block, a head that opens like a bell from round to square, a slab in two courses and a pier of three. `side` 1 is the half at the right party wall. */
function support(out: Part, u0: number, u1: number, side: 0 | 1, fine: boolean) {
  const m = out.m,
    c = side ? L : (u0 + u1) / 2,
    r = 0.295,
    [x0, x1] = [side ? c - r - 0.08 : u0 - 0.07, side ? c : u1 + 0.07],
    k = random(`pfeiler${u0}`)
  box(out.hit, [side ? c - r / 2 : c, t / 2, -0.25], side ? r : 2 * r, 2 * r, 2.05, 0, 'plain')
  if (!fine) {
    box(m, [side ? c - r / 2 : c, t / 2, -0.25], side ? r : 2 * r, 2 * r, 2.05, 0, SHAFT)
    box(m, [(u0 + u1) / 2, t / 2, 1.8], u1 - u0, t, SPRING - 1.8, 0, ARCH)
    return
  }
  const from = side ? Math.PI / 2 : 0,
    to = side ? from + Math.PI : Math.PI * 2,
    n = side ? 8 : 16
  lathe(
    m,
    [c, t / 2, 0],
    [
      [r + 0.085, -0.25],
      [r + 0.08, 0.055],
      [r + 0.02, 0.085],
      [r + 0.01, 0.402],
      [r - 0.004, 0.41],
      [r + 0.006, 0.418],
      [r, 1.592],
      [r - 0.012, 1.6],
      [r, 1.608],
    ],
    n,
    SHAFT,
    from,
    to,
  )
  // the head: at height s (0…1) the round has turned into a square with soft corners by the share of a quarter circle
  const [hx, hy, z0, h] = [0.33, 0.365, 1.608, 0.192],
    at = (a: number, s: number): V3 => {
      const [x, y, f] = [Math.cos(a), Math.sin(a), 1 - Math.sqrt(Math.max(0, 1 - s * s))],
        q = (Math.abs(x / hx) ** 2.8 + Math.abs(y / hy) ** 2.8) ** (-1 / 2.8),
        e = r + (q - r) * f
      return [c + x * e, t / 2 + y * e, z0 + s * h]
    }
  m.paint(SHAFT)
  m.sheet(5, n + 1, (i, j) => {
    const a = from + ((to - from) * j) / n,
      s = Math.sin((i / 4) * Math.PI * 0.5),
      [p, u, v, w, z] = [at(a, s), at(a + 0.02, s), at(a - 0.02, s), at(a, Math.min(1, s + 0.02)), at(a, Math.max(0, s - 0.02))],
      [e, f] = [
        [u[0] - v[0], u[1] - v[1], u[2] - v[2]],
        [w[0] - z[0], w[1] - z[1], w[2] - z[2]],
      ],
      g = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]],
      l = Math.hypot(g[0], g[1], g[2])
    return { p, n: [g[0] / l, g[1] / l, g[2] / l], u: a * r, v: p[2] }
  })
  for (const [z, top, e] of [
    [1.8, 1.856, 0.022],
    [1.863, 1.93, 0],
  ])
    box(
      m,
      [(x0 + e + (side ? x1 : x1 - e)) / 2, t / 2, z],
      (side ? x1 : x1 - e) - x0 - e,
      t + 0.14 - 2 * e,
      top - z,
      0,
      { ...ARCH, k: e ? 0.96 : 1.08 },
      true,
    )
  pierBlock(m, u0, u1, side ? [1.93, 2.32, SPRING] : [1.93, 2.3, 2.66, SPRING], k)
}
/** The pier on the slab, in courses from joint to joint. */
function pierBlock(m: Mesh, u0: number, u1: number, joints: number[], r: () => number) {
  for (let i = 0; i + 1 < joints.length; i++)
    box(m, [(u0 + u1) / 2, t / 2 - 0.005, joints[i]], u1 - u0, t + 0.01, joints[i + 1] - joints[i], 0, { ...ARCH, k: 0.9 + r() * 0.18 })
}
/** Right half of the old column that carries No 23 as well: collar below the head, ring under a stepped slab. */
function shared(out: Part, fine: boolean) {
  const r = 0.375,
    h = 1.672,
    m = out.m,
    k = random('halb24')
  // its axis lies a little further forward than ours, as in the neighbour's half
  const y = 0.3
  box(out.hit, [r / 2, t / 2, -0.25], r, t, 2.05, 0, 'plain')
  if (!fine) {
    box(m, [r / 2, t / 2, -0.25], r, t, 2.05, 0, WORN)
    box(m, [0.235, t / 2, 1.79], 0.47, t, SPRING - 1.79, 0, ARCH)
    return
  }
  const joint = (z: number): V2[] => [
    [r, z - 0.007],
    [r - 0.01, z],
    [r, z + 0.007],
  ]
  lathe(
    m,
    [0, y, 0],
    [
      [r + 0.012, -0.25],
      [r + 0.012, -0.06],
      [r, -0.04],
      ...joint(0.82),
      ...joint(1.095),
      [r - 0.004, h - 0.298],
      [r + 0.016, h - 0.28],
      [r + 0.016, h - 0.256],
      [r - 0.008, h - 0.242],
      [r - 0.008, h - 0.082],
      [r + 0.034, h - 0.044],
      [r + 0.03, h - 0.012],
      [r + 0.01, h],
    ],
    9,
    WORN,
    -Math.PI / 2,
    Math.PI / 2,
  )
  for (const [z, top, e] of [
    [h, h + 0.052, 0.045],
    [h + 0.058, h + 0.118, 0],
  ])
    box(m, [(0.5 - e) / 2, y, z], 0.5 - e, 0.84 - 2 * e, top - z, 0, { ...ARCH, k: e ? 0.96 : 1.05 }, true)
  pierBlock(m, 0, 0.47, [h + 0.118, 2.42, SPRING], k)
  // the fronts meet at an angle, so the two halves gape a little towards the street: a dark joint behind the gap
  m.face(
    [
      [-0.05, -0.05, -0.25],
      [0.05, -0.05, -0.25],
      [0.05, -0.05, h + 0.118],
      [-0.05, -0.05, h + 0.118],
    ],
    { mat: 'stone', tint: '#5a4a38' },
  )
}
/** Wall across the passage at a party wall. Its arch is lower than ours, as the neighbours' are: they stand right behind it. */
function across(out: Part, end: 0 | 1) {
  const m = out.m,
    k = 0.17,
    spring = 2.12,
    // the street bends at every house, so the neighbours' walls come further in the closer they are to the shops
    lean = 0.24,
    n: V3 = [D / Math.hypot(D, lean), -lean / Math.hypot(D, lean), 0],
    f = end ? new Face([L - k - lean, D, 0], [-n[0], n[1], 0]) : new Face([k, 0, 0], n),
    u = (y: number) => (end ? D - y : y),
    [y0, y1] = [t + 0.02, D - 0.32],
    [a, b] = [Math.min(u(y0), u(y1)), Math.max(u(y0), u(y1))],
    l = arc('round', a, b, spring, (b - a) / 2, 16).reverse()
  m.face([f.at(0, spring), ...l.map(q => f.at(q[0], q[1])), f.at(D, spring), f.at(D, TOP), f.at(0, TOP)], PALE)
  for (let i = 0; i + 1 < l.length; i++) m.face([f.at(...l[i], 0), f.at(...l[i], -k), f.at(...l[i + 1], -k), f.at(...l[i + 1], 0)])
  const x = end ? L - lean - k / 2 : lean + k / 2
  box(m, [x, D - 0.16, -0.25], k, 0.32, spring + 0.25, 0, PALE)
  box(m, [x, D - 0.17, spring - 0.09], k + 0.05, 0.4, 0.09, 0, PALE, true)
  box(out.hit, [x, D - 0.16, -0.25], k, 0.32, spring + 0.25, 0, 'plain')
}

// ---- the shop -----------------------------------------------------------------------------------------------
const inner = new Face([0, D, 0], [0, -1, 0]),
  PANEL: Paint = { mat: 'paint', tint: MAHOGANY },
  CREAM: Paint = { mat: 'plaster', tint: '#c4b6a7' },
  GILT: Paint = { mat: 'metal', tint: '#9a845e' },
  CUT = 5.23, // left of here the windows are closed at the back, right of it one looks into the shop
  SILL = 0.98,
  HEAD = 3.08,
  /** Glass fields from left to right; the third is the door. The last stops short of the party wall, which runs in at an angle behind the shop. */ FIELDS =
    [
      [0.55, 2.8],
      [2.95, 5.1],
      [5.5, 6.86],
      [7.05, 9.84],
    ] as const
/** What the lamps of the shop shine on. They light nothing in the game, so a thing in their light shines a little itself, just as in markt-laden.ts. */
function lit(tint: string, light: number): Paint {
  const c = [1, 3, 5].map(i => (parseInt(tint.slice(i, i + 2), 16) / 255) ** 2.2),
    k = Math.min(1, Math.max(0, (0.7 - Math.min(...c) / Math.max(...c)) / 0.3)),
    own = 0.3 + 1.3 * k * k * (3 - 2 * k) // the material shines more strongly the more colourful it is; that is taken out here
  return {
    mat: 'glow',
    tint:
      '#' +
      c
        .map(v =>
          Math.round(255 * ((v * 0.17 * light) / own) ** (1 / 2.2))
            .toString(16)
            .padStart(2, '0'),
        )
        .join(''),
  }
}
/** Dark band of small leaded lights over a field, up to the ceiling of the passage, between posts of the same wood as the windows. */
function leaded(m: Mesh, a: number, b: number, fine: boolean) {
  const [v0, v1] = [3.24, 4.5],
    n = Math.round((b - a) / 0.66)
  inner.panel(m, a, v0, b, v1, 0.01, { mat: 'lacquer', tint: '#1d1614' })
  if (!fine) return
  m.paint({ mat: 'paint', tint: '#5d3a2d' })
  for (let i = 1; i < 6; i++) inner.panel(m, a, v0 + ((v1 - v0) * i) / 6 - 0.006, b, v0 + ((v1 - v0) * i) / 6 + 0.006, 0.014)
  for (let i = 0; i < n * 4; i++)
    if (i % 4) inner.panel(m, a + ((b - a) * i) / n / 4 - 0.006, v0, a + ((b - a) * i) / n / 4 + 0.006, v1, 0.015)
  for (let i = 1; i < n; i++) inner.block(m, a + ((b - a) * i) / n - 0.028, v0, a + ((b - a) * i) / n + 0.028, v1, 0.01, 0.04, PANEL)
}
/** Clothes on a rail along the left side wall of the shop and pictures on both, so that one does not look at bare walls through the door. */
function sides(m: Mesh, x0: number, x1: number) {
  const r = random('stange24'),
    [y0, y1, z] = [D + 1.1, D + 3.1, 1.62],
    steel = lit('#a4a8aa', 0.7)
  for (const y of [y0, y1]) box(m, [x0 + 0.32, y, 0.11], 0.03, 0.03, z - 0.1, 0, steel)
  box(m, [x0 + 0.32, (y0 + y1) / 2, z], 0.025, y1 - y0, 0.025, 0, steel, true)
  for (let i = 0; i < 17; i++) {
    const h = r.range(0.7, 1.05),
      y = y0 + 0.12 + (i * (y1 - y0 - 0.24)) / 16,
      [a, b, c] = [x0 + 0.1, x0 + 0.32, x0 + 0.54],
      l: V2[] = [
        [a, z - h],
        [c, z - h],
        [c, z - 0.13],
        [b, z - 0.02],
        [a, z - 0.13],
      ],
      tint = i ? ['#7d3b34', '#2f3d55', '#b89a6a', '#3f4a3c', '#8a8d92', '#c9bfae', '#5a3f4d', '#a8583b'][Math.floor(r() * 8)] : '#8f7a5c'
    m.face(
      l.map((q): V3 => [q[0], y - 0.025, q[1]]),
      lit(tint, 0.95),
    )
    if (!i) {
      // the first coat is seen from the front: collar, the edge where it closes, sleeves
      const before = (q: V2[], light: number) =>
        m.face(
          q.map((e): V3 => [b + e[0], y - 0.029, z + e[1]]),
          lit(tint, light),
        )
      before(
        [
          [-0.006, -h],
          [0.006, -h],
          [0.006, -0.3],
          [-0.006, -0.3],
        ],
        0.45,
      )
      before(
        [
          [0, -0.32],
          [0.055, -0.05],
          [-0.055, -0.05],
        ],
        0.3,
      )
      for (const k of [-1, 1]) {
        const q: V2[] = [
          [k * 0.02, -0.36],
          [k * 0.1, -0.2],
          [k * 0.075, -0.05],
          [k * 0.05, -0.05],
        ]
        before(k > 0 ? q : q.reverse(), 1.15)
        before(
          [
            [k * 0.145 - 0.004, -h + 0.12],
            [k * 0.145 + 0.004, -h + 0.12],
            [k * 0.145 + 0.004, -0.2],
            [k * 0.145 - 0.004, -0.2],
          ],
          0.5,
        )
      }
    }
    m.face(l.map((q): V3 => [q[0], y + 0.025, q[1]]).reverse(), lit(tint, 0.6))
    m.face(
      [
        [c, y - 0.025, z - h],
        [c, y + 0.025, z - h],
        [c, y + 0.025, z - 0.13],
        [c, y - 0.025, z - 0.13],
      ],
      lit(tint, 0.78),
    )
    m.face(
      [
        [c, y - 0.025, z - 0.13],
        [c, y + 0.025, z - 0.13],
        [b, y + 0.025, z - 0.02],
        [b, y - 0.025, z - 0.02],
      ],
      lit(tint, 1.05),
    )
  }
  for (const [x, s] of [
    [x0 + 0.012, 1],
    [x1 - 0.012, -1],
  ])
    for (const y of [D + 1.55, D + 2.7]) {
      const f = new Face([x, y, 2.2], [s, 0, 0])
      f.panel(m, -0.36, -0.46, 0.36, 0.46, 0, lit('#4b3a2c', 0.6))
      f.panel(m, -0.32, -0.42, 0.32, 0.42, 0.003, lit('#d8d2c4', 0.75))
      f.panel(m, -0.2, -0.3, 0.2, 0.08, 0.006, lit(s > 0 ? '#7f8f86' : '#a5745a', 0.75))
      f.panel(m, -0.12, 0.08, 0.14, 0.26, 0.006, lit('#c2a468', 0.75))
    }
}
/** Two show windows with a pleated curtain close behind them, a stage for three figures. Lamps under its ceiling light it, so its paint shines a little. */
function stage(out: Part, fine: boolean) {
  const m = out.m,
    windows = FIELDS.slice(0, 2)
  m.face(
    [
      [0, -0.25],
      [CUT, -0.25],
      [CUT, TOP],
      [0, TOP],
    ].map(q => inner.at(q[0], q[1])),
    PANEL,
    fine ? windows.map(([a, b]) => [inner.at(a, SILL), inner.at(b, SILL), inner.at(b, HEAD), inner.at(a, HEAD)]) : [],
  )
  out.hit.face(
    [
      [0, -0.25],
      [CUT, -0.25],
      [CUT, TOP],
      [0, TOP],
    ].map(q => inner.at(q[0], q[1])),
  )
  if (!fine) {
    const look: WindowLook = {
      w: 1,
      h: 1,
      sill: 0,
      sashes: 1,
      transom: 0,
      bars: [1, 1],
      frame: '#9a845e',
      fw: 0.06,
      deep: 0.1,
      arch: 0,
      room: 'shop',
    }
    for (const [a, b] of windows) out.panes.add(inner, a, SILL, b, HEAD, 0.02, look, 0.4)
    return
  }
  const g = -0.12
  for (const [a, b] of windows) {
    m.face([inner.at(a, SILL), inner.at(b, SILL), inner.at(b, SILL, g), inner.at(a, SILL, g)], PANEL)
    m.face([inner.at(b, SILL), inner.at(b, HEAD), inner.at(b, HEAD, g), inner.at(b, SILL, g)])
    m.face([inner.at(b, HEAD), inner.at(a, HEAD), inner.at(a, HEAD, g), inner.at(b, HEAD, g)])
    m.face([inner.at(a, HEAD), inner.at(a, SILL), inner.at(a, SILL, g), inner.at(a, HEAD, g)])
    for (const [u0, v0, u1, v1] of [
      [a, SILL, b, SILL + 0.05],
      [a, HEAD - 0.05, b, HEAD],
      [a, SILL + 0.05, a + 0.05, HEAD - 0.05],
      [b - 0.05, SILL + 0.05, b, HEAD - 0.05],
    ] as const)
      inner.block(m, u0, v0, u1, v1, g - 0.02, g + 0.05, GILT)
    out.clear.face(
      [
        inner.at(a + 0.05, SILL + 0.03, g + 0.01),
        inner.at(b - 0.05, SILL + 0.03, g + 0.01),
        inner.at(b - 0.05, HEAD - 0.05, g + 0.01),
        inner.at(a + 0.05, HEAD - 0.05, g + 0.01),
      ],
      'plain',
    )
    inner.panel(m, a - 0.05, -0.25, b + 0.05, SILL - 0.03, 0.012, CREAM)
  }
  const [x0, x1, y0, y1, z0, z1] = [0.3, CUT - 0.02, D + 0.15, D + 1.12, SILL - 0.02, HEAD + 0.04],
    n = 36
  m.face(
    [
      [x0, y0, z0],
      [x1, y0, z0],
      [x1, y1, z0],
      [x0, y1, z0],
    ],
    lit('#d6d1c6', 0.85),
  )
  m.face(
    [
      [x0, y1, z1],
      [x1, y1, z1],
      [x1, y0, z1],
      [x0, y0, z1],
    ],
    lit('#dedbd3', 0.5),
  )
  const [light, dark] = [lit('#a5674e', 0.8), lit('#a5674e', 0.6)]
  // the curtain goes on along the sides
  m.face(
    [
      [x0, y0, z0],
      [x0, y1, z0],
      [x0, y1, z1],
      [x0, y0, z1],
    ],
    dark,
  )
  m.face([
    [x1, y1, z0],
    [x1, y0, z0],
    [x1, y0, z1],
    [x1, y1, z1],
  ])
  for (let i = 0; i < n; i++) {
    const at = (k: number, z: number): V3 => [x0 + ((x1 - x0) * k) / n, y1 - (k % 2 ? 0.07 : 0), z]
    m.face([at(i, z0), at(i + 1, z0), at(i + 1, z1), at(i, z1)], i % 2 ? dark : light)
  }
  for (const [x, kind, tint, belt, turn] of [
    [1.3, 'dress', '#2f3d55', '#d9d4c8', 0.2],
    [2.15, 'coat', '#b89a6a', '#7d3b34', -0.25],
    [4.1, 'dress', '#c9bfae', '#b08b4a', -0.1],
  ] as const)
    out.put(mannequin(kind, tint, belt), [x, D + 0.6, z0], turn)
  for (const x of [0.9, 1.75, 2.6, 3.55, 4.65])
    lathe(
      m,
      [x, D + 0.45, z1 - 0.012],
      [
        [0.001, 0],
        [0.055, 0],
      ],
      8,
      { mat: 'glow', tint: '#ffd79c' },
    )
}

export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  // ---- ground floor
  // seen from inside, its wall reaches a finger's breadth over the edge of the arches, so that no light falls through the joint
  passage(out, { L, arches: ARCHES.map(a => ({ ...a, u0: a.u0 + 0.012, u1: a.u1 - 0.012 })), t, D, top: TOP, ends: ['open', 'open'] }, fine)
  if (fine) for (const e of [0, 1] as const) across(out, e)
  stage(out, fine)
  const right = new Part(),
    [, , door, glass] = FIELDS.map(q => [q[0] - CUT, q[1] - CUT])
  shop(
    right,
    {
      L: L - CUT,
      D,
      top: TOP,
      wall: PANEL,
      base: CREAM,
      goods: 'mode',
      seed: 4,
      frame: '#9a845e',
      depth: 3.4,
      bays: [
        { u0: door[0], u1: door[1], kind: 'door', v1: HEAD },
        { u0: glass[0], u1: glass[1], kind: 'glass', v0: SILL, v1: HEAD },
      ],
    },
    fine,
  )
  out.put(right, [CUT, 0, 0])
  for (const [a, b] of FIELDS) leaded(m, a, b, fine)
  if (fine) {
    sides(m, CUT + door[0] - 0.12, CUT + glass[1] + 0.12)
    // a low course of sandstone under the plaster
    for (const [a, b] of [
      [0.17, 5.42],
      [6.94, L - 0.17],
    ])
      inner.panel(m, a, -0.25, b, 0.14, 0.03, { mat: 'stone', tint: '#a08c70' })
  }
  shared(out, fine)
  support(out, ARCHES[0].u1, ARCHES[1].u0, 0, fine)
  support(out, ARCHES[1].u1, ARCHES[2].u0, 0, fine)
  support(out, ARCHES[2].u1, L, 1, fine)

  // ---- the front up to the main cornice
  const wall: V2[] = [
      [L, 13.02],
      [R, 13.02],
      [R, 15.8],
      [0.02, 15.8],
      [0.02, 13.02],
      [0, 13.02],
    ],
    // the plaster ends behind the stones of the arches
    wide = ARCHES.map(a => ({ ...a, u0: a.u0 - 0.1, u1: a.u1 + 0.1 })),
    rail = fine ? railOf(THIRD.w) : null,
    rows = [
      [FIRST, 5.74],
      [SECOND, 9.53],
      [THIRD, 13.21],
    ] as const,
    frieze = friezeOf(fine),
    // two kinds in every row, so that the stones do not repeat from window to window
    spots = rows.flatMap(([o, v], i) =>
      [0, 1].flatMap(k =>
        row(
          light(o, i * 2 + k, i === 2 ? rail : null, fine),
          v,
          AXES.filter((_, j) => j % 2 === k),
        ),
      ),
    )
  front(out, frontRing(L, fine ? wide : ARCHES, wall, fine), PLASTER, [...spots, ...row(frieze, 15.34, AXES)], fine)
  if (fine) {
    ARCHES.forEach((a, i) => archStones(m, a, { w: 0.195, t, p: ARCH, lip: 0.01, n: 11, seed: 24 + i }))
    // between the arches the stone goes on up to a level joint
    m.paint(ARCH)
    for (const [a, b] of [
      [ARCHES[0].u1, ARCHES[1].u0],
      [ARCHES[1].u1, ARCHES[2].u0],
    ])
      F.panel(m, a, SPRING, b, 3.33, 0.008)
    F.panel(m, 0, SPRING, ARCHES[0].u0, 3.33, 0.008)
    m.face(
      [
        [10.51, SPRING],
        [L, SPRING],
        [L, 4.09],
        [10.3, 4.09],
        [10.47, 3.6],
      ].map(q => F.at(q[0], q[1], 0.008)),
    )
  } else
    for (const a of ARCHES) {
      const l = lineOf(a, 6),
        c = (a.u0 + a.u1) / 2,
        k = 1 + 0.195 / (c - a.u0)
      m.paint(ARCH)
      for (let i = 0; i < 6; i++)
        m.face(
          [
            l[i],
            l[i + 1],
            [c + (l[i + 1][0] - c) * k, SPRING + (l[i + 1][1] - SPRING) * k],
            [c + (l[i][0] - c) * k, SPRING + (l[i][1] - SPRING) * k],
          ].map(q => F.at(q[0], q[1], 0.02)),
        )
    }
  cornice(
    out,
    [
      [0.04, 0],
      [10.6, 0],
    ],
    5.7,
    STRING,
    0.045,
    BAND,
    fine,
    0.4,
  )
  cornice(
    out,
    [
      [0.04, 0],
      [10.55, 0],
    ],
    9.49,
    STRING,
    0.045,
    BAND,
    fine,
    0.4,
  )
  cornice(
    out,
    [
      [0.04, 0],
      [R, 0],
      [R, 0.36],
    ],
    13.155,
    LEDGE,
    0.06,
    BAND,
    fine,
    0.4,
  )
  cornice(
    out,
    [
      [0.02, 0.36],
      [0.02, 0],
      [R, 0],
      [R, 0.36],
    ],
    15.99,
    CROWN,
    0.11,
    BAND,
    fine,
    0.3,
  )

  // ---- battlements and gable
  const [a, b, c, d] = [2.33, 4.28, 6.51, 8.345], // the steps and the tower between them
    outline: V2[] = [
      [d, 16],
      [d, 18.1],
      [c, 18.1],
      [c, 20.25],
      [b, 20.25],
      [b, 18.1],
      [a, 18.1],
      [a, 16],
    ],
    low = panelOf(1.35, fine)
  battlement(
    m,
    0.02,
    a,
    [
      [0.05, 0.44],
      [0.8, 1.19],
      [1.58, 1.96],
    ],
    16.05,
    16.2,
    16.68,
    fine,
  )
  battlement(
    m,
    d,
    R,
    [
      [8.725, 9.09],
      [9.455, 9.84],
      [10.205, 10.585],
    ],
    16.05,
    16.2,
    16.68,
    fine,
  )
  front(
    out,
    outline,
    BLOCKS,
    [
      ...row(frieze, 17.555, [3.58, 7.14]),
      { u: 5.405, v: 19.7, win: frieze },
      ...row(low, 16.08, [3.55, 5.37, 7.16]),
      { u: 5.37, v: 17.77, win: panelOf(1.81, fine) },
    ],
    fine,
  )
  back(m, outline, T, BLOCKS)
  edges(m, outline, T, { ...BLOCKS, k: 0.72 })
  cornice(
    out,
    [
      [a, T],
      [a, 0],
      [b, 0],
    ],
    18.13,
    CROWN.slice(1),
    0.1,
    SOOT,
    fine,
    0.9,
  )
  cornice(
    out,
    [
      [c, 0],
      [d, 0],
      [d, T],
    ],
    18.13,
    CROWN.slice(1),
    0.1,
    SOOT,
    fine,
    0.9,
  )
  cornice(
    out,
    [
      [b, T],
      [b, 0],
      [c, 0],
      [c, T],
    ],
    20.32,
    HOOD.slice(1),
    0.1,
    SOOT,
    fine,
    0.9,
  )
  cornice(
    out,
    [
      [4.8, 0],
      [5.94, 0],
    ],
    17.7,
    HOOD,
    0.06,
    SOOT,
    fine,
    0.9,
  )
  if (fine) out.stain('ledge', F, b, 18, c, 19.5, 0.8)
  battlement(
    m,
    a,
    b,
    [
      [2.345, 2.68],
      [2.97, 3.29],
      [3.58, 3.9],
    ],
    18.12,
    18.37,
    18.85,
    fine,
  )
  battlement(
    m,
    c,
    d,
    [
      [6.78, 7.1],
      [7.39, 7.71],
      [8, 8.335],
    ],
    18.12,
    18.37,
    18.85,
    fine,
  )
  battlement(
    m,
    b,
    c,
    [
      [4.29, 4.55],
      [4.87, 5.22],
      [5.55, 5.9],
      [6.23, 6.5],
    ],
    20.3,
    20.55,
    21.06,
    fine,
  )

  // ---- behind the battlements: the free corner of the top storey, clad in sheet metal further back, and the roof on the planes of the survey
  const roofOf = (u: number) => (u < 5.2 ? 15.38 + (u * 2.51) / 5.2 : 17.89 - ((u - 5.2) * 2.41) / 5.53) + 0.13,
    [l0, l1, r0, r1, e0, e1]: V3[] = [
      [0, T, 15.51],
      [-0.19, 2.84, 15.47],
      [5.2, T, 18.02],
      [5.09, 3.06, 18.02],
      [L, T, 15.61],
      [10.5, 3.27, 15.7],
    ]
  m.face(
    [
      [R, 0, 12.9],
      [R, 0.35, 12.9],
      [R, 0.35, 15.8],
      [R, 0, 15.8],
    ],
    PLASTER,
  )
  m.face([
    [0.02, 0.35, 12.9],
    [0.02, 0, 12.9],
    [0.02, 0, 15.8],
    [0.02, 0.35, 15.8],
  ])
  m.face(
    [
      [R, 0.35, 11.8],
      [10.38, 3.27, 11.8],
      [10.38, 3.27, 15.62],
      [R, 0.35, 15.55],
    ],
    CLAD,
  )
  m.face([
    [-0.19, 2.84, 11.6],
    [0.02, 0.35, 11.6],
    [0.02, 0.35, 15.5],
    [-0.19, 2.84, 15.47],
  ])
  m.face([l0, r0, r1, l1], TILE)
  m.face([r0, e0, e1, r1])
  m.face([[10.38, 3.27, 11.8], [-0.19, 2.84, 11.6], l1, r1, e1], PALE)
  // what closes the roof towards the street, below its front edge, and under its eaves on the right
  m.face([[0.02, T, 15.4], [R, T, 15.4], e0, r0, l0], CLAD)
  m.face([
    [R, 0.35, 15.5],
    [10.38, 3.27, 15.58],
    [10.5, 3.27, 15.68],
    [L, 0.35, 15.6],
  ])
  if (fine) {
    tube(
      m,
      [
        [r0[0], T, 18.035],
        [r1[0], r1[1], 18.035],
      ],
      0.1,
      6,
      { mat: 'roof-tile', tint: '#834e3b', k: 0.88 },
    )
    tube(
      m,
      [
        [L + 0.02, 0.36, 15.5],
        [10.55, 3.3, 15.55],
      ],
      0.06,
      6,
      SHEET,
    )
    for (let i = 0; i < 7; i++) {
      const y = 0.5 + i * 0.4,
        x = R - ((y - 0.35) * 0.215) / 2.92
      m.face(
        [
          [x, y, 12.6],
          [x + 0.03, y, 12.6],
          [x + 0.03, y, 15.5],
          [x, y, 15.5],
        ],
        SEAM,
      )
      m.face([
        [x + 0.03, y, 12.6],
        [x + 0.03, y + 0.02, 12.6],
        [x + 0.03, y + 0.02, 15.5],
        [x + 0.03, y, 15.5],
      ])
    }
    // steel struts from the back of the gable down to the roof
    for (const [u, v, y] of [
      [2.5, 17.8, 1.15],
      [8.2, 17.8, 1.15],
      [4.42, 19.75, 1.5],
      [6.36, 19.75, 1.5],
    ])
      tube(
        m,
        [
          [u, T, v],
          [u, y, roofOf(u)],
        ],
        0.035,
        4,
        { mat: 'metal', tint: '#b4b6b2' },
      )
  }

  // ---- what hangs on the front
  if (fine) {
    F.block(m, 10.53, 12.84, 10.6, 13.04, 0, 0.1, SHEET)
    F.block(m, 10.54, 12.64, L + 0.05, 12.84, 0, 0.17, SHEET)
    // eyes in the plaster for the ropes of flags
    for (const [u, v] of [
      [0.25, 12.3],
      [10.43, 12.37],
    ]) {
      lathe(
        m,
        F.at(u, v - 0.012, 0.02),
        [
          [0.04, 0],
          [0.04, 0.024],
        ],
        6,
        SHEET,
      )
      F.block(m, u - 0.01, v - 0.01, u + 0.01, v + 0.01, 0.02, 0.11, SHEET)
    }
    // black lamp boxes on the piers, their arms reach out to light the front
    for (const u of [3.655, 7.2]) {
      F.block(m, u - 0.085, 2.73, u + 0.085, 2.99, 0, 0.07, IRON)
      tube(m, [F.at(u, 2.84, 0.07), F.at(u, 2.88, 0.85)], 0.01, 4, IRON)
      F.block(m, u - 0.05, 2.86, u + 0.05, 2.92, 0.8, 0.92, IRON)
    }
  }
  pipe(out, L, 0.1, 12.66, { hopper: false, bend: [4.25, 0.06], d: 0.08 }, fine)
  out.on(F, lampOf(fine), 0.18, 3.45)
  name(out, 'Atelier Kornblum', 5.4, 5.08, 3, 0.42, '#4a371f', 0.05)
  out.signs.push({ text: 'Atelier Kornblum', at: inner.at(6.9, 3.78, 0.04), bearing: 180, w: 2.5, h: 0.32, kind: 'letters', fg: '#d8d5cc' })
  houseNo(out, '24', 3.655, 3.12, 0.025, 0.17)
  return out
}
export default landmark({
  title: 'Prinzipalmarkt 24',
  sources: [
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster-Altstadt-Prinzipalmarkt-WUS05190.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster-Altstadt-Prinzipalmarkt-WUS05186.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_22_--_2017_--_9774.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_21-27_--_2022_--_0233.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Prinzipalmarkt_7752.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster_1817.JPG',
    'Geobasis NRW: building models and terrain',
  ],
  ...site([202.23, 138.09], [206.43, 147.96], 59.96),
  build: ({ fine }) => build(fine),
})
