// The sandstone front of the Dominikanerkirche: Ionic order below, Corinthian above, Doric portal, sweeping scrolls at the sides.
// All widths and heights were measured in photos that were straightened with the surveyed corners of the building.
import { band, hole, IRON, lump, mould, volute } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import {
  COPPER,
  DARK,
  flower,
  GILT,
  leaded,
  leaf,
  OAK,
  PORTAL,
  PALE,
  PALETRIM,
  plain,
  plane,
  plate,
  reveal,
  SAND,
  skin,
  SOOT,
  sunk,
  TRIM,
} from './dominikanerkirche-parts.ts'
import { festoon, urn } from './dominikanerkirche-ornament.ts'
import { carve, corner, cornice, curl, field, grime, noise, pier, trim, type Shade } from './dominikanerkirche-shade.ts'

/** Wall planes from the street inwards: pilasters and wall of the middle, pilasters and wall of the outer bays. */
export const Y = { pil: 0.02, mid: 0.2, outPil: 0.32, out: 0.5, upPil: 0.1, up: 0.3, back: 1.5 }
/** Half widths: middle part, whole front, upper storey. */ const W = { mid: 6.3, all: 9.5, up: 5.9 }
/** Heights: top of the bases, capitals, entablature; the same again above; tip of the gable. */
const Z = {
  base: 1.13,
  cap: 8.5,
  ent: 9.19,
  corn: 10.3,
  top: 10.98,
  ped: 13.75,
  cap2: 19.45,
  ent2: 20.42,
  corn2: 21.05,
  top2: 21.74,
  apex: 24.45,
}
const mirror = (l: V2[]): V2[] => [...l, ...[...l].reverse().map(q => [-q[0], q[1]] as V2)]
/** Left half of the plan at pilaster height, from the corner of the side wall to the middle. */
const PLAN: V2[] = mirror([
  [-W.all, 1.5],
  [-W.all, Y.outPil],
  [-8.49, Y.outPil],
  [-8.49, Y.out],
  [-W.mid, Y.out],
  [-W.mid, Y.mid],
  [-5.87, Y.mid],
  [-5.87, Y.pil],
  [-4.85, Y.pil],
  [-4.85, Y.mid],
  [-3.52, Y.mid],
  [-3.52, Y.pil],
  [-2.52, Y.pil],
  [-2.52, Y.mid],
])
/** The slab that crowns the entablature runs straight and only steps at the middle part. */
const CORONA: V2[] = mirror([
  [-W.all, 1.5],
  [-W.all, Y.outPil],
  [-W.mid, Y.outPil],
  [-W.mid, Y.pil],
])
const UPPER: V2[] = mirror([
  [-W.up, Y.back],
  [-W.up, 0.34],
  [-5.55, 0.34],
  [-5.55, Y.upPil],
])
/** The hollow curve from the upper storey down to the urns, right half, from the top. */
const scroll = (n: number): V2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const z = 20 - (6.1 * i) / n
    return [i === n ? 8.15 : 8.2 - 2.3 * Math.sqrt(1 - ((20 - z) / 6.1) ** 2), z] as V2
  })

