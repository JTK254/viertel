// The Gothic front of the Rathaus: arcade, hall windows and the stepped gable with its openwork.
// x runs along the front (0 in the middle), y into the house, z = 0 is the pavement in front of the middle column.
import { lump, mould } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'
import {
  angel,
  archLine,
  bar,
  bow,
  carved,
  circle,
  crocket,
  DARKSTONE,
  DRESSED,
  finial,
  flip,
  foil,
  gargoyle,
  GILT,
  INK,
  LEAD,
  LEADED,
  leafTile,
  light,
  lightproof,
  ogive,
  pinnacle,
  PLAIN,
  plate,
  reveal,
  roundColumn,
  shaded,
  shaft,
  shift,
  statue,
  WEATHERED,
} from './rathaus-gothic.ts'

/** Half the width of the front, and the heights everything hangs on. */
export const W = 8.01,
  FRIEZE = 6.2,
  CORNICE = 12.2,
  DEEP = 4.25
const SPRING = 2.2,
  TIP = 4.82,
  A = 1.38,
  PIERS = [-7.45, -3.7, 0, 3.7, 7.45],
  ARCHES = [-5.55, -1.85, 1.85, 5.55]
/** Gable: plane of the wall, axes of the eight buttresses, top of the wall between them. */
const G = 0.62,
  SHAFTS = [1.1, 3.27, 5.45, 7.6],
  STEPS = [22.73, 19.36, 15.68]
const CREAM: Paint = { mat: 'plaster', tint: '#d0c2a4', k: 0.6 },
  /** Stone that the rain runs over. */
  SOOT: Paint = { mat: 'stone', tint: '#958b7a' },
  /** The columns were renewed in a paler, greyer stone. */
  COLUMN: Paint = { mat: 'stone', tint: '#c9c0ad' },
  OAK: Paint = { mat: 'wood', tint: '#4a3528' },
  IRONWORK: Paint = { mat: 'paint', tint: '#26282a' },
  RED: Paint = { mat: 'paint', tint: '#9c2f2c' },
  SILVER: Paint = { mat: 'plain', tint: '#c4c1b8' }
const rect = (x0: number, z0: number, x1: number, z1: number): V2[] => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
]
const wallAt = (y: number) => new Face([0, y, 0], [0, -1, 0])
const both = [-1, 1] as const

