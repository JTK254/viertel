// The middle of the Borromaeum: a gently bowed front of three axes between four giant pilasters, with rounded brick corners,
// a portal, a bowed pediment and the attic behind it. All from photos A, B, C (yard) and M70 (from Domplatz).
//
// `u` runs along the chord of the bow from its middle to the right (west), `d` out of the wall, z up from the pavement.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, sweep, tube } from '../../../../../kit/shapes.ts'
import { BRICK, bud, cut, DARK, disc, F, flip, FOOT, glass, giant, globe, GREEN, LEAD, LOW, PALE, ribbon, ringOf, scroll, solidOf, STONE, STRING, TOP, UPPER } from './domplatz-8-parts.ts' // prettier-ignore
import { sheet } from './rothenburg-plan.ts'

const AX = 7.744, // middle of the bay along the front
  R = 28, // radius of the bow: the cornice, string and window heads of three photos only lie level with it
  Y0 = 1, // the brick in the middle, behind the line of the survey, which follows the cornice
  [CX, CY, CR] = [6.516, 2.725, 0.94], // rounded corners: middle (beside the axis) and radius
  RAD = Math.PI / 180,
  AXES = [-4.1, 0, 4.1],
  PIERS = [-6.13, -2.07, 2.07, 6.13]
/** Foot of the pediment's brick, top of its cornice in the middle, and how fast it falls. */
const [BED, APEX, FALL] = [15.02, 19.75, 0.575]

const bow = (u: number, d = 0): V2 => {
  const s = u / R
  return [AX + u + d * s, Y0 + R - (R + d) * Math.sqrt(1 - s * s)]
}
const faceAt = (u: number, d = 0) => new Face([...bow(u, d), 0], [u / R, -Math.sqrt(1 - (u / R) ** 2), 0])
const up = (p: V2, z: number): V3 => [p[0], p[1], z]
const corner = (side: 1 | -1, a: number, d = 0): V2 => [AX + side * (CX + (CR + d) * Math.sin(a * RAD)), CY - (CR + d) * Math.cos(a * RAD)]
const range = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)

/** Foot line of the whole bay from the left wing round the corners to the right wing. */
function line(fine: boolean, d = 0): V2[] {
  const a = fine ? [90, 72, 54, 34, 14] : [45],
    u = fine ? range(-5.6, 5.6, 8) : [-6.3, 0, 6.3]
  return [[AX - CX - CR - d, 3.62], ...a.map(q => corner(-1, q, d)), ...u.map(q => bow(q, d)), ...[...a].reverse().map(q => corner(1, q, d)), [AX + CX + CR + d, 3.62]] // prettier-ignore
}

// ---- windows between the pilasters ----------------------------------------------------------------------------
const W = 1.88
const FLOORS = [
  { v: 4.5, h: 1.95, split: 0.6, rows: [3, 2] },
  { v: 8.13, h: 1.89, split: 0.58, rows: [3, 2] },
  { v: 11.57, h: 1.6, split: 0.71, rows: [3, 1] },
] as { v: number; h: number; split: number; rows: [number, number] }[]

