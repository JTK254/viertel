// The inside of a car: floor, dashboard, seats, doors and the steering wheel. All of it hangs on cockpitOf(), so whoever is placed by that
// fits in. Points are thought of as x (to the car's left), f (metres forward of the middle between the axles) and z.
import { CARS, cockpitOf, ONLY, type CarKind, type Detail } from './cars.ts'
import { onPane, things } from './carthings.ts'
import { TYRES } from './carwheels.ts'
import { loft, place } from './loft.ts'
import { Mesh, unit, type Paint, type V2, type V3 } from './mesh.ts'
import { Face, tube } from './shapes.ts'

const matt = (tint: string): Paint => ({ mat: 'plain', tint }),
  gloss = (tint: string): Paint => ({ mat: 'lacquer', tint }),
  // only the blue light of the sky gets in here, so greys are a little warm
  SOFT = matt('#4d4b48'),
  /** What lies right under the windscreen: dark, so that it does not mirror in the glass. */ TOP = matt('#393836'),
  LINER = matt('#595754'),
  CARPET = matt('#454341'),
  LEATHER = matt('#393736'),
  GAP = matt('#121212'),
  WELL = matt('#1c1d1d'),
  SATIN = gloss('#8f9598'),
  /** Trim lines that must not outshine the road. */ DULL = gloss('#74797b'),
  GLOSS = gloss('#0d0f10'),
  /** The car's own colour. */ OWN = gloss('#ffffff'),
  RED = matt('#aa251d'),
  VEST = matt('#d3df3a'),
  REFLECT = matt('#c3c8ca'),
  // as bright as chrome, because the light it throws back is what makes it a mirror
  MIRROR = gloss('#c4cace')
/** What one kind of car is lined with: middle of the seats and doors, lower half of dashboard and doors, the strip across the dashboard, the
 *  seam along its edge, round dials or a flat display, size of the screen, what lies between the seats, and how far behind the hips of the
 *  driver those of the others are, row by row. */
type Trim = {
  cloth: Paint
  shell: Paint
  strip: Paint
  thread: Paint
  dials: boolean
  screen: V2
  between: 'armrest' | 'handbrake' | 'nothing'
  rows: number[]
}
const TRIM: Record<CarKind, Trim> = {
  hatch: {
    cloth: matt('#8b8e91'),
    shell: matt('#8d8b87'),
    strip: gloss('#33383c'),
    thread: matt('#b8b4ab'),
    dials: true,
    screen: [0.225, 0.126],
    between: 'armrest',
    rows: [0.81],
  },
  small: {
    cloth: matt('#a09885'),
    shell: matt('#9c9a94'),
    strip: OWN,
    thread: matt('#c9c5ba'),
    dials: true,
    screen: [0.18, 0.108],
    between: 'handbrake',
    rows: [0.72],
  },
  estate: {
    cloth: matt('#9c9078'),
    shell: matt('#a2967f'),
    strip: gloss('#4a382a'),
    thread: matt('#d8cdb5'),
    dials: false,
    screen: [0.25, 0.13],
    between: 'armrest',
    rows: [0.81],
  },
  saloon: {
    cloth: matt('#9c6e4f'),
    shell: matt('#8f6544'),
    strip: gloss('#33383c'),
    thread: matt('#d9c3a4'),
    dials: false,
    screen: [0.27, 0.13],
    between: 'armrest',
    rows: [0.81],
  },
  suv: {
    cloth: matt('#85887f'),
    shell: matt('#85857f'),
    strip: gloss('#5d6467'),
    thread: matt('#b5592f'),
    dials: false,
    screen: [0.25, 0.13],
    between: 'armrest',
    rows: [0.81],
  },
  van: {
    cloth: matt('#7b828a'),
    shell: matt('#8f8f8b'),
    strip: matt('#5f6061'),
    thread: matt('#8f8f8b'),
    dials: true,
    screen: [0.2, 0.115],
    between: 'nothing',
    rows: [0.98, 1.88],
  },
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t,
  ss = (a: number, b: number, x: number) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)
  },
  P = (x: number, f: number, z: number): V3 => [x, -f, z],
  /** Adds the other half of a section that is the same on both sides; the first point lies in the middle. */
  both = (half: readonly V2[]): V2[] => [
    ...half
      .slice(1)
      .reverse()
      .map(([s, n]): V2 => [-s, n]),
    ...half,
  ]
/** A plane somewhere in the car, facing the rear: `up` points along it as [forward, up]. */
const plane = (at: V3, up: V2 = [0, 1]) => {
    const l = Math.hypot(up[0], up[1])
    return new Face(at, [0, up[1] / l, up[0] / l])
  },
  circle = (F: Face, u: number, v: number, r: number, n: number, d: number, from = 0): V3[] =>
    Array.from({ length: n }, (_, i) => {
      const a = from + (i / n) * Math.PI * 2
      return F.at(u + r * Math.cos(a), v + r * Math.sin(a), d)
    }),
  ring = (m: Mesh, F: Face, u: number, v: number, r: V2, n: number, d: V2, p: Paint) =>
    loft(m, [circle(F, u, v, r[0], n, d[0]), circle(F, u, v, r[1], n, d[1])], p, { ring: true, out: F.n })
/** Flat plate with rounded corners standing out of a plane, `w` by `h` around (u, v), from depth `d0` to `d1`. */
function plate(
  m: Mesh,
  F: Face,
  u: number,
  v: number,
  w: number,
  h: number,
  d0: number,
  d1: number,
  r: number,
  side: Paint,
  front: Paint = side,
  n = 2,
) {
  const edge = (k: number, d: number) =>
    [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ].flatMap(([a, b], q) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const t = ((q + i / n) * Math.PI) / 2
        return F.at(u + a * (w / 2 - r) + (r - k) * Math.cos(t), v + b * (h / 2 - r) + (r - k) * Math.sin(t), d)
      }),
    )
  loft(m, [edge(0, d0), edge(0, d1)], side, { ring: true })
  m.face(edge(0, d1), front)
}

