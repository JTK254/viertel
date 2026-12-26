// North side of Frauenstraße where it opens towards the church: no. 39 over a white ground floor, no. 40 with two shops under a slab of
// concrete.
//
// MEASURED: outlines, eaves and roofs from the survey; axes, sills and bands from street photos whose cameras were solved with the
// survey's house corners (Mapillary 2025), about 0.1 to 0.3 m; dormers, roof windows and chimneys from the aerial picture.
// ASSUMED: the lower metre of the shops, which parked cars and bicycles hide; the rooms; the backs. The names on the shops are invented.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { tube } from '../../../../../kit/shapes.ts'
import type { BuildingEdit } from '../../../../../kit/types.ts'
import {
  bond,
  bump,
  chimney,
  clinker,
  dormerBox,
  foot,
  gap,
  grid,
  gridAt,
  house,
  letters,
  line,
  number,
  overhang,
  pipe,
  recess,
  rect,
  REVEAL,
  skin,
  WHITE,
  windows,
  ZINC,
} from './fronts.ts'
import { PLANS } from './plans.ts'

const plain: BuildingEdit = {
    style: 'town-brick',
    surround: 'none',
    course: 'none',
    base: null,
    dormers: 'none',
    chimneys: 0,
    skylights: 0,
    gutter: '#2b2c2e',
  },
  LIME: Paint = { mat: 'plaster', tint: '#e6e5df' },
  GREY: Paint = { mat: 'concrete', tint: '#8a8984' },
  SLAB: Paint = { mat: 'concrete', tint: '#c3c1b8' },
  SOFFIT: Paint = { mat: 'wood', tint: '#33302f' },
  RIM: Paint = { mat: 'paint', tint: '#2c2d2f' }

