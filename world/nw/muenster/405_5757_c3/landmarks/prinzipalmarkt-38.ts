// Prinzipalmarkt 38: cream roughcast in panels between flat strips of sandstone. Two round arches on short thick columns, three
// rows of windows with thin white bars, and a gable of three steps: their shoulders lie on small cornices under grey sheet
// metal, and on top stands a little pediment with a roof of its own.
import { opening } from '../../../../../kit/building.ts'
import { mould } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random, sweep, tube } from '../../../../../kit/shapes.ts'
import { shine, shop } from './markt-laden.ts'
import { letters } from './prinzipalmarkt-38-letters.ts'
import {
  back,
  BLACK,
  body,
  course,
  F,
  hangBoard,
  lampOf,
  name,
  PALE,
  passage,
  reveal,
  roof,
  site,
  type Spot,
  type Win,
} from './markt-parts.ts'

const L = 5.68, // the joint to No 39
  A = -0.2, // the joint to No 37 as the photos show it; the survey has it 20 cm further right
  LEFT = -0.11, // above the arcade the wall ends a little before the joints: rain pipes run in the slots
  RIGHT = 5.55,
  SLOT = 0.13,
  T = 0.43, // thickness of the gable
  t = 0.6, // and of the wall over the arches
  D = 3.2,
  TOP = 3.73, // ceiling of the passage
  // ---- arcade
  C1 = 1.2425, // middles of the arches
  C2 = 4.17,
  MID = 2.692, // the column between them
  R = 1.165,
  CUT = 0.03, // the edge of the arches is cut off, from the springing upwards
  SPRING = 2.2,
  RIM = 1.5, // outer edge of the arch stones: a circle whose middle lies 8 cm lower
  DROP = 0.08,
  SLABS: [number, number, number] = [2.055, 2.035, 2.02], // upper edge of the slabs on the three columns
  // ---- heights of the wall
  BELT = 4.6, // upper edge of the first string course
  EAVE = 11.57, // of the third
  STEP: [number, number] = [12.65, 14.97], // lower edges of the cornices on the shoulders
  HAT = 17.42, // of the one under the pediment
  FOOT = 17.588, // and its upper edge
  AXIS = 2.765, // of the gable
  PEAK = 18.24,
  SUNK = 0.026, // the roughcast lies this far behind the stone
  DEEP = 0.147, // so far lie the frames of the windows. Those of the first floor lie 3 cm further, but there the coarse shadow of the lintel would reach them in stripes
  GLASS = 0.19, // and the glass
  // ---- colours. They were read on a photo in full sun and corrected until the same places gave the same values in the game
  // Render as coarse as this one is not among the materials. Gravel has what makes it: small dark scratches all over a pale ground.
  ROUGH = { mat: 'gravel', tint: '#b0a490', uv: 0.8 } satisfies Paint,
  LOW: Paint = { mat: 'gravel', tint: '#a08c6f', uv: 0.8 }, // the same over the arches, browner with rain and smoke
  STONE = '#b1a58c',
  PIER = '#b1a387',
  FOOTING = '#a79b84', // bands under the windows, where the rain drips
  ODD = ['#b8a581', '#a99777'], // a stone here and there is much yellower
  CHEEK = '#c8b183', // sides of the windows. Lighter than they are: the game does not know the light that the street throws back into them
  RING = '#8a785f',
  SOFT = '#988768',
  JOINT: Paint = { mat: 'plain', tint: '#85775f' },
  MOSS = { mat: 'stone' as const, tint: '#6d6955' }, // upper plates of the string courses
  SHEET = { mat: 'plain', tint: '#6b747d' } satisfies Paint, // grey sheet metal on the gable
  DARK: Paint = { mat: 'plain', tint: '#34322f' }, // the same in the slots, black with rain
  SPOUT = { mat: 'metal', tint: '#37302d' } satisfies Paint,
  TILE = { mat: 'roof-tile', tint: '#8a553f' } satisfies Paint,
  // The picture of the material has a fine line every 60 cm. Turned and stretched it falls on the joint of the drums instead of running down the shaft.
  DRUM = { mat: 'stone', tint: SOFT, uv: 0.63, turn: true } satisfies Paint

// the fine lines in the picture of this material are drawn so far apart that they do not pass for joints
const stone = (tint: string, k = 1): Paint => ({ mat: 'stone', tint, k, uv: 0.62, turn: true })
/** A face of roughcast. The marks are a little longer than wide and stand upright, as the trowel left them. */
function roughcast(m: Mesh, ring: V3[], p: Paint, holes: V3[][] = []) {
  const from = m.verts
  m.face(ring, p, holes)
  for (let i = from; i < m.verts; i++) {
    m.uv[i * 2] *= 1.2
    m.uv[i * 2 + 1] *= 0.85
  }
}

// ---- columns and arches ----------------------------------------------------------------------------------
/** Square with cut corners round the axis of a column. `side` −1 keeps the right half (joint to No 37), 1 the left one; both end at `cut`. */
function eight(u: number, w: number, d: number, k: number, side: number, cut: number): V2[] {
  const y = t / 2
  if (side < 0)
    return [
      [cut, y - d],
      [u + w - k, y - d],
      [u + w, y - d + k],
      [u + w, y + d - k],
      [u + w - k, y + d],
      [cut, y + d],
    ]
  if (side > 0)
    return [
      [cut, y + d],
      [u - w + k, y + d],
      [u - w, y + d - k],
      [u - w, y - d + k],
      [u - w + k, y - d],
      [cut, y - d],
    ]
  return [
    [u - w + k, y - d],
    [u + w - k, y - d],
    [u + w, y - d + k],
    [u + w, y + d - k],
    [u + w - k, y + d],
    [u - w + k, y + d],
    [u - w, y + d - k],
    [u - w, y - d + k],
  ]
}
/** Skin between outlines at different heights, from below; the last one gets a lid. */
function stack(m: Mesh, l: readonly [ring: V2[], z: number][], p: Paint) {
  m.paint(p)
  for (let i = 0; i + 1 < l.length; i++) {
    const [[a, z0], [b, z1]] = [l[i], l[i + 1]]
    a.forEach((q, k) => {
      const n = (k + 1) % a.length
      m.face([
        [...q, z0],
        [...a[n], z0],
        [...b[n], z1],
        [...b[k], z1],
      ])
    })
  }
  const [q, z] = l[l.length - 1]
  m.face(q.map((v): V3 => [v[0], v[1], z]))
}
/** Round shaft of three drums, the lowest a little thinner, [radius, height]. */
const SHAFT: V2[] = [
    [0.302, 0.045],
    [0.295, 0.075],
    [0.295, 0.533],
    [0.285, 0.54],
    [0.298, 0.55],
    [0.3, 0.6],
    [0.3, 0.993],
    [0.289, 1],
    [0.3, 1.007],
    [0.298, 1.4],
    [0.293, 1.78],
    [0.283, 1.825],
  ],
  /** The one at the joint to No 37 is the right half of the column which that house begins. */
  JOINED: V2[] = [
    [0.31, 0.12],
    [0.31, 0.595],
    [0.322, 0.605],
    [0.325, 0.64],
    [0.325, 1.024],
    [0.314, 1.03],
    [0.325, 1.036],
    [0.324, 1.274],
    [0.313, 1.28],
    [0.324, 1.286],
    [0.322, 1.84],
    [0.305, 1.915],
  ]
