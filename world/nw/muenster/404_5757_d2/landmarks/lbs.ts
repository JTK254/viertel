// The building society's offices of 1975: terraces on an 8 m grid, white bands with round corners, amber glass between them.
// Every storey is an outline of its own, read from the official surface model (1 m raster), so the steps are measured and not guessed.
// Works of art and the company's sign stay out (spec/RULES.md).
import { lump } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, prism, random } from '../../../../../kit/shapes.ts'
import { faces, round, skin, union, type Outline, type Rect, type Row, groups } from './rounded.ts'

const WHITE: Paint = { mat: 'paint', tint: '#dbdcd8' },
  JOINT: Paint = { mat: 'paint', tint: '#7c7f7e' },
  BRONZE: Paint = { mat: 'paint', tint: '#2c211b' },
  LOUVRE: Paint = { mat: 'paint', tint: '#26272a' },
  BASE: Paint = { mat: 'concrete', tint: '#bdbcb4' },
  ROOF: Paint = { mat: 'paving', tint: '#b9b8b1' },
  AMBER = ['#80552f', '#734a28', '#8c6038', '#674224', '#845a35'],
  FAR: Paint = { mat: 'lacquer', tint: '#6b4a2c' },
  LEAF: Paint = { mat: 'foliage', tint: '#36431f' },
  RED: Paint = { mat: 'foliage', tint: '#4d2a26' }

// Heights over the forecourt (59.4 m): the roofs lie at 63.7, 68.05, 72.35, 76.7, 81.0 and 85.3 m.
const FLOOR = [0, 4.3, 8.65, 12.95, 17.3, 21.6, 25.9]
/** Which part of the plan stands at least so many storeys high. u runs along the garden front, v into the building. */
const PLAN: Rect[][] = [
  [],
  [
    [24, -8, 56.1, 0],
    [0, 0, 56.1, 8],
    [-8, 8, 56.1, 16],
    [-16, 16, 56.1, 32.1],
    [-24, 32, 32.1, 40.1],
    [20, 40.1, 32.1, 44.2],
    [-24, 40, 8.1, 56],
    [-32, 56, 8.1, 88],
    [-48, 88, 8.1, 96.1],
    [-64, 96.1, -15.9, 104],
    [-72.2, 104, -15.9, 120],
    [-80.3, 120, -23.9, 136.2],
    [-15.9, 112.7, -12.7, 119.1],
    [-47.1, 84.7, -40.8, 88],
  ],
  [
    [24, -8, 41, 0],
    [7.5, 0, 56.1, 8],
    [-8, 8, 56.1, 16],
    [-16, 16, 56.1, 18],
    [-16, 18, 49, 32.1],
    [-16, 32, 32.1, 40.1],
    [-24, 40, 8.1, 64],
    [-32, 64, 8.1, 80],
    [-32, 80, 1, 88],
    [-48, 88, 1, 96.1],
    [-64, 96.1, -15.9, 104],
    [-72.2, 104, -15.9, 120],
    [-72.2, 120, -23.9, 128],
    [-64, 128, -32, 136.2],
  ],
  [
    [15.5, 0, 33, 8],
    [-8, 8, 49, 25],
    [-16, 24, 41, 32.1],
    [-16, 32, 25, 41],
    [-8, 41, 8.1, 48],
    [-24, 48, 8.1, 64],
    [-24, 64, 1, 72],
    [-32, 72, 1, 88],
    [-48, 88, 1, 96.1],
    [-64, 96.1, -15.9, 104],
    [-72.2, 104, -15.9, 120],
    [-72.2, 120, -32, 128],
    [-64, 128, -40, 136.2],
  ],
  [
    [-1, 16, 25, 41],
    [-24, 56, 1, 80],
    [-32, 80, 1, 88],
    [-48, 88, 1, 96.1],
    [-64, 96.1, -15.9, 112],
    [-72.2, 112, -15.9, 120],
    [-72.2, 120, -32, 128],
    [-64, 128, -48, 136.2],
  ],
  [
    [-24, 64, -7.5, 80],
    [-24, 80, 0.5, 88],
    [-48, 88, 0.5, 96.1],
    [-64, 96.1, -15.9, 120],
    [-57, 120, -32, 128],
  ],
  [
    [-48, 95.6, -23.9, 120.5],
    [-57, 95.6, -47, 113],
  ],
]
/** The band stands 0.95 m over the terrace behind it and hangs 1.6 m below; its lower edge curls back to the glass. */
const UP = 0.95,
  DOWN = 1.6,
  SET = 0.8,
  R = 0.45
