// The northern half of the west side: Nos 28 to 38.
// A block may have eight landmark entries, so the models are placed together here. Each stands in its own file and keeps its own origin.
import { facing } from '../../../../../kit/shapes.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import hprinzipalmarkt_28 from './prinzipalmarkt-28.ts'
import hprinzipalmarkt_29 from './prinzipalmarkt-29.ts'
import hprinzipalmarkt_30 from './prinzipalmarkt-30.ts'
import hprinzipalmarkt_32 from './prinzipalmarkt-32.ts'
import hprinzipalmarkt_33 from './prinzipalmarkt-33.ts'
import hprinzipalmarkt_34 from './prinzipalmarkt-34.ts'
import hprinzipalmarkt_35 from './prinzipalmarkt-35.ts'
import hprinzipalmarkt_36 from './prinzipalmarkt-36.ts'
import hprinzipalmarkt_37 from './prinzipalmarkt-37.ts'
import hprinzipalmarkt_38 from './prinzipalmarkt-38.ts'

const HOUSES = [hprinzipalmarkt_28, hprinzipalmarkt_29, hprinzipalmarkt_30, hprinzipalmarkt_32, hprinzipalmarkt_33, hprinzipalmarkt_34, hprinzipalmarkt_35, hprinzipalmarkt_36, hprinzipalmarkt_37, hprinzipalmarkt_38], // prettier-ignore
  [X, Y, Z] = [232, 215, 60.7]

export default landmark({
  title: 'Prinzipalmarkt 28–38',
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
