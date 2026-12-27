// The two railings along the moat side of the block and the bin at the path to the moat. The kit knows only one dark
// railing with square posts. Here the footway of the Promenade is lined by knee-high cast-iron bollards with one tube
// through their heads, and the slope below Am Kanonengraben by a plain pale tube railing.
import { landmark, Part, type Context } from '../../../../../kit/landmark.ts'
import { type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, tube } from '../../../../../kit/shapes.ts'

const IRON: Paint = { mat: 'paint', tint: '#3b3532' },
  PALE: Paint = { mat: 'paint', tint: '#b9b0a0' },
  RED: Paint = { mat: 'paint', tint: '#7e1f24' }

/** Posts beside the footway: x and y in the block, and the height of the ground there above the sea. The first five are
 *  measured in the photo, about 2.1 m apart; the others go on at that distance on the footway's side of the limes. */
const LOW: V3[][] = [
  [
    [178.15, 144.24, 60.93],
    [179.15, 144.13, 60.94],
    [181.09, 143.44, 60.94],
    [183.12, 142.75, 60.95],
    [185.36, 141.97, 60.96],
    [187.36, 141.2, 60.94],
    [189.35, 140.42, 60.94],
    [191.35, 139.65, 60.95],
    [193.47, 138.97, 60.94],
    [195.58, 138.28, 60.97],
    [197.7, 137.6, 61.01],
    [199.87, 136.82, 60.94],
    [202.03, 136.03, 60.93],
    [204.2, 135.25, 60.92],
    [205.99, 134.64, 60.9],
    [207.77, 134.03, 60.92],
    [209.56, 133.41, 60.92],
    [211.35, 132.8, 60.92],
    [213.53, 132.03, 60.94],
    [215.72, 131.27, 60.93],
    [217.9, 130.5, 60.92],
    [220.1, 129.67, 60.9],
    [222.3, 128.83, 60.9],
    [224.5, 128, 60.89],
    [226.53, 127.3, 60.89],
    [228.57, 126.6, 60.9],
    [230.6, 125.9, 60.9],
  ],
  [
    [172.35, 143.8, 60.71],
    [173.7, 145.95, 60.96],
    [171.8, 146.9, 60.98],
    [169.65, 147.65, 60.99],
    [167.5, 148.4, 60.97],
    [165.35, 149.15, 60.95],
    [163.17, 149.93, 60.96],
    [160.98, 150.72, 60.96],
    [158.8, 151.5, 60.97],
    [156.73, 152.3, 60.97],
    [154.67, 153.1, 60.95],
    [152.6, 153.9, 60.96],
  ],
]
/** Posts at the top of the slope, on the line of the aerial picture. */
const BANK: V3[] = [
  [147.6, 119.9, 58.31],
  [145.66, 119.57, 58.26],
  [143.71, 119.24, 58.18],
  [141.77, 118.91, 58.17],
  [139.83, 118.59, 58.16],
  [137.89, 118.26, 58.18],
  [135.94, 117.93, 58.15],
  [134, 117.6, 58.2],
  [132.08, 117.29, 58.18],
  [130.17, 116.98, 58.15],
  [128.25, 116.67, 58.12],
  [126.33, 116.37, 58.09],
  [124.42, 116.06, 58.21],
  [122.5, 115.75, 58.1],
  [120.58, 115.44, 58.05],
  [118.67, 115.13, 58.04],
  [116.75, 114.83, 58.01],
  [114.83, 114.52, 58],
  [112.92, 114.21, 58.02],
  [111, 113.9, 58.03],
  [109.06, 113.57, 57.97],
  [107.11, 113.23, 57.94],
  [105.17, 112.9, 57.95],
  [103.22, 112.57, 57.93],
  [101.28, 112.23, 57.89],
  [99.33, 111.9, 57.89],
  [97.39, 111.57, 57.79],
  [95.44, 111.23, 57.73],
  [93.5, 110.9, 57.69],
  [91.72, 110.43, 57.79],
  [89.95, 109.95, 57.85],
  [88.18, 109.47, 57.82],
  [86.4, 109, 57.77],
  [84.44, 108.29, 57.83],
  [82.48, 107.58, 57.81],
  [80.51, 106.86, 57.8],
  [78.55, 106.15, 57.87],
  [76.59, 105.44, 57.73],
  [74.62, 104.72, 57.68],
  [72.66, 104.01, 57.76],
  [70.7, 103.3, 57.67],
  [68.87, 102.51, 57.8],
  [67.03, 101.72, 57.86],
  [65.2, 100.93, 57.76],
  [63.37, 100.14, 57.81],
  [61.53, 99.36, 57.69],
  [59.7, 98.57, 57.73],
  [57.87, 97.78, 57.84],
  [56.03, 96.99, 57.8],
  [54.2, 96.2, 57.88],
  [52.37, 95.41, 57.96],
  [50.53, 94.62, 57.85],
  [48.7, 93.83, 57.83],
  [46.87, 93.04, 57.78],
  [45.03, 92.26, 57.88],
  [43.2, 91.47, 57.81],
  [41.37, 90.68, 57.76],
  [39.53, 89.89, 57.79],
  [37.7, 89.1, 57.7],
  [35.94, 88.28, 57.82],
  [34.17, 87.46, 57.78],
  [32.41, 86.64, 57.84],
  [30.64, 85.81, 57.9],
  [28.88, 84.99, 57.86],
  [27.11, 84.17, 57.97],
  [25.35, 83.35, 58.02],
  [23.59, 82.53, 58.09],
  [21.82, 81.71, 58.08],
  [20.06, 80.89, 57.95],
  [18.29, 80.06, 57.97],
  [16.53, 79.24, 57.96],
  [14.76, 78.42, 58.14],
  [13, 77.6, 58.23],
]
/** The bin on its post. */
const BIN: V3 = [177.5, 142.85, 60.81]
const ZERO = 58

