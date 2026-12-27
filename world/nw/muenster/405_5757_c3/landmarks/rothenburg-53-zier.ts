// The carved parts of rothenburg-53, all measured in two photos: half columns and oriel of the second floor, gable windows, scrolls
// and shells of the curved gable, the caps of the stepped one. Pure ornament only: the coat of arms over the middle window, whose maker is not known, is a plain
// shield here.
import { mould } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { F, reveal, solid, type Win } from './markt-parts.ts'
import { CARVED, DARK, LEAD, LEFT, pearl, RIGHT, SHADY, snail, type Stone, WHITE, ZINC } from './rothenburg-53-steine.ts'

/** Middle axis of the left gable. */
export const AX = 4.23
const PANE: WindowLook = {
  w: 1,
  h: 1,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame: '#e4e2da',
  fw: 0.055,
  deep: 0.2,
  arch: 0,
  room: 'office',
}
/** One light of a window. */
export const light = (
  out: Part,
  f: Face,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  d: number,
  bars: [number, number],
  seed: number,
  o: Partial<WindowLook> = {},
) => out.panes.add(f, u0, v0, u1, v1, d, { ...PANE, w: u1 - u0, h: v1 - v0, bars, ...o }, seed)

// ---- second floor of the left gable ------------------------------------------------------------------------
const COLS = [0.72, 1.48, 2.24, 2.97],
  RCOLS = [5.44, 6.24, 7.02, 7.79],
  FOOT = 8.6
