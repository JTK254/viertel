// The old blue cedar on the lawn at Universitätsstraße: a broad silvery crown over a short thick trunk. Place, width and colour are from the aerial
// picture, the height from the laser data. The conifers of the kit are bare trunks with thin branches, and from afar only the trunk stays.
import type { Part } from '../../../../../kit/landmark.ts'
import type { V2, V3 } from '../../../../../kit/mesh.ts'
import { box, tube } from '../../../../../kit/shapes.ts'
import { evergreen, YEW } from './immergruen.ts'

/** Radius and height of the shelves of boughs. */
const STOREYS: V2[] = [
  [4.7, 2.9],
  [5.1, 4.7],
  [4.6, 6.6],
  [4, 8.5],
  [3.3, 10.3],
  [2.5, 12],
  [1.7, 13.6],
  [1, 15],
]

/** `at`: the middle of the trunk on the ground. A block may have eight landmarks, so the tree stands in the file of the house beside it. */
export function cedar(out: Part, [x, y, z]: V3, fine: boolean) {
  evergreen(
    out.m,
    {
      ...YEW,
      at: [x, y, z],
      tints: ['#64736a', '#6b7a71', '#5a695f', '#72807a', '#526158'],
      // storeys: wide shelves with a hollow under each
      side: STOREYS.flatMap(([r, z], i): V2[] => [
        [i ? r * 0.62 : 0.4, z - 0.15],
        [r * 0.96, z],
        [r, z + 0.45],
        [r * 0.72, z + 1.05],
      ]).concat([
        [0.5, 16.1],
        [0.05, 17],
      ]),
      rough: 0.15,
      net: [30, 24],
      boughs: { n: 175, long: 3.2, thick: 0.64, reach: 1.5, many: 46, spray: 0.23, grow: 1.9, low: 2.2, from: 0.04, inner: 0.42 },
      seed: 'cedar',
    },
    fine,
  )
  const bole: V3[] = [
    [x, y, z - 0.5],
    [x + 0.05, y + 0.02, z + 1.4],
    [x - 0.03, y + 0.06, z + 3.2],
    [x, y, z + 5],
  ]
  for (const [r, a, b] of [
    [0.47, 0, 2],
    [0.4, 1, 3],
  ])
    tube(out.m, bole.slice(a, b + 1), r, fine ? 12 : 6, { mat: 'bark', tint: '#5f5a53' })
  // spread foot of the trunk
  if (fine)
    for (const a of [0.4, 1.7, 2.9, 4.1, 5.3])
      tube(
        out.m,
        [
          [x + Math.cos(a) * 0.95, y + Math.sin(a) * 0.95, z - 0.25],
          [x + Math.cos(a) * 0.45, y + Math.sin(a) * 0.45, z + 0.12],
          [x + Math.cos(a) * 0.2, y + Math.sin(a) * 0.2, z + 0.9],
        ],
        0.17,
        7,
        { mat: 'bark', tint: '#5f5a53' },
      )
  box(out.hit, [x, y, z - 0.5], 0.8, 0.8, 4)
}
