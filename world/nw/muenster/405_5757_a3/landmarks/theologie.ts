// The faculty of Protestant theology: a long curved house of dark clinker from the 1950s with white windows in pairs, wide eaves, a glass lobby
// between two walls of smooth stone, and a stair behind a deep slot in each short end. Openings were measured on a photo flattened onto the walls.
import { wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, mitres, prism, random, sweep, tube, type Random } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { ring } from './fassade.ts'
import { evergreen, YEW } from './immergruen.ts'

const BRICK: Paint = { mat: 'brick', tint: '#644641' },
  /** Bricks standing on end over every opening and below the eaves. */ UPRIGHT: Paint = { mat: 'brick', tint: '#5e423d', turn: true },
  CONCRETE: Paint = { mat: 'concrete', tint: '#a39c8f' },
  /** The long sides stand on darker plaster than the short ones. */ BASE: Paint = { mat: 'concrete', tint: '#7a7067' },
  SLAB: Paint = { mat: 'stone', tint: '#a29a8d' },
  JOINT: Paint = { mat: 'stone', tint: '#645e55' },
  ZINC: Paint = { mat: 'metal', tint: '#87908d' },
  BOARD: Paint = { mat: 'paint', tint: '#cfc9b8' },
  SOFFIT: Paint = { mat: 'plaster', tint: '#8f8574' },
  TILE: Paint = { mat: 'roof-tile', tint: '#534c49' },
  ALU: Paint = { mat: 'paint', tint: '#c6cbc8' },
  WHITE: Paint = { mat: 'paint', tint: '#dfe2de' },
  RAIL: Paint = { mat: 'paint', tint: '#33403c' },
  DARK: Paint = { mat: 'plain', tint: '#241f1d' },
  BRONZE: Paint = { mat: 'paint', tint: '#423e3a' }

// Walls from the land register outline in OpenStreetMap. Its bends were moved between two pairs of windows, by less than a hand's breadth.
const EAST: V2[] = [
    [138.99, 92.07],
    [140.18, 102.27],
    [140.64, 105.88],
    [141.3, 109.92],
    [142.03, 113.85],
    [142.86, 117.76],
    [145.46, 129.07],
    [147.06, 134.85],
    [148.27, 138.77],
    [150.58, 146.22],
    [153.93, 155.9],
  ],
  WEST: V2[] = [
    [139.57, 161.5],
    [136.25, 151.91],
    [133.8, 144.5],
    [131.97, 138.87],
    [130.41, 133.2],
    [129.65, 130.4],
    [128.01, 122.98],
    [126.54, 115.22],
    [125.86, 111.28],
    [125.25, 107.43],
    [124.64, 103.47],
    [123.46, 93.48],
  ],
  /** Where the slopes meet, from south to north: the middle between both walls, its ends from the aerial picture. */ RIDGE: V2[] = [
    [132.05, 99.3],
    [132.46, 103.19],
    [133, 107],
    [133.69, 111.24],
    [134.44, 115.36],
    [135.26, 119.48],
    [137.88, 130.93],
    [139.57, 137.02],
    [140.85, 141.06],
    [143.27, 148.63],
    [144.35, 152.4],
  ],
  /** Shallow stair tower on the garden side and its wider eaves. */ TOWER: V2[] = [
    [140.18, 102.27],
    [142.15, 102.04],
    [142.58, 105.64],
    [140.64, 105.88],
  ],
  TOWER_EAVES: V2[] = [
    [140.86, 101.68],
    [142.59, 101.48],
    [143.14, 106.08],
    [141.46, 106.29],
  ],
  /** Stairs that stand out towards Krummer Timpen, all under the same eaves. */ BAY: V2[] = [
    [131.97, 138.87],
    [131.34, 139.04],
    [129.79, 133.36],
    [130.41, 133.2],
  ],
  TOP = 13.22,
  TIP = 13.5,
  HIGH = 18,
  OVER = 0.74,
  /** Sill and height of the four rows. */ ROWS: V2[] = [
    [0.42, 1.11],
    [2.97, 2.05],
    [6.47, 2.07],
    [9.97, 2.08],
  ],
  WIDE = 1.08,
  /** Middle of a pair to the middle of each window. */ HALF = 0.755

const far = (a: V2, b: V2) => Math.hypot(b[0] - a[0], b[1] - a[1]),
  between = (a: V2, b: V2, k: number): V2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k],
  /** Running length at every corner. */ marks = (p: readonly V2[]) =>
    p.reduce<number[]>((l, q, i) => [...l, i ? l[i - 1] + far(p[i - 1], q) : 0], [])

type Look = Partial<WindowLook> & {
  /** Height of the bricks on end above it. */ upright?: number
  /** Height of the white metal sill, 0 for none. */ ledge?: number
}
const OFFICE: WindowLook = {
  w: 1,
  h: 1,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame: '#e4e6e1',
  fw: 0.07,
  deep: 0.1,
  arch: 0,
  room: 'office',
}

/** An opening whose bricks on end the wall draws itself: `lintel` is their outline on the wall. */
type Hole = Opening & { lintel?: Opening['ring'] }
/** Windows of one size are made once. The bricks on end lie in the plane of the wall, so the hole takes them in. */
function openings(fine: boolean) {
  const made = new Map<string, Part>()
  return (u: number, v: number, w: number, h: number, look: Look = {}): Hole => {
    const key = JSON.stringify([w, h, look]),
      up = look.upright ?? 0.24,
      past = up ? 0.12 : 0
    let part = made.get(key)
    if (!part) made.set(key, (part = casement(w, h, look, fine)))
    const corners: V2[] = [
      [-w / 2, 0],
      [w / 2, 0],
      [w / 2, h],
      ...(up
        ? ([
            [w / 2 + past, h],
            [w / 2 + past, h + up],
            [-w / 2 - past, h + up],
            [-w / 2 - past, h],
          ] as V2[])
        : []),
      [-w / 2, h],
    ]
    const on = (f: Face, a: number, b: number, list: V2[]) => list.map(q => f.at(a + q[0], b + q[1]))
    return {
      u,
      v,
      part,
      ring: (f, a, b) => on(f, a, b, corners),
      // the very same corners as the hole has, or daylight shows as a row of bright dots along the joint
      lintel: up
        ? (f, a, b) =>
            on(
              f,
              a,
              b,
              [6, 7, 2, 3, 4, 5].map(i => corners[i]),
            )
        : undefined,
    }
  }
}
function casement(w: number, h: number, o: Look, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    look = { ...OFFICE, ...o, w, h } as WindowLook,
    f = new Face([-w / 2, 0, 0], [0, -1, 0]),
    d = look.deep,
    sill = o.ledge ?? 0.06
  if (!fine) {
    p.panes.add(f, 0, 0, w, h, 0.03, { ...look, fw: look.fw * 1.4 }, 0.5)
    return p
  }
  m.paint(BRICK)
  m.face([f.at(0, 0, 0), f.at(0, 0, -d), f.at(0, h, -d), f.at(0, h, 0)])
  m.face([f.at(w, 0, -d), f.at(w, 0, 0), f.at(w, h, 0), f.at(w, h, -d)])
  m.face([f.at(0, h, -d), f.at(w, h, -d), f.at(w, h, 0), f.at(0, h, 0)])
  m.face([f.at(0, 0, 0), f.at(w, 0, 0), f.at(w, 0, -d), f.at(0, 0, -d)])
  p.panes.add(f, 0, 0, w, h, -d, look, ((w * 7.3 + h * 3.1) % 1) * 0.9)
  if (sill) {
    // a white metal sill lies in the opening and stands out by a finger's breadth
    f.block(m, 0, 0, w, sill, -d, 0.03, WHITE)
    p.stain('sill', f, -0.06, -0.85, w + 0.06, -0.01, 0.45)
  }
  return p
}

