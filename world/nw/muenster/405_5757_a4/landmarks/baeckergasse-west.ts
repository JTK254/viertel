// Bäckergasse, north side, western half: from the corner of Schlossplatz to the house with the timbered upper floor.
//
// MEASURED: see gasse.ts; the corner house also from two frames of a drive along Schlossplatz (KartaView, December 2021), one to each street.
// ASSUMED: the yards behind, the rooms, what stands in the shops. All names on the houses are invented.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, lathe, tube } from '../../../../../kit/shapes.ts'
import type { SurveyBuilding } from '../../../../../kit/types.ts'
import {
  awning,
  bar,
  bond,
  bump,
  chimney,
  clinker,
  dormerGable,
  foot,
  gap,
  grid,
  gridAt,
  house,
  letters,
  line,
  number,
  overhang,
  railing,
  recess,
  rect,
  skin,
  WHITE,
  windows,
} from './fronts.ts'
import {
  BOARDS,
  casements,
  cellar,
  CEMENT,
  cm,
  drain,
  flip,
  framed,
  front,
  GUTTER,
  J,
  lantern,
  lid,
  LIGHT,
  lintel,
  PLAIN,
  portal,
  SAND,
  shell,
  slab,
  SLATE,
  tiles,
  upright,
} from './gasse.ts'
import { ground, PLANS } from './plans.ts'

const at = (f: Face, u: number, v: number, d: number): V3 => f.at(u, v, d),
  xy = (f: Face, u: number, d = 0): V2 => [f.at(u, 0, d)[0], f.at(u, 0, d)[1]],
  GREY: Paint = { mat: 'paint', tint: '#8b9194' },
  BLACK: Paint = { mat: 'paint', tint: '#26272a' }

