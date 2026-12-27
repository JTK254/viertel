// The show pieces of Rothenburg 12: the world clock with its twelve bells, the copper case between them, the hood above and the oriel with its spire.
// Measured in two photos whose cameras were solved together with the front; u runs from the left end of the front of No 12, v from the pavement.
// Left out, because their maker is not known: the reliefs of cities round the small dials (a plain field stands there), the figures on the two
// calendar plates and those behind the doors of the case. The names of the cities are left out as well.
import { mould } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, lathe } from '../../../../../kit/shapes.ts'
import { circle, F } from './markt-parts.ts'
import { ledge, P } from './rothenburg-3-teile.ts'

/** Tints measured against the white flower boxes next door. */
export const SAND = { mat: 'plaster', tint: '#d8c8ae' } satisfies Paint,
  /** Weathered copper of the spire, and the dark copper that rain does not reach. */ GREEN = {
    mat: 'copper',
    tint: '#a3b9aa',
  } satisfies Paint,
  DARK = { mat: 'metal', tint: '#4b5a53' } satisfies Paint,
  PANEL = { mat: 'metal', tint: '#41574d' } satisfies Paint,
  BELL = { mat: 'metal', tint: '#57554e' } satisfies Paint,
  GILT = { mat: 'paint', tint: '#bf9348' } satisfies Paint,
  IVORY = { mat: 'paint', tint: '#d9d6cb' } satisfies Paint,
  /** Middle of clock, case and oriel. */ AXIS = 2.6125,
  /** Wall of the niche behind the bells. */ NICHE = -0.18
const TURN = Math.PI * 2

/** Flat strip of width w from a to b, d before the wall. */
export function line(m: Mesh, a: V2, b: V2, w: number, d: number, p?: Paint, f: Face = F) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    x = ((b[1] - a[1]) / l) * (w / 2),
    y = ((b[0] - a[0]) / l) * (w / 2)
  m.face([f.at(a[0] + x, a[1] - y, d), f.at(b[0] + x, b[1] - y, d), f.at(b[0] - x, b[1] + y, d), f.at(a[0] - x, a[1] + y, d)], p)
}
/** Flat ring between two radii, or a piece of it. */
function annulus(m: Mesh, c: V2, r0: number, r1: number, n: number, d: number, p: Paint, a0 = 0, a1 = TURN) {
  m.paint(p)
  const q = (r: number, i: number) => P(c[0] + Math.cos(a0 + ((a1 - a0) * i) / n) * r, c[1] + Math.sin(a0 + ((a1 - a0) * i) / n) * r, d)
  for (let i = 0; i < n; i++) m.face([q(r0, i), q(r1, i), q(r1, i + 1), q(r0, i + 1)])
}
const disc = (m: Mesh, c: V2, r: number, n: number, d: number, p: Paint) => m.face(circle(r, n, c[0], c[1]).map(q => P(q[0], q[1], d)), p) // prettier-ignore
/** Point on a dial: a = angle clockwise from twelve, x across, r outward. */
const on = (c: V2, a: number, x: number, r: number): V2 => [
  c[0] + Math.sin(a) * r + Math.cos(a) * x,
  c[1] + Math.cos(a) * r - Math.sin(a) * x,
]
/** Hand that widens towards its point. */
function hand(m: Mesh, c: V2, a: number, l: number, w: number, d: number, p: Paint) {
  const q = (x: number, r: number) => {
    const s = on(c, a, x, r)
    return P(s[0], s[1], d)
  }
  m.face([q(w, 0), q(w * 1.5, l * 0.62), q(-w * 1.5, l * 0.62), q(-w, 0)], p)
  m.face([q(w * 1.5, l * 0.62), q(0, l), q(-w * 1.5, l * 0.62)], p)
}
const ROMAN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'],
  WIDE: Record<string, number> = { I: 0.027, V: 0.058, X: 0.058 }

