// The playground of the old zoo. No free photo from the ground was found, so places, widths and heights come from the
// aerial picture: a shadow there is about 2.6 times as long as the thing is high (checked at the nest swing).
// What a shadow cannot tell, such as roof, panels and riders, is kept plain and marked as a guess.
// x runs east, y north, z = 0 at the sand (58.55 m above sea level), origin at x 139, y 130 of the block.
// A block may have eight landmarks, so the neighbour in the pond, wasserbaer.ts, puts this one into the world.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, tube } from '../../../../../kit/shapes.ts'
import { solid } from './mauerwerk.ts'

const LOG: Paint = { mat: 'wood', tint: '#7d6a50' },
  PLANK: Paint = { mat: 'wood', tint: '#8f7a5c' },
  STEEL: Paint = { mat: 'metal', tint: '#8b9092' },
  ROPE: Paint = { mat: 'plain', tint: '#4a4438' },
  RED: Paint = { mat: 'lacquer', tint: '#a5392c' },
  PALE: Paint = { mat: 'lacquer', tint: '#b9b6aa' }

/** Block metres to metres of this landmark. */
const X = (x: number) => x - 139,
  Y = (y: number) => y - 130

export function spielplatz(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    sides = fine ? 8 : 4,
    pole = (a: V3, b: V3, r: number, p: Paint) => tube(m, [a, b], r, sides, p, true),
    post = (x: number, y: number, h: number, r: number, p: Paint) => {
      pole([x, y, -0.4], [x, y, h], r, p)
      solid(out, x - r, y - r, x + r, y + r, -0.4, h)
    },
    /** A chute between two heights, falling to the south, with a raised rim on both sides. */
    slide = (x: number, y0: number, z0: number, y1: number, w: number, p: Paint) => {
      const flat = y1 + 0.55,
        q: V2[] = [
          [y0, z0],
          [flat, 0.32],
          [y1, 0.28],
        ]
      for (let i = 0; i < 2; i++) {
        const [a, za] = q[i],
          [b, zb] = q[i + 1]
        m.paint(p)
        m.face([
          [x - w, b, zb],
          [x + w, b, zb],
          [x + w, a, za],
          [x - w, a, za],
        ])
        m.face([
          [x - w, a, za - 0.05],
          [x + w, a, za - 0.05],
          [x + w, b, zb - 0.05],
          [x - w, b, zb - 0.05],
        ])
      }
      for (const s of [-1, 1])
        tube(
          m,
          q.map(([y, z]): V3 => [x + s * w, y, z + 0.09]),
          0.06,
          sides,
          p,
          true,
        )
      solid(out, x - w, y1, x + w, flat, -0.2, 0.3)
      // the steep part is met as three steps, so that nobody walks through it
      for (let i = 0; i < 3; i++) {
        const a = flat + ((y0 - flat) * i) / 3
        solid(out, x - w, a, x + w, a + (y0 - flat) / 3, -0.2, 0.32 + ((z0 - 0.32) * (i + 0.5)) / 3)
      }
    }

  // ---- nest swing: two trestles, a beam, a basket on four ropes
  {
    const y = Y(118.9),
      a = X(142.9),
      b = X(146.9),
      h = 2.15
    for (const x of [a, b])
      for (const s of [-1, 1]) {
        pole([x, y + s * 0.95, -0.4], [x + (x === a ? 0.2 : -0.2), y, h], 0.06, LOG)
        solid(out, x - 0.1, y + s * 0.75 - 0.15, x + 0.1, y + s * 0.75 + 0.15, -0.4, 1.2)
      }
    pole([a, y, h], [b, y, h], 0.075, LOG)
    const c: V3 = [(a + b) / 2, y, 0.48],
      n = fine ? 20 : 8,
      rim: V3[] = Array.from({ length: n + 1 }, (_, i) => [
        c[0] + Math.cos((i / n) * Math.PI * 2) * 0.56,
        y + Math.sin((i / n) * Math.PI * 2) * 0.56,
        c[2],
      ])
    tube(m, rim, 0.05, sides, ROPE)
    if (fine) {
      for (let i = -3; i <= 3; i++) {
        const d = i * 0.14,
          l = Math.sqrt(0.56 * 0.56 - d * d)
        pole([c[0] + d, y - l, c[2] - 0.03], [c[0] + d, y + l, c[2] - 0.03], 0.012, ROPE)
        pole([c[0] - l, y + d, c[2] - 0.03], [c[0] + l, y + d, c[2] - 0.03], 0.012, ROPE)
      }
      for (const s of [-1, 1]) for (const t of [-1, 1]) pole([c[0] + s * 0.4, y + t * 0.4, c[2]], [c[0] + s * 0.62, y, h], 0.014, ROPE)
    }
    solid(out, c[0] - 0.45, y - 0.45, c[0] + 0.45, y + 0.45, 0.1, 0.5)
  }

  // ---- three turning bars in a row, the middle one highest
  {
    const xs = [143.75, 145.1, 146.45, 147.8].map(X),
      y = Y(126.2),
      hs = [0.85, 1.05, 0.72]
    xs.forEach((x, i) => post(x, y, Math.max(hs[i - 1] ?? 0, hs[i] ?? 0) + 0.04, 0.05, LOG))
    hs.forEach((h, i) => {
      pole([xs[i], y, h], [xs[i + 1], y, h], 0.02, STEEL)
      solid(out, xs[i], y - 0.04, xs[i + 1], y + 0.04, 0, h)
    })
  }

  // ---- play tower in the west: four tall posts, a deck, a roof (guessed), slide to the south, two slanting poles
  {
    const cx = X(129.5),
      y0 = Y(133.6),
      w = 0.8,
      deck = 1.9,
      eave = 3.7
    for (const s of [-1, 1]) for (const t of [-1, 1]) post(cx + s * w, y0 + w + t * w, eave, 0.08, LOG)
    box(m, [cx, y0 + w, deck - 0.1], 2 * w + 0.16, 2 * w + 0.16, 0.1, 0, PLANK, true)
    solid(out, cx - w, y0, cx + w, y0 + 2 * w, deck - 0.1, deck)
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) box(m, [cx + s * w, y0 + w, deck + 0.08 + i * 0.2], 0.03, 2 * w, 0.15, 0, PLANK, true)
      // seen from above two poles lean against the tower, their feet 2.3 m to the side
      pole([cx + s * 2.25 + 0.1, Y(131.8), -0.3], [cx + s * w, y0, deck + 0.9], 0.07, LOG)
    }
    for (let i = 0; i < 4; i++) box(m, [cx, y0 + 2 * w, deck + 0.08 + i * 0.2], 2 * w, 0.03, 0.15, 0, PLANK, true)
    const e = w + 0.25,
      r: V3[] = [
        [cx - e, y0 + w - e, eave],
        [cx + e, y0 + w - e, eave],
        [cx + e, y0 + w + e, eave],
        [cx - e, y0 + w + e, eave],
      ]
    for (let i = 0; i < 4; i++) m.paint(PLANK).face([r[i], r[(i + 1) % 4], [cx, y0 + w, 4.75]])
    m.face([...r].reverse())
    if (fine) for (let i = 1; i < 6; i++) pole([cx - w, y0 + 2 * w + 0.12, i * 0.32], [cx + w, y0 + 2 * w + 0.12, i * 0.32], 0.03, LOG)
    slide(cx, y0, deck, Y(130.9), 0.26, STEEL)
  }

  // ---- small climbing deck in the middle: two tall poles, one red and one pale panel (shapes guessed)
  {
    const cx = X(138.6),
      cy = Y(125.6),
      deck = 0.95
    for (const s of [-1, 1]) {
      post(cx + s * 0.75, cy - 0.6, 1.75, 0.07, LOG)
      post(cx + s * 0.75, cy + 0.6, 4.4, 0.08, LOG)
    }
    box(m, [cx, cy, deck - 0.1], 1.62, 1.32, 0.1, 0, PLANK, true)
    solid(out, cx - 0.75, cy - 0.6, cx + 0.75, cy + 0.6, 0, deck)
    pole([cx - 0.75, cy + 0.6, 4.25], [cx + 0.75, cy + 0.6, 4.25], 0.06, LOG)
    box(m, [cx - 0.75, cy, deck + 0.08], 0.03, 1.1, 0.6, 0, PALE, true)
    if (fine) for (const d of [-0.35, 0, 0.35]) pole([cx + d, cy + 0.6, deck], [cx + d, cy + 0.6, 4.25], 0.015, ROPE)
    slide(cx + 0.38, cy - 0.6, deck, Y(123.7), 0.24, RED)
  }

  // ---- two spring riders without a shape of their own
  for (const [x, y, turn] of [
    [134.4, 127.4, 0.6],
    [133.1, 124.8, 1.6],
  ]) {
    const c = Math.cos(turn),
      s = Math.sin(turn),
      at = (u: number, z: number): V3 => [X(x) + c * u, Y(y) + s * u, z]
    if (fine)
      tube(
        m,
        Array.from({ length: 33 }, (_, i): V3 => [X(x) + Math.cos(i * 0.785) * 0.1, Y(y) + Math.sin(i * 0.785) * 0.1, i * 0.0125]),
        0.016,
        5,
        STEEL,
      )
    box(m, at(0, 0.4), 0.75, 0.24, 0.2, turn, PLANK, true)
    box(m, at(0.32, 0.6), 0.16, 0.05, 0.28, turn, PLANK)
    pole(
      [at(0.3, 0.8)[0] - s * 0.2, at(0.3, 0.8)[1] + c * 0.2, 0.8],
      [at(0.3, 0.8)[0] + s * 0.2, at(0.3, 0.8)[1] - c * 0.2, 0.8],
      0.018,
      STEEL,
    )
    solid(out, X(x) - 0.25, Y(y) - 0.25, X(x) + 0.25, Y(y) + 0.25, 0, 0.6)
  }

  // ---- low timber edges in the sand and a log to sit on
  const beam = (a: V2, b: V2, h: number) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    box(m, [X((a[0] + b[0]) / 2), Y((a[1] + b[1]) / 2), -0.1], l + 0.2, 0.2, h + 0.1, Math.atan2(b[1] - a[1], b[0] - a[0]), LOG)
  }
  beam([127.8, 127.3], [128.4, 128.6], 0.25)
  beam([128.4, 128.6], [130.1, 126.8], 0.25)
  beam([130.1, 126.8], [129.6, 125.8], 0.25)
  beam([129.8, 123.9], [130.8, 123.9], 0.25)
  beam([130.8, 123.9], [131.2, 123.3], 0.25)
  beam([139.5, 119.8], [140.7, 119.8], 0.35)

  // ---- the turning disc on the paved rise in the north
  {
    const c: V3 = [X(141.2), Y(141.3), 0.12]
    lathe(
      m,
      c,
      [
        [0.2, 0],
        [0.2, 0.3],
        [1.1, 0.32],
        [1.16, 0.36],
        [1.16, 0.42],
        [1.08, 0.43],
      ],
      fine ? 28 : 10,
      PALE,
    )
    lathe(
      m,
      c,
      [
        [1.08, 0.425],
        [0.001, 0.43],
      ],
      fine ? 28 : 10,
      STEEL,
    )
    for (let i = 0; i < 3; i++) {
      const a = Math.PI / 2 + (i * Math.PI * 2) / 3
      pole([c[0], c[1], c[2] + 0.46], [c[0] + Math.cos(a) * 1.05, c[1] + Math.sin(a) * 1.05, c[2] + 0.46], 0.025, PALE)
    }
    solid(out, c[0] - 0.95, c[1] - 0.95, c[0] + 0.95, c[1] + 0.95, 0, 0.55)
  }
  return out
}
