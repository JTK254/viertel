// The copper top of the Stadthausturm: a square core with a gallery, four slender turrets, an open lantern with bells and a curved spire.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { mix, type Colour } from '../../../../../kit/materials.ts'
import { box, Face, lathe, random, tube } from '../../../../../kit/shapes.ts'
import { DARK } from './stadthausturm-stone.ts'

/** Middle of the spire, half sizes of the core, place of the turrets around the middle. */
const MID: V2 = [0.05, -0.1],
  CORE: V2 = [1.65, 1.92],
  TURRET: V2 = [2.63, 1.01]
/** Floor of the lower gallery. */
const floor0 = 34.0,
  /** Mean colour of the four sides of the core, for the version seen from far away. */
  FAR_SIDE = ['#86ad9c', '#566c63', '#65807a', '#566c63'],
  FAR_GREEN = '#86ad9c'
const green = (tint: string, mat: 'copper' | 'plain' = 'plain'): Paint => ({ mat, tint }),
  GREENS = ['#9ccab5', '#a9d4c0', '#93c0ab', '#a2cfba', '#8bb7a3', '#b0d9c6'],
  SHADE = green('#566a61'),
  POST = green('#9dbdaf'),
  /** What rain has left on the copper: black under every ledge, rust where iron nails sit, bare pale green where it washes clean. */
  BLACK = '#363b37',
  RUST = '#a98a55',
  CLEAN = '#bfe0cf',
  OAK: Paint = { mat: 'wood', tint: '#4a332b' },
  BRONZE: Paint = { mat: 'metal', tint: '#5d5443' }

