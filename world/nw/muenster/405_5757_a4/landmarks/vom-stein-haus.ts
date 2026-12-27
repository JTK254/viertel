// The Vom-Stein-Haus of the university, about 1960: a frame of grey concrete with panels of brick, a band of large windows, and below it a
// base that stands back behind slanted fins. At its southern end the wall steps back for a white staircase.
//
// The survey does not know this house. MEASURED: the front from two street photos (KartaView, December 2021) whose cameras were solved
// together with the grid of windows, starting from the camera at the house next door; about 0.1 m along the wall and up to its lower beam,
// 0.2 m at the eaves. Outline, eaves and ridges of all wings from the aerial picture and the surface model.
// ASSUMED: the northern gable, the windows on the yard, the steps of the wall behind the white stairs.
import type { Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, prism, sweep, tube, type Face } from '../../../../../kit/shapes.ts'
import { bond, bump, clinker, coping, foot, grid, line, rect, skin, windows, ZINC } from './fronts.ts'
import { sheet } from './gabled.ts'

const Z = 57.32,
  SOFFIT = 13.95,
  EAVE = 14.5, // top of the roof above the wall
  RIDGE = 17.68,
  DEEP = 7.25, // from the front back to the ridge
  FAR = 14.75, // and to the wall on the yard
  REACH = 0.95,
  BACK = -0.45, // the base stands back so far
  IN = -1, // and the white stairs so far
  BRICK: Paint = clinker('#7a523f'),
  LOW: Paint = clinker('#865a4a'),
  UPRIGHT: Paint = clinker('#754839', true),
  /** Looks south past its neighbour: what the sky gives there is little, in the game even less. */
  RETURN: Paint = { ...clinker('#7a523f'), k: 1.4 },
  GABLE: Paint = clinker('#74483e'),
  CONCRETE: Paint = { mat: 'concrete', tint: '#a8aaa6' },
  FIN: Paint = { mat: 'concrete', tint: '#9c9a90' },
  FOOT: Paint = { mat: 'concrete', tint: '#8f8f89' },
  LIME: Paint = { mat: 'plaster', tint: '#f1efea' },
  FRAME: Paint = { mat: 'paint', tint: '#e6e9ea' },
  CREAM: Paint = { mat: 'paint', tint: '#d9ccb0' },
  BOARDS: Paint = { mat: 'paint', tint: '#57524f' },
  BLACK: Paint = { mat: 'plain', tint: '#1d1b19' },
  ROOF: Paint = { mat: 'roof-tile', tint: '#55565b' },
  GUTTER: Paint = { mat: 'paint', tint: '#50555a' }

/** A place in the plan: u metres south of the first field of the grid along the front, d in front of its window frames. */
const at = (u: number, d = 0): V2 => [51.98 + 0.03106 * u - 0.99952 * d, 212.58 - 0.99952 * u - 0.03106 * d],
  /** Piers from north to south. Between the fourth and the fifth field two parts of the house meet. */
  PIERS: V2[] = [
    [0.54, 0.82],
    [3.74, 4.02],
    [6.94, 7.22],
    [10.17, 10.45],
    [13.5, 14.12],
    [17.29, 17.57],
    [20.77, 21.05],
    [24.22, 24.5],
    [27.67, 27.95],
    [31.12, 31.4],
    [34.57, 34.85],
    [37.92, 38.2],
  ],
  NORTH = -0.95,
  STEP = 38.47,
  STAIRS = 43.53,
  SOUTH = 44.08

/** One field of the band of windows: a light across the top, three in the middle, one below. */
function ribbon(w: number, seed: number, fine: boolean) {
  const out = new Part(),
    pane = (h: number, cols: number[], v: number, k: number) =>
      out.put(
        grid(
          {
            w,
            h,
            cols: cols.map(c => [c, [[0, 'glass']]] as const),
            frame: FRAME,
            e: 0.085,
            deep: 0,
            side: FRAME,
            room: seed % 4 === 1 ? 'office' : 'dark',
            seed: seed * 3 + k,
          },
          fine,
        ),
        [0, 0, v],
      )
  pane(0.8, [0], 0, 0)
  pane(1.42, [w * 0.245, 0, w * 0.245], 0.8, 1)
  pane(0.76, [0], 2.22, 2)
  return out
}

