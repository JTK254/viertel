// Aegidiistraße 27: 42 m of brick front with two pairs of gables towards the street, roof terraces between them and one long slate slope
// behind. The survey gives it other roofs, up to 2.7 m off.
//
// Outline: survey. Roofs: surface model, read every metre along the front, and aerial picture of 27 February 2026, which shows ridges, valleys,
// the white parapets of the terraces and the glazed stairs; good to 0.3 m. ASSUMED: every front, for want of a free photo; brick and slate
// are those of its neighbours.
import { type Opening, wall } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, prism, tube } from '../../../../../kit/shapes.ts'
import { ccw, evenly, facing, pane, portal, set, slope } from './teile.ts'

const AT = [43.5, 76.3] as const,
  Z = 56.8,
  LOW = -0.8,
  L = 42.16,
  BRICK: Paint = { mat: 'brick', tint: '#5f423c' },
  SAND: Paint = { mat: 'stone', tint: '#b3a78c' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#54575c' },
  WHITE: Paint = { mat: 'plaster', tint: '#dcdad3' },
  PAVE: Paint = { mat: 'paving', tint: '#a39a8a' },
  ZINC: Paint = { mat: 'metal', tint: '#7d8386' },
  GLASS: Paint = { mat: 'metal', tint: '#55636c' }
/** u metres along the front from no. 28, d metres into the plot. */
const P = (u: number, d: number): V2 => [0.6428 * u + 0.7661 * d, 0.7661 * u - 0.6428 * d],
  at = (u: number, d: number, z: number): V3 => [...P(u, d), z],
  OUT: V3 = [-0.7661, 0.6428, 0],
  IN: V3 = [0.7661, -0.6428, 0],
  RIGHT: V3 = [0.6428, 0.7661, 0],
  LEFT: V3 = [-0.6428, -0.7661, 0],
  UP: V3 = [0, 0, 1]
const FLAT = 12.7,
  EAVE = 10.8,
  /** Gables: left foot, first ridge, valley, second ridge, right foot; heights; how far they reach back. */
  PAIRS = [
    { u: [6.1, 11.3, 14.35, 17.4, 22.2], z: [12.6, 17.8, 14.75, 17.7, 12.9], back: 9.6 },
    { u: [28.6, 32.35, 35, 37.6, L], z: [12.9, 16.65, 14, 16.6, 12.1], back: 8 },
  ],
  /** Edge of the rear wing. */ REAR: V2[] = [
    [0, 12.9],
    [6, 14.4],
    [17.6, 14],
    [28.3, 12.9],
    [34, 12.4],
    [37.4, 10.4],
    [L, 9.2],
  ]

export default landmark({
  title: 'Aegidiistraße 27',
  sources: ['Geobasis NRW: LoD2 (outline), DOM (heights) and DOP of 27 February 2026, dl-de/zero-2-0'],
  at: [AT[0], AT[1]],
  bearing: 180,
  z: Z,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      look = { frame: '#eceae4', deep: 0.13, trim: BRICK },
      one = pane(fine, 1.15, 1.55, look),
      slim = pane(fine, 0.95, 1.4, look),
      shop = pane(fine, 2.5, 2.35, { frame: '#44474a', sashes: 2, deep: 0.2, room: 'office', trim: BRICK }),
      // seen from the street the front runs from right to left
      U = (u: number) => L - u,
      // the bay of the survey stands before the first 4.8 m
      axes = evenly(L - 4.9, 2.95, 1.6).map(u => u + 4.9),
      doors = [axes[2], axes[9]],
      list: Opening[] = [
        ...axes.flatMap(u => [4.35, 7.35].map(v => one(U(u), v))),
        ...axes.filter(u => !doors.includes(u)).map(u => shop(U(u), 0.55)),
        ...doors.map(u => set(portal(1.5, 2.6, 0.5, SAND, { mat: 'wood', tint: '#4a3a2c' }), 1.5, 2.6, U(u), 0.05)),
        ...PAIRS.flatMap(g => [g.u[1], g.u[3]].flatMap(u => [slim(U(u) - 0.75, 10.6), slim(U(u) + 0.75, 10.6), slim(U(u), 13.1)])),
      ],
      f = new Face([...P(L, 0), 0], OUT),
      top: V2[] = [[0, EAVE]]
    for (const g of PAIRS) {
      top.push([g.u[0] - (g.z[0] - EAVE), EAVE], ...g.u.map((u, i): V2 => [u, g.z[i]]))
      // after the first pair the wall drops to the eaves below the terrace
      if (g === PAIRS[0]) top.push([g.u[4], EAVE])
    }
    m.face([f.at(0, LOW), f.at(L, LOW), ...top.map(([u, z]) => f.at(U(u), z))], BRICK, fine ? list.map(o => o.ring(f, o.u, o.v)) : [])
    for (const o of list) out.on(f, o.part, o.u, o.v)

    // gables: slopes running back, coping on the front, plain end behind
    for (const g of PAIRS) {
      for (let i = 0; i < 4; i++) {
        const [u0, u1, z0, z1] = [g.u[i], g.u[i + 1], g.z[i], g.z[i + 1]]
        facing(m, [at(u0, 0.12, z0 - 0.05), at(u1, 0.12, z1 - 0.05), at(u1, g.back, z1 - 0.05), at(u0, g.back, z0 - 0.05)], UP, SLATE)
        facing(m, [at(u0, -0.06, z0 + 0.1), at(u1, -0.06, z1 + 0.1), at(u1, 0.3, z1 + 0.1), at(u0, 0.3, z0 + 0.1)], UP, SAND)
        facing(m, [at(u0, -0.06, z0 - 0.14), at(u1, -0.06, z1 - 0.14), at(u1, -0.06, z1 + 0.1), at(u0, -0.06, z0 + 0.1)], OUT, SAND)
        facing(m, [at(u0, -0.06, z0 - 0.14), at(u1, -0.06, z1 - 0.14), at(u1, 0, z1 - 0.14), at(u0, 0, z0 - 0.14)], [0, 0, -1], SAND)
        facing(m, [at(u0, 0.3, z0 - 0.06), at(u1, 0.3, z1 - 0.06), at(u1, 0.3, z1 + 0.1), at(u0, 0.3, z0 + 0.1)], IN, SAND)
      }
      facing(m, [at(g.u[0], g.back, 11), at(g.u[4], g.back, 11), ...[4, 3, 2, 1, 0].map(i => at(g.u[i], g.back, g.z[i] - 0.05))], IN, SLATE)
      for (const [i, n] of [
        [0, LEFT],
        [4, RIGHT],
      ] as const)
        facing(
          m,
          [at(g.u[i], 0, 10.5), at(g.u[i], g.back, 10.5), at(g.u[i], g.back, g.z[i] - 0.05), at(g.u[i], 0, g.z[i] - 0.05)],
          n,
          BRICK,
        )
    }

    // left end: an ordinary roof with its ridge 5 m behind the front
    facing(m, [at(0, -0.3, EAVE - 0.28), at(8, -0.3, EAVE - 0.28), at(11.3, 5, 15.5), at(0, 5, 15.5)], UP, SLATE)
    facing(m, [at(0, 9.6, FLAT), at(8, 9.6, FLAT), at(10, 5, 15.5), at(0, 5, 15.5)], UP, SLATE)
    // between and behind the gables: a strip of slate, then the terraces
    const [s0, s1] = [PAIRS[0].u[4], PAIRS[1].u[0]]
    facing(m, [at(s0, -0.3, EAVE - 0.3), at(s1, -0.3, EAVE - 0.3), at(s1, 1.7, FLAT + 0.1), at(s0, 1.7, FLAT + 0.1)], UP, SLATE)
    facing(m, [at(0, 1.6, FLAT), at(L, 1.6, FLAT), at(L, 9.7, FLAT), at(0, 9.7, FLAT)], UP, PAVE)
    const wallAt = (u0: number, d0: number, u1: number, d1: number, h: number) => {
      const w = 0.1
      prism(
        m,
        ccw(
          Math.abs(u1 - u0) > Math.abs(d1 - d0)
            ? [P(u0, d0 - w), P(u1, d1 - w), P(u1, d1 + w), P(u0, d0 + w)]
            : [P(u0 - w, d0), P(u0 + w, d0), P(u1 + w, d1), P(u1 - w, d1)],
        ),
        FLAT - 0.4,
        FLAT + h,
        WHITE,
      )
    }
    wallAt(s0, 1.75, s1, 1.75, 0.55)
    wallAt(25.2, 1.8, 25.2, 9.4, 0.7)
    wallAt(28.6, 5, 28.6, 9.4, 1.3)
    wallAt(25.2, 5.6, 28.6, 5.6, 1.1)

    // glazed stairs in the left roof
    prism(m, ccw([P(3.4, 3.2), P(8.2, 3.2), P(8.2, 7.4), P(3.4, 7.4)]), 12, 15.9, WHITE)
    prism(m, ccw([P(3.7, 3.5), P(7.9, 3.5), P(7.9, 7.1), P(3.7, 7.1)]), 15.8, 16, GLASS)
    if (fine)
      for (let i = 0; i <= 4; i++)
        prism(
          m,
          ccw([P(3.7 + i * 1.03, 3.5), P(3.78 + i * 1.03, 3.5), P(3.78 + i * 1.03, 7.1), P(3.7 + i * 1.03, 7.1)]),
          15.9,
          16.06,
          WHITE,
        )

    // rear wing: one long slope of slate falling to the yard
    const edge = (d: number) => FLAT - 0.55 * (d - 9.6)
    for (let i = 0; i + 1 < REAR.length; i++) {
      const [[u0, d0], [u1, d1]] = [REAR[i], REAR[i + 1]],
        [e0, e1] = [edge(Math.max(d0, 9.7)), edge(Math.max(d1, 9.7))]
      facing(
        m,
        [
          at(u0, Math.min(9.6, d0 - 0.2), FLAT + 0.05),
          at(u1, Math.min(9.6, d1 - 0.2), FLAT + 0.05),
          at(u1, d1 + 0.25, e1 - 0.12),
          at(u0, d0 + 0.25, e0 - 0.12),
        ],
        UP,
        SLATE,
      )
      const a = P(u0, d0),
        b = P(u1, d1),
        l = Math.hypot(u1 - u0, d1 - d0)
      wall(
        out,
        a,
        b,
        LOW,
        Math.min(e0, e1),
        BRICK,
        l > 4 ? evenly(l, 2.9, 1.6).flatMap(u => [1.4, 4.35, 7.35].map(v => one(u, v))) : [],
        fine,
      )
      facing(
        m,
        [
          [...a, Math.min(e0, e1)],
          [...b, Math.min(e0, e1)],
          [...b, e1],
          [...a, e0],
        ],
        IN,
        BRICK,
      )
      if (fine) tube(m, [at(u0, d0 + 0.32, e0 - 0.15), at(u1, d1 + 0.32, e1 - 0.15)], 0.07, 6, ZINC)
    }
    if (fine)
      for (const [u, d, w, h] of [
        [9.5, 11, 1, 1.2],
        [12.6, 11, 1, 1.2],
        [16, 11.2, 1, 1.2],
        [27.5, 10.8, 1, 1.2],
        [31, 10.6, 0.9, 1],
      ])
        facing(
          m,
          [at(u, d, edge(d) + 0.12), at(u + w, d, edge(d) + 0.12), at(u + w, d + h, edge(d + h) + 0.12), at(u, d + h, edge(d + h) + 0.12)],
          UP,
          GLASS,
        )

    // ends against the neighbours, eaves and downpipes of the front
    const end = REAR[REAR.length - 1][1]
    facing(
      m,
      [at(0, 0, LOW), at(0, REAR[0][1], LOW), at(0, REAR[0][1], edge(REAR[0][1])), at(0, 9.6, FLAT), at(0, 5, 15.5), at(0, 0, EAVE)],
      LEFT,
      BRICK,
    )
    facing(m, [at(L, 0, LOW), at(L, end, LOW), at(L, end, FLAT), at(L, 0, FLAT)], RIGHT, BRICK)
    if (fine) {
      for (const [u0, u1] of [[s0, 26.5]]) tube(m, [at(u0, -0.37, EAVE - 0.32), at(u1, -0.37, EAVE - 0.32)], 0.07, 6, ZINC)
      // pipes run down between two axes, those from the valleys turn aside for it
      const free = (u: number) =>
        axes
          .slice(1)
          .map((a, i) => (a + axes[i]) / 2)
          .reduce((p, c) => (Math.abs(c - u) < Math.abs(p - u) ? c : p))
      for (const g of PAIRS) {
        const [v, z, u] = [g.u[2], g.z[2] - 0.2, free(g.u[2])]
        tube(m, [at(v, -0.12, z), at(v, -0.12, z - 0.25), at(u, -0.12, 12.55), at(u, -0.12, 0)], 0.06, 6, ZINC)
      }
      for (const u of [free(24.4)]) tube(m, [at(u, -0.35, EAVE - 0.36), at(u, -0.12, EAVE - 0.75), at(u, -0.12, 0)], 0.06, 6, ZINC)
      f.block(m, 0, 3.55, L, 3.75, 0, 0.1, SAND)
      for (const o of list) if (o.v > 4 && o.v < 9) f.block(m, o.u - 0.65, o.v - 0.08, o.u + 0.65, o.v, 0, 0.07, SAND)
    }
    prism(out.hit, ccw([P(0, 0), P(L, 0), ...[...REAR].reverse().map(([u, d]) => P(u, d))]), LOW, EAVE)
    return out
  },
})
