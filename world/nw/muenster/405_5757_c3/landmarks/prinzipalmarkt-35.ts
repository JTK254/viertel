// Prinzipalmarkt 35: a smooth plastered front with flush sandstone round its windows. Three round arches on thick columns, two rows
// of four wide windows, a steep gable with toothed stones along its slopes, green copper on the edge and a square block with a plain
// shield on top.
import { mould } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, random, sweep, tube } from '../../../../../kit/shapes.ts'
import { shine, shop } from './markt-laden.ts'
import {
  type Arch,
  back,
  edges,
  F,
  front,
  hangBoard,
  lampOf,
  name,
  PALE,
  passage,
  roof,
  row,
  site,
  type Spot,
  type Win,
} from './markt-parts.ts'
import { letters } from './prinzipalmarkt-35-letters.ts'
import { ARCHES, END, FEET, LINES, ROWS, STONES, TEETH } from './prinzipalmarkt-35-stones.ts'

// The wall ends at END above the ground floor: there the rain pipe runs in a slot before No 36 begins.
const L = 8.58,
  SLOT = 0.15, // how deep that slot is
  T = 0.26, // thickness of the gable
  t = 0.72, // and of the wall over the arches
  D = 3.38,
  TOP = 3.85, // ceiling of the passage
  DEEP = 2.4, // of the shop
  // arches
  AXES = [1.59, 4.31, 7.03],
  R = 1.07, // at the face of the wall
  CUT = 0.045, // the bead and the groove along their edge
  RING = 0.21, // width of their stones
  SPRING = 2.32, // the middle of the half circles; below it their feet run down straight
  STOP = 2.365, // here the bead ends, and the feet have plain square corners from there down
  SLAB = 2.21, // upper edge of the slabs on the columns
  COLUMNS = [0.23, 2.95, 5.67, 8.39],
  // storeys
  BELT = 4.49, // lower edge of the first string course
  STOREYS = [
    [4.93, 6.9],
    [8.18, 10.2],
  ] as const, // the openings of the two large rows
  AT = [1.79, 3.462, 5.131, 6.808],
  WIDE = 1.455,
  FLUSH = 0.012, // how far the stones stand before the plaster
  // gable: the outer edge of its slopes, from the kneelers to the blocks at its shoulders
  KNEE = 12.41,
  HIP = 16.85,
  LEAN = 0.54,
  LEFT = (v: number): V2 => [2.875 - (16.605 - v) * LEAN, v],
  RIGHT = (v: number): V2 => [5.785 + (16.605 - v) * LEAN, v],
  CROWN = [3.07, 5.588, 18.7] as const, // the block on top: left, right, upper edge
  // Colours, all measured against the plaster of this front. Stone is painted as plaster too: the material called plain has a
  // sheen that turns white when one looks up at the gable with the sun behind.
  WALL: Paint = { mat: 'plaster', tint: '#b5a891' },
  DIRTY: Paint = { mat: 'plaster', tint: '#a29680' }, // along the pipe of No 34 the plaster is a fifth darker
  stone = (tint: string, k = 1): Paint => ({ mat: 'plaster', tint, k }),
  FRAME = STONES.h, // round the windows, as one colour for the distance
  HEAD = '#b5aea4', // the block on top, the same
  BELTS = [stone('#8a744c'), stone('#9c8862')], // the lower string course is darker with dirt than the upper one
  KNEELERS = stone('#a8926a'),
  RAKED = '#ab9878', // the moulding along the slopes
  SHOULDERS = stone('#a08c66'),
  CAPSTONE = stone('#a5957b'),
  SHAFT = stone('#b3a083'),
  MORTAR = stone('#c9bfaa'),
  SHADE = stone('#463c30'), // the thin dark line where stones stand over plaster
  SOOT = stone('#4a3d28'), // hollows of the mouldings
  SHEET = stone('#3a3733'), // old lead and copper, nearly black
  GREEN: Paint = { mat: 'copper', tint: '#74ab9f' },
  WHITE = '#d0d1d0',
  PIPE: Paint = { mat: 'metal', tint: '#383431' },
  IRON: Paint = { mat: 'paint', tint: '#34363c' }, // spotlights
  GOLD: Paint = { mat: 'paint', tint: '#a58341' },
  ROOF: Paint = { mat: 'roof-tile', tint: '#6d5145' }, // as the kit builds the house behind
  NORTH: Paint = { mat: 'roof-tile', tint: '#403936' } // the side that never dries is nearly black with lichen

