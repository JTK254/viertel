// The long house north of the lane: white box, copper keel towards the lane, café under a folded canopy, the white gate.
// Block metres and metres above sea level, see stadtbuecherei-teile.ts.
import { wall } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, facing, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import { FLOOR, hall, lounge } from './stadtbuecherei-innen.ts'
import {
  beam,
  BLACK,
  BRONZE,
  CLINKER,
  courses,
  curtain,
  dist,
  GLASS,
  GRAVEL,
  LEAD,
  lerp,
  level,
  mix3,
  pane,
  PATINA,
  rooflight,
  seam,
  set,
  SHADE,
  skin,
  SMOOTH,
  STEEL,
  up,
  WHITE,
} from './stadtbuecherei-teile.ts'

/** Lower edge of the white walls, flat roof, top of the parapet, deepest point of the walls (the garden lies 3 m below the lane). */
const Z = { white: 65.4, roof: 76.6, top: 77.05, foot: 57.4 }
/** Corners of the white house, counter-clockwise from the west. */
const W0: V2 = [137.2, 75.35],
  W1: V2 = [153.9, 59.15],
  E0: V2 = [214.75, 55.72],
  E1: V2 = [215.28, 65.36]
const BACK: V2[] = [E1, [168.55, 68.15], [165.15, 71.44], [161.05, 67.21], [145.21, 82.61], [141.38, 79.64], W0]
/** The copper keel: height profile at its west end (x 157.4) and at its east end (x 215.2), [y, z] from the lower lip up to the crest. */
const X = [157.4, 215.2] as const,
  KEEL: [V2, V2][] = [
    [
      [52.7, 63.9],
      [50.95, 64.5],
    ],
    [
      [52.82, 64.6],
      [51, 65.4],
    ],
    [
      [53.6, 66.65],
      [51.95, 67.55],
    ],
    [
      [56.15, 69.9],
      [53.12, 68.9],
    ],
    [
      [56, 73.4],
      [52.74, 73.1],
    ],
  ],
  /** Its underside, from the lip up to the glass wall behind it. */ BELLY: [V2, V2][] = [
    KEEL[0],
    [
      [53.5, 64.05],
      [51.75, 64.55],
    ],
    [
      [54.25, 66.4],
      [52.04, 66.5],
    ],
    [
      [56.85, 69.55],
      [52.08, 68.2],
    ],
  ]
/** Point of a profile line, t = 0 in the west and 1 in the east. */
const along = (l: [V2, V2], t: number): V3 => [lerp(X[0], X[1], t), lerp(l[0][0], l[1][0], t), lerp(l[0][1], l[1][1], t)]
const line = (l: [V2, V2], t0 = 0, t1 = 1): [V3, V3] => [along(l, t0), along(l, t1)]