const o0 = (l: number[]) => Math.min(...l) + 0.12,
  o1 = (l: number[]) => Math.max(...l) - 0.12
/** Plain steel door in the garden tower. */
function leaf(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([-0.55, 0, 0], [0, -1, 0]),
    d = fine ? 0.14 : 0,
    GREY: Paint = { mat: 'paint', tint: '#6a706d' }
  if (fine) {
    m.paint(BRICK)
    m.face([f.at(0, 0, 0), f.at(0, 0, -d), f.at(0, 2.2, -d), f.at(0, 2.2, 0)])
    m.face([f.at(1.1, 0, -d), f.at(1.1, 0, 0), f.at(1.1, 2.2, 0), f.at(1.1, 2.2, -d)])
    m.face([f.at(0, 2.2, -d), f.at(1.1, 2.2, -d), f.at(1.1, 2.2, 0), f.at(0, 2.2, 0)])
    m.face([f.at(0, 0, 0), f.at(1.1, 0, 0), f.at(1.1, 0, -d), f.at(0, 0, -d)], CONCRETE)
    for (const [a, b, c, e] of [
      [0, 0, 0.07, 2.2],
      [1.03, 0, 1.1, 2.2],
      [0.07, 2.13, 1.03, 2.2],
    ])
      f.block(m, a, b, c, e, -d, -d + 0.05, { mat: 'paint', tint: '#565c59' })
    f.block(m, 0.93, 1.02, 0.96, 1.15, -d + 0.01, -d + 0.06, ZINC)
    f.block(m, 0.83, 1.09, 0.96, 1.115, -d + 0.06, -d + 0.08, ZINC)
  }
  f.panel(m, 0, 0, 1.1, 2.2, fine ? -d + 0.01 : 0.02, GREY)
  return p
}
/** A stretch of front from a to b with its base, the band of upright bricks below the eaves and a shadow line. */
function front(out: Part, a: V2, b: V2, list: Hole[], fine: boolean, base = 0.36, foot: Paint = BASE): Face {
  const f = wall(out, a, b, -1, fine ? TOP - 0.25 : TOP, BRICK, list, fine),
    L = far(a, b)
  if (fine) {
    f.panel(out.m, 0, TOP - 0.25, L, TOP + 0.02, 0, UPRIGHT)
    for (const o of list) if (o.lintel) out.m.face(o.lintel(f, o.u, o.v), UPRIGHT)
    // the base stops at doors, which begin below its top
    const gaps = list
      .filter(o => o.v < base)
      .map(o => o.ring(f, o.u, o.v).map(p => (p[0] - a[0]) * f.t[0] + (p[1] - a[1]) * f.t[1]))
      .map(us => [o0(us), o1(us)])
      .sort((p, q) => p[0] - q[0])
    let from = 0
    for (const [g0, g1] of [...gaps, [L, L]]) {
      if (g0 - from > 0.02) f.block(out.m, from, -1, g0, base, 0, 0.022, foot)
      from = g1
    }
    out.stain('damp', f, 0, -0.3, L, 0.7, 0.45, 0.03)
  }
  return f
}
/** A second skin behind a front that never sees the sun, out of sight inside the house. The shadow of a wall as thin as paper begins a hand's breadth
 *  behind it, so the sun from the far side would glitter in its joints and window reveals. `path` runs along the front with the outside to the right. */
function lining(m: Mesh, path: readonly V2[], deep: number, inset = deep + 0.1) {
  const o = mitres(path, false),
    n = path.length - 1,
    [low, high] = [-1.2, TOP + 0.3],
    back = path.map((p, i): V2 => [p[0] - o[i][0] * deep, p[1] - o[i][1] * deep]),
    first = between(back[0], back[1], inset / far(back[0], back[1])),
    last = between(back[n], back[n - 1], inset / far(back[n], back[n - 1])),
    line = [first, ...back.slice(1, n), last],
    up = (q: V2, z: number): V3 => [q[0], q[1], z],
    both = (ring: V3[]) => {
      m.face(ring)
      m.face([...ring].reverse())
    },
    /** Just behind the very corner. */ corner = (i: number, j: number): V2 => {
      const p = between(path[i], path[j], 0.03 / far(path[i], path[j]))
      return [p[0] - o[i][0] * 0.03, p[1] - o[i][1] * 0.03]
    },
    [a, b] = [corner(0, 1), corner(n, n - 1)]
  m.paint(SLAB)
  for (let i = 0; i < n; i++) m.face([up(line[i], low), up(line[i + 1], low), up(line[i + 1], high), up(line[i], high)])
  // both ends are closed from the corner of the house, and the top, for a sun that shines along the wall
  both([up(a, low), up(first, low), up(first, high), up(a, high)])
  both([up(last, low), up(b, low), up(b, high), up(last, high)])
  for (let i = 0; i < n; i++) {
    const [p, q] = [i ? path[i] : a, i < n - 1 ? path[i + 1] : b]
    both([up(p, high), up(q, high), up(line[i + 1], high), up(line[i], high)])
  }
}
/** Rain pipe: out of the gutter, back to the wall below the eaves, down, with collars and a stouter foot. */
function pipe(m: Mesh, f: Face, u: number) {
  const r = 0.1
  tube(
    m,
    [
      f.at(u, TIP - 0.1, OVER + 0.03),
      f.at(u, TOP - 0.06, OVER - 0.02),
      f.at(u, TOP - 0.5, r + 0.04),
      f.at(u, TOP - 0.72, r),
      f.at(u, 1.15, r),
    ],
    0.05,
    9,
    ZINC,
  )
  tube(m, [f.at(u, 1.2, r), f.at(u, -0.4, r)], 0.06, 9, { mat: 'metal', tint: '#7a8280' })
  for (const v of [1.12, 3.3, 5.75, 9.3, 12.3]) tube(m, [f.at(u, v, r), f.at(u, v + 0.09, r)], 0.064, 9, ZINC)
  for (const v of [2.4, 7.4, 11.2]) f.block(m, u - 0.07, v, u + 0.07, v + 0.03, 0, r + 0.055, ZINC)
}

