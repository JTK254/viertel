// Corner house Hüfferstraße 22: a bevelled corner with a curved gable over a shop with columns, slate mansard behind it.
// Block metres, z = 0 at 60.1 m above sea level. Outline from the survey, heights from the official surface model and the photo.
import { hole, mould, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, tube } from '../../../../../kit/shapes.ts'
import { roof, sheet, span, type Side } from './dach.ts'

const AT: [number, number] = [210, 144],
  BRICK: Paint = { mat: 'brick-fine', tint: '#74352d' },
  STONE: Paint = { mat: 'stone', tint: '#9b9076' },
  ROUGH: Paint = { mat: 'rustic', tint: '#898069' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#43474d' },
  WHITE: Paint = { mat: 'paint', tint: '#d4d1c7' },
  IRON: Paint = { mat: 'paint', tint: '#6d7274' },
  FOOT = -1,
  EAVE = 9.4

export default landmark({
  title: 'Hüfferstraße 22',
  sources: [
    'https://commons.wikimedia.org/wiki/File:H%C3%BCfferstra%C3%9Fe_22_Wohn-Gesch%C3%A4ftshaus_A_IMG_3077.jpg',
    'Geobasis NRW: building model, surface model (dl-de/zero-2-0)',
  ],
  at: AT,
  bearing: 180,
  z: 60.1,
  build({ fine }) {
    const P = new Part(),
      m = P.m
    const R: V2[] = [
        [203.4, 136.4],
        [209.2, 137.7],
        [220.7, 146.7],
        [216.1, 151.4],
        [211.1, 152.1],
        [198.4, 145],
      ],
      M: Side = { z: EAVE, s: 1.75, brk: 12.7, s2: 0.75 }
    roof(m, R, [M, M, M, M, M, { z: EAVE, s: 0 }], SLATE, BRICK, STONE, 15)
    const look = { transom: 0.66, sashes: 2, bars: [1, 1] as [number, number], frame: '#dfdcd2', fw: 0.08, deep: 0.2, trim: STONE },
      up = stoneWindow({ ...look, w: 1.1, h: 2.35, surround: 0.24, room: 'home', apron: 0.45 }, fine),
      low = stoneWindow({ ...look, w: 1, h: 2, surround: 0.16, room: 'office' }, fine),
      shop = stoneWindow({ ...look, w: 1.95, h: 3.3, surround: 0, sill: 0, room: 'shop', deep: 0.35 }, fine),
      small = stoneWindow({ ...look, w: 0.95, h: 1.6, surround: 0.12, room: 'home' }, fine),
      slit = stoneWindow({ ...look, sashes: 1, w: 0.5, h: 1.3, surround: 0.08, room: 'home' }, fine),
      o = (part: Part, u: number, v: number, w: number, h: number): Opening => ({ part, u, v, ring: (f, a, b) => hole(f, a, b, w, h) })
    /** Shop storey in rough stone, brick above, with stone between. Lists hold the axes. */
    const side = (a: V2, b: V2, shops: number[], lows: number[], ups: number[], stone: number) => {
      const L = span(a, b)
      const f = wall(
        P,
        a,
        b,
        FOOT,
        4.55,
        ROUGH,
        [...shops.map(u => o(shop, u, 0.75, 1.95, 3.3))].filter(q => q.u < stone),
        fine,
      )
      if (stone < L) {
        // behind the shop part the ground floor is brick; it covers the stone wall from here on
        const c = f.at(stone, 0)
        f.block(m, stone - 0.1, FOOT, stone + 0.1, 4.55, 0, 0.06, STONE)
        wall(P, [c[0] + f.n[0] * 0.04, c[1] + f.n[1] * 0.04], [b[0] + f.n[0] * 0.04, b[1] + f.n[1] * 0.04], 1, 4.55, BRICK, [], fine)
        for (const u of lows) P.on(f, low, u, 1.9, 0.27)
      }
      wall(
        P,
        a,
        b,
        5.05,
        EAVE,
        BRICK,
        ups.map(u => o(up, u, 5.75, 1.1, 2.35)),
        fine,
      )
      f.block(m, 0, 4.5, L, 5.1, 0, 0.12, STONE)
      f.block(m, 0, 4.95, L, 5.12, 0, 0.28, STONE)
      if (fine)
        for (const u of ups) {
          f.block(m, u - 0.8, 8.35, u + 0.8, 8.5, 0, 0.26, STONE)
          m.face([f.at(u - 0.8, 8.5, 0.2), f.at(u + 0.8, 8.5, 0.2), f.at(u, 8.85, 0.2)], STONE)
        }
      return f
    }
    const quoin = (f: Face, u: number, d: 1 | -1) => {
      for (let i = 0; i < 9; i++) {
        const w = i % 2 ? 0.35 : 0.62
        f.block(m, Math.min(u, u + d * w), 5.15 + i * 0.39, Math.max(u, u + d * w), 5.15 + i * 0.39 + 0.37, 0, 0.05, STONE)
      }
    }
    const gable = (w: Face, c: number, half: V2[], win: Opening | null) => {
      const f = new Face(w.at(0, 0, 0.44), w.n),
        line: V2[] = [
          ...half.map((q): V2 => [c - q[0], q[1]]),
          ...half
            .slice(0, -1)
            .reverse()
            .map((q): V2 => [c + q[0], q[1]]),
        ],
        ring: V2[] = [[c - half[0][0], EAVE], [c + half[0][0], EAVE], ...line.slice().reverse()]
      m.face(
        ring.map(q => f.at(q[0], q[1], 0.02)),
        BRICK,
        fine && win
          ? [
              win.ring(f, win.u, win.v).map(p => {
                const [u, v] = f.uv(p)
                return f.at(u, v, 0.02)
              }),
            ]
          : [],
      )
      m.face(ring.map(q => f.at(q[0], q[1], -0.9)).reverse(), SLATE)
      if (win) P.on(f, win.part, win.u, win.v, 0.02)
      const k = half[0][0] < 1.2 ? -0.13 : -0.24
      mould(
        m,
        f,
        line,
        [
          [0, k],
          [0.14, k],
          [0.14, 0.05],
          [-0.9, 0.05],
          [-0.9, 0],
        ],
        STONE,
      )
      for (const z of [10.6, 11.7])
        for (const s of [-1, 1]) {
          const w = half[0][0] * (z < 11 ? 0.72 : 0.48)
          f.block(m, Math.min(c + s * w, c + s * 0.6), z, Math.max(c + s * w, c + s * 0.6), z + 0.14, 0, 0.07, STONE)
        }
    }
    // the stone cornice carries the gables
    const a = side(R[2], R[3], [2.05, 4.55], [], [2.2, 4.4], 99),
      b = side(R[3], R[4], [1.35, 3.7], [], [1.6, 3.45], 99),
      L = span(R[4], R[5]),
      c = side(R[4], R[5], [1.6, 5.2], [9.6, 12.2], [1.6, 4.7, 8.6, 10.6], 7)
    side(R[0], R[1], [], [], [], 99)
    side(R[1], R[2], [], [], [2.5, 6, 9.5, 12.6], 99)
    if (fine) {
      quoin(a, span(R[2], R[3]), -1)
      quoin(a, 0, 1)
      quoin(b, 0, 1)
      quoin(b, span(R[3], R[4]), -1)
      quoin(c, 0, 1)
      quoin(c, 3.9, -1)
      quoin(c, 5.5, 1)
      quoin(c, L, -1)
    }
    const B = span(R[3], R[4]) / 2
    gable(
      b,
      B,
      [
        [2.4, EAVE],
        [2.4, 10.1],
        [1.85, 10.25],
        [0.8, 13],
        [0.78, 13.4],
        [0.5, 13.85],
        [0, 14.05],
      ],
      o(small, B, 10, 0.95, 1.6),
    )
    gable(
      c,
      4.7,
      [
        [0.95, EAVE],
        [0.95, 10],
        [0.75, 10.15],
        [0.4, 12],
        [0.38, 12.3],
        [0, 12.65],
      ],
      o(slit, 4.7, 10.1, 0.5, 1.3),
    )
    // white dormers in the steep part of the slate
    for (const [f, us] of [
      [a, [1.4, 3.3, 5.1]],
      [c, [2.3, 7.4, 9.4, 11.4]],
    ] as [Face, number[]][])
      for (const u of us) {
        f.block(m, u - 0.6, 10, u + 0.6, 11.95, -2, -0.15, WHITE)
        f.block(m, u - 0.72, 11.95, u + 0.72, 12.08, -2, 0, SLATE)
        P.panes.add(
          f,
          u - 0.46,
          10.15,
          u + 0.46,
          11.8,
          -0.13,
          { w: 0.92, h: 1.65, sill: 0, sashes: 2, transom: 0.66, bars: [1, 1], frame: '#dfdcd2', fw: 0.07, deep: 0, arch: 0, room: 'home' },
          (u * 0.37) % 1,
        )
      }
    // balcony over the entrance, the column between its two openings, steps
    b.block(m, 0.1, 4.85, 2 * B - 0.1, 5.1, 0, 1.15, { mat: 'concrete', tint: '#7b796f' })
    for (const u of [0.35, 2 * B - 0.35]) b.block(m, u - 0.2, 4.1, u + 0.2, 4.85, 0, 0.8, { mat: 'concrete', tint: '#7b796f' })
    const rail = [b.at(0.15, 6.05, 0), b.at(0.15, 6.05, 1.1), b.at(2 * B - 0.15, 6.05, 1.1), b.at(2 * B - 0.15, 6.05, 0)]
    tube(m, rail, 0.03, 5, IRON)
    if (fine) for (let u = 0.15; u < 2 * B; u += 0.155) b.block(m, u - 0.01, 5.1, u + 0.01, 6.05, 1.09, 1.11, IRON)
    for (const [f, u] of [
      [b, 2.52],
      [a, 3.3],
    ] as [Face, number][]) {
      const q = f.at(u, 0, 0.12)
      lathe(
        m,
        [q[0], q[1], 0],
        [
          [0.36, 0],
          [0.36, 0.55],
          [0.27, 0.62],
          [0.25, 3.8],
          [0.34, 3.95],
          [0.36, 4.3],
        ],
        fine ? 14 : 6,
        STONE,
      )
    }
    b.block(m, 0.4, FOOT, 2 * B - 0.4, 0.18, 0, 0.75, STONE)
    b.block(m, 0.4, FOOT, 2 * B - 0.4, 0.36, 0, 0.4, STONE)
    c.block(m, 4.35, 0.1, 5.05, 0.4, 0, 0.3, STONE)
    box(m, [206.5, 144, 14.8], 0.9, 0.7, 1.6, 0.5, BRICK)
    prism(P.hit, R, FOOT, EAVE)
    b.block(P.hit, 0.4, FOOT, 2 * B - 0.4, 0.2, 0, 0.75)
    return new Part().put(P, [-AT[0], -AT[1], 0])
  },
})
