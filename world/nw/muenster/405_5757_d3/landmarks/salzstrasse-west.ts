// Salzstraße 56. The laser model blends the two dormers and open gable into a high,
// almost flat roof front. Keep its ridge and party lines but fit the street eave
// against the paired side windows in the Commons elevation.
import { front, holeOf, mould, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, lathe, prism, sweep, tube } from '../../../../../kit/shapes.ts'

// The small pale glazed units have close-set joints like the kit’s 20 × 10 cm clinker.
const white: Paint = { mat: 'paving-red', tint: '#e7e5e0' },
  stone: Paint = { mat: 'stone', tint: '#d6cbbd' },
  trim: Paint = { mat: 'stone', tint: '#e0d6c7' },
  frame: Paint = { mat: 'metal', tint: '#393435' },
  zinc: Paint = { mat: 'metal', tint: '#5c6061' },
  slates: Paint = { mat: 'roof-slate', tint: '#444848' },
  tile: Paint = { mat: 'roof-tile', tint: '#894e38' }
const W = Math.hypot(9.52, 3.27),
  C = W / 2,
  EAVE = 13.1,
  RIDGE = 79.79 - 61.75
const f = front()

function opening(
  fine: boolean,
  w: number,
  h: number,
  arch = 0,
  display = false,
  sashes = 1,
  recess = 0.14,
): (u: number, v: number) => Opening {
  const part = stoneWindow(
    {
      w,
      h,
      arch,
      sashes,
      deep: display ? 0.17 : recess,
      sill: 0,
      trim: display ? frame : trim,
      surround: display ? 0 : 0.078,
      proud: recess < 0.1 ? 0.025 : 0.06,
      transom: 0,
      bars: [1, 1],
      frame: '#322e2d',
      fw: display ? 0.075 : 0.055,
      room: display ? 'dark' : 'office',
    },
    fine,
  )
  return (u, v) => ({ u, v, part, ring: holeOf(w, h, arch) })
}

function ledge(p: Part, left: number, right: number, z: number, reach: number) {
  mould(
    p.m,
    f,
    [
      [left, z],
      [right, z],
    ],
    [
      [0, -0.12],
      [reach * 0.53, -0.12],
      [reach * 0.6, -0.08],
      [reach * 0.6, -0.03],
      [reach, 0],
      [reach, 0.05],
      [0, 0.06],
    ],
    trim,
  )
  p.stain('ledge', f, left, z - 0.45, right, z - 0.13, 0.7)
}

