// Frauenstraße 41 at the corner of Jüdefelderstraße. On the main street a row of tall windows between white piers under eight windows with
// shutters. Its gable on the side street closes the view when one comes from the church: dark brick with windows in broad white frames, two
// French balconies in one frame of white concrete, and below them the corner itself, open to both streets behind two piers.
//
// MEASURED: outline and roof from the survey; the front from street photos of August 2025; the gable from two of February 2026 and one of June
// 2024, laid over each other with the windows they share, about 0.1 m; dormers and the roof window from the aerial picture.
// ASSUMED: how deep the open corner goes (3.65 m, as far as its opening on the side street) and the wall at its back; the rooms. The names on
// the shops are invented.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, prism, tube } from '../../../../../kit/shapes.ts'
import {
  bond,
  bump,
  clinker,
  COOL,
  coping,
  DARK,
  dormerBox,
  foot,
  gap,
  grid,
  gridAt,
  house,
  IRON,
  letters,
  line,
  number,
  pipe,
  recess,
  rect,
  roofWindow,
  skin,
  WHITE,
  windows,
  ZINC,
} from './fronts.ts'
import { boards, lintel } from './gasse.ts'
import { PLANS } from './plans.ts'

const A: V2 = [197.8, 125.98], // the west end on Frauenstraße
  B: V2 = [218.52, 132.33], // the corner
  C: V2 = [213.61, 142.84], // the north end of the gable
  Z = 56.4,
  EAVE = 9.95,
  // the open corner: 4.77 m along Frauenstraße, 3.65 m along Jüdefelderstraße
  WIDE = 4.77,
  DEEP = 3.65,
  FLOOR = 0.16,
  LID = 3.12,
  BRICK = clinker('#a5675a'),
  GABLE = clinker('#7f473f'),
  INNER = clinker('#7c5047'),
  LIME: Paint = { mat: 'plaster', tint: '#d3d0c7' },
  FRAME: Paint = { mat: 'plaster', tint: '#dddfde' },
  SLAB: Paint = { mat: 'concrete', tint: '#c3c1b8' },
  PAVED: Paint = { mat: 'paving', tint: '#8d8a83' },
  SOFFIT: Paint = { mat: 'wood', tint: '#33302f' },
  RIM: Paint = { mat: 'paint', tint: '#2c2d2f' },
  BRONZE: Paint = { mat: 'metal', tint: '#6b5941' },
  STEEL: Paint = { mat: 'paint', tint: '#2a2b2c' },
  BLACK: Paint = { mat: 'plain', tint: '#1d1b19' }

/** The slabs over the ground floor: two rows with a joint between them, a moulding on top. The same on both streets. */
function fascia(out: Part, f: Face, L: number, from: number, to: number, fine: boolean) {
  const m = out.m
  for (const [v, h, o] of [
    [3.3, 0.5, 0.06],
    [3.8, 0.06, 0.13],
    [3.86, 0.07, 0.19],
  ])
    f.block(m, from * o, v, L + to * o, v + h, -0.05, o, LIME)
  if (!fine) return
  const JOINT: Paint = { mat: 'plain', tint: '#8f8d86' }
  f.panel(m, 0, 3.546, L, 3.554, 0.063, JOINT)
  for (let u = 1.1; u < L; u += 1.62) f.panel(m, u - 0.004, 3.3, u + 0.004, 3.8, 0.063, JOINT)
  out.stain('ledge', f, 0, 3.3, L, 3.8, 0.45, 0.066)
}

