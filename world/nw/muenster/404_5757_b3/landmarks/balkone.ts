// Balcony bands of two houses, which the kit cannot do. The restaurant in Hüfferstraße has white parapets round its corner and a
// glazed porch. At Robert-Koch-Straße it is concrete balconies and stair towers on the street side. The kit puts balconies only on
// sides away from the street, and without these long bands nobody would know the house. The house itself stays the kit's.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { box } from '../../../../../kit/shapes.ts'
import { sheet, span } from './dach.ts'

const AT: [number, number] = [155, 85],
  BETON: Paint = { mat: 'concrete', tint: '#8d8a82' },
  DARK: Paint = { mat: 'concrete', tint: '#77746d' }

export default landmark({
  title: 'Balconies',
  sources: ['Mapillary, Robert-Koch-Straße, February 2026 (Morina)', 'Mapillary, Hüfferstraße, March 2016 (descilla)'],
  at: AT,
  bearing: 180,
  z: 60.5,
  build() {
    const P = new Part(),
      m = P.m
    // the house's street wall, seen from the street from left (north) to right (south)
    const rows: [V2, V2][] = [
      [
        [156.95, 102.9],
        [156.38, 95.9],
      ],
      [
        [156.05, 92.5],
        [154.86, 78.4],
      ],
      [
        [154.55, 75],
        [154.05, 69],
      ],
    ]
    for (const [a, b] of rows) {
      const f = sheet(a, b),
        L = span(a, b)
      for (const z of [3.1, 5.95, 8.8]) {
        f.block(m, 0, z - 0.2, L, z, 0, 1.4, DARK)
        f.block(m, 0, z - 0.25, L, z + 0.95, 1.4, 1.52, BETON)
        for (const u of [0, L - 0.12]) f.block(m, u, z, u + 0.12, z + 0.95, 0, 1.4, BETON)
      }
      f.block(m, 0, -0.5, L, 1.1, 1.4, 1.52, BETON)
      f.block(P.hit, 0, -0.5, L, 1.1, 0, 1.52)
      // walls between the flats
      for (let i = 1; i < Math.round(L / 7); i++) {
        const u = (L * i) / Math.round(L / 7)
        f.block(m, u - 0.08, 0, u + 0.08, 8.8, 0, 1.4, DARK)
      }
    }
    for (const [x, y] of [
      [155.4, 94.25],
      [153.95, 76.85],
    ])
      box(m, [x, y, -0.5], 1.75, 2.9, 13.4, -0.085, BETON)
    const HELL: Paint = { mat: 'plaster', tint: '#b9b6ac' },
      way: V2[] = [
        [40.9, 155.6],
        [40.6, 150.9],
        [31, 149.8],
        [24.6, 151.9],
      ]
    for (let i = 0; i < 3; i++) {
      const f = sheet(way[i + 1], way[i]),
        L = span(way[i], way[i + 1])
      for (const z of [3.5, 6.55, 9.5]) {
        f.block(m, 0, z, L, z + 1.25, -0.15, 0, HELL)
        f.block(m, 0, z, L, z + 0.18, -1.7, -0.15, HELL)
      }
    }
    // glazed porch of the restaurant, dark wood with a sloping roof
    const WOOD: Paint = { mat: 'wood', tint: '#33271f' },
      h = sheet([30.2, 148.9], [39.4, 149.9]),
      W = 9.25
    for (let i = 0; i <= 6; i++) h.block(m, (W * i) / 6 - 0.07, -0.3, (W * i) / 6 + 0.07, 2.9, -0.14, 0, WOOD)
    h.block(m, 0, -0.3, W, 0.75, -0.1, -0.02, WOOD)
    h.block(m, 0, 2.75, W, 2.95, -0.16, 0.04, WOOD)
    for (let i = 0; i < 6; i++)
      P.panes.add(
        h,
        (W * i) / 6 + 0.07,
        0.75,
        (W * (i + 1)) / 6 - 0.07,
        2.75,
        -0.08,
        { w: 1.4, h: 2, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: '#33271f', fw: 0.05, deep: 0, arch: 0, room: 'shop' },
        (i * 0.31) % 1,
      )
    m.face([h.at(-0.1, 2.93, 0.15), h.at(W + 0.1, 2.93, 0.15), h.at(W + 0.1, 3.7, -1.9), h.at(-0.1, 3.7, -1.9)], {
      mat: 'metal',
      tint: '#8f8a7a',
    })
    for (const u of [0, W]) h.block(m, u - 0.05, -0.3, u + 0.05, 2.9, -1.9, -0.1, WOOD)
    h.block(P.hit, 0, -0.3, W, 2.9, -1.9, 0)
    return new Part().put(P, [-AT[0], -AT[1], 0])
  },
})
