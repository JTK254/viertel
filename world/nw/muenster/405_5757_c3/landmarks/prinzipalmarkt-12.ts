// Prinzipalmarkt 12: a flat front of yellow sandstone, and in its middle one great cross of thirty leaded lights between bars of
// stone. The gable climbs in five steps, each on a row of corbels. Below, three round arches stand on square piers.
import { arc } from '../../../../../kit/arcade.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { shine } from './markt-laden.ts'
import {
  back,
  body,
  edges,
  F,
  front,
  frontRing,
  hangBoard,
  lampOf,
  name,
  PALE,
  passage,
  reveal,
  site,
  solid,
  type Win,
} from './markt-parts.ts'
import { blocks } from './prinzipalmarkt-12-stones.ts'

const L = 10.11,
  T = 0.42, // the gable
  t = 0.5, // the wall over the arcade
  D = 3.4, // from the front to the shop
  TOP = 3.9, // ceiling of the passage
  // ---- colours, measured on an overcast photo against the white plaster of No 13
  WALL = { mat: 'dressed', tint: '#bbaa8e', uv: 1.7 } as const,
  FLANK: Paint = { ...WALL, tint: '#92887b' }, // what looks to the sides is grey with age
  // `plain` and not `stone`, which draws upright joints where these stones have none
  FRAME = { mat: 'plain', tint: '#928470' } as const,
  CHEEK: Paint = { mat: 'plain', tint: '#b3a690' },
  ARCH = { mat: 'plain', tint: '#ab9983' } as const,
  PIER = { mat: 'plain', tint: '#ad9c82' } as const,
  HEAD: Paint = { mat: 'plain', tint: '#8f8470' },
  // slab and foot of the piers have gone twice as dark as the shafts
  ABACUS: Paint = { mat: 'plain', tint: '#72695a' },
  FOOT: Paint = { mat: 'plain', tint: '#645b51' },
  CORBEL = { mat: 'plain', tint: '#857a69' } satisfies Paint,
  SOOT: Paint = { mat: 'plain', tint: '#3d362e' }, // the wall between the corbels, their grooves, the undersides of small things
  SLAB: Paint = { mat: 'stone', tint: '#5f574d' },
  JOINT: Paint = { mat: 'plain', tint: '#5f5344' },
  WOOD = '#4a2f22',
  LEAD: Paint = { mat: 'paint', tint: '#45423d' },
  COURSE: Paint = { mat: 'stone', tint: '#8f8371' },
  SHEET: Paint = { mat: 'metal', tint: '#3b3937' },
  COVER: Paint = { mat: 'metal', tint: '#83888b' },
  PIPE: Paint = { mat: 'paint', tint: '#42362f' },
  IRON: Paint = { mat: 'paint', tint: '#26282a' },
  TUB: Paint = { mat: 'plain', tint: '#2b2928' },
  LEAF = { mat: 'foliage', tint: '#65824f', uv: 1.9 } as const,
  TILE: Paint = { mat: 'roof-tile', tint: '#8a4c39' }

// ---- the arcade -------------------------------------------------------------------------------------------
const SPRING = 2.3, // the middle of the half circles
  MID = [2.03, 5.36, 8.68], // the last arch has its right foot on the first column of No 13
  RE = 1.43, // edge of the opening in the face of the wall
  RI = 1.365, // the underside, behind a hollow moulding
  RO = 1.63, // outer edge of the ring of stones
  LIP = 0.008, // the ring lies flush; so much keeps it apart from the wall behind it
  IMPOST = 2.335, // top of the capitals
  BED = 2.686, // the level joint on which the rings begin
  PIERS = [
    [0.08, 0.655],
    [3.393, 3.98],
    [6.73, 7.31],
  ] as const // as wide as the undersides of the arches they carry
const polar = (mid: number, r: number, a: number): V2 => [mid + Math.cos(a) * r, SPRING + Math.sin(a) * r],
  /** Angle at which a circle of radius r reaches the height v. */
  rise = (r: number, v: number) => Math.asin((v - SPRING) / r),
  FEET = [0, rise(RE, 2.5), rise(RE, BED)], // the lowest stone of an arch, in two pieces
  H = 0.055, // radius of the hollow
  /** The moulding round an opening, from the face of the wall to its underside: radius and depth of both ends of every strip, and the way each end looks. */
  EDGE: [V2, V2, V2, V2][] = [
    [
      [RE, LIP],
      [RE, -0.012],
      [-1, 0],
      [-1, 0],
    ],
    [
      [RE, -0.012],
      [RI + H, -0.012],
      [0, 1],
      [0, 1],
    ],
    [
      [RI + H, -0.012],
      [RI + H * 0.7, -0.012 - H * 0.72],
      [-1, 0],
      [-0.7, 0.72],
    ],
    [
      [RI + H * 0.7, -0.012 - H * 0.72],
      [RI, -0.012 - H],
      [-0.7, 0.72],
      [0, 1],
    ],
  ],
  /** The whole underside. Photos show that it ends as far from the passage as from the street, so the inner edge is hollowed as well; there, always in the shade, two strips do. */
  MOULD: [V2, V2, V2, V2][] = [
    ...EDGE,
    [
      [RI, -0.012 - H],
      [RI, 0.012 + H - t],
      [-1, 0],
      [-1, 0],
    ],
    [
      [RI, 0.012 + H - t],
      [RI + H * 0.7, 0.012 + H * 0.72 - t],
      [0, -1],
      [-0.7, -0.72],
    ],
    [
      [RI + H * 0.7, 0.012 + H * 0.72 - t],
      [RE, -t - LIP],
      [-0.7, -0.72],
      [-1, 0],
    ],
  ]
