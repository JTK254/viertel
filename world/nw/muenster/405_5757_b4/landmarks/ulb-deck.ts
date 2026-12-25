import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, prism, tube } from '../../../../../kit/shapes.ts'

const paving: Paint = { mat: 'paving', tint: '#706e70', uv: 0.6 },
  light: Paint = { mat: 'paving', tint: '#aca299', uv: 0.6 },
  brick: Paint = { mat: 'brick-fine', tint: '#8b503b' },
  concrete: Paint = { mat: 'concrete', tint: '#a39d92' },
  steel: Paint = { mat: 'metal', tint: '#aaa9a4' },
  iron: Paint = { mat: 'paint', tint: '#505459' },
  joint: Paint = { mat: 'metal', tint: '#353738' }

function rectangle(x: number, y: number, X: number, Y: number): V2[] {
  return [
    [x, y],
    [X, y],
    [X, Y],
    [x, Y],
  ]
}
function level(ring: V2[], z: number): V3[] {
  return ring.map(([x, y]) => [x, y, z])
}

// The metal shoes stand squarely on the treads. A smooth slope underneath
// keeps the walker steady on the short, steep flight under the south wing.
function rail(p: Part, a: V3, b: V3, fine: boolean, steps = 0) {
  const [x, y, z] = a,
    dx = b[0] - x,
    dy = b[1] - y,
    dz = b[2] - z,
    run = Math.hypot(dx, dy),
    turn = Math.atan2(dy, dx)
  const at = (t: number, h: number): V3 => [x + dx * t, y + dy * t, z + dz * t + h]
  p.hit.face([a, b, at(1, 1.02), at(0, 1.02)])
  if (!fine) return
  const n = Math.max(1, Math.ceil(run / 1.26))
  tube(p.m, [at(0, 1.012), at(1, 1.012)], 0.028, 9, steel, true)
  for (const height of [0.21, 0.66]) tube(p.m, [at(0, height), at(1, height)], 0.017, 6, iron, true)
  for (let i = 0; i <= n; i++) {
    const t = steps ? (Math.round((i / n) * (steps - 1)) + 0.5) / steps : (0.035 + ((run - 0.07) * i) / n) / run
    const lift = steps ? dz / (2 * steps) : 0
    const base = at(t, lift)
    box(p.m, base, 0.124, 0.092, 0.019, turn, steel)
    box(p.m, base, 0.043, 0.039, 1 - lift, turn, iron)
    for (const s of [-1, 1])
      lathe(
        p.m,
        [base[0] + (s * 0.044 * dx) / run, base[1] + (s * 0.044 * dy) / run, base[2] + 0.019],
        [
          [0.009, 0],
          [0.009, 0.008],
          [0, 0.008],
        ],
        6,
        iron,
      )
    if (i < n) {
      for (let j = 1; j <= 6; j++) {
        const f = t + j / (7 * n)
        if (f < 1 - 0.025 / run) box(p.m, at(f, 0.21), 0.014, 0.018, 0.45, turn, iron)
      }
    }
  }
}

function flight(p: Part, lo: V3, hi: V3, w: number, count: number, fine: boolean, metal = false) {
  const run = Math.hypot(hi[0] - lo[0], hi[1] - lo[1]),
    turn = Math.atan2(hi[1] - lo[1], hi[0] - lo[0])
  const h = hi[2] - lo[2],
    pitch = run / count,
    rise = h / count,
    half = w / 2,
    q = new Part()
  q.hit.face([
    [0, -half, 0],
    [run, -half, h],
    [run, half, h],
    [0, half, 0],
  ])
  for (const s of [-1, 1]) {
    const y = s * (half - 0.076)
    rail(q, [0, y, 0], [run, y, h], fine, count)
    // Cheeks under the outer ends of the treads.
    const side: V3[] = [
      [0, s * half, -0.26],
      [run, s * half, h - 0.26],
      [run, s * half, h],
      [0, s * half, 0],
    ]
    q.hit.face(side)
    if (fine) {
      const offset = side.map(([x, v, z]): V3 => [x, v - s * 0.074, z])
      q.m.face(s < 0 ? side : side.slice().reverse(), metal ? iron : concrete)
      q.m.face(s < 0 ? offset.slice().reverse() : offset, metal ? iron : concrete)
      q.m.face(s < 0 ? [side[1], side[0], offset[0], offset[1]] : [side[0], side[1], offset[1], offset[0]], iron)
    }
  }
  if (fine) {
    // The pavement slopes across the lower riser. Take the footing down below it.
    if (lo[2] < -1.5) box(q.m, [pitch / 2, 0, -0.26], pitch - 0.012, w - 0.02, 0.26, 0, concrete)
    const step = new Part()
    box(step.m, [pitch / 2, 0, -rise], pitch, w, rise, 0, metal ? iron : concrete, true)
    box(step.m, [0.022, 0, 0], 0.044, w - 0.02, 0.004, 0, metal ? steel : light)
    for (const stripe of [0.061, 0.079]) box(step.m, [stripe, 0, 0], 0.007, w - 0.065, 0.003, 0, joint)
    if (metal) for (let k = 0; k < 8; k++) box(step.m, [0.1 + k * 0.026, 0, 0], 0.012, w - 0.07, 0.006, 0, steel)
    for (let i = 0; i < count; i++) q.put(step, [i * pitch, 0, (i + 1) * rise])
  } else
    q.m.face(
      [
        [0, -half, 0],
        [run, -half, h],
        [run, half, h],
        [0, half, 0],
      ],
      metal ? iron : concrete,
    )
  p.put(q, lo, turn)
}

