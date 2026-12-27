// Hittorfstraße 55, the pale pink house from about 1905 beside the corner house. The recipe builds the house itself; here is what it has no words for: the
// bow that begins over the ground floor, stucco under the windows, the gable in the middle of the roof with its three windows, two small dormers, and a
// gutter that follows the bow. Measured in two street pictures with solved cameras. With it the old gate posts of its garden.
// Along the front `u` counts from the corner to no. 53, `v` from the pavement.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, sweep, tube } from '../../../../../kit/shapes.ts'
import { far, PANE, quad, side } from './bauteile.ts'

export const PINK = '#c6aeac'
const WALL: Paint = { mat: 'plaster', tint: PINK, uv: 1.6 },
  WHITE: Paint = { mat: 'paint', tint: '#d6d5cf' },
  SILL: Paint = { mat: 'paint', tint: '#a9a3a0' },
  BROWN: Paint = { mat: 'metal', tint: '#4b332d' },
  TILE: Paint = { mat: 'roof-tile', tint: '#7d4336' },
  WOOD: Paint = { mat: 'wood', tint: '#4a3128' },
  STONE: Paint = { mat: 'concrete', tint: '#6f6b60' },
  IRON: Paint = { mat: 'metal', tint: '#5c6062' }
const LOOK = { ...PANE, frame: '#e2e2dc', fw: 0.06, room: 'home' as const }

/** A window deep in the wall in a white frame, with a cross bar and small panes over it. */
function sash(w: number, h: number, sashes: number, small: boolean, fine: boolean): Part {
  const p = new Part(),
    f = new Face([0, 0, 0], [0, -1, 0]),
    look = { ...LOOK, sashes, transom: small ? 0.7 : 0, bars: (small ? [2, 1] : [1, 1]) as [number, number] },
    d = 0.2
  if (!fine) {
    p.panes.add(f, 0, 0, w, h, 0.02, look, 0.4)
    return p
  }
  p.panes.add(f, 0, 0, w, h, -d, look, 0.4)
  p.m.paint(WHITE)
  p.m.face([f.at(0, 0, 0), f.at(0, 0, -d), f.at(0, h, -d), f.at(0, h, 0)])
  p.m.face([f.at(w, 0, -d), f.at(w, 0, 0), f.at(w, h, 0), f.at(w, h, -d)])
  p.m.face([f.at(0, h, -d), f.at(w, h, -d), f.at(w, h, 0), f.at(0, h, 0)])
  p.m.face([f.at(0, 0, 0), f.at(w, 0, 0), f.at(w, 0, -d), f.at(0, 0, -d)])
  if (!small) return p
  f.block(p.m, -0.1, 0, 0, h + 0.1, 0, 0.025)
  f.block(p.m, w, 0, w + 0.1, h + 0.1, 0, 0.025)
  f.block(p.m, 0, h, w, h + 0.1, 0, 0.025)
  f.block(p.m, -0.16, -0.09, w + 0.16, 0, 0, 0.09, SILL)
  return p
}
/** A field of stucco under a window: a diamond, or a wreath on the bow. */
function panel(w: number, h: number, wreath: boolean): Part {
  const p = new Part(),
    f = new Face([0, 0, 0], [0, -1, 0])
  f.block(p.m, -w / 2, -h / 2, w / 2, h / 2, 0, 0.025, WHITE)
  if (wreath) {
    const ring = Array.from({ length: 13 }, (_, i): V3 =>
      f.at(Math.cos((i * Math.PI) / 6) * h * 0.36, Math.sin((i * Math.PI) / 6) * h * 0.3, 0.03),
    )
    tube(p.m, ring, 0.035, 5, WHITE)
    return p
  }
  const tip = f.at(0, 0, 0.075),
    q = [
      [-w * 0.36, 0],
      [0, -h * 0.3],
      [w * 0.36, 0],
      [0, h * 0.3],
    ].map(([u, v]) => f.at(u, v, 0.026))
  for (let i = 0; i < 4; i++) p.m.face([q[i], q[(i + 1) % 4], tip], WHITE)
  return p
}

/** The bow in plan: along the front, and how far it stands out. */
const BOW: V2[] = [
  [1.7, 0],
  [1.8, 0.15],
  [1.97, 0.25],
  [3, 0.42],
  [3.6, 0.42],
  [4.63, 0.25],
  [4.8, 0.15],
  [4.9, 0],
]
const [RIM, EAVE, TOP] = [4.72, 12.35, 15.45]

