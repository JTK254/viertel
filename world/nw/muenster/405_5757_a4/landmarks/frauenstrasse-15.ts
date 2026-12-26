// South side of Frauenstraße: no. 15 with its bands of pale brick and dark wood, the café in no. 14, no. 12 with a row of white dormers.
//
// MEASURED: outlines and roofs from the survey; bands, axes, sills and doors from street photos whose cameras were solved with the
// survey's house corners (Mapillary 2025), about 0.1 to 0.3 m; roof windows and dormers from the aerial picture.
// ASSUMED: the entrance behind the lintel of no. 15, the café behind its windows, the backs. The name of the café is invented.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random, tube } from '../../../../../kit/shapes.ts'
import type { BuildingEdit } from '../../../../../kit/types.ts'
import {
  bond,
  bump,
  chimney,
  clinker,
  compass,
  COOL,
  DARK,
  dormerBox,
  eaves,
  flush,
  foot,
  gap,
  grid,
  gridAt,
  house,
  letters,
  line,
  number,
  oval,
  overhang,
  pipe,
  recess,
  rect,
  roofWindow,
  scratches,
  scrawl,
  skin,
  WHITE,
  whitewash,
  windows,
  ZINC,
} from './fronts.ts'
import { sheet } from './gabled.ts'
import { PLANS } from './plans.ts'

const plain: BuildingEdit = {
    style: 'town-brick',
    surround: 'none',
    course: 'none',
    base: null,
    dormers: 'none',
    chimneys: 0,
    skylights: 0,
    gutter: '#4b4d4e',
  },
  GREY: Paint = { mat: 'concrete', tint: '#8a8984' },
  LIGHT: Paint = { mat: 'concrete', tint: '#cfcfca' }

/** No. 15: bands of windows between boxes of pale brick; the way in lies in a slot between two halves of the house. Over the white board of the
 *  eaves a glazed storey stands in line with the front, under a flat lid. The survey's roof runs through it down to the walls. */
