import { front, GOLD, mould } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, sweep, tube } from '../../../../../kit/shapes.ts'

const wall: Paint = { mat: 'rustic', tint: '#ad9677' },
  block: Paint = { mat: 'dressed', tint: '#b8af9e' },
  trim: Paint = { mat: 'stone', tint: '#cfbea1' },
  worn: Paint = { mat: 'dressed', tint: '#928371' },
  dark: Paint = { mat: 'stone', tint: '#544a3e' },
  tile: Paint = { mat: 'roof-tile', tint: '#92452a' },
  glass: Paint = { mat: 'paint', tint: '#293741' },
  shade: Paint = { mat: 'plain', tint: '#211d1b' },
  lead: Paint = { mat: 'metal', tint: '#726f66' }
const pi = Math.PI
const course: V2[] = [
  [0, 0],
  [0.09, 0.06],
  [0.12, 0.14],
  [0.22, 0.19],
  [0.22, 0.27],
  [0, 0.37],
]

// Two arcs struck from the spring line. Walk over the arch from the left jamb.
function arch(u: number, z: number, r: number, rise: number, n = 8): V2[] {
  const offset = (rise * rise - r * r) / (2 * r),
    radius = r + offset,
    angle = Math.acos(offset / radius)
  const half = Array.from({ length: n + 1 }, (_, i): V2 => [
    offset - radius * Math.cos((angle * i) / n),
    z + radius * Math.sin((angle * i) / n),
  ])
  return [
    ...half,
    ...half
      .slice(0, -1)
      .reverse()
      .map(([x, y]): V2 => [-x, y]),
  ].map(([x, y]) => [x + u, y])
}

function ring(m: Mesh, u: number, z: number, r: number, d: number, t: number, paint: Paint, lobes = 0) {
  const n = lobes ? 5 * lobes : r < 0.6 ? 14 : 24
  tube(
    m,
    Array.from({ length: n + 1 }, (_, i): V3 => {
      const a = (2 * pi * i) / n,
        radius = r * (lobes ? 0.83 + 0.17 * Math.cos(lobes * a) : 1)
      return [u + radius * Math.cos(a), -d, z + radius * Math.sin(a)]
    }),
    t,
    4,
    paint,
  )
}

// The same two-light tracery recurs at three scales, in glass, blind stone and louvred openings.
function lancet(w: number, h: number, kind: 'glass' | 'blind' | 'bell', fine: boolean, petals = 4) {
  const p = new Part(),
    m = p.m,
    f = front(),
    r = w / 2,
    z = h - 1.42 * r,
    blind = kind === 'blind',
    bell = kind === 'bell',
    depth = blind ? 0.215 : 0.39,
    outline: V2[] = [[-r, 0], ...arch(0, z, r, h - z, fine ? 9 : 2), [r, 0]],
    fill = blind ? { mat: 'dressed' as const, tint: '#b8aa94' } : bell ? shade : glass
  if (!fine) {
    if (!blind) m.face(outline.map(([x, y]) => f.at(x, y, 0.035)).reverse(), fill)
    return { p, outline }
  }
  m.face(outline.map(([x, y]) => f.at(x, y, -depth)).reverse(), fill)
  mould(
    m,
    f,
    outline,
    [
      [-depth, 0],
      [-0.12, 0.055],
      [-0.08, 0.04],
      [0.03, 0.12],
      [0.08, 0.12],
      [0.1, 0.19],
      [0, 0.235],
    ],
    trim,
  )
  f.block(m, -r - 0.17, -0.1, r + 0.17, 0.015, -depth, 0.135, worn)
  const d = 0.055 - depth,
    t = Math.min(0.072, r * 0.052)
  if (kind === 'glass') {
    // In CN-06 and 9926 the nave has three lights, unlike the paired
    // openings of the belfry. Two tightly clustered rows of foils sit above.
    for (const u of [-r / 3, r / 3]) {
      f.block(m, u - 0.059, 0, u + 0.059, z + 0.03, -depth, d + 0.065, trim)
      tube(m, [f.at(u, 0, d + 0.065), f.at(u, z, d + 0.065)], 0.026, 5, block)
    }
    for (const i of [-1, 0, 1]) {
      const u = (i * r * 2) / 3
      tube(
        m,
        arch(u, z, r / 3, r * 0.41, 6).map(([x, y]) => f.at(x, y, d)),
        0.047,
        6,
        trim,
      )
      ring(m, u, z + 0.05 * r, 0.236 * r, d, 0.026, trim, 3)
      for (const j of [-1, 1]) f.panel(m, u + (j * r) / 9 - 0.009, 0, u + (j * r) / 9 + 0.009, z, d - 0.022, lead)
    }
    for (const [x, v, rad] of [
      [-0.43, 0.535, 0.305],
      [0.43, 0.535, 0.305],
      [0, 0.978, 0.296],
    ]) {
      ring(m, x * r, z + v * r, rad * r, d, 0.049, trim)
      ring(m, x * r, z + v * r, (rad - 0.04) * r, d, 0.034, trim, petals)
    }
    for (let v = 0.15; v < z; v += 0.24) f.panel(m, -r, v, r, v + 0.014, d - 0.03, lead)
    for (let v = 0.75; v < z; v += 1.2) f.block(m, -r, v, r, v + 0.03, d - 0.024, d + 0.014, dark)
    mould(
      m,
      f,
      outline,
      [
        [0.045, 0.22],
        [0.1, 0.235],
        [0.115, 0.28],
        [0, 0.32],
      ],
      worn,
    )
    p.stain('sill', f, -r - 0.1, -0.54, r + 0.1, -0.11, 0.48)
    return { p, outline }
  }
  for (const s of [-1, 1]) {
    const a = arch(0.5 * r * s, z - 0.19 * r, 0.48 * r, 0.59 * r, 5)
    tube(
      m,
      a.map(([x, y]) => f.at(x, y, d)),
      t,
      6,
      trim,
    )
    if (!blind) {
      for (let y = 0.22; y < z - 0.2 * r; y += 0.235)
        f.panel(m, ((s - 1) * r) / 2 + 0.035, y, ((s + 1) * r) / 2 - 0.035, y + 0.067, d - 0.012, lead)
    }
  }
  f.block(m, -t, 0, t, z + 0.22 * r, -depth, d + t, trim)
  ring(m, 0, z + 0.64 * r, 0.415 * r, d, t, trim)
  ring(m, 0, z + 0.64 * r, 0.365 * r, d, 0.58 * t, trim, petals)
  for (const s of [-1, 1]) {
    ring(m, s * r * 0.635, z + 0.27 * r, r * 0.165, d, t * 0.63, trim, 3)
    // The pair of cusps in each light closes onto the mullion.
    for (const j of [-1, 1]) {
      const x = s * r * 0.5
      const points: V2[] = [
        [x + j * r * 0.46, z - r * 0.18],
        [x + j * r * 0.38, z - r * 0.04],
        [x + j * r * 0.24, z + 0.012 * r],
        [x + j * r * 0.255, z + 0.123 * r],
        [x + j * r * 0.16, z + 0.245 * r],
        [x, z + 0.34 * r],
      ]
      tube(
        m,
        points.map(([u, v]) => f.at(u, v, d)),
        t * 0.58,
        5,
        trim,
      )
    }
  }
  if (bell) {
    for (let v = 0.25; v < z - 0.22 * r; v += 0.235) {
      m.face([f.at(-r, v, d + 0.043), f.at(r, v, d + 0.043), f.at(r, v + 0.083, d - 0.011), f.at(-r, v + 0.083, d - 0.011)], dark)
    }
  }
  return { p, outline }
}