// ---- 1 and 2: the inn at the corner, one front to the lane and one to Schlossplatz
function inn(fine: boolean) {
  const N: V2 = [50.32, 98.11],
    [A, B] = [J[0], J[2]],
    BRICK = clinker('#845f56'),
    UP = upright('#80574d'),
    TILE = tiles('#a9553b'),
    OVER = 0.45,
    low = 66.9, // the edge of the tiles all round, the ridges 5.1 m above it: 4 m behind the lane, 3.5 m behind Schlossplatz
    RIDGE = 72,
    [TAN, TAN2] = [5.1 / (4 + OVER), 5.1 / (3.5 + OVER)],
    [TOP, TOP2] = [low + TAN * OVER, low + TAN2 * OVER],
    s = line(A, B, 0),
    w = line(N, A, 0),
    corner: V3 = [48.967, 90.104, low], // where the two gutters meet
    P: V3 = [53.264, 92.968, RIDGE],
    Re = at(s.f, s.L, RIDGE, -4),
    Rn = at(w.f, 0, RIDGE, -3.5),
    [b1, b2, b3, b4]: V3[] = [
      [63.57, 92.64, 67.68],
      [59.56, 94.46, 67.68],
      [60.86, 97.83, 67.32],
      [57.19, 97.23, 67.32],
    ],
    plan: SurveyBuilding = {
      ...PLANS.b1,
      foot: [[N, b4, b3, b2, b1, B, A].flatMap(q => [Math.round(q[0] * 100), Math.round(q[1] * 100)])],
      walls: shell(57.66, [[...N, TOP2], b4, b3, b2, b1, [...B, TOP], [...A, TOP]], { 0: [Rn], 4: [Re] }),
      roofs: [
        [cm(corner, at(s.f, s.L, low, OVER), Re, P)],
        [cm(at(w.f, 0, low, OVER), corner, P, Rn)],
        [cm(P, Re, b1, b2)],
        [cm(P, b2, b4)],
        [cm(b2, b3, b4)],
        [cm(P, b4, Rn)],
      ],
    },
    out = house(
      plan,
      { ...PLAIN, wall: BRICK, roof: TILE, floors: 3 },
      [
        [A, B],
        [N, A],
      ],
      fine,
    ),
    m = out.m,
    // upper windows on both fronts, some with their shutters down
    up = framed(1.03, 1.31, fine, { shutter: '#c3beb3', seed: 1 }),
    low1 = framed(1.06, 1.6, fine, { light: 0.46, seed: 2, room: 'shop' }),
    wide = framed(1.41, 1.6, fine, { light: 0.46, seed: 3, room: 'shop', sashes: [1 / 3, 1 / 3, 1 / 3], bars: [2, 3] }),
    door = gridAt(
      {
        w: 1.06,
        h: 2.45,
        cols: [
          [
            0,
            [
              [2.05, 'leaf'],
              [0, 'glass'],
            ],
          ],
        ],
        frame: { mat: 'paint', tint: '#4b3526' },
        e: 0.07,
        deep: 0.3,
        side: SAND,
        room: 'shop',
        seed: 12,
      },
      fine,
    )
  // ---- to the lane
  const S = s.f
  skin(
    out,
    S,
    rect(0, 57.3, s.L, 67),
    BRICK,
    [
      ...[5.13, 7.6, 9.95].flatMap((u, i) => [up(u, 61.97, [0, 0.3, 0][i]), up(u, 64.87)]),
      low1(2.88, 58.67),
      low1(5.1, 58.67),
      wide(7.83, 58.67),
      door(10.17, 57.98),
    ],
    fine,
    0,
    0.35,
  )
  bump(out, S, 0, 57.3, s.L, 67)
  portal(m, S, 10.17, 57.9, 11.23, 60.43)
  slab(out, S, 10.05, 57.7, 11.35, 57.99, 0.3)
  for (const u of [5.13, 7.6, 9.95]) for (const v of [63.42, 66.3]) lintel(m, S, u - 0.63, u + 0.63, v, UP)
  letters(out, S, 1.95, 62.7, 2.5, 0.62, 'Brotzeit', '#dcb45c', 0.05)
  letters(out, S, 1.95, 63.45, 1.7, 0.22, 'Gasthaus zur', '#dcb45c', 0.05)
  // the board with the menu in its wooden frame, the grey flap of the cellar
  S.block(m, 0.6, 58.42, 1.23, 59.56, 0, 0.035, { mat: 'wood', tint: '#97694a' })
  S.panel(m, 0.69, 58.51, 1.14, 59.47, 0.043, { mat: 'plain', tint: '#262b2c' })
  letters(out, S, 0.915, 59.2, 0.4, 0.16, 'Tagessuppe', '#d6d4c8', 0.05)
  S.block(m, 7.2, 57.75, 8.3, 58.38, 0, 0.03, GREY)
  awning(out, S, 0.1, 11.05, 61.0, 0.42, 1.35, { mat: 'plain', tint: '#7a2b2a' }, fine, 0.16)
  drain(out, S, 11.36, { top: TOP, tan: TAN, over: OVER })
  // ---- to Schlossplatz, in the shade the whole morning
  const W = w.f,
    grille: Paint = { mat: 'paint', tint: '#3a3633' }
  skin(
    out,
    W,
    rect(0, 57.3, w.L, 67),
    BRICK,
    [
      ...[1.41, 3.07, 4.8, 6.5].flatMap((u, i) => [up(u, 61.89, [0.85, 0.92, 0.62, 0.35][i]), up(u, 64.77)]),
      low1(1.48, 58.6),
      low1(4.92, 58.6),
      low1(6.63, 58.6),
      gridAt(
        {
          w: 1.14,
          h: 2.36,
          cols: [
            [
              0,
              [
                [2, 'leaf'],
                [0, 'solid'],
              ],
            ],
          ],
          frame: grille,
          fill: { mat: 'paint', tint: '#d5cfbd' },
          e: 0.05,
          deep: 0.22,
          side: SAND,
          room: 'shop',
          seed: 13,
        },
        fine,
      )(2.66, 57.82),
    ],
    fine,
    0,
    0.35,
  )
  bump(out, W, 0, 57.3, w.L, 67)
  portal(m, W, 2.66, 57.6, 3.8, 60.18)
  for (const u of [1.41, 3.07, 4.8, 6.5]) for (const v of [63.34, 66.22]) lintel(m, W, u - 0.63, u + 0.63, v, UP)
  for (const [u0, u1] of [
    [0.83, 2.13],
    [2.54, 3.92],
    [4.27, 5.57],
    [5.98, 7.28],
  ])
    lintel(m, W, u0, u1, 60.33, UP, 0.24)
  overhang(out, [N, A, B], TOP, OVER, TAN, BOARDS, fine, BOARDS, GUTTER)
  letters(out, W, 3.2, 60.86, 1.9, 0.4, 'Brotzeit', '#e9e6db', 0.06)

  // ---- dormers with a gable, slate all round, on the axes of the windows
  const pane = windows(
      { w: 0.66, h: 1, sashes: [0.5, 0.5], bars: [2, 4], frame: LIGHT, e: 0.045, deep: 0.05, side: SLATE, sill: null, room: 'home' },
      fine,
    ),
    gable = (f: Face, c: number, back: number, eave: number, tan: number) =>
      dormerGable(
        out,
        f,
        {
          u0: c - 0.66,
          u1: c + 0.66,
          back,
          v0: eave + tan * back - 0.05,
          v1: 69.14,
          top: 69.86,
          eave,
          tan,
          skin: SLATE,
          tile: TILE,
          list: [pane(c, 68.06)],
        },
        fine,
      )
  for (const c of [2.58, 5.18, 7.62]) gable(S, c, 0.45, TOP, TAN)
  for (const c of [1.35, 2.98, 4.72]) gable(W, c, 0.36, TOP2, TAN2)
  chimney(out, 62.4, 89.9, 70.6, 73.1, 0.75, 1.25, -0.46, { mat: 'plaster', tint: '#b3aea3' }, fine ? 3 : 0)
  chimney(out, 56.1, 92.1, 71, 72.7, 0.5, 0.5, -0.46, clinker('#8d5b4c'), fine ? 1 : 0)
  if (!fine) return out

  for (const u of [0.92, 4.02]) lantern(out, S, u, 59.85)
  for (const u of [0.5, 2.35, 4.08, 5.78, 7.56]) lantern(out, W, u, 59.72)
  // iron scrolls in the glass of the door, boards with the menu left and right of it
  for (let k = 0; k < 6; k++) W.block(m, 2.74, 58.06 + k * 0.33, 3.72, 58.075 + k * 0.33, -0.23, -0.2, grille)
  for (const u of [2.95, 3.23, 3.51]) W.block(m, u - 0.008, 57.9, u + 0.008, 59.85, -0.23, -0.2, grille)
  for (const u of [2.4, 4.08]) {
    W.block(m, u - 0.14, 58.9, u + 0.14, 59.42, 0, 0.1, { mat: 'paint', tint: '#30406a' })
    W.panel(m, u - 0.11, 58.94, u + 0.11, 59.34, 0.104, { mat: 'plain', tint: '#d8d7cf' })
  }
  // the lit box that hangs out over the pavement on two chains
  const [bx, X, Y] = [6.95, 0.16, 0.92]
  W.block(m, bx - 0.05, 60.95, bx + 0.05, 61.78, X, Y, { mat: 'paint', tint: '#e2e0d6' })
  tube(m, [at(W, bx, 61.86, 0), at(W, bx, 61.86, 1)], 0.018, 5, grille)
  for (const d of [0.25, 0.82]) tube(m, [at(W, bx, 61.78, d), at(W, bx, 61.86, d)], 0.008, 4, grille)
  for (const k of [-1, 1])
    out.signs.push({
      text: 'Brotzeit',
      at: at(W, bx + k * 0.065, 61.36, (X + Y) / 2),
      bearing: k > 0 ? 186.4 : 6.4,
      w: 0.6,
      h: 0.3,
      kind: 'letters',
      fg: '#2d2b29',
    })
  foot(out, S, s.L, 0.6)
  foot(out, W, w.L, 0.6)
  return out
}