// ---- columns ---------------------------------------------------------------------------------------------
/** Skin between outlines at different heights, from below. Every outline runs counter-clockwise and has the same number of points. */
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
/** Profile of the column, [radius, height]: a roll and a fillet at its foot, a roll under the slabs. */
const TURNED: V2[] = [
  [0.33, 0.07],
  [0.352, 0.09],
  [0.357, 0.125],
  [0.35, 0.158],
  [0.325, 0.176],
  [0.314, 0.18],
  [0.314, 0.202],
  [0.298, 0.208],
  [0.298, 2.005],
  [0.325, 2.014],
  [0.344, 2.04],
  [0.342, 2.066],
  [0.326, 2.09],
  [0.326, 2.12],
]
/** A column with the middle at u. The last one ends flat at the party wall. */
function column(out: Part, u: number, fine: boolean) {
  const m = out.m,
    y = t / 2,
    last = u + 0.3 > L,
    x1 = last ? L : u + 0.298
  box(out.hit, [(u - 0.298 + x1) / 2, y, -0.25], x1 - u + 0.298, 0.6, SLAB + 0.25, 0, 'plain')
  if (!fine) {
    box(m, [(u - 0.28 + x1) / 2, y, -0.25], x1 - u + 0.28, 0.56, 2.1 + 0.25, 0, SHAFT)
    return box(m, [(u - 0.39 + Math.min(L, u + 0.39)) / 2, y, 2.1], Math.min(L, u + 0.39) - u + 0.39, 0.78, SLAB - 2.1, 0, SHAFT, true)
  }
  const turn = last ? Math.acos((L - u) / 0.298) : 0,
    /** Square of half width w, or with its corners cut off by k. */
    ring = (w: number, k = 0): V2[] => {
      const r = Math.min(L, u + w)
      if (!k)
        return [
          [u - w, y - w],
          [r, y - w],
          [r, y + w],
          [u - w, y + w],
        ]
      if (last)
        return [
          [u - w + k, y - w],
          [r, y - w],
          [r, y + w],
          [u - w + k, y + w],
          [u - w, y + w - k],
          [u - w, y - w + k],
        ]
      return [
        [u - w + k, y - w],
        [u + w - k, y - w],
        [u + w, y - w + k],
        [u + w, y + w - k],
        [u + w - k, y + w],
        [u - w + k, y + w],
        [u - w, y + w - k],
        [u - w, y - w + k],
      ]
    }
  stack(
    m,
    [
      [ring(0.4, 0.15), -0.25],
      [ring(0.4, 0.15), 0.06],
      [ring(0.39, 0.146), 0.076],
    ],
    stone('#a8987f'),
  )
  lathe(m, [u, y, 0], TURNED, last ? 11 : 16, SHAFT, last ? turn : -Math.PI / 2, last ? Math.PI * 2 - turn : Math.PI * 1.5)
  for (const z of [0.865, u < 4 ? 1.52 : 1.37])
    lathe(
      m,
      [u, y, z],
      [
        [0.2985, 0],
        [0.2985, 0.007],
      ],
      last ? 11 : 16,
      stone('#c4b498'),
      last ? turn : -Math.PI / 2,
      last ? Math.PI * 2 - turn : Math.PI * 1.5,
    )
  if (last)
    m.face([
      [L, y - 0.25, 0],
      [L, y + 0.25, 0],
      [L, y + 0.25, SLAB],
      [L, y - 0.25, SLAB],
    ])
  // two square slabs with a groove between them
  stack(
    m,
    [
      [ring(0.22), 2.115],
      [ring(0.387), 2.115],
      [ring(0.387), 2.148],
      [ring(0.366), 2.15],
      [ring(0.366), 2.166],
      [ring(0.396), 2.166],
      [ring(0.41), 2.176],
      [ring(0.41), SLAB],
    ],
    stone('#b8a588'),
  )
}

// ---- arches ----------------------------------------------------------------------------------------------
const RAD = Math.PI / 180,
  FOOT = (SPRING - SLAB) / R / RAD, // the straight feet, counted in degrees like the arch itself
  HALT = Math.asin((STOP - SPRING) / R) / RAD
/** Stones, groove, bead and underside of an arch. Angles count from its right foot. */
function archOf(m: Mesh, i: number) {
  const c = AXES[i],
    { joints, tints } = ARCHES[i],
    last = joints.length - 1,
    feet = [stone(STONES[FEET[i + 1]]), stone(STONES[FEET[i]])],
    spot = (s: number, r: number): V2 => {
      const w = Math.max(0, Math.min(180, s)) * RAD
      return [c + Math.cos(w) * r, SPRING + Math.sin(w) * r - Math.max(0, -s, s - 180) * RAD * R]
    },
    on = (s: number, r: number, d: number) => F.at(...spot(s, r), d),
    /** Towards the middle of the arch, leaning to the street by `out`. */
    turn = (s: number, out: number): V3 => {
      const k = Math.sqrt(1 - out * out)
      return [-Math.cos(s * RAD) * k, -out, -Math.sin(s * RAD) * k]
    },
    // bead and underside: radius, depth, and how much the surface looks to the street
    hollow: [number, number, number][] = [
      [R - 0.021, -0.012, 0.95],
      [R - 0.033, -0.001, 0.9],
      [R - CUT, -0.013, 0.2],
      [R - CUT, -t - 0.01, 0],
    ],
    /** Edge of stone towards the passage. */
    rim = (a: number, b: number) =>
      m.face([
        on(a, R - CUT + 0.003, -t - 0.008),
        on(b, R - CUT + 0.003, -t - 0.008),
        on(b, R + 0.055, -t - 0.008),
        on(a, R + 0.055, -t - 0.008),
      ]),
    piece = (a: number, b: number, p: Paint, foot: boolean) => {
      const n = Math.ceil((b - a) / 10.5),
        cuts = Array.from({ length: n + 1 }, (_, e) => a + ((b - a) * e) / n)
      m.paint(p)
      m.sheet(hollow.length, cuts.length, (q, e) => ({
        p: on(cuts[e], hollow[q][0], hollow[q][1]),
        n: turn(cuts[e], hollow[q][2]),
        u: hollow[q][1],
        v: cuts[e] * RAD * R,
      }))
      for (let e = 0; e < n; e++) {
        const [f, g] = [cuts[e], cuts[e + 1]]
        if (!foot) m.face([on(f, R, 0.008), on(f, R + RING, 0.008), on(g, R + RING, 0.008), on(g, R, 0.008)])
        rim(f, g)
        m.face([on(f, R, -0.022), on(f, R, 0.008), on(g, R, 0.008), on(g, R, -0.022)], SHADE)
        m.face([on(f, R - 0.024, -0.02), on(f, R + 0.002, -0.02), on(g, R + 0.002, -0.02), on(g, R - 0.024, -0.02)])
        // a pale line of mortar runs along the outside of the stones
        if (!foot)
          m.face(
            [
              on(f, R + RING - 0.002, 0.005),
              on(f, R + RING + 0.009, 0.005),
              on(g, R + RING + 0.009, 0.005),
              on(g, R + RING - 0.002, 0.005),
            ],
            MORTAR,
          )
        m.paint(p)
      }
    }
  const r = random(`arch35${c}`)
  for (let j = 0; j < last; j++) piece(joints[j], joints[j + 1], stone(STONES[tints[j]], r.range(0.98, 1.02)), false)
  // the feet: here the front belongs to the large stones over the columns
  piece(HALT, joints[0], feet[0], true)
  ;(rim(-FOOT, 0), rim(0, HALT))
  piece(joints[last], 180 - HALT, feet[1], true)
  ;(rim(180 - HALT, 180), rim(180, 180 + FOOT))
  // Pale mortar in the joints; the first and the last one run on to the middle between two arches. It lies a millimetre over the
  // stones: real gaps would let the light of the passage through.
  m.paint(MORTAR)
  joints.forEach((s, j) => {
    const [f, g] = [s - 0.19, s + 0.19],
      next = j === 0 ? (AXES[i + 1] === undefined ? L - c : (AXES[i + 1] - c) / 2) : (c - (AXES[i - 1] ?? -c)) / 2,
      out = j && j < last ? R + RING : next / Math.abs(Math.cos(s * RAD))
    m.face([on(f, R, 0.0095), on(f, out, 0.0095), on(g, out, 0.0095), on(g, R, 0.0095)])
    m.face([
      on(f, R - CUT - 0.0015, -t - 0.01),
      on(f, R - CUT - 0.0015, -0.014),
      on(g, R - CUT - 0.0015, -0.014),
      on(g, R - CUT - 0.0015, -t - 0.01),
    ])
  })
}
/** The large stone over a column. It carries the feet of the arches to both sides: below STOP a plain block, above it cut to their curves. */
function springer(m: Mesh, i: number) {
  const l = i ? AXES[i - 1] : null, // middles of the arches
    r = i < AXES.length ? AXES[i] : null,
    [d, k] = [0.008, Math.cos(HALT * RAD) * R],
    x0 = l === null ? 0 : l + R - CUT,
    x1 = r === null ? L : r - R + CUT,
    [y0, y1] = [l === null ? 0 : l + k, r === null ? L : r - k],
    mid = l === null ? 0 : r === null ? L : (l + r) / 2,
    ring: V2[] = [
      [y0, STOP],
      [y1, STOP],
    ]
  m.paint(stone(STONES[FEET[i]]))
  F.panel(m, x0, SLAB - 0.005, x1, STOP, d)
  if (r !== null) {
    const a = (180 - ARCHES[i].joints[ARCHES[i].joints.length - 1]) * RAD
    ring.push([r - Math.cos(a) * R, SPRING + Math.sin(a) * R], [mid, SPRING + (r - mid) * Math.tan(a)])
    m.face([F.at(x1, SLAB - 0.005, d), F.at(x1, SLAB - 0.005, -t - 0.01), F.at(x1, STOP, -t - 0.01), F.at(x1, STOP, d)])
    m.face([F.at(y1, STOP, d), F.at(x1, STOP, d), F.at(x1, STOP, -0.025), F.at(y1, STOP, -0.025)])
  } else ring.push([L, SPRING + (L - l!) * Math.tan(ARCHES[i - 1].joints[0] * RAD)])
  if (l !== null) {
    const a = ARCHES[i - 1].joints[0] * RAD
    ring.push([l + Math.cos(a) * R, SPRING + Math.sin(a) * R])
    m.face([F.at(x0, SLAB - 0.005, -t - 0.01), F.at(x0, SLAB - 0.005, d), F.at(x0, STOP, d), F.at(x0, STOP, -t - 0.01)])
    m.face([F.at(x0, STOP, d), F.at(y0, STOP, d), F.at(y0, STOP, -0.025), F.at(x0, STOP, -0.025)])
  }
  m.face(ring.map(q => F.at(...q, d)))
}

