import { holeOf, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import { cross, dot, normalOf, sub, unit, type Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { lining } from './bispinghof-9.ts'
import { shed } from './fassade.ts'

// Measured on three photos whose cameras were worked out from the survey (0.6 px of error for the two of the tower, 4 px for the long
// west side). u runs along a wall, v up from 55.05 m above sea level.
const WALL: Paint = { mat: 'plaster', tint: '#f3f6f7', uv: 0.6 },
  VAULT: Paint = { mat: 'plaster', tint: '#ece8dd' },
  JOINT: Paint = { mat: 'stone', tint: '#7d6a50' },
  BASALT: Paint = { mat: 'concrete', tint: '#4b4a48' },
  SLAB: Paint = { mat: 'paving', tint: '#8d8b86' },
  TILE: Paint = { mat: 'roof-tile', tint: '#b05a30' },
  CHEEK: Paint = { mat: 'roof-tile', tint: '#93452c', uv: 1.6 },
  RED: Paint = { mat: 'plaster', tint: '#8c4430' },
  GUTTER: Paint = { mat: 'paint', tint: '#454b4d' },
  LEAD: Paint = { mat: 'concrete', tint: '#7b8082' },
  IRON: Paint = { mat: 'paint', tint: '#1f2223' },
  WHITE: Paint = { mat: 'paint', tint: '#e9e8e2' },
  BOARD: Paint = { mat: 'paint', tint: '#cfc6b6' },
  OAK: Paint = { mat: 'wood', tint: '#4a382b' }
/** The sandstone of the house: ochre, grey, now and then a reddish block. */
const SAND = ['#b3986f', '#ad9169', '#b69c75', '#aa8e66', '#b1956c', '#b89d77', '#ab9070', '#ab8a66'],
  ROCK = ['#a88558', '#9c7b52', '#b39061', '#94765a', '#a37a55', '#8d7355', '#b08a66'],
  STONE: Paint = { mat: 'stone', tint: '#ab8f69' }

// The house is one long box. The survey draws a line where the east wing joins, but the tower stands 1.3 m further out above that roof.
const SW: V2 = [243.45, 81.17],
  SE: V2 = [254.54, 83.75],
  NE: V2 = [244.25, 128.23],
  NW: V2 = [233.16, 125.65],
  len = (a: V2, b: V2) => Math.hypot(b[0] - a[0], b[1] - a[1]),
  LS = len(SW, SE),
  LW = len(NW, SW),
  TOP = 15.42,
  FLOOR = 0.15
// The porch is a square groin vault on round arches: its middle, half its width, and the height where the arches spring.
const C = 3.02,
  R = 1.79,
  SPRING = 3.1,
  NEAR = C - R,
  BACK = C + R,
  /** Half the width of the passage to the stairs, and where it ends. */ PR = 1.2,
  PEND = 7.4
const faceOf = (a: V2, b: V2) => {
  const l = len(a, b)
  return new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0])
}
const S = faceOf(SW, SE),
  W = faceOf(NW, SW),
  E = faceOf(SE, NE),
  N = faceOf(NE, NW),
  /** u along the south front, w metres behind it. */ at = (u: number, w: number, z = 0): V3 => S.at(u, z, -w),
  plan = (u: number, w: number): V2 => [at(u, w)[0], at(u, w)[1]],
  turn = Math.atan2(S.t[1], S.t[0])
/** From a (left) round to b (right) at the height of its springing. */
const arc = (c: number, v: number, r: number, n: number): V2[] =>
  Array.from({ length: n + 1 }, (_, i) => [c - r * Math.cos((Math.PI * i) / n), v + r * Math.sin((Math.PI * i) / n)])
/** A face that looks towards `dir`, whichever way its corners were listed. */
const seen = (m: Mesh, ring: V3[], dir: V3, p?: Paint) => m.face(dot(normalOf(ring), dir) >= 0 ? ring : [...ring].reverse(), p)
/** A curved sheet from points and their normals, turned to the side the normals point to. */
function smooth(m: Mesh, rows: number, cols: number, p: Paint, f: (r: number, c: number) => { p: V3; n: V3; u: number; v: number }) {
  m.paint(p)
  const a = f(0, 0),
    b = f(0, 1).p,
    d = f(1, 0).p,
    e = f(1, 1).p,
    n = cross(sub(e, a.p), sub(d, b))
  m.sheet(rows, cols, f, dot(n, a.n) < 0)
}

/** Everything made of single stones, each with a shade of its own. */
function mason(seed: string) {
  const r = random(seed),
    paint = (list = SAND): Exclude<Paint, string> => ({ mat: 'stone', tint: r.pick(list), k: r.range(0.95, 1.05), uv: 0.8 })
  const block = (m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, d0: number, d1: number) =>
    f.block(m, u0, v0, u1, v1, d0, d1, paint())
  /** Where the stones of a course from a to b end. */
  const cuts = (a: number, b: number, lo: number, hi: number) => {
    const l = [a]
    while (b - l[l.length - 1] > hi) l.push(l[l.length - 1] + r.range(lo, hi))
    if (l.length > 1 && b - l[l.length - 1] < lo * 0.6) l.pop()
    return [...l, b]
  }
  /** A string course cut into stones. The profile lists [out of the wall, up]. Corners of the house are mitred. */
  const course = (m: Mesh, f: Face, a: number, b: number, L: number, profile: V2[], z: number, lo = 0.7, hi = 1.35) => {
    const c = cuts(a, b, lo, hi),
      x = (u: number, d: number) => (u < 0.001 ? u - d : u > L - 0.001 ? u + d : u)
    for (let i = 0; i + 1 < c.length; i++) {
      m.paint(paint())
      for (let k = 0; k + 1 < profile.length; k++) {
        const [d, h] = profile[k],
          [e, g] = profile[k + 1]
        m.face([f.at(x(c[i], d), z + h, d), f.at(x(c[i + 1], d), z + h, d), f.at(x(c[i + 1], e), z + g, e), f.at(x(c[i], e), z + g, e)])
      }
    }
  }
  /** Smooth squared stones with fine joints. */
  const ashlar = (m: Mesh, f: Face, u0: number, u1: number, v0: number, v1: number, d = 0) => {
    const rows = Math.max(1, Math.round((v1 - v0) / 0.34)),
      h = (v1 - v0) / rows
    f.panel(m, u0, v0, u1, v1, d, JOINT)
    for (let i = 0; i < rows; i++) {
      const c = cuts(u0, u1, 0.42, 0.95)
      for (let k = 0; k + 1 < c.length; k++)
        f.panel(m, c[k] + 0.004, v0 + i * h + 0.004, c[k + 1] - 0.004, v0 + (i + 1) * h - 0.004, d + 0.008, paint())
    }
  }
  /** Rock-faced stones in courses of uneven height: their front is broken, not cut. */
  const rock = (m: Mesh, f: Face, u0: number, u1: number, v0: number, v1: number, bulge = 0.06) => {
    f.panel(m, u0, v0, u1, v1, 0.004, JOINT)
    const rows = v1 - v0 < 0.5 ? [v0, v1] : cuts(v0, v1, 0.2, 0.36)
    for (let i = 0; i + 1 < rows.length; i++) {
      const c = cuts(u0, u1, 0.28, 0.82)
      for (let k = 0; k + 1 < c.length; k++) {
        const [a, b, p, q] = [c[k] + 0.007, c[k + 1] - 0.007, rows[i] + 0.007, rows[i + 1] - 0.007],
          e = () => r.range(0.01, 0.055),
          mid = r.range(0.35, 0.65),
          o = [f.at(a, p, 0.01), f.at(b, p, 0.01), f.at(b, q, 0.01), f.at(a, q, 0.01)],
          at3 = (u: number, v: number) => f.at(u, v, 0.012 + r.range(0.15, 1) * bulge),
          lo = [at3(a + e(), p + e()), at3(a + (b - a) * mid, p + e()), at3(b - e(), p + e())],
          hi = [at3(a + e(), q - e()), at3(a + (b - a) * r.range(0.35, 0.65), q - e()), at3(b - e(), q - e())]
        m.paint({ ...paint(ROCK), mat: 'roof-flat' }) // its coarse grain is the closest thing to a broken face
        for (const n of [0, 1]) {
          m.face([lo[n], lo[n + 1], hi[n + 1]])
          m.face([lo[n], hi[n + 1], hi[n]])
        }
        m.face([o[0], o[1], lo[1]])
        m.face([o[0], lo[1], lo[0]])
        m.face([o[1], lo[2], lo[1]])
        m.face([o[2], o[3], hi[1]])
        m.face([o[2], hi[1], hi[2]])
        m.face([o[3], hi[0], hi[1]])
        m.face([o[1], o[2], hi[2], lo[2]])
        m.face([o[3], o[0], lo[0], hi[0]])
      }
    }
  }
  /** Wedge stones round an arch: their front, and their inner side as deep as `deep`. */
  const wedges = (
    m: Mesh,
    f: Face,
    c: number,
    v: number,
    r0: number,
    r1: number,
    n: number,
    d: number,
    deep: number,
    slices = 3,
    steps = 2,
  ) => {
    const P = (a: number, q: number, e: number) => f.at(c - Math.cos(a) * q, v + Math.sin(a) * q, e),
      depth = Array.from({ length: slices + 1 }, (_, i) => d - ((d + deep) * i) / slices),
      down = (a: number): V3 => sub(P(a, 0, 0), P(a, 1, 0)),
      up = (a: number): V3 => sub(P(a, 1, 0), P(a, 0, 0))
    for (let i = 0; i < n; i++) {
      const [a, b] = [(Math.PI * i) / n, (Math.PI * (i + 1)) / n],
        stone = paint(),
        inner = depth.slice(1).map(() => paint())
      for (let s = 0; s < steps; s++) {
        const [p, q] = [a + ((b - a) * s) / steps, a + ((b - a) * (s + 1)) / steps],
          mid = (p + q) / 2
        seen(m, [P(p, r0, d), P(q, r0, d), P(q, r1, d), P(p, r1, d)], f.n, stone)
        if (deep) {
          seen(m, [P(p, r1, d), P(q, r1, d), P(q, r1, d - 0.03), P(p, r1, d - 0.03)], up(mid))
          for (let k = 0; k < slices; k++)
            seen(m, [P(p, r0, depth[k]), P(q, r0, depth[k]), P(q, r0, depth[k + 1]), P(p, r0, depth[k + 1])], down(mid), inner[k])
        }
      }
    }
  }
  return { r, paint, block, course, ashlar, rock, wedges, cuts }
}

