// What stands and lies on Frauenstraße and at its mouth, and what the kit has no piece for: kerbs of dark granite, signals on bent masts, tall
// thin lamps full of old stickers, signs, planters of weathered boards, manholes in a ring of setts, red folding chairs and bicycles that lean
// on whatever there is. The places are crossed from two photos each or read from the aerial picture; the ground itself is in recipe.json.
import type { BikeKind } from '../../../../../kit/bikes.ts'
import { lump } from '../../../../../kit/classical.ts'
import { landmark, Part, type Context } from '../../../../../kit/landmark.ts'
import { Mesh, unit, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { box, Face, facing, lathe, mitres, prism, random, tube } from '../../../../../kit/shapes.ts'
import { frond, scrawl } from './fronts.ts'
import { floor, lay, lines, onRoad, skin } from './fahrbahn.ts'
import { plants } from './gruen.ts'
import { KERBS, kerb, rise, road, stones, walk } from './kerbs.ts'
import { ground, land } from './plans.ts'
import { cycle } from './raeder.ts'

export { kerb, rise, road, stones, walk }

const STEEL: Paint = { mat: 'metal', tint: '#9a9f9f' },
  POLE: Paint = { mat: 'metal', tint: '#868c8e' },
  PALE: Paint = { mat: 'paint', tint: '#b4b7b3' },
  HOUSING: Paint = { mat: 'paint', tint: '#22372f' },
  BLACK: Paint = { mat: 'paint', tint: '#202223' },
  WHITE: Paint = { mat: 'paint', tint: '#e2e1da' },
  RED: Paint = { mat: 'paint', tint: '#b3262a' },
  BLUE: Paint = { mat: 'paint', tint: '#1f4f96' },
  BACK: Paint = { mat: 'paint', tint: '#b9bcbd' },
  BOARD = '#81786b'

// ---- flat things on a face
export const looks = (x: number, y: number, z: number, bearing: number) =>
    new Face([x, y, z], [Math.sin((bearing * Math.PI) / 180), Math.cos((bearing * Math.PI) / 180), 0]),
  circle = (u: number, v: number, r: number, n = 24): V2[] =>
    Array.from({ length: n }, (_, i) => [u + Math.cos((i / n) * 6.2832) * r, v + Math.sin((i / n) * 6.2832) * r]),
  oblong = (u: number, v: number, w: number, h: number): V2[] => [
    [u - w / 2, v - h / 2],
    [u + w / 2, v - h / 2],
    [u + w / 2, v + h / 2],
    [u - w / 2, v + h / 2],
  ],
  /** One colour of a sign. The next one lies beside it in a hole, not on top: layers of paint would flicker from afar. */
  flat = (m: Mesh, f: Face, ring: readonly V2[], d: number, p: Paint, ...holes: (readonly V2[])[]) =>
    m.face(
      ring.map(q => f.at(q[0], q[1], d)),
      p,
      holes.map(h => h.map(q => f.at(q[0], q[1], d))),
    ),
  disc = (m: Mesh, f: Face, u: number, v: number, r: number, d: number, p: Paint, n = 20) => flat(m, f, circle(u, v, r, n), d, p),
  /** A line of width `w` from a to b. */
  stroke = (m: Mesh, f: Face, a: V2, b: V2, w: number, d: number, p: Paint) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      [x, y] = [((a[1] - b[1]) / l) * (w / 2), ((b[0] - a[0]) / l) * (w / 2)]
    m.face([f.at(a[0] - x, a[1] - y, d), f.at(b[0] - x, b[1] - y, d), f.at(b[0] + x, b[1] + y, d), f.at(a[0] + x, a[1] + y, d)], p)
  },
  hoop = (m: Mesh, f: Face, u: number, v: number, r: number, w: number, d: number, p: Paint, n = 14) => {
    for (let i = 0; i < n; i++) {
      const [a, b] = [(i / n) * 6.2832, ((i + 1) / n) * 6.2832]
      m.face(
        [
          f.at(u + Math.cos(a) * (r - w), v + Math.sin(a) * (r - w), d),
          f.at(u + Math.cos(a) * r, v + Math.sin(a) * r, d),
          f.at(u + Math.cos(b) * r, v + Math.sin(b) * r, d),
          f.at(u + Math.cos(b) * (r - w), v + Math.sin(b) * (r - w), d),
        ],
        p,
      )
    }
  }
/** The bicycle of the traffic signs, `s` wide. */
function velo(m: Mesh, f: Face, u: number, v: number, s: number, d: number, p: Paint) {
  const q = (a: number, b: number): V2 => [u + a * s, v + b * s]
  for (const a of [-0.29, 0.29]) hoop(m, f, u + a * s, v - 0.12 * s, 0.2 * s, 0.045 * s, d, p, 12)
  for (const [a, b] of [
    [q(-0.29, -0.12), q(-0.1, 0.16)],
    [q(-0.1, 0.16), q(0.2, 0.16)],
    [q(0.2, 0.16), q(0, -0.12)],
    [q(0, -0.12), q(-0.29, -0.12)],
    [q(0, -0.12), q(-0.14, 0.24)],
    [q(0.29, -0.12), q(0.17, 0.27)],
    [q(0.17, 0.27), q(0.28, 0.27)],
    [q(-0.2, 0.25), q(-0.07, 0.25)],
  ])
    stroke(m, f, a, b, 0.05 * s, d, p)
}

// ---- traffic signs, each on the face of its pole: `v` is the middle, `d` how far in front of the pole's axis
/** Sheet metal is grey behind. */
export const metal = (m: Mesh, f: Face, ring: readonly V2[], d: number) =>
    m.face(ring.map(q => f.at(q[0], q[1], d - 0.005)).reverse(), BACK),
  plate = (m: Mesh, f: Face, u: number, v: number, w: number, h: number, p: Paint, d = 0.06, ...holes: (readonly V2[])[]) => {
    flat(m, f, oblong(u, v, w, h), d, p, ...holes)
    metal(m, f, oblong(u, v, w, h), d)
  },
  noEntry = (m: Mesh, f: Face, v: number, d = 0.06) => {
    flat(m, f, circle(0, v, 0.3), d, WHITE, circle(0, v, 0.283))
    flat(m, f, circle(0, v, 0.283), d, RED, oblong(0, v, 0.43, 0.1))
    flat(m, f, oblong(0, v, 0.43, 0.1), d, WHITE)
    metal(m, f, circle(0, v, 0.3), d)
  },
  /** White plate with a bicycle: cyclists may. */
  exempt = (out: Part, f: Face, v: number, bearing: number, word = 'frei', d = 0.06) => {
    plate(out.m, f, 0, v, 0.42, 0.33, WHITE, d)
    velo(out.m, f, 0, v + 0.055, 0.25, d + 0.008, BLACK)
    out.signs.push({ text: word, at: f.at(0, v - 0.105, d + 0.01), bearing, w: 0.3, h: 0.1, kind: 'letters', fg: '#1d1d1c' })
  }

/** No stopping: blue in a red ring, crossed twice. */
export function noStop(m: Mesh, f: Face, u: number, v: number, d: number, r = 0.21) {
  flat(m, f, circle(u, v, r), d, RED, circle(u, v, r * 0.78))
  flat(m, f, circle(u, v, r * 0.78), d, BLUE)
  metal(m, f, circle(u, v, r), d)
  for (const k of [-1, 1])
    stroke(m, f, [u - r * 0.57, v - k * r * 0.57], [u + r * 0.57, v + k * r * 0.57], r * 0.19, d + 0.007 + k * 0.001, RED)
}

/** The triangle on its tip, red round white: give way. */
function giveWay(m: Mesh, f: Face, u: number, v: number, d: number) {
  const tri = (s: number): V2[] => [
    [u, v - s * 0.52],
    [u + s * 0.45, v + s * 0.26],
    [u - s * 0.45, v + s * 0.26],
  ]
  flat(m, f, tri(1), d, RED, tri(0.68))
  flat(m, f, tri(0.68), d, WHITE)
  metal(m, f, tri(1), d)
}

/** The triangle that stands on its side, a thick arrow across a thin line in it: right of way at the next junction. */
function first(m: Mesh, f: Face, u: number, v: number, d: number) {
  const tri = (s: number): V2[] => [
    [u, v + s * 0.52],
    [u - s * 0.45, v - s * 0.26],
    [u + s * 0.45, v - s * 0.26],
  ]
  flat(m, f, tri(1), d, RED, tri(0.68))
  flat(m, f, tri(0.68), d, WHITE)
  metal(m, f, tri(1), d)
  stroke(m, f, [u - 0.12, v - 0.04], [u + 0.12, v - 0.04], 0.022, d + 0.006, BLACK)
  stroke(m, f, [u, v - 0.14], [u, v + 0.1], 0.05, d + 0.008, BLACK)
  flat(
    m,
    f,
    [
      [u - 0.055, v + 0.09],
      [u + 0.055, v + 0.09],
      [u, v + 0.19],
    ],
    d + 0.008,
    BLACK,
  )
}

