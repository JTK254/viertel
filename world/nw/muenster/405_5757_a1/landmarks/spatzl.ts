// Am Stadtgraben 52, an old inn of dark brick with blue and white shutters. The survey rolls its roof down over a round bulge at
// the north-east corner; the street picture shows what that is: a turret with a copper cone. Three copper dormers to the south.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe } from '../../../../../kit/shapes.ts'
import { gauben, raise, settle } from './haus.ts'

const AT: [number, number] = [133, 230],
  Z = 58.4,
  S = 64.68,
  N = 62.7,
  R = 69.78,
  ring: V3[] = [
    [123.9, 227.64, S],
    [139.06, 222.92, S],
    [141.95, 232.06, N],
    [126.8, 236.8, N],
  ],
  W0: V3 = [125.08, 231.43, R],
  E0: V3 = [140.24, 226.71, R],
  BRICK: Paint = { mat: 'brick', tint: '#54403a' },
  COPPER: Paint = { mat: 'copper', tint: '#587f75' },
  WHITE: Paint = { mat: 'paint', tint: '#e9e6dc' },
  BLUE: Paint = { mat: 'paint', tint: '#2f5f96' },
  /** Window axes of the upper floor to the south, and its sill above the ground floor. */ SOUTH = [2.4, 5.2, 7.95, 10.7, 13.5],
  UP = 4.0,
  TURRET = [141, 231.1],
  RT = 1.85
