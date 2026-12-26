// Foot of the red bicycle ramp: end wall with a dark entrance, and the last piece of the eastern side wall. The ramp ends here
// 2.4 m below the yard, so it must lead in under the ground. No free photo shows the entrance: its shape is a guess.
// The eastern end lies 1 m inside 404_5757_b3, as the ramp itself does.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face } from '../../../../../kit/shapes.ts'

const AT: [number, number] = [249, 64.2],
  WALL: Paint = { mat: 'concrete', tint: '#7f7b73' },
  DARK: Paint = { mat: 'paint', tint: '#17191a' },
  TOP = 60.95

export default landmark({
  title: 'Foot of the bicycle ramp',
  sources: ['aerial picture and surface model, Geobasis NRW (dl-de/zero-2-0)'],
  at: AT,
  bearing: 180,
  z: 0,
  build() {
    const P = new Part(),
      /** upright slab from a to b, seen from its right side */
      slab = (a: V2, b: V2): [Face, number] => {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1])
        return [new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0]), l]
      }
    // looks up the ramp, to the north-west
    const [f, l] = slab([251.35, 65.55], [246.75, 62.75])
    f.block(P.m, 0, 56.5, l, TOP, -0.35, 0, WALL)
    f.block(P.m, -0.05, TOP, l + 0.05, TOP + 0.1, -0.4, 0.05, WALL)
    f.block(P.m, 0.7, 57, l - 0.7, 60.3, 0, 0.02, DARK)
    f.block(P.hit, 0, 56.5, l, TOP, -0.35, 0)
    const [e, k] = slab([251.35, 65.55], [249.6, 67.4])
    e.block(P.m, 0, 56.5, k, TOP, -0.3, 0, WALL)
    e.block(P.hit, 0, 56.5, k, TOP, -0.3, 0)
    return new Part().put(P, [-AT[0], -AT[1], 0])
  },
})