/** Two signs under each other: a path for bicycles beside one for people, and no stopping. */
function beside(m: Mesh, f: Face, top: number, low: number, d: number) {
  const e = d + 0.008
  flat(m, f, circle(0, top, 0.3), d, WHITE, circle(0, top, 0.287))
  disc(m, f, 0, top, 0.287, d, BLUE, 26)
  metal(m, f, circle(0, top, 0.3), d)
  velo(m, f, -0.135, top + 0.01, 0.22, e, WHITE)
  stroke(m, f, [0, top - 0.24], [0, top + 0.24], 0.014, e, WHITE)
  for (const [u, dv, s] of [
    [0.1, -0.01, 1],
    [0.195, -0.04, 0.72],
  ]) {
    const v = top + dv
    disc(m, f, u, v + 0.115 * s, 0.024 * s, e, WHITE, 10)
    for (const [a, b, w] of [
      [[u, v + 0.08 * s], [u, v - 0.01 * s], 0.05],
      [[u - 0.005, v], [u - 0.03 * s, v - 0.12 * s], 0.02],
      [[u + 0.005, v], [u + 0.03 * s, v - 0.12 * s], 0.02],
    ] as [V2, V2, number][])
      stroke(m, f, a, b, w * s, e, WHITE)
  }
  flat(m, f, circle(0, low, 0.21), d, RED, circle(0, low, 0.165))
  disc(m, f, 0, low, 0.165, d, BLUE, 24)
  metal(m, f, circle(0, low, 0.21), d)
  for (const k of [-1, 1]) stroke(m, f, [-0.12, low - k * 0.12], [0.12, low + k * 0.12], 0.04, e, RED)
}

// ---- poles
/** What years of stickers and torn posters leave on a pole. */
export function stickers(m: Mesh, [x, y, z]: V3, r: number, from: number, to: number, n: number, seed: string) {
  const q = random(seed)
  for (let i = 0; i < n; i++) {
    const a = q.range(0, 6.283),
      f = new Face([x + Math.cos(a) * r, y + Math.sin(a) * r, z + q.range(from, to)], [Math.cos(a), Math.sin(a), 0]),
      w = r * q.range(0.45, 0.8),
      h = q.range(0.05, 0.13),
      p: Paint = {
        mat: 'plain',
        tint: q.pick(['#d3d0c6', '#c9c6bb', '#bdb9ad', '#3a3b3c', '#b98a3a', '#4c6d8f', '#a04c42', '#c6c3b8']),
        k: q.range(0.75, 1),
      }
    f.panel(m, -w, 0, w, h, 0.009, p)
  }
}
export const post = (out: Part, x: number, y: number, z: number, r: number, h: number, p: Paint, sides = 8) => {
  lathe(
    out.m,
    [x, y, z - 0.05],
    [
      [r, 0],
      [r, h],
      [0, h + 0.012],
    ],
    sides,
    p,
  )
  out.hit.solid = true
  box(out.hit, [x, y, z - 0.1], r * 2, r * 2, Math.min(h, 2.6), 0, 'plain')
}
/** A signal head on a face: lamps from top to bottom, the lit one glows. */
function head(m: Mesh, f: Face, u: number, v: number, lamps: readonly (readonly [string, boolean])[], board: boolean, r = 0.1) {
  const n = lamps.length,
    H = n * 0.29 + 0.04
  f.block(m, u - 0.15, v - H / 2, u + 0.15, v + H / 2, -0.12, 0.1, HOUSING)
  m.face(
    [
      f.at(u + 0.15, v - H / 2, -0.12),
      f.at(u - 0.15, v - H / 2, -0.12),
      f.at(u - 0.15, v + H / 2, -0.12),
      f.at(u + 0.15, v + H / 2, -0.12),
    ],
    HOUSING,
  )
  if (board) {
    const [w, h, c] = [0.31, H / 2 + 0.2, 0.1],
      ring = (d: number): V3[] => [
        f.at(u - w + c, v - h, d),
        f.at(u + w - c, v - h, d),
        f.at(u + w, v - h + c, d),
        f.at(u + w, v + h - c, d),
        f.at(u + w - c, v + h, d),
        f.at(u - w + c, v + h, d),
        f.at(u - w, v + h - c, d),
        f.at(u - w, v - h + c, d),
      ]
    m.face(ring(-0.02), { mat: 'paint', tint: '#1b2a27' })
    m.face(ring(-0.028).reverse(), { mat: 'paint', tint: '#2d4139' })
  }
  lamps.forEach(([c, on], i) => {
    const z = v + H / 2 - 0.165 - i * 0.29
    disc(m, f, u, z, r, 0.112, { mat: on ? 'glow' : 'lacquer', tint: c }, 14)
    // the hood over the lamp, seen from outside and from below
    for (const flip of [false, true])
      m.sheet(
        2,
        8,
        (q, k) => {
          const a = -0.25 + ((Math.PI + 0.5) * k) / 7,
            s = r + (flip ? 0.016 : 0.022)
          return {
            p: f.at(u + Math.cos(a) * s, z + Math.sin(a) * s, q ? 0.27 - 0.07 * (1 - Math.sin(Math.max(0, a))) : 0.1),
            n: [
              (f.t[0] * Math.cos(a) + f.b[0] * Math.sin(a)) * (flip ? -1 : 1),
              (f.t[1] * Math.cos(a) + f.b[1] * Math.sin(a)) * (flip ? -1 : 1),
              Math.sin(a) * (flip ? -1 : 1),
            ],
            u: k / 7,
            v: q * 0.17,
          }
        },
        (m.paint(flip ? BLACK : HOUSING), flip),
      )
  })
}
const GREEN: readonly (readonly [string, boolean])[] = [
    ['#1c1614', false],
    ['#1fc277', true],
  ],
  GREEN3: readonly (readonly [string, boolean])[] = [
    ['#1c1412', false],
    ['#1d1913', false],
    ['#1fc277', true],
  ],
  RED3: readonly (readonly [string, boolean])[] = [
    ['#ff3a24', true],
    ['#1d1913', false],
    ['#101a16', false],
  ]
