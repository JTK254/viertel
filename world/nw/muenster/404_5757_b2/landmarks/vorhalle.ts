// The porch of St. Aegidii at the cemetery court: the tiled roof of the hall comes down over square brick piers, with two
// red brick steps in front. The survey has it as a roof without supports. Outline and heights are the survey's.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { box } from '../../../../../kit/shapes.ts'

const BRICK: Paint = { mat: 'brick', tint: '#6f4336' },
  STEP: Paint = { mat: 'brick', tint: '#6a3b31' },
  TILE: Paint = { mat: 'roof-tile', tint: '#874a33' },
  WOOD: Paint = { mat: 'wood', tint: '#4a3426' }

export default landmark({
  title: 'Porch of St. Aegidii',
  sources: ['Mapillary, miguel_andrade, 25 November 2022', 'Geobasis NRW: outline and heights'],
  at: [144.11, 226.87],
  bearing: 146.2,
  z: 60.13,
  build() {
    const out = new Part(),
      m = out.m,
      x0 = -1.45, // eave towards the court
      x1 = 1.12, // where it meets the roof of the hall
      y0 = -3.35,
      y1 = 3.35,
      z0 = 3.24,
      z1 = 6.42,
      t = 0.16
    const top: V3[] = [
      [x0, y0, z0],
      [x1, y0, z1],
      [x1, y1, z1],
      [x0, y1, z0],
    ]
    m.face(top, TILE)
    m.face(
      [...top].reverse().map((q): V3 => [q[0], q[1], q[2] - t]),
      WOOD,
    )
    m.face(
      [
        [x0, y1, z0 - t],
        [x0, y0, z0 - t],
        [x0, y0, z0],
        [x0, y1, z0],
      ],
      WOOD,
    )
    m.face(
      [
        [x0, y0, z0 - t],
        [x1, y0, z1 - t],
        [x1, y0, z1],
        [x0, y0, z0],
      ],
      WOOD,
    )
    m.face(
      [
        [x1, y1, z1 - t],
        [x0, y1, z0 - t],
        [x0, y1, z0],
        [x1, y1, z1],
      ],
      WOOD,
    )
    // floor and steps, then the piers
    box(m, [0.05, 0, -0.5], 2.2, 6.7, 0.74, 0, STEP)
    box(m, [-1.2, 0, -0.5], 0.34, 7.1, 0.62, 0, STEP)
    box(out.hit, [0.05, 0, -0.5], 2.2, 6.7, 0.74)
    box(out.hit, [-1.2, 0, -0.5], 0.34, 7.1, 0.62)
    for (const y of [-2.95, -1, 1, 2.95]) {
      box(m, [-0.7, y, 0.2], 0.52, 0.52, 3.5, 0, BRICK)
      box(out.hit, [-0.7, y, 0.2], 0.52, 0.52, 3.2)
    }
    return out
  },
})
