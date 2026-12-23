// Nave with its aisles, the walls and the north gable of the east transept, the chapel in the corner, the roof turret.
import { Part } from '../../../../../kit/landmark.ts'
import type { V2, V3 } from '../../../../../kit/mesh.ts'
import { lathe, type Face } from '../../../../../kit/shapes.ts'
import * as g from './dom-gothic.ts'
import { coping } from './dom-west.ts'

type Wall = Face & { L: number }
/** Group of the upper windows, as everywhere in the thirteenth-century parts: blind, small, tall, small, blind; round arches, shafts between them.
 *  Its middle is u, its sill v, `k` squeezes it a little for shorter walls. */
export function arcade(out: Part, f: Face, u: number, v: number, fine: boolean, k = 1, only = 5): g.Hole[] {
  const small = g.window({ w: 1.12, h: 3.75, k: 0.5, splay: 0.24, steps: 2, deep: 0.42 }, fine),
    tall = g.window({ w: 1.28, h: 4.85, k: 0.5, splay: 0.26, steps: 2, deep: 0.42 }, fine),
    shut = g.window({ w: 1.5, h: 3.65, k: 0.5, splay: 0.16, steps: 1, deep: 0.26, blind: g.STONE }, fine),
    all: g.Hole[] = [
      g.at(shut, u - 4.75 * k, v),
      g.at(small, u - 2.45 * k, v),
      g.at(tall, u, v),
      g.at(small, u + 2.45 * k, v),
      g.at(shut, u + 4.75 * k, v),
    ]
  if (fine)
    for (const x of only === 5 ? [-3.6, -1.35, 1.35, 3.6] : [-1.35, 1.35]) {
      out.put(g.shaft(2.9, 0.11), f.at(u + x * k - 0.13, v - 0.05, 0.1))
      out.put(g.shaft(2.9, 0.11), f.at(u + x * k + 0.13, v - 0.05, 0.1))
    }
  return only === 5 ? all : all.slice(1, 4)
}
/** Window of the aisles: three lights and three circles. */
export function aisleWindow(h: number, fine: boolean, w = 2.1): g.Win {
  const v = h - 2.15,
    s = w / 3
  return g.window(
    {
      w,
      h,
      k: 0.92,
      splay: 0.3,
      steps: 2,
      deep: 0.5,
      sill: 0.35,
      rib: 0.1,
      tracery: fine
        ? [
            ...g.lights(-w / 2, w / 2, 3, 0, v, 0.5),
            g.ringRib(-s * 0.62, v + 0.78, 0.36, 12),
            g.ringRib(s * 0.62, v + 0.78, 0.36, 12),
            g.ringRib(0, v + 1.42, 0.38, 12),
            g.foil(-s * 0.62, v + 0.78, 0.3, 4, 45, 3, 0.06),
            g.foil(s * 0.62, v + 0.78, 0.3, 4, 45, 3, 0.06),
            g.foil(0, v + 1.42, 0.31, 3, 90, 3, 0.06),
          ]
        : [],
    },
    fine,
  )
}
/** Two lights and a circle. */
export function twoLights(h: number, fine: boolean, w = 1.35, blindFoot = 0): g.Win {
  const v = h - 1.55
  return g.window(
    {
      w,
      h,
      k: 0.95,
      splay: 0.26,
      steps: 2,
      deep: 0.42,
      sill: 0.3,
      rib: 0.1,
      tracery: fine
        ? [
            ...g.lights(-w / 2, w / 2, 2, 0, v, 0.5),
            g.ringRib(0, v + 0.88, 0.34, 12),
            g.foil(0, v + 0.88, 0.28, 4, 45, 3, 0.06),
            ...(blindFoot
              ? [
                  {
                    p: [
                      [-w / 2, blindFoot],
                      [w / 2, blindFoot],
                    ] as V2[],
                  },
                ]
              : []),
          ]
        : [],
    },
    fine,
  )
}

