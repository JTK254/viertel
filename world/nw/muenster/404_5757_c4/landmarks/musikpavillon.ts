// The bandstand of the palace garden: eight sides, five of them boarded up, three open towards the gravel where people listen.
// A small landmark, good to read before you write your own. Seen from the audience: front at −y, z = 0 on the ground.
import { band, front, IRON, lump, wall } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'

const WHITE: Paint = { mat: 'plaster', tint: '#e8e4d8' },
  CREAM: Paint = { mat: 'paint', tint: '#dccfa6' },
  OLIVE: Paint = { mat: 'paint', tint: '#7d7662' },
  PLINTH: Paint = { mat: 'plaster', tint: '#5d5b57' }
const SLATE: Paint = { mat: 'roof-slate', tint: '#3b3d44' },
  DARK: Paint = { mat: 'paint', tint: '#26282b' },
  VINE: Paint = { mat: 'foliage', tint: '#46562a' }
// Outline of the roof as surveyed (front, right, back, left), and the walls 0.8 m further in. Counter-clockwise.
const EAVES: V2[] = [
  [-3.1, -6],
  [3.1, -6],
  [5.65, -3.4],
  [5.65, 3.5],
  [3.1, 6.05],
  [-3.1, 6.05],
  [-5.65, 3.5],
  [-5.65, -3.4],
]
const WALLS: V2[] = [
  [-2.75, -5.2],
  [2.75, -5.2],
  [4.88, -3.05],
  [4.88, 3.12],
  [2.75, 5.25],
  [-2.75, 5.25],
  [-4.88, 3.12],
  [-4.88, -3.05],
]
const STAGE = 1.3,
  LINTEL = 5.25,
  EAVE = 6.23,
  TOP = 10.2

/** A pair of closed shutters, 0.95 × 2.5 m. */
function shutters(fine: boolean): Part {
  const p = new Part(),
    f = front()
  f.block(p.m, -0.5, 0, 0.5, 2.5, 0, 0.05, { mat: 'paint', tint: '#e2dfd2' })
  if (fine)
    for (const s of [-1, 1])
      for (let i = 0; i < 22; i++)
        f.block(p.m, s * 0.245 - 0.18, 0.12 + i * 0.104, s * 0.245 + 0.18, 0.18 + i * 0.104, 0.05, 0.075, { mat: 'paint', tint: '#3b443f' })
  return p
}

