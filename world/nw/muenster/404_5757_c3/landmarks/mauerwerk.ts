// Rough stone walls, shared by the old zoo buildings. The kit has no rubble masonry, so near walls get real stones:
// a wall is split again and again into uneven blocks, each with its own colour, a little proud of a dark wall that
// shows as the joint.
import { stoneWindow, type Opening, type StoneWindow } from '../../../../../kit/classical.ts'
import type { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, random } from '../../../../../kit/shapes.ts'

export type Box = { u0: number; u1: number; v0: number; v1: number }
export type Look = { joint: Paint; far: Paint; stones: Paint[]; row?: number; len?: number; thick?: [number, number]; seed?: number }

const stone = (tint: string): Paint => ({ mat: 'stone', tint })
export const TAN: Look = {
  joint: { mat: 'sett-small', tint: '#62563f' },
  far: { mat: 'rustic', tint: '#85704f' },
  stones: ['#94805d', '#83694a', '#6f573f', '#a08d69', '#7b614a', '#665543', '#8a6443', '#96886c', '#83745a', '#8d7a58'].map(stone),
}

/** A wall bent round a tower: u runs along the outside, d still points out. */
export function round(c: V3, r: number, from: number): Face {
  const f = new Face(c, [0, -1, 0])
  f.at = (u, v, d = 0) => {
    const a = from + u / r
    return [c[0] + Math.cos(a) * (r + d), c[1] + Math.sin(a) * (r + d), c[2] + v]
  }
  return f
}

/** The upper line of an opening from its left to its right spring: straight, a bow of height `rise`, or pointed. */
export function bow(w: number, h: number, rise: number, point = false, n = 10): V2[] {
  if (rise < 0.02)
    return [
      [-w / 2, h],
      [w / 2, h],
    ]
  if (point) {
    const R = (rise * rise + (w * w) / 4) / w,
      end = Math.asin(Math.min(1, rise / R)),
      half = Array.from({ length: n / 2 + 1 }, (_, i): V2 => {
        const a = (end * i) / (n / 2)
        return [-w / 2 + R - Math.cos(a) * R, h - rise + Math.sin(a) * R]
      })
    return [
      ...half,
      ...half
        .slice(0, -1)
        .reverse()
        .map((p): V2 => [-p[0], p[1]]),
    ]
  }
  const R = (rise * rise + (w * w) / 4) / (2 * rise),
    A = rise > w / 2 - 0.01 ? Math.PI / 2 : Math.asin(Math.min(1, w / 2 / R))
  return Array.from({ length: n + 1 }, (_, i): V2 => {
    const t = -A + (2 * A * i) / n
    return [Math.sin(t) * R, h - R + Math.cos(t) * R]
  })
}
/** The whole outline, counter-clockwise seen from outside. */
export const outline = (w: number, h: number, rise: number, point = false): V2[] => [
  [-w / 2, 0],
  [w / 2, 0],
  ...bow(w, h, rise, point).reverse(),
]

export type Gap = { u: number; v: number; w: number; h: number; arch: number; point?: boolean; rim?: number; sill?: number }
/** The rectangles of wall that an opening and its stone rim take up. */
export const clear = (list: Gap[]): Box[] =>
  list.flatMap(o => {
    const e = o.rim ?? 0.22,
      low = o.v - (o.sill === 0 ? 0 : 0.14),
      spring = o.v + o.h - (o.arch < 0.02 ? 0 : o.arch),
      parts: Box[] = [{ u0: o.u - o.w / 2 - e, u1: o.u + o.w / 2 + e, v0: low, v1: spring + (o.arch < 0.02 ? e : 0) }]
    if (o.arch >= 0.02) {
      const line = bow(o.w, o.h, o.arch, o.point, 16),
        rise = o.arch + e,
        n = rise > 0.5 ? 4 : 2
      for (let i = 0; i < n; i++) {
        // half width of the outer rim at this height
        const y = (rise * (i + 0.35)) / n,
          k = (y / rise) * o.arch,
          at = line.filter(p => p[1] <= o.v * 0 + o.h - o.arch + k + 1e-6 && p[0] <= 0).at(-1) ?? line[0],
          half = Math.max(0.12, -at[0] + e * 0.9)
        parts.push({ u0: o.u - half, u1: o.u + half, v0: spring + (rise * i) / n, v1: spring + (rise * (i + 1)) / n })
      }
    }
    return parts
  })

