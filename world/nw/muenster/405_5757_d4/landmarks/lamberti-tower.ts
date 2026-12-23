// The west tower of St. Lamberti (1887–1898): a square lower part with the great portal niche, an eight-sided open belfry between
// four clusters of pinnacles, and the pierced spire. Origin: the middle of the tower; x runs along the church to the choir, y to the north.
import { front, GOLD } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import { unit, type Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, sweep, tube } from '../../../../../kit/shapes.ts'
import {
  apex,
  BASE,
  CARVED,
  circle,
  churchStone,
  cone,
  coursed,
  crocket,
  DARK,
  DUSK,
  finial,
  foil,
  gargoyle,
  grow,
  hood,
  jamb,
  LEAD,
  leafRow,
  lightHead,
  loft,
  OAK,
  outer,
  outline,
  parapet,
  petal,
  pinnacle,
  rect,
  rib,
  ringOf,
  SPIRE,
  stones,
  toned,
  TOWER,
  towerStone,
  traceryWindow,
  TRIM,
  type Arch,
  type TraceryWindow,
} from './lamberti-gothic.ts'

// The tower is not one colour: rain has washed the shafts, the recesses are nearly black, single stones have been renewed.
const WASHED: Paint = { mat: 'dressed', tint: '#6e675c' },
  SHADE: Paint = { mat: 'dressed', tint: '#45413a' }
/** From far away the many small shadows are missing, so the plain faces there are a little darker. */
const FAR = 0.86
/** Upright pier: stone by stone near, plain from far away. */
const pier = (m: Mesh, a: readonly V2[], z0: number, b: readonly V2[], z1: number, p: Paint, fine: boolean, seed = '') =>
  fine ? coursed(m, a, z0, b, z1, p, `${seed} ${a[0]} ${z0}`, p === TOWER ? towerStone : undefined) : loft(m, a, z0, b, z1, toned(p, FAR))
const T8 = Math.tan(Math.PI / 8),
  C8 = Math.cos(Math.PI / 8),
  TURN = Math.PI / 4
const octagon = (a: number): V2[] =>
  Array.from({ length: 8 }, (_, i): V2 => {
    const k = (i - 0.5) * TURN - Math.PI / 2
    return [(Math.cos(k) * a) / C8, (Math.sin(k) * a) / C8]
  })
const lid = (m: Mesh, r: readonly V2[], z: number, p: Paint, down = false) => {
  const q = r.map(([x, y]): V3 => [x, y, z])
  m.face(down ? q.reverse() : q, p)
}

// ---- the spire -------------------------------------------------------------------------------------------------------------
const FOOT = 54.85,
  LEAN = 0.1275
/** Distance of the spire's sides from its axis. */
const side = (z: number) => 3.62 - LEAN * (z - 55)
/** Half the width of the stone that covers a corner. */
const cover = (z: number) => (z < 72 ? 0.42 - (z - 55) * 0.0042 : 0.349 - (z - 72) * 0.006)

