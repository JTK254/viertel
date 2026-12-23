// Building blocks for hand-made geometry. Everything here works in map coordinates: x east, y north, z up, metres.
import { add, cross, dot, Mesh, unit, type Paint, type V2, type V3 } from './mesh.ts'

/** Small repeatable random generator: the same seed always builds the same house. */
export function random(seed: number | string) {
  let h = 2166136261
  if (typeof seed === 'string') for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  else h ^= seed * 2654435761
  h >>>= 0
  const r = () => {
    h = (h + 0x6d2b79f5) | 0
    let t = Math.imul(h ^ (h >>> 15), 1 | h)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return Object.assign(r, {
    range: (a: number, b: number) => a + (b - a) * r(),
    pick: <T>(l: readonly T[]) => l[Math.floor(r() * l.length)],
    /** Picks by weight: weighted([['a', 3], ['b', 1]]) gives 'a' three times out of four. */
    weighted: <T>(l: readonly (readonly [T, number])[]) => {
      let k = r() * l.reduce((s, e) => s + e[1], 0)
      for (const e of l) if ((k -= e[1]) < 0) return e[0]
      return l[l.length - 1][0]
    },
    chance: (p: number) => r() < p,
  })
}
export type Random = ReturnType<typeof random>

/** A wall as a sheet of paper: u runs right, v up, d out of the wall (towards the street). */
export class Face {
  o: V3
  t: V3
  n: V3
  b: V3
  constructor(o: V3, n: V3, t: V3 = unit([-n[1], n[0], 0])) {
    this.o = o
    this.n = n
    this.t = t
    this.b = cross(n, t)
  }
  at(u: number, v: number, d = 0): V3 {
    const { o, t, n, b } = this
    return [o[0] + t[0] * u + b[0] * v + n[0] * d, o[1] + t[1] * u + b[1] * v + n[1] * d, o[2] + t[2] * u + b[2] * v + n[2] * d]
  }
  uv(p: V3): V2 {
    const q: V3 = [p[0] - this.o[0], p[1] - this.o[1], p[2] - this.o[2]]
    return [dot(q, this.t), dot(q, this.b)]
  }
  /** Flat panel standing `d` in front of the wall. */
  panel(m: Mesh, u0: number, v0: number, u1: number, v1: number, d: number, p?: Paint) {
    m.face([this.at(u0, v0, d), this.at(u1, v0, d), this.at(u1, v1, d), this.at(u0, v1, d)], p)
  }
  /** Box stuck to the wall between depths d0 (inner) and d1 (outer). */
  block(m: Mesh, u0: number, v0: number, u1: number, v1: number, d0: number, d1: number, p?: Paint) {
    if (p) m.paint(p)
    const a = (u: number, v: number, d: number) => this.at(u, v, d)
    m.face([a(u0, v0, d1), a(u1, v0, d1), a(u1, v1, d1), a(u0, v1, d1)])
    m.face([a(u0, v0, d0), a(u0, v0, d1), a(u0, v1, d1), a(u0, v1, d0)])
    m.face([a(u1, v0, d1), a(u1, v0, d0), a(u1, v1, d0), a(u1, v1, d1)])
    m.face([a(u0, v1, d1), a(u1, v1, d1), a(u1, v1, d0), a(u0, v1, d0)])
    m.face([a(u0, v0, d0), a(u1, v0, d0), a(u1, v0, d1), a(u0, v0, d1)])
  }
}

/** Box standing on `at` (centre of its underside), turned counter-clockwise by `turn` radians. The underside is left out unless `bottom`. */
export function box(m: Mesh, at: V3, w: number, d: number, h: number, turn = 0, p?: Paint, bottom = false) {
  if (p) m.paint(p)
  const c = Math.cos(turn),
    s = Math.sin(turn),
    q = (x: number, y: number, z: number): V3 => [at[0] + x * c - y * s, at[1] + x * s + y * c, at[2] + z],
    x = w / 2,
    y = d / 2
  m.face([q(-x, -y, 0), q(x, -y, 0), q(x, -y, h), q(-x, -y, h)])
  m.face([q(x, -y, 0), q(x, y, 0), q(x, y, h), q(x, -y, h)])
  m.face([q(x, y, 0), q(-x, y, 0), q(-x, y, h), q(x, y, h)])
  m.face([q(-x, y, 0), q(-x, -y, 0), q(-x, -y, h), q(-x, y, h)])
  m.face([q(-x, -y, h), q(x, -y, h), q(x, y, h), q(-x, y, h)])
  if (bottom) m.face([q(-x, y, 0), q(x, y, 0), q(x, -y, 0), q(-x, -y, 0)])
}

/** Upright prism over a counter-clockwise outline, with a lid. */
export function prism(m: Mesh, ring: readonly V2[], z0: number, z1: number, p?: Paint, lid: Paint | false = p ?? 'plain') {
  if (p) m.paint(p)
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length]
    m.face([
      [a[0], a[1], z0],
      [b[0], b[1], z0],
      [b[0], b[1], z1],
      [a[0], a[1], z1],
    ])
  }
  if (lid !== false)
    m.face(
      ring.map(q => [q[0], q[1], z1] as V3),
      p ? lid : undefined,
    )
}

