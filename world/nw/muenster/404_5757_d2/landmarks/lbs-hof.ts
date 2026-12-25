// Forecourt, parking deck and garden court of the LBS: white concrete walls with round corners, traced from the official aerial picture
// and set to the heights of the terrain and surface models. The spots of the works of art keep their plinths and stay empty.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, tube } from '../../../../../kit/shapes.ts'
import { coped } from './rounded.ts'

const WHITE: Paint = { mat: 'concrete', tint: '#c9c9c2' },
  DECK: Paint = { mat: 'concrete', tint: '#8f897e' },
  STONE: Paint = { mat: 'gravel', tint: '#a39c8c' },
  DOOR: Paint = { mat: 'paint', tint: '#4a4d4f' },
  DARK: Paint = { mat: 'stone', tint: '#34312e' },
  GRANITE: Paint = { mat: 'stone', tint: '#6f655a' },
  STEEL: Paint = { mat: 'metal', tint: '#6c5a4c' }

type Wall = { p: V2[]; z0: number; z1: number; r?: number; w?: number; closed?: boolean }
/** Heights count from the forecourt, 59.4 m. */
const WALLS: Wall[] = [
  // parking deck: towards the garage ramp and the river, then round the lower garden
  {
    p: [
      [52.4, 154.3],
      [62.4, 154.3],
      [79.7, 152.7],
      [79.1, 133.4],
      [86.4, 133],
      [88.2, 136.5],
    ],
    z0: -5.2,
    z1: 1,
    r: 1.2,
  },
  {
    p: [
      [60.2, 126.7],
      [78.8, 126.1],
      [78.6, 117.4],
      [75.9, 114.2],
      [70.8, 114.3],
    ],
    z0: -5,
    z1: 0.95,
    r: 1,
  },
  {
    p: [
      [70.6, 114.3],
      [70.6, 107.5],
      [68.2, 102.6],
      [63.6, 99.2],
      [57, 97.9],
    ],
    z0: -5,
    z1: -2.2,
    r: 2.5,
  },
  // the forecourt ends at the corner of the offices, the lawn lies 3.5 m lower
  {
    p: [
      [16.4, 89.4],
      [15.8, 80],
      [16.8, 75.6],
      [19.6, 72.4],
    ],
    z0: -5,
    z1: 0.3,
    r: 1.5,
  },
  // the bank beside the garage ramp
  {
    p: [
      [62.8, 154.4],
      [63, 166],
      [62.8, 178.5],
    ],
    z0: -5.4,
    z1: -1.9,
    r: 0.5,
  },
  // sunk bed beside the ramp, and the long one with its round head
  {
    p: [
      [45.1, 145.2],
      [52.3, 144.7],
      [52.6, 153.9],
      [51.3, 159.8],
      [45.9, 160.1],
    ],
    z0: -2.5,
    z1: 0.5,
    closed: true,
    r: 0.7,
  },
  {
    p: [
      [51.5, 160.3],
      [54.7, 160.3],
      [55.6, 180],
      [52.4, 183.4],
      [48.6, 182.4],
      [47.2, 180.2],
      [47.2, 177.6],
      [51.9, 177.2],
    ],
    z0: -4.5,
    z1: -0.25,
    closed: true,
    r: 0.9,
  },
  // parking bays
  {
    p: [
      [21.9, 144.6],
      [22.3, 170.4],
      [31.4, 169.8],
    ],
    z0: -1.5,
    z1: 0.75,
    r: 0.6,
  },
  {
    p: [
      [38.4, 168.7],
      [33.7, 169.1],
      [34.4, 184.3],
      [39.7, 184.2],
    ],
    z0: -2.5,
    z1: -0.1,
    r: 0.6,
  },
  {
    p: [
      [39.7, 184.6],
      [39.9, 190],
      [41.2, 193.2],
      [44.6, 196.3],
    ],
    z0: -3,
    z1: -0.95,
    r: 1.5,
  },
  {
    p: [
      [30, 161.4],
      [37.4, 160.7],
      [37.4, 152.2],
    ],
    z0: -1,
    z1: 0.6,
    r: 0.6,
  },
  // the light well in front of the offices
  {
    p: [
      [21.3, 201.8],
      [17.8, 202.1],
      [14, 147.5],
      [20.8, 146.9],
    ],
    z0: -2,
    z1: 0.55,
    r: 0.7,
  },
  // square bed in the middle of the deck
  {
    p: [
      [61.2, 135],
      [69.4, 135],
      [69.4, 143.9],
      [61.2, 143.9],
    ],
    z0: -0.5,
    z1: 0.75,
    closed: true,
    r: 0.3,
  },
]

