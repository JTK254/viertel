// The lecture hall in the court of the stables: brick between thin concrete piers under a flat, wide roof.
// It is part of marstall.ts and uses its coordinates: x to the east, y into the court, z = 0 at the front of the stables.
// Outline from the official survey. Everything on the south side is measured on Wikimedia Commons, "Marstall Hofseite B IMG 3049";
// roof, ridge and link come from the aerial picture. Nobody has photographed the north side and the entrance: they are guesses.
import { front, holeOf, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, sweep, tube } from '../../../../../kit/shapes.ts'

const BRICK: Paint = { mat: 'brick', tint: '#80594c' },
  PIER: Paint = { mat: 'concrete', tint: '#a3957f' },
  SOFFIT: Paint = { mat: 'concrete', tint: '#b3a486' },
  KERB: Paint = { mat: 'concrete', tint: '#c0b8a8' },
  PLINTH: Paint = { mat: 'dressed', tint: '#bda878' },
  PAVING: Paint = { mat: 'paving-small', tint: '#a59a89' },
  ROOF: Paint = { mat: 'roof-flat', tint: '#85867f' },
  GUTTER: Paint = { mat: 'paint', tint: '#4a4a47' },
  STEEL: Paint = { mat: 'metal', tint: '#b4b8ba' },
  DARK: Paint = { mat: 'paint', tint: '#3b3c40' },
  DOOR: Paint = { mat: 'paint', tint: '#85795c' }

const W = -16.51,
  E = 8.53,
  S = 31,
  N = 48.46,
  LEN = E - W,
  /** Walls begin below the ground, which falls by about 0.2 m round the hall. */ FOOT = -0.4,
  /** Underside of the eaves. */ EAVE = 6.72
/** Nine piers a side: distance of the first from the corner, from pier to pier, width and projection. */
const PIERS = { first: 4.61, step: 1.94, w: 0.31, d: 0.18 }
const bay = (i: number) => PIERS.first + PIERS.w + i * PIERS.step
const BAY = PIERS.step - PIERS.w,
  mid = (i: number) => bay(i) + BAY / 2
/** The entrance steps back on the west side, between these two lines. */ const PORCH = { y0: 38.3, y1: 41.18, deep: 0.97, h: 3 }
/** Edge of the roof without the gutter. */
const ROOFLINE: V2[] = [
  [W - 0.83, S - 0.6],
  [E + 0.83, S - 0.6],
  [E + 0.83, N + 0.6],
  [W - 0.83, N + 0.6],
]
/** Floor before the two side doors, and where the ramp to it begins. */
const FLOOR = { z: 0.24, x0: -5.7, x1: -2.5, start: -12, z0: 0.05 }

/** Something that sits deep in a wall: four sides and a back, origin in the middle of its lower edge. */
function niche(w: number, h: number, deep: number, sides: Paint, back: Paint): Part {
  const p = new Part(),
    f = front(),
    a = -w / 2,
    b = w / 2
  p.m.paint(sides)
  p.m.face([f.at(a, 0), f.at(a, 0, -deep), f.at(a, h, -deep), f.at(a, h)])
  p.m.face([f.at(b, 0, -deep), f.at(b, 0), f.at(b, h), f.at(b, h, -deep)])
  p.m.face([f.at(a, 0), f.at(b, 0), f.at(b, 0, -deep), f.at(a, 0, -deep)])
  p.m.face([f.at(a, h, -deep), f.at(b, h, -deep), f.at(b, h), f.at(a, h)])
  f.panel(p.m, a, 0, b, h, -deep, back)
  return p
}
/** Low bar along x whose top climbs from z0 to z1: kerbs and ramp. */
function bar(m: Mesh, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, p: Paint | 'plain') {
  const q = (x: number, y: number, z: number): V3 => [x, y, z],
    b = FOOT
  if (p !== 'plain') m.paint(p)
  m.face([q(x0, y0, z0), q(x1, y0, z1), q(x1, y1, z1), q(x0, y1, z0)])
  m.face([q(x0, y0, b), q(x1, y0, b), q(x1, y0, z1), q(x0, y0, z0)])
  m.face([q(x1, y1, b), q(x0, y1, b), q(x0, y1, z0), q(x1, y1, z1)])
  m.face([q(x0, y1, b), q(x0, y0, b), q(x0, y0, z0), q(x0, y1, z0)])
  m.face([q(x1, y0, b), q(x1, y1, b), q(x1, y1, z1), q(x1, y0, z1)])
}
function handrail(out: Part, path: V3[], posts: V3[]) {
  tube(out.m, path, 0.024, 6, STEEL, true)
  for (const [x, y, z] of posts)
    tube(
      out.m,
      [
        [x, y, z],
        [x, y, z + 0.9],
      ],
      0.018,
      5,
      STEEL,
    )
}