const bandRows = (z: number, fine: boolean): Row[] => {
  const b = z - DOWN,
    t = z + UP
  if (!fine)
    return [
      [0, b, 1, 0],
      [0, t, 1, 0],
    ]
  return [
    [-SET - 0.1, b, 0, -1],
    [-R, b, 0, -1],
    [-R + R * 0.5, b + R * 0.134, 0.5, -0.866],
    [-R + R * 0.866, b + R * 0.5, 0.866, -0.5],
    [0, b + R, 1, 0],
    [0, t - 0.12, 1, 0],
    [-0.035, t - 0.035, 1, 1],
    [-0.12, t, 0, 1],
    [-0.38, t, 0, 1],
  ]
}

/** One storey: the strip of glass from z0 up, and the band above it at z. */
function storey(out: Part, o: Outline, z0: number, z: number, terrace: boolean, fine: boolean, seed: string) {
  const m = out.m,
    rnd = random(seed),
    top = z - DOWN + 0.06
  skin(m, o, bandRows(z, fine), WHITE)
  if (!fine) {
    for (const { f, w } of faces(o)) f.panel(m, -0.3, z0, w + 0.3, top, -0.3, FAR)
    return
  }
  if (terrace)
    skin(
      m,
      o,
      [
        [-0.38, z + UP, -1, 0],
        [-0.38, z - 0.05, -1, 0],
      ],
      WHITE,
    )
  // round the corners there is no glass but dark sheet metal
  for (const bend of o.bends)
    skin(
      m,
      { pts: bend, closed: false },
      [
        [-SET + 0.05, z0, 1, 0],
        [-SET + 0.05, top, 1, 0],
      ],
      BRONZE,
    )
  for (const { f, w } of faces(o)) {
    const n = Math.max(1, Math.round(w / 0.8)),
      step = w / n
    f.block(m, 0, z0, w, z0 + 0.1, -SET, -SET + 0.1, BRONZE)
    f.block(m, 0, top - 0.12, w, top, -SET, -SET + 0.1, BRONZE)
    for (let i = 0; i < n; i++) {
      // a dark panel hides the column at every module and beside the corners
      const dark = w > 2.5 && (i === 0 || i === n - 1 || i % 10 === 5)
      f.panel(m, i * step, z0, (i + 1) * step, top, dark ? -SET + 0.05 : -SET, dark ? BRONZE : { mat: 'lacquer', tint: rnd.pick(AMBER) })
      if (i) f.block(m, i * step - 0.035, z0, i * step + 0.035, top, -SET, -SET + 0.13, BRONZE)
    }
    // the panels of the band are 1.6 m wide
    const k = Math.max(1, Math.round(w / 1.6))
    m.paint(JOINT)
    for (let i = 0; i <= k; i++) {
      const u = Math.min(w - 0.012, Math.max(0.012, (i * w) / k)),
        b = z - DOWN,
        g = (a: [number, number], c: [number, number]) =>
          m.face([f.at(u - 0.012, a[1], a[0]), f.at(u + 0.012, a[1], a[0]), f.at(u + 0.012, c[1], c[0]), f.at(u - 0.012, c[1], c[0])])
      g([0.006, b + R], [0.006, z + UP - 0.1])
      g([-R * 0.134 + 0.007, b + R * 0.5 - 0.004], [0.006, b + R])
    }
  }
}

