// Parts of Prinzipalmarkt 27: the uneven colours of its stones, arches with a rounded edge, stout columns under tapered slabs,
// windows with leaded panes, scrolls and blank shields, and the clockmaker's shop with its two large windows.
import { Part } from '../../../../../kit/landmark.ts'
import { COURSES } from '../../../../../kit/materials.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, mitres, random, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { shine } from './markt-laden.ts'
import { circle, F, lineOf } from './markt-parts.ts'

export type Stone = Exclude<Paint, string>
export type Area = readonly [u0: number, v0: number, u1: number, v1: number]
/** Single stones lie this far before the wall: enough to keep the two apart from across the square. */
export const FLUSH = 0.008,
  /** The uneven colours lie half as far out. */ THIN = 0.004,
  /** How far strings, strips and ribs stand out. They all lie in one plane. */ PROUD = 0.035,
  /** The pavement slopes, so everything reaches a little below it. */ DEEP = 0.25,
  /** Thickness of the walls on the ground floor. */ t = 0.7,
  /** Upper side of the slabs on the columns, and where the rounded edge of the arches begins. */ HEAD = 2.19,
  FOOT = 2.38,
  WALL: Stone = { mat: 'dressed', tint: '#ab9771', uv: 1.35 },
  /** Single stones. The picture of the material 'stone' has an upright joint every 0.6 m, which they do not have. */ PLAIN: Stone = {
    mat: 'plaster',
    tint: '#ab9771',
  },
  /** Strings, strips and ribs are cut from a greyer stone, hardly darker than the wall. What draws the net is the shade beside them. */ BAND: Stone =
    { mat: 'plaster', tint: '#968a73' },
  SHAFT: Stone = { mat: 'plaster', tint: '#a09071' },
  WHITE: Stone = { mat: 'paint', tint: '#d3d1ca' },
  /** Old sheet metal: dull, or its edges would flash in the sun. */ SHEET: Stone = { mat: 'plaster', tint: '#3c3e43' }
const TINTS: readonly string[] = ['#b89864', '#b39a70', '#b8ae95', '#b5a684', '#a3957a']

/** Points of a plane as corners in space. */
export const flat = (l: readonly V2[], f: Face, d = 0): V3[] => l.map(q => f.at(q[0], q[1], d))
export const rect = (u0: number, v0: number, u1: number, v1: number): V2[] => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
]
/** A flat piece standing before the wall: its face and its edges. */
export function plate(m: Mesh, f: Face, ring: readonly V2[], d0: number, d1: number, p?: Paint) {
  if (p) m.paint(p)
  m.face(flat(ring, f, d1))
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    m.face([f.at(...a, d0), f.at(...b, d0), f.at(...b, d1), f.at(...a, d1)])
  })
}

// ---- stones ----------------------------------------------------------------------------------------------
/** With uv 1.35 the picture of 'dressed' comes back every 2 m: six courses of three stones each. */
const REPEAT = 2
/** Half the stones of this house are more orange, paler or browner than the others. They lie exactly on the stones the material draws, joint on joint. */
export function patches(
  m: Mesh,
  f: Face,
  areas: readonly Area[],
  seed: string,
  share: number,
  away: (a: Area) => boolean = () => false,
  tints = TINTS,
) {
  const shift = f.o[0] * f.t[0] + f.o[1] * f.t[1],
    h = REPEAT / 6
  for (const [u0, v0, u1, v1] of areas)
    for (let j = Math.floor(v0 / h + 1e-6); j * h < v1 - 0.01; j++) {
      const [first, b, c] = COURSES[(((-1 - j) % 6) + 6) % 6],
        cuts = [0, b, c, 1]
      for (let k = Math.floor((u0 + shift) / REPEAT + first); (k - first) * REPEAT - shift < u1; k++)
        for (let i = 0; i < 3; i++) {
          const at = (e: number) => (k + e - first) * REPEAT - shift,
            q: Area = [Math.max(u0, at(cuts[i])), Math.max(v0, j * h), Math.min(u1, at(cuts[i + 1])), Math.min(v1, (j + 1) * h)]
          if (q[2] - q[0] < 0.02 || q[3] - q[1] < 0.02) continue
          const r = random(`${seed}${j} ${k} ${i}`)
          if (r() > share || away(q)) continue
          f.panel(m, ...q, THIN, { ...WALL, tint: tints[Math.floor(r() * tints.length)], k: r.range(0.95, 1.06) })
        }
    }
}
/** Stones of the arches: they differ much less than those of the wall. */
const tinted = (r: ReturnType<typeof random>): Stone => ({
  ...PLAIN,
  tint: r() < 0.5 ? PLAIN.tint : r.pick(['#b39a74', '#aea07f', '#a59372']),
  k: r.range(0.95, 1.04),
})
/** Flush stones side by side, every one in a shade of its own. */
export function panels(m: Mesh, f: Face, list: readonly Area[], seed: string, d = FLUSH) {
  const r = random(`stein${seed}`)
  for (const q of list) f.panel(m, ...q, d, tinted(r))
}
/** Upright strip of three or four stones: face and both sides. `edge` is how bright its left side is: the sun just grazes those on the wall to the square. */
export function strip(m: Mesh, f: Face, u0: number, u1: number, v0: number, v1: number, d = PROUD, p: Stone = BAND, edge = 1) {
  const r = random(`leiste${u0}${v0}`),
    n = Math.max(1, Math.round((v1 - v0) / 1.1))
  let a = v0
  for (let i = 1; i <= n; i++) {
    const b = i === n ? v1 : v0 + ((v1 - v0) * (i + r.range(-0.2, 0.2))) / n
    f.panel(m, u0, a, u1, b, d, { ...p, k: (p.k ?? 1) * r.range(0.91, 1.07) })
    a = b
  }
  m.face([f.at(u0, v0, 0), f.at(u0, v0, d), f.at(u0, v1, d), f.at(u0, v1, 0)], { ...p, k: edge * (p.k ?? 1) })
  m.face([f.at(u1, v0, d), f.at(u1, v0, 0), f.at(u1, v1, 0), f.at(u1, v1, d)], p)
}
/** Level band: face, upper and lower side, and the ends where nothing stands beside it. */
export function level(
  m: Mesh,
  f: Face,
  u0: number,
  u1: number,
  v0: number,
  v1: number,
  d = PROUD,
  ends: readonly [boolean, boolean] = [false, false],
  p: Stone = BAND,
) {
  const r = random(`band${u0}${v0}`),
    n = Math.max(1, Math.round((u1 - u0) / 1.6))
  let a = u0
  for (let i = 1; i <= n; i++) {
    const b = i === n ? u1 : u0 + ((u1 - u0) * (i + r.range(-0.2, 0.2))) / n
    f.panel(m, a, v0, b, v1, d, { ...p, k: (p.k ?? 1) * r.range(0.93, 1.06) })
    a = b
  }
  m.paint({ ...p, k: 0.9 * (p.k ?? 1) })
  m.face([f.at(u0, v0, 0), f.at(u1, v0, 0), f.at(u1, v0, d), f.at(u0, v0, d)])
  m.face([f.at(u0, v1, d), f.at(u1, v1, d), f.at(u1, v1, 0), f.at(u0, v1, 0)])
  if (ends[0]) m.face([f.at(u0, v0, 0), f.at(u0, v0, d), f.at(u0, v1, d), f.at(u0, v1, 0)])
  if (ends[1]) m.face([f.at(u1, v0, d), f.at(u1, v0, 0), f.at(u1, v1, 0), f.at(u1, v1, d)])
}
/** Shade beside and below what stands out by a finger. The game draws no shadow so close to a wall, so it is painted: `k` is how much light is left. */
export const shade = (m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, k = 0.6) =>
  f.panel(m, u0, v0, u1, v1, 0.006, { ...WALL, k })