type Light = ReturnType<typeof lancet>
// A window is a reusable part. Its matching cutout belongs to the individual wall.
function facade(
  out: Part,
  f: Face,
  w: number,
  bottom: number,
  top: number,
  paint: Paint,
  lights: [Light, number, number][],
  fine: boolean,
) {
  const holes: V3[][] = []
  for (const [l, x, y] of lights) {
    if (fine) holes.push(l.outline.map(([u, v]) => f.at(u + x, v + y)))
    out.on(f, l.p, x, y)
  }
  out.m.face([f.at(-w / 2, bottom), f.at(w / 2, bottom), f.at(w / 2, top), f.at(-w / 2, top)], paint, holes)
}

function finial(h: number, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    r = 0.117 * h
  lathe(
    m,
    [0, 0, 0],
    [
      [r, 0],
      [r, h * 0.14],
      [r * 0.19, h * 0.87],
      [0, h],
    ],
    8,
    dark,
  )
  if (fine) {
    for (let i = 1; i <= 7; i++) {
      const s = 1 - i / 9,
        z = h * (0.12 + i * 0.096)
      for (let j = 0; j < 4; j++) {
        const a = (j * pi) / 2
        lathe(
          m,
          [Math.cos(a) * r * s, Math.sin(a) * r * s, z],
          [
            [0.14 * r, 0],
            [0.29 * r, 0.23 * r],
            [0, 0.47 * r],
          ],
          5,
          worn,
        )
      }
    }
    lathe(
      m,
      [0, 0, h * 0.82],
      [
        [r * 0.22, 0],
        [r * 0.44, 0.34 * r],
        [r * 0.2, 0.58 * r],
        [r * 0.19, 1.3 * r],
        [0, 1.52 * r],
      ],
      6,
      dark,
    )
  }
  return p
}

// The west portal has a tall stone trumeau and a row of narrow projecting
// canopies on both jambs. Only their architecture is modelled.
function canopy() {
  const part = new Part(),
    m = part.m
  lathe(
    m,
    [0, 0, 0],
    [
      [0.12, 0],
      [0.155, 0.06],
      [0.152, 0.17],
      [0.115, 0.2],
      [0.08, 0.38],
      [0.024, 0.82],
      [0.045, 0.86],
      [0.023, 0.9],
      [0, 0.96],
    ],
    8,
    worn,
  )
  for (let i = 0; i < 6; i++) {
    const a = (pi * i) / 3,
      f = new Face([0, 0, 0], [Math.cos(a), Math.sin(a), 0])
    const gable: V2[] = [
      [-0.077, 0.02],
      [0, 0.27],
      [0.077, 0.02],
    ]
    tube(
      m,
      gable.map(([x, z]) => f.at(x, z, 0.15)),
      0.014,
      4,
      trim,
    )
    tube(m, [f.at(0, 0.27, 0.15), f.at(0, 0.83, 0.027)], 0.01, 4, block)
    for (const z of [0.34, 0.48, 0.62, 0.76]) box(m, f.at(0, z, 0.215 - z * 0.215), 0.038, 0.038, 0.04, a, block, true)
  }
  return part
}

function portalLeaf() {
  const part = new Part(),
    m = part.m,
    f = front()
  const iron: Paint = { mat: 'metal', tint: '#453d3c' }
  for (let i = 0; i < 10; i++) {
    const x = -0.65 + 0.13 * i
    f.block(m, x + 0.006, 0.025, x + 0.126, 3.21, 0.126, 0.158, { mat: 'paint', tint: i % 3 === 0 ? '#372f30' : '#30292c' })
  }
  for (const z of [0.27, 0.77, 1.27, 1.77, 2.27, 2.77]) {
    f.block(m, -0.65, z - 0.017, 0.65, z + 0.017, 0.156, 0.18, iron)
    for (const side of [-1, 1]) {
      const x = side * 0.44
      for (const sign of [-1, 1]) {
        const curve: V2[] = [
          [0, 0],
          [0.065, 0.03],
          [0.078, 0.108],
          [0.034, 0.159],
          [-0.018, 0.15],
          [-0.031, 0.104],
          [0, 0.083],
        ]
        tube(
          m,
          curve.map(([u, v]) => f.at(x + side * u, z + sign * v, 0.184)),
          0.011,
          5,
          iron,
          true,
        )
      }
      f.block(m, x - 0.014, z - 0.013, x + 0.014, z + 0.013, 0.18, 0.197, worn)
    }
  }
  return part
}