type Point = { p: V3; n: V3; u: number; v: number }
/** Colour of the copper at a height, on a side, at one of the points across it; `own` is the colour of the plate. */
type Wear = (side: number, across: number, z: number, own: Colour) => Colour
/** Grid of points like Mesh.sheet, but every point has its own colour, so that streaks run softly down a plate. */
export function streaked(m: Mesh, rows: number, cols: number, at: (r: number, c: number) => Point, tint: (r: number, c: number) => Colour) {
  const first = m.verts
  for (let r = 0; r <= rows; r++)
    for (let c = 0; c <= cols; c++) {
      const q = at(r, c)
      m.paint({ mat: 'plain', tint: tint(r, c) })
      m.vert(q.p[0], q.p[1], q.p[2], q.n[0], q.n[1], q.n[2], q.u, q.v)
    }
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const a = first + r * (cols + 1) + c,
        d = a + cols + 1
      m.tri(a, a + 1, d)
      m.tri(a + 1, d + 1, d)
    }
}
/** Rain marks: black runs hang from every ledge, `grime` says how black a side is as a whole (0 clean, 1 black with pale runs). */
export function weather(seed: string, ledges: readonly number[], grime: (side: number, z: number) => number, rust = 0.24): Wear {
  const r = random(seed + ' rain'),
    list = Array.from({ length: 211 }, () => [r() < 0.45 ? r.range(0.45, 1) : r() * 0.25, r.range(0.25, 1.7), r(), r()] as const)
  return (side, across, z, own) => {
    // the ledge above this point; the runs hang from it
    let i = 0
    while (i < ledges.length && ledges[i] <= z + 1e-6) i++
    const drop = (ledges[i] ?? z + 9) - z,
      q = list[(side * 37 + across * 11 + i * 53) % 211],
      g = grime(side, z),
      run = q[0] * Math.max(0, 1 - drop / q[1]),
      edge = Math.max(0, 1 - drop / 0.14) * 0.35
    let c: Colour = own
    if (q[2] > 0.72) c = mix(c, CLEAN, 0.45 * (1 - g))
    if (q[3] < rust) c = mix(c, RUST, 0.8 * Math.max(0, 1 - drop / 0.6) * (1 - g * 0.6))
    return mix(c, BLACK, Math.min(0.92, run * (0.55 + g) + edge + g * (0.35 + 0.6 * q[2])))
  }
}
/** Upright body with `n` flat sides over a profile of [corner radius, height]. Bends along the height are smooth where they are gentle. */
function facets(
  m: Mesh,
  c: V3,
  n: number,
  prof: readonly V2[],
  turn: number,
  paint: (side: number, row: number) => Paint,
  wear?: Wear,
  across = 6,
) {
  const flat = Math.cos(Math.PI / n),
    slope = (i: number): V2 | null => {
      if (i < 0 || i + 1 >= prof.length) return null
      const dz = prof[i + 1][1] - prof[i][1],
        dr = (prof[i + 1][0] - prof[i][0]) * flat,
        l = Math.hypot(dz, dr)
      return l < 1e-6 ? null : [dz / l, -dr / l]
    },
    blend = (a: V2, b: V2 | null): V2 => {
      if (!b || a[0] * b[0] + a[1] * b[1] < 0.8) return a
      const l = Math.hypot(a[0] + b[0], a[1] + b[1])
      return [(a[0] + b[0]) / l, (a[1] + b[1]) / l]
    }
  for (let i = 0; i + 1 < prof.length; i++) {
    const me = slope(i)
    if (!me) continue
    const N = [blend(me, slope(i - 1)), blend(me, slope(i + 1))]
    for (let k = 0; k < n; k++) {
      m.paint(paint(k, i))
      const a = turn + (k / n) * Math.PI * 2,
        b = a + (Math.PI * 2) / n,
        mid = (a + b) / 2
      if (wear) {
        const rows = Math.max(1, Math.ceil(Math.abs(prof[i + 1][1] - prof[i][1]) / 0.32)),
          p = paint(k, i),
          own = typeof p === 'string' ? GREENS[0] : (p.tint ?? GREENS[0]),
          half = Math.sin(Math.PI / n)
        streaked(
          m,
          rows,
          across,
          (r, q) => {
            const f = r / rows,
              R = prof[i][0] * (1 - f) + prof[i + 1][0] * f,
              z = prof[i][1] * (1 - f) + prof[i + 1][1] * f,
              s = q / across,
              nr = N[0][0] * (1 - f) + N[1][0] * f,
              nz = N[0][1] * (1 - f) + N[1][1] * f
            return {
              p: [c[0] + (Math.cos(a) * (1 - s) + Math.cos(b) * s) * R, c[1] + (Math.sin(a) * (1 - s) + Math.sin(b) * s) * R, c[2] + z],
              n: [Math.cos(mid) * nr, Math.sin(mid) * nr, nz],
              u: R * half * (2 * s - 1),
              v: z,
            }
          },
          (r, q) => wear(k, q, prof[i][1] + ((prof[i + 1][1] - prof[i][1]) * r) / rows, own),
        )
        continue
      }
      m.sheet(2, 2, (r, q) => {
        const [R, z] = prof[i + r],
          t = q ? b : a,
          w = R * Math.sin(Math.PI / n)
        return {
          p: [c[0] + Math.cos(t) * R, c[1] + Math.sin(t) * R, c[2] + z],
          n: [Math.cos(mid) * N[r][0], Math.sin(mid) * N[r][0], N[r][1]],
          u: q ? w : -w,
          v: z,
        }
      })
    }
  }
}
const corners = (n: number, r: number, turn: number): V2[] =>
  Array.from({ length: n }, (_, k): V2 => [Math.cos(turn + (k / n) * 6.28319) * r, Math.sin(turn + (k / n) * 6.28319) * r])
/** Plates of slightly different green, always the same ones; `dim` below 1 for the streaky sides away from the sun. */
const plates = (seed: string, dim = 1) => {
  const r = random(seed),
    list = Array.from({ length: 97 }, () => ({ tint: r.pick(GREENS), k: r.range(0.9, 1.05) * dim }))
  return (k: number, i: number): Paint => ({ mat: 'plain', ...list[(k * 31 + i * 17) % 97] })
}