// The two outer bays have a pair of tall lower windows, semicircular fanlights,
// then two segmental lights with four small clerestory panes above.
function facade(p: Part, fine: boolean) {
  const m = p.m,
    lower = opening(fine, 0.86, 1.91),
    fan = opening(fine, 0.86, 0.67, 0.43),
    upper = opening(fine, 0.86, 1.92, 0.17),
    top = opening(fine, 0.36, 0.78, 0.08),
    list: Opening[] = [],
    shop = opening(fine, 2.24, 2.84, 0, true),
    door = opening(fine, 2.18, 2.84, 0, true, 2),
    light = opening(fine, 2.24, 0.76, 0, true)
  for (const x of [1.32, C - 1.22, C + 1.22, W - 1.32]) {
    list.push((Math.abs(x - C) < 2 ? door : shop)(x, 0.035), light(x, 3.02))
  }
  for (const x of [1.79, W - 1.79]) {
    for (const dx of [-0.526, 0.526]) {
      list.push(lower(x + dx, 5.39), fan(x + dx, 7.48), upper(x + dx, 9.73))
      for (const k of [-0.26, 0.26]) list.push(top(x + dx + k, 11.82))
    }
  }
  wall(p, [0, 0], [W, 0], -0.58, EAVE, white, list, fine)
  f.block(m, 0, 3.82, W, 4.52, 0, 0.065, stone)
  f.block(m, 0, 2.88, W, 3, 0, 0.18, frame)
  if (!fine) return
  for (const x of [0.1, C - 2.46, C, C + 2.46, W - 0.1]) {
    f.block(m, x - 0.082, -0.3, x + 0.082, 3.87, 0, 0.045, frame)
    f.block(m, x - 0.056, 0.03, x + 0.056, 3.84, 0.045, 0.072, zinc)
  }
  for (const x of [C - 1.22, C + 1.22]) {
    for (const s of [-1, 1]) {
      const u = x + s * 0.14
      tube(
        m,
        [
          [u, 0.14, 0.82],
          [u, 0.02, 0.82],
          [u, 0.02, 1.42],
          [u, 0.14, 1.42],
        ],
        0.021,
        8,
        zinc,
      )
    }
    f.block(m, x - 1.1, 0.04, x + 1.1, 0.16, -0.17, -0.135, frame)
  }
  // Slim over-door fascia, below the glazed transom.
  f.block(m, 0.3, 2.93, W - 0.3, 2.98, 0, 0.45, frame)
  for (const u of [0.52, C - 2.38, C, C + 2.38, W - 0.52]) f.block(m, u - 0.04, 2.84, u + 0.04, 3.01, 0.04, 0.53, frame)
  // Metal rails carry the raised lettering in front of the projecting mullion.
  for (const z of [3.28, 3.49]) {
    f.block(m, C - 2.05, z, C + 2.05, z + 0.036, 0.175, 0.242, frame)
    for (const x of [C - 2.46, C, C + 2.46]) f.block(m, x - 0.042, z - 0.011, x + 0.042, z + 0.046, 0.05, 0.22, frame)
    f.block(m, C - 2.46, z, C + 2.46, z + 0.037, 0.141, 0.177, frame)
  }
  p.signs.push(
    { text: 'Bücherhaus', kind: 'letters', at: [C, -0.245, 3.405], bearing: 180, w: 4.05, h: 0.44, fg: '#e6e2d9' },
    { text: '56', kind: 'number', at: [C + 2.46, -0.08, 2.12], bearing: 180, w: 0.155, h: 0.18 },
  )
  ledge(p, 0, W, 4.53, 0.17)
  ledge(p, 0, W, 13.04, 0.26)
  // Narrow cut-stone lattice over the glazed white brick infill.
  for (const x of [1.79, W - 1.79]) {
    for (const dx of [-0.526, 0.526]) {
      const eyebrow: V2[] = []
      for (let i = 0; i <= 14; i++) {
        const a = Math.PI * (1 - i / 14)
        eyebrow.push([x + dx + 0.526 * Math.cos(a), 7.72 + 0.526 * Math.sin(a)])
      }
      mould(
        m,
        f,
        eyebrow,
        [
          [0, -0.015],
          [0.081, -0.015],
          [0.098, 0.013],
          [0.057, 0.042],
          [0, 0.042],
        ],
        trim,
      )
    }
    for (const dx of [-1.12, 1.12]) f.block(m, x + dx - 0.104, 4.59, x + dx + 0.104, 12.84, 0, 0.062, stone)
    for (const dx of [-1.447, 1.447])
      for (let i = 0; i < 8; i++) {
        const z = 5.28 + i * 1.003
        f.block(m, x + dx - 0.244, z, x + dx + 0.244, z + 0.13, 0, 0.03, stone)
      }
    for (const z of [5.33, 9.67, 12.77]) ledge(p, x - 1.17, x + 1.17, z, 0.131)
    for (const [z, h] of [
      [4.64, 0.52],
      [8.65, 0.78],
    ]) {
      const n = z === 4.64 ? 1 : 2
      for (let j = 0; j < n; j++) {
        const a = x - 1.01 + (j * 2.02) / n,
          b = a + 2.02 / n - 0.015
        f.block(m, a, z, b, z + h, 0, 0.058, stone)
        f.block(m, a + 0.077, z + 0.064, b - 0.077, z + h - 0.064, 0.058, 0.087, trim)
        f.panel(m, a + 0.117, z + 0.103, b - 0.117, z + h - 0.103, 0.09, stone)
      }
    }
  }
  for (const u of [0.112, 3.48, W - 3.48, W - 0.112]) {
    f.block(m, u - 0.102, 4.49, u + 0.102, 12.96, 0, 0.102, stone)
    for (const z of [4.57, 5.43, 8.58, 9.43, 12.62]) ledge(p, u - 0.16, u + 0.16, z, 0.175)
  }
  for (let i = 0; i < 76; i++) f.block(m, (i * W) / 76 + 0.024, 12.822, (i * W) / 76 + 0.094, 12.921, 0, 0.127, stone)
  tube(
    m,
    [
      [0.045, -0.145, -0.12],
      [0.045, -0.145, 12.76],
      [0.045, -0.22, 13.14],
    ],
    0.046,
    8,
    zinc,
  )
  for (const z of [1.3, 4.23, 7.2, 10.6])
    lathe(
      m,
      [0.045, -0.145, z],
      [
        [0.055, 0],
        [0.055, 0.052],
      ],
      8,
      zinc,
    )
  p.stain('damp', f, 0, 0.12, 0.19, 2.1, 0.52)
}

