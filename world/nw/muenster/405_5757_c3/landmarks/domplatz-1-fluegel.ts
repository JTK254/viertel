// The two stone wings beside the hall. Both are laid out in the same way: a bar along the street and one along the yard,
// between them, behind a narrow slot, a part with boxes that stand out at both ends; all under one height. One storey of the
// street front is a strip of glass from corner to corner: the ground floor in the east, the first floor in the west.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V3 } from '../../../../../kit/mesh.ts'
import { lathe, tube } from '../../../../../kit/shapes.ts'
import {
  CALM,
  CAP,
  corner,
  crate,
  DARK,
  deck,
  east,
  GLOOM,
  GRAVEL,
  type Hole,
  JAMB,
  north,
  PANE,
  ROOF,
  rows,
  south,
  SPLITTED,
  STONE,
  TOP,
  wall,
  west,
  windowPart,
  zOf,
} from './domplatz-1-stein.ts'
import type { Face } from '../../../../../kit/shapes.ts'
import { shine } from './markt-laden.ts'

/** Axes of the windows: 3.63 m apart in the west, a little more in the east. */
const WA = [0, 1, 2, 3, 4, 5].map(i => 2.19 + 3.63 * i),
  EA = [0, 1, 2, 3, 4, 5, 6].map(i => -53.27 + 3.667 * i),
  H = 1.66 / 2,
  four = [4, 14, 24, 34],
  FROST: Paint = { mat: 'paint', tint: '#8a9f95' },
  ORANGE: Paint = { mat: 'plaster', tint: '#b9481f' },
  WHITE: Paint = { mat: 'plaster', tint: '#d3dbd1' },
  FLOOR: Paint = { mat: 'stone', tint: '#b3a998' },
  BRICK: Paint = { mat: 'brick', tint: '#7d5247' },
  /** The strips of glass lie nearly flush with the stone. */ SET = 0.09

/** Frame round a strip of glass, and its upright bars. */
function strip(
  out: Part,
  f: Face,
  u0: number,
  u1: number,
  v0: number,
  v1: number,
  bars: readonly number[],
  turn: { left?: boolean; right?: boolean } = {},
) {
  const m = out.m,
    b = -SET - 0.03,
    d = -0.02
  f.block(m, u0, v1 - 0.07, u1, v1, b, d, DARK)
  f.block(m, u0, v0, u1, v0 + 0.07, b, d, DARK)
  for (const u of [...(turn.left ? [] : [u0 + 0.025]), ...bars, ...(turn.right ? [] : [u1 - 0.025])])
    f.block(m, u - 0.025, v0 + 0.07, u + 0.025, v1 - 0.07, b, d, DARK)
  m.face([f.at(u0, v0, -SET), f.at(u0, v0, 0), f.at(u1, v0, 0), f.at(u1, v0, -SET)].reverse(), CAP)
  m.face([f.at(u0, v1, 0), f.at(u0, v1, -SET), f.at(u1, v1, -SET), f.at(u1, v1, 0)].reverse(), JAMB)
}