/** One arch: few large stones, each with a shade of its own, on two springers that carry the moulding down to the capital. */
function arch(m: Mesh, mid: number, seed: number) {
  const r = random(`bogen12${seed}`),
    low = FEET[2],
    joints = [low, ...[0.76, 1.31, 1.83, 2.38].map(a => a + r.range(-0.07, 0.07)), Math.PI - low],
    // what would reach beyond the party wall belongs to No 13
    outer = (a: number) => (Math.cos(a) > 0 ? Math.min(RO, (L - mid) / Math.cos(a)) : RO),
    stones = [
      FEET,
      ...joints.slice(1).map((b, i) => [0, 1, 2, 3, 4].map(k => joints[i] + ((b - joints[i]) * k) / 4)),
      FEET.map(a => Math.PI - a).reverse(),
    ]
  stones.forEach((l, i) => {
    const foot = i === 0 || i === stones.length - 1
    m.paint({ ...ARCH, k: foot ? 1 : r.range(0.93, 1.06) })
    for (const [p, q, np, nq] of MOULD)
      m.sheet(2, l.length, (e, c) => {
        const a = l[c],
          [R, d] = e ? q : p,
          [x, y] = e ? nq : np
        return { p: F.at(...polar(mid, R, a), d), n: [x * Math.cos(a), -y, x * Math.sin(a)], u: a * RE, v: d }
      })
    if (foot) return
    for (let c = 0; c + 1 < l.length; c++) {
      const [b0, b1] = [l[c], l[c + 1]],
        // the lowest stones end on a level joint, not on a radius
        e = (b: number) => (b === low ? rise(RO, BED) : Math.abs(b + low - Math.PI) < 1e-6 ? Math.PI - rise(RO, BED) : b),
        q = [polar(mid, RE, b0), polar(mid, outer(e(b0)), e(b0)), polar(mid, outer(e(b1)), e(b1)), polar(mid, RE, b1)]
      m.face(q.map(p => F.at(...p, LIP)))
      m.face(q.reverse().map(p => F.at(...p, -t - LIP)))
    }
  })
  // fine joints on the face and on the underside, so tight that they hardly show from the street
  m.paint({ ...ARCH, k: 0.55 })
  for (const a of joints.slice(1, -1)) {
    const w = 0.0025
    m.face(
      [polar(mid, RE, a - w), polar(mid, outer(a), a - w), polar(mid, outer(a), a + w), polar(mid, RE, a + w)].map(q =>
        F.at(...q, LIP + 0.002),
      ),
    )
    m.face([
      F.at(...polar(mid, RI - 0.002, a - w), -0.07),
      F.at(...polar(mid, RI - 0.002, a + w), -0.07),
      F.at(...polar(mid, RI - 0.002, a + w), 0.07 - t),
      F.at(...polar(mid, RI - 0.002, a - w), 0.07 - t),
    ])
  }
}
/** The block on a capital from which the rings rise to both sides. `a` is the arch on its left, `b` the one on its right. */
function springer(m: Mesh, a: number | null, b: number | null) {
  const right: V2[] =
      b === null
        ? [
            [L, SPRING],
            [L, BED],
          ]
        : FEET.map(e => polar(MID[b], RE, Math.PI - e)),
    left: V2[] =
      a === null
        ? [
            [0, SPRING],
            [0, BED],
          ]
        : FEET.map(e => polar(MID[a], RE, e)),
    all = [...right, ...left.reverse()],
    // the foot of the last arch runs out to nothing on the party wall
    ring = all.filter((q, i) => Math.hypot(q[0] - all[(i + 1) % all.length][0], q[1] - all[(i + 1) % all.length][1]) > 1e-3)
  m.face(
    ring.map(q => F.at(...q, LIP)),
    { ...ARCH, k: 0.96 },
  )
  m.face(ring.reverse().map(q => F.at(...q, -t - LIP)))
}
/** A square pier: a foot with a bevel, two stones with hollowed corners, and a capital with a row of small teeth under its slab. */
function post(out: Part, [u0, u1]: readonly [number, number], fine: boolean) {
  const m = out.m,
    [y0, y1] = [0.008, 0.503],
    [cx, cy, w, d] = [(u0 + u1) / 2, (y0 + y1) / 2, u1 - u0, y1 - y0],
    r = random(`pfeiler12${u0}`),
    shade = r.range(0.94, 0.99)
  box(out.hit, [cx, cy, -0.25], w, d, IMPOST + 0.25, 0, 'plain')
  if (!fine) return box(m, [cx, cy, -0.25], w, d, IMPOST + 0.25, 0, PIER)
  const ring: V2[] = [
      [u0, y0],
      [u1, y0],
      [u1, y1],
      [u0, y1],
    ],
    // the moulding of the arches runs on down all four corners. One corner after the other, and the directions along front and side from there
    corners = [
      [u1, y0, -1, 1],
      [u1, y1, -1, -1],
      [u0, y1, 1, -1],
      [u0, y0, 1, 1],
    ] as const,
    walk = corners.map(([x, y, sx, sy], i) => {
      const at = ([r, e]: V2): V2 => [x + sx * (r - RI), y - sy * Math.min(0, e)],
        look = ([a, b]: V2): V2 => [sx * a, -sy * b],
        strips = EDGE.map(([p, q, n, k]): [V2, V2, V2, V2] => [at(p), at(q), look(n), look(k)])
      // at every other corner one comes from the side
      return i % 2 ? strips.map(([p, q, n, k]): [V2, V2, V2, V2] => [q, p, k, n]).reverse() : strips
    }),
    /** From z0 to z1. `dirt` darkens the lower end; `by` draws a joint a little back, and for that few strips do. */
    shaft = (z0: number, z1: number, p: Paint, dirt = 1, by = 0) => {
      m.paint(p)
      walk.forEach((l, i) => {
        const [from, to, n] = [
            l[3][1],
            walk[(i + 1) % 4][0][0],
            (
              [
                [1, 0],
                [0, 1],
                [-1, 0],
                [0, -1],
              ] as V2[]
            )[i],
          ],
          turn = l[i % 2 ? 0 : 2],
          few: typeof l = [
            [l[0][0], turn[1], l[0][2], turn[3]],
            [turn[1], from, turn[3], l[3][3]],
          ]
        for (const [a, b, na, nb] of [...(by ? few : l), [from, to, n, n] as [V2, V2, V2, V2]]) {
          const w = Math.hypot(b[0] - a[0], b[1] - a[1]),
            at = (q: V2, o: V2, z: number, u: number) =>
              m.vert(q[0] - o[0] * by, q[1] - o[1] * by, z, o[0], o[1], 0, u, z, z === z0 ? dirt : 1),
            [f, g, h, j] = [at(a, na, z0, 0), at(b, nb, z0, w), at(a, na, z1, 0), at(b, nb, z1, w)]
          m.tri(f, g, h)
          m.tri(g, j, h)
        }
      })
    }
  sweep(
    m,
    ring,
    [
      [0.004, -0.25],
      [0.004, 0.15],
      [-0.035, 0.216],
      [-0.11, 0.216],
    ],
    0,
    FOOT,
    true,
  )
  shaft(0.214, 0.234, SOOT, 1, 0.008)
  // the lower stone is a little grey from the street; the game adds dirt of its own at the foot
  shaft(0.232, 0.62, { ...PIER, k: shade }, 0.9)
  shaft(0.62, 1.187, { ...PIER, k: shade })
  shaft(1.18, 1.196, JOINT, 1, 0.006)
  shaft(1.19, 2.1, { ...PIER, k: r.range(0.99, 1.04) })
  // under the capital every hollow ends in a small dark slope that leads out to the square corner
  corners.forEach(([x, y, sx, sy], i) => {
    const [c, low, a, b]: V3[] = [
      [x, y, 2.093],
      [x + sx * H * 0.7, y + sy * (0.012 + H * 0.72), 2.043],
      [x + sx * (RE - RI), y, 2.093],
      [x, y + sy * (0.012 + H), 2.093],
    ]
    for (const q of [
      [c, low, a],
      [b, low, c],
    ])
      m.face(i % 2 ? q : q.reverse(), SOOT)
  })
  // the capital: a list, a hollow that swings outwards, a dark gap, the slab
  sweep(
    m,
    ring,
    [
      [-0.09, 2.092],
      [0.015, 2.092],
      [0.015, 2.12],
      [0, 2.122],
      [0.002, 2.165],
      [0.007, 2.205],
      [0.013, 2.25],
    ],
    0,
    HEAD,
    true,
  )
  sweep(
    m,
    ring,
    [
      [0.013, 2.25],
      [-0.004, 2.25],
      [-0.004, 2.288],
    ],
    0,
    SOOT,
    true,
  )
  sweep(
    m,
    ring,
    [
      [-0.004, 2.286],
      [0.066, 2.286],
      [0.066, IMPOST],
      [-0.09, IMPOST],
    ],
    0,
    ABACUS,
    true,
  )
  // under the gap hang small teeth, five in front and four on the sides, and each throws a dark dash on the hollow
  for (const [x, y, n, wide, many] of [
    [cx, y0, [0, -1, 0], w + 0.05, 5],
    [u1, cy + 0.012, [1, 0, 0], d + 0.006, 4],
    [cx, y1, [0, 1, 0], w + 0.05, 5],
    [u0, cy + 0.012, [-1, 0, 0], d + 0.006, 4],
  ] as const) {
    const f = new Face([x, y, 0], n)
    for (let i = 0; i < many; i++) {
      const a = -wide / 2 + (i * (wide - 0.092)) / (many - 1),
        b = a + 0.092
      f.panel(m, a, 2.221, b, 2.252, 0.025, HEAD)
      m.face([f.at(a, 2.221, 0.005), f.at(a, 2.221, 0.025), f.at(a, 2.252, 0.025), f.at(a, 2.252, 0.005)])
      m.face([f.at(b, 2.221, 0.025), f.at(b, 2.221, 0.005), f.at(b, 2.252, 0.005), f.at(b, 2.252, 0.025)])
      m.face([f.at(a, 2.2, 0.0085), f.at(b, 2.2, 0.0085), f.at(b, 2.221, 0.025), f.at(a, 2.221, 0.025)], SOOT)
    }
  }
}
/** Wall across the passage at a party wall, with an arch to walk through. The street bends at No 11, whose wall comes further in the closer it is to the shops: ours leans with it.
 *  On the right it is thinner and rests on the first column of No 13; its arch has the measures of the one that No 13 builds against it, so that they share one underside. */
function across(out: Part, end: 0 | 1, lean: number) {
  const m = out.m,
    k = end ? 0.09 : 0.17,
    n: V3 = [D / Math.hypot(D, lean), -lean / Math.hypot(D, lean), 0],
    f = end ? new Face([L - k - lean, D, 0], [-n[0], n[1], 0]) : new Face([k, 0, 0], n),
    u = (y: number) => (end ? D - y : y),
    [y0, y1, spring, n1] = end ? [0.64, 3.14, 2.37, 14] : [t + 0.02, D - 0.32, SPRING, 16],
    [a, b] = [Math.min(u(y0), u(y1)), Math.max(u(y0), u(y1))],
    l = arc('round', a, b, spring, (b - a) / 2, n1).reverse(),
    x = end ? L - lean - k / 2 : lean + k / 2,
    // Measured along the slant the left one is a little longer than the passage is deep. The right one begins behind the front, or it would cover the foot of the last arch
    far = end ? D - t - 0.012 : Math.hypot(D, lean) + 0.01
  const ring: V2[] = [[0, spring], ...l, [far, spring], [far, TOP], [0, TOP]]
  m.face(
    ring.map(q => f.at(...q)),
    PALE,
  )
  // the side to the neighbour, whose arch may be larger than this one
  m.face([...ring].reverse().map(q => f.at(...q, -k)))
  for (let i = 0; i + 1 < l.length; i++) m.face([f.at(...l[i], 0), f.at(...l[i], -k), f.at(...l[i + 1], -k), f.at(...l[i + 1], 0)])
  // its end shows through the last arch
  if (end) F.panel(m, L - k, SPRING, L, TOP, -t - 0.012)
  box(m, [x, (y1 + D) / 2, -0.25], k, D - y1, spring + 0.25, 0, PALE)
  box(m, [x, (y1 + D) / 2 - 0.01, spring - 0.09], k + 0.05, D - y1 + 0.08, 0.09, 0, PALE, true)
  box(out.hit, [x, (y1 + D) / 2, -0.25], k, D - y1, spring + 0.25, 0, 'plain')
}

