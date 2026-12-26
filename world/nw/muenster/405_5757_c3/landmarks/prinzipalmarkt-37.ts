// Prinzipalmarkt 37: a narrow front of brown sandstone under a steep plain gable. Two round arches with a row of small cubes
// in their edge, three string courses with a tooth cut, windows in threes under thin hoods, copper on the slopes of the gable
// and a weathered stone on its top.
import { mould } from '../../../../../kit/classical.ts'
import { opening } from '../../../../../kit/building.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random, sweep, tube } from '../../../../../kit/shapes.ts'
import { shine, shop } from './markt-laden.ts'
import {
  type Arch,
  back,
  BLACK,
  course,
  edges,
  F,
  front,
  hangBoard,
  name,
  PALE,
  passage,
  reveal,
  roof,
  site,
  type Spot,
  type Win,
} from './markt-parts.ts'

const L = 5.49, // the joint to No 38 as the photos show it; the survey has it 20 cm further right
  LEFT = 0.11, // above the ground floor the wall ends a little before the joints: rain pipes run in the slots
  RIGHT = 5.41,
  T = 0.44, // thickness of the gable
  t = 0.6,
  D = 3.2,
  TOP = 3.65, // ceiling of the passage
  AXES = [1.4, 4.14], // the two arches
  C = 2.77, // the column between them
  SPRING = 2.29,
  R = 1.065, // the arches at the face of the wall
  CUT = 0.045, // the notch in their edge, in which the cubes sit
  SLAB = 1.98, // upper edge of the slabs on the columns
  HIGH = 2.2, // and of the one on the joint pier at the left
  BELT = 4.72, // here the browner stone of the ground floor ends, behind the first string course
  EAVE = 11.5,
  SLOT = 0.13, // how deep the slots are
  KNEE = 12.8, // foot of the gable's slopes
  FOOT: [V2, V2] = [
    [0.463, KNEE],
    [5.18, KNEE],
  ],
  PEAK: [V2, V2] = [
    [2.19, 17.24],
    [3.465, 17.24],
  ],
  // the blocks of this front are lower than the picture of the material has them
  LOW: Paint = { mat: 'dressed', tint: '#8f7d65', uv: 1.22 },
  WALL: Paint = { mat: 'dressed', tint: '#a89479', uv: 1.22 },
  GABLE: Paint = { mat: 'dressed', tint: '#a69680', uv: 1.35 },
  STONE = { mat: 'stone', tint: '#a6947b' } satisfies Paint,
  SOFT = '#8f7c63', // arches and slabs of the ground floor
  // The picture of the material has a fine line every 60 cm. Turned and stretched it falls on the joint of the drums instead of running down the shaft.
  DRUM = { mat: 'stone', tint: '#8a785e', uv: 0.63, turn: true } satisfies Paint,
  JOINT: Paint = { mat: 'plain', tint: '#4f4234' },
  SHEET: Paint = { mat: 'plain', tint: '#33302d' }, // old copper on the string courses, nearly black
  GREEN: Paint = { mat: 'copper', tint: '#7f9a92' },
  SPOUT: Paint = { mat: 'metal', tint: '#37302d' }

