// The former children's hospital, Robert-Koch-Straße 31, with the link and the tall house no. 33 beside it: dark brick, sandstone
// frames, mansard roofs with white dormers, two outside stairs. The survey has the outline but plain gabled roofs.
//
// Outline from the survey. Eaves (10.7 m), knee (14.4 m) and ridges (20.0, 21.3, 18.7 m) from the official surface model, 1 m grid,
// about 0.3 m uncertain. Window heights are read from photos against the eaves, about 0.2 m uncertain.
// x runs along the street from the west corner of the hospital, y towards the street, z = 0 is 61.2 m above sea level.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, sweep } from '../../../../../kit/shapes.ts'
import { body, door, dormer, eaves, even, hip, mansard, paint, rect, stairs, win, type Row } from './haus.ts'

const BRICK = paint('brick', '#674134'),
  STONE = paint('stone', '#a3916f'),
  STEP = paint('stone', '#8d8a80'),
  TILE = paint('roof-tile', '#944a26'),
  WHITE = paint('paint', '#cfccc3'),
  BLUE = paint('paint', '#2c4f86'),
  BLIND = paint('metal', '#8f9292'),
  ZINC = paint('metal', '#6f7a80'),
  FLAT = paint('roof-flat', '#5f625f'),
  OAK = paint('wood', '#3f342b'),
  FOOT = -1.4,
  EAVE = 10.7

