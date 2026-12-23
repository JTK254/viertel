// Bicycles, the way Münster moves. Facing south (−y), origin on the ground below the middle of the frame.
import { Mesh, type Paint, type V3 } from './mesh.ts'
import { box, lathe, random, tube } from './shapes.ts'

export const BIKE_KINDS = ['holland', 'trekking', 'diamond'] as const
export type BikeKind = (typeof BIKE_KINDS)[number]
const FRAME: Paint = { mat: 'lacquer', tint: '#ffffff' },
  RUBBER: Paint = { mat: 'paint', tint: '#191a1a' },
  STEEL: Paint = { mat: 'metal', tint: '#9ca2a4' },
  SADDLE: Paint = { mat: 'plain', tint: '#33261d' }
export function bikeOf(seed: number) {
  const r = random(`bike${seed}`)
  return {
    kind: r.weighted<BikeKind>([
      ['holland', 5],
      ['trekking', 4],
      ['diamond', 2],
    ]),
    paint: r.weighted([
      ['#17191a', 8],
      ['#23324a', 3],
      ['#5c6163', 3],
      ['#7d1f1d', 2],
      ['#2d4a38', 2],
      ['#c9ccc9', 2],
      ['#33718a', 1],
      ['#d8c9a0', 1],
    ] as [string, number][]),
    basket: r.chance(0.28),
  }
}

