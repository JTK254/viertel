// The rondell on the Aasee: ashlar walls along the lake, a wide flight of steps down to a sunken lawn, three rings of stone steps
// into the water and a low wall around the terrace. Every line is traced from the aerial picture (19.5 px per metre); heights come
// from the 2 m terrain grid (terrace 55.75, lawn 54.6, water 54.09).
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, sweep } from '../../../../../kit/shapes.ts'

type V4 = [number, number, number, number]
const AT: [number, number] = [26, 142],
  Z = 54,
  WALL: Paint = { mat: 'ashlar', tint: '#a08d70' },
  COPE: Paint = { mat: 'dressed', tint: '#a79c88' },
  STEP: Paint = { mat: 'dressed', tint: '#a29a89' },
  RISER: Paint = { mat: 'dressed', tint: '#8b8372' },
  HIT: Paint = { mat: 'plain' },
  L = (p: V2): V2 => [p[0] - AT[0], p[1] - AT[1]],
  // lake walls, water on the left of travel for the first, going south
  NORTH: V2[] = [
    [1.48, 183.7],
    [3.52, 181.54],
    [5.55, 179.39],
    [7, 177.17],
    [8.45, 174.94],
    [9.87, 171.63],
    [11.3, 168.32],
    [12.72, 165.02],
    [14.14, 161.71],
    [15.57, 158.4],
    [16.6, 155.95],
  ],
  SOUTH: V2[] = [
    [23.5, 126.2],
    [23.49, 118.3],
    [23.52, 111],
    [23.33, 106.9],
    [23.1, 103.1],
    [22.7, 100.9],
    [22.2, 98.6],
  ],
  // level of the promenade: the terrain 3.6 m behind the wall, with the few centimetres a pavement lies above it
  SOUTH_Z = [55.71, 55.73, 55.7, 55.64, 55.62, 55.63, 55.63],
  NORTH_Z = [55.58, 55.59, 55.61, 55.62, 55.64, 55.66, 55.68, 55.71, 55.73],
  // flight of steps: head and foot
  HEAD: [V2, V2] = [
    [20.35, 156.9],
    [27.05, 126.5],
  ],
  FOOT: [V2, V2] = [
    [16.75, 155.9],
    [23.35, 126.5],
  ],
  // edge of the stone at the water, from north to south, and where the lawn begins
  OUT: V2[] = [
    [16.2, 157.4],
    [15.8, 157.14],
    [15.4, 156.88],
    [15, 156.62],
    [14.6, 156.36],
    [14.2, 156.1],
    [13.45, 155.1],
    [12.7, 154.1],
    [11.75, 152.2],
    [10.8, 150.3],
    [10.3, 148.25],
    [9.8, 146.2],
    [9.73, 144.15],
    [9.65, 142.1],
    [9.95, 140.05],
    [10.25, 138],
    [11, 135.7],
    [11.75, 133.4],
    [13.13, 131.35],
    [14.5, 129.3],
    [16.55, 127.5],
    [18.6, 125.7],
    [19.54, 125.14],
    [20.48, 124.58],
    [21.42, 124.02],
    [22.36, 123.46],
    [23.3, 122.9],
  ],
  IN: V2[] = [
    [16.7, 155.4],
    [16.58, 155.14],
    [16.46, 154.88],
    [16.34, 154.62],
    [16.22, 154.36],
    [16.1, 154.1],
    [15.5, 153.15],
    [14.9, 152.2],
    [14.05, 150.8],
    [13.2, 149.4],
    [12.75, 147.7],
    [12.3, 146],
    [12.18, 144],
    [12.05, 142],
    [12.4, 139.55],
    [12.75, 137.1],
    [13.58, 135.05],
    [14.4, 133],
    [15.9, 131.25],
    [17.4, 129.5],
    [19, 128.35],
    [20.6, 127.2],
    [21.16, 126.96],
    [21.72, 126.72],
    [22.28, 126.48],
    [22.84, 126.24],
    [23.4, 126],
  ],
  /** Height of the four rings at each of these points, outermost first. Towards both walls the terrain grid rises, and the stone with it. */
  RINGS: V4[] = [
    [55.04, 54.98, 54.93, 54.88],
    [54.85, 54.81, 54.78, 54.79],
    [54.67, 54.66, 54.69, 54.73],
    [54.54, 54.58, 54.62, 54.67],
    [54.46, 54.54, 54.59, 54.67],
    [54.41, 54.5, 54.59, 54.67],
    [54.4, 54.5, 54.59, 54.67],
    [54.4, 54.5, 54.59, 54.67],
    [54.4, 54.5, 54.59, 54.67],
    [54.4, 54.5, 54.59, 54.67],
    [54.4, 54.5, 54.59, 54.67],
    [54.4, 54.5, 54.59, 54.67],
    [54.4, 54.5, 54.59, 54.67],
    [54.4, 54.5, 54.59, 54.67],
    [54.4, 54.5, 54.59, 54.67],
    [54.4, 54.5, 54.59, 54.67],
    [54.4, 54.5, 54.59, 54.67],
    [54.4, 54.5, 54.59, 54.67],
    [54.4, 54.5, 54.59, 54.67],
    [54.4, 54.5, 54.59, 54.67],
    [54.4, 54.5, 54.59, 54.67],
    [54.4, 54.5, 54.59, 54.67],
    [54.4, 54.5, 54.59, 54.67],
    [54.4, 54.5, 54.59, 54.67],
    [54.4, 54.5, 54.59, 54.67],
    [54.57, 54.66, 54.73, 54.78],
    [54.97, 55, 54.99, 54.96],
  ],
  // low wall behind the benches, from the north round to the south
  ARC: V2[] = [
    [25.1, 161.3],
    [27.6, 161],
    [30.2, 160.3],
    [33, 159.2],
    [35.8, 157.6],
    [38.3, 155.4],
    [40.4, 152.7],
    [42, 149.6],
    [43.1, 146.2],
    [43.6, 142.6],
    [43.5, 138.9],
    [42.7, 135.3],
    [41.2, 131.9],
    [39, 128.9],
    [36.4, 126.5],
    [33.5, 124.9],
  ]

