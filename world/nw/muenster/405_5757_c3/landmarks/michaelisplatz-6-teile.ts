// Pieces of Michaelisplatz 6 and 9: windows hung into any wall, the curved balconies of the first floor of No 9, and the two
// hanging signs of black and gilt iron. Shapes after the photos of 2015 and 2022; the names on the signs are made up.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, prism, tube, type Face } from '../../../../../kit/shapes.ts'
import { F, type Spot } from './markt-parts.ts'

export const STONE = { mat: 'plain', tint: '#c9b088' } satisfies Paint,
  /** Banded sandstone of No 6, paler and pinker. */ PALE: Paint = { mat: 'plain', tint: '#c8b99f' },
  BRICK: Paint = { mat: 'brick', tint: '#875a50' },
  IRON: Paint = { mat: 'paint', tint: '#26272a' },
  GILT: Paint = { mat: 'metal', tint: '#cf9f3f' },
  SHEET: Paint = { mat: 'metal', tint: '#565a59' },
  TILE: Paint = { mat: 'roof-tile', tint: '#9a5a44' }

/** A wall with holes for its windows, on any face. */
export function wall(out: Part, f: Face, ring: readonly V2[], p: Paint, spots: Spot[], fine: boolean) {
  const at = (q: V2) => f.at(q[0], q[1])
  out.m.face(ring.map(at), p, fine ? spots.map(s => s.win.ring.map(q => f.at(s.u + q[0], s.v + q[1]))) : [])
  for (const s of spots) out.on(f, s.win.part, s.u, s.v)
}
/** Flat board: its front, and the narrow sides that show how thick it is. */
export function slab(m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, d: number, p: Paint, top = false, under = false) {
  m.paint(p)
  f.panel(m, u0, v0, u1, v1, d)
  m.face([f.at(u0, v0, 0), f.at(u0, v0, d), f.at(u0, v1, d), f.at(u0, v1, 0)])
  m.face([f.at(u1, v0, d), f.at(u1, v0, 0), f.at(u1, v1, 0), f.at(u1, v1, d)])
  if (top) m.face([f.at(u0, v1, d), f.at(u1, v1, d), f.at(u1, v1, 0), f.at(u0, v1, 0)])
  if (under) m.face([f.at(u0, v0, 0), f.at(u1, v0, 0), f.at(u1, v0, d), f.at(u0, v0, d)])
}
/** Moulding along a line of points in the wall: `steps` lists [out of the wall, up] from below, square to the line. The line runs from left to right. */
export function moulding(m: Mesh, f: Face, line: readonly V2[], steps: readonly V2[], p: Paint, ends = true) {
  m.paint(p)
  const n = line.length,
    dir = (i: number): V2 => {
      const [a, b] = [line[Math.max(0, i)], line[Math.min(n - 1, i + 1)]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1])
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
    },
    // at the ends the profile stands upright, at the apex it is mitred
    at = (i: number, s: V2): V3 => {
      const [p0, p1] = [i ? dir(i - 1) : dir(0), i < n - 1 ? dir(i) : dir(n - 2)],
        cut = i && i < n - 1 ? [0, 1 / Math.max(0.2, (p0[0] + p1[0]) / 2)] : [0, 1 / Math.max(0.2, p0[0])]
      return f.at(line[i][0] + cut[0], line[i][1] + s[1] * cut[1], s[0])
    }
  for (let i = 0; i + 1 < n; i++)
    for (let k = 0; k + 1 < steps.length; k++) m.face([at(i, steps[k]), at(i + 1, steps[k]), at(i + 1, steps[k + 1]), at(i, steps[k + 1])])
  if (!ends) return
  const lid = (i: number) => steps.map(s => at(i, s))
  m.face(lid(0).reverse())
  m.face(lid(n - 1))
}
/** Slab and rail of one balcony of No 9. Origin: middle of the window at its foot. */
export function balcony(w: number): Part {
  const p = new Part(),
    m = p.m,
    n = 10,
    // the edge swings: a little way out beside the wall, back, and far out in the middle
    out = (t: number) => 0.13 + 0.17 * Math.sin(Math.PI * t) ** 2 + 0.035 * Math.cos(4 * Math.PI * t),
    edge = Array.from({ length: n + 1 }, (_, i): V2 => [-w / 2 + (w * i) / n, -out(i / n)]),
    ring = (k: number, y = 0): V2[] => [
      ...edge.map((q): V2 => [q[0] * k, q[1] * (0.4 + 0.6 * k) - y]),
      [(w / 2) * k, 0.02],
      [(-w / 2) * k, 0.02],
    ]
  prism(m, ring(1), -0.085, 0, STONE)
  prism(m, ring(0.95), -0.19, -0.085, STONE, false)
  m.face(
    ring(0.95)
      .map(([x, y]): V3 => [x, y, -0.19])
      .reverse(),
  )
  m.face(
    ring(1)
      .map(([x, y]): V3 => [x, y, -0.085])
      .reverse(),
  )
  // the rail follows the edge and swells outwards at its foot
  m.paint(IRON)
  const line = (z: number, d: number) => edge.map((q): V3 => [q[0] * 0.97, q[1] + 0.05 - d, z]),
    strip = (z: number, d: number, h: number) => {
      const l = line(z, d)
      for (let i = 0; i < n; i++) {
        const [a, b] = [l[i], l[i + 1]]
        m.face([a, b, [b[0], b[1], b[2] + h], [a[0], a[1], a[2] + h]])
        m.face([[a[0], a[1], a[2] + h], [b[0], b[1], b[2] + h], [b[0], b[1] + 0.03, b[2] + h], [a[0], a[1] + 0.03, a[2] + h]]) // prettier-ignore
      }
    }
  strip(0.07, 0.012, 0.022)
  strip(0.74, 0.002, 0.014)
  strip(0.86, 0.006, 0.026)
  const bars = 15
  for (let i = 0; i <= bars; i++) {
    const t = i / bars,
      x = (-w / 2 + w * t) * 0.97,
      y = -out(t) + 0.05,
      r = 0.0095,
      z = [0.08, 0.3, 0.86],
      d = [0.01, 0.055, 0.0]
    if (Math.abs(t - 0.5) < 0.1) continue // the medallion hangs here
    for (let k = 0; k < 2; k++) {
      const [a, b] = [y - d[k], y - d[k + 1]]
      m.face([[x - r, a, z[k]], [x, a - r, z[k]], [x, b - r, z[k + 1]], [x - r, b, z[k + 1]]]) // prettier-ignore
      m.face([[x, a - r, z[k]], [x + r, a, z[k]], [x + r, b, z[k + 1]], [x, b - r, z[k + 1]]]) // prettier-ignore
    }
  }
  const oval = (k: number, d: number) =>
      Array.from({ length: 12 }, (_, i): V3 => [
        Math.cos((i / 6) * Math.PI) * 0.115 * k,
        -out(0.5) - 0.012 - d,
        0.42 + Math.sin((i / 6) * Math.PI) * 0.18 * k,
      ]),
    [o, inner] = [oval(1, 0), oval(0.78, 0.02)]
  o.forEach((a, i) => m.face([a, o[(i + 1) % 12], inner[(i + 1) % 12], inner[i]]))
  m.face(inner, { mat: 'metal', tint: '#3a3b3d' })
  return p
}
/** Flat iron bent to a scroll, seen from both sides; it lies in the plane of a sign that stands square to the wall. `path` gives [out of the wall, up]. */
function bent(m: Mesh, path: V2[], w: number, p: Paint) {
  m.paint(p)
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      [nx, nz] = [(-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w],
      q = (s: V2, k: number): V3 => [0, -(s[0] + nx * k), s[1] + nz * k],
      r = [q(a, -1), q(b, -1), q(b, 1), q(a, 1)]
    m.face(r)
    m.face([...r].reverse())
  }
}
const scroll = (x: number, z: number, r: number, from: number, turns: number, n = 9): V2[] =>
  Array.from({ length: n + 1 }, (_, i): V2 => {
    const t = i / n,
      a = from + turns * 2 * Math.PI * t,
      k = r * (1 - 0.72 * t)
    return [x + Math.cos(a) * k, z + Math.sin(a) * k]
  })
