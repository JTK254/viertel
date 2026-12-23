// The east end: apse, ambulatory with its four chapels, sacristy, chapter house, Marienkapelle, the gabled house
// towards the cloister yard, and the low rooms behind the rubble wall on Horsteberg.
import { column, lump } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, tube, type Face } from '../../../../../kit/shapes.ts'
import * as g from './dom-gothic.ts'
import { aisleWindow, arcade, twoLights } from './dom-nave.ts'
import { coping } from './dom-west.ts'

type Wall = Face & { L: number }
const RUBBLE: Paint = { mat: 'dressed', tint: '#97866b', uv: 3 },
  /** Lower walls of the chapels: greyer and darker than what is above the sills. */
  FOOT: Paint = { mat: 'dressed', tint: '#8f7c5c' },
  /** The chapels and what lies north of them stay damp: browner than the south side. */
  EAST: Paint = { mat: 'dressed', tint: '#b59b72' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#454a51' },
  TILE: Paint = { mat: 'roof-tile', tint: '#b2583c' }

/** Copper point with a cross of little balls, on every chapel roof. */
const finial = (fine: boolean): Part => {
  const p = new Part()
  if (!fine) {
    lathe(
      p.m,
      [0, 0, 0],
      [
        [0.12, 0],
        [0.03, 2.4],
      ],
      3,
      g.GUTTER,
    )
    return p
  }
  lathe(
    p.m,
    [0, 0, 0],
    [
      [0.3, -0.25],
      [0.12, 0.5],
      [0.05, 1.3],
      [0.04, 2.7],
    ],
    6,
    g.COPPER,
  )
  for (const [z, r] of [
    [1.7, 0.3],
    [2.05, 0.4],
    [2.4, 0.28],
  ])
    for (const t of [0, 1])
      tube(
        p.m,
        t
          ? [
              [0, -r, z],
              [0, r, z],
            ]
          : [
              [-r, 0, z],
              [r, 0, z],
            ],
        0.025,
        4,
        g.GUTTER,
      )
  for (const [x, z] of [
    [-0.3, 1.7],
    [0.3, 1.7],
    [-0.4, 2.05],
    [0.4, 2.05],
    [-0.28, 2.4],
    [0.28, 2.4],
    [0, 2.72],
  ])
    lump(p.m, [x, 0, z], 0.06, g.GUTTER, 1, 1, 5)
  return p
}

type Edge = 'win' | 'pier' | 'plain' | 'portal'
/** Radial chapel: outer walls edge by edge, tent roof over them. */
function chapel(out: Part, p: V2[], kinds: Edge[], inner: V2[], apex: V3, fine: boolean, tip: Part) {
  const m = out.m,
    win = twoLights(6.1, fine, 1.42),
    eave = 11.42
  kinds.forEach((kind, i) => {
    const f = g.side(p[i], p[i + 1]),
      c = f.L / 2
    g.plate(out, f, g.rect(0, -0.7, f.L, 4.05), FOOT, [], fine)
    g.plate(
      out,
      f,
      g.rect(0, 4.05, f.L, eave),
      EAST,
      kind === 'win' ? [g.at(win, c, 4.45)] : kind === 'portal' ? [g.at(g.porthole(0.33, fine, 0.12, 0.3, 14), 1.5, 8.3)] : [],
      fine,
    )
    if (kind === 'pier')
      g.buttress(
        out,
        f,
        c,
        Math.min(0.95, f.L * 0.98),
        -0.7,
        [
          [2.3, 1.02],
          [4.05, 0.92],
          [7.5, 0.82],
          [10.6, 0.6],
        ],
        EAST,
        fine,
        { gable: true },
      )
    else if (fine) {
      g.ledge(m, f, 0, f.L, 4.05, 0.17, 0.28)
      g.ledge(m, f, 0, f.L, 2.3, 0.18, 0.3)
    }
    if (kind === 'portal' && fine) {
      g.run(
        m,
        f,
        g.rect(0.98, 7.75, 2.02, 8.85).reverse(),
        [
          [0, -0.02],
          [0.08, 0.02],
          [0.08, 0.12],
          [0, 0.14],
        ],
        g.TRIM,
        true,
      )
      portal(out, f, 1.52)
    }
  })
  // tent roof: slopes with overhang outside, plain ones over the ambulatory
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b] = [p[i], p[i + 1]]
    g.slope(out, [a[0], a[1], eave], [b[0], b[1], eave], apex, apex, g.COPPER, fine, 0.3)
  }
  const back = [p[p.length - 1], ...inner, p[0]]
  for (let i = 0; i + 1 < back.length; i++) m.face([[...back[i], eave] as V3, [...back[i + 1], eave] as V3, apex], g.COPPER)
  out.put(tip, apex)
}