/** A column with the block above it, on which the arches stand. Which: −1 at the joint to No 37, 0 in the middle, 1 at the joint to No 39. */
function column(out: Part, which: -1 | 0 | 1, fine: boolean) {
  const m = out.m,
    top = SLABS[which + 1],
    u = [A, MID, 5.65][which + 1],
    [u0, u1] = [
      [A, C1 - R],
      [C1 + R, C2 - R],
      [C2 + R, L],
    ][which + 1]
  box(out.hit, [(u0 + u1) / 2, t / 2, -0.25], u1 - u0, t, SPRING + 0.25, 0, 'plain')
  if (!fine) return box(m, [(u0 + u1) / 2, t / 2, -0.25], u1 - u0, t, SPRING + 0.25, 0, { ...DRUM, k: 1.05 })
  const cut = which < 0 ? A : L,
    slab = (z0: number, z1: number, by: number, deep: number) => {
      const [a, b] = [which < 0 ? cut : u - by, which > 0 ? cut : u + by]
      box(m, [(a + b) / 2, t / 2, z0], b - a, 2 * deep, z1 - z0, 0, stone('#94866f'), true)
    }
  if (which < 0) {
    stack(
      m,
      [
        [eight(u, 0.39, 0.4, 0.1, -1, cut), -0.25],
        [eight(u, 0.39, 0.4, 0.1, -1, cut), 0.13],
      ],
      { ...DRUM, k: 0.86 },
    )
    lathe(m, [u, t / 2, 0], JOINED, 9, DRUM, -Math.PI / 2, Math.PI / 2)
    m.face([
      [cut, t, 0],
      [cut, 0, 0],
      [cut, 0, top],
      [cut, t, top],
    ])
    slab(1.915, 1.942, 0.352, 0.345)
    slab(1.942, 1.995, 0.372, 0.347)
    slab(1.995, top, 0.385, 0.349)
  } else {
    const more = which ? Math.asin((L - u) / 0.29) : 0,
      dz = top - 2.02,
      shaft = SHAFT.map((q, i): V2 => (i > 9 ? [q[0], q[1] + dz] : q))
    stack(
      m,
      [
        [eight(u, 0.385, 0.385, 0.13, which, cut), -0.25],
        [eight(u, 0.385, 0.385, 0.13, which, cut), 0.035],
        [eight(u, 0.365, 0.365, 0.12, which, cut), 0.05],
      ],
      { ...DRUM, k: 0.84 },
    )
    lathe(
      m,
      [u, t / 2, 0],
      shaft,
      which ? 9 : 16,
      DRUM,
      which ? Math.PI / 2 - more : -Math.PI / 2,
      which ? Math.PI * 1.5 + more : Math.PI * 1.5,
    )
    // the head: a ring, a cushion that swells from round to square, and a slab in two steps
    lathe(
      m,
      [u, t / 2, 0],
      [
        [0.288, 1.82 + dz],
        [0.316, 1.826 + dz],
        [0.32, 1.84 + dz],
        [0.308, 1.852 + dz],
      ],
      which ? 9 : 16,
      stone('#94866f'),
      which ? Math.PI / 2 - more : -Math.PI / 2,
      which ? Math.PI * 1.5 + more : Math.PI * 1.5,
    )
    stack(
      m,
      (
        [
          [0.3, 0.12, 1.85],
          [0.335, 0.1, 1.868],
          [0.352, 0.08, 1.895],
          [0.354, 0.06, 1.94],
        ] as const
      ).map(([w, k, z]): [V2[], number] => [eight(u, w, w, k, which, cut), z + dz]),
      stone('#8d7f69'),
    )
    slab(1.94 + dz, 1.985 + dz, 0.372, 0.37)
    slab(1.985 + dz, top, 0.388, 0.382)
  }
  // the block between the slab and the springing, with plain corners
  const f = (x: number, z: number, d = 0) => F.at(x, z, -d)
  m.paint(stone('#a89679'))
  m.face([f(u0, top), f(u1, top), f(u1, SPRING), f(u0, SPRING)])
  if (which >= 0) m.face([f(u0, top, t), f(u0, top), f(u0, SPRING), f(u0, SPRING, t)])
  if (which <= 0) m.face([f(u1, top), f(u1, top, t), f(u1, SPRING, t), f(u1, SPRING)])
  m.face([f(u1, top, t), f(u0, top, t), f(u0, SPRING, t), f(u1, SPRING, t)], PALE)
}
/** Outer edge of the arch stones round c in direction `a` (degrees from the right foot): on their circle, or where the next arch or the joint cuts them off. */
function outer(c: number, a: number): V2 {
  const [x, y] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)],
    side = c === C1 ? (x > 0 ? (C1 + C2) / 2 : A) : x > 0 ? L : (C1 + C2) / 2,
    r = Math.min(Math.sqrt(RIM ** 2 - (DROP * x) ** 2) - DROP * y, Math.abs(x) > 1e-6 ? (side - c) / x : 9)
  return [c + x * r, SPRING + y * r]
}
/** The angles at which the two limits of `outer` meet, so that wall and stones have a corner there. */
const kink = (c: number, side: number) => {
  const x = side - c,
    y = Math.sqrt(Math.max(0, RIM ** 2 - x * x)) - DROP
  return (Math.atan2(Math.max(0, y), x) * 180) / Math.PI
}
const KINKS: Record<number, [right: number, left: number]> = {
  [C1]: [kink(C1, (C1 + C2) / 2), kink(C1, A)],
  [C2]: [kink(C2, L), kink(C2, (C1 + C2) / 2)],
}
/** Angles from `a` to `b` in even steps of about `step`, both ends included, and the kinks between them. */
function angles(c: number, a: number, b: number, step: number): number[] {
  const n = Math.max(1, Math.round((b - a) / step)),
    l = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)
  for (const k of KINKS[c]) if (k > a + 0.5 && k < b - 0.5) l.push(k)
  return l.sort((p, q) => p - q)
}
/** The stones round an arch: level with the render, their edge cut off, and the underside through the wall. `cuts` are the joints between them. */
function archOf(m: Mesh, c: number, cuts: number[]) {
  const at = (a: number, r: number, d: number) =>
      F.at(c + Math.cos((a * Math.PI) / 180) * r, SPRING + Math.sin((a * Math.PI) / 180) * r, d),
    r = random(`arch38${c}`),
    list = [0, ...cuts, 180]
  for (let i = 0; i + 1 < list.length; i++) {
    const l = angles(c, list[i], list[i + 1], 7.5),
      k = r.range(0.9, 1.07),
      warm = r.chance(0.3)
    m.paint(stone(warm ? '#9a8362' : RING, k))
    for (let j = 0; j + 1 < l.length; j++)
      m.face([at(l[j], R + CUT, 0), F.at(...outer(c, l[j]), 0), F.at(...outer(c, l[j + 1]), 0), at(l[j + 1], R + CUT, 0)])
    // the cut edge catches the light
    m.paint(stone('#b3a58c', k))
    for (let j = 0; j + 1 < l.length; j++)
      m.face([at(l[j], R, -CUT), at(l[j], R + CUT, 0), at(l[j + 1], R + CUT, 0), at(l[j + 1], R, -CUT)])
    m.paint({ mat: 'stone', tint: warm ? '#94794f' : '#8f7a58', k, uv: 0.6, turn: true })
    for (let j = 0; j + 1 < l.length; j++) m.face([at(l[j], R, -t), at(l[j], R, -CUT), at(l[j + 1], R, -CUT), at(l[j + 1], R, -t)])
    if (!i) continue
    // joint: a fine dark line across the face and on through the arch
    const [x, y] = outer(c, list[i]),
      w = 0.0032,
      n: V2 = [-Math.sin((list[i] * Math.PI) / 180) * w, Math.cos((list[i] * Math.PI) / 180) * w],
      p = at(list[i], R + CUT, 0.002),
      q = at(list[i], R - 0.002, -CUT),
      e = at(list[i], R - 0.002, -t)
    m.paint(JOINT)
    m.face([
      [p[0] - n[0], p[1], p[2] - n[1]],
      [x - n[0], -0.002, y - n[1]],
      [x + n[0], -0.002, y + n[1]],
      [p[0] + n[0], p[1], p[2] + n[1]],
    ])
    m.face([
      [e[0] - n[0], e[1], e[2] - n[1]],
      [q[0] - n[0], q[1], q[2] - n[1]],
      [q[0] + n[0], q[1], q[2] + n[1]],
      [e[0] + n[0], e[1], e[2] + n[1]],
    ])
  }
  // the two little steps where the cut edge begins
  m.paint(stone('#b3a58c'))
  for (const s of [-1, 1]) {
    const l = [at(s > 0 ? 0 : 180, R, 0), at(s > 0 ? 0 : 180, R + CUT, 0), at(s > 0 ? 0 : 180, R, -CUT)]
    m.face(s > 0 ? l.reverse() : l)
  }
}
/** Left half of the arch across the passage at the joint to No 37. That house builds the other half, from a springing 17 cm higher than ours. */
function cross(out: Part) {
  const m = out.m,
    k = 0.17,
    v = 2.37,
    [y0, y1] = [t + 0.02, D - 0.32],
    f = new Face([A + k, 0, 0], [1, 0, 0]),
    n = 14,
    l = Array.from({ length: n + 1 }, (_, i): V2 => [
      (y0 + y1) / 2 - (Math.cos((i * Math.PI) / n) * (y1 - y0)) / 2,
      v + (Math.sin((i * Math.PI) / n) * (y1 - y0)) / 2,
    ])
  m.face([f.at(0, v), ...l.map(q => f.at(q[0], q[1])), f.at(D, v), f.at(D, TOP), f.at(0, TOP)], PALE)
  for (let i = 0; i < n; i++) m.face([f.at(...l[i], 0), f.at(...l[i], -k), f.at(...l[i + 1], -k), f.at(...l[i + 1], 0)])
  box(m, [A + k / 2, D - 0.16, -0.25], k, 0.32, v + 0.25, 0, PALE)
  box(m, [A + k / 2, D - 0.17, v - 0.09], k + 0.05, 0.4, 0.09, 0, PALE, true)
  box(out.hit, [A + k / 2, D - 0.16, -0.25], k, 0.32, v + 0.25, 0, 'plain')
}

