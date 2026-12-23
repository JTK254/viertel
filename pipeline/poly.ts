// Polygon helpers for the bake step. Coordinates are UTM metres; Clipper works on integer centimetres
// relative to a per-block origin so the arithmetic stays exact.
import ClipperLib from 'clipper-lib'
import type { XY } from './osm.ts'

export type Rings = XY[][]
type IPath = { X: number; Y: number }[]
const { Clipper, ClipperOffset, ClipType, PolyType, PolyFillType, JoinType, EndType } = ClipperLib as any

export class Clip {
  private ox: number
  private oy: number
  constructor(ox: number, oy: number) {
    this.ox = ox
    this.oy = oy
  }
  private to(rs: Rings): IPath[] {
    return rs
      .filter(r => r.length > 1)
      .map(r => r.map(q => ({ X: Math.round((q[0] - this.ox) * 100), Y: Math.round((q[1] - this.oy) * 100) })))
  }
  private from(ps: IPath[]): Rings {
    return ps.map(p => p.map(q => [q.X / 100 + this.ox, q.Y / 100 + this.oy] as XY))
  }
  private run(type: number, a: Rings, b: Rings): Rings {
    const c = new Clipper(),
      out: IPath[] = []
    c.AddPaths(this.to(a), PolyType.ptSubject, true)
    if (b.length) c.AddPaths(this.to(b), PolyType.ptClip, true)
    c.Execute(type, out, PolyFillType.pftNonZero, PolyFillType.pftNonZero)
    return this.from(out)
  }
  private offset(rs: Rings, d: number, end: number): Rings {
    const o = new ClipperOffset(2, 4),
      out: IPath[] = []
    o.AddPaths(this.to(rs), JoinType.jtRound, end)
    o.Execute(out, d * 100)
    return this.from(out)
  }
  union(rs: Rings): Rings {
    return rs.length ? this.run(ClipType.ctUnion, rs, []) : []
  }
  diff(a: Rings, b: Rings): Rings {
    return a.length ? (b.length ? this.run(ClipType.ctDifference, a, b) : a) : []
  }
  and(a: Rings, b: Rings): Rings {
    return a.length && b.length ? this.run(ClipType.ctIntersection, a, b) : []
  }
  grow(rs: Rings, d: number): Rings {
    return rs.length ? this.offset(rs, d, EndType.etClosedPolygon) : []
  }
  /** Polyline → ribbon of width w. */
  ribbon(line: XY[], w: number, round = true): Rings {
    return this.offset([line], w / 2, round ? EndType.etOpenRound : EndType.etOpenButt)
  }
}

