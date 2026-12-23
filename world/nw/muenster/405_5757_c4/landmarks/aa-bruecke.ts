// The covered stretch of the Aa at Spiekerhof: street, pavements and a paved square lie level over the river, between two
// walls of squared sandstone. The survey only has a deck 5.6 m wide that slopes, and beside it the ground falls into the river bed.
//
// Lines of the walls: aerial picture; height and stone of the walls, the railing at the car park: photos. The two mouths of
// the culvert are ASSUMED (no photo shows them), and so is the level pavement beside Spiekerhof 45: photos of 2021 to 2023
// show the river wall close to the house there, the aerial picture shows tables.
import { band, hole } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, sweep, tube } from '../../../../../kit/shapes.ts'

const SETT: Paint = { mat: 'sett-small', tint: '#676159' }, // the carriageway of the kit
  SLABS: Paint = { mat: 'paving', tint: '#79736a' }, // the pavements of Spiekerhof in recipe.json
  ASPHALT: Paint = 'asphalt',
  WALL: Paint = { mat: 'dressed', tint: '#94876c' },
  COPING: Paint = { mat: 'stone', tint: '#8f8772' },
  KERB: Paint = { mat: 'concrete', tint: '#b3aea4' },
  GUTTER: Paint = { mat: 'sett', tint: '#6f6c68', uv: 1.25 },
  DARK: Paint = { mat: 'concrete', tint: '#4a463d' },
  STEEL: Paint = { mat: 'metal', tint: '#8b9194' }

// Block metres and heights above sea level. Where a surface ends on solid ground it dips 3 cm under it.
const NORTH: V3[] = [
    [13.5, 199.33, 54.37],
    [16.5, 198.55, 54.5],
    [20.1, 197.06, 54.56],
    [31.7, 194.7, 54.67],
    [38, 194.15, 54.35],
  ],
  SOUTH: V3[] = [
    [12.4, 193.8, 54.36],
    [15.4, 193, 54.5],
    [19.3, 192.45, 54.56],
    [30.9, 190.09, 54.67],
    [36.9, 188.72, 54.38],
  ]
// edges of the pavements along the kerbs
const nw: V3 = [16.5, 198.55, 54.52],
  n1: V3 = [20.1, 197.06, 54.68],
  n2: V3 = [27, 195.656, 54.74],
  n3: V3 = [31.7, 194.7, 54.79],
  n4: V3 = [38, 194.15, 54.47],
  s0: V3 = [12.4, 193.8, 54.46],
  s1: V3 = [15.4, 193, 54.6],
  s2: V3 = [19.3, 192.45, 54.68],
  s3: V3 = [25, 191.29, 54.73],
  s4: V3 = [30.9, 190.09, 54.79],
  s5: V3 = [36.9, 188.72, 54.47]
// walls: south of the square, north of the street, along the ledge at Spiekerhof 45, below the car park
const o0: V3 = [5, 187, 54.6],
  o1: V3 = [9.5, 186.15, 54.61],
  o2: V3 = [14.2, 185.25, 54.62],
  o3: V3 = [22.65, 183.62, 54.7],
  p1: V3 = [26.35, 202.2, 54.7],
  p2: V3 = [34, 200.85, 54.74],
  q1: V3 = [27.9, 208.75, 54.82],
  e1: V3 = [34.85, 208, 54.8],
  e2: V3 = [36.35, 219.5, 54.74],
  e3: V3 = [37.6, 229.5, 54.62]

