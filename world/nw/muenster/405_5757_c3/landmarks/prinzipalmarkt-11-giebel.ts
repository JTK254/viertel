// What makes the gable of Prinzipalmarkt 11: slim pinnacles that stand on their corner, blind and open tracery between them,
// and copings that swing up from pinnacle to pinnacle. All panels are one design, so they are drawn once. The lines were read
// off two photos, one from the left and one from the right, which also gives the depths.
//
// The street sees all this from fifteen metres and more and never in the sun. So the relief is kept to what makes light and
// dark there, and the hollows are painted darker the deeper they lie.
import { Part } from '../../../../../kit/landmark.ts'
import { cross, dot, type Mesh, type Paint, sub, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { Face } from '../../../../../kit/shapes.ts'
import { F } from './markt-parts.ts'

export const tone = (p: Paint, k: number): Paint => (typeof p === 'object' ? { ...p, k: (p.k ?? 1) * k } : { mat: p, k })
const SHAFT: Paint = { mat: 'plain', tint: '#9e9484' },
  SPIRE: Paint = { mat: 'plain', tint: '#6e665a' }, // black crust and lichen
  RIB: Paint = { mat: 'plain', tint: '#b3a998' }, // tracery and its frame
  GROUND = '#c4b9a5', // blocks behind blind tracery
  CRUST: Paint = { mat: 'plain', tint: '#4a433b' }, // black crust in the hollow of the copings
  NOSE: Paint = { mat: 'plain', tint: '#80776a' },
  IRON: Paint = { mat: 'paint', tint: '#3a3634' }

/** Adds a mesh a second time, mirrored at x = 0: the right half of the gable is the left one turned over. */
export function mirrored(from: Part): Part {
  const out = new Part(),
    [a, b] = [from.m, out.m]
  for (let i = 0; i < a.verts; i++) {
    const k = b.vert(-a.pos[i * 3], a.pos[i * 3 + 1], a.pos[i * 3 + 2], 0, 0, 1, 0, 0)
    b.uv.set([-a.uv[i * 2], a.uv[i * 2 + 1]], k * 2)
    b.nor.set([-a.nor[i * 4], a.nor[i * 4 + 1], a.nor[i * 4 + 2], a.nor[i * 4 + 3]], k * 4)
    b.col.set(a.col.subarray(i * 4, i * 4 + 4), k * 4)
  }
  for (let i = 0; i < a.inds; i += 3) b.tri(a.idx[i], a.idx[i + 2], a.idx[i + 1])
  return out
}
/** Face that has to look towards `out`. */
function toward(m: Mesh, q: V3[], out: V3) {
  m.face(dot(cross(sub(q[1], q[0]), sub(q[2], q[0])), out) < 0 ? [...q].reverse() : q)
}

// ---- tracery ---------------------------------------------------------------------------------------------------
// Measures from the tip of the great arch in the middle of a panel: x to the right, y up. Lines run counter-clockwise.
const flip = (l: readonly V2[]): V2[] => l.map((q): V2 => [-q[0], q[1]]).reverse(),
  C = 0.279, // middle of a light
  FOOT = -0.745, // where the heads of the lights begin
  E = 0.545, // half the width of the opening
  M = 0.013, // half the edge of the bar between the lights
  /** Round head of a light, from right to left. */
  HEAD: V2[] = [0, 30, 60, 90, 120, 150, 180].map(a => [
    Math.cos((a * Math.PI) / 180) * (E - M) * 0.5,
    FOOT + Math.sin((a * Math.PI) / 180) * (E - M) * 0.5,
  ]),
  half: V2[] = [
    [0.25, FOOT + 0.005],
    [0.19, -0.665],
    [0.12, -0.655],
    [0.105, -0.55],
  ],
  low: V2[] = [
    [0.212, FOOT - 0.045],
    [0.158, -0.715],
    [0.06, -0.69],
    [0.062, -0.6],
  ],
  /** Its three leaves: their edge, and the hole behind them. */
  LEAVES: V2[] = [...half, [0, -0.505], ...flip(half)],
  HOLE: V2[] = [...low, [0, -0.553], ...flip(low)],
  /** The bladder between great arch and light on the left: stone edge, and the hole with its leaves. */
  BLADDER: V2[] = [
    [-0.54, -0.6],
    [-0.46, -0.527],
    [-0.36, -0.474],
    [-0.255, -0.46],
    [-0.145, -0.432],
    [-0.055, -0.355],
    [-M, -0.235],
    [-M, -0.028],
    [-0.17, -0.065],
    [-0.33, -0.178],
    [-0.46, -0.355],
  ],
  EYE: V2[] = [
    [-0.4, -0.435],
    [-0.265, -0.4],
    [-0.175, -0.345],
    [-0.085, -0.25],
    [-0.075, -0.115],
    [-0.145, -0.145],
    [-0.195, -0.235],
    [-0.3, -0.28],
    [-0.38, -0.375],
  ],
  /** The four-pointed star in the middle. */
  STAR: V2[] = [
    [0, -0.3],
    [-0.05, -0.385],
    [-0.16, -0.462],
    [-0.09, -0.53],
    [0, -0.655],
    [0.09, -0.53],
    [0.16, -0.462],
    [0.05, -0.385],
  ],
  /** Corner beside the great arch, and what is left of it at the ground. */
  CORNER: V2[] = [
    [-E, -0.012],
    [-E, -0.47],
    [-0.47, -0.325],
    [-0.34, -0.16],
    [-0.19, -0.052],
    [-0.085, -0.012],
  ],
  NOOK: V2[] = [
    [-0.5, -0.055],
    [-0.49, -0.29],
    [-0.24, -0.07],
  ],
  /** The same corner in an open panel, where the coping rises to the higher pinnacle. */
  WING: V2[] = [
    [-E, 0.205],
    [-E, -0.47],
    [-0.47, -0.325],
    [-0.34, -0.16],
    [-0.19, -0.052],
    [-0.075, -0.006],
    [-0.2, 0.032],
    [-0.36, 0.095],
  ],
  GAPE: V2[] = [
    [-0.5, 0.12],
    [-0.49, -0.19],
    [-0.42, -0.16],
    [-0.35, -0.03],
    [-0.33, 0.04],
  ],
  /** Coping: its lower edge, which is the edge of the tracery, and its nose, from the higher pinnacle to the lower one. */
  UNDER: V2[] = [
    [-0.62, 0.27],
    [-0.42, 0.16],
    [-0.22, 0.067],
    [-0.04, 0.022],
    [0.13, -0.018],
    [0.3, -0.118],
    [0.45, -0.28],
    [0.555, -0.48],
    [0.605, -0.72],
  ],
  OVER: V2[] = [
    [-0.62, 0.44],
    [-0.4, 0.305],
    [-0.19, 0.205],
    [0, 0.145],
    [0.19, 0.06],
    [0.37, -0.07],
    [0.53, -0.24],
    [0.65, -0.46],
    [0.7, -0.7],
  ]
export const TIP = 2.15, // from the lower edge of a string course to the tip of the arch above it
  SILL = 0.37 // and to the sill of an open panel

/** Slope between two lines that need not have the same number of points, `a` in front and `b` behind it. */
function slope(m: Mesh, a: readonly V2[], da: number, b: readonly V2[], db: number, p: Paint, [ka, kb]: V2, closed = true) {
  const far = (q: V2, r: V2) => Math.hypot(q[0] - r[0], q[1] - r[1])
  let l = b
  if (closed) {
    const s = b.reduce((k, q, i) => (far(q, a[0]) < far(b[k], a[0]) ? i : k), 0)
    l = [...b.slice(s), ...b.slice(0, s), b[s]]
    a = [...a, a[0]]
  }
  m.paint(p)
  const dim = (q: V3) => ka + ((kb - ka) * (-q[1] - da)) / (db - da)
  let i = 0,
    j = 0
  while (i + 1 < a.length || j + 1 < l.length) {
    const next = j + 1 === l.length || (i + 1 < a.length && far(a[i + 1], l[j]) <= far(a[i], l[j + 1]))
    m.face(
      next ? [F.at(...a[i], da), F.at(...a[i + 1], da), F.at(...l[j], db)] : [F.at(...a[i], da), F.at(...l[j + 1], db), F.at(...l[j], db)],
      undefined,
      [],
      dim,
    )
    if (next) i++
    else j++
  }
}
const at = (l: readonly V2[], x: number, d: number) => l.map(q => F.at(q[0] + x, q[1], d)),
  shift = (l: readonly V2[], x: number): V2[] => l.map((q): V2 => [q[0] + x, q[1]])
/** Everything both kinds of panel share: the net of bars, `foot` deep below the tip, and the hollows that lead down from it. */
function net(m: Mesh, top: V2[], foot: number, d: number, deep: number, extra: V2[][], open = false) {
  const w = (E - M) / 2, // half the width of a light, and what is left of it at the glass line
    w2 = 0.212,
    post = (s: number): V2[] => [[s * C - w, foot], ...shift(HEAD, s * C).reverse(), [s * C + w, foot]],
    holes = [BLADDER, flip(BLADDER), STAR, ...extra],
    back = d - deep
  m.face(
    at([[top[top.length - 1][0], foot], ...post(-1), ...post(1), [top[0][0], foot], ...top], 0, d),
    RIB,
    holes.map(h => at(h, 0, d)),
  )
  for (const s of [-1, 1]) {
    const x = s * C,
      turn = (l: V2[]) => (s < 0 ? l : flip(l))
    slope(m, shift(HEAD, x), d, shift(LEAVES, x), d - 0.045, RIB, [0.84, 0.66], false)
    if (open) slope(m, shift(LEAVES, x), d - 0.045, shift(HOLE, x), back, RIB, [0.96, 0.4], false) // in a blind panel the dark ground does as well
    // the straight sides below the head
    m.paint(RIB)
    const dim = (q: V3) => 0.92 - (0.42 * (d + q[1])) / deep
    m.face([F.at(x - w, foot, d), F.at(x - w2, foot, back), F.at(x - w2, FOOT - 0.045, back), F.at(x - w, FOOT, d)], undefined, [], dim)
    m.face([F.at(x + w2, foot, back), F.at(x + w, foot, d), F.at(x + w, FOOT, d), F.at(x + w2, FOOT - 0.045, back)], undefined, [], dim)
    slope(m, turn(BLADDER), d, turn(EYE), back, RIB, [0.86, 0.46])
  }
  slope(m, STAR, d, [[0, -0.47]], d - 0.09, RIB, [0.8, 0.34])
}
/** Blind panel sunk into the wall, `h` high from the tip of its arch to its sill. Origin at the tip, in the plane of the wall. */
export function blindOf(h: number, seed: number, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    deep = 0.15
  if (!fine) {
    F.panel(m, -E, -h, E, FOOT, 0.012, { mat: 'plain', tint: GROUND, k: 0.86 })
    F.panel(m, -E, FOOT, E, 0, 0.012, { mat: 'plain', tint: '#6f6557' })
    F.panel(m, -0.03, -h, 0.03, FOOT, 0.02, RIB)
    return out
  }
  net(
    m,
    [
      [E + 0.01, 0],
      [-E - 0.01, 0],
    ],
    -h,
    0,
    deep,
    [CORNER, flip(CORNER)],
  )
  for (const s of [-1, 1]) slope(m, s < 0 ? CORNER : flip(CORNER), 0, s < 0 ? NOOK : flip(NOOK), -0.1, RIB, [0.74, 0.42])
  for (const s of [-1, 1]) m.face(at(s < 0 ? NOOK : flip(NOOK), 0, -0.1), tone(RIB, 0.62))
  F.panel(m, -0.5, FOOT - 0.06, 0.5, 0, -deep, { mat: 'plain', tint: GROUND, k: 0.55 })
  for (const s of [-1, 1]) {
    const x = s * C,
      rows = Math.round((h + FOOT) / 0.42)
    m.face([F.at(x - 0.266, -h, 0), F.at(x + 0.266, -h, 0), F.at(x + 0.214, 0.05 - h, -deep), F.at(x - 0.214, 0.05 - h, -deep)], RIB)
    // flat blocks, each with a shade of its own
    for (let i = 0; i < rows; i++) {
      const y = (k: number) => 0.05 - h + ((h + FOOT - 0.105) * k) / rows
      F.panel(m, x - 0.214, y(i), x + 0.214, y(i + 1), -deep, {
        mat: 'plain',
        tint: GROUND,
        k: [1, 0.93, 1.05, 0.97, 1.08][(i * 3 + (s > 0 ? 2 : 0) + seed) % 5],
      })
    }
  }
  return out
}
/** Open panel between a higher pinnacle on the left and a lower one on the right, with its coping. Origin on the string course below it, in the middle; the wall is `T` thick. */
export function openOf(T: number, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    d = -0.115,
    foot = SILL - 0.01 - TIP,
    b = -T
  if (!fine) {
    // the head as one plate, the bar and the jambs below it, the coping as a dark edge
    const top = [0, 2, 4, 6, 8].map(i => UNDER[i]),
      rim = [0, 2, 4, 6, 8].map(i => OVER[i])
    m.face(
      at(
        [
          [-0.62, foot],
          [-0.5, foot],
          [-0.5, FOOT],
          [-0.05, FOOT],
          [-0.05, foot],
          [0.05, foot],
          [0.05, FOOT],
          [0.5, FOOT],
          [0.5, foot],
          [0.605, foot],
          ...[...top].reverse(),
        ],
        0,
        d,
      ),
      tone(RIB, 0.8),
    )
    for (let i = 0; i + 1 < top.length; i++)
      m.face([F.at(...top[i], d), F.at(...top[i + 1], d), F.at(...rim[i + 1], d + 0.05), F.at(...rim[i], d + 0.05)], CRUST)
    return out
  }
  net(m, [[0.62, -0.72], ...[...UNDER].reverse()], foot, d, 0.165, [WING], true)
  slope(m, WING, d, GAPE, d - 0.14, RIB, [0.84, 0.4])
  // coping: a hollow, black with old crust, that swings out to a nose; a plain slope on top; the same line at the back
  for (let i = 0; i + 1 < UNDER.length; i++) {
    const deep = (k: number): V2 => [UNDER[k][0] + (OVER[k][0] - UNDER[k][0]) * 0.4, UNDER[k][1] + (OVER[k][1] - UNDER[k][1]) * 0.4],
      j = i + 1
    m.face([F.at(...UNDER[i], d), F.at(...UNDER[j], d), F.at(...deep(j), d - 0.02), F.at(...deep(i), d - 0.02)], CRUST)
    m.face([F.at(...deep(i), d - 0.02), F.at(...deep(j), d - 0.02), F.at(...OVER[j], -0.05), F.at(...OVER[i], -0.05)], NOSE)
    m.face([F.at(...OVER[i], -0.05), F.at(...OVER[j], -0.05), F.at(...UNDER[j], b), F.at(...UNDER[i], b)], NOSE)
  }
  const [u, o] = [UNDER[UNDER.length - 1], OVER[OVER.length - 1]]
  m.face([F.at(...u, d), F.at(...u, b), F.at(...o, b), F.at(...o, -0.05)], CRUST)
  // seen from the yard: a plate with the two lights cut out
  const cut = (s: number): V2[] => [
    [s * C - 0.214, foot],
    [s * C - 0.214, -0.77],
    [s * C, -0.55],
    [s * C + 0.214, -0.77],
    [s * C + 0.214, foot],
  ]
  m.face(at([[-0.62, foot], ...cut(-1), ...cut(1), [0.62, foot], [0.62, -0.72], ...[...UNDER].reverse()], 0, b).reverse(), tone(RIB, 0.9))
  // a thin iron bar ties the jambs together
  F.panel(m, -0.5, -0.9, 0.5, -0.88, d - 0.08, IRON)
  for (const [x, y, r] of [
    [-0.31, 0.258, 0.075],
    [0.09, 0.105, 0.07],
    [0.37, -0.075, 0.115],
  ])
    bud(m, F.at(x, y, -0.12), 0.45, r)
  return out
}
/** Small folded leaf that stands up on a coping: a lump, wider on top, that leans to the lower side. */
function bud(m: Mesh, [x, y, z]: V3, lean: number, r: number) {
  m.paint(SPIRE)
  const top: V3 = [x + lean * r, y, z + r * 1.3],
    low: V3[] = [
      [x - r * 0.6, y, z - 0.03],
      [x + 0.1 * r, y - r * 0.6, z - 0.03],
      [x + r * 0.8, y, z - 0.05],
    ],
    wide: V3[] = [
      [x - r * 0.65, y, z + r * 0.8],
      [x + lean * r, y - r * 0.75, z + r * 0.7],
      [x + r * 1.15, y, z + r * 0.75],
      [x + lean * r, y + r * 0.6, z + r * 0.7],
    ]
  for (const i of [0, 1]) m.face([low[i], low[i + 1], wide[i + 1], wide[i]])
  for (let i = 0; i < 4; i++) m.face([wide[i], wide[(i + 1) % 4], top])
}

// ---- pinnacles -------------------------------------------------------------------------------------------------
export const H = 0.295 // from the axis of a pinnacle to its corners, which look to the street, the neighbours and the yard
const K = Math.SQRT1_2,
  W = H * Math.SQRT2,
  /** The four sides from the front corner round: half right to the street, half right and half left to the yard, half left to the street. */
  SIDES = [
    new Face([0, -H, 0], [K, -K, 0]),
    new Face([H, 0, 0], [K, K, 0]),
    new Face([0, H, 0], [-K, K, 0]),
    new Face([-H, 0, 0], [-K, -K, 0]),
  ],
  CORNERS: V2[] = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ],
  whole = (l: V2[]): V2[] => [
    ...l,
    ...l
      .slice(0, -1)
      .reverse()
      .map((q): V2 => [W - q[0], q[1]]),
  ],
  /** Hood over every side, measured from its feet: lower and upper edge of its moulding. */
  HOOD = whole([
    [0.03, 0],
    [0.055, 0.125],
    [0.115, 0.215],
    [W / 2, 0.3],
  ]),
  RIDGE = whole([
    [-0.014, 0],
    [0.022, 0.145],
    [0.095, 0.28],
    [W / 2, 0.455],
  ]),
  /** The three-leaved hole under it. */
  TREFOIL: V2[] = [
    [0, 0.262],
    [-0.085, 0.2],
    [-0.072, 0.13],
    [-0.142, 0.075],
    [-0.1, -0.005],
    [0, -0.04],
    [0.1, -0.005],
    [0.142, 0.075],
    [0.072, 0.13],
    [0.085, 0.2],
  ].map(([x, y]): V2 => [W / 2 + x, y])
