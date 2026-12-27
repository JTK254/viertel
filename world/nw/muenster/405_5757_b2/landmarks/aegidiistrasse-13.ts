// Aegidiistraße 13: white plastered house with a gable of four window axes in the middle and a lower part with a dormer on each side.
//
// Outline, eaves (10.4 m) and main ridge (16.4 m): survey. Place, width and ridge of the cross gable: surface model, which has its
// top 7.9 m from the corner with no. 14 and its foot at 4 and 11.7 m. The survey knows no gable at all. Windows: photo a06, solved
// with the width of no. 14 and the top of the gable; places good to 0.3 m, heights to 0.4 m.
// The photo ends just left of the gable. ASSUMED: the left part mirrors the right one; the shops there; the back.
import { type Opening, wall } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, lathe, prism, tube } from '../../../../../kit/shapes.ts'
import { ccw, dormer, evenly, facing, local, pane, portal, set, slope } from './teile.ts'

const AT = [150, 200] as const,
  LOW = -0.7,
  E = 10.4,
  RIDGE = 16.4,
  /** The gable: its axis and its feet, measured from no. 14, foot and top of the coping. */
  G = 7.9,
  G0 = 4.05,
  G1 = 11.75,
  FOOT = 12.3,
  TOP = 16.7,
  WHITE: Paint = { mat: 'plaster', tint: '#ecebe6' },
  STONE: Paint = { mat: 'stone', tint: '#a2947d' },
  SLABS: Paint = { mat: 'dressed', tint: '#9a8c75' },
  DARK: Paint = { mat: 'metal', tint: '#3e3d3c' },
  TILE: Paint = { mat: 'roof-tile', tint: '#8f4a36' },
  RED: Paint = { mat: 'roof-tile', tint: '#a0522f' }
const [A, B, B2, A2] = local(
  [
    [142.3, 198],
    [152.1, 210.1],
    [161.3, 202.4],
    [151.8, 190.6],
  ],
  AT,
)

