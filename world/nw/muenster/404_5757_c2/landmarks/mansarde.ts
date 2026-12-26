// The dark tiled mansard of the last villa on Himmelreichallee. The survey has only a hipped roof over two full storeys;
// in truth brick ends above the ground floor, a pale band runs round the house, and the upper storey is roof.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, Face, sweep } from '../../../../../kit/shapes.ts'

const TILE: Paint = { mat: 'roof-tile', tint: '#2f2c2b' },
  BAND: Paint = { mat: 'plaster', tint: '#a39c88' },
  FRAME: Paint = { mat: 'paint', tint: '#cfccc2' },
  PANE: Paint = { mat: 'lacquer', tint: '#49545a' },
  FOOT = 62.55,
  EAVE = 66.62

/** White window with a round-headed frame that stands in the slope. */
function dormer(): Part {
  const out = new Part(),
    m = out.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    arc = (w: number, z: number, rise: number, d: number) =>
      Array.from({ length: 7 }, (_, i) => f.at(w / 2 - (i * w) / 6, z + rise * Math.sin((i * Math.PI) / 6), d))
  // cheeks, arched front, glass and bars; the front stands 0.5 m before the wall
  box(m, [0, -0.22, 0], 1.36, 0.5, 2.05, 0, { mat: 'metal', tint: '#3a3a39' })
  m.face([f.at(-0.76, 0, 0.5), f.at(0.76, 0, 0.5), ...arc(1.52, 1.98, 0.3, 0.5)], FRAME)
  f.block(m, -0.84, 1.94, 0.84, 2.04, 0.46, 0.6, FRAME)
  f.panel(m, -0.48, 0.24, 0.48, 1.84, 0.51, PANE)
  f.block(m, -0.03, 0.24, 0.03, 1.84, 0.5, 0.54, FRAME)
  for (const z of [0.75, 1.28]) f.block(m, -0.48, z - 0.02, 0.48, z + 0.02, 0.5, 0.53, FRAME)
  f.block(m, -0.8, -0.02, 0.8, 0.06, 0.4, 0.62, FRAME)
  return out
}

export default landmark({
  title: 'Mansard of the villa at Himmelreichallee 25',
  sources: [
    'Mapillary, sequence by "ramap", 11 April 2020 (picture 1743642319150915 and the ones before it): band, mansard, arched window',
    'Geobasis NRW: outline, eaves and ridge (survey)',
  ],
  at: [0, 0],
  bearing: 180,
  z: 0,
  build({ fine }) {
    const out = new Part(),
      // walls in the order in which the outline runs counter-clockwise, seen from above: the outside is on the right
      runs: { p: V2[]; low?: number; at: number[] }[] = [
        {
          p: [
            [215.11, 72.27],
            [212.39, 76.76],
            [201.34, 70.06],
          ],
          at: [0, 3],
        },
        {
          p: [
            [218.53, 62.52],
            [220.36, 63.63],
            [218.37, 66.92],
          ],
          at: [0, 0],
        },
        {
          p: [
            [209.42, 56.99],
            [218.53, 62.52],
          ],
          low: 63.65,
          at: [2],
        },
      ]
    const win = dormer()
    for (const { p, low, at } of runs) {
      const z = low ?? FOOT,
        line = p
      // concave slope with a kick at its foot
      sweep(
        out.m,
        line,
        low
          ? [
              [0.24, z],
              [0.1, EAVE],
              [0, EAVE],
            ]
          : [
              [0, z],
              [0.5, z],
              [0.3, z + 0.5],
              [0.2, z + 1.3],
              [0.1, EAVE],
              [0, EAVE],
            ],
        0,
        TILE,
      )
      if (low) {
        // nothing below: the low wing stands in front
      } else
        sweep(
          out.m,
          line,
          [
            [0, FOOT - 0.62],
            [0.1, FOOT - 0.62],
            [0.12, FOOT - 0.2],
            [0.42, FOOT - 0.08],
            [0.46, FOOT + 0.01],
            [0, FOOT + 0.01],
          ],
          0,
          BAND,
        )
      if (!fine) continue
      for (let i = 0; i + 1 < p.length; i++) {
        const [a, b] = [p[i], p[i + 1]],
          n = at[i] ?? 0,
          turn = Math.atan2(b[1] - a[1], b[0] - a[0])
        for (let k = 0; k < n; k++) {
          const t = (k + 0.5) / n
          out.put(win, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z + (low ? 0.4 : 0.9)], turn)
        }
      }
    }
    return out
  },
})
