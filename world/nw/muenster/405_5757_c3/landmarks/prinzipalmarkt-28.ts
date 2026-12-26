// Prinzipalmarkt 28: the corner house of the row. To the street a sandstone front of four tall windows a floor, a long iron
// balcony and two wide arches on short round columns; along Michaelisplatz a plastered side of eighteen windows over a
// ground floor of ashlar with six shop windows; a third arch where the passage turns the corner; one hipped roof over both.
//
// The front is modelled like its neighbours (markt-parts.ts). The south side is a house front of its own: it is drawn as one
// faces it, s runs from its west end (0) to the corner (S), and is then turned into its place.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import { cross, type Mesh, type Paint, sub, unit, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { mannequin, shine } from './markt-laden.ts'
import {
  type Arch,
  archStones,
  BLACK,
  F,
  frontRing,
  hopper,
  houseNo,
  lampOf,
  lineOf,
  name,
  PALE,
  passage,
  PIPE,
  site,
} from './markt-parts.ts'

// ---- colours: measured against the white window frames and against No 30/31 in three photos ------------------
const FRONT: Paint = { mat: 'stone', tint: '#aa9c8b' }, // piers and lintels of the front, big smooth blocks
  JOINT: Paint = { mat: 'stone', tint: '#7a6f61' },
  RUSTY: Paint = { mat: 'stone', tint: '#9c826c' }, // older stones at the party wall, red with iron
  TRIM: Paint = { mat: 'stone', tint: '#9c8f7d' }, // strings and sills, greyer than the wall
  ARCADE: Paint = { mat: 'dressed', tint: '#a89a86', uv: 1.15 },
  VOUSSOIR: Paint = { mat: 'stone', tint: '#a99b88' },
  HEAD: Paint = { mat: 'stone', tint: '#a3957f' },
  ROUGH: Paint = { mat: 'gravel', tint: '#a3957f', uv: 2 }, // hammered stone
  PLASTER: Paint = { mat: 'plaster', tint: '#cecbc3' },
  QUOIN: Paint = { mat: 'stone', tint: '#a59a84' },
  ASHLAR: Paint = { mat: 'dressed', tint: '#b2a590', uv: 1.25 }, // ground floor of the south side, cleaner than the front
  FRAME: Paint = { mat: 'stone', tint: '#a2947b' },
  COVE: Paint = { mat: 'paint', tint: '#6a624e' },
  EAVES: Paint = { mat: 'stone', tint: '#8f8573' },
  GUTTER: Paint = { mat: 'metal', tint: '#4a4c47' },
  ROOF: Paint = { mat: 'roof-tile', tint: '#7f4c3a' },
  HIP: Paint = { mat: 'roof-tile', tint: '#824d3b' },
  WHITE = '#e4e3dc', // window frames
  WOOD: Paint = { mat: 'paint', tint: WHITE },
  BROWN: Paint = { mat: 'paint', tint: '#5d463c' }, // dormers
  SHEET: Paint = { mat: 'metal', tint: '#45403c' },
  LEAD: Paint = { mat: 'metal', tint: '#8f9294' },
  BRONZE: Paint = { mat: 'metal', tint: '#7a6448' }, // frames of the shop in the passage
  OAK: Paint = { mat: 'paint', tint: '#54402f' }, // the low window beside them
  STEEL: Paint = { mat: 'metal', tint: '#34353a' } // frames of the shop windows on the south side

// ---- measures, metres; heights above the pavement in the middle of the front -----------------------------------
const L = 7.445, // the front, from the corner to the party wall of No 29
  WEST: V3 = [-3.157, 20.246, 0], // west end of the south side, seen from the front
  S = Math.hypot(WEST[0], WEST[1]), // length of the south side
  TURN = Math.atan2(-WEST[1], -WEST[0]),
  DEEP = 0.25, // how far everything reaches below the pavement, which slopes a little
  T = 0.62, // the front wall
  D = 3.5, // from the front to the shop
  CEIL = 4,
  HEADTOP = 2.235, // top of the column heads, where the arches begin
  FLOOR1 = 4.55, // where ashlar ends and the upper floors begin, hidden behind the lower string
  TOP = 13.66, // top of the walls, hidden behind the eaves
  /** The arches of the front. */ ARCHES: Arch[] = [
    { u0: 0.47, u1: 3.34, spring: HEADTOP, rise: 1.515 },
    { u0: 3.95, u1: 6.97, spring: HEADTOP, rise: 1.535 },
  ],
  AXES = [1.308, 2.875, 4.437, 5.997], // the windows of the front
  W = 1.305,
  /** Every window of the front has a lintel of one stone; these are the joints between them, over the middle of the piers. */ JOINTS = [
    0.53, 2.105, 3.66, 5.22, 6.77,
  ],
  /** Heads of the windows and where their lintels end. */ LINTELS: V2[] = [
    [7.59, 7.91],
    [10.5, 10.86],
    [13.31, TOP],
  ],
  /** Joints of the piers between the windows. */ PIERS = [
    [FLOOR1, 5.98, 7.34, 7.59],
    [8.01, 8.65, 10.26, 10.5],
    [10.86, 11.56, 13.08, 13.31],
  ],
  /** Corner stones, from below: upper edge and how far they reach into the south side. */ STONES: readonly (readonly [
    top: number,
    long: number,
  ])[] = [
    [4.93, 0.52],
    [5.31, 0.41],
    [5.7, 0.17],
    [5.98, 0.41],
    [6.22, 0.24],
    [6.6, 0.41],
    [7, 0.24],
    [7.34, 0.41],
    [7.59, 0.24],
    [7.91, 0.41],
    [8.06, 0.24],
    [8.46, 0.41],
    [8.65, 0.24],
    [9, 0.41],
    [9.38, 0.24],
    [9.57, 0.41],
    [9.92, 0.24],
    [10.26, 0.41],
    [10.5, 0.24],
    [10.86, 0.41],
    [10.98, 0.24],
    [11.15, 0.41],
    [11.36, 0.24],
    [11.56, 0.41],
    [11.87, 0.24],
    [12.35, 0.41],
    [12.77, 0.24],
    [13.08, 0.41],
    [13.31, 0.24],
    [TOP, 0.41],
  ]
/** Two rolls one above the other: the profile of all strings of the house, [out of the wall, up]. */
const ROLLS: V2[] = [
  [0, 0],
  [0.028, 0.004],
  [0.045, 0.028],
  [0.04, 0.056],
  [0.022, 0.068],
  [0.024, 0.074],
  [0.05, 0.086],
  [0.06, 0.112],
  [0.045, 0.142],
  [0, 0.15],
]
const EAVES_AT = 14.1, // height of the roof's edge over the gutter
  KINK = 15.17, // the roof is flatter below this height
  RIDGE = 19.73,
  OVER = 0.42 // how far the roof stands out

/** A point of the south side (s along it, d out of it) in the coordinates of the front. */
const south = (s: number, d: number, z: number): V3 => [
  WEST[0] + s * Math.cos(TURN) + d * Math.sin(TURN),
  WEST[1] + s * Math.sin(TURN) - d * Math.cos(TURN),
  z,
]
const flat = (q: V3): V2 => [q[0], q[1]]
const quad = (u0: number, v0: number, u1: number, v1: number, d = 0): V3[] => [
  F.at(u0, v0, d),
  F.at(u1, v0, d),
  F.at(u1, v1, d),
  F.at(u0, v1, d),
]
const tone = (p: Paint, k: number): Paint => ({ ...(typeof p === 'object' ? p : { mat: p }), k })

// ---- small things both sides use -------------------------------------------------------------------------------
/** Stones of the front above the arcade, one by one. The joints are the dark ground a finger's breadth behind them; each stone leaves
 *  one free above it and to its right, unless a window begins there. At the corner they are the stones of the south side. */