function portal(fine: boolean) {
  const p = new Part(),
    m = p.m,
    f = front()
  f.block(m, -1.62, -0.07, 1.62, 3.54, 0, 0.13, { mat: 'paint', tint: '#332b2b' })
  for (const s of [-1, 1]) {
    const x = s * 2.98
    f.block(m, x - 0.42, -0.29, x + 0.42, 0.75, 0, 1.07, worn)
    f.block(m, s * 2.15 - 0.52, -0.29, s * 2.15 + 0.52, 0.75, 0, 0.42, block)
  }
  f.block(m, -1.72, -0.24, 1.72, 0.016, 0, 1.24, worn)
  f.block(m, -0.16, 0, 0.16, 3.76, 0.12, 0.48, trim)
  const head = arch(0, 3.58, 1.64, 3.66)
  m.face(head.map(([x, z]) => f.at(x, z, 0.12)).reverse(), glass)
  const line: V2[] = [[-1.64, 0], ...head, [1.64, 0]]
  mould(
    m,
    f,
    line,
    [
      [0.11, 0],
      [0.49, 0.22],
      [0.55, 0.31],
      [0.92, 0.68],
      [1.04, 0.83],
      [0, 1],
    ],
    trim,
  )
  f.block(m, -1.75, 3.43, 1.75, 3.75, 0.11, 0.5, trim)
  if (!fine) return p
  const leaf = portalLeaf(),
    hood = canopy()
  for (const z of [3.25, 3.42, 3.62]) f.block(m, -1.7, z, 1.7, z + 0.052, 0.14, 0.54, z === 3.42 ? worn : trim)
  f.block(m, -1.66, 3.31, 1.66, 3.43, 0.15, 0.44, worn)
  f.block(m, -0.18, 0.02, 0.18, 0.3, 0.46, 0.57, block)
  for (const u of [-0.133, -0.068, 0, 0.068, 0.133])
    lathe(
      m,
      [u, -0.491, 0.3],
      [
        [0.044, 0],
        [0.025, 0.15],
        [0.025, 2.84],
        [0.055, 2.94],
      ],
      8,
      trim,
    )
  p.put(hood, [0, -0.57, 3.2])
  for (const s of [-1, 1]) {
    p.put(leaf, [s * 0.84, 0, 0])
    const u = s * 1.548
    f.block(m, u - 0.058, 0.016, u + 0.058, 3.25, 0.13, 0.225, worn)
    const x = s * 1.35
    tube(m, [f.at(x, 0.77, 0.18), f.at(x, 0.81, 0.24), f.at(x, 1, 0.24), f.at(x, 1.04, 0.18)], 0.019, 7, lead)
    for (const j of [0, 1, 2, 3, 4, 5]) {
      const x = s * (1.807 + j * 0.183),
        y = -0.41 - j * 0.163
      f.block(m, x - 0.108, -0.23, x + 0.108, 0.691, 0.09, -y + 0.093, block)
      lathe(
        m,
        [x, y, 0.66],
        [
          [0.078, 0],
          [0.078, 0.08],
          [0.052, 0.16],
          [0.052, 0.57],
          [0.085, 0.64],
          [0.076, 0.69],
          [0.142, 0.76],
          [0.146, 0.82],
          [0.123, 0.86],
        ],
        8,
        trim,
      )
      f.block(m, x - 0.058, 3.32, x + 0.058, 3.48, 0.13, -y, worn)
      p.put(hood, [x, y, 3.28 + 0.065 * (j % 2)])
    }
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = s * (1.73 + i * 0.183),
        y = -0.29 - i * 0.179
      lathe(
        m,
        [x, y, 0],
        [
          [0.16, 0],
          [0.16, 0.65],
          [0.105, 0.78],
          [0.105, 3.39],
          [0.16, 3.46],
          [0.16, 3.6],
        ],
        8,
        i % 2 ? block : trim,
      )
    }
    const x = s * 2.95
    for (const dx of [-0.17, 0, 0.17])
      lathe(
        m,
        [x + dx, -0.535, 0.74],
        [
          [0.086, 0],
          [0.073, 0.09],
          [0.058, 2.37],
          [0.093, 2.51],
        ],
        7,
        trim,
      )
  }
  for (let i = 0; i < 5; i++)
    tube(
      m,
      arch(0, 3.58, 1.72 + i * 0.184, 3.74 + i * 0.186).map(([x, z]) => f.at(x, z, 0.3 + i * 0.178)),
      0.093,
      7,
      i % 2 ? worn : trim,
    )
  for (const x of [-1.2, -0.4, 0.4, 1.2]) {
    const arc: V2[] = [[x - 0.4, 3.75], ...arch(x, 4.52, 0.4, 0.58), [x + 0.4, 3.75]]
    tube(
      m,
      arc.map(([u, v]) => f.at(u, v, 0.21)),
      0.055,
      6,
      trim,
    )
  }
  ring(m, 0, 5.97, 0.75, 0.22, 0.063, trim)
  ring(m, 0, 5.97, 0.63, 0.22, 0.045, trim, 6)
  for (const s of [-1, 1]) ring(m, 0.84 * s, 5.27, 0.39, 0.19, 0.04, trim, 4)
  m.face([f.at(-2.87, 5.04), f.at(2.87, 5.04), f.at(0, 11.44)], block)
  const verge: V2[] = [
    [-2.8, 5.04],
    [0, 11.44],
    [2.8, 5.04],
  ]
  mould(
    m,
    f,
    verge,
    [
      [0, -0.17],
      [0.48, -0.17],
      [0.56, 0],
      [0.57, 0.1],
      [0, 0.14],
    ],
    trim,
  )
  ring(m, 0, 8.52, 0.58, 0.095, 0.062, worn, 4)
  // Openwork in the triangular field over the west doors.
  for (const s of [-1, 1]) {
    const ribs: V2[] = [
      [1.99 * s, 7.36],
      [1.24 * s, 7.86],
      [0.48 * s, 8.48],
      [0.6 * s, 9.23],
      [0.25 * s, 9.97],
      [0, 10.43],
    ]
    tube(
      m,
      ribs.map(([x, z]) => f.at(x, z, 0.145)),
      0.066,
      6,
      trim,
    )
    for (const [x, z, r] of [
      [0.82, 8.02, 0.27],
      [0.33, 9.27, 0.23],
      [1.32, 7.47, 0.26],
    ]) {
      ring(m, x * s, z, r, 0.165, 0.04, trim, 3)
    }
    for (let i = 0; i < 5; i++) {
      const x = s * (1.73 + i * 0.183),
        depth = 0.29 + i * 0.179
      lathe(
        m,
        [x, -depth, 3.55],
        [
          [0.16, 0],
          [0.09, 0.21],
          [0.105, 0.26],
          [0.034, 0.58],
          [0, 0.74],
        ],
        6,
        worn,
      )
    }
  }
  ring(m, 0, 8.52, 0.263, 0.165, 0.022, trim, 6)
  for (const u of [-1.4, -1.2, -1, -0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8, 1, 1.2, 1.4])
    f.panel(m, u - 0.009, 3.74, u + 0.009, 4.58, 0.156, lead)
  for (let z = 3.82; z < 4.64; z += 0.18) f.panel(m, -1.56, z, 1.56, z + 0.015, 0.153, lead)
  const tip = finial(1.43, true)
  for (const s of [-1, 1]) {
    f.block(m, 2.95 * s - 0.23, 0, 2.95 * s + 0.23, 11.56, 0, 0.54, trim)
    p.put(tip, [2.95 * s, -0.3, 11.56])
    for (let i = 0; i < 8; i++) box(m, [s * (2.64 - 0.31 * i), -0.42, 5.61 + 0.71 * i], 0.23, 0.26, 0.23, pi / 4, worn, true)
  }
  for (const s of [-1, 1]) {
    const x = 2.95 * s
    for (const h of [3.51, 7.54, 10.23]) {
      lathe(
        m,
        [x, -0.45, h - 0.31],
        [
          [0.16, 0],
          [0.32, 0.19],
          [0.32, 0.27],
          [0.24, 0.31],
          [0.22, 0.96],
          [0.32, 1.09],
          [0.32, 1.17],
          [0.13, 1.44],
        ],
        8,
        worn,
      )
      for (const j of [-1, 1]) p.put(tip, [x + j * 0.22, -0.47, h + 0.87])
    }
  }
  p.put(tip, [0, -0.24, 11.38])
  return p
}