export function westWing(out: Part, fine: boolean) {
  const m = out.m,
    win = windowPart(fine, undefined, undefined, undefined, 0.3, CALM),
    N = north(0),
    W = west(22.53),
    [v0, v1] = [zOf(14), zOf(22)],
    from = WA[0] - H,
    fold = 1.48, // how far the strip goes round the corner
    band: Hole = { u0: from, u1: 22.53, n0: 14, n1: 22 },
    side: Hole = { u0: 0, u1: fold, n0: 14, n1: 22 }
  const low = windowPart(fine, undefined, undefined, undefined, 0.3, GLOOM)
  wall(
    out,
    N,
    { u0: -0.17, u1: 22.53, holes: [...rows(out, N, WA, [4], low), ...rows(out, N, WA, [24, 34], win), band], open: true, foot: -0.6 },
    fine,
  )
  wall(out, W, { u0: 0, u1: 6.3, n0: 1, holes: [side], open: true, foot: -0.6 }, fine)
  const edges = [...WA.flatMap(a => [a - H, a + H]).slice(1), 22.53]
  // walls inside the walls: with the outer ones alone a thread of sunlight runs along their foot
  if (fine) for (const f of [north(0.35), west(22.2)]) f.panel(m, f.n[0] > 0.5 ? 0.35 : 0, -0.6, f.n[0] > 0.5 ? 6.2 : 22.2, 1.2, 0, DARK)
  if (fine) {
    strip(out, N, from, 22.53, v0, v1, edges.slice(0, -1), { right: true })
    strip(out, W, 0, fold, v0, v1, [], { left: true })
    N.block(m, 22.44, v0 + 0.07, 22.51, v1 - 0.07, -0.09, -0.02, DARK)
    // every other sheet can be opened and has a bar at a third of its height
    edges.forEach((e, i) => i % 2 || N.panel(m, (i ? edges[i - 1] : from) + 0.025, v0 + 0.83, e - 0.025, v0 + 0.875, -0.03, DARK))
    N.panel(out.clear, from, v0 + 0.05, 22.53 - SET, v1 - 0.05, -SET, 'plain')
    W.panel(out.clear, SET, v0 + 0.05, fold, v1 - 0.05, -SET, 'plain')
    // a frosted film covers the foot of the glass, with thin clear lines in its upper part
    for (const [a, b] of [
      [0.07, 0.345],
      [0.36, 0.465],
      [0.48, 0.565],
      [0.58, 0.645],
      [0.66, 0.73],
    ]) {
      N.panel(m, from + 0.07, v0 + a, 22.53 - SET, v0 + b, -SET - 0.012, FROST)
      W.panel(m, SET, v0 + a, fold - 0.07, v0 + b, -SET - 0.012, FROST)
    }
    corridor(out, [from, ...edges], v0, v1)
    for (const [f, a, b] of [
      [N, 7, 22.5],
      [W, 0, 6.3],
      [N, 0, 7],
    ] as const)
      out.stain('ledge', f, a, TOP - 1.9, b, TOP - 0.03, 0.75)
  } else {
    out.panes.add(N, from, v0, 22.53, v1, 0.02, { ...PANE, sashes: 11, fw: 0.05 }, 0.3)
    out.panes.add(W, 0, v0, fold, v1, 0.02, PANE, 0.3)
  }
  // the slots north and south of the box, and the box itself with its windows round both corners
  wall(out, south(6.3), { u0: -22.53, u1: -21.18, foot: -0.6 }, fine)
  wall(out, west(21.18), { u0: 6.3, u1: 7.56, foot: -0.6 }, fine)
  let [a, b] = corner(out, north(7.56), 23.93, west(23.93), 7.56, four, fine)
  const [c, d] = corner(out, west(23.93), 16.74, south(16.74), -23.93, four, fine)
  wall(out, north(7.56), { u0: 21.18, u1: 23.93, holes: a, n0: 1, open: true, foot: -0.6 }, fine)
  wall(out, west(23.93), { u0: 7.56, u1: 16.74, holes: [...b, ...c], n0: 1, open: true, foot: -0.6 }, fine)
  wall(out, south(16.74), { u0: -23.93, u1: -21.18, holes: d, n0: 1, open: true, foot: -0.6 }, fine)
  wall(out, west(21.18), { u0: 16.74, u1: 18.05, foot: -0.6 }, fine)
  // the bar along the yard
  const S = south(24.42),
    back = windowPart(fine)
  wall(out, north(18.05), { u0: 21.18, u1: 22.49, foot: -0.8 }, fine)
  wall(out, west(22.49), { u0: 18.05, u1: 24.42, foot: -1.2, n0: 1, open: true, long: 1.4 }, fine)
  wall(
    out,
    S,
    {
      u0: -22.49,
      u1: 0.31,
      foot: -1.2,
      open: true,
      long: 3,
      holes: rows(
        out,
        S,
        WA.map(q => q - 22.45),
        four,
        back,
      ),
    },
    fine,
  )
  wall(out, east(-0.31), { u0: -24.42, u1: -18.1, foot: -1.2 }, fine)
  roofs(out, fine, { side: 1 })
}

