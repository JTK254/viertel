// Pieces shared by the houses of this block: walls with rows of windows, hipped and mansard roofs, dormers, outside stairs.
// Every house is drawn in its own axes: x along the street, y towards the front, and turned into place at the end.
import { holeOf, stoneWindow, wall, type Opening, type StoneWindow } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, sweep } from '../../../../../kit/shapes.ts'

export const paint = (mat: string, tint: string) => ({ mat, tint }) as Paint
const SOFFIT = paint('paint', '#8f8a7e')
export type Win = { part: Part; w: number; h: number; arch: number }
export const win = (o: StoneWindow & { w: number; h: number }, fine: boolean): Win => ({
  part: stoneWindow(o, fine),
  w: o.w,
  h: o.h,
  arch: o.arch ?? 0,
})
/** One row: `v` height of the lower edge, `at` the axes counted from the left end of the wall, seen from outside. */
export type Row = { v: number; win: Win; at: number[] }
/** n axes spread evenly between a and b */
export const even = (n: number, a: number, b: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n)
export const openings = (rows: Row[]): Opening[] =>
  rows.flatMap(r => r.at.map(u => ({ u, v: r.v, part: r.win.part, ring: holeOf(r.win.w, r.win.h, r.win.arch) })))

/** Walls round a counter-clockwise outline. `rows` gets the number of the wall and its length. */
export function body(
  P: Part,
  ring: V2[],
  z0: number,
  z1: number,
  p: Paint | ((i: number) => Paint),
  fine: boolean,
  rows: (i: number, L: number) => Row[] = () => [],
) {
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    wall(P, a, b, z0, z1, typeof p === 'function' ? p(i) : p, openings(rows(i, Math.hypot(b[0] - a[0], b[1] - a[1]))), fine)
  })
  prism(P.hit, ring, z0, z1)
}
/** Outline of a rectangle. Its walls are 0 back, 1 right end, 2 front, 3 left end. */
export const rect = (x0: number, y0: number, x1: number, y1: number): V2[] => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
]

/** Four roof slopes over a rectangle at height z, up to a ridge between a and b that runs along x or along y. */
export function hip(m: Mesh, [p, q, r, s]: V2[], z: number, a: V2, b: V2, top: number, tile: Paint) {
  const [P, Q, R, S] = [p, q, r, s].map((c): V3 => [c[0], c[1], z]),
    A: V3 = [a[0], a[1], top],
    B: V3 = [b[0], b[1], top]
  // boards under the overhang: without them one looks through the roof from below
  m.face([S, R, Q, P], SOFFIT)
  if (Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1])) {
    m.face([P, Q, B, A], tile)
    m.face([Q, R, B], tile)
    m.face([R, S, A, B], tile)
    m.face([S, P, A], tile)
  } else {
    m.face([P, Q, A], tile)
    m.face([Q, R, B, A], tile)
    m.face([R, S, B], tile)
    m.face([S, P, A, B], tile)
  }
}
/** Steep lower slopes, a light board at the knee, then a hipped roof. */
export function mansard(
  m: Mesh,
  c: V2[],
  z: number,
  inset: number,
  knee: number,
  a: V2,
  b: V2,
  top: number,
  tile: Paint,
  board: Paint,
  fine: boolean,
) {
  const [x0, y0] = c[0],
    [x1, y1] = c[2],
    k = rect(x0 + inset, y0 + inset, x1 - inset, y1 - inset)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    m.face(
      [
        [c[i][0], c[i][1], z],
        [c[j][0], c[j][1], z],
        [k[j][0], k[j][1], knee],
        [k[i][0], k[i][1], knee],
      ],
      tile,
    )
  }
  const o = rect(x0 + inset - 0.22, y0 + inset - 0.22, x1 - inset + 0.22, y1 - inset + 0.22)
  hip(m, o, knee - 0.02, a, b, top, tile)
  if (fine)
    sweep(
      m,
      k,
      [
        [0, -0.2],
        [0.2, -0.2],
        [0.2, 0],
        [0, 0],
      ],
      knee - 0.02,
      board,
      true,
    )
}
/** Projecting stone cornice under the eaves of a closed outline. */
export const eaves = (m: Mesh, ring: V2[], z: number, out: number, p: Paint, h = 0.45) =>
  sweep(
    m,
    ring,
    [
      [0, -h],
      [0.1, -h],
      [out * 0.75, -0.1],
      [out, -0.1],
      [out, 0],
      [-0.2, 0],
    ],
    z,
    p,
    true,
  )

