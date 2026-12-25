// The eight-sided hall in the yard behind Frauenstraße 19, with its low wings.
//
// The survey draws one sloping slab of 6 m over all of it.
// MEASURED: outline from the survey, heights above ground from the nDOM: tent roof 7.6 m, its eaves 4.6 m, wings 2.8 m.
// ASSUMED: walls and windows. The yard is private and no free picture shows them.
import { wall } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { prism } from '../../../../../kit/shapes.ts'
import { far, flat, hung, lerp, sheet } from './gabled.ts'

const BRICK: Paint = { mat: 'brick', tint: '#7a4f42' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#77756f' },
  GRAVEL: Paint = { mat: 'roof-flat', tint: '#8b8c7c' },
  ZINC: Paint = { mat: 'metal', tint: '#85878a' }

export default landmark({
  title: 'Hall in the yard of Frauenstraße 19',
  sources: ['Geobasis NRW: building models, aerial picture, normalised surface model (dl-de/zero-2-0)'],
  at: [138, 90],
  bearing: 180, // the program works in the block's own axes
  z: 57.5,
  build({ fine }) {
    const out = new Part(),
      body = new Part()
    const ring: V2[] = [
        [134.32, 84.33],
        [140.62, 84.22],
        [143.22, 86.67],
        [143.56, 92.61],
        [141.22, 95.35],
        [135.28, 95.43],
        [132.59, 92.98],
        [132.33, 86.34],
      ],
      top: V3 = [138, 89.9, 7.6],
      c: V2 = [138, 89.9]
    const pane = hung({ w: 1.5, h: 1.6, sashes: 2, bars: [1, 1], frame: '#e6e3da', deep: 0.14, room: 'hall' }, fine)
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % 8],
        l = far(a, b),
        o = (p: V2) => lerp(p, c, -0.07)
      wall(body, a, b, -1, 4.6, BRICK, l > 5 ? [pane(l / 2 - 1.2, 2.2), pane(l / 2 + 1.2, 2.2)] : [pane(l / 2, 2.2)], fine)
      sheet(body, [[...o(a), 4.4], [...o(b), 4.4], top], 0.14, SLATE, ZINC)
    })
    prism(body.hit, ring, -1, 4.6)
    flat(
      body,
      [
        [141.13, 65.37],
        [143.68, 64.38],
        [145.44, 71.12],
        [145.7, 75.47],
        [146.04, 81.15],
        [149.82, 81.01],
        [149.02, 86.46],
        [143.22, 86.6],
        [140.7, 84.3],
        [143.23, 81.31],
        [142.74, 71.7],
      ],
      -1,
      2.8,
      BRICK,
      GRAVEL,
      ZINC,
      false,
    )
    // The survey's ground has a pit of 3 m at the foot of the garden wall, a fault of the measurement. A wall that holds the higher
    // garden and a strip of slabs close it. MEASURED: garden 59.05, yard 57.6. ASSUMED: the look of the wall.
    const bank: V2[] = [
        [133, 71],
        [134.9, 71],
        [134.9, 83.9],
        [133, 83.9],
      ],
      yard: V2[] = [
        [134.9, 71],
        [138.2, 71],
        [138.2, 83.9],
        [134.9, 83.9],
      ]
    prism(body.m, bank, -2, 1.62, BRICK, { mat: 'concrete', tint: '#a39f95' })
    prism(body.hit, bank, -2, 1.62)
    prism(body.m, yard, -2, 0.14, GRAVEL)
    prism(body.hit, yard, -2, 0.14)
    return out.put(body, [-138, -90, 0])
  },
})