/** Lays stones over part of a wall. `free` are areas to keep clear, `top` cuts the stones off below a gable or a broken edge. */
export function rubble(m: Mesh, f: Face, w: Box, look: Look, free: Box[] = [], top?: (u: number) => number) {
  const r = random((look.seed ?? 1) + w.u1 * 13 + w.v1 * 7),
    H = look.row ?? 0.34,
    L = look.len ?? 0.66,
    [d0, d1] = look.thick ?? [0.02, 0.05],
    roof = top ?? (() => 1e9),
    lay = (c: Box) => {
      const g = 0.011,
        j = () => r.range(0, 0.032),
        q: [number, number][] = [
          [c.u0 + g + j(), c.v0 + g + j()],
          [c.u1 - g - j(), c.v0 + g + j()],
          [c.u1 - g - j(), Math.min(c.v1 - g - j(), roof(c.u1) - 0.01)],
          [c.u0 + g + j(), Math.min(c.v1 - g - j(), roof(c.u0) - 0.01)],
        ]
      if (q[2][1] - q[1][1] < 0.03 || q[3][1] - q[0][1] < 0.03 || q[1][0] - q[0][0] < 0.03) return
      const d = r.range(d0, d1),
        s = 0.016,
        cu = (c.u0 + c.u1) / 2,
        cv = (c.v0 + c.v1) / 2,
        low = q.map(p => f.at(p[0], p[1], 0)),
        up = q.map(p => f.at(p[0] + Math.sign(cu - p[0]) * s, p[1] + Math.sign(cv - p[1]) * s, d))
      m.paint(r.pick(look.stones))
      m.face(up)
      // the narrow sides are a few centimetres deep: tops only show below eye level, the rest only from close by
      for (let k = 0; k < 4; k++) if (cv < [6, 2.6, 1.8, 2.6][k]) m.face([low[k], low[(k + 1) % 4], up[(k + 1) % 4], up[k]])
    },
    split = (c: Box, holes: Box[]) => {
      const a = c.u1 - c.u0,
        b = c.v1 - c.v0
      if (a < 0.05 || b < 0.05) return
      const near = holes.filter(h => h.u0 < c.u1 - 0.01 && h.u1 > c.u0 + 0.01 && h.v0 < c.v1 - 0.01 && h.v1 > c.v0 + 0.01)
      if (a < L && b < H) {
        if (!near.length) return lay(c)
        // cut away what lies in an opening
        const h = near[0]
        if (h.u0 > c.u0 + 0.06) split({ ...c, u1: h.u0 }, near)
        if (h.u1 < c.u1 - 0.06) split({ ...c, u0: h.u1 }, near)
        const u0 = Math.max(c.u0, h.u0),
          u1 = Math.min(c.u1, h.u1)
        if (h.v0 > c.v0 + 0.06) split({ u0, u1, v0: c.v0, v1: h.v0 }, near)
        if (h.v1 < c.v1 - 0.06) split({ u0, u1, v0: h.v1, v1: c.v1 }, near)
        return
      }
      const k = r.range(0.34, 0.66)
      if (b / H > a / L) {
        const v = c.v0 + b * k
        split({ ...c, v1: v }, near)
        split({ ...c, v0: v }, near)
      } else {
        const u = c.u0 + a * k
        split({ ...c, u1: u }, near)
        split({ ...c, u0: u }, near)
      }
    }
  split(w, free)
}

/** Dressed stones around an opening: blocks of two lengths up the sides, wedges over the arch. */
export function rim(m: Mesh, f: Face, o: Gap, d: number, tints: Paint[], seed = 1) {
  const r = random(seed * 31 + o.w * 5),
    e = o.rim ?? 0.22,
    { u, v, w, h, arch } = o,
    side = h - (arch < 0.02 ? 0 : arch),
    n = Math.max(2, Math.round(side / 0.42))
  for (let i = 0; i < n; i++) {
    const k = i % 2 ? e : e * 0.74
    for (const s of [-1, 1]) {
      const a = u + (s * w) / 2,
        b = a + s * k
      f.block(m, Math.min(a, b), v + (side * i) / n + 0.008, Math.max(a, b), v + (side * (i + 1)) / n - 0.008, 0, d, r.pick(tints))
    }
  }
  if (arch < 0.02) {
    f.block(m, u - w / 2 - e, v + h, u + w / 2 + e, v + h + e, 0, d, r.pick(tints))
    return
  }
  const line = bow(w, h, arch, o.point, Math.max(6, 2 * Math.round((w + arch) / 0.36))),
    // outward directions along the bow
    out = line.map((p, i): V2 => {
      const a = line[Math.max(0, i - 1)],
        b = line[Math.min(line.length - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1])
      return [p[0] - ((b[1] - a[1]) / l) * e, p[1] + ((b[0] - a[0]) / l) * e]
    }),
    at = (p: V2, k: number): V3 => f.at(u + p[0], v + p[1], k)
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b, c, g] = [line[i], line[i + 1], out[i + 1], out[i]]
    m.paint(r.pick(tints))
    m.face([at(a, d), at(b, d), at(c, d), at(g, d)])
    m.face([at(g, d), at(c, d), at(c, 0), at(g, 0)])
    m.face([at(b, d), at(a, d), at(a, 0), at(b, 0)])
    m.face([at(a, d), at(g, d), at(g, 0), at(a, 0)])
    m.face([at(c, d), at(b, d), at(b, 0), at(c, 0)])
  }
}

