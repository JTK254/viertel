// The southern half of the Prinzipalmarkt: Nos 20 to 27 on the west side, 11 to 13 opposite.
// A block may have eight landmark entries, so the models are placed together here. Each stands in its own file and keeps its own origin.
import { facing } from '../../../../../kit/shapes.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import hprinzipalmarkt_20 from './prinzipalmarkt-20.ts'
import hprinzipalmarkt_21 from './prinzipalmarkt-21.ts'
import hprinzipalmarkt_23 from './prinzipalmarkt-23.ts'
import hprinzipalmarkt_24 from './prinzipalmarkt-24.ts'
import hprinzipalmarkt_25 from './prinzipalmarkt-25.ts'
import hprinzipalmarkt_27 from './prinzipalmarkt-27.ts'
import hprinzipalmarkt_11 from './prinzipalmarkt-11.ts'
import hprinzipalmarkt_12 from './prinzipalmarkt-12.ts'
import hprinzipalmarkt_13 from './prinzipalmarkt-13.ts'

const HOUSES = [hprinzipalmarkt_20, hprinzipalmarkt_21, hprinzipalmarkt_23, hprinzipalmarkt_24, hprinzipalmarkt_25, hprinzipalmarkt_27, hprinzipalmarkt_11, hprinzipalmarkt_12, hprinzipalmarkt_13], // prettier-ignore
  [X, Y, Z] = [207, 142, 60]

export default landmark({
  title: 'Prinzipalmarkt 20–27 und 11–13',
  sources: [...new Set(HOUSES.flatMap(h => h.sources))],
  at: [X, Y],
  bearing: 180,
  z: Z,
  build({ fine }) {
    const out = new Part()
    for (const h of HOUSES) {
      if (h.z === undefined) throw new Error(h.title + ' needs a height of its own')
      out.put(h.build({ fine }), [h.at[0] - X, h.at[1] - Y, h.z - Z], facing(h.bearing) - facing(180))
    }
    return out
  },
})
