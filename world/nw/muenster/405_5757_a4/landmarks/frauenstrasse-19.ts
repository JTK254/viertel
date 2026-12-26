// South side of Frauenstraße in its bend: no. 19 with the sandstone arches, the garage beside it, no. 18 with two shop windows in a white
// ground floor, and no. 17 of dark brown brick.
//
// MEASURED: outlines, eaves and roofs from the survey; everything on the fronts from street photos whose cameras were solved with the
// survey's house corners (Mapillary 2025), about 0.1 to 0.3 m; roof windows from the aerial picture.
// ASSUMED: what lies behind the arches and the garage door, the rooms, the backs. The names on the shops are invented.
import { hole } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, lathe, prism, tube } from '../../../../../kit/shapes.ts'
import type { BuildingEdit } from '../../../../../kit/types.ts'
import {
  bond,
  bump,
  clinker,
  COOL,
  creeper,
  DARK,
  eaves,
  flush,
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
  scrawl,
  skin,
  WHITE,
  windows,
  ZINC,
} from './fronts.ts'
import { PLANS } from './plans.ts'
import { stickers } from './strasse.ts'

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
  LIME: Paint = { mat: 'plaster', tint: '#e2e6e8' },
  RIM: Paint = { mat: 'plaster', tint: '#dadcdb' },
  GREY: Paint = { mat: 'concrete', tint: '#7a7974' },
  SAND: Paint = { mat: 'dressed', tint: '#bfb193' },
  ASH: Paint = { mat: 'dressed', tint: '#a89e8b' }

