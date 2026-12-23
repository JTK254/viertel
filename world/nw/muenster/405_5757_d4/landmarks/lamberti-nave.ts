// The church behind the tower: a late Gothic hall of three equally high aisles (1375–1525) with a choir of many sides, the
// eight-sided choir chapel on the south, two low vestries, and the buttresses, parapets and portals round it all.
import { wall as plainWall, type Opening } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import { unit, type Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { box, Face, sweep, tube } from '../../../../../kit/shapes.ts'
import {
  arc,
  BASE,
  CARVED,
  churchStone,
  circle,
  cone,
  coursed,
  crocket,
  DARK,
  finial,
  foil,
  gargoyle,
  GLASS,
  grow,
  HIP,
  hood,
  jamb,
  LEAD,
  leafRow,
  lightHead,
  loft,
  outer,
  outline,
  parapet,
  petal,
  pinnacle,
  rect,
  rib,
  ringOf,
  stones,
  TILE,
  toned,
  traceryWindow,
  TRIM,
  WALL,
  type Arch,
  type TraceryWindow,
} from './lamberti-gothic.ts'
import { doorLeaf } from './lamberti-tower.ts'

const FLOOR = 1.25, // the same floor inside; outside the ground falls from the choir to the tower
  EAVES = 20.4, // foot of the cornice
  RAIL = 21.2, // foot of the parapet
  RIDGE = 38.36

// Corners as surveyed, counter-clockwise, in the frame of the tower's axis
const SW: V2 = [-5.62, -12.93],
  SE: V2 = [34.5, -12.93],
  NE: V2 = [34.9, 14.25],
  N1: V2 = [-3.45, 14.64],
  N2: V2 = [-5.74, 11.35],
  CHOIR: V2[] = [
    [44.85, -5.9],
    [47.0, -4.25],
    [48.65, -0.97],
    [48.5, 2.6],
    [46.55, 5.65],
    [44.35, 7.0],
  ],
  CHAPEL: V2[] = [
    [34.45, -12.93],
    [36.55, -15.68],
    [40.73, -15.3],
    [43.45, -12.36],
    [43.42, -8.2],
    [43.3, -5.95],
  ]

const win = (w: number, h: number, lights: number, o: Partial<TraceryWindow> = {}): TraceryWindow => ({ w, h, lights, hood: 0.95, ...o })
const at = (o: TraceryWindow, u: number, v: number, fine: boolean): Opening => ({
  u,
  v,
  part: traceryWindow(o, fine),
  ring: ringOf(outer(o)),
})

/** A wall of the church with its openings, and its patchwork of old and new stones. */
function wall(out: Part, a: V2, b: V2, z0: number, z1: number, p: Paint, list: Opening[], fine: boolean, age = 0): Face {
  const f = plainWall(out, a, b, z0, z1, p, list, fine)
  if (fine)
    stones(
      out.m,
      f,
      [0, Math.max(z0, 0), Math.hypot(b[0] - a[0], b[1] - a[1]), z1],
      `${a} ${b}`,
      churchStone(z1, age),
      list.map(h => h.ring(f, h.u, h.v).map(q => f.uv(q))),
    )
  return f
}

// ---- portals ---------------------------------------------------------------------------------------------------------------
export type Portal = {
  /** Width of the whole arch and of the door in it. */ w: number
  door: number
  doorH: number
  /** Height of the point of the arch above the floor. */ h: number
  up: number
  /** What fills the arch over the door. */ fill: 'vine' | 'plain'
}
const archOf = (o: Portal): Arch => {
  const r = o.w * 0.88
  return { w: o.w, sill: 0, spring: o.h - Math.sqrt(r * r - (r - o.w / 2) ** 2), r }
}
function portal(o: Portal, fine: boolean): Opening {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    a = archOf(o),
    s = (o.w - o.door) / 2 - 0.12,
    D = -0.95
  if (!fine) {
    m.face(
      [...outline(a, 0.1, 2)].reverse().map(q => f.at(q[0], q[1], 0.05)),
      TRIM,
    )
    f.panel(m, -o.door / 2, 0, o.door / 2, o.doorH, 0.07, { mat: 'wood', tint: '#4a2c20' })
    return { u: 0, v: 0, part: p, ring: ringOf(a) }
  }
  jamb(
    m,
    f,
    0,
    0,
    a,
    [
      [0, 0],
      [0, 0.07],
      [s * 0.14, 0.07],
      [s * 0.2, D * 0.12],
      [s * 0.36, D * 0.14],
      [s * 0.42, D * 0.36],
      [s * 0.56, D * 0.34],
      [s * 0.62, D * 0.6],
      [s * 0.8, D * 0.58],
      [s * 0.86, D * 0.86],
      [s, D * 0.88],
      [s, D],
    ],
    TRIM,
  )
  const k = new Face([0, -D, 0], [0, -1, 0]),
    cw = o.w / 2 - s,
    top = o.h - s * 0.9
  // everything above the lintel
  m.face(
    [...outline(a, s - 0.03, 6)]
      .reverse()
      .map((q): V2 => [q[0], Math.max(o.doorH, q[1])])
      .map(q => k.at(q[0], q[1], 0)),
    { mat: 'stone', tint: '#8c7a58' },
  )
  k.block(m, -cw, o.doorH - 0.02, cw, o.doorH + 0.24, 0, 0.16, TRIM)
  leafRow(m, k, -cw + 0.05, cw - 0.05, o.doorH + 0.16, 0.14, 0.1, CARVED)
  doorLeaf(m, new Face(k.at(0, 0, -0.06), k.n), o.door + 0.24, o.doorH)
  const v0 = o.doorH + 0.34,
    H = top - v0,
    P: Paint = { mat: 'stone', tint: '#a18d66' }
  if (o.fill === 'vine') {
    // a carved vine climbs up the field, without the figures of the old relief
    const rows = Math.max(2, Math.round(H / 0.68)),
      half = (v: number) => {
        const t = Math.max(0, v - (a.spring + 0.2))
        return Math.max(0.12, cw - 0.12 - (t * t) / (2.2 * cw))
      }
    rib(
      m,
      k,
      [
        [0, v0],
        [0, top - 0.2],
      ],
      0.12,
      0.13,
      0.14,
      { p: P },
    )
    for (let i = 0; i < rows; i++) {
      const v = v0 + 0.36 + (i / rows) * (H - 0.45),
        w = half(v + 0.2),
        R = Math.min(w * 0.46, 0.3)
      for (const z of [1, -1]) {
        // the shoot leaves the stem, runs round once and ends in a flower; leaves sprout all along it
        const c: V2 = [z * (w - R * 1.05), v + 0.02],
          turn = (k: number, r: number): V2 => {
            const a = -2.4 + k * 5.6
            return [c[0] + z * Math.cos(a) * r, c[1] + Math.sin(a) * r]
          },
          shoot: V2[] = [[0, v - 0.34], ...Array.from({ length: 9 }, (_, q) => turn(q / 8, R * (1 - 0.35 * (q / 8))))]
        rib(m, k, shoot, 0.085, 0.13, 0.14, { thin: true })
        for (let q = 0; q < 7; q++) {
          const a = turn(q / 7 + 0.05, R),
            o: V2 = [(a[0] - c[0]) / R, (a[1] - c[1]) / R]
          crocket(m, k.at(a[0], a[1], 0.05), unit([o[0], 0, o[1]]), k.n, 0.2)
        }
        for (const q of [0.4, 2.0, 3.6, 5.2]) crocket(m, k.at(c[0], c[1], 0.06), unit([Math.cos(q), 0, Math.sin(q)]), k.n, 0.16)
      }
      crocket(m, k.at(0, v + 0.22, 0.08), [0, 0, 1], k.n, 0.24)
    }
  } else {
    // blind tracery round an empty console
    for (const z of [1, -1])
      for (const q of [20, 60])
        rib(m, k, petal(0, v0 + H * 0.28, Math.min(cw, H * 0.6), 90 - z * q, 0.24), 0.11, 0.12, 0.13, { thin: true, p: P })
    cone(m, 0, -D - 0.16, v0 + 0.05, 0.05, v0 + 0.32, 0.16, P, 6)
    cone(m, 0, -D - 0.16, v0 + 0.32, 0.17, v0 + 0.38, 0.17, P, 6)
  }
  hood(p, f, 0, 0, a, { up: o.up, from: 0.4, e: 0.18, s: 0.36, fin: 1.25 }, fine)
  return { u: 0, v: 0, part: p, ring: ringOf(a) }
}

// ---- buttresses ------------------------------------------------------------------------------------------------------------
/** [from, to, half the width, how far it stands out] */
type Stage = [number, number, number, number]
const SOUTH: Stage[] = [
    [-0.8, 1.7, 0.98, 2.1],
    [1.95, 4.5, 0.81, 1.88],
    [5.0, 9.4, 0.62, 1.55],
    [9.9, 13.2, 0.57, 1.2],
    [13.7, 16.6, 0.47, 0.85],
    [17.0, 21.2, 0.34, 0.46],
  ],
  NORTH: Stage[] = [
    [-0.8, 1.5, 0.98, 2.1],
    [1.75, 3.9, 0.84, 1.88],
    [4.4, 9.0, 0.66, 1.5],
    [9.6, 13.4, 0.58, 1.12],
    [14.0, 21.2, 0.34, 0.44],
  ],
  ROUND: Stage[] = [
    [-0.8, 1.7, 0.95, 2.05],
    [1.95, 4.6, 0.8, 1.9],
    [5.1, 11.4, 0.72, 1.7],
    [12.0, 16.4, 0.64, 1.35],
    [17.0, 21.2, 0.46, 0.8],
  ]
/** Rain runs down the buttresses first: above the broad foot they are greyer than the walls. */
const PIER: Paint = { mat: 'dressed', tint: '#a89a7f' }
/** A buttress on a wall at y = 0, looking to −y. `less` shortens every step, `top` is the foot of the parapet. */
function buttress(
  list: Stage[],
  o: { less?: number; top?: number; niche?: boolean; water?: boolean; rail?: boolean },
  fine: boolean,
): Part {
  const p = new Part(),
    m = p.m,
    less = o.less ?? 0,
    top = o.top ?? RAIL,
    S = list.filter(s => s[0] < top - 1).map(([a, b, w, d]): Stage => [a, b, w, Math.max(0.3, d - less)])
  S[S.length - 1] = [S[S.length - 1][0], top, S[S.length - 1][2], S[S.length - 1][3]]
  const R = (s: Stage, e = 0) => rect(-s[2] - e, -s[3] - e, s[2] + e, 0.3)
  if (!fine) {
    const near = [S[1], S[2], S[S.length - 1]]
    near.forEach((s, i) => {
      const z0 = i ? near[i - 1][1] : -0.8,
        z1 = i === 2 ? top : s[1]
      loft(m, R(s), z0, R(s), z1, i ? WALL : BASE)
      m.face([
        [-s[2], -s[3], z1],
        [s[2], -s[3], z1],
        [s[2], 0, z1 + 0.6],
        [-s[2], 0, z1 + 0.6],
      ])
    })
    p.put(pinnacle({ w: 0.6, h: 4.3, post: 1.3, p: CARVED }, false), [0, -0.3, top])
    return p
  }
  S.forEach((s, i) => {
    const q: Paint = i === 0 ? BASE : i >= 4 ? toned(TRIM, 0.8) : i > 1 ? PIER : WALL,
      n = S[i + 1]
    // the narrow upper steps are carved all over and dark, the broad ones below are plain blocks
    coursed(
      m,
      R(s),
      s[0],
      R(s),
      s[1],
      q,
      `buttress ${i} ${less}`,
      q === WALL ? churchStone(12, 0.06) : q === PIER ? churchStone(99, 0.17) : undefined,
    )
    if (!n) return
    if (i) {
      loft(m, R(s), s[1] - 0.14, R(s, 0.09), s[1], CARVED)
      loft(m, R(s, 0.09), s[1], R(s, 0.09), s[1] + 0.09, CARVED)
    }
    loft(m, R(s, i ? 0.09 : 0), s[1] + (i ? 0.09 : 0), R(n), n[0], i ? CARVED : BASE)
    if (i >= 1 && i <= 3) {
      // sunk panel with a pointed head on the front of every step
      const F = new Face([0, -n[3], 0], [0, -1, 0]),
        w = n[2] * 1.35
      if (i !== 1 || !o.niche)
        rib(m, F, outline({ w, sill: n[0] + 0.25, spring: n[1] - w * 0.9, r: w * 0.85 }, 0, 3), 0.07, 0.04, 0.05, { thin: true, p: TRIM })
    }
  })
  if (o.niche) {
    // console and canopy of a saint who is left out
    const s = S[2],
      y = -s[3] - 0.24
    cone(m, 0, y + 0.06, 5.35, 0.08, 5.75, 0.27, CARVED, 6)
    cone(m, 0, y + 0.06, 5.75, 0.3, 5.88, 0.3, CARVED, 6)
    m.face(
      circle(0, y + 0.06, 0.33, 6)
        .reverse()
        .map((q): V3 => [q[0], q[1], 5.88]),
    )
    // the empty place between them: a shallow niche, dark with age
    const N = new Face([0, -s[3], 0], [0, -1, 0]),
      niche: Arch = { w: 0.62, sill: 5.88, spring: 7.45, r: 0.62 }
    m.face(
      [...outline(niche, 0, 4)].reverse().map(q => N.at(q[0], q[1], 0.028)),
      { mat: 'stone', tint: '#6f6656' },
    )
    rib(m, N, outline(niche, 0, 4), 0.09, 0.09, 0.09, { thin: true, p: TRIM })
    cone(m, 0, y + 0.12, 7.6, 0.03, 8.12, 0.26, CARVED)
    p.put(pinnacle({ w: 0.52, h: 2.9, post: 0.45, p: TRIM, q: CARVED }, true), [0, y + 0.12, 8.1])
  }
  // pinnacles that lean on the steps
  const lean = S.length > 5 ? [3, 4, 5] : [S.length - 1]
  for (const i of lean) {
    const s = S[i],
      b = S[i - 1],
      z = b[1] + 0.2,
      h = Math.min(top - 0.5, z + (S.length > 5 ? 4.1 : 4.6)) - z
    p.put(pinnacle({ w: 0.4, h, post: h * 0.36, p: CARVED }, true), [0, -(s[3] + b[3]) / 2, z])
  }
  if (o.rail !== false) {
    p.put(pinnacle({ w: 0.52, h: 4.3, post: 1.5, p: CARVED }, true), [0, -0.26, top])
    if (o.water !== false) gargoyle(m, [0, -0.3, top - 0.12], [0, -1], 1.35, CARVED)
  }
  return p
}

// ---- walls -----------------------------------------------------------------------------------------------------------------
/** The projecting foot of the wall along a line: dark blocks, a moulding, and the sloping sill under the windows. */
function foot(m: Mesh, ...line: V2[]) {
  sweep(
    m,
    line,
    [
      [0, -0.8],
      [0.34, -0.8],
      [0.34, 1.62],
      [0.26, 1.9],
      [0.3, 1.94],
      [0.3, 2.06],
      [0, 2.25],
    ],
    0,
    BASE,
  )
  sweep(
    m,
    line,
    [
      [0, 2.1],
      [0.18, 2.1],
      [0.18, 3.15],
      [0.27, 3.22],
      [0.27, 3.34],
      [0, 3.72],
    ],
    0,
    WALL,
  )
}
/** Cornice with carved leaves, and the parapet above it. */
function eaves(out: Part, a: V2, b: V2, z: number, fine: boolean, skip?: number[]) {
  const m = out.m
  sweep(
    m,
    [a, b],
    fine
      ? [
          [0, 0],
          [0.07, 0.04],
          [0.07, 0.42],
          [0.27, 0.6],
          [0.33, 0.62],
          [0.33, 0.78],
          [-0.4, 0.84],
        ]
      : [
          [0, 0.3],
          [0.3, 0.6],
          [0.3, 0.8],
          [-0.4, 0.84],
        ],
    z,
    CARVED,
    false,
    false,
  )
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    f = new Face([a[0], a[1], 0], [t[1], -t[0], 0])
  if (fine) leafRow(m, f, 0.1, L - 0.1, z + 0.27, 0.07, 0.15, CARVED)
  // the parapet runs from pinnacle to pinnacle
  const cuts = [0, ...(skip ?? []), L]
  for (let i = 0; i + 1 < cuts.length; i++) {
    const u0 = cuts[i] + (i ? 0.26 : 0.1),
      u1 = cuts[i + 1] - (i + 2 < cuts.length ? 0.26 : 0.1),
      p = (u: number): V2 => [a[0] + t[0] * u + t[1] * 0.12, a[1] + t[1] * u - t[0] * 0.12]
    parapet(out, p(u0), p(u1), z + 0.8, { h: 1.1 }, fine)
  }
}
/** Thin blind shafts and a hanging cusped border under the cornice of a bay. */
function border(m: Mesh, f: Face, u: number, w: number, z: number) {
  for (const s of [-1, 1])
    rib(
      m,
      f,
      [
        [u + (s * w) / 2, z],
        [u + (s * w) / 2, z - 2.6],
      ],
      0.11,
      0.07,
      0.07,
      { thin: true, p: TRIM },
    )
  const n = Math.round(w / 0.42)
  for (let i = 0; i < n; i++) {
    const x = u - w / 2 + ((i + 0.5) / n) * w
    rib(
      m,
      f,
      [
        [x - w / n / 2, z - 0.42],
        [x - w / n / 4, z - 0.16],
        [x, z - 0.08],
        [x + w / n / 4, z - 0.16],
        [x + w / n / 2, z - 0.42],
      ],
      0.07,
      0.05,
      0.05,
      { thin: true },
    )
  }
}
const pipe = (m: Mesh, x: number, y: number, z1: number) =>
  tube(
    m,
    [
      [x, y, z1],
      [x, y, 0.4],
    ],
    0.065,
    6,
    { mat: 'paint', tint: '#2f3230' },
  )
/** The part of a face on one side of a wall: x (axis 0) or y (axis 1) greater (keep 1) or less (keep −1) than `at`. */
function cut(q: readonly V3[], axis: 0 | 1, at: number, keep: 1 | -1): V3[] {
  const out: V3[] = []
  q.forEach((a, i) => {
    const b = q[(i + 1) % q.length],
      da = (a[axis] - at) * keep,
      db = (b[axis] - at) * keep
    if (da >= 0) out.push(a)
    if (da * db < 0) {
      const t = da / (da - db)
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t])
    }
  })
  return out
}
const turnTo = (dx: number, dy: number) => Math.atan2(dx, -dy)