/** Arched opening with the stones of its arch, slightly different in colour as in reality. */
function voussoirs(out: Part, f: Face, a: number, c: number, spring: number, tip: number, w: number, seed: string) {
  const r = random(seed),
    n = 8,
    at = (e: number) => archLine(a + e, spring, spring, tip + e * 1.18, n).map(q => [q[0] + c, q[1]] as V2),
    [i0, i1] = [at(0), at(w)]
  for (let i = 0; i + 1 < i0.length; i++) {
    const q = [i0[i + 1], i0[i], i1[i], i1[i + 1]].reverse(),
      mid: V2 = [(q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4],
      k = r.range(0.96, 1.05)
    // the joint, then the stone a finger smaller
    out.m.face(q.map(p => f.at(p[0], p[1], 0.006)), shaded(PLAIN, 0.84)) // prettier-ignore
    out.m.face(q.map(p => f.at(mid[0] + (p[0] - mid[0]) * 0.978, mid[1] + (p[1] - mid[1]) * 0.978, 0.012)), shaded(PLAIN, k)) // prettier-ignore
  }
}

/** Hall window: three lights under foils, in a deep stepped frame with a hood of leaves. `kind` picks one of the two patterns. */
function hallWindow(kind: number): Part {
  const p = new Part(),
    m = p.m,
    f = wallAt(0),
    a = 1.26,
    s = 9.3,
    t = 11.72,
    line = archLine(a, 6.95, s, t, 10)
  carved(
    m,
    f,
    line,
    [
      [-0.5, -0.22],
      [-0.42, -0.22],
      [-0.42, -0.19],
      [-0.33, -0.17],
      [-0.3, -0.12],
      [-0.2, -0.1],
      [-0.15, -0.04],
      [-0.06, -0.03],
      [0, 0.02],
    ],
    PLAIN,
  )
  const U = 0.68,
    L = 0.285,
    holes: V2[][] = kind
      ? [
          light(-U, L, 7.12, 9.42),
          light(0, L, 7.12, 9.5),
          light(U, L, 7.12, 9.42),
          foil(3, -0.5, 10.3, 0.27),
          foil(3, 0.5, 10.3, 0.27),
          foil(4, 0, 10.92, 0.31),
        ]
      : [
          light(-U, L, 7.12, 9.08),
          light(0, L, 7.12, 9.08),
          light(U, L, 7.12, 9.08),
          foil(3, -0.68, 9.8, 0.12, Math.PI / 2, 0.45, 3),
          foil(3, 0.68, 9.8, 0.12, Math.PI / 2, 0.45, 3),
          foil(4, 0, 9.84, 0.17, 0, 0.42, 3),
          foil(4, -0.43, 10.31, 0.33),
          foil(4, 0.43, 10.31, 0.33),
          foil(4, 0, 10.97, 0.28),
        ]
  plate(m, f, ogive(1.06, 7.0, s, 11.47, 10), holes, -0.46, -0.3, shaded(PLAIN, 0.8), { cut: 0.035 })
  // the net of round bars on top of it
  const net = shaded(PLAIN, 1.04),
    ring = (u: number, v: number, r: number) => bar(m, f, circle(u, v, r, 14), -0.3, 0.03, net, true),
    lancet = (u: number, a0: number, z: number, rise: number) => bar(m, f, shift(archLine(a0, z, z, z + rise, 6), u, 0), -0.3, 0.034, net)
  for (const u of [-U, 0, U]) lancet(u, 0.34, kind && !u ? 9.5 : kind ? 9.4 : 9.05, 0.66)
  if (kind) for (const u of [-0.5, 0.5]) ring(u, 10.3, 0.35)
  else for (const u of [-0.43, 0.43]) ring(u, 10.31, 0.41)
  ring(0, kind ? 10.92 : 10.97, kind ? 0.38 : 0.35)
  p.panes.add(new Face([-1.1, 0, 7], [0, -1, 0]), 0, 0, 2.2, 4.5, -0.44, { ...LEADED, w: 2.2, h: 4.5, bars: [12, 15], fw: 0.014 }, 0.3)
  f.block(m, -1.1, 6.85, 1.1, 7.1, -0.5, -0.24, PLAIN)
  for (const x of [-U / 2, U / 2]) {
    // slim shafts in front of the mullions, with little capitals
    tube(
      m,
      [
        [x, 0.27, 7.1],
        [x, 0.27, 9.2],
      ],
      0.035,
      6,
      PLAIN,
    )
    lump(m, [x, 0.26, 9.24], 0.06, PLAIN, 1, 4, 6)
  }
  for (const s0 of both) {
    for (const [x, y, r, z1] of [
      [1.1, 0.12, 0.045, 9.2],
      [1.2, 0.0, 0.05, 9.2],
    ]) {
      lathe(
        m,
        [s0 * x, y, 6.95],
        [
          [r * 2, 0],
          [r * 2, 0.16],
          [r, 0.24],
          [r, z1 - 6.95],
          [r * 1.8, z1 - 6.82],
          [r * 1.9, z1 - 6.76],
        ],
        8,
        PLAIN,
      )
      lump(m, [s0 * x, y - 0.03, z1 + 0.05], r * 1.7, PLAIN, 0.8, 6, 6)
    }
    // the hood ends in a small crouching figure (Aloys Röhr, see rathaus.ts)
    lump(m, [s0 * 1.4, -0.1, 8.9], 0.13, PLAIN, 1.3, 5 + s0, 7)
    lump(m, [s0 * 1.4, -0.16, 9.08], 0.085, PLAIN, 1, 8, 6)
  }
  carved(
    m,
    f,
    archLine(a + 0.05, s, s, t + 0.06, 10),
    [
      [0, 0],
      [0.1, 0.02],
      [0.11, 0.07],
      [0.03, 0.1],
      [0.03, 0.22],
      [0.09, 0.24],
      [0.08, 0.3],
      [0, 0.32],
    ],
    PLAIN,
  )
  const leaves = archLine(a + 0.21, s, s, t + 0.26, 9)
  leaves.forEach((q, i) => {
    if (i === 9) return
    lump(m, [q[0], -0.09, q[1]], 0.105, PLAIN, 0.9, i + kind * 9, 6)
    lump(m, [q[0] * 0.985, -0.13, q[1] + 0.09], 0.06, PLAIN, 0.9, i + 30, 5)
  })
  // a bird on the tip
  lump(m, [0, -0.14, t + 0.32], 0.14, PLAIN, 0.75, 3, 7)
  lump(m, [0.15 * (kind ? -1 : 1), -0.16, t + 0.42], 0.065, PLAIN, 1, 5, 6)
  lump(m, [-0.17 * (kind ? -1 : 1), -0.1, t + 0.36], 0.09, PLAIN, 0.6, 8, 6)
  return p
}
/** Window of the gable: two wide lights under a trefoil. z = 0 is its sill, `h` the height of the tip, `a` half its width. */
export function pairWindow(h: number, a = 0.59, p0: Paint = PLAIN): Part {
  const p = new Part(),
    m = p.m,
    f = wallAt(0),
    s = h - a * 1.9,
    w = a * 0.42,
    u = a * 0.49
  carved(
    m,
    f,
    archLine(a + 0.1, -0.1, s, h + 0.17, 8),
    [
      [-0.36, -0.1],
      [-0.22, -0.1],
      [-0.19, -0.05],
      [-0.1, -0.04],
      [-0.07, 0],
      [0, 0.02],
    ],
    p0,
    0.66,
  )
  plate(
    m,
    f,
    ogive(a, 0, s, h, 8),
    [
      light(-u, w, 0.05, h - a * 1.17 - w * 1.75),
      light(u, w, 0.05, h - a * 1.17 - w * 1.75),
      foil(3, 0, h - a * 0.74, a * 0.43, Math.PI / 2, 0.45),
    ],
    -0.33,
    -0.2,
    p0,
    { cut: 0.018 },
  )
  // round bars on the edges of the two lights
  for (const k of both) bar(m, f, shift(archLine(w + 0.03, h - a * 1.95, h - a * 1.95, h - a * 1.08, 6), k * u, 0), -0.2, 0.022, p0)
  bar(m, f, circle(0, h - a * 0.74, a * 0.46, 14), -0.2, 0.022, p0, true)
  const look = { ...LEADED, bars: [7, Math.round(h * 3.6)] as [number, number], fw: 0.012 }
  p.panes.add(new Face([-a - 0.05, 0, 0], [0, -1, 0]), 0, 0, 2 * a + 0.1, h + 0.05, -0.31, look, 0.6)
  m.face(
    [f.at(-a - 0.1, -0.12, 0.05), f.at(a + 0.1, -0.12, 0.05), f.at(a + 0.1, 0.06, -0.33), f.at(-a - 0.1, 0.06, -0.33)],
    shaded(p0, 0.9),
  )
  return p
}
export const pairHole = (u: number, v: number, h: number, a = 0.59): V2[] => shift(ogive(a + 0.12, -0.1, h - a * 1.9, h + 0.195, 8), u, v)

/** Round field with painted arms: the city's (pale eagle holding gold, red and silver) or the empire's (black double eagle on gold). */
function roundel(empire: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = wallAt(0),
    r = 0.53,
    ring = circle(0, 0, r, 24),
    pale: Paint = { mat: 'plain', tint: '#d8d0b8' },
    flat = (pts: V2[], d: number, q: Paint) =>
      m.face(
        pts.map(k => f.at(k[0], k[1], d)),
        q,
      )
  reveal(m, f, ring, -0.16, 0, PLAIN)
  flat(ring, -0.15, { mat: 'paint', tint: '#2a1c1d' })
  const shield = (w: number, z0: number, z1: number): V2[] => [
    [-w * 0.55, z0 + (z1 - z0) * 0.12],
    [0, z0],
    [w * 0.55, z0 + (z1 - z0) * 0.12],
    [w, z0 + (z1 - z0) * 0.4],
    [w, z1],
    [-w, z1],
    [-w, z0 + (z1 - z0) * 0.4],
  ]
  const solid = (pts: V2[], d: number, q: Paint) => {
    flat(pts, d, q)
    reveal(m, f, [...pts].reverse(), -0.15, d, q)
  }
  const feathers = (s: number, x: number, z: number, k: number, d: number, q: Paint) => {
    const w: V2[] = [
      [x * 0.4, z - 0.1 * k],
      [x + 0.16 * k, z - 0.32 * k],
      [x + 0.2 * k, z - 0.18 * k],
      [x + 0.29 * k, z - 0.2 * k],
      [x + 0.28 * k, z - 0.04 * k],
      [x + 0.33 * k, z + 0.05 * k],
      [x + 0.25 * k, z + 0.25 * k],
      [x + 0.12 * k, z + 0.14 * k],
      [x * 0.5, z + 0.08 * k],
    ]
    solid(s > 0 ? w : flip(w), d, q)
  }
  if (empire) {
    const black: Paint = { mat: 'paint', tint: '#17161a' }
    solid(shift(shield(0.27, -0.42, 0.1), 0, 0), -0.06, GILT)
    // double eagle: two heads, spread wings, tail
    for (const s of both) {
      const w: V2[] = [[0.02, -0.12], [0.1, -0.2], [0.13, -0.14], [0.2, -0.2], [0.19, -0.1], [0.25, -0.1], [0.22, 0], [0.23, 0.07], [0.15, 0.03], [0.1, -0.02], [0.02, 0]] // prettier-ignore
      solid(s > 0 ? w : flip(w), -0.035, black)
      const h: V2[] = [[0.01, -0.02], [0.06, -0.01], [0.07, 0.03], [0.13, 0.03], [0.08, 0.075], [0.03, 0.07]] // prettier-ignore
      solid(s > 0 ? h : flip(h), -0.03, black)
      flat(shift([[0, 0], [0.05, 0.0], [0.02, 0.02]] as V2[], s > 0 ? 0.1 : -0.14, 0.035), -0.025, RED) // prettier-ignore
    }
    solid([[-0.05, 0], [-0.05, -0.2], [-0.1, -0.33], [0, -0.39], [0.1, -0.33], [0.05, -0.2], [0.05, 0]], -0.028, black) // prettier-ignore
    // crown with red lining
    solid([[-0.27, 0.13], [0.27, 0.13], [0.33, 0.27], [0.2, 0.36], [0, 0.39], [-0.2, 0.36], [-0.33, 0.27]], -0.05, GILT) // prettier-ignore
    for (const s of both) flat(shift([[-0.075, -0.05], [0.075, -0.05], [0.08, 0.03], [0, 0.07], [-0.08, 0.03]] as V2[], s * 0.13, 0.255), -0.045, RED) // prettier-ignore
    f.block(m, -0.02, 0.38, 0.02, 0.5, -0.1, -0.05, GILT)
    f.block(m, -0.055, 0.43, 0.055, 0.46, -0.1, -0.05, GILT)
    return p
  }
  for (const s of both) feathers(s, 0.12, 0.08, 1, -0.08, pale)
  solid(circle(0, 0.28, 0.09, 9), -0.05, pale)
  solid(
    [
      [0.03, 0.27],
      [0.18, 0.22],
      [0.04, 0.33],
    ],
    -0.05,
    pale,
  )
  solid(
    [
      [-0.17, -0.42],
      [-0.05, -0.34],
      [0.05, -0.34],
      [0.17, -0.42],
      [0.1, -0.2],
      [-0.1, -0.2],
    ],
    -0.08,
    pale,
  )
  solid(rect(-0.24, -0.05, 0.24, 0.12), -0.03, GILT)
  solid(rect(-0.24, -0.16, 0.24, -0.05), -0.028, RED)
  solid(
    [
      [-0.24, -0.24],
      [0, -0.36],
      [0.24, -0.24],
      [0.24, -0.16],
      [-0.24, -0.16],
    ],
    -0.03,
    SILVER,
  )
  return p
}

/** Openwork between two buttresses whose upper edge climbs to the inner one (at the right). Origin: left end of its foot. */
function climber(w: number, fine: boolean, s: number): Part {
  const p = new Part(),
    f = wallAt(0),
    top = [[w, 2.78] as V2, ...bow([w, 2.78], [w * 0.62, 2.2], -0.12, 4), ...bow([w * 0.62, 2.2], [0, 2.02], 0.14, 5)],
    outline: V2[] = [[0, 0], [w, 0], ...top],
    q = w / 4,
    holes: V2[][] = fine
      ? [
          ...[0, 1, 2, 3].map(i => light(q * (i + 0.5) + (1.5 - i) * 0.012, q * 0.4, 0.07, 0.96 + i * 0.02, 3)),
          foil(4, q * 1.02, 1.53, 0.18, 0, 0.43, 4),
          foil(4, q * 2.02, 1.57, 0.18, Math.PI / 4, 0.43, 4),
          foil(4, q * 3.02, 1.55, 0.18, 0, 0.43, 4),
          foil(3, q * 0.36, 1.78, 0.12, 2.2, 0.45, 3),
          foil(3, q * 1.52, 1.93, 0.14, -Math.PI / 2, 0.45, 3),
          foil(3, q * 2.55, 1.95, 0.14, -Math.PI / 2, 0.45, 3),
          foil(4, q * 3.5, 2.0, 0.17, 0.5, 0.43, 3),
          foil(3, q * 3.64, 2.34, 0.09, Math.PI / 2, 0.45, 3),
        ]
      : [rect(q * 0.3, 0.12, q * 3.7, 1.5)],
    turn = (r: readonly V2[]) => (s > 0 ? [...r] : shift(flip(r), w, 0))
  plate(p.m, f, turn(outline), holes.map(turn), -0.07, 0.07, WEATHERED, { cut: fine ? 0.016 : 0, back: true, rim: true })
  if (!fine) return p
  // rounded edge along the top, with leaves that curl up from it
  mould(
    p.m,
    f,
    s > 0
      ? [...top].reverse()
      : shift(
          [...top].map(k => [-k[0], k[1]] as V2),
          w,
          0,
        ),
    [
      [0, -0.06],
      [0.14, -0.04],
      [0.14, 0.05],
      [-0.14, 0.05],
      [-0.14, -0.04],
    ],
    WEATHERED,
  )
  const leaf = crocket(1.85)
  for (const [x, z] of [
    [w * 0.14, 2.08],
    [w * 0.36, 2.17],
    [w * 0.58, 2.22],
    [w * 0.8, 2.42],
  ])
    p.put(leaf, [s > 0 ? x : w - x, 0, z], s > 0 ? -Math.PI / 2 : Math.PI / 2)
  return p
}

/** Upper bays beside the middle: balustrade, traceried arch open to the sky, steep small gable with a flower on top. Origin: middle of its foot. */
function skyWindow(w: number, fine: boolean): Part {
  const p = new Part(),
    f = wallAt(0),
    m = p.m,
    h = w / 2
  if (!fine) {
    const peak: V2[] = [
      [-h, 0],
      [h, 0],
      [h, 3.42],
      [0, 4.9],
      [-h, 3.42],
    ]
    plate(m, f, peak, [ogive(0.6, 0.2, 2.55, 3.45, 2)], -0.1, 0.1, WEATHERED, { cut: 0, back: true, rim: true })
    f.block(m, -h, 5.1, h, 5.3, -0.08, 0.08, WEATHERED)
    p.put(finial(1.9, WEATHERED, false), [0, 0, 4.9])
    return p
  }
  // balustrade
  const q = (w - 0.06) / 4
  plate(
    m,
    f,
    rect(-h, 0, h, 1.08),
    [0, 1, 2, 3].flatMap(i => [
      light(-h + 0.03 + q * (i + 0.5), q * 0.4, 0.07, 0.48, 3),
      foil(4, -h + 0.03 + q * (i + 0.5), 0.92, 0.135, Math.PI / 4, 0.43, 3),
    ]),
    0.02,
    0.13,
    WEATHERED,
    { cut: 0.025, back: true },
  )
  f.block(m, -h, 1.06, h, 1.17, -0.1, 0.24, WEATHERED)
  // arch with its small gable
  const peak: V2[] = [
    [-h, 1.1],
    [h, 1.1],
    [h, 3.42],
    [0, 4.9],
    [-h, 3.42],
  ]
  plate(m, f, peak, [ogive(0.62, 1.18, 2.55, 3.46, 8)], -0.14, 0.12, shaded(WEATHERED, 0.9), { cut: 0.05, back: true })
  mould(
    m,
    f,
    archLine(0.62, 2.55, 2.55, 3.46, 8),
    [
      [0.1, 0.06],
      [0.19, 0.08],
      [0.19, 0.14],
      [0.12, 0.18],
    ],
    shaded(WEATHERED, 1.1),
  )
  // a rose of six leaves stands on two lights, all of it open to the sky
  plate(
    m,
    f,
    ogive(0.64, 1.1, 2.55, 3.49, 8),
    [
      light(-0.3, 0.24, 1.2, 1.58, 4),
      light(0.3, 0.24, 1.2, 1.58, 4),
      foil(6, 0, 2.64, 0.51, Math.PI / 6, 0.3, 5),
      foil(3, 0, 1.99, 0.065, -Math.PI / 2, 0.45, 3),
      foil(3, 0, 3.27, 0.065, Math.PI / 2, 0.45, 3),
    ],
    -0.05,
    0.05,
    WEATHERED,
    { cut: 0.018, back: true },
  )
  // blind triangle in the gable
  m.face(
    [
      [-0.17, 3.98],
      [0.17, 3.98],
      [0, 4.38],
    ].map(k => f.at(k[0], k[1], 0.125)),
    shaded(WEATHERED, 0.75),
  )
  const edge: V2[] = [
    [-h - 0.02, 3.34],
    [0, 4.92],
    [h + 0.02, 3.34],
  ]
  mould(
    m,
    f,
    edge,
    [
      [0.1, -0.1],
      [0.24, -0.08],
      [0.26, 0.05],
      [-0.2, 0.07],
    ],
    shaded(WEATHERED, 1.1),
  )
  const leaf = crocket(1.75)
  for (const s of both) for (const k of [0.06, 0.3, 0.55, 0.8]) p.put(leaf, [s * h * (1 - k), -0.12, 3.44 + 1.54 * k], (s * Math.PI) / 2)
  p.put(finial(1.85), [0, -0.02, 4.82])
  // parapet behind
  plate(
    m,
    new Face([0, 0.22, 0], [0, -1, 0]),
    rect(-h, 3.42, h, 5.22),
    [0, 1, 2, 3].map(i => light(-h + 0.03 + q * (i + 0.5), q * 0.41, 3.5, 4.8, 3)),
    -0.05,
    0.05,
    WEATHERED,
    { cut: 0.02, back: true, rim: true },
  )
  f.block(m, -h, 5.18, h, 5.3, -0.32, -0.1, WEATHERED)
  return p
}

/** Everything over the hall cornice. */
function gable(out: Part, fine: boolean) {
  const m = out.m,
    f = wallAt(G),
    T = 0.48,
    mid = 26.05,
    half: V2[] = [
      [7.9, 12.5],
      [7.9, STEPS[2]],
      [SHAFTS[2], STEPS[2]],
      [SHAFTS[2], STEPS[1]],
      [SHAFTS[1], STEPS[1]],
      [SHAFTS[1], STEPS[0]],
      [SHAFTS[0], STEPS[0]],
      [SHAFTS[0], mid],
    ],
    ring: V2[] = [...half, ...flip(half)],
    holes: V2[][] = [],
    bay = (SHAFTS[1] - SHAFTS[0]) / 2 + SHAFTS[0],
    bay2 = (SHAFTS[2] + SHAFTS[1]) / 2,
    bay3 = (SHAFTS[3] + SHAFTS[2]) / 2
  const blind = (u: number, v0: number, tip: number, a: number, cusped: boolean) => {
    const s = tip - a * 1.65,
      r = shift(ogive(a, v0, s, tip, 7), u, 0),
      back = shaded(DRESSED, 0.97)
    holes.push(r)
    reveal(m, f, r, -0.14, 0, shaded(PLAIN, 0.6))
    m.face(
      r.map(q => f.at(q[0], q[1], -0.14)),
      back,
    )
    mould(m, f, shift(archLine(a, v0, s, tip, 7), u, 0), [[-0.05, -0.05], [0, 0.012], [0.09, 0.012]], shaded(PLAIN, 0.94)) // prettier-ignore
    if (cusped) {
      // cusps in the head of the panel, open towards the bottom
      const o = shift(ogive(a, s - 0.4, s, tip, 7), u, 0),
        q = light(u, a - 0.1, s - 0.4, s - 0.05, 5)
      plate(m, f, [o[1], ...o.slice(2), o[0], q[0], ...q.slice(2).reverse(), q[1]], [], -0.14, -0.02, PLAIN, { rim: true })
    }
    m.face([f.at(u - a, v0 - 0.02, 0.03), f.at(u + a, v0 - 0.02, 0.03), f.at(u + a, v0 + 0.1, -0.14), f.at(u - a, v0 + 0.1, -0.14)], PLAIN)
  }
  const windows: [number, number, number][] = [
    [bay, 12.7, 1.8],
    [-bay, 12.7, 1.8],
    [bay, 15.18, 2.38],
    [-bay, 15.18, 2.38],
    [bay2, 12.7, 1.8],
    [-bay2, 12.7, 1.8],
  ]
  if (fine) {
    const low = pairWindow(1.8),
      tall = pairWindow(2.38)
    for (const [u, v, h] of windows) {
      holes.push(pairHole(u, v, h))
      out.on(f, h > 2 ? tall : low, u, v)
    }
    for (const s of both) {
      blind(s * bay, 20.15, 22.25, 0.62, true)
      blind(s * bay2, 15.35, 18.72, 0.62, true)
      blind(s * bay3, 12.95, 15.06, 0.62, true)
    }
    blind(0, 18.72, 20.43, 0.53, false)
    blind(0, 15.1, 17.1, 0.53, false)
    blind(0, 12.72, 14.15, 0.53, false)
    const city = roundel(false)
    for (const s of both) out.on(f, city, s * bay, 19.32)
    out.on(f, roundel(true), 0, 22.25)
    for (const [u, v] of [
      [-bay, 19.32],
      [bay, 19.32],
      [0, 22.25],
    ])
      holes.push(circle(u, v, 0.53, 24))
  } else
    for (const [u, v, h] of windows) {
      const r = ogive(0.55, 0, h - 0.95, h, 2)
      m.face(
        r.map(q => f.at(u + q[0], v + q[1], 0.12)),
        { mat: 'paint', tint: '#5a5d63' },
      )
    }
  m.face(
    ring.map(q => f.at(q[0], q[1], 0)),
    DRESSED,
    holes.map(h => h.map(q => f.at(q[0], q[1], 0))),
  )
  // behind the glass of the windows, or they would look black
  lightproof(m, f, ring, -T + 0.03)
  m.face(
    [...ring].reverse().map(q => f.at(q[0], q[1], -T)),
    shaded(PLAIN, 0.85),
  )
  for (let i = 0; i + 1 < ring.length; i++) {
    const [a, b] = [ring[i], ring[i + 1]]
    m.face([f.at(a[0], a[1], -T), f.at(b[0], b[1], -T), f.at(b[0], b[1], 0), f.at(a[0], a[1], 0)], PLAIN)
  }
  // sloping stones on the steps
  for (const s of both)
    for (const [i, z] of STEPS.entries()) {
      const x0 = s * (SHAFTS[i + 1] - (i === 2 ? -0.3 : 0)),
        x1 = s * SHAFTS[i],
        line: V2[] = s > 0 ? [[x1, z], [x0, z]] : [[x0, z], [x1, z]] // prettier-ignore
      mould(
        m,
        f,
        line,
        fine
          ? [
              [0, -0.36],
              [0.05, -0.33],
              [0.05, -0.24],
              [0.12, -0.18],
              [0.2, -0.05],
              [0.24, 0],
            ]
          : [
              [0, -0.3],
              [0.24, 0],
            ],
        DRESSED,
      )
      mould(
        m,
        f,
        line,
        [
          [0.24, 0],
          [0.24, 0.05],
          [-0.05, 0.17],
          [-T - 0.05, 0.05],
          [-T - 0.05, 0],
          [-T, 0],
        ],
        LEAD,
      )
    }
  // buttresses: a narrow front and hollow sides, free-standing above the steps
  const plan: V2[] = fine
    ? [
        [-0.1, -0.42],
        [0.1, -0.42],
        [0.15, -0.26],
        [0.21, -0.17],
        [0.3, -0.12],
        [0.3, 0.2],
        [-0.3, 0.2],
        [-0.3, -0.12],
        [-0.21, -0.17],
        [-0.15, -0.26],
      ]
    : [
        [-0.2, -0.4],
        [0.2, -0.4],
        [0.3, 0.2],
        [-0.3, 0.2],
      ]
  const tops = [28.5, 28.5, 21.35, 17.45],
    spire = pinnacle({ w: 0.62, gable: 0.72, h: 2.42 }, fine),
    beast = fine ? gargoyle() : null
  SHAFTS.forEach((x, i) => {
    for (const s of both) {
      const at = plan.map(q => [q[0] + s * x, q[1] + G] as V2)
      const z = tops[i],
        y = G - 0.1,
        free = [mid, STEPS[0], STEPS[1], STEPS[2]][i],
        side = (p: Paint) => (fine ? [1, 1, 0.92, 0.82, 0.62, 0.8, 0.62, 0.82, 0.92, 1] : [1, 0.75, 0.8, 0.75]).map(k => shaded(p, k))
      // rain has washed the upper part grey
      shaft(m, at, 12.5, free, side(PLAIN))
      shaft(m, at, free, z, side(WEATHERED))
      if (fine)
        for (const k of both) {
          // soot in the corners between buttress and wall, as high as the wall reaches on that side
          const outward = k === s
          if (outward && i === 3) continue
          const u = s * x + k * 0.32,
            end = outward ? STEPS[i] : i ? STEPS[i - 1] : mid
          f.panel(m, u - 0.03, 12.6, u + 0.03, end - 0.4, 0.006, { mat: 'stone', tint: '#6b6459' })
        }
      out.put(spire, [s * x, y, z])
      const [h, seed, wings] = [
        [1.16, 11, 1],
        [1.16, 23, 1],
        [1.62, 31, 0],
        [1.5, 47, 0],
      ][i]
      out.put((wings ? angel : statue)(h, seed + (s > 0 ? 5 : 0), fine), [s * x, y, z + 2.44], s * 0.12)
      if (beast && i < 2) out.put(beast, [s * x, G - 0.3, 25.7], s * (i ? 0.75 : 0.35))
    }
  })
  // openwork
  const w = SHAFTS[2] - SHAFTS[1] - 0.56
  for (const s of both) {
    const c = climber(w, fine, -s)
    out.put(c, [s > 0 ? SHAFTS[2] + 0.28 : -SHAFTS[3] + 0.28, G + 0.02, STEPS[2] + 0.12])
    out.put(c, [s > 0 ? SHAFTS[1] + 0.28 : -SHAFTS[2] + 0.28, G + 0.02, STEPS[1] + 0.12])
  }
  const sky = skyWindow(SHAFTS[1] - SHAFTS[0] - 0.56, fine)
  for (const s of both) out.put(sky, [s * bay, G - 0.02, STEPS[0] + 0.13])
  crown(out, f, mid, fine)
  if (!fine) return
  // steel rods hold the free gable against the wind
  for (const s of both)
    for (const [x, z, y1, z1] of [
      [SHAFTS[0], 26, 8.4, 23.3],
      [SHAFTS[1], 25.4, 8.4, 21.0],
      [SHAFTS[2], 21, 6.2, 17.5],
      [SHAFTS[3], 17.2, 5, 14.1],
    ])
      tube(
        m,
        [
          [s * x, G + 0.2, z],
          [s * (x + 0.05), y1, z1 - 0.4],
        ],
        0.045,
        6,
        IRONWORK,
      )
}

/** The middle bay: a niche whose king is left out, because nobody could be found who made him, and over it the coronation under a canopy,
 *  after Aloys Röhr (see rathaus.ts). */
function crown(out: Part, f: Face, mid: number, fine: boolean) {
  const m = out.m,
    x = SHAFTS[0] - 0.28,
    back = new Face([0, G + 0.36, 0], [0, -1, 0])
  // wall behind the two seated figures
  back.block(m, -x - 0.1, mid, x + 0.1, 28.75, -0.12, 0, WEATHERED)
  m.face([back.at(x, mid, -0.12), back.at(-x, mid, -0.12), back.at(-x, 28.75, -0.12), back.at(x, 28.75, -0.12)], WEATHERED)
  f.block(m, -x - 0.05, mid - 0.06, x + 0.05, mid + 0.08, -0.45, 0.42, WEATHERED)
  if (!fine) {
    f.block(m, -x, 27.9, x, 28.95, -0.3, 0.35, WEATHERED)
    f.block(m, -0.6, mid, 0.6, 27.5, -0.3, 0.1, shaded(PLAIN, 0.9))
    m.face(
      ogive(0.72, 23.12, 24.72, 25.72, 2).map(q => f.at(q[0], q[1], 0.16)),
      shaded(PLAIN, 0.72),
    )
    f.block(m, -0.3, 23.0, 0.3, 23.5, 0, 0.45, PLAIN)
    return
  }
  const n = 7
  plate(
    m,
    f,
    rect(-x, mid + 0.08, x, mid + 0.5),
    Array.from({ length: n }, (_, i) => foil(4, -x + ((i + 0.5) * 2 * x) / n, mid + 0.29, 0.1, Math.PI / 4, 0.43, 3)),
    0.28,
    0.38,
    WEATHERED,
    { cut: 0.02 },
  )
  f.block(m, -x, mid + 0.46, x, mid + 0.54, -0.35, 0.42, WEATHERED)
  // the coronation: two seated figures, hands raised to each other
  for (const s of both) {
    const g = statue(1.45, s > 0 ? 61 : 67, true, PLAIN)
    out.put(g, [s * 0.36, G - 0.02, mid + 0.42], s * 0.35)
    // gown over the knees, down to the feet
    for (const k of both)
      tube(m, [[s * 0.36 + k * 0.1, G, mid + 0.86], [s * 0.38 + k * 0.11, G - 0.26, mid + 0.88], [s * 0.38 + k * 0.12, G - 0.27, mid + 0.68], [s * 0.38 + k * 0.13, G - 0.24, mid + 0.3]], i => [0.13, 0.125, 0.115, 0.12][i], 9, PLAIN, true) // prettier-ignore
    lathe(
      m,
      [s * 0.36, G - 0.02, mid + 1.86],
      [
        [0.078, 0],
        [0.1, 0.1],
      ],
      8,
      PLAIN,
    )
    lump(m, [s * 0.7, G + 0.08, mid + 0.9], 0.14, WEATHERED, 1.7, 12, 7)
  }
  lump(m, [0.52, G - 0.34, mid + 1.02], 0.12, PLAIN, 1, 3, 8)
  box(m, [0.52, G - 0.34, mid + 1.12], 0.035, 0.03, 0.38, 0, GILT)
  box(m, [0.52, G - 0.34, mid + 1.33], 0.23, 0.03, 0.04, 0, GILT)
  // canopy: four small gables with a parapet
  const step = (2 * x) / 4
  for (let i = 0; i < 4; i++) {
    const c = -x + step * (i + 0.5)
    plate(
      m,
      f,
      [
        [c - step / 2, 27.75],
        [c - step / 2 + 0.05, 27.75],
        ...bow([c - step / 2 + 0.05, 27.75], [c, 28.12], -0.2, 4),
        ...bow([c, 28.12], [c + step / 2 - 0.05, 27.75], -0.2, 4),
        [c + step / 2, 27.75],
        [c + step / 2, 28.0],
        [c, 28.62],
        [c - step / 2, 28.0],
      ],
      [foil(3, c, 28.3, 0.07, Math.PI / 2, 0.45, 3)],
      0.3,
      0.4,
      WEATHERED,
      { cut: 0.015, back: true, rim: true },
    )
    if (i) lump(m, [c - step / 2, G - 0.36, 27.72], 0.075, WEATHERED, 1.2, i, 6)
    out.put(finial(0.42), [c, G - 0.36, 28.55])
  }
  f.block(m, -x, 28.1, x, 28.7, -0.35, 0.29, shaded(WEATHERED, 0.7))
  m.face([f.at(-x, 28.1, 0.3), f.at(-x, 28.1, -0.35), f.at(x, 28.1, -0.35), f.at(x, 28.1, 0.3)], shaded(WEATHERED, 0.7))
  plate(
    m,
    f,
    rect(-x, 28.7, x, 29.02),
    Array.from({ length: 9 }, (_, i) => foil(4, -x + ((i + 0.5) * 2 * x) / 9, 28.85, 0.075, 0, 0.43, 3)),
    0.16,
    0.25,
    WEATHERED,
    { cut: 0.015, back: true, rim: true },
  )
  f.block(m, -x, 29, x, 29.07, 0.12, 0.29, WEATHERED)
  // the empty niche: stepped jambs under a dark hood, and a bare eight-sided console
  const jamb = archLine(0.72, 23.12, 24.72, 25.72, 8)
  plate(m, f, rect(-x, 23, x, mid - 0.06), [ogive(0.72, 23.12, 24.72, 25.72, 8)], 0, 0.32, PLAIN, { cut: 0.07 })
  f.panel(m, -0.72, 23.12, 0.72, 25.7, 0.005, shaded(DRESSED, 0.6))
  carved(m, f, jamb, [[-0.24, 0.01], [-0.22, 0.06], [-0.15, 0.07], [-0.14, 0.14], [-0.07, 0.15], [-0.06, 0.23], [0, 0.24]], PLAIN, 0.62) // prettier-ignore
  carved(m, f, archLine(0.9, 24.3, 24.72, 26.0, 8), [[0.3, 0], [0.45, 0.01], [0.47, 0.07], [0.36, 0.14], [0.2, 0.14]], DARKSTONE, 0.8) // prettier-ignore
  lathe(m, [0, G - 0.2, 22.86], [[0.05, 0], [0.17, 0.1], [0.27, 0.36], [0.31, 0.38], [0.31, 0.45], [0.36, 0.5], [0.36, 0.57]], 8, WEATHERED) // prettier-ignore
  lathe(m, [0, G - 0.2, 23.43], [[0.36, 0], [0.33, 0.05], [0, 0.1]], 8, WEATHERED) // prettier-ignore
}

/** The part of an opening below (or above) height z, as a dent in the edge of a wall that ends there. */
function notch(ring: readonly V2[], z: number, above: boolean): V2[] {
  const n = ring.length,
    out: V2[] = [],
    inside = (q: V2) => (above ? q[1] > z : q[1] < z),
    cross = (a: V2, b: V2): V2 => [a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]), z]
  let start = 0
  for (let i = 0; i < n; i++) if (!inside(ring[i]) && inside(ring[(i + 1) % n])) start = i
  for (let k = 0; k <= n; k++) {
    const a = ring[(start + k) % n],
      b = ring[(start + k + 1) % n]
    if (inside(a)) out.push(a)
    if (inside(a) !== inside(b)) {
      out.push(cross(a, b))
      if (inside(a)) break
    }
  }
  return out.reverse()
}