function spireEdge(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    cut = (z: number): V2[] => {
      const R = side(z) / C8,
        w = cover(z),
        c = 0.924 * w,
        y = -R + 0.383 * w
      return fine
        ? [
            [-0.12, -R - 0.13],
            [0.12, -R - 0.13],
            [0.17, -R - 0.02],
            [c * 0.62, y - 0.16],
            [c, y - 0.08],
            [c, y + 0.08],
            [c * 0.62, y + 0.34],
            [-c * 0.62, y + 0.34],
            [-c, y + 0.08],
            [-c, y - 0.08],
            [-c * 0.62, y - 0.16],
            [-0.17, -R - 0.02],
          ]
        : [
            [0, -R - 0.12],
            [c, y - 0.04],
            [0, y + 0.3],
            [-c, y - 0.04],
          ]
    }
  loft(m, cut(52.1), 52.1, cut(72), 72, SPIRE)
  loft(m, cut(72), 72, cut(80.2), 80.2, SPIRE)
  const up = unit([0, LEAN, 1]),
    away = unit([0, -1, LEAN])
  for (let i = 0; i < 22; i++) {
    if (!fine && i % 2) continue
    const z = 56.05 + i * 1.085
    crocket(m, [0, -side(z) / C8 - 0.1, z], away, up, z > 70 ? 0.36 : 0.42, fine)
  }
  return p
}
function spireSide(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    c = 1 / Math.hypot(1, LEAN),
    F = new Face([0, -side(FOOT), FOOT], [0, -c, LEAN * c], [1, 0, 0]),
    V = (z: number) => (z - FOOT) / c,
    half = (z: number) => side(z) * T8 - cover(z) + 0.05,
    back = -0.34
  m.paint(SPIRE)
  // the closed foot behind the upper gallery
  const w0 = side(52.1) * T8,
    w1 = side(FOOT) * T8
  m.face([F.at(-w0, V(52.1)), F.at(w0, V(52.1)), F.at(w1, 0), F.at(-w1, 0)])
  m.face([F.at(-w1, 0, 0), F.at(w1, 0, 0), F.at(w1, 0, back), F.at(-w1, 0, back)])
  // cross pieces
  for (const [a, b] of [
    [56.97, 57.33],
    [60.65, 60.97],
    [62.57, 62.9],
    [65.42, 65.74],
    [66.98, 67.2],
    [69.72, 69.95],
    [70.9, 71.12],
  ]) {
    const u0 = half(a) + 0.06,
      u1 = half(b) + 0.06,
      va = V(a),
      vb = V(b),
      e = fine ? 0.05 : 0
    m.face([F.at(-u0, va, e), F.at(u0, va, e), F.at(u1, vb - e, e), F.at(-u1, vb - e, e)])
    if (fine) m.face([F.at(-u1, vb - e, e), F.at(u1, vb - e, e), F.at(u1, vb + e * 2, back), F.at(-u1, vb + e * 2, back)])
    m.face([F.at(u0, va, back), F.at(-u0, va, back), F.at(-u1, vb, back), F.at(u1, vb, back)])
    m.face([F.at(-u0, va, back), F.at(u0, va, back), F.at(u0, va, e), F.at(-u0, va, e)])
  }
  const t = 0.24,
    d = -0.03,
    r = (line: V2[], w: number, closed = false, thin = true) => rib(m, F, line, w * 1.5, d, t, { closed, both: true, thin, flat: !fine }),
    n = fine ? 1 : 0.36,
    ring = (z: number, R: number, w: number, k = 18) => r(circle(0, V(z), R, Math.round(k * n)), w, true),
    lights = (z0: number, z1: number, w: number) => {
      // two lights with cusped heads
      const hw = half((z0 + z1) / 2)
      r(
        [
          [0, V(z0)],
          [0, V(z1)],
        ],
        w * 1.3,
        false,
        false,
      )
      if (fine)
        for (const s of [-1, 1]) {
          r(lightHead((s * hw) / 2, V(z1) - hw * 0.35, hw, 4), w)
          r(
            [
              [s * 0.05, V(z0) + 0.02],
              [s * hw * 0.3, V(z0) + 0.2],
              [s * hw * 0.5, V(z0) + 0.02],
              [s * hw * 0.7, V(z0) + 0.2],
              [s * hw * 0.98, V(z0) + 0.02],
            ],
            w * 0.8,
          )
        }
    }
  // moulded frame along both edges of the openings
  if (fine)
    for (const s of [-1, 1])
      rib(
        m,
        F,
        [
          [s * (half(54.9) - 0.09), V(54.9)],
          [s * (half(71) - 0.07), V(71)],
        ],
        0.17,
        d,
        t,
        { both: true, thin: true },
      )
  ring(55.92, 1.02, 0.13)
  if (fine) {
    r(foil(0, V(55.92), 0.98, 6, 90, 4), 0.1, true)
    ring(55.92, 0.34, 0.12, 10)
  } else ring(55.92, 0.5, 0.2, 10)
  lights(57.33, 59.0, 0.1)
  ring(59.76, 0.84, 0.12)
  if (fine) {
    r(foil(0, V(59.76), 0.8, 4, 90, 4), 0.08, true)
    r(petal(0, V(59.2), 1.1, 90, 0.3), 0.07)
  }
  ring(61.77, 0.76, 0.12, 16)
  if (fine) r(foil(0, V(61.77), 0.72, 4, 45, 4), 0.09, true)
  for (const s of [-1, 1])
    r(
      [
        [s * 0.5, V(61.77) - 0.5],
        [-s * 0.5, V(61.77) + 0.5],
      ],
      0.1,
    )
  lights(62.9, 64.15, 0.085)
  ring(64.75, 0.62, 0.1, 14)
  // the S-shaped swing
  r(
    Array.from({ length: fine ? 9 : 4 }, (_, i): V2 => {
      const k = i / (fine ? 8 : 3) - 0.5
      return [Math.sin(k * Math.PI * 2) * 0.3, V(64.75) + k * 1.16]
    }),
    0.09,
  )
  for (const [x, z] of [
    [0, 66.66],
    [-0.27, 66.1],
    [0.27, 66.1],
  ])
    if (fine) r(circle(x, V(z), 0.26, 10), 0.08, true)
    else r(circle(x * 1.1, V(z), 0.24, 4), 0.09, true)
  if (fine) {
    r(lightHead(0, V(68.55), 0.86, 5), 0.09)
    r(
      [
        [0, V(69.1)],
        [0, V(69.75)],
      ],
      0.07,
    )
    for (const s of [-1, 1])
      r(
        [
          [0, V(69.2)],
          [s * 0.2, V(69.45)],
          [s * 0.4, V(69.72)],
        ],
        0.07,
      )
    r(foil(0, V(70.42), 0.39, 4, 90, 4), 0.08, true)
    r(
      lightHead(0, V(71.5), 0.42, 3).map(q => [q[0], 2 * V(71.5) - q[1]] as V2),
      0.06,
    )
  } else
    r(
      [
        [-0.42, V(68.5)],
        [0, V(69.2)],
        [0.42, V(68.5)],
      ],
      0.1,
    )
  return p
}
function crown(out: Part, fine: boolean) {
  const m = out.m,
    n = fine ? 8 : 4
  cone(m, 0, 0, 78, 0.52, 80.15, 0.4, SPIRE, n)
  cone(m, 0, 0, 80.05, 0.42, 80.38, 0.76, SPIRE, n)
  cone(m, 0, 0, 80.38, 0.76, 80.56, 0.74, SPIRE, n)
  cone(m, 0, 0, 80.56, 0.74, 80.75, 0.42, SPIRE, n)
  cone(m, 0, 0, 80.7, 0.4, 84.05, 0.27, SPIRE, n)
  cone(m, 0, 0, 84.05, 0.32, 84.3, 0.33, SPIRE, n)
  cone(m, 0, 0, 84.3, 0.33, 84.5, 0, SPIRE, n)
  for (const [z, s, k] of [
    [81.85, 0.78, fine ? 8 : 4],
    [83.1, 0.46, fine ? 8 : 4],
  ])
    for (let i = 0; i < k; i++) {
      const a = (i / k) * Math.PI * 2,
        q = i % 2 && fine ? 0.72 : 1
      crocket(m, [Math.cos(a) * 0.3, Math.sin(a) * 0.3, z], [Math.cos(a), Math.sin(a), 0], [0, 0, 1], s * q, fine)
    }
  tube(
    m,
    [
      [0, 0, 84.4],
      [0, 0, 85.36],
    ],
    0.035,
    fine ? 6 : 3,
    GOLD,
  )
}

// ---- the belfry ------------------------------------------------------------------------------------------------------------
const A = 4.42, // from the axis to the outer face of a side
  IN = 0.75 // thickness of the wall
const OPEN: Arch = { w: 2.62, sill: 39, spring: 46.95, r: 2.42 }
const BLIND: Arch = { w: 2.3, sill: 35.05, spring: 37.4, r: 1.55 }