const SHAFT: V2[] = [[0.15, 0], [0.15, 0.1], [0.13, 0.13], [0.13, 0.9], [0.155, 0.93], [0.155, 0.98], [0.128, 1.01], [0.115, 2.17]] // prettier-ignore
/** Half column with carved foot and scrolled head. Origin in its axis, at the sill. */
function halfColumn(): Part {
  const out = new Part(),
    m = out.m
  lathe(m, [0, 0, 0], SHAFT, 5, CARVED, -Math.PI, 0)
  F.block(m, -0.13, 0, 0.13, 2.3, -0.18, 0, CARVED)
  for (const a of [-0.628, 0, 0.628]) {
    const n: V3 = [Math.sin(a), -Math.cos(a), 0],
      f = new Face([n[0] * 0.126, n[1] * 0.126, 0], n)
    m.paint(CARVED)
    for (let i = 0; i < 3; i++) pearl(m, f, 0, 0.26 + i * 0.26, 0.07, 0.22, 0.02)
    m.face([f.at(-0.05, 0.99, 0.025), f.at(0.05, 0.99, 0.025), f.at(0, 1.18, 0.006)], CARVED)
  }
  m.paint(CARVED)
  for (const s of [-1, 1]) snail(m, F, s * 0.13, 2.23, 0.075, 0.16, -0.05, 6)
  F.block(m, -0.14, 2.17, 0.14, 2.28, 0, 0.145)
  F.block(m, -0.17, 2.28, 0.17, 2.33, -0.1, 0.17)
  return out
}
/** Row of windows between half columns: the whole strip is one opening of the wall. */
function strip(cols: readonly number[]): Win & { u: number } {
  const part = new Part(),
    m = part.m,
    [a, b] = [cols[0] - 0.02, cols[3] + 0.02],
    u = (a + b) / 2,
    w = b - a,
    h = 10.94 - FOOT,
    ring: V2[] = [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], // prettier-ignore
    c = halfColumn()
  reveal(m, ring, 0.18, CARVED)
  cols.forEach((x, i) => {
    part.put(c, F.at(x - u, 0, 0))
    if (!i) return
    const [l, r] = [cols[i - 1] - u + 0.12, x - u - 0.12]
    light(part, F, l, 0.03, r, 1.54, -0.17, [1, 1], 0.13 * i + cols[0] * 0.07)
    light(part, F, l, 1.68, r, h, -0.17, [3, 3], 0.4)
    F.block(m, l, 0, r, 0.05, -0.18, -0.08, WHITE)
    F.block(m, l, 1.54, r, 1.69, -0.18, -0.115, WHITE)
  })
  return { part, ring, u }
}
/** Volute string that swings over the cornice, with a pair of snails between every two columns. */
function swing(m: Mesh, cols: readonly number[], v: number) {
  const l: V2[] = [[cols[0] - 0.33, v]]
  for (let i = 0; i < 3; i++) {
    const [a, b] = [cols[i], cols[i + 1]],
      c = (a + b) / 2
    l.push([a + 0.16, v], [c - 0.2, v + 0.03], [c - 0.09, v + 0.12], [c + 0.09, v + 0.12], [c + 0.2, v + 0.03], [b - 0.16, v])
    m.paint(CARVED)
    for (const s of [-1, 1]) snail(m, F, c + s * 0.065, v + 0.02, 0.07, 0.24)
  }
  l.push([cols[3] + 0.2, v])
  mould(m, F, l, [[0.12, -0.05], [0.2, -0.045], [0.2, 0.0], [0, 0.03]], SHADY) // prettier-ignore
}
export function columns(out: Part): (Win & { u: number; v: number })[] {
  const m = out.m,
    l = [COLS, RCOLS].map(strip)
  for (const [i, c] of [COLS, RCOLS].entries()) {
    const [a, b] = i ? [5.16, 7.98] : [0.41, 3.2]
    // sill string on small blocks
    mould(m, F, [[a, 8.6], [b, 8.6]], [[0, -0.17], [0.05, -0.15], [0.08, -0.06], [0.15, -0.04], [0.15, 0], [-0.12, 0.01]], CARVED) // prettier-ignore
    const e = i ? b : a
    m.face(
      i
        ? [F.at(e, 8.43, 0.06), F.at(e, 8.43, 0), F.at(e, 8.6, 0), F.at(e, 8.6, 0.15)]
        : [F.at(e, 8.43, 0), F.at(e, 8.43, 0.06), F.at(e, 8.6, 0.15), F.at(e, 8.6, 0)],
    )
    out.stain('ledge', F, a, 7.6, b, 8.42, 0.35)
    for (const u of c) {
      F.block(m, u - 0.145, 8.28, u + 0.145, 8.43, 0, 0.09, CARVED)
      F.block(m, u - 0.12, 8.2, u + 0.12, 8.28, 0, 0.055, SHADY)
      // the beam steps out over every column
      F.block(m, u - 0.15, 10.93, u + 0.15, 11.22, 0, 0.15, CARVED)
      F.block(m, u - 0.13, 11.5, u + 0.13, 11.66, 0, 0.1, CARVED)
    }
    F.block(m, a + 0.12, 10.93, b - 0.12, 11.24, -0.18, 0.05, CARVED)
    F.panel(m, a + 0.12, 11.05, b - 0.12, 11.075, 0.054, DARK)
    mould(m, F, [[a, 11.44], [b, 11.44]], [[0, -0.22], [0.08, -0.18], [0.22, -0.1], [0.24, -0.02], [0, 0.03]], CARVED) // prettier-ignore
    const g = [[0, -0.22], [0.08, -0.18], [0.22, -0.1], [0.24, -0.02], [0, 0.03]].map(q => F.at(e, 11.44 + q[1], q[0])) // prettier-ignore
    m.face(i ? g.reverse() : g)
    swing(m, c, 11.47)
  }
  return l.map(w => ({ ...w, v: FOOT }))
}

