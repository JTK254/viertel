// The bow-shaped house south of the lane: a white wall bent like a ship's side, a steel column under each tip, a copper roof
// that opens to the south and drops to the lane, the white stair tower and the bridge.
// Block metres and metres above sea level, see stadtbuecherei-teile.ts.
import { wall } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import { reading } from './stadtbuecherei-innen.ts'
import {
  beam,
  BLACK,
  BRONZE,
  CLINKER,
  courses,
  curtain,
  dist,
  DULL,
  FRAME,
  GLASS,
  GRAVEL,
  LEAD,
  lerp,
  level,
  mix3,
  pane,
  PATINA,
  rooflight,
  RUSTY,
  set,
  SHADE,
  skin,
  STEEL,
  up,
  WHITE,
} from './stadtbuecherei-teile.ts'

/** Lower edge of the white walls, gravel roof, top of the parapet, deepest point of the walls. */
const Z = { white: 65.35, roof: 73.85, top: 74.19, foot: 58.9 }
/** The bent wall from its western to its eastern tip, as surveyed; five points in the middle, where a terrace hides it, are drawn through. */
const BOW: V2[] = [
  [165.45, 44.84],
  [168.2, 42.1],
  [169.39, 41.03],
  [170.79, 39.85],
  [172.22, 38.72],
  [173.7, 37.66],
  [175.24, 36.63],
  [176.78, 35.69],
  [178.4, 34.78],
  [180.01, 33.95],
  [181.66, 33.18],
  [183.33, 32.46],
  [185.04, 31.81],
  [186.8, 31.21],
  [188.53, 30.7],
  [190.33, 30.23],
  [193.5, 29.55],
  [196.5, 29.1],
  [200, 28.87],
  [203.5, 28.87],
  [206.6, 29.08],
  [209.8, 29.42],
  [211.6, 29.73],
  [213.38, 30.1],
  [215.36, 30.59],
  [217.56, 31.26],
  [219.26, 31.86],
  [220.86, 32.48],
  [222.97, 33.39],
  [224.59, 34.18],
  [226.23, 35.04],
  [227.88, 36],
  [229.81, 37.22],
  [231.29, 38.24],
  [233.05, 39.57],
  [234.46, 40.71],
  [235.83, 41.92],
  [236.84, 42.86],
  [238.27, 44.62],
  [238.64, 45.85],
]
/** Outward direction at a point of the bow, averaged over both neighbours so that the wall looks round. */
const normal = (i: number): V2 => {
  const a = BOW[Math.max(0, i - 1)],
    b = BOW[Math.min(BOW.length - 1, i + 1)],
    l = dist(a, b)
  return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]
}
/** The bow at a given x: its y and its outward direction. */
const bow = (x: number): { p: V2; n: V2 } => {
  let i = BOW.findIndex(q => q[0] > x) - 1
  if (i < 0) i = x < BOW[0][0] ? 0 : BOW.length - 2
  const t = (x - BOW[i][0]) / (BOW[i + 1][0] - BOW[i][0]),
    [m, n] = [normal(i), normal(i + 1)]
  return { p: [x, lerp(BOW[i][1], BOW[i + 1][1], t)], n: [lerp(m[0], n[0], t), lerp(m[1], n[1], t)] }
}
/** Part of the bent wall between two x, from z0 to z1, `d` metres outside (or inside) of the line. */
function bent(m: Mesh, x0: number, x1: number, z0: number, z1: number, p: Paint, fine: boolean, d = 0) {
  const xs = [x0, ...BOW.map(q => q[0]).filter((x, i) => x > x0 + 0.05 && x < x1 - 0.05 && (fine || i % 3 === 0)), x1]
  let u = 0
  const pts = xs.map((x, i) => {
    const { p, n } = bow(x)
    if (i) u += dist(p, bow(xs[i - 1]).p)
    return { p, n, u }
  })
  m.paint(p)
  m.sheet(2, pts.length, (r, c) => {
    const q = pts[c],
      z = r ? z1 : z0
    return { p: [q.p[0] + q.n[0] * d, q.p[1] + q.n[1] * d, z], n: [q.n[0], q.n[1], 0], u: q.u, v: z }
  })
}
/** Little openings scattered over the bow like portholes: x, lower edge, height. */
const SLOTS: [number, number, number][] = [
  [182.1, 69.9, 0.55],
  [182.9, 70.7, 0.5],
  [183.7, 69.95, 0.55],
  [206.4, 71, 0.55],
  [213.5, 70.3, 0.55],
  [221.7, 68.1, 0.55],
  [229.4, 70.35, 0.55],
  [230.6, 70.35, 0.55],
  [233.4, 66.3, 0.6],
  [233.4, 67.45, 0.55],
  [235.2, 70.8, 0.62],
]
/** The bent wall with such openings cut into it, a hand deep, with dark glass at the back. */
function pierced(m: Mesh, x0: number, x1: number, z0: number, z1: number, slots: typeof SLOTS, fine: boolean) {
  if (!fine) return bent(m, x0, x1, z0, z1, WHITE, fine)
  let from = x0
  for (const x of new Set(slots.map(s => s[0]))) {
    const half = 0.13 * Math.abs(bow(x).n[1]),
      [p, q] = [bow(x - half), bow(x + half)],
      n = bow(x).n,
      deep = (b: { p: V2 }, z: number): V3 => [b.p[0] - n[0] * 0.17, b.p[1] - n[1] * 0.17, z]
    bent(m, from, x - half, z0, z1, WHITE, fine)
    let low = z0
    for (const [, z, h] of slots.filter(s => s[0] === x)) {
      bent(m, x - half, x + half, low, z, WHITE, fine)
      low = z + h
      m.face([up(p.p, z), up(q.p, z), deep(q, z), deep(p, z)], WHITE)
      m.face([deep(p, low), deep(q, low), up(q.p, low), up(p.p, low)])
      m.face([up(p.p, z), deep(p, z), deep(p, low), up(p.p, low)])
      m.face([deep(q, z), up(q.p, z), up(q.p, low), deep(q, low)])
      m.face([deep(p, z), deep(q, z), deep(q, low), deep(p, low)], GLASS)
    }
    bent(m, x - half, x + half, low, z1, WHITE, fine)
    from = x + half
  }
  bent(m, from, x1, z0, z1, WHITE, fine)
}
/** Lane side of the white walls. */ const lane = (x: number) => 44.86 + (x - 165.45) * 0.0135