export function hall(out: Part, fine: boolean) {
  const m = out.m,
    window = stoneWindow(
      {
        w: BAY,
        h: 2.68,
        surround: 0,
        sill: 0,
        sashes: 1,
        transom: 0,
        bars: [1, 1],
        fw: 0.1,
        frame: '#646c72',
        deep: 0.2,
        trim: PIER,
        room: 'hall',
      },
      fine,
    ),
    cellar = stoneWindow(
      {
        w: 1.2,
        h: 0.73,
        surround: 0,
        sill: 0,
        sashes: 1,
        transom: 0,
        bars: [1, 1],
        fw: 0.09,
        frame: '#a59f8c',
        deep: 0.12,
        trim: BRICK,
        room: 'dark',
      },
      fine,
    ),
    windows: Opening[] = Array.from({ length: 8 }, (_, i) => ({ u: mid(i), v: 3.66, part: window, ring: holeOf(BAY, 2.68) }))

  // ---- both long sides: nine piers, eight high windows, brick below them and at the ends
  const side = (a: V2, b: V2, more: Opening[], plinth: V2[]) => {
    const f = wall(out, a, b, FOOT, EAVE, BRICK, [...windows, ...more], fine)
    for (let i = 0; i < 9; i++) {
      const u = PIERS.first + i * PIERS.step
      f.block(m, u, FOOT, u + PIERS.w, EAVE, 0, PIERS.d, PIER)
      if (!fine || i === 8) continue
      const [l, r] = [bay(i), bay(i) + BAY]
      f.panel(m, l, 3.5, r, 3.66, 0.008, PIER)
      f.panel(m, l, 6.34, r, EAVE, 0.008, PIER)
      f.block(m, l, 3.63, r, 3.67, -0.2, 0.06, DARK)
    }
    if (fine) for (const [l, r] of plinth) f.block(m, l, FOOT, r, 0.32, 0, 0.02, PLINTH)
    return f
  }
  const door = niche(1.15, 2.04, 0.3, BRICK, DOOR),
    hatch = niche(1.15, 1.2 - FOOT, 0.3, BRICK, DOOR)
  if (fine) {
    const f = front()
    f.block(door.m, 0.36, 0.95, 0.4, 1.12, -0.3, -0.24, STEEL)
    f.block(door.m, -0.5, 0.06, 0.5, 1.96, -0.3, -0.285, DOOR)
  }
  const south = side(
    [W, S],
    [E, S],
    fine
      ? [
          { u: 3.81, v: 0.33, part: cellar, ring: holeOf(1.2, 0.73) },
          { u: mid(0), v: 0.33, part: cellar, ring: holeOf(1.2, 0.73) },
          { u: mid(3), v: FLOOR.z, part: door, ring: holeOf(1.15, 2.04) },
          { u: mid(4), v: FLOOR.z, part: door, ring: holeOf(1.15, 2.04) },
          { u: mid(7), v: FOOT + 0.01, part: hatch, ring: holeOf(1.15, 1.2 - FOOT) },
        ]
      : [],
    [
      [0, PIERS.first],
      [bay(0), bay(0) + BAY],
      [bay(1), bay(1) + BAY],
      [bay(2), bay(2) + BAY],
      [bay(5), bay(5) + BAY],
      [bay(6), bay(6) + BAY],
      [bay(8), LEN],
    ],
  )
  side([E, N], [W, N], [], [[0, PIERS.first], ...Array.from({ length: 8 }, (_, i) => [bay(i), bay(i) + BAY] as V2), [bay(8), LEN]])
  if (fine) {
    for (const [i, z] of [
      [3, 2.28],
      [4, 2.28],
      [7, 1.21],
    ]) {
      const u = mid(i)
      south.panel(m, bay(i), z, bay(i) + BAY, z + 0.17, 0.008, PIER)
      south.block(m, u - 0.13, z + 0.3, u + 0.13, z + 0.42, 0, 0.2, DARK)
      south.block(m, u - 0.1, z + 0.22, u + 0.1, z + 0.3, 0, 0.16, { mat: 'paint', tint: '#cfcbbf' })
    }
    // ventilation grille by the western corner
    south.block(m, 0.76, 4.85, 1.96, 6.3, 0, 0.05, GUTTER)
    for (let i = 0; i < 9; i++) south.block(m, 0.84, 4.93 + i * 0.15, 1.88, 5.0 + i * 0.15, 0.05, 0.09, DARK)
  }

  // ---- the ends: plain brick, the entrance in the west, the link to the east wing
  const { y0, y1, deep, h } = PORCH,
    porch = new Part(),
    entry = stoneWindow(
      {
        w: y1 - y0 - 0.1,
        h: h - 0.05,
        surround: 0,
        sill: 0,
        sashes: 3,
        transom: 0.76,
        bars: [1, 1],
        fw: 0.08,
        frame: '#646c72',
        deep: 0.05,
        trim: PIER,
        room: 'hall',
      },
      fine,
    )
  if (fine) {
    porch.put(niche(y1 - y0, h - FOOT, deep, BRICK, PIER), [0, 0, 0])
    porch.put(entry, [0, deep - 0.1, 0.04 - FOOT])
    box(porch.m, [0, deep / 2, 0], y1 - y0, deep, 0.03 - FOOT, 0, KERB)
  }
  const west = wall(
    out,
    [W, N],
    [W, S],
    FOOT,
    EAVE,
    BRICK,
    fine ? [{ u: N - (y0 + y1) / 2, v: FOOT + 0.01, part: porch, ring: holeOf(y1 - y0, h - FOOT) }] : [],
    fine,
  )
  if (fine) {
    west.panel(m, N - y1 - 0.1, h, N - y0 + 0.1, h + 0.2, 0.008, PIER)
    west.block(m, 0, FOOT, N - y1, 0.32, 0, 0.02, PLINTH)
    west.block(m, N - y0, FOOT, N - S, 0.32, 0, 0.02, PLINTH)
    // rain pipe beside the south-western corner, with its bend out to the gutter
    const y = S + 0.45
    tube(
      m,
      [
        [W - 0.86, y, 6.76],
        [W - 0.8, y, 6.6],
        [W - 0.2, y, 6.15],
        [W - 0.09, y, 5.9],
        [W - 0.09, y, FOOT],
      ],
      0.05,
      7,
      STEEL,
    )
  }
  wall(out, [E, S], [E, N], FOOT, EAVE, BRICK, [], fine)
  prism(
    m,
    [
      [E - 0.1, 33.53],
      [13.5, 33.53],
      [13.5, 45.77],
      [E - 0.1, 45.77],
    ],
    FOOT,
    6.4,
    BRICK,
    { mat: 'roof-flat', tint: '#a8947a' },
  )

  // ---- the roof: thin edge, gutter all round, four slopes up to a short ridge
  const [a, b, c, d] = ROOFLINE,
    top = (q: V2): V3 => [q[0], q[1], EAVE + 0.17],
    r0: V3 = [-11.9, 39.73, 9.05],
    r1: V3 = [4.1, 39.73, 9.05]
  m.face(
    [a, d, c, b].map(q => [q[0], q[1], EAVE] as V3),
    SOFFIT,
  )
  sweep(
    m,
    ROOFLINE,
    [
      [0, 0],
      [0.07, 0.01],
      [0.11, 0.07],
      [0.12, 0.17],
      [0, 0.18],
    ],
    EAVE,
    GUTTER,
    true,
  )
  m.paint(ROOF)
  m.face([top(a), top(b), r1, r0])
  m.face([top(b), top(c), r1])
  m.face([top(c), top(d), r0, r1])
  m.face([top(d), top(a), r0])

  if (fine) approach(out)

  // ---- what you bump into
  prism(
    out.hit,
    [
      [W, S],
      [E, S],
      [E, N],
      [W, N],
      [W, y1],
      [W + deep, y1],
      [W + deep, y0],
      [W, y0],
    ],
    -0.5,
    h,
  )
  prism(
    out.hit,
    [
      [W, S],
      [E, S],
      [E, N],
      [W, N],
    ],
    h,
    8,
  )
  box(out.hit, [11, 39.65, -0.5], 5, 12.2, 7)
}