/** One of the eight sides, looking to −y. */
function belfrySide(kind: 'clock' | 'louvre' | 'plain', fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, -A, 0], [0, -1, 0]),
    g = new Face([0, -A + IN, 0], [0, 1, 0]),
    w = A * T8,
    wi = (A - IN) * T8,
    splay = 0.3,
    n = fine ? 6 : 2,
    clear: Arch = { ...OPEN, w: OPEN.w - 2 * splay, r: OPEN.r - splay },
    hole = [outline(OPEN, 0, n).map(q => f.at(q[0], q[1]))]
  if (fine && kind !== 'clock') hole.push(outline(BLIND, 0, n).map(q => f.at(q[0], q[1])))
  m.face([f.at(-w, 32), f.at(w, 32), f.at(w, 51.6), f.at(-w, 51.6)], SHADE, hole)
  if (fine)
    stones(
      m,
      f,
      [-w, 32, w, 51],
      kind,
      r => (r < 0.22 ? toned(SHADE, 0.7) : r < 0.4 ? toned(SHADE, 1.35) : r < 0.48 ? toned(SHADE, 1.8) : undefined),
      [outline(OPEN), ...(kind === 'clock' ? [] : [outline(BLIND)])],
    )
  m.face([g.at(-wi, 38.8), g.at(wi, 38.8), g.at(wi, 51.6), g.at(-wi, 51.6)], DUSK, [outline(clear, 0, n).map(q => g.at(q[0], q[1]))])
  jamb(
    m,
    f,
    0,
    0,
    OPEN,
    fine
      ? [
          [0, 0],
          [0.02, 0.05],
          [0.07, 0.05],
          [0.09, -0.1],
          [0.17, -0.14],
          [0.19, -0.3],
          [0.3, -0.38],
          [0.3, -IN],
        ]
      : [
          [0, 0],
          [0.3, -0.38],
          [0.3, -IN],
        ],
    TOWER,
    n,
  )
  const cw = clear.w,
    lw = cw / 3,
    d = -0.36,
    t = 0.2
  m.face([f.at(-OPEN.w / 2, 39, 0.05), f.at(OPEN.w / 2, 39, 0.05), f.at(cw / 2, 39.2, -IN), f.at(-cw / 2, 39.2, -IN)])
  for (const s of [-1, 1])
    rib(
      m,
      f,
      [
        [(s * lw) / 2, 39.1],
        [(s * lw) / 2, 46.7],
      ],
      fine ? 0.12 : 0.16,
      d,
      t,
      { both: true, flat: !fine, p: DUSK },
    )
  if (!fine) rib(m, f, circle(0, 47.75, 0.62, 6), 0.14, d, t, { flat: true, closed: true })
  else {
    for (let i = -1; i <= 1; i++) rib(m, f, lightHead(i * lw, 46.45, lw, 3), 0.09, d, t, { both: true, thin: true })
    // three round trefoils, one over two
    for (const [x, z] of [
      [0, 48.3],
      [-0.5, 47.33],
      [0.5, 47.33],
    ]) {
      rib(m, f, circle(x, z, 0.5, 12), 0.09, d, t, { both: true, thin: true, closed: true })
      rib(m, f, foil(x, z, 0.44, 3, z > 48 ? 90 : 30, 4), 0.055, d - 0.02, 0.15, { both: true, thin: true, closed: true })
    }
    // iron bars, and the grille at the foot
    for (let z = 41.05; z < 46.7; z += 1.07)
      rib(
        m,
        f,
        [
          [-cw / 2, z],
          [cw / 2, z],
        ],
        0.045,
        d - 0.05,
        0.05,
        { both: true, thin: true, p: LEAD },
      )
    for (const z of [39.95, 39.3])
      rib(
        m,
        f,
        [
          [-cw / 2, z],
          [cw / 2, z],
        ],
        0.045,
        d - 0.05,
        0.05,
        { both: true, thin: true },
      )
    for (let x = -cw / 2 + 0.1; x < cw / 2; x += 0.16)
      rib(
        m,
        f,
        [
          [x, 39.15],
          [x, 39.95],
        ],
        0.03,
        d - 0.06,
        0.03,
        { both: true, thin: true },
      )
    hood(p, f, 0, 0, OPEN, { up: 0.75, from: 0.2, e: 0.2, s: 0.34, fin: 1.25, p: DUSK }, fine)
    // little blind arches left and right of the point
    for (const s of [-1, 1])
      for (const q of [0.72, 1.3])
        rib(
          m,
          f,
          outline({ w: 0.5, sill: 49.85 - (q > 1 ? 0.5 : 0), spring: 50.55, r: 0.42 }, 0, 3).map(k => [k[0] + s * q, k[1]] as V2),
          0.07,
          0.06,
          0.06,
          { thin: true, p: DUSK },
        )
    leafRow(m, f, -w + 0.3, w - 0.3, 51.2, 0, 0.13, DUSK)
    // sill course between the two storeys
    f.block(m, -w, 38.55, w, 38.75, 0, 0.1, TOWER)
    m.face([f.at(-w, 38.75, 0.1), f.at(w, 38.75, 0.1), f.at(w, 38.95, 0), f.at(-w, 38.95, 0)])
    f.block(m, -w, 34.2, w, 34.95, 0, 0.12, TOWER)
  }
  if (kind !== 'clock' && fine) {
    // slatted openings of the bell chamber
    jamb(
      m,
      f,
      0,
      0,
      BLIND,
      [
        [0, 0],
        [0.1, -0.05],
        [0.18, -0.3],
        [0.18, -0.5],
      ],
      TOWER,
      n,
    )
    const bw = BLIND.w - 0.36,
      b3 = bw / 3
    m.face(
      [...outline(BLIND, 0.17, 4)].reverse().map(q => f.at(q[0], q[1], -0.42)),
      DARK,
    )
    m.face(
      [f.at(-BLIND.w / 2, 35.05, 0.02), f.at(BLIND.w / 2, 35.05, 0.02), f.at(BLIND.w / 2, 35.2, -0.45), f.at(-BLIND.w / 2, 35.2, -0.45)],
      TOWER,
    )
    for (const s of [-1, 1])
      rib(
        m,
        f,
        [
          [(s * b3) / 2, 35.1],
          [(s * b3) / 2, apex(BLIND) - 0.75],
        ],
        0.1,
        -0.18,
        0.2,
        { p: DUSK },
      )
    for (let i = -1; i <= 1; i++) rib(m, f, lightHead(i * b3, 37.5, b3, 3), 0.08, -0.18, 0.18, { thin: true })
    if (kind === 'louvre')
      for (let z = 35.3; z < 37.5; z += 0.34)
        m.face([f.at(-bw / 2, z, -0.24), f.at(bw / 2, z, -0.24), f.at(bw / 2, z + 0.3, -0.42), f.at(-bw / 2, z + 0.3, -0.42)], {
          mat: 'wood',
          tint: '#7a6650',
        })
  }
  if (kind !== 'clock' && !fine)
    m.face(
      [...outline(BLIND, 0.12, 2)].reverse().map(q => f.at(q[0], q[1], 0.04)),
      DARK,
    )
  if (kind === 'clock') {
    f.panel(m, -1.36, 34.9, 1.36, 38.1, 0.03, { mat: 'plain', tint: '#100f0e' })
    if (fine)
      for (let z = 35.1; z < 37.7; z += 0.33)
        m.face([f.at(-1.05, z, 0.14), f.at(1.05, z, 0.14), f.at(1.05, z + 0.2, 0.05), f.at(-1.05, z + 0.2, 0.05)], {
          mat: 'plain',
          tint: '#2a2622',
        })
    p.put(dial(fine), [0, -A - 0.36, 36.42])
  }
  return p
}
/** The clock: gilded rings, broad numerals and hands, without a face behind them. */
const DIAL: Paint = { mat: 'plain', tint: '#e2bd62' }
function dial(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = front(),
    R = 1.45,
    n = fine ? 40 : 12
  rib(m, f, circle(0, 0, R - 0.03, n), 0.075, 0.05, 0.05, { closed: true, p: DIAL })
  rib(m, f, circle(0, 0, R * 0.6, n), 0.055, 0.05, 0.05, { closed: true })
  /** A stroke along the ray at angle `a`, moved sideways by x0 (inner end) and x1 (outer end). */
  const stroke = (a: number, r0: number, r1: number, w0: number, w1: number, x0 = 0, x1 = x0, d = 0.055) => {
    const c = Math.cos(a),
      s = Math.sin(a),
      q = (u: number, v: number) => f.at(u * c + v * s, v * c - u * s, d)
    m.face([q(x0 - w0, r0), q(x0 + w0, r0), q(x1 + w1, r1), q(x1 - w1, r1)], DIAL)
  }
  if (!fine) for (let i = 0; i < 12; i++) stroke((i / 12) * 6.2832, R * 0.6, R, 0.08, 0.12)
  else {
    // Roman numerals, read from the middle; they widen outwards and fill the ring
    const NUM = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
    NUM.forEach((text, i) => {
      const a = (i / 12) * 6.2832,
        r0 = R * 0.63,
        r1 = R * 0.94,
        w = [...text].map(ch => (ch === 'I' ? 0.095 : 0.2)),
        L = w.reduce((x, y) => x + y, 0)
      let x = -L / 2
      ;[...text].forEach((ch, k) => {
        const c = x + w[k] / 2,
          q = (dx0: number, dx1: number, h: number) => stroke(a, r0, r1, h * 0.8, h * 1.15, (c + dx0) * 0.86, (c + dx1) * 1.12)
        if (ch === 'I') q(0, 0, 0.033)
        if (ch === 'V') {
          q(0.01, -0.065, 0.034)
          q(0, 0.065, 0.02)
        }
        if (ch === 'X') {
          q(0.065, -0.065, 0.036)
          q(-0.065, 0.065, 0.018)
        }
        x += w[k]
      })
      // a small lozenge between two numerals
      stroke(a + 0.2618, R * 0.66, R * 0.76, 0.004, 0.05)
      stroke(a + 0.2618, R * 0.76, R * 0.9, 0.05, 0.004)
    })
    // iron cross that carries the hands
    for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) stroke(a, 0.05, R * 0.6, 0.02, 0.02, 0, 0, 0.03)
  }
  // ten past ten; the short hand ends in a sun at its tail
  const hand = (a: number, r: number, w: number, d: number) => {
    stroke(a, -0.1, r * 0.72, w * 0.7, w, 0, 0, d)
    stroke(a, r * 0.72, r * 0.8, w, w * 2.2, 0, 0, d)
    stroke(a, r * 0.8, r, w * 2.2, 0.006, 0, 0, d)
    stroke(a + Math.PI, 0, 0.42, w * 0.8, w * 0.8, 0, 0, d)
  }
  hand(1.047, R * 0.92, 0.04, 0.1)
  hand(5.32, R * 0.62, 0.05, 0.085)
  if (fine) {
    const o: V2 = [Math.sin(5.32 + Math.PI) * 0.46, Math.cos(5.32 + Math.PI) * 0.46]
    m.face(
      [...circle(o[0], o[1], 0.15, 12)].reverse().map(q => f.at(q[0], q[1], 0.09)),
      DIAL,
    )
  }
  return p
}
/** Iron cage, 0.78 m square and 1.9 m high, hanging from its bow. Origin: the hook. The three of 1536 have hung on this tower since 1898. */
function cage(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    IRON: Paint = { mat: 'paint', tint: '#8f8b80' },
    r = 0.39,
    top = -0.55,
    bot = -2.42,
    k = fine ? 5 : 2,
    rows = fine ? 11 : 4,
    w = fine ? 0.032 : 0.06
  for (const n of [
    [0, -1, 0],
    [1, 0, 0],
    [0, 1, 0],
    [-1, 0, 0],
  ] as V3[]) {
    const F = new Face([n[0] * r, n[1] * r, 0], n)
    for (let i = 0; i <= k; i++)
      rib(
        m,
        F,
        [
          [-r + (2 * r * i) / k, bot],
          [-r + (2 * r * i) / k, top],
        ],
        i % k ? w : w * 1.5,
        w / 2,
        w,
        { both: true, thin: true, p: IRON },
      )
    for (let i = 0; i <= rows; i++)
      rib(
        m,
        F,
        [
          [-r, bot + ((top - bot) * i) / rows],
          [r, bot + ((top - bot) * i) / rows],
        ],
        i % rows ? w : w * 1.6,
        w / 2,
        w,
        { both: true, thin: true },
      )
  }
  for (const [x, y] of [
    [-r, -r],
    [r, -r],
    [r, r],
    [-r, r],
  ])
    tube(
      m,
      [
        [x, y, top],
        [x * 0.75, y * 0.75, top + 0.32],
        [0, 0, top + 0.52],
      ],
      w * 0.5,
      fine ? 4 : 3,
      IRON,
    )
  if (!fine) lidAt(m, r, bot, IRON)
  else {
    // the floor is a grille too, one looks into the cages from below
    const F = new Face([0, 0, bot], [0, 0, -1], [1, 0, 0])
    for (let i = 1; i < 6; i++) {
      const q = -r + (r * i) / 3
      for (const line of [
        [
          [q, -r],
          [q, r],
        ],
        [
          [-r, q],
          [r, q],
        ],
      ] as V2[][])
        rib(m, F, line, w, w / 2, w, { both: true, thin: true, p: IRON })
    }
  }
  tube(
    m,
    [
      [0, 0, top + 0.5],
      [0, 0.1, 0.9],
    ],
    0.02,
    3,
    IRON,
  )
  return p
}
const lidAt = (m: Mesh, r: number, z: number, p: Paint) => {
  lid(m, rect(-r, -r, r, r), z + 0.02, p)
  lid(m, rect(-r, -r, r, r), z, p, true)
}