/** No. 19: 24 m of brown brick, seven axes, and over the pavement a row of ten little arches cut from sandstone. */
function no19(fine: boolean) {
  const A: V2 = [156.56, 114.15],
    B: V2 = [132.65, 117.57],
    Z = 56.96,
    EAVE = 11,
    { f, L } = line(A, B, Z),
    BRICK: Paint = clinker('#907c78'),
    out = house(
      PLANS.s19,
      {
        ...plain,
        wall: BRICK,
        roof: { mat: 'roof-tile', tint: '#8a7566' },
        floors: 3,
        bay: 3.3,
        win: { frame: '#e6e5df', w: 1.35, h: 1.65, sashes: 2, transom: 0, bars: [1, 1], deep: 0.12 },
        eave: 0.4,
        verge: 0.12,
        wear: 1,
        sides: { W: { rows: [] } },
      },
      [[A, B]],
      fine,
    ),
    m = out.m,
    axes = [2.2, 5.1, 7.9, 11.2, 14.7, 18.4, 21.9],
    win = windows(
      {
        w: 1.35,
        h: 1.65,
        sashes: [0.5, 0.5],
        deep: 0.02,
        side: RIM,
        sill: RIM,
        ledge: [0.06, 0.05, 0.07],
        stone: { e: 0.06, foot: 0.05, d: 0.025, p: RIM },
        frame: COOL,
        e: 0.085,
      },
      fine,
    ),
    low = windows(
      {
        w: 1.2,
        h: 1.6,
        sashes: [0.5, 0.5],
        deep: 0.02,
        side: RIM,
        sill: RIM,
        ledge: [0.06, 0.05, 0.07],
        stone: { e: 0.06, foot: 0.05, d: 0.025, p: RIM },
        frame: COOL,
        e: 0.085,
        room: 'office',
      },
      fine,
    ),
    [a0, a1, b0, b1] = [7.35, 15.3, 2.55, 4.35]
  skin(
    out,
    f,
    rect(0, -0.5, L, EAVE),
    BRICK,
    [
      ...axes.flatMap(u => [win(u, 5.5), win(u, 8.45)]),
      low(5.3, 2.35),
      low(18.85, 2.2),
      low(22.2, 2.2),
      gap(1.45, -0.35, 3.75, 3.95),
      gap(a0, b0, a1, b1),
    ],
    fine,
    0,
    0.5,
  )
  bump(out, f, 0, -0.5, 1.45, EAVE)
  bump(out, f, 3.75, -0.5, L, EAVE)
  bump(out, f, 1.45, 3.95, 3.75, EAVE)
  // the way in: brick inside, a double door of ochre wood with a long strip of letter boxes beside it, bells on the side wall
  const g = recess(out, f, 1.45, -0.35, 3.75, 3.95, 0.85, BRICK, GREY, LIME),
    OAK: Paint = { mat: 'wood', tint: '#b07a34' }
  if (fine) {
    out.on(
      g,
      grid(
        {
          w: 2.3,
          h: 3.95,
          cols: [
            [
              0.42,
              [
                [2.4, 'solid'],
                [0, 'glass'],
              ],
            ],
            [
              0,
              [
                [2.4, 'wood'],
                [0, 'glass'],
              ],
            ],
            [
              0,
              [
                [2.4, 'wood'],
                [0, 'glass'],
              ],
            ],
          ],
          frame: OAK,
          fill: { mat: 'lacquer', tint: '#d9dad6' },
          door: OAK,
          leaf: 'flat',
          deep: 0,
          side: OAK,
          room: 'hall',
          hand: -1,
          seed: 19,
        },
        fine,
      ),
      0,
      0.35,
      0.06,
    )
    for (let i = 0; i < 14; i++) g.block(m, 0.08, 0.62 + i * 0.145, 0.36, 0.735 + i * 0.145, 0.03, 0.05, { mat: 'metal', tint: '#b8bbb9' })
    const [a, b] = [f.at(1.45, 0, -0.2), f.at(1.45, 0, -0.62)],
      s = line([a[0], a[1]], [b[0], b[1]], Z)
    s.f.block(m, 0.08, 1.45, 0.36, 1.98, 0, 0.05, { mat: 'lacquer', tint: '#dcdcd8' })
    for (let i = 0; i < 3; i++) s.f.block(m, 0.12, 1.52 + i * 0.12, 0.32, 1.59 + i * 0.12, 0.05, 0.055, { mat: 'metal', tint: '#8f9497' })
    lathe(
      m,
      f.at(2.6, 3.5, -0.42),
      [
        [0, 0],
        [0.065, 0.02],
        [0.095, 0.1],
        [0.065, 0.17],
        [0.02, 0.19],
        [0.02, 0.45],
      ],
      10,
      { mat: 'lacquer', tint: '#dddcd4' },
    )
  } else g.panel(m, 0, 0.35, 2.3, 4.3, 0.02, OAK)
  bump(out, g, 0, 0, 2.3, 4.3)
  // ten arches in one long block of sandstone
  const n = 10,
    pitch = (a1 - a0 - 0.2) / n,
    back = new Face(f.at(0, 0, -0.34), f.n, f.t),
    ring = (i: number) => hole(f, a0 + 0.1 + (i + 0.5) * pitch, b0 + 0.18, pitch - 0.2, 1.4, (pitch - 0.2) / 2)
  if (fine) {
    const rings = Array.from({ length: n }, (_, i) => ring(i))
    m.face(
      rect(a0, b0, a1, b1).map(q => f.at(q[0], q[1], 0.035)),
      ASH,
      rings.map(r => r.map((p): V3 => [p[0] + f.n[0] * 0.035, p[1] + f.n[1] * 0.035, p[2]])),
    )
    // edges of the block, sides of the arches, the wall behind them
    for (const [a, b] of [
      [
        [a0, b0],
        [a1, b0],
      ],
      [
        [a1, b0],
        [a1, b1],
      ],
      [
        [a1, b1],
        [a0, b1],
      ],
      [
        [a0, b1],
        [a0, b0],
      ],
    ] as [V2, V2][])
      m.face([f.at(...a, 0), f.at(...b, 0), f.at(...b, 0.035), f.at(...a, 0.035)], ASH)
    for (const r of rings) {
      const c = r.reduce((s, p): V3 => [s[0] + p[0] / r.length, s[1] + p[1] / r.length, s[2] + p[2] / r.length], [0, 0, 0] as V3)
      r.forEach((p, i) => {
        const q = r[(i + 1) % r.length],
          o = (v: V3, d: number): V3 => [v[0] + f.n[0] * d, v[1] + f.n[1] * d, v[2]],
          face = [o(p, 0.035), o(q, 0.035), o(q, -0.34), o(p, -0.34)],
          // the inner side of an arch looks towards its middle
          e = [face[1][0] - face[0][0], face[1][1] - face[0][1], face[1][2] - face[0][2]],
          w = [face[3][0] - face[0][0], face[3][1] - face[0][1], face[3][2] - face[0][2]],
          k = [e[1] * w[2] - e[2] * w[1], e[2] * w[0] - e[0] * w[2], e[0] * w[1] - e[1] * w[0]],
          inward = k[0] * (c[0] - p[0]) + k[1] * (c[1] - p[1]) + k[2] * (c[2] - p[2]) > 0
        m.face(inward ? face : [...face].reverse(), { mat: 'dressed', tint: '#94897a' })
      })
    }
    back.panel(m, a0, b0, a1, b1, 0, { mat: 'dressed', tint: '#857b6c' })
    f.block(m, a0 - 0.05, b1, a1 + 0.05, b1 + 0.09, 0, 0.09, ASH)
    f.block(m, a0 - 0.05, b0 - 0.08, a1 + 0.05, b0, 0, 0.08, ASH)
    out.stain('sill', f, a0, b0 - 1, a1, b0 - 0.08, 0.5)
    f.block(m, 5.0, 1.72, 5.7, 2.05, 0, 0.02, ASH)
    for (let i = 0; i < 3; i++) f.block(m, 5.06, 1.78 + i * 0.09, 5.64, 1.81 + i * 0.09, 0.02, 0.023, DARK)
    // the arched window of a cellar
    f.panel(m, 9.6, 0.02, 10.6, 0.5, 0.012, { mat: 'metal', tint: '#3b3c3c' })
    f.block(m, 9.5, 0.5, 10.7, 0.72, 0, 0.02, clinker('#7d5f5a', true))
  } else {
    f.panel(m, a0, b0, a1, b1, 0.03, ASH)
    for (let i = 0; i < n; i++)
      f.panel(m, a0 + 0.2 + i * pitch, b0 + 0.2, a0 + pitch + i * pitch, b1 - 0.3, 0.04, { mat: 'dressed', tint: '#6f6655' })
  }
  eaves(out, [A, B], 0.415, Z + EAVE - 0.46, { mat: 'paint', tint: '#4b4a4c' }, fine, 0.24)
  if (fine) {
    number(out, f, 4.25, 2.2, '19')
    pipe(out, f, L - 0.2, EAVE - 0.3, 0.05, 0.36, IRON)
    pipe(out, f, 0.25, EAVE - 0.3, -0.1, 0.36, IRON)
    foot(out, f, L, 0.8)
    // round the corner an old sprayed line, on the pipe years of stickers
    const side = line(B, [132.72, 115], Z).f
    scrawl(m, side, [0.32, 2.2], 0.72, 0.24, 0.02, 0.05, 0.008, '#3c3230')
    scrawl(m, side, [0.4, 1.95], 0.5, 0.1, 0.05, 0.02, 0.01, '#453a37')
    const at = f.at(L - 0.2, 0, 0.1)
    stickers(m, at, 0.048, 1.25, 2.5, 20, 'no. 19 above')
    stickers(m, at, 0.058, 0.4, 1.1, 8, 'no. 19 below')
  }
  return out
}

