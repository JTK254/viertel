// The open bell tower on the ridge of the east wing: a copper base, four posts, a clock ring towards either side, two bells and a flat copper hat.
// The front (−y) looks east, over the portal of the covered walk. z = 0 is the model's ground, the tower begins below the ridge.
import { GOLD } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, tube } from '../../../../../kit/shapes.ts'
import { RIDGE } from './juridicum-teile.ts'

const /** Gilded sheet in full sun: the kit's gold mirrors the sun on flat pieces and burns out. */ GILT: Paint = {
    mat: 'paint',
    tint: '#a87a10',
  },
  COPPER: Paint = { mat: 'copper', tint: '#6f9c8b' },
  SHEET: Paint = { mat: 'paint', tint: '#5c8b7a' },
  OLD: Paint = { mat: 'paint', tint: '#3f6254' },
  BLACK: Paint = { mat: 'paint', tint: '#2b2c26' },
  BELL: Paint = { mat: 'metal', tint: '#5c6153' }
// metres above the model's ground (56.19); sizes measured in two photos of the tower, the height of the roof by laser
const FOOT = RIDGE - 0.75,
  DECK = 18.75,
  HEAD = 23.2,
  HALF = 0.68,
  DIAL = 21.43,
  R = 1.23,
  INNER = 0.87,
  /** Face of the clock ring, before the middle of the tower. */ RING = 0.99

/** A square block whose top and bottom differ in size. */
function frustum(p: Part, a: number, b: number, z0: number, z1: number, paint: Paint) {
  const q = (h: number, z: number): V3[] => [
      [-h, -h, z],
      [h, -h, z],
      [h, h, z],
      [-h, h, z],
    ],
    [l, u] = [q(a, z0), q(b, z1)]
  for (let i = 0; i < 4; i++) p.m.face([l[i], l[(i + 1) % 4], u[(i + 1) % 4], u[i]], paint)
}
const turned = (f: Face, u: number, v: number, a: number, d: number) =>
  f.at(u * Math.cos(a) + v * Math.sin(a), v * Math.cos(a) - u * Math.sin(a), d)

/** An open ring with twelve gold bars, a small plate in the middle and two gold hands. Its middle is the origin, the front looks to −y. */
function dial(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    n = fine ? 48 : 14,
    r0 = INNER,
    f = new Face([0, 0, 0], [0, -1, 0]),
    b = new Face([0, 0.07, 0], [0, 1, 0])
  const ring = (g: Face, i: number, r: number, d = 0) => g.at(Math.cos((i / n) * 6.28319) * r, Math.sin((i / n) * 6.28319) * r, d)
  for (let i = 0; i < n; i++) {
    m.face([ring(f, i, r0), ring(f, i, R), ring(f, i + 1, R), ring(f, i + 1, r0)], SHEET)
    if (!fine) continue
    m.face([ring(b, i, r0), ring(b, i, R), ring(b, i + 1, R), ring(b, i + 1, r0)], OLD)
    m.face([ring(f, i, R), ring(f, i, R, -0.07), ring(f, i + 1, R, -0.07), ring(f, i + 1, R)], SHEET)
    m.face([ring(f, i + 1, r0), ring(f, i + 1, r0, -0.07), ring(f, i, r0, -0.07), ring(f, i, r0)], OLD)
  }
  if (!fine) return p
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * 6.28319,
      w = 0.06
    const q = (
      [
        [-w, r0],
        [w, r0],
        [w, R],
        [-w, R],
      ] as V2[]
    ).map(([u, v]) => turned(f, u, v, a, 0.03))
    m.face(q, GILT)
  }
  const plate = (r: number, d: number, paint: Paint) =>
    m.face(
      Array.from({ length: 20 }, (_, i) => f.at(Math.cos(i * 0.31416) * r, Math.sin(i * 0.31416) * r, d)),
      paint,
    )
  // the box of the works hangs on a shaft in the open middle
  plate(0.285, -0.12, OLD)
  tube(
    m,
    [
      [0, 0.3, 0],
      [0, -0.17, 0],
    ],
    0.03,
    8,
    OLD,
  )
  // a fine dark line round the ring
  for (let i = 0; i < n; i++)
    m.face([ring(f, i, 0.97, 0.004), ring(f, i, 0.99, 0.004), ring(f, i + 1, 0.99, 0.004), ring(f, i + 1, 0.97, 0.004)], BLACK)
  // about a quarter to three, as in the photo: the hour hand carries a disc
  const hand = (a: number, w: number, l0: number, l1: number, d: number) =>
    m.face(
      (
        [
          [-w, -l0],
          [w, -l0],
          [w * 0.8, l1],
          [-w * 0.8, l1],
        ] as V2[]
      ).map(([u, v]) => turned(f, u, v, a, d)),
      GILT,
    )
  hand(4.96, 0.05, 0.31, 1.22, 0.165)
  hand(1.45, 0.06, 0.35, 0.84, 0.14)
  lathe(
    m,
    [0, -0.17, 0],
    [
      [0.06, -0.06],
      [0.06, 0.06],
    ],
    10,
    GILT,
  )
  const c = turned(f, 0, 0.47, 1.45, 0.145),
    e = new Face(c, [0, -1, 0])
  m.face(
    Array.from({ length: 16 }, (_, i) => e.at(Math.cos(i * 0.3927) * 0.17, Math.sin(i * 0.3927) * 0.17)),
    GILT,
  )
  return p
}
function bell(r: number, h: number): Part {
  const p = new Part()
  lathe(
    p.m,
    [0, 0, -h],
    [
      [r * 0.86, 0.02],
      [r, 0],
      [r * 0.97, h * 0.1],
      [r * 0.72, h * 0.38],
      [r * 0.6, h * 0.72],
      [r * 0.5, h * 0.88],
      [r * 0.2, h * 0.96],
      [r * 0.12, h * 1.1],
    ],
    18,
    BELL,
  )
  return p
}