/** Soot and splashes: darkens everything drawn since vertex `from` by a factor that depends on the height. */
export function soot(m: Mesh, from: number, k: (z: number) => number) {
  for (let i = from; i < m.verts; i++) for (const j of [0, 1, 2]) m.col[i * 4 + j] *= k(m.pos[i * 3 + 2])
}

// ---- arches and columns ------------------------------------------------------------------------------------
/** A round arch: its middle, its clear radius, the height it is struck from. Below that it goes straight down to its feet. */
export type Bow = { c: number; r: number; v: number }
export const archLine = ({ c, r, v }: Bow, n: number): V2[] => [
  [c - r, FOOT],
  ...lineOf({ u0: c - r, u1: c + r, spring: v }, n),
  [c + r, FOOT],
]
/** The same line `w` further out; its feet move level. */
export const beside = (l: readonly V2[], w: number): V2[] => {
  const o = mitres(l, false)
  return l.map((q, i): V2 => (!i ? [q[0] - w, q[1]] : i === l.length - 1 ? [q[0] + w, q[1]] : [q[0] - o[i][0] * w, q[1] - o[i][1] * w]))
}
/** Edge of the arches, [away from the opening, out of the wall]: a hollow, a roll, a fillet. */
const EDGE: readonly V2[] = [
  [0, -0.078],
  [0.012, -0.05],
  [0.031, -0.043],
  [0.046, -0.017],
  [0.066, -0.013],
]
/** The stones round an arch: flush faces, the rounded edge, the underside through the wall. */
export function ring(m: Mesh, f: Face, l: readonly V2[], wide: number, seed: string) {
  const r = random(`bogen${seed}`),
    at = EDGE.map(e => beside(l, e[0])),
    n = EDGE.length - 1,
    outer = beside(l, wide)
  for (let i = 0; i + 1 < l.length; i++) {
    // two pieces of the line make one stone; the short straight feet belong to the first and the last
    if (i % 2 === 1 || !i) m.paint(tinted(r))
    const j = i + 1
    m.face([f.at(...at[n][i], FLUSH), f.at(...at[n][j], FLUSH), f.at(...outer[j], FLUSH), f.at(...outer[i], FLUSH)])
    m.face([f.at(...at[n][i], FLUSH), f.at(...at[n][i], EDGE[n][1]), f.at(...at[n][j], EDGE[n][1]), f.at(...at[n][j], FLUSH)])
    for (let k = 0; k < n; k++)
      m.face([
        f.at(...at[k][i], EDGE[k][1]),
        f.at(...at[k][j], EDGE[k][1]),
        f.at(...at[k + 1][j], EDGE[k + 1][1]),
        f.at(...at[k + 1][i], EDGE[k + 1][1]),
      ])
    m.face([f.at(...l[i], EDGE[0][1]), f.at(...l[i], -t), f.at(...l[j], -t), f.at(...l[j], EDGE[0][1])])
  }
  // small ledges where the edge ends on the square stones below
  for (const [a, b] of [
    [at[n][0], l[0]],
    [l[l.length - 1], at[n][l.length - 1]],
  ])
    m.face([f.at(a[0], a[1], FLUSH), f.at(b[0], b[1], FLUSH), f.at(b[0], b[1], -0.078), f.at(a[0], a[1], -0.078)])
}
/** Side of the square stones an arch stands on, towards the opening. `s` 1 looks to the right. The sun stands in line with it and would show every grain; its normal leans down a little, so it stays in the shade like the arch above. */
export function jamb(m: Mesh, f: Face, u: number, v0: number, v1: number, s: -1 | 1, front = FLUSH) {
  m.sheet(2, 2, (r, c) => ({
    p: f.at(u, r ? v1 : v0, (c ? 1 : 0) === (s > 0 ? 1 : 0) ? -t : front),
    n: [f.t[0] * s * 0.94, f.t[1] * s * 0.94, -0.34],
    u: (c ? t : 0) + u,
    v: r ? v1 : v0,
  }))
}
/** Plain round shaft; every drum has a shade of its own. Feet, brooms and rain have made its lower part dark. */
export function column(m: Mesh, u: number, y: number, joints: readonly number[], sides = 18) {
  const R = random(`saeule${u}`),
    from = m.verts,
    r = 0.33,
    cuts = [-DEEP, 0.32, ...joints, 1.94]
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [a, b] = [cuts[i], cuts[i + 1]],
      drum = i > 0 && i + 2 < cuts.length
    lathe(
      m,
      [u, y, 0],
      [
        [r, a],
        [r, drum ? b - 0.008 : b],
      ],
      sides,
      { ...SHAFT, k: i ? R.range(0.94, 1.06) : 0.97 },
    )
    if (drum)
      lathe(
        m,
        [u, y, 0],
        [
          [r, b - 0.008],
          [r - 0.006, b - 0.002],
          [r, b],
        ],
        sides,
        { ...SHAFT, k: 0.55 },
      )
  }
  soot(m, from, z => (z < 0.1 ? 0.62 : z < 0.4 ? 0.78 : 1) * (z > 1.9 ? 0.86 : 1))
}
const inset = (q: readonly V2[], w: number) => {
  const o = mitres(q, true)
  return q.map((c, i): V2 => [c[0] - o[i][0] * w, c[1] - o[i][1] * w])
}
/** Slab on a column: upright above, cut back below. `q` is its outline from above, counter-clockwise, `low` the smaller one at its foot. */
export function slab(m: Mesh, q: readonly V2[], low: readonly V2[] = inset(q, 0.055)) {
  const [z0, z1, z2] = [1.92, 2.075, HEAD]
  q.forEach((a, i) => {
    const j = (i + 1) % q.length,
      b = q[j]
    m.face(
      [
        [...a, z1],
        [...b, z1],
        [...b, z2],
        [...a, z2],
      ],
      { ...SHAFT, tint: '#8d826c' },
    )
    m.face(
      [
        [...low[i], z0],
        [...low[j], z0],
        [...b, z1],
        [...a, z1],
      ],
      { ...SHAFT, k: 0.98 },
    )
  })
  // rain stands on it: grey, with a little moss
  m.face(
    q.map(c => [...c, z2] as V3),
    { ...SHAFT, tint: '#7b7862' },
  )
  m.face(low.map(c => [...c, z0] as V3).reverse(), { ...SHAFT, k: 0.9 })
}