function no15(fine: boolean) {
  const A: V2 = [190.58, 115.18],
    M: V2 = [183.12, 114.13],
    N: V2 = [183.12, 114.34],
    B: V2 = [178.95, 114.42],
    Z = 56.22,
    EAVE = 10.55,
    TAN = 0.934,
    LID = 13.45, // as high as the surface model has it, all along the front
    PALE: Paint = flush('#ab9d90'),
    TILE: Paint = { mat: 'roof-tile', tint: '#70523f' },
    WOOD: Paint = { mat: 'wood', tint: '#40342e' },
    PIER: Paint = { mat: 'wood', tint: '#75685f' },
    // the slope in front begins behind that storey: its lower corners move up the roof
    back = 1.3,
    out = house(
      {
        ...PLANS.s15,
        roofs: PLANS.s15.roofs.map(r =>
          r.map(l =>
            l.map((v, i) => {
              const front = l[i - (i % 3) + 1] > 11400 // centimetres
              return front ? v + back * [13.94, -99.02, TAN * 100][i % 3] : v
            }),
          ),
        ),
      },
      {
        ...plain,
        wall: PALE,
        roof: TILE,
        floors: 3,
        bay: 2.79,
        win: { frame: '#4a3d35', w: 2, h: 1.3, sashes: 2, transom: 0, bars: [1, 1], deep: 0.12 },
        eave: 0.3,
        verge: 0.05,
        wear: 0.9,
      },
      [
        [A, M],
        [N, B],
      ],
      fine,
    ),
    m = out.m,
    east = line(A, M, Z),
    west = line(N, B, Z),
    { f } = east,
    CUT = 6.3, // the slot begins here, seen from the east end
    bands: [number, number][] = [
      [3.2, 4.6],
      [5.9, 7.25],
      [8.5, 9.85],
    ],
    strip = (w: number, seed: number) =>
      grid(
        {
          w,
          h: 1.36,
          cols:
            w > 5
              ? [
                  [0.42, [[0, 'solid']]],
                  [1.55, [[0, 'glass']]],
                  [1.55, [[0, 'glass']]],
                  [0.8, [[0, 'solid']]],
                  [1.5, [[0, 'glass']]],
                  [0, [[0, 'solid']]],
                ]
              : [
                  [0.3, [[0, 'solid']]],
                  [1.4, [[0, 'glass']]],
                  [0.7, [[0, 'solid']]],
                  [1.4, [[0, 'glass']]],
                  [0, [[0, 'solid']]],
                ],
          frame: WOOD,
          fill: PIER,
          e: 0.075,
          deep: 0.02,
          side: PIER,
          sill: ZINC,
          ledge: [0.02, 0.03, 0],
          room: 'home',
          seed,
        },
        fine,
      )
  for (const [w, u0, u1, k] of [
    [east.f, 0, CUT, 0],
    [west.f, 0, west.L, 1],
  ] as const) {
    // the wall behind, then the boxes of brick a hand in front of it
    skin(out, w, rect(u0, -0.6, u1, EAVE), { mat: 'wood', tint: '#53473f' }, [], fine, 0, 0)
    for (const [v0, v1] of [
      [1.6, 3.2],
      [4.6, 5.9],
      [7.25, 8.5],
      [9.85, EAVE],
    ]) {
      w.block(m, u0, v0, u1, v1, 0, 0.24, PALE)
      if (!fine || v1 === EAVE) continue
      w.block(m, u0 - 0.01, v1, u1 + 0.01, v1 + 0.035, 0, 0.27, { mat: 'metal', tint: '#4a4644' })
      out.stain('ledge', w, u0, v0 + 0.25, u1, v1, 0.5, 0.245)
    }
    bands.forEach(([v0], i) => out.on(w, strip(u1 - u0, 15 + i * 3 + k), u0, v0 + 0.03, 0.12))
    // white plinth, dark windows of the basement
    w.block(m, u0, -0.6, u1, 1.0, 0, 0.12, { mat: 'plaster', tint: '#d6d7d5' })
    w.panel(m, u0, 1.0, u1, 1.6, 0.012, { mat: 'paint', tint: '#312a27' })
    if (fine)
      for (const [a, b] of k
        ? [
            [0.5, 1.8],
            [2.4, 3.7],
          ]
        : [
            [0.6, 2],
            [2.3, 3.7],
            [4.4, 5.8],
          ])
        out.panes.add(
          w,
          a,
          1.06,
          b,
          1.54,
          0.02,
          { w: 1.4, h: 0.5, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: '#3d3531', fw: 0.05, deep: 0, arch: 0, room: 'dark' },
          a / 7,
        )
    bump(out, w, u0, -0.6, u1, EAVE)
  }
  // the slot: a pale lintel over the door, above it white fields and the windows of the stairs
  const g = recess(out, f, CUT, -0.6, east.L, 3.0, 1.3, PALE, GREY, LIGHT)
  if (fine)
    out.on(
      g,
      grid(
        {
          w: east.L - CUT,
          h: 2.45,
          cols: [
            [0.3, [[0, 'glass']]],
            [0, [[0, 'leaf']]],
          ],
          frame: WOOD,
          deep: 0,
          side: WOOD,
          room: 'hall',
          seed: 15,
        },
        fine,
      ),
      0,
      1.1,
      0.05,
    )
  else g.panel(m, 0, 1, east.L - CUT, 3.6, 0.02, WOOD)
  g.block(m, 0, 0, east.L - CUT, 1.1, 0, 0.75, GREY)
  g.block(m, 0, 0, east.L - CUT, 0.95, 0.75, 1.02, GREY)
  bump(out, g, 0, 0, east.L - CUT, 3.6)
  f.block(m, CUT - 0.55, 3.0, east.L + 0.2, 3.3, 0, 0.5, LIGHT)
  skin(
    out,
    f,
    rect(CUT, 3.3, east.L, EAVE),
    { mat: 'plaster', tint: '#dfe1e0' },
    [4.35, 7.0].map(v =>
      gridAt({ w: 0.95, h: 1.0, cols: [[0, [[0, 'glass']]]], frame: WOOD, deep: 0.08, side: WOOD, room: 'hall', seed: 150 }, fine)(
        CUT + 0.14,
        v,
      ),
    ),
    fine,
    0,
    0,
  )
  bump(out, f, CUT, 3, east.L, EAVE)
  // the board of the eaves, a hand under the glass
  const BOARD: Paint = { mat: 'plaster', tint: '#dedfdb' },
    RIM: Paint = { mat: 'metal', tint: '#54585b' },
    FRAME: Paint = { mat: 'paint', tint: '#b9bcb9' },
    STAIRS = [4.78, 7.98] as const // the part over the stairs, from the east end
  for (const [w, u0, u1] of [
    [f, 0, CUT],
    [west.f, 0, west.L],
  ] as const)
    w.block(m, u0, EAVE, u1, EAVE + 0.32, 0, 0.7, BOARD)
  // glass from board to lid. Both ends of the front keep their strip of tiles
  for (const [w, u0, u1, seed] of [
    [f, 1.3, STAIRS[0], 51],
    [west.f, 0.52, 2.8, 52],
  ] as const) {
    const h = LID - 0.14 - EAVE - 0.32
    out.on(
      w,
      grid(
        {
          w: u1 - u0,
          h,
          cols:
            seed === 51
              ? [
                  [1.12, [[0, 'glass']]],
                  [1.12, [[0, 'glass']]],
                  [0, [[0, 'solid']]],
                ]
              : [
                  [0, [[0, 'glass']]],
                  [0, [[0, 'glass']]],
                ],
          frame: FRAME,
          fill: RIM,
          e: 0.05,
          deep: 0.02,
          side: FRAME,
          room: 'home',
          seed,
        },
        fine,
      ),
      u0,
      EAVE + 0.32,
      0.15,
    )
  }
  for (const [w, u0, u1] of [
    [f, 1.05, east.L + 0.05],
    [west.f, -0.05, 3.02],
  ] as const) {
    w.block(m, u0, LID - 0.14, u1, LID, -1.75, 0.38, RIM)
    // its ends
    const u = w === f ? u0 + 0.25 : u1 - 0.22,
      side = [w.at(u, EAVE + 0.3, 0.13), w.at(u, LID - 0.1, 0.13), w.at(u, LID - 0.1, -1.7), w.at(u, EAVE + 1.3, 0.05)]
    m.face(w === f ? side : side.reverse(), RIM)
  }
  // over the stairs it is higher: panes that lean back, and a lid of its own
  {
    const [u0, u1] = STAIRS,
      top = 15.68,
      at = (u: number, v: number, d: number) => f.at(u, v, d)
    f.panel(m, u0, EAVE + 0.32, u1, LID, 0.14, RIM)
    m.face([at(u0, LID, 0), at(u1, LID, 0), at(u1, top - 0.3, -1.1), at(u0, top - 0.3, -1.1)], RIM)
    f.block(m, u0 - 0.06, top - 0.32, u1 + 0.06, top, -3.9, -1.02, { mat: 'metal', tint: '#84878a' })
    for (const [u, turn] of [
      [u0, false],
      [u1, true],
    ] as const) {
      const ring = [at(u, LID - 0.1, 0), at(u, top - 0.3, -1.1), at(u, top - 0.3, -3.9), at(u, LID - 0.1, -1.7)]
      m.face(turn ? ring.reverse() : ring, RIM)
    }
    if (fine) {
      const slope = new Face(at(u0, LID + 0.05, 0), [f.n[0] * 0.87, f.n[1] * 0.87, 0.493], f.t)
      for (let i = 0; i < 3; i++)
        out.panes.add(
          slope,
          0.12 + i * 1.02,
          0.1,
          0.12 + i * 1.02 + 0.92,
          2.02,
          0.03,
          { w: 0.92, h: 1.92, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: '#b9bcb9', fw: 0.045, deep: 0, arch: 0, room: 'hall' },
          i / 3,
        )
    }
  }
  // the strips of tiles beside the lid, with a wall under them and a board that closes their outer end
  for (const [w, u0, u1, v0, v1] of [
    [f, 0, 1.28, 11.94, 11.99],
    [west.f, 2.82, west.L, 11.76, 11.62],
  ] as const) {
    sheet(
      out,
      [w.at(u0, v0 - 0.62 * TAN, 0.62), w.at(u1, v1 - 0.62 * TAN, 0.62), w.at(u1, v1 + 1.5 * TAN, -1.5), w.at(u0, v0 + 1.5 * TAN, -1.5)],
      0.07,
      TILE,
      RIM,
    )
    w.panel(m, u0, EAVE + 0.3, u1, Math.min(v0, v1) - 0.06, 0.02, RIM)
    const [u, v] = w === f ? [u0, v0] : [u1, v1],
      end = [w.at(u, EAVE + 0.3, 0.02), w.at(u, EAVE + 0.3, 0.6), w.at(u, v - 0.6 * TAN - 0.03, 0.6), w.at(u, v - 0.05, 0.02)]
    for (const ring of [end, [...end].reverse()]) m.face(ring, BOARD)
  }
  chimney(out, 190.5, 109, Z + 15.6, Z + 18, 0.6, 0.9, 0.1, clinker('#6b4a3c'), fine ? 2 : 0)
  if (!fine) return out
  roofWindow(out, f, 1.7, 3.05, 12.05, TAN, 0.52, 0.8)
  number(out, f, CUT - 0.35, 2.85, '15', 0.26)
  // two grey cabinets of the telephone company in front of the plinth
  const a = Math.atan2(west.f.t[1], west.f.t[0])
  for (const [u, w, h] of [
    [2.55, 0.75, 1.25],
    [3.45, 0.95, 1.1],
  ]) {
    const [x, y] = west.f.at(u, 0, 0.42)
    box(m, [x, y, Z + 0.4], w, 0.36, h, a, { mat: 'paint', tint: '#a3a7a6' })
    box(m, [x, y, Z + 0.4 + h], w + 0.05, 0.42, 0.05, a, { mat: 'paint', tint: '#8f9392' })
    west.f.block(m, u - 0.006, 0.55, u + 0.006, 0.35 + h, 0.6, 0.605, DARK)
    // scribbles that nobody wipes off, thin and in rows, the odd one across them
    const q = random(`${u} cabinet`)
    for (let k = 0; k < 15; k++) {
      const up = k % 5 === 4,
        l = up ? q.range(0.18, 0.34) : q.range(0.1, 0.34) * w
      scrawl(
        m,
        west.f,
        [u + w * (up ? q.range(-0.36, 0.36) : q.range(-0.42, 0.1)), 0.5 + (h - 0.2) * (up ? q.range(0, 0.6) : (k + q()) / 15)],
        l,
        q.range(0.045, 0.1) * (k % 4 ? 1 : 1.5),
        up ? q.range(1.35, 1.75) : q.range(-0.12, 0.16),
        q.range(0.006, 0.014),
        0.603 + k * 0.0006,
        q.pick(['#2b2d30', '#3b3d41', '#2b2d30', '#6d7072', '#7d2f33']),
      )
    }
    // paper, some of it half torn off
    for (const [x, v, a, b, tint] of [
      [0.27, 0.98, 0.1, 0.13, '#cfcdc4'],
      [0.29, 1.08, 0.06, 0.05, '#8f948f'],
      [-0.33, 1.05, 0.07, 0.1, '#c5b9a2'],
      [0.05, 0.86, 0.05, 0.07, '#d3d0c8'],
    ] as const)
      west.f.panel(m, u + x * w, v, u + x * w + a, v + b, 0.61, { mat: 'plain', tint })
  }
  foot(out, f, CUT, 0.4)
  return out
}

