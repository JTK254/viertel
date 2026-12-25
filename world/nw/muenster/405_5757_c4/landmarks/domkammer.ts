// Domkammer on Horsteberg. The aerial shows nine triangular glazed heads, hidden
// inside the single smooth roof of the survey. Local +x follows the long east wall north.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, tube } from '../../../../../kit/shapes.ts'

const copper: Paint = { mat: 'copper', tint: '#729188' },
  dark: Paint = { mat: 'metal', tint: '#384140' },
  frame: Paint = { mat: 'paint', tint: '#393436' },
  glass: Paint = { mat: 'metal', tint: '#6e898a' },
  pane: Paint = { mat: 'lacquer', tint: '#394345' },
  stone: Paint = { mat: 'rustic', tint: '#b39a7c' },
  trim: Paint = { mat: 'concrete', tint: '#b4aa95' },
  joints: Paint = { mat: 'stone', tint: '#726249' }

function light(fine: boolean) {
  const out = new Part(),
    m = out.m,
    a: V3 = [-2.42, 0, 0],
    b: V3 = [2.42, 0, 0],
    c: V3 = [0, 0, 1.81],
    d: V3 = [-2.42, 3.54, 0],
    e: V3 = [2.42, 3.54, 0],
    g: V3 = [0, 3.54, 1.81]
  m.face([a, b, c], pane)
  m.face([d, g, e], dark)
  m.face([a, c, g, d], dark)
  m.face([c, b, e, g], dark)
  if (!fine) return out
  tube(m, [a, c, b], 0.11, 5, frame)
  tube(m, [c, g], 0.065, 5, dark)
  for (const s of [-1, 1]) {
    const p = (u: number, v: number): V3 => [s * u, v, 1.84 - u * 0.748]
    const pts = [p(0.12, 0.22), p(2.15, 0.22), p(0.12, 3.34)]
    m.face(s > 0 ? pts : pts.reverse(), glass)
    tube(m, [...pts, pts[0]], 0.045, 5, frame)
    for (let i = 1; i < 6; i++) tube(m, [p(0.12, 0.22 + i * 0.52), p(2.15 - i * 0.338, 0.22 + i * 0.52)], 0.029, 4, frame)
  }
  for (let i = -5; i <= 5; i++) {
    const u = i * 0.37
    box(m, [u, -0.025, 0], 0.065, 0.09, 1.78 - Math.abs(u) * 0.745, 0, frame)
  }
  return out
}
export default landmark({
  title: 'Domkammer am Horsteberg',
  sources: [
    'Geobasis NRW LoD2, DOP (dl-de/zero-2-0)',
    'https://commons.wikimedia.org/wiki/File:Münster_20210304_152704.jpg',
    'https://commons.wikimedia.org/wiki/File:Aerial_image_of_the_Münster_Cathedral_(view_from_the_southwest).jpg',
  ],
  at: [96.56, 123.81],
  z: 59.38,
  bearing: 88.4,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      s = light(fine),
      L = 16.48,
      D = 17.97,
      ring: V2[] = [
        [0, 0],
        [L, 0],
        [L, D],
        [0, D],
      ],
      f = new Face([0, 0, 0], [0, -1, 0])
    // Heights of the crests follow 73.05 m LoD2. Soffit and panel breaks are scaled from the east view.
    prism(out.hit, ring, -2, 11.76)
    prism(m, ring, -2, 11.76, stone, copper)
    prism(
      m,
      [
        [-0.27, -0.55],
        [L + 0.27, -0.55],
        [L + 0.27, D + 0.35],
        [-0.27, D + 0.35],
      ],
      10.62,
      11.83,
      dark,
      copper,
    )
    for (let row = 0; row < 3; row++) for (let i = 0; i < 3; i++) out.put(s, [2.82 + i * 5.42, -0.33 + row * 5.9, 11.83])
    // The narrower glazed link against the cloister.
    const link: V2[] = [
      [-6.99, 0.23],
      [0, 0.23],
      [0, D],
      [-6.99, 17.55],
    ]
    prism(out.hit, link, -1.7, 9.16)
    prism(m, link, -1.7, 9.16, stone, tile)
    f.panel(m, -6.99, 0.14, -0.07, 9.1, -0.211, pane)
    for (let i = 0; i < 3; i++) {
      const x = -6.98 + 2.32 * i
      m.face(
        [
          [x, 0.23, 9.14],
          [x + 2.32, 0.23, 9.14],
          [x + 1.16, 0.23, 10.38],
        ],
        tile,
      )
      m.face(
        [
          [x, 0.23, 9.14],
          [x + 1.16, 0.23, 10.38],
          [x + 1.16, D, 10.38],
          [x, D, 9.14],
        ],
        tile,
      )
      m.face(
        [
          [x + 1.16, 0.23, 10.38],
          [x + 2.32, 0.23, 9.14],
          [x + 2.32, D, 9.14],
          [x + 1.16, D, 10.38],
        ],
        tile,
      )
      m.face(
        [
          [x, D, 9.14],
          [x + 1.16, D, 10.38],
          [x + 2.32, D, 9.14],
        ],
        tile,
      )
    }
    if (!fine) return out
    for (let i = 0; i < 9; i++) f.block(m, -6.92 + i * 0.855, -0.22, -6.85 + i * 0.855, 9.23, -0.24, -0.085, frame)
    for (let i = 0; i < 6; i++) f.block(m, -6.99, 0.39 + i * 1.56, 0, 0.49 + i * 1.56, -0.24, -0.11, frame)
    f.block(m, -7, -1.55, 0, 0.3, -0.25, 0.04, trim)
    for (let edge = 0; edge < 4; edge++) {
      const a = ring[edge],
        b = ring[(edge + 1) % 4],
        len = edge % 2 ? D : L,
        wall = new Face([...a, 0], [(b[1] - a[1]) / len, (a[0] - b[0]) / len, 0])
      wall.block(m, 0, -1.8, len, 0.15, 0, 0.14, trim)
      for (let i = 0; i <= 3; i++) {
        const x = 0.22 + ((len - 0.44) * i) / 3
        wall.block(m, x - 0.18, -1.84, x + 0.18, 11.82, 0, 0.43, trim)
        wall.block(m, x - 0.145, 10.57, x + 0.145, 11.87, 0.42, 0.593, trim)
        wall.block(m, x - 0.028, -1.51, x + 0.028, 10.56, 0.43, 0.45, joints)
        if (i === 3) continue
        const mid = x + (len - 0.44) / 6
        wall.block(m, mid - 0.033, 0.24, mid + 0.033, 10.56, 0, 0.022, joints)
        for (const z of [0.33, 3.61, 10.24]) {
          wall.block(m, x + 0.2, z, x + (len - 0.44) / 3 - 0.2, z + 0.14, 0, 0.04, trim)
          wall.block(m, mid - 0.22, z - 0.04, mid + 0.22, z + 0.19, 0.038, 0.067, trim)
        }
        out.stain('ledge', wall, x + 0.22, 9.46, x + (len - 0.44) / 3 - 0.22, 10.6, 0.68)
      }
    }
    for (let i = 0; i < 25; i++) f.block(m, i * 0.674 - 0.16, 10.63, i * 0.674 - 0.132, 11.84, 0.55, 0.584, frame)
    f.block(m, -0.25, 10.92, L + 0.25, 10.98, 0.55, 0.585, frame)
    return out
  },
})
const tile: Paint = { mat: 'roof-tile', tint: '#95573e' }
