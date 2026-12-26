// What stands on the south side of the Domplatz and round the Michaelisplatz.
// A block may have eight landmark entries, so the models are placed together here. Each stands in its own file and keeps its own origin.
import { facing } from '../../../../../kit/shapes.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import hdomplatz_6 from './domplatz-6.ts'
import hdomplatz_1 from './domplatz-1.ts'
import hdomplatz_41 from './domplatz-41.ts'
import hmichaelisplatz_6 from './michaelisplatz-6.ts'
import hmichaelisplatz_2 from './michaelisplatz-2.ts'
import hdomplatz_8 from './domplatz-8.ts'
import hdomplatz_9 from './domplatz-9.ts'

// each house with how worn it is: 0 like new, 1 as usual
const HOUSES = [[hdomplatz_6, 0.4], [hdomplatz_1, 0.15], [hdomplatz_41, 0.5], [hmichaelisplatz_6, 0.7], [hmichaelisplatz_2, 0.8], [hdomplatz_8, 1], [hdomplatz_9, 1]] as const, // prettier-ignore
  [X, Y, Z] = [125, 180, 61]

export default landmark({
  title: 'Domplatz 1–9, 41 und Michaelisplatz',
  sources: [...new Set(HOUSES.flatMap(([h]) => h.sources))],
  at: [X, Y],
  bearing: 180,
  z: Z,
  build({ fine }) {
    const out = new Part()
    for (const [h, wear] of HOUSES) {
      out.m.wear = wear
      if (h.z === undefined) throw new Error(h.title + ' needs a height of its own')
      out.put(h.build({ fine }), [h.at[0] - X, h.at[1] - Y, h.z - Z], facing(h.bearing) - facing(180))
    }
    return out
  },
})
