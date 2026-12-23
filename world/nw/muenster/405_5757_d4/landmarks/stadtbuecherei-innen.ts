// What you see through the glass of the long house: the café under the canopy and the hall with its wooden stairs under the keel.
// Three free photos taken inside show it. The colours are darker than in reality, because in daylight a room behind glass looks dark
// and the game lights every surface as if it stood outside.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { beam, dist, lerp, level, up } from './stadtbuecherei-teile.ts'

/** Height of the floor, the same as the sill of the entrance. */
export const FLOOR = 62.08
const WALL: Paint = { mat: 'plaster', tint: '#565149' },
  PARQUET: Paint = { mat: 'wood', tint: '#3a2b1d' },
  OAK: Paint = { mat: 'wood', tint: '#80603a' },
  POST: Paint = { mat: 'plain', tint: '#8a3c22' },
  DARK: Paint = { mat: 'plain', tint: '#1c1b19' },
  LAMP: Paint = { mat: 'glow', tint: '#ffd9a0' }
/** An opening in the inner wall: the reading room behind it, with its shelves. */
const ROOM: WindowLook = {
  w: 1,
  h: 1,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame: '#6d675d',
  fw: 0.05,
  deep: 0,
  arch: 0,
  room: 'office',
}

/** A bookcase with books on both sides, 3 m long and 2.1 m high, and a red board at its front end. Its length runs along y. */
function bookcase(): Part {
  const p = new Part(),
    m = p.m,
    say = random('stadtbuecherei')
  box(m, [0, 0, 0], 0.5, 3, 0.12, 0, DARK)
  for (let k = 1; k <= 5; k++) box(m, [0, 0, k * 0.4 - 0.02], 0.5, 3, 0.03, 0, OAK, true)
  box(m, [0, 0, 0.1], 0.04, 3, 2, 0, OAK)
  for (const y of [-1.5, 1.5]) box(m, [0, y, 0], 0.54, 0.05, 2.12, 0, OAK)
  for (const s of [-1, 1]) {
    const f = new Face([s * 0.2, s * -1.46, 0], [s, 0, 0])
    for (let k = 0; k < 5; k++)
      for (let u = 0.02; u < 2.85;) {
        // a run of books of about the same height, now and then a gap
        const w = 0.05 + say() * 0.17,
          z = 0.12 + k * 0.4 - (k ? 0.1 : 0),
          h = 0.2 + say() * 0.09
        if (say() > 0.12) f.panel(m, u, z, Math.min(2.9, u + w), z + h, 0, { mat: 'plain', tint: BOOKS[Math.floor(say() * BOOKS.length)] })
        u += w + 0.006
      }
  }
  box(m, [0, -1.56, 0.5], 0.42, 0.04, 1.75, 0, RED)
  return p
}
const RED: Paint = { mat: 'plain', tint: '#a3242a' },
  BOOKS = ['#a59c8a', '#7d4334', '#3f556b', '#b39c63', '#5b6a4c', '#c4bba8', '#8e2f28', '#474240', '#a37d4e']