function dial() {
  const p = new Part(),
    m = p.m,
    f = front()
  const disc = (r: number, d: number, paint: Paint) =>
    m.face(
      Array.from({ length: 48 }, (_, i) => f.at(r * Math.cos((i * pi) / 24), r * Math.sin((i * pi) / 24), d)),
      paint,
    )
  disc(1.04, 0.15, { mat: 'paint', tint: '#337067' })
  disc(0.71, 0.165, block)
  for (const r of [0.72, 1.03]) ring(m, 0, 0, r, 0.175, 0.021, GOLD)
  for (let i = 0; i < 12; i++) {
    const a = (pi * i) / 6
    const text = String(i || 12)
    p.signs.push({
      text,
      at: [0.87 * Math.sin(a), -0.19, 0.87 * Math.cos(a)],
      bearing: 180,
      w: 0.134 * text.length,
      h: 0.214,
      kind: 'letters',
      fg: '#ffe289',
    })
    const b = a + pi / 12
    box(m, [0.875 * Math.sin(b), -0.18, 0.875 * Math.cos(b) - 0.019], 0.038, 0.031, 0.038, 0, GOLD)
    for (let k = 1; k < 5; k++) {
      const t = a + (pi * k) / 30
      box(m, [0.995 * Math.sin(t), -0.18, 0.995 * Math.cos(t) - 0.012], 0.018, 0.024, 0.024, 0, GOLD)
    }
  }
  for (const [x, y] of [
    [-0.22, -0.61],
    [0.77, 0.55],
  ])
    tube(m, [f.at(0, 0, 0.2), f.at(x, y, 0.2)], 0.038, 6, GOLD, true)
  m.face([f.at(0.77, 0.55, 0.215), f.at(0.54, 0.487, 0.215), f.at(0.639, 0.345, 0.215)], GOLD)
  disc(0.087, 0.25, GOLD)
  return p
}

