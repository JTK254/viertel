// Frauenstraße 31, 33 and 35 to 38, three houses in the north row that the survey does not know as they are.
//
// No. 35 to 38 is a recent building. The survey has nothing between no. 34 and no. 39, the aerial picture and the official
// heights show a house. No. 33, the plastered corner house, is a flat block 6 m high in the survey and has two storeys more.
// No. 31 is one block 9.7 m high in the survey; at the street it has two storeys and is 7.2 m high.
// MEASURED: outline from the walls of the neighbours, eaves and ridges from the heights above ground (nDOM, 0.5 m), the seven
//   axes from the dormers in the aerial picture; the same seven axes are in the street pictures (Mapillary, 29 August 2025).
// ASSUMED: the back of both houses, the pattern of the front door of no. 35 to 38 (it stood behind a building site).
import { front, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, prism, tube } from '../../../../../kit/shapes.ts'
import { far, flat, gabled, hung, sheet } from './gabled.ts'

const Z = 56.6,
  FOOT = -2.4 // the yards behind lie lower than the street
const CLINKER: Paint = { mat: 'brick', tint: '#7a4a3d' },
  DARK: Paint = { mat: 'metal', tint: '#3d3f42' },
  STONE: Paint = { mat: 'concrete', tint: '#8f8a80' },
  TILE: Paint = { mat: 'roof-tile', tint: '#a4583d' },
  OLD: Paint = { mat: 'roof-tile', tint: '#6d5648' },
  CREAM: Paint = { mat: 'plaster', tint: '#e6e0cf' },
  SAND: Paint = { mat: 'stone', tint: '#c9bb9c' },
  ZINC: Paint = { mat: 'metal', tint: '#85878a' },
  GRAVEL: Paint = { mat: 'roof-flat', tint: '#8b8c7c' },
  SOLAR: Paint = { mat: 'metal', tint: '#2c333d' }

