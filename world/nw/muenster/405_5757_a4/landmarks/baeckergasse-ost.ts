// Bäckergasse, north side, eastern half: from the house with the climbing plant to the last one before the corner of Krummer Timpen.
//
// MEASURED: see gasse.ts. The photos misjudge heights by 0 to 26 %, each in its own way; the laser model of the surface gave the scale for
// every house. ASSUMED: the ground floor of the second house, which a passer-by hides, and the yards.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, tube } from '../../../../../kit/shapes.ts'
import type { SurveyBuilding } from '../../../../../kit/types.ts'
import { bond, chimney, clinker, creeper, gap, grid, gridAt, line, recess, rect, roofWindow, skin, WHITE } from './fronts.ts'
import {
  casements,
  cellar,
  CEMENT,
  cm,
  cornice,
  drain,
  flip,
  framed,
  front,
  J,
  lid,
  lintel,
  louvres,
  PIPE,
  portal,
  SAND,
  shell,
  slab,
  SLATE,
  tiles,
  upright,
} from './gasse.ts'
import { ground, PLANS } from './plans.ts'

const xy = (f: Face, u: number): V2 => [f.at(u, 0)[0], f.at(u, 0)[1]]

/** A door deep in the wall: the way in, its sides, the leaf at the back with a light above it. */
function entrance(
  out: Part,
  f: Face,
  u0: number,
  z: number,
  u1: number,
  v1: number,
  o: { deep?: number; side?: Paint; frame?: Paint; leaf: Paint; kind?: 'boards' | 'panels' | 'flat'; light?: boolean; seed: number },
  fine: boolean,
) {
  const g = recess(out, f, u0, z, u1, v1, o.deep ?? 0.42, o.side ?? SAND, CEMENT, { mat: 'paint', tint: '#8d877c' })
  out.on(
    g,
    grid(
      {
        w: u1 - u0,
        h: v1 - z,
        cols: [
          [
            0,
            o.light === false
              ? [[0, 'wood']]
              : [
                  [2.05, 'wood'],
                  [0, 'glass'],
                ],
          ],
        ],
        frame: o.frame ?? WHITE,
        door: o.leaf,
        leaf: o.kind ?? 'panels',
        e: 0.06,
        deep: 0,
        side: o.side ?? SAND,
        room: 'hall',
        seed: o.seed,
      },
      fine,
    ),
    0,
    0,
    0.02,
  )
  return g
}

