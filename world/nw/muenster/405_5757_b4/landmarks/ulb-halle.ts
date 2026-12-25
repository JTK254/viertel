// The glass corner is visible from both axes of the deck. It must remain possible to see
// the fins on the opposite side through it, including through the drum of the door.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random, tube } from '../../../../../kit/shapes.ts'

const frame: Paint = { mat: 'paint', tint: '#3e3b40' },
  gasket: Paint = { mat: 'paint', tint: '#292a2c' },
  cap: Paint = { mat: 'metal', tint: '#868188' },
  pewter: Paint = { mat: 'metal', tint: '#bdbcb8' },
  stone: Paint = { mat: 'dressed', tint: '#c5bbac' },
  plaster: Paint = { mat: 'plaster', tint: '#b8b8ac' },
  oak: Paint = { mat: 'wood', tint: '#876044' },
  inner: Paint = { mat: 'concrete', tint: '#777673' },
  grey: Paint = { mat: 'paint', tint: '#424d52' },
  lamp: Paint = { mat: 'glow', tint: '#fff1d2' }
const H = 7.94
const levels = [0.29, 1.14, 1.88, 2.69, 3.55, 4.42, 5.27, 6.13, 6.86, 7.73]
const south = new Face([0, 0, 0], [0, -1, 0])

// A double gasket and the smaller extrusion on the opening light catch the sun separately.
function sash(w: number, h: number) {
  const p = new Part(),
    m = p.m
  for (const x of [0, w - 0.068]) south.block(m, x, 0, x + 0.068, h, -0.024, 0.048, frame)
  for (const z of [0, h - 0.065]) south.block(m, 0.068, z, w - 0.068, z + 0.065, -0.024, 0.048, frame)
  for (const x of [0.067, w - 0.087]) south.block(m, x, 0.061, x + 0.02, h - 0.062, 0.005, 0.028, gasket)
  for (const z of [0.064, h - 0.085]) south.block(m, 0.084, z, w - 0.084, z + 0.021, 0.01, 0.031, gasket)
  for (const x of [0.15, w - 0.19]) south.block(m, x, -0.024, x + 0.044, 0.022, 0.031, 0.087, gasket)
  south.block(m, 0.07, 0.009, w - 0.07, 0.023, 0.047, 0.058, cap)
  return p
}

function screen(p: Part, f: Face, w: number, n: number, fine: boolean, entrance = false) {
  const m = p.m,
    d = w / n
  if (!fine) {
    f.panel(m, 0, 0, w, H, 0, grey)
    for (const z of levels) f.panel(m, 0, z, w, z + 0.066, 0.03, frame)
    for (let i = 0; i <= n; i++) f.panel(m, d * i - 0.032, 0.29, d * i + 0.032, H, 0.05, frame)
    return
  }
  const light = sash(d / 2 - 0.048, 0.658),
    left = entrance ? 2 * d : w,
    right = entrance ? 4 * d : w
  const spans = entrance
    ? [
        [0, left],
        [right, w],
      ]
    : [[0, w]]
  for (const [a, b] of spans) {
    f.block(m, a, -0.08, b, 0.29, -0.23, 0.043, stone)
    for (let u = a + d / 2; u < b - 0.1; u += d / 2) f.panel(m, u - 0.008, 0, u + 0.008, 0.285, 0.047, inner)
    f.block(m, a, 0.27, b, 0.307, -0.06, 0.081, pewter)
    f.panel(p.clear, a, 0.29, b, 2.69, 0, 'plain')
  }
  f.panel(p.clear, 0, 2.69, w, 7.73, 0, 'plain')
  for (let i = 0; i <= n; i++) {
    const u = i * d,
      z = entrance && i === 3 ? 2.69 : 0.29
    f.block(m, u - 0.033, z, u + 0.033, 7.76, -0.133, 0.027, frame)
    f.block(m, u - 0.021, z, u + 0.021, 7.76, 0.025, 0.051, cap)
    if (i === n) continue
    for (const z0 of [1.14, 6.13]) {
      if (z0 < 2 && entrance && (i === 2 || i === 3)) continue
      for (let j = 0; j < 2; j++) {
        const a = u + (d * j) / 2
        if ((i === 0 && j === 0) || (i === n - 1 && j === 1) || (!entrance && i < 2 && z0 < 2)) continue
        p.on(f, light, a + 0.024, z0 + 0.041, 0.054)
      }
    }
  }
  for (const z of levels)
    for (const [a, b] of z < 2.6 ? spans : [[0, w]]) {
      f.block(m, a, z - 0.031, b, z + 0.031, -0.102, 0.067, frame)
      f.block(m, a, z + 0.017, b, z + 0.031, 0.066, 0.079, cap)
      f.panel(m, a, z - 0.044, b, z - 0.03, 0.025, gasket)
    }
  f.block(m, 0, 7.76, w, H, -0.15, 0.011, pewter)
  f.block(m, -0.047, H - 0.055, w + 0.047, H + 0.02, -0.24, 0.103, cap)
  for (const [a, b] of spans) p.stain('ledge', f, a, 0, b, 0.283, 0.55, 0.051)
}

