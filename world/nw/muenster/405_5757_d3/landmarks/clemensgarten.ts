// The clipped yews sit inside the continuous low parterre. A short straight
// hedge reads as a box at eye level. Give these their domed shoulders instead.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { lathe, tube } from '../../../../../kit/shapes.ts'

const LEAF: Paint = { mat: 'foliage', tint: '#3e4927' }
const BAR: Paint = { mat: 'metal', tint: '#424b49' }

// Height and radius relative to the path. Part of each profile extends into
// the soil. All three groups reuse the same cut, including in the far model.
function yew(r: number, h: number, fine: boolean) {
  const p = new Part()
  const profile: V2[] = fine
    ? [
        [0.87, -0.16],
        [0.99, 0.04],
        [1, 0.27],
        [0.98, 0.49],
        [0.91, 0.7],
        [0.78, 0.85],
        [0.59, 0.94],
        [0.37, 0.987],
        [0, 1],
      ]
    : [
        [1, -0.16],
        [0.92, 0.68],
        [0.58, 0.96],
        [0, 1],
      ]
  lathe(
    p.m,
    [0, 0, 0],
    profile.map(([x, z]) => [x * r, z * h]),
    fine ? 18 : 8,
    LEAF,
  )
  lathe(
    p.hit,
    [0, 0, -0.18],
    [
      [r * 0.93, 0],
      [r * 0.93, h * 0.78],
      [0, h * 0.78],
    ],
    8,
  )
  return p
}
export default landmark({
  title: 'Clemensgarten',
  sources: [
    'Geobasis NRW DOP and DGM1, hedge outline from OpenStreetMap',
    'https://commons.wikimedia.org/wiki/File:Münster,_Clemenskirche_--_2017_--_9809.jpg',
  ],
  at: [165, 42],
  z: 60.35,
  bearing: 180,
  build({ fine }) {
    const out = new Part(),
      tall = yew(0.81, 1.58, fine),
      low = yew(0.73, 1.43, fine),
      end = yew(1, 1.84, fine)
    for (const [x, y, z] of [
      [162.6, 46.7, 0.04],
      [164.41, 45.6, 0.01],
      [166.3, 43.8, -0.05],
      [168.01, 42.1, -0.06],
      [169.7, 40.6, -0.03],
      [162.8, 43.9, -0.04],
      [164.51, 42.2, -0.08],
      [166, 40.6, -0.06],
      [167.7, 38.7, -0.02],
      [163.6, 51.3, 0.06],
      [155.9, 42.4, 0.04],
    ]) {
      out.put(y > 50 || x < 158 ? end : y > 44 || x > 169 ? tall : low, [x - 165, y - 42, z], x * 0.45)
    }
    // Slim knee rail outside the box edging, following the two concave turns.
    // The posts sit in the hedge margin and do not cut across the gravel.
    if (fine) {
      const path: V2[] = [
        [162.68, 49.57],
        [163.26, 48.98],
        [164.33, 48.91],
        [165.46, 49.18],
        [166.03, 49.55],
        [168.95, 47.41],
        [171.76, 45.32],
        [174.63, 44.21],
        [173.19, 38.04],
        [171.2, 38.04],
        [170.43, 37.5],
        [169.67, 36.73],
        [169.05, 35.8],
        [168.94, 33.94],
        [166.25, 32.9],
        [163.27, 32.15],
        [160.91, 34.87],
        [158.72, 37.43],
        [156.4, 40.14],
      ]
      // Offset from the hedge onto the path, including the inside of its notches.
      const rail = path.map(([x, y]): [number, number, number] => [x - 165, y - 42, 0.35 + 0.0013 * (y - 41) ** 2])
      tube(out.m, rail, 0.035, 6, BAR, true)
      for (const [x, y, z] of rail)
        tube(
          out.m,
          [
            [x, y, -0.19],
            [x, y, z + 0.03],
          ],
          0.036,
          6,
          BAR,
          true,
        )
    }
    return out
  },
})