// ---- windows ---------------------------------------------------------------------------------------------
export const W = 1.29
/** How deep the white frame and the glass lie. The game throws no shadow into so flat a hole, so the shade on the frame is painted. */
const SET = 0.12,
  GLASS = 0.17
/** Pane with lead bars, across and down. The window shader draws every bar 2.6 cm wide; told that the pane is `k` times as large as it is, it draws them as thin as lead. */
function leaded(out: Part, f: Face, u0: number, v0: number, u1: number, v1: number, bars: readonly [number, number], seed: number, k = 4) {
  const { uv, dim } = out.panes,
    [a, b] = [uv.length, dim.length]
  out.panes.add(
    f,
    u0,
    v0,
    u1,
    v1,
    -GLASS,
    {
      w: u1 - u0,
      h: v1 - v0,
      sill: 0,
      sashes: 1,
      transom: 0,
      bars: [bars[0], bars[1]],
      frame: '#141518',
      fw: 0.012,
      deep: 0.2,
      arch: 0,
      room: 'home',
    },
    seed,
  )
  for (let i = a; i < uv.length; i++) uv[i] *= k
  for (let i = b; i < dim.length; i += 4) {
    dim[i] *= k
    dim[i + 1] *= k
  }
}
/** Lower and upper edge of a row of glass above the sill, and how many panes lie above each other in it. */
export type Row = readonly [v0: number, v1: number, panes: number]
const lights = (rows: readonly Row[]) =>
  rows.flatMap(
    ([a, b, n]) =>
      [
        [-W / 2 + 0.1, a, -0.08, b, n],
        [0.08, a, W / 2 - 0.1, b, n],
      ] as const,
  )
/** The glass of a window. It is no part of the window itself, so that every one mirrors the sky in its own way. */
export function glaze(out: Part, f: Face, u: number, v: number, rows: readonly Row[], seed: string) {
  const s = random(`glas${seed}`)()
  for (const [u0, v0, u1, v1, n] of lights(rows)) leaded(out, f, u + u0, v + v0, u + u1, v + v1, [3, n], s)
}
/** White frame of two sashes, with or without a transom, in its reveal over a dark sill; `glaze` puts the glass in. On the `sunny` side the reveal shades the frame. Origin: middle of the opening's lower edge. */
export function windowOf(h: number, rows: readonly Row[], fine: boolean, sunny = false, knobs = false): Part {
  const part = new Part(),
    m = part.m,
    look: WindowLook = {
      w: W,
      h,
      sill: 0,
      sashes: 2,
      transom: rows.length > 1 ? 0.45 : 0,
      bars: [1, 1],
      frame: '#d3d1ca',
      fw: 0.09,
      deep: 0.17,
      arch: 0,
      room: 'home',
    }
  if (!fine) {
    part.panes.add(F, -W / 2, 0, W / 2, h, 0.02, look, 0.5)
    F.panel(m, -W / 2 - 0.04, -0.1, W / 2 + 0.04, 0, 0.09, SHEET)
    return part
  }
  const hole = rect(-W / 2, 0, W / 2, h),
    holes = lights(rows)
  m.paint({ ...PLAIN, k: 0.97 })
  hole.forEach((a, i) => {
    const b = hole[(i + 1) % 4]
    m.face([F.at(...a, 0), F.at(...b, 0), F.at(...b, -SET - 0.01), F.at(...a, -SET - 0.01)])
  })
  m.face(
    flat(hole, F, -SET),
    WHITE,
    holes.map(q => flat(rect(q[0], q[1], q[2], q[3]), F, -SET)),
  )
  for (const [u0, v0, u1, v1] of holes)
    rect(u0, v0, u1, v1).forEach((a, i, l) => {
      const b = l[(i + 1) % 4]
      m.face([F.at(...a, -SET), F.at(...b, -SET), F.at(...b, -GLASS - 0.01), F.at(...a, -GLASS - 0.01)])
    })
  const dim = (u0: number, v0: number, u1: number, v1: number, k: number) => F.panel(m, u0, v0, u1, v1, -SET + 0.005, { ...WHITE, k })
  dim(-W / 2, h - (sunny ? 0.1 : 0.055), W / 2, h, sunny ? 0.45 : 0.62)
  if (sunny) dim(-W / 2, 0.05, -W / 2 + 0.065, h - 0.1, 0.45)
  if (rows.length > 1) {
    // a rail stands out between the sashes; above it lies a dark groove, below it its shade
    const v = rows[0][1]
    F.block(m, -W / 2, v + 0.05, W / 2, v + 0.115, -SET, -SET + 0.04, WHITE)
    dim(-W / 2, v + 0.115, W / 2, v + 0.14, 0.2)
    dim(-W / 2, v + 0.012, W / 2, v + 0.05, sunny ? 0.5 : 0.7)
  }
  // the cover of the sill, the moulding that slopes back below it, and their shade on the wall
  const [a, b, c, e] = [W / 2 + 0.045, W / 2 + 0.03, -0.034, -0.078]
  F.block(m, -a, c, a, 0, -SET, 0.1, SHEET)
  m.face([F.at(-b, e, 0), F.at(b, e, 0), F.at(b, c, 0.085), F.at(-b, c, 0.085)], { ...BAND, tint: '#9a8468' })
  m.face([F.at(-b, e, 0), F.at(-b, c, 0.085), F.at(-b, c, 0)])
  m.face([F.at(b, e, 0), F.at(b, c, 0), F.at(b, c, 0.085)])
  F.panel(m, -b + 0.02, e - 0.085, b + 0.03, e, 0.006, { ...PLAIN, k: 0.62 })
  F.panel(m, -W / 2, 0, W / 2, 0.05, -SET + 0.03, WHITE)
  m.face([F.at(-W / 2, 0.05, -SET + 0.03), F.at(W / 2, 0.05, -SET + 0.03), F.at(W / 2, 0.05, -SET), F.at(-W / 2, 0.05, -SET)])
  // white bulbs along the sill
  if (knobs)
    for (let i = 0; i < 5; i++)
      lathe(
        m,
        F.at(-0.5 + i * 0.25, 0, 0.05),
        [
          [0.032, 0],
          [0.001, 0.06],
        ],
        3,
        WHITE,
      )
  part.stain('sill', F, -W / 2 - 0.08, -0.62, W / 2 + 0.08, -0.1, 0.5)
  return part
}

