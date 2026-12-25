// The dormers of the English department: upright white windows between splayed cheeks, under steep tiled hips. They stand in
// a row over the axes on Johannisstraße; positions are taken from the aerial picture.
import { front as wallFront, stoneWindow } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, tube } from '../../../../../kit/shapes.ts'

const white: Paint = { mat: 'paint', tint: '#dcd9cf' },
  tile: Paint = { mat: 'roof-tile', tint: '#843b1a' }
const rows: [number, number, number, number, number, number, number][] = [
  // first and last axis, number, direction the row looks to, height of the sill
  [122.1, 108.35, 151.8, 104.85, 10, 186.7, 67.75],
  [110.35, 130.2, 115.57, 114.2, 6, 250.2, 67.75],
  [137.6, 116.7, 153.4, 114.85, 6, 6.7, 67.75],
]
/** Wall from left to right, height of the upper edge of the stone frames, axes. */
const ARCHES: [[number, number], [number, number], number, number[]][] = [
  [[116.8, 108.46], [133.46, 106.5], 62.2, [3.3, 6.95, 10.6, 14.25]],
  [[133.46, 106.5], [157.22, 103.72], 62.2, [3.4, 7, 10.6, 14.2, 17.8, 21.2]],
]
// Sources: DOP NRW and
// https://commons.wikimedia.org/wiki/File:Bushaltestelle_Aegidiimarkt-LWL-Museum,_2,_Mitte,_Münster.jpg
// https://commons.wikimedia.org/wiki/File:Münster,_Turm_der_ehemaligen_Sternwarte_--_2020_--_8338.jpg
/** Block coordinates, zero at 56 m above sea level. */
export function dormers(fine: boolean): Part {
  const out = new Part(),
    one = new Part(),
    m = one.m,
    f = wallFront()
  one.on(
    f,
    stoneWindow(
      {
        w: 0.98,
        h: 1.12,
        sashes: 2,
        bars: [2, 3],
        transom: 0,
        frame: '#f1efe6',
        trim: white,
        surround: 0.12,
        proud: 0.03,
        deep: 0.05,
        sill: 0,
      },
      fine,
    ),
    0,
    0.12,
    0.02,
  )
  // cheeks and a frame around the window; the window itself stays open
  box(m, [0, 1.55, -0.35], 1.7, 2.8, 1.6, 0, white)
  if (fine)
    for (const s of [-1, 1])
      tube(
        m,
        [
          [s * 1.05, -0.24, 1.25],
          [0, 0.95, 2.35],
        ],
        0.06,
        6,
        tile,
      )
  if (fine)
    tube(
      m,
      [
        [0, 0.95, 2.35],
        [0, 4.1, 2.35],
      ],
      0.07,
      6,
      tile,
    )
  const w = 0.85,
    E = 1.25,
    T = 2.35,
    p = (x: number, y: number, z: number): V3 => [x, y, z]
  for (const s of [-1, 1]) box(m, [s * 0.77, 0.08, -0.35], 0.17, 0.16, 1.6, 0, white)
  box(m, [0, 0.08, -0.35], 1.4, 0.16, 0.46, 0, white)
  box(m, [0, 0.08, 1.14], 1.4, 0.16, 0.11, 0, white, true)
  // level eave all round, hip to the front
  m.face([p(-w - 0.2, -0.24, E), p(w + 0.2, -0.24, E), p(0, 0.95, T)], tile)
  m.face([p(w + 0.2, -0.24, E), p(w + 0.2, 2.9, E), p(0, 4.1, T), p(0, 0.95, T)], tile)
  m.face([p(-w - 0.2, 2.9, E), p(-w - 0.2, -0.24, E), p(0, 0.95, T), p(0, 4.1, T)], tile)
  box(m, [0, 1.3, E - 0.05], 2 * w + 0.3, 2.98, 0.05, 0, white, true)
  for (const [x, y, X, Y, n, bearing, z] of rows)
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1)
      out.put(one, [x + (X - x) * t, y + (Y - y) * t, z - 56], Math.PI - (bearing * Math.PI) / 180)
    }
  // Flat brick arches over the windows of the first floor along Johannisstraße.
  if (fine)
    for (const [a, b, z, at] of ARCHES) {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        g = new Face([a[0], a[1], z - 56], [(b[1] - a[1]) / l, (a[0] - b[0]) / l, 0])
      for (const u of at) {
        const n = 10,
          R = 2.2,
          half = 0.52
        for (let i = 0; i < n; i++) {
          const w0 = -half + (2 * half * i) / n,
            w1 = -half + (2 * half * (i + 1)) / n,
            q = (r: number, w: number): V3 => g.at(u + r * Math.sin(w), r * Math.cos(w) - R + 0.28, 0.025)
          out.m.face([q(R, w0), q(R, w1), q(R + 0.27, w1), q(R + 0.27, w0)], { mat: 'brick-fine', tint: '#6b3a2e', turn: true })
        }
      }
    }
  // Stone surround of the door on Johannisstraße, up to the edge of the rustic base.
  {
    const f = new Face([116.8, 108.46, -56], [-0.1168, -0.9932, 0]),
      stone: Paint = { mat: 'stone', tint: '#ceb993' }
    f.block(out.m, 13.46, 55.7, 13.7, 58.36, -0.1, 0.07, stone)
    f.block(out.m, 14.8, 55.7, 15.04, 58.36, -0.1, 0.07, stone)
    f.block(out.m, 13.46, 58.3, 15.04, 59.05, -0.1, 0.07, stone)
    f.block(out.m, 13.38, 59.05, 15.12, 59.18, -0.1, 0.16, stone)
    // Stone over the glass door in the west front of the Fürstenberghaus.
    const w = new Face([124.44, 234.53, -56], [-0.9659, 0.2585, 0])
    w.block(out.m, 22.3, 58.24, 24.5, 60.17, -0.1, 0.075, { mat: 'ashlar', tint: '#b6a48b' })
    w.block(out.m, 22.3, 58.24, 24.5, 58.46, -0.1, 0.12, { mat: 'stone', tint: '#d4c09c' })
    // Stone above the glass door beside the observatory tower.
    const g = new Face([109.17, 131.82, -56], [-0.9427, -0.3332, 0])
    g.block(out.m, 1.33, 58.27, 3.27, 59.16, -0.1, 0.02, { mat: 'ashlar', tint: '#ad987d' })
  }
  return out
}
