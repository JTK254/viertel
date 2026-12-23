// What the masons of 1908 carved for the old house (architect Hermann Schaedtler, 1857–1931): windows with stone crosses,
// tracery, the portal, the arms over the great window and Saint George on his horse. Every part faces −y and has its origin on the wall.
// Two sculptures have a known maker and are free: Saint George by Hugo Lederer (1871–1940) and the figure of Art over the portal by
// Wilhelm Bolte (1859–1941). Who made the lions, the heads, the knights and the warriors was not found, so plain stone stands there.
import { figure, front, IRON, lump, relief, volute } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, tube } from '../../../../../kit/shapes.ts'
import { BLACK, glaze, reveal, type Rect } from './lwl-museum-wall.ts'

/** A paint with its details, as the figures of the kit want it. */
type Stone = Exclude<Paint, string>
export const TRIM: Stone = { mat: 'stone', tint: '#b2a589' },
  CARVED: Stone = { mat: 'stone', tint: '#a99c80' },
  SUNK: Stone = { mat: 'stone', tint: '#877b62' },
  WOOD = '#6b4128'
/** The ground of the finer carvings: darker than what stands out of it. */
const GROUND: Stone = { mat: 'stone', tint: '#8f8369' },
  STATUE: Stone = { mat: 'stone', tint: '#bcb5a4' }

const bend = (a: V2, b: V2, c: V2, n = 7): V2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n,
      s = 1 - t
    return [s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]
  })
const arc = (u: number, v: number, a: number, b: number, from: number, to: number, n: number): V2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const w = from + ((to - from) * i) / n
    return [u + Math.cos(w) * a, v + Math.sin(w) * b]
  })
/** A round moulding along a line drawn on the wall. */
const rib = (m: Mesh, f: Face, line: V2[], d: number, r: number, p: Paint = TRIM, sides = 5) =>
  tube(
    m,
    line.map(q => f.at(q[0], q[1], d)),
    r,
    sides,
    p,
  )

/** A scroll of foliage: winds inwards from `from` (radians) around u, v and ends in a bud. */
function scroll(m: Mesh, f: Face, u: number, v: number, r: number, from: number, turn: number, d: number, t: number, p: Paint = TRIM) {
  const n = 11,
    line = Array.from({ length: n }, (_, i): V2 => {
      const k = i / (n - 1),
        a = from + turn * k,
        q = r * (1 - 0.72 * k)
      return [u + Math.cos(a) * q, v + Math.sin(a) * q]
    })
  tube(
    m,
    line.map(q => f.at(q[0], q[1], d)),
    i => t * (1 - (0.45 * i) / n),
    4,
    p,
  )
  lump(m, f.at(...line[n - 1], d), t * 1.7, p, 1, 3, 5)
}
/** Upright panel of foliage as on the jambs of the portal: a vase, a stem, and pairs of scrolls that open to either side. Origin: middle of its lower edge. */
function foliage(w: number, h: number): Part {
  const part = new Part(),
    m = part.m,
    f = front(),
    W = w / 2,
    foot = w * 0.62,
    n = Math.round((h - foot) / (w * 0.72)),
    s = (h - foot - 0.03) / n,
    t = w * 0.055
  f.panel(m, -W, 0, W, h, 0.006, GROUND)
  rib(
    m,
    f,
    [
      [-W, 0],
      [-W, h],
      [W, h],
      [W, 0],
      [-W, 0],
    ],
    0.012,
    w * 0.045,
  )
  // the vase
  for (const [v, r, k] of [
    [0.1, 0.15, 0.5],
    [0.26, 0.09, 1],
    [0.42, 0.21, 0.8],
    [0.56, 0.17, 0.35],
  ])
    lump(m, f.at(0, w * v, 0.01), w * r, TRIM, k, 4, 7)
  tube(m, [f.at(0, foot, 0.02), f.at(0, h - s * 0.4, 0.02)], t * 0.8, 4, TRIM)
  for (let i = 0; i < n; i++) {
    const v = foot + s * (i + 0.5)
    for (const k of [-1, 1]) {
      // the direction changes from pair to pair, as if the stem swung
      const up = i % 2 ? 1 : -1
      scroll(m, f, k * w * 0.235, v, w * 0.2, k > 0 ? Math.PI : 0, -k * up * 7.2, 0.022, t)
      lump(m, f.at(k * w * 0.4, v + s * 0.44 * up, 0.012), w * 0.06, TRIM, 1.5, i + 2, 5)
    }
    lump(m, f.at(0, v + s * 0.46, 0.024), w * 0.085, TRIM, 1.2, i, 6)
  }
  return part
}
/** Oval frame between scrolls: the plate on the pedestals. A smooth boss stands for the lion's head. Origin: its middle. */
function bossPlate(w: number, h: number): Part {
  const part = new Part(),
    m = part.m,
    f = front(),
    [a, b] = [w * 0.29, h * 0.31]
  f.panel(m, -w / 2, -h / 2, w / 2, h / 2, 0.006, GROUND)
  rib(
    m,
    f,
    [
      [-w / 2, -h / 2],
      [-w / 2, h / 2],
      [w / 2, h / 2],
      [w / 2, -h / 2],
      [-w / 2, -h / 2],
    ],
    0.012,
    0.02,
  )
  rib(m, f, arc(0, 0, a, b, 0, 6.2832, 20), 0.03, 0.024)
  ball(m, f.at(0, 0, 0.02), 0.13, TRIM)
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      scroll(m, f, s * w * 0.32, t * h * 0.36, w * 0.13, t > 0 ? -Math.PI / 2 : Math.PI / 2, s * t * 6, 0.028, 0.018)
      lump(m, f.at(s * w * 0.42, t * h * 0.18, 0.015), 0.03, TRIM, 1.6, 3, 5)
    }
  for (const t of [-1, 1]) lump(m, f.at(0, t * h * 0.41, 0.02), 0.05, TRIM, 0.8, 9, 7)
  return part
}