// ---- piers and columns -----------------------------------------------------------------------------------
/** Block with cut corners round c: half its width and depth, and how much is cut off. With `cut` it ends flat at the party wall x = cut. */
function eight(c: V2, w: number, d: number, k: number, side = 0): V2[] {
  const [x, y] = c
  if (side < 0)
    return [
      [x, y - d],
      [x + w - k, y - d],
      [x + w, y - d + k],
      [x + w, y + d - k],
      [x + w - k, y + d],
      [x, y + d],
    ]
  if (side > 0)
    return [
      [x, y + d],
      [x - w + k, y + d],
      [x - w, y + d - k],
      [x - w, y - d + k],
      [x - w + k, y - d],
      [x, y - d],
    ]
  return [
    [x - w + k, y - d],
    [x + w - k, y - d],
    [x + w, y - d + k],
    [x + w, y + d - k],
    [x + w - k, y + d],
    [x - w + k, y + d],
    [x - w, y + d - k],
    [x - w, y - d + k],
  ]
}
/** Skin between outlines at different heights, from below; the last one gets a lid. */
function stack(m: Mesh, l: readonly [ring: V2[], z: number][], p: Paint) {
  m.paint(p)
  for (let i = 0; i + 1 < l.length; i++) {
    const [[a, z0], [b, z1]] = [l[i], l[i + 1]]
    a.forEach((q, k) => {
      const n = (k + 1) % a.length
      m.face([
        [...q, z0],
        [...a[n], z0],
        [...b[n], z1],
        [...b[k], z1],
      ])
    })
  }
  const [q, z] = l[l.length - 1]
  m.face(q.map((v): V3 => [v[0], v[1], z]))
}
/** Round column of three drums, the lowest a little thinner; `half` is the left half of the one at the joint to No 38. */
const SHAFT: V2[] = [
  [0.31, 0.04],
  [0.31, 0.515],
  [0.322, 0.525],
  [0.325, 0.56],
  [0.325, 0.944],
  [0.314, 0.95],
  [0.325, 0.956],
  [0.324, 1.194],
  [0.313, 1.2],
  [0.324, 1.206],
  [0.322, 1.76],
  [0.305, 1.835],
]
export function pillar(out: Part, u: number, half: boolean, fine: boolean) {
  const m = out.m,
    c: V2 = [u, t / 2],
    w = half ? L - AXES[1] - R + CUT : C - AXES[0] - R + CUT, // half the width of the block above, on which the arches stand
    u1 = half ? u : u + w
  box(out.hit, [(u - w + u1) / 2, t / 2, -0.25], u1 - u + w, t, SPRING + 0.25, 0, 'plain')
  if (!fine) return box(m, [(u - w + u1) / 2, t / 2, -0.25], u1 - u + w, t, SPRING + 0.25, 0, DRUM)
  const s = half ? 1 : 0,
    slab = (z0: number, z1: number, by: number) =>
      box(m, [half ? u - by / 2 : u, t / 2, z0], half ? by : 2 * by, 0.62 + by * 0.2, z1 - z0, 0, { mat: 'stone', tint: '#9a8871' }, true)
  // a rough block carries the free column, a thin slab the one at the joint
  stack(
    m,
    half
      ? [
          [eight(c, 0.39, 0.4, 0.1, s), -0.25],
          [eight(c, 0.39, 0.4, 0.1, s), 0.05],
        ]
      : [
          [eight(c, 0.48, 0.46, 0.16), -0.25],
          [eight(c, 0.48, 0.46, 0.16), 0.04],
          [eight(c, 0.36, 0.38, 0.13), 0.17],
        ],
    { ...DRUM, k: 0.9 },
  )
  lathe(m, [u, t / 2, 0], SHAFT, half ? 9 : 16, DRUM, half ? Math.PI / 2 : -Math.PI / 2, half ? Math.PI * 1.5 : Math.PI * 1.5)
  if (half)
    m.face([
      [u, 0, 0],
      [u, t, 0],
      [u, t, SLAB],
      [u, 0, SLAB],
    ])
  slab(1.835, 1.862, 0.352)
  slab(1.862, 1.915, 0.372)
  slab(1.915, SLAB, 0.385)
  springer(m, u - w, u1, SLAB, half)
}
/** Block between the slab and the springing of the arches. */
function springer(m: Mesh, u0: number, u1: number, v: number, half: boolean) {
  const f = (u: number, z: number, d = 0) => F.at(u, z, -d)
  m.paint({ mat: 'stone', tint: SOFT, turn: true })
  m.face([f(u0, v, t), f(u0, v), f(u0, SPRING), f(u0, SPRING, t)])
  if (!half) m.face([f(u1, v), f(u1, v, t), f(u1, SPRING, t), f(u1, SPRING)])
  m.face([f(u1, v, t), f(u0, v, t), f(u0, SPRING, t), f(u1, SPRING, t)], PALE)
}
/** Right half of the pier at the joint to No 36: square with cut corners and with two heads, one above the other. */
function joint(out: Part, fine: boolean) {
  const m = out.m,
    w = AXES[0] - R + CUT,
    c: V2 = [0, t / 2]
  box(out.hit, [w / 2, t / 2, -0.25], w, t, SPRING + 0.25, 0, 'plain')
  if (!fine) return box(m, [w / 2, t / 2, -0.25], w, t, SPRING + 0.25, 0, DRUM)
  const at = (r: number, z: number, k = 0.13): [V2[], number] => [eight(c, r, r, k, -1), z],
    head = (z: number): [V2[], number][] => [
      // ring, capital, roll and slab, z is the upper edge
      at(0.27, z - 0.41),
      at(0.292, z - 0.405),
      at(0.292, z - 0.378),
      at(0.27, z - 0.372),
      at(0.27, z - 0.165, 0.125),
      at(0.345, z - 0.16, 0.12),
      at(0.372, z - 0.137, 0.11),
      at(0.374, z - 0.1, 0.11),
      at(0.35, z - 0.074, 0.11),
      at(0.395, z - 0.07, 0.11),
      at(0.4, z - 0.006, 0.11),
      at(0.39, z, 0.11),
    ]
  stack(m, [at(0.37, -0.25, 0.15), at(0.37, 0.09, 0.15), at(0.29, 0.17), at(0.27, 0.172), ...head(1.635), at(0.27, 1.636), ...head(HIGH)], {
    mat: 'stone',
    tint: '#9b8a74',
    uv: 0.63,
    turn: true,
  })
  // a hollow-sided tongue with a drop at its end on every cut corner
  for (const z of [1.47, 2.035])
    for (const s of [-1, 1]) {
      const f = new Face([0.27 - 0.065, t / 2 + s * (0.27 - 0.065), 0], [Math.SQRT1_2, s * Math.SQRT1_2, 0]),
        side: V2[] = [
          [0.085, 0],
          [0.045, -0.045],
          [0.022, -0.09],
          [0.016, -0.125],
        ],
        l: V2[] = [...side.map((q): V2 => [-q[0], q[1]]), ...[...side].reverse()]
      m.paint({ mat: 'stone', tint: '#a08f78' })
      m.face(l.map(q => f.at(q[0], z + q[1], 0.02)))
      for (let i = 0; i + 1 < l.length; i++)
        m.face([
          f.at(l[i][0], z + l[i][1], 0.02),
          f.at(l[i][0], z + l[i][1], 0),
          f.at(l[i + 1][0], z + l[i + 1][1], 0),
          f.at(l[i + 1][0], z + l[i + 1][1], 0.02),
        ])
      f.block(m, -0.026, z - 0.15, 0.026, z - 0.122, 0, 0.034)
    }
  springer(m, 0, w, HIGH, false)
}