/** The white gate in front of the entrance: two bent slabs with a slot between them, square eyes and a tilted canopy. Front towards −y, 8.6 m high. */
function gate(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    T = 0.42,
    bulge = (x: number) => -0.34 * (1 - (x / 2.1) ** 2),
    top = (x: number) => (Math.abs(x) >= 1.42 ? 5.66 + ((2.1 - Math.abs(x)) / 0.68) * 2.19 : 8.62 - 0.05 * x * x)
  /** What is solid between the heights a and b in the strip whose middle is at x. */
  const solid = (x: number): [number, number][] => {
    const a = Math.abs(x)
    if (a > 1.03) return [[-1, 99]]
    if (a > 0.76 || (a > 0.27 && a < 0.43)) return [[4.36, 99]]
    if (a > 0.43)
      return [
        [4.36, 5.86],
        [6.18, 99],
      ]
    if (a > 0.085) return [[5.14, 99]]
    return []
  }
  const cuts = fine
      ? [-2.1, -1.76, -1.42, -1.03, -0.76, -0.43, -0.27, -0.085, 0.085, 0.27, 0.43, 0.76, 1.03, 1.42, 1.76, 2.1]
      : [-2.1, -1.42, -1.03, -0.085, 0.085, 1.03, 1.42, 2.1],
    F = (x: number, z: number): V3 => [x, bulge(x), z],
    B = (x: number, z: number): V3 => [x, bulge(x) + T, z]
  m.paint(SMOOTH)
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [a, b] = [cuts[i], cuts[i + 1]]
    for (const [z0, z1] of solid((a + b) / 2)) {
      const ta = Math.min(z1, top(a)),
        tb = Math.min(z1, top(b))
      // front and back share their normals with the next strip, so that the slab looks bent and not folded
      const side = (P: typeof F, x: readonly [number, number], z: readonly [number, number], s: number) =>
        m.sheet(2, 2, (r, c) => {
          const k = (0.68 * x[c]) / 4.41,
            l = Math.hypot(k, 1)
          return { p: P(x[c], r ? z[c] : z0), n: [(k * s) / l, -s / l, 0], u: x[c] * s, v: r ? z[c] : z0 }
        })
      side(F, [a, b], [ta, tb], 1)
      side(B, [b, a], [tb, ta], -1)
      m.face([F(a, ta), F(b, tb), B(b, tb), B(a, ta)])
      m.face([B(a, z0), B(b, z0), F(b, z0), F(a, z0)])
      m.face([B(a, z0), F(a, z0), F(a, ta), B(a, ta)])
      m.face([F(b, z0), B(b, z0), B(b, tb), F(b, tb)])
    }
  }
  for (const s of [-1, 1]) box(p.hit, [s * 1.56, 0, -1], 1.05, 0.6, 5.6)
  box(p.hit, [0, 2, -1], 2.2, 2.2, 4.3)
  // posts and beams that tie it back to the glass wall
  for (const s of [-1, 1]) {
    box(m, [s * 1.9, 1.15, -1], 0.24, 0.24, 5.2, 0, SMOOTH)
    beam(m, [s * 1.9, 0, 4.08], [s * 1.9, 2.3, 4.08], 0.24, 0.24, SMOOTH)
  }
  if (!fine) return p
  for (let i = 0; i < 6; i++) beam(m, [-0.1, 0.05, 5.8 + i * 0.36], [0.1, 0.05, 5.8 + i * 0.36], 0.05, 0.05, STEEL)
  // the little canopy tips up towards the visitor
  const roof = (dz: number): V3[] => [
    [-1.1, -1.75, 4.12 + dz],
    [1.1, -1.75, 4.12 + dz],
    [0.86, 0.75, 3.3 + dz],
    [-0.86, 0.75, 3.3 + dz],
  ]
  level(m, roof(0.07), STEEL)
  level(m, roof(0), LEAD, true)
  const [lo, hi] = [roof(0), roof(0.07)]
  for (let i = 0; i < 4; i++) m.face([lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i]], STEEL)
  for (const s of [-1, 1]) beam(m, [s * 0.5, 0, 4.7], [s * 0.5, -0.9, 3.95], 0.06, 0.09, STEEL)
  // glass porch with a pair of doors
  for (const [a, b] of [
    [
      [-1.03, 0.95],
      [1.03, 0.95],
    ],
    [
      [1.03, 0.95],
      [1.03, 3],
    ],
    [
      [-1.03, 3],
      [-1.03, 0.95],
    ],
  ] as [V2, V2][])
    curtain(p, a, b, 0, [3.2, 3.2], 2, [2.55], true, {}, { floor: 0.13 })
  const door = new Face([-1.03, 0.95, 0], [0, -1, 0])
  for (const u of [0.06, 1.09])
    for (const [u0, u1, z0, z1] of [
      [0, 0.09, 0.04, 2.5],
      [0.82, 0.91, 0.04, 2.5],
      [0.09, 0.82, 0.04, 0.2],
      [0.09, 0.82, 2.4, 2.5],
    ])
      door.block(m, u + u0, z0, u + u1, z1, -0.04, 0.03, BLACK)
  box(m, [0, 1.98, 3.2], 2.2, 2.2, 0.12, 0, BLACK)
  for (const s of [-1, 1]) {
    tube(
      m,
      [
        [s * 0.1, 0.8, 0.95],
        [s * 0.1, 0.8, 1.9],
      ],
      0.022,
      6,
      STEEL,
      true,
    )
    tube(
      m,
      [
        [s * 0.1, 0.82, 0.95],
        [s * 0.85, 0.82, 0.12],
      ],
      0.018,
      6,
      STEEL,
      true,
    )
  }
  return p
}

