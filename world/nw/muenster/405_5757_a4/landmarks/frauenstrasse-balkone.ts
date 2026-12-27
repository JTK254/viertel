// What the kit cannot grow on the south side of Frauenstraße: the tower of balconies between nos. 24 and 21, the solar panels on the
// flat roof of no. 21 and the six small dormers behind no. 19.
//
// MEASURED: places and sizes from the aerial picture, heights from the survey's roofs and the nDOM (the balconies are 14 m high).
// The white slatted railings are in a photo of no. 24. ASSUMED: how the balconies look from the garden.
import { dormer } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, prism } from '../../../../../kit/shapes.ts'
import { bond, flush, number } from './fronts.ts'
import { sheet } from './gabled.ts'

const Z = 56.9,
  WHITE: Paint = { mat: 'paint', tint: '#dddcd6' },
  SLAB: Paint = { mat: 'concrete', tint: '#a9a7a0' },
  BRICK: Paint = flush('#9a5f59'),
  PANEL: Paint = { mat: 'metal', tint: '#1b2130' },
  TILE: Paint = { mat: 'roof-tile', tint: '#8a7566' }

export default landmark({
  title: 'Balconies, solar roof and dormers on the south side of Frauenstraße',
  sources: [
    'https://commons.wikimedia.org/wiki/Category:Frauenstraße_24_(Münster)',
    'Geobasis NRW: building models, aerial picture, normalised surface model (dl-de/zero-2-0)',
  ],
  at: [113, 111],
  bearing: 180, // the program works in the block's own axes
  z: Z,
  build({ fine }) {
    const out = new Part(),
      body = new Part(),
      m = body.m
    // balconies: closed at the back by the brick wall of the stairs, open to the street and to the garden
    const [x0, x1, y0, y1] = [93.95, 97.5, 107.1, 113.6],
      core: V2[] = [
        [x0, 108.7],
        [x1, 108.7],
        [x1, 112],
        [x0, 112],
      ],
      all: V2[] = [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ]
    prism(m, core, -0.6, 14.4, BRICK)
    prism(body.hit, core, -0.6, 14.4)
    prism(m, all, 14.4, 14.79, WHITE)
    m.face(
      [...all].reverse().map(([x, y]) => [x, y, 14.4] as [number, number, number]),
      WHITE,
    )
    for (let k = 1; k < 5; k++) {
      const z = 0.35 + k * 2.86
      box(m, [(x0 + x1) / 2, (y0 + y1) / 2, z - 0.2], x1 - x0, y1 - y0, 0.2, 0, SLAB, true)
      for (const y of [y0 + 0.04, y1 - 0.04])
        if (fine) {
          for (let i = 0; i < 6; i++) box(m, [(x0 + x1) / 2, y, z + 0.08 + i * 0.165], x1 - x0, 0.04, 0.13, 0, WHITE, true)
          // dark behind the boards: otherwise the sun throws a grid of bright dots on the street
          box(m, [(x0 + x1) / 2, y + (y > 110 ? -0.04 : 0.04), z + 0.08], x1 - x0, 0.02, 0.95, 0, { mat: 'paint', tint: '#3a3634' }, true)
        } else box(m, [(x0 + x1) / 2, y, z + 0.08], x1 - x0, 0.04, 0.95, 0, WHITE, true)
    }
    for (const y of [y0 + 0.1, y1 - 0.1]) box(m, [x1 - 0.12, y, -0.6], 0.14, 0.14, 15, 0, WHITE)

    // solar panels: low rows that lean a little to the south
    const roof = 14.79
    for (const [a, b, c, d] of [
      [98, 107.6, 106.1, 112.4],
      [108.6, 107.8, 112.6, 112.4],
      [123.6, 108.4, 131.2, 112.3],
      [123.6, 102.9, 131.6, 106.3],
      [118.7, 107.2, 122.4, 112.5],
      [119.1, 95.2, 122.4, 101.6],
    ])
      for (let y = b; y + 1.1 <= d + 0.01; y += 1.28)
        sheet(
          body,
          [
            [a, y, roof + 0.14],
            [c, y, roof + 0.14],
            [c, y + 1.08, roof + 0.36],
            [a, y + 1.08, roof + 0.36],
          ],
          0.05,
          PANEL,
          WHITE,
        )

    // six dormers on the back slope of no. 19, whose eaves lie at 67.97 and which rises 0.93 on every metre
    const small = dormer(
      { w: 0.86, h: 1.02, e: 0.14, back: z => 0.17 + z * 1.075, trim: { mat: 'paint', tint: '#b9b2a4' }, slate: TILE, bars: [1, 1] },
      fine,
    )
    for (const x of [134.6, 137.2, 139.7, 142.2, 144.8, 147.4]) body.put(small, [x, 104.95 - (x - 134.6) * 0.149, 68.6 - Z], -0.149)
    return bond(out.put(body, [-113, -111, 0]))
  },
})