/** Outline of an opening with a round top, from the left foot over the crown to the right foot: half width r, straight up to `spring`. */
const archLine = (r: number, foot: number, spring: number, n = 24): V2[] => [
  [-r, foot],
  ...Array.from({ length: n + 1 }, (_, i): V2 => [-Math.cos((Math.PI * i) / n) * r, spring + Math.sin((Math.PI * i) / n) * r]),
  [r, foot],
]
/** Ionic capital: two big curls turned a little outwards, egg moulding, a flower on the hollow slab. Origin: foot of the capital on the wall. */
function ionic(w: number, d: number): Part {
  const p = new Part(),
    m = p.m,
    f = plane(0),
    x = w * 0.5
  f.block(m, -x - 0.05, -0.02, x + 0.05, 0.05, 0, d + 0.06, TRIM)
  f.block(m, -x, 0.05, x, 0.6, 0, d, { ...TRIM, k: 0.82 })
  trim(
    m,
    f,
    [
      [-x, 0.24],
      [x, 0.24],
    ],
    [
      [d, 0],
      [d + 0.08, 0.04],
      [d + 0.12, 0.12],
      [d + 0.05, 0.17],
      [d, 0.17],
    ],
    TRIM,
  )
  const from = m.verts
  for (let i = 0; i < 7; i++) lump(m, f.at(-x + ((i + 0.5) * w) / 7, 0.33, d + 0.09), 0.05, TRIM, 1.4, i, 6)
  carve(m, from, plane(-d), 0.12, 0.5)
  // slab with hollow sides that reaches out over the curls
  const slab = (u: number, e: number, z0: number, z1: number, t: Paint) =>
    prism(
      m,
      [
        [-u, 0],
        [-u, -d - e],
        [-u * 0.45, -d - e * 0.45],
        [u * 0.45, -d - e * 0.45],
        [u, -d - e],
        [u, 0],
      ],
      z0,
      z1,
      t,
    )
  slab(x + 0.1, 0.17, 0.5, 0.6, { ...TRIM, k: 0.85 })
  slab(x + 0.17, 0.25, 0.59, 0.7, TRIM)
  for (const s of [-1, 1] as const) {
    curl(m, [s * (x - 0.02), -d - 0.2, 0.28], [s * 0.42, -0.907, 0], 0.235, 0.24, TRIM, s)
    leaf(m, [s * 0.2, -d - 0.12, 0.4], [0, -1, 0], -Math.PI / 2 + s * 0.9, 0.26, 0.1, TRIM, 0.5)
  }
  const last = m.verts
  flower(m, [0, -d - 0.12, 0.6], [0, -1, 0], 0.13, 6, TRIM)
  carve(m, last, plane(-d - 0.1), 0.08, 0.4)
  return p
}
/** Corinthian capital of the upper pilasters: two rows of leaves, curls under the corners of a hollow slab. Origin as above. */
function corinthian(w: number, h: number, d: number): Part {
  const p = new Part(),
    m = p.m,
    f = plane(0),
    x = w / 2,
    P = PALETRIM,
    n: V3 = [0, -1, 0]
  f.block(m, -x - 0.04, -0.05, x + 0.04, 0.03, 0, d + 0.05, P)
  f.block(m, -x + 0.02, 0.03, x - 0.02, h - 0.14, 0, d, { ...P, k: 0.6 })
  for (const [row, z, l] of [
    [3, 0.04, 0.4],
    [2, 0.3, 0.44],
  ] as const)
    for (let i = 0; i < row; i++) {
      const u = row === 3 ? (i - 1) * w * 0.36 : (i - 0.5) * w * 0.42,
        q = m.verts
      for (const a of [-0.55, 0, 0.55]) leaf(m, [u, -d, z], n, Math.PI / 2 + a, l * (a ? 0.72 : 1), 0.14, P, 0.5)
      lump(m, [u, -d - 0.13, z + l * 0.86], 0.055, P, 0.8, i, 6)
      carve(m, q, plane(-d), 0.13, 0.5)
    }
  for (const s of [-1, 1] as const) {
    curl(m, [s * (x + 0.03), -d - 0.12, h - 0.25], [s * 0.6, -0.8, 0], 0.105, 0.14, P, s, 1.5)
    curl(m, [s * 0.09, -d - 0.05, h - 0.25], n, 0.07, 0.05, P, s === 1 ? -1 : 1, 1.2)
    // leaves on the narrow sides
    leaf(m, [s * x, -d / 2, 0.05], [s, 0, 0], Math.PI / 2, 0.42, 0.2, P, 0.4)
  }
  const slab = (u: number, e: number, z0: number, z1: number) =>
    prism(
      m,
      [
        [-u, 0],
        [-u, -d - e],
        [-u * 0.45, -d - e * 0.4],
        [u * 0.45, -d - e * 0.4],
        [u, -d - e],
        [u, 0],
      ],
      z0,
      z1,
      P,
    )
  slab(x + 0.09, 0.15, h - 0.14, h - 0.06)
  slab(x + 0.13, 0.2, h - 0.065, h + 0.01)
  flower(m, [0, -d - 0.08, h - 0.08], n, 0.09, 5, P)
  return p
}
/** Attic base of a pilaster with the block it stands on. */
function foot(m: Part['m'], x0: number, x1: number, wall: number, face: number, low: number) {
  const path: V2[] = [
    [x0, wall],
    [x0, face],
    [x1, face],
    [x1, wall],
  ]
  cornice(
    m,
    path,
    [
      [0.13, low],
      [0.13, 0.46],
      [0.1, 0.5],
      [0.1, 0.78],
      [0.15, 0.81],
      [0.16, 0.87],
      [0.13, 0.93],
      [0.07, 0.95],
      [0.06, 0.99],
      [0.1, 1.02],
      [0.1, 1.08],
      [0.03, 1.1],
      [0, 1.16],
    ],
    0,
    { ...TRIM, k: 0.8 },
    false,
    false,
  )
}
/** Row of small blocks under a cornice. */
function teeth(m: Part['m'], f: Face, u0: number, u1: number, v: (u: number) => number, slope = 0) {
  const n = Math.round((u1 - u0) / 0.41),
    s = (u1 - u0) / n,
    h = 0.15
  for (let i = 0; i < n; i++) {
    const a = u0 + (i + 0.26) * s,
      b = a + s * 0.48,
      g = new Face(f.at(a, v(a)), f.n)
    if (!slope) {
      g.block(m, 0, 0, b - a, h, 0, 0.27, PALETRIM)
      continue
    }
    const t = (b - a) * slope,
      q = (x: number, y: number, d: number) => g.at(x, y, d),
      L = b - a
    m.paint(PALETRIM)
    m.face([q(0, 0, 0.27), q(L, t, 0.27), q(L, t + h, 0.27), q(0, h, 0.27)])
    m.face([q(0, 0, 0), q(L, t, 0), q(L, t, 0.27), q(0, 0, 0.27)])
    m.face([q(0, 0, 0), q(0, 0, 0.27), q(0, h, 0.27), q(0, h, 0)])
    m.face([q(L, t, 0.27), q(L, t, 0), q(L, t + h, 0), q(L, t + h, 0.27)])
  }
}
/** The Doric portal in front of the wall, with steps and an oak door. Origin: foot of the wall under the middle of the door. */
function portal(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = plane(0),
    wall = new Face([0, -0.1, 0], [0, -1, 0]),
    sill = 0.39,
    dw = 2.14,
    dh = 4.4 - sill
  const entab: V2[] = mirror([
    [-2.38, 0],
    [-2.38, -0.22],
    [-1.76, -0.22],
    [-1.76, -0.68],
  ])
  if (!fine) {
    f.block(m, -2.4, -0.6, 2.4, 5.45, 0, 0.25, PORTAL)
    f.block(m, -1.9, 4.55, 1.9, 5.45, 0.25, 0.75, PORTAL)
    f.panel(m, -1.07, sill, 1.07, 4.2, 0.27, OAK)
    plate(
      m,
      f,
      [
        [-2.1, 5.45],
        [2.1, 5.45],
        [0, 6.45],
      ],
      0,
      0.8,
      PORTAL,
    )
    for (const s of [-1, 1]) f.block(m, s * 1.5 - 0.2, -0.4, s * 1.5 + 0.2, 4.55, 0.25, 0.7, PORTAL)
    box(m, [0, -1, -0.5], 4.6, 1.6, 0.75, 0, SOOT)
    return p
  }
  // backing wall with the arched opening
  const spring = sill + dh - dw / 2,
    line = archLine(dw / 2, sill, spring),
    arch = [...line].reverse(),
    ring = arch.map(q => wall.at(q[0], q[1]))
  field(
    m,
    wall,
    [-2.38, -0.6, 2.38, 4.55],
    SAND,
    (u, v) => 0.84 * grime(u, v) * corner(Math.abs(Math.abs(u) - 1.5) - 0.12, 0.4, 0.22) * corner(4.6 - v, 0.45, 0.5),
    { holes: [ring] },
  )
  for (const s of [-1, 1])
    skin(
      m,
      [f.at(s * 2.38, -0.6, 0), f.at(s * 2.38, -0.6, 0.1), f.at(s * 2.38, 4.55, 0.1), f.at(s * 2.38, 4.55, 0)],
      { ...SAND, k: 0.55 },
      [s, 0, 0],
    )
  reveal(m, wall, arch, 0, -0.55, { ...PORTAL, k: 0.72 })
  trim(
    m,
    wall,
    line,
    [
      [0, 0],
      [0.055, 0],
      [0.055, 0.09],
      [0.075, 0.1],
      [0.075, 0.16],
      [0.1, 0.18],
      [0.12, 0.23],
      [0, 0.26],
    ],
    PORTAL,
  )
  for (const s of [-1, 1]) {
    // jambs with their own little capitals at the springing, and carved leaves in the corners of the arch
    wall.block(m, s * 1.2 - 0.17, 3.2, s * 1.2 + 0.17, 3.29, 0, 0.12, PORTAL)
    wall.block(m, s * 1.2 - 0.2, 3.29, s * 1.2 + 0.2, 3.4, 0, 0.16, PORTAL)
    const from = m.verts,
      way = (a: number) => (s > 0 ? a : Math.PI - a)
    flower(m, wall.at(s * 1.12, 4.24, 0.01), wall.n, 0.12, 6, PORTAL, s)
    for (const [x, z, a, l] of [
      [1.0, 4.32, 2.9, 0.3],
      [0.86, 4.42, 3.05, 0.3],
      [1.02, 4.4, 2.5, 0.22],
      [1.2, 4.36, 1.2, 0.2],
      [1.24, 4.24, 0.1, 0.17],
      [1.22, 4.1, -1.25, 0.28],
      [1.3, 3.94, -1.5, 0.3],
      [1.24, 4.02, -0.6, 0.18],
      [1.32, 3.72, -1.6, 0.24],
      [0.72, 4.46, 3.1, 0.24],
    ])
      leaf(m, wall.at(s * x, z, 0.01), wall.n, way(a), l, 0.11, PORTAL, 0.4)
    carve(m, from, wall, 0.09, 0.5)
  }
  // keystone
  wall.block(m, -0.14, 4.3, 0.14, 4.56, 0, 0.26, PORTAL)
  wall.block(m, -0.1, 4.2, 0.1, 4.3, 0, 0.18, PORTAL)
  // door: two leaves with raised panels, a beam and a fan of leaded glass above
  const door = new Face([0, 0.42, 0], [0, -1, 0])
  door.panel(m, -1.07, sill, 1.07, 3.12, 0, OAK)
  door.block(m, -1.07, 3.05, 1.07, 3.17, 0, 0.09, OAK)
  door.block(m, -1.07, 3.17, 1.07, 3.33, 0, 0.05, OAK)
  door.block(m, -0.03, sill, 0.03, 3.05, 0, 0.05, OAK)
  // raised panels with notched corners in a darker moulding
  const field2 = { ...OAK, tint: '#a5673f' } as const,
    edge = { ...OAK, tint: '#5f3220' } as const,
    notch = (u0: number, z0: number, u1: number, z1: number, e: number, c: number): V2[] => [
      [u0 + e + c, z0 + e],
      [u1 - e - c, z0 + e],
      [u1 - e - c, z0 + e + c],
      [u1 - e, z0 + e + c],
      [u1 - e, z1 - e - c],
      [u1 - e - c, z1 - e - c],
      [u1 - e - c, z1 - e],
      [u0 + e + c, z1 - e],
      [u0 + e + c, z1 - e - c],
      [u0 + e, z1 - e - c],
      [u0 + e, z0 + e + c],
      [u0 + e + c, z0 + e + c],
    ]
  for (const s of [-1, 1])
    for (const [z0, z1] of [
      [sill + 0.2, sill + 0.92],
      [sill + 1.06, sill + 1.36],
      [sill + 1.5, sill + 2.48],
    ]) {
      const u0 = Math.min(s * 0.2, s * 0.88),
        u1 = Math.max(s * 0.2, s * 0.88)
      plate(m, door, notch(u0, z0, u1, z1, 0, 0.05), 0, 0.03, edge)
      plate(m, door, notch(u0, z0, u1, z1, 0.035, 0.05), 0.03, 0.042, OAK)
      plate(m, door, notch(u0, z0, u1, z1, 0.085, 0.045), 0.04, 0.056, field2)
    }
  tube(m, [door.at(0.09, 1.42, 0.05), door.at(0.09, 1.42, 0.12), door.at(0.2, 1.42, 0.12)], 0.014, 5, GILT)
  const g = new Face([-1.07, 0.42, 3.33], [0, -1, 0])
  p.panes.add(
    g,
    0,
    0,
    2.14,
    1.07,
    0,
    { w: 2.14, h: 1.07, sill: 0, sashes: 2, transom: 0, bars: [5, 5], frame: '#4a4138', fw: 0.02, deep: 0, arch: 1.07, room: 'dark' },
    0.3,
  )
  // oak round the glass and up its middle
  trim(
    m,
    door,
    archLine(0.97, 3.33, 3.33),
    [
      [0, 0],
      [0.06, 0.01],
      [0.06, 0.13],
    ],
    OAK,
  )
  door.block(m, -0.035, 3.33, 0.035, 4.35, 0, 0.06, OAK)
  door.block(m, -1.07, 3.33, 1.07, 3.39, 0, 0.07, { ...OAK, k: 0.8 })
  // pilasters behind and columns in front, all on pedestals
  for (const s of [-1, 1]) {
    f.block(m, s * 2.12 - 0.2, 0.95, s * 2.12 + 0.2, 4.4, 0.1, 0.18, PORTAL)
    f.block(m, s * 2.12 - 0.25, 4.4, s * 2.12 + 0.25, 4.55, 0.1, 0.24, PORTAL)
    f.block(m, s * 2.12 - 0.27, -0.6, s * 2.12 + 0.27, 0.95, 0.1, 0.24, PORTAL)
    f.block(m, s * 2.12 - 0.22, 3.2, s * 2.12 + 0.22, 3.35, 0.1, 0.22, PORTAL)
    box(m, [s * 1.5, -0.42, -0.6], 0.62, 0.62, 1.26, 0, PORTAL)
    box(m, [s * 1.5, -0.42, 0.66], 0.58, 0.58, 0.07, 0, PORTAL)
    lathe(
      m,
      [s * 1.5, -0.42, 0],
      [
        [0.28, 0.73],
        [0.29, 0.79],
        [0.25, 0.83],
        [0.24, 0.87],
        [0.21, 0.9],
        [0.212, 2],
        [0.2, 3],
        [0.18, 4.12],
        [0.21, 4.14],
        [0.21, 4.18],
        [0.18, 4.2],
        [0.18, 4.32],
        [0.25, 4.42],
      ],
      28,
      PORTAL,
    )
    box(m, [s * 1.5, -0.42, 4.42], 0.54, 0.54, 0.13, 0, PORTAL, true)
  }
  // Doric entablature: triglyphs with rosettes between them, a strong cornice and a small gable
  cornice(
    m,
    entab,
    [
      [-0.6, 0],
      [0, 0],
      [0, 0.21],
      [0.04, 0.22],
      [0.04, 0.27],
      [0, 0.27],
      [0, 0.62],
      [0.07, 0.66],
      [0.1, 0.72],
      [0.24, 0.74],
      [0.24, 0.84],
      [0.3, 0.92],
      [-0.5, 0.97],
    ],
    4.55,
    PORTAL,
  )
  const fr = new Face([0, -0.68, 4.82], [0, -1, 0])
  const from = m.verts
  for (let i = 0; i < 6; i++) {
    const u = -1.6 + i * 0.64
    for (let k = -1; k < 2; k++) fr.block(m, u + k * 0.075 - 0.03, 0.02, u + k * 0.075 + 0.03, 0.33, 0, 0.035, PORTAL)
    fr.block(m, u - 0.12, -0.05, u + 0.12, -0.02, 0, 0.04, PORTAL)
    if (i < 5) {
      fr.block(m, u + 0.175, 0.03, u + 0.465, 0.32, 0, 0.03, PORTAL)
      fr.block(m, u + 0.2, 0.055, u + 0.44, 0.295, 0.028, 0.032, { ...PORTAL, k: 0.62 })
      flower(m, fr.at(u + 0.32, 0.175, 0.028), fr.n, 0.105, 8, PORTAL)
    }
  }
  carve(m, from, fr, 0.05, 0.5)
  const G = new Face([0, -0.68, 5.5], [0, -1, 0]),
    top = 0.86
  plate(
    m,
    G,
    [
      [-1.8, 0],
      [1.8, 0],
      [0, top - 0.06],
    ],
    -0.68,
    0,
    PORTAL,
  )
  trim(
    m,
    G,
    [
      [-2.02, 0],
      [0, top],
      [2.02, 0],
    ],
    [
      [-0.68, -0.14],
      [0, -0.14],
      [0.1, -0.08],
      [0.12, -0.03],
      [0.24, -0.02],
      [0.24, 0.05],
      [0.3, 0.1],
      [-0.7, 0.13],
    ],
    PORTAL,
  )
  for (const s of [-1, 1])
    skin(m, [G.at(s * 2.02, -0.1, -0.7), G.at(s * 2.02, -0.1, 0.24), G.at(s * 2.02, 0.12, 0.3), G.at(s * 2.02, 0.12, -0.7)], PORTAL, [
      s,
      0,
      0,
    ])
  latheRing(m, G, 0, 0.3, 0.17, 0.05)
  // three steps of dark stone, open on three sides
  for (const [w, d, z] of [
    [2.95, 2.55, 0.13],
    [2.5, 2.1, 0.26],
    [2.05, 1.65, sill],
  ])
    box(m, [0, -d / 2 + 0.05, z - 0.8], w * 2 - 1.4, d, 0.8, 0, { mat: 'stone', tint: '#5d5a55' })
  // handrail
  tube(
    m,
    [
      [-1.62, -2.35, -0.1],
      [-1.62, -2.35, 0.95],
      [-1.2, -1.45, 1.35],
      [-1.2, -1.45, 0.3],
    ],
    0.022,
    6,
    IRON,
  )
  return p
}
/** Flat stone ring on a wall. */
function latheRing(m: Part['m'], f: Face, u: number, v: number, r: number, w: number, d = 0.05, p = PORTAL) {
  const n = 24
  m.paint(p)
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.2832,
      b = ((i + 1) / n) * 6.2832,
      P = (t: number, k: number, e: number) => f.at(u + Math.cos(t) * k, v + Math.sin(t) * k, e)
    m.face([P(a, r - w, d), P(a, r + w, d), P(b, r + w, d), P(b, r - w, d)])
    m.face([P(a, r + w, d), P(a, r + w, 0), P(b, r + w, 0), P(b, r + w, d)])
    m.face([P(b, r - w, d), P(b, r - w, 0), P(a, r - w, 0), P(a, r - w, d)])
  }
}
/** Arched niche with its half-round back. Origin: middle of its lower edge on the wall. */
function niche(w: number, h: number, wall: number): Part {
  const p = new Part(),
    m = p.m,
    r = w / 2,
    s = h - r,
    n = 18,
    at = (a: number, z: number): V3 => [-Math.cos(a) * r, Math.sin(a) * r * 0.85, z],
    // light only comes in from the front, so the top and the back are dim
    dim = (q: V3) => 0.5 + 0.38 * Math.max(0, Math.min(1, (h - q[2]) / h)) + 0.12 * (1 - q[1] / (r * 0.85))
  const from = m.verts,
    up = 8
  m.paint(TRIM)
  // half a pipe with a quarter of a ball on top
  m.sheet(
    up + 3,
    n + 1,
    (row, c) => {
      const t = Math.PI - (Math.PI * c) / n,
        e = row < 3 ? 0 : ((row - 2) / up) * (Math.PI / 2),
        z = row < 3 ? (s * row) / 2 : s + Math.sin(e) * r,
        k = Math.cos(e)
      return {
        p: [-Math.cos(t) * r * k, Math.sin(t) * r * 0.85 * k, z],
        n: [Math.cos(t) * k, -Math.sin(t) * k, -Math.sin(e)],
        u: t * r,
        v: z,
      }
    },
    true,
  )
  for (let i = from; i < m.verts; i++) {
    const k = dim([m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]])
    for (let a = 0; a < 3; a++) m.col[i * 4 + a] *= k
  }
  m.face(
    Array.from({ length: n + 1 }, (_, i) => at(Math.PI - (Math.PI * i) / n, 0)),
    { ...TRIM, k: 0.75 },
  )
  const f = plane(0)
  trim(
    m,
    f,
    archLine(r, s, s),
    [
      [wall, 0],
      [wall + 0.05, 0.005],
      [wall + 0.05, 0.08],
      [wall + 0.075, 0.1],
      [wall + 0.075, 0.14],
      [wall, 0.15],
    ],
    TRIM,
  )
  for (const k of [-1, 1]) {
    f.block(m, k * (r + 0.08) - 0.11, s - 0.13, k * (r + 0.08) + 0.11, s, wall, wall + 0.08, TRIM)
    f.block(m, k * (r + 0.07) - 0.07, 0, k * (r + 0.07) + 0.07, s - 0.13, wall, wall + 0.03, TRIM)
  }
  // only the plinth: the two saints of the order that stand here were renewed before 1941 (Geisberg), nobody could be found who made them
  box(m, [0, 0.12, 0], w * 0.62, 0.42, 0.2, 0, TRIM)
  return p
}