/** The walled-up portal of 1625: two pairs of columns, a broken gable with a coat of arms. */
function portal(out: Part, f: Wall, c: number) {
  const m = out.m,
    P: Paint = { mat: 'stone', tint: '#b9a47c' },
    D: Paint = { mat: 'stone', tint: '#8d7d63' },
    z = 1.2,
    k = 0.86,
    col = column({ r: 0.105, h: 2.05, p: P }, true),
    arch = g.shift(g.archLine(1.12, 3, 0.5, 6), c, z + 0.1)
  g.run(
    m,
    f,
    arch,
    [
      [0, -0.02],
      [0.16, 0],
      [0.2, 0.1],
      [0.2, 0.2],
      [0, 0.24],
    ],
    P,
  )
  for (const s of [-1, 1]) {
    f.block(m, c + (s * 1.17 - 0.36) * k, z - 0.8, c + (s * 1.17 + 0.36) * k, z + 0.78, 0, 0.4, P)
    f.block(m, c + (s * 1.17 - 0.42) * k, z + 0.7, c + (s * 1.17 + 0.42) * k, z + 0.8, 0, 0.46, D)
    out.put(col, f.at(c + s * 1.0 * k, z + 0.8, 0.26))
    out.put(col, f.at(c + s * 1.33 * k, z + 0.8, 0.2))
    f.block(m, c + (s * 1.17 - 0.4) * k, z + 2.9, c + (s * 1.17 + 0.4) * k, z + 3.5, 0, 0.42, P)
    // half of the broken gable, a curved slab
    const l = g.arc(c + s * 0.42, z + 3.05, 0.92, s > 0 ? 75 : 105, s > 0 ? 28 : 152, 5)
    g.run(
      m,
      f,
      s > 0 ? l : [...l].reverse(),
      [
        [0, -0.12],
        [0.42, -0.1],
        [0.5, 0],
        [0.5, 0.1],
        [0, 0.18],
      ],
      D,
    )
  }
  f.block(m, c - 1.3, z + 3.0, c + 1.3, z + 3.4, 0, 0.16, P)
  f.block(m, c - 1.42, z + 3.45, c + 1.42, z + 3.6, 0, 0.5, D)
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      r = 0.12 * Math.sqrt(i)
    lump(m, f.at(c + Math.cos(a) * r, z + 4.05 + Math.sin(a) * r * 1.25, 0.08), 0.13, P, 1, i + 1, 6)
  }
}