/** On Frauenstraße: eight windows with white shutters, below them tall panes between white piers. */
function front(out: Part, fine: boolean) {
  const { f, L } = line(A, B, Z),
    m = out.m,
    win = windows(
      {
        w: 1.35,
        h: 1.45,
        sashes: [1],
        deep: 0.1,
        side: BRICK,
        sill: clinker('#6f4b45', true),
        ledge: [0.06, 0.06, 0.03],
        shutter: '#dddcd7',
        e: 0.09,
      },
      fine,
    ),
    axes = [3.65, 5.75, 8.05, 10.1, 11.9, 13.8, 16.6, 18.5],
    down = [
      [0.25, 0, 1, 0.95, 0.9, 1, 1, 0.55],
      [0, 0.3, 0, 0.35, 0, 0.6, 0.3, 0],
    ]
  skin(
    out,
    f,
    rect(1.55, 3.92, L, EAVE),
    BRICK,
    [4.8, 7.6].flatMap((v, k) => axes.map((u, i) => win(u, v, down[k][i]))),
    fine,
    0,
    0.5,
  )
  // a pale strip with the tall windows of the stairs beside no. 40
  const tall = windows(
    { w: 0.95, h: 2.15, sashes: [1], deep: 0.1, side: LIME, sill: ZINC, ledge: [0.03, 0.03, 0.02], e: 0.09, room: 'hall' },
    fine,
  )
  skin(out, f, rect(0, 3.92, 1.55, EAVE), LIME, [tall(0.8, 4.35), tall(0.8, 7.2)], fine, -0.04, 0.5)
  // ground floor: tall panes between piers, then the open corner
  const pane = (w: number, seed: number, door = false) =>
    gridAt(
      {
        w,
        h: 2.6,
        cols: door ? [[0, [[0, 'leaf']]]] : [[0, [[0, 'drape']]]],
        frame: WHITE,
        e: 0.07,
        deep: 0.2,
        side: LIME,
        sill: SLAB,
        ledge: [0.05, 0.06, 0.03],
        room: 'home',
        seed,
      },
      fine,
    )
  skin(
    out,
    f,
    rect(0, -0.5, L, 3.3),
    LIME,
    [
      pane(1.05, 410, true)(0.3, 0.3),
      ...[1.75, 3.35, 4.95, 6.55, 8.15].map((u, i) => pane(1.25, 411 + i)(u, 0.55)),
      ...[10.1, 12.1, 14.1].map((u, i) => pane(1.6, 417 + i)(u, 0.55)),
      gap(L - WIDE, FLOOR, 20.75, LID),
    ],
    fine,
    0,
    0.4,
  )
  fascia(out, f, L, 0, 1, fine)
  for (const [a, b, c, d] of [
    [0, -0.5, L - WIDE, EAVE],
    [20.75, -0.5, L, EAVE],
    [L - WIDE, LID, 20.75, EAVE],
  ])
    bump(out, f, a, b, c, d)
  boards(out, [A, B], Z + EAVE, 0.7, 0.96, SOFFIT, RIM, fine, RIM)
  const top = windows({ w: 1.15, h: 1.1, sashes: [1], deep: 0.05, side: WHITE, sill: ZINC, e: 0.07 }, fine)
  for (const u of [2.25, 6.1, 9.8, 13.85, 18])
    dormerBox(
      out,
      f,
      {
        u0: u - 1.5,
        u1: u + 1.5,
        v0: 10.3,
        v1: 11.95,
        eave: EAVE,
        tan: 0.93,
        skin: { mat: 'roof-slate', tint: '#4c5150' },
        lid: { mat: 'metal', tint: '#8b948f' },
        list: [top(u - 0.65, 10.55), top(u + 0.65, 10.55)],
        over: 0.1,
      },
      fine,
    )
  if (!fine) {
    f.panel(m, L - WIDE, FLOOR, 20.75, LID, 0.02, BLACK)
    return
  }
  // little lamps between the windows
  for (const u of [9.05, 12.85]) {
    f.block(m, u - 0.03, 4.48, u + 0.03, 4.55, 0, 0.16, DARK)
    f.block(m, u - 0.05, 4.4, u + 0.05, 4.5, 0.12, 0.26, DARK)
  }
  letters(out, f, 5.5, 3.55, 3.4, 0.3, 'Atelier Nordlicht', '#55585a', 0.07)
  number(out, f, 1.52, 2.6, '41')
  pipe(out, f, 1.62, EAVE - 0.77, 0, 0.77, ZINC)
  roofWindow(out, f, 4.3, 3.4, EAVE, 0.93, 0.78, 1.1)
  foot(out, f, L - WIDE, 0.6)
}

