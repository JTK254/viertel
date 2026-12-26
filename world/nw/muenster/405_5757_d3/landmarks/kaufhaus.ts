// The department store's roof and the two ramps. A block may have eight landmark entries, so these two are placed together here.
// Each stands in its own file and keeps its own origin; both use block metres and look south.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import dach from './kaufhaus-dach.ts'
import rampen from './rampen.ts'

const PARTS = [dach, rampen],
  Z = 60
export default landmark({
  title: 'Kaufhaus, Dach und Rampen',
  sources: [...new Set(PARTS.flatMap(p => p.sources))],
  at: [0, 0],
  bearing: 180,
  z: Z,
  build({ fine }) {
    const out = new Part()
    for (const p of PARTS) out.put(p.build({ fine }), [p.at[0], p.at[1], p.z! - Z])
    return out
  },
})