// ---- 10: pale frames, shutters nearly down, an old climbing plant along the whole front
function no10(fine: boolean) {
  const BRICK = clinker('#815f58'),
    UP = upright('#80564e'),
    TILE = tiles('#b06a4d'),
    TOP = 64.95,
    OVER = 0.16,
    up = framed(0.96, 1.44, fine, { shutter: '#a5a9aa', bars: [2, 4], seed: 101 }),
    low = framed(0.86, 1.44, fine, { bars: [2, 4], seed: 102 }),
    r = front(
      {
        plan: PLANS.b10,
        a: J[9],
        b: J[10],
        top: TOP,
        over: OVER,
        bare: true,
        brick: BRICK,
        tile: TILE,
        list: [
          up(1.47, 62.39, 0.92),
          up(3.2, 62.39, 0.95),
          up(5.15, 62.39, 0.88),
          low(3.3, 59.64),
          low(5.25, 59.64),
          gap(1.07, 57.9, 1.93, 61.08),
        ],
      },
      fine,
    ),
    { out, m, f, L, tan } = r,
    z = 58.56
  entrance(
    out,
    f,
    1.07,
    z,
    1.93,
    61.08,
    { side: { mat: 'dressed', tint: '#a89c84' }, leaf: { mat: 'paint', tint: '#cfd0cb' }, kind: 'flat', seed: 103 },
    fine,
  )
  portal(m, f, 1.07, 57.9, 1.93, 61.08)
  slab(out, f, 0.85, 57.8, 2.15, z, 0.34)
  for (const [u, w] of [
    [1.5, 1.1],
    [3.3, 1.1],
    [5.25, 1.1],
  ])
    lintel(m, f, u - w / 2, u + w / 2, 61.2, UP)
  cornice(out, f, L, [
    [64.12, 64.26, 0.05, BRICK],
    [64.26, 64.4, 0.1, BRICK],
    [64.4, 64.54, 0.15, BRICK],
    [64.54, 64.68, 0.2, BRICK],
  ])
  const RIB: Paint = { mat: 'paint', tint: '#4b4f52' },
    pane = casements(0.95, 0.78, RIB, fine, { deep: 0.05, sill: null, bars: [2, 2], seed: 104 })
  lid(
    out,
    f,
    {
      u0: 1,
      u1: 5.95,
      back: 0.65,
      v1: 66.75,
      meet: 2.8,
      eave: TOP,
      tan,
      tile: TILE,
      skin: RIB,
      list: v => [1.7, 2.9, 4.1, 5.3].map(u => pane(u, v + 0.12)),
    },
    fine,
  )
  for (const u of [2.2, 4.72]) roofWindow(out, f, u, 2.95, TOP, tan, 0.82, 0.9)
  if (!fine) return out
  for (let u = 1.05; u < 5.9; u += 0.16) f.block(m, u, TOP + tan * 0.65, u + 0.03, 66.74, -0.65, -0.63, RIB)
  cellar(m, f, 4.85, 58.12, 5.65, 58.42, fine)
  f.block(m, 2.15, 59.92, 2.65, 60.3, 0, 0.02, { mat: 'paint', tint: '#dfe3e2' })
  // the plant: two stems wound round each other on a white lattice, then along under the upper windows
  const LATTICE: Paint = { mat: 'paint', tint: '#dedcd3' },
    WOOD: Paint = { mat: 'bark', tint: '#8c7a6b' }
  for (let u = 3.83; u < 4.36; u += 0.17) f.block(m, u - 0.009, 58.35, u + 0.009, 60.2, 0.02, 0.04, LATTICE)
  for (let v = 58.5; v < 60.2; v += 0.24) f.block(m, 3.8, v - 0.009, 4.38, v + 0.009, 0.04, 0.055, LATTICE)
  for (const s of [-1, 1])
    tube(
      m,
      Array.from({ length: 9 }, (_, i): V3 => {
        const t = i / 8
        return f.at(4.16 + s * 0.05 * Math.cos(t * 9) + t * 0.12, 58.2 + t * 3.25, 0.09 + s * 0.045 * Math.sin(t * 9))
      }),
      i => 0.055 - i * 0.0026,
      6,
      WOOD,
    )
  tube(
    m,
    [f.at(4.28, 61.4, 0.09), f.at(3.6, 61.72, 0.1), f.at(2.5, 61.8, 0.1), f.at(1.4, 61.95, 0.09), f.at(0.3, 61.85, 0.08)],
    0.03,
    5,
    WOOD,
  )
  tube(m, [f.at(4.28, 61.4, 0.09), f.at(4.9, 61.78, 0.1), f.at(5.8, 61.9, 0.09), f.at(6.6, 61.8, 0.08)], 0.028, 5, WOOD)
  creeper(
    out,
    f,
    [
      [0.35, 61.85, 0.14, 0.27],
      [0.95, 61.98, 0.16, 0.3],
      [1.6, 61.9, 0.17, 0.3],
      [2.25, 61.86, 0.18, 0.33],
      [2.9, 61.76, 0.17, 0.32],
      [3.55, 61.84, 0.19, 0.34],
      [4.15, 61.66, 0.2, 0.36],
      [4.35, 61.05, 0.17, 0.26],
      [4.8, 61.9, 0.18, 0.32],
      [5.45, 61.86, 0.17, 0.3],
      [6.1, 61.95, 0.15, 0.27],
    ],
    fine,
  )
  chimney(out, 107.75, 68.75, 69.2, 71.2, 0.55, 0.55, -0.34, { mat: 'plaster', tint: '#aaa69c' }, 1)
  return out
}