// ---- arches ----------------------------------------------------------------------------------------------
/** Outer edge of the arch stones, which lie level with the wall: a circle of its own, 4 cm lower than the opening. */
const RIM = 1.36,
  DROP = 0.04
/** Arch round c. `cuts` are the joints between its stones in degrees, counted from the right foot. */
function archOf(m: Mesh, c: number, cuts: number[]) {
  const at = (deg: number, r: number, d: number) =>
      F.at(c + Math.cos((deg * Math.PI) / 180) * r, SPRING - (r > R ? DROP : 0) + Math.sin((deg * Math.PI) / 180) * r, d),
    r = random(`arch37${c}`),
    N = 18,
    paint = (k: number): Paint => ({ mat: 'stone', tint: SOFT, k, uv: 0.6, turn: true })
  let k = 1
  // underside, and the notch along the street side
  for (let i = 0; i < N; i++) {
    const [a, b] = [(i * 180) / N, ((i + 1) * 180) / N]
    if (i % 3 === 0) k = r.range(0.94, 1.05)
    m.paint(paint(k))
    m.face([at(a, R - CUT, -t), at(a, R - CUT, -CUT), at(b, R - CUT, -CUT), at(b, R - CUT, -t)])
    m.paint({ mat: 'stone', tint: '#5d4e3c' })
    m.face([at(a, R, -CUT), at(a, R, 0.005), at(b, R, 0.005), at(b, R, -CUT)])
    m.face([at(a, R - CUT, -CUT), at(a, R, -CUT), at(b, R, -CUT), at(b, R - CUT, -CUT)])
  }
  // the cubes in it; of their sides the upper one is only seen near the top
  const n = 57
  m.paint({ mat: 'stone', tint: '#a18e74' })
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) * 180) / n,
      [e, g] = [a - 0.78, a + 0.78],
      [r0, r1] = [R - CUT + 0.004, R - 0.006]
    m.face([at(e, r0, -0.004), at(e, r1, -0.004), at(g, r1, -0.004), at(g, r0, -0.004)])
    m.face([at(e, r0, -CUT), at(e, r0, -0.004), at(g, r0, -0.004), at(g, r0, -CUT)])
    if (a < 115) m.face([at(e, r0, -CUT), at(e, r1, -CUT), at(e, r1, -0.004), at(e, r0, -0.004)])
    if (a > 65) m.face([at(g, r1, -CUT), at(g, r0, -CUT), at(g, r0, -0.004), at(g, r1, -0.004)])
  }
  // the stones on the wall, with open joints
  const list = [4, ...cuts, 176]
  for (let i = 0; i + 1 < list.length; i++) {
    const [a, b] = [list[i] + 0.2, list[i + 1] - 0.2],
      s = Math.ceil((b - a) / 11)
    k = r.range(0.92, 1.08)
    for (let j = 0; j < s; j++) {
      const [e, g] = [a + ((b - a) * j) / s, a + ((b - a) * (j + 1)) / s]
      m.face([at(e, R, 0.005), at(e, RIM - 0.006, 0.005), at(g, RIM - 0.006, 0.005), at(g, R, 0.005)], paint(k))
      m.face([at(e - 0.4, R, 0.002), at(e - 0.4, RIM, 0.002), at(g + 0.4, RIM, 0.002), at(g + 0.4, R, 0.002)], JOINT)
    }
  }
}

// ---- windows ---------------------------------------------------------------------------------------------
const PROUD = 0.03 // how far the flat frames stand before the wall
/** White window with a flat curved head: two sashes, split by a broad transom at height `mid` unless that is 0. Origin: middle of its lower edge. */
function pane(w: number, h: number, rise: number, mid: number, rows: number, seed: number, fine: boolean): Win {
  const part = new Part(),
    m = part.m,
    look = { w, h, sill: 0, sashes: 2, transom: 0, frame: '#e4e2dc', fw: 0.075, deep: 0.2, room: 'office' as const },
    ring = opening(-w / 2, 0, w / 2, h, rise),
    d = fine ? -0.19 : 0.04,
    s = random(`w37${seed}`)()
  if (mid) part.panes.add(F, -w / 2, 0, w / 2, mid, d, { ...look, h: mid, bars: [2, rows], arch: 0 }, s)
  part.panes.add(F, -w / 2, mid, w / 2, h, d, { ...look, h: h - mid, bars: [2, rows], arch: rise }, s)
  if (!fine) return { part, ring }
  reveal(m, ring, 0.19, STONE, PROUD)
  const white: Paint = { mat: 'paint', tint: '#e4e2dc' }
  if (mid) F.block(m, -w / 2, mid - 0.035, w / 2, mid + 0.03, -0.19, -0.145, white)
  F.block(m, -w / 2, 0, w / 2, 0.035, -0.19, -0.11, white)
  return { part, ring }
}
/** Flat stone frame round the windows of a row. */
function frame(m: Mesh, u0: number, u1: number, v0: number, v1: number, list: Spot[]) {
  const q = (u: number, v: number, d = PROUD) => F.at(u, v, d)
  m.face(
    [q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)],
    STONE,
    list.map(s => s.win.ring.map(p => q(s.u + p[0], s.v + p[1]))),
  )
  m.face([q(u0, v0, 0), q(u0, v0), q(u0, v1), q(u0, v1, 0)])
  m.face([q(u1, v0), q(u1, v0, 0), q(u1, v1, 0), q(u1, v1)])
}