/** Everything between the white walls and the flat roof. */
function house(out: Part, fine: boolean) {
  const m = out.m,
    P = (w: number, h: number, o: Parameters<typeof pane>[3] = {}) => pane(w, h, fine, o)
  // south-west: the long recess over the café and one square window
  const a = dist(W0, W1),
    recess = P(6.1, 1.35, { deep: 0.95, sashes: 6, nosill: true, fw: 0.05 })
  wall(out, W0, W1, 59.5, Z.top, WHITE, [set(recess, 6.1, 1.35, 18.35, 71.05), set(P(1.85, 1.6), 1.85, 1.6, 9.85, 70.15)], fine)
  // south, above the keel: small eyes and a tall slot
  wall(
    out,
    W1,
    E0,
    68.6,
    Z.top,
    WHITE,
    [
      set(P(0.55, 0.62), 0.55, 0.62, 2.15, 74.05),
      set(P(0.6, 3.6, { bars: [1, 3] }), 0.6, 3.6, 3.35, 71.9),
      set(P(0.62, 0.62), 0.62, 0.62, 6.8, 74.1),
      set(P(1.15, 1.4), 1.15, 1.4, 9.6, 74.3),
      set(P(1.2, 1.1), 1.2, 1.1, 5.2, 71.2),
    ],
    fine,
  )
  // east: white above, clinker below, windows of every size
  const e = (y: number) => ((y - E0[1]) / (E1[1] - E0[1])) * dist(E0, E1)
  wall(
    out,
    E0,
    E1,
    Z.white,
    Z.top,
    WHITE,
    [
      set(P(1.35, 1.7), 1.35, 1.7, e(58.8), 73.8),
      set(P(0.75, 0.8), 0.75, 0.8, e(61), 73.2),
      set(P(3.2, 0.82, { sashes: 3, fw: 0.09 }), 3.2, 0.82, e(58), 66.7),
      set(P(0.65, 0.85), 0.65, 0.85, e(60.95), 66.95),
    ],
    fine,
  )
  const low: V2 = [214.55, 52],
    f = wall(
      out,
      low,
      E1,
      Z.foot,
      Z.white,
      CLINKER,
      [
        set(P(2.4, 2.35, { trim: CLINKER, room: 'hall' }), 2.4, 2.35, 6.6, 62.05),
        set(P(2.3, 0.5, { trim: CLINKER, frame: '#d9d9d4', fw: 0.08 }), 2.3, 0.5, 6.6, 61.1),
      ],
      fine,
    )
  courses(m, f, 0, 5.35, [61.0, 61.5, 63.3], fine)
  courses(m, f, 7.9, 13.3, [61.0, 61.5, 63.3], fine)
  f.block(m, 0, Z.white - 0.12, 13.36, Z.white, 0, 0.05, SHADE)
  // the tall corner window of the reading room, with its white frame, and the slanting pane beside it under the keel
  f.block(m, 1.28, 61.3, 3.86, 68.85, -0.1, 0.2, BLACK)
  if (fine) {
    const g = new Face(f.at(0, 0, 0.21), f.n, f.t),
      W = {
        w: 1,
        h: 1,
        sill: 0,
        sashes: 1,
        transom: 0,
        bars: [1, 1] as [number, number],
        frame: '#24272b',
        fw: 0.05,
        deep: 0,
        arch: 0,
        room: 'hall' as const,
      }
    for (const [u0, u1] of [
      [1.34, 2.14],
      [2.2, 3.8],
    ])
      for (const [z0, z1] of [
        [61.4, 65.35],
        [65.45, 67.4],
        [67.5, 68.75],
      ])
        out.panes.add(g, u0, z0, u1, z1, 0, u0 < 2 && z0 < 62 ? { ...W, frame: '#e9e9e4', fw: 0.12 } : W, 0.3 + u0 / 9 + z0 / 97)
  } else f.panel(m, 1.4, 61.4, 3.75, 68.7, 0.22, GLASS)
  m.face([f.at(0.1, Z.white, 0.02), f.at(1.3, Z.white, 0.02), f.at(1.3, 68.7, 0.02), f.at(0.1, 67, 0.02)], GLASS)
  // the garden side is hidden from every street; only its outline is certain
  for (let i = 0; i + 1 < BACK.length; i++) {
    const [p, q] = [BACK[i], BACK[i + 1]],
      L = dist(p, q),
      list = []
    if (L > 12)
      for (let u = 3; u < L - 2; u += 4.6)
        for (const z of [62.4, 66.7, 70.4, 73.9]) list.push(set(P(2.6, 1.3, { sashes: 2 }), 2.6, 1.3, u, z))
    wall(
      out,
      p,
      q,
      Z.white,
      Z.top,
      WHITE,
      list.filter(o => o.v > Z.white),
      fine,
    )
    const g = wall(
      out,
      p,
      q,
      Z.foot,
      Z.white,
      CLINKER,
      list.filter(o => o.v < Z.white),
      fine,
    )
    g.block(m, 0, Z.white - 0.12, L, Z.white, 0, 0.05, SHADE)
  }
  // roof: gravel, a metal coping, solar panels, the copper lid of the stairs
  const ring = [W0, W1, E0, ...BACK.slice(0, -1)]
  level(
    m,
    ring.map(q => up(q, Z.roof)),
    GRAVEL,
  )
  sweep(
    m,
    ring,
    [
      [0, 0.38],
      [0.05, 0.38],
      [0.05, 0.49],
      [-0.33, 0.49],
      [-0.33, 0],
    ],
    Z.roof,
    STEEL,
    true,
  )
  prism(
    m,
    [
      [163.3, 64.6],
      [167.6, 66.9],
      [167.7, 68.6],
      [165.1, 70.9],
      [161.9, 67.3],
    ],
    Z.roof,
    77.7,
    BRONZE,
    PATINA,
  )
  box(m, [149.8, 70.6, Z.roof], 4.2, 1.5, 1.1, 0.8, LEAD)
  if (fine)
    for (const x0 of [171.8, 187.9])
      for (let i = 0; i < 10; i++) {
        const x = x0 + i * 1.47,
          y = 65.6 - (x - 171.8) * 0.06,
          c = (dx: number, dy: number, z: number): V3 => [x + dx, y + dy - dx * 0.06, Z.roof + z]
        level(m, [c(0, 0, 0.18), c(1.38, 0, 0.42), c(1.38, -5.6, 0.42), c(0, -5.6, 0.18)], { mat: 'lacquer', tint: '#1b2230' })
        m.face([c(1.38, -5.6, 0), c(1.38, 0, 0), c(1.38, 0, 0.42), c(1.38, -5.6, 0.42)], LEAD)
      }
  // two reading bays that fan out into the garden
  for (const [r, z] of [
    [
      [
        [172.43, 68.4],
        [182.3, 67.8],
        [179.4, 75.66],
        [178.52, 76.62],
        [177.5, 76.78],
        [176.6, 76.3],
        [176.28, 75.88],
      ],
      69.9,
    ],
    [
      [
        [184.46, 67.7],
        [194.24, 67.1],
        [191.33, 75.02],
        [190.6, 75.85],
        [189.7, 76.07],
        [188.76, 75.77],
        [188.23, 75.16],
      ],
      69.9,
    ],
  ] as [V2[], number][]) {
    for (let i = 1; i < r.length; i++) {
      const [p, q] = [r[i], r[(i + 1) % r.length]],
        L = dist(p, q),
        list = L > 4 ? [1.9, 4.2, 6.5].flatMap(u => [61.6, 65.7].map(z => set(P(1.7, 2.6), 1.7, 2.6, u, z))) : []
      if (L > 0.4) wall(out, p, q, Z.foot, z, WHITE, list, fine)
    }
    level(
      m,
      r.map(q => up(q, z - 0.02)),
      PATINA,
    )
    sweep(
      m,
      r.slice(1).concat([r[0]]),
      [
        [0, -0.2],
        [0.12, -0.2],
        [0.12, 0.12],
        [-0.2, 0.12],
        [-0.2, 0],
      ],
      z,
      STEEL,
    )
    prism(out.hit, r, Z.foot, z)
  }
  // the louvre box along the top floor; it runs past the corner and turns round it
  const g = new Face([W0[0], W0[1], 0], [(W1[1] - W0[1]) / a, -(W1[0] - W0[0]) / a, 0])
  if (!fine) return g.block(m, -0.9, 73.9, 17.4, 76.75, 0, 0.9, SLATS)
  g.block(m, -0.9, 73.72, 17.4, 73.88, 0, 1, BLACK)
  for (let i = 0; i < 6; i++)
    out.panes.add(
      g,
      0.5 + i * 2.75,
      74.1,
      3.1 + i * 2.75,
      76.4,
      0.03,
      { w: 2.6, h: 2.3, sill: 0, sashes: 3, transom: 0, bars: [1, 1], frame: '#24272b', fw: 0.06, deep: 0, arch: 0, room: 'office' },
      i / 7,
    )
  for (let i = 0; i <= 8; i++) {
    const u = -0.86 + (i * 18.22) / 8
    g.block(m, u - 0.035, 73.88, u + 0.035, 76.8, 0.84, 0.96, STEEL)
    beam(m, g.at(u, 76.78, 0), g.at(u, 76.78, 0.96), 0.05, 0.05, STEEL)
  }
  for (let k = 0; k < 10; k++) {
    const z = 74.1 + k * 0.275
    m.face([g.at(-0.86, z, 0.98), g.at(17.36, z, 0.98), g.at(17.36, z + 0.17, 0.8), g.at(-0.86, z + 0.17, 0.8)], SLATS)
    m.face([g.at(-0.86, z + 0.16, 0.8), g.at(17.36, z + 0.16, 0.8), g.at(17.36, z - 0.01, 0.98), g.at(-0.86, z - 0.01, 0.98)])
  }
  tube(m, [g.at(-3.6, 77, 1), g.at(17.4, 77, 1)], 0.05, 6, STEEL, true)
  // the open grid that swings out beyond the corner
  for (let k = 0; k < 7; k++) tube(m, [g.at(-0.9, 73.9 + k * 0.44, 0.9), g.at(-3.3, 73.9 + k * 0.44, -0.2)], 0.022, 4, BLACK)
  for (let k = 0; k < 7; k++) {
    const p = (z: number) => mix3(g.at(-0.9, z, 0.9), g.at(-3.3, z, -0.2), k / 6)
    tube(m, [p(73.8), p(76.7)], 0.022, 4, BLACK)
  }
  tube(m, [g.at(-2.1, 73.9, 0.35), g.at(-0.4, 69.6, 0.05)], 0.04, 6, STEEL)
}

