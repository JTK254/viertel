// Krummer Timpen, north-west side, upper half: the corner house at the bend, no. 65 with its gateway, no. 64 with the pale bay.
//
// MEASURED: outlines and ridges from the survey; every opening from street photos whose cameras were solved together from house corners that
// the survey knows (Mapillary, 27 February 2026); eaves and dormers from those photos and the laser model of the surface; the colours of the
// roofs from the aerial picture. ASSUMED: the backs, the gables, what the parked cars hide, and the cellar of the corner house.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { random, tube } from '../../../../../kit/shapes.ts'
import type { Opening } from '../../../../../kit/classical.ts'
import { bond, chimney, clinker, gap, grid, gridAt, line, number, recess, rect, roofWindow, skin, WHITE } from './fronts.ts'
import { blank, boards, casements, cellar, CEMENT, drain, front, lid, lintel, PIPE, slab, tiles, upright, without } from './gasse.ts'
import { PLANS } from './plans.ts'

export const A64: V2 = [195.3, 75.4],
  A65: V2 = [203.09, 81.87],
  A66: V2 = [211.7, 88.2],
  E66: V2 = [223.75, 95.66]
const CREAM: Paint = { mat: 'paint', tint: '#dcd7cc' },
  SHUTTER = '#dddcd6'

/** The staircase window of the corner house: concrete ribs that never line up, with grey, white and green glass between them. */
function ribs(w: number, h: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    { f } = line([0, 0], [1, 0], 0),
    CONCRETE: Paint = { mat: 'concrete', tint: '#c3beb2' },
    r = random('ribs'),
    n = 6,
    c = w / n
  m.solid = false
  f.panel(m, 0, 0, w, h, fine ? -0.16 : -0.02, { mat: 'paint', tint: '#3a413f' })
  if (!fine) {
    for (let i = 0; i <= n; i++) f.panel(m, i * c - 0.02, 0, i * c + 0.02, h, 0, CONCRETE)
    return p
  }
  for (const [u0, v0, u1, v1] of [
    [0, 0, 0.06, h],
    [w - 0.06, 0, w, h],
    [0, 0, w, 0.06],
    [0, h - 0.06, w, h],
  ])
    f.block(m, u0, v0, u1, v1, -0.16, 0.012, CONCRETE)
  const T = 0.42 // every pane is a brick on end; its neighbour stands a third higher
  for (let i = 0; i < n; i++) {
    const [a, b] = [i * c, (i + 1) * c]
    if (i) f.block(m, a - 0.018, 0.06, a + 0.018, h - 0.06, -0.16, -0.012, CONCRETE)
    for (let k = 0, v = -T * ((i * 0.37) % 1); v < h; k++, v += T) {
      const [v0, v1] = [Math.max(0.06, v), Math.min(h - 0.06, v + T)]
      if (v1 - v0 < 0.05) continue
      if (v0 > 0.08) f.block(m, a, v0 - 0.018, b, v0 + 0.018, -0.16, -0.004, CONCRETE)
      const tint = r.chance(0.18) ? '#5f8a6a' : r.chance(0.3) ? '#b9c1bf' : r.chance(0.5) ? '#5a6462' : '#39413f'
      f.panel(m, a, v0, b, v1, -0.13 - r.range(0, 0.02), { mat: 'lacquer', tint })
    }
  }
  return p
}