/** The clock: a panel of dark copper with the big dial, the moon above it, two calendar plates and six small dials. */
export function clock(fine: boolean): Part {
  const o = new Part(),
    m = o.m,
    d = 0.134,
    c: V2 = [AXIS, 3.934]
  F.block(m, 1.638, 3.11, 3.587, 4.8, 0, d, PANEL)
  if (!fine) {
    annulus(m, c, 0.4, 0.5, 10, d + 0.02, GILT)
    return o
  }
  // cover along its top, and the seams between its three sheets
  F.block(m, 1.62, 4.78, 3.605, 4.812, 0, d + 0.03, DARK)
  for (const [u0, u1] of [[1.665, 2.055], [3.15, 3.56]]) F.block(m, u0, 3.15, u1, 4.75, d, d + 0.012, { ...PANEL, k: 0.86 }) // prettier-ignore
  annulus(m, c, 0.375, 0.508, 28, d + 0.006, { ...PANEL, k: 0.72 })
  m.paint(GILT)
  for (let i = 0; i < 60; i++)
    line(m, on(c, (i / 60) * TURN, 0, i % 5 ? 0.488 : 0.476), on(c, (i / 60) * TURN, 0, 0.505), i % 5 ? 0.008 : 0.016, d + 0.012)
  ROMAN.forEach((s, h) => {
    const a = (h / 12) * TURN,
      half = (h + 0.5) * (TURN / 12),
      at = (x: number, y: number) => on(c, a, x, 0.427 + y)
    let x = -[...s].reduce((t, q) => t + WIDE[q], 0) / 2
    for (const q of s) {
      const w = WIDE[q],
        [x0, x1, y] = [x + 0.009, x + w - 0.009, 0.042]
      if (q === 'I') line(m, at(x + w / 2, -y), at(x + w / 2, y), 0.014, d + 0.012)
      if (q === 'V')
        (line(m, at(x0, y), at((x0 + x1) / 2, -y), 0.013, d + 0.012), line(m, at(x1, y), at((x0 + x1) / 2, -y), 0.008, d + 0.013))
      if (q === 'X') (line(m, at(x0, y), at(x1, -y), 0.013, d + 0.012), line(m, at(x1, y), at(x0, -y), 0.008, d + 0.013))
      x += w
    }
    // a little lily on every half hour
    line(m, on(c, half, 0, 0.398), on(c, half, 0, 0.456), 0.013, d + 0.012)
    line(m, on(c, half, -0.022, 0.43), on(c, half, 0.022, 0.43), 0.012, d + 0.013)
  })
  // moon over a sky of stars
  const k: V2 = [c[0], c[1] + 0.43],
    half = Array.from({ length: 13 }, (_, i): V2 => [k[0] + Math.cos((i / 12) * Math.PI) * 0.3, k[1] + Math.sin((i / 12) * Math.PI) * 0.3])
  m.face(half.map(q => P(q[0], q[1], d + 0.014)), { mat: 'paint', tint: '#46627c' }) // prettier-ignore
  annulus(m, k, 0.296, 0.314, 12, d + 0.02, GILT, 0, Math.PI)
  for (const [x, y] of [[-0.2, 0.17], [-0.12, 0.23], [-0.05, 0.16], [-0.14, 0.11], [0.0, 0.25], [-0.23, 0.1], [0.2, 0.17], [-0.03, 0.09]]) line(m, [k[0] + x - 0.008, k[1] + y], [k[0] + x + 0.008, k[1] + y], 0.016, d + 0.018) // prettier-ignore
  disc(m, [k[0] + 0.09, k[1] + 0.13], 0.082, 10, d + 0.019, IVORY)
  disc(m, [k[0] + 0.115, k[1] + 0.15], 0.03, 5, d + 0.022, { ...IVORY, k: 0.75 })
  for (const x of [-0.15, 0.15]) m.face(Array.from({ length: 7 }, (_, i) => P(k[0] + x + Math.cos((i / 6) * Math.PI) * 0.1, k[1] + Math.sin((i / 6) * Math.PI) * 0.1, d + 0.024)), { ...IVORY, k: 0.82 }) // prettier-ignore
  // the two calendar plates and the window of the date
  for (const x of [-0.21, 0.21])
    for (const [e, z, p] of [[0, 0.018, GILT], [0.012, 0.022, IVORY]] as const) m.face([P(c[0] + x - 0.072 + e, c[1] - 0.03 + e, d + z), P(c[0] + x + 0.072 - e, c[1] - 0.03 + e, d + z), P(c[0] + x + 0.026 - e * 0.6, c[1] + 0.16 - e, d + z), P(c[0] + x - 0.026 + e * 0.6, c[1] + 0.16 - e, d + z)], p) // prettier-ignore
  F.panel(m, c[0] - 0.05, c[1] - 0.285, c[0] + 0.05, c[1] - 0.185, d + 0.018, GILT)
  F.panel(m, c[0] - 0.034, c[1] - 0.27, c[0] + 0.034, c[1] - 0.2, d + 0.022, IVORY)
  // hands three minutes before twelve, the crescent and the sun at their short ends
  hand(m, c, -0.03, 0.325, 0.011, d + 0.034, { ...GILT, k: 1.12 })
  hand(m, c, -0.314, 0.465, 0.011, d + 0.042, { ...GILT, k: 1.12 })
  disc(m, [c[0] + 0.005, c[1] - 0.085], 0.038, 9, d + 0.036, GILT)
  annulus(m, [c[0] + 0.05, c[1] - 0.095], 0.026, 0.046, 6, d + 0.044, { ...GILT, k: 1.12 }, 3.4, 6.6)
  disc(m, c, 0.03, 8, d + 0.046, GILT)
  // six small dials
  const times: V2[] = [[10.95, 57], [5.95, 57], [12.95, 57], [13.95, 57], [18.95, 57], [21.95, 57]] // prettier-ignore
  times.forEach(([h, min], i) => {
    const s: V2 = [c[0] + (i < 3 ? -0.752 : 0.742), c[1] + [0.456, 0, -0.505][i % 3]]
    disc(m, s, 0.13, 10, d + 0.016, { ...PANEL, k: 0.6 })
    annulus(m, s, 0.121, 0.132, 10, d + 0.02, GILT)
    for (let q = 0; q < 12; q++)
      line(m, on(s, (q / 12) * TURN, 0, 0.084), on(s, (q / 12) * TURN, 0, 0.113), q % 3 ? 0.008 : 0.015, d + 0.02)
    line(m, s, on(s, (h / 12) * TURN, 0, 0.058), 0.014, d + 0.026)
    line(m, s, on(s, (min / 60) * TURN, 0, 0.088), 0.009, d + 0.03)
  })
  return o
}

