// Cast and carved ornament of about 1900, put together from bars, lobed leaves, fans, roses and slabs that lie on a front. What lies deep is
// darker, for soot stays where no rain washes: on a front to the north light alone would not show the form. The motifs are those of
// Frauenstraße 24.
//
// MEASURED: sizes and places of all pieces from the free photo by RoxFuchs, against the window axes. ASSUMED: how far they stand out.
import { Part } from '../../../../../kit/landmark.ts'
import { cross, dot, unit, type Mesh, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { Face } from '../../../../../kit/shapes.ts'

type Tone = { mat: 'plaster'; tint: string }
/** What the pieces lie on: right, up and out of it to a place in space. */
type Ground = (u: number, v: number, d: number) => V3
type Piece = (m: Mesh, at: Ground, p: Tone) => void
/** A point of a piece: right, up, out, and how bright it is. */
type Dot = readonly [u: number, v: number, d: number, k: number]
/** Along a path: where, and half its width. */
type Bar = readonly (readonly [u: number, v: number, r: number])[]

const WHITE: Tone = { mat: 'plaster', tint: '#e9e4d9' },
  AGED: Tone = { mat: 'plaster', tint: '#ebe3d2' },
  /** Brightness at the foot of a piece, halfway up and on its top. */
  [LOW, MID, TOP] = [0.56, 1, 1.24]

/** A net of points as a smooth surface. It turns its face away from the ground by itself, so a piece may be mirrored. */
function net(m: Mesh, at: Ground, p: Tone, rows: readonly (readonly Dot[])[]) {
  const P = rows.map(r => r.map(([u, v, d]) => at(u, v, d))),
    [R, C] = [rows.length, rows[0].length],
    sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    N = P.map((r, i) =>
      r.map((_, j) => {
        const n = cross(sub(P[Math.min(R - 1, i + 1)][j], P[Math.max(0, i - 1)][j]), sub(r[Math.min(C - 1, j + 1)], r[Math.max(0, j - 1)]))
        return Math.hypot(...n) > 1e-12 ? unit(n) : ([0, 0, 0] as V3)
      }),
    )
  let side = 0
  rows.forEach((r, i) =>
    r.forEach(([u, v, d], j) => {
      side += dot(N[i][j], sub(at(u, v, d + 0.01), P[i][j]))
    }),
  )
  const s = side < 0 ? -1 : 1,
    first = m.verts
  rows.forEach((r, i) =>
    r.forEach(([u, v, d, k], j) => {
      const out = unit(sub(at(u, v, d + 0.01), P[i][j])),
        n = N[i][j]
      m.paint({ ...p, k })
      m.vert(...P[i][j], ...(n[0] || n[1] || n[2] ? ([n[0] * s, n[1] * s, n[2] * s] as V3) : out), u, v)
    }),
  )
  for (let i = 0; i + 1 < R; i++)
    for (let j = 0; j + 1 < C; j++) {
      const [a, b, c, d] = [first + i * C + j, first + (i + 1) * C + j, first + (i + 1) * C + j + 1, first + i * C + j + 1]
      for (const [x, y, z] of [
        [a, b, c],
        [a, c, d],
      ]) {
        // at the inside of a tight curl a triangle folds over: each one is turned the way its corners look
        const q = (k: number): V3 => [m.pos[k * 3], m.pos[k * 3 + 1], m.pos[k * 3 + 2]],
          g = cross(sub(q(y), q(x)), sub(q(z), q(x))),
          n = [x, y, z].reduce((e, k) => e + g[0] * m.nor[k * 4] + g[1] * m.nor[k * 4 + 1] + g[2] * m.nor[k * 4 + 2], 0)
        if (n >= 0) m.tri(x, y, z)
        else m.tri(x, z, y)
      }
    }
}

const all =
    (...l: readonly Piece[]): Piece =>
    (m, at, p) =>
      l.forEach(q => q(m, at, p)),
  /** On both sides of the middle. */
  both =
    (...l: readonly Piece[]): Piece =>
    (m, at, p) =>
      l.forEach(q => (q(m, at, p), q(m, (u, v, d) => at(-u, v, d), p))),
  /** A round bar, `k` times as high as half its width. `beads`: so many swellings on each metre. */
  bar =
    (path: Bar, k = 1, beads = 0): Piece =>
    (m, at, p) => {
      const list: [number, number, number][] = []
      let run = 0
      for (let i = 0; i + 1 < path.length; i++) {
        const [a, b] = [path[i], path[i + 1]],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          n = beads ? Math.max(1, Math.round(l * beads * 3)) : 1
        for (let j = 0; j < n; j++) {
          const t = j / n,
            w = beads ? 0.62 + 0.42 * Math.abs(Math.sin((run + l * t) * beads * Math.PI)) : 1
          list.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (a[2] + (b[2] - a[2]) * t) * w])
        }
        run += l
      }
      list.push([...path[path.length - 1]])
      list[0][2] *= 0.35
      list[list.length - 1][2] *= 0.35
      net(
        m,
        at,
        p,
        list.map(([u, v, w], i) => {
          const [a, b] = [list[Math.max(0, i - 1)], list[Math.min(list.length - 1, i + 1)]],
            l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
            [x, y] = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]
          return [1, 0.72, 0, -0.72, -1].map((c, j): Dot => [
            u + x * w * c,
            v + y * w * c,
            j % 4 ? w * k * (j === 2 ? 1 : 0.74) : -0.004,
            [LOW, MID, TOP][j % 4 ? (j === 2 ? 2 : 1) : 0],
          ])
        }),
      )
    },
  /** Points of a spiral: radius, angle and half the width change evenly from the first to the second value. */
  curl = (u0: number, v0: number, r: V2, a: V2, w: V2, n = 11): Bar =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n,
        [q, f] = [r[0] + (r[1] - r[0]) * t, a[0] + (a[1] - a[0]) * t]
      return [u0 + Math.cos(f) * q, v0 + Math.sin(f) * q, w[0] + (w[1] - w[0]) * t] as const
    }),
  /** A garland that hangs from one point to another, thickest in its middle. */
  swag = (u0: number, v0: number, u1: number, v1: number, sag: number, r: number): Bar =>
    Array.from({ length: 9 }, (_, i) => {
      const t = i / 8
      return [u0 + (u1 - u0) * t, v0 + (v1 - v0) * t - sag * 4 * t * (1 - t), r * (0.65 + 0.5 * Math.sin(t * Math.PI))] as const
    }),
  /** An acanthus leaf from its foot in the direction `a`: a groove along its middle, teeth at the rim, the tip bent out. */
  leaf =
    (u0: number, v0: number, a: number, l: number, w: number, h: number, lobes = 4): Piece =>
    (m, at, p) => {
      const [c, s] = [Math.cos(a), Math.sin(a)],
        n = lobes * 2 + 1,
        put = (x: number, y: number, d: number, k: number): Dot => [u0 + (c * x - s * y) * 1, v0 + s * x + c * y, d, k]
      net(
        m,
        at,
        p,
        Array.from({ length: n + 1 }, (_, i) => {
          const x = i / n,
            tooth = i % 2 ? 1 : 0.66,
            r = i === n ? 0.004 : w * Math.sin(Math.PI * Math.min(0.97, 0.1 + x * 0.87) ** 0.72) ** 0.6 * tooth,
            e = h * (0.45 + 0.6 * x) * (i === n ? 0.7 : 1),
            fore = i % 2 ? l * 0.055 : 0
          return [
            put(x * l + fore, r, -0.004, LOW + (i % 2 ? 0.2 : 0)),
            put(x * l + fore * 0.4, r * 0.55, e * (i % 2 ? 1 : 0.72), i % 2 ? TOP : MID * 0.9),
            put(x * l, 0, e * 0.5, LOW + 0.12),
            put(x * l + fore * 0.4, -r * 0.55, e * (i % 2 ? 1 : 0.72), i % 2 ? TOP : MID * 0.9),
            put(x * l + fore, -r, -0.004, LOW + (i % 2 ? 0.2 : 0)),
          ]
        }),
      )
    },
  /** Ribs that open like a fan, scalloped at the rim. `wide`: how much broader than high. */
  fan =
    (u0: number, v0: number, r: number, from: number, to: number, ribs: number, h: number, wide = 1): Piece =>
    (m, at, p) =>
      net(
        m,
        at,
        p,
        Array.from({ length: ribs * 2 + 1 }, (_, i) => {
          const a = from + ((to - from) * i) / (ribs * 2),
            high = i % 2 === 1,
            on = (q: number, d: number, k: number): Dot => [u0 + Math.cos(a) * r * q * wide, v0 + Math.sin(a) * r * q, d, k]
          return [
            on(0.1, h * 0.4, LOW),
            on(0.55, h * (high ? 0.85 : 0.3), high ? MID : LOW),
            on(high ? 0.97 : 0.88, h * (high ? 1 : 0.35), high ? TOP : LOW + 0.1),
            on(high ? 1.01 : 0.89, -0.004, LOW),
          ]
        }),
      ),
  boss =
    (u0: number, v0: number, a: number, b: number, h: number, n = 9): Piece =>
    (m, at, p) =>
      net(
        m,
        at,
        p,
        [
          [1, -0.004, LOW],
          [0.82, h * 0.57, MID],
          [0.45, h * 0.89, TOP],
          [0.01, h, TOP],
        ].map(([q, d, k]) =>
          Array.from({ length: n + 1 }, (_, i): Dot => [
            u0 + Math.cos((i / n) * 6.2832) * a * q,
            v0 + Math.sin((i / n) * 6.2832) * b * q,
            d,
            k,
          ]),
        ),
      ),
  /** Five petals around a dark eye. */
  rose =
    (u0: number, v0: number, r: number, h = r): Piece =>
    (m, at, p) =>
      net(
        m,
        at,
        p,
        [
          [1, -0.004, LOW],
          [0.86, h * 0.7, MID],
          [0.5, h, TOP],
          [0.2, h * 0.55, LOW],
        ].map(([q, d, k], j) =>
          Array.from({ length: 11 }, (_, i): Dot => {
            const a = (i / 10) * 6.2832 + j * 0.3,
              e = q * (i % 2 ? 0.8 : 1)
            return [u0 + Math.cos(a) * r * e, v0 + Math.sin(a) * r * e, d * (i % 2 ? 0.8 : 1), k]
          }),
        ),
      ),
  /** A flat piece of any outline (anticlockwise), its edge chamfered. */
  slab =
    (ring: readonly V2[], h: number, edge = 0.012, k = 1): Piece =>
    (m, at, p) => {
      const n = ring.length,
        top = ring.map(([u, v], i): V2 => {
          const [a, b] = [ring[(i + n - 1) % n], ring[(i + 1) % n]],
            [x, y] = [-(b[1] - a[1]), b[0] - a[0]],
            l = Math.hypot(x, y) || 1
          return [u + (x / l) * edge, v + (y / l) * edge]
        })
      m.face(
        top.map(q => at(q[0], q[1], h)),
        { ...p, k },
      )
      ring.forEach((q, i) => {
        const j = (i + 1) % n
        m.face([at(q[0], q[1], -0.004), at(ring[j][0], ring[j][1], -0.004), at(top[j][0], top[j][1], h), at(top[i][0], top[i][1], h)], {
          ...p,
          k: k * 0.8,
        })
      })
    },
  oblong = (u0: number, v0: number, u1: number, v1: number): V2[] => [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ],
  flat = new Face([0, 0, 0], [0, -1, 0]),
  piece = (q: Piece, p = WHITE) => {
    const out = new Part()
    q(out.m, (u, v, d) => flat.at(u, v, d), p)
    return out
  }

