// The two brick gables of the English department towards Johannisstraße. The survey has their triangles, the kit
// lays tiles on them. Read from three photos of the tower and its neighbours (Dietmar Rabich, 2020 and 2022):
// the gable heads stand 10.05 m apart there and 10.1 m apart in the survey, the heads begin at 78.0 and 78.1 m.
import { mould, stoneWindow } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, tube } from '../../../../../kit/shapes.ts'

const brick: Paint = { mat: 'brick-fine', tint: '#71493d' },
  stone: Paint = { mat: 'stone', tint: '#ceb993' },
  ashlar: Paint = { mat: 'dressed', tint: '#bda784' },
  lead: Paint = { mat: 'metal', tint: '#6d7478' },
  copper: Paint = { mat: 'copper', tint: '#5f9c86' }
// The front from its northern end to the corner by the tower, as one sees it from the street.
const A: V2 = [104.5, 158.37],
  B: V2 = [102.38, 139.8]
const FOOT = 70.7,
  KNEE = 72.4,
  HEAD = 78,
  HALF = 4.6,
  NECK = 0.95

export function gables(fine: boolean, Z: number): Part {
  const out = new Part(),
    m = out.m,
    l = Math.hypot(B[0] - A[0], B[1] - A[1]),
    f = new Face([A[0], A[1], -Z], [(B[1] - A[1]) / l, (A[0] - B[0]) / l, 0]),
    D = 0.07,
    BACK = -0.42
  for (const c of [3.7, 13.86]) {
    const left = Math.max(c - HALF, -0.9),
      right = Math.min(c + HALF, l + 0.02),
      line: V2[] = [
        [left, FOOT],
        [right, FOOT],
        [right, KNEE],
        [c + NECK, HEAD],
        [c - NECK, HEAD],
        [left, KNEE],
      ],
      round: V3[] = Array.from({ length: 24 }, (_, i) =>
        f.at(c + 0.42 * Math.cos((i * Math.PI) / 12), 75.95 + 0.42 * Math.sin((i * Math.PI) / 12), D),
      ),
      small: V3[] = [f.at(c - 0.86, 71.5, D), f.at(c + 0.86, 71.5, D), f.at(c + 0.86, 72.45, D), f.at(c - 0.86, 72.45, D)]
    m.face(
      line.map(q => f.at(q[0], q[1], D)),
      brick,
      fine ? [round, small] : [],
    )
    m.face(line.map(q => f.at(q[0], q[1], BACK)).reverse(), brick)
    // Coping on both slopes: a stone edge below, a sheet of lead on top.
    for (const s of [-1, 1]) {
      const lo: V2 = [s < 0 ? left : right, KNEE],
        hi: V2 = [c + s * NECK, HEAD],
        q = (p: V2, z: number, d: number): V3 => f.at(p[0], p[1] + z, d),
        side = (...p: V3[]) => (s > 0 ? p : p.reverse())
      m.face(side(q(lo, 0.16, 0.2), q(lo, 0.16, BACK - 0.08), q(hi, 0.16, BACK - 0.08), q(hi, 0.16, 0.2)), lead)
      m.face(side(q(lo, -0.12, 0.17), q(lo, 0.16, 0.17), q(hi, 0.16, 0.17), q(hi, -0.12, 0.17)), stone)
      m.face(side(q(hi, -0.12, 0.17), q(hi, -0.12, 0), q(lo, -0.12, 0), q(lo, -0.12, 0.17)), stone)
      m.face(side(q(hi, 0.16, BACK - 0.08), q(lo, 0.16, BACK - 0.08), q(lo, -0.5, BACK - 0.08), q(hi, -0.5, BACK - 0.08)), lead)
      // The kneeler sticks out beyond the corner.
      const k0 = s < 0 ? left - 0.12 : right - 0.62,
        k1 = s < 0 ? left + 0.62 : right + 0.12
      f.block(m, k0 + 0.1, 71.02, k1 - 0.1, 71.9, BACK, 0.12, ashlar)
      f.block(m, k0, 71.9, k1, 72.32, BACK - 0.05, 0.24, stone)
      f.block(m, k0 - 0.05, 72.32, k1 + 0.05, 72.44, BACK - 0.1, 0.3, lead)
    }
    // The head: brick between stone corners under a little roof with a point.
    f.block(m, c - NECK, HEAD - 0.12, c + NECK, HEAD + 0.12, BACK - 0.12, 0.26, stone)
    f.block(m, c - 0.78, HEAD + 0.12, c + 0.78, HEAD + 1.42, BACK - 0.06, 0.1, brick)
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const w = i % 2 ? 0.2 : 0.32,
          a = c + s * 0.8
        f.block(
          m,
          Math.min(a, a - s * w),
          HEAD + 0.12 + i * 0.325,
          Math.max(a, a - s * w),
          HEAD + 0.445 + i * 0.325,
          BACK - 0.08,
          0.13,
          stone,
        )
      }
    f.block(m, c - 0.98, HEAD + 1.42, c + 0.98, HEAD + 1.58, BACK - 0.2, 0.32, stone)
    const top = HEAD + 1.58,
      peak = top + 0.72
    m.face([f.at(c - 0.98, top, 0.26), f.at(c + 0.98, top, 0.26), f.at(c, peak, 0.26)], ashlar)
    m.face([f.at(c + 0.98, top, BACK - 0.14), f.at(c - 0.98, top, BACK - 0.14), f.at(c, peak, BACK - 0.14)], ashlar)
    for (const s of [-1, 1]) {
      const p = [
        f.at(c + s * 1.06, top - 0.02, 0.36),
        f.at(c + s * 1.06, top - 0.02, BACK - 0.24),
        f.at(c, peak + 0.06, BACK - 0.24),
        f.at(c, peak + 0.06, 0.36),
      ]
      m.face(s > 0 ? p : [...p].reverse(), lead)
      m.face((s > 0 ? p : [...p].reverse()).map((v): V3 => [v[0], v[1], v[2] - 0.05]).reverse(), lead)
    }
    if (!fine) continue
    tube(m, [f.at(c, peak, -0.2), f.at(c, peak + 1, -0.2)], 0.012, 4, lead)
    // Two strings across the gable.
    for (const [z, w0, w1] of [
      [FOOT, left, right],
      [73.95, c - HALF + (73.95 - KNEE) / 1.55 + 0.12, c + HALF - (73.95 - KNEE) / 1.55 - 0.12],
    ])
      mould(
        m,
        f,
        [
          [Math.max(w0, left), z],
          [Math.min(w1, right), z],
        ],
        [
          [0, D],
          [0.02, D + 0.09],
          [0.1, D + 0.14],
          [0.16, D + 0.05],
          [0.2, D],
        ],
        lead,
      )
    // Round window in a stone ring.
    const rim = Array.from({ length: 25 }, (_, i) =>
      f.at(c + 0.49 * Math.cos((i * Math.PI) / 12), 75.95 + 0.49 * Math.sin((i * Math.PI) / 12), D + 0.02),
    )
    tube(m, rim, 0.09, 6, stone)
    m.face(
      round.map((_, i) => f.at(c + 0.44 * Math.cos((i * Math.PI) / 12), 75.95 + 0.44 * Math.sin((i * Math.PI) / 12), D - 0.14)),
      { mat: 'paint', tint: '#30383c' },
    )
    for (const [x, y] of [
      [1, 0],
      [0, 1],
    ])
      tube(m, [f.at(c - 0.42 * x, 75.95 - 0.42 * y, D - 0.11), f.at(c + 0.42 * x, 75.95 + 0.42 * y, D - 0.11)], 0.022, 4, stone)
    // Two-light window under its own small gable.
    const pane = stoneWindow(
      { w: 0.74, h: 0.95, sashes: 1, bars: [2, 2], transom: 0, frame: '#f3ebdc', trim: stone, surround: 0.06, deep: 0.14, sill: 0 },
      fine,
    )
    for (const s of [-1, 1]) {
      out.on(f, pane, c + s * 0.45, 71.5, D)
      f.block(m, c + s * 0.98 - 0.13, 71.35, c + s * 0.98 + 0.13, 72.55, D, D + 0.13, stone)
      const p = (u: number, z: number, d: number) => f.at(c + s * u, z, d),
        g = [p(1.22, 72.7, D + 0.24), p(1.22, 72.82, D + 0.24), p(0, 73.42, D + 0.24), p(0, 73.3, D + 0.24)],
        t = [p(1.22, 72.82, D + 0.26), p(1.22, 72.82, D), p(0, 73.42, D), p(0, 73.42, D + 0.26)]
      m.face(s > 0 ? g : g.reverse(), stone)
      m.face(s > 0 ? t : t.reverse(), lead)
    }
    f.block(m, c - 0.09, 71.5, c + 0.09, 72.45, D - 0.1, D + 0.05, stone)
    f.block(m, c - 1.2, 71.3, c + 1.2, 71.44, D, D + 0.17, stone)
    f.block(m, c - 1.2, 72.55, c + 1.2, 72.72, D, D + 0.22, stone)
    m.face([f.at(c - 1.15, 72.72, D + 0.06), f.at(c + 1.15, 72.72, D + 0.06), f.at(c, 73.34, D + 0.06)], ashlar)
  }
  // Where two surveyed houses meet, the plinth has a gap as wide as a finger.
  if (fine) for (const u of [7.99, 9.49]) f.block(m, u - 0.12, 54.9, u + 0.12, 58.68, -0.1, 0.075, { mat: 'ashlar', tint: '#ad987d' })
  // Rain from the valley between both roofs runs through a copper box into a long pipe.
  f.block(m, 8.32, 70.6, 9.24, 72.3, BACK, 0.02, ashlar)
  f.block(m, 8.3, 72.3, 9.26, 72.42, BACK, 0.2, lead)
  if (fine) {
    f.block(m, 8.56, 71.1, 9, 71.55, 0.02, 0.36, copper)
    tube(m, [f.at(8.78, 71.15, 0.18), f.at(8.78, 70.4, 0.14), f.at(8.78, 54.9, 0.14)], 0.065, 8, copper)
  }
  return out
}
