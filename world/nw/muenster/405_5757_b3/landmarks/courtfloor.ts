// The floor of the Geomuseum court. The solved photo from the museum window, laid flat, shows small setts of 11 to 12 cm with
// joints of about 1.3 cm in diagonal rows, a dark drain 34 cm wide under the gate and mosaic setts of 5 to 6 cm outside it.
// The kit's own setts are 17 cm, so this layer lies 2 cm above them.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'

const setts: Paint = { mat: 'cobbles', tint: '#8d877b', uv: 1.42 },
  mosaic: Paint = { mat: 'cobbles', tint: '#958f83', uv: 2.95 },
  drain: Paint = { mat: 'metal', tint: '#2c2d2f' }
/** The kit draws paths this much above the height data. */
const PATH = 0.06
/** Height data on a 2 m grid from x 156, y 140, in centimetres above 58 m. */
const GROUND = [
  [127, 125, 123, 120, 117, 114, 110, 106, 101, 96, 92, 87, 81, 75, 57, 38, 34, 42],
  [120, 116, 128, 132, 126, 117, 107, 97, 85, 83, 87, 82, 76, 69, 61, 43, 38, 42],
  [110, 98, 132, 129, 111, 98, 97, 89, 82, 78, 76, 74, 70, 67, 60, 47, 42, 44],
  [108, 100, 99, 97, 97, 92, 91, 88, 84, 79, 76, 73, 69, 65, 62, 53, 47, 44],
  [110, 100, 97, 96, 94, 91, 89, 86, 82, 78, 75, 70, 69, 66, 63, 57, 51, 47],
  [105, 103, 96, 94, 94, 93, 88, 85, 81, 78, 74, 72, 67, 66, 64, 61, 56, 50],
  [102, 102, 97, 95, 93, 96, 88, 84, 80, 77, 74, 71, 66, 64, 65, 64, 61, 54],
  [100, 101, 98, 95, 93, 89, 87, 83, 81, 77, 75, 71, 68, 68, 66, 67, 66, 59],
  [98, 100, 99, 96, 94, 88, 87, 83, 83, 79, 76, 74, 71, 73, 67, 67, 70, 64],
  [96, 100, 100, 97, 94, 90, 89, 86, 82, 77, 79, 79, 76, 72, 67, 63, 64, 69],
  [95, 100, 99, 97, 96, 93, 92, 89, 87, 84, 84, 82, 78, 74, 69, 65, 63, 73],
  [94, 96, 96, 96, 96, 95, 94, 93, 91, 89, 87, 84, 80, 76, 72, 67, 63, 74],
]
const ground = (x: number, y: number) => {
  const u = Math.max(0, Math.min(16.999, (x - 156) / 2)),
    v = Math.max(0, Math.min(10.999, (y - 140) / 2)),
    i = Math.floor(u),
    j = Math.floor(v),
    f = u - i,
    g = v - j
  return (
    58 + ((GROUND[j][i] * (1 - f) + GROUND[j][i + 1] * f) * (1 - g) + (GROUND[j + 1][i] * (1 - f) + GROUND[j + 1][i + 1] * f) * g) / 100
  )
}
/** Height of the finished floor above sea level. */
export const floorAt = (x: number, y: number) => ground(x, y) + PATH + 0.02
/** What is left of a polygon inside a convex, counter-clockwise one. */
function clip(p: V2[], by: V2[]): V2[] {
  by.forEach((a, i) => {
    const b = by[(i + 1) % by.length],
      side = (q: V2) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])
    p = p.flatMap((q, k) => {
      const r = p[(k + 1) % p.length],
        [s, t] = [side(q), side(r)],
        cut: V2[] = s >= 0 !== t >= 0 ? [[q[0] + ((r[0] - q[0]) * s) / (s - t), q[1] + ((r[1] - q[1]) * s) / (s - t)]] : []
      return s >= 0 ? [q, ...cut] : cut
    })
  })
  return p
}
/** One layer over the ground, its rows running at a compass bearing. */
function layer(out: Part, area: V2[], p: Paint, bearing: number, lift: number, Z: number) {
  const part = new Part(),
    w = (-bearing * Math.PI) / 180,
    [c, s] = [Math.cos(w), Math.sin(w)],
    xs = area.map(q => q[0]),
    ys = area.map(q => q[1])
  for (let x = Math.floor(Math.min(...xs)); x < Math.max(...xs); x++)
    for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++) {
      const cell = clip(
        [
          [x, y],
          [x + 1, y],
          [x + 1, y + 1],
          [x, y + 1],
        ],
        area,
      )
      if (cell.length < 3) continue
      // the pattern is laid in the part's own frame, and the part is turned; one normal for all keeps the rows unbroken
      part.m.face(
        cell.map((q): V3 => [q[0] * c + q[1] * s, -q[0] * s + q[1] * c, ground(q[0], q[1]) + PATH + lift - Z]),
        p,
        [],
        undefined,
        [0, 0, 1],
      )
    }
  out.put(part, [0, 0, 0], w)
}

/** Block coordinates; `Z` is the height above sea level of its zero. */
export function courtFloor(Z: number): Part {
  const out = new Part(),
    a: V2 = [184.35, 147.2],
    b: V2 = [185.35, 151.1]
  const inner: V2[] = [
      [156.9, 142.5],
      [177, 140.7],
      [178.5, 158.4],
      [158.2, 159.9],
    ],
    outer: V2[] = [[177.15, 143.05], [184, 142.55], a, b, [186.4, 155.7], [178.35, 156.35]]
  layer(out, inner, setts, 322, 0.02, Z)
  layer(out, outer, setts, 322, 0.02, Z)
  layer(out, [a, [a[0] + 0.34, a[1] - 0.05], [b[0] + 0.34, b[1] - 0.05], b], drain, 13, 0.03, Z)
  // The mosaic strip, 0.9 m wide, along both walls and across the gate.
  for (const strip of [
    [
      [184.15, 142.65],
      [185.1, 142.55],
      [185.7, 147.1],
      [184.75, 147.25],
    ],
    [
      [a[0] + 0.34, a[1] - 0.05],
      [a[0] + 1.35, a[1] - 0.1],
      [b[0] + 1.35, b[1] - 0.2],
      [b[0] + 0.34, b[1] - 0.05],
    ],
    [
      [185.7, 151],
      [186.7, 150.9],
      [187.75, 155.45],
      [186.75, 155.6],
    ],
  ] as V2[][])
    layer(out, strip, mosaic, 13, 0.045, Z)
  return out
}