function doors(p: Part) {
  const m = p.m,
    f = south
  // A three-leaf revolving door, concentric sill, two curved fixed glass wings and a pair
  // of full-height escape doors. Its collision follows the outer curve, not the canopy.
  const c = 8.33,
    r = 1.18
  function arc(a: number, b: number, z: number, radius: number, n: number): V3[] {
    return Array.from({ length: n + 1 }, (_, i) => [
      c + radius * Math.cos(a + ((b - a) * i) / n),
      radius * Math.sin(a + ((b - a) * i) / n),
      z,
    ])
  }
  for (const s of [-1, 1]) {
    const x = c + s * 1.965
    for (const t of [-1, 1]) {
      f.block(m, x + t * 0.718 - 0.047, 0, x + t * 0.718 + 0.047, 2.68, -0.22, 0.13, frame)
      f.block(m, x + t * 0.622 - 0.031, 0, x + t * 0.622 + 0.031, 2.48, -0.07, 0.024, frame)
    }
    for (const z of [0.018, 2.39]) f.block(m, x - 0.62, z, x + 0.62, z + 0.085, -0.052, 0.04, frame)
    f.panel(p.clear, x - 0.62, 0.09, x + 0.62, 2.43, -0.028, 'plain')
    f.block(m, x - 0.72, 2.49, x + 0.72, 2.662, -0.16, 0.11, frame)
    f.block(m, x - 0.6, 0.95, x + 0.6, 0.986, -0.006, 0.028, cap)
    const k = x - s * 0.49
    tube(
      m,
      [
        [k, 0.02, 0.76],
        [k, -0.125, 0.76],
        [k, -0.125, 1.28],
        [k, 0.02, 1.28],
      ],
      0.019,
      9,
      pewter,
      true,
    )
    for (let i = 0; i < 9; i++) f.panel(m, x - 0.54 + i * 0.128, 1.44, x - 0.48 + i * 0.128, 1.465, 0.004, stone)
    const a = (s < 0 ? Math.PI : 0) - 0.91,
      b = a + 1.82
    const path = arc(a, b, 0, r, 18)
    for (let i = 0; i < 18; i++) {
      const [x0, y0] = path[i],
        [x1, y1] = path[i + 1]
      p.clear.face(
        [
          [x0, y0, 0.06],
          [x1, y1, 0.06],
          [x1, y1, 2.41],
          [x0, y0, 2.41],
        ],
        'plain',
      )
      if (i % 6 === 0 || i === 17) box(m, [x0, y0, 0.02], 0.041, 0.041, 2.42, 0, frame)
    }
    for (const z of [0.075, 0.99, 2.37]) tube(m, arc(a, b, z, r, 22), z === 0.99 ? 0.015 : 0.048, 7, cap, true)
  }
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 - 0.2,
      t = new Face([c, 0, 0], [Math.sin(a), -Math.cos(a), 0])
    t.panel(p.clear, 0, 0.07, 1.14, 2.39, 0, 'plain')
    t.block(m, 1.085, 0.06, 1.14, 2.38, -0.027, 0.03, frame)
    for (const z of [0.056, 0.96, 2.31]) t.block(m, 0.04, z, 1.13, z + 0.056, -0.045, 0.045, frame)
  }
  lathe(
    m,
    [c, 0, 0.01],
    [
      [0, 0],
      [1.24, 0],
      [1.24, 0.012],
      [1.16, 0.019],
      [0, 0.019],
    ],
    48,
    cap,
  )
  lathe(
    m,
    [c, 0, 0.025],
    [
      [0, 0],
      [1.14, 0],
      [1.14, 0.005],
      [0, 0.005],
    ],
    42,
    gasket,
  )
  tube(
    m,
    [
      [c, 0, 0.015],
      [c, 0, 2.42],
    ],
    0.08,
    14,
    frame,
  )
  lathe(
    m,
    [c, 0, 2.36],
    [
      [0, 0],
      [1.17, 0],
      [1.23, 0.05],
      [1.23, 0.25],
      [0, 0.25],
    ],
    48,
    frame,
  )
  const curve = arc(-Math.PI, 0, -0.05, 1.17, 14)
  for (let i = 0; i < 14; i++) {
    const [x, y, z] = curve[i],
      [X, Y] = curve[i + 1]
    p.hit.face([curve[i], curve[i + 1], [X, Y, 2.52], [x, y, 2.52]])
  }
  // Thin perimeter beam and laminated cover in the recent photograph.
  box(m, [c, -0.97, 2.62], 5.65, 2.05, 0.075, 0, frame, true)
  box(m, [c, -1.98, 2.54], 5.69, 0.105, 0.17, 0, frame, true)
  for (const x of [c - 2.78, c - 1.23, c + 1.23, c + 2.78]) box(m, [x, -0.96, 2.51], 0.092, 2, 0.15, 0, frame, true)
  for (const x of [c - 2.02, c + 2.02]) box(m, [x, -0.98, 2.606], 0.49, 0.092, 0.017, 0, lamp, true)
}