/** Short end of the house with the stair: a slot as deep as an arm over the whole height, French windows with slabs and rails in it, slits beside it. */
function end(out: Part, a: V2, b: V2, mirror: boolean, make: ReturnType<typeof openings>, fine: boolean) {
  const m = out.m,
    L = far(a, b),
    at = (u: number) => (mirror ? L - u : u),
    p = (u: number) => between(a, b, u / L),
    [s0, s1] = [at(5.5), at(7.95)].sort((x, y) => x - y),
    HEAD = 12.28,
    DEEP = 0.46,
    slits = [4.05, 7.56, 11.07].flatMap(v => [2.3, 3.06].map((u): [number, number] => [at(u), v])),
    slit: Look = { fw: 0.045, deep: 0.13, room: 'dark', ledge: 0 },
    list = (u0: number, u1: number) => slits.filter(q => q[0] > u0 && q[0] < u1).map(([u, v]) => make(u - u0, v, 0.5, 1.02, slit))
  if (!fine) {
    const f = front(
      out,
      a,
      b,
      slits.map(([u, v]) => make(u, v, 0.5, 1.02, slit)),
      fine,
    )
    f.panel(m, s0, -1, s1, HEAD, 0.02, { mat: 'brick', tint: '#4b322d' })
    for (const v of [2.12, 5.52, 8.97]) out.on(f, make(0, 0, 2.25, 3.05, STAIR).part, (s0 + s1) / 2, v, 0.02)
    return
  }
  const left = front(out, a, p(s0), list(0, s0), fine, 0.42, CONCRETE)
  front(out, p(s1), b, list(s1, L), fine, 0.42, CONCRETE)
  const f = new Face(left.o, left.n)
  // over the slot: a beam of pale concrete, then brick up to the eaves
  f.panel(m, s0, HEAD + 0.62, s1, TOP + 0.02, 0, BRICK)
  f.block(m, s0, HEAD, s1, HEAD + 0.62, -DEEP, 0, CONCRETE)
  m.paint(BRICK)
  m.face([f.at(s0, -1, 0), f.at(s0, -1, -DEEP), f.at(s0, HEAD, -DEEP), f.at(s0, HEAD, 0)])
  m.face([f.at(s1, -1, -DEEP), f.at(s1, -1, 0), f.at(s1, HEAD, 0), f.at(s1, HEAD, -DEEP)])
  const g = new Face(f.at(0, 0, -DEEP), f.n),
    mid = (s0 + s1) / 2,
    doors = [2.12, 5.52, 8.97].map((v, i) => make(mid, v, 2.25, i === 2 ? 3.12 : 3.05, STAIR))
  m.face(
    [g.at(s0, -1), g.at(s1, -1), g.at(s1, HEAD), g.at(s0, HEAD)],
    BRICK,
    doors.map(d => d.ring(g, d.u, d.v)),
  )
  g.block(m, s0, -1, s1, 0.42, 0, 0.022, CONCRETE)
  const rail = new Part(),
    w = s1 - s0,
    r = new Face([-w / 2, 0, 0], [0, -1, 0])
  for (let i = 0; i <= 20; i++)
    r.block(rail.m, 0.05 + (i * (w - 0.1)) / 20 - 0.007, 0.06, 0.05 + (i * (w - 0.1)) / 20 + 0.007, 0.9, -0.007, 0.007, RAIL)
  for (const v of [0.05, 0.88]) r.block(rail.m, 0, v, w, v + 0.035, -0.02, 0.02, RAIL)
  for (const [i, d] of doors.entries()) {
    out.on(g, d.part, d.u, d.v)
    g.block(m, s0, d.v - (i ? 0.26 : 0.12), s1, d.v - 0.01, 0, 0.24, CONCRETE)
    m.face(
      [
        g.at(s0, d.v - (i ? 0.26 : 0.12), 0.24),
        g.at(s0, d.v - (i ? 0.26 : 0.12), 0),
        g.at(s1, d.v - (i ? 0.26 : 0.12), 0),
        g.at(s1, d.v - (i ? 0.26 : 0.12), 0.24),
      ],
      CONCRETE,
    )
    out.on(g, rail, mid, d.v, 0.2)
  }
  // little air grille of open joints
  const v0 = 4.6,
    u0 = at(1.33)
  for (let i = 0; i < 6; i++) f.panel(m, u0 - 0.08, v0 + i * 0.083, u0 + 0.08, v0 + i * 0.083 + 0.035, 0.012, DARK)
}
const STAIR: Look = { sashes: 4, transom: 0.84, fw: 0.06, deep: 0.05, room: 'hall', upright: 0, ledge: 0.09 }

/** Posts and rails with clear glass between them on the plane of a Face. Rails are [bottom, top]. */
function glazing(p: Part, f: Face, u0: number, u1: number, v0: number, v1: number, posts: readonly V2[], rails: readonly V2[]) {
  for (const [a, b] of posts) f.block(p.m, a, v0, b, v1, -0.04, 0.04, ALU)
  for (const [a, b] of rails) f.block(p.m, u0, a, u1, b, -0.036, 0.036, ALU)
  // the backs of the bars are seen through the glass
  const back = new Face(f.at(0, 0), [-f.n[0], -f.n[1], 0])
  for (const [a, b] of posts) back.panel(p.m, -b, v0, -a, v1, 0.04, ALU)
  for (const [a, b] of rails) back.panel(p.m, -u1, a, -u0, b, 0.036, ALU)
  f.panel(p.clear, u0, v0, u1, v1, 0, 'plain')
}

