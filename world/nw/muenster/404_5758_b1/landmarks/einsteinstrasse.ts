// What stands between the pavement of Einsteinstraße and the park: round wooden posts with a log rail here and there,
// the old street lamps with their cone of glass, and the blue sign of the shared path. The kit has none of these.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, tube } from '../../../../../kit/shapes.ts'
import { LAMPS, POSTS, SIGN } from './einsteinstrasse-list.ts'

const WOOD: Paint = { mat: 'wood', tint: '#665642' },
  STEEL: Paint = { mat: 'metal', tint: '#858b8a' },
  GLASS: Paint = { mat: 'glow', tint: '#cfcbbd', k: 0.6 },
  BLUE: Paint = { mat: 'plain', tint: '#1f4f97' },
  WHITE: Paint = { mat: 'plain', tint: '#e6e6e2' }

export default landmark({
  title: 'Posts, lamps and sign on the park side of Einsteinstraße',
  at: [0, 0],
  bearing: 180, // so that x and y are those of the block
  z: 60,
  sources: [
    'Mapillary, descilla, 3 December 2021 (picture 733758270840869) and 5 March 2016 (793043074661763): sign, lamps, posts, logs',
    'Mapillary, mpw, 13 March 2016 (146036360824632): distance between the posts',
    'Survey: kerb and ground. Heights are judged by eye; which fields carry a log is only known near the bus stop',
  ],
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      lamp = new Part()
    tube(
      lamp.m,
      [
        [0, 0, -0.2],
        [0, 0, 1],
        [0, 0, 4.7],
      ],
      i => [0.07, 0.065, 0.042][i],
      fine ? 9 : 4,
      STEEL,
    )
    lathe(
      lamp.m,
      [0, 0, 4.7],
      [
        [0.06, 0],
        [0.09, 0.03],
        [0.23, 0.42],
      ],
      fine ? 14 : 5,
      GLASS,
    )
    lathe(
      lamp.m,
      [0, 0, 5.11],
      [
        [0.3, 0],
        [0.31, 0.03],
        [0.12, 0.13],
        [0, 0.15],
      ],
      fine ? 14 : 5,
      STEEL,
    )
    box(lamp.hit, [0, 0, -0.2], 0.18, 0.18, 5)
    for (const p of LAMPS) out.put(lamp, p)
    if (!fine) return out

    const post = new Part()
    lathe(
      post.m,
      [0, 0, -0.3],
      [
        [0.085, 0],
        [0.085, 0.96],
        [0.07, 1],
        [0, 1.01],
      ],
      8,
      WOOD,
    )
    box(post.hit, [0, 0, -0.3], 0.16, 0.16, 1)
    for (const [i, [x, y, z, log]] of POSTS.entries()) {
      out.put(post, [x, y, z])
      if (!log || !i) continue
      const [a, b, c] = POSTS[i - 1]
      tube(
        m,
        [
          [a, b, c + 0.55],
          [x, y, z + 0.55],
        ],
        0.055,
        7,
        WOOD,
        true,
      )
      box(out.hit, [(a + x) / 2, (b + y) / 2, (c + z) / 2], Math.hypot(x - a, y - b), 0.12, 0.62, Math.atan2(y - b, x - a))
    }

    // the blue sign of the path for walkers and cyclists, facing the street
    const [x, y, z] = SIGN
    tube(
      m,
      [
        [x, y, z - 0.2],
        [x, y, z + 2.75],
      ],
      0.03,
      8,
      STEEL,
      true,
    )
    box(out.hit, [x, y, z], 0.08, 0.08, 2.7)
    for (const side of [1, -1]) {
      const f = new Face([x, y, z + 2.45], [-0.477 * side, 0.879 * side, 0]),
        disc = (r: number, d: number, paint: Paint, u = 0, v = 0) =>
          m.face(
            Array.from({ length: 20 }, (_, i) => f.at(u + Math.cos((i * Math.PI) / 10) * r, v + Math.sin((i * Math.PI) / 10) * r, d)),
            paint,
          )
      disc(0.21, 0.035, side > 0 ? WHITE : STEEL)
      if (side < 0) continue
      disc(0.2, 0.038, BLUE)
      // somebody walking above, a bicycle below, as plain shapes
      f.panel(m, -0.16, -0.008, 0.16, 0.008, 0.041, WHITE)
      f.panel(m, -0.02, 0.03, 0.02, 0.11, 0.041, WHITE)
      disc(0.018, 0.041, WHITE, 0, 0.135)
      for (const u of [-0.06, 0.06]) disc(0.036, 0.041, WHITE, u, -0.09)
      f.panel(m, -0.06, -0.065, 0.06, -0.05, 0.043, WHITE)
    }
    return out
  },
})
