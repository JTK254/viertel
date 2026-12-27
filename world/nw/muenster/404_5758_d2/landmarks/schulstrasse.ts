// What the survey does not know about the town houses of around 1900: it draws their fronts straight up to a flat roof.
// In reality there is a steep mansard with dormers behind the cornice, and some have an oriel or a gable. Walls, windows
// and doors are in the recipe, this file only hangs roofs, oriels and gables on them. Numbers are those of the street.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { V2 } from '../../../../../kit/mesh.ts'
import { archWall, dormer, front, gable, mansard, oriel, paint, pane, WHITE, ZERO, ZINC } from './teile.ts'

const SLATE = paint('roof-slate', '#3c3f45'),
  RED = paint('roof-tile', '#642f28'),
  ORANGE = paint('roof-tile', '#a34f2f'),
  GREY = paint('plaster', '#c6c3bd'),
  CREAM = paint('plaster', '#d8ceb4'),
  SAND = paint('stone', '#d3c8ae')
/** Half of a curved gable from the foot to the top, mirrored for the other half. */
const curl = (mid: number, half: number, v: number, h: number): V2[] => {
  const l: V2[] = [
    [-1, 0.1],
    [-0.98, 0.42],
    [-0.72, 0.5],
    [-0.62, 0.72],
    [-0.42, 0.9],
    [-0.18, 0.98],
    [0, 1],
  ]
  return [
    ...l,
    ...l
      .slice(0, -1)
      .reverse()
      .map(q => [-q[0], q[1]] as V2),
  ].map(q => [mid + q[0] * half, v + q[1] * h])
}

