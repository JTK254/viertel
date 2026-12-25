// The surveyed water cuts right through the drive. The two dry landings set the grade.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { box, tube } from '../../../../../kit/shapes.ts'

export default landmark({
  title: 'Badestraße am Wasser',
  sources: ['Geobasis NRW DOP and DGM, EPSG:25832 E 404 827 N 5 757 556. Survey water edge and road profiles.'],
  at: [77.4, 56.5],
  z: 57.57,
  bearing: 180,
  build({ fine }) {
    const out = new Part(),
      deck = new Part(),
      m = deck.m,
      edge: Paint = { mat: 'concrete', tint: '#928b7f' },
      metal: Paint = { mat: 'metal', tint: '#48514c' },
      asphalt: Paint = { mat: 'asphalt-old', tint: '#646365' }
    // Local north runs uphill. End the surface just under each approach, keeping the wearing course continuous.
    const point = (x: number, y: number, d = 0): V3 => [x, y, 0.013 * y - 0.017 * x + d]
    const strip = (x: number, x1: number, y: number, y1: number, z: number, p: Paint) => {
      const face = [point(x, y, z), point(x1, y, z), point(x1, y1, z), point(x, y1, z)]
      m.face(face, p)
      deck.hit.face(face)
    }
    strip(-3.25, 3.25, -6.8, 6.8, 0, asphalt)
    for (const sign of [-1, 1]) {
      const x = 3.25 * sign,
        ledge = 3.06 * sign
      m.face([point(x, -6.8 * sign, -0.58), point(x, 6.8 * sign, -0.58), point(x, 6.8 * sign), point(x, -6.8 * sign)], edge)
      for (const y of [-4.3, 4.3]) box(m, [ledge, y, -2.35], 0.32, 1.15, 2.05, 0, edge)
      if (!fine) continue
      // Thin coping, runoff strip and a pair of open rails along the banks. The bearings follow the crossing axis.
      strip(Math.min(ledge, x), Math.max(ledge, x), -5.8, 5.8, 0.028, edge)
      for (const h of [0.48, 1.04]) tube(m, [point(ledge, -5.5, h), point(ledge, 5.5, h)], 0.033, 8, metal, true)
      for (let i = 0; i < 6; i++) {
        const y = -5.5 + 2.2 * i
        box(m, point(ledge, y, 0.017), 0.16, 0.16, 0.08, 0, metal)
        tube(m, [point(ledge, y, 0.04), point(ledge, y, 1.055)], 0.041, 8, metal, true)
      }
      box(deck.hit, [ledge, 0, -0.17], 0.09, 11, 1.21)
      for (const y of [-4.65, 4.65]) {
        const u = sign * 2.83
        const dark: Paint = { mat: 'metal', tint: '#36383a' }
        m.face(
          [
            point(u - 0.12, y - 0.2, 0.011),
            point(u + 0.12, y - 0.2, 0.011),
            point(u + 0.12, y + 0.2, 0.011),
            point(u - 0.12, y + 0.2, 0.011),
          ],
          dark,
        )
        for (let i = 0; i < 8; i++) box(m, point(u, y - 0.175 + i * 0.05, 0.01), 0.24, 0.018, 0.012, 0, metal)
      }
    }
    m.face([point(-3.25, -6.8, -0.58), point(-3.25, 6.8, -0.58), point(3.25, 6.8, -0.58), point(3.25, -6.8, -0.58)], edge)
    out.put(deck, [0, 0, 0], Math.atan2(5.5, 11))
    return out
  },
})