const plate = (out: Part, text: string, y0: number, y1: number, z0: number, z1: number, bg: Paint, fg: string) => {
  box(out.m, [0, -(y0 + y1) / 2, z0], 0.045, y1 - y0, z1 - z0, 0, IRON, true)
  for (const s of [-1, 1]) {
    const x = s * 0.024,
      r: V3[] = [[x, -y1 + 0.025, z0 + 0.025], [x, -y0 - 0.025, z0 + 0.025], [x, -y0 - 0.025, z1 - 0.025], [x, -y1 + 0.025, z1 - 0.025]] // prettier-ignore
    out.m.face(s > 0 ? r : [...r].reverse(), bg)
    out.signs.push({
      text,
      at: [s * 0.036, -(y0 + y1) / 2, (z0 + z1) / 2],
      bearing: s > 0 ? 90 : 270,
      w: (y1 - y0) * 0.86,
      h: (z1 - z0) * 0.6,
      kind: 'letters',
      fg,
    })
  }
}
/** The confectioner's sign: a curved arm with gilt rings, a pretzel and a board. Origin on the wall at the arm's lower foot. */
export function pretzelSign(text: string): Part {
  const p = new Part(),
    m = p.m,
    arm: V3[] = [[0, 0, 0], [0, -0.14, 0.16], [0, -0.42, 0.42], [0, -0.78, 0.66], [0, -1.08, 0.72], [0, -1.24, 0.58], [0, -1.18, 0.44]] // prettier-ignore
  tube(m, arm, 0.017, 5, IRON)
  tube(m, [[0, 0, 0.42], [0, -0.2, 0.44], [0, -0.5, 0.62], [0, -0.78, 0.66]], 0.013, 5, IRON) // prettier-ignore
  for (const [x, z] of [[0.28, 0.3], [0.6, 0.55], [0.78, 0.66], [0.94, 0.7], [1.08, 0.715]]) box(m, [0, -x, z - 0.03], 0.05, 0.03, 0.06, 0, GILT) // prettier-ignore
  bent(m, scroll(0.22, 0.02, 0.15, 2.2, -1.2), 0.009, IRON)
  bent(m, scroll(0.62, 0.32, 0.14, 0.4, 1.2), 0.009, IRON)
  bent(m, scroll(1.05, 0.42, 0.13, -0.6, -1.3), 0.009, IRON)
  for (const z of [-0.02, 0.44]) box(m, [0, -0.012, z - 0.06], 0.05, 0.024, 0.12, 0, IRON)
  // hanger, pretzel and board under the middle of the arm
  const c = 0.72
  tube(
    m,
    [
      [0, -c, 0.64],
      [0, -c, 0.3],
    ],
    0.008,
    4,
    IRON,
  )
  for (const s of [-1, 1])
    tube(
      m,
      [
        [0, -c, 0.32],
        [0, -c + s * 0.3, -0.42],
      ],
      0.008,
      4,
      IRON,
    )
  const knot = Array.from({ length: 23 }, (_, i): V3 => {
    const t = (i / 22) * 2 - 1, // from one end over both loops to the other
      a = t * Math.PI * 1.32,
      r = 0.17 + 0.03 * Math.cos(2 * a)
    return [
      Math.sin(a * 1.5) * 0.014,
      -c + Math.sin(a) * r * (Math.abs(t) > 0.8 ? 1 - (Math.abs(t) - 0.8) * 3.2 : 1) * 1.15,
      -0.14 - Math.cos(a) * r * (Math.abs(t) > 0.8 ? 0.45 : 1),
    ]
  })
  tube(m, knot, i => 0.028 - 0.012 * Math.abs(i / 11 - 1), 6, { mat: 'lacquer', tint: '#b9802e' }, true)
  plate(p, text, c - 0.52, c + 0.52, -0.76, -0.45, { mat: 'lacquer', tint: '#e3ded0' }, '#8a5f22')
  return p
}
/** The sign of No 6: a board, and under it scrolls of iron with gilt leaves. Origin on the wall at the board's upper edge. */
export function vineSign(text: string): Part {
  const p = new Part(),
    m = p.m
  plate(p, text, 0.1, 1.36, -0.32, 0, { mat: 'lacquer', tint: '#23282a' }, '#d2a64a')
  box(m, [0, -0.03, -1.2], 0.04, 0.03, 1.25, 0, IRON)
  bent(m, [[0.05, -1.12], [0.4, -1.2], [0.8, -1.1], [1.12, -0.8], [1.24, -0.34]], 0.011, IRON) // prettier-ignore
  for (const [x, z, r, a, t] of [[0.28, -0.56, 0.2, 0, 1.25], [0.72, -0.56, 0.2, Math.PI, -1.25], [0.3, -0.95, 0.17, 0.4, -1.2], [0.7, -0.92, 0.16, 2.6, 1.2], [1.03, -0.5, 0.13, 3, -1.2]]) bent(m, scroll(x, z, r, a, t), 0.01, IRON) // prettier-ignore
  // leaves and a bunch of grapes instead of the shoes of the real one
  for (const [x, z, s] of [
    [0.5, -0.42, 1],
    [0.16, -0.76, -1],
    [0.92, -0.72, 1],
    [0.5, -1.08, -1],
  ])
    for (const k of [1, -1]) {
      const r: V3[] = [[0.012 * k, -x, z - 0.075], [0.012 * k, -x - 0.05 * s, z], [0.012 * k, -x, z + 0.08], [0.012 * k, -x + 0.05 * s, z]] // prettier-ignore
      m.face(k * s > 0 ? [...r].reverse() : r, GILT)
    }
  for (const [x, z] of [[0.46, -0.72], [0.54, -0.72], [0.5, -0.79], [0.42, -0.65], [0.5, -0.65], [0.58, -0.65]]) box(m, [0, -x, z - 0.035], 0.05, 0.062, 0.06, 0, GILT, true) // prettier-ignore
  return p
}