/** Turned solid: `profile` lists [radius, height] from bottom to top. Lamp posts, vases, domes, columns. Gentle bends are smooth, sharp ones stay edges. */
export function lathe(m: Mesh, at: V3, profile: readonly V2[], sides = 12, p?: Paint, from = 0, to = Math.PI * 2) {
  if (p) m.paint(p)
  const full = Math.abs(to - from - Math.PI * 2) < 1e-6,
    slope = (i: number): V2 | null => {
      if (i < 0 || i + 1 >= profile.length) return null
      const [a, b] = [profile[i], profile[i + 1]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1])
      return l < 1e-6 ? null : [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]
    },
    blend = (a: V2, b: V2 | null): V2 => {
      if (!b || a[0] * b[0] + a[1] * b[1] < 0.72) return a
      const x = a[0] + b[0],
        y = a[1] + b[1],
        l = Math.hypot(x, y)
      return [x / l, y / l]
    }
  for (let i = 0; i + 1 < profile.length; i++) {
    // a sheet per segment keeps profile edges crisp
    const [r0, z0] = profile[i],
      [r1, z1] = profile[i + 1],
      l = Math.hypot(r1 - r0, z1 - z0)
    if (l < 1e-6) continue
    const me = slope(i)!,
      N = [blend(me, slope(i - 1)), blend(me, slope(i + 1))],
      rm = Math.max(r0, r1),
      v0 = profile.slice(0, i).reduce((s, q, k) => s + Math.hypot(profile[k + 1][0] - q[0], profile[k + 1][1] - q[1]), 0)
    m.sheet(2, sides + 1, (r, c) => {
      const a = from + (to - from) * (full && c === sides ? 0 : c / sides),
        R = r ? r1 : r0,
        x = Math.cos(a),
        y = Math.sin(a)
      return {
        p: [at[0] + x * R, at[1] + y * R, at[2] + (r ? z1 : z0)],
        n: [x * N[r][0], y * N[r][0], N[r][1]],
        u: (c / sides) * (to - from) * rm,
        v: v0 + (r ? l : 0),
      }
    })
  }
}