export function nave(out: Part, fine: boolean) {
  const m = out.m,
    top = 21.72
  // ---- roofs
  g.slope(out, [8.4, -10.56, top], [61.51, -9.72, top], [61.55, -1.92, 29.4], [0.55, -1.86, 29.4], g.COPPER, fine)
  g.slope(out, [61.58, 5.9, top], [8.27, 6.57, top], [0.55, -1.86, 29.4], [61.55, -1.92, 29.4], g.COPPER, fine)
  const rs: V3 = [44.86, -22.4, 29.4],
    rn: V3 = [44.33, 19.7, 29.4]
  g.slope(out, [36.12, 19.7, top], [36.6, -22.4, top], rs, rn, g.COPPER, fine)
  g.slope(out, [53.3, -22.2, top], [52.6, 19.8, top], rn, rs, g.COPPER, fine)
  // ---- clerestory
  const cs = g.side([8.4, -10.56], [36.4, -10.2]),
    cn = g.side([36.2, 6.3], [8.27, 6.57])
  for (const [f, us] of [
    [cs, [6.3, 21.45]],
    [cn, [6.55, 21.6]],
  ] as [Wall, number[]][]) {
    g.plate(
      out,
      f,
      g.rect(0, 14.6, f.L, top),
      g.STONE,
      us.flatMap(u => arcade(out, f, u, 15.75, fine)),
      fine,
    )
    if (fine) {
      g.frieze(out, f, 0.1, f.L - 0.1, 21.5, fine)
      g.ledge(m, f, 0, f.L, 21.52, 0.18, 0.2, g.TRIM)
      g.ledge(m, f, 0, f.L, 15.65, 0.14, 0.22)
      g.pipe(out, f, 13.9, 15.2, 21.4, fine)
      // small copper hatches above the eaves
      for (const u of [3.2, 13.9, 24.6]) {
        f.block(m, u - 0.32, 22.35, u + 0.32, 23.05, -1.8, -0.72, g.COPPER)
        f.panel(m, u - 0.24, 22.55, u + 0.24, 22.95, -0.71, g.DARK)
      }
    }
  }
  // ---- aisles
  const as = g.side([8.47, -16.79], [36.31, -16.47]),
    an = g.side([36.22, 13.32], [8.22, 12.77]),
    win = aisleWindow(6.1, fine),
    eave = 13.55
  g.plate(
    out,
    as,
    g.rect(0, -0.6, as.L, eave),
    g.STONE,
    [12.8, 17.75, 27.5, 32.9].map(x => g.at(win, x - 8.47, 5.25)),
    fine,
  )
  g.plate(
    out,
    an,
    g.rect(0, -0.6, an.L, eave),
    g.STONE,
    [12, 17.6, 26.1].map(x => g.at(win, 36.22 - x, 5.45)),
    fine,
  )
  g.slope(out, [8.47, -16.79, eave], [36.45, -16.47, eave], [36.4, -10.2, 15.45], [8.4, -10.56, 15.45], g.COPPER, fine)
  g.slope(out, [36.22, 13.32, eave], [8.2, 12.77, eave], [8.2, 6.57, 15.45], [36.2, 6.3, 15.45], g.COPPER, fine)
  const slab: [number, number][] = [
      [2.6, 0.92],
      [5, 0.8],
      [11.4, 0.72],
    ],
    large: [number, number][] = [
      [2.6, 1.85],
      [5, 1.7],
      [11.5, 1.6],
    ]
  g.buttress(out, as, 14.98 - 8.47, 1.05, -0.6, slab, g.STONE, fine, { ledge: g.SOOT })
  g.buttress(out, as, 22.64 - 8.47, 2.1, -0.6, large, g.STONE, fine, { ledge: g.SOOT })
  g.buttress(out, as, 29.85 - 8.47, 1.05, -0.6, slab, g.STONE, fine, { ledge: g.SOOT })
  g.buttress(out, an, 36.22 - 15.06, 1.2, -0.6, slab, g.STONE, fine, { gable: true })
  g.buttress(out, an, 36.22 - 22.1, 2.8, -0.6, large, g.STONE, fine)
  if (fine)
    for (const [f, list] of [
      [as, [0.15, 5.98, 7.04, 13.12, 15.22, 20.85, 21.9, 27.8]],
      [an, [7, 12.7, 15.52, 20.55, 21.77, 27.4]],
    ] as [Wall, number[]][])
      for (let i = 0; i < list.length; i += 2) {
        g.ledge(m, f, list[i], list[i + 1], 4.85, 0.15, 0.26)
        g.ledge(m, f, list[i], list[i + 1], 2.55, 0.17, 0.28)
      }
  g.pipe(out, as, 27.55, 1.4, eave - 0.1, fine)
  g.pipe(out, as, 0.35, 1.4, eave - 0.1, fine)
  g.pipe(out, an, 27.4, 1, eave - 0.1, fine)
  // ---- walls of the east transept
  const ws = g.side([36.4, -10.1], [36.6, -23.88]),
    wn = g.side([36.08, 19.73], [36.2, 6.2]),
    es = g.side([53.45, -23.72], [53.1, -9.8]),
    low = twoLights(6.3, fine, 1.3)
  g.plate(out, ws, g.rect(0, -0.6, ws.L, top), g.STONE, [...arcade(out, ws, 5.7, 15.75, fine, 0.93), g.at(low, 9.6, 5.1)], fine)
  g.plate(out, wn, g.rect(0, -0.6, wn.L, top), g.STONE, arcade(out, wn, 7.2, 15.75, fine, 0.95), fine)
  g.plate(out, es, g.rect(0, -0.6, es.L, top), g.STONE, [...arcade(out, es, 7.6, 15.75, fine, 0.93), g.at(low, 3.9, 5.1)], fine)
  if (fine) {
    for (const f of [ws, wn, es]) {
      g.frieze(out, f, 0.1, f.L - 0.9, 21.5, fine)
      g.ledge(m, f, 0.05, f.L - 0.1, 15.6, 0.16, 0.26)
    }
    g.ledge(m, ws, 6.4, ws.L - 1.6, 4.8, 0.15, 0.26)
    g.ledge(m, ws, 6.4, ws.L - 1.6, 2.5, 0.17, 0.28)
    g.ledge(m, es, 1.6, 6.3, 4.8, 0.15, 0.26)
    g.ledge(m, es, 1.6, 6.3, 2.5, 0.17, 0.28)
  }
  // ---- its north gable
  const f = g.side([52.58, 19.96], [36.08, 19.73]),
    c = 52.58 - 44.33,
    w = 4.3,
    big = g.window(
      {
        w,
        h: 12.6,
        k: 0.95,
        splay: 0.4,
        steps: 2,
        deep: 0.6,
        rib: 0.12,
        sill: 0.4,
        tracery: fine
          ? [
              ...g.lights(-w / 2, w / 2, 4, 0, 8, 0.6),
              { p: g.shift(g.archLine(w / 2, 2.5, 0.95, 5), -w / 4, 8) },
              { p: g.shift(g.archLine(w / 2, 2.5, 0.95, 5), w / 4, 8) },
              g.foil(-w / 4, 9.55, 0.48, 4, 45, 4),
              g.foil(w / 4, 9.55, 0.48, 4, 45, 4),
              g.ringRib(0, 11, 0.8, 18),
              g.foil(0, 11, 0.7, 6, 90, 3),
            ]
          : [],
      },
      fine,
    ),
    rosette = g.rose(0.95, [g.foil(0, 0, 0.88, 6, 90, 3).p], fine, { e: 0.3, deep: 0.3, n: 20 }),
    coin = g.rose(0.5, [], fine, { e: 0.2, deep: 0.14, n: 16 })
  g.plate(
    out,
    f,
    [
      [0, -0.6],
      [f.L, -0.6],
      [f.L, top],
      [c, 29.9],
      [0, top],
    ],
    g.STONE,
    [g.at(big, 9, 7.8), g.at(rosette, c + 0.2, 24.4), g.at(coin, c - 3.3, 22.9), g.at(coin, c + 3.6, 22.9)],
    fine,
  )
  if (fine) {
    coping(out, f, [f.L + 0.2, 21.6], [c, 29.9], 0.5, g.LEDGE)
    coping(out, f, [c, 29.9], [-0.2, 21.6], 0.5, g.LEDGE)
    g.ledge(m, f, 0, f.L, 21.6, 0.15, 0.26)
    g.ledge(m, f, 0, f.L, 3.2, 0.15, 0.26)
  }
  g.buttress(
    out,
    f,
    f.L - 0.95,
    1.75,
    -0.6,
    [
      [3.2, 0.9],
      [11, 0.72],
      [19.7, 0.55],
    ],
    g.STONE,
    fine,
  )
  chapel(out, fine)
  // ---- east gable of the choir roof, standing up above the apse
  const e = g.side([61.52, -9.72], [61.58, 5.9])
  g.plate(
    out,
    e,
    [
      [0, 20],
      [e.L, 20],
      [e.L, top],
      [7.8, 29.95],
      [0, top],
    ],
    g.STONE,
    [],
    fine,
  )
  coping(out, e, [e.L + 0.1, 21.6], [7.8, 29.95], 0.6, g.LEDGE)
  coping(out, e, [7.8, 29.95], [-0.1, 21.6], 0.6, g.LEDGE)
  turret(out, fine)
}