export function nave(out: Part, fine: boolean) {
  const m = out.m,
    top = EAVES + 0.1,
    south = buttress(SOUTH, { niche: true }, fine),
    north = buttress(NORTH, { niche: true }, fine),
    round = buttress(ROUND, {}, fine)
  // ---- south side towards the market
  const big = win(3.05, 12.7, 4),
    upper = win(3.0, 6.65, 4, { sill: 0.5 }),
    pair = win(1.25, 4.45, 2, { hood: 0.7, fin: 0.95, splay: 0.3, k: 0.95, head: 'foils' }),
    jesse: Portal = { w: 3.3, door: 1.9, doorH: 3.2, h: 9.6, up: 1.6, fill: 'vine' },
    bride: Portal = { w: 3.2, door: 1.9, doorH: 2.85, h: 5.7, up: 1.7, fill: 'plain' },
    X0 = SW[0],
    list: Opening[] = [
      at(upper, -1.7 - X0, 11.55, fine),
      at(pair, -3.05 - X0, 3.9, fine),
      at(pair, -0.45 - X0, 3.9, fine),
      at(win(3.0, 5.6, 4), 8.3 - X0, 12.8, fine),
      at(win(1.05, 4.75, 2, { hood: 0.8, fin: 1, splay: 0.28, k: 1, head: 'foils' }), 5.72 - X0, 5.1, fine),
      at(win(1.05, 4.75, 2, { hood: 0.8, fin: 1, splay: 0.28, k: 1, head: 'foils' }), 10.88 - X0, 5.1, fine),
      { ...portal(jesse, fine), u: 8.3 - X0, v: FLOOR },
      at(big, 16.6 - X0, 5.65, fine),
      at(win(3.05, 9.1, 4), 23.8 - X0, 9.25, fine),
      { ...portal(bride, fine), u: 23.8 - X0, v: FLOOR },
      at(win(2.85, 8.8, 4), 30.8 - X0, 9.55, fine),
    ],
    s = wall(out, SW, SE, -0.8, top, WALL, list, fine),
    B = [4.11, 12.5, 20.56, 27.0]
  for (const x of B) out.put(south, [x, -12.93, 0])
  eaves(
    out,
    SW,
    SE,
    EAVES,
    fine,
    B.map(x => x - X0),
  )
  if (fine) {
    const cut = [X0 + 0.5, 3.3, 4.9, 6.55, 10.05, 11.7, 13.3, 19.75, 21.35, 22.1, 25.5, 26.2]
    for (let i = 0; i < cut.length; i += 2) foot(m, [cut[i], SW[1]], [cut[i + 1], SW[1]])
    for (const [x, w] of [
      [-1.7, 4.6],
      [8.3, 4.6],
      [16.6, 4.7],
      [23.8, 4.4],
      [30.8, 4.4],
    ])
      border(m, s, x - X0, w, EAVES)
    // ledge between the two storeys of the first bay
    const e = (u0: number, u1: number, z: number, f: Face) => {
      f.block(m, u0, z - 0.12, u1, z, 0, 0.3, TRIM)
      m.face([f.at(u0, z, 0.3), f.at(u1, z, 0.3), f.at(u1, z + 0.4, 0), f.at(u0, z + 0.4, 0)])
      const n = Math.round((u1 - u0) / 0.8),
        w = (u1 - u0 - 0.16) / n
      for (let i = 0; i <= n; i++) {
        const u = u0 + 0.08 + i * w
        rib(
          m,
          f,
          [
            [u, z - 0.1],
            [u, z - 1.5],
          ],
          0.09,
          0.09,
          0.09,
          { thin: true },
        )
        crocket(m, f.at(u, z - 1.5, 0), f.n, f.b, 0.2)
        if (i === n) continue
        // two round arches with a drop between them hang from the ledge
        for (const k of [0.25, 0.75]) rib(m, f, [...arc(u + k * w, z - 0.42, w * 0.25, 180, 0, 5)], 0.06, 0.06, 0.06, { thin: true })
        crocket(m, f.at(u + w / 2, z - 0.46, 0), f.n, f.b, 0.13)
      }
    }
    e(-4.5 - X0, 1.15 - X0, 10.75, s)
    jesseScreen(out, s, 8.3 - X0)
    screen(out, s, 23.8 - X0, 3.5, 8.05, 10.2)
    pipe(m, 21.52, -13.1, 20.4)
    pipe(m, 3.28, -13.1, 20.4)
    pipe(m, 28.05, -13.1, 20.4)
    const w = new Face([X0, -5.7, 0], [-1, 0, 0])
    e(1.75, 5.3, 10.75, w)
  }
  // ---- west ends of the aisles
  const wS = wall(
      out,
      [X0, -5.7],
      SW,
      -0.8,
      top,
      WALL,
      [
        at(win(2.35, 6.65, 3, { sill: 0.5 }), 4.15, 11.55, fine),
        at(win(1.3, 4.6, 2, { hood: 0.8, fin: 1, k: 1, splay: 0.35, head: 'foils' }), 4.15, 3.95, fine),
      ],
      fine,
    ),
    wN = wall(
      out,
      N2,
      [N2[0], 5.7],
      -0.8,
      top,
      WALL,
      [
        at(win(1.75, 6.65, 3, { sill: 0.5 }), 1.95, 11.55, fine),
        at(win(1.0, 4.6, 2, { hood: 0.8, fin: 1, k: 1, splay: 0.3, head: 'simple' }), 1.95, 3.95, fine),
      ],
      fine,
    )
  eaves(out, [X0, -7.2], SW, EAVES, fine)
  eaves(out, N2, [N2[0], 7.3], EAVES, fine)
  if (fine) {
    foot(m, [X0, -7.4], [X0, -12.5])
    foot(m, [N2[0], 11], [N2[0], 7.7])
    border(m, wS, 4.15, 3.4, EAVES)
    border(m, wN, 1.95, 2.6, EAVES)
  }
  out.put(buttress(SOUTH, { less: 0.35, niche: true }, fine), [-5.35, -12.67, 0], turnTo(-0.75, -0.66))
  // ---- north-west corner, cut off at an angle, with a stout pier in front
  wall(out, N1, N2, -0.8, top, WALL, [], fine)
  {
    const dx = N2[0] - N1[0],
      dy = N2[1] - N1[1],
      L = Math.hypot(dx, dy),
      n: V2 = [dy / L, -dx / L],
      q = (u: number, d: number): V2 => [N1[0] + (dx / L) * u + n[0] * d, N1[1] + (dy / L) * u + n[1] * d],
      R = (d: number, e: number): V2[] => [q(-e, d), q(L + e, d), q(L + e, -0.6), q(-e, -0.6)]
    loft(m, R(0.75, 0.25), -0.8, R(0.75, 0.25), 1.6, BASE)
    loft(m, R(0.75, 0.25), 1.6, R(0.55, 0.12), 1.9, BASE)
    const pier = (r: V2[], z0: number, z1: number) =>
      fine ? coursed(m, r, z0, r, z1, WALL, `corner ${z0}`, churchStone(z1 + 1)) : loft(m, r, z0, r, z1, WALL)
    pier(R(0.55, 0.12), 1.9, 3.7)
    loft(m, R(0.62, 0.18), 3.7, R(0.4, 0.05), 4.2, CARVED)
    pier(R(0.4, 0.05), 4.2, 13.2)
    loft(m, R(0.5, 0.12), 13.2, R(0.05, -0.05), 13.9, CARVED)
    for (const [u, tx, ty] of [
      [0.05, 0, 1],
      [L - 0.05, -1, 0.1],
    ]) {
      const c = q(u, 0.05)
      if (fine)
        for (const [z, h, w] of [
          [4.2, 4.6, 0.5],
          [9.0, 4.6, 0.5],
          [13.8, 5.6, 0.46],
        ])
          out.put(pinnacle({ w, h, post: h * 0.55, p: TRIM, q: CARVED }, true), [c[0] + tx * 0.16, c[1] + ty * 0.16, z])
      out.put(pinnacle({ w: 0.52, h: 4.3, post: 1.5, p: CARVED }, fine), [c[0], c[1], RAIL])
    }
    eaves(out, N1, N2, EAVES, fine)
  }
  // ---- north side
  const U = (x: number) => Math.hypot(NE[0] - x, 0.01 * (NE[0] - x)),
    marien: Portal = { w: 3.3, door: 2.1, doorH: 3.0, h: 6.3, up: 1.7, fill: 'plain' },
    five = win(3.05, 12.7, 5),
    nl: Opening[] = [
      at(five, U(29.95), 5.65, fine),
      at(five, U(23.2), 5.65, fine),
      at(win(2.9, 12.7, 4), U(16.0), 5.65, fine),
      at(win(2.9, 8.9, 4), U(7.5), 9.45, fine),
      { ...portal(marien, fine), u: U(7.5), v: FLOOR },
      at(win(2.4, 6.65, 4, { sill: 0.5 }), U(-0.75), 11.55, fine),
      at(win(1.2, 4.6, 2, { hood: 0.8, fin: 1, k: 1, splay: 0.35, head: 'foils' }), U(-0.75), 3.95, fine),
    ],
    nf = wall(out, NE, N1, -0.8, top, WALL, nl, fine),
    yN = (x: number) => 14.25 + (NE[0] - x) * 0.01017,
    BN = [26.52, 19.91, 12.17, 2.82]
  for (const x of BN) out.put(north, [x, yN(x), 0], turnTo(0.01, 1))
  eaves(out, NE, N1, EAVES, fine, BN.map(U))
  if (fine) {
    const cut = [34.3, 27.4, 25.65, 20.8, 19, 13.1, 11.25, 9.3, 5.7, 3.75, 1.9, -3]
    for (let i = 0; i < cut.length; i += 2) foot(m, [cut[i], yN(cut[i])], [cut[i + 1], yN(cut[i + 1])])
    for (const x of [29.95, 23.2, 16, 7.5]) border(m, nf, U(x), 4.5, EAVES)
    border(m, nf, U(-0.75), 3.4, EAVES)
    screen(out, nf, U(7.5), 3.6, 8.5, 10.9)
    for (const x of [18.85, 11.1, 1.8]) pipe(m, x, yN(x) + 0.16, 20.4)
  }
  out.put(buttress(NORTH, { less: 0.3 }, fine), [34.6, 14.0, 0], turnTo(-0.2, 1))
  // east end of the northern aisle, above the low vestry
  wall(out, [34.68, 6.9], NE, -0.8, top, WALL, [at(win(2.6, 6.6, 4), 3.7, 11.6, fine)], fine)
  eaves(out, [34.68, 7.3], NE, EAVES, fine)
  // east end of the southern aisle, above the roof of the chapel
  wall(out, SE, [34.6, -5.93], 18, top, WALL, [], fine)
  eaves(out, SE, [34.6, -6.1], EAVES, fine)
  out.put(pinnacle({ w: 0.56, h: 4.3, post: 1.5, p: CARVED }, fine), [34.2, -12.68, RAIL])
  // ---- choir
  const ring: V2[] = [[34.6, -5.93], ...CHOIR, [34.7, 6.87]],
    slim = win(1.72, 14.5, 3, { splay: 0.24, hood: 0.5, fin: 0.7 }),
    thin = win(0.95, 14.5, 2, { splay: 0.22, hood: 0.4, fin: 0.7, head: 'simple' }),
    wide = win(2.3, 9.6, 3, { splay: 0.35 })
  for (let i = 0; i + 1 < ring.length; i++) {
    const [a, b] = [ring[i], ring[i + 1]],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      w =
        i === 0
          ? []
          : i === 1 || i === 5
            ? [at(thin, L / 2, 5.3, fine)]
            : i === 6
              ? [at(wide, L * 0.27, 10.2, fine), at(wide, L * 0.73, 10.2, fine)]
              : [at(slim, L / 2, 5.3, fine)]
    const f = wall(out, a, b, -0.8, top, WALL, w, fine, 0.14)
    eaves(out, i ? a : [34.75, -5.93], i === 6 ? [35, 6.87] : b, EAVES, fine)
    if (fine && i > 0 && i < 6) foot(m, a, b)
    if (fine && i > 1 && i < 5)
      rib(
        m,
        f,
        [
          [0.9, 4.95],
          [L - 0.9, 4.95],
        ],
        0.2,
        0.12,
        0.12,
        { p: TRIM },
      )
  }
  for (const [x, y, dx, dy] of [
    [47.0, -4.25, 0.77, -0.64],
    [48.65, -0.97, 0.98, -0.2],
    [48.5, 2.6, 0.956, 0.29],
    [46.55, 5.65, 0.7, 0.715],
    [44.4, 6.95, 0.28, 0.96],
    [44.85, -5.9, 0.34, -0.94],
  ])
    out.put(round, [x - dx * 0.12, y - dy * 0.12, 0], turnTo(dx, dy))
  out.put(buttress(ROUND, { less: 0.7 }, fine), [39.4, 6.9, 0], turnTo(0.01, 1))
  // ---- choir chapel on the south
  const cz = 18.35,
    south4 = win(2.75, 6.6, 4, { fin: 1 }),
    small: Portal = { w: 2.9, door: 1.35, doorH: 2.75, h: 5.1, up: 0.9, fill: 'plain' },
    cb = buttress(ROUND, { top: cz + 0.8, less: 0.55, niche: true }, fine)
  for (let i = 0; i + 1 < CHAPEL.length; i++) {
    const [a, b] = [CHAPEL[i], CHAPEL[i + 1]],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      w: Opening[] =
        i === 0
          ? [at(win(1.35, 6.2, 2, { splay: 0.3, k: 1, head: 'foils', fin: 0.9 }), L / 2 + 0.1, 9.9, fine)]
          : i === 1
            ? [at(south4, L / 2, 9.9, fine), { ...portal(small, fine), u: L / 2, v: FLOOR + 0.35 }]
            : i < 4
              ? [at(win(2.2, 10.4, 3), L / 2, 6.1, fine)]
              : []
    const f = wall(out, a, b, -0.8, cz + 0.1, WALL, w, fine, 0.08)
    eaves(out, a, b, cz, fine)
    if (!fine) continue
    if (i === 1) {
      foot(m, a, [a[0] + 0.7, a[1] + 0.06])
      foot(m, [b[0] - 0.7, b[1] - 0.06], b)
      // straight rail over the little portal
      f.block(m, 0.62, 8.35, L - 0.62, 8.6, 0, 0.42, CARVED)
      leafRow(m, f, 0.62, L - 0.62, 8.25, 0.1, 0.14, CARVED)
      for (let k = 0; k < 6; k++)
        rib(
          m,
          f,
          outline({ w: 0.42, sill: 6.7, spring: 7.75, r: 0.36 }, 0, 3).map(q => [q[0] + L / 2 + (k - 2.5) * 0.46, q[1]] as V2),
          0.07,
          0.09,
          0.09,
          { thin: true },
        )
      for (const z of [-1, 1])
        out.put(pinnacle({ w: 0.34, h: 4.6, post: 3.0, p: TRIM, q: CARVED }, true), f.at(L / 2 + z * 1.62, 4.2, 0.12))
      const c = f.at(L / 2, 0, 0)
      for (let k = 0; k < 3; k++)
        box(m, [c[0] + 0.05 * k, c[1] - 0.9 + k * 0.18, 0.6], 3.6 - k * 0.3, 2.1 - k * 0.36, 0.67 + k * 0.16, 0.09, BASE)
    } else foot(m, a, b)
  }
  for (const [i, dx, dy, less] of [
    [1, -0.35, -0.94, 0],
    [2, 0.42, -0.9, 0],
    [3, 0.93, -0.36, 0],
  ] as const)
    if (!less) out.put(cb, [CHAPEL[i][0] - dx * 0.12, CHAPEL[i][1] - dy * 0.12, 0], turnTo(dx, dy))
  // ---- roofs: red pantiles, eaves behind the parapet
  const e = 0.46,
    low = 22.25,
    tile = (q: V3[]) => m.face(q, TILE),
    W0: V3 = [1.96, 0.1, RIDGE],
    W1: V3 = [28.91, 0, RIDGE],
    W2: V3 = [39.03, 0.18, RIDGE],
    A0: V3 = [SW[0] + e, SW[1] + e, low],
    A1: V3 = [34.5 - e, SE[1] + e, low],
    A2: V3 = [NE[0] - e, NE[1] - e, low],
    A3: V3 = [N1[0] + 0.1, N1[1] - e, low],
    A4: V3 = [N2[0] + e, N2[1] - 0.1, low]
  // the edge of the roof stands on a low kerb behind the parapet
  const KERB: Paint = { mat: 'stone', tint: '#3a332a' },
    kerb = (q: V3[], z: number) => {
      for (let i = 0; i + 1 < q.length; i++) m.face([[q[i][0], q[i][1], z], [q[i + 1][0], q[i + 1][1], z], q[i + 1], q[i]], KERB)
    }
  kerb([A0, A1, A2, A3, A4, A0], 21.2)
  // the roof stops at the tower, which stands in it with its walls at ±SIDE; on the east it leans on the belfry
  const SIDE = 5.38,
    EAST = 4.25,
    around = (q: V3[]) => {
      const west = cut(q, 0, EAST, -1)
      for (const k of [cut(q, 0, EAST, 1), cut(west, 1, -SIDE, -1), cut(west, 1, SIDE, 1)]) if (k.length > 2) tile(k)
    }
  around([A0, A1, W1, W0])
  tile([A1, A2, W1])
  around([A2, A3, W0, W1])
  around([A3, A4, W0])
  around([A4, A0, W0])
  m.face(
    [
      [EAST, SIDE, 31.4],
      [EAST, -SIDE, 31.4],
      [EAST, 0.1, RIDGE],
    ],
    KERB,
  )
  const cr = grow(CHOIR, 0).map((q, i): V3 => {
      const c: V2 = [39.03, 0.18],
        l = Math.hypot(q[0] - c[0], q[1] - c[1]),
        k = (l - e) / l
      return i === 0
        ? [q[0] - 0.2, q[1] + e, low]
        : i === 5
          ? [q[0] - 0.2, q[1] - e, low]
          : [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k, low]
    }),
    C0: V3 = [33.2, -5.93 + e, low],
    C1: V3 = [33.2, 6.87 - e, low]
  kerb([C0, ...cr, C1], 21.2)
  tile([C0, cr[0], W2, W1])
  for (let i = 0; i < 5; i++) tile([cr[i], cr[i + 1], W2])
  tile([cr[5], C1, W1, W2])
  const T: V3 = [37.97, -9.9, 24.65],
    cc = CHAPEL.map((q): V3 => {
      const l = Math.hypot(q[0] - T[0], q[1] - T[1]),
        k = (l - 0.42) / l
      return [T[0] + (q[0] - T[0]) * k, T[1] + (q[1] - T[1]) * k, 19.1]
    }),
    c9: V3 = [34.6, -6, 19.1]
  kerb(cc, 19)
  for (let i = 0; i + 1 < cc.length; i++) tile([cc[i], cc[i + 1], T])
  tile([cc[5], c9, T])
  tile([c9, cc[0], T])
  if (fine) {
    const hip = (a: V3, b: V3) => tube(m, [a, b], 0.13, 6, HIP)
    for (const [a, b] of [
      [A0, cut([A0, W0], 1, -SIDE, -1)[1]],
      [A3, cut([A3, W0], 1, SIDE, 1)[1]],
      [A4, cut([A4, W0], 1, SIDE, 1)[1]],
      [A1, W1],
      [A2, W1],
      [[EAST, 0.07, RIDGE], W1],
      [W1, W2],
      ...cr.map(q => [q, W2]),
      ...cc.map(q => [q, T]),
    ] as [V3, V3][])
      hip(a, b)
    // cross on the end of the ridge
    const IRON: Paint = { mat: 'paint', tint: '#23211f' }
    tube(
      m,
      [
        [W2[0], W2[1], RIDGE],
        [W2[0], W2[1], RIDGE + 2.1],
      ],
      0.04,
      5,
      IRON,
    )
    tube(
      m,
      [
        [W2[0], W2[1] - 0.45, RIDGE + 1.45],
        [W2[0], W2[1] + 0.45, RIDGE + 1.45],
      ],
      0.035,
      5,
      IRON,
    )
    out.put(finial(0.5, LEAD, true), [T[0], T[1], T[2] - 0.05])
  }
  // the gutter floor behind the parapets, so that nothing shows between wall and roof
  m.face(
    [
      [SW[0], SW[1], 21.24],
      [SE[0], SE[1], 21.24],
      [NE[0], NE[1], 21.24],
      [N1[0], N1[1], 21.24],
      [N2[0], N2[1], 21.24],
    ],
    LEAD,
  )
  m.face([[34, -5.9, 21.24], ...CHOIR.map((q): V3 => [q[0], q[1], 21.24]), [34, 6.87, 21.24]])
  m.face([[34.6, -6, 19.17], ...CHAPEL.map((q): V3 => [q[0], q[1], 19.17])])
  vestries(out, fine)
  // ---- steps in front of the portals
  if (fine) {
    for (let i = 0; i < 2; i++) box(m, [23.8, -13.5 + i * 0.2, 0.5], 3.4 - i * 0.3, 1.5 - i * 0.4, 0.6 + i * 0.15, 0, BASE)
    for (let i = 0; i < 3; i++) box(m, [7.5, 15.5 - i * 0.2, 0], 4.2 - i * 0.3, 2.1 - i * 0.4, 0.93 + i * 0.16, 0, BASE)
    box(m, [8.3, -13.4, 0.4], 2.4, 1.3, 0.84, 0, BASE)
    // iron rails beside the steps of the northern portal
    const RAILING: Paint = { mat: 'paint', tint: '#26282a' }
    for (const x of [5.75, 9.25]) {
      for (const [y, z] of [
        [14.95, FLOOR],
        [16.4, 0.7],
      ])
        tube(
          m,
          [
            [x, y, z],
            [x, y, y < 15 ? 2.2 : 1.85],
          ],
          0.022,
          5,
          RAILING,
        )
      for (const d of [0, 0.42])
        tube(
          m,
          [
            [x, 14.95, 2.2 - d],
            [x, 16.4, 1.85 - d],
          ],
          0.022,
          5,
          RAILING,
        )
    }
  }
  // ---- collision
  const h = out.hit,
    // steps are a slope to the feet
    slope = (x: number, y0: number, y1: number, z0: number, z1: number, w: number) => {
      const q: V3[] = [
        [x - w, y0, z0],
        [x + w, y0, z0],
        [x + w, y1, z1],
        [x - w, y1, z1],
      ]
      h.face(y1 > y0 ? q : q.reverse())
    },
    solid = (r: V2[], z1: number) => loft(h, r, -1, r, z1, undefined, true)
  solid(
    [
      [X0, -12.93],
      [34.5, -12.93],
      [34.8, 14.3],
      [-3.45, 14.8],
      [-5.9, 11.35],
    ],
    22,
  )
  solid([[34.4, -5.93], ...CHOIR, [34.4, 6.87]], 22)
  solid([[34.4, -6], ...CHAPEL], 19)
  slope(7.5, 16.9, 14.6, 0.6, FLOOR, 2.0)
  slope(23.8, -14.4, -12.95, 0.95, FLOOR, 1.6)
  slope(8.3, -14.1, -12.95, 0.95, FLOOR, 1.2)
  slope(38.6, -17.3, -15.5, 1.05, FLOOR + 0.35, 1.7)
  for (const x of B) box(h, [x, -13.9, -1], 1.75, 2, 13)
  for (const x of BN) box(h, [x, yN(x) + 0.95, -1], 1.75, 2, 13)
  for (const [x, y, dx, dy, L] of [
    [47.0, -4.25, 0.77, -0.64, 1.9],
    [48.65, -0.97, 0.98, -0.2, 1.9],
    [48.5, 2.6, 0.956, 0.29, 1.9],
    [46.55, 5.65, 0.7, 0.715, 1.9],
    [44.85, -5.9, 0.34, -0.94, 1.9],
    [40.73, -15.3, 0.42, -0.9, 1.4],
    [43.45, -12.36, 0.93, -0.36, 1.4],
    [36.55, -15.68, -0.35, -0.94, 1.4],
    [-5.35, -12.67, -0.75, -0.66, 1.6],
  ])
    box(h, [x + (dx * L) / 2, y + (dy * L) / 2, -1], 1.7, L, 12, turnTo(dx, dy))
}
/** Openwork rail with pointed arches in front of a window, over a portal. */
function screen(out: Part, f: Face, u: number, w: number, z0: number, z1: number) {
  const m = out.m,
    d = 0.42,
    n = Math.round(w / 0.55),
    s = w / n
  f.block(m, u - w / 2, z1 - 0.16, u + w / 2, z1, d - 0.26, d + 0.08, CARVED)
  m.face([
    f.at(u + w / 2, z1 - 0.16, d - 0.26),
    f.at(u - w / 2, z1 - 0.16, d - 0.26),
    f.at(u - w / 2, z1, d - 0.26),
    f.at(u + w / 2, z1, d - 0.26),
  ])
  f.block(m, u - w / 2, z0 - 0.2, u + w / 2, z0, 0, d + 0.05)
  for (let i = 0; i <= n; i++)
    rib(
      m,
      f,
      [
        [u - w / 2 + i * s, z0],
        [u - w / 2 + i * s, z1 - 0.14],
      ],
      0.09,
      d,
      0.16,
      { both: true, thin: true },
    )
  for (let i = 0; i < n; i++) {
    const x = u - w / 2 + (i + 0.5) * s
    rib(m, f, lightHead(x, z1 - 0.62, s, 4), 0.07, d, 0.12, { both: true, thin: true })
    rib(m, f, lightHead(x, z0 + 0.75, s, 3), 0.06, d, 0.12, { both: true, thin: true })
    crocket(m, f.at(x, z1, d - 0.08), f.b, f.n, 0.2)
  }
  for (const z of [-1, 1])
    out.put(pinnacle({ w: 0.3, h: 5.2, post: 2.9, p: TRIM, q: CARVED }, true), f.at(u + z * (w / 2 + 0.1), z0 - 2.4, 0.22))
}
/** The gallery over the south-west portal: a closed row of small niches, a leaf course, an openwork rail with lilies. */
function jesseScreen(out: Part, f: Face, u: number) {
  const m = out.m,
    w = 7.0
  f.block(m, u - w / 2, 12.9, u + w / 2, 13.15, 0, 0.4, CARVED)
  f.block(m, u - w / 2, 13.75, u + w / 2, 13.9, 0.14, 0.44)
  m.face([f.at(u + w / 2, 13.75, 0.14), f.at(u - w / 2, 13.75, 0.14), f.at(u - w / 2, 13.9, 0.14), f.at(u + w / 2, 13.9, 0.14)])
  leafRow(m, f, u - w / 2, u + w / 2, 13.02, 0.38, 0.12)
  const n = 16
  for (let i = 0; i < n; i++) {
    const x = u - w / 2 + ((i + 0.5) / n) * w
    rib(m, f, circle(x, 13.45, 0.2, 8), 0.06, 0.34, 0.12, { both: true, thin: true, closed: true })
    rib(m, f, foil(x, 13.45, 0.17, 4, 45, 2), 0.04, 0.33, 0.1, { both: true, thin: true, closed: true })
    crocket(m, f.at(x, 13.9, 0.28), f.b, f.n, 0.24)
    if (Math.abs(x - u) < 1.05) continue
    rib(
      m,
      f,
      outline({ w: 0.4, sill: 11.0, spring: 12.35, r: 0.36 }, 0, 3).map(q => [q[0] + x, q[1]] as V2),
      0.07,
      0.24,
      0.24,
      { thin: true },
    )
    cone(m, ...(f.at(x, 0, 0.13).slice(0, 2) as [number, number]), 11.0, 0.03, 11.35, 0.13, CARVED, 4)
  }
  for (const z of [-1, 1]) {
    out.put(pinnacle({ w: 0.4, h: 9.4, post: 7.2, p: TRIM, q: CARVED }, true), f.at(u + z * 1.92, 3.3, 0.16))
    out.put(pinnacle({ w: 0.34, h: 3.0, post: 1.6, p: TRIM, q: CARVED }, true), f.at(u + z * 1.1, 11.4, 0.2))
  }
}
/** The small house of the vestry in the corner of the south side, and the low rooms north of the choir. */
function vestries(out: Part, fine: boolean) {
  const m = out.m,
    R: V2[] = [
      [27.42, -19.06],
      [34.62, -18.99],
      [35.75, -16.6],
      [34.5, -13],
      [27.42, -13],
    ],
    P: Paint = { mat: 'dressed', tint: '#cfbf97' },
    z = 6.25,
    look = { ...GLASS, bars: [4, 9] as [number, number] }
  for (let i = 0; i < 4; i++) {
    const [a, b] = i === 3 ? [R[4], R[0]] : [R[i], R[i + 1]],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]),
      holes: V3[][] = [],
      slots: [number, number, number, number][] = []
    if (i === 0)
      for (const u of [1.25, 3.6, 5.95])
        for (const s of [-1, 1]) slots.push([u + s * 0.36, 2.35, 0.52, 1.55], [u + s * 0.36, 4.95, 0.52, 0.95])
    if (i === 3) slots.push([1.6, 4.95, 0.5, 0.95], [2.3, 4.95, 0.5, 0.95])
    for (const [u, v, w, h] of slots) holes.push([f.at(u - w / 2, v), f.at(u + w / 2, v), f.at(u + w / 2, v + h), f.at(u - w / 2, v + h)])
    m.face([f.at(0, -0.8), f.at(L, -0.8), f.at(L, z), f.at(0, z)], P, fine ? holes : [])
    if (fine)
      stones(
        m,
        f,
        [0, 0, L, z - 0.2],
        `vestry ${i}`,
        r => (r < 0.16 ? toned(P, 0.8) : r < 0.34 ? toned(P, 0.9) : r < 0.44 ? toned(P, 1.08) : undefined),
        holes.map(h => h.map(q => f.uv(q))),
      )
    for (const [u, v, w, h] of slots) {
      if (!fine) {
        f.panel(m, u - w / 2, v, u + w / 2, v + h, 0.03, DARK)
        continue
      }
      const c = (x: number, y: number, d: number) => f.at(u + (x * w) / 2, v + y * h, d),
        D = -0.2
      m.paint(TRIM)
      m.face([c(-1, 0, 0), c(-1, 0, D), c(-1, 1, D), c(-1, 1, 0)])
      m.face([c(1, 0, D), c(1, 0, 0), c(1, 1, 0), c(1, 1, D)])
      m.face([c(-1, 0, 0), c(1, 0, 0), c(1, 0, D), c(-1, 0, D)])
      m.face([c(-1, 1, D), c(1, 1, D), c(1, 1, 0), c(-1, 1, 0)])
      out.panes.add(f, u - w / 2, v, u + w / 2, v + h, D, look, 0.3 + u * 0.07)
    }
    if (i === 1 && fine) {
      f.block(m, 0.72, FLOOR, 2.0, FLOOR + 2.5, 0, 0.06, TRIM)
      doorLeaf(m, new Face(f.at(1.36, FLOOR, 0.065), f.n), 1.0, 2.3)
    }
  }
  sweep(
    m,
    [R[4], R[0], R[1], R[2]],
    fine
      ? [
          [0, -0.2],
          [0.12, -0.12],
          [0.3, -0.02],
          [0.3, 0.08],
          [0, 0.1],
        ]
      : [
          [0, -0.15],
          [0.3, 0],
          [0.3, 0.08],
        ],
    z,
    TRIM,
  )
  const g: V3[] = grow(R.slice(0, 5), 0.32).map((q, i): V3 => [q[0], i > 2 ? -13 : q[1], z + 0.08]),
    a: V3 = [29.18, -15.8, 9.42],
    b: V3 = [32.78, -15.76, 9.42]
  for (const q of [
    [g[0], g[1], b, a],
    [g[1], g[2], b],
    [g[2], g[3], b],
    [g[3], g[4], a, b],
    [g[4], g[0], a],
  ])
    m.face(q, TILE)
  if (fine)
    for (const [p, q] of [
      [g[0], a],
      [g[4], a],
      [g[1], b],
      [g[2], b],
      [g[3], b],
      [a, b],
    ])
      tube(m, [p, q], 0.11, 6, HIP)
  loft(out.hit, R, -1, R, z, undefined, true)
  // north of the choir
  const N: V2[] = [
    [44.4, 7.2],
    [44.5, 8.5],
    [43.2, 9.35],
    [41.6, 10.8],
    [39.3, 11.9],
    [37.3, 13.4],
    [36.9, 13.75],
    [34.9, 13.75],
  ]
  const w2 = win(0.95, 3.3, 2, { splay: 0.25, hood: 0, head: 'simple', k: 0.9 })
  for (let i = 0; i + 1 < N.length; i++) {
    const L = Math.hypot(N[i + 1][0] - N[i][0], N[i + 1][1] - N[i][1])
    wall(out, N[i], N[i + 1], -0.8, 7.9, WALL, L > 2 ? [at(w2, L / 2, 3.95, fine)] : [], fine)
  }
  if (fine) foot(m, ...N)
  sweep(
    m,
    N,
    fine
      ? [
          [0, 0],
          [0.08, 0.05],
          [0.25, 0.3],
          [0.25, 0.45],
          [0, 0.5],
        ]
      : [
          [0, 0.1],
          [0.25, 0.35],
          [0, 0.5],
        ],
    7.5,
    CARVED,
  )
  m.face(
    [...N, [34.8, 6.9] as V2]
      .map(([x, y]): V3 => [x, y, 7.98 + Math.max(0, 12 - Math.hypot(x - 39, y - 7) * 2) * 0.06])
      .map((q): V3 => [q[0], q[1], 7.98]),
    LEAD,
  )
  loft(out.hit, [[34.8, 6.9], ...N], -1, [[34.8, 6.9], ...N], 8, undefined, true)
}
