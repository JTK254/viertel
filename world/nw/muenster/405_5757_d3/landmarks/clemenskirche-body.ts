// The round body: twelve sides, every other one wide. The wide ones swell out (door, two apses at the back) or lie flat (two side walls),
// the narrow ones between them are hollow. Above the green ledge a plainer twelve-sided wall carries the roof.
import type { Part } from '../../../../../kit/landmark.ts'
import { type V2, type V3 } from '../../../../../kit/mesh.ts'
import { lathe, mitres, sweep, tube } from '../../../../../kit/shapes.ts'
import {
  arched,
  bow,
  type Bow,
  BRICK,
  cornice,
  dull,
  BASE,
  COPPER,
  field as sunkField,
  GUTTER,
  joints,
  line,
  reveal,
  SAND,
  skin,
  slab,
  spot,
  sunk,
  type Cut,
} from './clemenskirche-bow.ts'

/** Heights in metres: top of the ledge cornice, foot and head of the upper wall, gutter, break of the roof. From the laser survey. */
export const Z = { wall: 9.85, ledge: 10.55, foot: 11.2, brick: 13.36, eaves: 13.9, brk: 18.35 }
/** Distance of the upper wall from the middle, measured to a flat side. */
export const APO = 9.6,
  HALF = APO * Math.tan(Math.PI / 12)

/** One dark window behind an iron grille with many small panes. */
export function grille(out: Part, b: Bow, u: number, v: number, w: number, h: number, sashes: number, rows: number, fine: boolean) {
  const f = b.face(u, 0),
    look = {
      w,
      h,
      sill: 0,
      sashes,
      transom: 0.5,
      bars: [4, rows] as [number, number],
      frame: '#525b59',
      fw: 0.04,
      deep: 0.3,
      arch: 0,
      room: 'dark' as const,
    },
    bend = b.sag > 0 ? b.R - Math.sqrt(Math.max(0, b.R * b.R - (w * w) / 4)) : 0
  out.panes.add(
    f,
    -w / 2,
    v,
    w / 2,
    v + h,
    fine ? -0.16 - bend : 0.05 + (b.sag < 0 ? (w * w) / 8 / Math.abs(b.R) : 0),
    fine ? look : { ...look, fw: 0.07 },
    0.37,
  )
  dull(out.panes)
}
/** Soldier course: bricks standing in a bow over an opening. Drawn as a slightly raised, darker band. */
function lintel(out: Part, b: Bow, u: number, v: number, w: number, rise: number) {
  const n = 8,
    e = 0.3,
    A = arched(u, v - 3, w, 3, rise, n),
    ring = (k: number) => A.ring.slice(2).map((q): V2 => [u + (q[0] - u) * (1 + (k * 0.5) / w), q[1] + k])
  const [lo, hi] = [ring(0), ring(e)]
  out.m.paint({ mat: 'brick', tint: '#855f49', turn: true })
  for (let i = 0; i < n; i++)
    out.m.face([
      b.p(lo[i][0], lo[i][1], 0.012),
      b.p(hi[i][0], hi[i][1], 0.012),
      b.p(hi[i + 1][0], hi[i + 1][1], 0.012),
      b.p(lo[i + 1][0], lo[i + 1][1], 0.012),
    ])
}

type Win = { v: number; w: number; h: number; rise: number; sashes: number; rows: number; sill?: boolean }
type Piece = { bow: Bow; /** Sunk field: half width and top. */ field?: [number, number]; wins?: Win[] }

const SMALL: Win[] = [
    { v: 2.95, w: 1.1, h: 2.65, rise: 0.16, sashes: 2, rows: 9 },
    { v: 6.75, w: 1.1, h: 2.35, rise: 0.16, sashes: 2, rows: 8 },
  ],
  LARGE: Win[] = [
    { v: 2.9, w: 2.3, h: 2.95, rise: 0.36, sashes: 4, rows: 10 },
    { v: 6.85, w: 2.3, h: 2.5, rise: 0.36, sashes: 4, rows: 8 },
  ],
  TALL: Win[] = [{ v: 3.75, w: 1.75, h: 5.4, rise: 0.87, sashes: 3, rows: 15, sill: true }]