export default landmark({
  title: 'Musikpavillon im Schlossgarten',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Schlossgarten_Pavillon_A_IMG_2995.jpg',
    'https://commons.wikimedia.org/wiki/File:Schlossgarten_Pavillon_B_IMG_2994.jpg',
    'aerial picture, Geobasis NRW',
  ],
  at: [75.5, 223.3],
  bearing: 49.5,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      r = random('musikpavillon'),
      n = WALLS.length,
      side = (i: number) => [WALLS[i], WALLS[(i + 1) % n]] as const,
      shut = shutters(fine)
    prism(m, WALLS, 0, STAGE, PLINTH, { mat: 'wood', tint: '#8d8472' })
    sweep(
      m,
      WALLS,
      [
        [0, -0.1],
        [0.07, -0.08],
        [0.07, 0],
        [0, 0.02],
      ],
      STAGE,
      { mat: 'concrete', tint: '#8f8b83' },
      true,
    )
    for (let i = 2; i < 7; i++) {
      // the boarded sides: white outside, cream boards inside
      const [a, b] = side(i),
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        f = wall(out, a, b, STAGE, LINTEL, WHITE, [], fine)
      if (i === 2 || i === 6) out.on(f, shut, L / 2, STAGE + 0.75)
      const back = new Face([b[0] - f.n[0] * 0.16, b[1] - f.n[1] * 0.16, 0], [-f.n[0], -f.n[1], 0])
      m.face([back.at(0, STAGE), back.at(L, STAGE), back.at(L, LINTEL), back.at(0, LINTEL)], CREAM)
      if (fine) for (let u = 0.3; u < L; u += 0.42) back.block(m, u - 0.025, STAGE, u + 0.025, LINTEL, 0, 0.025, CREAM)
      const h = f.at(L / 2, 0, -0.1)
      box(out.hit, [h[0], h[1], STAGE], L, 0.25, 5, Math.atan2(f.t[1], f.t[0]))
    }
    for (const i of [2, 7]) box(m, [WALLS[i][0], WALLS[i][1], STAGE], 0.36, 0.36, LINTEL - STAGE, 0.4 * (i === 2 ? 1 : -1), WHITE) // the boards end in square posts
    for (const i of [0, 1]) {
      // two round columns, overgrown
      const [x, y] = WALLS[i]
      lathe(
        m,
        [x, y + 0.12, STAGE],
        [
          [0.2, 0],
          [0.2, 0.08],
          [0.155, 0.14],
          [0.14, 3.7],
          [0.19, 3.8],
          [0.19, LINTEL - STAGE],
        ],
        fine ? 14 : 6,
        WHITE,
      )
      prism(
        out.hit,
        [
          [x - 0.2, y - 0.1],
          [x + 0.2, y - 0.1],
          [x + 0.2, y + 0.3],
          [x - 0.2, y + 0.3],
        ],
        0,
        LINTEL,
      )
      if (fine)
        for (let k = 0; k < 4; k++) {
          // woody stems wind up the column, leaves sit along them
          const turn = r.range(0, 6.283),
            wind = r.range(-1.5, 1.5),
            top = r.range(3.6, 5),
            at = (z: number): V3 => {
              const a = turn + (z / 5) * wind * 3.1,
                d = z < STAGE ? 0.24 : 0.17
              return [x + Math.cos(a) * d, y + 0.12 - (z < STAGE ? 0.14 : 0) + Math.sin(a) * d * (z < STAGE ? 0.5 : 1), z]
            }
          tube(
            m,
            Array.from({ length: 15 }, (_, i) => at((i / 14) * top)),
            i => 0.026 - i * 0.0012,
            5,
            { mat: 'bark', tint: '#6b5238' },
          )
          for (let z = 0.15; z < top; z += r.range(0.05, 0.13)) {
            const q = at(z)
            lump(
              m,
              [q[0] + r.range(-0.05, 0.05), q[1] + r.range(-0.05, 0.05), q[2]],
              r.range(0.045, 0.115),
              VINE,
              1.4,
              Math.floor(r() * 999),
              5,
            )
          }
        }
    }
    // ceiling, architrave, and the wide eaves
    m.face(
      [...WALLS].reverse().map(([x, y]): V3 => [x, y, LINTEL]),
      CREAM,
    )
    if (fine)
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2
        tube(
          m,
          [
            [Math.cos(a) * 0.3, Math.sin(a) * 0.3, LINTEL - 0.01],
            [Math.cos(a) * 4.6, Math.sin(a) * 4.6, LINTEL - 0.01],
          ],
          0.022,
          4,
          CREAM,
        )
      }
    sweep(
      m,
      WALLS,
      [
        [0, 0],
        [0.1, 0],
        [0.1, 0.55],
        [0.16, 0.6],
        [0.16, 0.66],
      ],
      LINTEL,
      OLIVE,
      true,
    )
    sweep(
      m,
      WALLS,
      [
        [0.12, 0.64],
        [0.72, 0.84],
        [0.78, 0.84],
        [0.78, 0.98],
      ],
      LINTEL,
      { mat: 'paint', tint: '#cfc7ae' },
      true,
    )
    // slate tent, a little flatter at its edge
    const ring = (k: number, z: number) => EAVES.map(([x, y]): V3 => [x * k, y * k, z]),
      low = ring(1, EAVE),
      mid = ring(0.78, 7),
      tip: V3 = [0, 0, TOP]
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      m.face([low[i], low[j], mid[j], mid[i]], SLATE)
      m.face([mid[i], mid[j], tip], SLATE)
      if (fine) tube(m, [low[i], mid[i], tip], 0.045, 5, DARK)
    }
    lathe(
      m,
      [0, 0, TOP - 0.15],
      [
        [0.3, 0],
        [0.2, 0.22],
        [0.09, 0.3],
        [0.09, 0.52],
        [0.2, 0.62],
        [0.24, 0.86],
        [0.1, 0.95],
        [0, 1],
      ],
      fine ? 12 : 5,
      { mat: 'copper', tint: '#4d6f66' },
    )
    prism(out.hit, WALLS, 0, STAGE)
    if (!fine) return out
    sweep(
      m,
      EAVES,
      [
        [0, 0],
        [0.02, -0.1],
        [0.12, -0.1],
        [0.14, 0],
      ],
      EAVE + 0.02,
      DARK,
      true,
    )
    const pipe = WALLS[7]
    tube(
      m,
      [
        [pipe[0] - 0.75, pipe[1] - 0.4, EAVE - 0.1],
        [pipe[0] - 0.24, pipe[1] - 0.14, LINTEL + 0.1],
        [pipe[0] - 0.24, pipe[1] - 0.14, 0.1],
      ],
      0.045,
      7,
      { mat: 'paint', tint: '#5b3d2e' },
    )
    for (const i of [7, 0, 1]) {
      // iron railing and cellar grilles on the open sides
      const [a, b] = side(i),
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]),
        P = (u: number, z: number) => f.at(u, z, -0.12),
        k = Math.round(L / 0.55)
      for (const z of [STAGE + 0.12, STAGE + 0.72]) tube(m, [P(0.15, z), P(L - 0.15, z)], 0.018, 6, IRON)
      for (let q = 1; q < k; q++) {
        tube(m, [P((q / k) * L, STAGE), P((q / k) * L, STAGE + 0.72)], 0.013, 5, IRON)
        band(m, new Face(P((q / k) * L, STAGE + 0.5), f.n, f.t), 0.12, 0.14, 0.06, 0.012, 0.012, IRON)
      }
      f.block(m, L / 2 - 0.5, 0.42, L / 2 + 0.5, 0.82, 0, 0.03, { mat: 'concrete', tint: '#77746d' })
      f.panel(m, L / 2 - 0.43, 0.48, L / 2 + 0.43, 0.76, 0.035, DARK)
      for (let q = 0; q < 6; q++)
        f.block(m, L / 2 - 0.36 + q * 0.144 - 0.012, 0.48, L / 2 - 0.36 + q * 0.144 + 0.012, 0.76, 0.035, 0.05, IRON)
    }
    return out
  },
})