export function eastWing(out: Part, fine: boolean) {
  const m = out.m,
    win = windowPart(fine, undefined, undefined, undefined, 0.3, CALM),
    N = north(-2.22),
    E = east(-55.52),
    // the strip of glass begins 5 cm above a course: measured in the photo from the east
    [v0, v1] = [1.08, zOf(12)],
    stop = EA[5] + H, // from here the glass goes down to the pavement
    end = EA[6] + H,
    fold = 0.27
  const holes: Hole[] = [
    ...rows(out, N, EA, [14, 24, 34], win),
    { u0: -55.52, u1: stop, n0: 3, n1: 12 },
    { u0: stop, u1: end, n0: 0, n1: 12 },
  ]
  wall(out, N, { u0: -55.52, u1: -29, holes, open: true, foot: -1 }, fine)
  wall(out, E, { u0: -4.15, u1: 2.22, holes: [{ u0: fold, u1: 2.22, n0: 3, n1: 12 }], open: true, foot: -1.3 }, fine)
  for (const [f, a, b] of [
    [N, -55.52, stop],
    [E, fold, 2.22],
  ] as const)
    f.panel(m, a, zOf(3) - 0.02, b, v0, 0, { mat: 'concrete', tint: '#cbc5bd' })
  if (fine) {
    const bars = EA.flatMap(a => [a - H, a + H]).slice(0, 11)
    strip(out, N, -55.52, stop, v0, v1, bars.slice(0, -1), { left: true })
    strip(out, E, fold, 2.22, v0, v1, [], { right: true })
    N.block(m, -55.5, v0 + 0.07, -55.43, v1 - 0.07, -0.09, -0.02, DARK)
    N.panel(out.clear, -55.52 + SET, v0 + 0.05, stop, v1 - 0.05, -SET, 'plain')
    E.panel(out.clear, fold, v0 + 0.05, 2.22 - SET, v1 - 0.05, -SET, 'plain')
    // stair window and glass door beside the hall
    const g = -0.35, // threshold
      l = end - 1.7
    N.block(m, stop, v1 - 0.07, end, v1, -SET - 0.03, -0.02, DARK)
    for (const [u, w] of [
      [stop, 0.07],
      [l - 0.09, 0.09],
      [end - 0.12, 0.12],
    ])
      N.block(m, u, g, u + w, v1 - 0.07, -SET - 0.03, -0.02, DARK)
    N.block(m, stop + 0.07, g, l - 0.09, 0.02, -SET - 0.03, -0.02, DARK)
    N.block(m, stop + 0.07, v0 - 0.02, l - 0.09, v0 + 0.04, -SET - 0.03, -0.02, DARK)
    N.block(m, l, 2.52, end - 0.12, 2.68, -SET - 0.03, -0.02, DARK)
    N.block(m, l, g, l + 0.13, 2.52, -SET - 0.03, -0.03, DARK)
    N.block(m, end - 0.25, g, end - 0.12, 2.52, -SET - 0.03, -0.03, DARK)
    N.block(m, l + 0.13, g, end - 0.25, 0.08, -SET - 0.03, -0.03, DARK)
    N.block(m, l + 0.13, 2.4, end - 0.25, 2.52, -SET - 0.03, -0.03, DARK)
    tube(
      m,
      [N.at(l + 0.07, 0.74, -0.03), N.at(l + 0.07, 0.75, 0.05), N.at(l + 0.07, 1.11, 0.05), N.at(l + 0.07, 1.12, -0.03)],
      0.013,
      6,
      CAP,
    )
    N.panel(out.clear, stop, 0, end, v1, -SET - 0.005, 'plain')
    {
      west(stop).panel(m, -2.22, -0.6, -2.22 + SET, v0, 0, JAMB)
      east(end).panel(m, 2.22 - SET, -0.6, 2.22, v1, 0, JAMB)
    }
    // a blank plate of grey metal on the pier, two courses high
    N.block(m, end + 0.03, zOf(2) + 0.008, -29.05, zOf(4) - 0.008, 0, 0.012, { mat: 'paint', tint: '#827f83' })
    banquet(out, stop, end)
    for (const [f, a, b] of [
      [N, -55.5, -42],
      [N, -42, -29],
      [E, -4.1, 2.2],
    ] as const)
      out.stain('ledge', f, a, TOP - 1.7, b, TOP - 0.03, 0.6)
  } else {
    out.panes.add(N, -55.52, v0, stop, v1, 0.02, { ...PANE, sashes: 11, fw: 0.05 }, 0.3)
    out.panes.add(N, stop, 0, end, v1, 0.02, { ...PANE, sashes: 2 }, 0.3)
    out.panes.add(E, fold, v0, 2.22, v1, 0.02, PANE, 0.3)
  }
  link(out, fine)
  // the box to the lane beside the next house, and the bar along the yard
  wall(out, south(4.15), { u0: 53.16, u1: 55.52, n0: 34, foot: zOf(34), hit: false }, fine)
  const [a, b] = corner(out, south(16.81), 53.16, east(-53.16), -16.81, fine ? four : [], fine),
    slit = windowPart(fine, 0.9)
  wall(out, south(16.81), { u0: 51.8, u1: 53.16, holes: a.map(h => ({ ...h, u0: 51.8 })), foot: -1.4, open: true }, fine)
  wall(
    out,
    east(-53.16),
    { u0: -16.81, u1: -5.45, holes: [...b, ...rows(out, east(-53.16), [-11.6], fine ? four : [], slit, 0.9)], foot: -1.4 },
    fine,
  )
  wall(out, east(-51.8), { u0: -24.41, u1: -16.81, foot: -1.6 }, fine)
  const S = south(24.41)
  wall(
    out,
    S,
    {
      u0: 29,
      u1: 51.8,
      foot: -1.7,
      open: true,
      long: 3,
      holes: rows(
        out,
        S,
        [0, 1, 2, 3, 4, 5].map(i => 49.6 - 3.65 * i),
        four,
        windowPart(fine),
      ),
    },
    fine,
  )
  wall(out, west(-29), { u0: 18.1, u1: 24.41, foot: -1.6 }, fine)
  roofs(out, fine, { side: -1 })
}

