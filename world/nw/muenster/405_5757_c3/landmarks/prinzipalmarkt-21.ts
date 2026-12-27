// Prinzipalmarkt 21/22: rose-grey trowelled plaster with yellow quoins and window frames, a steep plain gable under copper with a
// square stone and a gilded sun on top, gilded wall anchors, three pointed arches on short thick columns.
//
// Measured on four photos that were solved together (0403a, 110, 7752, 0233), which agree within 2 to 3 cm. Their common
// height comes from the ridges of No 21 and No 23 in the survey. The front leans in none of them, so all rows are level here.
// A fifth photo (2414) was taken inside the middle arch, in the entrance of the house: it gives the thickness of the wall, the
// heads and feet of the columns and the inner side of the arches.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { mould } from '../../../../../kit/classical.ts'
import { box, Face, lathe, mitres, random, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { shine, shop } from './markt-laden.ts'
import {
  type Arch,
  back,
  BLACK,
  circle,
  COPPER,
  edges,
  F,
  front,
  frontRing,
  hangBoard,
  houseNo,
  lampOf,
  lineOf,
  name,
  PALE,
  passage,
  pipe,
  PIPE,
  reveal,
  roof,
  row,
  site,
  solid,
  spotOf,
  type Win,
} from './markt-parts.ts'

const L = 9.65,
  /** Depth of the passage, thickness of the arcade wall, and of the gable, which the copper covers just so far. */ D = 2.65,
  T = 0.61,
  G = 0.28,
  TOP = 3.9,
  SPRING = 1.71,
  ARCHES: Arch[] = [
    { u0: 0.325, u1: 2.958, spring: SPRING, rise: 1.94, kind: 'pointed' },
    { u0: 3.617, u1: 6.175, spring: SPRING, rise: 1.92, kind: 'pointed' },
    { u0: 6.871, u1: 9.335, spring: SPRING, rise: 1.9, kind: 'pointed' },
  ],
  COLUMNS = [3.287, 6.523],
  /** Upper edge of the gable from left to right: shoulders, slopes, and the flat top that carries the stone. */
  LINE: V2[] = [
    [0, 12.12],
    [1.205, 12.12],
    [3.99, 16.83],
    [5.81, 16.83],
    [8.495, 12.12],
    [L, 12.12],
  ],
  WALL: Paint = { mat: 'plaster', tint: '#c6b8ad' },
  // the texture called `stone` has upright lines every half metre, like boards; these stones are smooth and pale
  STONE: Paint = { mat: 'plain', tint: '#c7b18a' }, // frames, quoins, the stone on top
  RING: Paint = { mat: 'plain', tint: '#c0a882' },
  COLUMN: Paint = { mat: 'plain', tint: '#bba57b' },
  OLD: Paint = { mat: 'plain', tint: '#83714f' }, // mouldings under the copper, black with rain
  JOINT: Paint = { mat: 'plaster', tint: '#6a5d4c' },
  SHEET: Paint = { mat: 'metal', tint: '#35332f' },
  WHITE: Paint = { mat: 'paint', tint: '#e6e3da' },
  GOLD: Paint = { mat: 'metal', tint: '#a97c38' },
  BLUE: Paint = { mat: 'paint', tint: '#3d86a0' },
  ROOF: Paint = { mat: 'roof-tile', tint: '#834e3b' }, // as the recipe gives it to the body of the house
  // the shops
  STEEL = '#8a8a86',
  DARK: Paint = { mat: 'metal', tint: '#45433f' },
  BROWN: Paint = { mat: 'paint', tint: '#332e2a' }

const shade = (p: Paint, k: number): Paint => ({ ...(p as { mat: 'stone' }), k })

// ---- columns ------------------------------------------------------------------------------------------
type Side = -1 | 1 | undefined
/** The corners of a square, counter-clockwise from the street, and the way one arrives at each of them. At a party wall only those of this house. */
const CORNERS: [V2, V2][] = [
    [
      [1, -1],
      [1, 0],
    ],
    [
      [1, 1],
      [0, 1],
    ],
    [
      [-1, 1],
      [-1, 0],
    ],
    [
      [-1, -1],
      [0, -1],
    ],
  ],
  /** What a regular octagon cuts off each corner, in parts of half its width. */ CUT = 0.5858
const mine = (side: Side) => (side === -1 ? CORNERS.slice(0, 2) : side === 1 ? CORNERS.slice(2) : CORNERS)
/** Skin over outlines with the same number of points, from below. */
function skin(m: Mesh, rings: V3[][], closed: boolean) {
  for (let i = 0; i + 1 < rings.length; i++)
    for (let k = 0, n = rings[i].length; k < (closed ? n : n - 1); k++) {
      const j = (k + 1) % n
      m.face([rings[i][k], rings[i][j], rings[i + 1][j], rings[i + 1][k]])
    }
}
/** Squares or octagons one above the other round (u, T / 2): half width and height. */
function stack(m: Mesh, u: number, side: Side, steps: V2[], octagon: boolean) {
  const rings = steps.map(([h, z]) => {
    const l = mine(side).flatMap(([[x, y], [a, b]]): V2[] =>
      octagon
        ? [
            [x * h - a * h * CUT, y * h - b * h * CUT],
            [x * h - b * h * CUT, y * h + a * h * CUT],
          ]
        : [[x * h, y * h]],
    )
    if (side) {
      l.unshift([0, side * h])
      l.push([0, -side * h])
    }
    return l.map(([x, y]): V3 => [u + x, T / 2 + y, z])
  })
  skin(m, rings, !side)
  m.face(rings[rings.length - 1])
}
/** A short round column on a low octagon. The lower half of its head is an octagon with a thin roll at the foot, the upper half a square; between
 *  them every corner is hollowed out, with a small bar of its own below the hollow. Drawn from photo 2414, which shows a head from 1.5 m away. */
function column(out: Part, u: number, side: Side, fine: boolean) {
  const r = 0.32,
    m = out.m,
    [a, b] = [side === -1 ? 0 : -r, side === 1 ? 0 : r],
    low = -0.25
  box(out.hit, [u + (a + b) / 2, T / 2, low], b - a, 2 * r, SPRING - low, 0, 'plain')
  if (!fine) {
    box(m, [u + (a + b) / 2, T / 2, low], b - a, 2 * r, SPRING - low, 0, COLUMN)
    return
  }
  const from = side === 1 ? Math.PI / 2 : -Math.PI / 2
  m.paint(shade(COLUMN, 0.92))
  stack(
    m,
    u,
    side,
    [
      [0.44, low],
      [0.44, 0.028],
      [0.345, 0.088],
      [0.327, 0.1],
    ],
    true,
  )
  // two drums, not quite of the same colour
  for (const [z0, z1, k] of [
    [0.07, 0.92, 0.97],
    [0.92, 1.436, 1.03],
  ])
    lathe(
      m,
      [u, T / 2, 0],
      [
        [r, z0],
        [r, z1],
      ],
      side ? 12 : 24,
      shade(COLUMN, k),
      side ? from : 0,
      side ? from + Math.PI : Math.PI * 2,
    )
  const h = 0.35,
    [z0, z1] = [1.461, 1.548],
    // how far the hollow lies inside the corner of the square, along the diagonal
    deep: V2[] = [
      [(CUT * h) / Math.SQRT2, z0],
      [0.108, z0 + 0.004],
      [0.106, 1.483],
      [0.088, 1.488],
      [0.063, 1.508],
      [0.035, 1.53],
      [0.01, z1],
    ]
  m.paint(COLUMN)
  stack(
    m,
    u,
    side,
    [
      [0.3, 1.434],
      [0.355, 1.435],
      [0.358, 1.448],
      [0.345, 1.457],
      [h, z0],
    ],
    true,
  )
  for (const [[x, y], [p, q]] of mine(side)) {
    const c = h - h * CUT,
      e0: V2 = [x * h - p * h * CUT, y * h - q * h * CUT],
      e1: V2 = [x * h - q * h * CUT, y * h + p * h * CUT],
      at = (w: V2, z: number): V3 => [u + w[0], T / 2 + w[1], z]
    skin(
      m,
      deep.map(([d, z]) => [at(e0, z), at([x * (h - d / Math.SQRT2), y * (h - d / Math.SQRT2)], z), at(e1, z)]),
      false,
    )
    // the flat face before this corner, and at a party wall what is left of the one behind the last corner
    const flat: [V2, V2][] = [[side && p ? [0, e0[1]] : [e0[0] - p * 2 * c, e0[1] - q * 2 * c], e0]]
    if (side && q) flat.push([e1, [0, e1[1]]])
    for (const [w0, w1] of flat) m.face([at(w0, z0), at(w1, z0), at(w1, z1), at(w0, z1)])
  }
  stack(
    m,
    u,
    side,
    [
      [h, z1],
      [h, 1.58],
      [0.388, 1.582],
      [0.403, 1.595],
      [0.403, 1.617],
      [0.388, 1.634],
      [0.375, 1.64],
      [0.402, 1.662],
      [0.402, SPRING],
    ],
    false,
  )
}

/** A flush stone: its face, and those of its edges that lie free (l, r, t, b). */
function slab(m: Mesh, u0: number, v0: number, u1: number, v1: number, d: number, p: Paint, free: string) {
  F.panel(m, u0, v0, u1, v1, d, p)
  const at = (u: number, v: number, e: number) => F.at(u, v, e)
  if (free.includes('l')) m.face([at(u0, v0, 0), at(u0, v0, d), at(u0, v1, d), at(u0, v1, 0)])
  if (free.includes('r')) m.face([at(u1, v0, d), at(u1, v0, 0), at(u1, v1, 0), at(u1, v1, d)])
  if (free.includes('t')) m.face([at(u0, v1, d), at(u1, v1, d), at(u1, v1, 0), at(u0, v1, 0)])
  if (free.includes('b')) m.face([at(u0, v0, 0), at(u1, v0, 0), at(u1, v0, d), at(u0, v0, d)])
}

// ---- stone round openings -------------------------------------------------------------------------------
/** Outline of the wall. Along the arches it ends below the middle of their stones, because the stones are bevelled at the edge. */
const outline = (gable: V2[], fine: boolean): V2[] => {
  if (!fine) return frontRing(L, ARCHES, gable, false)
  return [
    [0, SPRING],
    ...ARCHES.flatMap(a => {
      const l = lineOf(a, 20),
        off = mitres(l, false)
      return l.map((q, i): V2 => [q[0] - off[i][0] * 0.12, Math.max(SPRING, q[1] - off[i][1] * 0.12)])
    }),
    [L, SPRING],
    ...gable,
  ]
}
/** The stones of an arch, five on each side with a joint in the point; the lowest are a little broader. Their edge to the street is bevelled, and the
 *  bevel runs out above the springers. Towards the passage the arch shows a ring of stones as well. */
function ring(m: Mesh, a: Arch, seed: number) {
  const lip = 0.014,
    cut = 0.055,
    l = lineOf(a, 30),
    n = l.length - 1,
    off = mitres(l, false),
    r = random(`21 arch${seed}`),
    broad = l.map((_, i) => 0.24 + 0.045 * Math.max(0, 1 - Math.min(i, n - i) / 6)),
    // the feet are level, whatever the slope of the first piece
    out = (i: number, by: number): V2 => [l[i][0] - off[i][0] * by, i && i < n ? l[i][1] - off[i][1] * by : SPRING - 0.004],
    bevel = l.map((_, i) => (i && i < n ? cut : 0.001))
  let p = RING
  for (let i = 0; i < n; i++) {
    const j = i + 1,
      [a1, b1] = [out(i, bevel[i]), out(j, bevel[j])],
      [a2, b2] = [out(i, broad[i]), out(j, broad[j])],
      [a3, b3] = [out(i, 0.275), out(j, 0.275)],
      stone = i - (i % 3)
    if (i === stone) p = shade(RING, r.range(0.92, 1.06))
    m.paint(p)
    if (i === stone) {
      // The hollow side is rounded: its corners share their normals. `q` runs from the passage to the street and on over the bevel.
      const round = (front: number, at: (i: number, q: number) => [V2, number]) =>
        m.sheet(2, 4, (q, c) => {
          const o = off[stone + c],
            w = Math.hypot(...o),
            [e, d] = at(stone + c, q),
            s = Math.sqrt(1 - front * front) / w
          return { p: F.at(...e, d), n: [o[0] * s, -front, o[1] * s], u: d, v: (stone + c) * 0.11 }
        })
      round(0, (i, q) => [l[i], q ? -bevel[i] : -T - 0.006])
      round(0.7071, (i, q) => (q ? [out(i, bevel[i]), lip] : [l[i], -bevel[i]]))
    }
    m.face([F.at(...a1, lip), F.at(...b1, lip), F.at(...b2, lip), F.at(...a2, lip)])
    m.face([F.at(...l[j], -T - 0.006), F.at(...l[i], -T - 0.006), F.at(...a3, -T - 0.006), F.at(...b3, -T - 0.006)])
    // the dark line between stone and plaster
    m.face(
      [F.at(...a2, 0.004), F.at(...b2, 0.004), F.at(...out(j, broad[j] + 0.013), 0.004), F.at(...out(i, broad[i] + 0.013), 0.004)],
      JOINT,
    )
  }
}
/** A window of two sashes above a white board, in a flush stone frame on all four sides: lintel, sill and two stones on each side with a dark joint round them. */
function framed(w: number, h: number, rows: number, seed: number, fine: boolean): Win {
  const part = new Part(),
    m = part.m,
    s = 0.19,
    deep = 0.21,
    board = 0.095,
    [a, b] = [w / 2, w / 2 + s],
    d = 0.012,
    r = random(`21 frame${seed}`),
    hole: V2[] = [
      [-a, 0],
      [a, 0],
      [a, h],
      [-a, h],
    ],
    look: WindowLook = {
      w,
      h: h - board,
      sill: 0,
      sashes: 2,
      transom: 0,
      bars: [2, rows],
      frame: '#e6e3da',
      fw: 0.07,
      deep,
      arch: 0,
      room: 'office',
    }
  m.wear = 0.6
  if (!fine) {
    F.panel(m, -b, -0.2, b, h + s, 0.01, STONE)
    part.panes.add(F, -a, 0, a, h, 0.03, { ...look, fw: 0.1 }, 0.5)
    return { part, ring: hole }
  }
  const e = 0.013
  m.face(
    (
      [
        [-b - e, -0.2 - e],
        [b + e, -0.2 - e],
        [b + e, h + s + e],
        [-b - e, h + s + e],
      ] as V2[]
    ).map(q => F.at(...q, 0.004)),
    JOINT,
    [hole.map(q => F.at(...q, 0.004))],
  )
  reveal(m, hole, deep, shade(STONE, 0.95), d)
  const stone = (u0: number, v0: number, u1: number, v1: number) => F.panel(m, u0, v0, u1, v1, d, shade(STONE, r.range(0.93, 1.05)))
  stone(-b, h, b, h + s)
  stone(-b, -0.2, b, 0)
  for (const [u0, u1] of [
    [-b, -a],
    [a, b],
  ]) {
    const v = h * r.range(0.47, 0.55)
    stone(u0, 0.004, u1, v - 0.002)
    stone(u0, v + 0.002, u1, h - 0.004)
  }
  part.panes.add(F, -a, board, a, h, -deep, look, random(`21 pane${seed}`)())
  F.block(m, -a, 0, a, board, -deep, -deep + 0.045, WHITE)
  part.stain('sill', F, -b, -0.9, b, -0.2, 0.35)
  return { part, ring: hole }
}

// ---- gilded iron ------------------------------------------------------------------------------------------
/** Flat iron along a line on the wall: its face and those edges that can be seen from the street. */
function iron(m: Mesh, line: readonly V2[], w: (t: number) => number, d1: number) {
  const off = mitres(line, false),
    n = line.length - 1,
    at = (i: number, s: number, d: number) => F.at(line[i][0] + off[i][0] * s * w(i / n), line[i][1] + off[i][1] * s * w(i / n), d)
  m.paint(GOLD)
  for (let i = 0; i < n; i++) {
    const j = i + 1
    m.face([at(i, 1, d1), at(j, 1, d1), at(j, -1, d1), at(i, -1, d1)])
    if (off[i][1] + off[j][1] < 0.6) m.face([at(i, 1, 0.012), at(j, 1, 0.012), at(j, 1, d1), at(i, 1, d1)])
    if (off[i][1] + off[j][1] > -0.6) m.face([at(i, -1, d1), at(j, -1, d1), at(j, -1, 0.012), at(i, -1, 0.012)])
  }
}
/** Two bows back to back with a band round their middle, half as wide as a and half as high as b. */
function bows(a: number, b: number, fine: boolean): Part {
  const out = new Part(),
    half: V2[] = [
      [0.9, 0.36],
      [0.88, 0.58],
      [0.78, 0.8],
      [0.6, 0.94],
      [0.4, 0.97],
      [0.2, 0.86],
      [0.09, 0.68],
      [0.045, 0.4],
      [0.045, -0.5],
      [0.12, -0.76],
      [0.27, -0.91],
      [0.48, -0.97],
      [0.7, -0.92],
      [0.89, -0.76],
      [1, -0.54],
      [1.03, -0.34],
      [0.98, -0.18],
    ],
    k = Math.min(1, (a + b) / 0.46)
  if (!fine) return out
  for (const s of [-1, 1])
    iron(
      out.m,
      half.map((q): V2 => [q[0] * a * s, q[1] * b]),
      t => k * (0.0095 + 0.027 * t * (1 - t)),
      0.04,
    )
  F.block(out.m, -0.034 * k, -0.036 * k, 0.034 * k, 0.036 * k, 0.012, 0.056, GOLD)
  return out
}
/** The long anchor beside a lamp: a cross of bars whose ends roll up in pairs. The bar towards the party wall runs on behind the lamp. `to` is the way to the wall. */
function cross(to: number, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    s = to < 0 ? 1 : -1,
    // from the end of a bar outwards and inwards again, one turn and a half
    curl = (u: number, v: number, r0: number, a0: number, turn: number) =>
      iron(
        m,
        Array.from({ length: 17 }, (_, i): V2 => {
          const t = i / 16,
            r = r0 * (t < 0.15 ? 1 : 1 - 0.86 * ((t - 0.15) / 0.85) ** 0.85),
            a = a0 + turn * t * Math.PI * 3
          return [s * (u + Math.cos(a) * r), v + Math.sin(a) * r]
        }),
        t => 0.0175 - 0.0075 * t,
        0.05,
      )
  if (!fine) return out
  F.block(m, -0.018, -0.5, 0.018, 0.32, 0.012, 0.05, GOLD)
  F.block(m, Math.min(to, 0.38 * s), -0.018, Math.max(to, 0.38 * s), 0.018, 0.02, 0.058, GOLD)
  F.block(m, -0.03 - 0.25 * s, -0.035, 0.03 - 0.25 * s, 0.035, 0.02, 0.066, GOLD)
  F.block(m, -0.03, -0.02, 0.03, 0.11, 0.05, 0.075, GOLD)
  for (const [q, turn] of [
    [-1, 1],
    [1, -1],
  ]) {
    curl(q * 0.135, 0.315, 0.135, q < 0 ? 0 : Math.PI, turn)
    curl(q * 0.14, -0.5, 0.14, q < 0 ? 0 : Math.PI, -turn)
  }
  curl(0.385, 0.13, 0.13, -Math.PI / 2, 1)
  curl(0.385, -0.13, 0.13, Math.PI / 2, -1)
  return out
}

// ---- quoins ---------------------------------------------------------------------------------------------
/** Upper edges of the corner stones and how far they reach into the plaster, read off the photo one by one from below. */
const LEFT: V2[] = [
    [3.275, 0.233],
    [3.588, 0.43],
    [3.879, 0.25],
    [4.225, 0.43],
    [4.57, 0.25],
    [4.978, 0.43],
    [5.361, 0.278],
    [5.617, 0.443],
    [6.013, 0.278],
    [6.278, 0.487],
    [6.552, 0.287],
    [6.861, 0.496],
    [7.226, 0.304],
    [7.552, 0.43],
    [7.87, 0.23],
    [8.187, 0.47],
    [8.487, 0.278],
    [8.77, 0.404],
    [9.117, 0.243],
    [9.435, 0.487],
    [9.674, 0.32],
    [9.974, 0.49],
    [10.274, 0.33],
    [10.535, 0.43],
    [10.922, 0.23],
    [11.257, 0.387],
    [11.687, 0.257],
    [11.985, 0.42],
  ],
  RIGHT: V2[] = [
    [3.371, 0.28],
    [3.692, 0.471],
    [3.933, 0.288],
    [4.204, 0.5],
    [4.561, 0.28],
    [4.87, 0.533],
    [5.265, 0.307],
    [5.557, 0.472],
    [5.87, 0.285],
    [6.13, 0.498],
    [6.422, 0.328],
    [6.735, 0.541],
    [7.013, 0.32],
    [7.27, 0.515],
    [7.643, 0.328],
    [7.978, 0.463],
    [8.313, 0.328],
    [8.643, 0.507],
    [9.013, 0.32],
    [9.404, 0.489],
    [9.717, 0.337],
    [10.043, 0.42],
    [10.448, 0.524],
    [10.752, 0.276],
    [11.135, 0.48],
    [11.543, 0.293],
    [11.985, 0.546],
  ]
function quoins(m: Mesh, list: V2[], side: -1 | 1, fine: boolean) {
  const u = (w: number): V2 => (side < 0 ? [0, w] : [L - w, L]),
    r = random(`21 quoins${side}`)
  let v = 2.96
  if (!fine) return F.panel(m, u(0.37)[0], v, u(0.37)[1], 11.985, 0.012, STONE)
  list.forEach(([top, w], i) => {
    const [a, b] = u(w),
      long = w > (list[i - 1]?.[1] ?? 0)
    F.panel(m, side < 0 ? a : a - 0.012, v - 0.005, side < 0 ? b + 0.012 : b, top + 0.005, 0.004, JOINT)
    slab(m, a, v + 0.003, b, top - 0.003, 0.013, shade(STONE, r.range(0.9, 1.05)), (side < 0 ? 'r' : 'l') + (long ? 'tb' : ''))
    v = top
  })
}

// ---- the stone on top -------------------------------------------------------------------------------------
/** Slabs with a sunk plate and a gilded sun of forty rays on a blue disc. The letters on it are left out. */
function crown(m: Mesh, fine: boolean) {
  const [a, b, v0, v1] = [4.074, 5.735, 16.83, 18.3],
    [u, v] = [4.9, 17.61], // middle of the sun
    back = -0.25,
    r = random('21 crown')
  solid(m, a, v0, b, v1, back, fine ? -0.05 : 0, STONE)
  // cap: a hollow moulding round the front and both sides under sheet metal
  sweep(
    m,
    [
      [a, -back],
      [a, 0],
      [b, 0],
      [b, -back],
    ],
    fine
      ? [
          [0, 0],
          [0.02, 0],
          [0.024, 0.035],
          [0.035, 0.05],
          [0.06, 0.1],
          [0.1, 0.135],
          [0.1, 0.165],
        ]
      : [
          [0, 0],
          [0.1, 0.165],
        ],
    v1,
    OLD,
  )
  solid(m, a - 0.12, v1 + 0.16, b + 0.12, v1 + 0.185, back, 0.12, SHEET)
  if (!fine) {
    m.face(
      circle(0.3, 10, u, v).map(q => F.at(...q, 0.02)),
      GOLD,
    )
    return
  }
  const [p0, p1, q0, q1] = [u - 0.38, u + 0.38, 17.255, 17.99], // edge of the sunk plate
    slab = (u0: number, w0: number, u1: number, w1: number) =>
      F.block(m, u0 + 0.003, w0 + 0.003, u1 - 0.003, w1 - 0.003, -0.05, 0, shade(STONE, r.range(0.92, 1.05)))
  m.face([F.at(a, v0, -0.02), F.at(b, v0, -0.02), F.at(b, v1, -0.02), F.at(a, v1, -0.02)], JOINT, [
    (
      [
        [p0, q0],
        [p1, q0],
        [p1, q1],
        [p0, q1],
      ] as V2[]
    ).map(q => F.at(...q, -0.02)),
  ])
  for (const [x, y] of [
    [a, 4.64],
    [4.64, 5.17],
    [5.17, b],
  ]) {
    slab(x, v0, y, q0)
    slab(x, q1, y, v1)
  }
  slab(a, q0, p0, q1)
  slab(p1, q0, b, q1)
  // the plate lies 4 cm deep and has bevelled edges
  const e = 0.045,
    [i0, i1, j0, j1] = [p0 + e, p1 - e, q0 + e, q1 - e]
  m.paint(shade(STONE, 0.94))
  F.panel(m, i0, j0, i1, j1, -0.04)
  m.face([F.at(p0, q0, 0), F.at(p1, q0, 0), F.at(i1, j0, -0.04), F.at(i0, j0, -0.04)])
  m.face([F.at(p1, q0, 0), F.at(p1, q1, 0), F.at(i1, j1, -0.04), F.at(i1, j0, -0.04)])
  m.face([F.at(p1, q1, 0), F.at(p0, q1, 0), F.at(i0, j1, -0.04), F.at(i1, j1, -0.04)])
  m.face([F.at(p0, q1, 0), F.at(p0, q0, 0), F.at(i0, j0, -0.04), F.at(i0, j1, -0.04)])
  const disc = circle(0.318, 28, u, v)
  m.face(
    disc.map(q => F.at(...q, -0.012)),
    BLUE,
  )
  disc.forEach((q, i) => {
    const w = disc[(i + 1) % disc.length]
    m.face([F.at(...q, -0.04), F.at(...w, -0.04), F.at(...w, -0.012), F.at(...q, -0.012)])
  })
  m.face(
    Array.from({ length: 80 }, (_, i) => {
      const w = (i / 80) * Math.PI * 2,
        k = i % 2 ? 0.205 : 0.308
      return F.at(u + Math.cos(w) * k, v + Math.sin(w) * k, -0.004)
    }),
    { mat: 'metal', tint: '#d9a945' },
  ) // cleaner than the anchors
  m.face(
    circle(0.15, 18, u, v).map(q => F.at(...q, 0.002)),
    BLUE,
  )
}

// ---- behind the passage ------------------------------------------------------------------------------------
/** On the left a shop front all of glass, then a white pillar with the entrance of the house beside it, on the right one wide window. */
function shops(out: Part, fine: boolean) {
  const m = out.m,
    B = new Face([0, D, 0], [0, -1, 0]),
    left = new Part(),
    right = new Part(),
    [k0, p0, p1, r0] = [3.66, 4.55, 5.05, 6.2], // show case, pillar, entrance, right shop
    // The entrance is a deep dark porch under a lower ceiling. Its left side steps out, before the corner stones that the kit gives the body of the house.
    [e, q1, step, back, low] = [5.32, 6.1, 2.8, 3.8, 2.98]
  shop(
    left,
    {
      L: k0,
      D,
      top: TOP,
      wall: DARK,
      frame: STEEL,
      goods: 'herren',
      seed: 21,
      depth: 2,
      bays: [
        { u0: 0.38, u1: 1.72, kind: 'glass', v0: 0.07, v1: 3.04 },
        { u0: 1.77, u1: 2.75, kind: 'door', v1: 3.04 },
        { u0: 2.8, u1: 3.6, kind: 'glass', v0: 0.07, v1: 3.04 },
      ],
      name: { text: 'LEINEN & LODEN', fg: '#e8e2d0', bg: { mat: 'paint', tint: '#28302b' }, w: 1.5, h: 0.44, u: 2.3, v: 2.92 },
    },
    fine,
  )
  shop(
    right,
    {
      L: L - r0,
      D,
      top: TOP,
      wall: WALL,
      base: DARK,
      frame: STEEL,
      goods: 'herren',
      seed: 22,
      depth: 2,
      bays: [{ u0: 0.14, u1: 3.05, kind: 'glass', v0: 0.14, v1: 2.82 }],
    },
    fine,
  )
  out.put(left, [0, 0, 0]).put(right, [r0, 0, 0])
  const walls: [Face, number, number][] = [
    [new Face([p1, 0, 0], [1, 0, 0]), D, step],
    [new Face([0, step, 0], [0, -1, 0]), p1, e],
    [new Face([e, 0, 0], [1, 0, 0]), step, back],
    [new Face([0, back, 0], [0, -1, 0]), e, q1],
    [new Face([q1, back + D, 0], [-1, 0, 0]), D, back],
    [B, q1, r0],
  ]
  for (const t of [m, out.hit]) {
    B.panel(t, p0, -0.25, p1, TOP, 0, WALL)
    B.panel(t, p1, low, r0, TOP, 0, WALL)
    for (const [f, a, b] of walls) f.panel(t, a, -0.25, b, low, 0, BROWN)
  }
  B.panel(m, k0, -0.25, p0, TOP, fine ? -0.15 : 0, DARK)
  m.face(
    [
      [p1, D, low],
      [p1, back, low],
      [q1, back, low],
      [q1, D, low],
    ],
    shade(BROWN, 1.3),
  )
  m.face(
    [
      [p1, D, 0.03],
      [q1, D, 0.03],
      [q1, back, 0.03],
      [p1, back, 0.03],
    ],
    { mat: 'paving', tint: '#6d675f' },
  )
  B.panel(out.hit, k0, -0.25, p0, TOP, 0, 'plain')
  if (!fine) return
  const steel: Paint = { mat: 'metal', tint: STEEL },
    pale: Paint = { mat: 'metal', tint: '#b9bab4' },
    door = D - back
  // the show case beside the pillar: a poster on a dark board behind glass
  B.block(m, k0, 3.04, p0, TOP, -0.15, 0, DARK)
  B.block(m, k0, -0.25, p0, 0.07, -0.15, 0, DARK)
  new Face([k0, D, 0], [1, 0, 0]).panel(m, 0, 0, 0.15, 3.1, 0, DARK)
  new Face([p0, D + 0.15, 0], [-1, 0, 0]).panel(m, 0, 0, 0.15, 3.1, 0, WALL)
  for (const [u0, v0, u1, v1] of [
    [k0, 0.07, k0 + 0.06, 3.04],
    [p0 - 0.06, 0.07, p0, 3.04],
    [k0 + 0.06, 0.07, p0 - 0.06, 0.12],
    [k0 + 0.06, 2.99, p0 - 0.06, 3.04],
  ])
    B.block(m, u0, v0, u1, v1, -0.14, -0.07, steel)
  B.panel(m, k0 + 0.06, 0.1, p0 - 0.06, 3.02, -0.145, { mat: 'wood', tint: '#5b4331' })
  B.block(m, 3.84, 0.95, 4.38, 2.25, -0.145, -0.13, { mat: 'paint', tint: '#cdbf9f' })
  const coat: V2[] = [
    [-0.045, 2.02],
    [-0.13, 1.97],
    [-0.2, 1.5],
    [-0.14, 1.48],
    [-0.105, 1.78],
    [-0.16, 1.15],
    [0.16, 1.15],
    [0.105, 1.78],
    [0.14, 1.48],
    [0.2, 1.5],
    [0.13, 1.97],
    [0.045, 2.02],
  ]
  m.face(
    coat.map(([u, v]) => B.at(4.11 + u, v, -0.128)),
    { mat: 'paint', tint: '#46573f' },
  )
  out.clear.face(
    [B.at(k0 + 0.06, 0.1, -0.11), B.at(p0 - 0.06, 0.1, -0.11), B.at(p0 - 0.06, 3.0, -0.11), B.at(k0 + 0.06, 3.0, -0.11)],
    'plain',
  )
  // door leaf, light over it, handle
  B.block(m, e + 0.05, 0.03, q1 - 0.05, 2.46, door, door + 0.05, shade(BROWN, 1.25))
  B.block(m, e + 0.05, 2.54, q1 - 0.05, 2.9, door, door + 0.03, { mat: 'paint', tint: '#5a5853' })
  B.block(m, q1 - 0.17, 0.98, q1 - 0.12, 1.2, door + 0.05, door + 0.06, pale)
  B.block(m, q1 - 0.26, 1.09, q1 - 0.135, 1.115, door + 0.06, door + 0.1, pale)
  // Plate with the names of the offices upstairs, left blank, letter boxes in a dark panel beside it, and the bell.
  B.block(m, 4.57, 1.17, 4.84, 2.1, 0, 0.012, pale)
  B.block(m, 4.88, 0.95, p1, 2.18, 0, 0.012, steel)
  B.panel(m, 4.9, 1.07, p1 - 0.01, 2.1, 0.013, BLACK)
  B.block(m, 4.66, 0.88, 4.74, 1.04, 0, 0.02, { mat: 'metal', tint: '#6f6f6c' })
  // more of those corner stones stand behind the right window: a post inside the shop covers them
  const post = new Part()
  box(post.m, [9.16, 3.06, 0], 0.52, 0.28, 2.95, 0, { mat: 'paint', tint: '#48564f' })
  out.put(shine(post), [0, 0, 0.1])
}

/** The right half of the house. The survey has cut it in two along the ridge and given this half a saddle of its own, which stands 3 m too high in the
 *  middle and leaves a trough beside the real ridge. Here is the slope it has in truth, with its two outer walls a little inside those of the survey. It fills
 *  the trough now, and would be seen completely if the recipe let this file replace the survey's half (62248af8) as well. */
function half(out: Part, fine: boolean) {
  const m = out.m,
    ridge: V3[] = [
      [4.82, 2.96, 18.15],
      [4.04, 21.35, 18.2],
      [2.97, 27.2, 16.87],
    ],
    // as steep as the gable, so that they lie as low as those of the left half
    eaves: V3[] = [
      [9.4, 3, 10.08],
      [8.72, 21.81, 10.1],
      [8.52, 28.03, 9.6],
    ],
    side: V2[] = [
      [9.32, 3.1],
      [9.0, 6.92],
      [8.9, 16.35],
      [8.68, 21.81],
      [8.27, 24.86],
      [8.5, 28.02],
    ]
  for (const i of [0, 1]) m.face([ridge[i], eaves[i], eaves[i + 1], ridge[i + 1]], ROOF)
  side.slice(1).forEach(([x, y], i) =>
    m.face(
      [
        [side[i][0], side[i][1], 3.6],
        [x, y, 3.6],
        [x, y, 10],
        [side[i][0], side[i][1], 10],
      ],
      PALE,
    ),
  )
  m.face(
    [
      [8.5, 28.02, -0.3],
      [3.0, 27.17, -0.3],
      [3.0, 27.17, 16.7],
      [8.5, 28.02, 9.5],
    ],
    PALE,
  )
  // tiles along the whole ridge, which the kit leaves out where two bodies meet
  if (fine)
    tube(
      m,
      ridge.map((q): V3 => [q[0], q[1], q[2] + 0.015]),
      0.1,
      6,
      shade(ROOF, 0.88),
    )
}

export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  // well looked after: the photos show no streaks on the plaster and only a little dirt on the sills
  m.wear = 0.5
  // the common passage hangs lanterns into the arches: this house has none, so they are not taken over
  const hall = new Part()
  hall.put = () => hall
  passage(hall, { L, arches: ARCHES, t: T, D, top: TOP }, fine)
  out.put(hall, [0, 0, 0])
  shops(out, fine)
  column(out, 0, -1, fine)
  for (const u of COLUMNS) column(out, u, undefined, fine)
  column(out, L, 1, fine)

  // ---- the front with its gable
  const w = 1.105,
    win = [1, 2, 3].map(i => framed(w, 1.855, 6, i, fine)),
    top = framed(w, 1.525, 5, 4, fine),
    gable = [...LINE].reverse()
  front(
    out,
    outline(gable, fine),
    WALL,
    [
      ...row(win[0], 4.69, [1.71, 3.82, 5.92, 7.97]),
      ...row(win[1], 7.777, [1.745, 3.83, 5.93, 7.975]),
      ...row(win[2], 10.86, [3.86, 5.93]),
      ...row(top, 13.96, [4.91]),
    ],
    fine,
  )
  if (fine) {
    ARCHES.forEach((a, i) => ring(m, a, i))
    // the plaster between two arches ends a little above the columns
    for (const i of [0, 1]) F.panel(m, ARCHES[i].u1 + 0.28, SPRING, ARCHES[i + 1].u0 - 0.28, SPRING + 0.04, 0.0139, RING)
  }
  quoins(m, LEFT, -1, fine)
  quoins(m, RIGHT, 1, fine)
  back(m, [[L, 9.7], ...gable, [0, 9.7]], G, WALL)
  edges(
    m,
    [
      [L, 9.7],
      [L, 12.12],
    ],
    G,
    WALL,
  )
  edges(
    m,
    [
      [0, 12.12],
      [0, 9.7],
    ],
    G,
    WALL,
  )

  // ---- moulding along the edge, under sheet metal: dark on the shoulders, green copper on the slopes
  const hollow: V2[] = fine
      ? [
          [0, -0.15],
          [0.022, -0.15],
          [0.026, -0.118],
          [0.036, -0.108],
          [0.052, -0.068],
          [0.095, -0.034],
          [0.105, -0.03],
          [0.105, -0.004],
        ]
      : [
          [0, -0.15],
          [0.105, -0.004],
        ],
    cover: V2[] = [
      [0.1, -0.006],
      [0.125, -0.006],
      [0.125, 0.012],
      [-G, 0.012],
    ]
  mould(m, F, LINE, hollow, OLD)
  LINE.slice(1).forEach((q, i) => mould(m, F, [LINE[i], q], fine ? cover : cover.slice(2), i % 2 ? COPPER : SHEET))
  if (fine) {
    for (const [e, s] of [
      [0, 1],
      [LINE.length - 1, -1],
    ]) {
      const l = hollow.map(q => F.at(LINE[e][0], LINE[e][1] + q[1], q[0]))
      m.face(s > 0 ? l : l.reverse())
    }
    // seams across the copper
    for (const [a, b] of [
      [LINE[1], LINE[2]],
      [LINE[4], LINE[3]],
    ])
      for (let i = 1; i < 6; i++) {
        const at = (t: number): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
          [q, k] = [at(i / 6 - 0.0022), at(i / 6 + 0.0022)]
        mould(
          m,
          F,
          a[0] < b[0] ? [q, k] : [k, q],
          [
            [0.128, 0.004],
            [0.128, 0.024],
            [-G, 0.024],
          ],
          shade(COPPER, 0.82),
        )
      }
    // what the rain washes down below the moulding
    out.stain('ledge', F, 0.45, 11.1, 1.3, 11.97, 0.45)
    out.stain('ledge', F, 8.4, 11.0, 9.1, 11.97, 0.6)
    out.stain('ledge', F, 4.1, 15.75, 5.7, 16.68, 0.35)
  }
  crown(m, fine)

  // ---- gilded anchors
  const big = bows(0.225, 0.21, fine),
    small = bows(0.155, 0.13, fine)
  for (const [u, v] of [
    [3.24, 3.72],
    [6.555, 3.7],
    [2.77, 6.87],
    [4.87, 6.87],
    [6.96, 6.87],
  ])
    out.on(F, big, u, v)
  for (const [u, v] of [
    [0.665, 9.85],
    [4.85, 9.86],
    [9.04, 9.84],
    [2.56, 13.05],
    [7.255, 13.03],
  ])
    out.on(F, small, u, v)
  out.on(F, cross(-0.6, fine), 0.617, 3.788)
  out.on(F, cross(0.11, fine), 9.537, 3.358)

  // ---- roof, pipes, lamps
  roof(
    out,
    {
      left: [
        [0, G - 0.02, 9.8],
        [-0.11, 2.96, 9.8],
      ],
      ridge: [
        [4.9, G - 0.02, 18.02],
        [4.82, 2.96, 18.02],
      ],
      right: [
        [L, G - 0.02, 9.95],
        [9.4, 3.0, 9.95],
      ],
      tile: ROOF,
    },
    fine,
  )
  half(out, fine)
  pipe(out, 9.3, 0.1, 10.19, { bend: [9.9, 0.36], d: 0.12 }, fine)
  if (fine) tube(m, [F.at(9.63, 12.08, 0.1), F.at(9.63, 11.9, 0.035), F.at(9.63, 10.52, 0.035), F.at(9.43, 10.5, 0.06)], 0.017, 5, PIPE)
  out.on(F, lampOf(fine), 0.02, 3.45)
  const spot = spotOf(fine)
  for (const u of [3.27, 6.53]) out.on(F, spot, u, 2.86)
  if (fine) {
    // the blue sign that tells where the water pipe runs, and a small loudspeaker
    F.block(m, 6.372, 2.76, 6.466, 2.9, 0, 0.006, { mat: 'paint', tint: '#8ea7b1' })
    F.panel(m, 6.38, 2.845, 6.458, 2.855, 0.007, WHITE)
    F.panel(m, 6.416, 2.79, 6.424, 2.845, 0.007, WHITE)
    F.block(m, 6.466, 2.27, 6.579, 2.43, 0, 0.07, BLACK)
  }
  // raised letters: a dark copy behind them gives them thickness
  name(out, 'LEINEN & LODEN', 4.895, 4.158, 2.9, 0.42, '#5a4524', 0.014)
  name(out, 'LEINEN & LODEN', 4.88, 4.17, 2.9, 0.42, '#a9803a', 0.034)
  // the number stands over the plate at the entrance
  houseNo(out, '21', 4.7, 2.42, -D + 0.012, 0.22)
  hangBoard(out, 'Leinen & Loden', 3.29, 1.62, TOP, { w: 1.1, h: 0.3 }, fine)
  return out
}
export default landmark({
  title: 'Prinzipalmarkt 21/22',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Prinzipalmarkt21-22_Mephisto_IMG_0403a.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Prinzipalmarkt110.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Prinzipalmarkt_7752.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_21-27_--_2022_--_0233.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_22_--_2017_--_9774.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2018_--_2414.jpg',
    'Geobasis NRW: building models and terrain',
  ],
  ...site([193.72, 122.28], [198.52, 130.65], 59.74),
  build: ({ fine }) => build(fine),
})
