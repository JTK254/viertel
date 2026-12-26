// Robert-Koch-Straße 29: a cream university house of three storeys. In the middle of the front the first floor stands out
// as a brown field on corbels, and the second floor steps back behind a railing on top of it. Dormers in a row over both ends.
//
// Outline from the survey, roof heights from the official surface model. The window axes were measured on four street
// pictures whose cameras were fitted to the corners of the house (about 0.2 m uncertain). Behind the pine nobody can see the
// front: the axes there go on in the same rhythm, and the door is a guess. So is the garden side below its top floor.
import { holeOf, stoneWindow, wall, type Opening, type StoneWindow } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism } from '../../../../../kit/shapes.ts'

const CREAM: Paint = { mat: 'plaster', tint: '#cbbda8' },
  YELLOW: Paint = { mat: 'plaster', tint: '#bcae8e' },
  WHITE: Paint = { mat: 'plaster', tint: '#d3c9b7' },
  BROWN: Paint = { mat: 'plaster', tint: '#806c62' },
  PLINTH: Paint = { mat: 'plaster', tint: '#6a5f5c' },
  TILE: Paint = { mat: 'roof-tile', tint: '#5a4a40' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#2f3134' },
  GUTTER: Paint = { mat: 'metal', tint: '#50352b' },
  PIPE: Paint = { mat: 'metal', tint: '#8f8d86' },
  RAIL: Paint = { mat: 'metal', tint: '#3d3a38' },
  GLASS: Paint = { mat: 'metal', tint: '#4b565e' },
  BRICK: Paint = { mat: 'brick', tint: '#5d3a31' },
  CAP: Paint = { mat: 'concrete', tint: '#5f5650' },
  GREEN: Paint = { mat: 'metal', tint: '#46524c' }

// The plan is written in street metres: s along the street to the north-east, t across it towards the northern side.
const S0 = 140.6,
  T0 = 148.5,
  W = 122.17,
  E = 159.06,
  BACK = 133.25,
  SET = 147.8, // front of the second floor in the middle
  OUT = 148.85, // face of the brown field
  F0 = 130.9, // the field runs from here …
  F1 = 149.3, // … to here
  EAVE = 14.3
const q = (s: number, t: number): V2 => [S0 - s, T0 - t],
  r3 = (s: number, t: number, z: number): V3 => [S0 - s, T0 - t, z]

export default landmark({
  title: 'Robert-Koch-Straße 29',
  sources: [
    'Mapillary, descilla, 25 October and 10 December 2021',
    'Mapillary, miguel_andrade, 25 November 2022 (garden side, from the cemetery)',
    'Geobasis NRW: building model, surface model, aerial picture (dl-de/zero-2-0)',
  ],
  at: [34.17, 201.62],
  bearing: 326.18,
  z: 60.42,
  build({ fine }) {
    const P = new Part(),
      m = P.m,
      look: StoneWindow = {
        sashes: 1,
        transom: 0.7,
        bars: [1, 1],
        frame: '#c3c5c3',
        fw: 0.07,
        deep: 0.17,
        surround: 0,
        trim: BROWN,
        room: 'office',
      },
      make = (w: number, h: number, o: StoneWindow = {}) => {
        const part = stoneWindow({ ...look, ...o, w, h }, fine)
        return { part, ring: holeOf(w, h) }
      },
      one = make(0.95, 2.1),
      field = make(0.95, 2, { deep: 0.42, trim: WHITE }),
      wide = make(1.35, 2, { deep: 0.42, trim: WHITE }),
      tall = make(1, 2.4),
      cellar = make(0.95, 0.6, { transom: 0, sill: 0, room: 'dark' }),
      small = make(0.95, 0.95, { transom: 0, deep: 0.12 }),
      plain = make(1.3, 1.7, { sashes: 2, transom: 0 }),
      stair = make(2.4, 1.9, { sashes: 3, transom: 0, room: 'hall' })
    type Win = typeof one
    /** A wall between two corners given in street metres, and what is set into it: axis in metres along s (or t for the ends). */
    const side = (a: V2, b: V2, z0: number, z1: number, p: Paint, list: [Win, number, number][] = [], along: 0 | 1 = 0) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        o: Opening[] = list.map(([w, at, v]) => ({ u: Math.abs(at - a[along]), v, part: w.part, ring: w.ring }))
      return L > 0 ? wall(P, q(...a), q(...b), z0, z1, p, o, fine) : null
    }
    /** Two windows side by side; the strip between them is painted like their reveals. */
    const pairs = (at: number[], v: number, w = one): [Win, number, number][] =>
        at.flatMap(
          c =>
            [
              [w, c - 0.73, v],
              [w, c + 0.73, v],
            ] as [Win, number, number][],
        ),
      strips = (f: Face | null, a: number, at: number[], v: number, h: number, p: Paint) => {
        if (f && fine) for (const c of at) f.block(m, Math.abs(c - a) - 0.255, v - 0.1, Math.abs(c - a) + 0.255, v + h, 0, 0.015, p)
      }

    // ---- front. Seen from the street s runs to the left, so every front wall starts at its eastern end.
    const G = 2.75, // sills of the three floors
      M = 6.75,
      U = 10.72,
      ends = [155.8, 151.8, 128.65, 125.3],
      low = [147.65, 142.2, 136.95, 131.9]
    side(
      [E, T0],
      [W, T0],
      -0.8,
      1.58,
      PLINTH,
      ends.concat(144.85, 139.65).map(s => [cellar, s, 0.75]),
    )
    const g = side([E, T0], [W, T0], 1.58, 9.85, CREAM, [
      ...pairs([...ends, ...low], G),
      [one, 144.85, G],
      [one, 139.65, G],
      ...pairs(ends, M),
    ])
    strips(g, E, [...ends, ...low], G, 2.1, BROWN)
    strips(g, E, ends, M, 2.1, BROWN)
    for (const [a, b] of [
      [E, F1],
      [F0, W],
    ]) {
      const here = ends.filter(s => s < a && s > b),
        f = side([a, T0], [b, T0], 9.85, EAVE, CREAM, pairs(here, U))
      strips(f, a, here, U, 2.1, BROWN)
    }
    // the second floor in the middle steps back
    side([F1, T0], [F1, SET], 9.85, EAVE, CREAM, [], 1)
    side(
      [F1, SET],
      [F0, SET],
      9.85,
      EAVE,
      CREAM,
      [148.2, 144.85, 142.6, 140.35, 138.2, 135.8, 133].map(s => [tall, s, 10.42]),
    )
    side([F0, SET], [F0, T0], 9.85, EAVE, CREAM, [], 1)
    // the brown field
    const B0 = 5.95,
      B1 = 9.65
    const f = side([F1, OUT], [F0, OUT], B0, B1, BROWN, [
      ...pairs([147.45], 6.65, field),
      ...[143.2, 140.15, 137.2, 134.15, 131.95].map(s => [wide, s, 6.65] as [Win, number, number]),
    ])!
    if (fine) {
      // pale frames round its windows
      for (const [c, w] of [
        [147.45, 2.41],
        [143.2, 1.35],
        [140.15, 1.35],
        [137.2, 1.35],
        [134.15, 1.35],
        [131.95, 1.35],
      ]) {
        const u = F1 - c,
          e = 0.09
        for (const [a, b, c0, d] of [
          [-w / 2 - e, 6.6, -w / 2, 8.74],
          [w / 2, 6.6, w / 2 + e, 8.74],
          [-w / 2, 8.65, w / 2, 8.74],
        ])
          f.block(m, u + a, b, u + c0, d, 0, 0.03, WHITE)
      }
      f.block(m, F1 - 147.45 - 0.255, 6.65, F1 - 147.45 + 0.255, 8.65, 0, 0.02, WHITE)
    }
    side([F1, T0], [F1, OUT], B0, B1, BROWN, [], 1)
    side([F0, OUT], [F0, T0], B0, B1, BROWN, [], 1)
    const mid = (F0 + F1) / 2,
      slab = (z: number, h: number, t0: number, t1: number, more: number, p: Paint) =>
        box(m, r3(mid, (t0 + t1) / 2, z), F1 - F0 + more, t1 - t0, h, 0, p, true)
    slab(5.7, 0.26, T0, OUT + 0.03, 0.06, WHITE)
    slab(B1, 0.2, SET, OUT + 0.12, 0.2, WHITE)
    if (fine)
      for (const s of [149, 145.8, 143.2, 140.55, 137.95, 135.4, 132.9, 131.15])
        box(m, r3(s, (T0 + OUT) / 2 + 0.02, 5.2), 0.42, OUT - T0 + 0.04, 0.52, 0, WHITE, true)
    // railing
    const railT = OUT + 0.02
    for (const z of fine ? [9.95, 10.72] : [10.72]) box(m, r3(mid, railT, z), F1 - F0, 0.04, 0.04, 0, RAIL, true)
    if (fine) {
      for (let s = F0; s <= F1 + 0.01; s += 0.16) box(m, r3(s, railT, 9.85), 0.018, 0.018, 0.88, 0, RAIL)
      for (const s of [F0, F1]) for (const z of [9.95, 10.72]) box(m, r3(s, (railT + T0) / 2, z), 0.04, railT - T0, 0.04, 0, RAIL, true)
    }

    // ---- ends
    const wEnd = (z0: number, z1: number, p: Paint, list: [Win, number, number][] = []) => side([W, T0], [W, BACK], z0, z1, p, list, 1)
    wEnd(-0.8, 1.52, PLINTH)
    const w = wEnd(
      1.52,
      EAVE,
      YELLOW,
      [G, M, U].flatMap(v => pairs([140.7], v)),
    )
    for (const v of [G, M, U]) strips(w, T0, [140.7], v, 2.1, BROWN)
    side([E, BACK], [E, T0], -0.8, EAVE, YELLOW)

    // ---- garden side: one storey more under the lower slope of the roof, and two bays
    const top = 17.2,
      A0 = 124.6,
      A1 = 129.9,
      C0 = 146,
      C1 = 150.55,
      BAY = 132.2,
      rows = (list: number[]): [Win, number, number][] =>
        list.flatMap(s => [...[2.9, 6.85, 10.8].map(v => [plain, s, v] as [Win, number, number]), [small, s, 15.05]])
    side([W, BACK], [A0, BACK], -0.8, EAVE, YELLOW)
    side([A1, BACK], [C0, BACK], -0.8, top, YELLOW, rows([131.4, 134, 136.6, 139.2, 141.8, 144.4]))
    side([C1, BACK], [E, BACK], -0.8, EAVE, YELLOW)
    side([123.35, BACK], [A0, BACK], EAVE, top, YELLOW)
    side(
      [C1, BACK],
      [157.9, BACK],
      EAVE,
      top,
      SLATE,
      [151.8, 153.5, 155.2, 156.9].map(s => [small, s, 15.1]),
    )
    for (const [a, b, list] of [
      [
        A0,
        A1,
        [
          [plain, 126, 6.85],
          [plain, 128.5, 6.85],
          [plain, 126, 10.8],
          [plain, 128.5, 10.8],
        ],
      ],
      [
        C0,
        C1,
        [
          [stair, 148.3, 4.8],
          [stair, 148.3, 8.8],
          [stair, 148.3, 12.8],
        ],
      ],
    ] as [number, number, [Win, number, number][]][]) {
      side([a, BACK], [a, BAY], -0.8, 18.4, YELLOW, [], 1)
      side([a, BAY], [b, BAY], -0.8, 18.4, a === C0 ? BROWN : YELLOW, list)
      side([b, BAY], [b, BACK], -0.8, 18.4, YELLOW, [], 1)
      // its own shallow roof runs back into the slope
      const lid = (e: number, z: number, t0: number, t1: number): V3[] => [
        r3(b + e, t0, z),
        r3(a - e, t0, z),
        r3(a - e, t1, z + 1.75),
        r3(b + e, t1, z + 1.75),
      ]
      m.face(lid(0.2, 18.45, BAY - 0.25, 137.6).reverse(), TILE)
      for (const s of [a, b]) {
        const c: V3[] = [r3(s, BACK, 16.6), r3(s, 137.6, 20), r3(s, 137.6, 20.2), r3(s, BACK, 18.6)]
        m.face(s === a ? c : c.reverse(), SLATE)
      }
      if (fine) box(m, r3((a + b) / 2, BAY - 0.28, 18.32), b - a + 0.4, 0.1, 0.14, 0, GUTTER, true)
    }

    // ---- roof. Four slopes; the eaves on the street and at the ends lie lower than those on the garden.
    const w0 = 121.8,
      e0 = 159.4,
      n = 149,
      b0 = 132.95,
      zE = 14.58,
      zB = 17.13,
      ridge = 22.82,
      RW = r3(126.8, 141, ridge),
      RE = r3(154.6, 141, ridge),
      NW = r3(w0, n, zE),
      NE = r3(e0, n, zE),
      SW = r3(w0, b0, zE),
      SE = r3(e0, b0, zE),
      KW = r3(123.35, b0, zB),
      KE = r3(157.9, b0, zB)
    m.face([NE, NW, RW, RE], TILE)
    m.face([NW, SW, KW, RW], TILE)
    m.face([KW, KE, RE, RW], TILE)
    m.face([KE, SE, NE, RE], TILE)
    // wall under the raking edges, and the boards under the overhang
    m.face([SW, r3(123.35, b0, zE), KW], YELLOW)
    m.face([r3(157.9, b0, zE), SE, KE], YELLOW)
    m.face([KW, r3(123.35, BACK + 0.05, zB), r3(157.9, BACK + 0.05, zB), KE], WHITE)
    m.face([NE, SE, SW, NW], WHITE)
    box(m, r3((w0 + e0) / 2, n + 0.03, zE - 0.12), e0 - w0, 0.13, 0.14, 0, GUTTER, true)
    box(m, r3(w0 - 0.03, (n + b0) / 2, zE - 0.12), 0.13, n - b0, 0.14, 0, GUTTER, true)
    if (fine) {
      for (const s of [W + 0.35, E - 0.12]) box(m, r3(s, T0 + 0.08, 0), 0.11, 0.11, zE - 0.1, 0, PIPE)
      box(m, r3(W - 0.08, 147.5, 0), 0.11, 0.11, zE - 0.1, 0, PIPE)
    }
    // dormers with dark sides, flat roofs and a wide pale window
    const dormer = (wd: number, n: number) => {
      const D = new Part(),
        h = 1.62,
        deep = 2.3,
        win = make((wd - 0.5 - (n - 1) * 0.3) / n, 0.98, {
          sashes: n > 1 ? 2 : 3,
          transom: 0,
          deep: 0.06,
          sill: 0,
          trim: WHITE,
          room: 'office',
          frame: '#d6d7d4',
        }),
        w1 = (wd - 0.5 - (n - 1) * 0.3) / n
      wall(
        D,
        [-wd / 2, 0],
        [wd / 2, 0],
        0,
        h,
        SLATE,
        Array.from({ length: n }, (_, i) => ({ u: 0.25 + w1 / 2 + i * (w1 + 0.3), v: 0.38, part: win.part, ring: win.ring })),
        fine,
      )
      for (const k of [-1, 1]) {
        const x = (k * wd) / 2,
          c: V3[] = [
            [x, 0, 0],
            [x, 0, h],
            [x, deep, h],
            [x, deep, 0],
          ]
        D.m.face(k > 0 ? c.reverse() : c, SLATE)
      }
      box(D.m, [0, deep / 2 - 0.1, h], wd + 0.24, deep + 0.2, 0.1, 0, SLATE, true)
      if (fine) box(D.m, [0, -0.21, h + 0.02], wd + 0.26, 0.03, 0.1, 0, PIPE, true)
      return D
    }
    const d1 = dormer(2.35, 1),
      d2 = dormer(3.2, 1),
      d3 = dormer(4.7, 2)
    for (const s of [126, 130, 133.5, 136.8, 140.4, 144, 147.5, 151, 154.9]) P.put(s === 126 || s === 154.9 ? d2 : d1, r3(s, 148.15, 15.05))
    // the one on the western slope looks along the street
    P.put(d3, r3(122.5, 141.8, 15.05), Math.PI / 2)
    if (fine) {
      // roof windows
      const sky = (s: number, t: number, up: number) => {
        const z = (y: number) => (up > 0 ? zE + ((n - y) * (ridge - zE)) / (n - 141) : zB + ((y - b0) * (ridge - zB)) / (141 - b0)),
          flat = (h: number, l: number, d: number): V3[] => {
            const c = [
              r3(s + h, t + l, z(t + l) + d),
              r3(s - h, t + l, z(t + l) + d),
              r3(s - h, t - l, z(t - l) + d),
              r3(s + h, t - l, z(t - l) + d),
            ]
            return c
          }
        m.face(flat(0.66, 0.52, 0.07), PIPE)
        m.face(flat(0.56, 0.42, 0.1), GLASS)
      }
      for (const s of [126.8, 130.2, 133.6, 136.9, 140.5, 144, 147.6, 151.2, 154.8]) sky(s, 144.2, 1)
      for (const s of [130.4, 134, 137.2, 140.6, 144.6]) sky(s, 137, -1)
    }
    box(m, r3(145.2, 140.1, 21.4), 0.9, 1.3, 3, 0, SLATE)
    box(m, r3(152.9, 139.7, 19), 3.4, 4, 4, 0, SLATE)

    // ---- doors: on the front behind the pine, and in the western bay on the garden side. Both are guesses.
    if (fine) {
      const door = (s: number, t: number, out: number) => {
        box(m, r3(s, t + out * 0.03, -0.3), 1.5, 0.12, 2.75, 0, BROWN)
        box(m, r3(s, t + out * 0.08, 0.1), 1.2, 0.08, 2.2, 0, { mat: 'paint', tint: '#3b4348' })
        box(m, r3(s, t + out * 0.55, -0.3), 1.8, 1, 0.42, 0, CAP)
      }
      door(134.4, T0, 1)
      door(127.25, BAY, -1)
    }
    for (const [s, t] of [
      [134.4, T0 + 0.55],
      [127.25, BAY - 0.55],
    ])
      box(P.hit, r3(s, t, -0.3), 1.8, 1, 0.42)

    // ---- brick piers of the front fence, a low wall between them, and the small gate standing open
    const FT = 153.1
    const pier = (s: number) => {
      box(m, r3(s, FT, -0.4), 0.5, 0.5, 1.55, 0, BRICK)
      box(m, r3(s, FT, 1.15), 0.58, 0.58, 0.08, 0, CAP, true)
      box(P.hit, r3(s, FT, -0.4), 0.5, 0.5, 1.6)
    }
    for (let i = 0; i < 8; i++) pier(125.8 + i * 4.4)
    pier(123.1)
    pier(120.5)
    for (const [a, b] of [
      [125.8, 156.6],
      [120.5, 123.1],
    ]) {
      box(m, r3((a + b) / 2, FT, -0.4), b - a, 0.26, 0.75, 0, BRICK)
      box(m, r3((a + b) / 2, FT, 0.35), b - a, 0.32, 0.05, 0, CAP, true)
      box(P.hit, r3((a + b) / 2, FT, -0.4), b - a, 0.2, 1.5)
      if (!fine) continue
      for (const z of [0.5, 1.05]) box(m, r3((a + b) / 2, FT, z), b - a, 0.035, 0.035, 0, GREEN, true)
      for (let s = a + 0.12; s < b; s += 0.13) box(m, r3(s, FT, 0.4), 0.018, 0.018, 0.72, 0, GREEN)
    }
    if (fine) {
      box(m, r3(125.5, FT - 0.75, 0.25), 0.04, 1.4, 0.35, 0, GREEN, true)
      for (let i = 0; i <= 10; i++) box(m, r3(125.5, FT - 0.1 - i * 0.13, 0.25), 0.03, 0.03, 0.85, 0, GREEN)
      box(m, r3(125.5, FT - 0.75, 1.08), 0.04, 1.4, 0.04, 0, GREEN, true)
    }

    // ---- what you bump into
    prism(P.hit, [q(E, BACK), q(W, BACK), q(W, T0), q(E, T0)], -0.8, EAVE)
    prism(P.hit, [q(A1, BAY), q(A0, BAY), q(A0, BACK), q(A1, BACK)], -0.8, 18)
    prism(P.hit, [q(C1, BAY), q(C0, BAY), q(C0, BACK), q(C1, BACK)], -0.8, 18)
    return P
  },
})