/** The steering wheel by itself, hub at the origin, upright and facing the driver (+y): rim in the x–z plane. */
export function steeringWheel(r: number, detail: Detail): Mesh {
  const m = new Mesh(),
    fine = detail === 3,
    n = fine ? 40 : 12,
    k = fine ? 6 : 3,
    round = (i: number) => -(i / k) * Math.PI * 2 - Math.PI / 2
  m.solid = false
  // rim: thicker where the hands go
  loft(
    m,
    Array.from({ length: k + 1 }, (_, i) =>
      Array.from({ length: n }, (_, j): V3 => {
        const a = (j / n) * Math.PI * 2,
          up = Math.asin(Math.abs(Math.sin(a))) * Math.sign(Math.sin(a)) - 0.16,
          t = 0.0135 + 0.0035 * Math.exp(-((up / 0.34) ** 2)),
          q = r + Math.cos(round(i)) * t
        return [q * Math.cos(a), Math.sin(round(i)) * t * 1.12, q * Math.sin(a)]
      }),
    ),
    LEATHER,
    {
      ring: true,
      out: 'grid',
      normal: (i, j) => {
        const a = (j / n) * Math.PI * 2,
          c = Math.cos(round(i))
        return [c * Math.cos(a), Math.sin(round(i)), c * Math.sin(a)]
      },
    },
  )
  const F = new Face([0, -0.02, 0], [0, 1, 0])
  // spokes: left, right and down, the lower edge in satin
  for (const [a, w0, w1] of [
    [0.06, 0.025, 0.019],
    [Math.PI - 0.06, 0.025, 0.019],
    [-Math.PI / 2, 0.021, 0.027],
  ]) {
    const c = Math.cos(a),
      s = Math.sin(a),
      at = (q: number, t: number, y: number): V3 => [q * c - t * s, y, q * s + t * c],
      mirrored = c < -0.1 ? -1 : 1
    const along = (fine ? [0.04, r * 0.62, r - 0.006] : [0.04, r - 0.004]).map((q, i, l) => {
      const w = mix(w0, w1, i / (l.length - 1)),
        y = mix(-0.024, -0.004, (q - 0.04) / (r - 0.04))
      return fine
        ? [-1, -1, -0.72, 0.8, 1, 1].map((k, i) => at(q, k * w * mirrored, y - [0.014, 0.0045, 0, 0, 0.004, 0.014][i]))
        : [at(q, -w, y), at(q, w, y)]
    })
    if (fine) loft(m, along, (_, col) => (col === 1 || (col === 3 && s < -0.9) ? SATIN : LEATHER), { ring: true })
    else for (const y of [1, -1]) loft(m, along, LEATHER, { out: [0, y, 0] })
  }
  if (!fine) {
    for (const [f, lift] of [
      [F, 0.008],
      [new Face([0, -0.03, 0], [0, -1, 0]), 0],
    ] as const)
      plate(m, f, 0, -0.008, 0.13, 0.1, lift - 0.02, lift, 0.03, LINER, LINER, 1)
    return m
  }
  // airbag cushion: domed, wider above than below, with a plain ring in the middle, and the switches beside it
  const turn = (i: number) => ((i + 0.5) / 18) * Math.PI * 2,
    pad = (k: number, d: number): V3[] =>
      Array.from({ length: 18 }, (_, i) => {
        const [c, s] = [Math.cos(turn(i)), Math.sin(turn(i))],
          v = Math.sign(s) * Math.abs(s) ** 0.72 * (s > 0 ? 0.046 : 0.054)
        return F.at(k * Math.sign(c) * Math.abs(c) ** 0.72 * (0.063 + 0.16 * v), k * v, d)
      })
  loft(m, [pad(1, -0.03), pad(1, 0.002), pad(0.955, 0.009), pad(0.6, 0.0155), pad(0, 0.0172)], LINER, {
    ring: true,
    normal: (r, i) => {
      const out = [1.5, 1.3, 0.75, 0.13, 0][r]
      return [-Math.sin(out) * Math.cos(turn(i)), Math.cos(out), Math.sin(out) * Math.sin(turn(i))]
    },
  })
  m.face(pad(1, -0.03).reverse(), LINER)
  ring(m, F, 0, 0.002, [0.0125, 0.0102], 12, [0.0155, 0.0182], SATIN)
  for (const s of [-1, 1]) {
    plate(m, F, s * 0.1, 0.0065, 0.042, 0.03, -0.01, 0.0115, 0.007, GAP, GAP, 1)
    for (const v of [-0.0005, 0.0135]) F.panel(m, s * 0.1 - 0.011, v - 0.0015, s * 0.1 + 0.011, v + 0.0015, 0.0121, matt('#7d8386'))
  }
  return m
}

/** A closed section [aside, forward] that is `by` larger all around; it runs from its front over the left side to its back. */
const wider = (l: readonly V2[], by: number) =>
  l.map(([s, n], i): V2 => {
    const [a, b] = [l[(i || l.length) - 1], l[(i + 1) % l.length]],
      come = unit([s - a[0], n - a[1], 0]),
      go = unit([b[0] - s, b[1] - n, 0]),
      way = unit([come[0] + go[0], come[1] + go[1], 0]),
      k = by / Math.max(0.5, way[0] * come[0] + way[1] * come[1])
    return [s - way[1] * k, n + way[0] * k]
  })