/** A round café table with two chairs. */
function table(): Part {
  const p = new Part()
  lathe(
    p.m,
    [0, 0, 0],
    [
      [0.2, 0],
      [0.04, 0.03],
      [0.04, 0.72],
      [0.4, 0.72],
      [0.4, 0.75],
      [0, 0.75],
    ],
    8,
    OAK,
  )
  for (const s of [-1, 1]) {
    box(p.m, [s * 0.72, 0, 0.1], 0.46, 0.5, 0.35, 0, DARK)
    box(p.m, [s * 0.95, 0, 0.1], 0.07, 0.5, 0.75, 0, DARK)
  }
  return p
}
/** The café: `a` to `b` is the inner wall, `front` the glass front from west to east, `cover` the height of the canopy. */
export function lounge(out: Part, a: V2, b: V2, front: readonly V2[], cover: (q: V2) => number) {
  const m = out.m,
    L = dist(a, b),
    f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]),
    z = (q: V2) => cover(q) - 0.64
  level(
    m,
    [a, ...front, b].map(q => up(q, FLOOR)),
    PARQUET,
  )
  m.face([f.at(0, FLOOR, 0.03), f.at(L, FLOOR, 0.03), f.at(L, z(b), 0.03), f.at(0, z(a), 0.03)], WALL)
  for (const [u0, u1, z0, z1] of [
    [5, 9.6, 62.2, 64.9],
    [10.2, 14.8, 62.2, 64.9],
    [16.4, 21.6, 62.2, 65.2],
    [11.2, 12.2, 66.1, 67.2],
    [13.4, 14.4, 66.1, 67.2],
    [17.2, 18.2, 66.6, 67.7],
  ])
    out.panes.add(f, u0, z0, u1, z1, 0.05, ROOM, u0 / 23)
  // the bar in front of the shelves
  const bar = Math.atan2(b[1] - a[1], b[0] - a[0]),
    c = f.at(12.4, FLOOR, 1.7)
  box(m, c, 4.6, 0.7, 1.06, bar, OAK)
  box(m, [c[0], c[1], FLOOR + 1.06], 4.8, 0.85, 0.05, bar, DARK)
  // brick on the inside of the kitchen walls too
  for (let i = 0; i < 4; i++) {
    const [p, q] = [front[i], front[i + 1]]
    m.face([up(q, FLOOR), up(p, FLOOR), up(p, z(p)), up(q, z(q))], DARK)
  }
  const t = table()
  for (const [x, y, w] of [
    [139.6, 63.4, 0.3],
    [142.6, 62.4, 1.2],
    [145.6, 61.2, 0.1],
    [148.4, 60.2, 0.9],
    [141.6, 65.6, 0.7],
    [144.8, 63.9, 1.4],
    [150.6, 59.4, 0.4],
  ])
    out.put(t, [x, y, FLOOR], w)
  // leaning posts carry the canopy
  for (const x of [138.8, 142.4, 146, 149.6]) {
    const p: V2 = [x, 62.9 - (x - 136.67) * 0.333],
      q: V2 = [x + 1.5, p[1] + 1.5]
    beam(m, up(p, FLOOR), up(q, z(q)), 0.2, 0.32, POST)
  }
  for (const [x, y] of [
    [139.6, 63.4],
    [142.6, 62.4],
    [145.6, 61.2],
    [148.4, 60.2],
    [141.6, 65.6],
    [144.8, 63.9],
  ]) {
    lamp(m, [x, y, FLOOR + 2.55])
    beam(m, [x, y, FLOOR + 2.75], up([x, y], z([x, y])), 0.02, 0.02, DARK)
  }
}
const lamp = (m: Part['m'], at: V3) =>
  lathe(
    m,
    at,
    [
      [0, 0],
      [0.13, 0.03],
      [0.11, 0.18],
      [0, 0.22],
    ],
    8,
    LAMP,
  )

