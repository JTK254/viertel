// Medieval stonework for the cathedral: pointed and round arches, tracery, blind arcades, friezes, buttresses,
// pinnacles, openwork parapets, roses. Parts are modelled against the plane y = 0, front towards −y, like kit/classical.ts.
import { figure, front } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import { rgb, type Colour } from '../../../../../kit/materials.ts'
import { axes, dot, normalOf, type Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, mitres, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

/** Baumberger sandstone: warm, between cream and honey. */
export const STONE: Paint = { mat: 'dressed', tint: '#d5bb8d' },
  /** The same stone in smaller blocks: corners and pilaster strips of the towers, west wall. */
  TOWER: Paint = { mat: 'dressed', tint: '#d2b98f', uv: 1.5 },
  /** The wall between the towers, new after the war: small even stones. */
  WEST: Paint = { mat: 'dressed', tint: '#d0b992', uv: 2.2 },
  /** Small rough stones that fill the fields of the towers. */
  RUBBLE: Paint = { mat: 'dressed', tint: '#bda17a', uv: 2.4 },
  /** Mouldings, shafts, tracery. */
  TRIM: Paint = { mat: 'stone', tint: '#cfb585' },
  /** Ledges and copings where rain and soot stay. */
  LEDGE: Paint = { mat: 'stone', tint: '#85745a' },
  /** Old stone that has gone brown, the darkest of it, and the black crust on everything thin and high. */
  BROWN: Paint = { mat: 'dressed', tint: '#917a59' },
  GRIME: Paint = { mat: 'dressed', tint: '#7d6a50' },
  SOOT: Paint = { mat: 'stone', tint: '#4f473c' },
  BLACK: Paint = { mat: 'stone', tint: '#322e2a' },
  BASE: Paint = { mat: 'rustic', tint: '#a08c6a' },
  COPPER: Paint = { mat: 'copper', tint: '#9cc2b0' },
  GUTTER: Paint = { mat: 'paint', tint: '#6b9080' },
  PIPE: Paint = { mat: 'paint', tint: '#434a45' },
  GLASS: Paint = { mat: 'paint', tint: '#3c4247' },
  DARK: Paint = { mat: 'paint', tint: '#1b1a19' },
  IRON: Paint = { mat: 'paint', tint: '#26292a' }

/** How far painted windows stand off the wall in the far version. Half a kilometre away the graphics card cannot tell
 *  apart what is closer together than about ten centimetres, and stripes would show. */
export const OFF = 0.35
const RAD = Math.PI / 180
export const arc = (x: number, y: number, r: number, a0: number, a1: number, n: number): V2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = (a0 + ((a1 - a0) * i) / n) * RAD
    return [x + Math.cos(a) * r, y + Math.sin(a) * r]
  })
export const shift = (p: readonly V2[], u: number, v: number): V2[] => p.map(q => [q[0] + u, q[1] + v])
/** Wall from a to b, outside on the right hand, so counter-clockwise round the building. */
export function side(a: V2, b: V2): Face & { L: number } {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1])
  return Object.assign(new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]), { L })
}
export const rect = (u0: number, v0: number, u1: number, v1: number): V2[] => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
]

// ---- the colour of single blocks -------------------------------------------------------------------
// The texture "dressed" repeats every 2.7 m: six courses with three blocks each. These are the same sums as in
// pipeline/textures.ts, so a thin sheet in another colour fits exactly between the joints of the block under it.
const hash = (x: number, y: number, s = 0) => {
    const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453
    return v - Math.floor(v)
  },
  COURSES = Array.from({ length: 6 }, (_, r) => ({
    cuts: [0, 0.24 + hash(r, 1, 5) * 0.16, 0.58 + hash(r, 2, 5) * 0.16, 1],
    shift: hash(r, 3, 5),
  }))