const LOOK: WindowLook = {
  w: 1,
  h: 1,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [2, 2],
  frame: '#e9e7df',
  fw: 0.055,
  deep: 0.3,
  arch: 0,
  room: 'office',
}
const front = new Face([0, 0, 0], [0, -1, 0])
/** Sides, head and foot of an opening. */
function reveal(m: Mesh, x: number, h: number, d0: number, d1: number, p: Paint, foot = true) {
  const f = front
  m.paint(p)
  for (const g of [-1, 1]) seen(m, [f.at(g * x, 0, d0), f.at(g * x, 0, d1), f.at(g * x, h, d1), f.at(g * x, h, d0)], [-g, 0, 0])
  seen(m, [f.at(-x, h, d0), f.at(x, h, d0), f.at(x, h, d1), f.at(-x, h, d1)], [0, 0, -1])
  if (foot) seen(m, [f.at(-x, 0, d0), f.at(x, 0, d0), f.at(x, 0, d1), f.at(-x, 0, d1)], [0, 0, 1])
}
/** Window sill with a sloping top and a drip below it. */
function sill(m: Mesh, x: number, over: number, h: number, d1: number, deep: number, p: Paint) {
  m.paint(p)
  const X = x + over,
    q = (u: number, v: number, d: number) => front.at(u, v, d),
    side: V2[] = [
      [-h, 0.02],
      [-h * 0.7, 0.02],
      [-h * 0.55, d1],
      [-0.035, d1],
      [0, 0],
    ]
  m.face([q(-x, 0, 0), q(x, 0, 0), q(x, 0.03, -deep), q(-x, 0.03, -deep)])
  for (let i = 0; i + 1 < side.length; i++) {
    const [[v, d], [w, e]] = [side[i], side[i + 1]]
    m.face([q(-X, v, d), q(X, v, d), q(X, w, e), q(-X, w, e)])
  }
  for (const g of [-1, 1]) seen(m, [q(g * X, -h, 0), ...side.map(([v, d]) => q(g * X, v, d))], [g, 0, 0])
}

/** The windows of the reading rooms: a deep opening, a stone post in the middle, a cross bar if it is tall, and jambs toothed into the plaster. */
function crossWindow(h: number, bar: number, seed: string): Part {
  const p = new Part(),
    m = p.m,
    f = front,
    s = mason(seed),
    x = 0.785,
    deep = 0.28,
    narrow = 0.115,
    wide = 0.255,
    d = 0.022,
    c = 0.032
  m.wear = 1.1
  // Jambs: narrow stones, and a long one near either end that bites into the wall.
  const cut = h > 2 ? [-0.02, 0.09, 0.42, 1.06, 1.68, h - 0.33, h] : [-0.02, 0.09, 0.38, h - 0.3, h]
  for (const g of [-1, 1])
    for (let i = 0; i + 1 < cut.length; i++) {
      const [v0, v1] = [cut[i], cut[i + 1]],
        w = i === 1 || i === cut.length - 2 ? wide : narrow,
        q = (u: number, v: number, e: number) => f.at(g * u, v, e)
      m.paint(s.paint())
      seen(m, [q(x + c, v0, d), q(x + w, v0, d), q(x + w, v1, d), q(x + c, v1, d)], [0, -1, 0])
      seen(m, [q(x, v0, -c), q(x + c, v0, d), q(x + c, v1, d), q(x, v1, -c)], [-g, -1, 0])
      seen(m, [q(x, v0, -deep), q(x, v0, -c), q(x, v1, -c), q(x, v1, -deep)], [-g, 0, 0])
      seen(m, [q(x + w, v0, 0), q(x + w, v0, d), q(x + w, v1, d), q(x + w, v1, 0)], [g, 0, 0])
      if (w === wide)
        for (const [v, k] of [
          [v0, -1],
          [v1, 1],
        ])
          seen(m, [q(x + narrow, v, 0), q(x + w, v, 0), q(x + w, v, d), q(x + narrow, v, d)], [0, 0, k])
    }
  // Two stones for the head, jointed over the post.
  for (const [a, b] of [
    [-x - narrow, 0.02],
    [0.02, x + narrow],
  ]) {
    s.block(m, f, a, h, b, h + 0.29, 0, d)
    const [i, j] = [Math.max(a, -x), Math.min(b, x)]
    seen(m, [f.at(i, h, d), f.at(j, h, d), f.at(j, h, -deep), f.at(i, h, -deep)], [0, 0, -1])
  }
  sill(m, x, 0.05, 0.25, 0.1, deep, s.paint())
  // The post: narrow in front, chamfered, square again at its foot.
  const X = 0.068,
    post = s.paint()
  f.block(m, -X, 0, X, 0.27, -deep, -0.005, post)
  for (const g of [-1, 1]) {
    const q = (u: number, v: number, e: number) => f.at(g * u, v, e)
    seen(m, [q(0.03, 0.31, -0.005), q(X, 0.36, -0.045), q(X, h, -0.045), q(0.03, h, -0.005)], [g, -1, 0])
    seen(m, [q(X, 0.27, -deep), q(X, 0.27, -0.045), q(X, h, -0.045), q(X, h, -deep)], [g, 0, 0])
    seen(m, [q(0.03, 0.31, -0.005), q(X, 0.27, -0.005), q(X, 0.36, -0.045)], [g, -1, 0])
  }
  m.face([f.at(-X, 0.27, -0.005), f.at(X, 0.27, -0.005), f.at(0.03, 0.31, -0.005), f.at(-0.03, 0.31, -0.005)])
  m.face([f.at(-0.03, 0.31, -0.005), f.at(0.03, 0.31, -0.005), f.at(0.03, h, -0.005), f.at(-0.03, h, -0.005)])
  const halves: V2[] = [
    [-x, -X],
    [X, x],
  ]
  if (bar)
    for (const [a, b] of halves) {
      m.paint(s.paint())
      m.face([f.at(a, bar, -0.05), f.at(b, bar, -0.05), f.at(b, bar + 0.05, -0.05), f.at(a, bar + 0.05, -0.05)])
      m.face([f.at(a, bar + 0.05, -0.05), f.at(b, bar + 0.05, -0.05), f.at(b, bar + 0.1, -deep), f.at(a, bar + 0.1, -deep)])
      m.face([f.at(a, bar, -deep), f.at(b, bar, -deep), f.at(b, bar, -0.05), f.at(a, bar, -0.05)])
    }
  const rnd = random(seed + 'glass'),
    lights: V2[] = bar
      ? [
          [0.03, bar],
          [bar + 0.1, h],
        ]
      : [[0.03, h]]
  for (const [v0, v1] of lights) for (const [a, b] of halves) p.panes.add(f, a, v0, b, v1, -deep + 0.004, { ...LOOK, fw: 0.062 }, rnd())
  p.stain('sill', f, -x - 0.1, -1.05, x + 0.1, -0.25, 0.35, 0.006)
  return p
}

