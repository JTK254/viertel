// The jetty at the east end of the moat: a concrete landing on the bank and a narrow wooden deck out over the water.
// x runs along the deck from the bank outwards, z = 0 is the top of the deck.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint } from '../../../../../kit/mesh.ts'
import { box, tube } from '../../../../../kit/shapes.ts'

const DECK: Paint = { mat: 'wood', tint: '#8a7a68', turn: true },
  STEEL: Paint = { mat: 'metal', tint: '#8d9292' },
  CONCRETE: Paint = { mat: 'concrete', tint: '#aaa79d' },
  LONG = 11.9,
  HALF = 0.85

export default landmark({
  title: 'Steg am Schlossgraben',
  sources: ['aerial picture, Geobasis NRW: length, width and landing; height, rails and posts are guessed'],
  at: [238, 64.6],
  bearing: 12.6,
  z: 58.35,
  build({ fine }) {
    const out = new Part(),
      m = out.m
    box(m, [-0.55, 0.9, -1.4], 1.9, 3.9, 1.4, 0, CONCRETE)
    box(out.hit, [-0.55, 0.9, -1.4], 1.9, 3.9, 1.4)
    box(m, [LONG / 2, 0, -0.1], LONG, HALF * 2, 0.1, 0, DECK, true)
    box(out.hit, [LONG / 2, 0, -0.1], LONG, HALF * 2, 0.1)
    for (const s of [-1, 1]) {
      box(m, [LONG / 2, s * (HALF - 0.12), -0.3], LONG, 0.12, 0.2, 0, STEEL, true)
      box(out.hit, [LONG / 2, s * HALF, 0], LONG, 0.06, 1)
      for (const z of fine ? [1, 0.55, 0.12] : [1]) tube(m, [[0.1, s * HALF, z], [LONG, s * HALF, z]], 0.025, fine ? 6 : 3, STEEL) // prettier-ignore
      for (let i = 0; i <= 8; i++) box(m, [0.1 + (i * (LONG - 0.15)) / 8, s * HALF, -0.1], 0.05, 0.05, 1.1, 0, STEEL)
      for (const x of [3.8, 7.6, 11.4]) box(m, [x, s * (HALF - 0.12), -3], 0.16, 0.16, 2.75, 0, STEEL)
    }
    box(out.hit, [LONG, 0, 0], 0.06, HALF * 2, 1)
    for (const z of fine ? [1, 0.55, 0.12] : [1]) tube(m, [[LONG, -HALF, z], [LONG, HALF, z]], 0.025, fine ? 6 : 3, STEEL) // prettier-ignore
    return out
  },
})