// The westwerk changes section at the top of the second belfry.
// The four clusters of pinnacles sit outside the octagonal lantern.
function tower(out: Part, fine: boolean) {
  const m = out.m,
    base: V2[] = [
      [-6.94, -7.91],
      [6.94, -7.91],
      [6.94, 7.91],
      [-6.94, 7.91],
    ],
    lantern: V2[] = [
      [-2.8, -6.03],
      [2.8, -6.03],
      [5.68, -2.88],
      [5.68, 2.88],
      [2.8, 6.03],
      [-2.8, 6.03],
      [-5.68, 2.88],
      [-5.68, -2.88],
    ],
    bell = lancet(2, 7.33, 'bell', fine),
    blank = lancet(2, 7.33, 'blind', fine),
    tall = lancet(2, 9.3, 'blind', fine),
    vent = lancet(0.83, 3, 'bell', fine),
    pinnacle = finial(6.7, fine),
    small = finial(2.64, fine)
  box(out.hit, [0, 0, -1], 13.88, 15.82, 38.5)
  sweep(m, [[-6.94, -3.14], ...base, [-6.94, 3.14]], course, 1.32, trim)
  for (const z of [18.64, 27.56, 37.05]) sweep(m, base, course, z, z > 27 ? worn : trim, true)
  for (let i = 0; i < 4; i++) {
    const [x, y] = base[i],
      [X, Y] = base[(i + 1) % 4],
      w = Math.hypot(X - x, Y - y),
      f = new Face([(x + X) / 2, (y + Y) / 2, 0], [(Y - y) / w, (x - X) / w, 0]),
      lights: [Light, number, number][] = []
    for (const s of [-1, 1]) {
      const u = s * w * 0.33,
        v = s * w * 0.11
      lights.push([blank, u, 28.92], [bell, v, 28.92])
      if (i !== 1) {
        lights.push([blank, u, 19.65], [blank, v, 19.65])
        if (i === 3) lights.push([tall, u, 8.52], [vent, v, 9.72])
        else lights.push([tall, u, 8.52], [tall, v, 8.52])
        if (fine && i === 3) out.on(f, vent.p, v, 20.44, 0.28)
      }
    }
    facade(out, f, w, -1, 37.35, block, lights, fine)
    if (i === 3) {
      out.on(f, portal(fine), 0, 1.01, 0.04)
      f.block(m, -3.15, 12.95, 3.15, 13.18, 0, 0.49, worn)
      if (fine) out.on(f, dial(), 1.53, 14.67, 0.02)
      // Allow the walker to reach the leaves between the projecting jambs.
      for (const side of [-1, 1]) box(out.hit, [-7.48, side * 2.5, -0.8], 1.08, 1.8, 8)
      box(out.hit, [-7.03, 0, -0.8], 0.18, 3.2, 8)
      box(out.hit, [-7.31, 0, -0.8], 0.47, 0.35, 5)
      box(out.hit, [-7.58, 0, 0.77], 1.28, 3.21, 0.256)
    }
    if (fine && i !== 1)
      for (const u of [-0.22 * w, 0, 0.22 * w]) {
        const z = u === 0 && i === 3 ? 13.18 : 8.14
        lathe(
          m,
          f.at(u, z, 0.125),
          [
            [0.15, 0],
            [0.12, 35 - z],
            [0.24, 35.18 - z],
            [0.12, 35.39 - z],
          ],
          8,
          worn,
        )
        for (const h of [15.92, 24.77, 34.38]) {
          out.on(f, small, u, h, 0.17)
          lathe(
            m,
            f.at(u, h - 1.42, 0.16),
            [
              [0.13, 0],
              [0.31, 0.33],
              [0.27, 0.43],
              [0.38, 0.55],
              [0.38, 0.7],
              [0.24, 0.82],
              [0.24, 1.34],
              [0.32, 1.42],
            ],
            8,
            dark,
          )
        }
      }
  }
  m.face(
    base.map(([x, y]) => [x, y, 37.35]),
    worn,
  )
  const turret = new Part()
  lathe(
    turret.m,
    [0, 0, 0],
    [
      [1.32, 0],
      [1.28, 1],
      [1.04, 1.35],
      [1.04, 8.57],
      [1.18, 8.79],
      [0.84, 10.76],
      [0, 10.9],
    ],
    8,
    worn,
  )
  if (fine)
    for (let i = 0; i < 8; i++) {
      const a = (pi * i) / 4,
        x = Math.cos(a),
        y = Math.sin(a)
      lathe(
        turret.m,
        [x, y, 1],
        [
          [0.18, 0],
          [0.13, 7.42],
          [0.25, 7.72],
          [0, 8.04],
        ],
        6,
        dark,
      )
      for (const h of [1.53, 4.32, 7.11]) {
        const f = new Face([x, y, h], [x, y, 0])
        const niche: V2[] = [[-0.29, 0], ...arch(0, 1.31, 0.29, 0.45, 4), [0.29, 0]]
        turret.m.face(niche.map(([u, v]) => f.at(u, v, 0.063)).reverse(), shade)
        tube(
          turret.m,
          niche.map(([u, v]) => f.at(u, v, 0.09)),
          0.056,
          4,
          dark,
        )
        f.block(turret.m, -0.42, -0.084, 0.42, 0.015, 0, 0.17, worn)
        if (i % 2 === 0) turret.on(f, small, 0, 1.57, 0.14)
      }
    }
  turret.put(pinnacle, [0, 0, 10.76])
  for (const s of [-1, 1]) for (const t of [-1, 1]) out.put(turret, [s * 5.35, t * 6.05, 37.35])
  const rail = new Part()
  if (!fine) prism(m, lantern, 47.56, 48.46, worn)
  if (fine) {
    ring(rail.m, 0, 0.44, 0.44, 0, 0.058, dark)
    ring(rail.m, 0, 0.44, 0.39, 0, 0.041, worn, 4)
  }
  for (let i = 0; i < 8; i++) {
    const [x, y] = lantern[i],
      [X, Y] = lantern[(i + 1) % 8],
      w = Math.hypot(X - x, Y - y),
      f = new Face([(x + X) / 2, (y + Y) / 2, 0], [(Y - y) / w, (x - X) / w, 0])
    facade(
      out,
      f,
      w,
      37.32,
      47.57,
      block,
      i % 2
        ? []
        : [
            [bell, -1.23, 38.23],
            [bell, 1.23, 38.23],
          ],
      fine,
    )
    if (fine) {
      const n = Math.round(w / 0.91)
      for (let j = 0; j < n; j++) out.on(f, rail, w * ((j + 0.5) / n - 0.5), 47.64, 0.11)
      out.on(f, small, -w / 2, 48.36, 0.1)
      if (i % 2 === 0) {
        tube(
          m,
          arch(0, 43.32, 2.62, 3.91).map(([x, y]) => f.at(x, y, 0.13)),
          0.13,
          7,
          dark,
        )
        for (const u of [-2.63, 0, 2.63])
          lathe(
            m,
            f.at(u, 37.35, 0.17),
            [
              [0.19, 0],
              [0.14, 8.32],
              [0.27, 8.43],
              [0, 9.55],
            ],
            7,
            worn,
          )
      }
    }
  }
  m.face(
    lantern.map(([x, y]) => [x, y, 47.57]),
    'roof-slate',
  )
  for (const z of [47.25, 48.42])
    sweep(
      m,
      lantern,
      [
        [0, 0],
        [0.24, 0.05],
        [0.24, 0.22],
        [-0.07, 0.26],
        [-0.07, 0],
        [0, 0],
      ],
      z,
      dark,
      true,
    )
}