// ---- the oriel ---------------------------------------------------------------------------------------------
type Ring = readonly [v: number, half: number, out: number]
/** Bowed piece of wall: every ring gives its height, half its width and how far its middle stands out. */
function bow(m: Mesh, rings: readonly Ring[], p: Stone, n = 10) {
  m.paint(p)
  for (let k = 0; k + 1 < rings.length; k++)
    m.sheet(2, n + 1, (i, j) => {
      const t = -1 + (2 * j) / n,
        [v, a, h] = rings[k + i],
        [[v0, , h0], [v1, , h1]] = [rings[k], rings[k + 1]],
        rise = Math.hypot(h1 - h0, v1 - v0) || 1,
        l = Math.hypot(2 * h * t, a),
        up = -(h1 - h0) / rise,
        flat = (v1 - v0) / rise
      return { p: [AX + a * t, -h * (1 - t * t), v], n: [((2 * h * t) / l) * flat, (-a / l) * flat, up], u: a * t, v }
    })
}
const BODY: V2[] = [[-1.04, 0], [-1, 0.1], [-0.76, 0.22], [-0.17, 0.45], [0.17, 0.45], [0.76, 0.22], [1, 0.1], [1.04, 0]] // prettier-ignore
/** The straight pieces of the oriel's plan, seen from the street. */
const facet = (i: number, d = 0) => {
  const [a, b] = [BODY[i], BODY[i + 1]],
    l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    t: V3 = [(b[0] - a[0]) / l, -(b[1] - a[1]) / l, 0]
  return { f: new Face([AX + a[0] + t[1] * d, -a[1] - t[0] * d, 0], [t[1], -t[0], 0], t), l }
}
function baluster(): Part {
  const p = new Part()
  lathe(p.m, [0, 0, 0], [[0.05, 0], [0.05, 0.05], [0.035, 0.08], [0.07, 0.16], [0.035, 0.3], [0.055, 0.34], [0.055, 0.4]], 6, CARVED) // prettier-ignore
  return p
}
export function oriel(out: Part) {
  const m = out.m
  // the bowl: boss, fluted cone, ribbed rim, wave line
  bow(
    m,
    [
      [6.83, 0.03, 0.02],
      [6.86, 0.17, 0.1],
      [6.93, 0.24, 0.14],
      [6.98, 0.2, 0.12],
    ],
    SHADY,
    8,
  )
  bow(
    m,
    [
      [6.98, 0.2, 0.12],
      [7.08, 0.4, 0.18],
      [7.2, 0.66, 0.27],
      [7.31, 0.88, 0.36],
      [7.36, 0.95, 0.41],
    ],
    DARK,
    10,
  )
  bow(
    m,
    [
      [7.36, 0.97, 0.42],
      [7.45, 1.0, 0.45],
      [7.86, 1.05, 0.475],
      [7.9, 1.09, 0.52],
      [7.97, 1.1, 0.53],
      [7.985, 1.04, 0.46],
    ],
    CARVED,
  )
  for (let i = 0; i < 9; i++) {
    const t = -0.88 + i * 0.22,
      h = 0.462 * (1 - t * t)
    box(m, [AX + t * 1.01, -h, 7.41], 0.03, 0.05, 0.16, 0, SHADY)
  }
  // balustrade
  bow(
    m,
    [
      [7.98, 0.95, 0.33],
      [8.45, 0.95, 0.33],
    ],
    { ...CARVED, k: 0.5 },
    8,
  )
  for (const [a, b] of [
    [-1.04, -0.72],
    [-0.15, 0.15],
    [0.72, 1.04],
  ]) {
    const y = (u: number) => -0.46 * (1 - (u / 1.04) ** 2)
    m.face(
      [
        [AX + a, y(a), 7.98],
        [AX + b, y(b), 7.98],
        [AX + b, y(b), 8.45],
        [AX + a, y(a), 8.45],
      ],
      CARVED,
    )
    for (const [u, s] of [[a, -1], [b, 1]]) if (Math.abs(u) < 1) { const q: V3[] = [[AX + u, y(u) + 0.14, 7.98], [AX + u, y(u), 7.98], [AX + u, y(u), 8.45], [AX + u, y(u) + 0.14, 8.45]]; m.face(s > 0 ? q.reverse() : q) } // prettier-ignore
  }
  const post = baluster()
  for (const u of [0.25, 0.42, 0.6]) for (const s of [-1, 1]) out.put(post, [AX + s * u, -0.42 * (1 - (u / 1.04) ** 2) + 0.02, 7.99])
  bow(
    m,
    [
      [8.42, 1.04, 0.47],
      [8.45, 1.08, 0.51],
      [8.5, 1.1, 0.54],
      [8.6, 1.1, 0.54],
      [8.61, 1.0, 0.42],
    ],
    CARVED,
  )
  // windows and carved pilasters
  for (let i = 0; i < 7; i++) {
    const { f, l } = facet(i)
    if (i === 2 || i === 4) {
      const [a, b, r] = [0.03, l - 0.03, 0.11]
      m.paint(CARVED)
      f.panel(m, 0, 8.6, a, 10.98, 0)
      f.panel(m, b, 8.6, l, 10.98, 0)
      for (const [u, s] of [[a, 1], [b, -1]]) { const q = [f.at(u, 8.6, 0), f.at(u, 8.6, -r), f.at(u, 10.98, -r), f.at(u, 10.98, 0)]; m.face(s > 0 ? q : q.reverse()) } // prettier-ignore
      light(out, f, a, 8.68, b, 10.28, -r, [1, 1], 0.31 * i)
      light(out, f, a, 10.42, b, 10.98, -r, [4, 3], 0.5)
      f.block(m, a, 8.6, b, 8.71, -r, -r + 0.07, WHITE)
      f.block(m, a, 10.27, b, 10.43, -r, -r + 0.05, WHITE)
      continue
    }
    f.panel(m, 0, 8.6, l, 10.98, 0, CARVED)
    if (i % 5 !== 1 && i !== 3) continue
    const [a, b] = i === 3 ? [0.04, l - 0.04] : [0, l]
    f.block(m, a, 8.6, b, 8.7, 0, 0.04)
    f.block(m, a, 9.52, b, 9.6, 0, 0.045)
    f.block(m, a, 9.6, b, 10.72, 0, 0.02)
    for (let k = 0; k < 4; k++) for (const s of [0.27, 0.73]) pearl(m, f, a + (b - a) * s, 8.82 + k * 0.2, 0.085, 0.17, 0.05)
    m.face([f.at(a + 0.04, 9.6, 0.05), f.at(b - 0.04, 9.6, 0.05), f.at((a + b) / 2, 9.8, 0.024)])
    for (const s of [0.07, 0.93]) snail(m, f, a + (b - a) * s, 10.84, 0.075, 0.12)
    f.block(m, a, 10.72, b, 10.98, 0, 0.08)
    f.block(m, a, 10.98, b, 11.24, -0.02, 0.09)
  }
  // beam, cornice with its swinging string, parapet of the balcony
  bow(
    m,
    [
      [10.98, 1.03, 0.46],
      [11.24, 1.03, 0.46],
      [11.3, 1.1, 0.52],
      [11.4, 1.17, 0.6],
      [11.47, 1.18, 0.61],
      [11.5, 1.05, 0.48],
      [11.62, 1.03, 0.45],
    ],
    CARVED,
  )
  bow(
    m,
    [
      [11.06, 1.036, 0.468],
      [11.085, 1.036, 0.468],
    ],
    DARK,
  )
  for (const u of [-0.52, 0.52]) {
    const y = 0.6 * (1 - (u / 1.18) ** 2)
    m.paint(CARVED)
    for (const s of [-1, 1]) snail(m, new Face([0, -y, 0], [0, -1, 0]), AX + u + s * 0.075, 11.56, 0.085, 0.03, -0.12)
  }
  for (const i of [1, 2, 3, 4, 5]) {
    const { f, l } = facet(i)
    if (i === 2 || i === 4) {
      f.panel(m, 0, 11.62, l, 12.1, 0, CARVED)
      f.panel(m, 0, 12.62, l, 12.8, 0)
      f.panel(m, 0, 12.1, l, 12.62, -0.08, { mat: 'paint', tint: '#33363a' })
      f.block(m, 0, 12.06, l, 12.11, 0, 0.05, CARVED)
      for (let k = 0; k <= 4; k++)
        f.panel(m, 0.05 + ((l - 0.1) * k) / 4 - 0.012, 12.1, 0.05 + ((l - 0.1) * k) / 4 + 0.012, 12.62, -0.03, LEAD)
      for (let k = 0; k <= 3; k++) f.panel(m, 0.02, 12.11 + k * 0.165 - 0.01, l - 0.02, 12.11 + k * 0.165 + 0.01, -0.028, LEAD)
      for (let k = 0; k < 12; k++) { const [a, b] = [0.05 + ((l - 0.1) * ((k % 4) + 0.5)) / 4, 12.193 + Math.floor(k / 4) * 0.165]; f.panel(m, a - 0.035, b - 0.04, a + 0.035, b + 0.04, -0.027, { mat: 'paint', tint: '#7e868c' }) } // prettier-ignore
      continue
    }
    f.panel(m, 0, 11.62, l, 12.8, 0, CARVED)
    if (i === 3) continue
    f.block(m, 0.05, 11.95, l - 0.03, 12.7, 0, 0.06)
    for (const [v, r] of [
      [12.06, 0.1],
      [12.6, 0.08],
    ])
      snail(m, f, l / 2, v, r, 0.12)
  }
  bow(
    m,
    [
      [12.76, 1.04, 0.47],
      [12.8, 1.1, 0.52],
      [12.87, 1.1, 0.52],
      [12.88, 0.9, 0.25],
    ],
    CARVED,
  )
  for (const s of [-1, 1]) box(m, [AX + s * 0.96, -0.12, 12.87], 0.26, 0.26, 0.12, 0, SHADY)
  // the crowning piece
  const top: V2[] = [[-0.55, 0], [-0.32, 0.06], [-0.17, 0.27], [0, 0.4], [0.17, 0.27], [0.32, 0.06], [0.55, 0]], // prettier-ignore
    g = new Face([AX, -0.5, 12.87], [0, -1, 0])
  m.face(
    [
      g.at(-0.55, 0, 0),
      g.at(0.55, 0, 0),
      ...top
        .slice(1, 6)
        .reverse()
        .map(q => g.at(q[0], q[1], 0)),
    ],
    SHADY,
  )
  top.slice(1).forEach((b, i) => m.face([g.at(...top[i], 0), g.at(...b, 0), g.at(...b, -0.14), g.at(...top[i], -0.14)]))
  for (const s of [-1, 1]) snail(m, g, s * 0.13, 0.22, 0.07, 0.05)
  pearl(m, g, 0, 0.06, 0.2, 0.26, 0.09)
}