/** Scrollwork in a flat arch: two big scrolls, two small ones and a shell between them. */
function scrolls(m: Mesh, v: number, p: Paint) {
  for (const l of [
    scroll(0.27, v + 0.21, 0.19, 1.9, 7.4, 8),
    scroll(0.63, v + 0.16, 0.13, -1.2, -6, 6),
    [
      [0.1, v + 0.06],
      [0.26, v + 0.03],
      [0.46, v + 0.1],
      [0.55, v + 0.24],
    ] as V2[],
  ]) {
    // prettier-ignore
    ribbon(m, F, l, 0.055, 0.02, 0.1, p, 1)
    ribbon(m, F, flip(l), 0.055, 0.02, 0.1, undefined, 1)
  }
  for (const a of [-50, -25, 0, 25, 50]) ribbon(m, F, [[0, v + 0.16], [Math.sin(a * RAD) * 0.3, v + 0.16 + Math.cos(a * RAD) * 0.3]], t => 0.04 + 0.06 * t, 0.02, 0.11, undefined, 0) // prettier-ignore
}
/** The three windows of one axis with all their stonework. Origin: on the axis at the pavement, wall in y = 0. */
export function axis(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  FLOORS.forEach((q, i) => glass(out, F, 0, q.v, { w: W, h: q.h, d: fine ? -0.27 : 0.06, cols: [2, 3, 2], rows: q.rows, split: q.split, seed: 40 + i }, fine)) // prettier-ignore
  if (!fine) {
    F.panel(m, -1.22, STRING, 1.22, 7.93, 0.03, STONE)
    F.panel(m, -1.2, 10, 1.2, 10.6, 0.03, STONE)
    return out
  }
  FLOORS.forEach((q, i) => cut(m, F, ringOf(0, q.v, W, q.h), i ? 0 : 0.05, -0.27, i === 2 ? BRICK : STONE))
  // first floor: stone from the string up to the sill of the second floor
  const slab = ringOf(0, 4.44, 2.44, 3.49)
  m.face(slab.map(q => F.at(...q, 0.05)), STONE, [ringOf(0, FLOORS[0].v, W, FLOORS[0].h).map(q => F.at(...q, 0.05))]) // prettier-ignore
  cut(m, F, [...slab].reverse(), 0.05, 0)
  for (const s of [-1, 1]) {
    F.block(m, s * 1.09 - 0.155, 4.44, s * 1.09 + 0.155, 4.75, 0.05, 0.1)
    // console, and the drop of leaves beside the brick panel
    solidOf(m, F, s * 1.09 - 0.12, s * 1.09 + 0.12, [[0.05, 6.93], [0.1, 6.95], [0.12, 7.16], [0.2, 7.26], [0.21, 7.36], [0.13, 7.5], [0.22, 7.72], [0.24, 7.8], [0.24, 7.94]]) // prettier-ignore
    for (const v of [7.18, 7.33, 7.48, 7.63]) ribbon(m, F, [[s * 0.77, v - 0.08], [s * 0.77, v], [s * 0.77, v + 0.06]], t => 0.02 + 0.2 * t * (1.2 - t), 0.05, 0.09, undefined, 0) // prettier-ignore
  }
  solidOf(m, F, -1.08, 1.08, [[0.05, 6.5], [0.09, 6.51], [0.1, 6.55], [0.16, 6.57], [0.18, 6.62], [0.15, 6.67], [0.05, 6.68]]) // prettier-ignore
  F.panel(m, -0.675, 7.05, 0.675, 7.67, 0.062, BRICK)
  ribbon(m, F, [[-0.89, 7.78], [-0.89, 7.02], [-0.78, 6.92], [-0.42, 6.92], [-0.42, 6.84], [0.42, 6.84], [0.42, 6.92], [0.78, 6.92], [0.89, 7.02], [0.89, 7.78]], 0.06, 0.05, 0.085, STONE, 2) // prettier-ignore
  // second floor: sill, half pilasters with leafy heads, arch of upright bricks, keystone
  solidOf(m, F, -1.39, 1.39, [
    [0, 7.93],
    [0.24, 7.94],
    [0.3, 8.0],
    [0.33, 8.06],
    [0.33, 8.1],
    [0, 8.13],
  ])
  for (const s of [-1, 1]) {
    const c = s * 1.1
    F.block(m, c - 0.115, 8.12, c + 0.115, 9.56, 0, 0.12)
    F.block(m, c - 0.15, 8.12, c + 0.15, 8.38, 0, 0.17)
    solidOf(m, F, c - 0.13, c + 0.13, [[0, 9.52], [0.15, 9.54], [0.15, 9.66], [0.13, 9.72], [0.17, 9.92], [0.19, 9.96], [0.19, 10.05], [0, 10.06]]) // prettier-ignore
    for (const e of [-1, 1]) ribbon(m, F, scroll(c + e * 0.075, 9.88, 0.07, 1.2, e * -5, 5), 0.035, 0.14, 0.2, undefined, 1)
  }
  const n = 18,
    [i0, i1] = [ringOf(0, 9, 1.94, 1.53, 0.5, n).slice(2), ringOf(0, 9, 2.44, 1.83, 0.76, n).slice(2)]
  m.face([F.at(-0.97, 10.02, 0.02), F.at(0.97, 10.02, 0.02), ...i0.map(q => F.at(...q, 0.02))], STONE)
  scrolls(m, 10.05, STONE)
  for (let i = 0; i < n; i++) {
    m.face([F.at(...i0[i], 0.045), F.at(...i1[i], 0.045), F.at(...i1[i + 1], 0.045), F.at(...i0[i + 1], 0.045)], { ...DARK, k: i % 2 ? 1.02 : 1.22 }) // prettier-ignore
    m.face([F.at(...i0[i], 0.02), F.at(...i0[i], 0.045), F.at(...i0[i + 1], 0.045), F.at(...i0[i + 1], 0.02)])
  }
  const key: V2[] = [[-0.19, 10.5], [0.19, 10.5], [0.25, 10.92], [-0.25, 10.92]] // prettier-ignore
  m.face(key.map(q => F.at(...q, 0.17)), STONE) // prettier-ignore
  cut(m, F, [...key].reverse(), 0.17, 0)
  F.block(m, -0.35, 10.86, 0.35, 10.96, 0, 0.14)
  F.block(m, -0.19, 10.92, 0.19, 11.14, 0, 0.21)
  // third floor: stepped lintel under the architrave, sill on two brackets
  F.block(m, -1.24, 13.2, 1.24, 13.56, 0, 0.06)
  F.block(m, -1.05, 13.27, 1.05, 13.42, 0, 0.1)
  F.block(m, -1.09, 13.42, 1.09, 13.58, 0, 0.14)
  solidOf(m, F, -1.14, 1.14, [
    [0, 11.42],
    [0.12, 11.43],
    [0.16, 11.48],
    [0.16, 11.54],
    [0, 11.58],
  ])
  for (const s of [-1, 1]) {
    F.block(m, s * 0.82 - 0.215, 11.33, s * 0.82 + 0.215, 11.42, 0, 0.12)
    F.block(m, s * 0.82 - 0.12, 11.22, s * 0.82 + 0.12, 11.33, 0, 0.09)
  }
  out.stain('sill', F, -1.3, 7.0, 1.3, 7.92, 0.35, 0.07)
  out.stain('sill', F, -1.14, 10.75, 1.14, 11.4, 0.45)
  return out
}

