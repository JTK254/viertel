// Top of the masonry: scrolled gable to the west, stepped gable to the east, stone dormers to the south and north, copper roof between.
import { balustrade } from '../../../../../kit/classical.ts'
import { opening } from '../../../../../kit/building.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random, tube } from '../../../../../kit/shapes.ts'
import {
  AGED,
  bend,
  blocks,
  cornice,
  crossWindow,
  curl,
  DARK,
  disc,
  EAST,
  FAR,
  halfColumn,
  HX,
  HY,
  JOINT,
  ledge,
  NORTH,
  PALE,
  slab,
  SOOT,
  SOUTH,
  stone,
  teeth,
  TRIM,
  WEST,
  Z,
} from './stadthausturm-stone.ts'

const COPPER: Paint = { mat: 'copper', tint: '#8db3a4' },
  LEAD: Paint = { mat: 'metal', tint: '#6d7a74' },
  PLASTER: Paint = { mat: 'plaster', tint: '#d3c8b0' },
  /** Middle of the west and the east gable, and of the dormers. */ MID = HX,
  AXIS = HY
const both = (half: V2[], mid: number): V2[] => [
  ...half.map(([u, v]): V2 => [mid + u, v]),
  ...[...half].reverse().map(([u, v]): V2 => [mid - u, v]),
]
const quad = (a: number, b: number, c: number, d: number): V2[] => [
  [a, b],
  [c, b],
  [c, d],
  [a, d],
]
/** Wall with openings behind the single blocks, its back and its edges. */
function core(m: Mesh, f: Face, ring: V2[], holes: V2[][], thick: number, p: Paint = JOINT, sunk = 0.02) {
  m.face(
    ring.map(q => f.at(q[0], q[1], -sunk)),
    p,
    holes.map(h => h.map(q => f.at(q[0], q[1], -sunk))),
  )
  m.face(ring.map(q => f.at(q[0], q[1], -thick)).reverse(), p)
  m.paint(TRIM)
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    m.face([f.at(a[0], a[1], 0), f.at(a[0], a[1], -thick), f.at(b[0], b[1], -thick), f.at(b[0], b[1], 0)])
  })
}
const ball = (m: Mesh, f: Face, u: number, v: number, d: number, r: number, fine: boolean, p: Paint = SOOT) =>
  lathe(
    m,
    f.at(u, v, d),
    fine
      ? [
          [r * 0.8, 0],
          [r * 0.5, 0.06],
          [r * 0.5, 0.1],
          [r * 0.8, 0.14],
          [r, 0.1 + r],
          [r * 0.8, 0.1 + r * 1.6],
          [0, 0.1 + r * 2],
        ]
      : [
          [r * 0.8, 0],
          [r, r],
          [0, 0.1 + r * 2],
        ],
    fine ? 12 : 4,
    p,
  )