// ---- the curved gable ----------------------------------------------------------------------------------------
/** Its left half: distance from the axis and height of the outer edge, in three swings with a step between them. */
const SWINGS: readonly (readonly V2[])[] = [
  [[4.45, 13.65], [4.02, 13.68], [3.85, 13.97], [3.72, 14.34], [3.58, 14.62]],
  [[3.42, 15.02], [3.1, 15.24], [2.95, 15.52], [2.78, 15.8], [2.6, 16.1]],
  [[2.47, 16.38], [2.24, 16.93], [1.97, 17.34], [1.72, 17.74], [1.38, 18.22], [1.02, 18.53], [0.86, 18.76], [0.62, 19.09], [0.31, 19.33], [0, 19.39]],
] // prettier-ignore
const mirror = (l: readonly V2[], s: 1 | -1): V2[] => l.map(([a, v]): V2 => [AX + s * a, v])
/** The outline from the right end over the top to the left one. */
export const OUTLINE: V2[] = [
  ...SWINGS.flatMap(l => mirror(l, 1)),
  ...[...SWINGS]
    .reverse()
    .flatMap(l => mirror(l, -1).reverse())
    .slice(1),
]
export function gable(out: Part) {
  const m = out.m,
    P: V2[] = [[0, -0.27], [0.045, -0.24], [0.13, -0.13], [0.13, -0.03], [0.1, 0.02]], // prettier-ignore
    T = 0.3
  const line = (l: V2[]) => {
    mould(m, F, l, P, CARVED)
    mould(m, F, l, [[0.1, 0.02], [-T, 0.02]], ZINC) // prettier-ignore
  }
  for (const i of [0, 1]) {
    line(mirror(SWINGS[i], -1))
    line(mirror(SWINGS[i], 1).reverse())
  }
  line([...mirror(SWINGS[2], -1), ...mirror(SWINGS[2], 1).reverse().slice(1)])
  for (const s of [-1, 1]) {
    const at = (a: number, b: number): [number, number] => (s < 0 ? [AX - a, AX - b] : [AX + b, AX + a])
    // blocks on which the upper swings stand
    for (const [a, b, v0, v1] of [[3.6, 3.2, 14.58, 14.92], [2.62, 2.22, 16.02, 16.3]]) { const [u0, u1] = at(a, b); solid(m, u0, v0, u1, v1, -T, 0.17, SHADY); solid(m, ...at(a + 0.04, b - 0.02).slice(0, 1) as [number], v1 - 0.09, at(a + 0.04, b - 0.02)[1], v1, -T, 0.21, CARVED) } // prettier-ignore
    // pillars at both ends
    const c = AX + s * 4.18
    solid(m, c - 0.18, 13.74, c + 0.18, 13.86, -T, 0.16, CARVED)
    solid(m, c - 0.15, 13.86, c + 0.15, 14.88, -T, 0.08, CARVED)
    for (let i = 0; i < 4; i++) {
      const [a, b] = [(i / 4) * Math.PI, ((i + 1) / 4) * Math.PI],
        q = (t: number, d: number) => F.at(c + Math.cos(t) * 0.15, 14.88 + Math.sin(t) * 0.13, d)
      m.face([q(a, 0.08), q(b, 0.08), F.at(c, 14.88, 0.08)])
      m.face([q(a, 0.08), q(a, -T), q(b, -T), q(b, 0.08)])
    }
    m.paint(SHADY)
    for (const e of [-1, 1]) snail(m, F, c + e * 0.07, 14.16, 0.06, 0.12, 0.07)
    for (const e of [-1, 1]) snail(m, F, c + e * 0.065, 14.82, 0.065, 0.12, 0.07)
    pearl(m, F, c, 14.5, 0.07, 0.4, 0.12)
    for (let k = 0; k < 5; k++)
      for (const e of [-1, 1]) F.block(m, c + e * 0.15 - 0.025, 14.28 + k * 0.1, c + e * 0.15 + 0.025, 14.34 + k * 0.1, 0.0, 0.1)
    // carved blocks below them
    F.block(m, c - 0.15, 12.96, c + 0.15, 13.43, 0, 0.05, CARVED)
    pearl(m, F, c, 13.2, 0.2, 0.34, 0.14)
    // shells beside the top window, in frames of rope
    const hub: V2 = [AX + s * 0.86, 17.52]
    for (let i = 0; i < 6; i++) {
      const ray = (e: number, r: number): V2 => [hub[0] + s * Math.cos(e) * r, hub[1] + Math.sin(e) * r * 0.95],
        [a, b, e] = [i, i + 0.5, i + 1].map(k => 0.02 + (k / 6) * 1.45),
        r1 = [0.76, 0.73, 0.68, 0.62, 0.56, 0.5][i],
        l = [
          F.at(...ray(a, 0.16), 0.02),
          F.at(...ray(a, r1), 0.02),
          F.at(...ray(b, r1), 0.09),
          F.at(...ray(b, 0.16), 0.04),
          F.at(...ray(e, r1 * 0.95), 0.02),
          F.at(...ray(e, 0.16), 0.02),
        ]
      const q1 = [l[0], l[1], l[2], l[3]],
        q2 = [l[3], l[2], l[4], l[5]]
      m.face(s > 0 ? q1 : q1.reverse(), CARVED)
      m.face(s > 0 ? q2 : q2.reverse())
    }
    const rope: V2[] = [[0.24, 18.98], [0.46, 18.8], [0.68, 18.5], [0.78, 18.33], [0.93, 18.05], [0.98, 17.78], [0.88, 17.6], [0.7, 17.55], [0.54, 17.68], [0.42, 17.9], [0.32, 18.15], [0.22, 18.33]] // prettier-ignore
    tube(
      m,
      rope.map(([a, v]) => F.at(AX + s * a, v, 0.035)),
      0.036,
      4,
      CARVED,
    )
    m.paint(SHADY)
    F.block(m, AX + s * 0.75 - 0.08, 18.27, AX + s * 0.75 + 0.08, 18.43, 0, 0.1)
    F.block(m, ...((s < 0 ? [2.66, 17.36, 3.7, 17.47] : [4.78, 17.36, 5.96, 17.47]) as [number, number, number, number]), 0, 0.11, CARVED)
    F.block(m, ...((s < 0 ? [2.7, 17.29, 3.7, 17.36] : [4.78, 17.29, 5.92, 17.36]) as [number, number, number, number]), 0, 0.05)
    // scrolls of the two cartouches
    snail(m, F, AX + s * 0.17, 18.31, 0.11, 0.14)
    snail(m, F, AX + s * 0.2, 19.0, 0.12, 0.13)
  }
  F.block(m, AX - 0.1, 18.08, AX + 0.1, 18.42, 0, 0.16, CARVED)
  F.block(m, AX - 0.18, 18.88, AX + 0.18, 19.13, 0, 0.11)
  // a plain shield between scrolls where the coat of arms is
  const sh = AX + 0.03,
    shape: V2[] = [[-0.25, 0.27], [-0.27, -0.02], [-0.18, -0.24], [0, -0.35], [0.18, -0.24], [0.27, -0.02], [0.25, 0.27], [0, 0.22]], // prettier-ignore
    at = (q: V2, d: number, k = 1) => F.at(sh + q[0] * k, 15.0 + q[1] * k, d)
  m.paint(CARVED)
  shape.forEach((q, i) => {
    const n = shape[(i + 1) % 8]
    m.face([at(q, 0.13), at(q, 0), at(n, 0), at(n, 0.13)].reverse())
    m.face([at(q, 0.13), at(n, 0.13), at(n, 0.1, 0.8), at(q, 0.1, 0.8)])
    m.face([at(q, 0.1, 0.8), at(n, 0.1, 0.8), at([0, 0], 0.15)])
  })
  for (const s of [-1, 1])
    for (const [a, v, r, n] of [
      [0.29, 15.3, 0.1, 8],
      [0.3, 14.68, 0.09, 6],
    ])
      snail(m, F, sh + s * a, v, r, 0.12, 0, n)
  F.block(m, sh - 0.27, 15.3, sh + 0.27, 15.4, 0, 0.14, SHADY)
  F.block(m, sh - 0.22, 15.4, sh + 0.22, 15.55, 0, 0.11, CARVED)
  F.block(m, sh - 0.27, 15.55, sh + 0.27, 15.62, 0, 0.15)
  F.block(m, sh - 0.12, 14.45, sh + 0.12, 14.66, 0, 0.12)
}
/** Two narrow round-headed windows on one sill. */
export function twins(): Win {
  const part = new Part(),
    m = part.m,
    w = 0.625,
    h = 1.7,
    x = [-0.725, 0.105],
    arch = (u: number, e: number, n = 6): V2[] => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI - (i / n) * Math.PI; return [u + w / 2 + Math.cos(a) * (w / 2 + e), h - 0.3 + Math.sin(a) * (0.3 + e)] as V2 }) // prettier-ignore
  for (const u of x) {
    reveal(m, TWIN(u), 0.2, CARVED)
    light(part, F, u, 0.02, u + w, 0.98, -0.19, [1, 1], u < 0 ? 0.2 : 0.7)
    light(part, F, u, 1.1, u + w, h, -0.19, [4, 2], 0.4, { arch: 0.3 })
    F.block(m, u, 0, u + w, 0.05, -0.2, -0.1, WHITE)
    F.block(m, u, 0.97, u + w, 1.11, -0.2, -0.14, WHITE)
    mould(m, F, arch(u, 0.05), [[0, -0.045], [0.06, -0.03], [0.06, 0.02], [0, 0.04]], CARVED) // prettier-ignore
    pearl(m, F, u + w / 2, h + 0.24, 0.32, 0.12, 0.07)
    for (const s of [-1, 1]) F.block(m, u + w / 2 + s * 0.2 - 0.03, h + 0.1, u + w / 2 + s * 0.2 + 0.03, h + 0.31, 0, 0.05)
  }
  for (const u of [-0.8, 0, 0.8]) {
    const e = u ? 0.035 : 0.05
    if (u) F.block(m, u - e, 0, u + e, h + 0.05, 0, 0.035, CARVED)
    F.block(m, u - 0.055, 0.7, u + 0.055, 0.85, 0, 0.09, SHADY)
  }
  F.block(m, -1.02, -0.02, 1.02, 0.05, -0.1, 0.17, CARVED)
  F.block(m, -0.98, -0.12, 0.98, -0.02, 0, 0.11, SHADY)
  F.block(m, -0.88, -0.2, 0.88, -0.17, 0, 0.03, CARVED)
  part.stain('sill', F, -1.02, -0.9, 1.02, -0.12, 0.6)
  return { part, ring: [] }
}
export const TWIN = (u: number): V2[] => { const w = 0.625, h = 1.7; return [[u, 0], [u + w, 0], ...Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI; return [u + w / 2 + (Math.cos(a) * w) / 2, h - 0.3 + Math.sin(a) * 0.3] as V2 })] } // prettier-ignore
/** Big window behind the balcony: two lights and a stone post. */
export function middle(): Win {
  const part = new Part(),
    m = part.m,
    ring: V2[] = [[-0.8, 0], [0.8, 0], [0.8, 1.8], [-0.8, 1.8]] // prettier-ignore
  reveal(m, ring, 0.26, LEFT)
  F.block(m, -0.14, 0, 0.14, 1.8, -0.26, 0.02, CARVED)
  for (const [a, b] of [
    [-0.8, -0.14],
    [0.14, 0.8],
  ]) {
    light(part, F, a, 0, b, 0.97, -0.25, [1, 1], 0.6 + a)
    light(part, F, a, 1.13, b, 1.8, -0.25, [4, 3], 0.4)
    F.block(m, a, 0.96, b, 1.14, -0.26, -0.2, WHITE)
  }
  for (const s of [-1, 1]) {
    const l: V2[] = [[0.84, 1.86], [0.5, 1.97], [0.2, 2.16]].map(([a, v]): V2 => [s * a, v]) // prettier-ignore
    mould(m, F, s < 0 ? l : l.reverse(), [[0, -0.05], [0.09, -0.03], [0.09, 0.03], [0, 0.06]], CARVED) // prettier-ignore
    F.block(m, s * 0.86 - 0.05, 0, s * 0.86 + 0.05, 1.86, 0, 0.04, CARVED)
  }
  return { part, ring }
}
/** Keel-arched window at the top. */
export function keel(): Win {
  const part = new Part(),
    m = part.m,
    half: V2[] = [[0.49, 0], [0.49, 1.04], [0.45, 1.2], [0.31, 1.43], [0.17, 1.6], [0.07, 1.74]], // prettier-ignore
    ring: V2[] = [...half, [0, 1.77], ...half.map(([a, v]): V2 => [-a, v]).reverse()]
  reveal(m, ring, 0.19, CARVED)
  light(part, F, -0.49, 0, 0.49, 0.86, -0.18, [1, 1], 0.85, { sashes: 2 })
  light(part, F, -0.49, 0.98, 0.49, 1.77, -0.18, [3, 2], 0.85, { arch: 0.02 })
  F.block(m, -0.49, 0.85, 0.49, 0.99, -0.19, -0.13, WHITE)
  mould(m, F, [...half.slice(1), [0, 1.8]].map(([a, v]): V2 => [-a, v]).concat(half.slice(1).reverse() as V2[]), [[0, 0.0], [0.06, 0.03], [0.06, 0.09], [0, 0.13]], CARVED) // prettier-ignore
  F.block(m, -0.81, -0.12, 0.81, 0.0, -0.1, 0.17, SHADY)
  F.block(m, -0.75, -0.2, 0.75, -0.12, 0, 0.1, CARVED)
  part.stain('sill', F, -0.8, -0.8, 0.8, -0.2, 0.5)
  return { part, ring }
}