/** The post on a corner of the octagon, with the pinnacle that stands on the upper gallery. Its outside looks to −y. */
function belfryPost(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    R = A / C8,
    cut = (w: number, d: number): V2[] => [
      [-w * 0.45, -R - d],
      [w * 0.45, -R - d],
      [w, -R + 0.05 - d * 0.35],
      [w, -R + 0.42],
      [-w, -R + 0.42],
      [-w, -R + 0.05 - d * 0.35],
    ]
  pier(m, cut(0.45, 0.34), 32, cut(0.45, 0.34), 38.6, WASHED, fine, 'post')
  loft(m, cut(0.45, 0.34), 38.6, cut(0.36, 0.24), 38.95, DUSK)
  pier(m, cut(0.36, 0.24), 38.95, cut(0.36, 0.24), 51.4, WASHED, fine, 'post')
  if (fine) {
    p.put(pinnacle({ w: 0.62, h: 1.4, post: 0.5, p: DUSK }, true), [0, -R - 0.2, 47.4])
    p.put(pinnacle({ w: 0.5, h: 5.6, post: 2.75, p: DUSK }, true), [0, -R + 0.02, 51.55])
    // a beast leans out under the gallery on every corner
    gargoyle(m, [0, -R - 0.1, 51.35], [0, -1], 1.15, DUSK)
  } else p.put(pinnacle({ w: 0.55, h: 5.6, post: 2.75, p: DUSK }, false), [0, -R + 0.02, 51.55])
  return p
}
/** Upper gallery along one side of the octagon. */
function upperGallery(fine: boolean): Part {
  const p = new Part(),
    a = 4.56,
    w = a * T8,
    f = new Face([0, -a, 51.9], [0, -1, 0])
  if (!fine) {
    f.block(p.m, -w, 0, w, 1.25, -0.16, 0.06, DUSK)
    p.m.face([f.at(w, 0, -0.16), f.at(-w, 0, -0.16), f.at(-w, 1.25, -0.16), f.at(w, 1.25, -0.16)])
    return p
  }
  for (const [v0, v1, d] of [
    [0, 0.12, 0.08],
    [1.1, 1.28, 0.13],
  ]) {
    f.block(p.m, -w, v0, w, v1, -0.2, d, DUSK)
    p.m.face([f.at(w, v0, -0.2), f.at(-w, v0, -0.2), f.at(-w, v1, -0.2), f.at(w, v1, -0.2)])
  }
  const n = 4,
    s = (2 * (w - 0.36)) / n
  for (let i = 0; i < n; i++) {
    const u = -w + 0.36 + (i + 0.5) * s
    for (const z of [1, -1]) {
      rib(p.m, f, petal(u + (z * s) / 4, 0.61, 0.5, z * 70, 0.34, -0.3 * z), 0.07, 0, 0.14, { both: true, thin: true, p: DUSK })
      rib(p.m, f, petal(u + (z * s) / 4, 0.61, 0.5, z * 70 + 180, 0.34, -0.3 * z), 0.07, 0, 0.14, { both: true, thin: true })
    }
    rib(
      p.m,
      f,
      [
        [u - s / 2, 0.1],
        [u - s / 2, 1.12],
      ],
      0.09,
      0.02,
      0.16,
      { both: true, thin: true },
    )
    p.on(f, finial(0.5, DUSK, fine), u, 1.26, -0.03)
  }
  return p
}