function westGable(out: Part, fine: boolean) {
  const m = out.m,
    f = WEST,
    c = MID,
    low = both(
      [
        [3.5, Z.two],
        [3.5, 25.35],
        [3.36, 25.62],
        [3.1, 25.72],
        [3.05, 26.4],
      ],
      c,
    ),
    wing = both(
      [
        [2.33, 26.7],
        [2.33, 28.12],
        [2.46, 28.3],
        [2.46, 28.55],
        [2.22, 28.56],
        ...(fine ? bend([2.22, 29.58], [0.96, 1.02], 262, 184, 8) : ([[1.45, 28.95]] as V2[])),
        [1.24, 29.65],
        [1.24, 30.0],
      ],
      c,
    ),
    crown = both(
      [
        [1.2, 30.35],
        [1.12, 30.62],
        [0.86, 30.86],
        [0.84, 31.02],
        [0.94, 31.2],
        [0.82, 31.48],
        [0.52, 31.52],
        [0.46, 31.75],
        ...(fine ? bend([0, 31.75], [0.46, 0.46], 15, 80, 5) : ([[0.3, 32.1]] as V2[])),
      ],
      c,
    )
  if (!fine) {
    for (const [r, t] of [
      [low, 0.5],
      [wing, 0.45],
      [crown, 0.4],
    ] as [V2[], number][])
      slab(m, f, r, -t, 0, FAR.pale)
    // dark stones between the columns, windows, the two round plates
    for (const [a, b, c1, d, p] of [
      [0.8, 23.3, 2.35, 26.2, FAR.dark],
      [2.7, 23.3, 4.3, 26.2, FAR.dark],
      [4.65, 23.3, 6.2, 26.2, FAR.dark],
      [c - 0.6, 24, c + 0.6, 25.98, DARK],
      [c - 0.8, 26.9, c + 0.8, 29.6, FAR.mixed],
      [c - 0.3, 27.6, c + 0.3, 29.15, DARK],
    ] as [number, number, number, number, Paint][])
      f.panel(m, a, b, c1, d, p === DARK ? 0.18 : 0.09, p)
    for (const u of [1.51, 5.49]) f.panel(m, u - 0.36, 24.7, u + 0.36, 25.42, 0.18, FAR.pale)
    ledge(
      m,
      [
        [-3.1, -HY + 0.5],
        [-3.1, -HY],
        [3.1, -HY],
        [3.1, -HY + 0.5],
      ],
      [
        [0, -0.4],
        [0.3, 0],
        [0, 0.1],
      ],
      Z.three,
      FAR.mixed,
    )
    ledge(
      m,
      [
        [-1.28, -HY + 0.4],
        [-1.28, -HY],
        [1.28, -HY],
        [1.28, -HY + 0.4],
      ],
      [
        [0, -0.55],
        [0.3, 0],
        [0, 0.1],
      ],
      30.35,
      FAR.mixed,
    )
    return
  }
  const win = crossWindow(1.18, 1.98, 2, true, 0.47, 11),
    top = crossWindow(0.6, 1.55, 1, true, 0.42, 12)
  core(m, f, low, [quad(c - 0.59, 24, c + 0.59, 25.98)], 0.5)
  blocks(
    m,
    f,
    [0.42, 23.15, 6.58, 26.32],
    [
      [c - 0.75, 23.86, c + 0.75, 26.12],
      [1.1, 24.65, 1.92, 25.48],
      [5.08, 24.65, 5.9, 25.48],
    ],
    (u, v) => (v > 26 ? 0.05 : Math.abs(u - c) < 0.95 ? 0.55 : 0.88),
    'gable',
    { course: 0.3, long: 0.66 },
  )
  for (const s of [0, 1]) f.panel(m, s ? 6.58 : 0, 23.05, s ? 7 : 0.42, 25.3, 0, PALE)
  out.on(f, win, c, 24)
  for (const u of [1.51, 5.49]) {
    // two round plates; the heads on them are left out because nobody knows who carved them
    f.panel(m, u - 0.41, 24.65, u + 0.41, 25.48, 0, PALE)
    disc(m, f, u, 25.06, 0.34, 0, 0.07, TRIM, 24)
    disc(m, f, u, 25.06, 0.26, 0.07, 0.075, AGED, 24)
    disc(m, f, u, 25.06, 0.13, 0.075, 0.12, TRIM, 14)
  }
  const col = halfColumn(3.05, true),
    slim = halfColumn(2.72, true, 0.15)
  for (const u of [-2.88, -0.98, 0.98, 2.88]) out.on(f, col, c + u, 23.18)
  for (const s of [-1, 1]) {
    curl(m, f, c + s * 3.2, 25.72, 0.2, 0.08, PALE)
    curl(m, f, c + s * 3.4, 25.38, 0.13, 0.08, PALE)
  }
  cornice(
    m,
    [
      [-3.1, -HY + 0.5],
      [-3.1, -HY],
      [3.1, -HY],
      [3.1, -HY + 0.5],
    ],
    [
      [0, -0.5],
      [0.2, -0.5],
      [0.2, -0.4],
      [0.23, -0.39],
      [0.23, -0.27],
      [0.2, -0.25],
      [0.2, -0.16],
      [0.3, -0.08],
      [0.34, 0],
      [0.32, 0.03],
      [0, 0.12],
    ],
    Z.three,
  )
  teeth(m, f, 0.25, 6.75, Z.three - 0.2, 0.2, 0.26, TRIM, 0.13, 0.06)
  // upper storey between two scrolls
  core(m, f, wing, [quad(c - 0.3, 27.6, c + 0.3, 29.15)], 0.45, PALE, 0)
  blocks(m, new Face(f.at(0, 0, 0.022), f.n), [c - 0.82, 26.85, c + 0.82, 29.7], [[c - 0.46, 27.46, c + 0.46, 29.3]], () => 0.5, 'top', {
    course: 0.27,
    long: 0.5,
  })
  out.on(f, top, c, 27.6, 0.02)
  for (const s of [-1, 1]) {
    out.on(f, slim, c + s * 0.98, 26.85)
    curl(m, f, c + s * 2.42, 28.4, 0.18, 0.1, PALE)
    curl(m, f, c + s * 2.4, 27.98, 0.13, 0.08, PALE)
    curl(m, f, c + s * 1.32, 29.55, 0.18, 0.1, PALE)
    curl(m, f, c + s * 0.86, 31.3, 0.2, 0.08, PALE)
    curl(m, f, c + s * 1.02, 30.72, 0.12, 0.06, PALE)
    // plain posts where the stone eagles sit
    f.block(m, c + s * 2.74 - 0.2, Z.three + 0.05, c + s * 2.74 + 0.2, Z.three + 0.3, -0.4, 0.02, TRIM)
    lathe(
      m,
      f.at(c + s * 2.74, Z.three + 0.3, -0.19),
      [
        [0.15, 0],
        [0.2, 0.12],
        [0.18, 0.4],
        [0.1, 0.6],
        [0.12, 0.66],
        [0, 0.8],
      ],
      10,
      AGED,
    )
  }
  cornice(
    m,
    [
      [-1.26, -HY + 0.45],
      [-1.26, -HY],
      [1.26, -HY],
      [1.26, -HY + 0.45],
    ],
    [
      [0, -0.78],
      [0.18, -0.78],
      [0.18, -0.66],
      [0.21, -0.65],
      [0.21, -0.24],
      [0.32, -0.12],
      [0.36, 0],
      [0, 0.08],
    ],
    30.42,
  )
  teeth(m, f, c - 1.42, c + 1.42, 29.92, 0.21, 0.32, PALE, 0.3, 0.13)
  slab(m, f, crown, -0.4, 0, PALE, true, TRIM)
  disc(m, f, c, 31.08, 0.31, 0, 0.07, TRIM, 22)
  disc(m, f, c, 31.08, 0.22, 0.07, 0.075, AGED, 20)
  disc(m, f, c, 31.08, 0.11, 0.075, 0.12, TRIM, 12)
  f.block(m, c - 0.56, 31.5, c + 0.56, 31.6, -0.42, 0.06, TRIM)
  ball(m, f, c, 32.18, -0.2, 0.14, true, AGED)
}

