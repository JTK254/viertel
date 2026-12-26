// The graves of the old part of the central cemetery. Rows, gaps and sizes follow the aerial picture (graeber-list.ts),
// the stones themselves are invented: twenty-four plain kinds, each stored once and used many times, all without a name.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, prism, random, type Random } from '../../../../../kit/shapes.ts'
import { PLOTS } from './graeber-list.ts'

const D = 2.3,
  STONES = ['#4a4744', '#2d2d2f', '#6f6a62', '#7f786c', '#5d4a45', '#8a8478', '#625b50'],
  KERBS = ['#6d675d', '#5a564f', '#77705f', '#4b4845'],
  GREENS = ['#38452a', '#2c3a22', '#4b5a2e', '#3d4b34'],
  BLOOMS = ['#8a3b3f', '#a08a3a', '#8d8f95', '#6d4a75', '#9a5a3a']

const stone = (tint: string): Paint => ({ mat: 'stone', tint })
/** Flat plate with any outline, standing upright: x and z of its corners, counter-clockwise seen from the front. */
function plate(m: Mesh, o: V2[], y0: number, y1: number, p: Paint) {
  m.face(
    o.map(q => [q[0], y0, q[1]] as V3),
    p,
  )
  m.face(
    [...o].reverse().map(q => [q[0], y1, q[1]] as V3),
    p,
  )
  for (let i = 0; i < o.length; i++) {
    const a = o[i],
      b = o[(i + 1) % o.length]
    if (a[1] < 0.01 && b[1] < 0.01) continue
    m.face(
      [
        [a[0], y0, a[1]],
        [a[0], y1, a[1]],
        [b[0], y1, b[1]],
        [b[0], y0, b[1]],
      ],
      p,
    )
  }
}
const bush = (m: Mesh, x: number, y: number, r: number, h: number, tint: string, sides = 6) =>
  lathe(
    m,
    [x, y, 0.04],
    // thousands of low plants: two rings are enough below knee height
    h < 0.5
      ? [
          [r, 0],
          [r * 0.85, h * 0.6],
          [0, h],
        ]
      : [
          [r * 0.8, 0],
          [r, h * 0.4],
          [r * 0.72, h * 0.82],
          [0, h],
        ],
    sides,
    { mat: 'foliage', tint },
  )

