// The skin of Frauenstraße from house to house, laid two centimetres over the kit's ground: smooth grey asphalt with the marks, lids and cracks
// the photos show, one row of flat stones along the kerb, and slabs of 30 cm in rows across the pavement, every other row half a slab further.
// The ground of the kit has a web of cracks everywhere, a gutter of coloured setts and slabs in a square grid, and none of it can be switched
// off. In recipe.json the carriageway therefore reaches 35 cm under the pavement, so that its gutter lies hidden below these slabs.
import { Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { mitres, random } from '../../../../../kit/shapes.ts'
import { beside, KERBS, NEXT_EAST, pave, road, stones } from './kerbs.ts'

const LIFT = 0.024,
  SLAB = 0.018,
  GUTTER = 0.165
/** Top of the asphalt. */
export const lay = (x: number, y: number) => road(x, y) + LIFT

// ---- where it lies
const SOUTH = beside(KERBS[0], -GUTTER),
  LANE_E = beside(KERBS[1], -GUTTER),
  LANE_W = beside(KERBS[2], -GUTTER),
  EAST = beside(KERBS[4], -0.02),
  /** Round the corner of no. 42, from the setts with the bicycles to Jüdefelderstraße. */
  TURN: readonly V2[] = [...KERBS[3].slice(-4, -1), ...NEXT_EAST.slice(0, 9)],
  // there the asphalt ends at the kerb from the last sett to the first paver
  [T0, T1, T2] = beside(TURN, -0.02).slice(3, 6)
/** Counter-clockwise. What is not a kerb: the mouth of the red cycle path, the lane beside no. 32, the red band across Jüdefelderstraße, the
 *  setts for bicycles on the way to the church and the end of the block. */
const ASPHALT: readonly V2[] = [
  [50.5, 123.5],
  [50.35, 122],
  [50.25, 120.35],
  ...SOUTH.slice(1, -1),
  ...EAST,
  [249.4, 140.3],
  [249.4, 145.84],
  [237.82, 140.88],
  [234.13, 138.81],
  T0,
  T1,
  T2,
  [230.1, 136.4],
  [228.9, 135.2],
  [227.4, 134.3],
  [224.2, 132.65],
  ...LANE_E,
  ...LANE_W.slice(0, -2),
  [50.6, 131.3],
  [50.55, 129],
]
const contains = (l: readonly V2[], x: number, y: number) => {
  let c = false
  for (let i = 0, k = l.length - 1; i < l.length; k = i++)
    if (l[i][1] > y !== l[k][1] > y && x < ((l[k][0] - l[i][0]) * (y - l[i][1])) / (l[k][1] - l[i][1]) + l[i][0]) c = !c
  return c
}
/** Height of what one stands on: the asphalt, or the slabs beside it. */
export const floor = (x: number, y: number) =>
  contains(ASPHALT, x, y) ? lay(x, y) : pave(x, y) + (x > 56 && x < 232 && y > 112 && y < 133 ? SLAB : 0)

/** Height of a road, with the asphalt where there is some. */
export const onRoad = (x: number, y: number) => (contains(ASPHALT, x, y) ? lay(x, y) : road(x, y))

/** What of a ring lies between two parallels to an axis. Edges that run back and forth along the cut take nothing away. */
function cut(ring: readonly V2[], axis: 0 | 1, from: number, to: number): V2[] {
  let p = ring as V2[]
  for (const [v, k] of [
    [from, 1],
    [to, -1],
  ]) {
    const o: V2[] = []
    p.forEach((b, i) => {
      const a = p[(i + p.length - 1) % p.length],
        [s, e] = [(a[axis] - v) * k, (b[axis] - v) * k]
      if (s < 0 !== e < 0) {
        const t = s / (s - e),
          q: V2 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
        o.push(axis ? [q[0], v] : [v, q[1]])
      }
      if (e >= 0) o.push(b)
    })
    p = o
  }
  return p.filter((q, i) => Math.hypot(q[0] - p[(i + p.length - 1) % p.length][0], q[1] - p[(i + p.length - 1) % p.length][1]) > 1e-4)
}
const size = (l: readonly V2[]) =>
  Math.abs(l.reduce((s, q, i) => s + q[0] * l[(i + 1) % l.length][1] - q[1] * l[(i + 1) % l.length][0], 0)) / 2
const bounds = (l: readonly V2[], axis: 0 | 1) => [Math.min(...l.map(q => q[axis])), Math.max(...l.map(q => q[axis]))]

// ---- the asphalt
const ASPHALT_GREY = '#7b7c7d',
  UP: V3 = [0, 0, 1]
/** y of a line that runs along the street, or nothing where it does not reach. */
const along = (l: readonly V2[], x: number) => {
  for (let i = 1; i < l.length; i++) {
    const [a, b] = [l[i - 1], l[i]]
    if (Math.min(a[0], b[0]) <= x && Math.max(a[0], b[0]) >= x && Math.abs(b[0] - a[0]) > 0.5)
      return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])
  }
}
const clamp = (v: number) => Math.max(0, Math.min(1, v))
/** Tyres polish a paler streak just north of the middle, dirt darkens the edges, and patches as large as a car are a shade off. At the ends it
 *  turns into the darker, older asphalt of the neighbours. */
