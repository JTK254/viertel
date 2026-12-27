// Druffelscher Hof, what one meets at arm's length: the double stairs with their two lamps, the wrought-iron rails, the door,
// the balcony on its brackets, sills, cellar grilles. Measures come from three photos whose cameras were solved together.
//
// Coordinates are those of the front: x from the left end of the middle bay in the survey, y < 0 out to the street, z above the pavement.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, mitres, tube } from '../../../../../kit/shapes.ts'
import { F, reveal, rosetteOf } from './markt-parts.ts'

/** The axis of the whole house. */
export const XC = 3.98
/** The middle bay stands this far before the brick of the wings. */
export const MID = 0.11
export const STONE: Paint = { mat: 'stone', tint: '#bcab8c' },
  BLOCKS: Paint = { mat: 'dressed', tint: '#b9a98a' },
  FOOT: Paint = { mat: 'dressed', tint: '#b0a184' },
  DULL: Paint = { mat: 'stone', tint: '#a18c72' }, // sills, grey-brown from rain
  SOOT: Paint = { mat: 'stone', tint: '#92785b' }, // the hollow under the string course, which never gets washed
  PLINTH: Paint = { mat: 'dressed', tint: '#705d48' },
  BRICK: Paint = { mat: 'brick', tint: '#8a5145' },
  UPRIGHT: Paint = { mat: 'brick', tint: '#804a3f', turn: true }, // bricks standing on end over every field
  STEP: Paint = { mat: 'stone', tint: '#7d766c' },
  WORN: Paint = { mat: 'stone', tint: '#989084' }, // edges that shoes and rain keep clean
  IRON: Paint = { mat: 'metal', tint: '#3b3e40' },
  SHEET: Paint = { mat: 'metal', tint: '#4b4d4d' },
  GREEN: Paint = { mat: 'copper', tint: '#6f8a7c' },
  WHITE: Paint = { mat: 'paint', tint: '#e3e1d9' }

/** A frame in steps around an opening that stands on `v0`: each entry is a flat strip from its own outline to the next one, at its own depth.
 *  The last entry is the opening itself, cut back to its depth. `from` is the depth of the wall around the first outline. */
export type Ring = readonly [half: number, top: number, d: number, p?: Paint]
export function frameIn(m: Mesh, u: number, v0: number, list: readonly Ring[], from: number) {
  let before = from
  list.forEach(([h, t, d, p], i) => {
    if (p) m.paint(p)
    if (Math.abs(before - d) > 0.001) {
      m.face([F.at(u - h, v0, before), F.at(u - h, v0, d), F.at(u - h, t, d), F.at(u - h, t, before)])
      m.face([F.at(u + h, v0, d), F.at(u + h, v0, before), F.at(u + h, t, before), F.at(u + h, t, d)])
      m.face([F.at(u - h, t, d), F.at(u + h, t, d), F.at(u + h, t, before), F.at(u - h, t, before)])
    }
    before = d
    const n = list[i + 1]
    if (!n) return
    const [k, s] = n
    m.face([F.at(u - h, v0, d), F.at(u - k, v0, d), F.at(u - k, s, d), F.at(u - h, t, d)])
    m.face([F.at(u - h, t, d), F.at(u - k, s, d), F.at(u + k, s, d), F.at(u + h, t, d)])
    m.face([F.at(u + k, v0, d), F.at(u + h, v0, d), F.at(u + h, t, d), F.at(u + k, s, d)])
  })
}
export const rect = (u0: number, v0: number, u1: number, v1: number): V2[] => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
]