// ---- ground floor ------------------------------------------------------------------------------------------------
/** Two lights in one stone frame with a mullion. */
function twin(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    lights = [-0.575, 0.575].map(u => ringOf(u, 0.8, 0.77, 2.13))
  for (const u of [-0.575, 0.575]) glass(out, F, u, 0.8, { w: 0.77, h: 2.13, d: fine ? -0.24 : 0.06, cols: [3], rows: [2, 2], split: 0.55, room: 'office', seed: u > 0 ? 51 : 52 }, fine) // prettier-ignore
  F.panel(m, -1.25, 0.76, 1.25, 3.21, 0.03, STONE)
  if (!fine) return out
  return out
}
/** Frame, sill and panels of a side axis: the wall is cut for its lights by the bay. */
export function sideLow(fine: boolean): Part {
  if (!fine) return twin(false)
  const out = new Part(),
    m = out.m,
    us = [-0.575, 0.575],
    lights = us.map(u => ringOf(u, 0.8, 0.77, 2.13)),
    r = ringOf(0, 0.76, 2.5, 2.45)
  m.face(r.map(q => F.at(...q, 0.04)), STONE, lights.map(l => l.map(q => F.at(...q, 0.04)))) // prettier-ignore
  cut(m, F, [...r].reverse(), 0.04, 0)
  us.forEach((u, i) => {
    cut(m, F, lights[i], 0.04, -0.24)
    glass(out, F, u, 0.8, { w: 0.77, h: 2.13, d: -0.24, cols: [3], rows: [2, 2], split: 0.55, room: 'office', seed: 51 + i }, true) // prettier-ignore
  })
  ribbon(
    m,
    F,
    [
      [-1.2, 0.78],
      [-1.2, 3.15],
      [1.2, 3.15],
      [1.2, 0.78],
    ],
    0.1,
    0.04,
    0.09,
    STONE,
  )
  solidOf(m, F, -1.28, 1.28, [
    [0, 0.54],
    [0.1, 0.56],
    [0.15, 0.62],
    [0.16, 0.7],
    [0.16, 0.74],
    [0.04, 0.79],
  ])
  F.panel(m, -1.5, 3.5, 1.5, 4.02, 0.03, PALE)
  F.block(m, -1.5, LOW, 1.5, 0.4, 0, 0.08, FOOT)
  out.stain('damp', F, -1.4, -0.05, 1.4, 0.36, 0.5, 0.09)
  return out
}
const OAK: Paint = { mat: 'lacquer', tint: '#a45628' },
  DEEP: Paint = { mat: 'lacquer', tint: '#6d3a1d' },
  /** What one sees through the openings of the door. */ GAP: Paint = { mat: 'lacquer', tint: '#17191a' }
/** Cuts a polygon to the frame a…b × c…e. */
function within(l: V2[], a: number, b: number, c: number, e: number): V2[] {
  for (const [axis, at, s] of [
    [0, a, 1],
    [0, b, -1],
    [1, c, 1],
    [1, e, -1],
  ] as const) {
    // prettier-ignore
    const out: V2[] = []
    l.forEach((p, i) => {
      const q = l[(i + 1) % l.length],
        [x, y] = [(p[axis] - at) * s, (q[axis] - at) * s]
      if (x >= 0) out.push(p)
      if (x * y < 0) out.push([p[0] + ((q[0] - p[0]) * x) / (x - y), p[1] + ((q[1] - p[1]) * x) / (x - y)])
    })
    l = out
  }
  return l
}
/** Leaf of the door, w × h: broad oak bars that leave rows of pointed openings, every second column shifted by half (photo F).
 *  `turn` mirrors the pattern for the right leaf. */
