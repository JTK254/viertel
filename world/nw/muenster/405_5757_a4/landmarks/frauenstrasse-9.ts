// Frauenstraße 9 at the corner of Krummer Timpen: a gable 18 m high that closes the view when one comes from the palace, and behind it 22 m
// of street front of the fifties: brick in three parts, two stair bays in frames of cream concrete between them, and at the corner a shop of
// sandstone with an open porch, through which one looks from one street into the other.
//
// MEASURED: outline and ridge from the survey; the gable from street photos of August 2025; the front on Frauenstraße with its eaves and
// dormers from four photos of February 2026 whose cameras were solved together with the corners of nos. 9, 11, 41 and 42 (they fit to 1 pixel,
// about 0.1 m); porch and shop windows on the lane from those of June 2024; where the dormers begin and end also from the aerial picture.
// ASSUMED: the southern half of the shop on the lane, which no photo shows, repeats the northern one; the back; the rooms.
import type { Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, prism, tube } from '../../../../../kit/shapes.ts'
import {
  bond,
  bump,
  chimney,
  clinker,
  COOL,
  coping,
  foot,
  gap,
  grid,
  gridAt,
  house,
  letters,
  line,
  number,
  pipe,
  railing,
  recess,
  rect,
  skin,
  step,
  WHITE,
  windows,
  ZINC,
} from './fronts.ts'
import { boards, GUTTER, settle } from './gasse.ts'
import { PLANS } from './plans.ts'

const C: V2 = [237.09, 133.04], // the corner of the two streets
  S: V2 = [240, 120.1], // the south end of the gable
  E: V2 = [257.83, 141.95], // the east end on Frauenstraße
  Z = 56.25,
  EAVE = 9.68,
  TOP = 66.45, // where the roof meets the wall on Frauenstraße: the photos show its gutter higher than the straight slope of the survey
  OVER = 0.38,
  BRICK = clinker('#985f53'),
  STONE: Paint = { mat: 'dressed', tint: '#d3c197', k: 1.15 },
  RIM: Paint = { mat: 'dressed', tint: '#d3c8ac', k: 1.15 },
  PLINTH: Paint = { mat: 'stone', tint: '#77746b' },
  STEEL: Paint = { mat: 'paint', tint: '#989ea4' },
  BLACK: Paint = { mat: 'plain', tint: '#1d1b19' },
  // the side in the shade: blue light from the sky alone
  SHADE = clinker('#8f6963'),
  CREAM: Paint = { mat: 'plaster', tint: '#dec9a0' },
  BROWN: Paint = { mat: 'dressed', tint: '#a4937c' },
  // the porch: 0.57 above the zero of the street front, 2.5 m high
  FLOOR = 56.57,
  LID = 59.05

/** A point in the plan of the porch: metres along the lane and along Frauenstraße from the corner. */
const at = (a: number, b: number): V2 => [C[0] + a * 0.2195 + b * 0.9188, C[1] - a * 0.9759 + b * 0.3947]

/** A way into the porch. In the dark sheet that stands behind a wall in the shade the hole is wider: the streets do not meet at a right
 *  angle, and its edge would stand in the porch. */
const way = (f: Face, u0: number, v0: number, u1: number, v1: number): Opening => ({
  ...gap(u0, v0, u1, v1),
  ring: q => (q === f ? rect(u0, v0, u1, v1) : rect(u0 - 0.2, v0, u1 + 0.2, v1)).map(p => q.at(p[0], p[1])),
})