/** Sill of three narrow steps under a sheet of metal, on request with the two groups of three drops of the ground floor. Origin: middle of its upper edge, on the wall. */
export function sillOf(half: number, drops: boolean): Part {
  const out = new Part(),
    m = out.m,
    l: V2[] = [
      [0, -0.2],
      [0.045, -0.185],
      [0.045, -0.13],
      [0.08, -0.12],
      [0.08, -0.065],
      [0.12, -0.055],
      [0.12, -0.014],
    ],
    run = (k: V2[], p: Paint, h: number) => {
      m.paint(p)
      for (let i = 0; i + 1 < k.length; i++)
        m.face([
          F.at(-h, k[i][1], k[i][0]),
          F.at(h, k[i][1], k[i][0]),
          F.at(h, k[i + 1][1], k[i + 1][0]),
          F.at(-h, k[i + 1][1], k[i + 1][0]),
        ])
    }
  run(l, DULL, half)
  m.face([...l, [0, -0.014] as V2].map(q => F.at(-half, q[1], q[0])))
  m.face([...l, [0, -0.014] as V2].map(q => F.at(half, q[1], q[0])).reverse())
  run(
    [
      [0.12, -0.014],
      [0.135, -0.014],
      [0.135, 0],
      [-0.24, 0.02],
    ],
    SHEET,
    half + 0.012,
  )
  if (drops)
    for (const s of [-1, 1])
      for (const k of [-1, 0, 1]) {
        const u = s * 0.77 + k * 0.072
        m.paint(STONE)
        m.face([F.at(u - 0.028, -0.285, 0.05), F.at(u + 0.028, -0.285, 0.05), F.at(u + 0.024, -0.2, 0.035), F.at(u - 0.024, -0.2, 0.035)])
        m.face([F.at(u - 0.028, -0.285, 0), F.at(u - 0.028, -0.285, 0.05), F.at(u - 0.024, -0.2, 0.035), F.at(u - 0.024, -0.2, 0)])
        m.face([F.at(u + 0.028, -0.285, 0.05), F.at(u + 0.028, -0.285, 0), F.at(u + 0.024, -0.2, 0), F.at(u + 0.024, -0.2, 0.035)])
        m.face([F.at(u - 0.028, -0.285, 0), F.at(u + 0.028, -0.285, 0), F.at(u + 0.028, -0.285, 0.05), F.at(u - 0.028, -0.285, 0.05)])
      }
  return out
}

/** Thin flat iron along a line drawn on the front, seen from both sides. */
function strip(m: Mesh, l: readonly V2[], half: number, y = 0) {
  const o = mitres(l, false)
  for (let i = 0; i + 1 < l.length; i++) {
    const q = (k: number, s: number, e: number): V3 => [l[k][0] + o[k][0] * half * s, y + e, l[k][1] + o[k][1] * half * s]
    m.face([q(i, 1, -0.004), q(i + 1, 1, -0.004), q(i + 1, -1, -0.004), q(i, -1, -0.004)])
    m.face([q(i, -1, 0.004), q(i + 1, -1, 0.004), q(i + 1, 1, 0.004), q(i, 1, 0.004)])
  }
}
/** Black lattice before a cellar window: uprights, and thin irons that cross to lozenges. Origin: middle of its lower edge. */
export function latticeOf(w: number, h: number): Part {
  const out = new Part(),
    m = out.m,
    n = Math.round(w / 0.25),
    c = w / n
  m.paint(IRON)
  const line = (a: V2, b: V2, r: number, d: number) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      [x, z] = [(-(b[1] - a[1]) / l) * r, ((b[0] - a[0]) / l) * r]
    m.face([F.at(a[0] - x, a[1] - z, d), F.at(b[0] - x, b[1] - z, d), F.at(b[0] + x, b[1] + z, d), F.at(a[0] + x, a[1] + z, d)])
  }
  for (let i = 0; i < n; i++) {
    const u = -w / 2 + (i + 0.5) * c
    line([u, 0], [u, h], 0.009, 0)
    line([u - c / 2, h * 0.12], [u + c / 2, h * 0.88], 0.006, 0.006)
    line([u - c / 2, h * 0.88], [u + c / 2, h * 0.12], 0.006, 0.01)
  }
  for (const v of [0.1, 0.9]) line([-w / 2, h * v], [w / 2, h * v], 0.009, 0.004)
  return out
}
/** Opening in the base with its grille and the window behind it. */
export function cellar(out: Part, u: number, w: number, v0: number, v1: number, d: number, p: Paint, grille: Part, seed: number) {
  reveal(out.m, rect(u - w / 2, v0, u + w / 2, v1), 0.14, p, d)
  out.on(F, grille, u, v0, d - 0.06)
  out.panes.add(
    F,
    u - w / 2,
    v0,
    u + w / 2,
    v1,
    -0.14,
    { w, h: v1 - v0, sill: 0, sashes: 2, transom: 0, bars: [1, 1], frame: '#d9d7cf', fw: 0.05, deep: 0.2, arch: 0, room: 'dark' },
    seed,
  )
}