// ---- the stepped gable -----------------------------------------------------------------------------------------
/** Stone cross in a window, four white lights. */
export function crossed(w: number, h: number, seed: number, sill: number): Win {
  const part = new Part(),
    m = part.m,
    ring: V2[] = [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], // prettier-ignore
    bar = h * 0.61,
    D = 0.19
  reveal(m, ring, D, RIGHT)
  F.block(m, -0.06, 0, 0.06, h, -D, -0.04, RIGHT)
  F.block(m, -w / 2, bar - 0.06, w / 2, bar + 0.07, -D, -0.045, RIGHT)
  for (const s of [0, 1]) {
    const [a, b] = s ? [0.06, w / 2] : [-w / 2, -0.06]
    light(part, F, a, 0, b, bar - 0.06, -D + 0.01, [2, 2], (seed + s * 0.37) % 1, { fw: 0.05 })
    light(part, F, a, bar + 0.07, b, h, -D + 0.01, [2, 2], (seed + s * 0.37) % 1, { fw: 0.05 })
  }
  F.block(m, -w / 2 - sill, -0.08, w / 2 + sill, 0.02, -0.1, 0.13, SHADY)
  F.block(m, -w / 2 - sill + 0.04, -0.15, w / 2 + sill - 0.04, -0.08, 0, 0.07, SHADY)
  part.stain('sill', F, -w / 2 - 0.1, -0.75, w / 2 + 0.1, -0.15, 0.5)
  return { part, ring }
}
/** Moulded cap on a step of the right gable, slate on top. */
export function cap(m: Mesh, u0: number, u1: number, v: number, T = 0.34) {
  solid(m, u0 - 0.04, v, u1 + 0.04, v + 0.09, -T, 0.05, SHADY)
  solid(m, u0 - 0.09, v + 0.09, u1 + 0.09, v + 0.2, -T - 0.04, 0.1, CARVED)
  solid(m, u0 - 0.13, v + 0.2, u1 + 0.13, v + 0.26, -T - 0.08, 0.14, { mat: 'paint', tint: '#514b46' })
}
