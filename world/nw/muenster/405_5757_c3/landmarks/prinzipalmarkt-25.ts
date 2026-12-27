// Prinzipalmarkt 25 and 26: one building in the survey, two houses in the street. Left a front of brown sandstone, carved all over,
// with a gable of scrolls; right one of red brick with light stone and half-round tops. Each has its own saddle roof; a valley of
// sheet metal runs between them. The fronts were measured on two photos taken from across the street and straightened.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { box, tube } from '../../../../../kit/shapes.ts'
import { body, F, lampOf, PALE, roof, site } from './markt-parts.ts'
import { toward } from './prinzipalmarkt-25-zier.ts'
import { laube } from './prinzipalmarkt-25-laube.ts'
import { ARCS as ARCS_LEFT, BOWS as LEFT, DEEP, L25, links } from './prinzipalmarkt-25-links.ts'
import { ARCS as ARCS_RIGHT, BOWS as RIGHT, L26, rechts } from './prinzipalmarkt-25-rechts.ts'

const L = L25 + L26,
  TILE: Paint = { mat: 'roof-tile', tint: '#864e3a' },
  PIPE: Paint = { mat: 'metal', tint: '#54403a' },
  DARK: Paint = { mat: 'metal', tint: '#33383a' }

/** Eaves and ridges of both roofs where the front piece ends (y = Y) and at the yard (y = B), from the survey. */
const Y = 3.6,
  B = 15.5,
  a: V3 = [-0.13, Y, 12.4],
  r1: V3 = [3.95, Y, 19.4],
  v: V3 = [L25, Y, 12.6],
  r2: V3 = [11.1, Y, 18.3],
  e: V3 = [14.1, Y, 12.9],
  A: V3 = [-0.47, B, 12.0],
  R1: V3 = [3.8, B, 19.4],
  V: V3 = [L25, B, 12.6],
  R2: V3 = [11.0, B, 18.3],
  E: V3 = [14.54, B, 12.2]

/** Rain pipe with light bands; it steps aside at `bend`. */
function rainPipe(out: Part, path: V3[], p: Paint, bands: V3[]) {
  tube(out.m, path, 0.05, 6, p)
  for (const q of bands) box(out.m, q, 0.125, 0.125, 0.035, 0, p, true)
}