function stones(m: Mesh, holes: V3[][], fine: boolean) {
  if (!fine) return m.face(quad(0, FLOOR1, L, TOP), FRONT)
  m.face(quad(0, FLOOR1, L, TOP, -0.012), JOINT, holes)
  const r = random('front28'),
    edge = (u: number) => u > L - 0.01 || AXES.some(a => Math.abs(Math.abs(u - a) - W / 2) < 0.001),
    stone = (a: number, v0: number, b: number, v1: number, p = FRONT) =>
      m.face(quad(a, v0, b - (edge(b) ? 0 : 0.008), v1 - 0.008), tone(p, r.range(0.93, 1.05))),
    [left, right] = [AXES[0] - W / 2, AXES[3] + W / 2]
  STONES.forEach(([top, long], i) => {
    const v0 = i ? STONES[i - 1][0] : FLOOR1,
      over = LINTELS.some(q => q[1] === top),
      e = over ? JOINTS[0] : left
    if (long > 0.3) stone(0, v0, 0.15, top)
    stone(long > 0.3 ? 0.15 : 0, v0, e, top)
    // small stones full of iron at the party wall, most of them under the eaves
    const x = over ? JOINTS[4] : right,
      iron = [7.91, 11.36, 11.87, 12.35, 12.77, 13.31].includes(top)
    if (!iron) return stone(x, v0, L, top)
    const [y, z] = [6.86 + r() * 0.16, (v0 + top) / 2]
    stone(x, v0, y, top)
    if (top - v0 < 0.35) return stone(y, v0, L, top, RUSTY)
    stone(y, v0, L, z, RUSTY)
    stone(y, z, L, top)
  })
  for (const [v0, v1] of LINTELS) for (let k = 0; k < 4; k++) stone(JOINTS[k], v0, JOINTS[k + 1], v1)
  stone(left, 7.91, right, 8.018)
  for (const l of PIERS) for (let k = 0; k < 3; k++) for (let i = 0; i < 3; i++) stone(AXES[k] + W / 2, l[i], AXES[k + 1] - W / 2, l[i + 1])
}
/** Flat iron bar between two points of a wall, without its back, which nobody sees. */
function bar(m: Mesh, a: V2, b: V2, w: number, d0: number, d1: number) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    x = (-(b[1] - a[1]) / l) * w * 0.5,
    y = ((b[0] - a[0]) / l) * w * 0.5,
    q: V2[] = [
      [a[0] - x, a[1] - y],
      [b[0] - x, b[1] - y],
      [b[0] + x, b[1] + y],
      [a[0] + x, a[1] + y],
    ]
  m.face(q.map(e => F.at(e[0], e[1], d1)))
  m.face([F.at(...q[0], d0), F.at(...q[1], d0), F.at(...q[1], d1), F.at(...q[0], d1)])
  m.face([F.at(...q[2], d0), F.at(...q[3], d0), F.at(...q[3], d1), F.at(...q[2], d1)])
}
/** Opening of a shop: reveal, metal frame, clear glass. Its glass lies `deep` behind the plane `d` of the wall. */
function glazing(
  out: Part,
  f: Face,
  b: { u0: number; u1: number; v0: number; v1: number },
  o: { d?: number; deep: number; wall: Paint; frame: Paint; w: number; posts?: number[]; beams?: number[] },
) {
  const m = out.m,
    { u0, u1, v0, v1 } = b,
    { d = 0, deep, w } = o,
    e = d - deep,
    B = (a: number, c: number, g: number, h: number, front = e + 0.05) => f.block(m, a, c, g, h, e - 0.02, front, o.frame)
  for (const [p, q] of [
    [
      [u0, v0],
      [u1, v0],
    ],
    [
      [u1, v0],
      [u1, v1],
    ],
    [
      [u1, v1],
      [u0, v1],
    ],
    [
      [u0, v1],
      [u0, v0],
    ],
  ] as [V2, V2][])
    m.face([f.at(...p, d), f.at(...q, d), f.at(...q, e), f.at(...p, e)], o.wall)
  B(u0, v0, u0 + w, v1)
  B(u1 - w, v0, u1, v1)
  B(u0 + w, v1 - w, u1 - w, v1)
  B(u0 + w, v0, u1 - w, v0 + w)
  for (const u of o.posts ?? []) B(u - w * 0.5, v0 + w, u + w * 0.5, v1 - w, e + 0.045)
  for (const v of o.beams ?? []) B(u0 + w, v - w * 0.5, u1 - w, v + w * 0.5, e + 0.04)
  out.clear.face(
    [f.at(u0 + w, v0 + w, e + 0.01), f.at(u1 - w, v0 + w, e + 0.01), f.at(u1 - w, v1 - w, e + 0.01), f.at(u0 + w, v1 - w, e + 0.01)],
    'plain',
  )
}
/** Half-round tiles over a hip or the ridge, from a up to b; each covers the end of the one before. */
function coverTiles(m: Mesh, a: V3, b: V3, sides: number) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
    n = Math.max(1, Math.round(l / 0.36)),
    t: V3 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l],
    h = Math.hypot(t[0], t[1]),
    r: V3 = [t[1] / h, -t[0] / h, 0], // to the right of the way up
    up: V3 = [(-t[0] * t[2]) / h, (-t[1] * t[2]) / h, h],
    tones = random(`tiles${a[0]}${a[2]}`),
    at = (s: number, R: number, i: number): V3 => {
      const w = -1.05 + ((Math.PI + 2.1) * i) / sides // well past the half, down to the tiles on both sides
      return [0, 1, 2].map(k => a[k] + t[k] * s + (r[k] * Math.cos(w) + up[k] * Math.sin(w)) * R) as unknown as V3
    }
  for (let j = 0; j < n; j++) {
    const [s0, s1] = [(l * j) / n - 0.03, (l * (j + 1)) / n]
    m.paint(tone(HIP, tones.range(0.86, 1.06)))
    for (let i = 0; i < sides; i++) m.face([at(s0, 0.135, i), at(s1, 0.105, i), at(s1, 0.105, i + 1), at(s0, 0.135, i + 1)])
    m.face(
      Array.from({ length: sides + 1 }, (_, i) => at(s0, 0.135, i)),
      tone(HIP, 0.6),
    )
  }
}

// ---- the columns -----------------------------------------------------------------------------------------------
/** Head of a column: a smooth slab over a cushion the mason left rough, which goes over into the round shaft below. `plan` is the
 *  outline of the slab, counter-clockwise from above, `c` the axis. With `half` the edge from the last to the first point lies in the party wall. */
function headOf(m: Mesh, plan: V2[], c: V2, seed: number, half = false) {
  const r = random(`head${seed}`),
    sides = half ? plan.length - 1 : plan.length,
    // height, and how far the way from the round shaft to the outline of the slab is done
    levels: V2[] = [
      [1.85, 0],
      [1.868, 0.42],
      [1.892, 0.76],
      [1.93, 0.93],
      [1.985, 1],
      [2.06, 1.012],
      [2.137, 1],
    ]
  for (let i = 0; i < sides; i++) {
    const [a, b] = [plan[i], plan[(i + 1) % plan.length]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.round(l / 0.1)),
      side: V2 = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l],
      at = levels.map(([v, f], j) =>
        Array.from({ length: n + 1 }, (_, k): V3 => {
          const q: V2 = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n],
            [dx, dy] = [q[0] - c[0], q[1] - c[1]],
            d = Math.hypot(dx, dy),
            R = 0.315 * (1 - f) + (d - 0.006) * f,
            // edges and rims are straight, only what lies between them is uneven
            e = k && k < n && j > 1 && j < levels.length - 1 ? r.range(-0.009, 0.005) : 0
          return [
            half && Math.abs(q[0] - plan[0][0]) < 1e-6 ? q[0] : c[0] + (dx / d) * R + side[0] * e,
            c[1] + (dy / d) * R + side[1] * e,
            v,
          ]
        }),
      ),
      N = (j: number, k: number): V3 => {
        const p = (x: number, y: number) => at[Math.max(0, Math.min(levels.length - 1, x))][Math.max(0, Math.min(n, y))]
        return unit(cross(sub(p(j, k + 1), p(j, k - 1)), sub(p(j + 1, k), p(j - 1, k))))
      }
    m.paint(ROUGH)
    m.sheet(levels.length, n + 1, (j, k) => ({
      p: at[j][k],
      n: N(j, k),
      u: (l * k) / n + i * 0.7,
      v: levels[j][0] - (1 - levels[j][1]) * 0.12,
    }))
  }
  // a dark groove, then the slab
  const slab = (z0: number, z1: number, k: number, p: Paint, lids: boolean) => {
    const q = plan.map((e): V2 => [half && Math.abs(e[0] - plan[0][0]) < 1e-6 ? e[0] : c[0] + (e[0] - c[0]) * k, c[1] + (e[1] - c[1]) * k])
    m.paint(p)
    for (let i = 0; i < sides; i++) {
      const [a, b] = [q[i], q[(i + 1) % q.length]]
      m.face([
        [a[0], a[1], z0],
        [b[0], b[1], z0],
        [b[0], b[1], z1],
        [a[0], a[1], z1],
      ])
    }
    if (!lids) return
    m.face(q.map((e): V3 => [e[0], e[1], z1]))
    m.face(q.map((e): V3 => [e[0], e[1], z0]).reverse())
  }
  slab(2.13, 2.156, 0.965, tone(HEAD, 0.55), false)
  slab(2.156, HEADTOP, 1, HEAD, true)
}
/** Round shaft with a slight swelling and a ring at its neck. */
function shaft(out: Part, c: V2, fine: boolean, half = false) {
  const [from, to] = half ? [Math.PI / 2, Math.PI * 1.5] : [0, Math.PI * 2]
  box(out.hit, [c[0], c[1], -DEEP], half ? 0.3 : 0.6, 0.62, HEADTOP + DEEP, 0, 'plain')
  if (!fine)
    return lathe(
      out.m,
      [c[0], c[1], 0],
      [
        [0.32, -DEEP],
        [0.31, 1.86],
        [0.43, 1.98],
        [0.43, HEADTOP],
      ],
      half ? 3 : 6,
      HEAD,
      from,
      to,
    )
  lathe(
    out.m,
    [c[0], c[1], 0],
    [
      [0.322, -DEEP],
      [0.319, 0.6],
      [0.305, 1.79],
      [0.324, 1.799],
      [0.331, 1.83],
      [0.324, 1.86],
    ],
    half ? 14 : 28,
    { mat: 'stone', tint: '#a89a84' },
    from,
    to,
  )
}

// ---- the front -------------------------------------------------------------------------------------------------
const LOOK: WindowLook = {
  w: W - 0.07,
  h: 2,
  sill: 0,
  sashes: 2,
  transom: 0,
  bars: [2, 2],
  frame: WHITE,
  fw: 0.115,
  deep: 0.2,
  arch: 0,
  room: 'office',
}
/** One bay of the front: a tall niche between two piers. In it, from below, a panel of five flat ribs, a sill rounded like a roll and
 *  the window. `sill` is the lower edge of the sill, `panes` where the window begins; without a sill it is a glass door to the balcony. */
