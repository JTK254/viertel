// The southern edge of the block: Königsstraße, Arkaden, Ludgeristraße.
// A block may have eight landmark entries, so the models are placed together here. Each stands in its own file and keeps its own origin.
import { facing } from '../../../../../kit/shapes.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import hdruffelscher_hof from './druffelscher-hof.ts'
import hkoenigsstrasse_59 from './koenigsstrasse-59.ts'
import harkaden from './arkaden.ts'
import hludgeristrasse_110 from './ludgeristrasse-110.ts'
import hludgeristrasse_1 from './ludgeristrasse-1.ts'

// each house with how worn it is: 0 like new, 1 as usual
const HOUSES = [[hdruffelscher_hof, 0.6], [hkoenigsstrasse_59, 0.8], [harkaden, 0.45], [hludgeristrasse_110, 1], [hludgeristrasse_1, 1]] as const, // prettier-ignore
  [X, Y, Z] = [150, 40, 60]

export default landmark({
  title: 'Ludgeristraße und Königsstraße',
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
