// The flower stall on the pavement before Prinzipalmarkt 34 and 35: four tents in a row under one striped roof, buckets on steps towards the street.
// Drawn like a house front: x runs along the kerb from the party wall 33/34 northwards, −y towards the street, z = 0 is the pavement.
import { Part } from '../../../../../kit/landmark.ts'
import { lump } from '../../../../../kit/classical.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, random, type Random } from '../../../../../kit/shapes.ts'
import { blade } from '../../../../../kit/shore.ts'

const GREEN = '#2f6652',
  WHITE = '#dad7cb',
  STRAP = '#1f7a5c', // the straps and the hem of the plastic side are brighter than the stripes
  TUBE: Paint = { mat: 'metal', tint: '#8b8f8d' },
  ZINC: Paint = { mat: 'metal', tint: '#90958f' },
  WOOD: Paint = { mat: 'wood', tint: '#b79a70' },
  JOINTS = [1.7, 4.88, 8.0, 11.12, 14.25], // where one tent ends and the next begins, from the aerial picture
  BACK = 0.25, // eaves, metres before the houses
  FRONT = 3.08,
  RIDGE = 1.45,
  EAVE = 2.3,
  TOP = 2.74,
  HIP = 0.95,
  HEM = 0.17
const lin = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

/** One slope of cloth over the eave a → b (seen from outside, left to right). `top` is where the slope ends, given as shares of the eave. Stripes run up the slope, each ends in a rounded tongue. */
function slope(m: Mesh, a: V3, b: V3, c: V3, d: V3, top: V2, green0: boolean) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n = Math.max(2, Math.round(L / 0.1)),
    up = (t: number): V3 => {
      // height share the stripe edge reaches: the slope is a trapezium
      const h = t < top[0] ? t / top[0] : t > top[1] ? (1 - t) / (1 - top[1]) : 1,
        q = lin(a, b, t),
        r = lin(d, c, top[1] > top[0] ? Math.max(0, Math.min(1, (t - top[0]) / (top[1] - top[0]))) : 0.5),
        s = t < top[0] ? lin(a, d, h) : t > top[1] ? lin(b, c, h) : r
      return h < 1e-6 ? q : s
    }
  for (let i = 0; i < n; i++) {
    const t0 = i / n,
      t1 = (i + 1) / n,
      green = (i % 2 === 0) === green0,
      tint = green ? GREEN : WHITE,
      p0 = lin(a, b, t0),
      p1 = lin(a, b, t1),
      cuts = [t0, ...top.filter(t => t > t0 + 1e-6 && t < t1 - 1e-6), t1],
      ring: V3[] = [p0, p1, ...cuts.reverse().map(up)].filter(
        (q, k, l) => k === 0 || Math.hypot(...q.map((v, j) => v - l[k - 1][j])) > 1e-4,
      ),
      low = (q: V3, h: number): V3 => [q[0], q[1], q[2] - h],
      tongue: V3[] = [low(p0, HEM), low(lin(p0, p1, 0.25), HEM + 0.045), low(lin(p0, p1, 0.75), HEM + 0.045), low(p1, HEM), p1, p0]
    m.paint({ mat: 'plain', tint })
    if (ring.length > 2) m.face(ring)
    m.face(tongue)
    // the sun shines through the cloth: its underside is not black but a dimmer green and white
    m.paint({ mat: 'plain', tint, k: 0.86 })
    if (ring.length > 2) m.face([...ring].reverse())
    m.face([...tongue].reverse())
  }
}