// ---- 11: the narrow one next to it
function no11(fine: boolean) {
  const BRICK = clinker('#7f5d57'),
    UP = upright('#80564e'),
    TILE = tiles('#94755f'),
    TOP = 64.95,
    up = framed(1, 1.44, fine, { bars: [2, 4], seed: 111 }),
    low = framed(1.01, 1.44, fine, { bars: [2, 4], seed: 112 }),
    r = front(
      {
        plan: PLANS.b11,
        a: J[10],
        b: J[11],
        top: TOP,
        over: 0.14,
        bare: true,
        brick: BRICK,
        tile: TILE,
        list: [up(1, 62.39), up(2.6, 62.39), up(4.2, 62.39), low(1, 59.64), gap(2.32, 57.9, 3.24, 61.08)],
      },
      fine,
    ),
    { out, m, f, L, tan } = r,
    z = 58.62
  entrance(
    out,
    f,
    2.32,
    z,
    3.24,
    61.08,
    { leaf: { mat: 'paint', tint: '#5d4636' }, frame: { mat: 'paint', tint: '#4b382b' }, seed: 113 },
    fine,
  )
  portal(m, f, 2.32, 57.9, 3.24, 61.08)
  slab(out, f, 2.1, 57.8, 3.46, 58.5, 0.62)
  slab(out, f, 2.16, 57.8, 3.4, z, 0.32)
  for (const u of [1, 2.78]) lintel(m, f, u - 0.6, u + 0.6, 61.2, UP)
  cornice(out, f, L, [
    [64.2, 64.34, 0.06, { mat: 'paint', tint: '#b9b09c' }],
    [64.34, 64.7, 0.16, { mat: 'paint', tint: '#c4bba6' }],
  ])
  const pane = casements(0.92, 0.56, SLATE, fine, { deep: 0.05, sill: null, bars: [1, 1], seed: 114 })
  lid(
    out,
    f,
    {
      u0: 1.05,
      u1: 4.35,
      back: 1.2,
      v1: 67.2,
      meet: 2.9,
      eave: TOP,
      tan,
      tile: TILE,
      list: v => [1.7, 2.7, 3.7].map(u => pane(u, v + 0.1)),
    },
    fine,
  )
  roofWindow(out, f, 1.85, 3, TOP, tan, 0.82, 0.95)
  if (!fine) return out
  cellar(m, f, 0.6, 58.18, 1.4, 58.5, fine)
  return out
}

// ---- 12: the long one: white louvred shutters above, pale frames below, three dormers far back
function no12(fine: boolean) {
  const BRICK = clinker('#80605c'),
    UP = upright('#7e564f'),
    TILE = tiles('#bb6d4c'),
    TOP = 65,
    up = casements(1.05, 1.34, BRICK, fine, { bars: [2, 3], seed: 121 }),
    pale = (u: number, w: number, seed: number) => framed(w, 1.72, fine, { bars: [2, 4], seed })(u, 59.59),
    r = front(
      {
        plan: PLANS.b12,
        a: J[11],
        b: J[12],
        top: TOP,
        over: 0.18,
        bare: true,
        brick: BRICK,
        tile: TILE,
        list: [
          ...[1.85, 4.3, 6.55, 8.75, 11].map(u => up(u, 62.66)),
          pale(1.9, 1.46, 122),
          pale(4.55, 1.36, 123),
          pale(6.7, 1.16, 124),
          pale(8.95, 1.16, 125),
          gap(10.62, 57.9, 11.83, 61.31),
        ],
      },
      fine,
    ),
    { out, m, f, L, tan } = r
  for (const u of [1.85, 4.3, 6.55, 8.75, 11]) {
    louvres(m, f, u, 62.66, 1.05, 1.34, fine)
    lintel(m, f, u - 0.52, u + 0.52, 64, UP, 0.17)
  }
  for (const [u, w] of [
    [1.9, 1.7],
    [4.55, 1.6],
    [6.7, 1.4],
    [8.95, 1.4],
    [11.23, 1.45],
  ])
    lintel(m, f, u - w / 2, u + w / 2, 61.43, UP)
  const z = 58.55,
    g = recess(out, f, 10.62, z, 11.83, 61.31, 1.25, SAND, CEMENT, { mat: 'paint', tint: '#5a544c' }),
    DARK: Paint = { mat: 'paint', tint: '#3b302a' }
  out.on(
    g,
    grid(
      {
        w: 1.21,
        h: 61.31 - z,
        cols: [
          [
            0,
            [
              [0.5, 'solid'],
              [2.05, 'wood'],
              [0, 'glass'],
            ],
          ],
        ],
        frame: DARK,
        fill: CEMENT,
        door: { mat: 'paint', tint: '#4b3a30' },
        leaf: 'panels',
        e: 0.06,
        deep: 0,
        side: DARK,
        room: 'dark',
        seed: 126,
      },
      fine,
    ),
    0,
    0,
    0.02,
  )
  // three steps inside, up to the door
  for (const [v, d] of [
    [0.17, 0.85],
    [0.34, 0.56],
    [0.5, 0.28],
  ])
    g.block(m, 0, 0, 1.21, v, 0, d, CEMENT)
  portal(m, f, 10.62, 57.9, 11.83, 61.31)
  slab(out, f, 10.1, 57.8, 12.15, z, 0.36)
  cornice(
    out,
    f,
    L,
    [
      [64.17, 64.3, 0.07, { mat: 'paint', tint: '#9f9a90' }],
      [64.3, 64.7, 0.17, { mat: 'paint', tint: '#aaa59a' }],
    ],
    { mat: 'paint', tint: '#5d6163' },
  )
  const pane = casements(0.72, 0.62, SLATE, fine, { deep: 0.05, sill: null, bars: [2, 2], seed: 127 })
  for (const u0 of [1.25, 4.4, 8.05])
    lid(
      out,
      f,
      {
        u0,
        u1: u0 + 2.6,
        back: 1.3,
        v1: 67.42,
        meet: 3.4,
        eave: TOP,
        tan,
        tile: TILE,
        list: v => [0.5, 1.3, 2.1].map(u => pane(u0 + u, v + 0.1)),
      },
      fine,
    )
  chimney(out, 118.05, 65.95, 70.2, 72.7, 1.3, 0.75, -0.3, { mat: 'plaster', tint: '#b7b3a9' }, fine ? 3 : 0)
  if (!fine) return out
  for (const [u0, u1] of [
    [1.5, 2.3],
    [4.2, 5],
    [6.15, 6.95],
    [8.55, 9.25],
  ])
    cellar(m, f, u0, 58.33, u1, 58.66, fine)
  // a white rail beside the steps
  const RAIL: Paint = { mat: 'paint', tint: '#dcdcd6' }
  tube(m, [g.at(1.1, 0.92, 1.18), g.at(1.1, 1.38, 0.2)], 0.018, 5, RAIL)
  for (const d of [1.18, 0.7, 0.2]) tube(m, [g.at(1.1, d > 1 ? 0 : 0.34, d), g.at(1.1, 1.38 - (d - 0.2) * 0.47, d)], 0.012, 4, RAIL)
  for (const u of [0.07, 12.22]) drain(out, f, u, { top: 64.74, tan: 0, over: 0.17 }, PIPE)
  return out
}