function neubau(fine: boolean) {
  const part = new Part(),
    m = part.m
  const SW: V2 = [151.74, 125.81],
    SE: V2 = [174.68, 124.35],
    NE: V2 = [174.87, 137.2],
    NW: V2 = [152.99, 137.95]
  const EAVE = 10,
    RIDGE = 12.95,
    AXES = [2.16, 4.46, 6.96, 11.06, 15.16, 17.56, 20.56]
  const look = { frame: '#3b3d40', fw: 0.07, deep: 0.17, room: 'home' as const, trim: DARK }
  const rail = (w: number) => (p: Part) => {
    // a sheet of glass in front of the lower third
    const f = front()
    f.panel(p.clear, -w / 2, 0.05, w / 2, 0.95, 0.02)
    f.block(p.m, -w / 2, 0.95, w / 2, 0.99, 0, 0.04, DARK)
  }
  const wide = hung({ ...look, w: 1.9, h: 2.3, sashes: 2 }, fine, rail(1.9)),
    single = hung({ ...look, w: 1.25, h: 2.3, sashes: 1 }, fine, rail(1.25)),
    door = hung({ ...look, w: 1.15, h: 2.35, sashes: 1 }, fine),
    slot = hung({ ...look, w: 0.9, h: 2.3, sashes: 1 }, fine),
    low = hung({ ...look, w: 1.9, h: 1.75, sashes: 2 }, fine),
    lowOne = hung({ ...look, w: 1.2, h: 1.75, sashes: 1 }, fine),
    entry = hung({ ...look, w: 3.3, h: 2.65, sashes: 3, room: 'hall', deep: 0.45 }, fine)
  const list: Opening[] = [entry(AXES[3], 0.12), slot(AXES[3], 4.45), slot(AXES[3], 7.55)]
  AXES.forEach((u, i) => {
    if (i === 3) return
    const balcony = i === 1 || i === 5
    list.push((i === 0 || i === 6 ? low : lowOne)(u, 0.95))
    for (const v of [3.6, 6.8]) list.push(balcony ? door(u, v) : i === 0 || i === 6 ? wide(u, v) : single(u, v))
  })
  const f = wall(part, SW, SE, FOOT, EAVE, CLINKER, list, fine)
  f.block(m, 0, -0.4, 22.98, 0.12, -0.02, 0.03, STONE)
  // balconies of dark steel
  const balcony = new Part(),
    g = front()
  g.block(balcony.m, -0.95, -0.22, 0.95, 0, 0, 0.62, DARK)
  if (fine) {
    for (let i = 0; i <= 17; i++) g.block(balcony.m, -0.95 + i * 0.1106, 0, -0.934 + i * 0.1106, 1, 0.585, 0.605, DARK)
    for (const s of [-0.94, 0.925])
      for (let i = 0; i < 5; i++) g.block(balcony.m, s, 0, s + 0.016, 1, 0.08 + i * 0.11, 0.1 + i * 0.11, DARK)
    g.block(balcony.m, -0.96, 1, 0.96, 1.045, 0, 0.625, DARK)
  } else g.block(balcony.m, -0.95, 0.96, 0.95, 1.045, 0.58, 0.625, DARK) // thin bars vanish far away, so no solid panel instead
  for (const u of [AXES[1], AXES[5]]) for (const v of [3.55, 6.75]) part.on(f, balcony, u, v)

  const rear: Opening[] = []
  for (let i = 0; i < 6; i++) for (const v of [0.4, 3.6, 6.8]) rear.push(wide(2.2 + i * 3.5, v))
  wall(part, NE, NW, FOOT, EAVE, CLINKER, rear, fine)
  for (const [a, b] of [
    [SE, NE],
    [NW, SW],
  ] as [V2, V2][]) {
    const s = wall(part, a, b, FOOT, EAVE, CLINKER, [], fine),
      l = far(a, b)
    m.face([s.at(0, EAVE), s.at(l, EAVE), s.at(l / 2, RIDGE)], CLINKER)
  }
  gabled(part, [SW, SE], [NW, NE], { eave: EAVE, ridge: RIDGE, out: 0.3, verge: 0.01, tile: TILE, edge: DARK, gutter: ZINC }, fine)
  // flat-topped dormers clad in dark sheet metal, one over each axis; four at the back
  const slope = (RIDGE - EAVE) / 6.2
  const box3 = (face: typeof f, u: number, w: number, win: ReturnType<typeof hung>) => {
    const d0 = 0.45,
      top = 12.4,
      deep = (top - EAVE) / slope
    face.block(m, u - w / 2, EAVE + d0 * slope - 0.1, u + w / 2, top, -deep, -d0, DARK)
    face.block(m, u - w / 2 - 0.1, top, u + w / 2 + 0.1, top + 0.1, -deep, -d0 + 0.12, ZINC)
    const o = win(u, EAVE + 0.5)
    part.on(face, o.part, o.u, o.v, -d0 + 0.02)
  }
  const hatch = hung({ ...look, w: 1.35, h: 1.6, sashes: 1, deep: 0 }, fine),
    hatches = hung({ ...look, w: 2.2, h: 1.6, sashes: 2, deep: 0 }, fine)
  AXES.forEach((u, i) => box3(f, u, i === 3 ? 2.7 : 1.85, i === 3 ? hatches : hatch))
  const back = wall(new Part(), NE, NW, 0, 1, CLINKER, [], false)
  for (const [u, w] of [
    [2.7, 1.9],
    [8.2, 4.3],
    [14.6, 4.3],
    [19.1, 1.9],
  ])
    box3(back, u, w, w > 3 ? hatches : hatch)
  // solar panels on the upper half of the street side
  const roofAt = (u: number, d: number): V3 => f.at(u, EAVE + d * slope + 0.07, -d)
  for (const [a, b] of [
    [0.8, 10.2],
    [11.9, 22.2],
  ])
    sheet(part, [roofAt(a, 5.05), roofAt(b, 5.05), roofAt(b, 6), roofAt(a, 6)], 0.05, SOLAR)
  prism(part.hit, [SW, SE, NE, NW], FOOT, EAVE)
  if (fine) for (const u of [0.25, 22.7]) tube(m, [f.at(u, 0, 0.08), f.at(u, EAVE - 0.4, 0.08), f.at(u, EAVE - 0.18, 0.28)], 0.045, 8, ZINC)
  return part
}