function leaf(out: Part, u: number, v: number, w: number, h: number, turn: boolean, foot: number) {
  const m = out.m,
    d = -0.36,
    [a, b, c, e] = [u + (turn ? 0.13 : 0.09), u + w - (turn ? 0.09 : 0.13), v + foot, v + h - 0.09],
    [W, P] = [b - a, 0.525]
  F.panel(m, u + 0.006, v + 0.006, u + w - 0.006, v + h - 0.006, d, OAK)
  for (let j = 0; j < 6; j++) {
    const x = (turn ? b : a) + (turn ? -1 : 1) * j * 0.195 * W
    for (let y = e - (j % 2 ? 0.18 : 0.69) * P; y > c - 0.17; y -= P) {
      const l = within([[x, y - 0.185], [x + 0.066, y - 0.07], [x + 0.066, y + 0.07], [x, y + 0.185], [x - 0.066, y + 0.07], [x - 0.066, y - 0.07]], a, b, c, e) // prettier-ignore
      if (l.length > 2)
        m.face(
          l.map(q => F.at(...q, d + 0.004)),
          GAP,
        )
    }
  }
}
/** The portal: a moulded stone frame with small leaves, scrollwork with a shield above, and the oak door behind. */
export function portal(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    [w, h] = [0.96, 3.08]
  if (!fine) {
    F.panel(m, -w, 0, w, h, 0.05, DEEP)
    return out
  }
  cut(m, F, ringOf(0, 0, 2 * w, h), 0.06, -0.42, STONE)
  ribbon(
    m,
    F,
    [
      [-1.115, 0],
      [-1.115, 3.22],
      [1.115, 3.22],
      [1.115, 0],
    ],
    0.31,
    0,
    0.06,
    STONE,
  )
  ribbon(
    m,
    F,
    [
      [-1.235, 0],
      [-1.235, 3.34],
      [1.235, 3.34],
      [1.235, 0],
    ],
    0.07,
    0.06,
    0.1,
  )
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) F.block(m, s * 1.12 - 0.05, 0.42 + i * 0.375, s * 1.12 + 0.05, 0.58 + i * 0.375, 0.06, 0.1) // prettier-ignore
  // shield (left blank) and scrolls
  const mass: V2[] = [[0.3, 3.88], [0.5, 3.91], [0.72, 3.86], [0.9, 3.77], [1.08, 3.73], [1.21, 3.6], [1.31, 3.41]], // prettier-ignore
    ring = [[-1.31, 3.4] as V2, [1.31, 3.4] as V2, ...[...mass].reverse(), ...mass.map((q): V2 => [-q[0], q[1]])]
  m.face(
    ring.map(q => F.at(...q, 0.075)),
    STONE,
  )
  cut(m, F, [...ring].reverse(), 0.075, 0)
  for (const s of [-1, 1]) for (const [u, v, r] of [[0.33, 3.8, 0.07], [0.62, 3.83, 0.06], [0.68, 3.5, 0.07], [0.99, 3.68, 0.055], [1.24, 3.47, 0.06], [0.34, 3.48, 0.06], [0.88, 3.45, 0.05], [0.2, 3.32, 0.055]]) bud(m, F, s * u, v, r, r * 0.8, 0.07, 0.17) // prettier-ignore
  const key: V2[] = [[-0.17, 3.12], [0.17, 3.12], [0.27, 3.5], [0.24, 3.92], [-0.24, 3.92], [-0.27, 3.5]] // prettier-ignore
  m.face(key.map(q => F.at(...q, 0.2)), STONE) // prettier-ignore
  cut(m, F, [...key].reverse(), 0.2, 0)
  disc(m, F, 0, 3.6, 0.17, 0.2, 0.25, undefined, 12, 1.35)
  for (const l of [
    scroll(0.46, 3.68, 0.25, 2.2, -7.6, 9),
    scroll(0.86, 3.6, 0.17, 2.4, -7, 7),
    scroll(1.12, 3.56, 0.12, 2.4, 6.4, 6),
    scroll(0.17, 3.98, 0.1, -0.4, 5.5, 5),
    scroll(0.16, 3.19, 0.09, 1.2, -5.5, 5),
    [
      [0.24, 3.5],
      [0.45, 3.42],
      [0.72, 3.44],
      [0.95, 3.4],
      [1.2, 3.42],
    ],
    [
      [0.62, 3.86],
      [0.8, 3.82],
      [0.98, 3.72],
      [1.12, 3.7],
    ],
  ] as V2[][]) {
    // prettier-ignore
    ribbon(m, F, l, 0.075, 0.02, 0.15, undefined, 1)
    ribbon(m, F, flip(l), 0.075, 0.02, 0.15, undefined, 1)
  }
  F.panel(m, -w, 0, w, h, -0.375, DEEP)
  for (const turn of [false, true]) {
    leaf(out, turn ? 0 : -w, 0.03, w, 2.05, turn, 0.2)
    leaf(out, turn ? 0 : -w, 2.08, w, 1, turn, 0.18)
  }
  F.block(m, -0.03, 0.03, 0.03, h, -0.36, -0.33, OAK)
  F.block(m, -w - 0.25, LOW, w + 0.25, 0.03, -0.45, 0.16, FOOT)
  return out
}
/** Pier below a giant pilaster: a front between two steps, with a moulded band below the frieze. */
export function pier(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  if (!fine) {
    F.panel(m, -0.6, LOW, 0.6, STRING, 0.25, PALE)
    return out
  }
  F.block(m, -0.61, LOW, 0.61, 4.02, 0, 0.12, PALE)
  F.block(m, -0.37, LOW, 0.37, 4.02, 0.12, 0.25)
  F.block(m, -0.66, LOW, 0.66, 0.3, 0.1, 0.17)
  F.block(m, -0.42, LOW, 0.42, 0.34, 0.17, 0.31)
  solidOf(
    m,
    F,
    -0.7,
    0.7,
    [
      [0, 3.32],
      [0.13, 3.33],
      [0.2, 3.4],
      [0.22, 3.42],
      [0.22, 3.5],
      [0, 3.53],
    ],
    STONE,
  )
  solidOf(
    m,
    F,
    -0.46,
    0.46,
    [
      [0.2, 3.32],
      [0.26, 3.33],
      [0.33, 3.4],
      [0.35, 3.42],
      [0.35, 3.5],
      [0.2, 3.53],
    ],
    undefined,
    0.2,
  )
  out.stain('ledge', F, -0.36, 2.5, 0.36, 3.3, 0.5, 0.262)
  out.stain('damp', F, -0.4, -0.1, 0.4, 0.5, 0.6, 0.32)
  return out
}

