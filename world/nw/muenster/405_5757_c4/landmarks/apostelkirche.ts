// Axis from the west and east ends of the LoD2 ridge. Local zero is the
// south-west masonry corner, at the surveyed base, below today's pavement.
import { front } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, tube } from '../../../../../kit/shapes.ts'
import {
  archLine,
  at,
  buttress,
  foil,
  lights,
  offset,
  petal,
  pipe,
  plate,
  rect,
  ring,
  ringRib,
  rose,
  run,
  side,
  slit,
  slope,
  window,
  type Rib,
  type Win,
} from './dom-gothic.ts'

const rubble: Paint = { mat: 'rustic', tint: '#a18e71', uv: 1.55 },
  block: Paint = { mat: 'dressed', tint: '#b09e7c', uv: 1.25 },
  trim: Paint = { mat: 'stone', tint: '#c5b28d' },
  cap: Paint = { mat: 'stone', tint: '#928269' },
  brick: Paint = { mat: 'brick', tint: '#89533e' },
  tile: Paint = { mat: 'roof-tile', tint: '#a85c3d' },
  slate: Paint = { mat: 'roof-slate', tint: '#54535a', uv: 1.35 },
  iron: Paint = { mat: 'paint', tint: '#292728' },
  metal: Paint = { mat: 'metal', tint: '#5f564e' },
  door: Paint = { mat: 'paint', tint: '#acb9ce' },
  seam: Paint = { mat: 'paint', tint: '#636d7a' },
  length = 38.86,
  width = 20.3,
  eave = 11.3,
  ridge = 23.54,
  middle = 17.88

// Two-light trefoils near the choir, broader three-light windows with
// flame tracery at the other end. The west windows have a second tier.
function lancet(n: number, w: number, west: boolean, fine: boolean) {
  const h = west ? 6.96 : 6.57,
    pitch = w / n,
    spring = h - (n === 2 ? 1.52 : n === 3 ? 1.65 : 1.93),
    ribs: Rib[] = []
  if (west) {
    ribs.push(...lights(-w / 2, w / 2, n, 0, 2.38, 0.34), {
      p: [
        [-w / 2, 2.78],
        [w / 2, 2.78],
      ],
      w: 0.16,
    })
  }
  ribs.push(...lights(-w / 2, w / 2, n, west ? 2.77 : 0, spring, 0.57 * pitch))
  if (n === 2) {
    ribs.push(foil(0, h - 0.68, 0.57, 3, 90, 7, 0.096))
  } else if (n === 3) {
    ribs.push(foil(0, h - 0.72, 0.52, 3, 90, 6, 0.085))
    for (const s of [-1, 1])
      ribs.push({
        p: [
          [s * pitch, spring + 0.38],
          [s * pitch * 0.91, spring + 0.55],
          [s * pitch * 0.56, spring + 0.76],
          [s * pitch * 0.5, spring + 1.06],
        ],
        w: 0.085,
      })
  } else {
    ribs.push(ringRib(0, h - 1.09, 0.55, 20), foil(0, h - 1.09, 0.47, 4))
    for (const s of [-1, 1]) ribs.push(foil(s * 0.88, h - 1.22, 0.39, 3, 90 + s * 30))
  }
  const win = window(
    { w, h, k: 0.79, deep: 0.48, splay: 0.24, steps: 2, trim, rib: 0.109, tracery: ribs, lead: [n * 3, 15], sill: 0.28 },
    fine,
  )
  if (fine) {
    // Wrought-iron saddle bars and the shallow drip at the sill.
    const f = front(),
      m = win.part.m
    for (let i = 1; i <= 5; i++) f.block(m, -w / 2, i * 0.81, w / 2, i * 0.81 + 0.026, -0.466, -0.443, iron)
    f.block(m, -w / 2 - 0.28, -0.35, w / 2 + 0.28, -0.27, 0, 0.097, trim)
    win.part.stain('sill', f, -w / 2 - 0.24, -1.34, w / 2 + 0.24, -0.34, 0.74)
  }
  return win
}