/** Origin: middle of the plot on the ground, the stone stands at its far end (+y) and looks to −y. */
function grave(size: number, look: number): Part {
  const out = new Part(),
    m = out.m,
    r: Random = random(`grave-${size}-${look}`),
    W = [1.18, 2.46, 3.64][size],
    x = W / 2,
    y = D / 2,
    k = 0.13,
    top = r.range(0.1, 0.17),
    kerb = stone(r.pick(KERBS)),
    paint = stone(r.pick(STONES)),
    // three in four have a kerb of stone, the rest is a bed in the grass
    framed = look % 4 !== 3
  if (framed) {
    box(m, [0, -y + k / 2, -0.15], W, k, top + 0.15, 0, kerb)
    box(m, [0, y - k / 2, -0.15], W, k, top + 0.15, 0, kerb)
    for (const s of [-1, 1]) box(m, [s * (x - k / 2), 0, -0.15], k, D - 2 * k, top + 0.15, 0, kerb)
  }
  const bed: Paint = look === 5 ? { mat: 'gravel', tint: '#7d776c' } : { mat: 'soil', tint: look % 2 ? '#463a2c' : '#3f3a26' }
  const e = framed ? k : 0.05,
    zb = framed ? top - 0.05 : 0.05
  if (look === 6 && framed)
    // covered with one polished slab
    box(m, [0, -0.2, top - 0.02], W - 0.1, D - 0.6, 0.08, 0, paint)
  else
    m.face(
      [
        [-x + e, -y + e, zb],
        [x - e, -y + e, zb],
        [x - e, y - e, zb],
        [-x + e, y - e, zb],
      ],
      bed,
    )
  const back = y - 0.3,
    w = size ? r.range(1.1, 1.7) : r.range(0.55, 0.8),
    h = r.range(0.75, 1.15),
    t = 0.09
  let high = h
  if (look === 7) {
    // an old family grave: stepped base, tall stele, cap and a small cross
    high = 2.5
    box(m, [0, back, 0], w + 0.5, 0.62, 0.4, 0, stone('#625a49'))
    box(m, [0, back, 0.4], w, 0.4, 1.35, 0, stone('#6b6352'))
    box(m, [0, back - 0.205, 0.55], w * 0.62, 0.02, 1, 0, stone('#2c2b2b'))
    box(m, [0, back, 1.75], w + 0.24, 0.56, 0.14, 0, stone('#57503f'))
    prism(
      m,
      [
        [-w * 0.35, back - 0.2],
        [w * 0.35, back - 0.2],
        [w * 0.35, back + 0.2],
        [-w * 0.35, back + 0.2],
      ],
      1.89,
      2.05,
      stone('#57503f'),
    )
    box(m, [0, back, 2.05], 0.1, 0.1, 0.5, 0, stone('#57503f'))
    box(m, [0, back, 2.26], 0.32, 0.1, 0.1, 0, stone('#57503f'), true)
  } else if (look === 1 || look === 4) {
    const o: V2[] = [
      [-w / 2, 0],
      [w / 2, 0],
      [w / 2, h * 0.8],
      [w * 0.36, h * 0.93],
      [w * 0.14, h],
      [-w * 0.14, h],
      [-w * 0.36, h * 0.93],
      [-w / 2, h * 0.8],
    ]
    plate(m, o, back - t, back + t, paint)
  } else if (look === 2) {
    // a cross on a block
    high = 1.35
    box(m, [0, back, 0], 0.5, 0.34, 0.34, 0, paint)
    box(m, [0, back, 0.34], 0.13, 0.12, 1, 0, paint)
    box(m, [0, back, 0.95], 0.56, 0.12, 0.13, 0, paint, true)
  } else if (look === 3) {
    // a rough boulder
    high = 0.7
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
  } else if (look === 5) {
    // two or three slim steles side by side
    const n = size + 2
    for (let i = 0; i < n; i++) box(m, [(i - (n - 1) / 2) * 0.36, back, 0], 0.27, 0.16, h * (1 + 0.22 * ((i * 2) % 3)), 0, paint)
  } else box(m, [0, back, 0], w, 2 * t, h, 0, paint)
  box(out.hit, [0, back, -0.2], Math.max(0.4, w), 0.4, high + 0.2)
  // low planting, a pot of flowers, sometimes a small clipped yew beside the stone
  if (look !== 6) {
    const n = 2 + size
    for (let i = 0; i < n; i++)
      bush(m, r.range(-x + 0.35, x - 0.35), r.range(-y + 0.35, back - 0.45), r.range(0.16, 0.3), r.range(0.14, 0.34), r.pick(GREENS))
  }
  bush(m, r.range(-0.3, 0.3) * (size + 1), -y + r.range(0.4, 0.9), 0.13, 0.2, r.pick(BLOOMS), 5)
  if (look === 0 || look === 4)
    for (const s of size ? [-1, 1] : [1]) bush(m, s * (x - 0.28), back - 0.05, 0.24, r.range(0.9, 1.5), '#2c3a22', 7)
  // a red or white grave light
  if (look % 2) box(m, [r.range(-0.3, 0.3), back - 0.4, 0.02], 0.08, 0.08, 0.2, 0, { mat: 'paint', tint: look % 3 ? '#7d1f1c' : '#b9b6ac' })
  return out
}

export default landmark({
  title: 'Graves of the central cemetery, old part',
  sources: [
    'Geobasis NRW: rows, gaps and sizes of the plots (aerial picture, 10 cm)',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Zentralfriedhof,_Alter_Teil,_Grabst%C3%A4tte_Wissel-Bohrer-Hochherz_--_2021_--_7274.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Zentralfriedhof,_Alter_Teil,_Grabst%C3%A4tten_Witte_und_Dieckmann_--_2021_--_7276.jpg',
  ],
  at: [0, 0],
  bearing: 180,
  z: 0,
  build({ fine }) {
    const out = new Part()
    // nothing of this can be made out from 200 m away
    if (!fine) {
      box(out.m, [40, 120, 55], 0.1, 0.1, 0.1)
      return out
    }
    const kinds = Array.from({ length: 24 }, (_, i) => grave(i >> 3, i & 7)),
      turn = Math.atan2(0.5565, 0.8308)
    for (const [x, y, z, k] of PLOTS) out.put(kinds[k], [x, y, z], turn)
    return out
  },
})