/** Bell of bronze on its iron arm; origin in the middle of its rim, r = radius there. */
function bell(r: number, n: number): Part {
  const o = new Part(),
    m = o.m
  // from the street one looks into its dark mouth
  m.face(circle(r * 0.97, n).map((q): V3 => [q[0], q[1], 0.012]).reverse(), { ...BELL, k: 0.35 }) // prettier-ignore
  lathe(m, [0, 0, 0], [[r, 0], [r * 0.73, r * 0.5], [r * 0.56, r * 1.4], [r * 0.12, r * 1.8]], n, BELL) // prettier-ignore
  const [a, z, h, e] = [0.02, r * 1.72, r * 1.72 + 0.17, -NICHE + 0.05]
  m.paint({ mat: 'metal', tint: '#2f3130' })
  m.face([P(-a, z, 0.02), P(a, z, 0.02), P(a * 1.5, h, 0.04), P(-a * 1.5, h, 0.04)])
  for (const s of [-1, 1]) {
    const side = [P(s * a, z, 0.02), P(s * a * 1.5, h, 0.04), P(s * a * 1.5, h, -e), P(s * a * 1.5, h - 0.06, -e)]
    m.face(s < 0 ? side : side.reverse())
  }
  m.face([P(-a * 1.5, h - 0.05, -e), P(a * 1.5, h - 0.05, -e), P(a * 1.5, h - 0.05, -0.02), P(-a * 1.5, h - 0.05, -0.02)])
  return o
}
/** All twelve: three big ones at each side, three small ones further in. */
export function bells(): Part {
  const o = new Part()
  for (const [u, v, r] of [
    [0.768, 5.04, 0.2],
    [0.768, 5.63, 0.125],
    [0.768, 6.07, 0.155],
    [0.455, 5.38, 0.118],
    [0.455, 5.85, 0.104],
    [0.455, 6.34, 0.098],
  ]) {
    // prettier-ignore
    const b = bell(r, r > 0.18 ? 10 : r > 0.12 ? 8 : 7)
    for (const s of [-1, 1]) o.put(b, P(AXIS + s * u, v, u > 0.6 ? 0.05 : 0), 0)
  }
  return o
}

