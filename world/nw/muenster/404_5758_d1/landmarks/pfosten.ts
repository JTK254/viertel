// The short plain stone posts round the oval lawn, along the cobbled crossing and beside the car park. The kit has only a
// steel bollard. About 0.6 m high in street pictures; each one is stored once and used many times.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import { box, lathe } from '../../../../../kit/shapes.ts'
import type { Paint } from '../../../../../kit/mesh.ts'
import { POSTS } from './pfosten-list.ts'

const STONE: Paint = { mat: 'stone', tint: '#7b7266' }

export default landmark({
  title: 'Stone posts at the oval lawn and the Promenade',
  at: [0, 0],
  bearing: 180,
  z: 59,
  sources: [
    'Geobasis NRW: where they stand (aerial picture)',
    'Mapillary, sequence by "Morina", 10 February 2026: shape and height (pictures 1991379691421603 and 2283341178825340)',
  ],
  build({ fine }) {
    const out = new Part(),
      post = new Part()
    if (fine)
      lathe(
        post.m,
        [0, 0, -0.3],
        [
          [0.125, 0],
          [0.12, 0.8],
          [0.1, 0.88],
          [0.05, 0.92],
          [0, 0.93],
        ],
        10,
        STONE,
      )
    else box(post.m, [0, 0, 0], 0.22, 0.22, 0.6, 0, STONE)
    box(post.hit, [0, 0, -0.3], 0.22, 0.22, 0.92, 0)
    for (const [x, y, z] of POSTS) out.put(post, [x, y, z])
    return out
  },
})