function oriel(p: Part, fine: boolean) {
  const m = p.m,
    path: V2[] = [
      [C - 1.09, 0],
      [C - 0.59, -0.6],
      [C + 0.59, -0.6],
      [C + 1.09, 0],
    ],
    cheek = opening(fine, 0.365, 1.9),
    fan = opening(fine, 0.392, 0.78, 0.08)
  wall(
    p,
    path[1],
    path[2],
    4.56,
    13.08,
    stone,
    [
      opening(fine, 0.9, 1.91)(0.59, 5.39),
      opening(fine, 0.9, 0.67, 0.45)(0.59, 7.48),
      opening(fine, 0.9, 1.92, 0.17)(0.59, 9.73),
      fan(0.333, 11.82),
      fan(0.847, 11.82),
    ],
    fine,
  )
  for (const i of [0, 2]) {
    const face = wall(p, path[i], path[i + 1], 4.56, 13.08, stone, [cheek(0.39, 5.39), cheek(0.39, 9.73)], fine)
    if (fine) for (const z of [4.76, 7.5, 8.91, 11.81]) face.block(m, 0.135, z, 0.645, z + 0.58, 0, 0.058, trim)
  }
  for (let i = 0; i < 3; i++) {
    const a = path[i],
      b = path[i + 1]
    m.face(
      [
        [...a, 4.56],
        [C, 0, 3.94],
        [...b, 4.56],
      ],
      stone,
    )
    m.face(
      [
        [...a, 13.08],
        [...b, 13.08],
        [C, 0.07, 13.49],
      ],
      slates,
    )
  }
  for (const z of [4.56, 5.34, 8.56, 9.65, 13.04])
    sweep(
      m,
      path,
      [
        [0, -0.105],
        [0.053, -0.08],
        [0.053, -0.023],
        [0.115, 0],
        [0.115, 0.05],
        [0, 0.08],
      ],
      z,
      trim,
    )
  if (fine) {
    for (const z of [4.76, 8.91]) {
      f.block(m, C - 0.51, z, C + 0.51, z + 0.52, 0.599, 0.655, trim)
      f.block(m, C - 0.47, z + 0.045, C + 0.47, z + 0.475, 0.652, 0.684, stone)
    }
    for (const x of [-0.54, 0.54])
      for (const z of [5.44, 9.76])
        lathe(
          m,
          [C + x, -0.646, z],
          [
            [0.066, 0],
            [0.066, 0.084],
            [0.034, 0.112],
            [0.034, 2.72],
            [0.06, 2.79],
            [0.06, 2.84],
          ],
          8,
          trim,
        )
  }
}

function dormer(fine: boolean) {
  const p = new Part(),
    m = p.m,
    red: Paint = { mat: 'paint', tint: '#774439' },
    light = opening(fine, 0.5, 1.22, 0, false, 1, 0.065),
    half = 0.75
  wall(p, [-half, 0], [half, 0], -0.15, 1.46, red, [light(0.409, 0.08), light(1.091, 0.08)], fine)
  for (const s of [-1, 1]) {
    const q: V3[] = [
      [s * half, 0, -0.15],
      [s * half, 1.69, 1.46],
      [s * half, 0, 1.46],
    ]
    m.face(s > 0 ? q : q.reverse(), slates)
  }
  f.block(m, -0.82, 1.43, 0.82, 1.54, -1.7, 0.1, red)
  const tip: V3 = [0, 0.12, 2.17],
    a: V3 = [-0.86, -0.14, 1.54],
    b: V3 = [0.86, -0.14, 1.54],
    c: V3 = [0.86, 1.76, 1.54],
    d: V3 = [-0.86, 1.76, 1.54],
    e: V3 = [0, 2.21, 2.17]
  m.face([a, b, tip], slates)
  // The roof is seen almost edge-on from across the lane. Close the soffit
  // under the slate hip and keep the ridge ball attached against the sky.
  m.face([tip, b, a], slates)
  f.block(m, -0.86, 1.506, 0.86, 1.548, -1.76, 0.14, slates)
  m.face([b, c, e, tip], slates)
  m.face([d, a, tip, e], slates)
  if (fine) {
    lathe(
      m,
      tip,
      [
        [0.09, -0.03],
        [0.025, 0.07],
        [0.027, 0.16],
        [0.056, 0.2],
        [0.045, 0.24],
        [0, 0.26],
      ],
      8,
      zinc,
    )
    for (const x of [-0.341, 0.341]) {
      f.block(m, x - 0.24, 0.91, x + 0.24, 0.972, -0.065, -0.028, frame)
      for (const k of [-0.085, 0.085]) f.block(m, x + k - 0.015, 0.96, x + k + 0.015, 1.29, -0.065, -0.04, frame)
    }
  }
  return p
}