// The two painted leaves have opposite handing, three scrolled straps
// each and four pairs of recessed panels with tiny cusped heads.
function leaf(hand: number) {
  const a = new Part(),
    m = a.m,
    f = front()
  f.block(m, -0.58, 0, 0.58, 2.26, -0.06, 0, door)
  for (const z of [0.19, 0.65, 1.22, 1.69])
    for (const x of [-0.205, 0.205]) {
      f.panel(m, x - 0.157, z, x + 0.157, z + 0.36, 0.006, seam)
      f.block(m, x - 0.151, z + 0.009, x + 0.151, z + 0.35, 0.006, 0.014, door)
      for (const dx of [-0.073, 0.073]) {
        const path = archLine(0.12, 0.312, 0.88, 3).map(([u, v]): V2 => [x + dx + u, z + 0.02 + v])
        run(
          m,
          f,
          path,
          [
            [0.012, -0.01],
            [0.018, -0.003],
            [0.023, 0.008],
            [0.011, 0.013],
          ],
          door,
        )
      }
    }
  const x = (t: number) => hand * t
  for (const z of [0.119, 1.132, 2.141]) {
    f.block(m, Math.min(x(-0.32), x(0.56)), z - 0.021, Math.max(x(-0.32), x(0.56)), z + 0.021, 0, 0.038, iron)
    f.block(m, Math.min(x(0.518), x(0.579)), z - 0.079, Math.max(x(0.518), x(0.579)), z + 0.079, 0, 0.047, iron)
    for (const u of [-0.3, -0.174, 0.028, 0.233, 0.427]) {
      // Hammered rosettes at the rivets.
      const q = ring(x(u), z, 0.053, 16).map(([v, h], i): V2 => (i % 2 ? [x(u) + (v - x(u)) * 0.54, z + (h - z) * 0.54] : [v, h]))
      m.face(
        q.map(([s, t]) => f.at(s, t, 0.043)),
        iron,
      )
      tube(m, [f.at(x(u), z, 0.02), f.at(x(u), z, 0.056)], 0.014, 6, metal, true)
    }
    for (const sign of [-1, 1]) {
      if ((sign < 0 && z < 0.2) || (sign > 0 && z > 2)) continue
      const curl = (u: number, v: number, r: number) => {
        const pts: V2[] = [[x(u - r), z]]
        for (let i = 0; i < 13; i++) {
          const ang = ((i - 4) * Math.PI) / 8,
            rad = r * (1 - i * 0.041)
          pts.push([x(u + rad * Math.cos(ang)), z + sign * (v + rad * Math.sin(ang))])
        }
        run(
          m,
          f,
          pts,
          [
            [0.006, -0.008],
            [0.039, -0.008],
            [0.039, 0.008],
            [0.006, 0.008],
          ],
          iron,
        )
      }
      curl(0.428, 0.109, 0.066)
      curl(0.42, 0.212, 0.04)
      curl(0.106, 0.06, 0.045)
      // The stems meet in pairs across the horizontal strap.
      const branch: V3[] = Array.from({ length: 13 }, (_, i) => {
        const t = i / 12
        return f.at(x(0.34 - 0.51 * t), z + sign * 0.068 * Math.sin(Math.PI * t), 0.03)
      })
      tube(m, branch, 0.011, 5, iron)
      const bud = ring(x(-0.019), z + sign * 0.088, 0.049, 12).map(([u, v], i): V3 => {
        const k = i % 2 ? 0.52 : 1
        return f.at(x(-0.019) + (u - x(-0.019)) * k, z + sign * 0.088 + (v - z - sign * 0.088) * k, 0.043)
      })
      m.face(bud, iron)
      curl(-0.17, 0.063, 0.044)
    }
  }
  tube(m, [f.at(x(-0.447), 1.33, 0.005), f.at(x(-0.447), 1.33, 0.037)], 0.029, 8, iron, true)
  return a
}