// The copper roof is one folded sheet: lines from east (x 235.6) to west (x 169.9), [y, z] at both ends.
const FOLD: [V2, V2][] = [
  [
    [45.95, 70.75],
    [45.1, 70.95],
  ],
  [
    [42.3, 75.5],
    [41.3, 76.1],
  ],
  [
    [40.6, 76.15],
    [39.75, 76.55],
  ],
  [
    [38.2, 76.4],
    [37, 76.66],
  ],
]
const X = [235.6, 169.9] as const
const roofAt = (l: [V2, V2], x: number, dz = 0): V3 => {
  const t = (x - X[0]) / (X[1] - X[0])
  return [x, lerp(l[0][0], l[1][0], t), lerp(l[0][1], l[1][1], t) + dz]
}
/** Lower edge of the roof: it hangs deepest in the middle, by the bridge, and lifts towards both tips. */
const EAVES: [number, number, number, number, number, number][] = [
  // x, y, z of the eastern end and of the western end
  [235.6, 46.75, 68.67, 219.7, 46.65, 67.95],
  [207.5, 46.45, 65.65, 184.9, 46.2, 65.65],
  [184.9, 46.2, 67.74, 169.9, 46.05, 68.1],
]

function roof(out: Part, fine: boolean) {
  const m = out.m
  for (let i = 0; i + 1 < FOLD.length; i++) {
    const a: [V3, V3] = [roofAt(FOLD[i], X[0]), roofAt(FOLD[i], X[1])],
      b: [V3, V3] = [roofAt(FOLD[i + 1], X[0]), roofAt(FOLD[i + 1], X[1])]
    skin(m, a, b, i ? PATINA : DULL, fine && i < 1, 0.62, { mat: 'plain', tint: '#474340' })
    if (i)
      level(
        m,
        [...a, b[1], b[0]].map(p => [p[0], p[1], p[2] - 0.32] as V3),
        SHADE,
        true,
      )
  }
  // edges of the wing that looks south
  const edge = [FOLD[1], FOLD[2], FOLD[3]].map(l => [roofAt(l, X[0]), roofAt(l, X[1])] as const)
  for (const k of [0, 1])
    for (let i = 0; i < 2; i++) {
      const [p, q] = [edge[i][k], edge[i + 1][k]],
        ring: V3[] = [[p[0], p[1], p[2] - 0.32], p, q, [q[0], q[1], q[2] - 0.32]]
      m.face(k ? ring : ring.reverse(), BRONZE)
    }
  const [e, w] = edge[2]
  m.face([[w[0], w[1], w[2] - 0.32], [e[0], e[1], e[2] - 0.32], e, w], BRONZE)
  if (fine)
    for (let x = 171; x < 235; x += 1.9) {
      const [p, q, r] = [FOLD[1], FOLD[2], FOLD[3]].map(l => roofAt(l, x, 0.03))
      beam(m, p, q, 0.05, 0.05, SHADE)
      beam(m, q, r, 0.05, 0.05, SHADE)
    }
  for (const [x0, y0, z0, x1, y1, z1] of EAVES) {
    const g: [V3, V3] = [
        [x0, y0, z0],
        [x1, y1, z1],
      ],
      f: [V3, V3] = [roofAt(FOLD[0], x0), roofAt(FOLD[0], x1)]
    skin(m, g, f, BRONZE, fine)
    const back = (x: number, z: number): V3 => [x, lane(x) - 0.05, z]
    m.face([back(x0, z0 - 0.35), back(x1, z1 - 0.35), g[1], g[0]], SHADE)
    // cheeks where the edge stops
    m.face([back(x0, z0 - 0.35), g[0], f[0], back(x0, f[0][2])], BRONZE)
    m.face([back(x1, z1 - 0.35), g[1], f[1], back(x1, f[1][2])].reverse(), BRONZE)
    if (!fine) continue
    sweep(
      m,
      [g[1], g[0]].map(p => [p[0], p[1] + 0.02, p[2]] as V3).reverse(),
      [
        [0, -0.02],
        [0.15, -0.02],
        [0.17, 0.12],
        [0.13, 0.12],
      ],
      0,
      { mat: 'metal', tint: '#77706a' },
    )
    const n = Math.round((x0 - x1) / 1.05)
    for (let i = 0; i <= n; i++) {
      const p = mix3(g[0], g[1], i / n)
      beam(m, [p[0], p[1] + 0.04, p[2]], [p[0], p[1] + 0.04, p[2] - 0.24], 0.035, 0.035, STEEL)
    }
  }
  // clerestory under the wing
  const y = (x: number) => lerp(39.1, 37.95, (235.6 - x) / 65.7),
    c0: V2 = [172.6, y(172.6)],
    c1: V2 = [232.6, y(232.6)]
  curtain(out, c0, c1, 73.8, [76.3, 76.15], 24, [74.45], fine, { room: 'office' })
  const DARK: Paint = { mat: 'paint', tint: '#2b2d31' }
  for (const [x, s] of [
    [172.6, -1],
    [232.6, 1],
  ]) {
    const ring: V3[] = [[x, y(x), 73.8], [x, 43.5, 73.8], roofAt(FOLD[1], x, -0.3), roofAt(FOLD[2], x, -0.3), [x, y(x), 76.2]]
    m.face(s > 0 ? ring : ring.reverse(), DARK)
    if (fine) box(m, [x, y(x) + 0.55, 74.5], 0.1, 0.85, 1.4, 0, GLASS)
  }
  if (!fine) return
  const low: [V3, V3] = [roofAt(FOLD[0], X[0]), roofAt(FOLD[0], X[1])],
    high: [V3, V3] = [roofAt(FOLD[1], X[0]), roofAt(FOLD[1], X[1])],
    t = (x: number) => (X[0] - x) / (X[0] - X[1])
  for (const [a, b] of [
    [231.2, 228.2],
    [227.4, 224.4],
    [192, 190.6],
    [190, 188.6],
  ])
    rooflight(out, low, high, t(a), t(b), 0.03, 0.42)
  // louvres of the air plant beside the tower
  for (let k = 0; k < 9; k++) {
    const q = (x: number) => mix3(mix3(low[0], low[1], t(x)), mix3(high[0], high[1], t(x)), 0.05 + k * 0.045)
    beam(m, q(223.6), q(220.2), 0.1, 0.12, BLACK)
  }
}