/** The right half from the great pilaster at the front to the middle of the back. The left half mirrors it. */
export const RIGHT: Piece[] = [
  { bow: bow(spot(60, -4.2, 10.1), spot(60, -2.85, 10.1)) },
  { bow: bow(spot(60, -2.85, 10.24), spot(60, 2.85, 10.24)), field: [1.75, 9.5], wins: TALL },
  { bow: bow(spot(60, 2.85, 10.1), spot(60, 4.4, 10.1)) },
  { bow: bow([10.947, -1.24], [10.56, -0.36]) }, // corner pier
  { bow: bow([10.38, -0.42], [10.5, 1.72], -0.2), field: [0.8, 9.5], wins: SMALL },
  { bow: bow(spot(120, -3.8, 9.93), spot(120, -3.4, 10.3)) },
  { bow: bow(spot(120, -3.4, 10.44), spot(120, 3.4, 10.44), 1.41), field: [1.9, 9.5], wins: LARGE },
  { bow: bow(spot(120, 3.4, 10.3), spot(120, 3.8, 9.93)) },
  { bow: bow([6.62, 8.18], [4.93, 9.18], -0.16), field: [0.8, 9.5], wins: SMALL },
  { bow: bow([4.93, 9.4], [4.06, 9.95]) }, // the pier at the back
  { bow: bow([3.98, 9.83], [3.3, 10.17]) },
  { bow: bow([3.24, 10.06], [2.72, 10.3]) },
  { bow: bow([2.72, 10.46], [0, 10.46]) },
]
const both = (list: Piece[]): Piece[] => [...list, ...[...list].reverse().map(p => ({ ...p, bow: p.bow.mirror() }))]
/** Side walls right round from the front pilaster on the right to the one on the left. */
export const SIDES = both(RIGHT)

/** The upper wall, all the way round and closed: flat sides with a curved piece standing out over the door and over each apse. */
export const ATTIC: { bow: Bow; bent: boolean; deg: number }[] = Array.from({ length: 12 }, (_, i) => {
  const deg = i * 30,
    bent = i % 4 === 0,
    after = (i + 11) % 4 === 0,
    before = (i + 1) % 4 === 0
  const w = 3.15,
    r0 = (APO - w * 0.5) / Math.cos(Math.PI / 6), // where the curved piece meets its neighbours
    cut = r0 * 0.5 - w * Math.cos(Math.PI / 6)
  return bent
    ? { bow: bow(spot(deg, -w, r0 + 0.3), spot(deg, w, r0 + 0.3), 0.65), bent, deg }
    : { bow: bow(spot(deg, after ? -cut : -HALF, APO), spot(deg, before ? cut : HALF, APO)), bent, deg }
})

/** Distance of the upper wall from the middle in the direction of q. */
export function attic(q: V2, ring: readonly V2[]): V2 {
  const l = Math.hypot(q[0], q[1]),
    d: V2 = [q[0] / l, q[1] / l]
  let best = 0
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length],
      e: V2 = [b[0] - a[0], b[1] - a[1]],
      k = d[0] * e[1] - d[1] * e[0]
    if (Math.abs(k) < 1e-9) return
    const t = (a[0] * e[1] - a[1] * e[0]) / k,
      s = (a[0] * d[1] - a[1] * d[0]) / k
    if (t > 0 && s > -1e-6 && s < 1 + 1e-6) best = Math.max(best, t)
  })
  return [d[0] * best, d[1] * best]
}
/** Copper roof between two lines running the same way: the outer one low, the inner one against a wall. */
export function lean(out: Part, low: readonly V3[], high: readonly V3[]) {
  out.m.paint(COPPER)
  for (let i = 0; i + 1 < low.length; i++) {
    const [a, b, c, d] = [low[i], low[i + 1], high[i + 1], high[i]]
    if (a[0] * b[1] - a[1] * b[0] <= 1e-4 || d[0] * c[1] - d[1] * c[0] <= 1e-4) continue // steps in the wall would fold over
    const flat = (q: V3, r: V3) => Math.hypot(q[0] - r[0], q[1] - r[1]) < 1e-3
    if (!flat(d, c)) out.m.face([a, b, c])
    if (!flat(a, b)) out.m.face([a, c, d])
  }
}
export const CORNICE: V2[] = [
  [-0.2, Z.wall],
  [0.05, Z.wall],
  [0.05, Z.wall + 0.12],
  [0.1, Z.wall + 0.14],
  [0.12, Z.wall + 0.22],
  [0.18, Z.wall + 0.29],
  [0.4, Z.wall + 0.32],
  [0.42, Z.wall + 0.5],
  [0.47, Z.wall + 0.54],
  [0.54, Z.ledge],
]