export function neighbour(
  out: Part,
  at: (x: number, y: number) => V2,
  on: (x: number, y: number, up?: number) => V3,
  base: number,
  fine: boolean,
) {
  const m = out.m,
    [a, b] = [at(76.68, -5.99), at(77.91, 2.8)],
    z = 62.32 - base,
    f = side(a, b, z),
    L = far(a, b),
    plan = (u: number, d: number): V2 => {
      const q = f.at(u, 0, d)
      return [q[0], q[1]]
    }

  // ---- the bow: walls with a window to either side, a string course at its foot, and a belly under it
  const kept = new Map<string, Part>(),
    keep = (k: string, make: () => Part) => kept.get(k) ?? (kept.set(k, make()), kept.get(k)!)
  for (let i = 0; i + 1 < BOW.length; i++) {
    const [p, q] = [plan(...BOW[i]), plan(...BOW[i + 1])],
      g = side(p, q, z),
      l = far(p, q),
      glazed = i === 2 || i === 4,
      [w, u] = [0.76, (l - 0.76) / 2],
      rows = glazed
        ? [
            [5.62, 2.12],
            [9.37, 2.12],
          ]
        : []
    m.face(quad(g, 0, RIM, l, EAVE + 0.1), WALL, fine ? rows.map(([v, h]) => quad(g, u, v, u + w, v + h)) : [])
    for (const [v, h] of rows) {
      out.on(
        g,
        keep('bow', () => sash(w, h, 1, true, fine)),
        u,
        v,
      )
      if (fine)
        out.on(
          g,
          keep(`w${v > 6}`, () => panel(0.86, v > 6 ? 0.7 : 0.48, true)),
          l / 2,
          v > 6 ? 8.47 : 5.24,
        )
    }
    // the belly: a steep rim, then almost level to the wall
    const [e, h] = [plan(BOW[i][0], BOW[i][1] * 0.75), plan(BOW[i + 1][0], BOW[i + 1][1] * 0.75)],
      [e0, h0] = [plan(BOW[i][0], 0), plan(BOW[i + 1][0], 0)],
      low = z + 4.5,
      up = z + RIM
    m.face(
      [
        [e[0], e[1], low],
        [h[0], h[1], low],
        [q[0], q[1], up],
        [p[0], p[1], up],
      ],
      WALL,
    )
    m.face(
      [
        [e0[0], e0[1], low - 0.1],
        [h0[0], h0[1], low - 0.1],
        [h[0], h[1], low],
        [e[0], e[1], low],
      ],
      WALL,
    )
  }
  const line: V2[] = [plan(0, 0), ...BOW.map(q => plan(...q)), plan(L, 0)]
  sweep(
    m,
    line,
    [
      [0, RIM],
      [0.05, RIM + 0.02],
      [0.1, RIM + 0.13],
      [0.1, RIM + 0.18],
      [0, RIM + 0.2],
    ],
    z,
    WALL,
  )
  // a hollow under the eaves, then the gutter; it goes round the bow as well
  sweep(
    m,
    line,
    [
      [0, EAVE - 0.3],
      [0.05, EAVE - 0.26],
      [0.34, EAVE + 0.02],
      [0, EAVE + 0.02],
    ],
    z,
    WALL,
  )
  sweep(
    m,
    line,
    [
      [0, EAVE + 0.02],
      [0.36, EAVE + 0.02],
      [0.43, EAVE + 0.08],
      [0.43, EAVE + 0.2],
      [0.3, EAVE + 0.2],
      [0, EAVE + 0.76],
    ],
    z,
    BROWN,
  )
  // tiles between the gutter and the surveyed roof, which begins at the wall
  sweep(
    m,
    line,
    [
      [0.33, EAVE + 0.17],
      [0.33, EAVE + 0.22],
      [-0.02, EAVE + 0.78],
    ],
    z,
    TILE,
  )

  // ---- the gable: its wall stands on the front, its roof is steep at the foot and flatter above
  const [g0, g1, deep] = [1.9, 7.05, 2.85],
    three = [3.15, 4.5, 5.85],
    box4 = [plan(g0, 0.012), plan(g1, 0.012), plan(g1, -deep), plan(g0, -deep)]
  for (let i = 0; i < 4; i++) {
    const [p, q] = [box4[i], box4[(i + 1) % 4]],
      g = side(p, q, z),
      holes = i || !fine ? [] : three.map(u => quad(g, u - g0 - 0.4, 13.15, u - g0 + 0.4, 14.68))
    m.face(quad(g, 0, i ? 12.9 : EAVE + 0.1, far(p, q), TOP), WALL, holes)
  }
  const front = side(box4[0], box4[1], z)
  for (const u of three)
    out.on(
      front,
      keep('gable', () => sash(0.8, 1.53, 1, false, fine)),
      u - g0 - 0.4,
      13.15,
    )
  front.block(m, 0.35, 13.03, g1 - g0 - 0.35, 13.11, 0, 0.07, WALL)
  const ring = (k: number, up: number): V3[] =>
      [
        [g0 - 0.35 + k, 0.35 - k],
        [g1 + 0.35 - k, 0.35 - k],
        [g1 + 0.35 - k, -deep - 0.35 + k],
        [g0 - 0.35 + k, -deep - 0.35 + k],
      ].map(([u, d]) => f.at(u, up, d)),
    [foot, rim, bend] = [ring(0, TOP - 0.14), ring(0, TOP), ring(0.5, TOP + 1)],
    [r0, r1] = [f.at(3.9, 17.3, -1.6), f.at(5.05, 17.3, -1.6)]
  m.face([...foot].reverse(), BROWN)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    m.face([foot[i], foot[j], rim[j], rim[i]], BROWN)
    m.face([rim[i], rim[j], bend[j], bend[i]], TILE)
  }
  m.face([bend[0], bend[1], r1, r0], TILE)
  m.face([bend[1], bend[2], r1], TILE)
  m.face([bend[2], bend[3], r0, r1], TILE)
  m.face([bend[3], bend[0], r0], TILE)
  if (fine) {
    for (const i of [0, 1, 2, 3]) tube(m, [rim[i], bend[i], i === 0 || i === 3 ? r0 : r1], 0.075, 6, TILE)
    tube(m, [r0, r1], 0.08, 6, TILE)
    tube(m, [bend[0], bend[1]], 0.05, 6, TILE)
  }

  // ---- a small dormer of dark wood to either side of it
  for (const u of [0.25, 7.42]) {
    const w = 1,
      [lo, hi, back] = [12.95, 14.25, -1.5],
      p = [plan(u, -0.12), plan(u + w, -0.12), plan(u + w, back), plan(u, back)]
    for (let i = 0; i < 4; i++) {
      const g = side(p[i], p[(i + 1) % 4], z),
        l = far(p[i], p[(i + 1) % 4])
      m.face(quad(g, 0, lo - 0.4, l, hi), WOOD, i || !fine ? [] : [quad(g, 0.17, lo + 0.1, w - 0.17, hi - 0.14)])
      if (!i)
        out.on(
          g,
          keep('dormer', () => dormer(w - 0.34, hi - lo - 0.24, fine)),
          0.17,
          lo + 0.1,
        )
    }
    const e = [
        [u - 0.14, 0.05],
        [u + w + 0.14, 0.05],
        [u + w + 0.14, back],
        [u - 0.14, back],
      ].map(([s, d]) => f.at(s, hi, d)),
      t = [f.at(u + w / 2, hi + 0.5, -0.45), f.at(u + w / 2, hi + 0.5, back)]
    m.face([...e].reverse(), WOOD)
    m.face([e[0], e[1], t[0]], TILE)
    m.face([e[1], e[2], t[1], t[0]], TILE)
    m.face([e[3], e[0], t[0], t[1]], TILE)
    m.face([e[2], e[3], t[1]], TILE)
  }
  if (!fine) return
  for (const u of [1.0, 6.3, 7.85])
    out.on(
      f,
      keep('panel', () => panel(1.0, 0.72, false)),
      u,
      8.47,
      0.004,
    )
  for (const u of [0.1, L - 0.12]) tube(m, [f.at(u, EAVE + 0.1, 0.3), f.at(u, EAVE - 0.35, 0.1), f.at(u, 0.05, 0.1)], 0.05, 7, BROWN)
  out.stain('ledge', f, 0.2, EAVE - 1.2, 1.6, EAVE - 0.3, 0.4)
  out.stain('ledge', f, 5, EAVE - 1.2, L - 0.2, EAVE - 0.3, 0.4)

  // ---- the garden gate: two old posts with round tops, a grid of iron between them
  const posts: V2[] = [
    [82.63, 0.35],
    [82.8, 1.65],
  ]
  for (const [x, y] of posts) {
    const q = on(x, y)
    lathe(
      m,
      [q[0], q[1], q[2] - 0.3],
      [
        [0.21, 0],
        [0.21, 0.55],
        [0.18, 0.6],
        [0.18, 2.02],
        [0.15, 2.16],
        [0.08, 2.24],
        [0.002, 2.27],
      ],
      10,
      STONE,
    )
    box(out.hit, [q[0], q[1], q[2] - 0.3], 0.36, 0.36, 2.4, 0.13)
  }
  const [p, q] = [on(82.655, 0.58), on(82.775, 1.42)],
    bar = (t: number, up: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t + up]
  for (const h of [0.12, 0.62, 1.12]) tube(m, [bar(0, h), bar(1, h)], 0.016, 5, IRON)
  for (let i = 0; i <= 6; i++) tube(m, [bar(i / 6, 0.08), bar(i / 6, 1.2)], 0.011, 5, IRON)
  tube(m, [bar(0, 0.14), bar(1, 1.1)], 0.011, 5, IRON)
  box(out.hit, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, p[2]], 0.86, 0.06, 1.2, Math.atan2(q[1] - p[1], q[0] - p[0]))
}
function dormer(w: number, h: number, fine: boolean): Part {
  const p = new Part(),
    f = new Face([0, 0, 0], [0, -1, 0])
  p.panes.add(f, 0, 0, w, h, fine ? -0.05 : 0.02, { ...LOOK, sashes: 2, frame: '#5a4035', fw: 0.07 }, 0.6)
  return p
}