/** Stone window: `cols` lights side by side, crossed by transoms at the heights `trans`. Origin: middle of its lower edge. */
export function crossWindow(
  w: number,
  h: number,
  cols: number,
  trans: readonly number[],
  fine: boolean,
  hood = true,
  room: 'office' | 'dark' = 'dark',
): Part {
  const part = new Part(),
    m = part.m,
    f = front(),
    W = w / 2
  if (!fine) {
    glaze(part, f, [-W, 0, W, h], 0.03, { sashes: cols, frame: WOOD, fw: 0.12, room })
    return part
  }
  reveal(m, f, [-W, 0, W, h], -0.34, 0.04, TRIM)
  m.paint(TRIM)
  for (const s of [-1, 1]) f.block(m, s > 0 ? W : -W - 0.17, -0.02, s > 0 ? W + 0.17 : -W, h + 0.2, -0.03, 0.045)
  f.block(m, -W, h, W, h + 0.2, -0.03, 0.045)
  f.block(m, -W - 0.24, -0.17, W + 0.24, 0, -0.34, 0.11)
  if (hood) {
    f.block(m, -W - 0.2, h + 0.2, W + 0.2, h + 0.26, -0.02, 0.09)
    f.block(m, -W - 0.24, h + 0.26, W + 0.24, h + 0.33, -0.02, 0.14)
  }
  const us = Array.from({ length: cols + 1 }, (_, i) => -W + (w * i) / cols),
    vs = [0, ...trans, h]
  for (let i = 1; i < cols; i++) f.block(m, us[i] - 0.08, 0, us[i] + 0.08, h, -0.26, -0.02)
  for (const v of trans) f.block(m, -W, v - 0.075, W, v + 0.075, -0.25, -0.035)
  for (let i = 0; i < cols; i++)
    for (let j = 0; j + 1 < vs.length; j++)
      glaze(
        part,
        f,
        [us[i] + (i ? 0.07 : 0), vs[j] + (j ? 0.06 : 0), us[i + 1] - (i + 1 < cols ? 0.07 : 0), vs[j + 1] - (j + 2 < vs.length ? 0.06 : 0)],
        -0.24,
        { frame: WOOD, fw: 0.07, room },
        0.3 + i * 0.07,
      )
  return part
}

/** Sunk panel with tracery, `n` fields wide. `lily`: the leaning fish bladders of the parapets. `arches`: the little arcades over the windows. Origin: lower left corner. */
export function tracery(w: number, h: number, n: number, fine: boolean, kind: 'lily' | 'arches' = 'lily'): Part {
  const part = new Part(),
    m = part.m,
    f = front()
  if (!fine) {
    f.panel(m, 0, 0, w, h, 0.02, SUNK)
    return part
  }
  f.panel(m, 0, 0, w, h, -0.1, SUNK)
  reveal(m, f, [0, 0, w, h], -0.1, 0.04, TRIM)
  const s = w / n
  for (let i = 0; i < n; i++) {
    const c = s * (i + 0.5),
      at = (u: number, v: number): V2 => [c + u * s, v * h]
    if (kind === 'lily')
      for (const k of [-1, 1]) {
        rib(m, f, bend(at(0, 0.02), at(k * 0.72, 0.1), at(k * 0.36, 0.94)), -0.055, 0.04)
        rib(m, f, bend(at(0, 0.05), at(k * 0.02, 0.6), at(k * 0.36, 0.94)), -0.06, 0.032)
        rib(m, f, bend(at(0, 0.4), at(k * 0.2, 0.66), at(0, 0.98), 5), -0.06, 0.028)
        rib(m, f, bend(at(k * 0.5, 0.02), at(k * 0.3, 0.12), at(k * 0.49, 0.36), 4), -0.06, 0.028)
        lump(m, f.at(...at(k * 0.36, 0.9), -0.05), 0.055, TRIM, 1, 3 + i, 5)
      }
    else {
      const r = s * 0.46,
        v = h * 0.34
      rib(m, f, [[c - r, 0], [c - r, v], ...arc(c, v, r, r, Math.PI, 0, 8).slice(1, -1), [c + r, v], [c + r, 0]], -0.055, 0.03)
      for (const k of [-1, 1]) rib(m, f, bend([c + k * r, v], [c + k * r * 0.2, v * 0.9], [c, v + r * 0.62], 4), -0.065, 0.024)
      if (h > r + v + 0.1) {
        rib(m, f, arc(c, (h + v + r) / 2, (h - v - r) * 0.42, (h - v - r) * 0.42, 0, 6.2832, 9), -0.06, 0.024)
        rib(
          m,
          f,
          [
            [c - r, v],
            [c - r, h],
          ],
          -0.06,
          0.024,
        )
      }
    }
  }
  return part
}

/** Small console with a leaf under a cornice or a pilaster: tip at v = 0, top at `h`. */
export function drop(w: number, h: number, d: number, fine: boolean): Part {
  const part = new Part(),
    m = part.m,
    f = front()
  if (!fine) return part
  m.paint(TRIM)
  f.block(m, -w / 2, h * 0.72, w / 2, h, 0, d)
  f.block(m, -w * 0.42, h * 0.42, w * 0.42, h * 0.72, 0, d * 0.78)
  f.block(m, -w * 0.3, h * 0.16, w * 0.3, h * 0.42, 0, d * 0.5)
  lump(m, f.at(0, h * 0.12, d * 0.25), w * 0.26, CARVED, 1.1, 5, 6)
  lump(m, f.at(0, h * 0.55, d * 0.72), w * 0.3, CARVED, 1, 8, 6)
  return part
}
/** Bracket under the balcony: two scrolls on top of each other. */
export function bracket(fine: boolean): Part {
  const part = new Part(),
    m = part.m,
    f = front()
  if (!fine) {
    f.block(m, -0.17, 0, 0.17, 1, 0, 0.5, TRIM)
    return part
  }
  m.paint(TRIM)
  f.block(m, -0.2, 0.72, 0.2, 1, 0, 1)
  f.block(m, -0.17, 0.4, 0.17, 0.72, 0, 0.72)
  f.block(m, -0.17, 0.12, 0.17, 0.4, 0, 0.4)
  f.block(m, -0.14, -0.04, 0.14, 0.12, 0, 0.2)
  for (const [y, z, r] of [
    [-0.86, 0.66, 0.15],
    [-0.56, 0.34, 0.13],
    [-0.28, 0.06, 0.1],
  ])
    volute(m, [0, y, z], [1, 0, 0], r, 0.38)
  return part
}

