// What stands in the streets and has no counterpart in the kit: the double lanterns along
// Pferdegasse, the Fürstenberg monument, the court of the Geomuseum and the stone posts and
// board in front of St. Petri. Places come from the solved photos and the aerial picture.
import { lump } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, sweep, tube } from '../../../../../kit/shapes.ts'

import { bridge } from './bridge.ts'
import { courtFloor, floorAt } from './courtfloor.ts'
import { courtWall } from './courtwall.ts'
import { dormers } from './dormers.ts'
import { gables } from './gables.ts'
import { wingFronts } from './wingfronts.ts'

const steel: Paint = { mat: 'paint', tint: '#6d7376' },
  patina: Paint = { mat: 'copper', tint: '#3d6358' },
  granite: Paint = { mat: 'concrete', tint: '#a2a394' },
  sand: Paint = { mat: 'ashlar', tint: '#a8946f' },
  black: Paint = { mat: 'paint', tint: '#25282c' },
  white: Paint = { mat: 'paint', tint: '#e4e4df' }
const Z = 55

/** Slim post with two upright glass cylinders under silver caps. */
function lantern(fine: boolean): Part {
  const part = new Part(),
    m = part.m,
    n = fine ? 12 : 5
  lathe(
    m,
    [0, 0, -0.3],
    [
      [0.085, 0],
      [0.085, 1.3],
      [0.055, 1.36],
      [0.05, 4.15],
    ],
    n,
    steel,
  )
  tube(
    m,
    [
      [-0.36, 0, 3.85],
      [0.36, 0, 3.85],
    ],
    0.03,
    6,
    steel,
    true,
  )
  for (const s of [-1, 1]) {
    lathe(
      m,
      [s * 0.36, 0, 3.78],
      [
        [0, 0],
        [0.12, 0.01],
        [0.13, 0.1],
        [0.13, 0.14],
      ],
      n,
      steel,
    )
    lathe(
      m,
      [s * 0.36, 0, 3.92],
      [
        [0.12, 0],
        [0.135, 0.62],
      ],
      n,
      { mat: 'glow', tint: '#c9c6ba', k: 0.6 },
    )
    lathe(
      m,
      [s * 0.36, 0, 4.54],
      [
        [0.16, 0],
        [0.165, 0.1],
        [0.12, 0.17],
        [0, 0.19],
      ],
      n,
      steel,
    )
    if (fine)
      for (let i = 0; i < 4; i++)
        tube(
          m,
          [
            [s * 0.36 + 0.137 * Math.cos(i * 1.571), 0.137 * Math.sin(i * 1.571), 3.9],
            [s * 0.36 + 0.15 * Math.cos(i * 1.571), 0.15 * Math.sin(i * 1.571), 4.55],
          ],
          0.009,
          4,
          steel,
        )
  }
  box(part.hit, [0, 0, 0], 0.18, 0.18, 4)
  return part
}

