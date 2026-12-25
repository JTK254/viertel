// Three things on the north wing of the Marstall that a recipe cannot say: the glazed ridge over its middle, the flat
// canopy over the way into the glass stairwell and the pale stone piers beside its corners in the east. The house itself stays the surveyed one, with its windows in the recipe.
// Seen from the south: x runs along the ridge to the east, the car park side looks to −y, z = 0 is the ridge.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import { unit, type Paint } from '../../../../../kit/mesh.ts'
import { box, Face } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

const FRAME: Paint = { mat: 'metal', tint: '#7d8488' },
  EDGE: Paint = { mat: 'metal', tint: '#c9cccb' },
  PIER: Paint = { mat: 'stone', tint: '#c4b699' }
const GLASS: WindowLook = {
  w: 1,
  h: 1,
  sill: 0,
  sashes: 2,
  transom: 0,
  bars: [1, 1],
  frame: '#8b9296',
  fw: 0.05,
  deep: 0,
  arch: 0,
  room: 'dark',
}
/** Fall of both slopes in the survey: 5.66 m on 7.27 m. */
const FALL = 0.7785
/** Six panes on each side, from the aerial picture: [side, how far down in plan]. */
const SIDES: [number, number][] = [
  [-1, 2],
  [1, 2.6],
]
const FROM = -7,
  PANE = 2.35

export default landmark({
  title: 'North wing of the Marstall: glazed ridge, canopy and corner piers',
  at: [100, 48.92],
  bearing: 183.3,
  z: 76.8,
  sources: [
    'Geobasis NRW: ridge and slopes (LoD2 survey), place and number of the panes (aerial picture)',
    'Wikimedia Commons, RoxFuchs, "Schlossplatz 03 Unigebäude D IMG 3041", CC BY-SA 4.0: stairwell and canopy behind the stable',
    'Mapillary, sequence by "Morina", 10 February 2026: piers (pictures 905739331968334 and 1991379691421603)',
  ],
  build() {
    const out = new Part()
    for (const [s, d] of SIDES) {
      const f = new Face([0, s * d, -FALL * d], unit([0, s * FALL, 1])),
        up = Math.hypot(d, FALL * d)
      for (let i = 0; i < 6; i++) {
        const a = FROM + i * PANE,
          [u0, u1] = s < 0 ? [a, a + PANE] : [-a - PANE, -a] // on the north side u runs to the west
        f.block(out.m, u0 + 0.03, 0, u1 - 0.03, up, 0.05, 0.27, FRAME)
        out.panes.add(f, u0 + 0.09, 0.07, u1 - 0.09, up - 0.05, 0.28, GLASS, 0.2 + i * 0.1)
      }
    }
    // the canopy hangs on the south wall, its lower edge about 2.75 m above the car park
    box(out.m, [-31.46, -7.95, -14.75], 3.9, 1.4, 0.14, 0, EDGE, true)
    // piers from the plinth to the eaves, 8 cm proud of the brick: one to the north, two to the east
    box(out.m, [22.3, 7.98, -15.14], 0.95, 0.3, 8.6, 0, PIER)
    for (const [x, y] of [
      [23.41, 6.3],
      [23.07, -13.1],
    ])
      box(out.m, [x, y, -15.14], 0.3, 0.95, 8.6, 0, PIER)
    return out
  },
})