function bodyWalls(out: Part, fine: boolean) {
  const m = out.m,
    P = (w: number, h: number, o: Parameters<typeof pane>[3] = {}) => pane(w, h, fine, o)
  // ---- white: the bow with its great window
  const A = 173.1,
    B = 180.3
  /** Upper edge of the great window: a flat arch that sinks towards the east. */
  const arch = (x: number) => {
    const t = (x - A) / (B - A)
    return 71.85 - 0.1 * t - 1.25 * t ** 2.4
  }
  const cut = fine ? 7 : 2
  bent(m, 166.4, A, Z.white, Z.top, WHITE, fine)
  pierced(m, B, 237.7, Z.white, Z.top, SLOTS, fine)
  bent(m, A, B, Z.white, 67, WHITE, fine)
  for (let i = 0; i < cut; i++) {
    const [x0, x1] = [lerp(A, B, i / cut), lerp(A, B, (i + 1) / cut)],
      [p, q] = [bow(x0), bow(x1)]
    m.face([up(p.p, arch(x0)), up(q.p, arch(x1)), up(q.p, Z.top), up(p.p, Z.top)], WHITE)
    const inn = (b: { p: V2; n: V2 }, z: number): V3 => [b.p[0] - b.n[0] * 0.7, b.p[1] - b.n[1] * 0.7, z]
    m.face([inn(p, arch(x0)), inn(q, arch(x1)), up(q.p, arch(x1)), up(p.p, arch(x0))], WHITE)
    m.face([up(p.p, 67), up(q.p, 67), inn(q, 67), inn(p, 67)], LEAD)
    if (!i) m.face([inn(p, 67), up(p.p, 67), up(p.p, arch(x0)), inn(p, arch(x0))].reverse(), WHITE)
    if (i === cut - 1) m.face([up(q.p, 67), inn(q, 67), inn(q, arch(x1)), up(q.p, arch(x1))].reverse(), WHITE)
    curtain(out, [inn(p, 0)[0], inn(p, 0)[1]], [inn(q, 0)[0], inn(q, 0)[1]], 67, [arch(x0), arch(x1)], 1, [68.2, 69.4, 70.6], fine)
  }
  if (fine) {
    // white blades in front of it, stretched straight like battens
    for (let k = 0; k < 5; k++) {
      const z = 68.05 + k * 0.72,
        end = k < 4 ? B : lerp(A, B, 0.78),
        [p, q] = [bow(A - 0.1), bow(end + 0.1)],
        h = (b: { p: V2; n: V2 }, d: number, dz: number): V3 => [b.p[0] + b.n[0] * d, b.p[1] + b.n[1] * d, z + dz],
        mid = bow((A + end) / 2),
        nail = [p, mid, q]
      for (let i = 0; i < 2; i++) beam(m, h(nail[i], 0.12, 0), h(nail[i + 1], 0.12, 0), 0.34, 0.09, { mat: 'paint', tint: '#e6e6e2' })
      for (const x of [175.4, 177.9]) if (x < end) beam(m, h(bow(x), -0.6, 0), h(bow(x), 0.1, 0), 0.06, 0.06, STEEL)
    }
    const { p, n } = bow(174),
      a = Math.atan2(n[0], -n[1])
    box(m, [p[0] + n[0] * 0.35, p[1] + n[1] * 0.35, 65.95], 2.1, 0.9, 1.25, a, BLACK, true)
  }
  // a round window bay above the terrace
  const o = bow(187.6),
    a0 = Math.atan2(o.n[1], o.n[0])
  lathe(
    m,
    [o.p[0], o.p[1], 68.3],
    [
      [1.05, 0],
      [1.05, 1.45],
    ],
    fine ? 14 : 6,
    GLASS,
    a0 - 1.5,
    a0 + 1.5,
  )
  for (const z of [68.2, 69.7])
    lathe(
      m,
      [o.p[0], o.p[1], z],
      [
        [0, 0],
        [1.15, 0],
        [1.15, 0.14],
        [0, 0.16],
      ],
      fine ? 14 : 6,
      z > 69 ? BRONZE : WHITE,
      a0 - 1.6,
      a0 + 1.6,
    )
  // ---- tips: folded lead-grey metal, and the short white walls towards the lane
  const tip = (x0: number, corner: V2, xb: number, s: number) => {
    // lane side, then the metal nose
    const y = lane,
      metal = s < 0 ? x0 + 0.75 : x0 - 0.75
    const [a, b]: V2[] =
      s < 0
        ? [
            [xb, y(xb)],
            [metal, y(metal)],
          ]
        : [
            [metal, y(metal)],
            [xb, y(xb)],
          ]
    const slot = P(0.7, 1.25, { room: 'dark' }),
      L = dist(a, b)
    wall(out, a, b, Z.white, Z.top, WHITE, [set(slot, 0.7, 1.25, s < 0 ? L - 1.4 : 1.15, 66.35)], fine)
    const nose: V2[] =
      s < 0
        ? [[metal, y(metal)], [x0 - 0.02, corner[1] + 0.03], [x0 + 0.42, corner[1] - 0.5], bow(166.4).p]
        : [bow(237.7).p, [x0 - 0.12, corner[1] - 1.35], [x0 + 0.02, corner[1] + 0.02], [metal, y(metal)]]
    for (let i = 0; i < 3; i++) {
      const [p, q] = [nose[i], nose[i + 1]]
      m.face([up(p, Z.white), up(q, Z.white), up(q, Z.top + 0.16), up(p, Z.top + 0.16)], LEAD)
      if (fine) {
        const f = new Face([p[0], p[1], 0], [(q[1] - p[1]) / dist(p, q), -(q[0] - p[0]) / dist(p, q), 0])
        for (let k = 1; k < 7; k++) f.panel(m, 0, Z.white + k * 1.27, dist(p, q), Z.white + k * 1.27 + 0.045, 0.012, BLACK)
      }
    }
    level(
      m,
      [...nose, [xb, y(xb)] as V2, bow(xb).p].map(q => up(q, Z.top + 0.1)),
      LEAD,
    )
  }
  tip(165.45, [165.45, 44.84], 169.9, -1)
  tip(238.64, [238.64, 45.85], 235.64, 1)
  // short return walls that stand over the ends of the copper roof
  wall(out, [169.9, 39.6], [169.9, lane(169.9)], 69, Z.top, WHITE, [], fine)
  wall(out, [235.64, lane(235.64)], [235.64, 41], 69, Z.top, WHITE, [], fine)
  // white band under the eaves
  for (const [x0, x1, z] of [
    [235.64, 219.7, 69],
    [184.9, 169.9, 68.4],
  ])
    wall(out, [x0, lane(x0)], [x1, lane(x1)], Z.white, z, WHITE, [], fine)
  // dark soffit of everything white that juts out over the clinker
  level(
    m,
    [
      ...BOW,
      ...([
        [219.7, lane(219.7)],
        [184.9, lane(184.9)],
      ] as V2[]),
    ].map(q => up(q, Z.white)),
    SHADE,
    true,
  )
  // ---- roof
  level(
    m,
    // only as far as the copper roof, which dives below the gravel towards the lane
    BOW.filter(q => q[1] < 42.2).map(q => up(q, Z.roof)),
    GRAVEL,
  )
  const rim = BOW.filter(q => q[0] > 168 && q[0] < 237)
  sweep(
    m,
    rim,
    [
      [0, 0.24],
      [0.05, 0.24],
      [0.05, 0.38],
      [-0.3, 0.38],
      [-0.3, -0.1],
    ],
    Z.roof,
    STEEL,
  )
  prism(
    m,
    [
      [194.8, 30.1],
      [202, 30.1],
      [202, 32.6],
      [194.8, 32.6],
    ],
    Z.roof,
    74.7,
    BRONZE,
    PATINA,
  )
  box(m, [191, 31.9, Z.roof], 3.9, 0.9, 0.5, 1.9, STEEL)

  // ---- clinker below: the same bow, cut off before the tips, with a strip of windows under the white
  const low = 64.15
  bent(m, 170.3, 173.9, Z.foot, Z.white, CLINKER, fine, -0.22)
  bent(m, 173.9, 187, Z.foot, low, CLINKER, fine, -0.22)
  bent(m, 187, 226, Z.foot, Z.white, CLINKER, fine, -0.22)
  bent(m, 226, 231.8, Z.foot, low, CLINKER, fine, -0.22)
  bent(m, 231.8, 235.9, Z.foot, Z.white, CLINKER, fine, -0.22)
  if (fine)
    for (const z of [60.75, 61.25, 62.9])
      for (const [x0, x1] of [
        [170.4, 189.5],
        [210, 235.8],
      ])
        bent(m, x0, x1, z, z + 0.085, RUSTY, fine, -0.205)
  for (const [x0, x1, n] of [
    [173.9, 187, 9],
    [226, 231.8, 5],
  ]) {
    bent(m, x0, x1, low - 0.07, low, BLACK, fine, -0.12)
    for (let i = 0; i < (fine ? n : 1); i++) {
      const [p, q] = [bow(lerp(x0, x1, i / (fine ? n : 1))), bow(lerp(x0, x1, (i + 1) / (fine ? n : 1)))],
        g = (b: { p: V2; n: V2 }): V2 => [b.p[0] - b.n[0] * 0.4, b.p[1] - b.n[1] * 0.4]
      curtain(out, g(p), g(q), low - 0.05, [Z.white, Z.white], fine ? 2 : 1, [], fine)
    }
  }
  const inner = (x: number): V2 => {
      const { p, n } = bow(x)
      return [p[0] - n[0] * 0.22, p[1] - n[1] * 0.22]
    },
    w = inner(170.3),
    e = inner(235.9)
  wall(out, [170, lane(170) - 0.1], w, Z.foot, Z.white, CLINKER, [], fine)
  wall(out, e, [234.3, lane(234.3) - 0.1], Z.foot, Z.white, CLINKER, [], fine)
  const brick = { trim: CLINKER, deep: 0.2, room: 'hall' as const }
  const f0 = wall(
      out,
      [234.3, lane(234.3) - 0.1],
      [219.7, lane(219.7) - 0.1],
      Z.foot,
      Z.white,
      CLINKER,
      [
        set(P(2.1, 3.2, { ...brick, sashes: 2, bars: [1, 2] }), 2.1, 3.2, 3.85, 61.95),
        set(P(4.9, 1.1, { ...brick, sashes: 4 }), 4.9, 1.1, 8.35, 63.1),
      ],
      fine,
    ),
    slit = P(0.42, 0.85, { ...brick }),
    f1 = wall(
      out,
      [184.9, lane(184.9) - 0.1],
      [170, lane(170) - 0.1],
      Z.foot,
      Z.white,
      CLINKER,
      [10.3, 11.1, 11.9].map(u => set(slit, 0.42, 0.85, u, 64)),
      fine,
    )
  if (fine) {
    f0.panel(m, 8.98, 63.17, 10.05, 64.13, -0.13, WHITE)
    for (const u of [11.6, 12.65]) f0.block(m, u, 63.5, u + 0.1, 63.68, 0, 0.12, BLACK)
  }
  courses(m, f0, 0.02, 2.7, [61, 61.5, 63.3], fine)
  courses(m, f0, 5.05, 14.4, [61, 61.5], fine)
  courses(m, f1, 0, 14.8, [61.3, 61.7, 63.3], fine)
  f0.block(m, 0, Z.white - 0.1, 14.5, Z.white, 0, 0.12, SHADE)
  f1.block(m, 0, Z.white - 0.1, 14.8, Z.white, 0, 0.12, SHADE)
  // under the deep eaves by the bridge everything is glass
  curtain(out, [207.5, lane(207.5) - 0.1], [184.9, lane(184.9) - 0.1], 59.6, [65.6, 65.6], 12, [61.5, 63.8], fine, {}, { floor: 61.5 })
  if (fine) reading(out, 185.2, 207.3, x => lane(x) - 0.12, 5.2, 61.5, 65.3)
  // steel columns under the tips
  for (const [x, y] of [
    [167.75, 43.85],
    [237.05, 44.5],
  ]) {
    lathe(
      m,
      [x, y, 58.9],
      [
        [0.56, 0],
        [0.56, 6.5],
      ],
      fine ? 28 : 8,
      { mat: 'lacquer', tint: '#75777a' },
    )
    box(out.hit, [x, y, 58.9], 0.95, 0.95, 6.4)
  }
  // solid: the clinker storey; the tips above it stay open to walk under
  const edge = BOW.filter(q => q[0] > 170 && q[0] < 236).map(q => [q[0], q[1] + 0.2] as V2)
  prism(out.hit, [[170, 41.4], ...edge.filter((_, i) => i % 4 === 0), [235.4, 42.4], [234.3, 45.7], [170, 44.85]], Z.foot, Z.white)
}