export function choir(out: Part, fine: boolean) {
  const m = out.m
  // ---- apse
  const a: V2[] = [
      [61.51, -9.72],
      [66.58, -7.95],
      [69.33, -3.89],
      [69.48, 1.33],
      [65.78, 5.07],
      [61.58, 5.9],
    ],
    win = g.window({ w: 1.35, h: 4.7, k: 0.5, splay: 0.32, steps: 2, deep: 0.5, lead: [5, 9] }, fine),
    tip: V3 = [61.4, -1.92, 28.4]
  for (let i = 0; i < 5; i++) {
    const f = g.side(a[i], a[i + 1])
    g.plate(out, f, g.rect(0, 12, f.L, 20.72), g.STONE, [g.at(win, f.L / 2, 14.6)], fine)
    g.slope(out, f.at(0, 20.72), f.at(f.L, 20.72), tip, tip, g.COPPER, fine)
    if (fine) {
      f.block(m, 0, 12, 0.36, 20.6, 0, 0.13, g.STONE)
      f.block(m, f.L - 0.36, 12, f.L, 20.6, 0, 0.13, g.STONE)
      g.frieze(out, f, 0.36, f.L - 0.36, 20.45, fine)
      g.ledge(m, f, 0, f.L, 20.5, 0.2, 0.2, g.TRIM)
      if (i % 2) g.pipe(out, f, 0.18, 14, 20.4, fine)
    }
  }
  if (fine)
    lathe(
      m,
      [61.5, -1.92, 28.3],
      [
        [0.3, 0],
        [0.14, 0.4],
        [0.24, 0.6],
        [0, 0.85],
      ],
      6,
      g.GUTTER,
    )
  // piers with small gables where the nave ends
  const cb = g.side([53.1, -9.85], [61.6, -9.72])
  g.plate(out, cb, g.rect(0, 11, cb.L, 21.72), g.STONE, arcade(out, cb, 4, 15, fine, 1, 3), fine)
  g.buttress(out, cb, 7.75, 1.5, 12, [[22.9, 0.7]], g.STONE, fine, { gable: true })
  if (fine) {
    g.frieze(out, cb, 0.1, 6.9, 21.5, fine)
    g.ledge(m, cb, 0, 6.9, 14.9)
    // round arches that climb the east gable in steps
    const e = g.side([61.52, -9.72], [61.58, 5.9]),
      k = 8.1 / 7.8
    for (let i = 0; i < 10; i++) {
      const u = 0.55 + i * 0.7
      g.frieze(out, e, u, u + 0.7, 21.35 + u * k, fine, { h: 0.7 })
      g.frieze(out, e, e.L - u - 0.7, e.L - u, 21.35 + u * k, fine, { h: 0.7 })
    }
  }
  // ---- ambulatory
  const ring: V2[] = [
    [61.48, -16.72],
    [70.86, -13.06],
    [75.89, -5.64],
    [76.32, 3.94],
    [69.36, 11],
    [61.61, 13.73],
  ]
  for (let i = 0; i < 5; i++) {
    const over = i === 4 ? 0.25 : 0
    g.slope(
      out,
      [...ring[i], 11.42] as V3,
      [...ring[i + 1], 11.42] as V3,
      [...a[i + 1], 14.45] as V3,
      [...a[i], 14.45] as V3,
      g.COPPER,
      fine,
      over,
    )
  }
  const south = g.side([53.35, -16.62], [61.55, -16.72]),
    three = aisleWindow(5.9, fine, 1.9)
  g.plate(out, south, g.rect(0, -0.6, south.L, 11.42), g.STONE, [g.at(three, 5.3, 4.4)], fine)
  g.slope(out, [53.1, -16.62, 11.42], [61.5, -16.72, 11.42], [61.5, -9.72, 14.45], [53.1, -9.85, 14.45], g.COPPER, fine)
  const north = g.side([69.36, 11], [61.61, 13.73]),
    wide = g.window(
      {
        w: 2.5,
        h: 5.8,
        k: 0.72,
        splay: 0.34,
        steps: 2,
        deep: 0.5,
        rib: 0.12,
        tracery: fine
          ? [
              ...g.lights(-1.25, 1.25, 3, 0, 3.1, 0.5),
              g.ringRib(0, 4.35, 0.98, 20),
              g.ringRib(0, 4.82, 0.44, 14),
              g.ringRib(-0.42, 4.1, 0.44, 14),
              g.ringRib(0.42, 4.1, 0.44, 14),
            ]
          : [],
      },
      fine,
    )
  g.plate(out, north, g.rect(0, -0.6, north.L, 11.42), g.STONE, [g.at(wide, 3.2, 4.1)], fine)
  g.pipe(out, north, 0.4, 3, 11.2, fine)
  if (fine) {
    g.ledge(m, south, 0.8, south.L, 4.05, 0.17, 0.28)
    g.ledge(m, south, 0.8, south.L, 2.3, 0.18, 0.3)
    g.pipe(out, south, 7.9, 1.3, 11.2, fine)
  }
  // ---- chapels
  const point = finial(fine)
  chapel(
    out,
    [
      [61.48, -16.72],
      [61.75, -17.5],
      [63.3, -20.6],
      [66.28, -21.71],
      [67.21, -21.64],
      [69.89, -20.55],
      [70.8, -19.96],
      [72.2, -17.18],
      [72.05, -16.3],
    ],
    ['plain', 'portal', 'win', 'pier', 'win', 'pier', 'win', 'pier'],
    [
      [70.86, -13.06],
      [65.54, -13.19],
    ],
    [66.79, -16.58, 16.9],
    fine,
    point,
  )
  corner(out, [63.13, -20.35], [-0.49, -0.87], fine)
  chapel(
    out,
    [
      [72.05, -16.3],
      [73.69, -15.25],
      [74.63, -15.29],
      [77.35, -14.82],
      [78.08, -14.23],
      [79.68, -11.98],
      [80, -10.96],
      [79.56, -8.26],
      [79.05, -7.35],
    ],
    ['plain', 'pier', 'win', 'pier', 'win', 'pier', 'win', 'pier'],
    [
      [75.89, -5.64],
      [71.99, -8.28],
      [70.86, -13.06],
    ],
    [74.95, -10.2, 16.9],
    fine,
    point,
  )
  chapel(
    out,
    [
      [79.05, -7.35],
      [79.53, -5.87],
      [80.43, -5.41],
      [82.47, -3.23],
      [82.77, -2.26],
      [82.71, 0.78],
      [82.28, 1.75],
      [80.08, 3.63],
      [79.19, 4.15],
      [76.32, 3.94],
    ],
    ['plain', 'pier', 'win', 'pier', 'win', 'pier', 'win', 'pier', 'plain'],
    [
      [73.39, -1.2],
      [75.89, -5.64],
    ],
    [77.5, -1.17, 16.9],
    fine,
    point,
  )
  chapel(
    out,
    [
      [76.32, 3.94],
      [78.66, 5.74],
      [79.1, 6.68],
      [79.24, 9.5],
      [79.02, 10.42],
      [77.34, 12.66],
      [76.67, 13.04],
      [73.7, 13.28],
      [72.6, 13.13],
      [70.29, 11.18],
      [69.36, 11],
    ],
    ['plain', 'pier', 'win', 'pier', 'win', 'pier', 'win', 'pier', 'win', 'plain'],
    [[71.42, 6.23]],
    [74.2, 8.5, 16.9],
    fine,
    point,
  )
  sacristy(out, fine)
  chapterHouse(out, fine)
  marien(out, fine)
  gabled(out, fine)
  yard(out, fine)
}
/** Single buttress standing at q and looking along n. */
function corner(out: Part, q: V2, n: V2, fine: boolean) {
  const f = g.side([q[0] + n[1] * 0.5, q[1] - n[0] * 0.5], [q[0] - n[1] * 0.5, q[1] + n[0] * 0.5])
  g.buttress(
    out,
    f,
    0.5,
    0.82,
    -0.7,
    [
      [2.3, 0.86],
      [4.05, 0.78],
      [7.5, 0.7],
      [10.6, 0.5],
    ],
    EAST,
    fine,
    { gable: true },
  )
}