/** No. 39: a white ground floor under a moulding, brick above it, single windows and pairs. */
function no39(fine: boolean) {
  const A: V2 = [174.68, 124.35],
    B: V2 = [184.68, 124.67],
    Z = 56.05,
    EAVE = 10.68,
    { f, L } = line(A, B, Z),
    BRICK: Paint = clinker('#8f6259'),
    out = house(
      PLANS.n39,
      {
        ...plain,
        wall: BRICK,
        roof: { mat: 'metal', tint: '#777b7d' },
        floors: 3,
        bay: 2.2,
        win: { frame: '#e6e5df', w: 1.2, h: 1.5, sashes: 1, transom: 0, bars: [1, 1], deep: 0.12 },
        eave: 0.6,
        gutter: null,
        verge: 0.05,
        wear: 1,
      },
      [[A, B]],
      fine,
    ),
    m = out.m,
    win = windows(
      {
        w: 1.22,
        h: 1.5,
        sashes: [1],
        deep: 0.1,
        side: REVEAL,
        stone: { e: 0.04, foot: 0.03, d: 0.012, p: REVEAL },
        sill: ZINC,
        ledge: [0.05, 0.035, 0.05],
        shutter: '#dcdbd6',
        e: 0.085,
      },
      fine,
    ),
    axes = [1.57, 3.57, 4.95, 7.05, 8.4],
    low = (w: number, seed: number) =>
      gridAt(
        {
          w,
          h: 1.85,
          cols: [
            [0, [[0, 'glass']]],
            [0.32, [[0, 'solid']]],
            [0, [[0, 'glass']]],
          ],
          frame: { mat: 'paint', tint: '#70757a' },
          fill: LIME,
          e: 0.06,
          deep: 0.14,
          side: LIME,
          sill: GREY,
          ledge: [0.06, 0.05, 0.05],
          room: 'office',
          seed,
        },
        fine,
      )
  skin(
    out,
    f,
    rect(0, 4.5, L, EAVE),
    BRICK,
    [5.2, 8].flatMap((v, k) =>
      axes.map((u, i) =>
        win(
          u,
          v,
          [
            [0, 0, 0.3, 0, 0],
            [0.4, 0, 0, 0.6, 0],
          ][k][i],
        ),
      ),
    ),
    fine,
    0,
    0.5,
  )
  skin(
    out,
    f,
    rect(0, -0.5, L, 4.5),
    LIME,
    [
      low(2.35, 391)(2.9, 1.8),
      low(1.95, 392)(6.4, 1.8),
      gridAt(
        {
          w: 1.0,
          h: 2.75,
          cols: [
            [
              0,
              [
                [2.2, 'wood'],
                [0, 'glass'],
              ],
            ],
          ],
          frame: { mat: 'paint', tint: '#4b2f2b' },
          door: { mat: 'paint', tint: '#5a3631' },
          leaf: 'panels',
          deep: 0.28,
          side: LIME,
          sill: GREY,
          room: 'hall',
          seed: 39,
        },
        fine,
      )(0.75, 0.4),
    ],
    fine,
    0.02,
    0.4,
  )
  bump(out, f, 0, -0.5, L, EAVE)
  // moulding with a row of bricks on end above it
  f.block(m, 0, 4.18, L, 4.3, 0, 0.07, { mat: 'plaster', tint: '#8d8d88' })
  f.block(m, 0, 4.3, L, 4.4, 0, 0.14, { mat: 'plaster', tint: '#a7a69f' })
  f.block(m, 0, 4.4, L, 4.5, 0, 0.05, { mat: 'plaster', tint: '#8d8d88' })
  f.panel(m, 0, 4.5, L, 4.74, 0.004, clinker('#875546', true))
  overhang(out, [A, B], Z + EAVE, 0.6, 0.96, SOFFIT, fine, RIM, RIM)
  const top = windows({ w: 1.2, h: 1.15, sashes: [1], deep: 0.05, side: WHITE, sill: ZINC, e: 0.07 }, fine),
    ZN: Paint = { mat: 'metal', tint: '#8c9194' }
  dormerBox(
    out,
    f,
    {
      u0: 1.1,
      u1: 5.4,
      v0: 11,
      v1: 12.6,
      eave: EAVE,
      tan: 0.96,
      skin: ZN,
      lid: { mat: 'metal', tint: '#c3c6c5' },
      list: [top(2.2, 11.25), top(4.3, 11.25)],
      over: 0.08,
    },
    fine,
  )
  dormerBox(
    out,
    f,
    {
      u0: 6.3,
      u1: 9.3,
      v0: 11,
      v1: 12.6,
      eave: EAVE,
      tan: 0.96,
      skin: ZN,
      lid: { mat: 'metal', tint: '#c3c6c5' },
      list: [top(7.1, 11.25), top(8.5, 11.25)],
      over: 0.08,
    },
    fine,
  )
  chimney(out, 180.2, 130.8, Z + 14.2, Z + 16.9, 0.7, 0.7, 0, BRICK, fine ? 2 : 0)
  chimney(out, 184.2, 130.8, Z + 14.2, Z + 16.9, 0.7, 0.7, 0, BRICK, fine ? 2 : 0)
  if (!fine) return out
  f.block(m, 0.5, 3.52, 2.0, 3.6, 0, 0.5, { mat: 'metal', tint: '#6f7375' })
  number(out, f, 2.1, 2.75, '39', 0.03)
  f.block(m, 0, -0.5, 0.75, 0.75, 0.02, 0.05, { mat: 'plaster', tint: '#9a9b98' })
  f.block(m, 1.75, -0.5, L, 0.75, 0.02, 0.05, { mat: 'plaster', tint: '#9a9b98' })
  pipe(out, f, L - 0.22, EAVE - 0.66, 0.45, 0.67, ZINC)
  pipe(out, f, 0.2, EAVE - 0.66, 0.15, 0.67, ZINC)
  foot(out, f, L, 0.6)
  return out
}

