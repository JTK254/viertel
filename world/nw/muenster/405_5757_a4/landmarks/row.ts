// Houses in a row, each in a file of its own, as one landmark: a block may have eight of them.
import { landmark, Part, type Landmark } from '../../../../../kit/landmark.ts'

/** Several landmarks as one. Each file stays a landmark that the tools can check and show alone. */
export const row = (title: string, at: [number, number], z: number, list: readonly Landmark[]): Landmark =>
  landmark({
    title,
    sources: [...new Set(list.flatMap(l => l.sources))],
    at,
    bearing: 180, // the block's own axes
    z,
    build(c) {
      const out = new Part()
      for (const l of list) {
        if (l.z === undefined) throw new Error(`${l.title} needs a height of its own (z)`)
        out.put(l.build(c), [l.at[0] - at[0], l.at[1] - at[1], l.z - z], ((180 - l.bearing) * Math.PI) / 180)
      }
      return out
    },
  })