function niche(
  h: number,
  o: { sill?: number; panes: number; seed: number; bars: [number, number]; room: WindowLook['room'] },
  fine: boolean,
): Part {
  const out = new Part(),
    m = out.m,
    a = W / 2,
    b = a - 0.035, // the reveal is slanted for the first seven centimetres
    look = { ...LOOK, bars: o.bars, room: o.room },
    s = o.sill
  if (!fine) {
    if (s) m.face(quad(-a, 0, a, s + 0.09, 0.012), tone(TRIM, 0.8))
    out.panes.add(new Face([-a, 0, 0], [0, -1, 0]), 0, o.panes, W, h, 0.02, { ...look, fw: 0.13 }, 0.4)
    return out
  }
  m.paint(FRONT)
  for (const e of [-1, 1]) {
    const side = (q: V3[]) => m.face(e < 0 ? q : q.reverse())
    side([F.at(e * a, 0, 0), F.at(e * b, 0, -0.07), F.at(e * b, h, -0.07), F.at(e * a, h, 0)])
    side([F.at(e * b, 0, -0.07), F.at(e * b, 0, -0.21), F.at(e * b, h, -0.21), F.at(e * b, h, -0.07)])
  }
  m.face([F.at(-a, h, 0), F.at(-b, h, -0.07), F.at(b, h, -0.07), F.at(a, h, 0)], tone(FRONT, 0.9))
  m.face([F.at(-b, h, -0.07), F.at(-b, h, -0.21), F.at(b, h, -0.21), F.at(b, h, -0.07)])
  out.panes.add(new Face([-b, 0, 0], [0, -1, 0]), 0, o.panes, 2 * b, h, -0.205, look, random(`front${o.seed}`)())
  // the frame is broader at the top; it is painted as dark as the lintel's shadow leaves it, for the game's shadows begin a hand's breadth lower
  m.face(quad(-b, h - 0.175, b, h, -0.196), tone(WOOD, 0.5))
  if (!s) {
    m.face([F.at(-a, 0, 0.0), F.at(a, 0, 0.0), F.at(b, 0, -0.21), F.at(-b, 0, -0.21)], LEAD)
    return out
  }
  // the panel stands out from the ground of the niche like a very flat bay: five ribs in the middle, a slanted face at each side
  const [r, g, deep, front] = [0.15, 0.045, -0.11, -0.05],
    x0 = -(5 * r + 4 * g) / 2,
    x1 = x0 - 0.075
  m.face([F.at(-a, 0, 0), F.at(a, 0, 0), F.at(b, 0, deep), F.at(-b, 0, deep)])
  m.face(quad(-b, 0, x1, s, deep), tone(FRONT, 0.92))
  m.face(quad(-x1, 0, b, s, deep), tone(FRONT, 0.92))
  m.face([F.at(x1, 0, deep), F.at(x0, 0, front), F.at(x0, s, front), F.at(x1, s, deep)], tone(FRONT, 0.96))
  m.face([F.at(-x0, 0, front), F.at(-x1, 0, deep), F.at(-x1, s, deep), F.at(-x0, s, front)], tone(FRONT, 0.96))
  for (let i = 0; i < 5; i++) {
    const u = x0 + i * (r + g)
    m.face(quad(u, 0, u + r, s, front), tone(FRONT, 0.98 + (i % 2) * 0.03))
    if (i === 4) break
    const [c, e] = [u + r, u + r + g]
    m.face(quad(c, 0, e, s, -0.08), tone(FRONT, 0.8))
    m.face([F.at(c, 0, front), F.at(c, 0, -0.08), F.at(c, s, -0.08), F.at(c, s, front)], tone(FRONT, 0.9))
    m.face([F.at(e, 0, -0.08), F.at(e, 0, front), F.at(e, s, front), F.at(e, s, -0.08)], tone(FRONT, 0.9))
  }
  // its sill, round like a roll, follows the slanted faces
  sweep(
    m,
    [
      [0.002 - a, -deep],
      [x1, -deep],
      [x0, -front],
      [-x0, -front],
      [-x1, -deep],
      [a - 0.002, -deep],
    ],
    [
      [-0.035, 0],
      [0.084, 0.003],
      [0.097, 0.045],
      [0.07, 0.086],
      [-0.14, 0.093],
    ],
    s,
    TRIM,
    false,
    false,
  )
  m.face(quad(-b, s + 0.09, b, o.panes, -0.19), WOOD)
  m.face([F.at(-b, o.panes, -0.19), F.at(b, o.panes, -0.19), F.at(b, o.panes, -0.206), F.at(-b, o.panes, -0.206)])
  return out
}
/** Straight moulding with closed ends; heights of the profile count from v. */
function roll(m: Mesh, u0: number, u1: number, v: number, l: readonly V2[], p: Paint) {
  m.paint(p)
  for (let i = 0; i + 1 < l.length; i++)
    m.face([
      F.at(u0, v + l[i][1], l[i][0]),
      F.at(u1, v + l[i][1], l[i][0]),
      F.at(u1, v + l[i + 1][1], l[i + 1][0]),
      F.at(u0, v + l[i + 1][1], l[i + 1][0]),
    ])
  m.face(l.map(q => F.at(u0, v + q[1], q[0])))
  m.face(l.map(q => F.at(u1, v + q[1], q[0])).reverse())
}
/** Slab, corbels and iron rail before the first floor. Its rings overlap by half and touch both rails. */
function balcony(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    [a, b, d, top] = [0.236, 7.085, 0.757, 4.62],
    n = 0.06,
    path: V2[] = [
      [a + n, 0],
      [a + n, n - d],
      [b - n, n - d],
      [b - n, 0],
    ],
    STONE: Paint = { mat: 'stone', tint: '#b0a596' },
    DARK: Paint = { mat: 'metal', tint: '#5b5149' }
  // a light edge of stone, a dark groove, and over it the sheet metal that covers the slab
  sweep(
    m,
    path,
    fine
      ? [
          [0, -0.157],
          [0.004, -0.127],
          [0.022, -0.123],
          [0.024, -0.088],
          [0.006, -0.08],
          [0.006, -0.045],
        ]
      : [
          [0, -0.157],
          [0.02, -0.045],
        ],
    top,
    STONE,
    false,
    false,
  )
  sweep(
    m,
    path,
    fine
      ? [
          [0.006, -0.045],
          [0.052, -0.045],
          [0.06, -0.035],
          [0.06, 0],
        ]
      : [
          [0.05, -0.045],
          [0.06, 0],
        ],
    top,
    DARK,
    false,
    false,
  )
  m.face(
    [
      [a, 0, top],
      [a, -d, top],
      [b, -d, top],
      [b, 0, top],
    ],
    LEAD,
  )
  m.face(
    [
      [a + n, 0, 4.43],
      [b - n, 0, 4.43],
      [b - n, n - d, top - 0.157],
      [a + n, n - d, top - 0.157],
    ],
    STONE,
  )
  box(out.hit, [(a + b) / 2, -d / 2, 4.45], b - a, d, 1.08, 0, 'plain', true)
  // corbels with a slanting face
  if (fine)
    for (const c of [0.315, 1.46, 2.53, 3.64, 4.73, 5.82, 6.99]) {
      const l: V2[] = [
          [0, 4.18],
          [0.075, 4.18],
          [0.17, 4.4],
          [0.17, 4.445],
          [0, 4.445],
        ],
        [p, q] = [c - 0.058, c + 0.058]
      m.paint(tone(STONE, 0.9))
      for (let i = 0; i + 2 < l.length; i++)
        m.face([F.at(p, l[i][1], l[i][0]), F.at(q, l[i][1], l[i][0]), F.at(q, l[i + 1][1], l[i + 1][0]), F.at(p, l[i + 1][1], l[i + 1][0])])
      m.face(l.map(e => F.at(p, e[1], e[0])))
      m.face(l.map(e => F.at(q, e[1], e[0])).reverse())
    }
  // the rail
  const [x0, x1, y, lo, hi] = [0.28, 7.04, -0.7, 4.745, 5.53]
  m.paint(BLACK)
  for (const [v, w, k] of [
    [hi, 0.045, 0.02],
    [lo, 0.022, 0.022],
  ] as const)
    sweep(
      m,
      [
        [x0, 0],
        [x0, y],
        [x1, y],
        [x1, 0],
      ],
      [
        [-w / 2, -k / 2],
        [w / 2, -k / 2],
        [w / 2, k / 2],
        [-w / 2, k / 2],
        [-w / 2, -k / 2],
      ],
      v,
      undefined,
      false,
      false,
    )
  const post = (x: number, yy: number, v0 = lo) => box(m, [x, yy, v0], 0.022, 0.022, hi - v0, 0)
  for (const x of [x0, x1]) {
    post(x, y, top)
    if (fine) post(x, -0.408, top)
  }
  if (!fine) {
    // from far away only the rhythm of the rings is left: one upright where two of them cross
    for (let i = 0; i < 17; i += 2) m.face(quad(0.6 + i * 0.3825 - 0.012, lo, 0.6 + i * 0.3825 + 0.012, hi, 0.7))
    return out
  }
  for (const x of [0.57, 6.75]) post(x, y, top)
  for (const x of [2.13, 3.66, 5.19]) box(m, [x, y, top], 0.022, 0.022, lo - top, 0)
  // between the two posts of a corner stands a narrow frame of its own
  const slim = (p: V3, q: V3) => {
    const t = 0.006,
      up = (e: V3, v: number): V3 => [e[0], e[1], v]
    for (const e of [p, q]) box(m, [e[0], e[1], lo + 0.045], 2 * t, 2 * t, hi - lo - 0.09, 0)
    for (const v of [lo + 0.045, hi - 0.045]) tube(m, [up(p, v), up(q, v)], t, 4)
  }
  for (const s of [0, 1]) {
    const x = s ? x1 : x0,
      k = s ? -1 : 1
    slim([x + k * 0.04, y, 0], [x + k * 0.25, y, 0])
    slim([x, y + 0.04, 0], [x, -0.448, 0])
  }
  const r = (hi - lo) / 2 - 0.012,
    mid = (hi + lo) / 2,
    /** Part of a ring in a plane through `o`, `along` it: a bar with a blunt edge to the street. Its side towards the house shows only at the two ends of the balcony. */
    ring = (o: V3, along: V3, out3: V3, from: number, to: number, seg: number, whole = false) => {
      const at = (w: number, R: number, e: number): V3 =>
          [0, 1, 2].map(k => o[k] + along[k] * Math.cos(w) * R + (k === 2 ? Math.sin(w) * R : 0) + out3[k] * e) as unknown as V3,
        t = 0.01
      for (let i = 0; i < seg; i++) {
        const [p, q] = [from + ((to - from) * i) / seg, from + ((to - from) * (i + 1)) / seg]
        m.face([at(p, r, t), at(p, r + t, -t), at(q, r + t, -t), at(q, r, t)])
        m.face([at(p, r - t, -t), at(p, r, t), at(q, r, t), at(q, r - t, -t)])
        if (whole) m.face([at(q, r - t, -t), at(q, r + t, -t), at(p, r + t, -t), at(p, r - t, -t)])
      }
    }
  for (let i = 0; i <= 16; i++) {
    const c: V3 = [0.6 + i * 0.3825, y, mid]
    if (i === 0) ring(c, [1, 0, 0], [0, -1, 0], -Math.PI / 2, Math.PI / 2, 8)
    else if (i === 16) ring(c, [1, 0, 0], [0, -1, 0], Math.PI / 2, Math.PI * 1.5, 8)
    else ring(c, [1, 0, 0], [0, -1, 0], 0, Math.PI * 2, 16)
  }
  for (const s of [0, 1]) {
    const o: V3 = s ? [1, 0, 0] : [-1, 0, 0],
      al: V3 = s ? [0, 1, 0] : [0, -1, 0]
    ring([s ? x1 : x0, -0.02, mid], al, o, s ? Math.PI / 2 : -Math.PI / 2, s ? Math.PI * 1.5 : Math.PI / 2, 7, true)
    ring([s ? x1 : x0, -0.4, mid], al, o, s ? -Math.PI / 2 : Math.PI / 2, s ? Math.PI / 2 : Math.PI * 1.5, 7, true)
  }
  return out
}