/** At both ends of the name boards: a block, a garland, two bands that roll in below it, leaves and a drop. Hangs from [0, 0]. */
export const bracket = () =>
  piece(
    all(
      slab(
        Array.from({ length: 12 }, (_, i): V2 => [Math.cos((i / 12) * 6.2832) * 0.2, -0.17 + Math.sin((i / 12) * 6.2832) * 0.14]),
        0.022,
        0.02,
        0.72,
      ),
      slab(
        [
          [-0.07, -0.12],
          [0.07, -0.12],
          [0.1, 0],
          [-0.1, 0],
        ],
        0.1,
        0.014,
      ),
      boss(0, -0.06, 0.05, 0.05, 0.14),
      bar(swag(-0.2, -0.05, 0.2, -0.05, 0.12, 0.023), 1.9, 17),
      both(
        bar(
          [
            [0.215, 0, 0.028],
            [0.243, -0.09, 0.03],
            [0.22, -0.2, 0.03],
            [0.15, -0.292, 0.028],
            ...curl(0.078, -0.232, [0.092, 0.03], [-0.65, 3.7], [0.025, 0.013], 9),
          ],
          1.7,
        ),
        leaf(0.2, -0.16, -0.95, 0.19, 0.055, 0.06, 2),
        leaf(0.13, -0.25, -1.35, 0.15, 0.045, 0.055, 2),
        leaf(0.09, -0.015, 0.1, 0.18, 0.042, 0.06, 2),
      ),
      boss(0, -0.375, 0.027, 0.055, 0.055, 7),
    ),
    AGED,
  )