/** One front seat for somebody whose hip joints are at (x, f, z). `vest`: on the plain cars a warning vest hangs over its backrest. */
function seat(m: Mesh, x: number, f: number, z: number, floor: number, cloth: Paint, fine: boolean, vest = false) {
  const lean = 0.385,
    [sn, cs] = [Math.sin(lean), Math.cos(lean)],
    back = (s: number, t: number, n: number) => P(x + s, f - 0.11 - sn * t + cs * n, z + cs * t + sn * n),
    dim = (p: V3) => mix(0.68, 1, ss(floor, z + 0.05, p[2]))
  // backrest: [height along it, half width, how far the bolsters stand out, thickness, middle forward]
  const rows: [number, number, number, number, number][] = fine
      ? [
          [-0.12, 0.22, 0.04, 0.09, 0],
          [0.03, 0.235, 0.056, 0.115, 0.004],
          [0.2, 0.247, 0.062, 0.11, 0.008],
          [0.35, 0.243, 0.046, 0.095, 0],
          [0.455, 0.212, 0.022, 0.08, 0],
          [0.508, 0.165, 0.006, 0.062, -0.004],
          [0.526, 0.12, -0.014, 0.04, -0.016],
        ]
      : [
          [-0.1, 0.22, 0.04, 0.1, 0],
          [0.3, 0.245, 0.055, 0.1, 0],
          [0.47, 0.2, 0.015, 0.075, 0],
          [0.525, 0.12, -0.01, 0.045, -0.014],
        ],
    half = (h: number, b: number, d: number, c: number): V2[] =>
      fine
        ? [
            [0, c],
            [0.58 * h, c],
            [0.75 * h, c + 0.75 * b],
            [0.9 * h, b],
            [h, 0.35 * b],
            [h, -0.6 * d],
            [0.8 * h, -d],
            [0, -1.06 * d],
          ]
        : [
            [0, c],
            [0.6 * h, c],
            [0.92 * h, b],
            [h, -0.6 * d],
            [0, -d],
          ]
  const grid = rows.map(([t, h, b, d, c]) =>
    both(half(h, b, d, c))
      .slice(1)
      .map(([s, n]) => back(s, t, n)),
  )
  grid.push(grid[0].map(() => back(0, rows[rows.length - 1][0] + 0.004, -0.026)))
  const mid = (grid[0].length - 1) / 2,
    inner = (c: number) => Math.abs(c + 0.5 - mid) < 1.1
  loft(m, grid, (r, c) => (inner(c) && r < rows.length - (fine ? 3 : 2) ? cloth : LINER), { ring: true, shade: dim, edge: 0.55 })
  if (vest) {
    // the seat's own sections, a little larger: a net of its own would dip into the seat. From afar a box is enough
    const over = fine
        ? [0.1, 0.2, 0.245, 0.41, 0.455, 0.508, 0.526].map(t => {
            const i = rows.findIndex(r => r[0] >= t),
              k = (t - rows[i - 1][0]) / (rows[i][0] - rows[i - 1][0])
            return rows[i].map((v, j) => mix(rows[i - 1][j], v, k))
          })
        : [rows[0], rows[1], [0.525, 0.18, 0.005, 0.06, 0]],
      cover = over.map(([t, h, b, d, c], i) => {
        const side: V2[] = fine
          ? half(h, b, d, c).slice(1, -1)
          : [
              [h, b],
              [h, -d],
            ]
        return wider([...side, ...side.map(([s, n]): V2 => [-s, n]).reverse()], 0.012).map(([s, n]) =>
          back(s, i ? (i < over.length - 1 ? t : t + 0.012) : 0.1, n),
        )
      })
    m.wear = ONLY.trim[0]
    loft(m, cover, r => (fine && (r === 1 || r === 3) ? REFLECT : VEST), { ring: true, edge: 0.4 })
    m.face(cover[cover.length - 1], VEST)
    m.wear = ONLY.all
  }
  // cushion: [forward of the hips, height, half width, bolsters]
  const base: [number, number, number, number][] = fine
    ? [
        [-0.17, -0.004, 0.215, 0.03],
        [0.02, 0, 0.238, 0.036],
        [0.22, 0.012, 0.25, 0.036],
        [0.345, 0.024, 0.25, 0.028],
        [0.392, 0.014, 0.242, 0.012],
        [0.406, -0.022, 0.236, 0],
        [0.396, -0.1, 0.23, 0],
      ]
    : [
        [-0.15, 0, 0.215, 0.03],
        [0.3, 0.02, 0.25, 0.034],
        [0.4, 0, 0.24, 0],
        [0.4, -0.1, 0.23, 0],
      ]
  loft(
    m,
    base.map(([q, dz, h, b], i) =>
      both(
        fine
          ? [
              [0, dz],
              [0.6 * h, dz],
              [0.77 * h, dz + 0.8 * b],
              [0.91 * h, dz + b],
              [h, dz + 0.3 * b],
              [h * 0.98, i > 5 ? dz : -0.1],
            ]
          : [
              [0, dz],
              [0.6 * h, dz],
              [0.92 * h, dz + b],
              [h, i > 2 ? dz : -0.1],
            ],
      ).map(([s, n]) => P(x + s, f + q, z - 0.09 + n)),
    ),
    (r, c) => (Math.abs(c + 0.5 - (fine ? 5 : 3)) < 1.1 && r < base.length - 3 + (fine ? 0 : 1) ? cloth : LINER),
    { out: [0, 0, 1], shade: dim, edge: 0.55 },
  )
  // frame down to the floor
  new Face(P(x, f + 0.3, floor), [0, -1, 0]).block(m, -0.18, 0, 0.18, z - 0.17 - floor, -0.42, 0, WELL)
  restraint(m, x, f - 0.235, z + 0.615, 0.13, 0.088, fine ? 10 : 7)
  if (fine) for (const s of [-0.05, 0.05]) tube(m, [back(s, 0.5, -0.03), P(x + s, f - 0.285, z + 0.56)], 0.006, 4, SATIN)
}
/** Head restraint: front at `f`, middle at `z`, half its width and height. `n` corners all around. */
function restraint(m: Mesh, x: number, f: number, z: number, w: number, h: number, n: number) {
  // [height, share of the width, share of the depth]
  const rows: V3[] =
      n > 8
        ? [
            [-1, 0.74, 0.66],
            [-0.74, 0.97, 0.96],
            [0.5, 1, 1],
            [0.88, 0.88, 0.76],
            [1, 0.62, 0.34],
          ]
        : n > 6
          ? [
              [-1, 0.86, 0.8],
              [0.55, 1, 1],
              [1, 0.68, 0.45],
            ]
          : [
              [-1, 0.95, 1],
              [1, 0.9, 0.7],
            ],
    grid = rows.map(([v, k, d]) =>
      Array.from({ length: n }, (_, i) => {
        const a = ((i + 0.5) / n) * Math.PI * 2,
          c = Math.cos(a),
          s = Math.sin(a)
        return P(
          x + k * w * Math.sign(c) * Math.abs(c) ** 0.6,
          f - 0.045 - 0.14 * v * h + d * 0.047 * Math.sign(s) * Math.abs(s) ** 0.55,
          z + v * h,
        )
      }),
    )
  loft(m, grid, LINER, { ring: true, edge: 0.5 })
  m.face([...grid[grid.length - 1]].reverse(), LINER)
  if (n > 7) m.face(grid[0], LINER)
}
/** Bench for three; `w` is half its width, `tall` how much higher the outer head restraints stand than the one in the middle. */
function bench(m: Mesh, f: number, z: number, w: number, floor: number, cloth: Paint, fine: boolean, tall: number) {
  const lean = 0.44,
    [sn, cs] = [Math.sin(lean), Math.cos(lean)],
    dim = (p: V3) => mix(0.65, 1, ss(floor, z + 0.1, p[2])),
    // hollows left and right, a raised place in the middle
    dent: V2[] = fine
      ? [
          [0, 0.014],
          [0.2, 0.014],
          [0.27, 0.004],
          [0.34, 0.012],
          [0.55, 0],
          [0.8, 0.012],
          [0.91, 0.032],
          [0.985, 0.014],
          [1, -0.05],
        ]
      : [
          [0, 0.01],
          [0.55, 0],
          [0.93, 0.03],
          [1, -0.05],
        ],
    across = both(dent),
    paint = (n: number) => (r: number, c: number) => {
      const s = Math.abs(across[c][0] + across[c + 1][0]) / 2
      return r && r < n && ((s > 0.34 && s < 0.8) || s < 0.2) ? cloth : LINER
    }
  loft(
    m,
    (fine ? [-0.14, 0.02, 0.24, 0.42, 0.52, 0.55] : [-0.1, 0.4, 0.55]).map((t, i, l) => {
      const end = l.length - 1 - i,
        n = [-0.1, fine ? -0.02 : 0, 0][end] ?? 0
      return across.map(([s, d]) => [s * w, end ? d + n : n]).map(([x, d]) => P(x, f - 0.11 - sn * t + cs * d, z + cs * t + sn * d))
    }),
    paint(fine ? 3 : 1),
    { out: [0, -1, 0.4], shade: dim, edge: 0.55 },
  )
  loft(
    m,
    (fine
      ? [
          [-0.16, 0],
          [0.1, 0.004],
          [0.3, 0.02],
          [0.368, -0.025],
          [0.33, -0.2],
        ]
      : [
          [-0.12, 0],
          [0.35, 0.015],
          [0.35, -0.2],
        ]
    ).map(([q, dz], i, l) => across.map(([s, d]) => P(s * w, f + q, z - 0.09 + dz + (i < l.length - 2 ? d : 0)))),
    paint(fine ? 2 : 1),
    { out: [0, -0.2, 1], shade: dim, edge: 0.55 },
  )
  // its back, seen from the boot and through the rear window
  const top = [f - 0.11 - sn * 0.55 - 0.1 * cs, z + cs * 0.55 - 0.1 * sn],
    behind = (s: number) => [
      P(s * w, top[0], top[1]),
      P(s * w, top[0] + 0.1, floor),
      P(s * w, f - 0.06, floor),
      fine ? P(s * w, top[0] + 0.12, top[1]) : P(s * w, f - 0.15 - sn * 0.4, z + cs * 0.4 - 0.02),
    ]
  m.face([behind(-1)[0], behind(1)[0], behind(1)[1], behind(-1)[1]], CARPET)
  m.face(behind(1).reverse(), CARPET)
  m.face(behind(-1), CARPET)
  // in a van seen from afar the one in the middle is left out
  for (const x of fine || tall ? [-0.55 * w, 0, 0.55 * w] : [-0.55 * w, 0.55 * w])
    restraint(m, x, f - 0.11 - sn * 0.6 + 0.05, z + cs * 0.6 + (x ? tall : 0), 0.118, 0.066, fine ? 8 : 6)
}