/** One side of a shaft from z0 up to the feet of its head: a flat field in a thin frame, over it the head with its hole, closed by the line `top` from right to left. */
function side(m: Mesh, f: Face, z0: number, feet: number, top: V2[], p: Paint) {
  const [a, e, z] = [0.034, -0.022, feet - 0.1],
    b = a + 0.016
  f.panel(m, 0, z0, a, z, 0, tone(p, 1.06))
  f.panel(m, W - a, z0, W, z, 0)
  m.face([f.at(a, z0, 0), f.at(b, z0, e), f.at(b, z, e), f.at(a, z, 0)], tone(p, 0.66))
  m.face([f.at(W - b, z0, e), f.at(W - a, z0, 0), f.at(W - a, z, 0), f.at(W - b, z, e)])
  f.panel(m, b, z0, W - b, z, e, tone(p, 0.95))
  m.face([f.at(b, z, e), f.at(W - b, z, e), f.at(W - a, z, 0), f.at(a, z, 0)], tone(p, 0.5))
  // soot and shadow gather under the hood
  m.face(
    [f.at(0, z, 0), f.at(W, z, 0), ...top.map(q => f.at(q[0], feet + q[1], 0))],
    tone(p, 1),
    [],
    q => 1 - 0.4 * Math.max(0, Math.min(1, (q[2] - feet) / 0.2)),
  )
  // the hole is only painted: a hand wide and fifteen metres up nobody sees its depth
  m.face(
    TREFOIL.map(q => f.at(q[0], feet + q[1], 0.005)),
    tone(p, 0.76),
  )
}
/** Leaf on an edge: root at distance r from the axis, `out` long, with a blunt end that turns up. */
function crocket(m: Mesh, [c, s]: V2, r: number, z: number, out: number, tall: number, wide: number) {
  const P = (k: number, w: number, h: number): V3 => [c * k - s * w, s * k + c * w, z + h * tall],
    [a, t, u] = [P(r - 0.01, 0, -0.55), P(r + out, 0, 0), P(r + out * 0.9, 0, 0.8)]
  for (const w of [-wide, wide]) {
    const e = P(r - 0.03, w, 0.45),
      to: V3 = [-s * w + c * 0.01, c * w + s * 0.01, 0]
    toward(m, [a, e, t], to)
    toward(m, [e, u, t], to)
  }
}
/** Pinnacle as they all are: smooth foot, shaft, a small hood on every side, a spire with leaves on its edges, a collar and a cross flower. Origin on the string course that carries it. `more` makes the shaft longer. */
export function pinnacleOf(more: number, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    tip = 4.13 + more,
    feet = tip - 1.89,
    foot = 0.36,
    neck = tip - 0.605,
    ring = (r: number, z: number) => CORNERS.map((c): V3 => [c[0] * r, c[1] * r, z]),
    skin = (a: V3[], b: V3[]) => {
      for (let i = 0; i < 4; i++) m.face([a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]])
    },
    slim = (z: number) => 0.13 + 0.143 * (neck - z) // half the width of the spire
  if (!fine) {
    m.paint(SHAFT)
    skin(ring(H, 0), ring(H, feet + 0.2))
    m.paint(SPIRE)
    for (const i of [0, 1, 2, 3]) m.face([ring(H, feet + 0.2)[i], ring(H, feet + 0.2)[(i + 1) % 4], [0, 0, tip + 0.5]])
    return out
  }
  m.paint(tone(SHAFT, 1.04))
  skin(ring(H, 0), ring(H, foot))
  for (const i of [0, 3]) {
    const f = SIDES[i]
    side(m, f, foot, feet, [[W, 0], ...[...HOOD].reverse(), [0, 0]], SHAFT)
    // the hood swells out of the side towards its upper edge, a slope behind it leans on the spire
    for (let k = 0; k + 1 < RIDGE.length; k++) {
      const [a, b, c, e] = [HOOD[k], HOOD[k + 1], RIDGE[k + 1], RIDGE[k]]
      m.face(
        [f.at(a[0], feet + a[1], 0), f.at(b[0], feet + b[1], 0), f.at(c[0], feet + c[1], 0.035), f.at(e[0], feet + e[1], 0.035)],
        tone(SHAFT, 1.14),
      )
    }
    m.paint(SPIRE)
    for (const [k, j] of [
      [0, 2],
      [2, 3],
      [3, 4],
      [4, 6],
    ]) {
      const [e, c] = [RIDGE[k], RIDGE[j]],
        lean = (q: V2) => Math.min(0, (slim(feet + q[1]) - H) * K) - 0.02
      m.face([
        f.at(e[0], feet + e[1], 0.035),
        f.at(c[0], feet + c[1], 0.035),
        f.at(c[0], feet + c[1], lean(c)),
        f.at(e[0], feet + e[1], lean(e)),
      ])
    }
  }
  m.paint(SHAFT)
  for (const i of [1, 2])
    m.face(
      [
        [0, foot],
        [W, foot],
        [W, feet],
        [W / 2, feet + 0.42],
        [0, feet],
      ].map(q => SIDES[i].at(q[0], q[1], 0)),
    )
  m.paint(SPIRE)
  skin(ring(slim(feet + 0.12), feet + 0.12), ring(slim(neck), neck))
  skin(ring(0.115, neck - 0.02), ring(0.152, neck + 0.012))
  skin(ring(0.152, neck + 0.012), ring(0.085, neck + 0.05))
  skin(ring(0.085, neck + 0.05), ring(0.055, tip - 0.12))
  // the flower: four broad leaves over the sides that bend down at their ends, a bud on top
  for (const f of CORNERS) {
    const [c, s] = [(f[0] - f[1]) * K, (f[1] + f[0]) * K],
      P = (k: number, w: number, z: number): V3 => [c * k - s * w, s * k + c * w, tip + z],
      [a, b] = [P(0.045, 0, -0.35), P(0.03, 0, -0.13)],
      [l, r, t, u] = [P(0.165, -0.075, -0.3), P(0.165, 0.075, -0.3), P(0.182, 0.07, -0.165), P(0.182, -0.07, -0.165)]
    toward(m, [a, l, r], [c, s, -1])
    toward(m, [l, r, t, u], [c, s, 0])
    toward(m, [b, t, u], [0, 0, 1])
    toward(m, [a, r, t, b], [-s, c, 0])
    toward(m, [a, l, u, b], [s, -c, 0])
  }
  skin(ring(0.05, tip - 0.125), ring(0.092, tip - 0.06))
  skin(ring(0.092, tip - 0.06), ring(0.05, tip))
  m.face(ring(0.05, tip))
  // leaves on the edges, and larger ones on the feet and tips of the hoods
  for (const c of CORNERS) {
    if (c[1] > 0) continue // the edge to the yard
    for (const z of [0.83, 1.02, 1.215, 1.41, 1.6]) crocket(m, c, slim(tip - z), tip - z, 0.086, 0.088, 0.04)
    crocket(m, c, H + 0.005, feet - 0.01, 0.07, 0.12, 0.05)
  }
  for (const s of [-1, 1]) crocket(m, [s * K, -K], H * K, feet + 0.47, 0.05, 0.14, 0.06)
  return out
}

