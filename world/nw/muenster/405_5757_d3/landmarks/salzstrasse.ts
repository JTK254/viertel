import west from './salzstrasse-west.ts'
import ecke from './salzstrasse-ecke.ts'
// Salzstraße 54, 46 and 45. The survey has them 3.7 to 6.2 m high; the surface model shows ordinary town houses.
// Outlines are the survey's, heights and roof shapes were read from the 1 m surface model, the fronts of 45 and 46 from photos.
import { front } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, tube } from '../../../../../kit/shapes.ts'
import type { BuildingEdit, WindowLook } from '../../../../../kit/types.ts'
import { plan, plane, raise, siteFrom, type Body } from './salzstrasse-house.ts'

const AT: V3 = [205, 140, 61]
const up = (p: V2, z: number): V3 => [p[0], p[1], z]
const ROAD: V2[] = [
  [51, 251],
  [105.4, 232.6],
  [127, 221],
  [143, 210.4],
  [179, 179],
  [207, 155],
  [233, 136.6],
  [250, 127],
]
const TILE: Paint = { mat: 'roof-tile', tint: '#96593f' },
  WHITE: Paint = { mat: 'plain', tint: '#e8e6df' },
  DARK: Paint = { mat: 'metal', tint: '#3c4044' }

// ---- No 54: gable roof along the street, a hipped wing behind it, a flat shop hall in the yard
const T54: V2 = [0.8863, -0.4631],
  N54: V2 = [0.4631, 0.8863],
  p54 = plan([104.89, 229.25], T54, N54)
function no54(): Body[] {
  const eave = 74.6,
    ridge = 78.95,
    k = (ridge - eave) / 4.54,
    back = (d: number) => ridge - k * (d - 4.54),
    q = (u: number, d: number, z: number) => up(p54(u, d), z),
    A = q(5.88, 4.54, ridge),
    B = q(6.83, 10.25, ridge),
    // where the back slope meets the wing
    E = q(10.9, 8.35, back(8.35)),
    W = q(1.25, 8.66, back(8.66)),
    east = plane(A, B, E),
    west = plane(A, B, W),
    se = p54(11.7, 13.75),
    sw = p54(2.15, 14.7),
    SE = up(se, east(se[0], se[1])),
    SW = up(sw, west(sw[0], sw[1])),
    RW = q(0.66, 4.54, ridge),
    RE = q(13.11, 4.54, ridge),
    look: BuildingEdit = {
      style: 'town-brick',
      wall: { mat: 'brick', tint: '#785648' },
      trim: { mat: 'stone', tint: '#bcae90' },
      base: { mat: 'stone', tint: '#8f8c85' },
      roof: TILE,
      floors: 4,
      ground: 3.8,
      storey: 3,
      lift: 0.1,
      bay: 2.45,
      edge: 0.9,
      win: { w: 1.25, h: 1.65, sill: 0.8, sashes: 2, transom: 0, bars: [1, 2], frame: '#e6e4dd' },
      surround: 'frame',
      course: 'ground',
      dormers: 'none',
      skylights: 0.1,
      chimneys: 1,
      gutter: '#5a4a42',
      shop: [{ name: 'Modehaus Westrup' }, { name: 'Schuhhaus Hövel' }],
    }
  return [
    {
      id: 'salz54',
      z: 61.3,
      foot: [p54(0, 0), p54(12.8, 0), p54(13.3, 7.23), p54(10.9, 8.35), se, sw, p54(1.25, 8.66)],
      roofs: [
        [q(0, 0, eave), q(12.8, 0, eave), RE, A, RW],
        [A, RE, q(13.3, 7.23, back(7.23)), E],
        [RW, A, W],
        [A, E, SE, B],
        [A, B, SW, W],
        [B, SE, SW],
      ],
      edit: look,
      tags: { 'addr:street': 'Salzstraße', 'addr:housenumber': '54' },
      shops: [
        ['clothes', 111.8, 225.7],
        ['shoes', 107.7, 227.8],
      ],
    },
    {
      id: 'salz54hall',
      z: 61.4,
      foot: [sw, [98.39, 210.73], [97.69, 210.44], [97.22, 209.05], [95.72, 204.62], [105.54, 201.18], [106.46, 204.15], se],
      roofs: [
        [sw, [98.39, 210.73], [97.69, 210.44], [97.22, 209.05], [95.72, 204.62], [105.54, 201.18], [106.46, 204.15], se].map(p =>
          up(p as V2, 66.22),
        ),
      ],
      edit: { ...look, floors: 1, door: 'none', roof: { mat: 'roof-flat', tint: '#77736a' }, parapet: 0.4, chimneys: 0, course: 'none' },
    },
  ]
}