/** A tall street lamp: thin pole, short arm, flat head over the road. `to` is the bearing of its arm. */
function lamp(out: Part, x: number, y: number, h: number, to: number, fine: boolean, thick = 0.075, arm = 0.75, p: Paint = POLE) {
  const m = out.m,
    z = walk(x, y),
    f = looks(x, y, z, to + 90) // seen from the side: the arm runs to the right
  lathe(
    m,
    [x, y, z - 0.05],
    fine
      ? [
          [thick * 1.35, 0],
          [thick * 1.35, 0.9],
          [thick, 0.98],
          [thick * 0.62, h],
        ]
      : [
          [thick, 0],
          [thick * 0.62, h],
        ],
    fine ? 10 : 5,
    p,
  )
  tube(m, [f.at(0, h - 0.12), f.at(0.18, h + 0.02), f.at(arm, h + 0.06)], thick * 0.45, fine ? 7 : 4, p)
  const g = looks(x, y, z + h, to)
  box(m, g.at(0, 0.02, arm + 0.28), 0.24, 0.72, 0.075, facing(to), { mat: 'metal', tint: '#6d7375' }, true)
  if (!fine) return
  m.face([g.at(-0.09, 0.016, arm + 0.02), g.at(-0.09, 0.016, arm + 0.56), g.at(0.09, 0.016, arm + 0.56), g.at(0.09, 0.016, arm + 0.02)], {
    mat: 'lacquer',
    tint: '#d5d8d3',
  })
  f.block(m, -0.05, 0.55, 0.05, 0.85, thick * 1.2, thick * 1.4, { mat: 'metal', tint: '#7a8082' })
  out.hit.solid = true
  box(out.hit, [x, y, z - 0.1], 0.2, 0.2, 2.6, 0, 'plain')
}
/** The newer lamps of Schlossplatz: a straight pole on a black foot with a flat head on its tip. */
export function led(out: Part, x: number, y: number, h: number, to: number, fine: boolean) {
  const z = walk(x, y),
    m = out.m
  lathe(
    m,
    [x, y, z - 0.05],
    [
      [0.084, 0],
      [0.08, h * 0.4],
      [0.05, h],
    ],
    fine ? 12 : 5,
    { mat: 'paint', tint: '#bab7ac' },
  )
  const g = looks(x, y, z + h, to)
  box(m, g.at(0, 0.02, 0.25), 0.25, 0.64, 0.07, facing(to), { mat: 'paint', tint: '#43484b' }, true)
  if (!fine) return
  g.block(m, -0.06, -0.12, 0.06, 0.03, -0.06, 0.07, { mat: 'paint', tint: '#5b6063' })
  m.face([g.at(-0.09, 0.012, 0.05), g.at(-0.09, 0.012, 0.5), g.at(0.09, 0.012, 0.5), g.at(0.09, 0.012, 0.05)], {
    mat: 'lacquer',
    tint: '#d5d8d3',
  })
  lathe(
    m,
    [x, y, z - 0.05],
    [
      [0.098, 0],
      [0.098, 0.25],
      [0.083, 0.27],
    ],
    12,
    BLACK,
  )
  // the door to the fuses
  looks(x, y, z, to).block(m, -0.05, 0.6, 0.05, 1, 0.05, 0.088, { mat: 'paint', tint: '#a9a69c' })
  out.hit.solid = true
  box(out.hit, [x, y, z - 0.1], 0.18, 0.18, 2.6, 0, 'plain')
}
/** A signal mast whose pole bends over the road: from its foot to the end of the arm. */
function mast(out: Part, [x, y]: V2, [X, Y]: V2, top: number, bend: number, fine: boolean) {
  const z = walk(x, y),
    at = (k: number, h: number): V3 => [x + (X - x) * k, y + (Y - y) * k, z + h],
    s = top - bend
  tube(
    out.m,
    [
      at(0, -0.05),
      at(0, bend - 0.25),
      at(0.008, bend + s * 0.18),
      at(0.05, bend + s * 0.45),
      at(0.14, bend + s * 0.72),
      at(0.28, bend + s * 0.92),
      at(0.45, top),
      at(1, top + 0.02),
    ],
    i => (i < 2 ? 0.075 : 0.062 - i * 0.003),
    fine ? 9 : 4,
    { mat: 'metal', tint: '#7d8486' },
    true,
  )
  if (!fine) return
  lathe(
    out.m,
    [x, y, z - 0.05],
    [
      [0.1, 0],
      [0.1, 0.35],
      [0.078, 0.4],
    ],
    10,
    { mat: 'metal', tint: '#7d8486' },
  )
  out.hit.solid = true
  box(out.hit, [x, y, z - 0.1], 0.18, 0.18, 2.6, 0, 'plain')
}

/** Three boards on one post that lead cars to the car parks, for whoever comes from the south. */
function parking(out: Part, x: number, y: number, fine: boolean) {
  const m = out.m,
    z = walk(x, y),
    f = looks(x, y, z, 180),
    [a, b] = [-0.82, 1.06],
    d = 0.13,
    ink: Paint = { mat: 'plain', tint: '#2a2b2b' },
    white: Paint = { mat: 'paint', tint: '#dedcd2' }
  post(out, x, y, z, 0.056, 4.02, { mat: 'paint', tint: '#aeaba1' }, fine ? 10 : 5)
  for (const [v0, v1] of [
    [3.57, 4],
    [2.95, 3.47],
    [2.67, 2.9],
  ]) {
    f.block(m, a, v0, b, v1, 0.06, d, white)
    metal(m, f, oblong((a + b) / 2, (v0 + v1) / 2, b - a, v1 - v0), 0.066)
    if (!fine) continue
    // a thin black line runs around every board
    for (const [u0, w0, u1, w1] of [
      [a + 0.02, v0 + 0.02, b - 0.02, v0 + 0.035],
      [a + 0.02, v1 - 0.035, b - 0.02, v1 - 0.02],
      [a + 0.02, v0 + 0.035, a + 0.035, v1 - 0.035],
      [b - 0.035, v0 + 0.035, b - 0.02, v1 - 0.035],
    ])
      f.panel(m, u0, w0, u1, w1, d + 0.008, ink)
  }
  if (!fine) return
  const text = (words: string, u: number, v: number, w: number, h: number, fg = '#262626') =>
      out.signs.push({ text: words, at: f.at(u, v, d + 0.017), bearing: 180, w, h, kind: 'letters', fg }),
    field = (u0: number, v0: number, u1: number, v1: number, tint: string) => f.panel(m, u0, v0, u1, v1, d + 0.008, { mat: 'paint', tint }),
    arrow = (u: number, v: number, s: number, up: boolean) => {
      const q = (p: number, r: number): V2 => (up ? [u + r * s, v + p * s] : [u - p * s, v + r * s])
      for (const [g, h] of [
        [q(-1, 0), q(0.9, 0)],
        [q(1, 0), q(0.2, 0.7)],
        [q(1, 0), q(0.2, -0.7)],
      ])
        stroke(m, f, g, h, 0.03, d + 0.008, ink)
    },
    square = (v: number, s: number) => {
      field(-0.44, v - s / 2, -0.44 + s, v + s / 2, '#2063ab')
      text('P', -0.44 + s / 2, v, s * 0.7, s * 0.86, '#f0f0ea')
    }
  arrow(-0.62, 3.785, 0.09, true)
  square(3.785, 0.2)
  field(-0.16, 3.79, 1, 3.955, '#4d9c82')
  text('Altstadt/Theater', 0.42, 3.872, 1.08, 0.13)
  field(-0.16, 3.61, 0.24, 3.765, '#2d2b26')
  text('282', 0.04, 3.687, 0.32, 0.12, '#a89a4c')
  text('freie Plätze', 0.63, 3.687, 0.6, 0.1)
  arrow(-0.62, 3.21, 0.09, false)
  square(3.21, 0.2)
  field(-0.16, 3.22, 1, 3.42, '#5f82c0')
  text('Schlossplatz - Nord', 0.42, 3.32, 1.1, 0.13)
  field(-0.16, 3, 0.24, 3.17, '#353430')
  text('freie Plätze', 0.63, 3.085, 0.6, 0.1)
  arrow(-0.62, 2.785, 0.055, false)
  square(2.785, 0.13)
  // what is left of the third line
  for (const [u0, u1, tint] of [
    [-0.1, 0.06, '#8d8b84'],
    [0.32, 0.5, '#77756f'],
    [0.53, 0.78, '#4a4947'],
  ] as const)
    field(u0, 2.745, u1, 2.825, tint)
  stickers(m, [x, y, z], 0.056, 0.7, 2.4, 22, 'parking')
}