/** Wrought iron before a French balcony: a rail, and below it one hairpin beside the other. */
function hoops(m: Mesh, f: Face, u0: number, u1: number, v0: number, v1: number, d: number, fine: boolean) {
  if (!fine) return
  for (const v of [v0 + 0.06, v1]) f.block(m, u0, v - 0.011, u1, v + 0.011, d - 0.013, d + 0.013, IRON)
  const n = Math.round((u1 - u0) / 0.25),
    s = (u1 - u0) / n,
    w = s * 0.36,
    top = v1 - 0.09 - w
  for (let i = 0; i < n; i++) {
    const u = u0 + s * (i + 0.5),
      ring: V3[] = [f.at(u - w, v0 + 0.06, d)]
    for (let k = 0; k <= 6; k++) ring.push(f.at(u - w * Math.cos((k * Math.PI) / 6), top + w * Math.sin((k * Math.PI) / 6), d))
    ring.push(f.at(u + w, v0 + 0.06, d))
    tube(m, ring, 0.008, 4, IRON)
  }
  // a ring in the middle
  const [c, y] = [(u0 + u1) / 2, (v0 + v1) / 2 + 0.04]
  tube(
    m,
    Array.from({ length: 13 }, (_, k) => f.at(c + 0.15 * Math.cos((k * Math.PI) / 6), y + 0.15 * Math.sin((k * Math.PI) / 6), d + 0.016)),
    0.01,
    4,
    IRON,
  )
}

