// The court between the English department and the Geomuseum lies up to three metres below its neighbours. Two walls hold the
// ground back: one along the north side, one along the passage in the west, which comes down on steps. Both lines are read from
// the aerial picture and the height data (within a metre). Stone, railing, parapet and the number of steps are inferred.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { prism, tube } from '../../../../../kit/shapes.ts'

const sand: Paint = { mat: 'ashlar', tint: '#a8977b' },
  path: Paint = { mat: 'sett', tint: '#8a857b' },
  tread: Paint = { mat: 'concrete', tint: '#8f8b82' },
  black: Paint = { mat: 'metal', tint: '#1f2224' }

/** Block coordinates; `Z` is the height above sea level of its zero. */
export function courtWall(fine: boolean, Z: number): Part {
  const out = new Part(),
    m = out.m,
    low = 56 - Z
  // North: the foot is one straight line, the crest behind it carries the upper path.
  const A: V2 = [142.1, 131.93],
    B: V2 = [167.7, 125.6],
    edge = [
      [0, 142.4, 136.4, 58.98],
      [0.17, 146.4, 135.9, 59.4],
      [0.36, 151.4, 135.2, 59.68],
      [0.6, 157.5, 132.8, 59.74],
      [0.82, 163.4, 131.6, 59.74],
      [1, 168.4, 130, 59.7],
    ].map(([s, X, Y, z]) => ({ p: [A[0] + (B[0] - A[0]) * s, A[1] + (B[1] - A[1]) * s] as V2, q: [X, Y] as V2, h: z - Z + 0.03 }))
  for (let i = 0; i + 1 < edge.length; i++) {
    const { p, q, h } = edge[i],
      { p: r, q: s, h: k } = edge[i + 1]
    m.face(
      [
        [...p, low],
        [...r, low],
        [...r, k],
        [...p, h],
      ],
      sand,
    )
    for (const mesh of [m, out.hit]) {
      mesh.face(
        [
          [...p, h],
          [...r, k],
          [...s, k],
        ],
        path,
      )
      mesh.face(
        [
          [...p, h],
          [...s, k],
          [...q, h],
        ],
        path,
      )
    }
    prism(out.hit, [p, r, [r[0] + 0.06, r[1] + 0.25], [p[0] + 0.06, p[1] + 0.25]], low, h + 1)
    tube(
      m,
      [
        [p[0], p[1] + 0.1, h + 0.04],
        [r[0], r[1] + 0.1, k + 0.04],
      ],
      0.19,
      4,
      sand,
    )
    const n = Math.round(Math.hypot(r[0] - p[0], r[1] - p[1]) / (fine ? 0.14 : 2)),
      at = (t: number, up: number): V3 => [p[0] + (r[0] - p[0]) * t, p[1] + 0.12 + (r[1] - p[1]) * t, h + (k - h) * t + up]
    for (const up of [0.3, 1.05]) tube(m, [at(0, up), at(1, up)], 0.022, 5, black)
    for (let j = 0; j < n; j++) tube(m, [at(j / n, 0.1), at(j / n, 1.05)], 0.011, 4, black)
  }
  const last = edge[edge.length - 1]
  m.face(
    [
      [...last.p, low],
      [...last.q, low],
      [...last.q, last.h],
      [...last.p, last.h],
    ],
    sand,
  )

  // West: a wall with a parapet that comes down with the passage. Its shadow grows from 0.8 m in the north to 1.3 m in the south.
  const x = (y: number) => 142.6 - (134.6 - y) * 0.192,
    T = 0.32,
    tops: [number, number][] = [
      [134.6, 59.72],
      [129.2, 58.15],
      [119.5, 57.75],
    ]
  for (let i = 0; i + 1 < tops.length; i++) {
    const [y0, z0] = tops[i],
      [y1, z1] = tops[i + 1],
      a = z0 - Z,
      b = z1 - Z,
      w: V2 = [x(y0) - T / 2, y0],
      e: V2 = [x(y0) + T / 2, y0],
      v: V2 = [x(y1) - T / 2, y1],
      f: V2 = [x(y1) + T / 2, y1]
    m.face(
      [
        [...w, low],
        [...v, low],
        [...v, b],
        [...w, a],
      ],
      sand,
    )
    m.face(
      [
        [...f, low],
        [...e, low],
        [...e, a],
        [...f, b],
      ],
      sand,
    )
    m.face(
      [
        [...e, low],
        [...w, low],
        [...w, a],
        [...e, a],
      ],
      sand,
    )
    m.face(
      [
        [...v, low],
        [...f, low],
        [...f, b],
        [...v, b],
      ],
      sand,
    )
    // coping
    const c = 0.05,
      cap = (d: number): V3[] => [
        [w[0] - c, w[1], a + d],
        [v[0] - c, v[1], b + d],
        [f[0] + c, f[1], b + d],
        [e[0] + c, e[1], a + d],
      ],
      lo = cap(0),
      hi = cap(0.09)
    m.face(hi, tread)
    for (let j = 0; j < 4; j++) m.face([lo[j], lo[(j + 1) % 4], hi[(j + 1) % 4], hi[j]], tread)
    prism(out.hit, [w, v, f, e], low, Math.max(a, b))
  }
  // Steps between the wall and the house, over the slope that the height data shows between y 129 and 134.6.
  const N = 12,
    y0 = 134.7,
    y1 = 129,
    z0 = 58.76,
    z1 = 56.98
  for (let i = 0; i < N; i++) {
    const n = y0 - ((y0 - y1) * i) / N,
      s = y0 - ((y0 - y1) * (i + 1)) / N,
      z = z0 - ((z0 - z1) * i) / N - Z
    prism(
      m,
      [
        [137.9, s],
        [x(s) - T / 2, s],
        [x(n) - T / 2, n],
        [137.9, n],
      ],
      low,
      z,
      tread,
      tread,
    )
  }
  const ramp: V3[] = [
    [137.9, y1, z1 - Z],
    [x(y1), y1, z1 - Z],
    [x(y0), y0, z0 - Z],
    [137.9, y0, z0 - Z],
  ]
  out.hit.face(ramp)
  // level pieces at both ends hide the slope of the measured ground
  for (const mesh of [m, out.hit]) {
    mesh.face(
      [
        [137.9, y0, z0 - Z],
        [x(y0), y0, z0 - Z],
        [x(136.4), 136.4, 59 - Z],
        [138.3, 136.4, 58.86 - Z],
      ],
      path,
    )
    mesh.face(
      [
        [137.9, 126.8, 56.72 - Z],
        [x(126.8), 126.8, 56.72 - Z],
        [x(y1), y1, z1 - Z],
        [137.9, y1, z1 - Z],
      ],
      path,
    )
  }
  return out
}