/** Blossom: a shallow star of four petals that looks along n. */
function star(m: Mesh, c: V3, n: V3, r: number, turn: number, tint: string) {
  const s: V3 = Math.abs(n[2]) > 0.95 ? [1, 0, 0] : [-n[1] / Math.hypot(n[0], n[1]), n[0] / Math.hypot(n[0], n[1]), 0],
    t: V3 = [n[1] * s[2] - n[2] * s[1], n[2] * s[0] - n[0] * s[2], n[0] * s[1] - n[1] * s[0]],
    at = (a: number, k: number, h: number): V3 =>
      [0, 1, 2].map(i => c[i] + (s[i] * Math.cos(a) + t[i] * Math.sin(a)) * k + n[i] * h) as readonly number[] as V3
  m.paint({ mat: 'plain', tint })
  for (let i = 0; i < 4; i++) m.face([at(turn + i * 1.5708, r, 0.4 * r), at(turn + (i + 1) * 1.5708, r, 0.4 * r), c])
}
type Sort = { green: string[]; heads: string[]; n: number; r: number; leaves: number; h: number; tall?: number }
/** `h` is the height of the leaves over the rim, `tall` how far single stalks reach beyond them. */
const SORTS: Sort[] = [
  { green: ['#4f6b38', '#5d7a42'], heads: ['#c9486a', '#d77a92', '#e6c3cc'], n: 22, r: 0.027, leaves: 9, h: 0.22 },
  { green: ['#55703c', '#64804a'], heads: ['#e0a92c', '#e7c65a', '#d98a2a'], n: 20, r: 0.03, leaves: 8, h: 0.2, tall: 0.12 },
  { green: ['#5a7544', '#4b6436'], heads: ['#e6e2d6', '#dcd6c4', '#efeade'], n: 26, r: 0.02, leaves: 7, h: 0.2 },
  { green: ['#51693d', '#6a7f52'], heads: ['#7d5aa3', '#9a7bbd', '#5f4a8c'], n: 20, r: 0.024, leaves: 10, h: 0.24, tall: 0.2 },
  { green: ['#4c6a35', '#5f7c43'], heads: ['#b3322f', '#c4483a', '#8f2630'], n: 12, r: 0.036, leaves: 9, h: 0.3, tall: 0.16 },
  { green: ['#6f8a58', '#7f9668', '#5b7747'], heads: ['#9fae84', '#b9c29c'], n: 5, r: 0.024, leaves: 20, h: 0.34 },
  { green: ['#47603a', '#587049'], heads: ['#8a4a62', '#a56a80', '#6e3f56'], n: 24, r: 0.018, leaves: 8, h: 0.17 },
  { green: ['#5c7440', '#6d8650'], heads: ['#d98fa6', '#e8d5d2', '#c96f8f'], n: 14, r: 0.034, leaves: 10, h: 0.32, tall: 0.22 },
]
/** A zinc bucket with one sort of flowers. */
function bucket(k: number, s: Sort): Part {
  const out = new Part(),
    m = out.m,
    r = random('eimer' + k),
    R = r.range(0.1, 0.155),
    H = r.range(0.18, 0.34)
  lathe(
    m,
    [0, 0, 0],
    [
      [R * 0.76, 0],
      [R, H],
      [R * 0.9, H],
      [R * 0.86, H - 0.05],
    ],
    9,
    ZINC,
  )
  bunch(m, [0, 0, H], R * r.range(1.05, 1.45), s, r)
  return out
}
/** Leaves and blossoms over a pot whose rim lies at c. No two bunches have the same outline: a small dark heart, leaves and stalks of uneven length around it. */
function bunch(m: Mesh, c: V3, R: number, s: Sort, r: Random) {
  lump(
    m,
    [c[0], c[1], c[2] + s.h * 0.2],
    R * 0.8,
    { mat: 'foliage', tint: s.green[0], uv: 2.4, k: 0.8 },
    r.range(0.7, 1),
    Math.floor(r() * 9999),
    6,
  )
  for (let i = 0; i < s.leaves; i++) {
    const a = r() * 6.2832
    m.paint({ mat: 'foliage', tint: r.pick(s.green) })
    blade(
      m,
      c[0] + Math.cos(a) * R * 0.4,
      c[1] + Math.sin(a) * R * 0.4,
      c[2] - 0.03,
      s.h * r.range(0.8, 1.4),
      a,
      R * r.range(0.6, 1.5),
      r.range(0.035, 0.065),
      0.4,
    )
  }
  for (let i = 0; i < s.n; i++) {
    const a = i * 2.39996 + r.range(-0.4, 0.4),
      e = Math.sqrt((i + 0.5) / s.n) * r.range(0.8, 1.1),
      up = s.tall && r.chance(0.6) ? r() * s.tall : 0,
      n: V3 = [Math.cos(a) * e * 0.8, Math.sin(a) * e * 0.8, Math.sqrt(Math.max(0.1, 1 - e * e * 0.64))],
      p: V3 = [
        c[0] + n[0] * R * (1.1 + up),
        c[1] + n[1] * R * (1.1 + up),
        c[2] + s.h * 0.2 + n[2] * R * r.range(0.8, 1.15) + s.h * 0.35 + up,
      ]
    if (up > 0.05) {
      m.paint({ mat: 'foliage', tint: s.green[1] })
      blade(m, c[0], c[1], c[2], p[2] - c[2], a, Math.hypot(p[0] - c[0], p[1] - c[1]), 0.012)
    }
    star(m, p, n, s.r * r.range(0.8, 1.25), r() * 6, r.pick(s.heads))
  }
}
/** Flat wooden crate full of tulips standing close together. */
function crate(k: number, heads: string[]): Part {
  const out = new Part(),
    m = out.m,
    r = random('kiste' + k),
    [w, d, h] = [0.56, 0.36, 0.2]
  for (const y of [-d / 2, d / 2]) for (const z of [0.01, 0.105]) box(m, [0, y, z], w, 0.012, 0.085, 0, WOOD)
  for (const x of [-w / 2, w / 2]) box(m, [x, 0, 0], 0.014, d, h, 0, WOOD)
  m.face(
    [
      [-w / 2, -d / 2, h - 0.04],
      [w / 2, -d / 2, h - 0.04],
      [w / 2, d / 2, h - 0.04],
      [-w / 2, d / 2, h - 0.04],
    ],
    { mat: 'foliage', tint: '#5c7a48' },
  )
  for (let i = 0; i < 26; i++) {
    const x = (((i % 9) + 0.5) / 9 - 0.5) * w * 0.94 + r.range(-0.02, 0.02),
      y = ((Math.floor(i / 9) + 0.5) / 3 - 0.5) * d * 0.9 + r.range(-0.02, 0.02),
      z = h - 0.04,
      t = r.range(0.2, 0.28),
      a = r() * 6.28
    m.paint({ mat: 'foliage', tint: r.pick(['#6d8c58', '#7b9a66', '#5f7e4c']) })
    blade(m, x, y, z, t * 0.95, a, 0.05, 0.035, 0.7)
    // closed tulip: a slim upright bud of four faces
    const c = r.pick(heads),
      b = 0.019,
      q = (e: number, u: number, k2: number): V3 => [x + Math.cos(a + e * 1.5708) * k2, y + Math.sin(a + e * 1.5708) * k2, z + t + u]
    m.paint({ mat: 'plain', tint: c })
    for (let e = 0; e < 4; e++) {
      m.face([q(e, 0.012, b), q(e + 1, 0.012, b), q(e + 1, 0.05, b * 0.8), q(e, 0.05, b * 0.8)])
      m.face([q(e + 1, 0.012, b), q(e, 0.012, b), [x, y, z + t - 0.01]])
    }
  }
  return out
}
/** Low evergreen in a clay pot. */
function pot(k: number): Part {
  const out = new Part(),
    m = out.m,
    r = random('topf' + k)
  lathe(
    m,
    [0, 0, 0],
    [
      [0.1, 0],
      [0.13, 0.17],
      [0.142, 0.17],
      [0.145, 0.21],
      [0.125, 0.21],
      [0.12, 0.18],
    ],
    10,
    { mat: 'plain', tint: '#9c5f45' },
  )
  lump(m, [0, 0, 0.37], 0.2, { mat: 'foliage', tint: r.pick(['#3f5a34', '#4b6640', '#5b7350']), uv: 2 }, 1.05, k + 5, 7)
  for (let i = 0; i < 14; i++) blade(m, 0, 0, 0.24, r.range(0.25, 0.38), r() * 6.28, r.range(0.08, 0.24), 0.035, 0.4)
  return out
}

