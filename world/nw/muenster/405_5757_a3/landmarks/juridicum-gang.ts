// The covered walk through the ground floor of the north wing: 75 m from the east front to Krummer Timpen, open to the court in three broad
// bays. At both ends the front opens up to the eaves: a passage below, a staircase behind glass above, two and a half metres deep.
// Measured in a photo of the east portal; the western one repeats it.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random, tube } from '../../../../../kit/shapes.ts'
import {
  angle,
  BASE,
  BRICK,
  C3,
  C4,
  DARK,
  E2,
  far,
  flat,
  meet,
  P2,
  PALE,
  side,
  SOFFIT,
  STEEL,
  STONE,
  TOP,
  W1,
  W2,
  WHITE,
  ZINC,
} from './juridicum-teile.ts'

/** Along the court wall: u from the west corner of the court to the east, d to the south. */
const g = side(C4, C3),
  L = far(C4, C3)
/** Where the line of the court wall meets both street fronts. */
const EAST = g.uv([...meet(C4, C3, P2, E2), 0])[0],
  WEST = g.uv([...meet(C4, C3, W1, W2), 0])[0]
/** Inner faces of the walk, its ceiling, the stone lintel over both portals with the steel beam on it, and how deep they stand behind the front. */
export const NEAR = -0.59,
  FAR = -5.12,
  CEIL = 4.27
const LINTEL = 5.02,
  BEAM = 5.42,
  DEEP = 2.52,
  /** The pieces of wall towards the court are thinner than the walk's end walls and carry a beam that hangs a little below the ceiling. */ SKIN =
    -0.13,
  DROP = 0.14,
  MID = (NEAR + FAR) / 2
const /** The lamps burn all day: walls and ceiling of the walk are a shade warmer and lighter than the same stone outside. */
  PANEL: Paint = { mat: 'paint', tint: '#d9c59c' },
  WARM: Paint = { mat: 'dressed', tint: '#d8c49d' },
  BAR: Paint = { mat: 'plain', tint: '#2b3539' },
  JOINT: Paint = { mat: 'plain', tint: '#5d564b' },
  SHEET: Paint = { mat: 'paint', tint: '#a9a79e' },
  FLOOR: Paint = { mat: 'paving', tint: '#a39a89' }
/** Closed wall towards the court, from the west: up to the first bay, two pieces of three metres, and the end in the corner of the court. */
const CLOSED: readonly V2[] = [
  [WEST + 0.2, EAST - 56.1],
  [EAST - 44.4, EAST - 41.4],
  [EAST - 30.4, EAST - 27.4],
  [EAST - 15.8, EAST - 0.2],
]
/** Height of the floor by the distance from the east front: up from the pavement, level with the court, up again to Krummer Timpen. */
const GROUND: readonly V2[] = [
  [-0.4, -0.22],
  [2, -0.05],
  [6.2, 0.1],
  [8.5, 0.18],
  [52, 0.2],
  [64, 0.24],
  [71, 0.34],
  [EAST - WEST + 0.4, 0.53],
]

const neg = (v: V3): V3 => [-v[0], -v[1], -v[2]]

export type Portal = { f: Face; u0: number; u1: number }
/** Both portals as gaps in their fronts, left and right as seen from the street. */
export function portals(): { east: Portal; west: Portal } {
  const make = (a: V2, b: V2, end: number): Portal => {
    const f = side(a, b),
      u = [NEAR, FAR].map(d => f.uv(g.at(end, 0, d))[0]).sort((p, q) => p - q)
    return { f, u0: u[0], u1: u[1] }
  }
  return { east: make(P2, E2, EAST), west: make(W2, W1, WEST) }
}

const GLASS = (w: number, h: number) => ({
  w,
  h,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1] as [number, number],
  frame: '#4a5355',
  fw: 0.02,
  deep: 0.1,
  arch: 0,
  room: 'office' as const,
})
/** Panes of the staircase from left to right, and its rows from the beam to the top rail. */
const COLS: readonly V2[] = [
    [0.05, 0.63],
    [0.74, 1.88],
    [1.97, 2.57],
    [2.66, 3.8],
    [3.9, 4.46],
  ],
  ROWS: readonly V2[] = [
    [5.48, 6.3],
    [6.41, 7.81],
    [8.01, 8.62],
    [9.08, 9.91],
    [10.02, 11.76],
  ]