/** A square post seen from the street: its front and both sides. */
function post(m: Mesh, x: number, y: number, half: number, deep: number, z0: number, z1: number) {
  north(y).panel(m, x - half, z0, x + half, z1, 0, WHITE)
  west(x + half).panel(m, y, z0, y + deep, z1, 0)
  east(x - half).panel(m, -y - deep, z0, -y, z1, 0)
}
/** What stands behind the glass is lit by the windows alone and takes on the green of the panes. Darker towards the back. */
const DIM = [0.62, 0.8, 0.72]
function dim(p: Part, k = 1): Part {
  const m = p.m
  for (let i = 0; i < m.verts; i++)
    for (const j of [0, 1, 2]) m.col[i * 4 + j] = 255 * ((m.col[i * 4 + j] / 255) ** 2.2 * DIM[j] * k) ** (1 / 2.2)
  return p
}
/** Shade for a room behind glass: a lid and a back wall a little outside of it. */
function hood(m: Mesh, x0: number, x1: number, y0: number, y1: number, z: number, v: number) {
  const [a, b, c, h] = [x0 - 0.1, x1 + 0.3, y1 + 0.22, v + 0.22]
  m.face(
    [
      [a, c, h],
      [b, c, h],
      [b, y0, h],
      [a, y0, h],
    ] as V3[],
    DARK,
  )
  north(c).panel(m, a, z, b, h, 0, DARK)
  south(c + 0.02).panel(m, -b, z, -a, h, 0, DARK)
}
/** The passage behind the strip of glass on the first floor: posts right behind the bars, a dark wall, the ceiling one sees from below. */
function corridor(out: Part, bars: readonly number[], v0: number, v1: number) {
  const r = new Part(),
    m = r.m,
    [x0, x1, y0, y1] = [bars[0] - 0.3, 22.4, 0.14, 2.9]
  for (const [i, u] of bars.entries()) post(m, Math.max(x0 + 0.12, Math.min(x1 - 0.25, u)), 0.42 + (i % 2) * 0.02, 0.105, 0.3, v0, v1)
  m.face(
    [
      [x0, y1, v1 - 0.03],
      [x1, y1, v1 - 0.03],
      [x1, y0, v1 - 0.03],
      [x0, y0, v1 - 0.03],
    ] as V3[],
    { mat: 'plaster', tint: '#a9b0aa' },
  )
  m.face(
    [
      [x0, y0, v0],
      [x1, y0, v0],
      [x1, y1, v0],
      [x0, y1, v0],
    ] as V3[],
    { mat: 'plaster', tint: '#6d6a62' },
  )
  north(y1).panel(m, x0, v0, x1, v1, 0, { mat: 'plaster', tint: '#7a7f7a' })
  west(x0).panel(m, y0, v0, y1, v1, 0, { mat: 'plaster', tint: '#8f958f' })
  // light doors and dark pictures along the wall
  for (let i = 0; i < 6; i++) {
    north(y1).panel(m, 3.1 + i * 3.63, v0, 4.05 + i * 3.63, v0 + 2.05, 0.02, { mat: 'paint', tint: i % 2 ? '#b0a48e' : '#9da39c' })
    north(y1).panel(m, 1.4 + i * 3.63, v0 + 1.1, 2.3 + i * 3.63, v0 + 1.75, 0.02, { mat: 'paint', tint: '#2f3334' })
  }
  out.put(dim(r, 0.8), [0, 0, 0])
  hood(out.m, x0, x1 - 0.4, y0, y1, v0, v1)
}