/** Franz von Fürstenberg, bronze of 1875, in a long coat with his hat under the left arm. Faces −y. */
function minister(fine: boolean): Part {
  const part = new Part(),
    m = part.m,
    S = fine ? 20 : 7,
    b = 0.72
  box(m, [0, 0, -0.4], 1.12, 1.02, 0.98, 0, granite)
  box(m, [0, 0, 0.58], 0.86, 0.8, 0.12, 0, patina)
  // legs in stockings, the right one set forward
  for (const [x, y] of [
    [-0.12, -0.17],
    [0.13, 0.08],
  ] as const) {
    tube(
      m,
      [
        [x, y, b],
        [x, y + 0.01, b + 0.13],
        [x, y + 0.035, b + 0.34],
        [x * 0.95, y * 0.8 - 0.01, b + 0.54],
        [x * 0.85, y * 0.35, b + 0.95],
      ],
      i => [0.058, 0.05, 0.076, 0.07, 0.11][i],
      fine ? 10 : 5,
      patina,
    )
    tube(
      m,
      [
        [x, y + 0.07, b + 0.045],
        [x * 1.12, y - 0.1, b + 0.045],
        [x * 1.18, y - 0.2, b + 0.03],
      ],
      i => [0.052, 0.054, 0.03][i],
      fine ? 8 : 4,
      patina,
      true,
    )
  }
  // Coat: open in front below the waist, folds towards the hem.
  const ring = (t: number): [number, number, number] => {
    const k: [number, number, number, number][] = [
      [0, 0.29, 0.25, 0.05],
      [0.28, 0.25, 0.21, 0.03],
      [0.5, 0.2, 0.155, 0],
      [0.72, 0.245, 0.165, -0.01],
      [0.88, 0.235, 0.14, 0],
      [0.96, 0.12, 0.1, 0],
      [1, 0.07, 0.075, 0],
    ]
    const i = Math.max(
        1,
        k.findIndex(q => q[0] >= t),
      ),
      [p, q] = [k[i - 1], k[i]],
      f = (t - p[0]) / (q[0] - p[0])
    return [p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f, p[3] + (q[3] - p[3]) * f]
  }
  const coat = (t: number, a: number): V3 => {
    const [rx, ry, dy] = ring(t),
      skirt = Math.max(0, 1 - t / 0.5),
      fold = 1 + 0.09 * skirt * Math.sin(a * 7 + 1) + 0.03 * Math.sin(a * 5 + t * 9)
    return [Math.sin(a) * rx * fold, -Math.cos(a) * ry * fold + dy, b + 0.52 + t * 1.12]
  }
  const rows = fine ? 15 : 5
  m.paint(patina)
  m.sheet(rows, S + 1, (i, j) => {
    const t = i / (rows - 1),
      gap = t < 0.42 ? 0.5 * (1 - t / 0.42) : 0,
      a = gap + ((Math.PI * 2 - 2 * gap) * j) / S,
      e = 0.02,
      q = coat(t, a),
      u = coat(t, a + e),
      v = coat(Math.min(1, t + e), a),
      o = coat(Math.max(0, t - e), a),
      A = [u[0] - q[0], u[1] - q[1], u[2] - q[2]],
      B = [v[0] - o[0], v[1] - o[1], v[2] - o[2]],
      n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]],
      l = Math.hypot(...n) || 1
    return { p: q, n: [n[0] / l, n[1] / l, n[2] / l] as V3, u: a * 0.25, v: t }
  })
  // arms: the right hand open at the hip, the left holding the hat. They start inside the coat.
  for (const s of [-1, 1]) {
    const hand: V3 = s < 0 ? [-0.27, -0.27, b + 0.95] : [0.2, -0.2, b + 1]
    tube(
      m,
      [
        [s * 0.1, 0, b + 1.53],
        [s * 0.205, 0.01, b + 1.475],
        [s * 0.275, 0.025, b + 1.36],
        [s * 0.31, 0.04, b + 1.19],
        [s * 0.29, -0.09, b + 1.05],
        hand,
      ],
      i => [0.05, 0.088, 0.088, 0.074, 0.066, 0.05][i],
      fine ? 12 : 5,
      patina,
      true,
    )
    lump(m, hand, 0.05, patina, 1.1, 3, fine ? 9 : 5)
    if (fine)
      for (let i = 0; i < 4; i++)
        tube(
          m,
          [
            hand,
            [hand[0] + (i - 1.5) * 0.018, hand[1] - 0.05, hand[2] - 0.07],
            [hand[0] + (i - 1.5) * 0.022, hand[1] - 0.055, hand[2] - 0.11],
          ],
          0.011,
          5,
          patina,
          true,
        )
  }
  lathe(
    m,
    [0.31, -0.02, b + 0.86],
    [
      [0.19, 0],
      [0.19, 0.03],
      [0.1, 0.05],
      [0.09, 0.14],
      [0, 0.15],
    ],
    fine ? 12 : 5,
    patina,
  )
  // head, wig and collar
  lathe(
    m,
    [0, -0.02, b + 1.6],
    [
      [0.062, 0],
      [0.065, 0.07],
      [0.09, 0.12],
      [0.105, 0.2],
      [0.1, 0.28],
      [0.065, 0.345],
      [0, 0.365],
    ],
    fine ? 14 : 6,
    patina,
  )
  if (fine) {
    // brows, eyes, mouth and chin
    for (const s of [-1, 1]) {
      tube(
        m,
        [
          [s * 0.018, -0.118, b + 1.862],
          [s * 0.05, -0.112, b + 1.868],
          [s * 0.072, -0.085, b + 1.858],
        ],
        0.011,
        5,
        patina,
        true,
      )
      lump(m, [s * 0.036, -0.108, b + 1.838], 0.013, patina, 0.8, 2, 6)
    }
    tube(
      m,
      [
        [-0.03, -0.108, b + 1.742],
        [0, -0.118, b + 1.745],
        [0.03, -0.108, b + 1.742],
      ],
      0.009,
      5,
      patina,
      true,
    )
    lump(m, [0, -0.095, b + 1.705], 0.032, patina, 0.8, 4, 8)
    lathe(
      m,
      [0, 0.035, b + 1.67],
      [
        [0.06, 0],
        [0.12, 0.04],
        [0.125, 0.18],
        [0.1, 0.28],
        [0, 0.32],
      ],
      14,
      patina,
    )
    tube(
      m,
      [
        [0, -0.115, b + 1.84],
        [0, -0.148, b + 1.79],
        [0, -0.118, b + 1.775],
      ],
      0.016,
      5,
      patina,
    )
    for (const s of [-1, 1])
      for (const z of [1.7, 1.75, 1.8])
        tube(
          m,
          [
            [s * 0.105, -0.03, b + z],
            [s * 0.115, 0.05, b + z],
          ],
          0.03,
          6,
          patina,
          true,
        )
    for (let i = 0; i < 6; i++)
      lathe(
        m,
        [0.03, -0.168 + (i < 2 ? 0.012 : 0), b + 1.08 + i * 0.075],
        [
          [0.014, 0],
          [0.014, 0.02],
          [0, 0.022],
        ],
        6,
        patina,
      )
  }
  box(part.hit, [0, 0, 0], 1.12, 1.02, 2.5)
  return part
}

