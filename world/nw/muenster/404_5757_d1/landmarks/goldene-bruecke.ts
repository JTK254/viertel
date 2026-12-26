// Goldene Brücke: Adenauerallee crosses the Aa where it leaves the lake. One wide arch over the water, a small one on either side for the paths.
// In front of it the white footbridge and the landing stage of the lake boat. The survey only knows flat decks here.
// Coordinates are those of the block, heights are above the sea.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, prism, sweep } from '../../../../../kit/shapes.ts'
import { bar, deck, far, line, plank, rail, STEEL, stele } from './bauteile.ts'

const YELLOW: Paint = { mat: 'ashlar', tint: '#a98d62' },
  RING: Paint[] = ['#a98b5d', '#b39666', '#9f8358', '#ad8f63'].map(tint => ({ mat: 'stone', tint })),
  VAULT: Paint = { mat: 'concrete', tint: '#77706a' },
  CONCRETE: Paint = { mat: 'concrete', tint: '#88857d' },
  GREEN: Paint = { mat: 'paint', tint: '#5d6f66' },
  WHITE: Paint = { mat: 'paint', tint: '#c9cac6' },
  RUST: Paint = { mat: 'metal', tint: '#6e4a35' },
  A: V2 = [122.9, 233.2],
  B: V2 = [161.6, 224.26],
  WIDE = 16.6,
  FOOT = 52.9

/** Openings from west to east: left, right, where the curve begins, and its top. The west passage is a little higher than built, because the
 *  terrain model rises under the bridge. */
const ARCHES = [
  { u0: 6.5, u1: 8.9, spring: 56.35, top: 57.6 },
  { u0: 12, u1: 24.3, spring: 54.15, top: 57.12 },
  { u0: 26.3, u1: 29.2, spring: 55.4, top: 56.95 },
]
/** Height of the carriageway, x and z. It meets the ground at both ends. */
const ROAD: V2[] = [
  [118, 58.08],
  [122, 58.11],
  [126, 58.17],
  [133, 58.22],
  [142, 58.25],
  [150, 58.22],
  [156, 58.19],
  [160, 58.17],
  [166, 58.17],
]
const road = (x: number) => {
  let i = 1
  while (i < ROAD.length - 1 && ROAD[i][0] < x) i++
  const [a, b] = [ROAD[i - 1], ROAD[i]]
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])
}