/** Height of the roof or the windscreen over a place of the cabin, `f` metres forward. */
type Above = (x: number, f: number) => number
/** Measures everything else is hung on, for one kind of car. */
function room(kind: CarKind, above: Above = () => Infinity) {
  const S = CARS[kind],
    C = cockpitOf(kind),
    [hx, hy, hz] = C.hip,
    [wx, wy, wz] = C.wheel.at,
    { r, lean } = C.wheel,
    edge = -wy + 0.215,
    // the hood over the instruments ends where the driver looks past the top of the steering wheel
    top: V2 = [-wy + r * Math.sin(lean), wz + r * Math.cos(lean) - 0.0145],
    eye: V2 = [-C.eye[1], C.eye[2]],
    hood = eye[1] + ((edge - eye[0]) * (top[1] - eye[1])) / (top[0] - eye[0]) + 0.022
  return {
    S,
    C,
    /** Hips: to the side, forward, height. */ hx,
    hf: -hy,
    hz,
    /** Steering wheel. */ wx,
    wf: -wy,
    wz,
    floor: C.floor,
    /** Inside of the doors at elbow height, and below the panes. */ side: S.W / 2 - 0.155,
    sill: S.z[1],
    /** Rear edge of the dashboard, its height, the top of the hood. */ edge,
    dash: hood - 0.07,
    hood,
    /** Foot of the windscreen, in the middle of the car. */ front: S.cab[0],
    /** Housings of the rear wheels: where they begin and how much room they leave between them. */ arch: S.R + 0.05 - S.base / 2,
    between: S.W / 2 - 0.0475 - 2 * TYRES[kind].half,
    /** Where the console starts and its height at the gear lever. */ deck: C.floor + 0.33,
    above,
  }
}
type Room = ReturnType<typeof room>
/** Outline of the dashboard at `x`, from the windscreen over the edge down to the knees. */
function outline(R: Room, x: number, fine: boolean): V3[] {
  const { edge, hood: h, front } = R,
    a = Math.abs(x),
    z = R.dash - 0.012 * (a / R.side) ** 2,
    // its front follows the windscreen, whose corners lie further back, and comes up to the foot of the glass
    fw = front - 0.046 - 0.21 * a * a,
    zw = Math.min(R.sill + 0.05, R.above(x, fw) - 0.003),
    // the ends come forward to meet the doors
    e = edge - 0.035 * ss(R.side - 0.2, R.side, a),
    u = Math.abs(x - R.wx),
    arch = 0.024 * Math.min(1, u / 0.178) ** 3.4,
    // deeper on the passenger's side, where no knees meet a steering column
    low = z - (x < 0 ? 0.35 : 0.275),
    nose: V2[] =
      u < 0.18
        ? [
            [Math.min(e + 0.2, fw - 0.065), z + 0.014],
            [e + 0.075, h - arch],
            [e + 0.006, h - 0.004 - arch],
            [e + 0.0052, h - 0.0065 - arch],
            [e, h - 0.022 - arch],
            [e + 0.105, h - 0.036 - arch],
            [e + 0.084, h - 0.155],
            [e + 0.014, h - 0.164],
            [e + 0.012, h - 0.174],
          ]
        : [
            [e + 0.12, z + 0.003],
            [e + 0.035, z - 0.002],
            [e + 0.007, z - 0.013],
            [e + 0.0062, z - 0.0155],
            [e, z - 0.034],
            [e + 0.024, z - 0.04],
            [e + 0.028, z - 0.09],
            [e + 0.017, z - 0.094],
            [e + 0.015, z - 0.104],
          ],
    l: V2[] = [
      [fw, zw],
      [fw - 0.05, Math.min(z, zw) - 0.004],
      ...nose,
      [e, z - 0.114],
      [e - 0.006, z - 0.15],
      [e + 0.014, low + 0.045],
      [e + 0.065, low],
      [fw - 0.02, low + 0.03],
    ]
  return (fine ? l : [l[0], l[2], l[3], l[6], l[8], l[11], l[14]]).map(([f, q]) => P(x, f, q))
}
function dashboard(m: Mesh, R: Room, T: Trim, fine: boolean, on: boolean) {
  const { wx, side: w } = R,
    d = w - 0.005,
    // where the dashboard rises above the doors, its ends can be seen
    ends = () => {
      if (R.dash < R.sill + 0.06) return
      for (const x of [-d, d]) {
        const l = outline(R, x, fine).filter((_, i) => fine || [0, 2, 5, 6].includes(i))
        m.face(x < 0 ? l : l.reverse(), T.shell)
      }
    }
  if (!fine) {
    const xs = [-d, -0.13, 0.13, wx - 0.19, wx - 0.15, wx + 0.15, wx + 0.19, d]
    loft(
      m,
      xs.map(x => outline(R, x, false)),
      (_, c) => (c < 2 ? TOP : c < 3 ? SOFT : c === 3 ? LINER : T.shell),
      { out: [0, 1, 1], shade: (_, _r, c) => [0.9, 1, 1, 1, 0.9, 0.85, 0.6][c], edge: 0.6 },
    )
    screen(m, R, T, 0)
    ends()
    return
  }
  // the car's own colour must not be darkened, or it is no longer known as such
  const deep = T.strip === OWN ? 1 : 0.7,
    hood = [-0.196, -0.178, -0.15, -0.09, 0, 0.09, 0.15, 0.178, 0.196].map(k => wx + k),
    xs = [-d, 0.07 - d, -0.42, -0.132, -0.124, 0.124, 0.132, ...hood, d]
  loft(
    m,
    xs.map(x => outline(R, x, true)),
    (r, c) => {
      const x = (xs[r] + xs[r + 1]) / 2,
        // where the hood ends, a wall goes down beside the instruments
        wall = Math.abs(Math.abs(x - wx) - 0.187) < 0.005
      if (c === 4) return wall ? SOFT : T.thread
      if (!c || (c === 6 && !wall)) return GAP
      if (c < 3) return TOP
      if (c === 7) return Math.abs(x - wx) < 0.179 ? WELL : x < -0.13 && r ? T.strip : LINER
      if (c === 9) return DULL
      // behind the console nobody sees it
      return c < 9 ? SOFT : c > 11 && Math.abs(x) < 0.12 ? null : T.shell
    },
    { out: [0, 1, 1], shade: (_, _r, c) => [0.6, 0.8, 1, 1, 1, 1, 0.9, deep, 0.5 + deep / 2, 1, 1, 1, 1, 0.9, 0.6, 0.3][c], edge: 0.6 },
  )
  ends()
  /** Plane of cell `i` of the outline at `x`. */
  const at = (x: number, i: number) => {
    const l = outline(R, x, true),
      [p, q] = [l[i], l[i + 1]]
    return plane([x, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], [q[1] - p[1], p[2] - q[2]])
  }
  instruments(m, at(wx, 7), T.dials, on)
  // air vents: round ones or slats at the ends, two in the middle
  for (const x of [0.095 - w, -0.064, 0.064, w - 0.095]) {
    const F = at(x, 7)
    if (T.dials) {
      ring(m, F, 0, 0, [0.0345, 0.0285], 12, [0.0005, 0.006], SATIN)
      m.face(circle(F, 0, 0, 0.0295, 12, 0.0022), GAP)
      for (const v of [-0.0125, 0, 0.0125])
        F.panel(m, Math.abs(v) * 0.45 - 0.024, v - 0.0022, 0.024 - Math.abs(v) * 0.45, v + 0.0022, 0.004, v ? LINER : SATIN)
    } else {
      const k = Math.abs(x) < 0.1 ? 0.052 : 0.062
      plate(m, F, 0, 0, k * 2, 0.044, 0, 0.003, 0.006, SATIN, GAP, 1)
      for (const v of [-0.0135, -0.0045, 0.0045, 0.0135]) F.panel(m, 0.004 - k, v - 0.002, k - 0.004, v + 0.002, 0.0045, LINER)
      F.block(m, -0.007, -0.0095, 0.007, 0.0005, 0.003, 0.0095, SATIN)
    }
  }
  const S = screen(m, R, T, 2)
  if (on) picture(m, S, T.screen[0], T.screen[1])
  /** Point on the skin itself: `k` of the way along cell `i` of the outline, a hair above it. */
  const skin = (x: number, i: number, k: number) => {
    const r = xs.findIndex((q, j) => q <= x && x <= xs[j + 1]),
      t = (x - xs[r]) / (xs[r + 1] - xs[r]),
      [a, b] = [outline(R, xs[r], true), outline(R, xs[r + 1], true)]
    return [0, 1, 2].map(j => mix(mix(a[i][j], a[i + 1][j], k), mix(b[i][j], b[i + 1][j], k), t) + (j ? 0.001 : 0)) as unknown as V3
  }
  // joints around the lid of the glovebox and its handle
  const [x0, x1] = [xs[1] + 0.05, -0.155],
    joint = (i: number, a: number, b: number, l: number[]) =>
      l.slice(1).forEach((x, j) => m.face([skin(x, i, b), skin(l[j], i, b), skin(l[j], i, a), skin(x, i, a)], GAP))
  for (const [i, a, b] of [
    [11, 0.3, 0.4],
    [13, 0.72, 0.8],
  ])
    joint(i, a, b, [x0, xs[2], x1])
  for (const x of [x0, x1])
    for (const [i, a, b] of [
      [11, 0.35, 1],
      [12, 0, 1],
      [13, 0, 0.76],
    ])
      joint(i, a, b, [x - 0.0016, x + 0.0016])
  plate(m, at(-0.36, 12), 0, 0.03, 0.085, 0.016, 0, 0.005, 0.005, GAP, WELL, 1)
}
/** The screen in the middle stands on the edge of the dashboard, turned a little towards the driver. */
function screen(m: Mesh, R: Room, T: Trim, n: number) {
  const F = new Face(P(0, R.edge - 0.014, R.dash + 0.03), unit([0.13, 1, 0.12])),
    [w, h] = T.screen
  if (n) plate(m, F, 0, 0, w, h, -0.014, 0, 0.01, LEATHER, GLOSS, n)
  else F.block(m, -w / 2, -h / 2, w / 2, h / 2, -0.014, 0, GLOSS)
  // its back can be seen through the windscreen
  const [a, b] = [w / 2, h / 2]
  m.face([F.at(-a, -b, -0.014), F.at(-a, b, -0.014), F.at(a, b, -0.014), F.at(a, -b, -0.014)], LEATHER)
  return F
}
/** Middle, radius and sweep of the two dials, in the plane of the instruments: revolutions left, speed right. */
const DIAL = { u: 0.075, v: -0.002, r: 0.036 },
  REST = 225,
  /** How far a hand goes from rest to the end of its scale, degrees. */ SWEEP = 270