// ---- the wall: roughcast, and before it the strips of stone ----------------------------------------------
const rect = (u0: number, v0: number, u1: number, v1: number): V2[] => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
]
/** Faces of stone with a shade of their own. */
function stones(m: Mesh, list: readonly V2[][], tint: string, seed: string) {
  const r = random(seed)
  for (const l of list)
    m.face(
      l.map(q => F.at(...q)),
      stone(r.chance(0.16) ? r.pick(ODD) : tint, r.range(0.95, 1.04)),
    )
}
/** Fine dark lines between them. */
function joints(
  m: Mesh,
  list: readonly (readonly [u: number, v0: number, v1: number])[],
  flat: readonly (readonly [v: number, u0: number, u1: number])[] = [],
) {
  m.paint(JOINT)
  for (const [u, v0, v1] of list) F.panel(m, u - 0.0035, v0, u + 0.0035, v1, 0.002)
  for (const [v, u0, u1] of flat) F.panel(m, u0, v - 0.0035, u1, v + 0.0035, 0.002)
}
/** The edges of the stone round a panel of roughcast. `skip` lists the sides where the panel runs out to the end of the wall. */
function sink(m: Mesh, ring: readonly V2[], skip: readonly number[] = []) {
  m.paint(stone('#9e9075'))
  ring.forEach((a, i) => {
    const c = ring[(i + 1) % ring.length]
    if (!skip.includes(i)) m.face([F.at(...a, 0), F.at(...c, 0), F.at(...c, -SUNK), F.at(...a, -SUNK)])
  })
}
type Row = {
  /** Lower edge of the band under the windows, sill, where the arch springs, its rise, upper edge of the lintels. */ v: [
    foot: number,
    sill: number,
    head: number,
    rise: number,
    top: number,
  ]
  c: [number, number, number]
  w: number
  /** Here the stones beside the windows run on to the end of the wall. */ tie: [number, number]
  /** Joints between the lintels, and the inner edges of the panels beside the windows. */ cuts: number[]
  ends: [number, number]
}
const ROWS: [Row, Row] = [
  { v: [BELT, 4.78, 6.84, 0, 7.03], c: [1.11, 2.69, 4.265], w: 1.2, tie: [5.64, 5.98], cuts: [0.43, 1.9, 3.48, 4.97], ends: [0.33, 5.06] },
  {
    v: [8.09, 8.27, 10.26, 0.045, 10.505],
    c: [1.125, 2.7, 4.29],
    w: 1.21,
    tie: [9.09, 9.45],
    cuts: [0.46, 1.92, 3.48, 4.97],
    ends: [0.33, 5.07],
  },
]
/** A lintel from u0 to u1 over the opening in it. */
const lintel = (u0: number, u1: number, a: number, b: number, head: number, rise: number, top: number): V2[] => {
  const bow = rise
    ? opening(a, head - 1, b, head + rise, rise).filter(q => q[1] > head - 0.5)
    : ([
        [b, head],
        [a, head],
      ] as V2[])
  return [[u0, head], ...bow.reverse(), [u1, head], [u1, top], [u0, top]]
}
/** The strips of stone round three windows. */
function triple(m: Mesh, o: Row, seed: string) {
  const [foot, sill, head, rise, top] = o.v,
    [t0, t1] = o.tie,
    [e0, e1] = o.ends,
    open = o.c.map((c): V2 => [c - o.w / 2, c + o.w / 2]),
    u = [LEFT, ...o.cuts, RIGHT],
    low: V2[][] = [],
    band: V2[][] = [],
    upright: V2[][] = []
  for (let i = 0; i + 1 < u.length; i++) {
    low.push(rect(u[i], foot, u[i + 1], sill))
    band.push(i && i < 4 ? lintel(u[i], u[i + 1], ...open[i - 1], head, rise, top) : rect(u[i], head, u[i + 1], top))
  }
  for (const [a, b] of [
    [open[0][1], open[1][0]],
    [open[1][1], open[2][0]],
  ])
    upright.push(rect(a, sill, b, t0), rect(a, t0, b, t1), rect(a, t1, b, head))
  upright.push(rect(e0, sill, open[0][0], t0), rect(LEFT, t0, open[0][0], t1), rect(e0, t1, open[0][0], head))
  upright.push(rect(open[2][1], sill, e1, t0), rect(open[2][1], t0, RIGHT, t1), rect(open[2][1], t1, e1, head))
  stones(m, low, FOOTING, seed + 'f')
  stones(m, band, STONE, seed)
  stones(m, upright, PIER, seed + 'p')
  joints(
    m,
    o.cuts.flatMap(
      (c, i) =>
        [
          [c, i % 2 ? foot : head, i % 2 ? sill : top],
          [c, i % 2 ? head : foot, i % 2 ? top : sill],
        ] as [number, number, number][],
    ),
    [
      [head, open[0][1], open[1][0]],
      [head, open[1][1], open[2][0]],
      [t0, open[0][1], open[1][0]],
      [t1, open[1][1], open[2][0]],
      [t1, open[0][1], open[1][0]],
      [t0, open[1][1], open[2][0]],
      [t0, e0, open[0][0]],
      [t1, e0, open[0][0]],
      [t0, open[2][1], e1],
      [t1, open[2][1], e1],
    ],
  )
  for (const [v0, v1] of [
    [sill, t0],
    [t1, head],
  ]) {
    sink(m, rect(LEFT, v0, e0, v1), [3])
    sink(m, rect(e1, v0, RIGHT, v1), [1])
  }
}
/** The strips on the gable. */
function gableStones(m: Mesh) {
  const [a0, a1, b0, b1] = [1.475, 2.515, 2.915, 3.965], // the two windows
    [s0, s1] = STEP,
    lid0 = s0 + 0.21,
    lid1 = s1 + 0.21
  stones(
    m,
    [
      // band under the windows, corner strips, the stones that carry the lower cornices
      rect(0.09, EAVE, 1.36, 11.745),
      rect(1.36, EAVE, 2.72, 11.745),
      rect(2.72, EAVE, 4.1, 11.745),
      rect(4.1, EAVE, 5.4, 11.745),
      rect(0.09, 11.745, 0.32, 12.64),
      rect(5.09, 11.745, 5.4, 12.64),
      [
        [0.09, 12.64],
        [a0, 12.64],
        [a0, 12.92],
        [0.535, 12.92],
        [0.535, lid0],
        [0.09, lid0],
      ],
      [
        [b1, 12.64],
        [5.4, 12.64],
        [5.4, lid0],
        [4.96, lid0],
        [4.96, 12.92],
        [b1, 12.92],
      ],
      // lintels
      lintel(1.36, 2.72, a0, a1, 13.79, 0.05, 14.04),
      lintel(2.72, 4.1, b0, b1, 13.79, 0.05, 14.04),
      rect(0.535, 13.79, 1.36, 14.04),
      rect(4.1, 13.79, 4.96, 14.04),
      // corner strips of the middle step, with a stone that juts into the panel at their head
      rect(0.535, 12.92, 0.77, 13.79),
      rect(4.7, 12.92, 4.96, 13.79),
      rect(0.535, 14.04, 0.77, 14.745),
      rect(4.7, 14.04, 4.96, 14.755),
      rect(0.535, 14.745, 1.01, 14.95),
      rect(4.46, 14.755, 4.96, 14.95),
      [
        [0.535, 14.95],
        [4.96, 14.95],
        [4.96, lid1],
        [4.185, lid1],
        [4.185, 15.19],
        [1.35, 15.19],
        [1.35, lid1],
        [0.535, lid1],
      ],
      // the block on top
      rect(1.35, 15.19, 1.59, 16.2),
      rect(3.915, 15.19, 4.185, 16.2),
      rect(1.35, 16.2, 1.6, 16.4),
      rect(1.6, 16.2, 2.3, 16.4),
      rect(2.3, 16.2, 3.2, 16.4),
      rect(3.2, 16.2, 3.9, 16.4),
      rect(3.9, 16.2, 4.185, 16.4),
      rect(1.35, 16.4, 1.59, 17.1),
      rect(3.925, 16.4, 4.185, 17.1),
      rect(1.35, 17.1, 1.83, 17.3),
      rect(3.685, 17.1, 4.185, 17.3),
      rect(1.35, 17.3, 2.02, HAT),
      rect(2.02, 17.3, 4.185, HAT),
    ],
    STONE,
    'gable',
  )
  stones(
    m,
    [
      rect(1.25, 11.745, a0, 12.64),
      rect(1.28, 12.92, a0, 13.79),
      rect(a1, 11.745, b0, 12.64),
      rect(a1, 12.64, b0, 12.92),
      rect(a1, 12.92, b0, 13.79),
      rect(b1, 11.745, 4.18, 12.64),
      rect(b1, 12.92, 4.18, 13.79),
      rect(2.24, 15.19, 2.43, 16.2),
      rect(3.07, 15.19, 3.25, 16.2),
    ],
    PIER,
    'gablep',
  )
  joints(
    m,
    [
      [1.36, EAVE, 11.745],
      [2.72, EAVE, 11.745],
      [4.1, EAVE, 11.745],
      [1.36, 13.79, 14.04],
      [2.72, 13.79, 14.04],
      [4.1, 13.79, 14.04],
      [1.6, 16.2, 16.4],
      [2.3, 16.21, 16.4],
      [3.2, 16.2, 16.4],
      [3.9, 16.2, 16.4],
      [2.02, 17.3, HAT],
    ],
    [
      [12.64, 1.25, a0],
      [12.92, 1.28, a0],
      [12.64, a1, b0],
      [12.92, a1, b0],
      [12.64, b1, 4.18],
      [12.92, b1, 4.18],
      [13.79, a1, b0],
      [12.64, 0.09, 0.32],
      [14.745, 0.535, 0.77],
      [14.755, 4.7, 4.96],
      [17.1, 1.35, 1.59],
      [17.1, 3.925, 4.185],
      [16.2, 2.24, 2.43],
      [16.2, 3.07, 3.25],
    ],
  )
  for (const l of [
    rect(0.32, 11.745, 1.25, 12.64),
    rect(4.18, 11.745, 5.09, 12.64),
    rect(0.77, 12.92, 1.28, 13.79),
    rect(4.18, 12.92, 4.7, 13.79),
    [
      [0.77, 14.04],
      [4.7, 14.04],
      [4.7, 14.755],
      [4.46, 14.755],
      [4.46, 14.95],
      [1.01, 14.95],
      [1.01, 14.745],
      [0.77, 14.745],
    ] as V2[],
    rect(1.59, 15.19, 2.24, 16.2),
    rect(3.25, 15.19, 3.915, 16.2),
    [
      [1.59, 16.4],
      [3.925, 16.4],
      [3.925, 17.1],
      [3.685, 17.1],
      [3.685, 17.3],
      [1.83, 17.3],
      [1.83, 17.1],
      [1.59, 17.1],
    ] as V2[],
  ])
    sink(m, l)
}
/** Rough stones on the narrow side of the gable from v0 to v1, seen when one looks along the street. */
function flank(m: Mesh, u: number, v0: number, v1: number, right: boolean, fine: boolean) {
  const r = random(`flank${u}`),
    n = fine ? Math.max(1, Math.round((v1 - v0) / 0.34)) : 1,
    at = (v: number, d: number, by = 0) => F.at(u + (right ? by : -by), v, d),
    put = (a: number, b: number, d0: number, d1: number, by: number) =>
      m.face(
        right ? [at(a, d1, by), at(a, d0, by), at(b, d0, by), at(b, d1, by)] : [at(a, d0, by), at(a, d1, by), at(b, d1, by), at(b, d0, by)],
      )
  let v = v0
  for (let i = 0; i < n; i++) {
    const e = i === n - 1 ? v1 : v0 + ((v1 - v0) * (i + 1 + r.range(-0.22, 0.22))) / n
    m.paint({ mat: 'stone', tint: r.pick(['#a79a8a', '#ad9c80', '#b39a72', '#94856f']), k: r.range(0.92, 1.05), uv: 2.3 })
    put(v, e, -T, 0, 0)
    if (i && fine) {
      m.paint(JOINT)
      put(v - 0.005, v + 0.005, -T, 0, 0.003)
    }
    v = e
  }
}