// ---- ornament: the creatures and arms the house shows are left out, their maker is not known ------------------------
/** Flat band rolled into a spiral round `c`, from radius r0 to r1. A negative `turns` rolls it the other way. */
function scroll(m: Mesh, f: Face, c: V2, r0: number, r1: number, a0: number, turns: number, w: number, d0: number, d1: number, n: number) {
  const at = (i: number, k: number, d: number) => {
      const e = i / n,
        a = a0 + turns * Math.PI * 2 * e,
        R = r0 + (r1 - r0) * e + k * w * (1 - 0.45 * e)
      return f.at(c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R, d)
    },
    put = (q: V3[]) => m.face(turns > 0 ? q : q.reverse())
  for (let i = 0; i < n; i++) {
    put([at(i, -1, d1), at(i, 1, d1), at(i + 1, 1, d1), at(i + 1, -1, d1)])
    put([at(i, 1, d0), at(i + 1, 1, d0), at(i + 1, 1, d1), at(i, 1, d1)])
    put([at(i + 1, -1, d0), at(i, -1, d0), at(i, -1, d1), at(i + 1, -1, d1)])
  }
  put([at(0, -1, d0), at(0, 1, d0), at(0, 1, d1), at(0, -1, d1)])
  put([at(n, 1, d0), at(n, -1, d0), at(n, -1, d1), at(n, 1, d1)])
}
/** One of the four sunk squares in the ribs: a rolled leaf on a dark ground. The wall needs a hole there. Origin: its middle, on the wall. `s` −1 turns it round. */
export function squareOf(w: number, h: number, s: -1 | 1): Part {
  const out = new Part(),
    m = out.m,
    q = rect(-w / 2, -h / 2, w / 2, h / 2),
    lay = -0.02
  F.panel(m, -w / 2, -h / 2, w / 2, h / 2, lay, { ...BAND, k: 0.6 })
  m.paint({ ...BAND, k: 0.85 })
  q.forEach((a, i) => {
    const b = q[(i + 1) % 4]
    m.face([F.at(...a, PROUD), F.at(...b, PROUD), F.at(...b, lay), F.at(...a, lay)])
  })
  m.paint({ ...PLAIN, tint: '#a99c81' })
  const top = PROUD - 0.004
  scroll(m, F, [s * 0.065, -0.045], 0.142, 0.03, s > 0 ? 2.6 : 0.54, s * 1.3, 0.052, lay, top, 11)
  scroll(m, F, [s * -0.15, 0.095], 0.088, 0.02, s > 0 ? 5.4 : 4.02, s * -1.05, 0.04, lay, top - 0.004, 8)
  scroll(m, F, [s * -0.17, -0.12], 0.066, 0.015, s > 0 ? 1.2 : 1.94, s * 0.9, 0.034, lay, top - 0.006, 6)
  // leaves in the free corner
  for (let i = 0; i < 3; i++) {
    const a = s > 0 ? i * 0.52 : Math.PI - i * 0.52,
      [c, e] = [Math.cos(a), Math.sin(a)],
      p = (k: number, b: number): V2 => [s * 0.05 + c * k - e * b, 0.075 + e * k + c * b]
    plate(m, F, [p(0.02, 0), p(0.08, -0.034), p(0.165, 0), p(0.08, 0.034)], lay, top - 0.004)
  }
  return out
}
const SHIELD: readonly V2[] = [
  [-0.5, 0.6],
  [-0.5, -0.05],
  [-0.36, -0.4],
  [0, -0.66],
  [0.36, -0.4],
  [0.5, -0.05],
  [0.5, 0.6],
]
/** Shield with a raised rim round a blank field. */
function shield(m: Mesh, u: number, v: number, w: number, h: number, d: number, p: Stone) {
  const at = (k: number) => SHIELD.map((q): V2 => [u + q[0] * w * k, v + q[1] * h * k]),
    [a, b] = [at(1), at(0.8)]
  plate(m, F, a, 0, d - 0.03, { ...p, k: 0.8 * (p.k ?? 1) })
  m.paint(p)
  a.forEach((q, i) => {
    const j = (i + 1) % a.length
    m.face([F.at(...q, d), F.at(...a[j], d), F.at(...b[j], d), F.at(...b[i], d)])
    m.face([F.at(...q, d - 0.03), F.at(...a[j], d - 0.03), F.at(...a[j], d), F.at(...q, d)])
    m.face([F.at(...b[i], d), F.at(...b[j], d), F.at(...b[j], d - 0.03), F.at(...b[i], d - 0.03)])
  })
}
/** Two blank shields, one half over the other. `s` −1 is the mirrored pair. Origin: middle of the front one. */
export function shieldsOf(s: -1 | 1): Part {
  const out = new Part(),
    m = out.m
  // their shade on the wall
  for (const [u, v, w] of [
    [s * 0.29, -0.11, 0.35],
    [0, 0, 0.4],
  ] as const)
    m.face(
      flat(
        SHIELD.map((q): V2 => [u + 0.03 + q[0] * w, v - 0.05 + q[1] * w]),
        F,
        0.006,
      ),
      { ...PLAIN, k: 0.6 },
    )
  shield(m, s * 0.29, -0.11, 0.35, 0.38, 0.06, { ...BAND, k: 0.95 })
  shield(m, 0, 0, 0.4, 0.4, 0.1, { ...BAND, k: 1.04 })
  return out
}
/** Blank shield between scrolls, in place of the large carving on top. Origin: its middle. */
export function cartoucheOf(): Part {
  const out = new Part(),
    m = out.m
  plate(
    m,
    F,
    SHIELD.map((q): V2 => [q[0] * 0.78, q[1] * 0.95 - 0.12]),
    0,
    0.085,
    PLAIN,
  )
  plate(
    m,
    F,
    SHIELD.map((q): V2 => [q[0] * 0.6, q[1] * 0.75 - 0.12]),
    0.085,
    0.1,
    { ...PLAIN, k: 1.06 },
  )
  m.paint({ ...PLAIN, k: 1.02 })
  for (const s of [-1, 1] as const) {
    scroll(m, F, [s * 0.45, 0.66], 0.19, 0.03, s > 0 ? Math.PI : 0, s * -1.25, 0.04, 0, 0.075, 11)
    scroll(m, F, [s * 0.48, -0.72], 0.15, 0.03, s > 0 ? 1.9 : 1.24, s * -1.1, 0.034, 0, 0.065, 9)
    plate(
      m,
      F,
      (s > 0
        ? [
            [0.44, 0.44],
            [0.44, -0.2],
            [0.53, -0.46],
            [0.56, -0.1],
            [0.62, 0.36],
          ]
        : [
            [-0.62, 0.36],
            [-0.56, -0.1],
            [-0.53, -0.46],
            [-0.44, -0.2],
            [-0.44, 0.44],
          ]) as V2[],
      0,
      0.05,
    )
  }
  return out
}