/** The two hands of the instruments as parts of their own, because they move: upright, turning around y at `at`, leaning back by `lean`.
 *  They rest at the lower left; a turn by `sweep` (radians, clockwise for the driver) takes them to the end of the scale. */
export function hands(kind: CarKind): { mesh: Mesh; at: V3[]; lean: number; sweep: number } {
  const R = room(kind),
    l = outline(R, R.wx, true),
    round = TRIM[kind].dials,
    m = new Mesh(),
    F = new Face([0, 0, 0], [0, 1, 0]),
    [p, q] = [l[7], l[8]],
    lean = Math.atan2(q[1] - p[1], p[2] - q[2]),
    G = plane([R.wx, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], [q[1] - p[1], p[2] - q[2]])
  m.solid = false
  hand(m, F, 0, 0, REST, round ? -0.008 : 0.014, DIAL.r, 0.0016, 0, { mat: 'glow', tint: '#d8432a', k: 0.8 })
  return { mesh: m, at: [-1, 1].map(s => G.at(s * DIAL.u, DIAL.v, 0.0052)), lean, sweep: (SWEEP * Math.PI) / 180 }
}
/** Hand or tick on a dial: from radius `a` to `b` at `turn` degrees, `w` half its width. */
function hand(m: Mesh, F: Face, u: number, v: number, turn: number, a: number, b: number, w: number, d: number, p: Paint) {
  const t = (turn * Math.PI) / 180,
    [c, s] = [Math.cos(t), Math.sin(t)],
    q = (r: number, k: number) => F.at(u + r * c - k * s, v + r * s + k * c, d)
  m.face([q(a, -w), q(b, -w * 0.7), q(b, w * 0.7), q(a, w)], p)
}
/** Dials or a flat display behind the steering wheel. `on`: somebody drives; the hands are extra then. */
function instruments(m: Mesh, F: Face, round: boolean, on: boolean) {
  const lit = (tint: string, k = 1): Paint => (on ? { mat: 'glow', tint, k } : { mat: 'plain', tint, k: k * 0.35 }),
    white = lit('#aeb8bd', 0.8),
    red = lit('#d8432a', 0.8),
    blue = lit('#4b93c4', 0.7),
    { u: du, v, r } = DIAL,
    steps = 8
  if (!round) F.panel(m, -0.142, -0.054, 0.142, 0.05, 0.0015, lit('#131c23', 0.9))
  for (const s of [-1, 1]) {
    const u = s * du
    if (round) {
      ring(m, F, u, v, [0.053, 0.0475], 18, [0.001, 0.009], SATIN)
      ring(m, F, u, v, [0.0475, 0.045], 18, [0.009, 0.0015], GAP)
      m.face(circle(F, u, v, 0.046, 12, 0.0015), GAP)
    } else ring(m, F, u, v, [0.043, 0.0398], 22, [0.0025, 0.0025], s < 0 ? blue : white)
    for (let i = 0; i <= steps; i++)
      hand(
        m,
        F,
        u,
        v,
        REST - (i * SWEEP) / steps,
        r - 0.002,
        r + 0.005,
        i % 2 ? 0.0007 : 0.0013,
        0.0025,
        s < 0 && i > steps - 2 ? red : white,
      )
    if (!on) hand(m, F, u, v, REST, round ? -0.008 : 0.014, r, 0.0016, 0.005, red)
    if (round) m.face(circle(F, u, v, 0.0085, 8, 0.0065), LEATHER)
  }
  if (round) {
    F.panel(m, -0.019, -0.033, 0.019, 0.031, 0.002, lit('#1c2a33', 0.8))
    F.panel(m, -0.013, 0.014, 0.013, 0.019, 0.003, white)
    F.panel(m, -0.013, 0.004, 0.006, 0.008, 0.003, blue)
    F.panel(m, -0.013, -0.026, 0.013, -0.0225, 0.003, lit('#53626b', 0.8))
    F.panel(m, -0.013, -0.026, 0.004, -0.0225, 0.0036, white)
    return
  }
  // the road ahead between them
  m.paint(lit('#38454d', 0.9))
  m.face([F.at(-0.026, -0.042, 0.0025), F.at(0.026, -0.042, 0.0025), F.at(0.006, 0.02, 0.0025), F.at(-0.006, 0.02, 0.0025)])
  F.panel(m, -0.0012, -0.038, 0.0012, -0.022, 0.0032, white)
  F.panel(m, -0.0009, -0.012, 0.0009, 0, 0.0032, white)
  F.panel(m, -0.012, 0.032, 0.012, 0.037, 0.0025, white)
}
/** A map with the route on the screen in the middle. */
function picture(m: Mesh, F: Face, w: number, h: number) {
  const lit = (tint: string, k = 1): Paint => ({ mat: 'glow', tint, k }),
    [a, b] = [w / 2 - 0.009, h / 2 - 0.009],
    road = (l: V2[], t: number, d: number, p: Paint) => {
      m.paint(p)
      for (let i = 0; i + 1 < l.length; i++) {
        const [p0, p1] = [l[i], l[i + 1]],
          n = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1,
          [x, y] = [((p0[1] - p1[1]) / n) * t, ((p1[0] - p0[0]) / n) * t]
        m.face([F.at(p0[0] - x, p0[1] - y, d), F.at(p1[0] - x, p1[1] - y, d), F.at(p1[0] + x, p1[1] + y, d), F.at(p0[0] + x, p0[1] + y, d)])
      }
    }
  F.panel(m, -a, -b, a, b, 0.0006, lit('#27343b', 0.9))
  F.panel(m, -a, -b, -a + 0.026, b, 0.0012, lit('#10171b', 0.9))
  for (let i = 0; i < 4; i++)
    F.panel(m, -a + 0.008, b - 0.012 - i * 0.026, -a + 0.018, b - 0.003 - i * 0.026, 0.0018, lit(i ? '#6c7a82' : '#4b93c4', 0.7))
  F.panel(m, a - 0.05, -b + 0.012, a, -b + 0.05, 0.0009, lit('#2f4a35', 0.9))
  const minor = lit('#53626b', 0.8)
  road(
    [
      [-a + 0.026, -0.018],
      [0.0, -0.012],
      [a, -0.022],
    ],
    0.0016,
    0.0012,
    minor,
  )
  road(
    [
      [-0.045, b],
      [-0.03, -b],
    ],
    0.0012,
    0.0012,
    minor,
  )
  road(
    [
      [a - 0.028, b],
      [a - 0.036, -b],
    ],
    0.0014,
    0.0012,
    minor,
  )
  road(
    [
      [0.012, -b],
      [0.016, 0.012],
      [0.05, 0.03],
      [0.058, b],
    ],
    0.0024,
    0.0015,
    lit('#3f8fd0', 0.9),
  )
  m.face(
    [F.at(0.006, -b + 0.012, 0.002), F.at(0.013, -b + 0.016, 0.002), F.at(0.02, -b + 0.012, 0.002), F.at(0.0135, -b + 0.032, 0.002)],
    lit('#e6ecef', 0.8),
  )
}