/** Copper keel along the lane, the strip of glass roof behind it and the glass wall under it. */
function keel(out: Part, fine: boolean) {
  const m = out.m
  for (let i = 0; i + 1 < KEEL.length; i++) skin(m, line(KEEL[i]), line(KEEL[i + 1]), BRONZE, fine)
  for (let i = 0; i + 1 < BELLY.length; i++) {
    const [a, b] = [line(BELLY[i]), line(BELLY[i + 1])]
    skin(m, [b[0], b[1]], [a[0], a[1]], SHADE, false)
  }
  // ends: the cut edge in the west, the wrapped box in the east
  for (const t of [0, 1]) {
    const r = [
        ...KEEL.map(l => along(l, t)),
        ...[...BELLY]
          .reverse()
          .slice(0, 3)
          .map(l => along(l, t)),
      ],
      ring = t ? [...r].reverse() : r
    m.face(ring, SHADE)
  }
  const crest = line(KEEL[4]),
    roof: [V3, V3] = [
      [157.4, 58.95, 73.2],
      [215.2, 55.7, 73.05],
    ],
    at = (t: number, s: number, dz = 0): V3 => {
      const p = mix3(mix3(crest[0], crest[1], t), mix3(roof[0], roof[1], t), s)
      return [p[0], p[1], p[2] + dz]
    }
  const cut: V3[] = [roof[0], [157.4, 58.95, 69.9], along(KEEL[3], 0), crest[0]]
  m.face(cut, BRONZE)
  m.face([at(0, 0), at(1, 0), at(1, 0.24), at(0, 0.24)], PATINA)
  for (const [t0, t1] of [
    [0, 0.14],
    [0.863, 1],
  ])
    m.face([at(t0, 0.24), at(t1, 0.24), at(t1, 1), at(t0, 1)], PATINA)
  m.face([at(0.14, 0.24, -0.1), at(0.863, 0.24, -0.1), at(0.863, 1, -0.1), at(0.14, 1, -0.1)], { mat: 'lacquer', tint: '#5f7482' })
  if (fine)
    for (let i = 0; i <= 28; i++) {
      const t = lerp(0.14, 0.863, i / 28)
      beam(m, at(t, 0.24), at(t, 1), i % 4 ? 0.06 : 0.16, 0.1, STEEL)
      if (i % 2 && i > 5) beam(m, at(t, 0.05, 0.05), at(t, 0.05, 0.75), 0.05, 0.05, STEEL)
    }
  // slits and skylights in the copper
  if (fine) {
    for (const x of [163, 194.5, 210.5]) {
      const t = (x - X[0]) / (X[1] - X[0]),
        c = (dt: number, s: number) => mix3(along(KEEL[3], t + dt), along(KEEL[4], t + dt), s)
      beam(m, c(0, 0.25), c(0, 0.72), 0.42, 0.14, BLACK)
    }
    rooflight(out, line(KEEL[1]), line(KEEL[2]), 0.03, 0.1, 0.2, 0.62, 1)
    rooflight(out, line(KEEL[1]), line(KEEL[2]), 0.345, 0.405, 0.12, 0.98)
    rooflight(out, line(KEEL[2]), line(KEEL[3]), 0.345, 0.405, 0.02, 0.6)
    // the gutter that runs along the fold
    tube(
      m,
      line(KEEL[1]).map(p => [p[0], p[1] - 0.05, p[2]] as V3),
      0.09,
      6,
      SEAM_GUTTER,
      true,
    )
  }
  // copper box round the east corner
  const zb = 68.8,
    zt = 73.1,
    b: V2[] = [
      [215.2, 52.74],
      [215.42, 52.9],
      [215.62, 60.12],
      [215.05, 60.15],
    ]
  for (let i = 0; i < 3; i++) {
    const [p, q] = [b[i], b[i + 1]]
    skin(m, [up(p, zb), up(q, zb)], [up(p, zt), up(q, zt)], BRONZE, fine)
  }
  level(
    m,
    [...b, [214.7, 60.15] as V2, [214.7, 52.74] as V2].map(q => up(q, zt)),
    PATINA,
  )
  level(
    m,
    [...b, [214.7, 60.15] as V2, [214.7, 52.74] as V2].map(q => up(q, zb)),
    SHADE,
    true,
  )
  const f = new Face([215.42, 52.9, 0], [1, -0.0277, 0])
  f.block(m, 0.5, 72.62, 3.2, 72.86, 0, 0.06, BLACK)
  if (fine) for (const u of [0.25, 3.5, 4.4, 5.3, 6.2, 7]) f.block(m, u - 0.05, 72.66, u + 0.05, 72.8, 0, 0.07, BLACK)
  f.block(m, 3.4, 69.8, 5, 71.98, 0, 0.08, BLACK)
  f.panel(m, 3.48, 69.88, 4.92, 70.35, 0.09, GLASS)
  if (fine)
    out.panes.add(
      f,
      3.45,
      70.4,
      4.95,
      71.93,
      0.1,
      { w: 1.5, h: 1.5, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: '#24272b', fw: 0.05, deep: 0, arch: 0, room: 'office' },
      0.4,
    )
  else f.panel(m, 3.48, 70.4, 4.92, 71.9, 0.1, GLASS)
  // under the keel: glass in the west, clinker towards the east
  const g = (x: number): V2 => [x, lerp(56.9, 52, (x - 157.5) / 57.05)],
    zg = (x: number) => lerp(69.95, 68.3, (x - 157.5) / 57.05)
  curtain(out, g(157.5), g(189), 59.6, [zg(157.5), zg(189)], 16, [FLOOR, 63.4, 65.2, 67], fine, {}, { floor: FLOOR })
  if (fine)
    hall(
      out,
      W1[0],
      189,
      x => g(x)[1],
      x => lerp(W1[1], E0[1], (x - W1[0]) / (E0[0] - W1[0])),
    )
  wall(out, g(189), [214.55, 52], Z.foot, 68, CLINKER, [], fine)
  if (fine) {
    const q = new Face([...g(189), 0], new Face([0, 0, 0], [-0.0856, -1, 0]).n)
    for (let i = 0; i < 4; i++) q.block(m, 1.2 + i * 6, 61.9, 5.2 + i * 6, 64.1, 0, 0.05, BLACK)
    for (let i = 0; i < 4; i++) out.panes.add(q, 1.28 + i * 6, 61.98, 5.12 + i * 6, 64.02, 0.06, { ...LIBRARY, sashes: 2 }, (i * 3) / 11)
  }
  // a few things to bump into: the house, the glass foyer
  prism(out.hit, [g(157.5), [214.55, 52], E1, [168.55, 68.15], [160, 68]], Z.foot, Z.top)
}
/** A reading room behind a plain dark frame. */
const LIBRARY = {
  w: 1,
  h: 1,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1] as [number, number],
  frame: '#24272b',
  fw: 0.05,
  deep: 0,
  arch: 0,
  room: 'office' as const,
}
/** Grey slats in front of the top floor. */
const SLATS = { mat: 'plain', tint: '#9ea1a0' } as const
const SEAM_GUTTER = { mat: 'metal', tint: '#6f675f' } as const