// ---- letters --------------------------------------------------------------------------------------------------
/** Capitals one unit high: width, outline, and the hole of the R. */
const round = (c: V2, rx: number, ry: number, a0: number, a1: number, n: number): V2[] =>
    Array.from({ length: n + 1 }, (_, i): V2 => [
      c[0] + rx * Math.cos((a0 + ((a1 - a0) * i) / n) * Math.PI),
      c[1] + ry * Math.sin((a0 + ((a1 - a0) * i) / n) * Math.PI),
    ]),
  CAPITALS: Record<string, { w: number; ring: readonly V2[]; hole?: readonly V2[] }> = {
    U: {
      w: 0.7,
      ring: [
        [0, 1],
        ...round([0.35, 0.33], 0.35, 0.34, 1, 2, 6),
        [0.7, 1],
        [0.55, 1],
        ...round([0.35, 0.35], 0.2, 0.215, 2, 1, 5),
        [0.15, 1],
      ],
    },
    H: {
      w: 0.72,
      ring: [
        [0, 0],
        [0.15, 0],
        [0.15, 0.43],
        [0.57, 0.43],
        [0.57, 0],
        [0.72, 0],
        [0.72, 1],
        [0.57, 1],
        [0.57, 0.57],
        [0.15, 0.57],
        [0.15, 1],
        [0, 1],
      ],
    },
    R: {
      w: 0.66,
      ring: [
        [0, 0],
        [0.15, 0],
        [0.15, 0.4],
        [0.27, 0.4],
        [0.48, 0],
        [0.66, 0],
        [0.42, 0.43],
        [0.55, 0.5],
        [0.62, 0.61],
        [0.62, 0.8],
        [0.54, 0.94],
        [0.38, 1],
        [0, 1],
      ],
      hole: [
        [0.15, 0.53],
        [0.36, 0.53],
        [0.47, 0.62],
        [0.47, 0.78],
        [0.37, 0.87],
        [0.15, 0.87],
      ],
    },
    W: {
      w: 1,
      ring: [
        [0, 1],
        [0.21, 0],
        [0.36, 0],
        [0.5, 0.62],
        [0.64, 0],
        [0.79, 0],
        [1, 1],
        [0.85, 1],
        [0.71, 0.29],
        [0.565, 0.88],
        [0.435, 0.88],
        [0.29, 0.29],
        [0.15, 1],
      ],
    },
    E: {
      w: 0.58,
      ring: [
        [0, 0],
        [0.58, 0],
        [0.58, 0.14],
        [0.15, 0.14],
        [0.15, 0.44],
        [0.51, 0.44],
        [0.51, 0.57],
        [0.15, 0.57],
        [0.15, 0.86],
        [0.58, 0.86],
        [0.58, 1],
        [0, 1],
      ],
    },
    K: {
      w: 0.7,
      ring: [
        [0, 0],
        [0.15, 0],
        [0.15, 0.33],
        [0.26, 0.45],
        [0.51, 0],
        [0.7, 0],
        [0.37, 0.57],
        [0.68, 1],
        [0.5, 1],
        [0.15, 0.53],
        [0.15, 1],
        [0, 1],
      ],
    },
  }