function shade(x: number, y: number) {
  let k =
    1 +
    0.03 * Math.sin(x * 0.61 + y * 0.35) * Math.sin(y * 0.83 - x * 0.17 + 1) +
    0.02 * Math.sin(x * 1.7 - y * 1.1) * Math.sin(x * 0.4 + y * 2.3)
  const s = along(SOUTH, x),
    n = along(x > 119.6 ? LANE_E : LANE_W, x)
  if (s !== undefined && x < 226) {
    k -= 0.09 * clamp(1 - (y - s) / 0.7)
    if (n !== undefined && x < 220) {
      const d = y - (s + n) / 2 - 0.4
      k += 0.075 * Math.exp(-d * d * 4) * clamp((x - 138) / 8) * clamp((192 - x) / 8) + 0.03 * Math.exp(-d * d * 2)
      k -= 0.05 * clamp(1 - (n - y) / 2.2) // where cars are parked
    }
  }
  return k * (1 - 0.26 * Math.max(clamp((x - 237.7) / 12.3), clamp((125.76 - y) / 17) * clamp(x - 231)))
}
const worn = (x: number, y: number) => 0.3 + 0.7 * Math.max(clamp((x - 243) / 6), clamp((121 - y) / 6) * clamp(x - 231))
function asphalt(m: Mesh) {
  m.paint({ mat: 'asphalt', tint: ASPHALT_GREY })
  const [y0, y1] = bounds(ASPHALT, 1).map(Math.floor)
  for (let y = y0; y <= y1; y++) {
    const row = cut(ASPHALT, 1, y, y + 1)
    if (row.length < 3) continue
    const [x0, x1] = bounds(row, 0).map(Math.floor)
    for (let x = x0; x <= x1; x++) {
      const p = cut(row, 0, x, x + 1)
      if (p.length < 3 || size(p) < 1e-3) continue
      m.face(
        p.map(([a, b]): V3 => [a, b, lay(a, b)]),
        undefined,
        [],
        q => {
          m.wear = worn(q[0], q[1]) // read with the corner that is written next
          return shade(q[0], q[1])
        },
        UP,
      )
    }
  }
  m.wear = 0.5
  // where no kerb holds it, its edge slopes down to what lies beside it
  for (const l of [
    [
      [50.6, 131.3],
      [50.55, 129],
      [50.5, 123.5],
      [50.35, 122],
      [50.25, 120.35],
    ],
    [EAST[EAST.length - 1], [249.4, 140.3], [249.4, 145.84], [237.82, 140.88], [234.13, 138.81], T0],
    [T2, [230.1, 136.4], [228.9, 135.2], [227.4, 134.3], [224.2, 132.65], LANE_E[0]],
    [LANE_E[LANE_E.length - 1], LANE_W[0]],
    [SOUTH[SOUTH.length - 2], EAST[0]],
  ] as V2[][]) {
    const p = stones(l),
      out = beside(p, 0.05)
    for (let i = 0; i + 1 < p.length; i++) {
      const [a, b, c, d] = [p[i], out[i], out[i + 1], p[i + 1]]
      m.face(
        [
          [...a, lay(...a)],
          [...b, road(...b) - 0.004],
          [...c, road(...c) - 0.004],
          [...d, lay(...d)],
        ] as V3[],
        {
          mat: 'asphalt',
          tint: '#57585a',
        },
      )
    }
  }
}