function porch(fine: boolean) {
  const a = new Part(),
    f = front(),
    m = a.m
  // The door plane sits behind the projecting stone frame. Avoid spanning
  // the reveals with either the plinth or a second wall.
  const floor = 1.145
  f.block(m, -1.954, 3.54, 1.954, 3.98, -1.56, 0, block)
  f.block(m, -1.958, 3.737, 1.958, 3.785, -0.01, 0.047, trim)
  f.block(m, -1.958, 3.785, 1.958, 3.799, -0.01, 0.027, cap)
  f.block(m, -2.015, 3.94, 2.015, 4.04, -1.57, 0.093, trim)
  for (const x of [-1.76, 0, 1.76]) {
    const w = x === 0 ? 0.077 : 0.19
    f.block(m, x - w, 0.1, x + w, 3.545, -1.54, 0, block)
    f.block(m, x - w - 0.052, 0.1, x + w + 0.052, 1.45, -1.56, 0.058, cap)
  }
  for (const s of [-1, 1]) {
    const x = s * 0.824
    f.panel(m, x - 0.756, 0.26, x + 0.756, 3.55, -0.33, iron)
    if (!fine) {
      f.panel(m, x - 0.58, floor, x + 0.58, 3.405, -0.25, door)
      continue
    }
    const g = front(x, floor)
    run(
      m,
      g,
      [
        [-0.58, 0],
        [-0.58, 2.26],
        [0.58, 2.26],
        [0.58, 0],
      ],
      [
        [-0.27, 0],
        [-0.17, 0.025],
        [-0.04, 0.155],
        [0.014, 0.158],
        [0.012, 0.186],
        [-0.02, 0.191],
      ],
      trim,
    )
    a.on(g, leaf(s), 0, 0, -0.256)
    g.block(m, -0.717, -0.14, 0.717, 0.045, -0.38, 0.23, cap)
    g.block(a.hit, -0.717, -0.14, 0.717, 0.045, -0.38, 0.23)
    a.stain('damp', g, -0.74, -0.08, 0.74, 0.34, 0.5)
  }
  // Standing seam apron below the wheel. The two sides are actual
  // buttresses, so the little roof terminates inside the stone cheeks.
  m.face([f.at(-1.973, 4, 0.065), f.at(1.973, 4, 0.065), f.at(1.973, 5.25, -1.55), f.at(-1.973, 5.25, -1.55)], metal)
  if (fine) {
    f.block(m, -2, 3.973, 2, 4.067, 0.05, 0.118, metal)
    for (let i = -5; i <= 5; i++) tube(m, [f.at(i * 0.35, 4.032, 0.065), f.at(i * 0.35, 5.26, -1.55)], 0.014, 4, metal)
    tube(m, [f.at(1.878, 0.85, 0.206), f.at(1.878, 1.43, 0.205), f.at(1.878, 1.64, 0.053), f.at(1.878, 4, 0.053)], 0.041, 6, metal)
  }
  f.block(a.hit, -1.95, 0.1, 1.95, 3.81, -1.54, -0.205)
  return a
}

// The west door is flush with the cobbles. The two boards meet in a chevron.
function westDoor(fine: boolean): Win {
  const a = new Part(),
    m = a.m,
    f = front(),
    edge = archLine(1.49, 2.4, 0.802, 10),
    ring = offset(edge, 0.245).reverse(),
    far = edge.slice().reverse()
  if (fine) {
    run(
      m,
      f,
      edge,
      [
        [-0.204, 0],
        [-0.116, 0.025],
        [-0.115, 0.045],
        [-0.073, 0.07],
        [-0.066, 0.11],
        [0.011, 0.123],
        [0.018, 0.245],
      ],
      trim,
    )
    m.face(
      far.map(([x, z]) => f.at(x, z, -0.19)),
      door,
    )
    f.block(m, -0.023, 0, 0.023, 2.385, -0.19, -0.144, seam)
    f.block(m, -0.745, -0.04, 0.745, 0.19, -0.19, -0.167, door)
    for (const s of [-1, 1]) {
      for (let j = 0; j < 13; j++) {
        const z = 2.29 - j * 0.184,
          x0 = 0.045,
          x1 = Math.min(0.69, (z - 0.2) / 1.18)
        if (x1 > x0) tube(m, [f.at(x0 * s, z - x0 * 1.18, -0.182), f.at(x1 * s, z - x1 * 1.18, -0.182)], 0.007, 4, seam)
      }
      for (let j = 1; j <= 10; j++)
        tube(m, [f.at(0.084 * s, 0.135 + j * 0.188, -0.19), f.at(0.084 * s, 0.135 + j * 0.188, -0.175)], 0.011, 5, metal, true)
    }
    tube(
      m,
      [
        f.at(0.092, 0.984, -0.19),
        f.at(0.092, 0.984, -0.105),
        f.at(0.146, 0.946, -0.094),
        f.at(0.182, 0.96, -0.094),
        f.at(0.207, 0.993, -0.097),
      ],
      0.018,
      6,
      iron,
      true,
    )
    // The lane rises across the opening. Its paving reaches z 0.802 on
    // the right, so seat the grate in the projecting edge of the sill.
    f.block(m, -0.84, -0.13, 0.84, 0.025, -0.27, 0.232, cap)
    f.block(m, -0.79, -0.186, 0.79, 0.012, 0.23, 0.788, cap)
    f.block(m, -0.735, -0.045, 0.735, 0.017, 0.255, 0.762, iron)
    for (let i = -29; i <= 29; i++) f.block(m, i * 0.024 - 0.003, 0.01, i * 0.024 + 0.003, 0.023, 0.265, 0.753, metal)
    for (const y of [0.271, 0.507, 0.744]) f.block(m, -0.719, 0.01, 0.719, 0.025, y - 0.008, y + 0.008, metal)
  }
  return { part: a, ring, far, glass: door }
}