// ---- windows ---------------------------------------------------------------------------------------------
/** White window of two sashes (or one) with small panes. The stone jambs lean inwards. Origin: middle of the lower edge of the opening. */
function pane(w: number, h: number, sashes: 1 | 2, rows: number, seed: number, jamb: string, fine: boolean): Win {
  const part = new Part(),
    m = part.m,
    a = w / 2,
    look = {
      w,
      h,
      sill: 0,
      sashes,
      transom: 0,
      bars: [2, rows] as [number, number],
      frame: WHITE,
      fw: 0.072,
      deep: 0.25,
      arch: 0,
      room: 'office' as const,
    },
    ring: V2[] = [
      [-a, 0],
      [a, 0],
      [a, h],
      [-a, h],
    ],
    s = random(`w35${seed}`)()
  if (!fine) {
    part.panes.add(F, -a, 0, a, h, 0.03, { ...look, fw: 0.1 }, 0.5)
    return { part, ring }
  }
  const lean = 0.05,
    deep = -0.165,
    b = a - lean,
    q = (u: number, v: number, d: number) => F.at(u, v, d),
    white = (k: number): Paint => ({ mat: 'paint', tint: WHITE, k })
  m.paint(stone(jamb, 0.96))
  m.face([q(-a, 0, FLUSH), q(-a, h, FLUSH), q(-b, h, deep), q(-b, 0, deep)].reverse())
  m.face([q(a, 0, FLUSH), q(b, 0, deep), q(b, h, deep), q(a, h, FLUSH)].reverse())
  m.face([q(-a, h, FLUSH), q(-b, h, deep), q(b, h, deep), q(a, h, FLUSH)])
  part.panes.add(F, -b - 0.004, 0.04, b + 0.004, h - 0.042, deep, look, s)
  // The board in the head of the window lies in the shade of the lintel. The game tests shade too far from the wall to see that.
  m.face([q(-b, h - 0.067, -0.13), q(b, h - 0.067, -0.13), q(b, h, -0.13), q(-b, h, -0.13)], white(0.52))
  m.face([q(-b, h - 0.067, deep), q(b, h - 0.067, deep), q(b, h - 0.067, -0.13), q(-b, h - 0.067, -0.13)], white(0.45))
  if (sashes === 2) {
    // where the sashes meet, a post stands out
    const [e, d] = [0.06, -0.135]
    F.panel(m, -e, 0.06, e, h - 0.067, d, white(1))
    m.face([q(-e, 0.06, deep), q(-e, 0.06, d), q(-e, h - 0.067, d), q(-e, h - 0.067, deep)], white(0.9))
    m.face([q(e, 0.06, d), q(e, 0.06, deep), q(e, h - 0.067, deep), q(e, h - 0.067, d)])
  }
  // Weather board and metal sill. The metal falls steeply, so that its front edge lies lower than the joint of the stones;
  // from the street one sees the white board right down to it.
  F.panel(m, -b - 0.01, 0, b + 0.01, 0.062, -0.115, white(1))
  m.face([q(-b - 0.01, 0.062, -0.115), q(b + 0.01, 0.062, -0.115), q(b + 0.01, 0.07, deep), q(-b - 0.01, 0.07, deep)])
  F.panel(m, -a + 0.006, -0.06, a - 0.006, 0.001, FLUSH + 0.002, white(0.97))
  F.panel(m, -a + 0.006, -0.026, a - 0.006, -0.019, FLUSH + 0.004, SHADE)
  m.paint(SHEET)
  m.face([q(-a, 0, FLUSH), q(a, 0, FLUSH), q(b, 0.012, deep), q(-b, 0.012, deep)])
  F.block(m, -a - 0.03, -0.103, a + 0.03, -0.058, 0, 0.055, SHEET)
  // its ends are turned up beside the jambs
  for (const e of [-1, 1]) F.panel(m, e * (a + 0.0155) - 0.0155, -0.06, e * (a + 0.0155) + 0.0155, -0.012, 0.05)
  part.stain('sill', F, -a - 0.05, -0.55, a + 0.05, -0.1, 0.3)
  return { part, ring }
}