/** No. 40: brick with pale joints, windows in pairs, under a slab of concrete a red toy shop and a dark café. */
function no40(fine: boolean) {
  const A: V2 = [184.68, 124.67],
    B: V2 = [197.8, 125.98],
    Z = 56.4,
    EAVE = 9.9,
    { f, L } = line(A, B, Z),
    BRICK: Paint = clinker('#98665d'),
    RED: Paint = { mat: 'paint', tint: '#a02d31' },
    out = house(
      PLANS.n40,
      {
        ...plain,
        wall: BRICK,
        roof: { mat: 'roof-tile', tint: '#85695a' },
        floors: 3,
        bay: 2.75,
        win: { frame: '#e6e5df', w: 1.3, h: 1.35, sashes: 1, transom: 0, bars: [1, 1], deep: 0.12 },
        eave: 0.7,
        gutter: null,
        verge: 0.05,
        wear: 1,
      },
      [[A, B]],
      fine,
    ),
    m = out.m,
    POST: Paint = { mat: 'concrete', tint: '#b9b2a4' },
    look = {
      w: 1.22,
      h: 1.4,
      sashes: [1],
      deep: 0.1,
      side: REVEAL,
      stone: { e: 0.04, foot: 0.03, d: 0.012, p: REVEAL },
      sill: WHITE,
      ledge: [0.05, 0.045, 0.02] as [number, number, number],
      shutter: '#dcdbd6',
      e: 0.085,
    },
    win = windows(look, fine),
    pairs = [2.65, 6.6, 10.55]
  skin(
    out,
    f,
    rect(0, 4.1, L, EAVE),
    BRICK,
    [5, 7.9].flatMap((v, k) =>
      pairs.flatMap((u, i) => [win(u - 0.69, v, k && i === 1 ? 0.5 : 0), win(u + 0.69, v, !k && i === 2 ? 0.35 : 0)]),
    ),
    fine,
    0,
    0.5,
  )
  for (const v of [5, 7.9]) for (const u of pairs) f.block(m, u - 0.075, v - 0.03, u + 0.075, v + 1.4, 0, 0.02, POST)
  // two joints filled with a pale paste run up the wall
  if (fine) for (const u of [4.62, 8.57]) f.panel(m, u - 0.03, 4.1, u + 0.03, EAVE - 0.4, 0.006, { mat: 'plaster', tint: '#bfb09f' })
  // the slab, a metre deep, thinner towards its edge
  const q = (u: number, v: number, d: number) => f.at(u, v, d)
  m.face([q(0, 4.22, 0), q(0, 4.22, 1.1), q(L, 4.22, 1.1), q(L, 4.22, 0)], SLAB)
  m.face([q(0, 3.92, 0), q(L, 3.92, 0), q(L, 4.08, 1.1), q(0, 4.08, 1.1)], { mat: 'plaster', tint: '#e4e3dd' })
  m.face([q(0, 4.08, 1.1), q(L, 4.08, 1.1), q(L, 4.22, 1.1), q(0, 4.22, 1.1)], SLAB)
  m.face([q(0, 3.92, 0), q(0, 4.08, 1.1), q(0, 4.22, 1.1), q(0, 4.22, 0)], SLAB)
  m.face([q(L, 4.08, 1.1), q(L, 3.92, 0), q(L, 4.22, 0), q(L, 4.22, 1.1)], SLAB)
  if (fine) f.block(m, 0, 4.2, L, 4.24, 1.08, 1.13, { mat: 'metal', tint: '#6d6f6c' })
  // left: red piers, a red board, the shop itself set back
  skin(out, f, rect(0, -0.5, 6.7, 3.95), clinker('#9f3c39'), [gap(0.45, -0.2, 6.25, 3.9)], fine, 0, 0)
  const g = recess(out, f, 0.45, -0.2, 6.25, 3.9, 1.25, RED, { mat: 'paving', tint: '#8d8a83' }, WHITE)
  if (fine)
    out.on(
      g,
      grid(
        {
          w: 5.8,
          h: 3.8, // up to the lid, or one would look through the house
          cols: [
            [
              0,
              [
                [0.5, 'solid'],
                [2.1, 'show'],
                [0.8, 'glass'],
                [0, 'solid'],
              ],
            ],
            [
              1.05,
              [
                [2.6, 'leaf'],
                [0.8, 'glass'],
                [0, 'solid'],
              ],
            ],
            [
              0,
              [
                [0.5, 'solid'],
                [2.1, 'show'],
                [0.8, 'glass'],
                [0, 'solid'],
              ],
            ],
          ],
          frame: WHITE,
          fill: RED,
          deep: 0,
          side: WHITE,
          goods: 'pots',
          behind: [{ sheets: [4, 4, 0.06, 0.96] }, { sheets: [2, 3, 0.05, 0.95] }, { sheets: [3, 4, 0.34, 0.97] }],
          stage: 1,
          seed: 40,
        },
        fine,
      ),
      0,
      0.3,
      0.08,
    )
  else g.panel(m, 0, 0.3, 5.8, 3.4, 0.02, { mat: 'plain', tint: '#7d868a' })
  g.block(m, 0, 0, 5.8, 0.3, 0, 0.1, RED)
  bump(out, g, 0, 0, 5.8, 4)
  f.block(m, 0.45, 3.25, 6.25, 3.9, -0.2, -0.12, RED)
  f.block(m, 3.45, -0.5, 3.85, 3.9, -0.4, 0, RED)
  bump(out, f, 3.45, -0.5, 3.85, 3.9)
  letters(out, f, 2.0, 3.57, 2.2, 0.36, 'Spielbrett', '#efe7da', -0.1)
  // right: white piers and a wide dark window with rings of light in it
  const EBONY: Paint = { mat: 'paint', tint: '#34353a' }
  skin(
    out,
    f,
    rect(6.7, -0.5, L, 3.95),
    LIME,
    [
      gridAt(
        {
          w: 1.15,
          h: 2.95,
          cols: [
            [
              0,
              [
                [2.3, 'leaf'],
                [0, 'glass'],
              ],
            ],
          ],
          frame: EBONY,
          deep: 0.45,
          side: LIME,
          sill: GREY,
          room: 'shop',
          seed: 401,
        },
        fine,
      )(7.45, 0.25),
      gridAt(
        {
          w: 3.7,
          h: 2.85,
          cols: [
            [
              0,
              [
                [0.55, 'solid'],
                [0, 'show'],
              ],
            ],
          ],
          frame: EBONY,
          fill: EBONY,
          e: 0.08,
          deep: 0.45,
          side: LIME,
          sill: GREY,
          goods: 'food',
          lamps: true,
          stage: 1.2,
          seed: 402,
        },
        fine,
      )(8.75, 0.35),
    ],
    fine,
    0,
    0.3,
  )
  bump(out, f, 0, -0.5, 0.45, EAVE)
  bump(out, f, 6.25, -0.5, L, EAVE)
  bump(out, f, 0.45, 3.9, 6.25, EAVE)
  overhang(out, [A, B], Z + EAVE, 0.7, 0.92, SOFFIT, fine, RIM, RIM)
  const top = windows({ w: 1.25, h: 1.1, sashes: [1], deep: 0.05, side: WHITE, sill: ZINC, e: 0.07 }, fine)
  dormerBox(
    out,
    f,
    {
      u0: 1.3,
      u1: 11.7,
      v0: 10.25,
      v1: 12,
      eave: EAVE,
      tan: 0.92,
      skin: { mat: 'metal', tint: '#77716a' },
      lid: { mat: 'roof-tile', tint: '#85695a' },
      list: [2.4, 4.5, 6.6, 8.7, 10.6].map(u => top(u, 10.55)),
      over: 0.15,
    },
    fine,
  )
  chimney(out, 195.6, 131.7, Z + 13.8, Z + 16.9, 1.0, 1.6, 0.1, LIME, fine ? 3 : 0)
  if (!fine) return out
  // three almonds of light behind the glass
  for (const [u, lean] of [
    [9.95, 0.35],
    [10.4, 0],
    [10.85, -0.35],
  ]) {
    const [c, s] = [Math.cos(lean), Math.sin(lean)]
    tube(
      m,
      Array.from({ length: 17 }, (_, k) => {
        const a = (k / 16) * 6.2832,
          [x, y] = [Math.sin(a) * 0.13, -Math.cos(a) * 0.2]
        return f.at(u + x * c - y * s, 2.58 + x * s + y * c, -0.56)
      }),
      0.012,
      5,
      { mat: 'glow', tint: '#ffe08a' },
    )
  }
  letters(out, f, 10.4, 2.05, 1.5, 0.2, 'Mandel & Mohn', '#f3ead6', -0.46)
  number(out, f, 7.08, 2.4, '40')
  // a rack with cards before the toy shop
  for (const u of [0.95, 1.55]) {
    f.block(m, u - 0.22, 0.12, u + 0.22, 1.75, -0.95, -0.75, { mat: 'metal', tint: '#b9bbbb' })
    for (let i = 0; i < 6; i++)
      for (let k = 0; k < 3; k++)
        f.block(m, u - 0.2 + k * 0.137, 0.3 + i * 0.24, u - 0.08 + k * 0.137, 0.47 + i * 0.24, -0.75, -0.735, {
          mat: 'plain',
          tint: ['#c9a24a', '#5d8aa0', '#d8d2c4', '#a5483f', '#6f8f5c'][(i * 3 + k * 2) % 5],
        })
  }
  pipe(out, f, L - 0.15, EAVE - 0.73, 4.3, 0.77, ZINC)
  foot(out, f, L, 0.5)
  return out
}

export default landmark({
  title: 'Frauenstraße 39 and 40',
  sources: [
    'Geobasis NRW, building models, surface model and aerial picture (dl-de/zero-2-0)',
    'https://www.mapillary.com/app/?pKey=1302814541496611',
    'https://www.mapillary.com/app/?pKey=1060322176091775',
  ],
  at: [197, 130],
  bearing: 180, // the program works in the block's own axes
  z: 57,
  build({ fine }) {
    const out = new Part()
    for (const part of [no39(fine), no40(fine)]) out.put(part, [-197, -130, -57])
    return bond(out)
  },
})