/** Ground floor: five columns, four arches to the street, one to each side, steps to the doors. People walk through here. */
function arcade(out: Part, fine: boolean) {
  const m = out.m,
    f = wallAt(0),
    inner = new Face([0, 0.9, 0], [0, 1, 0]),
    c = 0.1,
    chain = (a: number, tip: number, s = 1) => ARCHES.flatMap(x => shift(archLine(a, SPRING, SPRING, tip, 8), x * s, 0))
  if (!fine) {
    m.face([f.at(-W, SPRING), ...chain(A, TIP).map(q => f.at(q[0], q[1])).filter((_, i) => i % 2 === 0), f.at(W, SPRING), f.at(W, FRIEZE), f.at(-W, FRIEZE)], DRESSED) // prettier-ignore
    for (const x of PIERS) box(m, [x, 0.45, -0.8], 0.95, 0.85, 3, 0, PLAIN)
    m.face([f.at(-W, -0.5, -DEEP), f.at(W, -0.5, -DEEP), f.at(W, FRIEZE, -DEEP), f.at(-W, FRIEZE, -DEEP)], CREAM)
    for (const s of both) {
      const g = new Face([s * W, 0, 0], [s, 0, 0])
      g.panel(m, s > 0 ? 0 : -DEEP, TIP - 0.4, s > 0 ? DEEP : 0, FRIEZE, 0, DRESSED)
      box(m, [s * (W - 0.4), DEEP - 0.2, -0.8], 0.8, 0.5, 5.6, 0, DRESSED)
    }
    return
  }
  // street side with the stones of the arches, soffits, and the wall seen from inside
  const ring: V2[] = [[-W, SPRING], ...chain(A + c, TIP + c * 1.18), [W, SPRING], [W, FRIEZE], [-W, FRIEZE]]
  m.face(
    ring.map(q => f.at(q[0], q[1])),
    DRESSED,
  )
  const ring2: V2[] = [[-W + 0.85, SPRING], ...chain(A, TIP, 1), [W - 0.85, SPRING], [W - 0.85, FRIEZE], [-W + 0.85, FRIEZE]]
  m.face(ring2.map(q => inner.at(-q[0], q[1])).reverse(), CREAM)
  const profile: V2[] = [
    [-0.9, 0],
    [-c, 0],
    [0, c],
  ]
  for (const x of ARCHES) {
    carved(m, f, shift(archLine(A, SPRING, SPRING, TIP, 8), x, 0), profile, PLAIN, 0.4)
    voussoirs(out, new Face([x, 0, 0], [0, -1, 0]), A + c, 0, SPRING, TIP + c * 1.18, 0.46, `arch${x}`)
  }
  for (const s of both) {
    // two old corbels in the wall over the outer arches
    f.block(m, s * 5.7 - 0.46, 5.5, s * 5.7 + 0.46, 5.72, 0, 0.2, SOOT)
    f.block(m, s * 5.7 - 0.42, 5.4, s * 5.7 + 0.42, 5.5, 0, 0.09, shaded(SOOT, 0.7))
  }
  for (const x of PIERS) {
    out.put(roundColumn(0.43, SPRING, 1.08, true, COLUMN), [x, 0.46, Math.abs(x) > 7 ? -0.02 : 0])
    const w = Math.abs(x) > 7 ? 0.56 : 0.47,
      cx = Math.abs(x) > 7 ? Math.sign(x) * (W - w) : x
    m.face(
      [
        [cx - w, 0, SPRING],
        [cx - w, 0.9, SPRING],
        [cx + w, 0.9, SPRING],
        [cx + w, 0, SPRING],
      ],
      PLAIN,
    )
    prism(out.hit, rect(x - 0.48, 0, x + 0.48, 0.94), -0.8, 2.3)
  }
  for (const s of both) {
    // side arch
    const g = new Face([s * W, 0, 0], [s, 0, 0]),
      gi = new Face([s * (W - 0.85), 0, 0], [-s, 0, 0]),
      to = (r: readonly V2[]) => (s > 0 ? [...r] : flip(r)),
      y0 = 2.45,
      a = 1.42,
      open = (k: number, t: number) => shift(archLine(k, SPRING, SPRING, t, 8), y0, 0),
      outer: V2[] = [
        [0, SPRING],
        ...open(a + c, TIP + c * 1.18),
        [3.97, SPRING],
        [3.87, SPRING],
        [3.87, -0.8],
        [4.6, -0.8],
        [4.6, FRIEZE],
        [0, FRIEZE],
      ],
      back: V2[] = [[0.9, SPRING], ...open(a, TIP), [3.87, SPRING], [3.87, -0.5], [DEEP, -0.5], [DEEP, FRIEZE], [0.9, FRIEZE]]
    m.face(
      to(outer).map(q => g.at(q[0], q[1])),
      DRESSED,
    )
    m.face(
      to(back)
        .reverse()
        .map(q => gi.at(-q[0], q[1])),
      CREAM,
    )
    const line = open(a, TIP),
      path = s > 0 ? line : line.map(q => [-q[0], q[1]] as V2).reverse()
    carved(m, g, path, [[-0.85, 0], [-c, 0], [0, c]], PLAIN, 0.4) // prettier-ignore
    const vf = new Face([s * W, y0, 0], [s, 0, 0])
    voussoirs(out, vf, a + c, 0, SPRING, TIP + c * 1.18, 0.46, `side${s}`)
    // half pier at the house wall, with a console for the arch
    const pier: V3[] = [
      [s * W, 3.87, -0.8],
      [s * (W - 0.85), 3.87, -0.8],
      [s * (W - 0.85), 3.87, SPRING],
      [s * W, 3.87, SPRING],
    ]
    m.face(s > 0 ? pier.reverse() : pier, PLAIN)
    box(m, [s * (W - 0.42), 3.9, SPRING - 0.18], 0.98, 0.3, 0.18, 0, PLAIN, true)
    for (const k of [-0.3, 0, 0.3]) lump(m, [s * (W - 0.42) + k, 3.8, SPRING - 0.26], 0.12, PLAIN, 1, k * 10 + 7, 6)
    prism(out.hit, rect(Math.min(s * W, s * (W - 0.85)), 3.85, Math.max(s * W, s * (W - 0.85)), 4.4), -0.8, 4)
  }
  // house wall inside the arcade: two doors and two windows with grilles
  const b = wallAt(DEEP),
    holes: V2[][] = [],
    FLOOR = 0.95,
    Z = 5
  for (const s of both) {
    const door = shift(ogive(0.86, FLOOR, 2.6, 3.95, 7), s * 2.05, 0),
      win = shift(ogive(0.76, 1.15, 2.65, 3.9, 7), s * 5.25, 0)
    holes.push(door, win)
    for (const [u, a, v0, sp, t] of [
      [s * 2.05, 0.86, FLOOR, 2.6, 3.95],
      [s * 5.25, 0.76, 1.15, 2.65, 3.9],
    ])
      carved(
        m,
        b,
        shift(archLine(a, v0, sp, t, 7), u, 0),
        [
          [-0.5, -0.18],
          [-0.3, -0.18],
          [-0.28, -0.1],
          [-0.18, -0.08],
          [-0.14, 0],
          [0, 0.02],
          [0.03, 0.05],
          [0.03, 0.14],
          [0, 0.16],
        ],
        shaded(PLAIN, 0.78),
      )
    const leaf = shift(ogive(0.68, FLOOR, 2.6, 3.72, 7), s * 2.05, 0)
    m.face(
      leaf.map(q => b.at(q[0], q[1], -0.34)),
      OAK,
    )
    for (const x of [-0.02, 0.02, -0.66, 0.62])
      b.block(m, s * 2.05 + x, FLOOR, s * 2.05 + x + 0.035, x < -0.5 || x > 0.5 ? 2.7 : 3.6, -0.34, -0.3, shaded(OAK, 0.7))
    for (const z of [1.45, 2.4]) b.block(m, s * 2.05 - 0.64, z, s * 2.05 + 0.64, z + 0.06, -0.34, -0.31, IRONWORK)
    out.panes.add(new Face([s * 5.25 - 0.62, DEEP, 1.15], [0, -1, 0]), 0, 0, 1.24, 2.6, -0.34, { ...LEADED, bars: [8, 14], fw: 0.012 }, 0.4)
    for (let i = 0; i < 7; i++) {
      const x = s * 5.25 - 0.51 + i * 0.17
      tube(m, [b.at(x, 1.15, -0.2), b.at(x, 3.7 - Math.abs(i - 3) ** 2 * 0.09, -0.2)], 0.011, 4, IRONWORK)
    }
    for (const z of [1.7, 2.3, 2.9]) tube(m, [b.at(s * 5.25 - 0.6, z, -0.2), b.at(s * 5.25 + 0.6, z, -0.2)], 0.011, 4, IRONWORK)
    b.block(m, s * 5.25 - 0.85, 1.02, s * 5.25 + 0.85, 1.16, -0.4, 0.1, PLAIN)
    box(m, [s * 6.0, DEEP - 0.1, -0.5], 3.9, 0.2, 1.25, 0, shaded(DRESSED, 0.75)) // plinth
  }
  // bare stone up to the shoulders of the arches, plaster above
  const cut = 3.1,
    X = W - 0.85,
    order = [...holes].sort((p, q) => q[0][0] - p[0][0]),
    low: V2[] = [[-X, -0.5], [X, -0.5], [X, cut]], // prettier-ignore
    high: V2[] = [[X, Z], [-X, Z], [-X, cut]] // prettier-ignore
  for (const h of order) low.push(...notch(h, cut, false))
  for (const h of [...order].reverse()) high.push(...notch(h, cut, true))
  low.push([-X, cut])
  high.push([X, cut])
  m.face(
    low.map(q => b.at(q[0], q[1])),
    shaded(DRESSED, 0.64),
  )
  m.face(
    high.map(q => b.at(q[0], q[1])),
    CREAM,
  )
  lightproof(m, b, rect(-W + 0.2, -1, W - 0.2, FRIEZE), -0.7)
  lightproof(m, f, rect(-W + 0.3, 5.3, W - 0.3, CORNICE), -0.6)
  m.face([[-W + 0.3, DEEP, Z + 0.5], [W - 0.3, DEEP, Z + 0.5], [W - 0.3, 0.3, Z + 0.5], [-W + 0.3, 0.3, Z + 0.5]], INK) // prettier-ignore
  // ceiling with joists
  m.face(
    [
      [-W + 0.85, DEEP, Z],
      [W - 0.85, DEEP, Z],
      [W - 0.85, 0.9, Z],
      [-W + 0.85, 0.9, Z],
    ],
    CREAM,
  )
  for (let x = -6.8; x < 6.9; x += 0.8)
    box(m, [x, (DEEP + 0.9) / 2, Z - 0.17], 0.16, DEEP - 0.9, 0.17, 0, { mat: 'wood', tint: '#75654e' }, true)
  // six steps up to the doors
  const n = 6,
    run = 0.27,
    top = 0.36
  for (let i = 0; i < n; i++) {
    const y = DEEP - top - (n - 1 - i) * run,
      z = (FLOOR * (i + 1)) / n
    box(m, [0, (y + DEEP) / 2, -0.4], 7.1, DEEP - y, z + 0.4, 0, { mat: 'stone', tint: '#94866f', k: 1 - (i % 2) * 0.04 })
    box(out.hit, [0, (y + DEEP) / 2, -0.4], 7.1, DEEP - y, z + 0.4)
  }
  for (const x of [-1.1, 1.1])
    tube(
      m,
      [
        [x, DEEP - 0.1, FLOOR + 0.9],
        [x, DEEP - top, FLOOR + 0.9],
        [x, DEEP - top - 5 * run, 0.16 + 0.9],
        [x, DEEP - top - 5 * run, 0.05],
      ],
      0.022,
      6,
      IRONWORK,
    )
}