/** The bay up to the brick's top: walls, corners, piers and pilasters. */
export function body(out: Part, fine: boolean) {
  const m = out.m,
    path = line(fine)
  for (const [i, c] of AXES.entries()) {
    const f = faceAt(c, -0.02),
      hw = 1.56
    f.panel(out.hit, -hw - 0.6, LOW, hw + 0.6, TOP + 4, 0)
    if (fine) {
      const low = i === 1 ? [ringOf(0, 0, 1.92, 3.08)] : [-0.575, 0.575].map(u => ringOf(u, 0.8, 0.77, 2.13))
      m.face(ringOf(0, LOW, 2 * hw, 4.05 - LOW).map(q => f.at(...q)), i === 1 ? PALE : BRICK, low.map(r => r.map(q => f.at(...q)))) // prettier-ignore
      m.face(ringOf(0, 4.05, 2 * hw, 9.65).map(q => f.at(...q)), BRICK, FLOORS.map(q => ringOf(0, q.v, W, q.h).map(p => f.at(...p)))) // prettier-ignore
      f.panel(m, -hw, 4.1, hw, 4.45, 0.075, STONE)
    } else f.panel(m, -hw - 0.55, LOW, hw + 0.55, TOP, 0, BRICK)
  }
  const [win, low, gate, foot, shaft] = [axis(fine), sideLow(fine), portal(fine), pier(fine), giant({ w: 0.86, foot: 4.24, top: 13.68 }, fine)] // prettier-ignore
  AXES.forEach((c, i) => {
    const f = faceAt(c, -0.02)
    out.on(f, win, 0, 0)
    out.on(f, i === 1 ? gate : low, 0, 0)
  })
  PIERS.forEach((c, i) => {
    const f = faceAt(c)
    out.on(f, foot, 0, 0)
    out.on(f, shaft, 0, 0)
    if (fine && (i === 1 || i === 2)) out.on(f, globe(true), 0.12, 2.2, 0.25)
  })
  // rounded corners with one narrow window on every floor
  for (const side of [-1, 1] as const) {
    const a = fine ? (side < 0 ? [90, 72, 58, 30, 14] : [14, 30, 58, 72, 90]) : [45],
      p = side < 0 ? [...a.map(q => corner(side, q)), bow(-6.5)] : [bow(6.5), ...a.map(q => corner(side, q))],
      l = side < 0 ? [[path[0][0], 3.62] as V2, ...p] : [...p, [path[path.length - 1][0], 3.62] as V2]
    for (let i = 0; i + 1 < l.length; i++) {
      const { f, L } = sheet(l[i], l[i + 1], 0),
        slit = fine && Math.abs(L - 2 * CR * Math.sin(14 * RAD)) < 0.01,
        at = [{ v: 0.95, h: 1.95, rows: [3, 1] }, { v: 4.5, h: 1.9, rows: [3, 2] }, { v: 8.12, h: 1.9, rows: [3, 2] }, { v: 11.6, h: 1.5, rows: [3, 1] }] as { v: number; h: number; rows: [number, number] }[], // prettier-ignore
        r = at.map(q => ringOf(L / 2, q.v, 0.36, q.h))
      m.face(ringOf(L / 2, LOW, L, TOP - LOW).map(q => f.at(...q)), BRICK, slit ? r.map(q => q.map(c => f.at(...c))) : []) // prettier-ignore
      f.panel(out.hit, 0, LOW, L, TOP, 0)
      if (!slit) continue
      at.forEach((q, k) => {
        cut(m, f, r[k], 0, -0.16, BRICK)
        glass(out, f, L / 2, q.v, { w: 0.36, h: q.h, d: -0.16, cols: [2], rows: q.rows, split: q.rows[1] === 1 ? 0.71 : 0.6, seed: 60 + k }, true) // prettier-ignore
        f.panel(m, 0, q.v + q.h, L, q.v + q.h + 0.27, 0.012, DARK)
        f.block(m, 0.02, q.v - 0.08, L - 0.02, q.v + 0.005, -0.05, 0.05, DARK)
      })
    }
  }
}