// ---- 3: a window of two storeys in dark timber stands out of the wall
function no3(fine: boolean) {
  const BRICK = clinker('#885b54'),
    UP = upright('#845249'),
    TILE = tiles('#bd6f4c'),
    TIMBER: Paint = { mat: 'wood', tint: '#4a3029' },
    TOP = 67.45,
    OVER = 0.45,
    up = framed(1.01, 1.45, fine, { seed: 31 }),
    more = framed(1.09, 1.45, fine, { seed: 32 }),
    r = front(
      {
        plan: PLANS.b3,
        a: J[2],
        b: J[3],
        top: TOP,
        over: OVER,
        brick: BRICK,
        tile: TILE,
        edit: { floors: 3 },
        list: [
          up(1.2, 61.75),
          up(1.2, 64.42),
          more(6.33, 61.75),
          more(6.33, 64.42),
          gap(1.4, 57.5, 2.55, 60.25),
          gridAt(
            {
              w: 1.8,
              h: 1.85,
              cols: [[0, [[0, 'glass']]]],
              frame: WHITE,
              e: 0.075,
              deep: 0.12,
              side: BRICK,
              sill: { mat: 'concrete', tint: '#9b958a' },
              room: 'office',
              seed: 33,
            },
            fine,
          )(3.1, 58.35),
          gap(5.55, 57.5, 6.8, 60.2),
        ],
      },
      fine,
    ),
    { out, m, f } = r,
    q = (u: number, v: number, d: number) => f.at(u, v, d),
    z = (u: number) => ground(...xy(f, u)) + 0.03

  // ---- the bay: posts, a rail under and over each row of windows, brick between
  const [L0, L1, D] = [2.85, 5, 0.4],
    g = new Face(q(0, 0, D), f.n, f.t),
    tall = windows(
      { w: 0.57, h: 1.5, sashes: [1], bars: [1, 1], frame: LIGHT, e: 0.06, deep: 0.07, side: TIMBER, sill: null, seed: 34 },
      fine,
    ),
    slim = windows(
      { w: 0.2, h: 1.45, sashes: [1], bars: [1, 1], frame: LIGHT, e: 0.035, deep: 0.04, side: TIMBER, sill: null, seed: 35 },
      fine,
    ),
    end = 66.75
  skin(
    out,
    g,
    rect(L0, 60.9, L1, end),
    BRICK,
    [3.22, 3.925, 4.63].flatMap(u => [tall(u, 61.65), tall(u, 64.33)]),
    fine,
    0,
    0,
  )
  for (const [o, n, t] of [
    [q(L0, 0, 0), flip(f.t), f.n],
    [q(L1, 0, D), f.t, flip(f.n)],
  ] as [V3, V3, V3][]) {
    const e = new Face(o, n, t)
    skin(out, e, rect(0, 60.9, D, end), BRICK, [slim(D / 2, 61.68), slim(D / 2, 64.36)], fine, 0, 0)
    if (fine) for (const v of [61.5, 63.2, 64.18, 65.88]) e.block(m, 0, v, D, v + 0.12, 0, 0.02, TIMBER)
  }
  for (const u of [L0, 3.51, 4.215, L1 - 0.13]) g.block(m, u, 60.9, u + (u === L0 || u > 4.8 ? 0.13 : 0.12), end, 0, 0.025, TIMBER)
  if (fine) for (const v of [60.9, 61.5, 63.17, 64.17, 65.85]) g.block(m, L0, v, L1, v + 0.13, 0, 0.022, TIMBER)
  f.block(m, L0 - 0.06, 60.71, L1 + 0.06, 60.9, 0, D + 0.07, { mat: 'concrete', tint: '#8c867d' })

  // ---- below: a way through to the yard, the office, the entrance
  f.panel(m, 1.15, 60.25, 6.95, 60.5, 0.006, UP)
  const [gz, ez] = [z(2), z(6.1)],
    yard = recess(out, f, 1.4, gz, 2.55, 60.25, 0.75, GREY, { mat: 'paving-red', tint: '#7d4a40' }),
    hall = recess(out, f, 5.55, ez, 6.8, 60.2, 0.85, BRICK, { mat: 'paving-red', tint: '#7d4a40' }, { mat: 'paint', tint: '#b9b7ae' })
  out.on(
    yard,
    grid({ w: 1.15, h: 60.25 - gz, cols: [[0, [[0, 'glass']]]], frame: GREY, e: 0.09, deep: 0, side: GREY, room: 'dark', seed: 36 }, fine),
    0,
    0,
    0.02,
  )
  out.on(
    hall,
    grid(
      {
        w: 1.25,
        h: 60.2 - ez,
        cols: [
          [0.95, [[0, 'wood']]],
          [0, [[0, 'glass']]],
        ],
        frame: WHITE,
        door: { mat: 'paint', tint: '#dcdcd6' },
        leaf: 'flat',
        e: 0.06,
        deep: 0,
        side: WHITE,
        room: 'hall',
        seed: 37,
      },
      fine,
    ),
    0,
    0,
    0.02,
  )
  // what belongs to the street: the grey box of the power company beside the entrance
  f.block(m, 6.95, 57.6, 7.58, 59.28, 0, 0.36, { mat: 'paint', tint: '#6d7477' })
  if (fine) {
    const box = new Face(q(0, 0, 0.36), f.n, f.t)
    bump(out, box, 6.95, 57.6, 7.58, 59.28)
    f.block(m, 6.92, 59.28, 7.61, 59.32, 0, 0.4, { mat: 'paint', tint: '#5d6467' })
    // a door with its lock, a poster and the rests of older ones
    for (const [u0, v0, u1, v1] of [
      [6.98, 57.98, 7.55, 57.99],
      [6.98, 59.23, 7.55, 59.24],
      [6.98, 57.99, 6.99, 59.23],
      [7.54, 57.99, 7.55, 59.23],
    ])
      box.panel(m, u0, v0, u1, v1, 0.004, { mat: 'plain', tint: '#383c3e' })
    box.block(m, 7.45, 58.52, 7.49, 58.64, 0, 0.02, { mat: 'paint', tint: '#2c2f31' })
    box.panel(m, 7.02, 58.55, 7.41, 59.12, 0.006, { mat: 'plain', tint: '#b2442f' })
    for (const [v, w] of [
      [59.0, 0.26],
      [58.92, 0.3],
      [58.84, 0.2],
      [58.76, 0.28],
    ])
      box.panel(m, 7.06, v, 7.06 + w, v + 0.045, 0.012, { mat: 'plain', tint: '#e3ddcf' })
    for (const [u, v, w, h, tint] of [
      [7.04, 58.2, 0.09, 0.13, '#cfcbbf'],
      [7.2, 58.12, 0.13, 0.08, '#a9a598'],
      [7.38, 58.24, 0.07, 0.11, '#5b6b78'],
      [7.46, 58.86, 0.07, 0.09, '#d2cec2'],
    ] as [number, number, number, number, string][])
      box.panel(m, u, v, u + w, v + h, 0.006, { mat: 'plain', tint })
  }

  // ---- dormers with a gable, tiles at their sides
  const pane = windows(
    {
      w: 0.92,
      h: 1.02,
      sashes: [0.5, 0.5],
      bars: [1, 1],
      frame: LIGHT,
      e: 0.055,
      deep: 0.05,
      side: TILE,
      sill: null,
      room: 'home',
      seed: 38,
    },
    fine,
  )
  for (const c of [1.55, 3.8, 5.78])
    dormerGable(
      out,
      f,
      {
        u0: c - 0.68,
        u1: c + 0.68,
        back: 0.4,
        v0: TOP + r.tan * 0.4 - 0.05,
        v1: 69.2,
        top: 69.92,
        eave: TOP,
        tan: r.tan,
        skin: { mat: 'roof-tile', tint: '#9f5a40' },
        tile: TILE,
        list: [pane(c, 68.08)],
      },
      fine,
    )
  if (!fine) return out
  f.block(m, 3.6, 57.78, 4.2, 58.04, 0, 0.012, { mat: 'paint', tint: '#a9a69c' })
  for (let k = 0; k < 5; k++) f.block(m, 3.62, 57.8 + k * 0.048, 4.18, 57.82 + k * 0.048, 0.012, 0.02, { mat: 'paint', tint: '#6d6b64' })
  // blinds half way down in the office, frosted stripes on its glass
  for (let k = 0; k < 6; k++) f.panel(m, 3.2, 59.02 + k * 0.1, 4.8, 59.055 + k * 0.1, -0.165, { mat: 'plain', tint: '#b9c4c3' })
  f.block(m, 5.2, 59.05, 5.44, 59.4, 0, 0.11, WHITE)
  number(out, f, 6.95, 59.75, '2')
  return out
}

