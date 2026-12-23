// The Paradise: the late Gothic porch in front of the west transept, with its zigzag parapet, and the rose gable above it.
import { lump } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import type { Face } from '../../../../../kit/shapes.ts'
import * as g from './dom-gothic.ts'
import { coping } from './dom-west.ts'

const BRONZE: Paint = { mat: 'stone', tint: '#2c4a40' },
  DEEP: Paint = { mat: 'stone', tint: '#17221e' },
  GREEN: Paint = { mat: 'stone', tint: '#3b6353' },
  WHITE: Paint = { mat: 'dressed', tint: '#dcc79b' },
  /** The gable over the porch: brown, with black stones in it. */
  DUSK: Paint = { mat: 'dressed', tint: '#66543e' },
  /** Renewed pieces in it. */
  PALE: Paint = { mat: 'stone', tint: '#c2a87b' }

/** Double door of green bronze, set back in a stone frame. */
export function door(w: number, h: number, fine: boolean, p: Paint = BRONZE): g.Win {
  const win = g.recess(w, h, 0.3, fine ? DEEP : p, fine)
  if (!fine) return win
  const m = win.part.m,
    f = g.side([-w / 2, 0], [w / 2, 0]),
    n = 3
  f.block(m, w / 2 - 0.015, 0, w / 2 + 0.015, h, -0.3, -0.25, g.IRON)
  for (const s of [0, 1])
    for (let i = 0; i < n; i++) {
      const u = 0.06 + (s * w) / 2,
        v = 0.08 + (i * h) / n
      f.block(m, u, v, u + w / 2 - 0.12, v + h / n - 0.12, -0.3, -0.26, p)
      f.block(m, u + 0.07, v + 0.07, u + w / 2 - 0.19, v + h / n - 0.19, -0.26, -0.235, i % 2 === s ? GREEN : BRONZE)
      // rivets along the edge of each sheet
      for (let k = 0; k < 4; k++)
        for (const x of [u + 0.035, u + w / 2 - 0.155]) {
          const y = v + 0.1 + (k * (h / n - 0.32)) / 3
          f.block(m, x - 0.018, y, x + 0.018, y + 0.036, -0.26, -0.24, DEEP)
        }
    }
  return win
}
/** Upper window: four lights under flowing tracery. */
function upper(fine: boolean): g.Win {
  const w = 2.62,
    s = w / 4,
    v = 1.95
  return g.window(
    {
      w,
      h: 3.75,
      k: 0.62,
      splay: 0.3,
      steps: 2,
      deep: 0.45,
      hood: 0.12,
      rib: 0.1,
      tracery: fine
        ? [
            ...g.lights(-w / 2, w / 2, 4, 0, v, 0.42),
            // two pairs of S-lines that grow out of the middle and close to a heart, drops and trefoils beside them
            ...g.both([
              [0, 2.28],
              [-0.16, 2.46],
              [-0.56, 2.72],
              [-0.64, 3.0],
              [-0.44, 3.24],
              [-0.36, 3.56],
            ]),
            ...g.both([
              [0, 2.28],
              [-0.03, 2.62],
              [-0.3, 2.92],
              [-0.36, 3.16],
              [-0.16, 3.3],
              [0, 3.18],
            ]),
            ...g.both(
              [
                [0, 3.18],
                [-0.13, 3.42],
                [0, 3.6],
              ],
              3,
            ),
            ...g.both([
              [-0.16, 2.46],
              [-0.52, 2.44],
              [-0.98, 2.56],
              [-1.2, 2.44],
            ]),
            ...[-1, 1].map(k => g.foil(k * 0.86, 2.86, 0.27, 3, 90 - k * 40, 4)),
          ]
        : [],
    },
    fine,
  )
}
/** Lower window: three lights, a circle with two drops above. */
function lower(h: number, fine: boolean, w = 1.75): g.Win {
  const v = h - 1.45,
    s = w / 3
  return g.window(
    {
      w,
      h,
      k: 0.8,
      splay: 0.34,
      steps: 2,
      deep: 0.5,
      rib: 0.095,
      tracery: fine
        ? [
            ...g.lights(-w / 2, w / 2, 3, 0, v, 0.42),
            // a circle halved by an S, two leaning drops under it
            g.ringRib(0, v + 0.9, 0.4, 16),
            { p: [...g.arc(0, v + 1.1, 0.2, 60, 270, 6), ...g.arc(0, v + 0.7, 0.2, 90, -120, 6).slice(1)] },
            ...g.both(
              [
                [0, v + 0.5],
                [-0.3, v + 0.36],
                [-s * 1.2, v + 0.5],
                [-s * 1.3, v + 0.72],
              ],
              3,
            ),
            ...g.both(
              [
                [-0.36, v + 0.72],
                [-s * 0.95, v + 0.78],
                [-s * 1.02, v + 1.0],
              ],
              3,
            ),
          ]
        : [],
    },
    fine,
  )
}

