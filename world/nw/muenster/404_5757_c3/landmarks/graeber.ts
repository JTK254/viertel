// The graves in the corner of the central cemetery that lies in this block. Plots were read by eye from the aerial
// picture: x, y of the middle and one, two or three places wide. The stones are invented, plain and without any name.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint } from '../../../../../kit/mesh.ts'
import { box, lathe, random } from '../../../../../kit/shapes.ts'

const PLOTS: [number, number, number][] = [
  [1.6, 27.6, 1],
  [2.7, 26.2, 1],
  [1.4, 25.4, 1],
  [2.3, 23.2, 2],
  [4, 22, 1],
  [0.8, 21.9, 1],
  [2.4, 20.6, 2],
  [0.7, 19.6, 1],
  [2.8, 18, 2],
  [1.3, 16.8, 1],
  [3.4, 16.1, 1],
  [0.6, 15.2, 1],
  [6.3, 14.9, 2],
  [4.6, 14.4, 1],
  [6.8, 13.2, 1],
  [2.9, 13.1, 2],
  [1.6, 11.9, 1],
  [5.4, 11.8, 2],
  [3.4, 10.6, 2],
  [1, 10.8, 1],
  [5.1, 9.1, 1],
  [3.4, 8, 2],
  [0.6, 8.8, 2],
  [3.9, 6.2, 1],
  [2.4, 4.7, 2],
  [4, 3.2, 2],
  [0.4, 5.3, 2],
  [2.6, 0.9, 2],
  [6, 34.5, 2],
  [7.9, 35.9, 2],
  [8, 32.7, 2],
  [10.4, 31.4, 2],
  [12.1, 32.6, 2],
  [12.4, 35.2, 2],
  [14, 36.4, 1],
  [15.5, 37, 2],
  [14.4, 40.1, 3],
  [16.5, 41.4, 2],
  [16.2, 32.4, 1],
  [17.6, 33.4, 1],
  [18.9, 34.4, 1],
  [13.8, 30.8, 1],
  [18.5, 31, 2],
  [22, 31.5, 2],
  [20, 32.8, 1],
  [6.3, 31.2, 1],
  [8.2, 29.8, 2],
  [9.2, 27.6, 2],
  [11.8, 26.9, 2],
  [6.2, 26.4, 1],
  [7.6, 24.4, 2],
  [15.6, 27.2, 1],
  [17.1, 25.4, 2],
  [11.5, 23.6, 1],
  [12.3, 21.8, 2],
  [14.6, 23.6, 1],
  [8.3, 22.2, 1],
  [6.8, 20.8, 1],
  [8.7, 19.2, 1],
  [8.5, 17, 2],
  [10.8, 18.7, 1],
  [15.8, 19.2, 2],
  [17.3, 20.5, 1],
  [16.9, 17.4, 2],
  [13, 17.2, 1],
  [14.8, 15.8, 2],
  [17.4, 15.4, 1],
  [12.8, 14.4, 2],
  [21.8, 25.3, 2],
  [25, 22.5, 2],
  [26.3, 20.9, 2],
  [28.8, 20.2, 1],
  [23.7, 16.6, 2],
  [26.2, 15.8, 1],
  [19.3, 13.6, 2],
  [21, 12.4, 1],
  [22.9, 13.4, 2],
  [25.4, 12.4, 1],
  [23.4, 11.3, 1],
  [24.6, 9.3, 1],
  [17.7, 9.6, 3],
  [15.5, 11.9, 1],
  [9.8, 12.2, 1],
  [21.8, 7.9, 3],
  [12.3, 9.2, 1],
  [13, 7.4, 2],
  [14.6, 5.2, 2],
  [15.9, 6.4, 1],
  [17.2, 4.7, 1],
  [26.1, 7.2, 1],
  [26.2, 5.2, 2],
  [24.8, 3.7, 2],
  [14.2, 2.5, 1],
  [15.4, 0.9, 1],
  [17.4, 2.1, 1],
  [10.9, 1, 2],
  [21.4, 2, 1],
  [21.4, 0.4, 2],
  [28.9, 7.6, 1],
  [31.2, 8.7, 1],
  [31.3, 6, 1],
  [29, 12.9, 2],
  [31.6, 14, 1],
  [30.6, 18.6, 2],
  [32, 17.6, 1],
  [34.6, 18.4, 2],
  [30.2, 16.2, 1],
  [33.6, 10.6, 2],
  [35.2, 8.4, 1],
  [34.6, 5.6, 1],
  [35.6, 6.3, 1],
  [38, 12.4, 2],
  [38.7, 9.7, 2],
  [37.4, 7.6, 2],
  [38.7, 5.8, 2],
  [41.4, 3.3, 2],
  [43.4, 5, 2],
  [32.3, 1.8, 2],
  [35.2, 1.4, 1],
  [36.6, 2.4, 1],
  [38.2, 0.8, 2],
  [32.4, 32, 2],
  [33, 30.8, 1],
  [34.6, 28.7, 2],
  [36.4, 26.4, 2],
  [37.4, 24.3, 2],
  [39, 22.6, 1],
  [42.2, 17.2, 2],
  [43.8, 14.6, 2],
  [45.4, 12.7, 2],
]
const STONES = ['#4a4744', '#2f2f31', '#6f6a62', '#7f786c', '#5d4a45', '#857f73'],
  GREENS = ['#38452a', '#2f3c25', '#4b5a2e', '#3d4b34'],
  stone = (tint: string): Paint => ({ mat: 'stone', tint })

