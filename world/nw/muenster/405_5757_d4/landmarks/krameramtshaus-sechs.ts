// Alter Steinweg 6, the other half of the Haus der Niederlande: a plain stepped gable, opened in 1951, with tall stone windows,
// and the short side with its door towards the forecourt of the Krameramtshaus. Plain stones stand for the works of art: the relief
// over the door is by Hilde Schürk-Frisch (1915–2008) and still protected, the makers of the arms in the gable and of the owl on the
// corner are not known.
import { Part } from '../../../../../kit/landmark.ts'

import { Face, tube } from '../../../../../kit/shapes.ts'
import { about, speckle } from './krameramtshaus-brick.ts'
import { stepped } from './krameramtshaus-house.ts'
import { at, brickArch, faceOf, gutter, light, lights, LOW, P, plain, pull, rect, reveal, slab, teeth } from './krameramtshaus-parts.ts'

const A = at(94, 59.54),
  B = at(102.28, 56.02),
  D = at(104.91, 60.3),
  EAVE = 10.5

/** Odd bricks of 1951: less burnt, more orange than next door. */
const MIXED = [
  ['#5a3e37', 4],
  ['#74473a', 4],
  ['#a86a48', 3],
] as const

/** Brown wooden window with two leaded sashes between a stone lintel and a stone sill. */
function pair(w: number, h: number, fine: boolean): Part {
  const p = new Part(),
    f = new Face([0, 0, 0], [0, -1, 0]),
    g = new Face([-w / 2, 0, 0], [0, -1, 0]),
    look = { sashes: 2, bars: [3, 7] as [number, number], frame: '#4a2723', fw: 0.07 }
  if (!fine) {
    light(p, g, 0, 0, w, h, 0.1, look)
    return p
  }
  reveal(p.m, f, rect(-w / 2, 0, w / 2, h), -0.12, 0, P.brick6)
  light(p, g, 0, 0, w, h, -0.09, look, w * 3.7 + h)
  f.block(p.m, -w / 2 - 0.12, h, w / 2 + 0.12, h + 0.22, 0, 0.022, P.stone)
  f.block(p.m, -w / 2 - 0.12, -0.22, w / 2 + 0.12, 0, -0.1, 0.05, P.stone)
  return p
}