/** Wisteria: a stem in a cage of iron bars at the foot of the wall, leaves above it. */
function vine(out: Part, f: Face, u: number, fine: boolean, leaves: readonly (readonly [number, number, number, number])[]) {
  if (fine) {
    const c = f.at(u, 0, 0.34),
      m = out.m,
      ring = (a: number, r: number, z: number): V3 => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r * 0.75, c[2] + z],
      BARK: Paint = { mat: 'bark', tint: '#6a5a49' }
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.283
      tube(m, [ring(a, 0.3, -0.1), ring(a, 0.3, 1.75), ring(a, 0.4, 2)], 0.011, 5, IRON)
    }
    for (const v of [0.35, 1.05, 1.7])
      tube(
        m,
        Array.from({ length: 13 }, (_, i) => ring((i / 12) * 6.283, 0.3, v)),
        0.012,
        5,
        IRON,
      )
    tube(
      m,
      [
        f.at(u - 0.05, -0.1, 0.32),
        f.at(u + 0.05, 0.9, 0.26),
        f.at(u - 0.08, 1.8, 0.18),
        f.at(u - 0.4, 2.6, 0.12),
        f.at(u - 1.0, 2.95, 0.1),
      ],
      0.045,
      7,
      BARK,
    )
    tube(m, [f.at(u + 0.04, 0.8, 0.28), f.at(u + 0.12, 1.9, 0.16), f.at(u + 0.3, 2.8, 0.12), f.at(u + 0.35, 3.3, 0.08)], 0.035, 7, BARK)
  }
  creeper(out, f, leaves, fine)
}

