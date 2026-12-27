// The observatory sits in the angle between two wings of the English department.
// The cut-off corner in the survey is where the older range runs into the tower.
import { front, holeOf, lump, stoneWindow, volute, wall } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, type Face, lathe, prism, sweep, tube } from '../../../../../kit/shapes.ts'

const brick: Paint = { mat: 'brick', tint: '#7b5043' },
  sandstone: Paint = { mat: 'stone', tint: '#cbb492' },
  ashlar: Paint = { mat: 'ashlar', tint: '#b39d7d' },
  iron: Paint = { mat: 'metal', tint: '#4c5151' },
  light: Paint = { mat: 'stone', tint: '#dcc9a6' },
  lead: Paint = { mat: 'metal', tint: '#5b6064' },
  oak: Paint = { mat: 'wood', tint: '#452e25' },
  pi = Math.PI
const octagon: V2[] = [
  [-3.85, -0.95],
  [-1.61, -4.09],
  [1, -4.24],
  [3.61, -1.92],
  [3.85, 1.7],
  [1.28, 3.63],
  [-2.64, 4.08],
  [-3.65, 2.68],
]
const corbel = () => {
  const p = new Part(),
    m = p.m
  for (const [z, d, w] of [
    [0, 0.21, 0.23],
    [0.09, 0.29, 0.26],
    [0.18, 0.34, 0.27],
    [0.28, 0.45, 0.32],
    [0.44, 0.55, 0.37],
    [0.55, 0.62, 0.41],
  ])
    box(m, [0, -d / 2, z], w, d, 0.12, 0, sandstone, true)
  return p
}
/** Oval shield in a scrolled frame under a small arched roof with a ball: a bar on the left one, a rising horse on the right one. */
function arms(p: Part, f: Face, s: number) {
  const m = p.m,
    u = s * 1.32,
    oval = (r: number, d: number, n = 22): V3[] =>
      Array.from({ length: n }, (_, i) => f.at(u + 0.27 * r * Math.cos((i * 2 * pi) / n), 4.72 + 0.4 * r * Math.sin((i * 2 * pi) / n), d))
  f.block(m, u - 0.4, 4.06, u + 0.4, 5.22, 0, 0.12, sandstone)
  m.face(oval(1, 0.21), sandstone)
  {
    const rim = oval(1.06, 0.17)
    tube(m, [...rim, rim[0]], 0.06, 6, sandstone)
  }
  for (const [x, y] of [
    [-0.27, 0.36],
    [0.27, 0.36],
    [-0.3, -0.02],
    [0.3, -0.02],
    [-0.2, -0.38],
    [0.2, -0.38],
  ])
    volute(m, f.at(u + x, 4.72 + y, 0.16), f.n, 0.095, 0.1)
  lump(m, f.at(u, 5.17, 0.2), 0.13, sandstone, 1, 4)
  lump(m, f.at(u, 4.27, 0.19), 0.09, sandstone, 1, 7)
  if (s < 0) f.block(m, u - 0.23, 4.65, u + 0.23, 4.8, 0.2, 0.235, light)
  else {
    const horse: [number, number][][] = [
      [
        [-0.1, -0.02],
        [-0.06, 0.12],
        [0.02, 0.2],
        [0.1, 0.02],
        [0.13, -0.12],
        [0.02, -0.13],
      ],
      [
        [-0.06, 0.12],
        [-0.12, 0.24],
        [-0.19, 0.19],
        [-0.18, 0.15],
        [-0.09, 0.17],
      ],
      [
        [-0.1, 0.02],
        [-0.2, 0.06],
        [-0.21, 0.02],
        [-0.09, -0.03],
      ],
      [
        [0.02, -0.1],
        [-0.05, -0.24],
        [0, -0.25],
        [0.09, -0.12],
      ],
      [
        [0.08, -0.1],
        [0.1, -0.26],
        [0.15, -0.25],
        [0.13, -0.08],
      ],
      [
        [0.11, 0],
        [0.19, 0.1],
        [0.2, 0.02],
        [0.13, -0.08],
      ],
    ]
    for (const q of horse) {
      const n = q.reduce((k, c, i) => k + c[0] * q[(i + 1) % q.length][1] - q[(i + 1) % q.length][0] * c[1], 0)
      m.face(
        (n > 0 ? q : [...q].reverse()).map(([x, y]) => f.at(u + x, 4.72 + y, 0.235)),
        light,
      )
    }
  }
  const N = 10
  for (let i = 0; i < N; i++) {
    const at = (k: number, r: number, d: number) => f.at(u - 0.46 * r * Math.cos((k * pi) / N), 5.22 + 0.3 * r * Math.sin((k * pi) / N), d)
    m.face([at(i + 1, 1, 0.34), at(i, 1, 0.34), at(i, 0.72, 0.34), at(i + 1, 0.72, 0.34)], sandstone)
    m.face([at(i, 1, 0), at(i, 1, 0.34), at(i + 1, 1, 0.34), at(i + 1, 1, 0)], lead)
    m.face([at(i, 0.72, 0.34), at(i, 0.72, 0.12), at(i + 1, 0.72, 0.12), at(i + 1, 0.72, 0.34)], sandstone)
    m.face([at(i + 1, 0.72, 0.12), at(i, 0.72, 0.12), f.at(u, 5.22, 0.12)], ashlar)
  }
  lump(m, f.at(u, 5.61, 0.16), 0.105, ashlar, 1, 2, 10)
}
/** The door of 1912 after the photo taken straight in front: paired banded columns, long inscription, window with gable, two shields. */
function portal() {
  const p = new Part(),
    m = p.m,
    f = front()
  const arch: V3[] = Array.from({ length: 17 }, (_, i) => f.at(0.72 * Math.cos((i * pi) / 16), 2.12 + 0.6 * Math.sin((i * pi) / 16), 0.1))
  m.face([f.at(-0.72, 0.03, 0.1), f.at(0.72, 0.03, 0.1), ...arch], oak)
  f.block(m, -0.6, 0.06, 0.6, 0.36, 0.1, 0.118, { mat: 'metal', tint: '#8b8a86' })
  // a lattice of oak battens with a nail on every crossing, and the little window
  const inside = (u: number, v: number) =>
    Math.abs(u) <= 0.561 && v >= 0.419 && v <= 2.0 + 0.55 * Math.sqrt(Math.max(0, 1 - (u / 0.6) ** 2))
  for (const s of [-1, 1])
    for (let c = -8; c < 14; c++) {
      let from: [number, number] | undefined, to: [number, number] | undefined
      for (let k = 0; k <= 40; k++) {
        const u = -0.56 + k * 0.028,
          v = 1.4 + s * u * 1.15 + (c - 3) * 0.26
        if (!inside(u, v)) continue
        from ??= [u, v]
        to = [u, v]
      }
      if (from && to && to[0] - from[0] > 0.05) tube(m, [f.at(from[0], from[1], 0.11), f.at(to[0], to[1], 0.11)], 0.018, 5, oak)
    }
  f.block(m, -0.62, 0.37, 0.62, 0.43, 0.1, 0.13, oak)
  f.block(m, -0.14, 1.72, 0.14, 2.04, 0.1, 0.15, oak)
  f.block(m, -0.1, 1.76, 0.1, 2.0, 0.15, 0.155, { mat: 'metal', tint: '#2b3132' })
  // jambs, then two banded columns on one tall base at each side
  for (const s of [-1, 1]) {
    const block = (a: number, b: number, z0: number, z1: number, d: number, q: Paint) =>
      f.block(m, Math.min(s * a, s * b), z0, Math.max(s * a, s * b), z1, 0, d, q)
    block(0.72, 0.92, 0, 2.12, 0.24, sandstone)
    block(0.92, 1.74, 0, 0.92, 0.42, sandstone)
    block(0.9, 1.77, 0.86, 0.96, 0.46, sandstone)
    for (const c of [1.115, 1.545]) {
      block(c - 0.15, c + 0.15, 0.96, 3.3, 0.3, sandstone)
      for (let i = 0; i < 5; i++) block(c - 0.2, c + 0.2, 1.08 + i * 0.43, 1.08 + i * 0.43 + 0.27, 0.39, i % 2 ? sandstone : ashlar)
      block(c - 0.21, c + 0.21, 3.36, 3.42, 0.42, sandstone)
      for (const e of [-1, 1]) volute(m, f.at(s * c + e * 0.14, 3.3, 0.33), f.n, 0.07, 0.14)
    }
    block(0.86, 1.78, 3.42, 3.84, 0.4, sandstone)
    block(0.8, 1.88, 3.9, 4.03, 0.58, sandstone)
    block(0.78, 1.9, 4.03, 4.06, 0.6, lead)
  }
  // wedge stones over the arch, the key set forward
  const n = 9
  for (let i = 0; i < n; i++) {
    const q = (k: number, out: boolean): V3 => {
      const a = (k * pi) / n,
        c = Math.cos(a),
        e = Math.sin(a),
        r = out ? Math.min(0.94 / Math.max(1e-3, Math.abs(c)), 1.28 / Math.max(1e-3, e)) : 1
      return out ? f.at(r * c, 2.12 + r * e, d) : f.at(0.72 * c, 2.12 + 0.6 * e, d)
    }
    const d = i === 4 ? 0.36 : i % 2 ? 0.24 : 0.27
    m.face([q(i, false), q(i, true), q(i + 1, true), q(i + 1, false)], i % 2 ? sandstone : ashlar)
    m.face(
      [
        f.at(0.72 * Math.cos((i * pi) / n), 2.12 + 0.6 * Math.sin((i * pi) / n), 0.1),
        q(i, false),
        q(i + 1, false),
        f.at(0.72 * Math.cos(((i + 1) * pi) / n), 2.12 + 0.6 * Math.sin(((i + 1) * pi) / n), 0.1),
      ],
      sandstone,
    )
  }
  f.block(m, -0.86, 3.4, 0.86, 3.84, 0, 0.3, sandstone)
  f.block(m, -1.84, 3.84, 1.84, 3.92, 0, 0.44, sandstone)
  f.block(m, -0.8, 3.92, 0.8, 4.03, 0, 0.46, sandstone)
  f.block(m, -0.8, 4.03, 0.8, 4.06, 0, 0.48, lead)
  for (let i = 0; i < 44; i++) f.block(m, -1.8 + i * 0.0826, 3.8, -1.76 + i * 0.0826, 3.85, 0.3, 0.43, sandstone)
  // the window above between two banded strips, a frieze and the gable
  for (const s of [-1, 1]) {
    const x = s * 0.72
    f.block(m, x - 0.13, 4.06, x + 0.13, 5.78, 0, 0.16, sandstone)
    for (let i = 0; i < 4; i++) f.block(m, x - 0.16, 4.24 + i * 0.34, x + 0.16, 4.44 + i * 0.34, 0, 0.23, i % 2 ? ashlar : sandstone)
    f.block(m, x - 0.17, 5.6, x + 0.17, 5.7, 0, 0.25, sandstone)
    f.block(m, Math.min(s * 0.49, s * 0.57), 4.3, Math.max(s * 0.49, s * 0.57), 5.74, 0, 0.13, sandstone)
    arms(p, f, s)
  }
  f.block(m, -0.57, 4.2, 0.57, 4.32, 0, 0.17, sandstone)
  f.block(m, -0.9, 5.72, 0.9, 6.02, 0, 0.2, sandstone)
  for (let i = 0; i < 5; i++)
    lathe(
      m,
      f.at(-0.56 + i * 0.28, 5.87, 0.2),
      [
        [0.06, 0],
        [0.06, 0.02],
        [0, 0.03],
      ],
      10,
      ashlar,
    )
  f.block(m, -1.12, 6.02, 1.12, 6.14, 0, 0.4, sandstone)
  m.face([f.at(-1.05, 6.14, 0.18), f.at(1.05, 6.14, 0.18), f.at(0, 6.8, 0.18)], ashlar)
  for (const s of [-1, 1]) {
    const up = (z: number, d: number) => f.at(0, 6.8 + z, d),
      low = (z: number, d: number) => f.at(s * 1.16, 6.14 + z, d),
      flip = (q: V3[]) => (s > 0 ? q : q.reverse())
    m.face(flip([low(0, 0.42), low(0.14, 0.42), up(0.14, 0.42), up(0, 0.42)]), sandstone)
    m.face(flip([low(0.14, 0.44), low(0.14, 0), up(0.14, 0), up(0.14, 0.44)]), lead)
    m.face(flip([up(0, 0.42), up(0, 0.1), low(0, 0.1), low(0, 0.42)]), sandstone)
  }
  // the lantern hangs in front of the inscription
  tube(m, [f.at(0, 4.3, 0.17), f.at(0, 4.36, 0.62), f.at(0, 4.18, 0.62)], 0.014, 5, iron)
  lathe(
    m,
    f.at(0, 3.62, 0.62),
    [
      [0.1, 0],
      [0.17, 0.44],
      [0.2, 0.45],
      [0.05, 0.56],
      [0, 0.57],
    ],
    4,
    iron,
  )
  lathe(
    m,
    f.at(0, 3.65, 0.62),
    [
      [0.107, 0],
      [0.171, 0.37],
    ],
    4,
    { mat: 'glow', tint: '#a9a08a', k: 0.4 },
  )
  return p
}
export default landmark({
  title: 'Turm der ehemaligen Sternwarte',
  sources: [
    'Geobasis NRW LoD2, UUID_f6f7a0b6-5b2f-4043-ad93-169aad0f346f',
    'https://commons.wikimedia.org/wiki/File:Münster,_Turm_der_ehemaligen_Sternwarte_--_2020_--_8338.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Turm_der_ehemaligen_Sternwarte_--_2020_--_7946.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Turm_der_ehemaligen_Sternwarte_--_2020_--_8335.jpg',
  ],
  at: [107.45, 135.45],
  bearing: 180,
  z: 55.31,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      win = (w: number, h: number, n: number) => {
        const part = stoneWindow(
          {
            w,
            h,
            sashes: n,
            bars: [1, h < 1.6 ? 3 : 4],
            transom: h < 1.6 ? 0 : 0.7,
            frame: '#f7efdf',
            trim: sandstone,
            surround: 0.125,
            deep: 0.258,
          },
          fine,
        )
        return (u: number, v: number) => ({ u, v, part, ring: holeOf(w, h) })
      },
      sash = win(1.33, 1.99, 3),
      attic = win(1.35, 0.86, 3),
      entry = win(0.72, 1.07, 2),
      vent = win(0.38, 0.86, 1),
      bracket = corbel()
    prism(out.hit, octagon, -0.45, 22.26)
    for (let i = 0; i < 8; i++) {
      const a = octagon[i],
        b = octagon[(i + 1) % 8],
        width = Math.hypot(a[0] - b[0], a[1] - b[1]),
        mid = width / 2
      // The two wings screen the east and north faces below the eaves.
      const hitsWing = i >= 2 && i <= 5
      wall(out, a, b, -0.45, 3.81, ashlar, !hitsWing && i !== 0 ? [vent(mid, 1.41)] : [], fine)
      const f = wall(
        out,
        a,
        b,
        3.81,
        21.93,
        brick,
        [
          ...(hitsWing ? [] : [i === 0 ? entry(mid, 4.63) : sash(mid, 4.26), sash(mid, 8.35), sash(mid, 12.34)]),
          sash(mid, 16.33),
          attic(mid, 19.84),
        ],
        fine,
      )
      if (!fine) continue
      if (!i) out.on(f, portal(), mid, 0.29)
      for (let j = 0; j < 39; j++) {
        const z = 3.81 + 0.45 * j,
          w = j % 2 ? 0.28 : 0.49
        f.block(m, 0, z, w, z + 0.446, 0, 0.044, sandstone)
        f.block(m, width - w, z, width, z + 0.446, 0, 0.044, sandstone)
      }
      for (let k = 0; k < 4; k++) out.on(f, bracket, ((k + 0.5) * width) / 4, 21.21)
      for (const z of [22.19, 23.24]) tube(m, [f.at(0, z, 0.51), f.at(width, z, 0.51)], 0.034, 6, iron)
      for (let j = 0; j <= 21; j++) tube(m, [f.at((j * width) / 21, 22.19, 0.51), f.at((j * width) / 21, 23.24, 0.51)], 0.019, 5, iron)
    }
    sweep(
      m,
      octagon,
      [
        [0, 0],
        [0.5, 0.01],
        [0.69, 0.13],
        [0.69, 0.26],
        [0.54, 0.32],
        [0, 0.32],
      ],
      21.86,
      sandstone,
      true,
    )
    const rim: V2[] = Array.from({ length: 16 }, (_, i) => [3.56 * Math.cos((pi * i) / 8), 3.56 * Math.sin((pi * i) / 8)])
    prism(m, octagon, 22.11, 22.16, 'roof-flat')
    const lantern = win(1.08, 2.35, 2)
    for (let i = 0; i < 16; i++) wall(out, rim[i], rim[(i + 1) % 16], 22.14, 24.99, sandstone, [lantern(0.695, 22.38)], fine)
    lathe(
      m,
      [0, 0, 24.91],
      [
        [3.61, 0],
        [3.61, 1.21],
        [3.71, 1.21],
        [3.71, 1.29],
        [0, 1.29],
      ],
      fine ? 48 : 16,
      brick,
    )
    lathe(
      m,
      [0, 0, 26.18],
      [
        [3.73, 0],
        [3.73, 0.08],
        [0, 0.08],
      ],
      fine ? 48 : 16,
      iron,
    )
    return out
  },
})