/** The gable on Jüdefelderstraße. */
function gable(out: Part, fine: boolean) {
  const { f, L } = line(B, C, Z),
    m = out.m,
    LOW = 3.92,
    TOP: V2 = [5.79, 15.42],
    // two casements in a white frame that stands a finger before the brick
    pane = (w: number, h: number, seed: number, sashes = [0.5, 0.5]) =>
      windows(
        {
          w,
          h,
          sashes,
          e: 0.055,
          deep: 0.09,
          side: FRAME,
          sill: null,
          frame: COOL,
          stone: { e: 0.13, foot: 0.13, d: 0.035, p: FRAME },
          seed,
        },
        fine,
      ),
    [wide, high, small] = [[pane(1.05, 1.41, 1), pane(1.05, 1.41, 2)], [pane(1.1, 1.42, 3), pane(1.1, 1.42, 4)], pane(0.28, 0.4, 5, [1])],
    rows = [4.76, 7.58],
    axes = [5.975, 7.775, 9.585],
    upper = [4.2, 6, 7.78],
    leaves = (h: number, seed: number) =>
      gridAt(
        {
          w: 2.63,
          h,
          cols: [
            [0.9, [[0, 'glass']]],
            [0.9, [[0, 'glass']]],
            [0, [[0, 'glass']]],
          ],
          frame: FRAME,
          e: 0.075,
          deep: 0.3,
          side: FRAME,
          sill: FRAME,
          ledge: [0, 0.02, 0],
          room: 'home',
          seed,
        },
        fine,
      )
  skin(
    out,
    f,
    [[0, LOW], [L, LOW], [L, 9.98], TOP, [0, 9.98]],
    GABLE,
    [
      ...rows.flatMap((v, k) => axes.map((u, i) => wide[(i + k) % 2](u, v))),
      ...upper.map((u, i) => high[i % 2](u, 10.42)),
      small(5.95, 13.64),
      leaves(2.06, 21)(1.52, 4.4),
      leaves(2.38, 22)(1.52, 6.75),
    ],
    fine,
    0,
    0,
  )
  // the frame round the two balconies
  for (const [u0, v0, u1, v1] of [
    [1.22, 4.12, 1.52, 9.43],
    [4.15, 4.12, 4.45, 9.43],
    [1.52, 4.12, 4.15, 4.4],
    [1.52, 6.46, 4.15, 6.75],
    [1.52, 9.13, 4.15, 9.43],
  ])
    f.block(m, u0, v0, u1, v1, 0, 0.13, FRAME)
  for (const v of [4.4, 6.75]) hoops(m, f, 1.52, 4.15, v, v + 0.88, 0.06, fine)
  // bricks on end over the windows
  const END = clinker('#733f38', true)
  for (const v of rows) for (const u of axes) lintel(m, f, u - 0.655, u + 0.655, v + 1.54, END, 0.24)
  for (const u of upper) lintel(m, f, u - 0.67, u + 0.67, 10.42 + 1.55, END, 0.24)
  // pale boards along the tiles
  const VERGE: Paint = { mat: 'paint', tint: '#b9bcbb' }
  coping(
    out,
    f,
    [
      [-0.7, 9.22],
      [5.79, 15.36],
    ],
    0.02,
    0.15,
    0.17,
    VERGE,
  )
  coping(
    out,
    f,
    [
      [5.79, 15.36],
      [L + 0.4, 9.5],
    ],
    0.02,
    0.15,
    0.17,
    VERGE,
  )

  // the ground floor: the open corner, a second niche behind steel posts, then a shop window in a frame of white concrete
  const show = gridAt(
    {
      w: 3.1,
      h: 2.27,
      cols: [
        [
          0.78,
          [
            [1.6, 'show'],
            [0, 'glass'],
          ],
        ],
        [
          0,
          [
            [1.6, 'show'],
            [0, 'glass'],
          ],
        ],
      ],
      frame: BRONZE,
      e: 0.05,
      deep: 0.34,
      side: FRAME,
      sill: SLAB,
      ledge: [0.04, 0.04, 0],
      goods: 'none',
      room: 'dark',
      seed: 31,
    },
    fine,
  )
  skin(out, f, rect(0, -0.5, L, 3.3), LIME, [gap(0.35, FLOOR, DEEP, LID), gap(4.2, FLOOR, 7.7, LID), show(8.17, 0.85)], fine, 0, 0.4)
  fascia(out, f, L, 0, 0, fine)
  f.block(m, 7.74, -0.5, 8.17, 3.3, 0, 0.05, FRAME)
  f.block(m, 11.27, -0.5, L, 3.3, 0, 0.05, FRAME)
  f.block(m, 8.17, LID, 11.27, 3.3, 0, 0.05, FRAME)
  for (const [a, b, c, d] of [
    [0, -0.5, 0.35, EAVE],
    [DEEP, -0.5, 4.2, EAVE],
    [7.7, -0.5, L, EAVE],
    [0, LID, L, EAVE],
  ])
    bump(out, f, a, b, c, d)
  if (!fine) {
    f.panel(m, 0.35, FLOOR, DEEP, LID, 0.02, BLACK)
    f.panel(m, 4.2, FLOOR, 7.7, LID, 0.02, BLACK)
    return
  }
  const g = recess(out, f, 4.2, FLOOR, 7.7, LID, 1.5, INNER, PAVED, LIME)
  g.panel(m, 0, 0, 3.5, LID - FLOOR, 0, INNER)
  out.on(
    g,
    grid(
      {
        w: 3.1,
        h: 1.46,
        cols: [
          [0.78, [[0, 'glass']]],
          [0.78, [[0, 'glass']]],
          [0.78, [[0, 'glass']]],
          [0, [[0, 'glass']]],
        ],
        frame: FRAME,
        e: 0.07,
        deep: 0,
        side: FRAME,
        sill: FRAME,
        ledge: [0.03, 0.04, 0.03],
        room: 'shop',
        seed: 33,
      },
      true,
    ),
    0.1,
    1.3,
    0.04,
  )
  g.panel(m, -0.3, -0.3, 3.8, 3.3, -0.3, BLACK)
  bump(out, g, 0, 0, 3.5, 3)
  for (const u of [5.72, 7.58]) f.block(m, u, FLOOR, u + 0.09, LID, -0.16, -0.07, STEEL)
  letters(out, f, 3.95, 3.55, 6.7, 0.42, 'SALON SILBERKAMM', '#c39f4a', 0.075)
  // a small lamp on each of the outer piers
  for (const u of [0.17, 11.43]) {
    f.block(m, u - 0.05, 2.62, u + 0.05, 2.7, 0, 0.12, STEEL)
    f.block(m, u - 0.06, 2.42, u + 0.06, 2.62, 0.05, 0.17, { mat: 'lacquer', tint: '#cfcdc4' })
  }
  foot(out, f, L, 0.5)
}

/** A point in the plan of the open corner: metres back along Frauenstraße and along Jüdefelderstraße. */
const at = (a: number, b: number): V2 => [B[0] - a * 0.9562 - b * 0.4233, B[1] - a * 0.293 + b * 0.906]

