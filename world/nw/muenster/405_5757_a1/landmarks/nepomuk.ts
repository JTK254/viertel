// Nepomuk monument on the Aegidiitor green: a saint in rochet and almuce with a raised hand and a crucifix, a seated putto with a
// basket on his right and a winged one on his left, on a flared pedestal with a curved cornice. The camera of photo 2383 was
// solved from the three balls on the lawn and the foot of the pedestal (within 1 px); through it the monument is 3.80 m high, its
// pedestal 1.57 m to the cornice.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import { cross, unit, type Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { band, lump, mould } from '../../../../../kit/classical.ts'
import { Face, sweep, tube } from '../../../../../kit/shapes.ts'

const SAND: Paint = { mat: 'plaster', tint: '#8f8b80' },
  SHADE: Paint = { mat: 'plaster', tint: '#77726a' },
  YEW: Paint = { mat: 'foliage', tint: '#33401f' },
  YEWS: V2[] = [
    [1.05, 0.35],
    [1.35, 0.75],
    [1.4, 0.05],
    [1.7, 0.5],
    [1.75, -0.3],
    [2.05, 0.25],
    [2.1, 0.8],
    [2.3, -0.35],
    [2.45, 0.15],
    [1.1, 0.95],
    [2.6, 0.6],
    [-1.05, 0.5],
    [-1.1, -0.2],
    [-1.4, 0.2],
    [-1.5, -0.45],
    [-1.75, 0.4],
    [-1.85, -0.15],
    [-2.1, 0.15],
    [-2.2, -0.45],
  ]

