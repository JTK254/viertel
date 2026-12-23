// The bell tower behind the church. Schlaun set it on the sacristy in the middle of the hospital; since the outside was rebuilt
// from 1956 to 1959 without the hospital it stands free, on a foot designed anew: broad and square, below a slim shaft with cut
// corners, a clock towards the west and a hollow copper spire. A low passage joins it to the church; an open flight of steps leads up to its door on the south side.
import { front, stoneWindow } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, sweep, tube } from '../../../../../kit/shapes.ts'
import {
  arched,
  bow,
  type Bow,
  COPPER,
  DARK_BRICK,
  field,
  GILT,
  GUTTER,
  reveal,
  rim,
  SAND,
  skin,
  sunk,
  type Cut,
} from './clemenskirche-bow.ts'
import { cross } from './clemenskirche-roof.ts'

/** Half width and half depth of the foot and of the shaft, and how much its corners are cut. */
const FOOT: V2 = [2.44, 2.98],
  SHAFT: V2 = [1.9, 2.5],
  CUT = 0.72
/** Heights: cornice of the foot, foot of the shaft, stone band, top of the walls, gutter, spire. */
const H = { foot: 10.65, shaft: 11.6, band: 18.3, belfry: 19.15, wall: 24.35, eaves: 24.95, ball: 30.4 }

const oct = (x: number, y: number, c: number): V2[] => [
  [-x + c, -y],
  [x - c, -y],
  [x, -y + c],
  [x, y - c],
  [x - c, y],
  [-x + c, y],
  [-x, y - c],
  [-x, -y + c],
]
const rect = ([x, y]: V2): V2[] => [
  [-x, -y],
  [x, -y],
  [x, y],
  [-x, y],
]
const sides = (ring: V2[]): Bow[] => ring.map((a, i) => bow(a, ring[(i + 1) % ring.length]))