// ---- flush stones ------------------------------------------------------------------------------------------
/** All the stones that lie flush in the plaster, each on a bed of pale mortar that shows in the joints. */
function stones(m: Mesh) {
  const e = 0.0035
  for (const [v0, v1, us, tints] of ROWS)
    for (let i = 0; i < tints.length; i++) {
      if (tints[i] === ' ') continue
      const [first, last] = [!i || tints[i - 1] === ' ', i + 1 === tints.length || tints[i + 1] === ' ']
      if (first) {
        const n = tints.indexOf(' ', i)
        F.panel(m, us[i], v0, us[n < 0 ? tints.length : n], v1, 0.005, MORTAR)
      }
      F.panel(m, us[i] + (first ? 0 : e), v0 + e, us[i + 1] - (last ? 0 : e), v1 - e, FLUSH, stone(STONES[tints[i]]))
    }
  for (const [v, u0, u1] of LINES) F.panel(m, u0, v - 0.012, u1, v + 0.005, 0.0085, SHADE)
  for (const v of [4.93, 6.05, 8.18, 9.345]) F.panel(m, 0, v, 0.85, v + 0.86, 0.003, DIRTY)
}

// ---- mouldings -------------------------------------------------------------------------------------------
/** Points [out of the wall, up], from below. A 1 behind a point says that the strip which begins there lies in a hollow and is black. */
type Profile = readonly (readonly [out: number, up: number, black?: 1])[]
const /** Lower string course; its upper edge lies at 0. */
  STRING: Profile = [
    [0, -0.2, 1],
    [0.012, -0.196],
    [0.012, -0.186],
    [0.031, -0.157],
    [0.053, -0.142, 1],
    [0.044, -0.13],
    [0.06, -0.129],
    [0.06, -0.112],
    [0.067, -0.106],
    [0.088, -0.062, 1],
    [0.108, -0.043],
    [0.116, -0.04],
    [0.116, -0.018, 1],
    [0.1, -0.014, 1],
    [0.1, 0],
  ],
  /** The upper one, simpler, because nobody comes near it. */
  STRING2: Profile = [
    [0, -0.15, 1],
    [0.014, -0.146],
    [0.03, -0.12],
    [0.053, -0.106, 1],
    [0.05, -0.094],
    [0.067, -0.08],
    [0.088, -0.046, 1],
    [0.112, -0.03],
    [0.116, -0.013, 1],
    [0.1, 0],
  ],
  STRIP: Profile = [
    [0.1, -0.004],
    [0.146, -0.008],
    [0.15, 0.014],
    [0, 0.03],
  ],
  /** The moulding that runs up the slopes and turns level at the shoulders, from its inner edge to the outer one. */
  RAKE: Profile = [
    [0, -0.2, 1],
    [0.01, -0.192],
    [0.01, -0.118],
    [0.04, -0.068, 1],
    [0.034, -0.053],
    [0.075, -0.05],
    [0.078, -0.004],
    [0.06, 0],
  ],
  /** What stands above it at the shoulders and goes round their ends. */
  SHOULDER: Profile = [
    [0, 0],
    [0.088, 0],
    [0.106, 0.018],
    [0.115, 0.04, 1],
    [0.105, 0.05],
    [0.14, 0.051],
    [0.14, 0.066],
  ],
  LID: Profile = [
    [0.12, 0.062],
    [0.188, 0.062],
    [0.188, 0.036],
    [0.2, 0.036],
    [0.2, 0.074],
    [0, 0.086],
  ],
  KNEELER: Profile = [
    [0, 0, 1],
    [0.022, 0.006],
    [0.06, 0.022],
    [0.1, 0.06],
    [0.122, 0.082, 1],
    [0.108, 0.094],
    [0.122, 0.096],
    [0.122, 0.118],
  ],
  COVER: Profile = [
    [0.1, 0.116],
    [0.19, 0.116],
    [0.19, 0.11],
    [0.2, 0.11],
    [0.2, 0.142],
    [0, 0.15],
  ],
  CAP: Profile = [
    [0, 0, 1],
    [0.014, 0.012],
    [0.014, 0.058],
    [0.021, 0.073, 1],
    [0.012, 0.082],
    [0.05, 0.112, 1],
    [0.044, 0.134],
    [0.08, 0.136],
    [0.08, 0.162],
  ]