export const area = (r: XY[]) => {
  let s = 0
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j][0] + r[i][0]) * (r[i][1] - r[j][1])
  return s / 2
}
export const areaOf = (rs: Rings) => rs.reduce((a, r) => a + area(r), 0)
export const lengthOf = (l: XY[]) => l.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), 0)
export const inRing = (x: number, y: number, r: XY[]) => {
  let c = false
  for (let i = 0, j = r.length - 1; i < r.length; j = i++)
    if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c
  return c
}
/** Even-odd test over all rings, so holes work. */
export const inside = (x: number, y: number, rs: Rings) => rs.reduce((c, r) => c !== inRing(x, y, r), false)
export const bounds = (rs: Rings) => {
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity
  for (const r of rs)
    for (const p of r) {
      if (p[0] < x0) x0 = p[0]
      if (p[0] > x1) x1 = p[0]
      if (p[1] < y0) y0 = p[1]
      if (p[1] > y1) y1 = p[1]
    }
  return [x0, y0, x1, y1] as const
}
/** Douglas–Peucker for lines. A roundabout ends where it began: then the distance from that point counts, not the distance from a line without length. */
export function simplify(l: XY[], tol: number): XY[] {
  if (l.length < 3) return l
  const keep = new Uint8Array(l.length)
  keep[0] = keep[l.length - 1] = 1
  const go = (a: number, b: number) => {
    let m = 0,
      k = -1
    const [x1, y1] = l[a],
      dx = l[b][0] - x1,
      dy = l[b][1] - y1,
      L = Math.hypot(dx, dy)
    for (let i = a + 1; i < b; i++) {
      const d = L < 1e-6 ? Math.hypot(l[i][0] - x1, l[i][1] - y1) : Math.abs((l[i][0] - x1) * dy - (l[i][1] - y1) * dx) / L
      if (d > m) {
        m = d
        k = i
      }
    }
    if (m > tol) {
      keep[k] = 1
      go(a, k)
      go(k, b)
    }
  }
  go(0, l.length - 1)
  return l.filter((_, i) => keep[i])
}
export function simplifyRing(r: XY[], tol: number): XY[] {
  if (r.length < 5) return r
  let far = 0,
    d = -1
  for (let i = 1; i < r.length; i++) {
    const q = Math.hypot(r[i][0] - r[0][0], r[i][1] - r[0][1])
    if (q > d) {
      d = q
      far = i
    }
  }
  const a = simplify(r.slice(0, far + 1), tol),
    b = simplify([...r.slice(far), r[0]], tol),
    out = [...a, ...b.slice(1, -1)]
  return out.length >= 3 ? out : r
}
/** Points every `step` metres along a line, with direction (unit tangent). */
export function walk(l: XY[], step: number, start = step / 2): { p: XY; t: XY; s: number }[] {
  const out: { p: XY; t: XY; s: number }[] = []
  let s = 0,
    next = start
  for (let i = 1; i < l.length; i++) {
    const dx = l[i][0] - l[i - 1][0],
      dy = l[i][1] - l[i - 1][1],
      L = Math.hypot(dx, dy)
    if (L < 1e-6) continue
    while (next <= s + L) {
      const f = (next - s) / L
      out.push({ p: [l[i - 1][0] + dx * f, l[i - 1][1] + dy * f], t: [dx / L, dy / L], s: next })
      next += step
    }
    s += L
  }
  return out
}
/** Line shifted sideways by d (positive = left of travel). */
export function offsetLine(l: XY[], d: number): XY[] {
  return l.map((p, i) => {
    const a = l[Math.max(0, i - 1)],
      b = l[Math.min(l.length - 1, i + 1)]
    const n1 = i > 0 ? norm(p[0] - a[0], p[1] - a[1]) : null,
      n2 = i < l.length - 1 ? norm(b[0] - p[0], b[1] - p[1]) : null
    const u = n1 ?? n2!,
      v = n2 ?? n1!
    let nx = -(u[1] + v[1]) / 2,
      ny = (u[0] + v[0]) / 2
    const k = nx * nx + ny * ny || 1
    nx /= Math.max(k, 0.35)
    ny /= Math.max(k, 0.35)
    return [p[0] + nx * d, p[1] + ny * d] as XY
  })
}
const norm = (x: number, y: number): XY => {
  const l = Math.hypot(x, y) || 1
  return [x / l, y / l]
}
/** Cuts a line to the part between distances a and b from its start. */
export function trim(l: XY[], a: number, b: number): XY[] {
  const out: XY[] = []
  let s = 0
  for (let i = 1; i < l.length; i++) {
    const L = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]),
      at = (q: number): XY => {
        const f = (q - s) / L
        return [l[i - 1][0] + (l[i][0] - l[i - 1][0]) * f, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * f]
      }
    if (L > 0 && s + L > a && s < b) {
      if (!out.length) out.push(at(Math.max(a, s)))
      out.push(at(Math.min(b, s + L)))
    }
    s += L
  }
  return out
}
export function nearestOn(p: XY, l: XY[]): { d: number; q: XY; t: XY } {
  let best = { d: Infinity, q: l[0], t: [1, 0] as XY }
  for (let i = 1; i < l.length; i++) {
    const [ax, ay] = l[i - 1],
      dx = l[i][0] - ax,
      dy = l[i][1] - ay,
      L2 = dx * dx + dy * dy
    if (!L2) continue
    const f = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / L2)),
      q: XY = [ax + dx * f, ay + dy * f],
      d = Math.hypot(p[0] - q[0], p[1] - q[1])
    if (d < best.d) best = { d, q, t: norm(dx, dy) }
  }
  return best
}
