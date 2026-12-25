// The DGM follows the water even underneath Hüfferstraße. Join the two road edges at the bank levels.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { box, tube } from '../../../../../kit/shapes.ts'

export default landmark({
  title: 'Hüfferstraße am Graben',
  sources: ['Geobasis NRW DGM and DOP, EPSG:25832 E 404794 N 5757715. Survey kerbs and centre line.'],
  at: [44, 215],
  bearing: 180,
  z: 59,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      road: Paint = { mat: 'asphalt', tint: '#55565a' },
      kerb: Paint = { mat: 'concrete', tint: '#a39788' },
      walk: Paint = { mat: 'paving', tint: '#9d978c' },
      paint: Paint = { mat: 'paint', tint: '#dfdcd0' },
      iron: Paint = { mat: 'metal', tint: '#47504b' }
    const at = (x: number, y: number, z = 0): V3 => [x, y + 0.029 * x, z + 0.025 - 0.009 * x]
    const strip = (y: number, v: number, z: number, p: Paint, a = -8, b = 10) => {
      const corners = [at(a, y, z), at(b, y, z), at(b, v, z), at(a, v, z)]
      m.face(corners, p)
      if (p !== paint && p !== iron) out.hit.face(corners)
    }
    // The survey ground triangles also dip beneath the outside of the bend, west of the bridge.
    const lead: V3[] = [
      [-21, -7.95, 0.133],
      [-8, -7.422, 0.18],
      [-8, -4.982, 0.18],
      [-21, -5.24, 0.133],
    ]
    m.face(lead, walk)
    out.hit.face(lead)
    strip(-4.75, 4.75, 0, road)
    for (const sign of [-1, 1]) {
      const y = 4.75 * sign,
        edge = 7.19 * sign,
        rail = 7.06 * sign
      strip(Math.min(y, edge), Math.max(y, edge), 0.083, walk)
      m.face(
        [at(sign > 0 ? -8 : 10, y), at(sign > 0 ? 10 : -8, y), at(sign > 0 ? 10 : -8, y, 0.083), at(sign > 0 ? -8 : 10, y, 0.083)],
        kerb,
      )
      m.face(
        [
          at(sign > 0 ? 10 : -8, edge, -0.54),
          at(sign > 0 ? -8 : 10, edge, -0.54),
          at(sign > 0 ? -8 : 10, edge, 0.083),
          at(sign > 0 ? 10 : -8, edge, 0.083),
        ],
        kerb,
      )
      if (!fine) continue
      for (const row of [4.85, 5.57, 6.27, 6.97]) strip(row * sign - 0.008, row * sign + 0.008, 0.088, iron)
      for (let x = -8; x <= 7.5; x += 1.46) strip(Math.min(edge, y), Math.max(edge, y), 0.087, iron, x, x + 0.012)
      for (const h of [0.48, 1.08]) tube(m, [at(-7.65, rail, h), at(7.5, rail, h)], 0.039, 8, iron, true)
      for (let i = 0; i < 8; i++) {
        const x = -7.65 + (i * 15.15) / 7
        box(m, at(x, rail, 0.078), 0.2, 0.19, 0.075, 0, kerb)
        tube(m, [at(x, rail, 0.1), at(x, rail, 1.09)], 0.045, 8, iron, true)
      }
      box(out.hit, [0, rail, 0.01], 15.1, 0.09, 1.07)
    }
    if (fine) {
      // The road markings change from a centre dash to two lane lines at the west abutment.
      strip(-1.64, -1.52, 0.012, paint, -7.95, 9.95)
      const lip = (fraction: number, rise: number): V3 => [-21 + 13 * fraction, -5.24 + 0.258 * fraction, 0.139 + 0.047 * fraction + rise]
      m.face([lip(0, 0), lip(1, 0), lip(1, -0.28), lip(0, -0.28)], kerb)

      const outer = (t: number): V3 => [-21 + 13 * t, -7.95 + 0.528 * t, 0.14 + 0.047 * t]
      for (let j = 0; j < 13; j++) {
        const t = j / 13
        m.face([outer(t), outer(t + 0.001), lip(t + 0.001, 0), lip(t, 0)], iron)
      }
      for (const x of [-7, -1, 5]) strip(1.52, 1.64, 0.012, paint, x, x + 2.9)
    }
    return out
  },
})