/** White stair tower, 13 m high, with a copper box on its western half; door and corner window face the plaza. */
function tower(out: Part, fine: boolean) {
  const m = out.m,
    zw = 64.25,
    zt = 74.14,
    P = (w: number, h: number, o: Parameters<typeof pane>[3] = {}) => pane(w, h, fine, o),
    ne: V2 = [219.7, 47.12],
    nw: V2 = [207.46, 47.78],
    s = 43.7
  const n = wall(
    out,
    ne,
    nw,
    zw,
    zt,
    WHITE,
    [
      ...[65.95, 69.25, 72.55].map(z => set(P(0.86, 1.12), 0.86, 1.12, 2.35, z)),
      ...[68.75, 72.2].map(z => set(P(3.4, 0.5, { sashes: 3 }), 3.4, 0.5, 8.5, z)),
    ],
    fine,
  )
  wall(out, [219.7, s], ne, zw, zt, WHITE, [], fine)
  wall(out, nw, [207.46, s], zw, zt, WHITE, [], fine)
  wall(out, [207.46, s], [219.7, s], 70, zt, WHITE, [], fine)
  level(
    m,
    [[207.46, s], [219.7, s], ne, nw].map(q => up(q as V2, zt - 0.2)),
    GRAVEL,
  )
  sweep(
    m,
    [[207.46, s], [219.7, s], ne, nw] as V2[],
    [
      [0, 0],
      [0.04, 0],
      [0.04, 0.08],
      [-0.28, 0.08],
      [-0.28, -0.25],
    ],
    zt,
    STEEL,
    true,
  )
  // clinker below, set back a hand's breadth; glass round the corner
  const b0: V2 = [219.62, 47.02],
    b1: V2 = [207.5, 47.66],
    f = wall(out, b0, b1, Z.foot, zw, CLINKER, [set(P(3.3, 0.5, { trim: CLINKER, sashes: 3 }), 3.3, 0.5, 9.6, 63.68)], fine)
  wall(out, [219.62, 45.4], b0, Z.foot, zw, CLINKER, [], fine)
  wall(out, b1, [207.5, 45], Z.foot, zw, CLINKER, [], fine)
  courses(m, f, 1.8, 7.9, [61.35, 61.8, 63.2], fine)
  n.block(m, 0, zw - 0.09, 12.26, zw, -0.1, 0.05, SHADE)
  level(
    m,
    [[207.46, 45], [219.7, 45], ne, nw].map(q => up(q as V2, zw)),
    SHADE,
    true,
  )
  const e = new Face([219.62, 45.5, 0], [1, 0, 0])
  f.block(m, 0.02, 61.55, 1.75, zw - 0.09, 0, 0.05, BLACK)
  f.block(m, 0.06, 61.7, 0.22, zw - 0.12, 0, 0.08, WHITE)
  f.panel(m, 0.3, 62.35, 1.66, zw - 0.18, 0.06, GLASS)
  f.panel(m, 0.3, 61.68, 1.66, 62.27, 0.06, GLASS)
  e.block(m, 0.02, 61.6, 1.5, zw - 0.09, 0, 0.05, BLACK)
  e.panel(m, 0.16, 61.68, 1.2, zw - 0.2, 0.06, LEAD)
  // steel steps up to that door
  if (fine) {
    const g: Paint = { mat: 'metal', tint: '#84878a' }
    box(m, [220.3, 46.2, 61.52], 1.3, 1.35, 0.08, 0, g, true)
    for (let i = 0; i < 4; i++) box(m, [221.1 + i * 0.28, 46.2, 61.4 - i * 0.14], 0.28, 1.1, 0.04, 0, g, true)
    for (const y of [45.58, 46.82]) {
      beam(m, [220.9, y, 61.5], [222.2, y, 60.95], 0.05, 0.16, g)
      tube(
        m,
        [
          [219.8, y, 62.5],
          [220.9, y, 62.5],
          [222.1, y, 61.9],
          [222.25, y, 61],
        ],
        0.022,
        6,
        STEEL,
      )
    }
  }
  for (let i = 0; i < 4; i++) box(out.hit, [220.6 + i * 0.35, 46.2, 60.4], 1.9, 1.35, 1.2 - i * 0.15)
  prism(out.hit, [[207.46, 44], [219.7, 44], ne, nw], Z.foot, zt)
  // rain pipe in the corner, floodlight on the edge of the roof
  if (fine) {
    tube(
      m,
      [
        [219.86, 46.6, 68],
        [219.86, 45.9, 67.6],
        [219.86, 45.72, 67.2],
        [219.86, 45.72, 61.6],
      ],
      0.06,
      8,
      BRONZE,
    )
    tube(
      m,
      [
        [219.3, 46.8, zt],
        [219.3, 46.8, zt + 0.55],
      ],
      0.03,
      6,
      STEEL,
    )
    beam(m, [219.45, 46.95, zt + 0.7], [219.3, 46.8, zt + 0.55], 0.34, 0.34, STEEL)
  }
  // copper box with a flat lid that sticks out
  const box0: V2[] = [
    [207.4, s - 0.05],
    [214.3, s - 0.05],
    [214.3, 47.5],
    [207.4, 47.86],
  ]
  for (let i = 0; i < 4; i++) {
    const [p, q] = [box0[i], box0[(i + 1) % 4]]
    skin(m, [up(p, i === 2 || i === 3 ? 73.2 : zt), up(q, i === 2 || i === 3 ? 73.2 : zt)], [up(p, 76.1), up(q, 76.1)], BRONZE, fine)
  }
  const lid = [
    [207.3, s - 0.15],
    [215.7, s - 0.15],
    [215.7, 47.6],
    [207.3, 48],
  ] as V2[]
  prism(m, lid, 76.05, 76.35, BRONZE, PATINA)
  level(
    m,
    lid.map(q => up(q, 76.05)),
    SHADE,
    true,
  )
  if (fine) {
    const k = new Face([214.3, 47.5, 0], [0.052, 0.9986, 0])
    k.block(m, 5.05, 74.5, 5.65, 75.1, 0, 0.09, BLACK)
    for (const u of [4.3, 6.1]) for (let i = 0; i < 4; i++) k.block(m, u, 74.5 + i * 0.16, u + 0.45, 74.58 + i * 0.16, 0, 0.09, SHADE)
  }
}