// ---- Nos 46 and 45 share one eave and one ridge along the street
const T46: V2 = [0.8056, -0.5925],
  N46: V2 = [0.5925, 0.8056],
  p46 = plan([205.71, 149.56], T46, N46),
  EAVE = 70.9,
  RIDGE = 76.4,
  R = 5.7, // from the front to the ridge
  SLOPE = (RIDGE - EAVE) / R
const BRICK46: Paint = { mat: 'brick', tint: '#824b3c' },
  BRICK45: Paint = { mat: 'brick', tint: '#87604f' }
const rear: BuildingEdit = {
  style: 'town-brick',
  roof: TILE,
  door: 'none',
  dormers: 'none',
  chimneys: 0,
  skylights: 0,
  surround: 'sill',
  course: 'none',
  bay: 2.6,
  win: { w: 1.1, h: 1.5, bars: [1, 2] },
}
const [s46, s45] = [p46(3.85, 0), p46(10.79, 0)].map(p => `${p[0].toFixed(2)},${p[1].toFixed(2)}`)
function no46(): Body[] {
  const q = (u: number, d: number, z: number) => up(p46(u, d), z),
    shed = (d: number) => 74.6 - 0.326 * (d - 7.6),
    look: BuildingEdit = { ...rear, wall: BRICK46, trim: { mat: 'stone', tint: '#d8d3c6' }, gutter: '#4f4541' },
    white: Partial<WindowLook> = { sashes: 1, transom: 0, frame: '#ecebe6', room: 'office', deep: 0.16 }
  return [
    {
      id: 'salz46',
      z: 60.7,
      foot: [p46(0, 0), p46(7.7, 0), p46(8.13, R), p46(8.28, 7.6), p46(-0.24, 7.6), p46(-0.18, R)],
      roofs: [
        [q(0, 0, EAVE), q(7.7, 0, EAVE), q(8.13, R, RIDGE), q(-0.18, R, RIDGE)],
        [q(-0.18, R, RIDGE), q(8.13, R, RIDGE), q(8.28, 7.6, 74.6), q(-0.24, 7.6, 74.6)],
      ],
      tags: { 'addr:street': 'Salzstraße', 'addr:housenumber': '46' },
      edit: {
        ...look,
        floors: 3,
        ground: 3.6,
        storey: 3.1,
        lift: 0.08,
        chimneys: 1,
        base: null,
        baseH: 0,
        door: 'glass',
        doorPaint: { mat: 'metal', tint: '#e4e2dc' },
        sides: {
          [s46]: {
            // four narrow windows on top; below, one tall arch between two slits, as in the photo of 2006
            rows: [
              { ...white, z: 7.35, w: 0.78, h: 1.95, at: [1.4, 3.05, 4.7, 6.35], bars: [1, 4] },
              { ...white, z: 3.8, w: 0.78, h: 2.45, at: [1.3, 6.4], bars: [1, 5] },
              { ...white, z: 2.75, w: 2.3, h: 3.5, at: [3.85], arch: 1.15, sashes: 1, bars: [4, 6], room: 'hall' },
              { ...white, z: 0.4, w: 1.55, h: 2.35, at: [1.35, 6.35], bars: [1, 1], frame: '#3b3a38', room: 'shop' },
            ],
            doors: [{ at: 3.85, w: 2.3, h: 2.6, kind: 'glass' }],
          },
        },
      },
    },
    {
      id: 'salz46shed',
      z: 60.8,
      foot: [p46(3.2, 7.6), p46(8.28, 7.6), p46(8.63, 12.25), p46(3.2, 12.25)],
      roofs: [[q(3.2, 7.6, 74.6), q(8.28, 7.6, 74.6), q(8.63, 12.25, shed(12.25)), q(3.2, 12.25, shed(12.25))]],
      edit: look,
    },
    {
      id: 'salz46link',
      z: 60.8,
      foot: [p46(-0.24, 7.6), p46(3.2, 7.6), p46(3.2, 9.9), p46(-0.31, 9.9)],
      roofs: [[q(-0.24, 7.6, 74.6), q(3.2, 7.6, 74.6), q(3.2, 9.9, 72.5), q(-0.31, 9.9, 72.5)]],
      edit: look,
    },
    {
      id: 'salz46wing',
      z: 60.8,
      foot: [p46(-0.31, 9.9), p46(1.5, 9.9), p46(3.2, 9.9), p46(3.3, 16.5), p46(1.55, 16.5), p46(-0.19, 16.5)],
      roofs: [
        [q(-0.31, 9.9, 70.8), q(1.5, 9.9, 72.5), q(1.55, 16.5, 72.5), q(-0.19, 16.5, 70.8)],
        [q(1.5, 9.9, 72.5), q(3.2, 9.9, 70.8), q(3.3, 16.5, 70.8), q(1.55, 16.5, 72.5)],
      ],
      edit: look,
    },
    {
      id: 'salz46terrace',
      z: 60.8,
      foot: [p46(3.22, 12.25), p46(8.63, 12.25), p46(8.87, 13.5), p46(9.09, 14.77), p46(3.27, 14.74)],
      roofs: [[p46(3.22, 12.25), p46(8.63, 12.25), p46(8.87, 13.5), p46(9.09, 14.77), p46(3.27, 14.74)].map(p => up(p, 70.5))],
      edit: { ...look, roof: { mat: 'roof-flat', tint: '#77736a' }, parapet: 0.3 },
    },
  ]
}
function no45(): Body[] {
  const q = (u: number, d: number, z: number) => up(p46(u, d), z),
    back = (d: number) => RIDGE - SLOPE * (d - R),
    top = 75.8,
    d0 = R + (RIDGE - top) / SLOPE,
    A = q(11.32, d0, top),
    B = q(13.35, 15.57, top),
    W = q(8.47, 10.2, back(10.2)),
    E = q(15.57, 10.6, back(10.6)),
    west = plane(A, B, W),
    east = plane(A, B, E),
    w = (u: number, d: number) => up(p46(u, d), west(...p46(u, d))),
    e = (u: number, d: number) => up(p46(u, d), east(...p46(u, d))),
    look: BuildingEdit = { ...rear, wall: BRICK45, trim: { mat: 'stone', tint: '#c4b28c' }, gutter: '#4f4541' },
    yard: V2[] = [p46(9.38, 16.3), [201.25, 126.06], [200.92, 125.4], [205.52, 123.11], [207.22, 122.26], p46(16.35, 15.04)]
  return [
    {
      id: 'salz45',
      z: 60.7,
      foot: [
        [7.7, 0],
        [13.88, 0],
        [14.72, R],
        [15.57, 10.6],
        [16.35, 15.04],
        [13.35, 15.57],
        [9.38, 16.3],
        [8.87, 13.5],
        [8.63, 12.25],
        [8.47, 10.2],
        [8.13, R],
      ].map(([u, d]) => p46(u, d)),
      roofs: [
        [q(7.7, 0, EAVE), q(13.88, 0, EAVE), q(14.72, R, RIDGE), q(8.13, R, RIDGE)],
        [q(8.13, R, RIDGE), q(14.72, R, RIDGE), E, A, W],
        [A, W, w(8.63, 12.25), w(8.87, 13.5), w(9.38, 16.3), B],
        [A, B, e(16.35, 15.04), E],
      ],
      tags: { 'addr:street': 'Salzstraße', 'addr:housenumber': '45' },
      shops: [['deli', ...p46(10.6, 0.1)]],
      edit: {
        ...look,
        floors: 3,
        ground: 3.5,
        storey: 3.1,
        lift: 0.08,
        sides: {
          // the first floor lies back behind a railing, the two storeys above it are the oriels
          [s45]: {
            rows: [
              { z: 3.72, w: 5.1, h: 2.25, at: [3.09], deep: 1.1, sashes: 4, transom: 0, bars: [1, 2], frame: '#e6e4dd', room: 'dark' },
            ],
          },
        },
      },
    },
    {
      id: 'salz45yard',
      z: 60.7,
      foot: yard,
      roofs: [yard.map(p => up(p, 64.82))],
      edit: { ...look, floors: 1, roof: { mat: 'roof-flat', tint: '#77736a' }, parapet: 0.4 },
    },
  ]
}

