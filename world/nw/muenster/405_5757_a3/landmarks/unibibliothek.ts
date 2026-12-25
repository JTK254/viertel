import { holeOf, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import { axes, grid, hips, pipe, ridge, ring, shed, windows, type Span } from './fassade.ts'

const WALL: Paint = { mat: 'plaster', tint: '#fbfbf9' },
  STONE: Paint = { mat: 'stone', tint: '#a08c70' },
  RUSTIC: Paint = { mat: 'rustic', tint: '#96836b' },
  ASHLAR: Paint = { mat: 'dressed', tint: '#b6a385' },
  TILE: Paint = { mat: 'roof-tile', tint: '#96493a' },
  ZINC: Paint = { mat: 'metal', tint: '#6f7476' },
  OAK: Paint = { mat: 'wood', tint: '#4a382b' }

// Survey outline, counter-clockwise from the arcade corner. The two shallow bays of the west side stay.
const SW: V2 = [243.45, 81.17],
  SE: V2 = [253.25, 83.47],
  NW: V2 = [240.29, 94.85],
  west: V2[] = [
    [233.16, 125.65],
    [236.34, 111.98],
    [235.96, 111.89],
    [236.16, 111],
    [235.58, 109.52],
    [236.11, 107.23],
    [237.26, 106.29],
    [237.43, 105.53],
    [237.8, 105.61],
    [238.85, 101.08],
    [238.49, 100.99],
    [238.65, 100.29],
    [238.04, 98.88],
    [238.49, 96.91],
    [239.74, 95.63],
    [239.94, 94.76],
  ],
  outline: V2[] = [SW, SE, [249.52, 99.47], [250.86, 99.79], [244.25, 128.23], ...west, NW],
  /** The same without the bays, for cornice and roof. */ plain: V2[] = [SW, SE, [250.1, 99.6], [244.25, 128.23], [233.16, 125.65]],
  TOP = 15.42
const R1: V3 = [248.01, 86.96, 21.9],
  R2: V3 = [245.33, 98.5, 21.9],
  R3: V3 = [239.7, 122.65, 21.9]
const len = (a: V2, b: V2) => Math.hypot(b[0] - a[0], b[1] - a[1])
/** From a (left) round to b (right) at the height of its springing. */
const arc = (c: number, v: number, r: number, n: number): V2[] =>
  Array.from({ length: n + 1 }, (_, i) => [c - r * Math.cos((Math.PI * i) / n), v + r * Math.sin((Math.PI * i) / n)])

export default landmark({
  title: 'Old university library, arcade tower and stack wing',
  sources: [
    'Geobasis NRW LoD2, DENW49AL00009OKb',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Alte_Universit%C3%A4tsbibliothek_--_2020_--_8347.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Alte_Universit%C3%A4tsbibliothek_--_2020_--_7939.jpg',
  ],
  at: [0, 0],
  bearing: 180,
  z: 55.05,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      win = windows(fine, {
        sashes: 2,
        bars: [1, 2],
        transom: 0,
        surround: 0.24,
        proud: 0.035,
        sill: 0.1,
        fw: 0.085,
        deep: 0.26,
        frame: '#8f7f67',
        trim: STONE,
        room: 'office',
      }),
      slit = { sashes: 1 as const, bars: [1, 5] as [number, number], surround: 0.0, sill: 0, deep: 0.32, frame: '#8d8576' }
    const SPRING = 2.95,
      R = 1.8,
      n = fine ? 24 : 8
    // The two street fronts of the tower stand on a pillar at the corner; an arch opens on either side of it.
    const front = (a: V2, b: V2, c: number, list: Opening[], left: boolean) => {
      const L = len(a, b),
        f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]),
        curve = arc(c, SPRING, R, n)
      // left: the pillar is at the left end of this wall
      const line: V2[] = left
        ? [[0, SPRING], ...curve, [c + R, -1], [L, -1], [L, TOP], [0, TOP]]
        : [[0, -1], [c - R, -1], ...curve, [L, SPRING], [L, TOP], [0, TOP]]
      m.face(
        line.map(p => f.at(p[0], p[1])),
        WALL,
        fine ? list.map(h => h.ring(f, h.u, h.v)) : [],
      )
      for (const h of list) out.on(f, h.part, h.u, h.v)
      // Stone round the arch, on the wall and through its depth.
      const wide = arc(c, SPRING, R + 0.26, n),
        rim = arc(c, SPRING, R - 0.03, n) // a little proud, or the white wall shows as a seam
      m.paint(ASHLAR)
      for (let i = 0; i < n; i++) {
        const [p, q, r, s] = [rim[i], rim[i + 1], wide[i + 1], wide[i]]
        m.face([f.at(p[0], p[1], 0.03), f.at(s[0], s[1], 0.03), f.at(r[0], r[1], 0.03), f.at(q[0], q[1], 0.03)].reverse())
        m.face([f.at(p[0], p[1], 0.03), f.at(q[0], q[1], 0.03), f.at(q[0], q[1], -0.95), f.at(p[0], p[1], -0.95)])
        // the inner side of the wall, which one sees from within the porch
        m.face([f.at(p[0], p[1], -0.95), f.at(q[0], q[1], -0.95), f.at(q[0], 5.3, -0.95), f.at(p[0], 5.3, -0.95)])
      }
      const s = left ? c + R : c - R,
        o = left ? 0.26 : -0.26
      f.block(m, Math.min(s, s + o), -0.6, Math.max(s, s + o), SPRING, 0, 0.03, ASHLAR)
      m.face(
        left
          ? [f.at(s, -1, 0), f.at(s, -1, -0.95), f.at(s, SPRING, -0.95), f.at(s, SPRING, 0)].reverse()
          : [f.at(s, -1, 0), f.at(s, -1, -0.95), f.at(s, SPRING, -0.95), f.at(s, SPRING, 0)],
        ASHLAR,
      )
      return f
    }
    const Ls = len(SW, SE),
      Lw = len(NW, SW)
    const south = front(
      SW,
      SE,
      2.9,
      [
        ...grid(
          [
            [2.18, 3.62],
            [4.62, 6.06],
            [7.12, 8.56],
          ],
          [
            [10.62, 11.95],
            [6.62, 8.85],
          ],
        ).map(([a, b, c, d]) => win([a, b, c, d], d - c > 2 ? { transom: 0.6 } : {})),
        ...[2.02, 4.46, 6.96].flatMap(u => [
          win([u, u + 0.78, 13.82, 15.12], { sashes: 1, surround: 0 }),
          win([u + 0.98, u + 1.76, 13.82, 15.12], { sashes: 1, surround: 0 }),
        ]),
        win([7.68, 8.1, 2.78, 3.5], { sashes: 1, surround: 0.08 }),
        win([8.72, 9.14, 2.78, 3.5], { sashes: 1, surround: 0.08 }),
      ],
      true,
    )
    south.block(m, 4.98, -0.6, Ls, 2.4, 0, 0.09, RUSTIC)
    // u runs from the north, so the measured distances from the corner are turned round.
    const strips: Span[] = [7.25, 8.45, 9.66].flatMap((u): Span[] => [
      [Lw - u - 0.62, Lw - u, 3.62, 7.95],
      [Lw - u - 0.62, Lw - u, 8.92, 12.5],
      [Lw - u - 0.62, Lw - u, 13.85, 15.0],
    ])
    const westFront = front(
      NW,
      SW,
      Lw - 3.26,
      [...strips.map(s => win(s, slit)), win([Lw - 9.12, Lw - 8.6, 1.68, 2.34], { sashes: 1, surround: 0.08 })],
      false,
    )
    if (fine) {
      for (const [v0, v1] of [
        [3.62, 7.95],
        [8.92, 12.5],
      ]) {
        westFront.block(m, Lw - 10.5, v0 - 0.16, Lw - 7, v0, 0, 0.12, STONE)
        westFront.block(m, Lw - 10.5, v1, Lw - 7, v1 + 0.2, 0, 0.05, STONE)
        for (const u of [7.25, 8.45, 9.66])
          westFront.block(m, Lw - u - 0.62, v0 + (v1 - v0) * 0.48, Lw - u, v0 + (v1 - v0) * 0.48 + 0.16, -0.3, -0.05, STONE)
      }
      for (const u of [2.02, 4.46, 6.96]) {
        south.block(m, u - 0.12, 15.12, u + 1.88, 15.32, 0, 0.05, STONE)
        south.block(m, u + 0.78, 13.82, u + 0.98, 15.12, -0.1, 0.03, STONE)
      }
      pipe(m, westFront, 0.14, -0.4, 15.2, ZINC, 0.07)
    }
    // Pillar with a broad carved cushion. The carving itself is only hinted at.
    const pillar: V3 = [SW[0] + 0.5, SW[1] + 1.02, 0]
    lathe(
      m,
      pillar,
      [
        [0.86, -0.6],
        [0.86, 0.12],
        [0.8, 0.22],
        [0.66, 0.3],
        [0.63, 2.28],
        [0.7, 2.34],
        [0.72, 2.44],
        [0.92, 2.68],
        [0.92, 2.72],
      ],
      fine ? 28 : 10,
      ASHLAR,
    )
    const turn = Math.atan2(SE[1] - SW[1], SE[0] - SW[0])
    box(m, [pillar[0], pillar[1], 2.72], 2.02, 2.02, 0.26, turn, ASHLAR, true)
    // Porch: walls, vault and a flight of steps to the reading rooms.
    const c = Math.cos(turn),
      s = Math.sin(turn),
      at = (x: number, y: number): V2 => [SW[0] + x * c - y * s, SW[1] + x * s + y * c],
      IN = 5.55
    const room: V2[] = [at(4.72, 0), at(4.72, IN), at(0, IN)]
    for (let i = 0; i < 2; i++) {
      const [a, b] = [room[i], room[i + 1]]
      m.face(
        [
          [...b, -0.3],
          [...a, -0.3],
          [...a, 5.3],
          [...b, 5.3],
        ] as V3[],
        ASHLAR,
      )
    }
    m.face(
      [at(0, 0), at(0, IN), at(4.72, IN), at(4.72, 0)].map((p): V3 => [p[0], p[1], 5.3]),
      ASHLAR,
    )
    // Masonry a hand behind the sheets, or the sun slips through where they meet: lid, back wall, north pier, and the corner over the pillar.
    for (const [x0, x1, y0, y1, z0, z1] of [
      [0.3, 5.45, 0.02, IN + 0.5, 5.65, 6],
      [5.05, 5.45, 0.02, IN + 0.5, -0.3, 5.7],
      [0.02, 0.94, 5.07, IN + 0.1, -0.3, 5.4],
      [0.02, 1.09, 0.02, 0.94, SPRING + 0.01, 5.4],
      [0.02, 0.94, 0.02, 1.45, SPRING + 0.01, 5.4],
    ]) {
      const p = at((x0 + x1) / 2, (y0 + y1) / 2)
      box(m, [p[0], p[1], z0], x1 - x0, y1 - y0, z1 - z0, turn, ASHLAR, true)
    }
    m.face(
      [at(-0.1, -0.1), at(4.75, -0.1), at(4.75, IN), at(-0.1, IN)].map((p): V3 => [p[0], p[1], 0.12]),
      { mat: 'paving', tint: '#847a6c' },
    )
    for (const [p, q] of [
      [at(-0.1, IN), at(-0.1, -0.1)],
      [at(-0.1, -0.1), at(4.75, -0.1)],
    ])
      m.face(
        [
          [...p, -0.4],
          [...q, -0.4],
          [...q, 0.12],
          [...p, 0.12],
        ] as V3[],
        ASHLAR,
      )
    for (let i = 0; i < 6; i++) {
      const y = 2.75 + i * 0.31,
        p = at(3.35, (y + IN) / 2)
      box(m, [p[0], p[1], 0], 2.7, IN - y, 0.28 + i * 0.16, turn, STONE)
      box(out.hit, [p[0], p[1], 0], 2.7, IN - y, 0.28 + i * 0.16, turn)
    }
    const inner = new Face([...at(0, IN), 0], [s, -c, 0])
    inner.block(m, 2.5, 1.05, 4.2, 3.7, 0, 0.06, OAK)
    if (fine) {
      inner.block(m, 2.32, 1.05, 2.5, 3.9, 0, 0.14, STONE)
      inner.block(m, 4.2, 1.05, 4.38, 3.9, 0, 0.14, STONE)
      inner.block(m, 2.32, 3.7, 4.38, 3.95, 0, 0.16, STONE)
      const rail = (x: number) => {
        const [a, b] = [at(x, 2.7), at(x, 4.5)]
        tube(
          m,
          [
            [a[0], a[1], 1.15],
            [b[0], b[1], 2.05],
          ],
          0.028,
          6,
          ZINC,
          true,
        )
        for (const [p, z] of [
          [a, 1.15],
          [b, 2.05],
        ] as const)
          tube(
            m,
            [
              [p[0], p[1], z - 0.95],
              [p[0], p[1], z],
            ],
            0.022,
            6,
            ZINC,
          )
      }
      rail(2.05)
    }
    // What stops you: the body of the house behind the porch, its two outer piers and the pillar.
    prism(out.hit, [at(4.72, 0), SE, [250.1, 99.6], [244.25, 128.23], [233.16, 125.65], NW, at(0, IN), at(4.72, IN)], -1, TOP)
    box(out.hit, [pillar[0], pillar[1], -0.5], 1.4, 1.4, 5, turn)
    const floor = [at(-0.1, -0.1), at(4.75, -0.1), at(4.75, IN), at(-0.1, IN)].map((p): V3 => [p[0], p[1], 0.12])
    out.hit.face(floor)

    // Stack wing: narrow panes run up between white piers, crossed by stone sills.
    const levels: V2[] = [
        [1.24, 2.42],
        [2.62, 4.55],
        [4.75, 6.75],
        [6.95, 8.95],
        [9.15, 11.15],
        [11.35, 13.1],
      ],
      side = (a: V2, b: V2, cols: V2[]) => {
        const f = wall(
          out,
          a,
          b,
          -1,
          TOP,
          WALL,
          grid(cols, levels).map(q => win(q, { ...slit, bars: [1, 3] })),
          fine,
        )
        if (fine)
          for (const [u0, u1] of cols) {
            f.block(m, u0 - 0.12, 1.08, u1 + 0.12, 1.24, 0, 0.12, STONE)
            for (const [v0] of levels.slice(1)) f.block(m, u0, v0 - 0.2, u1, v0, -0.3, -0.06, STONE)
          }
        const L = len(a, b)
        if (L > 1) f.block(m, 0, -0.6, L, 0.34, 0, 0.05, RUSTIC)
        return f
      }
    const chain: V2[] = [...west, NW]
    for (let i = 0; i + 1 < chain.length; i++) {
      const L = len(chain[i], chain[i + 1])
      const cols: V2[] =
        i === 0 ? axes(6, 1.55, L - 2.9, 0.62) : L > 4 ? axes(2, L * 0.27, L * 0.73, 0.72) : L > 1.8 ? axes(1, L / 2, L / 2, 1.05) : []
      side(chain[i], chain[i + 1], cols)
    }
    // North end and court.
    const court = (a: V2, b: V2, k: number) => {
      const L = len(a, b)
      wall(
        out,
        a,
        b,
        -1,
        TOP,
        WALL,
        grid(axes(k, L / k / 2, L - L / k / 2, 1.45), [
          [1.1, 2.6],
          [4.1, 6.2],
          [7.7, 9.8],
          [11.2, 13.2],
        ]).map(q => win(q, { bars: [1, 3] })),
        fine,
      )
    }
    court([244.25, 128.23], [233.16, 125.65], 3)
    court([250.86, 99.79], [244.25, 128.23], 9)
    wall(out, SE, [249.52, 99.47], -1, TOP, WALL, [], fine)
    wall(out, [249.52, 99.47], [250.86, 99.79], -1, TOP, WALL, [], fine)

    // Two cornices round the tower; the upper one carries on along the wing.
    const tower: V2[] = [NW, SW, SE, [252.3, 87.55]]
    const profile: V2[] = [
      [0, 0],
      [0.07, 0.02],
      [0.1, 0.16],
      [0.24, 0.24],
      [0.26, 0.34],
      [0, 0.44],
    ]
    sweep(m, tower, profile, 13.32, STONE)
    sweep(
      m,
      tower,
      [
        [0, 0],
        [0.09, 0.02],
        [0.09, 0.3],
        [0, 0.32],
      ],
      12.62,
      STONE,
    )
    sweep(
      m,
      plain,
      [
        [0, 0],
        [0.12, 0.04],
        [0.36, 0.1],
        [0.38, 0.2],
        [0, 0.22],
      ],
      TOP - 0.02,
      STONE,
      true,
    )
    if (fine)
      sweep(
        m,
        plain,
        [
          [0.36, 0],
          [0.5, 0],
          [0.5, 0.13],
          [0.36, 0.13],
        ],
        TOP + 0.12,
        ZINC,
        true,
      )
    const eave = ring(plain, 0.44, TOP + 0.2)
    hips(m, eave, [R1, R1, R2, R3, R3], TILE)
    ridge(m, [R1, R2, R3], TILE)
    if (fine)
      for (const [i, r] of [
        [0, R1],
        [1, R1],
        [3, R3],
        [4, R3],
      ] as const)
        ridge(m, [eave[i], r], TILE, 0.085)
    // Low dormers: nine on the street side, eight wider ones to the court.
    const w = new Face([233.16, 125.65, 0], [-0.9743, -0.2254, 0]),
      e = new Face([253.25, 83.47, 0], [0.9743, 0.2254, 0]),
      slope = (d: number) => TOP + 0.2 + (d + 0.44) * 1.08
    for (let i = 0; i < 9; i++) {
      const u = 4.2 + i * 3.7
      shed(
        out,
        w,
        {
          span: [u - 1.05, u + 1.05, slope(1.25) - 0.05, slope(1.25) + 0.42],
          back: 1.25,
          roof: slope,
          rise: 0.62,
          openings: [],
          front: OAK,
          cheek: TILE,
          top: TILE,
          edge: TILE,
          over: 0.16,
        },
        fine,
      )
    }
    for (let i = 0; i < 8; i++) {
      const u = 19 + i * 3.5,
        v = slope(0.9) + 0.05
      shed(
        out,
        e,
        {
          span: [u - 0.95, u + 0.95, v, v + 1.25],
          back: 0.9,
          roof: slope,
          rise: 0.3,
          openings: [win([u - 0.72, u + 0.72, v + 0.18, v + 1.08], { surround: 0, sill: 0, deep: 0.08, bars: [1, 1] })],
          front: ZINC,
          cheek: ZINC,
          top: TILE,
          edge: ZINC,
          over: 0.2,
        },
        fine,
      )
    }
    return out
  },
})