/** The lobby: x along its front, y into the garden house, z = 0 its floor. Two walls of big smooth slabs carry the roof, all between them is glass. */
function lobby(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    X = 2.735,
    T = 0.35,
    BACK = 8.84,
    GLASS = 1.2,
    /** Just above the highest ground under it. */ FLOOR = 0.15,
    ROOF: Paint = { mat: 'roof-flat', tint: '#8a8883' }
  for (const s of [-1, 1]) box(out.hit, [s * (X - T / 2), 0.7, -1], T, 1.4, 6)
  box(out.hit, [0, (GLASS + BACK) / 2, -1], 2 * X, BACK - GLASS, 6.6)
  box(out.hit, [0, 0.55, -1], 2 * X, 1.3, 1 + FLOOR)
  // roof: stone beam, cream board, zinc edge
  box(m, [0, BACK / 2 - 0.1, 5.36], 2 * X + 0.7, BACK + 0.5, 0.12, 0, BOARD, true)
  box(m, [0, BACK / 2 - 0.1, 5.48], 2 * X + 0.8, BACK + 0.6, 0.13, 0, ZINC, true)
  box(m, [0, BACK / 2 - 0.1, 5.61], 2 * X + 0.6, BACK + 0.4, 0.03, 0, ROOF)
  if (!fine) {
    for (const s of [-1, 1]) box(m, [s * (X - T / 2), 0.7, -1], T, 1.4, 6.4, 0, SLAB)
    const look: WindowLook = { ...OFFICE, sashes: 4, transom: 0.5, frame: '#c6cbc8', room: 'hall' }
    out.panes.add(new Face([-X, GLASS, 0], [0, -1, 0]), 0, 0, 2 * X, 5.36, 0, look, 0.4)
    out.panes.add(new Face([X - 0.1, 0, 0], [1, 0, 0]), 1.4, 0, BACK, 5.36, 0, look, 0.4)
    out.panes.add(new Face([0.1 - X, 0, 0], [-1, 0, 0]), -BACK, 0, -1.4, 5.36, 0, look, 0.4)
    return out
  }
  m.wear = 0.8
  // slabs one above the other, each a little apart, over a dark core that shows as the joint
  const COURSE = 0.965
  for (const s of [-1, 1]) {
    const x = s * (X - T / 2)
    box(m, [x, 0.7, -1], T - 0.016, 1.384, 6.36, 0, JOINT)
    for (let i = -1; i < 5; i++) {
      const z = 0.045 + i * COURSE,
        tint = ['#a29a8d', '#9f978a', '#a79f92', '#9c9488'][(i + 4 + (s > 0 ? 1 : 0)) % 4]
      box(m, [x, 0.7, z], T, 1.4, i === 4 ? 4.862 - z : COURSE - 0.007, 0, { mat: 'stone', tint })
    }
    // beam over the glass at the sides
    box(m, [x, (0.36 + BACK) / 2, 4.87], T, BACK - 0.36, 0.49, 0, SLAB, true)
    box(m, [s * (X - 0.12), (1.4 + BACK) / 2, -1], 0.2, BACK - 1.4, 1.1, 0, CONCRETE)
  }
  for (const [a, b] of [
    [-X, -0.912],
    [-0.905, 0.905],
    [0.912, X],
  ])
    box(m, [(a + b) / 2, 0.18, 4.87], b - a, 0.36, 0.49, 0, SLAB, true)
  box(m, [0, GLASS, 4.75], 2 * (X - T), 0.2, 0.61, 0, SLAB, true)
  m.wear = 0.5
  const under = (y0: number, y1: number, z: number, p: Paint) =>
    m.face(
      [
        [T - X, y0, z],
        [T - X, y1, z],
        [X - T, y1, z],
        [X - T, y0, z],
      ],
      p,
    )
  under(0.36, GLASS - 0.1, 4.9, { mat: 'plaster', tint: '#a39c90' })
  under(GLASS + 0.1, BACK, 5.14, { mat: 'plaster', tint: '#d9d5ca' })
  // floor of dark slabs, a stone step in front
  m.face(
    [
      [-X + 0.05, 0.02, FLOOR],
      [X - 0.05, 0.02, FLOOR],
      [X - 0.05, BACK, FLOOR],
      [-X + 0.05, BACK, FLOOR],
    ],
    { mat: 'dressed', tint: '#7d7469' },
  )
  box(m, [0, -0.14, -0.7], 2 * X - 0.9, 0.34, 0.7 + FLOOR - 0.005, 0, { mat: 'stone', tint: '#928b80' })
  const f = new Face([0, GLASS, 0], [0, -1, 0]),
    e = X - T
  glazing(
    out,
    f,
    -e,
    e,
    FLOOR,
    4.75,
    [
      [-e, 0.06 - e],
      [-1.2, -1.08],
      [1.08, 1.2],
      [e - 0.06, e],
    ],
    [
      [2.42, 2.48],
      [2.52, 2.58],
      [3.24, 3.29],
      [4.69, 4.75],
    ],
  )
  for (const s of [-1, 1]) f.block(m, Math.min(s * 1.2, s * e), FLOOR, Math.max(s * 1.2, s * e), FLOOR + 0.055, -0.036, 0.036, ALU)
  // double door with dark frames and long pulls
  for (const s of [-1, 1]) {
    const x = (a: number, b: number): [number, number] => (s > 0 ? [a, b] : [-b, -a])
    for (const [a, b, c, d] of [
      [0.012, 0.11, FLOOR + 0.01, 2.41],
      [0.985, 1.08, FLOOR + 0.01, 2.41],
      [0.11, 0.985, FLOOR + 0.01, 0.28],
      [0.11, 0.985, 2.29, 2.41],
    ] as const) {
      const [l, r] = x(a, b)
      f.block(m, l, c, r, d, -0.03, 0.03, BRONZE)
      new Face([0, GLASS, 0], [0, 1, 0]).panel(m, -r, c, -l, d, 0.03, BRONZE)
    }
    const [l, r] = x(0.045, 0.075)
    f.block(m, l, 0.55, r, 1.75, 0.07, 0.1, WHITE)
    for (const v of [0.62, 1.66]) f.block(m, l, v, r, v + 0.03, 0.03, 0.07, WHITE)
  }
  // both sides: a narrow pane and a wide one in turn
  for (const s of [-1, 1]) {
    const g = new Face([s * (X - 0.1), 0, 0], [s, 0, 0]),
      u = (a: number, b: number): V2 => (s > 0 ? [a, b] : [-b, -a]),
      posts: V2[] = []
    for (let y = 1.4; y < BACK - 0.3; y += 2.22) posts.push(u(y, y + 0.055), u(y + 0.4, y + 0.45), u(y + 2.13, y + 2.18))
    posts.push(u(BACK - 0.06, BACK))
    const [u0, u1] = u(1.4, BACK)
    glazing(
      out,
      g,
      u0,
      u1,
      0.1,
      4.87,
      posts.filter(q => Math.abs(q[0]) < BACK && Math.abs(q[1]) <= BACK),
      [
        [0.1, 0.155],
        [0.92, 0.97],
        [2.42, 2.48],
        [2.52, 2.58],
        [3.24, 3.29],
        [4.81, 4.87],
      ],
    )
    // radiators stand behind the glass
    for (const y of [2.1, 4.35]) {
      const x = s * (X - 0.42)
      box(m, [x, y + 0.75, 0.14], 0.1, 1.5, 0.72, 0, WHITE)
      for (let i = 0; i < 12; i++) box(m, [x, y + 0.08 + i * 0.122, 0.13], 0.13, 0.05, 0.74, 0, WHITE)
    }
  }
  for (const x of [-1.2, 1.2])
    for (const y of [2.6, 4.9, 7.2])
      lathe(
        m,
        [x, y, 5.1],
        [
          [0, 0],
          [0.16, 0],
          [0.17, 0.04],
        ],
        14,
        'glow',
      )
  // brass plate, bell and post box on the inner side of the left wall
  const inner = new Face([T - X, 0, 0], [1, 0, 0])
  inner.block(m, 0.2, 1.42, 1.08, 1.79, 0, 0.02, { mat: 'metal', tint: '#a9803a' })
  inner.block(m, 0.7, 1.24, 0.78, 1.32, 0, 0.02, BRONZE)
  const grey: Paint = { mat: 'paint', tint: '#767c7a' }
  box(m, [T - X + 0.2, 0.62, FLOOR], 0.32, 0.42, 0.7, 0, grey)
  const [l0, l1] = [T - X + 0.02, T - X + 0.4]
  m.paint(grey)
  m.face([
    [l1, 0.88, 0.8],
    [l0, 0.88, 0.8],
    [l0, 0.62, 0.99],
    [l1, 0.62, 0.99],
  ])
  m.face([
    [l0, 0.36, 0.8],
    [l1, 0.36, 0.8],
    [l1, 0.62, 0.99],
    [l0, 0.62, 0.99],
  ])
  m.face([
    [l1, 0.36, 0.8],
    [l1, 0.88, 0.8],
    [l1, 0.62, 0.99],
  ])
  // brackets on the edge of the roof
  for (let i = 0; i < 9; i++) box(m, [-2.8 + i * 0.7, -0.36, 5.61], 0.14, 0.05, 0.045, 0, BRONZE)
  // stone tubs on white bases
  for (const [x, y] of [
    [-2.35, -0.62],
    [2.35, -0.62],
  ]) {
    lathe(
      m,
      [x, y, -0.34],
      [
        [0.31, 0],
        [0.31, 0.36],
        [0, 0.36],
      ],
      18,
      { mat: 'paint', tint: '#c9cac4' },
    )
    lathe(
      m,
      [x, y, 0.02],
      [
        [0.29, 0],
        [0.33, 0.12],
        [0.39, 0.33],
        [0.44, 0.37],
        [0.44, 0.43],
        [0.38, 0.43],
        [0.36, 0.36],
        [0, 0.38],
      ],
      18,
      { mat: 'concrete', tint: '#958e81' },
    )
    lathe(
      m,
      [x, y, 0.385],
      [
        [0.365, 0],
        [0, 0.03],
      ],
      14,
      'soil',
    )
    box(out.hit, [x, y, -0.4], 0.7, 0.7, 0.85)
  }
  for (const [text, y] of [
    ['13', 0.42],
    ['17', 0.74],
  ] as const)
    out.signs.push({ text, at: [X + 0.012, y, 1.78], bearing: 90, w: 0.17, h: 0.13, kind: 'letters', fg: '#3b3a36' })
  return out
}