/** Under the windows of the bay: a cloud of plaster with two arches cut out of its lower edge. Hangs from [0, 0]. */
export const cloud = (w: number) => {
  const a = w / 2,
    c = a * 0.44,
    r = a * 0.27,
    arch = (s: number): V2[] =>
      Array.from({ length: 5 }, (_, i): V2 => [s * c - Math.cos((i / 4) * Math.PI) * r, -0.32 + Math.sin((i / 4) * Math.PI) * 0.12])
  return piece(
    all(
      slab(
        [[-a, 0], [-a, -0.2], [-a + 0.02, -0.32], ...arch(-1), [0, -0.345], ...arch(1), [a - 0.02, -0.32], [a, -0.2], [a, 0]],
        0.05,
        0.014,
        1.08,
      ),
      bar(
        [
          [-a + 0.02, -0.03, 0.024],
          [0, -0.022, 0.026],
          [a - 0.02, -0.03, 0.024],
        ],
        3.1,
      ),
      both(
        bar(
          [
            [a - 0.02, -0.03, 0.026],
            [a - 0.005, -0.13, 0.022],
            [a - 0.03, -0.23, 0.024],
            ...curl(a - 0.075, -0.25, [0.055, 0.02], [0, 4.2], [0.022, 0.012], 7),
          ],
          3.2,
        ),
        bar(
          [...arch(1)].map(([u, v]) => [u, v + 0.012, 0.014] as const),
          4.6,
        ),
        leaf(0.03, -0.085, -0.3, a * 0.72, 0.05, 0.095, 3),
      ),
      ...(
        [
          [0, -0.075, 0.038],
          [-0.036, -0.115, 0.03],
          [0.036, -0.115, 0.03],
          [0, -0.155, 0.028],
        ] as const
      ).map(([u, v, q]) => boss(u, v, q, q, 0.105, 7)),
      leaf(0, -0.15, -1.5708, 0.18, 0.05, 0.09, 2),
    ),
  )
}