function portal(out: Part, { f, u0, u1 }: Portal, fine: boolean) {
  const m = out.m,
    w = u1 - u0,
    back = -DEEP
  // the brick cheeks stand on the stone base and run up to the eaves
  for (const [u, n] of [
    [u0, f.t],
    [u1, neg(f.t)],
  ] as [number, V3][]) {
    const q = (z0: number, z1: number) => [f.at(u, z0, 0), f.at(u, z0, back), f.at(u, z1, back), f.at(u, z1, 0)]
    flat(m, q(-1.2, BASE), n, STONE)
    // higher than the soffit, or a line of sun stays between the two
    flat(m, q(BASE, TOP + 0.3), n, BRICK)
  }
  flat(m, [f.at(u0, TOP, 0.02), f.at(u1, TOP, 0.02), f.at(u1, TOP, back), f.at(u0, TOP, back)], [0, 0, -1], SOFFIT)
  f.block(m, u0, CEIL + 0.04, u1, LINTEL, back - 0.3, back, PALE)
  f.block(m, u0, LINTEL, u1, BEAM, back - 0.3, back - 0.04, BAR)
  f.block(m, u0, 11.88, u1, TOP, back - 0.3, back - 0.08, DARK)
  if (!fine) {
    f.panel(m, u0, -1.2, u1, CEIL + 0.04, back, { mat: 'plain', tint: '#2c2823' })
    out.panes.add(f, u0, BEAM, u1, 11.88, back - 0.06, { ...GLASS(w, 6.4), sashes: 3, bars: [1, 5], fw: 0.07 }, 0.4)
    return
  }
  // out of sight above the soffit, for the same reason as the high cheeks
  flat(
    m,
    [f.at(u0 - 1, TOP + 0.5, -0.1), f.at(u1 + 1, TOP + 0.5, -0.1), f.at(u1 + 1, TOP + 0.5, back - 2), f.at(u0 - 1, TOP + 0.5, back - 2)],
    [0, 0, -1],
    DARK,
  )
  // a dark box behind the glass, or the sky would show round its edges
  f.panel(m, u0 - 0.05, CEIL + 0.1, u1 + 0.05, TOP + 0.3, back - 0.7, DARK)
  for (const [u, n] of [
    [u0, f.t],
    [u1, neg(f.t)],
  ] as [number, V3][])
    flat(
      m,
      [
        f.at(u, CEIL + 0.04, back + 0.02),
        f.at(u, CEIL + 0.04, back - 0.75),
        f.at(u, TOP + 0.05, back - 0.75),
        f.at(u, TOP + 0.05, back + 0.02),
      ],
      n,
      DARK,
    )
  flat(
    m,
    [
      f.at(u0, TOP + 0.01, back + 0.02),
      f.at(u1, TOP + 0.01, back + 0.02),
      f.at(u1, TOP + 0.01, back - 0.75),
      f.at(u0, TOP + 0.01, back - 0.75),
    ],
    [0, 0, -1],
    DARK,
  )
  for (const [i, [a, b]] of COLS.entries())
    for (const [j, [z0, z1]] of ROWS.entries())
      out.panes.add(f, u0 + a, z0, u0 + b, z1, back - 0.1, GLASS(b - a, z1 - z0), 0.3 + i * 0.11 + (j >> 1) * 0.17, (j >> 1) + 1)
  // posts and rails stand a little before the glass
  const bars = [0, ...COLS.slice(1).map(([a], i) => (a + COLS[i][1]) / 2), w]
  for (const [i, u] of bars.entries()) {
    const t = i && i < bars.length - 1 ? 0.05 : 0.06
    f.block(m, u0 + Math.max(0, u - t), BEAM, u0 + Math.min(w, u + t), 11.9, back - 0.12, back - 0.02, BAR)
  }
  for (const [z0, z1] of [
    [BEAM, 5.48],
    [6.3, 6.41],
    [7.81, 8.01],
    [8.62, 9.08],
    [9.91, 10.02],
    [11.76, 11.88],
  ])
    f.block(m, u0, z0, u1, z1, back - 0.12, back - 0.035, BAR)
  for (const t of [1.25, 3.27]) f.block(m, u0 + t - 0.006, CEIL + 0.04, u0 + t + 0.006, LINTEL, back, back + 0.003, JOINT)
  f.block(m, u0, CEIL + 0.18, u1, CEIL + 0.19, back, back + 0.003, JOINT)
  // lamps on the brick to either side
  for (const u of [u0 - 0.84, u1 + 0.85]) out.on(f, lamp(), u, 2.73)
}
let bulkhead: Part | undefined
/** White wall lamp on a thin arm, with a domed hood and rings round the glass. */
function lamp(): Part {
  if (bulkhead) return bulkhead
  const p = (bulkhead = new Part()),
    m = p.m,
    y = -0.4
  box(m, [0, -0.02, 0.17], 0.09, 0.04, 0.17, 0, ZINC)
  tube(
    m,
    [
      [0, -0.02, 0.25],
      [0, y, 0.25],
    ],
    0.018,
    7,
    ZINC,
  )
  const turn = (r: V2[], paint: Paint) => lathe(m, [0, y, 0], r, 14, paint)
  turn(
    [
      [0, 0],
      [0.105, 0.005],
      [0.105, 0.03],
      [0.07, 0.04],
      [0.07, 0.08],
    ],
    WHITE,
  )
  turn(
    [
      [0.066, 0.08],
      [0.066, 0.22],
    ],
    { mat: 'glow', tint: '#d8d3c4', k: 0.6 },
  )
  for (const z of [0.115, 0.165])
    turn(
      [
        [0.068, z],
        [0.105, z - 0.006],
        [0.105, z + 0.004],
        [0.068, z + 0.01],
      ],
      WHITE,
    )
  turn(
    [
      [0.1, 0.215],
      [0.092, 0.25],
      [0.066, 0.29],
      [0.03, 0.315],
      [0, 0.32],
    ],
    WHITE,
  )
  return p
}
/** Lamp under the ceiling of the walk: bright glass in a dark cage. */
function lantern(): Part {
  const p = new Part(),
    m = p.m,
    turn = (r: V2[], paint: Paint) => lathe(m, [0, 0, 0], r, 12, paint)
  turn(
    [
      [0.1, -0.06],
      [0.105, 0],
    ],
    DARK,
  )
  turn(
    [
      [0, -0.3],
      [0.06, -0.3],
      [0.078, -0.27],
      [0.078, -0.06],
    ],
    { mat: 'glow', tint: '#f2dcae', k: 0.9 },
  )
  for (const z of [-0.33, -0.235, -0.14])
    turn(
      [
        [0.092, z],
        [0.106, z],
        [0.106, z + 0.018],
        [0.092, z + 0.018],
      ],
      DARK,
    )
  for (let i = 0; i < 4; i++) {
    const [x, y] = [Math.cos(i * 1.5708) * 0.099, Math.sin(i * 1.5708) * 0.099]
    box(m, [x, y, -0.33], 0.014, 0.014, 0.33, 0, DARK)
  }
  return p
}
/** Blue disc of a footpath, with a grown-up and a child. */
function footpath(): Part {
  const p = new Part(),
    f = new Face([0, 0, 0], [0, -1, 0]),
    disc = (u: number, v: number, r: number, d: number, paint: Paint, n = 28) =>
      p.m.face(
        Array.from({ length: n }, (_, i) => f.at(u + r * Math.cos((i * 6.28319) / n), v + r * Math.sin((i * 6.28319) / n), d)),
        paint,
      ),
    shape = (q: V2[]) =>
      p.m.face(
        q.map(([u, v]) => f.at(u, v, 0.034)),
        WHITE,
      )
  disc(0, 0, 0.212, 0.03, WHITE)
  disc(0, 0, 0.198, 0.032, { mat: 'paint', tint: '#1f55a0' })
  const person = (u: number, v: number, k: number) => {
    disc(u, v + 0.215 * k, 0.03 * k, 0.034, WHITE, 12)
    shape([
      [u - 0.022 * k, v + 0.18 * k],
      [u - 0.055 * k, v + 0.03 * k],
      [u + 0.055 * k, v + 0.03 * k],
      [u + 0.022 * k, v + 0.18 * k],
    ])
    for (const s of [-1, 1])
      shape([
        [u + s * 0.026 * k - 0.009 * k, v + 0.03 * k],
        [u + s * 0.032 * k - 0.009 * k, v - 0.07 * k],
        [u + s * 0.032 * k + 0.009 * k, v - 0.07 * k],
        [u + s * 0.026 * k + 0.009 * k, v + 0.03 * k],
      ])
  }
  person(-0.035, -0.02, 0.78)
  person(0.07, -0.07, 0.5)
  return p
}
/** Wheeled litter bin. */
function bin(lid: string): Part {
  const p = new Part(),
    dark: Paint = { mat: 'plain', tint: '#2e3331' }
  box(p.m, [0, 0, 0.03], 0.44, 0.44, 0.93, 0, dark)
  box(p.m, [0, 0, 0.96], 0.5, 0.54, 0.07, 0, { mat: 'plain', tint: lid }, true)
  box(p.m, [0, 0.24, 0.9], 0.42, 0.05, 0.05, 0, dark, true)
  box(p.hit, [0, 0, 0], 0.5, 0.5, 1.05)
  return p
}