/** Bell opening with slanting boards in a stone frame with ears. Origin: middle of the sill. */
function louvre(w: number, h: number, rise: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = front(),
    b = bow([-2, 0], [2, 0])
  if (!fine) {
    f.block(m, -w / 2 - 0.2, -0.2, w / 2 + 0.2, h + 0.2, -0.1, 0.05, SAND)
    f.panel(m, -w / 2, 0, w / 2, h - rise * 0.5, 0.06, { mat: 'wood', tint: '#33302b' })
    return p
  }
  const A = arched(2, 0, w, h, rise, 10),
    B = arched(2, -0.2, w + 0.42, h + 0.41, rise ? rise + 0.1 : 0, 10)
  rim(m, b, A.ring, B.ring, 0.06, SAND, false)
  reveal(m, b, A.ring, 0.06, -0.5, SAND)
  if (rise)
    for (const s of [-1, 1])
      f.block(m, s * (w / 2 + 0.17) - 0.17, h - rise - 0.12, s * (w / 2 + 0.17) + 0.17, h - rise + 0.14, 0, 0.075, SAND)
  f.panel(m, -w / 2 - 0.05, -0.05, w / 2 + 0.05, h + 0.05, -0.48, { mat: 'paint', tint: '#15140f' })
  const n = Math.round(h / 0.36),
    BOARD: Paint = { mat: 'wood', tint: '#574a3d' }
  for (let i = 0; i < n; i++) {
    const z = 0.06 + (i * h) / n,
      top = z + 0.29
    if (top > h - 0.04) break
    const x = Math.min(w / 2, rise && top > h - rise ? (w / 2) * Math.sqrt(Math.max(0, 1 - ((top - h + rise) / rise) ** 2)) + 0.02 : w / 2)
    m.face([f.at(-x, z, -0.12), f.at(x, z, -0.12), f.at(x, top, -0.27), f.at(-x, top, -0.27)], BOARD)
    m.face([f.at(-x, z, -0.3), f.at(x, z, -0.3), f.at(x, z, -0.12), f.at(-x, z, -0.12)], BOARD)
  }
  return p
}
/** Clock without a face: gilded numerals and hands on a dark disc. */
function dial(r: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = front(),
    n = fine ? 36 : 12,
    ring = (R: number, d: number) =>
      Array.from({ length: n }, (_, i): V3 => f.at(Math.cos((i / n) * 6.2832) * R, Math.sin((i / n) * 6.2832) * R, d))
  m.face(ring(r, 0.1), { mat: 'paint', tint: '#1c1c1a' })
  if (!fine) return p
  const [a, b, c] = [ring(r, 0.1), ring(r, 0.13), ring(r - 0.05, 0.13)]
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    m.face(
      [
        b[i],
        f.at(Math.cos((i / n) * 6.2832) * r, Math.sin((i / n) * 6.2832) * r, 0),
        f.at(Math.cos((j / n) * 6.2832) * r, Math.sin((j / n) * 6.2832) * r, 0),
        b[j],
      ],
      { mat: 'paint', tint: '#1c1c1a' },
    )
    m.face([b[i], b[j], c[j], c[i]], { mat: 'paint', tint: '#6b5a30' })
  }
  const stroke = (t: number, x0: number, r0: number, x1: number, r1: number, w: number, d = 0.115) => {
    // a bar between two points of the dial, x across and r outwards, in the direction t (clockwise from twelve)
    const [cs, sn] = [Math.cos(t), Math.sin(t)],
      q = (x: number, k: number): V3 => f.at(x * cs + k * sn, k * cs - x * sn, d),
      l = Math.hypot(x1 - x0, r1 - r0),
      [nx, nr] = [((r1 - r0) / l) * w, (-(x1 - x0) / l) * w]
    m.face([q(x0 + nx, r0 + nr), q(x1 + nx, r1 + nr), q(x1 - nx, r1 - nr), q(x0 - nx, r0 - nr)], GILT)
  }
  const ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'],
    [r0, r1] = [r * 0.62, r * 0.88]
  ROMAN.forEach((s, i) => {
    const t = (i / 12) * Math.PI * 2,
      g = 0.052
    let x = -((s.length - 1) * g) / 2
    for (const k of s) {
      if (k === 'I') stroke(t, x, r0, x, r1, 0.011)
      else if (k === 'V') {
        stroke(t, x, r0, x - 0.035, r1, 0.011)
        stroke(t, x, r0, x + 0.035, r1, 0.011)
      } else {
        stroke(t, x - 0.032, r0, x + 0.032, r1, 0.011)
        stroke(t, x + 0.032, r0, x - 0.032, r1, 0.011)
      }
      x += g
    }
  })
  for (const [t, l, w] of [
    [(10.15 / 12) * 6.2832, r * 0.56, 0.03],
    [(9 / 60) * 6.2832, r * 0.84, 0.02],
  ]) {
    stroke(t, 0, -l * 0.24, 0, l, w, 0.15)
    stroke(t, 0, l * 0.55, 0, l * 0.72, w * 2.2, 0.151)
  }
  return p
}