/** Under the windows above: a plain shield below a roll, bells of leaves on either side of it. Hangs from [0, 0]. */
export const shield = (w: number) => {
  const a = Math.min(0.46, w * 0.47),
    b = Math.min(0.2, w * 0.2)
  return piece(
    all(
      slab(oblong(-a, -0.115, a, 0), 0.05, 0.008, 1.05),
      both(...[0.03, 0.075, 0.12].map(u => slab(oblong(a - u - 0.013, -0.15, a - u + 0.013, -0.115), 0.042, 0.004))),
      bar(
        [
          [-b - 0.04, -0.115, 0.036],
          [b + 0.04, -0.115, 0.036],
        ],
        2.4,
        14,
      ),
      both(bar(curl(b + 0.06, -0.125, [0.04, 0.012], [1.57, 6.6], [0.017, 0.013], 8), 5)),
      slab(
        [
          [-b, -0.14],
          [-b, -0.4],
          [-b * 0.86, -0.46],
          [-b * 0.45, -0.49],
          [0, -0.515],
          [b * 0.45, -0.49],
          [b * 0.86, -0.46],
          [b, -0.4],
          [b, -0.14],
        ],
        0.055,
        0.014,
        1.1,
      ),
      both(...[0, 1, 2, 3].map(i => boss(b + 0.055, -0.21 - i * 0.075, 0.038 - i * 0.004, 0.05, 0.08 - i * 0.008, 7))),
    ),
  )
}