export function paradise(out: Part, fine: boolean) {
  const m = out.m,
    A: V2 = [-7.4, -34.55],
    B: V2 = [7.82, -34.62],
    f = g.side(A, B),
    U = (x: number) => x + 7.4,
    axis = U(0.17),
    posts = [U(-3.07), U(3.45)],
    feet = [
      [0, 14.15],
      [posts[0], 17.45],
      [axis, 15.55],
      [posts[1], 17.45],
      [f.L, 14.15],
    ] as V2[]
  // ---- front
  const up = upper(fine),
    main = g.window(
      {
        w: 2,
        h: 5.55,
        k: 0.78,
        splay: 0.42,
        steps: 3,
        deep: 0.62,
        sill: 0,
        blind: WHITE,
        trim: g.STONE,
        inner: [g.at(door(1.86, 2.95, fine), 0, 0.02)],
        rib: 0.07,
        tracery: fine
          ? [
              // carved band over the door, a plain beam, and on the pointed field a heart of two curling stems
              ...g.lights(-0.96, 0.96, 6, 3.04, 3.14, 0.27),
              {
                p: [
                  [-1, 3.03],
                  [1, 3.03],
                ],
                w: 0.09,
              },
              {
                p: [
                  [-1, 3.46],
                  [1, 3.46],
                ],
                w: 0.07,
              },
              {
                p: [
                  [-1.04, 3.82],
                  [1.04, 3.82],
                ],
                w: 0.15,
              },
              ...g.lights(-0.92, 0.92, 4, 3.88, 3.92, 0.34),
              {
                p: [
                  [0, 4.2],
                  [0, 5.3],
                ],
              },
              ...g.both(
                [
                  [0, 4.2],
                  [-0.2, 4.36],
                  [-0.46, 4.56],
                  [-0.4, 4.88],
                  [-0.16, 4.94],
                  [-0.17, 4.72],
                ],
                3,
              ),
              ...g.both(
                [
                  [-0.42, 4.24],
                  [-0.68, 4.4],
                  [-0.62, 4.62],
                ],
                3,
              ),
            ]
          : [],
      },
      fine,
    )
  g.plate(
    out,
    f,
    [[0, -0.6], [f.L, -0.6], ...[...feet].reverse()],
    g.STONE,
    [
      ...[-5.75, 0.17, 6.05].map(x => g.at(up, U(x), 10.7)),
      g.at(main, axis, 1.47),
      g.at(door(1.4, 2.75, fine), U(-5.7), 1.5),
      g.at(lower(3.1, fine), U(-5.7), 5.4),
      g.at(lower(3.95, fine), U(6.05), 4.4),
    ],
    fine,
  )
  if (!fine) {
    // the green doors show from far away
    f.panel(m, axis - 0.95, 1.4, axis + 0.95, 4.4, g.OFF, BRONZE)
    f.panel(m, U(-6.4), 1.4, U(-5), 4.3, g.OFF, BRONZE)
  }
  g.steps(out, f, U(-1.75), U(2.2), 1.45, 2, 1.25, g.LEDGE)
  g.steps(out, f, U(-7.1), U(-4.2), 1.48, 3, 0.8, g.LEDGE)
  if (fine) {
    const gaps: [number, number][] = [
      [0, posts[0] - 0.44],
      [posts[0] + 0.44, U(-1.35)],
      [U(1.7), posts[1] - 0.44],
      [posts[1] + 0.44, f.L],
    ]
    for (const [a, b] of gaps) {
      g.ledge(m, f, a, b, 9.1, 0.17, 0.26)
      if (a) g.ledge(m, f, a, b, 4.2, 0.15, 0.24)
      if (a) g.ledge(m, f, a, b, 2.3, 0.2, 0.3, g.STONE)
    }
    // blind panels under the upper windows
    for (const x of [-5.75, 6.05]) g.ribs(m, f, g.lights(U(x) - 1.35, U(x) + 1.35, 4, 9.25, 9.85, 0.46, true), 0.1, 0, 0.11, g.TRIM)
    // carved lintel of the side door
    g.ribs(m, f, g.lights(U(-6.5), U(-4.9), 6, 4.45, 4.6, 0.24, true), 0.07, 0, 0.09, g.TRIM)
    // ---- frame of the main door: slim shafts, ogee gable, tall blind panels, small battlement
    for (const x of [-1.35, 1.69]) {
      g.spire(out, f, U(x), 0.12, 0.3, 1.2, 7.1, 8.3, g.TRIM, fine, g.TRIM)
      f.block(m, U(x) - 0.12, 7.1, U(x) + 0.12, 10.15, 0, 0.18, g.TRIM)
    }
    g.ribs(m, f, g.lights(U(-1.2), U(1.54), 8, 7.9, 9.62, 0.3, true), 0.08, 0, 0.1, g.TRIM)
    f.block(m, U(-1.5), 9.98, U(1.84), 10.2, 0, 0.26, g.TRIM)
    for (let i = 0; i < 9; i++) f.block(m, U(-1.42) + i * 0.38, 10.2, U(-1.42) + i * 0.38 + 0.2, 10.42, 0.02, 0.18, g.TRIM)
    g.hood(out, f, axis, 5.35, 2.95, 3.55, g.TRIM, fine, 0.29, 0.3)
  }
  // ---- the zigzag: every arm runs on past the crossing, below it only as pale relief
  const k0 = (17.45 - 15.55) / (axis - posts[0]),
    k1 = (17.45 - 15.55) / (posts[1] - axis),
    par = { h: 1.2, thick: 0.2, buds: 0.62 }
  g.openwork(out, f, feet[0], [posts[0] - 0.3, 17.45 - 0.17], fine, par)
  g.openwork(out, f, [posts[1] + 0.3, 17.45 - 0.17], feet[4], fine, par)
  // half the width of the diamond in which the two bands cross
  const mid = par.h * Math.hypot(1, k0),
    r = mid / (2 * k0)
  g.openwork(out, f, [posts[0] + 0.3, 17.45 - 0.3 * k0], [axis, 15.55], fine, {
    ...par,
    ends: [0, 0, 0, r],
    span: [posts[0] + 0.3, axis - r * 0.62],
  })
  g.openwork(out, f, [axis, 15.55], [posts[1] - 0.3, 17.45 - 0.3 * k1], fine, {
    ...par,
    ends: [0, r, 0, 0],
    span: [axis + r * 0.62, posts[1] - 0.3],
  })
  if (fine) {
    g.ribs(m, f, [g.foil(axis, 15.55 + mid / 2, 0.5, 4, 0, 4), g.ringRib(axis, 15.55 + mid / 2, 0.2, 8)], 0.1, 0.02, 0.18, g.BLACK, true)
    const low = { h: 1.2, thick: 0.1, relief: true, p: g.TRIM }
    g.openwork(out, f, [axis, 15.55], [posts[1] - 0.3, 15.55 - (posts[1] - 0.3 - axis) * k0], fine, {
      ...low,
      ends: [0, -r, 0, 0],
      span: [axis + r * 0.75, posts[1] - 0.3],
    })
    g.openwork(out, f, [posts[0] + 0.3, 15.55 - (axis - posts[0] - 0.3) * k1], [axis, 15.55], fine, {
      ...low,
      ends: [0, 0, 0, -r],
      span: [posts[0] + 0.3, axis - r * 0.75],
    })
  }
  // ---- buttresses of the front, their statues, the shafts above and the pinnacles
  // The saints were made in 1863 by the sculptor Stracke (Geisberg, Der Dom, 1937, page 73) and are free by age. No source was found
  // that says whether the white figures of today are still his or later copies. These here are general saints, not copies.
  posts.forEach((u, i) => {
    g.buttress(
      out,
      f,
      u,
      0.88,
      -0.6,
      [
        [2.45, 0.98],
        [4.35, 0.88],
        [9.6, 0.42],
      ],
      g.STONE,
      fine,
    )
    g.spire(out, f, u, 0.16, 0.56, 9.2, 19.4, 23.5, g.STONE, fine)
    if (fine) f.block(m, u - 0.31, 17.3, u + 0.31, 19.4, -0.14, 0.47, g.BLACK)
    g.saint(out, f, u, 5.45, 1.75, 0.72, 11 + i, WHITE, fine)
  })
  for (const [c, n, seed] of [
    [[-7.72, -34.2], [-0.7, -0.714], 21],
    [[8.1, -34.35], [0.7, -0.714], 22],
  ] as [V2, V2, number][]) {
    const e = g.side([c[0] + n[1] * 0.44, c[1] - n[0] * 0.44], [c[0] - n[1] * 0.44, c[1] + n[0] * 0.44])
    g.buttress(
      out,
      e,
      0.44,
      0.86,
      -0.6,
      [
        [2.45, 1.05],
        [4.35, 0.95],
        [9.6, 0.45],
      ],
      g.STONE,
      fine,
    )
    g.spire(out, e, 0.44, 0.1, 0.56, 9.2, 16.1, 19.7, g.STONE, fine)
    if (fine) e.block(m, 0.14, 14.1, 0.74, 16.1, -0.21, 0.41, g.BLACK)
    g.saint(out, e, 0.44, 5.45, 1.75, 0.76, seed, WHITE, fine)
  }
  // chamfered corners between front and sides
  g.plate(out, g.side([-8.04, -33.95], A), g.rect(0, -0.6, 0.88, 14.1), g.STONE, [], fine)
  g.plate(out, g.side(B, [8.42, -34.04]), g.rect(0, -0.6, 0.84, 14.1), g.STONE, [], fine)
  // ---- sides
  const pair = (blind: boolean) =>
    g.recess(1.35, 2.75, 0.14, g.STONE, fine, [
      g.at(
        g.window(
          {
            w: 0.98,
            h: 1.8,
            k: 1.6,
            splay: 0.06,
            deep: 0.3,
            blind: blind ? WHITE : undefined,
            tracery: [...g.lights(-0.49, 0.49, 2, 0, 1.05, 0.4), g.foil(0, 1.62, 0.2, 4, 45, 3)],
            rib: 0.08,
          },
          fine,
        ),
        0,
        0.85,
      ),
    ])
  for (const [f2, mir] of [
    [g.side([8.42, -34.04], [8.48, -22.46]), false],
    [g.side([-8.03, -22.56], [-8.04, -33.95]), true],
  ] as [Face & { L: number }, boolean][]) {
    const u = (v: number) => (mir ? f2.L - v : v),
      mid = u(5.85),
      open = pair(false),
      shut = pair(true)
    g.plate(
      out,
      f2,
      g.rect(0, -0.6, f2.L, 13.12),
      g.STONE,
      [
        g.at(lower(4.1, fine, 2.05), u(2.95), 4.5),
        ...[1.95, 7.6, 9.55].map(v => g.at(open, u(v), 9.35)),
        g.at(shut, u(3.95), 9.35),
        g.at(g.window({ w: 2.3, h: 5.2, k: 0.7, splay: 0.22, deep: 0.28, blind: g.STONE }, fine), u(8.5), 2.9),
      ],
      fine,
    )
    g.buttress(
      out,
      f2,
      mid,
      0.95,
      -0.6,
      [
        [2.45, 1.05],
        [4.35, 0.98],
        [9.5, 0.5],
      ],
      g.STONE,
      fine,
    )
    g.spire(out, f2, mid, 0.16, 0.56, 9.2, 14.7, 18.2, g.STONE, fine)
    if (fine) {
      for (const [a, b] of [
        [0, mid - 0.5],
        [mid + 0.5, f2.L],
      ]) {
        g.ledge(m, f2, a, b, 9.1, 0.17, 0.26)
        g.ledge(m, f2, a, b, 4.2, 0.15, 0.24)
        g.ledge(m, f2, a, b, 2.3, 0.18, 0.28)
        g.ledge(m, f2, a, b, 13.1, 0.16, 0.24, g.BLACK)
      }
      // narrow stone post inside the blocked arch
      g.buttress(out, f2, u(8.5), 1, 2.4, [[7.4, 0.5]], g.STONE, fine)
      if (!mir) g.pipe(out, f2, 10.9, 1.2, 13, fine)
    }
    g.openwork(out, f2, [0.1, 13.15], [mid - 0.3, 13.15], fine, { h: 1.05, thick: 0.18, buds: 0.55 })
    g.openwork(out, f2, [mid + 0.3, 13.15], [f2.L - 0.1, 13.15], fine, { h: 1.05, thick: 0.18, buds: 0.55 })
  }
  m.face(
    ([[-8.03, -22.5], [-8.04, -33.95], A, B, [8.42, -34.04], [8.48, -22.46]] as V2[]).map(q => [q[0], q[1], 13.1] as V3),
    { mat: 'metal', tint: '#54585a' },
  )
  // back of the front wall, which rises above the flat roof
  const b = g.side(B, A)
  m.face(feet.map(q => b.at(b.L - q[0], q[1], 0.32)).concat([b.at(0, 13.1, 0.32), b.at(b.L, 13.1, 0.32)]), g.BROWN)
  roseGable(out, fine)
}