/** Slow change over a wall, 0 to 1: blocks of one delivery and repairs lie together. */
function drift(x: number, y: number) {
  const a = Math.floor(x),
    b = Math.floor(y),
    f = x - a,
    g = y - b,
    u = f * f * (3 - 2 * f),
    v = g * g * (3 - 2 * g)
  return (hash(a, b, 1) * (1 - u) + hash(a + 1, b, 1) * u) * (1 - v) + (hash(a, b + 1, 1) * (1 - u) + hash(a + 1, b + 1, 1) * u) * v
}
const within = (q: V2, r: readonly V2[]) => {
  let c = false
  for (let i = 0, j = r.length - 1; i < r.length; j = i++)
    if (r[i][1] > q[1] !== r[j][1] > q[1] && q[0] < ((r[j][0] - r[i][0]) * (q[1] - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c
  return c
}
// red, green, blue against the wall around it, and how often it comes: on fresh walls, on old ones
const HUES: [number, number, number, number, number][] = [
  [1.08, 1.1, 1.14, 28, 16],
  [1.04, 1, 0.92, 20, 20],
  [1, 0.92, 0.77, 18, 12],
  [0.86, 0.8, 0.71, 16, 24],
  [0.9, 0.9, 0.9, 15, 16],
  [0.68, 0.64, 0.6, 3, 10],
  [0.5, 0.47, 0.44, 0, 5],
]
/** Anything darker than fresh stone counts as old. */
const dark = (t?: Colour) => (t && rgb(t)[0] < 170 ? 1 : 0)
/** Gives single blocks of an upright wall of dressed stone a colour of their own. No wall of this church is of one colour. */
export function stones(m: Mesh, ring: readonly V3[], p: Paint, holes: readonly (readonly V3[])[] = []) {
  if (typeof p === 'string' || p.mat !== 'dressed') return
  const n = normalOf(ring)
  if (Math.abs(n[2]) > 0.05) return
  const [t, b] = axes(n),
    D = dot(ring[0], n) + 0.012,
    flat = (q: V3): V2 => [dot(q, t), dot(q, b)],
    o = ring.map(flat),
    cut = holes.map(h => h.map(flat)),
    us = o.map(q => q[0]),
    vs = o.map(q => q[1]),
    [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)],
    plain = o.length === 4 && o.every(q => Math.min(q[0] - u0, u1 - q[0]) < 0.01 && Math.min(q[1] - v0, v1 - q[1]) < 0.01),
    size = 2.7 / (p.uv ?? 1),
    h = size / 6,
    old = dark(p.tint),
    // how strongly the blocks differ
    odd = p === WEST ? 0.5 : p === TOWER ? 0.65 : 1,
    base = rgb(p.tint ?? '#c6b087'),
    seed = Math.round(D * 10 + n[0] * 70 + n[1] * 130)
  for (let j = Math.floor(v0 / h); j * h < v1; j++) {
    // the picture lies upside down on the wall: its first course is the topmost
    const c = COURSES[5 - (((j % 6) + 6) % 6)],
      lo = Math.max(v0, j * h),
      hi = Math.min(v1, (j + 1) * h)
    if (hi - lo < h * 0.4 || (!plain && hi - lo < h * 0.99)) continue
    for (let k = Math.floor(u0 / size); k * size < u1 + size; k++)
      for (let i = 0; i < 3; i++) {
        const a = Math.max(u0, (k + c.cuts[i] - c.shift) * size),
          e = Math.min(u1, (k + c.cuts[i + 1] - c.shift) * size)
        if (e - a < 0.12) continue
        const w = drift(a / 3.7 + seed, j * h * 0.4),
          // the lowest metres of a wall that stands on the ground take the splashing rain
          wet = v0 < 0 ? Math.max(0, 1 - (lo + 0.5) / 3.2) : 0,
          r = hash(j * 3 + i, k * 7 + seed, 9)
        if (r > (0.2 + w * 0.36) * (0.4 + 0.6 * odd) + old * 0.24 + wet * 0.3) continue
        const grid: V2[] = [0.04, 0.35, 0.65, 0.96].flatMap(x => [0.06, 0.5, 0.94].map((y): V2 => [a + (e - a) * x, lo + (hi - lo) * y]))
        if (!plain && !grid.every(q => within(q, o))) continue
        if (cut.some(q => grid.some(g => within(g, q)) || q.some(g => g[0] > a && g[0] < e && g[1] > lo && g[1] < hi))) continue
        const mix = Math.min(1, old * 0.8 + wet * 0.55),
          share = HUES.map(x => x[3] * (1 - mix) + x[4] * mix)
        let pick = hash(k * 5 + i, j * 11 + seed, 4) * share.reduce((x, y) => x + y, 0),
          q = 0
        while (q < HUES.length - 1 && (pick -= share[q]) > 0) q++
        const P = (x: number, y: number): V3 => [
          t[0] * x + b[0] * y + n[0] * D,
          t[1] * x + b[1] * y + n[1] * D,
          t[2] * x + b[2] * y + n[2] * D,
        ]
        m.face([P(a, lo), P(e, lo), P(e, hi), P(a, hi)], {
          ...p,
          tint: [0, 1, 2].map(x => Math.min(255, base[x] * (1 + (HUES[q][x] - 1) * odd))) as [number, number, number],
        })
      }
  }
}

/** The line of an opening from its left foot over the arch to its right foot. `k` is the radius of the arch as a share of
 *  the width: 0.5 is a half circle, 1 the usual pointed arch, more a lancet. */
export function archLine(w: number, h: number, k = 0.5, n = 5): V2[] {
  const r = Math.max(k, 0.5) * w,
    c = r - w / 2,
    rise = Math.sqrt(r * r - c * c),
    s = h - rise,
    end = 180 - (Math.acos(c / r) * 180) / Math.PI,
    left = arc(c, s, r, 180, end, n),
    right = left
      .slice(0, -1)
      .reverse()
      .map(q => [-q[0], q[1]] as V2)
  return [...(s > 1e-3 ? [[-w / 2, 0] as V2] : []), ...left, ...right, ...(s > 1e-3 ? [[w / 2, 0] as V2] : [])]
}
/** Moves a line outwards (to the left of its direction of travel). */
export function offset(line: readonly V2[], e: number, closed = false): V2[] {
  const o = mitres(line, closed)
  return line.map((q, i) => [q[0] - o[i][0] * e, q[1] - o[i][1] * e])
}

/** Profile along a line on a wall; the profile lists [out of the wall, outside the line]. Like kit `mould`, but may close. */
export function run(m: Mesh, f: Face, line: readonly V2[], profile: readonly V2[], p?: Paint, closed = false) {
  if (p) m.paint(p)
  const o = mitres(line, closed),
    n = line.length,
    at = (i: number, k: number) => {
      const q = line[i % n],
        s = o[i % n],
        [d, e] = profile[k]
      return f.at(q[0] - s[0] * e, q[1] - s[1] * e, d)
    }
  for (let i = 0; i < (closed ? n : n - 1); i++)
    for (let k = 0; k + 1 < profile.length; k++) m.face([at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1)])
}

/** One stone rib of a tracery: a line, and whether it closes. */
export type Rib = { p: V2[]; c?: boolean; w?: number }
/** Ribs `w` wide that stand from depth d0 to d1, with bevelled edges. `open` also draws the back, for tracery against the sky. */
export function ribs(m: Mesh, f: Face, list: readonly Rib[], w: number, d0: number, d1: number, p?: Paint, open = false) {
  if (p) m.paint(p)
  for (const r of list) {
    const h = (r.w ?? w) / 2,
      g = h * 0.4
    run(
      m,
      f,
      r.p,
      open
        ? [
            [d0, h],
            [d0, -h],
            [d1, -h],
            [d1, h],
            [d0, h],
          ]
        : [
            [d0, -h],
            [d1, -g],
            [d1, g],
            [d0, h],
          ],
      undefined,
      r.c,
    )
  }
}
export const ringRib = (x: number, y: number, r: number, n = 14, w?: number): Rib => ({
  p: arc(x, y, r, 0, 360 - 360 / n, n - 1),
  c: true,
  w,
})
/** Trefoil, quatrefoil and so on: `k` lobes that fill a circle of radius r. */
export function foil(x: number, y: number, r: number, k: number, rot = 90, n = 4, w?: number): Rib {
  const l = r * (k === 3 ? 0.54 : k === 4 ? 0.48 : k === 5 ? 0.42 : 0.36),
    c = r - l,
    phi = Math.PI / k,
    t = c * Math.cos(phi) + Math.sqrt(Math.max(1e-6, l * l - (c * Math.sin(phi)) ** 2)),
    half = Math.atan2(t * Math.sin(phi), t * Math.cos(phi) - c) / RAD,
    p: V2[] = []
  for (let i = 0; i < k; i++) {
    const a = rot + (i * 360) / k,
      cx = x + Math.cos(a * RAD) * c,
      cy = y + Math.sin(a * RAD) * c
    p.push(...arc(cx, cy, l, a - half, a + half, n).slice(0, -1))
  }
  return { p, c: true, w }
}
/** Curved drop, the "fish bladder" of late Gothic tracery: round head at x, y, tail `len` away in direction `ang`, bent by `bend` degrees. */
export function fish(x: number, y: number, len: number, wide: number, ang: number, bend: number, n = 12, w?: number): Rib {
  const L: V2[] = [],
    R: V2[] = [],
    at = (t: number): [V2, number] => {
      const a = (ang + bend * t * 0.5) * RAD,
        chord = bend ? (Math.sin((bend * t * RAD) / 2) / ((bend * RAD) / 2)) * len : len * t
      return [[x + Math.cos(a) * chord, y + Math.sin(a) * chord], (ang + bend * t) * RAD]
    }
  for (let i = 0; i <= n / 2; i++) {
    const t = (i / (n / 2)) ** 1.15,
      h =
        (wide / 2) *
        (t < 0.32 ? Math.sqrt(Math.max(0, 1 - ((0.32 - t) / 0.32) ** 2)) : Math.max(0, Math.cos(((t - 0.32) / 0.68) * 1.5708)) ** 0.8),
      [q, a] = at(t)
    L.push([q[0] - Math.sin(a) * h, q[1] + Math.cos(a) * h])
    R.push([q[0] + Math.sin(a) * h, q[1] - Math.cos(a) * h])
  }
  return { p: [...R, ...L.slice(1, -1).reverse()], c: true, w }
}
/** Smooth line through a few points, for flowing tracery. */
export function flow(q: readonly V2[], n = 4): V2[] {
  const o: V2[] = [q[0]],
    g = (i: number) => q[Math.max(0, Math.min(q.length - 1, i))]
  for (let i = 0; i + 1 < q.length; i++)
    for (let k = 1; k <= n; k++) {
      const t = k / n,
        f = (j: 0 | 1) => {
          const [a, b, c, d] = [g(i - 1)[j], g(i)[j], g(i + 1)[j], g(i + 2)[j]]
          return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
        }
      o.push([f(0), f(1)])
    }
  return o
}
/** The same line on the left and on the right of the middle. */
export const both = (q: readonly V2[], n = 4, w?: number): Rib[] => [
  { p: flow(q, n), w },
  {
    p: flow(
      q.map(c => [-c[0], c[1]] as V2),
      n,
    ),
    w,
  },
]
/** Row of `n` lights between u0 and u1: mullions from v0 to the springing at v1, each light closed by a cusped arch. */
export function lights(u0: number, u1: number, n: number, v0: number, v1: number, rise: number, outer = false): Rib[] {
  const s = (u1 - u0) / n,
    o: Rib[] = []
  for (let i = outer ? 0 : 1; i < (outer ? n + 1 : n); i++)
    o.push({
      p: [
        [u0 + i * s, v0],
        [u0 + i * s, v1],
      ],
    })
  for (let i = 0; i < n; i++) {
    // three lobes: the trefoil arch that ends nearly every light here
    const c = u0 + (i + 0.5) * s,
      r = s * 0.27
    o.push({
      p: [
        [c - s / 2, v1],
        ...arc(c - s / 2 + r, v1 + r * 0.3, r, 170, 40, 2),
        ...arc(c, v1 + rise - r, r * 0.95, 200, -20, 4),
        ...arc(c + s / 2 - r, v1 + r * 0.3, r, 140, 10, 2),
        [c + s / 2, v1],
      ],
    })
  }
  return o
}

/** Something set into a wall. `ring` is the hole, relative to the middle of the opening's lower edge; `far` what is painted there from afar. */
export type Win = { part: Part; ring: V2[]; far: V2[] | null; glass: Paint; /** The part is also wanted from afar. */ keep?: boolean }
export type Hole = { win: Win; u: number; v: number }
export const at = (win: Win, u: number, v: number): Hole => ({ win, u, v })
/** A flat piece of wall with everything that is set into it. */
export function plate(out: Part, f: Face, outline: readonly V2[], p: Paint, holes: readonly Hole[], fine: boolean, d = 0) {
  const wall = outline.map(q => f.at(q[0], q[1], d)),
    open = fine ? holes.map(h => h.win.ring.map(q => f.at(q[0] + h.u, q[1] + h.v, d))) : []
  out.m.face(wall, p, open)
  if (fine) stones(out.m, wall, p, open)
  // A second skin inside the foot of the wall: a wall without thickness lets a line of sunlight through where it meets the ground.
  const us = outline.map(q => q[0]),
    [u0, u1] = [Math.min(...us), Math.max(...us)],
    // the courtyard lies 1.3 m above zero
    top = Math.min(2.6, ...holes.map(h => h.v - 0.3))
  if (fine && !d && u1 - u0 > 1.5 && top > 0.4 && outline.some(q => q[1] < 0))
    out.m.face(
      rect(u0 + 0.1, Math.min(...outline.map(q => q[1])), u1 - 0.1, top).map(q => f.at(q[0], q[1], -0.5)),
      p,
    )
  for (const h of holes)
    if (fine) out.on(f, h.win.part, h.u, h.v, d)
    else if (h.win.keep) out.on(f, h.win.part, h.u, h.v, d)
    else if (h.win.far)
      out.m.face(
        h.win.far.map(q => f.at(q[0] + h.u, q[1] + h.v, d + OFF)),
        h.win.glass,
      )
}

export type WinOptions = {
  w: number
  h: number
  /** Arch: see archLine. */ k?: number
  /** How far the wall opens up around the glass, and how deep the glass lies. */ splay?: number
  deep?: number
  /** Steps in the splay. */ steps?: number
  /** Drip edge over the arch. */ hood?: number
  tracery?: Rib[]
  /** Width of the ribs. */ rib?: number
  trim?: Paint
  /** Lead squares: columns and rows. */ lead?: [number, number]
  /** Filled with stone instead of glass, and what is cut into that stone. */ blind?: Paint
  inner?: readonly Hole[]
  /** Slope of the sill in metres. */ sill?: number
  room?: WindowLook['room']
}
const LOOK: WindowLook = {
  w: 1,
  h: 1,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [5, 12],
  frame: '#4a4e50',
  fw: 0.028,
  deep: 0,
  arch: 0,
  room: 'dark',
}
/** Church window: splayed and stepped jambs, sloping sill, tracery, leaded glass. */
export function window(o: WinOptions, fine: boolean): Win {
  const k = o.k ?? 0.5,
    e = o.splay ?? 0.18,
    deep = o.deep ?? 0.45,
    drop = o.sill ?? 0.18,
    n = o.w > 2.5 ? 8 : o.w > 1.2 ? 6 : 5,
    part = new Part(),
    m = part.m,
    f = front(),
    trim = o.trim ?? TRIM,
    feet = (l: V2[]): V2[] => l.map((q, i) => (i === 0 || i === l.length - 1 ? [q[0], -drop] : q)),
    line = feet(archLine(o.w, o.h, k, n)),
    hole = offset(line, e)
  const glass = o.blind ?? GLASS,
    far = offset(archLine(o.w, o.h, k, 2), e * 0.5).reverse()
  if (!fine) return { part, ring: far, far: o.blind ? null : far, glass }
  const steps = o.steps ?? (e > 0.3 ? 2 : 1),
    prof: V2[] = [[-deep, 0]]
  for (let i = 0; i < steps; i++) {
    // each step: a hollow, then a small square edge
    const a = i / steps,
      b = (i + 1) / steps
    prof.push([-deep + deep * (a + (b - a) * 0.35), e * a], [-deep + deep * (a + (b - a) * 0.8), e * (a + (b - a) * 0.75)])
    prof.push([-deep + deep * b, e * (a + (b - a) * 0.75)], [-deep + deep * b, e * b])
  }
  run(m, f, line, prof, trim)
  if (o.hood) {
    const over = offset(archLine(o.w, o.h, k, n), e).filter((_, i, l) => k >= 0.5 && i > 0 && i < l.length - 1)
    run(
      m,
      f,
      over,
      [
        [0, 0.02],
        [o.hood, 0.06],
        [o.hood, 0.12],
        [0, 0.24],
      ],
      LEDGE,
    )
  }
  const x = o.w / 2 + e
  m.face([f.at(-x, -drop, 0.04), f.at(x, -drop, 0.04), f.at(x, 0.02, -deep), f.at(-x, 0.02, -deep)], LEDGE)
  // underside of its lip
  m.face([f.at(-x, -drop - 0.05, 0), f.at(x, -drop - 0.05, 0), f.at(x, -drop, 0.04), f.at(-x, -drop, 0.04)], LEDGE)
  if (o.blind) plate(part, f, rect(-o.w / 2, 0, o.w / 2, o.h), o.blind, o.inner ?? [], fine, -deep)
  else {
    const [c, r] = o.lead ?? [Math.min(15, Math.max(3, Math.round(o.w / 0.22))), Math.min(15, Math.max(4, Math.round(o.h / 0.42)))]
    part.panes.add(
      new Face([-o.w / 2, 0, 0], [0, -1, 0]),
      0,
      0,
      o.w,
      o.h,
      -deep,
      { ...LOOK, bars: [c, r], room: o.room ?? 'dark' },
      (o.w * 7.3 + o.h * 3.1) % 1,
    )
  }
  if (o.tracery) ribs(m, f, o.tracery, o.rib ?? 0.1, -deep + 0.005, -deep + 0.16, trim)
  return { part, ring: hole.reverse(), far: o.blind ? null : far, glass }
}
/** Straight-sided slot with darkness behind it. */
export function slit(w: number, h: number, fine: boolean, k = 0): Win {
  const part = new Part(),
    f = front(),
    ring = k ? [...archLine(w, h, k, 3)].reverse() : rect(-w / 2, 0, w / 2, h)
  if (fine) {
    const l = [...ring, ring[0]]
    for (let i = 0; i + 1 < l.length; i++)
      part.m.face(
        [f.at(l[i][0], l[i][1], 0), f.at(l[i + 1][0], l[i + 1][1], 0), f.at(l[i + 1][0], l[i + 1][1], -0.5), f.at(l[i][0], l[i][1], -0.5)],
        TRIM,
      )
    part.m.face(
      ring.map(q => f.at(q[0], q[1], -0.4)),
      DARK,
    )
  }
  return { part, ring, far: ring, glass: DARK }
}
/** Round hole through a thick wall with a funnel in front of the glass. */
export function porthole(r: number, fine: boolean, e = 0.1, deep = 0.5, n = 20, trim: Paint = TRIM): Win {
  const part = new Part(),
    f = front(),
    ring = arc(0, 0, r + e, 0, 360 - 360 / n, n - 1),
    far = arc(0, 0, r, 0, 300, 5)
  if (fine) {
    run(
      part.m,
      f,
      [...arc(0, 0, r, 0, 360 - 360 / n, n - 1)].reverse(),
      [
        [-deep, 0],
        [-0.12, 0],
        [0.03, e * 0.4],
        [0.03, e],
        [0, e + 0.04],
      ],
      trim,
      true,
    )
    part.panes.add(new Face([-r, 0, -r], [0, -1, 0]), 0, 0, 2 * r, 2 * r, -deep, { ...LOOK, bars: [3, 3] }, (r * 9.7) % 1)
  }
  return { part, ring, far, glass: GLASS }
}
/** One light of a wheel window: narrow at the hub, three lobes at the rim. Turned to `ang` degrees, `half` is half its width at the rim. */
export function petal(r0: number, r1: number, half: number, ang: number, n = 3): V2[] {
  const l = half * 0.52,
    c = Math.cos(ang * RAD),
    s = Math.sin(ang * RAD),
    e = half * 0.36,
    p: V2[] = [
      ...arc(r0 + e, 0, e, 270, 90, n).map(q => q),
      ...arc(r1 - l * 2.1, half - l, l, 160, 20, n),
      ...arc(r1 - l, 0, l, 70, -70, n + 1),
      ...arc(r1 - l * 2.1, -half + l, l, -20, -160, n),
    ]
  return p.map(q => [q[0] * c - q[1] * s, q[0] * s + q[1] * c] as V2).reverse()
}
/** One of `k` round-headed lights of a wheel, wider towards the rim, with stone `gap` wide between neighbours. */
export function spoke(r0: number, r1: number, k: number, gap: number, ang: number): V2[] {
  const t = Math.tan(Math.PI / k),
    s = (r1 + gap / 2) / (1 + t),
    h = r1 - s,
    a = r0 * t - gap / 2,
    c = Math.cos(ang * RAD),
    n = Math.sin(ang * RAD),
    p: V2[] = [[r0, a], [r0, -a], ...arc(s, 0, h, -90, 90, 6)]
  return p.map(q => [q[0] * c - q[1] * n, q[0] * n + q[1] * c] as V2)
}
/** Round window filled by a stone plate with holes: `holes` are rings round the middle, counter-clockwise. */
export function rose(
  r: number,
  holes: readonly V2[][],
  fine: boolean,
  o: { e?: number; deep?: number; n?: number; trim?: Paint; ribs?: Rib[]; back?: Paint } = {},
): Win {
  const part = new Part(),
    m = part.m,
    f = front(),
    n = o.n ?? 32,
    e = o.e ?? 0.35,
    deep = o.deep ?? 0.4,
    trim = o.trim ?? TRIM,
    circle = (x: number, k = n) => arc(0, 0, x, 0, 360 - 360 / k, k - 1)
  if (!fine) {
    // glass with the bigger pieces of stone left standing
    m.face(
      circle(r, 12).map(q => f.at(q[0], q[1], OFF)),
      o.back ?? GLASS,
    )
    const k = Math.min(8, holes.length)
    m.paint(trim)
    for (let i = 0; i < k; i++) {
      const a = ((i + 0.5) / k) * 2 * Math.PI,
        c = Math.cos(a),
        s = Math.sin(a),
        w = r * 0.06
      m.face([
        f.at(c * r * 0.25 + s * w, s * r * 0.25 - c * w, 2 * OFF),
        f.at(c * r + s * w, s * r - c * w, 2 * OFF),
        f.at(c * r - s * w, s * r + c * w, 2 * OFF),
        f.at(c * r * 0.25 - s * w, s * r * 0.25 + c * w, 2 * OFF),
      ])
    }
    return { part, ring: circle(r, 12), far: null, glass: GLASS, keep: true }
  }
  run(
    m,
    f,
    circle(r).reverse(),
    [
      [-deep, 0],
      [-deep * 0.55, 0.02],
      [-deep * 0.4, e * 0.45],
      [-deep * 0.1, e * 0.5],
      [0.05, e * 0.62],
      [0.09, e * 0.8],
      [0.05, e],
      [0, e + 0.03],
    ],
    trim,
    true,
  )
  m.face(
    circle(r).map(q => f.at(q[0], q[1], -deep)),
    trim,
    holes.map(h => h.map(q => f.at(q[0], q[1], -deep))),
  )
  for (const h of holes)
    run(
      m,
      f,
      [...h].reverse(),
      [
        [-deep - 0.22, 0],
        [-deep, 0],
        [-deep + 0.07, 0.04],
        [-deep, 0.1],
      ],
      trim,
      true,
    )
  if (o.ribs) ribs(m, f, o.ribs, 0.1, -deep, -deep + 0.1, trim)
  if (o.back)
    m.face(
      circle(r, 12).map(q => f.at(q[0], q[1], -deep - 0.2)),
      o.back,
    )
  else {
    const k = Math.max(4, Math.min(15, Math.round(r * 5)))
    part.panes.add(new Face([-r, 0, -r], [0, -1, 0]), 0, 0, 2 * r, 2 * r, -deep - 0.2, { ...LOOK, bars: [k, k] }, (r * 5.7) % 1)
  }
  return { part, ring: circle(r + e), far: null, glass: GLASS }
}
export const ring = (x: number, y: number, r: number, n = 12): V2[] => arc(x, y, r, 0, 360 - 360 / n, n - 1)
/** Rings of equal round holes, for plate tracery. */
export const holesRound = (k: number, R: number, r: number, rot = 0, n = 10): V2[][] =>
  Array.from({ length: k }, (_, i) => {
    const a = (rot + (i * 360) / k) * RAD
    return ring(Math.cos(a) * R, Math.sin(a) * R, r, n)
  })

const LIFT = 0.03
/** One slope of a roof: a and b are the eaves seen from outside, left to right, c and d the ridge above b and a. Adds overhang and gutter. */
export function slope(out: Part, a: V3, b: V3, c: V3, d: V3, p: Paint, fine: boolean, over = 0.3) {
  const m = out.m,
    L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n: V2 = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L],
    run2 = Math.abs((d[0] - a[0]) * n[0] + (d[1] - a[1]) * n[1]) || 1,
    k = over / Math.hypot(run2, d[2] - a[2]),
    // The overhang goes on along the edges, so neighbouring slopes meet on their hip and nobody looks through between them.
    // The roof lies a little above the wall tops, which would else shine through as thin lines.
    lo = (q: V3, top: V3): V3 => [q[0] + (q[0] - top[0]) * k, q[1] + (q[1] - top[1]) * k, q[2] + (q[2] - top[2]) * k + LIFT],
    up = (q: V3): V3 => [q[0], q[1], q[2] + LIFT]
  const a1 = lo(a, d),
    b1 = lo(b, c)
  m.face([a1, b1, up(c), up(d)], p)
  if (!fine || !over) return
  // gutter, and the shadow board behind it
  const down = (q: V3, z: number, o: number): V3 => [q[0] + n[0] * o, q[1] + n[1] * o, q[2] + z]
  m.face([down(a1, -0.16, 0.02), down(b1, -0.16, 0.02), down(b1, 0.02, 0.12), down(a1, 0.02, 0.12)], GUTTER)
  m.face([down(a1, 0.02, 0.12), down(b1, 0.02, 0.12), down(b1, 0.03, -0.04), down(a1, 0.03, -0.04)])
  m.face([[a[0], a[1], a1[2] - 0.2], [b[0], b[1], b1[2] - 0.2], down(b1, -0.16, 0.02), down(a1, -0.16, 0.02)], GUTTER)
}
/** Downpipe on a wall from v0 up to v1. */
export function pipe(out: Part, f: Face, u: number, v0: number, v1: number, fine: boolean) {
  if (!fine) return
  tube(out.m, [f.at(u, v0, 0.14), f.at(u, v1 - 0.4, 0.14), f.at(u, v1, 0.3)], 0.07, 6, PIPE)
  for (let v = v0 + 1; v < v1; v += 2.6) f.block(out.m, u - 0.1, v, u + 0.1, v + 0.06, 0, 0.22, PIPE)
  // hopper under the gutter
  f.block(out.m, u - 0.16, v1 - 0.62, u + 0.16, v1 - 0.3, 0.02, 0.3, PIPE)
}
/** Dark slot with a frame, for the back of a blind field where no real hole is worth it. */
export function flatSlit(m: Mesh, f: Face, u: number, v: number, w: number, h: number, d = 0) {
  f.panel(m, u - w / 2, v, u + w / 2, v + h, d + 0.03, DARK)
  ribs(m, f, [{ p: rect(u - w / 2 - 0.06, v - 0.06, u + w / 2 + 0.06, v + h + 0.06), c: true }], 0.12, d, d + 0.05, TRIM)
}