// ---- wrought iron --------------------------------------------------------------------------------------
/** Heights above the floor: the two rails with the curls between them, where the arches begin, the hand rail. */
type Rail = { lo: number; hi: number; spring: number; top: number }
/** The pattern of the rails, `w` from bar to bar and climbing by `slope`: every arch spans two fields, so they cross like Gothic tracery. */
function railOf(w: number, slope: number, r: Rail) {
  const lift = (l: V2[]): V2[] => l.map(q => [q[0], q[1] + slope * q[0]]),
    bow = (from: number, to: number, n: number, shift = 0): V2[] =>
      lift(
        Array.from({ length: n + 1 }, (_, i): V2 => {
          const a = from + ((to - from) * i) / n
          return [shift + w - w * Math.cos(a), r.spring + (r.top - r.spring) * Math.sin(a)]
        }),
      ),
    part = (...l: V2[][]) => {
      const p = new Part()
      p.m.paint(IRON)
      for (const k of l) strip(p.m, k, 0.0065)
      return p
    },
    cell = part(
      lift([
        [w * 0.3, r.lo + (r.hi - r.lo) * 0.42],
        [w * 0.42, r.lo + 0.012],
        [w * 0.68, r.lo + (r.hi - r.lo) * 0.3],
        [w * 0.32, r.lo + (r.hi - r.lo) * 0.7],
        [w * 0.58, r.hi - 0.012],
        [w * 0.7, r.lo + (r.hi - r.lo) * 0.58],
      ]),
    )
  tube(
    cell.m,
    [
      [0, 0, r.lo],
      [0, 0, r.spring],
    ],
    0.0085,
    3,
    IRON,
  )
  return { cell, arch: part(bow(0, Math.PI, 6)), left: part(bow(Math.PI / 2, Math.PI, 3, -w)), right: part(bow(0, Math.PI / 2, 3)) }
}
/** A run of rail from `at` along x or, turned by a quarter, away from the wall. */
function run(out: Part, k: ReturnType<typeof railOf>, n: number, w: number, slope: number, at: V3, turn = 0) {
  const c = Math.cos(turn),
    s = Math.sin(turn),
    to = (i: number): V3 => [at[0] + c * i * w, at[1] + s * i * w, at[2] + slope * i * w]
  for (let i = 0; i < n; i++) {
    out.put(k.cell, to(i), turn)
    if (i < n - 1) out.put(k.arch, to(i), turn)
  }
  out.put(k.left, to(0), turn)
  out.put(k.right, to(n - 1), turn)
}

// ---- the stairs ----------------------------------------------------------------------------------------
const TOP = 1.36, // the landing
  RISE = 0.166,
  TREAD = 0.327,
  HALF = 1.36, // half the landing
  AXIS = 3.95, // of the stairs, a hand's breadth beside that of the door
  N = 8,
  OUT = 1.85 // from the brick to the street ends of the steps