export function tower(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  // ---- foot: plain brick with a sunk field on each side, a pair of white windows to the west
  const wins = [
    {
      v: 2.85,
      part: stoneWindow(
        { w: 0.98, h: 2.55, surround: 0.17, proud: 0.03, sill: 0.1, transom: 0.7, bars: [2, 4], deep: 0.16, trim: SAND, room: 'home' },
        fine,
      ),
    },
    {
      v: 7.55,
      part: stoneWindow(
        { w: 0.98, h: 1.45, surround: 0.17, proud: 0.03, sill: 0.1, transom: 0, bars: [2, 4], deep: 0.16, trim: SAND, room: 'home' },
        fine,
      ),
    },
  ]
  sides(rect(FOOT)).forEach((b, i) => {
    const west = i === 2,
      w = b.L - 2.2,
      cut = field(b, b.L / 2, 0, w, 9.45),
      holes: Cut[] = west ? [arched(b.L / 2, 2.85, 0.98, 2.55), arched(b.L / 2, 7.55, 0.98, 1.45)] : []
    skin(m, b, { v0: -1.2, v1: H.foot - 0.5, holes: fine ? [cut] : [] }, DARK_BRICK)
    if (fine) sunk(m, b, cut, 0.09, DARK_BRICK, holes)
    if (west) for (const q of wins) out.on(b.face(b.L / 2, fine ? -0.09 : 0.04), q.part, 0, q.v)
  })
  sweep(
    m,
    rect(FOOT),
    [
      [0.07, -1.2],
      [0.07, 0.3],
      [0, 0.36],
    ],
    0,
    { mat: 'dressed', tint: '#a39274' },
    true,
  )
  sweep(
    m,
    rect(FOOT),
    fine
      ? [
          [0, 0],
          [0.05, 0.02],
          [0.05, 0.16],
          [0.12, 0.22],
          [0.26, 0.34],
          [0.3, 0.38],
          [0.3, 0.5],
        ]
      : [
          [0, 0],
          [0.3, 0.38],
          [0.3, 0.5],
        ],
    H.foot - 0.5,
    SAND,
    true,
  )
  // copper skirt from the square foot to the shaft with its cut corners
  const low = rect([FOOT[0] + 0.33, FOOT[1] + 0.33]).map((q): V3 => [q[0], q[1], H.foot + 0.02]),
    high = oct(SHAFT[0], SHAFT[1], CUT).map((q): V3 => [q[0], q[1], H.shaft + 0.05])
  m.paint(COPPER)
  for (let i = 0; i < 4; i++) {
    m.face([low[i], low[(i + 1) % 4], high[i * 2 + 1], high[i * 2]])
    m.face([low[(i + 1) % 4], high[i * 2 + 2 > 7 ? 0 : i * 2 + 2], high[i * 2 + 1]])
  }
  if (fine)
    sweep(
      m,
      rect([FOOT[0] + 0.28, FOOT[1] + 0.28]),
      [
        [0, 0],
        [0.07, -0.03],
        [0.08, 0.04],
        [0, 0.05],
      ],
      H.foot,
      COPPER,
      true,
    )

  // ---- shaft
  const S = oct(SHAFT[0], SHAFT[1], CUT),
    wide = louvre(1.4, 3.5, 0.45, fine),
    under = louvre(1.12, 2.7, 0, fine)
  sides(S).forEach((b, i) => {
    const main = i % 2 === 0,
      u = b.L / 2,
      w = main ? b.L - 0.75 : 0.34,
      west = i === 4,
      long = i === 2 || i === 6
    const a = field(b, u, H.shaft + 0.35, w, H.band - 0.55 - H.shaft - 0.35),
      c = field(b, u, H.belfry + 0.5, w, H.wall - 0.35 - H.belfry - 0.5),
      // the narrow sides carry the clock; their openings are lower
      hole = west || !long ? arched(u, H.belfry + 0.95, 1.12, 2.7) : arched(u, H.belfry + 0.95, 1.4, 3.5, 0.45)
    skin(m, b, { v0: H.shaft - 0.6, v1: H.band + 0.05, holes: fine ? [a] : [] }, DARK_BRICK)
    skin(m, b, { v0: H.belfry - 0.05, v1: H.wall + 0.05, holes: fine ? [c] : [] }, DARK_BRICK)
    if (fine) {
      sunk(m, b, a, 0.07, DARK_BRICK)
      sunk(m, b, c, 0.07, DARK_BRICK, main ? [hole] : [])
    }
    if (main) {
      const f = b.face(u, fine ? -0.07 : 0)
      out.on(f, long ? wide : under, 0, H.belfry + 0.95)
      if (west) out.on(f, dial(0.78, fine), 0, H.belfry + 3.72)
    }
  })
  sweep(
    m,
    S,
    fine
      ? [
          [0, 0],
          [0.07, 0.05],
          [0.07, 0.5],
          [0.12, 0.56],
          [0.12, 0.66],
          [0, 0.86],
        ]
      : [
          [0, 0],
          [0.09, 0.05],
          [0.09, 0.62],
          [0, 0.86],
        ],
    H.band,
    SAND,
    true,
  )
  sweep(
    m,
    S,
    fine
      ? [
          [0, 0],
          [0.05, 0],
          [0.05, 0.14],
          [0.12, 0.2],
          [0.16, 0.32],
          [0.3, 0.42],
          [0.34, 0.45],
          [0.34, 0.58],
        ]
      : [
          [0, 0],
          [0.34, 0.45],
          [0.34, 0.6],
        ],
    H.wall,
    SAND,
    true,
  )
  sweep(
    m,
    S,
    [
      [0.3, 0],
      [0.42, 0.02],
      [0.46, 0.13],
      [0.36, 0.14],
    ],
    H.eaves - 0.04,
    { mat: 'copper', tint: '#7fa595' },
    true,
  )
  // ---- spire: eight hollow sides, wide at the gutter and thin as an arm under the ball
  const curve: V2[] = [
      [1.17, 0.1],
      [1.05, 0.4],
      [0.86, 0.96],
      [0.62, 1.56],
      [0.47, 2.05],
      [0.35, 2.55],
      [0.235, 3.2],
      [0.155, 3.75],
      [0.115, 4.35],
      [0.08, 5.2],
    ],
    use = fine ? curve : [curve[0], curve[2], curve[4], curve[6], curve[9]],
    tier = (q: V2): V3[] => {
      // the long plan of the shaft turns into an even one on the way up
      const t = Math.min(1, (1.17 - q[0]) / 0.75),
        x = SHAFT[0] * q[0],
        y = (SHAFT[1] * (1 - t) + SHAFT[0] * t) * q[0],
        c = (CUT * (1 - t) + SHAFT[0] * 0.586 * t) * q[0]
      return oct(x, y, c).map((v): V3 => [v[0], v[1], H.eaves + q[1]])
    },
    rows = use.map(tier)
  m.paint(COPPER)
  for (let j = 0; j + 1 < rows.length; j++)
    for (let i = 0; i < 8; i++) {
      const k = (i + 1) % 8
      m.face([rows[j][i], rows[j][k], rows[j + 1][k]])
      m.face([rows[j][i], rows[j + 1][k], rows[j + 1][i]])
    }
  if (fine)
    for (let i = 0; i < 8; i++)
      tube(
        m,
        rows.map(r => r[i]),
        j => 0.03 - j * 0.002,
        5,
        { mat: 'copper', tint: '#79ab97' },
      )
  out.put(cross(0.2, 1.7, fine), [0, 0, H.ball], 0)
  if (!fine) return out
  lathe(
    m,
    [0, 0, H.ball - 0.3],
    [
      [0.1, 0],
      [0.13, 0.03],
      [0.1, 0.07],
      [0.07, 0.14],
    ],
    10,
    COPPER,
  )
  // rain pipe on the church side
  tube(
    m,
    [
      [-1.2, -FOOT[1] - 0.08, H.foot - 0.4],
      [-1.2, -FOOT[1] - 0.08, 0.1],
    ],
    0.05,
    6,
    { mat: 'copper', tint: '#5f8a7b' },
  )
  return out
}