/** No. 14: brown brick over a grey beam, below it a café between white-washed piers. */
function no14(fine: boolean) {
  const A: V2 = [202.35, 116.93],
    B: V2 = [190.58, 115.18],
    Z = 56.6,
    EAVE = 9.85,
    { f, L } = line(A, B, Z),
    BRICK: Paint = flush('#a18780'),
    PAINTED: Paint = { mat: 'plaster', tint: '#dcdedd' },
    out = house(
      PLANS.s14,
      {
        ...plain,
        wall: BRICK,
        roof: { mat: 'roof-tile', tint: '#9a5638' },
        floors: 3,
        bay: 2.67,
        win: { frame: '#e6e5df', w: 1.1, h: 1.35, sashes: 1, transom: 0, bars: [1, 1], deep: 0.14 },
        eave: 0.8,
        verge: 0.05,
        gutter: null,
        wear: 1,
      },
      [[A, B]],
      fine,
    ),
    m = out.m,
    one = windows(
      {
        w: 1.1,
        h: 1.35,
        sashes: [1],
        deep: 0.09,
        side: BRICK,
        sill: clinker('#6f534d', true),
        ledge: [0.03, 0.06, 0.04],
        frame: COOL,
        e: 0.095,
      },
      fine,
    ),
    two = windows(
      {
        w: 1.7,
        h: 1.35,
        sashes: [0.5, 0.5],
        deep: 0.09,
        side: BRICK,
        sill: clinker('#6f534d', true),
        ledge: [0.03, 0.06, 0.04],
        frame: COOL,
        e: 0.095,
      },
      fine,
    )
  skin(
    out,
    f,
    rect(0, 3.42, L, EAVE),
    BRICK,
    [4.3, 6.95].flatMap((v, k) => [one(1.9, v, k ? 0.4 : 0), one(4.5, v), one(7.1, v, k ? 0 : 0.2), two(10.1, v)]),
    fine,
    0,
    0.5,
  )
  skin(
    out,
    f,
    rect(0, -0.5, L, 2.85),
    PAINTED,
    [
      gridAt(
        {
          w: 4.7,
          h: 1.98,
          cols: [
            [0, [[0, 'show']]],
            [0, [[0, 'show']]],
            [0, [[0, 'show']]],
          ],
          frame: WHITE,
          e: 0.08,
          deep: 0.16,
          side: PAINTED,
          sill: LIGHT,
          ledge: [0.08, 0.06, 0.02],
          goods: 'food',
          lamps: true,
          behind: [{ print: [0.2, 0.82, 0.55] }, null, { sheets: [1, 2, 0.3, 0.8] }],
          stage: 0.9,
          seed: 14,
        },
        fine,
      )(0.2, 0.68),
      gap(5.4, -0.2, 7.9, 2.75),
      gridAt(
        {
          w: 1.6,
          h: 2.4,
          cols: [
            [0, [[0, 'leaf']]],
            [0.5, [[0, 'glass']]],
          ],
          frame: WHITE,
          e: 0.08,
          deep: 0.18,
          side: PAINTED,
          sill: LIGHT,
          room: 'shop',
          seed: 141,
        },
        fine,
      )(9.4, 0.28),
    ],
    fine,
    0,
    0.35,
  )
  f.block(m, 0, 2.85, L, 3.42, -0.1, 0.1, GREY)
  if (fine) out.stain('ledge', f, 0, 2.85, L, 3.42, 0.5, 0.105)
  for (const [a, b, c, d] of [
    [0, -0.5, 5.4, EAVE],
    [7.9, -0.5, L, EAVE],
    [5.4, 2.75, 7.9, EAVE],
  ])
    bump(out, f, a, b, c, d)
  const g = recess(out, f, 5.4, -0.2, 7.9, 2.75, 1.4, PAINTED, GREY, LIGHT)
  if (fine)
    out.on(
      g,
      grid(
        {
          w: 2.5,
          h: 2.6,
          cols: [
            [
              0,
              [
                [0.5, 'solid'],
                [0, 'glass'],
              ],
            ],
            [1.0, [[0, 'leaf']]],
            [0.5, [[0, 'glass']]],
          ],
          frame: WHITE,
          deep: 0,
          side: WHITE,
          room: 'shop',
          seed: 142,
        },
        fine,
      ),
      0,
      0.3,
      0.06,
    )
  else g.panel(m, 0, 0.3, 2.5, 2.9, 0.02, { mat: 'plain', tint: '#8d9493' })
  g.block(m, 0, 0, 2.5, 0.32, 0, 0.95, GREY)
  bump(out, g, 0, 0, 2.5, 2.9)
  overhang(
    out,
    [A, B],
    Z + EAVE,
    0.8,
    1.11,
    { mat: 'paint', tint: '#53565c' },
    fine,
    { mat: 'paint', tint: '#43464b' },
    { mat: 'paint', tint: '#3b3f43' },
  )
  if (!fine) return out
  // brick shows through the white paint of the piers
  for (const [u0, v0, u1, v1] of [
    [0, 0, 0.2, 2.85],
    [0.2, 0, 4.9, 0.6],
    [4.9, 0, 5.4, 2.85],
    [7.9, 0, 9.4, 2.85],
    [11, 0, L, 2.85],
  ])
    whitewash(out, f, u0, v0, u1, v1)
  // the café's round sign on a white arm, letters on the beam, a lamp in the way in
  const SIGN: Paint = { mat: 'paint', tint: '#e8e8e4' }
  f.block(m, 3.075, 3.06, 3.125, 3.5, 0.06, 0.13, SIGN)
  f.block(m, 3.085, 3.265, 3.115, 3.295, 0.1, 0.46, SIGN)
  oval(out, f, 3.1, 3.28, 0.72, 0.55, 0.55, 0.06, SIGN)
  for (const s of [-1, 1])
    out.signs.push({
      text: 'Die Bohne',
      at: f.at(3.1 + s * 0.036, 3.28, 0.72),
      bearing: (compass(f) - s * 90 + 360) % 360,
      w: 0.44,
      h: 0.12,
      kind: 'letters',
      fg: '#5a3b2a',
    })
  letters(out, f, 6.65, 3.13, 1.6, 0.26, 'Die Bohne', '#4a3a31', 0.11)
  number(out, f, 8.5, 2.3, '14')
  f.block(m, 11.3, 3.02, 11.6, 3.28, 0.1, 0.16, { mat: 'metal', tint: '#b9bab6' })
  lathe(
    m,
    f.at(6.6, 2.35, -0.6),
    [
      [0, 0],
      [0.12, 0.04],
      [0.15, 0.14],
      [0.05, 0.28],
      [0.02, 0.4],
    ],
    10,
    { mat: 'lacquer', tint: '#dbd7ca' },
  )
  for (const [u, s] of [
    [2.4, 2.4],
    [5.6, 2.3],
  ])
    roofWindow(out, f, L - u - 0.6, s, 9.87, 1.1, 0.8, 1.2)
  pipe(out, f, L - 0.12, EAVE - 0.95, -0.05, 0.85, ZINC)
  foot(out, f, L, 0.6)
  return out
}