type Strip = { /** Lower and upper edge of each light. */ lights: V2[]; w?: number; sill?: boolean; lintel?: boolean; dark?: boolean }
/** A slot that runs up through the floors of the book stacks: plaster on its sides, stone bars across it. */
function strip(o: Strip, seed: string): Part {
  const p = new Part(),
    m = p.m,
    f = front,
    s = mason(seed),
    x = (o.w ?? 0.8) / 2,
    deep = 0.31,
    v0 = o.lights[0][0],
    h = o.lights[o.lights.length - 1][1] - v0,
    rnd = random(seed + 'glass')
  m.wear = 0.3
  reveal(m, x, h, 0, -deep, WALL, !o.sill)
  m.wear = 1.2
  if (o.sill) sill(m, x, 0.1, 0.25, 0.09, deep, s.paint())
  if (o.lintel) s.block(m, f, -x - 0.12, h, x + 0.12, h + 0.24, 0, 0.018)
  o.lights.forEach(([a, b], i) => {
    const [y0, y1] = [a - v0, b - v0],
      low = a < 2.5 && b - a > 1.4
    if (i) {
      // the bar between two lights slopes on top so that rain runs off
      const z = o.lights[i - 1][1] - v0
      m.paint(s.paint())
      m.face([f.at(-x, z, -deep), f.at(x, z, -deep), f.at(x, z + 0.02, -0.06), f.at(-x, z + 0.02, -0.06)])
      m.face([f.at(-x, z + 0.02, -0.06), f.at(x, z + 0.02, -0.06), f.at(x, y0 - 0.05, -0.06), f.at(-x, y0 - 0.05, -0.06)])
      m.face([f.at(-x, y0 - 0.05, -0.06), f.at(x, y0 - 0.05, -0.06), f.at(x, y0, -deep), f.at(-x, y0, -deep)])
    }
    const look: Partial<WindowLook> = low
      ? { sashes: 2, bars: [1, 2], transom: 0.63, fw: 0.06 }
      : { bars: [2, b - a > 1.2 ? 3 : 2], fw: 0.04 }
    p.panes.add(
      f,
      -x,
      y0 + (i ? 0 : 0.025),
      x,
      y1,
      -deep + 0.004,
      { ...LOOK, frame: '#dedcd3', room: o.dark ? 'dark' : 'office', ...look },
      rnd(),
    )
  })
  if (o.sill) p.stain('sill', f, -x - 0.15, -1.1, x + 0.15, -0.25, 0.4, 0.006)
  return p
}
/** Two lights under the eaves with a long stone over them. The cornice below is their sill. */
function attic(seed: string): Part {
  const p = new Part(),
    m = p.m,
    s = mason(seed),
    x = 0.77,
    h = 1.08
  m.wear = 0.3
  reveal(m, x, h, 0, -0.31, WALL)
  m.wear = 1.2
  s.block(m, front, -x - 0.27, h, x + 0.27, h + 0.2, 0, 0.018)
  s.block(m, front, -0.045, 0, 0.045, h, -0.31, -0.02)
  s.block(m, front, -0.075, 0, 0.075, 0.26, -0.31, -0.005)
  for (const [a, b] of [
    [-x, -0.045],
    [0.045, x],
  ])
    p.panes.add(front, a, 0, b, h, -0.306, { ...LOOK, fw: 0.062 }, s.r())
  return p
}

/** Axes of the narrow windows on the long west side: five, eleven, and three close together in the tower. */
const NORTH = [2.28, 4.09, 5.9, 7.71, 9.52],
  MIDDLE = Array.from({ length: 11 }, (_, i) => 13.08 + i * 1.888),
  THREE = [35.62, 36.83, 38.06],
  /** Two shallow bays stand before the lower floors, centred on the third and the ninth of the eleven. */ BAYS = [MIDDLE[2], MIDDLE[8]],
  BAY: V2[] = [
    [-3.2, 0],
    [-3.2, 0.37],
    [-2.45, 0.37],
    [-1.4, 1.28],
    [1.4, 1.28],
    [2.45, 0.37],
    [3.2, 0.37],
    [3.2, 0],
  ]
const LOW: V2[] = [
    [1.8, 3.55],
    [3.71, 5.72],
    [5.88, 7.95],
  ],
  HIGH: V2[] = [
    [9, 10.72],
    [10.88, 12.64],
  ],
  LOW_THREE: V2[] = [
    [3.98, 5.72],
    [5.88, 7.95],
  ],
  LOFT: V2[] = [[13.93, 15.01]]
/** The roof leaves the gutter flat and then stands up steeply: metres behind the wall, height. */
const KICK = 16.5,
  RIDGE = 21.9,
  LONG = [1.35, 5.695],
  HIP = [1.1, 4.5],
  slope = (d: number, [kick, top]: number[]) =>
    d < kick ? 15.58 + ((d + 0.3) / (kick + 0.3)) * (KICK - 15.58) : KICK + ((d - kick) / (top - kick)) * (RIDGE - KICK)
const PIPE: Paint = { mat: 'paint', tint: '#e6e5df' }