/** White glazed oriel over two storeys. Its top runs back into the roof as a dormer. Modelled on a wall at y = 0. */
function oriel(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    W = 2.35,
    D = 0.85,
    H = 5.3, // to the springing of the curved top
    RISE = 0.42,
    BACK = 2.6,
    f = front(-W / 2),
    face = (d: number) => new Face([-W / 2, -d, 0], [0, -1, 0]),
    F = face(D),
    L = new Face([-W / 2, BACK, 0], [-1, 0, 0]),
    Rr = new Face([W / 2, -D, 0], [1, 0, 0]),
    glass = (s: number, bars: [number, number]): WindowLook => ({
      w: 1,
      h: 1,
      sill: 0,
      sashes: s,
      transom: 0,
      bars,
      frame: '#eeece6',
      fw: 0.06,
      deep: 0,
      arch: 0,
      room: 'office',
    }),
    N = fine ? 8 : 3,
    arc: V2[] = Array.from({ length: N + 1 }, (_, i) => {
      const x = -1 + (2 * i) / N
      return [W / 2 + (x * W) / 2, H + RISE * (1 - x * x)]
    })
  m.paint(WHITE)
  m.face([F.at(0, 0), F.at(W, 0), ...[...arc].reverse().map(p => F.at(p[0], p[1]))])
  // cheeks: in front of the wall over the whole height, above the eaves also on the roof
  for (const [s, c] of [
    [-1, L],
    [1, Rr],
  ] as const) {
    const a = (y: number) => (s > 0 ? y + D : BACK - y), // along the cheek
      ring: V2[] = [
        [a(-D), 0],
        [a(0), 0],
        [a(0), 3.4],
        [a(BACK), 3.4],
        [a(BACK), H],
        [a(-D), H],
      ]
    m.face((s > 0 ? ring : ring.reverse()).map(p => c.at(p[0], p[1])))
    const [u0, u1] = [a(-D + 0.1), a(-0.08)].sort((p, q) => p - q)
    out.panes.add(c, u0, 0.35, u1, 2.35, 0.012, glass(1, [1, 4]), 0.3)
    out.panes.add(c, u0, 2.95, u1, 5.1, 0.012, glass(1, [1, 4]), 0.6)
    const [v0, v1] = [a(0.05), a(1.15)].sort((p, q) => p - q)
    out.panes.add(c, v0, 4.2, v1, 5.1, 0.012, glass(2, [1, 2]), 0.7)
  }
  m.face([f.at(0, 0), f.at(W, 0), F.at(W, 0), F.at(0, 0)]) // underside
  out.panes.add(F, 0.12, 0.35, W - 0.12, 2.35, 0.012, glass(3, [2, 4]), 0.2, 1)
  out.panes.add(F, 0.12, 2.95, W - 0.12, 5.1, 0.012, glass(3, [2, 4]), 0.5, 2)
  // curved lid, a little wider than the box
  m.paint(DARK)
  const lid = (i: number, d: number, h: number): V3 => {
    const [x, z] = arc[i],
      k = 1 + 0.16 / W
    return [(x - W / 2) * k, d, z + h]
  }
  for (let i = 0; i < N; i++) {
    m.face([lid(i, -D - 0.12, 0.09), lid(i + 1, -D - 0.12, 0.09), lid(i + 1, BACK, 0.09), lid(i, BACK, 0.09)])
    m.face([lid(i, -D - 0.12, 0), lid(i + 1, -D - 0.12, 0), lid(i + 1, -D - 0.12, 0.09), lid(i, -D - 0.12, 0.09)])
    if (fine) m.face([lid(i, -D, 0), lid(i + 1, -D, 0), lid(i + 1, -D - 0.12, 0), lid(i, -D - 0.12, 0)])
  }
  for (const [u, s] of [
    [0, -1],
    [N, 1],
  ]) {
    const r: V3[] = [lid(u, -D - 0.12, 0), lid(u, BACK, 0), lid(u, BACK, 0.09), lid(u, -D - 0.12, 0.09)]
    m.face(s > 0 ? r : r.reverse())
  }
  if (fine) {
    m.paint(WHITE)
    // console, waist and head rail
    for (const [v, h, d] of [
      [-0.16, 0.16, 0.05],
      [0.02, 0.2, 0.1],
      [2.45, 0.16, 0.07],
      [2.68, 0.14, 0.1],
      [5.16, 0.1, 0.06],
    ]) {
      F.block(m, -d, v, W + d, v + h, -0.02, d)
      for (const c of [L, Rr]) {
        const a = c === Rr ? 0 : BACK
        c.block(m, a, v, a + D, v + h, 0, d)
      }
    }
    F.block(m, -0.05, -0.17, W + 0.05, -0.15, -D, 0.05)
    // mullions in relief
    for (const u of [0, 0.8, W - 0.8, W])
      for (const [a, b] of [
        [0.22, 2.45],
        [2.82, 5.16],
      ])
        F.block(m, u - 0.05, a, u + 0.05, b, 0, 0.05)
  }
  return out
}
/** Low dormer with a row of narrow windows right behind the eaves of No 46. */
function strip(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    W = 2.5,
    H = 1.3,
    D = 1.75,
    F = new Face([-W / 2, 0, 0], [0, -1, 0])
  m.paint(WHITE)
  m.face([F.at(0, -0.5), F.at(W, -0.5), F.at(W, H), F.at(0, H)])
  m.face([F.at(0, -0.5, -D), F.at(0, -0.5), F.at(0, H), F.at(0, H, -D)])
  m.face([F.at(W, -0.5), F.at(W, -0.5, -D), F.at(W, H, -D), F.at(W, H)])
  for (let i = 0; i < 4; i++)
    out.panes.add(
      F,
      0.12 + i * 0.58,
      0.18,
      0.12 + i * 0.58 + 0.44,
      H - 0.12,
      0.012,
      { w: 0.44, h: 1, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: '#eeece6', fw: 0.05, deep: 0, arch: 0, room: 'office' },
      i / 4,
    )
  F.block(m, -0.14, H, W + 0.14, H + 0.1, -D - 0.1, 0.22, DARK)
  if (fine) F.block(m, -0.02, 0.04, W + 0.02, 0.12, 0, 0.07, WHITE)
  return out
}