/** Beside both walls the terrain grid blurs lawn and terrace into a slope that would bury the steps. There each step rises just enough to stay
 *  above it: metres from the north end of the flight, and the lift of the eight steps, lowest first. */
const LIFT_AT = [0, 0.35, 0.7, 1.05, 1.4, 1.75, 2.1, 2.6, 28.2, 28.7, 29.2, 29.7, 30.2, 30.7, 31.13],
  LIFT = [
    [0.35, 0.41, 0.43, 0.35, 0.26, 0.16, 0.06, 0],
    [0.31, 0.37, 0.39, 0.32, 0.24, 0.15, 0.06, 0],
    [0.26, 0.3, 0.3, 0.26, 0.21, 0.15, 0.06, 0],
    [0.2, 0.22, 0.22, 0.2, 0.17, 0.12, 0.04, 0],
    [0.14, 0.14, 0.15, 0.15, 0.13, 0.1, 0.03, 0],
    [0.07, 0.05, 0.08, 0.1, 0.1, 0.09, 0.02, 0],
    [0, 0, 0.02, 0.05, 0.07, 0.08, 0, 0],
    [0, 0, 0, 0.01, 0.05, 0.08, 0, 0],
    [0.05, 0, 0, 0, 0, 0, 0.02, 0],
    [0.04, 0, 0, 0, 0, 0.02, 0.02, 0],
    [0.03, 0, 0, 0, 0.01, 0.03, 0.01, 0],
    [0.04, 0, 0, 0, 0.03, 0.06, 0, 0],
    [0.08, 0.03, 0.05, 0.06, 0.08, 0.1, 0.01, 0],
    [0.13, 0.1, 0.11, 0.12, 0.13, 0.14, 0.02, 0],
    [0.18, 0.16, 0.16, 0.17, 0.17, 0.14, 0.03, 0],
  ]
function lifted(d: number, i: number) {
  let k = 0
  while (k + 2 < LIFT_AT.length && LIFT_AT[k + 1] < d) k++
  const t = Math.min(1, Math.max(0, (d - LIFT_AT[k]) / (LIFT_AT[k + 1] - LIFT_AT[k])))
  return LIFT[k][i] + (LIFT[k + 1][i] - LIFT[k][i]) * t
}
const mix = (a: V2, b: V2, t: number): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

/** Wall of squared blocks with a coping of slabs; the path is the middle of the wall. */
function stoneWall(p: Part, path: V2[], z0: number, z1: number, w: number, fine: boolean) {
  const h = w / 2,
    line = path.map(L),
    c = 0.13
  sweep(
    p.m,
    line,
    [
      [h, z0],
      [h, z1 - c],
      [-h, z1 - c],
      [-h, z0],
    ],
    0,
    WALL,
  )
  sweep(
    p.m,
    line,
    [
      [h + 0.05, z1 - c],
      [h + 0.05, z1 - 0.02],
      [h + 0.02, z1],
      [-h - 0.02, z1],
      [-h - 0.05, z1 - 0.02],
      [-h - 0.05, z1 - c],
      [h + 0.05, z1 - c],
    ],
    0,
    COPE,
  )
  // closed ends
  for (const [q, o] of [
    [line[0], line[1]],
    [line[line.length - 1], line[line.length - 2]],
  ]) {
    const turn = Math.atan2(o[1] - q[1], o[0] - q[0])
    box(p.m, [q[0], q[1], z0], 0.02, w, z1 - c - z0, turn, WALL)
    box(p.m, [q[0], q[1], z1 - c], 0.03, w + 0.1, c, turn, COPE)
  }
  if (!fine) return
  // joints of the coping, one slab about a metre long
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]],
      len = Math.hypot(b[0] - a[0], b[1] - a[1]),
      turn = Math.atan2(b[1] - a[1], b[0] - a[0]),
      n = Math.max(1, Math.round(len / 1.05))
    for (let k = 0; k < n; k++) {
      const q = mix(a, b, k / n)
      box(p.m, [q[0], q[1], z1 - c - 0.004], 0.012, w + 0.112, c + 0.007, turn, { mat: 'stone', tint: '#5f584b' })
    }
  }
}
function hitWall(m: Mesh, path: V2[], z0: number, z1: number, w: number) {
  const h = w / 2 + 0.05
  sweep(
    m,
    path.map(L),
    [
      [h, z0],
      [h, z1],
      [-h, z1],
      [-h, z0],
    ],
    0,
    HIT,
  )
}