/** Ramp, landing and steps before the two side doors. */
function approach(out: Part) {
  const { z, x0, x1, start, z0 } = FLOOR,
    m = out.m,
    top = (x: number) => 0.12 + (0.17 * (Math.min(x, x0) - start)) / (x0 - start)
  for (const to of [m, out.hit]) {
    const p = (q: Paint) => (to === m ? q : 'plain')
    bar(to, start, x0, 28.35, 29.95, z0, z, p(PAVING))
    bar(to, x0, x1, 28.35, S, z, z, p(PAVING))
    bar(to, start, x0, 29.95, 30.25, top(start), top(x0), p(KERB))
    bar(to, start, x0, 28.05, 28.35, top(start), top(x0), p(KERB))
    bar(to, x1, x1 + 0.3, 28.35, S - 0.2, z + 0.05, z + 0.05, p(KERB))
    bar(to, x0, x1, 28.02, 28.35, 0.11, 0.11, p(KERB))
  }
  const rail = (y: number, xs: number[]) => {
    const l = xs[0],
      r = xs[xs.length - 1]
    handrail(
      out,
      [
        [l, y, top(l) + 0.9],
        [r, y, top(r) + 0.9],
      ],
      xs.map(x => [x, y, top(x)]),
    )
    box(out.hit, [(l + r) / 2, y, 0], r - l, 0.05, 1)
  }
  rail(30.1, [-11, -9.75, -8.5, -7.25, -6])
  rail(28.2, [-11.9, -10.7, -9.5, -8.3, -7.1, -5.9])
  const x = x1 + 0.15,
    h = z + 0.05
  handrail(
    out,
    [
      [x, 30.7, h + 0.9],
      [x, 28.5, h + 0.9],
    ],
    [30.65, 29.6, 28.55].map(y => [x, y, h]),
  )
  box(out.hit, [x, 29.6, 0], 0.05, 2.2, 1.15)
}