// The upper pair at No 46 sits a second tier back in the tiled roof.
// In IMG 2208 the sharply lit cheeks show the triangular glazing and the
// shallow curved hood between the two boxes. Depth follows the roof pitch.
function upperPair(fine: boolean): Part {
  const pair = new Part(),
    p = new Part(),
    m = p.m,
    w = 0.72,
    h = 1.38,
    d = h / SLOPE,
    a = 1.46,
    f = front(),
    pane: WindowLook = {
      w: 1.15,
      h: 1.09,
      sill: 0,
      sashes: 3,
      transom: 0.72,
      bars: [1, 1],
      frame: '#e5e3dd',
      fw: 0.05,
      deep: 0,
      arch: 0,
      room: 'dark',
    }
  f.panel(m, -w, -0.13, w, h, 0, WHITE)
  p.panes.add(f, -0.587, 0.136, 0.587, 1.23, 0.015, pane, 0.36)
  for (const s of [-1, 1]) {
    const q: V3[] = [
      [s * w, 0, -0.13],
      [s * w, d + 0.08, h],
      [s * w, 0, h],
    ]
    m.face(s > 0 ? q : q.reverse(), WHITE)
    if (!fine) continue
    const at = (y: number, z: number): V3 => [s * (w + 0.012), y, z]
    const g = [at(0.11, 0.205), at(1.165, 1.226), at(0.11, 1.226)]
    m.face(s > 0 ? g : g.reverse(), { mat: 'metal', tint: '#535859' })
    for (const y of [0.34, 0.57, 0.8]) tube(m, [at(y, 0.09 + SLOPE * y), at(y, 1.246)], 0.027, 5, WHITE)
    tube(m, [at(0.08, 0.85), at(0.795, 0.85)], 0.026, 5, WHITE)
  }
  f.block(m, -0.77, 1.34, 0.77, 1.414, -d - 0.1, 0.06, DARK)
  if (fine) {
    f.block(m, -0.74, 1.241, 0.74, 1.34, -0.03, 0.04, WHITE)
    f.block(m, -0.74, 0.06, 0.74, 0.147, 0, 0.063, WHITE)
    for (const u of [-0.59, -0.195, 0.195, 0.59]) f.block(m, u - 0.03, 0.13, u + 0.03, 1.245, 0.011, 0.051, WHITE)
  }
  for (const s of [-1, 1]) pair.put(p, [s * a, 0, 0])
  const n = fine ? 12 : 5,
    hood = (i: number, y: number, dz: number): V3 => {
      const t = (2 * i) / n - 1
      return [t * (a - w + 0.015), y, 1.22 + 0.35 * (1 - t * t) + dz]
    }
  for (let i = 0; i < n; i++) {
    const u = hood(i, 0.05, 0),
      v = hood(i + 1, 0.05, 0),
      r = hood(i, 0.05, 0.083),
      t = hood(i + 1, 0.05, 0.083)
    pair.m.face([u, v, t, r], WHITE)
    pair.m.face([r, t, hood(i + 1, 1.8, 0.083), hood(i, 1.8, 0.083)], DARK)
    pair.m.face([v, u, hood(i, 1.8, 0), hood(i + 1, 1.8, 0)], WHITE)
  }
  return pair
}

