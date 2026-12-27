// Everything above the street wall of the Arkaden: the attic that stands back behind a terrace, the long roofs of metal
// sheets, and what lies between the wings: a paved terrace, gravel, sheds of glass, a flat round dome, a deep yard.
// Outlines were read from the aerial picture (block metres, `bl` turns them into the plan of the house), heights are
// those of the survey where it has them; the depth of the yard was worked out from shadows and is a guess.
import type { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, sweep } from '../../../../../kit/shapes.ts'
import { AXES, L1, L2, OVER, range, RIGHT, STEP, TOP, TOPL, type Windows } from './arkaden-front.ts'
import { BLACK, facade, flat, hidden, LOOK, LOW, railing, SHEET, STONE } from './arkaden-teile.ts'

import { SITE } from './arkaden-plan.ts'
import { sheet } from './rothenburg-plan.ts'

const METAL: Paint = { mat: 'copper', tint: '#666b6f' },
  PLASTER: Paint = { mat: 'plaster', tint: '#cbc8bf' },
  PAVED: Paint = { mat: 'paving', tint: '#8f8b84' },
  PALE: Paint = { mat: 'paving', tint: '#b5afa3' },
  GRAVEL: Paint = { mat: 'gravel', tint: '#9c968a' },
  COURT: Paint = { mat: 'roof-flat', tint: '#78766f' },
  SEDUM: Paint = { mat: 'gravel', tint: '#6f5f4a' },
  RIM: Paint = { mat: 'metal', tint: '#b9bab7' },
  WHITE: Paint = { mat: 'paint', tint: '#dfe0dd' },
  GLASS: Paint = { mat: 'lacquer', tint: '#33505f' },
  DARK: Paint = { mat: 'paint', tint: '#3c3d40' }
const [[X0, Y0], [X1, Y1]] = SITE,
  W = Math.hypot(X1 - X0, Y1 - Y0),
  [CX, CY] = [(X1 - X0) / W, (Y1 - Y0) / W]
/** Block metres → plan of the house. */
const bl = (x: number, y: number): V2 => [CX * (x - X0) + CY * (y - Y0), -CY * (x - X0) + CX * (y - Y0)]
/** A place `u` along the line a → b and `d` to its left, which is into the house. */
export const along = (a: V2, b: V2) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [tx, ty] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]
  return (u: number, d: number): V2 => [a[0] + tx * u - ty * d, a[1] + ty * u + tx * d]
}
/** Ends of the fronts on Königsstraße and Ludgeristraße. */
export const K0: V2 = [71.9, 0], K1: V2 = [84.36, 17.59], S0: V2 = [37.96, 93.66], BEND: V2 = [10.594, 72.854], N0: V2 = [-2.68, 61.76] // prettier-ignore
export const k = along(K0, K1)
const l1 = along(S0, BEND),
  l2 = along(BEND, N0)

/** Flat roofs: terrace behind the parapet, paved terrace, gravel, yard, the low green roof. */
const DECK = 15.5, HIGH = 19.5, LEVEL = 15.4, YARD = 9.0, GREEN = 4.6, DECKL = 16 // prettier-ignore
/** Eaves and ridges of the wings. */
const EAVE = 19.45, RIDGE = 21.8, EAVEL = 19.7, RIDGEL = 22 // prettier-ignore

/** The wing along Rothenburg and Königsstraße: its eaves counter-clockwise, and its ridge. */
const A: V2[] = [[0.424, 2.5], [70.477, 2.5], k(20.94, 2.6), k(22.1, 14.9), [64.12, 14.8], [1.44, 14.8]], // prettier-ignore
  [G, J, E]: V2[] = [[1.36, 8.65], [67.297, 8.65], k(15.63, 8.75)]
/** Depth `d` behind the front of Ludgeristraße at its north end, where the party wall runs askew, and at the bend. */
const north = (d: number): V2 => [N0[0] + (0.852 * d) / 0.948, N0[1] - (0.524 * d) / 0.948],
  bend = (d: number): V2 => {
    const [p, q] = [l1(L1, d), l2(0, d)]
    return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
  },
  /** The next block begins here. */ CUT = 9.1,
  [IN, MID, OUT] = [2.3, 7.8, 12.9]