export function tower(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  // base with standing seams, spreading a little towards the tiles, under a square platform
  frustum(out, 1.02, 0.93, FOOT, DECK - 0.13, COPPER)
  if (fine)
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2,
        c = Math.cos(a),
        s = Math.sin(a)
      for (const x of [-0.63, -0.21, 0.21, 0.63]) {
        const P = (h: number, z: number): V3 => [x * (h / 0.93) * c + h * s, x * (h / 0.93) * s - h * c, z]
        tube(m, [P(1.03, FOOT), P(0.94, DECK - 0.13)], 0.018, 4, SHEET)
      }
    }
  box(m, [0, 0, DECK - 0.13], 1.97, 1.97, 0.13, 0, SHEET, true)
  // rain has washed dark streaks down the old copper
  if (fine)
    for (const [x, y] of [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ]) {
      out.stain('ledge', new Face([x * 0.97, y * 0.97, 0], [x, y, 0]), -0.93, FOOT + 0.5, 0.93, DECK - 0.14, 0.6)
      out.stain('ledge', new Face([x * 0.81, y * 0.81, 0], [x, y, 0]), -0.8, HEAD - 1.6, -0.56, HEAD, 0.5)
      out.stain('ledge', new Face([x * 0.81, y * 0.81, 0], [x, y, 0]), 0.56, HEAD - 1.6, 0.8, HEAD, 0.5)
    }
  for (const x of [-1, 1]) for (const y of [-1, 1]) box(m, [x * HALF, y * HALF, DECK], 0.24, 0.24, HEAD - DECK, 0, SHEET)
  // a frame on top of the posts, a tie at the height of the clock on the two sides without a dial
  for (const s of [-1, 1]) {
    box(m, [s * HALF, 0, DIAL - 0.12], 0.24, 1.12, 0.28, 0, SHEET, true)
    box(m, [s * HALF, 0, HEAD], 0.24, 1.6, 0.14, 0, SHEET, true)
    box(m, [0, s * HALF, HEAD], 1.12, 0.24, 0.14, 0, SHEET, true)
  }
  const d = dial(fine)
  out.put(d, [0, -RING, DIAL]).put(d, [0, RING, DIAL], Math.PI)
  // the hat: a dark board, a stepped edge and four shallow slopes
  const square = (h: number, z: number): V3[] => [
      [-h, -h, z],
      [h, -h, z],
      [h, h, z],
      [-h, h, z],
    ],
    z0 = HEAD + 0.14,
    edge = 23.59,
    top: V3 = [0, 0, 24.01],
    eave = square(1.47, edge)
  m.face(square(1.3, z0).reverse(), BLACK)
  frustum(out, 1.3, 1.3, z0, z0 + 0.12, BLACK)
  m.face(square(1.42, z0 + 0.12).reverse(), OLD)
  frustum(out, 1.42, 1.42, z0 + 0.12, edge - 0.075, OLD)
  m.face(square(1.47, edge - 0.075).reverse(), OLD)
  frustum(out, 1.47, 1.47, edge - 0.075, edge, COPPER)
  for (let i = 0; i < 4; i++) m.face([eave[i], eave[(i + 1) % 4], top], COPPER)
  const k = fine ? 12 : 4
  lathe(
    m,
    [0, 0, 24.44],
    Array.from({ length: k + 1 }, (_, i): V2 => [0.26 * Math.sin((i / k) * Math.PI), -0.26 * Math.cos((i / k) * Math.PI)]),
    fine ? 20 : 8,
    GOLD,
  )
  if (!fine) return out
  tube(
    m,
    [
      [0, 0, 23.9],
      [0, 0, 25.25],
      [0, 0, 26.78],
    ],
    i => [0.032, 0.035, 0.006][i],
    7,
    SHEET,
  )
  // the gold vane: a point in front, broad behind
  const vane = (y: number): V3[] => [
    [-0.79, y, 24.93],
    [1.02, y, 24.9],
    [1.36, y, 25.57],
  ]
  m.face(vane(-0.012), GILT)
  m.face(vane(0.012).reverse(), GILT)
  // two bells under rails between the eastern posts
  for (const [x, z, r, h] of [
    [0.22, 19.81, 0.15, 0.25],
    [-0.16, 19.44, 0.19, 0.31],
  ]) {
    box(m, [0, -0.57, z - 0.055], 1.2, 0.05, 0.055, 0, SHEET, true)
    out.put(bell(r, h), [x, -0.57, z - 0.09])
  }
  return out
}
