// The cold frames of the botanical garden south of the avenue: low brick boxes, one under white film, the others half open.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint } from '../../../../../kit/mesh.ts'
import { box } from '../../../../../kit/shapes.ts'
import { FRAMES } from './einsteinstrasse-list.ts'

const CURB: Paint = { mat: 'concrete', tint: '#8f8b82' },
  FILM: Paint = { mat: 'plain', tint: '#cfd0ca' },
  GLASS: Paint = { mat: 'plain', tint: '#8fa39b' },
  EARTH: Paint = { mat: 'soil', tint: '#54442f' }

export default landmark({
  title: 'Cold frames of the botanical garden',
  at: [0, 0],
  bearing: 180, // so that x and y are those of the block
  z: 60,
  sources: ['aerial picture, Geobasis NRW: place, length, depth and covers; the heights are guessed'],
  build({ fine }) {
    const out = new Part()
    for (const [x, y, w, d, film, z] of FRAMES) {
      box(out.hit, [x, y, z - 0.3], w, d, 0.9)
      if (film) {
        box(out.m, [x, y, z - 0.3], w, d, 0.9, 0, FILM)
        continue
      }
      box(out.m, [x, y, z - 0.3], w, d, 0.7, 0, CURB)
      box(out.m, [x, y, z + 0.4], w - 0.16, d - 0.16, 0.02, 0, EARTH)
      // the panes that are still in place cover the western third
      if (fine) for (let i = 0; i < 4; i++) box(out.m, [x - w / 2 + 0.6 + i * 1.02, y, z + 0.42], 0.98, d, 0.05, 0, GLASS)
    }
    return out
  },
})