// ---- things that stand around
/** Red and white, slanting down to the side where one may pass. */
function warning(m: Mesh, f: Face, u: number, v: number, w: number, h: number, d: number) {
  plate(m, f, u, v + h / 2, w, h, WHITE, d)
  const n = Math.round(h / 0.17)
  for (let i = 0; i < n; i++) {
    const [a, b] = [v + (h * (i + 0.12)) / n, v + (h * (i + 0.62)) / n],
      lean = Math.min(w * 0.75, h / n) * 0.9,
      top = (z: number) => Math.min(v + h, z)
    m.face(
      [
        f.at(u - w / 2, a, d + 0.008),
        f.at(u + w / 2, top(a + lean), d + 0.008),
        f.at(u + w / 2, top(b + lean), d + 0.008),
        f.at(u - w / 2, b, d + 0.008),
      ],
      RED,
    )
  }
}
/** A steel post in red and white. */
function striped(): Part {
  const out = new Part(),
    H = 0.98
  for (let i = 0; i < 7; i++)
    lathe(
      out.m,
      [0, 0, 0],
      [
        [0.036, (H * i) / 7 - (i ? 0 : 0.05)],
        [0.036, (H * (i + 1)) / 7],
      ],
      8,
      i % 2 ? RED : WHITE,
    )
  lathe(
    out.m,
    [0, 0, 0],
    [
      [0.036, H],
      [0, H + 0.02],
    ],
    8,
    WHITE,
  )
  out.hit.solid = true
  box(out.hit, [0, 0, 0], 0.1, 0.1, 1, 0, 'plain')
  return out
}
/** An old stone post of the avenue, a hand's breadth thinner at the top, with a small ball in its head. */
function old(): Part {
  const out = new Part(),
    p: Paint = { mat: 'asphalt-old', tint: '#8d8779' }
  prism(
    out.m,
    [
      [-0.15, -0.15],
      [0.15, -0.15],
      [0.15, 0.15],
      [-0.15, 0.15],
    ],
    -0.1,
    0.02,
    p,
    false,
  )
  for (const [n, k] of [
    [[0, -1, 0], 1],
    [[0, 1, 0], 0.92],
    [[-1, 0, 0], 1.04],
    [[1, 0, 0], 0.96],
  ] as [V3, number][]) {
    const f = new Face([n[0] * 0.15, n[1] * 0.15, 0], n)
    out.m.face([f.at(-0.15, 0.02), f.at(0.15, 0.02), f.at(0.115, 0.88, -0.035), f.at(-0.115, 0.88, -0.035)], { ...p, k })
    out.m.face([f.at(-0.115, 0.88, -0.035), f.at(0.115, 0.88, -0.035), f.at(0.06, 0.92, -0.09), f.at(-0.06, 0.92, -0.09)], {
      ...p,
      k: k * 1.05,
    })
  }
  lathe(
    out.m,
    [0, 0, 0.9],
    [
      [0.068, 0],
      [0.062, 0.04],
      [0.036, 0.075],
      [0, 0.086],
    ],
    9,
    p,
  )
  out.hit.solid = true
  box(out.hit, [0, 0, -0.1], 0.28, 0.28, 1.05, 0, 'plain')
  return out
}
/** A wheeled bin with a coloured lid, its front to −y. */
export function bin(lid: string, tint = '#33373a'): Part {
  const out = new Part(),
    m = out.m,
    body: Paint = { mat: 'plain', tint },
    f = new Face([0, -0.34, 0], [0, -1, 0])
  prism(
    m,
    [
      [-0.23, -0.3],
      [0.23, -0.3],
      [0.23, 0.26],
      [-0.23, 0.26],
    ],
    0.06,
    0.12,
    body,
    false,
  )
  for (const [n, o, w, W] of [
    [[0, -1, 0], [0, -0.3, 0], 0.23, 0.29],
    [[0, 1, 0], [0, 0.26, 0], 0.23, 0.29],
    [[-1, 0, 0], [-0.23, 0, 0], 0.28, 0.34],
    [[1, 0, 0], [0.23, 0, 0], 0.28, 0.34],
  ] as [V3, V3, number, number][]) {
    const g = new Face(o, n)
    m.face([g.at(-w, 0.12), g.at(w, 0.12), g.at(W, 0.98, 0.055), g.at(-W, 0.98, 0.055)], body)
  }
  const cap: Paint = { mat: 'plain', tint: lid }
  box(m, [0, -0.01, 0.98], 0.62, 0.72, 0.04, 0, cap, true)
  m.face(
    [
      [-0.27, -0.33, 1.02],
      [0.27, -0.33, 1.02],
      [0.25, 0.3, 1.075],
      [-0.25, 0.3, 1.075],
    ],
    cap,
  )
  for (const [a, b] of [
    [-0.27, -0.25],
    [0.27, 0.25],
  ])
    m.face(
      a < 0
        ? [
            [b, 0.3, 1.075],
            [b, 0.3, 1.02],
            [a, -0.33, 1.02],
          ]
        : [
            [a, -0.33, 1.02],
            [b, 0.3, 1.02],
            [b, 0.3, 1.075],
          ],
      cap,
    )
  m.face(
    [
      [0.25, 0.3, 1.02],
      [-0.25, 0.3, 1.02],
      [-0.25, 0.3, 1.075],
      [0.25, 0.3, 1.075],
    ],
    cap,
  )
  f.block(m, -0.22, 0.93, 0.22, 0.965, 0, 0.03, body)
  for (const x of [-0.24, 0.24])
    tube(
      m,
      [
        [x - 0.03, 0.3, 0.1],
        [x + 0.03, 0.3, 0.1],
      ],
      0.1,
      10,
      BLACK,
      true,
    )
  out.hit.solid = true
  box(out.hit, [0, 0, 0], 0.6, 0.7, 1.05, 0, 'plain')
  return out
}
const WOOD: Paint = { mat: 'wood', tint: '#8c4230' },
  IRON: Paint = { mat: 'metal', tint: '#8b9093' }
/** A folding chair with red slats, facing −y. */
export function chair(p: Paint = WOOD, legs: Paint = IRON): Part {
  const m = new Mesh(),
    out = new Part()
  m.solid = false
  for (let i = 0; i < 5; i++) box(m, [0, -0.17 + i * 0.085, 0.44], 0.4, 0.07, 0.018, 0, p, true)
  for (const z of [0.66, 0.76]) box(m, [0, 0.235 + (z - 0.66) * 0.35, z], 0.4, 0.016, 0.075, 0, p, true)
  for (const x of [-0.2, 0.2]) {
    tube(
      m,
      [
        [x, -0.2, 0],
        [x, 0.17, 0.44],
        [x, 0.29, 0.86],
      ],
      0.009,
      4,
      legs,
    )
    tube(
      m,
      [
        [x * 0.92, 0.24, 0],
        [x * 0.92, -0.19, 0.44],
      ],
      0.009,
      4,
      legs,
    )
  }
  out.m.append(m)
  return out
}
/** The table that goes with it. */
export function table(p: Paint = WOOD, legs: Paint = IRON): Part {
  const out = new Part(),
    m = out.m
  for (let i = 0; i < 7; i++) box(m, [0, -0.3 + i * 0.1, 0.72], 0.7, 0.088, 0.02, 0, p, true)
  for (const x of [-0.29, 0.29]) {
    tube(
      m,
      [
        [x, -0.3, 0],
        [x, 0.28, 0.72],
      ],
      0.011,
      4,
      legs,
    )
    tube(
      m,
      [
        [x * 0.93, 0.3, 0],
        [x * 0.93, -0.28, 0.72],
      ],
      0.011,
      4,
      legs,
    )
  }
  out.hit.solid = true
  box(out.hit, [0, 0, 0], 0.7, 0.7, 0.74, 0, 'plain')
  return out
}
/** A black board on the pavement, chalk on both sides. */
export function sandwich(text: string): Part {
  const out = new Part(),
    frame: Paint = { mat: 'wood', tint: '#5a3d28' }
  for (const [n, b] of [
    [-1, 180],
    [1, 0],
  ] as const) {
    const lean = 0.17,
      f = new Face([0, n * 0.26, 0], [0, n * Math.cos(lean), Math.sin(lean)], [-n, 0, 0])
    f.block(out.m, -0.3, 0.02, 0.3, 1.02, -0.02, 0.004, frame)
    f.panel(out.m, -0.26, 0.16, 0.26, 0.98, 0.007, { mat: 'plain', tint: '#26292a' })
    out.signs.push({ text, at: f.at(0, 0.62, 0.075), bearing: b, w: 0.46, h: 0.42, kind: 'letters', fg: '#dedcd2' })
  }
  return out
}