/** The row Rottendorffweg 43 to 51: what stands on its roofs to the south, read from the air, and the canopy at the door in the gable of no. 43, from
 *  a street picture. */
export function row(out: Part, at: (x: number, y: number) => V2, base: number, fine: boolean) {
  const m = out.m,
    FRAME: Paint = { mat: 'paint', tint: '#cfd0cc' },
    ZINC: Paint = { mat: 'metal', tint: '#85898a' }
  // two wide dormers with flat roofs, one edged in white: front from the west end to the east end, its foot, the roof's height, depth
  for (const [a, b, lo, hi, deep, top] of [
    [at(11.95, 9.98), at(16.5, 10.36), 69.5, 71.05, 2.3, '#5c6167'],
    [at(18.95, 10.55), at(22.9, 10.88), 69.7, 71.15, 2.2, '#7f6f67'],
  ] as [V2, V2, number, number, number, string][]) {
    const f = side(a, b),
      L = far(a, b),
      [v0, v1] = [lo - base, hi - base]
    f.block(m, 0, v0 - 0.3, L, v1, -deep, 0, FRAME)
    f.block(m, -0.18, v1, L + 0.18, v1 + 0.12, -deep - 0.1, 0.2, FRAME)
    m.face(quadUp(f, -0.05, L + 0.05, v1 + 0.125, -deep, 0.08), { mat: 'roof-flat', tint: top })
    const n = 3,
      w = L / n
    for (let i = 0; i < n; i++)
      out.panes.add(f, i * w + 0.14, v0 + 0.28, (i + 1) * w - 0.14, v1 - 0.16, 0.01, { ...LOOK, sashes: 2 }, 0.2 + i * 0.3)
  }
  // two small ones with a gable each
  for (const [x, y, w] of [
    [26.03, 11.05, 1.9],
    [29.75, 11.35, 1.1],
  ]) {
    const f = side(at(x - w / 2, y - w * 0.042), at(x + w / 2, y + w * 0.042)),
      [v0, v1, tip, deep] = [69.55 - base, 70.45 - base, 70.45 + w * 0.34 - base, 2.1]
    m.face([f.at(0, v0 - 0.3, 0), f.at(w, v0 - 0.3, 0), f.at(w, v1, 0), f.at(w / 2, tip, 0), f.at(0, v1, 0)], FRAME)
    m.face([f.at(w, v0 - 0.3, 0), f.at(w, v0 - 0.3, -deep), f.at(w, v1, -deep), f.at(w, v1, 0)], ZINC)
    m.face([f.at(0, v0 - 0.3, -deep), f.at(0, v0 - 0.3, 0), f.at(0, v1, 0), f.at(0, v1, -deep)], ZINC)
    const k = 0.12
    m.face(
      [f.at(-k, v1 - k * 0.68, k), f.at(w / 2, tip + 0.02, k), f.at(w / 2, tip + 0.02, -deep), f.at(-k, v1 - k * 0.68, -deep)].reverse(),
      ZINC,
    )
    m.face(
      [f.at(w + k, v1 - k * 0.68, k), f.at(w / 2, tip + 0.02, k), f.at(w / 2, tip + 0.02, -deep), f.at(w + k, v1 - k * 0.68, -deep)],
      ZINC,
    )
    out.panes.add(f, 0.16, v0 + 0.1, w - 0.16, v1 - 0.06, 0.01, { ...LOOK, sashes: w > 1.5 ? 2 : 1 }, 0.4)
  }
}
/** A level field at height `v`, between two distances from the wall. */
const quadUp = (f: Face, u0: number, u1: number, v: number, d0: number, d1: number): V3[] => [
  f.at(u0, v, d1),
  f.at(u1, v, d1),
  f.at(u1, v, d0),
  f.at(u0, v, d0),
]