function sacristy(out: Part, fine: boolean) {
  const m = out.m,
    e = g.side([61.58, 5.9], [61.73, 23.22]),
    n = g.side([61.73, 23.22], [52.36, 23.8]),
    up = g.window({ w: 1.05, h: 2.35, k: 0.5, splay: 0.16, steps: 1, deep: 0.4 }, fine),
    low = g.window({ w: 0.92, h: 1.25, k: 0.56, splay: 0.12, steps: 1, deep: 0.35 }, fine)
  g.plate(
    out,
    e,
    g.rect(0, -0.6, e.L, 18.1),
    EAST,
    [8.6, 11.2, 13.8].flatMap(u => [g.at(up, u, 13.7), g.at(low, u, 9.5)]),
    fine,
  )
  // north wall: rises with the roof towards the transept
  g.plate(
    out,
    n,
    [
      [0, 12],
      [n.L, 12],
      [n.L, 18.1],
      [0, 18.1],
    ],
    EAST,
    [],
    fine,
  )
  g.slope(out, [61.58, 5.9, 18.1], [61.73, 23.22, 18.1], [52.51, 18.75, 21.14], [52.87, 6.01, 21.05], g.COPPER, fine)
  g.slope(out, [61.73, 23.22, 18.1], [52.36, 23.81, 18.1], [52.51, 18.75, 21.14], [52.51, 18.75, 21.14], g.COPPER, fine)
  m.face(
    [
      [52.36, 23.81, 18.1],
      [52.3, 18.75, 18.1],
      [52.51, 18.75, 21.14],
    ],
    g.COPPER,
  )
  // what still shows of choir and transept above and behind this roof
  const cn = g.side([61.58, 5.9], [52.7, 6.05]),
    te = g.side([52.87, 6], [52.58, 19.96]),
    back = g.side([52.36, 23.8], [52.55, 19.9])
  g.plate(out, cn, g.rect(0, 17, cn.L, 21.72), g.STONE, [], fine)
  g.plate(out, te, g.rect(0, 17, te.L, 21.72), g.STONE, [], fine)
  g.plate(out, back, g.rect(0, 9, back.L, 18.1), EAST, [], fine)
  g.frieze(out, cn, 0.1, cn.L - 0.1, 21.5, fine)
  g.pipe(out, e, e.L - 0.2, 7.4, 17.9, fine)
  if (fine) g.ledge(m, e, 0, e.L, 17.85, 0.16, 0.2, g.TRIM)
  // lean-to with three grilled arches
  const l = g.side([63.27, 13.15], [63.83, 23.1]),
    s = g.side([63.83, 23.1], [61.73, 23.22]),
    grille = g.window({ w: 1.45, h: 2.35, k: 0.5, splay: 0.16, steps: 1, deep: 0.35, sill: 0.05, trim: g.STONE }, fine)
  if (fine) {
    const f = g.side([-1, 0], [1, 0])
    for (let i = 0; i < 9; i++) f.block(grille.part.m, 1 - 0.7 + i * 0.17, 0, 1 - 0.68 + i * 0.17, 2.2, -0.2, -0.17, g.IRON)
  }
  g.plate(
    out,
    l,
    g.rect(0, -0.6, l.L, 6.2),
    RUBBLE,
    [2.6, 5.3, 8].map(u => g.at(grille, u, 3.2)),
    fine,
  )
  g.plate(
    out,
    s,
    [
      [0, -0.6],
      [s.L, -0.6],
      [s.L, 7.3],
      [0, 6.2],
    ],
    RUBBLE,
    [],
    fine,
  )
  g.slope(out, [63.27, 13.15, 6.2], [63.83, 23.1, 6.2], [61.73, 23.22, 7.35], [61.61, 13.73, 7.35], g.COPPER, fine)
}

