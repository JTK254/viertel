// Roofs over convex outlines, and small helpers shared by the two landmarks of this block. Everything in block metres.
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, sweep } from '../../../../../kit/shapes.ts'

/** One side of an outline: eave height, rise per metre (0 = gable wall), and for a mansard the upper, flatter slope. */
export type Side = { z: number; s: number; brk?: number; s2?: number }
const OUT = 0.45

/** Wall as a sheet between two corners, outside on the right of travel. */
export const sheet = (a: V2, b: V2): Face => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1])
  return new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0])
}
export const span = (a: V2, b: V2) => Math.hypot(b[0] - a[0], b[1] - a[1])

const cut = (ring: V2[], g: (p: V2) => number): V2[] => {
  const out: V2[] = []
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length],
      [a, b] = [g(p), g(q)]
    if (a >= 0) out.push(p)
    if (a > 0 !== b > 0 && a !== b) out.push([p[0] + ((q[0] - p[0]) * a) / (a - b), p[1] + ((q[1] - p[1]) * a) / (a - b)])
  })
  return out.filter((p, i) => span(p, out[(i + 1) % out.length]) > 0.01)
}

/** Roof over a convex, counter-clockwise outline. Every sloped side carries a plane; the lowest plane at a spot is the roof,
 *  so hips and ridges come by themselves. Gable sides get their wall up to the roof. */
export function roof(m: Mesh, ring: V2[], sides: Side[], paint: Paint, wall: Paint, trim: Paint | null, cap?: number) {
  const n = ring.length,
    dist = (i: number, p: V2) => {
      const [a, b] = [ring[i], ring[(i + 1) % n]],
        l = span(a, b)
      return (-(p[0] - a[0]) * (b[1] - a[1]) + (p[1] - a[1]) * (b[0] - a[0])) / l
    },
    planes: ((p: V2) => number)[] = []
  sides.forEach((q, i) => {
    if (!q.s) return
    planes.push(p => q.z + q.s * (dist(i, p) + OUT))
    if (q.brk) planes.push(p => q.brk! + q.s2! * (dist(i, p) + OUT - (q.brk! - q.z) / q.s))
  })
  if (cap) planes.push(() => cap) // cut off flat at this height
  // the outline with its overhang: neighbouring sides, each moved out, meet again
  const wide = ring.map((p, i): V2 => {
    const h = (i + n - 1) % n,
      line = (k: number) => {
        const f = sheet(ring[k], ring[(k + 1) % n]),
          o = sides[k].s ? OUT : 0
        return [f.n[0], f.n[1], f.n[0] * ring[k][0] + f.n[1] * ring[k][1] + o]
      },
      [a, b] = [line(h), line(i)],
      d = a[0] * b[1] - a[1] * b[0]
    return Math.abs(d) < 0.02 ? p : [(a[2] * b[1] - a[1] * b[2]) / d, (a[0] * b[2] - a[2] * b[0]) / d]
  })
  planes.forEach((h, i) => {
    let r = wide
    planes.forEach((k, j) => {
      if (j !== i && r.length > 2) r = cut(r, p => k(p) - h(p) + (j > i ? 0 : -1e-7))
    })
    if (r.length > 2)
      m.face(
        r.map((p): V3 => [p[0], p[1], h(p)]),
        paint,
      )
  })
  const top = (p: V2) => Math.min(...planes.map(h => h(p)))
  sides.forEach((q, i) => {
    const [a, b] = [ring[i], ring[(i + 1) % n]],
      at = (t: number): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
    if (q.s) {
      if (trim)
        sweep(
          m,
          [a, b],
          [
            [0, -0.75],
            [0.12, -0.7],
            [0.16, -0.4],
            [OUT - 0.05, -0.22],
            [OUT, 0],
          ],
          q.z,
          trim,
        )
      return
    }
    // where the roof bends along a gable: fine enough steps, straight runs merged
    const pts: V3[] = []
    for (let k = 0; k <= 80; k++) {
      const p = at(k / 80),
        z = top(p),
        [s, t] = [pts[pts.length - 2], pts[pts.length - 1]]
      if (s && Math.abs((t[2] - s[2]) / span([s[0], s[1]], [t[0], t[1]]) - (z - t[2]) / (span(a, b) / 80)) < 0.002) pts.pop()
      pts.push([p[0], p[1], z])
    }
    m.face([[a[0], a[1], q.z], [b[0], b[1], q.z], ...pts.reverse()], wall)
  })
}