/** Between nos. 19 and 18: a garage with a roller door, a band of sheet metal above it. */
function garage(fine: boolean) {
  const out = new Part(),
    m = out.m,
    Z = 56.9,
    { f, L } = line([159.78, 113.95], [156.6, 113.92], Z),
    SHEET: Paint = { mat: 'metal', tint: '#c2c4c2' }
  prism(
    m,
    [
      [156.75, 107.4],
      [159.72, 107.4],
      [159.72, 113.6],
      [156.75, 113.6],
    ],
    Z - 0.4,
    Z + 4,
    clinker('#7a5650'),
    { mat: 'roof-flat', tint: '#7d7c76' },
  )
  skin(out, f, rect(0, -0.4, L, 2.75), clinker('#7a5650'), [gap(0.25, -0.2, L - 0.25, 2.55)], fine, 0, 0)
  f.block(m, 0, 2.75, L, 4.12, -0.4, 0.06, SHEET)
  if (fine) for (const u of [0.8, 1.6, 2.4]) f.block(m, u - 0.004, 2.75, u + 0.004, 4.12, 0.06, 0.064, { mat: 'metal', tint: '#8f9290' })
  const g = recess(out, f, 0.25, -0.2, L - 0.25, 2.55, 0.22, GREY, GREY, GREY),
    door: Paint = { mat: 'metal', tint: '#a9adad' }
  g.panel(m, 0, 0, L - 0.5, 2.75, 0, { ...door, k: 0.7 })
  if (fine) for (let v = 0.02; v < 2.7; v += 0.094) g.block(m, 0, v, L - 0.5, v + 0.078, 0, 0.016, door)
  bump(out, f, 0, -0.4, L, 4.1)
  // wisteria at the corner of no. 19, down to the ground in an iron cage
  vine(out, f, L - 0.32, fine, [
    [L - 0.35, 2.9, 0.3, 0.5],
    [L - 0.8, 3.1, 0.26, 0.44],
    [L - 0.05, 3.3, 0.3, 0.5],
    [L - 0.55, 3.6, 0.2, 0.44],
    [L - 1.2, 3.2, 0.2, 0.34],
    [L - 0.32, 2.2, 0.32, 0.3],
    [L - 0.3, 1.55, 0.34, 0.27],
    [L - 0.36, 0.9, 0.34, 0.24],
  ])
  return out
}