/** Slopes between the eaves and the ridge. Every plane has its own straight rows of tiles, and what bends in the ridge belongs to the plane it lies on. */
function roof(out: Part, eave: readonly V3[], fine: boolean) {
  const m = out.m,
    n = EAST.length,
    run = marks(RIDGE),
    onto = (p: V2) => {
      // running length of the point of the ridge nearest to p
      let best = 1e9,
        s = 0
      for (let i = 0; i + 1 < RIDGE.length; i++) {
        const [a, b] = [RIDGE[i], RIDGE[i + 1]],
          l = far(a, b),
          k = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (l * l))),
          d = far(p, between(a, b, k))
        if (d < best) [best, s] = [d, run[i] + k * l]
      }
      return s
    },
    top = (s: number): V3 => {
      let i = 0
      while (i + 2 < run.length && run[i + 1] < s) i++
      const q = between(RIDGE[i], RIDGE[i + 1], (s - run[i]) / (run[i + 1] - run[i]))
      return [q[0], q[1], HIGH]
    },
    last = run[run.length - 1],
    slope = (list: readonly V3[], from: number, to: number) => {
      const s = list.map((p, i) => (i === 0 ? from : i === list.length - 1 ? to : onto([p[0], p[1]])))
      for (let i = 0; i + 1 < list.length; i++) {
        const lo = Math.min(s[i], s[i + 1]) + 0.05,
          hi = Math.max(s[i], s[i + 1]) - 0.05,
          bends = run.filter(r => r > lo && r < hi)
        if (s[i + 1] > s[i]) bends.reverse()
        m.face([list[i], list[i + 1], top(s[i + 1]), ...bends.map(top), top(s[i])], TILE)
      }
    }
  slope(eave.slice(0, n), 0, last)
  slope(eave.slice(n), last, 0)
  const [se, ne, nw, sw] = [eave[0], eave[n - 1], eave[n], eave[eave.length - 1]]
  m.face([ne, nw, top(last)], TILE)
  m.face([sw, se, top(0)], TILE)
  // the stair tower on the garden side has a small hipped roof that runs into the slope
  const [a, b, c, d] = TOWER_EAVES.map((q): V3 => [q[0], q[1], TIP]),
    r0: V3 = [139.83, 104.15, 14.2],
    r1: V3 = [141.62, 103.92, 14.2]
  m.face([a, b, r1, r0], TILE)
  m.face([b, c, r1], TILE)
  m.face([c, d, r0, r1], TILE)
  if (!fine) return
  const cap = (p: readonly V3[], r = 0.1) => tube(m, p, r, 8, { mat: 'roof-tile', tint: '#4a4441' })
  cap([...RIDGE.map((q): V3 => [q[0], q[1], HIGH + 0.02])], 0.12)
  for (const [p, q] of [
    [se, top(0)],
    [sw, top(0)],
    [ne, top(last)],
    [nw, top(last)],
    [b, r1],
    [c, r1],
    [r0, r1],
  ])
    cap([p, q])

  // Roof lights where the aerial picture shows them: thirteen to the garden, ten to Krummer Timpen, two over the street.
  const light = (rise: number) => {
      const p = new Part(),
        s = Math.atan(rise),
        f = new Face([0, 0, 0], [0, -Math.sin(s), Math.cos(s)])
      f.block(p.m, -0.62, -0.78, 0.62, 0.78, -0.03, 0.025, ZINC)
      f.block(p.m, -0.5, -0.68, 0.5, 0.7, 0, 0.1, { mat: 'metal', tint: '#b9bdbb' })
      f.panel(p.m, -0.41, -0.57, 0.41, 0.6, 0.106, { mat: 'metal', tint: '#7f929f' })
      f.block(p.m, -0.47, 0.6, 0.47, 0.7, 0.1, 0.13, { mat: 'metal', tint: '#777d7c' })
      return p
    },
    steep = [light((HIGH - TIP) / 8.4), light((HIGH - TIP) / 7.48)],
    /** Puts a thing on the slope above the eaves from a to b. */ on = (
      p: Part,
      x: number,
      y: number,
      a: V3,
      b: V3,
      run: number,
      lift = 0,
    ) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        t: V2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
        d = (x - a[0]) * -t[1] + (y - a[1]) * t[0]
      out.put(p, [x, y, TIP + (d * (HIGH - TIP)) / run + lift], Math.atan2(t[1], t[0]))
    },
    place = (list: readonly V3[], spots: readonly V2[], p: Part, run: number, lift = 0) => {
      for (const [x, y] of spots) {
        let k = 0,
          best = 1e9
        for (let i = 0; i + 1 < list.length; i++) {
          const q = (list[i][0] + list[i + 1][0]) / 2,
            w = (list[i][1] + list[i + 1][1]) / 2,
            e = Math.hypot(list[i + 1][0] - list[i][0], list[i + 1][1] - list[i][1]),
            d = Math.hypot(q - x, w - y) - e / 2
          if (d < best) [best, k] = [d, i]
        }
        on(p, x, y, list[k], list[k + 1], run, lift)
      }
    }
  const garden = eave.slice(0, n),
    lane = eave.slice(n)
  place(
    garden,
    [
      [151.05, 151.5],
      [150, 148.4],
      [148.7, 144.6],
      [147.5, 140.8],
      [146.4, 137.1],
      [144.9, 132.3],
      [143.8, 127.6],
      [142.9, 123.6],
      [142.1, 119.8],
      [141.2, 116.1],
      [140.4, 112.2],
      [139.8, 108.3],
      [138.9, 104.1],
    ],
    steep[0],
    8.4,
  )
  place(
    lane,
    [
      [138.7, 156],
      [137.7, 152.9],
      [136.3, 149.1],
      [135, 144.9],
      [133.7, 140.9],
      [132.3, 136],
      [130.9, 130.6],
      [130.1, 126.7],
      [129, 122.4],
      [128.2, 118.3],
    ],
    steep[0],
    8.4,
  )
  for (const [x, y] of [
    [144.65, 158.4],
    [148.15, 157.1],
  ])
    on(steep[1], x, y, ne, nw, 7.48)
  // metal air outlets, small vent pipes and the chimney
  const cowl = new Part(),
    vent = new Part()
  box(cowl.m, [0, 0, -0.4], 0.38, 0.38, 0.95, 0, { mat: 'paint', tint: '#8c9290' })
  box(cowl.m, [0, 0, 0.55], 0.54, 0.54, 0.22, 0, { mat: 'paint', tint: '#989e9c' }, true)
  tube(
    vent.m,
    [
      [0, 0, -0.2],
      [0, 0, 0.42],
    ],
    0.06,
    8,
    ZINC,
    true,
  )
  place(
    garden,
    [
      [142.35, 137.8],
      [145.35, 135.9],
    ],
    cowl,
    8.4,
  )
  place(
    lane,
    [
      [133.6, 122.6],
      [141.9, 152.1],
    ],
    vent,
    8.4,
  )
  place(
    garden,
    [
      [138.2, 100.1],
      [143.1, 148.4],
      [137.4, 117.6],
    ],
    vent,
    8.4,
  )
  box(m, [133.1, 101.4, 16.6], 1.15, 1.7, 1.95, 0.12, { mat: 'brick', tint: '#5f4038' })
  box(m, [133.1, 101.4, 18.55], 1.32, 1.88, 0.12, 0.12, CONCRETE, true)
  for (const y of [100.95, 101.85]) box(m, [133.1 + (101.4 - y) * 0.12, y, 18.67], 0.42, 0.42, 0.16, 0.12, DARK)
}

/** The two great yews on the lawn stand on a clipped skirt of their own shoots. Two smaller ones by the house, rhododendrons along the wall.
 *  Places and heights are from the surface model, the aerial picture and the photo. */