/** South front of the west transept, above the porch. */
function roseGable(out: Part, fine: boolean) {
  const m = out.m,
    f = g.side([-8.03, -22.56], [8.48, -22.46]),
    U = (x: number) => x + 8.03,
    c = U(0.2)
  const six = Array.from({ length: 6 }, (_, i) => {
      const a = ((90 + i * 60) * Math.PI) / 180
      return [Math.cos(a) * 1.92, Math.sin(a) * 1.92] as V2
    }),
    big = g.rose(2.75, [...six.map(q => g.ring(q[0], q[1], 0.7, 18)), g.ring(0, 0, 0.5, 16)], fine, {
      e: 0.46,
      deep: 0.35,
      trim: DUSK,
      back: g.BLACK,
      ribs: six.map(q => g.ringRib(q[0], q[1], 0.86, 20, 0.1)),
    }),
    wheel = g.rose(2.3, [...Array.from({ length: 12 }, (_, i) => g.spoke(0.86, 2.2, 12, 0.15, i * 30)), g.ring(0, 0, 0.55, 14)], fine, {
      e: 0.45,
      deep: 0.45,
    }),
    disc = (r: number, k: number) =>
      g.rose(r, [g.foil(0, 0, r * 0.86, k, 90, 3).p], fine, { e: 0.2, deep: 0.2, n: 20, trim: DUSK, back: g.BLACK }),
    coin = g.rose(0.62, [], fine, { e: 0.26, deep: 0.16, n: 20, trim: g.STONE })
  const wall = (z0: number, z1: number, p: Paint, holes: g.Hole[]) => g.plate(out, f, g.rect(0, z0, f.L, z1), p, holes, fine)
  wall(-0.6, 21.5, g.STONE, [g.at(wheel, c, 17.6), g.at(coin, c - 4.6, 19.2), g.at(coin, c + 4.6, 19.2)])
  g.plate(
    out,
    f,
    [
      [0, 21.5],
      [f.L, 21.5],
      [f.L, 21.72],
      [c, 30.82],
      [0, 21.72],
    ],
    DUSK,
    [g.at(big, c, 24.7), g.at(disc(0.62, 6), c - 5.6, 23.05), g.at(disc(0.62, 5), c + 5.6, 23.05)],
    fine,
  )
  if (fine) {
    // heads and leaves in the coins and in the small wheels
    for (const [u, v, s] of [
      [c - 4.6, 19.2, 1],
      [c + 4.6, 19.2, 2],
      [c, 24.7, 3],
    ]) {
      if (s === 3)
        m.face(
          g.ring(u, v, 0.5, 14).map(p => f.at(p[0], p[1], -0.45)),
          PALE,
        )
      if (s === 3) {
        // bearded head: hair, face, nose, beard
        lump(m, f.at(u, v + 0.05, -0.34), 0.36, g.BROWN, 1.2, s)
        lump(m, f.at(u, v + 0.02, -0.2), 0.26, PALE, 1.3, s + 1)
        lump(m, f.at(u, v, 0.02), 0.07, PALE, 1.9, s + 2)
        lump(m, f.at(u, v - 0.26, -0.12), 0.2, g.BROWN, 1.3, s + 3)
      } else {
        lump(m, f.at(u, v, -0.12), 0.34, g.TRIM, 1.25, s)
        lump(m, f.at(u, v - 0.2, 0.02), 0.17, g.TRIM, 0.9, s + 3)
      }
    }
    six.forEach((q, i) => {
      // from the top round to the left: trefoil, quatrefoil, star of four arcs, a lion's head, seven holes, six leaves
      const k = [3, 4, 4, 0, 8, 6][i],
        x = c + q[0],
        y = 24.7 + q[1],
        stone = i ? PALE : g.SOOT,
        disc = g.ring(x, y, 0.7, 18).map(p => f.at(p[0], p[1], -0.47))
      if (k === 8)
        m.face(
          disc,
          stone,
          [...g.holesRound(8, 0.45, 0.115, 22.5, 7).map(h => h.map((p): V2 => [p[0] + x, p[1] + y])), g.ring(x, y, 0.2, 9)].map(h =>
            h.map(p => f.at(p[0], p[1], -0.47)),
          ),
        )
      else if (k) m.face(disc, stone, [g.foil(x, y, i === 2 ? 0.5 : 0.56, k, i === 2 ? 45 : 90, 7).p.map(p => f.at(p[0], p[1], -0.47))])
      else {
        m.face(disc, stone)
        // mane, face and muzzle, and the console under them
        lump(m, f.at(x, y + 0.14, -0.42), 0.4, g.BROWN, 1.05, 8)
        lump(m, f.at(x, y + 0.14, -0.2), 0.24, stone, 1.2, 9)
        lump(m, f.at(x, y + 0.02, -0.04), 0.13, stone, 0.8, 10)
        f.block(m, x - 0.24, y - 0.42, x + 0.24, y - 0.3, -0.47, -0.05, g.SOOT)
      }
      if (k && k < 8) g.ribs(m, f, [g.foil(x, y, i === 2 ? 0.52 : 0.6, k, i === 2 ? 45 : 90, 7)], 0.07, -0.47, -0.4, stone)
      // spoke: two shafts with a leafy head, black with soot
      const a = i * 60 * (Math.PI / 180),
        e: V2 = [Math.cos(a), Math.sin(a)],
        P = (r: number, w: number): V2 => [c + e[0] * r - e[1] * w, 24.7 + e[1] * r + e[0] * w]
      for (const w of [-0.12, 0.12]) g.ribs(m, f, [{ p: [P(0.6, w), P(1.72, w)] }], 0.17, -0.35, -0.12, g.SOOT)
      g.ribs(m, f, [{ p: [P(1.62, 0), P(1.86, 0)] }], 0.62, -0.35, -0.02, g.BLACK)
      g.ribs(m, f, [{ p: [P(1.86, 0), P(2.7, 0)] }], 0.2, -0.35, -0.2, g.BROWN)
    })
    // hub: a black ring round the head
    for (const [r, w, d] of [
      [0.56, 0.2, -0.05],
      [0.72, 0.12, -0.16],
    ])
      g.ribs(m, f, [g.ringRib(c, 24.7, r, 20)], w, -0.35, d, g.BLACK)
    g.ledge(m, f, 0, f.L, 21.5, 0.2, 0.32, g.SOOT)
  }
  coping(out, f, [f.L + 0.15, 21.65], [c, 30.82], 1.1, g.BLACK, 0.3, 0.24)
  coping(out, f, [c, 30.82], [-0.15, 21.65], 1.1, g.BLACK, 0.3, 0.24)
  if (fine) {
    // leaf band right under the coping
    const k = (30.82 - 21.72) / c
    for (const s of [-1, 1])
      g.crockets(
        m,
        f,
        s < 0
          ? [
              [c, 30.1],
              [0.3, 30.1 - (c - 0.3) * k],
            ]
          : [
              [f.L - 0.3, 30.1 - (c - 0.3) * k],
              [c, 30.1],
            ],
        0.17,
        0.36,
        g.SOOT,
        0.02,
      )
  }
  const slope = (30.82 - 21.72) / c,
    y = (u: number) => 31.05 - Math.abs(u - c) * slope,
    o = { h: 1.45, thick: 0.22, buds: 0.6 },
    s = [c - 7.2, c - 3.45, c, c + 3.45, c + 7.2]
  g.openwork(out, f, [s[0] - 0.9, y(s[0] - 0.9)], [s[1] - 0.25, y(s[1] - 0.25)], fine, o)
  g.openwork(out, f, [s[1] + 0.25, y(s[1] + 0.25)], [c - 0.25, y(c - 0.25)], fine, o)
  g.openwork(out, f, [c + 0.25, y(c + 0.25)], [s[3] - 0.25, y(s[3] - 0.25)], fine, o)
  g.openwork(out, f, [s[3] + 0.25, y(s[3] + 0.25)], [s[4] + 0.9, y(s[4] + 0.9)], fine, o)
  g.spire(out, f, s[0], 0.16, 0.5, 21.9, 25.6, 29.1, g.BLACK, fine)
  g.spire(out, f, s[4], 0.16, 0.5, 21.9, 25.6, 29.1, g.BLACK, fine)
  g.spire(out, f, s[1], 0.16, 0.5, 25.6, 29.85, 33.4, g.BLACK, fine)
  g.spire(out, f, s[3], 0.16, 0.5, 25.6, 29.85, 33.4, g.BLACK, fine)
  g.spire(out, f, c, 0.16, 0.52, 30, 32.9, 36.8, g.BLACK, fine)
  // ---- corner turrets of the transept, stepped back at every ledge
  const steps: [number, number][] = [
      [3.2, 1.7],
      [6.4, 1.58],
      [9.6, 1.5],
      [12.8, 1.38],
      [15.8, 1.26],
      [18.8, 1.12],
      [21.4, 0.96],
    ],
    e = g.side([8.47, -22.46], [8.47, -20.74]),
    w = g.side([-8.05, -20.96], [-8.05, -22.56])
  g.buttress(out, e, 0.86, 1.72, -0.6, steps, g.STONE, fine)
  g.buttress(
    out,
    w,
    0.8,
    1.6,
    -0.6,
    steps.map(q => [q[0], q[1] * 0.92]),
    g.STONE,
    fine,
  )
}