function buttress(fine: boolean) {
  const p = new Part(),
    m = p.m
  box(p.hit, [0, -0.87, -1], 1.15, 1.83, 14)
  box(m, [0, -0.89, -1], 1.15, 1.84, 8.96, 0, block)
  box(m, [0, -0.74, 7.9], 1.06, 1.51, 4.42, 0, block)
  const profile: V2[] = [
    [-0.575, -1.81],
    [0.575, -1.81],
    [0.575, 0.02],
    [-0.575, 0.02],
  ]
  if (fine) {
    sweep(m, profile, course, 2.31, trim, true)
    sweep(
      m,
      profile,
      [
        [0, 0],
        [0.12, 0.06],
        [0.12, 0.18],
        [-0.29, 0.42],
      ],
      7.72,
      worn,
      true,
    )
    box(m, [0, -0.89, -0.75], 1.29, 1.98, 1.48, 0, worn)
  }
  for (let i = 0; i < 3; i++) {
    const d = 1.5 - i * 0.45,
      z = 12.32 + i * 0.62
    box(m, [0, -d / 2, z - 0.04], 1.06, d, 0.67, 0, block)
    // Sloping weathering stone on each of the offsets.
    const bottom = z + 0.49,
      top = z + 1.15
    const a: V3 = [-0.583, -d - 0.07, bottom],
      b: V3 = [0.583, -d - 0.07, bottom],
      c: V3 = [0.583, -d + 0.49, top],
      e: V3 = [-0.583, -d + 0.49, top]
    m.face([a, b, c, e], dark)
    const l: V3 = [-0.583, -d + 0.49, bottom],
      r: V3 = [0.583, -d + 0.49, bottom]
    m.face([a, e, l], worn)
    m.face([b, r, c], worn)
    m.face([l, e, c, r], worn)
  }
  return p
}

// Gabled ranges run along x. The ridge ends in a fan of hips above the choir.
function roof(m: Mesh, x: number, X: number, y: number, r: number, z: number, h: number, hip = 0) {
  const a: V3 = [x, y - r, z],
    b: V3 = [X, y - r, z],
    c: V3 = [X, y + r, z],
    d: V3 = [x, y + r, z],
    left: V3 = [x, y, h],
    right: V3 = [X - hip, y, h]
  m.face([a, b, right, left], tile)
  m.face([c, d, left, right], tile)
  m.face([d, a, left], wall)
  if (!hip) m.face([b, c, right], wall)
  else {
    const end: V3[] = [b, [X + hip, y - r * 0.41, z], [X + hip, y + r * 0.41, z], c]
    for (let i = 0; i < 3; i++) m.face([end[i], end[i + 1], right], tile)
  }
  tube(m, [left, right], 0.135, 6, tile)
  for (const pair of [
    [a, b],
    [c, d],
  ])
    tube(m, pair, 0.109, 6, dark)
}

function chapel(out: Part, fine: boolean) {
  // North of the west door, the low gable with a ten-spoke wheel window.
  const p = new Part(),
    m = p.m,
    f = front()
  box(m, [0, 4.81, -1], 7.18, 9.62, 8.95, 0, wall)
  box(p.hit, [0, 4.81, -1], 7.18, 9.62, 9)
  m.face(
    [
      [-3.59, 0, 7.95],
      [3.59, 0, 7.95],
      [0, 0, 11.48],
    ],
    wall,
  )
  for (const s of [-1, 1]) {
    const face: V3[] = [
      [3.69 * s, -0.1, 7.88],
      [3.69 * s, 9.62, 7.88],
      [0, 9.62, 11.55],
      [0, -0.1, 11.55],
    ]
    m.face(s > 0 ? face : face.reverse(), tile)
  }
  m.face(
    Array.from({ length: 32 }, (_, i) => f.at(1.48 * Math.sin((-i * pi) / 16), 5.48 + 1.48 * Math.cos((i * pi) / 16), 0.035)),
    glass,
  )
  if (fine) {
    for (const r of [0.36, 1.42, 1.59]) ring(m, 0, 5.48, r, 0.105, 0.09, trim)
    for (let i = 0; i < 10; i++) {
      const a = (i * pi) / 5
      tube(
        m,
        [0.37, 1.46].map(r => f.at(r * Math.sin(a), 5.48 + r * Math.cos(a), 0.12)),
        0.062,
        6,
        trim,
      )
    }
    mould(
      m,
      f,
      [
        [-3.59, 7.95],
        [0, 11.48],
        [3.59, 7.95],
      ],
      course,
      trim,
    )
    f.block(m, -3.62, 7.81, 3.62, 7.95, 0, 0.12, worn)
    for (const u of [-1, 0, 1]) {
      const r = u === 0 ? 0.52 : 0.32
      const archway: V2[] = [[u - r, 8.15], ...arch(u, u === 0 ? 9.94 : 9.43, r, r), [u + r, 8.15]]
      mould(
        m,
        f,
        archway,
        [
          [0, 0],
          [0.075, 0.07],
          [0.13, 0.089],
          [0, 0.15],
        ],
        trim,
      )
      if (u !== 0) f.block(m, u - 0.13, 8.59, u + 0.13, 9.37, 0, 0.04, glass)
    }
    for (let i = 0; i < 10; i++) {
      const angle = ((i + 0.5) * pi) / 5
      const petal: V2[] = [[-0.115, 0.44], ...arch(0, 1.04, 0.345, 0.31, 5), [0.115, 0.44]]
      tube(
        m,
        petal.map(([u, v]) => f.at(u * Math.cos(angle) + v * Math.sin(angle), 5.48 + v * Math.cos(angle) - u * Math.sin(angle), 0.114)),
        0.043,
        5,
        trim,
      )
    }
    f.block(m, -0.25, 1.66, 0.25, 2.43, 0, 0.04, glass)
  }
  out.put(p, [-2.77, 11.4, 0], -pi / 2)
}