/** Round turret on a carved console, as it stands on the corners of the great bay. Origin on its axis, at the tip. */
export function turret(fine: boolean): Part {
  const part = new Part(),
    m = part.m,
    n = fine ? 16 : 6
  lathe(
    m,
    [0, 0, 0],
    fine
      ? [
          [0.03, 0],
          [0.13, 0.1],
          [0.1, 0.18],
          [0.2, 0.34],
          [0.24, 0.5],
          [0.2, 0.56],
          [0.27, 0.72],
          [0.36, 0.95],
          [0.4, 1.02],
          [0.4, 1.1],
          [0.3, 1.18],
        ]
      : [
          [0.05, 0],
          [0.4, 1.1],
        ],
    n,
    CARVED,
  )
  if (!fine) {
    lathe(
      m,
      [0, 0, 1.1],
      [
        [0.3, 0],
        [0.4, 1.8],
        [0, 1.85],
      ],
      n,
      TRIM,
    )
    return part
  }
  // the shaft is twisted like a rope
  m.paint(TRIM)
  m.sheet(9, 25, (i, j) => {
    const t = i / 8,
      a = ((j % 24) / 24) * 6.2832,
      r = 0.3 + 0.045 * Math.cos(6 * a + t * 5),
      z = 1.18 + t * 1.22
    return { p: [Math.cos(a) * r, Math.sin(a) * r, z], n: [Math.cos(a), Math.sin(a), 0], u: a * 0.3, v: z }
  })
  lathe(
    m,
    [0, 0, 2.4],
    [
      [0.3, 0],
      [0.36, 0.05],
      [0.34, 0.12],
      [0.42, 0.24],
      [0.46, 0.3],
      [0.46, 0.4],
      [0.38, 0.44],
      [0, 0.47],
    ],
    n,
    TRIM,
  )
  return part
}

/** Horse and rider: Saint George by Hugo Lederer (1871–1940), 1908, on a slab carried by three stepped brackets. Origin: middle of the top of the slab. */
export function saintGeorge(fine: boolean): Part {
  const part = new Part(),
    m = part.m,
    f = front(),
    ROCK: Stone = { mat: 'stone', tint: '#b9b3a2' },
    q = fine ? 12 : 5
  f.block(m, -1.75, -0.42, 1.75, 0, 0, 1.12, STATUE)
  for (const u of [-1.3, 0, 1.3]) {
    f.block(m, u - 0.24, -0.78, u + 0.24, -0.42, 0, 0.98, STATUE)
    f.block(m, u - 0.22, -1.16, u + 0.22, -0.78, 0, 0.68, STATUE)
    f.block(m, u - 0.2, -1.62, u + 0.2, -1.16, 0, 0.36, STATUE)
  }
  const limb = (path: V3[], r: number[], p = STATUE, sides = q) =>
    tube(
      m,
      path.map(v => [v[0], -v[1], v[2]] as V3),
      i => r[i],
      sides,
      p,
      true,
    )
  // the horse walks to the left and turns its head to the square; u, distance from the wall, height
  limb(
    [
      [-0.82, 0.6, 1.62],
      [-0.5, 0.6, 1.6],
      [0, 0.58, 1.55],
      [0.55, 0.55, 1.56],
      [0.98, 0.52, 1.62],
      [1.2, 0.5, 1.56],
    ],
    [0.34, 0.5, 0.52, 0.5, 0.48, 0.3],
  )
  limb(
    [
      [-0.6, 0.6, 1.75],
      [-0.88, 0.62, 2.2],
      [-1.05, 0.68, 2.62],
      [-1.12, 0.76, 2.92],
    ],
    [0.46, 0.37, 0.28, 0.2],
  )
  limb(
    [
      [-1.08, 0.74, 2.95],
      [-1.2, 0.92, 2.74],
      [-1.3, 1.1, 2.42],
      [-1.32, 1.14, 2.26],
    ],
    [0.17, 0.2, 0.13, 0.1],
  )
  limb(
    [
      [-0.62, 0.86, 1.5],
      [-0.62, 0.88, 0.95],
      [-0.56, 0.86, 0.72],
      [-0.58, 0.86, 0.12],
      [-0.66, 0.9, 0],
    ],
    [0.23, 0.13, 0.12, 0.08, 0.13],
  )
  limb(
    [
      [-0.86, 0.42, 1.45],
      [-1.2, 0.46, 1.12],
      [-1.28, 0.46, 0.92],
      [-1.1, 0.46, 0.55],
      [-1.2, 0.48, 0.42],
    ],
    [0.22, 0.13, 0.11, 0.08, 0.12],
  )
  limb(
    [
      [1.02, 0.76, 1.5],
      [1.1, 0.78, 0.98],
      [1.26, 0.76, 0.72],
      [1.16, 0.78, 0.16],
      [1.06, 0.82, 0],
    ],
    [0.36, 0.2, 0.12, 0.09, 0.14],
  )
  limb(
    [
      [0.95, 0.34, 1.4],
      [0.82, 0.34, 0.9],
      [0.96, 0.34, 0.66],
      [0.8, 0.34, 0.14],
      [0.7, 0.36, 0],
    ],
    [0.3, 0.18, 0.12, 0.09, 0.13],
  )
  limb(
    [
      [1.28, 0.44, 1.75],
      [1.52, 0.42, 1.4],
      [1.5, 0.42, 0.8],
      [1.42, 0.42, 0.4],
    ],
    [0.12, 0.15, 0.13, 0.05],
  )
  // the rider
  limb(
    [
      [0.02, 0.56, 1.95],
      [0.06, 0.56, 2.35],
      [0.04, 0.58, 2.75],
      [0.0, 0.6, 2.95],
    ],
    [0.27, 0.25, 0.31, 0.14],
  )
  limb(
    [
      [-0.02, 0.62, 2.98],
      [-0.05, 0.65, 3.16],
      [-0.04, 0.63, 3.36],
    ],
    [0.13, 0.17, 0.1],
  )
  limb(
    [
      [0.1, 0.8, 2.02],
      [-0.3, 1.02, 1.86],
      [-0.24, 1.08, 1.3],
      [-0.36, 1.12, 1.18],
    ],
    [0.2, 0.17, 0.11, 0.1],
  )
  limb(
    [
      [-0.02, 0.86, 2.78],
      [-0.1, 1.02, 2.48],
      [-0.36, 0.98, 2.36],
    ],
    [0.13, 0.1, 0.08],
  )
  if (!fine) return part
  limb(
    [
      [0.06, 0.34, 2.78],
      [0.12, 0.34, 2.46],
      [-0.24, 0.6, 2.34],
    ],
    [0.13, 0.1, 0.08],
  )
  for (const s of [-1, 1])
    limb(
      [
        [-1.08 + s * 0.09, 0.72, 3],
        [-1.08 + s * 0.13, 0.72, 3.2],
      ],
      [0.06, 0.015],
      STATUE,
      5,
    )
  // mane, bridle and lance
  for (let i = 0; i < 7; i++) {
    const t = i / 6
    lump(m, [-0.5 - 0.5 * t, -(0.5 + 0.1 * t), 2.2 + 0.78 * t], 0.13, STATUE, 1.2, i + 2, 6)
  }
  limb(
    [
      [-1.24, 1.06, 2.56],
      [-0.7, 1, 2.3],
      [-0.34, 1, 2.36],
    ],
    [0.02, 0.02, 0.02],
    STATUE,
    4,
  )
  limb(
    [
      [0.95, 0.95, 3.1],
      [-0.1, 1.08, 2.42],
      [-1, 1.12, 0.5],
      [-1.15, 1.12, 0.2],
    ],
    [0.035, 0.04, 0.035, 0.02],
    STATUE,
    6,
  )
  // the dragon under the hooves
  for (const [u, d, z, r] of [
    [-1.35, 0.7, 0.16, 0.24],
    [-1.05, 0.8, 0.22, 0.28],
    [-0.4, 0.6, 0.25, 0.32],
    [0, 0.6, 0.3, 0.36],
    [0.4, 0.55, 0.24, 0.3],
    [-1.5, 0.86, 0.34, 0.16],
  ])
    lump(m, [u, -d, z], r, ROCK, 0.85, Math.round(u * 10) + 40, 8)
  limb(
    [
      [0.4, 0.7, 0.3],
      [0.75, 1, 0.24],
      [0.45, 1.05, 0.12],
      [0.1, 1.02, 0.1],
    ],
    [0.2, 0.14, 0.08, 0.03],
    ROCK,
  )
  limb(
    [
      [-0.2, 0.3, 0.3],
      [0.2, 0.2, 0.95],
      [0.6, 0.2, 0.6],
    ],
    [0.1, 0.16, 0.04],
    ROCK,
  )
  return part
}