/** From far away a moulding is a single slanting face. */
const low = (l: Profile): V2[] => [
  [l[0][0], l[0][1]],
  [Math.max(...l.map(q => q[0])), l[l.length - 1][1]],
]
/** Hands on a profile in pieces of one colour. */
function pieces(l: Profile, p: Paint, fine: boolean, draw: (l: V2[], p: Paint) => void) {
  if (!fine) return draw(low(l), p)
  for (let i = 0; i + 1 < l.length;) {
    let j = i + 1
    while (j + 1 < l.length && l[j][2] === l[i][2]) j++
    draw(
      l.slice(i, j + 1).map((q): V2 => [q[0], q[1]]),
      l[i][2] ? SOOT : p,
    )
    i = j
  }
}
/** String course over the whole front with a cover of dark metal. */
function belt(out: Part, v: number, l: Profile, p: Paint, fine: boolean) {
  const line: V2[] = [
    [0, v],
    [END, v],
  ]
  pieces(l, p, fine, (q, c) => mould(out.m, F, line, q, c))
  if (!fine) return
  mould(
    out.m,
    F,
    line,
    STRIP.map((q): V2 => [q[0], q[1]]),
    SHEET,
  )
  const side = [...l, ...STRIP].map((q): V2 => [q[0], q[1]])
  out.m.face(
    side.map(q => F.at(0, v + q[1], q[0])),
    p,
  )
  out.m.face(side.map(q => F.at(END, v + q[1], q[0])).reverse())
  out.stain('ledge', F, 0, v + l[0][1] - 0.9, END, v + l[0][1], 0.3)
}
/** Moulding along a path in the plan, with stone below and sheet metal on top. */
function crownpiece(m: Mesh, path: V2[], z: number, body: Profile, lid: Profile, p: Paint, metal: Paint, fine: boolean) {
  pieces(body, p, fine, (q, c) => sweep(m, path, q, z, c, false, false))
  sweep(
    m,
    path,
    (fine ? lid : lid.slice(-2)).map((q): V2 => [q[0], q[1]]),
    z,
    metal,
    false,
    false,
  )
}
/** One slope of the gable: the moulding in stones, and the copper on its edge with bent-over front, seams and studs. */
function slope(out: Part, right: boolean, fine: boolean) {
  const m = out.m,
    side = right ? RIGHT : LEFT,
    // from its foot to the shoulder, and level to the inner end of the shoulder
    inner = right ? 5.125 : 3.515,
    line = (v0: number, v1: number): V2[] => (right ? [side(v1), side(v0)] : [side(v0), side(v1)]),
    metal = GREEN,
    corner: V2[] = right ? [[inner, HIP], side(HIP), side(16.2)] : [side(16.2), side(HIP), [inner, HIP]]
  if (!fine) {
    mould(
      m,
      F,
      right ? [[inner, HIP], side(HIP), side(KNEE)] : [side(KNEE), side(HIP), [inner, HIP]],
      [
        [0, -0.2],
        [0.09, 0],
      ],
      stone(RAKED),
    )
    mould(
      m,
      F,
      line(KNEE, HIP),
      [
        [0.11, 0.005],
        [-T - 0.03, 0.005],
      ],
      metal,
    )
    return
  }
  const r = random(`slope35${right}`),
    // a stone ends at the top of every tooth
    cuts = [KNEE, 12.98, 13.5, 14.05, 14.58, 15.11, 15.65, 16.2],
    run = (l: V2[], k: number) => pieces(RAKE, stone(RAKED, k), true, (q, c) => mould(m, F, l, q, c))
  for (let i = 0; i + 1 < cuts.length; i++) run(line(cuts[i] + 0.003, cuts[i + 1] - 0.003), r.range(0.94, 1.06))
  run(corner, 1)
  // the end of the level piece, seen from the middle of the front
  sweep(
    m,
    right
      ? [
          [inner, 0.01],
          [inner, 0],
          [inner + 0.03, 0],
        ]
      : [
          [inner - 0.03, 0],
          [inner, 0],
          [inner, 0.01],
        ],
    RAKE.map((q): V2 => [q[0], q[1]]),
    HIP,
    stone(RAKED),
    false,
    false,
  )
  // copper: a fold in front, the sheet over the whole wall, a small step at every seam
  const seams = [KNEE, 14.17, 14.914, 15.752, 16.604, HIP - 0.045]
  seams.unshift(13.33)
  seams.sort((a, b) => a - b)
  for (let i = 0; i + 1 < seams.length; i++) {
    const lift = 0.012 + 0.005 * ((seams.length - i) % 2)
    mould(
      m,
      F,
      line(seams[i], seams[i + 1]),
      [
        [0.07, -0.024],
        [0.108, -0.03],
        [0.111, lift],
        [-T - 0.03, lift],
        [-T - 0.03, -0.03],
      ],
      metal,
    )
  }
  // studs in two rows, a pair below every seam and one in the middle of every sheet
  m.paint({ mat: 'copper', tint: '#93bdaf' })
  const [a, b] = [side(KNEE), side(HIP)],
    len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    up: V2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len],
    off: V2 = right ? [up[1], -up[0]] : [-up[1], up[0]]
  for (let i = 0; i + 1 < seams.length; i++)
    for (const v of [(seams[i] + seams[i + 1]) / 2, seams[i + 1] - 0.075])
      for (const d of [0.02, -0.2]) {
        const c = side(v),
          p = (x: number, y: number, h: number) => F.at(c[0] + up[0] * x + off[0] * h, c[1] + up[1] * x + off[1] * h, d + y),
          l = [p(-0.026, 0, 0.012), p(0, 0.026, 0.012), p(0.026, 0, 0.012), p(0, -0.026, 0.012)]
        l.forEach((q, j) => {
          const f = [q, l[(j + 1) % 4], p(0, 0, 0.034)]
          m.face(right ? f.reverse() : f)
        })
      }
}
function teeth(m: Mesh, right: boolean) {
  // inner edge of the moulding
  const edge = (v: number) => (right ? RIGHT(v)[0] - 0.225 : LEFT(v)[0] + 0.225)
  for (const [u, v0, v1, tint] of TEETH[+right]) {
    const l: V2[] = right
      ? [
          [u, v0],
          [edge(v0), v0],
          [edge(v1), v1],
          [u, v1],
        ]
      : [
          [edge(v0), v0],
          [u, v0],
          [u, v1],
          [edge(v1), v1],
        ]
    m.face(
      l.map(q => F.at(...q, FLUSH)),
      stone(STONES[tint]),
    )
    if (v0 > KNEE) F.panel(m, Math.min(u, edge(v0)), v0 - 0.013, Math.max(u, edge(v0)), v0 + 0.001, 0.0085, SHADE)
    F.panel(m, u - 0.004, v0, u + 0.004, v1, 0.0085, MORTAR)
  }
}