export function walk(out: Part, fine: boolean) {
  const m = out.m,
    { east, west } = portals()
  portal(out, east, fine)
  portal(out, west, fine)
  // from afar the walk is a dark band behind its bays
  if (!fine) {
    g.panel(m, 0, -1.2, L, CEIL, FAR, STONE)
    for (const [a, b] of CLOSED.slice(1, 3)) g.panel(m, a, -1.2, b, CEIL, SKIN, STONE)
    return
  }
  const a = WEST + DEEP,
    b = EAST - DEEP,
    down: V3 = [0, 0, -1],
    south = g.n,
    north = neg(g.n),
    strip = (d: number, u0: number, u1: number, z0: number, z1: number) => [
      g.at(u0, z0, d),
      g.at(u1, z0, d),
      g.at(u1, z1, d),
      g.at(u0, z1, d),
    ],
    level = (u0: number, u1: number, d0: number, d1: number, z: number) => [
      g.at(u0, z, d0),
      g.at(u1, z, d0),
      g.at(u1, z, d1),
      g.at(u0, z, d1),
    ]
  // the garden side is closed all the way; towards the court stand two pieces of wall and the ends
  flat(m, strip(FAR, a - 0.05, b + 0.05, -1.2, CEIL + 0.05), south, WARM)
  // the sun passes through a wall it shines on; this one behind it holds it back from the house and the yard beyond
  flat(m, strip(FAR - 0.5, a - 0.6, b + 0.6, -1.2, CEIL + 0.6), north, STONE)
  for (const [i, [u0, u1]] of CLOSED.entries()) {
    const [p, q] = [i ? u0 : a - 0.05, i < 3 ? u1 : b + 0.05]
    flat(m, strip(NEAR, p, q, -1.2, CEIL + 0.05), north, WARM)
    // only faces turned away from the sun cast a shadow, and it starts a little behind them: a second one inside the wall keeps its foot dark
    flat(m, strip((NEAR + SKIN) / 2, u0 + 0.1, u1 - 0.1, -1.2, CEIL), north, STONE)
    // the sun shines almost along these walls, so the way in from the east is closed as well
    const lock = [
      g.at(u1 - 0.02, -1.2, NEAR + 0.03 * Math.sign(SKIN - NEAR)),
      g.at(u1 - 0.1, -1.2, (NEAR + SKIN) / 2),
      g.at(u1 - 0.1, CEIL, (NEAR + SKIN) / 2),
      g.at(u1 - 0.02, CEIL, NEAR + 0.03 * Math.sign(SKIN - NEAR)),
    ]
    m.face(lock, STONE)
    m.face([...lock].reverse(), STONE)
    if (i === 0) flat(m, strip(0.4, a, -0.4, -1.2, CEIL), north, STONE)
    if (i === 3) flat(m, strip(0.4, L + 0.4, b, -1.2, CEIL), north, STONE)
    // cheeks towards the bays, and the face to the court
    if (i) flat(m, [g.at(u0, -1.2, NEAR), g.at(u0, -1.2, SKIN), g.at(u0, CEIL, SKIN), g.at(u0, CEIL, NEAR)], neg(g.t), STONE)
    if (i < 3) flat(m, [g.at(u1, -1.2, NEAR), g.at(u1, -1.2, SKIN), g.at(u1, CEIL, SKIN), g.at(u1, CEIL, NEAR)], g.t, STONE)
    const [r, s] = [Math.max(0, u0), Math.min(L, u1)]
    if (s - r > 0.1) flat(m, strip(SKIN, r, s, -1.2, CEIL), south, STONE)
    box(out.hit, g.at((u0 + u1) / 2, -1.2, (NEAR + SKIN) / 2), u1 - u0, SKIN - NEAR, 1.2 + CEIL, angle(g))
  }
  // beam over the bays, flush with the walls
  flat(m, strip(NEAR, CLOSED[0][1], CLOSED[3][0], CEIL - DROP, CEIL + 0.05), north, PALE)
  flat(m, level(CLOSED[0][1], CLOSED[3][0], NEAR, SKIN, CEIL - DROP), down, PALE)
  // a second ceiling out of sight: shadows of a face that touches the lit wall leave a bright line in the corner
  flat(m, level(a + 0.35, b - 0.35, -0.05, FAR - 3, CEIL + 0.6), down, PANEL)
  for (const [p, q] of [
    [a + 0.35, -0.4],
    [L + 0.4, b - 0.35],
  ])
    flat(m, level(p, q, 0.4, -0.05, CEIL + 0.6), down, PANEL)
  // ceiling of long pale boards, a cross joint every nineteen metres, two dark hatches
  flat(m, level(a, b, NEAR, FAR, CEIL), down, PANEL)
  const line = (u0: number, u1: number, d0: number, d1: number, p = JOINT) => flat(m, level(u0, u1, d0, d1, CEIL - 0.004), down, p)
  for (let i = -3; i <= 3; i++) line(a, b, MID + i * 0.6335 + 0.007, MID + i * 0.6335 - 0.007)
  for (const q of [12.2, 31, 49.8, 68.6]) line(EAST - q - 0.007, EAST - q + 0.007, NEAR, FAR)
  for (const [q, e] of [
    [6, 0.28],
    [10.4, -0.36],
  ])
    line(EAST - q - 1.05, EAST - q, MID + e + 0.21, MID + e - 0.21, { mat: 'plain', tint: '#1d1b18' })
  // two staggered files of lamps
  const light = lantern()
  for (let i = 0; i < 8; i++) {
    out.put(light, g.at(EAST - 8.5 - i * 8.9, CEIL, MID + 0.28))
    out.put(light, g.at(EAST - 4.1 - i * 8.85, CEIL, MID - 0.35))
  }
  floor(out)
  things(out, east)
}
/** The floor lies at the height of the court; the survey's ground dips under the house. People walk on it. */
function floor(out: Part) {
  const p = new Part(),
    lay = (q: V3[]) => {
      flat(p.m, q, [0, 0, 1], FLOOR)
      flat(p.hit, q, [0, 0, 1], FLOOR)
    }
  for (let i = 0; i + 1 < GROUND.length; i++) {
    const [[q0, z0], [q1, z1]] = [GROUND[i], GROUND[i + 1]]
    lay([
      [EAST - q1, -SKIN, z1],
      [EAST - q0, -SKIN, z0],
      [EAST - q0, -FAR, z0],
      [EAST - q1, -FAR, z1],
    ])
  }
  // towards the court a sloping kerb takes up the last hand's breadth
  for (const [i, [, u0]] of CLOSED.slice(0, 3).entries()) {
    const u1 = CLOSED[i + 1][0]
    lay([
      [u0, -0.85, -0.12],
      [u1, -0.85, -0.12],
      [u1, -SKIN, 0.2],
      [u0, -SKIN, 0.2],
    ])
  }
  // in the axes of the walk, so that the slabs lie along it
  out.put(p, [g.o[0], g.o[1], 0], angle(g))
}
/** Notice boards with paper on them, bins, a side door, the gate leaves folded back, a rain pipe, the footpath sign. */
function things(out: Part, east: Portal) {
  const m = out.m,
    // seen from inside the walk: the garden wall (u runs west to east) and the court wall (east to west)
    wall = new Face(g.at(EAST, 0, FAR), g.n),
    near = new Face(g.at(EAST, 0, NEAR), neg(g.n)),
    r = random(57),
    SLIPS = ['#e9e6dc', '#e4e0d2', '#dfe3e2', '#d9c98f', '#b9c9b0', '#c7a79a', '#a9bccb']
  for (const q of [8.6, 11.9, 15.2, 19.6, 22.9, 26.2]) {
    const [u0, u1] = [-q - 2.6, -q]
    wall.block(m, u0, 1.2, u1, 2.52, 0, 0.055, ZINC)
    wall.panel(m, u0 + 0.05, 1.25, u1 - 0.05, 2.47, 0.057, { mat: 'plain', tint: '#9a8a6d' })
    for (let u = u0 + 0.14; u < u1 - 0.4; u += 0.3 + r() * 0.16)
      for (const v of [1.32, 1.88]) {
        if (r() < 0.24) continue
        const [w, h, s] = r() < 0.3 ? [0.3, 0.42, 0] : [0.21, 0.297, 0.12]
        wall.panel(m, u, v + s * r(), u + w, v + s * r() + h, 0.06, { mat: 'plain', tint: SLIPS[Math.floor(r() * SLIPS.length)] })
      }
  }
  const turn = angle(wall)
  for (const [q, lid] of [
    [5.4, '#2e3331'],
    [6.0, '#2e3331'],
    [6.6, '#35503f'],
    [33.2, '#2e3331'],
    [36.8, '#2e3331'],
  ] as [number, string][])
    out.put(bin(lid), wall.at(-q, floorAt(q), 0.3), turn)
  out.put(bin('#b39a3a'), near.at(40.6, 0.2, 0.26), angle(near))
  // side door in the court wall, and the pipe beside the first bay
  near.block(m, 9.86, 0.14, 11.04, 2.42, 0, 0.03, STEEL)
  near.panel(m, 9.94, 0.14, 10.96, 2.36, 0.033, { mat: 'paint', tint: '#3b3631' })
  tube(m, [near.at(30.5, 0.1, 0.08), near.at(30.5, CEIL - DROP, 0.08)], 0.05, 8, ZINC)
  // both gates stand open: a leaf of pale sheet metal along either wall
  for (const [end, s] of [
    [0, 1],
    [EAST - WEST, -1],
  ])
    for (const [f, k] of [
      [wall, -1],
      [near, 1],
    ] as [Face, number][]) {
      const at = (q: number) => k * (end + s * q),
        z = end ? 0.42 : 0.03,
        span = (p: number, q: number): V2 => [Math.min(at(p), at(q)), Math.max(at(p), at(q))]
      const [p0, p1] = span(2.62, 2.74),
        [l0, l1] = span(2.76, 5.1)
      f.block(m, p0, z - 0.4, p1, z + 2.1, 0.02, 0.14, SHEET)
      f.block(m, l0, z, l1, z + 1.98, 0.05, 0.09, SHEET)
      for (const v of [0, 0.36, 1.2, 1.94]) f.block(m, l0, z + v, l1, z + v + 0.05, 0.09, 0.115, SHEET)
      for (const u of [l0, l1 - 0.05]) f.block(m, u, z, u + 0.05, z + 1.98, 0.09, 0.115, SHEET)
    }
  out.on(east.f, footpath(), east.u1 + 0.33, 2.37)
}
const floorAt = (q: number) => {
  const i = Math.max(
      1,
      GROUND.findIndex(([p]) => p >= q),
    ),
    [[a, y], [b, z]] = [GROUND[i - 1], GROUND[i]]
  return y + ((z - y) * (q - a)) / (b - a)
}
/** The wing behind the walk and above it, for whoever bumps into it. */
export function solid(hit: Mesh) {
  const w = 15.53 + FAR
  box(hit, g.at((WEST + EAST) / 2, -1.2, FAR - w / 2), EAST - WEST, w, 1.2 + CEIL, angle(g))
}
