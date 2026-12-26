// Two small things in front of the white institute, Robert-Koch-Straße 27a: the dark blue canopy over its entrance and
// the slanted glass screen beside its eastern corner. Seen from the street only, so their depth is an estimate.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { box } from '../../../../../kit/shapes.ts'

const BLUE: Paint = { mat: 'paint', tint: '#26334a' },
  POST: Paint = { mat: 'metal', tint: '#4a5260' },
  FRAME: Paint = { mat: 'metal', tint: '#a9adae' }

export default landmark({
  title: 'Canopy and glass screen, Robert-Koch-Straße 27a',
  sources: ['Mapillary, descilla, 10 December 2021'],
  at: [62.33, 220.78], // the front wall of the house, 174.6 m along the street
  bearing: 326.2,
  build({ fine }) {
    const out = new Part(),
      m = out.m
    // the front looks at −y; the street runs to −x here
    box(m, [0, -1.75, 2.95], 6.4, 3.4, 0.42, 0, BLUE, true)
    for (const x of [-2.9, 2.9]) {
      box(m, [x, -3.2, -0.3], 0.14, 0.14, 3.25, 0, POST)
      box(out.hit, [x, -3.2, -0.3], 0.2, 0.2, 3.25)
    }
    const a = -30.3, // just past the eastern corner
      b = -33.3,
      y = -0.2
    if (fine) {
      const g: V3[] = [
        [b, y, 0.1],
        [a, y, 0.1],
        [a, y, 4.6],
        [b, y, 3.1],
      ]
      out.clear.face(g, { mat: 'plain', tint: '#d5e2e2' })
      out.clear.face([...g].reverse(), { mat: 'plain', tint: '#d5e2e2' })
    }
    for (let i = 0; i <= 3; i++) box(m, [b + i, y, -0.2], 0.08, 0.1, 3.3 + i * 0.5, 0, FRAME)
    for (const z of [0.05, 1.5]) box(m, [(a + b) / 2, y, z], a - b, 0.08, 0.08, 0, FRAME, true)
    for (let i = 0; i < 3; i++) {
      const l: V3[] = [
        [b + i, y - 0.05, 3.02 + i * 0.5],
        [b + i + 1, y - 0.05, 3.52 + i * 0.5],
        [b + i + 1, y - 0.05, 3.62 + i * 0.5],
        [b + i, y - 0.05, 3.12 + i * 0.5],
      ]
      m.face(l, FRAME)
      m.face(
        [...l].reverse().map((q): V3 => [q[0], y + 0.05, q[2]]),
        FRAME,
      )
    }
    box(out.hit, [(a + b) / 2, y, 0], a - b, 0.15, 3)
    return out
  },
})
