// Aegidiistraße 14: pale pink front of the fifties over a dark stone ground floor, with a tall strip of glass for the stairs.
//
// Outline and ridge: survey; eaves 10.6 m over the street: surface model (the survey has them 0.6 m lower). The front was read
// from photo a06, whose perspective was solved with the known width of 10.4 m: places good to 0.2 m, heights to 0.3 m.
// The lettering is invented. ASSUMED: sides and back, and what the parked van hides at the door.
import { wall } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, prism, tube } from '../../../../../kit/shapes.ts'
import { ccw, dormer, evenly, facing, local, pane, portal, set, slope } from './teile.ts'

const AT = [142, 191] as const,
  LOW = -0.8,
  EAVE = 10.6,
  RIDGE = 16.4,
  PINK: Paint = { mat: 'plaster', tint: '#d5bfb3' },
  DARK: Paint = { mat: 'dressed', tint: '#4b4745' },
  PALE: Paint = { mat: 'stone', tint: '#c3beb4' },
  FIN: Paint = { mat: 'metal', tint: '#b4b8bc' },
  GREY: Paint = { mat: 'paint', tint: '#a9adb1' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#43464b' },
  TILE: Paint = { mat: 'roof-tile', tint: '#7d756a' },
  BRICK: Paint = { mat: 'brick', tint: '#84452f' }
const [A, B, C, C2, D, R1, R0] = local(
  [
    [142.3, 198],
    [135.8, 189.9],
    [144.6, 182.9],
    [145.7, 180],
    [153.3, 189.4],
    [140.5, 186.2],
    [147, 194.3],
  ],
  AT,
)
const z = (q: V2, h: number): V3 => [q[0], q[1], h]

export default landmark({
  title: 'Aegidiistraße 14',
  sources: [
    'Geobasis NRW: LoD2 and DOM, dl-de/zero-2-0',
    'https://commons.wikimedia.org/wiki/File:Aegidiistraße_14,_1,_Mitte,_Münster.jpg, GeorgDerReisende, CC BY-SA 4.0',
  ],
  at: [AT[0], AT[1]],
  bearing: 180,
  z: 58.7,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      L = Math.hypot(B[0] - A[0], B[1] - A[1]),
      look = { frame: '#e4e5e4', deep: 0.12 },
      wide = pane(fine, 2.6, 1.66, { ...look, sashes: 2 }),
      slim = pane(fine, 0.95, 1.66, look),
      case1 = pane(fine, 2.8, 1.75, { ...look, sashes: 2, room: 'office' }),
      case2 = pane(fine, 1.9, 1.75, { ...look, room: 'office' }),
      strip = pane(fine, 2.2, 5.85, { frame: '#a9adb1', sashes: 4, bars: [1, 5], deep: 0.16, room: 'dark' }),
      front = wall(
        out,
        A,
        B,
        LOW,
        EAVE,
        PINK,
        [
          ...[4.54, 7.95].flatMap(v => [wide(2.17, v), slim(4.98, v), slim(6.92, v)]),
          strip(8.8, 4.05),
          case1(2.1, 0.7),
          case2(9, 0.6),
          set(portal(2.9, 3, 1.1, PALE, { mat: 'metal', tint: '#3a4044' }), 2.9, 3, 5.95, 0.05),
        ],
        fine,
      )
    // dark stone round the openings of the ground floor, and the long canopy above it
    for (const [u0, z0, u1, z1] of [
      [0, LOW, 0.7, 3.5],
      [3.5, LOW, 4.5, 3.5],
      [7.4, LOW, 8.05, 3.5],
      [9.95, LOW, L, 3.5],
      [0.7, LOW, 3.5, 0.7],
      [8.05, LOW, 9.95, 0.6],
      [0.7, 2.45, 3.5, 3.5],
      [8.05, 2.35, 9.95, 3.5],
      [4.5, 3.05, 7.4, 3.5],
    ])
      front.block(m, u0, z0, u1, z1, 0, 0.05, DARK)
    front.block(m, -0.05, 3.5, L + 0.05, 3.76, 0, 0.75, PALE)
    if (fine) {
      for (const u of [7.7, 8.23, 8.78, 9.33, 9.88]) front.block(m, u - 0.045, 3.95, u + 0.045, 10, 0, 0.16, FIN)
      for (const [u0, u1, h] of [
        [4.42, 4.55, 3.14],
        [7.35, 7.48, 3.14],
      ])
        front.block(m, u0, -0.2, u1, h, 0, 0.09, PALE)
      front.block(m, 4.42, 3.02, 7.48, 3.16, 0, 0.09, PALE)
      // boxes of the roller shutters and sills
      for (const v of [4.54, 7.95])
        for (const [u, w] of [
          [2.17, 2.6],
          [4.98, 0.95],
          [6.92, 0.95],
        ]) {
          front.block(m, u - w / 2, v + 1.28, u + w / 2, v + 1.68, -0.1, 0.04, GREY)
          front.block(m, u - w / 2 - 0.05, v - 0.06, u + w / 2 + 0.05, v, 0, 0.08, GREY)
        }
      const s = front.at(3.4, 4.02, 0.62)
      out.signs.push({
        text: 'TANZSAAL',
        at: [s[0], s[1], s[2]],
        bearing: (Math.atan2(front.n[0], front.n[1]) * 180) / Math.PI + 360,
        w: 3.4,
        h: 0.5,
        kind: 'letters',
        fg: '#4d5053',
      })
      tube(m, [front.at(0.05, EAVE - 0.3, 0.1), front.at(0.05, 0, 0.1)], 0.05, 6, GREY)
      tube(m, [front.at(0, EAVE - 0.32, 0.36), front.at(L, EAVE - 0.32, 0.36)], 0.07, 6, SLATE)
    }
    dormer(out, front, 3, 7.5, 10.95, 12.6, 0.5, 2.6, SLATE, SLATE, [
      [3.35, 5.05],
      [5.55, 7.25],
    ])
    // roof with its ridge along the street, sides and back
    const o = (q: V2, d: number): V2 => [q[0] + front.n[0] * d, q[1] + front.n[1] * d]
    slope(m, [z(o(A, 0.33), EAVE - 0.32), z(o(B, 0.33), EAVE - 0.32), z(R1, RIDGE), z(R0, RIDGE)], TILE)
    slope(m, [z(D, EAVE), z(C2, EAVE), z(C, 12.2), z(R1, RIDGE), z(R0, RIDGE)], TILE)
    const n = front.n
    facing(m, [z(B, LOW), z(C, LOW), z(C, 12.2), z(R1, RIDGE), z(B, EAVE)], [n[1], -n[0], 0], BRICK)
    facing(m, [z(C, LOW), z(C2, LOW), z(C2, EAVE), z(C, 12.2)], [n[1], -n[0], 0], BRICK)
    facing(m, [z(A, LOW), z(D, LOW), z(D, EAVE), z(R0, RIDGE), z(A, EAVE)], [-n[1], n[0], 0], BRICK)
    wall(
      out,
      C2,
      D,
      LOW,
      EAVE,
      PINK,
      evenly(Math.hypot(D[0] - C2[0], D[1] - C2[1]), 2.8, 1.6).flatMap(u => [1.2, 4.54, 7.95].map(v => slim(u, v))),
      fine,
    )
    if (fine)
      for (const k of [0.35, 0.55])
        prism(
          m,
          ccw(
            [
              [-0.4, -0.3],
              [0.4, -0.3],
              [0.4, 0.3],
              [-0.4, 0.3],
            ].map(([x, y]) => [R0[0] + (R1[0] - R0[0]) * k + x, R0[1] + (R1[1] - R0[1]) * k + y] as V2),
          ),
          RIDGE - 1,
          RIDGE + 0.9,
          BRICK,
        )
    prism(out.hit, ccw([A, B, C, C2, D]), LOW, EAVE)
    return out
  },
})