function table(fine: boolean): Part {
  const part = new Part(),
    m = part.m
  lathe(
    m,
    [0, 0, 0.72],
    [
      [0.36, 0],
      [0.36, 0.025],
      [0, 0.026],
    ],
    fine ? 18 : 7,
    white,
  )
  lathe(
    m,
    [0, 0, 0.2],
    [
      [0.025, 0],
      [0.025, 0.52],
    ],
    6,
    white,
  )
  if (fine)
    for (let i = 0; i < 4; i++)
      tube(
        m,
        [
          [0, 0, 0.32],
          [0.33 * Math.cos(i * 1.571), 0.33 * Math.sin(i * 1.571), 0.01],
        ],
        0.014,
        5,
        white,
      )
  box(part.hit, [0, 0, 0], 0.6, 0.6, 0.74)
  return part
}

function chair(tint: string, fine: boolean): Part {
  const part = new Part(),
    m = part.m,
    shell: Paint = { mat: 'paint', tint }
  box(m, [0, 0, 0.44], 0.42, 0.42, 0.03, 0, shell, true)
  tube(
    m,
    [
      [0, 0.2, 0.47],
      [0, 0.235, 0.6],
      [0, 0.27, 0.84],
    ],
    i => [0.02, 0.02, 0.02][i],
    4,
    shell,
  )
  m.face(
    [
      [-0.2, 0.215, 0.56],
      [0.2, 0.215, 0.56],
      [0.18, 0.28, 0.86],
      [-0.18, 0.28, 0.86],
    ],
    shell,
  )
  m.face(
    [
      [0.2, 0.235, 0.56],
      [-0.2, 0.235, 0.56],
      [-0.18, 0.3, 0.86],
      [0.18, 0.3, 0.86],
    ],
    shell,
  )
  if (fine)
    for (const x of [-1, 1])
      for (const y of [-1, 1])
        tube(
          m,
          [
            [x * 0.15, y * 0.14, 0.44],
            [x * 0.21, y * 0.21, 0],
          ],
          0.012,
          5,
          white,
        )
  return part
}