// A hexagonal survey solid in c1 already occupies the centre. The octagonal
// slate skin encloses its widest corner. Keep its axis and peak at 90.67 m.
function lantern(fine: boolean) {
  const a = new Part(),
    m = a.m,
    O: V3 = [0, 0, 0],
    roof = 36.66,
    phi = Math.PI / 8,
    R = 2.06,
    e = R * Math.cos(phi),
    half = R * Math.sin(phi)
  const corner = (i: number, r: number, z: number): V3 => [r * Math.cos(phi + (i * Math.PI) / 4), r * Math.sin(phi + (i * Math.PI) / 4), z]
  for (let i = 0; i < 8; i++) {
    const [x, y] = corner(i, 1, 0),
      [nx, ny] = corner(i + 1, R, 0),
      f = side([x * R, y * R], [nx, ny])
    f.panel(m, 0, 20.06, 2 * half, 25.79, 0, slate)
    f.panel(m, 0, 25.79, 2 * half, 27.75, 0, iron)
    m.face([corner(i, R + 0.15, 27.76), corner(i + 1, R + 0.15, 27.76), corner(i + 1, R - 0.13, 28.39), corner(i, R - 0.13, 28.39)], slate)
    m.face([corner(i, R - 0.13, 28.39), corner(i + 1, R - 0.13, 28.39), [0, 0, roof + 0.24]], slate)
    if (!fine) continue
    for (let j = 0; j < 12; j++) {
      const z = 25.85 + j * 0.141
      f.block(m, 0.066, z, 2 * half - 0.066, z + 0.05, 0.002, 0.075, metal)
    }
    for (const z of [25.76, 27.52, 27.67]) f.block(m, -0.048, z, 2 * half + 0.048, z + 0.092, 0, 0.126, metal)
    box(m, [x * R, y * R, 25.74], 0.15, 0.15, 1.98, (i * Math.PI) / 4, metal)
    tube(m, [corner(i, R, 21), corner(i, R, 25.8)], 0.041, 5, metal)
    tube(m, [corner(i, R + 0.15, 27.76), corner(i, R - 0.13, 28.39), [0, 0, roof + 0.24]], 0.046, 5, metal)
    f.block(m, 0.075, 27.37, 2 * half - 0.075, 27.51, 0.01, 0.093, iron)
  }
  lathe(
    m,
    O,
    [
      [e - 0.08, 27.62],
      [R + 0.16, 27.67],
      [R + 0.16, 27.77],
      [e, 27.84],
    ],
    8,
    metal,
    phi,
    phi + 2 * Math.PI,
  )
  lathe(
    m,
    O,
    [
      [0.139, 36.19],
      [0.07, 36.87],
      [0.174, 36.98],
      [0.177, 37.11],
      [0.051, 37.24],
      [0.032, 39.12],
      [0, 39.17],
    ],
    fine ? 10 : 5,
    iron,
  )
  box(m, [0, 0, 38.17], 1.27, 0.063, 0.071, 0, iron, true)
  if (fine) {
    for (const s of [-1, 1]) {
      const p = front()
      for (const q of [-1, 1]) {
        const points: V3[] = []
        for (let i = 0; i < 18; i++) {
          const t = Math.PI * (i / 9 - 1),
            r = 0.13 - 0.005 * i
          points.push(p.at(s * (0.154 + r * Math.cos(t)), 38.21 + q * (0.146 + r * Math.sin(t)), 0))
        }
        tube(m, points, 0.014, 5, iron)
      }
      box(m, [s * 0.52, 0, 38.08], 0.046, 0.058, 0.24, 0, iron, true)
    }
  }
  return a
}