// ---- the corner house: two storeys under wide pale boards, the staircase behind a lattice of concrete
function no66(fine: boolean) {
  const BRICK = clinker('#6e4a40'),
    UP = upright('#6f463a'),
    TILE = tiles('#a4684f'),
    TOP = 63.6,
    OVER = 0.85,
    axes = [4.5, 7.7, 10.95],
    win = casements(1.86, 1.2, BRICK, fine, { bars: [1, 1], deep: 0.15, e: 0.06, seed: 661 }),
    stair = ribs(1.5, 2.72, fine),
    glass: Opening = { u: 1.1, v: 59.6, part: stair, ring: (f, u, v) => rect(u, v, u + 1.5, v + 2.72).map(q => f.at(q[0], q[1])) },
    N = line(E66, [218.56, 104.26], 0),
    r = front(
      {
        plan: without(PLANS.t66, [E66, [218.56, 104.26]]),
        a: A66,
        b: E66,
        top: TOP,
        over: OVER,
        bare: true,
        brick: BRICK,
        tile: TILE,
        list: [...axes.flatMap(u => [win(u, 61.08), win(u, 58.72)]), glass, gap(1.35, 56.9, 2.5, 59.02)],
      },
      fine,
    ),
    { out, m, f, L, tan } = r
  boards(out, [A66, E66], TOP, OVER, tan, { mat: 'paint', tint: '#b7b0a2' }, { mat: 'paint', tint: '#d9d6cd' }, fine)
  // the door under a thin slab
  const g = recess(out, f, 1.35, 57.05, 2.5, 59.02, 0.3, BRICK, CEMENT)
  out.on(
    g,
    grid(
      {
        w: 1.15,
        h: 1.97,
        cols: [
          [0.86, [[0, 'leaf']]],
          [0, [[0, 'glass']]],
        ],
        frame: WHITE,
        side: BRICK,
        deep: 0,
        room: 'hall',
        seed: 662,
      },
      fine,
    ),
    0,
    0,
    0.02,
  )
  f.block(m, 0.62, 59.2, 2.95, 59.33, 0, 0.82, { mat: 'concrete', tint: '#7c776e' })
  slab(out, f, 1.15, 56.8, 2.7, 57.05, 0.5)
  // the gable at the bend
  blank(
    out,
    N.f,
    [
      [0, 56.2],
      [N.L, 56.2],
      [N.L, 65.87],
      [6.43, 70.58],
      [0, TOP],
    ],
    BRICK,
    [win(3.4, 61.08), casements(0.9, 1.05, BRICK, fine, { bars: [1, 1], sashes: [1], seed: 663 })(6.3, 65.6)],
    fine,
  )
  const pane = casements(1.5, 0.86, CREAM, fine, { bars: [1, 1], deep: 0.05, sill: null, seed: 664 })
  lid(
    out,
    f,
    {
      u0: 2.6,
      u1: 12.0,
      back: 0.45,
      v1: 65.45,
      meet: 3.7,
      eave: TOP,
      tan,
      tile: TILE,
      skin: CREAM,
      list: v => [3.8, 6.15, 8.5, 10.85].map(u => pane(u, v + 0.2)),
    },
    fine,
  )
  chimney(out, 208.45, 92.25, 69.2, 71.7, 1.25, 0.6, -0.62, clinker('#8a5b4c'), fine ? 2 : 0)
  if (!fine) return out
  for (const u of axes) lintel(m, f, u - 0.95, u + 0.95, 59.92, UP)
  for (const [u0, u1] of [
    [4.1, 4.95],
    [7.3, 8.15],
    [10.6, 11.45],
  ])
    cellar(m, f, u0, 57.05, u1, 57.62, fine)
  f.block(m, 2.68, 58.86, 2.82, 59.04, 0, 0.1, WHITE)
  drain(out, N.f, 0.16, { top: TOP, tan, over: 0.3 }, PIPE)
  return out
}