const LAMP = 3.775 // from the axis to the lamps
/** Lamp on a slim post beside the lowest step: six panes that widen upwards under a flat hood. */
function lampOf(): Part {
  const out = new Part(),
    m = out.m,
    at = (i: number, r: number, z: number): V3 => [Math.cos((i / 6) * Math.PI * 2) * r, Math.sin((i / 6) * Math.PI * 2) * r, z]
  lathe(
    m,
    [0, 0, 0],
    [
      [0.075, -0.2],
      [0.075, 0.12],
      [0.046, 0.17],
      [0.042, 0.62],
      [0.052, 0.64],
      [0.036, 0.68],
      [0.033, 2.3],
      [0.055, 2.32],
      [0.055, 2.36],
      [0.028, 2.4],
      [0.045, 2.47],
      [0.115, 2.5],
      [0.115, 2.52],
    ],
    8,
    IRON,
  )
  lathe(
    m,
    [0, 0, 0],
    [
      [0.215, 2.95],
      [0.23, 2.955],
      [0.23, 2.985],
      [0.15, 3.05],
      [0.045, 3.08],
      [0.03, 3.12],
      [0.001, 3.14],
    ],
    6,
    IRON,
  )
  lathe(
    m,
    [0, 0, 0],
    [
      [0.03, 2.52],
      [0.045, 2.6],
      [0.045, 2.72],
      [0.001, 2.76],
    ],
    6,
    { mat: 'glow', tint: '#efe8d2', k: 0.8 },
  )
  for (let i = 0; i < 6; i++) {
    tube(m, [at(i, 0.108, 2.51), at(i, 0.208, 2.96)], 0.009, 3, IRON)
    out.clear.face([at(i, 0.104, 2.52), at(i + 1, 0.104, 2.52), at(i + 1, 0.204, 2.95), at(i, 0.204, 2.95)], 'plain')
    out.clear.face([at(i + 1, 0.1, 2.52), at(i, 0.1, 2.52), at(i, 0.2, 2.95), at(i + 1, 0.2, 2.95)], 'plain')
  }
  return out
}
export function stairs(out: Part, fine: boolean) {
  const m = out.m,
    hit = out.hit,
    wall = OUT - 0.06, // the wall under the steps lies a little behind their ends
    inside = MID,
    end = HALF + N * TREAD
  // to walk on: a landing between two ramps, and the rail that keeps one from falling
  hit.face([
    [AXIS - HALF, -OUT, TOP],
    [AXIS + HALF, -OUT, TOP],
    [AXIS + HALF, -inside, TOP],
    [AXIS - HALF, -inside, TOP],
  ])
  for (const s of [-1, 1]) {
    const [a, b] = [AXIS + s * HALF, AXIS + s * (end + 0.2)],
      r: V3[] = [
        [a, -OUT, TOP],
        [b, -OUT, -0.1],
        [b, -inside, -0.1],
        [a, -inside, TOP],
      ]
    hit.face(s > 0 ? r : r.reverse())
  }
  const guard: V2[] = [
    [AXIS - LAMP, -0.3],
    [AXIS + LAMP, -0.3],
    [AXIS + LAMP, 1.1],
    [AXIS + HALF, TOP + 0.96],
    [AXIS - HALF, TOP + 0.96],
    [AXIS - LAMP, 1.1],
  ]
  hit.face(guard.map(q => F.at(q[0], q[1], OUT)))
  hit.face([...guard].reverse().map(q => F.at(q[0], q[1], OUT - 0.05)))
  if (!fine) {
    m.face(
      (
        [
          [AXIS - end, -0.2],
          [AXIS + end, -0.2],
          [AXIS + end, 0],
          [AXIS + HALF, TOP],
          [AXIS - HALF, TOP],
          [AXIS - end, 0],
        ] as V2[]
      ).map(q => F.at(q[0], q[1], OUT)),
      STEP,
    )
    m.face([
      [AXIS - HALF, -OUT, TOP],
      [AXIS + HALF, -OUT, TOP],
      [AXIS + HALF, 0, TOP],
      [AXIS - HALF, 0, TOP],
    ])
    for (const s of [-1, 1]) {
      const r: V3[] = [
        [AXIS + s * HALF, -OUT, TOP],
        [AXIS + s * end, -OUT, 0],
        [AXIS + s * end, 0, 0],
        [AXIS + s * HALF, 0, TOP],
      ]
      m.face(s > 0 ? r : r.reverse())
    }
    F.panel(m, AXIS - HALF, TOP + 0.75, AXIS + HALF, TOP + 0.96, OUT, IRON)
    return
  }
  // the wall towards the street: its middle with two sunk panels under a moulded slab, and the triangles below the flights
  const M = 1.36,
    fields = [rect(AXIS - 1.27, 0.37, AXIS - 0.27, 1.12), rect(AXIS - 0.07, 0.37, AXIS + 0.96, 1.12)]
  m.face(
    rect(AXIS - M, 0.14, AXIS + M, TOP - 0.1).map(q => F.at(q[0], q[1], wall)),
    STEP,
    fields.map(r => r.map(q => F.at(q[0], q[1], wall))),
  )
  for (const r of fields) {
    reveal(m, r, -(wall - 0.035), STEP, wall)
    m.face(
      r.map(q => F.at(q[0], q[1], wall - 0.035)),
      { mat: 'stone', tint: '#756f66' },
    )
    out.stain('ledge', F, r[0][0], r[0][1], r[1][0], r[2][1], 0.8, wall - 0.02)
  }
  F.block(m, AXIS - M - 0.02, TOP - 0.13, AXIS + M + 0.02, TOP - 0.07, inside, OUT, STEP)
  F.block(m, AXIS - M - 0.04, TOP - 0.07, AXIS + M + 0.04, TOP, inside, OUT + 0.05, WORN)
  for (const s of [-1, 1]) {
    const x = (r: number) => AXIS + s * r,
      flank: V2[] = [[x(M), 0.14]]
    for (let k = N; k >= 1; k--)
      flank.push(
        [x(HALF + k * TREAD - 0.05), Math.max(0.14, TOP - k * RISE - 0.06)],
        [x(HALF + (k - 1) * TREAD - 0.05), Math.max(0.14, TOP - k * RISE - 0.06)],
      )
    const ring = flank.filter((q, i, l) => i === 0 || Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]) > 0.01)
    m.face(
      (s > 0 ? ring : ring.reverse()).map(q => F.at(q[0], q[1], wall)),
      STEP,
    )
    for (let k = 1; k <= N; k++) {
      const [r0, r1, z] = [HALF + (k - 1) * TREAD, HALF + k * TREAD, TOP - k * RISE],
        [a, b] = s > 0 ? [x(r0 - 0.03), x(r1)] : [x(r1), x(r0 - 0.03)],
        riser = (r: number, z0: number, z1: number, p: Paint) => {
          const q: V3[] = [
            [x(r), -OUT, z0],
            [x(r), -inside, z0],
            [x(r), -inside, z1],
            [x(r), -OUT, z1],
          ]
          m.face(s > 0 ? q : q.reverse(), p)
        }
      // a slab with a clean edge that stands a little over the riser below it
      m.face(
        [
          [a, -OUT, z],
          [b, -OUT, z],
          [b, -inside, z],
          [a, -inside, z],
        ],
        STEP,
      )
      riser(r1, z - 0.045, z, WORN)
      m.face(
        [
          [a, -inside, z - 0.045],
          [b, -inside, z - 0.045],
          [b, -OUT, z - 0.045],
          [a, -OUT, z - 0.045],
        ],
        STEP,
      )
      riser(r1 - 0.03, z - RISE, z - 0.045, STEP)
      F.panel(m, a, z - 0.045, b, z, OUT, WORN)
      F.panel(
        m,
        Math.min(x(r0 - 0.03), x(r1 - 0.03)),
        Math.max(-0.05, z - RISE + 0.02),
        Math.max(x(r0 - 0.03), x(r1 - 0.03)),
        z - 0.045,
        OUT - 0.02,
        STEP,
      )
    }
  }
  F.block(m, AXIS - LAMP - 0.12, -0.3, AXIS + end + 0.05, 0.035, inside, OUT + 0.06, STEP)
  F.block(m, AXIS - 3.35, 0.03, AXIS + 3.35, 0.15, wall - 0.1, OUT + 0.03, STEP)
  // two more steps up to the door
  F.block(m, XC - 1.24, TOP, XC + 1.24, TOP + 0.175, inside, 0.78, { mat: 'stone', tint: '#8a7b69' })
  F.block(m, XC - 1.0, TOP + 0.17, XC + 1.0, 1.72, -0.2, 0.46, { mat: 'stone', tint: '#8f806d' })
  F.panel(m, XC + 0.93, TOP + 0.03, XC + 1.14, TOP + 0.14, 0.785, IRON) // the hole of the boot scraper

  // ---- rails and lamps
  const RAIL: Rail = { lo: 0.07, hi: 0.2, spring: 0.75, top: 0.955 },
    y = -(OUT - 0.09),
    n0 = 20,
    w0 = (2 * HALF) / n0,
    L = LAMP - HALF,
    n1 = 18,
    w1 = L / n1,
    fall = (1.24 + 0.0) / L
  run(out, railOf(w0, 0, RAIL), n0, w0, 0, [AXIS - HALF, y, TOP])
  run(out, railOf(w1, -fall, RAIL), n1, w1, -fall, [AXIS + HALF, y, TOP])
  run(out, railOf(w1, fall, RAIL), n1, w1, fall, [AXIS - LAMP, y, TOP - 1.24])
  for (const [z, r, k] of [
    [RAIL.lo, 0.009, 4],
    [RAIL.hi, 0.009, 4],
    [RAIL.spring, 0.009, 4],
    [RAIL.top, 0.02, 6],
  ] as const)
    tube(
      m,
      [
        [AXIS - LAMP, y, TOP - 1.24 + z],
        [AXIS - HALF, y, TOP + z],
        [AXIS + HALF, y, TOP + z],
        [AXIS + LAMP, y, TOP - 1.24 + z],
      ],
      r,
      k,
      IRON,
    )
  for (const x of [-HALF + 0.01, 0, HALF - 0.01])
    tube(
      m,
      [
        [AXIS + x, y, TOP - 0.02],
        [AXIS + x, y, TOP + RAIL.top],
      ],
      0.017,
      4,
      IRON,
    )
  const lamp = lampOf()
  for (const s of [-1, 1]) out.put(lamp, [AXIS + s * LAMP, y, 0.03], s)
}