function street(fine: boolean) {
  const out = new Part(),
    m = out.m,
    f = line(at(0), at(1), Z).f,
    fields = PIERS.slice(1).map((p, i): V2 => [PIERS[i][1], p[0]]),
    first = PIERS[0][0],
    last = PIERS.at(-1)![1]

  // ---- brick at both ends, the fields between the piers
  skin(out, f, rect(NORTH, -0.3, first, SOFFIT), BRICK, [], fine, 0.02, 0)
  skin(out, f, rect(last, -0.3, STEP, SOFFIT), BRICK, [], fine, 0.02, 0)
  const small = windows(
    {
      w: 0.74,
      h: 0.98,
      sashes: [1],
      deep: 0.1,
      side: BRICK,
      sill: FRAME,
      ledge: [0.03, 0.03, 0.04],
      frame: '#e6e9ea',
      e: 0.06,
      room: 'office',
    },
    fine,
  )
  fields.forEach(([a, b], i) => {
    const w = b - a,
      c = (a + b) / 2,
      holes: Opening[] = i < 4 ? [small(c, 9.42), small(c, 12.17)] : []
    skin(out, f, rect(a, 7.9, b, 13.62), BRICK, holes, fine, -0.04, 0.3)
    skin(out, f, rect(a, 4.08, b, 4.56), BRICK, [], fine, -0.04, 0)
    out.on(f, ribbon(w, i, fine), a, 4.6, -0.03)
    f.block(m, a, 4.52, b, 4.6, -0.1, 0.035, FRAME)
    f.panel(m, a, 7.56, b, 7.7, -0.06, BLACK)
    // the base behind the fins: brick, and a low window under the ceiling
    skin(out, f, rect(a, 1.1, b, 2.8), LOW, [], fine, BACK, 0)
    out.on(
      f,
      grid(
        {
          w,
          h: 0.84,
          cols: [[0, [[0, 'glass']]]],
          frame: FRAME,
          e: 0.1,
          deep: 0,
          side: FRAME,
          room: i % 3 === 1 ? 'home' : 'dark',
          seed: i + 40,
        },
        fine,
      ),
      a,
      2.82,
      BACK + 0.02,
    )
    f.block(m, a, 2.77, b, 2.83, BACK, BACK + 0.07, FRAME)
    f.panel(m, a, 3.62, b, 3.85, BACK, BLACK)
  })

  // ---- the frame: piers above, fins below, and three beams that run through
  for (const [a, b] of PIERS) {
    f.block(m, a, 4, b, 13.7, -0.08, 0.1, CONCRETE)
    const [l, h, low, top, deep] = [1.15, 3.8, -0.12, 0.1, BACK - 0.05]
    m.paint(FIN)
    m.face([f.at(a, l, low), f.at(b, l, low), f.at(b, h, top), f.at(a, h, top)], CONCRETE)
    m.face([f.at(b, l, low), f.at(b, l, deep), f.at(b, h, deep), f.at(b, h, top)], { mat: 'concrete', tint: '#c9bc9e', k: 1.1 }) // its south side
    m.face([f.at(a, l, deep), f.at(a, l, low), f.at(a, h, top), f.at(a, h, deep)], FIN)
  }
  f.block(m, first, 3.78, last, 4.1, BACK - 0.05, 0.11, CONCRETE)
  f.block(m, first, 7.64, last, 7.92, -0.08, 0.11, CONCRETE)
  f.block(m, first, 13.6, last, SOFFIT, -0.08, 0.12, CONCRETE)
  // a ledge, a dark joint and the foot
  f.block(m, first, 1.02, last, 1.2, BACK - 0.05, 0.05, CONCRETE)
  f.block(m, first, 0.99, last, 1.02, BACK, -0.05, BLACK)
  f.block(m, first, -0.4, last, 0.99, BACK, -0.01, FOOT)
  if (fine)
    for (const [a, b] of [
      [2.7, 3.6],
      [9.1, 10.1],
      [12.3, 13.3],
    ])
      f.panel(m, a, 0.74, b, 0.97, 0, { mat: 'paint', tint: '#2c2a28' })

  // ---- the white stairs in their niche
  const side = line(at(STEP), at(STEP, IN), Z),
    white = line(at(STEP, IN), at(STAIRS, IN), Z),
    end = line(at(STAIRS), at(SOUTH), Z),
    turn = line(at(STAIRS, IN), at(STAIRS), Z),
    hole = windows(
      {
        w: 0.62,
        h: 0.72,
        sashes: [1],
        deep: 0.12,
        side: LIME,
        sill: { mat: 'paint', tint: '#77726c' },
        ledge: [0.03, 0.03, 0.03],
        frame: '#e6e6e1',
        e: 0.06,
        room: 'hall',
      },
      fine,
    )
  skin(out, side.f, rect(0, -0.3, side.L, SOFFIT), RETURN, [], fine, 0, 0)
  skin(
    out,
    white.f,
    rect(0, -0.3, white.L, SOFFIT + 0.05),
    LIME,
    [3.5, 5.63, 7.77, 9.92, 12.07].flatMap(v => [0.9, 1.99, 3.12].map(u => hole(u, v))),
    fine,
    0,
    0.25,
  )
  skin(out, end.f, rect(0, -0.3, end.L, EAVE), BRICK, [], fine, 0, 0)
  skin(out, turn.f, rect(0, -0.3, turn.L, SOFFIT + 0.05), BRICK, [], fine, 0, 0)

  // ---- gables and the yard
  const south = line(at(SOUTH), at(SOUTH, -FAR), Z),
    north = line(at(NORTH, -FAR), at(NORTH), Z),
    yard = line(at(SOUTH, -FAR), at(NORTH, -FAR), Z),
    pent = (l: number): V2[] => [
      [0, l],
      [FAR, l],
      [FAR, EAVE],
    ],
    office = windows(
      { w: 2.6, h: 1.9, sashes: [0.5, 0.5], deep: 0.12, side: BRICK, sill: CONCRETE, frame: '#e2e4e2', e: 0.07, room: 'office' },
      fine,
    )
  skin(out, south.f, [...pent(6), [DEEP, RIDGE - 0.05], [0, EAVE]], GABLE, [], fine, 0, 0)
  skin(
    out,
    north.f,
    [...pent(-0.6), [FAR - DEEP, RIDGE - 0.05], [0, EAVE]],
    GABLE,
    [4.9, 8.4, 11.3].flatMap(v => [3.2, 7.4, 11.6].map(u => office(u, v))),
    fine,
    0,
    0,
  )
  skin(
    out,
    yard.f,
    rect(0, -0.6, yard.L, EAVE),
    GABLE,
    [5, 8.5, 11.4].flatMap(v => Array.from({ length: 11 }, (_, i) => office(3.4 + i * 3.8, v))),
    fine,
    0,
    0,
  )
  // the way in from the garden: a glazed door under a slab
  north.f.block(m, 5.6, -0.4, 9.2, 1.35, -0.05, 0.6, FOOT)
  out.on(
    north.f,
    grid(
      {
        w: 2.6,
        h: 2.7,
        cols: [
          [0, [[0, 'leaf']]],
          [0, [[0, 'leaf']]],
        ],
        frame: FRAME,
        deep: 0,
        side: FRAME,
        room: 'hall',
      },
      fine,
    ),
    6.1,
    1.35,
    0.04,
  )
  north.f.block(m, 5.7, 4.2, 9.1, 4.4, -0.05, 1.3, CONCRETE)
  // walls are thin sheets: a dark core keeps the morning sun from shining through the house
  prism(
    m,
    [at(NORTH + 0.4, -1.4), at(SOUTH - 0.4, -1.4), at(SOUTH - 0.4, -FAR + 0.4), at(NORTH + 0.4, -FAR + 0.4)],
    Z,
    Z + EAVE - 0.5,
    BLACK,
    BLACK,
  )

  // ---- roof
  const fall = (RIDGE - EAVE) / DEEP,
    rise = (RIDGE - EAVE) / (FAR - DEEP),
    [u0, u1, east] = [NORTH - 0.08, SOUTH + 0.14, 0.6],
    top = (u: number, v: number, d: number): V3 => f.at(u, v, d),
    low = EAVE - fall * REACH
  sheet(out, [top(u0, low, REACH), top(u1, low, REACH), top(u1, RIDGE, -DEEP), top(u0, RIDGE, -DEEP)], 0.1, ROOF, BOARDS)
  sheet(
    out,
    [top(u1, EAVE - rise * east, -FAR - east), top(u0, EAVE - rise * east, -FAR - east), top(u0, RIDGE, -DEEP), top(u1, RIDGE, -DEEP)],
    0.1,
    ROOF,
    BOARDS,
  )
  // dark boards under it, out to the gutter and back over the niche
  const lid = (a: number, b: number, d0: number, d1: number, v: number) =>
    m.face([f.at(a, v, d0), f.at(b, v, d0), f.at(b, v, d1), f.at(a, v, d1)], BOARDS)
  lid(u0, u1, 0, REACH - 0.02, SOFFIT)
  lid(STEP, STAIRS, IN, 0, SOFFIT)
  lid(u0, u1, -FAR - east, -FAR, SOFFIT)
  sweep(
    m,
    [at(u0), at(u1)],
    [
      [REACH - 0.02, 0],
      [REACH - 0.02, low - SOFFIT + 0.02],
    ],
    Z + SOFFIT,
    BOARDS,
    false,
    false,
  )
  sweep(
    m,
    [at(u1, -FAR), at(u0, -FAR)],
    [
      [east, 0],
      [east, 0.3],
    ],
    Z + SOFFIT,
    BOARDS,
    false,
    false,
  )
  // the edge of the gable: a pale board on a row of upright bricks
  coping(
    out,
    south.f,
    [
      [-REACH + 0.03, low - 0.29],
      [DEEP, RIDGE - 0.29],
      [FAR + east, EAVE - rise * east - 0.29],
    ],
    -0.06,
    0.1,
    0.24,
    CREAM,
  )
  if (!fine) {
    f.panel(m, u0, low - 0.05, u1, low + 0.09, REACH + 0.09, GUTTER)
    bump(out, f, NORTH, -0.3, STEP, SOFFIT)
    bump(out, white.f, 0, -0.3, white.L, SOFFIT)
    return out
  }
  m.paint(UPRIGHT)
  south.f.panel(m, 0, 6, 0.01, 6.01, 0.001)
  m.face(
    [
      [0, EAVE - 0.55],
      [DEEP, RIDGE - 0.55],
      [DEEP, RIDGE - 0.3],
      [0, EAVE - 0.3],
    ].map(q => south.f.at(q[0], q[1], 0.008)),
    UPRIGHT,
  )
  m.face(
    [
      [DEEP, RIDGE - 0.55],
      [FAR, EAVE - 0.55],
      [FAR, EAVE - 0.3],
      [DEEP, RIDGE - 0.3],
    ].map(q => south.f.at(q[0], q[1], 0.008)),
    UPRIGHT,
  )
  tube(m, [top(u0, low, REACH + 0.06), top(u1, low, REACH + 0.06)], 0.085, 8, GUTTER, true)
  tube(m, [top(u1, low - 0.06, -FAR - east - 0.05), top(u0, low - 0.06, -FAR - east - 0.05)], 0.08, 6, GUTTER, true)
  tube(m, [top(u0, RIDGE + 0.02, -DEEP), top(u1, RIDGE + 0.02, -DEEP)], 0.1, 8, { mat: 'roof-tile', tint: '#6d6c6c' }, true)
  // pipes from the gutter back to the wall; their lower halves are new
  for (const u of [13.8, 38.33]) {
    const d = 0.19,
      old: Paint = { mat: 'paint', tint: '#8f918d' },
      fresh: Paint = { mat: 'paint', tint: '#b9bdbe' }
    tube(
      m,
      [f.at(u, low, REACH), f.at(u, low - 0.22, REACH), f.at(u, low - 1.05, d + 0.05), f.at(u, low - 1.3, d), f.at(u, 6.6, d)],
      0.058,
      8,
      old,
    )
    tube(m, [f.at(u, 6.66, d), f.at(u, 0.2, d)], 0.064, 8, fresh, true)
    for (const v of [12.4, 10.2, 8, 5.7, 3.4, 1.4]) f.block(m, u - 0.075, v, u + 0.075, v + 0.04, 0, d + 0.075, v > 6.6 ? old : fresh)
  }
  // stairs to the attic with a flat roof, a skylight, a hatch on the ridge
  const flat = Math.atan2(at(1)[1] - at(0)[1], at(1)[0] - at(0)[0]) + Math.PI / 2
  box(m, [61.45, 211.1, Z + 14.6], 4.75, 2.75, 2.75, flat, { mat: 'paint', tint: '#6b6a68' }, true)
  box(m, [57.7, 211.35, Z + 16.2], 0.95, 1.7, 0.95, flat, { mat: 'paint', tint: '#c9ccca' }, true)
  for (const v of [2.2]) foot(out, f, v ? last : 0, 0.35)
  bump(out, f, NORTH, -0.3, STEP, SOFFIT)
  bump(out, side.f, 0, -0.3, side.L, SOFFIT)
  bump(out, white.f, 0, -0.3, white.L, SOFFIT)
  bump(out, end.f, 0, -0.3, end.L, EAVE)
  bump(out, south.f, 0, -0.3, south.L, EAVE)
  bump(out, north.f, 0, -0.6, north.L, EAVE)
  bump(out, yard.f, 0, -0.6, yard.L, EAVE)
  return out
}