/** Plaque with scrolls and a coat of arms on the west side: a rolled shield under a crown, a small oval hanging below. Origin: its middle. */
export function cartouche(fine: boolean): Part {
  const part = new Part(),
    m = part.m,
    f = front(),
    ring = (u: number, v: number, a: number, b: number) => arc(u, v, a, b, 0, 6.2832, 20).slice(0, -1),
    slab = (line: V2[], d0: number, d1: number, p: Paint) => {
      m.face(
        line.map(q => f.at(q[0], q[1], d1)),
        p,
      )
      line.forEach((q, k) => {
        const r = line[(k + 1) % line.length]
        m.face([f.at(q[0], q[1], d1), f.at(q[0], q[1], d0), f.at(r[0], r[1], d0), f.at(r[0], r[1], d1)])
      })
    }
  if (!fine) {
    f.panel(m, -0.6, -1.4, 0.6, 1.4, 0.05, CARVED)
    return part
  }
  const half: V2[] = [
    [0.2, -1.55],
    [0.42, -1.2],
    [0.4, -0.92],
    [0.74, -0.72],
    [0.8, -0.35],
    [0.66, 0],
    [0.8, 0.4],
    [0.74, 0.82],
    [0.5, 1],
    [0.46, 1.3],
    [0.2, 1.5],
  ]
  slab([...half, ...half.map(q => [-q[0], q[1]] as V2).reverse()], 0, 0.1, CARVED)
  slab(ring(0, 0.12, 0.5, 0.74), 0.1, 0.2, TRIM)
  rib(m, f, arc(0, 0.12, 0.52, 0.76, 0, 6.2832, 26), 0.17, 0.075)
  slab(ring(0, -1.1, 0.26, 0.3), 0.1, 0.17, { mat: 'stone', tint: '#7f7a60' })
  rib(m, f, arc(0, -1.1, 0.28, 0.32, 0, 6.2832, 18), 0.15, 0.045)
  // crown
  f.block(m, -0.4, 1.02, 0.4, 1.16, 0.08, 0.28, TRIM)
  for (let k = -2; k <= 2; k++) lump(m, f.at(k * 0.18, 1.28 + (k % 2 ? 0 : 0.06), 0.2), 0.11, TRIM, 1.4, k + 4, 7)
  lump(m, f.at(0, 1.5, 0.18), 0.12, TRIM, 1.1, 9, 7)
  m.paint(TRIM)
  for (const s of [-1, 1]) {
    for (const [u, v, r] of [
      [0.68, 0.78, 0.22],
      [0.7, -0.5, 0.24],
      [0.4, -1.42, 0.15],
      [0.56, 1.2, 0.14],
    ])
      volute(m, f.at(s * u, v, 0.14), [0, 1, 0], r, 0.24)
    // fruit hangs between the scrolls
    for (let k = 0; k < 5; k++) lump(m, f.at(s * (0.72 + 0.03 * Math.sin(k * 2)), 0.44 - k * 0.15, 0.13), 0.085, CARVED, 1, k + 11, 6)
  }
  return part
}

/** A smooth ball of stone. */
const ball = (m: Mesh, at: V3, r: number, p: Paint) =>
  lathe(
    m,
    [at[0], at[1], at[2] - r],
    Array.from({ length: 9 }, (_, i): V2 => [Math.sin((i / 8) * Math.PI) * r, (1 - Math.cos((i / 8) * Math.PI)) * r]),
    14,
    p,
  )
/** Plain round shaft with foot and cap, as high as the figure it stands for. */
const shaft = (m: Mesh, at: V3, h: number, r = 0.15) =>
  lathe(
    m,
    at,
    [
      [r * 1.5, 0],
      [r * 1.5, 0.08],
      [r * 1.1, 0.16],
      [r, 0.24],
      [r * 0.88, h - 0.2],
      [r * 1.2, h - 0.1],
      [r * 1.3, h],
      [0, h],
    ],
    14,
    TRIM,
  )