function fixtures(p: Part) {
  const lamp = new Part()
  lathe(
    lamp.m,
    [0, 0, 0],
    [
      [0.099, 0],
      [0.099, 0.02],
      [0.068, 0.022],
      [0.057, 0.05],
      [0.057, 0.47],
      [0.044, 0.499],
      [0.044, 4.92],
      [0, 4.92],
    ],
    12,
    steel,
  )
  tube(
    lamp.m,
    [
      [0, 0, 4.83],
      [0.24, 0, 4.83],
    ],
    0.029,
    8,
    iron,
  )
  box(lamp.m, [0.34, 0, 4.77], 0.38, 0.227, 0.072, 0, iron, true)
  box(lamp.m, [0.34, 0, 4.842], 0.352, 0.203, 0.028, 0, steel)
  box(lamp.m, [0.34, 0, 4.759], 0.323, 0.185, 0.016, 0, { mat: 'glow', tint: '#d7d4be' }, true)
  box(lamp.hit, [0, 0, 0], 0.099, 0.099, 4.9)
  // Place the surveyed street furniture at the height of the roof terrace.
  for (const [x, y] of [
    [-1.99, 5.62],
    [-2.13, 16.37],
    [-2.08, 29.83],
    [-2.05, 40.48],
    [-2.1, 51.29],
    [3.73, -6.86],
    [14.49, -6.8],
  ])
    p.put(lamp, [x, y, 0], x < 0 ? Math.PI : -Math.PI / 2)

  const bench = new Part(),
    slat: Paint = { mat: 'wood', tint: '#94765d' }
  for (const x of [-0.69, 0.69]) {
    box(bench.m, [x, 0, 0], 0.16, 0.41, 0.38, 0, concrete)
    box(bench.m, [x, 0, 0.38], 0.093, 0.486, 0.03, 0, iron)
  }
  for (const y of [-0.18, -0.06, 0.06, 0.18]) {
    box(bench.m, [0, y, 0.41], 1.9, 0.108, 0.053, 0, slat, true)
    for (const x of [-0.69, 0.69])
      lathe(
        bench.m,
        [x, y, 0.463],
        [
          [0.008, 0],
          [0.008, 0.002],
          [0, 0.002],
        ],
        6,
        steel,
      )
  }
  box(bench.hit, [0, 0, 0], 1.9, 0.47, 0.46)
  for (const [x, y, turn] of [
    [4.76, -6.07, 0],
    [11.19, -10.66, 0],
    [16.86, -7.07, 1],
    [-4.21, 2.46, 1],
  ])
    p.put(bench, [x, y, 0], (turn * Math.PI) / 2)

  const bin = new Part()
  lathe(
    bin.m,
    [0, 0, 0],
    [
      [0.18, 0],
      [0.18, 0.06],
      [0.218, 0.085],
      [0.218, 0.69],
      [0.228, 0.71],
      [0.228, 0.725],
      [0, 0.725],
    ],
    16,
    iron,
  )
  for (let i = 0; i < 24; i++) {
    const t = (i * Math.PI) / 12
    box(bin.m, [0.217 * Math.cos(t), 0.217 * Math.sin(t), 0.11], 0.012, 0.037, 0.56, t, steel)
  }
  for (const x of [-0.19, 0.19]) box(bin.m, [x, 0, 0.714], 0.031, 0.057, 0.154, 0, steel)
  lathe(
    bin.m,
    [0, 0, 0.865],
    [
      [0, 0],
      [0.232, 0],
      [0.232, 0.026],
      [0.16, 0.053],
      [0, 0.06],
    ],
    16,
    steel,
  )
  box(bin.hit, [0, 0, 0], 0.42, 0.42, 0.9)
  for (const [x, y] of [
    [11.03, -6.34],
    [4.75, -10.19],
    [-4.07, -1.74],
  ])
    p.put(bin, [x, y, 0])

  const grate = new Part()
  box(grate.m, [0, 0, 0.001], 0.44, 0.32, 0.003, 0, joint)
  for (let i = -6; i <= 6; i++) box(grate.m, [i * 0.034, 0, 0.004], 0.017, 0.312, 0.006, 0, iron)
  for (const y of [-0.155, 0, 0.155]) box(grate.m, [0, y, 0.004], 0.44, 0.014, 0.006, 0, steel)
  for (const [x, y] of [
    [-0.25, 5.25],
    [-0.25, 17.75],
    [-0.25, 33.75],
    [0.25, -0.25],
    [12.25, -0.25],
    [3.25, -20.25],
  ])
    p.put(grate, [x, y, 0], x < 0 ? Math.PI / 2 : 0)
}

