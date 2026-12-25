// Walls with rounded corners, used by the LBS building and by the low walls of its forecourt.
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face } from '../../../../../kit/shapes.ts'

export type Rect = readonly [u0: number, v0: number, u1: number, v1: number]
/** A point of a rounded outline: where it is, where the wall looks there, and how far along the outline it lies. */
export type Pt = { x: number; y: number; nx: number; ny: number; s: number }
export type Outline = { pts: Pt[]; closed: boolean; straights: { a: V2; b: V2; n: V2 }[]; bends: Pt[][] }
/** One line of a profile: distance in front of the outline, height, and the direction it looks (out, up). */
export type Row = readonly [d: number, z: number, out: number, up: number]

/** Outline of several rectangles together, counter-clockwise, without points on straight lines. */
export function union(rects: readonly Rect[]): V2[] {
  const U = [...new Set(rects.flatMap(r => [r[0], r[2]]))].sort((a, b) => a - b),
    V = [...new Set(rects.flatMap(r => [r[1], r[3]]))].sort((a, b) => a - b),
    full = (i: number, j: number) => {
      if (i < 0 || j < 0 || i + 1 >= U.length || j + 1 >= V.length) return false
      const u = (U[i] + U[i + 1]) / 2,
        v = (V[j] + V[j + 1]) / 2
      return rects.some(r => u > r[0] && u < r[2] && v > r[1] && v < r[3])
    },
    next = new Map<string, V2>(),
    key = (q: V2) => `${q[0]},${q[1]}`
  for (let i = 0; i + 1 < U.length; i++)
    for (let j = 0; j + 1 < V.length; j++) {
      if (!full(i, j)) continue
      const [a, b, c, d]: V2[] = [
        [U[i], V[j]],
        [U[i + 1], V[j]],
        [U[i + 1], V[j + 1]],
        [U[i], V[j + 1]],
      ]
      if (!full(i, j - 1)) next.set(key(a), b)
      if (!full(i + 1, j)) next.set(key(b), c)
      if (!full(i, j + 1)) next.set(key(c), d)
      if (!full(i - 1, j)) next.set(key(d), a)
    }
  const start = [...next.values()].sort((a, b) => a[1] - b[1] || a[0] - b[0])[0],
    ring: V2[] = []
  for (let q = start, k = 0; k < next.size; k++) {
    ring.push(q)
    q = next.get(key(q))!
    if (q === start || key(q) === key(start)) break
  }
  return ring.filter((q, i) => {
    const a = ring[(i + ring.length - 1) % ring.length],
      b = ring[(i + 1) % ring.length]
    return Math.abs((q[0] - a[0]) * (b[1] - q[1]) - (q[1] - a[1]) * (b[0] - q[0])) > 1e-6
  })
}

/** Rounds the corners of a path. The wall looks to the right of travel, which is outward for a counter-clockwise ring. */
export function round(path: readonly V2[], r: number, closed: boolean, steps = 5): Outline {
  const n = path.length,
    dir = (i: number): [number, number, number] => {
      const a = path[(i + n) % n],
        b = path[(i + 1 + n) % n],
        l = Math.hypot(b[0] - a[0], b[1] - a[1])
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, l]
    },
    out: Outline = { pts: [], closed, straights: [], bends: [] },
    add = (x: number, y: number, nx: number, ny: number): Pt => {
      const q = out.pts.at(-1),
        p = { x, y, nx, ny, s: q ? q.s + Math.hypot(x - q.x, y - q.y) : 0 }
      out.pts.push(p)
      return p
    }
  const ends: { from: V2; to: V2; i: number }[] = []
  for (let i = 0; i < n; i++) {
    if (!closed && (i === 0 || i === n - 1)) {
      const d = dir(i ? n - 2 : 0)
      add(path[i][0], path[i][1], d[1], -d[0])
      ends.push({ from: path[i], to: path[i], i })
      continue
    }
    const a = dir(i - 1),
      b = dir(i),
      turn = Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]),
      cut = Math.min(r * Math.tan(Math.abs(turn) / 2), a[2] / 2 - 0.01, b[2] / 2 - 0.01),
      R = cut / Math.max(1e-6, Math.tan(Math.abs(turn) / 2)),
      p = path[i],
      from: V2 = [p[0] - a[0] * cut, p[1] - a[1] * cut],
      to: V2 = [p[0] + b[0] * cut, p[1] + b[1] * cut],
      side = turn > 0 ? 1 : -1,
      c: V2 = [from[0] - a[1] * R * side, from[1] + a[0] * R * side],
      bend: Pt[] = [],
      k = Math.max(1, Math.round((steps * Math.abs(turn)) / (Math.PI / 2)))
    for (let j = 0; j <= k; j++) {
      const t = (turn * j) / k,
        nx = a[1] * Math.cos(t) + a[0] * Math.sin(t),
        ny = -a[0] * Math.cos(t) + a[1] * Math.sin(t)
      bend.push(add(c[0] + nx * R * side, c[1] + ny * R * side, nx, ny))
    }
    out.bends.push(bend)
    ends.push({ from, to, i })
  }
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = ends[i].to,
      b = ends[(i + 1) % n].from,
      d = dir(i)
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.05) out.straights.push({ a, b, n: [d[1], -d[0]] })
  }
  return out
}