// ---- 4: the kiosk
function no4(fine: boolean) {
  const BRICK = clinker('#805a54'),
    UP = upright('#7c5149'),
    TILE = tiles('#bb6c49'),
    TOP = 64.8,
    OVER = 0.3,
    win = casements(1.08, 1.35, BRICK, fine, { seed: 41 }),
    r = front(
      {
        plan: PLANS.b4,
        a: J[3],
        b: J[4],
        top: TOP,
        over: OVER,
        brick: BRICK,
        tile: TILE,
        list: [
          win(1.55, 61.9),
          win(3.2, 61.9),
          win(4.8, 61.9),
          gridAt(
            {
              w: 3.6,
              h: 2.4,
              cols: [
                [
                  1.3,
                  [
                    [0.42, 'solid'],
                    [0, 'show'],
                  ],
                ],
                [
                  0.98,
                  [
                    [2.05, 'leaf'],
                    [0, 'glass'],
                  ],
                ],
                [
                  0,
                  [
                    [0.42, 'solid'],
                    [0, 'show'],
                  ],
                ],
              ],
              frame: WHITE,
              fill: { mat: 'paint', tint: '#cfd0ca' },
              e: 0.075,
              deep: 0.14,
              side: BRICK,
              goods: 'food',
              stage: 0.8,
              wall: '#d9d5c9',
              seed: 42,
            },
            fine,
          )(0.52, 58.06),
          gap(4.68, 57.6, 5.75, 60.55),
        ],
      },
      fine,
    ),
    { out, m, f, tan } = r,
    z = ground(...xy(f, 5.2)) + 0.12
  for (const u of [1.55, 3.2, 4.8]) lintel(m, f, u - 0.54, u + 0.54, 63.25, UP)
  // a dark board over shop and door, the round sign on it
  f.block(m, 0.1, 60.5, 4.42, 60.96, 0, 0.13, BLACK)
  letters(out, f, 2.95, 60.73, 2.3, 0.3, 'Büdchen', '#e5e5df', 0.145)
  lathe(
    m,
    [0, 0, 0],
    [
      [0.001, 0],
      [0.001, 0.001],
    ],
    3,
    BLACK,
  )
  const c = 24,
    disc = (R: number, d: number, p: Paint) =>
      m.face(
        Array.from({ length: c }, (_, i) => f.at(1.1 + Math.cos((i / c) * 6.2832) * R, 61.3 + Math.sin((i / c) * 6.2832) * R, d)),
        p,
      )
  for (let i = 0; i < c; i++) {
    const [p, q] = [i, i + 1].map((k): V2 => [1.1 + Math.cos((k / c) * 6.2832) * 0.47, 61.3 + Math.sin((k / c) * 6.2832) * 0.47])
    m.face([f.at(...p, 0), f.at(...p, 0.15), f.at(...q, 0.15), f.at(...q, 0)], BLACK)
  }
  disc(0.47, 0.15, BLACK)
  disc(0.41, 0.156, { mat: 'paint', tint: '#dcdcd4' })
  disc(0.385, 0.162, BLACK)
  letters(out, f, 1.1, 61.3, 0.62, 0.26, 'Kiosk', '#e5e5df', 0.18)
  const g = recess(out, f, 4.68, z, 5.75, 60.55, 0.62, BRICK, CEMENT, { mat: 'paint', tint: '#a9a79e' })
  out.on(
    g,
    grid(
      {
        w: 1.07,
        h: 60.55 - z,
        cols: [
          [
            0,
            [
              [2.02, 'wood'],
              [0, 'glass'],
            ],
          ],
        ],
        frame: WHITE,
        door: { mat: 'paint', tint: '#dededa' },
        leaf: 'panels',
        e: 0.06,
        deep: 0,
        side: WHITE,
        room: 'hall',
        seed: 43,
      },
      fine,
    ),
    0,
    0,
    0.02,
  )
  slab(out, f, 4.6, 57.6, 5.82, z, 0.02)
  const pane = casements(0.95, 0.88, SLATE, fine, { deep: 0.05, sill: null, bars: [1, 1], seed: 44 })
  lid(
    out,
    f,
    {
      u0: 0.55,
      u1: 5.85,
      back: 0.45,
      v1: 66.55,
      meet: 2.9,
      eave: TOP,
      tan,
      tile: TILE,
      list: v => [1.35, 2.6, 3.85, 5.1].map(u => pane(u, v + 0.12)),
    },
    fine,
  )
  chimney(out, 74.1, 84.85, 69.6, 72.2, 0.68, 1.25, -0.45, { mat: 'plaster', tint: '#a8a49a' }, fine ? 2 : 0)
  if (!fine) return out
  number(out, f, 4.52, 60.0, '3')
  drain(out, f, 6.16, { top: TOP, tan, over: OVER })
  return out
}

