// The corner of Schlossplatz and Frauenstraße: no. 28 with its concrete frame, loggias and corner balconies, and no. 30 beside it.
//
// MEASURED: outlines, eaves and roofs from the survey. West front, corner and window axes from photos whose cameras were solved with the
// survey's house corners (KartaView 2021, Mapillary 2025), about 0.1 m. ASSUMED: rooms and goods behind the glass, the yard side.
// The names on the shops are invented.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, tube } from '../../../../../kit/shapes.ts'
import {
  bond,
  bump,
  chimney,
  clinker,
  DARK,
  dormerBox,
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
  REVEAL,
  roofWindow,
  skin,
  WHITE,
  windows,
  ZINC,
  type Grid,
  flame,
} from './fronts.ts'
import { PLANS } from './plans.ts'

const BRICK: Paint = clinker('#4a2c2e'),
  // the side on Schlossplatz never sees the morning sun: there the same stones look brown, not purple
  SHADE: Paint = clinker('#7a4c3c'),
  CREAM: Paint = { mat: 'plaster', tint: '#d9cdb0' },
  FRAME: Paint = { mat: 'concrete', tint: '#bfb299' },
  RED: Paint = { mat: 'paint', tint: '#9c4438' },
  STONE: Paint = { mat: 'concrete', tint: '#5a5957' },
  BLACK: Paint = { mat: 'paint', tint: '#232425' },
  SLAT: Paint = { mat: 'paint', tint: '#3d3e40' }

