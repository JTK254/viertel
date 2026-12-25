// Am Kanonengraben 4, former Marks-Haindorf-Stiftung. Outline, eaves (67.74) and ridge (73.36) come from the survey. The camera of
// photo 8692 was solved from the corners of the gutter (within 5 px at 10 to 26 m), and every window axis, sill and course below was
// read off through it. The front is not symmetric: 7.5 m of wall right of the middle section, 6.6 m left of it.
import { band, hole, holeOf, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, sweep, tube } from '../../../../../kit/shapes.ts'

const Z = 58.3,
  // on the line of the front, below the middle section
  AT: [number, number] = [232.037, 44.807],
  BEARING = 336.55,
  YELLOW: Paint = { mat: 'brick-fine', tint: '#c59c69' },
  RED: Paint = { mat: 'brick-fine', tint: '#965544' },
  PLINTH: Paint = { mat: 'brick-fine', tint: '#985846' },
  WHITE: Paint = { mat: 'plaster', tint: '#ece7da' },
  DARK: Paint = { mat: 'brick-fine', tint: '#6b4033' },
  SILL: Paint = { mat: 'stone', tint: '#cfc6b2' },
  TILE: Paint = { mat: 'roof-tile', tint: '#7b4735' },
  RIDGE: Paint = { mat: 'roof-tile', tint: '#c07a45' },
  WOOD: Paint = { mat: 'wood', tint: '#4a3528' },
  ZINC: Paint = { mat: 'metal', tint: '#868c90' },
  STEP: Paint = { mat: 'stone', tint: '#9b978d' },
  // in the frame of the front: x to the right seen from the street, y away from it
  L0 = -11.11,
  R0 = 12.06,
  M0 = -5,
  M1 = 5.2,
  DEEP = 9.16,
  PROUD = 0.22,
  G = -0.6,
  EAVE = 67.74 - Z,
  TOP = 73.5 - Z,
  // top of the red base, ledge, sill and height of the windows below, string course, windows above
  P1 = 1.3,
  LEDGE = 2.03,
  WW = 1.31,
  S0 = 2.45,
  H0 = 2.42,
  ARCH = 0.13,
  C0 = 5.96,
  C1 = 6.35,
  S1 = 6.72,
  H1 = 1.66,
  LEFT = [-9.63, -6.5],
  MID = [-3.05, 0.15, 3.35],
  RIGHT = [7.18, 10.49]

/** Flat arch of dark bricks over a window: a course standing on end, and a thin hood that ends a hand beyond it. */
function arch(m: Mesh, f: Face, u: number, v: number, w: number, h: number, rise: number) {
  const n = 8,
    W = w / 2 + 0.16,
    y = (x: number) => v + h - rise + rise * (1 - (x / (w / 2)) ** 2),
    strip = (a: number, b: number, half: number, d: number, p: Paint) => {
      for (let i = 0; i < n; i++) {
        const [x0, x1] = [-half + (2 * half * i) / n, -half + (2 * half * (i + 1)) / n],
          q = (x: number, k: number, e: number) => f.at(u + x, y(x) + k, e)
        m.face([q(x0, a, d), q(x1, a, d), q(x1, b, d), q(x0, b, d)], p)
        m.face([q(x0, b, d), q(x1, b, d), q(x1, b, 0), q(x0, b, 0)], p)
        m.face([q(x0, a, 0), q(x1, a, 0), q(x1, a, d), q(x0, a, d)], p)
      }
      for (const s of [-1, 1]) {
        const e = [
          f.at(u + s * half, y(half) + a, d),
          f.at(u + s * half, y(half) + a, 0),
          f.at(u + s * half, y(half) + b, 0),
          f.at(u + s * half, y(half) + b, d),
        ]
        m.face(s > 0 ? e : e.reverse(), p)
      }
    }
  strip(0.01, 0.27, W, 0.02, RED)
  strip(0.27, 0.34, W + 0.16, 0.09, DARK)
}
function window(w: number, h: number, rise: number, fine: boolean, seed: number): Part {
  return stoneWindow(
    {
      w,
      h,
      arch: rise,
      sashes: 2,
      transom: h > 2 ? 0.42 : 0,
      bars: [2, 3],
      frame: '#f0ede5',
      fw: 0.07,
      deep: 0.16,
      surround: 0,
      sill: 0,
      trim: YELLOW,
      seed,
      room: 'office',
    },
    fine,
  )
}
const at = (w: number, h: number, rise: number, u: number, v: number, part: Part): Opening =>
  ({ u, v, part, ring: holeOf(w, h, rise) }) as Opening