/** Where the right hand finds the knob of the gear lever. */
export function leverOf(kind: CarKind): V3 {
  const R = room(kind)
  return TRIM[kind].between === 'nothing' ? P(0.02, R.edge - 0.1, R.dash - 0.2) : P(0, R.hf + 0.27, R.deck + 0.125)
}
/** Lower middle of the dashboard and what lies between the seats. */
function middle(m: Mesh, R: Room, T: Trim, kind: CarKind) {
  const { edge: e, dash: z, deck: k, floor, hf } = R,
    low = T.between === 'nothing',
    rest = T.between === 'armrest',
    // the ridge line from the dashboard to the rear, and how wide it is there
    line: [f: number, z: number, w: number, p: Paint][] = low
      ? [
          [e + 0.02, z - 0.1, 0.128, T.shell],
          [e - 0.008, z - 0.115, 0.128, T.shell],
          [e - 0.03, z - 0.2, 0.124, T.shell],
          [e - 0.012, z - 0.3, 0.12, LINER],
          [e + 0.05, z - 0.42, 0.115, LINER],
          [e + 0.06, floor, 0.115, LINER],
        ]
      : [
          [e + 0.02, z - 0.1, 0.13, T.shell],
          [e - 0.008, z - 0.115, 0.13, T.shell],
          [e - 0.028, z - 0.2, 0.122, T.shell],
          [e - 0.06, mix(z - 0.2, k, 0.62), 0.11, LINER],
          [e - 0.12, k + 0.012, 0.1, LINER],
          [hf + 0.13, k, 0.098, LINER],
          [hf + 0.02, k - 0.002, 0.098, LINER],
          ...(rest
            ? ([
                [hf + 0.012, k + 0.1, 0.082, SOFT],
                [hf - 0.02, k + 0.122, 0.08, SOFT],
                [hf - 0.3, k + 0.118, 0.08, SOFT],
                [hf - 0.335, k + 0.09, 0.08, T.shell],
              ] as [number, number, number, Paint][])
            : ([[hf - 0.3, k - 0.03, 0.09, T.shell]] as [number, number, number, Paint][])),
          [hf - 0.36, floor, 0.085, T.shell],
        ]
  loft(
    m,
    line.map(([f, h, w], i) => {
      const last = i === line.length - 1
      return both([
        [0, 0],
        [w - 0.014, 0],
        [w, 0.014],
        [w + 0.004, 1],
      ]).map(([s, d]) =>
        // the flanks go straight down to the floor, or into the dashboard above the foot room
        P(
          s,
          d === 1 ? Math.max(f, last ? f : hf - 0.36) + (i < 2 ? 0.05 : 0.012) : f + d,
          d === 1 ? (low || f > e - 0.03 ? h - 0.03 : floor) : h - (last ? 0 : d),
        ),
      )
    }),
    (r, c) => (c === 0 || c === 5 ? T.shell : line[r][3]),
    { out: [0, 0.6, 1], shade: p => mix(0.62, 1, ss(floor, k + 0.02, p[2])), edge: 0.6 },
  )
  // controls for heating and radio
  const A = P(0, e - 0.018, z - 0.158),
    F = plane(A, [0.02, 0.085])
  if (T.dials)
    for (const u of [-0.075, 0, 0.075]) {
      ring(m, F, u, 0, [0.0235, 0.021], 8, [0.003, 0.018], LEATHER)
      ring(m, F, u, 0, [0.021, 0.0185], 8, [0.018, 0.021], SATIN)
      m.face(circle(F, u, 0, 0.0187, 8, 0.0205), WELL)
      F.panel(m, u - 0.0011, 0.006, u + 0.0011, 0.0165, 0.0212, SATIN)
    }
  else {
    plate(m, F, 0, 0, 0.215, 0.036, 0, 0.004, 0.006, GAP, WELL, 1)
    for (let i = 0; i < 7; i++) F.panel(m, -0.096 + i * 0.0285, -0.011, -0.076 + i * 0.0285, 0.011, 0.0048, LINER)
    for (const u of [-0.082, 0.082]) {
      ring(m, F, u, 0, [0.0165, 0.0145], 8, [0.004, 0.016], SATIN)
      m.face(circle(F, u, 0, 0.0147, 8, 0.0158), WELL)
    }
  }
  // gear lever: gaiter, rod, knob
  const [, ky, kz] = leverOf(kind),
    kf = -ky,
    x = leverOf(kind)[0],
    foot = low ? P(x, e - 0.02, z - 0.25) : P(x, kf + 0.02, k + 0.002),
    top = P(x, kf, kz)
  const boot = (q: number, r: number, n = 8): V3[] =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2,
        c: V3 = [mix(foot[0], top[0], q), mix(foot[1], top[1], q), mix(foot[2], top[2], q)]
      return low ? [c[0] + r * Math.cos(a), c[1], c[2] + r * Math.sin(a)] : [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a) * 1.25, c[2]]
    })
  if (!low) ring(m, new Face([x, foot[1], foot[2]], [0, 0, 1], [1, 0, 0]), 0, 0, [0.058, 0.048], 10, [0, 0.006], SATIN)
  loft(m, [boot(0, 0.045), boot(0.3, 0.026), boot(0.62, 0.011), boot(0.78, 0.008)], LEATHER, { ring: true })
  loft(m, [boot(0.76, 0.012), boot(0.92, 0.0225), boot(1.12, 0.02), boot(1.19, 0.009)], SOFT, { ring: true, edge: 0.3 })
  const cap = boot(1.19, 0.009)
  m.face(low ? cap.reverse() : cap, SATIN)
  if (low) return
  // cup holders in front of the armrest, brake lever or its switch
  const D = new Face(P(0, hf + 0.085, k + 0.0005), [0, 0, 1], [1, 0, 0])
  for (const u of rest ? [-0.042, 0.042] : [-0.045]) {
    ring(m, D, u, 0, [0.038, 0.034], 10, [0.002, 0.004], SATIN)
    m.face(circle(D, u, 0, 0.0345, 10, 0.0025), GAP)
  }
  if (rest) return
  tube(m, [P(0.045, hf - 0.16, k + 0.01), P(0.045, hf - 0.02, k + 0.06), P(0.045, hf + 0.0, k + 0.066)], 0.011, 6, LINER)
  tube(m, [P(0.045, hf - 0.03, k + 0.057), P(0.045, hf + 0.09, k + 0.088)], i => (i ? 0.013 : 0.015), 6, LEATHER, true)
}
/** Column behind the steering wheel with the stalks for lights and wipers. */
function column(m: Mesh, R: Room) {
  const { wx, wf, wz, edge } = R,
    [c, s] = [Math.cos(R.C.wheel.lean), Math.sin(R.C.wheel.lean)],
    /** `d` ahead of the steering wheel along the column, `u` above it. */
    at = (x: number, d: number, u: number) => P(wx + x, wf + d * c + u * s, wz - d * s + u * c),
    len = (edge + 0.05 - wf) / c,
    row = (d: number, w: number, a: number, b: number) =>
      both([
        [0, a],
        [w * 0.75, a],
        [w, a * 0.4],
        [w, -b * 0.5],
        [w * 0.7, -b],
        [0, -b],
      ])
        .slice(0, -1)
        .map(([u, v]) => at(u, d, v))
  loft(m, [row(0.05, 0.03, 0.03, 0.03), row(0.052, 0.05, 0.038, 0.045), row(len, 0.062, 0.055, 0.075)], LINER, { ring: true, edge: 0.6 })
  for (const k of [-1, 1]) {
    tube(
      m,
      [at(k * 0.04, 0.075, 0.006), at(k * 0.12, 0.068, 0.018), at(k * 0.165, 0.06, 0.026)],
      i => [0.006, 0.0075, 0.0095][i],
      5,
      LEATHER,
      true,
    )
  }
}