/** Glazed joint towards the next house: dark panels and glass by turns, a little back from the street. */
function link(out: Part, fine: boolean) {
  const m = out.m,
    f = north(-0.27),
    top = 10.96,
    [a, b] = [-58.81, -55.52]
  f.panel(m, a, -1.2, b, top, 0, DARK)
  const pink: Paint = { mat: 'metal', tint: '#59504f' }
  for (const [z0, z1, glass] of [
    [-0.8, 1.35, 0],
    [1.42, 3.5, 1],
    [3.6, 4.55, 0],
    [4.62, 6.6, 1],
    [6.7, 7.75, 0],
    [7.82, 9.8, 1],
    [9.9, 10.9, 0],
  ])
    if (glass) out.panes.add(f, a + 0.05, z0, b - 0.03, z1, 0.02, { ...PANE, sashes: 2 }, z0)
    else if (fine) f.panel(m, a + 0.05, z0, b - 0.03, z1, 0.03, pink)
  // the end of the brick wall next door belongs to this piece of the survey
  crate(m, -59.43, a, -1.75, 7.83, -1.2, top, BRICK)
  south(7.84).panel(m, -b - 0.78, -1.2, -a, top, 0, DARK)
  if (fine) out.panes.add(south(7.84), 54.9, 4.6, 58.7, 10.6, 0.02, { ...PANE, sashes: 2, transom: 0.5 }, 0.4)
  east(-54.74).panel(m, -7.84, -1.2, -5.45, top, 0, DARK)
  west(-54.74).panel(m, 6.02, -1.2, 7.84, top, 0, DARK)
  m.face(
    [
      [a, -0.27, top],
      [-53.16, -0.27, top],
      [-53.16, 7.84, top],
      [a, 7.84, top],
    ] as V3[],
    { mat: 'roof-flat', tint: '#6f7567' },
  )
  if (fine)
    for (const [x0, x1, y0, y1] of [
      [a, b, -0.27, 0],
      [a, -54.74, 7.6, 7.84],
    ])
      crate(m, x0, x1, y0, y1, top, top + 0.15, CAP)
}

