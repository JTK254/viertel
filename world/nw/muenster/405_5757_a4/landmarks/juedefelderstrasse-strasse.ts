// The mouth of Jüdefelderstraße: kerbs, the posts at its east side, what hangs on the lamp at the corner, a hedge and a hydrangea before no. 41.
//
// MEASURED: posts, lamp, edges of the pavers from two street photos of June 2024, their eye height corrected with the corner of no. 42; where
// the cars stand from the aerial picture; both agree within 0.3 m.
// ASSUMED: the kerb behind the parked cars, 2.3 m before the houses, as far as the cars leave room.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, lathe, random } from '../../../../../kit/shapes.ts'
import { hedge, hornbeam, hydrangea } from './gruen.ts'
import { NEXT_EAST as EAST } from './kerbs.ts'
import { flat, kerb, leaves, looks, metal, noStop, oblong, post, stickers, walk } from './strasse.ts'

// ---- kerbs: the road lies on the left. The same points as the carriageway in recipe.json
const WEST: readonly V2[] = [
    [201.2, 174.2],
    [203.2, 169.9],
    [206.9, 161.95],
    [211.64, 152.5],
    [215.7, 143.8],
    [219.4, 136.6],
    [219.95, 135.85],
    [221.1, 135.4],
    [221.85, 134.3],
    [222.05, 133.1],
    [221.5, 131.7],
  ],
  STEEL: Paint = { mat: 'metal', tint: '#8f9694' },
  WHITE: Paint = { mat: 'paint', tint: '#e2e1da' },
  BLUE: Paint = { mat: 'paint', tint: '#2b57a5' },
  RED: Paint = { mat: 'paint', tint: '#b4252b' }

/** Dead end, and no stopping from here to the left: both on the lamp at the corner. */
function signs(m: Mesh) {
  const f = looks(228.5, 139.46, walk(228.5, 139.46), 152),
    u = -0.38,
    d = 0.1,
    tee: V2[] = [
      [u - 0.05, 2.63],
      [u + 0.05, 2.63],
      [u + 0.05, 2.97],
      [u + 0.16, 2.97],
      [u + 0.16, 3.06],
      [u - 0.16, 3.06],
      [u - 0.16, 2.97],
      [u - 0.05, 2.97],
    ]
  flat(m, f, oblong(u, 2.88, 0.6, 0.6), d, WHITE, oblong(u, 2.88, 0.57, 0.57))
  flat(m, f, oblong(u, 2.88, 0.57, 0.57), d, BLUE, tee)
  flat(m, f, [tee[0], tee[1], tee[2], tee[7]], d, WHITE)
  flat(m, f, oblong(u, 3.015, 0.32, 0.09), d, RED)
  metal(m, f, oblong(u, 2.88, 0.6, 0.6), d)
  noStop(m, f, u, 2.34, d)
  // the clamps that hold them
  for (const v of [2.75, 2.98, 2.28]) f.block(m, u + 0.05, v, 0.07, v + 0.03, 0.05, 0.085, STEEL)
}

export default landmark({
  title: 'Jüdefelderstraße: Bordsteine, Pfosten, Schilder',
  sources: [
    'Geobasis NRW, terrain and aerial picture (dl-de/zero-2-0)',
    'https://www.mapillary.com/app/?pKey=1189450005826234', // 25 June 2024
    'https://www.mapillary.com/app/?pKey=841299524727300',
  ],
  at: [215, 145],
  bearing: 180, // the program works in the block's own axes
  z: 56,
  build({ fine }) {
    const all = new Part(),
      m = all.m,
      r = random('juedefelder')
    const GREEN = ['#4f692b', '#5c7634', '#445b25', '#6b833f', '#4c6029']
    all.put(hedge([219.95, 133.4], [218.4, 136.7], 0.78, 1.24, GREEN, fine, 'salon'), [0, 0, walk(219.2, 135) - 0.03])
    all.put(hornbeam(11.4, 3.5, 4.4, fine), [231.5, 139.85, walk(231.5, 139.85)])
    all.put(hydrangea(fine), [217.75, 138.25, walk(217.75, 138.25)])
    // posts of grey steel behind the kerb, the first one with a collar of red and white
    for (let i = 0; i < 9; i++) {
      const [x, y] = [225.15 - i * 0.746 + (i ? 0.02 : 0.35), 140.95 + i * 1.41 - (i ? 0 : 0.6)],
        z = walk(x, y)
      post(all, x, y, z, 0.034, 0.98 + r.range(-0.02, 0.03), STEEL)
      if (fine && !i)
        for (const [k, p] of [WHITE, RED, WHITE].entries())
          lathe(
            m,
            [x, y, z + 0.62],
            [
              [0.037, k * 0.1],
              [0.037, k * 0.1 + 0.1],
            ],
            8,
            p,
          )
    }
    if (fine) {
      signs(m)
      stickers(m, [228.5, 139.46, walk(228.5, 139.46)], 0.076, 0.9, 2.05, 18, 'corner lamp')
      kerb(m, WEST, r)
      kerb(m, EAST, r)
      leaves(m, EAST.slice(8), 70, 'juede')
    }
    return new Part().put(all, [-215, -145, -56])
  },
})