/** The lower wing between the yards, at a right angle to the street. */
function court(fine: boolean) {
  const out = new Part(),
    m = out.m,
    [W, E, S, N] = [66.7, 103.7, 201.1, 211.3],
    [low, high, mid] = [9.85, 11.98, 206.2],
    win = windows(
      { w: 1.95, h: 1.55, sashes: [0.5, 0.5], deep: 0.12, side: GABLE, sill: CONCRETE, frame: '#e2e4e2', e: 0.07, room: 'office' },
      fine,
    ),
    front = (a: V2, b: V2, rows: number[]): Face => {
      const { f, L } = line(a, b, Z)
      skin(
        out,
        f,
        rect(0, -0.6, L, low),
        GABLE,
        rows.flatMap(v => Array.from({ length: 13 }, (_, i) => win(1.9 + i * 2.75, v))),
        fine,
        0,
        0,
      )
      bump(out, f, 0, -0.6, L, low)
      f.block(m, 0, low - 0.25, L, low, 0, 0.1, CONCRETE)
      return f
    }
  front([W, S], [E, S], [5, 7.7])
  front([E, N], [W, N], [2, 4.9, 7.7])
  const roof = (y0: number, y1: number, s: number) => {
    const over = low - ((high - low) / Math.abs(y1 - y0)) * 0.35
    sheet(
      out,
      [
        [W, y0 - s * 0.35, Z + over],
        [E, y0 - s * 0.35, Z + over],
        [E, y1, Z + high],
        [W, y1, Z + high],
      ],
      0.1,
      { mat: 'roof-tile', tint: s > 0 ? '#75706c' : '#55565b' },
      BOARDS,
    )
  }
  roof(S, mid, 1)
  roof(N, mid, -1)
  prism(
    m,
    [
      [W, S + 0.4],
      [E, S + 0.4],
      [E, N - 0.4],
      [W, N - 0.4],
    ],
    Z,
    Z + low - 0.3,
    BLACK,
    BLACK,
  )
  return out
}