/** A woman before a shell, roses in her hands and falling beside her long pleated dress. Stands on [0, 0]. */
export const herm = () => {
  const pleats: Piece = (m, at, p) =>
    net(
      m,
      at,
      p,
      [0.02, 0.2, 0.42, 0.6].map(v => {
        const half = 0.112 + 0.06 * (1 - v / 0.6)
        return Array.from({ length: 15 }, (_, i): Dot => {
          const c = i / 7 - 1,
            rim = i === 0 || i === 14,
            ridge = i % 2 === 1
          return [c * half, v, rim ? -0.004 : (ridge ? 0.105 : 0.06) * (1 - 0.35 * c * c), rim ? LOW : ridge ? TOP : LOW + 0.12]
        })
      }),
    )
  return piece(
    all(
      fan(0, 1.09, 0.25, -0.5, 3.64, 15, 0.05),
      pleats,
      slab(oblong(-0.14, -0.01, 0.16, 0.03), 0.11, 0.01),
      bar(
        [
          [0, 0.93, 0.105],
          [0, 0.88, 0.14],
          [0, 0.78, 0.125],
          [0, 0.67, 0.1],
          [0, 0.55, 0.12],
        ],
        0.75,
      ),
      both(
        boss(0.052, 0.8, 0.05, 0.055, 0.128),
        bar(
          [
            [0.09, 0.93, 0.05],
            [0.15, 0.89, 0.052],
            [0.175, 0.78, 0.042],
            [0.165, 0.67, 0.036],
            [0.06, 0.585, 0.03],
          ],
          2,
        ),
      ),
      bar(
        [
          [0, 1.02, 0.04],
          [0, 0.9, 0.05],
        ],
        1.9,
      ),
      boss(0, 1.155, 0.1, 0.075, 0.1),
      both(boss(0.092, 1.125, 0.052, 0.058, 0.11)),
      boss(0, 1.075, 0.062, 0.088, 0.145),
      bar(
        [
          [0, 1.1, 0.01],
          [0, 1.055, 0.018],
        ],
        8.6,
      ),
      ...(
        [
          [0, 0.6, 0.048, 0.15],
          [-0.062, 0.555, 0.042, 0.14],
          [0.062, 0.56, 0.042, 0.14],
          [-0.015, 0.51, 0.04, 0.14],
          [-0.085, 0.45, 0.038, 0.12],
          [-0.1, 0.34, 0.036, 0.1],
          [-0.105, 0.24, 0.034, 0.08],
          [-0.15, 0.11, 0.045, 0.07],
          [-0.185, 0.03, 0.045, 0.07],
          [-0.11, 0.03, 0.042, 0.11],
        ] as const
      ).map(([u, v, r, h]) => rose(u, v, r, h)),
    ),
  )
}

/** Below her: two bands that open around a shell, with roses where they meet. Hangs from [0, 0]. */
export const pendant = () =>
  piece(
    all(
      fan(0, -0.33, 0.2, 0.2, 2.94, 6, 0.05),
      both(
        bar(
          [
            [0.012, -0.11, 0.018],
            [0.05, -0.045, 0.028],
            [0.105, -0.045, 0.032],
            [0.145, -0.12, 0.033],
            [0.15, -0.23, 0.031],
            [0.122, -0.34, 0.029],
            [0.06, -0.42, 0.027],
          ],
          1.9,
        ),
        boss(0.135, -0.42, 0.036, 0.036, 0.055, 7),
      ),
      boss(0, -0.13, 0.055, 0.045, 0.06, 7),
      ...(
        [
          [0, -0.44, 0.052],
          [-0.066, -0.49, 0.043],
          [0.066, -0.49, 0.043],
          [0, -0.54, 0.045],
          [0.012, -0.65, 0.038],
          [0.036, -0.71, 0.03],
          [-0.022, -0.715, 0.03],
        ] as const
      ).map(([u, v, r]) => rose(u, v, r, 0.07)),
    ),
  )