// ---- 13: grey frames, a rose beside the door
function no13(fine: boolean) {
  const [A, B] = [J[12], J[13]],
    BRICK = clinker('#7d5d5a'),
    TILE = tiles('#bd7050'),
    STONE: Paint = { mat: 'dressed', tint: '#b1a898' },
    TOP = 65,
    TAN = 1.44,
    OVER = 0.36,
    { f: F, L } = line(A, B, 0),
    p = (u: number, deep: number, z = TOP + TAN * deep): V3 => F.at(u, z, -deep),
    [r0, r1, k0, k1, n0, n1] = [
      p(-0.8, 3.75),
      p(5.79, 3.75),
      p(-1.32, 6.2, 67.7),
      p(5.37, 6.2, 67.7),
      p(-1.74, 8.2, 66.9),
      p(5.03, 8.22, 66.9),
    ],
    plan: SurveyBuilding = {
      ...PLANS.b13,
      foot: [[n0, n1, B, A].flatMap(q => [Math.round(q[0] * 100), Math.round(q[1] * 100)])],
      walls: shell(57.8, [n0, n1, [...B, TOP], [...A, TOP]], { 1: [k1, r1], 3: [r0, k0] }),
      roofs: [[cm(p(0, -OVER), p(L, -OVER), r1, r0)], [cm(r0, r1, k1, k0)], [cm(k0, k1, n1, n0)]],
    },
    look = { stone: { e: 0.12, foot: 0.12, d: 0.015, p: STONE }, side: STONE },
    up = framed(1.01, 1.5, fine, { ...look, bars: [2, 4], seed: 131 }),
    low = (w: number, seed: number) => framed(w, 1.68, fine, { ...look, bars: [2, 4], seed }),
    r = front(
      {
        plan,
        a: A,
        b: B,
        top: TOP,
        tan: TAN,
        over: OVER,
        brick: BRICK,
        tile: TILE,
        list: [
          up(1.55, 62.62),
          up(3.15, 62.62),
          up(4.75, 62.62),
          low(0.78, 132)(3.15, 59.54),
          low(0.96, 133)(4.9, 59.54),
          gap(1.14, 57.8, 2.16, 61.21),
        ],
      },
      fine,
    ),
    { out, m, f } = r,
    z = 58.72
  entrance(
    out,
    f,
    1.14,
    z,
    2.16,
    61.21,
    { deep: 0.36, side: STONE, frame: STONE, leaf: { mat: 'wood', tint: '#7a5a43' }, kind: 'boards', seed: 134 },
    fine,
  )
  portal(m, f, 1.14, 57.8, 2.16, 61.21, 0.14, 0.035, STONE)
  f.block(m, 1.54, 61.18, 1.76, 61.56, 0, 0.07, STONE)
  slab(out, f, 0, 57.7, 2.25, 58.56, 0.42)
  slab(out, f, 1, 57.7, 2.3, z, 0.2)
  f.block(m, 0, 57.6, 1, 58.95, 0, 0.03, CEMENT)
  f.block(m, 2.3, 57.6, L, 58.95, 0, 0.03, CEMENT)
  const pane = casements(0.95, 0.98, SLATE, fine, { deep: 0.05, sill: null, bars: [2, 2], seed: 135 })
  lid(
    out,
    f,
    {
      u0: 0.7,
      u1: 5.45,
      back: 0.45,
      v1: 67.05,
      meet: 2.85,
      eave: TOP,
      tan: TAN,
      tile: TILE,
      list: v => [1.35, 2.5, 3.65, 4.8].map(u => pane(u, v + 0.2)),
    },
    fine,
  )
  chimney(out, 128.6, 60.9, 69.8, 71.4, 0.55, 0.62, -0.37, clinker('#8d5b4c'), fine ? 1 : 0)
  if (!fine) return out
  // a niche in the wall, the lights of the cellar in the cement
  f.panel(m, 0.6, 60.5, 0.86, 61.15, 0.007, { mat: 'plain', tint: '#4b3a35' })
  const s = new Face(f.at(0, 0, 0.03), f.n, f.t)
  for (const [u0, u1] of [
    [0.35, 0.85],
    [2.55, 2.9],
    [4.6, 5.2],
  ])
    cellar(m, s, u0, 58.42, u1, 58.72, fine)
  const WOOD: Paint = { mat: 'bark', tint: '#77685a' }
  for (const k of [0, 1, 2])
    tube(
      m,
      [
        f.at(3.7 + k * 0.1, 58.1, 0.12),
        f.at(3.62 + k * 0.16, 59.4, 0.1 + k * 0.03),
        f.at(3.55 + k * 0.3, 60.9, 0.1),
        f.at(3.2 + k * 0.6, 62.1, 0.1),
      ],
      i => 0.03 - i * 0.0045,
      5,
      WOOD,
    )
  creeper(
    out,
    f,
    [
      [3.85, 59.1, 0.14, 0.2],
      [3.75, 59.9, 0.16, 0.25],
      [3.85, 60.6, 0.17, 0.28],
      [3.6, 61.35, 0.18, 0.33],
      [4.1, 61.75, 0.17, 0.33],
      [3.05, 61.9, 0.16, 0.32],
      [2.45, 62.15, 0.16, 0.28],
      [4.7, 61.95, 0.16, 0.28],
      [1.9, 62.0, 0.14, 0.23],
      [3.95, 62.6, 0.15, 0.26],
      [2.4, 62.95, 0.13, 0.2],
    ],
    fine,
    ['#6d8f4d', '#7fa15b', '#5d7f42', '#8dac69'],
  )
  drain(out, f, 6.34, { top: TOP, tan: TAN, over: OVER }, { mat: 'paint', tint: '#7b6654' })
  return out
}