/** Under the house, open to both streets: a dark glass front at its west side, brick with a window at its back. */
function corner(out: Part) {
  const m = out.m,
    plan = [at(0, 0), at(0, DEEP), at(WIDE, DEEP), at(WIDE, 0)],
    flat = (z: number, e = 0): V3[] => [at(e, e), at(e, DEEP - e), at(WIDE - e, DEEP - e), at(WIDE - e, e)].map(([x, y]) => [x, y, Z + z]),
    wall = (p: V2, q: V2, paint: Paint) =>
      m.face([[...p, Z + FLOOR] as V3, [...q, Z + FLOOR] as V3, [...q, Z + LID] as V3, [...p, Z + LID] as V3], paint)
  m.face(flat(FLOOR), PAVED)
  out.hit.face(flat(FLOOR), 'plain')
  m.face(flat(LID).reverse(), LIME)
  prism(
    m,
    [at(0.05, 0.05), at(0.05, DEEP - 0.05), at(WIDE - 0.05, DEEP - 0.05), at(WIDE - 0.05, 0.05)],
    Z + LID + 0.03,
    Z + LID + 0.3,
    BLACK,
    BLACK,
  )
  // the inner sides of the piers
  wall(at(0, 0.35), at(0.92, 0.35), LIME)
  wall(at(0.92, 0.35), at(0.92, 0), LIME)
  wall(at(WIDE, 0), at(WIDE, 0.4), LIME)
  // the glass of the salon
  const w = line(at(WIDE, 0.4), at(WIDE, DEEP), Z + FLOOR),
    n = line(at(WIDE, DEEP), at(0, DEEP), Z + FLOOR),
    H = LID - FLOOR
  out.on(
    w.f,
    grid(
      {
        w: w.L,
        h: H,
        cols: [
          [1.05, [[0, 'glass']]],
          [
            1,
            [
              [2.2, 'leaf'],
              [0, 'glass'],
            ],
          ],
          [0, [[0, 'show']]],
        ],
        frame: STEEL,
        e: 0.07,
        deep: 0,
        side: STEEL,
        sill: STEEL,
        ledge: [0.03, 0.03, 0],
        goods: 'plants',
        room: 'dark',
        hand: 1,
        seed: 41,
      },
      true,
    ),
    0,
    0,
    0,
  )
  bump(out, w.f, 0, 0, w.L, H)
  // brick at the back, with one window
  n.f.panel(m, 0, 0, n.L, H, 0, INNER)
  out.on(
    n.f,
    windows({ w: 1.5, h: 1.45, sashes: [0.5, 0.5], deep: 0.02, side: FRAME, sill: FRAME, e: 0.08, frame: COOL, shutter: '#dddcd7' }, true)(
      1.5,
      1.05,
      0.2,
    ).part,
    1.5,
    1.05,
    0.06,
  )
  bump(out, n.f, 0, 0, n.L, H)
  // no light falls through the house from behind
  new Face(w.f.at(0, 0, -1.6), w.f.n, w.f.t).panel(m, 0.1, -0.3, w.L + 0.4, 3.3, 0, BLACK)
  new Face(n.f.at(0, 0, -0.3), n.f.n, n.f.t).panel(m, -0.4, -0.3, n.L - 0.35, 3.3, 0, BLACK)
  return plan
}

function no41(fine: boolean) {
  const out = house(
    PLANS.n41,
    {
      style: 'town-brick',
      surround: 'none',
      course: 'none',
      base: null,
      dormers: 'none',
      chimneys: 0,
      skylights: 0,
      wall: GABLE,
      roof: { mat: 'roof-tile', tint: '#8a5a47' },
      floors: 3,
      bay: 2.53,
      win: { frame: '#e6e5df', w: 1.35, h: 1.45, sashes: 1, transom: 0, bars: [1, 1], deep: 0.12 },
      eave: 0.7,
      gutter: null,
      verge: 0.12,
      wear: 0.9,
    },
    [
      [A, B],
      [B, C],
    ],
    fine,
  )
  front(out, fine)
  gable(out, fine)
  if (fine) corner(out)
  return out
}

export default landmark({
  title: 'Frauenstraße 41',
  sources: [
    'Geobasis NRW, building models, surface model and aerial picture (dl-de/zero-2-0)',
    'https://www.mapillary.com/app/?pKey=1302814541496611', // August 2025
    'https://www.mapillary.com/app/?pKey=1478215313874018', // February 2026
    'https://www.mapillary.com/app/?pKey=483158954183091', // June 2024
  ],
  at: [208, 134],
  bearing: 180, // the program works in the block's own axes
  z: 57,
  build({ fine }) {
    return bond(new Part().put(no41(fine), [-208, -134, -57]))
  },
})
