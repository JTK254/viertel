// The way from Hüfferstraße into the Schloss garden: a brick bridge with one arch over the moat, iron railings, and four
// sandstone piers with a wrought-iron gate that stands open. y runs along the bridge to the north, z = 0 on its road.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, tube } from '../../../../../kit/shapes.ts'
import { holeRing, niche, rim, solid, type Gap } from './mauerwerk.ts'

const BRICK: Paint = { mat: 'brick', tint: '#6b4a3f' },
  SAND: Paint = { mat: 'dressed', tint: '#8a785c' },
  STONES: Paint[] = ['#8f7c5f', '#7f6f57', '#998669', '#74664f'].map(t => ({ mat: 'dressed', tint: t })),
  COPE: Paint = { mat: 'dressed', tint: '#7d7566' },
  IRON: Paint = { mat: 'paint', tint: '#5a5e5e' },
  DARK: Paint = { mat: 'paint', tint: '#24282a' },
  ROAD: Paint = { mat: 'asphalt', tint: '#76736e' },
  SETT: Paint = { mat: 'sett-small', tint: '#625f5a' },
  W = 4.25,
  Y0 = -2,
  Y1 = 19.4

export default landmark({
  title: 'Schlossgartenbrücke an der Hüfferstraße',
  sources: [
    'place and length: official survey and aerial picture, Geobasis NRW',
    'https://commons.wikimedia.org/wiki/File:Schlossgarten-H%C3%BCfferstra%C3%9Fe_Br%C3%BCcke_A_IMG_3030.jpg',
    'https://commons.wikimedia.org/wiki/File:Schlossgarten-H%C3%BCfferstra%C3%9Fe_Br%C3%BCcke_B_IMG_3023.jpg',
    'https://commons.wikimedia.org/wiki/File:Schlossgarten-H%C3%BCfferstra%C3%9Fe_Br%C3%BCcke_D_IMG_3027.jpg',
    'photos by RoxFuchs, CC BY-SA 4.0',
  ],
  at: [184.45, 219.6],
  bearing: 183.5,
  z: 59.98,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      strip = (x0: number, x1: number, p: Paint, z = 0) => {
        m.face(
          [
            [x0, Y0, z],
            [x1, Y0, z],
            [x1, Y1, z],
            [x0, Y1, z],
          ],
          p,
        )
      },
      arch: Gap = { u: 8.8 - Y0, v: -4, w: 3.4, h: 2.95, arch: 1.45, rim: 0.42, sill: 0 }
    // ---- road, paved edges, side walls with the arch
    strip(-1.95, 1.95, ROAD)
    strip(-W, -1.95, SETT)
    strip(1.95, W, SETT)
    out.hit.face([
      [-W, Y0, 0],
      [W, Y0, 0],
      [W, Y1, 0],
      [-W, Y1, 0],
    ])
    for (const s of [1, -1]) {
      const f = new Face([s * W, s > 0 ? Y0 : Y1, 0], [s, 0, 0], [0, s, 0]),
        L = Y1 - Y0,
        g: Gap = { ...arch, u: s > 0 ? arch.u : L - arch.u }
      m.face([f.at(0, -4.2), f.at(L, -4.2), f.at(L, -0.12), f.at(0, -0.12)], BRICK, [holeRing(f, { ...g, v: -4 })])
      niche(m, f, g, W, { mat: 'brick', tint: '#4a3832' }, false)
      if (fine)
        rim(
          m,
          f,
          g,
          0.06,
          ['#7f7869', '#8b8474', '#746d5f'].map(t => ({ mat: 'dressed', tint: t }) as Paint),
          3,
        )
      f.block(m, 0, -0.14, L, 0.06, -0.38, 0.1, COPE)
      f.block(m, 0, -0.5, L, -0.36, 0, 0.07, COPE)
      out.hit.face([
        [s * W, Y0, 0],
        [s * W, Y1, 0],
        [s * W, Y1, 1.1],
        [s * W, Y0, 1.1],
      ])
      out.hit.face([
        [s * W, Y1, 0],
        [s * W, Y0, 0],
        [s * W, Y0, 1.1],
        [s * W, Y1, 1.1],
      ])
    }
    // ---- railings: posts, two rails, thin bars, a row of scrolls
    const scroll = (at: V3, dir: V3, r: number, turn: number, wire = 0.009) => {
      const n = r < 0.12 ? 9 : 13
      tube(
        m,
        Array.from({ length: n }, (_, i): V3 => {
          const a = turn * (0.3 + (i / (n - 1)) * 4.9),
            k = r * (1 - 0.72 * (i / (n - 1)))
          return [at[0] + dir[0] * Math.cos(a) * k, at[1] + dir[1] * Math.cos(a) * k, at[2] + Math.sin(a) * k]
        }),
        wire,
        3,
        IRON,
      )
    }
    for (const s of [1, -1]) {
      const x = s * (W - 0.12)
      if (!fine) {
        m.face(
          [
            [x, 0.9, 0.3],
            [x, Y1, 0.3],
            [x, Y1, 0.95],
            [x, 0.9, 0.95],
          ],
          { mat: 'paint', tint: '#6d7370' },
        )
        continue
      }
      for (const z of [0.16, 0.36, 0.86, 1.06])
        tube(
          m,
          [
            [x, 0.5, z],
            [x, Y1, z],
          ],
          z > 1 ? 0.024 : 0.013,
          4,
          IRON,
        )
      const bays = 10,
        b = (Y1 - 0.5) / bays
      for (let i = 0; i <= bays; i++) box(m, [x, 0.5 + i * b, 0], 0.05, 0.05, 1.14, 0, IRON)
      for (let i = 0; i < bays; i++) {
        for (let k = 1; k < 13; k++)
          tube(
            m,
            [
              [x, 0.5 + (i + k / 13) * b, 0.16],
              [x, 0.5 + (i + k / 13) * b, 1.06],
            ],
            0.0075,
            3,
            IRON,
          )
        for (let k = 0; k < 4; k++) {
          scroll([x, 0.5 + (i + 0.14 + k * 0.24) * b, 0.61], [0, 1, 0], 0.21, k % 2 ? 1 : -1)
          scroll([x, 0.5 + (i + 0.14 + k * 0.24) * b, 0.96], [0, 1, 0], 0.09, k % 2 ? -1 : 1)
        }
      }
    }
    // ---- piers: rusticated drums of sandstone, a moulded cap
    const pier = (x: number, w: number, h: number) => {
      const y = 0
      box(m, [x, y, -0.1], w + 0.12, w + 0.12, 0.72, 0, SAND)
      const n = Math.round((h - 1.05) / 0.4),
        k = (h - 1.05) / n
      if (fine) {
        box(m, [x, y, 0.6], w - 0.1, w - 0.1, h - 1, 0, { mat: 'dressed', tint: '#6f6248' })
        for (let i = 0; i < n; i++) {
          // each block has bevelled edges, so the joints cast a shadow
          const z = 0.64 + i * k,
            c = 0.045,
            e = w / 2,
            q = (sx: number, sy: number, d: number, zz: number): V3 => [x + sx * (e - d), y + sy * (e - d), zz],
            ring: V2[] = [
              [-1, -1],
              [1, -1],
              [1, 1],
              [-1, 1],
            ]
          m.paint(STONES[(i * 7 + Math.round(x * 3) + 9) % 4])
          for (let j = 0; j < 4; j++) {
            const a = ring[j],
              b = ring[(j + 1) % 4]
            m.face([q(a[0], a[1], c, z), q(b[0], b[1], c, z), q(b[0], b[1], 0, z + c), q(a[0], a[1], 0, z + c)])
            m.face([
              q(a[0], a[1], 0, z + c),
              q(b[0], b[1], 0, z + c),
              q(b[0], b[1], 0, z + k - c - 0.02),
              q(a[0], a[1], 0, z + k - c - 0.02),
            ])
            m.face([
              q(a[0], a[1], 0, z + k - c - 0.02),
              q(b[0], b[1], 0, z + k - c - 0.02),
              q(b[0], b[1], c, z + k - 0.02),
              q(a[0], a[1], c, z + k - 0.02),
            ])
          }
        }
      } else box(m, [x, y, 0.6], w, w, h - 1, 0, SAND)
      const z = h - 0.42
      box(m, [x, y, z], w + 0.08, w + 0.08, 0.1, 0, SAND, true)
      box(m, [x, y, z + 0.1], w - 0.02, w - 0.02, 0.12, 0, SAND)
      box(m, [x, y, z + 0.22], w + 0.22, w + 0.22, 0.12, 0, SAND, true)
      box(m, [x, y, z + 0.34], w + 0.34, w + 0.34, 0.1, 0, COPE, true)
      solid(out, x - w / 2, y - w / 2, x + w / 2, y + w / 2, -0.2, h)
    }
    for (const s of [1, -1]) {
      pier(s * 2.35, 0.92, 4.35)
      pier(s * (W - 0.02), 0.78, 3.85)
      // ---- the leaf of the gate, folded back along the bridge
      const x = s * 1.86,
        y0 = 0.5,
        w = 2.1,
        top = (t: number) => 3.25 + 1.55 * (t * t * (3 - 2 * t)) + 0.12 * Math.sin(t * 7),
        // opened a little further than a right angle
        p = (t: number, z: number): V3 => [x + s * 0.36 * t, y0 + w * t, z]
      if (!fine) {
        m.face([p(0, 0.1), p(1, 0.1), p(1, 4.6), p(0, 3.2)], IRON)
        m.face([p(0, 3.2), p(1, 4.6), p(1, 0.1), p(0, 0.1)], IRON)
        continue
      }
      box(m, [x + s * 0.18, y0 + w / 2, 0.08], 0.035, w, 0.6, -s * Math.atan(0.36 / w), IRON, true)
      for (const t of [0, 1]) tube(m, [p(t, 0.05), p(t, t ? 5.1 : 3.4)], 0.032, 6, IRON)
      for (const z of [0.1, 0.7]) tube(m, [p(0, z), p(1, z)], 0.03, 4, IRON)
      for (const lift of [0, -1.55, -1.72])
        tube(
          m,
          Array.from({ length: 11 }, (_, i) => p(i / 10, top(i / 10) + lift)),
          0.018,
          4,
          IRON,
        )
      for (let i = 1; i < 9; i++) tube(m, [p(i / 9, 0.7), p(i / 9, top(i / 9) - (i % 2 ? 0 : 0.6))], 0.011, 4, IRON)
      for (let i = 0; i < 4; i++) {
        const t = 0.15 + i * 0.235
        scroll(p(t, 1.02), [0, 1, 0], 0.25, i % 2 ? 1 : -1, 0.013)
        scroll(p(t, 1.5), [0, 1, 0], 0.17, i % 2 ? -1 : 1, 0.012)
        scroll(p(t, top(t) + 0.16), [0, 1, 0], 0.2, i % 2 ? 1 : -1, 0.013)
        scroll(p(t, top(t) - 0.4), [0, 1, 0], 0.17, i % 2 ? -1 : 1, 0.012)
      }
      box(m, p(1, 5.05), 0.05, 0.16, 0.12, 0, IRON, true)
      tube(m, [p(1, 5.1), p(1, 5.42)], i => (i ? 0.004 : 0.035), 5, IRON)
      solid(out, Math.min(x, x + s * 0.36), y0, Math.max(x, x + s * 0.36), y0 + w, 0, 2)
      // the fixed grille between the two piers
      const g = (k: number, z: number): V3 => [s * (2.8 + 1 * k), 0, z]
      for (let i = 0; i <= 8; i++) tube(m, [g(i / 8, 0.08), g(i / 8, 3.2)], i % 8 ? 0.01 : 0.02, 4, IRON)
      for (const z of [0.12, 0.7, 1.75, 2.35, 3.05]) tube(m, [g(0, z), g(1, z)], 0.015, 4, IRON)
      for (const z of [0.42, 2.05, 2.7]) for (const k of [0.25, 0.75]) scroll(g(k, z), [1, 0, 0], 0.17, k > 0.5 ? 1 : -1, 0.012)
      // black posts along the setts
      for (const y of [3.4, 5.9, 8.4]) {
        lathe(
          m,
          [s * 2.1, y, 0],
          [
            [0.05, 0],
            [0.05, 0.78],
            [0.035, 0.8],
            [0.035, 0.83],
            [0.055, 0.85],
            [0.05, 0.92],
            [0, 0.95],
          ],
          12,
          DARK,
        )
        solid(out, s * 2.1 - 0.06, y - 0.06, s * 2.1 + 0.06, y + 0.06, 0, 0.9)
      }
      solid(out, Math.min(s * 2.8, s * 3.9), -0.05, Math.max(s * 2.8, s * 3.9), 0.05, 0, 3)
    }
    return out
  },
})
