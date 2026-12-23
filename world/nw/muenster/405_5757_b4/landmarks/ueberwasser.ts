import { front, GOLD, mould } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, sweep, tube } from '../../../../../kit/shapes.ts'

const wall: Paint = { mat: 'rustic', tint: '#bda37f' },
  block: Paint = { mat: 'ashlar', tint: '#cbbb9d' },
  trim: Paint = { mat: 'stone', tint: '#d8c39c' },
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
    fill = blind ? { mat: 'ashlar' as const, tint: '#bdaa8c' } : bell ? shade : glass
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
      for (let y = 0.22; y < z - 0.2 * r; y += bell ? 0.235 : 0.47)
        f.panel(m, ((s - 1) * r) / 2 + 0.035, y, ((s + 1) * r) / 2 - 0.035, y + (bell ? 0.067 : 0.022), d - 0.012, lead)
      if (!bell)
        for (const dx of [-0.25, 0, 0.25]) {
          const x = (s / 2 + dx) * r
          f.panel(m, x - 0.012, 0.03, x + 0.012, z - 0.18 * r, d - 0.023, lead)
        }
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
  if (kind === 'glass') {
    // A dense lead grid under the much heavier bars holding the lights.
    for (let i = 1; i < 12; i++) {
      const u = r * (i / 6 - 1)
      if (i % 3) f.panel(m, u - 0.009, 0.03, u + 0.009, z - r * 0.18, d - 0.032, lead)
    }
    for (let v = 0.21; v < z - 0.31; v += 0.47) f.panel(m, -r + 0.04, v, r - 0.04, v + 0.009, d - 0.031, lead)
    for (let v = 0.88; v < z - 0.31; v += 1.88) f.block(m, -r, v, r, v + 0.036, d + 0.016, d + 0.068, dark)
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
  } else if (bell) {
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

function portal(fine: boolean) {
  const p = new Part(),
    m = p.m,
    f = front()
  f.block(m, -1.62, 0, 1.62, 3.54, 0, 0.13, { mat: 'wood', tint: '#402c24' })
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
  for (const x of [-1.52, -0.93, -0.33, 0.33, 0.93, 1.52]) f.block(m, x - 0.025, 0.02, x + 0.025, 3.45, 0.13, 0.166, shade)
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
    for (const z of [0.35, 1.8, 3.2]) f.block(m, s * 0.91 - 0.71, z, s * 0.91 + 0.71, z + 0.054, 0.16, 0.193, shade)
    f.block(m, s * 0.39 - 0.035, 1, s * 0.39 + 0.035, 1.36, 0.16, 0.23, GOLD)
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
      box(out.hit, [-7.42, 0, -0.8], 1.02, 6.38, 8)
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
      if (i) lights.push([[light, trefoil, light, foil, light, trefoil][i - 1], (-s * (x + bays[i - 1])) / 2, 3.04])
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
    if (s === -1)
      for (const u of [10.9, 17.43, 29.11]) {
        const z = u < 19 ? 0.31 : 0.04
        f.block(m, u - 1.08, z, u + 1.08, 2.88, 0, 0.24, block)
        f.block(m, u - 0.89, z, u + 0.89, 2.68, 0.22, 0.26, { mat: 'paint', tint: '#3c382e' })
        f.block(m, u - 0.025, z, u + 0.025, 2.68, 0.26, 0.28, shade)
        if (fine) {
          for (const j of [-1, 1]) {
            f.block(m, u + j * 0.17 - 0.023, 1.28, u + j * 0.17 + 0.023, 1.57, 0.281, 0.335, GOLD)
            for (let k = 1; k <= 5; k++) {
              const x = u + j * k * 0.155
              f.panel(m, x - 0.012, z, x + 0.012, 2.67, 0.271, shade)
            }
          }
        }
        if (u < 19)
          m.face(
            arch(u, 2.66, 0.9, 0.91)
              .map(([x, y]) => f.at(x, y, 0.26))
              .reverse(),
            shade,
          )
      }
    const end = new Face([s === 1 ? 44.64 : 6.94, 0.08, 0], [s, 0, 0])
    facade(out, end, 24.6, -1, 14.39, wall, s === 1 ? [[lancet(2.85, 5.84, 'glass', fine), -8.74, 7.61]] : [], fine)
    if (fine && s === 1) {
      for (const u of [-2, 0, 2]) end.panel(m, u - 0.31, 24.26, u + 0.31, 26.17, 0.16, glass)
    }
  }
  for (const z of [0.38, 2.56, 13.97]) sweep(m, nave, course, z, z < 1 ? worn : trim, true)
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
    return out
  },
})