/** Runs a profile along an outline, with light that bends smoothly round the corners. Rows go from the bottom of the outside over the top. */
export function skin(m: Mesh, o: { pts: Pt[]; closed: boolean }, rows: readonly Row[], p: Paint) {
  m.paint(p)
  const pts = o.pts,
    n = pts.length,
    total = pts[n - 1].s + Math.hypot(pts[0].x - pts[n - 1].x, pts[0].y - pts[n - 1].y)
  let v = 0
  const V = rows.map((q, i) => (v += i ? Math.hypot(q[0] - rows[i - 1][0], q[1] - rows[i - 1][1]) : 0))
  m.sheet(rows.length, n + (o.closed ? 1 : 0), (r, c) => {
    const q = pts[c % n],
      [d, z, out, up] = rows[r],
      l = Math.hypot(out, up)
    return { p: [q.x + q.nx * d, q.y + q.ny * d, z], n: [(q.nx * out) / l, (q.ny * out) / l, up / l], u: c === n ? total : q.s, v: V[r] }
  })
}

/** The straight parts of an outline as walls: u along, v up from z = 0. */
/** Sorts rectangles into groups that touch, so that each group has one outline. */
export function groups(rects: readonly Rect[]): Rect[][] {
  const out: Rect[][] = [],
    touch = (a: Rect, b: Rect) => {
      const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]),
        h = Math.min(a[3], b[3]) - Math.max(a[1], b[1])
      return w > -1e-6 && h > -1e-6 && w + h > 0.01
    }
  for (const r of rects) {
    const near = out.filter(g => g.some(q => touch(q, r)))
    for (const g of near) out.splice(out.indexOf(g), 1)
    out.push([r, ...near.flat()])
  }
  return out
}

export const faces = (o: Outline) =>
  o.straights.map(s => ({ f: new Face([s.a[0], s.a[1], 0], [s.n[0], s.n[1], 0]), w: Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) }))

/** A free-standing wall with a soft top edge. The path may be a ring. */
export function coped(
  m: Mesh,
  hit: Mesh,
  path: readonly V2[],
  o: { z0: number; z1: number; w?: number; r?: number; closed?: boolean },
  p: Paint,
  fine: boolean,
) {
  const w = (o.w ?? 0.3) / 2,
    line = round(path, o.r ?? 0.5, !!o.closed, fine ? 5 : 1)
  skin(
    m,
    line,
    [
      [w, o.z0, 1, 0],
      [w, o.z1 - 0.07, 1, 0],
      [w - 0.07, o.z1, 0.4, 1],
      [0.07 - w, o.z1, -0.4, 1],
      [-w, o.z1 - 0.07, -1, 0],
      [-w, o.z0, -1, 0],
    ],
    p,
  )
  if (!o.closed)
    for (const e of [0, line.pts.length - 1]) {
      const q = line.pts[e],
        at = (d: number, z: number): V3 => [q.x + q.nx * d, q.y + q.ny * d, z],
        ring = [at(-w, o.z0), at(w, o.z0), at(w, o.z1 - 0.03), at(-w, o.z1 - 0.03)]
      m.face(e ? ring : ring.reverse(), p)
    }
  const n = line.pts.length
  for (let i = 0; i + (o.closed ? 0 : 1) < n; i++) {
    const a = line.pts[i],
      b = line.pts[(i + 1) % n]
    if (Math.hypot(a.x - b.x, a.y - b.y) < 0.02) continue
    for (const d of [w, -w]) {
      const q: V3[] = [
        [a.x + a.nx * d, a.y + a.ny * d, o.z0],
        [b.x + b.nx * d, b.y + b.ny * d, o.z0],
        [b.x + b.nx * d, b.y + b.ny * d, o.z1],
        [a.x + a.nx * d, a.y + a.ny * d, o.z1],
      ]
      hit.face(d > 0 ? q : q.reverse())
    }
  }
}