const NEEDLES = ['#3f4d36', '#45543a', '#4b5a3f', '#394832', '#556345']
function garden(out: Part, fine: boolean) {
  const m = out.m
  const skirt = new Part()
  evergreen(
    skirt.m,
    {
      ...YEW,
      tints: NEEDLES,
      at: [0, 0, 0],
      side: [
        [2.33, -0.3],
        [2.43, 0.6],
        [2.48, 1.65],
        [2.3, 2.25],
        [1.95, 2.45],
        [1.3, 2.25],
        [0, 2.2],
      ],
      rough: 0.045,
      net: [11, 34],
      boughs: { n: 0, long: 0, thick: 0, reach: 0, many: 82, spray: 0.15, grow: 1, from: 0, inner: 0.85 },
      seed: 'skirt',
    },
    fine,
  )
  prism(
    skirt.hit,
    Array.from({ length: 10 }, (_, i): V2 => [Math.cos(i * 0.62832) * 2.3, Math.sin(i * 0.62832) * 2.3]),
    -0.3,
    2.4,
  )
  out.put(skirt, [160.4, 124.1, -0.16])
  out.put(skirt, [167, 143.7, -0.18], 2)
  // the crowns hang over the path, high enough to walk under
  const FREE = { ...YEW, rough: 0.09, tints: NEEDLES }
  evergreen(
    m,
    {
      ...FREE,
      at: [160.4, 124.1, -0.16],
      side: [
        [0.3, 2.1],
        [1.5, 2.2],
        [2.3, 3],
        [3.4, 3.25],
        [3.95, 3.8],
        [4.05, 4.7],
        [3.75, 5.9],
        [3.05, 7.2],
        [2.15, 8.4],
        [1.25, 9.3],
        [0.55, 9.7],
        [0.05, 9.8],
      ],
      net: [14, 26],
      boughs: { n: 135, long: 2.5, thick: 0.82, reach: 0.95, many: 72, spray: 0.21, grow: 2.3, low: 2.5, from: 0.17 },
      seed: 'yew1',
    },
    fine,
  )
  evergreen(
    m,
    {
      ...FREE,
      at: [167, 143.7, -0.18],
      side: [
        [0.3, 2.1],
        [1.5, 2.2],
        [2.1, 2.9],
        [2.7, 3.1],
        [3, 3.6],
        [2.95, 4.4],
        [2.4, 5.6],
        [1.7, 6.8],
        [1.05, 7.8],
        [0.5, 8.3],
        [0.05, 8.4],
      ],
      net: [14, 22],
      boughs: { n: 108, long: 2.1, thick: 0.72, reach: 0.8, many: 72, spray: 0.21, grow: 2.2, low: 2.5, from: 0.19 },
      seed: 'yew2',
    },
    fine,
  )
  // two slimmer ones by the house
  evergreen(
    m,
    {
      ...FREE,
      at: [154.7, 141.2, -0.05],
      side: [
        [0.2, -0.2],
        [1.7, 0],
        [2.1, 1.3],
        [2.15, 2.8],
        [1.8, 4.4],
        [1.2, 6.1],
        [0.55, 6.9],
        [0.05, 7.25],
      ],
      net: [12, 16],
      boughs: { n: 105, long: 1.6, thick: 0.62, reach: 0.55, many: 78, spray: 0.165, grow: 2, from: 0.16 },
      seed: 'yew3',
    },
    fine,
  )
  evergreen(
    m,
    {
      ...FREE,
      at: [152.6, 145.4, -0.04],
      side: [
        [0.2, -0.2],
        [1.1, 0],
        [1.3, 1.3],
        [1.3, 3.1],
        [1.1, 5],
        [0.75, 6.8],
        [0.35, 7.55],
        [0.05, 7.8],
      ],
      net: [12, 16],
      boughs: { n: 92, long: 1.6, thick: 0.57, reach: 0.55, many: 78, spray: 0.165, grow: 2, from: 0.14 },
      seed: 'yew4',
    },
    fine,
  )
  for (const [x, y] of [
    [154.6, 141.1],
    [152.5, 145.4],
  ])
    box(out.hit, [x, y, -0.4], 2.4, 2.4, 2.8)
  // The dark bushes of the recipe grow over these mounds, which close the gaps between their leaves and hide their trunks.
  const MOUND = { ...YEW, rough: 0.07, net: [6, 11] as V2, tufts: 0, tints: ['#3d5031'] }
  for (const [i, [x, y, r, h]] of [
    [146.9, 126.1, 1.15, 1.95],
    [146.3, 123.1, 1.25, 2.1],
    [145.7, 120.2, 1.2, 2],
    [145.1, 117.4, 1.1, 1.75],
    [144.7, 114.9, 0.8, 1.3],
  ].entries())
    evergreen(
      m,
      {
        ...MOUND,
        at: [x, y, -0.02],
        long: 1.35,
        side: [
          [r * 0.8, -0.2],
          [r * 1.02, h * 0.25],
          [r * 1.05, h * 0.5],
          [r * 0.9, h * 0.78],
          [r * 0.5, h * 0.96],
          [0, h],
        ],
        seed: `rhododendron${i}`,
      },
      fine,
    )
  prism(
    out.hit,
    [
      [148.2, 127.6],
      [145.7, 127.8],
      [142.9, 113.4],
      [145.8, 113.4],
    ],
    -0.2,
    1.7,
  )
}

const blend = (a: string, b: string, k: number) =>
    '#' +
    [1, 3, 5]
      .map(i => {
        const [p, q] = [parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16)]
        return Math.round(p + (q - p) * Math.max(0, Math.min(1, k)))
          .toString(16)
          .padStart(2, '0')
      })
      .join(''),
  /** Soft hills between 0 and 1. */ hills = (s: number, y: number) =>
    0.5 + 0.2 * Math.sin(s * 1.31 + 0.7 + y * 3) + 0.17 * Math.sin(s * 2.83 + 2.1 - y * 5) + 0.13 * Math.sin(s * 6.1 + y * 11 + 4)
/** The top of a slab: a green film in patches on the stone, along the edge to the street small cushions of moss, and pale spots of lichen. As on the
 *  photo the moss keeps to the edge and to the joints, a hand wide at most, and what lies between the cushions is stained by it. `s` counts along the wall. */