function bookcase(seed: number) {
  const p = new Part(),
    m = p.m,
    r = random(seed)
  const colours = ['#995345', '#ae7958', '#647977', '#827965', '#484f5e', '#514043', '#c5b794', '#71786b', '#836759']
  box(m, [0, 0.15, 0], 2.65, 0.09, 2.03, 0, inner)
  for (let i = 0; i < 4; i++) box(m, [-1.32 + 0.88 * i, 0, 0], 0.035, 0.39, 2.06, 0, oak)
  for (let i = 0; i <= 5; i++) {
    const z = 0.07 + i * 0.39
    box(m, [0, 0, z], 2.68, 0.4, 0.037, 0, oak)
    if (i === 5) continue
    for (let j = 0; j < 3; j++) {
      const start = -1.3 + 0.88 * j
      box(m, [start + 0.42, -0.068, z + 0.035], 0.84, 0.182, 0.205, 0, gasket)
      for (let x = start; x < start + 0.76;) {
        const w = r.range(0.038, 0.085),
          h = r.range(0.22, 0.348)
        // Only the spine and its label face the glass, with the recess behind the run closed once.
        south.panel(m, x, z + 0.036, x + w - 0.004, z + 0.036 + h, 0.173, { mat: 'paint', tint: r.pick(colours) })
        if (r.chance(0.77)) south.panel(m, x + 0.15 * w, z + 0.082, x + 0.85 * w, z + 0.117, 0.178, plaster)
        x += w
      }
    }
  }
  return p
}