// ---- set into the ground
/** An iron lid, with one or two rings of small setts around it. */
export function manhole(m: Mesh, x: number, y: number, rings: number, height = road) {
  const q = random(`lid ${x}`),
    // it leans with the road
    on = (a: number, b: number, h: number): V3 => [a, b, height(a, b) + h],
    ring = (r: number, n: number, h: number): V3[] =>
      Array.from({ length: n }, (_, k) => on(x + Math.cos((k / n) * 6.2832) * r, y + Math.sin((k / n) * 6.2832) * r, h))
  if (rings) m.face(ring(0.42 + rings * 0.115, 28, 0.006), { mat: 'concrete', tint: '#4b4a47' })
  for (let i = 0; i < rings; i++) {
    const [a, b] = [0.425 + i * 0.115, 0.525 + i * 0.115],
      n = 24 + i * 6
    for (let k = 0; k < n; k++) {
      const [s, t] = [((k + 0.06) / n) * 6.2832, ((k + 0.94) / n) * 6.2832],
        at = (r: number, w: number): V3 => on(x + Math.cos(w) * r, y + Math.sin(w) * r, 0.011)
      m.face([at(a, s), at(b, s), at(b, t), at(a, t)], { mat: 'stone', tint: '#77736b', k: q.range(0.75, 1.15) })
    }
  }
  // the frame with a notched edge, the lid with a circle of slots round a plate of concrete. They lie beside each other, not on top: layers this thin would flicker
  const IRON: Paint = { mat: 'concrete', tint: '#6b6662' },
    SLOT: Paint = { mat: 'concrete', tint: '#2b2927' },
    turn = q() * 6,
    piece = (r0: number, r1: number, a: number, b: number, p: Paint) => {
      const at = (r: number, w: number): V3 => on(x + Math.cos(w + turn) * r, y + Math.sin(w + turn) * r, 0.013)
      m.face([at(r0, a), at(r1, a), at(r1, b), at(r0, b)], p)
    },
    /** A circle of `n` pieces, of which `share` is iron and the rest open. */
    circle = (r0: number, r1: number, n: number, p: Paint, share = 1) => {
      for (let i = 0; i < n; i++) {
        const [a, b, c] = [(i / n) * 6.2832, ((i + share) / n) * 6.2832, ((i + 1) / n) * 6.2832]
        piece(r0, r1, a, b, p)
        if (share < 1) piece(r0, r1, b, c, SLOT)
      }
    }
  m.face(
    Array.from({ length: 24 }, (_, k) =>
      on(x + Math.cos((k / 24) * 6.2832 + turn) * 0.225, y + Math.sin((k / 24) * 6.2832 + turn) * 0.225, 0.013),
    ),
    { mat: 'concrete', tint: '#77726c' },
  )
  circle(0.225, 0.24, 24, IRON)
  circle(0.24, 0.283, 18, IRON, 0.5)
  circle(0.283, 0.318, 24, IRON)
  circle(0.318, 0.325, 24, SLOT)
  circle(0.325, 0.382, 24, { mat: 'concrete', tint: '#65605c' })
  circle(0.382, 0.4, 44, IRON, 0.55)
}
/** A seam in the asphalt filled with tar, as uneven as the hand that poured it. */
export function tar(m: Mesh, line: readonly V2[], height = road) {
  const q = random(`tar ${line[0]}`),
    l = line.flatMap((a, i) => {
      const b = line[i + 1]
      if (!b) return [a]
      const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.3))
      return Array.from({ length: n }, (_, k): V2 => [
        a[0] + ((b[0] - a[0]) * k) / n + q.range(-0.02, 0.02),
        a[1] + ((b[1] - a[1]) * k) / n + q.range(-0.02, 0.02),
      ])
    }),
    off = mitres(l, false),
    side = l.map(([x, y], i) => {
      const w = i && i < l.length - 1 ? q.range(0.028, 0.05) : 0.012
      return [-w, w].map((e): V3 => [x + off[i][0] * e, y + off[i][1] * e, height(x, y) + 0.013])
    })
  m.paint({ mat: 'asphalt', tint: '#3d3e40' })
  for (let i = 0; i < l.length - 1; i++) {
    const [a, b, c, d] = [side[i][0], side[i + 1][0], side[i + 1][1], side[i][1]]
    m.face((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) > 0 ? [a, b, c, d] : [d, c, b, a])
  }
}
/** A box of the power company, scrawled and pasted over, in a guard of four tubes that meet above it. It faces south like the other things. */
function guarded(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    [w, d, h] = [0.86, 0.5, 1.3],
    f = new Face([0, -d / 2, 0], [0, -1, 0]),
    e = new Face([w / 2, 0, 0], [1, 0, 0]),
    GREYED: Paint = { mat: 'paint', tint: '#bfc0b9' },
    TUBE: Paint = { mat: 'paint', tint: '#a9adab' }
  out.hit.solid = true
  box(out.hit, [0, 0, 0], w + 0.2, d + 0.3, h, 0, 'plain')
  box(m, [0, 0, 0], w, d, h, 0, GREYED)
  if (!fine) return out
  box(m, [0, 0, h], w + 0.06, d + 0.06, 0.05, 0, { mat: 'paint', tint: '#8f918c' })
  f.panel(m, -0.012, 0.12, 0.012, h - 0.06, 0.008, { mat: 'plain', tint: '#5a5b57' })
  f.panel(m, -w / 2, 0, w / 2, 0.12, 0.008, { mat: 'concrete', tint: '#8c8a83' })
  for (const v of [0.55, 0.92]) f.block(m, 0.06, v, 0.2, v + 0.03, 0, 0.03, { mat: 'paint', tint: '#4e504e' })
  const q = random('guarded')
  for (const [g, r, n] of [
    [f, w / 2, 22],
    [e, d / 2, 16],
  ] as const)
    for (let i = 0; i < n; i++) {
      const [u, v, a, b] = [q.range(-r + 0.09, r - 0.09), q.range(0.18, h - 0.18), q.range(0.035, 0.09), q.range(0.04, 0.12)]
      // paper on paper: every scrap a hair further out than the one before
      g.panel(m, u - a, v - b, u + a, v + b, 0.012 + i * 0.0006, {
        mat: 'plain',
        tint: q.pick(['#d6d3c8', '#c9c5b8', '#e0ddd3', '#8f8d84', '#5d5b57', '#b9a08a', '#a7b0a4']),
        k: q.range(0.8, 1),
      })
    }
  for (const [g, u, v, l, high, a, line, tint] of [
    [f, -0.34, 0.5, 0.6, 0.18, 0.15, 0.02, '#2a2c30'],
    [f, 0.05, 0.85, 0.32, 0.12, 0.4, 0.014, '#8a2f35'],
    [f, -0.2, 0.95, 0.24, 0.1, 1.4, 0.012, '#33363a'],
    [e, -0.17, 0.6, 0.34, 0.16, 0.1, 0.018, '#2d4a78'],
    [e, 0.08, 0.55, 0.4, 0.09, 1.5, 0.011, '#2f3134'],
  ] as const)
    scrawl(m, g, [u, v], l, high, a, line, 0.028, tint)
  for (const [x, y] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    const [X, Y] = [(w / 2 + 0.09) * x, (d / 2 + 0.13) * y]
    tube(
      m,
      [
        [X, Y, -0.1],
        [X, Y, 1.4],
        [X * 0.93, Y * 0.93, 1.47],
        [0, 0, 1.78],
      ],
      0.022,
      7,
      TUBE,
    )
  }
  return out
}
/** Dry leaves that the wind leaves in the gutter. */
export function leaves(m: Mesh, line: readonly V2[], n: number, seed: string, h = 0.014) {
  const q = random(seed),
    p = stones(line),
    off = mitres(p, false)
  for (let i = 0; i < n; i++) {
    const k = Math.floor(q() * (p.length - 1)),
      d = -0.03 - q() * q() * 0.55,
      [x, y] = [
        p[k][0] + off[k][0] * d + q.range(-0.5, 0.5) * (p[k + 1][0] - p[k][0]),
        p[k][1] + off[k][1] * d + q.range(-0.5, 0.5) * (p[k + 1][1] - p[k][1]),
      ],
      a = q.range(0, 6.283),
      s = q.range(0.022, 0.045),
      z = road(x, y) + h,
      at = (u: number, v: number, h: number): V3 => [
        x + Math.cos(a) * u * s - Math.sin(a) * v * s,
        y + Math.sin(a) * u * s + Math.cos(a) * v * s,
        z + h,
      ]
    m.face([at(-1.3, 0, 0), at(0, -0.8, 0.004), at(1.3, 0, q.range(0, 0.02)), at(0, 0.8, 0.004)], {
      mat: 'plain',
      tint: q.pick(['#8a6a37', '#7a5a30', '#a08544', '#6b4f2e', '#9a7a3a']),
    })
  }
}
/** Weeds in the joint between wall and pavement, along a → b. */
export function weeds(m: Mesh, a: V2, b: V2, n: number, seed: string) {
  const q = random(seed)
  for (let i = 0; i < n; i++) {
    const k = q(),
      [x, y] = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k],
      z = ground(x, y),
      tint = q.pick(['#5f7a35', '#6f8a3f', '#7d8a4a', '#54692f'])
    for (let j = 0; j < 6; j++) {
      const w = q.range(0, 6.283),
        [u, v] = [Math.cos(w), Math.sin(w)],
        h = q.range(0.05, 0.17),
        s = q.range(0.006, 0.014),
        o = q.range(0, 0.05),
        ring: V3[] = [
          [x + u * o - v * s, y + v * o + u * s, z - 0.01],
          [x + u * o + v * s, y + v * o - u * s, z - 0.01],
          [x + u * (o + h * 0.5), y + v * (o + h * 0.5), z + h],
        ]
      m.face(ring, { mat: 'foliage', tint, k: q.range(0.8, 1.2) })
      m.face([...ring].reverse())
    }
  }
}