const up = (p: V2, z: number): V3 => [p[0], p[1], z]
/** Whether the walls towards the yards have their windows; from afar nobody sees them. */
let detail = true
function wall(
  out: Part,
  a: V2,
  b: V2,
  z0: number,
  z1: number,
  p: Paint,
  rows: { v: number; h: number; n: number; w?: number }[] = [],
  seed = 0,
) {
  const { f, L } = sheet(a, b, 0)
  out.m.face([f.at(0, z0), f.at(L, z0), f.at(L, z1), f.at(0, z1)], p)
  if (detail)
    rows.forEach(({ v, h, n, w = 1.2 }, r) => {
      for (const i of range(n)) {
        const u = (L * (i + 0.5)) / n
        out.panes.add(f, u - w / 2, v, u + w / 2, v + h, 0.02, { ...LOOK, w, h, fw: 0.07 }, (seed + r * 0.31 + i * 0.17) % 1)
      }
    })
}
const walls = (out: Part, run: V2[], z0: number, z1: number, p: Paint) => run.slice(1).forEach((b, i) => wall(out, run[i], b, z0, z1, p))
/** Thin sheet metal on the edge of a flat roof, a hand higher than the roof. */
const rim = (m: Mesh, run: V2[], z: number, p: Paint = RIM, closed = false) => sweep(m, run, [[0, -0.05], [0.04, -0.05], [0.04, 0.22], [-0.25, 0.22], [-0.25, 0]], z, p, closed) // prettier-ignore

/** Slab lying on a slope: `n` points down the slope in plan, `run` is the fall per metre. */
function lid(m: Mesh, at: V2, z: number, n: V2, fall: number, w: number, l: number, t: number, p: Paint) {
  const c = Math.hypot(1, fall),
    f = new Face([at[0], at[1], z], [(n[0] * fall) / c, (n[1] * fall) / c, 1 / c], [-n[1], n[0], 0])
  f.block(m, -w / 2, -l / 2, w / 2, l / 2, -0.12, t, p)
}
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
/** Glass in a white frame between four corners: `nx` × `ny` fields. */
function glazing(m: Mesh, [a, b, c, d]: V3[], nx: number, ny: number, w: number) {
  const at = (s: number, t: number, z = 0): V3 => {
      const q = mix(mix(a, b, s), mix(d, c, s), t)
      return [q[0], q[1], q[2] + z]
    },
    [L, H] = [Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(d[0] - a[0], d[1] - a[1])]
  m.face([at(0, 0), at(1, 0), at(1, 1), at(0, 1)], GLASS)
  m.paint(WHITE)
  for (let i = 0; i <= nx; i++) {
    const [s0, s1] = [Math.max(0, i / nx - w / L / 2), Math.min(1, i / nx + w / L / 2)]
    m.face([at(s0, 0, 0.04), at(s1, 0, 0.04), at(s1, 1, 0.04), at(s0, 1, 0.04)])
  }
  for (let i = 0; i <= ny; i++) {
    const [t0, t1] = [Math.max(0, i / ny - w / H / 2), Math.min(1, i / ny + w / H / 2)]
    m.face([at(0, t0, 0.045), at(1, t0, 0.045), at(1, t1, 0.045), at(0, t1, 0.045)])
  }
}
/** White shed over the shops with a sloping lid, partly glass. */
function shed(m: Mesh, ring: V2[], z: (p: V2) => number, glass: V2[], nx: number, ny: number, fine: boolean) {
  m.paint(WHITE)
  if (!fine) {
    // from afar only its glass counts
    glass.forEach((a, i) => {
      const b = glass[(i + 1) % glass.length]
      m.face([up(a, LEVEL), up(b, LEVEL), up(b, z(b)), up(a, z(a))])
    })
    return m.face(
      glass.map(q => up(q, z(q))),
      GLASS,
    )
  }
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    m.face([up(a, LEVEL), up(b, LEVEL), up(b, z(b)), up(a, z(a))])
  })
  m.face(ring.map(q => up(q, z(q))))
  glazing(m, glass.map(q => up(q, z(q) + 0.05)), nx, ny, 0.16) // prettier-ignore
}