/** A word in bronze letters, h high and w wide, standing off the wall. `shadow` is where their shade falls: painted, because the game draws none so close to a wall. Origin: middle of their feet. */
export function wordOf(text: string, h: number, w: number, shadow: V2): Part {
  const out = new Part(),
    m = out.m,
    l = [...text].map(c => CAPITALS[c]),
    gap = (w - l.reduce((s, c) => s + c.w * h, 0)) / (l.length - 1),
    side: Paint = { mat: 'paint', tint: '#7d5238' }
  let u = -w / 2
  for (const c of l) {
    const at = (q: readonly V2[], du = 0, dv = 0) => q.map((p): V2 => [u + p[0] * h + du, p[1] * h + dv]),
      ring = at(c.ring),
      hole = c.hole && at(c.hole)
    m.face(flat(at(c.ring, ...shadow), F, 0.0095), { ...PLAIN, k: 0.74 }, c.hole ? [flat(at(c.hole, ...shadow), F, 0.0095)] : [])
    m.face(flat(ring, F, 0.11), { mat: 'paint', tint: '#4a352a' }, hole ? [flat(hole, F, 0.11)] : [])
    throat(m, F, [...ring].reverse(), 0.11, 0.05, side)
    if (hole) throat(m, F, hole, 0.11, 0.05, side)
    u += c.w * h + gap
  }
  return out
}
/** Spotlight that shines on the letters: a box on the wall, a thin arm, a round head. Origin on the wall, in the middle of the box. */
export function spot(): Part {
  const out = new Part(),
    m = out.m,
    dark: Paint = { mat: 'paint', tint: '#3a414c' }
  F.block(m, -0.05, -0.12, 0.05, 0.12, 0, 0.07, dark)
  tube(m, [F.at(0, 0.02, 0.07), F.at(0.02, -0.02, 0.44)], 0.01, 4, { mat: 'metal', tint: '#a9aaa8' })
  lathe(
    m,
    F.at(0.02, -0.07, 0.47),
    [
      [0.001, 0],
      [0.045, 0],
      [0.05, 0.11],
      [0.04, 0.1],
      [0.001, 0.1],
    ],
    8,
    dark,
  )
  return out
}

// ---- the clockmaker's shop -----------------------------------------------------------------------------------
/** Clock in a round case: a pale dial, strokes for the hours, two hands. Origin: its middle, on the wall behind. Large ones get twelve strokes and a deep rim. */
function clockOf(r: number, case_: string, dial: string, time: number, n = 12): Part {
  const out = new Part(),
    m = out.m,
    large = r > 0.3,
    d = r * 0.16,
    /** The dial of a large clock lies deep in its rim, small ones are flat. */ e = large ? d * 0.55 : d,
    dark: Paint = { mat: 'paint', tint: dial === DUSK ? '#d9d3c2' : '#22242a' },
    [a, b] = [circle(r * 0.86, n), circle(r, n)],
    /** Stroke from radius r0 to r1 in the direction `h` hours. */
    ray = (h: number, r0: number, r1: number, w: number, over: number) => {
      const [c, s] = [Math.sin((h / 6) * Math.PI), Math.cos((h / 6) * Math.PI)]
      m.face(
        [
          F.at(c * r0 - s * w, s * r0 + c * w, e + over),
          F.at(c * r0 + s * w, s * r0 - c * w, e + over),
          F.at(c * r1 + s * w, s * r1 - c * w, e + over),
          F.at(c * r1 - s * w, s * r1 + c * w, e + over),
        ],
        dark,
      )
    }
  m.face(flat(a, F, e), { mat: 'paint', tint: dial })
  m.paint({ mat: 'paint', tint: case_ })
  a.forEach((q, i) => {
    const j = (i + 1) % n
    m.face([F.at(...q, d), F.at(...b[i], d * 0.6), F.at(...b[j], d * 0.6), F.at(...a[j], d)])
    m.face([F.at(...b[i], d * 0.6), F.at(...b[i], 0), F.at(...b[j], 0), F.at(...b[j], d * 0.6)])
    if (large) m.face([F.at(...q, d), F.at(...a[j], d), F.at(...a[j], e), F.at(...q, e)])
  })
  for (let i = 0; i < 12; i += large ? 1 : 3) ray(i, r * 0.68, r * 0.8, r * (i % 3 ? 0.012 : 0.026), 0.002)
  ray(time, -r * 0.1, r * 0.46, r * 0.035, 0.004)
  ray((time % 1) * 12, -r * 0.12, r * 0.68, r * 0.024, 0.006)
  return shine(out)
}
const DUSK = '#2f343d'
/** The clocks both rooms choose from: one large, four for the wall, two for tables. */
const CLOCKS = {
  large: () => clockOf(0.4, '#2b2d33', '#d8d2c0', 10.15, 24),
  wall: () => [
    clockOf(0.2, '#8a6a3c', '#d9d3c2', 1.85),
    clockOf(0.15, '#7b3f32', '#ddd3bb', 7.4),
    clockOf(0.18, '#c7c2b4', DUSK, 4.6),
    clockOf(0.14, '#3d5a63', '#d9d3c2', 11.2),
  ],
  table: () => [clockOf(0.115, '#a07c42', '#ddd6c4', 9.7, 14), clockOf(0.1, '#b9b6ae', '#d2c8b0', 2.3, 14)],
}
/** Floor, ceiling and three walls of a lit room behind glass, darker away from it. */
function chamber(m: Mesh, [x0, x1]: V2, [y0, y1]: V2, [z0, z1]: V2, wall: string, floor: string) {
  const dim = (p: V3) => 1 - 0.3 * Math.max(0, (p[1] - y0) / (y1 - y0)),
    back: Paint = { mat: 'plaster', tint: wall }
  m.face(
    [
      [x0, y0, z0],
      [x1, y0, z0],
      [x1, y1, z0],
      [x0, y1, z0],
    ],
    { mat: 'paint', tint: floor },
    [],
    dim,
  )
  m.face(
    [
      [x0, y1, z1],
      [x1, y1, z1],
      [x1, y0, z1],
      [x0, y0, z1],
    ],
    { mat: 'plaster', tint: '#d6d3ca' },
    [],
    dim,
  )
  m.face(
    [
      [x0, y1, z0],
      [x1, y1, z0],
      [x1, y1, z1],
      [x0, y1, z1],
    ],
    back,
    [],
    dim,
  )
  m.face(
    [
      [x0, y0, z0],
      [x0, y1, z0],
      [x0, y1, z1],
      [x0, y0, z1],
    ],
    back,
    [],
    dim,
  )
  m.face(
    [
      [x1, y1, z0],
      [x1, y0, z0],
      [x1, y0, z1],
      [x1, y1, z1],
    ],
    back,
    [],
    dim,
  )
}
/** Hidden skins behind and above a room keep the sun from shining through its edges; only faces that look down throw a shadow. */
function skins(m: Mesh, [x0, x1]: V2, [y0, y1]: V2, z1: number) {
  m.paint({ mat: 'plaster', tint: '#8a857b' })
  for (const g of [0.1, 0.25])
    m.face([
      [x0 - g, y1 + g, z1 + g],
      [x1 + g, y1 + g, z1 + g],
      [x1 + g, y0 + 0.02, z1 + g],
      [x0 - g, y0 + 0.02, z1 + g],
    ])
}
const lampAt = (m: Mesh, x: number, y: number, z: number) =>
  m.face(
    circle(0.05, 8)
      .map(c => [x + c[0], y + c[1], z - 0.008] as V3)
      .reverse(),
    { mat: 'glow', tint: '#ffd79c' },
  )
