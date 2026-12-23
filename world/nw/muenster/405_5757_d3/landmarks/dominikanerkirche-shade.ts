// Soot, rain and the soft shadow in corners. The front looks north-west and is hardly ever in the sun; without this its relief would
// vanish. Everything here only darkens colours a little, corner by corner; the shapes stay as they are.
import { axes, dot, Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { matDef, mix, type Colour } from '../../../../../kit/materials.ts'
import { Face, mitres, random } from '../../../../../kit/shapes.ts'

/** A material with its own colour, never just a name. */
export type Coat = Exclude<Paint, string>
const N = 64
const table = (() => {
  const r = random('soot')
  return Array.from({ length: N * N }, () => r())
})()
/** Smooth noise from 0 to 1, about one hill per unit. */
export function noise(x: number, y: number): number {
  const i = Math.floor(x),
    j = Math.floor(y),
    s = (t: number) => t * t * (3 - 2 * t),
    a = s(x - i),
    b = s(y - j),
    T = (p: number, q: number) => table[(((q % N) + N) % N) * N + (((p % N) + N) % N)]
  return (T(i, j) * (1 - a) + T(i + 1, j) * a) * (1 - b) + (T(i, j + 1) * (1 - a) + T(i + 1, j + 1) * a) * b
}
/** Old wall: broad clouds and faint streaks of rain, `amount` is how much darker the darkest places are. */
export const grime = (u: number, v: number, amount = 0.2) =>
  1 - amount * (0.55 * noise(u * 0.55 + 7, v * 0.5) + 0.25 * noise(u * 1.9, v * 1.3 + 20) + 0.2 * noise(u * 4.1 + 3, v * 0.35 + 9))
/** Darkness in a corner that is `d` away: 1 far off, 1 − k right in it. */
export const corner = (d: number, k = 0.34, reach = 0.2) => 1 - k * Math.exp(-Math.max(0, d) / reach)

export type Shade = (u: number, v: number) => number
/** Lines of the net between a and b: every hard edge exactly, a few more close to it, and never more than `step` apart. `joints` are
 *  cut exactly too, but need nothing close to them. */
const cuts = (
  a: number,
  b: number,
  hard: readonly number[],
  soft: readonly number[],
  step: number,
  joints: readonly number[] = [],
): number[] => {
  const inside = (l: readonly number[]) => l.filter(e => e > a + 0.01 && e < b - 0.01),
    all = [a, b, ...inside(hard), ...inside(joints)].sort((x, y) => x - y).filter((x, i, l) => !i || x - l[i - 1] > 1e-4)
  for (const e of [a, b, ...inside(hard), ...soft])
    for (const o of [0, 0.08, 0.22, 0.5])
      for (const x of [e - o, e + o]) if (x > a && x < b && all.every(y => Math.abs(y - x) > 0.05)) all.push(x)
  all.sort((x, y) => x - y)
  return all.flatMap((x, i) => {
    if (!i) return [x]
    const last = all[i - 1],
      n = Math.ceil((x - last) / step)
    return Array.from({ length: n }, (_, k) => last + ((x - last) * (k + 1)) / n)
  })
}
type Box = readonly [number, number, number, number]

/** The kit draws dressed stone as six courses with three blocks each, over and over. This finds the same joints again, so that every
 *  block of the wall can have a colour of its own: no two stones from the quarry are alike, and a repeated pattern looks like wallpaper. */
const COURSES = 6
const hash = (x: number, y: number, s: number) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453
  return v - Math.floor(v)
}
const COURSE = Array.from({ length: COURSES }, (_, r) => ({
  cuts: [0, 0.24 + hash(r, 1, 5) * 0.16, 0.58 + hash(r, 2, 5) * 0.16],
  shift: hash(r, 3, 5),
}))
const mod = (a: number, n: number) => ((a % n) + n) % n
/** Sandstone of the Baumberge and what the weather made of it: grey, rusty, bleached, brown. [colour, how much of it, up to which draw] */
const STONES: readonly [Colour, number, number][] = [
  ['#aaa394', 0.3, 0.17],
  ['#d79f63', 0.2, 0.32],
  ['#f6ebd4', 0.3, 0.45],
  ['#97795a', 0.24, 0.55],
]
/** Colour of one block: a number for the course and one for the place in it. */
const block = (p: Coat, r: number, c: number): Coat => {
  const T = (a: number, b: number) => table[mod(a, N) * N + mod(b, N)],
    draw = T(r * 3 + 1, c * 5 + 2),
    s = STONES.find(q => draw < q[2]),
    tint = p.tint ?? matDef(p.mat).tint
  return { ...p, tint: s ? mix(tint, s[0], s[1]) : tint, k: (p.k ?? 1) * (0.93 + 0.12 * T(r * 5 + 7, c * 3 + 11)) }
}
/** A field of wall as a fine net whose knots can be darkened. `holes` are the rings of windows and niches in it, `skip` leaves out
 *  whole boxes [u0, v0, u1, v1] that something else covers. */
