// The Dominikanerkirche on Salzstraße, built 1705 to 1725 by Lambert Friedrich Corfey for the Dominicans, rebuilt after the war until 1974.
// The university used it as its church until it was deconsecrated on 12 November 2017; since 2018 a pendulum hangs under the dome.
// Seen from the square: the front looks to −y, x runs from the old monastery (−) to Salzstraße (+), y back to the choir.
// Outline from the official survey, roof heights from the laser survey, everything else measured in straightened photos.
import { landmark, Part, type Context } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { holeOf, wall, type Opening } from '../../../../../kit/classical.ts'
import { box, Face, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'
import { buildDome, buildTower, TOWER } from './dominikanerkirche-dome.ts'
import { buildFront } from './dominikanerkirche-front.ts'
import { buildMonastery } from './dominikanerkirche-kloster.ts'
import {
  BAND,
  BRICK,
  DARK,
  GUTTER,
  leaded,
  OAK,
  plain,
  reveal,
  RUBBLE,
  skin,
  TILE,
  TRIM,
  TROUGH,
  voussoirs,
} from './dominikanerkirche-parts.ts'
import { corner, cornice, field, grime } from './dominikanerkirche-shade.ts'

/** Middle of the crossing on the y axis. */ const C = 18.05
/** Deep enough for the fall of the ground towards the choir. */ const LOW = -1.4
/** Walls: aisle, transept to the right and to the left, nave above the aisles. */ const X = {
  aisle: 9.5,
  right: 9.62,
  left: 9.95,
  nave: 5.35,
}
/** Section of the big roofs: [distance from the ridge, height], steep with a soft flare at the eaves. */
const PITCH: V2[] = [
  [0, 24.1],
  [4.3, 18.5],
  [5.15, 17.5],
  [5.95, 16.62],
]
const TOWERS: V2[] = [
  [6.4, 36.72],
  [-6.45, 36.95],
]
const BROWN: Paint = { mat: 'paint', tint: '#4a3b30' }

function body(out: Part, fine: boolean) {
  const m = out.m
  // ---- everything that repeats
  const aisle = leaded({ w: 2.02, h: 4.4, arch: 0.42, sashes: 3, bars: [4, 15] }, fine),
    high = leaded({ w: 2.05, h: 2.5, arch: 0.78, sashes: 3, bars: [4, 13], sill: false, seed: 5 }, fine),
    short = leaded({ w: 2.02, h: 2.6, arch: 0.42, sashes: 3, bars: [4, 13] }, fine),
    cross = leaded({ w: 2.05, h: 3.35, arch: 0.2, sashes: 3, bars: [4, 15], seed: 7 }, fine),
    slim = leaded({ w: 1.18, h: 4.35, arch: 0.4, sashes: 2, bars: [4, 15], seed: 2 }, fine),
    slim2 = leaded({ w: 1.18, h: 3.3, arch: 0.4, sashes: 2, bars: [4, 15], seed: 4 }, fine),
    choir = leaded({ w: 2.1, h: 6.6, arch: 1.0, sashes: 3, bars: [4, 15], seed: 6 }, fine)
  type W = { part: Part; ring: Opening['ring']; w: number; h: number }
  /** Brick wall from a to b (outside on the right) with windows at [distance from a, height]. `dark`: where another wall meets it and soot stays. */
  const brick = (a: V2, b: V2, z0: number, z1: number, list: [number, number, W][] = [], dark: number[] = []) => {
    if (!fine) {
      wall(
        out,
        a,
        b,
        z0,
        z1,
        plain(BRICK, false),
        list.map(([u, v, w]) => ({ u, v, part: w.part, ring: w.ring })),
        false,
      )
      return
    }
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, (a[0] - b[0]) / L, 0]),
      seed = a[0] * 1.7 + a[1]
    field(
      m,
      f,
      [0, z0, L, z1],
      BRICK,
      (u, v) =>
        grime(u + seed, v, 0.2) * corner(z1 - 0.7 - v, 0.42, 0.35) * dark.reduce((k, e) => k * corner(Math.abs(u - e), 0.3, 0.35), 1),
      { step: 0.9, u: dark, holes: list.map(([u, v, w]) => w.ring(f, u, v)) },
    )
    for (const [u, v, w] of list) out.on(f, w.part, u, v)
  }
  /** The same along the side s at x, from y0 to y1, with everything given by its y. */
  const side = (
    s: number,
    x: number,
    y0: number,
    y1: number,
    z0: number,
    z1: number,
    list: [number, number, W][] = [],
    dark: number[] = [],
  ) => {
    const u = (y: number) => (s > 0 ? y - y0 : y1 - y)
    brick(
      s > 0 ? [x, y0] : [-x, y1],
      s > 0 ? [x, y1] : [-x, y0],
      z0,
      z1,
      list.map(([y, z, w]) => [u(y), z, w]),
      dark.map(u),
    )
  }
  /** The walled-up window in the end of the transept: a deep arched niche in the brick. */
  const blind: W = (() => {
    const part = new Part(),
      f = new Face([0, 0, 0], [0, -1, 0]),
      ring = holeOf(2.02, 4.4, 0.42),
      q = ring(f, 0, 0)
    reveal(
      part.m,
      f,
      q.map(v => f.uv(v)),
      0,
      -0.32,
      { ...BRICK, k: 0.7 },
    )
    part.m.face(
      q.map(v => [v[0], 0.32, v[2]] as V3),
      BRICK,
      [],
      v => 0.5 + 0.35 * Math.min(1, (4.4 - v[2]) / 4.4),
    )
    part.m.face([f.at(-1.01, 0, 0), f.at(1.01, 0, 0), f.at(1.01, 0, -0.32), f.at(-1.01, 0, -0.32)], TRIM)
    voussoirs(part.m, f, 0, 2.02, 4.4, 0.42)
    return { part, ring, w: 2.02, h: 4.4 }
  })()
  const windows = [4.3, 9.85, 25.95, 31.65]

  for (const s of [-1, 1]) {
    const tx = s > 0 ? X.right : X.left
    // aisles, with the tall windows; the back windows on the yard side sit above a lower house
    side(
      s,
      X.aisle,
      1.3,
      12.55,
      LOW,
      10.8,
      [
        [windows[0], 3.35, aisle],
        [windows[1], 3.35, aisle],
      ],
      [12.55],
    )
    side(
      s,
      X.aisle,
      23.55,
      35.6,
      LOW,
      10.8,
      s > 0
        ? [
            [windows[2], 3.35, aisle],
            [windows[3], 3.35, aisle],
          ]
        : [
            [windows[2], 5.15, short],
            [windows[3], 5.15, short],
          ],
      [23.55],
    )
    brick(s > 0 ? [X.aisle, 35.6] : [-8.8, 35.6], s > 0 ? [8.8, 35.6] : [-X.aisle, 35.6], LOW, 10.8)
    // transept
    side(
      s,
      tx,
      12.55,
      23.55,
      LOW,
      16.4,
      fine && s > 0
        ? [
            [17.85, 11.7, cross],
            [17.85, 3.35, blind],
          ]
        : [[17.85, 11.7, cross]],
    )
    brick(s > 0 ? [X.nave, 12.55] : [-tx, 12.55], s > 0 ? [tx, 12.55] : [-X.nave, 12.55], LOW, 16.4, [], [s > 0 ? 0 : tx - X.nave])
    brick(s > 0 ? [tx, 23.55] : [-X.nave, 23.55], s > 0 ? [X.nave, 23.55] : [-tx, 23.55], LOW, 16.4, [], [s > 0 ? tx - X.nave : 0])
    // nave and choir above the aisle roofs
    side(
      s,
      X.nave,
      1.4,
      12.6,
      10.5,
      16.3,
      [
        [windows[0], 13.2, high],
        [windows[1], 13.2, high],
      ],
      [12.55],
    )
    side(
      s,
      X.nave,
      23.5,
      42,
      fine ? LOW : 6,
      16.3,
      [
        [windows[2], 13.2, high],
        [windows[3], 13.2, high],
      ],
      [23.55, 34.3, 39.1],
    )
  }
  // the choir ends in three sides; tall windows left and right of the high altar
  const end: V2[] = [
    [5.35, 42],
    [2.95, 45.88],
    [-3.75, 46.5],
    [-5.35, 42],
  ]
  end.slice(0, 3).forEach((a, i) => {
    const b = end[i + 1],
      L = Math.hypot(b[0] - a[0], b[1] - a[1])
    brick(a, b, LOW, 16.3, i === 1 ? [] : [[L / 2, 8.6, choir]], [0, L])
  })

  // ---- roofs
  const roof = (ring: V3[]) => skin(m, ring, TILE, [0, 0, 1])
  const P: V2[] = fine ? PITCH : [PITCH[0], PITCH[2], PITCH[3]]
  for (let k = 0; k + 1 < P.length; k++) {
    const [d0, z0] = P[k],
      [d1, z1] = P[k + 1],
      // the slopes end beside the copper troughs in the four inner corners
      [g0, g1] = [d0 + TROUGH.gap(d0), d1 + TROUGH.gap(d1)]
    for (const s of [-1, 1]) {
      // nave in front of the crossing, choir behind it
      roof([
        [s * d0, 1.45, z0],
        [s * d0, C - g0, z0],
        [s * d1, C - g1, z1],
        [s * d1, 1.45, z1],
      ])
      roof([
        [s * d0, C + g0, z0],
        [s * d0, 42, z0],
        [s * d1, 42, z1],
        [s * d1, C + g1, z1],
      ])
      // transept: both slopes and the hipped end
      const tx = (s > 0 ? X.right : X.left) + 0.58,
        r = tx - 4.66,
        e = (d: number) => s * (r + ((tx - r) * d) / 5.95)
      for (const q of [-1, 1])
        roof([
          [s * Math.min(g0, r), C + q * d0, z0],
          [e(d0), C + q * d0, z0],
          [e(d1), C + q * d1, z1],
          [s * g1, C + q * d1, z1],
        ])
      roof(
        d0
          ? [
              [e(d0), C - d0, z0],
              [e(d0), C + d0, z0],
              [e(d1), C + d1, z1],
              [e(d1), C - d1, z1],
            ]
          : [
              [e(0), C, z0],
              [e(d1), C + d1, z1],
              [e(d1), C - d1, z1],
            ],
      )
    }
    // the choir roof fans out over the three end walls
    const eaves: V2[] = [
        [5.95, 42],
        [3.3, 46.4],
        [-4.1, 47.05],
        [-5.95, 42],
      ],
      at = (q: V2, d: number, z: number): V3 => [(q[0] * d) / 5.95, 42 + ((q[1] - 42) * d) / 5.95, z]
    for (let i = 0; i < 3; i++) {
      const [a, b] = [eaves[i], eaves[i + 1]]
      roof(d0 ? [at(a, d0, z0), at(b, d0, z0), at(b, d1, z1), at(a, d1, z1)] : [[0, 42, z0], at(b, d1, z1), at(a, d1, z1)])
    }
  }
  for (const s of [-1, 1])
    // lean-to roofs over the aisles
    for (const [y0, y1] of [
      [1.2, 12.55],
      [23.55, 35.7],
    ])
      roof([
        [s * 5.3, y0, 13.12],
        [s * 5.3, y1, 13.12],
        [s * 9.96, y1, 10.78],
        [s * 9.96, y0, 10.78],
      ])

  // ---- towers below their string course
  TOWERS.forEach(([x, y], i) => {
    const s = i ? -1 : 1,
      a = TOWER.a,
      X0 = Math.abs(x)
    side(
      s,
      X0 + a,
      y - a,
      y + a,
      LOW,
      TOWER.string,
      s > 0
        ? [
            [y, 3.4, slim],
            [y, 11.4, slim2],
          ]
        : [[y, 11.4, slim2]],
    )
    brick(
      s > 0 ? [X.nave, y - a] : [-X0 - a, y - a],
      s > 0 ? [X0 + a, y - a] : [-X.nave, y - a],
      10,
      TOWER.string,
      [],
      [s > 0 ? 0 : X0 + a - X.nave],
    )
    brick(
      s > 0 ? [X0 + a, y + a] : [-X.nave, y + a],
      s > 0 ? [X.nave, y + a] : [-X0 - a, y + a],
      LOW,
      TOWER.string,
      [],
      [s > 0 ? X0 + a - X.nave : 0],
    )
  })

  // ---- stone bands and cornices along the sides
  const right: V2[] = [
      [X.aisle, 1.25],
      [X.aisle, 12.55],
      [X.right, 12.55],
      [X.right, 23.55],
      [X.aisle, 23.55],
      [X.aisle, 35.6],
      [8.8, 35.6],
    ],
    left: V2[] = [
      [-8.8, 35.6],
      [-X.aisle, 35.6],
      [-X.aisle, 23.55],
      [-X.left, 23.55],
      [-X.left, 12.55],
      [-X.aisle, 12.55],
      [-X.aisle, 1.25],
    ]
  const eavesOf = (path: V2[], z: number) =>
    (fine ? cornice : sweep)(
      m,
      path,
      fine
        ? [
            [0, 0],
            [0.07, 0.03],
            [0.09, 0.14],
            [0.25, 0.26],
            [0.32, 0.4],
            [0.34, 0.52],
            [0.59, 0.53],
            [0.59, 0.56],
          ]
        : [
            [0, 0],
            [0.34, 0.35],
            [0.34, 0.5],
          ],
      z,
      // under the wide roof edge the stone stays dim
      { ...TRIM, k: 0.8 },
    )
  for (const path of [right, left]) {
    if (fine) {
      cornice(
        m,
        path,
        [
          [0, 0],
          [0.06, 0.01],
          [0.06, 0.47],
          [0, 0.5],
        ],
        8.95,
        plain(BAND, fine),
      )
      cornice(
        m,
        path,
        [
          [0, 0],
          [0.08, 0.01],
          [0.08, 0.42],
          [0.13, 0.46],
          [0.2, 0.52],
          [0.24, 0.6],
          [0.36, 0.66],
          [0.38, 0.78],
          [0.02, 0.94],
        ],
        10,
        plain(BAND, fine),
      )
      // foot of rough sandstone
      cornice(
        m,
        path,
        [
          [0.1, LOW],
          [0.1, 1.02],
          [0, 1.12],
        ],
        0,
        RUBBLE,
      )
    } else
      sweep(
        m,
        path,
        [
          [0, 0],
          [0.09, 0],
          [0.09, 0.4],
          [0.38, 0.66],
          [0.38, 0.78],
          [0, 0.94],
        ],
        10,
        plain(BAND, fine),
      )
  }
  const n0 = X.nave
  eavesOf(
    [
      [n0, 1.5],
      [n0, 12.55],
      [X.right, 12.55],
      [X.right, 23.55],
      [n0, 23.55],
      [n0, 34.4],
    ],
    16.08,
  )
  eavesOf(
    [
      [-n0, 34.6],
      [-n0, 23.55],
      [-X.left, 23.55],
      [-X.left, 12.55],
      [-n0, 12.55],
      [-n0, 1.5],
    ],
    16.08,
  )
  eavesOf([[n0, 39.1], ...end, [-n0, 39.35]], 16.08)
  if (!fine) return

  // ---- gutters, pipes, ridges, snow guards
  const line = (path: V3[], r = 0.07, p: Paint = GUTTER, n = 6) => tube(m, path, r, n, p, true)
  for (const s of [-1, 1]) {
    const tx = (s > 0 ? X.right : X.left) + 0.62,
      z = 16.6
    line([
      [s * 6, 1.5, z],
      [s * 6, C - 6.0, z],
      [s * tx, C - 6.0, z],
      [s * tx, C + 6.0, z],
      [s * 6, C + 6.0, z],
      [s * 6, s > 0 ? 34.3 : 34.5, z],
    ])
    for (const [y0, y1] of [
      [1.35, 12.55],
      [23.6, 35.7],
    ]) {
      line([
        [s * 10, y0, 10.76],
        [s * 10, y1, 10.76],
      ])
      line(
        [
          [s * 9.6, y0 + 0.2, 11.17],
          [s * 9.6, y1 - 0.1, 11.17],
        ],
        0.015,
        GUTTER,
        4,
      )
      for (let y = y0 + 0.4; y < y1; y += 0.9)
        line(
          [
            [s * 9.6, y, 10.95],
            [s * 9.6, y, 11.17],
          ],
          0.012,
          GUTTER,
          4,
        )
    }
    // copper hoppers and pipes in the corners of the transept
    for (const [y, q] of [
      [12.2, 1],
      [23.9, -1],
    ]) {
      const wx = X.aisle
      line(
        [
          [s * 5.95, y - q * 0.05, 16.5],
          [s * 5.6, y, 16.0],
          [s * 5.55, y, 13],
        ],
        0.055,
        GUTTER,
      )
      box(m, [s * (wx + 0.42), y, 10.35], 0.34, 0.34, 0.36, 0, { mat: 'copper', tint: '#7b978c' })
      line(
        [
          [s * (wx + 0.42), y, 10.36],
          [s * (wx + 0.4), y, 10.1],
          [s * (wx + 0.2), y, 9.7],
          [s * (wx + 0.2), y, LOW],
        ],
        0.055,
        { mat: 'paint', tint: '#5f6a61' },
      )
    }
    // ridge tiles on the hips
    const r = tx - 4.7
    for (const q of [-1, 1])
      line(
        PITCH.map(([d, h]): V3 => [s * (r + ((tx - 0.04 - r) * d) / 5.95), C + q * d, h + 0.02]),
        0.1,
        TILE,
      )
    line(
      [
        [s * 4.5, C, 24.12],
        [s * r, C, 24.12],
      ],
      0.11,
      TILE,
    )
  }
  line(
    [
      [0, 1.5, 24.12],
      [0, 13, 24.12],
    ],
    0.11,
    TILE,
  )
  line(
    [
      [0, 23.1, 24.12],
      [0, 42, 24.12],
    ],
    0.11,
    TILE,
  )
  for (const q of [
    [5.95, 42],
    [3.3, 46.4],
    [-4.1, 47.05],
    [-5.95, 42],
  ])
    line(
      PITCH.map(([d, h]): V3 => [(q[0] * d) / 5.95, 42 + ((q[1] - 42) * d) / 5.95, h + 0.02]),
      0.1,
      TILE,
    )
  box(m, [0.2, 38.6, 23.2], 0.62, 0.62, 1.75, 0, BRICK)
  box(m, [0.2, 38.6, 24.95], 0.74, 0.74, 0.1, 0, TRIM)

  // ---- wrought iron wall anchors, four curls round a bar, at the ends of the transept beams
  const anchor = new Part()
  tube(
    anchor.m,
    [
      [0, -0.05, -0.45],
      [0, -0.05, 0.45],
    ],
    0.028,
    5,
    DARK,
  )
  tube(
    anchor.m,
    [
      [-0.14, -0.05, 0],
      [0.14, -0.05, 0],
    ],
    0.04,
    5,
    DARK,
  )
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      tube(
        anchor.m,
        Array.from({ length: 9 }, (_, i): V3 => {
          const t = (i / 8) * 5.2,
            r = 0.17 - 0.014 * i
          return [a * (0.17 - Math.cos(t) * r), -0.05, b * (0.13 + Math.sin(t) * r)]
        }),
        0.018,
        4,
        DARK,
      )
  for (const y of [14.0, 21.7]) {
    out.put(anchor, [X.right, y, 15.55], Math.PI / 2)
    out.put(anchor, [-X.left, y, 15.55], -Math.PI / 2)
  }
  for (const y of [6.3, 7.9, 28.1, 29.5]) {
    tube(
      m,
      [
        [X.nave + 0.04, y, 13.5],
        [X.nave + 0.04, y, 14.1],
      ],
      0.03,
      4,
      DARK,
    )
    tube(
      m,
      [
        [-X.nave - 0.04, y, 13.5],
        [-X.nave - 0.04, y, 14.1],
      ],
      0.03,
      4,
      DARK,
    )
  }

  // ---- at eye level on the side of Salzstraße: side door, showcases
  const g = new Face([X.aisle, 0, 0], [1, 0, 0]),
    door = 28.8
  g.block(m, door - 0.95, LOW, door - 0.72, 2.45, 0, 0.16, TRIM)
  g.block(m, door + 0.72, LOW, door + 0.95, 2.45, 0, 0.16, TRIM)
  g.block(m, door - 0.95, 2.2, door + 0.95, 2.5, 0, 0.17, TRIM)
  g.block(m, door - 0.72, LOW, door + 0.72, 2.2, 0, 0.12, OAK)
  for (const u of [-0.36, 0.36])
    for (const [a, b] of [
      [-0.1, 0.7],
      [0.82, 2.0],
    ])
      g.block(m, door + u - 0.25, a, door + u + 0.25, b, 0.1, 0.14, BROWN)
  for (const [u, w] of [
    [3.05, 0.8],
    [4.75, 0.8],
  ]) {
    g.block(m, u - w, 1.25, u + w, 2.1, 0, 0.12, { mat: 'paint', tint: '#23272a' })
    g.panel(m, u - w + 0.07, 1.32, u - 0.03, 2.03, 0.125, { mat: 'plain', tint: '#d8d5c8' })
    g.panel(m, u + 0.03, 1.32, u + w - 0.07, 2.03, 0.125, { mat: 'plain', tint: '#c9ccc9' })
  }
}