export default landmark({
  title: 'Inn at Am Stadtgraben 52',
  sources: [
    'https://www.mapillary.com/app/?pKey=759919719853932 (descilla, 2 March 2025, CC BY-SA 4.0): brick, shutters, turret, gable windows',
    'survey of Geobasis NRW (LoD2): height of eaves and ridge; aerial picture (dl-de/zero-2-0): dormers',
    'OpenStreetMap (ODbL): outline of the turret',
  ],
  at: AT,
  bearing: 180,
  z: Z,
  build({ fine }) {
    const p = new Part()
    raise(
      {
        id: 'spatzl',
        z: 57.8,
        ring,
        tops: { 1: [E0], 3: [W0] },
        roofs: [
          [ring[0], ring[1], E0, W0],
          [ring[2], ring[3], W0, E0],
        ],
        edit: {
          style: 'house-brick',
          wall: BRICK,
          roof: { mat: 'roof-tile', tint: '#6b4436' },
          floors: 2,
          ground: 3.1,
          storey: 2.8,
          lift: 0.35,
          bay: 2.7,
          win: { w: 1.15, h: 1.35, sill: 0.95, sashes: 2, transom: 0, bars: [1, 2], frame: '#f1eee4', room: 'shop' },
          surround: 'sill',
          dormers: 'none',
          skylights: 0,
          chimneys: 0,
          door: 'none',
          sides: {
            S: {
              rows: [
                { z: 0.95, at: [2.4, 7.95, 10.7, 13.5], w: 1.15, h: 1.35 },
                { z: UP, at: SOUTH, w: 1.15, h: 1.25 },
              ],
              doors: [{ at: 5.2, kind: 'panel', w: 1.2, h: 2.3 }],
            },
            E: {
              rows: [
                { z: 5.15, at: [3.9], w: 1.25, h: 1.35 },
                { z: 7.25, at: [3.9], w: 0.95, h: 0.95 },
              ],
            },
            // no free picture shows this end: left plain
            W: { rows: [] },
          },
        },
      },
      58.4,
      [],
      [
        {
          name: 'Am Stadtgraben',
          line: [
            [150, 200],
            [160, 240],
          ],
        },
        {
          name: 'Adenauerallee',
          line: [
            [90, 206],
            [140, 212],
          ],
        },
      ],
      p,
      fine,
    )
    // copper dormers with hipped caps, three to each side as in the aerial picture
    for (const [d, us] of [
      [{ a: [123.9, 227.64], b: [139.06, 222.92], z: S, tan: (R - S) / 3.95 }, [4.7, 8, 11.3]],
      [{ a: [141.95, 232.06], b: [126.8, 236.8], z: N, tan: (R - N) / 5.6 }, [4.5, 7.9, 11.3]],
    ] as [Parameters<typeof gauben>[1], number[]][])
      gauben(p, d, us, { w: 1.1, h: 1, s: 1, hip: 0.5, front: { mat: 'paint', tint: '#ece8dc' }, side: COPPER }, fine)
    // two low annexes at the west end, outlines from the aerial picture; their height and walls are a guess
    const west = Math.atan2(-1.4, 4.7)
    box(p.m, [121.25, 230.2, 57.6], 4.6, 5.7, 2.65, west, { mat: 'wood', tint: '#5b4b3c' })
    box(p.m, [121.25, 230.2, 60.18], 5, 6.05, 0.2, west, { mat: 'metal', tint: '#59656f' })
    box(p.m, [123.62, 234.05, 57.6], 2.2, 2.7, 2.9, west, BRICK)
    box(p.m, [123.62, 234.05, 60.43], 2.4, 2.9, 0.22, west, { mat: 'roof-tile', tint: '#8a5a44' })
    box(p.hit, [121.25, 230.2, 57.4], 4.6, 5.7, 3, west)
    box(p.hit, [123.62, 234.05, 57.4], 2.2, 2.7, 3, west)
    // chimney clad in copper, placed by its bearing in the photo
    const lie = Math.atan2(-4.72, 15.16)
    box(p.m, [131.75, 229.35, R - 0.7], 1, 0.85, 1.75, lie, COPPER)
    box(p.m, [131.75, 229.35, R + 1.05], 1.2, 1.05, 0.12, lie, COPPER)
    box(p.m, [131.75, 229.35, R + 1.17], 0.6, 0.45, 0.25, lie, COPPER)
    // shutters, blue and white across the corner as the photo shows them
    const len = Math.hypot(15.16, 4.72),
      south = new Face([123.9, 227.64, 58.75], [-4.72 / len, -15.16 / len, 0]),
      east = new Face([139.06, 222.92, 58.75], [0.9536, -0.3015, 0]),
      pair = (f: Face, u: number, v: number, w: number, h: number) => {
        for (const s of [-1, 1]) {
          const [a, b] = s < 0 ? [u - w / 2 - 0.62, u - w / 2 - 0.08] : [u + w / 2 + 0.08, u + w / 2 + 0.62],
            d = 0.06
          f.block(p.m, a, v, b, v + h, 0.01, d - 0.005, WHITE)
          p.m.face(s < 0 ? [f.at(a, v, d), f.at(b, v, d), f.at(a, v + h, d)] : [f.at(a, v, d), f.at(b, v, d), f.at(b, v + h, d)], BLUE)
        }
      }
    if (fine) {
      for (const u of SOUTH) pair(south, u, UP, 1.15, 1.25)
      pair(east, 3.9, 5.15, 1.25, 1.35)
      pair(east, 3.9, 7.25, 0.95, 0.95)
    }
    // round turret with a copper cone; height of cone and wall measured in the photo
    const c: V3 = [TURRET[0], TURRET[1], 57.8],
      n = fine ? 24 : 10
    lathe(
      p.m,
      c,
      [
        [RT, 0],
        [RT, 7.35],
      ],
      n,
      BRICK,
    )
    lathe(
      p.m,
      c,
      [
        [RT + 0.05, 7.2],
        [RT + 0.4, 7.35],
        [RT + 0.4, 7.45],
        [RT * 0.45, 9.6],
        [0.05, 10.9],
        [0, 10.9],
      ],
      n,
      COPPER,
    )
    if (fine)
      for (const [a, z, h] of [
        [-1.05, 5.6, 1.2],
        [-0.35, 5.6, 1.2],
        [0.35, 5.6, 1.2],
        [-0.75, 1.6, 1.1],
        [0.2, 1.6, 1.1],
      ]) {
        const f = new Face([c[0] + Math.cos(a) * (RT - 0.02), c[1] + Math.sin(a) * (RT - 0.02), c[2] + z], [Math.cos(a), Math.sin(a), 0])
        f.block(p.m, -0.42, -0.06, 0.42, h + 0.06, 0, 0.07, WHITE)
        p.panes.add(
          f,
          -0.35,
          0,
          0.35,
          h,
          0.08,
          { w: 0.7, h, sashes: 1, transom: 0, bars: [2, 3], frame: '#f1eee4', fw: 0.05, deep: 0.02, arch: 0, room: 'shop', sill: 0 },
          0.3 + a / 9,
        )
      }
    lathe(
      p.hit,
      c,
      [
        [RT, 0],
        [RT, 8],
      ],
      8,
    )
    return settle(p, AT, Z)
  },
})