/** The graph of public paths runs on top of OK4, OK2 and OKR. Their measured heights
 * agree to 13 cm. Keep the deck at 58.98 m throughout the two lanes and under the bridge. */
export function deck(p: Part, fine: boolean) {
  const ring: V2[] = [
    [-5.24, -6.37],
    [-3.36, -5.91],
    [0.3, -20.98],
    [0.56, -22.01],
    [5.38, -20.83],
    [17.15, -17.94],
    [18.09, -21.75],
    [21.68, -21.75],
    [21.68, 4.06],
    [16.66, 4.06],
    [16.66, 0],
    [0, 0],
    [0, 54.1],
    [-1.42, 54.1],
    [-1.42, 56.15],
    [-7.05, 56.15],
    [-7.15, 9.95],
    [-9.08, 9.95],
    [-9.08, 5.82],
    [-7.15, 5.82],
    [-7.15, 5.21],
    [-5.24, 5.21],
  ]
  prism(p.hit, ring, -4, 0)
  prism(p.m, ring, -4, 0, brick, false)
  const fields = [rectangle(1, -10, 17, -4), rectangle(-6, 6, -1.5, 21), rectangle(-6, 30, -1.5, 50)]
  p.m.face(
    level(ring, 0),
    paving,
    fields.map(r => level(r, 0)),
  )
  for (const area of fields) p.m.face(level(area, 0), light)
  if (fine) fixtures(p)
  rail(p, [-3.34, -5.84, 0], [-5.17, -6.25, 0], fine)
  rail(p, [-5.17, -6.25, 0], [-5.17, 5.29, 0], fine)
  rail(p, [-5.17, 5.29, 0], [-7.06, 5.29, 0], fine)
  rail(p, [-7.06, 5.29, 0], [-7.06, 5.81, 0], fine)

  // Concrete stair from the parking court. Its head turns under the cantilever.
  flight(p, [-8.12, 0.2, -3.25], [-8.12, 5.82, 0], 1.89, 21, fine)
  // Metal flight by the bike stands on Krummer Timpen.
  flight(p, [2.45, 55.125, -1.71], [-1.42, 55.125, 0], 1.92, 11, fine, true)
  rail(p, [-7.01, 56.08, 0], [-1.43, 56.08, 0], fine)
  rail(p, [-1.49, 54.03, 0], [-0.06, 54.03, 0], fine)
  rail(p, [-7, 49.05, 0], [-7, 51.76, 0], fine)

  // Two flights turn across a long landing between the Juridicum and the stacks.
  flight(p, [-8.41, -33.43, -2.91], [-4.47, -31.55, -1.31], 2.85, 10, fine)
  const landing: V2[] = [
    [-5.084, -30.264],
    [-3.856, -32.836],
    [5.4, -28.42],
    [5.47, -24.11],
    [2.35, -24.87],
    [2.61, -26.57],
  ]
  prism(p.m, landing, -1.58, -1.31, concrete, paving)
  prism(p.hit, landing, -1.58, -1.31)
  p.m.face(level(landing, -1.58).reverse(), concrete)
  for (const [i, j] of [
    [1, 2],
    [2, 3],
    [4, 5],
    [5, 0],
  ]) {
    const a = landing[i],
      b = landing[j]
    rail(p, [...a, -1.31], [...b, -1.31], fine)
  }
  for (const [x, y] of [
    [-3.85, -31.23],
    [0.5, -29.32],
    [4.08, -26.84],
  ]) {
    box(p.m, [x, y, -3.9], 0.39, 2.23, 2.32, 0.447, concrete)
    box(p.hit, [x, y, -3.9], 0.39, 2.23, 2.32, 0.447)
  }
  flight(p, [3.91, -24.49, -1.31], [3.15, -21.37, 0], 3.21, 8, fine)
  rail(p, [0.8, -21.87, 0], [1.61, -21.68, 0], fine)
  rail(p, [4.7, -20.92, 0], [5.35, -20.76, 0], fine)
}
