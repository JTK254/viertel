// The two lower wings of the new Hüffer-Campus building. Its tall part is the landmark "campus" of 404_5757_a3 and reaches down to
// about y 207 here. The survey has none of it. Outline from the aerial picture of 27 February 2026, roofs from the official surface model: 14.7 m for
// the southern wing, 4.8 m for the western one. No free photo of the fronts was found: they repeat the window grid of the tall part.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { V2, V3 } from '../../../../../kit/mesh.ts'
import { sweep } from '../../../../../kit/shapes.ts'
import { body, even, paint, win } from './haus.ts'

const CLINKER = paint('brick-fine', '#7a5145'),
  RIM = paint('concrete', '#a19d93'),
  ROOF = paint('gravel', '#77736a'),
  // both rings end half a metre inside the tall part, so that no wall lies on another
  SOUTH: V2[] = [
    [212.2, 184.7],
    [243, 205.3],
    [235.8, 216.4],
    [223, 208],
    [214, 222],
    [195.6, 209.4],
  ],
  // with the light well between the wings
  WEST: V2[] = [
    [179.4, 235.3],
    [195.9, 209.8],
    [206.8, 217.2],
    [204.9, 220.8],
    [212, 225.4],
    [198, 247.8],
  ]

export default landmark({
  title: 'Hüffer-Campus, lower wings',
  sources: ['aerial picture and surface model, Geobasis NRW (dl-de/zero-2-0)'],
  at: [210, 210],
  bearing: 180,
  z: 60.4,
  build({ fine }) {
    const P = new Part(),
      w = win(
        {
          w: 1.45,
          h: 2.35,
          sashes: 1,
          transom: 0,
          bars: [1, 1],
          frame: '#3a3d40',
          fw: 0.06,
          deep: 0.28,
          surround: 0,
          sill: 0,
          trim: CLINKER,
          room: 'office',
        },
        fine,
      )
    for (const [ring, top, floors] of [
      [SOUTH, 14.7, 4],
      [WEST, 4.8, 1],
    ] as [V2[], number, number][]) {
      body(P, ring, -1, top, CLINKER, fine, (_, L) =>
        Array.from({ length: floors }, (_, f) => ({ v: 0.55 + f * 3.48, win: w, at: even(Math.floor((L - 1) / 2.75), 0.5, L - 0.5) })),
      )
      P.m.face(
        ring.map((q): V3 => [q[0], q[1], top - 0.35]),
        ROOF,
      )
      sweep(
        P.m,
        ring,
        [
          [0, -0.35],
          [0.06, -0.35],
          [0.06, 0.05],
          [-0.4, 0.05],
          [-0.4, -0.35],
        ],
        top,
        RIM,
        true,
      )
    }
    return new Part().put(P, [-210, -210, 0])
  },
})