/** Normals of the first points of a door's section: its upper edge is a soft roll. */
const ROLL: V3[] = [
  [0.1, 0, 1],
  [-0.35, 0, 0.94],
  [-0.97, 0, 0.25],
]
/** Inside of the left doors, and the pillar between them with its belt. `rear`: where the panel ends. */
function doors(m: Mesh, R: Room, T: Trim, fine: boolean, rear: number) {
  const { side: w, sill, floor, hz, edge, S, hf } = R,
    arm = Math.min(hz + 0.165, sill - 0.155),
    d = S.doors,
    post = d[1],
    van = S.high,
    // where the rear door ends, or before it the housing of the rear wheel begins
    close = d.length > 2 ? Math.max(d[2] - 0.02, R.arch + 0.02) : 0,
    // the armrest swells out of the panel and fades at both ends of a door
    swell = (f: number) =>
      ss(edge + 0.02, edge - 0.09, f) * ss(post, post + 0.05, f) +
      (close ? ss(post - 0.09, post - 0.16, f) * ss(close, close + 0.12, f) : 0),
    // beside the rear wheels the lining covers their housings
    housed = fine || !van,
    room = (f: number) => (housed ? mix(w, R.between, ss(R.arch + 0.02, R.arch - 0.03, f)) : w),
    section = (f: number): V3[] => {
      const k = swell(f),
        t = van ? 0.024 : 0.04,
        // the front end dives below the corner of the windscreen
        top = sill - 0.1 * ss(edge + 0.02, R.front - 0.06, f),
        // a van draws in at its tail, and its last bit turns the corner towards the tailgate
        turn = van ? 0.2 * ss(rear + 0.075, rear, f) : 0,
        out = R.side + 0.045 - (van ? 0.05 * ss(rear + 0.35, rear + 0.05, f) : 0) - turn,
        w = Math.min(room(f) - turn, out - 0.02),
        a = Math.min(arm, top - 0.15),
        l: V2[] = fine
          ? [
              [out, top - 0.012],
              [out - 0.033, top - 0.006],
              [w, top - 0.028],
              [w - 0.0005, top - 0.0305],
              [w - 0.003, top - 0.094],
              [w + 0.003, top - 0.1],
              [w + 0.004 - 0.02 * k, a + 0.026],
              [w - 0.004 - 0.05 * k, a + 0.014],
              [w - 0.004 - 0.066 * k, a - 0.004],
              [w - 0.004 - 0.06 * k, a - 0.04],
              [w - 0.002, a - 0.085],
              [w, floor + 0.17],
              [w - t + 0.004, floor + 0.158],
              [w - t + 0.01, floor],
            ]
          : [
              [out, top - 0.012],
              [w, top - 0.015],
              [w - 0.05 * k, a + 0.005],
              [w - 0.05 * k, a - 0.04],
              [w, floor + 0.17],
              [w, floor],
            ]
      return l.map(([x, z]) => P(x, f, z))
    },
    fs = fine
      ? [
          R.front - 0.06,
          edge + 0.02,
          edge - 0.09,
          post + 0.06,
          post,
          ...(close ? [post - 0.09, post - 0.16, close + 0.12] : []),
          ...(close && close > R.arch + 0.03 ? [close] : []),
          R.arch + 0.02,
          R.arch - 0.03,
          ...(van ? [rear + 0.35, rear + 0.075] : []),
          rear,
        ]
      : [R.front - 0.06, edge, edge - 0.08, post, ...(housed ? [R.arch + 0.02, R.arch - 0.03] : []), van ? rear + 0.075 : rear]
  loft(
    m,
    fs.map(section),
    (_, c) =>
      fine
        ? [SOFT, SOFT, T.thread, SOFT, DULL, T.cloth, SOFT, SOFT, SOFT, T.shell, T.shell, WELL, T.shell][c]
        : c < 1
          ? SOFT
          : c < 3
            ? LINER
            : T.shell,
    {
      out: [-1, 0, 0],
      shade: p => mix(0.62, 1, ss(floor, arm, p[2])),
      edge: 0.6,
      normal: (_, c) => (fine ? (ROLL[c] ?? null) : null),
    },
  )
  if (!van) {
    // its open end, or one would look past the boot cover at the back of the outer sheet
    const l = section(rear).slice(0, fine ? 3 : 2),
      low = [l[l.length - 1], l[0]].map(([x, y]): V3 => [x, y, sill - 0.2])
    m.face([...l, ...low].reverse(), SOFT)
  }
  if (!fine) return
  // fittings; the plane looks into the car, u runs towards the rear
  const at = (f: number, z: number) => new Face(P(w - 0.002, f, z), [-1, 0, 0]),
    door = (f0: number, front: boolean) => {
      const top = sill - 0.12,
        A = at(f0 - 0.1, mix(arm, top, 0.72))
      // opener in its cup, and the grip that runs down to the armrest behind it
      plate(m, A, 0, 0, 0.09, 0.034, -0.002, 0.003, 0.014, SATIN, GAP, 1)
      plate(m, A, 0.007, 0, 0.066, 0.015, 0.002, 0.012, 0.006, SATIN, SATIN, 1)
      const grip = [
        [0.004, 0.15, top + 0.012, 0.017],
        [-0.03, 0.172, mix(arm, top, 0.78), 0.0145],
        [-0.045, 0.2, mix(arm, top, 0.42), 0.015],
        [-0.054, 0.236, arm + 0.008, 0.021],
      ].map(([x, f, z, h]) =>
        // flat towards the hand: [into the car, along the door]
        [
          [-0.009, 0.7],
          [-0.009, -0.7],
          [-0.002, -1],
          [0.009, -0.7],
          [0.009, 0.7],
          [-0.002, 1],
        ].map(([d, k]) => P(w + x + d, f0 - f + k * h, z + k * h * 0.35)),
      )
      if (front && !van) loft(m, grip, LEATHER, { ring: true, edge: 0.5 })
      // switches for the windows on the armrest
      const W = new Face(P(w - 0.038, f0 - 0.25, arm + 0.0085), unit([-0.35, 0, 1]), [0, 1, 0])
      W.panel(m, 0, -0.016, front ? 0.115 : 0.045, 0.016, 0.001, GAP)
      for (let i = 0; i < (front ? 3 : 1); i++) W.panel(m, 0.007 + i * 0.036, -0.011, 0.036 + i * 0.036, 0.011, 0.004, LINER)
      if (!front) return
      // loudspeaker
      const Q = at(f0 - 0.1, floor + 0.25)
      ring(m, Q, 0, 0, [0.072, 0.065], 12, [0.001, 0.006], LINER)
      m.face(circle(Q, 0, 0, 0.0655, 12, 0.003), GAP)
    }
  door(edge - 0.04, true)
  if (d.length > 2 && !van) door(post - 0.1, false)
  // the belt comes down from the pillar, past the shoulder and behind the seat
  const x = w - 0.012,
    f = post - 0.075,
    roof = R.C.roof - 0.13,
    xr = x - (roof - sill) * 0.34
  for (const s of [-1, 1])
    loft(
      m,
      [
        [xr, f, roof],
        [x - 0.012, f - 0.005, sill + 0.02],
        [x - 0.02, f + 0.01, hz + 0.05],
        [x - 0.045, hf - 0.18, hz - 0.12],
      ].map(([a, b, c]) => [P(a, b + 0.023, c), P(a, b - 0.023, c)]),
      WELL,
      { out: [s, 0, 0] },
    )
  const G = new Face(P(xr - 0.004, f, roof), [-1, 0, 0])
  plate(m, G, 0, 0, 0.05, 0.07, 0, 0.012, 0.012, SOFT, SOFT, 1)
  // its back, through the pane beside it
  m.face([G.at(-0.025, -0.035, 0), G.at(-0.025, 0.035, 0), G.at(0.025, 0.035, 0), G.at(0.025, -0.035, 0)], SOFT)
}

/** Mirror in the windscreen, turned to the driver. It shows the inside of the car dark and the world through the rear window bright. */
function innerMirror(m: Mesh, R: Room) {
  const { S, C } = R,
    high = Math.min(S.H - 0.175, C.eye[2] + 0.155),
    f = S.cab[1] + (S.H - 0.05 - high) * 0.55 * ((S.cab[0] - S.cab[1]) / (S.H - S.z[1])) - 0.04,
    // its stalk ends at the glass
    pane = Math.min(high + 0.073, R.above(0, f + 0.07)) - 0.003,
    z = Math.min(high, pane - 0.06),
    F = new Face(P(0, f, z), unit([0.33, 1, -0.06])),
    see = (l: V2[], d: number, p: Paint) =>
      m.face(
        l.map(([u, v]) => F.at(u, v, d)),
        p,
      )
  const shell = (k: number, d: number) =>
    Array.from({ length: 16 }, (_, i) => {
      const a = ((i + 0.5) / 16) * Math.PI * 2,
        [c, s] = [Math.cos(a), Math.sin(a)]
      return F.at((0.1175 - 0.033 * (1 - k)) * Math.sign(c) * Math.abs(c) ** 0.5, 0.033 * k * Math.sign(s) * Math.abs(s) ** 0.62, d)
    })
  loft(m, [shell(0.9, 0.0008), shell(1, -0.001), shell(0.9, -0.013), shell(0, -0.03)], SOFT, { ring: true, edge: 0.4 })
  m.face(shell(0.9, 0.0008), WELL)
  // the rear window between its pillars, and a bit of the side windows beyond them
  see(
    [
      [-0.082, -0.0215],
      [0.084, -0.0215],
      [0.088, -0.017],
      [0.071, 0.0175],
      [0.064, 0.0205],
      [-0.062, 0.0205],
      [-0.069, 0.0175],
      [-0.086, -0.017],
    ],
    0.0014,
    MIRROR,
  )
  for (const s of [-1, 1]) {
    const side: V2[] = [
      [s * 0.1, -0.0165],
      [s * 0.111, -0.0165],
      [s * 0.109, 0.0135],
      [s * 0.087, 0.0165],
    ]
    see(s < 0 ? side.reverse() : side, 0.0014, MIRROR)
  }
  for (const [u, w, h] of [
    [-0.05, 0.013, -0.0095],
    [0.0, 0.01, -0.014],
    [0.05, 0.013, -0.0095],
  ])
    see(
      [
        [u - w, -0.0215],
        [u + w, -0.0215],
        [u + w, h - 0.004],
        [u + w * 0.7, h],
        [u - w * 0.7, h],
        [u - w, h - 0.004],
      ],
      0.0018,
      SOFT,
    )
  tube(m, [F.at(0, 0.01, -0.012), P(0, f + 0.055, mix(z, pane, 0.5)), P(0, f + 0.06, pane)], 0.008, 5, SOFT)
}
/** Everything inside below the window sill, and mirror, visors and belts above it. `on`: somebody drives, displays are lit. The
 *  steering wheel is a part of its own because it turns. */