/** Two low flat-roofed houses in the yard behind the left aisle, as the laser survey shows them. */
function yard(out: Part, fine: boolean) {
  const m = out.m,
    PLAIN: Paint = { mat: 'plaster', tint: '#a89f90' },
    FLAT: Paint = { mat: 'roof-flat', tint: '#5f625b' }
  for (const [ring, z] of [
    [
      [
        [-9.4, 26.8],
        [-9.4, 40.2],
        [-14.6, 40.2],
        [-14.6, 26.8],
      ],
      4.2,
    ],
    [
      [
        [-5.6, 41.6],
        [-4.2, 46.2],
        [-15.72, 47.45],
        [-16.7, 40.42],
        [-8.8, 39.4],
      ],
      6.45,
    ],
  ] as [V2[], number][]) {
    prism(m, ring, -2, z, PLAIN, FLAT)
    if (fine)
      sweep(
        m,
        ring,
        [
          [0, -0.28],
          [0.08, -0.26],
          [0.08, 0.16],
          [-0.24, 0.16],
          [-0.24, 0],
        ],
        z,
        { mat: 'concrete', tint: '#a7a294' },
        true,
      )
  }
  if (!fine) return
  const r = random('yard')
  for (let i = 0; i < 3; i++) {
    box(m, [-13.6 + i * 2.7, 43.8 - i * 0.3, 6.45], 0.9, 1.9, 0.42, 0.12, { mat: 'paint', tint: '#c9ccc8' })
    box(m, [-13.6 + i * 2.7, 43.8 - i * 0.3, 6.87], 0.74, 1.74, 0.04 + r() * 0.01, 0.12, { mat: 'lacquer', tint: '#8fa0a6' })
  }
}