/** The gable on the lane. */
function gable(out: Part, slope: number, fine: boolean) {
  const { f, L } = line(C, S, Z),
    m = out.m,
    top = L * 0.5,
    lift = 0.28, // it stands a hand above the tiles
    LOW = 3.8, // where the stone of the ground floor ends
    HALF = 0.655, // half the width of the chimney that grows out of it
    SHOULDER = EAVE + lift + (top - HALF) * 1.355,
    HEAD = SHOULDER + 1.35,
    NORTH = SHOULDER - (top - HALF) * slope,
    ring: V2[] = [
      [0, LOW],
      [L, LOW],
      [L, EAVE + lift],
      [top + HALF, SHOULDER],
      [top + HALF, HEAD],
      [top - HALF, HEAD],
      [top - HALF, SHOULDER],
      [0, NORTH],
    ],
    // every window has a frame of sandstone; in pairs the two frames make a post between them
    pane = (w: number, h: number) =>
      windows(
        {
          w,
          h,
          sashes: [1],
          deep: 0.1,
          side: RIM,
          sill: null,
          stone: { e: 0.1, foot: 0.1, d: 0.015, p: RIM },
          shutter: '#e6e5e0',
          e: 0.07,
        },
        fine,
      ),
    [one, two, three, four] = [pane(0.98, 1.6), pane(0.9, 1.3), pane(0.9, 1.22), pane(0.68, 1.08)],
    pairs = [3.35, 6.55, 9.75],
    down = [
      [1, 0.94, 0.3, 0.86, 0, 0.45],
      [0.72, 1, 0, 0.12, 0, 0.3],
    ]
  skin(
    out,
    f,
    ring,
    BRICK,
    [
      ...pairs.flatMap((u, i) => [one(u - 0.59, 4.25, down[0][i * 2]), one(u + 0.59, 4.25, down[0][i * 2 + 1])]),
      ...pairs.flatMap((u, i) => [
        two(u + 0.15 - i * 0.12 - 0.55, 7.32, down[1][i * 2]),
        two(u + 0.15 - i * 0.12 + 0.55, 7.32, down[1][i * 2 + 1]),
      ]),
      three(4.25, 10.2, 0.25),
      three(top - 0.55, 10.2),
      three(top + 0.55, 10.2, 0.4),
      three(L - 4.25, 10.2),
      four(top - 0.44, 12.72),
      four(top + 0.44, 12.72, 0.2),
      gridAt(
        { w: 0.32, h: 0.98, cols: [[0, [[0, 'glass']]]], frame: WHITE, e: 0.045, deep: 0.1, side: RIM, sill: RIM, room: 'dark', seed: 99 },
        fine,
      )(top - 0.16, 15),
    ],
    fine,
    0,
    0,
  )
  // sandstone below: the porch at the corner, then the windows of the shop in grey metal with a panel between them
  const show = (seed: number, goods: 'pots' | 'none') =>
      gridAt(
        {
          w: 2.4,
          h: 2.19,
          cols: [
            [
              0,
              [
                [1.68, 'show'],
                [0, 'glass'],
              ],
            ],
          ],
          frame: STEEL,
          e: 0.075,
          deep: 0.06,
          side: STEEL,
          sill: STEEL,
          ledge: [0.05, 0.04, 0.02],
          goods,
          stage: 1.2,
          seed,
        },
        fine,
      ),
    SHOWS = [3.04, 5.76, 8.48]
  skin(
    out,
    f,
    rect(0, -0.5, L, LOW - 0.08),
    STONE,
    [way(f, 0.73, FLOOR - Z, 2.6, LID - Z), ...SHOWS.map((u, i) => show(90 + i, i === 1 ? 'none' : 'pots')(u, 0.75))],
    fine,
    0,
    0.5,
  )
  for (const u of [5.44, 8.16]) f.block(m, u, 0.72, u + 0.32, 2.96, -0.06, 0.02, STEEL)
  f.block(m, 2.6, -0.5, L, 0.66, 0, 0.03, PLINTH)
  f.block(m, 0, -0.5, 0.73, 0.62, 0, 0.02, PLINTH)
  f.block(m, 0.7, -0.5, 2.63, FLOOR - Z, 0, 0.05, PLINTH)
  f.block(m, -0.05, LOW - 0.08, L + 0.05, LOW, 0, 0.1, { mat: 'dressed', tint: '#a89870' })
  bump(out, f, 0, -0.5, 0.73, EAVE)
  bump(out, f, 2.6, -0.5, L, EAVE)
  // the back of the gable where it stands above the roof, a coping of pale sheet metal
  m.face(ring.map(([u, v]) => f.at(u, v, -0.4)).reverse(), BRICK)
  const CAP: Paint = { mat: 'paint', tint: '#a9a49a' }
  coping(out, f, [ring[7], ring[6]], -0.42, 0.03, 0.05, CAP)
  coping(out, f, [ring[3], ring[2]], -0.42, 0.03, 0.05, CAP)
  // where it runs out above the eaves a stone juts from the corner and carries it
  const jut: V2[] = [
    [0, NORTH - 0.95],
    [0.2, NORTH - 0.78],
    [OVER + 0.12, NORTH - 0.4],
    [OVER + 0.12, NORTH],
    [0, NORTH],
  ]
  m.face(
    jut.map(([o, v]) => f.at(-o, v, 0)),
    RIM,
  )
  m.face(jut.map(([o, v]) => f.at(-o, v, -0.4)).reverse(), RIM)
  for (let i = 0; i < 4; i++) {
    const [[p, q], [r, s]] = [jut[i], jut[i + 1]]
    m.face([f.at(-r, s, 0), f.at(-p, q, 0), f.at(-p, q, -0.4), f.at(-r, s, -0.4)], i === 3 ? CAP : RIM)
  }
  // the chimney that grows out of its top, with a head that widens in two steps and rows of small holes in it
  f.block(m, top - HALF, SHOULDER - 0.6, top + HALF, HEAD, -0.75, 0, BRICK)
  f.block(m, top - HALF - 0.05, HEAD, top + HALF + 0.05, HEAD + 0.17, -0.8, 0.05, BRICK)
  f.block(m, top - HALF - 0.1, HEAD + 0.17, top + HALF + 0.1, HEAD + 0.42, -0.85, 0.1, BRICK)
  if (!fine) {
    f.panel(m, 0.73, FLOOR - Z, 2.6, LID - Z, 0.02, BLACK)
    return
  }
  for (const [v, d, w] of [
    [HEAD + 0.05, 0.058, HALF],
    [HEAD + 0.24, 0.108, HALF + 0.05],
  ])
    for (let i = 0; i < 7; i++)
      f.panel(m, top - w + 0.1 + i * ((2 * w - 0.2) / 7) + 0.05, v, top - w + 0.1 + i * ((2 * w - 0.2) / 7) + 0.13, v + 0.08, d, {
        mat: 'plain',
        tint: '#3a211c',
      })
  // bricks on end over the pairs, white rails before the lower ones
  const END = clinker('#a2594a', true)
  for (const u of pairs) {
    f.panel(m, u - 1.32, 5.95, u + 1.32, 6.2, 0.01, END)
    for (const s of [-0.59, 0.59]) out.on(f, railing(0.96, 0.36, 'bars', WHITE, fine, -0.06), u + s, 4.26, 0)
  }
  pairs.forEach((u, i) => f.panel(m, u + 0.15 - i * 0.12 - 1.25, 8.72, u + 0.15 - i * 0.12 + 1.25, 8.96, 0.01, END))
  letters(out, f, 5.6, 3.33, 2.2, 0.24, 'Kleine Töpferei', '#5b4a34', 0.03)
  foot(out, f, L, 0.5)
}