export default landmark({
  title: 'Street furniture around Johannisstraße and Pferdegasse',
  sources: [
    'DOP NRW',
    'https://commons.wikimedia.org/wiki/File:Muenster_Fuerstenberghaus_08.jpg',
    'https://commons.wikimedia.org/wiki/File:Blick_auf_das_Geomuseum_Münster.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_St.-Petri-Kirche_--_2014_--_6904.jpg',
  ],
  at: [0, 0],
  bearing: 180,
  z: Z,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      turn = (bearing: number) => Math.PI - (bearing * Math.PI) / 180
    const lamp = lantern(fine)
    for (const [x, y, z] of [
      [171.19, 99.2, 57.58],
      [175.33, 104.02, 57.71],
      [181.98, 122.65, 58.07],
      [187.27, 142.27, 58.4],
      [194.05, 165.35, 58.7],
      [199.12, 186.29, 59.01],
      [207.19, 207.29, 59.25],
      [213.24, 226.18, 59.32],
    ])
      out.put(lamp, [x, y, z - Z], turn(16))
    out.put(minister(fine), [186.3, 179.7, 59.38 - Z], turn(72))

    // Court of the Geomuseum: boulder in a ring of pebbles, tables, benches, notice pillar.
    const at = (x: number, y: number) => floorAt(x, y) - Z,
      court = at(166, 150.95)
    // The erratic boulder lies in gravel inside a rusty steel ring.
    lathe(
      m,
      [166, 150.95, court - 0.1],
      [
        [1.75, 0],
        [1.75, 0.2],
        [1.72, 0.2],
        [1.72, 0.1],
      ],
      fine ? 32 : 9,
      { mat: 'metal', tint: '#5d4033' },
    )
    lathe(
      m,
      [166, 150.95, court],
      [
        [1.73, 0.04],
        [0, 0.07],
      ],
      fine ? 32 : 9,
      { mat: 'gravel', tint: '#b5a89a' },
    )
    const R = fine ? 34 : 8,
      H = fine ? 17 : 5
    m.paint({ mat: 'compacted', tint: '#6f5a4d' })
    /** A block with worn edges: steep, bulging sides and a back that slopes to one end; dents from a few slow waves. */
    const boulder = (t: number, a: number): V3 => {
      const c = Math.cos(t),
        s = Math.sin(t),
        [cx, cy, cz] = [c * Math.cos(a), c * Math.sin(a), s],
        k = (cx ** 4 + cy ** 4 + cz ** 4) ** -0.25,
        w = 1 + 0.05 * Math.sin(cx * 5 + cz * 4 + 1) + 0.045 * Math.sin(cy * 6 - cz * 5 + 2) + 0.022 * Math.sin(cx * 11 + cy * 9 + cz * 13)
      return [166 + cx * k * w * 0.72, 151.02 + cy * k * w * 1.08 + cz * 0.1, court + 0.46 + cz * k * w * (0.68 - 0.1 * cy * k)]
    }
    m.sheet(H, R + 1, (i, j) => {
      const t = -0.95 + (i / (H - 1)) * (Math.PI / 2 + 0.95 - 0.001),
        a = ((j % R) / R) * Math.PI * 2,
        p = boulder(t, a),
        e = 0.03,
        u = boulder(Math.min(t + e, 1.5698), a),
        l = boulder(t - e, a),
        q = boulder(t, a + e),
        o = boulder(t, a - e),
        A = [q[0] - o[0], q[1] - o[1], q[2] - o[2]],
        B = [u[0] - l[0], u[1] - l[1], u[2] - l[2]],
        n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]],
        g = Math.hypot(...n)
      return { p, n: g < 1e-7 || i === H - 1 ? ([0, 0, 1] as V3) : ([n[0] / g, n[1] / g, n[2] / g] as V3), u: (j / R) * 6, v: t * 1.1 }
    })
    box(out.hit, [166, 150.95, court], 1.6, 2.4, 1)
    const tb = table(fine),
      chairs = ['#c78a2c', '#a9c6d8', '#c9c1b8'].map(c => chair(c, fine))
    for (const [k, [x, y]] of [
      [162.5, 149.4],
      [163, 152.9],
      [169.1, 148.7],
      [169.9, 152.1],
      [172.5, 148.1],
      [172.5, 150.9],
    ].entries()) {
      out.put(tb, [x, y, at(x, y)], 0)
      const n = [2, 2, 3, 3, 4, 2][k]
      for (let i = 0; i < n; i++) {
        const a = k * 1.3 + (i * 6.283) / n + 0.3 * Math.sin(k * 7 + i * 3)
        const [cx, cy] = [x + 0.72 * Math.cos(a), y + 0.72 * Math.sin(a)]
        out.put(chairs[(k + i * 2) % 3], [cx, cy, at(cx, cy)], a - Math.PI / 2 + Math.PI + 0.2 * Math.sin(i * 5 + k))
      }
    }
    for (const [x, y, z] of [
      [171.1, 156.4, at(171.1, 156.4) - 0.05],
      [169.75, 143.75, at(169.75, 143.75) - 0.05],
    ]) {
      box(m, [x, y, z - 0.2], 3.4, 0.55, 0.6, -0.08, { mat: 'concrete', tint: '#c9c0b0' })
      box(m, [x - 0.4, y, z + 0.4], 2.3, 0.5, 0.05, -0.08, { mat: 'wood', tint: '#6b3f30' })
      box(out.hit, [x, y, z - 0.2], 3.4, 0.55, 0.65, -0.08)
    }
    box(m, [178.15, 154.05, at(178.15, 154.05) - 0.35], 0.42, 0.42, 1.95, 0, black)
    box(out.hit, [178.15, 154.05, at(178.15, 154.05) - 0.35], 0.42, 0.42, 1.95)
    lathe(
      m,
      [185.55, 148.95, at(185.55, 148.95) - 0.1],
      [
        [0.055, 0],
        [0.055, 1.05],
        [0, 1.06],
      ],
      8,
      black,
    )

    out.put(courtWall(fine, Z), [0, 0, 0])
    out.put(gables(fine, Z), [0, 0, 0])
    out.put(bridge(fine, Z), [0, 0, 0])
    // The stop by the poster drums is only a flat steel post with its round sign, the shelter stands across the road.
    box(m, [153.05, 79.7, 56 - Z], 0.36, 0.09, 3.2, 0.33, steel)
    box(m, [153.05, 79.7, 57.3 - Z], 0.3, 0.1, 0.7, 0.33, white)
    lathe(
      m,
      [153.05, 79.7, 59.2 - Z],
      [
        [0.24, 0],
        [0.24, 0.4],
        [0, 0.41],
      ],
      fine ? 16 : 6,
      { mat: 'paint', tint: '#d8c21f' },
    )
    box(out.hit, [153.05, 79.7, 56 - Z], 0.36, 0.36, 3)
    // The lecture building Johannisstraße 1 carries a leaning band of brown sheet metal with standing seams, a stone frame between its windows below.
    {
      const ring: V2[] = [
          [89.06, 105.51],
          [101.19, 109.37],
          [91.17, 141.16],
          [90.34, 143.77],
          [78.12, 139.88],
        ],
        cream: Paint = { mat: 'concrete', tint: '#d9d1be' },
        bronze: Paint = { mat: 'metal', tint: '#5a463d' }
      sweep(
        m,
        ring,
        [
          [0, 65.1 - Z],
          [0.42, 65.14 - Z],
          [0.42, 65.3 - Z],
          [0.1, 67.3 - Z],
          [-0.35, 67.34 - Z],
        ],
        0,
        bronze,
        true,
      )
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          f = new Face([a[0], a[1], -Z], [(b[1] - a[1]) / l, (a[0] - b[0]) / l, 0]),
          n = Math.max(1, Math.round(l / 2.75))
        for (let k = 0; k <= n; k++) {
          const u = Math.min(l - 0.2, Math.max(0.2, (k * l) / n))
          f.block(m, u - 0.2, 55, u + 0.2, 65.14, -0.05, 0.07, cream)
        }
        for (const [z0, z1] of [
          [54.6, 55.95],
          [58.42, 58.76],
          [61.67, 62.01],
          [64.92, 65.14],
        ])
          f.block(m, 0, z0, l, z1, -0.05, 0.05, cream)
      })
      if (fine)
        ring.forEach((a, i) => {
          const b = ring[(i + 1) % ring.length],
            l = Math.hypot(b[0] - a[0], b[1] - a[1]),
            f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, (a[0] - b[0]) / l, 0]),
            n = Math.round(l / 0.6)
          for (let k = 0; k <= n; k++) tube(m, [f.at((k * l) / n, 65.3 - Z, 0.43), f.at((k * l) / n, 67.3 - Z, 0.11)], 0.018, 4, bronze)
        })
    }
    out.put(courtFloor(Z), [0, 0, 0])

    // In front of St. Petri: weathered sandstone posts along the path and the parish board.
    const post = new Part()
    lathe(
      post.m,
      [0, 0, -0.3],
      [
        [0.17, 0],
        [0.16, 0.95],
        [0.13, 1.08],
        [0, 1.13],
      ],
      fine ? 10 : 5,
      sand,
    )
    box(post.hit, [0, 0, 0], 0.32, 0.32, 0.8)
    for (const [x, y] of [
      [59.4, 201.8],
      [57.8, 202.6],
      [56.8, 202.9],
      [55.2, 203.5],
      [53.6, 204],
    ])
      out.put(post, [x, y, 55.2 - Z], 0)
    const board = new Part()
    for (const x of [-0.62, 0.62])
      tube(
        board.m,
        [
          [x, 0, -0.2],
          [x, 0, 2.05],
        ],
        0.035,
        7,
        black,
        true,
      )
    box(board.m, [0, 0, 0.95], 1.24, 0.09, 1, 0, black, true)
    if (fine)
      for (const [x, w, h, c] of [
        [-0.36, 0.38, 0.55, '#d9d6cc'],
        [0.08, 0.36, 0.5, '#e6e2d6'],
        [0.43, 0.24, 0.36, '#c6cfd2'],
      ] as const)
        box(board.m, [x, -0.05, 1.2 + (0.55 - h) / 2], w, 0.012, h, 0, { mat: 'paint', tint: c })
    box(board.hit, [0, 0, 0], 1.3, 0.12, 2)
    out.put(board, [60, 198.3, 55.18 - Z], turn(315))
    // Small things that belong to buildings the kit draws.
    out.put(dormers(fine), [0, 0, 56 - Z])
    out.put(wingFronts(fine, Z), [0, 0, 0])
    return out
  },
})