/** The long room behind the strip of glass in the east wing: white columns, orange walls, a stair down to the door. */
function banquet(out: Part, stop: number, end: number) {
  const r = new Part(),
    m = r.m,
    [x0, x1] = [-55.3, end + 0.15],
    [y0, y1] = [-2.05, 3.3],
    z = 1.03,
    v = 3.8,
    s = -34.1, // where the stair begins
    q = (a: number, b: number, c: number, d: number, h: number, p: Paint, down = false) => {
      const l: V3[] = [
        [a, c, h],
        [b, c, h],
        [b, d, h],
        [a, d, h],
      ]
      m.face(down ? l.reverse() : l, p)
    }
  q(x0, s, y0, y1, z, FLOOR)
  q(s, x1, 0.6, y1, z, FLOOR)
  q(x0, x1, y0, y1, v, WHITE, true)
  north(y1).panel(m, x0, z, x1, v, 0, WHITE)
  west(x0).panel(m, y0, z, y1, v, 0, WHITE)
  east(x1).panel(m, -y1, -0.4, -y0, v, 0, WHITE)
  // one long orange wall with white pilasters, and a white post behind every bar of the glass
  north(y1).panel(m, -49.1, z, -34.4, z + 2.25, 0.04, ORANGE)
  north(y1).panel(m, -51.6, z, -50.4, z + 2.1, 0.04, { mat: 'paint', tint: '#5d6562' })
  for (const e of EA.slice(0, 6).flatMap(a => [a - H, a + H])) {
    post(m, e, -1.72, 0.105, 0.3, z, v)
    if (e > -49 && e < -34.2) post(m, e, 2.98, 0.13, 0.3, z, v)
  }
  // stair: eight steps towards the hall, a white wall behind it
  const n = 8,
    t = 0.3,
    low = -0.12,
    h = (z - low) / n
  for (let i = 0; i < n; i++) {
    const a = s + i * t,
      top = z - (i + 1) * h
    west(a).panel(m, y0, top, 0.6, top + h, 0, FLOOR)
    north(y0).panel(m, a, low - 0.3, i === n - 1 ? x1 : a + t, top, 0, FLOOR)
    q(a, i === n - 1 ? x1 : a + t, y0, 0.6, top, FLOOR)
  }
  north(0.6).panel(m, s, low, x1, z, 0, WHITE)
  for (const y of [-1.9, 0.5]) {
    tube(
      m,
      [
        [s - 0.1, y, z + 0.95],
        [s + n * t, y, low + 0.95],
        [s + n * t, y, low],
      ],
      0.022,
      5,
      { mat: 'metal', tint: '#9a9d9e' },
    )
    tube(
      m,
      [
        [s - 0.1, y, z],
        [s - 0.1, y, z + 0.95],
      ],
      0.022,
      5,
      { mat: 'metal', tint: '#9a9d9e' },
    )
  }
  // round lamps in the ceiling, high tables
  const disc = new Part(),
    ring = Array.from({ length: 10 }, (_, k): V3 => [Math.cos((k / 10) * 6.2832) * 0.2, Math.sin((k / 10) * 6.2832) * 0.2, 0])
  disc.m.face(ring.reverse(), { mat: 'glow', tint: '#fff4dc' })
  for (let i = 0; i < 11; i++) for (const y of [-0.6, 1.8]) r.put(disc, [-54.3 + i * 2.1, y, v - 0.012])
  const table = new Part()
  lathe(
    table.m,
    [0, 0, 0],
    [
      [0.3, 0],
      [0.12, 0.45],
      [0.16, 0.8],
      [0.36, 1.08],
      [0.36, 1.1],
      [0.01, 1.1],
    ],
    8,
    { mat: 'plaster', tint: '#e0dfda' },
  )
  for (const [x, y] of [
    [-51.8, 0.1],
    [-48.2, 0.6],
    [-44.7, 0],
    [-43.4, 1.9],
    [-40.6, 0.3],
    [-37.4, 0.4],
  ])
    r.put(table, [x, y, z])
  // an apron between the ceiling and the frame of the glass
  north(y0).panel(m, x0, v - 0.01, x1, v + 0.4, 0, WHITE)
  out.put(dim(shine(r, 0, 1), 0.34), [0, 0, 0])
  // behind the room a second skin, because the sun creeps in along the edges of a single one
  hood(out.m, x0, x1, y0, y1, -0.6, v)
}