/** Band cut from thick sheet that follows a line of [distance from the middle, height], standing upright at angle `a`. */
function ribbon(m: Mesh, a: number, line: readonly V2[], z: number, deep: number, wide: number) {
  const c = Math.cos(a),
    s = Math.sin(a),
    rim = line.map(([r, h], i) => {
      const p = line[Math.max(0, i - 1)],
        q = line[Math.min(line.length - 1, i + 1)],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
        n: V2 = [((q[1] - p[1]) / l) * deep, (-(q[0] - p[0]) / l) * deep],
        P = (k: number, w: number): V3 => {
          const R = r + n[0] * k
          return [c * R - s * w, s * R + c * w, z + h + n[1] * k]
        }
      return [P(1, -wide), P(1, wide), P(-1, wide), P(-1, -wide)]
    })
  for (let i = 0; i + 1 < rim.length; i++)
    for (let k = 0; k < 4; k++) m.face([rim[i][k], rim[i][(k + 1) % 4], rim[i + 1][(k + 1) % 4], rim[i + 1][k]])
  m.face([...rim[0]].reverse())
  m.face(rim[rim.length - 1])
}
/** Little onion of six bent copper bands. */
function crown(m: Mesh, z: number, r: number, h: number) {
  const line: V2[] = [
    [0.55, 0],
    [0.88, 0.18],
    [1, 0.42],
    [0.94, 0.64],
    [0.68, 0.84],
    [0.34, 0.96],
    [0.06, 1],
  ]
  m.paint(green('#a9cdbc'))
  for (let k = 0; k < 6; k++)
    ribbon(
      m,
      ((k + 0.5) / 6) * 6.28319,
      line.map(([q, v]): V2 => [q * r, v * h]),
      z,
      0.028,
      0.022,
    )
}
/** Great crown on the spire: eight bands swing out over the rim and curl in again, eight more rise from between them. */
function greatCrown(m: Mesh) {
  const low: V2[] = [
      [0.45, -0.05],
      [0.45, 0.08],
      [0.52, 0.22],
      [0.63, 0.36],
      [0.69, 0.52],
      [0.68, 0.68],
      [0.6, 0.82],
      [0.48, 0.91],
      [0.38, 0.9],
      [0.35, 0.82],
      [0.41, 0.76],
    ],
    high: V2[] = [
      [0.26, 0.5],
      [0.28, 0.66],
      [0.37, 0.8],
      [0.46, 0.94],
      [0.47, 1.08],
      [0.4, 1.23],
      [0.27, 1.35],
      [0.13, 1.43],
      [0.04, 1.46],
    ]
  for (let k = 0; k < 8; k++) {
    m.paint(green(k % 2 ? '#9fc8b5' : '#aed3c2'))
    ribbon(m, (k / 8) * 6.28319, low, 0, 0.05, 0.03)
    m.paint(green('#94bfac'))
    ribbon(m, ((k + 0.5) / 8) * 6.28319, high, 0, 0.042, 0.026)
  }
}
/** The vane, cut from sheet copper: three long feathers, a ragged middle and a basket of thin bars. Drawn flat, u to the right, v up. */
const VANE: V2[][] = [
  ...[0, 1, 2].map((i): V2[] => {
    const v = 0.14 - 0.115 * i,
      l = 1.22 - 0.17 * i
    return [
      [0, v - 0.045],
      [-l, v - 0.03],
      [-l - 0.08, v + 0.03],
      [-l + 0.05, v + 0.035],
      [0, v + 0.05],
    ]
  }),
  [
    [-0.24, 0.02],
    [-0.16, -0.2],
    [-0.02, -0.15],
    [0.08, -0.31],
    [0.19, -0.24],
    [0.16, -0.08],
    [0.3, 0.02],
    [0.24, 0.17],
    [0.1, 0.16],
    [0.05, 0.27],
    [-0.08, 0.2],
  ],
  ...(
    [
      [0.24, 0.1, 0.62, 0.13],
      [0.22, -0.04, 0.6, -0.01],
      [0.16, -0.2, 0.56, -0.17],
      [0.55, -0.2, 0.585, 0.13],
    ] as const
  ).map(([a, b, c, d]): V2[] => [
    [a, b],
    [c, b],
    [c, d],
    [a, d],
  ]),
]
function vane(m: Mesh, c: V3, turn: number, list: V2[][]) {
  m.paint(green('#a6d0bf'))
  for (const ring of list)
    for (const s of [1, -1]) {
      const q = ring.map(([u, v]): V3 => [
        c[0] + Math.cos(turn) * u + Math.sin(turn) * 0.008 * s,
        c[1] + Math.sin(turn) * u - Math.cos(turn) * 0.008 * s,
        c[2] + v,
      ])
      m.face(s > 0 ? q : q.reverse())
    }
}