function overgrown(m: Mesh, x: number, e: number, at: (x: number, y: number, up: number) => V3, tint: string, s: number, r: Random) {
  const rows = [-e, 0.045 - e, 0.1 - e, 0.17 - e, 0.05, e],
    cols = 11,
    first = m.verts,
    wide = (px: number) => Math.max(0, hills(s + px, 0) - 0.52) * 0.48,
    [a, b] = [at(-x, 0, 0), at(x, 0, 0)],
    n: V3 = [(a[2] - b[2]) / (2 * x), 0, 1]
  for (const y of rows)
    for (let i = 0; i <= cols; i++) {
      const px = -x + (2 * x * i) / cols,
        film = hills((s + px) * 1.7 + 9, y) * 1.5 - 0.35,
        moss = (wide(px) - (y + e)) / 0.06 + 0.45,
        end = i % cols ? 0 : 0.25
      m.paint({
        mat: 'concrete',
        tint: blend(blend(tint, '#6a7048', film * 0.75), '#3f4022', Math.min(0.85, moss) * Math.min(1, wide(px) / 0.03) + end),
      })
      const p = at(px, y, 0)
      m.vert(...p, ...n, s + px, y, r.range(0.93, 1.05))
    }
  for (let j = 0; j + 1 < rows.length; j++)
    for (let i = 0; i < cols; i++) {
      const k = first + j * (cols + 1) + i
      m.tri(k, k + 1, k + cols + 1)
      m.tri(k + 1, k + cols + 2, k + cols + 1)
    }
  /** A little dome of moss, or a flat crust. */
  const cushion = (px: number, py: number, R: number, high: number, p: Paint) => {
    m.paint(p)
    const c = m.verts,
      N = R < 0.012 ? 6 : 8,
      // the same few directions and places in the picture for all, so that the file stays small
      [turn, u] = [r() < 0.5 ? 0 : 0.5, Math.floor(r() * 5) * 0.09]
    m.vert(...at(px, py, high), 0, 0, 1, u, u, 1.1)
    for (let i = 0; i < N; i++) {
      const g = ((i + turn) / N) * Math.PI * 2,
        q = R * r.range(0.72, 1.2),
        rim = at(Math.max(-x, Math.min(x, px + Math.cos(g) * q)), Math.max(-e - 0.006, Math.min(e, py + Math.sin(g) * q)), 0.001)
      m.vert(...rim, Math.cos(g) * 0.28, Math.sin(g) * 0.28, 0.92, u + Math.cos(g) * 0.025, u + Math.sin(g) * 0.025, 0.92)
    }
    for (let i = 0; i < N; i++) m.tri(c, c + 1 + i, c + 1 + ((i + 1) % N))
  }
  const MOSS = ['#5a5a2b', '#64622f', '#4d5127', '#6a6535', '#545228']
  for (let px = -x; px < x;) {
    const w = wide(px)
    // close together where the strip is wide, so that they grow into one mat
    px += r.range(0.6, 1.4) * (w < 0.004 ? 0.03 : 0.0006 / (w + 0.02))
    if (px > x) break
    if (w < 0.004) continue
    // large at the edge of the slab, only crumbs where the strip ends
    const far = r() ** 1.2,
      R = r.range(0.012, 0.028) * (1.05 - 0.82 * far)
    cushion(px, far * (w + 0.012) - e, R, R * r.range(0.14, 0.26), { mat: 'grass', tint: r.pick(MOSS), uv: 5 })
  }
  // dark mortar in the joint to the next slab
  m.face([at(x, -e + 0.01, -0.007), at(x + 0.009, -e + 0.01, -0.007), at(x + 0.009, e - 0.01, -0.007), at(x, e - 0.01, -0.007)], {
    mat: 'stone',
    tint: '#55523f',
  })
  for (let i = Math.floor(r.range(0, 4)); i > 0; i--)
    cushion(r.range(-x, x) * 0.95, r.range(-0.12, e - 0.03), r.range(0.007, 0.018), 0.001, {
      mat: 'stone',
      tint: r.pick(['#8b8a70', '#83826a', '#929078']),
    })
}

/** The low garden wall across the street: rough sandstone in courses, on it long slabs that have turned green. */
function gardenWall(out: Part, fine: boolean) {
  // north-east lies the lawn, a hand's breadth higher than the pavement. [x, y, top of the slabs]
  const line: V3[] = [
      [166.2, 165.7, 0.72],
      [171.2, 162.5, 0.86],
      [176.3, 158.8, 0.87],
      [184, 152.9, 0.85],
      [194, 144.9, 0.83],
      [202.6, 137.3, 0.66],
    ],
    r = random('garden wall')
  let run = 0
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      turn = Math.atan2(b[1] - a[1], b[0] - a[0]),
      at = (d: number): V3 => [a[0] + ((b[0] - a[0]) * d) / l, a[1] + ((b[1] - a[1]) * d) / l, a[2] + ((b[2] - a[2]) * d) / l]
    const f = new Face([a[0], a[1], 0], [Math.sin(turn), -Math.cos(turn), 0], [Math.cos(turn), Math.sin(turn), 0]),
      g = new Face([b[0], b[1], 0], [-Math.sin(turn), Math.cos(turn), 0], [-Math.cos(turn), -Math.sin(turn), 0]),
      STONE: Paint = { mat: 'stone', tint: fine ? '#5d5347' : '#857562' }
    for (const s of [f, g]) {
      const lawn = s === g,
        [h0, h1] = lawn ? [b[2], a[2]] : [a[2], b[2]],
        rows = lawn ? 3 : 5
      out.m.face([s.at(0, -0.6, 0.2), s.at(l, -0.6, 0.2), s.at(l, h1 - 0.1, 0.2), s.at(0, h0 - 0.1, 0.2)], STONE)
      if (!fine) continue
      out.stain('damp', s, 0, -0.4, l, 0.6, 0.5, 0.225)
      // blocks of sandstone, no two of one length or colour, over the dark joints
      for (let row = 0; row < rows; row++)
        for (let u = r.range(-0.4, 0); u < l;) {
          const w = r.range(0.3, 0.68),
            u0 = Math.max(0, u) + 0.006,
            u1 = Math.min(l, u + w) - 0.006,
            top = (q: number) => h0 + ((h1 - h0) * q) / l - 0.112 - row * 0.163
          u += w
          if (u1 - u0 < 0.08) continue
          const d = () => 0.208 + r.range(0, 0.016)
          out.m.face(
            [
              s.at(u0, top(u0) - 0.152 + r.range(0, 0.012), d()),
              s.at(u1, top(u1) - 0.152 + r.range(0, 0.012), d()),
              s.at(u1, top(u1) - r.range(0, 0.01), d()),
              s.at(u0, top(u0) - r.range(0, 0.01), d()),
            ],
            {
              mat: 'stone',
              tint: r.pick(['#8f7c68', '#9a8672', '#86705d', '#7d7061', '#94806a', '#8a7a69', '#a18d78']),
              k: r.range(0.82, 1.08),
            },
          )
        }
    }
    if (!i) out.m.face([g.at(l, -0.6, 0.2), g.at(l, -0.6, -0.2), g.at(l, a[2] - 0.1, -0.2), g.at(l, a[2] - 0.1, 0.2)], STONE)
    if (i === line.length - 2)
      out.m.face([f.at(l, -0.6, 0.2), f.at(l, -0.6, -0.2), f.at(l, b[2] - 0.1, -0.2), f.at(l, b[2] - 0.1, 0.2)], STONE)
    box(out.hit, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -0.6], l, 0.44, (a[2] + b[2]) / 2 + 0.6, turn)
    const n = fine ? Math.round(l / 1.35) : 1
    for (let k = 0; k < n; k++) {
      const w = l / n,
        c = at((k + 0.5) * w),
        slab = new Part(),
        t = (b[2] - a[2]) / l,
        tint = r.pick(['#878267', '#8d876e', '#7f7c60', '#928b75'])
      // a slab follows the slope: its four corners sit at their own height
      const e = 0.27,
        h = t * (w / 2),
        x = w / 2 - (fine ? 0.004 : 0),
        z = fine ? r.range(-0.003, 0.003) : 0,
        P: Paint = { mat: 'concrete', tint },
        c3 = (sx: number, sy: number, up: number): V3 => [sx * x, sy * e, sx * h + z - (up ? 0 : 0.105)]
      slab.m.paint(P)
      if (!fine) slab.m.face([c3(-1, -1, 1), c3(1, -1, 1), c3(1, 1, 1), c3(-1, 1, 1)])
      slab.m.face([c3(-1, -1, 0), c3(1, -1, 0), c3(1, -1, 1), c3(-1, -1, 1)])
      slab.m.face([c3(1, 1, 0), c3(-1, 1, 0), c3(-1, 1, 1), c3(1, 1, 1)])
      slab.m.face([c3(1, -1, 0), c3(1, 1, 0), c3(1, 1, 1), c3(1, -1, 1)])
      slab.m.face([c3(-1, 1, 0), c3(-1, -1, 0), c3(-1, -1, 1), c3(-1, 1, 1)])
      slab.m.face([c3(-1, 1, 0), c3(1, 1, 0), c3(1, -1, 0), c3(-1, -1, 0)])
      if (fine) overgrown(slab.m, x, e, (px, py, k) => [px, py, z + (px / x) * h + k], tint, run + (k + 0.5) * w, r)
      out.put(slab, c, turn)
    }
    run += l
  }
}