function gable(p: Part, fine: boolean) {
  const m = p.m,
    g = new Face([C, -0.045, 0], [0, -1, 0]),
    win = opening(fine, 0.46, 0.73, 0, false, 1, 0.055),
    light = opening(fine, 0.46, 0.32, 0, false, 1, 0.055),
    panes = [win(0.57, 13.63), win(1.23, 13.63), light(0.57, 14.55), light(1.23, 14.55)]
  wall(p, [C - 0.9, -0.045], [C + 0.9, -0.045], 13.06, 15.25, stone, panes, fine)
  for (const s of [-1, 1]) {
    const a = g.at(s * 0.9, 13.08),
      b = g.at(s * 1.76, 13.08),
      c = g.at(s * 0.9, 14.76),
      back = g.at(s * 0.9, 15.25, -2.36),
      top = g.at(s * 0.9, 15.25)
    m.face(s > 0 ? [a, b, c] : [a, c, b], white)
    m.face(s > 0 ? [a, back, top] : [a, top, back], tile)
    m.face(s > 0 ? [b, back, c] : [b, c, back], tile)
    const r = [g.at(0, 16.56), top, back, g.at(0, 16.56, -3.65)]
    m.face(s > 0 ? r : r.reverse(), slates)
    const l: V2[] = [
      [s * 0.9, 14.76],
      [s * 1.76, 13.08],
    ]
    mould(
      m,
      g,
      s > 0 ? l : l.reverse(),
      [
        [0, -0.046],
        [0.11, -0.04],
        [0.11, 0.042],
        [-0.08, 0.055],
      ],
      stone,
    )
    // Two openwork shoulders either side of the central finial.
    for (const j of [0, 1]) {
      const x = 0.86 * j,
        z = 17.56 - 1.42 * j
      const path: V2[] = []
      for (let i = 0; i <= 8; i++) {
        const t = i / 8
        path.push([s * (x + 0.86 * t), z - 1.42 * t - 0.24 * Math.sin(t * Math.PI)])
      }
      mould(
        m,
        g,
        s > 0 ? path : path.reverse(),
        [
          [-0.15, -0.115],
          [0.15, -0.115],
          [0.15, 0.048],
          [0.19, 0.075],
          [0.19, 0.12],
          [-0.15, 0.12],
          [-0.15, -0.115],
        ],
        trim,
      )
      if (fine) {
        const post = s * (x + 0.43)
        g.block(m, post - 0.037, z - 2.12, post + 0.037, z - 0.96, -0.07, 0.049, trim)
        for (const k of [0, 1]) {
          const arch: V2[] = []
          for (let i = 0; i <= 8; i++) {
            const a = Math.PI * (1 - i / 8)
            arch.push([s * (x + 0.215 + 0.43 * k + 0.19 * Math.cos(a)), z - 1.46 - 0.49 * k + 0.38 * Math.sin(a)])
          }
          mould(
            m,
            g,
            s > 0 ? arch : arch.reverse(),
            [
              [-0.08, -0.03],
              [0.05, -0.03],
              [0.05, 0.043],
              [-0.08, 0.043],
            ],
            trim,
          )
        }
      }
    }
  }
  m.face([g.at(-0.9, 15.25), g.at(0.9, 15.25), g.at(0, 16.56)], stone)
  for (const i of [-2, -1, 0, 1, 2]) {
    const x = i * 0.86,
      z = 17.56 - 1.42 * Math.abs(i),
      bottom = i === 0 ? 15.21 : Math.abs(i) === 1 ? 13.08 : 12.9
    g.block(m, x - 0.086, bottom, x + 0.086, z + 0.12, -0.16, 0.135, stone)
    g.block(m, x - 0.148, z + 0.065, x + 0.148, z + 0.175, -0.176, 0.18, trim)
    lathe(
      m,
      [C + x, -0.157, z + 0.17],
      [
        [0.092, 0],
        [0.078, 0.12],
        [0.044, 0.34],
        [0.089, 0.393],
        [0.079, 0.439],
        [0.032, 0.476],
        [0, 0.566],
      ],
      fine ? 8 : 4,
      trim,
    )
  }
  if (fine) {
    for (const x of [-0.78, 0, 0.78]) g.block(m, x - 0.078, 13.47, x + 0.078, 15.11, 0, 0.092, trim)
    mould(
      m,
      g,
      [
        [-0.91, 15.14],
        [0, 16.55],
        [0.91, 15.14],
      ],
      [
        [0, -0.05],
        [0.16, -0.05],
        [0.16, 0.062],
        [-0.04, 0.062],
      ],
      trim,
    )
    g.block(m, -0.98, 15.05, 0.98, 15.16, 0, 0.141, trim)
    g.block(m, -0.99, 13.49, 0.99, 13.59, 0, 0.15, trim)
  }
}