/** Dormer with n windows side by side. Origin: middle of its foot, front at y = 0 looking to −y; the roof slope lies behind it. */
export function dormer(n: number, look: StoneWindow, frame: Paint, tile: Paint, fine: boolean, deep = 1.05): Part {
  const p = new Part(),
    w1 = look.w ?? 0.95,
    h1 = look.h ?? 1.45,
    w = n * (w1 + 0.22) + 0.3,
    h = h1 + 0.4,
    one = win({ ...look, w: w1, h: h1, surround: 0, sill: 0, trim: frame }, fine)
  wall(p, [-w / 2, 0], [w / 2, 0], 0, h, frame, openings([{ v: 0.2, win: one, at: even(n, 0.15, w - 0.15) }]), fine)
  for (const s of [-1, 1]) {
    const x = (s * w) / 2,
      q: V3[] = [
        [x, 0, 0],
        [x, 0, h],
        [x, deep, h],
        [x, deep, 0],
      ]
    p.m.face(s > 0 ? q.reverse() : q, frame)
  }
  const e = w / 2 + 0.14
  p.m.face(
    [
      [-e, -0.2, h - 0.02],
      [e, -0.2, h - 0.02],
      [e, deep + 0.25, h + 0.62],
      [-e, deep + 0.25, h + 0.62],
    ],
    tile,
  )
  p.m.face(
    [
      [-e, -0.2, h - 0.14],
      [e, -0.2, h - 0.14],
      [e, -0.2, h - 0.02],
      [-e, -0.2, h - 0.02],
    ],
    frame,
  )
  return p
}

/** Outside stairs with a brick wall and a stone cap on both sides. Origin: middle of the door sill line at the wall, on the ground;
 *  they come out to −y. */
export function stairs(w: number, rise: number, brick: Paint, stone: Paint, landing = 1.2): Part {
  const p = new Part(),
    n = Math.round(rise / 0.17),
    s = rise / n
  box(p.m, [0, -landing / 2, 0], w, landing, rise, 0, stone)
  box(p.hit, [0, -landing / 2, 0], w, landing, rise)
  for (let i = 1; i < n; i++) {
    const y = -landing - (i - 0.5) * 0.31
    box(p.m, [0, y, 0], w, 0.31, rise - i * s, 0, stone)
    box(p.hit, [0, y, 0], w, 0.31, rise - i * s)
  }
  const run = (n - 1) * 0.31
  for (const k of [-1, 1]) {
    const x0 = k * (w / 2) + (k > 0 ? 0 : -0.42),
      x1 = x0 + 0.42,
      line: [number, number][] = [
        [0, rise + 0.95],
        [-landing, rise + 0.95],
        [-landing - run, 1],
        [-landing - run - 0.5, 1],
      ]
    for (let i = 0; i < 3; i++) {
      const [ya, za] = line[i],
        [yb, zb] = line[i + 1]
      for (const x of [x0, x1]) {
        const q: V3[] = [
          [x, ya, -0.6],
          [x, yb, -0.6],
          [x, yb, zb],
          [x, ya, za],
        ]
        p.m.face(x === x1 ? q.reverse() : q, brick)
      }
      p.m.face(
        [
          [x0 - 0.05, yb, zb],
          [x1 + 0.05, yb, zb],
          [x1 + 0.05, ya, za],
          [x0 - 0.05, ya, za],
        ],
        stone,
      )
      box(p.hit, [(x0 + x1) / 2, (ya + yb) / 2, -0.6], 0.42, Math.abs(ya - yb), Math.max(za, zb) + 0.6)
    }
    const y = -landing - run - 0.5
    p.m.face(
      [
        [x0, y, -0.6],
        [x1, y, -0.6],
        [x1, y, 1],
        [x0, y, 1],
      ],
      brick,
    )
  }
  return p
}
/** Door leaf with a light over it, in a stone frame, laid on a wall. Origin: middle of the sill. */
export function door(w: number, h: number, leaf: Paint, stone: Paint): Part {
  const p = new Part(),
    f = new Face([-w / 2, 0, 0], [0, -1, 0])
  f.block(p.m, -0.25, 0, 0, h + 0.25, 0, 0.12, stone)
  f.block(p.m, w, 0, w + 0.25, h + 0.25, 0, 0.12, stone)
  f.block(p.m, 0, h, w, h + 0.25, 0, 0.12, stone)
  f.block(p.m, 0, 0, w, h * 0.76, 0, 0.05, leaf)
  p.panes.add(
    f,
    0.08,
    h * 0.8,
    w - 0.08,
    h - 0.06,
    0.05,
    {
      w: w - 0.16,
      h: h * 0.18,
      sill: 0,
      sashes: 3,
      transom: 0,
      bars: [1, 1],
      frame: '#d6d3c9',
      fw: 0.05,
      deep: 0,
      arch: 0,
      room: 'dark',
    },
    0.5,
  )
  return p
}