export function body(out: Part, fine: boolean) {
  const m = out.m,
    step = fine ? 5 : 22,
    round = ATTIC.flatMap(a => line([a.bow], step))
  // ---- lower walls
  for (const { bow: b, field, wins = [] } of SIDES) {
    const u = b.L / 2,
      cuts = wins.map(w => arched(u, w.v, w.w, w.h, w.rise))
    if (!fine) {
      skin(m, b, { v0: -1, v1: Z.wall, step }, BRICK)
      for (const w of wins) grille(out, b, u, w.v, w.w, w.h - w.rise * 0.4, w.sashes, w.rows, false)
      continue
    }
    const panel: Cut | null = field ? sunkField(b, u, 0.5, field[0] * 2, field[1] - 0.5) : null,
      back = panel ? -0.07 : 0
    skin(m, b, { v0: -1, v1: Z.wall, holes: panel ? [panel] : cuts }, BRICK)
    if (panel) sunk(m, b, panel, 0.07, BRICK, cuts)
    wins.forEach((w, i) => {
      reveal(m, b, cuts[i].ring, back, -0.45, BRICK)
      lintel(out, b, u, w.v + w.h, w.w, w.rise)
      grille(out, b, u, w.v, w.w, w.h, w.sashes, w.rows, true)
      if (w.sill) slab(m, b, u - w.w / 2 - 0.22, w.v - 0.24, u + w.w / 2 + 0.22, w.v, -0.3, 0.12, SAND)
      else slab(m, b, u - w.w / 2, w.v - 0.05, u + w.w / 2, w.v + 0.01, -0.3, back + 0.03, { mat: 'metal', tint: '#5d6664' })
    })
  }
  joints(
    m,
    SIDES.map(p => p.bow),
    -1,
    Z.wall,
    false,
    BRICK,
  )
  joints(
    m,
    ATTIC.map(a => a.bow),
    Z.wall + 0.3,
    Z.brick,
    true,
    BRICK,
  )
  // ---- stone foot and the ledge cornice, from one front pilaster round the back to the other
  const wall = line(
      SIDES.map(p => p.bow),
      step,
    ),
    n = wall.length
  if (fine)
    // stone by stone, each a little longer than its wall, so that no gap opens where the walls step back
    for (const { bow: b } of SIDES) {
      slab(m, b, -0.07, -1, b.L + 0.07, 0.32, -0.35, 0.09, BASE, step)
      slab(m, b, -0.03, 0.32, b.L + 0.03, 0.37, -0.35, 0.04, BASE, step)
    }
  else
    sweep(
      m,
      wall,
      [
        [0.09, -1],
        [0.09, 0.32],
        [0, 0.38],
      ],
      0,
      BASE,
    )
  cornice(m, wall, fine ? CORNICE : [CORNICE[1], [0.4, Z.wall + 0.4], CORNICE[9]], 0, SAND)
  const off = mitres(wall, false),
    low = wall.map((q, i): V3 => [q[0] + off[i][0] * 0.56, q[1] + off[i][1] * 0.56, Z.ledge + 0.02]),
    high = low.map((q): V3 => [...attic([q[0], q[1]], round), Z.foot] as unknown as V3)
  lean(out, low, high)
  if (fine)
    sweep(
      m,
      wall,
      [
        [0.5, Z.ledge],
        [0.57, Z.ledge - 0.03],
        [0.58, Z.ledge + 0.04],
        [0.5, Z.ledge + 0.05],
      ],
      0,
      COPPER,
    )

  // ---- the upper wall with its long sunk fields and a narrow slot on either side
  for (const { bow: b, bent, deg } of ATTIC) {
    const holes: Cut[] = []
    if (deg === 180) {
      // behind the tower two small windows light the roof space instead
      const wins = [-1.1, 1.1].map(t => arched(b.L / 2 + t, 11.75, 0.46, 1.3, 0.05))
      skin(m, b, { v0: Z.wall + 0.3, v1: Z.brick, holes: fine ? wins : [], step }, BRICK)
      for (const w of wins) {
        if (fine) reveal(m, b, w.ring, 0, -0.3, BRICK)
        grille(out, b, (w.u0 + w.u1) / 2, 11.75, 0.46, 1.3, 1, 5, fine)
      }
      continue
    }
    if (fine) {
      const w = bent ? 3.3 : Math.min(2.9, b.L - 2),
        z0 = Z.foot + 0.75,
        h = Z.brick - 0.22 - z0
      holes.push(sunkField(b, b.L / 2, z0, w, h))
      for (const s of [-1, 1]) {
        const u = b.L / 2 + s * (w / 2 + (b.L / 2 - w / 2) * 0.5)
        if (b.L / 2 - w / 2 > 0.7) holes.push(sunkField(b, u, z0, 0.3, h))
      }
    }
    skin(m, b, { v0: Z.wall + 0.3, v1: Z.brick, holes, step }, BRICK)
    for (const c of holes) sunk(m, b, c, 0.07, BRICK)
  }
  sweep(
    m,
    round,
    fine
      ? [
          [0.05, Z.foot - 0.3],
          [0.05, Z.foot + 0.26],
          [0, Z.foot + 0.28],
        ]
      : [
          [0.05, Z.foot - 0.1],
          [0.05, Z.foot + 0.4],
        ],
    0,
    SAND,
    true,
  )
  cornice(
    m,
    round,
    fine
      ? [
          [0, Z.brick],
          [0.06, Z.brick],
          [0.06, Z.brick + 0.11],
          [0.13, Z.brick + 0.15],
          [0.16, Z.brick + 0.25],
          [0.33, Z.brick + 0.35],
          [0.4, Z.brick + 0.37],
          [0.4, Z.brick + 0.45],
          [0.46, Z.eaves],
          [0.3, Z.eaves + 0.02],
        ]
      : [
          [0, Z.brick],
          [0.1, Z.brick + 0.2],
          [0.46, Z.eaves],
          [0.3, Z.eaves + 0.02],
        ],
    0,
    SAND,
    true,
  )
  sweep(
    m,
    round,
    fine
      ? [
          [0.4, Z.eaves],
          [0.52, Z.eaves - 0.03],
          [0.6, Z.eaves + 0.04],
          [0.62, Z.eaves + 0.15],
          [0.58, Z.eaves + 0.15],
          [0.5, Z.eaves + 0.05],
          [0.4, Z.eaves + 0.08],
        ]
      : [
          [0.46, Z.eaves],
          [0.62, Z.eaves + 0.14],
          [0.4, Z.eaves + 0.1],
        ],
    0,
    GUTTER,
    true,
  )
  if (!fine) return n
  // ---- rain pipes beside the apses, one length on the upper wall, one below
  for (const s of [-1, 1]) {
    const t = -1, // only towards the front; the photographs show none beside the tower
      q = (r: number, k: number): V2 => {
        const w = spot(120, t * k, r)
        return [s * w[0], w[1]]
      },
      at = (r: number, k: number, z: number): V3 => [...q(r, k), z] as unknown as V3,
      p = { mat: 'copper', tint: '#4c6b60' } as const
    tube(m, [at(9.92, 3.28, Z.eaves), at(9.62, 3.34, Z.brick + 0.1), at(9.62, 3.34, Z.foot + 0.1)], 0.06, 7, p)
    tube(m, [at(10.72, 3.66, Z.wall - 0.1), at(10.36, 3.62, Z.wall - 0.4), at(10.36, 3.62, 0.1)], 0.06, 7, p)
    const f = spot(120, t * 3.34, 9.62)
    lathe(
      m,
      [s * f[0], f[1], Z.brick - 0.15],
      [
        [0.07, 0],
        [0.13, 0.18],
        [0.13, 0.26],
        [0.07, 0.27],
      ],
      8,
      p,
    )
  }
  return n
}