// ---- 5: white all round the windows, a pale cornice, two dormers
function no5(fine: boolean) {
  const BRICK = clinker('#7f5b56'),
    UP = upright('#80524b'),
    TILE = tiles('#bf6a43'),
    WHITEN: Paint = { mat: 'plaster', tint: '#e2dfd5' },
    LEDGE: Paint = { mat: 'paint', tint: '#d9d6cb' },
    [A, B] = [J[4], J[5]],
    TOP = 64.9,
    TAN = 1.25,
    { f: F, L } = line(A, B, 0),
    r3 = (u: number, deep: number, z = TOP + TAN * deep): V3 => F.at(u, z, -deep),
    S = 5.3, // here the ridge steps down
    [n1, n2, n3]: V3[] = [
      [73.99, 85.42, 65.17],
      [79.67, 84.27, 65.17],
      [84.89, 83.22, 65.17],
    ],
    plan: SurveyBuilding = {
      ...PLANS.b5,
      walls: shell(58.01, [n1, n2, n3, [...B, TOP], [...A, TOP]], { 2: [r3(L, 4.1)], 4: [r3(0, 5)] }),
      roofs: [
        [cm(r3(0, -0.12), r3(S, -0.12), r3(S, 5), r3(0, 5))],
        [cm(r3(S, -0.12), r3(L, -0.12), r3(L, 4.1), r3(S, 4.1))],
        [cm(r3(0, 5), r3(S, 5), n2, n1)],
        [cm(r3(S, 4.1), r3(L, 4.1), n3, n2)],
        [cm(r3(S, 5), r3(S, 4.1), n2)],
      ],
    },
    look = { frame: '#ebeae5', sill: WHITEN, ledge: [0.05, 0.06, 0.04] as [number, number, number], deep: 0.14 },
    big = casements(1.55, 1.6, WHITEN, fine, { ...look, sashes: [1 / 3, 1 / 3, 1 / 3], seed: 51 }),
    mid = casements(1.12, 1.6, WHITEN, fine, { ...look, seed: 52 }),
    small = casements(1.06, 1.4, WHITEN, fine, { ...look, seed: 53 }),
    lowBig = casements(1.62, 1.45, WHITEN, fine, { ...look, sashes: [1 / 3, 1 / 3, 1 / 3], bars: [2, 3], seed: 54 }),
    lowMid = casements(1.14, 1.45, WHITEN, fine, { ...look, bars: [2, 3], seed: 55 }),
    o = front(
      {
        plan,
        a: A,
        b: B,
        top: TOP,
        tan: TAN,
        brick: BRICK,
        tile: TILE,
        bare: true,
        list: [
          big(1.625, 62.15),
          small(3.63, 62.35),
          small(5.75, 62.35),
          mid(7.67, 62.15),
          mid(9.12, 62.15),
          lowBig(1.625, 59.5),
          lowMid(5.78, 59.5),
          lowMid(7.72, 59.5),
          lowMid(9.17, 59.5),
          gridAt(
            {
              w: 0.92,
              h: 0.58,
              cols: [
                [0, [[0, 'glass']]],
                [0, [[0, 'glass']]],
                [0, [[0, 'glass']]],
              ],
              frame: WHITE,
              e: 0.045,
              deep: 0.1,
              side: WHITEN,
              room: 'hall',
              seed: 56,
            },
            fine,
          )(3.27, 60.36),
          gap(3.12, 57.6, 4.13, 60.12),
        ],
      },
      fine,
    ),
    { out, m, f } = o
  for (const [u, w] of [
    [1.625, 1.55],
    [3.63, 1.06],
    [5.75, 1.06],
    [7.67, 1.12],
    [9.12, 1.12],
  ])
    lintel(m, f, u - w / 2, u + w / 2, 63.75, UP)
  for (const [u, w] of [
    [1.625, 1.62],
    [5.78, 1.14],
    [7.72, 1.14],
    [9.17, 1.14],
  ])
    lintel(m, f, u - w / 2, u + w / 2, 60.95, UP)
  // the cornice carries the gutter
  for (const [v, w, d] of [
    [64.2, 64.33, 0.08],
    [64.33, 64.5, 0.16],
    [64.5, 64.62, 0.26],
  ])
    f.block(m, 0, v, L, w, 0, d, LEDGE)
  f.block(m, 0, 64.62, L, 64.76, 0, 0.28, { mat: 'paint', tint: '#6f7375' })
  f.block(m, 0, 64.66, L, 64.8, 0.28, 0.4, GUTTER)
  // smooth cement up to the height of a knee and the lights of the cellar
  f.block(m, 0, 57.4, 2.9, 58.92, 0, 0.022, CEMENT)
  f.block(m, 4.35, 57.4, L, 58.92, 0, 0.022, CEMENT)
  // the door: deep in the wall, in a frame of pale grey, white boards laid to arrows
  const z = ground(...xy(f, 3.6)) + 0.14,
    RIM: Paint = { mat: 'paint', tint: '#c9c8c0' },
    g = recess(out, f, 3.12, z, 4.13, 60.12, 0.5, RIM, CEMENT),
    leaf: Paint = { mat: 'paint', tint: '#dfdfda' }
  portal(m, f, 3.12, 57.6, 4.13, 60.12, 0.22, 0.05, RIM)
  g.panel(m, 0, 0, 1.01, 60.12 - z, 0.012, leaf)
  if (fine)
    for (let k = 0; k < 9; k++)
      for (const s of [-1, 1])
        bar(m, g, [0.505, 0.12 + k * 0.2], [0.505 + s * 0.44, 0.3 + k * 0.2], 0.022, 0.012, 0.03, { mat: 'paint', tint: '#b4b4ae' })
  slab(out, f, 2.9, 57.6, 4.35, z, 0.04)
  const pane = casements(0.86, 0.9, SLATE, fine, { deep: 0.05, sill: null, bars: [2, 2], seed: 57 })
  lid(
    out,
    f,
    {
      u0: 0.9,
      u1: 3.9,
      back: 0.4,
      v1: 66.58,
      meet: 2.85,
      eave: TOP,
      tan: TAN,
      tile: TILE,
      list: v => [1.55, 2.4, 3.25].map(u => pane(u, v + 0.14)),
    },
    fine,
  )
  lid(
    out,
    f,
    {
      u0: 5.05,
      u1: 9.1,
      back: 0.4,
      v1: 66.58,
      meet: 2.85,
      eave: TOP,
      tan: TAN,
      tile: TILE,
      list: v => [5.7, 6.62, 7.54, 8.46].map(u => pane(u, v + 0.14)),
    },
    fine,
  )
  chimney(out, 83.66, 79.3, 68.6, 71.4, 0.62, 1.15, -0.4, { mat: 'plaster', tint: '#b9b6ac' }, fine ? 2 : 0)
  if (!fine) return out
  for (const [u, w] of [
    [1.625, 1.55],
    [7.67, 1.12],
    [9.12, 1.12],
  ])
    out.on(f, railing(w, 0.22, 'zigzag', WHITE, fine, -0.06, 0.2), u, 62.2)
  for (const [u0, u1] of [
    [1.2, 2],
    [5.35, 6.15],
    [7.4, 8.1],
  ])
    cellar(m, new Face(f.at(0, 0, 0.022), f.n, f.t), u0, 58.28, u1, 58.62, fine)
  number(out, f, 4.62, 60.1, '4')
  return out
}

