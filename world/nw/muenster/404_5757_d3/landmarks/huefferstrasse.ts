import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint } from '../../../../../kit/mesh.ts'
import { box, tube } from '../../../../../kit/shapes.ts'

// Size relative to the pole and the kerb in the January 2022 photograph. No copy of the explanatory text.
export default landmark({
  title: 'Hüfferstraße',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Stra%C3%9Fenschild_H%C3%BCfferstra%C3%9Fe_mit_Erkl%C3%A4rung.jpg (Christian Alexander Otto, CC BY 4.0)',
  ],
  at: [69.77, 207.61],
  bearing: 180,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      pole: Paint = { mat: 'paint', tint: '#494c37' },
      rim: Paint = { mat: 'metal', tint: '#94938b' },
      enamel: Paint = { mat: 'paint', tint: '#303439' }
    m.wear = 1.53
    tube(
      m,
      [
        [0, 0, -0.28],
        [0, 0, 4.28],
      ],
      0.087,
      fine ? 14 : 6,
      pole,
      true,
    )
    box(out.hit, [0, 0, -0.2], 0.163, 0.163, 4.42)
    box(m, [-0.69, 0, 2.36], 1.06, 0.063, 0.355, 0, rim, true)
    if (fine) {
      box(m, [-0.69, 0, 2.375], 1.03, 0.075, 0.325, 0, enamel, true)
      for (const z of [2.4, 2.67, 3.08]) {
        tube(
          m,
          [
            [0, 0, z],
            [0, 0, z + 0.033],
          ],
          0.097,
          12,
          rim,
          true,
        )
        box(m, [-0.12, 0, z], 0.17, 0.045, 0.033, 0, rim, true)
      }
      box(m, [-0.67, 0, 2.25], 0.23, 0.045, 0.112, 0, enamel, true)
      for (const d of [-1, 1]) {
        const bearing = d < 0 ? 180 : 0
        out.signs.push({ kind: 'letters', text: 'Hüfferstraße', at: [-0.69, d * 0.044, 2.59], bearing, w: 0.924, h: 0.147, fg: '#d4d1c4' })
        out.signs.push({ kind: 'letters', text: '79 – 1', at: [-0.67, d * 0.03, 2.304], bearing, w: 0.19, h: 0.077, fg: '#d4d1c4' })
      }
      for (const z of [2.41, 2.47, 2.5]) box(m, [-0.69, -0.04, z], 0.95, 0.004, 0.006, 0, rim)
      tube(
        m,
        [
          [-1.85, -0.13, -0.17],
          [-1.85, -0.13, 0.52],
        ],
        0.055,
        9,
        { mat: 'wood', tint: '#69533d' },
        true,
      )
      box(out.hit, [-1.85, -0.13, -0.17], 0.1, 0.1, 0.69)
    }
    return out
  },
})