// ---- the field of windows ------------------------------------------------------------------------------------
const COLS = [2.318, 3.401, 4.481, 5.564, 6.642, 7.709], // middle of every column of lights
  W = 0.952,
  HIGH = 1.172, // a light
  LOW = 0.615, // a panel
  PROUD = 0.04, // the bars stand before the wall by so much
  PANE = -0.2,
  /** Every row: lower edge, height, first and last column. */
  ROWS: readonly (readonly [number, number, number, number])[] = [
    [4.995, HIGH, 0, 5],
    [6.294, HIGH, 0, 5],
    [7.59, LOW, 0, 5],
    [8.332, HIGH, 0, 5],
    [9.628, HIGH, 0, 5],
    [10.925, LOW, 1, 4],
    [11.662, HIGH, 1, 4],
    [12.947, HIGH, 2, 3],
  ],
  /** Outline of the frame round all of them, counter-clockwise from the lower left corner. */
  CROSS: V2[] = [
    [1.674, 4.85],
    [8.335, 4.85],
    [8.335, 10.916],
    [7.238, 10.916],
    [7.238, 12.957],
    [6.172, 12.957],
    [6.172, 14.238],
    [3.87, 14.238],
    [3.87, 12.957],
    [2.788, 12.957],
    [2.788, 10.916],
    [1.674, 10.916],
  ]
/** The gables opposite stand 30 degrees high before these windows, but the skyline that the game mirrors in a pane is only 10 degrees high. The panes lie upright and mirror
 *  as if they leaned forward a little: so one sees dark houses in them, as on the photos, and not the sky. */
const PANES = { at: (u: number, v: number, d = 0) => F.at(u, v, d), n: [0, -0.985, -0.174] as V3 } as Face
/** A pane before a dark room. The room called 'dark' has a glow of its own, half as light as this wall in the shade; an office without lamps is darker, as on the photos. Told
 *  that the panes are four times as high as they are, the shader leaves its blinds up there, out of sight, apart from a few. The upper rail of the frame goes with them. */
function pane(part: Part, u0: number, v0: number, u1: number, v1: number, d: number, look: WindowLook, seed: number) {
  const { dim } = part.panes,
    from = dim.length
  part.panes.add(PANES, u0, v0, u1, v1, d, look, seed)
  for (let i = from; i < dim.length; i += 4) dim[i + 1] *= 4
}
/** One light: a deep reveal with a small step near the glass, a frame of brown wood, panes in lead. */
function lightOf(rail: boolean, fine: boolean): Win {
  const part = new Part(),
    m = part.m,
    a = W / 2,
    e = 0.018,
    ring: V2[] = [
      [-a, 0],
      [a, 0],
      [a, HIGH],
      [-a, HIGH],
    ],
    // on every photo the panes are nearly black, without blinds or curtains
    look: WindowLook = {
      w: W - 2 * e,
      h: HIGH - e,
      sill: 0,
      sashes: 1,
      transom: 0,
      bars: [1, 1],
      frame: WOOD,
      fw: 0.07,
      deep: 0.24,
      arch: 0,
      room: 'office',
    }
  if (!fine) {
    pane(part, -a, 0, a, HIGH, PROUD + 0.015, { ...look, fw: 0.05 }, 0.5)
    return { part, ring }
  }
  reveal(m, ring, 0.11, CHEEK, PROUD)
  F.panel(m, -a, 0, -a + e, HIGH, -0.11)
  F.panel(m, a - e, 0, a, HIGH, -0.11)
  F.panel(m, -a + e, HIGH - e, a - e, HIGH, -0.11)
  reveal(
    m,
    [
      [-a + e, 0],
      [a - e, 0],
      [a - e, HIGH - e],
      [-a + e, HIGH - e],
    ],
    0.21,
    CHEEK,
    -0.11,
  )
  pane(part, -a + e, 0, a - e, HIGH - e, PANE, look, random(`licht12${rail}`)())
  const x = a - e - look.fw,
    [y0, y1] = [look.fw, HIGH - e - look.fw]
  F.panel(m, -a + e, y1, a - e, HIGH - e, PANE + 0.004, { mat: 'paint', tint: WOOD })
  if (rail) {
    // behind the glass of the upper row stands a wooden balustrade
    m.paint({ mat: 'paint', tint: '#3d2419' })
    F.panel(m, -x, 0.56, x, 0.62, PANE + 0.003)
    for (let i = 0; i < 6; i++) F.panel(m, -x + (x * (2 * i + 1)) / 6 - 0.022, y0, -x + (x * (2 * i + 1)) / 6 + 0.022, 0.56, PANE + 0.003)
  }
  m.paint(LEAD)
  for (const i of [1, 2, 3]) F.panel(m, -x + (x * i) / 2 - 0.006, y0, -x + (x * i) / 2 + 0.006, y1, PANE + 0.006)
  for (const i of [1, 2]) F.panel(m, -x, y0 + ((y1 - y0) * i) / 3 - 0.006, x, y0 + ((y1 - y0) * i) / 3 + 0.006, PANE + 0.007)
  return { part, ring }
}
/** A closed field between two rows of lights: a plate of paler stone, set back, with a gap below it. */
function panelOf(tint: string, fine: boolean): Win {
  const part = new Part(),
    m = part.m,
    a = W / 2,
    p: Paint = { mat: 'plain', tint },
    ring: V2[] = [
      [-a, 0],
      [a, 0],
      [a, LOW],
      [-a, LOW],
    ]
  if (!fine) {
    F.panel(m, -a, 0, a, LOW, PROUD + 0.015, p)
    return { part, ring }
  }
  reveal(m, ring, 0.05, CHEEK, PROUD)
  F.panel(m, -a, 0, a, LOW, -0.05, p)
  // it runs on behind the bar above, so that no two faces lie in one plane
  F.block(m, -a + 0.04, 0.1, a - 0.04, LOW + 0.01, -0.05, -0.02, p)
  m.face(
    [F.at(-a + 0.045, 0.078, -0.049), F.at(a - 0.045, 0.078, -0.049), F.at(a - 0.04, 0.101, -0.022), F.at(-a + 0.04, 0.101, -0.022)],
    SOOT,
  )
  return { part, ring }
}
/** The bars of stone between the lights: uprights in lengths from row to row, and level pieces between them. */
function bars(m: Mesh, fine: boolean) {
  if (!fine) {
    m.paint(FRAME)
    for (const [a, b, v0, v1] of [
      [CROSS[0][0], CROSS[1][0], 4.85, 10.916],
      [CROSS[9][0], CROSS[4][0], 10.916, 12.957],
      [CROSS[7][0], CROSS[6][0], 12.957, 14.238],
    ])
      F.panel(m, a, v0, b, v1, PROUD)
    return
  }
  const r = random('stab12'),
    stone = () => m.paint({ ...FRAME, k: r.range(0.93, 1.07) }),
    a = W / 2
  for (let i = 0; i <= 6; i++) {
    const u0 = i ? COLS[i - 1] + a : CROSS[0][0],
      u1 = i < 6 ? COLS[i] - a : CROSS[1][0],
      top = i === 0 || i === 6 ? 10.916 : i === 1 || i === 5 ? 12.957 : 14.238,
      cuts = [
        4.85,
        ...ROWS.slice(1)
          .map(q => q[0])
          .filter(v => v < top - 0.3),
        top,
      ]
    for (let k = 0; k + 1 < cuts.length; k++) {
      stone()
      F.panel(m, u0, cuts[k], u1, cuts[k + 1], PROUD)
    }
  }
  COLS.forEach((c, i) => {
    const mine = ROWS.filter(q => q[2] <= i && i <= q[3])
    stone()
    F.panel(m, c - a, 4.85, c + a, mine[0][0], PROUD)
    mine.forEach((q, k) => {
      stone()
      F.panel(
        m,
        c - a,
        q[0] + q[1],
        c + a,
        k + 1 < mine.length ? mine[k + 1][0] : i === 0 || i === 5 ? 10.916 : i === 1 || i === 4 ? 12.957 : 14.238,
        PROUD,
      )
    })
  })
  // the narrow side of the frame, and the slanting edge below it that the rain drips from
  m.paint({ ...FRAME, k: 0.92 })
  CROSS.forEach((p, i) => {
    const q = CROSS[(i + 1) % CROSS.length]
    if (i) m.face([F.at(...p, 0), F.at(...q, 0), F.at(...q, PROUD), F.at(...p, PROUD)])
    else m.face([F.at(p[0], 4.79, 0), F.at(q[0], 4.79, 0), F.at(...q, PROUD), F.at(...p, PROUD)])
  })
}

// ---- the gable -------------------------------------------------------------------------------------------------
const LEFT = [0, 0.685, 1.463, 2.258, 3.09, 3.8], // upright edges of the steps, from the eaves to the top
  RIGHT = [L, 9.217, 8.438, 7.64, 6.832, 6.115],
  TABLE = [12.38, 13.658, 14.936, 16.217, 17.51, 18.979], // where the corbels begin
  REACH = 0.5, // from there to the underside of the slab
  OVER = 0.155,
  STEPS: V2[] = [
    ...RIGHT.flatMap((u, i): V2[] =>
      i
        ? [
            [u, TABLE[i - 1] + REACH],
            [u, TABLE[i] + REACH],
          ]
        : [[u, TABLE[0] + REACH]],
    ),
    ...LEFT.map((_, i) => 5 - i).flatMap((i): V2[] =>
      i
        ? [
            [LEFT[i], TABLE[i] + REACH],
            [LEFT[i], TABLE[i - 1] + REACH],
          ]
        : [[0, TABLE[0] + REACH]],
    ),
  ]