// ---- mouldings -------------------------------------------------------------------------------------------
/** String course, the hoods over the windows and the short cornices at the foot of the gable: [out of the wall, up], from below. */
const CORNICE: V2[] = [
    [0, -0.19],
    [0.018, -0.188],
    [0.018, -0.125],
    [0.052, -0.122],
    [0.054, -0.1],
    [0.064, -0.072],
    [0.09, -0.036],
    [0.1, -0.032],
    [0.1, -0.014],
    [0, -0.014],
  ],
  HOOD: V2[] = [
    [PROUD, -0.135],
    [0.045, -0.12],
    [0.058, -0.075],
    [0.092, -0.045],
    [0.1, -0.042],
    [0.1, -0.014],
    [0, -0.014],
  ],
  KNEELER: V2[] = [
    [0, -0.22],
    [0.02, -0.212],
    [0.03, -0.17],
    [0.05, -0.12],
    [0.085, -0.075],
    [0.1, -0.07],
    [0.1, 0],
    [0, 0],
  ],
  LID: V2[] = [
    [0.1, -0.022],
    [0.115, -0.022],
    [0.115, -0.004],
    [0, 0.024],
  ],
  /** The moulding along the slopes, seen from the sheet metal on its edge inwards: a fillet, a thick roll and a flat strip. */
  SLOPE: V2[] = [
    [0, -0.19],
    [0.024, -0.188],
    [0.026, -0.155],
    [0.058, -0.148],
    [0.09, -0.122],
    [0.097, -0.09],
    [0.085, -0.058],
    [0.058, -0.042],
    [0.075, -0.036],
    [0.077, 0],
  ]