// ---- 6: the narrow house beside the café
function no6(fine: boolean) {
  const BRICK = clinker('#7b5957'),
    UP = upright('#784f49'),
    TILE = tiles('#a96a50'),
    TOP = 64.9,
    OVER = 0.33,
    win = casements(0.93, 1.45, BRICK, fine, { seed: 61 }),
    low = casements(1.55, 1.45, BRICK, fine, { seed: 62, bars: [3, 3], sill: { mat: 'concrete', tint: '#c8c4b8' } }),
    r = front(
      {
        plan: PLANS.b6,
        a: J[5],
        b: J[6],
        top: TOP,
        over: OVER,
        brick: BRICK,
        tile: TILE,
        list: [win(1.1, 62.55), win(2.6, 62.55), win(3.97, 62.55), low(2.02, 59.6), gap(3.75, 57.9, 5, 61.05)],
      },
      fine,
    ),
    { out, m, f, tan } = r,
    z = 58.6
  lintel(m, f, 1.25, 2.8, 61.05, UP, 0.3)
  const g = recess(out, f, 3.75, z, 5, 61.05, 0.7, BRICK, CEMENT, { mat: 'paint', tint: '#6d5f58' })
  out.on(
    g,
    grid(
      {
        w: 1.25,
        h: 61.05 - z,
        cols: [
          [
            0,
            [
              [2.05, 'wood'],
              [0, 'glass'],
            ],
          ],
        ],
        frame: { mat: 'paint', tint: '#3e2b22' },
        door: { mat: 'paint', tint: '#4a3226' },
        leaf: 'panels',
        e: 0.07,
        deep: 0,
        side: BRICK,
        room: 'dark',
        seed: 63,
      },
      fine,
    ),
    0,
    0,
    0.02,
  )
  slab(out, f, 3.7, 57.8, 5.05, z, 0.32)
  const pane = casements(0.78, 0.76, SLATE, fine, { deep: 0.05, sill: null, bars: [2, 2], seed: 64 })
  lid(
    out,
    f,
    {
      u0: 1.05,
      u1: 3.8,
      back: 0.5,
      v1: 66.4,
      meet: 3,
      eave: TOP,
      tan,
      tile: TILE,
      list: v => [1.63, 2.43, 3.23].map(u => pane(u, v + 0.12)),
    },
    fine,
  )
  if (!fine) return out
  for (const [u0, u1] of [
    [1.4, 2.1],
    [2.25, 2.8],
  ])
    cellar(m, f, u0, 58.12, u1, 58.52, fine)
  number(out, f, 3.55, 60.25, '5')
  return out
}