export default landmark({
  title: 'Schulstraße: roofs, oriels and gables of the town houses',
  at: [0, 0],
  bearing: 180,
  z: ZERO,
  sources: [
    'Wikimedia Commons, RoxFuchs, CC BY-SA 4.0: "Schulstraße 01, 03, 05, 06 Wohnhaus", "Lazarettstraße 07 Wohnhaus"',
    'Wikimedia Commons, GeorgDerReisende, CC BY-SA 4.0: "Schulstraße 21, 1" and "2"',
    'Mapillary, "Morina", 11 September 2025, and "descilla", 31 May 2016: Wilhelmstraße 5',
    'Geobasis NRW: places and heights from the survey',
  ],
  build({ fine }) {
    const out = new Part(),
      m = out.m
    // Schulstraße 1: red tiles, two tall zinc dormers with pointed hoods
    {
      const { f, L } = front([151.4, 134], [145.4, 141.3], 61.38),
        d = mansard(m, f, L, 12.5, 16.3, RED)
      for (const u of [2.9, 7]) dormer(out, f, u, 13.2, 0.95, 1.7, d(13.2) + 0.18, fine, ZINC, ZINC)
    }
    // 3 and 5: slate, wooden dormers
    for (const [a, b, z, top] of [
      [[145.4, 141.3], [139.4, 148.8], 61.48, 16.2],
      [[139.4, 148.8], [133.4, 156.3], 61.55, 15.7],
    ] as [V2, V2, number, number][]) {
      const { f, L } = front(a, b, z),
        d = mansard(m, f, L, 12.5, top, SLATE)
      for (const u of [3, 7]) dormer(out, f, u, 13.2, 0.95, 1.35, d(13.2) + 0.15, fine, WHITE, SLATE)
    }
    // the round-arched windows of 5 stand in white plaster, not in the brick above it
    if (fine) {
      const { f } = front([139.4, 148.8], [133.4, 156.3], 61.55)
      for (const [u, v, w, h] of [
        [2.4, 1.5, 1.9, 2.8],
        [6.1, 1.5, 1.9, 2.8],
      ])
        archWall(m, f, u, v, w, h, 0.95, paint('plaster', '#d9d8d4'))
    }
    // 4 and 6, twins of 1912: oriel with a balcony on top, tall gable over it
    for (const [a, b, z, s] of [
      [[147.9, 167.1], [155.9, 156.8], 61.47, 0],
      [[155.9, 156.8], [163.9, 147.2], 61.4, -0.3],
    ] as [V2, V2, number, number][]) {
      const { f } = front(a, b, z),
        mid = 6.35 + s
      oriel(out, f, mid - 2.3, mid + 2.3, 5.4, 12.6, 0.85, [6.5, 10.3], 2, GREY, WHITE, fine, [2, 2])
      if (fine) {
        // the balcony on the oriel
        f.block(m, mid - 1.75, 13.5, mid + 1.75, 13.6, 0.72, 0.84, WHITE)
        for (let u = mid - 1.7; u < mid + 1.75; u += 0.17) f.block(m, u, 12.6, u + 0.07, 13.5, 0.75, 0.81, WHITE)
      }
      const v = 14.6
      gable(
        m,
        f,
        [
          [mid - 3.1, v],
          [mid - 3, 15.3],
          [mid - 2.1, 17.1],
          [mid, 19.2],
          [mid + 2.1, 17.1],
          [mid + 3, 15.3],
          [mid + 3.1, v],
        ],
        12.6,
        0.12,
        4.5,
        GREY,
        WHITE,
        ORANGE,
      )
      for (const k of [-0.65, 0.65]) pane(out, f, mid + k, 13.1, 0.95, 2.1, 0.12, fine, [2, 2])
      pane(out, f, mid, 17, 0.75, 0.9, 0.12, fine, [1, 2])
    }
    // 21: cream oriel and a small brick gable
    {
      const { f } = front([64.6, 235.6], [53, 244], 61.84)
      oriel(out, f, 5.6, 9, 5, 13.6, 0.8, [6.3, 10.2], 2.1, CREAM, WHITE, fine, [1, 1])
      gable(
        m,
        f,
        [
          [5.3, 17.2],
          [5.3, 17.3],
          [7.3, 19.6],
          [9.3, 17.3],
          [9.3, 17.2],
        ],
        13.6,
        0.12,
        3.5,
        paint('brick-fine', '#7c4136'),
        CREAM,
        paint('roof-tile', '#7a4636'),
      )
      for (const k of [-0.65, 0.65]) pane(out, f, 7.3 + k, 14.4, 0.8, 1.9, 0.12, fine)
    }
    // Lazarettstraße 7: slate, one curved gable over two axes in the west, one over the single axis in the east
    {
      const parts: [V2, V2][] = [
        [
          [141.1, 101.6],
          [144.4, 105.3],
        ],
        [
          [144.2, 105.5],
          [146.9, 108.4],
        ],
        [
          [147, 108.3],
          [149.3, 110.8],
        ],
      ]
      parts.forEach(([a, b], i) => {
        const { f, L } = front(a, b, 61.32),
          d = mansard(m, f, L, 12.4, 15.2, SLATE, SAND)
        if (fine) for (const u of [[1.45, 3.35], [1, 2.95], [1.7]][i]) archWall(m, f, u, 2.1, 1.15, 2.1, 0.55, SAND)
        if (i === 1) return dormer(out, f, L / 2, 13, 1.3, 1.4, d(13) + 0.2, fine, SAND, SAND)
        const h = i ? 3.9 : 4.4
        gable(m, f, curl(L / 2, L / 2 - 0.1, 12.4, h), 12.4, 0.45, 0.7, CREAM, SAND, SAND)
        for (const k of i ? [0] : [-0.62, 0.62]) pane(out, f, L / 2 + k, 13, i ? 0.95 : 0.85, 1.35, 0.45, fine, [2, 1], SAND)
      })
    }
    // Wilhelmstraße 5: slate mansard with a row of light dormers
    {
      const { f, L } = front([80.5, 40.1], [69.5, 40], 60.42),
        d = mansard(m, f, L, 13.7, 16.5, SLATE)
      for (const u of [2.4, 5.5, 8.6]) dormer(out, f, u, 14.3, 1.2, 1.25, d(14.3) + 0.2, fine, WHITE, SLATE)
    }
    return out
  },
})