/** Middle of the plot on the ground; the stone stands at the far end (+y) and looks to −y. */
function grave(wide: number, look: number): Part {
  const out = new Part(),
    m = out.m,
    r = random(`c3-grave-${wide}-${look}`),
    W = wide * 1.2 - 0.05,
    k = 0.12,
    kerb = stone(r.pick(['#6d675d', '#5a564f', '#77705f'])),
    paint = stone(STONES[look % STONES.length]),
    back = 0.86,
    w = wide > 1 ? r.range(0.95, 1.5) : r.range(0.55, 0.75),
    h = r.range(0.72, 1.12)
  for (const y of [-1.06, 1.06]) box(m, [0, y, -0.2], W, k, 0.33, 0, kerb)
  for (const s of [-1, 1]) box(m, [s * (W / 2 - k / 2), 0, -0.2], k, 2, 0.33, 0, kerb)
  m.face(
    [
      [-W / 2 + k, -1, 0.09],
      [W / 2 - k, -1, 0.09],
      [W / 2 - k, 1, 0.09],
      [-W / 2 + k, 1, 0.09],
    ],
    look === 3 ? { mat: 'gravel', tint: '#7d776c' } : { mat: 'soil', tint: look % 2 ? '#463a2c' : '#3f3a26' },
  )
  if (look === 2) {
    box(m, [0, back, 0], 0.5, 0.32, 0.32, 0, paint)
    box(m, [0, back, 0.32], 0.12, 0.12, 0.98, 0, paint)
    box(m, [0, back, 0.92], 0.54, 0.12, 0.12, 0, paint, true)
  } else if (look === 4) {
    lathe(
      m,
      [0, back, -0.05],
      [
        [w * 0.5, 0],
        [w * 0.46, 0.35],
        [w * 0.28, 0.62],
        [0, 0.7],
      ],
      7,
      paint,
    )
  } else {
    box(m, [0, back, 0], w, 0.17, h, 0, paint)
    if (look === 5) box(m, [w * 0.62, back, 0], 0.26, 0.17, h * 1.25, 0, paint)
  }
  box(out.hit, [0, back, -0.2], Math.max(0.5, w), 0.4, h + 0.3)
  const bush = (x: number, y: number, a: number, b: number, tint: string) =>
    lathe(
      m,
      [x, y, 0.06],
      [
        [a, 0],
        [a * 0.85, b * 0.6],
        [0, b],
      ],
      5,
      { mat: 'foliage', tint },
    )
  for (let i = 0; i < 2 + wide; i++)
    bush(r.range(-W / 2 + 0.32, W / 2 - 0.32), r.range(-0.75, 0.45), r.range(0.16, 0.3), r.range(0.14, 0.34), r.pick(GREENS))
  bush(r.range(-0.2, 0.2) * wide, r.range(-0.8, -0.4), 0.13, 0.2, r.pick(['#8a3b3f', '#a08a3a', '#8d8f95', '#6d4a75']))
  if (look === 0)
    lathe(
      m,
      [W / 2 - 0.28, back - 0.05, 0.04],
      [
        [0.18, 0],
        [0.24, 0.5],
        [0.16, 1],
        [0, 1.25],
      ],
      7,
      { mat: 'foliage', tint: '#2c3a22' },
    )
  return out
}

export default landmark({
  title: 'Graves of the central cemetery, north corner',
  sources: ['Geobasis NRW: places and sizes of the plots (aerial picture, 10 cm). All stones are invented'],
  at: [0, 0],
  bearing: 180,
  z: 59.62,
  build({ fine }) {
    const out = new Part()
    // from 200 m away nothing of this can be made out
    if (!fine) {
      box(out.m, [20, 20, -0.5], 0.1, 0.1, 0.1)
      return out
    }
    const kinds = Array.from({ length: 18 }, (_, i) => grave(1 + Math.floor(i / 6), i % 6)),
      r = random('c3-graves')
    for (const [x, y, wide] of PLOTS)
      out.put(kinds[(wide - 1) * 6 + Math.floor(r.range(0, 5.999))], [x, y, y * 0.0055], Math.atan2(0.5565, 0.8308) + r.range(-0.03, 0.03))
    return out
  },
})