// ---- the balcony ---------------------------------------------------------------------------------------
/** Solid bracket with the given outline [out of the wall, up], counter-clockwise as seen from its left. Origin: its axis on the wall. */
export function bracketOf(l: readonly V2[], w: number, p: Paint, ribs?: { from: number; to: number; at: readonly number[] }): Part {
  const out = new Part(),
    m = out.m,
    P = (q: V2, u: number, e = 0): V3 => F.at(u, q[1] - e * 0.7, q[0] + e * 0.7)
  m.paint(p)
  m.face(l.map(q => P(q, -w / 2)))
  m.face([...l].reverse().map(q => P(q, w / 2)))
  for (let i = 0; i + 1 < l.length; i++) m.face([P(l[i], -w / 2), P(l[i], w / 2), P(l[i + 1], w / 2), P(l[i + 1], -w / 2)])
  if (ribs)
    for (const u of ribs.at)
      for (let i = ribs.from; i < ribs.to; i++) {
        const [a, b, h, e] = [l[i], l[i + 1], 0.022, 0.028]
        m.face([P(a, u - h, e), P(a, u + h, e), P(b, u + h, e), P(b, u - h, e)])
        m.face([P(a, u - h), P(a, u - h, e), P(b, u - h, e), P(b, u - h)])
        m.face([P(a, u + h, e), P(a, u + h), P(b, u + h), P(b, u + h, e)])
      }
  return out
}
export function balcony(out: Part, fine: boolean) {
  const m = out.m,
    W = 1.98,
    FLOOR = 6.33,
    FRONT = 1.14
  if (!fine) {
    F.block(m, XC - W, 6.08, XC + W, FLOOR, MID, FRONT, SHEET)
    F.panel(m, XC - 1.84, 7.18, XC + 1.84, 7.39, 1.0, IRON)
    return
  }
  F.block(m, XC - W + 0.09, 6.07, XC + W - 0.09, 6.17, MID, FRONT - 0.09, STONE)
  F.block(m, XC - W + 0.04, 6.17, XC + W - 0.04, 6.27, MID, FRONT - 0.04, STONE)
  F.block(m, XC - W, 6.27, XC + W, FLOOR, MID, FRONT, SHEET)
  const l: V2[] = [
      [0, -1.17],
      [0.09, -1.17],
      [0.13, -1.1],
      [0.115, -0.97],
      [0.14, -0.76],
      [0.21, -0.58],
      [0.34, -0.43],
      [0.5, -0.35],
      [0.52, -0.3],
      [0.72, -0.3],
      [0.74, -0.04],
      [0.7, 0],
      [0, 0],
    ],
    leg = bracketOf(l, 0.29, STONE, { from: 3, to: 7, at: [-0.085, 0, 0.085] }),
    bud = rosetteOf(0.1, STONE, true)
  for (const s of [-1, 1]) {
    out.on(F, leg, XC + s * 1.52, 6.07, MID)
    out.on(F, bud, XC + s * 1.52, 5.9, MID + 0.735)
    for (const k of [-1, 0, 1])
      F.block(m, XC + s * 1.52 + k * 0.08 - 0.026, 4.82, XC + s * 1.52 + k * 0.08 + 0.026, 4.905, MID, MID + 0.07, STONE)
  }
  const RAIL: Rail = { lo: 0.12, hi: 0.26, spring: 0.84, top: 1.055 },
    [h, y0, y1] = [1.84, -MID, -1.0],
    n = 27,
    w = (2 * h) / n,
    k = 7,
    e = (y0 - y1) / k,
    front = railOf(w, 0, RAIL),
    side = railOf(e, 0, RAIL)
  run(out, front, n, w, 0, [XC - h, y1, FLOOR])
  for (const s of [-1, 1]) run(out, side, k, e, 0, [XC + s * h, y0, FLOOR], -Math.PI / 2)
  for (const [z, r, c] of [
    [RAIL.lo, 0.009, 4],
    [RAIL.hi, 0.009, 4],
    [RAIL.spring, 0.009, 4],
    [RAIL.top, 0.018, 6],
  ] as const)
    tube(
      m,
      [
        [XC - h, y0, FLOOR + z],
        [XC - h, y1, FLOOR + z],
        [XC + h, y1, FLOOR + z],
        [XC + h, y0, FLOOR + z],
      ],
      r,
      c,
      IRON,
    )
  for (const x of [-h, -h / 3, h / 3, h])
    tube(
      m,
      [
        [XC + x, y1, FLOOR - 0.01],
        [XC + x, y1, FLOOR + (Math.abs(x) === h ? RAIL.top : RAIL.lo)],
      ],
      0.014,
      4,
      IRON,
    )
}