function corner(fine: boolean) {
  const part = new Part(),
    m = part.m
  // the corner to the lane is cut off
  const A: V2 = [121.11, 130.16],
    B: V2 = [130.95, 128.7],
    C: V2 = [132.47, 139.7],
    D: V2 = [120.41, 141.36],
    E: V2 = [120.04, 131.57]
  const EAVE = 9.75,
    top = 14.35,
    P: V3 = [125.75, 134.4, top],
    east: V3 = [131.7, 134.2, top],
    north: V3 = [126.4, 140.55, top]
  const look = { frame: '#eeece4', fw: 0.075, deep: 0.16, room: 'home' as const, trim: SAND }
  const win = hung({ ...look, w: 1.15, h: 1.75, sashes: 2, transom: 0, sill: 0.1, surround: 0 }, fine),
    french = hung({ ...look, w: 1.15, h: 2.3, sashes: 2 }, fine, p => {
      const f = front()
      for (let i = 0; i <= 10; i++) f.block(p.m, -0.55 + i * 0.108, 0.05, -0.535 + i * 0.108, 0.95, 0.02, 0.035, DARK)
      f.block(p.m, -0.6, 0.95, 0.6, 0.99, 0.01, 0.05, DARK)
    }),
    shop = hung({ ...look, w: 2.3, h: 2.1, sashes: 2, frame: '#4a4a48', surround: 0.16, proud: 0.05, room: 'shop' }, fine),
    glass = hung({ ...look, w: 1.1, h: 2.55, sashes: 1, frame: '#4a4a48', surround: 0.16, proud: 0.05, room: 'shop', deep: 0.35 }, fine)
  const south = wall(
    part,
    A,
    B,
    FOOT,
    EAVE,
    CREAM,
    [
      shop(2, 1),
      glass(4.75, 0.52),
      shop(7.6, 1),
      french(1.6, 3.95),
      win(4.9, 4.45),
      win(8, 4.45),
      win(1.6, 7.3),
      win(4.9, 7.3),
      win(8, 7.3),
    ],
    fine,
  )
  const cut = wall(part, E, A, FOOT, EAVE, CREAM, [], fine)
  const west = wall(
    part,
    D,
    E,
    FOOT,
    EAVE,
    CREAM,
    [shop(7.6, 1), ...[1.6, 4.4].map(u => win(u, 1.3)), ...[1.6, 4.6, 7.8].flatMap(u => [win(u, 4.45), win(u, 7.3)])],
    fine,
  )
  for (const [f, l] of [
    [south, far(A, B)],
    [cut, far(E, A)],
    [west, far(D, E)],
  ] as const) {
    f.block(m, 0, FOOT, l, 0.95, -0.02, 0.05, SAND)
    f.block(m, 0, 3.55, l, 3.72, -0.02, 0.09, SAND)
    f.block(m, 0, EAVE - 0.22, l, EAVE, -0.02, 0.2, CREAM)
  }
  // towards the neighbours: party walls that follow the roof
  const party = (a: V2, b: V2, k: V3) => {
    const f = wall(part, a, b, FOOT, EAVE, CREAM, [], fine)
    m.face([[...a, EAVE], [...b, EAVE], k] as V3[], CREAM)
    return f
  }
  party(B, C, east)
  party(C, D, north)
  const s = (p: V2, x: number, y: number): V3 => [p[0] + x, p[1] + y, EAVE - 0.35]
  const roof = (r: V3[]) => sheet(part, r, 0.15, OLD, DARK)
  roof([s(A, 0.1, -0.42), s(B, 0, -0.42), east, P])
  roof([s(D, -0.42, 0), s(E, -0.42, 0.1), P, north])
  roof([s(E, -0.42, 0.1), s(A, 0.1, -0.42), P])
  roof([[...C, EAVE + 0.2], P, east] as V3[])
  roof([[...C, EAVE + 0.2], north, P] as V3[])
  if (fine) {
    tube(m, [s(D, -0.46, 0), s(E, -0.46, 0.1), s(A, 0.1, -0.46), s(B, 0, -0.46)], 0.08, 8, ZINC, true)
    tube(m, [east, P, north], 0.1, 8, OLD, true)
    tube(m, [south.at(9.65, 0, 0.08), south.at(9.65, EAVE - 0.5, 0.08), south.at(9.65, EAVE - 0.3, 0.4)], 0.045, 8, ZINC)
  }
  // two gabled dormers to the lane, one to the street
  const pane = hung({ ...look, w: 0.95, h: 1.15, sashes: 2, deep: 0 }, fine)
  for (const [f, u] of [
    [west, 2.4],
    [west, 6.6],
    [south, 6],
  ] as const) {
    f.block(m, u - 0.75, EAVE + 0.75, u + 0.75, EAVE + 2.35, -2.9, -0.85, DARK)
    f.block(m, u - 0.88, EAVE + 2.35, u + 0.88, EAVE + 2.45, -3, -0.68, ZINC)
    const o = pane(u, EAVE + 1)
    part.on(f, o.part, o.u, o.v, -0.83)
  }
  box(m, [127.6, 134.3, top - 0.6], 0.9, 0.6, 1.6, 0, CLINKER)
  prism(part.hit, [A, B, C, D, E], FOOT, EAVE)
  part.signs.push({
    text: 'Haarschnitt',
    at: [...south.at(4.9, 3.28, 0.06)],
    bearing: 188,
    w: 2.4,
    h: 0.36,
    kind: 'letters',
    fg: '#4a4a48',
  })
  return part
}