const BAND: V2[] = [
    [0, 0],
    [0.045, 0],
    [0.045, 0.27],
    [0, 0.31],
  ],
  CORNICE: V2[] = [
    [0, 0],
    [0.05, 0],
    [0.07, 0.05],
    [0.13, 0.1],
    [0.15, 0.17],
    [0.2, 0.18],
    [0.25, 0.26],
    [0.25, 0.36],
    [0.1, 0.44],
    [0.03, 0.46],
    [0.03, 0.52],
    [0, 0.54],
  ],
  EAVE: V2[] = [
    [0, 0],
    [0.05, 0],
    [0.07, 0.06],
    [0.16, 0.12],
    [0.18, 0.17],
    [0.24, 0.19],
    [0.24, 0.3],
    [0, 0.34],
  ]

export default landmark({
  title: 'Old university library, arcade tower and stack wing',
  sources: [
    'Geobasis NRW LoD2, DENW49AL00009OKb, and aerial picture',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Alte_Universit%C3%A4tsbibliothek_--_2020_--_8347.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Alte_Universit%C3%A4tsbibliothek_--_2020_--_7939.jpg',
    'https://commons.wikimedia.org/wiki/File:Bispinghof24-25_AlteUnibibliothek_D_IMG_9749a.jpg',
    'https://commons.wikimedia.org/wiki/File:Bispinghof24-25_AlteUnibibliothek_C_IMG_9746a.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Alte_Universit%C3%A4tsbibliothek_--_2025_--_9960.jpg',
  ],
  at: [0, 0],
  bearing: 180,
  z: 55.05,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      s = mason('bibliothek')
    // ---- the four walls, with everything set into them
    type Set = { f: Face; list: Opening[] }
    const south: Set = { f: S, list: [] },
      west: Set = { f: W, list: [] },
      east: Set = { f: E, list: [] },
      north: Set = { f: N, list: [] },
      made = new Map<string, Part>()
    const once = (key: string, make: (seed: string) => Part) => {
      let p = made.get(key)
      if (!p) made.set(key, (p = make(key)))
      return p
    }
    const far = (w: number, h: number, look: Partial<WindowLook> = {}, rim = 0) => {
      const p = new Part()
      if (rim) front.panel(p.m, -w / 2 - rim, -rim, w / 2 + rim, h + rim, 0.03, STONE)
      p.panes.add(front, -w / 2, 0, w / 2, h, 0.06, { ...LOOK, fw: 0.08, ...look }, 0.4)
      return p
    }
    /** `i` picks one of three pieces cut from different stones. */
    const slot = (to: Set, u: number, lights: V2[], o: Omit<Strip, 'lights'> = {}, i = 0) => {
      const w = o.w ?? 0.8,
        v = lights[0][0],
        h = lights[lights.length - 1][1] - v,
        part = once(JSON.stringify([lights, o, fine ? i % 3 : 0]), seed =>
          fine ? strip({ lights, ...o }, seed) : far(w, h, { bars: [2, lights.length * 2] }),
        )
      to.list.push({ u, v, part, ring: holeOf(w, h) })
    }
    const cross2 = (u: number, v: number, h: number, bar: number, i: number) =>
      south.list.push({
        u,
        v,
        part: once(`cross${v}${fine ? i : ''}`, seed =>
          fine ? crossWindow(h, bar, seed) : far(1.57, h, { sashes: 2, transom: bar ? 0.5 : 0, bars: [1, 2] }, 0.2),
        ),
        ring: holeOf(1.57, h),
      })
    ;[3.11, 5.63, 8.15].forEach((u, i) => {
      cross2(u, 6.73, 2.34, 1.13, i)
      cross2(u, 10.84, 1.14, 0, i)
      south.list.push({
        u: u + 0.03,
        v: LOFT[0][0],
        part: once(`attic${fine ? i : ''}`, seed => (fine ? attic(seed) : far(1.54, 1.08, { sashes: 2 }))),
        ring: holeOf(1.54, 1.08),
      })
    })
    for (const u of [8.13, 9.4]) {
      const part = once('small', () => {
        if (!fine) return far(0.56, 0.72)
        const q = new Part()
        reveal(q.m, 0.28, 0.72, 0.03, -0.12, WHITE)
        for (const [a, b, c, d] of [
          [-0.38, -0.1, 0.38, 0],
          [-0.38, 0.72, 0.38, 0.82],
          [-0.38, 0, -0.28, 0.72],
          [0.28, 0, 0.38, 0.72],
        ])
          front.block(q.m, a, b, c, d, 0, 0.03, WHITE)
        q.panes.add(front, -0.28, 0, 0.28, 0.72, -0.116, { ...LOOK, bars: [2, 3], room: 'dark' }, 0.3)
        return q
      })
      south.list.push({ u, v: 3.09, part, ring: holeOf(0.56, 0.72) })
    }
    ;[...NORTH, ...MIDDLE, ...THREE].forEach((u, i) => {
      const three = i > 15,
        inBay = BAYS.some(c => Math.abs(u - c) < 3)
      slot(west, u, HIGH, { sill: !three, dark: three }, i)
      slot(west, u, LOFT, { w: three ? 0.82 : 0.78, lintel: !three }, i)
      if (!inBay) slot(west, u, three ? LOW_THREE : LOW, { sill: !three, lintel: !three, dark: three }, i)
    })
    west.list.push({
      u: 36.88,
      v: 1.9,
      part: once('cellar', () => {
        if (!fine) return far(0.55, 0.72)
        const p = new Part()
        reveal(p.m, 0.275, 0.72, 0, -0.3, WALL, false)
        front.block(p.m, -0.31, -0.04, 0.31, 0, -0.3, 0.03, LEAD)
        p.panes.add(front, -0.275, 0, 0.275, 0.72, -0.296, { ...LOOK, room: 'dark', frame: '#6d6257' }, 0.6)
        return p
      }),
      ring: holeOf(0.55, 0.72),
    })
    // No photo shows the court and the north end. The stacks need light there too, so the same slots go on.
    for (const [to, n, u0] of [
      [east, 14, 18.7],
      [north, 4, 2.85],
    ] as const)
      for (let i = 0; i < n; i++)
        for (const l of [LOW, HIGH, LOFT])
          slot(to, u0 + i * 1.888, l, { sill: l !== LOFT, lintel: l !== HIGH, w: l === LOFT ? 0.78 : 0.8 }, i)

    // The two street fronts of the tower stand on a pillar at the corner; an arch opens on either side of it.
    const n = fine ? 22 : 8,
      cw = LW - C,
      ringS: V2[] = [[0, SPRING], ...arc(C, SPRING, R, n), [BACK, -1], [LS, -1], [LS, TOP], [0, TOP]],
      ringW: V2[] = [[0, -1], [cw - R, -1], ...arc(cw, SPRING, R, n), [LW, SPRING], [LW, TOP], [0, TOP]]
    const plain = (L: number): V2[] => [
      [0, -1],
      [L, -1],
      [L, TOP],
      [0, TOP],
    ]
    const hang = (q: Set, ring: V2[]) => {
      m.wear = 0.3
      m.face(
        ring.map(p => q.f.at(p[0], p[1])),
        WALL,
        fine ? q.list.map(h => h.ring(q.f, h.u, h.v)) : [],
      )
      for (const h of q.list) out.on(q.f, h.part, h.u, h.v)
      m.wear = 1.2
    }
    hang(south, ringS)
    hang(west, ringW)
    hang(east, plain(LW))
    hang(north, plain(LS))

    if (fine) {
      // A second skin inside keeps the sun out of the fronts in the shade: below, it goes round the porch with its passage, and into the two bays.
      const top = SPRING + R + 0.08,
        long = [NW, ...BAYS.flatMap(c => BAY.map(([u, d]): V2 => [W.at(c + u, 0, d)[0], W.at(c + u, 0, d)[1]]))]
      lining(m, [plan(PEND, 0), SE, NE, ...long, plan(0, BACK), plan(PEND, BACK)], -1, top, 0.6, false)
      lining(m, [SW, SE, NE, ...long], top, 8.6, 0.6, false)
      lining(m, [SW, SE, NE, NW], 8.6, TOP + 0.3)
      // and a floor over the vault, with a top side so that kit/columns.ts does not take it for the bottom of the house
      const floor = (z: number) => [at(0.4, 0.4, z), at(LS - 0.4, 0.4, z), at(LS - 0.4, LW - 0.4, z), at(0.4, LW - 0.4, z)]
      seen(m, floor(top), [0, 0, -1], VAULT)
      seen(m, floor(top + 0.02), [0, 0, 1], VAULT)
    }

    // ---- stone courses round the whole house
    const house: V2[] = [SW, SE, NE, NW]
    if (fine)
      for (const [f, L] of [
        [S, LS],
        [W, LW],
        [E, LW],
        [N, LS],
      ] as const) {
        s.course(m, f, 0, L, L, BAND, 12.64)
        s.course(m, f, 0, L, L, CORNICE, 13.39)
        s.course(m, f, 0, L, L, EAVE, 15.17, 0.9, 1.6)
        // rain drips from the cornices, here more, there less
        for (let u = 0.3; u < L - 1.6; u += s.r.range(1.2, 4)) {
          const w = s.r.range(0.8, 2.2)
          out.stain('ledge', f, u, 13.0, Math.min(L - 0.1, u + w), 13.39, s.r.range(0.2, 0.55), 0.006)
        }
      }
    else {
      sweep(m, house, [BAND[1], BAND[2], [0, 0.31]], 12.64, STONE, true)
      sweep(m, house, [CORNICE[0], [0.25, 0.26], [0.25, 0.36], [0, 0.54]], 13.39, STONE, true)
      sweep(m, house, [EAVE[0], [0.24, 0.19], [0.24, 0.34]], 15.17, STONE, true)
    }
    if (fine) {
      // At the three tall windows of the tower the stones run through.
      const [a, b] = [THREE[0] - 0.53, THREE[2] + 0.53],
        ledge: V2[] = [
          [0, -0.26],
          [0.03, -0.26],
          [0.03, -0.14],
          [0.11, -0.11],
          [0.11, -0.03],
          [0, 0],
        ]
      for (const v of [3.98, 9]) {
        s.course(m, W, a, b, LW, ledge, v, 1, 1.6)
        for (const [g, u] of [
          [-1, a],
          [1, b],
        ])
          seen(
            m,
            ledge.map(([d, h]) => W.at(u, v + h, d)),
            [W.t[0] * g, W.t[1] * g, 0],
          )
        for (const u of THREE) W.panel(m, u - 0.4, v - 0.004, u + 0.4, v, -0.3) // closes the foot of the slots
      }
      for (const [u0, u1] of [
        [a, 36.85],
        [36.85, b],
      ]) {
        s.block(m, W, u0, 7.95, u1, 8.22, 0, 0.018)
        s.block(m, W, u0, 15.01, u1, 15.2, 0, 0.018)
      }
    }

    // ---- the two bays of the stacks
    for (const c of BAYS) {
      const ring = BAY.map(([u, d]): V2 => {
        const q = W.at(c + u, 0, d)
        return [q[0], q[1]]
      })
      for (let i = 0; i + 1 < ring.length; i++) {
        const f = faceOf(ring[i], ring[i + 1]),
          L = len(ring[i], ring[i + 1]),
          set: Set = { f, list: [] }
        if (i > 1 && i < 5) slot(set, L / 2, LOW, { sill: true, lintel: true, w: i === 3 ? 0.8 : 0.74 }, i)
        hang(set, [
          [0, -1],
          [L, -1],
          [L, 8.74],
          [0, 8.74],
        ])
        if (fine && L > 0.5) s.rock(m, f, 0, L, -0.6, 0.42, 0.03)
      }
      sweep(
        m,
        ring,
        fine
          ? [
              [0, 0],
              [0.05, 0.01],
              [0.08, 0.07],
              [0.13, 0.11],
              [0.13, 0.2],
              [0.05, 0.23],
            ]
          : [
              [0, 0],
              [0.13, 0.11],
              [0.13, 0.22],
            ],
        8.72,
        STONE,
        false,
        false,
      )
      m.face(
        BAY.map(([u, d]) => W.at(c + u * 1.02, d ? 8.94 : 9.02, d ? d + 0.07 : 0)),
        LEAD,
      )
      prism(out.hit, ring, -1, 8.9)
    }

    // ---- the porch
    const wallN = new Face(at(0, BACK), S.n), // its north side as one sees it from the street, u as on the south front
      wallE = new Face(at(BACK, BACK), W.n), // its east side, u runs from the back wall to the street
      door = BACK - C
    if (fine) {
      m.wear = 1
      s.wedges(m, S, C, SPRING, R, R + 0.3, 11, 0.02, NEAR)
      s.wedges(m, W, cw, SPRING, R, R + 0.3, 11, 0.02, NEAR)
      // jambs: smooth stones above, broken ones below 0.9 m
      for (const [f, a] of [
        [S, BACK],
        [W, cw - R - 0.3],
      ] as const) {
        let v = 0.9
        for (const h of [0.52, 0.36, 0.44, 0.4, 0.48]) {
          s.block(m, f, a, v, a + 0.3, v + h, 0, 0.02)
          v += h
        }
      }
      // a stone edge, so that the white wall does not show between the courses that meet at the corner
      S.block(m, BACK - 0.014, -0.6, BACK + 0.012, SPRING, -0.05, 0.014, STONE)
      W.block(m, cw - R - 0.012, -0.6, cw - R + 0.014, SPRING, -0.05, 0.014, STONE)
      s.rock(m, S, BACK, BACK + 0.3, -0.6, 0.9, 0.05)
      // round a cellar window that sits low in the broken stones
      const [c0, c1, c2] = [7.72, 8.72, LS - 1.25]
      s.rock(m, S, BACK + 0.3, c2, 0.96, 2.73, 0.065)
      s.rock(m, S, BACK + 0.3, c0, -0.6, 0.96, 0.065)
      s.rock(m, S, c1, c2, -0.6, 0.96, 0.065)
      s.rock(m, S, c0, c1, -0.6, 0.45, 0.065)
      S.block(m, c0, 0.45, c1, 0.47, 0, 0.07, LEAD)
      out.panes.add(S, c0, 0.47, c1, 0.96, 0.008, { ...LOOK, sashes: 2, bars: [1, 1], frame: '#6b6963', room: 'dark' }, 0.2)
      s.rock(m, W, cw - R - 0.8, cw - R, -0.6, 0.9, 0.05)
      // north: a blind arch over a stone shelf
      s.rock(m, wallN, 0, BACK, 0, 0.9, 0.03)
      s.ashlar(m, wallN, 0, BACK, 0.9, SPRING)
      s.wedges(m, wallN, C, SPRING, 1.28, 1.56, 9, 0.012, 0.26, 1)
      s.wedges(m, wallN, C, SPRING, 1.56, R + 0.04, 6, 0.012, 0, 1, 3)
      s.ashlar(m, new Face(at(0, BACK + 0.26), S.n), C - 1.28, C + 1.28, SPRING, SPRING + 1.3)
      s.block(m, wallN, C - 1.34, SPRING - 0.12, C + 0.1, SPRING, -0.26, 0.05)
      s.block(m, wallN, C + 0.1, SPRING - 0.12, C + 1.34, SPRING, -0.26, 0.05)
      // east: the passage to the stairs
      for (const [a, b] of [
        [0, door - PR],
        [door + PR, BACK],
      ]) {
        s.rock(m, wallE, a, b, 0, 0.9, 0.03)
        s.ashlar(m, wallE, a, b, 0.9, SPRING)
      }
      s.wedges(m, wallE, door, SPRING, PR, PR + 0.3, 9, 0.012, 0.3, 1)
      s.wedges(m, wallE, door, SPRING, PR + 0.3, R + 0.04, 6, 0.012, 0, 1, 3)
      s.ashlar(m, new Face(at(BACK, C + PR), S.n), 0, PEND - BACK, 0, SPRING)
      s.ashlar(m, new Face(at(PEND, C - PR), N.n), 0, PEND - BACK, 0, SPRING)
      const up = (u: number, w: number, z: number): V3 => {
        const [p, q] = [at(u, w), at(0, 0)]
        return [p[0] - q[0], p[1] - q[1], z]
      }
      smooth(m, 2, 19, VAULT, (r, c) => {
        const a = (Math.PI * c) / 18,
          [y, z] = [Math.cos(a) * (PR + 0.012), Math.sin(a) * (PR + 0.012)]
        return { p: at(r ? PEND : BACK + 0.24, C + y, SPRING + z), n: unit(up(0, -y, -z)), u: (r * (PEND - BACK)) as number, v: a * PR }
      })
      // The groin vault: four pieces of two barrels that cross, white between the stone arches.
      const side = 23
      for (const [i, put] of (
        [(a, b) => [C + a, C - b], (a, b) => [C + a, C + b], (a, b) => [C - b, C + a], (a, b) => [C + b, C + a]] as ((
          a: number,
          b: number,
        ) => [number, number])[]
      ).entries())
        smooth(m, 5, side, VAULT, (r, c) => {
          const g = Math.PI * (1 - c / (side - 1)),
            a = Math.cos(g) * R,
            z = Math.sin(g) * R,
            b = Math.abs(a) + ((R + 0.012 - Math.abs(a)) * r) / 4,
            [u, w] = put(a, b)
          return { p: at(u, w, SPRING + z), n: unit(i < 2 ? up(-a, 0, -z) : up(0, -a, -z)), u: g * R, v: b }
        })
      // the door at the head of the steps
      const end = new Face(at(PEND, C + PR), W.n)
      s.ashlar(m, end, 0, 2 * PR, 0, SPRING + PR)
      end.block(m, 0.36, 1.13, 2.04, 3.5, 0, 0.1, OAK)
      for (const a of [0.46, 1.23]) {
        end.panel(m, a, 1.23, a + 0.71, 1.85, 0.11, { mat: 'wood', tint: '#5b4635' })
        out.panes.add(end, a, 1.95, a + 0.71, 3.4, 0.105, { ...LOOK, bars: [2, 3], frame: '#54402f', room: 'hall' }, 0.5)
      }
      end.block(m, 1.16, 2.05, 1.18, 2.35, 0.1, 0.15, LEAD)
    } else {
      const inside: Paint = { mat: 'stone', tint: '#8d7655' }
      wallN.panel(m, 0, -0.2, BACK, SPRING + R, 0, inside)
      wallE.panel(m, 0, -0.2, BACK, SPRING + R, 0, inside)
      wallE.panel(m, door - PR, 0.3, door + PR, SPRING + 0.8, 0.05, { mat: 'stone', tint: '#3b3329' })
      S.panel(m, BACK, -0.6, LS, 2.73, 0.06, { mat: 'stone', tint: '#9f7f56' })
      m.face([at(0, 0, SPRING + R), at(0, BACK, SPRING + R), at(BACK, BACK, SPRING + R), at(BACK, 0, SPRING + R)], VAULT)
    }
    // Floor with a kerb of dark basalt.
    const slab: V2[] = [
      plan(-0.38, -0.38),
      plan(BACK + 0.5, -0.38),
      plan(BACK + 0.5, 0),
      plan(BACK, 0),
      plan(BACK, BACK),
      plan(-0.38, BACK),
    ]
    prism(m, slab, -0.5, FLOOR, BASALT, SLAB)
    if (fine) {
      m.paint(BASALT)
      for (const [f, a, b] of [
        [new Face(at(-0.38, -0.38), S.n), 0, BACK + 0.88],
        [new Face(at(-0.38, BACK), W.n), 0, BACK + 0.38],
      ] as const) {
        const c = s.cuts(a, b, 0.7, 1.2)
        // The stones touch: through an open joint the pale floor below would shine as a white line.
        for (let i = 0; i + 1 < c.length; i++)
          f.block(m, c[i], -0.4, c[i + 1], FLOOR + 0.006, -0.3, 0.004, {
            mat: 'concrete',
            tint: '#474644',
            k: s.r.range(0.85, 1.1),
          })
      }
    }
    // Six steps: three stand out into the porch with a round corner, the others lie in the passage.
    const RISE = (1.13 - FLOOR) / 6,
      steps: { ring: V2[]; z: number }[] = []
    for (let i = 0; i < 6; i++) {
      const u = 3.95 + i * 0.34,
        z = FLOOR + RISE * (i + 1),
        q = NEAR + 0.08 + i * 0.16
      if (i < 3) {
        const c = 0.42,
          round = Array.from({ length: fine ? 6 : 2 }, (_, k, l = fine ? 5 : 1): V2 => {
            const a = (Math.PI / 2) * (k / l)
            return plan(u + c - Math.sin(a) * c, q + c - Math.cos(a) * c)
          })
        steps.push({ ring: [plan(BACK, q), plan(BACK, BACK), plan(u, BACK), ...round.reverse()], z })
      }
      const a = Math.max(u, BACK - 0.02)
      steps.push({ ring: [plan(a, C - PR), plan(PEND, C - PR), plan(PEND, C + PR), plan(a, C + PR)], z: z - (i < 3 ? 0.002 : 0) })
    }
    for (const t of steps) {
      prism(m, t.ring, FLOOR - 0.1, t.z, { mat: 'concrete', tint: '#4d4b48' })
      prism(out.hit, t.ring, FLOOR - 0.1, t.z)
    }
    out.hit.face(slab.map((p): V3 => [p[0], p[1], FLOOR]))
    if (fine) {
      // hand rail, notice board, bell, and the amber lamp of the alarm
      const top = (u: number) => Math.min(2.14, 1.33 + (u - 3.93) * 0.431)
      tube(m, [at(3.97, 4, top(3.97)), at(5.81, 4, 2.14), at(7.2, 4, 2.14)], 0.022, 7, IRON, true)
      for (const [u, z] of [
        [3.99, 0.3],
        [4.9, 0.6],
        [5.81, 1.1],
        [7.15, 1.1],
      ])
        tube(m, [at(u, 4, z), at(u, 4, top(u))], 0.018, 6, IRON)
      wallN.block(m, 2.9, 1.24, 3.78, 2.56, 0, 0.07, IRON)
      wallN.panel(m, 2.95, 1.29, 3.73, 2.51, 0.074, { mat: 'paint', tint: '#d9d8d1' })
      wallN.panel(m, 2.95, 2.3, 3.73, 2.51, 0.078, { mat: 'paint', tint: '#c3a43a' })
      for (let i = 0; i < 5; i++)
        wallN.panel(m, 3.02, 1.5 + i * 0.15, 3.5 - (i % 2) * 0.12, 1.515 + i * 0.15, 0.078, { mat: 'paint', tint: '#7d7f80' })
      wallE.block(m, BACK - 0.62, 1.34, BACK - 0.48, 1.62, 0, 0.03, { mat: 'metal', tint: '#8d9092' })
      S.block(m, 5.76, 3.12, 5.86, 3.16, 0, 0.1, LEAD)
      lathe(
        m,
        S.at(5.81, 3.16, 0.055),
        [
          [0.04, 0],
          [0.04, 0.07],
          [0.02, 0.1],
          [0, 0.105],
        ],
        8,
        { mat: 'lacquer', tint: '#d8a81e' },
      )
    }

    // ---- the pillar at the corner
    const px = 0.605,
      pillar = (z: number) => at(px, px, z)
    if (fine) {
      m.wear = 1
      const a = 0.71,
        b = 0.43
      prism(
        m,
        (
          [
            [-b, -a],
            [b, -a],
            [a, -b],
            [a, b],
            [b, a],
            [-b, a],
            [-a, b],
            [-a, -b],
          ] as V2[]
        ).map(q => plan(px + q[0], px + q[1])),
        -0.5,
        0.32,
        s.paint(),
      )
      lathe(
        m,
        pillar(0),
        [
          [0.65, 0.32],
          [0.68, 0.345],
          [0.685, 0.385],
          [0.665, 0.42],
          [0.63, 0.435],
          [0.625, 0.46],
          [0.6, 0.49],
        ],
        32,
        s.paint(),
      )
      // Three drums, each of two stones.
      for (const [z0, z1, off] of [
        [0.49, 1.17, 0.4],
        [1.17, 1.77, 2.1],
        [1.77, 2.4, 1.2],
      ])
        for (const k of [0, 1])
          lathe(
            m,
            pillar(0),
            [
              [0.594, z0],
              [0.6, z0 + 0.008],
              [0.6, z1 - 0.008],
              [0.594, z1],
            ],
            18,
            s.paint(),
            off + k * Math.PI,
            off + (k + 1) * Math.PI,
          )
      lathe(
        m,
        pillar(0),
        [
          [0.6, 2.4],
          [0.65, 2.41],
          [0.665, 2.44],
          [0.65, 2.475],
          [0.61, 2.485],
          [0.615, 2.53],
          [0.65, 2.6],
          [0.69, 2.67],
          [0.7, 2.72],
        ],
        32,
        s.paint(),
      )
      // The curls at its corners. The three owls between them are carved by hand in the original and stay blank stones here.
      m.paint(s.paint())
      for (let k = 0; k < 4; k++) {
        const w = turn + Math.PI / 4 + (k * Math.PI) / 2,
          c = pillar(0),
          // out along the diagonal, sideways, up
          P = (d: number, y: number, z: number): V3 => [
            c[0] + Math.cos(w) * d - Math.sin(w) * y,
            c[1] + Math.sin(w) * d + Math.cos(w) * y,
            z + c[2],
          ]
        tube(m, [P(0.865, -0.095, 2.6), P(0.865, 0.095, 2.6)], 0.12, 20, s.paint(), true)
        // the arm that carries it grows out of the bell: way out, half its width, underside
        const arm = [
          [0.5, 0.42, 2.485],
          [0.62, 0.29, 2.485],
          [0.7, 0.185, 2.49],
          [0.78, 0.115, 2.5],
          [0.87, 0.085, 2.515],
        ]
        for (let i = 0; i < arm.length - 1; i++) {
          const [[d, y, z], [e, v, u]] = [arm[i], arm[i + 1]],
            out = (side: number): V3 => sub(P(y - v, side * (e - d), 0), P(0, 0, 0))
          for (const side of [1, -1]) seen(m, [P(d, side * y, z), P(e, side * v, u), P(e, side * v, 2.72), P(d, side * y, 2.72)], out(side))
          seen(m, [P(d, y, z), P(d, -y, z), P(e, -v, u), P(e, v, u)], [0, 0, -1])
        }
      }
      box(m, pillar(2.72), 1.5, 1.5, 0.11, turn, s.paint(), true)
      box(m, pillar(2.83), 1.34, 1.34, 0.04, turn, s.paint())
      const q = at(NEAR / 2, NEAR / 2, 2.87)
      box(m, q, NEAR + 0.04, NEAR + 0.04, SPRING - 2.87, turn, s.paint(), true)
      S.panel(m, 0.56, 2.875, NEAR + 0.02, SPRING - 0.005, 0.024, s.paint())
      W.panel(m, LW - 0.7, 2.875, LW + 0.02, SPRING - 0.005, 0.024, s.paint())
    } else {
      lathe(
        m,
        pillar(-0.5),
        [
          [0.72, 0],
          [0.72, 0.9],
          [0.6, 1],
          [0.6, 2.9],
          [0.8, 3.2],
        ],
        8,
        STONE,
      )
      box(m, at(NEAR / 2, NEAR / 2, 2.72), NEAR + 0.12, NEAR + 0.12, SPRING - 2.72, turn, STONE, true)
    }

    // ---- the roof
    // Corners of the house, moved in by d on the long sides and e at the ends.
    const lift = (d: number, e: number, z: number): V3[] => [at(d, e, z), at(LS - d, e, z), at(LS - d, LW - e, z), at(d, LW - e, z)],
      eave = lift(-0.3, -0.3, 15.58),
      kick = lift(LONG[0], HIP[0], KICK),
      r1 = at(LS / 2, HIP[1], RIDGE),
      r2 = at(LS / 2, LW - HIP[1], RIDGE)
    m.wear = 0.45
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      m.face([eave[i], eave[j], kick[j], kick[i]], TILE)
      m.face(i % 2 ? [kick[i], kick[j], i === 1 ? r2 : r1, i === 1 ? r1 : r2] : [kick[i], kick[j], i ? r2 : r1], TILE)
    }
    sweep(
      m,
      house,
      fine
        ? [
            [0.24, -0.05],
            [0.255, 0],
            ...Array.from({ length: 7 }, (_, i): V2 => [0.34 - 0.085 * Math.cos((Math.PI * i) / 6), -0.085 * Math.sin((Math.PI * i) / 6)]),
            [0.415, 0.012],
            [0.3, 0.012],
            [0.3, 0.07],
          ].map((q): V2 => [q[0], q[1]])
        : [
            [0.24, -0.08],
            [0.42, -0.08],
            [0.42, 0],
            [0.3, 0.07],
          ],
      15.51,
      GUTTER,
      true,
    )
    if (fine) {
      // Ridge and hips: single tiles, each a little wider at its lower end.
      const tiles = (a: V3, b: V3) => {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
          k = Math.max(1, Math.round(l / 0.4)),
          path = Array.from({ length: k * 2 }, (_, i): V3 => {
            const t = Math.min(1, (Math.floor(i / 2) + (i % 2 ? 0.97 : 0)) / k)
            return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
          })
        tube(m, path, i => (i % 2 ? 0.095 : 0.125), 6, { mat: 'plaster', tint: '#a65634' })
      }
      tiles(r1, r2)
      for (let i = 0; i < 4; i++) {
        tiles(eave[i], kick[i])
        tiles(kick[i], i === 0 || i === 1 ? r1 : r2)
      }
      // Brackets of the gutter, and the guard that keeps snow on the roof.
      const strap = new Part(),
        guard = new Part(),
        f = front
      strap.m.paint({ mat: 'paint', tint: '#33383a' })
      for (const [d, v, e, w] of [
        [0.25, -0.03, 0.3, -0.09],
        [0.3, -0.09, 0.38, -0.09],
        [0.38, -0.09, 0.43, -0.03],
        [0.43, -0.03, 0.43, 0.01],
      ])
        strap.m.face([f.at(-0.014, v, d), f.at(0.014, v, d), f.at(0.014, w, e), f.at(-0.014, w, e)])
      guard.m.paint({ mat: 'paint', tint: '#5a4a42' })
      for (const v of [0.04, 0.2]) f.block(guard.m, -0.95, v, 0.95, v + 0.014, 0, 0.014)
      for (let i = 0; i < 15; i++) {
        const u = -0.94 + i * 0.134
        for (const e of [f, new Face([0, 0, 0], [0, 1, 0])]) e.panel(guard.m, u - 0.007, 0, u + 0.007, 0.2, 0.004)
      }
      for (const [g, L] of [
        [S, LS],
        [W, LW],
        [E, LW],
        [N, LS],
      ] as const) {
        for (let u = 0.2; u < L; u += 0.85) out.on(g, strap, u, 15.51)
        const k = Math.floor((L - 0.6) / 1.9)
        for (let i = 0; i < k; i++) out.on(g, guard, L / 2 + (i - (k - 1) / 2) * 1.9, slope(-0.08, LONG), 0.08)
      }
    }
    /** A dormer with tile-hung sides, a boarded eave on three rafters, and its own small gutter. */
    const dormer = (
      f: Face,
      u: number,
      w: number,
      back: number,
      v: V2,
      wall: number,
      rise: number,
      run: number[],
      look: Partial<WindowLook>,
    ) => {
      const roof = (d: number) => slope(d, run),
        v0 = roof(back) - 0.03,
        x = w / 2,
        over = 0.2,
        /** Wall left standing on either side of the window. */ cheek = w < 2 ? 0.2 : 0.33
      shed(
        out,
        f,
        {
          span: [u - x, u + x, v0, wall],
          back,
          roof,
          rise,
          openings: fine
            ? [
                {
                  u,
                  v: v[0],
                  part: once(`dormer${w}${v}`, () => {
                    const p = new Part(),
                      h = v[1] - v[0],
                      a = x - cheek
                    reveal(p.m, a, h, 0.02, -0.07, WHITE)
                    p.panes.add(front, -a, 0, a, h, -0.066, { ...LOOK, ...look, room: 'office', fw: 0.07 }, 0.35)
                    front.block(p.m, -a - 0.04, -0.05, a + 0.04, 0, 0, 0.08, LEAD)
                    return p
                  }),
                  ring: holeOf(w - 2 * cheek, v[1] - v[0]),
                },
              ]
            : [],
          front: RED,
          cheek: CHEEK,
          top: TILE,
          edge: { mat: 'wood', tint: '#5d4a3e' },
          over,
        },
        fine,
      )
      if (!fine) {
        out.panes.add(f, u - x + cheek, v[0], u + x - cheek, v[1], -back + 0.03, { ...LOOK, ...look, fw: 0.09 }, 0.4)
        return
      }
      const e = wall - rise * over
      // lead along the foot of either side
      let end = back
      while (end < 5 && wall + rise * (end - back) > roof(end)) end += 0.02
      m.paint(LEAD)
      for (const g of [-1, 1]) {
        const q = (o: number, d: number, up: number) => f.at(u + g * (x + o), roof(d) + up, -d),
          from = Math.max(back - 0.1, run[0])
        seen(m, [q(0.005, from, 0.07), q(0.13, from, 0.03), q(0.13, end + 0.1, 0.03), q(0.005, end, 0.07)], [0, 0, 1])
      }
      const gutter = over - back + 0.06
      tube(m, [f.at(u - x - 0.2, e - 0.03, gutter), f.at(u + x + 0.2, e - 0.03, gutter)], 0.062, 8, GUTTER, true)
      // the eave is boarded and stands on two small brackets
      f.block(m, u - x - 0.03, e - 0.14, u + x + 0.03, e - 0.015, -back, over - back - 0.03, BOARD)
      for (const g of [-0.6, 0.6]) f.block(m, u + g * x - 0.05, e - 0.24, u + g * x + 0.05, e - 0.12, -back, 0.13 - back, BOARD)
      tube(
        m,
        [
          f.at(u + x + 0.12, e - 0.05, gutter),
          f.at(u + x + 0.12, e - 0.2, gutter - 0.02),
          f.at(u + x + 0.12, e - 0.42, 0.06 - back),
          f.at(u + x + 0.12, v0 + 0.06, 0.06 - back),
        ],
        0.036,
        6,
        GUTTER,
      )
    }
    m.wear = 1
    const low = { sashes: 2, bars: [2, 1] as [number, number] },
      tall = { sashes: 2, bars: [1, 3] as [number, number] }
    for (const u of [6, 9.65, 13.35, 17.1, 20.8, 24.5, 28.3, 32.1]) dormer(W, u, 2.2, 1.55, [16.8, 17.3], 17.44, 0.72, LONG, low)
    dormer(W, 37.05, 2.3, 1.1, [16.5, 17.2], 17.36, 0.66, LONG, tall)
    dormer(S, 5.32, 1.32, 0.92, [16.42, 16.94], 17.3, 0.72, HIP, tall)
    // The court side has seven larger ones in the aerial picture; their height is a guess.
    for (let i = 0; i < 7; i++) dormer(E, LW - 6.3 - i * 3.75, 2.4, 1.35, [16.75, 17.75], 17.95, 0.6, LONG, { sashes: 3, bars: [1, 2] })

    // ---- rain pipes: white like the wall, the last piece of iron
    if (fine)
      for (const u of [10.85, 33]) {
        const q = (v: number, d: number) => W.at(u, v, d)
        // it goes straight up behind the cornices
        tube(m, [q(15.42, 0.11), q(1.9, 0.11)], 0.055, 8, PIPE)
        tube(m, [q(1.95, 0.11), q(-0.3, 0.11)], 0.068, 8, { mat: 'paint', tint: '#8b8d8c' }, true)
        for (const v of [1.9, 4.4, 7.4, 10.4, 14.3]) W.block(m, u - 0.075, v, u + 0.075, v + 0.05, 0, 0.18, PIPE)
        out.stain('damp', W, u - 0.35, 0, u + 0.35, 1.1, 0.5, 0.006)
      }
    if (fine) {
      // low plinth of broken stone between porch, bays and pipes
      m.wear = 1.2
      for (const [a, b] of [
        [0, BAYS[0] - 3.2],
        [BAYS[0] + 3.2, BAYS[1] - 3.2],
        [BAYS[1] + 3.2, cw - R - 0.8],
      ])
        s.rock(m, W, a, b, -0.6, 0.42, 0.03)
      s.rock(m, N, 0, LS, -0.6, 0.42, 0.03)
      s.rock(m, E, 16.6, LW, -0.6, 0.42, 0.03)
    }

    // ---- what stops you
    const solid = (a: number, b: number, c: number, d: number, z = TOP) =>
      prism(out.hit, [plan(a, c), plan(b, c), plan(b, d), plan(a, d)], -1, z)
    solid(0, LS, BACK, LW)
    solid(PEND, LS, 0, BACK)
    solid(BACK, PEND, 0, C - PR)
    solid(BACK, PEND, C + PR, BACK)
    box(out.hit, pillar(-0.5), 1.25, 1.25, 5, turn)
    return out
  },
})