/** Rooms for lifts and machines on the roofs, closed and white. */
function closed(out: Part, r: Rect, z0: number, z1: number, fine: boolean) {
  const o = round(union([r]), 0.6, true, fine ? 4 : 1)
  skin(
    out.m,
    o,
    [
      [0, z0, 1, 0],
      [0, z1 - 0.1, 1, 0],
      [-0.1, z1, 0, 1],
      [-0.4, z1, 0, 1],
    ],
    WHITE,
  )
  out.m.face(
    round(union([r]), 0.6, true, 1).pts.map(q => [q.x - q.nx * 0.35, q.y - q.ny * 0.35, z1 - 0.06]),
    ROOF,
  )
  if (fine)
    for (const { f, w } of faces(o))
      for (let i = 1, k = Math.round(w / 1.6); i < k; i++)
        f.panel(out.m, (i * w) / k - 0.012, z0, (i * w) / k + 0.012, z1 - 0.1, 0.006, JOINT)
}

export default landmark({
  title: 'LBS, Himmelreichallee',
  sources: [
    'Geobasis NRW: LoD2 DENW49AL00009OQc, DOM1 and DGM1 for every storey, DOP',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_LBS_--_2021_--_9803.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_LBS_--_2021_--_9804.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_LBS_--_2021_--_9806.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_LBS,_Wirbel_--_2017_--_9458.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_LBS,_Wasser-Plastik_--_2017_--_9457.jpg',
  ],
  at: [0, 0],
  bearing: 180, // local axes are those of the block; the house itself is turned below
  z: 59.4,
  build({ fine }) {
    const out = new Part(),
      house = new Part(),
      m = house.m,
      rings: V2[][][] = PLAN.map(r => groups(r).map(union))
    for (let k = 1; k <= 6; k++)
      for (const [i, ring] of rings[k].entries()) {
        storey(
          house,
          round(ring, fine ? 1.3 : 0.01, true, fine ? 5 : 1),
          k === 1 ? -0.3 : FLOOR[k - 1],
          FLOOR[k],
          true,
          fine,
          `lbs-${k}-${i}`,
        )
        m.face(
          ring.map(q => [q[0], q[1], FLOOR[k]]),
          ROOF,
        )
        if (k < 5) prism(house.hit, ring, k === 1 ? -5.2 : FLOOR[k - 1], FLOOR[k])
      }
    // Towards the park the ground lies 4.5 m lower. One more storey looks out there, with a wing along the garden court.
    const low: V2[] = [
      [24, 0],
      [24, -8],
      [56.1, -8],
      [56.1, 7.4],
      [65, 7.4],
      [65, 32.1],
      [56.1, 32.1],
    ]
    storey(house, round(low, fine ? 1.3 : 0.01, false, fine ? 5 : 1), -4.7, 0, false, fine, 'lbs-0')
    m.face(
      [
        [56.1, 7.4, 0],
        [65, 7.4, 0],
        [65, 32.1, 0],
        [56.1, 32.1, 0],
      ],
      ROOF,
    )
    box(house.hit, [60.55, 19.75, -5.2], 8.9, 24.7, 6.1)
    // Towards Himmelreichallee it falls away by up to three metres: a plain concrete base.
    const west: V2[] = [
      [-23.9, 136.2],
      [-80.3, 136.2],
      [-80.3, 120],
      [-72.2, 120],
      [-72.2, 104],
      [-64, 104],
      [-64, 96.1],
      [-48, 96.1],
    ]
    for (const { f, w } of faces(round(west, 0.01, false, 1))) f.panel(m, 0, -4.4, w, 0.06, 0, BASE)
    m.face(
      [
        [-80.3, 119.9, 0.06],
        [-23.9, 119.9, 0.06],
        [-23.9, 136.2, 0.06],
        [-80.3, 136.2, 0.06],
      ],
      BASE,
    )
    m.face(
      [
        [-72.2, 96.1, 0.06],
        [-48, 96.1, 0.06],
        [-48, 119.9, 0.06],
        [-72.2, 119.9, 0.06],
      ],
      BASE,
    )
    closed(house, [16, 0.6, 32.6, 16], FLOOR[3], 14.05, fine)
    closed(house, [7.5, 16, 25, 33.5], FLOOR[4], 20.1, fine)
    closed(house, [11.5, 24, 24.5, 33.5], 20.1, 24.4, fine)
    // Machines on the highest roof stand behind dark slats, with white corners towards park and street.
    const plant = union([[-57, 95.6, -31.5, 112.6]]),
      p = round(plant, 1.2, true, fine ? 5 : 1),
      z0 = FLOOR[6],
      z1 = 35.2,
      slats: Row[] = []
    if (fine)
      for (let z = z0; z < z1 - 0.1; z += 0.31)
        slats.push([0, z, 1, -0.3], [0.11, z + 0.05, 1, 0.2], [0.11, z + 0.09, 1, 0.8], [0, z + 0.3, 1, 0.5])
    else slats.push([0, z0, 1, 0], [0, z1, 1, 0])
    skin(m, p, slats, LOUVRE)
    m.face(
      plant.map(q => [q[0], q[1], z1 - 0.15]),
      ROOF,
    )
    for (const c of [
      [
        [-40, 95.6],
        [-31.5, 95.6],
        [-31.5, 104.5],
      ],
      [
        [-57, 104],
        [-57, 95.6],
        [-49.5, 95.6],
      ],
    ] as V2[][]) {
      const o = round(c, 1.25, false, fine ? 5 : 1)
      skin(
        m,
        o,
        [
          [0.2, z0, 1, 0],
          [0.2, z1 - 1.1, 1, 0],
          [0, z1 - 1.05, 0, 1],
        ],
        WHITE,
      )
      if (fine)
        for (const { f, w } of faces(o)) {
          for (let u = 1.6; u < w; u += 1.6) f.panel(m, u - 0.012, z0, u + 0.012, z1 - 1.1, 0.207, JOINT)
          for (const z of [z0 + 2.7, z0 + 5.4]) f.panel(m, 0, z - 0.012, w, z + 0.012, 0.207, JOINT)
        }
    }
    // Hedges and small red maples grow on the terraces towards the park.
    if (fine) {
      const rnd = random('lbs-green')
      // clipped bushes in rows along the parapets
      for (const [u0, v0, u1, v1, z] of [
        [27, -6.7, 39.5, -6.7, FLOOR[2]],
        [42.6, -6.7, 54.4, -6.7, FLOOR[1]],
        [44.6, 1, 44.6, 7, FLOOR[2]],
      ]) {
        const n = Math.round(Math.hypot(u1 - u0, v1 - v0) / 1.15)
        for (let i = 0; i <= n; i++)
          lump(
            m,
            [u0 + ((u1 - u0) * i) / n, v0 + ((v1 - v0) * i) / n, z + 0.72],
            0.8 + rnd() * 0.16,
            LEAF,
            0.95,
            1 + Math.floor(rnd() * 90),
            8,
          )
      }
      for (const [u, v, z, r, red] of [
        [37.5, 3.4, FLOOR[2], 1.9, 1],
        [35, 4.2, FLOOR[2], 1.2, 1],
        [11, 3.6, FLOOR[2], 1.2, 0],
        [12.8, 4.4, FLOOR[2], 1.3, 0],
        [45.5, 12, FLOOR[3], 1.2, 0],
        [43.8, 18, FLOOR[3], 1.3, 1],
        [4, 50, FLOOR[3], 1.2, 0],
        [4.4, 58, FLOOR[3], 1.4, 1],
      ])
        lump(m, [u, v, z + r * 0.85], r, red ? RED : LEAF, 0.95, 1 + Math.floor(rnd() * 90), 9)
    }
    out.put(house, [-6.87, 99.68, 0], (-4.21 * Math.PI) / 180)
    return out
  },
})