/** The porch: a pier at the corner, a way in from either street, and a glass front that runs across from one to the other. */
function porch(out: Part) {
  const m = out.m,
    a = at(2.6, 0.14),
    b = at(0.12, 2.12),
    wall = (p: V2, q: V2, paint: Paint) =>
      m.face(
        [
          [p[0], p[1], FLOOR],
          [q[0], q[1], FLOOR],
          [q[0], q[1], LID],
          [p[0], p[1], LID],
        ],
        paint,
      ),
    plan = [C, at(2.6, 0), a, b, at(0, 2.12)],
    flat = (z: number): V3[] => plan.map(([x, y]) => [x, y, z])
  m.face(flat(FLOOR), { mat: 'paving', tint: '#8d8a83' })
  m.face(flat(LID).reverse(), { mat: 'paint', tint: '#d9d9d4' })
  prism(m, [at(0.04, 0.04), at(2.56, 0.04), a, b, at(0.04, 2.08)], LID + 0.03, LID + 0.3, BLACK)
  // a second sheet higher up, or the sun draws a bright line where wall and ceiling meet
  m.face([at(0.04, 0.04), at(2.56, 0.04), a, b, at(0.04, 2.08)].map(([x, y]): V3 => [x, y, LID + 0.24]).reverse(), BLACK)
  out.hit.face(flat(FLOOR), 'plain')
  // the pier's two inner sides and the ends of the walls opposite
  wall(at(0.73, 0), at(0.73, 0.52), STONE)
  wall(at(0.73, 0.52), at(0, 0.52), BROWN)
  wall(at(2.6, 0.14), at(2.6, 0), STONE)
  wall(at(0, 2.12), at(0.12, 2.12), BROWN)
  const { f, L } = line(b, a, FLOOR)
  out.on(
    f,
    grid(
      {
        w: L,
        h: LID - FLOOR,
        cols: [
          [0.42, [[0, 'solid']]],
          [0.55, [[0, 'glass']]],
          [1.05, [[0, 'leaf']]],
          [0.6, [[0, 'glass']]],
          [0, [[0, 'glass']]],
        ],
        frame: { mat: 'paint', tint: '#a8a9a4' },
        fill: { mat: 'paint', tint: '#5f3c4c' },
        e: 0.08,
        deep: 0,
        side: STEEL,
        sill: PLINTH,
        ledge: [0.03, 0.03, 0],
        room: 'shop',
        hand: 1,
        seed: 9,
      },
      true,
    ),
    0,
    0.02,
    0,
  )
  // no light falls through the house from behind
  const back = new Face(f.at(0, 0, -0.3), f.n, f.t)
  back.panel(m, -0.4, -0.3, L + 0.4, 3, 0, BLACK)
  bump(out, f, 0, 0, L, 2.5)
}