/** A corbel: a roll at its foot, a hollow body, two small plates below the slab, and a dark groove between any two of them.
 *  Origin at the middle of its foot, `w` is half its width. Points are the distance from the wall and the height. */
function corbelOf(w: number): Part {
  const out = new Part(),
    m = out.m,
    pieces: V2[][] = [
      [
        [0.006, 0],
        [0.042, 0.026],
        [0.034, 0.094],
      ],
      [
        [0.023, 0.112],
        [0.031, 0.19],
        [0.058, 0.275],
        [0.106, 0.352],
      ],
      [
        [0.12, 0.37],
        [0.122, 0.42],
      ],
      [
        [0.134, 0.438],
        [0.136, 0.487],
      ],
    ],
    strip = (a: V2, b: V2, p: Paint) => m.face([F.at(-w, a[1], a[0]), F.at(w, a[1], a[0]), F.at(w, b[1], b[0]), F.at(-w, b[1], b[0])], p),
    side: V2[] = [
      [0, 0],
      [0.042, 0.026],
      [0.023, 0.112],
      [0.031, 0.19],
      [0.106, 0.352],
      [0.134, 0.438],
      [0.136, 0.487],
      [0, 0.487],
    ],
    // hardly any light falls between two corbels
    deep = (p: V3) => 0.38 + 0.62 * Math.min(1, -p[1] / 0.12)
  pieces.forEach((l, i) => {
    if (i) strip(pieces[i - 1].at(-1)!, l[0], SOOT)
    for (let k = 0; k + 1 < l.length; k++) strip(l[k], l[k + 1], CORBEL)
  })
  m.face(
    side.map(q => F.at(-w, q[1], q[0])),
    CORBEL,
    [],
    deep,
  )
  m.face(
    [...side].reverse().map(q => F.at(w, q[1], q[0])),
    CORBEL,
    [],
    deep,
  )
  return out
}
/** Three corbels along the side of a step, narrower than those in front and with wide gaps. */
function flank(out: Part, u: number, s: -1 | 1, v: number, corbel: Part) {
  const f = new Face([u, 0, 0], [s, 0, 0])
  for (const y of [0.06, 0.215, 0.37]) out.on(f, corbel, s * y, v)
  f.panel(out.m, s > 0 ? 0 : -T, v, s > 0 ? T : 0, v + REACH, 0.004, SOOT)
}
/** Slab with an underside. The ring is seen from above, counter-clockwise. */
function plate(m: Mesh, ring: V2[], z0: number, z1: number, p: Paint) {
  prism(m, ring, z0, z1, p)
  m.face([...ring].reverse().map((q): V3 => [q[0], q[1], z0]))
}
/** The table of corbels on step i of the left (s = −1) or the right half. */
function table(out: Part, i: number, s: -1 | 1, corbel: Part | null, slim: Part | null) {
  const m = out.m,
    [a, b] = s < 0 ? [LEFT[i], LEFT[i + 1]] : [RIGHT[i], RIGHT[i + 1]],
    v = TABLE[i],
    end = b - s * 0.1, // it runs on a little before the next step
    [u0, u1] = [Math.min(a, end), Math.max(a, end)],
    x = i ? a + s * OVER : a,
    [y0, y1] = [-OVER, T + 0.04],
    ring: V2[] =
      s < 0
        ? [
            [x, y0],
            [end, y0],
            [end, 0],
            [b, 0],
            [b, y1],
            [x, y1],
          ]
        : [
            [end, y0],
            [x, y0],
            [x, y1],
            [b, y1],
            [b, 0],
            [end, 0],
          ]
  if (!corbel || !slim) {
    F.block(m, u0, v + 0.1, u1, v + REACH + 0.06, 0, 0.12, { ...CORBEL, k: 0.75 })
    m.face(
      [
        [Math.min(a, b), 0, v + REACH + 0.06],
        [Math.max(a, b), 0, v + REACH + 0.06],
        [Math.max(a, b), y1, v + REACH + 0.06],
        [Math.min(a, b), y1, v + REACH + 0.06],
      ],
      SLAB,
    )
    return
  }
  for (let k = 0; k < 5; k++) out.on(F, corbel, u0 + 0.0675 + (k * (u1 - u0 - 0.135)) / 4, v)
  F.panel(m, u0, v, u1, v + REACH, 0.004, SOOT)
  if (i) flank(out, a, s, v, slim)
  plate(m, ring, v + REACH, v + REACH + 0.052, SLAB)
  // the rain runs down below it, most of all at the inner end
  out.stain('ledge', F, u0, v - 0.9, u1, v, 1)
  out.stain('ledge', F, s < 0 ? u1 - 0.35 : u0 - 0.05, v - 1.2, s < 0 ? u1 + 0.05 : u0 + 0.35, v + 0.3, 1)
}

// ---- what hangs in the arcade ----------------------------------------------------------------------------------------
const RIM = 2.83 // of the flower tubs
/** A black tub of geraniums on a chain, as one hangs in every arch from spring to autumn. The middle of its rim is the origin, the stone it hangs from is `up` above it. */
function basketOf(up: number): Part {
  const out = new Part(),
    m = out.m,
    r = random('geranien12'),
    n = 8,
    at = (a: number, q: number, z: number): V3 => [Math.cos(a) * q, Math.sin(a) * q, z],
    /** Something small and round on the bush at `c`, looking away from its middle: four corners and a tip, shaded like a ball. A tip of 0 gives a leaf. */
    dot = (c: V3, size: number, tip: number, lean: number, k: number) => {
      const a = Math.atan2(c[1], c[0]),
        e = Math.atan2(c[2] - 0.03, Math.hypot(c[0], c[1])) + lean,
        o: V3 = [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)],
        s: V3 = [-Math.sin(a), Math.cos(a), 0],
        w: V3 = [o[1] * s[2] - o[2] * s[1], o[2] * s[0] - o[0] * s[2], o[0] * s[1] - o[1] * s[0]],
        t = r.range(0, 1.5),
        put = (x: number, y: number, z: number) => {
          const n = [0, 1, 2].map(j => (s[j] * x + w[j] * y) * (tip ? 0.8 : 0) + o[j] * 0.6),
            l = Math.hypot(...n)
          return m.vert(
            ...([0, 1, 2].map(j => c[j] + (s[j] * x + w[j] * y) * size + o[j] * z) as readonly number[] as V3),
            n[0] / l,
            n[1] / l,
            n[2] / l,
            x * size,
            y * size,
            k,
          )
        },
        ring = [0, 1, 2, 3].map(i => put(Math.cos(i * 1.5708 + t), Math.sin(i * 1.5708 + t), 0))
      if (tip) for (const i of [0, 1, 2, 3]) m.tri(ring[i], ring[(i + 1) % 4], put(0, 0, tip))
      else for (const i of [0, 2]) m.tri(ring[i], ring[i + 1], ring[(i + 2) % 4])
    }
  lathe(
    m,
    [0, 0, -0.15],
    [
      [0.15, 0],
      [0.2, 0.06],
      [0.215, 0.15],
    ],
    7,
    TUB,
  )
  m.face(Array.from({ length: 7 }, (_, i) => at((-i / 7) * Math.PI * 2, 0.15, -0.15)))
  // The bush swells over the rim in lobes; light falls on them and hardly any between them
  m.paint(LEAF)
  const lobes: V3[] = [],
    dips: V3[] = [],
    rows = (
      [
        [0.23, -0.06, -0.35],
        [0.31, 0.05, 0.2],
        [0.24, 0.17, 0.8],
      ] as const
    ).map(([q, z, up], i) => {
      const l = Array.from({ length: n }, (_, c) => {
        const lobe = (c + i) % 2 === 1,
          p = at(((c + r.range(-0.25, 0.25)) / n) * Math.PI * 2, q * r.range(0.9, 1.1) * (lobe ? 1.13 : 0.87), z + r.range(-0.03, 0.03))
        if (i) (lobe ? lobes : dips).push(p)
        return { p, k: lobe ? 1.2 : 0.6 }
      })
      return [...l, l[0]].map(({ p, k }, c) => {
        const a = Math.atan2(p[1], p[0]),
          side = Math.sqrt(1 - up * up)
        return m.vert(...p, Math.cos(a) * side, Math.sin(a) * side, up, c * 0.24, i * 0.13, k)
      })
    }),
    top = m.vert(0.03, 0.02, 0.27, 0, 0, 1, 0.9, 0.4, 1.1)
  for (let c = 0; c < n; c++) {
    for (const i of [0, 1]) {
      const [a, b, d, e] = [rows[i][c], rows[i][c + 1], rows[i + 1][c], rows[i + 1][c + 1]]
      // the fold runs from lobe to lobe
      for (const q of (c + i) % 2
        ? [
            [a, b, e],
            [a, e, d],
          ]
        : [
            [a, b, d],
            [b, e, d],
          ])
        m.tri(q[0], q[1], q[2])
    }
    m.tri(rows[2][c], rows[2][c + 1], top)
  }
  // single leaves stand over the dips, flowers sit on the lobes and on the top
  for (const [x, y, z] of dips) dot([x * 1.22, y * 1.22, z + 0.02], r.range(0.06, 0.085), 0, r.range(-0.1, 0.6), r.range(0.9, 1.5))
  ;[...lobes, [0.09, -0.06, 0.255] as V3, [-0.1, 0.04, 0.25] as V3, [0.02, 0.14, 0.235] as V3].forEach((c, i) => {
    m.paint({ mat: 'plaster', tint: ['#c0242c', '#d99fbd', '#c0242c', '#e6d3d6', '#c62c30'][i % 5] })
    dot(c, r.range(0.036, 0.048), 0.036, 0, 1)
  })
  for (const i of [0, 1, 2]) tube(m, [at((i * Math.PI * 2) / 3, 0.205, 0), [0, 0, 0.42]], 0.004, 3, IRON)
  tube(
    m,
    [
      [0, 0, 0.41],
      [0, 0, up],
    ],
    0.006,
    3,
    IRON,
  )
  return out
}
/** A small black spot on a cable; it throws its light on the shop windows. Origin at the ceiling. */
function spotOf(): Part {
  const out = new Part(),
    m = out.m
  tube(
    m,
    [
      [0, 0, 0],
      [0, 0, -0.55],
    ],
    0.006,
    3,
    IRON,
  )
  lathe(
    m,
    [0, 0, -0.67],
    [
      [0.045, 0],
      [0.04, 0.09],
      [0.012, 0.13],
    ],
    6,
    IRON,
  )
  m.face(
    Array.from({ length: 6 }, (_, i): V3 => [Math.cos((-i * Math.PI) / 3) * 0.044, Math.sin((-i * Math.PI) / 3) * 0.044, -0.665]),
    { mat: 'glow', tint: '#ffdf9e', k: 0.9 },
  )
  return out
}
/** Black box between two arches, with a lamp on a long arm that lights the front. */
function armLamp(m: Mesh, u: number) {
  F.block(m, u - 0.05, 3.168, u + 0.05, 3.415, 0, 0.087, IRON)
  tube(m, [F.at(u, 3.236, 0.085), F.at(u, 3.236, 0.76)], 0.01, 4, IRON)
  lathe(
    m,
    F.at(u, 3.163, 0.803),
    [
      [0.032, 0],
      [0.057, 0.028],
      [0.057, 0.14],
    ],
    8,
    IRON,
  )
  m.face(
    Array.from({ length: 8 }, (_, i): V3 => [
      u + Math.cos((-i * Math.PI) / 4) * 0.032,
      -0.803 + Math.sin((-i * Math.PI) / 4) * 0.032,
      3.163,
    ]),
  )
}

