// The terrace in front of the garden restaurant: a white steel frame with canvas between its beams, and closed parasols.
// Front (-y) looks to the lake; the back edge is the wall of the hall.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint } from '../../../../../kit/mesh.ts'
import { box, lathe, tube } from '../../../../../kit/shapes.ts'

const STEEL: Paint = { mat: 'paint', tint: '#cdcec9' },
  CANVAS: Paint = { mat: 'plain', tint: '#9c8a66' },
  CLOTH: Paint = { mat: 'plain', tint: '#d3d0c6' }

export default landmark({
  title: 'Terrace of the garden restaurant',
  at: [149.6, 165.5],
  bearing: 148.7,
  z: 57.42,
  sources: [
    'Geobasis NRW: nine beams, 15 by 9 m (aerial picture)',
    'Mapillary, sequence by "madmaxms", 25 September 2016 (pictures 4018366598183767, 765133504393234): posts, canvas, parasols',
  ],
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      long = 15,
      deep = 9.2,
      h = 2.85,
      n = 8
    for (let i = 0; i <= n; i++) {
      const x = -long / 2 + (i * long) / n
      box(m, [x, -deep / 2, h], 0.09, deep, 0.16, 0, STEEL, true)
      if (i % 2 === 0) {
        box(m, [x, -deep + 0.1, -0.6], 0.1, 0.1, h + 0.6, 0, STEEL)
        box(out.hit, [x, -deep + 0.1, -0.6], 0.14, 0.14, h + 0.6)
        if (i % 4 === 0) {
          box(m, [x, -deep / 2, -0.3], 0.1, 0.1, h + 0.3, 0, STEEL)
          box(out.hit, [x, -deep / 2, -0.3], 0.14, 0.14, h + 0.3)
        }
      }
      if (i < n && fine) {
        // canvas hangs a little between two beams
        const x1 = x + long / n - 0.07,
          x0 = x + 0.07,
          k = 7
        for (let j = 0; j < k; j++) {
          const y0 = -deep + 0.3 + (j * (deep - 0.6)) / k,
            y1 = y0 + (deep - 0.6) / k,
            z0 = h + 0.03 - (j % 2 ? 0.07 : 0),
            z1 = h + 0.03 - (j % 2 ? 0 : 0.07)
          m.face([[x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1]], CANVAS) // prettier-ignore
          m.face([[x0, y1, z1 - 0.01], [x1, y1, z1 - 0.01], [x1, y0, z0 - 0.01], [x0, y0, z0 - 0.01]], CANVAS) // prettier-ignore
        }
      }
    }
    if (!fine) box(m, [0, -deep / 2, h], long, deep - 0.5, 0.03, 0, CANVAS, true)
    for (const y of [-deep + 0.1, -deep / 2]) box(m, [0, y, h + 0.02], long + 0.1, 0.1, 0.2, 0, STEEL, true)
    // folded parasols west of the frame
    const p = new Part()
    lathe(p.m, [0, 0, 0], [[0.3, -0.2], [0.3, 0.08], [0.03, 0.08], [0.03, 1.1]], fine ? 10 : 5, { mat: 'concrete', tint: '#8c887e' }) // prettier-ignore
    lathe(p.m, [0, 0, 1], [[0.05, 0], [0.17, 0.1], [0.14, 0.9], [0.04, 1.75], [0, 1.85]], fine ? 9 : 5, CLOTH) // prettier-ignore
    box(p.hit, [0, 0, -0.2], 0.4, 0.4, 2.6)
    for (const [x, y] of [[-9.6, -3.4], [-9.4, -8], [-12.6, -5.6], [-12.4, -9.4]]) out.put(p, [x, y, 0]) // prettier-ignore
    // lamps under the front beam
    if (fine) for (const x of [-3.75, 3.75]) tube(m, [[x, -deep + 0.1, h], [x, -deep + 0.1, h - 0.35]], 0.05, 8, STEEL, true) // prettier-ignore
    return out
  },
})
