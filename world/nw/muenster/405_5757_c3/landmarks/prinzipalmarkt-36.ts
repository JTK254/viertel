// Prinzipalmarkt 36: a narrow front of pale plaster between blocks of grey stone. Two pointed arches stand on a column twisted
// like a rope, the windows come in threes, and the gable is no slope but a square block between two low side pieces, each with
// an opening through which one sees the roof.
import { opening } from '../../../../../kit/building.ts'
import { band, mould } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, box, lathe, random, sweep, tube } from '../../../../../kit/shapes.ts'
import { shine, shop } from './markt-laden.ts'
import { type Arch, BLACK, course, F, front, lampOf, name, PALE, passage, reveal, site, type Spot, type Win } from './markt-parts.ts'

const L = 5.175,
  M = L / 2, // the front is the same to both sides of this line
  t = 0.64, // measured 0.7; a little less, so that the inner side fits the thinner wall of No 37
  D = 3.2,
  TOP = 4.04, // ceiling of the passage, just above the points of the arches
  AXES = [M - 1.3375, M + 1.3375],
  HIGH = 2.2, // upper edge of the slabs on column and piers
  SPRING = 2.3,
  OUT = 0.841, // the two circles of an arch have their centres this far beyond its middle
  R = 1.811, // the circle of its underside
  CUT = 0.05, // width of the moulding along its edge
  RIM = 2.03, // the outer edge of its stones
  HALF = R - OUT,
  ASHLAR = 4.15, // up to here the courses of the ground floor are 26 cm high, above it follow two of other heights
  BELT = 4.75,
  IN = 0.02, // plaster lies this far behind the stones
  ROW = 1.5125, // distance from window to window
  WIDE = 0.99,
  DEEP = 0.32,
  FRAME = 0.125,
  FOOT = 12.05, // here the storeys end and the gable begins
  BLOCK = 1.385, // half the width of the block, and its thickness
  T = 0.44,
  SIDE = 0.08, // the side pieces stand this far behind the block, and are thinner
  THIN = 0.25,
  // The courses are lower than the picture of the material has them; with these numbers its joints fall on the real ones.
  LOW: Paint = { mat: 'dressed', tint: '#928a7b', uv: 1.735 },
  LOW2: Paint = { mat: 'dressed', tint: '#928a7b', uv: 1.084 },
  VOUSSOIR = '#948c7d',
  // In full sun the game shows a wall of the measured tint, #b9b1a5, as pure white, and the stones on it as well. A sixth darker the house is grey
  // between its yellow neighbours again, and the stones are a little farther from the plaster than in the photos, as white swallows half of that.
  PLASTER: Paint = { mat: 'plaster', tint: '#a39d93' },
  ROUGH: Paint = { mat: 'plaster', tint: '#a5a198' }, // the block of the gable is a little cleaner than the rest in every photo
  STONE: Paint = { mat: 'stone', tint: '#928a7c' },
  // Where the sun only grazes a wall, the grain of `stone` and `plaster` looks like bark. `plain` stays as smooth as the cut stone is here.
  // The reveals never get the full sun, so they keep the tint that was measured.
  CUTSTONE: Paint = { mat: 'plain', tint: '#b0a798' },
  SIDES: Paint = { mat: 'plain', tint: '#9a9285' },
  SHAFT: Paint = { mat: 'plain', tint: '#a59b8b' },
  PIER = { mat: 'plain', tint: '#a09686' } satisfies Paint,
  JOINT: Paint = { mat: 'plain', tint: '#7d7567' },
  SHEET: Paint = { mat: 'plain', tint: '#3f3b36' }, // old sheet metal, nearly black
  GREY: Paint = { mat: 'plain', tint: '#4b4540' },
  WHITE: Paint = { mat: 'paint', tint: '#e4e2dc' },
  GREEN: Paint = { mat: 'metal', tint: '#46534f' },
  IRON: Paint = { mat: 'paint', tint: '#22272a' },
  TILES: Paint = { mat: 'roof-tile', tint: '#91593d' } // as the kit has them on the house behind

/** Turns a face over: most things here are built once for the left and once for the right. */
const turned = (l: V3[], yes: boolean): V3[] => (yes ? l.reverse() : l)

// ---- column and piers --------------------------------------------------------------------------------------
type Ring = [outline: V2[], z: number]
/** Block with cut corners round c: half its width and depth, and how much is cut off. With `side` −1 it is the right half of a pier at a party wall, with 1 the left one. */
function eight(c: V2, w: number, d: number, k: number, side = 0): V2[] {
  const [x, y] = c
  if (side < 0)
    return [
      [x, y - d],
      [x + w - k, y - d],
      [x + w, y - d + k],
      [x + w, y + d - k],
      [x + w - k, y + d],
      [x, y + d],
    ]
  if (side > 0)
    return [
      [x, y + d],
      [x - w + k, y + d],
      [x - w, y + d - k],
      [x - w, y - d + k],
      [x - w + k, y - d],
      [x, y - d],
    ]
  return [
    [x - w + k, y - d],
    [x + w - k, y - d],
    [x + w, y - d + k],
    [x + w, y + d - k],
    [x + w - k, y + d],
    [x - w + k, y + d],
    [x - w, y + d - k],
    [x - w, y - d + k],
  ]
}
/** Skin between outlines at different heights, from below; the last one gets a lid. Half an outline stays open at the party wall. */
function stack(m: Mesh, l: readonly Ring[], p: Paint, half = false) {
  m.paint(p)
  for (let i = 0; i + 1 < l.length; i++) {
    const [[a, z0], [b, z1]] = [l[i], l[i + 1]]
    for (let k = 0; k < a.length - +half; k++) {
      const n = (k + 1) % a.length
      m.face([
        [...a[k], z0],
        [...a[n], z0],
        [...b[n], z1],
        [...b[k], z1],
      ])
    }
  }
  const [q, z] = l[l.length - 1]
  m.face(q.map((v): V3 => [v[0], v[1], z]))
}
/** Spur under the corner of a square slab, like a pyramid on its point: at the top it fills the whole cut corner of the pier, a hand below it ends in a round drop. `at` is the middle of the cut corner it lies on, `top` the underside of the slab, `k` its size. */
function spur(m: Mesh, at: V2, n: V2, top: number, p: Paint, k = 1) {
  const f = new Face([at[0], at[1], 0], [n[0] * Math.SQRT1_2, n[1] * Math.SQRT1_2, 0]),
    // [below the slab, half its width on the pier, half its width in front, how far it stands out]
    l = [
      [0, 0.142, 0.06, 0.16],
      [0.03, 0.118, 0.05, 0.106],
      [0.065, 0.087, 0.038, 0.06],
      [0.1, 0.055, 0.025, 0.031],
      [0.127, 0.027, 0.015, 0.018],
      [0.14, 0.031, 0.02, 0.032],
      [0.158, 0.027, 0.017, 0.032],
      [0.173, 0.01, 0.005, 0.014],
    ].map(q => q.map(v => v * k))
  m.paint(p)
  m.sheet(
    l.length,
    4,
    (r, i) => {
      const [z, a, b, d] = l[r],
        [u, e] = [
          [-a, 0],
          [-b, d],
          [b, d],
          [a, 0],
        ][i],
        [p0, p1] = [l[Math.max(0, r - 1)], l[Math.min(l.length - 1, r + 1)]],
        lean = (p0[3] - p1[3]) / (p1[0] - p0[0]), // how fast it comes forward upwards
        side = [-0.8, -0.35, 0.35, 0.8][i],
        N = [side, -lean * 0.9, 0.75],
        h = Math.hypot(...N),
        [o, q] = [f.at(0, 0, 0), f.at(N[0] / h, N[1] / h, N[2] / h)]
      return { p: f.at(u, top - z, e), n: [q[0] - o[0], q[1] - o[1], q[2] - o[2]], u, v: z }
    },
    true,
  )
}
/** One of the six strands of the shaft in cross section: [degrees from the middle of the thin fillet, radius, how dark it is, how dark right under the round band]. After the fillet a sharp valley, a shallow hollow with a faint edge, then the broad roll that runs down to the next one. */
const STRAND = [
    [-10, 0.3475, 0.97, 0.9],
    [-2.7, 0.323, 0.62, 0.3],
    [-1.7, 0.3355, 1.02, 0.45],
    [1.7, 0.3355, 1.02, 0.4],
    [2.9, 0.3195, 0.5, 0.2],
    [10, 0.3255, 0.86, 0.25],
    [17.5, 0.3375, 0.99, 0.35],
    [27, 0.3485, 1, 0.75],
    [39, 0.353, 1.01, 1],
  ] as const,
  TWIST = 101.5, // degrees per metre, rising to the right
  FILLET = -13.4 // where a fillet stands at the height of 1.15, in degrees from the front to the right