function hall(out: Part, fine: boolean) {
  const m = out.m,
    nave: V2[] = [
      [6.94, -12.22],
      [44.64, -12.22],
      [44.64, 12.38],
      [6.94, 12.38],
    ],
    short = lancet(2.94, 8.19, 'glass', fine),
    light = lancet(2.94, 10.36, 'glass', fine),
    trefoil = lancet(2.94, 10.36, 'glass', fine, 3),
    foil = lancet(2.94, 10.36, 'glass', fine, 5),
    pier = buttress(fine),
    // Buttress centres in the rotated survey. The first bay is wider.
    bays = [7.48, 14.32, 20.54, 26.21, 32.02, 37.78, 44.08]
  prism(out.hit, nave, -1, 14.4)
  for (const s of [-1, 1]) {
    const f = new Face([0, 0.08 + 12.3 * s, 0], [0, s, 0])
    const lights: [Light, number, number][] = []
    for (let i = 0; i < bays.length; i++) {
      const x = bays[i]
      out.on(f, pier, -s * x, 0)
      if (i) {
        const raised = s === -1 && i <= 2
        lights.push([
          raised ? short : [light, trefoil, light, foil, light, trefoil][i - 1],
          (-s * (x + bays[i - 1])) / 2,
          raised ? 5.21 : 3.04,
        ])
      }
    }
    if (fine) {
      for (const x of [7.2, 20.2, 43.72]) {
        const u = -s * x
        tube(m, [f.at(u - 0.41, 0.11, 0.14), f.at(u - 0.41, 13.43, 0.14), f.at(u - 0.41, 14.31, 0.3)], 0.071, 7, dark)
      }
    }
    const mid = new Face(f.at(-s * 25.79, 0), f.n)
    facade(
      out,
      mid,
      37.7,
      -1,
      14.39,
      wall,
      lights.map(([l, u, v]) => [l, u + s * 25.79, v]),
      fine,
    )
    if (s === -1) {
      // The rectangular door falls in the fifth bay, beside the notice case.
      for (const [u, z, r] of [
        [10.9, 0.53, 0.88],
        [17.43, 0.445, 1.17],
        [34.9, 0.25, 0.96],
      ]) {
        const pointed = u < 19,
          top = pointed ? 2.54 : 2.49
        const wood: Paint = { mat: 'paint', tint: '#3e3330' }
        f.block(m, u - r, z - 0.06, u + r, top, 0, 0.248, wood)
        if (pointed)
          m.face(
            arch(u, top, r, r * 1.22)
              .map(([x, y]) => f.at(x, y, 0.248))
              .reverse(),
            shade,
          )
        if (!fine) continue
        const line: V2[] = [
          [u - r, z],
          ...(pointed
            ? arch(u, top, r, r * 1.22)
            : ([
                [u - r, top],
                [u + r, top],
              ] as V2[])),
          [u + r, z],
        ]
        mould(
          m,
          f,
          line,
          [
            [0.246, 0],
            [0.31, 0.024],
            [0.32, 0.073],
            [0.43, 0.134],
            [0.49, 0.18],
            [0.51, 0.23],
            [0, 0.33],
          ],
          trim,
        )
        f.block(m, u - r - 0.09, z - 0.16, u + r + 0.09, z, 0, 0.51, worn)
        f.block(m, u - 0.017, z, u + 0.017, top, 0.248, 0.28, shade)
        for (const j of [-1, 1]) {
          const x = u + j * 0.16
          tube(m, [f.at(x, z + 0.87, 0.25), f.at(x, z + 0.9, 0.33), f.at(x, z + 1.12, 0.33), f.at(x, z + 1.15, 0.25)], 0.018, 6, lead)
          for (let k = 1; k < 7; k++) {
            const l = u + (j * k * r) / 7
            f.panel(m, l - 0.009, z, l + 0.009, top, 0.253, shade)
          }
          for (const y of [z + 0.38, z + 1.69])
            f.block(m, u + j * r * 0.74 - r * 0.25, y, u + j * r * 0.74 + r * 0.25, y + 0.044, 0.254, 0.28, dark)
        }
        f.block(out.hit, u - r - 0.3, z - 0.2, u + r + 0.3, top, 0, 0.26)
        for (const j of [-1, 1]) f.block(out.hit, u + j * (r + 0.15) - 0.15, z - 0.2, u + j * (r + 0.15) + 0.15, top, 0.25, 0.49)
      }
      if (fine) {
        f.block(m, 28.4, 1.17, 30.05, 2.04, 0, 0.145, lead)
        f.panel(m, 28.47, 1.23, 29.98, 1.98, 0.148, worn)
        for (const x of [28.58, 29.07, 29.56]) f.panel(m, x, 1.36, x + 0.34, 1.86, 0.152, block)
        f.block(m, 30.46, 1.35, 31.29, 1.87, 0, 0.065, dark)
        // Three roof lights sit just above the eaves on the tiled pitch.
        for (const x of [13, 26.8, 41.5]) {
          const p = (u: number, v: number, h: number): V3 => [x + u, -12.3 + v - h * 0.82, 14.31 + (v * 17.76) / 12.38 + h * 0.57]
          m.face([p(-0.45, 0.69, 0.055), p(0.45, 0.69, 0.055), p(0.45, 1.08, 0.055), p(-0.45, 1.08, 0.055)], glass)
          tube(
            m,
            [p(-0.45, 0.69, 0.055), p(0.45, 0.69, 0.055), p(0.45, 1.08, 0.055), p(-0.45, 1.08, 0.055), p(-0.45, 0.69, 0.055)],
            0.045,
            5,
            lead,
          )
        }
      }
    }
    const end = new Face([s === 1 ? 44.64 : 6.94, 0.08, 0], [s, 0, 0])
    facade(out, end, 24.6, -1, 14.39, wall, s === 1 ? [[lancet(2.85, 5.84, 'glass', fine), -8.74, 7.61]] : [], fine)
    if (fine && s === 1) {
      for (const u of [-2, 0, 2]) end.panel(m, u - 0.31, 24.26, u + 0.31, 26.17, 0.16, glass)
    }
  }
  // Stop the low courses at the door jambs, instead of passing through the leaves.
  for (const z of [0.38, 2.56, 13.97]) {
    const paint = z < 1 ? worn : trim
    if (z > 10) sweep(m, nave, course, z, paint, true)
    else {
      sweep(m, [[36.16, -12.22], nave[1], nave[2], nave[3], nave[0], [9.75, -12.22]], course, z, paint)
      for (const [x, X] of [
        [12.05, 16],
        [18.86, 33.64],
      ])
        sweep(
          m,
          [
            [x, -12.22],
            [X, -12.22],
          ],
          course,
          z,
          paint,
        )
    }
  }
  roof(m, 6.89, 44.74, 0.08, 12.38, 14.31, 32.07)

  const choir: V2[] = [
    [44.62, -5.24],
    [54.98, -5.24],
    [58.11, -2.14],
    [58.11, 2.52],
    [54.98, 5.62],
    [44.62, 5.62],
  ]
  prism(out.hit, choir, -1, 14.53)
  for (let i = 0; i < 5; i++) {
    const [x, y] = choir[i],
      [X, Y] = choir[i + 1],
      w = Math.hypot(X - x, Y - y),
      f = new Face([(x + X) / 2, (y + Y) / 2, 0], [(Y - y) / w, (x - X) / w, 0])
    facade(
      out,
      f,
      w,
      -1,
      14.57,
      wall,
      i === 0 || i === 4
        ? [
            [light, -2.5, 3.12],
            [light, 2.5, 3.12],
          ]
        : [[light, 0, 3.12]],
      fine,
    )
  }
  for (const z of [2.56, 14.1]) sweep(m, choir, course, z, trim, true)
  for (const s of [-1, 1]) {
    out.put(pier, [57.91, 0.19 + 2.32 * s, 0], pi / 2 + (s * pi) / 8)
    out.put(pier, [54.9, 0.19 + 5.25 * s, 0], pi / 2 + (s * pi * 3) / 8)
  }
  roof(m, 44.62, 55, 0.19, 5.5, 14.5, 23.88, 3.19)
  for (const [x, X, y, r, z, h] of [
    [44.64, 54.76, -8.71, 3.5, 3.69, 7.11],
    [44.64, 53.53, 9.37, 3.78, 9.82, 13.63],
  ]) {
    const part = new Part(),
      w = X - x
    for (const mesh of [part.m, part.hit]) box(mesh, [0, 0, -1], w, 2 * r, z + 1, 0, wall)
    roof(part.m, -w / 2 - 0.02, w / 2 + 0.04, 0, r + 0.12, z, h)
    const f = new Face([0, -r, 0], [0, -1, 0])
    for (const u of [-0.32 * w, 0, 0.32 * w]) {
      f.block(part.m, u - 0.63, z - 2.59, u + 0.63, z - 0.54, 0, 0.06, trim)
      f.panel(part.m, u - 0.49, z - 2.47, u + 0.49, z - 0.69, 0.074, glass)
      f.block(part.m, u - 0.04, z - 2.48, u + 0.04, z - 0.69, 0.066, 0.12, trim)
    }
    if (fine) {
      const sign = y < 0 ? 1 : -1
      const end = new Face([(sign * w) / 2, 0, 0], [sign, 0, 0])
      for (const u of [-1.4, 1.4]) {
        end.block(part.m, u - 0.63, z - 2.59, u + 0.63, z - 0.54, 0, 0.06, trim)
        end.panel(part.m, u - 0.49, z - 2.47, u + 0.49, z - 0.69, 0.074, glass)
        end.block(part.m, u - 0.04, z - 2.48, u + 0.04, z - 0.69, 0.066, 0.12, trim)
      }
      // Tall north sacristy has a lower storey as well as the upper lights.
      for (const face of [f, end]) {
        const n = face === f ? 3 : 2
        for (let i = 0; i < n; i++) {
          const u = face === f ? 0.32 * w * (i - 1) : 2.8 * (i - 0.5)
          for (const y0 of y > 0 ? [z - 2.59, 2.34] : [z - 2.59]) {
            if (y0 === 2.34) {
              face.block(part.m, u - 0.63, y0, u + 0.63, y0 + 2.05, 0, 0.06, trim)
              face.panel(part.m, u - 0.49, y0 + 0.12, u + 0.49, y0 + 1.9, 0.074, glass)
              face.block(part.m, u - 0.04, y0 + 0.11, u + 0.04, y0 + 1.9, 0.066, 0.12, trim)
            }
            face.block(part.m, u - 0.71, y0 - 0.13, u + 0.71, y0 + 0.02, 0, 0.19, worn)
            for (let j = 1; j < 6; j++) face.panel(part.m, u - 0.49, y0 + j * 0.32, u + 0.49, y0 + j * 0.32 + 0.024, 0.092, lead)
            for (const s of [-1, 1]) face.panel(part.m, u + s * 0.26 - 0.012, y0 + 0.12, u + s * 0.26 + 0.012, y0 + 1.89, 0.089, lead)
          }
        }
      }
      end.panel(part.m, -0.2, z + 0.43, 0.2, z + 1.43, 0.08, glass)
    }
    out.put(part, [(x + X) / 2, y, 0], y < 0 ? 0 : pi)
  }
}