/** The covered bridge over the lane, 3.9 m above the paving. */
function bridge(out: Part, fine: boolean) {
  const m = out.m,
    [x0, x1, y0, y1, z0, z1] = [198.85, 206.4, 45.2, 52.6, 65.1, 68.6]
  for (const [p, q] of [
    [
      [x1, y0],
      [x1, y1],
    ],
    [
      [x0, y1],
      [x0, y0],
    ],
  ] as [V2, V2][]) {
    skin(m, [up(p, z0), up(q, z0)], [up(p, z1), up(q, z1)], BRONZE, fine, 0.75)
    const f = new Face([p[0], p[1], 0], [p[0] > 200 ? 1 : -1, 0, 0])
    for (const [u, w, z, h] of p[0] > 200
      ? [
          [3.85, 1.65, 65.95, 1.65],
          [2.85, 0.42, 66.85, 0.65],
        ]
      : [
          [2.6, 1.65, 65.95, 1.65],
          [5.1, 0.42, 66.85, 0.65],
        ]) {
      f.block(m, u - 0.07, z - 0.07, u + w + 0.07, z + h + 0.07, 0, 0.08, BLACK)
      if (fine)
        out.panes.add(
          f,
          u,
          z,
          u + w,
          z + h,
          0.09,
          { w, h, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: FRAME, fw: 0.05, deep: 0, arch: 0, room: 'dark' },
          w / 3,
        )
      else f.panel(m, u, z, u + w, z + h, 0.09, GLASS)
    }
  }
  const c: V2[] = [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ]
  level(
    m,
    c.map(q => up(q, z1)),
    PATINA,
  )
  level(
    m,
    c.map(q => up(q, z0)),
    SHADE,
    true,
  )
  if (!fine) return
  // steel grid hanging under the floor
  for (const x of [x0 + 0.1, x1 - 0.1]) beam(m, [x, y0, 64.85], [x, y1, 64.85], 0.12, 0.16, BLACK)
  for (let i = 0; i < 9; i++) beam(m, [x0, y0 + 0.4 + i * 0.85, 64.98], [x1, y0 + 0.4 + i * 0.85, 64.98], 0.08, 0.2, BLACK)
}