function church({ fine }: Context): Part {
  const out = new Part()
  out.put(buildFront(fine), [0, 0, 0])
  body(out, fine)
  yard(out, fine)
  out.put(buildDome(fine), [0, C, 0])
  const tower = buildTower(fine)
  for (const [x, y] of TOWERS) out.put(tower, [x, y, 0])
  out.put(buildMonastery(fine), [0, 0, 0])

  // ---- what you bump into: the body, the front with its portal, the steps
  const h = out.hit,
    solid = (x0: number, x1: number, y0: number, y1: number, z: number) =>
      prism(
        h,
        [
          [x0, y0],
          [x1, y0],
          [x1, y1],
          [x0, y1],
        ],
        LOW,
        z,
      )
  solid(-9.6, 9.6, 0.3, 35.6, 10.8)
  solid(-6.3, 6.3, 0.02, 1, 11)
  solid(-9.98, 9.66, 12.5, 23.6, 16.5)
  solid(-5.4, 5.4, 1.4, 42, 18)
  solid(-8.85, 8.8, 35.6, 39.3, 26)
  prism(h, end3(), LOW, 16.5)
  solid(-14.6, -9.4, 26.8, 40.2, 4.2)
  prism(
    h,
    [
      [-5.6, 41.6],
      [-4.2, 46.2],
      [-15.72, 47.45],
      [-16.7, 40.42],
      [-8.8, 39.4],
    ],
    LOW,
    6.45,
  )
  // portal: the door stands open to nobody, but you can climb its steps
  solid(-2.4, -1.1, -0.5, 0.3, 5.5)
  solid(1.1, 2.4, -0.5, 0.3, 5.5)
  for (const [w, d, z] of [
    [2.25, 2.3, 0.13],
    [1.8, 1.85, 0.26],
    [1.35, 1.4, 0.39],
  ])
    solid(-w, w, -d, 0.3, z)
  return out
}
const end3 = (): V2[] => [
  [5.35, 41.9],
  [2.95, 45.88],
  [-3.75, 46.5],
  [-5.35, 41.9],
]