/** One of the four clusters of pinnacles round the belfry, here the one at −x, −y. Every turn of 90 degrees gives the next. */
function cluster(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    pin = (x: number, y: number, z0: number, w: number, post: number, h: number, gap = 0.28, stone = TOWER) => {
      p.put(pinnacle({ w, h: h - z0, post: post - z0, p: stone, q: DUSK, gap }, fine), [-x, -y, z0])
    },
    core = (x: number, y: number, s: number, z0: number, z1: number, k: number) => {
      const r = rect(-x - s / 2, -y - s / 2, -x + s / 2, -y + s / 2)
      pier(m, r, z0, r, z1, SHADE, fine, 'core')
      loft(m, r, z1, grow(r, -s * k), z1 + s * 0.55, DUSK, true)
    }
  core(4.4, 4.4, 1.4, 32, 41.9, 0.2)
  core(4.1, 4.1, 0.95, 41.5, 46.6, 0.16)
  pin(3.88, 3.88, 38, 0.76, 50.1, 54.4, 0.32, WASHED)
  if (!fine) {
    pin(4.25, 4.25, 45.5, 0.8, 47.3, 51.75)
    for (const [x, y, z0, z1, h] of [
      [4.82, 3.7, 38, 42.3, 45.35],
      [3.7, 4.82, 38, 42.3, 45.35],
      [4.82, 4.82, 38, 42.3, 45.35],
      [5.12, 3.7, 32.4, 37.9, 40.85],
      [3.7, 5.12, 32.4, 37.9, 40.85],
      [5.12, 5.12, 32.4, 37.9, 40.85],
    ])
      pin(x, y, z0, 0.56, z1, h)
  } else {
    // rings of slim shafts, each ring lower and further out than the one before
    pin(4.34, 4.34, 38, 0.58, 47.1, 51.7)
    for (const [x, y] of [
      [4.42, 3.58],
      [3.58, 4.42],
    ])
      pin(x, y, 38, 0.48, 46.2, 49.6)
    for (const [x, y, k] of [
      [4.84, 3.6, 0],
      [4.84, 4.22, 0.5],
      [4.84, 4.84, 0],
      [4.22, 4.84, 0.5],
      [3.6, 4.84, 0],
    ])
      pin(x, y, 38, 0.47, 42.3 + k, 45.4 - k * 0.6, 0.28, k ? WASHED : TOWER)
    for (const [x, y, k] of [
      [5.14, 3.62, 0],
      [5.14, 4.38, 0.7],
      [5.14, 5.14, 0],
      [4.38, 5.14, 0.7],
      [3.62, 5.14, 0],
    ])
      pin(x, y, 32.4, 0.46, 37.9 + k, 40.8 + k * 0.4, 0.28, k ? TOWER : WASHED)
    for (const [x, y] of [
      [5.32, 4.0],
      [4.0, 5.32],
      [5.32, 4.76],
      [4.76, 5.32],
    ])
      pin(x, y, 32.4, 0.36, 34, 36.4)
  }
  gargoyle(m, [-4.05, -4.05, 51], [-1, -1], 1.25, DUSK)
  // the curved struts that lean from the cluster against the octagon, with the dark passage below them
  for (const mirror of [false, true]) {
    const at = (u: number, z: number, d: number): V3 => (mirror ? [-4.5 + d, -u, z] : [-u, -4.5 + d, z]),
      N = fine ? 6 : 2,
      low = Array.from({ length: N + 1 }, (_, i): V2 => {
        const a = (i / N) * (Math.PI / 2)
        return [2.0 + 1.45 * Math.cos(a), 36.8 + 1.85 * Math.sin(a)]
      }),
      high = Array.from({ length: N + 1 }, (_, i): V2 => {
        const t = i / N
        return [3.5 - 1.42 * t, 38.4 + 0.65 * t + 1.7 * t * t * t]
      })
    for (let i = 0; i < N; i++)
      for (const [d, sign] of [
        [-0.18, 1],
        [0.2, -1],
      ]) {
        const q = [
          at(low[i][0], low[i][1], d),
          at(low[i + 1][0], low[i + 1][1], d),
          at(high[i + 1][0], high[i + 1][1], d),
          at(high[i][0], high[i][1], d),
        ]
        m.face(sign > 0 !== mirror ? q : q.reverse(), TOWER)
      }
    for (let i = 0; i < N; i++) {
      const up = [
          at(high[i][0], high[i][1], -0.24),
          at(high[i + 1][0], high[i + 1][1], -0.24),
          at(high[i + 1][0], high[i + 1][1], 0.24),
          at(high[i][0], high[i][1], 0.24),
        ],
        dn = [
          at(low[i][0], low[i][1], 0.2),
          at(low[i + 1][0], low[i + 1][1], 0.2),
          at(low[i + 1][0], low[i + 1][1], -0.18),
          at(low[i][0], low[i][1], -0.18),
        ]
      m.face(mirror ? up.reverse() : up, DUSK)
      m.face(mirror ? dn.reverse() : dn, TOWER)
      if (fine) {
        const a = high[i],
          b = high[i + 1],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          tx = -(b[0] - a[0]) / l,
          tz = (b[1] - a[1]) / l,
          dir = (x: number, z: number): V3 => (mirror ? [0, x, z] : [x, 0, z])
        crocket(m, at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0), dir(-tz, tx), dir(tx, tz), 0.26)
      }
    }
  }
  return p
}

// ---- the lower tower -------------------------------------------------------------------------------------------------------
/** Outer line of the great niche in the west front. */
const NICHE: Arch = { w: 7.1, sill: -0.6, spring: 14.2, r: 5.55 }
const XF = -6.85, // plane of the front
  XB = -5.5 // back of the niche
const TALL: TraceryWindow = {
  w: 1.35,
  h: 6.9,
  lights: 2,
  splay: 0.32,
  deep: 0.45,
  k: 0.9,
  head: 'foils',
  hood: 0.75,
  stone: TOWER,
  carved: DUSK,
  fin: 1.1,
}
const DUST: Paint = { mat: 'stone', tint: '#968a74' }, // the inside of the niche, sheltered from the rain
  DUSTY: Paint = { mat: 'dressed', tint: '#968a74' }
const GREAT: TraceryWindow = { w: 3.9, h: 8.6, lights: 4, splay: 0.35, deep: 0.3, k: 0.86, head: 'star', stone: DUST, carved: CARVED }
const FLOOR = 1.25
const WORN: Paint = { mat: 'dressed', tint: '#7d7464' } // lower tower, dark with age but not as black as the top