/** The front on Frauenstraße. Its zero is 56 m above the sea, its left end the house next door. */
function street(out: Part, fine: boolean) {
  const { f, L } = line(E, C, 56),
    m = out.m,
    EDGE = TOP - 56,
    END = clinker('#85605a', true),
    BAND: Paint = { mat: 'plaster', tint: '#d2be98' },
    look = {
      w: 1.12,
      h: 1.53,
      sashes: [0.6, 0.4],
      deep: 0.17,
      sill: clinker('#6f4b45', true),
      ledge: [0.03, 0.05, 0.02] as [number, number, number],
      shutter: '#c3c2bb',
      frame: COOL,
      e: 0.075,
    },
    bare = [1, 2].map(seed => windows({ ...look, side: SHADE, seed }, fine)),
    framed = windows({ ...look, side: BROWN, sill: BROWN, stone: { e: 0.07, foot: 0.09, d: 0.02, p: BROWN }, seed: 3 }, fine),
    east = [0.76, 2.0, 3.76, 5.0],
    middle = [9.52, 10.88, 12.25],
    west = [16.66, 18.03, 19.84, 21.17]
  skin(
    out,
    f,
    rect(0, -0.5, 5.85, EDGE),
    SHADE,
    east.flatMap((u, i) => [bare[i % 2](u, 1.9, i === 1 ? 1 : 0), bare[(i + 1) % 2](u, 4.85, i === 3 ? 0.35 : 0), bare[i % 2](u, 7.74)]),
    fine,
    0,
    0.4,
  )
  skin(
    out,
    f,
    rect(8.43, -0.5, 13.1, EDGE),
    SHADE,
    middle.flatMap((u, i) => [bare[0](u, 1.87, 1), bare[(i + 1) % 2](u, 4.85), bare[i % 2](u, 7.74)]),
    fine,
    0,
    0.4,
  )
  skin(
    out,
    f,
    rect(15.68, 4.05, L, EDGE),
    SHADE,
    west.flatMap((u, i) => [framed(u, 4.83, i < 2 ? 0.6 : 1), framed(u, 7.73, i < 2 ? 0 : 1)]),
    fine,
    0,
    0.4,
  )
  // posts of stone between the two windows of a pair
  for (const u of [17.345, 20.505]) for (const v of [4.83, 7.73]) f.block(m, u - 0.06, v - 0.09, u + 0.06, v + 1.6, 0, 0.02, BROWN)
  f.block(m, 0, 3.87, 5.85, 4.05, 0, 0.05, BAND)
  f.block(m, 8.43, 3.87, 13.1, 4.05, 0, 0.05, BAND)
  if (fine) {
    for (const [a, b] of [
      [0, 5.85],
      [8.43, 13.1],
    ])
      f.panel(m, a, 3.42, b, 3.86, 0.008, END)
    for (const v of [6.39, 9.28])
      for (const [a, b] of [
        [0.1, 5.75],
        [8.85, 12.92],
      ])
        f.panel(m, a, v, b, v + 0.27, 0.008, END)
  }

  // ---- two stair bays in frames of cream concrete: a tall window over the door, narrow and wide panes
  const stair = (h: number, low: number, seed: number) =>
      gridAt(
        {
          w: 1.87,
          h,
          cols: [0.43, 0, 0.43].map(w => [
            w,
            [
              [low, 'glass'],
              [0, 'glass'],
            ],
          ]),
          frame: { mat: 'paint', tint: COOL },
          e: 0.085,
          deep: 0.13,
          side: CREAM,
          sill: CREAM,
          ledge: [0.03, 0.05, 0],
          room: 'hall',
          seed,
        },
        fine,
      ),
    [lower, upper] = [stair(2.3, 1.12, 71), stair(2.6, 1.2, 72)],
    DOOR: Paint = { mat: 'paint', tint: '#565a5d' },
    door = grid(
      {
        w: 1.85,
        h: 2.77,
        cols: [
          [
            1.2,
            [
              [2.35, 'leaf'],
              [0, 'glass'],
            ],
          ],
          [0, Array.from({ length: 10 }, () => [0, 'glass'] as const)],
        ],
        frame: DOOR,
        e: 0.075,
        deep: 0,
        side: DOOR,
        sill: PLINTH,
        ledge: [0.06, 0.05, 0],
        room: 'hall',
        hand: 1,
        seed: 73,
      },
      fine,
    )
  for (const [u, n] of [
    [5.85, '8'],
    [13.1, '9'],
  ] as const) {
    const w = u + 2.58,
      g = new Face(f.at(0, 0, 0.12), f.n, f.t)
    skin(out, f, rect(u, 3.92, w, 9.75), CREAM, [lower(u + 0.31, 4.2), upper(u + 0.31, 6.9)], fine, 0.25, 0.35)
    step(out, f, [w, 3.92], [w, 9.75], 0, 0.25, CREAM)
    step(out, f, [u, 9.75], [u, 3.92], 0, 0.25, CREAM)
    step(out, f, [u, 3.92], [w, 3.92], 0, 0.25, CREAM)
    f.block(m, u - 0.03, 9.75, w + 0.03, 9.8, 0, 0.29, ZINC)
    f.panel(m, u - 0.05, 9.7, w + 0.05, EDGE, 0, SHADE)
    // below, the wall lies between the two planes, with a pier at either side
    skin(out, f, rect(u, -0.5, w, 3.92), CREAM, [gap(u + 0.5, 0.3, u + 2.35, 3.12)], fine, 0.12, 0)
    f.block(m, u, -0.5, u + 0.24, 3.92, 0, 0.25, CREAM)
    f.block(m, w - 0.2, -0.5, w, 3.92, 0, 0.25, CREAM)
    f.block(m, u + 0.24, -0.5, w - 0.2, 0.3, 0.1, 0.16, PLINTH)
    if (!fine) {
      f.panel(m, u + 0.5, 0.3, u + 2.35, 3.12, 0.14, DOOR)
      continue
    }
    const b = recess(out, g, u + 0.5, 0.3, u + 2.35, 3.12, 0.4, CREAM, { mat: 'paving', tint: '#85827b' })
    out.on(b, door, 0, 0.03, 0.03)
    letters(out, g, u + 1.36, 3.45, 0.14, 0.2, n, '#26241f', 0.012)
    g.block(m, u + 2.4, 1.85, u + 2.36 + 0.02, 2.15, 0, 0.02, ZINC)
    out.stain('ledge', f, u + 0.02, 6.55, w - 0.02, 6.86, 0.3, 0.256)
  }
  bump(out, f, 0, -0.5, 20.45, EDGE)
  bump(out, f, 22.05, -0.5, L, EDGE)

  // ---- the shop: weathered sandstone, one wide window in a pale frame, the way into the porch, the pier at the corner
  skin(
    out,
    f,
    rect(15.68, -0.5, L, 3.97),
    BROWN,
    [
      gridAt(
        {
          w: 3.78,
          h: 2.1,
          cols: [
            [1.88, [[0, 'show']]],
            [0, [[0, 'show']]],
          ],
          frame: { mat: 'paint', tint: '#b4b8ba' },
          e: 0.06,
          deep: 0.08,
          side: BROWN,
          sill: { mat: 'paint', tint: '#a3a6a6' },
          goods: 'pots',
          stage: 1.4,
          seed: 95,
        },
        fine,
      )(16.22, 1.0),
      way(f, 20.45, FLOOR - 56, 22.05, LID - 56),
    ],
    fine,
    0,
    0.6,
  )
  f.block(m, 15.68, 3.97, L + 0.05, 4.05, 0, 0.07, { mat: 'dressed', tint: '#6d6252' })
  f.block(m, 15.68, -0.5, 20.45, 0.62, 0, 0.025, PLINTH)
  f.block(m, 20.42, -0.5, 22.08, FLOOR - 56, 0, 0.05, PLINTH)
  if (!fine) f.panel(m, 20.45, FLOOR - 56, 22.05, LID - 56, 0.02, BLACK)

  // ---- the eaves, and five dormers clad in sheet metal: wide, narrow, wide, narrow, wide
  const tan = (74.78 - TOP) / 6.52,
    SLATE: Paint = { mat: 'roof-slate', tint: '#59636f' },
    CLAD: Paint = { mat: 'metal', tint: '#8f979d' },
    LEAD: Paint = { mat: 'metal', tint: '#a4abaa' },
    hatch = windows({ w: 0.74, h: 0.86, sashes: [1], deep: 0.05, side: WHITE, sill: ZINC, frame: '#e3dcd6', e: 0.09, seed: 5 }, fine)
  boards(out, [E, C], TOP, OVER, tan, { mat: 'paint', tint: '#4b4540' }, { mat: 'paint', tint: '#5a5550' }, fine, GUTTER)
  for (const [a, b, n] of [
    [1.0, 5.3, 4],
    [6.3, 7.9, 1],
    [8.75, 12.75, 3],
    [13.75, 15.3, 1],
    [16.15, 20.45, 4],
  ]) {
    const [v0, v1] = [11.05, 12.28],
      [s0, s1] = [(v0 - EDGE) / tan, (v1 - EDGE) / tan]
    skin(
      out,
      f,
      rect(a, v0, b, v1),
      CLAD,
      Array.from({ length: n }, (_, i) => hatch(a + ((i + 0.5) * (b - a)) / n, 11.2)),
      fine,
      -s0,
      0,
    )
    m.face([f.at(a, v0, -s0), f.at(a, v1, -s0), f.at(a, v1, -s1)], SLATE)
    m.face([f.at(b, v0, -s0), f.at(b, v1, -s1), f.at(b, v1, -s0)], SLATE)
    f.block(m, a - 0.1, v1, b + 0.1, v1 + 0.17, -s1 - 0.35, -s0 + 0.36, LEAD)
    if (!fine) continue
    // seams of the sheet metal, and the pipe that leads the rain from the lid down to the gutter
    for (let u = a + 0.3; u < b - 0.1; u += 0.5) f.block(m, u - 0.008, v0, u + 0.008, v1, -s0, -s0 + 0.012, CLAD)
    tube(m, [f.at(a + 0.05, v1, -s0 + 0.28), f.at(a + 0.12, v1 - 0.25, -s0 + 0.08), f.at(a + 0.12, v0 - 0.1, -s0 + 0.08)], 0.035, 6, {
      mat: 'paint',
      tint: '#c9ccc9',
    })
  }
  if (!fine) return
  // two pipes beside the bays, their lower half of black iron
  for (const u of [5.72, 15.8]) {
    pipe(out, f, u, TOP - 56 - tan * OVER, 0.15, OVER + 0.06)
    tube(m, [f.at(u, 3.15, 0.1), f.at(u, 0.1, 0.1)], 0.062, 8, { mat: 'paint', tint: '#26282a' }, true)
  }
  number(out, f, 22.31, 2.75, '9', 0.03)
  foot(out, f, L, 0.7)
}