/** One row of flat stones between asphalt and kerb, a little browner than the asphalt, and the open joint where the two meet: a hair wide here, a
 *  finger wide there. */
function gutter(m: Mesh, line: readonly V2[], seed: string) {
  const p = stones(line),
    off = mitres(p, false),
    q = random(seed),
    at = (i: number, d: number, h: number): V3 => {
      const [x, y] = [p[i][0] + off[i][0] * d, p[i][1] + off[i][1] * d]
      return [x, y, road(x, y) + h]
    },
    open = p.map(() => (q() < 0.2 ? q.range(0.012, 0.032) : q.range(0.002, 0.012)))
  let far = 0
  for (let i = 0; i + 1 < p.length; i++) {
    const l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]),
      ring = [at(i, -GUTTER + 0.008, 0.02), at(i, -0.012, 0.02), at(i + 1, -0.012, 0.02), at(i + 1, -GUTTER + 0.008, 0.02)]
    m.paint({ mat: 'paving', tint: '#85817c', k: q.range(0.9, 1.06) })
    // a stone of the pattern is 30 cm square: here 17 cm long, and as wide as the row
    const f = [
      [0, far],
      [0.3, far],
      [0.3, far + l * 1.75],
      [0, far + l * 1.75],
    ].map(([u, v], k) => m.vert(...ring[k], 0, 0, 1, u, v))
    m.tri(f[0], f[1], f[2])
    m.tri(f[0], f[2], f[3])
    m.face([at(i, -GUTTER - open[i], 0.03), ring[0], ring[3], at(i + 1, -GUTTER - open[i + 1], 0.03)], { mat: 'asphalt', tint: '#35363a' })
    far += l * 1.75
  }
}

/** Rain runs into a slot in the kerb. A ribbed plate in the pavement closes the pit behind it. */
function drain(m: Mesh, x: number) {
  const l = KERBS[0],
    i = l.findIndex((q, k) => k > 0 && q[0] > x),
    [a, b] = [l[i - 1], l[i]],
    L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [u, v] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    t = (x - a[0]) / (b[0] - a[0]),
    o: V2 = [x, a[1] + (b[1] - a[1]) * t],
    at = (s: number, d: number): V2 => [o[0] + u * s + v * d, o[1] + v * s - u * d],
    wall = (s: number, h: number): V3 => {
      const q = at(s, -0.0245)
      return [q[0], q[1], road(...q) + h]
    },
    flat = (s: number, d: number, h: number): V3 => {
      const q = at(s, d)
      return [q[0], q[1], pave(...q) + SLAB + h]
    }
  m.face([wall(-0.26, 0.032), wall(0.26, 0.032), wall(0.26, 0.105), wall(-0.26, 0.105)].reverse(), { mat: 'plain', tint: '#0c0c0c' })
  const IRON: Paint = { mat: 'concrete', tint: '#584e48' }
  m.face([flat(-0.32, 0.8, 0.005), flat(0.32, 0.8, 0.005), flat(0.32, 0.17, 0.005), flat(-0.32, 0.17, 0.005)], IRON)
  for (let k = 0; k < 7; k++)
    for (const s of [-0.15, 0.15])
      m.face(
        [
          flat(s - 0.13, 0.74 - k * 0.077, 0.01),
          flat(s + 0.13, 0.74 - k * 0.077, 0.01),
          flat(s + 0.13, 0.7 - k * 0.077, 0.01),
          flat(s - 0.13, 0.7 - k * 0.077, 0.01),
        ],
        { mat: 'concrete', tint: '#756a61' },
      )
}