export function buildFront(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  const mid = plane(Y.mid),
    side = plane(Y.out),
    up = plane(Y.up),
    low = -1.2,
    top = urn(fine, plain(PALETRIM, fine, 0.8))
  if (!fine) {
    // far away: the same steps in depth, no carving
    mid.panel(m, -W.mid, low, W.mid, Z.top, 0, plain(SAND, fine, 0.76))
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-W.all, -W.mid] : [W.mid, W.all]
      side.panel(m, a, low, b, Z.top, 0.1, plain(SAND, fine, 0.76))
      for (const x of [5.36, 3.02]) mid.block(m, s * x - 0.5, 0, s * x + 0.5, Z.corn, 0, 0.18, plain(SAND, fine, 0.76))
      side.block(m, s * 9 - 0.5, low, s * 9 + 0.5, Z.corn, 0, 0.18, plain(SAND, fine, 0.76))
      side.block(m, s * 7.41 - 0.5, 3.45, s * 7.41 + 0.5, 5.9, 0, 0.11, { mat: 'stone', tint: '#7e7361' })
      for (const x of [5.11, 2.9]) up.block(m, s * x - 0.39, 13.8, s * x + 0.39, Z.ent2, 0, 0.2, plain(PALE, fine, 0.76))
      const wing: V2[] = [[8.15, 13.9], [W.up, 13.9], ...scroll(5)]
      plate(
        m,
        plane(0.45),
        (s > 0 ? [...wing] : wing.map(q => [-q[0], q[1]] as V2).reverse()).reverse(),
        -0.8,
        0,
        plain(PALE, fine, 0.76),
        {
          back: true,
        },
      )
      box(m, [s * 7.8, 0.95, Z.top - 0.3], 3.2, 0.9, 3.1, 0, plain(PALE, fine, 0.76))
      box(m, [s * 8.74, 0.9, 11], 1.25, 1.2, 2.8, 0, plain(PALE, fine, 0.76))
      out.put(top, [s * 8.74, 0.9, 13.8])
      skin(
        m,
        [side.at(s * W.all, low, 0.18), side.at(s * W.all, low, -1.1), side.at(s * W.all, Z.top, -1.1), side.at(s * W.all, Z.top, 0.18)],
        plain(SAND, fine, 0.76),
        [s, 0, 0],
      )
    }
    sweep(
      m,
      CORONA,
      [
        [0, -0.55],
        [0.5, 0],
        [0.5, 0.25],
        [-0.6, 0.45],
      ],
      10.7,
      plain(TRIM, fine, 0.8),
    )
    box(m, [0, 0.9, 10.6], W.up * 2, 1.2, 10, 0, plain(PALE, fine, 0.76))
    sweep(
      m,
      UPPER,
      [
        [0.02, -0.3],
        [0.12, -0.28],
        [0.12, 0],
        [0.42, 0.02],
      ],
      21.2,
      // the row of small blocks is a dark line from here
      { ...SOOT, k: 0.9 },
    )
    sweep(
      m,
      UPPER,
      [
        [0.42, 0],
        [0.45, 0.4],
      ],
      21.2,
      plain(PALETRIM, fine, 0.76),
    )
    sweep(
      m,
      UPPER,
      [
        [0.45, 0.4],
        [-0.3, 0.5],
      ],
      21.2,
      SOOT,
    )
    for (const s of [-1, 1])
      for (const x of [5.11, 2.9]) up.block(m, s * x - 0.45, Z.cap2, s * x + 0.45, Z.ent2, 0, 0.3, plain(PALETRIM, fine, 0.88))
    up.panel(m, -2.05, 11.6, 2.05, 19.1, 0.02, plain(PALE, fine, 0.62))
    up.panel(m, -1.5, 12, 1.5, 16.8, 0.04, plain(PALETRIM, fine, 0.86))
    out.put(leaded({ w: 1.9, h: 3.2, arch: 0.28 }, false).part, [0, Y.up - 0.06, 12.35])
    for (const s of [-1, 1]) {
      up.panel(m, s * 4 - 0.28, 14.9, s * 4 + 0.28, 19.2, 0.03, plain(PALETRIM, fine, 0.66))
      mid.panel(m, s * 4.18 - 0.3, 1.7, s * 4.18 + 0.3, 8, 0.03, plain(TRIM, fine, 0.62))
    }
  } else {
    // ---- how dark each field of wall is: near pilasters, under ledges, behind carving
    const both = (...l: number[]) => l.flatMap(x => [-x, x]),
      near = (u: number, l: number[]) => Math.min(...l.map(e => Math.abs(u - e))),
      behind = (u: number, v: number, x: number, w: number, v0: number, v1: number) =>
        v > v0 - 0.1 && v < v1 + 0.1 ? corner(Math.abs(Math.abs(u) - x) - w, 0.34, 0.09) : 1,
      lowEdges = both(2.52, 3.52, 4.85, 5.87),
      lowAo: Shade = (u, v) =>
        grime(u, v) *
        corner(near(u, lowEdges), 0.36, 0.17) *
        corner(Z.ent - v, 0.5, 0.5) *
        corner(v - 1.12, 0.12, 0.35) *
        behind(u, v, 4.18, 0.2, 1.62, 8.0) *
        (v < 5.6 ? corner(Math.abs(u) - 2.38, 0.4, 0.2) : corner(Math.hypot(Math.max(0, Math.abs(u) - 2.2), v - 5.6), 0.35, 0.3)),
      pilAo: Shade = (u, v) => grime(u + 31, v + 5, 0.17) * corner(Z.cap - 0.1 - v, 0.32, 0.25) * corner(v - 1.16, 0.2, 0.25),
      bayAo: Shade = (u, v) =>
        grime(u + 17, v) * corner(near(u, both(6.3, 8.49)), 0.38, 0.2) * corner(Z.ent - v, 0.5, 0.5) * corner(v - 1.12, 0.2, 0.35),
      /** Floor of a sunk field: darkest under its upper edge. */
      floor =
        (u0: number, u1: number, v0: number, v1: number): Shade =>
        (u, v) =>
          grime(u + 5, v) * corner(v1 - v, 0.42, 0.14) * corner(Math.min(u - u0, u1 - u), 0.25, 0.1) * corner(v - v0, 0.1, 0.1)
    // ---- lower storey
    const dim = { ...TRIM, k: 0.72 },
      panel = sunk(m, mid, -2.05, 5.0, 2.05, 8.03, 0.1, null, dim)
    // the portal hides what is behind it, so the wall can stay open there
    field(m, mid, [-W.mid, low, W.mid, Z.ent + 0.1], SAND, lowAo, { u: lowEdges, skip: [[-2.3, low, 2.3, 5.3]], holes: [panel] })
    field(m, plane(Y.mid + 0.1), [-2.05, 5, 2.05, 8.03], SAND, floor(-2.05, 2.05, 5, 8.03))
    out.put(portal(true), [0, Y.mid, 0])
    const cap = ionic(1, 0.18),
      cap2 = corinthian(0.76, 0.98, 0.2),
      nich = niche(0.98, 2.52, -0.06),
      hang = festoon(6.45, 1, 0.5, TRIM),
      hang2 = festoon(4.35, 2, 0.44),
      tuft = festoon(0.85, 3, 0.46)
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-W.all, -W.mid] : [W.mid, W.all],
        c = s * 7.41
      // outer bay: sunk field with the niche, panel above, tablet below
      const nh = hole(side, c, 3.45, 0.98, 2.52, 0.49),
        f0 = sunk(m, side, c - 0.68, 3.23, c + 0.68, 6.3, 0.06, null, dim),
        f1 = sunk(m, side, c - 0.67, 6.9, c + 0.67, 8.05, 0.06, null, dim)
      field(m, side, [a, low, b, Z.ent + 0.1], SAND, bayAo, { holes: [f0, f1] })
      field(m, plane(Y.out + 0.06), [c - 0.68, 3.23, c + 0.68, 6.3], SAND, floor(c - 0.68, c + 0.68, 3.23, 6.3), {
        holes: [nh.map(q => [q[0], q[1] + 0.06, q[2]] as V3)],
      })
      field(m, plane(Y.out + 0.06), [c - 0.67, 6.9, c + 0.67, 8.05], SAND, floor(c - 0.67, c + 0.67, 6.9, 8.05))
      out.put(nich, [c, Y.out, 3.45])
      pier(m, side, [c - 0.7, 1.55, c + 0.7, 2.8], 0, 0.05, SAND, (u, v) => 0.86 * grime(u + 17, v))
      pier(m, side, [c - 0.6, 1.65, c + 0.6, 2.7], 0.05, 0.09, SAND, (u, v) => 0.94 * grime(u + 17, v) * corner(v - 1.65, 0.12, 0.2))
      skin(
        m,
        [mid.at(s * W.mid, low), mid.at(s * W.mid, low, -0.3), mid.at(s * W.mid, Z.top, -0.3), mid.at(s * W.mid, Z.top)],
        { ...SAND, k: 0.8 },
        [s, 0, 0],
      )
      // pilasters
      pier(m, side, [s * 9 - 0.5, 1.13, s * 9 + 0.5, 9.3], 0, 0.18, SAND, pilAo)
      out.put(cap, [s * 8.995, Y.out, Z.cap])
      foot(m, s * 9 - 0.5, s * 9 + 0.5, Y.out, Y.outPil, low)
      for (const x of [5.36, 3.02]) {
        pier(m, mid, [s * x - 0.505, 1.13, s * x + 0.505, 9.3], 0, 0.18, SAND, pilAo)
        out.put(cap, [s * x, Y.mid, Z.cap])
        foot(m, s * x - 0.505, s * x + 0.505, Y.mid, Y.pil, low)
      }
      // the strip beside the outer pilaster has its own curl
      curl(m, [s * 6.26, Y.mid - 0.14, Z.cap + 0.28], [s * 0.42, -0.907, 0], 0.225, 0.3, TRIM, s > 0 ? 1 : -1)
      out.put(hang, [s * 4.18, Y.mid, 8.08])
      // socle between the pilasters
      const run = (f: Face, u0: number, u1: number) => {
        f.block(m, u0, low, u1, 0.58, 0, 0.12, { ...TRIM, k: 0.86 })
        pier(m, f, [u0, 0.58, u1, 1.03], 0, 0.05, SAND, (u, v) => 0.8 * grime(u, v) * corner(1 - v, 0.3, 0.12))
        trim(
          m,
          f,
          [
            [u0, 1],
            [u1, 1],
          ],
          [
            [0, 0],
            [0.08, 0.04],
            [0.09, 0.09],
            [0.03, 0.14],
            [0, 0.16],
          ],
          { ...TRIM, k: 0.88 },
        )
      }
      for (const [f, x0, x1] of [
        [mid, 4.85, 3.52],
        [mid, 5.87, 6.42],
        [mid, 2.52, 2.36],
        [side, 6.3, 8.49],
      ] as [Face, number, number][])
        run(f, Math.min(s * x0, s * x1), Math.max(s * x0, s * x1))
      // stone corner towards the side wall, toothed into the brick
      const f = new Face(s > 0 ? [W.all, Y.outPil, 0] : [-W.all, 1.32, 0], [s, 0, 0])
      field(m, f, [0, low, 1, Z.top], SAND, (u, v) => grime(u + 50, v) * corner(Z.ent - v, 0.4, 0.5))
      f.block(m, s > 0 ? 0.9 : -0.42, low, s > 0 ? 1.42 : 0.1, 1.12, -0.05, 0.02, { ...SAND, k: 0.9 })
      for (let z = 1.1, i = 0; z < 10; z += 0.52, i++) {
        const u: [number, number] = s > 0 ? [0.9, 1.5 + (i % 2) * 0.35] : [-0.5 - (i % 2) * 0.35, 0.1]
        f.block(m, u[0], z, u[1], Math.min(z + 0.52, 10.02), -0.05, 0.02, { ...SAND, k: 0.86 + 0.14 * noise(i * 2.3, s) })
      }
      f.block(m, s > 0 ? -0.1 : 0, low, s > 0 ? 1 : 1.1, 0.46, 0, 0.13, { ...TRIM, k: 0.86 })
    }
    // small string under the capitals
    cornice(
      m,
      PLAN,
      [
        [0, 0],
        [0.05, 0.02],
        [0.05, 0.07],
        [0, 0.09],
      ],
      Z.cap - 0.1,
      TRIM,
    )
    // entablature: architrave in two steps, frieze, bed mould; then the slab
    cornice(
      m,
      PLAN,
      [
        [-0.25, -0.005],
        [0, 0],
        [0.03, 0],
        [0.03, 0.2],
        [0.06, 0.21],
        [0.06, 0.4],
        [0.12, 0.44],
        [0.13, 0.5],
        [0.02, 0.52],
        [0.02, 1.1],
        [0.08, 1.14],
        [0.1, 1.2],
        [0.17, 1.25],
        [0.2, 1.33],
        [0.32, 1.38],
        [0.32, 1.42],
        [-0.1, 1.42],
      ],
      Z.ent,
      TRIM,
      false,
      false,
    )
    const corona: V2[] = [
      [0, 0],
      [0.44, 0.005],
      [0.46, 0.17],
      [0.5, 0.19],
      [0.58, 0.32],
      [0.6, 0.38],
    ]
    cornice(m, CORONA, corona, 10.6, TRIM)
    cornice(
      m,
      CORONA,
      [
        [0.6, 0.38],
        [0, 0.52],
        [-0.4, 0.55],
      ],
      10.6,
      SOOT,
    )

    // ---- attic: pedestals and side walls, where a hundred years of soot have stayed
    const rust = (u: number, v: number) => 0.5 + 0.42 * noise(u * 0.8 + 3, v * 1.1) + 0.2 * noise(u * 2.7, v * 3.1 + 8),
      attic: Shade = (u, v) => rust(u, v) * corner(Z.top + 0.1 - v + 2.4, 0.25, 0.3) * (v < 12.05 ? 0.8 : 1)
    const step = (x0: number, x1: number, y: number, back: number) => {
      // stacked stones of a pedestal with its cap
      const f = plane(y),
        d = y - back
      pier(m, f, [x0 - 0.12, Z.top - 0.1, x1 + 0.12, 11.55], d, 0.12, PALE, attic)
      pier(m, f, [x0 - 0.06, 11.55, x1 + 0.06, 12.05], d, 0.06, PALE, attic)
      pier(m, f, [x0, 12.05, x1, 13.35], d, 0, PALE, (u, v) => (0.55 + 0.45 * rust(u + 9, v)) * corner(13.3 - v, 0.4, 0.25))
      const path: V2[] = [
        [x0, back],
        [x0, y],
        [x1, y],
        [x1, back],
      ]
      cornice(
        m,
        path,
        [
          [0, 0],
          [0.05, 0.03],
          [0.07, 0.12],
          [0.18, 0.2],
          [0.2, 0.3],
        ],
        13.3,
        { ...PALETRIM, k: 0.78 },
      )
      cornice(
        m,
        path,
        [
          [0.2, 0.3],
          [0.2, 0.34],
          [0.16, 0.42],
          [-0.3, 0.47],
        ],
        13.3,
        SOOT,
      )
    }
    const upEdges = both(2.52, 3.28, 4.73, 5.49),
      sunkUp = sunk(m, up, -2.05, 11.6, 2.05, 19.12, 0.12, null, { ...PALETRIM, k: 0.72 }),
      upAo: Shade = (u, v) =>
        grime(u + 23, v, 0.18) *
        corner(near(u, upEdges), 0.34, 0.15) *
        corner(Z.ent2 - v, 0.45, 0.4) *
        corner(v - 13.75, 0.34, 0.5) *
        behind(u, v, 4, 0.17, 14.95, 19.2)
    field(m, up, [-W.up, Z.top, W.up, Z.ent2 + 0.1], PALE, upAo, { u: upEdges, v: [13.75], holes: [sunkUp] })
    field(
      m,
      plane(Y.up + 0.12),
      [-2.05, 11.6, 2.05, 19.12],
      PALE,
      (u, v) => floor(-2.05, 2.05, 11.6, 19.12)(u, v) * (v < 17 ? corner(Math.abs(u) - 1.6, 0.4, 0.2) : 1),
      { holes: [hole(plane(Y.up + 0.12), 0, 12.35, 1.9, 3.2, 0.28)] },
    )
    for (const s of [-1, 1]) {
      const span = (x0: number, x1: number): [number, number] => [Math.min(s * x0, s * x1), Math.max(s * x0, s * x1)]
      step(...span(4.55, 5.67), 0.0, Y.up + 0.05)
      step(...span(2.34, 3.46), 0.0, Y.up + 0.05)
      step(...span(5.5, 6.2), 0.16, Y.back)
      step(...span(3.3, 4.7), 0.18, Y.up + 0.05)
      step(...span(2.05, 2.5), 0.16, Y.up + 0.05)
      out.put(tuft, [s * 4.0, 0.18, 13.24])
      for (const x of [5.11, 2.9]) {
        pier(m, up, [s * x - 0.44, 13.7, s * x + 0.44, 13.9], 0, 0.25, PALETRIM, () => 0.85)
        pier(m, up, [s * x - 0.41, 13.9, s * x + 0.41, 14.05], 0, 0.225, PALETRIM, () => 0.9)
        pier(
          m,
          up,
          [s * x - 0.38, 14.05, s * x + 0.38, Z.ent2],
          0,
          0.2,
          PALE,
          (u, v) => grime(u + 60, v, 0.16) * corner(Z.cap2 - v, 0.3, 0.25),
        )
        out.put(cap2, [s * x, Y.up, Z.cap2])
      }
      out.put(hang2, [s * 4.0, Y.up, 19.28])
      // wing: low wall, hollow scroll with a rounded coping, pedestal with urn
      const wing = plane(0.48),
        [x0, x1] = span(5.95, 9.3),
        [t0, t1] = span(6.5, 7.95)
      pier(m, wing, [x0, Z.top - 0.1, x1, 13.65], -0.75, 0, PALE, (u, v) => rust(u, v) * corner(13.6 - v, 0.3, 0.2))
      pier(m, wing, [x0, Z.top - 0.1, x1, 11.9], 0, 0.1, PALE, (u, v) => 0.82 * rust(u + 2, v))
      pier(m, wing, [t0, 12.5, t1, 13.35], 0, 0.04, PALE, (u, v) => 0.3 + 0.7 * rust(u + 1, v + 6))
      wing.block(m, x0, 13.6, x1, 13.72, -0.8, 0.06, SOOT)
      const curve = scroll(16),
        ring: V2[] = [[8.15, 13.7], ...[...curve].reverse(), [5.85, 20], [5.85, 13.7]]
      plate(m, wing, s > 0 ? ring : ring.map(q => [-q[0], q[1]] as V2).reverse(), -0.72, 0, PALE, { back: true })
      const line = s > 0 ? curve : curve.map(q => [-q[0], q[1]] as V2).reverse()
      trim(
        m,
        wing,
        line,
        [
          [0, -0.16],
          [0.09, -0.14],
          [0.11, -0.03],
          [0.08, 0.05],
          [-0.8, 0.05],
          [-0.8, -0.16],
        ],
        PALETRIM,
      )
      box(m, [s * 8.74, 0.92, Z.top - 0.1], 1.3, 1.24, 1.0, 0, { ...PALE, k: 0.62 })
      box(m, [s * 8.74, 0.92, 11.8], 1.16, 1.1, 1.65, 0, { ...PALE, k: 0.78 })
      cornice(
        m,
        [
          [s * 8.74 - 0.58, 1.47],
          [s * 8.74 - 0.58, 0.37],
          [s * 8.74 + 0.58, 0.37],
          [s * 8.74 + 0.58, 1.47],
        ],
        [
          [0, 0],
          [0.05, 0.04],
          [0.14, 0.12],
          [0.16, 0.24],
          [0.16, 0.3],
        ],
        13.4,
        { ...PALETRIM, k: 0.8 },
        true,
      )
      box(m, [s * 8.74, 0.92, 13.6], 1.44, 1.38, 0.12, 0, SOOT)
      box(m, [s * 8.74, 0.92, 13.7], 0.6, 0.6, 0.16, 0, PALETRIM)
      out.put(top, [s * 8.74, 0.92, 13.86])
      // the side of the upper storey: plain stone, 1.2 m thick
      const q = new Face(s > 0 ? [W.up, Y.up, 0] : [-W.up, Y.back, 0], [s, 0, 0])
      q.panel(m, 0, Z.top, 1.2, Z.ent2 + 0.1, 0, PALE)
    }
    // the great window with its bracketed roof
    const wy = Y.up + 0.12,
      wf = plane(wy),
      win = leaded(
        {
          w: 1.9,
          h: 3.2,
          arch: 0.28,
          frame: 0.02,
          back: 0.2,
          crown: 0,
          sill: false,
          wall: { ...PALETRIM, k: 0.75 },
          sashes: 3,
          bars: [4, 15],
        },
        true,
      )
    out.put(win.part, [0, wy, 12.35])
    band(m, new Face([0, wy, 12.35], wf.n), 1.9, 3.2, 0.28, 0.3, 0.09, PALETRIM)
    band(m, new Face([0, wy, 12.35], wf.n), 1.9, 3.2, 0.28, 0.07, 0.13, { ...PALETRIM, k: 0.88 }, 0, 0.23)
    wf.block(m, -1.55, 12.05, 1.55, 12.35, 0, 0.2, PALETRIM)
    wf.block(m, -1.2, 15.98, 1.2, 16.14, 0, 0.1, { ...PALETRIM, k: 0.8 })
    const vine = m.verts
    for (let i = 0; i < 7; i++) {
      // scrolling leaves in the frieze over the window
      const x = 0.1 + i * 0.165,
        a = i % 2 ? 0.75 : -0.65
      for (const s of [-1, 1]) {
        leaf(m, wf.at(s * x, 15.84 + (i % 2 ? 0.03 : -0.03), 0.02), wf.n, s > 0 ? a : Math.PI - a, 0.2, 0.09, PALETRIM, 0.4)
        leaf(m, wf.at(s * x, 15.84, 0.01), wf.n, s > 0 ? 0 : Math.PI, 0.2, 0.07, PALETRIM, 0.3)
      }
    }
    carve(m, vine, wf, 0.09, 0.5)
    for (const s of [-1, 1]) {
      // fluted brackets that end in a curl and a small flower
      const x = s * 1.42
      wf.block(m, x - 0.21, 15.62, x + 0.21, 16.14, 0, 0.2, PALETRIM)
      wf.block(m, x - 0.24, 15.54, x + 0.24, 15.62, 0, 0.24, PALETRIM)
      wf.block(m, x - 0.17, 14.85, x + 0.17, 15.54, 0, 0.14, { ...PALETRIM, k: 0.72 })
      for (let i = -1; i < 2; i++) wf.block(m, x + i * 0.12 - 0.035, 14.85, x + i * 0.12 + 0.035, 15.54, 0.13, 0.18, PALETRIM)
      volute(m, wf.at(x, 15.44, 0.17), [1, 0, 0], 0.11, 0.36)
      volute(m, wf.at(x, 14.85, 0.12), [1, 0, 0], 0.09, 0.32)
      const from = m.verts
      flower(m, wf.at(x, 14.62, 0.03), wf.n, 0.14, 6, PALETRIM)
      carve(m, from, wf, 0.1, 0.45)
    }
    const hood: V2[] = [
      [-1.68, wy],
      [-1.68, wy - 0.3],
      [1.68, wy - 0.3],
      [1.68, wy],
    ]
    cornice(
      m,
      hood,
      [
        [-0.4, 0],
        [0, 0],
        [0.04, 0.12],
        [0.12, 0.2],
        [0.24, 0.24],
        [0.25, 0.42],
        [0.31, 0.52],
      ],
      16.14,
      PALETRIM,
    )
    cornice(
      m,
      hood,
      [
        [0.31, 0.52],
        [-0.35, 0.72],
      ],
      16.14,
      SOOT,
    )
    wf.block(m, -0.75, 16.8, 0.75, 17.05, 0, 0.14, { ...PALETRIM, k: 0.75 })

    // ---- upper entablature
    cornice(
      m,
      UPPER,
      [
        [-0.25, -0.005],
        [0.02, 0],
        [0.02, 0.16],
        [0.05, 0.17],
        [0.05, 0.33],
        [0.1, 0.37],
        [0.02, 0.4],
        [0.02, 0.62],
      ],
      Z.ent2,
      PALETRIM,
      false,
      false,
    )
  }

  // the gable itself stands in both versions
  const G = plane(Y.upPil),
    tip = 5.98,
    slope = (Z.apex - Z.top2) / tip,
    body: V2[] = [
      [-5.55, Z.corn2],
      [5.55, Z.corn2],
      [5.55, Z.top2 - 0.1],
      [0, Z.apex - 0.2],
      [-5.55, Z.top2 - 0.1],
    ]
  if (!fine) {
    plate(m, G, body, -1.4, 0, plain(PALE, fine, 0.66), { back: true })
    const spot = Array.from({ length: 8 }, (_, i): V3 => G.at(Math.cos(i * 0.7854) * 0.36, 22.68 + Math.sin(i * 0.7854) * 0.36, 0.07))
    m.face(spot, DARK)
    mould(
      m,
      G,
      [
        [-tip, Z.top2],
        [0, Z.apex],
        [tip, Z.top2],
      ],
      [
        [0, -0.45],
        [0.45, -0.3],
        [0.45, 0],
        [-1.4, 0.02],
      ],
      plain(PALETRIM, fine, 0.82),
    )
    mould(
      m,
      G,
      [
        [-tip, Z.top2],
        [0, Z.apex],
        [tip, Z.top2],
      ],
      [
        [0.45, 0],
        [-1.5, 0.04],
      ],
      COPPER,
    )
    tube(
      m,
      [
        [0, 0.5, Z.apex],
        [0, 0.5, 27.4],
      ],
      0.05,
      3,
      IRON,
    )
    tube(
      m,
      [
        [-0.8, 0.5, 26.7],
        [0.8, 0.5, 26.7],
      ],
      0.05,
      3,
      IRON,
    )
    return out
  }
  const back = plane(0.32),
    eye = Array.from({ length: 20 }, (_, i): V3 => back.at(Math.cos((i / 20) * 6.2832) * 0.34, 22.68 + Math.sin((i / 20) * 6.2832) * 0.34))
  m.face([back.at(-5.4, 21.3), back.at(5.4, 21.3), back.at(5.4, 21.7), back.at(0, 24.1), back.at(-5.4, 21.7)], PALE, [eye])
  reveal(
    m,
    back,
    eye.map(q => back.uv(q)),
    0,
    -0.4,
    PALETRIM,
  )
  m.face(
    eye.map(q => [q[0], q[1] + 0.4, q[2]] as V3),
    DARK,
  )
  latheRing(m, back, 0, 22.68, 0.45, 0.1, 0.07, PALETRIM)
  // level cornice with its blocks, returning along the sides
  const lev: V2[] = [
    [0, 0],
    [0.05, 0.03],
    [0.08, 0.09],
  ]
  cornice(m, UPPER, lev, Z.corn2 - 0.02, { ...PALETRIM, k: 0.8 }, false, false)
  cornice(
    m,
    UPPER,
    [
      [0.08, 0.09],
      [0.08, 0.27],
      [0.36, 0.28],
      [0.37, 0.42],
      [0.43, 0.48],
      [0.48, 0.6],
    ],
    Z.corn2 - 0.02,
    PALETRIM,
  )
  cornice(
    m,
    UPPER,
    [
      [0.48, 0.6],
      [-0.3, 0.66],
    ],
    Z.corn2 - 0.02,
    SOOT,
  )
  teeth(m, new Face([0, Y.upPil - 0.08, 0], [0, -1, 0]), -5.6, 5.6, () => Z.corn2 + 0.1)
  // raking cornices
  const rake: V2[] = [
    [-tip - 0.05, Z.top2 - 0.02],
    [0, Z.apex],
    [tip + 0.05, Z.top2 - 0.02],
  ]
  trim(
    m,
    G,
    rake,
    [
      [-0.25, -0.66],
      [0.02, -0.66],
      [0.06, -0.58],
      [0.08, -0.53],
      [0.08, -0.33],
      [0.36, -0.32],
      [0.37, -0.18],
      [0.44, -0.11],
      [0.48, 0],
    ],
    PALETRIM,
  )
  trim(
    m,
    G,
    rake,
    [
      [0.48, 0],
      [0.46, 0.03],
      [-1.45, 0.03],
      [-1.45, -0.7],
    ],
    COPPER,
  )
  const teethFace = new Face([0, Y.upPil - 0.08, 0], [0, -1, 0]),
    under = 0.53 * Math.hypot(1, slope)
  teeth(m, teethFace, -5.35, -0.25, u => Z.apex + u * slope - under, slope)
  teeth(m, teethFace, 0.25, 5.35, u => Z.apex - u * slope - under, -slope)
  for (const s of [-1, 1])
    // cut ends of the raking cornice at the corners
    skin(
      m,
      [
        [s * (tip + 0.05), Y.upPil - 0.48, 21.6],
        [s * (tip + 0.05), Y.back + 0.05, 21.6],
        [s * (tip + 0.05), Y.back + 0.05, Z.top2 + 0.02],
        [s * (tip + 0.05), Y.upPil - 0.48, Z.top2 + 0.02],
      ],
      PALETRIM,
      [s, 0, 0],
    )
  // back of the gable above the nave roof
  const rear = new Face([0, Y.back, 0], [0, 1, 0])
  m.face([rear.at(-W.up, 11), rear.at(W.up, 11), rear.at(W.up, 21.7), rear.at(0, 24.35), rear.at(-W.up, 21.7)], PALE)
  // cross with clover ends on a small gilded ball
  box(m, [0, 0.35, Z.apex - 0.25], 0.62, 0.5, 0.5, 0, PALETRIM)
  lathe(
    m,
    [0, 0.35, Z.apex + 0.4],
    Array.from({ length: 9 }, (_, i): V2 => [
      Math.cos(-Math.PI / 2 + (Math.PI * i) / 8) * 0.17,
      Math.sin(-Math.PI / 2 + (Math.PI * i) / 8) * 0.17,
    ]),
    16,
    GILT,
  )
  const cz = Z.apex + 0.5,
    y = 0.35,
    mid2 = cz + 1.5,
    h = 0.075,
    bar = (path: V2[], r = 0.02, p: Paint = IRON) =>
      tube(
        m,
        path.map(([x, z]): V3 => [x, y, mid2 + z]),
        r,
        5,
        p,
        true,
      ),
    round = (s: number, w: number, r: number, a: number, b: number) =>
      Array.from({ length: 9 }, (_, i): V2 => {
        const t = ((a + ((b - a) * i) / 8) * Math.PI) / 180
        return [s + Math.cos(t) * r, w + Math.sin(t) * r]
      }),
    /** One arm, along s and across w, ending in a clover leaf. */ arm = (l: number): V2[] => [
      [h, -h],
      [l, -h],
      ...round(l + 0.06, -0.13, 0.085, 150, 390),
      ...round(l + 0.2, 0, 0.095, 240, 480),
      ...round(l + 0.06, 0.13, 0.085, -30, 210),
      [l, h],
      [h, h],
    ]
  bar(arm(0.62))
  bar(arm(0.62).map(([a, b]) => [-a, b] as V2))
  bar(arm(0.6).map(([a, b]) => [b, a] as V2))
  for (const s of [-1, 1])
    bar([
      [s * h, -h],
      [s * h, -1.5],
    ])
  for (let i = 0; i < 4; i++)
    for (const [q, l] of [
      [-0.28, 0.3],
      [0, 0.4],
      [0.28, 0.3],
    ]) {
      const a = Math.PI / 4 + (i * Math.PI) / 2 + q
      bar(
        Array.from({ length: 6 }, (_, k): V2 => {
          const t = 0.1 + (l * k) / 5,
            w = Math.sin(k * 2.2) * 0.022
          return [Math.cos(a) * t - Math.sin(a) * w, Math.sin(a) * t + Math.cos(a) * w]
        }),
        0.012,
        GILT,
      )
    }
  tube(
    m,
    [
      [0, y, mid2 - 0.1],
      [0.1, 1.4, Z.apex - 0.1],
    ],
    0.012,
    4,
    IRON,
  )
  return out
}