// ---- 14 and 15: one long house of the seventies over a gateway: smooth dark brick, a row of windows between posts of stone
function no15(fine: boolean) {
  const [A, B] = [J[13], J[15]],
    BRICK = clinker('#6f5256'),
    UP = upright('#6a4b4f'),
    TILE = tiles('#8f857a'),
    STONE: Paint = { mat: 'dressed', tint: '#b9ae9c' },
    PALE: Paint = { mat: 'concrete', tint: '#c9c5bb' },
    ROLL = '#b8b9b6',
    G = 3.1, // the gateway ends here
    TOP = 64.72,
    OVER = 0.3,
    { f: F, L } = line(A, B, 0),
    TAN = (73.31 - TOP) / 5.95,
    p = (u: number, deep: number, z = TOP + TAN * deep): V3 => F.at(u, z, -deep),
    [r0, r1, n0, n1] = [p(-0.87, 5.95), p(11.36, 5.95), p(-1.75, 12.1, 64.8), p(11.27, 11.82, 64.93)],
    plan: SurveyBuilding = {
      ...PLANS.b15,
      foot: [[n0, n1, B, A].flatMap(q => [Math.round(q[0] * 100), Math.round(q[1] * 100)])],
      walls: shell(57.5, [n0, n1, [...B, TOP], [...A, TOP]], { 1: [r1], 3: [r0] }),
      roofs: [[cm(p(0, -OVER), p(L, -OVER), r1, r0)], [cm(r0, r1, n1, n0)]],
    },
    modern = {
      bars: [1, 1] as [number, number],
      sill: PALE,
      ledge: [0.05, 0.08, 0.06] as [number, number, number],
      deep: 0.16,
      shutter: ROLL,
    },
    up = casements(1.17, 1.27, BRICK, fine, { ...modern, seed: 151 }),
    row = casements(0.92, 1.16, STONE, fine, { ...modern, sashes: [1], sill: null, seed: 152 }),
    r = front(
      {
        plan,
        a: A,
        b: B,
        top: TOP,
        tan: TAN,
        over: OVER,
        low: 57.5,
        brick: BRICK,
        tile: TILE,
        list: [
          up(1.7, 62.4, 0.25),
          up(G + 1.18, 62.42, 0),
          up(G + 3.7, 62.42, 0.3),
          up(G + 6.2, 62.42, 0.5),
          row(G + 1.08, 59.55, 0.95),
          row(G + 2.45, 59.55, 0.92),
          row(G + 3.84, 59.55, 0.45),
          row(G + 5.23, 59.55, 0.38),
          gap(0.06, 57.4, 2.98, 60.62),
          gap(G + 6.64, 57.4, G + 7.76, 60.72),
        ],
      },
      fine,
    ),
    { out, m, f } = r
  // two posts of stone between the windows of the row, one sill under all of them
  for (const [u0, u1] of [
    [0.38, 0.62],
    [1.54, 1.99],
    [2.91, 3.38],
    [4.3, 4.77],
    [5.69, 5.93],
  ]) {
    const c = (u0 + u1) / 2
    for (const [a, b] of u1 - u0 > 0.3
      ? [
          [u0, c - 0.012],
          [c + 0.012, u1],
        ]
      : [[u0, u1]])
      f.block(m, G + a, 59.55, G + b, 60.71, 0, 0.03, STONE)
  }
  f.block(m, G + 0.32, 59.47, G + 6, 59.55, 0, 0.09, PALE)
  lintel(m, f, G + 0.44, G + 5.9, 60.71, UP, 0.24)
  // the gateway with its dark slats
  const z = ground(...xy(f, 1.5)) + 0.03,
    g = recess(out, f, 0.06, z, 2.98, 60.62, 0.42, BRICK, { mat: 'paving-red', tint: '#7d5b52' }, { mat: 'paint', tint: '#57504a' }),
    SLAT: Paint = { mat: 'paint', tint: '#3d322c' }
  g.panel(m, 0, 0, 2.92, 60.62 - z, 0.01, { mat: 'plain', tint: '#1d1916' })
  if (fine) for (let u = 0.03; u < 2.86; u += 0.105) g.block(m, u, 0.05, u + 0.075, 60.6 - z, 0.01, 0.045, SLAT)
  lintel(m, f, 0.1, 2.94, 60.62, UP, 0.24)
  // the door between two broad posts
  const dz = ground(...xy(f, G + 7.2)) + 0.14
  entrance(
    out,
    f,
    G + 6.64,
    dz,
    G + 7.76,
    60.72,
    { deep: 0.62, side: STONE, frame: { mat: 'paint', tint: '#4a3f38' }, leaf: { mat: 'paint', tint: '#6a5a4e' }, kind: 'flat', seed: 153 },
    fine,
  )
  portal(m, f, G + 6.64, 57.4, G + 7.76, 60.72, 0.24, 0.05, STONE)
  slab(out, f, G + 6.4, 57.3, G + 8, dz, 0.06, STONE)
  const pane = casements(1.1, 1.02, SLATE, fine, { deep: 0.05, sill: null, bars: [1, 1], seed: 154 })
  lid(
    out,
    f,
    {
      u0: 2.25,
      u1: 10.35,
      back: 0.4,
      v1: 66.72,
      meet: 2.85,
      eave: TOP,
      tan: TAN,
      tile: TILE,
      list: v => [3, 4.55, 6.1, 7.65, 9.2].map(u => pane(u + 0.2, v + 0.2)),
    },
    fine,
  )
  for (const u of [1.9, 5.33, 8.87]) roofWindow(out, f, u, 2.95, TOP, TAN, 0.92, 1.05)
  chimney(out, 130.55, 63.1, 72.4, 75.1, 0.65, 1.2, -0.34, clinker('#8a5a52'), fine ? 2 : 0)
  if (!fine) return out
  f.block(m, G + 6.05, 59.62, G + 6.35, 60.05, 0, 0.09, { mat: 'paint', tint: '#a7a6a0' }) // the letter boxes
  drain(out, f, L - 0.1, { top: TOP, tan: TAN, over: OVER }, PIPE)
  return out
}