// ---- the south side --------------------------------------------------------------------------------------------
const GROUND = 0.04, // the ashlar of the ground floor stands before the plaster
  INNER = -0.65,
  /** Windows, outer edges of their stone frames; one pair of narrower ones in the west. */ PAIRS: V2[] = [
    [1.6, 2.865],
    [3.202, 4.508],
    [6.131, 7.634],
    [7.948, 9.45],
    [11.058, 12.571],
    [12.879, 14.385],
  ],
  ROWS: V2[] = [
    [5.25, 7.51],
    [8.11, 10.4],
    [11.53, 13.26],
  ],
  SHOPS: V2[] = [
    [0.423, 2.368],
    [2.901, 4.885],
    [5.442, 7.421],
    [7.957, 9.923],
    [10.455, 12.453],
    [12.976, 14.951],
  ],
  SIDE: Arch = { u0: 17.14, u1: 19.87, spring: 2.605 }, // outer edge of the third arch
  SIDE_IN: Arch = { u0: 17.27, u1: 19.74, spring: 2.605 } // a step of 13 cm, five deep
/** Window of the south side with its flat stone frame, which stands a centimetre before the plaster. */
function sideWindow(w: number, h: number, rail: boolean, seed: number, fine: boolean): { part: Part; ring: V2[] } {
  const part = new Part(),
    m = part.m,
    e = 0.06,
    [a, i] = [w / 2, w / 2 - e],
    look: WindowLook = { ...LOOK, w: 2 * i, h: h - 0.13, fw: 0.095, bars: [2, 2] },
    ring: V2[] = [
      [-a, 0],
      [a, 0],
      [a, h],
      [-a, h],
    ]
  if (!fine) {
    m.face(quad(-a, 0, a, h, 0.012), FRAME)
    part.panes.add(new Face([-i, 0, 0], [0, -1, 0]), 0, 0.1, 2 * i, h - e, 0.03, look, 0.4)
    return { part, ring }
  }
  const d = 0.012,
    q = (u: number, v: number, c: number) => F.at(u, v, c)
  m.paint(FRAME)
  m.face(quad(-a, 0, -i, h, d))
  m.face(quad(i, 0, a, h, d))
  m.face(quad(-i, h - e, i, h, d))
  for (const [x, y] of [
    [
      [-a, h],
      [-a, 0],
    ],
    [
      [a, 0],
      [a, h],
    ],
    [
      [a, h],
      [-a, h],
    ],
  ] as [V2, V2][])
    m.face([q(...x, d), q(...x, -0.02), q(...y, -0.02), q(...y, d)])
  // the reveal, warmer where the sun is thrown to and fro
  m.paint(tone(FRAME, 0.96))
  m.face([q(-i, 0, d), q(-i, 0, -0.16), q(-i, h - e, -0.16), q(-i, h - e, d)])
  m.face([q(i, 0, -0.16), q(i, 0, d), q(i, h - e, d), q(i, h - e, -0.16)])
  m.face([q(-i, h - e, d), q(-i, h - e, -0.16), q(i, h - e, -0.16), q(i, h - e, d)])
  // sill: a strip of stone, sheet metal over it
  m.face([q(-a, 0, d), q(a, 0, d), q(a, 0.035, d + 0.006), q(-a, 0.035, d + 0.006)])
  m.face([q(-a, 0, -0.02), q(a, 0, -0.02), q(a, 0, d), q(-a, 0, d)], tone(FRAME, 0.6))
  F.block(m, -i, 0.035, i, 0.05, -0.16, d + 0.03, tone(LEAD, 0.9))
  m.face(quad(-i, 0.05, i, 0.1, -0.15), WOOD)
  part.panes.add(new Face([-i, 0, 0], [0, -1, 0]), 0, 0.075, 2 * i, h - e, -0.155, look, random(`south${seed}`)())
  if (rail) {
    m.paint(BLACK)
    const [lo, hi, o] = [0.21, 0.775, 0.2],
      b = (x: V2, y: V2, k = 0.02) => bar(m, x, y, k, -0.075, -0.06)
    for (const v of [lo, hi]) b([-i, v], [i, v], 0.026)
    for (const x of [-i + 0.02, -i + o, i - o, i - 0.02]) b([x, lo], [x, hi])
    b([-i + o, lo], [i - o, hi])
    b([-i + o, hi], [i - o, lo])
    for (const s of [-1, 1]) b([s * (i - 0.02), hi - 0.2], [s * (i - o), hi - 0.05], 0.014)
  }
  return { part, ring }
}
/** What stands in a shop window: a shallow stage with a back wall, `w` wide. Its origin is the middle of its front edge at the floor. */
function stage(w: number, h: number, kind: 0 | 1 | 2, seed: number): Part {
  const out = new Part(),
    m = out.m,
    r = random(`stage${seed}`),
    deep = 0.95,
    wall = ['#d6cdbd', '#a9b0a4', '#c9b9a0'][kind],
    p = (tint: string, k = 1): Paint => ({ mat: 'paint', tint, k }),
    q = (x: number, y: number, z: number): V3 => [x, y, z],
    a = w / 2
  m.face([q(-a, 0, 0), q(a, 0, 0), q(a, deep, 0), q(-a, deep, 0)], p('#b79f7c'))
  m.face([q(-a, deep, 0), q(a, deep, 0), q(a, deep, h), q(-a, deep, h)], p(wall))
  m.face([q(-a, 0, 0), q(-a, deep, 0), q(-a, deep, h), q(-a, 0, h)], p(wall, 0.9))
  m.face([q(a, deep, 0), q(a, 0, 0), q(a, 0, h), q(a, deep, h)], p(wall, 0.9))
  m.face([q(-a, deep, h), q(a, deep, h), q(a, 0, h), q(-a, 0, h)], p('#dedad0'))
  if (kind === 0) {
    // two boards full of wool and a dressed figure
    for (const z of [1.15, 1.6, 2.05]) shelf(m, 0.02, a - 0.06, deep, z, r)
    out.put(mannequin('coat', r.pick(['#7d3b34', '#5f7a5a', '#b89a6a']), '#d9d4c8'), [-w * 0.24, deep * 0.5, 0], r.range(-0.4, 0.3))
  } else if (kind === 1) {
    // a wall of wool
    for (const z of [0.55, 0.95, 1.35, 1.75, 2.15]) shelf(m, -a + 0.12, a - 0.12, deep, z, r)
    box(m, [-w * 0.18, deep * 0.42, 0], 0.62, 0.42, 0.3, 0.12, p('#8c6a47'))
    for (let i = 0; i < 4; i++) wool(m, -w * 0.18 - 0.22 + i * 0.145, deep * 0.42 - 0.08, 0.3, 0.085, r.pick(YARN))
  } else {
    // blankets on a ladder, a basket
    m.paint(p('#8c6a47'))
    for (const s of [-1, 1])
      tube(
        m,
        [
          [s * 0.33 + w * 0.12, deep * 0.45, 0],
          [s * 0.27 + w * 0.12, deep * 0.92, 2.3],
        ],
        0.022,
        5,
      )
    for (let i = 0; i < 4; i++) {
      const z = 0.62 + i * 0.48,
        y = deep * (0.45 + (0.47 * z) / 2.3),
        l = r.range(0.32, 0.46),
        t = r.pick(YARN)
      m.face(
        [
          q(w * 0.12 - 0.3, y - 0.035, z - l),
          q(w * 0.12 + 0.3, y - 0.035, z - l),
          q(w * 0.12 + 0.3, y - 0.03, z),
          q(w * 0.12 - 0.3, y - 0.03, z),
        ],
        p(t),
      )
      m.face(
        [
          q(w * 0.12 - 0.3, y - 0.037, z - l * 0.5),
          q(w * 0.12 + 0.3, y - 0.037, z - l * 0.5),
          q(w * 0.12 + 0.3, y - 0.036, z - l * 0.3),
          q(w * 0.12 - 0.3, y - 0.036, z - l * 0.3),
        ],
        p('#ddd5c6'),
      )
    }
    lathe(
      m,
      [-w * 0.27, deep * 0.45, 0],
      [
        [0.17, 0],
        [0.23, 0.26],
        [0.21, 0.27],
      ],
      9,
      p('#a5825a'),
    )
    for (let i = 0; i < 5; i++)
      wool(
        m,
        -w * 0.27 + Math.cos(i * 1.26) * 0.11,
        deep * 0.45 - 0.03 + Math.sin(i * 1.26) * 0.09,
        0.22,
        0.085,
        YARN[(i * 2) % YARN.length],
      )
    out.put(mannequin('dress', '#c9bfae', '#7d3b34'), [w * 0.36, deep * 0.4, 0], -0.35)
  }
  return shine(out)
}
const YARN = ['#a8583b', '#c9bfae', '#6d7f8c', '#b89a6a', '#7d3b34', '#5f7a5a', '#8a8d92', '#c98f4a'] as const
/** Ball of wool seen from the front: a cap of eight triangles, round by its shading. */
function wool(m: Mesh, x: number, y: number, z: number, r: number, tint: string) {
  m.paint({ mat: 'paint', tint })
  const c = m.vert(x, y - r, z + r, 0, -1, 0, 0, 0),
    f = m.verts
  for (let i = 0; i < 8; i++) {
    const w = (i / 8) * Math.PI * 2
    m.vert(x + Math.cos(w) * r, y - r * 0.35, z + r + Math.sin(w) * r, Math.cos(w) * 0.9, -0.44, Math.sin(w) * 0.9, 0, 0)
  }
  for (let i = 0; i < 8; i++) m.tri(c, f + i, f + ((i + 1) % 8))
}
/** Board at the back wall `y` with a row of wool. */
function shelf(m: Mesh, x0: number, x1: number, y: number, z: number, r: ReturnType<typeof random>) {
  const d = 0.2
  m.paint({ mat: 'paint', tint: '#a5825a' })
  m.face([
    [x0, y - d, z - 0.03],
    [x1, y - d, z - 0.03],
    [x1, y - d, z],
    [x0, y - d, z],
  ])
  m.face([
    [x0, y - d, z],
    [x1, y - d, z],
    [x1, y, z],
    [x0, y, z],
  ])
  m.face([
    [x0, y, z - 0.03],
    [x1, y, z - 0.03],
    [x1, y - d, z - 0.03],
    [x0, y - d, z - 0.03],
  ])
  const n = Math.floor((x1 - x0) / 0.155)
  let t = r.pick(YARN)
  for (let i = 0; i < n; i++) {
    if (r() < 0.35) t = r.pick(YARN)
    wool(m, x0 + ((x1 - x0) * (i + 0.5)) / n, y - 0.06, z, 0.07, t)
  }
}