// Plan and rear roof vertices in survey coordinates. The ridge is nearly parallel
// to the street. The bright rectangular lights in the aerial run along the slope.
function house(p: Part, fine: boolean) {
  const m = p.m,
    local = (x: number, y: number): V2 => [((96.06 - x) * 9.52 + (y - 232.3) * 3.27) / W, ((96.06 - x) * 3.27 + (232.3 - y) * 9.52) / W],
    east: V3 = [...local(94.44, 227.69), RIDGE],
    west: V3 = [...local(84.95, 230.95), RIDGE],
    edges: V3[] = [
      [W, 0, EAVE],
      west,
      [...local(83.15, 225.72), 17.06],
      [...local(84.94, 224.76), 17],
      [...local(82.2, 216.64), 15.47],
      [...local(88.45, 214.36), 15.45],
      [...local(87.96, 214.13), 15.38],
      [...local(87.01, 211.56), 14.89],
      [...local(88.75, 211.03), 14.91],
      [...local(89.21, 212.8), 15.23],
      east,
      [0, 0, EAVE],
    ]
  prism(
    p.hit,
    edges.map(([x, y]) => [x, y]),
    -0.6,
    EAVE,
  )
  for (let i = 0; i + 1 < edges.length; i++) {
    const a = edges[i],
      b = edges[i + 1]
    if (i === 4) {
      const win = opening(fine, 1.14, 1.57),
        list: Opening[] = []
      for (const z of [1.32, 5.8, 10.03]) for (const x of [1.22, 3.33, 5.44]) list.push(win(x, z))
      wall(p, [a[0], a[1]], [b[0], b[1]], -0.6, 15.47, stone, list, fine)
    } else m.face([[a[0], a[1], -0.6], [b[0], b[1], -0.6], b, a], stone)
  }
  m.face([[0, 0, EAVE], [W, 0, EAVE], west, east], tile)
  m.face(edges.slice(1, -1), { mat: 'roof-flat', tint: '#797975' })
  const hip = dormer(fine)
  for (const x of [1.8, W - 1.8]) p.put(hip, [x, 0.23, EAVE + 0.3])
  if (fine)
    tube(
      m,
      [
        [0.025, -0.18, 13.17],
        [W - 0.025, -0.18, 13.17],
      ],
      0.076,
      9,
      zinc,
    )
  // Narrow roof lantern over the back shop.
  const pane = (s: number, y: number): V3 => [C + s * 1.46, y, RIDGE - (y - 4.9) * 0.181 + 0.21 + 0.46 * (1 - Math.abs(s))]
  for (const s of [-1, 1]) {
    const r = [pane(0, 9), pane(s, 9), pane(s, 16.2), pane(0, 16.2)]
    m.face(s > 0 ? r : r.reverse(), { mat: 'metal', tint: '#446064' })
    const end = [pane(s, 9), pane(s, 16.2)]
    const side = [
      ...end,
      ...end
        .slice()
        .reverse()
        .map(([x, y, z]): V3 => [x, y, z - 0.43]),
    ]
    m.face(s > 0 ? side.reverse() : side, stone)
    if (fine)
      for (let i = 0; i <= 8; i++) {
        const y = 9 + i * 0.9
        tube(m, [pane(0, y), pane(s, y)], 0.055, 5, trim)
      }
  }
  for (const y of [9, 16.2]) {
    const r: V3[] = [pane(-1, y), pane(0, y), pane(1, y)]
    r.push([r[2][0], y, r[2][2] - 0.42], [r[0][0], y, r[0][2] - 0.42])
    m.face(y === 9 ? r.reverse() : r, stone)
  }
  for (const x of [-1, 0, 1]) tube(m, [pane(x, 9), pane(x, 16.2)], 0.072, 6, trim)
}