/** No. 18: a white ground floor with two shop windows, above it brick and windows framed in sandstone; the red roof is hipped. */
function no18(fine: boolean) {
  const A: V2 = [169.93, 114.25],
    B: V2 = [159.76, 114.17],
    Z = 56.8,
    EAVE = 10.72,
    { f, L } = line(A, B, Z),
    BRICK: Paint = clinker('#8c6a64'),
    WOOD: Paint = { mat: 'wood', tint: '#4a3125' },
    MOULD: Paint = { mat: 'plaster', tint: '#8f908e' },
    out = house(
      PLANS.s18,
      {
        ...plain,
        wall: BRICK,
        roof: { mat: 'roof-tile', tint: '#a4533a' },
        floors: 3,
        bay: 2.17,
        win: { frame: '#e6e5df', w: 1.1, h: 1.6, sashes: 2, transom: 0, bars: [1, 3], deep: 0.12 },
        eave: 0.45,
        verge: 0.1,
        wear: 1,
        sides: { W: { wall: { mat: 'plaster', tint: '#a3a19a' }, rows: [] } },
      },
      [[A, B]],
      fine,
    ),
    m = out.m,
    axes = [1.95, 4.1, 6.3, 8.45],
    win = windows(
      {
        w: 1.1,
        h: 1.6,
        sashes: [0.5, 0.5],
        bars: [2, 3],
        deep: 0.14,
        side: SAND,
        sill: null,
        stone: { e: 0.16, foot: 0.17, d: 0.03, p: SAND },
        e: 0.055,
      },
      fine,
    ),
    shop = (seed: number) =>
      gridAt(
        {
          w: 1.95,
          h: 2.3,
          cols: [
            [
              0,
              [
                [1.78, 'show'],
                [0, 'glass'],
              ],
            ],
          ],
          frame: WOOD,
          e: 0.09,
          deep: 0.2,
          side: LIME,
          sill: MOULD,
          ledge: [0.09, 0.07, 0.08],
          goods: 'cloth',
          stage: 1.1,
          seed,
        },
        fine,
      )
  skin(
    out,
    f,
    rect(0, 4.18, L, EAVE),
    BRICK,
    axes.flatMap(u => [win(u, 5.27), win(u, 8.17)]),
    fine,
    0,
    0.45,
  )
  if (fine) for (const u of axes) for (const v of [5.1, 8.0]) out.stain('sill', f, u - 0.72, v - 0.9, u + 0.72, v, 0.5)
  // an arched way in, a shop window, a door set back, another shop window
  const arch = (d: number) => hole(d ? new Face(f.at(0, 0, -d), f.n, f.t) : f, 1.4, -0.3, 1.6, 3.55, 0.32)
  skin(
    out,
    f,
    rect(0, -0.5, L, 4.18),
    LIME,
    [
      { u: 0, v: 0, part: Object.assign(new Part(), { open: true }), ring: g => (g === f ? arch(0) : arch(0.42)) },
      shop(181)(2.6, 0.6),
      shop(182)(6.88, 0.6),
      gap(5.0, -0.1, 6.2, 3.0),
    ],
    fine,
    0,
    0.35,
  )
  bump(out, f, 0, -0.5, 0.6, EAVE)
  bump(out, f, 2.2, -0.5, 5, EAVE)
  bump(out, f, 6.2, -0.5, L, EAVE)
  bump(out, f, 0.6, 3.1, 2.2, EAVE)
  bump(out, f, 5, 3, 6.2, EAVE)
  if (fine) {
    // the arch: its sides, its round ceiling, and close behind it brown wood from side to side, two steps up
    const D = 0.6,
      [r0, r1] = [arch(0), arch(D)]
    r0.forEach((p, i) => {
      const j = (i + 1) % r0.length,
        flat = Math.abs(p[2] - r0[j][2]) < 1e-6 && p[2] < Z,
        q = [p, r0[j], r1[j], r1[i]]
      m.face(q, flat ? GREY : LIME)
      m.face([...q].reverse(), flat ? GREY : LIME)
    })
    const g = new Face(f.at(0.6, -0.3, -D), f.n, f.t),
      light = hole(new Face(g.at(0, 0, 0.03), f.n, f.t), 0.8, 2.72, 1.36, 0.68, 0.27)
    m.face(r1, WOOD)
    m.face([...r1].reverse(), WOOD)
    m.face(light, { mat: 'lacquer', tint: '#1b1f22' })
    out.on(
      g,
      grid(
        {
          w: 1.42,
          h: 2.2,
          cols: [[0, [[0, 'wood']]]],
          frame: WOOD,
          door: WOOD,
          leaf: 'panels',
          deep: 0,
          side: WOOD,
          room: 'hall',
          seed: 18,
        },
        fine,
      ),
      0.09,
      0.48,
      0.05,
    )
    g.block(m, 0, 0, 1.6, 0.48, 0, 0.32, GREY)
    g.block(m, 0, 0, 1.6, 0.33, 0.32, 0.58, GREY)
    tube(m, [f.at(0.66, 0.72, -0.06), f.at(0.66, 0.96, -0.5)], 0.02, 6, IRON, true)
    bump(out, g, 0, 0, 1.6, 3.6)
    f.block(m, 2.32, 2.45, 2.52, 2.75, 0, 0.09, { mat: 'lacquer', tint: '#d4d2c8' })
  } else f.panel(m, 0.6, -0.3, 2.2, 3.1, 0.015, { mat: 'plain', tint: '#4b3a30' })
  const d = recess(out, f, 5.0, -0.1, 6.2, 3.0, 1.15, LIME, GREY, LIME)
  if (fine)
    out.on(
      d,
      grid(
        {
          w: 1.2,
          h: 2.85,
          cols: [
            [
              0,
              [
                [2.2, 'leaf'],
                [0, 'glass'],
              ],
            ],
          ],
          frame: WOOD,
          deep: 0,
          side: WOOD,
          room: 'shop',
          hand: -1,
          seed: 188,
        },
        fine,
      ),
      0,
      0.22,
      0.06,
    )
  else d.panel(m, 0, 0.2, 1.2, 3.1, 0.02, WOOD)
  d.block(m, 0, 0, 1.2, 0.24, 0, 1.0, GREY)
  bump(out, d, 0, 0, 1.2, 3.1)
  // moulding over the ground floor, small roofs over the shop windows, plinth with vents
  for (const [v, h, o] of [
    [4.02, 0.07, 0.05],
    [4.09, 0.07, 0.11],
    [4.16, 0.05, 0.15],
  ])
    f.block(m, 0, v, L, v + h, 0, o, WHITE)
  for (const [a, b] of [
    [2.45, 4.7],
    [6.73, 8.98],
  ]) {
    f.block(m, a, 2.92, b, 3.02, 0, 0.07, MOULD)
    f.block(m, a - 0.05, 3.02, b + 0.05, 3.08, 0, 0.12, MOULD)
  }
  for (const [a, b] of [
    [0, 0.6],
    [2.2, 5.0],
    [6.2, L],
  ])
    f.block(m, a, -0.5, b, 0.42, 0, 0.03, { mat: 'plaster', tint: '#86888a' })
  eaves(out, [A, B], 0.45, Z + EAVE - 0.22, WHITE, fine, 0.2)
  if (!fine) return out
  for (const u of [3.1, 7.4]) {
    f.block(m, u, 0.02, u + 1, 0.26, 0.03, 0.045, { mat: 'metal', tint: '#6f7173' })
    for (let i = 0; i < 9; i++) f.block(m, u + 0.05 + i * 0.105, 0.05, u + 0.11 + i * 0.105, 0.23, 0.045, 0.047, DARK)
  }
  letters(out, f, 3.58, 3.4, 1.7, 0.24, 'Stoffwerk', '#4a4c4f')
  number(out, f, 5.6, 3.25, '18')
  pipe(out, f, 0.14, EAVE - 0.2, 0, 0.4, ZINC)
  roofWindow(out, f, 1.95, 1.1, EAVE, 1.05, 0.95, 1.2)
  roofWindow(out, f, 4.95, 1.1, EAVE, 1.05, 0.95, 1.2)
  roofWindow(out, f, 7.05, 1.1, EAVE, 1.05, 0.95, 1.2)
  foot(out, f, L, 0.6)
  return out
}