export function southSide(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    g = (u: number, v: number, d = 0) => F.at(u, v, GROUND + d)
  // ---- plaster, its edge to the corner stones is stepped
  const teeth: V2[] = STONES.flatMap(([top, l], i): V2[] => [
      [S - l, i ? STONES[i - 1][0] : FLOOR1],
      [S - l, top],
    ]),
    size = (p: V2) => (p[1] - p[0] < 1.4 ? 1.285 : 1.505),
    wins = ROWS.flatMap(([v0, v1], j) => {
      const kinds = [1.285, 1.505].map((w, k) => ({ w, win: sideWindow(w, v1 - v0, j === 1, j * 2 + k, fine) }))
      return PAIRS.map(p => ({ u: (p[0] + p[1]) / 2, v: v0, ...kinds[size(p) < 1.4 ? 0 : 1] }))
    }),
    ring: V2[] = fine
      ? [[0, FLOOR1], ...teeth, [0, TOP]]
      : [
          [0, FLOOR1],
          [S - 0.32, FLOOR1],
          [S - 0.32, TOP],
          [0, TOP],
        ]
  m.wear = 0.3 // painted not long ago, all photos show it clean
  m.face(
    ring.map(q => F.at(...q)),
    PLASTER,
    fine ? wins.map(w => w.win.ring.map(q => F.at(w.u + q[0], w.v + q[1]))) : [],
  )
  m.wear = 1
  for (const w of wins) {
    out.on(F, w.win.part, w.u, w.v)
    if (fine) out.stain('sill', F, w.u - w.w / 2 - 0.04, w.v - 0.5, w.u + w.w / 2 + 0.04, w.v, 0.2)
  }
  // two blinds under the eaves are nearly always down
  if (fine)
    for (const p of [PAIRS[2], PAIRS[5]]) {
      const [a, b, v0, v1] = [p[0] + 0.06, p[1] - 0.06, ROWS[2][0] + 0.05, ROWS[2][1] - 0.06]
      m.face(quad(a, v0, b, v1, -0.1), { mat: 'paint', tint: '#aaa595' })
      m.paint({ mat: 'paint', tint: '#8b8678' })
      for (let v = v0 + 0.15; v < v1 - 0.05; v += 0.17) m.face(quad(a, v, b, v + 0.012, -0.098))
    }
  const tones = random('quoins28')
  if (fine) {
    m.face(
      teeth
        .flatMap((q): V2[] => [q])
        .map(q => F.at(q[0], q[1], -0.012))
        .concat([F.at(S, TOP, -0.012), F.at(S, FLOOR1, -0.012)])
        .reverse(),
      JOINT,
    )
    STONES.forEach(([top, l], i) =>
      m.face(quad(S - l, (i ? STONES[i - 1][0] : FLOOR1) + 0.004, S, top - 0.004), tone(QUOIN, tones.range(0.92, 1.06))),
    )
  } else m.face(quad(S - 0.32, FLOOR1, S, TOP), QUOIN)

  // ---- ground floor of ashlar: six shop windows and the third arch, which rests on the head of the corner column
  const line = lineOf(SIDE, fine ? 20 : 6),
    E = 20.41, // here the slanted edge of the corner begins
    wall: V2[] = [[0, -DEEP], [SIDE.u0, -DEEP], ...line, [SIDE.u1, HEADTOP], [E, HEADTOP], [E, FLOOR1], [0, FLOOR1]],
    holes = SHOPS.map(([a, b]) => ({ u0: a, u1: b, v0: 0.3, v1: 3.44 }))
  m.face(
    wall.map(q => g(...q)),
    ASHLAR,
    fine ? holes.map(b => [g(b.u0, b.v0), g(b.u1, b.v0), g(b.u1, b.v1), g(b.u0, b.v1)]) : [],
  )
  out.hit.face(quad(0, -DEEP, SIDE.u0, FLOOR1, GROUND))
  out.hit.face(quad(0, FLOOR1, S, TOP))
  out.hit.face([
    [SIDE_IN.u0, -GROUND, -DEEP],
    [SIDE_IN.u0, -INNER, -DEEP],
    [SIDE_IN.u0, -INNER, CEIL],
    [SIDE_IN.u0, -GROUND, CEIL],
  ])
  if (!fine) {
    for (const b of holes)
      out.panes.add(
        F,
        b.u0,
        b.v0,
        b.u1,
        b.v1,
        GROUND + 0.02,
        { ...LOOK, w: 2, h: 3.1, sashes: 1, bars: [1, 1], frame: '#34353a', fw: 0.06, room: 'shop' },
        0.4,
      )
    const l = [[SIDE.u0, -DEEP], ...line, [SIDE.u1, HEADTOP]] as V2[]
    m.paint(ASHLAR)
    for (let i = 0; i + 1 < l.length; i++) m.face([g(...l[i]), F.at(...l[i], INNER), F.at(...l[i + 1], INNER), g(...l[i + 1])])
    return out
  }
  // the step of the arch, then its underside, stone by stone
  const inner = lineOf(SIDE_IN, 20),
    [o1, i1] = [[[SIDE.u0, -DEEP], ...line, [SIDE.u1, HEADTOP]] as V2[], [[SIDE_IN.u0, -DEEP], ...inner, [SIDE_IN.u1, HEADTOP]] as V2[]],
    k = random('arch28')
  let c = 1
  for (let i = 0; i + 1 < o1.length; i++) {
    if (i % 2) c = k.range(0.92, 1.05)
    m.paint(tone(VOUSSOIR, c))
    m.face([g(...o1[i]), g(...o1[i], -0.05), g(...o1[i + 1], -0.05), g(...o1[i + 1])])
    m.face([g(...o1[i], -0.05), g(...i1[i], -0.05), g(...i1[i + 1], -0.05), g(...o1[i + 1], -0.05)])
    m.face([g(...i1[i], -0.05), F.at(...i1[i], INNER), F.at(...i1[i + 1], INNER), g(...i1[i + 1], -0.05)])
  }
  // its inner side, seen from the passage
  m.face(
    ([[17, -DEEP], [SIDE_IN.u0, -DEEP], ...inner, [SIDE_IN.u1, HEADTOP], [20.07, HEADTOP], [20.07, CEIL + 0.05], [17, CEIL + 0.05]] as V2[])
      .map(q => F.at(q[0], q[1], INNER))
      .reverse(),
    PALE,
  )
  // the inner side of the shop's wall: only such a face keeps the sun out of the windows' stages
  m.face(
    quad(0.1, 0, 15.12, 4.2, -0.42).reverse(),
    PALE,
    holes.map(b => quad(b.u0 - 0.1, b.v0 - 0.1, b.u1 + 0.1, b.v1 + 0.1, -0.42)),
  )
  for (const e of [3.62, 3.82])
    m.face(
      [
        [0.1, 1.24, e],
        [15, 1.24, e],
        [15, 0.1, e],
        [0.1, 0.1, e],
      ],
      PALE,
    )
  m.face(
    [
      [0.1, 1.24, 0],
      [0.1, 1.24, 4],
      [15, 1.24, 4],
      [15, 1.24, 0],
    ],
    PALE,
  )

  const plane = new Face([0, 0, 0], [0, -1, 0])
  holes.forEach((b, i) => {
    glazing(out, plane, b, { d: GROUND, deep: 0.2, wall: ASHLAR, frame: STEEL, w: 0.05 })
    const w = b.u1 - b.u0 + 0.1
    out.put(stages((i % 3) as 0 | 1 | 2, w), [(b.u0 + b.u1) / 2, 0.2, b.v0 - 0.02])
    out.stain('damp', F, b.u0 - 0.2, -0.1, b.u1 + 0.2, b.v0, 0.3, GROUND + 0.012)
  })
  // what hangs on the wall: steel lamps on the piers, a small grate
  const lamp = wallLamp()
  for (const u of [2.63, 5.16, 7.69, 10.19, 12.71]) out.on(F, lamp, u, 2.7, GROUND)
  m.face(quad(16.6, 0.35, 16.9, 0.66, GROUND + 0.012), { mat: 'metal', tint: '#3b3a37' })
  for (let i = 0; i < 4; i++)
    m.face(quad(16.62, 0.385 + i * 0.07, 16.88, 0.405 + i * 0.07, GROUND + 0.016), { mat: 'metal', tint: '#5d5a54' })
  raised(out, 7.6, 3.96, 3.6, 0.42, GROUND)
  // strings leave their traces on plaster and ashlar
  out.stain('ledge', F, 0.1, 10.2, S - 0.45, 10.7, 0.2)
  out.stain('ledge', F, 0.1, 3.75, 17, FLOOR1 - 0.07, 0.5, GROUND + 0.012)
  out.stain('damp', F, 0.05, -0.1, 16.9, 0.3, 0.5, GROUND + 0.013)
  // overflow of the gutter: a light bent pipe that ends at the wall
  tube(
    m,
    [
      [15.2, -0.34, 14.02],
      [15.2, -0.34, 13.8],
      [15.32, -0.24, 13.6],
      [15.55, -0.09, 13.5],
      [15.62, -0.045, 13.48],
    ],
    0.045,
    7,
    { mat: 'metal', tint: '#c4c2b8' },
  )
  tube(
    m,
    [
      [15.62, -0.035, 13.5],
      [15.63, -0.03, 13.22],
    ],
    i => [0.035, 0.012][i],
    5,
    PIPE,
  )
  // rain pipe at the west end
  tube(
    m,
    [
      [0.16, -0.36, 14.0],
      [0.16, -0.36, 13.84],
      [0.12, -0.11, 13.6],
      [0.12, -0.1, 4.78],
      [0.12, -0.15, 4.62],
      [0.12, -0.15, -0.05],
    ],
    0.055,
    8,
    { mat: 'metal', tint: '#55483e' },
  )
  for (const v of [2.2, 6.4, 8.9, 11.9])
    lathe(
      m,
      [0.12, v < 4 ? -0.15 : -0.1, v],
      [
        [0.055, 0],
        [0.068, 0.005],
        [0.068, 0.035],
        [0.055, 0.04],
      ],
      8,
      { mat: 'metal', tint: '#4b4038' },
    )
  return out
}
/** The shop's name in metal letters: the same word three times, one behind the other. Seen from the side it looks as thick as a finger. */
function raised(out: Part, u: number, v: number, w: number, h: number, d: number) {
  for (const [e, fg] of [
    [0.012, '#3a2f22'],
    [0.022, '#54432b'],
    [0.032, '#86693a'],
  ] as const)
    name(out, [...'WOLLWERK'].join('\u2009'), u, v, w, h, fg, d + e)
}
const made = new Map<string, Part>()
/** The three stages are built once and stand in two windows each. */
function stages(kind: 0 | 1 | 2, w: number): Part {
  const id = `${kind}`
  if (!made.has(id)) made.set(id, stage(Math.max(2.09, w), 3.24, kind, kind + 4))
  return made.get(id)!
}
/** Short steel cylinder on a round arm; it throws its light up and down the pier. */
function wallLamp(): Part {
  const out = new Part()
  tube(
    out.m,
    [
      [0, 0, 0.16],
      [0, -0.19, 0.16],
    ],
    0.055,
    8,
    { mat: 'metal', tint: '#a9acad' },
  )
  lathe(
    out.m,
    [0, -0.275, 0],
    [
      [0.001, 0.012],
      [0.085, 0.01],
      [0.1, 0],
      [0.1, 0.32],
      [0.001, 0.321],
    ],
    12,
    { mat: 'metal', tint: '#b9bcbd' },
  )
  return out
}