// ---- 7: the café: brick piers with black glass between them, lamps, a wide awning
function cafe(fine: boolean) {
  const BRICK = clinker('#7d5a55'),
    TILE = tiles('#c06b44'),
    [A, B] = [J[6], J[7]],
    TOP = 65.05,
    TAN = 1.148,
    { f: F, L } = line(A, B, 0),
    e = (u: number, deep: number, z = TOP + TAN * deep): V3 => F.at(u, z, -deep),
    [nw, ne, x1, x2]: V3[] = [
      [89.21, 81.43, 64.05],
      [93.61, 78.37, 64.05],
      [91.77, 81.74, 64.05],
      [93.71, 78.62, 64.05],
    ],
    rest = PLANS.b7.roofs.filter((_, i) => [0, 1, 2, 3, 8, 9, 10].includes(i)),
    [K, k1]: V3[] = [
      [92.67, 79.97, 67.42],
      [90.9, 75.4, 67.45],
    ], // the ridge of the wing runs on until it meets the slope behind the main ridge
    plan: SurveyBuilding = {
      ...PLANS.b7,
      walls: PLANS.b7.walls.filter(w => {
        const v = [w[0], w[1], w[3], w[4]]
        return !v.some((c, i) => i % 2 === 0 && c < 8700 && v[i + 1] < 7300)
      }),
      roofs: [
        [cm(e(0, -0.36), e(L, -0.36), e(L, 4.4), e(0, 4.4))],
        [cm(e(0, 4.4), e(L, 4.4), ne, nw)],
        [cm(k1, K, [91.77, 81.74, 64.05])],
        [cm(k1, x2, K)],
        ...rest,
      ],
    },
    side = shell(58.19, [nw, [...A, TOP], [...B, TOP], ne], { 0: [e(0, 4.4)], 2: [e(L, 4.4)] }),
    win = casements(1.05, 1.35, BRICK, fine, { seed: 71 }),
    FRAME: Paint = { mat: 'paint', tint: '#2a2826' },
    shop = {
      frame: FRAME,
      e: 0.05,
      deep: 0.32,
      side: BRICK,
      goods: 'food' as const,
      stage: 0.9,
      wall: '#c9b48e',
    },
    r = front(
      {
        plan: { ...plan, walls: [side[0], side[2], ...plan.walls] },
        a: A,
        b: B,
        top: TOP,
        tan: TAN,
        brick: BRICK,
        tile: TILE,
        list: [
          win(0.8, 62.7),
          win(2.5, 62.7),
          win(4.2, 62.7),
          gridAt(
            {
              w: 0.98,
              h: 2.05,
              cols: [
                [
                  0,
                  [
                    [0.72, 'show'],
                    [0.66, 'show'],
                    [0, 'show'],
                  ],
                ],
                [
                  0,
                  [
                    [0.72, 'show'],
                    [0.66, 'show'],
                    [0, 'show'],
                  ],
                ],
              ],
              ...shop,
              seed: 72,
            },
            fine,
          )(1.06, 59.08),
          gap(2.5, 58, 3.35, 61.15),
          gridAt({ w: 0.55, h: 2.2, cols: [[0, [[0, 'show']]]], ...shop, seed: 73 }, fine)(3.72, 58.93),
        ],
      },
      fine,
    ),
    { out, m, f } = r,
    z = 58.62,
    g = recess(out, f, 2.5, z, 3.35, 61.15, 0.42, BRICK, CEMENT, { mat: 'paint', tint: '#4c4742' })
  out.on(
    g,
    grid(
      {
        w: 0.85,
        h: 61.15 - z,
        cols: [
          [
            0,
            [
              [2.1, 'leaf'],
              [0, 'glass'],
            ],
          ],
        ],
        frame: { mat: 'paint', tint: '#5d5a55' },
        e: 0.06,
        deep: 0,
        side: FRAME,
        room: 'shop',
        seed: 74,
      },
      fine,
    ),
    0,
    0,
    0.02,
  )
  slab(out, f, 2.35, 57.8, 3.5, 58.45, 0.55)
  slab(out, f, 2.42, 57.8, 3.43, z, 0.28)
  f.block(m, 3.5, 57.7, L, 58.98, 0, 0.05, CEMENT)
  f.block(m, 0, 57.7, 2.3, 58.75, 0, 0.03, CEMENT)
  awning(out, f, 0.1, 4.72, 61.72, 0.62, 1.9, { mat: 'plain', tint: '#26262a' }, fine, 0.14)
  letters(out, f, 2.25, 62.18, 2, 0.42, 'Mehl & Milch', '#e2b765', 0.05)
  const pane = casements(0.98, 0.86, SLATE, fine, { deep: 0.05, sill: null, bars: [1, 1], seed: 75 })
  lid(
    out,
    f,
    {
      u0: 0.6,
      u1: 4.1,
      back: 0.3,
      v1: 66.5,
      meet: 3,
      eave: TOP,
      tan: TAN,
      tile: TILE,
      list: v => [1.24, 2.35, 3.46].map(u => pane(u, v + 0.12)),
    },
    fine,
  )
  chimney(out, 87.85, 77.05, 69.4, 71.3, 0.42, 0.5, -0.39, clinker('#8a5a4d'), fine ? 1 : 0)
  if (!fine) return out
  for (const u of [0.82, 2.3, 3.55, 4.5]) lantern(out, f, u, 60.34, BLACK, 0.17, 0.62, '#d9a75c')
  // an oval board on an iron arm
  const ox = 0.35
  tube(m, [f.at(ox, 62.62, 0), f.at(ox, 62.68, 0.3), f.at(ox, 62.62, 0.78)], 0.012, 5, BLACK)
  for (const s of [-1, 1]) {
    const ring = Array.from({ length: 18 }, (_, i): V3 =>
      f.at(ox + s * 0.02, 62.28 + Math.sin((i / 18) * 6.2832) * 0.24, 0.45 + Math.cos((i / 18) * 6.2832) * 0.3),
    )
    m.face(s > 0 ? [...ring].reverse() : ring, { mat: 'paint', tint: '#2f2b28' })
  }
  return out
}

// ---- 8: steps to a white door, windows tilted open
function no8(fine: boolean) {
  const BRICK = clinker('#7a5a53'),
    UP = upright('#8d574c'),
    TILE = tiles('#a4644d'),
    TOP = 64.85,
    OVER = 0.42,
    win = casements(1.05, 1.3, BRICK, fine, { seed: 81 }),
    low = casements(1.1, 1.32, BRICK, fine, { seed: 82, bars: [2, 3] }),
    r = front(
      {
        plan: PLANS.b8,
        a: J[7],
        b: J[8],
        top: TOP,
        over: OVER,
        brick: BRICK,
        tile: TILE,
        list: [win(0.95, 62.68), win(2.5, 62.68), win(4, 62.68), low(2.65, 59.7), low(4.15, 59.7), gap(0.62, 58, 1.6, 61.2)],
      },
      fine,
    ),
    { out, m, f, tan } = r,
    z = 58.88
  for (const u of [2.65, 4.15]) lintel(m, f, u - 0.55, u + 0.55, 61.02, UP, 0.3)
  lintel(m, f, 0.62, 1.6, 61.2, UP, 0.24)
  const g = recess(out, f, 0.62, z, 1.6, 61.2, 0.62, BRICK, CEMENT, { mat: 'paint', tint: '#75675f' })
  out.on(
    g,
    grid(
      {
        w: 0.98,
        h: 61.2 - z,
        cols: [
          [
            0,
            [
              [0.95, 'solid'],
              [0, 'glass'],
            ],
          ],
        ],
        frame: WHITE,
        fill: { mat: 'paint', tint: '#d8d9d5' },
        e: 0.1,
        deep: 0,
        side: WHITE,
        room: 'hall',
        seed: 83,
      },
      fine,
    ),
    0,
    0,
    0.02,
  )
  for (const [v, d] of [
    [58.5, 0.55],
    [58.69, 0.29],
    [z, 0.05],
  ])
    slab(out, f, 0.5, 57.8, 1.72, v, d)
  f.block(m, 0, 57.8, 0.5, 59, 0, 0.04, CEMENT)
  const pane = casements(0.8, 0.82, SLATE, fine, { deep: 0.05, sill: null, bars: [2, 2], seed: 84 })
  lid(
    out,
    f,
    {
      u0: 0.9,
      u1: 3.55,
      back: 0.5,
      v1: 66.55,
      meet: 3,
      eave: TOP,
      tan,
      tile: TILE,
      list: v => [1.45, 2.22, 3].map(u => pane(u, v + 0.12)),
    },
    fine,
  )
  if (!fine) return out
  number(out, f, 1.85, 60.75, '7')
  drain(out, f, 4.99, { top: TOP, tan, over: OVER }, { mat: 'paint', tint: '#4c4744' })
  return out
}