/** Skin over rings: each ring is [centre x, centre y, z, half width, half depth, folds, depth of the folds]. */
type Ring = [number, number, number, number, number, number?, number?]
function body(m: Mesh, rings: Ring[], sides: number, p: Paint = SAND, phase = 0) {
  m.paint(p)
  const P = (i: number, j: number): V3 => {
    const [x, y, z, w, d, n = 0, f = 0] = rings[i],
      a = ((j % sides) / sides) * Math.PI * 2,
      k = 1 + f * Math.sin(a * n + phase + z * 1.3)
    return [x + Math.cos(a) * w * k, y + Math.sin(a) * d * k, z]
  }
  m.sheet(rings.length, sides + 1, (i, j) => {
    const a = P(Math.max(0, i - 1), j),
      b = P(Math.min(rings.length - 1, i + 1), j),
      c = P(i, (j - 1 + sides) % sides),
      d = P(i, (j + 1) % sides),
      n = unit(cross([d[0] - c[0], d[1] - c[1], d[2] - c[2]], [b[0] - a[0], b[1] - a[1], b[2] - a[2]])),
      q = P(i, j)
    return { p: q, n, u: j * 0.05, v: q[2] }
  })
}
/** Arm or leg: a tube that swells and tapers and ends in a hand or foot. */
function limb(m: Mesh, path: V3[], r: number[], sides: number, p: Paint = SAND) {
  tube(m, path, i => r[i], sides, p, true)
  if (sides > 5) lump(m, path[path.length - 1], r[r.length - 1] * 1.4, p, 1, path.length + sides, 6)
}
function wing(m: Mesh, at: V3, s: number, h: number, back: number) {
  // three rows of feathers fanning out from the shoulder
  for (let k = 0; k < 7; k++) {
    const a = -0.35 + k * 0.3,
      l = h * (1 - Math.abs(k - 3) * 0.09),
      tip: V3 = [at[0] + s * Math.cos(a) * l, at[1] + back * (0.5 + k * 0.05), at[2] + Math.sin(a) * l - h * 0.25],
      mid: V3 = [(at[0] + tip[0]) / 2, (at[1] + tip[1]) / 2, (at[2] + tip[2]) / 2 + 0.03]
    tube(m, [at, mid, tip], i => [0.035, 0.05, 0.018][i], 5, k % 2 ? SAND : SHADE, true)
  }
}
/** Head with a face that stands out of a shell of wavy hair. `at` is the chin, `h` runs from there to the crown. */
function head(m: Mesh, at: V3, h: number, waves: number, turn = 0, curls = false) {
  const [x, y, z] = at,
    [c, s] = [Math.cos(turn), Math.sin(turn)],
    P = (dx: number, dy: number, t: number): V3 => [x + (dx * c - dy * s) * h, y + (dx * s + dy * c) * h, z + t * h],
    r = (dy: number, t: number, w: number, d: number, n = 0, f = 0): Ring => [...P(0, dy, t), w * h, d * h, n, f]
  body(
    m,
    [
      r(-0.06, 0, 0.1, 0.13),
      r(-0.06, 0.06, 0.19, 0.24),
      r(-0.05, 0.2, 0.27, 0.32),
      r(-0.04, 0.36, 0.3, 0.33),
      r(-0.03, 0.5, 0.31, 0.32),
      r(-0.04, 0.62, 0.31, 0.36),
      r(-0.02, 0.8, 0.27, 0.32),
      r(0, 0.93, 0.12, 0.14),
    ],
    14,
  )
  // brows, eyes in their hollows, cheeks, nose and mouth
  tube(m, [P(0, -0.37, 0.58), P(0, -0.46, 0.36), P(0, -0.36, 0.31)], i => [0.03, 0.05, 0.03][i] * h, 5, SAND, true)
  for (const q of [-1, 1]) {
    tube(m, [P(q * 0.04, -0.375, 0.59), P(q * 0.14, -0.365, 0.62), P(q * 0.24, -0.29, 0.57)], 0.028 * h, 4, SAND)
    lump(m, P(q * 0.125, -0.315, 0.5), 0.05 * h, SAND, 0.7, 3, 6)
  }
  tube(m, [P(-0.09, -0.32, 0.19), P(0, -0.365, 0.2), P(0.09, -0.32, 0.19)], 0.018 * h, 4, SHADE)
  if (curls) {
    // short curls, thicker at the back
    for (const [t, w, n, open] of [
      [0.98, 0.1, 4, 0],
      [0.86, 0.27, 8, 0],
      [0.66, 0.35, 10, 0.9],
      [0.44, 0.34, 9, 1.35],
      [0.24, 0.27, 7, 1.8],
    ] as const)
      for (let i = 0; i < n; i++) {
        const a = ((i + ((t * 7) % 1)) / n) * Math.PI * 2 - Math.PI
        if (Math.abs(a) < open) continue
        lump(m, P(Math.sin(a) * w, -Math.cos(a) * w, t), 0.12 * h, (i + n) % 3 ? SAND : SHADE, 0.95, i + n, 5)
      }
    return
  }
  // hair combed back from the forehead, in waves to the collar
  body(
    m,
    [
      r(0.13, 0.02, 0.24, 0.17, waves, 0.12),
      r(0.12, 0.16, 0.34, 0.25, waves, 0.11),
      r(0.12, 0.36, 0.36, 0.28, waves, 0.1),
      r(0.1, 0.58, 0.36, 0.31, waves, 0.09),
      r(0.05, 0.8, 0.33, 0.35, waves, 0.08),
      r(0, 0.95, 0.22, 0.26, waves, 0.06),
      r(0, 1.03, 0.05, 0.06),
    ],
    waves * 4,
    SHADE,
    0.7,
  )
  for (const q of [-1, 1])
    for (const [w, t] of [
      [0.33, 0.1],
      [0.37, 0.28],
      [0.36, 0.46],
    ])
      lump(m, P(q * w, 0.03, t), 0.1 * h, SHADE, 1.3, Math.round(w * 90 + q), 5)
}
function putto(m: Mesh, sides: number, seated: boolean) {
  // about a metre tall when it stands; origin between the feet, or on the seat
  const z = seated ? 0 : 0.42
  body(
    m,
    [
      [0, 0, z, 0.1, 0.09],
      [0, 0, z + 0.06, 0.15, 0.13],
      [0, -0.01, z + 0.16, 0.145, 0.13],
      [0, 0, z + 0.28, 0.13, 0.11],
      [0, 0.01, z + 0.38, 0.125, 0.1],
      [0, 0.01, z + 0.44, 0.06, 0.06],
      [0, 0, z + 0.48, 0.05, 0.05],
    ],
    sides,
  )
  head(m, [0, -0.015, z + 0.46], 0.27, 11, seated ? 0.35 : -0.5, true)
  // loincloth
  body(
    m,
    [
      [0, 0, z - 0.06, 0.15, 0.14, 7, 0.1],
      [0, 0, z + 0.02, 0.175, 0.155, 7, 0.08],
      [0, 0, z + 0.1, 0.155, 0.14, 7, 0.04],
    ],
    Math.max(8, sides),
    SHADE,
  )
}