export function field(
  m: Mesh,
  f: Face,
  box: Box,
  p: Paint,
  ao: Shade,
  o: { u?: number[]; v?: number[]; step?: number; skip?: readonly Box[]; holes?: readonly V3[][]; d?: number } = {},
) {
  const [u0, v0, u1, v1] = box,
    d = o.d ?? 0,
    holes = (o.holes ?? []).map(ring => {
      const q = ring.map(v => f.uv(v)),
        us = q.map(v => v[0]),
        vs = q.map(v => v[1]),
        frame: Box = [Math.min(...us) - 0.07, Math.min(...vs) - 0.07, Math.max(...us) + 0.07, Math.max(...vs) + 0.07]
      return { ring, frame }
    }),
    gaps = [...(o.skip ?? []), ...holes.map(h => h.frame)],
    step = o.step ?? 0.6,
    us = cuts(
      u0,
      u1,
      gaps.flatMap(s => [s[0], s[2]]),
      o.u ?? [],
      step,
    ),
    vs = cuts(
      v0,
      v1,
      gaps.flatMap(s => [s[1], s[3]]),
      o.v ?? [],
      step,
    ),
    [t, b] = axes(f.n),
    first = m.verts,
    w = us.length,
    tone = (u: number, v: number) => Math.max(0.2, Math.min(1.12, ao(u, v))),
    stone = typeof p !== 'string' && p.mat === 'dressed' ? p : null
  if (stone) ashlar(m, f, box, stone, tone, t, b, gaps, o.u ?? [], o.v ?? [], step, d)
  m.paint(p)
  if (!stone) {
    for (const v of vs)
      for (const u of us) {
        const q = f.at(u, v, d)
        m.vert(q[0], q[1], q[2], f.n[0], f.n[1], f.n[2], dot(q, t), dot(q, b), tone(u, v))
      }
    for (let j = 0; j + 1 < vs.length; j++)
      for (let i = 0; i + 1 < w; i++) {
        const u = (us[i] + us[i + 1]) / 2,
          v = (vs[j] + vs[j + 1]) / 2
        if (gaps.some(s => u > s[0] && u < s[2] && v > s[1] && v < s[3])) continue
        const a = first + j * w + i
        m.tri(a, a + 1, a + w + 1)
        m.tri(a, a + w + 1, a + w)
      }
  }
  // the frame round each hole takes up every knot of the net, so that no light shines through the seam
  for (const { ring, frame } of holes) {
    const inU = us.filter(u => u > frame[0] + 1e-3 && u < frame[2] - 1e-3),
      inV = vs.filter(v => v > frame[1] + 1e-3 && v < frame[3] - 1e-3),
      out: V2[] = [
        [frame[0], frame[1]],
        ...inU.map((u): V2 => [u, frame[1]]),
        [frame[2], frame[1]],
        ...inV.map((v): V2 => [frame[2], v]),
        [frame[2], frame[3]],
        ...inU.map((u): V2 => [u, frame[3]]).reverse(),
        [frame[0], frame[3]],
        ...inV.map((v): V2 => [frame[0], v]).reverse(),
      ]
    m.face(
      // a hair wider than its gap: the blocks around it have other knots
      out.map(q =>
        f.at(q[0] + Math.sign(q[0] - (frame[0] + frame[2]) / 2) * 0.0015, q[1] + Math.sign(q[1] - (frame[1] + frame[3]) / 2) * 0.0015, d),
      ),
      undefined,
      [ring],
      q => {
        const [u, v] = f.uv(q)
        return tone(u, v)
      },
      f.n,
    )
  }
}
/** The same field course by course and block by block. */
function ashlar(
  m: Mesh,
  f: Face,
  [u0, v0, u1, v1]: Box,
  p: Coat,
  tone: Shade,
  t: V3,
  b: V3,
  gaps: readonly Box[],
  softU: readonly number[],
  softV: readonly number[],
  step: number,
  d: number,
) {
  const k = (p.uv ?? 1) / matDef('dressed').size,
    [a0, b0] = [dot(f.at(0, 0, d), t) * k, dot(f.at(0, 0, d), b) * k],
    [a1, b1] = [dot(f.at(1, 0, d), t) * k - a0, dot(f.at(0, 1, d), b) * k - b0],
    /** Whole numbers n for which (n + off) / per lies between the texture coordinates of two edges. */
    between = (x: number, y: number, per: number, off: number) => {
      const [lo, hi] = x < y ? [x, y] : [y, x],
        n: number[] = []
      for (let i = Math.ceil(lo * per - off); i <= hi * per - off; i++) n.push((i + off) / per)
      return n
    },
    vs = cuts(
      v0,
      v1,
      gaps.flatMap(s => [s[1], s[3]]),
      softV,
      step,
      between(b0 + v0 * b1, b0 + v1 * b1, COURSES, 0).map(x => (x - b0) / b1),
    ),
    rows = COURSE.map(({ cuts: c, shift }) =>
      cuts(
        u0,
        u1,
        gaps.flatMap(s => [s[0], s[2]]),
        softU,
        step,
        c.flatMap(x => between(a0 + u0 * a1, a0 + u1 * a1, 1, x - shift)).map(x => (x - a0) / a1),
      ),
    )
  for (let j = 0; j + 1 < vs.length; j++) {
    const v = (vs[j] + vs[j + 1]) / 2,
      r = Math.floor((b0 + v * b1) * COURSES),
      { cuts: c, shift } = COURSE[mod(r, COURSES)],
      us = rows[mod(r, COURSES)],
      // the courses have different knots along their joint, so each reaches a hair over the one below
      low = j ? vs[j] - 0.0015 : vs[j]
    let last = NaN
    const put = (u: number) => {
      for (const h of [low, vs[j + 1]]) {
        const q = f.at(u, h, d)
        m.vert(q[0], q[1], q[2], f.n[0], f.n[1], f.n[2], dot(q, t), dot(q, b), tone(u, h))
      }
    }
    for (let i = 0; i + 1 < us.length; i++) {
      const u = (us[i] + us[i + 1]) / 2,
        x = a0 + u * a1 + shift,
        id = Math.floor(x) * 3 + (mod(x, 1) >= c[2] ? 2 : mod(x, 1) >= c[1] ? 1 : 0)
      if (gaps.some(s => u > s[0] && u < s[2] && v > s[1] && v < s[3])) {
        last = NaN
        continue
      }
      if (id !== last) {
        m.paint(block(p, r, id))
        put(us[i])
        last = id
      }
      put(us[i + 1])
      const e = m.verts - 4
      m.tri(e, e + 2, e + 3)
      m.tri(e, e + 3, e + 1)
    }
  }
}
/** Pilaster, pedestal or slab in front of a wall: dim flanks and a shaded front, from depth d0 to d1. */
export function pier(m: Mesh, f: Face, box: Box, d0: number, d1: number, p: Coat, ao: Shade) {
  const [u0, v0, u1, v1] = box,
    at = (u: number, v: number, d: number) => f.at(u, v, d)
  m.paint({ ...p, k: 0.78 * (p.k ?? 1) })
  m.face([at(u0, v0, d0), at(u0, v0, d1), at(u0, v1, d1), at(u0, v1, d0)])
  m.face([at(u1, v0, d1), at(u1, v0, d0), at(u1, v1, d0), at(u1, v1, d1)])
  m.face([at(u0, v1, d1), at(u1, v1, d1), at(u1, v1, d0), at(u0, v1, d0)])
  m.face([at(u0, v0, d0), at(u1, v0, d0), at(u1, v0, d1), at(u0, v0, d1)])
  field(m, f, box, p, ao, { d: d1 })
}

