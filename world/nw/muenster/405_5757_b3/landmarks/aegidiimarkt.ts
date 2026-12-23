// Freestanding columns, soffits and the continuous ribbons of dark windows
// under the projecting parts of the market. The survey retains the roof masses.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint } from '../../../../../kit/mesh.ts'
import { box, Face, lathe } from '../../../../../kit/shapes.ts'

const brick: Paint = { mat: 'brick-fine', tint: '#85473b' },
  trim: Paint = { mat: 'metal', tint: '#473331' },
  slab: Paint = { mat: 'concrete', tint: '#978675' }
export default landmark({
  title: 'Aegidiimarkt',
  sources: [
    'Geobasis NRW LoD2, DENW49AL0000gdHz and DOP NRW',
    'https://commons.wikimedia.org/wiki/File:Aegiidimark_aus_Sicht_Johannisstraße.jpg',
    'https://commons.wikimedia.org/wiki/File:Bushaltestelle_Aegidiimarkt-LWL-Museum,_3,_Mitte,_Münster.jpg',
  ],
  at: [0, 0],
  bearing: 180,
  z: 56.17,
  build({ fine }) {
    const out = new Part(),
      column = new Part()
    lathe(
      column.m,
      [0, 0, -0.7],
      [
        [0.4, 0],
        [0.4, 5.75],
        [0.49, 5.79],
        [0.49, 5.91],
      ],
      fine ? 18 : 8,
      brick,
    )
    box(column.hit, [0, 0, -0.7], 0.65, 0.65, 5.85)
    for (const [x, y, X, Y, bays, depth] of [
      [125.62, 84.71, 114.44, 81.91, 2, 1.72],
      [158.05, 75.06, 146.85, 72.17, 2, 2.1],
      [186.78, 58.03, 171.85, 66.86, 3, 2.36],
      [183.72, 20.61, 192.56, 35.57, 3, 2.15],
      [117.33, 69.54, 145.61, 52.75, 6, 2.16],
      [107.75, 37.11, 112.26, 44.72, 2, 1.78],
      [112.26, 44.72, 109.39, 55.96, 2, 1.78],
      [163.07, 51.94, 170.73, 47.43, 2, 1.89],
      [171.79, 47.7, 174.43, 37.41, 2, 1.69],
    ]) {
      const l = Math.hypot(X - x, Y - y),
        f = new Face([x, y, 0], [(Y - y) / l, (x - X) / l, 0])
      f.block(out.m, 0, 4.92, l, 5.52, -0.03, depth, brick)
      f.block(out.m, 0, 4.91, l, 4.97, 0, depth - 0.08, slab)
      for (let j = 0; j < bays; j++) out.on(f, column, ((j + 0.5) * l) / bays, 0, depth - 0.48)
      if (!fine) continue
      f.block(out.m, 0, 5.17, l, 5.29, depth - 0.1, depth + 0.07, trim)
      for (let j = 0; j < bays; j++) {
        const u = ((j + 0.5) * l) / bays
        f.block(out.m, u - 0.71, 4.83, u + 0.71, 5.06, depth - 0.97, depth - 0.12, trim)
      }
    }
    return out
  },
})