/** Chapel between north aisle and east transept. */
function chapel(out: Part, fine: boolean) {
  const p: V2[] = [
      [36.1, 19.2],
      [34.35, 20.42],
      [31.45, 20.45],
      [29.18, 17.9],
      [29.25, 13.1],
    ],
    win = twoLights(6.4, fine, 1.45, 1.1),
    apex: V3 = [32.4, 16.6, 15.39]
  for (let i = 0; i < 4; i++) {
    const f = g.side(p[i], p[i + 1])
    g.plate(out, f, g.rect(0, -0.6, f.L, 11.02), g.STONE, i ? [g.at(win, i === 3 ? 2.2 : f.L / 2, 4.1)] : [], fine)
    g.slope(out, f.at(0, 11.02), f.at(f.L, 11.02), apex, apex, g.COPPER, fine, 0.25)
    if (fine) {
      g.ledge(out.m, f, 0, f.L, 3.9, 0.15, 0.26)
      g.ledge(out.m, f, 0, f.L, 2.4, 0.17, 0.28)
    }
  }
  out.m.face([[29.25, 13.1, 11.02], [36.2, 13.3, 11.02], apex], g.COPPER)
  out.m.face([[36.2, 13.3, 11.02], [36.1, 19.2, 11.02], apex], g.COPPER)
  corners(
    out,
    p.slice(1, 4),
    0.62,
    0.72,
    [
      [2.5, 1.25],
      [4, 1.1],
      [7.4, 0.95],
      [10.4, 0.7],
    ],
    fine,
  )
}
/** Buttresses that stand on the corners of a polygon, each in the middle between its two walls. */
export function corners(out: Part, p: readonly V2[], w: number, k: number, steps: [number, number][], fine: boolean, base = -0.6) {
  p.forEach((q, i) => {
    const a = p[i - 1] ?? [2 * q[0] - p[i + 1][0], 2 * q[1] - p[i + 1][1]],
      b = p[i + 1] ?? [2 * q[0] - p[i - 1][0], 2 * q[1] - p[i - 1][1]],
      n1 = g.side(a as V2, q).n,
      n2 = g.side(q, b as V2).n,
      l = Math.hypot(n1[0] + n2[0], n1[1] + n2[1]) || 1,
      n: V2 = [(n1[0] + n2[0]) / l, (n1[1] + n2[1]) / l]
    const s: V2 = [q[0] - n[0] * 0.25, q[1] - n[1] * 0.25],
      f = g.side([s[0] + n[1] * 0.5, s[1] - n[0] * 0.5], [s[0] - n[1] * 0.5, s[1] + n[0] * 0.5])
    g.buttress(
      out,
      f,
      0.5,
      w,
      base,
      steps.map(v => [v[0], v[1] * k + 0.25]),
      g.STONE,
      fine,
      { gable: true },
    )
  })
}