/** Recess in a wall, `d` deep, closed by a row of `n` small arches with a corbel between them. `k` as in archLine. */
export function field(
  w: number,
  h: number,
  n: number,
  d: number,
  back: Paint,
  fine: boolean,
  k = 0.8,
  trim: Paint = TRIM,
  inner: readonly Hole[] = [],
): Win {
  const part = new Part(),
    m = part.m,
    f = front(),
    s = w / n,
    one = archLine(s * 0.82, 50, k, n > 2 ? 2 : 4).slice(1, -1),
    top = Math.max(...one.map(q => q[1])),
    line: V2[] = [[-w / 2, 0]]
  for (let i = 0; i < n; i++) {
    const c = -w / 2 + (i + 0.5) * s,
      a = shift(one, c, h - top)
    if (n === 1) a.splice(0, a.length, ...archLine(w, h, k, 6).slice(1, -1))
    line.push(...a)
  }
  line.push([w / 2, 0])
  if (n > 1) {
    line.splice(1, 1, [-w / 2, line[1][1]])
    line.splice(line.length - 2, 1, [w / 2, line[1][1]])
  }
  const ring = [...line].reverse()
  if (!fine) {
    for (const i of inner)
      if (i.win.far)
        m.face(
          i.win.far.map(q => f.at(q[0] + i.u, q[1] + i.v, OFF)),
          i.win.glass,
        )
    return { part, ring, far: null, glass: back, keep: inner.length > 0 }
  }
  run(
    m,
    f,
    line,
    [
      [-d, 0],
      [0, 0],
    ],
    trim,
  )
  plate(part, f, rect(-w / 2, 0, w / 2, h), back, inner, fine, -d)
  if (n > 1) {
    const sp = line[1][1]
    for (let i = 1; i < n; i++) {
      // the corbel that carries two neighbouring arches
      const c = -w / 2 + i * s,
        b = s * 0.13,
        g = Math.min(0.3, s * 0.36)
      m.face([f.at(c - b * 0.5, sp - g, -d), f.at(c + b * 0.5, sp - g, -d), f.at(c + b, sp, 0), f.at(c - b, sp, 0)], trim)
      m.face([f.at(c - b, sp, -d), f.at(c - b * 0.5, sp - g, -d), f.at(c - b, sp, 0)])
      m.face([f.at(c + b * 0.5, sp - g, -d), f.at(c + b, sp, -d), f.at(c + b, sp, 0)])
    }
  }
  return { part, ring, far: null, glass: back }
}

