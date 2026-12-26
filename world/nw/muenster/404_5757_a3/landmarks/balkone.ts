// Balconies and loggias on the street side of five houses, and two set-back top floors. The kit puts balconies only on sides away
// from the street, and these long white bands are what one recognises Hüfferstraße by. The houses themselves stay the kit's.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face } from '../../../../../kit/shapes.ts'

const AT: [number, number] = [172, 88],
  Z = 60.2,
  WHITE: Paint = { mat: 'plaster', tint: '#b5b3a9' },
  GREY: Paint = { mat: 'concrete', tint: '#8f8d86' },
  UNDER: Paint = { mat: 'concrete', tint: '#77746d' },
  POST: Paint = { mat: 'paint', tint: '#45484a' },
  GLASS: Paint = { mat: 'metal', tint: '#8b9794' },
  BRICK: Paint = { mat: 'brick-fine', tint: '#6b4338' },
  GREEN: Paint = { mat: 'metal', tint: '#48625b' },
  ATTIC: Paint = { mat: 'metal', tint: '#7d8285' }

/** Wall as a sheet between two corners, outside on the right of travel. */
const sheet = (a: V2, b: V2): Face => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1])
  return new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0])
}
const span = (a: V2, b: V2) => Math.hypot(b[0] - a[0], b[1] - a[1])

export default landmark({
  title: 'Balconies in Hüfferstraße and Paul-Wulf-Weg',
  sources: [
    'Mapillary, Hüfferstraße, January 2022 (descilla) and August 2023 (VIA_KR)',
    'Mapillary, Paul-Wulf-Weg, August 2016 (descilla) and November 2022 (miguel_andrade)',
  ],
  at: AT,
  bearing: 180,
  z: Z,
  build({ fine }) {
    const P = new Part(),
      m = P.m
    /** one balcony or a whole band: slab and parapet on three sides */
    const band = (f: Face, u0: number, u1: number, z: number, deep: number, front: Paint, high = 0.95) => {
      f.block(m, u0, z - 0.18, u1, z, 0, deep, UNDER)
      f.block(m, u0, z - 0.2, u1, z + high, deep, deep + 0.08, front)
      if (fine) for (const u of [u0, u1 - 0.08]) f.block(m, u, z, u + 0.08, z + high, 0, deep, front)
    }
    // shops with flats above, two white bands over the whole front
    {
      const a: V2 = [142.82, 81.68],
        b: V2 = [162.21, 93.76],
        f = sheet(a, b),
        L = span(a, b),
        z0 = 60.27 - Z
      for (const z of [3.6, 6.65]) {
        band(f, 0, L, z0 + z, 1.45, WHITE)
        if (fine) {
          for (let i = 1; i < 4; i++) f.block(m, (L * i) / 4 - 0.06, z0 + z, (L * i) / 4 + 0.06, z0 + z + 1.9, 0, 1.4, WHITE)
          // dark posts between the parapet panels, and the rail on top
          for (let i = 0; i <= 15; i++) f.block(m, (L * i) / 15 - 0.03, z0 + z - 0.22, (L * i) / 15 + 0.03, z0 + z + 1.04, 1.5, 1.57, POST)
          f.block(m, 0, z0 + z + 1.02, L, z0 + z + 1.07, 1.48, 1.55, POST)
        }
      }
    }
    // Paul-Wulf-Weg: three floors of loggias between brick piers over garages
    {
      const a: V2 = [93.9, 119.13],
        b: V2 = [107.91, 98.97],
        f = sheet(a, b),
        L = span(a, b),
        z0 = 60.34 - Z,
        n = 6
      for (const z of [2.6, 5.3, 8]) band(f, 0, L, z0 + z, 1.75, GREY, 0.9)
      for (let i = 0; i <= n; i++) {
        const u = Math.min(L - 0.24, Math.max(0, (L * i) / n - 0.12))
        f.block(m, u, -0.5, u + 0.24, z0 + 10.6, 0, 1.75, BRICK)
        f.block(P.hit, u, -0.5, u + 0.24, 3, 0, 1.75)
      }
    }
    // corner of Hüfferstraße and Paul-Wulf-Weg: balconies round the south-western corner
    {
      const z0 = 60.65 - Z,
        s = sheet([122.14, 74.28], [132.16, 80.53]),
        w = sheet([114.08, 88.09], [119.58, 78.37])
      for (const z of [3.5, 6.8]) {
        band(s, 0, 4.2, z0 + z, 1.2, WHITE)
        band(w, 5.5, 10.9, z0 + z, 1.2, WHITE)
      }
    }
    // the red house with its three pairs of small balconies and the grey floor on top
    {
      const f = sheet([169.57, 99.12], [193.78, 114.21]),
        z0 = 60.21 - Z
      for (const [u0, u1] of [
        [1.1, 3.9],
        [13.6, 16.2],
        [24.2, 27],
      ])
        for (const z of [3.55, 6.6]) band(f, u0, u1, z0 + z, 1.15, GLASS)
      f.block(m, 10.2, z0 + 9.9, 14.25, z0 + 12.75, -0.3, 0.06, ATTIC)
      for (const u of [10.6, 12.4])
        P.panes.add(
          f,
          u,
          z0 + 10.5,
          u + 1.5,
          z0 + 12.2,
          0.1,
          { w: 1.5, h: 1.7, sill: 0, sashes: 2, transom: 0, bars: [1, 1], frame: '#d8d5cb', fw: 0.06, deep: 0, arch: 0, room: 'home' },
          u % 1,
        )
    }
    // corner of Hittorfstraße: three white balconies round the corner
    {
      const s = sheet([230.15, 140.78], [239.09, 146.14]),
        e = sheet([239.09, 146.14], [229.45, 161.62]),
        L = span([230.15, 140.78], [239.09, 146.14]),
        z0 = 60.61 - Z
      for (const z of [3.7, 6.6, 9.5]) {
        s.block(m, 5, z0 + z - 0.18, L + 1.3, z0 + z, 0, 1.3, UNDER)
        s.block(m, 5, z0 + z - 0.2, L + 1.38, z0 + z + 0.98, 1.3, 1.38, WHITE)
        s.block(m, 5, z0 + z, 5.08, z0 + z + 0.98, 0, 1.3, WHITE)
        e.block(m, 0, z0 + z - 0.18, 3.4, z0 + z, 0, 1.3, UNDER)
        e.block(m, -1.3, z0 + z - 0.2, 3.4, z0 + z + 0.98, 1.3, 1.38, WHITE)
        e.block(m, 3.32, z0 + z, 3.4, z0 + z + 0.98, 0, 1.3, WHITE)
      }
    }
    // long new house at the western end: the top floor is a band of green glass
    {
      const a: V2 = [33.88, 19.19],
        b: V2 = [77.37, 46.37],
        f = sheet(a, b),
        L = span(a, b)
      f.block(m, 0.3, 75.55 - Z, L - 0.3, 78.5 - Z, -0.2, 0.05, GREEN)
      const n = 18
      for (let i = 0; i < n; i++) {
        const u = 0.5 + ((L - 1) * i) / n
        P.panes.add(
          f,
          u + 0.15,
          75.85 - Z,
          u + (L - 1) / n - 0.15,
          78.2 - Z,
          0.08,
          { w: 2.4, h: 2.3, sill: 0, sashes: 2, transom: 0, bars: [1, 1], frame: '#3c524c', fw: 0.06, deep: 0, arch: 0, room: 'home' },
          (i * 0.37) % 1,
        )
      }
    }
    return new Part().put(P, [-AT[0], -AT[1], 0])
  },
})
