// What the kit cannot give the Adelshof, Georgskommende 7: corner stones at the real corners only, four hipped dormers over the long
// front, and white bars before the cellar windows. The house itself is the surveyed one, styled in the recipe.
//
// Not a landmark of its own: `georgskommende-9.ts` calls `adelshof()`, because a block may name only eight.
// Places and sizes: three photos by RoxFuchs (2019), with the camera of "Adelshof A" solved from the corners of the house.
import { stoneWindow, holeOf } from '../../../../../kit/classical.ts'
import type { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face } from '../../../../../kit/shapes.ts'

const STREET = 55.85,
  EAVE = 67.02,
  /** Rise of the roof over the long front, metres a metre, from the survey. */
  SLOPE = 1.12,
  STONE: Paint = { mat: 'dressed', tint: '#d6c08e' },
  TILE: Paint = { mat: 'roof-tile', tint: '#b8451d' },
  SLATE: Paint = { mat: 'roof-shingle', tint: '#a5a392' },
  PALE = '#eceae2',
  WHITE: Paint = { mat: 'paint', tint: PALE }
/** The corners along the street, seen from outside from left to right. */
const NORTH: V2 = [70.08, 230.37],
  BEND: V2 = [78.25, 217.94],
  SOUTH: V2 = [81.11, 211.8],
  PORCH: V2 = [91.99, 216.77],
  END: V2 = [95.91, 218.56],
  BACK: V2 = [80.17, 237.01]

/** Everything in block metres; `o` is the origin of the part it goes into. */
export function adelshof(out: Part, o: V3, fine: boolean) {
  const m = out.m,
    wall = (a: V2, b: V2) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1])
      return { l, f: new Face([a[0] - o[0], a[1] - o[1], -o[2]], [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0]) }
    },
    long = wall(NORTH, BEND),
    short = wall(BEND, SOUTH),
    street = wall(SOUTH, PORCH),
    porch = wall(PORCH, END),
    back = wall(BACK, NORTH)
  if (fine)
    for (const [w, right] of [
      [long, 0],
      [short, 1],
      [street, 0],
      [porch, 1],
      [back, 1],
    ] as const)
      for (let v = STREET + 2.24, i = 0; v + 0.38 < EAVE - 0.4; v += 0.4, i++) {
        const e = i % 2 ? 0.5 : 0.74
        w.f.block(m, right ? w.l - e : -0.03, v, right ? w.l + 0.03 : e, v + 0.385, 0, 0.045, STONE)
      }
  // dormers
  const f = long.f,
    d0 = 0.75, // the front stands so far behind the wall
    z0 = EAVE + d0 * SLOPE,
    zt = z0 + 1.45,
    zr = zt + 0.8,
    at = (z: number) => -(z - EAVE) / SLOPE,
    half = 0.72,
    over = half + 0.17,
    window = fine
      ? stoneWindow(
          {
            w: 1.12,
            h: 1.22,
            sashes: 2,
            transom: 0,
            bars: [2, 3],
            frame: PALE,
            fw: 0.06,
            deep: 0.05,
            arch: 0,
            surround: 0,
            proud: 0,
            trim: WHITE,
            sill: 0.04,
            room: 'home',
          },
          fine,
        )
      : null
  for (const u of [6, 8.7, 11.5, 14.05]) {
    const front = new Face(f.at(u, 0, -d0), f.n),
      ring = [front.at(-half, z0 - 0.05), front.at(half, z0 - 0.05), front.at(half, zt), front.at(-half, zt)]
    m.face(ring, WHITE, window ? [holeOf(1.12, 1.22)(front, 0, z0 + 0.12)] : [])
    if (window) out.on(front, window, 0, z0 + 0.12)
    m.face([f.at(u + half, z0, -d0), f.at(u + half, zt, at(zt)), f.at(u + half, zt, -d0)], SLATE)
    m.face([f.at(u - half, z0, -d0), f.at(u - half, zt, -d0), f.at(u - half, zt, at(zt))], SLATE)
    const e = -d0 + 0.17,
      [L, R, LB, RB] = [f.at(u - over, zt, e), f.at(u + over, zt, e), f.at(u - over, zt, at(zt)), f.at(u + over, zt, at(zt))],
      top = f.at(u, zr, e - over),
      end = f.at(u, zr, at(zr))
    m.face([L, R, top], TILE)
    m.face([R, RB, end, top], TILE)
    m.face([LB, L, top, end], TILE)
    m.face([L, LB, RB, R], WHITE)
  }
  if (!fine) return
  // the small window over the porch, which the kit would put on the back wall of the porch
  const p = porch.f,
    [a, b, c, d] = [1.62, 60.15, 2.58, 61.5]
  for (const [u0, v0, u1, v1] of [
    [a - 0.2, b - 0.2, c + 0.2, b],
    [a - 0.2, d, c + 0.2, d + 0.2],
    [a - 0.2, b, a, d],
    [c, b, c + 0.2, d],
  ])
    p.block(m, u0, v0, u1, v1, 0, 0.05, STONE)
  out.panes.add(
    p,
    a,
    b,
    c,
    d,
    0.015,
    { w: c - a, h: d - b, sill: 0, sashes: 2, transom: 0, bars: [2, 3], frame: PALE, fw: 0.06, deep: 0, arch: 0, room: 'home' },
    0.4,
  )
  // cellar windows: a white frame and upright bars before the opening that the recipe cuts
  const bars = (w: { f: Face }, us: readonly number[], v: number, wide: number, high: number) => {
    for (const u of us) {
      for (const [a, b, c, d] of [
        [-wide / 2, 0, wide / 2, 0.05],
        [-wide / 2, high - 0.05, wide / 2, high],
      ])
        w.f.block(m, u + a, v + b, u + c, v + d, 0, 0.05, WHITE)
      for (let i = 0; i < 7; i++) {
        const x = u - wide / 2 + 0.02 + ((wide - 0.04) * i) / 6
        w.f.block(m, x - 0.017, v, x + 0.017, v + high, 0.02, 0.05, WHITE)
      }
    }
  }
  bars(long, LONG, STREET + 0.55, 0.95, 1)
  bars(street, STREETSIDE, STREET + 0.72, 0.95, 0.85)
}
/** Axes of the cellar windows from the left corner; the recipe has the same numbers. */
const LONG = [2.52, 5.86, 8.48, 11.17, 13.73],
  STREETSIDE = [1.68, 4.66, 7.65]