// ---- 65: the band of stained concrete, a glazed door behind white bars and the gateway
function no65(fine: boolean) {
  const BRICK = clinker('#86594a'),
    UP = upright('#845545'),
    TILE = tiles('#a9704f'),
    TOP = 63.65,
    OVER = 0.6,
    up = casements(1.38, 1.27, BRICK, fine, { sashes: [1], bars: [1, 1], deep: 0.17, e: 0.055, seed: 651 }),
    low = casements(1.35, 1.24, BRICK, fine, { sashes: [1], bars: [1, 1], deep: 0.17, e: 0.055, room: 'office', seed: 652 }),
    HAZE: Paint = { mat: 'lacquer', tint: '#a7b5a2' },
    door = gridAt(
      {
        w: 1.94,
        h: 2.76,
        cols: [
          [
            0.96,
            [
              [2.02, 'glass'],
              [0, 'glass'],
            ],
          ],
          [
            0,
            [
              [2.02, 'glass'],
              [0, 'glass'],
            ],
          ],
        ],
        frame: WHITE,
        e: 0.075,
        deep: 0.22,
        side: BRICK,
        room: 'hall',
        seed: 653,
      },
      fine,
    ),
    r = front(
      {
        plan: PLANS.t65,
        a: A65,
        b: A66,
        top: TOP,
        over: OVER,
        bare: true,
        brick: BRICK,
        tile: TILE,
        list: [
          ...[1.5, 3.86, 6.2, 8.55].map(u => up(u, 61.2)),
          low(1.78, 58.74),
          low(4.18, 58.74),
          door(5.36, 57.2),
          gap(7.76, 56.7, 10.46, 59.96),
          gap(4.18, 57.52, 5.02, 57.95),
        ],
      },
      fine,
    ),
    { out, m, f, L, tan } = r
  boards(out, [A65, A66], TOP, OVER, tan, { mat: 'paint', tint: '#6b574a' }, { mat: 'paint', tint: '#75624f' }, fine)
  // concrete between the floors, streaked by sixty years of rain
  f.block(m, 0, 60, L, 60.42, 0, 0.018, { mat: 'concrete', tint: '#b3a78e' })
  // the way into the yard: three panes over the opening
  const g = recess(out, f, 7.76, 57.02, 10.46, 59.96, 4.2, { mat: 'plaster', tint: '#8d8478' }, CEMENT, { mat: 'plaster', tint: '#7f776b' })
  g.panel(m, 0, 0, 2.7, 2.7, 0.01, { mat: 'plain', tint: '#1b1a18' })
  f.block(m, 7.76, 59.03, 10.46, 59.2, -0.26, -0.1, WHITE)
  f.block(m, 7.76, 57.02, 7.84, 59.03, -0.26, -0.12, WHITE)
  f.block(m, 10.38, 57.02, 10.46, 59.03, -0.26, -0.12, WHITE)
  out.on(
    f,
    grid(
      {
        w: 2.7,
        h: 0.76,
        cols: [1, 2, 3].map(() => [0, [[0, 'glass']]] as const),
        frame: WHITE,
        e: 0.055,
        deep: 0,
        side: WHITE,
        room: 'dark',
        seed: 654,
      },
      fine,
    ),
    7.76,
    59.2,
    -0.12,
  )
  const pane = casements(0.82, 0.74, WHITE, fine, { sashes: [1], bars: [1, 1], deep: 0.05, sill: null, seed: 655 })
  lid(
    out,
    f,
    {
      u0: 1,
      u1: 8.45,
      back: 0.35,
      v1: 65.25,
      meet: 2.9,
      eave: TOP,
      tan,
      tile: TILE,
      skin: WHITE,
      list: v => [1.95, 4, 6.05, 7.85].map(u => pane(u, v + 0.22)),
    },
    fine,
  )
  roofWindow(out, f, 7.05, 4.2, TOP, tan, 0.95, 1.1)
  chimney(out, 199.45, 86.25, 69.8, 71.7, 0.6, 2.1, -0.67 + Math.PI / 2 - Math.PI / 2, { mat: 'plaster', tint: '#bfb9ad' }, fine ? 1 : 0)
  if (!fine) return out
  for (const u of [1.5, 3.86, 6.2, 8.55]) lintel(m, f, u - 0.7, u + 0.7, 62.47, UP, 0.22)
  // milky film on the lower panes, glass with a grain in the door, white bars before one of its leaves
  for (const u of [1.78, 4.18]) f.panel(m, u - 0.56, 58.83, u + 0.56, 59.38, -0.215, HAZE)
  f.panel(m, 5.5, 59.31, 7.16, 59.86, -0.262, HAZE)
  f.panel(m, 5.5, 57.36, 6.26, 59.13, -0.262, HAZE)
  for (let i = 0; i < 7; i++) f.block(m, 6.42 + i * 0.112, 57.34, 6.47 + i * 0.112, 59.14, -0.2, -0.16, WHITE)
  for (const v of [57.98, 58.05]) f.block(m, 6.38, v, 7.2, v + 0.04, -0.17, -0.14, WHITE)
  // the cellar window, closed with a whitish board
  {
    const c = recess(out, f, 4.18, 57.52, 5.02, 57.95, 0.14, BRICK, CEMENT)
    c.panel(m, 0, 0, 0.84, 0.43, 0.01, { mat: 'paint', tint: '#b9b3a8' })
    c.panel(m, 0.06, 0.05, 0.78, 0.38, 0.014, { mat: 'paint', tint: '#a39d93' })
  }
  number(out, f, 7.53, 58.95, '65', 0.02)
  slab(out, f, 5.2, 56.9, 7.45, 57.2, 0.22)
  // the boxes that stand out between the panes of the dormer
  for (const [u0, u1] of [
    [2.45, 3.45],
    [4.5, 5.5],
    [6.55, 7.35],
  ])
    for (let v = TOP + tan * 0.35 + 0.1; v < 65.1; v += 0.16) f.block(m, u0, v, u1, v + 0.145, -0.35, -0.26, WHITE)
  drain(out, f, 0.1, { top: TOP, tan, over: OVER }, { mat: 'paint', tint: '#6f6660' })
  out.stain('ledge', f, 0, 59.4, L, 60, 0.7, 0.03)
  return out
}