function eastGable(out: Part, fine: boolean) {
  const m = out.m,
    f = EAST,
    c = MID,
    steps: V2[] = [
      [3.42, 26.0],
      [2.5, 28.45],
      [1.55, 30.6],
      [0.76, 32.55],
    ],
    half: V2[] = [[3.42, Z.two]]
  steps.forEach(([u, v], i) => {
    half.push([u, v])
    if (steps[i + 1]) half.push([steps[i + 1][0], v])
  })
  const ring = both(half, c),
    holes = [quad(2.68, 24.85, 3.12, 26.05), quad(3.84, 24.85, 4.28, 26.05), quad(3.24, 28.1, 3.74, 29.1)]
  if (!fine) {
    slab(m, f, ring, -0.45, 0, PLASTER)
    for (const q of holes) f.panel(m, q[0][0], q[0][1], q[2][0], q[2][1], 0.13, DARK)
    for (const [u, v] of steps) for (const s of [-1, 1]) ball(m, f, c + s * (u - 0.14), v, -0.2, 0.17, false)
    return
  }
  core(m, f, ring, holes, 0.45, PLASTER, 0)
  const rnd = random('steps')
  steps.forEach(([u, v], i) => {
    const below = i ? steps[i - 1][1] : Z.two,
      inner = steps[i + 1]?.[0] ?? 0,
      n = Math.round((v - below) / 0.31),
      h = (v - below) / n
    for (const s of [-1, 1]) {
      // toothed edge stones, coping, ball and curl on every step
      for (let k = 0; k < n; k++) {
        const w = (k % 2 ? 0.2 : 0.38) * rnd.range(0.85, 1.1),
          a = c + s * u,
          b = a - s * w
        f.block(
          m,
          Math.min(a, b),
          below + k * h,
          Math.max(a, b),
          below + (k + 1) * h - 0.012,
          -0.1,
          0.018,
          stone(rnd.pick(['#988a70', '#877a63', '#6f6350', '#a2947a'])),
        )
      }
      const a = c + s * (u + 0.07),
        b = c + s * Math.max(0, inner - 0.02)
      f.block(m, Math.min(a, b), v, Math.max(a, b), v + 0.1, -0.52, 0.07, SOOT)
      ball(m, f, c + s * (u - 0.13), v + 0.1, -0.22, 0.15, true)
      if (inner) {
        curl(m, new Face(f.at(0, 0, -0.03), f.n), c + s * (inner + 0.2), v + 0.3, 0.17, 0.03, PALE)
        const g = bend([c + s * (inner + 0.36), v + 0.78], [0.34, 0.36], s > 0 ? 180 : 0, s > 0 ? 260 : -80, 5)
        const foot: V2 = [c + s * inner, v + 0.1],
          web: V2[] = s > 0 ? [foot, ...[...g].reverse()] : [...g, foot]
        slab(m, f, web, -0.33, -0.01, PALE)
      }
    }
  })
  for (const q of holes) {
    const [a, b] = q[0],
      [d, e] = q[2]
    for (const [x0, y0, x1, y1] of [
      [a - 0.17, b - 0.1, a, e + 0.18],
      [d, b - 0.1, d + 0.17, e + 0.18],
      [a, e, d, e + 0.18],
    ])
      f.block(m, x0, y0, x1, y1, -0.2, 0.02, stone('#978970'))
    f.block(m, a - 0.12, b - 0.1, d + 0.12, b, -0.2, 0.09, AGED)
    out.panes.add(
      f,
      a,
      b,
      d,
      e,
      -0.17,
      { w: d - a, h: e - b, sill: 0, sashes: 1, transom: 0, bars: [1, 1], fw: 0.05, deep: 0.17, arch: 0, room: 'dark', frame: '#54483a' },
      a / 7,
    )
  }
}