export default landmark({
  title: 'Liebfrauen-Überwasser',
  sources: [
    'Geobasis NRW LoD2, DENW49AL00009N2e, and DOP, EPSG:25832',
    'https://commons.wikimedia.org/wiki/File:Muenster-100725-15958-Überwasserkirche.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Ueberwasserkirche_main_portal.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Überwasserkirche_--_2025_--_9926.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Überwasserkirche,_2011-11_CN-06.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster-100725-16359-Überwasserkirche.jpg',
  ],
  // Origin at the tower centre, x along the nave. The ground falls towards the Aa.
  at: [109.2, 192.65],
  bearing: 175.62,
  z: 54.49,
  build({ fine }) {
    const out = new Part()
    tower(out, fine)
    hall(out, fine)
    chapel(out, fine)
    if (fine) {
      // The short square stone posts in CN-06 follow the sloping east edge
      // at 2.22 m centres. Only their tops are bevelled.
      const post = new Part(),
        stone: Paint = { mat: 'concrete', tint: '#82776b' }
      const foot: V2[] = [
        [-0.148, -0.148],
        [0.148, -0.148],
        [0.148, 0.148],
        [-0.148, 0.148],
      ]
      sweep(
        post.m,
        foot,
        [
          [0, -0.14],
          [0, 0.745],
          [-0.015, 0.76],
        ],
        0,
        stone,
        true,
      )
      post.m.face(
        foot.map(([x, y]) => [x * 0.899, y * 0.899, 0.76]),
        stone,
      )
      box(post.hit, [0, 0, -0.14], 0.296, 0.296, 0.9)
      const levels = [0.494, 0.444, 0.399, 0.381, 0.369, 0.342, 0.311, 0.289, 0.272, 0.236, 0.207]
      for (const [i, z] of levels.entries()) out.put(post, [48.996 + i * 0.7086, -36.759 + i * 2.102, z], -0.325)
    }
    return out
  },
})
