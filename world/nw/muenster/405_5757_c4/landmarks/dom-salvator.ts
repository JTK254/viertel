// The Salvator front: south end of the east transept, late Gothic, black with age towards the top.
// Its sculpture is free: the Saviour on the tip was cast by Bernd Schmedding in 1565 (Geisberg, Der Dom, 1937, page 100), and the
// scenes and figures of the gable date from the renewal of 1904–1906, by the Münster sculptors August Schmiemann (1846–1927),
// Anton Rüller (1864–1936) and Wilhelm Bolte (1859–1941). The figures here are general ones, not copies.
import { figure } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, tube } from '../../../../../kit/shapes.ts'
import * as g from './dom-gothic.ts'
import { coping } from './dom-west.ts'

/** The upper piers: blocks under a black crust. */
const SMOKE: Paint = { mat: 'dressed', tint: '#62533f' }

/** Tracery of the great window: two storeys of eight lights, two sub-arches, a flower in the top. */
function great(w: number): g.Rib[] {
  const s = w / 8,
    t = 4.65,
    v = 9.1,
    o: g.Rib[] = [
      ...g.lights(-w / 2, w / 2, 8, 0, t - 0.75, 0.55),
      {
        p: [
          [-w / 2, t],
          [w / 2, t],
        ],
        w: 0.2,
      },
      ...g.lights(-w / 2, w / 2, 8, t + 0.1, v, 0.55),
      {
        p: [
          [0, 0],
          [0, 12.4],
        ],
        w: 0.22,
      },
      // the flower in the top: four broad petals, between them four stems that end in a trefoil
      g.ringRib(0, 13.3, 1.28, 24, 0.14),
      ...[45, 135, 225, 315].map((a): g.Rib => ({ p: g.shift(g.petal(0.12, 1.24, 0.46, a, 5), 0, 13.3), c: true, w: 0.075 })),
      ...[0, 90, 180, 270].flatMap((a): g.Rib[] => {
        const x = Math.cos((a * Math.PI) / 180),
          y = Math.sin((a * Math.PI) / 180)
        return [
          {
            p: [
              [0, 13.3],
              [x * 0.72, 13.3 + y * 0.72],
            ],
            w: 0.08,
          },
          g.foil(x * 0.95, 13.3 + y * 0.95, 0.27, 3, a + 60, 5, 0.07),
        ]
      }),
    ]
  for (const k of [-1, 1]) {
    const c = (k * w) / 4
    o.push({ p: g.shift(g.archLine(w / 2, 3.95, 1.3, 7), c, v), w: 0.17 })
    // under each half arch three stems meet; each ends in a quatrefoil, and three broad petals hang between them
    const y = v + 1.52
    for (const [a, r] of [
      [90, 1.32],
      [212, 1.12],
      [328, 1.12],
    ]) {
      const e: V2 = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]
      o.push(
        {
          p: [
            [c, y],
            [c + e[0] * (r - 0.3), y + e[1] * (r - 0.3)],
          ],
          w: 0.1,
        },
        g.foil(c + e[0] * r, y + e[1] * r, 0.32, 4, 45, 6, 0.09),
      )
    }
    for (const a of [32, 148, 270])
      o.push({ p: g.shift(g.petal(0.08, a === 270 ? 1.0 : 1.16, a === 270 ? 0.5 : 0.52, a, 5), c, y), c: true, w: 0.09 })
    o.push(g.ringRib(c, y + 1.32, 0.42, 16, 0.09))
  }
  return o
}
/** Tall blind window beside the great one. */
const beside = (fine: boolean) => {
  const w = 2.3,
    s = w / 4,
    v = 5.8
  return g.window(
    {
      w,
      h: 8.2,
      k: 1,
      splay: 0.24,
      steps: 2,
      deep: 0.3,
      // the back of these fields has kept more of its colour than the wall around them
      blind: { mat: 'dressed', tint: '#c2a67a' },
      rib: 0.09,
      tracery: fine
        ? [
            ...g.lights(-w / 2, w / 2, 4, 0, v, 0.45),
            // the bars sway outwards, meet their neighbours and part again
            ...[-1, 0, 1].flatMap(j =>
              [-1, 1].map((k): g.Rib => ({
                p: g.flow(
                  [
                    [j * s, v + 0.1],
                    [j * s + k * s * 0.5, v + 0.72],
                    [j * s + k * s * 0.36, v + 1.05],
                    [j * s * 0.75, v + 1.5],
                    [j * s * 0.6 + k * 0.16, v + 1.9 - Math.abs(j) * 0.2],
                  ],
                  3,
                ),
              })),
            ),
          ]
        : [],
    },
    fine,
  )
}