function gallery(p: Part) {
  const m = p.m
  // There is a full storey of air between the curtain wall and the white fascia.
  box(m, [8.33, 13.39, -0.07], 16.62, 26.75, 0.099, 0, { mat: 'paving', tint: '#767370' })
  box(m, [8.33, 13.39, 7.65], 16.66, 26.78, 0.24, 0, { mat: 'plain', tint: '#969792' }, true)
  box(m, [9.7, 14.95, 2.75], 13.9, 23.62, 0.8, 0, plaster, true)
  box(m, [9.7, 14.95, 3.56], 13.91, 23.63, 0.045, 0, inner)
  for (const [f, w] of [
    [new Face([2.75, 3.14, 0], [0, -1, 0]), 13.9],
    [new Face([2.75, 26.76, 0], [-1, 0, 0]), 23.62],
  ] as const) {
    f.block(m, 0, 3.51, w, 3.59, -0.09, 0.025, frame)
    f.panel(p.clear, 0, 3.59, w, 4.61, 0.013, 'plain')
    f.block(m, 0, 4.58, w, 4.63, -0.04, 0.04, pewter)
    const n = Math.ceil(w / 1.39)
    for (let i = 0; i <= n; i++) {
      const x = (i * w) / n
      f.block(m, x - 0.017, 3.56, x + 0.017, 4.6, -0.021, 0.025, cap)
      if (i < n) f.panel(m, x, 2.76, x + 0.009, 3.52, 0.012, inner)
    }
    for (let x = 2; x < w; x += 4) for (let i = 0; i < 5; i++) f.panel(m, x + i * 0.29, 3.03, x + 0.21 + i * 0.29, 3.09, 0.013, frame)
  }
  const shade = new Part()
  lathe(
    shade.m,
    [0, 0, 0],
    [
      [0, 0],
      [0.19, 0],
      [0.19, 0.08],
      [0.155, 0.24],
      [0.06, 0.3],
      [0.025, 0.34],
      [0.025, 1.71],
    ],
    12,
    pewter,
  )
  lathe(
    shade.m,
    [0, 0, -0.018],
    [
      [0, 0],
      [0.158, 0],
      [0.16, 0.022],
    ],
    12,
    lamp,
  )
  for (let y = 2; y < 26; y += 4.4) for (let x = 1.8; x < 16; x += 4.3) p.put(shade, [x, y, 5.97])
  const stacks = [bookcase(24), bookcase(83)]
  for (let i = 0; i < 6; i++) for (const z of [0.027, 3.61]) p.put(stacks[i % 2], [6.76, 7.74 + i * 3.08, z], -Math.PI / 2)
  for (let i = 0; i < 3; i++) p.put(stacks[i % 2], [8.95 + i * 2.68, 7.8, 3.61])
  for (let x = 3.12; x < 16; x += 6.4)
    for (let y = 3.6; y < 26; y += 5.95) {
      tube(
        m,
        [
          [x, y, 0.025],
          [x, y, 7.71],
        ],
        0.183,
        12,
        stone,
      )
      box(m, [x, y, 7.42], 0.55, 0.55, 0.23, 0, plaster, true)
    }
  // Circulation counter, guides and desk surfaces seen through the corner.
  box(m, [6.7, 5.76, 0.025], 5.35, 0.86, 0.98, 0, oak)
  box(m, [6.7, 5.76, 1.005], 5.53, 0.99, 0.066, 0, plaster)
  for (const x of [5.36, 7.21, 8.35]) {
    box(m, [x, 5.79, 1.06], 0.067, 0.07, 0.27, 0, frame)
    box(m, [x, 5.79, 1.25], 0.55, 0.061, 0.33, 0, frame)
  }
  for (let y = 9; y < 25; y += 3) {
    box(m, [2.16, y, 0.03], 0.73, 2.46, 0.68, 0, oak)
    box(m, [2.16, y, 0.71], 0.9, 2.58, 0.05, 0, plaster)
  }
}