function fronts(out: Part, fine: boolean) {
  const g = 61.17,
    face = (u: number, z: number): Face => {
      const p = p46(u, 0)
      return new Face([p[0], p[1], z], [N46[0], N46[1], 0])
    },
    f46 = face(7.7, g),
    f45 = face(13.88, g),
    m = out.m
  const o = oriel(fine)
  out.on(f45, o, 1.62, 6.25)
  out.on(f45, o, 4.52, 6.25)
  const s = strip(fine)
  for (const u of [2.35, 5.3]) out.on(f46, s, u, EAVE - g + 0.55 * SLOPE, -0.55)
  const setback = 2.76
  out.on(f46, upperPair(fine), 3.825, EAVE - g + setback * SLOPE, -setback)
  if (!fine) return
  // No 46: stone boxes under the top windows, a quiet board over each shop window
  for (const u of [1.4, 3.05, 4.7, 6.35]) f46.block(m, u - 0.52, 7.08, u + 0.52, 7.36, 0, 0.2, { mat: 'stone', tint: '#d8d3c6' })
  for (const u of [1.35, 6.35]) f46.block(m, u - 0.85, 2.9, u + 0.85, 3.3, 0, 0.07, { mat: 'paint', tint: '#3b3a38' })
  // No 45: railing before the loggia, red awning over the shop
  const rail = (a: V3, b: V3, r: number) => tube(m, [a, b], r, 5, DARK)
  for (const v of [3.82, 4.82]) rail(f45.at(0.5, v, 0.12), f45.at(5.68, v, 0.12), 0.025)
  for (let i = 0; i <= 34; i++) f45.block(m, 0.49 + (i * 5.18) / 34, 3.82, 0.51 + (i * 5.18) / 34, 4.82, 0.11, 0.13, DARK)
  const red: Paint = { mat: 'plain', tint: '#8c2f2b' },
    [a, b, v, d] = [0.3, 5.88, 3.42, 1.35]
  m.face([f45.at(a, v - 0.5, d), f45.at(b, v - 0.5, d), f45.at(b, v, 0.09), f45.at(a, v, 0.09)], red)
  m.face([f45.at(a, v, 0.09), f45.at(b, v, 0.09), f45.at(b, v - 0.5, d), f45.at(a, v - 0.5, d)], red)
  m.face([f45.at(a, v - 0.72, d), f45.at(b, v - 0.72, d), f45.at(b, v - 0.5, d), f45.at(a, v - 0.5, d)], red)
  m.face([f45.at(a, v - 0.5, d), f45.at(b, v - 0.5, d), f45.at(b, v - 0.72, d), f45.at(a, v - 0.72, d)], red)
}