export function salvator(out: Part, fine: boolean) {
  const m = out.m,
    f = g.side([36.6, -23.88], [53.45, -23.7]),
    U = (x: number) => x - 36.6,
    c = U(44.86),
    L = f.L
  // ---- wall in three layers: black foot, pale middle, brown gable
  g.plate(out, f, g.rect(0, -0.6, L, 2.75), { mat: 'rustic', tint: '#7a6b56' }, [], fine)
  const w = 5.9,
    window = g.window(
      {
        w,
        h: 14.75,
        k: 1.12,
        splay: 0.5,
        steps: 3,
        deep: 0.75,
        sill: 0.3,
        rib: 0.11,
        lead: [15, 15],
        tracery: fine ? great(w) : [],
        trim: { mat: 'stone', tint: '#93795a' },
      },
      fine,
    ),
    b = beside(fine)
  g.plate(out, f, g.rect(0, 2.75, L, 4.45), g.STONE, [], fine)
  g.plate(
    out,
    f,
    g.rect(0, 4.45, L, 21.6),
    fine ? g.BROWN : { mat: 'dressed', tint: '#836c4e' },
    [g.at(window, c, 4.95), g.at(b, U(38.45), 9.45), g.at(b, U(51.35), 9.45)],
    fine,
  )
  if (!fine) {
    // from afar the big window is dark with a pale cross in it
    f.panel(m, c - 0.12, 4.6, c + 0.12, 17.4, 2 * g.OFF, g.BROWN)
    f.panel(m, c - w / 2, 9.15, c + w / 2, 9.4, 2 * g.OFF, g.BROWN)
    // pale blind windows beside it, black strings, the shaded niches of the gable
    for (const x of [38.45, 51.35]) f.panel(m, U(x) - 1.1, 9.5, U(x) + 1.1, 16.6, g.OFF, g.STONE)
    f.panel(m, 0, 21.4, L, 22, g.OFF, g.BLACK)
    f.panel(m, c - 3.6, 22.75, c + 3.6, 26, 2 * g.OFF, g.SOOT)
    f.panel(m, c - 0.9, 26.9, c + 0.9, 29.1, 2 * g.OFF, g.SOOT)
  }
  // the reliefs of Schmiemann, Rüller and Bolte, 1906: the guards at the tomb and scenes from the life of Jesus
  const niche = (wide: number, h: number, seeds: number[]) => {
      const n = g.recess(wide, h, 0.42, g.BROWN, fine, [], g.SOOT)
      seeds.forEach((s, i) => {
        if (fine)
          n.part.put(
            figure({ h: h * (s === 5 ? 0.86 : 0.62), p: s === 5 ? g.BROWN : g.SOOT, seed: s, arms: s === 5 ? 'wide' : 'down' }, true),
            [((i + 0.5) / seeds.length - 0.5) * wide * 0.92, 0.12, 0.02],
          )
      })
      return n
    },
    round = g.window({ w: 0.85, h: 1.85, k: 0.5, splay: 0.12, deep: 0.35, blind: g.SOOT }, fine),
    // the four medallions of the gable show men of 1906; here they are smooth
    coin = g.rose(0.36, [], fine, { e: 0.14, deep: 0.1, n: 16, trim: g.SOOT, back: g.SOOT })
  g.plate(
    out,
    f,
    [
      [0, 21.6],
      [L, 21.6],
      [L, 21.72],
      [c, 30.82],
      [0, 21.72],
    ],
    g.BROWN,
    [
      g.at(niche(2.05, 3.3, [31, 32]), c - 2.55, 22.75),
      g.at(niche(2.05, 3.3, [33, 5, 34]), c, 22.75),
      g.at(niche(2.05, 3.3, [35, 36]), c + 2.55, 22.75),
      g.at(niche(1.7, 2.1, [37]), c, 27),
      g.at(round, c - 5.45, 22.1),
      g.at(round, c + 5.45, 22.1),
      g.at(coin, c - 6.9, 22.55),
      g.at(coin, c + 6.9, 22.55),
    ],
    fine,
  )
  if (fine) {
    // stone frame of the reliefs: shafts and beams
    for (const [z, a, b, d] of [
      [22.55, -4.05, 4.05, 0.3],
      [26.3, -4.0, 4.0, 0.34],
      [26.75, -1.5, 1.5, 0.26],
      [29.3, -1.35, 1.35, 0.26],
    ])
      g.ledge(m, f, c + a, c + b, z, d, 0.36, g.SOOT)
    for (const x of [-3.8, -1.28, 1.28, 3.8]) {
      const q = f.at(c + x, 22.7, 0.2)
      out.put(g.shaft(3.45, 0.15, g.SOOT), q)
      f.block(m, c + x - 0.2, 26.3, c + x + 0.2, 26.75, 0, 0.36, g.SOOT)
    }
    for (const x of [-1.08, 1.08]) out.put(g.shaft(2.25, 0.12, g.SOOT), f.at(c + x, 26.95, 0.16))
    for (const x of [-1, 1]) {
      out.put(figure({ h: 1.45, p: g.SOOT, seed: 40 + x }, true), f.at(c + x * 5.45, 22.15, 0.02))
      g.hood(out, f, c + x * 5.45, 23.6, 1.15, 0.75, g.SOOT, fine, 0.1, 0.16)
    }
    // ---- blind panels: the whole wall between the windows is covered with them
    for (const x of [38.45, 51.35]) {
      g.blind(m, f, U(x) - 1.35, 4.55, U(x) + 1.35, 9, 5, g.BROWN, 0.1)
      g.blind(m, f, U(x) - 1.35, 17.9, U(x) - 0.4, 21.3, 2, g.SOOT, 0.12)
      g.blind(m, f, U(x) + 0.4, 17.9, U(x) + 1.35, 21.3, 2, g.SOOT, 0.12)
      g.ledge(m, f, U(x) - 1.45, U(x) + 1.45, 9.3, 0.16, 0.26, g.SOOT)
      g.hood(out, f, U(x), 15.8, 2.95, 4.2, g.SOOT, fine, 0.2, 0.26)
    }
    for (const s of [-1, 1]) g.blind(m, f, c + s * 2.45 - 0.75, 18.6, c + s * 2.45 + 0.75, 21.3, 4, g.SOOT, 0.12)
    g.hood(out, f, c, 14.1, 7.0, 7.2, g.SOOT, fine, 0.26, 0.4)
    // ---- strings
    g.ledge(m, f, -0.1, L + 0.1, 4.45, 0.24, 0.36, g.LEDGE)
    g.ledge(m, f, -0.1, L + 0.1, 2.75, 0.2, 0.3, g.SOOT)
    g.ledge(m, f, -0.1, L + 0.1, 2.1, 0.3, 0.34, g.SOOT)
    g.ledge(m, f, -0.1, L + 0.1, 21.75, 0.34, 0.46, g.BLACK)
    g.crockets(
      m,
      f,
      [
        [L - 0.3, 21.35],
        [0.3, 21.35],
      ],
      0.18,
      0.42,
      g.SOOT,
      0.08,
    )
  }
  // ---- buttresses with small towers standing on their steps
  const pier = (e: Face, u: number, reach: number, top: number, tip: number) => {
    const a = reach / 1.97,
      dark = g.GRIME
    g.buttress(
      out,
      e,
      u,
      1.42,
      -0.6,
      [
        [2.75, reach],
        [4.6, reach * 0.95],
        [4.75, 1.72 * a],
      ],
      dark,
      fine,
    )
    g.buttress(
      out,
      e,
      u,
      1.08,
      4.3,
      [
        [10.9, 1.7 * a],
        [11.4, 1.15 * a],
      ],
      dark,
      fine,
      { ledge: g.SOOT },
    )
    g.buttress(
      out,
      e,
      u,
      0.86,
      10.3,
      [
        [17.2, 1.12 * a],
        [21.9, 0.78],
      ],
      SMOKE,
      fine,
      { ledge: g.BLACK },
    )
    g.spire(out, e, u, 0.3, 0.52, 21.6, top, tip, g.BLACK, fine)
    if (!fine) return
    g.blind(m, e, u - 0.46, 5, u + 0.46, 9, 2, g.BROWN, 0.08, 1.7 * a)
    g.blind(m, e, u - 0.36, 11.4, u + 0.36, 15.6, 2, g.SOOT, 0.08, 1.12 * a)
    g.blind(m, e, u - 0.36, 17.6, u + 0.36, 20.9, 2, g.BLACK, 0.08, 0.78)
    for (const s of [-1, 1])
      for (const [w, d, z0, z1, p] of [
        [1.08, 1.7 * a, 5, 9.3, g.BROWN],
        [0.86, 1.12 * a, 11.6, 16.2, g.SOOT],
        [0.86, 0.78, 17.4, 21, g.BLACK],
      ] as [number, number, number, number, Paint][]) {
        const q = [e.at(u + (s * w) / 2, 0, 0), e.at(u + (s * w) / 2, 0, d)] as [V3, V3],
          [i, o] = s > 0 ? [q[1], q[0]] : q,
          h = g.side([i[0], i[1]], [o[0], o[1]])
        g.blind(m, h, 0.08, z0, h.L - 0.08, z1, d > 1 ? 2 : 1, p, 0.07)
      }
    g.spire(out, e, u, 1.78 * a, 0.4, 5.4, 8.2, 10.6, dark, fine, g.SOOT)
    g.spire(out, e, u, 1.3 * a, 0.36, 10.9, 13.6, 16.2, g.SOOT, fine)
    for (const s of [-1, 1]) g.spire(out, e, u + s * 0.5, 0.86 * a, 0.22, 15.6, 18.2, 20, g.BLACK, fine)
  }
  pier(f, U(40.99), 1.97, 30, 33.7)
  pier(f, U(48.76), 1.97, 30, 33.7)
  const diag = (x: number, y: number, nx: number, ny: number) => g.side([x + ny, y - nx], [x - ny, y + nx])
  const l = diag(36.75, -23.6, -0.714, -0.7),
    r = diag(53.15, -23.45, 0.7, -0.714)
  for (const e of [l, r]) pier(e, 1, 2.35, 24.8, 28.3)
  // ---- gable edge, black openwork, pinnacles
  coping(out, f, [L + 0.1, 21.72], [c, 30.82], 1.6, g.BLACK, 0.32, 0.28)
  coping(out, f, [c, 30.82], [-0.1, 21.72], 1.6, g.BLACK, 0.32, 0.28)
  const k = (30.82 - 21.72) / c,
    y = (u: number) => 31.05 - Math.abs(u - c) * k,
    o = { h: 1.4, thick: 0.24, buds: 0.62, arms: 4 },
    p: V2[] = [0.35, U(40.99) - 0.28, U(40.99) + 0.28, c - 0.3, c + 0.3, U(48.76) - 0.28, U(48.76) + 0.28, L - 0.35].map(u => [u, y(u)])
  for (let i = 0; i < 8; i += 2) g.openwork(out, f, p[i], p[i + 1], fine, o)
  // ---- on the tip the Saviour of 1565 by Bernd Schmedding, green with age, with flag and cross
  g.spire(out, f, c, 0.12, 0.6, 29.9, 33.6, 36.2, g.BLACK, fine)
  const top = f.at(c, 0, 0.12)
  for (const s of fine ? [0.62, 0.5, 0.7] : [0.5]) f.block(m, c - s / 2, 35 + s, c + s / 2, 36.1, 0.12 - s / 2, 0.12 + s / 2, g.BLACK)
  out.put(figure({ h: 2.3, p: g.COPPER, seed: 5, arms: 'up' }, fine), [top[0], top[1], 36.1])
  tube(
    m,
    [
      [top[0] + 0.45, top[1] - 0.2, 37.4],
      [top[0] + 0.45, top[1] - 0.2, 40.4],
    ],
    0.045,
    5,
    g.COPPER,
  )
  tube(
    m,
    [
      [top[0] + 0.1, top[1] - 0.2, 39.95],
      [top[0] + 0.8, top[1] - 0.2, 39.95],
    ],
    0.04,
    5,
    g.COPPER,
  )
  // the flag, a thin sheet with two tails, seen from both sides
  const sheet: V2[] = [
    [0, 0],
    [1.1, 0.06],
    [0.8, 0.3],
    [1.1, 0.54],
    [0, 0.6],
  ]
  for (const s of [1, -1]) {
    const e = new Face([top[0] + 0.45, top[1] - 0.2, 39], [0, -s, 0]),
      ring = sheet.map(q => e.at(-s * q[0], q[1], 0.01))
    m.face(s > 0 ? ring.reverse() : ring, g.COPPER)
  }
}