/** How dark each step of a moulding is: what lies under a ledge gets little light, what faces down gets least. */
function dusk(profile: readonly V2[]): [number, number][] {
  const deep = profile.map(([d, h], i) => {
    let occ = 0
    for (let j = i + 1; j < profile.length; j++) {
      const out = profile[j][0] - d
      if (out > 0.02) occ = Math.max(occ, out / (Math.max(0, profile[j][1] - h) + 0.1))
    }
    return 1 - 0.4 * Math.min(1, occ * 0.55)
  })
  return profile.slice(1).map((b, i) => {
    const a = profile[i],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      down = Math.max(0, (b[0] - a[0]) / l),
      up = Math.max(0, (a[0] - b[0]) / l)
    const k = (1 - 0.32 * down) * (1 - 0.22 * up)
    return [deep[i] * k, deep[i + 1] * k]
  })
}
const net = (m: Mesh, at: (i: number, k: number) => V3, n: number, wrap: number, profile: readonly V2[], ks: [number, number][]) => {
  for (let i = 0; i < n; i++)
    for (let k = 0; k + 1 < profile.length; k++) {
      const j = wrap ? (i + 1) % wrap : i + 1,
        s = [ks[k][0], ks[k][0], ks[k][1], ks[k][1]]
      let c = 0
      m.face([at(i, k), at(j, k), at(j, k + 1), at(i, k + 1)], undefined, [], () => s[c++])
    }
}
/** Like `sweep` of the kit, a moulding along a path on the ground plan, with its shadows. */
export function cornice(m: Mesh, path: readonly V2[], profile: readonly V2[], z: number, p: Paint, closed = false, caps = true) {
  m.paint(p)
  const off = mitres(path, closed),
    at = (i: number, k: number): V3 => [path[i][0] + off[i][0] * profile[k][0], path[i][1] + off[i][1] * profile[k][0], z + profile[k][1]]
  net(m, at, closed ? path.length : path.length - 1, closed ? path.length : 0, profile, dusk(profile))
  if (caps && !closed && profile.length > 2) {
    m.face(profile.map((_, k) => at(0, k)).reverse())
    m.face(profile.map((_, k) => at(path.length - 1, k)))
  }
}
/** Like `mould` of the kit, a moulding along a line on a wall, with its shadows. */
export function trim(m: Mesh, f: Face, line: readonly V2[], profile: readonly V2[], p: Paint) {
  m.paint(p)
  const off = mitres(line, false),
    at = (i: number, k: number) => f.at(line[i][0] - off[i][0] * profile[k][1], line[i][1] - off[i][1] * profile[k][1], profile[k][0])
  net(m, at, line.length - 1, 0, profile, dusk(profile))
}
/** Darkens carving towards its ground: everything drawn since vertex `from`, by its distance from the plane of `f`. */
export function carve(m: Mesh, from: number, f: Face, high: number, k = 0.45) {
  for (let i = from; i < m.verts; i++) {
    const d = [0, 1, 2].reduce((s, a) => s + (m.pos[i * 3 + a] - f.o[a]) * f.n[a], 0),
      s = 1.06 - k * (1 - Math.max(0, Math.min(1, d / high)))
    for (let a = 0; a < 3; a++) m.col[i * 4 + a] = Math.min(255, m.col[i * 4 + a] * s)
  }
}
/** Scroll of a capital: a disc with a raised spiral, facing `n`. */
export function curl(m: Mesh, at: V3, n: V3, r: number, w: number, p: Paint, hand: 1 | -1 = 1, turns = 2.1) {
  const f = new Face(at, n),
    q: Paint = typeof p === 'string' ? { mat: p } : p,
    dark: Paint = { ...q, k: 0.74 },
    S = 18,
    P = (a: number, k: number, d: number) => f.at(Math.cos(a) * k * hand, Math.sin(a) * k, d)
  const put = (ring: V3[], c: Paint) => m.face(hand > 0 ? ring : ring.reverse(), c)
  for (let i = 0; i < S; i++) {
    const a = (i / S) * 6.2832,
      b = ((i + 1) / S) * 6.2832
    put([P(a, r, -w), P(b, r, -w), P(b, r, 0.012), P(a, r, 0.012)], { ...q, k: 0.86 })
    put([P(a, r, 0), P(b, r, 0), P(0, 0, 0)], dark)
  }
  const n1 = Math.round(turns * 13),
    rad = (t: number) => r * (1 - 0.8 * t ** 0.85),
    wide = (t: number) => r * (0.2 - 0.1 * t)
  for (let i = 0; i < n1; i++) {
    const t = i / n1,
      s = (i + 1) / n1,
      a = 1.2 - t * turns * 6.2832,
      b = 1.2 - s * turns * 6.2832,
      [r0, r1, q0, q1] = [rad(t), rad(s), rad(t) - wide(t), rad(s) - wide(s)],
      h = r * 0.16
    put([P(b, r1, h), P(a, r0, h), P(a, q0, h * 0.8), P(b, q1, h * 0.8)], { ...q, k: 1.04 })
    put([P(b, r1, 0), P(a, r0, 0), P(a, r0, h), P(b, r1, h)], { ...q, k: 0.8 })
    put([P(a, q0, 0), P(b, q1, 0), P(b, q1, h * 0.8), P(a, q0, h * 0.8)], { ...q, k: 0.7 })
  }
}
