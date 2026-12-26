// The lane between the two sides of the Bäckergasse and what stands in it. Its ground is in recipe.json; here are the old dark kerbs with their
// gutters, the pavement that runs level above the yard of the lecture hall with railing, ramp and two stairs, the white wall that climbs to
// Schlossplatz, and the bicycles, bins, tables and lamps. Places come from the aerial picture, for things in the shade from the sight lines of
// two or more photos, heights from the terrain and the laser model of the surface.
import type { BikeKind } from '../../../../../kit/bikes.ts'
import { landmark, Part, type Context } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, facing, lathe, mitres, random, tube } from '../../../../../kit/shapes.ts'
import { frond } from './fronts.ts'
import { sapling } from './gruen.ts'
import { land } from './plans.ts'
import { cycle } from './raeder.ts'
import {
  bin,
  chair,
  circle,
  flat,
  kerb,
  leaves,
  led,
  looks,
  manhole,
  oblong,
  post,
  road,
  sandwich,
  stickers,
  stones,
  table,
  walk,
  weeds,
} from './strasse.ts'

/** Bins that have been out for years. */
const SOOT = '#1e2123',
  TUBE: Paint = { mat: 'paint', tint: '#747b7f' },
  POLE: Paint = { mat: 'paint', tint: '#8c9191' },
  PLASTER: Paint = { mat: 'plaster', tint: '#dfe2e4' },
  /** Its north side never sees the sun. */
  SHADED: Paint = { mat: 'plaster', tint: '#e6e9ec', k: 1.25 },
  GREYED: Paint = { mat: 'plaster', tint: '#a9acae' },
  CEMENT: Paint = { mat: 'concrete', tint: '#a5a39b' },
  STEP: Paint = { mat: 'concrete', tint: '#99968d' },
  SLABS: Paint = { mat: 'paving', tint: '#62615f' },
  TAR: Paint = { mat: 'asphalt', tint: '#7b7974' },
  BLACK: Paint = { mat: 'paint', tint: '#1f2122' },
  WHITE: Paint = { mat: 'paint', tint: '#e2e1da' },
  RED: Paint = { mat: 'paint', tint: '#b3262a' }

/** Kerbs with the road on their left: the same points as the carriageway in recipe.json. */
const SOUTH: readonly V2[] = [
    [49.4, 83.7],
    [52.4, 82.55],
    [55.6, 81.2],
    [59.5, 79.15],
    [62.6, 77.75],
    [65.1, 76.6],
    [67.76, 75.34],
    [71.13, 74],
    [74, 72.75],
    [77.3, 71.25],
    [80.4, 69.91],
    [83.1, 68.74],
    [86.2, 67.4],
    [90, 65.76],
    [93.6, 64.2],
    [97.3, 62.6],
    [100, 61.42],
    [104, 59.7],
    [107, 58.45],
    [112, 56.74],
    [118, 54.7],
    [124, 52.7],
    [130, 50.65],
    [136, 48.6],
    [142, 46.6],
    [149.1, 44.2],
    [153.8, 42.87],
    [156.7, 41.55],
    [159, 40.4],
    [160.6, 39.2],
    [161.4, 37.7],
    [162.3, 35.4],
    [162.75, 33.6],
    [162.9, 31],
  ],
  NORTH: readonly V2[] = [
    [173.6, 50.9],
    [171.2, 48.3],
    [169.2, 46.6],
    [167.4, 45.7],
    [165, 45.2],
    [159.1, 46.1],
    [155, 46.75],
    [150, 48.6],
    [145, 50.15],
    [140, 51.75],
    [135, 53.6],
    [130.5, 55.2],
    [124.7, 57.4],
    [119.5, 59.2],
    [114, 61.1],
    [109.1, 62.9],
    [104.7, 64.25],
    [101.6, 65.5],
    [98, 67.05],
    [93.6, 68.8],
    [90.4, 69.9],
    [85, 72.35],
    [80.16, 74.55],
    [76.83, 76],
    [72, 78.2],
    [67.6, 80.2],
    [62.9, 82.2],
    [59.6, 83.7],
    [57.3, 84.8],
    [54.7, 86.1],
    [51.8, 87.6],
    [49.7, 88.7],
  ],
  /** Outer edge of the raised pavement, where its railing stands. */
  RIM: readonly V2[] = [
    [72.3, 70.75],
    [76.3, 69.15],
    [80.6, 67.45],
    [84.6, 65.85],
    [89, 64.1],
    [94.35, 62],
    [99.2, 60.42],
  ],
  /** Outside of the white wall, its top falling from three metres to the height of a knee. */
  WALL: readonly V2[] = [
    [68.1, 74.45],
    [64, 76.2],
    [60, 77.95],
    [55.9, 79.75],
    [52.4, 81.25],
    [48.3, 82.95],
  ]