const commons = (n: string) => 'https://commons.wikimedia.org/wiki/File:' + n.replaceAll(' ', '_')
export default landmark({
  title: 'Salzstraße 45, 46, 52 und 54–56',
  sources: [
    ...west.sources,
    ...ecke.sources,
    'Geobasis NRW: buildings, aerial picture, 1 m surface model (dl-de/zero-2-0)',
    commons('Muenster Salzstr IMG 2208.JPG'),
    commons('Muenster Salzstr IMG 2210.JPG'),
    commons('Muenster Salzstrasse 4153.jpg'),
    commons('MuensterSalzstrassePanorama.jpg'),
  ],
  at: [AT[0], AT[1]],
  z: AT[2],
  bearing: 180,
  build({ fine }) {
    const root = new Part(),
      put = (p: Part) => root.put(p, [-AT[0], -AT[1], -AT[2]]),
      a = no54(),
      b = no46(),
      c = no45(),
      tops = [...a, ...b, ...c].map(q => ({ id: q.id, foot: q.foot, top: Math.max(...q.roofs.flat().map(v => v[2])) })),
      // neighbours that lean on these houses: 55, 53, the department store, 43/44
      near: { id?: string; foot: V2[]; top: number }[] = [
        ...tops,
        {
          foot: [
            [104.89, 229.25],
            [100.02, 215.37],
            [98.11, 210.81],
            [95.72, 204.62],
            [93.95, 199.39],
            [86.27, 201.52],
            [96.06, 232.3],
          ],
          top: 76.6,
        },
        {
          foot: [
            [116.24, 223.32],
            [126.64, 217.32],
            [120.38, 198.45],
            [108.23, 203.77],
            [113.33, 216.68],
          ],
          top: 80.6,
        },
        {
          foot: [
            [203.79, 147.25],
            [198.39, 140.23],
            [195.79, 136.4],
            [195.2, 136.94],
            [190, 145],
            [198, 153],
          ],
          top: 76.3,
        },
        {
          foot: [
            [216.91, 141.38],
            [213.88, 135.67],
            [209.96, 127.77],
            [220.29, 122.1],
            [226.53, 134.94],
          ],
          top: 76.9,
        },
      ],
      site = siteFrom(
        [
          [105, 229.5, 61.73],
          [110, 226.8, 61.77],
          [116.4, 223.6, 61.75],
          [96, 204, 61.76],
          [106, 200.8, 61.79],
          [206, 149.8, 61.12],
          [212, 145.2, 61.11],
          [217, 141.6, 61.05],
          [204, 147.8, 61.19],
          [196, 136, 61.52],
          [205, 133, 61.23],
          [210, 127.6, 61.16],
        ],
        near,
        ROAD,
        'Salzstraße',
      )
    for (const list of [a, b, c]) {
      const p = new Part()
      for (const q of list) raise(p, q, site, fine)
      put(p)
    }
    const f = new Part()
    fronts(f, fine)
    put(f)
    for (const house of [ecke, west]) root.put(house.build({ fine }), [house.at[0] - AT[0], house.at[1] - AT[1], house.z! - AT[2]])
    return root
  },
})