// ---- windows ---------------------------------------------------------------------------------------------
const WHITE = '#e3e1db'
/** White window with thin bars: a frame, a dark gap, one bevelled sash, and glass from `g0` to `g1`. Origin: middle of its lower edge, `h` is the height of its crown. */
function pane(w: number, h: number, rise: number, bars: [number, number], [g0, g1]: V2, seed: number, fine: boolean): Win {
  const part = new Part(),
    m = part.m,
    look = { w, h, sill: 0, sashes: 1, transom: 0, frame: WHITE, fw: 0.013, deep: GLASS, arch: 0, room: 'office' as const, bars },
    ring = opening(-w / 2, 0, w / 2, h, rise),
    s = random(`w38${seed}`)()
  if (!fine) {
    part.panes.add(F, -w / 2, 0, w / 2, h, 0.03, { ...look, fw: 0.1 }, s)
    return { part, ring }
  }
  reveal(m, ring, DEEP, stone(CHEEK))
  const e = w > 1 ? 0.105 : 0.085, // frame and sash together
    edge = (by: number, low: number, high: number) => rect(by - w / 2, low, w / 2 - by, high),
    white = (k: number): Paint => ({ mat: 'paint', tint: WHITE, k }),
    back = 0.002 - GLASS,
    /** A flat border between two rectangles. `k`: how much light its lower, right, upper and left side get, for the lintel throws a shadow as high as the upper one. */
    border = (a: V2[], b: V2[], p: Paint, k: readonly number[]) =>
      a.forEach((q, i) => {
        const j = (i + 1) % 4
        m.face([F.at(...q, -DEEP), F.at(...a[j], -DEEP), F.at(...b[j], -DEEP), F.at(...b[i], -DEEP)], {
          ...(p as { mat: 'paint' }),
          k: k[i],
        })
      }),
    gap = edge(0.055, g0 - 0.054, g1 + 0.049),
    [[a0, b0], [a1], [, b1]] = gap,
    [c0, c1] = [e - w / 2, w / 2 - e]
  // the glass reaches half a bar under the sash: so all rows of panes come out the same height
  part.panes.add(F, c0 - 0.013, g0 - 0.013, c1 + 0.013, g1 + 0.013, -GLASS, look, s)
  border(edge(0, 0, h), edge(0.047, g0 - 0.066, g1 + 0.057), white(1), [1, 0.94, 0.52, 0.74])
  border(edge(0.047, g0 - 0.066, g1 + 0.057), gap, { mat: 'plain', tint: '#5a5753' }, [1, 1, 0.7, 1])
  // The sash. Below and at the sides it slopes down to the glass: the shadow of a step is finer than the game can draw, and would flicker.
  m.face([F.at(a0, b0, -DEEP), F.at(a1, b0, -DEEP), F.at(c1, g0, back), F.at(c0, g0, back)], white(0.97))
  m.face([F.at(a1, b0, -DEEP), F.at(a1, g1, -DEEP), F.at(c1, g1, back), F.at(c1, g0, back)], white(1))
  m.face([F.at(a0, g1, -DEEP), F.at(a0, b0, -DEEP), F.at(c0, g0, back), F.at(c0, g1, back)], white(0.95))
  F.panel(m, a0, g1, a1, b1, -DEEP, white(0.55))
  m.face([F.at(a0, g1, back), F.at(a1, g1, back), F.at(a1, g1, -DEEP), F.at(a0, g1, -DEEP)], white(0.8))
  return { part, ring }
}

// ---- mouldings: [out of the wall, up] from their lower edge ----------------------------------------------
const FIRST: V2[] = [
    [0, 0],
    [0.03, 0.002],
    [0.034, 0.02],
    [0.048, 0.03],
    [0.064, 0.055],
    [0.07, 0.085],
    [0.088, 0.108],
    [0.115, 0.115],
    [0.115, 0.122],
  ],
  FIRST_TOP: V2[] = [
    [0.1, 0.121],
    [0.135, 0.122],
    [0.135, 0.168],
    [0, 0.218],
  ],
  THIRD: V2[] = [
    [0, 0],
    [0.022, 0.002],
    [0.026, 0.03],
    [0.02, 0.046],
    [0.045, 0.052],
    [0.078, 0.075],
    [0.096, 0.11],
    [0.1, 0.15],
    [0.106, 0.2],
    [0.12, 0.235],
    [0.138, 0.255],
    [0.138, 0.265],
  ],
  THIRD_TOP: V2[] = [
    [0.13, 0.264],
    [0.155, 0.268],
    [0.155, 0.335],
    [0, 0.372],
  ],
  /** Under the shoulders: a belly that rises almost upright and opens again below the lid. */
  CORNICE: V2[] = [
    [0, -0.004],
    [0.022, -0.002],
    [0.05, 0.014],
    [0.078, 0.04],
    [0.094, 0.07],
    [0.101, 0.105],
    [0.108, 0.14],
    [0.124, 0.166],
    [0.15, 0.178],
    [0.15, 0.196],
  ],
  LID: V2[] = [
    [0.14, 0.195],
    [0.186, 0.195],
    [0.186, 0.217],
  ],
  CROWN: V2[] = [
    [0, 0],
    [0.03, 0.002],
    [0.034, 0.016],
    [0.027, 0.02],
    [0.048, 0.026],
    [0.07, 0.045],
    [0.08, 0.07],
    [0.086, 0.092],
    [0.104, 0.112],
    [0.127, 0.118],
    [0.127, 0.168],
  ]