/** Hittorfstraße 56: the dark deck with a pale kerb that runs along the ridge of its metal roof, a lower one beside it, domes and a hatch. Read from
 *  the orthophoto and the height model. */
export function deck(out: Part, at: (x: number, y: number) => V2, base: number, fine: boolean) {
  const m = out.m,
    FELT: Paint = { mat: 'roof-flat', tint: '#6c6a63' },
    KERB: Paint = { mat: 'metal', tint: '#b9b4a8' },
    lift = (ring: V2[], z0: number, z1: number) => {
      const r = ring.map(q => at(...q))
      for (let i = 0; i < 4; i++) m.face(quad(side(r[i], r[(i + 1) % 4], 0), 0, z0 - base, far(r[i], r[(i + 1) % 4]), z1 - base), KERB)
      m.face(
        r.map(q => [q[0], q[1], z1 - base] as V3),
        KERB,
      )
      const c = r.reduce((s, q) => [s[0] + q[0] / 4, s[1] + q[1] / 4], [0, 0]),
        inner = r.map((q): V3 => {
          const [dx, dy] = [q[0] - c[0], q[1] - c[1]],
            l = Math.hypot(dx, dy)
          return [q[0] - (dx / l) * 0.28, q[1] - (dy / l) * 0.28, z1 - base + 0.012]
        })
      m.face(inner, FELT)
    }
  lift(
    [
      [121.15, 14.35],
      [144.35, 16.25],
      [144.15, 19.15],
      [121.3, 17.35],
    ],
    73.6,
    74.68,
  )
  lift(
    [
      [139.1, 13.85],
      [144.05, 14.25],
      [143.95, 15.95],
      [139, 15.55],
    ],
    73.5,
    74.35,
  )
  if (!fine) return
  for (const [x, y, w] of [
    [136.95, 16.75, 1.15],
    [122.35, 15.85, 0.7],
  ]) {
    const q = at(x, y)
    box(m, [q[0], q[1], 74.68 - base], w, w, 0.22, 0.08, KERB)
    box(m, [q[0], q[1], 74.9 - base], w - 0.16, w - 0.16, 0.14, 0.08, { mat: 'paint', tint: '#d9dcda' })
  }
  const q = at(139.55, 19.35)
  box(m, [q[0], q[1], 73.9 - base], 1.05, 1.0, 1.15, 0.08, KERB)
  for (const [x, y] of [
    [122.3, 16.75],
    [123.4, 16.85],
    [124.2, 17.3],
    [131.1, 17.5],
    [132.7, 17.65],
    [133.4, 17.65],
    [134.5, 17.8],
    [135.1, 17.85],
  ]) {
    const p = at(x, y)
    tube(
      m,
      [
        [p[0], p[1], 74.6 - base],
        [p[0], p[1], 75.15 - base],
      ],
      0.06,
      7,
      KERB,
      true,
    )
  }
}