/** The twisted shaft between the heights of `l`. */
function shaft(m: Mesh, c: V2, l: readonly number[]) {
  const n = STRAND.length,
    wide = n * 6 + 1,
    rad = Math.PI / 180,
    at = (i: number): V2 => [STRAND[((i % n) + n) % n][0] + Math.floor(i / n) * 60, STRAND[((i % n) + n) % n][1]],
    first = m.verts
  m.paint(SHAFT)
  m.sheet(l.length, wide, (r, i) => {
    const z = l[r],
      [deg, q] = at(i),
      [a, b] = [at(i - 1), at(i + 1)],
      slope = (b[1] - a[1]) / ((b[0] - a[0]) * rad),
      w = (deg + FILLET + TWIST * (z - 1.15)) * rad,
      [s, k] = [Math.sin(w), Math.cos(w)],
      N: V3 = [q * s - slope * k, -q * k - slope * s, slope * q * TWIST * rad],
      h = Math.hypot(...N)
    return { p: [c[0] + s * q, c[1] - k * q, z], n: [N[0] / h, N[1] / h, N[2] / h], u: deg * rad * 0.35, v: z }
  })
  // no light finds its way into the valleys, and least of all where they end under the band
  for (let i = first; i < m.verts; i++) {
    const q = STRAND[((i - first) % wide) % n],
      k = i - first >= wide * (l.length - 1) ? q[3] : q[2]
    for (let j = 0; j < 3; j++) m.col[i * 4 + j] = Math.min(255, m.col[i * 4 + j] * k)
  }
}
/** The slab on column and left pier, [half its width, height]: a small fillet below, a gap, the plain face above. */
const SLAB: V2[] = [
  [0.31, 2.06],
  [0.402, 2.06],
  [0.418, 2.068],
  [0.418, 2.086],
  [0.405, 2.1],
  [0.387, 2.102],
  [0.387, 2.116],
  [0.418, 2.12],
  [0.42, 2.188],
  [0.412, HIGH],
]
/** The column between the arches: an eight-sided base, the twisted shaft between two round bands, and an eight-sided head that grows out of a bell. */
function column(out: Part, fine: boolean) {
  const m = out.m,
    c: V2 = [M, t / 2],
    o = (a: number, z: number): Ring => [eight(c, a, a, a * 0.586), z],
    q = (a: number, z: number): Ring => [eight(c, a, a, 0.025), z]
  box(out.hit, [...c, -0.25], 0.74, t, SPRING + 0.25, 0, 'plain')
  if (!fine) {
    stack(m, [o(0.44, -0.25), o(0.42, 0.45), o(0.35, 0.47), o(0.35, 1.95), q(0.4, 2.06), q(0.42, HIGH)], PIER)
    return
  }
  stack(
    m,
    [o(0.447, -0.25), o(0.447, 0.2), o(0.412, 0.224), o(0.412, 0.402), o(0.426, 0.412), o(0.429, 0.434), o(0.412, 0.45), o(0.365, 0.474)],
    { ...PIER, k: 0.95 },
  )
  lathe(
    m,
    [...c, 0],
    [
      [0.352, 0.465],
      [0.352, 0.6],
      [0.3, 0.6],
    ],
    18,
    SHAFT,
  )
  shaft(m, c, [0.6, 0.78, 0.965, 1.15, 1.335, 1.52, 1.685, 1.715])
  m.paint({ mat: 'plain', tint: '#4d463c' })
  const scoop = [
      [-9, 0.001],
      [-3, 0.02],
      [5, 0.033],
      [14, 0.026],
      [27, 0.001],
    ],
    under = (deg: number, z: number): V3 => [c[0] + 0.3462 * Math.sin(deg * RAD), c[1] - 0.3462 * Math.cos(deg * RAD), z]
  for (let k = 0; k < 6; k++) {
    const turn = FILLET + TWIST * (1.7 - 1.15) + k * 60
    for (let i = 0; i + 1 < scoop.length; i++) {
      const [[a, p], [b, q]] = [scoop[i], scoop[i + 1]]
      m.face([under(a + turn, 1.715 - p), under(b + turn, 1.715 - q), under(b + turn, 1.716), under(a + turn, 1.716)])
    }
  }
  lathe(
    m,
    [...c, 0],
    [
      [0.3, 1.715],
      [0.347, 1.715],
      [0.347, 1.777],
      [0.335, 1.8],
      [0.371, 1.804],
      [0.374, 1.82],
      [0.36, 1.85],
      [0.334, 1.9],
    ],
    18,
    SHAFT,
  )
  // the eight sides stand in the bell, which gives the scalloped line between the two
  stack(m, [o(0.334, 1.83), o(0.334, 1.897), o(0.344, 1.9), o(0.344, 2.06)], PIER)
  stack(
    m,
    SLAB.map(([a, z]) => q(a, z)),
    PIER,
  )
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) spur(m, [M + sx * 0.243, t / 2 + sy * 0.243], [sx, sy], 2.06, PIER)
}
/** Half of the pier at a party wall: `side` −1 at the left one, which has a single head, 1 at the right one, which has two. In the photos the right pier stands 10 cm further right than the joint of the survey, so its left half is narrow, and it grows wider with every head. Depth and heights of its necks, rings and slabs are those of No 37, which builds the other half. */
function joint(out: Part, side: -1 | 1, fine: boolean) {
  const m = out.m,
    x = side < 0 ? 0 : L,
    y = side < 0 ? t / 2 : 0.3,
    at = (w: number, d: number, z: number, k = 0.15): Ring => [eight([x, y], w, d, k, side), z],
    ring = (w: number, d: number, z: number) => [
      at(w, d, z),
      at(w + 0.02, d + 0.022, z + 0.004),
      at(w + 0.02, d + 0.022, z + 0.032),
      at(w, d, z + 0.036),
    ],
    /** Slab like that of the column, `w` wide, with its upper edge at z. */
    slab = (w: number, z: number) => SLAB.slice(1).map(([a, h]) => at(a - 0.42 + w, a - 0.01, h - HIGH + z, 0.025))
  box(out.hit, [x - side * 0.14, y, -0.25], 0.28, 0.62, SPRING + 0.25, 0, 'plain')
  if (!fine) return stack(m, [at(0.27, 0.3, -0.25), at(0.27, 0.3, 2.05), at(0.33, 0.4, 2.1, 0.03), at(0.33, 0.4, HIGH, 0.03)], PIER, true)
  stack(
    m,
    side > 0
      ? [
          at(0.29, 0.37, -0.25),
          at(0.29, 0.37, 0.09),
          at(0.215, 0.29, 0.17),
          at(0.2, 0.27, 0.172),
          at(0.2, 0.27, 1.224),
          ...ring(0.218, 0.27, 1.225),
          at(0.218, 0.27, 1.495),
          ...slab(0.292, 1.635),
          at(0.26, 0.27, 1.636),
          ...ring(0.26, 0.27, 1.79),
          at(0.26, 0.27, 2.06),
          ...slab(0.328, HIGH),
        ]
      : [
          at(0.3, 0.33, -0.25),
          at(0.3, 0.33, 0.2),
          at(0.281, 0.31, 0.23),
          ...ring(0.281, 0.31, 1.79),
          at(0.281, 0.31, 2.06),
          ...slab(0.335, HIGH),
        ],
    PIER,
    true,
  )
  // closes it at the joint, as the two halves are not quite of the same depth
  m.face(
    turned(
      [
        [x, y - 0.27, 0.2],
        [x, y + 0.27, 0.2],
        [x, y + 0.27, 2.05],
        [x, y - 0.27, 2.05],
      ],
      side < 0,
    ),
    PIER,
  )
  for (const [w, d, z] of side > 0
    ? [
        [0.218, 0.27, 1.495],
        [0.26, 0.27, 2.06],
      ]
    : [[0.281, 0.31, 2.06]])
    for (const sy of [-1, 1]) spur(m, [x - side * (w - 0.075), y + sy * (d - 0.075)], [-side, sy], z, PIER, 0.75)
}

