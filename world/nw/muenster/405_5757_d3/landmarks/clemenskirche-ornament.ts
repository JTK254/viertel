// Carved ornament of the rococo, put together from four things: ribbons that roll up at their ends, leaves, shells and spirals.
// Everything is laid on a Face: u to the right, v up, d out of the wall.
import { lump } from '../../../../../kit/classical.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, random, tube } from '../../../../../kit/shapes.ts'
import { PALE } from './clemenskirche-bow.ts'

/** Soft line through a few points. */
export function smooth(p: readonly V2[], k = 4): V2[] {
  const out: V2[] = []
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]]
    for (let j = 0; j < k; j++) {
      const t = j / k,
        f = (x: 0 | 1) =>
          0.5 *
          (2 * b[x] + (c[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * t * t + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * t * t * t)
      out.push([f(0), f(1)])
    }
  }
  out.push(p[p.length - 1])
  return out
}
/** The end of a line rolled up. Radius above zero rolls to the left of its direction, below zero to the right. */
function curl(p: V2[], r: number, turns = 1.3): V2[] {
  const [a, b] = [p[p.length - 2], p[p.length - 1]],
    l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
    n: V2 = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l],
    c: V2 = [b[0] + n[0] * r, b[1] + n[1] * r],
    a0 = Math.atan2(b[1] - c[1], b[0] - c[0]),
    s = Math.sign(r),
    N = Math.round(turns * 10)
  return Array.from({ length: N }, (_, i): V2 => {
    const t = (i + 1) / N,
      k = Math.abs(r) * (1 - 0.6 * t)
    return [c[0] + Math.cos(a0 + s * t * turns * 6.2832) * k, c[1] + Math.sin(a0 + s * t * turns * 6.2832) * k]
  })
}
/** Ribbon along a line, thickest in the middle, with rolled ends: `from` and `to` are the radii of the rolls. */
export function scroll(
  m: Mesh,
  f: Face,
  line: readonly V2[],
  o: { r: number; d?: number; from?: number; to?: number; p?: Paint; k?: number },
) {
  let q = smooth(line, o.k ?? 3)
  const start = o.from ? curl([...q].reverse(), -o.from).reverse() : [],
    end = o.to ? curl(q, o.to) : []
  // the ribbon must be thinner than the roll it lies in
  const room = [
    ...start.map((_, i) => Math.abs(o.from!) * (0.4 + (0.6 * i) / start.length)),
    ...q.map(() => 1),
    ...end.map((_, i) => Math.abs(o.to!) * (1 - (0.6 * i) / end.length)),
  ].map(k => k * 0.6)
  q = [...start, ...q, ...end]
  const n = q.length - 1,
    d = o.d ?? 0
  tube(
    m,
    q.map(([u, v], i): V3 => f.at(u, v, d + o.r * (0.35 + 0.5 * Math.sin((i / n) * Math.PI)))),
    i => Math.min(room[i], o.r * (0.5 + 0.5 * Math.sin((i / n) * Math.PI))),
    6,
    o.p ?? PALE,
    true,
  )
}
/** Pointed leaf with a ridge. `a` is its direction in degrees, 90 is up; `at` tells where along its length it is widest. */
export function leaf(
  m: Mesh,
  f: Face,
  u: number,
  v: number,
  a: number,
  l: number,
  w: number,
  d0: number,
  h: number,
  p: Paint = PALE,
  at = 0.45,
) {
  const t = (a * Math.PI) / 180,
    [c, s] = [Math.cos(t), Math.sin(t)],
    P = (x: number, y: number, d: number) => f.at(u + c * x + s * y, v + s * x - c * y, d),
    [B, T, L, R, M] = [P(0, 0, d0), P(l, 0, d0 + h * 0.35), P(l * at, -w / 2, d0), P(l * at, w / 2, d0), P(l * at, 0, d0 + h)]
  m.paint(p)
  m.face([B, R, M])
  m.face([R, T, M])
  m.face([T, L, M])
  m.face([L, B, M])
}
/** Round-tipped leaf like one rib of a scallop shell: deep at its foot, a bead near the tip. */
export function petal(m: Mesh, f: Face, u: number, v: number, a: number, l: number, w: number, d0: number, h: number, p: Paint = PALE) {
  const t = (a * Math.PI) / 180,
    [c, s] = [Math.cos(t), Math.sin(t)],
    P = (x: number, y: number, d: number) => f.at(u + c * x - s * y, v + s * x + c * y, d0 + d),
    edge = [
      P(0, -w * 0.3, 0),
      P(l * 0.7, -w / 2, h * 0.5),
      P(l * 0.93, -w * 0.3, h * 0.35),
      P(l, 0, h * 0.3),
      P(l * 0.93, w * 0.3, h * 0.35),
      P(l * 0.7, w / 2, h * 0.5),
      P(0, w * 0.3, 0),
    ],
    M = P(l * 0.7, 0, h)
  m.paint(p)
  for (let i = 0; i < edge.length; i++) m.face([edge[i], edge[(i + 1) % edge.length], M])
}
/** Shell or palm: ribs that spread from one point. */
export function fan(
  m: Mesh,
  f: Face,
  u: number,
  v: number,
  o: { r: number; a: [number, number]; n: number; d?: number; h?: number; p?: Paint; at?: number },
) {
  const [a0, a1] = o.a,
    step = (a1 - a0) / o.n
  for (let i = 0; i < o.n; i++) {
    const a = a0 + step * (i + 0.5),
      mid = 1 - 0.16 * Math.abs((2 * (i + 0.5)) / o.n - 1)
    leaf(
      m,
      f,
      u,
      v,
      a,
      o.r * mid,
      2.1 * o.r * mid * Math.sin((Math.abs(step) * Math.PI) / 360) * 1.25,
      o.d ?? 0,
      o.h ?? 0.06,
      o.p ?? PALE,
      o.at ?? 0.78,
    )
  }
}
/** Leaves along a line, leaning forward to either side, with a bud here and there. */
export function garland(
  m: Mesh,
  f: Face,
  line: readonly V2[],
  o: { l: number; step: number; d?: number; h?: number; seed?: number; p?: Paint; bud?: number; side?: number },
) {
  const q = smooth(line, 6),
    r = random(`garland ${o.seed ?? 1}`),
    d = o.d ?? 0,
    h = o.h ?? 0.05
  let gone = 0,
    next = o.step / 2,
    k = 0
  for (let i = 0; i + 1 < q.length; i++) {
    const [a, b] = [q[i], q[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      dir = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI
    while (next <= gone + l) {
      const t = (next - gone) / l,
        [u, v] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
      for (const s of o.side ? [o.side] : [-1, 1])
        leaf(m, f, u, v, dir + s * (38 + r() * 26), o.l * (0.8 + r() * 0.4), o.l * 0.62, d, h * (0.8 + r() * 0.5), o.p ?? PALE)
      if (o.bud && k % 2 === 0) lump(m, f.at(u, v, d + h * 0.6), o.bud * (0.85 + r() * 0.35), o.p ?? PALE, 1, k + 1, 6)
      next += o.step
      k++
    }
    gone += l
  }
}
/** Flat round plate with a bevelled edge. */
export function disc(m: Mesh, f: Face, u: number, v: number, r: number, d0: number, d1: number, p: Paint = PALE, n = 12) {
  const ring = (k: number, d: number) =>
    Array.from({ length: n }, (_, i): V3 => f.at(u + Math.cos((i / n) * 6.2832) * k, v + Math.sin((i / n) * 6.2832) * k, d))
  const [a, b, c] = [ring(r, d0), ring(r, d1 - r * 0.12), ring(r * 0.84, d1)]
  m.face(c, p)
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    m.face([a[i], a[j], b[j], b[i]])
    m.face([b[i], b[j], c[j], c[i]])
  }
}
/** Volute: a round plate with a spiral on it. `s` is 1 when it winds to the left on its way in, −1 to the right. */
export function spiral(m: Mesh, f: Face, u: number, v: number, r: number, s: number, d0: number, d1: number, p: Paint = PALE, from = 90) {
  disc(m, f, u, v, r, d0, d1, p, 16)
  const n = 20,
    a0 = (from * Math.PI) / 180
  tube(
    m,
    Array.from({ length: n + 1 }, (_, i): V3 => {
      const t = i / n,
        k = r * (0.93 - 0.75 * t),
        a = a0 + s * t * 1.9 * 6.2832
      return f.at(u + Math.cos(a) * k, v + Math.sin(a) * k, d1 + r * 0.08 * t)
    }),
    i => r * (0.13 - 0.045 * (i / n)),
    5,
    p,
    true,
  )
  lump(m, f.at(u, v, d1 + r * 0.06), r * 0.17, p, 1, 2, 6)
}