/** Round tube along a path: rails, pipes, branches. `r` may shrink along the way. */
export function tube(m: Mesh, path: readonly V3[], r: number | ((i: number) => number), sides = 6, p?: Paint, caps = false) {
  if (p) m.paint(p)
  if (path.length < 2) return
  const R = typeof r === 'number' ? () => r : r,
    dir = path.map((_, i) => unit(add(path[Math.min(i + 1, path.length - 1)], path[Math.max(i - 1, 0)], -1)))
  let side = unit(cross(dir[0], Math.abs(dir[0][2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])),
    len = 0
  const frames = path.map((q, i) => {
    if (i) len += Math.hypot(q[0] - path[i - 1][0], q[1] - path[i - 1][1], q[2] - path[i - 1][2])
    side = unit(add(side, dir[i], -dot(side, dir[i])))
    return { q, s: side, up: cross(side, dir[i]), len }
  })
  m.sheet(
    path.length,
    sides + 1,
    (i, c) => {
      const f = frames[i],
        a = -(c / sides) * Math.PI * 2,
        x = Math.cos(a),
        y = Math.sin(a),
        n: V3 = [f.s[0] * x + f.up[0] * y, f.s[1] * x + f.up[1] * y, f.s[2] * x + f.up[2] * y]
      return { p: add(f.q, n, R(i)), n, u: (c / sides) * Math.PI * 2 * R(i), v: f.len }
    },
    false,
  )
  if (caps)
    for (const e of [0, path.length - 1]) {
      const f = frames[e],
        ring = Array.from({ length: sides }, (_, c) => {
          const a = (c / sides) * Math.PI * 2,
            x = Math.cos(a),
            y = Math.sin(a)
          return add(f.q, [f.s[0] * x + f.up[0] * y, f.s[1] * x + f.up[1] * y, f.s[2] * x + f.up[2] * y], R(e))
        })
      m.face(e ? ring.reverse() : ring)
    }
}

/** Offsets for a mitred moulding: how far each path point moves per metre of projection to the right of travel. */
export function mitres(path: readonly V2[], closed: boolean): V2[] {
  const n = path.length,
    nor = (i: number): V2 | null => {
      const a = path[(i + n) % n],
        b = path[(i + 1 + n) % n],
        l = Math.hypot(b[0] - a[0], b[1] - a[1])
      return l < 1e-6 ? null : [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]
    }
  return path.map((_, i) => {
    let a = closed || i > 0 ? nor(i - 1) : null,
      b = closed || i < n - 1 ? nor(i) : null
    a ??= b
    b ??= a
    if (!a || !b) return [0, 0]
    const x = a[0] + b[0],
      y = a[1] + b[1],
      k = x * a[0] + y * a[1]
    return k < 0.35 ? b : [x / k, y / k]
  })
}

/** Runs a profile of [projection, height] points along a path. Projection points to the right of travel, which is
 *  outward for a counter-clockwise outline. Corners are mitred. Cornices, string courses, kerbs, gutters, copings. */
export function sweep(m: Mesh, path: readonly (V2 | V3)[], profile: readonly V2[], z: number, p?: Paint, closed = false, caps = true) {
  if (p) m.paint(p)
  const n = path.length,
    off = mitres(
      path.map(q => [q[0], q[1]] as V2),
      closed,
    ),
    at = (i: number, k: number): V3 => {
      const q = path[i % n],
        o = off[i % n],
        [d, h] = profile[k]
      return [q[0] + o[0] * d, q[1] + o[1] * d, (q.length > 2 ? (q as V3)[2] : 0) + z + h]
    }
  for (let i = 0; i < (closed ? n : n - 1); i++)
    for (let k = 0; k + 1 < profile.length; k++) m.face([at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1)])
  if (caps && !closed && profile.length > 2) {
    m.face(profile.map((_, k) => at(0, k)).reverse())
    m.face(profile.map((_, k) => at(n - 1, k)))
  }
}

/** Flat ribbon lying on the ground, `w` wide, centred on the path. */
export function ribbon(m: Mesh, path: readonly V3[], w: number, p?: Paint, lift = 0, turn = false) {
  if (p) m.paint(p)
  const off = mitres(
    path.map(q => [q[0], q[1]] as V2),
    false,
  )
  let len = 0,
    prev = [0, 0]
  path.forEach((q, i) => {
    if (i) len += Math.hypot(q[0] - path[i - 1][0], q[1] - path[i - 1][1])
    const o = off[i],
      h = w / 2,
      a = m.vert(q[0] - o[0] * h, q[1] - o[1] * h, q[2] + lift, 0, 0, 1, turn ? h : len, turn ? len : h),
      b = m.vert(q[0] + o[0] * h, q[1] + o[1] * h, q[2] + lift, 0, 0, 1, turn ? -h : len, turn ? len : -h)
    if (i) {
      m.tri(prev[1], b, a)
      m.tri(prev[1], a, prev[0])
    }
    prev = [a, b]
  })
}

/** Compass bearing (0 north, 90 east) to the counter-clockwise angle used by `turn`: a thing modelled facing south (−y) then faces that way. */
export const facing = (bearing: number) => Math.PI - (bearing * Math.PI) / 180
export const compass = (n: V3 | V2) => ((Math.atan2(n[0], n[1]) * 180) / Math.PI + 360) % 360