export default landmark({
  title: 'Nepomuk monument, Aegidiitor',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Münster,_St.-Nepomuk-Statue_am_Aasee_--_2016_--_2383.jpg (Dietmar Rabich, CC BY-SA 4.0)',
    'https://commons.wikimedia.org/wiki/File:Aegidiitor_Nepomuk-Denkmal_A_IMG_1349a.jpg (RoxFuchs, CC BY-SA 4.0): figures',
    'https://commons.wikimedia.org/wiki/File:Aegidiitor_Nepomuk-Denkmal_C_IMG_1354a.jpg (RoxFuchs, CC BY-SA 4.0): cartouche and cornice',
  ],
  at: [108.92, 124.06],
  bearing: 127,
  build({ fine }) {
    const p = new Part(),
      m = p.m,
      s = fine ? 18 : 7
    // ---- pedestal: a die with bevelled corner pilasters that flares at the foot
    const plan = (e: number): V2[] => [
        [-0.52 - e, -0.36 - e],
        [0.52 + e, -0.36 - e],
        [0.62 + e, -0.26 - e],
        [0.62 + e, 0.26 + e],
        [0.52 + e, 0.36 + e],
        [-0.52 - e, 0.36 + e],
        [-0.62 - e, 0.26 + e],
        [-0.62 - e, -0.26 - e],
      ],
      prof: V2[] = fine
        ? [
            [0.17, -0.35],
            [0.17, 0.05],
            [0.13, 0.14],
            [0.075, 0.28],
            [0.035, 0.46],
            [0.012, 0.7],
            [0, 0.9],
            [0, 1.42],
          ]
        : [
            [0.17, -0.35],
            [0.05, 0.35],
            [0, 1.42],
          ]
    sweep(m, plan(0), prof, 0, SAND, true)
    sweep(
      m,
      plan(0),
      [
        [0, 1.4],
        [0.03, 1.42],
        [0.05, 1.46],
        [0.1, 1.48],
        [0.16, 1.5],
        [0.17, 1.56],
        [0.13, 1.59],
        [0.02, 1.65],
        [-0.2, 1.72],
      ],
      0,
      SAND,
      true,
    )
    m.face(
      plan(-0.2).map(q => [q[0], q[1], 1.72] as V3),
      SAND,
    )
    if (fine)
      for (const [y, n] of [
        [-0.36, -1],
        [0.36, 1],
      ] as const) {
        const f = new Face([0, y, 0], [0, n, 0])
        // framed panel, the curved cornice over it and the cartouche
        band(m, new Face(f.at(0, 0.42), f.n), 0.74, 0.82, 0, 0.035, 0.02, SHADE)
        const bow: V2[] = Array.from({ length: 9 }, (_, i) => [-0.36 + i * 0.09, 1.42 + 0.13 * Math.sin((Math.PI * i) / 8)])
        mould(
          m,
          f,
          bow,
          [
            [0, -0.04],
            [0.1, -0.03],
            [0.17, 0.02],
            [0.18, 0.08],
            [0.1, 0.11],
            [0, 0.12],
          ],
          SAND,
        )
        const c = f.at(0, 0, 0)
        body(
          m,
          [
            [c[0], c[1], 1.1, 0.02, 0.03],
            [c[0], c[1], 1.15, 0.085, 0.05],
            [c[0], c[1], 1.24, 0.125, 0.06],
            [c[0], c[1], 1.34, 0.13, 0.055],
            [c[0], c[1], 1.42, 0.1, 0.045],
          ],
          14,
          SHADE,
        )
        for (const k of [-1, 0, 1]) lump(m, f.at(k * 0.07, 1.45, 0.05), 0.045, SAND, 1.1, k + 3, 6)
        tube(
          m,
          [
            f.at(-0.36, 1.27, 0.02),
            f.at(-0.2, 1.24, 0.03),
            f.at(-0.12, 1.14, 0.03),
            f.at(0, 1.1, 0.03),
            f.at(0.12, 1.14, 0.03),
            f.at(0.2, 1.24, 0.03),
            f.at(0.36, 1.27, 0.02),
          ],
          0.022,
          5,
          SAND,
        )
      }
    // ---- the young yews of the bed, slim as in the photo; the smallest tree of the kit is twice as wide
    for (const [i, [x, y]] of YEWS.entries()) {
      const h = 0.82 + ((i * 7) % 5) * 0.07,
        w = 0.14 + ((i * 3) % 4) * 0.012
      lump(m, [x, y, h * 0.42], w, YEW, (h * 0.46) / w, i + 40, fine ? 8 : 5)
      if (fine)
        for (let k = 0; k < 5; k++) {
          const a = k * 1.26 + i
          tube(
            m,
            [
              [x + Math.cos(a) * w * 0.4, y + Math.sin(a) * w * 0.4, h * 0.3],
              [x + Math.cos(a) * w * 0.85, y + Math.sin(a) * w * 0.85, h * (0.62 + 0.06 * k)],
              [x + Math.cos(a) * w * 0.7, y + Math.sin(a) * w * 0.7, h * (0.84 + 0.07 * k)],
            ],
            j => [0.05, 0.045, 0.008][j],
            4,
            YEW,
            true,
          )
        }
    }
    // ---- rock under the feet
    lump(m, [0.05, 0.02, 1.7], 0.3, SHADE, 0.42, 8, 9)
    lump(m, [0.56, -0.04, 1.75], 0.27, SAND, 0.62, 9, 9)
    lump(m, [-0.3, 0.02, 1.7], 0.22, SAND, 0.5, 12, 9)

    // ---- the saint: cassock in deep folds, lace rochet to the knee, short cape
    const z = 1.74,
      TURN = 0.5,
      [bx, by] = [Math.sin(TURN), -Math.cos(TURN)]
    body(
      m,
      [
        [0.1, 0, z, 0.29, 0.22, 8, 0.2],
        [0.09, 0, z + 0.2, 0.26, 0.2, 8, 0.2],
        [0.06, 0, z + 0.5, 0.235, 0.19, 9, 0.12],
        [0.03, 0, z + 0.8, 0.22, 0.18, 9, 0.05],
      ],
      s * 2,
    )
    body(
      m,
      [
        [0.05, 0, z + 0.6, 0.345, 0.27, 11, 0.15],
        [0.05, 0, z + 0.63, 0.34, 0.265, 11, 0.15],
        [0.02, 0, z + 0.85, 0.3, 0.235, 11, 0.12],
        [-0.02, 0, z + 1.1, 0.245, 0.19, 11, 0.08],
        [0, 0, z + 1.3, 0.22, 0.17, 13, 0.01],
        [0, 0, z + 1.5, 0.22, 0.16],
      ],
      s * 2,
      SAND,
      1,
    )
    body(
      m,
      [
        [-0.01, 0, z + 1.1, 0.36, 0.24, 7, 0.1],
        [-0.01, 0, z + 1.13, 0.355, 0.235, 7, 0.1],
        [0, 0, z + 1.36, 0.3, 0.2, 7, 0.03],
        [0, 0, z + 1.52, 0.24, 0.155],
        [0, 0, z + 1.62, 0.12, 0.11],
        [0, -0.01, z + 1.68, 0.075, 0.08],
        [0, -0.01, z + 1.76, 0.07, 0.075],
      ],
      s,
      SAND,
      2,
    )
    // the free leg steps forward under the cassock; tips of the shoes
    limb(
      m,
      [
        [0.13, -0.06, z + 0.7],
        [0.18, -0.17, z + 0.42],
        [0.17, -0.17, z + 0.16],
        [0.17, -0.2, z + 0.02],
      ],
      [0.1, 0.095, 0.085, 0.055],
      fine ? 10 : 5,
    )
    if (fine)
      for (const [x, y] of [
        [0.18, -0.27],
        [-0.03, -0.24],
      ])
        lump(m, [x, y, z + 0.03], 0.06, SHADE, 0.6, 5, 7)
    // head turned a little to the crucifix, beard, long hair
    if (!fine) lump(m, [0.01, -0.03, z + 1.86], 0.13, SAND, 1.25, 21, 6)
    if (fine) {
      head(m, [0.012, -0.03, z + 1.7], 0.3, 9, TURN)
      // short beard
      body(
        m,
        [
          [0.012 + 0.115 * bx, -0.03 + 0.115 * by, z + 1.61, 0.018, 0.018],
          [0.012 + 0.11 * bx, -0.03 + 0.11 * by, z + 1.66, 0.05, 0.045, 5, 0.14],
          [0.012 + 0.08 * bx, -0.03 + 0.08 * by, z + 1.72, 0.074, 0.068, 5, 0.12],
          [0.012 + 0.055 * bx, -0.03 + 0.055 * by, z + 1.77, 0.076, 0.07, 5, 0.06],
        ],
        10,
        SHADE,
      )
      for (const q of [-1, 1])
        m.face(
          q > 0
            ? [
                [0.02, -0.155, z + 1.52],
                [0.1, -0.15, z + 1.52],
                [0.08, -0.12, z + 1.63],
                [0.02, -0.12, z + 1.63],
              ]
            : [
                [-0.08, -0.15, z + 1.52],
                [0, -0.155, z + 1.52],
                [0, -0.12, z + 1.63],
                [-0.06, -0.12, z + 1.63],
              ],
          SHADE,
        )
    }
    // his right arm (left in the picture) raised in speech, the left holds the crucifix
    const S = fine ? 9 : 5
    limb(
      m,
      [
        [-0.2, 0, z + 1.48],
        [-0.34, -0.05, z + 1.27],
        [-0.4, -0.12, z + 1.34],
        [-0.41, -0.17, z + 1.55],
      ],
      [0.1, 0.1, 0.075, 0.036],
      S,
    )
    lump(m, [-0.41, -0.18, z + 1.6], 0.042, SAND, 1.2, 3, 7)
    if (fine)
      for (const [dx, dz] of [
        [-0.02, 0.11],
        [0.015, 0.12],
      ] as const)
        tube(
          m,
          [
            [-0.4 + dx * 0.5, -0.19, z + 1.64],
            [-0.4 + dx, -0.2, z + 1.62 + dz],
          ],
          0.012,
          5,
          SAND,
          true,
        )
    limb(
      m,
      [
        [0.2, 0, z + 1.48],
        [0.35, -0.08, z + 1.2],
        [0.2, -0.23, z + 1.13],
        [0.06, -0.27, z + 1.13],
      ],
      [0.1, 0.105, 0.065, 0.036],
      S,
    )
    lump(m, [0.03, -0.28, z + 1.14], 0.048, SAND, 1, 6, 7)
    // sleeve that hangs from the forearm
    limb(
      m,
      [
        [0.34, -0.1, z + 1.18],
        [0.36, -0.12, z + 0.98],
        [0.34, -0.1, z + 0.82],
      ],
      [0.1, 0.09, 0.03],
      S,
      SHADE,
    )
    limb(
      m,
      [
        [-0.36, -0.04, z + 1.26],
        [-0.38, -0.02, z + 1.08],
        [-0.35, 0, z + 0.96],
      ],
      [0.11, 0.08, 0.03],
      S,
      SHADE,
    )
    // crucifix, leaning to his left shoulder, and the band that the putto pulls
    const c0: V3 = [0.02, -0.3, z + 1.05],
      c1: V3 = [0.48, -0.2, z + 1.66]
    tube(m, [c0, c1], 0.026, 4, SAND, true)
    tube(
      m,
      [
        [0.24, -0.27, z + 1.56],
        [0.46, -0.21, z + 1.38],
      ],
      0.024,
      4,
      SAND,
      true,
    )
    limb(
      m,
      [
        [0.2, -0.29, z + 1.24],
        [0.32, -0.27, z + 1.42],
        [0.38, -0.25, z + 1.5],
      ],
      [0.018, 0.034, 0.024],
      6,
    )
    // palm frond that the putto holds, bent over at the top
    const stem: V3[] = [
        [0.36, -0.22, z + 0.8],
        [0.4, -0.24, z + 1.05],
        [0.48, -0.23, z + 1.3],
        [0.55, -0.21, z + 1.5],
        [0.54, -0.2, z + 1.66],
        [0.47, -0.2, z + 1.72],
      ],
      WIDE = [0.012, 0.045, 0.07, 0.07, 0.05, 0.008]
    tube(m, stem, i => 0.016 - i * 0.002, fine ? 5 : 3, SAND, true)
    for (let i = 0; i + 1 < stem.length; i++)
      for (const q of [-1, 1]) {
        const [o, t] = [stem[i], stem[i + 1]],
          l = Math.hypot(t[0] - o[0], t[2] - o[2]),
          nx = (t[2] - o[2]) / l,
          nz = -(t[0] - o[0]) / l,
          out = (p: V3, w: number): V3 => [p[0] + nx * w * q, p[1] + 0.02, p[2] + nz * w * q],
          leaf = [o, t, out(t, WIDE[i + 1]), out(o, WIDE[i])]
        m.face(leaf, i % 2 ? SAND : SHADE)
        m.face([...leaf].reverse(), SHADE)
      }

    // ---- seated putto with a basket, lower left; standing winged one, right
    const a = new Part()
    putto(a.m, fine ? 12 : 6, true)
    limb(
      a.m,
      [
        [-0.08, -0.05, 0.02],
        [-0.16, -0.27, 0.02],
        [-0.18, -0.3, -0.26],
        [-0.17, -0.36, -0.34],
      ],
      [0.1, 0.08, 0.055, 0.035],
      S,
    )
    limb(
      a.m,
      [
        [0.09, -0.05, 0.02],
        [0.16, -0.26, 0],
        [0.1, -0.3, -0.2],
        [0.1, -0.36, -0.24],
      ],
      [0.1, 0.08, 0.055, 0.035],
      S,
    )
    limb(
      a.m,
      [
        [-0.13, 0, 0.36],
        [-0.24, -0.08, 0.26],
        [-0.13, -0.16, 0.42],
      ],
      [0.055, 0.05, 0.035],
      S,
    )
    limb(
      a.m,
      [
        [0.13, 0, 0.36],
        [0.24, -0.08, 0.22],
        [0.28, -0.18, 0.1],
      ],
      [0.055, 0.05, 0.035],
      S,
    )
    if (fine) wing(a.m, [0.1, 0.1, 0.32], 1, 0.26, 0.12)
    p.put(a, [-0.44, -0.16, 1.88], -0.2)
    if (fine)
      body(
        m,
        [
          [-0.1, -0.33, 1.72, 0.1, 0.065],
          [-0.1, -0.33, 1.86, 0.125, 0.08],
          [-0.1, -0.33, 1.865, 0.105, 0.065],
          [-0.1, -0.33, 1.83, 0.09, 0.05],
        ],
        10,
        SHADE,
      )
    const b = new Part()
    putto(b.m, fine ? 12 : 6, false)
    limb(
      b.m,
      [
        [-0.07, 0, 0.44],
        [-0.1, -0.05, 0.24],
        [-0.09, 0.01, 0.06],
        [-0.1, -0.07, 0.02],
      ],
      [0.095, 0.07, 0.045, 0.03],
      S,
    )
    limb(
      b.m,
      [
        [0.07, 0, 0.44],
        [0.12, 0, 0.24],
        [0.15, 0.06, 0.07],
        [0.17, -0.01, 0.02],
      ],
      [0.095, 0.07, 0.045, 0.03],
      S,
    )
    limb(
      b.m,
      [
        [-0.12, 0, 0.78],
        [-0.25, -0.08, 0.72],
        [-0.38, -0.12, 0.74],
      ],
      [0.055, 0.045, 0.032],
      S,
    )
    limb(
      b.m,
      [
        [0.12, 0, 0.78],
        [0.05, -0.14, 0.7],
        [-0.16, -0.17, 0.7],
      ],
      [0.055, 0.045, 0.032],
      S,
    )
    if (fine) wing(b.m, [0.1, 0.1, 0.76], 1, 0.28, 0.1)
    p.put(b, [0.62, -0.06, 1.88], -0.75)
    // ---- collision
    sweep(
      p.hit,
      plan(0.08),
      [
        [0, -0.3],
        [0, 3.5],
      ],
      0,
      { mat: 'plain' },
      true,
    )
    return p
  },
})
