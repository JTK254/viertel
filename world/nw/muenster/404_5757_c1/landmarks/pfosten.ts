// Round wooden posts that keep cars off the verges of the avenue. About 0.8 m high in street pictures; stored once, used
// many times. The kit has only a steel bollard.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint } from '../../../../../kit/mesh.ts'
import { box, lathe } from '../../../../../kit/shapes.ts'
import { POSTS } from './stellen.ts'

const WOOD: Paint = { mat: 'wood', tint: '#5d5348' }

export default landmark({
  title: 'Posts along the verges of the Annette-Allee',
  at: [0, 0],
  bearing: 180,
  z: 57,
  sources: ['Mapillary, sequence by "ramap", 11 April 2020, and Geobasis NRW aerial picture: height by eye, spacing about 1.6 m'],
  build({ fine }) {
    const out = new Part(),
      post = new Part()
    if (fine)
      lathe(post.m, [0, 0, -0.3], [[0.075, 0], [0.075, 1.06], [0.055, 1.1], [0, 1.1]], 9, WOOD) // prettier-ignore
    else box(post.m, [0, 0, 0], 0.13, 0.13, 0.8, 0, WOOD)
    box(post.hit, [0, 0, -0.3], 0.14, 0.14, 1.1)
    for (const [x, y, z] of POSTS) out.put(post, [x, y, z - 57])
    return out
  },
})