/** Stone ball on a foot, where a seated lion with a shield keeps watch. Origin: middle of its foot. */
function finial(): Part {
  const part = new Part(),
    m = part.m
  box(m, [0, 0, 0], 0.5, 0.5, 0.08, 0, STATUE)
  lathe(
    m,
    [0, 0, 0.08],
    [
      [0.2, 0],
      [0.2, 0.08],
      [0.11, 0.16],
      [0.11, 0.24],
      [0.16, 0.3],
    ],
    14,
    CARVED,
  )
  ball(m, [0, 0, 0.6], 0.25, CARVED)
  return part
}

/** The portal: two columns with carved feet, the arch, the name of the house, above it a niche between two stone balls. Origin: the threshold, in the plane of the wall. */
export function portal(fine: boolean): Part {
  const part = new Part(),
    m = part.m,
    f = front(),
    R = 1.07,
    SP = 2.95,
    B = 1.62,
    D = 0.24,
    E = 4.72
  if (!fine) {
    f.block(m, -2.3, 0, 2.3, 6.2, 0, 0.5, TRIM)
    f.panel(m, -R, 0, R, SP + 0.8, 0.52, { mat: 'metal', tint: '#8b8f91' })
    f.block(m, -1, 6.2, 1, 8.8, 0, 0.3, TRIM)
    f.panel(m, -0.6, 6.4, 0.6, 8.4, 0.32, SUNK)
    return part
  }
  const jamb = foliage(0.36, 1.66),
    pilaster = foliage(0.22, 1.36),
    plate = bossPlate(0.6, 0.74)
  // body with the arched opening
  const bow = arc(0, SP, R, R, Math.PI, 0, 18),
    body: V2[] = [[-B, -0.4], [-R, -0.4], ...bow, [R, -0.4], [B, -0.4], [B, E], [-B, E]]
  m.face(
    body.map(q => f.at(q[0], q[1], D)),
    TRIM,
  )
  m.paint(TRIM)
  const line: V2[] = [[-R, -0.4], ...bow, [R, -0.4]]
  for (let i = 0; i + 1 < line.length; i++) {
    const [p, q] = [line[i], line[i + 1]]
    m.face([f.at(p[0], p[1], D), f.at(p[0], p[1], -0.62), f.at(q[0], q[1], -0.62), f.at(q[0], q[1], D)])
  }
  // steel doors, a strip of glass over them, and in the arch the old wrought iron
  const STEEL: Paint = { mat: 'lacquer', tint: '#7c827f' }
  f.panel(m, -R, 0.02, 0, SP - 0.22, -0.5, STEEL)
  f.panel(m, 0, 0.02, R, SP - 0.22, -0.5, STEEL)
  f.block(m, -0.006, 0.02, 0.006, SP - 0.22, -0.5, -0.495, BLACK)
  for (const s of [-1, 1]) f.block(m, s > 0 ? R - 0.07 : -R, 0, s > 0 ? R : -R + 0.07, SP, -0.5, -0.4, IRON)
  glaze(part, f, [-R, SP - 0.2, R, SP + R], -0.55, { frame: '#55585a', fw: 0.02, room: 'dark' })
  f.block(m, -R, SP - 0.24, R, SP - 0.18, -0.56, -0.46, STEEL)
  f.block(m, -R, SP - 0.02, R, SP + 0.05, -0.56, -0.42, IRON)
  for (const s of [-1, 1]) {
    tube(m, [f.at(s * 0.09, 0.95, -0.42), f.at(s * 0.09, 1.55, -0.42)], 0.018, 6, STEEL)
    for (const [u, v, r, t] of [
      [0.32, 0.36, 0.26, 1],
      [0.7, 0.3, 0.2, -1],
      [0.36, 0.76, 0.17, -1],
      [0.7, 0.62, 0.13, 1],
    ]) {
      const q = Array.from({ length: 22 }, (_, i): V2 => {
        const a = i * 0.52 * t * s + (s > 0 ? 0 : Math.PI),
          k = r * (1 - i / 25)
        return [s * u + Math.cos(a) * k, SP + 0.06 + v + Math.sin(a) * k]
      })
      rib(m, f, q, -0.46, 0.014, IRON, 4)
    }
  }
  rib(m, f, arc(0, SP, R - 0.05, R - 0.05, Math.PI, 0, 16), -0.46, 0.03, IRON, 4)
  lump(m, f.at(0, SP + 0.55, -0.44), 0.11, IRON, 1.2, 6, 7)
  // archivolt: rolls, and between them a row of eggs
  for (const [r, d, t] of [
    [R + 0.05, D + 0.02, 0.045],
    [R + 0.15, D + 0.05, 0.055],
    [R + 0.36, D + 0.07, 0.05],
  ])
    rib(m, f, arc(0, SP, r, r, Math.PI, 0, 20), d, t, TRIM, 6)
  for (let i = 0; i < 21; i++) {
    const a = ((i + 0.5) / 21) * Math.PI
    lump(m, f.at(Math.cos(a) * (R + 0.255), SP + Math.sin(a) * (R + 0.255), D + 0.03), 0.058, CARVED, 1, i, 5)
  }
  for (const s of [-1, 1]) {
    // imposts and carved strips beside the door
    f.block(m, s > 0 ? R - 0.03 : -B, SP - 0.16, s > 0 ? B : -R + 0.03, SP, 0, D + 0.12, TRIM)
    f.block(m, s > 0 ? R - 0.02 : -B, SP - 0.26, s > 0 ? B : -R + 0.02, SP - 0.16, 0, D + 0.07, TRIM)
    part.on(f, jamb, s * ((R + B) / 2), 0.92, D)
    f.block(m, s > 0 ? R + 0.02 : -B, -0.4, s > 0 ? B : -R - 0.02, 0.78, 0, D + 0.05, TRIM)
    // spandrels
    m.face(
      [[1.6, SP + 0.5], [1.6, E - 0.06], [0.72, E - 0.06], ...arc(0, SP, R + 0.44, R + 0.44, 1.12, 0.36, 7)]
        .map((q): V3 => f.at(s * q[0], q[1], D + 0.006))
        [s > 0 ? 'slice' : 'reverse'](),
      GROUND,
    )
    scroll(m, f, s * 1.36, SP + 1.42, 0.16, s > 0 ? Math.PI : 0, s * 7, D + 0.025, 0.026)
    scroll(m, f, s * 1.5, SP + 1.08, 0.085, Math.PI / 2, s * 6.5, D + 0.025, 0.02)
    scroll(m, f, s * 1.06, SP + 1.6, 0.085, 0, s * 6.5, D + 0.025, 0.02)
    lump(m, f.at(s * 1.54, SP + 1.64, D + 0.02), 0.05, TRIM, 1, 4, 6)
    // pedestal, column, block of the entablature
    const x = s * 1.96
    f.block(m, x - 0.44, -0.5, x + 0.44, 0.12, 0, 0.86, TRIM)
    f.block(m, x - 0.36, 0.12, x + 0.36, 0.98, 0, 0.76, TRIM)
    part.on(f, plate, x, 0.55, 0.76)
    f.block(m, x - 0.41, 0.98, x + 0.41, 1.05, 0, 0.81, TRIM)
    f.block(m, x - 0.46, 1.05, x + 0.46, 1.13, 0, 0.87, TRIM)
    f.block(m, x - 0.36, 1.13, x + 0.36, E, 0, 0.12, TRIM)
    const c: V3 = [x, -0.44, 0]
    lathe(
      m,
      c,
      [
        [0.31, 1.13],
        [0.32, 1.2],
        [0.28, 1.25],
        [0.3, 1.31],
        [0.25, 1.36],
      ],
      18,
      TRIM,
    )
    // the drum below the flutes: two smooth bosses, in place of the masks, between garlands and scrolls that wind round it
    lathe(
      m,
      c,
      [
        [0.24, 1.36],
        [0.235, 1.92],
        [0.24, 2.48],
      ],
      18,
      CARVED,
    )
    const round = (a: number, z: number, out = 0): V3 => [c[0] + Math.sin(a) * (0.24 + out), c[1] - Math.cos(a) * (0.24 + out), z]
    for (const z of [1.42, 2.42]) for (let i = 0; i < 14; i++) lump(m, round((i / 14) * 6.2832, z), 0.036, TRIM, 0.9, i, 5)
    for (let i = 0; i < 9; i++) {
      // a swag of fruit from side to side
      const t = i / 4 - 1
      lump(m, round(t * 1.25, 1.86 + 0.13 * t * t), 0.034 + 0.016 * (1 - t * t), TRIM, 1, i + 3, 6)
    }
    for (const [z, k] of [
      [1.62, 0.085],
      [2.2, 0.08],
    ]) {
      lump(m, round(0, z, 0.01), k, TRIM, 1.25, Math.round(z * 9), 9)
      for (const q of [-1, 1])
        tube(
          m,
          Array.from({ length: 12 }, (_, i): V3 => {
            const w = i * 0.62,
              e = 0.12 * (1 - i / 15)
            return round(q * (0.92 + Math.cos(w) * e * 3.6), z + Math.sin(w) * e, 0.012)
          }),
          i => 0.022 - i * 0.001,
          4,
          TRIM,
        )
    }
    lathe(
      m,
      c,
      [
        [0.26, 2.47],
        [0.3, 2.52],
        [0.3, 2.58],
        [0.25, 2.62],
      ],
      18,
      TRIM,
    )
    m.paint(TRIM)
    m.sheet(4, 81, (i, j) => {
      const a = ((j % 80) / 80) * 6.2832,
        z = [2.62, 2.72, 4.18, 4.26][i],
        q = i === 1 || i === 2 ? 0.05 : 0,
        r = (0.25 - 0.035 * ((z - 2.6) / 1.7)) * (1 - q - q * Math.cos(20 * a)),
        lean = q * 14 * Math.sin(20 * a),
        [x, y] = [Math.cos(a) + lean * Math.sin(a), Math.sin(a) - lean * Math.cos(a)],
        l = Math.hypot(x, y)
      return { p: [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, z], n: [x / l, y / l, 0], u: a * 0.25, v: z }
    })
    // capital
    lathe(
      m,
      c,
      [
        [0.21, 4.26],
        [0.24, 4.29],
        [0.21, 4.33],
        [0.22, 4.45],
        [0.29, 4.56],
        [0.31, 4.6],
      ],
      16,
      CARVED,
    )
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + (k * Math.PI) / 2
      volute(m, [c[0] + Math.cos(a) * 0.29, c[1] + Math.sin(a) * 0.29, 4.5], [-Math.sin(a), Math.cos(a), 0], 0.09, 0.09)
    }
    box(m, [c[0], c[1], 4.6], 0.66, 0.66, 0.12, 0, TRIM)
    f.block(m, x - 0.32, E, x + 0.32, 5.62, 0, 0.74, TRIM)
    // a smooth boss stands for the head with its helmet
    ball(m, f.at(x, 5.32, 0.74), 0.15, CARVED)
    f.block(m, x - 0.36, E, x + 0.36, E + 0.1, 0, 0.78, TRIM)
    out3(m, f, x - 0.32, x + 0.32, 0.74)
    part.put(finial(), [s * 2.08, -0.5, 6.3])
  }
  // frieze with the old name of the house, then the cornice
  f.block(m, -1.62, E, 1.62, 5.62, 0, 0.36, TRIM)
  f.block(m, -1.62, E, 1.62, E + 0.1, 0, 0.42, TRIM)
  f.block(m, -1.62, E + 0.1, 1.62, E + 0.17, 0, 0.39, TRIM)
  out3(m, f, -1.62, 1.62, 0.36)
  part.signs.push({ text: 'LANDESMUSEUM', at: [0, -0.38, 5.08], bearing: 180, w: 2.9, h: 0.3, kind: 'letters', fg: '#8a7650' })
  // the niche with its pale figure: Art, by Wilhelm Bolte (1859–1941), 1909
  const Z = 6.3,
    N = 0.62,
    TOP = Z + 1.72
  f.block(m, -1, Z, 1, Z + 0.1, 0, 0.6, TRIM)
  const hole: V2[] = [[-N, Z + 0.1], ...arc(0, TOP, N, N, Math.PI, 0, 14), [N, Z + 0.1]],
    head: V2[] = [
      [-0.98, Z + 0.1],
      ...hole,
      [0.98, Z + 0.1],
      [0.98, TOP],
      ...arc(0, TOP, 0.98, 0.98, 0, Math.PI, 16).slice(1, -1),
      [-0.98, TOP],
    ]
  m.face(
    head.map(q => f.at(q[0], q[1], 0.34)),
    TRIM,
  )
  const rim: V2[] = [[0.98, Z], [0.98, TOP], ...arc(0, TOP, 0.98, 0.98, 0, Math.PI, 16).slice(1, -1), [-0.98, TOP], [-0.98, Z]]
  for (let i = 0; i + 1 < rim.length; i++) {
    const [p, q] = [rim[i], rim[i + 1]]
    m.face([f.at(p[0], p[1], 0.34), f.at(p[0], p[1], 0), f.at(q[0], q[1], 0), f.at(q[0], q[1], 0.34)], TRIM)
  }
  m.paint({ mat: 'stone', tint: '#a89b7e' })
  const bay = (a: number, b: number, z: number): { p: V3; n: V3; u: number; v: number } => ({
    p: [-Math.cos(a) * N * Math.cos(b), -0.34 + Math.sin(a) * N * Math.cos(b), z + Math.sin(b) * N],
    n: [Math.cos(a) * Math.cos(b), -Math.sin(a) * Math.cos(b), -Math.sin(b)],
    u: a * N,
    v: z + b,
  })
  m.sheet(2, 13, (i, j) => bay((j / 12) * Math.PI, 0, i ? TOP : Z + 0.1))
  m.sheet(7, 13, (i, j) => bay((j / 12) * Math.PI, (i / 6) * (Math.PI / 2), TOP))
  for (const [r, d, t] of [
    [N + 0.04, 0.36, 0.035],
    [0.86, 0.37, 0.05],
    [1, 0.36, 0.08],
  ])
    rib(m, f, arc(0, TOP, r, r, Math.PI, 0, 18), d, t, TRIM, 6)
  for (let i = 0; i < 17; i++) {
    const a = ((i + 0.5) / 17) * Math.PI
    lump(m, f.at(Math.cos(a) * 0.76, TOP + Math.sin(a) * 0.76, 0.35), 0.04, CARVED, 1, i, 5)
  }
  part.put(figure({ h: 1.8, p: { mat: 'stone', tint: '#ddd8cc' }, seed: 6 }, true), [0, -0.3, Z + 0.1])
  lump(m, f.at(0, TOP + 1.16, 0.2), 0.17, CARVED, 1.15, 12, 9)
  for (const s of [-1, 1]) {
    part.on(f, pilaster, s * 0.8, Z + 0.25, 0.34)
    f.block(m, s * 0.8 - 0.19, TOP - 0.08, s * 0.8 + 0.19, TOP + 0.02, 0, 0.44, TRIM)
    lump(m, f.at(s * 0.2, TOP + 1.02, 0.2), 0.11, CARVED, 0.8, 9, 7)
    // half a shell on each side
    const K = 9,
      c: V3 = f.at(s * 0.98, Z + 0.06, 0.1),
      at = (i: number): V3 => {
        const a = (i / K) * (Math.PI / 2)
        return f.at(s * (0.98 + Math.cos(a) * 0.78), Z + 0.06 + Math.sin(a) * 0.95, i % 2 ? 0.24 : 0.12)
      }
    for (let i = 0; i < K; i++) m.face(s > 0 ? [c, at(i), at(i + 1)] : [c, at(i + 1), at(i)], TRIM)
    rib(m, f, arc(s * 0.98, Z + 0.06, 0.82, 0.99, s > 0 ? 0 : Math.PI, Math.PI / 2, 10), 0.14, 0.07, TRIM, 6)
    f.block(m, Math.min(s * 0.98, s * 1.86), Z - 0.02, Math.max(s * 0.98, s * 1.86), Z + 0.08, 0, 0.3, TRIM)
  }
  return part
}
/** Cornice of the portal over one stretch: a row of teeth and three steps, standing out of whatever is behind it by `d`. */
function out3(m: Mesh, f: Face, u0: number, u1: number, d: number) {
  m.paint(TRIM)
  const n = Math.max(2, Math.round((u1 - u0) / 0.13))
  for (let i = 0; i < n; i++) {
    const u = u0 + ((u1 - u0) * (i + 0.25)) / n
    f.block(m, u, 5.68, u + (u1 - u0) / n / 2, 5.8, d, d + 0.09)
  }
  for (const [a, b, e] of [
    [5.6, 5.68, 0.05],
    [5.8, 5.9, 0.14],
    [5.9, 6.12, 0.27],
    [6.12, 6.3, 0.34],
  ])
    f.block(m, u0 - (d > 0.5 ? e : 0), a, u1 + (d > 0.5 ? e : 0), b, 0, d + e)
}

