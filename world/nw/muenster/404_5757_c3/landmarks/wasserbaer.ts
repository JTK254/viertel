// The Wasserbär: a steep brick weir wall in the pond, with a small house on it that is flat to the north and half round
// to the south. y runs along the wall to the north, x to the east, z = 0 at the lawn (57.45 m above sea level).
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, random } from '../../../../../kit/shapes.ts'
import { solid } from './mauerwerk.ts'
import { spielplatz } from './spielplatz.ts'

const BRICK: Paint = { mat: 'brick', tint: '#6c5146' },
  DARK: Paint = { mat: 'brick', tint: '#5d4a3f' },
  STONES: Paint[] = ['#857d69', '#77705d', '#8f8672', '#6d6858'].map(t => ({ mat: 'dressed', tint: t })),
  BRICKS: Paint[] = ['#7d5546', '#5d463d', '#8b6455', '#6f5a4e', '#94705f', '#4f423b'].map(t => ({ mat: 'plain', tint: t })),
  MOSS: Paint[] = ['#58592f', '#4d5230', '#63613a'].map(t => ({ mat: 'plain', tint: t }))

export default landmark({
  title: 'Wasserbär and playground',
  sources: [
    'outline and heights: official survey, Geobasis NRW',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Alter_Zoo,_Wasserb%C3%A4r_--_2016_--_1546.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Alter_Zoo,_Wasserb%C3%A4r_--_2016_--_1565.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Alter_Zoo,_Wasserb%C3%A4r_--_2020_--_9294.jpg',
    'photos by Dietmar Rabich, CC BY-SA 4.0',
    'playground: aerial picture, Geobasis NRW, heights from the shadows',
  ],
  at: [123.12, 99.48],
  bearing: 189.1,
  z: 57.45,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      r = random(8),
      H = 9.35,
      W = 1.55,
      E = 0.3,
      T = 1.72,
      len = Math.hypot(W - 0.12, T - E),
      /** Single bricks that stand out in colour, and moss low down on the shady side. */
      speckle = (f: Face, u0: number, u1: number, v0: number, v1: number, n: number, moss = 0, ok = (_u: number, _v: number) => true) => {
        if (!fine) return
        for (let i = 0; i < n; i++) {
          const u = u0 + Math.round(r.range(0, u1 - u0 - 0.26) / 0.13) * 0.13,
            v = v0 + Math.round(r.range(0, v1 - v0 - 0.08) / 0.08) * 0.08
          if (!ok(u, v) || !ok(u + 0.24, v + 0.07)) continue
          f.panel(m, u, v, u + 0.23, v + 0.062, 0.006, r() < moss * (1 - (v - v0) / (v1 - v0)) ? r.pick(MOSS) : r.pick(BRICKS))
        }
      }
    // ---- the long wall, both sides sloping up to a coping of stone
    for (const s of [1, -1]) {
      const low = s * W,
        top = s * 0.12,
        a: V3 = [low, s > 0 ? -H : H, 0],
        f = new Face([low, s * -H, 0], [s, 0, 0], [0, s, 0])
      m.face([f.at(0, -1.4), f.at(2 * H, -1.4), f.at(2 * H, E - 0.02), f.at(0, E - 0.02)], STONES[1])
      const slope = new Face([a[0], a[1], E], [(s * (T - E)) / len, 0, (W - 0.12) / len], [0, s, 0])
      m.face(
        [
          [low, s * -H, E],
          [low, s * H, E],
          [top, s * H - s * 0.12, T],
          [top, s * -H + s * 0.12, T],
        ],
        BRICK,
      )
      speckle(slope, 0.1, 2 * H - 0.1, 0.02, len - 0.04, 900, s < 0 ? 0.75 : 0.35)
      if (!fine) continue
      for (let u = 0; u < 2 * H - 0.1;) {
        const e = Math.min(2 * H, u + r.range(0.7, 1.35))
        f.block(m, u + 0.01, -0.5, e - 0.01, E, 0, r.range(0.03, 0.07), r.pick(STONES))
        u = e
      }
    }
    for (const s of [1, -1])
      m.face(
        s > 0
          ? [
              [W, H, -1.4],
              [-W, H, -1.4],
              [-W, H, E],
              [-0.12, H - 0.12, T],
              [0.12, H - 0.12, T],
              [W, H, E],
            ]
          : [
              [-W, -H, -1.4],
              [W, -H, -1.4],
              [W, -H, E],
              [0.12, -H + 0.12, T],
              [-0.12, -H + 0.12, T],
              [-W, -H, E],
            ],
        DARK,
      )
    if (fine)
      for (let y = -H + 0.1; y < H - 0.2;) {
        const e = Math.min(H - 0.1, y + r.range(0.6, 1.05)),
          c = r.range(-0.015, 0.015),
          q = (x: number, yy: number, z: number): V3 => [x, yy, T + z + c]
        m.paint(r.pick(STONES))
        const p: [number, number][] = [
          [0.24, -0.1],
          [0.2, 0.02],
          [0, 0.1],
          [-0.2, 0.02],
          [-0.24, -0.1],
        ]
        for (let i = 0; i < 4; i++)
          m.face([
            q(p[i][0], y + 0.01, p[i][1]),
            q(p[i][0], e - 0.01, p[i][1]),
            q(p[i + 1][0], e - 0.01, p[i + 1][1]),
            q(p[i + 1][0], y + 0.01, p[i + 1][1]),
          ])
        m.face(p.map(k => q(k[0], y + 0.01, k[1])))
        m.face(p.map(k => q(k[0], e - 0.01, k[1])).reverse())
        y = e
      }
    else
      m.face(
        [
          [0.2, -H, T],
          [0.2, H, T],
          [-0.2, H, T],
          [-0.2, -H, T],
        ],
        STONES[0],
      )

    // ---- the little house: straight wall to the north with a pointed gable, a half cone behind it
    const cx = 0.28,
      y0 = 3.86,
      R = 2.05,
      eave = 3.4,
      apex = 5.42,
      n = fine ? 18 : 8,
      arc = (i: number, rr = R): V2 => {
        const a = -Math.PI + (Math.PI * i) / n
        return [cx + Math.cos(a) * rr, y0 + Math.sin(a) * rr]
      }
    const north = new Face([cx + R, y0, 0], [0, 1, 0], [-1, 0, 0])
    m.face([north.at(0, -1.4), north.at(2 * R, -1.4), north.at(2 * R, eave), north.at(R, apex), north.at(0, eave)], BRICK)
    speckle(north, 0.05, 2 * R - 0.05, 0.1, apex, 700, 0.1, (u, v) => v < eave || Math.abs(u - R) < ((apex - v) / (apex - eave)) * R - 0.05)
    for (let i = 0; i < n; i++) {
      const a = arc(i),
        b = arc(i + 1)
      m.face(
        [
          [a[0], a[1], -1.4],
          [b[0], b[1], -1.4],
          [b[0], b[1], eave],
          [a[0], a[1], eave],
        ],
        BRICK,
      )
      const c = arc(i, R + 0.08),
        d = arc(i + 1, R + 0.08)
      m.face(
        [
          [c[0], c[1], eave - 0.06],
          [d[0], d[1], eave - 0.06],
          [cx, y0, apex],
        ],
        DARK,
      )
      if (fine) {
        m.face(
          [
            [a[0], a[1], eave - 0.12],
            [b[0], b[1], eave - 0.12],
            [d[0], d[1], eave - 0.06],
            [c[0], c[1], eave - 0.06],
          ],
          DARK,
        )
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
          f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0])
        for (let k = 0; k < 42; k++) {
          const v = 0.55 + Math.round(r.range(0, 2.7) / 0.08) * 0.08
          f.panel(m, 0.02, v, L * r.range(0.4, 0.95), v + 0.062, 0.006, r.chance(0.12) ? r.pick(MOSS) : r.pick(BRICKS))
        }
        f.block(m, 0, -0.6, L, 0.52, 0, 0.06, r.pick(STONES))
      }
    }
    if (fine) {
      // corner stones in turn long and short, and a band of stone low down on the flat side
      for (let i = 0; i < 7; i++) {
        const v0 = -0.3 + i * 0.53,
          l = i % 2 ? 0.34 : 0.62
        north.block(m, 0, v0 + 0.01, l, v0 + 0.52, 0, 0.05, r.pick(STONES))
        north.block(m, 2 * R - l, v0 + 0.01, 2 * R, v0 + 0.52, 0, 0.05, r.pick(STONES))
      }
      for (let u = 0.62; u < 2 * R - 0.7; u += 0.72) north.block(m, u, -0.3, u + 0.7, 0.24, 0, 0.05, r.pick(STONES))
      north.block(m, R + 0.4, 0.05, R + 1.5, 0.22, 0, 0.42, STONES[0])
      // verge of the gable
      for (const s of [1, -1]) {
        const p = (k: number, d: number, up: number): V3 => north.at(R + s * R * (1 - k), eave + (apex - eave) * k + up, d)
        const q = [p(0, 0.05, 0), p(1, 0.05, 0), p(1, 0.05, 0.1), p(0, 0.05, 0.1)]
        m.face(s < 0 ? q : [...q].reverse(), DARK)
        const t = [p(0, 0.05, 0.1), p(1, 0.05, 0.1), p(1, -0.1, 0.1), p(0, -0.1, 0.1)]
        m.face(s < 0 ? t : [...t].reverse(), DARK)
      }
    }
    // the slope is far too steep to walk on: a plain box is what one meets
    solid(out, -W, -H, W, H, -1.4, 1.5)
    solid(out, cx - R, y0 - R * 0.9, cx + R, y0, -1.4, 3.5)
    // the playground, 34 m to the north-east: turned back to the compass, 1.1 m higher
    const t = (9.1 * Math.PI) / 180,
      dx = 139 - 123.12,
      dy = 130 - 99.48
    out.put(spielplatz(fine), [dx * Math.cos(t) - dy * Math.sin(t), dx * Math.sin(t) + dy * Math.cos(t), 58.55 - 57.45], t)
    return out
  },
})