// ---- 9: the upper floor stands out on concrete beams: timber, patterned brick, red shutters folded back between white windows
function no9(fine: boolean) {
  const BRICK = clinker('#815b56'),
    TILE = tiles('#b9744d'),
    TIMBER: Paint = { mat: 'wood', tint: '#514239' },
    PALE: Paint = { mat: 'concrete', tint: '#cdc3a4' },
    TOP = 65,
    D = 0.28,
    OVER = 0.52, // measured from the wall below
    RED: Paint = { mat: 'paint', tint: '#6e2430' },
    r = front(
      {
        plan: PLANS.b9,
        a: J[8],
        b: J[9],
        top: TOP,
        over: OVER,
        brick: BRICK,
        tile: TILE,
        list: [
          gridAt(
            {
              w: 1.85,
              h: 1.12,
              cols: Array.from(
                { length: 6 },
                () =>
                  [
                    0,
                    [
                      [0, 'glass'],
                      [0, 'glass'],
                      [0, 'glass'],
                    ],
                  ] as [number, [number, 'glass'][]],
              ),
              frame: WHITE,
              e: 0.045,
              deep: 0.13,
              side: BRICK,
              sill: PALE,
              ledge: [0.07, 0.07, 0.12],
              room: 'home',
              seed: 91,
            },
            fine,
          )(1.0, 59.6),
          gridAt(
            {
              w: 1.06,
              h: 2.25,
              cols: [[0, [[0, 'wood']]]],
              frame: { mat: 'paint', tint: '#e0dccd' },
              door: { mat: 'paint', tint: '#e0dccd' },
              leaf: 'panels',
              e: 0.06,
              deep: 0.2,
              side: SAND,
              seed: 92,
            },
            fine,
          )(3.47, 58.52),
        ],
      },
      fine,
    ),
    { out, m, f, L, tan } = r,
    g = new Face(f.at(0, 0, D), f.n, f.t),
    win = windows(
      {
        w: 0.8,
        h: 1.45,
        sashes: [0.5, 0.5],
        bars: [2, 4],
        frame: LIGHT,
        e: 0.045,
        deep: 0.06,
        side: TIMBER,
        sill: null,
        room: 'home',
        seed: 93,
      },
      fine,
    ),
    END = TOP - tan * D
  portal(m, f, 3.47, 58.3, 4.53, 60.77, 0.12, 0.03)
  slab(out, f, 3.3, 57.8, 4.66, 58.5, 0.3)
  // ---- the floor above
  skin(
    out,
    g,
    rect(0, 61.35, L, END),
    BRICK,
    [1.2, 2.33, 3.45].map(u => win(u, 62.32)),
    fine,
    0,
    0,
  )
  for (const [o, n, t] of [
    [f.at(0, 0, 0), flip(f.t), f.n],
    [f.at(L, 0, D), f.t, flip(f.n)],
  ] as [V3, V3, V3][])
    new Face(o, n, t).panel(m, 0, 61.35, D, END, 0, BRICK)
  for (const u of [0, 0.5, 1.7, 2.82, 3.95, L - 0.12]) g.block(m, u, 61.35, u + 0.12, END, 0, 0.022, TIMBER)
  for (const v of [61.35, 62.17]) g.block(m, 0, v, L, v + 0.13, 0, 0.024, TIMBER)
  g.block(m, 0, 63.78, L, END, 0, 0.026, TIMBER) // one broad board over the windows, up to the eaves
  f.block(m, -0.02, 61.2, L + 0.02, 61.35, 0, D + 0.06, PALE)
  if (!fine) {
    lid(out, f, { u0: 0.7, u1: 3.95, back: 0.2, v1: 66.3, meet: 2.95, eave: TOP, tan, tile: TILE }, fine)
    return out
  }
  // shutters folded into the space beside each window
  for (const u of [0.7, 1.83, 2.95]) for (const k of [0, 0.045]) g.block(m, u + k * 1.2, 62.32, u + 0.045 + k * 1.2, 63.77, 0.01, 0.1, RED)
  // the panels under the windows: bricks laid in turns, flat and upright
  const [FLAT, STAND] = [clinker('#8b5a4f'), upright('#8f5b50')]
  for (const [u0, u1] of [
    [0.13, 0.5],
    [0.62, 1.7],
    [1.82, 2.82],
    [2.94, 3.95],
  ]) {
    const n = Math.round((u1 - u0) / 0.25),
      s = (u1 - u0) / n
    for (let i = 0; i < n; i++)
      for (let k = 0; k < 3; k++) {
        const [u, v] = [u0 + i * s, 61.48 + k * 0.23]
        g.panel(m, u, v, u + s, v + 0.23, 0.006, (i + k) % 2 ? STAND : FLAT)
      }
  }
  for (const u of [0.3, 1.6, 2.9, 4.2]) f.block(m, u - 0.08, 61.05, u + 0.08, 61.2, 0, D + 0.02, PALE)
  for (const [u0, u1] of [
    [1.25, 1.75],
    [2.1, 2.6],
  ])
    cellar(m, f, u0, 58.4, u1, 58.68, fine)
  const pane = casements(0.98, 0.8, SLATE, fine, { deep: 0.05, sill: null, bars: [2, 3], seed: 94 })
  lid(
    out,
    f,
    {
      u0: 0.7,
      u1: 3.95,
      back: 0.2,
      v1: 66.3,
      meet: 2.95,
      eave: TOP,
      tan,
      tile: TILE,
      list: v => [1.28, 2.33, 3.38].map(u => pane(u, v + 0.13)),
    },
    fine,
  )
  chimney(out, 97.25, 73.25, 69.2, 71, 1.35, 0.65, -0.38, { mat: 'plaster', tint: '#9f9a90' }, 3)
  number(out, f, 3.1, 60.45, '8')
  return out
}

export default landmark({
  title: 'Bäckergasse, from Schlossplatz to the timbered house',
  sources: [
    'Geobasis NRW, building models, surface model and aerial picture (dl-de/zero-2-0)',
    'https://www.mapillary.com/app/?pKey=2080668482804796&focus=photo', // the walk of 10 February 2026
    'https://kartaview.org/details/4007709/188',
    'https://kartaview.org/details/4007709/189',
  ],
  at: [75, 78],
  bearing: 180, // the program works in the block's own axes
  z: 57,
  build({ fine }) {
    const out = new Part()
    for (const h of [inn, no3, no4, no5, no6, cafe, no8, no9]) out.put(h(fine), [-75, -78, -57])
    return bond(out)
  },
})
