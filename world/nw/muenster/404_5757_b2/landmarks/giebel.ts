// The glazed gable of Robert-Koch-Straße 11 towards the cemetery: above the first floor the whole triangle under the roof is
// glass between dark steel posts, with an opening window at either end that reaches a little lower.
// Posts and heights from two street pictures, outline from the survey. The brick wall below belongs to the recipe.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face } from '../../../../../kit/shapes.ts'

const STEEL: Paint = { mat: 'metal', tint: '#2c3033' },
  PANE: Paint = { mat: 'metal', tint: '#59666d' },
  HALF = 4.05, // half width of the glass
  LOW = 8.05,
  WIN = 7.35,
  roof = (x: number) => 10.86 - Math.abs(x) * 0.443 // underside of the slopes

export default landmark({
  title: 'Glazed gable, Robert-Koch-Straße 11',
  sources: ['Mapillary, miguel_andrade, 25 November 2022', 'Geobasis NRW: building model, surface model (dl-de/zero-2-0)'],
  at: [138.97, 196.98],
  bearing: 146.18,
  z: 59.93,
  build({ fine }) {
    const P = new Part(),
      m = P.m,
      f = new Face([0, 0, 0], [0, -1, 0]),
      flat = (r: V2[], d: number, p: Paint) =>
        m.face(
          r.map(c => f.at(c[0], c[1], d)),
          p,
        )
    // dark ground with the panes laid on it
    const line = [-HALF, -2.75, -1.35, 0, 1.35, 2.75, HALF]
    flat(
      [
        [-HALF, LOW],
        [HALF, LOW],
        [HALF, roof(HALF)],
        [0, roof(0)],
        [-HALF, roof(HALF)],
      ],
      0.05,
      STEEL,
    )
    for (const s of [-1, 1]) {
      const a = Math.min(s * 2.75, s * HALF),
        b = Math.max(s * 2.75, s * HALF)
      flat(
        [
          [a, WIN],
          [b, WIN],
          [b, LOW],
          [a, LOW],
        ],
        0.05,
        STEEL,
      )
    }
    for (let i = 0; i < 6; i++) {
      const a = line[i] + 0.05,
        b = line[i + 1] - 0.05,
        end = i % 5 === 0,
        v0 = end ? WIN + 0.08 : LOW + 0.08
      flat(
        [
          [a, v0],
          [b, v0],
          [b, roof(b) - 0.09],
          [a, roof(a) - 0.09],
        ],
        0.06,
        PANE,
      )
      if (!fine) continue
      if (end) {
        // the part that opens, with a bar in its middle
        f.block(m, a, 8.72, b, 8.79, 0.05, 0.1, STEEL)
        f.block(m, (a + b) / 2 - 0.03, v0, (a + b) / 2 + 0.03, 8.72, 0.05, 0.1, STEEL)
      }
    }
    if (fine) {
      for (const u of line) f.block(m, u - 0.05, Math.abs(u) > 2 ? WIN : LOW, u + 0.05, roof(u) - 0.02, 0.05, 0.13, STEEL)
      f.block(m, -2.75, LOW - 0.02, 2.75, LOW + 0.08, 0, 0.13, STEEL)
    }
    return P
  },
})
