// The banks of the Aa and the brook: a low rubble wall that holds the slope of the Promenade along the eastern path, an edge of rough stones
// beside the western path, and the tree trunks that lie on the meadow. Heights along the walls are read from the official terrain model.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, random, tube } from '../../../../../kit/shapes.ts'

const STONES = ['#7c725f', '#6c6453', '#857a65', '#746a55', '#655f4e'],
  MOSS: Paint = { mat: 'rustic', tint: '#68674f' },
  CORE: Paint = { mat: 'stone', tint: '#4c473b' },
  TREAD: Paint = { mat: 'concrete', tint: '#8f8a80' },
  BARK: Paint = { mat: 'bark', tint: '#6f6656' },
  CUT: Paint = { mat: 'wood', tint: '#9c8765' }

/** x, y and the height of the path at the foot, metres above sea level. */
type Foot = [number, number, number]
const EAST: Foot[] = [
  [165.05, 67, 56.74],
  [163.95, 73, 56.64],
  [163.35, 79, 56.62],
  [162.9, 85, 56.65],
  [162.7, 91, 56.67],
  [161, 97, 56.75],
  [158.2, 103, 56.55],
  [155.15, 109, 56.6],
  [151.75, 115, 56.54],
  [148.3, 121, 56.44],
  [144.9, 127, 56.43],
  [141.5, 133, 56.45],
  [138.05, 139, 56.35],
  [134.65, 145, 56.31],
  [131.2, 151, 56.37],
  [127.8, 157, 56.36],
  [124.4, 163, 56.25],
  [120.95, 169, 56.33],
  [117.55, 175, 56.32],
  [114.1, 181, 56.23],
  [110.7, 187, 56.24],
  [107.3, 193, 56.35],
  [103.95, 199, 56.39],
  [100.55, 205, 56.32],
  [97.15, 211, 56.4],
  [94.9, 215, 56.4],
]
const WEST: Foot[] = [
  [134.55, 24, 54.96],
  [134.5, 30, 54.88],
  [134.35, 36, 54.84],
  [134, 42, 54.81],
  [133.6, 48, 54.6],
  [132.65, 54, 54.7],
  [131.7, 60, 54.66],
  [130.6, 66, 54.7],
  [129.25, 72, 54.55],
  [127.1, 78, 54.65],
  [124.3, 84, 54.93],
]
/** Trunks on the meadow by the brook: middle, height, length, thickness, direction. */
const TRUNKS: [number, number, number, number, number, number][] = [
  [212.6, 122.5, 54.15, 3.4, 0.27, 1.9],
  [215.4, 119, 54.12, 2.6, 0.23, 2.2],
  [221, 109.4, 54.13, 3.8, 0.3, 2.35],
  [223.6, 104.6, 54.18, 3.1, 0.25, 2.5],
  [236, 98.9, 54.11, 3.6, 0.27, 2.9],
]

/** Rough stones in courses along a foot line. The wall is `h` high; every stone turns and juts a little. */
function rubble(m: Mesh, hit: Mesh, line: Foot[], h: number, courses: number, seed: string, fine: boolean) {
  const rnd = random(seed)
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      turn = Math.atan2(b[1] - a[1], b[0] - a[0]),
      mid: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      low = Math.min(a[2], b[2])
    if (h > 0.4) box(hit, [mid[0], mid[1], low - 0.3], l + 0.1, 0.5, h + 0.35, turn)
    if (!fine) {
      box(m, [mid[0], mid[1], low - 0.3], l + 0.1, 0.45, h + 0.35, turn, { mat: 'stone', tint: STONES[0] })
      continue
    }
    box(m, [mid[0], mid[1], low - 0.3], l, 0.26, h + 0.22, turn, CORE)
    const ch = h / courses
    for (let c = 0; c < courses; c++)
      for (let s = -rnd() * 0.3; s < l - 0.15;) {
        const w = 0.2 + rnd() * rnd() * 0.55 + rnd() * 0.12,
          k = (s + w / 2) / l,
          z = a[2] + (b[2] - a[2]) * k + c * ch - (c ? 0.02 : 0.18),
          top = c === courses - 1
        box(
          m,
          [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, z],
          w - 0.03,
          0.36 + rnd() * 0.2,
          ch + (c ? 0 : 0.16) + (top ? rnd() * 0.12 - 0.05 : -0.02),
          turn + (rnd() - 0.5) * 0.16,
          top && rnd() < 0.4 ? MOSS : { mat: 'rustic', tint: rnd.pick(STONES) },
        )
        s += w
      }
  }
}

/** The two stairs of the Promenade: the middle of every tread in centimetres above sea level, as the terrain has it. The kit paints stairs flat. */
const STAIRS: { from: V2; to: V2; w: number; z: number[] }[] = [
  {
    from: [202.45, 58],
    to: [188.3, 56.4],
    w: 2.2,
    z: [
      5717, 5729, 5738, 5748, 5757, 5766, 5776, 5786, 5796, 5806, 5816, 5827, 5839, 5860, 5881, 5902, 5923, 5944, 5966, 5988, 6011, 6034,
      6056, 6079, 6100, 6122, 6144, 6166, 6187, 6200, 6209, 6218, 6227, 6235, 6242, 6244, 6245, 6247, 6248,
    ],
  },
  {
    from: [127.5, 220.4],
    to: [122, 217.45],
    w: 2.25,
    z: [5700, 5702, 5704, 5707, 5718, 5729, 5741, 5753, 5766, 5780, 5799, 5817, 5835, 5853, 5871, 5905, 5941],
  },
]
export default landmark({
  title: 'Banks of the Aa: rubble walls and tree trunks',
  sources: [
    'Geobasis NRW: DGM1 and DOP',
    'Mapillary, asdf, 15 March 2015 (eastern path)',
    'Mapillary, miguel_andrade, 25 November 2022 (meadow and brook)',
  ],
  at: [0, 0],
  bearing: 180,
  z: 0,
  build({ fine }) {
    const out = new Part(),
      m = out.m
    rubble(m, out.hit, EAST, 0.85, 4, 'aa-east', fine)
    rubble(m, out.hit, WEST, 0.24, 1, 'aa-west', fine)
    for (const [x, y, z, l, r, turn] of TRUNKS) {
      const c = (Math.cos(turn) * l) / 2,
        s = (Math.sin(turn) * l) / 2
      tube(
        m,
        [
          [x - c, y - s, z + r * 0.8],
          [x - c * 0.2, y - s * 0.2, z + r * 0.86],
          [x + c, y + s, z + r * 0.8],
        ],
        (i: number) => r * (1 - i * 0.07),
        fine ? 10 : 5,
        BARK,
        true,
      )
      if (fine)
        tube(
          m,
          [
            [x - c * 1.003, y - s * 1.003, z + r * 0.8],
            [x - c, y - s, z + r * 0.8],
          ],
          r * 0.86,
          10,
          CUT,
          true,
        )
      box(out.hit, [x, y, z], l, r * 1.7, r * 1.7, turn)
    }
    if (fine)
      for (const { from, to, w, z } of STAIRS) {
        const [dx, dy] = [to[0] - from[0], to[1] - from[1]],
          deep = Math.hypot(dx, dy) / z.length
        z.forEach((h, i) => {
          const k = (i + 0.5) / z.length
          box(m, [from[0] + dx * k, from[1] + dy * k, h / 100 - 0.2], deep - 0.012, w, 0.27, Math.atan2(dy, dx), TREAD)
        })
      }
    return out
  },
})