/** How far it is from p along n to a row of points. */
function reach(p: V2, n: V2, l: readonly V2[]) {
  for (let i = 1; i < l.length; i++) {
    const [a, b] = [l[i - 1], l[i]],
      d = [b[0] - a[0], b[1] - a[1]],
      k = n[0] * d[1] - n[1] * d[0]
    if (Math.abs(k) < 1e-9) continue
    const s = ((a[0] - p[0]) * d[1] - (a[1] - p[1]) * d[0]) / k,
      t = ((a[0] - p[0]) * n[1] - (a[1] - p[1]) * n[0]) / k
    if (t > -0.02 && t < 1.02 && s > 0) return s
  }
  return 1
}
/** The raised pavement: every metre its inner and outer edge. It lies level where the surveyed ground already falls to the yard. */
const DECK = (() => {
  const p = stones(SOUTH.slice(7, 17)),
    off = mitres(p, false)
  return p.map((q, i) => {
    const L = Math.hypot(...off[i]),
      n: V2 = [off[i][0] / L, off[i][1] / L],
      w = reach(q, n, RIM) + 0.02,
      z = walk(...q) + 0.012
    let end = z
    for (let d = 0.4; d <= w; d += 0.2) end = Math.max(end, z + ((land(q[0] + n[0] * d, q[1] + n[1] * d) + 0.075 - z) * w) / d)
    return { q, n, w, z, end: Math.min(end, z + 0.16) }
  })
})()
/** Height of the raised pavement at a point. */
function deck(x: number, y: number) {
  let best = DECK[0],
    far = 1e9
  for (const k of DECK) {
    const d = Math.abs((x - k.q[0]) * k.n[1] - (y - k.q[1]) * k.n[0])
    if (d < far) [best, far] = [k, d]
  }
  const d = (x - best.q[0]) * best.n[0] + (y - best.q[1]) * best.n[1]
  return best.z + ((best.end - best.z) * Math.max(0, Math.min(best.w, d))) / best.w
}

/** Gutter stones beside a kerb: `rows` of them, each `w` wide and about `l` long, every one its own shade. They cover the kit's setts, whose
 *  pale and dark stones this lane does not have. */
export function gutter(
  m: Mesh,
  line: readonly V2[],
  rows: number,
  w: number,
  l: number,
  tint: string,
  mat: 'stone' | 'concrete',
  seed: string,
) {
  const q = random(seed),
    p = line.flatMap((b, i): V2[] => {
      if (!i) return [b]
      const a = line[i - 1],
        n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / l))
      return Array.from({ length: n }, (_, k): V2 => [a[0] + ((b[0] - a[0]) * (k + 1)) / n, a[1] + ((b[1] - a[1]) * (k + 1)) / n])
    }),
    off = mitres(p, false),
    at = (i: number, d: number, t: number, h = 0.03): V3 => {
      const [x, y] = [0, 1].map(k => p[i][k] + (p[i + 1][k] - p[i][k]) * t + (off[i][k] * (1 - t) + off[i + 1][k] * t) * d)
      return [x, y, road(x, y) + h]
    }
  for (let i = 0; i + 1 < p.length; i++)
    for (let k = 0; k < rows; k++) {
      const d = -0.022 - k * w
      m.paint({ mat, tint, k: q.range(0.82, 1.12) })
      m.face([at(i, d - w + 0.006, 0.012), at(i, d, 0.012), at(i, d, 0.988), at(i, d - w + 0.006, 0.988)])
      if (k === rows - 1)
        m.face([at(i, d - w - 0.02, 0.012, 0), at(i, d - w + 0.006, 0.012), at(i, d - w + 0.006, 0.988), at(i, d - w - 0.02, 0.988, 0)])
    }
}

/** A wall along a → b, its outside on the right. Foot and top are heights at both ends. */
export function wall(out: Part, a: V2, b: V2, t: number, foot: V2, top: V2, p: Paint, lid: Paint, streaks = 0) {
  const m = out.m,
    L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [nx, ny] = [((b[1] - a[1]) / L) * t, (-(b[0] - a[0]) / L) * t],
    [c, d]: V2[] = [
      [a[0] - nx, a[1] - ny],
      [b[0] - nx, b[1] - ny],
    ],
    at = (q: V2, z: number): V3 => [q[0], q[1], z]
  m.face([at(a, foot[0]), at(b, foot[1]), at(b, top[1]), at(a, top[0])], p)
  m.face([at(d, foot[1]), at(c, foot[0]), at(c, top[0]), at(d, top[1])], p)
  m.face([at(c, foot[0]), at(a, foot[0]), at(a, top[0]), at(c, top[0])], p)
  m.face([at(b, foot[1]), at(d, foot[1]), at(d, top[1]), at(b, top[1])], p)
  m.face([at(a, top[0]), at(b, top[1]), at(d, top[1]), at(c, top[0])], lid)
  if (streaks) {
    const f = new Face([a[0], a[1], 0], [nx / t, ny / t, 0])
    out.stain('ledge', f, 0, Math.min(...top) - 1.3, L, Math.min(...top), streaks)
  }
  out.hit.solid = true
  box(
    out.hit,
    [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2, Math.min(...foot)],
    L,
    t,
    (top[0] + top[1]) / 2 - Math.min(...foot),
    Math.atan2(b[1] - a[1], b[0] - a[0]),
    'plain',
  )
}
/** Tubes at the given heights over a line, on posts that stand `gap` apart. */
function rails(out: Part, l: readonly V3[], heights: readonly number[], gap: number, fine: boolean, solid = true) {
  const m = out.m,
    r = 0.021
  for (const h of heights)
    tube(
      m,
      l.map(q => [q[0], q[1], q[2] + h]),
      r,
      fine ? 6 : 3,
      TUBE,
    )
  const top = Math.max(...heights)
  let left = 0
  for (let i = 0; i + 1 < l.length; i++) {
    const [a, b] = [l[i], l[i + 1]],
      L = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (fine)
      for (; left <= L + 0.02; left += gap) {
        const k = Math.min(1, left / L),
          q = [0, 1, 2].map(j => a[j] + (b[j] - a[j]) * k)
        tube(
          m,
          [
            [q[0], q[1], q[2] - 0.1],
            [q[0], q[1], q[2] + top],
          ],
          r,
          6,
          TUBE,
        )
      }
    left -= L
    if (!solid) continue
    out.hit.solid = true
    box(out.hit, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.min(a[2], b[2])], L, 0.06, top, Math.atan2(b[1] - a[1], b[0] - a[0]), 'plain')
  }
}
/** Steps from a place at height `z0` in the direction `turn` (radians), each `run` deep and `rise` high; negative: down. */
function flight(out: Part, [x, y]: V2, turn: number, w: number, n: number, run: number, z0: number, rise: number, deep: number) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)]
  for (let i = 0; i < n; i++) {
    const d = (i + 0.5) * run,
      z = z0 + rise * (i + 1)
    for (const m of [out.m, out.hit]) {
      m.solid = true
      box(m, [x + c * d, y + s * d, z - deep], run + 0.02, w, deep, turn, m === out.m ? STEP : 'plain')
    }
  }
}