const cache = new Map<string, Part>()
const once = (key: string, make: () => Part): Part => {
  let p = cache.get(key)
  if (!p) cache.set(key, (p = make()))
  return p
}
/** Frieze of small arches on corbels under a cornice, hung on a wall from u0 to u1 with its top at v. */
export function frieze(
  out: Part,
  f: Face,
  u0: number,
  u1: number,
  v: number,
  fine: boolean,
  o: { pitch?: number; h?: number; k?: number; d?: number; p?: Paint } = {},
) {
  const h = o.h ?? 0.75,
    d = o.d ?? 0.13,
    k = o.k ?? 0.5,
    p = o.p ?? TRIM
  if (!fine) return
  const n = Math.max(1, Math.round((u1 - u0) / (o.pitch ?? 0.68))),
    s = (u1 - u0) / n,
    unitPart = once(`frieze ${s.toFixed(3)} ${h} ${d} ${k} ${JSON.stringify(p)}`, () => {
      const q = new Part(),
        g = front(),
        w = s * 0.68,
        line = archLine(w, h * 0.86, k, 4),
        lo = h * 0.3,
        l = line.map((c, i) => (i === 0 || i === line.length - 1 ? [c[0], lo] : c) as V2)
      q.m.face([g.at(-s / 2, lo, d), ...l.map(c => g.at(c[0], c[1], d)), g.at(s / 2, lo, d), g.at(s / 2, h, d), g.at(-s / 2, h, d)], p)
      run(q.m, g, l, [
        [0, 0],
        [d, 0],
      ])
      const b = (s - w) / 2
      for (const [a, c] of [
        [-s / 2, -s / 2 + b],
        [s / 2 - b, s / 2],
      ]) {
        q.m.face([g.at(a, 0, 0), g.at(c, 0, 0), g.at(c, lo, d), g.at(a, lo, d)])
        const e = a < 0 ? c : a
        q.m.face(a < 0 ? [g.at(e, 0, 0), g.at(e, lo, 0), g.at(e, lo, d)] : [g.at(e, 0, 0), g.at(e, lo, d), g.at(e, lo, 0)])
      }
      return q
    })
  for (let i = 0; i < n; i++) out.on(f, unitPart, u0 + (i + 0.5) * s, v - h)
}
/** Straight moulding on a wall. The profile lists [out, up]. */
export function ledge(m: Mesh, f: Face, u0: number, u1: number, v: number, d = 0.14, h = 0.22, p: Paint = LEDGE) {
  run(
    m,
    f,
    [
      [u0, v],
      [u1, v],
    ],
    [
      [0, -h * 0.55],
      [d * 0.6, -h * 0.3],
      [d, -h * 0.2],
      [d, 0],
      [0, h * 0.45],
    ],
    p,
  )
  for (const [u, s] of [
    [u0, -1],
    [u1, 1],
  ]) {
    const e = [f.at(u, v - h * 0.55, 0), f.at(u, v - h * 0.2, d), f.at(u, v, d), f.at(u, v + h * 0.45, 0)]
    m.face(s > 0 ? e : e.reverse())
  }
}
/** Slim half-round shaft with base, ring and capital, standing free in front of the wall. */
export function shaft(h: number, r: number, p: Paint = TRIM): Part {
  return once(`shaft ${h.toFixed(2)} ${r} ${JSON.stringify(p)}`, () => {
    const q = new Part()
    lathe(
      q.m,
      [0, 0, 0],
      [
        [r * 1.7, 0],
        [r * 1.7, r * 0.8],
        [r, r * 1.8],
        [r, h - r * 4.2],
        [r * 1.3, h - r * 4],
        [r * 1.05, h - r * 3.6],
        [r * 1.9, h - r * 1],
        [r * 1.9, h],
      ],
      7,
      p,
      Math.PI,
      Math.PI * 2,
    )
    return q
  })
}