// ---- the roof --------------------------------------------------------------------------------------------------
/** Four hipped slopes, flatter at the eaves. The southern one is a little twisted, as the ridge does not run along the side. */
function roofOf(out: Part, fine: boolean) {
  const m = out.m,
    at = (q: V3, z: number): V3 => [q[0], q[1], z],
    R1: V3 = [3.501, 2.391, RIDGE],
    R2: V3 = [1.874, 18.364, RIDGE],
    // edge and kink, south-east, north-east, north-west, south-west
    [e1, k1] = [at(cornerAt(OVER), EAVES_AT), at([0.99, 0.43, 0], KINK)],
    [e2, k2]: V3[] = [
      [7.42, -OVER, EAVES_AT],
      [6.35, 0.43, KINK],
    ],
    [e3, k3]: V3[] = [
      [6.09, 20.87, EAVES_AT],
      [5.116, 20.165, KINK],
    ],
    [e4, k4] = [south(-0.42, OVER, EAVES_AT), south(0.45, -1.05, KINK)]
  m.paint(ROOF)
  m.face([e1, e2, k2, k1])
  m.face([k1, k2, R1])
  m.face([e4, e1, k1, k4])
  // the twisted slope: the height counts for the rows of tiles, so that they stay level
  const n = fine ? 8 : 2,
    len = Math.hypot(k1[0] - k4[0], k1[1] - k4[1])
  m.sheet(2, n + 1, (r, c) => {
    const t = c / n,
      a = r ? R2 : k4,
      b = r ? R1 : k1,
      p: V3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2]],
      foot = 3.63 - 0.85 * t, // distance from kink to ridge in plan
      h = Math.hypot(foot, RIDGE - KINK),
      s = (RIDGE - KINK) / h
    return { p, n: [Math.sin(TURN) * s, -Math.cos(TURN) * s, foot / h], u: r ? 2.18 + (len - 3.74) * t : len * t, v: r ? 5.6 : 0 }
  })
  m.face([e3, e4, k4, k3])
  m.face([k3, k4, R2])
  m.face([e2, e3, k3, k2])
  m.face([k2, k3, R2])
  m.face([k2, R2, R1])
  if (!fine) return
  // the lower edges of the tiles: every row throws a line of shadow
  const rows = (a: V3, b: V3, c: V3, d: V3, from?: number) => {
    // corners from below: left, right, then above them left and right
    const mid = (p: V3, q: V3): V3 => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      nn: V2 = [(b[1] - a[1]) / l, (a[0] - b[0]) / l], // level, out of the roof
      way = sub(mid(c, d), mid(a, b)),
      back = -(way[0] * nn[0] + way[1] * nn[1]),
      len = Math.hypot(back, way[2]),
      up: V3 = [(-nn[0] * back) / len, (-nn[1] * back) / len, way[2] / len],
      out3: V3 = [((nn[0] * way[2]) / len) * 0.006, ((nn[1] * way[2]) / len) * 0.006, (back / len) * 0.006],
      v0 = from ?? a[0] * up[0] + a[1] * up[1] + a[2] * up[2],
      ROW = 1.76 / 5, // as in the texture, so that both lines are one
      at = (p: V3, q: V3, f: number): V3 => [0, 1, 2].map(k => p[k] + (q[k] - p[k]) * f + out3[k]) as unknown as V3
    m.paint(tone(ROOF, 0.42))
    for (let v = Math.ceil(v0 / ROW + 0.1) * ROW; v < v0 + len - 0.15; v += ROW) {
      const [f, g] = [(v - v0) / len, (v - v0 + 0.028) / len]
      m.face([at(a, c, f), at(b, d, f), at(b, d, g), at(a, c, g)])
    }
  }
  rows(e1, e2, k1, k2)
  rows(k1, k2, R1, R1)
  rows(e4, e1, k4, k1)
  rows(k4, k1, R2, R1, 0)
  coverTiles(m, e1, k1, 5)
  coverTiles(m, k1, R1, 5)
  coverTiles(m, e2, k2, 5)
  coverTiles(m, k2, R1, 5)
  coverTiles(m, e4, k4, 5)
  coverTiles(m, k4, R2, 5)
  coverTiles(m, R1, R2, 5)
}
/** The corner of the house, `d` before both walls. */
function cornerAt(d: number): V3 {
  // south wall: x = −k y − d / c; front: y = −d
  const c = -Math.sin(TURN),
    k = Math.cos(TURN) / c
  return [k * d - d / c, -d, 0]
}