/** Console and canopy between the lights of the great window, and between them a plain shaft where a knight stands. Origin: on the wall at the foot of the console, 3.9 m tall. */
function guard(): Part {
  const part = new Part(),
    m = part.m,
    y = -0.3
  lathe(
    m,
    [0, y, 0],
    [
      [0.03, 0],
      [0.12, 0.08],
      [0.09, 0.16],
      [0.16, 0.3],
      [0.28, 0.6],
      [0.33, 0.8],
      [0.38, 0.86],
      [0.38, 0.98],
      [0.3, 1.03],
      [0, 1.04],
    ],
    14,
    CARVED,
  )
  for (let k = 0; k < 9; k++) lump(m, [Math.cos(k * 0.7) * 0.26, y + Math.sin(k * 0.7) * 0.26, 0.56], 0.07, TRIM, 1.6, k, 5)
  shaft(m, [0, y, 1.04], 1.91, 0.19)
  lathe(
    m,
    [0, y, 2.95],
    [
      [0.2, 0],
      [0.34, 0.1],
      [0.36, 0.22],
      [0.26, 0.34],
      [0.3, 0.46],
      [0.18, 0.6],
      [0.2, 0.7],
      [0.08, 0.95],
      [0.02, 1.35],
    ],
    8,
    TRIM,
  )
  for (let k = 0; k < 6; k++) lump(m, [Math.cos(k * 1.05) * 0.31, y + Math.sin(k * 1.05) * 0.31, 3.22], 0.075, CARVED, 1.5, k + 3, 5)
  lump(m, [0, y, 4.3], 0.09, CARVED, 1.1, 2, 6)
  return part
}