const at0 = (f: Face, u: number): V3 => f.at(u, FLOOR, 0.45)
/** The hall under the keel, from x0 to x1: `glass` and `wall` give the y of its two long sides. */
export function hall(out: Part, x0: number, x1: number, glass: (x: number) => number, wall: (x: number) => number) {
  const m = out.m,
    top = 68.62,
    up1 = 66.1,
    a: V2 = [x0, wall(x0)],
    b: V2 = [x1, wall(x1)],
    L = dist(a, b),
    f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]),
    end: V2 = [x1, glass(x1)]
  level(
    m,
    [a, [157.5, glass(157.5)] as V2, end, b].map(q => up(q, FLOOR)),
    PARQUET,
  )
  m.face([f.at(0, FLOOR, 0.03), f.at(L, FLOOR, 0.03), f.at(L, top, 0.03), f.at(0, top, 0.03)], WALL)
  m.face([up(b, FLOOR), up(end, FLOOR), up(end, 70), up(b, 70)], WALL)
  const books = bookcase()
  for (let i = 0; i < 6; i++) {
    const u = 4.6 + i * 5
    if (i < 2) out.panes.add(f, u, FLOOR + 0.1, u + 4.2, 64.9, 0.05, ROOM, (i * 5) / 13)
    // under the gallery stand bookcases, one behind the other along the wall
    else if (i > 2) for (const d of [0, 3.1]) out.put(books, at0(f, u + 1.5 + d - 1), Math.PI / 2 - 0.056)
    if (i > 1) out.panes.add(f, u, up1 + 0.35, u + 4.2, 68.4, 0.05, ROOM, (i * 7) / 17)
  }
  // wooden stairs without risers, white stringers, and the gallery they lead to
  const at = (x: number, d: number, z: number): V3 => [x, wall(x) - d, z],
    s0 = 163.6,
    s1 = 170.4,
    n = 23
  for (let i = 0; i < n; i++) {
    const p = at(lerp(s0, s1, (i + 0.5) / n), 0.75, lerp(FLOOR, up1, (i + 1) / n) - 0.07)
    box(m, p, 0.33, 1.25, 0.07, -0.056, OAK, true)
  }
  for (const d of [0.3, 1.2]) beam(m, at(s0, d, FLOOR), at(s1, d, up1 - 0.15), 0.1, 0.22, DARK)
  level(m, [at(s1, 0, up1), at(s1, 1.5, up1), at(x1, 1.5, up1), at(x1, 0, up1)], PARQUET)
  level(m, [at(s1, 0, up1 - 0.3), at(s1, 1.5, up1 - 0.3), at(x1, 1.5, up1 - 0.3), at(x1, 0, up1 - 0.3)], WALL, true)
  m.face([at(s1, 1.5, up1 - 0.3), at(x1, 1.5, up1 - 0.3), at(x1, 1.5, up1), at(s1, 1.5, up1)], OAK)
  const rail: Paint = { mat: 'plain', tint: '#8c8b86' }
  beam(m, at(s0, 1.35, FLOOR + 1), at(s1, 1.35, up1 + 1), 0.05, 0.05, rail)
  beam(m, at(s1, 1.45, up1 + 1), at(x1, 1.45, up1 + 1), 0.05, 0.05, rail)
  for (let x = s1; x < x1; x += 1.85) beam(m, at(x, 1.45, up1), at(x, 1.45, up1 + 1), 0.035, 0.035, rail)
  for (let x = 160; x < x1; x += 4) lamp(m, at(x, 1.7, x > s1 ? 64.9 : 66.2))
}

/** The reading room of the south house beside the lane: bookcases stand square to the glass, so that whoever walks past looks into every aisle.
 * `glass` gives the y of the front, `deep` how far the room goes back, z0 and z1 floor and ceiling. */
export function reading(out: Part, x0: number, x1: number, glass: (x: number) => number, deep: number, z0: number, z1: number) {
  const m = out.m,
    c = (x: number, d: number): V2 => [x, glass(x) - d],
    ring = [c(x0, deep), c(x1, deep), c(x1, 0), c(x0, 0)],
    books = bookcase()
  level(
    m,
    ring.map(q => up(q, z0)),
    PARQUET,
  )
  level(
    m,
    ring.map(q => up(q, z1)),
    WALL,
    true,
  )
  for (const [p, q] of [
    [ring[0], ring[1]],
    [ring[3], ring[0]],
    [ring[1], ring[2]],
  ])
    m.face([up(q, z0), up(p, z0), up(p, z1), up(q, z1)], WALL)
  // under the bridge there are tables instead, so that the row does not look endless
  for (const [x, d, w] of [
    [200.4, 1.6, 0.3],
    [202.9, 2.2, 1.1],
    [201.2, 3.9, 0.7],
    [203.6, 4.1, 0.1],
  ])
    out.put(table(), up(c(x, d), z0), w)
  for (let x = x0 + 1.4; x < x1 - 1; x += 1.95) {
    if (x < 200 || x > 204) out.put(books, up(c(x, 2.9), z0), Math.PI)
    beam(m, up(c(x + 0.95, 0.8), z1 - 0.12), up(c(x + 0.95, deep - 0.5), z1 - 0.12), 0.1, 0.05, LAMP)
  }
  for (const x of [x0 + 5.3, x0 + 11.2, x0 + 17.1])
    lathe(
      m,
      up(c(x, 0.85), z0),
      [
        [0.2, 0],
        [0.2, z1 - z0],
      ],
      12,
      WALL,
    )
}