// ---- passage and shop -------------------------------------------------------------------------------------------
/** Half of the arch across the passage at a party wall. The shared one is round and higher; in the photos one sees a flat arch on a pier with a band. */
function cross(out: Part, s: -1 | 1) {
  const m = out.m,
    k = 0.17,
    [y0, y1, spring, crown] = [0.7, 2.92, 2.48, 3.1],
    h = (y1 - y0) / 2,
    r = (h * h + (crown - spring) ** 2) / (2 * (crown - spring)),
    n = 9,
    a = Math.asin(h / r),
    arc = Array.from({ length: n + 1 }, (_, i): V2 => [
      y0 + h - r * Math.sin(a - (2 * a * i) / n),
      crown - r + r * Math.cos(a - (2 * a * i) / n),
    ]),
    // from the pier at the street over the opening to the shop
    line: V2[] = [[0, TOP], [0, HIGH], [y0, HIGH], ...arc, [y1, -0.25], [D, -0.25], [D, TOP]],
    x = (e: number) => (s < 0 ? e : L - e), // e counts from the joint
    at =
      (e: number) =>
      (q: V2): V3 => [x(e), q[0], q[1]]
  m.face(turned(line.map(at(k)), s > 0), PALE)
  // and its other side, which only shows if the arch of the neighbour is larger
  m.face(turned(line.map(at(0.002)), s < 0), PALE)
  for (let i = 1; i + 3 < line.length; i++)
    m.face(turned([at(0)(line[i]), at(k)(line[i]), at(k)(line[i + 1]), at(0)(line[i + 1])], s < 0), PALE)
  box(m, [x(k / 2 + 0.014), (y1 + D) / 2 - 0.02, 1.87], k + 0.03, D - y1 + 0.04, 0.1, 0, PALE, true)
  box(out.hit, [x(k / 2), (y1 + D) / 2, -0.25], k, D - y1, 2.7, 0, 'plain')
}
/** Where the shared shop ends and the window with the stairs begins. */
const SPLIT = 2.26,
  FRAMES: Paint = { mat: 'metal', tint: '#2c2a28' },
  INNER = FRAMES // what one sees of the wall between posts and glass
function stairs(out: Part, fine: boolean) {
  const m = out.m,
    f = new Face([0, D, 0], [0, -1, 0]),
    [u0, u1, v0, v1] = [2.32, 4.86, 0.3, 3.1]
  out.hit.face([f.at(SPLIT, -0.25), f.at(L, -0.25), f.at(L, TOP), f.at(SPLIT, TOP)])
  m.face(
    [f.at(SPLIT, -0.25), f.at(L, -0.25), f.at(L, TOP), f.at(SPLIT, TOP)],
    INNER,
    fine ? [[f.at(u0, v0), f.at(u1, v0), f.at(u1, v1), f.at(u0, v1)]] : [],
  )
  if (!fine) {
    out.panes.add(
      f,
      u0,
      v0,
      u1,
      v1,
      0.02,
      { w: 1, h: 1, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: '#2c2a28', fw: 0.07, deep: 0.1, arch: 0, room: 'shop' },
      0.4,
    )
    return
  }
  // frame and glass like those of the shared shop, and a dark board above both
  const d = -0.12
  m.paint(INNER)
  for (const [a, b] of [
    [
      [u0, v0],
      [u1, v0],
    ],
    [
      [u1, v0],
      [u1, v1],
    ],
    [
      [u0, v1],
      [u0, v0],
    ],
  ] as [V2, V2][])
    m.face([f.at(...a, 0), f.at(...b, 0), f.at(...b, d), f.at(...a, d)])
  for (const [a, b, c, e] of [
    [u0, v0, u0 + 0.05, v1],
    [u1 - 0.05, v0, u1, v1],
    [u0 + 0.05, v1 - 0.05, u1 - 0.05, v1],
    [u0 + 0.05, v0, u1 - 0.05, v0 + 0.05],
    [3.16, v0 + 0.05, 3.21, v1 - 0.05],
    [4.01, v0 + 0.05, 4.06, v1 - 0.05],
  ])
    f.block(m, a, b, c, e, d - 0.02, d + 0.05, FRAMES)
  out.clear.face(
    [
      f.at(u0 + 0.05, v0 + 0.03, d + 0.01),
      f.at(u1 - 0.05, v0 + 0.03, d + 0.01),
      f.at(u1 - 0.05, v1 - 0.05, d + 0.01),
      f.at(u0 + 0.05, v1 - 0.05, d + 0.01),
    ],
    'plain',
  )
  f.panel(m, u0 - 0.05, -0.25, u1 + 0.05, v0 - 0.03, 0.012, { mat: 'stone', tint: '#6f6a60' })
  f.block(m, 0.2, 3.07, L - 0.2, 3.5, 0, 0.045, FRAMES)
  for (const [a, b] of [
    [0.2, 0.35],
    [1.29, 1.43],
    [2.19, 2.35],
    [4.83, L - 0.2],
  ])
    f.block(m, a, -0.25, b, 3.08, 0, 0.03, FRAMES)
  // the room, a hand's breadth above the pavement like the other
  const inside = new Part(),
    i = inside.m,
    paint = (tint: string, k = 1): Paint => ({ mat: 'paint', tint, k }),
    [x0, x1, y0, y1, h] = [SPLIT + 0.1, L - 0.2, D + 0.16, D + 2, 3],
    shade = (q: V3) => 0.72 + 0.28 / (1 + Math.max(0, q[1] - y0) * 0.6),
    wall = paint('#d8c59a')
  i.face(
    [
      [x0, y0 - 0.06, 0.01],
      [x1, y0 - 0.06, 0.01],
      [x1, y1, 0.01],
      [x0, y1, 0.01],
    ],
    paint('#6f573f'),
    [],
    shade,
  )
  i.face(
    [
      [x0, y1, h],
      [x1, y1, h],
      [x1, y0, h],
      [x0, y0, h],
    ],
    paint('#dedbd3'),
    [],
    shade,
  )
  i.face(
    [
      [x0, y1, 0],
      [x1, y1, 0],
      [x1, y1, h],
      [x0, y1, h],
    ],
    wall,
    [],
    shade,
  )
  i.face(
    [
      [x0, y0, 0],
      [x0, y1, 0],
      [x0, y1, h],
      [x0, y0, h],
    ],
    wall,
    [],
    shade,
  )
  i.face(
    [
      [x1, y1, 0],
      [x1, y0, 0],
      [x1, y0, h],
      [x1, y1, h],
    ],
    wall,
    [],
    shade,
  )
  // Steps rise from the left to the right.
  const n = 11,
    [a, g] = [2.95, 0.19],
    [ya, yb] = [D + 1.12, y1],
    side: V3[] = [
      [a + n * g, ya, 0.02],
      [a + n * g, ya, n * 0.18],
    ]
  for (let j = n - 1; j >= 0; j--) side.push([a + j * g, ya, (j + 1) * 0.18], [a + j * g, ya, j * 0.18 + 0.02])
  i.face(side, paint('#b3aa99'))
  for (let j = 0; j < n; j++) {
    const [x, z] = [a + j * g, j * 0.18]
    i.face(
      [
        [x, yb, z],
        [x, ya, z],
        [x, ya, z + 0.18],
        [x, yb, z + 0.18],
      ],
      paint('#a5825a', 0.85),
    )
    i.face(
      [
        [x, ya, z + 0.18],
        [x + g, ya, z + 0.18],
        [x + g, yb, z + 0.18],
        [x, yb, z + 0.18],
      ],
      paint('#a5825a'),
    )
    if (j % 2 === 0)
      i.face(
        [
          [x + 0.08, ya - 0.005, z + 0.18],
          [x + 0.105, ya - 0.005, z + 0.18],
          [x + 0.105, ya - 0.005, z + 1.05],
          [x + 0.08, ya - 0.005, z + 1.05],
        ],
        paint('#3a3a40'),
      )
  }
  tube(
    i,
    [
      [a + 0.06, ya, 1.1],
      [a + n * g, ya, 1.1 + (n - 0.4) * 0.18],
    ],
    0.022,
    5,
    paint('#7c5f42'),
  )
  // in the window tea chests and tall tins on a low step
  const r = random('kisten36')
  box(i, [(u0 + u1) / 2, y0 + 0.4, 0], u1 - u0, 0.8, 0.2, 0, paint('#8f744f'))
  for (const [x, w, z, y] of [
    [2.62, 0.36, 0.2, 0.44],
    [2.98, 0.28, 0.2, 0.34],
    [2.64, 0.26, 0.56, 0.46],
    [3.6, 0.32, 0.2, 0.46],
    [4.3, 0.36, 0.2, 0.42],
    [4.65, 0.28, 0.2, 0.34],
    [4.33, 0.24, 0.56, 0.44],
  ]) {
    const turn = r.range(-0.12, 0.12)
    box(i, [x, y0 + y, z], w, w * 0.8, w, turn, paint(r.range(0, 1) < 0.5 ? '#a5825a' : '#b9986c', r.range(0.85, 1.05)))
    if (w > 0.27)
      i.face(
        [
          [x - w * 0.3, y0 + y - w * 0.4 - 0.012, z + w * 0.3],
          [x + w * 0.3, y0 + y - w * 0.4 - 0.012, z + w * 0.3],
          [x + w * 0.3, y0 + y - w * 0.4 - 0.012, z + w * 0.72],
          [x - w * 0.3, y0 + y - w * 0.4 - 0.012, z + w * 0.72],
        ],
        paint('#7a2e2a'),
      )
  }
  for (const [x, z, tint] of [
    [3.34, 0.2, '#2f5a4a'],
    [3.88, 0.2, '#7a2e2a'],
    [2.96, 0.48, '#c69a3c'],
  ] as const)
    lathe(
      i,
      [x, y0 + 0.3, z],
      [
        [0.085, 0],
        [0.085, 0.26],
        [0.05, 0.285],
        [0.05, 0.31],
        [0.001, 0.313],
      ],
      9,
      paint(tint),
    )
  for (const x of [2.9, 4.2])
    lathe(
      i,
      [x, y0 + 0.45, h - 0.012],
      [
        [0.001, 0],
        [0.06, 0],
      ],
      8,
      { mat: 'glow', tint: '#ffd79c' },
    )
  out.put(shine(inside), [0, 0, 0.1])
  // hidden skins above and behind keep the sun out
  for (const e of [0.2, 0.4])
    m.face(
      [
        [x0 - e, y1 + e, h + e],
        [x1 + e, y1 + e, h + e],
        [x1 + e, y0 - 0.1, h + e],
        [x0 - e, y0 - 0.1, h + e],
      ],
      PALE,
    )
  m.face(
    [
      [x0 - 0.2, y1 + 0.2, 0],
      [x0 - 0.2, y1 + 0.2, h + 0.4],
      [x1 + 0.2, y1 + 0.2, h + 0.4],
      [x1 + 0.2, y1 + 0.2, 0],
    ],
    PALE,
  )
}