export function roofs(out: Part, win: Windows, fine: boolean) {
  const m = out.m
  detail = fine
  // ---- terrace behind the street wall, attic, roof of the long wing
  const south: V2[] = [K1, [84.01, 17.94], [76.99, 24.92], [77.16, 25.09], [74.65, 27.44], [74.9, 27.75], [70.76, 29.77]] // prettier-ignore
  m.face(flat([[0, 0], K0, ...south, A[3], A[2], A[1], A[0]], DECK), PALE)
  const at = [...[...AXES, ...OVER].map(x => x - A[0][0]), ...RIGHT.slice(0, 2).map(x => x - A[0][0])],
    ring = (L: number): V2[] => [[0, DECK - 0.1], [L, DECK - 0.1], [L, EAVE], [0, EAVE]] // prettier-ignore
  const fr = sheet(A[0], A[1], 0),
    fk = sheet(A[1], A[2], 0)
  facade(out, fr.f, ring(fr.L), at.map(u => ({ u, v: 15.7, win: win.attic })), STONE, fine) // prettier-ignore
  facade(out, fk.f, ring(fk.L), range(7).map(i => ({ u: 1.431 + 2.336 * (i + 1) - 1.21, v: 15.7, win: win.atticK })), STONE, fine) // prettier-ignore
  wall(out, A[2], A[3], DECK - 0.1, EAVE, STONE)
  wall(out, A[3], A[4], LEVEL - 0.1, EAVE, PLASTER, [{ v: 16, h: 2.1, n: 5 }], 0.2)
  wall(out, A[4], [53.42, 14.8], LEVEL - 0.1, EAVE, PLASTER, [{ v: 16, h: 2.1, n: 3 }], 0.5)
  wall(out, [35.22, 14.8], [17.8, 14.8], YARD - 0.1, EAVE, PLASTER, [{ v: 9.6, h: 2.2, n: 6 }, { v: 12.8, h: 2.2, n: 6 }, { v: 16.1, h: 2.1, n: 6 }], 0.1) // prettier-ignore
  wall(out, [17.8, 14.8], A[5], GREEN - 0.1, EAVE, PLASTER, [{ v: 6.4, h: 2.2, n: 5 }, { v: 9.6, h: 2.2, n: 5 }, { v: 12.8, h: 2.2, n: 5 }, { v: 16.1, h: 2.1, n: 5 }], 0.7) // prettier-ignore
  const gab = (p: V2, z: number) => up(p, z)
  m.face([gab(A[5], LOW), gab(A[0], LOW), gab(A[0], EAVE), gab(G, RIDGE), gab(A[5], EAVE)], PLASTER)
  wall(out, A[0], [0, 0], LOW, TOP, STONE)
  // two hidden floors that look down keep the sun out of the windows of the street fronts, on whose far side it stands
  hidden(m, [[0.5, 0.25], [71.75, 0.25], k(21.3, 0.25), k(22, 14.6), [64.1, 14.6], [1.6, 14.6]], DECK - 0.35)
  // and a wall that keeps the sun of the yard out of the portal
  sheet([1.6, 14.3], [64.1, 14.3], 0).f.panel(m, 0, 4.4, 62.5, DECK - 0.4, 0, SHEET)
  hidden(m, [[0.8, 2.75], [70.35, 2.75], k(20.7, 2.85), k(21.9, 14.6), [64.1, 14.6], [1.6, 14.6]], EAVE - 0.2)
  const [a0, a1, a2, a3, a4, a5] = A.map(p => up(p, EAVE)),
    [g, j, e] = [G, J, E].map(p => up(p, RIDGE))
  for (const r of [[a0, a1, j, g], [a1, a2, e, j], [a2, a3, e], [a3, a4, j, e], [a4, a5, g, j]]) m.face(r, METAL) // prettier-ignore
  // ---- the wing on Ludgeristraße
  const roofL: [V2[], number[]][] = [
    [
      [l1(0, IN), bend(IN), bend(MID), l1(CUT, MID), l1(CUT, 3.95), l1(0, 3.95)],
      [0, 0, 1, 1, 0.3, 0.3],
    ],
    [
      [bend(IN), north(IN), north(MID), bend(MID)],
      [0, 0, 1, 1],
    ],
    [
      [bend(OUT), l1(CUT, OUT), l1(CUT, MID), bend(MID)],
      [0, 0, 1, 1],
    ],
    [
      [north(OUT), bend(OUT), bend(MID), north(MID)],
      [0, 0, 1, 1],
    ],
  ]
  for (const [r, h] of roofL) m.face(r.map((p, i) => up(p, EAVEL + (RIDGEL - EAVEL) * h[i])), METAL) // prettier-ignore
  m.face(flat([S0, BEND, N0, north(IN), bend(IN), l1(0, IN)], DECKL), PALE)
  const [f1, f2] = [sheet(l1(0, IN), bend(IN), 0), sheet(bend(IN), north(IN), 0)],
    ringL = (L: number): V2[] => [[0, DECKL - 0.1], [L, DECKL - 0.1], [L, EAVEL], [0, EAVEL]] // prettier-ignore
  facade(out, f1.f, ringL(f1.L), [3.7, 8.2, 11.5, ...range(6).map(i => L1 - 2.015 - STEP * (5 - i))].map(u => ({ u, v: 16.15, win: win.attic })), STONE, fine) // prettier-ignore
  facade(out, f2.f, ringL(f2.L), range(4).map(i => ({ u: 2.155 + STEP * i, v: 16.15, win: win.attic })), STONE, fine) // prettier-ignore
  m.face([up(l1(CUT, OUT), LEVEL), up(l1(CUT, 3.95), LEVEL), up(l1(CUT, 3.95), EAVEL + 0.69), up(l1(CUT, MID), RIDGEL), up(l1(CUT, OUT), EAVEL)], PLASTER) // prettier-ignore
  wall(out, l1(19.05, OUT), l1(CUT, OUT), LEVEL - 0.1, EAVEL, PLASTER, [{ v: 16, h: 2.1, n: 4 }], 0.3)
  // party wall to No 110, with the slope of the roof
  m.face([up(north(OUT), LOW), up(N0, LOW), up(N0, TOPL), up(north(IN), TOPL), up(north(IN), EAVEL), up(north(MID), RIDGEL), up(north(OUT), EAVEL)], PLASTER) // prettier-ignore
  // ---- what lies between the wings
  const P: V2[] = [[53.42, 14.8], bl(147, 22), bl(157, 11.5), l1(19.05, OUT)],
    Y: V2[] = [[19.14, 54.3], [19.11, 48.78], [20.91, 48.64], [35.94, 49.15], [35.22, 14.8]] // prettier-ignore
  m.face(flat([...P, bend(OUT), north(OUT), [10.32, 53.77], [15.66, 54.16], ...Y], HIGH), PAVED)
  m.face(flat([A[4], A[3], [70.76, 29.77], [70.84, 30.08], [75.14, 48.54], [74.52, 48.68], [74.62, 53.49], [72.44, 57.77], [48.02, 82.26], [46.91, 83.36], [38.94, 77.33], l1(CUT, OUT), ...P.slice(1).reverse(), P[0]], LEVEL), GRAVEL) // prettier-ignore
  m.face(
    flat(
      [
        [17.8, 14.8],
        [35.22, 14.8],
        [35.94, 49.15],
        [21.3, 48.7],
        [21.3, 24.75],
        [17.8, 24.7],
      ],
      YARD,
    ),
    COURT,
  )
  m.face(flat([[1.44, 14.8], [17.8, 14.8], [17.8, 24.7], [11.43, 24.68], [4.7, 24.98], [0.96, 25.59], [0.46, 22.13], [1.52, 21.78], [1.52, 21.29]], GREEN), SEDUM) // prettier-ignore
  m.face(flat([[17.8, 24.7], [21.3, 24.75], [21.3, 48.7], [19.11, 48.78], [19.14, 54.3], [15.66, 54.16], [15.68, 53.88], [16.45, 44.3], [16.82, 39.69], [17.72, 28.52], [17.78, 27.98]], GREEN), SEDUM) // prettier-ignore
  walls(out, P, LEVEL - 0.1, HIGH, PLASTER)
  const rows = (n: number) => [{ v: 9.7, h: 2.2, n }, { v: 12.9, h: 2.2, n }, { v: 16.1, h: 2.2, n }] // prettier-ignore
  wall(out, Y[4], Y[3], YARD - 0.1, HIGH, PLASTER, [], 0)
  // the yard side of the terrace looks the other way
  wall(out, [35.94, 49.15], [35.22, 14.8], LEVEL, LEVEL + 0.01, PLASTER)
  wall(out, Y[3], Y[2], YARD - 0.1, HIGH, PLASTER, rows(5), 0.4)
  walls(out, [Y[2], Y[1], Y[0]], GREEN - 0.1, HIGH, PLASTER)
  walls(out, [Y[0], [15.66, 54.16]], GREEN - 0.1, HIGH, PLASTER)
  walls(out, [[21.3, 48.7], [21.3, 24.75], [17.8, 24.7], [17.8, 14.8]], GREEN - 0.1, YARD + 0.35, PLASTER) // prettier-ignore
  // ---- outer walls towards the yards and the neighbours
  walls(out, south.slice(0, 4), LOW, TOP, STONE)
  const rear: V2[] = [...south.slice(3), [70.84, 30.08], [75.14, 48.54], [74.52, 48.68], [74.62, 53.49], [72.44, 57.77], [48.02, 82.26], [46.91, 83.36], [38.94, 77.33]] // prettier-ignore
  walls(out, rear, LOW, LEVEL + 0.2, PLASTER)
  walls(out, [[38.94, 77.33], [37.45, 79.74], [33.3, 83.79], [33.66, 84.14], [33.03, 84.98], [39.43, 89.83], [40.28, 90.57], S0], LOW, DECKL, PLASTER) // prettier-ignore
  walls(out, [[15.66, 54.16], [10.32, 53.77], north(OUT)], LOW, HIGH, PLASTER)
  const low: V2[] = [[17.8, 24.7], [11.43, 24.68], [4.7, 24.98], [0.96, 25.59], [0.46, 22.13], [1.52, 21.78], [1.52, 21.29], [1.44, 14.8]], // prettier-ignore
    low2: V2[] = [[15.66, 54.16], [15.68, 53.88], [16.45, 44.3], [16.82, 39.69], [17.72, 28.52], [17.78, 27.98], [17.8, 24.7]] // prettier-ignore
  walls(out, low2, LOW, GREEN + 0.2, PLASTER)
  walls(out, low, LOW, GREEN + 0.2, PLASTER)
  // one bumps into the same outline, up to the roofs
  for (const run of [south, rear, low2, low, [A[5], A[0], [0, 0]] as V2[]])
    run.slice(1).forEach((b, i) => {
      const { f, L } = sheet(run[i], b, 0)
      out.hit.face([f.at(0, LOW), f.at(L, LOW), f.at(L, 15), f.at(0, 15)])
    })
  // ---- the dome is seen from afar
  const c = bl(147.5, 2),
    sides = fine ? 24 : 8,
    DOME = LEVEL + 2.1
  lathe(
    m,
    up(c, 0),
    fine
      ? [
          [7.1, LEVEL - 0.05],
          [7.1, DOME],
          [6.75, DOME + 0.06],
        ]
      : [
          [7.1, LEVEL - 0.05],
          [7.1, DOME],
        ],
    sides,
    WHITE,
  )
  lathe(
    m,
    up(c, 0),
    fine
      ? [
          [6.85, DOME],
          [4.6, DOME + 0.72],
          [2.4, DOME + 1.12],
          [0.7, DOME + 1.25],
        ]
      : [
          [7.1, DOME],
          [0.7, DOME + 1.25],
        ],
    sides,
    GLASS,
  )
  if (fine)
    lathe(
      m,
      up(c, 0),
      [
        [0.85, DOME + 1.2],
        [0.85, DOME + 1.36],
        [0.001, DOME + 1.4],
      ],
      12,
      WHITE,
    )
  const glide = (p0: V2, p1: V2, h0: number, h1: number) => (p: V2) => {
      const [dx, dy] = [p1[0] - p0[0], p1[1] - p0[1]],
        t = ((p[0] - p0[0]) * dx + (p[1] - p0[1]) * dy) / (dx * dx + dy * dy)
      return LEVEL + h0 + (h1 - h0) * t
    },
    ring1 = ([[126.9, 30.1], [137.2, 7.6], [142.6, 11.3], [144, 10.3], [146.6, 12.3], [145.3, 14.2], [146.3, 15.2], [131.6, 33.6]] as V2[]).map(q => bl(...q)), // prettier-ignore
    ring2 = ([[158.5, 5.6], [157.8, -1.1], [155.6, -1], [155.4, -4.6], [157.2, -4.8], [157.2, -6.2], [181, -8.9], [181.5, -2.8]] as V2[]).map(q => bl(...q)), // prettier-ignore
    glass1 = ([[127.8, 29.6], [141.4, 12.3], [145.3, 15.2], [131, 32.6]] as V2[]).map(q => bl(...q)), // prettier-ignore
    glass2 = ([[158.3, -5.6], [180.6, -8], [180.9, -3.4], [158.7, -1]] as V2[]).map(q => bl(...q)) // prettier-ignore
  shed(m, ring1, glide(bl(129, 32), bl(144, 12), 0.9, 2.7), glass1, 6, 4, fine)
  shed(m, ring2, glide(bl(181, -6), bl(157, -3), 1, 2.4), glass2, 5, 4, fine)
  // the glass roof in the yard
  const y0 = 18.5,
    [gx, gy] = [3.75, 4.283]
  if (!fine) {
    prism(m, [[21.9, y0], [29.4, y0], [29.4, y0 + 6 * gy], [21.9, y0 + 6 * gy]], YARD, YARD + 0.9, WHITE, GLASS) // prettier-ignore
    return
  }
  for (const i of range(2))
    for (const n of range(6)) {
      const [x, y, z] = [21.9 + i * gx, y0 + n * gy, YARD + 0.9]
      prism(m, [[x + 0.08, y + 0.08], [x + gx - 0.08, y + 0.08], [x + gx - 0.08, y + gy - 0.08], [x + 0.08, y + gy - 0.08]], YARD, z, DARK, false) // prettier-ignore
      glazing(m, [[x + 0.08, y + 0.08, z], [x + gx - 0.08, y + 0.08, z + (i ? 0 : 0.2)], [x + gx - 0.08, y + gy - 0.08, z + (i ? 0 : 0.2)], [x + 0.08, y + gy - 0.08, z]].map((q, c) => [q[0], q[1], z + ((c === 1 || c === 2) !== !!i ? 0.25 : 0)] as V3), 2, 1, 0.12) // prettier-ignore
    }
  // ribs of the dome
  for (const i of range(24)) {
    const a = ((i + 0.5) / 24) * Math.PI * 2,
      pts: V2[] = [[6.85, DOME], [4.6, DOME + 0.72], [2.4, DOME + 1.12], [0.75, DOME + 1.25]], // prettier-ignore
      q = ([r, z]: V2, s: number): V3 => [c[0] + Math.cos(a) * r - Math.sin(a) * s, c[1] + Math.sin(a) * r + Math.cos(a) * s, z + 0.06]
    for (const n of range(3)) m.face([q(pts[n], 0.1), q(pts[n + 1], 0.07), q(pts[n + 1], -0.07), q(pts[n], -0.1)], WHITE)
  }
  for (const [r, z] of [
    [4.72, DOME + 0.76],
    [2.5, DOME + 1.16],
  ])
    lathe(
      m,
      up(c, 0),
      [
        [r, z],
        [r - 0.2, z + 0.05],
      ],
      24,
      WHITE,
    )
  // ---- edges: black gutters of the metal roofs, parapet with its cap and railing, thin metal round the flat roofs
  const gutter: V2[] = [
    [0, -0.14],
    [0.07, -0.14],
    [0.07, 0.03],
    [-0.02, 0.05],
  ]
  sweep(m, A, gutter, EAVE, BLACK)
  sweep(m, [l1(0, IN), bend(IN), north(IN)], gutter, EAVEL, BLACK)
  sweep(m, [north(OUT), bend(OUT), l1(CUT, OUT)], gutter, EAVEL, BLACK)
  const parapet: V2[] = [[0, 0], K0, ...south.slice(0, 4)],
    streetL: V2[] = [S0, BEND, N0]
  for (const [run, z, step] of [
    [parapet, TOP, 1.265],
    [streetL, TOPL, 1.3],
  ] as [V2[], number, number][]) {
    sweep(m, run, [[0, 0], [-0.03, 0], [-0.03, 0.03], [0, 0.03]], z, BLACK, false, false) // prettier-ignore
    sweep(
      m,
      run,
      [
        [0, 0.03],
        [0.012, 0.035],
        [0.012, 0.1],
      ],
      z,
      STONE,
      false,
      false,
    )
    sweep(m, run, [[0.012, 0.1], [0.035, 0.1], [0.035, 0.17], [-0.36, 0.18], [-0.36, -0.2]], z, BLACK) // prettier-ignore
    railing(m, run, z + 0.17, step)
  }
  rim(m, [...south.slice(3), [70.84, 30.08], [75.14, 48.54], [74.52, 48.68], [74.62, 53.49], [72.44, 57.77], [48.02, 82.26], [46.91, 83.36], [38.94, 77.33]], LEVEL) // prettier-ignore
  rim(m, P, HIGH)
  rim(m, [...Y].reverse().slice(0, 1).concat([Y[3], Y[2], Y[1], Y[0], [15.66, 54.16], [10.32, 53.77]]).slice(1), HIGH) // prettier-ignore
  // ---- hatches, vents and machines
  const fall = (RIDGE - EAVE) / 6.15,
    zR = (y: number) => RIDGE - Math.abs(y - 8.65) * fall
  for (const [x, y] of [
    [133.1, 47.3],
    [135.1, 44.6],
    [142.5, 55],
    [144.5, 52.2],
    [157, 61.8],
  ]) {
    const q = bl(x, y)
    lid(m, q, zR(q[1]), [0, Math.sign(q[1] - 8.65)], fall, 1, 1, 0.1, DARK)
  }
  const kin: V2 = [-0.81607, 0.57796]
  for (const y of [24.35, 25.75]) {
    const q = bl(123, y),
      d = (q[0] - K0[0]) * kin[0] + (q[1] - K0[1]) * kin[1]
    lid(m, q, RIDGE - (d - 8.75) * fall, kin, fall, 1.1, 3.4, 0.08, GLASS)
  }
  for (const [x, y] of [
    [197, 32.5],
    [195.3, 23.3],
  ])
    lid(m, bl(x, y), RIDGEL - 0.7, [-0.61, 0.79], 0.43, 1, 1, 0.12, DARK)
  const boxed = (a: V2, b: V2, w: number, h: number, z: number, p: Paint) => {
    const [q, r] = [bl(...a), bl(...b)]
    box(m, [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2, z], Math.hypot(r[0] - q[0], r[1] - q[1]), w, h, Math.atan2(r[1] - q[1], r[0] - q[0]), p)
  }
  // the chiller with its eight fans, its duct, and the dark deck beside it
  boxed([145.7, 36.8], [152.1, 28.6], 2.2, 2.1, HIGH + 0.3, WHITE)
  for (const i of range(4))
    for (const s of [-0.55, 0.55]) {
      const t = 0.13 + i * 0.23,
        q = bl(145.7 + 6.4 * t + s * 0.79, 36.8 - 8.2 * t + s * 0.62)
      lathe(
        m,
        up(q, HIGH + 2.4),
        [
          [0.42, 0],
          [0.42, 0.08],
          [0.001, 0.05],
        ],
        8,
        DARK,
      )
    }
  boxed([139.2, 37.6], [142.2, 39.6], 0.8, 0.9, HIGH + 0.2, RIM)
  boxed([142, 39.6], [145, 36.8], 0.8, 0.9, HIGH + 0.2, RIM)
  prism(m, ([[139.5, 35], [148.5, 22.6], [152, 25.3], [142.8, 37.2]] as V2[]).map(q => bl(...q)), HIGH - 0.02, HIGH + 0.16, DARK) // prettier-ignore
  boxed([178.4, 21.6], [181, 15.6], 2, 1.6, HIGH, DARK)
  boxed([182.8, 16.6], [185.3, 10.8], 2, 1.6, HIGH, DARK)
  // the duct along the edge of the gravel
  for (const [a, b] of [
    [
      [147.3, 20.6],
      [156, 9.6],
    ],
    [
      [156, 9.6],
      [153.6, -14.4],
    ],
  ] as [V2, V2][])
    boxed(a, b, 0.5, 0.35, LEVEL + 0.15, RIM)
}