/** String course breaking forward round the piers, architrave, frieze, coved cornice. */
export function mouldings(out: Part, fine: boolean) {
  const m = out.m,
    lay = (p: readonly V2[], l: V2[], c: Paint, caps = false) => sweep(m, p, l, 0, c, false, caps),
    whole = line(fine)
  if (!fine) {
    lay(whole, [[0, 3.95], [0.24, 4.2]], STONE) // prettier-ignore
    lay(whole, [[0.1, 13.62], [0.95, 14.7], [0.95, 15.03], [-0.5, 15.1]], STONE) // prettier-ignore
    return
  }
  const e = 0.66,
    out1 = 0.24,
    edge = 6.743,
    front: V2[] = PIERS.flatMap((c, i): V2[] => {
      const [a, b] = [Math.max(-edge, c - e), Math.min(edge, c + e)],
        mid = i < 3 ? [bow((c + PIERS[i + 1]) / 2)] : []
      return [bow(a), bow(a, out1), bow(c, out1), bow(b, out1), bow(b), ...mid]
    }),
    ledge = [...line(true).slice(0, 5), ...front, ...line(true).slice(-5)]
  lay(ledge, [[0, 3.95], [0.06, 3.97], [0.1, 4.02], [0.17, 4.06], [0.17, 4.16]], STONE) // prettier-ignore
  lay(ledge, [[0.17, 4.16], [0.185, 4.17], [0, 4.29]], LEAD) // prettier-ignore
  // the entablature stands out over the pilasters and steps back at the corners
  const beam: V2[] = [[0.02, 13.64], [0.05, 13.64], [0.05, 13.79], [0.08, 13.8], [0.08, 13.94], [0.13, 13.98], [0.13, 14.05], [0.06, 14.07], [0.06, 14.3]], // prettier-ignore
    crown: V2[] = [[0.16, 14.28], [0.2, 14.35], [0.36, 14.45], [0.6, 14.52], [0.8, 14.55], [0.8, 14.63], [0.85, 14.65], [0.88, 14.78], [0.95, 14.9], [0.97, 15.0]] // prettier-ignore
  lay([bow(-edge), bow(-edge, 0.2), ...range(-5.6, 5.6, 6).map(u => bow(u, 0.2)), bow(edge, 0.2), bow(edge)], beam, STONE)
  // its underside, which one sees from the yard
  range(-edge, edge, 6)
    .slice(1)
    .forEach((u, i, l) => {
      const a = i ? l[i - 1] : -edge
      m.face([up(bow(a, 0.22), 13.64), up(bow(a, -0.05), 13.64), up(bow(u, -0.05), 13.64), up(bow(u, 0.22), 13.64)], STONE) // prettier-ignore
    })
  lay(
    line(true).slice(0, 6),
    beam
      .map((q): V2 => [q[0], q[1] + 0.12])
      .slice(0, 8)
      .concat([[0.06, 14.3]]),
    STONE,
  )
  lay(
    line(true).slice(-6),
    beam
      .map((q): V2 => [q[0], q[1] + 0.12])
      .slice(0, 8)
      .concat([[0.06, 14.3]]),
    STONE,
  )
  lay(whole, crown, STONE)
  lay(whole, [[0.97, 15.0], [0.97, 15.03], [-0.45, 15.12]], LEAD) // prettier-ignore
}