const slabs: V3[][] = [
    // north of the street
    [nw, n1, [21.49, 199.9, 54.66], [17.2, 201.07, 54.53]],
    [n1, n2, p1, [22.1, 202.2, 54.68], [21.49, 199.9, 54.66]],
    [n2, n3, p2, p1],
    [n3, n4, [37.5, 200.1, 54.66], p2],
    [[22.1, 202.2, 54.68], p1, q1, [24.1, 209.75, 54.8], [22.59, 204.03, 54.72]],
    // the square and the pavement in front of Spiekerhof 1
    [o0, o1, [9, 189.3, 54.55], [5, 188.2, 54.55]],
    [o1, o2, [14.4, 190.2, 54.61], [12, 191, 54.51], [9, 189.3, 54.55]],
    [[12, 191, 54.51], [14.4, 190.2, 54.61], s1, s0],
    [o2, o3, [25.5, 183.4, 54.58], [27.3, 186.9, 54.54], s3, s2, s1, [14.4, 190.2, 54.61]],
    [[27.3, 186.9, 54.54], [29.3, 187.3, 54.6], s4, s3],
    [[29.3, 187.3, 54.6], [36.6, 186.25, 54.5], s5, s4],
  ],
  yard: V3[][] = [
    [p2, [37.6, 200.1, 54.66], [38, 208, 54.67], e1],
    [e1, [38, 208, 54.67], [39.6, 219.5, 54.61], e2],
    [e2, [39.6, 219.5, 54.61], [41, 229.1, 54.46], e3],
  ]

// The kit always draws a parapet along both sides of the surveyed deck, and the deck slopes by 0.8 m. These level walls stand round them.
const INNER: [V2, V2][] = [
  [
    [19.9, 197.5],
    [32.1, 195.02],
  ],
  [
    [31.02, 189.68],
    [18.82, 192.16],
  ],
]

const flat = (q: V3): V2 => [q[0], q[1]],
  lift = (l: V3[], h: number) => l.map((q): V3 => [q[0], q[1], q[2] + h])
/** River wall along a path with the water on its right, and the parapet on top of it. */
function riverWall(out: Part, path: V3[], o: { parapet: number; mouth?: { from: number; w: number; h: number } }, fine: boolean) {
  const m = out.m,
    T = 0.42
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]),
      open = o.mouth?.from === i ? o.mouth : null,
      z0 = 51
    m.face(
      [f.at(0, z0), f.at(L, z0), f.at(L, b[2]), f.at(0, a[2])],
      WALL,
      open && fine ? [hole(f, L / 2, z0 + 0.1, open.w, open.h, 0.9)] : [],
    )
    if (open && fine) f.panel(m, 0.2, z0, L - 0.2, 54.2, -0.6, { mat: 'plain', tint: '#14130f' }) // it is dark in there
    if (open && fine) band(m, new Face(f.at(L / 2, z0 + 0.1), f.n), open.w, open.h, 0.9, 0.36, 0.05, { mat: 'stone', tint: '#8c8068' })
    const top = Math.max(a[2], b[2]) + Math.max(o.parapet, 0.1)
    box(
      out.hit,
      [(a[0] + b[0]) / 2 - f.n[0] * (T / 2), (a[1] + b[1]) / 2 - f.n[1] * (T / 2), z0],
      L,
      T,
      top - z0,
      Math.atan2(f.t[1], f.t[0]),
    )
  }
  sweep(
    m,
    path,
    [
      [0, 0],
      [0, o.parapet],
      [-T, o.parapet],
      [-T, -0.2],
    ],
    0,
    WALL,
  )
  sweep(
    m,
    path,
    [
      [0.05, o.parapet],
      [0.05, o.parapet + 0.12],
      [-T - 0.05, o.parapet + 0.12],
      [-T - 0.05, o.parapet],
      [0.05, o.parapet],
    ],
    0,
    COPING,
  )
}
/** Steel railing with upright bars, 20 cm behind the edge of the wall. */
function railing(m: Mesh, path: V3[], fine: boolean) {
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      at = (u: number, h: number): V3 => [
        a[0] + ((b[0] - a[0]) * u) / L,
        a[1] + ((b[1] - a[1]) * u) / L,
        a[2] + ((b[2] - a[2]) * u) / L + h,
      ],
      turn = Math.atan2(b[1] - a[1], b[0] - a[0])
    for (const h of fine ? [0.24, 1.08] : [1.08]) tube(m, [at(0, h), at(L, h)], 0.024, fine ? 6 : 3, STEEL)
    if (!fine) continue
    const n = Math.round(L / 0.16)
    for (let k = 0; k < n; k++) {
      const post = k % 12 === 0
      box(m, at((k * L) / n, post ? 0.1 : 0.24), post ? 0.05 : 0.016, post ? 0.05 : 0.028, post ? 0.98 : 0.84, turn, STEEL)
    }
  }
}