/** A string course with its tooth cut and the dark sheet metal on top. */
function belt(out: Part, v: number, near: boolean, fine: boolean) {
  const [u0, u1] = [0.13, 5.43]
  course(out, u0, u1, v, CORNICE, STONE, fine, 0.75)
  if (!fine) return
  course(out, u0 - 0.01, u1 + 0.01, v, LID, SHEET, true, 0)
  const m = out.m,
    n = 75,
    w = (u1 - u0 - 0.03) / n
  m.paint({ mat: 'stone', tint: '#ab9a80' })
  for (let i = 0; i < n; i++) {
    const [a, b] = [u0 + 0.015 + (i + 0.24) * w, u0 + 0.015 + (i + 0.76) * w],
      q = (u: number, z: number, d: number) => F.at(u, v + z, d)
    m.face([q(a, -0.172, 0.046), q(b, -0.172, 0.046), q(b, -0.126, 0.046), q(a, -0.126, 0.046)])
    m.face([q(a, -0.172, 0.018), q(b, -0.172, 0.018), q(b, -0.172, 0.046), q(a, -0.172, 0.046)])
    // the sides are only seen from under the arches
    if (!near) continue
    m.face([q(b, -0.172, 0.046), q(b, -0.172, 0.018), q(b, -0.126, 0.018), q(b, -0.126, 0.046)])
    m.face([q(a, -0.172, 0.018), q(a, -0.172, 0.046), q(a, -0.126, 0.046), q(a, -0.126, 0.018)])
  }
}
/** Slope of the gable from its foot to the top: moulding in front, copper with studs on the edge. `right` turns it over. */
function slope(out: Part, right: boolean, fine: boolean) {
  const m = out.m,
    [a, b] = [FOOT[+right], PEAK[+right]],
    on = (s: number): V2 => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s],
    run = (s0: number, s1: number): V2[] => (right ? [on(s1), on(s0)] : [on(s0), on(s1)]),
    metal: Paint = right ? { mat: 'metal', tint: '#3a3a36' } : GREEN,
    top = (s0: number, s1: number, h: number) => {
      const q = run(s0, s1),
        k: V2 = [-(q[1][1] - q[0][1]), q[1][0] - q[0][0]],
        n = Math.hypot(...k),
        at = (i: number, d: number, e: number) => F.at(q[i][0] + (k[0] / n) * e, q[i][1] + (k[1] / n) * e, d)
      m.face([at(0, 0.108, h), at(1, 0.108, h), at(1, -T - 0.02, h), at(0, -T - 0.02, h)], metal)
      return at
    }
  if (!fine) {
    mould(
      m,
      F,
      run(0, 1),
      [
        [0, -0.19],
        [0.09, -0.12],
        [0.1, 0],
      ],
      STONE,
    )
    top(0, 1, 0)
    return
  }
  // stones of different length, then the sheets, each lying over the one below
  const cuts = [0, 0.2, 0.36, 0.54, 0.7, 0.86, 1],
    r = random(`slope${right}`)
  for (let i = 0; i + 1 < cuts.length; i++)
    mould(m, F, run(cuts[i] + 0.0008, cuts[i + 1] - 0.0008), SLOPE, { ...STONE, tint: '#aa997e', k: r.range(0.94, 1.05) })
  mould(
    m,
    F,
    run(0.01, 0.99),
    SLOPE.slice(1).map((q): V2 => [q[0] - 0.012, q[1]]),
    JOINT,
  )
  mould(
    m,
    F,
    run(0, 1),
    [
      [0.07, -0.016],
      [0.108, -0.016],
      [0.108, 0.012],
    ],
    SHEET,
  )
  const n = 4
  for (let i = 0; i < n; i++) {
    const [s0, s1] = [i / n, (i + 1) / n],
      at = top(s0, s1, 0.013 - (i % 2) * 0.005),
      dark = right ? 1 : 0
    m.paint(SHEET)
    if (i) {
      const step = [at(dark, 0.108, 0.013), at(dark, -T - 0.02, 0.013), at(dark, -T - 0.02, 0.002), at(dark, 0.108, 0.002)]
      m.face(right ? step.reverse() : step)
    }
    // the studs sit in two rows
    m.paint(right ? { mat: 'metal', tint: '#565a50' } : { mat: 'copper', tint: '#a3b59f' })
    for (const e of [0.25, 0.75])
      for (const d of [0.03, -0.36]) {
        const c = run(s0 + (s1 - s0) * e, s1),
          p = (du: number, dd: number, h: number) => {
            const [x, y] = [b[0] - a[0], b[1] - a[1]],
              l = Math.hypot(x, y),
              o = right ? c[1] : c[0],
              g = right ? 1 : -1
            return F.at(o[0] + (x / l) * du + ((g * y) / l) * h, o[1] + (y / l) * du - ((g * x) / l) * h, d + dd)
          },
          ring = [p(-0.03, 0, 0.012), p(0, 0.03, 0.012), p(0.03, 0, 0.012), p(0, -0.03, 0.012)]
        ring.forEach((q, j) => {
          const f = [q, ring[(j + 1) % 4], p(0, 0, 0.032)]
          m.face(right ? f.reverse() : f)
        })
      }
  }
}
/** Weathered block on the top of the gable. What was carved on it is gone: a shield, the stumps of scrolls to its sides and a curved cover are all one can still see. */
function crown(m: Mesh, fine: boolean) {
  const wall = -0.25,
    /** Plate with a given outline, counter-clockwise, from d0 to d1. */
    plate = (l: V2[], d0: number, d1: number, p: Paint) => {
      m.paint(p)
      m.face(l.map(q => F.at(...q, d1)))
      l.forEach((q, i) => {
        const e = l[(i + 1) % l.length]
        m.face([F.at(...q, d1), F.at(...q, d0), F.at(...e, d0), F.at(...e, d1)])
      })
    },
    old: Paint = { mat: 'stone', tint: '#9f917c' },
    /** The curve of the cover from the right to the left. */
    curve = (lift: number): V2[] =>
      Array.from({ length: 7 }, (_, i): V2 => {
        const x = 1 - i / 3
        return [2.81 + x * (0.38 + lift * 0.6), 17.965 + 0.14 * (1 - x * x) + lift]
      })
  if (!fine) {
    plate(
      [
        [2.3, 16.95],
        [3.36, 16.95],
        [3.34, 17.83],
        [3.19, 17.96],
        [2.81, 18.12],
        [2.43, 17.96],
        [2.27, 17.83],
      ],
      wall,
      0.06,
      old,
    )
    return
  }
  plate(
    [
      [2.31, 17.24],
      [3.33, 17.24],
      [3.33, 17.9],
      [2.31, 17.9],
    ],
    wall,
    0.012,
    old,
  )
  // the thick lip under it, and a second swelling on that
  plate(
    [
      [2.29, 16.99],
      [2.41, 16.93],
      [2.53, 16.94],
      [2.66, 17],
      [2.83, 17.06],
      [2.98, 17.01],
      [3.12, 16.94],
      [3.25, 16.93],
      [3.37, 16.99],
      [3.4, 17.12],
      [3.35, 17.25],
      [2.31, 17.25],
      [2.26, 17.12],
    ],
    -0.02,
    0.1,
    { ...old, k: 0.96 },
  )
  plate(
    [
      [2.45, 17.07],
      [2.63, 17.1],
      [2.83, 17.155],
      [3.03, 17.1],
      [3.21, 17.07],
      [3.17, 17.2],
      [2.83, 17.235],
      [2.49, 17.2],
    ],
    0.1,
    0.128,
    old,
  )
  // shield with a round foot, and the stumps of what held it
  plate(
    [
      [2.49, 17.89],
      [2.49, 17.62],
      [2.54, 17.48],
      [2.65, 17.385],
      [2.79, 17.355],
      [2.94, 17.385],
      [3.05, 17.48],
      [3.1, 17.62],
      [3.1, 17.89],
    ],
    0.012,
    0.045,
    { ...old, k: 1.05 },
  )
  plate(
    [
      [2.25, 17.32],
      [2.34, 17.27],
      [2.52, 17.27],
      [2.56, 17.37],
      [2.47, 17.47],
      [2.44, 17.56],
      [2.31, 17.57],
      [2.24, 17.47],
    ],
    -0.1,
    0.07,
    { ...old, k: 0.97 },
  )
  plate(
    [
      [3.02, 17.29],
      [3.2, 17.27],
      [3.34, 17.3],
      [3.37, 17.42],
      [3.33, 17.5],
      [3.35, 17.57],
      [3.21, 17.6],
      [3.12, 17.5],
      [3.03, 17.39],
    ],
    -0.1,
    0.065,
    old,
  )
  plate(
    [
      [2.31, 17.57],
      [2.44, 17.57],
      [2.45, 17.83],
      [2.27, 17.83],
    ],
    wall,
    0.05,
    old,
  )
  plate(
    [
      [3.17, 17.6],
      [3.3, 17.58],
      [3.36, 17.83],
      [3.16, 17.83],
    ],
    wall,
    0.05,
    { ...old, k: 0.95 },
  )
  for (const [u, v, w, h] of [
    [2.4, 17.41, 0.12, 0.1],
    [3.22, 17.41, 0.12, 0.1],
  ]) {
    const l = [0, 1, 2, 3, 4, 5].map(i => F.at(u + Math.cos((i * Math.PI) / 3) * w, v + Math.sin((i * Math.PI) / 3) * h, 0.068))
    m.paint({ ...old, k: 0.98 })
    l.forEach((q, i) => m.face([q, l[(i + 1) % 6], F.at(u, v - 0.01, 0.105)]))
  }
  // cover: a low curve under dark sheet metal, and two small lids beside it
  plate([[2.43, 17.86], [3.19, 17.86], ...curve(0)], wall, 0.07, old)
  m.paint(SHEET)
  const [lo, hi] = [curve(0), curve(0.02)]
  for (let i = 0; i < 6; i++) {
    m.face([F.at(...hi[i], 0.095), F.at(...hi[i], wall), F.at(...hi[i + 1], wall), F.at(...hi[i + 1], 0.095)])
    m.face([F.at(...lo[i], 0.095), F.at(...hi[i], 0.095), F.at(...hi[i + 1], 0.095), F.at(...lo[i + 1], 0.095)])
    m.face([F.at(...lo[i], 0.095), F.at(...lo[i + 1], 0.095), F.at(...lo[i + 1], 0.065), F.at(...lo[i], 0.065)])
  }
  m.face([F.at(...lo[0], 0.095), F.at(...lo[0], wall), F.at(...hi[0], wall), F.at(...hi[0], 0.095)])
  m.face([F.at(...lo[6], wall), F.at(...lo[6], 0.095), F.at(...hi[6], 0.095), F.at(...hi[6], wall)])
  for (const [a, b] of [
    [2.25, 2.46],
    [3.15, 3.38],
  ])
    F.block(m, a, 17.83, b, 17.852, wall, 0.075, SHEET)
  m.face(
    [
      F.at(3.3, 17.05, wall),
      F.at(2.36, 17.05, wall),
      F.at(2.36, 17.86, wall),
      ...curve(0)
        .reverse()
        .map(q => F.at(...q, wall)),
      F.at(3.3, 17.86, wall),
    ],
    old,
  )
}