/** Chapter house: round arches in groups above a parapet, a hipped copper roof. */
function chapterHouse(out: Part, fine: boolean) {
  const m = out.m,
    e = g.side([61.73, 23.22], [62.47, 34.73]),
    n = g.side([62.47, 34.73], [59.1, 35.02]),
    w = g.side([48.93, 35.9], [48.16, 24.07]),
    top = 14.02,
    side1 = g.window({ w: 0.86, h: 2.5, k: 0.5, splay: 0.2, steps: 2, deep: 0.4 }, fine),
    mid = g.window({ w: 0.95, h: 3.1, k: 0.5, splay: 0.2, steps: 2, deep: 0.4 }, fine),
    big = aisleWindow(4.6, fine, 2.2)
  g.plate(
    out,
    e,
    g.rect(0, -0.6, e.L, top),
    EAST,
    [2.75, 8].flatMap(u => [g.at(side1, u - 1.5, 9.75), g.at(mid, u, 9.75), g.at(side1, u + 1.5, 9.75), g.at(big, u, 3.4)]),
    fine,
  )
  g.plate(out, n, g.rect(0, -0.6, n.L, top), EAST, [], fine)
  // west side: free above the cloister wing, then above the slope of the gabled house
  g.plate(
    out,
    w,
    [
      [0, 7],
      [8.05, 7],
      [8.05, 11.6],
      [10.5, top],
      [0, top],
    ],
    EAST,
    [],
    fine,
  )
  if (fine) {
    for (const u of [2.75, 8]) {
      for (const x of [-0.75, 0.75]) out.put(g.shaft(2.1, 0.1), e.at(u + x, 9.7, 0.08))
      g.blind(m, e, u - 2.1, 8.55, u + 2.1, 9.5, 8, g.TRIM, 0.1)
    }
    g.ledge(m, e, 0, e.L, 9.6, 0.2, 0.26)
    g.ledge(m, e, 0, e.L, 8.4, 0.16, 0.24)
    g.frieze(out, e, 0.1, e.L - 0.9, 13.8, fine, { h: 0.6, pitch: 0.55 })
    g.ledge(m, e, 0, e.L, 13.85, 0.2, 0.2, g.TRIM)
    g.pipe(out, e, 0.15, 7, 13.8, fine)
  }
  g.buttress(
    out,
    e,
    5.38,
    0.7,
    -0.6,
    [
      [8.3, 0.5],
      [12.6, 0.32],
    ],
    EAST,
    fine,
  )
  g.buttress(
    out,
    e,
    e.L - 0.45,
    0.9,
    -0.6,
    [
      [6, 0.9],
      [9.6, 0.72],
      [12.6, 0.5],
    ],
    EAST,
    fine,
  )
  const r1: V3 = [52.23, 28.92, 17.96],
    r2: V3 = [58.42, 28.44, 17.96]
  g.slope(out, [61.73, 23.22, top], [62.47, 34.73, top], r2, r2, g.COPPER, fine)
  g.slope(out, [62.47, 34.73, top], [48.93, 35.9, top], r1, r2, g.COPPER, fine, 0.1)
  // the gutter ends where the gabled house stands in front, or it would hang across its gable
  g.slope(out, [48.93, 35.9, top], [48.25, 25.5, top], r1, r1, g.COPPER, fine)
  g.slope(out, [48.25, 25.5, top], [48.16, 24.07, top], r1, r1, g.COPPER, fine, 0)
  g.slope(out, [48.16, 24.07, top], [61.73, 23.3, top], r2, r1, g.COPPER, fine, 0)
}

