// Hittorfstraße 3: a town house of about 1900 between two plain neighbours, orange glazed brick with grey stucco and a curved gable
// over its left half. The survey knows only a tilted roof. Widths and heights were measured on the photo, whose camera was solved
// from the surveyed front (9.64 m wide); u runs along the front from its left corner, z = 0 is 61.05 m above sea level.
import { banded, hole, mould, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, prism } from '../../../../../kit/shapes.ts'

const AT: [number, number] = [222, 163],
  L = 9.637,
  // left corner of the front, direction along it, direction into the house
  A: V2 = [229.45, 161.62],
  T: V2 = [-0.5271, 0.8498],
  I: V2 = [-0.8498, -0.5271],
  BRICK: Paint = { mat: 'brick', tint: '#a8723b' },
  STUCCO: Paint = { mat: 'plaster', tint: '#a4a198' },
  TILE: Paint = { mat: 'roof-tile', tint: '#94503c' },
  REAR: Paint = { mat: 'plaster', tint: '#aaa494' },
  DECK: Paint = { mat: 'roof-flat', tint: '#77756f' },
  DOOR: Paint = { mat: 'paint', tint: '#23262a' },
  FOOT = -1.6,
  LEDGE1 = 4.45,
  LEDGE2 = 8.47,
  EAVE = 12.94

const at = (u: number, d: number): V2 => [A[0] + T[0] * u + I[0] * d, A[1] + T[1] * u + I[1] * d]