// ---- the block on top --------------------------------------------------------------------------------------
/** Plate with a given outline, counter-clockwise, from d0 to d1. */
function plate(m: Mesh, l: V2[], d0: number, d1: number, p: Paint) {
  m.paint(p)
  m.face(l.map(q => F.at(...q, d1)))
  l.forEach((q, i) => {
    const e = l[(i + 1) % l.length]
    m.face([F.at(...q, d1), F.at(...q, d0), F.at(...e, d0), F.at(...e, d1)])
  })
}
function crown(m: Mesh, fine: boolean) {
  const [a, b, top] = CROWN,
    round: V2[] = [
      [a, 0],
      [b, 0],
      [b, T],
      [a, T],
    ]
  pieces(CAP, CAPSTONE, fine, (q, c) => sweep(m, round, q, top, c, true))
  F.block(m, a - 0.113, top + 0.16, b + 0.131, top + 0.2, -T - 0.11, 0.12, SHEET)
  m.face([
    F.at(b + 0.131, top + 0.16, -T - 0.11),
    F.at(a - 0.113, top + 0.16, -T - 0.11),
    F.at(a - 0.113, top + 0.2, -T - 0.11),
    F.at(b + 0.131, top + 0.2, -T - 0.11),
  ])
  // the shield: what was carved on it is left out, its maker is not known
  const half = (s: number): V2[] =>
      [
        [0.205, 17.33],
        [0.36, 17.47],
        [0.43, 17.66],
        [0.447, 17.9],
        [0.462, 18.13],
        [0.44, 18.43],
      ].map(([x, y]): V2 => [4.345 + s * x, y]),
    shield: V2[] = [[4.345, 17.25], ...half(1), [4.58, 18.385], [4.36, 18.37], [4.12, 18.385], ...half(-1).reverse()]
  if (!fine) {
    F.panel(m, a, 16.64, b, top, 0.01, stone(HEAD))
    m.face(
      shield.filter((_, i) => i % 2 === 0 || i === 6 || i === 10).map(q => F.at(...q, 0.03)),
      stone(HEAD, 0.95),
    )
    return
  }
  // one block has been mended with a yellower stone
  F.panel(m, 3.385, 17.71, 3.83, 17.88, FLUSH + 0.003, stone('#b8a685'))
  // the dark gap round the lower edge of the shield
  m.face(
    shield.map(q => F.at(q[0], q[1] - 0.016, FLUSH + 0.004)),
    SHADE,
  )
  plate(m, shield, 0, 0.042, stone('#b2a289'))
  const over: V2[] = [
    [3.84, 18.1],
    [3.925, 18.42],
    [4.12, 18.395],
    [4.36, 18.38],
    [4.58, 18.395],
    [4.77, 18.42],
    [4.865, 18.1],
  ]
  mould(
    m,
    F,
    over,
    [
      [0.03, -0.03],
      [0.1, -0.03],
      [0.1, 0.012],
      [0, 0.02],
    ],
    SHEET,
  )
}

/** The jeweller's shop. On the shelves most of the busts give way to small cases, as they cost ten times as many triangles and stand far behind the glass. */
function jeweller(out: Part, fine: boolean) {
  const shell = new Part()
  shop(
    shell,
    {
      L,
      D,
      top: TOP,
      wall: { mat: 'plaster', tint: '#c9c4b8' },
      base: { mat: 'stone', tint: '#4f4b47' },
      goods: 'schmuck',
      seed: 35,
      depth: DEEP,
      bays: [
        { u0: 0.35, u1: 2.95, kind: 'glass', v0: 0.42, v1: 2.86 },
        { u0: 3.4, u1: 5.2, kind: 'door', v1: 2.86 },
        { u0: 5.6, u1: 8.1, kind: 'glass', v0: 0.42, v1: 2.86 },
      ],
    },
    fine,
  )
  for (const { part } of shell.uses) {
    const r = random('cases35'),
      cases = new Part(),
      shelf = part.uses.filter(u => u.at[1] > D + DEEP - 0.3 && u.at[2] < 2)
    if (!shelf.length) continue
    part.uses = part.uses.filter(u => (shelf.includes(u) ? r() < 0.1 : u.at[2] !== 0.77 || r() < 0.3))
    for (const { at } of shelf) {
      if (part.uses.some(u => u.at === at)) continue
      const h = r.range(0.05, 0.17),
        w = r.range(0.1, 0.2)
      box(cases.m, at, w, 0.12, h, r.range(-0.2, 0.2), {
        mat: 'paint',
        tint: ['#27324a', '#d8d0c0', '#5a2430', '#c9c4ba'][Math.floor(r() * 4)],
      })
      if (r() < 0.5) box(cases.m, [at[0], at[1], at[2] + h], 0.03, 0.03, 0.02, 0.6, { mat: 'metal', tint: '#d8a93f' })
    }
    part.put(shine(cases), [0, 0, 0])
    // the necks of the shared busts are open at the top, and one looks down on them
    for (const { part: q } of part.uses) {
      const top = q.m.pos.subarray(0, q.m.verts * 3).reduce((h, v, i) => (i % 3 === 2 ? Math.max(h, v) : h), 0)
      if (Math.abs(top - 0.32) > 1e-4) continue
      const from = q.m.verts
      q.m.face(
        Array.from({ length: 10 }, (_, i): V3 => [Math.cos(i * 36 * RAD) * 0.035, Math.sin(i * 36 * RAD) * 0.033, 0.318]),
        { mat: 'paint', tint: '#c9c3b8' },
      )
      shine(q, from)
    }
  }
  out.put(shell, [0, 0, 0])
}