export default landmark({
  title: 'Evangelisch-Theologische Fakultät',
  sources: [
    'Geobasis NRW LoD2, DENW49AL00009OJV, and surface model dom1 (eaves and ridge)',
    'https://www.openstreetmap.org/way/111974811',
    'https://www.wms.nrw.de/geobasis/wms_nw_dop?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=nw_dop_rgb&STYLES=&CRS=EPSG:25832&BBOX=405105,5757580,405205,5757670&WIDTH=1800&HEIGHT=1620&FORMAT=image/jpeg',
    'https://commons.wikimedia.org/wiki/File:Universitaetsstr13-17_EvTheolFakultaet_A_IMG_9782a.jpg',
  ],
  at: [0, 0],
  z: 55.79,
  bearing: 180,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      make = openings(fine),
      outline = [...EAST, ...WEST],
      eave = ring(outline, OVER, TIP)
    prism(out.hit, outline, -1, TOP)
    prism(out.hit, TOWER, -1, TOP)
    prism(out.hit, [...BAY].reverse(), -1, TOP)

    const four = (u: number, low = true) => ROWS.slice(low ? 0 : 1).flatMap(([v, h]) => [-HALF, HALF].map(s => make(u + s, v, WIDE, h))),
      /** One long side: window pairs at running lengths, shared out over its straight pieces. */
      long = (path: readonly V2[], pairs: readonly number[], more: readonly Hole[], skip: readonly number[], pipes: readonly number[]) => {
        const run = marks(path),
          all = [...pairs.flatMap(u => four(u)), ...more]
        for (let i = 0; i + 1 < path.length; i++) {
          if (skip.includes(i)) continue
          const list = all.filter(o => o.u > run[i] && o.u < run[i + 1]).map(o => ({ ...o, u: o.u - run[i] })),
            f = front(out, path[i], path[i + 1], list, fine)
          if (fine) for (const u of pipes) if (u > run[i] && u < run[i + 1]) pipe(m, f, u - run[i])
        }
        return run
      }
    // Garden side: pairs every 3.9 m, three windows over the lobby. The tower hides one pair.
    const three = [39.17, 40.7, 42.25],
      run = long(
        EAST,
        [4.12, 8.1, 16.05, 20, 24, 27.95, 31.87, 35.73, 45.77, 49.7, 53.57, 57.5, 61.4],
        [
          ...three.flatMap(u => ROWS.slice(1).map(([v, h]) => make(u, v, WIDE, h))),
          make(40.7, 0.15, 2.3, 2.2, { sashes: 2, fw: 0.09, deep: 0.16, frame: '#4a4743', room: 'hall', ledge: 0 }),
        ],
        [1],
        [1.9, 25.85, 47.55, 64.65],
      )
    // Krummer Timpen: no free photo. The rhythm of the garden side, counted from both corners.
    long(WEST.slice(0, 4), [4.3, 8.2, 12.1, 16, 19.95], [], [], [1.2])
    long(WEST.slice(4), [4.45, 8.56, 12.51, 16.46, 20.41, 24.36, 28.31, 32.26, 36.24], [], [], [0.11, 22.42, 38.9])
    // The stairs there stand out by 65 cm; three wide windows on their landings are an estimate.
    front(
      out,
      BAY[1],
      BAY[2],
      [4.45, 7.9]
        .map(v => make(2.95, v, 2.25, 2.4, { ...STAIR, deep: 0.12, upright: 0.24, transom: 0.8 }))
        .concat(
          make(2.95, 1.35, 2.25, 2.1, { ...STAIR, deep: 0.12, upright: 0.24, transom: 0.76 }),
          make(2.95, 11.2, 2.25, 1.2, { ...STAIR, deep: 0.12, upright: 0.24, transom: 0 }),
        ),
      fine,
    )
    front(out, BAY[0], BAY[1], [], fine)
    front(out, BAY[2], BAY[3], [], fine)
    // Garden tower: the surface model gives its height, the register its outline, OpenStreetMap its door. Its openings are an estimate.
    front(out, TOWER[0], TOWER[1], [], fine)
    const slit: Look = { fw: 0.045, deep: 0.13, room: 'dark', ledge: 0 },
      door = far(TOWER[1], TOWER[2]) / 2
    front(
      out,
      TOWER[1],
      TOWER[2],
      [
        {
          u: door,
          v: -0.04,
          part: leaf(fine),
          ring: (f, u, v) =>
            [
              [-0.55, 0],
              [0.55, 0],
              [0.55, 2.2],
              [-0.55, 2.2],
            ].map(q => f.at(u + q[0], v + q[1])),
        },
        ...[4.05, 7.56, 11.07].flatMap(v => [-0.38, 0.38].map(s => make(door + s, v, 0.5, 1.02, slit))),
      ],
      fine,
    )
    front(out, TOWER[2], TOWER[3], [], fine)
    end(out, EAST[EAST.length - 1], WEST[0], false, make, fine)
    end(out, WEST[WEST.length - 1], EAST[0], true, make, fine)

    if (fine) {
      // the long one also passes behind the stairs, or the inner corner beside them stays bright
      lining(m, WEST, 0.7)
      lining(m, BAY.slice(1, 3), 0.55)
      lining(m, [EAST[EAST.length - 1], WEST[0]], 1.05)
      lining(m, [TOWER[2], TOWER[3]], 0.5)
    }

    // Lobby in front of the bend in the garden side
    const [p, q]: V2[] = [
        [154.18, 127.17],
        [155.55, 132.47],
      ],
      k = between(p, q, 0.5)
    out.put(lobby(fine), [k[0], k[1], 0], Math.atan2(q[1] - p[1], q[0] - p[0]))

    // eaves: soffit, cream board, half-round gutter
    const line: V2[] = [eave[0], ...TOWER_EAVES, ...eave.slice(3)].map((e): V2 => [e[0], e[1]])
    sweep(
      m,
      line,
      [
        [-0.95, TOP],
        [-0.06, TOP],
      ],
      0,
      SOFFIT,
      true,
    )
    sweep(
      m,
      line,
      fine
        ? [
            [-0.06, TOP],
            [-0.04, TOP + 0.15],
          ]
        : [
            [-0.06, TOP],
            [0.1, TIP - 0.08],
            [0, TIP],
          ],
      0,
      fine ? BOARD : ZINC,
      true,
    )
    if (fine)
      sweep(
        m,
        line,
        [
          [-0.04, TOP + 0.15],
          [0.02, TOP + 0.12],
          [0.09, TOP + 0.145],
          [0.125, TOP + 0.2],
          [0.13, TOP + 0.255],
          [0.112, TOP + 0.255],
          [0.1, TOP + 0.205],
          [0.05, TOP + 0.17],
          [0, TOP + 0.17],
          [0, TIP],
        ],
        0,
        ZINC,
        true,
      )
    roof(out, eave, fine)
    garden(out, fine)
    gardenWall(out, fine)

    if (fine) {
      // small things on the garden side: a grille of open bricks beside the lobby and a pale air brick below each window to the south
      const on = (u: number): [Face, number] => {
        let i = 0
        while (run[i + 1] < u) i++
        const [a, b] = [EAST[i], EAST[i + 1]],
          l = far(a, b)
        return [new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0]), u - run[i]]
      }
      const [g, u] = on(27.2)
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 4; j++) g.panel(m, u - 0.4 + i * 0.17, 5.6 + j * 0.16, u - 0.3 + i * 0.17, 5.68 + j * 0.16, 0.012, DARK)
      for (const c of [4.12, 8.1, 16.05, 20, 24, 27.95, 31.87])
        for (const s of [-HALF, HALF]) {
          const [h, w] = on(c + s)
          h.block(m, w - 0.055, 2.36, w + 0.055, 2.56, 0, 0.012, { mat: 'stone', tint: '#978a7e' })
        }
    }
    return out
  },
})
