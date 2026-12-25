// Things the kit has not got: the round stone basins on Aegidiikirchplatz, and the street lamp of this quarter, a dark
// post with two upright glass cylinders on a short arm.
//
// Basins: place and size from the aerial picture, shape from the photo of the square (all six are dry or nearly so).
// Lamps: shape from street pictures; places from the survey's lamps along Aegidiistraße and from the photo of the square.
// Ground heights: official terrain model. The white net round a planted bed is a work of art and is left out.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, facing, lathe, tube } from '../../../../../kit/shapes.ts'

/** x, y, bearing of the arm, ground above sea level */
const LAMPS: [number, number, number, number][] = [
  [36.2, 86.9, 38, 56.67],
  [64, 106, 38, 57],
  [76.4, 137.5, 41, 57.49],
  [104.9, 155.1, 41, 57.81],
  [118.5, 185.7, 41, 58.24],
  [138.3, 198.8, 41, 58.72],
  [155.5, 232.5, 41, 59.09],
  [178, 240.9, 133, 59.19],
  [244.1, 170.2, 37, 60.37],
  [223.6, 190.8, 37, 60.24],
]
/** x, y, outer radius, height above sea level: 5 cm below the highest ground at the rim, so that the rim shows all round. */
const BASINS: [number, number, number, number][] = [
  [227.3, 184.3, 2.2, 60.29],
  [239.7, 184.6, 3, 60.31],
  [231.5, 189.5, 1.4, 60.28],
  [246.9, 186.7, 1.5, 60.34],
  [245, 178.2, 2.2, 60.3],
]
/** Thin steel posts along two kerbs, x, y, ground: Breite Gasse every 3 m, Aegidiistraße 51 to 53 every 2.5 m. The rows and the look come
 *  from photos of 2008 and 2019, the kerb from the survey; the spacing is read off the photos, good to about 0.3 m. */
const POSTS: [number, number, number][] = [
  [201.89, 123.09, 59.68],
  [204.42, 121.47, 59.71],
  [206.95, 119.86, 59.77],
  [209.47, 118.24, 59.78],
  [212, 116.63, 59.79],
  [214.53, 115.02, 59.89],
  [217.06, 113.4, 59.93],
  [219.59, 111.79, 59.94],
  [222.12, 110.18, 60],
  [224.65, 108.56, 60.01],
  [227.18, 106.95, 60.06],
  [229.71, 105.33, 60.06],
  [232.23, 103.72, 60.11],
  [234.76, 102.11, 60.14],
  [237.29, 100.49, 60.16],
  [239.82, 98.88, 60.23],
  [242.35, 97.26, 60.24],
  [244.88, 95.65, 60.28],
  [38.39, 89.74, 56.76],
  [39.88, 91.75, 56.76],
  [41.38, 93.75, 56.82],
  [42.87, 95.76, 56.84],
  [45.86, 99.77, 56.88],
  [47.35, 101.77, 56.95],
  [48.84, 103.78, 56.93],
  [50.34, 105.78, 56.95],
  [51.83, 107.79, 56.97],
  [53.46, 109.81, 57.01],
]
const AT = [150, 150] as const,
  Z = 59,
  POST: Paint = { mat: 'paint', tint: '#3b3e40' },
  RIM: Paint = { mat: 'stone', tint: '#b9b19c' },
  DISH: Paint = { mat: 'stone', tint: '#6b665a' }