/** Pediment on the bow, with a plain round slab where the photos show a figure relief. */
export function pediment(out: Part, fine: boolean) {
  const m = out.m,
    end = 7.3,
    us = fine ? [...range(-end, 0, 7), ...range(0, end, 7).slice(1)] : [-end, 0, end],
    top = (u: number) => APEX - FALL * Math.abs(u),
    // raking cornice, [out of the wall, down from its edge], from the brick outwards
    prof: V2[] = fine ? [[0.1, -1.03], [0.2, -0.97], [0.36, -0.76], [0.62, -0.6], [0.66, -0.52], [0.74, -0.5], [0.77, -0.34], [0.86, -0.3], [0.94, -0.12], [0.96, 0]] : [[0.1, -1.03], [0.66, -0.52], [0.96, 0]], // prettier-ignore
    at = (u: number, q: V2) => up(bow(u, q[0]), top(u) + q[1])
  for (let i = 0; i + 1 < us.length; i++) {
    const [a, b] = [us[i], us[i + 1]]
    m.paint(STONE)
    for (let k = 0; k + 1 < prof.length; k++) m.face([at(a, prof[k]), at(b, prof[k]), at(b, prof[k + 1]), at(a, prof[k + 1])])
    // sheet metal over it, back to the attic
    m.face([at(a, [0.96, 0]), at(b, [0.96, 0]), at(b, [-0.42, 0.1]), at(a, [-0.42, 0.1])], LEAD)
    const [za, zb] = [top(a) - 1.0, top(b) - 1.0]
    if (Math.max(za, zb) > BED) {
      const cross = (BED - za) / (zb - za),
        mid = a + (b - a) * cross,
        l: V3[] = za <= BED ? [up(bow(mid, 0.1), BED), up(bow(b, 0.1), BED), up(bow(b, 0.1), zb)] : zb <= BED ? [up(bow(a, 0.1), BED), up(bow(mid, 0.1), BED), up(bow(a, 0.1), za)] : [up(bow(a, 0.1), BED), up(bow(b, 0.1), BED), up(bow(b, 0.1), zb), up(bow(a, 0.1), za)] // prettier-ignore
      m.face(l, BRICK)
    }
  }
  m.paint(STONE)
  const cap = (u: number) => [...prof.map(q => at(u, q)), at(u, [0.1, 0])]
  m.face(cap(-end))
  m.face(cap(end).reverse())
  if (!fine) {
    disc(m, faceAt(0), 0, 16.98, 1.45, 0.15, 0.15, STONE, 10)
    for (const c of [-2.13, 2.13]) faceAt(c).panel(m, -0.45, BED, 0.45, 17.1, 0.15)
    return
  }
  for (const s of [-1, 1]) {
    const f = faceAt(s * 2.13)
    // stone panel with a festoon below its cap
    f.block(m, -0.45, BED, 0.45, 17.45, 0.05, 0.17, STONE)
    f.block(m, s * 0.5 - 0.06, BED, s * 0.5 + 0.06, 17.1, 0.05, 0.14)
    solidOf(m, f, -0.52, 0.52, [[0.1, 17.02], [0.2, 17.03], [0.26, 17.08], [0.28, 17.15], [0.1, 17.18]], undefined, 0.1) // prettier-ignore
    for (const l of [scroll(0.27, 16.89, 0.1, 1.6, 5.6, 5), flip(scroll(0.27, 16.89, 0.1, 1.6, 5.6, 5)), [[-0.18, 16.86], [0, 16.8], [0.18, 16.86]] as V2[], [[0, 16.92], [0, 16.75], [0, 16.62]] as V2[]]) ribbon(m, f, l, 0.055, 0.17, 0.22, undefined, 1) // prettier-ignore
    // round openings in a scrolled frame
    const g = faceAt(s * 3.8)
    disc(m, g, 0, 15.92, 0.31, 0.1, 0.14, STONE, 8)
    ribbon(m, g, Array.from({ length: 11 }, (_, i): V2 => [Math.cos(i * 0.62832) * 0.19, 15.92 + Math.sin(i * 0.62832) * 0.19]), 0.1, 0.14, 0.2) // prettier-ignore
    disc(m, g, 0, 15.92, 0.13, 0.15, 0.15, { mat: 'paint', tint: '#24211f' }, 8)
    for (const a of [45, 135, 225, 315]) disc(m, g, Math.cos(a * RAD) * 0.31, 15.92 + Math.sin(a * RAD) * 0.31, 0.075, 0.1, 0.17, STONE, 5)
  }
  // ring of rays round the plain slab
  const f = faceAt(0),
    n = 40,
    c = 16.98
  disc(m, f, 0, c, 1.24, 0.13, 0.13, { ...STONE, tint: '#c3b8a2' }, 28)
  m.paint(STONE)
  for (let i = 0; i < n; i++) {
    const [a, b, e] = [i, i + 0.5, i + 1].map(k => (k / n) * 2 * Math.PI),
      p = (t: number, r: number, d: number) => f.at(Math.cos(t) * r, c + Math.sin(t) * r, d)
    m.face([p(a, 1.22, 0.2), p(a, 1.5, 0.14), p(b, 1.52, 0.22), p(b, 1.22, 0.22)])
    m.face([p(b, 1.22, 0.22), p(b, 1.52, 0.22), p(e, 1.5, 0.14), p(e, 1.22, 0.2)])
  }
}