/** Stone dormer on the south and north side, `f` is the wall it stands on. */
function dormer(out: Part, f: Face, fine: boolean) {
  const m = out.m,
    c = AXIS,
    h = 1.92,
    deep = 1.5,
    top = 26.95,
    left = new Face(f.at(c - h, 0, -deep), [-f.t[0], -f.t[1], 0]),
    right = new Face(f.at(c + h, 0, 0), [f.t[0], f.t[1], 0]),
    half: V2[] = [
      [0.24, top],
      [h, top],
      [h, 28.65],
      [0.62, 28.65],
      [0.62, 28.15],
      ...(fine ? bend([0.24, 28.1], [0.36, 0.85], 0, -90, 7) : []),
    ]
  if (!fine) {
    slab(m, f, quad(c - h, Z.two, c + h, top), -deep, 0, FAR.mixed, false)
    f.panel(m, c - h, 24.85, c + h, top, 0.08, FAR.pale)
    for (const s of [-1, 1]) slab(m, f, quad(c + (s > 0 ? 0.4 : -h), top, c + (s > 0 ? h : -0.4), 28.65), -deep, 0, FAR.pale, false)
    for (let i = -2; i <= 2; i++) f.panel(m, c + i * 0.525 - 0.19, 25.1, c + i * 0.525 + 0.19, 26.1, 0.18, DARK)
    return
  }
  // body with five small arches
  const at = [-2, -1, 0, 1, 2].map(i => c + i * 0.525),
    holes = at.map(u => opening(u - 0.19, 25.1, u + 0.19, 26.18, 0.19) as V2[])
  m.face(
    quad(c - h, Z.two, c + h, top).map(q => f.at(q[0], q[1], -0.02)),
    JOINT,
    holes.map(r => r.map(q => f.at(q[0], q[1], -0.02))),
  )
  blocks(m, f, [c - h, 23.15, c + h, 26.52], [[c - 1.36, 24.95, c + 1.36, 26.36]], (_, v) => (v < 24.9 ? 0.85 : 0.18), 'dormer' + f.n[0], {
    course: 0.3,
    long: 0.62,
  })
  m.face(
    quad(c - 1.36, 24.95, c + 1.36, 26.36).map(q => f.at(q[0], q[1], 0)),
    PALE,
    holes.map(r => r.map(q => f.at(q[0], q[1], 0))),
  )
  for (const r of holes) {
    m.paint(TRIM)
    r.forEach((a, i) => {
      const b = r[(i + 1) % r.length]
      m.face([f.at(a[0], a[1], 0), f.at(b[0], b[1], 0), f.at(b[0], b[1], -0.4), f.at(a[0], a[1], -0.4)])
    })
  }
  f.panel(m, c - 1.4, 25.05, c + 1.4, 26.25, -0.38, DARK)
  const pole = new Part()
  lathe(
    pole.m,
    [0, 0, 0],
    [
      [0.075, 0],
      [0.075, 0.05],
      [0.05, 0.09],
      [0.045, 0.66],
      [0.06, 0.7],
      [0.09, 0.8],
      [0.09, 0.84],
    ],
    10,
    PALE,
  )
  for (let i = 0; i < 4; i++) out.put(pole, f.at((at[i] + at[i + 1]) / 2, 25.1, 0.01))
  f.block(m, c - 1.44, 24.98, c + 1.44, 25.1, 0, 0.12, AGED)
  // side walls, as deep as the dormer
  for (const [g, k] of [
    [left, 'l'],
    [right, 'r'],
  ] as [Face, string][]) {
    m.face([g.at(0, Z.two, -0.02), g.at(deep, Z.two, -0.02), g.at(deep, 28.65, -0.02), g.at(0, 28.65, -0.02)], JOINT)
    blocks(m, g, [0, 23.15, deep, 26.52], [], (_, v) => (v < 24.9 ? 0.7 : 0.25), 'side' + k + f.n[0], { course: 0.3, long: 0.6 })
    blocks(m, g, [0, top, deep, 28.65], [], () => 0.15, 'upper' + k + f.n[0], { course: 0.3, long: 0.6 })
  }
  // parapet in two pieces with a curved gap between, flat roof behind it
  for (const s of [-1, 1]) {
    const piece = half.map(([u, v]): V2 => [c + s * u, v]),
      r = s > 0 ? piece : [...piece].reverse(),
      a = s > 0 ? c + 0.24 : c - h,
      b = s > 0 ? c + h : c - 0.24
    slab(m, f, r, -0.28, 0, PALE, true, TRIM)
    m.face([f.at(a, 27.95, -0.28), f.at(b, 27.95, -0.28), f.at(b, 27.95, -deep), f.at(a, 27.95, -deep)], LEAD)
    const inner = s > 0 ? a : b
    m.face(
      s > 0
        ? [f.at(inner, top, -deep), f.at(inner, top, -0.28), f.at(inner, 27.95, -0.28), f.at(inner, 27.95, -deep)].reverse()
        : [f.at(inner, top, -deep), f.at(inner, top, -0.28), f.at(inner, 27.95, -0.28), f.at(inner, 27.95, -deep)],
      TRIM,
    )
    f.block(m, Math.min(c + s * 0.58, c + s * (h + 0.06)), 28.65, Math.max(c + s * 0.58, c + s * (h + 0.06)), 28.75, -0.34, 0.07, AGED)
    curl(m, f, c + s * 0.66, 27.62, 0.13, 0.06, PALE)
    // shell over an empty niche; the heralds with their trumpets are left out
    const g = s < 0 ? left : right,
      u = s < 0 ? deep - 0.62 : 0.62,
      R = 0.44
    g.block(m, s < 0 ? 0 : 0.28, 28.65, s < 0 ? deep - 0.28 : deep, 28.75, -0.3, 0.06, AGED)
    slab(m, g, [...bend([u, 28.7], [R, R], 0, 180, 12)], -0.28, 0.02, TRIM)
    const shell = 9
    for (let i = 0; i < shell; i++) {
      const a0 = (Math.PI * i) / shell,
        a1 = (Math.PI * (i + 1)) / shell,
        am = (a0 + a1) / 2,
        P = (a: number, q: number, d: number) => g.at(u + Math.cos(a) * q, 28.7 + Math.sin(a) * q, d)
      m.paint(PALE)
      m.face([P(a0, 0.06, 0.03), P(a0, R * 0.8, 0.03), P(am, R * 0.86, 0.09)])
      m.face([P(a0, 0.06, 0.03), P(am, R * 0.86, 0.09), P(a1, R * 0.8, 0.03)])
    }
    g.panel(m, u - 0.32, 27.75, u + 0.32, 28.7, 0.025, AGED)
    for (const q of [-0.4, 0.4]) g.block(m, u + q - 0.07, 27.7, u + q + 0.07, 28.72, 0, 0.08, PALE)
    g.block(m, u - 0.5, 27.56, u + 0.5, 27.72, 0, 0.26, AGED)
  }
  // cornice on three sides, with a plain copper spout in the gap
  const w = (u: number, d: number): V2 => [f.at(u, 0, d)[0], f.at(u, 0, d)[1]]
  cornice(
    m,
    [w(c - h, -deep), w(c - h, 0), w(c + h, 0), w(c + h, -deep)],
    [
      [0, -0.42],
      [0.06, -0.4],
      [0.06, -0.24],
      [0.12, -0.2],
      [0.12, -0.14],
      [0.2, -0.06],
      [0.22, 0],
      [0, 0.08],
    ],
    top,
  )
  m.face([f.at(c - 0.24, 27.0, -0.02), f.at(c + 0.24, 27.0, -0.02), f.at(c + 0.24, 27.0, -deep), f.at(c - 0.24, 27.0, -deep)], LEAD)
  tube(m, [f.at(c, 27.08, -0.4), f.at(c, 27.08, 0.3), f.at(c, 26.98, 1.0)], 0.07, 8, { mat: 'metal', tint: '#5f8f7e' })
}