const plain = (l: readonly V2[]): V2[] => [l[0], l[Math.floor(l.length * 0.55)], l[l.length - 1]]
/** The cornice on a shoulder of the gable. It turns round the corner of the wall and, at its inner end, back into it. `a` is that inner end, `b` the edge of the step, `c` the edge of the wall above. */
function shoulder(m: Mesh, v: number, a: number, b: number, c: number, fine: boolean) {
  const right = b > a,
    path: V2[] = right
      ? [
          [a, 0.06],
          [a, 0],
          [b, 0],
          [b, T],
        ]
      : [
          [b, T],
          [b, 0],
          [a, 0],
          [a, 0.06],
        ],
    lid = 0.186 * (right ? 1 : -1),
    z = v + 0.217,
    w: V2[] = [
      [a - lid, -0.186],
      [b + lid, -0.186],
      [b + lid, T],
      [c, T],
      [c, 0],
      [a - lid, 0],
    ]
  sweep(m, path, fine ? CORNICE : plain(CORNICE), v, stone('#ad9c80'), false, false)
  sweep(m, path, LID, v, SHEET, false, false)
  m.face(
    (right ? w : w.reverse()).map((q): V3 => [q[0], q[1], z]),
    SHEET,
  )
  // its cut end at the back of the wall
  const end = [...(fine ? CORNICE : plain(CORNICE)).map((q): V3 => [b + (right ? q[0] : -q[0]), T, v + q[1]]), [b, T, v + 0.196] as V3]
  m.face(right ? end.reverse() : end, stone('#a79a8a'))
}
/** The pediment: cornice round the block, sloping mouldings, and a saddle roof of sheet metal. */
function pediment(out: Part, fine: boolean) {
  const m = out.m,
    [u0, u1] = [1.35, 4.185],
    half = 1.56,
    out1 = 0.17,
    tan = (PEAK - 17.595) / half,
    y1 = T + 0.012,
    st = stone('#ad9c80')
  sweep(
    m,
    [
      [u0, T],
      [u0, 0],
      [u1, 0],
      [u1, T],
    ],
    fine ? CROWN : plain(CROWN),
    HAT,
    st,
    false,
    false,
  )
  m.face(
    [
      [u0 - 0.127, -0.127, FOOT],
      [u1 + 0.127, -0.127, FOOT],
      [u1 + 0.127, T, FOOT],
      [u0 - 0.127, T, FOOT],
    ],
    stone('#a0957f'),
  )
  // bands between lines that run parallel to the roof: [below it, out of the wall]
  const lines: V2[] = fine
      ? [
          [0.018, 0.158],
          [0.05, 0.15],
          [0.056, 0.122],
          [0.082, 0.116],
          [0.088, 0.092],
          [0.13, 0.07],
          [0.172, 0.03],
          [0.178, 0.01],
          [0.192, 0.006],
          [0.194, -0.06],
        ]
      : [
          [0.018, 0.15],
          [0.19, 0],
        ],
    low = (h: number) => (PEAK - h - FOOT) / tan
  lines.forEach(([h, d], i) => {
    if (!i) return
    const [g, e] = lines[i - 1]
    m.paint(i === 1 ? { ...SHEET, tint: '#4b4a45' } : stone(i > 7 ? '#a98d62' : '#ad9c80', i < 4 ? 0.92 : 1))
    for (const s of [-1, 1]) {
      const l = [F.at(AXIS + s * low(h), FOOT, d), F.at(AXIS, PEAK - h, d), F.at(AXIS, PEAK - g, e), F.at(AXIS + s * low(g), FOOT, e)]
      m.face(s < 0 ? l : l.reverse())
    }
  })
  const [h, d] = lines[lines.length - 1]
  roughcast(m, [F.at(AXIS - low(h), FOOT, d), F.at(AXIS + low(h), FOOT, d), F.at(AXIS, PEAK - h, d)], ROUGH)
  m.face([F.at(AXIS + low(0.018), FOOT, -T), F.at(AXIS - low(0.018), FOOT, -T), F.at(AXIS, PEAK - 0.018, -T)], stone('#a79a8a'))
  // the roof itself: upper side, edge and underside
  for (const s of [-1, 1]) {
    const q = (x: number, z: number, y: number): V3 => [AXIS + s * x, y, z],
      [e, r, k] = [half, PEAK + 0.004, 17.6],
      top = [q(e, k, -out1), q(0, r, -out1), q(0, r, y1), q(e, k, y1)],
      rim = [q(e, k - 0.022, -out1), q(0, r - 0.022, -out1), q(0, r, -out1), q(e, k, -out1)],
      side = [q(e, k - 0.022, y1), q(e, k - 0.022, -out1), q(e, k, -out1), q(e, k, y1)],
      under = [q(e, k - 0.022, y1), q(0, r - 0.022, y1), q(0, r - 0.022, -out1), q(e, k - 0.022, -out1)]
    m.paint(SHEET)
    for (const l of [top, rim, side, under]) m.face(s < 0 ? l : l.reverse())
  }
}

// ---- what hangs on the front -----------------------------------------------------------------------------
/** Dark rain pipe at the joint to No 39: out of the valley between the gables into an angular hopper, down in the slot, and from the first string course on before the column. */
function spout(out: Part) {
  const m = out.m,
    [u, inner, front, wide] = [5.64, -0.075, 0.125, 0.15],
    [z0, z1, z2, d] = [10.53, 10.73, 11.24, 0.21],
    c = (x: number, z: number, e: number) => F.at(u + 0.01 + x, z, e)
  m.paint(SPOUT)
  m.face([c(-wide, z1, d), c(wide, z1, d), c(wide, z2, d), c(-wide, z2, d)])
  m.face([c(-wide, z0, 0), c(wide, z0, 0), c(wide, z1, d), c(-wide, z1, d)])
  m.face([c(-wide, z0, 0), c(-wide, z1, d), c(-wide, z2, d), c(-wide, z2, 0)])
  m.face([c(wide, z1, d), c(wide, z0, 0), c(wide, z2, 0), c(wide, z2, d)])
  F.block(m, u + 0.01 - wide - 0.012, z2, u + 0.01 + wide + 0.012, z2 + 0.02, -0.08, d + 0.012)
  // a small raised diamond on its face
  const k = [c(-0.035, 11.1, d), c(0, 11.045, d), c(0.035, 11.1, d), c(0, 11.155, d)]
  k.forEach((q, i) => m.face([q, k[(i + 1) % 4], c(0, 11.1, d + 0.018)]))
  // the outlet of the valley and the short pipe between it and the hopper
  F.block(m, RIGHT + 0.005, 11.6, u + 0.09, 11.86, -SLOT, 0.02, { ...SPOUT, k: 1.25 })
  tube(m, [F.at(u - 0.02, 11.69, 0), F.at(u - 0.02, 11.69, 0.1)], 0.045, 7, SPOUT)
  tube(m, [F.at(u - 0.02, z2, 0.1), F.at(u - 0.02, 11.8, 0.1)], 0.054, 8, undefined, true)
  // it leaves the slot only just above the string course, in a short bend
  tube(
    m,
    [
      F.at(u, 10.6, inner + 0.01),
      F.at(u, 4.8, inner - 0.01),
      F.at(u, 4.69, inner + 0.02),
      F.at(u, 4.643, 0),
      F.at(u, 4.62, 0.055),
      F.at(u, 4.565, 0.105),
      F.at(u, 4.47, front),
    ],
    0.05,
    8,
  )
  tube(
    m,
    [F.at(u, 4.48, front), F.at(u, 0.3, front), F.at(u + 0.015, 0.16, 0.16), F.at(u + 0.05, -0.04, 0.25)],
    (i: number) => (i ? 0.06 : 0.055),
    8,
    undefined,
    true,
  )
  for (const [v, w, e] of [
    [10.08, 0.05, inner],
    [8.47, 0.05, inner],
    [6.84, 0.05, inner],
    [5.21, 0.05, inner],
    [4.18, 0.055, front],
    [3.08, 0.057, front],
    [1.75, 0.06, front],
    [0.28, 0.06, front],
  ])
    lathe(
      m,
      F.at(u, v, e),
      [
        [w + 0.012, 0],
        [w + 0.012, 0.055],
      ],
      7,
      SPOUT,
    )
}
/** A thin cable. It is seen from the street and from below only, so it is flat. */
function cable(m: Mesh, l: readonly V3[], w: number) {
  for (let i = 0; i + 1 < l.length; i++) {
    const [a, b] = [l[i], l[i + 1]]
    m.face([F.at(a[0], a[1] - w, a[2]), F.at(b[0], b[1] - w, b[2]), F.at(b[0], b[1] + w, b[2]), F.at(a[0], a[1] + w, a[2])])
  }
}
/** The string of lights that stays up all year: a green cable along the sills, which sags by `sag` between the windows, and pointed white bulbs in dark sockets
 *  close before the frames, the first of them `first` metres from the side of the window. */