// ---- arches --------------------------------------------------------------------------------------------------
/** Heights at which the skin of an arch is divided, in degrees above its springing; the last row is its point. The joints between the stones lie on some of them. */
const ROWS = [6, 8.33, 13.5, 19, 24.5, 30, 35, 40.3, 44.8, 49.2, 53.8, 58.5],
  JOINTS = [8.33, 19, 30, 40.3, 49.2, 58.5],
  STOP = 3.64, // here the moulding has run out into the sharp edge below it
  /** The moulding from the wall to the underside, [beyond the underside, out of the wall]: a hollow, then a round roll. */
  HOLLOW: V2[] = [
    [CUT, 0.004],
    [0.044, -0.019],
    [0.035, -0.034],
    [0.026, -0.04],
  ],
  ROLL: V2[] = [
    [0.026, -0.04],
    [0.012, -0.031],
    [0, -0.048],
    [0, -0.078],
  ],
  RAD = Math.PI / 180,
  /** Angle of a row for the circle r, all of which end in the middle of the arch. */
  angle = (j: number, r: number) => (j < ROWS.length ? ROWS[j] * RAD : Math.acos(OUT / r)),
  /** The same circle as the inner side of the wall has it: the shared passage divides each half into eight straight pieces. */
  chord = (a: number) => {
    const w = Math.acos(OUT / R) / 8
    return (R * Math.cos(w / 2)) / Math.cos((a % w) - w / 2)
  },
  /** Point of the arch round c, on the circle r and `d` out of the wall; `side` −1 is its left half. */
  onArch = (c: number, side: number, a: number, r: number): V2 => [c + side * (r * Math.cos(a) - OUT), SPRING + r * Math.sin(a)]
/** The edge of an arch in the face of the wall, from the slab on the left over the point to the slab on the right. */
function edgeOf(c: number): V2[] {
  const leg = (side: number): V2[] => [
    [c + side * HALF, HIGH],
    [c + side * HALF, SPRING],
    onArch(c, side, STOP * RAD, R),
    ...ROWS.map((_, j) => onArch(c, side, angle(j, R + CUT), R + CUT)),
  ]
  return [...leg(-1), [c, SPRING + Math.sqrt((R + CUT) ** 2 - OUT ** 2)], ...leg(1).reverse()]
}
function archOf(m: Mesh, c: number) {
  const r = random(`arch36${c}`),
    n = ROWS.length,
    paint = (k: number): Paint => ({ mat: 'plain', tint: VOUSSOIR, k })
  for (const side of [-1, 1]) {
    const right = side > 0,
      p = (a: number, q: number, d: number): V3 => F.at(...onArch(c, side, a, q), d),
      row = (j: number, q: number, d: number) => p(angle(j, q), q, d),
      /** Skin along the arch over a profile, smooth in both directions; `dark` shades its points. */
      skin = (l: readonly V2[], dark: readonly number[]) => {
        const first = m.verts
        m.sheet(
          n + 1,
          l.length,
          (j, i) => {
            const [a, b] = [l[Math.max(0, i - 1)], l[Math.min(l.length - 1, i + 1)]],
              s = Math.hypot(b[0] - a[0], b[1] - a[1]),
              [e, d] = [(b[1] - a[1]) / s, (a[0] - b[0]) / s],
              q = l[i][1] === -t ? chord(angle(j, R)) : R + l[i][0],
              w = angle(j, q)
            return { p: row(j, q, l[i][1]), n: [e * side * Math.cos(w), -d, e * Math.sin(w)], u: w * R, v: l[i][1] - l[i][0] }
          },
          right,
        )
        for (let i = first; i < m.verts; i++) for (let j = 0; j < 3; j++) m.col[i * 4 + j] *= dark[(i - first) % l.length]
      }
    m.paint(paint(0.97))
    skin(HOLLOW, [1.02, 1, 0.9, 0.7])
    skin(ROLL, [0.7, 0.94, 1.02, 0.97])
    m.paint(paint(0.95))
    skin(
      [
        [0, -0.078],
        [0, -t],
      ],
      [1, 1],
    )
    // the corners of the inner wall lie between two of these rows; without these small faces the sky shines through there
    m.paint(PALE)
    for (let i = 1; i < 8; i++) {
      const a = (Math.acos(OUT / R) * i) / 8,
        j = ROWS.findIndex(q => q * RAD > a),
        [e, g] = [angle(j - 1, R), angle(j, R)]
      m.face(turned([p(e, chord(e), -t), p(a, R + 0.001, -t), p(g, chord(g), -t)], right))
    }
    m.paint(paint(0.95))
    // the jamb below: a sharp edge up to the stop, and the stop itself, a small slanted leaf
    const foot = p(STOP * RAD, R, 0.004),
      jamb = (z: number, d: number): V3 => F.at(c + side * HALF, z, d)
    m.face(turned([jamb(HIGH - 0.01, -t), jamb(HIGH - 0.01, 0.004), jamb(SPRING, 0.004), jamb(SPRING, -t)], !right))
    m.face(turned([jamb(SPRING, -t), jamb(SPRING, 0.004), foot, p(STOP * RAD, chord(STOP * RAD), -t)], !right))
    m.face(turned([p(STOP * RAD, chord(STOP * RAD), -t), foot, row(0, R, -0.078), p(angle(0, R), chord(angle(0, R)), -t)], !right))
    m.paint(paint(1.04))
    const lip = [...HOLLOW, ...ROLL.slice(1)]
    for (let i = 0; i + 1 < lip.length; i++)
      m.face(turned([foot, row(0, R + lip[i][0], lip[i][1]), row(0, R + lip[i + 1][0], lip[i + 1][1])], !right))
    // the stones, level with the wall: the lowest reaches from arch to arch, or to the end of the house
    const end = side < 0 ? (c < M ? 0 : M) : c < M ? M : L,
      bed = SPRING + RIM * Math.sin(ROWS[1] * RAD)
    let k = 1
    m.face(
      turned(
        [
          F.at(c + side * HALF, HIGH, 0.004),
          F.at(end, HIGH, 0.004),
          F.at(end, bed, 0.004),
          row(1, RIM, 0.004),
          row(1, R + CUT, 0.004),
          row(0, R + CUT, 0.004),
          foot,
          F.at(c + side * HALF, SPRING, 0.004),
        ],
        !right,
      ),
      paint(1),
    )
    for (let j = 1; j < n; j++) {
      if (JOINTS.includes(ROWS[j])) k = j === n - 1 ? 1 : r.range(0.95, 1.05)
      m.face(turned([row(j, R + CUT, 0.004), row(j, RIM, 0.004), row(j + 1, RIM, 0.004), row(j + 1, R + CUT, 0.004)], !right), paint(k))
    }
    // and the fine joints round them
    m.paint(JOINT)
    for (const a of JOINTS) {
      const [e, g] = [a * RAD - 0.0019, a * RAD + 0.0019]
      m.face(turned([p(e, R + CUT, 0.007), p(e, RIM, 0.007), p(g, RIM, 0.007), p(g, R + CUT, 0.007)], !right))
      m.face(turned([p(e, R - 0.002, -t), p(e, R - 0.002, -0.07), p(g, R - 0.002, -0.07), p(g, R - 0.002, -t)], !right))
    }
    const [e0, e1] = [onArch(c, side, ROWS[1] * RAD, RIM)[0], end]
    F.panel(m, Math.min(e0, e1), bed - 0.0035, Math.max(e0, e1), bed + 0.0035, 0.007)
    for (let j = 1; j < n; j++)
      m.face(
        turned(
          [row(j, RIM - 0.004, 0.007), row(j, RIM + 0.003, 0.007), row(j + 1, RIM + 0.003, 0.007), row(j + 1, RIM - 0.004, 0.007)],
          !right,
        ),
      )
  }
}