function turret(fine: boolean, seed: string, dirt: number): Part {
  const p = new Part(),
    m = p.m,
    skin = plates(seed),
    // the sides to the south-west are washed clean, the others are black
    wear = weather(seed, [32.24, 33.62, 34.36, 36.3, 37.66, 37.98], (k, z) => {
      const a = ((k + 0.5) / 6) * 6.28319
      return Math.max(0, Math.min(0.9, dirt - 0.24 * Math.cos(a + 0.785) + (z < 32.3 ? 0.06 : 0)))
    }),
    o: V3 = [0, 0, 0],
    hood: V2[] = [
      [0.9, 33.74],
      [0.79, 33.98],
      [0.75, 34.3],
      [0.79, 34.36],
      [0.76, 34.62],
      [0.77, 34.95],
      [0.8, 35.3],
      [0.78, 35.62],
      [0.68, 35.95],
      [0.56, 36.2],
      [0.61, 36.3],
      [0.54, 36.5],
      [0.51, 36.78],
      [0.55, 37.08],
      [0.52, 37.35],
      [0.45, 37.6],
      [0.48, 37.66],
      [0.42, 37.82],
      [0.3, 37.95],
      [0, 37.98],
    ]
  if (!fine) {
    const c = green(FAR_GREEN)
    facets(
      m,
      o,
      6,
      [
        [0.75, 26.3],
        [0.75, 32.28],
      ],
      0,
      () => c,
    )
    facets(
      m,
      o,
      6,
      [
        [0.7, 32.28],
        [0.7, 33.5],
      ],
      0,
      () => ({ mat: 'plain', tint: '#33443c' }),
    )
    facets(
      m,
      o,
      6,
      [
        [0.7, 33.5],
        [0.9, 33.74],
        [0.75, 34.3],
        [0.8, 35.3],
        [0.56, 36.2],
        [0.61, 36.3],
        [0.51, 36.78],
        [0.55, 37.08],
        [0.42, 37.82],
        [0, 37.98],
      ],
      0,
      () => c,
    )
    for (const s of [0, 1]) box(m, [0, 0, 37.95], s ? 0.42 : 0.05, s ? 0.05 : 0.42, 0.42, 0, c)
    box(m, [0, 0, 38.37], 0.05, 0.05, 0.45, 0, c)
    return p
  }
  // shaft of copper plates
  const rows = [26.3, 27.9, 28.8, 29.7, 30.6, 31.45, 32.24]
  facets(
    m,
    o,
    6,
    rows.map((z): V2 => [0.75, z]),
    0,
    skin,
    wear,
    4,
  )
  for (const z of rows.slice(2, -1))
    facets(
      m,
      o,
      6,
      [
        [0.75, z - 0.02],
        [0.765, z],
        [0.75, z + 0.02],
      ],
      0,
      () => SHADE,
    )
  facets(
    m,
    o,
    6,
    [
      [0.75, 32.2],
      [0.8, 32.24],
      [0.8, 32.31],
      [0.72, 32.33],
      [0, 32.33],
    ],
    0,
    () => POST,
  )
  // open room with six posts
  for (const [i, [x, y]] of corners(6, 0.68, 0).entries()) box(m, [x, y, 32.3], 0.13, 0.13, 1.2, (i / 6) * 6.28319, POST)
  facets(
    m,
    o,
    6,
    [
      [0.54, 32.3],
      [0.54, 33.5],
    ],
    0,
    k => (k % 3 ? DARK : OAK),
  )
  facets(
    m,
    o,
    6,
    [
      [0.5, 33.44],
      [0.76, 33.44],
      [0.76, 33.62],
      [0.88, 33.68],
      [0.9, 33.74],
    ],
    0,
    (_, i) => (i ? SHADE : DARK),
  )
  facets(m, o, 6, hood, 0, (k, i) => ([2, 9, 15].includes(i) ? SHADE : skin(k, i > 9 ? 3 : i > 2 ? 2 : 1)), wear, 4)
  crown(m, 37.95, 0.27, 0.44)
  tube(
    m,
    [
      [0, 0, 37.95],
      [0, 0, 38.85],
    ],
    0.018,
    5,
    POST,
  )
  // small vane
  for (const s of [0, 1]) {
    const f = new Face([0, 0, 0], s ? [0, 1, 0] : [0, -1, 0])
    f.panel(m, -0.15, 38.48, 0.15, 38.72, 0.004, green('#a0c2b3'))
  }
  return p
}

