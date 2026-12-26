// The houses of the Rothenburg that have a model of their own.
// A block may have eight landmark entries, so the models are placed together here. Each stands in its own file and keeps its own origin.
import { facing } from '../../../../../kit/shapes.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import hrothenburg_2 from './rothenburg-2.ts'
import hrothenburg_14 from './rothenburg-14.ts'
import hrothenburg_32 from './rothenburg-32.ts'
import hrothenburg_35 from './rothenburg-35.ts'
import hrothenburg_44 from './rothenburg-44.ts'
import hrothenburg_45 from './rothenburg-45.ts'
import hrothenburg_53 from './rothenburg-53.ts'
import hrothenburg_52 from './rothenburg-52.ts'
import hrothenburg_51 from './rothenburg-51.ts'
import hrothenburg_3 from './rothenburg-3.ts'
import hrothenburg_12 from './rothenburg-12.ts'
import hrothenburg_11 from './rothenburg-11.ts'

// each house with how worn it is: 0 like new, 1 as usual
const HOUSES = [[hrothenburg_2, 1], [hrothenburg_14, 1], [hrothenburg_32, 1], [hrothenburg_35, 1], [hrothenburg_44, 1], [hrothenburg_45, 1], [hrothenburg_53, 1], [hrothenburg_52, 0.35], [hrothenburg_51, 0.45], [hrothenburg_3, 0.5], [hrothenburg_12, 0.5], [hrothenburg_11, 1]] as const, // prettier-ignore
  [X, Y, Z] = [140, 90, 60]

export default landmark({
  title: 'Rothenburg',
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