/** Folded copper canopy over the terrace, the glass front under it and the two walls of clinker round the kitchen. */
function cafe(out: Part, fine: boolean) {
  const m = out.m
  // edge from the north-west corner round to the keel: x, y, upper and lower edge of the copper band
  const EDGE: [number, number, number, number][] = [
      [135.9, 74.6, 67.25, 66.5],
      [132.2, 70, 67.05, 66.3],
      [128.6, 65.1, 66.76, 66],
      [134, 59.8, 68.28, 67.43],
      // here the band steps down like the flap of an envelope
      [141.5, 58.2, 69.14, 68.4],
      [142.4, 58, 69.24, 67.6],
      [149, 56.6, 70, 68.6],
      [157.4, 56, 70.8, 69.8],
    ],
    [E, N, A, B, , , C, D] = EDGE.map(q => [q[0], q[1], q[2]] as V3),
    w0: V3 = [137.6, 75, 67.6],
    w1: V3 = [153.9, 59.1, 70.6],
    w2: V3 = [157.4, 58.9, 70.8],
    wm: V3 = [145.5, 67.3, 69.1]
  const SHEETS: V3[][] = [
    [N, w0, E],
    [A, wm, N],
    [N, wm, w0],
    [A, B, wm],
    [B, C, wm],
    [C, w1, wm],
    [C, D, w1],
    [D, w2, w1],
  ]
  /** Height of the canopy over a point, so that walls and beams end inside it. */
  const cover = ([x, y]: V2 | V3): number => {
    let best = 0,
      inside = -9
    for (const [a, b, c] of SHEETS) {
      const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]),
        u = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d,
        v = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d,
        w = Math.min(u, v, 1 - u - v)
      if (w > inside) [inside, best] = [w, u * a[2] + v * b[2] + (1 - u - v) * c[2]]
    }
    return best
  }
  for (const t of SHEETS) {
    level(m, t, PATINA)
    level(
      m,
      t.map(p => [p[0], p[1], p[2] - 0.62] as V3),
      SHADE,
      true,
    )
  }
  /** The band is folded back under the canopy, half a metre deep. */
  const inward = (q: [number, number, number, number]): V3 => {
    const l = Math.hypot(147 - q[0], 66 - q[1])
    return [q[0] + ((147 - q[0]) / l) * 0.6, q[1] + ((66 - q[1]) / l) * 0.6, q[2] - 0.6]
  }
  for (let i = 0; i + 1 < EDGE.length; i++) {
    const [p, q] = [EDGE[i], EDGE[i + 1]]
    skin(
      m,
      [
        [p[0], p[1], p[3]],
        [q[0], q[1], q[3]],
      ],
      [
        [p[0], p[1], p[2]],
        [q[0], q[1], q[2]],
      ],
      BRONZE,
      fine,
      1.15,
    )
    m.face([[p[0], p[1], p[3]], inward(p), inward(q), [q[0], q[1], q[3]]], SHADE)
  }
  // the glass front bends once, exactly like the surveyed foot of the building
  const g0: V2 = [136.67, 62.15],
    g1: V2 = [151.44, 57.23],
    g2: V2 = [157.5, 56.9],
    k0: V2 = [133.05, 65.52],
    k1: V2 = [131.59, 66.89],
    k2: V2 = [133.61, 69.57],
    k3: V2 = [138.24, 74.3]
  const hid = (q: V2) => cover(q) - 0.35
  curtain(out, g0, g1, 60.5, [hid(g0), hid(g1)], 9, [FLOOR, 63.3, 65, 66.7, 68.3], fine, {}, { floor: FLOOR })
  curtain(out, g1, g2, 60.5, [hid(g1), hid(g2)], 4, [FLOOR, 63.3, 65, 66.7, 68.3], fine, {}, { floor: FLOOR })
  if (fine) lounge(out, W0, W1, [k3, k2, k1, k0, g0, g1, g2], cover)
  const high = (w: number) => pane(w, 1.35, fine, { trim: CLINKER, sashes: 3, fw: 0.08, frame: '#d9d9d4' })
  for (const [p, q] of [
    [k0, g0],
    [k1, k0],
    [k2, k1],
    [k3, k2],
  ]) {
    const z = Math.min(hid(p), hid(q)) - 0.3,
      f = wall(out, p, q, 59.5, z, CLINKER, q === g0 ? [set(high(3.9), 3.9, 1.35, 2.5, 64.6)] : [], fine)
    m.face([f.at(0, z), f.at(dist(p, q), z), up(q, hid(q)), up(p, hid(p))], CLINKER)
  }
  // round lamps let into the underside of the canopy
  if (fine)
    for (const [x, y] of [
      [135, 61.3],
      [139, 60],
      [143, 59],
      [146.5, 58],
    ])
      level(
        m,
        [0, 1, 2, 3, 4, 5, 6, 7].map(i => {
          const a = (i * Math.PI) / 4
          return [x + 0.13 * Math.cos(a), y + 0.13 * Math.sin(a), cover([x, y]) - 0.635]
        }),
        { mat: 'glow', tint: '#ffe2b0' },
        true,
      )
  prism(out.hit, [k1, k0, g0, g1, g2, [161, 67.2], [145.21, 82.61], [141.38, 79.64], W0, k3, k2], 59, Z.top)
  // V-shaped prop and brackets of white steel
  const base: V3 = [138.6, 60.5, 61.2]
  for (const q of [
    [134.6, 61.3, 67.2],
    [144.4, 58.9, 68.5],
  ] as V3[]) {
    beam(m, base, q, 0.34, 0.3, SMOOTH)
    if (fine) beam(m, [q[0] - 0.5, q[1] - 1.1, q[2] - 0.05], [q[0] + 0.7, q[1] + 1.7, q[2] + 0.1], 0.3, 0.42, SMOOTH)
  }
  box(out.hit, [138.6, 60.5, 60.5], 0.6, 0.6, 2.6)
  // tapered white fin at the western tip, a strut above it holds the canopy
  const f = new Face([128.9, 64.2, 0], [-0.7, -0.714, 0]),
    side = (d: number) => [f.at(-1, 60.5, d), f.at(1, 60.5, d), f.at(0.45, 64.9, d), f.at(0.05, 65.1, d), f.at(-0.3, 64.6, d)]
  m.face(side(0.18), SMOOTH)
  m.face(side(-0.18).reverse())
  const [s0, s1] = [side(0.18), side(-0.18)]
  for (let i = 1; i < 5; i++) m.face([s0[i], s1[i], s1[(i + 1) % 5], s0[(i + 1) % 5]])
  beam(m, f.at(0.15, 64.9), [130.4, 65.6, 66.3], 0.14, 0.14, STEEL)
  if (fine) beam(m, [129, 65, 66.05], [131.6, 66.6, 66.35], 0.3, 0.4, SMOOTH)
  box(out.hit, [128.9, 64.2, 60.5], 2, 0.4, 4, -0.78)
  if (fine)
    for (const [p, q] of [
      [A, k1],
      [B, k0],
      [mix3(B, C, 0.25), g0],
      [mix3(B, C, 0.6), mix3(up(g0, 0), up(g1, 0), 0.5)],
      [mix3(B, C, 0.95), g1],
    ] as [V3, V2][])
      beam(m, [lerp(p[0], q[0], 0.12), lerp(p[1], q[1], 0.12), cover(p) - 0.74], [q[0], q[1], cover(q) - 0.74], 0.14, 0.28, BLACK)
}

