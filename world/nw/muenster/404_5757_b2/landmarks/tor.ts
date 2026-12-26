// The inner gate between St. Aegidii and the old lime avenue: two sandstone piers with urns, two lower ones beside them,
// both iron leaves standing open, as on the street pictures of 2022.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { box, lathe, sweep } from '../../../../../kit/shapes.ts'

const STONE: Paint = { mat: 'dressed', tint: '#7d6a48' },
  CAP: Paint = { mat: 'stone', tint: '#4d483c' },
  IRON: Paint = { mat: 'paint', tint: '#1c1e20' }

export default landmark({
  title: 'Inner gate of the central cemetery',
  sources: ['Mapillary, miguel_andrade, 25 November 2022', 'OpenStreetMap (survey): line of the fence'],
  at: [154.71, 198.12],
  bearing: 146.2,
  build({ fine }) {
    const out = new Part(),
      m = out.m
    const pier = (x: number, y: number, w: number, h: number, urn: boolean) => {
      box(m, [x, y, -0.4], w + 0.12, w + 0.12, 0.75, 0, CAP)
      box(m, [x, y, 0.35], w, w, h - 0.35, 0, STONE)
      const s = (w - 0.02) / 2,
        ring: V2[] = [
          [x - s, y - s],
          [x + s, y - s],
          [x + s, y + s],
          [x - s, y + s],
        ]
      sweep(
        m,
        ring,
        [
          [0, 0],
          [0.12, 0.08],
          [0.12, 0.2],
          [-0.12, 0.3],
        ],
        h,
        CAP,
        true,
      )
      box(m, [x, y, h + 0.1], w - 0.16, w - 0.16, 0.2, 0, CAP)
      if (urn)
        lathe(
          m,
          [x, y, h + 0.29],
          [
            [0.26, 0],
            [0.26, 0.08],
            [0.1, 0.16],
            [0.12, 0.24],
            [0.3, 0.42],
            [0.33, 0.6],
            [0.24, 0.66],
            [0.2, 0.78],
            [0.08, 0.9],
            [0, 0.96],
          ],
          fine ? 14 : 6,
          CAP,
        )
      box(out.hit, [x, y, -0.3], w + 0.1, w + 0.1, h + 0.6)
    }
    for (const s of [-1, 1]) {
      pier(s * 2.75, 0, 0.72, 2.55, true)
      pier(s * 5.2, 1, 0.55, 1.75, false)
      if (!fine) continue
      const bars = (x0: number, y0: number, x1: number, y1: number, z1: number) => {
        const l = Math.hypot(x1 - x0, y1 - y0),
          a = Math.atan2(y1 - y0, x1 - x0),
          n = Math.round(l / 0.15)
        for (const z of [0.18, z1 - 0.35]) box(m, [(x0 + x1) / 2, (y0 + y1) / 2, z], l, 0.035, 0.045, a, IRON, true)
        for (let i = 0; i <= n; i++) box(m, [x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, 0.08], 0.02, 0.02, z1 - 0.08, a, IRON)
        box(out.hit, [(x0 + x1) / 2, (y0 + y1) / 2, 0], l, 0.1, z1, a)
      }
      bars(s * 3.14, 0.1, s * 4.92, 0.9, 1.75)
      bars(s * 2.4, -0.1, s * 2.62, -2.3, 2) // open leaf, folded back to the side of the drive
    }
    return out
  },
})