/** Turned bollard: flared foot, slim cone, ring at the neck, round head. */
const TURNED: V2[] = [
  [0.075, -0.15],
  [0.075, 0.025],
  [0.058, 0.055],
  [0.05, 0.075],
  [0.037, 0.31],
  [0.05, 0.325],
  [0.05, 0.345],
  [0.038, 0.36],
  [0.052, 0.385],
  [0.054, 0.42],
  [0.036, 0.455],
  [0, 0.465],
]
const down = (p: V3, z: number): V3 => [p[0], p[1], p[2] - ZERO + z]

function build({ fine }: Context): Part {
  const out = new Part(),
    m = out.m,
    bollard = new Part(),
    post = new Part()
  if (fine) lathe(bollard.m, [0, 0, 0], TURNED, 10, IRON)
  else box(bollard.m, [0, 0, 0], 0.08, 0.08, 0.44, 0, IRON)
  if (fine)
    lathe(
      post.m,
      [0, 0, 0],
      [
        [0.03, -0.2],
        [0.03, 0.98],
      ],
      8,
      PALE,
    )
  else box(post.m, [0, 0, 0], 0.05, 0.05, 0.98, 0, PALE)

  const block = (line: V3[], h: number) => {
    // one thin wall for every two fields: enough to stop a walker, and it follows the ground
    for (let i = 0; i + 1 < line.length; i += 2) {
      const a = down(line[i], 0),
        b = down(line[Math.min(line.length - 1, i + 2)], 0)
      box(
        out.hit,
        [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.min(a[2], b[2]) - 0.1],
        Math.hypot(b[0] - a[0], b[1] - a[1]),
        0.08,
        h + 0.1 + Math.abs(a[2] - b[2]),
        Math.atan2(b[1] - a[1], b[0] - a[0]),
      )
    }
  }
  for (const line of LOW) {
    for (const p of line) out.put(bollard, down(p, 0))
    // the tube hangs a little between the heads, as in the photo
    const way = line.flatMap((p, i): V3[] => {
      const q = line[i + 1]
      return q && fine ? [down(p, 0.4), [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2 - ZERO + 0.385]] : [down(p, 0.4)]
    })
    tube(m, way, 0.024, fine ? 8 : 3, IRON, fine)
    block(line, 0.45)
  }
  for (const p of BANK) out.put(post, down(p, 0))
  for (const z of [0.98, 0.52])
    if (fine || z > 0.9)
      tube(
        m,
        BANK.map(p => down(p, z)),
        z > 0.9 ? 0.034 : 0.026,
        fine ? 8 : 3,
        PALE,
        fine,
      )
  block(BANK, 1)

  // the bin hangs on the footway's side of a post with a ball
  const b = down(BIN, 0)
  if (fine) {
    lathe(
      m,
      b,
      [
        [0.07, -0.1],
        [0.07, 0.03],
        [0.034, 0.05],
        [0.034, 1.33],
        [0.022, 1.35],
        [0.042, 1.38],
        [0.042, 1.41],
        [0, 1.44],
      ],
      10,
      RED,
    )
    const c: V3 = [b[0] + 0.25, b[1] - 0.06, b[2]]
    lathe(
      m,
      c,
      [
        [0, 0.72],
        [0.19, 0.72],
        [0.205, 0.75],
        [0.205, 1.17],
      ],
      16,
      RED,
    )
    // the mouth goes all round between body and lid, with four straps
    lathe(
      m,
      c,
      [
        [0.18, 1.12],
        [0.18, 1.3],
      ],
      12,
      { mat: 'paint', tint: '#1c1a1a' },
    )
    for (let i = 0; i < 4; i++) {
      const w = Math.PI / 4 + (i * Math.PI) / 2
      box(m, [c[0] + Math.cos(w) * 0.193, c[1] + Math.sin(w) * 0.193, c[2] + 1.15], 0.025, 0.16, 0.15, w, RED)
    }
    lathe(
      m,
      c,
      [
        [0.205, 1.28],
        [0.215, 1.3],
        [0.205, 1.34],
        [0.12, 1.385],
        [0, 1.395],
      ],
      16,
      RED,
    )
  } else box(m, [b[0] + 0.2, b[1], b[2] + 0.72], 0.4, 0.4, 0.66, 0, RED)
  box(out.hit, [b[0] + 0.15, b[1], b[2] - 0.1], 0.55, 0.42, 1.5)
  return out
}

export default landmark({
  title: 'Railings at the moat and the Promenade',
  sources: [
    'https://www.mapillary.com/app/?pKey=294543288829870 (bollards, tube and bin; spacing and height measured)',
    'https://www.mapillary.com/app/?pKey=1198349475829328 (pale railing at the street)',
    'aerial picture of Land NRW (line of the railing at the street)',
  ],
  at: [0, 0],
  bearing: 180,
  z: ZERO,
  build,
})