function no28(fine: boolean) {
  const NW: V2 = [54.12, 149.06],
    SW: V2 = [54.86, 131.53],
    SE: V2 = [75.27, 131],
    Z = 57.41,
    EAVE = 12.21,
    out = house(
      PLANS.n28,
      {
        style: 'town-brick',
        wall: BRICK,
        roof: { mat: 'roof-tile', tint: '#a85435' },
        floors: 4,
        bay: 2.99,
        surround: 'none',
        trim: CREAM,
        base: null,
        win: { w: 1.3, h: 1.45, frame: '#e6e5df', arch: 0, sashes: 2, bars: [1, 1], transom: 0, deep: 0.13 },
        course: 'none',
        dormers: 'none',
        chimneys: 0,
        skylights: 0,
        gutter: '#4b4c4d',
        wear: 0.9,
      },
      [
        [NW, SW],
        [SW, SE],
      ],
      fine,
    ),
    m = out.m,
    CUT = 1.9, // the corner is cut out so far along Frauenstraße
    IN = 1.55 // and so far along Schlossplatz

  // ---- the front on Schlossplatz: wide bays with windows, narrow ones with a loggia on every other floor
  const { f: w, L: LW } = line(NW, SW, Z),
    END = LW - IN,
    wide: V2[] = [
      [0.2, 2.52],
      [4.4, 6.9],
      [8.72, 11.22],
      [13.1, 15.7],
    ],
    narrow: V2[] = [
      [2.52, 4.4],
      [6.9, 8.72],
      [11.22, 13.1],
    ],
    rows = [
      [3.8, 4.7, 6.15, 6.62],
      [6.62, 7.55, 9, 9.5],
      [9.5, 10.4, 11.85, EAVE],
    ],
    look = (width: number) =>
      windows(
        {
          w: width,
          h: 1.45,
          sashes: [0.5, 0.5],
          deep: 0.1,
          side: WHITE,
          sill: DARK,
          ledge: [0.03, 0.03, 0.02],
          shutter: '#57514e',
          e: 0.085,
        },
        fine,
      ),
    kinds = wide.map(([a, b]) => look(b - a)),
    shut = [
      [0, 0, 0.62, 0],
      [0.97, 0, 0, 0],
      [0.8, 0.55, 0, 0.45],
    ]
  skin(out, w, rect(0, 3.8, 0.2, EAVE), FRAME, [], fine, 0, 0)
  skin(out, w, rect(15.7, 3.8, END, EAVE), FRAME, [], fine, 0, 0.3)
  rows.forEach(([z0, sill, head, z1], k) => {
    skin(out, w, rect(0.2, head, 15.7, z1), FRAME, [], fine, 0, 0.35)
    wide.forEach(([a, b], i) => {
      skin(out, w, rect(a, z0, b, sill), SHADE, [], fine, -0.012, 0.35)
      const o = kinds[i]((a + b) / 2, sill, shut[k][i])
      out.on(w, o.part, o.u, o.v)
    })
    narrow.forEach(([a, b], i) => {
      if ((i + k) % 2 === 0) return skin(out, w, rect(a, z0, b, head), SHADE, [], fine, -0.012, 0.3)
      // a loggia: plaster inside, a red sheet for a railing
      const [c, d] = [a + 0.3, b - 0.32]
      skin(out, w, rect(a, z0, c, head), FRAME, [], fine, 0, 0)
      skin(out, w, rect(d, z0, b, head), FRAME, [], fine, 0, 0)
      if (fine) {
        const g = recess(out, w, c, z0, d, head, 1.25, CREAM, STONE)
        out.on(
          g,
          grid(
            { w: d - c - 0.1, h: 2.05, cols: [[0, [[0, 'leaf']]]], frame: WHITE, deep: 0, side: CREAM, room: 'home', seed: i + k },
            fine,
          ),
          0.05,
          0.02,
          0.05,
        )
      } else w.panel(m, c, z0, d, head, 0.02, { mat: 'plaster', tint: '#8f8470' })
      w.block(m, c, z0 + 0.06, d, z0 + 0.8, -0.05, 0.02, RED)
      if (!fine) return
      w.block(m, c, z0 + 0.98, d, z0 + 1.03, -0.05, 0.02, DARK)
      for (const u of [c, d - 0.04]) w.block(m, u, z0, u + 0.04, z0 + 1, -0.05, 0.02, WHITE)
    })
  })
  // shops down to the ground between plaster piers
  const pane = (width: number, goods: Grid['goods'], seed: number): Grid => ({
    w: width,
    h: 2.95,
    cols: [
      [
        0,
        [
          [0.16, 'solid'],
          [0, 'show'],
        ],
      ],
    ],
    frame: BLACK,
    fill: BLACK,
    e: 0.07,
    deep: 0.14,
    side: CREAM,
    goods,
    stage: 1.6,
    wall: '#4a4340',
    ...(goods === 'stoves' && { flames: '#a8342b', behind: [{ print: [0.42, 0.8, 0.46] as const }] }),
    seed,
  })
  const shops: V2[] = [
    [0.22, 2.5],
    [2.9, 4.02],
    [4.4, 6.86],
    [7.25, 8.38],
    [8.72, 11.3],
    [11.62, 12.78],
    [13.1, 15.72],
  ]
  skin(
    out,
    w,
    [...rect(0, -0.4, END, 3.8)],
    CREAM,
    shops.map(([a, b], i) => gridAt(pane(b - a, i % 2 ? 'none' : 'stoves', i + 3), fine)(a, 0.2)),
    fine,
    0.02,
    0.4,
  )
  bump(out, w, 0, -0.4, END, EAVE)

  // ---- the open corner: a way in below, a balcony on every floor above
  const { f: s, L } = line(SW, SE, Z),
    back = line([NW[0] + ((SW[0] - NW[0]) * END) / LW, NW[1] + ((SW[1] - NW[1]) * END) / LW], [SW[0] + CUT + 0.05, SW[1] + IN - 0.06], Z),
    inner = line([SW[0] + CUT + 0.05, SW[1] + IN - 0.06], [SW[0] + CUT, SW[1] - 0.05], Z),
    B = back.L,
    I = inner.L
  skin(out, back.f, rect(0, 3.2, B, EAVE), CREAM, [], fine, 0, 0)
  skin(out, inner.f, rect(0, 3.2, I, EAVE), SHADE, [], fine, 0, 0)
  bump(out, back.f, 0, -0.4, B, EAVE)
  bump(out, inner.f, 0, -0.4, I, EAVE)
  if (fine) {
    const door = grid({ w: 0.92, h: 2.2, cols: [[0, [[0, 'leaf']]]], frame: WHITE, deep: 0, side: WHITE, room: 'home', seed: 5 }, fine)
    for (const [z0] of rows) out.on(back.f, door, B - 1.05, z0 + 0.08, 0.06)
    // the way into the shop: a dark wall with a glow of embers, and a glass door at a right angle to it
    skin(out, back.f, rect(0, -0.4, B, 3.2), BLACK, [], fine, 0, 0)
    letters(out, back.f, B / 2 - 0.1, 2.45, 1.5, 0.3, 'Ofenstube', '#ddd8cc', 0.03)
    for (const [k, h, d, tint] of [
      [1, 1.55, 0.012, '#a8391c'],
      [0.78, 1.12, 0.022, '#dd7d22'],
      [0.52, 0.66, 0.032, '#f0c456'],
    ] as const)
      flame(m, back.f, B * 0.16 + (1 - k) * 0.3, 0.12, 1.15 * k, h, d, { mat: 'plain', tint }, 0.02)
    out.on(
      inner.f,
      grid(
        {
          w: I - 0.1,
          h: 3.0,
          cols: [
            [0.16, [[0, 'solid']]],
            [
              0,
              [
                [2.2, 'leaf'],
                [0, 'glass'],
              ],
            ],
            [0.16, [[0, 'solid']]],
          ],
          frame: BLACK,
          fill: BLACK,
          deep: 0,
          side: BLACK,
          seed: 9,
        },
        fine,
      ),
      0.05,
      0.16,
      0.06,
    )
    skin(out, inner.f, rect(0, -0.4, I, 3.2), BLACK, [], fine, 0, 0)
  } else {
    skin(out, back.f, rect(0, -0.4, B, 3.2), BLACK, [], fine, 0, 0)
    skin(out, inner.f, rect(0, -0.4, I, 3.2), BLACK, [], fine, 0, 0)
  }
  // floor slabs from the corner of the plot back into the cut-out
  const plate = (z0: number, z1: number, over: number, p: Paint) => {
    const q: V2[] = [
        [w.at(END, 0, over)[0], w.at(END, 0, over)[1]],
        [w.at(LW, 0, over)[0], s.at(0, 0, over)[1]],
        [s.at(CUT, 0, over)[0], s.at(CUT, 0, over)[1]],
        [SW[0] + CUT + 0.05, SW[1] + IN - 0.05],
      ],
      [a, b, c, d] = q
    for (const [i, j] of [
      [a, b],
      [b, c],
    ])
      m.face(
        [
          [...i, Z + z0],
          [...j, Z + z0],
          [...j, Z + z1],
          [...i, Z + z1],
        ],
        p,
      )
    m.face(
      [a, b, c, d].map(q => [...q, Z + z1] as const),
      p,
    )
    m.face(
      [d, c, b, a].map(q => [...q, Z + z0] as const),
      p,
    )
  }
  plate(-0.4, 0.16, 0, STONE)
  plate(3.2, 3.8, 0.02, CREAM)
  plate(EAVE - 0.45, EAVE, 0, CREAM)
  rows.forEach(([z0], k) => {
    if (k) plate(z0 - 0.2, z0, 0.06, { mat: 'concrete', tint: '#8d897c' })
    for (const [f, a, b] of [
      [w, END, LW + 0.05],
      [s, -0.05, CUT],
    ] as const) {
      f.block(m, a, z0 + 0.1, b, z0 + 0.86, 0.02, 0.06, RED)
      if (!fine) continue
      f.block(m, a, z0 + 1.02, b, z0 + 1.07, 0, 0.07, DARK)
      f.block(m, a, z0 + 0.04, b, z0 + 0.1, 0.02, 0.07, DARK)
      f.block(m, a, z0 + 0.86, b, z0 + 0.9, 0.02, 0.07, DARK)
      for (const u of [a, b - 0.05]) f.block(m, u, z0 - 0.02, u + 0.05, z0 + 1.02, 0.02, 0.075, WHITE)
    }
  })

  // ---- the front on Frauenstraße: plain brick over shops, a glazed staircase at its end
  const win = windows(
      { w: 1.23, h: 1.4, sashes: [1], deep: 0.12, side: REVEAL, sill: DARK, ledge: [0.05, 0.035, 0.04], shutter: '#5a5451', e: 0.09 },
      fine,
    ),
    axes = [5.81, 8.23, 10.65, 13.07, 15.49],
    down = [
      [0, 0, 0, 0, 0],
      [0.45, 0, 0, 0.8, 0.62],
      [0, 0.3, 0, 0, 0.7],
    ],
    light = (h: number, glass: boolean) => [h, glass ? 'glass' : 'solid'] as const,
    stairs = gridAt(
      {
        w: 3.33,
        h: 8.05,
        cols: [0, 0, 0, 0].map(
          c =>
            [
              c,
              [
                light(0.72, true),
                light(1.48, true),
                light(0.2, false),
                light(0.72, true),
                light(1.85, true),
                light(0.2, false),
                light(0.72, true),
                light(0, true),
              ],
            ] as const,
        ),
        frame: WHITE,
        fill: WHITE,
        deep: 0.05,
        e: 0.07,
        side: WHITE,
        room: 'hall',
        seed: 2,
      },
      fine,
    )
  skin(
    out,
    s,
    rect(CUT, 3.8, L, EAVE),
    BRICK,
    [...[4.75, 7.53, 10.32].flatMap((v, k) => axes.map((u, i) => win(u, v, down[k][i]))), stairs(16.75, 3.95)],
    fine,
    0,
    0.6,
  )
  const plain = (width: number, h: number, goods: Grid['goods'], n: number, seed: number, behind: Grid['behind']): Grid => ({
    w: width,
    h,
    cols: Array.from({ length: n }, () => [
      0,
      [
        [0, 'show'],
        [0.55, 'solid'],
      ],
    ]),
    frame: BLACK,
    fill: SLAT,
    e: 0.07,
    deep: 0.14,
    side: CREAM,
    sill: STONE,
    goods,
    stage: 1.2,
    ...(goods === 'stoves' && { wall: '#4a4340', flames: '#a8342b' }),
    behind,
    seed,
  })
  skin(
    out,
    s,
    rect(CUT, -0.4, L, 3.8),
    CREAM,
    [
      gridAt(plain(4.81, 2.3, 'stoves', 2, 21, [{ print: [0.5, 0.84, 0.42] }, null]), fine)(5.09, 0.9),
      gap(10.15, -0.1, 11.55, 3.2),
      gridAt(plain(4.9, 2.3, 'books', 2, 22, [{ blind: 0.33 }, { blind: 0.36 }]), fine)(11.9, 0.9),
      gridAt(
        {
          w: 3.13,
          h: 3.05,
          cols: [
            [
              1.15,
              [
                [2.3, 'leaf'],
                [0, 'solid'],
              ],
            ],
            [
              0,
              [
                [2.3, 'show'],
                [0, 'solid'],
              ],
            ],
          ],
          frame: BLACK,
          fill: SLAT,
          e: 0.07,
          deep: 0.3,
          side: CREAM,
          goods: 'books',
          stage: 1.4,
          behind: [{ sheets: [1, 2, 0.12, 0.6] }, { sheets: [1, 2, 0.08, 0.36] }],
          seed: 23,
        },
        fine,
      )(17.1, 0.12),
    ],
    fine,
    0.02,
    0.45,
  )
  bump(out, s, CUT, -0.4, L, EAVE)
  if (fine) {
    const g = recess(out, s, 10.15, -0.1, 11.55, 3.2, 1.5, CREAM, STONE)
    out.on(
      g,
      grid(
        {
          w: 1.4,
          h: 3.2,
          cols: [
            [
              0,
              [
                [2.35, 'leaf'],
                [0, 'glass'],
              ],
            ],
          ],
          frame: WHITE,
          deep: 0,
          side: CREAM,
          room: 'hall',
          seed: 8,
        },
        fine,
      ),
      0,
      0.02,
      0.06,
    )
    number(out, s, 11.72, 2.15, '28', 0.04)
    // anthracite slabs under the big windows
    for (const [a, b] of [
      [5.03, 9.94],
      [11.86, 16.84],
    ])
      s.block(m, a, -0.4, b, 0.84, 0, 0.045, STONE)
    // a glass case for the menu, a sign on an arm, boxes for the shutters
    s.block(m, 2.95, 1.55, 3.7, 2.35, 0, 0.12, { mat: 'metal', tint: '#6f6656' })
    s.panel(m, 3.03, 1.63, 3.62, 2.27, 0.125, { mat: 'lacquer', tint: '#3b3a36' })
    for (const [a, b] of [
      [2.95, 3.325],
      [3.7, 3.325],
    ])
      m.face(
        a < b
          ? [s.at(2.91, 2.35, 0.16), s.at(3.325, 2.35, 0.16), s.at(3.325, 2.52, 0.16)]
          : [s.at(3.325, 2.35, 0.16), s.at(3.74, 2.35, 0.16), s.at(3.325, 2.52, 0.16)],
        { mat: 'metal', tint: '#6f6656' },
      )
    tube(m, [s.at(2.2, 0.1, 0.12), s.at(2.2, 3.35, 0.12)], 0.022, 6, ZINC, true)
    letters(out, s, 1.0, 3.5, 1.5, 0.34, 'Ofenstube', '#3a3633', 0.05)
    letters(out, s, 14.4, 3.5, 2.3, 0.34, 'Druckwerk', '#44423e', 0.04)
    letters(out, w, 10, 3.5, 2.1, 0.34, 'Ofenstube', '#3a3633', 0.05)
    pipe(out, s, 20.3, EAVE - 0.05, 0.1, 0.38, IRON)
    pipe(out, w, 0.12, EAVE - 0.05, 0.2, 0.38, IRON)
  } else s.panel(m, 10.15, 0, 11.55, 3.2, 0.05, { mat: 'plain', tint: '#5d584c' })

  // ---- the roof: box dormers with cheeks of tile, over every window axis
  const TILES: Paint = { mat: 'roof-tile', tint: '#b0603f' },
    LID: Paint = { mat: 'metal', tint: '#b9bcb6' },
    loft = windows({ w: 1.15, h: 1.15, sashes: [0.5, 0.5], deep: 0.04, side: WHITE, sill: ZINC, shutter: '#57514e', e: 0.07 }, fine)
  for (const [i, u] of axes.entries())
    dormerBox(
      out,
      s,
      {
        u0: u - 0.72,
        u1: u + 0.72,
        v0: 12.7,
        v1: 14.35,
        eave: EAVE,
        tan: 1.12,
        skin: TILES,
        lid: LID,
        list: [loft(u, 13, i === 3 ? 0.6 : 0)],
      },
      fine,
    )
  for (const [i, u] of [3.85, 7.15, 10.55, 13.95].entries())
    dormerBox(
      out,
      w,
      {
        u0: u - 0.75,
        u1: u + 0.75,
        v0: 12.65,
        v1: 14.3,
        eave: EAVE,
        tan: 1.08,
        skin: TILES,
        lid: LID,
        list: [loft(u, 12.95, i === 1 ? 0.45 : 0)],
      },
      fine,
    )
  chimney(out, 74.6, 137.6, Z + 17, Z + 19.6, 0.8, 0.8, 0, undefined, fine ? 2 : 0)
  if (fine) {
    for (const u of [10.65, 15.3]) roofWindow(out, s, u, 3.1, EAVE, 1.12)
    for (const [u, d] of [
      [5.4, 3.2],
      [9.3, 3.2],
      [11.9, 3.1],
    ])
      roofWindow(out, w, u, d, EAVE, 1.08)
  }
  return out
}