/** Walls between outlines at rising heights; every outline runs from left to right as seen from the street. */
function walls(m: Mesh, rows: readonly (readonly V3[])[], p: Paint, tone: readonly number[] = []) {
  for (let k = 0; k + 1 < rows[0].length; k++) {
    m.paint({ ...(p as object), k: ((p as { k?: number }).k ?? 1) * (tone[k] ?? 1) } as Paint)
    for (let i = 0; i + 1 < rows.length; i++) m.face([rows[i][k], rows[i][k + 1], rows[i + 1][k + 1], rows[i + 1][k]])
  }
}
/** Copper case on a wedge-shaped plan between the bells; its doors are closed. */
export function shrine(fine: boolean): Part {
  const o = new Part(),
    m = o.m,
    plan: V2[] = [[-0.22, NICHE], [-0.22, 0.32], [0, 0.45], [0.22, 0.32], [0.22, NICHE]], // prettier-ignore
    at = (z: number, k = 1): V3[] => plan.map(q => P(AXIS + q[0] * k, z, q[1] < 0 ? q[1] : 0.16 + (q[1] - 0.16) * k))
  walls(m, [at(5.74), at(6.6)], DARK, [0.8, 1, 0.94, 0.9])
  if (!fine) return o
  // crossed strips on both doors
  for (const s of [0, 1]) {
    const [a, b] = [plan[1 + s], plan[2 + s]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      f = new Face(P(AXIS + a[0], 0, a[1]), [-(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0])
    for (const [p, q] of [[[0.03, 5.8], [l - 0.03, 6.52]], [[l - 0.03, 5.8], [0.03, 6.52]], [[0.015, 5.78], [0.015, 6.55]], [[l - 0.015, 6.55], [l - 0.015, 5.78]]] as V2[][]) line(m, p, q, 0.014, 0.006, { ...DARK, k: 1.35 }, f) // prettier-ignore
  }
  const path = plan.map((q): V2 => [AXIS + q[0], q[1]])
  ledge(m, path, 6.645, [[0, -0.07], [0.025, -0.05], [0.035, -0.005], [0, 0.025]], DARK, false) // prettier-ignore
  ledge(m, path, 5.74, [[0, -0.05], [0.035, -0.035], [0.035, 0], [0, 0.03]], DARK, false) // prettier-ignore
  // underside with its knob, roof with a ring of small points and its own thin spire
  m.face(at(5.69).reverse(), { ...DARK, k: 0.6 })
  lathe(m, P(AXIS, 5.45, 0.21), [[0.01, 0], [0.045, 0.035], [0.04, 0.09], [0.02, 0.11], [0.15, 0.25]], 6, { ...DARK, k: 0.9 }) // prettier-ignore
  walls(m, [at(6.66), at(6.8, 0.3)], GREEN, [0.7, 0.8, 0.75, 0.7])
  lathe(m, P(AXIS, 6.78, 0.16), [[0.07, 0], [0.045, 0.13], [0.022, 0.33], [0.034, 0.36], [0.012, 0.41], [0.012, 0.5]], 6, { ...DARK, k: 1.1 }) // prettier-ignore
  for (const [i, j] of [
    [1, 2],
    [2, 3],
  ] as const)
    for (let q = 0; q < 4; q++) {
      const [a, b] = [at(6.665, 1.14)[i], at(6.665, 1.14)[j]],
        t = (e: number, z: number): V3 => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, z]
      m.face([t(q / 4, 6.665), t((q + 0.7) / 4, 6.665), t((q + 0.35) / 4, 6.72)], DARK)
    }
  return o
}

/** Line of the hood's upper edge: flat, over the bells a flat arch whose crown is cut open for the spire of the case. */
const R = 1.73,
  CROWN = 7.05,
  bow = (x: number, r = R): V2 => [AXIS + x, CROWN - R + Math.sqrt(r * r - x * x)]
/** Lower edge of the hood inside the niche, from right to left. */
export const arch = (n: number): V2[] => Array.from({ length: n + 1 }, (_, i) => bow(1.055 - (i * 2.11) / n, R - 0.15))
export function hood(fine: boolean): Part {
  const o = new Part(),
    m = o.m,
    n = fine ? 4 : 2,
    e = fine ? 0.085 : 0,
    half = Array.from({ length: n + 1 }, (_, i) => bow(-1.1 + (i * (1.1 - e)) / n)),
    left: V2[] = [[0.303, 6.651], ...half],
    right: V2[] = left.map((q): V2 => [2 * AXIS - q[0], q[1]]).reverse(),
    // in the far version the two halves meet in the crown
    lines = fine ? [left, right] : [[...left, ...right.slice(1)]]
  for (const l of lines) {
    const under: V2[] = fine ? [[0, -0.15], [0.19, -0.1], [0.27, -0.066], [0.286, 0]] : [[0, -0.12], [0.286, 0]] // prettier-ignore
    mould(m, F, l, under, { ...SAND, k: 1.02 })
    mould(m, F, l, fine ? [[0.286, 0], [0.302, 0], [0.302, 0.014], [0, 0.06]] : [[0.286, 0], [0, 0.06]], GREEN) // prettier-ignore
    if (!fine) continue
    // ends of the stone, plumb at the outside and radial at the crown
    m.paint(SAND)
    for (const [q, s] of [
      [l[0], 0],
      [l[l.length - 1], 1],
    ] as const) {
      const cap = [...under.map(p => P(q[0], q[1] + p[1], p[0])), P(q[0], q[1], 0)]
      m.face(s ? cap.reverse() : cap)
    }
  }
  return o
}

/** The oriel stands on five sides of an octagon whose middle lies 0.335 m before the wall. */
const MID = 0.335,
  T = Math.tan(Math.PI / 8),
  /** Its outline, r = distance of a side from the middle. */
  eight = (r: number, z: number): V3[] => ([[-r, 0], [-r, MID + T * r], [-T * r, MID + r], [T * r, MID + r], [r, MID + T * r], [r, 0]] as V2[]).map(q => P(AXIS + q[0], z, q[1])), // prettier-ignore
  /** Outline of the spire: seven sides, the one towards the wall is missing. */
  seven = (r: number, z: number): V3[] => Array.from({ length: 8 }, (_, i) => -157.5 + i * 45).map(a => P(AXIS + (Math.sin((a * Math.PI) / 180) * r) / Math.cos(Math.PI / 8), z, MID + (Math.cos((a * Math.PI) / 180) * r) / Math.cos(Math.PI / 8))) // prettier-ignore
/** Side walls of the oriel between z0 and z1, each cut out as a round arch above z0. */
function arcade(m: Mesh, r: number, z0: number, z1: number, top: number, p: Paint) {
  const c = eight(r, 0)
  for (let k = 0; k < 5; k++) {
    const [a, b] = [c[k], c[k + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      f = new Face(a, [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0]),
      s = 0.045,
      h = l / 2 - s,
      ring: V2[] = [[0, z0], ...Array.from({ length: 8 }, (_, i): V2 => [l / 2 - Math.cos((i / 7) * Math.PI) * h, z0 + Math.sin((i / 7) * Math.PI) * (top - z0)]), [l, z0], [l, z1], [0, z1]] // prettier-ignore
    m.face(ring.map(q => f.at(q[0], q[1])), { ...(p as object), k: [0.75, 0.95, 1, 0.92, 0.72][k] } as Paint) // prettier-ignore
  }
}
/** Hoop of flat metal, seen from both sides; x and y span its plane. */
function hoop(m: Mesh, c: V3, r: number, w: number, x: V3, y: V3, p: Paint) {
  const n: V3 = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]],
    q = (i: number, s: number): V3 =>
      [0, 1, 2].map(
        k => c[k] + (x[k] * Math.cos((i / 9) * TURN) + y[k] * Math.sin((i / 9) * TURN)) * r + n[k] * s * w,
      ) as readonly number[] as V3
  m.paint(p)
  for (let i = 0; i < 9; i++) {
    const f = [q(i, -0.5), q(i + 1, -0.5), q(i + 1, 0.5), q(i, 0.5)]
    m.face(f)
    m.face([...f].reverse())
  }
}
export function oriel(fine: boolean): Part {
  const o = new Part(),
    m = o.m,
    tone = [0.94, 1, 1.05, 1, 1.03, 0.97, 0.93]
  if (!fine) {
    walls(m, [eight(0.6, 7.1), eight(0.62, 7.64), eight(0.58, 8.6), eight(0.65, 8.84)], DARK)
    walls(m, [seven(0.55, 8.86), seven(0.3, 9.72), seven(0.02, 11.4)], GREEN)
    return o
  }
  walls(m, [eight(0.6, 7.38), eight(0.615, 7.44), eight(0.655, 7.51), eight(0.665, 7.6), eight(0.6, 7.65)], DARK, tone)
  walls(m, [eight(0.55, 7.64), eight(0.55, 8.62)], { mat: 'metal', tint: '#2c302e' }, [0.5, 0.6, 0.65, 0.6, 0.5])
  walls(m, [eight(0.605, 8.6), eight(0.612, 8.66), eight(0.655, 8.74), eight(0.665, 8.84), eight(0.58, 8.88)], DARK, tone)
  arcade(m, 0.59, 8.36, 8.61, 8.56, DARK)
  arcade(m, 0.59, 7.1, 7.39, 7.33, DARK)
  // dark underside, and the wire that keeps the pigeons out
  m.face(eight(0.6, 7.37).reverse(), { ...DARK, k: 0.4 })
  const c = eight(0.557, 0)
  for (let k = 1; k < 4; k++) {
    const [a, b] = [c[k], c[k + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      f = new Face(a, [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0])
    for (let i = 1; i < 5; i++) line(m, [(l * i) / 5, 7.7], [(l * i) / 5, 8.5], 0.007, 0, { ...DARK, k: 0.8 }, f)
    for (let i = 0; i < 5; i++) line(m, [0.05, 7.82 + i * 0.14], [l - 0.05, 7.82 + i * 0.14], 0.007, 0.001, { ...DARK, k: 0.8 }, f)
  }
  for (const [i, q] of eight(0.6, 0).entries()) {
    const at = (z: number): V3 => [q[0], q[1] + (i % 5 ? 0 : -0.03), z]
    lathe(m, at(7.65), [[0.046, 0], [0.028, 0.06], [0.028, 0.6], [0.052, 0.72]], 5, DARK) // prettier-ignore
    lathe(m, at(6.9), [[0.004, 0], [0.038, 0.045], [0.014, 0.09], [0.048, 0.2]], 5, DARK) // prettier-ignore
  }
  walls(m, ([[0.6, 8.875], [0.47, 9.05], [0.385, 9.34], [0.31, 9.72], [0.225, 10.2], [0.145, 10.7], [0.075, 11.12], [0.03, 11.36]] as V2[]).map(q => seven(q[0], q[1])), GREEN, tone) // prettier-ignore
  // the sphere of rings on its point
  const top = P(AXIS, 11.73, MID)
  lathe(m, P(AXIS, 11.35, MID), [[0.045, 0], [0.045, 0.05], [0.013, 0.07], [0.013, 0.24]], 6, GREEN) // prettier-ignore
  hoop(m, top, 0.137, 0.028, [1, 0, 0], [0, 0, 1], { ...GREEN, k: 0.8 })
  hoop(m, top, 0.13, 0.028, [0.8, 0.6, 0], [0, 0, 1], { ...GREEN, k: 0.75 })
  hoop(m, top, 0.133, 0.05, [0.86, 0.2, -0.47], [0, 0.92, 0.39], { ...GREEN, k: 0.85 })
  return o
}
