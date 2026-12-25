// The two northern wings of the market, its stair towers and the glass roofs in the court.
// Every wing follows one section: columns in front of recessed shops, two or three ribbons of
// windows between tiled bands, and a closed attic with terraces cut into it. The outlines and
// heights are surveyed, the levels in between were read from the panorama across Johannisstraße.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'
import {
  DATUM,
  FLOOR,
  frame,
  glass,
  gravel,
  inset,
  look,
  market,
  roofing,
  sideOf,
  soffit,
  steel,
  tile,
  tileDark,
  TOP,
  up,
} from './market.ts'

export default landmark({
  title: 'Aegidiimarkt',
  sources: [
    'Geobasis NRW LoD2, DENW49AL0000gdHz and DOP NRW',
    'https://commons.wikimedia.org/wiki/File:Aegiidimark_aus_Sicht_Johannisstraße.jpg',
    'https://commons.wikimedia.org/wiki/File:Bushaltestelle_Aegidiimarkt-LWL-Museum,_3,_Mitte,_Münster.jpg',
    'https://commons.wikimedia.org/wiki/File:Bushaltestelle_Aegidiimarkt-LWL-Museum,_4,_Mitte,_Münster.jpg',
  ],
  at: [0, 0],
  bearing: 180,
  z: DATUM,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      rnd = random('aegidiimarkt')
    const { wing, tower, canopies, slot, terrace, loggia } = market(out, fine, 'aegidiimarkt')
    // East wing, from Rothenburg round to the passage and back along the court.
    wing(
      [
        [186.8, 58],
        [171.8, 66.9],
        [158.1, 75.1],
        [146.8, 72.2],
        [139.6, 76.5],
        [134.3, 67.7],
        [130.7, 61.6],
        [145.6, 52.8],
        [149.8, 59.8],
        [156.8, 55.6],
        [159.4, 60],
        [165.6, 56.6],
        [163.1, 51.9],
        [170.7, 47.4],
        [181.3, 50.1],
      ],
      TOP,
      [
        { cuts: [slot(3.4), terrace(10.4, 3)] },
        { cuts: [slot(1.4), slot(8.7), slot(14.6)] },
        { cuts: [slot(1.6), terrace(8.6, 3)] },
        { cuts: [terrace(3.4, 3.9), slot(7.1)] },
        { ground: 0.3, cuts: [slot(4.6)] },
        { ground: 0.3 },
        { cuts: [terrace(4.4), slot(9.3), terrace(14.4)] },
        { cuts: [slot(4)] },
        { cuts: [slot(3)] },
        { ground: 0.4 },
        { ground: 0.4 },
        { ground: 0.4 },
        { cuts: [slot(4.4)] },
        { cuts: [slot(2.6), terrace(7.2, 3)] },
        { cuts: [terrace(4.8, 3)] },
      ],
      roofing,
      2,
      FLOOR,
      [{ a: [164.3, 57.6], b: [170.4, 67.7], half: 1.1 }],
    )
    // West wing. Its shops are only half as high, so a third ribbon fits under the lowest band.
    wing(
      [
        [133.3, 80.2],
        [125.6, 84.7],
        [114.4, 81.9],
        [107.2, 86.2],
        [90.1, 57.4],
        [93.1, 45.8],
        [101.6, 40.7],
        [107.8, 37.1],
        [112.3, 44.7],
        [109.4, 56],
        [113.7, 63.2],
        [109, 66.1],
        [112.6, 72.2],
        [124.5, 65.2],
      ],
      TOP,
      [
        { mid: true, cuts: [slot(1.3), terrace(5.6, 3)] },
        { mid: true, cuts: [slot(1.6), slot(6.2), terrace(9.4, 2.6)] },
        { mid: true, cuts: [slot(1.6), terrace(5.4, 3)] },
        { mid: true, cuts: [slot(2), terrace(8.2), slot(14), slot(21), terrace(27.5)] },
        { mid: true, cuts: [slot(3), slot(9)] },
        { ground: 0.4, cuts: [slot(4.5)] },
        { ground: 0.4 },
        { closed: true, cuts: [terrace(4.6), loggia(4.6, 66.9, 3.4, 1.95)] },
        { closed: true, cuts: [slot(2.2), slot(2.2, 66.9, 1.95), terrace(7.4, 3.8), loggia(7.4, 66.9, 3.8, 1.95)] },
        { closed: true, cuts: [terrace(4.4), loggia(4.4, 66.9, 3.4, 1.95)] },
        { ground: 0.4 },
        { ground: 0.4 },
        { cuts: [slot(3), terrace(8.4)] },
        { ground: 0.3, cuts: [slot(6)] },
      ],
      roofing,
      2,
      FLOOR,
      [{ a: [99.7, 73.6], b: [109.8, 67.5], half: 1.15 }],
    )
    // The storey over the passage leaves the way between street and court open.
    const link: V2[] = [
      [134.3, 67.7],
      [136.7, 71.7],
      [134.2, 73.2],
      [131.8, 69.2],
      [128, 71],
      [124.5, 65.2],
      [130.7, 61.6],
    ]
    prism(m, link, up(62.3), up(72.9), tile, gravel)
    m.face(link.map(q => [q[0], q[1], up(62.3)] as V3).reverse(), soffit)
    prism(out.hit, link, up(62.3), up(72.9))
    for (const [a, b] of [
      [link[1], link[2]],
      [link[5], link[6]],
    ]) {
      const { f, l } = sideOf([a, b, [0, 0]], 0)
      for (const z of [63.4, 66.75, 70.1]) {
        f.block(m, 0.35, up(z) - 0.05, l - 0.35, up(z) + 2.35, -0.05, 0.03, frame)
        out.panes.add(f, 0.42, up(z), l - 0.42, up(z) + 2.28, 0.04, look(l - 0.84, 2.28, 'office', l > 4 ? 6 : 2), rnd())
      }
    }
    // The taller part over the bend of the street, and the lower corner in front of it.
    const high: V2[] = [
        [175.3, 64.82],
        [160.9, 73.42],
        [155.4, 63.4],
        [170, 54.8],
      ],
      TALL = 76.35
    high.forEach((_, i) => {
      const { f, l } = sideOf(high, i),
        list = !fine ? [] : i === 0 ? [4.6, 12.2] : [4]
      const q = (u: number, z: number, d = 0) => f.at(u, up(z), d + 0.004)
      m.face(
        [q(0, TOP - 0.3), q(l, TOP - 0.3), q(l, TALL), q(0, TALL)],
        tile,
        list.map(u => [q(u - 0.77, 73.5), q(u + 0.77, 73.5), q(u + 0.77, 75.75), q(u - 0.77, 75.75)]),
      )
      for (const u of list) {
        const [a, b] = [u - 0.77, u + 0.77]
        m.paint(tile)
        m.face([q(a, 73.5, -1), q(a, 73.5), q(a, 75.75), q(a, 75.75, -1)].reverse())
        m.face([q(b, 73.5), q(b, 73.5, -1), q(b, 75.75, -1), q(b, 75.75)].reverse())
        m.face([q(a, 73.5), q(b, 73.5), q(b, 73.5, -1), q(a, 73.5, -1)])
        m.face([q(a, 75.75, -1), q(b, 75.75, -1), q(b, 75.75), q(a, 75.75)])
        m.face([q(a, 73.5, -1), q(b, 73.5, -1), q(b, 75.75, -1), q(a, 75.75, -1)], tileDark)
        out.panes.add(f, b - 0.72, up(73.55), b - 0.04, up(75.7), -0.96, look(0.68, 2.15, 'office', 1, 0.48), rnd())
        lathe(
          m,
          q(a + 0.42, 73.5, -0.44),
          [
            [0.36, 0],
            [0.36, 2.25],
          ],
          14,
          tile,
        )
      }
    })
    sweep(
      m,
      high,
      [
        [0, 0],
        [0.05, 0],
        [0.05, 0.1],
        [-0.44, 0.1],
        [-0.44, -0.3],
      ],
      up(TALL),
      tile,
      true,
    )
    m.face(
      inset(high, () => 0.42).map(q => [q[0], q[1], up(TALL) - 0.28] as V3),
      gravel,
    )
    const corner: V3[] = [
      [160.6, 73.6, 0],
      [158.1, 75.1, 0],
      [154.4, 74.15, 0],
    ]
    sweep(
      m,
      corner,
      [
        [-0.4, 0],
        [0.006, 0],
        [0.006, 1.35],
        [-0.4, 1.35],
        [-0.4, 0],
      ],
      up(TOP),
      tile,
    )
    if (fine)
      for (let i = 0; i < 2; i++) {
        const [a, b] = [corner[i], corner[i + 1]],
          z = up(TOP) + 1.35
        out.clear.face(
          [
            [a[0], a[1] - 0.2, z],
            [b[0], b[1] - 0.2, z],
            [b[0], b[1] - 0.2, z + 0.85],
            [a[0], a[1] - 0.2, z + 0.85],
          ],
          glass,
        )
        tube(
          m,
          [
            [a[0], a[1] - 0.2, z + 0.87],
            [b[0], b[1] - 0.2, z + 0.87],
          ],
          0.03,
          6,
          steel,
        )
      }

    // Closed stair towers with cut-off corners.
    const towers: [V2[], number][] = [
      [
        [
          [134.2, 73.2],
          [136.2, 76.5],
          [135.9, 77.3],
          [134, 78.4],
          [133.2, 78.2],
          [128.1, 71.4],
          [131.8, 69.2],
        ],
        76.05,
      ],
      [
        [
          [114.6, 66.8],
          [115.7, 68.7],
          [115.5, 69.5],
          [108.6, 74.7],
          [106.4, 70.9],
          [113.8, 66.6],
        ],
        76.07,
      ],
      [
        [
          [161.3, 54.8],
          [165.7, 62.1],
          [162.8, 63.9],
          [158.4, 56.5],
          [158.7, 55.7],
          [160.6, 54.6],
        ],
        79.41,
      ],
    ]
    for (const [ring, top] of towers) tower(ring, top)

    // Lift heads and vents break the flat roofs.
    for (const [x, y, w, h] of [
      [128, 72.3, 1.5, 1.3],
      [142.2, 63.8, 1.5, 1.4],
      [168.8, 60, 1.5, 4.4],
      [104.8, 67.9, 1.5, 1.4],
      [160.4, 62.8, 1.3, 4.3],
    ] as const)
      box(m, [x, y, up(72.7)], w, w * 0.8, h, 0.53, { mat: 'paving', tint: '#ab927f', uv: 2.4 })

    // Folded glass roofs: each bay rises to a point and drains to its corners.
    const bays: V2[][] = [
      [
        [112.3, 45.2],
        [119.3, 40.6],
        [123.8, 47.3],
        [117.2, 51.2],
      ],
      [
        [112.3, 45.2],
        [117.2, 51.2],
        [109.8, 56],
      ],
      [
        [109.8, 56],
        [117.2, 51.2],
        [114, 62.8],
      ],
      [
        [131.3, 60.8],
        [133.9, 50.4],
        [138.2, 56.2],
      ],
      [
        [133.9, 50.4],
        [141.1, 46.1],
        [145, 52.8],
        [138.2, 56.2],
      ],
      [
        [146, 53],
        [157, 55.2],
        [150.2, 59.2],
      ],
    ]
    canopies(bays, (a, b) => bays.filter(r => r.includes(a) && r.includes(b)).length < 2)
    // Two tiled drums by the bus stop carry the posters.
    for (const [x, y, h] of [
      [150.9, 77.9, 3.75],
      [149.3, 77, 4.25],
    ] as const) {
      lathe(
        m,
        [x, y, up(56.6)],
        [
          [1.35, 0],
          [1.35, 0.72],
          [0.95, 0.72],
          [0.95, h],
          [1.03, h],
          [1.03, h + 0.14],
          [0, h + 0.14],
        ],
        fine ? 28 : 8,
        tile,
      )
      if (fine)
        lathe(
          m,
          [x, y, up(58.1)],
          [
            [0.965, 0],
            [0.965, 1.5],
          ],
          28,
          { mat: 'paint', tint: '#cfcbc0' },
        )
      box(out.hit, [x, y, up(56.6)], 1.8, 1.8, h)
    }
    return out
  },
})
