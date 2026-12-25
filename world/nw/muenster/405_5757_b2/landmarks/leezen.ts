// Bicycles leaning along the house walls of Breite Gasse, where the photos of 2019 show them. The kit's rack sets them square to the
// wall, and the pavement is too narrow for that.
//
// Places: read from the two photos named below against the windows beside them, good to 0.4 m. Heights: terrain of the survey.
import { bikeModel, type BikeKind } from '../../../../../kit/bikes.ts'
import { type Landmark, Part } from '../../../../../kit/landmark.ts'
import { Mesh } from '../../../../../kit/mesh.ts'

const AT = [129.63, 170.73] as const,
  Z = 58.46
/** x, y, height of the ground, compass bearing it faces, kind, colour, basket, and to which of its sides the wall lies (1 left, -1 right). */
const BIKES: [number, number, number, number, BikeKind, string, boolean, 1 | -1][] = [
  [129.63, 170.73, 58.46, 126, 'trekking', '#23282b', true, 1],
  [134.15, 167.59, 58.6, 303, 'holland', '#1d1f22', true, -1],
  [139.15, 164.1, 58.75, 306, 'holland', '#26282a', true, -1],
  [140.35, 163.25, 58.77, 122, 'diamond', '#5b1f24', false, 1],
  [158.23, 143.4, 59.22, 306, 'holland', '#8fb4b8', true, 1],
  [151.97, 147.97, 59.09, 299, 'holland', '#1f2123', true, 1],
]
const dye = (tint: string) => {
  const m = new Mesh()
  m.paint({ mat: 'lacquer', tint })
  m.vert(0, 0, 0, 0, 0, 1, 0, 0)
  return [...m.col.subarray(0, 4)]
}
export const leezen: Landmark = {
  title: 'Bicycles in Breite Gasse',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Breite_Gasse,_1,_Mitte,_Münster.jpg, GeorgDerReisende, 2019, CC BY-SA 4.0',
    'https://commons.wikimedia.org/wiki/File:Breite_Gasse_46_Wohnhaus_A_IMG_0806.jpg, RoxFuchs, 2019, CC BY-SA 4.0',
  ],
  at: [AT[0], AT[1]],
  bearing: 180,
  z: Z,
  build({ fine }) {
    const out = new Part()
    if (!fine) return out
    const white = dye('#ffffff')
    for (const [x, y, z, face, kind, tint, basket, side] of BIKES) {
      const from = bikeModel(kind, 2, basket),
        own = dye(tint)
      for (let v = 0; v < from.verts; v++) {
        // the frame of the model is white; it takes the colour of this one
        if (white.every((c, k) => from.col[v * 4 + k] === c)) own.forEach((c, k) => (from.col[v * 4 + k] = c))
        // leaning against the wall
        from.pos[v * 3] += from.pos[v * 3 + 2] * 0.09 * side
      }
      out.m.append(from, [x - AT[0], y - AT[1], z - Z], Math.PI - (face * Math.PI) / 180)
    }
    return out
  },
}
