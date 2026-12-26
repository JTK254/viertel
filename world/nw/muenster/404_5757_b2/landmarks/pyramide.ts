// The glass pyramid on the copper roof of the parish house of St. Aegidii: panes between white bars over the middle room.
// Place, size and bars from the aerial picture in 10 cm, heights from the official surface model (1 m grid, about 0.3 m uncertain).
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { box } from '../../../../../kit/shapes.ts'

const BAR: Paint = { mat: 'paint', tint: '#c9ccca' },
  GLASS: Paint = { mat: 'metal', tint: '#7d8f95' },
  X = 2.4,
  Y = 2.15,
  FOOT = 65.5,
  TOP = 67.1

export default landmark({
  title: 'Glass pyramid of the parish house',
  sources: ['Geobasis NRW: aerial picture, surface model, building model (dl-de/zero-2-0)'],
  at: [161.24, 230.24],
  bearing: 326.18,
  z: FOOT,
  build({ fine }) {
    const P = new Part(),
      m = P.m,
      top: V3 = [0, 0, TOP - FOOT],
      c: V3[] = [
        [-X, -Y, 0],
        [X, -Y, 0],
        [X, Y, 0],
        [-X, Y, 0],
      ],
      mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
      up = (p: V3): V3 => [p[0], p[1], p[2] + 0.05]
    // kerb: the roof slopes away under it
    box(m, [0, 0, -1.3], 2 * X + 0.16, 2 * Y + 0.16, 1.32, 0, BAR)
    c.forEach((a, i) => {
      const b = c[(i + 1) % 4]
      m.face([a, b, top], GLASS)
      if (!fine) return
      const bar = (p: V3, r: V3, s: V3, t: V3) => m.face([p, r, s, t].map(up), BAR),
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        h = 0.045 / L
      for (let k = 0; k <= 4; k++) {
        const t = k / 4,
          t0 = Math.max(0, t - h),
          t1 = Math.min(1, t + h)
        // the outer bars are the edges, those between end at the cross bar below the tip
        const e = k % 4 ? 0.62 : 0.985
        bar(mix(a, b, t0), mix(a, b, t1), mix(mix(a, b, t1), top, e), mix(mix(a, b, t0), top, e))
      }
      for (const t of [0.01, 0.6]) bar(mix(a, top, t), mix(b, top, t), mix(b, top, t + 0.035), mix(a, top, t + 0.035))
    })
    return P
  },
})