// ---- paint on the road
const PAINT: Paint = { mat: 'plain', tint: '#e9e8e2' }
/** A line `w` wide through these points. */
function ribbon(m: Mesh, line: readonly V2[], w: number, p: Paint = PAINT, h = 0.008) {
  const l = stones(line),
    [a, b] = [beside(l, w / 2), beside(l, -w / 2)]
  m.paint(p)
  for (let i = 0; i + 1 < l.length; i++)
    m.face(
      [a[i], a[i + 1], b[i + 1], b[i]].map(([x, y]): V3 => [x, y, lay(x, y) + h]),
      undefined,
      [],
      undefined,
      UP,
    )
}
/** `on` metres drawn, `off` left out. */
function broken(m: Mesh, w: number, on: number, off: number, a: V2, b: V2) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    at = (d: number): V2 => [a[0] + ((b[0] - a[0]) * d) / L, a[1] + ((b[1] - a[1]) * d) / L]
  for (let d = 0; d + on * 0.6 < L; d += on + off) ribbon(m, [at(d), at(Math.min(L, d + on))], w)
}
/** The sign of a cycle street, for those who come from the church: a bicycle in a ring of eight pieces. */
function ring(m: Mesh, x: number, y: number, turn: number, wear: number, r = 0.98) {
  const a = ((turn + 90) * Math.PI) / 180,
    at = (u: number, v: number): V2 => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]
  m.wear = wear
  for (let k = 0; k < 8; k++)
    ribbon(
      m,
      Array.from({ length: 6 }, (_, i) => {
        const w = ((k + 0.03 + (i / 5) * 0.94) / 8) * 6.2832
        return at(Math.cos(w) * r, Math.sin(w) * r)
      }),
      0.118,
    )
  bicycle(m, at)
  m.wear = 0.8
}
/** Two wheels, frame and handlebar, 1.16 m long: `v` points to where the rider's head would be. */
function bicycle(m: Mesh, at: (u: number, v: number) => V2) {
  for (const u of [-0.36, 0.36])
    ribbon(
      m,
      Array.from({ length: 11 }, (_, i) => at(u + 0.215 * Math.cos((i * Math.PI) / 5), -0.14 + 0.215 * Math.sin((i * Math.PI) / 5))),
      0.055,
    )
  for (const l of [
    [at(-0.36, -0.14), at(-0.12, 0.22), at(0.26, 0.22), at(0, -0.14), at(-0.36, -0.14)],
    [at(0.36, -0.14), at(0.24, 0.32), at(0.36, 0.34)],
    [at(-0.2, 0.3), at(-0.04, 0.3)],
  ])
    ribbon(m, l, 0.055)
}
/** The lines at the mouth of the street, which one sees from the palace. */
export function lines(m: Mesh) {
  m.wear = 0.8
  ribbon(
    m,
    [
      [54.76, 123.45],
      [54.76, 128.75],
    ],
    0.5,
  )
  ribbon(
    m,
    [
      [55.1, 123.5],
      [66.6, 123.5],
    ],
    0.2,
  )
  ribbon(
    m,
    [
      [55.1, 125.52],
      [66.65, 125.44],
    ],
    0.2,
  )
  ribbon(
    m,
    Array.from({ length: 13 }, (_, i): V2 => [53.2 + i * 0.61, i % 2 ? 121.65 : 120.62]),
    0.1,
  )
  broken(m, 0.25, 0.95, 0.28, [112.7, 128.25], [120.1, 127.75])
  broken(m, 0.25, 0.95, 0.35, [229.6, 128.75], [235.9, 133.6])
}
function marks(m: Mesh) {
  lines(m)
  ring(m, 105.9, 125.5, -1, 0.7)
  ring(m, 120.3, 124.7, -7, 1.5)
  ring(m, 170.1, 118.8, 0, 1.1)
  ring(m, 218.5, 126.1, 20, 1.5)
  ring(m, 237.6, 138.35, 25, 1.5, 1.12)
  ribbon(
    m,
    [
      [238.6, 136.5],
      [238.4, 135.5],
      [236.5, 136],
      [236.8, 134.5],
    ],
    0.12,
  )
  bicycle(m, (u, v) => [58.85 - v * 1.4, 124.5 + u * 1.1])
  // a surveyor's circle behind the last ring
  ribbon(
    m,
    Array.from({ length: 25 }, (_, i): V2 => [220.6 + Math.cos(i * 0.2618) * 0.2, 126.8 + Math.sin(i * 0.2618) * 0.2]),
    0.02,
  )
  m.wear = 1
}