/** No. 12: four floors of red brick; the uppermost is a white band of windows behind the gutter. */
function no12(fine: boolean) {
  const A: V2 = [215.36, 120.39],
    B: V2 = [202.35, 116.93],
    Z = 56.55,
    MAIN = 9.3,
    { f, L } = line(A, B, Z),
    BRICK: Paint = clinker('#936964'),
    out = house(
      PLANS.s12,
      {
        ...plain,
        wall: BRICK,
        roof: { mat: 'roof-tile', tint: '#ab5a3b' },
        floors: 4,
        bay: 2.7,
        win: { frame: '#e6e5df', w: 1.3, h: 1.4, sashes: 1, transom: 0, bars: [1, 1], deep: 0.14 },
        eave: 0.12,
        verge: 0.05,
        gutter: null,
        wear: 0.9,
      },
      [[A, B]],
      fine,
    ),
    m = out.m,
    base = {
      deep: 0.09,
      side: BRICK,
      sill: clinker('#6e4b46', true),
      ledge: [0.03, 0.06, 0.04] as [number, number, number],
      frame: COOL,
      e: 0.11,
    },
    a = windows({ ...base, w: 1.25, h: 1.4, sashes: [1] }, fine),
    b = windows({ ...base, w: 1.9, h: 1.4, sashes: [0.5, 0.5] }, fine),
    stair = windows({ ...base, w: 1.0, h: 1.28, sashes: [1], room: 'hall' }, fine)
  skin(
    out,
    f,
    rect(0, -0.5, L, MAIN),
    BRICK,
    [
      ...[2.15, 4.95, 7.6].flatMap((v, k) => [a(1.8, v, k === 1 ? 0.35 : 0), a(7.6, v), b(11.35, v, k === 2 ? 0.45 : 0)]),
      stair(4.8, 3.9),
      stair(4.8, 6.65),
      gap(2.95, -0.2, 5.25, 2.48),
    ],
    fine,
    0,
    0.5,
  )
  bump(out, f, 0, -0.5, 2.95, MAIN)
  bump(out, f, 5.25, -0.5, L, MAIN)
  bump(out, f, 2.95, 2.48, 5.25, MAIN)
  // the way in: a frame of granite, a field of grey metal, a white door with letter boxes in it
  const GRANITE: Paint = { mat: 'stone', tint: '#7f7f7d' },
    g = recess(out, f, 2.95, -0.2, 5.25, 2.48, 0.5, GRANITE, GRANITE)
  g.panel(m, 0, 0, 1.25, 2.68, 0.02, { mat: 'metal', tint: '#5d646a' })
  if (fine) {
    out.on(
      g,
      grid(
        {
          w: 1.05,
          h: 2.46,
          cols: [[0, [[0, 'wood']]]],
          frame: WHITE,
          door: { mat: 'paint', tint: '#dddeda' },
          leaf: 'flat',
          deep: 0,
          side: WHITE,
          room: 'hall',
          hand: -1,
          seed: 12,
        },
        fine,
      ),
      1.25,
      0.18,
      0.06,
    )
    for (let i = 0; i < 6; i++)
      for (const c of [0, 1])
        g.block(m, 1.52 + c * 0.29, 0.62 + i * 0.27, 1.77 + c * 0.29, 0.84 + i * 0.27, 0.04, 0.065, { mat: 'metal', tint: '#c4c6c4' })
    for (const [u0, u1] of [
      [2.72, 2.95],
      [5.25, 5.48],
    ])
      f.block(m, u0, -0.5, u1, 2.48, 0, 0.05, GRANITE)
    f.block(m, 2.6, 2.48, 5.6, 2.6, 0, 0.42, GRANITE)
    scrawl(m, g, [0.62, 1.52], 0.2, 0.13, 0.1, 0.014, 0.028, '#a9aeb0')
    scrawl(m, g, [0.55, 1.2], 0.36, 0.09, 0.02, 0.012, 0.029, '#a3a8aa')
  } else g.panel(m, 1.25, 0.18, 2.3, 2.6, 0.03, WHITE)
  g.block(m, 0, 0, 2.3, 0.18, 0, 0.85, GRANITE)
  bump(out, g, 0, 0, 2.3, 2.7)
  // gutter, and behind it the white storey
  eaves(out, [A, B], 0.71, Z + MAIN - 0.2, { mat: 'paint', tint: '#e2e3e2' }, fine, 0.12)
  f.block(m, 0, MAIN - 0.08, L, MAIN - 0.02, -0.4, 0.73, { mat: 'metal', tint: '#7b8083' })
  const TOPS: Paint = { mat: 'paint', tint: '#dedfdb' },
    top = windows({ w: 1.5, h: 1.3, sashes: [0.5, 0.5], deep: 0.05, side: TOPS, sill: ZINC, e: 0.085 }, fine)
  skin(
    out,
    f,
    rect(0.35, MAIN - 0.1, L - 0.35, 11.6),
    TOPS,
    [1.8, 4.5, 7.2, 9.6, 11.75].map((u, i) => top(u, 9.75, i % 3 === 1 ? 0.4 : 0)),
    fine,
    -0.35,
    0.3,
  )
  for (const [u0, u1] of [
    [0, 0.35],
    [L - 0.35, L],
  ])
    skin(out, f, rect(u0, MAIN - 0.1, u1, 11.65), BRICK, [], fine, 0, 0)
  // the flat edge of the roof above it, dark, a hand further out
  f.block(m, 0, 11.58, L, 11.8, -0.42, 0.14, { mat: 'paint', tint: '#4a4d50' })
  if (!fine) return out
  sidewalls(out, f, L)
  tube(m, [f.at(0, MAIN - 0.06, 0.78), f.at(L, MAIN - 0.06, 0.78)], 0.065, 8, { mat: 'paint', tint: '#3f4245' }, true)
  number(out, f, 5.85, 2.25, '12')
  // beside the door the brick is covered with scratches
  const q = random('scratches')
  scratches(
    m,
    f,
    Array.from({ length: 46 }, (_, i) =>
      i < 26
        ? ([
            5.72 + q() * 0.95,
            1.95 - i * 0.026 + q.range(-0.05, 0.05),
            q.pick([0.75, 2.3]) + q.range(-0.25, 0.25),
            q.range(0.07, 0.2),
          ] as const)
        : ([q.range(6.6, 8.3), q.range(1.35, 1.75), q.pick([1.5, 1.5, 0.05]) + q.range(-0.22, 0.22), q.range(0.12, 0.42)] as const),
    ),
    '#a48a84',
  )
  pipe(out, f, 0.14, MAIN - 0.1, 0, 0.78, ZINC)
  for (const u of [1.95, 2.75, 6.7]) roofWindow(out, f, u, 1.6, 11.7, 0.9, 0.62, 0.95)
  foot(out, f, L, 0.7)
  return out
}
/** The short flanks at both ends of the white band, which stands a little behind the wall. */
function sidewalls(out: Part, f: ReturnType<typeof line>['f'], L: number) {
  const m = out.m,
    p: Paint = clinker('#936964')
  m.face([f.at(0.35, 9.2, 0), f.at(0.35, 9.2, -0.35), f.at(0.35, 11.65, -0.35), f.at(0.35, 11.65, 0)], p)
  m.face([f.at(L - 0.35, 9.2, -0.35), f.at(L - 0.35, 9.2, 0), f.at(L - 0.35, 11.65, 0), f.at(L - 0.35, 11.65, -0.35)], p)
}

export default landmark({
  title: 'Frauenstraße 12 to 15',
  sources: [
    'Geobasis NRW, building models, surface model and aerial picture (dl-de/zero-2-0)',
    'https://www.mapillary.com/app/?pKey=1302814541496611',
    'https://www.mapillary.com/app/?pKey=1060322176091775',
  ],
  at: [198, 114],
  bearing: 180, // the program works in the block's own axes
  z: 57,
  build({ fine }) {
    const out = new Part()
    for (const part of [no15(fine), no14(fine), no12(fine)]) out.put(part, [-198, -114, -57])
    return bond(out)
  },
})