/** Blocks of different height in a row, a clock or two small boxes on each. */
function blocks(out: Part, x0: number, x1: number, y: number, z: number, n: number, r: ReturnType<typeof random>, table: Part[]) {
  const m = out.m
  for (let i = 0; i < n; i++) {
    const x = x0 + ((i + 0.5) * (x1 - x0)) / n + r.range(-0.05, 0.05),
      q = y + r.range(-0.13, 0.13),
      h = r.pick([0.34, 0.52, 0.7, 0.86])
    box(m, [x, q, z], 0.34, 0.34, h, 0, { mat: 'paint', tint: r.pick(['#54382a', '#8f897d', '#6c665c']) })
    if (i % 2) {
      out.put(table[(i >> 1) % 2], [x, q, z + h + 0.12])
      box(m, [x, q + 0.02, z + h], 0.17, 0.06, 0.03, 0, { mat: 'paint', tint: '#5a4030' })
    } else
      for (const s of [-1, 1])
        box(m, [x + s * 0.08, q - 0.05, z + h], 0.1, 0.12, r.range(0.035, 0.08), r.range(-0.3, 0.3), {
          mat: 'paint',
          tint: r.pick(['#7a2f33', '#2f4a5e', '#c9a45c', '#e4dfd2']),
        })
  }
}
/** Sides of an opening from depth d1 back to d0. */
function throat(m: Mesh, f: Face, q: readonly V2[], d1: number, d0: number, p: Paint) {
  m.paint(p)
  q.forEach((a, i) => {
    const b = q[(i + 1) % q.length]
    m.face([f.at(...a, d1), f.at(...b, d1), f.at(...b, d0), f.at(...a, d0)])
  })
}
/** A display behind one large pane: a shallow lit room with clocks on the wall and on low blocks. Origin: lower left corner of the opening at the height of the pavement, `w` wide, open from v0 to v1. */
export function vitrine(w: number, v0: number, v1: number, frame: Paint, seed: number): Part {
  const out = new Part(),
    m = out.m,
    hole = rect(0, v0, w, v1),
    e = 0.055,
    pane = rect(e, v0 + e, w - e, v1 - e),
    [s0, s1] = [-0.055, -0.115], // face of the frame, and the glass behind it
    room = new Part(),
    [X, Y, Z]: V2[] = [
      [-0.1, w + 0.1],
      [0.13, 0.9],
      [v0 + 0.02, v1 + 0.12],
    ],
    wall = new Face([0, Y[1], 0], [0, -1, 0]),
    left = seed % 2 === 1
  throat(m, F, hole, 0, s0 - 0.01, { ...PLAIN, k: 0.95 })
  m.face(flat(hole, F, s0), frame, [flat(pane, F, s0)])
  throat(m, F, pane, s0, s1 - 0.02, frame)
  out.clear.face(flat(pane, F, s1), 'plain')
  chamber(room.m, X, Y, Z, '#39424d', '#6f685b')
  blocks(room, 0.05, w - 0.05, 0.5, Z[0], 5, random(`auslage${seed}`), CLOCKS.table())
  for (let i = 0; i < 3; i++) lampAt(room.m, ((i + 0.5) * w) / 3, 0.42, Z[1])
  shine(room)
  room.put(CLOCKS.large(), wall.at(w * (left ? 0.3 : 0.7), 2.05, 0.01))
  CLOCKS.wall().forEach((c, i) => i < 3 && room.put(c, wall.at(w * (left ? 0.54 : 0.13) + i * 0.42, 1.75 + (i % 2) * 0.42, 0.01)))
  out.put(room, [0, 0, 0])
  skins(m, X, Y, Z[1])
  return out
}
/** The shop behind the passage: a wall of glass up to the ceiling, cut by a broad band of metal, with a double door and round handles; in the room clocks on the wall, two long-case clocks, a counter. The front lies at y = `at`; `from` and `to` are the ends of the glass. */
export function clockShop(
  out: Part,
  o: { at: number; from: number; to: number; wide: number; top: number; wall: Paint; metal: Paint; band: Paint; door: V2 },
  fine: boolean,
) {
  const { at, from, to, wide, top, metal, band, door } = o,
    m = out.m,
    g = new Face([0, at, 0], [0, -1, 0]),
    [low, high, end] = [2.6, 2.82, top - 0.08],
    bays: readonly (readonly [number, number, number])[] = [
      [from + 0.06, door[0] - 0.11, 0.16],
      [door[0], door[1], 0.03],
      [door[1] + 0.1, to - 0.06, 0.16],
    ],
    glass = bays.map(([a, b, v]) => rect(a, v, b, low)),
    lightsAbove = bays.map(([a, b]) => rect(a, high, b, end - 0.05)),
    look = (w: number): WindowLook => ({
      w,
      h: end - 0.05 - high,
      sill: 0,
      sashes: 1,
      transom: 0,
      bars: [1, 1],
      frame: '#35332f',
      fw: 0.01,
      deep: 0.1,
      arch: 0,
      room: 'office',
    })
  out.hit.face(flat(rect(0, -DEEP, wide, top), g))
  for (const q of [rect(0, -DEEP, from + 0.01, top), rect(to - 0.01, -DEEP, wide, top), rect(from, end - 0.01, to, top)])
    m.face(flat(q, g), o.wall)
  g.block(m, from, low, to, high, 0, 0.09, band)
  if (!fine) {
    m.face(flat(rect(from, -DEEP, to, end), g, 0.01), metal)
    for (const q of [...glass, ...lightsAbove]) out.panes.add(g, ...q[0], ...q[2], 0.03, look(q[1][0] - q[0][0]), 0.4)
    return
  }
  const [s0, s1] = [0.03, -0.05]
  m.face(
    flat(rect(from, -DEEP, to, end), g, s0),
    metal,
    [...glass, ...lightsAbove].map(q => flat(q, g, s0)),
  )
  throat(m, g, rect(from, -DEEP, to, end).reverse(), s0, 0, metal)
  // the foot of the glass is a dark stone
  for (const [a, b] of [bays[0], bays[2]]) g.panel(m, a - 0.06, -DEEP, b + 0.05, 0.12, s0 + 0.006, { mat: 'plaster', tint: '#34312e' })
  for (const q of [...glass, ...lightsAbove]) throat(m, g, q, s0, s1 - 0.02, metal)
  for (const q of glass) out.clear.face(flat(q, g, s1), 'plain')
  for (const [i, q] of lightsAbove.entries()) out.panes.add(g, ...q[0], ...q[2], s1, look(q[1][0] - q[0][0]), 0.25 + i * 0.2)
  // both leaves of the door
  const c = (door[0] + door[1]) / 2
  for (const [u0, v0, u1, v1] of [
    [c - 0.05, 0.03, c + 0.05, 2.3],
    [door[0], 2.3, door[1], 2.36],
    [door[0], 0.03, c - 0.05, 0.13],
    [c + 0.05, 0.03, door[1], 0.13],
  ] as const)
    g.block(m, u0, v0, u1, v1, s1 - 0.01, s1 + 0.04, metal)
  for (const s of [-1, 1]) {
    const l = Array.from({ length: 11 }, (_, i): V3 =>
      g.at(c + s * (0.15 + 0.1 * Math.cos((i / 10) * Math.PI * 2)), 1.08 + 0.13 * Math.sin((i / 10) * Math.PI * 2), 0.03),
    )
    tube(m, l, 0.013, 4, { mat: 'metal', tint: '#c4c0b6' })
  }
  // the room; its floor lies a hand's breadth above the pavement, which slopes
  const room = new Part(),
    q = room.m,
    r = random('uhren'),
    [X, Y, Z]: V2[] = [
      [from - 0.06, to + 0.02],
      [at + 0.08, at + 3],
      [0.1, 3.1],
    ],
    wall = new Face([0, Y[1], 0], [0, -1, 0]),
    w = CLOCKS.wall(),
    walnut: Paint = { mat: 'paint', tint: '#5b3b2a' },
    PALE: Paint = { mat: 'paint', tint: '#cfc8b8' }
  chamber(q, X, Y, Z, '#4f565f', '#6d5a45')
  blocks(room, bays[0][0], bays[0][1], at + 0.5, Z[0], 6, r, CLOCKS.table())
  box(q, [bays[2][0] + 0.25, at + 0.5, Z[0]], 0.36, 0.36, 0.95, 0, PALE)
  // counter with a glass top and small things in it
  box(q, [2.1, at + 2.0, Z[0]], 2.2, 0.55, 0.9, 0, walnut)
  box(q, [2.1, at + 2.0, Z[0] + 0.9], 2.26, 0.6, 0.03, 0, PALE)
  for (let i = 0; i < 6; i++)
    box(q, [1.2 + i * 0.36, at + 1.92, Z[0] + 0.93], 0.13, 0.13, r.range(0.03, 0.1), r.range(-0.3, 0.3), {
      mat: 'paint',
      tint: r.pick(['#7a2f33', '#2f4a5e', '#c9a45c', '#e4dfd2']),
    })
  // two clocks as tall as a man
  for (const x of [0.75, 4.75]) {
    box(q, [x, Y[1] - 0.16, Z[0]], 0.42, 0.3, 0.42, 0, walnut)
    box(q, [x, Y[1] - 0.15, Z[0] + 0.42], 0.3, 0.24, 1.05, 0, walnut)
    box(q, [x, Y[1] - 0.16, Z[0] + 1.47], 0.44, 0.3, 0.46, 0, walnut, true)
    box(q, [x, Y[1] - 0.16, Z[0] + 1.93], 0.3, 0.22, 0.09, 0, walnut)
  }
  for (const x of [1, 2.6, 4.25, 5.35]) for (const y of [0.55, 1.75]) lampAt(q, x, at + y, Z[1])
  shine(room)
  for (const x of [0.75, 4.75]) room.put(w[0], [x, Y[1] - 0.32, Z[0] + 1.7])
  room.put(CLOCKS.large(), wall.at(2.35, 2.35, 0.01))
  for (const [i, u, v] of [
    [1, 1.35, 2.2],
    [2, 1.55, 1.62],
    [3, 1.75, 2.62],
    [0, 3.05, 2.55],
    [1, 3.35, 1.95],
    [3, 2.95, 1.68],
    [2, 3.85, 2.4],
  ] as const)
    room.put(w[i], wall.at(u, v, 0.01))
  room.put(CLOCKS.table()[0], [bays[2][0] + 0.25, at + 0.46, Z[0] + 1.08])
  out.put(room, [0, 0, 0])
  skins(m, X, Y, Z[1])
}