// ---- the shop: shoes, belts and bags -------------------------------------------------------------------------------
const inner = new Face([0, D, 0], [0, -1, 0]),
  CLAD: Paint = { mat: 'dressed', tint: '#a99b85', uv: 1.36 },
  STEEL: Paint = { mat: 'metal', tint: '#2f2c29' },
  // on a photo of 2006 the door ends at 2.72 and the large panes at 3.15; the pier on the right is clad with stone
  FIELDS = [
    { u0: 1.0, u1: 2.02, v0: 0.13, v1: 2.72 },
    { u0: 2.2, u1: 5.15, v0: 0.46, v1: 3.1 },
    { u0: 5.6, u1: 8.5, v0: 0.46, v1: 3.1 },
  ],
  LEATHER = ['#5a3522', '#26221f', '#8b4a2b', '#a9793f', '#6e2a26', '#2c3548', '#c9b595'],
  paint = (tint: string, k = 1): Paint => ({ mat: 'paint', tint, k })
/** A laced shoe from five cross sections, its toe towards −y. The plain one stands on the shelves at the back. */
function shoeOf(tint: string, near: boolean): Part {
  const out = new Part(),
    m = out.m,
    // y, height, half width at the sole and at the top
    all: [number, number, number, number][] = [
      [0.135, 0.088, 0.03, 0.021],
      [0.055, 0.098, 0.031, 0.024],
      [-0.01, 0.076, 0.037, 0.026],
      [-0.072, 0.054, 0.044, 0.03],
      [-0.118, 0.046, 0.041, 0.026],
      [-0.146, 0.031, 0.026, 0.014],
    ],
    l = near ? all : [all[0], all[1], all[3], all[5]],
    at = (i: number, k: number, top: boolean): V3 => [k * l[i][top ? 3 : 2], l[i][0], top ? l[i][1] : 0.012]
  for (let i = 0; i + 1 < l.length; i++) {
    m.face([at(i + 1, 1, false), at(i, 1, false), at(i, 1, true), at(i + 1, 1, true)], paint(tint))
    m.face([at(i, -1, false), at(i + 1, -1, false), at(i + 1, -1, true), at(i, -1, true)])
    m.face([at(i + 1, -1, true), at(i + 1, 1, true), at(i, 1, true), at(i, -1, true)], i ? paint(tint) : paint('#1d1916'))
  }
  const n = l.length - 1
  m.face([at(n, -1, false), at(n, 1, false), at(n, 1, true), at(n, -1, true)], paint(tint))
  m.face([at(0, 1, false), at(0, -1, false), at(0, -1, true), at(0, 1, true)])
  if (near) {
    m.paint(paint('#2a211b'))
    const sole: V2[] = [
      [0.029, -0.151],
      [0.045, -0.12],
      [0.048, -0.072],
      [0.034, 0.139],
      [-0.034, 0.139],
      [-0.048, -0.072],
      [-0.045, -0.12],
      [-0.029, -0.151],
    ]
    prism(m, sole, 0, 0.013)
    // laces
    for (const y of [-0.005, 0.017, 0.039])
      m.face(
        [
          [-0.012, y - 0.004, 0.0905 + (y - 0.017) * 0.37],
          [0.012, y - 0.004, 0.0905 + (y - 0.017) * 0.37],
          [0.012, y + 0.004, 0.0935 + (y - 0.017) * 0.37],
          [-0.012, y + 0.004, 0.0935 + (y - 0.017) * 0.37],
        ],
        paint('#d8cfbe'),
      )
  }
  return shine(out)
}
function bagOf(tint: string): Part {
  const out = new Part(),
    m = out.m
  // a satchel: body, flap and buckle, the strap in an arc above it
  box(m, [0, 0, 0], 0.32, 0.12, 0.23, 0, paint(tint))
  box(m, [0, -0.062, 0.1], 0.33, 0.012, 0.132, 0, paint(tint, 0.82), true)
  box(m, [0, -0.07, 0.085], 0.035, 0.008, 0.05, 0, paint('#c9a24a'), true)
  tube(
    m,
    [
      [-0.13, 0, 0.22],
      [-0.1, 0, 0.36],
      [0, 0, 0.42],
      [0.1, 0, 0.36],
      [0.13, 0, 0.22],
    ],
    0.009,
    4,
    paint(tint, 0.8),
  )
  return shine(out)
}
/** Belts side by side on a rail, seen from the front (−y): straps with buckles. */
function beltsOf(n: number, seed: string): Part {
  const out = new Part(),
    m = out.m,
    r = random(seed)
  tube(
    m,
    [
      [-0.06, 0, 0],
      [n * 0.085, 0, 0],
    ],
    0.012,
    5,
    paint('#a4a8aa'),
  )
  for (let i = 0; i < n; i++) {
    const x = i * 0.085,
      h = r.range(0.86, 1.02)
    m.face(
      [
        [x - 0.018, -0.014, -h],
        [x + 0.018, -0.014, -h],
        [x + 0.018, -0.014, 0.012],
        [x - 0.018, -0.014, 0.012],
      ],
      paint(r.pick(LEATHER)),
    )
    m.face(
      [
        [x - 0.026, -0.018, -0.085],
        [x + 0.026, -0.018, -0.085],
        [x + 0.026, -0.018, -0.03],
        [x - 0.026, -0.018, -0.03],
      ],
      paint(i % 3 ? '#b9b6ae' : '#c9a24a'),
    )
    m.face(
      [
        [x - 0.015, -0.02, -0.072],
        [x + 0.015, -0.02, -0.072],
        [x + 0.015, -0.02, -0.043],
        [x - 0.015, -0.02, -0.043],
      ],
      paint('#3a2a20'),
    )
  }
  return shine(out)
}
/** Frame, glass and reveal of one field, and the door in it. */
function field(out: Part, b: (typeof FIELDS)[number], door: boolean) {
  const m = out.m,
    { u0, u1, v0, v1 } = b,
    d = -0.12,
    w = door ? 0.075 : 0.05,
    bar = (a: number, c: number, e: number, g: number) => inner.block(m, a, c, e, g, d - 0.02, d + 0.05, STEEL)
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
    m.face([inner.at(...p, 0), inner.at(...q, 0), inner.at(...q, d), inner.at(...p, d)], CLAD)
  bar(u0, v0, u0 + w, v1)
  bar(u1 - w, v0, u1, v1)
  bar(u0 + w, v1 - w, u1 - w, v1)
  bar(u0 + w, v0, u1 - w, v0 + (door ? 0.14 : w))
  if (door) {
    bar(u0 + w, 2.16, u1 - w, 2.22)
    tube(
      m,
      [
        inner.at(u1 - 0.17, 0.85, d + 0.055),
        inner.at(u1 - 0.17, 0.88, d + 0.1),
        inner.at(u1 - 0.17, 1.55, d + 0.1),
        inner.at(u1 - 0.17, 1.58, d + 0.055),
      ],
      0.014,
      5,
      { mat: 'metal', tint: '#b9b6ae' },
    )
  } else bar((u0 + u1) / 2 - 0.02, v0 + w, (u0 + u1) / 2 + 0.02, v1 - w)
  out.clear.face(
    [
      inner.at(u0 + w, v0 + 0.03, d + 0.01),
      inner.at(u1 - w, v0 + 0.03, d + 0.01),
      inner.at(u1 - w, v1 - w, d + 0.01),
      inner.at(u0 + w, v1 - w, d + 0.01),
    ],
    'plain',
  )
}
function shoes(out: Part, fine: boolean) {
  const m = out.m
  m.face(
    [
      [0, -0.25],
      [L, -0.25],
      [L, TOP],
      [0, TOP],
    ].map(q => inner.at(q[0], q[1])),
    CLAD,
    fine ? FIELDS.map(b => [inner.at(b.u0, b.v0), inner.at(b.u1, b.v0), inner.at(b.u1, b.v1), inner.at(b.u0, b.v1)]) : [],
  )
  out.hit.face(
    [
      [0, -0.25],
      [L, -0.25],
      [L, TOP],
      [0, TOP],
    ].map(q => inner.at(q[0], q[1])),
  )
  if (!fine) {
    const look: WindowLook = {
      w: 1,
      h: 1,
      sill: 0,
      sashes: 1,
      transom: 0,
      bars: [1, 1],
      frame: '#2f2c29',
      fw: 0.07,
      deep: 0.1,
      arch: 0,
      room: 'shop',
    }
    for (const b of FIELDS) out.panes.add(inner, b.u0, b.v0, b.u1, b.v1, 0.02, look, 0.4)
    return
  }
  FIELDS.forEach((b, i) => field(out, b, i === 0))
  // a dark sill of stone runs under the panes
  for (const b of FIELDS.slice(1))
    inner.block(m, b.u0 - 0.03, b.v0 - 0.05, b.u1 + 0.03, b.v0 + 0.004, 0, 0.05, { mat: 'stone', tint: '#5d564d' })
  // small plates of the offices upstairs, left blank
  inner.block(m, 9.0, 0.95, 9.46, 2.05, 0, 0.02, { mat: 'plaster', tint: '#b9b0a0' })
  for (let i = 0; i < 4; i++)
    inner.panel(m, 9.05, 1.02 + i * 0.255, 9.41, 1.22 + i * 0.255, 0.024, { mat: 'metal', tint: i % 2 ? '#8d8a82' : '#9a845e' })

  // ---- the rooms, one step up, as the ground rises towards the back; everything in them shines a little, as no lamp lights it in the game
  const room = new Part(),
    i = room.m,
    r = random('schuhe12'),
    q = (x: number, y: number, z: number): V3 => [x, y, z],
    z1 = 3.06,
    y0 = D + 0.14
  /** Floor, ceiling and three walls. `slant` is how far the left wall comes in towards the back. */
  const shell = (x0: number, x1: number, y1: number, wall: string, slant = 0) => {
    const shade = (p: V3) => 0.7 + 0.3 / (1 + Math.max(0, p[1] - y0) * 0.6)
    for (let k = 0, n = Math.round((x1 - x0) / 0.6); k < n; k++) {
      const [a, b] = [x0 + ((x1 - x0) * k) / n, x0 + ((x1 - x0) * (k + 1)) / n]
      i.face(
        [q(a, y0 - 0.06, 0.01), q(b, y0 - 0.06, 0.01), q(b, y1, 0.01), q(a, y1, 0.01)],
        paint('#8b8478', r.range(0.92, 1.05)),
        [],
        shade,
      )
    }
    i.face([q(x0, y1, z1), q(x1, y1, z1), q(x1, y0, z1), q(x0, y0, z1)], { mat: 'plaster', tint: '#dedbd3' }, [], shade)
    i.face([q(x0, y1, 0), q(x1, y1, 0), q(x1, y1, z1), q(x0, y1, z1)], { mat: 'plaster', tint: wall }, [], shade)
    i.face([q(x0, y0, 0), q(x0 + slant, y1, 0), q(x0 + slant, y1, z1), q(x0, y0, z1)], undefined, [], shade)
    i.face([q(x1, y1, 0), q(x1, y0, 0), q(x1, y0, z1), q(x1, y1, z1)], undefined, [], shade)
  }
  const pair = (x: number, y: number, z: number, s: Part, turn = 0) => {
      for (const k of [-0.06, 0.06]) room.put(s, [x + Math.cos(turn) * k, y + Math.sin(turn) * k, z], turn)
    },
    good = LEATHER.map(c => shoeOf(c, true)),
    plain = LEATHER.map(c => shoeOf(c, false)),
    lamp = (x: number, y: number) =>
      i.face(
        [
          q(x - 0.07, y + 0.07, z1 - 0.01),
          q(x + 0.07, y + 0.07, z1 - 0.01),
          q(x + 0.07, y - 0.07, z1 - 0.01),
          q(x - 0.07, y - 0.07, z1 - 0.01),
        ],
        { mat: 'glow', tint: '#ffd79c' },
      ),
    /** What lies in a window: pairs on low blocks of different heights. */
    display = (a: number, b: number, n: number) => {
      box(i, [(a + b) / 2, y0 + 0.4, 0], b - a, 0.8, 0.33, 0, paint('#c9c3b7'))
      for (let k = 0; k < n; k++) {
        const x = a + ((b - a) * (k + 0.5)) / n,
          y = y0 + r.range(0.26, 0.55),
          h = [0.12, 0.34, 0.2, 0.5][k % 4]
        box(i, [x, y, 0.33], 0.3, 0.32, h, 0, paint('#dedad0'))
        pair(x, y - 0.01, 0.33 + h, good[(k * 3 + 1) % good.length], r.range(-0.4, 0.4))
      }
    }
  // left: door and window open into the shop
  const [xa, xb, ya] = [0.92, 5.25, D + 2.8]
  shell(xa, xb, ya, '#cfc8ba', 0.24)
  display(2.25, 5.1, 6)
  room.put(bagOf('#7a4a2a'), [4.86, y0 + 0.6, 0.33], -0.3)
  for (const x of [1.5, 2.9, 4.3]) for (const y of [y0 + 0.5, y0 + 1.7]) lamp(x, y)
  const shelf = ya - 0.16,
    from = xa + 0.28,
    wide = (xb - from - 0.04) / 3
  for (let k = 0; k <= 3; k++) box(i, [from + k * wide, shelf, 0], 0.035, 0.3, 2.3, 0, paint('#dedad0'))
  for (const [z, kind] of [
    [0.12, 0],
    [0.62, 0],
    [1.12, 1],
    [1.5, 1],
    [1.88, 1],
  ]) {
    box(i, [from + wide * 1.5, shelf, z - 0.03], wide * 3, 0.28, 0.03, 0, paint('#dedad0'), true)
    for (let k = 0; k < 3; k++) {
      const a = from + 0.03 + k * wide
      if (kind) for (let j = 0; j < 3; j++) pair(a + 0.22 + j * 0.42, shelf - 0.02, z, plain[Math.floor(r() * plain.length)])
      else
        // cartons, of which one sees the front and the lid
        for (let j = 0; j < 4; j++)
          for (let e = 0, n = 1 + Math.floor(r() * 3); e < n; e++) {
            const [x0, x1, z0, z2] = [a + j * 0.32, a + j * 0.32 + 0.3, z + e * 0.125, z + e * 0.125 + 0.118]
            i.face(
              [q(x0, shelf - 0.13, z0), q(x1, shelf - 0.13, z0), q(x1, shelf - 0.13, z2), q(x0, shelf - 0.13, z2)],
              paint(['#b89a6a', '#7d6a55', '#d8d2c2', '#5a4634'][Math.floor(r() * 4)]),
            )
            i.face(
              [
                q(x0 + 0.02, shelf - 0.131, z0 + 0.03),
                q(x0 + 0.1, shelf - 0.131, z0 + 0.03),
                q(x0 + 0.1, shelf - 0.131, z0 + 0.08),
                q(x0 + 0.02, shelf - 0.131, z0 + 0.08),
              ],
              paint('#e6dfcc'),
            )
            if (e === n - 1)
              i.face([q(x0, shelf - 0.13, z2), q(x1, shelf - 0.13, z2), q(x1, shelf + 0.13, z2), q(x0, shelf + 0.13, z2)], paint('#a58f6d'))
          }
    }
  }
  // a bench to try them on, and belts along the left wall
  box(i, [3.7, D + 1.75, 0.34], 1.5, 0.42, 0.09, 0, paint('#6e4a30'), true)
  for (const x of [3.05, 4.35]) box(i, [x, D + 1.75, 0], 0.05, 0.36, 0.34, 0, paint('#3a3a40'))
  room.put(beltsOf(12, 'riemen12'), [xa + 0.17, D + 1.3, 1.72], Math.PI / 2 - 0.09)
  // right: a window with a closed back, clad with wood, belts and bags before it
  const [xc, xd, yb] = [5.5, 8.6, D + 1.12]
  shell(xc, xd, yb, '#a08468')
  for (let k = 1; k < 8; k++)
    i.face(
      [
        q(xc + (k * (xd - xc)) / 8 - 0.006, yb - 0.004, 0),
        q(xc + (k * (xd - xc)) / 8 + 0.006, yb - 0.004, 0),
        q(xc + (k * (xd - xc)) / 8 + 0.006, yb - 0.004, z1),
        q(xc + (k * (xd - xc)) / 8 - 0.006, yb - 0.004, z1),
      ],
      paint('#6e5641'),
    )
  display(5.65, 8.45, 5)
  room.put(beltsOf(9, 'gurt12'), [5.95, yb - 0.1, 2.25])
  for (const [x, c, turn] of [
    [7.35, '#8b4a2b', 0.15],
    [7.95, '#2e2a27', -0.2],
  ] as const) {
    box(i, [x, yb - 0.14, 1.38], 0.46, 0.24, 0.03, 0, paint('#dedad0'), true)
    room.put(bagOf(c), [x, yb - 0.14, 1.41], turn)
  }
  for (const x of [6.1, 7.05, 8]) lamp(x, y0 + 0.4)
  out.put(shine(room, 0, 1.2), [0, 0, 0.2])
  // hidden skins above and behind the rooms keep the sun from shining through their edges
  for (const [x0, x1, y1] of [
    [xa, xb, ya],
    [xc, xd, yb],
  ]) {
    m.face(
      [
        [x0 - 0.3, y1 + 0.3, 3.55],
        [x1 + 0.3, y1 + 0.3, 3.55],
        [x1 + 0.3, D + 0.04, 3.55],
        [x0 - 0.3, D + 0.04, 3.55],
      ],
      { mat: 'plaster', tint: '#8a857b' },
    )
    m.face([
      [x0 - 0.1, y1 + 0.3, 0],
      [x1 + 0.9, y1 + 0.3, 0],
      [x1 + 0.9, y1 + 0.3, 3.7],
      [x0 - 0.1, y1 + 0.3, 3.7],
    ])
  }
  F.panel(m, 0.4, 3.5, L - 0.1, 5, -D - 0.3)
}