export default landmark({
  title: 'Goldene Brücke',
  sources: [
    'Geobasis NRW: DOM, DGM, DOP and the survey bridges, dl-de/zero-2-0',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Goldene_Br%C3%BCcke,_M%C3%BCnstersche_Aa_--_2023_--_6521.jpg (Dietmar Rabich, CC BY-SA 4.0): stone, arches, railing',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Aaseeufer_--_2017_--_6193-9.jpg (Dietmar Rabich, CC BY-SA 4.0): camera solved, arches and footbridge measured',
  ],
  at: [0, 0],
  bearing: 180,
  z: 0,
  build({ fine }) {
    const out = new Part(),
      { m, hit } = out,
      S = line(A, B),
      L = far(A, B),
      p = (u: number, v: number, z: number): V3 => {
        const q = S.at(u, 0, -v)
        return [q[0], q[1], z]
      },
      north = (u: number): V2 => {
        const q = S.at(u, 0, -WIDE)
        return [q[0], q[1]]
      },
      N = line(north(L), north(0)),
      steps = fine ? 20 : 8,
      // the outline of every opening, from the foot on the left over the top to the foot on the right
      holes = ARCHES.map(({ u0, u1, spring, top }) => {
        const c = (u0 + u1) / 2,
          r = (u1 - u0) / 2
        return [
          [u0, FOOT] as V2,
          ...Array.from({ length: steps + 1 }, (_, i): V2 => {
            const a = Math.PI - (Math.PI * i) / steps
            return [c + Math.cos(a) * r, spring + Math.sin(a) * (top - spring)]
          }),
          [u1, FOOT] as V2,
        ]
      })
    // ---- both faces, in one piece each
    for (const [f, turned] of [
      [S, false],
      [N, true],
    ] as const) {
      const foot = turned ? [...holes].reverse().map(h => [...h].reverse().map(([u, z]): V2 => [L - u, z])) : holes,
        ring = [[0, FOOT] as V2, ...foot.flat(), [L, FOOT] as V2, [L, 58.2] as V2, [0, 58.2] as V2].map(([u, z]) => f.at(u, z))
      m.face(ring, YELLOW)
      hit.face(ring)
      if (fine)
        for (const h of foot) {
          // the ring of upright stones around each arch
          const arc = h.slice(1, -1),
            c = (arc[0][0] + arc[arc.length - 1][0]) / 2,
            size = arc[arc.length - 1][0] - arc[0][0] > 5 ? 0.68 : 0.42,
            cut = size > 0.5 ? 3 : 1,
            all: V2[] = arc.flatMap((q, i) =>
              i + 1 < arc.length
                ? Array.from({ length: cut }, (_, k): V2 => [
                    q[0] + ((arc[i + 1][0] - q[0]) * k) / cut,
                    q[1] + ((arc[i + 1][1] - q[1]) * k) / cut,
                  ])
                : [q],
            ),
            outer = all.map(([u, z]): V2 => {
              const dx = (u - c) / (arc[arc.length - 1][0] - c) ** 2,
                dz = (z - arc[0][1]) / (Math.max(...arc.map(q => q[1])) - arc[0][1]) ** 2,
                l = Math.hypot(dx, dz) || 1
              return [u + (dx / l) * size, z + (dz / l) * size]
            })
          for (let i = 0; i + 1 < all.length; i++)
            m.face(
              [f.at(...all[i], 0.03), f.at(...all[i + 1], 0.03), f.at(...outer[i + 1], 0.03), f.at(...outer[i], 0.03)],
              RING[(i * 7 + (i >> 2)) % 4],
            )
        }
      // concrete band under the railing
      const [a, b] = turned ? [north(L), north(0)] : [A, B]
      sweep(
        m,
        [a, b],
        [
          [0, 58.0],
          [0.2, 58.05],
          [0.2, 58.42],
          [-0.3, 58.42],
          [-0.3, 58.1],
        ],
        0,
        CONCRETE,
      )
      rail(
        out,
        [
          [...(turned ? N : S).at(0, 0, -0.05).slice(0, 2), 58.42] as unknown as V3,
          [...f.at(L, 0, -0.05).slice(0, 2), 58.42] as unknown as V3,
        ],
        fine,
        {
          h: 1.08,
          bars: 1,
          upright: 0.13,
          post: 2.4,
          paint: GREEN,
        },
      )
    }
    // ---- the vaults through the bridge
    for (const h of holes)
      for (let i = 0; i + 1 < h.length; i++) {
        const [a, b] = [h[i], h[i + 1]],
          q = [p(a[0], 0, a[1]), p(a[0], WIDE, a[1]), p(b[0], WIDE, b[1]), p(b[0], 0, b[1])]
        m.face(q, VAULT)
        hit.face(q)
      }
    // ---- the street on top: pavement, red cycle track and carriageway, as on the aerial picture
    const lanes: [number, number, number, Paint][] = [
        [0.3, 1.9, 0.1, { mat: 'paving', tint: '#857f78' }],
        [1.9, 3.9, 0.1, { mat: 'paving-red', tint: '#7a4b42' }],
        [3.9, 12.6, 0, { mat: 'asphalt', tint: '#55565a' }],
        [12.6, 14.2, 0.1, { mat: 'paving-red', tint: '#7a4b42' }],
        [14.2, 16.3, 0.1, { mat: 'paving', tint: '#857f78' }],
      ],
      cuts = fine ? 11 : 4,
      // the street runs on into the ground on both sides, which drops towards the river sooner than the real embankment
      WEST = -4.5,
      EAST = 3.5
    for (let i = 0; i < cuts; i++) {
      const u0 = WEST + ((L + EAST - WEST) * i) / cuts,
        u1 = WEST + ((L + EAST - WEST) * (i + 1)) / cuts,
        z = (u: number) => road(A[0] + (u * (B[0] - A[0])) / L)
      for (const [v0, v1, up, paint] of lanes) {
        const q = [p(u0, v0, z(u0) + up), p(u1, v0, z(u1) + up), p(u1, v1, z(u1) + up), p(u0, v1, z(u0) + up)]
        m.face(q, paint)
        hit.face(q)
      }
      m.paint(CONCRETE)
      m.face([p(u1, 3.9, z(u1)), p(u0, 3.9, z(u0)), p(u0, 3.9, z(u0) + 0.1), p(u1, 3.9, z(u1) + 0.1)])
      m.face([p(u0, 12.6, z(u0)), p(u1, 12.6, z(u1)), p(u1, 12.6, z(u1) + 0.1), p(u0, 12.6, z(u0) + 0.1)])
    }

    // ---- the white footbridge
    const W: V2 = [130.1, 221.95],
      E: V2 = [146.6, 218.15],
      floor = 54.85,
      K = line(W, E),
      span = far(W, E),
      at = (u: number, v: number, z: number): V3 => {
        const q = K.at(u, 0, -v)
        return [q[0], q[1], z]
      },
      half = 1.12
    deck(out, plank(W, E, 2.24), floor - 0.22, floor, { mat: 'wood', tint: '#6b4a3d', turn: true }, WHITE)
    m.face([at(0, half, floor - 0.22), at(span, half, floor - 0.22), at(span, -half, floor - 0.22), at(0, -half, floor - 0.22)], CONCRETE)
    for (const [u, end, z] of [
      [0, -2.1, 54.64],
      [span, span + 2.1, 54.56],
    ]) {
      const [l, r] =
        u < end
          ? [
              [u, floor],
              [end, z],
            ]
          : [
              [end, z],
              [u, floor],
            ]
      const q = [at(l[0], -half - 0.1, l[1]), at(r[0], -half - 0.1, r[1]), at(r[0], half + 0.1, r[1]), at(l[0], half + 0.1, l[1])]
      m.face(q, { mat: 'concrete', tint: '#a3a19a' })
      hit.face(q)
      m.face([at(l[0], -half - 0.1, 53.9), at(r[0], -half - 0.1, 53.9), at(r[0], -half - 0.1, r[1]), at(l[0], -half - 0.1, l[1])], CONCRETE)
      m.face([at(r[0], half + 0.1, 53.9), at(l[0], half + 0.1, 53.9), at(l[0], half + 0.1, l[1]), at(r[0], half + 0.1, r[1])], CONCRETE)
    }
    const bays = 12
    for (const v of [-half + 0.05, half - 0.05]) {
      for (const z of [0.02, 1.08]) bar(m, at(0, v, floor + z), at(span, v, floor + z), 0.1, 0.09, WHITE)
      for (let i = 0; i <= bays; i++) {
        const u = (span * i) / bays
        box(m, at(u, v, floor), 0.07, 0.08, 1.1, -0.226, WHITE)
        if (i < bays && fine) {
          const w = (span * (i + 1)) / bays,
            up = i % 2 ? [0.05, 1.05] : [1.05, 0.05]
          bar(m, at(u, v, floor + up[0]), at(w, v, floor + up[1]), 0.05, 0.06, WHITE)
        }
      }
      hit.face([at(0, v, floor), at(span, v, floor), at(span, v, floor + 1.15), at(0, v, floor + 1.15)])
      hit.face([at(span, v, floor), at(0, v, floor), at(0, v, floor + 1.15), at(span, v, floor + 1.15)])
    }
    // two piers, pointed like boats
    for (const [x, y] of [
      [134.45, 220.95],
      [141.7, 219.4],
    ]) {
      const c = Math.cos(-0.226),
        s = Math.sin(-0.226),
        q = (a: number, b: number): V2 => [x + a * c - b * s, y + a * s + b * c]
      prism(m, [q(-0.45, -2.6), q(0, -3.4), q(0.45, -2.6), q(0.45, 2.6), q(0, 3.4), q(-0.45, 2.6)], 52.9, 54.6, CONCRETE)
    }
    // ---- the landing stage: a concrete deck between sheets of rusty steel
    deck(
      out,
      [
        [154.7, 209],
        [160, 206.6],
        [162.2, 212.1],
        [161.7, 213.6],
        [156.6, 213.8],
      ],
      53.2,
      54.86,
      { mat: 'concrete', tint: '#8f897e' },
      RUST,
    )
    rail(
      out,
      [
        [156.45, 213.4, 54.86],
        [154.95, 209.15, 54.86],
      ],
      fine,
      { h: 1.05 },
    )
    rail(
      out,
      [
        [159.9, 206.95, 54.86],
        [161.95, 212.1, 54.86],
      ],
      fine,
      { h: 1.05 },
    )
    rail(
      out,
      [
        [147.9, 217.1, 54.6],
        [149, 215.6, 54.62],
        [151, 214.7, 54.68],
        [156.3, 213.5, 54.82],
      ],
      fine,
      { h: 1.05 },
    )
    if (fine) {
      box(m, [161.5, 211.3, 54.86], 0.34, 0.3, 1.45, -0.4, { mat: 'metal', tint: '#6a6e70' })
      box(hit, [161.5, 211.3, 54.86], 0.34, 0.3, 1.45, -0.4)
      for (const [x, y] of [
        [154.85, 208.75],
        [160.1, 206.35],
      ])
        box(m, [x, y, 53.2], 0.16, 0.16, 2.4, 0, STEEL)
    }
    rail(
      out,
      [
        [124.3, 218.7, 54.75],
        [126.3, 222.2, 54.72],
      ],
      fine,
      { h: 1.05, bars: 1, paint: GREEN },
    )
    const lamp = stele(fine)
    for (const [x, y, z] of [
      [132.75, 219.75, floor],
      [133.4, 222.55, floor],
      [142.85, 217.45, floor],
      [143.5, 220.2, floor],
      [155.9, 214.3, 54.75],
    ])
      out.put(lamp, [x, y, z])
    return out
  },
})
