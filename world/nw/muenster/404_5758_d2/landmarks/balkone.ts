// Steinfurter Straße 10 to 16: the concrete balconies that make the two long houses on the east side. The kit hangs
// balconies only on the sides away from the street. Walls, windows and shops are in the recipe.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { V2 } from '../../../../../kit/mesh.ts'
import type { Face } from '../../../../../kit/shapes.ts'
import { front, paint, ZERO } from './teile.ts'

const CONCRETE = paint('concrete', '#a39f95'),
  PIER = paint('concrete', '#98948a'),
  PALE = paint('plaster', '#cfccc4'),
  BLUE = paint('paint', '#3f5f80'),
  GREY = paint('metal', '#8f999e'),
  RAIL = paint('metal', '#34383a')

export default landmark({
  title: 'Balconies of the long houses in Steinfurter Straße and of Lazarettstraße 9',
  at: [0, 0],
  bearing: 180,
  z: ZERO,
  sources: [
    'Mapillary, "descilla", 31 May 2016 and 3 December 2021, driving north-west; "Morina", 25 February 2026: Lazarettstraße 9',
    'Geobasis NRW: survey and aerial picture',
  ],
  build({ fine }) {
    const out = new Part(),
      m = out.m
    /** One balcony: floor and parapet, open at the top. */
    const balcony = (f: Face, u0: number, u1: number, v: number, deep: number, h: number, p = CONCRETE) => {
      f.block(m, u0, v - 0.18, u1, v, 0, deep, p)
      f.block(m, u0, v - 0.18, u1, v + h, deep - 0.12, deep, p)
      if (!fine) return
      f.block(m, u0, v, u0 + 0.1, v + h, 0, deep - 0.12, p)
      f.block(m, u1 - 0.1, v, u1, v + h, 0, deep - 0.12, p)
    }
    // the long orange house over its shops: 50 m, three storeys of balconies in pairs beside a pier
    {
      const { f, L } = front([34.4, 177.6], [66.1, 138.8], 62.12)
      f.block(m, 0, 3.32, L, 3.68, 0, 1.45, PIER)
      f.block(m, 0, 12.1, L, 12.75, 0, 0.14, GREY)
      for (let i = 0; i < 5; i++) {
        const u = 0.2 + i * 10
        f.block(m, u + 4.05, 3.68, u + 4.5, 12.1, 0, 1.4, PIER)
        for (const v of [3.7, 6.72, 9.74]) {
          balcony(f, u, u + 4.05, v, 1.35, 1)
          balcony(f, u + 4.5, u + 7.2, v, 1.35, 1)
        }
      }
    }
    // Lazarettstraße 9: one stack of small balconies with dark railings
    {
      const { f } = front([152.1, 113.7], [160.2, 122.7], 61.23)
      for (const v of [3.3, 6, 8.7, 11.4]) {
        f.block(m, 4.3, v - 0.16, 7.5, v, 0, 1.25, CONCRETE)
        f.block(m, 4.3, v + 0.93, 7.5, v + 0.98, 1.19, 1.25, RAIL)
        if (!fine) continue
        for (const u of [4.3, 7.44]) f.block(m, u, v + 0.93, u + 0.06, v + 0.98, 0, 1.19, RAIL)
        for (let u = 4.3; u < 7.5; u += 0.125) f.block(m, u, v, u + 0.02, v + 0.93, 1.21, 1.23, RAIL)
        for (let d = 0.12; d < 1.2; d += 0.125) for (const u of [4.32, 7.46]) f.block(m, u, v, u + 0.02, v + 0.93, d, d + 0.02, RAIL)
      }
    }
    // number 16: pale balconies between brick towers with blue bands
    const runs: [V2, V2][] = [
      [
        [14.5, 201.8],
        [18.6, 196.8],
      ],
      [
        [20.5, 194.4],
        [28.4, 184.8],
      ],
      [
        [30.4, 182.4],
        [34.4, 177.6],
      ],
    ]
    for (const [a, b] of runs) {
      const { f, L } = front(a, b, 62.26)
      for (const v of [1, 3.9, 6.8, 9.7]) balcony(f, 0.15, L - 0.15, v, 1.75, 1.05, PALE)
      if (fine)
        for (let u = 0.4; u < L; u += 1.45) {
          // a light steel frame over the topmost balcony
          f.block(m, u, 12.1, u + 0.07, 12.2, -0.6, 1.7, GREY)
        }
      f.block(m, 0.15, 12, L - 0.15, 12.1, 1.6, 1.7, GREY)
      for (const u of [0.2, L / 2, L - 0.27]) f.block(m, u, 10.7, u + 0.07, 12, 1.63, 1.7, GREY)
    }
    for (const [a, b] of [
      [
        [17.3, 195.8],
        [19.2, 193.4],
      ],
      [
        [27.2, 183.8],
        [29.2, 181.4],
      ],
    ] as [V2, V2][]) {
      const { f, L } = front(a, b, 62.26)
      for (const v of [3.1, 6, 8.9, 11.5]) f.block(m, 0, v, L, v + 0.3, 0, 0.03, BLUE)
    }
    return out
  },
})