export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  // ---- passage and shop
  passage(out, { L, arches: ARCHES, t: T, D, top: CEIL, ends: ['open', 'arch'] }, fine)
  laden(out, fine)

  // ---- columns
  shaft(out, [0.301, 0.417], fine)
  shaft(out, [3.67, 0.335], fine)
  shaft(out, [L, 0.335], fine, true)
  if (fine) {
    headOf(
      m,
      [
        [-0.02, -0.052],
        [0.667, -0.055],
        [0.52, 0.76],
        [-0.197, 0.81],
        [-0.072, 0.02],
      ],
      [0.301, 0.417],
      1,
    )
    headOf(
      m,
      [
        [3.22, -0.085],
        [4.11, -0.085],
        [4.11, 0.745],
        [3.22, 0.745],
      ],
      [3.67, 0.335],
      2,
    )
    headOf(
      m,
      [
        [L, 0.745],
        [6.92, 0.745],
        [6.92, -0.085],
        [L, -0.085],
      ],
      [L, 0.335],
      3,
      true,
    )
  }

  // ---- the front: ashlar with two arches, above it big stones round tall niches
  m.face(
    frontRing(
      L,
      ARCHES,
      [
        [L, FLOOR1],
        [0, FLOOR1],
      ],
      fine,
    ).map(q => F.at(...q)),
    ARCADE,
  )
  out.hit.face(
    frontRing(
      L,
      ARCHES,
      [
        [L, TOP],
        [0, TOP],
      ],
      false,
    ).map(q => F.at(...q)),
  )
  if (fine) ARCHES.forEach((a, i) => archStones(m, a, { w: 0.14, t: T, p: VOUSSOIR, n: 8, seed: 28 + i, lip: 0.01 }))
  else
    for (const a of ARCHES) {
      const l = lineOf(a, 6)
      m.paint(VOUSSOIR)
      for (let i = 0; i + 1 < l.length; i++) m.face([F.at(...l[i]), F.at(...l[i], -T), F.at(...l[i + 1], -T), F.at(...l[i + 1])])
    }
  // the edge of the corner is slanted up to the first floor
  const [p, q] = [south(20.41, GROUND, 0), [0, 0, 0] as V3]
  m.face(
    [
      [p[0], p[1], HEADTOP],
      [q[0], q[1], HEADTOP],
      [q[0], q[1], FLOOR1],
      [p[0], p[1], FLOOR1],
    ],
    VOUSSOIR,
  )
  if (fine) {
    // where the south wall ends behind the first arch
    const a = ARCHES[0],
      l = lineOf(a, 16).filter(e => e[0] < 0.56)
    m.face(
      [[a.u0, HEADTOP], [0.561, HEADTOP], [0.561, 2.766], ...l.slice(1).reverse()].map(e => F.at(e[0], e[1], -T)),
      PALE,
    )
  }

  const rows = [
      { v: 4.62, h: 2.97, n: niche(2.97, { panes: 0, seed: 1, bars: [2, 3], room: 'shop' }, fine) },
      { v: 8.01, h: 2.49, n: niche(2.49, { sill: 0.49, panes: 0.6, seed: 2, bars: [2, 2], room: 'office' }, fine) },
      { v: 10.86, h: 2.45, n: niche(2.45, { sill: 0.47, panes: 0.64, seed: 3, bars: [2, 2], room: 'office' }, fine) },
    ],
    spots = rows.flatMap(r => AXES.map(u => ({ u, ...r })))
  stones(
    m,
    spots.map(s => quad(s.u - W / 2, s.v, s.u + W / 2, s.v + s.h, -0.012)),
    fine,
  )
  for (const s of spots) out.on(F, s.n, s.u, s.v)

  // ---- the south side
  out.put(southSide(fine), WEST, TURN)

  // ---- strings, eaves and gutter run round the corner
  const way: V2[] = [flat(south(0, 0, 0)), [0, 0], [L, 0]],
    rolls = fine ? ROLLS : [ROLLS[0], [0.055, 0.03] as V2, [0.055, 0.12] as V2, ROLLS[ROLLS.length - 1]]
  sweep(m, way, rolls, 10.705, TRIM)
  sweep(m, [way[0], way[1], [0.24, 0]], rolls, 4.47, TRIM)
  if (fine)
    for (const u of AXES) {
      roll(
        m,
        u - W / 2 - 0.04,
        u + W / 2 + 0.04,
        7.87,
        ROLLS.map((e): V2 => [e[0] * 0.95, e[1] * 0.9]),
        TRIM,
      )
      out.stain('ledge', F, u - W / 2, 7.6, u + W / 2, 7.87, 0.5)
    }
  const round: V2[] = [[-0.6, 20.318], ...way]
  if (fine) {
    sweep(
      m,
      round,
      [
        [0, 13.6],
        [0.035, 13.615],
        [0.04, 13.68],
        [0.02, 13.7],
        [0.02, 13.79],
        [0.045, 13.805],
        [0.05, 13.84],
      ],
      0,
      EAVES,
    )
    sweep(
      m,
      round,
      [
        [0.05, 13.84],
        [0.056, 13.9],
        [0.085, 13.95],
        [0.135, 13.98],
        [0.215, 13.992],
        [0.28, 14.0],
        [0.285, 14.09],
      ],
      0,
      COVE,
      false,
      false,
    ) // its last step closes the slit behind the gutter
    sweep(
      m,
      round,
      [
        [0.27, 14.08],
        [0.275, 14.03],
        [0.31, 13.99],
        [0.36, 13.975],
        [0.41, 13.99],
        [0.445, 14.03],
        [0.452, 14.085],
        [0.462, 14.095],
        [0.45, 14.105],
        [0.4, 14.1],
      ],
      0,
      GUTTER,
    )
    out.stain('ledge', F, 0.1, 13.33, L - 0.1, 13.6, 0.5)
  } else {
    sweep(
      m,
      round,
      [
        [0, 13.6],
        [0.05, 13.84],
        [0.28, 14.0],
      ],
      0,
      COVE,
      false,
      false,
    )
    sweep(
      m,
      round,
      [
        [0.28, 14.0],
        [0.45, 14.0],
        [0.45, 14.11],
      ],
      0,
      GUTTER,
      false,
      false,
    )
  }

  // ---- roof and what stands on it
  roofOf(out, fine)
  onTheRoof(out, fine)
  // the two walls nobody sees from the street: over the neighbours only a strip under the eaves is free
  const back: V2[] = [[L, 0], [7.248, 3.675], [7.145, 5.241], [6.083, 20.499], [4.714, 20.467], flat(south(0, 0, 0))]
  for (let i = 0; i + 1 < back.length; i++) {
    const [a, b] = [back[i], back[i + 1]]
    m.face(
      [
        [a[0], a[1], i ? -0.4 : FLOOR1],
        [b[0], b[1], i ? -0.4 : FLOOR1],
        [b[0], b[1], 14.1],
        [a[0], a[1], 14.1],
      ],
      PLASTER,
    )
  }

  // ---- balcony, lamp, pipe, names
  out.put(balcony(fine), [0, 0, 0])
  out.on(F, lampOf(fine), 0.22, 3.55)
  if (fine) {
    const x = 7.33,
      pipe: V3[] = [
        F.at(x, 13.05, 0.1),
        F.at(x, 2.95, 0.1),
        F.at(x, 2.68, 0.17),
        F.at(x, 1.72, 0.17),
        F.at(x, 1.5, 0.1),
        F.at(x, -0.05, 0.1),
      ]
    tube(m, [F.at(x, 14.0, 0.34), F.at(x, 13.72, 0.3), F.at(x, 13.42, 0.13)], 0.045, 7, PIPE)
    tube(m, pipe, 0.05, 8, PIPE)
    hopper(m, x, 13.0, PIPE)
    for (const v of [3.3, 5.6, 8.0, 10.2, 12.3])
      lathe(
        m,
        F.at(x, v, 0.1),
        [
          [0.05, 0],
          [0.063, 0.005],
          [0.063, 0.035],
          [0.05, 0.04],
        ],
        8,
        PIPE,
      )
  }
  raised(out, 3.7, 3.98, 2.6, 0.3, 0)
  houseNo(out, '28', 0.2, 2.86, 0.014, 0.22)
  return out
}

/** Dormers, chimneys, skylights and the rails that keep the snow back. */
function onTheRoof(out: Part, fine: boolean) {
  const side = new Part(),
    m = side.m
  // three dormers with flat lids along the south side
  for (const [a, b] of [
    [2.2, 3.6],
    [7.74, 9.13],
    [11.86, 13.18],
  ] as V2[]) {
    const c = (a + b) / 2,
      [y0, y1, z0, z1] = [0.5, 1.95, 14.5, 15.98]
    m.face(
      [
        [a, y0, z0],
        [b, y0, z0],
        [b, y0, z1],
        [a, y0, z1],
      ],
      BROWN,
    )
    m.paint({ mat: 'roof-slate', tint: '#4d3f39' })
    m.face([
      [a, y1, z0],
      [a, y0, z0],
      [a, y0, z1],
      [a, y1, z1],
    ])
    m.face([
      [b, y0, z0],
      [b, y1, z0],
      [b, y1, z1],
      [b, y0, z1],
    ])
    box(m, [c, (y0 + y1) / 2 - 0.02, z1], b - a + 0.15, y1 - y0 + 0.1, 0.13, 0, SHEET, true)
    const look: WindowLook = { ...LOOK, sashes: 1, bars: [3, 3], fw: 0.055, room: 'home' }
    if (fine) {
      const f = new Face([0, y0, 0], [0, -1, 0])
      // boards round the window, which lies a little behind them
      for (const [p, q, r, s] of [
        [a, 14.6, c - 0.45, z1],
        [c + 0.45, 14.6, b, z1],
        [c - 0.45, 15.78, c + 0.45, z1],
      ])
        f.block(m, p, q, r, s, 0, 0.035, BROWN)
      side.panes.add(f, c - 0.45, 14.68, c + 0.45, 15.78, 0.006, look, c / 20)
      box(m, [c, y0 - 0.02, z1 + 0.02], b - a + 0.19, 0.09, 0.035, 0, LEAD)
    } else side.panes.add(new Face([0, y0, 0], [0, -1, 0]), c - 0.45, 14.68, c + 0.45, 15.78, 0.03, look, 0.3)
  }
  // chimneys: one of brick with a pot, two clad in sheet metal behind the ridge
  box(m, [2.89, 5.15, 18.2], 0.92, 0.95, 2.2, 0, { mat: 'brick', tint: '#6d493d' })
  box(m, [2.89, 5.15, 20.4], 1.02, 1.05, 0.1, 0, { mat: 'concrete', tint: '#6f6a62' }, true)
  box(m, [14.2, 4.85, 18.4], 1, 0.9, 1.7, 0, { mat: 'metal', tint: '#6b4b3e' })
  box(m, [14.2, 4.85, 20.1], 1.08, 0.98, 0.06, 0, LEAD, true)
  box(m, [5.85, 5.05, 18.6], 0.7, 0.6, 1.45, 0, { mat: 'brick', tint: '#6d493d' })
  box(m, [5.85, 5.05, 20.05], 0.8, 0.7, 0.08, 0, { mat: 'concrete', tint: '#6f6a62' }, true)
  out.put(side, WEST, TURN)
  if (!fine) return
  lathe(
    m,
    [2.89, 5.4, 20.5],
    [
      [0.15, 0],
      [0.12, 0.45],
      [0.15, 0.5],
      [0.15, 0.55],
    ],
    9,
    { mat: 'paint', tint: '#96573f' },
  )

  // skylights: a frame lying on the tiles, dark glass in it
  const light = (q: V3[], up: V3) => {
    const h = (e: V3, k: number): V3 => [e[0] + up[0] * k, e[1] + up[1] * k, e[2] + up[2] * k],
      mid = [0, 1, 2].map(k => q.reduce((s, e) => s + e[k], 0) / 4) as unknown as V3,
      inner = q.map((e): V3 => [mid[0] + (e[0] - mid[0]) * 0.84, mid[1] + (e[1] - mid[1]) * 0.84, mid[2] + (e[2] - mid[2]) * 0.84])
    out.m.paint(LEAD)
    q.forEach((e, i) => {
      const f = q[(i + 1) % 4]
      out.m.face([h(e, -0.05), h(f, -0.05), h(f, 0.09), h(e, 0.09)])
    })
    out.m.face(q.map(e => h(e, 0.09)))
    out.m.face(
      inner.map(e => h(e, 0.1)),
      { mat: 'lacquer', tint: '#5c6f80' },
    )
  }
  light(
    [
      [3.25, 0.2, 14.9],
      [3.84, 0.2, 14.9],
      [3.84, 0.6, 15.55],
      [3.25, 0.6, 15.55],
    ],
    [0, -0.85, 0.53],
  )
  light(
    [south(15.22, -1.49, 15.85), south(15.86, -1.49, 15.85), south(15.86, -1.97, 16.57), south(15.22, -1.97, 16.57)],
    [Math.sin(TURN) * 0.83, -Math.cos(TURN) * 0.83, 0.55],
  )

  // snow rails: a light bar over thin uprights
  const rail = (a: V3, b: V3, off: V2) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.round(l / 0.24),
      t: V2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      q = (s: number, h: number): V3 => [a[0] + t[0] * s + off[0] * h, a[1] + t[1] * s + off[1] * h, a[2] + h]
    out.m.paint({ mat: 'metal', tint: '#5a5450' })
    for (let i = 0; i <= n; i++) {
      const s = (l * i) / n
      out.m.face([q(s - 0.008, 0), q(s + 0.008, 0), q(s + 0.008, 0.27), q(s - 0.008, 0.27)])
    }
    for (const [h0, h1, tint] of [
      [0.12, 0.14, '#5a5450'],
      [0.255, 0.285, '#8d8780'],
    ] as const) {
      out.m.face([q(0, h0), q(l, h0), q(l, h1), q(0, h1)], { mat: 'metal', tint })
      out.m.face([q(l, h0), q(0, h0), q(0, h1), q(l, h1)])
    }
  }
  const z = 14.78
  rail([0.75, 0.1, z], [6.75, 0.1, z], [0, -0.35])
  const o: V2 = [Math.sin(TURN) * 0.3, -Math.cos(TURN) * 0.3]
  for (const [a, b] of [
    [0.35, 2.1],
    [3.72, 7.62],
    [9.25, 11.74],
    [13.3, 20.05],
  ] as V2[])
    rail(south(a, -0.52, z), south(b, -0.52, z), o)
}