/** Marienkapelle: three-sided end towards the street, steep slate roof, west gable with a cross. */
function marien(out: Part, fine: boolean) {
  const m = out.m,
    p: V2[] = [
      [59.19, 35.02],
      [61.52, 37.43],
      [61.97, 41.09],
      [59.23, 44.04],
      [49.54, 44.63],
      [48.93, 35.9],
    ],
    top = 13.72,
    r1: V3 = [49.18, 39.88, 19.43],
    r2: V3 = [59.21, 39.23, 19.43],
    win = aisleWindow(6.8, fine, 1.65),
    dark: Paint = { mat: 'dressed', tint: '#81725a' }
  const wall = (f: Wall, us: number[]) => {
    g.plate(out, f, g.rect(0, -0.7, f.L, 4.5), dark, [], fine)
    g.plate(
      out,
      f,
      g.rect(0, 4.5, f.L, top),
      EAST,
      us.map(u => g.at(win, u, 4.95)),
      fine,
    )
    if (fine) {
      g.ledge(m, f, 0, f.L, 4.5, 0.18, 0.3)
      g.ledge(m, f, 0, f.L, 2.2, 0.17, 0.28)
    }
  }
  wall(g.side(p[0], p[1]), [1.7])
  wall(g.side(p[1], p[2]), [1.85])
  wall(g.side(p[2], p[3]), [2.05])
  const n = g.side(p[3], p[4]),
    s = g.side(p[5], p[0]),
    w = g.side(p[4], p[5])
  wall(n, [2, 5.3])
  g.plate(out, s, g.rect(0, 5, s.L, top), EAST, [], fine)
  g.plate(
    out,
    w,
    [
      [0, -0.6],
      [w.L, -0.6],
      [w.L, top],
      [w.L - 3.95, 19.7],
      [0, top],
    ],
    EAST,
    [g.at(g.window({ w: 0.4, h: 1.4, k: 0.9, splay: 0.1, deep: 0.3, blind: g.DARK }, fine), w.L - 3.95, 17)],
    fine,
  )
  g.slope(out, [59.23, 44.04, top], [49.54, 44.63, top], r1, r2, SLATE, fine)
  g.slope(out, [48.93, 35.9, top], [59.19, 35.02, top], r2, r1, SLATE, fine)
  for (let i = 0; i < 3; i++) g.slope(out, [...p[i], top] as V3, [...p[i + 1], top] as V3, r2, r2, SLATE, fine)
  coping(out, w, [w.L + 0.1, top - 0.1], [w.L - 3.95, 19.7], 0.45, g.LEDGE)
  coping(out, w, [w.L - 3.95, 19.7], [-0.1, top - 0.1], 0.45, g.LEDGE)
  if (fine) {
    const q = w.at(w.L - 3.95, 19.9, -0.15)
    box(m, q, 0.16, 0.16, 1.3, 0, g.LEDGE)
    w.block(m, w.L - 3.95 - 0.38, 20.65, w.L - 3.95 + 0.38, 20.82, -0.24, -0.06, g.LEDGE)
  }
  const steps: [number, number][] = [
    [2.2, 1.3],
    [4.5, 1.2],
    [8.7, 1],
    [11.9, 0.75],
  ]
  const at = (q: V2, dir: V2) => {
    const l = Math.hypot(dir[0], dir[1]),
      k: V2 = [dir[0] / l, dir[1] / l],
      f = g.side([q[0] + k[1] * 0.5, q[1] - k[0] * 0.5], [q[0] - k[1] * 0.5, q[1] + k[0] * 0.5])
    g.buttress(out, f, 0.5, 1.02, -0.7, steps, EAST, fine, { gable: true })
  }
  at([61.45, 37.4], [0.93, -0.42])
  at([61.9, 41.1], [0.93, 0.36])
  at([59.2, 43.95], [0.43, 0.9])
  at([55.75, 44.2], [0.06, 1])
  at([52.1, 44.4], [-0.35, 0.94])
}