// ---- 16: the upper floor stands out over two doors
function no16(fine: boolean) {
  const BRICK = clinker('#7e5a55'),
    TILE = tiles('#be7250'),
    PALE: Paint = { mat: 'concrete', tint: '#b9ad98' },
    TOP = 65.15,
    D = 0.66,
    OVER = 0.96, // from the wall below
    r = front(
      {
        plan: PLANS.b16,
        a: J[15],
        b: J[16],
        top: TOP,
        over: OVER,
        brick: BRICK,
        tile: TILE,
        list: [gap(0.04, 57.4, 0.95, 61.3), gap(1.45, 57.4, 2.75, 61.4)],
      },
      fine,
    ),
    { out, m, f, L, tan } = r,
    g = new Face(f.at(0, 0, D), f.n, f.t),
    END = TOP - tan * D,
    win = gridAt(
      {
        w: 2.16,
        h: 1.27,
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
        deep: 0.12,
        side: BRICK,
        sill: { mat: 'concrete', tint: '#655c57' },
        ledge: [0.07, 0.07, 0.05],
        room: 'home',
        seed: 161,
      },
      fine,
    )
  skin(out, g, rect(0, 61.77, L, END), BRICK, [win(0.7, 62.43)], fine, 0, 0.2)
  for (const [o, n, t] of [
    [f.at(0, 0, 0), flip(f.t), f.n],
    [f.at(L, 0, D), f.t, flip(f.n)],
  ] as [V3, V3, V3][])
    new Face(o, n, t).panel(m, 0, 61.5, D, END, 0, BRICK)
  f.block(m, 0, 61.5, L, 61.64, 0, D - 0.02, PALE)
  f.block(m, 0, 61.64, L, 61.78, 0, D + 0.07, PALE)
  const [z0, z1] = [ground(...xy(f, 0.5)) + 0.4, ground(...xy(f, 2.1)) + 0.16]
  entrance(
    out,
    f,
    0.04,
    z0,
    0.95,
    61.3,
    { deep: 0.75, side: BRICK, frame: { mat: 'paint', tint: '#3c302a' }, leaf: { mat: 'paint', tint: '#4a3830' }, seed: 162 },
    fine,
  )
  const h = recess(out, f, 1.45, z1, 2.75, 61.4, 0.75, BRICK, CEMENT, { mat: 'paint', tint: '#6b625a' }),
    RED: Paint = { mat: 'paint', tint: '#8d2230' }
  out.on(
    h,
    grid(
      {
        w: 1.3,
        h: 61.4 - z1,
        cols: [
          [
            0.98,
            [
              [2.1, 'wood'],
              [0, 'glass'],
            ],
          ],
          [
            0,
            [
              [2.1, 'solid'],
              [0, 'glass'],
            ],
          ],
        ],
        frame: RED,
        fill: RED,
        door: RED,
        leaf: 'flat',
        e: 0.06,
        deep: 0,
        side: RED,
        room: 'hall',
        seed: 163,
      },
      fine,
    ),
    0,
    0,
    0.02,
  )
  slab(out, f, 0, 57.4, 1.1, z0 - 0.17, 0.55)
  slab(out, f, 0, 57.4, 1, z0, 0.22)
  slab(out, f, 1.4, 57.4, 2.82, z1, 0.3)
  const pane = casements(0.7, 0.42, SLATE, fine, { deep: 0.05, sill: null, bars: [1, 1], seed: 164 })
  lid(
    out,
    f,
    {
      u0: 0.6,
      u1: 2.95,
      back: 0.95,
      v1: 66.92,
      meet: 2.4,
      eave: TOP,
      tan,
      tile: TILE,
      list: v => [1.05, 1.78, 2.5].map(u => pane(u, v + 0.08)),
    },
    fine,
  )
  if (!fine) return out
  f.block(m, 2.9, 58.3, 3.22, 58.6, 0, 0.015, { mat: 'paint', tint: '#b4b0a6' })
  for (let k = 0; k < 5; k++) f.block(m, 2.92, 58.33 + k * 0.052, 3.2, 58.352 + k * 0.052, 0.015, 0.024, { mat: 'paint', tint: '#716c64' })
  tube(m, [f.at(3.36, 61.5, 0.09), f.at(3.36, 57.9, 0.09)], 0.045, 6, PIPE)
  return out
}