function no30(fine: boolean) {
  const A: V2 = [75.27, 131],
    B: V2 = [91.28, 130.91],
    Z = 57.26,
    EAVE = 13,
    RUST: Paint = clinker('#5d3f42'),
    WINE: Paint = { mat: 'metal', tint: '#6d2f33' },
    SLABS: Paint = { mat: 'concrete', tint: '#ddd2b0' },
    LEDGE: Paint = { mat: 'concrete', tint: '#7d776d' },
    out = house(
      PLANS.n30,
      {
        style: 'town-brick',
        wall: RUST,
        roof: { mat: 'roof-tile', tint: '#a85a40' },
        floors: 4,
        bay: 2.66,
        win: { frame: '#e6e5df', w: 1.3, h: 1.4, sashes: 1, bars: [1, 1], transom: 0, deep: 0.13 },
        course: 'none',
        dormers: 'none',
        chimneys: 0,
        skylights: 0,
        surround: 'none',
        base: null,
        gutter: '#55585a',
        wear: 0.9,
      },
      [[A, B]],
      fine,
    ),
    { f, L } = line(A, B, Z),
    m = out.m,
    axes = [1.75, 4.4, 7.05, 9.7, 12.35, 15],
    pane = (h: number) =>
      windows(
        {
          w: 1.45,
          h,
          sashes: [1],
          deep: 0.12,
          side: REVEAL,
          stone: { e: 0.035, foot: 0.03, d: 0.012, p: REVEAL },
          sill: LEDGE,
          ledge: [0.05, 0.05, 0.06],
          shutter: '#8b8781',
          e: 0.075,
        },
        fine,
      ),
    [low, mid, top] = [pane(1.32), pane(1.35), pane(1.85)],
    down = [
      [0, 0.35, 0, 0, 0, 0.5],
      [0, 0, 0.2, 0, 0.6, 0],
      [0.3, 0, 0, 0.45, 0, 0],
    ],
    field = (w: number, h: number) =>
      gridAt(
        {
          w,
          h,
          cols: [0, 0, 0].map(
            () =>
              [
                0,
                [
                  [0.34, 'glass'],
                  [0, 'solid'],
                ],
              ] as const,
          ),
          frame: WHITE,
          fill: { mat: 'plain', tint: '#55565a' },
          deep: 0.17,
          side: WINE,
          sill: WINE,
          room: 'dark',
          seed: 30,
        },
        fine,
      )
  skin(
    out,
    f,
    rect(0, -0.4, L, EAVE),
    RUST,
    [
      ...axes.map((u, i) => low(u, 5.95, down[0][i])),
      ...axes.map((u, i) => mid(u, 8.78, down[1][i])),
      ...axes.map((u, i) => top(u, 10.95, down[2][i])),
      gap(7.18, -0.1, 8.92, 4.25),
      field(4.02, 1.72)(0.68, 2.56),
      field(3.95, 1.72)(11.25, 2.6),
    ],
    fine,
    0,
    0.5,
  )
  bump(out, f, 0, -0.4, L, EAVE)
  if (fine) {
    // sheets of wine-red metal round the two wide windows, their roller shutters down
    for (const [a, b, c, d, u0, v0, u1, v1] of [
      [0.4, 2.02, 5.55, 4.47, 0.68, 2.56, 4.7, 4.28],
      [11.1, 2.08, 15.85, 4.53, 11.25, 2.6, 15.2, 4.32],
    ]) {
      f.block(m, a, b, c, v0, 0, 0.03, WINE)
      f.block(m, a, v1, c, d, 0, 0.03, WINE)
      f.block(m, a, v0, u0, v1, 0, 0.03, WINE)
      f.block(m, u1, v0, c, v1, 0, 0.03, WINE)
      // three shutters that stop a hand above the sill, between white rails
      const w = (u1 - u0) / 3
      for (let k = 0; k < 3; k++) {
        for (let v = v0 + 0.38; v < v1 - 0.03; v += 0.058)
          f.block(m, u0 + k * w + 0.03, v, u0 + (k + 1) * w - 0.03, v + 0.05, -0.15, -0.125, { mat: 'paint', tint: '#b2b4b1' })
        if (k) f.block(m, u0 + k * w - 0.04, v0, u0 + k * w + 0.04, v1, -0.16, -0.085, WHITE)
      }
      f.block(m, u0 - 0.04, v0 - 0.06, u1 + 0.16, v0, -0.16, 0.075, { mat: 'concrete', tint: '#b7b5ad' })
    }
    // the way in, faced with pale slabs
    for (const [a, b, c, d] of [
      [7.0, -0.4, 7.18, 4.52],
      [8.92, -0.4, 9.65, 4.52],
      [7.18, 4.25, 8.92, 4.52],
    ])
      f.block(m, a, b, c, d, 0, 0.05, SLABS)
    const g = recess(out, f, 7.18, -0.1, 8.92, 4.25, 1.2, SLABS, STONE)
    out.on(
      g,
      grid(
        {
          w: 1.74,
          h: 4.25,
          cols: [
            [
              1.05,
              [
                [2.35, 'leaf'],
                [0, 'glass'],
              ],
            ],
            [0, [[0, 'glass']]],
          ],
          frame: WHITE,
          deep: 0,
          side: SLABS,
          room: 'hall',
          seed: 4,
        },
        fine,
      ),
      0,
      0.02,
      0.06,
    )
    f.block(m, 7.2, -0.4, 8.9, 0.14, 0, 0.32, STONE)
    // the number as large as a hand on the pale post, joints of the slabs, a lamp beside the window
    letters(out, f, 9.28, 2.68, 0.5, 0.32, '30', '#77715f', 0.056)
    for (const v of [1.3, 3.15])
      for (const [a, b] of [
        [7.0, 7.18],
        [8.92, 9.65],
      ])
        f.panel(m, a, v, b, v + 0.008, 0.053, { mat: 'plain', tint: '#9d957a' })
    f.block(m, 10.88, 4.4, 10.94, 4.46, 0, 0.2, DARK)
    f.block(m, 10.83, 4.26, 10.99, 4.42, 0.14, 0.32, DARK)
    // vents of pierced brick near the ground
    for (const u of [2.2, 5.1, 12.4, 14.6]) f.panel(m, u - 0.3, 0.42, u + 0.3, 0.62, 0.012, clinker('#33211c'))
    pipe(out, f, 15.86, EAVE - 0.05, 0.05, 0.38, ZINC)
  } else f.panel(m, 7.18, 0, 8.92, 4.25, 0.02, { mat: 'plain', tint: '#6d6656' })
  // two wide dormers in red sheet metal
  const attic = windows({ w: 3.05, h: 1.35, sashes: [0.25, 0.25, 0.25, 0.25], deep: 0.05, side: WHITE, sill: WINE, e: 0.07 }, fine)
  for (const u of [2.25, 10.35])
    dormerBox(
      out,
      f,
      {
        u0: u,
        u1: u + 3.7,
        v0: 13.35,
        v1: 15.4,
        eave: EAVE,
        tan: 0.93,
        skin: WINE,
        lid: { mat: 'metal', tint: '#c9c6bf' },
        list: [attic(u + 1.85, 13.72)],
      },
      fine,
    )
  if (fine) for (const u of [3.9, 12.05]) roofWindow(out, f, u, 3.6, EAVE, 0.93)
  return out
}

export default landmark({
  title: 'Frauenstraße 28 and 30',
  sources: [
    'Geobasis NRW, building models, terrain and aerial picture (dl-de/zero-2-0)',
    'https://kartaview.org/details/4007709/193',
    'https://www.mapillary.com/app/?pKey=771863885779287',
  ],
  at: [72, 132],
  bearing: 180, // the program works in the block's own axes
  z: 57,
  build({ fine }) {
    const out = new Part()
    for (const part of [no28(fine), no30(fine)]) out.put(part, [-72, -132, -57])
    return bond(out)
  },
})