// ---- windows ---------------------------------------------------------------------------------------------------
/** Iron holder for flowers before the lowest panes: a rod between two end plates, a bow with a pin in its middle, two small arms. Its origin is the middle of the rod. */
function holder(): Part {
  const out = new Part(),
    m = out.m,
    d = -0.15,
    bow: V2[] = [
      [-0.165, 0.012],
      [-0.135, -0.03],
      [-0.124, -0.1],
      [-0.114, -0.22],
      [-0.075, -0.315],
      [0, -0.355],
    ],
    line = [
      ...bow,
      ...bow
        .slice(0, -1)
        .reverse()
        .map((q): V2 => [-q[0], q[1]]),
    ]
  m.paint(IRON)
  F.block(m, -WIDE / 2, -0.01, WIDE / 2, 0.01, d - 0.01, d + 0.01)
  for (const s of [-1, 1]) F.panel(m, s * (WIDE / 2 - 0.016) - 0.016, -0.065, s * (WIDE / 2 - 0.016) + 0.016, 0.065, d + 0.012)
  mould(m, F, line, [
    [d + 0.014, -0.008],
    [d + 0.014, 0.008],
  ])
  F.panel(m, -0.009, -0.4, 0.009, 0.075, d + 0.018)
  for (const s of [-1, 1]) tube(m, [F.at(s * 0.3, -0.005, d), F.at(s * 0.21, -0.035, d + 0.13), F.at(s * 0.205, 0.075, d + 0.15)], 0.008, 3)
  return out
}
type Look = {
  h: number
  /** The transom, from the lower edge of the opening. */ bar: V2
  /** Panes one above the other below and above it. */ rows: V2
  rise?: number
  key?: boolean
  holder: Part
  seed: number
}
/** White window with three panes side by side, set deep into a flat frame of stone. Origin: middle of its lower edge. */
function pane(o: Look, fine: boolean): Win {
  const { h, bar, rows, rise = 0, seed } = o,
    part = new Part(),
    m = part.m,
    w = WIDE / 2,
    c = (bar[0] + bar[1]) / 2,
    ring = opening(-w, 0, w, h, rise),
    look = { w: WIDE, h, sill: 0, sashes: 1, transom: 0, frame: '#e4e2dc', fw: 0.095, deep: DEEP, room: 'office' as const },
    s = random(`w36${seed}`)(),
    dusk = h - 0.235 // down to here the lintel shades the window
  if (!fine) {
    part.panes.add(F, -w, 0, w, h, 0.02, { ...look, bars: [3, rows[0]], transom: c / h, arch: rise, fw: 0.11 }, s)
    return { part, ring }
  }
  part.panes.add(F, -w, 0, w, c, -DEEP, { ...look, h: c, bars: [1, 1], arch: 0 }, s)
  part.panes.add(F, -w, c, w, h, -DEEP, { ...look, h: h - c, bars: [1, 1], arch: rise }, s)
  reveal(m, ring, DEEP + 0.01, CUTSTONE)
  band(m, F, WIDE, h, rise, FRAME, 0, STONE, -IN)
  // The bars are real ones: the shader of the glass draws them thinner than they are here.
  const f = 0.095,
    e = -DEEP + 0.024,
    q = (u: number, v: number, d: number) => F.at(u, v, d)
  // The game overlooks shadows that fall less than a foot deep, and the window would shine out from under its lintel. So what lies in this shadow is
  // told to look down, away from the sun, although it stands upright.
  const shaded = (l: V3[]) => m.face(l, WHITE, [], undefined, [0, -0.55, -0.835]),
    strip = (u0: number, v0: number, u1: number, v1: number, d: number) =>
      shaded([F.at(u0, v0, d), F.at(u1, v0, d), F.at(u1, v1, d), F.at(u0, v1, d)])
  m.paint(WHITE)
  for (const [v0, v1, k] of [
    [f, bar[0], rows[0]],
    [bar[1], h - f - rise * 0.6, rows[1]],
  ] as const) {
    for (const x of [-1, 1].map(i => (i * (w - f)) / 3)) {
      const [a, b] = [x - 0.019, x + 0.019]
      F.panel(m, a, v0, b, Math.min(v1, dusk), e)
      if (v1 > dusk) strip(a, dusk, b, v1, e)
      m.face([q(a, v0, -DEEP), q(a, v0, e), q(a, v1, e), q(a, v1, -DEEP)])
      m.face([q(b, v0, e), q(b, v0, -DEEP), q(b, v1, -DEEP), q(b, v1, e)])
    }
    for (let i = 1; i < k; i++) {
      const v = v0 + ((v1 - v0) * i) / k
      F.panel(m, -w + f, v - 0.018, w - f, v + 0.018, e + 0.001)
      m.face([q(-w + f, v - 0.018, -DEEP), q(w - f, v - 0.018, -DEEP), q(w - f, v - 0.018, e), q(-w + f, v - 0.018, e)])
    }
  }
  const rail = h - f - rise * 0.6
  shaded(opening(-w, rail, w, h, rise).map(p => q(p[0], p[1], e - 0.003)))
  for (const x of [-w, w - f]) strip(x, dusk, x + f, rail, e - 0.003)
  // the transom ends on the posts of the frame, a little before the stone
  const g = (d: number, v: number): V2 => [-DEEP + d, v - c]
  mould(
    m,
    F,
    [
      [-w + 0.045, c],
      [w - 0.045, c],
    ],
    [
      g(0, bar[0]),
      g(0.055, bar[0] + 0.004),
      g(0.055, bar[0] + 0.05),
      g(0.036, bar[0] + 0.062),
      g(0.036, bar[1] - 0.06),
      g(0.07, bar[1] - 0.04),
      g(0.075, bar[1] - 0.004),
      g(0, bar[1] + 0.004),
    ],
  )
  // small clips for lights on the sill
  m.paint(IRON)
  for (const u of [-0.33, -0.11, 0.11, 0.33]) F.panel(m, u - 0.012, 0, u + 0.012, 0.05, -0.2)
  part.put(o.holder, [0, 0, 0.467])
  if (o.key) {
    // The keystone is a wedge that runs back to the window and hangs a little below the lintel.
    const [a, b, v0, v1] = [0.078, 0.097, h - 0.042, h + 0.265],
      k = (u: number, v: number, d: number) => F.at(u, v, d)
    m.paint({ ...(STONE as object), k: 1.03 } as Paint)
    m.face([k(-a, v0, 0.008), k(a, v0, 0.008), k(b, v1, 0.008), k(-b, v1, 0.008)])
    m.face([k(-a, v0, -DEEP), k(a, v0, -DEEP), k(a, v0, 0.008), k(-a, v0, 0.008)])
    m.face([k(-a, v0, -DEEP), k(-a, v0, 0.008), k(-b, v1, 0.008), k(-b, v1, -DEEP)])
    m.face([k(a, v0, 0.008), k(a, v0, -DEEP), k(b, v1, -DEEP), k(b, v1, 0.008)])
    m.face([k(-b, v1, 0.008), k(b, v1, 0.008), k(b, v1, -IN), k(-b, v1, -IN)])
  }
  return { part, ring }
}

// ---- walls and mouldings -----------------------------------------------------------------------------------------
/** String courses, the cornice at the foot of the gable and the covers of its blocks: [out of the wall, up], from below. */
const LOWER: V2[] = [
    [0, -0.112],
    [0.028, -0.108],
    [0.03, -0.078],
    [0.036, -0.07],
    [0.056, -0.045],
    [0.074, -0.034],
    [0.075, 0],
    [0, 0.032],
  ],
  UPPER: V2[] = [
    [0, -0.142],
    [0.018, -0.14],
    [0.018, -0.082],
    [0.05, -0.08],
    [0.066, -0.066],
    [0.098, -0.05],
    [0.14, -0.042],
    [0.152, -0.038],
    [0.152, -0.03],
  ],
  LID: V2[] = [
    [0.148, -0.032],
    [0.157, -0.032],
    [0.157, 0],
    [0, 0.018],
  ],
  KNEE: V2[] = [
    [0, -0.115],
    [0.02, -0.112],
    [0.024, -0.09],
    [0.046, -0.084],
    [0.06, -0.062],
    [0.1, -0.042],
    [0.128, -0.034],
    [0.13, -0.026],
  ],
  KNEELID: V2[] = [
    [0.126, -0.028],
    [0.145, -0.028],
    [0.145, 0],
    [0, 0.022],
  ]