/** No. 31: a plain box of two storeys at the street, one more storey further back, low parts in the yard. */
function low(fine: boolean) {
  const part = new Part(),
    m = part.m
  const A: V2 = [94.31, 130.89],
    B: V2 = [104.22, 131.21],
    C: V2 = [104.5, 140.4],
    D: V2 = [94.02, 140.4],
    TOP = 7.8
  const look = { frame: '#ecebe4', fw: 0.07, deep: 0.14, room: 'home' as const, bars: [1, 1] as [number, number], trim: CREAM }
  const upper = hung({ ...look, w: 1.25, h: 1.35, sashes: 2, sill: 0.1 }, fine, p => {
      // folding shutters at both sides
      for (const s of [-1, 1]) front().block(p.m, s * 0.95 - 0.29, -0.02, s * 0.95 + 0.29, 1.37, 0, 0.05, { mat: 'paint', tint: '#7d7f78' })
    }),
    narrow = hung({ ...look, w: 0.62, h: 2.05, sashes: 1, room: 'office' }, fine),
    door = hung({ ...look, w: 1.2, h: 2.4, sashes: 1, frame: '#5b4a3c', deep: 0.4, room: 'hall' }, fine)
  const axes = [1.45, 3.8, 6.15, 8.5]
  const back = 0.6 // the windows need room behind the street front
  flat(part, [[A[0], A[1] + back], [B[0], B[1] + back], C, D], FOOT, TOP, CREAM, GRAVEL, ZINC, fine)
  // the street front stands a finger in front of the plain box
  const f = wall(
    part,
    A,
    B,
    FOOT,
    TOP,
    CREAM,
    [...axes.map(u => upper(u, 4.95)), ...[0.9, 1.9, 3.3, 4.3, 7.4, 8.6].map(u => narrow(u, 1.35)), door(5.8, 0.62)],
    fine,
  )
  f.block(m, 0, 0.2, 9.9, 0.95, -0.02, 0.03, STONE)
  f.block(m, -0.02, TOP, 9.94, TOP + 0.17, -0.7, 0.03, ZINC)
  for (const [a, b] of [
    [B, [B[0], B[1] + back]],
    [[A[0], A[1] + back], A],
  ] as [V2, V2][])
    wall(part, a, b, FOOT, TOP, CREAM, [], fine)
  prism(part.hit, [A, B, [B[0], B[1] + back], [A[0], A[1] + back]], FOOT, TOP)
  flat(
    part,
    [
      [94.02, 140.4],
      [104.5, 140.4],
      [104.39, 143.86],
      [104.2, 149.2],
      [93.85, 150.19],
    ],
    FOOT,
    10.6,
    CREAM,
    GRAVEL,
    ZINC,
    fine,
  )
  flat(
    part,
    [
      [97.4, 149.7],
      [104.2, 149.2],
      [103.07, 156.71],
      [97.4, 156.2],
    ],
    FOOT,
    7.6,
    CREAM,
    GRAVEL,
    ZINC,
    fine,
  )
  flat(
    part,
    [
      [90.95, 150.13],
      [97.4, 150.13],
      [97.4, 156.17],
      [90.84, 156.17],
    ],
    FOOT,
    4.4,
    CREAM,
    GRAVEL,
    ZINC,
    fine,
  )
  return part
}

export default landmark({
  title: 'Frauenstraße 31, 33 and 35 to 38',
  sources: [
    'https://www.mapillary.com/app/?pKey=1302814541496611',
    'https://www.mapillary.com/app/?pKey=1060322176091775',
    'https://www.mapillary.com/app/?pKey=771863885779287',
    'Geobasis NRW: building models, aerial picture, normalised surface model (dl-de/zero-2-0)',
  ],
  at: [150, 130],
  bearing: 180, // the program works in the block's own axes
  z: Z,
  build({ fine }) {
    const out = new Part()
    return out.put(neubau(fine), [-150, -130, 0]).put(corner(fine), [-150, -130, 0]).put(low(fine), [-150, -130, 0])
  },
})