function no9(fine: boolean) {
  const { plan, tan } = settle(PLANS.s9, E, C, TOP, OVER),
    out = house(
      plan,
      {
        style: 'town-brick',
        surround: 'none',
        course: 'none',
        dormers: 'none',
        chimneys: 0,
        skylights: 0,
        gutter: null,
        wall: BRICK,
        roof: { mat: 'roof-tile', tint: '#9a5740' },
        floors: 4,
        bay: 2.48,
        win: { frame: '#e6e5df', w: 1.15, h: 1.55, sashes: 2, transom: 0, bars: [1, 1], deep: 0.14 },
        winGround: { arch: 0, w: 1.3, h: 1.7 },
        base: STONE,
        baseH: 0.7,
        eave: 0,
        verge: 0,
        wear: 0.9,
      },
      [
        [C, S],
        [E, C],
      ],
      fine,
    )
  gable(out, tan * 0.985, fine)
  street(out, fine)
  if (fine) porch(out)
  chimney(out, 246.6, 128, Z + 16, Z + 19.6, 0.7, 1.4, 1.16, BRICK, fine ? 3 : 0)
  return out
}

export default landmark({
  title: 'Frauenstraße 9',
  sources: [
    'Geobasis NRW, building models, surface model and aerial picture (dl-de/zero-2-0)',
    'https://www.mapillary.com/app/?pKey=26072321142451468', // 27 February 2026
    'https://www.mapillary.com/app/?pKey=841299524727300', // 25 June 2024
    'https://www.mapillary.com/app/?pKey=1302814541496611', // the ride of 29 August 2025
  ],
  at: [247, 130],
  bearing: 180, // the program works in the block's own axes
  z: 56,
  build({ fine }) {
    const out = new Part()
    out.put(no9(fine), [-247, -130, -56])
    return bond(out)
  },
})