/** A crack: thin, dark, never straight. */
function crack(m: Mesh, line: readonly V2[], w: number) {
  const q = random(`crack ${line[0]}`),
    l = line.flatMap((a, i) => {
      const b = line[i + 1]
      if (!b) return [a]
      const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.11))
      return Array.from({ length: n }, (_, k): V2 => {
        const e = k ? 0.028 : 0
        return [a[0] + ((b[0] - a[0]) * k) / n + q.range(-e, e), a[1] + ((b[1] - a[1]) * k) / n + q.range(-e, e)]
      })
    }),
    off = mitres(l, false),
    side = l.map(([x, y], i) => {
      const e = i && i < l.length - 1 ? w * q.range(0.25, 1) : 0.001
      return [e, -e].map((d): V3 => [x + off[i][0] * d, y + off[i][1] * d, lay(x, y) + 0.006])
    })
  m.paint({ mat: 'asphalt', tint: '#2c2d2f' })
  for (let i = 0; i + 1 < l.length; i++) m.face([side[i][0], side[i + 1][0], side[i + 1][1], side[i][1]], undefined, [], undefined, UP)
}
function wounds(m: Mesh) {
  // a patch of rougher asphalt, closed with tar
  const P: V2[] = [
    [171.65, 117.72],
    [174.1, 117.8],
    [174.05, 118.95],
    [171.6, 118.9],
  ]
  m.wear = 0.6
  m.face(
    P.map(([x, y]): V3 => [x, y, lay(x, y) + 0.005]),
    { mat: 'asphalt', tint: '#6b6c6f', uv: 0.8 },
    [],
    undefined,
    UP,
  )
  for (const l of [
    [
      [176.1, 117.2],
      [176.25, 117.9],
      [176.05, 118.5],
      [176.4, 119.1],
      [176.75, 119.55],
      [176.6, 120.3],
    ],
    [
      [176.4, 119.1],
      [175.7, 119.35],
      [175.2, 119.3],
    ],
    [
      [214.1, 123.35],
      [214.5, 123.55],
      [214.8, 123.6],
    ],
    [
      [214.95, 123.85],
      [215.35, 123.85],
    ],
    [
      [214.8, 123.6],
      [215.6, 123.65],
      [216.4, 124],
    ],
  ] as V2[][])
    crack(m, l, 0.013)
  // and the start of a pothole
  m.face(
    Array.from({ length: 9 }, (_, i): V3 => {
      const r = [0.07, 0.05, 0.08, 0.06, 0.09, 0.055, 0.075, 0.06, 0.05][i],
        [x, y] = [180.2 + Math.cos(i * 0.698) * r * 1.4, 118.25 + Math.sin(i * 0.698) * r]
      return [x, y, lay(x, y) + 0.006]
    }),
    { mat: 'asphalt', tint: '#323335' },
    [],
    undefined,
    UP,
  )
}