/** Street side in the south-east: a copper-clad terrace house one storey high and the covered stairs that climb along the bow. */
function annexes(out: Part, fine: boolean) {
  const m = out.m
  const ring: V2[] = [
      [190.77, 30.13],
      [189.84, 28.59],
      [197.94, 23.69],
      [198.61, 23.22],
      [199.18, 22.61],
      [199.48, 22.15],
      [200.77, 19.36],
      [201.11, 19.11],
      [201.55, 19.11],
      [203.63, 20.14],
      [205.1, 21.12],
      [206.4, 22.3],
      [207.24, 23.31],
      [209.34, 27.71],
      [208.4, 28.26],
      [208.35, 29.3],
    ],
    top = 65.6
  prism(m, ring, 60.4, top, BRONZE, false)
  prism(
    m,
    ring.map(([x, y]) => [lerp(x, 200.5, 0.03), lerp(y, 25.5, 0.03)] as V2),
    Z.foot,
    60.4,
    BLACK,
    false,
  )
  level(
    m,
    ring.map(q => up(q, 64.75)),
    { mat: 'paving', tint: '#716d65' },
  )
  sweep(
    m,
    ring,
    [
      [0, -0.02],
      [0.08, -0.02],
      [0.08, 0.1],
      [-0.38, 0.1],
      [-0.38, -0.85],
    ],
    top,
    { mat: 'paint', tint: '#8f978c' },
  )
  if (fine) {
    for (let z = 61.05; z < 65.4; z += 0.66)
      sweep(
        m,
        ring,
        [
          [0, 0],
          [0.045, 0.01],
          [0.045, 0.05],
          [0, 0.06],
        ],
        z,
        { mat: 'paint', tint: '#57493f' },
      )
    const f = new Face([207.24, 23.31, 0], [0.9026, -0.4305, 0])
    f.block(m, 1.2, 60.4, 3.4, 63.3, 0, 0.06, BLACK)
    for (const u of [1.28, 2.34]) f.panel(m, u, 60.5, u + 0.98, 63.2, 0.07, GLASS)
  }
  prism(out.hit, ring, Z.foot, 64.75)
  prism(out.hit, ring.slice(1, 14), 64.75, top)
  // skylight in the paving of the terrace
  box(m, [204.5, 26.7, 64.7], 2.6, 2.3, 0.55, 0.12, STEEL)
  box(m, [204.5, 26.7, 65.25], 2.3, 2, 0.05, 0.12, GLASS)
  // the stairs: from the landing in the east down to the pavement in the west
  const xs = [216.1, 219.3, 222.4, 225.5, 227.2, 229.8],
    lid = [63.6, 65.4, 67.2, 68.95, 68.95, 68.95],
    floor = [60.2, 60.9, 62.1, 63.4, 63.6, 63.6]
  for (let i = 0; i + 1 < xs.length; i++) {
    const [a, b] = [bow(xs[i]), bow(xs[i + 1])],
      o = (q: { p: V2; n: V2 }, z: number, d = 1.35): V3 => [q.p[0] + q.n[0] * d, q.p[1] + q.n[1] * d, z],
      dip = 1.1
    skin(m, [o(a, floor[i]), o(b, floor[i + 1])], [o(a, lid[i]), o(b, lid[i + 1])], BRONZE, fine, 1.3)
    m.face([o(a, lid[i]), o(b, lid[i + 1]), o(b, lid[i + 1], 0), o(a, lid[i], 0)], PATINA)
    m.face([o(a, floor[i] + dip, 0), o(b, floor[i + 1] + dip, 0), o(b, floor[i + 1]), o(a, floor[i])], SHADE)
    if (!i) m.face([o(a, floor[0] + dip, 0), o(a, floor[0]), o(a, lid[0]), o(a, lid[0], 0)], BRONZE)
    if (i === 4) {
      const f = new Face(o(b, 0, 0), [b.n[1] * -1, b.n[0], 0])
      m.face([o(b, floor[5]), o(b, floor[5] + dip + 0.7, 0), o(b, lid[5], 0), o(b, lid[5])], BRONZE)
      f.block(m, -1.22, 66.1, -0.14, 68.55, 0, 0.06, BLACK)
      f.panel(m, -1.16, 66.16, -0.2, 67.1, 0.07, GLASS)
      f.panel(m, -1.16, 67.18, -0.2, 68.5, 0.07, GLASS)
    }
  }
  for (const x of [225.9, 229.2])
    for (const d of [0.95, 1.2]) {
      const { p, n } = bow(x)
      beam(m, [p[0] + n[0] * d, p[1] + n[1] * d, 59], [p[0] + n[0] * d, p[1] + n[1] * d, 64.2], 0.11, 0.11, BLACK)
      box(out.hit, [p[0] + n[0] * d, p[1] + n[1] * d, 59], 0.2, 0.2, 4)
    }
  const [a, b] = [bow(216.1), bow(222)]
  prism(out.hit, [a.p, [a.p[0] + a.n[0] * 1.35, a.p[1] + a.n[1] * 1.35], [b.p[0] + b.n[0] * 1.35, b.p[1] + b.n[1] * 1.35], b.p], Z.foot, 65)
}

export function south(fine: boolean): Part {
  const out = new Part()
  bodyWalls(out, fine)
  roof(out, fine)
  tower(out, fine)
  bridge(out, fine)
  annexes(out, fine)
  return out
}