export default landmark({
  title: "Former children's hospital, Robert-Koch-Straße 31 and 33",
  sources: [
    'https://commons.wikimedia.org/wiki/File:Robert-Koch-Stra%C3%9Fe_31_Ehem_Kinderklinik_A_IMG_3102.jpg',
    'https://commons.wikimedia.org/wiki/File:Robert-Koch-Stra%C3%9Fe_31_Ehem_Kinderklinik_B_IMG_3100.jpg',
    'https://commons.wikimedia.org/wiki/File:Robert-Koch-Stra%C3%9Fe_31_Ehem_Kinderklinik_C_IMG_3104.jpg',
    'https://commons.wikimedia.org/wiki/File:Robert-Koch-Stra%C3%9Fe_31_Ehem_Kinderklinik_Gartenseite_IMG_3106.jpg',
    'Mapillary, "descilla", 10 December 2021 and 26 January 2022',
    'Geobasis NRW: building model, surface model, aerial picture (dl-de/zero-2-0)',
  ],
  at: [184.3, 134.5],
  bearing: 180,
  z: 61.2,
  build({ fine }) {
    const P = new Part(),
      m = P.m,
      look = { trim: STONE, surround: 0.17, proud: 0.05, frame: '#d8d5cc', fw: 0.06, deep: 0.16, room: 'office' as const },
      low = win({ ...look, w: 1.2, h: 0.95, sashes: 2, transom: 0, bars: [1, 2] }, fine),
      tall = win({ ...look, w: 1.2, h: 2.7, sashes: 2, transom: 0.72, bars: [1, 3] }, fine),
      upper = win({ ...look, w: 1.2, h: 2.4, sashes: 2, transom: 0, bars: [1, 4] }, fine),
      slim = {
        low: win({ ...look, w: 0.8, h: 0.95, sashes: 1, transom: 0, bars: [2, 2] }, fine),
        tall: win({ ...look, w: 0.8, h: 2.7, sashes: 1, transom: 0, bars: [2, 4] }, fine),
        upper: win({ ...look, w: 0.8, h: 2.4, sashes: 1, transom: 0, bars: [2, 4] }, fine),
      },
      floors = (at: number[], doors: number[] = []): Row[] => {
        const free = at.filter(u => !doors.some(d => Math.abs(d - u) < 0.6))
        return [
          { v: 0.45, win: low, at: free },
          { v: 2.85, win: tall, at: free },
          { v: 7.1, win: upper, at },
        ]
      }

    // ---- the long range between the pavilions; axes are counted from its east end on the street side
    body(P, rect(13.4, -15.9, 80, -3), FOOT, EAVE, BRICK, fine, i =>
      i === 2
        ? floors([...even(2, 0.3, 5.6), ...even(5, 22, 35.4), ...even(8, 43.8, 66.4)])
        : i === 0
          ? floors([...even(8, 0.2, 22.8), ...even(5, 31.2, 44.6), ...even(2, 60.6, 66.4)])
          : [],
    )
    mansard(m, rect(5, -16.3, 80.4, -2.6), EAVE, 1.25, 14.3, [7.5, -9.45], [77.5, -9.45], 20, TILE, WHITE, fine)
    // ---- west pavilion with the main stairs
    body(P, rect(0, -15.7, 13.4, 0.3), FOOT, EAVE, BRICK, fine, (i, L) =>
      i === 2 ? floors(even(5, 0.3, L - 0.3), [L / 2]) : i === 3 ? floors(even(4, 0.8, L - 0.8)) : [],
    )
    mansard(m, rect(-0.4, -16.1, 13.8, 0.7), EAVE, 1.3, 14.5, [6.7, -12.6], [6.7, -4.3], 21.3, TILE, WHITE, fine)
    // ---- small pavilion in the middle
    body(P, rect(36.3, -16.95, 44.5, -0.9), FOOT, EAVE, BRICK, fine, (i, L) => (i === 2 || i === 0 ? floors(even(3, 0.2, L - 0.2)) : []))
    mansard(m, rect(35.9, -17.35, 44.9, -0.5), EAVE, 1.25, 14.4, [40.4, -13.4], [40.4, -4.6], 18.7, TILE, WHITE, fine)
    // ---- east pavilion: its front steps in and out in three narrow bays under one straight cornice
    const bays: V2[] = [
      [74.2, -1.75],
      [73, -0.6],
      [71.2, -0.6],
      [70, -1.85],
      [68.3, -1.8],
      [66.8, -0.55],
      [64.9, -0.55],
      [63.8, -1.8],
      [62.1, -1.85],
      [60.9, -0.5],
      [59, -0.5],
      [58.1, -1.4],
    ]
    body(P, [[58.1, -16], [74.2, -16], ...bays], FOOT, EAVE, BRICK, fine, (i, L) => {
      if (i < 2 || L < 1.45) return []
      const at = [L / 2],
        mid = i === 7
      return mid
        ? [{ v: 7.1, win: slim.upper, at }]
        : [
            { v: 0.45, win: slim.low, at },
            { v: 2.85, win: slim.tall, at },
            { v: 7.1, win: slim.upper, at },
          ]
    })
    mansard(m, rect(57.7, -16.3, 74.6, 0.2), EAVE, 1.25, 14.4, [64.3, -8], [69.7, -8], 21.4, TILE, WHITE, fine)
    prism(m, rect(57.8, -3, 74.5, 0.1), EAVE - 0.4, EAVE - 0.02, STONE)
    for (const r of [rect(13.4, -15.9, 80, -3), rect(0, -15.7, 13.4, 0.3), rect(36.3, -16.95, 44.5, -0.9)])
      eaves(m, r, EAVE + 0.02, 0.42, STONE)
    // stair tower at the east end
    body(P, rect(80, -12.5, 81.8, -7.4), FOOT - 0.6, 15, BRICK, fine, i =>
      i === 1 ? [2.85, 7.1, 11.4].map(v => ({ v, win: upper, at: [2.55] })) : [],
    )
    prism(m, rect(79.6, -12.75, 82.05, -7.15), 15, 15.25, ZINC)

    // ---- dormers: white, in the steep part of the roofs
    const small = {
        w: 0.92,
        h: 1.4,
        frame: '#d8d5cc',
        fw: 0.06,
        deep: 0.05,
        sashes: 2,
        transom: 0,
        bars: [1, 3] as [number, number],
        room: 'office' as const,
      },
      one = dormer(1, { ...small, w: 1.15 }, WHITE, TILE, fine),
      three = dormer(3, small, WHITE, TILE, fine),
      front = (y: number) => new Face([0, y, 0], [0, 1, 0]),
      back = (y: number) => new Face([0, y, 0], [0, -1, 0])
    for (const x of [...even(6, 14, 36), ...even(4, 45, 57.5), 76, 78.4]) P.on(front(-2.95), one, -x, 11.7)
    P.on(front(-0.85), dormer(2, small, WHITE, TILE, fine), -40.4, 11.7)
    for (const x of even(5, 59, 73.4)) P.on(front(-0.15), one, -x, 11.7)
    for (const x of [...even(4, 14.2, 36), ...even(2, 45.2, 57.8)]) P.on(back(-15.95), three, x, 11.7)
    P.on(back(-17), three, 40.4, 11.7)
    for (const x of even(4, 59, 73.4)) P.on(back(-15.95), one, x, 11.7)
    P.on(back(-15.75), dormer(4, small, WHITE, TILE, fine), 6.7, 11.7)
    const west = new Face([-0.05, 0, 0], [-1, 0, 0])
    P.on(west, one, 4.4, 11.7)
    P.on(west, three, 9.6, 11.7)
    // three round-headed ones over the main door
    const round = win(
      {
        w: 1.7,
        h: 1.75,
        arch: 0.85,
        sashes: 3,
        transom: 0.5,
        bars: [1, 2],
        frame: '#d8d5cc',
        fw: 0.07,
        deep: 0.05,
        surround: 0.16,
        trim: ZINC,
        sill: 0,
        room: 'office',
      },
      fine,
    )
    for (const x of [2.7, 6.7, 10.7]) {
      const a: V3[] = []
      for (let k = 0; k <= 8; k++) a.push([x + 1.02 * Math.cos((k * Math.PI) / 8), 0.12, 12.75 + 1.02 * Math.sin((k * Math.PI) / 8)])
      const ring: V3[] = [[x - 1.02, 0.12, 11.7], [x + 1.02, 0.12, 11.7], ...a]
      // the front looks to +y, so its outline runs the other way round
      m.face([...ring].reverse(), ZINC)
      ring.forEach((q, i) => {
        const r = ring[(i + 1) % ring.length]
        m.face([q, r, [r[0], -1.3, r[2]], [q[0], -1.3, q[2]]], ZINC)
      })
      P.on(front(0.22), round.part, -x, 11.85)
    }
    // the great round-headed window in the roof over the east door, one on each side of the ridge
    const glass = win(
      {
        w: 3,
        h: 2.6,
        arch: 1.5,
        sashes: 4,
        transom: 0.5,
        bars: [1, 1],
        frame: '#d8d5cc',
        fw: 0.1,
        deep: 0.06,
        surround: 0.3,
        trim: ZINC,
        sill: 0,
        room: 'office',
      },
      fine,
    )
    for (const [y, s] of [
      [-1.75, 1],
      [-14.3, -1],
    ]) {
      const a: V3[] = []
      for (let k = 0; k <= 12; k++) a.push([66 + 1.85 * Math.cos((k * Math.PI) / 12), y, 15.85 + 1.85 * Math.sin((k * Math.PI) / 12)])
      const ring: V3[] = [[64.15, y, 14.3], [67.85, y, 14.3], ...a]
      m.face(s > 0 ? [...ring].reverse() : ring, ZINC)
      ring.forEach((q, i) => {
        const r = ring[(i + 1) % ring.length],
          f: V3[] = [q, r, [r[0], y - s * 4, r[2]], [q[0], y - s * 4, q[2]]]
        m.face(s > 0 ? f : f.reverse(), ZINC)
      })
      if (s > 0) P.on(front(y + 0.12), glass.part, -66, 14.6)
      else P.on(back(y - 0.12), glass.part, 66, 14.6)
    }

    // ---- stairs and doors
    const flight = stairs(2.4, 2.45, BRICK, STEP),
      leaf = door(1.5, 3, OAK, STONE)
    P.on(front(0.3), flight, -6.7, 0.15)
    P.on(front(0.3), leaf, -6.7, 2.6)
    P.on(front(-0.55), flight, -65.85, -0.2)
    P.on(front(-0.55), leaf, -65.85, 2.25)

    // ---- garden side: glazed veranda in the west, open terrace in the east
    body(P, rect(0, -22.4, 13.3, -15.7), FOOT, 6.5, BRICK, fine, (i, L) =>
      i === 0
        ? [
            { v: 0.45, win: low, at: even(5, 0.4, L - 0.4) },
            { v: 2.85, win: tall, at: even(5, 0.4, L - 0.4) },
          ]
        : i === 3
          ? [{ v: 2.85, win: tall, at: even(2, 0.4, L - 0.4) }]
          : [],
    )
    prism(m, rect(0.05, -22.35, 13.25, -15.7), 6.5, 9.7, BLIND)
    prism(P.hit, rect(0, -22.4, 13.3, -15.7), 6.5, 10)
    prism(m, rect(-0.12, -22.52, 13.42, -15.7), 9.6, 9.8, BLUE)
    prism(m, rect(-0.12, -22.52, 13.42, -15.7), 9.8, 10.05, WHITE, FLAT)
    prism(m, rect(-0.05, -22.45, 13.35, -15.7), 6.42, 6.62, BLUE)
    if (fine) for (let k = 0; k <= 7; k++) box(m, [0.08 + (k * 13.14) / 7, -22.38, 6.6], 0.14, 0.12, 3.05, 0, BLUE)
    const veranda = win(
      {
        w: 1.75,
        h: 2.7,
        arch: 0.8,
        sashes: 3,
        transom: 0.62,
        bars: [1, 2],
        frame: '#c9cbc9',
        fw: 0.07,
        deep: 0.02,
        surround: 0.06,
        trim: BLUE,
        sill: 0,
        room: 'office',
      },
      fine,
    )
    for (const u of even(3, 0.2, 6.5)) P.on(new Face([0.03, -15.7, 0], [-1, 0, 0]), veranda.part, u, 6.75)
    body(P, rect(58.6, -18, 73.6, -15.9), FOOT, 10.4, BRICK, fine, (i, L) => (i === 0 ? floors(even(5, 0.3, L - 0.3)) : []))
    prism(m, rect(58.4, -18.2, 73.8, -15.9), 10.4, 10.65, STONE, FLAT)

    // ---- Robert-Koch-Straße 33: four storeys under a hipped roof, and the two-storey link
    const T = rect(-28.9, -18.5, -15, 1.2),
      plain = { ...look, sashes: 2, transom: 0.62, bars: [1, 1] as [number, number] },
      w1 = win({ ...plain, w: 1.35, h: 2.2 }, fine),
      w2 = win({ ...plain, w: 1.2, h: 1.9 }, fine),
      cellar = win({ ...plain, w: 1, h: 0.6, transom: 0 }, fine)
    body(P, T, FOOT, 16, BRICK, fine, (i, L) => {
      const at = even(i % 2 ? 6 : 5, 0.5, L - 0.5)
      if (i === 1)
        return [
          { v: 10, win: w2, at },
          { v: 13.3, win: w2, at },
        ]
      return [
        { v: 0.7, win: cellar, at: i === 2 ? at.slice(1) : at },
        { v: 2.8, win: w1, at: i === 2 ? at.slice(0, 4) : at },
        { v: 6.7, win: w2, at },
        { v: 10, win: w2, at },
        { v: 13.3, win: w2, at },
      ]
    })
    eaves(m, T, 16.05, 0.5, STONE)
    hip(m, rect(-29.4, -19, -14.5, 1.7), 16.05, [-21.95, -14.5], [-21.95, -2.8], 21.9, TILE)
    const dark = paint('metal', '#3c3f42'),
      trio = dormer(3, { ...small, w: 0.75, h: 1.05, bars: [1, 1] }, dark, TILE, fine, 2.2),
      solo = dormer(1, { ...small, w: 0.8, h: 1.05, bars: [1, 1] }, dark, TILE, fine, 2)
    P.on(front(0.75), trio, 21.95, 16.9)
    for (const y of [-2.5, -5.6, -8.8, -12, -15]) P.on(new Face([-15.6, 0, 0], [1, 0, 0]), solo, y, 16.9)
    for (const y of [2.8, 8.6, 14.5]) P.on(new Face([-28.3, 0, 0], [-1, 0, 0]), solo, y, 16.9)
    // its door sits in the right-hand axis, seen from the street
    P.on(front(1.2), door(1.1, 3, WHITE, STONE), 28.9 - 1.8, 1.05)
    P.on(front(1.2), stairs(1.9, 0.9, BRICK, STEP, 0.9), 28.9 - 1.8, 0.15)
    const arched = win({ ...plain, w: 1.25, h: 2.3, arch: 0.2 }, fine)
    body(P, rect(-15, -8.6, 0, 0), FOOT, 9.3, BRICK, fine, (i, L) =>
      i === 2 || i === 0
        ? [
            { v: 0.7, win: cellar, at: even(4, 0.6, L - 0.6) },
            { v: 2.8, win: arched, at: even(4, 0.6, L - 0.6) },
            { v: 6.6, win: w2, at: even(4, 0.6, L - 0.6) },
          ]
        : [],
    )
    sweep(
      m,
      rect(-15, -8.6, 0, 0),
      [
        [0, -0.25],
        [0.2, -0.05],
        [0.2, 0.08],
        [0, 0.08],
      ],
      9.3,
      STONE,
      true,
    )
    m.face(
      [
        [-15, -9, 9.3],
        [0, -9, 9.3],
        [0, -4.3, 10.1],
        [-15, -4.3, 10.1],
      ],
      ZINC,
    )
    m.face(
      [
        [0, 0.3, 9.3],
        [-15, 0.3, 9.3],
        [-15, -4.3, 10.1],
        [0, -4.3, 10.1],
      ],
      ZINC,
    )
    return new Part().put(P, [0, 0, 0], Math.atan2(12.9, 18.9))
  },
})