/** House with a pointed gable over the entrance from the cloister yard. */
function gabled(out: Part, fine: boolean) {
  const m = out.m,
    f = g.side([48.4, 27.82], [47.86, 19.45]),
    n = g.side([52.47, 27.55], [48.4, 27.82]),
    c = 4.18,
    low = (w: number, h: number) =>
      g.window(
        {
          w,
          h,
          k: 0.66,
          splay: 0.24,
          steps: 2,
          deep: 0.4,
          rib: 0.09,
          tracery: fine
            ? [
                ...g.lights(-w / 2, w / 2, 4, 0, h - 1.65, 0.42),
                { p: g.shift(g.archLine(w / 2, 0.95, 0.75, 4), -w / 4, h - 1.65) },
                { p: g.shift(g.archLine(w / 2, 0.95, 0.75, 4), w / 4, h - 1.65) },
                g.foil(0, h - 0.68, 0.36, 4, 45, 3),
              ]
            : [],
        },
        fine,
      ),
    small = (w: number, k: number) => {
      const r = g.recess(w, 1.35, 0.16, g.GLASS, fine)
      if (fine)
        for (let i = 1; i < k; i++)
          g.side([-w / 2, 0], [w / 2, 0]).block(r.part.m, (i * w) / k - 0.05, 0, (i * w) / k + 0.05, 1.35, -0.16, -0.02, g.TRIM)
      return r
    },
    gate = g.recess(1.45, 2.55, 0.3, g.DARK, fine)
  if (fine) {
    // lattice gate
    const d = g.side([-0.725, 0], [0.725, 0])
    for (let i = 0; i < 6; i++) {
      d.block(gate.part.m, 0.1 + i * 0.24, 0, 0.13 + i * 0.24, 2.5, -0.26, -0.23, g.IRON)
      d.block(gate.part.m, 0, 0.2 + i * 0.42, 1.45, 0.23 + i * 0.42, -0.26, -0.23, g.IRON)
    }
  }
  g.plate(
    out,
    f,
    [
      [0, -0.6],
      [f.L, -0.6],
      [f.L, 11.54],
      [c, 15.95],
      [0, 11.54],
    ],
    EAST,
    [
      g.at(low(2.1, 2.7), c, 11.2),
      g.at(small(1.05, 2), 1.4, 9.2),
      g.at(small(0.6, 1), 2.85, 9.2),
      g.at(small(0.6, 1), 4.95, 9.2),
      g.at(small(1.75, 3), 6.75, 9.2),
      g.at(low(2.5, 2.6), 2.35, 4.4),
      g.at(low(2.6, 4.8), 6.7, 2.2),
      g.at(gate, 2.25, 1.3),
    ],
    fine,
  )
  g.plate(out, n, g.rect(0, 7, n.L, 11.54), EAST, [], fine)
  g.slope(out, [52.47, 27.55, 11.54], [48.4, 27.82, 11.54], [48.14, 23.64, 15.73], [52.28, 23.37, 15.73], TILE, fine)
  g.slope(out, [47.86, 19.45, 11.54], [52.09, 19.2, 11.54], [52.28, 23.37, 15.73], [48.14, 23.64, 15.73], TILE, fine)
  // covered with copper
  coping(out, f, [f.L + 0.1, 11.45], [c, 15.95], 0.5, g.GUTTER)
  coping(out, f, [c, 15.95], [-0.1, 11.45], 0.5, g.GUTTER)
  if (fine) {
    g.ledge(m, f, 0, f.L, 8.8, 0.15, 0.26)
    g.ledge(m, f, 0, f.L, 7.6, 0.2, 0.34)
    g.ledge(m, f, 0, 0.8, 2, 0.14, 0.24)
  }
  g.buttress(
    out,
    f,
    4.35,
    0.6,
    -0.6,
    [
      [2, 0.62],
      [4.8, 0.5],
      [7.2, 0.34],
    ],
    EAST,
    fine,
    { gable: true },
  )
}