/** Roof turret over the crossing: copper skirt, open bell stage, needle. */
function turret(out: Part, fine: boolean) {
  const x = 44.62,
    y = -1.92,
    m = out.m,
    n = fine ? 8 : 6,
    green = { mat: 'paint', tint: '#a9cbb9' } as const,
    oct = (r: number, z: number): V3[] =>
      Array.from({ length: n }, (_, i) => [x + Math.cos(((i + 0.5) / n) * 6.2832) * r, y + Math.sin(((i + 0.5) / n) * 6.2832) * r, z])
  const band = (a: V3[], b: V3[], p = g.COPPER) => {
    for (let i = 0; i < n; i++) m.face([a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]], p)
  }
  band(oct(2.5, 28.2), oct(1.12, 30.7))
  band(oct(1.12, 30.7), oct(1.12, 31.5))
  band(oct(1.24, 31.5), oct(1.24, 31.62), green)
  m.face(oct(1.24, 31.62), green)
  if (fine) {
    const a = oct(1.12, 0)
    for (let i = 0; i < n; i++) {
      // posts, small arches between them, and the bell behind
      lathe(
        m,
        [a[i][0], a[i][1], 31.6],
        [
          [0.09, 0],
          [0.09, 2.5],
        ],
        6,
        green,
      )
      const f = g.side([a[i][0], a[i][1]], [a[(i + 1) % n][0], a[(i + 1) % n][1]]),
        h = g.shift(g.archLine(f.L - 0.16, 2.1, 0.5, 4), f.L / 2, 31.6).slice(1, -1)
      for (const [s, d] of [
        [1, 0.03],
        [-1, -0.05],
      ]) {
        const ring = [
          ...h.map(q => f.at(q[0], q[1], d)),
          f.at(f.L, h[h.length - 1][1], d),
          f.at(f.L, 34.05, d),
          f.at(0, 34.05, d),
          f.at(0, h[0][1], d),
        ]
        m.face(s > 0 ? ring : ring.reverse(), green)
      }
    }
    lathe(
      m,
      [x, y, 31.9],
      [
        [0.52, 0],
        [0.42, 0.12],
        [0.3, 0.55],
        [0.2, 0.78],
        [0, 0.85],
      ],
      10,
      { mat: 'metal', tint: '#4d4a3e' },
    )
    lathe(
      m,
      [x, y, 32.75],
      [
        [0.05, 0],
        [0.05, 1.3],
      ],
      4,
      g.IRON,
    )
    m.face([...oct(1.2, 34)].reverse(), g.DARK)
  } else band(oct(1.0, 31.5), oct(1.0, 34), g.DARK)
  band(oct(1.12, 34), oct(1.42, 34.12), green)
  band(oct(1.42, 34.12), oct(1.0, 35.1))
  for (let i = 0; i < n; i++) m.face([oct(1.0, 35.1)[i], oct(1.0, 35.1)[(i + 1) % n], [x, y, 43]], g.COPPER)
  if (fine) out.put(g.vane(3.4, g.GUTTER, 2), [x, y, 42.6])
  else
    lathe(
      m,
      [x, y, 42.4],
      [
        [0.12, 0],
        [0.12, 2.8],
      ],
      3,
      g.GUTTER,
    )
}