export function cabin(m: Mesh, kind: CarKind, detail: Detail, on = false, above?: Above) {
  if (detail < 2) return
  const fine = detail === 3,
    R = room(kind, above),
    T = TRIM[kind],
    { S, hx, hf, hz, floor, side: w, front, dash } = R,
    van = S.high,
    cloth = T.cloth,
    rows = T.rows.map(d => hf - d),
    end = S.cab[3] + 0.06,
    last = rows[rows.length - 1]
  // floor with the tunnel, up the bulkhead
  const h = van ? 0.004 : 0.13,
    // the toes reach beyond the balls of the feet
    wall = Math.max(front - 0.03, -R.C.feet[0][1] + 0.12)
  loft(
    m,
    [
      [van ? end : last + 0.24, 0],
      [wall - 0.24, 0],
      [wall - 0.1, 0.05],
      [wall, 0.27],
      [wall + 0.005, dash - 0.2 - floor],
    ].map(([f, z], i) =>
      both([
        [0, h],
        [0.085, h],
        [0.13, 0],
        [w + 0.01, 0],
      ] as V2[]).map(([s, d]) =>
        // at the top it follows the bow of the windscreen
        P(s, i > 3 ? f - 0.2 * (s / w) ** 2 : f, floor + z + (i > 2 ? 0 : d)),
      ),
    ),
    CARPET,
    { out: [0, 0.5, 1], shade: (_, r) => (r > 2 ? 0.45 : 0.75) },
  )
  // in a van the driver sits above the front wheels: their housings rise beside the feet, wide enough for a turned wheel
  if (van && fine) {
    const a = S.base / 2,
      x = S.W / 2 - 0.35,
      high = 2 * S.R + 0.045 - floor
    for (const s of [1, -1])
      loft(
        m,
        [
          [a - S.R - 0.03, 0],
          [a - 0.24, high],
          [wall + 0.02, high],
        ].map(([f, h]) => [
          P(s * x, f, floor),
          P(s * (x + 0.012), f, floor + h * 0.8),
          P(s * (x + 0.04), f, floor + h),
          P(s * (w + 0.01), f, floor + h),
        ]),
        CARPET,
        { out: [0, 0.3, 1], shade: () => 0.8, edge: 0.6 },
      )
  }
  dashboard(m, R, T, fine, on)
  for (const s of [1, -1]) seat(m, s * hx, hf, hz, floor, cloth, fine, van && s < 0)
  // the third row of a van is behind dark panes
  rows.forEach((f, i) => {
    const wide = Math.min(w - 0.045, f - 0.4 < R.arch ? R.between - 0.004 : w)
    bench(m, f, hz + (van ? 0 : 0.02), wide, floor, cloth, fine && !i, van ? 0 : 0.02)
  })
  const left = new Mesh()
  left.solid = false
  doors(left, R, T, fine, van ? end : last - 0.36)
  place(m, left)
  place(m, left, [0, 0, 0], [-1, 0, 0])
  // cover over the boot, or the shelf below a sloping rear window
  const f = last - 0.11 - 0.426 * 0.55 - 0.03,
    // where the tail stands high the shelf lies between the edge of the backrest and the foot of the window
    high = S.z[2] - S.z[1] > 0.05,
    z = high ? hz + 0.49 : Math.min(S.z[1], S.z[2]) - 0.03,
    slope = high ? S.z[2] - 0.012 - z : 0.012,
    back = high ? end + 0.05 : end
  if (!van)
    loft(
      m,
      // a body draws in towards its tail, most of all at the corners
      [
        [f, z - 0.05, w + 0.02, 0],
        [f - 0.005, z, w + 0.02, 0],
        [back, z + slope, w - 0.07, 0.07],
      ].map(([a, b, x, cut]) => [1, 0.72, -0.72, -1].map(q => P(q * x, Math.abs(q) < 1 ? a : a + cut, b))),
      LINER,
      { out: [0, 0, 1], shade: () => 0.9 },
    )
  const [, deck, rise] = outline(R, -w / 2, true),
    down = unit([0, (deck[2] - rise[2]) / (rise[1] - deck[1]), 1])
  things(
    m,
    kind,
    {
      pane: onPane(R.above, 0.17 - w, S.z[1] + 0.13, front - 0.38),
      // under the last few centimetres of the glass nothing fits
      dash: new Face(new Face(deck, down, [1, 0, 0]).at(0, 0.045), down, [1, 0, 0]),
      shelf: van ? null : new Face(P(0, f, z), unit([0, -slope / (f - back), 1]), [1, 0, 0]),
      depth: f - back,
    },
    fine,
  )
  if (!fine) return
  middle(m, R, T, kind)
  column(m, R)
  innerMirror(m, R)
  // pedals: accelerator under the right foot, brake, clutch, and a rest for the left foot
  const [[ax, ay, az], [bx, by, bz]] = R.C.feet,
    pedal = (x: number, y: number, z: number, wide: number, high: number, p: Paint) =>
      plane([x, y - 0.035, z], [0.42, 1]).block(m, -wide / 2, -high / 2, wide / 2, high / 2, -0.012, 0, p)
  pedal(ax, ay, az + 0.005, 0.05, 0.13, GAP)
  pedal(ax + 0.088, ay + 0.03, az + 0.045, 0.062, 0.055, GAP)
  pedal(ax + 0.168, ay + 0.03, az + 0.045, 0.055, 0.055, GAP)
  pedal(bx + 0.03, by - 0.01, bz - 0.005, 0.065, 0.2, LINER)
  for (const x of [ax + 0.088, ax + 0.168]) tube(m, [P(x, -ay + 0.04, az + 0.06), P(x, -ay + 0.1, az + 0.26)], 0.007, 4, GAP)
  // visors folded up under the lining of the roof, buckles beside the seats
  const sun = Math.min(R.C.roof - 0.024, R.above(hx + 0.13, S.cab[1] - 0.05) - 0.04)
  for (const s of [-1, 1]) {
    const V = new Face(P(s * (hx - 0.03), S.cab[1] - 0.12, sun), unit([0, 0.12, -1]), [1, 0, 0])
    plate(m, V, 0, 0, 0.32, 0.14, 0, 0.014, 0.02, LINER, LINER, 1)
    // from the street one looks onto its upper side
    m.face([V.at(0.16, -0.07, 0), V.at(-0.16, -0.07, 0), V.at(-0.16, 0.07, 0), V.at(0.16, 0.07, 0)], LINER)
    if (van) continue
    const B = plane(P(s * (hx - 0.262), hf - 0.09, hz - 0.13), [0.2, 1])
    B.block(m, -0.012, 0, 0.012, 0.11, -0.016, 0, GAP)
    B.block(m, -0.008, 0.108, 0.008, 0.113, -0.014, -0.002, RED)
  }
}
