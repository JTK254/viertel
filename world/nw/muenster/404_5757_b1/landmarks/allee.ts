// Small things that give Annette-Allee its look: two bent steel tubes guard every lime between the parked cars, and
// weathered round timber posts keep cars off the verge in the east. The kit only has a knee-high hoop and a steel bollard.
// The walls are here because the kit has no smooth ones, and its brick is much redder than the old wall of the cemetery.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, tube } from '../../../../../kit/shapes.ts'
import { LIMES, POSTS, WALLS } from './allee-list.ts'

const STEEL: Paint = { mat: 'metal', tint: '#7b7d7b' },
  TIMBER: Paint = { mat: 'wood', tint: '#6f675a' },
  BRICK: Paint = { mat: 'brick', tint: '#66473d' },
  SMOOTH: Paint = { mat: 'concrete', tint: '#9a9384' },
  OLD: Paint = { mat: 'plaster', tint: '#8f8a7e' },
  STONE: Paint = { mat: 'stone', tint: '#8d8471' },
  RED: Paint = { mat: 'paint', tint: '#a3211c' },
  WHITE: Paint = { mat: 'paint', tint: '#cfcfca' }
/** Steel bollards with a red and a white band, and short posts with a striped board, round the way into the cemetery. */
const BOLLARDS: [number, number, number][] = [
    [179.9, 86.4, 3.48],
    [182.5, 88.5, 3.47],
    [185.4, 77.7, 3.39],
    [183.7, 76.1, 3.4],
  ],
  BOARDS: [number, number, number][] = [
    [182.7, 85.6, 3.46],
    [182.3, 75.05, 3.4],
  ]

export default landmark({
  title: 'Tree guards, posts and wall piers in Annette-Allee',
  at: [0, 0],
  bearing: 180,
  z: 59,
  sources: [
    'Mapillary, "ramap", 11 April 2020 (pictures 490560685703326 and 344210073715928): shape and height of the tree guards',
    'Mapillary, "Morina", 10 August 2025 (pictures 758308067000837 and 768064692343741): timber posts, brick piers where the cemetery wall ends, red and white bollards and striped boards (places by eye, about 1 m)',
    'City of Münster, tree register: where the limes stand',
  ],
  build({ fine }) {
    const out = new Part(),
      hoop = new Part(),
      post = new Part(),
      pier = new Part()
    // 0.85 m wide, 0.95 m high, legs a little apart at the foot
    const arc: V3[] = [
      [-0.45, 0, -0.2],
      [-0.4, 0, 0.55],
    ]
    for (let k = 1; k < 6; k++) arc.push([-0.4 * Math.cos((k / 6) * Math.PI), 0, 0.55 + 0.4 * Math.sin((k / 6) * Math.PI)])
    arc.push([0.4, 0, 0.55], [0.45, 0, -0.2])
    if (fine) tube(hoop.m, arc, 0.03, 7, STEEL)
    box(hoop.hit, [0, 0, -0.2], 0.9, 0.08, 1.15, 0)
    if (fine)
      lathe(
        post.m,
        [0, 0, -0.3],
        [
          [0.075, 0],
          [0.072, 1.2],
          [0.055, 1.24],
          [0, 1.25],
        ],
        8,
        TIMBER,
      )
    box(post.hit, [0, 0, -0.3], 0.15, 0.15, 1.25, 0)
    box(pier.m, [0, 0, -0.3], 0.62, 0.62, 2.5, 0, BRICK)
    box(pier.m, [0, 0, 2.2], 0.76, 0.76, 0.14, 0, STONE, true)
    box(pier.hit, [0, 0, -0.3], 0.62, 0.62, 2.6, 0)
    const bollard = new Part(),
      board = new Part()
    for (const [z0, z1, p] of [
      [-0.2, 0.62, STEEL],
      [0.62, 0.82, RED],
      [0.82, 0.92, WHITE],
      [0.92, 0.97, STEEL],
    ] as [number, number, Paint][])
      if (fine)
        lathe(
          bollard.m,
          [0, 0, z0],
          z1 > 0.95
            ? [
                [0.045, 0],
                [0.03, 0.04],
                [0, 0.05],
              ]
            : [
                [0.045, 0],
                [0.045, z1 - z0],
              ],
          10,
          p,
        )
    box(bollard.hit, [0, 0, -0.2], 0.12, 0.12, 1.17, 0)
    // the board looks along the street both ways; its stripes fall towards the carriageway
    if (fine) {
      box(board.m, [0, 0, -0.2], 0.12, 0.12, 0.6, 0, STEEL)
      box(board.m, [0, 0, 0.38], 0.32, 0.05, 0.66, 0, WHITE, true)
      for (const n of [-1, 1]) {
        const f = new Face([-n * -0.16, n * 0.026, 0.38], [0, n, 0])
        for (let k = 0; k < 3; k++) {
          const v = -0.12 + k * 0.27,
            q: [number, number][] = [
              [0, Math.max(0, v)],
              [0.32, v + 0.2],
              [0.32, Math.min(0.66, v + 0.33)],
              [0, v + 0.13],
            ]
          board.m.face(
            q.map(([u, w]) => f.at(u, Math.max(0, Math.min(0.66, w)), 0.002)),
            RED,
          )
        }
      }
    }
    box(board.hit, [0, 0, -0.2], 0.32, 0.12, 1.25, 0)
    for (const [x, y, z] of BOLLARDS) out.put(bollard, [x, y, z])
    for (const [x, y, z] of BOARDS) out.put(board, [x, y, z], 0.61 + Math.PI / 2)
    for (const [x, y, z, turn] of LIMES)
      for (const side of [-0.62, 0.62]) out.put(hoop, [x + Math.cos(turn) * side, y + Math.sin(turn) * side, z], turn + Math.PI / 2)
    for (const [x, y, z] of POSTS) out.put(post, [x, y, z])
    for (const [x, y, z] of [
      [177.6, 84.4, 3.64],
      [170.9, 80, 3.76],
    ] as const)
      out.put(pier, [x, y, z], 0.6)
    // garden wall of the villas, old wall through the cemetery, and its brick wall on the street, all under a stone coping
    for (const [x, y, z, l, w, h, turn, kind] of WALLS) {
      box(out.m, [x, y, z - 0.6], l, w, h + 0.6, turn, [SMOOTH, OLD, BRICK][kind])
      box(out.m, [x, y, z + h], l, w + 0.1, 0.08, turn, STONE, true)
      box(out.hit, [x, y, z - 0.6], l, w, h + 0.68, turn)
    }
    return out
  },
})