export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  out.put(links(fine), [0, 0, 0])
  out.put(rechts(fine), [L25, 0, 0])
  out.put(laube({ left: LEFT, right: RIGHT, L, mid: L25, t: DEEP, arcs: [ARCS_LEFT * 2, ARCS_RIGHT * 2] }, fine), [0, 0, 0])

  // ---- roofs: a short piece behind the gables, then the body of the house as the kit builds it
  const front = (q: V3): [V3, V3] => [
    [q[0], 0.42, q[2]],
    [q[0], Y, q[2]],
  ]
  roof(out, { left: front([0, Y, 12.4]), ridge: front(r1), right: front(v), tile: TILE, back: PALE }, fine)
  roof(out, { left: front(v), ridge: front(r2), right: front([L, Y, 12.9]), tile: TILE, back: PALE }, fine)
  const dn = (q: V3, z = -0.5): V3 => [q[0], q[1], z]
  body(
    out,
    {
      id: 'prinzipalmarkt-25',
      foot: [
        [a[0], Y],
        [e[0], Y],
        [E[0], B],
        [A[0], B],
      ],
      walls: [
        [dn(a, 9), dn(e, 9), e, r2, v, r1, a],
        [dn(e), dn(E), E, e],
        [dn(E), dn(A), A, R1, V, R2, E],
        [dn(A), dn(a), a, A],
      ],
      roofs: [
        [a, r1, R1, A],
        [r1, v, V, R1],
        [v, r2, R2, V],
        [r2, e, E, R2],
      ],
      near: [
        {
          top: 17.5,
          ring: [
            [-10.7, 3.6],
            [-9.7, 17.6],
            [-8.7, 17.4],
            [-8.7, 17.3],
            [-0.5, 16.8],
            [-0.1, 3.3],
          ],
        },
        {
          top: 19.8,
          ring: [
            [14.1, 3.4],
            [14.2, 11.7],
            [22.2, 10.9],
            [21.1, 3.1],
          ],
        },
        {
          top: 19.1,
          ring: [
            [22.2, 10.9],
            [14.5, 11.7],
            [14.5, 16.6],
            [12.2, 16.6],
            [12.2, 20.4],
            [10.5, 23.8],
            [9.6, 27.8],
            [23.4, 27.9],
          ],
        },
        {
          top: 11.4,
          ring: [
            [10.4, 24.2],
            [10.5, 23.8],
            [12.2, 20.4],
            [12.2, 15.5],
            [8.8, 15.5],
            [8.8, 23.4],
          ],
        },
        {
          top: 19.8,
          ring: [
            [-0.2, 22.6],
            [8.8, 22.6],
            [8.8, 15.5],
            [-0.5, 15.5],
            [-0.5, 16.8],
          ],
        },
      ],
      edit: {
        style: 'town-plaster',
        wall: { mat: 'plaster', tint: '#cfc9bc' },
        roof: TILE,
        chimneys: 2,
        skylights: 0,
        sides: { s: { rows: [] } },
      },
    },
    fine,
  )
  if (!fine) return out

  // ---- thin iron stays from the stones on top back to the ridges
  for (const [from, to] of [
    [
      [3.89, 0.5, 20.25],
      [3.93, 4.6, 19.55],
    ],
    [
      [10.12, 0.45, 18.85],
      [10.95, 3.4, 18.42],
    ],
  ] as [V3, V3][])
    tube(m, [from, to], 0.013, 3, DARK)
  // ---- what hangs on the walls: the lamps at the left wall of each house, the pipes at the right one
  const lamp = lampOf(true)
  out.on(F, lamp, -0.2, 3.42)
  out.on(F, lamp, L25 + 0.15, 3.42)
  rainPipe(
    out,
    [F.at(7.64, 12.42, 0.09), F.at(7.64, 3.86, 0.09), F.at(7.7, 3.62, 0.13), F.at(7.7, 0.7, 0.13)],
    PIPE,
    [2.3, 6.9, 9.4].map(z => F.at(z < 3 ? 7.7 : 7.64, z, z < 3 ? 0.13 : 0.09)),
  )
  tube(m, [F.at(7.7, 0.78, 0.13), F.at(7.72, 0.55, 0.14), F.at(7.74, 0.35, 0.14), F.at(7.74, -0.2, 0.14)], 0.06, 6, {
    mat: 'metal',
    tint: '#7a463a',
  })
  // the big funnel between Nos 26 and 27
  const u = L25 + 6.28,
    ring = (w: number, d: number, z: number): V3[] => [
      F.at(u - w, z, 0.02 + d),
      F.at(u + w, z, 0.02 + d),
      F.at(u + w, z, 0.02),
      F.at(u - w, z, 0.02),
    ],
    funnel = [ring(0.1, 0.16, 11.68), ring(0.235, 0.33, 12.42), ring(0.285, 0.37, 12.44), ring(0.285, 0.37, 12.6)]
  m.paint(DARK)
  for (let i = 0; i + 1 < funnel.length; i++)
    for (const k of [0, 1, 3]) m.face([funnel[i][k], funnel[i][(k + 1) % 4], funnel[i + 1][(k + 1) % 4], funnel[i + 1][k]])
  m.face(funnel[3])
  toward(m, funnel[0], [0, 0, -1])
  rainPipe(
    out,
    [F.at(u, 11.7, 0.1), F.at(u, 2.5, 0.1), F.at(u + 0.09, 2.1, 0.17), F.at(u + 0.09, 0.05, 0.17)],
    DARK,
    [1.2, 4.6, 7.2, 9.6].map(z => F.at(z < 2.3 ? u + 0.09 : u, z, z < 2.3 ? 0.17 : 0.1)),
  )
  return out
}
export default landmark({
  title: 'Prinzipalmarkt 25 und 26',
  sources: [
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster-Altstadt-Prinzipalmarkt-WUS05190.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Germany_-_panoramio_(16).jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster_1822.JPG',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster_1817.JPG',
    'Geobasis NRW: building models and terrain',
  ],
  ...site([206.43, 147.96], [211.08, 161.24], 60.11),
  build: ({ fine }) => build(fine),
})