export default landmark({
  title: 'Hittorfstraße 3',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Hittorfstra%C3%9Fe_3_Wohnhaus_A_IMG_0606.jpg',
    'https://commons.wikimedia.org/wiki/File:Hittorfstra%C3%9Fe_3_Wohnhaus_B_IMG_0607.jpg',
    'Geobasis NRW: building model, surface model (dl-de/zero-2-0)',
  ],
  at: AT,
  bearing: 180,
  z: 61.05,
  build({ fine }) {
    const P = new Part(),
      m = P.m,
      look = {
        transom: 0.68,
        sashes: 2,
        bars: [1, 1] as [number, number],
        frame: '#d6d3c9',
        fw: 0.08,
        deep: 0.18,
        trim: STUCCO,
        room: 'home' as const,
      },
      low = stoneWindow({ ...look, w: 1, h: 1.95, surround: 0, sill: 0.12, room: 'office' }, fine),
      mid = stoneWindow({ ...look, w: 0.96, h: 1.95, surround: 0.2, key: true, apron: 0.62 }, fine),
      top = stoneWindow({ ...look, w: 0.98, h: 1.9, surround: 0.18, apron: 0.6 }, fine),
      attic = stoneWindow({ ...look, w: 0.85, h: 1.65, surround: 0.2, key: true }, fine),
      o = (part: Part, u: number, v: number, w: number, h: number): Opening => ({ part, u, v, ring: (f, a, b) => hole(f, a, b, w, h) }),
      a = at(0, 0),
      b = at(L, 0)
    // three storeys, each its own sheet
    const f = wall(
      P,
      a,
      b,
      FOOT,
      LEDGE1,
      STUCCO,
      [3.5, 6.62, 8.2].map(u => o(low, u, 1.48, 1, 1.95)),
      fine,
    )
    wall(
      P,
      a,
      b,
      LEDGE1,
      LEDGE2,
      BRICK,
      [1.82, 3.52, 6.6, 8.19].map(u => o(mid, u, 5.45, 0.96, 1.95)),
      fine,
    )
    wall(
      P,
      a,
      b,
      LEDGE2,
      EAVE,
      BRICK,
      [1.87, 3.55, 6.57, 8.18].map(u => o(top, u, 9.34, 0.98, 1.9)),
      fine,
    )
    if (fine) {
      banded(m, f, 4.2, 0.9, 5.95, 4.2, 0.42, 0.05, STUCCO)
      banded(m, f, 1.95, 0.9, 2.85, 4.2, 0.42, 0.05, STUCCO)
      banded(m, f, 8.85, 0.9, L, 4.2, 0.42, 0.05, STUCCO)
    }
    f.block(m, 0, FOOT, L, 0.75, 0, 0.09, STUCCO)
    // the door stands in a dark niche
    f.block(m, 0.7, FOOT, 1.76, 3.42, 0, 0.1, DOOR)
    for (const [u0, u1] of [
      [0.55, 0.7],
      [1.76, 1.91],
    ])
      f.block(m, u0, FOOT, u1, 3.42, 0, 0.14, STUCCO)
    f.block(m, 0.55, 3.42, 1.91, 3.62, 0, 0.14, STUCCO)
    f.block(m, 0.6, FOOT, 1.86, 0.02, 0, 0.6, STUCCO)
    f.block(m, 0.6, FOOT, 1.86, -0.2, 0.6, 0.95, STUCCO)
    f.block(P.hit, 0.6, FOOT, 1.86, 0.02, 0, 0.6)
    f.block(P.hit, 0.6, FOOT, 1.86, -0.2, 0.6, 0.95)
    for (const [z, h] of [
      [LEDGE1, 0.28],
      [LEDGE2, 0.24],
    ]) {
      f.block(m, 0, z - h, L, z - 0.06, 0, 0.1, STUCCO)
      f.block(m, 0, z - 0.1, L, z + 0.06, 0, 0.26, STUCCO)
    }
    // main cornice, broken by the gable
    f.block(m, 4.7, 12.1, L, 12.62, 0, 0.1, STUCCO)
    f.block(m, 4.7, 12.6, L, EAVE + 0.04, 0, 0.42, STUCCO)
    f.block(m, 0, 12.45, 0.62, EAVE + 0.04, 0, 0.36, STUCCO)
    if (fine) {
      for (const u of [5.6, 6.6, 7.6, 8.6]) f.block(m, u - 0.12, 12.2, u + 0.12, 12.6, 0, 0.24, STUCCO)
      // corner strips of alternating smooth and rough blocks
      for (const u of [0.05, 4.73])
        for (const [z0, z1] of [
          [4.6, 8.15],
          [8.6, 12.05],
        ])
          for (let i = 0; i < 9; i++) {
            const h = (z1 - z0) / 9
            f.block(m, u, z0 + i * h, u + 0.47, z0 + (i + 1) * h - 0.02, 0, i % 2 ? 0.05 : 0.085, STUCCO)
          }
      // pair of windows under one pediment
      f.block(m, 0.9, 11.42, 4.5, 12.02, 0, 0.12, STUCCO)
      f.block(m, 2.42, 9.1, 3.02, 11.45, 0, 0.09, STUCCO)
      m.face([f.at(0.83, 12.05, 0.14), f.at(4.55, 12.05, 0.14), f.at(2.69, 12.8, 0.14)], STUCCO)
      mould(
        m,
        f,
        [
          [0.75, 12.05],
          [2.69, 12.84],
          [4.63, 12.05],
        ],
        [
          [0, 0],
          [0.3, 0.02],
          [0.3, 0.13],
          [0, 0.15],
        ],
        STUCCO,
      )
      f.block(m, 0.75, 11.98, 4.63, 12.08, 0, 0.26, STUCCO)
    }
    // curved gable: half widths and heights
    const half: V2[] = [
        [1.92, EAVE],
        [1.92, 13.55],
        [1.84, 14.25],
        [1.6, 14.95],
        [1.2, 15.6],
        [1.18, 15.88],
        [0.82, 16.25],
        [0.6, 16.95],
      ],
      c = 2.72,
      line: V2[] = [...half.map((q): V2 => [c - q[0], q[1]]), ...[...half].reverse().map((q): V2 => [c + q[0], q[1]])],
      ring: V2[] = [...line].reverse(),
      win = o(attic, 2.75, 13.15, 0.85, 1.65)
    const g = new Face(f.at(0, 0, 0.06), f.n)
    m.face(
      ring.map(q => g.at(q[0], q[1])),
      BRICK,
      fine ? [win.ring(g, win.u, win.v)] : [],
    )
    m.face(
      [...ring].reverse().map(q => g.at(q[0], q[1], -0.4)),
      TILE,
    )
    if (fine) P.on(g, attic, win.u, win.v)
    mould(
      m,
      g,
      line,
      [
        [0, -0.2],
        [0.12, -0.2],
        [0.12, 0.05],
        [-0.4, 0.05],
        [-0.4, 0],
      ],
      STUCCO,
    )
    for (const u of [0.55, 4.9]) {
      f.block(m, u - 0.22, EAVE, u + 0.22, 13.7, -0.3, 0.2, STUCCO)
      if (fine) f.block(m, u - 0.13, 13.7, u + 0.13, 14.1, -0.2, 0.08, STUCCO)
    }
    if (fine) {
      const disc = (r: number, d: number, p: Paint) =>
        m.face(
          Array.from({ length: 14 }, (_, i): V3 => g.at(2.7 + r * Math.cos((i * Math.PI) / 7), 16.13 + r * Math.sin((i * Math.PI) / 7), d)),
          p,
        )
      disc(0.4, 0.05, STUCCO)
      disc(0.24, 0.07, DOOR)
    }
    // mansard: steep in front, then flatter, a deck in the middle. Distances from the front, heights
    const roof: V2[] = [
      [-0.4, EAVE],
      [1.1, 15.5],
      [4.1, 18.9],
      [6.8, 18.9],
      [9.8, 15.5],
      [10.9, EAVE],
    ]
    const v3 = (u: number, q: V2): V3 => [...at(u, q[0]), q[1]]
    // behind the gable the tiles start at the wall, or they would hang in front of it
    f.block(m, 0.8, 12.75, 4.64, 13.02, -0.4, 0.055, BRICK)
    m.face([v3(0, [0.45, 14.4]), v3(4.75, [0.45, 14.4]), v3(4.75, roof[1]), v3(0, roof[1])], TILE)
    m.face([v3(4.75, roof[0]), v3(L, roof[0]), v3(L, roof[1]), v3(4.75, roof[1])], TILE)
    for (let i = 1; i + 1 < roof.length; i++)
      m.face([v3(0, roof[i]), v3(L, roof[i]), v3(L, roof[i + 1]), v3(0, roof[i + 1])], i === 2 ? DECK : TILE)
    const prof: V2[] = [[0, FOOT], [0, EAVE], ...roof.slice(1), [10.9, FOOT]]
    m.face(
      prof.map(q => v3(0, q)),
      REAR,
    )
    m.face(
      [...prof].reverse().map(q => v3(L, q)),
      REAR,
    )
    wall(P, at(L, 10.9), at(0, 10.9), FOOT, EAVE, REAR, [], fine)
    // rear wing
    const W: V2[] = [
      [220.4, 156.1],
      [216.1, 163],
      [212.01, 159.62],
      [216.02, 153.07],
    ]
    prism(m, W, FOOT, 18.4, REAR)
    m.face(
      W.map((q): V3 => [q[0], q[1], 18.42]),
      DECK,
    )
    // dormer with its own small pediment
    f.block(m, 6.19, EAVE, 8.36, 14.6, -1.6, -0.05, STUCCO)
    m.face([f.at(6.05, 14.6, 0), f.at(8.5, 14.6, 0), f.at(7.28, 15.12, 0)], STUCCO)
    m.face([f.at(6.05, 14.6, 0), f.at(7.28, 15.12, 0), f.at(7.28, 15.12, -1.6), f.at(6.05, 14.6, -1.6)], DECK)
    m.face([f.at(7.28, 15.12, 0), f.at(8.5, 14.6, 0), f.at(8.5, 14.6, -1.6), f.at(7.28, 15.12, -1.6)], DECK)
    for (const u of [6.35, 7.35])
      P.panes.add(
        f,
        u,
        13.1,
        u + 0.85,
        14.5,
        -0.03,
        { w: 0.85, h: 1.4, sill: 0, sashes: 2, transom: 0.68, bars: [1, 1], frame: '#d6d3c9', fw: 0.07, deep: 0, arch: 0, room: 'home' },
        u % 1,
      )
    prism(P.hit, [at(0, 0), at(L, 0), at(L, 10.9), at(0, 10.9)], FOOT, EAVE)
    prism(P.hit, W, FOOT, EAVE)
    return new Part().put(P, [-AT[0], -AT[1], 0])
  },
})
