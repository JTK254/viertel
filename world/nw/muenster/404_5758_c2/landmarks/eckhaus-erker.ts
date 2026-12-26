// What the corner house Wilhelmstraße 26 carries on its south front: two rounded oriels over three floors on moulded stone
// feet, and iron balconies between and beside them. The house itself, its stone ground floor and its roof are in the recipe.
// The front looks south-south-west: x runs east along it, zero is its middle. Placed by eye from street pictures against the
// surveyed front of 19.8 m; the reliefs on it are left out, because nobody has found out who carved them.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { sweep } from '../../../../../kit/shapes.ts'
import { holeOf, ironBalcony, stoneWindow, wall } from '../../../../../kit/classical.ts'

const PLASTER: Paint = { mat: 'plaster', tint: '#bdb4a1' },
  STONE: Paint = { mat: 'stone', tint: '#93805f' },
  LEAD: Paint = { mat: 'metal', tint: '#4b4c4b' }
const HALF = 9.915,
  FLOORS = [5.5, 9.25, 13],
  FOOT = 5.35,
  TOP = 16.7
/** Middle of each oriel and each row of balconies, counted from the corner of Schmale Straße. */
const ORIELS = [2.75, 9.75],
  BALCONIES = [5.75, 13.3, 16.9]

export default landmark({
  title: 'Oriels and balconies of Wilhelmstraße 26',
  at: [32.66, 121.44],
  bearing: 202.2,
  sources: [
    'Mapillary, sequence by "Morina", 10 February 2026: south front from the junction (pictures 1329429449225652 and 1612072733476622)',
    'Geobasis NRW: length and height of the front',
  ],
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      n = 5,
      win = stoneWindow(
        {
          w: 0.62,
          h: 1.95,
          sashes: 1,
          transom: 0.68,
          bars: [1, 1],
          frame: '#4a3a2e',
          fw: 0.06,
          deep: 0.13,
          room: 'home',
          surround: 0.1,
          trim: STONE,
          proud: 0.03,
        },
        fine,
      )
    for (const u of ORIELS) {
      const bow: V2[] = Array.from({ length: n + 1 }, (_, i) => {
        const a = ((i / n - 0.5) * Math.PI * 172) / 180
        return [u - HALF + Math.sin(a) * 1.45, -Math.cos(a) * 0.95]
      })
      for (let i = 0; i < n; i++) {
        const [a, b] = [bow[i], bow[i + 1]],
          L = Math.hypot(b[0] - a[0], b[1] - a[1])
        wall(
          out,
          a,
          b,
          FOOT,
          TOP,
          PLASTER,
          i === 0 || i === n - 1 ? [] : FLOORS.map(z => ({ u: L / 2, v: z + 0.75, part: win, ring: holeOf(0.62, 1.95) })),
          fine,
        )
        m.face(
          [
            [...a, TOP],
            [u - HALF, 0.05, TOP + 0.5],
            [...b, TOP],
          ] as V3[],
          LEAD,
        )
      }
      sweep(
        m,
        bow,
        [
          [-0.9, -1.15],
          [-0.62, -0.95],
          [-0.36, -0.55],
          [-0.1, -0.3],
          [0, 0],
        ],
        FOOT,
        STONE,
      )
      for (const z of [FOOT, ...FLOORS.slice(1).map(z => z + 0.35), TOP - 0.3])
        sweep(
          m,
          bow,
          [
            [0, 0],
            [0.1, 0.05],
            [0.13, 0.2],
            [0, 0.26],
          ],
          z,
          STONE,
        )
    }
    const balcony = ironBalcony(1.75, 0.8, 0.95, fine, STONE)
    for (const u of BALCONIES) for (const z of FLOORS) out.put(balcony, [u - HALF, 0, z])
    return out
  },
})
