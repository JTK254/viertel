// The flat-roofed, cream-coloured villa south of Annette-Allee. The survey still gives it a hipped roof; the aerial picture shows a
// roof terrace with a parapet and a smaller top storey set back from it.
import { holeOf, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, prism, sweep } from '../../../../../kit/shapes.ts'

const WALL: Paint = { mat: 'plaster', tint: '#c9c0a9' },
  CAP: Paint = { mat: 'stone', tint: '#b9b09b' },
  DECK: Paint = { mat: 'paving', tint: '#a39b88' },
  GRAVEL: Paint = { mat: 'roof-flat', tint: '#8f897c' }
const LOW = 6.6,
  HIGH = 9.7

export default landmark({
  title: 'Flat-roofed villa',
  at: [246.6, 87.2],
  bearing: 326,
  sources: [
    'Geobasis NRW: footprint and heights (survey), roof terrace and top storey (aerial picture)',
    'Mapillary, "Morina", 10 August 2025, pictures 758308067000837 and 24473311868929891: colour, storeys, tall narrow windows. South and east side are guessed.',
  ],
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      look = { sashes: 1, transom: 0, bars: [1, 1] as [number, number], frame: '#3b3a38', fw: 0.06, room: 'home' as const },
      slim = stoneWindow({ ...look, w: 0.95, h: 1.9, surround: 0, sill: 0, deep: 0.22, trim: WALL }, fine),
      wide = stoneWindow({ ...look, w: 2.6, h: 2.2, surround: 0, sill: 0, deep: 0.22, trim: WALL, sashes: 3 }, fine),
      at = (part: Part, w: number, h: number, us: number[], v: number): Opening[] => us.map(u => ({ u, v, part, ring: holeOf(w, h) })),
      S = (us: number[], v: number) => at(slim, 0.95, 1.9, us, v),
      W = (us: number[], v: number) => at(wide, 2.6, 2.2, us, v)
    const ring: V2[] = [
        [-9.7, -4.85],
        [9.7, -4.85],
        [9.7, 4.85],
        [-9.7, 4.85],
      ],
      top: V2[] = [
        [-6.4, -2.6],
        [4.6, -2.6],
        [4.6, 3.4],
        [-6.4, 3.4],
      ],
      sides: Opening[][] = [
        [...S([2, 4.6, 7.2, 12.4, 15, 17.4], 3.9), ...S([2, 4.6, 14.8, 17.4], 0.7)],
        [...S([2.4, 7.2], 3.9), ...S([4.8], 0.7)],
        [...W([3, 7.6, 12.2, 16.6], 3.7), ...W([3, 7.6, 12.2, 16.6], 0.4)],
        [...S([2.4, 7.2], 3.9), ...S([4.8], 0.7)],
      ]
    ring.forEach((a, i) => wall(out, a, ring[(i + 1) % 4], -3.5, LOW + 0.55, WALL, sides[i], fine))
    // the way in is through the low entrance building in front, which the recipe dresses
    prism(
      m,
      ring.map(([x, y]): V2 => [x * 0.985, y * 0.97]),
      LOW - 0.02,
      LOW,
      DECK,
    )
    if (fine)
      sweep(
        m,
        ring,
        [
          [0, 0],
          [0.04, 0],
          [0.04, 0.07],
          [-0.3, 0.07],
          [-0.3, -0.5],
        ],
        LOW + 0.55,
        CAP,
        true,
      )
    top.forEach((a, i) =>
      wall(
        out,
        a,
        top[(i + 1) % 4],
        LOW,
        HIGH + 0.3,
        WALL,
        i === 2 ? W([3, 8], LOW + 0.3) : i === 0 ? S([2.2, 8.6], LOW + 0.55) : [],
        fine,
      ),
    )
    prism(m, top, HIGH, HIGH + 0.05, GRAVEL)
    if (fine)
      sweep(
        m,
        top,
        [
          [0, 0],
          [0.04, 0],
          [0.04, 0.06],
          [-0.25, 0.06],
          [-0.25, -0.3],
        ],
        HIGH + 0.3,
        CAP,
        true,
      )
    box(out.hit, [0, 0, -3.5], 19.4, 9.7, LOW + 4, 0)
    box(out.hit, [-0.9, 0.4, LOW], 11, 6, HIGH - LOW, 0)
    return out
  },
})