/** Low rooms with a flat roof between choir and Marienkapelle; from outside only the old rubble wall shows. */
function yard(out: Part, fine: boolean) {
  const m = out.m,
    p: V2[] = [
      [72.4, 13.7],
      [73.14, 14.2],
      [73.62, 21.25],
      [74.3, 21.65],
      [74, 22.32],
      [72.55, 25.2],
      [68.24, 33.66],
      [66.7, 37],
      [64.91, 40.23],
      [63.97, 41.03],
      [62.9, 41.5],
      [61.7, 41.6],
    ],
    top = 3.5,
    small = g.window({ w: 0.42, h: 0.72, k: 0.5, splay: 0.05, deep: 0.35, blind: g.DARK, sill: 0.02, trim: RUBBLE }, fine),
    big = g.window({ w: 1.05, h: 0.95, k: 0.6, splay: 0.06, deep: 0.35, blind: g.DARK, sill: 0.02, trim: RUBBLE }, fine),
    holes: Record<number, g.Hole[]> = {
      1: [g.at(small, 2.4, 2.2), g.at(small, 3.4, 2.2)],
      5: [g.at(small, 3.6, 2.1), g.at(small, 4.7, 2.1), g.at(small, 8.6, 2.1)],
      7: [g.at(big, 1.6, 2)],
    }
  for (let i = 0; i + 1 < p.length; i++) {
    const f = g.side(p[i], p[i + 1])
    if (i === 4) {
      // steel gate between two stone posts
      g.plate(out, f, g.rect(0, -0.7, f.L, top), { mat: 'paint', tint: '#3a3330' }, [], fine)
      if (fine)
        for (let k = 0; k < 10; k++) f.block(m, 0.1 + k * 0.31, -0.3, 0.14 + k * 0.31, 3.2, 0, 0.04, { mat: 'paint', tint: '#2c2725' })
      f.block(m, -0.1, 3.2, f.L + 0.1, top, 0, 0.12, g.LEDGE)
      continue
    }
    g.plate(out, f, g.rect(0, -0.7, f.L, top), RUBBLE, holes[i] ?? [], fine)
    f.block(m, -0.06, top, f.L + 0.06, top + 0.12, -0.45, 0.12, { mat: 'stone', tint: '#5d5a52' })
  }
  m.face(
    [...p, [59.3, 35.1], [62.47, 34.73], [61.73, 23.22], [63.83, 23.1], [63.27, 13.15], [69.36, 11]].map(q => [q[0], q[1], 3.1] as V3),
    { mat: 'roof-flat', tint: '#77746c' },
  )
  if (fine)
    for (const [x, y] of [
      [63.6, 38.6],
      [63.9, 34.9],
      [68.4, 30.6],
      [69.7, 26.8],
      [65.9, 29.9],
      [71, 20.2],
      [70.9, 17.6],
      [73, 23.0],
    ].slice(0, 7)) {
      box(m, [x, y, 3.05], 0.95, 0.95, 0.4, 0.1, { mat: 'metal', tint: '#9aa09f' })
      lathe(
        m,
        [x, y, 3.45],
        [
          [0.5, 0],
          [0.42, 0.16],
          [0.2, 0.28],
          [0, 0.32],
        ],
        8,
        { mat: 'paint', tint: '#dfe4e4' },
      )
    }
}