/** Stepped buttress against a wall. `steps` lists [height up to which, projection]; every step ends in a sloping ledge. */
export function buttress(
  out: Part,
  f: Face,
  u: number,
  w: number,
  z0: number,
  steps: readonly (readonly [number, number])[],
  p: Paint,
  fine: boolean,
  o: { gable?: boolean; ledge?: Paint } = {},
) {
  const m = out.m,
    a = u - w / 2,
    b = u + w / 2,
    top = o.ledge ?? LEDGE
  // whoever stands on the ground bumps into the foot of it; higher up nobody gets
  if (z0 < 2) f.block(out.hit, a, z0, b, 5, 0, steps[0][1], 'plain')
  let z = z0
  steps.forEach(([z1, d], i) => {
    const d2 = steps[i + 1]?.[1] ?? 0,
      drop = Math.min((d - d2) * 1.15, (z1 - z) * 0.6)
    for (const q of [
      [f.at(a, z, d), f.at(b, z, d), f.at(b, z1 - drop, d), f.at(a, z1 - drop, d)],
      [f.at(a, z, 0), f.at(a, z, d), f.at(a, z1 - drop, d), f.at(a, z1, d2), f.at(a, z1, 0)],
      [f.at(b, z, d), f.at(b, z, 0), f.at(b, z1, 0), f.at(b, z1, d2), f.at(b, z1 - drop, d)],
    ]) {
      m.face(q, p)
      if (fine) stones(m, q, p)
    }
    if (i === steps.length - 1 && o.gable && fine) {
      // small saddle roof with its gable to the front
      const c = z1 - drop + w * 0.45
      m.face([f.at(a, z1 - drop, d), f.at(b, z1 - drop, d), f.at(u, c, d)], p)
      m.face([f.at(a - 0.06, z1 - drop, d + 0.08), f.at(u, c + 0.06, d + 0.08), f.at(u, c + drop + 0.06, 0), f.at(a - 0.06, z1, 0)], top)
      m.face([f.at(u, c + 0.06, d + 0.08), f.at(b + 0.06, z1 - drop, d + 0.08), f.at(b + 0.06, z1, 0), f.at(u, c + drop + 0.06, 0)])
    } else {
      const g = fine ? 0.07 : 0
      m.face(
        [f.at(a - g, z1 - drop, d + g), f.at(b + g, z1 - drop, d + g), f.at(b + g, z1 + g * 0.6, d2), f.at(a - g, z1 + g * 0.6, d2)],
        top,
      )
      if (fine) {
        m.face([
          f.at(a - g, z1 - drop - 0.14, d),
          f.at(b + g, z1 - drop - 0.14, d),
          f.at(b + g, z1 - drop, d + g),
          f.at(a - g, z1 - drop, d + g),
        ])
        m.face([f.at(a - g, z1 - drop, d + g), f.at(a - g, z1 + g * 0.6, d2), f.at(a, z1, d2), f.at(a, z1 - drop - 0.1, d)])
        m.face([f.at(b + g, z1 + g * 0.6, d2), f.at(b + g, z1 - drop, d + g), f.at(b, z1 - drop - 0.1, d), f.at(b, z1, d2)])
      }
    }
    z = z1
  })
}