// ---- the pavements
/** Stones of `a` × `b` metres in rows that run towards `bearing`, `a` being the width of a row and every other row half a stone further. */
function rows(m: Mesh, field: readonly V2[], bearing: number, a: number, b: number, tint: string) {
  const w = (bearing * Math.PI) / 180,
    [c, s] = [Math.cos(w), Math.sin(w)],
    // x across the rows, y along them
    turned = field.map(([x, y]): V2 => [x * c - y * s, x * s + y * c]),
    q = random(`rows ${field[0]}`),
    long = b * Math.max(1, Math.round(1.4 / b)),
    [x0, x1] = bounds(turned, 0)
  for (let i = Math.floor(x0 / a); i * a < x1; i++) {
    const row = cut(turned, 0, i * a, (i + 1) * a)
    if (row.length < 3) continue
    const [y0, y1] = bounds(row, 1)
    m.paint({ mat: 'paving', tint, k: q.range(0.96, 1.04) })
    for (let j = Math.floor(y0 / long); j * long < y1; j++) {
      const p = cut(row, 1, j * long, (j + 1) * long)
      if (p.length < 3 || size(p) < 1e-3) continue
      const first = m.verts,
        up = p.map(([u, v]): V3 => {
          const [x, y] = [u * c + v * s, v * c - u * s]
          return [x, y, pave(x, y) + SLAB]
        })
      // mostly four corners that turn left, otherwise a fan from the middle
      let [cx, cy, cz] = [0, 0, 0]
      up.forEach((e, k) => {
        m.vert(...e, 0, 0, 1, (p[k][0] / a) * 0.3, (p[k][1] / b) * 0.3 + (i & 1) * 0.15)
        ;[cx, cy, cz] = [cx + e[0] / p.length, cy + e[1] / p.length, cz + e[2] / p.length]
      })
      if (p.length === 4) {
        m.tri(first, first + 1, first + 2)
        m.tri(first, first + 2, first + 3)
        continue
      }
      const [mu, mv] = [0, 1].map(k => p.reduce((t, e) => t + e[k], 0) / p.length),
        mid = m.vert(cx, cy, cz, 0, 0, 1, (mu / a) * 0.3, (mv / b) * 0.3 + (i & 1) * 0.15)
      for (let k = 0; k < p.length; k++) m.tri(first + k, first + ((k + 1) % p.length), mid)
    }
  }
}
// where the houses begin, a little inside their walls
const HOUSES_S: readonly V2[] = [
  [56, 116.6],
  [62.7, 117],
  [73, 118],
  [80.7, 118.2],
  [90, 118.6],
  [93.3, 118.6],
  [93.9, 113.2],
  [98.6, 113.3],
  [98.61, 119],
  [104, 119.5],
  [111.4, 119.3],
  [113.2, 118.4],
  [113.3, 113.6],
  [113.6, 113.6],
  [113.7, 116.8],
  [125, 117.1],
  [125.2, 113.6],
  [132.4, 113.8],
  [132.6, 117],
  [156.5, 113.6],
  [156.9, 111],
  [159.8, 111],
  [160, 113.6],
  [178.9, 113.8],
  [183.1, 113.7],
  [190.8, 114.6],
  [202.5, 116.3],
  [215.6, 119.8],
  [224.2, 122.6],
  [231, 125],
]
const HOUSES_N: readonly V2[] = [
  [56, 131.8],
  [57, 131.8],
  [75.3, 131.5],
  [91.3, 131.4],
  [91.6, 131.6],
  [94.2, 131.6],
  [94.3, 131.4],
  [104.2, 131.7],
  [113.1, 131.8],
  [113.12, 133],
  [119.9, 133],
  [120.4, 131.9],
  [121.3, 130.7],
  [131, 129.2],
  [148.2, 126.8],
  [152.9, 126.1],
  [157.6, 126.2],
  [165, 125.3],
  [174.7, 124.9],
  [184.7, 125.2],
  [197.7, 126.5],
  [218.2, 132.8],
]
/** The part of a line from x = a to x = b, both ends included. */
const part = (l: readonly V2[], a: number, b: number): V2[] => [
  [a, along(l, a) ?? l[0][1]],
  ...l.filter(q => q[0] > a + 0.01 && q[0] < b - 0.01),
  [b, along(l, b) ?? l[l.length - 1][1]],
]
function pavements(m: Mesh) {
  m.wear = 0.7
  const [s, e, w, o] = [KERBS[0], KERBS[1], KERBS[2], KERBS[4]].map(l => beside(l, 0.14)),
    [north, west] = [[...e].reverse(), [...w].reverse()],
    grey = (x: number) => (x < 203 ? '#6d6c69' : x < 212 ? '#716f6a' : '#75736d')
  // between two cuts the rows keep one direction, square to the kerb
  const CUTS = [56, 74, 94.1, 109, 123, 136, 150, 157.1, 161.8, 174, 186, 194, 203, 212, 219, 224]
  for (let i = 0; i + 1 < CUTS.length; i++) {
    const [a, b] = [CUTS[i], CUTS[i + 1]],
      kerb = part(s, a, b),
      [p, q] = [kerb[0], kerb[kerb.length - 1]],
      street = (Math.atan2(q[0] - p[0], q[1] - p[1]) * 180) / Math.PI,
      ring = [...part(HOUSES_S, a, b), ...kerb.slice().reverse()]
    // small smooth stones lie in the drive to the garages
    if (a === 157.1) rows(m, ring, street, 0.14, 0.17, '#76736e')
    else rows(m, ring, street - 90, 0.3, 0.3, grey(a))
  }
  rows(m, [...part(HOUSES_S, 224, 230.9), [232.3, 125.5], ...s.slice(-9, -2).reverse(), [224, along(s, 224)!]], -22, 0.3, 0.3, '#77756f')
  const cuts = [56, 74, 94.1, 106]
  for (let i = 0; i + 1 < cuts.length; i++)
    rows(m, [...part(west, cuts[i], cuts[i + 1]), ...part(HOUSES_N, cuts[i], cuts[i + 1]).reverse()], 0, 0.3, 0.3, '#6d6c69')
  rows(m, [...west.filter(q => q[0] > 106), [113.12, 133], [113.1, 131.8], [106, 131.72], [106, along(west, 106)!]], 0, 0.3, 0.3, '#6d6c69')
  const CUTE = [124.5, 136, 150, 166, 186, 200, 212, 218.2]
  rows(
    m,
    [...north.filter(q => q[0] < 124.5), [124.5, along(north, 124.5)!], [124.5, 130.2], [121.3, 130.7], [120.4, 131.9], [119.9, 133]],
    7,
    0.3,
    0.3,
    '#6d6c69',
  )
  for (let i = 0; i + 1 < CUTE.length; i++) {
    const [a, b] = [CUTE[i], CUTE[i + 1]],
      kerb = part(north, a, b),
      [p, q] = [kerb[0], kerb[kerb.length - 1]]
    rows(m, [...kerb, ...part(HOUSES_N, a, b).reverse()], (Math.atan2(q[0] - p[0], q[1] - p[1]) * 180) / Math.PI - 90, 0.3, 0.3, grey(a))
  }
  rows(
    m,
    [
      [218.2, along(north, 218.2)!],
      [220.2, 130.88],
      [221.35, 131.85],
      [220.4, 133.4],
      [218.2, 132.8],
    ],
    -24,
    0.3,
    0.3,
    '#6d6c69',
  )
  // round the corner of no. 42, where the hornbeam stands
  rows(m, [...beside(TURN, 0.14).reverse(), [232.45, 144.5], [226, 141.7]], -24, 0.3, 0.3, '#6b6862')
  // round the corner of no. 9
  rows(m, [[238.5, 128.4], [237.4, 132.9], ...o.slice(1, 5).reverse()], 257, 0.3, 0.3, '#77756f')
  rows(m, [[237.4, 132.9], [249.4, 138.05], [249.4, 140.04], ...o.slice(4, 9).reverse()], 157, 0.3, 0.3, '#77756f')
  m.wear = 1
}

/** Everything that lies in the street, for the near version. */
export function skin(m: Mesh) {
  asphalt(m)
  gutter(m, KERBS[0].slice(1, -1), 'south')
  gutter(m, KERBS[1], 'north')
  gutter(m, KERBS[2].slice(0, -2), 'west')
  for (const x of [111.6, 168.1]) drain(m, x)
  wounds(m)
  marks(m)
  pavements(m)
}