// The south porch interrupts the fourth bay. A wheel with six trefoil
// petals and a separate centre sits clear of the seam roof below.
function nave(out: Part, fine: boolean) {
  const south = front(),
    north = side([length, width], [0, width]),
    m = out.m,
    two = lancet(2, 1.51, false, fine),
    three = lancet(3, 2.035, false, fine),
    petals = Array.from({ length: 6 }, (_, i) => petal(0.364, 1.448, 0.485, 30 + i * 60, 5)),
    wheel = rose(1.528, [ring(0, 0, 0.256, 16), ...petals], fine, {
      n: 48,
      e: 0.174,
      deep: 0.31,
      trim,
      ribs: [ringRib(0, 0, 0.308, 24, 0.057)],
    }),
    southAxes = [3.18, 8.19, 13.07, 21.99, 27.01, 31.59, 36.12],
    northAxes = [3.32, 8.63, 13.41, 18.02, 22.64, 27.21, 31.7, 36.15]
  for (const [f, xs] of [
    [south, southAxes],
    [north, northAxes],
  ] as const) {
    const holes = xs.map((x, i) => at(i < 2 || Math.abs(x - 31.59) < 0.5 ? three : two, f === south ? x : length - x, 3.825))
    if (f === south) holes.push(at(wheel, middle, 7.145))
    plate(out, f, rect(0, -0.55, length, eave), rubble, holes, fine)
    if (fine) {
      f.block(m, 0.014, 0.1, length - 0.014, 3.45, -0.04, 0.048, { mat: 'rustic', tint: '#8d7e66', uv: 1.55 })
      f.block(m, 0, 3.424, length, 3.502, 0, 0.134, cap)
      f.block(m, 0, 3.498, length, 3.549, 0, 0.106, block)
      f.block(m, 0, 10.888, length, 11.012, 0, 0.119, cap)
      f.block(m, 0, 10.998, length, 11.117, 0, 0.155, block)
      const pipes = f === south ? [0.996, 20.992, 37.68] : [1.05, 18.27, 37.7]
      for (const x of pipes) {
        pipe(out, f, x, 0.16, 11.066, true)
        out.stain('damp', f, x - 0.21, 0.47, x + 0.21, 2.75, 0.65, 0.063)
      }
    }
  }
  const pier = (w: number, d: number, high = eave - 0.45, material: Paint = rubble) => {
    const a = new Part(),
      f = front()
    buttress(
      a,
      f,
      0,
      w,
      -0.56,
      [
        [3.54, d],
        [6.36, d - 0.06],
        [high, d - 0.41],
      ],
      material,
      fine,
      { ledge: cap },
    )
    if (fine) {
      f.block(a.m, -w / 2 - 0.021, 0.05, w / 2 + 0.021, 1.31, d - 0.16, d + 0.05, block)
      f.block(a.m, -w / 2 - 0.02, 6.35, w / 2 + 0.02, high - 1.15 * (d - 0.41), d - 0.45, d - 0.385, block)
      a.stain('ledge', f, -w / 2, 4.87, w / 2, 5.97, 0.8, d - 0.052)
    }
    return a
  }
  const p = pier(0.98, 1.569),
    q = pier(0.83, 1.559)
  out.on(south, pier(0.92, 2.16), 0.46, 0)
  for (const x of [5.92, 10.45, 24.69, 29.33, 33.85, 38.405]) out.on(south, p, x, 0)
  for (const x of [15.57, 20.19]) out.on(south, q, x, 0)
  out.on(south, porch(fine), middle, 0, 1.54)
  // Only the first north buttress belongs to c4. Its six companions
  // are components of the survey in c1.
  out.on(north, p, length - 6.13, 0)
  const diagonal = new Face([0.44, 20, 0], [-0.70710678, 0.70710678, 0])
  out.on(diagonal, pier(0.939, 1.513), 0, 0)
  // Two freestanding piers of the choir at the edge of this block.
  for (const [x, y] of [
    [43.013, 5.33],
    [47.485, 5.34],
  ]) {
    const support = new Part()
    buttress(
      support,
      front(),
      0,
      0.9,
      -0.35,
      [
        [3.55, 1.41],
        [6.52, 1.34],
        [12.35, 1.01],
      ],
      rubble,
      fine,
      { ledge: cap },
    )
    support.m.face(
      [
        [0.45, 0, -0.35],
        [-0.45, 0, -0.35],
        [-0.45, 0, 12.35],
        [0.45, 0, 12.35],
      ],
      rubble,
    )
    out.put(support, [x, y, 0])
  }
}