/** The whole stall. `drop` is how far the carriageway lies below the pavement: the front posts stand in the gutter. */
export function flowerStall(fine: boolean, drop = 0.12): Part {
  const out = new Part(),
    m = out.m,
    r = random('blumenstand'),
    [u0, u1] = [JOINTS[0], JOINTS[4]]
  // solid enough to walk round: the display and the two ends
  box(out.hit, [(u0 + u1) / 2 - 0.3, -2.1, 0], u1 - u0 - 1.6, 1.1, 0.9, 0, 'plain')
  box(out.hit, [u0, -1.7, 0], 0.08, 2.6, 2.1, 0, 'plain')
  if (!fine) {
    const mean: Paint = { mat: 'plain', tint: '#8fa396' },
      P = (x: number, d: number, z: number): V3 => [x, -d, z],
      ring = [P(u0, FRONT, EAVE), P(u1, FRONT, EAVE), P(u1 - HIP, RIDGE, TOP), P(u0 + HIP, RIDGE, TOP)]
    m.face(ring, mean)
    m.face([P(u1, BACK, EAVE), P(u0, BACK, EAVE), P(u0 + HIP, RIDGE, TOP), P(u1 - HIP, RIDGE, TOP)], mean)
    m.face([P(u0, BACK, EAVE), P(u0, FRONT, EAVE), P(u0 + HIP, RIDGE, TOP)], mean)
    m.face([P(u1, FRONT, EAVE), P(u1, BACK, EAVE), P(u1 - HIP, RIDGE, TOP)], mean)
    m.face([P(u0, FRONT, EAVE - HEM), P(u1, FRONT, EAVE - HEM), P(u1, FRONT, EAVE), P(u0, FRONT, EAVE)], mean)
    box(m, [(u0 + u1) / 2 - 0.3, -2.1, 0], u1 - u0 - 1.6, 1.1, 0.75, 0, { mat: 'plain', tint: '#6b6a52' })
    return out
  }
  for (let i = 0; i < 4; i++) {
    const [a, b] = [JOINTS[i], JOINTS[i + 1] - 0.03],
      hl = i === 0 ? HIP : 0,
      hr = i === 3 ? HIP : 0,
      dz = [0.03, -0.02, 0.015, -0.03][i], // no two tents stand equally high
      P = (x: number, d: number, z: number): V3 => [x, -d, z + dz],
      R0 = P(a + hl, RIDGE, TOP),
      R1 = P(b - hr, RIDGE, TOP),
      share: V2 = [hl / (b - a), 1 - hr / (b - a)]
    slope(m, P(a, FRONT, EAVE), P(b, FRONT, EAVE), R1, R0, share, i % 2 === 0)
    slope(m, P(b, BACK, EAVE), P(a, BACK, EAVE), R0, R1, [1 - share[1], 1 - share[0]], i % 2 === 1)
    if (hl) slope(m, P(a, BACK, EAVE), P(a, FRONT, EAVE), R0, R0, [0.42, 0.42], true)
    if (hr) slope(m, P(b, FRONT, EAVE), P(b, BACK, EAVE), R1, R1, [0.58, 0.58], true)
    // frame: tubes under the eaves and the ridge
    for (const [d, z] of [
      [FRONT - 0.12, EAVE - 0.05],
      [BACK + 0.15, EAVE - 0.05],
      [RIDGE, TOP - 0.05],
    ])
      box(m, [(a + b) / 2, -d, z + dz], b - a - 0.1, 0.028, 0.028, 0, TUBE, true)
  }
  for (const [i, u] of JOINTS.entries()) {
    const x = u + (i === 0 ? 0.08 : i === 4 ? -0.1 : 0)
    for (const [d, z] of [
      [FRONT - 0.12, -drop],
      [BACK + 0.15, 0],
    ]) {
      lathe(
        m,
        [x, -d, z],
        [
          [0.017, 0],
          [0.017, EAVE - 0.03 - z],
        ],
        7,
        TUBE,
      )
      box(m, [x, -d, z], 0.12, 0.12, 0.012, 0, { mat: 'metal', tint: '#3b3f3e' })
      box(out.hit, [x, -d, z], 0.06, 0.06, EAVE - z, 0, 'plain')
    }
    box(m, [x, -(FRONT + BACK) / 2, EAVE - 0.08], 0.026, FRONT - BACK - 0.27, 0.026, 0, TUBE, true)
  }
  // before the southern tent a second, lower cloth reaches over the setts (aerial picture; the photo of April 2026 shows its corner)
  const FLY: [number, number, number] = [2.95, 6.1, 4.4],
    fly = (x: number, d: number, z: number): V3 => [x, -d, z]
  slope(
    m,
    fly(FLY[0], FLY[2], EAVE - 0.17),
    fly(FLY[1], FLY[2], EAVE - 0.17),
    fly(FLY[1], FRONT - 0.05, EAVE + 0.04),
    fly(FLY[0], FRONT - 0.05, EAVE + 0.04),
    [0, 1],
    true,
  )
  for (const x of [FLY[0] + 0.06, FLY[1] - 0.06]) {
    lathe(
      m,
      [x, -FLY[2] + 0.12, -drop],
      [
        [0.017, 0],
        [0.017, EAVE - 0.2 + drop],
      ],
      7,
      TUBE,
    )
    box(m, [x, -FLY[2] + 0.12, -drop], 0.12, 0.12, 0.012, 0, { mat: 'metal', tint: '#3b3f3e' })
    box(out.hit, [x, -FLY[2] + 0.12, -drop], 0.06, 0.06, EAVE, 0, 'plain')
    box(m, [x, -(FRONT + FLY[2]) / 2, EAVE - 0.13], 0.026, FLY[2] - FRONT - 0.1, 0.026, 0, TUBE, true)
  }
  // north corner: the green wind net, drawn aside and hanging in folds on both sides of the post
  const folds = (p: (t: number, out: number) => V3, w: number) => {
    const n = 14
    for (let i = 0; i < n; i++) {
      const q = [i / n, (i + 1) / n].map((t, k) => [t * w, (i + k) % 2 ? 0.035 : -0.02] as const),
        ring: V3[] = [p(q[0][0], q[0][1]), p(q[1][0], q[1][1]), p(q[1][0], q[1][1]), p(q[0][0], q[0][1])].map((v, k): V3 => [
          v[0],
          v[1],
          k < 2 ? 0.16 + ((i * 7) % 5) * 0.018 : EAVE - 0.09,
        ])
      m.paint({ mat: 'plain', tint: '#234436', k: i % 2 ? 1.1 : 0.86 })
      m.face(ring)
      m.face([...ring].reverse())
    }
  }
  folds((t, o) => [u1 - 0.16 - t, -FRONT + 0.1 - o, 0], 0.6)
  folds((t, o) => [u1 - 0.08 + o, -FRONT + 0.16 + t, 0], 0.55)

  // south end: clear plastic held by green straps against the wind
  const x = u0 + 0.05,
    [d0, d1] = [BACK + 0.12, FRONT - 0.08],
    strap = (a: number, b: number, z0: number, z1: number) => {
      const q: V3[] = [
        [x, -a, z0],
        [x, -b, z0],
        [x, -b, z1],
        [x, -a, z1],
      ]
      m.face(q, { mat: 'plain', tint: STRAP })
      m.face([...q].reverse(), { mat: 'plain', tint: STRAP, k: 0.8 })
    }
  for (const d of [d0, d0 + 0.86, d0 + 1.72, d1 - 0.07]) strap(d, d + 0.07, 0.02, EAVE - 0.06)
  strap(d0, d1, 0, 0.13)
  const pane: V3[] = [
    [x - 0.004, -d0, 0.13],
    [x - 0.004, -d1, 0.13],
    [x - 0.004, -d1, EAVE - 0.06],
    [x - 0.004, -d0, EAVE - 0.06],
  ]
  out.clear.face(pane, 'plain')
  out.clear.face([...pane].reverse(), 'plain')

  // the display: three steps up from the kerb, buckets on each
  const [s0, s1] = [u0 + 0.35, u1 - 1.5],
    STEP: Paint = { mat: 'plain', tint: '#33382f' },
    rows: V3[] = [
      [2.5, 0, 0.42],
      [2.12, 0.26, 0.4],
      [1.74, 0.52, 0.46],
    ]
  box(m, [(s0 + s1) / 2, -2.12, 0], s1 - s0, 0.36, 0.26, 0, STEP)
  box(m, [(s0 + s1) / 2, -1.74, 0], s1 - s0, 0.4, 0.52, 0, STEP)
  const pots = Array.from({ length: 16 }, (_, i) => bucket(i, SORTS[i % SORTS.length])),
    greens = [pot(1), pot(2), pot(3)],
    tulips = [
      crate(1, ['#d9a23a', '#e3bc5f']),
      crate(2, ['#c9584a', '#d98a72']),
      crate(3, ['#e6dfd0', '#d9c4c9']),
      crate(4, ['#b8476b', '#cf7f96']),
    ]
  for (const [k, [d, z, gap]] of rows.entries()) {
    let at = s0 + 0.22
    if (k === 0) {
      // tulips in crates behind the plastic side, as in the photo
      for (const t of [0, 1, 2, 3]) out.put(tulips[t], [at + 0.1 + t * 0.6, -d, z], r.range(-0.05, 0.05))
      at += 2.5
    }
    while (at < s1 - 0.15) {
      const part = r.chance(k === 0 ? 0.14 : 0.1) ? r.pick(greens) : r.pick(pots)
      out.put(part, [at, -d + r.range(-0.07, 0.07), z], r() * 6.28)
      at += gap * r.range(0.72, 1.2)
    }
  }
  // empty crates, a stool of crates and the seller's green bin at the north end
  const empty = new Part()
  for (const y of [-0.17, 0.17]) for (const z of [0.01, 0.11]) box(empty.m, [0, y, z], 0.5, 0.012, 0.09, 0, WOOD)
  for (const e of [-0.25, 0.25]) box(empty.m, [e, 0, 0], 0.014, 0.34, 0.22, 0, WOOD)
  box(empty.m, [0, 0, 0.005], 0.49, 0.33, 0.012, 0, WOOD)
  for (const [px, d, z, t] of [
    [s1 + 0.42, 2.35, 0, 0.1],
    [s1 + 0.44, 2.33, 0.22, -0.06],
    [s1 + 0.4, 1.8, 0, 0.3],
    [s1 + 1.0, 2.1, 0, 1.4],
  ])
    out.put(empty, [px, -d, z], t)
  box(m, [s1 - 0.9, -1.12, 0], 0.5, 0.55, 0.95, 0.08, { mat: 'plain', tint: '#46653a' })
  box(m, [s1 - 0.9, -1.12, 0.95], 0.54, 0.6, 0.05, 0.08, { mat: 'plain', tint: '#3b5631' })
  // slates for the prices, left blank
  for (let i = 0; i < 9; i++) {
    const px = s0 + 0.8 + i * ((s1 - s0 - 1.2) / 8),
      k = i % 2 ? 2 : 1,
      z = rows[k][1] + 0.62,
      y = -rows[k][0] - 0.12
    box(m, [px, y, z - 0.3], 0.006, 0.006, 0.32, 0, TUBE)
    const q: V3[] = [
      [px - 0.065, y - 0.012, z],
      [px + 0.065, y - 0.012, z],
      [px + 0.065, y + 0.012, z + 0.085],
      [px - 0.065, y + 0.012, z + 0.085],
    ]
    m.face(q, { mat: 'plain', tint: '#d8d5ca' })
    m.face(
      q.map((p, j): V3 => [p[0] + (j === 0 || j === 3 ? 0.008 : -0.008), p[1] - 0.002, p[2] + (j < 2 ? 0.008 : -0.008)]),
      { mat: 'plain', tint: '#2e3230' },
    )
    m.face([...q].reverse(), { mat: 'plain', tint: '#2e3230' })
  }
  return out
}
