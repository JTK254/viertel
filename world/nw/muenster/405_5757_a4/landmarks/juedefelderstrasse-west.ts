// Jüdefelderstraße 1, 3 and 5, the west side between the corner of Frauenstraße and the school. No. 1 stands on a storey of grey render and has
// two French balconies over each other, no. 3 a narrow strip for the stairs that stands back in the wall, no. 5 a shaft of pale concrete with
// rows of slits, white boxed eaves and dormers in red tiles.
//
// MEASURED: outlines and ridges from the survey; openings, dormers, eaves and the shaft from street photos of June 2024 whose cameras were
// solved from corners that the survey knows, about 0.1 m; where the dormers and chimneys stand from the aerial picture as well.
// ASSUMED: the backs, the rooms, the doors behind the parked cars, the plain door of no. 5 beside its shaft. The bare frame of an awning at no. 1
// hangs there as in the photo; what the photo shows of names stays out.
import type { Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { type Face, tube } from '../../../../../kit/shapes.ts'
import {
  bond,
  bump,
  chimney,
  clinker,
  COOL,
  DARK,
  foot,
  gap,
  grid,
  gridAt,
  house,
  line,
  number,
  pipe,
  railing,
  recess,
  rect,
  roofWindow,
  skin,
  step,
  WHITE,
  windows,
  ZINC,
} from './fronts.ts'
import { boards, gutter, GUTTER, PLAIN, settle, tiles } from './gasse.ts'
import { ground, PLANS } from './plans.ts'

const A: V2 = [213.61, 142.84], // the joint with no. 41
  B: V2 = [209.58, 151.48], // between 1 and 3
  C: V2 = [204.86, 160.92], // between 3 and 5
  D: V2 = [198.54, 173.43], // the end of no. 5
  FRAME: Paint = { mat: 'plaster', tint: '#d5d3cc' },
  PANEL: Paint = { mat: 'plaster', tint: '#b8b3a8' },
  SLAB: Paint = { mat: 'concrete', tint: '#c9c7c0' },
  RAFTER: Paint = { mat: 'wood', tint: '#6d6258' },
  EAVES: Paint = { mat: 'wood', tint: '#4a423c' },
  STEEL: Paint = { mat: 'metal', tint: '#8f9391' },
  BLACK: Paint = { mat: 'plain', tint: '#1d1b19' },
  IRON: Paint = { mat: 'paint', tint: '#26282a' }

/** Open eaves: dark boards that follow the slope, the rafters under them, a gutter in front. `top`: where the tiles would meet the wall. */
function tails(out: Part, f: Face, L: number, top: number, over: number, tan: number, fine: boolean) {
  const m = out.m,
    [z0, z1] = [top - 0.06, top - tan * over - 0.06]
  m.face([f.at(0, z0, 0), f.at(L, z0, 0), f.at(L, z1, over), f.at(0, z1, over)], EAVES)
  f.block(m, 0, z1 - 0.01, L, z1 + 0.2, over - 0.03, over + 0.015, EAVES)
  if (!fine) return
  for (let i = 0, n = Math.round(L / 0.72); i < n; i++) {
    const [l, r] = [((i + 0.5) * L) / n - 0.045, ((i + 0.5) * L) / n + 0.045],
      a = (u: number, v: number, d: number) => f.at(u, v, d),
      [p, q] = [z0 - 0.12, z1 - 0.12]
    m.face([a(l, p, 0), a(l, q, over), a(l, z1, over), a(l, z0, 0)], RAFTER)
    m.face([a(r, p, 0), a(r, z0, 0), a(r, z1, over), a(r, q, over)], RAFTER)
    m.face([a(l, p, 0), a(r, p, 0), a(r, q, over), a(l, q, over)], RAFTER)
    m.face([a(l, q, over), a(r, q, over), a(r, z1, over), a(l, z1, over)], RAFTER)
  }
  gutter(m, f, 0, L, z1 + 0.05, over + 0.01, GUTTER)
}

/** A dormer under a flat lid. Its front stands `back` behind the wall, the lid ends `meet` behind it in the slope; its sides are hung with tiles. */
function dormer(
  out: Part,
  f: Face,
  o: {
    u0: number
    u1: number
    back: number
    meet: number
    eave: number
    tan: number
    front: Paint
    side: Paint
    list: (foot: number, top: number) => readonly Opening[]
  },
  fine: boolean,
) {
  const { u0, u1, back, meet, eave, tan } = o,
    m = out.m,
    [v0, top] = [eave + tan * back, eave + tan * meet],
    a = (u: number, v: number, d: number) => f.at(u, v, d)
  skin(out, f, rect(u0, v0 - 0.05, u1, top), o.front, o.list(v0, top), fine, -back, 0)
  m.face([a(u0, v0, -back), a(u0, top, -back), a(u0, top, -meet)], o.side)
  m.face([a(u1, v0, -back), a(u1, top, -meet), a(u1, top, -back)], o.side)
  f.block(m, u0 - 0.13, top, u1 + 0.13, top + 0.13, -meet - 0.3, 0.17 - back, { mat: 'paint', tint: '#d6d6d1' })
  if (!fine) return
  // roofing felt on the lid, lead at the foot, a pipe at the right corner that empties on the tiles
  m.face(
    [
      a(u0 - 0.09, top + 0.135, 0.12 - back),
      a(u1 + 0.09, top + 0.135, 0.12 - back),
      a(u1 + 0.09, top + 0.135, -meet - 0.25),
      a(u0 - 0.09, top + 0.135, -meet - 0.25),
    ],
    { mat: 'roof-flat', tint: '#7d827c' },
  )
  f.block(m, u0 - 0.04, v0 - 0.04, u1 + 0.04, v0 + 0.05, -back, 0.045 - back, { mat: 'paint', tint: '#74797c' })
  for (const u of [u0, u1]) f.block(m, u - 0.035, v0, u + 0.035, top, -back - 0.03, 0.02 - back, o.front === FRAME ? FRAME : COOLISH)
  tube(m, [a(u1 + 0.1, top + 0.02, 0.22 - back), a(u1 + 0.1, top - 0.14, 0.12 - back), a(u1 + 0.1, v0 + 0.06, 0.07 - back)], 0.03, 6, ZINC)
}
const COOLISH: Paint = { mat: 'paint', tint: '#a9a7a4' }

/** The hollow house lets the sun in through its joints: a dark sheet behind a front. */
const dim = (m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, d: number) => f.panel(m, u0, v0, u1, v1, d, BLACK)

// ---- 1: windows in broad pale frames, on a storey of grey render
function no1(fine: boolean) {
  const TOP = 66.55,
    OVER = 0.4,
    CUT = 60.48, // the render ends here
    BRICK = clinker('#7d5148'),
    RENDER: Paint = { mat: 'plaster', tint: '#7b7166' },
    { plan, tan } = settle(PLANS.j1, A, B, TOP, OVER),
    out = house(plan, { ...PLAIN, wall: BRICK, roof: tiles('#80513f'), floors: 3 }, [[A, B]], fine),
    { f, L } = line(A, B, 0),
    m = out.m,
    low = Math.min(ground(...A), ground(...B)) - 0.4,
    pane = [1, 2].map(seed =>
      windows(
        {
          w: 0.94,
          h: 1.24,
          sashes: [0.5, 0.5],
          e: 0.05,
          deep: 0.07,
          side: FRAME,
          sill: null,
          frame: COOL,
          stone: { e: 0.13, foot: 0.12, d: 0.03, p: FRAME },
          seed: 100 + seed,
        },
        fine,
      ),
    ),
    leaves = (h: number, seed: number) =>
      gridAt(
        {
          w: 2.2,
          h,
          cols: [
            [0.73, [[0, 'glass']]],
            [0.73, [[0, 'glass']]],
            [0, [[0, 'glass']]],
          ],
          frame: FRAME,
          e: 0.085,
          deep: 0.09,
          side: FRAME,
          sill: SLAB,
          ledge: [0.05, 0.05, 0.03],
          room: 'home',
          seed,
        },
        fine,
      )
  skin(
    out,
    f,
    rect(0, CUT, L, TOP - 0.05),
    BRICK,
    [
      ...[61.42, 64.07].flatMap((v, k) => [1, 2.865, 4.74].map((u, i) => pane[(i + k) % 2](u, v))),
      leaves(2.06, 111)(6.6, 60.68),
      leaves(2.08, 112)(6.6, 63.3),
    ],
    fine,
    0,
    0.3,
  )
  // the pale panels over the French balconies hide the shutters
  for (const [v0, v1] of [
    [62.74, 63.25],
    [65.38, 65.76],
  ])
    f.block(m, 6.55, v0, 8.86, v1, 0, 0.055, PANEL)
  for (const v of [60.7, 63.32]) out.on(f, railing(2.24, 0.9, 'bars', IRON, fine, 0.07), 7.7, v, 0)
  // the storey of render: a high passage, two windows of three parts
  const show = (w: number, h: number, cols: Parameters<typeof grid>[0]['cols'], seed: number) =>
    gridAt(
      { w, h, cols, frame: FRAME, e: 0.075, deep: 0.13, side: RENDER, sill: FRAME, ledge: [0.04, 0.05, 0.02], room: 'office', seed },
      fine,
    )
  skin(
    out,
    f,
    rect(0, low, L, CUT),
    RENDER,
    [
      gap(0.43, 56.95, 1.75, 60.1),
      show(
        2.62,
        1.3,
        [
          [
            0.76,
            [
              [0.84, 'glass'],
              [0, 'glass'],
            ],
          ],
          [
            0.78,
            [
              [0.84, 'drape'],
              [0, 'glass'],
            ],
          ],
          [0, [[0, 'glass']]],
        ],
        113,
      )(2.6, 58.72),
      show(
        2.42,
        1.22,
        [
          [0.6, [[0, 'glass']]],
          [0.9, [[0, 'glass']]],
          [0, [[0, 'glass']]],
        ],
        114,
      )(6.3, 58.78),
    ],
    fine,
    0,
    0.7,
  )
  f.block(m, 0, CUT - 0.02, L, CUT + 0.05, 0, 0.07, RENDER)
  bump(out, f, 0, low, L, TOP)
  tails(out, f, L, TOP, OVER, tan, fine)
  const top = windows({ w: 0.82, h: 0.9, sashes: [1], deep: 0.04, side: FRAME, sill: null, e: 0.075, frame: COOL }, fine)
  for (const [u0, u1] of [
    [0.2, 1.85],
    [3.2, 5.05],
    [6.35, 8.55],
  ])
    dormer(
      out,
      f,
      {
        u0,
        u1,
        back: 0.42,
        meet: 1.75,
        eave: TOP,
        tan,
        front: FRAME,
        side: tiles('#b5653f'),
        list: v => [0.27, 0.73].map(s => top(u0 + (u1 - u0) * s, v + 0.16)),
      },
      fine,
    )
  chimney(out, 205.15, 148.75, 70.6, 72.75, 1.1, 0.6, 2.03, BRICK, 0)
  if (!fine) {
    f.panel(m, 0.43, 56.95, 1.75, 60.1, 0.02, BLACK)
    return out
  }
  // the passage: dark, with a door a good metre back
  const DIM: Paint = { mat: 'plaster', tint: '#5d564c' },
    g = recess(out, f, 0.43, 56.95, 1.75, 60.1, 1.2, DIM, { mat: 'paving', tint: '#6f6a62' }, DIM)
  out.on(
    g,
    grid(
      {
        w: 1.32,
        h: 3.02,
        cols: [
          [
            0.98,
            [
              [2.12, 'leaf'],
              [0, 'glass'],
            ],
          ],
          [
            0,
            [
              [2.12, 'glass'],
              [0, 'glass'],
            ],
          ],
        ],
        frame: { mat: 'paint', tint: '#4d3a30' },
        e: 0.06,
        deep: 0,
        side: DIM,
        room: 'hall',
        seed: 115,
      },
      true,
    ),
    0,
    0,
    0.03,
  )
  dim(m, g, -0.3, -0.3, 1.6, 3.3, -0.3)
  f.block(m, 0.38, 56.5, 1.8, 56.95, 0, 0.16, SLAB)
  // what is left of an awning: a gable of thin tubes over the passage, double posts at its left, and the front bar hanging down
  const t = (r: number, ...l: V3[]) => tube(m, l, r, 5, STEEL),
    a = (u: number, v: number, d: number) => f.at(u, v, d)
  t(0.014, a(0.2, 60.12, 0.05), a(1.1, 60.42, 0.05), a(2, 60.12, 0.05))
  t(0.014, a(0.2, 60.12, 0.05), a(2, 60.12, 0.05))
  t(0.014, a(0.2, 60.12, 0.05), a(0.2, 59.72, 0.78), a(2, 59.72, 0.78), a(2, 60.12, 0.05))
  t(0.012, a(1.1, 60.42, 0.05), a(1.1, 59.72, 0.78))
  for (const u of [0.14, 0.27, 1.93, 2.03]) t(0.013, a(u, 60.1, 0.05), a(u, 56.9, 0.05))
  for (let v = 57.4; v < 60; v += 0.52) t(0.009, a(0.14, v, 0.05), a(0.27, v, 0.05))
  f.block(m, 0.98, 60.18, 1.22, 60.3, 0, 0.13, DARK)
  number(out, f, 2.2, 59.6, '1')
  pipe(out, f, L - 0.12, TOP - tan * OVER - 0.02, ground(...B), OVER + 0.08, { mat: 'paint', tint: '#474448' })
  foot(out, f, L, 0.6)
  return out
}

// ---- 3: a strip for the stairs that stands back, then wide windows behind grey shutters
function no3(fine: boolean) {
  const TOP = 66.4,
    OVER = 0.4,
    IN = 0.35, // how far the strip stands back
    EDGE = 1.97, // where the front begins
    BRICK = clinker('#80594f'),
    SHADE = clinker('#75524a'),
    { plan, tan } = settle(PLANS.j3, B, C, TOP, OVER),
    out = house(plan, { ...PLAIN, wall: BRICK, roof: tiles('#8a4e3a'), floors: 3 }, [[B, C]], fine),
    { f, L } = line(B, C, 0),
    m = out.m,
    low = Math.min(ground(...B), ground(...C)) - 0.4,
    TRIM: Paint = { mat: 'paint', tint: '#d3d3cf' },
    look = { deep: 0.16, side: SHADE, sill: SLAB, ledge: [0.05, 0.07, 0.02] as [number, number, number], frame: COOL, e: 0.075 },
    wide = windows({ ...look, w: 1.83, h: 1.42, sashes: [0.42, 0.58], shutter: '#a3a3a6', seed: 301 }, fine),
    less = windows({ ...look, w: 1.76, h: 1.4, sashes: [0.5, 0.5], shutter: '#a3a3a6', seed: 302 }, fine),
    under = windows({ ...look, w: 1.9, h: 1.32, sashes: [0.4, 0.6], seed: 303 }, fine)
  skin(
    out,
    f,
    rect(EDGE, low, L, TOP - 0.05),
    BRICK,
    [
      wide(4.42, 61.22, 0.94),
      less(8.28, 61.22, 0.93),
      wide(4.42, 63.86, 0.93),
      less(8.28, 63.86, 0.5),
      under(4.42, 58.72, 0),
      under(8.26, 58.8, 0),
    ],
    fine,
    0,
    0.35,
  )
  bump(out, f, EDGE, low, L, TOP)
  // the strip with its narrow windows and the door
  const slim = windows(
    { w: 0.46, h: 1.12, sashes: [1], deep: 0.07, side: TRIM, sill: SLAB, frame: COOL, e: 0.07, room: 'hall', seed: 304 },
    fine,
  )
  skin(
    out,
    f,
    rect(0, low, EDGE, TOP - 0.05),
    BRICK,
    [
      slim(1.52, 60.33),
      slim(1.52, 63.02),
      gridAt(
        {
          w: 1.12,
          h: 2.28,
          cols: [[0, [[0, 'leaf']]]],
          frame: TRIM,
          door: { mat: 'paint', tint: '#bdb8ab' },
          e: 0.09,
          deep: 0.1,
          side: TRIM,
          sill: SLAB,
          room: 'hall',
          hand: 1,
          seed: 305,
        },
        fine,
      )(0.42, 57.02),
    ],
    fine,
    -IN,
    0.35,
  )
  step(out, f, [EDGE, TOP - 0.05], [EDGE, low], -IN, 0, SHADE)
  bump(out, f, 0, low, EDGE, TOP)
  // the boards go on over the strip
  m.face([f.at(0, TOP - 0.06, -IN), f.at(EDGE, TOP - 0.06, -IN), f.at(EDGE, TOP - 0.06, 0), f.at(0, TOP - 0.06, 0)], EAVES)
  f.block(m, 0.05, 59.4, EDGE - 0.02, 59.51, -IN, 0.34, SLAB)
  tails(out, f, L, TOP, OVER, tan, fine)
  const light = windows({ w: 0.86, h: 0.78, sashes: [1], deep: 0.04, side: TRIM, sill: null, e: 0.075, frame: COOL }, fine),
    shut = (w: number) =>
      windows({ w, h: 0.82, sashes: [0.5, 0.5], deep: 0.04, side: TRIM, sill: null, e: 0.06, frame: COOL, shutter: '#9c9da2' }, fine)
  for (const [u0, u1] of [
    [0.5, 1.95],
    [3.32, 5.68],
    [7.38, 9.5],
  ])
    dormer(
      out,
      f,
      {
        u0,
        u1,
        back: 0.38,
        meet: 1.42,
        eave: TOP,
        tan,
        front: TRIM,
        side: tiles('#b5653f'),
        list: v => (u1 - u0 < 2 ? [light((u0 + u1) / 2, v + 0.13)] : [shut(u1 - u0 - 0.3)((u0 + u1) / 2, v + 0.1, 1)]),
      },
      fine,
    )
  if (!fine) return out
  // a second dark sheet: the strip and its cheek let the sun in
  dim(m, f, -0.1, low, EDGE + 0.6, TOP + 0.3, -IN - 0.5)
  f.block(m, 0.36, 56.5, 1.6, 57.02, -IN, 0.02, SLAB)
  number(out, f, EDGE + 0.2, 59.52, '3')
  foot(out, f, L, 0.5)
  return out
}

// ---- 5: plum-coloured brick, a shaft of concrete with slits, pale boxed eaves, dormers in red tiles
function no5(fine: boolean) {
  const TOP = 66.1,
    OVER = 0.6,
    BRICK = clinker('#694847'),
    SHADE = clinker('#5e403d'),
    CONCRETE: Paint = { mat: 'concrete', tint: '#c0beba' },
    SHAFT = [8, 9.65, 0.28],
    { plan, tan } = settle(PLANS.j5, C, D, TOP, OVER),
    out = house(plan, { ...PLAIN, wall: BRICK, roof: tiles('#a0503a'), floors: 3 }, [[C, D]], fine),
    { f, L } = line(C, D, 0),
    m = out.m,
    low = Math.min(ground(...C), ground(...D)) - 0.5,
    look = {
      deep: 0.05,
      side: FRAME,
      sill: SLAB,
      ledge: [0.05, 0.06, 0.02] as [number, number, number],
      frame: COOL,
      e: 0.08,
      stone: { e: 0.05, foot: 0.04, d: 0.012, p: FRAME },
    },
    two = windows({ ...look, w: 1.52, h: 1.14, sashes: [0.5, 0.5], shutter: '#aeaeae', seed: 501 }, fine),
    mid = windows({ ...look, w: 1.2, h: 1.14, sashes: [0.5, 0.5], seed: 502 }, fine),
    end = windows({ ...look, w: 0.96, h: 1.14, sashes: [1], seed: 503 }, fine),
    [s0, s1, sd] = SHAFT
  skin(
    out,
    f,
    rect(0, low, L, TOP - 0.1),
    BRICK,
    [
      ...[61.26, 63.9].flatMap((v, k) => [two(2.42, v, k ? 0.42 : 0), mid(6.25, v, 0), end(12.11, v, 0)]),
      two(2.52, 58.72, 0),
      mid(6.27, 58.76, 0),
      gap(8.12, 57.12, 9.53, 59.6),
      gridAt(
        {
          w: 1.62,
          h: 2.72,
          cols: [
            [0.81, [[0, 'wood']]],
            [0, [[0, 'wood']]],
          ],
          frame: { mat: 'paint', tint: '#3c2b28' },
          fill: { mat: 'wood', tint: '#4a352f' },
          e: 0.05,
          deep: 0.14,
          side: SHADE,
          sill: null,
          seed: 504,
        },
        fine,
      )(11.62, 57.18),
    ],
    fine,
    0,
    0.3,
  )
  bump(out, f, 0, low, L, TOP)
  // the shaft of the stairs: brick at its sides, pale slabs in front, every slab with a row of slits
  const foot5 = 59.84,
    head = TOP - tan * OVER - 0.06
  step(out, f, [s0, head], [s0, foot5], 0, sd, SHADE)
  step(out, f, [s1, foot5], [s1, head], 0, sd, SHADE)
  skin(out, f, rect(s0, foot5, s1, head), CONCRETE, [], fine, sd, 0.8)
  f.block(m, s0 - 0.1, 59.69, s1 + 0.12, foot5, 0, 0.44, SLAB)
  boards(out, [C, D], TOP, OVER, tan, { mat: 'paint', tint: '#cfccc4' }, { mat: 'paint', tint: '#b9b6ae' }, fine, GUTTER)
  const RED = tiles('#a04a38'),
    pane = windows({ w: 1.2, h: 1, sashes: [0.5, 0.5], deep: 0.05, side: FRAME, sill: null, e: 0.075, frame: COOL }, fine)
  for (const [u0, u1, ...at] of [
    [1.45, 7.45, 2.5, 6.15],
    [11.2, 13.25, 12.22],
  ])
    dormer(
      out,
      f,
      { u0, u1, back: 0.32, meet: 2.35, eave: TOP, tan, front: RED, side: RED, list: v => at.map(u => pane(u, v + 0.3)) },
      fine,
    )
  chimney(out, 200.15, 159.1, 70.8, 72.6, 0.95, 0.6, 2.03, RED, 0)
  chimney(out, 195.3, 171.2, 70.6, 72.8, 1.45, 0.9, 0.463, RED, 0)
  if (!fine) {
    f.panel(m, 8.12, 57.12, 9.53, 59.6, 0.02, BLACK)
    return out
  }
  for (let k = 0; k < 6; k++) {
    const v = 60.2 + k * 0.9
    for (let i = 0; i < 8; i++)
      f.panel(m, s0 + 0.16 + i * 0.185, v, s0 + 0.2 + i * 0.185, v + 0.42, sd + 0.004, { mat: 'plain', tint: '#4c4a49' })
    if (k) f.panel(m, s0, v - 0.245, s1, v - 0.235, sd + 0.004, { mat: 'plain', tint: '#85827d' })
  }
  // the door under it
  const g = recess(out, f, 8.12, 57.12, 9.53, 59.6, 0.6, SHADE, SLAB, SHADE)
  out.on(
    g,
    grid(
      {
        w: 1.41,
        h: 2.4,
        cols: [
          [0.98, [[0, 'leaf']]],
          [0, [[0, 'glass']]],
        ],
        frame: WHITE,
        e: 0.06,
        deep: 0,
        side: WHITE,
        room: 'hall',
        seed: 505,
      },
      true,
    ),
    0,
    0,
    0.03,
  )
  dim(m, g, -0.3, -0.3, 1.7, 2.7, -0.3)
  f.block(m, 8.02, 56.6, 9.63, 57.12, 0, 0.2, SLAB)
  number(out, f, 9.85, 59.1, '5')
  pipe(out, f, 0.14, TOP - tan * OVER - 0.02, ground(...C), OVER + 0.08, { mat: 'paint', tint: '#5a5654' })
  roofWindow(out, f, 9, 4.4, TOP, tan, 0.9, 1.1)
  roofWindow(out, f, 3.1, 4.2, TOP, tan, 0.7, 0.9)
  foot(out, f, L, 0.5)
  return out
}

export default landmark({
  title: 'Jüdefelderstraße 1, 3 and 5',
  sources: [
    'Geobasis NRW, building models, surface model and aerial picture (dl-de/zero-2-0)',
    'https://www.mapillary.com/app/?pKey=1009670927445965', // June 2024
    'https://www.mapillary.com/app/?pKey=483158954183091',
  ],
  at: [206, 158],
  bearing: 180, // the program works in the block's own axes
  z: 57,
  build({ fine }) {
    const out = new Part()
    for (const make of [no1, no3, no5]) out.put(make(fine), [-206, -158, -57])
    return bond(out)
  },
})