function bell(): Part {
  const p = new Part()
  lathe(
    p.m,
    [0, 0, 0],
    [
      [0.19, 0],
      [0.17, 0.05],
      [0.125, 0.16],
      [0.105, 0.28],
      [0.07, 0.34],
      [0, 0.36],
    ],
    12,
    BRONZE,
  )
  tube(
    p.m,
    [
      [0, 0, 0.34],
      [0, 0, 0.6],
    ],
    0.02,
    4,
    OAK,
  )
  return p
}
/** Turned wooden baluster, flat as cut from a board. */
function board(h: number): Part {
  const p = new Part(),
    f = new Face([0, 0, 0], [0, -1, 0]),
    w: V2[] = [
      [0.055, 0],
      [0.055, 0.14],
      [0.03, 0.22],
      [0.062, 0.45],
      [0.03, 0.72],
      [0.055, 0.82],
      [0.055, 1],
    ],
    ring: V2[] = [...w.map(([x, v]): V2 => [x, v * h]), ...[...w].reverse().map(([x, v]): V2 => [-x, v * h])]
  for (const [d, r] of [
    [0.02, ring],
    [-0.02, [...ring].reverse()],
  ] as [number, V2[]][])
    p.m.face(
      r.map(q => f.at(q[0], q[1], d)),
      OAK,
    )
  return p
}
/** Wooden railing between copper posts along a closed outline. */
function gallery(out: Part, ring: V2[], z0: number, z1: number, post: number, fine: boolean, seed: string) {
  const m = out.m,
    skin = plates(seed),
    part = board(z1 - z0 - 0.2)
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      t = Math.atan2(b[1] - a[1], b[0] - a[0]),
      c = Math.cos(t),
      s = Math.sin(t),
      mid: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
    if (!fine) {
      const f = new Face([a[0], a[1], 0], [s, -c, 0])
      f.panel(m, 0, z0, L, z1 - 0.1, 0, { mat: 'wood', tint: '#4f4036' })
      f.panel(m, 0, z1 - 0.1, L, z1, 0, green('#93b3a5'))
      return
    }
    box(m, [a[0], a[1], z0 - 0.05], post, post, z1 - z0 + 0.1, t, skin(i, 1))
    box(m, [mid[0], mid[1], z1 - 0.11], L, post * 0.75, 0.11, t, skin(i, 2), true)
    box(m, [mid[0], mid[1], z0], L, post * 0.6, 0.09, t, skin(i, 3), true)
    const n = Math.floor((L - post) / 0.165)
    for (let k = 0; k < n; k++) {
      const u = post / 2 + ((L - post) * (k + 0.5)) / n
      out.put(part, [a[0] + c * u, a[1] + s * u, z0 + 0.09], t)
    }
  })
}