/** The upper string course with its row of tiny teeth, seen from below. */
function belt(out: Part, v: number, fine: boolean) {
  course(out, 0, L, v, UPPER, STONE, fine, 0.6)
  course(out, 0, L, v, LID, SHEET, fine, 0)
  if (!fine) return
  const m = out.m,
    n = 100,
    w = (L - 0.02) / n
  m.paint({ mat: 'stone', tint: '#9a9283' })
  for (let i = 0; i < n; i++) {
    const [a, b] = [0.01 + (i + 0.26) * w, 0.01 + (i + 0.74) * w],
      q = (u: number, z: number, d: number) => F.at(u, v + z, d)
    m.face([q(a, -0.126, 0.046), q(b, -0.126, 0.046), q(b, -0.084, 0.046), q(a, -0.084, 0.046)])
  }
}
/** A storey between two string courses: plaster, with the stones that tie the frames of its windows to each other and to the ends of the wall. */
function storey(out: Part, v0: number, v1: number, sill: V2, ties: readonly V2[], spots: Spot[], fine: boolean) {
  const m = out.m,
    d = fine ? -IN : 0,
    w = WIDE / 2 + FRAME,
    r = random(`storey${v0}`)
  m.face(
    [F.at(0, v0, d), F.at(L, v0, d), F.at(L, v1, d), F.at(0, v1, d)],
    PLASTER,
    fine ? spots.map(s => s.win.ring.map(q => F.at(s.u + q[0], s.v + q[1], d))) : [],
  )
  for (const s of spots) out.on(F, s.win.part, s.u, s.v)
  if (!fine) {
    F.panel(m, M - ROW - w, sill[0], M + ROW + w, sill[1], 0.012, STONE)
    for (const s of spots) F.panel(m, s.u - w, s.v, s.u + w, s.v + (s.win.ring[2][1] + FRAME), 0.012, STONE)
    return
  }
  F.block(m, M - ROW - w, sill[0], M + ROW + w, sill[1], -IN, 0, STONE)
  const gaps: V2[] = [
    [0, M - ROW - w],
    [M - ROW + w, M - w],
    [M + w, M + ROW - w],
    [M + ROW + w, L],
  ]
  for (const [a, b] of ties)
    for (const [u0, u1] of gaps) {
      m.paint({ mat: 'stone', tint: '#928a7c', k: r.range(0.94, 1.05) })
      F.panel(m, u0 - 0.004, a, u1 + 0.004, b, -0.001)
      m.face([F.at(u0, b, -0.001), F.at(u1, b, -0.001), F.at(u1, b, -IN), F.at(u0, b, -IN)])
      // dirt has gathered in the edge below them
      F.panel(m, u0, a - 0.012, u1, a + 0.001, -IN + 0.003, SHEET)
      m.face([F.at(u0, a, -IN), F.at(u1, a, -IN), F.at(u1, a, -0.001), F.at(u0, a, -0.001)], SHEET)
    }
}

// ---- gable -------------------------------------------------------------------------------------------------------
/** The corner stones of the block, from below: height at which each begins, and how far it reaches in from the middle of the gable. Two of them tie the frame of the window. */
const TEETH = [
    [FOOT, 1.132],
    [12.565, 0.61],
    [12.77, 1.132],
    [13.53, 0.61],
    [13.73, 1.132],
    [14.4, 0.895],
    [14.7, 1.132],
    [15.39, 0.895],
    [15.7, 1.132],
    [16.36, 0],
  ] as const,
  CAP = 16.62,
  LOWCAP = 14.615,
  HOLE = [0.2925, 0.9475, 12.35, 14.135] as const, // the opening of a side piece, seen from the outer edge
  STEP = 13.69 // above this joint the outer post stands out a little