// ---- the house -------------------------------------------------------------------------------------------
export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    // a little wider than the arch in front, so that no corner of the inner wall shows under it
    under: Arch[] = AXES.map(c => ({ u0: c - R + CUT - 0.007, u1: c + R - CUT + 0.007, spring: SPRING }))
  // ---- ground floor
  passage(out, { L, arches: under, t, D, top: TOP }, fine)
  jeweller(out, fine)
  for (const u of COLUMNS) column(out, u, fine)
  // the blocks between slab and arches, towards the passage and in the arches
  const back0 = (u0: number, u1: number) =>
    m.face([F.at(u1, SLAB, -t), F.at(u0, SLAB, -t), F.at(u0, SPRING, -t), F.at(u1, SPRING, -t)], PALE)
  if (fine) [0, ...AXES.map(c => c + R - CUT)].forEach((u, i) => back0(u, [...AXES.map(c => c - R + CUT), L][i]))

  // ---- the wall
  const large = pane(WIDE, 1.97, 2, 6, 1, FRAME, fine),
    second = pane(WIDE, 2.02, 2, 6, 2, FRAME, fine),
    third = pane(1.265, 1.807, 2, 5, 3, FRAME, fine),
    small = pane(0.552, 0.865, 1, 2, 4, FRAME, fine),
    spots: Spot[] = [
      ...row(large, STOREYS[0][0], AT),
      ...row(second, STOREYS[1][0], AT),
      ...row(third, 11.46, [3.57, 5.05]),
      { u: 4.336, v: 14.79, win: small },
    ],
    n = fine ? 14 : 6,
    // along the arches the plaster ends under the middle of their stones
    r = fine ? R + RING / 2 : R - CUT,
    feet = AXES.flatMap((c): V2[] => [
      [c - r, SLAB],
      ...Array.from({ length: n + 1 }, (_, i): V2 => [c - Math.cos((i * Math.PI) / n) * r, SPRING + Math.sin((i * Math.PI) / n) * r]),
      [c + r, SLAB],
    ]),
    [a, b, top] = CROWN,
    gable: V2[] = [
      [END, KNEE],
      RIGHT(KNEE),
      RIGHT(HIP),
      [b, HIP],
      [b, top + 0.02],
      [a, top + 0.02],
      [a, HIP],
      LEFT(HIP),
      LEFT(KNEE),
      [0, KNEE],
    ]
  front(out, [[0, SLAB], ...feet, [L, SLAB], [L, BELT + 0.1], [END, BELT + 0.1], ...gable], WALL, spots, fine)
  back(m, [[END, 10.5], ...gable, [0, 10.5]], T, WALL)
  edges(
    m,
    [
      [END, 10.5],
      [END, KNEE],
    ],
    T,
    WALL,
  )
  edges(
    m,
    [
      [b, HIP],
      [b, top],
    ],
    T,
    stone(HEAD),
  )
  edges(
    m,
    [
      [a, top],
      [a, HIP],
    ],
    T,
    stone(HEAD),
  )
  edges(
    m,
    [
      [0, KNEE],
      [0, 10.5],
    ],
    T,
    WALL,
  )
  // the slot at No 36
  m.face([F.at(END, BELT + 0.1, 0), F.at(END, BELT + 0.1, -SLOT), F.at(END, 10.6, -SLOT), F.at(END, 10.6, 0)], WALL)
  F.panel(m, END - 0.01, BELT + 0.05, L, 12, -SLOT, { mat: 'plaster', tint: '#6f675b' })
  m.face([F.at(L - 0.004, BELT + 0.1, -SLOT), F.at(L - 0.004, BELT + 0.1, 0), F.at(L - 0.004, 12, 0), F.at(L - 0.004, 12, -SLOT)], {
    mat: 'plaster',
    tint: '#8f8778',
  })

  // ---- string courses
  belt(out, 4.69, STRING, BELTS[0], fine)
  belt(out, 11.195, STRING2, BELTS[1], fine)

  // ---- stone
  if (fine) {
    AXES.forEach((_, i) => archOf(m, i))
    COLUMNS.forEach((_, i) => springer(m, i))
    stones(m)
    teeth(m, false)
    teeth(m, true)
    // ends of tie rods
    for (const [u, v] of [
      [0.595, 12.1],
      [8.02, 12.09],
    ])
      plate(
        m,
        Array.from({ length: 10 }, (_, i): V2 => [u + Math.cos(i * 36 * RAD) * 0.05, v + Math.sin(i * 36 * RAD) * 0.05]),
        0,
        0.03,
        { mat: 'metal', tint: '#8d8a83' },
      )
  } else {
    for (const [lo, hi] of [
      [4.72, 7.115],
      [7.98, 10.403],
    ])
      F.panel(m, 0.85, lo, 7.74, hi, 0.01, stone(FRAME))
    F.panel(m, 2.74, 11.2, 5.87, 13.46, 0.01, stone(STONES.m))
  }

  // ---- gable
  crownpiece(
    m,
    [
      [0, 0],
      [0.91, 0],
      [0.91, 0.01],
    ],
    12.26,
    KNEELER,
    COVER,
    KNEELERS,
    SHEET,
    fine,
  )
  crownpiece(
    m,
    [
      [7.69, 0.01],
      [7.69, 0],
      [END - 0.06, 0],
      [END - 0.06, T],
    ],
    12.26,
    KNEELER,
    COVER,
    KNEELERS,
    SHEET,
    fine,
  )
  if (fine)
    m.face(
      [...KNEELER, [0.2, 0.118], [0.2, 0.142], [0, 0.15]].map(q => F.at(0, 12.26 + q[1]!, q[0]!)),
      KNEELERS,
    )
  F.block(m, 0, KNEE - 0.02, LEFT(KNEE)[0] + 0.02, KNEE, -T, 0.01, SHEET)
  F.block(m, RIGHT(KNEE)[0] - 0.02, KNEE - 0.02, END, KNEE, -T, 0.01, SHEET)
  slope(out, false, fine)
  slope(out, true, fine)
  crownpiece(
    m,
    [
      [a, T],
      [a, 0],
      [3.515, 0],
      [3.515, 0.01],
    ],
    HIP,
    SHOULDER,
    LID,
    SHOULDERS,
    SHEET,
    fine,
  )
  crownpiece(
    m,
    [
      [5.125, 0.01],
      [5.125, 0],
      [b, 0],
      [b, T],
    ],
    HIP,
    SHOULDER,
    LID,
    SHOULDERS,
    SHEET,
    fine,
  )
  crown(m, fine)

  // ---- roof: on the planes of the body behind, in front a little lower, because it stays under the edge of the gable
  roof(
    out,
    {
      left: [
        [0, T + 0.03, 11.2],
        [-0.01, 3.61, 11.42],
      ],
      ridge: [
        [4.28, T + 0.03, 17.9],
        [4.28, 3.52, 18.21],
      ],
      right: [
        [L, T + 0.03, 11.2],
        [8.57, 3.41, 11.43],
      ],
      tile: ROOF,
    },
    fine,
  )
  m.face(
    [
      [4.4, T + 0.03, 17.87],
      [L, T + 0.03, 11.35],
      [8.57, 3.41, 11.58],
      [4.4, 3.52, 18.18],
    ],
    NORTH,
  )
  // and the same slope of the house behind
  m.face([
    [4.4, 3.52, 18.17],
    [8.57, 3.41, 11.58],
    [8.29, 21.03, 11.87],
    [8.26, 22.73, 11.9],
    [8.23, 24.45, 11.93],
    [8.15, 25.45, 12.05],
    [4.28, 25.32, 18.17],
  ])
  if (fine) {
    spout(out)
    // a spotlight between every two arches; the arms do not lie quite straight
    for (const [u, v, turn] of [
      [2.955, 2.885, -0.03],
      [5.665, 2.905, -0.06],
    ])
      out.on(F, spotlight(turn), u, v)
    letters(m, 'JUWELIER SCHULZE WIERLING', { u: 4.31, v: 3.905, h: 0.27, d: 0.024, face: GOLD, shade: SHADE })
    // a second small blue plate hangs askew on the right foot; its writing cannot be read on any photo
    const tilt = (x: number, y: number, d: number) => F.at(8.25 + x * 0.966 - y * 0.259, 2.515 + x * 0.259 + y * 0.966, d)
    m.face([tilt(-0.045, -0.06, 0.014), tilt(0.045, -0.06, 0.014), tilt(0.045, 0.06, 0.014), tilt(-0.045, 0.06, 0.014)], {
      mat: 'paint',
      tint: '#46598c',
    })
    for (const y of [-0.025, 0.02])
      m.face([tilt(-0.03, y, 0.016), tilt(0.03, y, 0.016), tilt(0.03, y + 0.012, 0.016), tilt(-0.03, y + 0.012, 0.016)], {
        mat: 'paint',
        tint: '#c8ccd6',
      })
  } else name(out, 'JUWELIER SCHULZE WIERLING', 4.31, 4.04, 5.6, 0.36, '#94702f', 0.012)
  out.on(F, lampOf(fine), 0.03, 3.45)
  out.signs.push({ text: '35', at: F.at(0.36, 2.56, 0.014), bearing: 180, w: 0.14, h: 0.18, kind: 'number' })
  hangBoard(out, 'Schulze Wierling', 4.31, 2.1, TOP, { w: 1.7, h: 0.42, bg: { mat: 'lacquer', tint: '#7a2118' }, fg: '#e2c49c' }, fine)
  return out
}

