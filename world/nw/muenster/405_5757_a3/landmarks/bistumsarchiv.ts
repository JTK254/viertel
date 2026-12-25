import { band, front, holeOf, mould, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, box, prism, sweep, tube } from '../../../../../kit/shapes.ts'

const WALL: Paint = { mat: 'plaster', tint: '#f3ead7' },
  BASE: Paint = { mat: 'plaster', tint: '#b28581' },
  TRIM: Paint = { mat: 'stone', tint: '#e0d9c6' },
  BAND: Paint = { mat: 'plaster', tint: '#8a5a50' },
  TREAD: Paint = { mat: 'stone', tint: '#958673' },
  ROOF: Paint = { mat: 'roof-tile', tint: '#aa573e' },
  METAL: Paint = { mat: 'paint', tint: '#383830' },
  OAK: Paint = { mat: 'wood', tint: '#54362d' }

// Twin flights descend first across the facade, then towards the forecourt.
function stair(out: Part, s: number) {
  const m = out.m
  const step = (x: number, y: number, w: number, d: number, z: number) => {
    box(m, [s * x, y, -0.6], w, d, z + 0.59, 0, BASE)
    box(m, [s * x, y, z - 0.07], w + 0.03, d + 0.03, 0.07, 0, TREAD)
    box(out.hit, [s * x, y, -0.6], w, d, z + 0.6)
  }
  for (let i = 0; i < 6; i++) step(1.63 + i * 0.32, -1.19, 0.32, 1.52, 2.2 - 0.17 * i)
  step(4.09, -1.19, 1.4, 1.52, 1.18)
  for (let i = 0; i < 7; i++) step(4.09, -2.1 - 0.31 * i, 1.4, 0.31, 1.01 - 0.17 * i)
  const rail = (a: V3, b: V3, n: number) => {
    const at = (t: number): V3 => [s * (a[0] + (b[0] - a[0]) * t), a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
    tube(m, [at(0), at(1)], 0.036, 7, METAL, true)
    for (let i = 0; i < n; i++) {
      const [x, y, z] = at(i / n)
      box(m, [x, y, z - 1.11], 0.03, 0.03, 1.11, 0, METAL)
    }
  }
  rail([1.13, -2, 3.32], [3.43, -2, 2.1], 10)
  rail([3.43, -2, 2.1], [3.43, -3.99, 0.96], 10)
  rail([4.75, -0.53, 2.11], [4.75, -1.9, 2.11], 6)
  rail([4.75, -1.9, 2.11], [4.75, -3.99, 0.96], 10)
}
export default landmark({
  title: 'Bistumsarchiv, Georgskommende 19',
  sources: ['Geobasis NRW LoD2, DENW49AL00009OPq', 'https://commons.wikimedia.org/wiki/File:Münster,_Bistumsarchiv_--_2020_--_8354.jpg'],
  at: [70.68, 55.04],
  bearing: 239.35,
  z: 55.74,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      f = front()
    const plan: V2[] = [
      [-13.7, 0],
      [-4.7, 0],
      [-4.7, -0.32],
      [4.7, -0.32],
      [4.7, 0],
      [13.7, 0],
      [13.7, 14.24],
      [-13.7, 14.24],
    ]
    prism(out.hit, plan, -1, 11.6)
    const panes = [1.08, 2.14].map(h =>
      stoneWindow(
        {
          w: 0.94,
          h,
          trim: TRIM,
          transom: h > 2 ? 0.7 : 0,
          sashes: 2,
          bars: [1, 2],
          frame: '#fbfbee',
          fw: 0.05,
          surround: 0.2,
          proud: 0.025,
        },
        fine,
      ),
    )
    for (let i = 0; i < plan.length; i++) {
      const a = plan[i],
        b = plan[(i + 1) % plan.length],
        l = Math.hypot(b[0] - a[0], b[1] - a[1])
      const lower: Opening[] = [],
        upper: Opening[] = []
      const count = Math.round(l / 3)
      for (let k = 0; k < count; k++) {
        // The front is measured: three axes in the middle bay, three on either side of it.
        const u = i === 0 ? [2.6, 5.1, 7.65][k] : i === 4 ? [1.35, 3.9, 6.4][k] : i === 2 ? 4.7 + (k - 1) * 2.95 : ((k + 0.5) * l) / count,
          middle = i === 2 && k === 1
        if (!middle) {
          lower.push({ u, v: 0.84, part: panes[0], ring: holeOf(0.94, 1.08) })
          upper.push({ u, v: 3.38, part: panes[1], ring: holeOf(0.94, 2.14) })
        }
        upper.push({ u, v: 7.88, part: panes[1], ring: holeOf(0.94, 2.14) })
      }
      wall(out, a, b, -1, 2.48, BASE, lower, fine)
      wall(out, a, b, 2.48, 11.56, WALL, upper, fine)
    }
    for (const z of [2.42, 6.58, 11.34])
      sweep(
        m,
        plan,
        [
          [0, 0],
          [0.12, 0.05],
          [0.12, 0.14],
          [0, 0.16],
        ],
        z,
        z === 6.58 ? BAND : TRIM,
        true,
      )
    const corners: V3[] = [
        [-14, -0.38, 11.56],
        [14, -0.38, 11.56],
        [14, 14.62, 11.56],
        [-14, 14.62, 11.56],
      ],
      left: V3 = [-7, 7.12, 20.04],
      right: V3 = [7, 7.12, 20.04]
    m.face([corners[0], corners[1], right, left], ROOF)
    m.face([corners[1], corners[2], right], ROOF)
    m.face([corners[2], corners[3], left, right], ROOF)
    m.face([corners[3], corners[0], left], ROOF)
    if (fine) {
      const tilt = Math.atan2(8.48, 7.5),
        slope = new Face([0, 0, 0], [0, -Math.sin(tilt), Math.cos(tilt)]),
        light = new Part()
      slope.block(light.m, -0.5, 0, 0.5, 1.15, -0.04, 0.1, { mat: 'copper', tint: '#7fa39a' })
      slope.panel(light.m, -0.42, 0.08, 0.42, 1.07, 0.11, { mat: 'metal', tint: '#46555c' })
      for (let i = 0; i < 8; i++) out.put(light, [-9.1 + i * 2.5, 1.4, 11.56 + (1.78 * 8.48) / 7.5])
    }
    m.face([f.at(-4.76, 11.46, 0.53), f.at(4.76, 11.46, 0.53), f.at(0, 13.16, 0.53)], WALL)
    for (const s of [-1, 1])
      m.face(
        [f.at(s * 4.76, 11.46, 0.53), f.at(0, 13.16, 0.53), f.at(0, 13.16, -1.07), f.at(s * 4.76, 11.46, -0.1)].map((v, idx, a) =>
          s === -1 ? v : a[3 - idx],
        ),
        ROOF,
      )
    mould(
      m,
      new Face([0, -0.52, 0], [0, -1, 0]),
      [
        [-4.85, 11.5],
        [0, 13.24],
        [4.85, 11.5],
      ],
      [
        [0, -0.16],
        [0.09, -0.12],
        [0.2, 0.03],
        [0.22, 0.13],
        [0, 0.15],
      ],
      TRIM,
    )
    f.block(m, -4.96, 11.28, 4.96, 11.52, 0.32, 0.82, TRIM)
    f.block(m, -0.83, 2.31, 0.83, 5.55, 0.32, 0.39, OAK)
    for (const s of [-1, 1]) f.block(m, s * 0.91 - 0.09, 2.28, s * 0.91 + 0.09, 5.68, 0.32, 0.52, TREAD)
    f.block(m, -1.16, 5.58, 1.16, 5.77, 0.31, 0.64, TREAD)
    f.block(m, -1.48, -0.5, 1.48, 2.37, 0.32, 2.02, BASE)
    const cellar = new Face([0, -2.02, 0], [0, -1, 0])
    cellar.block(m, -0.83, -0.25, 0.83, 1.77, 0, 0.03, OAK)
    if (fine) {
      band(m, cellar, 1.56, 1.9, 0.26, 0.16, 0.09, TRIM)
      for (let j = -2; j <= 2; j++) cellar.block(m, j * 0.27 - 0.024, 0.15, j * 0.27 + 0.024, 1.6, 0.03, 0.046, METAL)
      cellar.block(m, -0.78, 1.21, 0.78, 1.26, 0.03, 0.052, METAL)
    }
    box(out.hit, [0, -1.19, -0.6], 2.96, 1.7, 2.97)
    if (fine) {
      for (const s of [-1, 1]) {
        stair(out, s)
        for (const z of [2.51, 3.48, 4.69]) {
          f.block(m, s * 0.43 - 0.32, z, s * 0.43 + 0.32, z + 0.77, 0.39, 0.43, z > 4 ? METAL : OAK)
          if (z > 4)
            for (let k = -2; k <= 2; k++)
              f.block(m, s * 0.43 + k * 0.11 - 0.012, z, s * 0.43 + k * 0.11 + 0.012, z + 0.77, 0.43, 0.45, TREAD)
        }
        f.block(m, s * 1.63 - 0.1, 4.03, s * 1.63 + 0.1, 4.62, 0.3, 0.56, METAL)
        f.block(m, s * 1.63 - 0.08, 4.08, s * 1.63 + 0.08, 4.57, 0.56, 0.58, TRIM)
        for (let k = -1; k <= 1; k++) f.block(m, s * 2.85 + k * 0.21 - 0.06, 10.6, s * 2.85 + k * 0.21 + 0.06, 10.88, 0.32, 0.34, BASE)
        tube(
          m,
          [
            [s * 13.4, -0.14, -0.45],
            [s * 13.4, -0.14, 11.5],
          ],
          0.066,
          7,
          METAL,
        )
      }
      // Three semicircular dormers project from the steep street roof.
      const light = new Part(),
        arc = Array.from({ length: 13 }, (_, k): V3 => [0.53 * Math.cos((k * Math.PI) / 12), 0, 0.53 * Math.sin((k * Math.PI) / 12)])
      light.m.face(arc, { mat: 'metal', tint: '#4e6066' })
      tube(light.m, arc, 0.075, 8, TRIM)
      box(light.m, [0, 0.15, -0.06], 1.22, 0.5, 0.1, 0, TRIM, true)
      for (let j = 1; j < arc.length; j++) {
        const a = arc[j - 1],
          b = arc[j]
        light.m.face([a, [a[0], 0.85, a[2]], [b[0], 0.85, b[2]], b], METAL)
      }
      for (const x of [-5.55, 0, 5.55]) out.put(light, [x, 3.21, 15.77])
      tube(m, [left, right], 0.11, 8, ROOF)
      out.signs.push({ text: '19', at: [1.98, -0.35, 3.87], bearing: 180, w: 0.25, h: 0.2, kind: 'number' })
    }
    return out
  },
})