// No 55 keeps its surveyed envelope. The bowed parapet and suspended glass
// are recorded in the earlier block survey. Their depth and rise are estimates.
function canopy(fine: boolean) {
  const p = new Part(),
    m = p.m,
    width = Math.hypot(8.83, 3.05),
    a = 0.28,
    b = width - a,
    ashlar: Paint = { mat: 'dressed', tint: '#b7b4ab' },
    arch: V2[] = []
  for (let i = 0; i <= 24; i++) {
    const t = i / 12 - 1
    arch.push([width / 2 + t * 3.48, 16.79 + 0.96 * (1 - t * t)])
  }
  m.face(
    [
      f.at(arch[0][0], 16.62, 0.24),
      f.at(arch[24][0], 16.62, 0.24),
      ...arch
        .slice()
        .reverse()
        .map(([u, v]) => f.at(u, v, 0.24)),
    ],
    ashlar,
  )
  m.face([f.at(arch[24][0], 16.62, -0.48), f.at(arch[0][0], 16.62, -0.48), ...arch.map(([u, v]) => f.at(u, v, -0.48))], ashlar)
  mould(
    m,
    f,
    arch,
    [
      [0.23, -0.14],
      [0.3, -0.12],
      [0.31, -0.04],
      [0.39, 0],
      [0.39, 0.074],
      [-0.49, 0.074],
      [-0.49, -0.05],
    ],
    stone,
  )
  f.block(m, 0.08, 16.52, width - 0.08, 16.74, -0.13, 0.345, ashlar)
  if (!fine) return p
  const pt = (x: number, d: number) => f.at(x, 3.79 - 0.09 * d, d)
  for (let j = 0; j <= 8; j++) {
    const x = a + ((b - a) * j) / 8
    tube(m, [pt(x, 0), pt(x, 1.51)], 0.036, 6, zinc)
    if (j % 2 === 0) {
      tube(m, [pt(x, 1.35), f.at(x, 4.52, 0.04)], 0.017, 6, zinc)
      f.block(m, x - 0.056, 4.44, x + 0.056, 4.6, -0.04, 0.125, zinc)
    }
    if (j > 0) {
      const l = x - (b - a) / 8
      p.clear.face([pt(l, 1.48), pt(x, 1.48), pt(x, 0.03), pt(l, 0.03)], 'plain')
    }
  }
  for (const d of [0.09, 1.474]) tube(m, [pt(a, d), pt(b, d)], 0.043, 6, zinc)
  return p
}

export default landmark({
  title: 'Salzstraße 56 und Vordach der Nr. 55',
  sources: [
    'Geobasis NRW, survey and aerial picture (dl-de/zero-2-0)',
    'https://commons.wikimedia.org/wiki/File:Salzstra%C3%9Fe56_Geschaeft_A_IMG_0552.jpg',
    'https://commons.wikimedia.org/wiki/File:Salzstra%C3%9Fe57_Geschaeft_B_IMG_0550.jpg',
  ],
  at: [96.06, 232.3],
  bearing: 180,
  z: 61.75,
  build({ fine }) {
    const p = new Part(),
      root = new Part()
    house(p, fine)
    facade(p, fine)
    oriel(p, fine)
    gable(p, fine)
    root.put(p, [0, 0, 0], Math.atan2(3.27, -9.52))
    root.put(canopy(fine), [8.83, -3.05, 0.03], Math.atan2(3.05, -8.83))
    return root
  },
})