// ---- 17 and 18: pale frames, deep in the wall
function no17(fine: boolean) {
  const BRICK = clinker('#7d5d5b'),
    UP = upright('#7b544e'),
    TILE = tiles('#bf7450'),
    TOP = 64.5,
    up = (w: number, seed: number) => framed(w, 1.33, fine, { bars: [2, 3], seed }),
    low = (w: number, seed: number) => framed(w, 1.4, fine, { bars: [2, 4], seed }),
    r = front(
      {
        plan: PLANS.b17,
        also: [PLANS.b18],
        a: J[16],
        b: J[18],
        top: TOP,
        brick: BRICK,
        tile: TILE,
        list: [
          up(1.14, 171)(1.85, 62.38),
          up(0.9, 172)(4.15, 62.38),
          up(1.06, 173)(6.55, 62.38),
          low(1.01, 174)(4.03, 59.6),
          low(1.06, 175)(6.45, 59.6),
          gap(1.02, 57.4, 2.08, 61),
        ],
      },
      fine,
    ),
    { out, m, f, tan } = r,
    z = 58.3
  entrance(
    out,
    f,
    1.02,
    z,
    2.08,
    61,
    { deep: 0.55, leaf: { mat: 'paint', tint: '#6b5140' }, frame: { mat: 'paint', tint: '#584234' }, seed: 176 },
    fine,
  )
  portal(m, f, 1.02, 57.4, 2.08, 61)
  slab(out, f, 0.7, 57.4, 2.35, z, 0.36)
  for (const u of [1.55, 4.03, 6.45]) lintel(m, f, u - 0.6, u + 0.6, 61.13, UP)
  const pane = casements(0.95, 0.82, SLATE, fine, { deep: 0.05, sill: null, bars: [2, 2], seed: 177 })
  lid(
    out,
    f,
    {
      u0: 1.6,
      u1: 5.9,
      back: 0.65,
      v1: 66.55,
      meet: 2.5,
      eave: TOP,
      tan,
      tile: TILE,
      list: v => [2.2, 3.23, 4.27, 5.3].map(u => pane(u, v + 0.12)),
    },
    fine,
  )
  chimney(out, 147.16, 54.76, 69.2, 71.6, 0.72, 0.95, -0.32, { mat: 'plaster', tint: '#a9a499' }, fine ? 2 : 0)
  if (!fine) return out
  for (const [u0, u1] of [
    [2.8, 3.4],
    [4.25, 4.8],
    [6.1, 6.7],
  ])
    cellar(m, f, u0, 58.1, u1, 58.36, fine)
  drain(out, f, 7.5, { top: TOP, tan }, PIPE)
  return out
}

export default landmark({
  title: 'Bäckergasse, from the climbing plant to Krummer Timpen',
  sources: [
    'Geobasis NRW, building models, surface model and aerial picture (dl-de/zero-2-0)',
    'https://www.mapillary.com/app/?pKey=2080668482804796&focus=photo', // the walk of 10 February 2026
  ],
  at: [125, 58],
  bearing: 180, // the program works in the block's own axes
  z: 57,
  build({ fine }) {
    const out = new Part()
    for (const h of [no10, no11, no12, no13, no15, no16, no17]) out.put(h(fine), [-125, -58, -57])
    return bond(out)
  },
})
