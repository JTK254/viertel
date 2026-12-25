// New Apostolic church, Breite Gasse 32/33: two porches on the left, six tall windows on the right, slate roof with small dormers.
//
// Outline and roof planes: survey, taken over as they are (eaves 6.76 m, ridge 12.0 m over 59.75 m). The front is 21.7 m wide.
// Openings: from the photo n04 named below, straightened with one vanishing point (the six tall windows then stand 2.0 m
// apart, each within 0.1 m); heights as shares of the wall up to the eaves. Good to about 0.25 m.
// LEFT OUT: the emblem round the metal cross and the sign. ASSUMED: the back.
import { band, holeOf, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, prism, tube } from '../../../../../kit/shapes.ts'
import { evenly, front, local, pane, rail, volume } from './teile.ts'

const AT = [205, 110] as const,
  LOW = -0.6,
  EAVE = 6.76,
  RIDGE = 12.01,
  WALL: Paint = { mat: 'plaster', tint: '#ddd8ca' },
  TRIM: Paint = { mat: 'stone', tint: '#b59d78' },
  FOOT: Paint = { mat: 'stone', tint: '#ab9a88' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#494d53' },
  STEP: Paint = { mat: 'stone', tint: '#5d5e5e' },
  IRON: Paint = { mat: 'metal', tint: '#33383a' }
// counter-clockwise, starting at the left end of the street front
const RING = local(
    [
      [214.64, 107.01],
      [196.28, 118.53],
      [190.93, 109.49],
      [201.79, 102.7],
      [204.04, 101.29],
      [205.85, 104.17],
      [210.98, 101.15],
    ],
    AT,
  ),
  [A, B] = RING,
  LEN = Math.hypot(B[0] - A[0], B[1] - A[1]),
  T: V2 = [(B[0] - A[0]) / LEN, (B[1] - A[1]) / LEN],
  N: V2 = [T[1], -T[0]]
/** u metres along the front from its left end, d metres into the house. */
const Q = (u: number, d: number): V2 => [A[0] + T[0] * u - N[0] * d, A[1] + T[1] * u - N[1] * d]
const quad = (u0: number, u1: number, d0: number, d1: number): V2[] => [Q(u0, d0), Q(u1, d0), Q(u1, d1), Q(u0, d1)]
const PORCH = [1.3, 3.75],
  WIDE = 1.95,
  DEEP = 1.5,
  FLOOR = 0.95

function porch(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = front(),
    h = 3.4 - LOW,
    a = WIDE / 2,
    at = (x: number, z: number, d: number) => f.at(x, z, d)
  // everything here counts from the lower edge of the opening, which lies LOW below the datum
  m.face([at(-a, 0, 0), at(-a, 0, -DEEP), at(-a, h, -DEEP), at(-a, h, 0)], WALL)
  m.face([at(a, 0, -DEEP), at(a, 0, 0), at(a, h, 0), at(a, h, -DEEP)], WALL)
  m.face([at(-a, 0, -DEEP), at(a, 0, -DEEP), at(a, h, -DEEP), at(-a, h, -DEEP)], WALL)
  m.face([at(-a, h, 0), at(-a, h, -DEEP), at(a, h, -DEEP), at(a, h, 0)], WALL)
  for (let i = 0; i < 4; i++) f.block(m, -a, 0, a, 0.42 - LOW + i * 0.177, -DEEP, -0.05 - i * 0.28, STEP)
  f.block(m, -0.78, FLOOR - LOW, 0.78, FLOOR - LOW + 2.25, -DEEP, -DEEP + 0.07, { mat: 'wood', tint: '#4a2f1f' })
  if (fine)
    for (const s of [-1, 1]) {
      f.block(m, s * 0.39 - 0.27, FLOOR - LOW + 0.3, s * 0.39 + 0.27, FLOOR - LOW + 1, -DEEP + 0.07, -DEEP + 0.09, {
        mat: 'metal',
        tint: '#7b5a2c',
      })
      f.block(m, s * 0.39 - 0.27, FLOOR - LOW + 1.12, s * 0.39 + 0.27, FLOOR - LOW + 2.08, -DEEP + 0.07, -DEEP + 0.09, {
        mat: 'metal',
        tint: '#7b5a2c',
      })
    }
  return p
}

export default landmark({
  title: 'New Apostolic church, Breite Gasse',
  sources: [
    'Geobasis NRW: LoD2 (outline, roof), dl-de/zero-2-0',
    'https://commons.wikimedia.org/wiki/File:Neuapo2.jpg',
    'https://commons.wikimedia.org/wiki/File:NAK_Münster1.JPG',
    'https://commons.wikimedia.org/wiki/File:NAK_Münster3.JPG',
  ],
  at: [AT[0], AT[1]],
  bearing: 180,
  z: 59.75,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      stone = { frame: '#e6e5df', trim: TRIM, surround: 0.12, proud: 0.04, deep: 0.2, sill: 0.1 },
      tall = pane(fine, 0.85, 4.05, { ...stone, arch: 0.16, bars: [1, 5], room: 'dark' }),
      small = pane(fine, 0.66, 1.7, { ...stone, arch: 0.14, bars: [1, 2], room: 'dark' }),
      plain = pane(fine, 1.1, 1.5, { frame: '#e6e5df' }),
      way = porch(fine),
      list: Opening[] = [
        ...Array.from({ length: 6 }, (_, i) => tall(8.7 + 2 * i, 1.9)),
        ...[0.72, 1.82, 3.2, 4.3].map(u => small(u, 4.2)),
        ...PORCH.map(u => ({ u, v: LOW + 0.02, part: way, ring: holeOf(WIDE, 3.4 - LOW - 0.02, 0.28) })),
      ],
      f = volume(out, RING, LOW, EAVE, WALL, null, fine, i =>
        i === 0 ? list : i === 2 ? evenly(12.8, 2.6, 1.6).flatMap(u => [plain(u, 1.1), plain(u, 4.1)]) : [],
      )[0]
    // walls above the eaves: both ends and the step at the back
    const z = (q: V2, h: number): V3 => [q[0], q[1], h],
      [, , C, , E, G, H] = RING,
      [R0, R1] = local(
        [
          [211.87, 102.57],
          [193.61, 114.01],
        ],
        AT,
      ),
      [K0, K1] = local(
        [
          [204.81, 102.52],
          [204.25, 101.63],
        ],
        AT,
      )
    m.face([z(B, EAVE), z(C, EAVE), z(R1, RIDGE)], WALL)
    m.face([z(H, EAVE), z(A, EAVE), z(R0, RIDGE), z(H, 10.33)], WALL)
    m.face([z(G, EAVE), z(H, EAVE), z(H, 10.33), z(G, 10.16)], WALL)
    m.face([z(E, EAVE), z(G, EAVE), z(G, 10.16)], WALL)
    // roof, with an overhang of 0.35 m to the street
    m.face([z(Q(0, -0.35), EAVE - 0.33), z(Q(LEN, -0.35), EAVE - 0.33), z(R1, RIDGE), z(R0, RIDGE)], SLATE)
    m.face([z(R1, RIDGE), z(K0, 8.21), z(G, 10.16), z(H, 10.33), z(R0, RIDGE)], SLATE)
    m.face([z(R1, RIDGE), z(C, EAVE), z(RING[3], EAVE), z(E, EAVE), z(K1, 7.16), z(K0, 8.21)], SLATE)
    f.block(m, 0, 6.16, LEN, 6.42, 0, 0.24, TRIM)
    f.block(m, 5, LOW, LEN, 0.85, 0, 0.04, FOOT)
    for (const [u0, u1] of [
      [0, 0.3],
      [2.3, 2.75],
      [4.75, 5],
    ])
      f.block(m, u0, LOW, u1, 0.85, 0, 0.04, FOOT)
    // small dormers with a flat hipped roof
    for (let i = 0; i < 5; i++) {
      const u = 2.5 + i * 4.1,
        g = new Face([...Q(u, 1.5), 0] as V3, [N[0], N[1], 0]),
        r = [g.at(-0.75, 9.45, 0.2), g.at(0.75, 9.45, 0.2), g.at(0.75, 9.45, -1.7), g.at(-0.75, 9.45, -1.7)],
        top = [g.at(0, 9.95, -0.55), g.at(0, 9.95, -1.7)]
      g.block(m, -0.58, 7.9, 0.58, 9.45, -1.6, 0, SLATE)
      m.face([r[0], r[1], top[0]], SLATE)
      m.face([r[1], r[2], top[1], top[0]], SLATE)
      m.face([r[3], r[0], top[0], top[1]], SLATE)
      if (fine)
        out.panes.add(
          g,
          -0.36,
          8.35,
          0.36,
          9.3,
          0.02,
          { w: 0.72, h: 0.95, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: '#e6e5df', fw: 0.06, deep: 0, arch: 0, room: 'home' },
          (i * 0.31) % 1,
        )
    }
    if (fine) {
      for (const u of PORCH) band(m, new Face(f.at(u, LOW + 0.02), f.n), WIDE, 3.4 - LOW - 0.02, 0.28, 0.18, 0.05, TRIM)
      // stone cross between the four small windows, plain metal cross beside the porches
      f.block(m, 2.44, 3.7, 2.6, 6, 0, 0.1, TRIM)
      f.block(m, 2.2, 5.4, 2.84, 5.55, 0, 0.1, TRIM)
      f.block(m, 6.95, 2.7, 7.05, 5.5, 0.06, 0.14, IRON)
      f.block(m, 6.45, 4.75, 7.55, 4.85, 0.06, 0.14, IRON)
      for (const u of [PORCH[0] - 0.82, PORCH[1] + 0.82])
        tube(m, [f.at(u, 0.25, -0.12), f.at(u, 1.2, -0.12), f.at(u, 1.85, -1.1), f.at(u, FLOOR, -1.1)], 0.025, 5, IRON)
      for (const u of [0.72, 1.82, 3.2, 4.3]) rail(out, f, u - 0.34, u + 0.34, 4.32, 4.92, 0.12, IRON, 0.11)
      tube(
        m,
        [
          [...Q(0, -0.4), EAVE - 0.38],
          [...Q(LEN, -0.4), EAVE - 0.38],
        ],
        0.075,
        6,
        IRON,
      )
      for (const u of [0.06, LEN - 0.06]) tube(m, [f.at(u, 6.1, 0.1), f.at(u, 0.1, 0.1)], 0.05, 6, IRON)
    }
    // collision: the house behind the porches, the wall between them, and the steps one can walk up
    prism(out.hit, quad(0, LEN, DEEP, 6.5), LOW, EAVE)
    for (const [u0, u1] of [
      [0, PORCH[0] - WIDE / 2],
      [PORCH[0] + WIDE / 2, PORCH[1] - WIDE / 2],
      [PORCH[1] + WIDE / 2, LEN],
    ])
      prism(out.hit, quad(u0, u1, 0, DEEP), LOW, EAVE)
    prism(out.hit, [Q(8, 6.5), Q(LEN, 6.5), Q(LEN, 10.4), Q(9, 10.4)], LOW, EAVE)
    for (const u of PORCH)
      for (let i = 0; i < 4; i++) prism(out.hit, quad(u - WIDE / 2, u + WIDE / 2, 0.05 + i * 0.28, DEEP), LOW, 0.42 + i * 0.177)
    return out
  },
})
