// The round pavilion at Am Stadtgraben 50: a glazed ring under a pointed metal roof, joined to number 48 by a low flat wing.
//
// Outline, eaves (61.4 m) and tip (65.35 m): survey. Glass, dark frames, low brick foot and the standing seams: KartaView 2022
// and 2025. ASSUMED: sixteen panes; the pictures show only the side to the road.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, tube } from '../../../../../kit/shapes.ts'

const X = 148.9,
  Y = 8.22,
  G = 57.9,
  EAVE = 61.4 - G,
  TIP = 65.35 - G,
  RAD = 4.25,
  BRICK: Paint = { mat: 'brick-fine', tint: '#5f463c' },
  ZINC: Paint = { mat: 'metal', tint: '#7b8486' },
  SEAM: Paint = { mat: 'metal', tint: '#656e70' },
  DARK: Paint = { mat: 'metal', tint: '#34373a' }

export default landmark({
  title: 'Pavilion, Am Stadtgraben 50',
  sources: [
    'Geobasis NRW: building model (dl-de/zero-2-0)',
    'KartaView, sequences 4445913 (28 January 2022) and 10428697 (5 January 2025)',
  ],
  at: [X, Y],
  bearing: 180,
  z: G,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      n = 16,
      p = (i: number, r: number, z: number): V3 => [Math.cos((i / n) * 2 * Math.PI) * r, Math.sin((i / n) * 2 * Math.PI) * r, z]
    const look = {
      w: 1.6,
      h: 2.6,
      sill: 0,
      sashes: 1,
      transom: 0,
      bars: [1, 1] as [number, number],
      frame: '#34373a',
      fw: 0.06,
      deep: 0,
      arch: 0,
      room: 'shop' as const,
    }
    for (let i = 0; i < n; i++) {
      const [a, b] = [p(i, RAD, 0), p(i + 1, RAD, 0)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        f = new Face(a, [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0])
      f.panel(m, 0, -0.8, l, 0.62, 0, BRICK)
      f.panel(out.hit, 0, -0.8, l, EAVE, 0)
      if (fine) {
        f.block(m, 0, 0.62, l, 0.68, -0.05, 0.08, DARK)
        out.panes.add(f, 0.05, 0.68, l - 0.05, EAVE - 0.12, 0, look, (i * 0.37) % 1)
        f.block(m, -0.06, 0.68, 0.06, EAVE - 0.1, -0.06, 0.06, DARK)
      } else f.panel(m, 0, 0.62, l, EAVE, 0, DARK)
      f.panel(m, 0, EAVE - 0.12, l, EAVE + 0.05, 0.02, DARK)
      // the roof bends: steep at the tip, flatter where it stands out over the glass
      const rows: V2[] = [
        [RAD + 0.75, EAVE - 0.28],
        [2.6, EAVE + 1.5],
        [0.06, TIP],
      ]
      for (let k = 0; k + 1 < rows.length; k++) {
        const [[r0, z0], [r1, z1]] = [rows[k], rows[k + 1]]
        m.face([p(i, r0, z0), p(i + 1, r0, z0), p(i + 1, r1, z1), p(i, r1, z1)], ZINC)
        if (fine) tube(m, [p(i, r0, z0 + 0.015), p(i, r1, z1 + 0.015)], 0.022, 3, SEAM)
      }
      m.face(
        [
          p(i, RAD + 0.75, EAVE - 0.33),
          p(i, RAD - 0.05, EAVE - 0.05),
          p(i + 1, RAD - 0.05, EAVE - 0.05),
          p(i + 1, RAD + 0.75, EAVE - 0.33),
        ],
        DARK,
      )
      m.face(
        [
          p(i, RAD + 0.75, EAVE - 0.33),
          p(i + 1, RAD + 0.75, EAVE - 0.33),
          p(i + 1, RAD + 0.75, EAVE - 0.27),
          p(i, RAD + 0.75, EAVE - 0.27),
        ],
        SEAM,
      )
    }
    if (fine)
      tube(
        m,
        [
          [0, 0, TIP - 0.1],
          [0, 0, TIP + 0.75],
        ],
        i => (i ? 0.012 : 0.05),
        5,
        SEAM,
      )
    // the low wing to number 48
    const ring: V2[] = (
        [
          [135.25, 9.07],
          [144.7, 5.6],
          [145.96, 12.33],
          [137.52, 15.29],
        ] as V2[]
      ).map(([x, y]) => [x - X, y - Y]),
      H = 3.15
    ring.forEach((a, i) => {
      if (i === 1 || i === 3) return // ends inside the pavilion and inside number 48
      const b = ring[(i + 1) % 4],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0])
      f.panel(m, 0, -0.8, l, H, 0, BRICK)
      f.panel(out.hit, 0, -0.8, l, H, 0)
      f.block(m, 0, H - 0.05, l, H + 0.28, -0.3, 0.2, DARK)
      if (fine)
        for (let u = 0.8; u < l - 2; u += 2.3) {
          f.block(m, u - 0.07, 0.6, u + 1.87, 2.55, -0.05, 0.03, DARK)
          out.panes.add(f, u, 0.67, u + 1.8, 2.48, 0.045, { ...look, sashes: 2 }, (u * 0.31) % 1)
        }
    })
    m.face(
      ring.map(q => [q[0], q[1], H + 0.12] as V3),
      { mat: 'roof-flat', tint: '#6b6a64' },
    )
    return out
  },
})