/** Cross flower on a curved foot, as it stands in rows on every sloping edge here. About `h` high. */
const finial = (h: number, p: Paint): Part =>
  once(`finial ${h} ${JSON.stringify(p)}`, () => {
    const q = new Part(),
      m = q.m,
      foot = both(
        [
          [-0.36 * h, -0.04],
          [-0.17 * h, 0.12 * h],
          [-0.05 * h, 0.44 * h],
        ],
        2,
        0.09,
      )
    ribs(m, front(), foot, 0.08, -0.05, 0.05, p, true)
    box(m, [0, 0, -0.1], 0.1, 0.1, 0.1 + h * 0.92)
    box(m, [0, 0, h * 0.6], h * 0.46, 0.13, h * 0.15, 0, undefined, true)
    box(m, [0, 0, h * 0.6], 0.13, h * 0.4, h * 0.15, 0, undefined, true)
    box(m, [0, 0, h * 0.86], h * 0.21, h * 0.21, h * 0.14, Math.PI / 4, undefined, true)
    return q
  })
/** Pinnacle on its own centre: square shaft with a small gable on every side, crocketed spire, finial. `h` is the whole height. */
export function pinnacle(h: number, w: number, fine: boolean, p: Paint = BLACK): Part {
  return once(`pinnacle ${h.toFixed(2)} ${w} ${fine} ${JSON.stringify(p)}`, () => {
    const q = new Part(),
      m = q.m,
      a = w / 2,
      z = h * 0.26,
      tip = h * 0.93
    m.paint(p)
    if (!fine) {
      for (let i = 0; i < 4; i++) {
        const t = (i * Math.PI) / 2,
          c = Math.cos(t),
          s = Math.sin(t),
          P = (x: number, y: number, v: number): V3 => [x * c - y * s, x * s + y * c, v]
        m.face([P(-a, -a, 0), P(a, -a, 0), P(0, 0, h)])
      }
      return q
    }
    box(m, [0, 0, 0], w, w, z)
    box(m, [0, 0, z - 0.07], w * 1.22, w * 1.22, 0.1, 0, undefined, true)
    lathe(
      m,
      [0, 0, z - w * 0.95],
      [
        [w * 0.66, 0],
        [w * 0.92, w * 0.22],
        [w * 0.72, w * 0.36],
        [w * 0.74, w * 0.42],
        [w * 0.98, w * 0.68],
        [w * 0.72, w * 0.84],
      ],
      8,
    )
    for (let i = 0; i < 4; i++) {
      const t = (i * Math.PI) / 2,
        c = Math.cos(t),
        s = Math.sin(t),
        P = (x: number, y: number, v: number): V3 => [x * c - y * s, x * s + y * c, v],
        g = a * 1.12,
        b = a * 0.8,
        e0 = 0.055
      m.face([P(-g, -g, z), P(g, -g, z), P(0, -g, z + w * 1.25)])
      m.face([P(-g, -g, z), P(0, -g, z + w * 1.25), P(0, 0, z + w * 1.25)])
      m.face([P(0, -g, z + w * 1.25), P(g, -g, z), P(0, 0, z + w * 1.25)])
      m.face([P(-b, -b, z), P(b, -b, z), P(e0, -e0, tip), P(-e0, -e0, tip)])
      const n = Math.max(4, Math.round((tip - z) / 0.36))
      for (let k = 1; k < n; k++) {
        // a curled leaf at every step of the edge: a knob on the corner, pointed above and below
        const f = k / n,
          r = b * (1 - f) + e0 * f + 0.02,
          v = z + (tip - z) * f,
          e = 0.055 + w * 0.13 * (1 - f * 0.55),
          x = -r - e * 0.35,
          q = [P(x - e, x - e * 0.2, v), P(x + e * 0.3, x - e, v), P(x + e, x + e * 0.2, v), P(x - e * 0.3, x + e, v)]
        for (let j = 0; j < 4; j++) {
          m.face([q[j], q[(j + 1) % 4], P(x - e * 0.5, x - e * 0.5, v + e * 1.1)])
          m.face([q[(j + 1) % 4], q[j], P(x + e * 0.2, x + e * 0.2, v - e * 1.3)])
        }
      }
    }
    // the flower on the tip: two rings of leaves
    lathe(
      m,
      [0, 0, tip - w * 0.45],
      [
        [0.05, 0],
        [w * 0.5, w * 0.16],
        [w * 0.44, w * 0.3],
        [0.07, w * 0.36],
        [0.06, w * 0.6],
        [w * 0.34, w * 0.72],
        [w * 0.3, w * 0.84],
        [0.05, w * 0.9],
        [0, h - tip + w * 0.45],
      ],
      6,
    )
    return q
  })
}