function build({ fine }: Context): Part {
  const all = new Part(),
    m = all.m,
    at = (x: number, y: number): V3 => [x, y, floor(x, y)]

  // the mouth of the street. North: signals for whoever comes from the palace, and the sign that this end is an exit
  mast(all, [51.6, 131.6], [52, 126.2], 6.05, 4.35, fine)
  mast(all, [49.4, 114.5], [45.3, 114.62], 6.15, 4.3, fine)
  head(m, looks(51.93, 127.5, walk(51.6, 131.6), 270), 0, 6, GREEN3, true)
  head(m, looks(45.5, 114.61, walk(49.4, 114.5), 180), 0, 6.05, RED3, true)
  mast(all, [34.3, 133.9], [38.8, 134.15], 6.05, 4.3, fine)
  head(m, looks(38.2, 134.12, walk(34.3, 133.9), 8), 0, 5.98, RED3, true)
  // tall lamps along Schlossplatz, thinner ones along the street
  lamp(all, 50.4, 116.2, 11.6, 272, fine, 0.095, 1.05, PALE)
  for (const [x, y] of [
    [50.75, 147.05],
    [50.2, 176.6],
    [49.25, 209.1],
  ])
    led(all, x, y, 9.7, 268, fine)
  parking(all, 50.2, 175, fine)
  for (const [x, y, to] of [
    [95.5, 119.4, 0],
    [125.9, 120.95, 8],
    [162.9, 115.85, 2],
    [201.5, 118.9, 345],
    [228.5, 139.46, 160],
  ])
    lamp(all, x, y, 8.3, to, fine)
  all.put(plants(fine), [0, 0, 0])
  all.put(guarded(fine), [230.45, 140.25, walk(230.45, 140.25)], facing(246))
  if (!fine) {
    lines(m)
    return shift(all)
  }

  const north = looks(51.6, 131.6, walk(51.6, 131.6), 270)
  noEntry(m, north, 4.15, 0.1)
  exempt(all, north, 3.66, 270, 'frei', 0.1)
  for (const [f, u] of [
    [looks(51.6, 131.6, walk(51.6, 131.6), 270), 0.27],
    [looks(51.6, 131.6, walk(51.6, 131.6), 180), 0.27],
  ] as const) {
    head(m, f, u, 2.62, GREEN, false)
    f.block(m, 0.04, 2.78, u, 2.81, -0.02, 0.02, HOUSING)
    f.block(m, 0.04, 2.43, u, 2.46, -0.02, 0.02, HOUSING)
  }
  stickers(m, at(51.6, 131.6), 0.076, 0.6, 2.1, 16, 'mast north')
  const south = looks(49.4, 114.5, walk(49.4, 114.5), 270)
  head(m, south, 0.27, 2.62, GREEN, false)
  south.block(m, 0.04, 2.78, 0.27, 2.81, -0.02, 0.02, HOUSING)
  south.block(m, 0.04, 2.43, 0.27, 2.46, -0.02, 0.02, HOUSING)
  stickers(m, at(49.4, 114.5), 0.076, 0.6, 2.1, 12, 'mast south')
  lathe(
    m,
    [50.4, 116.2, walk(50.4, 116.2) - 0.05],
    [
      [0.135, 0],
      [0.135, 0.45],
      [0.13, 0.47],
    ],
    12,
    { mat: 'metal', tint: '#53585a' },
  )

  // the south side of the mouth: no entry again, and what kind of street this is
  post(all, 52.3, 119.2, walk(52.3, 119.2), 0.038, 3.62, STEEL)
  const mouth = looks(52.3, 119.2, walk(52.3, 119.2), 270)
  noEntry(m, mouth, 3.28)
  exempt(all, mouth, 2.78, 270)
  head(m, looks(52.3, 119.2, walk(52.3, 119.2), 268), 0.24, 2.2, GREEN, false, 0.09)
  post(all, 54.2, 118.9, walk(54.2, 118.9), 0.03, 2.95, STEEL)
  const kind = looks(54.2, 118.9, walk(54.2, 118.9), 272)
  plate(m, kind, 0, 2.62, 0.62, 0.62, { mat: 'paint', tint: '#aeb1ad' }, 0.06, oblong(0, 2.62, 0.59, 0.59))
  flat(m, kind, oblong(0, 2.62, 0.59, 0.59), 0.06, WHITE, circle(0, 2.69, 0.19))
  disc(m, kind, 0, 2.69, 0.19, 0.06, BLUE, 24)
  velo(m, kind, 0, 2.7, 0.27, 0.068, WHITE)
  all.signs.push({ text: 'Fahrradstraße', at: kind.at(0, 2.405, 0.07), bearing: 272, w: 0.54, h: 0.1, kind: 'letters', fg: '#1d1d1c' })
  plate(m, kind, 0, 2.17, 0.42, 0.23, WHITE)
  all.signs.push({ text: 'Anlieger\nfrei', at: kind.at(0, 2.17, 0.07), bearing: 272, w: 0.38, h: 0.2, kind: 'letters', fg: '#1d1d1c' })

  // Schlossplatz: a path for bicycles beside one for people, no stopping, and where the water is for the fire brigade
  const shared = looks(50.75, 147.05, walk(50.75, 147.05), 180)
  beside(m, shared, 2.94, 2.42, 0.1)
  plate(m, shared, 0, 2.1, 0.2, 0.15, RED, 0.1, oblong(0, 2.1, 0.176, 0.126))
  flat(m, shared, oblong(0, 2.1, 0.176, 0.126), 0.1, WHITE)
  for (const [x, y, n] of [
    [50.75, 147.05, 12],
    [50.2, 176.6, 7],
    [49.25, 209.1, 9],
  ])
    stickers(m, at(x, y), 0.084, 0.9, 1.95, n, `led ${y}`)
  // the same signs south of the inn's door, then posts between the red path and the slabs, every two metres
  post(all, 47, 91.9, walk(47, 91.9), 0.038, 3.62, STEEL)
  beside(m, looks(47, 91.9, walk(47, 91.9), 184), 3.08, 2.56, 0.06)
  stickers(m, at(47, 91.9), 0.038, 0.7, 2, 9, 'pole inn')
  for (const [x, y, h] of [
    [46.88, 95.75, 0.92],
    [47.14, 97.62, 0.9],
    [47.37, 99.5, 0.93],
    [47.63, 101.4, 0.88],
    [47.87, 103.3, 0.92],
    [48.14, 105.3, 0.9],
    [48.42, 107.45, 0.93],
    [48.68, 109.4, 0.9],
  ])
    post(all, x, y, walk(x, y), 0.04, h, { mat: 'metal', tint: '#a39d8e' })
  // two lids of concrete in the slabs
  for (const [x, y, w, l] of [
    [50.65, 171.45, 0.62, 0.86],
    [50.05, 212.2, 0.7, 0.9],
  ]) {
    const [a, b, c, e] = [x - w / 2, x + w / 2, y - l / 2, y + l / 2],
      on = (p: number, q: number, h: number): V3 => [p, q, walk(p, q) + h]
    m.face([on(a, c, 0.006), on(b, c, 0.006), on(b, e, 0.006), on(a, e, 0.006)], { mat: 'metal', tint: '#5d5a55' })
    m.face([on(a + 0.03, c + 0.03, 0.013), on(b - 0.03, c + 0.03, 0.013), on(b - 0.03, e - 0.03, 0.013), on(a + 0.03, e - 0.03, 0.013)], {
      mat: 'concrete',
      tint: '#8d8981',
    })
  }

  // lamps: paper up to where an arm reaches
  for (const [x, y, n] of [
    [95.5, 119.4, 10],
    [125.9, 120.95, 26],
    [162.9, 115.85, 22],
    [201.5, 118.9, 16],
  ])
    (stickers(m, at(x, y), 0.103, 0.35, 0.8, n / 3, `foot ${x}`), stickers(m, at(x, y), 0.076, 1, 2.3, n, `lamp ${x}`))
  const [ax, ay] = [95.5, 119.4]
  for (const [a, b, tint, from, to] of [
    [0.95, 1.35, '#bdb7a8', 0, 6.2832],
    [1.4, 1.95, '#cfcac0', 3.4, 5.9],
    [1.97, 2.3, '#b47a4c', 2.9, 5.6],
    [2.32, 2.7, '#c9c6bd', 3.3, 5.7],
  ] as const)
    lathe(
      m,
      [ax, ay, walk(ax, ay)],
      [
        [0.083, a],
        [0.082, b],
      ],
      12,
      { mat: 'plain', tint },
      from,
      to,
    )
  const drive = looks(125.9, 120.95, walk(125.9, 120.95), 275)
  noEntry(m, drive, 2.95, 0.085)
  exempt(all, drive, 2.46, 275, 'frei', 0.085)
  const bend = looks(162.9, 115.85, walk(162.9, 115.85), 270)
  disc(m, bend, 0, 2.98, 0.21, 0.085, BACK, 24)
  exempt(all, bend, 2.6, 270, 'links', 0.085)

  // the lane beside no. 33: a dead end, and the pole with the street's name
  post(all, 119.35, 131.75, walk(119.35, 131.75), 0.03, 3.1, STEEL)
  const dead = looks(119.35, 131.75, walk(119.35, 131.75), 190)
  const tee: V2[] = [
    [-0.04, 2.7],
    [0.04, 2.7],
    [0.04, 2.94],
    [0.13, 2.94],
    [0.13, 3.01],
    [-0.13, 3.01],
    [-0.13, 2.94],
    [-0.04, 2.94],
  ]
  plate(m, dead, 0, 2.86, 0.42, 0.42, BLUE, 0.06, tee)
  flat(m, dead, [tee[0], tee[1], tee[2], tee[7]], 0.06, WHITE)
  flat(m, dead, oblong(0, 2.975, 0.26, 0.07), 0.06, RED)
  flat(m, dead, circle(0, 2.4, 0.2), 0.06, RED, circle(0, 2.4, 0.15))
  disc(m, dead, 0, 2.4, 0.15, 0.06, BLUE, 24)
  metal(m, dead, circle(0, 2.4, 0.2), 0.06)
  stroke(m, dead, [-0.115, 2.515], [0.115, 2.285], 0.045, 0.068, RED)
  post(all, 122.2, 127.95, walk(122.2, 127.95), 0.03, 3.05, STEEL)
  all.signs.push({
    text: 'Frauenstraße',
    at: [121.77, 127.98, walk(122.2, 127.95) + 2.93],
    bearing: 187,
    w: 0.86,
    h: 0.18,
    kind: 'street',
    fg: '#1f1f1e',
    bg: '#e6e4dc',
  })
  // a painted triangle of the neighbourhood under it, all greys by now
  const art = looks(122.2, 127.95, walk(122.2, 127.95), 268),
    tri = (r: number): V2[] => [-150, -30, 90].map(a => [Math.cos((a * Math.PI) / 180) * r, 2.42 + Math.sin((a * Math.PI) / 180) * r])
  flat(m, art, tri(0.42), 0.05, { mat: 'paint', tint: '#c3c7c2' })
  metal(m, art, tri(0.42), 0.05)
  for (const [u, v, w, h, tint] of [
    [-0.17, 2.3, 0.13, 0.1, '#8d9a94'],
    [0.02, 2.29, 0.11, 0.08, '#a9b1ab'],
    [0.17, 2.3, 0.1, 0.11, '#7f8a87'],
    [-0.05, 2.45, 0.12, 0.12, '#94a09b'],
    [0.09, 2.46, 0.09, 0.1, '#a6ada6'],
    [0, 2.63, 0.09, 0.09, '#87938f'],
  ] as const)
    flat(m, art, oblong(u, v, w, h), 0.058, { mat: 'paint', tint })
  stickers(m, at(122.2, 127.95), 0.031, 0.8, 2, 8, 'corner')

  // planters: the plates that warn drivers
  warning(m, looks(121.675, 126.45, road(122.2, 126.45), 270), 0.57, 0.18, 0.17, 0.55, 0.012)
  warning(m, looks(126.55, 125.58, road(126, 125.65), 97), -0.55, 0.18, 0.17, 0.55, 0.012)
  warning(m, looks(110.97, 127.4, road(110.42, 127.4), 90), -0.52, 0.18, 0.17, 0.55, 0.012)
  warning(m, looks(239.13, 136.23, road(239.75, 136.5), 246.5), -0.58, 0.18, 0.17, 0.55, 0.012)
  warning(m, looks(249.61, 141.21, road(249, 140.95), 66.5), 0.45, 0.18, 0.17, 0.55, 0.012)
  // a tall lamp between them, with a sign on it for those who come from the church
  led(all, 248.6, 139, 9.6, 337, true)
  const tall = looks(248.6, 139, walk(248.6, 139), 66)
  noStop(m, tall, 0, 3.12, 0.09)
  plate(m, tall, 0, 2.72, 0.33, 0.33, WHITE, 0.09)
  for (const v of [2.8, 2.73, 2.66]) stroke(m, tall, [-0.12, v], [v === 2.66 ? 0.03 : 0.12, v], 0.025, 0.097, BLACK)
  // who comes out of Krummer Timpen gives way and drives straight on or to the left
  post(all, 237.42, 130.2, walk(237.42, 130.2), 0.032, 4.12, STEEL)
  const mouthway = looks(237.42, 130.2, walk(237.42, 130.2), 190)
  giveWay(m, mouthway, -0.27, 3.8, 0.05)
  flat(m, mouthway, circle(-0.27, 3.17, 0.3), 0.05, WHITE, circle(-0.27, 3.17, 0.287))
  disc(m, mouthway, -0.27, 3.17, 0.287, 0.05, BLUE, 26)
  metal(m, mouthway, circle(-0.27, 3.17, 0.3), 0.05)
  for (const [a, b, w] of [
    [[-0.2, 2.98], [-0.2, 3.3], 0.055],
    [[-0.2, 3.1], [-0.38, 3.1], 0.055],
    [[-0.2, 3.36], [-0.28, 3.25], 0.05],
    [[-0.2, 3.36], [-0.12, 3.25], 0.05],
    [[-0.46, 3.1], [-0.35, 3.18], 0.05],
    [[-0.46, 3.1], [-0.35, 3.02], 0.05],
  ] as [V2, V2, number][])
    stroke(m, mouthway, a, b, w, 0.058, WHITE)
  plate(m, mouthway, -0.24, 2.7, 0.42, 0.33, WHITE, 0.05)
  velo(m, mouthway, -0.24, 2.755, 0.25, 0.058, BLACK)
  all.signs.push({ text: 'frei', at: mouthway.at(-0.24, 2.595, 0.06), bearing: 190, w: 0.3, h: 0.1, kind: 'letters', fg: '#1d1d1c' })
  for (const v of [3.72, 3.88, 3.1, 3.25, 2.7]) mouthway.block(m, -0.1, v, 0.045, v + 0.03, -0.04, 0.045, STEEL)
  stickers(m, at(237.42, 130.2), 0.033, 0.8, 2, 9, 'timpen')
  // the lane to the church is closed to cars from this side
  post(all, 230.9, 139, walk(230.9, 139), 0.032, 3.66, STEEL)
  const corner = looks(230.9, 139, walk(230.9, 139), 215),
    onward = looks(230.9, 139, walk(230.9, 139), 69)
  first(m, onward, 0, 3.12, 0.05)
  noStop(m, onward, 0, 2.48, 0.05)
  noEntry(m, corner, 2.78)
  exempt(all, corner, 2.26, 215)
  stickers(m, at(230.9, 139), 0.033, 0.9, 1.9, 7, 'church')
  // and the board where the row of bicycles begins on the road
  post(all, 70.75, 127.5, road(70.75, 127.5), 0.025, 1.25, STEEL)
  box(m, [70.75, 127.5, road(70.75, 127.5)], 0.42, 0.75, 0.09, 0, { mat: 'plain', tint: '#2b2c2d' })
  warning(m, looks(70.75, 127.5, road(70.75, 127.5), 270), 0, 0.28, 0.25, 0.95, 0.03)

  // posts that keep cars from the pavement, and the old ones that close the avenue
  const stripe = striped(),
    stone = old(),
    q = random('posts')
  for (const [x, y] of [
    [97.6, 117.2],
    [99.3, 117.4],
  ])
    all.put(stripe, at(x, y), q.range(0, 6))
  for (const [x, y] of [
    [18.7, 119.8],
    [18.8, 121.3],
    [18.9, 122.9],
    [19.5, 132.8],
    [19.7, 134.5],
    [19.8, 136],
  ])
    all.put(stone, [x, y, land(x, y) + 0.05], q.range(-0.12, 0.12))

  // bins of no. 15, the grey box beside no. 24, a lid of rusty steel in the pavement
  for (const [i, lid] of ['#33373a', '#c3a02a', '#27466f', '#33373a'].entries())
    all.put(bin(lid), at(186.1 + i * 0.66, 115.42 + i * 0.05), Math.PI + 0.1 + q.range(-0.06, 0.06))
  box(m, [102.3, 114.75, ground(102.3, 114.75) - 0.05], 1.85, 0.55, 1.28, 0.02, { mat: 'paint', tint: '#a8aca9' })
  for (const x of [101.7, 102.32, 102.93])
    box(m, [x, 115.035, ground(102.3, 114.75) + 0.12], 0.56, 0.012, 1, 0.02, { mat: 'paint', tint: '#b4b8b5' })
  const lid = (u: number, v: number, h: number): V3 => {
    const [x, y] = [141.3 + u * 0.989 + v * 0.148, 118.05 - u * 0.148 + v * 0.989]
    return [x, y, floor(x, y) + h]
  }
  m.face([lid(-0.62, -0.36, 0.006), lid(0.62, -0.36, 0.006), lid(0.62, 0.36, 0.006), lid(-0.62, 0.36, 0.006)], {
    mat: 'concrete',
    tint: '#5b5550',
  })
  for (let i = 0; i < 9; i++)
    for (let k = 0; k < 5; k++)
      m.face(
        [
          [-0.028, -0.01],
          [0.028, -0.01],
          [0.028, 0.01],
          [-0.028, 0.01],
        ].map(([a, b]) => lid(-0.52 + i * 0.13 + a, -0.26 + k * 0.13 + b, 0.011)),
        { mat: 'concrete', tint: '#777069' },
      )
  // the arrow for those who leave the street, drawn from the photo: a bent shaft and a head with one barb
  const ARROW: V2[] = [
    [63.12, 127.06],
    [63.16, 127.36],
    [62.44, 127.35],
    [61.76, 127.33],
    [61.08, 127.32],
    [60.24, 127.33],
    [59.86, 127.5],
    [60.58, 127.52],
    [60.09, 127.7],
    [59.56, 127.84],
    [58.92, 127.68],
    [58.35, 127.5],
    [58.8, 127.5],
    [59.07, 127.47],
    [59.37, 127.4],
    [59.74, 127.12],
    [60.17, 127.08],
    [61, 127.08],
    [61.83, 127.07],
    [62.51, 127.07],
  ]
  m.face(
    ARROW.map(([x, y]): V3 => [x, y, lay(x, y) + 0.008]),
    { mat: 'plain', tint: '#d6d5ce' },
  )
  for (const [x, y, n] of [
    [33.7, 124.9, 0],
    [33.75, 123.6, 0],
    [45.5, 125.5, 0],
    [47.65, 119.3, 1],
    [48.45, 127.9, 1],
    [52.8, 121.9, 0],
    [46, 170.3, 0],
    [116.9, 125, 0],
    [146, 120.2, 0],
    [175.6, 118.4, 0],
    [179.7, 119.9, 0],
    [198.3, 120.6, 0],
    [204.3, 124.9, 0],
    [227.43, 132.2],
    [228.55, 133.05],
    [235.06, 136.94, 1],
  ])
    manhole(m, x, y, n ?? 0, onRoad)
  for (const [x, y] of [
    [229.71, 133.28],
    [229.45, 132.62],
  ])
    lathe(
      m,
      [x, y, lay(x, y)],
      [
        [0.16, 0],
        [0.16, 0.012],
        [0.12, 0.014],
        [0.12, 0.009],
        [0, 0.009],
      ],
      14,
      { mat: 'concrete', tint: '#5c5651' },
    )
  // seams that were poured with tar where the crossing was opened and closed again
  for (const l of [
    [
      [227.62, 132.42],
      [228.28, 132.88],
    ],
    [
      [228.78, 133.27],
      [229.3, 133.6],
      [229.97, 134.02],
      [231.34, 134.79],
      [232.73, 135.58],
      [234.4, 136.52],
    ],
    [
      [229.36, 131.32],
      [229.3, 131.13],
      [229.14, 130.94],
      [229.1, 130.77],
      [229.23, 130.5],
      [229.34, 130.17],
    ],
    [
      [232.7, 138.4],
      [233.4, 137.7],
      [233.97, 136.78],
      [235.07, 134.8],
      [235.94, 133.14],
    ],
  ] as V2[][])
    tar(m, l, lay)

  // no. 24 has put its chairs out
  const seat = chair(),
    top = table()
  for (const [x, y, turn, sides] of [
    [85.9, 119.98, 0, 2],
    [88.4, 120.02, 0, 2],
    [90.9, 120.05, 0, 2],
    [96.7, 118.75, 0.35, 4],
    [95.2, 117.1, -0.2, 3],
  ]) {
    const z = walk(x, y)
    all.put(top, [x, y, z], turn)
    for (let i = 0; i < sides; i++) {
      const a = turn + (sides === 2 ? (i ? Math.PI / 2 : -Math.PI / 2) : (i * Math.PI) / 2) + q.range(-0.18, 0.18)
      all.put(seat, [x - Math.sin(a) * -0.62, y - Math.cos(a) * 0.62 * -1, z], Math.PI - a + Math.PI * 1)
    }
  }
  all.put(sandwich('Heute\nSuppe &\nStreuselkuchen'), at(83.4, 120.25), Math.PI / 2 - 0.15)
  all.put(sandwich('Öfen\nund\nKamine'), at(74.6, 130.05), Math.PI / 2 + 0.1)

  // bicycles that need no rack
  const BIKES: [x: number, y: number, bearing: number, kind: BikeKind, tint: string, basket: boolean, lean: number][] = [
    [126.15, 120.55, 100, 'trekking', '#5fa3ad', false, -0.06],
    [102.4, 119.7, 95, 'trekking', '#8f9da6', false, 0.05],
    [161.3, 114.72, 88, 'holland', '#1d1f20', true, 0.08],
    [200.7, 118.55, 40, 'trekking', '#2f3f58', false, 0.09],
    [201.9, 118.3, 100, 'diamond', '#7c8285', false, -0.07],
    [202.5, 119.15, 20, 'holland', '#1b1d1e', true, -0.08],
    [205.3, 118.15, 75, 'holland', '#20282c', false, 0.09],
    [207.6, 118.75, 256, 'trekking', '#6c2c2a', true, -0.09],
    [134.6, 117.0, 98, 'holland', '#1c1e1f', true, 0.08],
    [152.6, 114.95, 278, 'trekking', '#8b9a86', false, -0.08],
    [126.7, 127.15, 200, 'holland', '#26282a', false, 0.05],
    [58.9, 118.0, 88, 'trekking', '#30343a', false, 0.08],
    [66.4, 118.45, 266, 'holland', '#5a2a2c', true, -0.08],
    [217.4, 131.05, 252, 'holland', '#1b1d1e', false, 0.08],
    [232.05, 140.2, 66, 'holland', '#b9727c', false, 0.1],
    [231.1, 142.55, 66, 'trekking', '#3c4043', false, 0.07],
    // at the white stairs of the Vom-Stein-Haus and along Schlossplatz 38
    [53.78, 173.35, 350, 'trekking', '#26292c', true, 0.09],
    [53.62, 171.95, 8, 'diamond', '#9a978b', false, 0.08],
    [53.66, 170.9, 186, 'holland', '#a8a496', true, -0.1],
    [53.42, 169.75, 14, 'trekking', '#7fb0ad', false, 0.1],
    [53.2, 161.55, 356, 'diamond', '#3a3532', false, 0.08],
    [53.36, 157.05, 184, 'holland', '#8c8f8b', false, -0.08],
    [53.42, 155, 172, 'trekking', '#4b3b30', true, -0.09],
    [53.55, 151.75, 4, 'trekking', '#6e7577', false, 0.08],
    [53.62, 149.85, 350, 'holland', '#1c1e1f', true, 0.09],
    // red, beside the door of the inn
    [49, 91.15, 172, 'holland', '#a3262b', true, -0.08],
  ]
  for (const [x, y, b, k, tint, basket, lean] of BIKES) all.put(cycle(k, tint, basket, lean, fine), at(x, y), facing(b))

  // edges, last because they are many
  const r = random('kerbs')
  for (const l of KERBS) kerb(m, l, r)
  skin(m)
  leaves(m, KERBS[0].slice(1, -9), 260, 'south', 0.027)
  leaves(
    m,
    KERBS[0].filter(q => q[0] >= 108 && q[0] <= 124),
    160,
    'heap',
    0.028,
  )
  leaves(m, KERBS[2], 90, 'north', 0.027)
  for (const [a, b, n] of [
    [[132.9, 117.52], [156.4, 114.18], 60],
    [[113.4, 117.42], [125.1, 117.74], 16],
    [[99, 114.45], [113, 114.4], 26],
    [[52.4, 116.98], [62.5, 117.72], 14],
    [[203, 117.1], [215, 120.35], 18],
  ] as [V2, V2, number][])
    weeds(m, a, b, n, `weeds ${a[0]}`)
  return shift(all)
}
/** Everything above is in the block's own metres and in heights above the sea. */
function shift(all: Part) {
  return new Part().put(all, [-130, -123, -56])
}

export default landmark({
  title: 'Frauenstraße: Bordsteine, Masten und was am Straßenrand steht',
  sources: [
    'Mapillary, ride by Morina through Frauenstraße, 29 August 2025, CC BY-SA 4.0: https://www.mapillary.com/app/?pKey=1302814541496611',
    'Aerial picture and terrain: Geobasis NRW, dl-de/zero-2-0',
  ],
  at: [130, 123],
  bearing: 180,
  z: 56,
  build,
})