function westFront(out: Part, fine: boolean) {
  const m = out.m,
    f = new Face([XF, 0, 0], [-1, 0, 0]), // u runs to the south, so to −y
    b = new Face([XB, 0, 0], [-1, 0, 0]),
    n = fine ? 10 : 3
  m.face([f.at(-5.75, -0.8), f.at(5.75, -0.8), f.at(5.75, 20.6), f.at(-5.75, 20.6)], TOWER, [
    outline(NICHE, 0, n).map(q => f.at(q[0], Math.max(-0.79, q[1]))),
  ])
  if (fine) stones(m, f, [-4.2, 4, 4.2, 20.4], 'west front', towerStone, [outline(NICHE)])
  jamb(
    m,
    f,
    0,
    0,
    NICHE,
    fine
      ? [
          [0, 0],
          [0.02, 0.06],
          [0.1, 0.06],
          [0.14, -0.12],
          [0.27, -0.16],
          [0.3, -0.36],
          [0.42, -0.34],
          [0.46, -0.58],
          [0.6, -0.6],
          [0.63, -0.82],
          [0.75, -0.8],
          [0.8, -1.05],
          [0.92, -1.08],
          [0.95, XF - XB],
        ]
      : [
          [0, 0],
          [0.95, XF - XB],
        ],
    { mat: 'stone', tint: '#83796a' },
    n,
  )
  const great = traceryWindow(GREAT, fine),
    inner: Arch = { ...NICHE, w: NICHE.w - 1.9, r: NICHE.r - 0.95 },
    door: Arch = { w: 2.35, sill: 0, spring: 4.0 - FLOOR + 0.9, r: 1.75 },
    doors = [-1.32, 1.32]
  m.face(
    outline(inner, -0.02, n)
      .reverse()
      .map(q => b.at(q[0], Math.max(-0.7, q[1]))),
    DUSTY,
    fine ? [ringOf(outer(GREAT))(b, 0, 9.45), ...doors.map(u => ringOf(door)(b, u, FLOOR))] : [],
  )
  out.on(b, great, 0, 9.45)
  for (const u of doors) {
    if (!fine) {
      b.panel(m, u - 0.62, FLOOR, u + 0.62, FLOOR + 3, 0.04, OAK)
      continue
    }
    jamb(
      m,
      b,
      u,
      FLOOR,
      door,
      [
        [0, 0],
        [0.02, 0.08],
        [0.1, 0.08],
        [0.13, -0.06],
        [0.25, -0.08],
        [0.28, -0.24],
        [0.4, -0.26],
        [0.44, -0.42],
        [0.54, -0.42],
      ],
      DUST,
    )
    const k = new Face(b.at(u, FLOOR, -0.42), [-1, 0, 0])
    doorLeaf(m, k, 1.27, 2.95)
    k.block(m, -0.66, 2.95, 0.66, 3.2, 0, 0.12, DUST)
    m.face(
      [...outline(door, 0.53, 6)].reverse().map(q => k.at(q[0], Math.max(3.15, q[1]), 0.02)),
      { mat: 'mosaic', tint: '#a5823f' },
    )
    hood(out, b, u, FLOOR, door, { up: 0.95, from: 0, e: 0.15, s: 0.3, fin: 1.2 }, fine)
  }
  if (fine) {
    // the openwork rail in front of the great window
    for (const [v0, v1, d] of [
      [9.05, 9.3, 0.28],
      [7.75, 7.9, 0.16],
    ])
      b.block(m, -2.62, v0, 2.62, v1, 0, d, CARVED)
    leafRow(m, b, -2.6, 2.6, 8.98, 0.1, 0.14, CARVED)
    for (let i = 0; i < 12; i++) {
      const u = -2.4 + (i + 0.5) * 0.4
      rib(
        m,
        b,
        outline({ w: 0.36, sill: 7.9, spring: 8.65, r: 0.32 }, 0, 3).map(q => [q[0] + u, q[1]] as V2),
        0.06,
        0.12,
        0.1,
        { thin: true },
      )
      rib(m, b, circle(u, 9.5, 0.17, 8), 0.05, 0.2, 0.08, { both: true, thin: true, closed: true })
    }
    b.block(m, -2.62, 9.7, 2.62, 9.8, 0.1, 0.26, CARVED)
    // consoles and canopies for the saints; the figures themselves are left out
    for (const s of [-1, 1])
      for (const [x, d] of [
        [3.3, 0.12],
        [2.92, 0.62],
      ]) {
        const at: V3 = [XF + d + 0.18, s * (x - 0.02), 0]
        cone(m, at[0], at[1], 2.6, 0.08, 3.0, 0.24, CARVED, 6)
        cone(m, at[0], at[1], 3.0, 0.26, 3.12, 0.26, CARVED, 6)
        lid(m, rect(at[0] - 0.2, at[1] - 0.2, at[0] + 0.2, at[1] + 0.2), 3.12, CARVED)
        out.put(pinnacle({ w: 0.42, h: 1.7, post: 0.32, p: CARVED }, fine), [at[0], at[1], 5.35])
      }
    out.put(pinnacle({ w: 0.34, h: 3.6, post: 2.3, p: CARVED }, fine), [XB - 0.18, 0, 5.2])
    hood(out, f, 0, 0, NICHE, { up: 1.35, from: 0, e: 0.24, s: 0.44, fin: 1.5, p: DUSK }, fine)
  }
  // steps up to the doors
  const S = 5
  for (let i = 0; i < S; i++) {
    const x0 = XF - 1.15 + i * 0.36,
      r = rect(x0, -3.05, XB + 0.05, 3.05)
    if (fine) loft(m, r, -0.6, r, 0.35 + ((i + 1) * (FLOOR - 0.35)) / S, BASE, true)
  }
  if (!fine) box(m, [XF + 0.4, 0, -0.5], 1.8, 6, FLOOR + 0.5, 0, BASE)
  // two handrails in the middle of the steps
  else
    for (const y of [-0.42, 0.42]) {
      const IRON: Paint = { mat: 'paint', tint: '#26282a' }
      tube(
        m,
        [
          [XF + 0.35, y, FLOOR],
          [XF + 0.35, y, FLOOR + 0.95],
          [XF - 1.0, y, 1.4],
          [XF - 1.0, y, 0.3],
        ],
        0.024,
        5,
        IRON,
      )
      tube(
        m,
        [
          [XF + 0.35, y, FLOOR + 0.5],
          [XF - 1.0, y, 0.95],
        ],
        0.018,
        5,
        IRON,
      )
    }
}
/** Plank door of two leaves with iron bands, filling −w/2…w/2 of a face. */
export function doorLeaf(m: Mesh, k: Face, w: number, h: number, p: Paint = OAK) {
  k.panel(m, -w / 2, 0, w / 2, h, 0, p)
  const IRON: Paint = { mat: 'paint', tint: '#1c1c1d' }
  for (let u = -w / 2 + 0.16; u < w / 2 - 0.05; u += 0.16)
    k.block(m, u - 0.008, 0.02, u + 0.008, h - 0.02, 0, 0.012, { mat: 'wood', tint: '#33201a' })
  k.block(m, -0.03, 0, 0.03, h, 0, 0.03, p)
  for (const v of [0.35, h * 0.5, h - 0.4])
    for (const s of [-1, 1])
      k.block(m, Math.min(s * w * 0.06, s * w * 0.49), v - 0.03, Math.max(s * w * 0.06, s * w * 0.49), v + 0.03, 0, 0.03, IRON)
}