// ---- the door ------------------------------------------------------------------------------------------
/** Raised line around a panel, `w` wide. */
function moulding(m: Mesh, l: readonly V2[], w: number, d0: number, d1: number) {
  const o = mitres(l, true),
    q = l.map((c, i): V2 => [c[0] - o[i][0] * w, c[1] - o[i][1] * w])
  l.forEach((a, i) => {
    const j = (i + 1) % l.length
    m.face([F.at(...a, d1), F.at(...l[j], d1), F.at(...q[j], d1), F.at(...q[i], d1)])
    m.face([F.at(...a, d0), F.at(...l[j], d0), F.at(...l[j], d1), F.at(...a, d1)])
    m.face([F.at(...q[j], d0), F.at(...q[i], d0), F.at(...q[i], d1), F.at(...q[j], d1)])
  })
}
/** One white leaf with its three curved panels. Origin: middle of its lower edge. */
function leafOf(w: number, h: number): Part {
  const out = new Part(),
    m = out.m,
    half = 0.25
  F.panel(m, -w / 2, 0, w / 2, h, 0, WHITE)
  // a line that swings up in the middle, as Baroque panels do; from the right to the left
  const swing = (v: number, rise: number): V2[] => [
      [half, v],
      [half * 0.72, v + rise * 0.1],
      [half * 0.5, v + rise * 0.62],
      [half * 0.24, v + rise],
      [-half * 0.24, v + rise],
      [-half * 0.5, v + rise * 0.62],
      [-half * 0.72, v + rise * 0.1],
      [-half, v],
    ],
    up = (v0: number, v1: number, bottom: number, top: number): V2[] => [
      ...(bottom
        ? [...swing(v0, bottom)].reverse()
        : ([
            [-half, v0],
            [half, v0],
          ] as V2[])),
      ...(top
        ? swing(v1, top)
        : ([
            [half, v1],
            [-half, v1],
          ] as V2[])),
    ]
  // the ground of the panels a shade darker, so that the curves can be read in flat light
  for (const l of [up(2.07, 2.34, -0.1, 0), up(0.94, 1.7, -0.17, 0.16), up(0.27, 0.62, 0, 0.09)]) {
    m.face(
      l.map(q => F.at(...q, 0.002)),
      { mat: 'paint', tint: '#d2cfc6' },
    )
    m.paint(WHITE)
    moulding(m, l, 0.03, 0, 0.02)
  }
  const c = Array.from({ length: 10 }, (_, i): V2 => [
    Math.cos((i / 10) * Math.PI * 2) * 0.09,
    1.31 + Math.sin((i / 10) * Math.PI * 2) * 0.09,
  ])
  moulding(m, c, 0.03, 0, 0.02)
  F.block(m, -w / 2 + 0.03, 0.02, w / 2 - 0.03, 0.115, 0, 0.012, IRON)
  return out
}
export function door(out: Part, D: number, fine: boolean) {
  const m = out.m,
    [H, V, TOPV] = [0.8, 1.72, 5.275],
    glass = {
      w: 1.6,
      h: 0.76,
      sill: 0,
      sashes: 2,
      transom: 0,
      bars: [3, 2] as [number, number],
      frame: '#e6e4dc',
      fw: 0.045,
      deep: 0.2,
      arch: 0,
      room: 'hall' as const,
    }
  if (!fine) {
    F.panel(m, XC - H, V, XC + H, 4.45, MID + 0.03, WHITE)
    out.panes.add(F, XC - H, 4.45, XC + H, TOPV, MID + 0.04, glass, 0.4)
    return
  }
  const leaf = leafOf(0.735, 2.48)
  for (const s of [-1, 1]) out.on(F, leaf, XC + s * 0.4, V + 0.01, D + 0.02)
  F.panel(m, XC - H, V, XC + H, 4.24, D, WHITE)
  F.block(m, XC - 0.032, V + 0.01, XC + 0.032, 4.21, D, D + 0.055, WHITE)
  // the bar between door and skylight, with its row of small knobs
  F.block(m, XC - H, 4.2, XC + H, 4.27, D, D + 0.07, WHITE)
  F.block(m, XC - H, 4.27, XC + H, 4.42, D, D + 0.045, WHITE)
  F.block(m, XC - H, 4.42, XC + H, 4.47, D, D + 0.09, WHITE)
  for (let i = 0; i < 9; i++)
    F.block(m, XC - 0.68 + i * 0.17 - 0.024, 4.32, XC - 0.68 + i * 0.17 + 0.024, 4.37, D + 0.045, D + 0.068, WHITE)
  out.panes.add(F, XC - H, 4.47, XC + H, TOPV, D + 0.01, glass, 0.4)
  F.block(m, XC + 0.075, V + 0.96, XC + 0.115, V + 1.14, D + 0.02, D + 0.032, IRON)
  F.block(m, XC + 0.08, V + 1.04, XC + 0.2, V + 1.065, D + 0.06, D + 0.078, IRON)
  F.block(m, XC + 0.085, V + 1.04, XC + 0.105, V + 1.065, D + 0.03, D + 0.062, IRON)
}
/** Flat grey case for a notice, left and right of the door. What hangs in it is made up: fields of colour, no words. */
export function showcase(out: Part, u: number, v: number, colours: readonly [string, string]) {
  const m = out.m,
    [w, h, d] = [0.27, 0.345, MID]
  F.block(m, u - w, v - h, u + w, v + h, d, d + 0.06, { mat: 'metal', tint: '#6c6f70' })
  F.panel(m, u - w + 0.045, v - h + 0.045, u + w - 0.045, v + h - 0.045, d + 0.0615, { mat: 'paint', tint: colours[0] })
  F.panel(m, u - w + 0.045, v + 0.02, u + w - 0.045, v + h - 0.045, d + 0.063, { mat: 'paint', tint: colours[1] })
}