export default landmark({
  title: 'Aasee rondell',
  sources: [
    'aerial picture of Geobasis NRW (dl-de/zero-2-0): outline of walls, steps, lawn and terrace',
    'terrain model of Geobasis NRW (dl-de/zero-2-0): heights of terrace, lawn and water',
    'https://commons.wikimedia.org/wiki/File:Münster,_Aasee,_Treppe_--_2021_--_9794.jpg (Dietmar Rabich, CC BY-SA 4.0): steps into the water',
    'https://commons.wikimedia.org/wiki/File:Aa-Farm.JPG: lake wall and its coping',
    'https://www.mapillary.com/app/?pKey=254511396409628 (asdf, CC BY-SA 4.0): lake wall seen from the path',
  ],
  at: AT,
  bearing: 180,
  z: Z,
  build({ fine }) {
    const p = new Part(),
      m = p.m
    // ---- walls
    const top = 56.42 - Z
    for (const [w, a, b, t] of [
      [[...NORTH, [20.1, 157.1]], -0.6, top, 0.42],
      [[[27, 126.1], ...SOUTH], -0.6, top, 0.42],
      [ARC, 1.4, 56.5 - Z, 0.36],
    ] as [V2[], number, number, number][]) {
      stoneWall(p, w, a, b, t, fine)
      hitWall(p.hit, w, a, b, 0.4)
    }
    // ---- the promenade behind the lake walls lies level. The 2 m terrain grid runs down into the lake there, by half a metre
    for (const [path, z] of [
      [SOUTH.map(q => [q[0], Math.min(q[1], 125.9)] as V2), SOUTH_Z],
      [[...NORTH.slice(2, -1), [16.45, 156.3]] as V2[], NORTH_Z],
    ] as [V2[], number[]][]) {
      const side = path.map((q, i): V2 => {
        const [a, b] = [path[Math.max(0, i - 1)], path[Math.min(path.length - 1, i + 1)]],
          l = Math.hypot(b[0] - a[0], b[1] - a[1])
        return [q[0] - ((b[1] - a[1]) / l) * 3.5, q[1] + ((b[0] - a[0]) / l) * 3.5]
      })
      for (let i = 0; i + 1 < path.length; i++) {
        const [a, b, c, d] = [path[i], side[i], side[i + 1], path[i + 1]].map(L),
          q = [
            [a[0], a[1], z[i] - Z],
            [d[0], d[1], z[i + 1] - Z],
            [c[0], c[1], z[i + 1] - Z],
            [b[0], b[1], z[i] - Z],
          ] as V3[]
        m.face(q, { mat: 'sett', tint: '#8a7b69' })
        p.hit.face(q, HIT)
      }
    }

    // ---- the flight: eight steps between lawn and terrace
    const n = 8,
      z0 = 54.66 - Z,
      z1 = 55.77 - Z,
      rise = (z1 - z0) / n,
      line = (t: number): [V2, V2] => [L(mix(FOOT[0], HEAD[0], t)), L(mix(FOOT[1], HEAD[1], t))]
    if (fine)
      for (let i = 0; i < n; i++) {
        const [a, b] = line(i / n),
          [c, d] = line((i + 1) / n),
          z = z0 + rise * (i + 1)
        // slabs with riser, nosing and tread; short ones at the ends, where the steps rise with the ground
        const run = LIFT_AT[LIFT_AT.length - 1],
          cuts = [
            ...LIFT_AT.filter(d => d < 3),
            ...Array.from({ length: 11 }, (_, k) => 2.6 + ((k + 1) * 25.6) / 12),
            ...LIFT_AT.filter(d => d > 28),
          ],
          nose = (q: V2, r: V2): V2 => mix(q, r, -0.06)
        for (let k = 0; k + 1 < cuts.length; k++) {
          const s0 = cuts[k] / run + 0.0003,
            s1 = cuts[k + 1] / run - 0.0003,
            h0 = z + lifted(cuts[k], i),
            h1 = z + lifted(cuts[k + 1], i),
            [q0, q1, r0, r1] = [mix(a, b, s0), mix(a, b, s1), mix(c, d, s0), mix(c, d, s1)],
            [f0, f1] = [nose(q0, r0), nose(q1, r1)]
          m.face(
            [
              [q1[0], q1[1], z - rise - 0.1],
              [q1[0], q1[1], h1 - 0.03],
              [q0[0], q0[1], h0 - 0.03],
              [q0[0], q0[1], z - rise - 0.1],
            ],
            RISER,
          )
          m.face(
            [
              [f1[0], f1[1], h1],
              [r1[0], r1[1], h1],
              [r0[0], r0[1], h0],
              [f0[0], f0[1], h0],
            ],
            STEP,
          )
          m.face(
            [
              [f0[0], f0[1], h0 - 0.05],
              [f1[0], f1[1], h1 - 0.05],
              [f1[0], f1[1], h1],
              [f0[0], f0[1], h0],
            ].reverse() as unknown as V3[],
            RISER,
          )
        }
      }
    // a plain ramp to walk on; steps this low need no more
    const [a, b] = line(0),
      [c, d] = line(1)
    p.hit.face(
      [
        [b[0], b[1], z0],
        [d[0], d[1], z1],
        [c[0], c[1], z1],
        [a[0], a[1], z0],
      ],
      HIT,
    )
    if (!fine)
      m.face(
        [
          [b[0], b[1], z0 + 0.05],
          [d[0], d[1], z1],
          [c[0], c[1], z1],
          [a[0], a[1], z0 + 0.05],
        ],
        STEP,
      )

    // ---- three rings of steps into the water and the paved edge of the lawn
    const cuts = [0, 0.24, 0.48, 0.72, 1],
      out = OUT.map(L),
      inn = IN.map(L),
      high = (i: number, k: number) => RINGS[i][k] - Z,
      top3 = (i: number): V3 => [inn[i][0], inn[i][1], high(i, 3)],
      foot = (i: number): V3 => [out[i][0], out[i][1], high(i, 0)]
    for (let k = 0; k < 4; k++)
      for (let i = 0; i + 1 < out.length; i++) {
        const [o0, o1] = [mix(out[i], inn[i], cuts[k]), mix(out[i + 1], inn[i + 1], cuts[k])],
          [i0, i1] = [mix(out[i], inn[i], cuts[k + 1]), mix(out[i + 1], inn[i + 1], cuts[k + 1])],
          [z0, z1] = [high(i, k), high(i + 1, k)],
          [l0, l1] = k ? [high(i, k - 1), high(i + 1, k - 1)] : [-0.6, -0.6]
        m.face(
          [
            [o0[0], o0[1], z0],
            [o1[0], o1[1], z1],
            [i1[0], i1[1], z1],
            [i0[0], i0[1], z0],
          ],
          k === 3 ? { mat: 'sett-small', tint: '#8d8473' } : STEP,
        )
        m.face(
          [
            [o0[0], o0[1], Math.min(l0, z0)],
            [o1[0], o1[1], Math.min(l1, z1)],
            [o1[0], o1[1], z1],
            [o0[0], o0[1], z0],
          ],
          RISER,
        )
        if (!fine || k === 3) continue
        // joints every metre or so
        const len = Math.hypot(o1[0] - o0[0], o1[1] - o0[1]),
          s = Math.max(1, Math.round(len / 1.3)),
          w = 0.008,
          t: V2 = [((o1[0] - o0[0]) / len) * w, ((o1[1] - o0[1]) / len) * w]
        for (let j = 0; j < s; j++) {
          const e = mix(o0, o1, j / s),
            g = mix(i0, i1, j / s),
            z = z0 + ((z1 - z0) * j) / s + 0.004
          m.face(
            [
              [e[0] - t[0], e[1] - t[1], z],
              [e[0] + t[0], e[1] + t[1], z],
              [g[0] + t[0], g[1] + t[1], z],
              [g[0] - t[0], g[1] - t[1], z],
            ],
            { mat: 'stone', tint: '#514b40' },
          )
        }
      }
    for (let i = 0; i + 1 < inn.length; i++) {
      // inner edge drops to the lawn
      m.face([[inn[i + 1][0], inn[i + 1][1], 0.4], [inn[i][0], inn[i][1], 0.4], top3(i), top3(i + 1)], RISER)
      // one gentle slope is enough for feet
      p.hit.face([foot(i), foot(i + 1), top3(i + 1), top3(i)], HIT)
    }
    return p
  },
})