/** A deep niche or passage mouth: reveals and, unless it is open, a back wall. */
export function niche(m: Mesh, f: Face, o: Gap, deep: number, side: Paint, back: Paint | false, d = 0) {
  const ring = outline(o.w, o.h, o.arch, o.point)
  m.paint(side)
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length]
    m.face([
      f.at(o.u + a[0], o.v + a[1], d),
      f.at(o.u + b[0], o.v + b[1], d),
      f.at(o.u + b[0], o.v + b[1], -deep),
      f.at(o.u + a[0], o.v + a[1], -deep),
    ])
  }
  if (back !== false)
    m.face(
      ring.map(p => f.at(o.u + p[0], o.v + p[1], -deep)),
      back,
    )
}
export const holeRing = (f: Face, o: Gap): V3[] => outline(o.w, o.h, o.arch, o.point).map(p => f.at(o.u + p[0], o.v + p[1]))

export type Win = StoneWindow & Gap
/** What a wall with holes needs from a list of windows. */
export const openings = (list: Win[], fine: boolean): Opening[] =>
  list.map(o => ({
    u: o.u,
    v: o.v,
    part: stoneWindow({ ...o, surround: 0, sill: o.sill }, fine),
    ring: (f: Face, u: number, v: number) => holeRing(f, { ...o, u, v }),
  }))

/** Climbing plants: small leaves that stand off the wall, thick where `inside` is 1 and gone where it is 0. */
export function ivy(m: Mesh, f: Face, w: Box, n: number, inside: (u: number, v: number) => number, seed = 3) {
  const r = random(seed),
    greens = ['#5b7a38', '#668541', '#4e6c30', '#718f49', '#587436']
  for (let i = 0; i < n; i++) {
    const u = r.range(w.u0, w.u1),
      v = r.range(w.v0, w.v1),
      k = inside(u, v)
    if (k <= 0 || r() > k) continue
    const s = r.range(0.08, 0.17),
      a = r.range(0, 6.28),
      d = r.range(0.05, 0.1 + 0.12 * k),
      tilt = r.range(0.02, 0.09),
      p = (x: number, y: number, z: number) => f.at(u + Math.cos(a) * x - Math.sin(a) * y, v + Math.sin(a) * x + Math.cos(a) * y, d + z)
    m.paint({ mat: 'foliage', tint: r.pick(greens) })
    m.face([p(0, -s, 0), p(s * 0.85, -s * 0.15, tilt), p(0, s, 0.02), p(-s * 0.85, -s * 0.15, -tilt * 0.5)])
  }
}

/** Plain colliding box, turned about its own centre line if asked. */
export function solid(out: Part, x0: number, y0: number, x1: number, y1: number, z0: number, z1: number) {
  const q = (x: number, y: number, z: number): V3 => [x, y, z],
    m = out.hit
  m.face([q(x0, y0, z0), q(x1, y0, z0), q(x1, y0, z1), q(x0, y0, z1)])
  m.face([q(x1, y0, z0), q(x1, y1, z0), q(x1, y1, z1), q(x1, y0, z1)])
  m.face([q(x1, y1, z0), q(x0, y1, z0), q(x0, y1, z1), q(x1, y1, z1)])
  m.face([q(x0, y1, z0), q(x0, y0, z0), q(x0, y0, z1), q(x0, y1, z1)])
  m.face([q(x0, y0, z1), q(x1, y0, z1), q(x1, y1, z1), q(x0, y1, z1)])
}

/** Wall face from a to b, outside on the right. */
export const faceOf = (a: V2, b: V2): Face => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1])
  return new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0])
}