export default landmark({
  title: 'Bridge over the Aa at Spiekerhof',
  sources: [
    'Geobasis NRW, aerial picture and terrain (dl-de/zero-2-0)',
    'https://commons.wikimedia.org/wiki/File:Münster,_Spiekerhof,_Aa_--_2020_--_3270.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster_26.11.21_JM_(4).jpg',
    'https://commons.wikimedia.org/wiki/File:Münster_(Westfalen)_2023_003.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster_(Westfalen)_2023_006.jpg',
  ],
  at: [22, 192],
  bearing: 180, // the program works in the block's own axes
  z: 0,
  build({ fine }) {
    const out = new Part(),
      body = new Part(),
      { m, hit } = body
    for (const [list, p] of [
      [NORTH.slice(1).map((_, i) => [SOUTH[i], SOUTH[i + 1], NORTH[i + 1], NORTH[i]]), SETT],
      [slabs, SLABS],
      [yard, ASPHALT],
    ] as const)
      for (const q of list) {
        m.face(q, p)
        hit.face(q)
      }
    riverWall(body, [o0, o1, o2, o3], { parapet: 0.9, mouth: { from: 2, w: 6.4, h: 2.7 } }, fine)
    riverWall(body, [p2, p1], { parapet: 0.9, mouth: { from: 0, w: 6, h: 2.7 } }, fine)
    riverWall(body, [p1, q1], { parapet: 0.9 }, fine)
    riverWall(body, [e3, e2, e1, p2], { parapet: 0 }, fine)
    const rail = [e3, e2, e1, p2].map(([x, y, z]): V3 => [x + 0.2, y, z])
    railing(m, rail, fine)
    for (let i = 0; i + 1 < rail.length; i++) {
      const [a, b] = [rail[i], rail[i + 1]]
      hit.face([a, b, [b[0], b[1], b[2] + 1.1], [a[0], a[1], a[2] + 1.1]])
    }
    for (const [a, b] of INNER) {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        turn = Math.atan2(b[1] - a[1], b[0] - a[0]),
        mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 54.4]
      box(m, mid, L, 0.5, 1.29, turn, WALL)
      box(m, [mid[0], mid[1], 55.69], L, 0.6, 0.1, turn, COPING, true)
      box(hit, mid, L, 0.5, 1.39, turn)
      for (const [x, y] of [a, b]) {
        box(m, [x, y, 54.3], 0.7, 0.7, 1.57, turn, WALL)
        box(m, [x, y, 55.87], 0.82, 0.82, 0.12, turn, COPING, true)
        box(hit, [x, y, 54.3], 0.7, 0.7, 1.69, turn)
      }
    }
    if (fine) {
      // dark underside, seen through the mouths
      const under = ([o2, o3, [28.5, 190.5, 0], [32, 195, 0], p2, p1, [20.5, 197.5, 0], [15.4, 193, 0]] as V3[]).map(flat)
      m.face(under.map((q): V3 => [q[0], q[1], 53.95]).reverse(), DARK)
      // kerbs and gutters go on from those of the kit
      const kerbN = lift([[13.5, 199.33, 54.49], nw, n1, n2, n3, n4], 0.012),
        kerbS = lift([s5, s4, s3, s2, s1, s0], 0.012)
      for (const k of [kerbN, kerbS])
        sweep(
          m,
          k,
          [
            [0.012, -0.16],
            [0.012, 0],
            [-0.14, 0],
          ],
          0,
          KERB,
        )
      for (const g of [NORTH, [...SOUTH].reverse()])
        sweep(
          m,
          g,
          [
            [0.33, 0.006],
            [0.01, 0.006],
          ],
          0,
          GUTTER,
        )
    }
    return out.put(body, [-22, -192, 0])
  },
})
