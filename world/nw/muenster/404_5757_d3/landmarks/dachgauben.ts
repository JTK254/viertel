// The east pitches on the two houses have three small cross gables apiece.
import { front, hole, stoneWindow } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { box } from '../../../../../kit/shapes.ts'

export default landmark({
  title: 'Dachgauben an der Badestraße',
  sources: ['Geobasis NRW DOP and LoD2, east roof planes at Badestraße 19 and 19a. Roof vents on the south slope at number 9.'],
  at: [0, 0],
  z: 58,
  bearing: 180,
  build({ fine }) {
    const out = new Part(),
      unit = new Part(),
      m = unit.m,
      f = front(),
      tile: Paint = { mat: 'roof-tile', tint: '#854638' },
      trim: Paint = { mat: 'paint', tint: '#d7d1c5' },
      side: Paint = { mat: 'metal', tint: '#675a54' }
    const half = 1.02,
      w = 1.46,
      h = 1.23
    const face: V3[] = [
      [-half, 0, -0.26],
      [half, 0, -0.26],
      [half, 0, 1.43],
      [0, 0, 2.42],
      [-half, 0, 1.43],
    ]
    m.face(face, trim, fine ? [hole(f, 0, 0, w, h)] : [])
    if (fine) {
      const pane = stoneWindow({ w, h, surround: 0, sill: 0.075, deep: 0.14, bars: [1, 1], transom: 0, trim }, fine)
      unit.put(pane, [0, 0, 0])
    }
    for (const sign of [-1, 1]) {
      const x = half * sign
      const cheek: V3[] = [
        [x, 0, -0.26],
        [x, 1.95, 1.43],
        [x, 0, 1.43],
      ]
      m.face(sign > 0 ? cheek : cheek.reverse(), side)
      const roof: V3[] = [
        [0, -0.12, 2.47],
        [x * 1.1, -0.12, 1.37],
        [x * 1.1, 2.01, 1.37],
        [0, 3.21, 2.47],
      ]
      m.face(sign > 0 ? roof : roof.reverse(), tile)
      if (fine) box(m, [x * 1.077, 0.88, 1.32], 0.065, 2.01, 0.07, 0, side)
    }
    for (const y of [114.4, 118.15, 121.94, 125.94, 129.69, 133.45]) {
      const x = 187.52 + (y - 112.86) * 0.071 - 0.7
      out.put(unit, [x, y, y < 124 ? 10.91 : 10.87], Math.PI / 2 - 0.071)
    }
    if (fine) {
      // Paired groups below the institute ridge. Only the dark rectangles are resolved.
      for (const x of [103.2, 104.65, 106.1, 107.55, 110.1, 111.6, 113.1, 114.6, 116.1]) {
        const y = 114.08 - (x - 103.2) * 0.063
        box(out.m, [x, y, 15.11], 0.48, 0.46, 0.54, -0.063, side)
        box(out.m, [x, y, 15.65], 0.55, 0.55, 0.09, -0.063, { mat: 'metal', tint: '#a18d7d' })
      }
    }
    return out
  },
})