function candles(m: Mesh, v: number, windows: readonly V2[], ends: [V3[], V3[]], o: { n: number; first: number; sag: number }) {
  const path: V3[] = [...ends[0]]
  windows.forEach(([a, b], i) => {
    path.push([a, v + 0.022, 0.014], [a + 0.05, v + 0.03, -0.1], [b - 0.05, v + 0.03, -0.1], [b, v + 0.022, 0.014])
    if (i + 1 < windows.length) {
      const w = windows[i + 1][0] - b
      path.push([b + w * 0.3, v - o.sag * 0.9, 0.02], [b + w * 0.66, v - o.sag, 0.02])
    }
    for (let k = 0; k < o.n; k++) {
      const u = a + o.first + k * 0.253 + (k % 2) * 0.013,
        at = (x: number, z: number, d: number) => F.at(u + x, v + 0.02 + z, d - 0.128)
      m.paint({ mat: 'plain', tint: '#34393a' })
      m.face([at(-0.014, 0, 0), at(0, 0, 0.014), at(0, 0.052, 0.014), at(-0.014, 0.052, 0)])
      m.face([at(0, 0, 0.014), at(0.014, 0, 0), at(0.014, 0.052, 0), at(0, 0.052, 0.014)])
      m.face([at(0, 0.05, 0.016), at(0, 0.135, 0.002), at(-0.019, 0.074, 0)], { mat: 'paint', tint: '#e8e6df' })
      m.face([at(0, 0.05, 0.016), at(0.019, 0.074, 0), at(0, 0.135, 0.002)], { mat: 'paint', tint: '#cfc9b8' })
    }
  })
  m.paint({ mat: 'plain', tint: '#567068' })
  cable(m, [...path, ...ends[1]], 0.008)
}
/** Small things on the wall: a spotlight on a long arm between the arches, the number and a plate below it, a box beside the lamp, a stump of iron on the gable, and the cables. */
function trifles(out: Part) {
  const m = out.m,
    u = 2.7,
    plate: Paint = { mat: 'metal', tint: '#737d88' },
    iron: Paint = { mat: 'metal', tint: '#7d7a74' }
  F.block(m, u - 0.06, 2.64, u + 0.06, 2.86, 0, 0.035, BLACK)
  tube(m, [F.at(u, 2.7, 0.03), F.at(u, 2.7, 0.69)], 0.011, 4)
  lathe(
    m,
    F.at(u, 2.655, 0.72),
    [
      [0.001, 0],
      [0.046, 0.002],
      [0.046, 0.11],
      [0.001, 0.112],
    ],
    9,
  )
  F.block(m, 2.642, 2.51, 2.742, 2.595, 0, 0.012, { mat: 'paint', tint: '#cfccc4' })
  F.block(m, 2.65, 2.22, 2.75, 2.37, 0, 0.014, plate)
  F.block(m, -0.155, 2.2, -0.05, 2.39, 0, 0.06, plate)
  tube(m, [F.at(0.22, 12.06, 0), F.at(0.22, 12.06, 0.13)], 0.014, 5, iron, true)
  tube(m, [F.at(0.22, 12.06, 0.002), F.at(0.22, 12.06, 0.012)], 0.045, 8, iron, true)
  const open = (o: Row) => o.c.map((c): V2 => [c - o.w / 2, c + o.w / 2])
  candles(
    m,
    4.78,
    open(ROWS[0]),
    [
      [
        [A - 0.02, 4.715, 0.05],
        [0.12, 4.71, 0.02],
        [0.36, 4.745, 0.014],
      ],
      [
        [5.08, 4.72, 0.02],
        [5.36, 4.7, 0.03],
        [L, 4.705, 0.02],
      ],
    ],
    { n: 5, first: 0.113, sag: 0.018 },
  )
  candles(
    m,
    8.27,
    open(ROWS[1]),
    [
      [
        [A - 0.02, 8.16, 0.05],
        [0.12, 8.155, 0.02],
        [0.36, 8.215, 0.014],
      ],
      [
        [5.12, 8.2, 0.02],
        [5.4, 8.165, 0.02],
        [L, 8.19, 0.012],
      ],
    ],
    { n: 5, first: 0.06, sag: 0.07 },
  )
  candles(
    m,
    11.745,
    [
      [1.475, 2.515],
      [2.915, 3.965],
    ],
    [
      [
        [0.62, 11.7, 0.02],
        [1.1, 11.69, 0.014],
      ],
      [[4.3, 11.69, 0.014]],
    ],
    { n: 4, first: 0.09, sag: 0.05 },
  )
  // two pale wires that run from the gable over the cornice to the hoppers
  m.paint({ mat: 'plain', tint: '#cfc7b4' })
  cable(
    m,
    [
      [-0.12, 11.1, 0.12],
      [0.2, 11.18, 0.17],
      [0.55, 11.35, 0.17],
      [0.9, 11.575, 0.165],
      [1.1, 11.66, 0.03],
      [1.4, 11.76, 0.004],
    ],
    0.005,
  )
  cable(
    m,
    [
      [4.05, 11.77, 0.004],
      [4.4, 11.66, 0.04],
      [4.8, 11.59, 0.165],
      [5.2, 11.5, 0.175],
      [5.5, 11.27, 0.2],
    ],
    0.005,
  )
  // open joints between the stones of the first string course
  m.paint({ mat: 'plain', tint: '#4b4032' })
  const line: V2[] = [
    [0.034, 0.002],
    [0.068, 0.055],
    [0.0925, 0.108],
    [0.1175, 0.115],
  ]
  for (const x of [0.3, 0.92, 1.53, 2.17, 2.86, 3.49, 4.32, 4.86])
    for (let i = 0; i < 3; i++) {
      const [[d0, z0], [d1, z1]] = [line[i], line[i + 1]]
      m.face([
        F.at(x - 0.004, 4.385 + z0, d0),
        F.at(x + 0.004, 4.385 + z0, d0),
        F.at(x + 0.004, 4.385 + z1, d1),
        F.at(x - 0.004, 4.385 + z1, d1),
      ])
    }
}

// ---- the shop --------------------------------------------------------------------------------------------
/** Umbrellas and walking sticks, which gave the shop its name: open ones under the ceiling of the window, closed ones in stands. */
function umbrellas(out: Part) {
  const p = new Part(),
    m = p.m,
    r = random('schirme'),
    ink = ['#7c2b2a', '#27405a', '#c2a24a', '#3e5a45', '#5b3a55', '#b7b0a0']
  for (const [u, y, z, tint, lean] of [
    [0.62, 0.52, 2.42, ink[0], 0.25],
    [1.35, 0.62, 2.5, ink[2], -0.2],
    [5.05, 0.55, 2.45, ink[1], 0.2],
  ] as const) {
    const n = 8,
      at = (i: number, k: number): V3 => {
        const a = (i / n) * Math.PI * 2,
          h = 0.24 * (1 - k * k)
        return [u + Math.cos(a) * 0.44 * k + h * lean, D + y + Math.sin(a) * 0.3 * k, z + h + Math.cos(a) * 0.44 * k * lean * 0.6]
      }
    for (let i = 0; i < n; i++) {
      const c: Paint = { mat: 'paint', tint, k: i % 2 ? 1 : 0.88 }
      m.face([at(i, 0.55), at(i, 1), at(i + 1, 1), at(i + 1, 0.55)], c)
      m.face([at(i, 0.55), at(i + 1, 0.55), at(i, 0)], c)
      m.face([at(i + 1, 1), at(i, 1), at(i, 0)], { mat: 'paint', tint, k: 0.6 })
    }
    tube(
      m,
      [
        [u, D + y, z - 0.42],
        [u + 0.24 * lean, D + y, z + 0.27],
      ],
      0.007,
      4,
      { mat: 'metal', tint: '#9a9a98' },
    )
  }
  for (const [u, y] of [
    [0.5, 0.4],
    [5.2, 0.42],
  ]) {
    lathe(
      m,
      [u, D + y, 0.27],
      [
        [0.14, 0],
        [0.14, 0.46],
        [0.125, 0.46],
        [0.125, 0.2],
      ],
      8,
      { mat: 'metal', tint: '#8a6f45' },
    )
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + r() * 0.5,
        q = (s: number, z: number): V3 => [u + Math.cos(a) * s, D + y + Math.sin(a) * s * 0.8, 0.27 + z],
        top = r.range(0.8, 0.95),
        closed = i % 3 !== 2
      tube(m, [q(0.05, 0.08), q(0.09, 0.5), q(0.115, top - 0.12)], (j: number) => (closed ? [0.012, 0.034, 0.014][j] : 0.011), 4, {
        mat: 'paint',
        tint: closed ? r.pick(ink) : '#6b4527',
      })
      // the crook
      tube(m, [q(0.115, top - 0.13), q(0.13, top + 0.01), q(0.175, top + 0.03), q(0.2, top - 0.03)], 0.012, 3, {
        mat: 'paint',
        tint: closed ? '#7a5130' : '#8f6a3f',
      })
    }
  }
  out.put(shine(p), [0, 0, 0])
}