/** Dormer with a steep hipped roof of its own, dark timber cheeks and a white two-light window; the roof behind rises by `slope`. */
function dormer(fine: boolean, slope: number): Part {
  const p = new Part(),
    m = p.m,
    w = 0.66,
    h = 1.5,
    k = h / slope,
    f = new Face([0, 0, 0], [0, -1, 0])
  m.face([f.at(-w, -0.1), f.at(w, -0.1), f.at(w, h), f.at(-w, h)], WOOD, fine ? [hole(f, 0, 0.1, 1.02, 1.28)] : [])
  p.on(
    f,
    stoneWindow(
      {
        w: 1.02,
        h: 1.28,
        arch: 0,
        sashes: 2,
        transom: 0,
        bars: [2, 4],
        frame: '#ece8de',
        fw: 0.055,
        deep: 0.05,
        surround: 0,
        sill: 0,
        trim: WOOD,
        room: 'home',
      },
      fine,
    ),
    0,
    0.1,
  )
  for (const s of [-1, 1]) {
    const q: V3[] = [
      [s * w, 0, -0.1],
      [s * w, k, h],
      [s * w, 0, h],
    ]
    m.face(s > 0 ? q : q.reverse(), WOOD)
  }
  const e = 0.2,
    z = h - 0.06,
    top = h + 0.78,
    a: V3[] = [
      [-w - e, -e, z],
      [w + e, -e, z],
      [w + e, k + 0.1, z],
      [-w - e, k + 0.1, z],
    ],
    r0: V3 = [0, 0.42, top],
    r1: V3 = [0, top / slope + 0.1, top]
  m.face([a[0], a[1], r0], TILE)
  m.face([a[1], a[2], r1, r0], TILE)
  m.face([a[3], a[0], r0, r1], TILE)
  m.face([a[3], a[2], a[1], a[0]], WOOD)
  if (fine) {
    tube(m, [r0, r1], 0.085, 6, RIDGE, true)
    for (const s of [0, 1]) tube(m, [a[s], r0], 0.06, 5, TILE)
  }
  return p
}
function portal(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    D = 0.32,
    w = 1.5
  // two piers, a round arch over the fanlight, corbels stepping out under a steep little gable
  const dz = 0.36,
    hd = 2.15,
    top = dz + hd + 0.12 + w / 2
  const front: V2[] = [
    [-1.3, G],
    [1.3, G],
    [1.3, 4.45],
    [1.56, 4.75],
    [1.56, 4.98],
    [0, 5.9],
    [-1.56, 4.98],
    [-1.56, 4.75],
    [-1.3, 4.45],
  ]
  m.face(
    front.map(q => f.at(q[0], q[1], D)),
    RED,
    [hole(new Face(f.at(0, 0, D), f.n), 0, dz, w, hd + 0.12 + w / 2, w / 2)],
  )
  for (let i = 1; i < front.length; i++) {
    const [a, b] = [front[i], front[(i + 1) % front.length]]
    m.face([f.at(a[0], a[1], D), f.at(a[0], a[1], 0), f.at(b[0], b[1], 0), f.at(b[0], b[1], D)], RED)
  }
  // reveal of the arch
  const g = new Face(f.at(0, dz, D), f.n)
  const ring: V2[] = [
    [w / 2, 0],
    [w / 2, hd + 0.12],
  ]
  for (let i = 1; i <= 10; i++) ring.push([(w / 2) * Math.cos((Math.PI * i) / 10), hd + 0.12 + (w / 2) * Math.sin((Math.PI * i) / 10)])
  ring.push([-w / 2, 0])
  for (let i = 0; i + 1 < ring.length; i++) {
    const [a, b] = [ring[i], ring[i + 1]]
    m.face([g.at(a[0], a[1], 0), g.at(b[0], b[1], 0), g.at(b[0], b[1], -0.5), g.at(a[0], a[1], -0.5)], RED)
  }
  if (fine) {
    band(m, new Face(f.at(0, dz, D), f.n), w, hd + 0.12 + w / 2, w / 2, 0.24, 0.05, YELLOW)
    // coping of the gable, and the row of corbels that climbs up under it
    for (const s of [-1, 1]) {
      const c = new Face(f.at(0, 0, D), f.n)
      for (let k = 0; k < 7; k++) {
        const x = s * (0.12 + k * 0.215),
          y = 5.9 - Math.abs(x) * 0.59
        c.block(m, x - 0.06, y - 0.42, x + 0.06, y - 0.16, 0, 0.09, DARK)
      }
      tube(m, [f.at(s * 1.72, 4.94, D / 2 + 0.06), f.at(0, 5.96, D / 2 + 0.06)], 0.12, 4, DARK)
    }
  }
  // black double door with panels, leaded fan above it
  const d = new Face(f.at(0, dz, D - 0.27), f.n)
  d.block(m, -w / 2, 0, w / 2, hd, -0.05, 0, { mat: 'wood', tint: '#1f211f' })
  if (fine) {
    for (const s of [-1, 1])
      for (const [v0, v1] of [
        [0.16, 0.72],
        [0.84, 1.98],
      ])
        d.block(m, s > 0 ? 0.1 : -0.64, v0, s > 0 ? 0.64 : -0.1, v1, 0, 0.03, { mat: 'wood', tint: '#2a2d2a' })
    d.block(m, -0.02, 0, 0.02, hd, 0, 0.045, { mat: 'wood', tint: '#151615' })
    box(m, d.at(0.12, 1.02, 0.07), 0.03, 0.05, 0.16, 0, { mat: 'metal', tint: '#b9a262' })
  }
  d.block(m, -w / 2, hd, w / 2, hd + 0.12, -0.05, 0.03, { mat: 'wood', tint: '#1f211f' })
  p.panes.add(
    new Face(d.at(-w / 2, hd + 0.12), d.n),
    0,
    0,
    w,
    w / 2,
    0.01,
    {
      w,
      h: w / 2,
      arch: w / 2,
      sashes: 1,
      transom: 0,
      bars: [5, 2],
      frame: '#23262a',
      fw: 0.05,
      deep: 0.05,
      room: 'dark',
      sill: 0,
    } as never,
    0.3,
  )
  // lamp beside the door and two steps
  for (const [k, half] of [
    [0, 1.6],
    [1, 1.25],
  ] as const)
    box(m, [0, -D - 0.55 + k * 0.16, G], half * 2, 1.1 - k * 0.32, dz - G - (1 - k) * 0.17, 0, STEP)
  void top
  return p
}

