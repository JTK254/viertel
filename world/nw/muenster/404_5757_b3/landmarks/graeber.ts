// The corner of the central cemetery that lies in this block. Rows, gaps and sizes of the plots follow the official
// aerial picture; no single real grave is copied and none carries a name. The stones are those of 404_5757_b2.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint } from '../../../../../kit/mesh.ts'
import { box, lathe, random } from '../../../../../kit/shapes.ts'

/** x, y, height above sea level, which of the invented graves stands there. */
// prettier-ignore
const PLOTS: [number, number, number, number][] = [
  [241.89, 2.63, 59.67, 9],
  [237.93, 3.13, 59.63, 9],
  [239.61, 4.26, 59.67, 3],
  [241.30, 5.39, 59.65, 11],
  [248.30, 10.08, 59.69, 3],
  [232.75, 2.82, 59.61, 1],
  [240.09, 7.73, 59.72, 13],
  [246.59, 12.09, 59.76, 11],
  [248.28, 13.22, 59.78, 4],
  [237.49, 9.14, 59.73, 10],
  [239.71, 10.63, 59.72, 9],
  [246.26, 15.02, 59.80, 11],
  [247.95, 16.15, 59.82, 6],
  [225.01, 3.94, 59.64, 11],
  [229.31, 6.82, 59.65, 17],
  [232.49, 8.95, 59.66, 4],
  [237.83, 12.53, 59.70, 11],
  [243.38, 16.24, 59.75, 10],
  [246.94, 18.63, 59.83, 12],
  [230.28, 10.63, 59.75, 16],
  [232.47, 12.09, 59.77, 4],
  [234.16, 13.22, 59.79, 12],
  [236.38, 14.71, 59.76, 9],
  [246.92, 21.77, 59.82, 12],
  [231.01, 14.26, 59.84, 13],
  [233.24, 15.76, 59.93, 8],
  [235.80, 17.47, 59.86, 8],
  [247.51, 25.31, 59.79, 8],
  [208.20, 2.14, 59.73, 8],
  [209.89, 3.27, 59.71, 6],
  [211.03, 4.04, 59.70, 1],
  [213.22, 5.50, 59.71, 22],
  [220.76, 10.55, 59.79, 22],
  [227.93, 15.36, 59.82, 0],
  [229.08, 16.13, 59.83, 6],
  [239.53, 23.13, 59.80, 6],
  [246.87, 28.04, 59.84, 12],
]
const D = 2.3,
  STONES = ['#4a4744', '#2d2d2f', '#6f6a62', '#7f786c', '#5d4a45', '#8a8478', '#625b50'],
  KERBS = ['#6d675d', '#5a564f', '#77705f', '#4b4845'],
  GREENS = ['#38452a', '#2c3a22', '#4b5a2e', '#3d4b34'],
  BLOOMS = ['#8a3b3f', '#a08a3a', '#8d8f95', '#6d4a75', '#9a5a3a']

const stone = (tint: string): Paint => ({ mat: 'stone', tint })
const bush = (m: Mesh, x: number, y: number, r: number, h: number, tint: string) =>
  lathe(
    m,
    [x, y, 0.02],
    h < 0.6
      ? [
          [r, 0],
          [0, h],
        ]
      : [
          [r * 0.8, 0],
          [r, h * 0.4],
          [0, h],
        ],
    5,
    { mat: 'foliage', tint },
  )