/** Openwork parapet along a line on a wall: two rails, between them a row of rings with curved arms inside, flowers on top.
 *  The line may rise; the ends are cut upright, so that a rising piece fits against the shafts beside it. */
export function openwork(
  out: Part,
  f: Face,
  a: V2,
  b: V2,
  fine: boolean,
  o: {
    h?: number
    thick?: number
    p?: Paint
    buds?: number
    relief?: boolean
    pitch?: number
    arms?: number
    gap?: number
    /** Where two bands cross: how far the lower and the upper rail run on past a and past b. */ ends?: [number, number, number, number]
    /** The filling only from here to there. */ span?: [number, number]
  } = {},
) {
  const h = o.h ?? 1.15,
    th = o.thick ?? 0.2,
    p = o.p ?? BLACK,
    L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    c = (b[0] - a[0]) / L,
    k = (b[1] - a[1]) / L,
    // height measured straight up
    up = h / c,
    along: V3 = [f.t[0] * c + f.b[0] * k, f.t[1] * c + f.b[1] * k, f.t[2] * c + f.b[2] * k],
    see = !o.relief,
    m = out.m,
    lean = new Face(f.at(a[0], a[1], 0), f.n, along)
  lean.b = f.b
  if (!fine) {
    // from afar the holes blend with the stone: one closed band, a little paler
    lean.panel(m, 0, 0, L, up, th + 0.1, p === BLACK ? SOOT : p)
    if (see) m.face([lean.at(L, 0, 0), lean.at(0, 0, 0), lean.at(0, up, 0), lean.at(L, up, 0)])
    if (o.buds) m.face([lean.at(0, up, 0), lean.at(L, up, 0), lean.at(L, up, th), lean.at(0, up, th)].reverse())
    return
  }
  const [a0, a1, b0, b1] = (o.ends ?? [0, 0, 0, 0]).map(x => x / c)
  for (const [v0, v1, d, u0, u1] of [
    [0, up * 0.15, 0.06, -a0, L + b0],
    [up * 0.84, up, 0.09, -a1, L + b1],
  ]) {
    lean.block(m, u0, v0, u1, v1, see ? -d : 0, th + d, p)
    if (see) m.face([lean.at(u1, v0, -d), lean.at(u0, v0, -d), lean.at(u0, v1, -d), lean.at(u1, v1, -d)])
  }
  const [x0, x1] = o.span ?? [a[0], b[0]],
    n = Math.max(1, Math.round((x1 - x0) / c / (o.pitch ?? h * 0.84))),
    s = (x1 - x0) / c / n,
    arms = o.arms ?? 3,
    one = once(
      `openwork ${JSON.stringify([s, h, th, p, see, arms, f.n, along].map(v => (typeof v === 'number' ? +v.toFixed(3) : v)))}`,
      () => {
        const q = new Part(),
          g = new Face([0, 0, 0], f.n, along),
          r = h * 0.34,
          e = s / 2,
          list: Rib[] = [ringRib(0, 0, r + 0.02, 14, 0.1)]
        for (let i = 0; i < arms; i++) {
          // an arm that swings out from the middle and thickens like a drop
          const t0 = (i / arms) * 2 * Math.PI + 0.5
          list.push({
            p: Array.from({ length: 5 }, (_, j): V2 => {
              const t = j / 4,
                w = t0 + t * (arms === 3 ? 2.1 : 1.35)
              return [Math.cos(w) * r * t ** 0.8, Math.sin(w) * r * t ** 0.8]
            }),
            w: 0.095,
          })
        }
        // small cusps in the corners between two rings
        for (const x of [-1, 1])
          for (const y of [-1, 1])
            list.push({
              p: [
                [x * e, y * h * 0.36],
                [x * (e - 0.02), y * h * 0.2],
                [x * r * 0.93, y * h * 0.1],
              ],
              w: 0.07,
            })
        ribs(q.m, g, list, 0.085, see ? 0.03 : 0, see ? th - 0.02 : th, p, see)
        return q
      },
    )
  for (let i = 0; i < n; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.5)) / n
    out.put(one, f.at(x, a[1] + ((x - a[0]) * k) / c + up * 0.495, 0))
  }
  if (o.buds) {
    const turn = Math.atan2(f.t[1], f.t[0]),
      w = b[0] - a[0],
      j = Math.max(1, Math.round(w / (o.gap ?? 0.85)))
    for (let i = 0; i < j; i++) {
      const u = (i + 0.5) / j
      out.put(finial(o.buds * 1.25, p), f.at(a[0] + w * u, a[1] + (b[1] - a[1]) * u + up, th / 2), turn)
    }
  }
}

/** Vertical blind tracery: `n` narrow fields between ribs, each closed by a small pointed arch. */
export function blind(m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, n: number, p: Paint = TRIM, d = 0.12, d0 = 0) {
  const s = (u1 - u0) / n,
    l: Rib[] = []
  for (let i = 0; i <= n; i++)
    l.push({
      p: [
        [u0 + i * s, v0],
        [u0 + i * s, v1],
      ],
    })
  for (let i = 0; i < n; i++) l.push({ p: shift(archLine(s, s * 0.9, 1, 3), u0 + (i + 0.5) * s, v1 - s * 1.05) })
  ribs(m, f, l, 0.11, d0, d0 + d, p)
}

/** Iron rod with a ball, cross bars and a weathercock, `h` high. */
export function vane(h: number, p: Paint = GUTTER, bars = 3): Part {
  return once(`vane ${h} ${bars}`, () => {
    const q = new Part(),
      m = q.m
    lathe(
      m,
      [0, 0, 0],
      [
        [0.34, 0],
        [0.13, h * 0.2],
        [0.09, h * 0.3],
        [0.27, h * 0.34],
        [0.3, h * 0.38],
        [0.22, h * 0.43],
        [0.055, h * 0.45],
        [0.045, h * 0.9],
      ],
      8,
      p,
    )
    for (let i = 0; i < bars; i++) {
      const z = h * (0.54 + i * 0.1),
        r = 0.58 - i * 0.1
      for (const t of [0, 1])
        tube(
          m,
          t
            ? [
                [0, -r, z],
                [0, r, z],
              ]
            : [
                [-r, 0, z],
                [r, 0, z],
              ],
          0.03,
          4,
          IRON,
        )
    }
    const g = front(0, h * 0.88),
      cock: V2[] = [
        [-0.4, 0.3],
        [-0.12, 0.12],
        [0.02, 0],
        [0.2, 0.12],
        [0.28, 0.34],
        [0.42, 0.38],
        [0.3, 0.52],
        [0.18, 0.46],
        [0.05, 0.26],
        [-0.14, 0.32],
        [-0.3, 0.56],
        [-0.46, 0.5],
      ]
    m.face(
      cock.map(c => g.at(c[0], c[1], 0.02)),
      p,
    )
    m.face(cock.map(c => g.at(c[0], c[1], -0.02)).reverse())
    return q
  })
}