export default landmark({
  title: 'Am Kanonengraben 4 (former Marks-Haindorf-Stiftung)',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Münster,_Am_Kanonengraben_4_--_2020_--_8692.jpg (Dietmar Rabich, CC BY-SA 4.0)',
    'https://commons.wikimedia.org/wiki/File:Münster,_Am_Kanonengraben_4_--_2020_--_8694.jpg (Dietmar Rabich, CC BY-SA 4.0): front, scale',
    'https://commons.wikimedia.org/wiki/File:Münster,_Am_Kanonengraben_4_--_2020_--_8696.jpg (Dietmar Rabich, CC BY-SA 4.0): east side',
    'survey of Geobasis NRW (LoD2): outline, eaves, ridge',
  ],
  at: AT,
  bearing: BEARING,
  z: Z,
  build({ fine }) {
    const p = new Part(),
      m = p.m,
      list = (u0: number, low: number[], high: number[]): Opening[] => [
        ...low.map((x, i) => at(WW, H0, ARCH, x - u0, S0, window(WW, H0, ARCH, fine, i))),
        ...high.map((x, i) => at(WW, H1, 0, x - u0, S1, window(WW, H1, 0, fine, i + 7))),
      ]
    // ---- walls: front in three parts, the middle a little forward
    const L = wall(p, [L0, 0], [M0, 0], P1, EAVE, YELLOW, list(L0, LEFT, LEFT), fine),
      C = wall(p, [M0, -PROUD], [M1, -PROUD], P1, EAVE, YELLOW, list(M0, [MID[0], MID[2]], MID), fine),
      R = wall(p, [M1, 0], [R0, 0], P1, EAVE, YELLOW, list(M1, RIGHT, RIGHT), fine)
    m.face(
      [
        [M0, 0, P1],
        [M0, -PROUD, P1],
        [M0, -PROUD, EAVE],
        [M0, 0, EAVE],
      ],
      RED,
    )
    m.face(
      [
        [M1, -PROUD, P1],
        [M1, 0, P1],
        [M1, 0, EAVE],
        [M1, -PROUD, EAVE],
      ],
      RED,
    )
    for (const [f, len, u0, low, high] of [
      [L, M0 - L0, L0, LEFT, LEFT],
      [C, M1 - M0, M0, [MID[0], MID[2]], MID],
      [R, R0 - M1, M1, RIGHT, RIGHT],
    ] as [Face, number, number, number[], number[]][]) {
      // red base with cellar windows, a dark ledge below the sills
      f.block(m, 0, G, len, P1, -0.05, 0.07, PLINTH)
      if (fine) {
        f.block(m, 0, P1 - 0.06, len, P1 + 0.05, 0, 0.1, DARK)
        f.block(m, 0, LEDGE, len, LEDGE + 0.12, 0, 0.11, DARK)
        f.block(m, 0, LEDGE - 0.07, len, LEDGE, 0, 0.06, DARK)
      }
      for (const x of low) {
        const u = x - u0
        if (fine) {
          // shallow arch over the cellar window
          f.block(m, u - 0.52, 0.18, u + 0.52, 1.02, 0.07, 0.078, { mat: 'metal', tint: '#6e7476' })
          for (const k of [-0.5, 0, 0.5]) f.block(m, u + k - 0.02, 0.18, u + k + 0.02, 1.02, 0.078, 0.1, { mat: 'metal', tint: '#a3a7a6' })
          f.block(m, u - 0.62, 1.02, u + 0.62, 1.16, 0.07, 0.1, RED)
          // two red panels between base and ledge
          for (const s of [-1, 1]) f.block(m, u + (s > 0 ? 0.08 : -0.7), P1 + 0.2, u + (s > 0 ? 0.7 : -0.08), LEDGE - 0.14, 0, 0.012, RED)
          f.block(m, u - 0.8, LEDGE + 0.12, u + 0.8, S0, 0, 0.06, DARK)
          arch(m, f, u, S0, WW, H0, ARCH)
          for (const s of [-1, 1])
            f.block(m, u + (s > 0 ? WW / 2 : -WW / 2 - 0.13), S0, u + (s > 0 ? WW / 2 + 0.13 : -WW / 2), S0 + H0 - ARCH, 0, 0.012, RED)
          p.stain('sill', f, u - 0.8, P1 + 0.1, u + 0.8, LEDGE - 0.05, 0.5)
        }
      }
      for (const x of high) {
        const u = x - u0
        if (fine)
          for (const s of [-1, 1])
            f.block(m, u + (s > 0 ? WW / 2 : -WW / 2 - 0.13), S1, u + (s > 0 ? WW / 2 + 0.13 : -WW / 2), S1 + H1, 0, 0.012, RED)
        f.block(m, u - 0.74, C1, u + 0.74, S1, 0, 0.05, DARK)
        f.block(m, u - 0.88, S1 + H1, u + 0.88, S1 + H1 + 0.38, 0, 0.03, DARK)
      }
      // string course: a dark moulding over a row of headers
      f.block(m, 0, C0, len, C0 + 0.07, 0, 0.05, DARK)
      f.block(m, 0, C1 - 0.13, len, C1, 0, 0.13, DARK)
      if (fine) {
        const n = Math.round(len / 0.17)
        for (let i = 0; i < n; i++)
          f.block(m, ((i + 0.2) * len) / n, C0 + 0.11, ((i + 0.8) * len) / n, C1 - 0.13, 0, 0.075, i % 2 ? RED : DARK)
      }
    }
    // red corners, and strips that frame the upper floor of the middle
    L.block(m, 0, P1 + 0.05, 0.42, EAVE - 0.3, 0, 0.035, RED)
    R.block(m, R0 - M1 - 0.42, P1 + 0.05, R0 - M1, EAVE - 0.3, 0, 0.035, RED)
    for (const x of [M0 + 0.24, M1 - 0.24]) C.block(m, x - M0 - 0.24, P1 + 0.05, x - M0 + 0.24, EAVE - 0.3, 0, 0.035, RED)
    for (const x of [-1.45, 1.75]) C.block(m, x - M0 - 0.2, C1, x - M0 + 0.2, EAVE - 0.3, 0, 0.05, RED)
    p.put(portal(fine), [0.15, -PROUD, 0])
    // ---- side walls in plain red brick with narrow blind slots, back wall with plain windows
    const west = wall(p, [R0, 0], [R0, DEEP], G, EAVE, RED, [], fine),
      eastW = wall(p, [L0, DEEP], [L0, 0], G, EAVE, RED, [], fine),
      SLOT: Paint = { mat: 'brick-fine', tint: '#3f211a' }
    for (const [f, slots] of [
      [
        west,
        [
          [4.47, 6.67, 1.93],
          [1.8, 2.17, 2.8],
          [4.45, 2.17, 2.8],
          [7.15, 2.17, 2.8],
        ],
      ],
      [
        eastW,
        [
          [2.2, 2.35, 2.9],
          [4.6, 2.35, 2.9],
          [7, 2.35, 2.9],
        ],
      ],
    ] as [Face, number[][]][]) {
      for (const [u, v, h] of slots) {
        const g = new Face(f.at(u, v), f.n)
        f.block(m, u - 0.38, v, u + 0.38, v + h, 0, 0.008, SLOT)
        if (fine) {
          band(m, g, 0.76, h, 0.1, 0.13, 0.07, RED)
          f.block(m, u - 0.5, v - 0.08, u + 0.5, v, 0, 0.1, DARK)
        }
      }
      f.block(m, 0, C1 - 0.13, DEEP, C1, 0, 0.1, DARK)
      f.block(m, 0, P1, DEEP, P1 + 0.05, 0, 0.06, DARK)
    }
    const backAxes = [-9.2, -6.2, 7.6, 10.2]
    const back = wall(
      p,
      [R0, DEEP],
      [L0, DEEP],
      G,
      EAVE,
      RED,
      backAxes.flatMap((x, i) => [
        at(1.2, 1.7, 0, R0 - x, S0, window(1.2, 1.7, 0, fine, 30 + i)),
        at(1.2, 1.66, 0, R0 - x, S1, window(1.2, 1.66, 0, fine, 40 + i)),
      ]),
      fine,
    )
    if (fine) for (const x of backAxes) for (const v of [S0, S1]) back.block(m, R0 - x - 0.7, v - 0.08, R0 - x + 0.7, v, 0, 0.07, SILL)
    // ---- white boxed eaves, zinc gutter, steeply hipped roof
    const e = 0.55,
      ring = (d: number, z: number): V3[] => [
        [L0 - d, -d, z],
        [R0 + d, -d, z],
        [R0 + d, DEEP + d, z],
        [L0 - d, DEEP + d, z],
      ],
      cove: [number, number][] = fine
        ? [
            [0, EAVE - 0.34],
            [0.05, EAVE - 0.3],
            [0.1, EAVE - 0.2],
            [0.44, EAVE - 0.08],
            [e, EAVE - 0.06],
            [e, EAVE + 0.02],
          ]
        : [
            [0, EAVE - 0.3],
            [e, EAVE],
          ]
    for (let k = 0; k + 1 < cove.length; k++) {
      const [a, b] = [ring(...cove[k]), ring(...cove[k + 1])]
      for (let i = 0; i < 4; i++) m.face([a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]], WHITE)
    }
    const half = DEEP / 2,
      slope = (TOP - EAVE) / (half + e),
      r0: V3 = [-8.07, half, TOP],
      r1: V3 = [9.07, half, TOP],
      q = ring(e, EAVE)
    m.face([q[0], q[1], r1, r0], TILE)
    m.face([q[1], q[2], r1], TILE)
    m.face([q[2], q[3], r0, r1], TILE)
    m.face([q[3], q[0], r0], TILE)
    m.face([...q].reverse(), WHITE)
    if (fine) {
      const g = ring(e + 0.07, EAVE + 0.02)
      tube(m, [...g, g[0]], 0.08, 6, ZINC)
      for (const x of [L0 + 0.12, R0 - 0.5]) {
        tube(
          m,
          [
            [x, -e, EAVE],
            [x, -0.13, EAVE - 0.55],
            [x, -0.13, 1.1],
          ],
          0.055,
          7,
          ZINC,
        )
        tube(
          m,
          [
            [x, -0.13, 1.1],
            [x, -0.13, G],
          ],
          0.062,
          7,
          { mat: 'metal', tint: '#2f3233' },
        )
      }
      p.stain('damp', L, 0, P1, 0.5, P1 + 2.5, 0.35)
      p.stain('damp', R, R0 - M1 - 0.8, P1, R0 - M1 - 0.2, P1 + 2.5, 0.35)
      tube(m, [r0, r1], 0.13, 6, RIDGE)
      for (const [a, b] of [
        [q[0], r0],
        [q[3], r0],
        [q[1], r1],
        [q[2], r1],
      ] as [V3, V3][])
        tube(m, [a, b], 0.12, 6, RIDGE)
    }
    // five dormers over the inner windows, close above the gutter
    const dz = 0.62,
      dy = dz / slope - e
    for (const x of [LEFT[1], ...MID, RIGHT[0]]) p.put(dormer(fine, slope), [x, dy, EAVE + dz])
    // ---- low clinker walls round the two front gardens, corners as measured in the photo, coping of bricks on edge
    const walls: V2[][] = [
      [
        [11.3, -0.75],
        [10.5, -5.6],
        [10.25, -6.15],
        [9.75, -6.45],
        [9.2, -6.5],
        [0.55, -6.5],
        [0.3, -6.3],
        [0.75, -2.3],
      ],
      [
        [-2.2, -2.3],
        [-2.6, -6.4],
        [-2.9, -6.6],
        [-13.6, -6.6],
        [-14, -6.3],
        [-14, -1.2],
      ],
    ]
    for (const path of walls) {
      const prof = (a: number, b: number, z0: number, z1: number): V2[] => [
        [a, z0],
        [a, z1],
        [b, z1],
        [b, z0],
      ]
      sweep(m, path, prof(0.15, -0.15, -0.5, 0.33), 0, PLINTH)
      sweep(m, path, prof(0.17, -0.17, 0.33, 0.44), 0, DARK)
      sweep(p.hit, path, prof(0.17, -0.17, -0.5, 0.44), 0, { mat: 'plain' })
    }
    // ---- collision: the body and the steps
    prism(
      p.hit,
      [
        [L0, 0],
        [M0, 0],
        [M0, -PROUD],
        [M1, -PROUD],
        [M1, 0],
        [R0, 0],
        [R0, DEEP],
        [L0, DEEP],
      ],
      G,
      EAVE,
      { mat: 'plain' },
      false,
    )
    return p
  },
})