export function sechs(out: Part, fine: boolean) {
  const m = out.m,
    f = faceOf(A, B),
    W = Math.hypot(B[0] - A[0], B[1] - A[1]),
    c = W / 2,
    BASE = 1.2,
    big: [number, number, number][] = [
      [3.0, 4.06, 5],
      [7.04, 2.2, 3],
    ],
    rows: [number, number][] = [
      [1.45, 2.4],
      [4.27, 2.4],
    ],
    up = [1.48, 3.08, 4.65, 6.2, 7.7],
    small = pair(1.02, 1.62, fine)
  slab(m, f, rect(0, LOW, W, BASE), [], 0.03, P.dressed, 0)
  m.face([f.at(0, BASE, 0), f.at(W, BASE, 0), f.at(W, BASE, 0.03), f.at(0, BASE, 0.03)].reverse(), P.dressed)
  stepped(
    out,
    f,
    c,
    BASE,
    [
      [c, 11.55],
      [3.55, 13.5],
      [2.4, 15.45],
      [1.23, 17.45],
    ],
    [
      ...big.map(([u, w]) => rect(u - w / 2, 1.45, u + w / 2, 6.67)),
      ...up.map(u => rect(u - 0.51, 8.15, u + 0.51, 9.77)),
      rect(c - 0.48, 11.45, c + 0.48, 12.95),
    ],
    P.brick6,
    0.5,
    fine,
    120,
  )
  for (const [u, w, n] of big) {
    if (fine) {
      reveal(m, f, rect(u - w / 2, 1.45, u + w / 2, 6.67), -0.3, 0, P.stone)
      f.block(m, u - w / 2, 3.85, u + w / 2, 4.27, -0.3, 0.012, P.stone)
      f.block(m, u - w / 2 - 0.12, 6.67, u + w / 2 + 0.12, 6.92, -0.02, 0.03, P.stone)
      f.block(m, u - w / 2 - 0.05, 1.32, u + w / 2 + 0.05, 1.45, -0.28, 0.09, P.stone)
    } else slab(m, f, rect(u - w / 2 - 0.1, 1.35, u + w / 2 + 0.1, 6.92), [], 0.06, P.stone, null)
    for (const [v, h] of rows)
      out.on(f, lights({ w, h, n, t: h * 0.4, mull: 0.26, up: [4, 7], low: [4, 4], bar: false, seed: u + v }, fine), u, v)
  }
  for (const u of up) out.on(f, small, u, 8.15)
  out.on(f, pair(0.96, 1.5, fine), c, 11.45)
  if (fine) {
    brickArch(m, f, 2.35, 6.95, 2.7, 0.42, 0.26, 91)
    brickArch(m, f, 4.4, 6.95, 1.35, 0.24, 0.26, 92)
    brickArch(m, f, 7.04, 6.95, 2.2, 0.42, 0.26, 93)
    up.forEach((u, i) => brickArch(m, f, u, 10.0, 1.2, 0.08, 0.17, 94 + i))
    // attic window in a stone frame, blank stone where the arms are
    slab(m, f, rect(c - 0.72, 11.2, c + 0.72, 13.15), [rect(c - 0.48, 11.45, c + 0.48, 12.95)], 0.025, P.stone)
    slab(
      m,
      f,
      [
        [c - 0.98, 13.15],
        [c + 0.98, 13.15],
        [c + 0.98, 13.6],
        [c + 0.78, 13.68],
        [c + 0.78, 14.3],
        [c - 0.78, 14.3],
        [c - 0.78, 13.68],
        [c - 0.98, 13.6],
      ],
      [],
      0.05,
      P.stone,
    )
    pull(
      m,
      f,
      [
        [0, 14.3],
        [0.14, 14.33],
        [0.14, 14.38],
        [0, 14.4],
      ],
      c - 0.86,
      c + 0.86,
      P.oldDark,
    )
    speckle(
      m,
      f,
      [
        [0.42, BASE, W - 0.42, 11.35],
        [c - 3.1, 11.55, c + 3.1, 13.25],
        [c - 1.95, 13.5, c + 1.95, 15.2],
        [c - 0.8, 15.45, c + 0.8, 17.2],
      ],
      [
        ...big.map(([u, w]) => about(u, w + 0.3, 1.3, 6.95)),
        ...up.map(u => about(u, 1.3, 7.9, 10.02)),
        about(c, 1.5, 11.15, 13.2),
        about(c, 2, 13.1, 14.45),
      ],
      MIXED,
      0.24,
      305,
    )
    for (const u of [1.95, 4.35, 7.0]) {
      f.block(m, u - 0.34, 0.22, u + 0.34, 0.6, 0.02, 0.045, P.oldDark)
      f.panel(m, u - 0.28, 0.27, u + 0.28, 0.55, 0.05, P.bronze)
    }
  }

  // ---- side towards the forecourt
  const s = faceOf(B, D),
    L = Math.hypot(D[0] - B[0], D[1] - B[1]),
    DOOR = 2.35,
    wins = [1.55, 3.55]
  slab(m, s, rect(0, LOW, L, 0.55), [], 0.03, P.dressed)
  slab(
    m,
    s,
    rect(0, 0.55, L, EAVE + 0.3),
    fine ? [rect(DOOR - 0.72, 0.55, DOOR + 0.72, 2.45), ...wins.map(u => rect(u - 0.51, 8.1, u + 0.51, 9.72))] : [],
    0,
    plain(P.brick6, fine),
    null,
  )
  for (const u of wins) out.on(s, small, u, 8.1)
  if (fine) {
    // the two short pieces of the plinth beside the door are one with its posts
    const oak = new Part(),
      g = new Face([0, 0, 0], [0, -1, 0])
    g.block(oak.m, -0.72, 0, 0.72, 2.3, -0.05, 0, P.oak)
    for (let r = 0; r < 7; r++)
      for (let q = 0; q < 5; q++)
        g.block(oak.m, -0.6 + q * 0.244, 0.12 + r * 0.305, -0.6 + q * 0.244 + 0.2, 0.12 + r * 0.305 + 0.255, 0, 0.018, {
          ...P.oak,
          k: 0.86,
        })
    slab(m, s, rect(DOOR - 0.72, 0.1, DOOR + 0.72, 0.55), [], 0.031, { ...P.oak, k: 0.8 }, null)
    out.on(s, oak, DOOR, 0.2, 0.04)
    for (const e of [-1, 1])
      s.block(m, Math.min(DOOR + e * 0.72, DOOR + e * 1.05), 0.08, Math.max(DOOR + e * 0.72, DOOR + e * 1.05), 2.5, 0, 0.12, P.stone)
    s.block(m, DOOR - 1.22, 2.5, DOOR + 1.22, 3.14, 0, 0.16, P.stone)
    s.block(m, DOOR - 1.1, LOW, DOOR + 1.1, 0.21, 0, 0.42, P.tread)
    brickArch(m, s, DOOR, 4.6, 1.9, 0.3, 0.26, 99)
    s.block(m, 0.42, 1.1, 1.02, 1.95, 0, 0.09, { mat: 'paint', tint: '#2c2f30' })
    s.block(m, 4.1, 1.25, 4.42, 1.78, 0, 0.03, P.bronze)
    // corner stones on both faces, a blank corbel in place of the owl
    teeth(m, s, 0, 1, 0.55, EAVE + 0.2, { seed: 121, a: 0.3, b: 0.46, past: 0.022 })
    s.block(m, -0.05, 7.3, 0.34, 7.95, 0, 0.06, P.stone)
    pull(
      m,
      s,
      [
        [0, EAVE - 0.3],
        [0.05, EAVE - 0.24],
        [0.12, EAVE - 0.12],
        [0.12, EAVE - 0.02],
        [0, EAVE],
      ],
      0.45,
      L,
      P.oak,
    )
    gutter(m, s.at(0.45, EAVE - 0.12, 0.27), s.at(L - 0.05, EAVE - 0.12, 0.27), true)
    tube(m, [s.at(L - 0.12, EAVE - 0.16, 0.27), s.at(L - 0.12, EAVE - 0.5, 0.1), s.at(L - 0.12, LOW + 1.6, 0.1)], 0.05, 8, P.zinc)
    // dark rain pipe in the corner to the next house
    tube(m, [f.at(-0.04, 10.4, 0.07), f.at(-0.04, 0.1, 0.07)], 0.05, 8, P.iron)
    speckle(
      m,
      s,
      [[0.5, 0.6, L, EAVE - 0.32]],
      [
        about(DOOR, 2.5, 0, 3.2),
        ...wins.map(u => about(u, 1.3, 7.85, 9.98)),
        [0.38, 1.05, 1.06, 2],
        [4.06, 1.2, 4.46, 1.82],
        [-0.1, 7.2, 0.4, 8],
      ],
      MIXED,
      0.24,
      306,
    )
  }
}