export function spire(out: Part, fine: boolean) {
  const m = out.m,
    [cx, cy] = MID,
    [hx, hy] = CORE,
    skins = ['core', 'core s', 'core e', 'core n'].map(q => plates(q)),
    // west side clean, the slots between the turrets and the back black with pale runs
    wear = weather('core', [27.2, 32.45, 33.86, floor0], k => [0.1, 0.72, 0.6, 0.72][k]),
    o: V3 = [cx, cy, 0],
    floor = floor0
  // ---- core: copper plates, a row of windows, gallery on top
  const ring: V2[] = [
    [cx - hx, cy - hy],
    [cx + hx, cy - hy],
    [cx + hx, cy + hy],
    [cx - hx, cy + hy],
  ]
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % 4],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]),
      z = fine ? [24, 27.2, 28.6, 29.9, 31.1, 32.2, 33.3, floor] : [24, floor],
      n = fine ? 5 : 1
    for (let r = 0; r + 1 < z.length; r++)
      for (let k = 0; k < n; k++) {
        if (!fine) {
          f.panel(m, 0, z[r], L, z[r + 1], 0, green(FAR_SIDE[i]))
          continue
        }
        const p = skins[i](k, r),
          own = typeof p === 'string' ? GREENS[0] : (p.tint ?? GREENS[0]),
          rows = Math.ceil((z[r + 1] - z[r]) / 0.4),
          at = (a: number, c: number): V2 => [(L * (k + c / 4)) / n, z[r] + ((z[r + 1] - z[r]) * a) / rows]
        streaked(
          m,
          rows,
          4,
          (a, c) => {
            const [u, v] = at(a, c)
            return { p: f.at(u, v), n: f.n, u, v }
          },
          (a, c) => wear(i, k * 4 + c, at(a, c)[1], own),
        )
      }
    if (fine) for (const v of z.slice(2, 5)) f.block(m, 0, v - 0.015, L, v + 0.015, 0, 0.015, SHADE)
    if (i % 2 === 0)
      for (const u of [-1, 0, 1]) {
        const c = L / 2 + u * 1.0,
          w = 0.4
        f.panel(m, c - w, 32.52, c + w, 33.25, fine ? 0.025 : 0.12, DARK)
        if (!fine) continue
        for (const q of [-w, 0, w]) f.block(m, c + q - 0.035, 32.5, c + q + 0.035, 33.27, 0, 0.05, q ? POST : OAK)
        f.block(m, c - w - 0.05, 33.25, c + w + 0.05, 33.33, 0, 0.09, POST)
        f.block(m, c - w - 0.05, 32.45, c + w + 0.05, 32.52, 0, 0.07, POST)
      }
    f.block(m, -0.06, floor - 0.14, L + 0.06, floor, 0, 0.06, fine ? SHADE : POST)
  })
  m.face(
    ring.map(q => [q[0], q[1], floor] as V3),
    green('#7f988d'),
  )
  gallery(
    out,
    ring.map(([x, y]): V2 => [x - Math.sign(x - cx) * 0.06, y - Math.sign(y - cy) * 0.06]),
    floor,
    35.2,
    0.16,
    fine,
    'low',
  )
  // ---- turrets
  const one = turret(fine, 'one', 0.2),
    two = fine ? turret(fine, 'two', 0.42) : one
  for (const [i, [x, y]] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].entries())
    out.put(i > 1 ? two : one, [cx + x * TURRET[0], cy + y * TURRET[1], 0])
  // ---- eight-sided storey with windows, second gallery, open lantern
  const G = 1.38,
    eave = 39.78
  if (!fine) {
    facets(
      m,
      o,
      8,
      [
        [G, floor],
        [G, 37.2],
      ],
      0,
      () => green('#5d766c'),
    )
    facets(
      m,
      o,
      8,
      [
        [G, 37.2],
        [G, 38.24],
      ],
      0,
      () => ({ mat: 'wood', tint: '#54483c' }),
    )
    facets(
      m,
      o,
      8,
      [
        [1.0, 38.24],
        [1.0, 39.6],
      ],
      0,
      () => ({ mat: 'plain', tint: '#2f3a35' }),
    )
    facets(
      m,
      o,
      8,
      [
        [1.2, 39.5],
        [1.36, 39.78],
        [1.14, 40.2],
        [1.08, 40.86],
        [1.21, 40.96],
        [1.04, 41.35],
        [1.13, 42.1],
        [0.93, 42.56],
        [0.79, 42.72],
        [0.75, 43.62],
        [0.83, 43.76],
        [0.68, 44.2],
        [0.73, 44.34],
        [0.63, 44.86],
        [0.48, 45.0],
        [0, 45.12],
      ],
      0,
      () => green(FAR_GREEN),
    )
    // the crown as eight bent strips, seen from both sides
    m.paint(green('#8fb9a6'))
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * 6.28319,
        w = 0.055,
        line: V2[] = [
          [0.45, 45.1],
          [0.69, 45.62],
          [0.58, 45.95],
          [0.4, 46.32],
          [0.05, 46.56],
        ],
        P = ([r, z]: V2, s: number): V3 => [cx + Math.cos(a) * r - Math.sin(a) * w * s, cy + Math.sin(a) * r + Math.cos(a) * w * s, z]
      for (let i = 0; i + 1 < line.length; i++) {
        const q = [P(line[i], -1), P(line[i], 1), P(line[i + 1], 1), P(line[i + 1], -1)]
        m.face(q)
        m.face(q.reverse())
      }
    }
    box(m, [cx, cy, 45.1], 0.08, 0.08, 4.9, 0, { mat: 'metal', tint: '#5f6257' })
    vane(m, [cx, cy, 49.3], 0.75, [
      [
        [0.3, -0.18],
        [0.6, -0.18],
        [0.6, 0.12],
        [0.1, 0.24],
        [-1.25, 0.19],
        [-0.9, -0.12],
      ],
    ])
    return
  }
  facets(
    m,
    o,
    8,
    [
      [G - 0.08, floor],
      [G - 0.08, 35.0],
      [G - 0.08, 36.1],
      [G - 0.08, 37.05],
    ],
    0,
    plates('oct'),
    weather('oct', [35.95, 37.0], () => 0.62),
    4,
  )
  const side = corners(8, G - 0.08, 0)
  side.forEach((a, i) => {
    const b = side[(i + 1) % 8],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      f = new Face([cx + a[0], cy + a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0])
    f.panel(m, 0.2, 36.18, L - 0.2, 36.88, 0.02, DARK)
    for (const u of [0.17, L / 2, L - 0.17]) f.block(m, u - 0.03, 36.15, u + 0.03, 36.9, 0, 0.045, OAK)
    f.block(m, 0.1, 36.88, L - 0.1, 36.95, 0, 0.08, POST)
    f.block(m, 0.1, 36.1, L - 0.1, 36.17, 0, 0.06, POST)
    if (i === 1) f.block(m, 0.18, floor, L - 0.18, 35.9, 0, 0.03, green('#728a80'))
  })
  facets(
    m,
    o,
    8,
    [
      [G - 0.08, 37.02],
      [G + 0.06, 37.08],
      [G + 0.06, 37.18],
      [0, 37.18],
    ],
    0,
    () => SHADE,
  )
  gallery(
    out,
    corners(8, G - 0.04, 0).map(([x, y]): V2 => [cx + x, cy + y]),
    37.18,
    38.24,
    0.13,
    true,
    'high',
  )
  for (const [i, [x, y]] of corners(8, 1.14, 0).entries()) box(m, [cx + x, cy + y, 37.15], 0.15, 0.15, 2.4, (i / 8) * 6.28319, POST)
  lathe(
    m,
    [cx, cy, 37.15],
    [
      [0.1, 0],
      [0.1, 2.4],
    ],
    8,
    OAK,
  )
  const ding = bell()
  for (const [x, y] of corners(8, 0.78, Math.PI / 8)) out.put(ding, [cx + x, cy + y, 38.75])
  facets(
    m,
    o,
    8,
    [
      [0.6, 39.38],
      [1.2, 39.38],
      [1.22, 39.56],
      [1.32, 39.72],
      [1.36, eave],
    ],
    0,
    (_, i) => (i ? SHADE : DARK),
  )
  // ---- the curved spire
  const line: V2[] = [
      [1.36, eave],
      [1.23, 39.95],
      [1.14, 40.2],
      [1.09, 40.5],
      [1.08, 40.86],
      [1.21, 40.96],
      [1.1, 41.12],
      [1.04, 41.35],
      [1.05, 41.6],
      [1.11, 41.88],
      [1.13, 42.1],
      [1.08, 42.34],
      [0.93, 42.56],
      [0.79, 42.68],
      [0.81, 42.74],
      [0.75, 42.78],
      [0.75, 43.62],
      [0.83, 43.76],
      [0.74, 43.9],
      [0.69, 44.1],
      [0.67, 44.28],
      [0.73, 44.34],
      [0.68, 44.4],
      [0.69, 44.62],
      [0.63, 44.86],
      [0.48, 45.0],
      [0.5, 45.1],
      [0, 45.12],
    ],
    tone = plates('spire')
  facets(
    m,
    o,
    8,
    line,
    0,
    (k, i) => ([4, 13, 14, 16, 20].includes(i) ? SHADE : tone(k, i < 4 ? 1 : i < 13 ? 2 : i < 16 ? 3 : i < 20 ? 4 : 5)),
    weather('spire', [40.92, 42.72, 43.74, 44.32, 45.06], k => Math.max(0, 0.2 - 0.24 * Math.cos(((k + 0.5) / 8) * 6.28319 + 0.785))),
    5,
  )
  // seams on the eight edges
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * 6.28319
    tube(
      m,
      line.slice(0, -1).map(([r, z]): V3 => [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]),
      0.022,
      4,
      green('#a9c9ba'),
    )
  }
  const top = new Part()
  greatCrown(top.m)
  lathe(
    top.m,
    [0, 0, 0],
    [
      [0.2, 0],
      [0.16, 0.12],
      [0.05, 0.2],
      [0.05, 1.38],
      [0.1, 1.42],
      [0.055, 1.96],
      [0.13, 2.02],
      [0.15, 2.1],
      [0.13, 2.18],
      [0.07, 2.24],
      [0.035, 2.34],
      [0.025, 4.8],
      [0, 4.9],
    ],
    8,
    { mat: 'metal', tint: '#5f6257' },
  )
  vane(top.m, [0, 0, 4.2], 0.75, VANE)
  out.put(top, [cx, cy, 45.1])
}