/** The lane's lamps: a thin pole full of stickers, a short arm, a flat round head like a mushroom over the road. */
function lamp(out: Part, x: number, y: number, z: number, to: number, fine: boolean, seed: string) {
  const m = out.m,
    f = looks(x, y, z, to)
  lathe(
    m,
    [x, y, z - 0.05],
    fine
      ? [
          [0.072, 0],
          [0.072, 1.1],
          [0.055, 1.16],
          [0.04, 4.3],
        ]
      : [
          [0.06, 0],
          [0.04, 4.3],
        ],
    fine ? 10 : 5,
    POLE,
  )
  tube(m, [f.at(0, 4.15), f.at(0, 4.36, 0.05), f.at(0, 4.44, 0.2), f.at(0, 4.46, 0.42)], 0.03, fine ? 6 : 3, POLE)
  lathe(
    m,
    f.at(0, 4.38, 0.5),
    [
      [0.27, 0],
      [0.27, 0.03],
      [0.22, 0.12],
      [0.1, 0.18],
      [0, 0.19],
    ],
    fine ? 16 : 6,
    { mat: 'paint', tint: '#a4a8a6' },
  )
  if (!fine) return
  // the glass below, seen by whoever stands under it
  m.face(
    [...circle(0, 0, 0.265, 16)].reverse().map((q): V3 => [f.at(0, 0, 0.5)[0] + q[0], f.at(0, 0, 0.5)[1] + q[1], z + 4.38]),
    {
      mat: 'lacquer',
      tint: '#d9dad2',
    },
  )
  stickers(m, [x, y, z], 0.076, 0.5, 1, 7, `${seed} low`)
  stickers(m, [x, y, z], 0.058, 1.15, 2.6, 24, seed)
  out.hit.solid = true
  box(out.hit, [x, y, z - 0.1], 0.18, 0.18, 2.6, 0, 'plain')
}
/** Steel post against parking, its head cut off at a slant. */
function bollard(out: Part, x: number, y: number, z: number, lean: number, striped: boolean) {
  const p: Paint = { mat: 'paint', tint: '#6f7678' },
    at = (h: number): V3 => [x + lean * h, y + lean * 0.4 * h, z + h]
  tube(out.m, [at(-0.05), at(0.9)], 0.034, 8, p, true)
  if (striped) for (const h of [0.62, 0.74]) tube(out.m, [at(h), at(h + 0.06)], 0.0365, 8, h > 0.7 ? RED : WHITE)
  out.hit.solid = true
  box(out.hit, [x, y, z], 0.08, 0.08, 0.9, 0, 'plain')
}
/** A tall tapered pot, square, with a bush in it. */
function pot(
  out: Part,
  x: number,
  y: number,
  z: number,
  turn: number,
  w: number,
  h: number,
  p: Paint,
  bush: number,
  tints: readonly string[],
) {
  const o = new Part(),
    m = o.m,
    q = random(`pot ${x}`),
    [a, b] = [w * 0.36, w * 0.5]
  for (const n of [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ]) {
    const f = new Face([0, 0, 0], [n[0], n[1], 0])
    m.face([f.at(-a, 0, a), f.at(a, 0, a), f.at(b, h, b), f.at(-b, h, b)], p)
    m.face([f.at(b, h, b), f.at(b - 0.04, h, b - 0.04), f.at(-b + 0.04, h, b - 0.04), f.at(-b, h, b)].reverse(), p)
  }
  box(m, [0, 0, h - 0.12], w - 0.08, w - 0.08, 0.06, 0, { mat: 'soil', tint: '#4a3d30' })
  for (let i = 0; i < Math.round(bush * 420); i++) {
    const w0 = q.range(0, 6.283),
      k = q(),
      r = bush * 0.5 * Math.sin(k * 2.6 + 0.35) * q.range(0.35, 1)
    frond(
      m,
      [Math.cos(w0) * r, Math.sin(w0) * r, h - 0.05 + bush * k],
      w0 + q.range(-0.7, 0.7),
      q.range(0.13, 0.24),
      q.range(-0.02, 0.1),
      { mat: 'forest', tint: q.pick(tints), k: q.range(0.7, 1.15) },
      4,
      0.24,
    )
  }
  o.hit.solid = true
  box(o.hit, [0, 0, 0], w, w, h, 0, 'plain')
  out.put(o, [x, y, z], turn)
}
/** A big black container on four wheels, its lid slanting to the front (−y). */
function container(lid: string): Part {
  const out = new Part(),
    m = out.m,
    body: Paint = { mat: 'plain', tint: '#2b2e30' },
    [w, d] = [0.66, 0.5]
  for (const [n, half, deep] of [
    [[0, -1, 0], w, d],
    [[1, 0, 0], d, w],
    [[0, 1, 0], w, d],
    [[-1, 0, 0], d, w],
  ] as [V3, number, number][]) {
    const f = new Face([0, 0, 0], n)
    m.face(
      [f.at(-half + 0.08, 0.2, deep - 0.08), f.at(half - 0.08, 0.2, deep - 0.08), f.at(half, 1.08, deep), f.at(-half, 1.08, deep)],
      body,
    )
    for (const u of [-0.5, 0, 0.5]) f.block(m, u * half - 0.02, 0.3, u * half + 0.02, 1.04, deep - 0.08, deep + 0.012, body)
  }
  box(m, [0, 0, 1.08], w * 2 + 0.06, d * 2 + 0.08, 0.05, 0, body, true)
  // the lid is a vault
  const cap: Paint = { mat: 'plain', tint: lid },
    arc = Array.from({ length: 7 }, (_, i): V2 => [-d + (i / 6) * d * 2, 1.13 + 0.2 * Math.sin(0.35 + (i / 6) * 2.4) - 0.07])
  for (let i = 0; i < 6; i++) {
    const [a, b] = [arc[i], arc[i + 1]]
    m.face(
      [
        [-w, a[0], a[1]],
        [w, a[0], a[1]],
        [w, b[0], b[1]],
        [-w, b[0], b[1]],
      ],
      cap,
    )
  }
  for (const x of [-w, w]) {
    const ring = [...arc.map((q): V3 => [x, q[0], q[1]]), [x, d, 1.1] as V3, [x, -d, 1.1] as V3]
    m.face(x > 0 ? [ring[8], ring[7], ...ring.slice(0, 7).reverse()] : ring, cap)
  }
  for (const [x, y] of [
    [-0.5, -0.33],
    [0.5, -0.33],
    [0.5, 0.33],
    [-0.5, 0.33],
  ])
    tube(
      m,
      [
        [x - 0.03, y, 0.1],
        [x + 0.03, y, 0.1],
      ],
      0.1,
      9,
      BLACK,
      true,
    )
  out.hit.solid = true
  box(out.hit, [0, 0, 0], w * 2, d * 2, 1.2, 0, 'plain')
  return out
}
/** White with black patches like a cow, a round flap in its dome. */
function cow(out: Part, x: number, y: number, z: number) {
  const m = out.m,
    q = random('cow')
  lathe(
    m,
    [x, y, z],
    [
      [0.17, 0],
      [0.21, 0.5],
      [0.225, 0.52],
      [0.225, 0.56],
      [0.2, 0.66],
      [0.12, 0.74],
      [0, 0.77],
    ],
    18,
    { mat: 'lacquer', tint: '#dedfda' },
  )
  for (let i = 0; i < 11; i++) {
    const a = i * 0.62 + q.range(-0.15, 0.15),
      v = q.range(0.1, 0.42),
      f = new Face([x + Math.cos(a) * 0.17, y + Math.sin(a) * 0.17, z], [Math.cos(a), Math.sin(a), 0]),
      out = (u: number, h: number) => 0.012 + (0.04 * h) / 0.5 - (u * u) / 0.4
    m.face(
      Array.from({ length: 8 }, (_, k) => {
        const [u, h] = [Math.cos(k * 0.785) * q.range(0.035, 0.07), v + Math.sin(k * 0.785) * q.range(0.05, 0.1)]
        return f.at(u, h, out(u, h))
      }),
      { mat: 'plain', tint: '#1c1d1e' },
    )
  }
  out.hit.solid = true
  box(out.hit, [x, y, z], 0.4, 0.4, 0.75, 0, 'plain')
}
/** Begin and end of a zone where one drives slowly: a square white plate, grey on the way out. */
function zone(out: Part, x: number, y: number, z: number, h: number, bearing: number) {
  post(out, x, y, z, 0.03, h + 0.35, POLE)
  const f = looks(x, y, z, bearing),
    back = looks(x, y, z, bearing + 180),
    m = out.m
  for (const [g, ring, ink] of [
    [f, RED, '#1d1d1c'],
    [back, { mat: 'paint', tint: '#9a9c9b' }, '#8a8c8b'],
  ] as [Face, Paint, string][]) {
    flat(m, g, oblong(0, h, 0.6, 0.6), 0.05, WHITE, circle(0, h + 0.05, 0.21))
    flat(m, g, circle(0, h + 0.05, 0.21), 0.05, ring, circle(0, h + 0.05, 0.165))
    flat(m, g, circle(0, h + 0.05, 0.165), 0.05, WHITE)
    out.signs.push({
      text: '30',
      at: g.at(0, h + 0.05, 0.06),
      bearing: g === f ? bearing : bearing + 180,
      w: 0.2,
      h: 0.15,
      kind: 'letters',
      fg: ink,
    })
    out.signs.push({
      text: 'ZONE',
      at: g.at(0, h - 0.225, 0.06),
      bearing: g === f ? bearing : bearing + 180,
      w: 0.34,
      h: 0.085,
      kind: 'letters',
      fg: ink,
    })
  }
  for (const e of [-0.05, 0, 0.05])
    m.face(
      [
        [-0.2 + e, h - 0.17],
        [-0.185 + e, h - 0.185],
        [0.2 + e, h + 0.2],
        [0.185 + e, h + 0.215],
      ].map(([u, v]) => back.at(u, v, 0.062)),
      { mat: 'paint', tint: '#6f7170' },
    )
}