/** Origin: middle of the plot on the ground. The stone stands at its far end (+y) and looks to −y. */
function grave(size: number, look: number): Part {
  const out = new Part(),
    m = out.m,
    r = random(`plot-${size}-${look}`),
    W = [1.18, 2.46, 3.64][size],
    top = r.range(0.1, 0.16),
    paint = stone(r.pick(STONES)),
    framed = look % 4 !== 3,
    back = D / 2 - 0.28
  if (framed) box(m, [0, 0, -0.2], W, D, top + 0.2, 0, stone(r.pick(KERBS)))
  const lid: Paint =
    look === 6 ? paint : look === 5 ? { mat: 'gravel', tint: '#7d776c' } : { mat: 'soil', tint: look % 2 ? '#463a2c' : '#3f3a26' }
  box(m, [0, framed ? 0 : -0.1, -0.1], W - 0.26, D - 0.26, top + 0.13, 0, lid)
  const w = size ? r.range(1.1, 1.7) : r.range(0.55, 0.8),
    h = r.range(0.75, 1.15)
  let high = h
  if (look === 7) {
    // an old family grave: base, tall stele with a dark panel, cap and small cross
    high = 2.6
    box(m, [0, back, 0], w + 0.4, 0.6, 0.42, 0, stone('#625a49'))
    box(m, [0, back, 0.42], w, 0.4, 1.35, 0, stone('#6b6352'))
    box(m, [0, back - 0.205, 0.6], w * 0.6, 0.02, 0.95, 0, stone('#2c2b2b'))
    box(m, [0, back, 1.77], w + 0.22, 0.54, 0.16, 0, stone('#57503f'), true)
    box(m, [0, back, 1.93], 0.1, 0.1, 0.62, 0, stone('#57503f'))
    box(m, [0, back, 2.26], 0.34, 0.1, 0.1, 0, stone('#57503f'), true)
  } else if (look === 2) {
    high = 1.35
    box(m, [0, back, 0], 0.5, 0.34, 0.34, 0, paint)
    box(m, [0, back, 0.34], 0.13, 0.12, 1, 0, paint)
    box(m, [0, back, 0.95], 0.56, 0.12, 0.13, 0, paint, true)
  } else if (look === 3)
    lathe(
      m,
      [0, back, -0.05],
      [
        [w * 0.5, 0],
        [w * 0.44, 0.45],
        [0, 0.75],
      ],
      6,
      paint,
    )
  else if (look === 5)
    for (let i = 0; i < size + 2; i++) box(m, [(i - (size + 1) / 2) * 0.36, back, 0], 0.27, 0.16, h * (1 + 0.2 * (i % 2)), 0, paint)
  else if (look === 1) {
    // rounded shoulders, made of two blocks
    box(m, [0, back, 0], w, 0.18, h * 0.82, 0, paint)
    box(m, [0, back, h * 0.82], w * 0.62, 0.18, h * 0.18, 0, paint)
  } else box(m, [0, back, 0], w, 0.18, h, 0, paint)
  box(out.hit, [0, back, -0.2], Math.max(0.4, w), 0.4, Math.min(high, 1.4) + 0.2)
  if (look !== 6)
    for (let i = 0; i < 1 + size; i++)
      bush(m, r.range(-W / 2 + 0.35, W / 2 - 0.35), r.range(-0.7, 0.3), r.range(0.2, 0.34), r.range(0.24, 0.42), r.pick(GREENS))
  bush(m, r.range(-0.3, 0.3) * (size + 1), r.range(-0.8, -0.4), 0.16, 0.28, r.pick(BLOOMS))
  if (look === 0 || look === 4)
    for (const s of size ? [-1, 1] : [1]) bush(m, s * (W / 2 - 0.26), back - 0.05, 0.25, r.range(1.1, 1.8), '#2c3a22')
  return out
}

export default landmark({
  title: 'Graves of the central cemetery, corner',
  sources: ['Geobasis NRW: rows, gaps and sizes of the plots (aerial picture, 10 cm). All stones are invented'],
  at: [0, 0],
  bearing: 180,
  z: 0,
  build({ fine }) {
    const out = new Part()
    // nothing of this can be made out from 200 m away
    if (!fine) {
      box(out.m, [217.5, 22.5, 58.9], 0.1, 0.1, 0.1)
      return out
    }
    const kinds = Array.from({ length: 24 }, (_, i) => grave(i >> 3, i & 7)),
      turn = Math.atan2(0.5565, 0.8308)
    for (const [x, y, z, k] of PLOTS) out.put(kinds[k], [x, y, z], turn)
    return out
  },
})