/** No. 17: long dark bricks, slits for the stairs, wide windows with a white field in the middle. */
function no17(fine: boolean) {
  const A: V2 = [178.95, 114.42],
    B: V2 = [169.93, 114.25],
    Z = 56.72,
    EAVE = 11.35,
    { f, L } = line(A, B, Z),
    BRICK: Paint = flush('#776361', false, 2.2),
    out = house(
      PLANS.s17,
      {
        ...plain,
        wall: BRICK,
        roof: { mat: 'roof-tile', tint: '#80553f' },
        floors: 4,
        bay: 3,
        win: { frame: '#e6e5df', w: 1.4, h: 1.35, sashes: 1, transom: 0, bars: [1, 1], deep: 0.12 },
        eave: 0.35,
        verge: 0.05,
        wear: 0.9,
      },
      [[A, B]],
      fine,
    ),
    m = out.m,
    LEAF: Paint = { mat: 'paint', tint: '#d9d9d5' },
    slit = gridAt(
      {
        w: 1.9,
        h: 0.38,
        cols: [
          [0, [[0, 'glass']]],
          [0, [[0, 'glass']]],
        ],
        frame: WHITE,
        e: 0.05,
        deep: 0.16,
        side: BRICK,
        sill: ZINC,
        ledge: [0.03, 0.03, 0.02],
        room: 'hall',
        seed: 17,
      },
      fine,
    ),
    band = (seed: number) =>
      gridAt(
        {
          w: 3.8,
          h: 1.35,
          cols: [
            [
              1.4,
              [
                [0.34, 'glass'],
                [0, 'glass'],
              ],
            ],
            [0, [[0, 'solid']]],
            [
              1.4,
              [
                [0.34, 'glass'],
                [0, 'glass'],
              ],
            ],
          ],
          frame: WHITE,
          fill: { mat: 'paint', tint: '#cfd0cc' },
          e: 0.09,
          deep: 0.12,
          side: BRICK,
          sill: WHITE,
          ledge: [0.05, 0.05, 0.03],
          room: 'home',
          seed,
        },
        fine,
      ),
    cellar = gridAt(
      { w: 1.2, h: 0.42, cols: [[0, [[0, 'glass']]]], frame: WHITE, e: 0.06, deep: 0.16, side: BRICK, sill: WHITE, room: 'dark' },
      fine,
    )
  skin(
    out,
    f,
    rect(0, -0.5, L, EAVE),
    BRICK,
    [
      ...[3.1, 4.37, 5.65, 6.9, 8.2, 9.5].map(v => slit(0.7, v)),
      ...[1.65, 4.4, 7.2, 10].map((v, i) => band(170 + i)(4.3, v)),
      cellar(3.6, 0.08),
      cellar(6.3, 0.08),
      gridAt(
        {
          w: 1.75,
          h: 2.25,
          cols: [
            [0.62, [[0, 'solid']]],
            [0.78, [[0, 'wood']]],
            [
              0,
              [
                [0.85, 'glass'],
                [0.5, 'solid'],
                [0, 'glass'],
              ],
            ],
          ],
          frame: WHITE,
          fill: { mat: 'lacquer', tint: '#aeb8b4' },
          door: LEAF,
          leaf: 'flat',
          e: 0.07,
          deep: 0.2,
          side: BRICK,
          room: 'hall',
          hand: 1,
          seed: 171,
        },
        fine,
      )(0.6, -0.06),
    ],
    fine,
    0,
    0.4,
  )
  bump(out, f, 0, -0.5, L, EAVE)
  eaves(out, [A, B], 0.35, Z + EAVE - 0.2, { mat: 'paint', tint: '#3f3b39' }, fine, 0.2)
  if (!fine) return out
  number(out, f, 2.62, 1.7, '17')
  pipe(out, f, 0.16, EAVE - 0.2, 0, 0.3, IRON)
  vine(out, f, L - 0.12, fine, [
    [L - 0.35, 2.75, 0.34, 0.5],
    [L - 0.95, 2.95, 0.34, 0.52],
    [L - 1.5, 2.8, 0.32, 0.42],
    [L - 0.65, 3.35, 0.26, 0.48],
    [L + 0.15, 3.1, 0.32, 0.5],
    [L + 0.55, 2.8, 0.28, 0.4],
    [L - 1.25, 3.3, 0.22, 0.38],
    [L - 0.1, 2.4, 0.34, 0.34],
    [L - 0.12, 1.9, 0.34, 0.24],
  ])
  foot(out, f, L, 0.7)
  return out
}

export default landmark({
  title: 'Frauenstraße 17 to 19',
  sources: [
    'Geobasis NRW, building models, surface model and aerial picture (dl-de/zero-2-0)',
    'https://www.mapillary.com/app/?pKey=1302814541496611',
    'https://www.mapillary.com/app/?pKey=1060322176091775',
  ],
  at: [156, 112],
  bearing: 180, // the program works in the block's own axes
  z: 57,
  build({ fine }) {
    const out = new Part()
    for (const part of [no19(fine), garage(fine), no18(fine), no17(fine)]) out.put(part, [-156, -112, -57])
    return bond(out)
  },
})