function ends(out: Part, fine: boolean) {
  const west = side([0, width], [0, 0]),
    east = side([length, 0], [length, width]),
    m = out.m,
    mid = width / 2,
    wing = lancet(3, 2.137, true, fine),
    gable: V2[] = [
      [0, eave],
      [width, eave],
      [mid, ridge],
    ]
  plate(out, west, rect(0, -0.55, width, 3.56), rubble, [at(westDoor(fine), mid, 0.81)], fine)
  plate(
    out,
    west,
    rect(0, 3.56, width, eave),
    brick,
    [at(wing, 3.15, 3.901), at(lancet(4, 3.14, true, fine), mid, 3.901), at(wing, 17.13, 3.901)],
    fine,
  )
  plate(
    out,
    west,
    gable,
    brick,
    [at(slit(0.575, 1.01, fine), 5.63, 13.07), at(slit(0.575, 1.01, fine), 14.67, 13.07), at(slit(0.635, 1.11, fine), mid, 16.5)],
    fine,
  )
  plate(
    out,
    east,
    rect(0, -0.55, width, eave),
    rubble,
    [at(window({ w: 1.67, h: 6.16, splay: 0.13, deep: 0.218, blind: rubble, trim: cap }, fine), 3.12, 3.83)],
    fine,
  )
  plate(out, east, gable, slate, [at(slit(0.495, 0.73, fine), 5.42, 14.4), at(slit(0.53, 0.73, fine), mid, 20.67)], fine)
  for (const x of [width - 5.83, width - 14.33]) {
    buttress(
      out,
      west,
      x,
      0.936,
      -0.55,
      [
        [3.56, 1.33],
        [7.54, 1.28],
        [10.95, 1.072],
      ],
      brick,
      fine,
      { ledge: cap },
    )
    if (fine) {
      for (const [z0, z1, d] of [
        [3.52, 7.28, 1.295],
        [7.54, 9.69, 1.089],
      ]) {
        west.block(m, x - 0.452, z0, x + 0.452, z1, d - 0.065, d, block)
      }
    }
  }
  buttress(
    out,
    east,
    0.375,
    0.836,
    -0.55,
    [
      [3.55, 1.32],
      [6.36, 1.245],
      [10.74, 0.94],
    ],
    rubble,
    fine,
    { ledge: cap },
  )
  if (fine) {
    for (const [z, x0, x1] of [
      [3.51, 0, width],
      [11.3, 0, width],
      [15.29, 3.4, width - 3.4],
    ])
      west.block(m, x0, z, x1, z + 0.102, 0, 0.142, cap)
    for (const [u, z] of [
      [5.63, 13.07],
      [14.67, 13.07],
      [mid, 16.5],
    ]) {
      run(
        m,
        west,
        rect(u - 0.34, z - 0.028, u + 0.34, z + 1.092),
        [
          [0, 0.01],
          [0.074, 0],
          [0.076, 0.125],
          [0, 0.145],
        ],
        trim,
        true,
      )
    }
    for (const f of [west, east]) {
      run(
        m,
        f,
        [
          [0, eave],
          [mid, ridge],
          [width, eave],
        ],
        [
          [0, -0.208],
          [0.089, -0.203],
          [0.089, 0.049],
          [0, 0.068],
        ],
        f === west ? trim : metal,
      )
      tube(m, [f.at(0, eave, 0.074), f.at(mid, ridge, 0.074), f.at(width, eave, 0.074)], 0.091, 6, tile)
    }
  }
}

export default landmark({
  title: 'Apostelkirche',
  sources: [
    'Geobasis NRW LoD2, DENW49AL00009N9M in 405_5757_c4 and 405_5758_c1',
    'https://commons.wikimedia.org/wiki/File:Münster,_Apostelkirche_--_2014_--_6881.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Apostelkirche_--_2019_--_3973.jpg',
    'https://commons.wikimedia.org/wiki/File:MuensterApostelkirche2.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Apostelkirche_Suedost.jpg',
    'https://commons.wikimedia.org/wiki/File:Twelve_apostles_church_in_Muenster_(2).jpg',
  ],
  at: [198.1, 227.89],
  z: 54.01,
  bearing: 158.586,
  build({ fine }) {
    const out = new Part(),
      mid = width / 2
    nave(out, fine)
    ends(out, fine)
    slope(out, [0, 0, eave], [length, 0, eave], [length, mid, ridge], [0, mid, ridge], tile, fine, 0.243)
    slope(out, [length, width, eave], [0, width, eave], [0, mid, ridge], [length, mid, ridge], tile, fine, 0.243)
    if (fine)
      tube(
        out.m,
        [
          [0, mid, ridge + 0.05],
          [length, mid, ridge + 0.05],
        ],
        0.113,
        8,
        tile,
      )
    out.put(lantern(fine), [35.35, 9.96, 0])
    box(out.hit, [length / 2, width / 2, -0.55], length, width, 12.02)
    return out
  },
})