/** Copper-clad wedge at the north-east corner: a tall gable towards the plaza, a roof that slides down to the street. */
function wedge(out: Part, fine: boolean) {
  const m = out.m,
    [A, Q, B, C, D, P, E, F] = [
      [213.73, 68.07, 76.39],
      [218.95, 73.38, 76.39],
      [223.8, 78.32, 71.16],
      [221.77, 80.32, 69.27],
      [211.36, 75.42, 74.75],
      [212.18, 73.75, 76.39],
      [213.61, 70.83, 76.39],
      [208.65, 65.76, 76.39],
    ] as V3[]
  const side = (a: V3, b: V3, u0 = 0) => {
    const f = new Face(
        [a[0], a[1], 0],
        [(b[1] - a[1]) / dist([a[0], a[1]], [b[0], b[1]]), -(b[0] - a[0]) / dist([a[0], a[1]], [b[0], b[1]]), 0],
      ),
      L = dist([a[0], a[1]], [b[0], b[1]])
    m.face([f.at(0, Z.foot), f.at(L, Z.foot), b, a], BRONZE)
    if (fine) for (let u = u0; u < L; u += 0.92) seam(m, f.at(u, Z.foot), f.at(u, lerp(a[2], b[2], u / L)), f.n)
    return f
  }
  const s = side(A, Q, 0.4),
    t = side(Q, B, 0.55)
  side(B, C)
  side(C, D)
  side(D, P)
  side(P, E)
  side(E, A, 0.3)
  // the link to the long house is much lower: in the aerial picture it lies in the shadow of the long house, the wedge does not
  const link = ([x, y]: V3 | V2): V3 => [x, y, 69.4],
    S: V2 = [213.59, 65.45]
  side(link(E), link(F))
  side(link(S), link(A))
  level(m, [link(A), link(E), link(F), link(S)], GRAVEL)
  for (const [p, q] of [
    [E, F],
    [S, A],
  ])
    beam(m, link(p), link(q), 0.3, 0.3, STEEL)
  for (const r of [
    [P, D, C],
    [P, C, Q],
    [Q, C, B],
  ])
    level(m, r, PATINA)
  level(m, [A, Q, P, E], PATINA)
  // shop-high windows towards the plaza, one light and one dark
  t.block(m, 1.1, 61.2, 3.5, 64.3, 0, 0.08, BLACK)
  s.block(m, 4.5, 61.2, 6.5, 64.3, 0, 0.08, BLACK)
  s.block(m, 2, 67.4, 3.2, 69.4, 0, 0.08, BLACK)
  for (const [f, u0, u1, z0, z1] of [
    [t, 1.2, 3.4, 61.3, 64.2],
    [s, 4.6, 6.4, 61.3, 64.2],
    [s, 2.1, 3.1, 67.5, 69.3],
  ] as [Face, number, number, number, number][])
    if (fine)
      out.panes.add(
        f,
        u0,
        z0,
        u1,
        z1,
        0.09,
        { w: 1, h: 1, sill: 0, sashes: 2, transom: 0, bars: [1, 1], frame: '#24272b', fw: 0.05, deep: 0, arch: 0, room: 'dark' },
        u0 / 9,
      )
    else f.panel(m, u0, z0, u1, z1, 0.09, GLASS)
  if (fine) {
    rooflight(out, [B, C], [Q, P], 0.1, 0.55, 0.3, 0.75)
    beam(m, B, Q, 0.12, 0.16, SHADE)
  }
  prism(
    out.hit,
    [A, B, C, D, E, F].map(q => [q[0], q[1]] as V2),
    Z.foot,
    71,
  )
}

export function north(fine: boolean): Part {
  const out = new Part()
  house(out, fine)
  keel(out, fine)
  cafe(out, fine)
  wedge(out, fine)
  out.put(gate(fine), [148.2, 55.3, 61.95], facing(200))
  return out
}