/** Roofs with their white edges, the slots between the parts and the light well: the same plan on both sides, turned round. */
function roofs(out: Part, fine: boolean, o: { side: 1 | -1 }) {
  const m = out.m,
    base = { top: TOP, roof: ROOF }
  if (o.side > 0) {
    deck(m, { ...base, x: [-0.17, 22.53], y: [0, 6.3], par: [0.6, 0.45, 0.25, 0.55] }, fine)
    slot(1.16, 21.18, 6.3, 7.6)
    deck(m, { ...base, x: [-1.6, 23.93], y: [7.6, 16.74], par: [0, 0.4, 0, 0.55], holes: fine ? [[11.8, 18.6, 8.1, 16.3]] : [] }, fine)
    slot(1.16, 21.18, 16.74, 18.05)
    deck(m, { ...base, x: [-0.31, 22.49], y: [18.05, 24.42], par: [0.25, 0.45, 0.55, 0.55] }, fine)
    slot(-1.6, 1.16, 16.74, 18.1)
    if (!fine) return
    well(11.8, 18.6, 8.1, 16.3)
    for (const [a, b, c, d] of [
      [21.5, 23.93, 7.56, 8.1],
      [21.5, 23.93, 16.2, 16.74],
      [-1.6, 1.9, 7.68, 8.25],
    ])
      crate(m, a, b, c, d, ROOF, TOP, CAP)
    // the ducts and boxes above the stair
    tube(
      m,
      [
        [6, 10.6, 14.9],
        [3.2, 10.6, 14.9],
        [2.3, 11.4, 14.9],
        [2.2, 13.2, 14.7],
      ],
      0.28,
      8,
      CAP,
    )
    crate(m, -0.9, 0.3, 12.4, 13.6, ROOF, 15.5, CAP)
    crate(m, 0.6, 3.4, 12.2, 14.1, ROOF, 14.75, { mat: 'roof-flat', tint: '#8b8d84' }, { mat: 'roof-flat', tint: '#8b8d84' })
  } else {
    deck(m, { ...base, x: [-55.52, -29], y: [-2.22, 4.15], par: [0.65, 0.6, 0.25, 0.7] }, fine)
    slot(-51, -30.39, 4.15, 5.5)
    slot(-53.16, -51, 4.15, 5.5)
    deck(m, { ...base, x: [-53.16, -27.6], y: [5.5, 16.81], par: [0, 0.6, 0, 0.55], holes: fine ? [[-47.6, -40.8, 5.8, 16.3]] : [] }, fine)
    slot(-51.8, -29, 16.81, 18.1)
    deck(m, { ...base, x: [-51.8, -29], y: [18.1, 24.41], par: [0.25, 0.65, 0.65, 0.65] }, fine)
    slot(-29, -27.39, 16.81, 18.85)
    // the head of the lift stands three metres above the roof
    crate(m, -33.6, -27.5, 13.35, 17.2, ROOF - 0.4, 17.1, { mat: 'dressed', tint: '#c2bab0' }, CAP)
    if (!fine) return
    m.face(
      [
        [-32.8, 14.1, 17.115],
        [-28.3, 14.1, 17.115],
        [-28.3, 16.4, 17.115],
        [-32.8, 16.4, 17.115],
      ],
      { mat: 'roof-flat', tint: '#6f7567' },
    )
    well(-47.6, -40.8, 5.8, 16.3)
    for (const [a, b, c, d] of [
      [-53.16, -50.9, 5.45, 6.05],
      [-53.16, -49.6, 16.2, 16.81],
      [-31.3, -27.6, 5.45, 6.05],
    ])
      crate(m, a, b, c, d, ROOF, TOP, CAP)
    // cooler with six fans, a skylight, two ducts
    crate(m, -51.6, -45.4, 0.35, 2.8, ROOF + 0.35, 15.75, { mat: 'metal', tint: '#c9cccb' })
    for (let i = 0; i < 6; i++)
      lathe(
        m,
        [-50.35 + (i % 3) * 1.93, i < 3 ? 0.95 : 2.15, 15.75],
        [
          [0.34, 0],
          [0.34, 0.06],
          [0.05, 0.02],
        ],
        10,
        DARK,
      )
    crate(m, -54.5, -53, 1.7, 3.1, ROOF, 14.75, CAP, { mat: 'metal', tint: '#7f959e' })
    for (const x of [-41.6, -42.4]) crate(m, x - 0.25, x + 0.25, 17, 19.8, ROOF, 14.75, CAP)
  }
  function slot(x0: number, x1: number, y0: number, y1: number) {
    m.face(
      [
        [x0, y0, fine ? 13.9 : TOP - 0.3],
        [x1, y0, fine ? 13.9 : TOP - 0.3],
        [x1, y1, fine ? 13.9 : TOP - 0.3],
        [x0, y1, fine ? 13.9 : TOP - 0.3],
      ],
      { mat: 'roof-flat', tint: '#5c5d59' },
    )
    if (!fine) return
    // its walls
    south(y0).panel(m, -x1, 13.9, -x0, ROOF, 0, CAP)
    north(y1).panel(m, x0, 13.9, x1, TOP, 0, CAP)
  }
  /** An open shaft with a raised white rim; rooms look into it. */
  function well(x0: number, x1: number, y0: number, y1: number) {
    const w = 0.32,
      stone: Paint = { mat: 'dressed', tint: '#c2bab0', k: 0.55 },
      [a, b, c, d] = [x0 + w, x1 - w, y0 + w, y1 - w]
    for (const [e, f, g, h] of [
      [x0, x1, y0, c],
      [x0, x1, d, y1],
      [x0, a, c, d],
      [b, x1, c, d],
    ])
      crate(m, e, f, g, h, ROOF, TOP, CAP)
    south(c).panel(m, -b, 0, -a, ROOF, 0, stone)
    north(d).panel(m, a, 0, b, ROOF, 0, stone)
    west(a).panel(m, c, 0, d, ROOF, 0, stone)
    east(b).panel(m, -d, 0, -c, ROOF, 0, stone)
    m.face(
      [
        [a, c, 0],
        [b, c, 0],
        [b, d, 0],
        [a, d, 0],
      ],
      { ...GRAVEL, k: 0.5 },
    )
    for (const s of [14, 24, 34]) {
      for (const [f, u0, u1] of [
        [south(c), -b, -a],
        [north(d), a, b],
        [west(a), c, d],
        [east(b), -d, -c],
      ] as const)
        out.panes.add(f, u0 + 0.5, zOf(s), u1 - 0.5, zOf(s + 8), 0.02, { ...SPLITTED, sashes: Math.round((u1 - u0) / 1.7) }, s / 9)
    }
  }
}