/** All that surrounds the great window: frames, guards, and over it the arch with the arms of Westphalia. Coordinates of the wall: u from its left end, v over the museum's floor. */
export function greatWindow(fine: boolean): { part: Part; cuts: Rect[] } {
  const part = new Part(),
    m = part.m,
    f = front(),
    lights: Rect[] = [
      [1.93, 10.55, 3.1, 14.55],
      [3.95, 10.55, 9.45, 14.55],
      [10.35, 10.55, 11.5, 14.55],
    ]
  for (const q of lights)
    part.on(f, crossWindow(q[2] - q[0], 4, q[2] - q[0] > 3 ? 4 : 1, [1.4, 2.85], fine, false, 'dark'), (q[0] + q[2]) / 2, 10.55)
  const C = 6.7,
    A = 2.72,
    Z = 15,
    H = 2.3
  if (!fine) {
    m.face(
      arc(C, Z, A, H, 0, Math.PI, 8).map(q => f.at(q[0], q[1], 0.06)),
      CARVED,
    )
    for (const u of [3.52, 9.88]) f.block(m, u - 0.25, 11.6, u + 0.25, 15.6, 0, 0.45, TRIM)
    return { part, cuts: [] }
  }
  // the field of the arch, sunk into the wall
  const field: V2[] = arc(C, Z, A, H, 0, Math.PI, 20)
  m.face(
    field.map(q => f.at(q[0], q[1], 0.03)),
    SUNK,
  )
  for (const s of [-1, 1])
    relief(m, f, C + s * 1.7, Z + 0.72, 1.5, 1.36, {
      depth: 0.26,
      seed: 51 + s,
      lumps: 30,
      cols: 20,
      rows: 18,
      p: TRIM,
      mask: (x, y) => {
        const u = s * 1.7 + x * 0.75,
          v = 0.72 + y * 0.68
        return Math.max(0, 1 - (u / A) ** 2 - (v / H) ** 2) * 3
      },
    })
  // shield with the leaping horse of Westphalia, helmet above, a plain shaft on each side where a warrior stands
  const arms: V2[] = [
    [-0.5, 1.02],
    [-0.54, 0.5],
    [-0.34, 0.16],
    [0, 0.02],
    [0.34, 0.16],
    [0.54, 0.5],
    [0.5, 1.02],
  ]
  m.face(
    arms.map(q => f.at(C + q[0], Z + q[1], 0.26)),
    TRIM,
  )
  rib(
    m,
    f,
    [...arms, arms[0]].map(q => [C + q[0], Z + q[1]] as V2),
    0.22,
    0.05,
    TRIM,
  )
  const beast = (line: V2[], r: number[]) =>
    tube(
      m,
      line.map(q => f.at(C + q[0], Z + q[1], 0.29)),
      i => r[i],
      6,
      CARVED,
      true,
    )
  beast(
    [
      [-0.12, 0.62],
      [0.05, 0.56],
      [0.24, 0.42],
    ],
    [0.1, 0.1, 0.09],
  )
  beast(
    [
      [-0.12, 0.64],
      [-0.24, 0.8],
      [-0.34, 0.78],
    ],
    [0.08, 0.06, 0.03],
  )
  for (const [a, b] of [
    [
      [-0.16, 0.58],
      [-0.36, 0.56],
    ],
    [
      [-0.12, 0.54],
      [-0.3, 0.42],
    ],
    [
      [0.22, 0.38],
      [0.12, 0.2],
    ],
    [
      [0.28, 0.4],
      [0.3, 0.2],
    ],
    [
      [0.3, 0.48],
      [0.42, 0.62],
    ],
  ] as [V2, V2][])
    beast([a, b], [0.04, 0.02])
  lump(m, f.at(C, Z + 1.28, 0.26), 0.2, TRIM, 1.15, 5, 9)
  for (const s of [-1, 1]) {
    lump(m, f.at(C + s * 0.2, Z + 1.55, 0.24), 0.13, CARVED, 1.3, 7, 7)
    rib(m, f, bend([C + s * 0.2, Z + 1.3], [C + s * 0.6, Z + 1.55], [C + s * 0.4, Z + 1.85], 6), 0.22, 0.05, CARVED)
    shaft(m, [C + s * 0.88, -0.24, Z], 1.5)
  }
  // mouldings of the arch, rising to a point in the middle
  const ogee = (g: number): V2[] => {
    const half = arc(C, Z, A + g, H + g, 0, Math.PI / 2 - 0.34, 11),
      tip: V2 = [C, Z + H + g + 0.42],
      up = bend(half[half.length - 1], [C + 0.42, Z + H + g + 0.02], tip, 5).slice(1),
      right = [...half, ...up]
    return [
      ...right,
      ...right
        .slice(0, -1)
        .reverse()
        .map(q => [2 * C - q[0], q[1]] as V2),
    ]
  }
  for (const [g, d, r] of [
    [0.02, 0.1, 0.07],
    [0.14, 0.17, 0.08],
    [0.28, 0.22, 0.1],
  ])
    rib(m, f, ogee(g), d, r, TRIM, 6)
  ogee(0.42).forEach((q, i) => {
    if (i % 3 === 1) lump(m, f.at(q[0], q[1], 0.2), 0.13, CARVED, 1, i, 6)
  })
  lathe(
    m,
    f.at(C, Z + H + 0.66, 0.24),
    [
      [0.08, 0],
      [0.12, 0.1],
      [0.07, 0.2],
      [0.2, 0.36],
      [0.22, 0.46],
      [0.08, 0.56],
      [0.1, 0.64],
      [0.02, 0.8],
    ],
    9,
    TRIM,
  )
  // sill of the arch and hoods over the side lights
  f.block(m, 3.7, 14.72, 9.7, 14.86, 0, 0.16, TRIM)
  f.block(m, 3.7, 14.86, 9.7, 14.98, 0, 0.24, TRIM)
  for (const [a, b] of [
    [1.6, 3.2],
    [10.2, 11.85],
  ])
    f.block(m, a, 14.78, b, 14.92, 0, 0.16, TRIM)
  for (const u of [3.52, 9.88]) {
    f.block(m, u - 0.32, 10.5, u + 0.32, 15.3, 0, 0.1, TRIM)
    part.on(f, guard(), u, 11.6)
    f.block(m, u - 0.2, 10.6, u + 0.2, 11.4, 0.1, 0.16, TRIM)
    f.block(m, u - 0.14, 15.7, u + 0.14, 16.6, 0, 0.2, TRIM)
  }
  return { part, cuts: lights }
}