export default landmark({
  title: 'Aegidiistraße 13',
  sources: [
    'Geobasis NRW: LoD2 and DOM, dl-de/zero-2-0',
    'https://commons.wikimedia.org/wiki/File:Aegidiistraße_14,_1,_Mitte,_Münster.jpg, GeorgDerReisende, CC BY-SA 4.0',
  ],
  at: [AT[0], AT[1]],
  bearing: 180,
  z: 58.8,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      L = Math.hypot(B[0] - A[0], B[1] - A[1]),
      n: V3 = [(A[1] - B[1]) / L, (B[0] - A[0]) / L, 0],
      f = new Face([B[0], B[1], 0], n),
      /** s metres from no. 14, d behind the front. */
      at = (s: number, z: number, d = 0) => f.at(L - s, z, -d),
      look = { frame: '#d9d7d1', deep: 0.16, surround: 0.1, proud: 0.02, trim: STONE },
      one = pane(fine, 0.95, 1.75, look),
      low = pane(fine, 0.95, 1.3, look),
      two = pane(fine, 2.1, 1.8, { ...look, sashes: 2 }),
      shop = pane(fine, 2.5, 2.3, { frame: '#4a4a48', sashes: 2, deep: 0.5, room: 'office' }),
      door = set(portal(1, 2.45, 0.35, SLABS, { mat: 'metal', tint: '#8f938f' }), 1, 2.45, 0, 0),
      axes = [5.25, 7, 8.8, 10.55]
    const list: Opening[] = [
      ...[4.7, 7.8].flatMap(z => [two(L - 2.15, z), two(L - 13.65, z), ...axes.map(s => one(L - s, z))]),
      ...axes.map(s => low(L - s, 10.65)),
      ...[7, 8.8].map(s => low(L - s, 12.9)),
      ...[2.25, 7.2, 13.4].map(s => shop(L - s, 0.25)),
      ...[4.6, 10.4].map(s => ({ ...door, u: L - s, v: 0 })),
    ]
    const ring: V2[] = [
      [0, LOW],
      [L, LOW],
      [L, E],
      [L - G0, E],
      [L - G0, FOOT],
      [L - G, TOP],
      [L - G1, FOOT],
      [L - G1, E],
      [0, E],
    ]
    m.face(
      ring.map(q => f.at(q[0], q[1])),
      WHITE,
      fine ? list.map(o => o.ring(f, o.u, o.v)) : [],
    )
    for (const o of list) out.on(f, o.part, o.u, o.v)

    // stone slabs round the shops, dark board above them
    const gaps = [
      [0, 0.98],
      [3.52, 4.08],
      [5.12, 5.93],
      [8.47, 9.88],
      [10.92, 12.13],
      [14.67, L],
    ]
    for (const [a, b] of gaps) f.block(m, L - b, LOW, L - a, 3.2, 0, 0.04, SLABS)
    for (const [a, b, z] of [
      [0.98, 3.52, 2.57],
      [5.93, 8.47, 2.57],
      [12.13, 14.67, 2.57],
      [4.08, 5.12, 2.47],
      [9.88, 10.92, 2.47],
    ])
      f.block(m, L - b, z, L - a, 3.2, 0, 0.04, z > 2.5 ? DARK : SLABS)
    f.block(m, 0, 3.2, L, 3.6, 0, 0.45, DARK)

    // the gable stands above the roof: coping, its back and its two shoulders with a ball
    for (const [s, x] of [
      [G0, 1],
      [G1, -1],
    ] as const) {
      const p = (k: number, dz: number, d: number): V3 => at(s + (G - s) * k, FOOT + (TOP - FOOT) * k + dz, d)
      facing(m, [p(0, 0.08, -0.07), p(1, 0.08, -0.07), p(1, 0.08, 0.36), p(0, 0.08, 0.36)], [0, 0, 1], STONE)
      facing(m, [p(0, -0.2, -0.07), p(1, -0.2, -0.07), p(1, 0.08, -0.07), p(0, 0.08, -0.07)], n, STONE)
      facing(m, [p(0, -0.2, -0.07), p(1, -0.2, -0.07), p(1, -0.2, 0), p(0, -0.2, 0)], [0, 0, -1], STONE)
      facing(m, [at(s, E, 0.36), at(G, E, 0.36), at(G, TOP + 0.08, 0.36), at(s, FOOT + 0.08, 0.36)], [-n[0], -n[1], 0], WHITE)
      const t: V3 = [(-(A[0] - B[0]) / L) * -x, (-(A[1] - B[1]) / L) * -x, 0]
      facing(m, [at(s, E - 0.4, 0), at(s, E - 0.4, 0.36), at(s, FOOT + 0.08, 0.36), at(s, FOOT + 0.08, 0)], t, WHITE)
      f.block(m, L - s - 0.24, FOOT - 0.95, L - s + 0.24, FOOT + 0.7, -0.4, 0.08, STONE)
      if (fine)
        lathe(
          m,
          at(s, FOOT + 0.7, 0.16),
          [
            [0.02, 0],
            [0.1, 0.03],
            [0.09, 0.14],
            [0.2, 0.26],
            [0.2, 0.38],
            [0.02, 0.52],
          ],
          9,
          STONE,
        )
    }
    if (fine) {
      lathe(
        m,
        at(G, TOP + 0.05, 0.16),
        [
          [0.14, 0],
          [0.12, 0.2],
          [0.22, 0.34],
          [0.22, 0.48],
          [0.02, 0.64],
        ],
        9,
        STONE,
      )
      for (const o of list)
        if (o.v > 4)
          f.block(
            m,
            o.u - (o.part === two(0, 0).part ? 1.2 : 0.62),
            o.v - 0.1,
            o.u + (o.part === two(0, 0).part ? 1.2 : 0.62),
            o.v,
            0,
            0.1,
            STONE,
          )
      for (const s of [2.15, 13.65]) for (const z of [4.7, 7.8]) f.block(m, L - s - 0.09, z, L - s + 0.09, z + 1.8, -0.16, 0.02, STONE)
      for (const [a, b] of [
        [0, G0],
        [G1, L],
      ]) {
        f.block(m, L - b, E - 0.62, L - a, E - 0.32, 0, 0.26, WHITE)
        tube(m, [f.at(L - b, E - 0.42, 0.42), f.at(L - a, E - 0.42, 0.42)], 0.07, 6, DARK)
      }
      tube(m, [at(0.08, E - 0.45, -0.38), at(0.08, E - 0.85, -0.1), at(0.08, 0, -0.1)], 0.05, 6, { mat: 'metal', tint: '#c9c7c1' })
      f.block(m, L - G - 0.28, 14.75, L - G + 0.28, 15.4, 0, 0.05, STONE)
    }

    // main roof, and the roof of the gable running into it
    const D = Math.hypot(A2[0] - A[0], A2[1] - A[1]),
      K = (RIDGE - E) / (D / 2),
      r = (s: number) => 16.2 - 1.12 * Math.abs(s - G),
      // where the slope of the gable's roof meets the main slope
      meet = (s: number) => Math.max(0, (r(s) - E) / K)
    slope(m, [at(0, E - 0.36 * K, -0.36), at(G0, E - 0.36 * K, -0.36), at(G0, RIDGE, D / 2), at(0, RIDGE, D / 2)], TILE)
    slope(m, [at(G1, E - 0.36 * K, -0.36), at(L, E - 0.36 * K, -0.36), at(L, RIDGE, D / 2), at(G1, RIDGE, D / 2)], TILE)
    facing(m, [at(G0, E, 0), at(G1, E, 0), at(G1, RIDGE, D / 2), at(G0, RIDGE, D / 2)], [0, 0, 1], TILE)
    slope(m, [at(0, E - 0.3, D + 0.3), at(L, E - 0.3, D + 0.3), at(L, RIDGE, D / 2), at(0, RIDGE, D / 2)], TILE)
    for (const s of [G0 - 0.1, G1 + 0.1])
      facing(m, [at(s, r(s), 0.3), at(G, r(G), 0.3), at(G, r(G), meet(G)), at(s, r(s), meet(s))], [0, 0, 1], TILE)
    for (const s of [1.95, 13.8])
      dormer(out, f, L - s - 1, L - s + 1, E + 0.6, E + 2.15, 0.65, 2.6, RED, TILE, [[L - s - 0.8, L - s + 0.8]], '#eeeeea')
    if (fine)
      for (const s of [2.6, 12.6])
        prism(
          m,
          ccw(
            [
              [-0.45, -0.3],
              [0.45, -0.3],
              [0.45, 0.3],
              [-0.45, 0.3],
            ].map(([x, y]) => {
              const c = at(s, 0, D / 2 + 0.6)
              return [c[0] + x, c[1] + y] as V2
            }),
          ),
          RIDGE - 1.2,
          RIDGE + 0.9,
          { mat: 'brick', tint: '#84452f' },
        )

    // ends and back
    for (const [p, q, x] of [
      [A, A2, -1],
      [B, B2, 1],
    ] as const) {
      const c: V2 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
      facing(
        m,
        [
          [p[0], p[1], LOW],
          [q[0], q[1], LOW],
          [q[0], q[1], E],
          [c[0], c[1], RIDGE],
          [p[0], p[1], E],
        ],
        [((B[0] - A[0]) / L) * x, ((B[1] - A[1]) / L) * x, 0],
        WHITE,
      )
    }
    const LB = Math.hypot(B2[0] - A2[0], B2[1] - A2[1])
    wall(
      out,
      A2,
      B2,
      LOW,
      E,
      WHITE,
      evenly(LB, 2.7, 1.6).flatMap(u => [1.4, 4.7, 7.8].map(v => one(u, v))),
      fine,
    )
    prism(out.hit, ccw([A, B, B2, A2]), LOW, E)
    return out
  },
})