/** Straight-edged recess, `d` deep, with things set into its back. */
export function recess(w: number, h: number, d: number, back: Paint, fine: boolean, inner: readonly Hole[] = [], trim: Paint = TRIM): Win {
  const part = new Part(),
    f = front(),
    ring = rect(-w / 2, 0, w / 2, h)
  if (!fine) return { part, ring, far: ring, glass: back }
  run(
    part.m,
    f,
    [...ring].reverse(),
    [
      [-d, 0],
      [-0.04, 0],
      [0.03, 0.05],
      [0.03, 0.12],
      [0, 0.14],
    ],
    trim,
    true,
  )
  plate(part, f, ring, back, inner, fine, -d)
  return { part, ring, far: ring, glass: back }
}
/** S-shaped gable over an arch: from its feet at ±w/2 up to a tip at height h. */
export function ogee(w: number, h: number, n = 7): V2[] {
  const l = Array.from({ length: n + 1 }, (_, i): V2 => {
    const t = i / n,
      s = 1 - t,
      a = 3 * s * s * t,
      b = 3 * s * t * t
    return [-(w / 2) * (s * s * s + a) - 0.03 * w * b, h * (a * 0.52 + b * 0.6 + t * t * t)]
  })
  return [
    ...l,
    ...l
      .slice(0, -1)
      .reverse()
      .map(q => [-q[0], q[1]] as V2),
  ]
}
/** Leaves along the outside of a line on a wall, `s` big and about `gap` apart. */
export function crockets(m: Mesh, f: Face, line: readonly V2[], s: number, gap: number, p: Paint, d = 0.1) {
  m.paint(p)
  let left = gap * 0.5
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
      n: V2 = [-t[1], t[0]]
    for (; left < L; left += gap) {
      const c: V2 = [a[0] + t[0] * left, a[1] + t[1] * left],
        P = (x: number, y: number, z: number): V3 => f.at(c[0] + t[0] * x * s + n[0] * y * s, c[1] + t[1] * x * s + n[1] * y * s, d + z * s)
      // a curled leaf: a stem that widens into a knob
      const tip = P(0, 1, 0.1)
      const r = [P(-0.35, 0, 0.35), P(0.35, 0, 0.35), P(0.35, 0, -0.35), P(-0.35, 0, -0.35)],
        k = [P(-0.4, 0.7, 0.4), P(0.4, 0.7, 0.4), P(0.4, 0.7, -0.4), P(-0.4, 0.7, -0.4)]
      for (let j = 0; j < 4; j++) {
        const o = (j + 1) % 4
        m.face([r[j], r[o], k[o], k[j]])
        m.face([k[j], k[o], tip])
      }
    }
    left -= L
  }
}
/** Ogee gable with leaves and a cross flower on its tip, standing out of the wall. */
export function hood(out: Part, f: Face, u: number, v: number, w: number, h: number, p: Paint, fine: boolean, s = 0.24, d = 0.22) {
  const l = shift(ogee(w, h, fine ? 7 : 3), u, v)
  if (!fine) {
    ribs(out.m, f, [{ p: l }], 0.22, 0, d, p)
    return
  }
  run(
    out.m,
    f,
    l,
    [
      [0, -0.1],
      [d * 0.7, -0.08],
      [d, 0.02],
      [d, 0.1],
      [d * 0.6, 0.16],
      [0, 0.18],
    ],
    p,
  )
  crockets(out.m, f, offset(l, 0.12), s, s * 2.6, p, d * 0.6)
  const q = f.at(u, v + h, d * 0.5)
  lathe(
    out.m,
    q,
    [
      [s * 0.3, -s * 0.6],
      [s * 0.3, s * 0.8],
      [s * 1.15, s * 1.2],
      [s * 1.0, s * 1.6],
      [s * 0.35, s * 1.8],
      [s * 0.3, s * 2.4],
      [s * 0.75, s * 2.8],
      [0, s * 3.4],
    ],
    7,
  )
}
/** Square shaft that climbs a wall and carries a pinnacle: from z0 to z1, tip at z2. Its middle stands `d` in front of the wall. */
export function spire(
  out: Part,
  f: Face,
  u: number,
  d: number,
  w: number,
  z0: number,
  z1: number,
  z2: number,
  p: Paint,
  fine: boolean,
  dark: Paint = BLACK,
) {
  const q = f.at(u, z0, d),
    turn = Math.atan2(f.t[1], f.t[0])
  box(out.m, q, w, w, z1 - z0, turn, p)
  if (fine && p !== STONE)
    for (let z = z0 + 1.6; z < z1 - 0.5; z += 2.4) box(out.m, [q[0], q[1], z], w * 1.14, w * 1.14, 0.09, turn, dark, true)
  out.put(pinnacle(z2 - z1, w * 0.86, fine, dark), [q[0], q[1], z1], turn)
}
/** Statue on a console under a small canopy, against a wall. */
export function saint(out: Part, f: Face, u: number, v: number, h: number, d: number, seed: number, p: Paint, fine: boolean) {
  if (!fine) return
  const m = out.m,
    q = f.at(u, v, d)
  lathe(
    m,
    [q[0], q[1], v - h * 0.3],
    [
      [0.04, 0],
      [h * 0.1, h * 0.08],
      [h * 0.09, h * 0.14],
      [h * 0.19, h * 0.24],
      [h * 0.19, h * 0.3],
    ],
    8,
    p,
  )
  out.put(figure({ h, p, seed, arms: 'down' }, fine), q, Math.atan2(f.t[1], f.t[0]))
  // canopy: a small crown of gables with a slim tower on it
  const t = Math.atan2(f.t[1], f.t[0])
  lathe(
    m,
    [q[0], q[1], v + h * 1.1],
    [
      [h * 0.1, 0],
      [h * 0.17, h * 0.05],
      [h * 0.17, h * 0.16],
      [h * 0.08, h * 0.2],
    ],
    6,
    p,
  )
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3,
      x = q[0] + Math.cos(a) * h * 0.155,
      y = q[1] + Math.sin(a) * h * 0.155
    lathe(
      m,
      [x, y, v + h * 1.08],
      [
        [h * 0.028, 0],
        [h * 0.028, h * 0.2],
        [0, h * 0.36],
      ],
      4,
    )
  }
  out.put(pinnacle(h * 0.98, h * 0.14, true, p), [q[0], q[1], v + h * 1.24], t)
}
/** Low steps in front of a door: `n` steps from the ground up to z1, each `r` high, the top one from u0 to u1 and `d` deep. */
export function steps(out: Part, f: Face, u0: number, u1: number, z1: number, n: number, d: number, p: Paint, r = 0.16) {
  for (let i = n - 1; i >= 0; i--) {
    const e = i * 0.34,
      z = z1 - i * r
    f.block(out.m, u0 - e, z - (i === n - 1 ? 0.8 : r), u1 + e, z, 0, d + e, p)
    f.block(out.hit, u0 - e, z - 0.8, u1 + e, z, 0, d + e, 'plain')
  }
}