/** A brazier with flames: base, a stand of thin bars, garlands on two rings, a beaded rim. Stands on [0, 0]. */
export const brazier = () =>
  piece(
    all(
      slab(oblong(-0.17, 0, 0.17, 0.15), 0.06),
      slab(oblong(-0.05, 0.02, 0.05, 0.17), 0.09),
      both(
        slab(oblong(0.075, 0.035, 0.1, 0.12), 0.08, 0.005),
        bar(curl(0.18, 0.165, [0.042, 0.014], [-1.57, 3.6], [0.018, 0.013], 7), 3.6),
        bar(
          [
            [0.135, 0.15, 0.019],
            [0.105, 0.28, 0.018],
            [0.125, 0.45, 0.019],
          ],
          3.6,
        ),
        rose(0.1, 0.545, 0.03, 0.09),
        bar(
          [
            [0.19, 0.52, 0.024],
            [0.195, 0.38, 0.03],
          ],
          2.4,
        ),
      ),
      bar(
        [
          [0, 0.15, 0.016],
          [0, 0.44, 0.016],
        ],
        3.6,
      ),
      bar(
        [
          [-0.12, 0.2, 0.013],
          [0.12, 0.2, 0.013],
        ],
        3.8,
      ),
      bar(
        [
          [-0.11, 0.35, 0.013],
          [0.11, 0.35, 0.013],
        ],
        3.8,
      ),
      slab(
        [
          [-0.13, 0.43],
          [0.13, 0.43],
          [0.165, 0.61],
          [-0.165, 0.61],
        ],
        0.05,
        0.02,
      ),
      bar(swag(-0.18, 0.53, 0, 0.53, 0.15, 0.03), 2.6, 12),
      bar(swag(0, 0.53, 0.18, 0.53, 0.15, 0.03), 2.6, 12),
      bar(
        [
          [0, 0.51, 0.024],
          [0, 0.39, 0.027],
        ],
        2.9,
      ),
      bar(
        [
          [-0.18, 0.605, 0.024],
          [0.18, 0.605, 0.024],
        ],
        3.8,
        19,
      ),
      ...(
        [
          [-0.14, 1.78, 0.2, 0.05],
          [0.14, 1.36, 0.23, 0.05],
          [-0.08, 1.64, 0.3, 0.055],
          [0.075, 1.46, 0.31, 0.055],
          [0, 1.6, 0.4, 0.06],
        ] as const
      ).map(([u, a, l, w]) => leaf(u, 0.61, a, l, w, 0.09, 3)),
    ),
  )

/** Head of the thin pillars between the windows of the pub: a roll, a leaf below it. Hangs from [0, 0]. */
export const capital = () =>
  piece(
    all(
      bar(
        [
          [-0.09, -0.055, 0.05],
          [0.09, -0.055, 0.05],
        ],
        1.9,
        17,
      ),
      leaf(0, -0.1, -1.5708, 0.19, 0.085, 0.085, 3),
    ),
  )

/** What seems to carry the bay: a body that swells from the name board up to its floor, wings of long leaves on it, garlands and a mask.
 *  In the coordinates of the front; `depth` says how far the bay stands out at x. */
export function corbel(m: Mesh, f: Face, x0: number, half: number, z0: number, z1: number, depth: (x: number) => number) {
  const low = (u: number) => (z1 - z0) * 0.93 * Math.min(1, Math.abs(u) / half) ** 1.55,
    body = (u: number, v: number) => 0.135 + depth(x0 + u) * Math.max(0, Math.min(1, (v - low(u)) / (z1 - z0 - low(u)))) ** 0.62,
    on: Ground = (u, v, d) => f.at(x0 + u, z0 + v, body(u, v) + d),
    COLS = 26
  net(
    m,
    on,
    AGED,
    Array.from({ length: COLS + 1 }, (_, i) => {
      const u = half * 0.995 * (i / (COLS / 2) - 1)
      return [0, 0.04, 0.14, 0.32, 0.6, 1].map((t): Dot => [u, low(u) + (z1 - z0 - low(u)) * t, 0, 0.62])
    }),
  )
  all(
    fan(0, -0.02, 0.6, 0.25, 2.89, 13, 0.05, 1.75),
    both(
      leaf(0.55, 0.27, 0.26, 1.5, 0.15, 0.085, 6),
      leaf(0.3, 0.09, 0.42, 1.25, 0.12, 0.085, 5),
      leaf(0.1, 0.03, 0.78, 0.72, 0.13, 0.1, 4),
      leaf(0.12, 0.0, 0.36, 0.42, 0.09, 0.1, 3),
      bar(curl(0.2, 0.13, [0.13, 0.04], [2.4, -3], [0.036, 0.02]), 2),
      bar(swag(0.14, 0.62, 1.08, 0.67, 0.22, 0.045), 2, 10),
      bar(curl(1.08, 0.56, [0.12, 0.03], [1.2, 6], [0.03, 0.018]), 2.2),
    ),
    leaf(0, 0.0, 1.5708, 0.44, 0.11, 0.11, 3),
    slab(
      [
        [-0.13, 0.46],
        [0.13, 0.46],
        [0.17, 0.72],
        [-0.17, 0.72],
      ],
      0.1,
      0.03,
    ),
    boss(0, 0.585, 0.085, 0.105, 0.17),
    fan(0, 0.6, 0.13, 0.35, 2.79, 5, 0.14),
  )(m, on, AGED)
}
