// The observatory sits in the angle between two wings of the English department.
// The cut-off corner in the survey is where the older range runs into the tower.
import { band, front, holeOf, stoneWindow, wall } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, prism, sweep, tube } from '../../../../../kit/shapes.ts'

const brick: Paint = { mat: 'brick', tint: '#784234' },
  sandstone: Paint = { mat: 'stone', tint: '#cbb492' },
  ashlar: Paint = { mat: 'ashlar', tint: '#b39d7d' },
  iron: Paint = { mat: 'metal', tint: '#4c5151' },
  oak: Paint = { mat: 'wood', tint: '#452e25' },
  pi = Math.PI
const octagon: V2[] = [
  [-3.85, -0.95],
  [-1.61, -3.79],
  [1, -3.94],
  [3.61, -1.92],
  [3.85, 1.7],
  [1.28, 3.63],
  [-2.64, 4.08],
  [-3.65, 2.68],
]
const corbel = () => {
  const p = new Part(),
    m = p.m
  for (const [z, d, w] of [
    [0, 0.21, 0.23],
    [0.09, 0.29, 0.26],
    [0.18, 0.34, 0.27],
    [0.28, 0.45, 0.32],
    [0.44, 0.55, 0.37],
    [0.55, 0.62, 0.41],
  ])
    box(m, [0, -d / 2, z], w, d, 0.12, 0, sandstone, true)
  return p
}
function portal() {
  const p = new Part(),
    m = p.m,
    f = front()
  const arch: V3[] = Array.from({ length: 17 }, (_, i) => f.at(0.72 * Math.cos((i * pi) / 16), 2.3 + 0.64 * Math.sin((i * pi) / 16), 0.14))
  m.face([f.at(-0.72, 0.03, 0.14), f.at(0.72, 0.03, 0.14), ...arch], oak)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const h = i * 0.31 + 0.38
      tube(m, [f.at(0, h, 0.17), f.at(s * 0.68, h + 0.68, 0.17)], 0.016, 6, iron)
      tube(m, [f.at(0, h + 0.68, 0.17), f.at(s * 0.68, h, 0.17)], 0.016, 6, iron)
    }
    for (const z of [0.06, 0.65, 1.08, 1.51, 1.94, 2.37, 2.8, 3.23]) {
      const w = z === 0.06 ? 0.72 : 0.62
      box(m, [s * 1.14, -0.207, z], w, 0.42, z === 0.06 ? 0.58 : 0.414, 0, z === 0.06 ? ashlar : sandstone, true)
    }
  }
  band(m, f, 1.44, 2.94, 0.64, 0.18, 0.27, sandstone)
  for (let i = 0; i < 11; i++) {
    const archPoint = (n: number, r: number) => f.at(r * Math.cos((n * pi) / 11), 2.3 + (r - 0.08) * Math.sin((n * pi) / 11), 0.284)
    m.face([archPoint(i, 0.82), archPoint(i, 1.14), archPoint(i + 0.95, 1.14), archPoint(i + 0.95, 0.82)], i % 2 === 0 ? ashlar : sandstone)
  }
  for (const z of [3.58, 3.89]) f.block(m, -1.57, z, 1.57, z + 0.113, 0, 0.54, sandstone)
  f.block(m, -1.44, 3.65, 1.44, 3.91, 0, 0.38, ashlar)
  for (const s of [-1, 1]) {
    f.block(m, 0.57 * s - 0.14, 4, 0.57 * s + 0.14, 5.62, 0, 0.23, sandstone)
    tube(m, [f.at(0, 6.17, 0.145), f.at(s * 0.87, 5.62, 0.145)], 0.107, 6, sandstone)
  }
  m.face([f.at(-0.8, 5.59, 0.1), f.at(0.8, 5.59, 0.1), f.at(0, 6.16, 0.1)], ashlar)
  f.block(m, -0.86, 5.5, 0.86, 5.63, 0, 0.3, sandstone)
  return p
}
export default landmark({
  title: 'Turm der ehemaligen Sternwarte',
  sources: [
    'Geobasis NRW LoD2, UUID_f6f7a0b6-5b2f-4043-ad93-169aad0f346f',
    'https://commons.wikimedia.org/wiki/File:Münster,_Turm_der_ehemaligen_Sternwarte_--_2020_--_8338.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Turm_der_ehemaligen_Sternwarte_--_2020_--_7946.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Turm_der_ehemaligen_Sternwarte_--_2020_--_8335.jpg',
  ],
  at: [107.45, 135.45],
  bearing: 180,
  z: 55.31,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      win = (w: number, h: number, n: number) => {
        const part = stoneWindow(
          {
            w,
            h,
            sashes: n,
            bars: [1, h < 1.6 ? 3 : 4],
            transom: h < 1.6 ? 0 : 0.7,
            frame: '#f7efdf',
            trim: sandstone,
            surround: 0.125,
            deep: 0.258,
          },
          fine,
        )
        return (u: number, v: number) => ({ u, v, part, ring: holeOf(w, h) })
      },
      sash = win(1.33, 1.99, 3),
      attic = win(1.35, 0.86, 3),
      entry = win(0.72, 1.07, 2),
      vent = win(0.38, 0.86, 1),
      bracket = corbel()
    prism(out.hit, octagon, -0.45, 22.26)
    for (let i = 0; i < 8; i++) {
      const a = octagon[i],
        b = octagon[(i + 1) % 8],
        width = Math.hypot(a[0] - b[0], a[1] - b[1]),
        mid = width / 2
      // The two wings screen the east and north faces below the eaves.
      const hitsWing = i >= 1 && i <= 5
      wall(out, a, b, -0.45, 3.81, ashlar, !hitsWing && i !== 0 ? [vent(mid, 1.41)] : [], fine)
      const f = wall(
        out,
        a,
        b,
        3.81,
        21.93,
        brick,
        [
          ...(hitsWing ? [] : [i === 0 ? entry(mid, 4.63) : sash(mid, 4.26), sash(mid, 8.35), sash(mid, 12.34)]),
          sash(mid, 16.33),
          attic(mid, 19.84),
        ],
        fine,
      )
      if (!fine) continue
      if (!i) out.on(f, portal(), mid, 0.29)
      for (let j = 0; j < 39; j++) {
        const z = 3.81 + 0.45 * j,
          w = j % 2 ? 0.28 : 0.49
        f.block(m, 0, z, w, z + 0.446, 0, 0.044, sandstone)
        f.block(m, width - w, z, width, z + 0.446, 0, 0.044, sandstone)
      }
      for (let k = 0; k < 4; k++) out.on(f, bracket, ((k + 0.5) * width) / 4, 21.21)
      for (const z of [22.19, 23.24]) tube(m, [f.at(0, z, 0.51), f.at(width, z, 0.51)], 0.034, 6, iron)
      for (let j = 0; j <= 21; j++) tube(m, [f.at((j * width) / 21, 22.19, 0.51), f.at((j * width) / 21, 23.24, 0.51)], 0.019, 5, iron)
    }
    sweep(
      m,
      octagon,
      [
        [0, 0],
        [0.5, 0.01],
        [0.69, 0.13],
        [0.69, 0.26],
        [0.54, 0.32],
        [0, 0.32],
      ],
      21.86,
      sandstone,
      true,
    )
    const rim: V2[] = Array.from({ length: 16 }, (_, i) => [3.56 * Math.cos((pi * i) / 8), 3.56 * Math.sin((pi * i) / 8)])
    prism(m, octagon, 22.11, 22.16, 'roof-flat')
    const lantern = win(1.08, 2.35, 2)
    for (let i = 0; i < 16; i++) wall(out, rim[i], rim[(i + 1) % 16], 22.14, 24.99, sandstone, [lantern(0.695, 22.38)], fine)
    lathe(
      m,
      [0, 0, 24.91],
      [
        [3.61, 0],
        [3.61, 1.21],
        [3.71, 1.21],
        [3.71, 1.29],
        [0, 1.29],
      ],
      fine ? 48 : 16,
      brick,
    )
    lathe(
      m,
      [0, 0, 26.18],
      [
        [3.73, 0],
        [3.73, 0.08],
        [0, 0.08],
      ],
      fine ? 48 : 16,
      iron,
    )
    return out
  },
})