/** Attic behind the pediment, the hipped roof over it and the flagpole. */
export function attic(out: Part, fine: boolean) {
  const m = out.m,
    d = -0.34,
    // only what stands out beside the pediment is ever seen
    side = (s: 1 | -1): V2[] => {
      const l = [...(fine ? [2.6, 4.2, 5.6, 6.7] : [3.4, 6.5]).map(u => bow(s * u, d)), ...(fine ? [34, 62, 90] : [60]).map(a => corner(s, a, d)), [AX + s * (CX + CR + d), 5.2] as V2] // prettier-ignore
      return s > 0 ? l : l.reverse()
    }
  for (const s of [-1, 1] as const) {
    const l = side(s)
    l.slice(1).forEach((b, i) => sheet(l[i], b, 0).f.panel(m, 0, 14.9, Math.hypot(b[0] - l[i][0], b[1] - l[i][1]), 17.12, 0, BRICK)) // prettier-ignore
    sweep(m, l, fine ? [[0, 17.02], [0.07, 17.04], [0.09, 17.18], [0.16, 17.22], [0.26, 17.34], [0.32, 17.38], [0.32, 17.5]] : [[0, 17.02], [0.32, 17.5]], 0, STONE, false, false) // prettier-ignore
    sweep(m, l, [[0.33, 17.48], [0.34, 17.54], [-0.2, 17.6]], 0, GREEN, false, false) // prettier-ignore
    m.face(
      [...l, [AX + s * 2.6, 5.2] as V2].map(q => up(q, 17.52)),
      LEAD,
    )
    if (!fine) continue
    const f = faceAt(s * 6.1, d)
    f.block(m, -0.62, 15.2, 0.62, 17.06, 0, 0.07, STONE)
    for (const q of [scroll(0.3, 16.82, 0.12, 1.6, 5.6, 5), flip(scroll(0.3, 16.82, 0.12, 1.6, 5.6, 5))])
      ribbon(m, f, q, 0.06, 0.07, 0.13, undefined, 1)
  }
  // small saddle roof from the pediment back into the hip
  const zt = APEX + 0.08,
    hip = (y: number) => 17.55 + (y - 2) * 0.724
  const back: V3 = [AX, 2 + (zt - 17.55) / 0.724, zt],
    foot = (s: number): V3 => {
      const u = (zt - 17.55) / FALL
      return [AX + s * u, bow(u, -0.42)[1], 17.55]
    }
  m.face([up(bow(0, -0.4), zt), foot(1), back], LEAD)
  m.face([up(bow(0, -0.4), zt), back, foot(-1)], LEAD)
  // hipped roof
  const [A, B]: V3[] = [[3.75, 7.8, 21.75], [11.4, 7.8, 21.75]], // prettier-ignore
    base = [-5.77, -3, 0, 3, 6.4].map(u => up(bow(u, d + 0.05), 17.55))
  m.paint(UPPER)
  m.face([base[0], base[1], A])
  m.face([base[1], base[2], A])
  m.face([base[2], B, A])
  m.face([base[2], base[3], B])
  m.face([base[3], base[4], B])
  void hip
  const [x0, x1] = [base[0][0], base[4][0]]
  m.face([base[4], [x1, 4.4, 17.55], [x1 - 2.2, 7.95, 20.98], B])
  m.face([base[0], A, [x0 + 1.45, 7.95, 20.98], [x0, 4.4, 17.55]])
  m.face([B, [12.3, 11.2, 19.4], [2.9, 11.2, 19.4], A])
  m.face([B, [x1 - 2.2, 7.95, 20.98], [12.3, 11.2, 18.2], [12.3, 11.2, 19.4]])
  m.face([A, [2.9, 11.2, 19.4], [2.9, 11.2, 18.2], [x0 + 1.45, 7.95, 20.98]])
  if (!fine) return
  tube(m, [A, B], 0.06, 5, GREEN)
  tube(m, [base[0], A], 0.05, 4, LEAD)
  tube(m, [base[4], B], 0.05, 4, LEAD)
  tube(
    m,
    [
      [7.53, 7.3, 21.3],
      [7.53, 7.3, 27],
    ],
    0.04,
    5,
    { mat: 'paint', tint: '#c9c9c4' },
  )
}
/** Rain pipe in the corner between bay and wing, coming from the gutter of the wing. */
function pipes(out: Part) {
  for (const s of [-1, 1]) {
    const x = (o: number) => AX + s * (CX + CR + o)
    tube(out.m, [[x(0.75), 2.9, 14.6], [x(0.7), 2.95, 14.3], [x(0.14), 3.3, 13.2], [x(0.1), 3.36, 12.7], [x(0.1), 3.36, 4.5], [x(0.24), 3.2, 4.3], [x(0.24), 3.2, 3.95], [x(0.1), 3.36, 3.7], [x(0.1), 3.36, LOW + 0.9]], 0.055, 6, { mat: 'copper', tint: '#5b7a70' }) // prettier-ignore
  }
}

export function bay(out: Part, fine: boolean) {
  body(out, fine)
  mouldings(out, fine)
  pediment(out, fine)
  attic(out, fine)
  if (fine) pipes(out)
}