function build({ fine }: Context): Part {
  const all = new Part(),
    m = all.m,
    q = random('lane')

  // ---- the white wall towards Schlossplatz
  const crest = (x: number) => 60.64 - ((x - 48.3) / 19.8) * 1.89
  for (let i = 0; i + 1 < WALL.length; i++) {
    const [a, b] = [WALL[i], WALL[i + 1]],
      f = (p: V2) => land(...p) - 0.6
    wall(all, a, b, 0.24, [f(a), f(b)], [crest(a[0]), crest(b[0])], SHADED, PLASTER, 0.3)
  }

  // ---- the raised pavement, in the direction of the lane so that its slabs lie along it
  const turn = -0.4,
    [c, s] = [Math.cos(turn), Math.sin(turn)],
    [ox, oy] = [85, 66],
    own = (x: number, y: number, z: number): V3 => [(x - ox) * c + (y - oy) * s, -(x - ox) * s + (y - oy) * c, z],
    path = new Part(),
    edge = (i: number, d: number, z: number) => own(DECK[i].q[0] + DECK[i].n[0] * d, DECK[i].q[1] + DECK[i].n[1] * d, z)
  for (let i = 0; i + 1 < DECK.length; i++) {
    const [a, b] = [DECK[i], DECK[i + 1]]
    path.m.face([edge(i, 0.16, a.z), edge(i, a.w, a.end), edge(i + 1, b.w, b.end), edge(i + 1, 0.16, b.z)], SLABS)
    if (i % 3) continue
    const e = DECK[Math.min(DECK.length - 1, i + 3)],
      p = own(...([(a.q[0] + e.q[0]) / 2, (a.q[1] + e.q[1]) / 2, 0] as V3)),
      [u, v] = [own(a.q[0], a.q[1], 0), own(e.q[0], e.q[1], 0)],
      t = Math.atan2(v[1] - u[1], v[0] - u[0]),
      w = (a.w + e.w) / 2,
      top = (a.z + a.end + e.z + e.end) / 4
    path.hit.solid = true
    box(
      path.hit,
      [p[0] + Math.sin(t) * (w / 2), p[1] - Math.cos(t) * (w / 2), top - 1.4],
      Math.hypot(v[0] - u[0], v[1] - u[1]),
      w,
      1.4,
      t,
      'plain',
    )
  }
  // its landing at the lane's end of the ramp
  const LAND = 58.07
  path.m.face(
    (
      [
        [71.2, 69.3],
        [71.9, 68.35],
        [75, 67],
        [76.3, 69.15],
        [72.3, 70.75],
        [71.55, 71.2],
      ] as V2[]
    ).map(p => own(p[0], p[1], LAND)),
    TAR,
  )
  all.put(path, [ox, oy, 0], turn)

  // the edge towards the yard: concrete, further east a wall with a white top
  const rim = (k: number): V3 => [RIM[k][0], RIM[k][1], deck(...RIM[k])]
  for (let i = 0; i + 1 < RIM.length; i++) {
    const [a, b] = [rim(i), rim(i + 1)],
      last = i === RIM.length - 2,
      up = last ? 0.42 : 0.03
    // outside, the south, lies on the right of west → east; the wall stands beyond the edge
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      [nx, ny] = [((b[1] - a[1]) / L) * 0.28, (-(b[0] - a[0]) / L) * 0.28]
    wall(
      all,
      [a[0] + nx, a[1] + ny],
      [b[0] + nx, b[1] + ny],
      0.28,
      [56.3, 56.3],
      [a[2] + up, b[2] + up],
      CEMENT,
      last ? PLASTER : CEMENT,
      0.8,
    )
  }
  const inset = ([x, y, z]: V3, up: number): V3 => [x - 0.05, y - 0.13, z + up]
  rails(
    all,
    [0, 1, 2, 3, 4, 5].map(k => inset(rim(k), 0.03)),
    [0.12, 0.55, 0.98],
    1.95,
    fine,
  )
  rails(all, [inset(rim(5), 0.42), inset(rim(6), 0.42)], [0.2, 0.6], 1.7, fine, false)

  // ---- the ramp behind it, from the landing down to the yard, with a railing of its own
  const RAMP: [x: number, y: number, z: number][] = [
      [76, 68.75, LAND],
      [80.45, 67.03, 57.76],
      [84.45, 65.43, 57.4],
      [88.85, 63.68, 57.02],
      [92, 62.45, 56.75],
    ],
    side = (i: number, d: number, up: number): V3 => {
      const [a, b] = [RAMP[Math.max(0, i - 1)], RAMP[Math.min(RAMP.length - 1, i + 1)]],
        L = Math.hypot(b[0] - a[0], b[1] - a[1])
      return [RAMP[i][0] + ((b[1] - a[1]) / L) * d, RAMP[i][1] - ((b[0] - a[0]) / L) * d, RAMP[i][2] + up]
    }
  for (let i = 0; i + 1 < RAMP.length; i++) {
    m.face([side(i, 0, 0.012), side(i, 1.85, 0.012), side(i + 1, 1.85, 0.012), side(i + 1, 0, 0.012)], TAR)
    const [a, b] = [side(i, 1.95, 0), side(i + 1, 1.95, 0)],
      [p, r] = [side(i, 0.92, 0), side(i + 1, 0.92, 0)],
      t = Math.atan2(r[1] - p[1], r[0] - p[0]),
      n = 3
    wall(all, [a[0], a[1]], [b[0], b[1]], 0.12, [56.3, 56.3], [a[2] + 0.1, b[2] + 0.1], CEMENT, CEMENT)
    all.hit.solid = true
    for (let k = 0; k < n; k++) {
      const e = (k + 0.5) / n
      box(
        all.hit,
        [p[0] + (r[0] - p[0]) * e, p[1] + (r[1] - p[1]) * e, 56],
        Math.hypot(r[0] - p[0], r[1] - p[1]) / n + 0.05,
        1.9,
        p[2] + (r[2] - p[2]) * e - 56,
        t,
        'plain',
      )
    }
  }
  rails(all, [[71.85, 68.2, LAND], [75.1, 66.85, LAND], ...RAMP.map((_, i) => side(i, 1.9, 0.1)).slice(1)], [0.45, 0.9], 1.9, fine)

  // ---- stairs: from the path down to the yard, and at the other end up again
  const TILT = (-9.68 * Math.PI) / 180
  flight(all, [69.05, 70.35], TILT - Math.PI / 2, 4.6, 7, 0.36, 58.16, -0.17, 1.9)
  flight(all, [96.45, 59.2], TILT, 3.3, 9, 0.34, 56.82, 0.172, 1.2)
  wall(all, [66.05, 68], [66.6, 71.1], 0.24, [56.4, 56.4], [58.6, 58.6], PLASTER, PLASTER, 0.6)
  // a low wall beside the second one, with a plate that says whose yard it is
  wall(all, [99.72, 57.3], [98.3, 48.3], 0.26, [56.6, 56.6], [59.2, 59.2], GREYED, GREYED, 0.6)
  for (const [x, y, x1, y1] of [
    [66.95, 70.4, 66.55, 67.9],
    [71.35, 69.75, 70.93, 67.2],
  ])
    rails(
      all,
      [
        [x, y, 58.2],
        [x1, y1, 57],
      ],
      [0.9],
      1.25,
      fine,
      false,
    )
  for (const [x, y, x1, y1] of [
    [96.7, 60.75, 99.6, 60.25],
    [96.15, 57.45, 99.1, 56.95],
  ])
    rails(
      all,
      [
        [x, y, 57],
        [x1, y1, 58.35],
      ],
      [0.45, 0.9],
      1.45,
      fine,
      false,
    )

  // ---- the ends of the lane: its kerb sinks away under the pavement of Schlossplatz
  for (let i = 0; i < 6; i++) {
    const at = (k: number, d: number): V3 => {
        const [x, y] = [49.4 + 0.3 * k + d, 83.55 + 5.3 * k]
        return [x, y, d > 0.5 ? road(x, y) + 0.004 : walk(x, y) + 0.024]
      },
      [a, b] = [i / 6, (i + 1) / 6]
    m.face([at(b, -0.3), at(a, -0.3), at(a, 1.1), at(b, 1.1)], { mat: 'paving', tint: '#6f6b64' })
  }

  // ---- lamps
  lamp(all, 93.1, 62.55, deck(93.1, 62.55), 22, fine, 'lamp east')
  lamp(all, 68.05, 74.42, walk(68.05, 74.42), 25, fine, 'lamp west')
  lamp(all, 120.6, 53.15, walk(120.6, 53.15), 20, fine, 'lamp far')
  led(all, 47.4, 83.6, 10.4, 268, fine)
  all.put(container('#26292b'), [46.75, 78.2, walk(46.75, 78.2)], facing(280))
  all.put(container('#c4a21f'), [46.45, 76.4, walk(46.45, 76.4)], facing(280))
  if (!fine) return shift(all)

  // the wall's plate, dark with two lines of small print nobody can read from the lane
  const plate = new Face([51.6, 81.6, 0], [0.39, 0.92, 0])
  plate.block(m, -0.32, 59.1, 0.32, 59.52, 0, 0.03, { mat: 'paint', tint: '#2f3336' })
  for (const [v, w] of [
    [59.38, 0.42],
    [59.27, 0.34],
    [59.2, 0.38],
  ])
    plate.panel(m, -0.26, v, -0.26 + w, v + 0.018, 0.034, { mat: 'paint', tint: '#a9adae' })
  const notice = new Face([99.45, 55.6, 0], [0.9858, -0.1681, 0])
  notice.block(m, -0.3, 58.62, 0.3, 58.98, 0, 0.03, { mat: 'paint', tint: '#7d3a34' })
  notice.panel(m, -0.27, 58.65, 0.27, 58.95, 0.034, { mat: 'paint', tint: '#dcdad2' })
  zone(all, 48.75, 83.35, walk(48.75, 83.35), 2.6, 258)
  // back of the sign that warns whoever comes the other way
  {
    const [x, y] = [77.7, 70.05],
      z = deck(x, y),
      f = looks(x, y, z, 293)
    post(all, x, y, z, 0.03, 2.75, POLE)
    const tri: V2[] = [
      [-0.45, 2.05],
      [0.45, 2.05],
      [0, 2.83],
    ]
    m.face(tri.map(p => f.at(p[0], p[1], 0.05)).reverse(), { mat: 'paint', tint: '#83888a' })
    flat(m, f, tri, 0.055, RED, [
      [-0.32, 2.13],
      [0.32, 2.13],
      [0, 2.68],
    ])
    flat(
      m,
      f,
      [
        [-0.32, 2.13],
        [0.32, 2.13],
        [0, 2.68],
      ],
      0.055,
      WHITE,
    )
    f.block(m, -0.04, 2.2, 0.04, 2.5, 0.052, 0.062, BLACK)
    stickers(m, [x, y, z], 0.031, 0.8, 1.7, 5, 'warning')
  }

  // ---- along the railing
  for (const [x, y, lean, red] of [
    [72.6, 72.85, 0.03, 0],
    [74.05, 72.2, -0.01, 0],
    [75.5, 71.55, 0.07, 0],
    [76.95, 70.9, 0, 1],
    [78.4, 70.2, 0.015, 0],
  ])
    bollard(all, x, y, deck(x, y), lean, red === 1)
  for (const [x, y, lid, b] of [
    [80.5, 68.05, '#2d5f9a', 22],
    [82.3, 67.35, '#c4a21f', 25],
    [90.9, 63.9, '#3a3d3f', 18],
  ] as [number, number, string, number][])
    all.put(bin(lid, SOOT), [x, y, deck(x, y)], facing(b))

  type Bike = [x: number, y: number, bearing: number, kind: BikeKind, tint: string, basket: boolean, lean: number]
  const BIKES: Bike[] = [
      [73.35, 70.95, 118, 'trekking', '#cfd2d1', false, 0.08],
      [75.25, 70.25, 108, 'diamond', '#c9ccca', false, 0.1],
      [79.1, 68.95, 128, 'holland', '#b3386f', false, 0.07],
      [54.9, 80.5, 113, 'diamond', '#2a4d43', false, -0.1],
    ],
    tints = ['#1c1e1f', '#23272a', '#2a2d32', '#5d6569', '#273449', '#1f2224', '#33383b', '#1b1d1e', '#26292c', '#454b4e'],
    kinds: BikeKind[] = ['holland', 'trekking', 'diamond', 'trekking', 'holland']
  // so close that their handlebars touch, some half in front of others
  for (let x = 84; x < 99.4; x += q.range(0.66, 0.98)) {
    if (Math.abs(x - 90.9) < 0.5 || Math.abs(x - 93.1) < 0.24) continue
    let i = 1
    while (i < RIM.length - 1 && RIM[i][0] < x) i++
    const [a, b] = [RIM[i - 1], RIM[i]],
      y = a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])
    BIKES.push([
      x + 0.12,
      y + 0.72,
      62 + q.range(-14, 12) + (q() < 0.3 ? 180 : 0),
      q.pick(kinds),
      q.pick(tints),
      q() < 0.06,
      q.range(-0.09, 0.09),
    ])
  }
  for (const [x, y, b, k, tint, basket, lean] of BIKES)
    all.put(cycle(k, tint, basket, lean, fine), [x, y, x > 71 ? deck(x, y) : walk(x, y)], facing(b))

  // ---- in front of the houses
  /** A place `u` metres from the kerb's point at x, towards the houses. */
  const beside = (x: number, d: number): V3 => {
    let i = 1
    while (i < NORTH.length - 1 && NORTH[i][0] > x) i++
    const [a, b] = [NORTH[i], NORTH[i - 1]],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      k = (x - a[0]) / (b[0] - a[0]),
      [X, Y] = [x - ((b[1] - a[1]) / L) * d, a[1] + (b[1] - a[1]) * k + ((b[0] - a[0]) / L) * d]
    return [X, Y, d > 0 ? walk(X, Y) : road(X, Y)]
  }
  for (const [x, d, lid, b] of [
    [55.6, 0.75, '#c4a21f', 205],
    [94.6, 0.72, '#c4a21f', 203],
    [97.2, 0.75, '#2d5f9a', 206],
    [100.9, 0.72, '#2d5f9a', 202],
    [116.4, 0.72, '#5a4331', 199],
    [117.1, 0.74, '#5a4331', 201],
    [117.85, 0.7, '#5a4331', 197],
  ] as [number, number, string, number][])
    all.put(bin(lid, SOOT), beside(x, d), facing(b))
  const pots: Paint = { mat: 'paint', tint: '#3a3e41' }
  for (const [x, h, bush] of [
    [60.35, 0.78, 0.5],
    [61.95, 0.74, 0.34],
  ]) {
    const [X, Y, Z] = beside(x, 0.85)
    pot(all, X, Y, Z, -0.44, 0.36, h, pots, bush, ['#54683d', '#617648', '#4b5e37', '#6f8052'])
  }
  {
    const [X, Y, Z] = beside(102.3, 0.78)
    pot(all, X, Y, Z, -0.36, 0.52, 0.5, { mat: 'concrete', tint: '#a8a69f' }, 0.35, ['#5f7a48', '#6d8552'])
    all.put(sapling(1.75, 0.55, 0.42, 9, ['#5f7a48', '#6d8552', '#54703f'], true, 'oleander'), [X, Y, Z])
  }
  for (const [x, d, b, k, tint, basket, lean] of [
    [95.9, 0.55, 112, 'trekking', '#26282a', false, -0.09],
    [106, 0.6, 291, 'trekking', '#1f2224', true, 0.1],
    [82.6, 0.42, 295, 'trekking', '#3b4a52', false, 0.1],
    [126.6, 0.6, 111, 'holland', '#23262a', true, -0.1],
    [138.6, 0.62, 290, 'diamond', '#6b7276', false, 0.1],
  ] as [number, number, number, BikeKind, string, boolean, number][])
    all.put(cycle(k, tint, basket, lean, fine), beside(x, d), facing(b))

  // the café has its tables on the road
  const seat = chair(BLACK, BLACK),
    top = table(BLACK, BLACK)
  for (const [x, d, a] of [
    [87.2, -0.35, 0.1],
    [88.75, -0.62, -0.25],
    [90.35, -0.3, 0.2],
    [91.9, -0.55, -0.1],
  ]) {
    const p = beside(x, d),
      t = -0.4 + a
    all.put(top, p, t)
    for (const e of [0, 1, 2]) {
      const w = t + (e * Math.PI) / 2 + q.range(-0.2, 0.2) + (x > 90 ? Math.PI / 2 : 0)
      all.put(seat, [p[0] + Math.sin(w) * 0.6, p[1] - Math.cos(w) * 0.6, p[2]], w + Math.PI)
    }
  }
  all.put(sandwich('Kaffee\nKuchen\nWaffeln'), beside(93.1, 0.75), -0.45 + Math.PI / 2)
  all.put(sandwich('Heute\nLinsen-\neintopf'), beside(86.3, 0.7), -0.35 + Math.PI / 2)
  cow(all, ...beside(93.85, 0.62))

  // the inn and the shop have boards out, and rubbish waits at the corner of the square
  all.put(sandwich('Bier vom\nFass'), beside(53.6, 0.7), -0.4 + Math.PI / 2)
  for (const [y, lid] of [
    [74.6, '#2d5f9a'],
    [73.9, '#3a3d3f'],
    [73.2, '#2d5f9a'],
    [72.45, '#3a3d3f'],
    [80.1, '#3a3d3f'],
  ] as [number, string][])
    all.put(bin(lid, SOOT), [46.9 - (80 - y) * 0.17, y, walk(46.5, y)], facing(280 + q.range(-6, 6)))

  // ---- what lies on the ground
  for (const [x, y, rings] of [
    [76.3, 73.9, 1],
    [80.8, 71.3, 0],
    [106.8, 61.9, 1],
    [118.3, 56.9, 1],
    [120.8, 57, 0],
    [65.6, 79.6, 0],
    [142, 49.6, 0],
  ])
    manhole(m, x, y, rings)
  const r = random('lane kerbs')
  kerb(m, SOUTH, r, '#55534f')
  kerb(m, NORTH, r, '#55534f')
  gutter(m, SOUTH.slice(0, 27), 1, 0.33, 0.62, '#75726c', 'concrete', 'south')
  gutter(m, NORTH.slice(6, 17), 2, 0.165, 0.17, '#5c5853', 'concrete', 'north east')
  gutter(m, NORTH.slice(16), 1, 0.33, 0.62, '#75726c', 'concrete', 'north west')
  leaves(m, SOUTH.slice(0, 26), 330, 'lane south')
  leaves(m, NORTH.slice(6), 170, 'lane north')
  for (const [a, b, n] of [
    [[52.6, 81.35], [67.9, 74.75], 60],
    [[72.6, 70.9], [94, 62.3], 70],
    [[60.2, 85.25], [81.4, 75], 30],
    [[100, 67.35], [150, 50.1], 46],
  ] as [V2, V2, number][])
    weeds(m, a, b, n, `lane ${a[0]}`)
  return shift(all)
}
/** Everything above is in the block's own metres and in heights above the sea. */
const shift = (all: Part) => new Part().put(all, [-100, -66, -57])

export default landmark({
  title: 'Bäckergasse: Bordsteine, Rampe, Treppen und was am Straßenrand steht',
  sources: [
    'Mapillary, ride by Morina through the Bäckergasse, 10 February 2026, CC BY-SA 4.0: https://www.mapillary.com/app/?pKey=2080668482804796&focus=photo',
    'Aerial picture, terrain and surface model: Geobasis NRW, dl-de/zero-2-0',
    'https://kartaview.org/details/4007709/188',
  ],
  at: [100, 66],
  bearing: 180,
  z: 57,
  build,
})