/** Paired banks of rooflights on the low hall, two of them left out at the east end. */
function rooflights() {
  const bank = new Part(),
    light = new Part(),
    m = light.m,
    white: Paint = { mat: 'paint', tint: '#eeeade' }
  box(m, [0, 0, -0.14], 3.24, 1.04, 0.38, 0, ZINC)
  for (const side of [-1, 1]) {
    const ring: V3[] = [
      [-1.58, 0, 0.42],
      [-1.58, side * 0.48, 0.24],
      [1.58, side * 0.48, 0.24],
      [1.58, 0, 0.42],
    ]
    m.face(side > 0 ? ring.reverse() : ring, white)
  }
  for (const x of [-1.58, 1.58]) {
    const end: V3[] = [
      [x, -0.48, 0.24],
      [x, 0.48, 0.24],
      [x, 0, 0.42],
    ]
    m.face(x > 0 ? end : end.reverse(), ZINC)
  }
  for (let col = 0; col < 5; col++)
    for (const y of [3.4, 5.5, 7.72, 8.87, 10.69, 12.84]) {
      if (col === 4 && y > 7 && y < 9) continue
      bank.put(light, [3.2 + col * 5.38, y, 0])
    }
  return bank
}

export default landmark({
  title: 'Vom-Stein-Haus · Schlossplatz',
  sources: [
    'Geobasis NRW: aerial picture and normalised surface model (dl-de/zero-2-0)',
    'https://kartaview.org/details/4007709/196',
    'https://kartaview.org/details/4007709/197',
    'https://kartaview.org/details/4007709/198',
  ],
  at: [60, 191],
  bearing: 180, // the program works in the block's own axes
  z: Z,
  build({ fine }) {
    const out = new Part()
    out.put(street(fine), [-60, -191, -Z])
    out.put(court(fine), [-60, -191, -Z])
    if (fine) out.put(rooflights(), [76 - 60, 177 - 191, 8.27])
    return bond(out)
  },
})