function lamp(fine: boolean) {
  const p = new Part(),
    m = p.m,
    n = fine ? 12 : 5
  lathe(
    m,
    [0, 0, -0.3],
    [
      [0.085, 0],
      [0.085, 1.4],
      [0.06, 1.45],
      [0.055, 4.25],
    ],
    n,
    POST,
  )
  box(m, [0, 0, 3.88], 0.95, 0.09, 0.13, 0, POST, true)
  for (const s of [-1, 1]) {
    const at = (z: number): [number, number, number] => [s * 0.42, 0, z]
    lathe(
      m,
      at(3.86),
      [
        [0, 0],
        [0.1, 0],
        [0.14, 0.06],
        [0.14, 0.17],
        [0, 0.17],
      ],
      n,
      POST,
    )
    lathe(
      m,
      at(4.03),
      [
        [0.125, 0],
        [0.125, 0.52],
      ],
      n,
      { mat: 'glow', tint: '#d3d2c8', k: 0.6 },
    )
    lathe(
      m,
      at(4.55),
      [
        [0.135, 0],
        [0.135, 0.1],
        [0.06, 0.13],
        [0, 0.13],
      ],
      n,
      POST,
    )
    if (fine) {
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2
        tube(
          m,
          [
            [s * 0.42 + 0.13 * Math.cos(a), 0.13 * Math.sin(a), 4.02],
            [s * 0.42 + 0.13 * Math.cos(a), 0.13 * Math.sin(a), 4.56],
          ],
          0.007,
          4,
          POST,
        )
      }
    }
  }
  box(p.hit, [0, 0, -0.3], 0.18, 0.18, 4.3)
  return p
}
function basin(r: number, fine: boolean) {
  const p = new Part(),
    n = fine ? 40 : 12,
    w = Math.min(0.62, r * 0.32),
    ring: V2[] = [
      [r + 0.02, -0.3],
      [r + 0.02, 0.1],
      [r, 0.13],
      [r - w, 0.17],
      [r - w - 0.04, 0.13],
      [r - w - 0.06, -0.02],
    ]
  lathe(p.m, [0, 0, 0], ring, n, RIM)
  lathe(
    p.m,
    [0, 0, 0],
    [
      [r - w - 0.05, -0.0],
      [r * 0.4, 0.035],
      [0, 0.03],
    ],
    n,
    DISH,
  )
  if (fine) {
    // the round nozzle in the middle and the small spout stone at the rim that every basin has
    lathe(
      p.m,
      [0, 0, 0.02],
      [
        [0.16, 0],
        [0.16, 0.05],
        [0.05, 0.07],
        [0, 0.07],
      ],
      12,
      { mat: 'metal', tint: '#585c5a' },
    )
    box(p.m, [0, r - 0.1, -0.1], 0.5, 0.45, 0.32, 0, RIM)
  }
  lathe(
    p.hit,
    [0, 0, 0],
    [
      [r, -0.3],
      [r, 0.14],
      [0, 0.14],
    ],
    10,
  )
  return p
}
export default landmark({
  title: 'Aegidiikirchplatz, basins, lamps and posts',
  sources: [
    'Geobasis NRW: DOP and DGM, dl-de/zero-2-0',
    'https://commons.wikimedia.org/wiki/File:Münster,_Aegidiikirche_--_2016_--_2387.jpg',
    'https://www.mapillary.com/app/?pKey=3940701522691354, mpw, 5 August 2016, CC BY-SA 4.0',
    'https://commons.wikimedia.org/wiki/File:Münster_(15770479173).jpg',
    'https://commons.wikimedia.org/wiki/File:Aegidiistraße,_1,_Mitte,_Münster.jpg',
  ],
  at: [AT[0], AT[1]],
  bearing: 180,
  z: Z,
  build({ fine }) {
    const out = new Part(),
      l = lamp(fine)
    for (const [x, y, b, z] of LAMPS) out.put(l, [x - AT[0], y - AT[1], z - Z], facing(b + 90))
    const post = new Part()
    lathe(
      post.m,
      [0, 0, -0.2],
      [
        [0.038, 0],
        [0.038, 1.14],
        [0, 1.16],
      ],
      fine ? 8 : 3,
      { mat: 'metal', tint: '#6d7172' },
    )
    box(post.hit, [0, 0, -0.2], 0.1, 0.1, 1.15)
    if (fine) for (const [x, y, z] of POSTS) out.put(post, [x - AT[0], y - AT[1], z - Z])
    for (const [x, y, r, z] of BASINS) out.put(basin(r, fine), [x - AT[0], y - AT[1], z - Z + 0.02])
    return out
  },
})