/** Buttresses, stair turret and shafts at the south-west (s = −1) or north-west corner (s = 1). */
function westCorner(out: Part, s: number, fine: boolean) {
  const m = out.m,
    R = (x0: number, y0: number, x1: number, y1: number) => rect(x0, Math.min(s * y0, s * y1), x1, Math.max(s * y0, s * y1)),
    step = (r: V2[], z0: number, z1: number, q: V2[], h: number, p: Paint = TOWER) => {
      // a pier, and the sloping stone where it steps back
      pier(m, r, z0, r, z1, p, fine, 'step')
      if (fine) {
        loft(m, r, z1 - 0.1, grow(r, 0.1), z1, DUSK)
        loft(m, grow(r, 0.1), z1, grow(r, 0.1), z1 + 0.1, DUSK)
      }
      loft(m, fine ? grow(r, 0.1) : r, fine ? z1 + 0.1 : z1, q, z1 + h, DUSK)
    }
  const n = s > 0 ? 0.3 : 0, // the northern pier is a little stronger
    w0 = 3.72 - n * 0.9,
    a = R(-8.2 - n, w0, XF + 0.3, 5.72),
    b = R(-7.95 - n, w0 + 0.1, XF + 0.3, 5.62),
    c = R(-7.75 - n * 0.7, w0 + 0.3, XF + 0.3, 5.45),
    d = R(-7.35, w0 + 0.5, XF + 0.3, 5.25)
  step(grow(a, 0.18), -0.8, 1.55, a, 0.25, BASE)
  step(a, 1.5, 3.9, b, 0.75, WORN)
  step(b, 4.2, 12.6, c, 0.7)
  step(c, 13, 17.2, d, 0.8)
  pier(m, d, 17.5, d, 20.6, TOWER, fine)
  // turret with the stairs towards the aisle
  const t = R(-6.55 - n * 1.5, 5.6, -5, 7.3 + n * 0.4),
    t1 = grow(t, -0.18)
  step(grow(t, 0.16), -0.8, 1.55, t, 0.25, BASE)
  step(t, 1.5, 3.9, t1, 0.45, WORN)
  pier(m, t1, 4.2, t1, 20.6, TOWER, fine, 'stairs')
  const neck = R(-6.45, 4.9, -5, 6.2) // between pier and turret
  pier(m, neck, 3, neck, 20.6, TOWER, fine, 'neck')
  if (fine) {
    for (const z of [5.4, 8.2, 11]) box(m, [t1[0][0] + 0.02, s * 6.45, z], 0.12, 0.16, 1.1, 0, DARK)
    // engaged pinnacles on the shoulders of the pier
    const pin = (x: number, y: number, z0: number, w: number, post: number, h: number) =>
      out.put(pinnacle({ w, h: h - z0, post: post - z0, p: TOWER, q: DUSK }, fine), [x, s * y, z0])
    pin(-7.8 - n, 4.72, 13.2, 0.62, 14.9, 18)
    pin(-7.3, 4.2, 17.2, 0.5, 18.4, 21.2)
    pin(-7.3, 5.2, 17.2, 0.5, 18.4, 21.2)
    pin(-6.45, 7.05, 14.2, 0.5, 15.6, 18.6)
    for (const y of [4.2, 5.2])
      rib(m, new Face([-7.95 - n, s * y, 0], [-1, 0, 0]), outline({ w: 0.7, sill: 5, spring: 11.4, r: 0.6 }, 0, 3), 0.08, 0.05, 0.06, {
        thin: true,
        p: DUSK,
      })
    gargoyle(m, [-7.3, s * 5.2, 19.6], [-1, s * 0.5], 1.1, DUSK)
  }
  // second storey: a block with slim shafts round it
  const k = R(-6.15, 3.95, -4.9, 5.45)
  pier(m, k, 20.5, k, 32.6, TOWER, fine, 'block')
  const shaft = (x: number, y: number, w: number, z0: number, post: number, h: number) =>
    out.put(pinnacle({ w, h: h - z0, post: post - z0, p: TOWER, q: DUSK }, fine), [x, s * y, z0])
  shaft(-6.2, 4.1, 0.58, 20.8, 30, 33.2)
  shaft(-6.2, 5.35, 0.58, 20.8, 30, 33.2)
  shaft(-5.05, 5.55, 0.54, 20.8, 30, 33.2)
  if (fine) {
    for (const y of [3.75, 4.75, 5.7]) shaft(-6.55, y, 0.46, 20.8, 24.6, 27.4)
    shaft(-5.65, 5.9, 0.46, 20.8, 24.6, 27.4)
    shaft(-4.6, 5.9, 0.42, 20.8, 24.6, 27.4)
  } else shaft(-6.55, 4.7, 0.6, 20.8, 24.6, 27.4)
}

