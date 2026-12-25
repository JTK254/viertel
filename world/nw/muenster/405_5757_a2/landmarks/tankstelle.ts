// The former filling station on Aegidiistraße, a café today: a low flat building, its old canopy on two posts, a terrace in front.
//
// Outline and height: survey. The pale ribbed canopy, 13 × 3.6 m, and the red parasols on the terrace: aerial picture.
// ASSUMED: everything below the canopy. No free photo from the street was found, so the front is plain glass in slim white frames,
// as such stations of the 1950s had, and carries no name.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, tube } from '../../../../../kit/shapes.ts'

const X = 239,
  Y = 36,
  G = 56.25,
  WHITE: Paint = { mat: 'plaster', tint: '#dedacf' },
  SHEET: Paint = { mat: 'metal', tint: '#c3c9c6' },
  RED: Paint = { mat: 'paint', tint: '#9c3029' },
  STEEL: Paint = { mat: 'metal', tint: '#9a9f9e' },
  WOOD: Paint = { mat: 'wood', tint: '#7a5638' }

export default landmark({
  title: 'Former filling station',
  sources: ['Geobasis NRW: building outline, surface model and aerial picture (dl-de/zero-2-0)'],
  at: [X, Y],
  bearing: 180,
  z: G,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      ring: V2[] = (
        [
          [233.52, 32.24],
          [240.8, 33.17],
          [240.51, 34.74],
          [244.9, 35.55],
          [246.1, 36.6],
          [245.6, 41.2],
          [244.4, 42.2],
          [239.46, 41.44],
          [239.18, 42.99],
          [232.1, 42.07],
        ] as V2[]
      ).map(([x, y]) => [x - X, y - Y]),
      H = 3.9
    const look = {
      w: 1.6,
      h: 2.4,
      sill: 0,
      sashes: 1,
      transom: 0,
      bars: [1, 1] as [number, number],
      frame: '#e6e3d9',
      fw: 0.05,
      deep: 0,
      arch: 0,
      room: 'shop' as const,
    }
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0])
      f.panel(m, 0, -0.6, l, H, 0, WHITE)
      f.panel(out.hit, 0, -0.6, l, H, 0)
      f.block(m, 0, H - 0.34, l, H + 0.06, -0.3, 0.12, STEEL)
      if (fine) f.block(m, 0, H - 0.2, l, H - 0.08, 0.12, 0.13, RED)
      if (fine && i < 6 && l > 1.4) {
        const k = Math.max(1, Math.round((l - 0.3) / 1.6)),
          w = (l - 0.3) / k
        for (let j = 0; j < k; j++)
          out.panes.add(f, 0.15 + j * w + 0.03, 0.45, 0.15 + (j + 1) * w - 0.03, 3.2, 0.02, look, (i * 0.3 + j * 0.23) % 1)
      }
    })
    m.face(
      ring.map(q => [q[0], q[1], H - 0.05] as V3),
      { mat: 'roof-flat', tint: '#77776f' },
    )
    // canopy
    const c = new Face([232.4 - X, 28.6 - Y, 0], [0.14, -0.99, 0])
    const L = 13.4,
      D = 3.7
    m.face([c.at(0, 4.02, 0), c.at(L, 4.02, 0), c.at(L, 4.1, -D), c.at(0, 4.1, -D)], SHEET)
    m.face([c.at(0, 3.8, -D), c.at(L, 3.8, -D), c.at(L, 3.8, 0), c.at(0, 3.8, 0)], WHITE)
    c.panel(m, 0, 3.78, L, 4.05, 0, WHITE)
    m.face([c.at(L, 3.78, 0), c.at(L, 3.78, -D), c.at(L, 4.1, -D), c.at(L, 4.05, 0)], WHITE)
    m.face([c.at(0, 3.78, -D), c.at(0, 3.78, 0), c.at(0, 4.05, 0), c.at(0, 4.1, -D)], WHITE)
    for (const u of [2.4, 10.6]) {
      tube(m, [c.at(u, -0.4, -1.2), c.at(u, 3.8, -1.2)], 0.09, fine ? 10 : 4, STEEL)
      box(out.hit, c.at(u, -0.4, -1.2), 0.2, 0.2, 3)
    }
    if (!fine) return out
    c.panel(m, 0, 3.86, L, 3.95, 0.012, RED)
    for (let u = 0.3; u < L; u += 0.3)
      m.face([c.at(u, 4.03, 0), c.at(u + 0.12, 4.03, 0), c.at(u + 0.12, 4.12, -D), c.at(u, 4.12, -D)], { mat: 'metal', tint: '#a9b0ad' })
    // parasols, tables and stools on the terrace
    for (const [x, y] of [
      [243.6, 24.6],
      [245.8, 27.4],
      [241.4, 22],
      [247.4, 30.6],
    ]) {
      const [a, b] = [x - X, y - Y]
      tube(
        m,
        [
          [a, b, 0],
          [a, b, 2.5],
        ],
        0.025,
        5,
        WOOD,
      )
      for (let i = 0; i < 8; i++) {
        const q = (k: number, r: number, z: number): V3 => [a + Math.cos((k * Math.PI) / 4) * r, b + Math.sin((k * Math.PI) / 4) * r, z]
        m.face([q(i, 1.45, 2.05), q(i + 1, 1.45, 2.05), [a, b, 2.62]], RED)
        m.face([q(i + 1, 1.45, 2.04), q(i, 1.45, 2.04), [a, b, 2.6]], RED)
      }
      box(m, [a + 0.05, b, 0.7], 0.75, 0.75, 0.04, 0.5, WOOD, true)
      tube(
        m,
        [
          [a + 0.05, b, 0],
          [a + 0.05, b, 0.7],
        ],
        0.035,
        5,
        STEEL,
      )
      box(out.hit, [a, b, 0], 0.7, 0.7, 0.74, 0.5)
      for (const [dx, dy] of [
        [0.85, 0.35],
        [-0.7, 0.5],
        [0.1, -0.95],
      ]) {
        box(m, [a + dx, b + dy, 0], 0.36, 0.36, 0.45, dx, WOOD)
      }
    }
    return out
  },
})