// ---- 64: windows in pairs, between them the staircase in a shallow bay of yellow brick, its door in a frame of broken stone
function no64(fine: boolean) {
  const BRICK = clinker('#7b5549'),
    UP = upright('#7a4f42'),
    PALE = clinker('#b5987a'),
    TILE = tiles('#9f6a54'),
    TOP = 63.6,
    OVER = 0.52,
    back: V2 = [187.44, 84.48],
    S = line(back, A64, 0),
    wide = casements(1.74, 1.27, BRICK, fine, { bars: [1, 1], sashes: [0.62, 0.38], deep: 0.14, e: 0.06, shutter: SHUTTER, seed: 641 }),
    slim = casements(1.27, 1.27, BRICK, fine, { bars: [1, 1], sashes: [1], deep: 0.14, e: 0.06, shutter: SHUTTER, seed: 642 }),
    right = casements(1.72, 1.24, BRICK, fine, { bars: [1, 1], sashes: [0.4, 0.6], deep: 0.14, e: 0.06, seed: 643 }),
    r = front(
      {
        plan: without(PLANS.t64, [back, A64]),
        a: A64,
        b: A65,
        top: TOP,
        over: OVER,
        bare: true,
        brick: BRICK,
        tile: TILE,
        list: [
          wide(1.99, 61.3, 0.12),
          slim(3.94, 61.3, 0.09),
          wide(1.96, 58.86, 0.16),
          slim(3.92, 58.86, 0.13),
          right(8.23, 61.32),
          right(8.2, 58.86),
          gap(5.32, 59.42, 6.68, 63),
          gap(5.2, 56.9, 6.74, 59.3),
        ],
      },
      fine,
    ),
    { out, m, f, L, tan } = r
  boards(out, [A64, A65], TOP, OVER, tan, { mat: 'paint', tint: '#a59c8f' }, { mat: 'paint', tint: '#b3aa9c' }, fine)
  // the bay: a sheet of yellow brick, a hand deep, with a tall window and a small one under the boards
  const b = line(A64, A65, 0).f,
    tall = casements(1.2, 1.2, PALE, fine, { bars: [1, 1], deep: 0.1, e: 0.06, room: 'hall', seed: 644 }),
    small = casements(1.2, 0.5, PALE, fine, { bars: [1, 1], deep: 0.1, e: 0.05, room: 'hall', seed: 645 })
  for (const u of [5.32, 6.68]) {
    const s = u < 6 ? 1 : -1,
      q: V3[] = [f.at(u, 59.42, 0), f.at(u, 59.42, -0.13), f.at(u, 63, -0.13), f.at(u, 63, 0)]
    m.face(s > 0 ? q : q.reverse(), BRICK)
  }
  skin(out, b, rect(5.32, 59.42, 6.68, 63), PALE, [tall(6.02, 60.2), small(6.02, 62.16)], fine, -0.13, 0)
  // the door
  const g = recess(out, f, 5.2, 57.24, 6.74, 59.3, 0.62, { mat: 'stone', tint: '#8f8069' }, CEMENT, { mat: 'plaster', tint: '#b5ada0' }),
    DARK: Paint = { mat: 'paint', tint: '#38281f' }
  out.on(
    g,
    grid(
      {
        w: 1.54,
        h: 2.06,
        cols: [
          [
            0.4,
            [
              [0.95, 'solid'],
              [0, 'glass'],
            ],
          ],
          [0, [[0, 'wood']]],
        ],
        frame: DARK,
        fill: DARK,
        door: { mat: 'paint', tint: '#452f24' },
        leaf: 'boards',
        deep: 0,
        side: DARK,
        room: 'hall',
        seed: 646,
      },
      fine,
    ),
    0,
    0,
    0.02,
  )
  const STONE: Paint = { mat: 'stone', tint: '#b9ab8f' }
  f.block(m, 4.93, 56.9, 5.2, 59.3, 0, 0.05, STONE)
  f.block(m, 6.74, 56.9, 6.98, 59.3, 0, 0.05, STONE)
  f.block(m, 4.62, 59.3, 7.2, 59.43, 0, 0.78, { mat: 'concrete', tint: '#8c857a' })
  slab(out, f, 5, 56.9, 6.95, 57.24, 0.34)
  blank(
    out,
    S.f,
    [
      [0, 56.4],
      [S.L, 56.4],
      [S.L, TOP],
      [S.L - 6, 71],
      [0, 63.89],
    ],
    BRICK,
    [casements(0.95, 1.1, BRICK, fine, { bars: [1, 1], sashes: [1], seed: 647 })(S.L - 6.1, 66.3)],
    fine,
  )
  const pane = (w: number, seed: number) => casements(w, 0.92, CREAM, fine, { bars: [1, 1], sashes: [1], deep: 0.05, sill: null, seed })
  lid(
    out,
    f,
    {
      u0: 0.3,
      u1: 8.45,
      back: 0.6,
      v1: 65.4,
      meet: 3,
      eave: TOP,
      tan,
      tile: TILE,
      skin: CREAM,
      list: v => [pane(1.05, 648)(1.25, v + 0.06), ...[3.45, 5.6].map(u => pane(0.96, 649)(u, v + 0.06)), pane(1.15, 650)(7.62, v + 0.06)],
    },
    fine,
  )
  for (const u of [1.9, 2.55]) roofWindow(out, f, u, 3.7, TOP, tan, 0.5, 0.7)
  if (!fine) return out
  for (const [u, w, v] of [
    [1.99, 1.74, 62.57],
    [3.94, 1.27, 62.57],
    [1.96, 1.74, 60.13],
    [3.92, 1.27, 60.13],
    [8.23, 1.72, 62.56],
    [8.2, 1.72, 60.1],
  ])
    lintel(m, f, u - w / 2, u + w / 2, v, UP, 0.21)
  // joints between the boards of the dormer
  for (let u = 2; u < 7; u += 0.14)
    if (Math.abs(u - 3.45) > 0.52 && Math.abs(u - 5.6) > 0.52)
      f.panel(m, u, 64.34, u + 0.012, 65.3, -0.594, { mat: 'paint', tint: '#a8a294' })
  cellar(m, f, 3.15, 57.55, 4.12, 58, fine)
  number(out, f, 7.22, 58.95, '64', 0.02)
  // the cage of the roof terrace on the lid of the dormer, and the rail that runs back from it
  const STEEL: Paint = { mat: 'metal', tint: '#9a9fa1' },
    rail = (pts: V3[]) => {
      for (const h of [0.35, 0.7, 1.05])
        tube(
          m,
          pts.map((p): V3 => [p[0], p[1], p[2] + h]),
          0.016,
          5,
          STEEL,
        )
      for (const p of pts) tube(m, [p, [p[0], p[1], p[2] + 1.05]], 0.018, 5, STEEL)
    },
    deck = (u: number, d: number) => f.at(u, 65.62 + (d - 0.4) * 0.7, -d)
  rail([deck(5.1, 1.5), deck(5.1, 0.55), deck(5.85, 0.55), deck(6.6, 0.55), deck(6.95, 1.1), deck(7.3, 1.7), deck(7.65, 2.4)])
  // rain from the gutter: slanting over the wall, then down beside the first window
  tube(
    m,
    [f.at(0.12, 62.98, 0.56), f.at(0.16, 62.86, 0.4), f.at(0.62, 62.52, 0.1), f.at(0.66, 62.3, 0.1), f.at(0.66, 57.2, 0.1)],
    0.045,
    8,
    {
      mat: 'paint',
      tint: '#6d615a',
    },
  )
  drain(out, f, L - 0.12, { top: TOP, tan, over: OVER }, { mat: 'paint', tint: '#8a8784' })
  return out
}

export default landmark({
  title: 'Krummer Timpen 64 and 65 and the corner house at the bend',
  sources: [
    'Geobasis NRW, building models, surface model and aerial picture (dl-de/zero-2-0)',
    'https://www.mapillary.com/app/?pKey=2214318792308326&focus=photo', // the walk of 27 February 2026
  ],
  at: [209, 86],
  bearing: 180, // the program works in the block's own axes
  z: 57,
  build({ fine }) {
    const out = new Part()
    for (const h of [no66, no65, no64]) out.put(h(fine), [-209, -86, -57])
    return bond(out)
  },
})