/** Hall floor over the arcade. */
function hall(out: Part, fine: boolean) {
  const m = out.m,
    f = wallAt(0),
    g = wallAt(0.12),
    path: V2[] = [[-W, 2.15], [-W, 0], [W, 0], [W, 2.15]], // prettier-ignore
    lead: V2[] = [[-W, 0.95], [-W, 0], [W, 0], [W, 0.95]] // prettier-ignore
  sweep(
    m,
    path,
    fine
      ? [
          [0.08, 0.27],
          [0.15, 0.28],
          [0.24, 0.31],
        ]
      : [
          [0, 0],
          [0.24, 0.3],
        ],
    FRIEZE,
    SOOT,
  )
  if (fine) {
    sweep(m, path, [[0, -0.05], [0.07, -0.02], [0.08, 0.03]], FRIEZE, PLAIN) // prettier-ignore
    sweep(m, path, [[0.08, 0.03], [0.08, 0.27]], FRIEZE, shaded(SOOT, 0.72)) // prettier-ignore
  }
  sweep(m, path, [[0.24, 0.3], [0.25, 0.36], [0, 0.46]], FRIEZE, LEAD) // prettier-ignore
  sweep(
    m,
    lead,
    fine
      ? [
          [0, -0.12],
          [0.05, -0.1],
          [0.05, -0.03],
          [0.11, 0.05],
          [0.19, 0.12],
          [0.21, 0.2],
        ]
      : [
          [0, -0.1],
          [0.21, 0.2],
        ],
    CORNICE,
    SOOT,
  )
  sweep(m, lead, [[0.21, 0.2], [0.21, 0.27], [-0.6, 0.42]], CORNICE, LEAD) // prettier-ignore
  if (!fine) {
    m.face([f.at(-W, FRIEZE), f.at(W, FRIEZE), f.at(W, CORNICE), f.at(-W, CORNICE)], DRESSED)
    for (const x of ARCHES)
      m.face(
        ogive(0.97, 7, 9.4, 11.35, 3).map(q => f.at(x * 0.997 + q[0], q[1], 0.12)),
        { mat: 'paint', tint: '#64656a' },
      )
    return
  }
  const tiles = [0, 1, 2, 3].map(i => leafTile(0.42, 0.24, i, WEATHERED)),
    n = Math.round((2 * W) / 0.42)
  for (let i = 0; i < n; i++) out.on(f, tiles[(i * 3 + (i >> 3)) % 4], -W + ((i + 0.5) * 2 * W) / n, FRIEZE + 0.03, 0.08)
  for (const s of both) {
    const side = new Face([s * W, 0, 0], [s, 0, 0])
    for (let i = 0; i < 5; i++) out.on(side, tiles[i % 4], s * (0.22 + i * 0.42), FRIEZE + 0.03, 0.08)
  }
  // field between the corner piers, set back a hand's breadth
  const a = hallWindow(0),
    b = hallWindow(1),
    X = 7.18,
    top = 11.98,
    field = rect(-X, FRIEZE + 0.3, X, top)
  m.face(
    field.map(q => g.at(q[0], q[1])),
    DRESSED,
    ARCHES.map(x => shift(ogive(1.28, 6.95, 9.3, 11.745, 10), x, 0).map(q => g.at(q[0], q[1]))),
  )
  ARCHES.forEach((x, i) => out.on(g, i < 2 ? a : b, x, 0))
  m.face(
    rect(-W, FRIEZE, W, CORNICE).map(q => f.at(q[0], q[1])),
    DRESSED,
    [field.map(q => f.at(q[0], q[1]))],
  )
  reveal(m, f, field, -0.12, 0, PLAIN)
  // sloping foot under the windows
  m.face([g.at(-X, FRIEZE + 0.42, 0.14), g.at(X, FRIEZE + 0.42, 0.14), g.at(X, 6.98, 0), g.at(-X, 6.98, 0)], PLAIN)
  for (const x of [-3.7, 0, 3.7]) {
    // two slim shafts with a blind head between the windows
    for (const s of both) {
      const u = x + s * 0.33
      tube(m, [g.at(u, 6.8, 0.03), g.at(u, top, 0.03)], 0.055, 7, PLAIN)
      tube(m, [g.at(u, 6.8, 0.04), g.at(u, 7.12, 0.04)], 0.09, 7, PLAIN)
    }
    plate(m, g, rect(x - 0.29, 11.2, x + 0.29, top - 0.01), [light(x, 0.2, 11.25, 11.45, 4)], 0, 0.06, PLAIN, { cut: 0.025 })
  }
}

export function rathausFront(out: Part, fine: boolean) {
  arcade(out, fine)
  hall(out, fine)
  gable(out, fine)
}