// ---- the house -------------------------------------------------------------------------------------------
export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    // ---- ground floor: the shared parts begin a house at 0, so it is built apart and moved to the joint
    low = new Part()
  passage(
    low,
    { L: L - A, arches: [C1, C2].map(c => ({ u0: c - R - A, u1: c + R - A, spring: SPRING })), t, D, top: TOP, ends: ['open', 'arch'] },
    fine,
  )
  shop(
    low,
    {
      L: L - A,
      D,
      top: TOP,
      wall: { mat: 'plaster', tint: '#bdb3a0' },
      base: { mat: 'stone', tint: '#6d6154' },
      goods: 'herren',
      seed: 44,
      depth: 1.8,
      frame: '#2e2b29',
      bays: [
        { u0: 0.4, u1: 1.95, kind: 'glass', v0: 0.3, v1: 3 },
        { u0: 2.95, u1: 4.5, kind: 'door', v1: 2.75 },
        { u0: 4.9, u1: 5.6, kind: 'glass', v0: 0.3, v1: 3 },
      ],
    },
    fine,
  )
  out.put(low, [A, 0, 0])
  if (fine) cross(out)
  for (const s of [-1, 0, 1] as const) column(out, s, fine)

  // ---- the wall over the arches, above their stones
  const step = fine ? 7.5 : 26,
    edge = (c: number): V2[] =>
      angles(c, KINKS[c][0], KINKS[c][1], step)
        .reverse()
        .map(a => (fine ? outer(c, a) : ([c + Math.cos((a * Math.PI) / 180) * R, SPRING + Math.sin((a * Math.PI) / 180) * R] as V2))),
    [e1, e2] = [edge(C1), edge(C2)],
    ground: V2[] = fine
      ? [
          ...(e1[0][0] > A + 1e-6 ? [[A, e1[0][1]] as V2] : []),
          ...e1,
          ...e2.slice(1),
          ...(e2[e2.length - 1][0] < L - 1e-6 ? [[L, e2[e2.length - 1][1]] as V2] : []),
          [L, BELT],
          [A, BELT],
        ]
      : [
          [A, SPRING],
          [C1 - R, SPRING],
          ...arcFar(C1),
          [C1 + R, SPRING],
          [C2 - R, SPRING],
          ...arcFar(C2),
          [C2 + R, SPRING],
          [L, SPRING],
          [L, BELT],
          [A, BELT],
        ]
  roughcast(
    m,
    ground.map(q => F.at(...q)),
    LOW,
  )
  out.hit.face([F.at(A, SPRING + R), F.at(L, SPRING + R), F.at(L, EAVE), F.at(A, EAVE)])
  if (fine) {
    // the stones reach down to the springing also where wall and joint cut them off
    archOf(m, C1, [21, 43, 66, 88, 113, 137, 158])
    archOf(m, C2, [19, 42, 63, 87, 108, 131, 157])
    // ledge at the foot of the upper wall, which is narrower
    F.panel(m, A, BELT - 0.03, LEFT, BELT, 0.001, LOW)
  }

  // ---- windows
  const row1 = pane(1.2, 2.06, 0, [4, 6], [0.175, 1.935], 1, fine),
    row2 = pane(1.21, 2.035, 0.045, [4, 6], [0.175, 1.89], 2, fine),
    row3 = pane(1.04, 2.1, 0.055, [4, 6], [0.17, 1.95], 3, fine),
    small = pane(0.64, 1.01, 0, [2, 2], [0.12, 0.92], 4, fine),
    lower: Spot[] = [
      ...ROWS[0].c.map(u => ({ u, v: ROWS[0].v[1], win: row1 })),
      ...ROWS[1].c.map(u => ({ u, v: ROWS[1].v[1], win: row2 })),
    ],
    upper: Spot[] = [
      { u: 1.995, v: 11.745, win: row3 },
      { u: 3.44, v: 11.745, win: row3 },
      { u: 2.75, v: 15.19, win: small },
    ],
    render = (ring: V2[], spots: Spot[]) => {
      const d = fine ? -SUNK : 0
      roughcast(
        m,
        ring.map(q => F.at(...q, d)),
        ROUGH,
        fine ? spots.map(s => s.win.ring.map(q => F.at(s.u + q[0], s.v + q[1], d))) : [],
      )
      for (const s of spots) out.on(F, s.win.part, s.u, s.v)
    },
    gable: V2[] = [
      [0.09, EAVE],
      [5.4, EAVE],
      [5.4, STEP[0] + 0.2],
      [4.96, STEP[0] + 0.2],
      [4.96, STEP[1] + 0.2],
      [4.185, STEP[1] + 0.2],
      [4.185, HAT],
      [1.35, HAT],
      [1.35, STEP[1] + 0.2],
      [0.535, STEP[1] + 0.2],
      [0.535, STEP[0] + 0.2],
      [0.09, STEP[0] + 0.2],
    ]
  render(rect(LEFT, BELT, RIGHT, EAVE), lower)
  render(gable, upper)
  if (fine) {
    triple(m, ROWS[0], 'row1')
    triple(m, ROWS[1], 'row2')
    sink(m, rect(LEFT, 7.03, RIGHT, 8.09), [1, 3])
    sink(m, rect(LEFT, 10.505, RIGHT, 11.2), [1, 3])
    gableStones(m)
    // the narrow ends of the wall in the slots: roughcast, and before it the stones that reach out so far
    for (const [u, right] of [
      [LEFT, false],
      [RIGHT, true],
    ] as const) {
      const end = (v0: number, v1: number, d0: number, d1: number) =>
        m.face(
          right
            ? [F.at(u, v0, d1), F.at(u, v0, d0), F.at(u, v1, d0), F.at(u, v1, d1)]
            : [F.at(u, v0, d0), F.at(u, v0, d1), F.at(u, v1, d1), F.at(u, v1, d0)],
        )
      m.paint({ ...ROUGH, k: 0.9 })
      end(BELT, EAVE, -SLOT, -SUNK)
      m.paint(stone(PIER))
      for (const o of ROWS) for (const [a, b] of [[o.v[0], o.v[1]], o.tie, [o.v[2], o.v[4]]]) end(a, b, -SUNK, 0)
    }
    // sills under the windows, those of the lower row weathered brown
    for (const s of lower)
      F.block(
        m,
        s.u - s.win.ring[1][0],
        s.v - 0.055,
        s.u + s.win.ring[1][0],
        s.v + 0.02,
        -DEEP - 0.02,
        0.016,
        stone(s.v < 5 ? '#94826c' : '#a39a86'),
      )
  }
  F.panel(m, RIGHT, BELT, L + 0.03, 11.95, -SLOT, DARK)
  // No 37 closes the slot at its side only from 4.8 m up
  F.panel(m, A - 0.08, BELT - 0.04, LEFT, 4.95, -SLOT + 0.004, DARK)
  // the ledge where the gable begins, covered with sheet metal
  for (const [a, b] of [
    [LEFT, 0.09],
    [5.4, RIGHT],
  ])
    m.face([F.at(a, EAVE, 0), F.at(b, EAVE, 0), F.at(b, EAVE, -T), F.at(a, EAVE, -T)], DARK)
  back(m, gable, T, stone('#a79a8a'))
  flank(m, 0.09, EAVE, STEP[0], false, false)
  flank(m, 5.4, EAVE, STEP[0], true, false)
  flank(m, 0.535, STEP[0] + 0.2, STEP[1], false, fine)
  flank(m, 4.96, STEP[0] + 0.2, STEP[1], true, fine)
  flank(m, 1.35, STEP[1] + 0.2, HAT, false, fine)
  flank(m, 4.185, STEP[1] + 0.2, HAT, true, fine)

  // ---- string courses and cornices
  course(out, LEFT - 0.02, RIGHT, 4.385, FIRST, stone('#8a7b63'), fine, 0.7)
  course(out, LEFT, RIGHT, 11.2, THIRD, stone('#b3a48a'), fine, 0.5)
  if (fine) {
    // lichen on one of the plates
    for (const [a, b, tint] of [
      [LEFT - 0.035, 2.08, MOSS.tint],
      [2.08, 2.62, '#726b4b'],
      [2.62, RIGHT, MOSS.tint],
    ] as const)
      course(out, a, b, 4.385, FIRST_TOP, { ...MOSS, tint }, true, 0)
    course(out, LEFT - 0.015, RIGHT, 11.2, THIRD_TOP, MOSS, true, 0)
  }
  shoulder(m, STEP[0], 0.765, 0.09, 0.535, fine)
  shoulder(m, STEP[0], 4.7, 5.4, 4.96, fine)
  shoulder(m, STEP[1], 1.52, 0.535, 1.35, fine)
  shoulder(m, STEP[1], 3.935, 4.96, 4.185, fine)
  pediment(out, fine)

  // ---- roofs. The one behind the gable lies lower than the survey says: the photo shows sky above it. It runs into the hipped end of the main roof
  roof(
    out,
    {
      left: [
        [0, T + 0.03, 10.9],
        [-0.22, 6.3, 10.7],
      ],
      ridge: [
        [2.88, T + 0.03, 17.81],
        [2.74, 6.3, 17.81],
      ],
      right: [
        [5.66, T + 0.03, 11.2],
        [5.42, 6.3, 11.4],
      ],
      tile: TILE,
    },
    fine,
  )
  house(out, fine)

  // ---- what hangs on the front
  // raised gilded letters like the ones in the photo; the name is made up
  if (fine)
    letters(m, NAME, {
      u: 2.7,
      v: 3.875,
      h: 0.285,
      d0: 0.01,
      d1: 0.052,
      face: { mat: 'plain', tint: '#8f6a28' },
      lit: { mat: 'plain', tint: '#c79a45' },
      dim: { mat: 'plain', tint: '#54401e' },
      cast: { ...(LOW as { mat: 'gravel' }), k: 0.45 },
    })
  else name(out, NAME, 2.7, 4, 3.2, 0.38, '#8f6d31', 0.05)
  out.signs.push({ text: '38', at: F.at(2.69, 2.56, 0.014), bearing: 180, w: 0.1, h: 0.085, kind: 'letters', fg: '#2a2a2c' })
  hangBoard(out, NAME, 3.35, 1.9, TOP, { w: 1.3, h: 0.3, bg: { mat: 'lacquer', tint: '#1f1f21' }, fg: '#c7a14f' }, fine)
  out.on(F, lampOf(fine), -0.1, 3.4)
  if (fine) {
    spout(out)
    trifles(out)
    umbrellas(out)
  }
  return out
}
const NAME = 'Schirm & Stock',
  arcFar = (c: number): V2[] =>
    Array.from({ length: 5 }, (_, i): V2 => [c - Math.cos(((i + 1) * Math.PI) / 6) * R, SPRING + Math.sin(((i + 1) * Math.PI) / 6) * R])