/** The shop in the passage: a white wall, tall panes in bronze frames, a low window at the right, and behind them one room full of wool. */
function laden(out: Part, fine: boolean) {
  const f = new Face([0, D, 0], [0, -1, 0]),
    m = out.m,
    wall: Paint = { mat: 'plaster', tint: '#d4d0c6' },
    bays = [
      { u0: 0.5, u1: 1.36, v0: 0.16, v1: 3.48 },
      { u0: 1.5, u1: 3.4, v0: 0.03, v1: 3.48, door: true },
      { u0: 3.54, u1: 4.5, v0: 0.16, v1: 3.48 },
      { u0: 5.0, u1: 7.1, v0: 0.42, v1: 2.84 },
    ]
  m.face(
    [f.at(0, -DEEP), f.at(L, -DEEP), f.at(L, CEIL), f.at(0, CEIL)],
    wall,
    fine ? bays.map(b => [f.at(b.u0, b.v0), f.at(b.u1, b.v0), f.at(b.u1, b.v1), f.at(b.u0, b.v1)]) : [],
  )
  out.hit.face([f.at(0, -DEEP), f.at(L, -DEEP), f.at(L, CEIL), f.at(0, CEIL)])
  if (!fine) {
    for (const b of bays)
      out.panes.add(f, b.u0, b.v0, b.u1, b.v1, 0.02, { ...LOOK, sashes: 1, bars: [1, 1], frame: '#7a6448', fw: 0.07, room: 'shop' }, 0.4)
    return
  }
  for (const b of bays)
    glazing(out, f, b, {
      deep: 0.12,
      wall,
      frame: b.v1 < 3 ? OAK : BRONZE,
      w: b.door || b.v1 < 3 ? 0.07 : 0.06,
      posts: b.door ? [2.45] : [],
      beams: b.door ? [2.36] : [],
    })
  for (const s of [-1, 1])
    tube(
      m,
      [
        f.at(2.45 + s * 0.13, 0.85, -0.06),
        f.at(2.45 + s * 0.13, 0.88, -0.01),
        f.at(2.45 + s * 0.13, 1.55, -0.01),
        f.at(2.45 + s * 0.13, 1.58, -0.06),
      ],
      0.014,
      5,
      { mat: 'metal', tint: '#b9b6ae' },
    )
  f.panel(m, 5, -DEEP, 7.1, 0.42, 0.012, OAK)
  // the room behind
  const room = new Part(),
    i = room.m,
    r = random('wolle28'),
    LIFT = 0.12,
    [x0, x1, y0, y1, h] = [0.46, 6.98, D + 0.15, D + 3.5, 3.5],
    p = (tint: string, k = 1): Paint => ({ mat: 'paint', tint, k }),
    dim = (e: V3) => 0.7 + 0.3 / (1 + Math.max(0, e[1] - y0) * 0.6)
  // the floor rises to the back a little, as the pavement does under the house
  for (let k = 0; k < 14; k++) {
    const [a, b] = [x0 + ((x1 - x0) * k) / 14, x0 + ((x1 - x0) * (k + 1)) / 14]
    i.face(
      [
        [a, y0 - 0.05, 0],
        [k === 13 ? b + 0.17 : b, y0 - 0.05, 0],
        [b, y1, 0.08],
        [a, y1, 0.08],
      ],
      p('#97805f', r.range(0.9, 1.06)),
      [],
      dim,
    )
  }
  i.face(
    [
      [x0, y0 - 0.05, -0.15],
      [x1 + 0.17, y0 - 0.05, -0.15],
      [x1 + 0.17, y0 - 0.05, 0],
      [x0, y0 - 0.05, 0],
    ],
    p('#6f5c43'),
  )
  i.face(
    [
      [x0, y1, h],
      [x1, y1, h],
      [x1 + 0.17, y0, h],
      [x0, y0, h],
    ],
    p('#dedbd3'),
    [],
    dim,
  )
  i.face(
    [
      [x0, y1, 0],
      [x1, y1, 0],
      [x1, y1, h],
      [x0, y1, h],
    ],
    p('#ddd5c6'),
    [],
    dim,
  )
  i.face(
    [
      [x0, y0, 0],
      [x0, y1, 0],
      [x0, y1, h],
      [x0, y0, h],
    ],
    p('#d2c8b6'),
    [],
    dim,
  )
  i.face(
    [
      [x1, y1, 0],
      [x1 + 0.17, y0, 0],
      [x1 + 0.17, y0, h],
      [x1, y1, h],
    ],
    p('#d2c8b6'),
    [],
    dim,
  ) // along the slanting party wall
  for (let x = 1; x < 7; x += 1.25)
    for (const y of [y0 + 0.9, y0 + 2.2])
      i.face(
        Array.from({ length: 8 }, (_, k): V3 => [x + Math.cos(-k * 0.785) * 0.075, y + Math.sin(-k * 0.785) * 0.075, h - 0.01]),
        { mat: 'glow', tint: '#ffd79c' },
      )
  // shelves along the back wall, uprights between them
  const n = 5,
    w = (x1 - x0 - 0.2) / n
  for (let k = 0; k <= n; k++)
    i.face(
      [
        [x0 + 0.08 + k * w, y1 - 0.24, 0],
        [x0 + 0.12 + k * w, y1 - 0.24, 0],
        [x0 + 0.12 + k * w, y1 - 0.24, 2.4],
        [x0 + 0.08 + k * w, y1 - 0.24, 2.4],
      ],
      p('#8f6f4a'),
    )
  for (let k = 0; k < n; k++) for (const z of [0.4, 0.85, 1.3, 1.75, 2.2]) shelf(i, x0 + 0.12 + k * w, x0 + 0.08 + (k + 1) * w, y1, z, r)
  // a table with wool, a counter
  box(i, [3.95, y0 + 1.7, 0.74], 1.3, 0.7, 0.05, 0, p('#a5825a'), true)
  for (const a of [-0.58, 0.58]) for (const b of [-0.28, 0.28]) box(i, [3.95 + a, y0 + 1.7 + b, 0], 0.05, 0.05, 0.74, 0)
  for (let k = 0; k < 9; k++) wool(i, 3.45 + (k % 5) * 0.24 + (k > 4 ? 0.12 : 0), y0 + 1.6 + (k > 4 ? 0.25 : 0), 0.79, 0.085, r.pick(YARN))
  box(i, [1.15, y1 - 1.0, 0], 1.1, 0.5, 0.95, 0, p('#7c5f42'))
  box(i, [1.15, y1 - 1.0, 0.95], 1.16, 0.56, 0.04, 0, p('#dedad0'))
  // the windows: figures in knitted things, a low bench with wool
  for (const [a, b, z] of [
    [0.52, 1.36, 0.1],
    [3.54, 4.5, 0.1],
    [5.04, 7.02, 0.32],
  ])
    box(i, [(a + b) / 2, y0 + 0.36, 0], b - a + 0.08, 0.72, z, 0, p('#cbbfa9'))
  room.put(mannequin('coat', '#5f7a5a', '#d9d4c8'), [0.95, y0 + 0.36, 0.1], 0.25)
  room.put(mannequin('dress', '#a8583b', '#d9d4c8'), [4.02, y0 + 0.36, 0.1], -0.2)
  room.put(mannequin('coat', '#6d7f8c', '#b08b4a'), [6.6, y0 + 0.4, 0.32], -0.25)
  for (let k = 0; k < 8; k++)
    wool(
      i,
      5.2 + (k % 4) * 0.2 + (k > 3 ? 0.1 : 0),
      y0 + 0.4 + (k > 3 ? 0.02 : 0),
      0.32 + (k > 3 ? 0.14 : 0),
      0.095,
      YARN[(k * 3) % YARN.length],
    )
  out.put(shine(room), [0, 0, LIFT])
  // hidden skins above and behind keep the sun out
  for (const e of [0.1, 0.3])
    m.face(
      [
        [x0 - e, y1 + e, h + LIFT + e],
        [x1 + e, y1 + e, h + LIFT + e],
        [x1 + e, y0 - 0.1, h + LIFT + e],
        [x0 - e, y0 - 0.1, h + LIFT + e],
      ],
      PALE,
    )
  m.face(
    [
      [x0 - 0.2, y1 + 0.2, 0],
      [x0 - 0.2, y1 + 0.2, h + 0.5],
      [x1 + 0.1, y1 + 0.2, h + 0.5],
      [x1 + 0.1, y1 + 0.2, 0],
    ],
    PALE,
  )
  name(out, 'Wollwerk', 5.98, 3.17, 1.7, 0.26, '#8a6a34', -D + 0.03)
}

export default landmark({
  title: 'Prinzipalmarkt 28',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Prinzipalmarkt_28_Hilfinger_A_IMG_0501.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2022_--_5154.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Germany_-_panoramio_-_Foto_Fitti_(7).jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Prinzipalmarkt_4218.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster_1816.JPG',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Michaelisplatz,_Krimphove_--_2022_--_4246.jpg',
    'Geobasis NRW: building models and terrain',
  ],
  ...site([219.28, 182.09], [222.16, 188.96], 60.48),
  build: ({ fine }) => build(fine),
})