/** The low passage between tower and church, and the steps up to its door. In the coordinates of the church. */
export function passage(out: Part, fine: boolean) {
  const m = out.m,
    [x0, x1, y0, y1] = [-1.55, 1.55, 10.3, 12.1],
    floor = 2.0,
    top = 4.45
  const south = bow([x0, y1], [x0, y0]),
    north = bow([x1, y0], [x1, y1]),
    door = arched(south.L / 2, floor, 0.98, 2.1, 0.14)
  skin(m, south, { v0: -1, v1: top, holes: fine ? [door] : [] }, DARK_BRICK)
  skin(m, north, { v0: -1, v1: top }, DARK_BRICK)
  const f = south.face(south.L / 2)
  if (fine) reveal(m, south, door.ring, 0, -0.35, DARK_BRICK)
  f.panel(m, -0.52, floor, 0.52, floor + 2.12, fine ? -0.18 : 0.03, { mat: 'paint', tint: '#a08a66' })
  box(out.hit, [0, 11.2, -1], x1 - x0, 1.8, top + 1.4)
  // canopy: a little lead roof that reaches out over the landing
  const LEADED: Paint = { mat: 'metal', tint: '#4d5552' }
  m.face(
    [
      [x0 - 1.0, y1, top],
      [x0 - 1.0, y0, top],
      [0, y0, top + 0.62],
      [0, y1, top + 0.62],
    ],
    LEADED,
  )
  m.face(
    [
      [x1 + 0.25, y0, top],
      [x1 + 0.25, y1, top],
      [0, y1, top + 0.62],
      [0, y0, top + 0.62],
    ],
    LEADED,
  )
  m.face(
    [
      [x0 - 1.0, y0, top - 0.02],
      [x0 - 1.0, y1, top - 0.02],
      [x1 + 0.25, y1, top - 0.02],
      [x1 + 0.25, y0, top - 0.02],
    ],
    { mat: 'wood', tint: '#6b5a45' },
  )
  new Face([x0 - 1.0, y1, 0], [-1, 0, 0]).block(m, 0, top - 0.14, y1 - y0, top + 0.03, -0.1, 0.02, { mat: 'wood', tint: '#5d4f3e' })
  // landing and steps, open underneath, going down to the south
  const STEEL: Paint = { mat: 'paint', tint: '#5f7a74' },
    TREAD: Paint = { mat: 'concrete', tint: '#8e8a80' },
    n = 11,
    run = 0.29,
    a = 10.72,
    b = 11.84,
    mid = (a + b) / 2,
    lx = x0 - 1.05
  box(m, [(x0 + lx) / 2, mid, floor - 0.1], x0 - lx, b - a, 0.1, 0, TREAD, true)
  box(out.hit, [(x0 + lx) / 2, mid, -0.3], x0 - lx, b - a, floor + 0.3)
  for (let i = 1; i <= n; i++) {
    const z = floor * (1 - i / (n + 1)),
      x = lx - (i - 0.5) * run
    box(m, [x, mid, z - 0.06], run + 0.03, b - a, 0.06, 0, TREAD, true)
    box(out.hit, [x, mid, -0.3], run + 0.01, b - a, z + 0.3)
  }
  if (!fine) return
  const end = lx - n * run
  for (const y of [a + 0.03, b - 0.03]) {
    tube(
      m,
      [
        [x0, y, floor - 0.12],
        [lx, y, floor - 0.12],
        [end, y, 0],
      ],
      0.05,
      4,
      STEEL,
    )
    for (const [k, r] of [
      [0.98, 0.024],
      [0.74, 0.013],
      [0.5, 0.013],
      [0.26, 0.013],
    ])
      tube(
        m,
        [
          [x0 + (y > mid ? -0.02 : -0.02), y, floor + k],
          [lx, y, floor + k],
          [end, y, 0.12 + k],
        ],
        r,
        6,
        STEEL,
      )
    for (const [x, z] of [
      [x0 - 0.05, floor],
      [lx, floor],
      [(lx + end) / 2, floor / 2],
      [end, 0],
    ])
      tube(
        m,
        [
          [x, y, z - 0.1],
          [x, y, z + (x === end ? 1.1 : 0.98)],
        ],
        0.02,
        6,
        STEEL,
      )
  }
}
export const TOWER = { at: [-0.22, 14.88] as V2, turn: -0.02, foot: FOOT }