export function gables(out: Part, fine: boolean) {
  const m = out.m,
    y0 = -HY + 0.45,
    y1 = HY - 0.4,
    x = 3.45,
    foot = Z.two + 0.05
  westGable(out, fine)
  eastGable(out, fine)
  for (const f of [SOUTH, NORTH]) dormer(out, f, fine)
  // saddle roof between the gables
  for (const s of [-1, 1]) {
    const a: [number, number] = s > 0 ? [y0, y1] : [y1, y0]
    m.face(
      [
        [s * x, a[0], foot],
        [s * x, a[1], foot],
        [0, a[1], Z.ridge],
        [0, a[0], Z.ridge],
      ],
      COPPER,
    )
  }
  m.face(
    [
      [-HX, -HY, Z.two],
      [HX, -HY, Z.two],
      [HX, HY, Z.two],
      [-HX, HY, Z.two],
    ].map(q => [q[0], q[1], Z.two - 0.01] as [number, number, number]),
    fine ? LEAD : FAR.dark,
  )
  for (const s of [-1, 1])
    for (const [a, b] of [
      [-HY + 0.52, -1.92 - 0.02],
      [1.92 + 0.02, HY - 0.5],
    ]) {
      const p: V2[] =
        s > 0
          ? [
              [HX - 0.14, a],
              [HX - 0.14, b],
            ]
          : [
              [-HX + 0.14, b],
              [-HX + 0.14, a],
            ]
      if (fine) balustrade(out, p, Z.two + 0.08, { h: 1.14, p: TRIM })
      else box(m, [p[0][0], (a + b) / 2, Z.two], 0.2, b - a, 1.2, 0, FAR.mixed)
    }
  box(out.hit, [0, 0, Z.two], HX * 2, HY * 2, 4, 0)
}