// ---- the house -------------------------------------------------------------------------------------------
export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    under: Arch[] = AXES.map(c => ({ u0: c - R + CUT, u1: c + R - CUT, spring: SPRING }))
  // ---- ground floor
  passage(out, { L, arches: under, t, D, top: TOP }, fine)
  shop(
    out,
    {
      L,
      D,
      top: TOP,
      wall: { mat: 'plaster', tint: '#bdb3a0' },
      base: { mat: 'stone', tint: '#6d6154' },
      goods: 'buch',
      seed: 44,
      depth: 2,
      bays: [
        { u0: 0.32, u1: 1.76, kind: 'glass', v0: 0.3, v1: 3.05 },
        { u0: 1.88, u1: 2.9, kind: 'door', v1: 2.75 },
        { u0: 2.96, u1: 3.54, kind: 'glass', v0: 0.3, v1: 3.05 },
        { u0: 3.95, u1: 4.95, kind: 'door', v1: 2.75 },
      ],
    },
    fine,
  )
  joint(out, fine)
  pillar(out, C, false, fine)
  pillar(out, L, true, fine)

  // ---- the wall in three pieces, because its stone changes colour behind the string courses
  const low = pane(1.19, 2.28, 0.095, 1.17, 3, 1, fine),
    mid = pane(1.19, 2.325, 0.115, 1.185, 3, 2, fine),
    top = pane(1.045, 1.81, 0.085, 0, 5, 3, fine),
    rows: Spot[][] = [
      [1.375, 2.765, 4.155].map(u => ({ u, v: 4.955, win: low })),
      [1.375, 2.765, 4.155].map(u => ({ u, v: 8.3, win: mid })),
      [2.1675, 3.3825].map(u => ({ u, v: 11.74, win: top })),
    ],
    n = fine ? 18 : 6,
    foot = AXES.map(c =>
      Array.from({ length: n + 1 }, (_, i): V2 => [c - Math.cos((i * Math.PI) / n) * R, SPRING + Math.sin((i * Math.PI) / n) * R]),
    ),
    r = R - CUT
  front(
    out,
    [
      [0, HIGH],
      [AXES[0] - r, HIGH],
      [AXES[0] - r, SPRING],
      ...foot[0],
      [AXES[0] + r, SPRING],
      [AXES[0] + r, SLAB],
      [AXES[1] - r, SLAB],
      [AXES[1] - r, SPRING],
      ...foot[1],
      [AXES[1] + r, SPRING],
      [AXES[1] + r, SLAB],
      [L, SLAB],
      [L, BELT],
      [0, BELT],
    ],
    LOW,
    [],
    fine,
  )
  front(
    out,
    [
      [0, BELT],
      [RIGHT, BELT],
      [RIGHT, EAVE],
      [0, EAVE],
    ],
    WALL,
    [...rows[0], ...rows[1]],
    fine,
  )
  const outline: V2[] = [[RIGHT, EAVE], [RIGHT, KNEE], FOOT[1], PEAK[1], PEAK[0], FOOT[0], [LEFT, KNEE], [LEFT, EAVE]]
  front(out, [[LEFT, EAVE], ...outline.slice(0, -1)], GABLE, rows[2], fine)
  back(m, [[LEFT, EAVE], ...outline.slice(0, -1)], T, GABLE)
  // the slot for the rain pipe, and dark sheet metal between the gables
  m.face([F.at(RIGHT, BELT, 0), F.at(RIGHT, BELT, -SLOT), F.at(RIGHT, EAVE, -SLOT), F.at(RIGHT, EAVE, 0)], WALL)
  F.panel(m, RIGHT, BELT, 5.78, 11.83, -SLOT, SHEET)
  F.panel(m, 0, EAVE, LEFT, 11.95, -SLOT, SHEET)
  edges(m, outline.slice(0, 3), T, GABLE)
  edges(m, outline.slice(5), T, GABLE)

  // ---- string courses, frames and hoods
  for (const v of [4.785, 8.155, 11.585]) belt(out, v, v < 5, fine)
  const hood = (u0: number, u1: number, v: number) => {
    course(out, u0, u1, v, HOOD, STONE, fine, 0.35)
    if (fine) course(out, u0 - 0.01, u1 + 0.01, v, LID, SHEET, true, 0)
  }
  hood(0.43, 5.11, 7.525)
  hood(0.43, 5.11, 10.92)
  hood(1.36, 4.2, 13.845)
  if (fine) {
    AXES.forEach((c, i) =>
      archOf(
        m,
        c,
        [
          [36, 58, 80, 118, 144],
          [36, 58, 80, 100, 122, 145],
        ][i],
      ),
    )
    frame(m, 0.53, 5, 4.785, 7.41, rows[0])
    frame(m, 0.53, 5, 8.155, 10.8, rows[1])
    frame(m, 1.435, 4.105, 11.585, 13.73, rows[2])
  }
  // ---- gable
  const knee = fine ? KNEELER : [KNEELER[0], [0.1, 0] as V2]
  sweep(
    m,
    [
      [LEFT, T],
      [LEFT, 0],
      [0.62, 0],
    ],
    knee,
    KNEE,
    STONE,
    false,
    false,
  )
  sweep(
    m,
    [
      [5.02, 0],
      [RIGHT, 0],
      [RIGHT, T],
    ],
    knee,
    KNEE,
    STONE,
    false,
    false,
  )
  m.face(knee.map(q => F.at(0.62, KNEE + q[1], q[0])).reverse())
  m.face(knee.map(q => F.at(5.02, KNEE + q[1], q[0])))
  for (const s of [false, true]) slope(out, s, fine)
  crown(m, fine)
  if (fine) {
    F.block(m, LEFT - 0.112, KNEE, 0.47, KNEE + 0.02, -T, 0.114, SHEET)
    F.block(m, 5.16, KNEE, RIGHT + 0.112, KNEE + 0.02, -T, 0.114, SHEET)
  }

  // ---- roof: a little flatter than the survey has it, as it stays below the edge of the gable
  roof(
    out,
    {
      left: [
        [0, T + 0.03, 11.7],
        [-0.1, 3.22, 11.81],
      ],
      ridge: [
        [2.9, T + 0.03, 17.66],
        [2.92, 3.55, 17.8],
      ],
      right: [
        [5.69, T + 0.03, 11.55],
        [5.6, 3.2, 12.1],
      ],
      tile: { mat: 'roof-tile', tint: '#87543f' },
    },
    fine,
  )
  if (fine) {
    spout(out)
    spotlight(out)
    treats(out)
  }
  name(out, 'Café Sandstein', 2.75, 3.93, 3.3, 0.44, '#96661c', 0.05)
  out.signs.push({ text: '37', at: F.at(2.88, 2.24, 0.012), bearing: 180, w: 0.13, h: 0.14, kind: 'number' })
  hangBoard(out, 'Café Sandstein', 3.4, 1.95, TOP, { w: 1.3, h: 0.29, bg: { mat: 'lacquer', tint: '#8d8375' }, fg: '#f4e7bd' }, fine)
  return out
}