export function bikeModel(kind: BikeKind, detail: 0 | 1 | 2, basket = false): Mesh {
  const m = new Mesh(),
    R = 0.345,
    F = 0.56,
    B = -0.5,
    fine = detail === 2,
    sides = fine ? 6 : 3
  m.solid = false
  const p = (f: number, z: number, x = 0): V3 => [x, -f, z],
    rod = (l: V3[], r: number, c: Paint, s = sides) => tube(m, l, r, s, c)
  for (const f of [F, B]) {
    const n = fine ? 26 : detail ? 12 : 8,
      ring = (r: number, t: number, c: Paint, s: number) =>
        rod(
          Array.from({ length: n + 1 }, (_, i) => p(f + Math.cos((i / n) * 6.2832) * r, R + Math.sin((i / n) * 6.2832) * r)),
          t,
          c,
          s,
        )
    ring(R - 0.018, 0.018, RUBBER, fine ? 6 : 3)
    if (fine) {
      ring(R - 0.04, 0.01, STEEL, 4)
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * 6.2832
        rod(
          [
            p(f + Math.cos(a) * 0.02, R + Math.sin(a) * 0.02, i % 2 ? 0.025 : -0.025),
            p(f + Math.cos(a + 0.5) * (R - 0.045), R + Math.sin(a + 0.5) * (R - 0.045)),
          ],
          0.0014,
          STEEL,
          3,
        )
      }
      rod([p(f, R, -0.05), p(f, R, 0.05)], 0.02, STEEL)
    }
    if (detail && kind !== 'diamond') {
      const a0 = f > 0 ? 0.35 : 0.1,
        a1 = f > 0 ? 2.5 : 3.1
      m.paint(kind === 'holland' ? { mat: 'lacquer', tint: '#17191a' } : { mat: 'lacquer', tint: '#767c7e' })
      const k = fine ? 9 : 4
      m.sheet(k, 2, (i, c) => {
        const a = a0 + ((a1 - a0) * i) / (k - 1),
          r = R + 0.022
        return {
          p: p(f + Math.cos(a) * r, R + Math.sin(a) * r, c ? 0.027 : -0.027),
          n: [0, -Math.cos(a), Math.sin(a)],
          u: i * 0.1,
          v: c * 0.05,
        }
      })
      m.sheet(
        k,
        2,
        (i, c) => {
          const a = a0 + ((a1 - a0) * i) / (k - 1),
            r = R + 0.02
          return {
            p: p(f + Math.cos(a) * r, R + Math.sin(a) * r, c ? 0.027 : -0.027),
            n: [0, Math.cos(a), -Math.sin(a)],
            u: i * 0.1,
            v: c * 0.05,
          }
        },
        true,
      )
    }
  }
  const bb = p(-0.05, 0.29),
    head0 = p(0.36, 0.66),
    head1 = p(0.31, 0.86),
    seat = p(-0.27, 0.82),
    rear = p(B, R),
    r = fine ? 0.017 : 0.02
  if (kind === 'holland') rod([head0, p(0.2, 0.5), p(0.06, 0.38), bb], r * 1.15, FRAME)
  else rod([p(0.37, 0.64), bb], r * 1.1, FRAME)
  if (kind === 'trekking') rod([p(0.34, 0.78), p(-0.17, 0.55)], r, FRAME)
  if (kind === 'diamond') rod([p(0.325, 0.83), p(-0.245, 0.79)], r, FRAME)
  rod([bb, seat], r, FRAME)
  rod([head0, head1], r * 1.2, FRAME)
  for (const x of fine ? [-0.05, 0.05] : [0]) {
    rod([bb, p(B, R, x)], 0.009, FRAME)
    rod([p(-0.22, 0.72), p(B, R, x)], 0.008, FRAME)
    rod([p(0.375, 0.64, x * 0.7), p(F, R, x)], 0.012, FRAME)
  }
  rod([seat, p(-0.3, 0.93)], 0.012, STEEL)
  if (detail) {
    box(m, [0, 0.3, 0.93], 0.15, 0.25, 0.045, 0, SADDLE, true)
    box(m, [0, 0.16, 0.94], 0.05, 0.12, 0.035, 0, SADDLE, true)
  }
  rod([head1, p(0.28, 1.02)], 0.012, STEEL)
  const hb =
    kind === 'diamond'
      ? [p(0.3, 1.0, -0.29), p(0.33, 1.02, 0), p(0.3, 1.0, 0.29)]
      : [p(0.02, 1.04, -0.28), p(0.18, 1.06, -0.24), p(0.3, 1.04, 0), p(0.18, 1.06, 0.24), p(0.02, 1.04, 0.28)]
  rod(hb, 0.011, STEEL)
  if (fine) {
    for (const s of [-1, 1]) {
      const a = hb[s < 0 ? 0 : hb.length - 1],
        b = hb[s < 0 ? 1 : hb.length - 2]
      rod([a, [a[0] + (b[0] - a[0]) * 0.5, a[1] + (b[1] - a[1]) * 0.5, a[2] + (b[2] - a[2]) * 0.5]], 0.016, SADDLE)
      rod([p(-0.05, 0.29, s * 0.05), p(-0.05 + s * 0.15, 0.29 - s * 0.07, s * 0.08)], 0.009, STEEL)
      box(m, p(-0.05 + s * 0.16, 0.27 - s * 0.07, s * 0.12), 0.09, 0.06, 0.02, 0, RUBBER, true)
    }
    box(m, p(-0.24, 0.23, 0.055), 0.012, 0.46, 0.09, 0, kind === 'holland' ? RUBBER : STEEL, true)
    lathe(
      m,
      p(0.47, 0.78),
      [
        [0.01, -0.03],
        [0.04, 0],
        [0.035, 0.04],
        [0, 0.05],
      ],
      8,
      { mat: 'lacquer', tint: '#c9ced0' },
    )
    box(m, p(B - 0.33, 0.62), 0.05, 0.02, 0.04, 0, { mat: 'lacquer', tint: '#8c1512' }, true)
    if (kind !== 'diamond') {
      for (const x of [-0.05, 0.05]) rod([p(-0.3, 0.74, x), p(-0.74, 0.74, x)], 0.006, STEEL)
      for (const f of [-0.36, -0.5, -0.64, -0.74]) rod([p(f, 0.74, -0.05), p(f, 0.74, 0.05)], 0.005, STEEL)
      for (const x of [-0.055, 0.055]) rod([p(B, R, x), p(-0.6, 0.74, x)], 0.005, STEEL)
    }
    rod([p(-0.14, 0.29, 0.06), p(-0.2, 0.01, 0.17)], 0.008, STEEL)
  } else if (detail && kind !== 'diamond') box(m, p(-0.52, 0.73), 0.11, 0.44, 0.02, 0, STEEL, true)
  if (basket && detail) {
    const w: Paint = { mat: 'wood', tint: '#7a5a38' },
      z = 0.8,
      f = 0.52
    for (const [x, y, a, b] of [
      [0, -0.13, 0.36, 0.012],
      [0, 0.13, 0.36, 0.012],
      [-0.18, 0, 0.012, 0.27],
      [0.18, 0, 0.012, 0.27],
    ])
      box(m, [x, -f + y, z], a, b, 0.22, 0, w, true)
    box(m, [0, -f, z], 0.36, 0.27, 0.012, 0, w, true)
  }
  return m
}
