import { band, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, sweep } from '../../../../../kit/shapes.ts'
import { axes, grid, hips, pipe, ridge, ring, shed, windows, type Span } from './fassade.ts'

const BRICK: Paint = { mat: 'brick-fine', tint: '#824f42' },
  CREAM: Paint = { mat: 'plaster', tint: '#ddd3bb' },
  TRIM: Paint = { mat: 'stone', tint: '#c3b697' },
  ASHLAR: Paint = { mat: 'dressed', tint: '#c9b592' },
  RUSTIC: Paint = { mat: 'rustic', tint: '#a8946d' },
  TILE: Paint = { mat: 'roof-tile', tint: '#a94c33' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#474c52' },
  ZINC: Paint = { mat: 'metal', tint: '#7d8486' }

// An L round the forecourt: the yard sides south and west, sandstone fronts north and east, a round stair tower in the inner corner.
const SW: V2 = [221.67, 23.17],
  SE: V2 = [257.86, 23.77],
  E1: V2 = [257.59, 40],
  IC: V2 = [237.95, 39.7],
  NE: V2 = [237.39, 60.74],
  NW: V2 = [221.28, 60.5],
  outline: V2[] = [SW, SE, E1, IC, NE, NW],
  TOP = 14.35,
  KNEE = 17.9,
  R1: V3 = [229.7, 31.4, 23.5],
  R2: V3 = [249.6, 31.8, 23.2],
  R3: V3 = [229.44, 52.39, 23.5]
/** The mansard, metres behind the wall: steep to the knee, then flatter. */
const roof = (d: number) => (d < 1.15 ? 14.6 + (d + 0.55) * 1.94 : KNEE + (d - 1.15) * 0.8)
/** Heights of the three full floors, measured on the yard side. */
const FLOORS: V2[] = [
  [3.8, 5.8],
  [7.27, 9.65],
  [11.65, 13.6],
]

export default landmark({
  title: 'Bispinghof 3, west and south wings',
  sources: [
    'Geobasis NRW LoD2, DENW49AL00009OFs',
    'https://commons.wikimedia.org/wiki/File:Bispinghof_2-3_EhemLandesversicherungsanstalt_B_IMG_0792.jpg',
    'https://commons.wikimedia.org/wiki/File:Bispinghof2-3_EhemLandesversicherungsanstalt_A_IMG_9739a.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Bispinghof_3_--_2020_--_8266.jpg',
  ],
  at: [0, 0],
  bearing: 180,
  z: 55.05,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      win = windows(fine, {
        sashes: 2,
        bars: [1, 3],
        transom: 0,
        surround: 0.2,
        proud: 0.03,
        sill: 0.1,
        fw: 0.06,
        deep: 0.16,
        frame: '#f1efe7',
        trim: TRIM,
        room: 'office',
      }),
      cellar = { bars: [1, 1] as [number, number], surround: 0.14, sill: 0 }
    prism(out.hit, outline, -1, TOP)

    /** A piece of wall with the openings that lie in it. */
    const field = (f: Face, u0: number, u1: number, v0: number, v1: number, p: Paint, list: readonly Opening[], d = 0) => {
      const inside = list.filter(h => h.u > u0 && h.u < u1 && h.v >= v0 && h.v < v1)
      m.face(
        [f.at(u0, v0, d), f.at(u1, v0, d), f.at(u1, v1, d), f.at(u0, v1, d)],
        p,
        fine ? inside.map(h => h.ring(f, h.u, h.v).map((q): V3 => [q[0] + f.n[0] * d, q[1] + f.n[1] * d, q[2]])) : [],
      )
      for (const h of inside) out.on(f, h.part, h.u, h.v, d)
    }
    /** Yard side: rough stone foot, brick ground floor, and above it cream fields between brick piers. */
    const yard = (a: V2, b: V2, cols: V2[], piers: V2[]) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]),
        list = [...grid(cols, FLOORS).map(s => win(s)), ...grid(cols, [[0.55, 1.55]]).map((s: Span) => win(s, cellar))]
      // what stands forward runs on round the corners, or one sees through between two walls
      field(f, -0.06, L + 0.06, -1, 2.2, RUSTIC, list, 0.06)
      field(f, 0, L, 2.2, 6.45, BRICK, list)
      let u = 0
      for (const [p0, p1] of [...piers, [L, L] as V2]) {
        if (p0 > u) field(f, u, p0, 6.45, TOP, CREAM, list)
        if (p1 > p0) field(f, p0 || -0.12, p1 > L - 0.1 ? L + 0.12 : p1, 6.45, TOP, BRICK, list, 0.12)
        for (const [q, s] of [
          [p0, -1],
          [p1, 1],
        ] as const)
          if (fine && p1 > p0 && q > 0 && q < L - 0.1)
            m.face(
              s < 0
                ? [f.at(q, 6.45, 0), f.at(q, 6.45, 0.12), f.at(q, TOP, 0.12), f.at(q, TOP, 0)]
                : [f.at(q, 6.45, 0.12), f.at(q, 6.45, 0), f.at(q, TOP, 0), f.at(q, TOP, 0.12)],
              BRICK,
            )
        u = p1
      }
      f.block(m, -0.1, 6.35, L + 0.1, 6.55, 0, 0.1, TRIM)
      f.block(m, -0.16, 10.6, L + 0.16, 11.1, 0, 0.16, CREAM)
      f.block(m, -0.42, 11.1, L + 0.42, 11.35, 0, 0.42, TRIM)
      if (fine) f.block(m, -0.14, 2.12, L + 0.14, 2.3, 0, 0.14, TRIM)
      return f
    }
    const south = yard(
      SW,
      SE,
      [
        [1.75, 3.45],
        [5.9, 7],
        [8.6, 9.7],
        [12, 13.7],
        [16.95, 18.4],
        [20.15, 21.2],
        [22.07, 23.1],
        [24.95, 26.45],
        [29.7, 31],
        [32.7, 34],
      ],
      [
        [0, 0.95],
        [14.35, 16.3],
        [27.1, 29.05],
        [35.1, 36.19],
      ],
    )
    const mod = [29.5, 20.6, 11.7, 2.95],
      west = yard(
        NW,
        SW,
        mod
          .flatMap((c): V2[] => [
            [c - 3.1 > 0 ? c - 3.1 : 0.5, c - 3.1 > 0 ? c - 2.1 : 1.4],
            [c - 0.88, c + 0.88],
            [c + 2, c + 3.15],
          ])
          .sort((a, b) => a[0] - b[0]),
        [
          [6.4, 8.1],
          [15.3, 17],
          [24.2, 25.9],
          [33.6, 37.33],
        ],
      )
    if (fine) {
      for (const u of [15.5, 28.3]) pipe(m, south, u, 0, TOP, ZINC, 0.06)
      for (const u of [7.2, 24.9]) pipe(m, west, u, 0, TOP, ZINC, 0.06)
    }

    // Sandstone fronts to the forecourt. Only their upper storeys show in photos; the axes below follow them.
    const stone = (a: V2, b: V2, cols: V2[]) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        list = grid(cols, FLOORS).map(s => win(s))
      const f = wall(out, a, b, 2.2, TOP, ASHLAR, list, fine)
      field(
        f,
        -0.06,
        L + 0.06,
        -1,
        2.2,
        RUSTIC,
        grid(cols, [[0.55, 1.55]]).map((s: Span) => win(s, cellar)),
        0.06,
      )
      for (const v of [2.12, 6.4, 10.75]) f.block(m, -0.14, v, L + 0.14, v + 0.26, 0, 0.14, TRIM)
      return f
    }
    stone(NE, NW, axes(5, 1.6, 14.5, 1.3))
    // One window, two, and two again up to the tower, as in the photo from the north.
    const link = stone(E1, IC, [
      [0.3, 1.6],
      [3.45, 4.8],
      [6.2, 7.55],
      [9.6, 10.95],
      [12.2, 13.5],
    ])
    stone(SE, E1, [])
    // From the inner corner north the first metres belong to the tower.
    const L = Math.hypot(NE[0] - IC[0], NE[1] - IC[1]),
      court = grid(axes(5, 6.3, L - 1.9, 1.3), FLOORS).map(s => win(s)),
      cf = wall(out, IC, NE, 2.2, TOP, ASHLAR, court, fine)
    field(
      cf,
      0,
      L + 0.06,
      -1,
      2.2,
      RUSTIC,
      grid(axes(5, 6.3, L - 1.9, 1.2), [[0.55, 1.55]]).map((s: Span) => win(s, cellar)),
      0.06,
    )
    for (const v of [2.12, 6.4, 10.75]) cf.block(m, 0, v, L + 0.14, v + 0.26, 0, 0.14, TRIM)

    // Round tower with tall leaded panes, and the portal in front of it.
    const C: V2 = [239.25, 40.95],
      r = 2.75,
      n = 10,
      turn = Math.PI / 4,
      at = (i: number): V2 => [
        C[0] + r * Math.cos(turn + ((i - 0.5) * 2 * Math.PI) / n),
        C[1] + r * Math.sin(turn + ((i - 0.5) * 2 * Math.PI) / n),
      ]
    for (let i = -3; i <= 3; i++) {
      const lead = { frame: '#d9d6cb', bars: [2, 6] as [number, number], sashes: 1 as const, surround: 0, sill: 0.08 },
        list = Math.abs(i) < 3 ? [win([0.42, 1.28, 6.9, 9.6], lead), win([0.42, 1.28, 10.9, 13], lead)] : []
      wall(out, at(i), at(i + 1), -1, 13.75, ASHLAR, list, fine)
    }
    for (const v of [6.2, 10.1, 13.5])
      lathe(
        m,
        [C[0], C[1], v],
        [
          [r, 0],
          [r + 0.16, 0.04],
          [r + 0.2, 0.22],
          [r - 0.1, 0.3],
        ],
        fine ? 30 : 10,
        TRIM,
      )
    lathe(
      m,
      [C[0], C[1], 13.75],
      [
        [r + 0.24, 0],
        [r + 0.26, 0.12],
        [r - 0.12, 0.7],
        [1.7, 1.75],
        [0.7, 2.55],
        [0.2, 3.3],
        [0.1, 4.1],
        [0, 4.2],
      ],
      fine ? 30 : 10,
      SLATE,
    )
    lathe(
      out.hit,
      [C[0], C[1], -1],
      [
        [r, 0],
        [r, 8],
      ],
      10,
    )
    const s = Math.SQRT1_2,
      gate = new Face([C[0] + s * 3.55, C[1] + s * 3.55, 0], [s, s, 0])
    gate.block(m, -1.7, -0.5, 1.7, 0.56, -1.2, 1.05, { mat: 'stone', tint: '#8f8775' })
    gate.block(m, -2, -0.5, 2, 0.4, -1.2, 1.4, { mat: 'stone', tint: '#8f8775' })
    gate.block(m, -1.75, 3.75, 1.75, 4.55, -1.2, 0.62, TRIM)
    gate.block(m, -1.95, 4.55, 1.95, 4.78, -1.2, 0.85, TRIM)
    for (const k of [-1, 1]) {
      gate.block(m, k * 1.36 - 0.36, 0.5, k * 1.36 + 0.36, 3.75, -1.2, 0, ASHLAR)
      const [x, y] = gate.at(k * 1.36, 0, 0.3)
      lathe(
        m,
        [x, y, 0.56],
        [
          [0.34, 0],
          [0.34, 0.2],
          [0.26, 0.3],
          [0.22, 2.64],
          [0.36, 2.94],
          [0.36, 3.19],
        ],
        fine ? 16 : 6,
        TRIM,
      )
      if (fine)
        lathe(
          m,
          [x, y - 0.1, 4.78],
          [
            [0.26, 0],
            [0.24, 0.3],
            [0.34, 0.55],
            [0.26, 0.85],
            [0.1, 1.05],
            [0, 1.1],
          ],
          12,
          TRIM,
        )
    }
    // Blue door with a grid of panes.
    out.on(
      gate,
      stoneWindow(
        {
          w: 2,
          h: 3.13,
          sashes: 2,
          bars: [2, 6],
          transom: 0,
          surround: 0,
          sill: 0,
          fw: 0.07,
          deep: 0.06,
          frame: '#26304a',
          trim: TRIM,
          room: 'hall',
        },
        fine,
      ),
      0,
      0.6,
      -0.2,
    )
    gate.panel(m, -1, 0.56, 1, 0.62, -0.2, TRIM)
    if (fine) band(m, new Face(gate.at(0, 0.3, -0.2), gate.n), 2, 3.4, 0, 0.1, 0.06, TRIM)
    const solid = (w: number, d: number, top: number) =>
      prism(
        out.hit,
        [gate.at(-w, 0, -1), gate.at(-w, 0, d), gate.at(w, 0, d), gate.at(w, 0, -1)].map((p): V2 => [p[0], p[1]]),
        -1,
        top,
      )
    solid(2, 1.4, 0.4)
    solid(1.7, 1.05, 0.56)
    solid(1.75, 0.02, 4.7)

    // Dentil cornice, mansard and the flatter roof above its knee.
    sweep(
      m,
      outline,
      [
        [0, 0],
        [0.12, 0.04],
        [0.2, 0.18],
        [0.5, 0.3],
        [0.55, 0.45],
        [0, 0.5],
      ],
      TOP - 0.22,
      TRIM,
      true,
    )
    if (fine)
      sweep(
        m,
        outline,
        [
          [0.5, 0],
          [0.66, 0],
          [0.66, 0.14],
          [0.5, 0.14],
        ],
        TOP + 0.2,
        ZINC,
        true,
      )
    const eave = ring(outline, 0.6, TOP + 0.24),
      knee = ring(outline, -1.15, KNEE),
      tops = [R1, R2, R2, R1, R3, R3]
    hips(m, eave, knee, TILE)
    hips(m, knee, tops, TILE)
    for (const [i, t] of tops.entries()) if (i !== 3) ridge(m, [eave[i], knee[i], t], TILE, 0.09)
    ridge(m, [R2, R1, R3], TILE)
    const wing = (f: Face, u0: number, u1: number, v1: number, lights: V2[], front: Paint) => {
      const back = 0.15
      shed(
        out,
        f,
        {
          span: [u0, u1, 15.1, v1],
          back,
          roof,
          rise: 0.36,
          openings: lights.map(([a, b]) => win([a, b, 16.08, v1 - 0.16], { surround: 0.08, sill: 0, deep: 0.08, bars: [1, 2] })),
          front,
          cheek: SLATE,
          top: TILE,
          edge: ZINC,
          over: 0.25,
        },
        fine,
      )
    }
    for (const c of [3, 7.2, 11.45]) wing(south, c - 1.15, c + 1.15, 17.55, [[c - 0.62, c + 0.62]], CREAM)
    wing(south, 15.1, 32.9, 18.05, axes(8, 16.3, 31.7, 1.25), CREAM)
    for (let i = 0; i < 9; i++) wing(west, 2.6 + i * 4 - 1.1, 2.6 + i * 4 + 1.1, 17.55, [[2.6 + i * 4 - 0.6, 2.6 + i * 4 + 0.6]], CREAM)
    for (let i = 0; i < 4; i++)
      wing(cf, 6.6 + i * 3.8 - 0.95, 6.6 + i * 3.8 + 0.95, 17.55, [[6.6 + i * 3.8 - 0.55, 6.6 + i * 3.8 + 0.55]], CREAM)
    // Above the link to the tower the attic is an upright band hung with red tiles.
    wing(
      link,
      0.1,
      14.7,
      18.05,
      [0.95, 3.6, 6.3, 8.95, 11.5].map((u): V2 => [u - 0.5, u + 0.5]),
      TILE,
    )
    box(m, [243.6, 34.3, 19.5], 1.7, 1.5, 5, 0, { mat: 'concrete', tint: '#8f7d68' })
    if (fine) box(m, [243.6, 34.3, 24.5], 1.85, 1.65, 0.25, 0, { mat: 'concrete', tint: '#5f564c' })
    return out
  },
})