export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  // ---- ground floor
  // Its wall ends behind the stones that frame the arches on the inner side. The shared passage hangs lanterns in its fine version, which no photo of
  // this house shows: so the plain one is taken, and what the fine one adds to it is built here
  const bows = MID.map(c => ({ u0: c - RE - 0.02, u1: Math.min(c + RE + 0.02, L - 0.004), spring: SPRING }))
  passage(out, { L, arches: bows, t, D, top: TOP, ends: ['open', 'open'] }, false)
  if (fine) {
    // hidden, and facing down as only such faces throw a shadow: the sun would shine through the edge between ceiling and shops
    for (const e of [0.12, 0.32])
      m.face(
        [
          [0, 0.05, TOP + e],
          [0, D + 0.4, TOP + e],
          [L, D + 0.4, TOP + e],
          [L, 0.05, TOP + e],
        ],
        PALE,
      )
    m.face(
      frontRing(L, bows, [
        [L, TOP],
        [0, TOP],
      ])
        .map(q => F.at(q[0], q[1], -t))
        .reverse(),
      PALE,
    )
    const spot = spotOf()
    for (const u of [4.87, 5.82, 6.77]) out.put(spot, [u, 1.95, TOP])
  }
  shoes(out, fine)
  for (const p of PIERS) post(out, p, fine)
  if (fine) {
    across(out, 0, 0.55)
    across(out, 1, 0)
    MID.forEach((c, i) => arch(m, c, i))
    springer(m, null, 0)
    springer(m, 0, 1)
    springer(m, 1, 2)
    springer(m, 2, null)
    // No 11 stands at an angle: a dark back closes the slit between its last column and our first pier
    F.panel(m, -0.12, -0.25, 0.18, IMPOST, -0.3, JOINT)
  } else
    for (const c of MID)
      for (let i = 0; i < 6; i++) {
        const [a, b] = [(i / 6) * Math.PI, ((i + 1) / 6) * Math.PI],
          ring = (r: number, e: number): V2 => {
            const q = polar(c, r, e)
            return [Math.min(L, q[0]), q[1]]
          }
        m.face(
          [ring(RE, a), ring(RO, a), ring(RO, b), ring(RE, b)].map(q => F.at(...q, 0.012)),
          ARCH,
        )
        m.face([F.at(...ring(RE, a), 0), F.at(...ring(RE, b), 0), F.at(...ring(RE, b), -t), F.at(...ring(RE, a), -t)])
      }

  // ---- the front with its field of windows
  const under = fine ? 1.53 : RE, // the wall ends behind the stones of the arches
    from = fine ? BED - 0.03 : SPRING,
    n = fine ? 14 : 6,
    holes = MID.flatMap(c => {
      const a0 = Math.max(rise(under, from), (L - c) / under < 1 ? Math.acos((L - c) / under) : 0),
        a1 = Math.PI - rise(under, from)
      return Array.from({ length: n + 1 }, (_, i) => polar(c, under, a1 + ((a0 - a1) * i) / n))
    }),
    outline: V2[] = [[0, from], ...holes, ...STEPS],
    light = lightOf(false, fine),
    railed = lightOf(true, fine),
    panels = ['#b7a18b', '#b2a690', '#b0a897'].map(c => panelOf(c, fine)),
    spots = ROWS.flatMap(([v, h, a, b], i) =>
      COLS.slice(a, b + 1).map((u, k) => ({ u, v, win: h === LOW ? panels[[0, 0, 2, 1, 2, 0][k]] : i === 6 ? railed : light })),
    )
  if (Math.abs(outline[outline.length - STEPS.length - 1][0] - L) > 1e-3)
    outline.splice(outline.length - STEPS.length, 0, [L, outline[outline.length - STEPS.length - 1][1]])
  front(out, outline, WALL, spots, fine)
  bars(m, fine)
  if (fine) {
    blocks(m, F, MID, SPRING)
    out.stain('ledge', F, 1.6, 3.95, 8.4, 4.79, 0.5)
    // water that drips from the frame has bleached the stone: strips of the same wall that grow paler towards their middle and their top
    for (const [u, w, h, k] of [
      [2.96, 0.1, 0.5, 1.16],
      [3.55, 0.08, 0.62, 1.2],
      [4.02, 0.07, 0.42, 1.15],
      [4.93, 0.13, 0.98, 1.26],
      [5.32, 0.07, 0.5, 1.15],
      [5.79, 0.11, 0.86, 1.24],
      [6.1, 0.07, 0.6, 1.18],
      [6.52, 0.09, 0.46, 1.16],
      [7.35, 0.08, 0.38, 1.14],
    ])
      for (const s of [-1, 1]) {
        const q = [
          [u, 4.79 - h],
          [u + s * w, 4.79 - h * 0.8],
          [u + s * w, 4.79],
          [u, 4.79],
        ].map(p => F.at(p[0], p[1], 0.006))
        m.face(s > 0 ? q : q.reverse(), WALL, [], p => (Math.abs(p[0] - u) < 1e-6 && p[2] > 4.78 ? k : 1))
      }
  }

  // ---- the gable
  const corbel = fine ? corbelOf(0.0675) : null,
    slim = fine ? corbelOf(0.05) : null
  for (const s of [-1, 1] as const) {
    for (let i = 0; i < 5; i++) table(out, i, s, corbel, slim)
    const u = s < 0 ? LEFT : RIGHT
    for (let i = 1; i < 6; i++)
      edges(
        m,
        s < 0
          ? [
              [u[i], TABLE[i] + REACH],
              [u[i], TABLE[i - 1] + REACH],
            ]
          : [
              [u[i], TABLE[i - 1] + REACH],
              [u[i], TABLE[i] + REACH],
            ],
        T,
        FLANK,
      )
  }
  const [a, b, v] = [LEFT[5], RIGHT[5], TABLE[5]]
  if (corbel && slim) {
    for (let k = 0; k < 13; k++) out.on(F, corbel, a + 0.0675 + (k * (b - a - 0.135)) / 12, v)
    F.panel(m, a, v, b, v + REACH, 0.004, SOOT)
    flank(out, a, -1, v, slim)
    flank(out, b, 1, v, slim)
    plate(
      m,
      [
        [a - OVER, -OVER],
        [b + OVER, -OVER],
        [b + OVER, T + 0.04],
        [a - OVER, T + 0.04],
      ],
      v + REACH,
      v + REACH + 0.052,
      SLAB,
    )
    // a course of stone, a dark joint and a cover of sheet metal
    solid(m, a - 0.12, v + 0.545, b + 0.12, v + 0.765, -T - 0.02, 0.12, COURSE)
    solid(m, a - 0.1, v + 0.76, b + 0.1, v + 0.79, -T, 0.1, SHEET)
    solid(m, a - 0.145, v + 0.785, b + 0.155, v + 0.85, -T - 0.06, 0.155, COVER)
    // rain has drawn dark streaks down the gable, and moss grows in the widest of them
    out.stain('ledge', F, a, v - 1.3, b, v, 1)
    out.stain('ledge', F, 4.2, 16.6, 4.8, 18.9, 1)
    out.stain('ledge', F, 4.35, 17.0, 4.75, 18.9, 1)
    // upside down: this kind of stain is darkest at its lower edge
    for (const [u0, v0, u1, v1] of [
      [4.3, 17.5, 4.72, 18.62],
      [4.42, 17.1, 4.62, 18.5],
    ])
      out.stains.push({
        kind: 'damp',
        p: [F.at(u1, v1, 0.012), F.at(u0, v1, 0.012), F.at(u0, v0, 0.012), F.at(u1, v0, 0.012)],
        w: u1 - u0,
        h: v1 - v0,
        strength: 1,
      })
  } else {
    F.block(m, a, v + 0.1, b, v + 0.55, 0, 0.12, { ...CORBEL, k: 0.75 })
    solid(m, a - 0.12, v + 0.55, b + 0.12, v + 0.85, -T, 0.13, COURSE)
  }
  back(m, [[0, 12.4], [L, 12.4], ...STEPS], T, FLANK)
  // the end of the wall in the bend to No 11
  if (fine)
    edges(
      m,
      [
        [0, TABLE[0]],
        [0, BED],
      ],
      T,
      WALL,
    )

  // ---- roof and body on the planes of the survey; the roof stands higher than the steps and shows behind them.
  // Two photos see the ridge from both sides: at the gable it lies 0.3 m further left than in the survey and 0.1 m higher
  const roofs: [V3, V3, V3] = [
    [0.066, T, 13.776],
    [4.72, T, 17.8],
    [10.153, T, 13.484],
  ]
  m.face(
    [
      [0, 12.6, T],
      [L, 12.6, T],
      [L, 13.6, T],
      [roofs[1][0], 17.91, T],
      [0.066, 13.89, T],
    ].map(q => F.at(q[0], q[1], -q[2] - 0.012)),
    { ...(TILE as object), k: 0.7 } as Paint,
  )
  // Behind the windows the house is hollow, and the game's morning sun stands behind it: this hidden wall keeps it out of the reveals
  if (fine)
    m.face(
      [
        [0.2, TOP + 0.35],
        [10, TOP + 0.35],
        [10, 13.1],
        [7.2, 15.3],
        [3, 15.3],
        [0.2, 13.4],
      ].map(q => F.at(q[0], q[1], -0.62)),
      PALE,
    )
  body(
    out,
    {
      id: 'prinzipalmarkt-12',
      foot: [
        [2.39, 13.21],
        [4.38, 12.99],
        [6.53, 12.75],
        [10.67, 12.28],
        [10.81, 14.54],
        [10.11, 3.37],
        [10.46, 3.38],
        [10.11, 0],
        [4.95, 0],
        [0, 0],
        [0.51, 3.17],
      ],
      walls: [
        [
          [10.81, 14.54, 14.38],
          [10.11, 3.4, 13.82],
          [10.11, 3.4, -0.05],
          [10.81, 14.54, -0.05],
        ],
        [
          [10.11, 3.37, 13.82],
          [10.46, 3.38, 13.54],
          [10.46, 3.38, -0.05],
          [10.11, 3.37, -0.05],
        ],
        [[10.46, 3.38, 13.54], roofs[2], [10.153, T, 3.6], [10.46, 3.38, 3.6]],
        [roofs[0], [0.51, 3.17, 13.85], [0.51, 3.17, 3.6], [0.066, T, 3.6]],
        [
          [0.55, 3.4, 13.86],
          [2.39, 13.21, 14.35],
          [2.39, 13.21, 4.2],
          [2.39, 13.21, -0.05],
          [0.55, 3.4, -0.05],
        ],
        [
          [0.51, 3.17, 13.85],
          [0.55, 3.4, 13.86],
          [0.55, 3.4, 3.6],
          [0.51, 3.17, 3.6],
        ],
        [
          [4.38, 12.99, 4.2],
          [2.39, 13.21, 4.2],
          [2.39, 13.21, 14.35],
          [4.38, 12.99, 15.95],
        ],
        [
          [6.53, 12.75, 4.2],
          [4.38, 12.99, 4.2],
          [4.38, 12.99, 15.95],
          [6.53, 12.75, 17.68],
        ],
        [
          [10.67, 12.28, 14.28],
          [10.67, 12.28, 4.2],
          [6.53, 12.75, 4.2],
          [6.53, 12.75, 17.68],
        ],
        [
          [10.81, 14.54, 4.2],
          [10.67, 12.28, 4.2],
          [10.67, 12.28, 14.28],
          [10.81, 14.54, 14.39],
        ],
      ],
      roofs: [
        [
          roofs[2],
          [10.46, 3.38, 13.54],
          [10.11, 3.37, 13.82],
          [10.81, 14.54, 14.38],
          [10.67, 12.28, 14.28],
          [6.53, 12.75, 17.68],
          roofs[1],
        ],
        [[6.53, 12.75, 17.68], [4.38, 12.99, 15.95], [2.39, 13.21, 14.35], [0.51, 3.17, 13.85], roofs[0], roofs[1]],
      ],
      near: [
        {
          top: 25.1,
          ring: [
            [10.1, 0],
            [11.2, 14.5],
            [9.6, 14.6],
            [10.1, 20.5],
            [10.8, 24.3],
            [20.4, 24],
            [20.5, 3.5],
          ],
        },
        {
          top: 5.3,
          ring: [
            [4.7, 14.9],
            [10.8, 14.5],
            [10.7, 12.3],
          ],
        },
        {
          top: 23.9,
          ring: [
            [-12.8, 2.3],
            [-12.1, 5.4],
            [0.5, 3.2],
            [0, 0],
          ],
        },
        {
          top: 23.9,
          ring: [
            [3.8, 20.7],
            [0.5, 3.2],
            [-12.1, 5.4],
            [-8.5, 23.1],
            [-7.2, 35.9],
            [5.5, 34],
          ],
        },
      ],
      edit: {
        style: 'town-plaster',
        wall: { mat: 'plaster', tint: '#cfc9bc' },
        roof: TILE,
        chimneys: 1,
        skylights: 2,
        sides: { s: { rows: [] } },
      },
    },
    fine,
  )

  // ---- what hangs on the front
  if (fine) {
    // the rain pipe steps aside above the arcade, round the capital of the column
    tube(
      m,
      [
        F.at(10.24, 12.4, -0.02),
        F.at(10.09, 12.3, 0.05),
        F.at(10.05, 12.12, 0.07),
        F.at(10.05, 4.42, 0.07),
        F.at(10.08, 4.29, 0.085),
        F.at(10.17, 4.09, 0.145),
        F.at(10.2, 3.96, 0.16),
        F.at(10.2, -0.1, 0.16),
      ],
      0.054,
      8,
      PIPE,
    )
    for (const [u, v1, d] of [
      [10.05, 11.65, 0.07],
      [10.05, 9.5, 0.07],
      [10.05, 7.3, 0.07],
      [10.05, 5.1, 0.07],
      [10.2, 2.9, 0.16],
    ])
      lathe(
        m,
        F.at(u, v1, d),
        [
          [0.054, 0],
          [0.068, 0.006],
          [0.068, 0.044],
          [0.054, 0.05],
        ],
        8,
        PIPE,
      )
    for (const u of [3.687, 7.02]) armLamp(m, u)
    const basket = basketOf(SPRING + RI + 0.01 - RIM)
    MID.forEach((c, i) => out.put(basket, [c, 0.285, RIM], 0.4 + i * 2.1))
  } else
    for (const c of MID)
      lathe(
        m,
        [c, 0.285, RIM - 0.15],
        [
          [0.16, 0],
          [0.3, 0.2],
          [0.04, 0.42],
        ],
        5,
        LEAF,
      )
  // the lamp of the party wall hangs on the last pier of No 11, whose front bends back by ten degrees
  out.on(new Face([-0.2, 0.036, 0], [-0.177, -0.984, 0]), lampOf(fine), 0, 3.5)
  name(out, 'Riemen & Schnalle', 4.95, 4.22, 3.3, 0.46, '#2b2a29', 0.05)
  if (fine) F.block(m, 0.115, 2.88, 0.225, 3.05, 0, 0.012, { mat: 'lacquer', tint: '#d9d8d2' })
  name(out, '12', 0.17, 2.965, 0.08, 0.1, '#2b2a29', 0.014)
  hangBoard(out, 'Riemen & Schnalle', 5.4, 1.95, TOP, { w: 1.4, h: 0.3, bg: { mat: 'lacquer', tint: '#3d2a1f' } }, fine)
  return out
}
export default landmark({
  title: 'Prinzipalmarkt 12',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Muenster_Prinzipalmarkt_3201.jpg',
    'https://commons.wikimedia.org/wiki/File:20190531_Giebelh%C3%A4user_Prinzipalmarkt_11-13,_M%C3%BCnster_(03539).jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster-100725-16075-Prinzipalmarkt.jpg',
    'Geobasis NRW: building models and terrain',
  ],
  ...site([217.82, 140.97], [214.65, 131.37], 59.89),
  build: ({ fine }) => build(fine),
})