export default landmark({
  title: 'LBS, forecourt walls and garden court',
  sources: [
    'Geobasis NRW: DOP, DGM1 and DOM1',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_LBS_--_2021_--_9804.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_LBS,_Wirbel_--_2017_--_9462.jpg',
  ],
  at: [0, 0],
  bearing: 180,
  z: 59.4,
  build({ fine }) {
    const out = new Part(),
      m = out.m
    for (const w of WALLS) coped(m, out.hit, w.p, w, WHITE, fine)
    // gravel in the square bed
    m.face(
      [
        [61.3, 135.1, 0.5],
        [69.3, 135.1, 0.5],
        [69.3, 143.8, 0.5],
        [61.3, 143.8, 0.5],
      ],
      STONE,
    )
    // two garage doors at the foot of the ramp
    const north = new Face([62.2, 154.46, -3.75], [0, 1, 0])
    for (const u of [0.35, 4]) {
      north.block(m, u, 0, u + 3.3, 2.7, 0, 0.04, DOOR)
      if (fine) for (let k = 1; k < 9; k++) north.block(m, u, k * 0.3, u + 3.3, k * 0.3 + 0.025, 0.04, 0.055, DARK)
    }
    // the deck keeps its level up to the wall: the terrain model sags there, because the garden court lies right behind it
    const deck: V2[] = [
      [59.4, 127.1],
      [76.4, 126.5],
      [76.4, 134.6],
      [59.4, 134.6],
    ]
    prism(m, deck, -0.6, 0.16, DECK)
    prism(out.hit, deck, -0.6, 0.16)
    // and slopes down to the park path between the ends of the two walls
    const apron: V2[] = [
      [126.4, -0.42],
      [127.5, -0.36],
      [128.5, -0.18],
      [129.5, -0.08],
      [130.5, -0.02],
      [131.5, 0],
      [132.5, -0.2],
      [133.6, -0.34],
    ]
    for (let i = 0; i + 1 < apron.length; i++) {
      const [[y0, z0], [y1, z1]] = [apron[i], apron[i + 1]],
        top: V3[] = [
          [76.4, y0, 0.16],
          [79.1, y0, z0],
          [79.1, y1, z1],
          [76.4, y1, 0.16],
        ]
      m.face(top, DECK)
      out.hit.face(top)
      m.face(
        [
          [79.1, y0, z0 - 1],
          [79.1, y1, z1 - 1],
          [79.1, y1, z1],
          [79.1, y0, z0],
        ],
        DECK,
      )
    }
    // open winding stair from the roof of the wing down to the garden court, with a light curved parapet
    const c: V2 = [63.1, 121.7],
      n = fine ? 26 : 10,
      turn = 6.6,
      at = (i: number, r: number, h: number): V3 => {
        const a = 2.75 - (i * turn) / n
        return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), 0 - (i * 4.2) / n + h]
      }
    m.paint(WHITE)
    for (let i = 0; i < n; i++) {
      m.face([at(i + 1, 1.75, -0.25), at(i, 1.75, -0.25), at(i, 1.75, 0.95), at(i + 1, 1.75, 0.95)])
      m.face([at(i, 1.65, -0.25), at(i + 1, 1.65, -0.25), at(i + 1, 1.65, 0.95), at(i, 1.65, 0.95)])
      for (const h of [-0.25, 0.95]) {
        const q = [at(i, 1.65, h), at(i + 1, 1.65, h), at(i + 1, 1.75, h), at(i, 1.75, h)]
        if (h < 0) q.reverse()
        m.face([q[0], q[1], q[2]])
        m.face([q[0], q[2], q[3]])
      }
    }
    if (fine) {
      for (let i = 0; i < n; i++) {
        const q = at(i + 0.5, 0.86, 0)
        box(m, [q[0], q[1], q[2] - 0.1], 1.5, 0.46, 0.09, 2.75 - ((i + 0.5) * turn) / n, WHITE, true)
      }
      tube(
        m,
        [
          [c[0], c[1], -4.3],
          [c[0], c[1], 1],
        ],
        0.09,
        8,
        STEEL,
      )
    }
    // the way from the roof of the wing to the first step
    box(m, [60.9, 122.4, -0.16], 1.9, 1.3, 0.16, 0, WHITE, true)
    box(out.hit, [c[0], c[1], -4.4], 2.6, 2.6, 5)
    // Empty plinth of the exhaust pipes on the forecourt.
    box(m, [32.7, 156.5, -0.3], 4.9, 4.9, 0.55, 0, WHITE)
    box(out.hit, [32.7, 156.5, -0.3], 4.9, 4.9, 0.55)
    // Empty plinth on the lawn: a granite border with a dark, polished slab in it. The lawn lies at 57.5 m there.
    box(m, [102.2, 90, -2.4], 8.9, 5.1, 0.6, -1.05, GRANITE)
    box(m, [102.2, 90, -1.82], 7.7, 4, 0.14, -1.05, DARK)
    box(out.hit, [102.2, 90, -2.4], 8.9, 5.1, 0.72, -1.05)
    return out
  },
})