/** Dark rain pipe at the joint to No 38: out of the valley between the gables into a hopper with a round front, down in the slot between the walls, and from the first string course on before the pier. */
function spout(out: Part) {
  const m = out.m,
    [u, inner, outer] = [5.47, -0.04, 0.108],
    // the hopper seen from the side: [out of the wall, height], from its round foot to the rim
    side: V2[] = [
      [-0.06, 10.5],
      [0.03, 10.52],
      [0.09, 10.6],
      [0.125, 10.73],
      [0.14, 11.08],
      [0.158, 11.085],
      [0.158, 11.14],
    ],
    [u0, u1] = [5.352, 5.668]
  m.paint(SPOUT)
  for (let i = 0; i + 1 < side.length; i++) {
    const [[d0, v0], [d1, v1]] = [side[i], side[i + 1]],
      [a, b] = [i < 4 ? 0 : 0.018, i < 3 ? 0 : 0.018]
    m.face([F.at(u0 - a, v0, d0), F.at(u1 + a, v0, d0), F.at(u1 + b, v1, d1), F.at(u0 - b, v1, d1)])
    if (i === 4) continue
    m.face([F.at(u0 - b, v0, -0.08), F.at(u0 - b, v0, d0), F.at(u0 - b, v1, d1), F.at(u0 - b, v1, -0.08)])
    m.face([F.at(u1 + b, v0, d0), F.at(u1 + b, v0, -0.08), F.at(u1 + b, v1, -0.08), F.at(u1 + b, v1, d1)])
  }
  m.face([F.at(u0 - 0.018, 11.14, 0.158), F.at(u1 + 0.018, 11.14, 0.158), F.at(u1 + 0.018, 11.14, -0.08), F.at(u0 - 0.018, 11.14, -0.08)])
  // the duct out of the valley is a square one
  F.block(m, 5.54, 11.72, 5.66, 11.84, -0.3, 0.13)
  F.block(m, 5.545, 11.13, 5.655, 11.74, 0.01, 0.12)
  tube(m, [F.at(u, 10.52, inner), F.at(u, 4.98, inner), F.at(u, 4.76, 0.09), F.at(u, 4.56, outer)], 0.055, 8)
  tube(m, [F.at(u, 4.62, outer), F.at(u, 0.34, outer), F.at(u + 0.02, 0.2, 0.13), F.at(u + 0.07, -0.02, 0.22)], 0.062, 8, undefined, true)
  for (const [v, w, d] of [
    [9.9, 0.055, inner],
    [6.85, 0.055, inner],
    [5.15, 0.055, inner],
    [1.68, 0.062, outer],
    [0.3, 0.062, outer],
  ])
    lathe(
      m,
      F.at(u, v, d),
      [
        [w, 0],
        [w + 0.014, 0.006],
        [w + 0.014, 0.05],
        [w, 0.056],
      ],
      7,
      SPOUT,
    )
}
/** Black spotlight on a long arm between the arches, and the holder for a flag over the third string course. */
function spotlight(out: Part) {
  const m = out.m,
    u = 2.78
  F.block(m, u - 0.07, 2.58, u + 0.07, 2.82, 0, 0.045, BLACK)
  tube(m, [F.at(u, 2.65, 0.045), F.at(u, 2.61, 0.75)], 0.012, 4)
  lathe(
    m,
    F.at(u, 2.53, 0.81),
    [
      [0.001, 0],
      [0.074, 0.002],
      [0.074, 0.13],
      [0.001, 0.132],
    ],
    8,
  )
  tube(m, [F.at(2.77, 11.63, 0.02), F.at(2.77, 11.66, 0.3)], 0.028, 5, SHEET)
}
/** Cakes on stands between the books in the window. */
function treats(out: Part) {
  const p = new Part(),
    m = p.m,
    white: Paint = { mat: 'paint', tint: '#dedad0' }
  for (const [u, h, tint] of [
    [0.5, 0.13, '#8a5230'],
    [0.84, 0.3, '#e3d3ae'],
    [1.28, 0.2, '#6b3a30'],
  ] as const) {
    const at: V3 = [u, D + 0.36, 0.27]
    lathe(
      m,
      at,
      [
        [0.08, 0],
        [0.018, 0.018],
        [0.018, h],
        [0.16, h + 0.01],
        [0.16, h + 0.025],
      ],
      9,
      white,
    )
    lathe(
      m,
      [at[0], at[1], at[2] + h + 0.025],
      [
        [0.125, 0],
        [0.12, 0.08],
        [0.001, 0.087],
      ],
      9,
      { mat: 'paint', tint },
    )
  }
  out.put(shine(p), [0, 0, 0])
}

export default landmark({
  title: 'Prinzipalmarkt 37',
  sources: [
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2017_--_6882-9999.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2014_--_4516-20-2.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_37,_Giebel_--_2020_--_9331.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2016_--_2471.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2025_--_9884.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2025_--_9908.jpg',
    'Geobasis NRW: building models and terrain',
  ],
  ...site([240.88, 239.17], [243.12, 244.4], 60.96),
  build: ({ fine }) => build(fine),
})