/** Ledge with a mitred profile round three or four sides of a block, and a lid of sheet metal. */
function cover(m: Mesh, path: V2[], closed: boolean, z: number, stone: V2[], metal: V2[], fine: boolean) {
  if (fine) sweep(m, path, stone, z, STONE, closed, false)
  sweep(m, path, fine ? metal : [[0.02, 0], [metal[2][0], metal[0][1]], metal[2]], z, SHEET, closed, false)
}
function block(out: Part, spot: Spot, fine: boolean) {
  const m = out.m,
    [a, b] = [M - BLOCK, M + BLOCK],
    d = fine ? -IN : 0,
    r = random('block36')
  m.face(
    [F.at(a, FOOT - 0.02, d), F.at(b, FOOT - 0.02, d), F.at(b, CAP, d), F.at(a, CAP, d)],
    ROUGH,
    fine ? [spot.win.ring.map(q => F.at(spot.u + q[0], spot.v + q[1], d))] : [],
  )
  out.on(F, spot.win.part, spot.u, spot.v)
  for (const s of [-1, 1]) {
    const u = M + s * BLOCK
    m.face(turned([F.at(u, FOOT - 0.02, 0), F.at(u, FOOT - 0.02, -T), F.at(u, CAP, -T), F.at(u, CAP, 0)], s < 0), SIDES)
    for (let i = 0; fine && i + 1 < TEETH.length; i++) {
      const [v0, w] = TEETH[i],
        v1 = TEETH[i + 1][0],
        [u0, u1] = s < 0 ? [u, M - w] : [M + w, u]
      F.block(m, u0, v0 + 0.003, u1, v1 - 0.003, -IN, 0, { mat: 'stone', tint: '#9b9488', k: r.range(0.93, 1.05) })
    }
  }
  m.face([F.at(b, FOOT - 0.02, -T), F.at(a, FOOT - 0.02, -T), F.at(a, CAP, -T), F.at(b, CAP, -T)], ROUGH)
  F.block(m, a, 16.355, b, CAP, -IN, 0.001, { mat: 'stone', tint: '#9b9488' })
  cover(
    m,
    [
      [a, 0],
      [b, 0],
      [b, T],
      [a, T],
    ],
    true,
    CAP,
    [
      [0, -0.004],
      [0.03, 0.002],
      [0.032, 0.024],
      [0.05, 0.034],
      [0.088, 0.06],
      [0.132, 0.074],
      [0.14, 0.078],
      [0.14, 0.108],
    ],
    [
      [0.136, 0.104],
      [0.17, 0.104],
      [0.17, 0.136],
      [0, 0.15],
    ],
    fine,
  )
  m.face(
    [
      F.at(a, CAP + (fine ? 0.15 : 0.136), 0),
      F.at(b, CAP + (fine ? 0.15 : 0.136), 0),
      F.at(b, CAP + (fine ? 0.15 : 0.136), -T),
      F.at(a, CAP + (fine ? 0.15 : 0.136), -T),
    ],
    SHEET,
  )
}
/** One of the two low pieces beside the block, with an opening that goes right through it. `s` −1 is the left one. */
function wing(out: Part, s: -1 | 1, fine: boolean) {
  const m = out.m,
    x = (e: number) => (s < 0 ? e : L - e), // e is counted from the outer edge
    w = M - BLOCK,
    [e0, e1, v0, v1] = HOLE,
    [front0, back0] = [-SIDE, -SIDE - THIN],
    [l, r] = [Math.min(x(0), x(w)), Math.max(x(0), x(w))],
    [h0, h1] = [Math.min(x(e0), x(e1)), Math.max(x(e0), x(e1))],
    ring = opening(h0, v0, h1, v1, 0.06),
    at = (d: number) => (q: V2) => F.at(q[0], q[1], d),
    box4: V2[] = [
      [l, FOOT - 0.2],
      [r, FOOT - 0.2],
      [r, LOWCAP + 0.02],
      [l, LOWCAP + 0.02],
    ]
  m.face(box4.map(at(front0)), SIDES, [ring.map(at(front0))])
  m.face(box4.map(at(back0)).reverse(), SIDES, [ring.map(at(back0))])
  m.face(
    turned(
      [F.at(x(0), FOOT - 0.2, front0), F.at(x(0), FOOT - 0.2, back0), F.at(x(0), LOWCAP + 0.02, back0), F.at(x(0), LOWCAP + 0.02, front0)],
      s < 0,
    ),
    SIDES,
  )
  // the cut through the wall
  m.paint(SIDES)
  ring.forEach((a, i) => {
    const c = ring[(i + 1) % ring.length]
    m.face([F.at(...a, front0), F.at(...c, front0), F.at(...c, back0), F.at(...a, back0)])
  })
  cover(
    m,
    s < 0
      ? [
          [w, SIDE + THIN],
          [0, SIDE + THIN],
          [0, SIDE],
          [w, SIDE],
        ]
      : [
          [L - w, SIDE],
          [L, SIDE],
          [L, SIDE + THIN],
          [L - w, SIDE + THIN],
        ],
    false,
    LOWCAP,
    [
      [0, -0.022],
      [0.022, -0.016],
      [0.03, 0.004],
      [0.052, 0.012],
      [0.06, 0.02],
      [0.06, 0.075],
    ],
    [
      [0.056, 0.072],
      [0.085, 0.072],
      [0.085, 0.1],
      [0, 0.108],
    ],
    fine,
  )
  const z = LOWCAP + (fine ? 0.108 : 0.1)
  m.face([F.at(l, z, front0), F.at(r, z, front0), F.at(r, z, back0), F.at(l, z, back0)], SHEET)
  // the ledge under the opening
  F.block(m, l, 12.25, r, 12.312, front0, -0.035, STONE)
  F.block(m, l, 12.31, r, 12.334, front0, -0.025, SHEET)
  if (!fine) return
  // above a joint the outer post and the lintel stand out by the thickness of a finger
  const lift = front0 + 0.018,
    head = ring.slice(2).reverse(),
    upper: V2[] =
      s < 0
        ? [[l, STEP], [h0, STEP], ...head, [r, head[head.length - 1][1]], [r, LOWCAP + 0.01], [l, LOWCAP + 0.01]]
        : [[l, head[0][1]], ...head, [h1, STEP], [r, STEP], [r, LOWCAP + 0.01], [l, LOWCAP + 0.01]]
  m.face(upper.map(at(lift)), { mat: 'stone', tint: '#9b9385' })
  m.paint(SIDES)
  upper.forEach((a, i) => {
    const c = upper[(i + 1) % upper.length]
    if (a[1] < LOWCAP) m.face([F.at(...a, lift), F.at(...a, front0), F.at(...c, front0), F.at(...c, lift)])
  })
  const [p0, p1] = s < 0 ? [l, h0] : [h1, r]
  F.panel(m, p0, STEP - 0.016, p1, STEP + 0.002, front0 + 0.003, SHEET)
  // the same joint on the two sides of the post
  for (const [u, right] of [
    [p0, false],
    [p1, true],
  ] as const) {
    const o = right ? 0.002 : -0.002
    m.face(
      turned(
        [F.at(u + o, STEP - 0.016, front0), F.at(u + o, STEP - 0.016, back0), F.at(u + o, STEP, back0), F.at(u + o, STEP, front0)],
        !right,
      ),
      SHEET,
    )
  }
  F.block(m, p0, 12.334, p1, 12.55, front0, front0 + 0.016, SIDES)
}
/** The cornice at the foot of the gable: a piece on either side that turns round the corner and ends free before the block. */
function knee(out: Part, s: -1 | 1, fine: boolean) {
  const m = out.m,
    e = s < 0 ? M - 1.02 : M + 1.02,
    c = s < 0 ? 0.07 : L - 0.07, // with the overhang it ends 7 cm beyond the joint
    path: V2[] =
      s < 0
        ? [
            [c, 0.3],
            [c, 0],
            [e, 0],
          ]
        : [
            [e, 0],
            [c, 0],
            [c, 0.3],
          ],
    v = 11.965
  for (const [l, p] of (fine
    ? [
        [KNEE, STONE],
        [KNEELID, SHEET],
      ]
    : [
        [
          [
            [0, -0.115],
            [0.145, 0],
            [0, 0.022],
          ],
          STONE,
        ],
      ]) as [V2[], Paint][]) {
    sweep(m, path, l, v, p, false, false)
    m.face(
      turned(
        l.map(q => F.at(e, v + q[1], q[0])),
        s < 0,
      ),
      p,
    )
  }
}
/** The piece of roof behind the gable. In the photos it is steeper than in the survey and begins a little behind the wall, otherwise one would not see the roof of No 37 through the right opening. At its back it meets the planes on which the kit builds the rest of the house. */
function roofs(out: Part, fine: boolean) {
  const m = out.m,
    y = 0.62,
    rows = fine ? 5 : 2,
    // from the left eave over the ridge to the right one: in front, and at the back with the step in the edge of the house behind
    a: V3[] = [
      [0, y, 10.9],
      [0.42, y, 11.794],
      [2.6, y, 16.43],
      [4.75, y, 11.813],
      [L, y, 10.9],
    ],
    b: V3[] = [
      [-0.14, 3.03, 11.63],
      [0.29, 3.52, 12.425],
      [2.5, 3.64, 16.41],
      [4.49, 3.73, 12.615],
      [5.08, 3.25, 11.55],
    ],
    at = (i: number, k: number): V3 => [0, 1, 2].map(j => a[k][j] + ((b[k][j] - a[k][j]) * i) / rows) as unknown as V3
  m.paint(TILES)
  for (let i = 0; i < rows; i++) for (let k = 0; k < 4; k++) m.face([at(i, k), at(i, k + 1), at(i + 1, k + 1), at(i + 1, k)])
  const down = (q: V3): V3 => [q[0], q[1], q[2] - 2.2]
  m.face([a[0], b[0], down(b[0]), down(a[0])], PALE)
  m.face([b[4], a[4], down(a[4]), down(b[4])], PALE)
  // its front under grey sheet metal, and the gutter between it and the gable
  m.face([a[0], a[4], a[3], a[2], a[1]], GREY)
  m.face(
    [
      [0, 0.05, 12],
      [L, 0.05, 12],
      [L, y, 12],
      [0, y, 12],
    ],
    GREY,
  )
  if (fine)
    tube(
      m,
      [
        [2.6, y - 0.02, 16.445],
        [2.5, 3.64, 16.425],
      ],
      0.1,
      6,
      { mat: 'roof-tile', tint: '#91593d', k: 0.88 },
    )
}

/** The game works out reflected light in cells of 2.5 m and asks the middle of each whether a house hangs over it (kit/columns.ts). At the right end of
 *  this front that middle lies in the open, 0.83 m before the wall, and the next one inside the hollow wall of No 37. Both cells were taken for the crown
 *  of a tree and threw green light on the passage, the reveals and the cornices. Two specks of a few millimetres high up at each of the two places,
 *  one that looks up and one that looks down, say that this is masonry. */
function masonry(m: Mesh) {
  const r = 0.003
  for (const [x, y] of [
    [4.803, -0.834],
    [7.562, 0.343],
  ])
    for (const [z, down] of [
      [16.3, true],
      [16.7, false],
    ] as const)
      m.face(
        turned(
          [
            [x - r, y - r, z],
            [x + r, y - r, z],
            [x, y + 1.5 * r, z],
          ],
          down,
        ),
        PLASTER,
      )
}