export default landmark({
  title: 'Dominikanerkirche',
  sources: [
    'https://commons.wikimedia.org/wiki/Category:Dominikanerkirche_(M%C3%BCnster)',
    'https://commons.wikimedia.org/wiki/File:MuensterDomenikanerkirche1.jpg',
    'https://commons.wikimedia.org/wiki/File:MuensterDomenikanerkirche2.jpg',
    'https://commons.wikimedia.org/wiki/File:NRW,_Munster_-_Dominikanerkirche_02.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster-Dominikanerkirche-WUS09923.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Dominikanerkirche,_Turm_--_2025_--_8787.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Dominikanerkirche_--_2022_--_0881.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Julius-Voos-Gasse,_Konventsgebäude_--_2017_--_9803.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Julius-Voos-Gasse,_Konventsgebäude_--_2022_--_0878.jpg',
    'https://de.wikipedia.org/wiki/Dominikanerkirche_(Münster)',
    'Max Geisberg, Die Stadt Münster, volume 6, 1941, church and convent of the Dominicans: https://digital.ub.uni-paderborn.de/download/pdf/8324064.pdf',
    'https://de.wikipedia.org/wiki/Dominikanerkirche_(M%C3%BCnster)',
    'Buildings, terrain, surface model (nw_dom) and aerial picture: Geobasis NRW',
  ],
  at: [162.45, 213.35],
  bearing: 313.87,
  z: 61.65,
  build: church,
})