/** Rain pipe at No 36: a square hopper, a square pipe down the slot, which bends forward over the first string course, and a round one before the column. */
function spout(out: Part) {
  const m = out.m,
    u = 8.465,
    duct = (w: number, th: number, path: V2[]) => {
      for (let i = 0; i + 1 < path.length; i++) {
        const [[v0, d0], [v1, d1]] = [path[i], path[i + 1]]
        m.face([F.at(u - w, v0, d0), F.at(u + w, v0, d0), F.at(u + w, v1, d1), F.at(u - w, v1, d1)])
        m.face([F.at(u - w, v0, d0 - th), F.at(u - w, v0, d0), F.at(u - w, v1, d1), F.at(u - w, v1, d1 - th)])
        m.face([F.at(u + w, v0, d0), F.at(u + w, v0, d0 - th), F.at(u + w, v1, d1 - th), F.at(u + w, v1, d1)])
      }
    }
  m.paint(PIPE)
  const ring = (w: number, d: number, v: number): [V2[], number] => [
    [
      [u - w, -d],
      [u + w, -d],
      [u + w, 0.1],
      [u - w, 0.1],
    ],
    v,
  ]
  stack(
    m,
    [ring(0.07, 0, 11.48), ring(0.135, 0.13, 11.7), ring(0.135, 0.13, 11.87), ring(0.15, 0.145, 11.875), ring(0.15, 0.145, 11.9)],
    PIPE,
  )
  duct(0.066, 0.11, [
    [4.24, 0.13],
    [4.42, 0.17],
    [4.66, 0.27],
    [5.07, 0.005],
    [11.5, 0.005],
  ])
  m.face([F.at(u - 0.066, 4.24, 0.02), F.at(u + 0.066, 4.24, 0.02), F.at(u + 0.066, 4.24, 0.13), F.at(u - 0.066, 4.24, 0.13)])
  duct(0.073, 0.125, [
    [5.03, 0.04],
    [5.09, 0.013],
  ])
  tube(m, [F.at(u, 4.26, 0.075), F.at(u, -0.1, 0.075)], 0.052, 9)
  for (const v of [4.16, 1.95, 0.35])
    lathe(
      m,
      F.at(u, v, 0.075),
      [
        [0.052, 0],
        [0.066, 0.006],
        [0.066, 0.05],
        [0.052, 0.056],
      ],
      9,
    )
}
/** Spotlight on the plaster: a flat box, a level arm a metre long and a cup with a round bottom at its end, `turn` to the side. */
function spotlight(turn: number): Part {
  const out = new Part(),
    m = out.m
  F.block(m, -0.06, -0.128, 0.06, 0.128, 0, 0.075, IRON)
  tube(m, [F.at(0.03, -0.075, 0.07), F.at(turn * 0.95, -0.06, 0.98)], 0.008, 4)
  lathe(
    m,
    F.at(turn, -0.143, 1.02),
    [
      [0.001, 0],
      [0.028, 0.008],
      [0.046, 0.034],
      [0.05, 0.065],
      [0.05, 0.137],
      [0.001, 0.137],
    ],
    9,
  )
  return out
}

export default landmark({
  title: 'Prinzipalmarkt 35',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Prinzipalmarkt35_Osthues_IMG_0410a.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2017_--_6882.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_35_--_2022_--_5131.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_35_--_2020_--_0237.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Prinzipalmarkt_7737.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt,_Giebel_--_2019_--_3567.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt,_Arkaden_--_2019_--_3579.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt,_Arkaden_--_2025_--_2018.jpg',
    'Geobasis NRW: building models and terrain',
  ],
  ...site([235.84, 226.38], [238.85, 234.41], 61.02),
  build: ({ fine }) => build(fine),
})