// ---- the house -----------------------------------------------------------------------------------------------------
export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    under: Arch[] = AXES.map(c => ({ u0: c - HALF, u1: c + HALF, spring: SPRING, rise: Math.sqrt(R * R - OUT * OUT), kind: 'pointed' }))
  // ---- ground floor
  passage(out, { L, arches: under, t, D, top: TOP, ends: fine ? ['open', 'open'] : undefined }, fine)
  if (fine) {
    for (const s of [-1, 1] as const) cross(out, s)
    // a beam over the shop on two short corbels; behind it end the string courses that the kit gives to the house behind
    box(m, [M, D - 0.05, 3.58], L - 0.34, 0.14, TOP - 3.58, 0, PALE, true)
    for (const u of [0.295, L - 0.295]) box(m, [u, D - 0.15, 3.58], 0.26, 0.31, TOP - 3.58, 0, PALE, true)
  }
  // The shop is all glass. Its left part is the shared one, on the right one looks at the stairs to the upper floors.
  shop(
    out,
    {
      L: SPLIT,
      D,
      top: TOP,
      wall: INNER,
      base: { mat: 'stone', tint: '#6f6a60' },
      goods: 'tee',
      seed: 16,
      depth: 2,
      bays: [
        { u0: 0.32, u1: 1.32, kind: 'glass', v0: 0.3, v1: 3.1 },
        { u0: 1.4, u1: 2.22, kind: 'door', v1: 3.1 },
      ],
    },
    fine,
  )
  stairs(out, fine)
  column(out, fine)
  joint(out, -1, fine)
  joint(out, 1, fine)
  const foot = AXES.map(c =>
    fine ? edgeOf(c) : [[c - HALF, HIGH] as V2, ...edgeOf(c).filter((_, i) => i % 5 === 1 || i === 15), [c + HALF, HIGH] as V2],
  )
  front(out, [[0, HIGH], ...foot[0], ...foot[1], [L, HIGH], [L, ASHLAR], [0, ASHLAR]], LOW, [], fine)
  front(
    out,
    [
      [0, ASHLAR],
      [L, ASHLAR],
      [L, BELT],
      [0, BELT],
    ],
    LOW2,
    [],
    fine,
  )
  for (const c of AXES) {
    if (fine) archOf(m, c)
    else {
      const l = edgeOf(c).filter((_, i, all) => i % 5 === 1 || i === 15 || i === 0 || i === all.length - 1)
      for (let i = 0; i + 1 < l.length; i++)
        m.face([F.at(...l[i], 0), F.at(...l[i], -t), F.at(...l[i + 1], -t), F.at(...l[i + 1], 0)], { mat: 'stone', tint: VOUSSOIR })
    }
  }
  // inner side of the blocks between the slabs and the springing
  for (const [u0, u1] of [
    [0, AXES[0] - HALF],
    [AXES[0] + HALF, AXES[1] - HALF],
    [AXES[1] + HALF, L],
  ])
    m.face([F.at(u1, HIGH - 0.01, -t), F.at(u0, HIGH - 0.01, -t), F.at(u0, SPRING, -t), F.at(u1, SPRING, -t)], PALE)

  // ---- two storeys and the gable
  const iron = fine ? holder() : new Part(),
    low = pane({ h: 2.29, bar: [1.4, 1.58], rows: [4, 2], holder: iron, seed: 1 }, fine),
    mid = pane({ h: 2.565, bar: [1.72, 1.905], rows: [5, 2], key: true, holder: iron, seed: 2 }, fine),
    top = pane({ h: 1.92, bar: [1.07, 1.245], rows: [3, 2], rise: 0.06, holder: iron, seed: 3 }, fine),
    three = (win: Win, v: number): Spot[] => [-ROW, 0, ROW].map(x => ({ u: M + x, v, win }))
  storey(
    out,
    BELT,
    8.13,
    [4.89, 5.08],
    [
      [7.11, 7.3],
      [6.1, 6.3],
      [5.09, 5.28],
    ],
    three(low, 5.08),
    fine,
  )
  storey(
    out,
    8.13,
    FOOT,
    [8.25, 8.47],
    [
      [10.79, 10.96],
      [9.65, 9.84],
      [8.51, 8.68],
    ],
    three(mid, 8.47),
    fine,
  )
  out.hit.face([F.at(0, BELT), F.at(L, BELT), F.at(L, CAP), F.at(0, CAP)])
  course(out, 0, L, 4.86, LOWER, STONE, fine, 0.5)
  belt(out, 8.24, fine)
  F.block(m, 0, 11.85, L, FOOT, -SIDE - THIN, 0.001, STONE)
  for (const s of [-1, 1] as const) {
    wing(out, s, fine)
    knee(out, s, fine)
  }
  block(out, { u: M, v: 12.2, win: top }, fine)
  roofs(out, fine)
  // the ends of the wall in the slots between the houses
  if (fine)
    for (const [s, x] of [
      [-1, 0],
      [1, L],
    ])
      m.face(turned([F.at(x, BELT, -IN), F.at(x, BELT, -0.62), F.at(x, FOOT, -0.62), F.at(x, FOOT, -IN)], s < 0), PLASTER)

  out.on(F, lampOf(fine), -0.15, 3.44) // in front of the joint, a little on the side of No 35
  if (fine) {
    masonry(m)
    board(out)
    spout(out)
    spotlight(out)
  }
  name(out, 'Teekontor Abendrot', M, 4.4, 2.5, 0.3, '#7c5a26', 0.04)
  out.signs.push({ text: '36', at: F.at(5.075, 2.55, 0.012), bearing: 180, w: 0.12, h: 0.13, kind: 'number' })
  return out
}

/** Rain pipe at the joint to No 37, green with age: out of the valley between the gables into a tall narrow hopper, close to the wall down to the first string course, and from there on before the pier, the last part of black cast iron. */
function spout(out: Part) {
  const m = out.m,
    u = L + 0.045,
    [near, far] = [0.06, 0.115],
    // the hopper from the side: [out of the wall, height, half its width]
    side = [
      [0.03, 10.72, 0.05],
      [0.1, 10.76, 0.078],
      [0.15, 10.86, 0.098],
      [0.172, 11, 0.103],
      [0.182, 11.3, 0.104],
      [0.245, 11.345, 0.112],
      [0.245, 11.392, 0.112],
    ] as const,
    c = L + 0.052
  m.paint({ mat: 'metal', tint: '#3b4545' })
  for (let i = 0; i + 1 < side.length; i++) {
    const [[d0, v0, a], [d1, v1, b]] = [side[i], side[i + 1]]
    m.face([F.at(c - a, v0, d0), F.at(c + a, v0, d0), F.at(c + b, v1, d1), F.at(c - b, v1, d1)])
    m.face([F.at(c - a, v0, -0.02), F.at(c - a, v0, d0), F.at(c - b, v1, d1), F.at(c - b, v1, -0.02)])
    m.face([F.at(c + a, v0, d0), F.at(c + a, v0, -0.02), F.at(c + b, v1, -0.02), F.at(c + b, v1, d1)])
  }
  m.face(
    [F.at(c - 0.112, 11.392, 0.245), F.at(c + 0.112, 11.392, 0.245), F.at(c + 0.112, 11.392, -0.02), F.at(c - 0.112, 11.392, -0.02)],
    SHEET,
  )
  F.block(m, L + 0.004, 11.39, L + 0.1, 11.86, -0.1, 0.03, SHEET)
  tube(
    m,
    [F.at(u, 10.76, near), F.at(u, 4.9, near), F.at(u + 0.01, 4.78, 0.085), F.at(u + 0.02, 4.62, 0.11), F.at(u + 0.02, 4.5, far)],
    0.055,
    8,
    GREEN,
  )
  tube(m, [F.at(u + 0.02, 4.56, far), F.at(u, 1.72, far)], 0.062, 8)
  tube(m, [F.at(u, 1.76, far), F.at(u, -0.1, far)], 0.07, 8, PIPES)
  for (const [v, w, d] of [
    [9.83, 0.055, near],
    [6.83, 0.055, near],
    [4.28, 0.062, far],
    [2.59, 0.062, far],
  ])
    lathe(
      m,
      F.at(u, v, d),
      [
        [w, 0],
        [w + 0.014, 0.006],
        [w + 0.014, 0.05],
      ],
      8,
      GREEN,
    )
  lathe(
    m,
    F.at(u, 1.7, far),
    [
      [0.07, 0],
      [0.086, 0.008],
      [0.086, 0.06],
      [0.06, 0.07],
    ],
    8,
    PIPES,
  )
}
const PIPES: Paint = { mat: 'metal', tint: '#2f2d2c' }
/** Flat box with the name that hangs across the passage right behind the column, lower than the boards of the neighbours. Place and size are read off the photo of 2017. */
function board(out: Part) {
  const [x, y, z, w, h] = [M + 0.03, 1.9, 2.45, 1.15, 0.44]
  box(out.m, [x, y, z], 0.11, w, h, 0, { mat: 'lacquer', tint: '#8b7b57' }, true)
  for (const s of [-1, 1]) {
    tube(
      out.m,
      [
        [x, y + s * 0.3, z + h],
        [x, y + s * 0.3, TOP],
      ],
      0.008,
      4,
      BLACK,
    )
    out.signs.push({
      text: 'Teekontor',
      at: [x + s * 0.058, y, z + h / 2],
      bearing: s > 0 ? 90 : 270,
      w: 0.92,
      h: 0.24,
      kind: 'letters',
      fg: '#4b1a15',
    })
  }
}
/** Black spotlight on a long arm between the arches: a box on the wall and a small lamp far out before it. */
function spotlight(out: Part) {
  const m = out.m
  F.block(m, M - 0.072, 2.83, M + 0.072, 3.07, 0, 0.05, BLACK)
  tube(m, [F.at(M, 2.92, 0.05), F.at(M, 2.88, 0.74)], 0.012, 4)
  lathe(
    m,
    F.at(M, 2.8, 0.8),
    [
      [0.001, 0],
      [0.07, 0.002],
      [0.07, 0.125],
      [0.001, 0.127],
    ],
    8,
  )
}

export default landmark({
  title: 'Prinzipalmarkt 36',
  sources: [
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2017_--_6882-9999.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2016_--_2446.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2014_--_4516-20-2.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2016_--_2471.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2025_--_9908.jpg',
    'Geobasis NRW: building models and terrain',
  ],
  ...site([238.85, 234.41], [240.88, 239.17], 60.98),
  build: ({ fine }) => build(fine),
})