export function tower(out: Part, fine: boolean) {
  const m = out.m
  // spire
  const edge = spireEdge(fine),
    wall = spireSide(fine)
  for (let i = 0; i < 8; i++) {
    out.put(wall, [0, 0, 0], i * TURN)
    out.put(edge, [0, 0, 0], (i + 0.5) * TURN)
  }
  crown(out, fine)
  // belfry
  const sides = { clock: belfrySide('clock', fine), louvre: belfrySide('louvre', fine), plain: belfrySide('plain', fine) },
    post = belfryPost(fine),
    rail = upperGallery(fine),
    group = cluster(fine)
  for (let i = 0; i < 8; i++) {
    out.put(i === 0 ? sides.clock : i % 2 ? sides.plain : sides.louvre, [0, 0, 0], i * TURN)
    out.put(post, [0, 0, 0], (i + 0.5) * TURN)
    out.put(rail, [0, 0, 0], i * TURN)
  }
  for (let i = 0; i < 4; i++) out.put(group, [0, 0, 0], i * 2 * TURN)
  lid(m, octagon(A - IN + 0.1), 39, DUSK)
  lid(m, octagon(A - IN + 0.1), 51.4, DARK, true)
  lid(m, octagon(A + 0.1), 52, LEAD)
  sweep(
    m,
    octagon(A),
    fine
      ? [
          [0, 51.0],
          [0.1, 51.05],
          [0.1, 51.35],
          [0.3, 51.6],
          [0.32, 51.62],
          [0.32, 51.8],
          [0.2, 51.92],
          [-0.2, 51.98],
        ]
      : [
          [0, 51.2],
          [0.32, 51.6],
          [0.32, 51.9],
          [-0.2, 51.95],
        ],
    0,
    DUSK,
    true,
  )
  for (const [x, y, z] of [
    [0.12, -A - 0.62, 45.1],
    [-0.5, -A - 0.62, 42.5],
    [0.72, -A - 0.62, 42.05],
  ])
    out.put(cage(fine), [x, y, z], 0.12)
  if (fine) {
    // the bell frame, a shadow behind the open windows
    const RUST: Paint = { mat: 'paint', tint: '#2c2622' }
    for (const s of [-1, 1]) {
      for (const q of [-1, 1]) box(m, [s * 1.5, q * 1.7, 39], 0.22, 0.22, 4.2, 0, RUST)
      box(m, [s * 1.5, 0, 43.1], 0.26, 3.9, 0.26, 0, RUST, true)
      box(m, [s * 1.5, 0, 40.9], 0.16, 3.6, 0.16, 0, RUST, true)
    }
    for (const [y, r] of [
      [-0.9, 0.62],
      [0.9, 0.5],
    ])
      lathe(
        m,
        [0, y, 41.4],
        [
          [r, 0],
          [r * 0.86, r * 0.35],
          [r * 0.6, r * 0.9],
          [r * 0.52, r * 1.4],
          [r * 0.3, r * 1.65],
          [0, r * 1.7],
        ],
        14,
        { mat: 'copper', tint: '#4b4a3a' },
      )
    box(m, [0, 0, 43.0], 3.2, 0.2, 0.24, 0, RUST, true)
  }
  // square part above the aisles
  const Q = 5.4,
    square = rect(-Q, -Q, Q, Q),
    PLAIN: Paint = { mat: 'dressed', tint: '#a29479' }
  for (const [n, p] of [
    [[0, -1, 0], PLAIN],
    [[1, 0, 0], TOWER],
    [[0, 1, 0], PLAIN],
  ] as [V3, Paint][]) {
    const g = new Face([n[0] * Q, n[1] * Q, 0], n)
    m.face([g.at(-Q, 20), g.at(Q, 20), g.at(Q, 32.1), g.at(-Q, 32.1)], p)
    if (fine && p === PLAIN) stones(m, g, [-3.8, 20.6, 3.8, 31.5], `plain ${n}`, churchStone(31.5))
  }
  const w = new Face([-5.6, 0, 0], [-1, 0, 0]),
    three = [-2.45, 0, 2.45],
    tall = traceryWindow(TALL, fine)
  m.face(
    [w.at(-5.2, 20.5), w.at(5.2, 20.5), w.at(5.2, 32.1), w.at(-5.2, 32.1)],
    TOWER,
    fine ? three.map(u => ringOf(outer(TALL))(w, u, 22.6)) : [],
  )
  for (const u of three) out.on(w, tall, u, 22.6)
  if (fine) {
    stones(
      m,
      w,
      [-4.2, 21.6, 4.2, 31.7],
      'west upper',
      towerStone,
      three.map(u => outline(outer(TALL)).map(q => [q[0] + u, q[1] + 22.6] as V2)),
    )
    for (const u of [-3.68, -1.22, 1.22, 3.68]) out.put(pinnacle({ w: 0.36, h: 9.3, post: 7, p: TOWER, q: DUSK }, true), [-5.74, u, 22])
    for (const u of [-3.1, -1.8, -0.62, 0.62, 1.8, 3.1])
      rib(
        m,
        w,
        outline({ w: 0.46, sill: 30.5, spring: 31.35, r: 0.4 }, 0, 3).map(q => [q[0] + u, q[1]] as V2),
        0.07,
        0.07,
        0.07,
        { thin: true, p: DUSK },
      )
    leafRow(m, w, -4.3, 4.3, 31.9, 0.05, 0.16, DUSK)
  }
  // lower west front, with the cornice of the aisles running round it
  westFront(out, fine)
  westCorner(out, -1, fine)
  westCorner(out, 1, fine)
  const front0: V2[] = [
    [-5.4, 7.3],
    [-6.6, 7.3],
    [-6.6, 5.3],
    [-7.4, 5.3],
    [-7.4, 4.1],
    [XF, 4.1],
    [XF, -4.1],
    [-7.4, -4.1],
    [-7.4, -5.3],
    [-6.6, -5.3],
    [-6.6, -7.2],
    [-5.4, -7.2],
  ]
  if (fine)
    sweep(
      m,
      front0,
      [
        [0, 20.4],
        [0.1, 20.45],
        [0.1, 20.7],
        [0.3, 20.95],
        [0.36, 21],
        [0.36, 21.2],
        [0, 21.6],
      ],
      0,
      DUSK,
    )
  m.face(
    front0.map(([x, y]): V3 => [x, y, 21.2]),
    LEAD,
  )
  // eastern corners above the roof
  const roof = (y: number) => 38.36 - Math.abs(y) * 1.281 // height of the tiles beside the tower
  for (const s of [-1, 1]) {
    const r = rect(3.75, s > 0 ? 3.75 : -5.4, 5.4, s > 0 ? 5.4 : -3.75)
    pier(m, r, 26, r, 32.6, TOWER, fine, 'east')
    if (fine)
      for (const [x, y] of [
        [4.0, 5.45],
        [5.25, 5.45],
        [5.45, 4.0],
      ]) {
        const z = roof(y) - 0.15,
          h = 36.3 - z
        out.put(pinnacle({ w: 0.5, h, post: h - 2.7, p: TOWER, q: DUSK }, true), [x, s * y, z])
      }
    m.face(
      rect(3.7, s > 0 ? 5.2 : -5.72, 5.75, s > 0 ? 5.72 : -5.2).map(([x, y]): V3 => [x, y, roof(y) + 0.07]),
      LEAD,
    )
  }
  // walk and lower gallery
  lid(m, grow(square, 0.25), 32.15, LEAD)
  sweep(
    m,
    square,
    fine
      ? [
          [0, 31.55],
          [0.08, 31.6],
          [0.08, 31.8],
          [0.3, 32],
          [0.34, 32.02],
          [0.34, 32.2],
        ]
      : [
          [0, 31.6],
          [0.32, 32],
          [0.32, 32.2],
        ],
    0,
    DUSK,
    true,
  )
  for (const [a, b] of [
    [
      [-3.5, -5.5],
      [3.5, -5.5],
    ],
    [
      [3.5, 5.5],
      [-3.5, 5.5],
    ],
    [
      [-5.5, 3.5],
      [-5.5, -3.5],
    ],
  ] as [V2, V2][])
    parapet(out, a, b, 32.2, { h: 1.42, p: { mat: 'stone', tint: '#82786a' }, step: 1.06 }, fine)
  // what you bump into: solid piers, the niche stays open
  const hit = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number) =>
    box(out.hit, [(x0 + x1) / 2, (y0 + y1) / 2, z0], x1 - x0, y1 - y0, z1 - z0)
  hit(-8.3, -5.85, -6.6, -3.75, -1, 14)
  hit(-8.6, 3.45, -6.6, 5.85, -1, 14)
  hit(-6.75, -7.4, -5.3, -2.9, -1, 21)
  hit(-7.1, 2.7, -5.3, 7.5, -1, 21)
  hit(-5.6, -5.5, 5.5, 5.5, -1, 52)
  out.hit.face([
    [XF - 1.5, 3.1, 0.2],
    [XF - 1.5, -3.1, 0.2],
    [XF + 0.45, -3.1, FLOOR],
    [XF + 0.45, 3.1, FLOOR],
  ])
  out.hit.face([
    [XF + 0.45, 3.1, FLOOR],
    [XF + 0.45, -3.1, FLOOR],
    [XB, -3.1, FLOOR],
    [XB, 3.1, FLOOR],
  ])
}