export function lobby(p: Part, fine: boolean) {
  const m = p.m
  screen(p, south, 16.66, 6, fine, true)
  screen(p, new Face([0, 26.78, 0], [-1, 0, 0]), 26.78, 10, fine)
  screen(p, new Face([16.66, 0, 0], [1, 0, 0]), 4.06, 2, fine)
  box(p.hit, [8.33, 13.39, -4], 16.66, 26.78, 11.94)
  box(m, [8.33, 13.39, -4], 16.65, 26.77, 3.975, 0, inner)
  box(m, [8.33, 13.39, 7.755], 16.66, 26.78, 0.155, 0, { mat: 'roof-flat', tint: '#cdc9b9' })
  if (fine) {
    gallery(p)
    doors(p)
    // The small notices on the lower glass have no names or lettering.
    for (const [x, w, h] of [
      [4.92, 0.76, 0.49],
      [6.02, 0.29, 0.41],
      [10.34, 0.32, 0.4],
      [11.74, 0.46, 0.32],
    ]) {
      const z = 1.56,
        d = x > 5.55 && x < 11.1 ? -0.04 : -0.018
      south.panel(m, x - w / 2, z - h / 2, x + w / 2, z + h / 2, d, { mat: 'paint', tint: '#b6c6bd' })
      south.panel(m, x - w * 0.42, z + h * 0.22, x + w * 0.21, z + h * 0.31, d + 0.004, grey)
      for (let j = 0; j < 4; j++)
        south.panel(m, x - w * 0.42, z - h * (0.015 + 0.084 * j), x + w * (j === 3 ? 0.18 : 0.4), z - h * (0.084 * j), d + 0.005, cap)
    }
    // Narrow second skin behind the entrance, with a clear passage past the desk.
    for (const [a, b] of [
      [0.85, 5.02],
      [11.58, 15.92],
    ]) {
      const front = new Face([a, 3.98, 0], [0, -1, 0])
      front.panel(p.clear, 0, 0.03, b - a, 2.73, 0, 'plain')
      for (let i = 0; i < 4; i++) {
        const u = ((b - a) * i) / 3
        front.block(m, u - 0.024, 0.03, u + 0.024, 2.73, -0.032, 0.04, frame)
      }
      for (const z of [0.06, 2.28, 2.67]) front.block(m, 0, z, b - a, z + 0.052, -0.04, 0.04, frame)
    }
    // Interior partition behind the mezzanine and a run of desk-edge ventilation slots.
    box(m, [16.58, 15.41, 0], 0.14, 22.64, 7.7, 0, { mat: 'plaster', tint: '#8f9187' })
    for (let i = 0; i < 23; i++) south.panel(m, 4.14 + i * 0.22, 0.15, 4.15 + i * 0.22, 0.95, -5.321, inner)
    for (const y of [5.34, 21.42]) {
      tube(
        m,
        [
          [-0.27, y, 0.23],
          [-0.16, y, 0.32],
          [-0.16, y, 7.91],
          [-0.03, y, 7.91],
        ],
        0.065,
        10,
        cap,
        true,
      )
      for (const z of [0.6, 2.63, 4.54, 6.64]) box(m, [-0.11, y, z], 0.25, 0.16, 0.037, 0, pewter)
    }
    for (const [x, y] of [
      [2.3, 3],
      [2.3, 7.1],
      [2.3, 12.4],
      [8.3, 2.5],
      [13.7, 2.5],
    ]) {
      box(m, [x, y, 7.89], 1.22, 1.26, 0.19, 0, pewter)
      box(m, [x, y, 8.08], 1.07, 1.1, 0.07, 0, plaster)
    }
  }
  // The bridge spans the whole alley. Only the upper floor touches the reading room.
  for (const z of [3.04, 6.31]) {
    box(m, [-3.575, 25.775, z], 7.19, 2.04, 0.17, 0, frame, true)
    box(m, [-3.575, 25.775, z + 0.04], 7.22, 2.1, 0.105, 0, cap, true)
  }
  for (const y of [24.77, 26.78]) {
    const f = new Face([y < 25 ? -7.15 : 0, y, 0], [0, y < 25 ? -1 : 1, 0])
    f.panel(fine ? p.clear : m, 0, 3.19, 7.15, 6.33, 0, grey)
    for (let i = 0; i <= 5; i++) f.block(m, 1.43 * i - 0.034, 3.19, 1.43 * i + 0.034, 6.32, -0.13, 0.05, frame)
    for (const z of [3.45, 4.17, 5.96]) f.block(m, 0, z, 7.15, z + 0.061, -0.09, 0.04, frame)
  }
  box(p.hit, [-3.575, 25.775, 3.04], 7.15, 2.01, 3.44, 0, undefined, true)
}