// ---- piers of the storeys ----------------------------------------------------------------------------------------
/** The pier at the left end of a storey, `h` high, which carries the pinnacle: its outer side looks like a shaft, the inner one is narrow and dies into the wall. Origin on its axis at the foot; the wall lies `back` in front of the axis. */
export function endOf(h: number, back: number, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    f = SIDES[3],
    p = tone(SHAFT, 1.1)
  if (!fine) f.panel(m, 0, 0, W, h, 0, p)
  else {
    f.panel(m, 0, 0, W, 0.16, 0, p)
    side(
      m,
      f,
      0.16,
      h - 0.36,
      [
        [W, 0.36],
        [0, 0.36],
      ],
      p,
    )
  }
  m.face(
    [
      [0, -H, 0],
      [0.165, -back, 0],
      [0.165, -back, h],
      [0, -H, h],
    ],
    p,
  )
  if (fine) for (const i of [1, 2]) SIDES[i].panel(m, 0, 0, W, h, 0)
  return out
}
/** A pier in the middle of a storey: only its front corner stands out. Origin at the foot, in the plane of the wall. */
export function prow(m: Mesh, u: number, v0: number, v1: number, back: number) {
  const d = H - back
  m.face([F.at(u - 0.165, v0, 0), F.at(u, v0, d), F.at(u, v1, d), F.at(u - 0.165, v1, 0)], tone(SHAFT, 1.1))
  m.face([F.at(u, v0, d), F.at(u + 0.165, v0, 0), F.at(u + 0.165, v1, 0), F.at(u, v1, d)])
}
