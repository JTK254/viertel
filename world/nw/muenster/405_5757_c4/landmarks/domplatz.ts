// The dark bell-shaped guards and the circular cast iron grates in front of the cathedral.
// Centres follow the existing limes. Each bed falls with the ground sampled on a 1.44 m cross.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { lathe, tube } from '../../../../../kit/shapes.ts'

const beds = [
  [71, 17.6, 60.822, 0.019, 0.019],
  [80, 12.6, 60.846, 0.015, 0.01],
  [88, 11.2, 60.968, 0.008, 0.013],
  [88.4, 24, 61.101, -0.032, -0.011],
  [95, 16.4, 61.093, 0, 0.008],
  [109.7, 12.2, 60.94, -0.012, 0.007],
  [116.9, 31.7, 61.136, -0.01, 0.016],
  [118.9, 24.7, 61.022, -0.012, 0.013],
  [127.8, 42.4, 61.218, -0.01, 0.006],
  [130, 19.6, 61.103, 0.028, 0.003],
  [128.6, 3.9, 61.228, 0.014, 0.005],
  [132.2, 50.8, 61.232, 0.032, -0.029],
]
const iron: Paint = { mat: 'metal', tint: '#3e4543' },
  shadow: Paint = { mat: 'plain', tint: '#382f26' }
const pt = (r: number, a: number, z: number): V3 => [r * Math.cos(a), r * Math.sin(a), z]
function guard() {
  const p = new Part(),
    m = p.m
  for (const [z, r] of [
    [0.12, 0.455],
    [0.63, 0.304],
    [1.84, 0.304],
    [1.945, 0.304],
  ])
    lathe(
      m,
      [0, 0, z],
      [
        [r - 0.012, -0.018],
        [r + 0.012, -0.018],
        [r + 0.012, 0.018],
        [r - 0.012, 0.018],
        [r - 0.012, -0.018],
      ],
      16,
      iron,
    )
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    tube(m, [pt(0.49, a, 0.012), pt(0.363, a, 0.36), pt(0.31, a, 0.6), pt(0.31, a, 1.96)], 0.014, 5, iron, true)
  }
  lathe(
    p.hit,
    [0, 0, 0],
    [
      [0.315, -0.1],
      [0.315, 1.95],
      [0, 1.95],
    ],
    8,
  )
  return p
}
export default landmark({
  title: 'Baumschutz auf dem Domplatz',
  sources: [
    'Geobasis NRW DOP and tree register, Stadt Münster',
    'https://commons.wikimedia.org/wiki/File:Münster,_St.-Paulus-Dom_--_2019_--_3532.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_St.-Paulus-Dom_--_2024_--_0059.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster-Altstadt-Domplatz_DSC8375.jpg',
  ],
  at: [95, 16.4],
  z: 61,
  bearing: 180,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      cage = guard()
    if (!fine) return out
    for (const [x, y, z, dx, dy] of beds) {
      const o: V3 = [x - 95, y - 16.4, z - 61]
      out.put(cage, o)
      const point = (r: number, a: number, h: number): V3 => {
        const [u, v] = pt(r, a, 0)
        return [o[0] + u, o[1] + v, o[2] + dx * u + dy * v + h]
      }
      for (let i = 0; i < 48; i++) {
        const a = (i * Math.PI) / 24,
          b = ((i + 1) * Math.PI) / 24
        m.face([point(0.16, a, 0.01), point(0.9, a, 0.01), point(0.9, b, 0.01), point(0.16, b, 0.01)], shadow)
        m.face([point(0.25, a, 0.017), point(0.88, a, 0.017), point(0.88, b - 0.045, 0.017), point(0.25, b - 0.045, 0.017)], iron)
        for (const [inner, outer] of [
          [0.44, 0.48],
          [0.865, 0.91],
          [0.91, 1],
        ])
          m.face(
            [point(inner, a, 0.023), point(outer, a, 0.023), point(outer, b, 0.023), point(inner, b, 0.023)],
            inner === 0.91 ? { mat: 'stone', tint: '#968773' } : iron,
          )
        m.face([point(1, a, -0.055), point(1, b, -0.055), point(1, b, 0.023), point(1, a, 0.023)], { mat: 'stone', tint: '#706454' })
      }
    }
    return out
  },
})