/** The house behind: the survey's walls and ridge. A photo taken from above shows what the survey does not know: the roof is hipped towards the
 *  street, a long dormer sits on its south side, and a square block of masonry stands on the far gable. */
function house(out: Part, fine: boolean) {
  const [r0, r1]: [V3, V3] = [
      [2.62, 5, 19.59],
      [1.84, 22.5, 19.18],
    ],
    [dx, dy] = [r1[0] - r0[0], r1[1] - r0[1]],
    l = Math.hypot(dx, dy),
    fall = 2.51, // so steep is the roof
    eave = ([x, y]: V2): V3 => {
      const s = ((x - r0[0]) * dx + (y - r0[1]) * dy) / (l * l),
        far = Math.abs((x - r0[0]) * dy - (y - r0[1]) * dx) / l
      return [x, y, r0[2] + (r1[2] - r0[2]) * s - fall * far]
    },
    left = (
      [
        [-0.18, 3.49],
        [-0.92, 22.02],
        [-0.93, 25.29],
      ] as V2[]
    ).map(eave),
    right = (
      [
        [5.55, 3.4],
        [5.1, 21.35],
        [4.35, 26],
      ] as V2[]
    ).map(eave),
    foot = (q: V3, z = -0.5): V3 => [q[0], q[1], z],
    wall = (a: V3, b: V3, z = -0.5): V3[] => [foot(a, z), foot(b, z), b, a]
  body(
    out,
    {
      id: 'prinzipalmarkt-38',
      foot: [...left.slice(0, 1), ...right, ...left.slice(1).reverse()].map((q): V2 => [q[0], q[1]]),
      walls: [
        wall(left[0], right[0], 8),
        wall(right[0], right[1]),
        wall(right[1], right[2]),
        wall(right[2], left[2]),
        wall(left[2], left[1]),
        wall(left[1], left[0]),
      ],
      roofs: [
        [left[0], right[0], r0],
        [...right, r1, r0],
        [right[2], left[2], r1],
        [left[2], left[1], left[0], r0, r1],
      ],
      near: [
        {
          top: 18,
          ring: [
            [-6.8, 25],
            [-0.9, 25.3],
            [-0.1, 2.9],
            [-0.7, 2.9],
            [-0.7, 3.4],
            [-5.3, 3.7],
            [-5.3, 3.2],
            [-5.8, 3.2],
          ],
        },
        {
          top: 18.1,
          ring: [
            [-5.7, 0],
            [-5.8, 3.2],
            [-5.3, 3.2],
            [-5.3, 3.7],
            [-0.7, 3.4],
            [-0.7, 2.9],
            [-0.1, 2.9],
            [0, 0],
          ],
        },
        {
          top: 19.1,
          ring: [
            [5.1, 21.4],
            [4.4, 26],
            [3.9, 33.3],
            [7.5, 34],
            [11.2, 3.5],
            [5.5, 3.4],
          ],
        },
        {
          top: 18.3,
          ring: [
            [5.7, 0],
            [5.5, 3.4],
            [11.2, 3.5],
            [11.7, 0],
          ],
        },
        {
          top: 17.9,
          ring: [
            [0, 0],
            [5.68, 0],
            [5.55, 3.4],
            [-0.18, 3.49],
          ],
        },
      ],
      edit: {
        style: 'town-plaster',
        wall: { mat: 'plaster', tint: '#cbc4b5' },
        roof: TILE,
        chimneys: 0,
        skylights: 0,
        sides: { s: { rows: [] } },
      },
    },
    false, // nobody comes near it: the plain version of the kit will do
  )
  const m = out.m
  box(m, [1.86, 22.5, 17.6], 1.4, 0.55, 2.95, 0, { mat: 'plaster', tint: '#b5a994' })
  if (!fine) return
  // the dormer: a flat roof that leaves the slope halfway up, a band of windows below it
  const ridge = (y: number): V2 => [r0[0] + (dx * (y - r0[1])) / dy, r0[2] + ((r1[2] - r0[2]) * (y - r0[1])) / dy],
    at = (y: number, off: number, by = 0): V3 => [ridge(y)[0] - off, y, ridge(y)[1] - fall * off + by],
    [y0, y1] = [8.4, 17.4],
    [b0, b1, c0, c1] = [at(y0, 1.35, 0.13), at(y1, 1.35, 0.13), at(y0, 2.4), at(y1, 2.4)],
    [a0, a1] = [c0, c1].map((q, i): V3 => [q[0], q[1], [b0, b1][i][2] - 0.5]),
    long = Math.hypot(a0[0] - a1[0], a0[1] - a1[1]),
    front = new Face([a1[0], a1[1], 0], [(a0[1] - a1[1]) / long, (a1[0] - a0[0]) / long, 0]),
    look = {
      w: 1.9,
      h: 1,
      sill: 0,
      sashes: 2,
      transom: 0,
      frame: WHITE,
      fw: 0.07,
      deep: 0.05,
      arch: 0,
      room: 'office' as const,
      bars: [1, 1] as [number, number],
    }
  m.face([a0, b0, b1, a1], { ...TILE, k: 1.1 })
  m.paint({ mat: 'plain', tint: '#77736c' })
  m.face([c1, c0, a0, a1])
  m.face([c0, b0, a0])
  m.face([c1, a1, b1])
  for (let k = 0; k < 4; k++) out.panes.add(front, 0.35 + k * 2.15, a0[2] - 1.35, 2.25 + k * 2.15, a0[2] - 0.35, 0.03, look, 0.2 + k * 0.17)
  // a roof light near the far end of the same slope
  m.face([at(21.2, 1.15, 0.2), at(20.5, 1.15, 0.2), at(20.5, 0.75, 0.2), at(21.2, 0.75, 0.2)], { mat: 'metal', tint: '#3b4650' })
}

export default landmark({
  title: 'Prinzipalmarkt 38',
  sources: [
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2017_--_6882-9999.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2014_--_4516-20-2.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2025_--_9884.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2025_--_2010.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2025_--_2014.jpg',
    'Geobasis NRW: building models and terrain',
  ],
  ...site([243.12, 244.4], [245.35, 249.62], 60.88),
  build: ({ fine }) => build(fine),
})
