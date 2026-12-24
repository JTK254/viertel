// The two gate houses (Wachthäuser) of the Schloss, one program for both: wachthaus-nord.ts and wachthaus-sued.ts place it.
//
// Each house has two wings that stand at a right angle: one low storey of brick below a tall slate mansard. The houses are mirror
// images across the avenue. So the plan is written once, in metres from the outer corner on the street side: `a` runs west along the
// long outer wall, `b` along the wall to the promenade towards the avenue. `side` turns that into x and y: -1 mirrors it.
import { front, wall, type Opening } from '../../../../../kit/classical.ts'
import { Part, type Context } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, mitres, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

export type House = {
  /** 1: north house. -1: south house, its mirror image. */ side: 1 | -1
  /** Lengths of the two outer walls. */ A: number
  B: number
  /** Depth of the wing along the outer wall, and of the wing along the promenade. */ W1: number
  W2: number
  /** Height of both ridges. */ ridge: number
  /** Height of the lawn round the house. Both houses are measured from their plinths, and the northern one shows more of its own. */ ground: number
  /** Middle, width along a and b, top. */ chimneys: readonly (readonly [a: number, b: number, w: number, d: number, top: number])[]
  /** Waste containers at the wall to the forecourt: place along it, large or small, colour of the lid. */ bins: readonly (readonly [
    b: number,
    large: boolean,
    lid: string,
  ])[]
}

const BRICK: Paint = { mat: 'brick', tint: '#ad6044' },
  STONE: Paint = { mat: 'stone', tint: '#c9b99a' },
  CORNICE: Paint = { mat: 'stone', tint: '#b09a72' },
  PLINTH: Paint = { mat: 'dressed', tint: '#8c7655' },
  STEP: Paint = { mat: 'stone', tint: '#a39c8f' },
  SOFFIT: Paint = { mat: 'plaster', tint: '#cbc4b4' },
  CREAM: Paint = { mat: 'plain', tint: '#ded8c4' },
  WHITE: Paint = { mat: 'plain', tint: '#e6e5e0' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#373a43', uv: 1.35 },
  ZINC: Paint = { mat: 'metal', tint: '#7d858b' },
  GUTTER: Paint = { mat: 'metal', tint: '#3f4448' },
  IRON: Paint = { mat: 'metal', tint: '#25282a' },
  DARK: Paint = { mat: 'plain', tint: '#2b2a28' }
const FRAME = '#e6e5e0'

/** Heights above the ground in front of the house. */
const Z = { plinth: 0.38, slot: 3.7, brick: 3.96, eaves: 4.52, breaks: 6.93, top: 7.2 }
/** The lower roof: distance inside the wall line and height. Its foot is hollow, that is what makes it a mansard of the Schloss. */
const SLOPE: readonly V2[] = [
  [-0.5, Z.eaves],
  [-0.28, 4.62],
  [-0.05, 4.9],
  [0.14, 5.12],
  [0.28, 5.36],
  [0.45, 5.72],
  [0.6, 6.12],
  [0.73, 6.52],
  [0.85, 6.95],
]
const inset = (z: number) => {
  for (let i = 0; i + 1 < SLOPE.length; i++) {
    const [p, q] = [SLOPE[i], SLOPE[i + 1]]
    if (z <= q[1]) return p[0] + ((q[0] - p[0]) * Math.max(0, z - p[1])) / (q[1] - p[1])
  }
  return SLOPE[SLOPE.length - 1][0]
}
/** Clear opening of all windows, the stone round it, and where the opening starts. */
const WIN = { w: 1.16, h: 2.05, z: 1.3, jamb: 0.23, head: 0.2, foot: 0.23 }
const DORMER = { half: 0.68, w: 1.0, h: 1.08, sill: 5.54, front: 0.3 }
const LOOK: WindowLook = {
  w: WIN.w,
  h: WIN.h,
  sill: 0,
  sashes: 2,
  transom: 0.665,
  bars: [2, 4],
  frame: FRAME,
  fw: 0.055,
  deep: 0.2,
  arch: 0,
  room: 'office',
}
const rect =
  (u0: number, v0: number, u1: number, v1: number) =>
  (f: Face, u: number, v: number): V3[] => [f.at(u + u0, v + v0), f.at(u + u1, v + v0), f.at(u + u1, v + v1), f.at(u + u0, v + v1)]
/** The four sides of an opening, from depth d1 in front to depth d0 behind. */
function reveal(m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, d1: number, d0: number, p: Paint) {
  m.paint(p)
  const r: V2[] = [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ]
  r.forEach((a, i) => {
    const b = r[(i + 1) % 4]
    m.face([f.at(a[0], a[1], d1), f.at(b[0], b[1], d1), f.at(b[0], b[1], d0), f.at(a[0], a[1], d0)])
  })
}
/** The same paint, a little lighter or darker: blocks from one quarry are never quite the same. */
const lit = (p: Paint, k: number): Paint => (typeof p === 'string' ? { mat: p, k } : { ...p, k: (p.k ?? 1) * k })

/** Where the bricks lie in the picture of the material 'brick', in 1/1024 of its 1.17 m: 14 courses, every second one shifted. */
const JOINTS = [
    [92, 306, 516, 701, 907, 1116],
    [190, 398, 588, 796, 1007, 1214],
  ],
  COURSE = 1024 / 14,
  TILE = 1.17
/** Bricks that came out of the kiln darker or paler than the rest: the same bricks of the wall once more, each with a tint of its own.
 *  `free` says whether a brick may be changed (0 no, 1 yes, 2 washed pale by the water from a window sill). */
function kiln(
  m: Mesh,
  f: Face,
  L: number,
  z0: number,
  z1: number,
  free: (u0: number, v0: number, u1: number, v1: number) => number,
  seed: string,
) {
  const r = random(seed),
    from = f.o[0] * f.t[0] + f.o[1] * f.t[1], // the picture is laid from the origin of the house, not from the corner of the wall
    px = TILE / 1024
  for (let c = Math.ceil(z0 / (COURSE * px)); (c + 1) * COURSE * px < z1; c++) {
    const row = (((13 - c) % 14) + 14) % 14,
      cuts = JOINTS[row % 2],
      v0 = (c * COURSE + 7) * px,
      v1 = v0 + 60 * px
    for (let n = Math.floor(from / TILE) - 1; n * TILE < from + L; n++)
      for (let i = 0; i < 5; i++) {
        const dice = r(),
          u0 = n * TILE + (cuts[i] + 7) * px - from,
          u1 = n * TILE + (cuts[i + 1] - 7) * px - from
        if (u0 < 0.02 || u1 > L - 0.02) continue
        const how = free(u0, v0, u1, v1),
          k = r()
        if (!how) continue
        if (how === 2 && dice > 0.55) f.panel(m, u0, v0, u1, v1, 0.004, { mat: 'brick', tint: k < 0.5 ? '#b87359' : '#c08d76' })
        else if (dice < 0.075) f.panel(m, u0, v0, u1, v1, 0.004, { mat: 'brick', tint: k < 0.6 ? '#633f39' : '#4e3637' })
        else if (dice < 0.16) f.panel(m, u0, v0, u1, v1, 0.004, { mat: 'brick', tint: k < 0.5 ? '#be6a41' : '#934830' })
      }
  }
}

/** Frame of plain stone blocks round an opening w × h. `foot` is the height of the sill stone, 0 for a door. A dark line shows each joint. */
function frame(m: Mesh, f: Face, w: number, h: number, jamb: number, head: number, foot: number, back: number, seed: string) {
  const r = random(seed),
    D = 0.015,
    W = w / 2 + jamb,
    cuts = [0, h * r.range(0.4, 0.52), h],
    stone = () => lit(STONE, r.range(0.93, 1.05)),
    line = (u0: number, v0: number, u1: number, v1: number) =>
      f.panel(m, u0, v0, u1, v1, D + 0.002, { ...(STONE as object), k: 0.62 } as Paint)
  for (const s of [-1, 1])
    for (let i = 0; i + 1 < cuts.length; i++) {
      const p = stone()
      f.panel(m, s < 0 ? -W : w / 2, cuts[i], s < 0 ? -w / 2 : W, cuts[i + 1], D, p)
      const u = (s * w) / 2,
        q = [f.at(u, cuts[i], D), f.at(u, cuts[i + 1], D), f.at(u, cuts[i + 1], back), f.at(u, cuts[i], back)]
      m.face(s > 0 ? q : q.reverse(), p)
      line(s < 0 ? -W : w / 2, cuts[i + 1] - 0.004, s < 0 ? -w / 2 : W, cuts[i + 1] + 0.004)
    }
  const top = stone()
  f.panel(m, -W, h, W, h + head, D, top)
  m.face([f.at(-w / 2, h, D), f.at(-w / 2, h, back), f.at(w / 2, h, back), f.at(w / 2, h, D)], top)
  if (foot) {
    const p = stone()
    f.panel(m, -W, -foot, W, 0, D, p)
    m.face([f.at(-w / 2, 0, D), f.at(w / 2, 0, D), f.at(w / 2, 0.02, back), f.at(-w / 2, 0.02, back)], p)
    for (const s of [-1, 1]) line(s < 0 ? -W : w / 2, -0.004, s < 0 ? -w / 2 : W, 0.004)
  }
  // the edge that stands proud of the brick
  const z0 = foot ? -foot : 0
  m.paint(STONE)
  m.face([f.at(-W, z0, 0), f.at(-W, z0, D), f.at(-W, h + head, D), f.at(-W, h + head, 0)])
  m.face([f.at(W, z0, D), f.at(W, z0, 0), f.at(W, h + head, 0), f.at(W, h + head, D)])
  m.face([f.at(-W, h + head, D), f.at(W, h + head, D), f.at(W, h + head, 0), f.at(-W, h + head, 0)])
}

/** A window in its stone frame. Origin: middle of the lower edge of the clear opening. */
function windowPart(fine: boolean, seed: string): Part {
  const out = new Part(),
    m = out.m,
    f = front(),
    { w, h, jamb, head, foot } = WIN,
    D = -0.19
  if (!fine) {
    f.panel(m, -w / 2 - jamb, -foot, w / 2 + jamb, h + head, 0.02, STONE)
    out.panes.add(f, -w / 2, 0, w / 2, h, 0.04, { ...LOOK, fw: 0.08 }, 0.5)
    return out
  }
  frame(m, f, w, h, jamb, head, foot, D, seed)
  out.panes.add(f, -w / 2, 0.05, w / 2, h, D, LOOK, random(seed + 'room')())
  // timber that stands in front of the glass: sill board, cross bar, and the strip where the sashes meet
  f.block(m, -w / 2, 0.02, w / 2, 0.075, D, D + 0.12, WHITE)
  const t = 0.05 + (h - 0.05) * LOOK.transom
  f.block(m, -w / 2, t - 0.045, w / 2, t + 0.045, D, D + 0.05, WHITE)
  f.block(m, -w / 2, t + 0.025, w / 2, t + 0.05, D, D + 0.075, WHITE)
  f.block(m, -0.03, 0.07, 0.03, t - 0.04, D, D + 0.03, WHITE)
  f.block(m, -0.03, t + 0.04, 0.03, h, D, D + 0.022, WHITE)
  out.stain('sill', f, -w / 2 - jamb - 0.05, -foot - 0.62, w / 2 + jamb + 0.05, -foot, 0.7)
  return out
}
/** A door that was bricked up long ago: stone frame, brick a hand's breadth behind it. Origin: middle of its foot, `h` up to the lintel. */
function blindDoor(h: number, fine: boolean, seed: string): Part {
  const out = new Part(),
    m = out.m,
    f = front(),
    w = 1.2,
    jamb = 0.31,
    D = -0.12
  if (!fine) {
    f.panel(m, -w / 2 - jamb, 0, w / 2 + jamb, h + 0.23, 0.02, STONE)
    f.panel(m, -w / 2, 0, w / 2, h, 0.03, BRICK)
    return out
  }
  frame(m, f, w, h, jamb, 0.23, 0, D, seed)
  f.panel(m, -w / 2, 0, w / 2, h, D, lit(BRICK, 0.94))
  // the floor of the niche: without it one looks past the plinth through the wall
  m.face([f.at(-w / 2, 0.002, 0.03), f.at(w / 2, 0.002, 0.03), f.at(w / 2, 0.002, D), f.at(-w / 2, 0.002, D)], STONE)
  for (const s of [-1, 1])
    f.block(m, s < 0 ? -w / 2 - jamb - 0.02 : w / 2 - 0.01, 0, s < 0 ? -w / 2 + 0.01 : w / 2 + jamb + 0.02, 0.17, 0, 0.045, STONE)
  return out
}
/** The narrow upright groove beside every corner. */
function slotPart(h: number): Part {
  const out = new Part(),
    f = front()
  reveal(out.m, f, -0.115, 0, 0.115, h, 0, -0.1, BRICK)
  f.panel(out.m, -0.115, 0, 0.115, h, -0.1, lit(BRICK, 0.9))
  return out
}
/** Barred cellar window in the plinth. */
function cellar(): Part {
  const out = new Part(),
    f = front()
  f.panel(out.m, -0.52, 0.05, 0.52, 0.3, 0.064, DARK)
  for (let i = 0; i < 9; i++) f.block(out.m, -0.49 + i * 0.12, 0.05, -0.47 + i * 0.12, 0.3, 0.06, 0.08, IRON)
  f.block(out.m, -0.56, 0.3, 0.56, 0.38, 0.05, 0.085, STEP)
  return out
}

/** Dormer window. The slates sweep up to it from both sides, the white cornice lies on it. Origin: ground, below the middle of its front. */
function dormer(fine: boolean, seed: string): Part {
  const out = new Part(),
    m = out.m,
    f = front(),
    { half: W, w, h, sill, front: y } = DORMER,
    z0 = 5.43,
    top = Z.breaks + 0.02,
    back = (z: number) => Math.max(0, inset(z) - y)
  if (!fine) {
    f.panel(m, -W, z0, W, top, 0, CREAM)
    out.panes.add(f, -w / 2, sill, w / 2, sill + h, 0.02, { ...LOOK, transom: 0, bars: [2, 3], fw: 0.08 }, 0.5)
    for (const s of [-1, 1]) {
      const q = [f.at(s * W, z0, 0), f.at(s * (W + 0.35), z0, -back(z0)), f.at(s * (W + 0.08), top, -back(top)), f.at(s * W, top, 0)]
      m.face(s > 0 ? q : q.reverse(), SLATE)
    }
    return out
  }
  const D = -0.05
  m.face([f.at(-W, z0), f.at(W, z0), f.at(W, top), f.at(-W, top)], CREAM, [rect(-w / 2, 0, w / 2, h)(f, 0, sill)])
  reveal(m, f, -w / 2, sill, w / 2, sill + h, 0, D, CREAM)
  out.panes.add(f, -w / 2, sill, w / 2, sill + h, D, { ...LOOK, transom: 0, bars: [2, 3], fw: 0.05 }, random(seed)())
  f.block(m, -0.028, sill, 0.028, sill + h, D, D + 0.025, WHITE)
  f.block(m, -W - 0.02, z0, W + 0.02, z0 + 0.07, 0, 0.05, CREAM)
  for (const s of [-1, 1]) f.block(m, s < 0 ? -W : W - 0.05, z0, s < 0 ? -W + 0.05 : W, top - 0.12, 0, 0.018, CREAM)
  // zinc below the window, dressed down on to the slates
  const lap = [
    f.at(-W - 0.12, z0 - 0.16, 0.13),
    f.at(W + 0.12, z0 - 0.16, 0.13),
    f.at(W + 0.05, z0 + 0.005, 0.045),
    f.at(-W - 0.05, z0 + 0.005, 0.045),
  ]
  m.face(lap, ZINC)
  const n = 5,
    rows = 8
  for (const s of [-1, 1]) {
    // hollow cheeks: at the bottom they run out far to the side, at the top they stand nearly straight
    m.paint(SLATE)
    const P = (i: number, j: number): V3 => {
      const t = j / rows,
        z = z0 - 0.14 + (top - z0 + 0.14) * t,
        k = i / n
      return f.at(s * (W + (0.12 + 0.42 * (1 - t) ** 1.3) * k ** 1.8), z, -back(z) * k + 0.012 + (z < z0 ? 0.06 * (1 - k) : 0))
    }
    const N = (i: number, j: number): V3 => {
      const p = P(Math.min(n, i + 1), j),
        q = P(Math.max(0, i - 1), j),
        g = P(i, Math.min(rows, j + 1)),
        e = P(i, Math.max(0, j - 1)),
        d1 = [p[0] - q[0], p[1] - q[1], p[2] - q[2]],
        d2 = [g[0] - e[0], g[1] - e[1], g[2] - e[2]],
        c = [d1[1] * d2[2] - d1[2] * d2[1], d1[2] * d2[0] - d1[0] * d2[2], d1[0] * d2[1] - d1[1] * d2[0]],
        l = Math.hypot(c[0], c[1], c[2])
      return l < 1e-7 ? [s, 0, 0] : [(s * c[0]) / l, (s * c[1]) / l, (s * c[2]) / l]
    }
    m.sheet(rows + 1, n + 1, (j, i) => ({ p: P(i, j), n: N(i, j), u: (i / n) * 0.75, v: (j / rows) * 1.6 }), s < 0)
  }
  return out
}

/** A waste container without any marks: 1,100 litres on four castors, or the small one with two wheels. Its back stands at y = 0. */
function container(large: boolean, lid: string): Part {
  const out = new Part(),
    m = out.m,
    body: Paint = { mat: 'plain', tint: '#24282b' },
    top: Paint = { mat: 'plain', tint: lid },
    [w, d, z0, z1] = large ? [1.26, 1.0, 0.24, 1.16] : [0.57, 0.68, 0.06, 0.98],
    /** Corners of a level cut: `k` is the share of the full width. */
    cut = (k: number, z: number, more = 0): V3[] => {
      const x = (w * k) / 2 + more,
        y = (d * k) / 2 + more
      return [
        [-x, -d / 2 - y, z],
        [x, -d / 2 - y, z],
        [x, -d / 2 + y, z],
        [-x, -d / 2 + y, z],
      ]
    },
    skin = (a: V3[], b: V3[], p: Paint) => {
      for (let i = 0; i < 4; i++) m.face([a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]], p)
    }
  m.wear = 0.7
  skin(cut(0.84, z0), cut(0.97, z1), body)
  m.face([...cut(0.84, z0)].reverse(), body)
  // the rim, then the lid, which falls towards the front
  skin(cut(0.97, z1 - 0.05, 0.04), cut(0.97, z1, 0.045), body)
  m.face([...cut(0.97, z1 - 0.05, 0.04)].reverse(), body)
  const rim = cut(0.97, z1, 0.05),
    dome = cut(0.86, z1 + 0.1).map(([x, y, z], i): V3 => [x, y, i < 2 ? z - 0.03 : z])
  skin(rim, dome, top)
  m.face(dome, top)
  const wheel = (x: number, y: number, r: number) =>
    tube(
      m,
      [
        [x - 0.025, y, r],
        [x + 0.025, y, r],
      ],
      r,
      9,
      { mat: 'plain', tint: '#17181a' },
      true,
    )
  if (large) {
    for (const x of [-0.42, 0.42])
      for (const y of [-0.2, -0.82]) {
        wheel(x, y, 0.09)
        box(m, [x, y, 0.14], 0.08, 0.06, 0.12, 0, IRON)
      }
    for (const x of [-0.66, 0.66]) box(m, [x, -0.5, z1 - 0.2], 0.07, 0.09, 0.09, 0, body, true)
  } else for (const x of [-0.24, 0.24]) wheel(x, -0.1, 0.1)
  return out
}

/** The way in, in the round corner of the court: white panelled leaves, three round steps, two rails, a lantern. Origin: ground, middle of the frame's front. */
function entrance(fine: boolean, ground: number): Part {
  const out = new Part(),
    m = out.m,
    f = front(),
    sill = 0.54,
    w = 1.24,
    h = 3.34 - sill,
    g = new Face([0, 0, sill], [0, -1, 0]),
    D = -0.16,
    W = w / 2 + 0.28
  if (!fine) {
    f.panel(m, -W, 0, W, 3.55, 0.01, STONE)
    f.panel(m, -w / 2, sill, w / 2, 3.34, 0.02, WHITE)
    return out
  }
  frame(m, g, w, h, 0.28, 0.21, 0, D, 'entrance')
  f.panel(m, -W, -0.4, W, sill, 0.0, STEP)
  f.block(m, -0.24, 3.3, 0.24, 3.62, -0.02, 0.05, STONE)
  // frame closes against the round wall behind it
  for (const s of [-1, 1]) {
    const q = [f.at(s * W, -0.4, 0.015), f.at(s * W, -0.4, -0.3), f.at(s * W, 3.55, -0.3), f.at(s * W, 3.55, 0.015)]
    m.face(s > 0 ? q : q.reverse(), STONE)
  }
  m.face([f.at(-W, 3.55, 0.015), f.at(W, 3.55, 0.015), f.at(W, 3.56, -0.34), f.at(-W, 3.56, -0.34)], STONE)
  const bar = (u0: number, v0: number, u1: number, v1: number, d: number, p: Paint = WHITE) => f.block(m, u0, v0, u1, v1, D, D + d, p)
  f.panel(m, -w / 2, sill, w / 2, 3.34, D, WHITE)
  out.panes.add(f, -w / 2 + 0.06, 2.78, w / 2 - 0.06, 3.28, D + 0.012, { ...LOOK, transom: 0, bars: [2, 1], fw: 0.04, room: 'dark' }, 0.3)
  bar(-w / 2, 2.68, w / 2, 2.78, 0.08)
  bar(-w / 2, 3.28, w / 2, 3.34, 0.04)
  for (const s of [-1, 1]) {
    const u = (k: number) => (s < 0 ? -k : k),
      span = (k0: number, k1: number) => [Math.min(u(k0), u(k1)), Math.max(u(k0), u(k1))] as const
    bar(...(([a, b]) => [a, sill, b, 3.3] as const)(span(0.56, 0.62)), 0.05)
    // each leaf: a tall panel, a middle rail, two low ones
    for (const [v0, v1] of [
      [0.66, 0.96],
      [1.02, 1.38],
      [1.5, 2.58],
    ]) {
      const [a, b] = span(0.1, 0.5)
      bar(a, v0, b, v1, 0.018)
      // the field lies inside a narrow groove, which is all shadow
      f.panel(m, a + 0.035, v0 + 0.035, b - 0.035, v1 - 0.035, D + 0.0185, lit(WHITE, 0.6))
      f.panel(m, a + 0.047, v0 + 0.047, b - 0.047, v1 - 0.047, D + 0.021, lit(WHITE, 0.97))
    }
    bar(...(([a, b]) => [a, sill, b, 0.64] as const)(span(0.03, 0.56)), 0.03)
    const [a, b] = span(0.05, 0.075)
    f.block(m, a, 1.36, b, 1.56, D, D + 0.05, ZINC)
  }
  bar(-0.03, sill, 0.03, 2.68, 0.035)
  // steps
  for (let z = sill, r = 0.8; z > ground + 0.03; z -= 0.18, r += 0.21) {
    lathe(
      m,
      [0, 0.1, z - 0.18],
      [
        [r - 0.02, 0],
        [r - 0.02, 0.13],
        [r, 0.14],
        [r, 0.17],
        [r - 0.015, 0.18],
        [0, 0.18],
      ],
      18,
      lit(STEP, 0.94 + r * 0.06),
      Math.PI,
      Math.PI * 2,
    )
  }
  // What one walks on is a slope, as at the Schloss, and a little flatter than the steps: on one as steep as they are (41 degrees) a walker
  // got stuck at a stroll. It goes on below the paving, or its foot would be a kerb.
  const low = ground - 0.2
  lathe(
    out.hit,
    [0, 0.1, 0],
    [
      [0.6 + (sill - low) * 1.5, low],
      [0.6, sill],
      [0, sill],
    ],
    9,
    undefined,
    Math.PI,
    Math.PI * 2,
  )
  for (const s of [-1, 1])
    tube(
      m,
      [
        [s * 1.0, -0.02, 1.52],
        [s * 0.98, -0.3, 1.46],
        [s * 0.96, -0.95, 1.06],
        [s * 0.96, -1.06, 0.98],
        [s * 0.96, -1.08, ground],
      ],
      0.018,
      6,
      IRON,
    )
  // lantern on an arm, to the right of the door
  const x = 1.12,
    y = -0.24,
    z = 2.55
  tube(
    m,
    [
      [x, 0.12, z - 0.18],
      [x, -0.05, z - 0.2],
      [x, y, z - 0.08],
    ],
    0.016,
    6,
    IRON,
  )
  lathe(
    m,
    [x, y, z - 0.08],
    [
      [0.03, 0],
      [0.07, 0.03],
      [0.07, 0.05],
    ],
    6,
    IRON,
  )
  lathe(
    m,
    [x, y, z - 0.03],
    [
      [0.065, 0],
      [0.115, 0.3],
    ],
    6,
    // by day the glass is dull and only mirrors a little sky
    { mat: 'lacquer', tint: '#59605f' },
  )
  for (let i = 0; i < 6; i++) {
    const t = (i / 6) * Math.PI * 2,
      c = Math.cos(t),
      q = Math.sin(t)
    tube(
      m,
      [
        [x + c * 0.067, y + q * 0.067, z - 0.03],
        [x + c * 0.118, y + q * 0.118, z + 0.27],
      ],
      0.008,
      4,
      IRON,
    )
  }
  lathe(
    m,
    [x, y, z + 0.27],
    [
      [0.14, 0],
      [0.13, 0.03],
      [0.05, 0.13],
      [0.03, 0.18],
      [0, 0.22],
    ],
    6,
    IRON,
  )
  return out
}

export function wachthaus(o: House, { fine }: Context): Part {
  const out = new Part(),
    m = out.m,
    { side: s, A, B, W1, W2, ground } = o,
    /** Court walls stand back behind the eaves; the piers at their ends do not. */ BACK = 0.8,
    PIER = 0.69,
    /** Radius of the round corner in the court, and half the width of the door frame that cuts it off. */ R = 1.66,
    DOOR = 0.9,
    xy = ([a, b]: V2): V2 => [s * a, b],
    ring = (list: readonly V2[]) => (s > 0 ? list.map(xy) : list.map(xy).reverse())
  /** Wall from p to q in the order of the north house. `at` lists what hangs in it by the distance from p. */
  const side = (p: V2, q: V2, at: readonly (Omit<Opening, 'u'> & { t: number })[] = [], z0 = -0.5, z1 = Z.brick + 0.06) => {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]),
      [a, b] = s > 0 ? [xy(p), xy(q)] : [xy(q), xy(p)],
      list = at.map(({ t, ...e }) => ({ ...e, u: s > 0 ? t : L - t }))
    const f = wall(out, a, b, z0, z1, BRICK, list, fine)
    if (fine && L > 1) {
      const holes = list.map(e => {
        const q = e.ring(f, e.u, e.v).map(p => f.uv(p))
        return [Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1]))]
      })
      kiln(
        m,
        f,
        L,
        Z.plinth,
        Z.brick,
        (u0, v0, u1, v1) =>
          holes.some(h => u1 > h[0] - 0.01 && u0 < h[2] + 0.01 && v1 > h[1] - 0.01 && v0 < h[3] + 0.01)
            ? 0
            : holes.some(h => h[1] > 1 && v1 < h[1] && u1 > h[0] && u0 < h[2])
              ? 2
              : 1,
        'bricks' + s + p + q,
      )
    }
    return { f, L, u: (t: number) => (s > 0 ? t : L - t) }
  }

  // ---- what hangs in the walls
  const wins = ['a', 'b', 'c'].map(k => windowPart(fine, 'window ' + k)),
    r = random('wachthaus' + s),
    { w, h, z, jamb, head, foot } = WIN,
    win = (t: number) => ({ t, v: z, part: r.pick(wins), ring: rect(-w / 2 - jamb, -foot, w / 2 + jamb, h + head) }),
    foot0 = ground + 0.08,
    low = blindDoor(3.32 - foot0, fine, 'low'),
    high = blindDoor(2.93, fine, 'high'),
    /** Reaches the ground at the ends of the wings, stands on the plinth in the court. */
    blind = (t: number, court: boolean) => ({
      t,
      v: court ? Z.plinth + 0.01 : foot0,
      part: court ? high : low,
      ring: rect(-0.91, 0, 0.91, court ? 3.16 : 3.55 - foot0),
    }),
    groove = slotPart(Z.slot - Z.plinth),
    slot = (t: number) => ({ t, v: Z.plinth, part: groove, ring: rect(-0.115, 0, 0.115, Z.slot - Z.plinth) }),
    slots = (L: number) => (fine ? [slot(0.735), slot(L - 0.735)] : [])

  // ---- outer walls
  const long = side([0, 0], [A, 0], [...[-3, -2, -1, 0, 1, 2, 3].map(k => win(A / 2 + k * 2.28)), ...slots(A)])
  if (fine) for (const k of [-2, -1, 0.05, 1, 2]) out.on(long.f, cellarPart(), long.u(A / 2 + k * 2.28 + 0.1), 0)
  for (const [p, q] of [
    [
      [A, 0],
      [A, W1],
    ],
    [
      [W2, B],
      [0, B],
    ],
  ] as [V2, V2][]) {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1])
    side(p, q, [win(L / 2 - 2.33), blind(L / 2, false), win(L / 2 + 2.33), ...slots(L)])
  }
  // the wall to the promenade: its middle stands a hand's breadth forward
  const [m0, m1] = [B / 2 - 2.06, B / 2 + 2.06],
    P = 0.1
  side([0, B], [0, m1], [win(B - B / 2 - 6.27), win(B / 2 - 3.17), ...(fine ? [slot(0.735)] : [])])
  side([0, m1], [-P, m1])
  side([-P, m1], [-P, m0], [win(2.06)])
  side([-P, m0], [0, m0])
  side([0, m0], [0, 0], [win(m0 - B / 2 + 3.17), win(m0 - B / 2 + 6.27), ...(fine ? [slot(m0 - 0.735)] : [])])

  // ---- court: piers at both ends, plain walls behind them, and a round corner with the door
  const c: V2 = [W2 - BACK, W1 - BACK], // where the two walls would meet
    mid: V2 = [c[0] + R, c[1] + R]
  side([A, W1], [A - PIER, W1])
  side([A - PIER, W1], [A - PIER, c[1]])
  side([W2, B - PIER], [W2, B])
  side([c[0], B - PIER], [W2, B - PIER])
  const L1 = A - PIER - mid[0],
    L2 = B - PIER - mid[1]
  side([A - PIER, c[1]], [mid[0], c[1]], [win(L1 + R - 7.15), blind(L1 + R - 4.95, true), win(L1 + R - 2.7)])
  side([c[0], mid[1]], [c[0], B - PIER], [win(2.6 - R), blind(4.8 - R, true), win(Math.min(L2 - 0.85, 6.95 - R))])
  const arc = (t: number, rr = R): V2 => [mid[0] - rr * Math.sin(t), mid[1] - rr * Math.cos(t)], // t from 0 to a quarter turn
    half = Math.asin(DOOR / R),
    round = (t0: number, t1: number, z0: number, z1: number) => {
      const n = fine ? 6 : 2
      m.paint(BRICK)
      m.sheet(
        2,
        n + 1,
        (j, i) => {
          const t = t0 + ((t1 - t0) * (s > 0 ? i : n - i)) / n,
            q = xy(arc(t))
          return { p: [q[0], q[1], j ? z1 : z0], n: [s * Math.sin(t), Math.cos(t), 0], u: s * R * t, v: j ? z1 : z0 }
        },
        false,
      )
    }
  round(0, Math.PI / 4 - half, -0.5, Z.brick + 0.06)
  round(Math.PI / 4 + half, Math.PI / 2, -0.5, Z.brick + 0.06)
  round(Math.PI / 4 - half, Math.PI / 4 + half, 3.5, Z.brick + 0.06)
  const k = R * Math.cos(half),
    door = xy([mid[0] - k * Math.SQRT1_2, mid[1] - k * Math.SQRT1_2])
  // the door looks away from both wings: south-west at the north house, north-west at the south house
  out.put(entrance(fine, ground), [door[0], door[1], 0], Math.atan2(s, -1))
  // flat ceiling below the eaves of the court
  m.face(
    ring([
      [A - PIER, W1],
      [A - PIER, c[1]],
      [mid[0], c[1]],
      ...(fine ? [0.25, 0.5, 0.75].map(t => arc((t * Math.PI) / 2)) : [arc(Math.PI / 4)]),
      [c[0], mid[1]],
      [c[0], B - PIER],
      [W2, B - PIER],
      [W2, W1],
    ]).map(q => [q[0], q[1], Z.brick + 0.04] as V3),
    SOFFIT,
  )

  // ---- plinth, open where a door goes down to the ground
  const base: V2[] = fine
      ? [
          [0.06, -0.5],
          [0.06, Z.plinth - 0.05],
          [0.02, Z.plinth],
          [-0.02, Z.plinth],
        ]
      : [
          [0.06, -0.5],
          [0.06, Z.plinth],
          [0, Z.plinth],
        ],
    run = (list: readonly V2[]) => sweep(m, ring(list), base, 0, PLINTH, false, false)
  run([
    [W2 / 2 - 0.91, B],
    [0, B],
    [0, m1],
    [-P, m1],
    [-P, m0],
    [0, m0],
    [0, 0],
    [A, 0],
    [A, W1 / 2 - 0.91],
  ])
  run([[A, W1 / 2 + 0.91], [A, W1], [A - PIER, W1], [A - PIER, c[1]], [mid[0], c[1]], arc(0.1), arc(Math.PI / 4 - half)])
  run([arc(Math.PI / 4 + half), arc(Math.PI / 2 - 0.1), [c[0], mid[1]], [c[0], B - PIER], [W2, B - PIER], [W2, B], [W2 / 2 + 0.91, B]])

  // ---- eaves. The corner in the court is cut off a little, and the slates sweep round it
  const CUT = 0.3,
    eaves = ring([
      [0, 0],
      [A, 0],
      [A, W1],
      [W2 + CUT, W1],
      [W2, W1 + CUT],
      [W2, B],
      [0, B],
    ])
  sweep(
    m,
    eaves,
    fine
      ? [
          [-0.02, 3.9],
          [0.035, 3.95],
          [0.035, 4.0],
          [0.075, 4.02],
          [0.075, 4.05],
          [0.14, 4.1],
          [0.15, 4.13],
          [0.27, 4.135],
          [0.28, 4.15],
          [0.28, 4.23],
          [0.31, 4.25],
          [0.33, 4.3],
          [0.4, 4.35],
          [0.42, 4.38],
          [0.3, 4.4],
        ]
      : [
          [0, 3.92],
          [0.27, 4.14],
          [0.42, 4.38],
        ],
    0,
    CORNICE,
    true,
  )
  sweep(
    m,
    eaves,
    fine
      ? [
          [0.36, 4.37],
          [0.44, 4.375],
          [0.51, 4.41],
          [0.55, 4.47],
          [0.56, 4.53],
          [0.57, 4.55],
          [0.55, 4.55],
          [0.53, 4.47],
          [0.46, 4.42],
        ]
      : [
          [0.42, 4.38],
          [0.56, 4.53],
          [0.5, 4.54],
        ],
    0,
    GUTTER,
    true,
  )
  if (fine)
    sweep(
      m,
      eaves,
      [
        [0.4, 4.352],
        [0.435, 4.352],
        [0.435, 4.378],
        [0.4, 4.378],
      ],
      0,
      ZINC,
      true,
    )

  // ---- lower roof
  const off = mitres(eaves, true),
    N = eaves.length,
    out2 = (i: number, d: number): V2 => {
      const q = eaves[(i + N) % N],
        e = off[(i + N) % N]
      return [q[0] + e[0] * d, q[1] + e[1] * d]
    },
    rows = fine ? SLOPE : [SLOPE[0], SLOPE[2], SLOPE[4], SLOPE[6], SLOPE[8]],
    near = (i: number) => Math.hypot(eaves[(i + 1) % N][0] - eaves[i % N][0], eaves[(i + 1) % N][1] - eaves[i % N][1]) < 0.6
  m.paint(SLATE)
  for (let i = 0; i < N; i++) {
    const p = eaves[i],
      q = eaves[(i + 1) % N],
      L = Math.hypot(q[0] - p[0], q[1] - p[1]),
      t: V2 = [(q[0] - p[0]) / L, (q[1] - p[1]) / L],
      n: V2 = [t[1], -t[0]],
      /** Beside the cut corner the light turns gradually, elsewhere every side has its own. */
      way = (j: number): V2 => {
        const smooth = j ? near(i) || near((i + 1) % N) : near(i) || near((i + N - 1) % N)
        if (!smooth) return n
        const e = off[(i + j) % N],
          l = Math.hypot(e[0], e[1])
        return [e[0] / l, e[1] / l]
      }
    let v = 0
    const vs = rows.map((r, j) => (j ? (v += Math.hypot(r[0] - rows[j - 1][0], r[1] - rows[j - 1][1])) : 0))
    m.sheet(rows.length, 2, (j, e) => {
      const a = rows[Math.max(0, j - 1)],
        b = rows[Math.min(rows.length - 1, j + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        d = out2(i + e, -rows[j][0]),
        g = way(e)
      return {
        p: [d[0], d[1], rows[j][1]],
        n: [(g[0] * (b[1] - a[1])) / l, (g[1] * (b[1] - a[1])) / l, (b[0] - a[0]) / l],
        u: (d[0] - p[0]) * t[0] + (d[1] - p[1]) * t[1] + i * 0.37,
        v: vs[j],
      }
    })
  }

  // ---- dormers, and the white cornice that lies on them and runs on where the roof breaks
  const looks = ['a', 'b'].map(k => dormer(fine, 'dormer ' + k)),
    IN = 0.8, // the cornice stands this far inside the wall line, 0.24 over a dormer
    FORE = 0.24,
    H = DORMER.half + 0.05,
    rows4: { p: V2; q: V2; at: number[] }[] = [
      { p: [0, 0], q: [A, 0], at: [-4.6, -1.53, 1.53, 4.6].map(d => A / 2 + d) },
      { p: [A, 0], q: [A, W1], at: [W1 / 2] },
      { p: [A, W1], q: [W2 + CUT, W1], at: [A - W2 - 5.2, A - W2 - 1.92] },
      { p: [W2 + CUT, W1], q: [W2, W1 + CUT], at: [] },
      { p: [W2, W1 + CUT], q: [W2, B], at: [1.7 - CUT, 5.03 - CUT] },
      { p: [W2, B], q: [0, B], at: [W2 / 2] },
      { p: [0, B], q: [0, 0], at: [6.27, 3.17, 0, -3.17, -6.27].map(d => B / 2 - d).sort((a, b) => a - b) },
    ],
    corners = rows4.map(e => e.p),
    inward = mitres(corners, true),
    path: V2[] = []
  rows4.forEach(({ p, q, at }, i) => {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]),
      t: V2 = [(q[0] - p[0]) / L, (q[1] - p[1]) / L],
      n: V2 = [-t[1], t[0]], // into the house
      on = (d: number, e: number): V2 => [p[0] + t[0] * d + n[0] * e, p[1] + t[1] * d + n[1] * e]
    path.push([p[0] - inward[i][0] * IN, p[1] - inward[i][1] * IN])
    for (const d of at) {
      path.push(on(d - H - 0.13, IN), on(d - H, FORE), on(d + H, FORE), on(d + H + 0.13, IN))
      const u = xy(on(d, DORMER.front)),
        look: V2 = [-n[0] * s, -n[1]]
      out.put(r.pick(looks), [u[0], u[1], 0], Math.atan2(look[1], look[0]) + Math.PI / 2)
      // slates over the dormer, almost flat
      const lid = ring([
        on(d - H - 0.33, IN + 0.02),
        on(d - H - 0.15, FORE - 0.17),
        on(d + H + 0.15, FORE - 0.17),
        on(d + H + 0.33, IN + 0.02),
      ])
      const zz = (q: V2) => {
        const e = (q[0] * s - p[0]) * n[0] + (q[1] - p[1]) * n[1]
        return Z.top + 0.015 + (e > 0.5 ? 0.12 : 0)
      }
      m.face(
        lid.map(q => [q[0], q[1], zz(q)] as V3),
        SLATE,
      )
    }
  })
  sweep(
    m,
    ring(path),
    fine
      ? [
          [-0.12, 6.9],
          [0.02, 6.91],
          [0.02, 6.99],
          [0.05, 7.0],
          [0.05, 7.02],
          [0.08, 7.04],
          [0.12, 7.07],
          [0.13, 7.1],
          [0.16, 7.11],
          [0.16, 7.17],
          [0.05, 7.175],
        ]
      : [
          [0, 6.9],
          [0.16, 7.12],
          [0.16, 7.2],
          [0, 7.21],
        ],
    0,
    CREAM,
    true,
  )
  if (fine)
    sweep(
      m,
      ring(path),
      [
        [0.05, 7.172],
        [0.195, 7.172],
        [0.195, 7.198],
        [0.1, 7.225],
      ],
      0,
      SLATE,
      true,
    )

  // ---- upper roof: two ridges of the same height that meet above the corner
  const E = 0.6, // its edge lies this far inside the wall line
    ridge = o.ridge,
    zE = Z.top + 0.015,
    edge = corners.map((p, i): V2 => [p[0] - inward[i][0] * E, p[1] - inward[i][1] * E]),
    top: V2 = [W2 / 2, W1 / 2],
    end1: V2 = [A - W1 / 2, W1 / 2],
    end2: V2 = [W2 / 2, B - W2 / 2],
    roof = (list: [V2, number][]) => {
      const q = list.map(([p, z]) => [...xy(p), z] as V3)
      m.face(s > 0 ? q : q.reverse(), SLATE)
    }
  roof([
    [edge[0], zE],
    [edge[1], zE],
    [end1, ridge],
    [top, ridge],
  ])
  roof([
    [edge[1], zE],
    [edge[2], zE],
    [end1, ridge],
  ])
  roof([
    [edge[2], zE],
    [edge[3], zE],
    [top, ridge],
    [end1, ridge],
  ])
  roof([
    [edge[3], zE],
    [edge[4], zE],
    [top, ridge],
  ])
  roof([
    [edge[4], zE],
    [edge[5], zE],
    [end2, ridge],
    [top, ridge],
  ])
  roof([
    [edge[5], zE],
    [edge[6], zE],
    [end2, ridge],
  ])
  roof([
    [edge[6], zE],
    [edge[0], zE],
    [top, ridge],
    [end2, ridge],
  ])
  for (const [a, b, w, d, t] of o.chimneys) {
    const [x, y] = xy([a, b])
    box(m, [x, y, 7.6], w, d, t - 7.6, 0, lit(BRICK, 0.85))
    if (!fine) continue
    // the sheet metal at its foot follows the slope of the roof
    const across = b < W1, // the ridge runs along a, the roof falls along b
      fall = (ridge - zE) / ((across ? W1 : W2) / 2 - E),
      k = across ? 1 : 0,
      [hw, hd] = [w / 2 + 0.02, d / 2 + 0.02],
      crest = across ? W1 / 2 : (s * W2) / 2,
      lie = (q: V2) => ridge - Math.abs(q[k] - crest) * fall,
      corner: V2[] = [
        [x - hw, y - hd],
        [x + hw, y - hd],
        [x + hw, y + hd],
        [x - hw, y + hd],
      ]
    corner.forEach((q, i) => {
      const e = corner[(i + 1) % 4],
        t = (crest - q[k]) / (e[k] - q[k]),
        line: V2[] = t > 0 && t < 1 ? [q, [q[0] + (e[0] - q[0]) * t, q[1] + (e[1] - q[1]) * t], e] : [q, e]
      m.face([...line.map(p => [p[0], p[1], lie(p) - 0.1] as V3), ...line.map(p => [p[0], p[1], lie(p) + 0.13] as V3).reverse()], ZINC)
    })
    box(m, [x, y, t - 0.16], w + 0.06, d + 0.06, 0.08, 0, lit(BRICK, 0.8), true)
    box(m, [x, y, t], w + 0.14, d + 0.14, 0.07, 0, { mat: 'concrete', tint: '#6f7468' }, true)
  }
  if (fine) {
    // rain pipes
    for (const [p, q] of [
      [[A - PIER / 2, W1 + 0.1] as V2, [A - PIER / 2, W1 + 0.42] as V2],
      [[W2 + 0.1, B - PIER / 2] as V2, [W2 + 0.42, B - PIER / 2] as V2],
      [[-0.1, 0.3] as V2, [-0.42, 0.3] as V2],
    ]) {
      const [x, y] = xy(p),
        [X, Y] = xy(q)
      tube(
        m,
        [
          [X, Y, 4.42],
          [X, Y, 4.05],
          [x, y, 3.72],
          [x, y, ground + 0.62],
          [x, y, ground + 0.02],
        ],
        0.05,
        8,
        ZINC,
      )
      for (const zz of [3.5, 1.9, 0.6])
        lathe(
          m,
          [x, y, zz],
          [
            [0.062, 0],
            [0.062, 0.05],
          ],
          8,
          ZINC,
        )
    }
  }

  for (const [b, large, lid] of o.bins) {
    const at: V3 = [s * (A + 0.12), b, ground]
    if (fine) out.put(container(large, lid), at, (s * Math.PI) / 2)
    box(out.hit, [at[0] + s * 0.5, b, ground], 1, large ? 1.3 : 0.6, 1.2)
  }

  // Between two faces a hair of daylight can shine through the empty house. A dark box behind the walls stops it.
  if (fine)
    prism(
      m,
      ring([
        [0.35, 0.35],
        [A - 0.35, 0.35],
        [A - 0.35, c[1] - 0.35],
        [c[0] + 0.2, c[1] - 0.35],
        [c[0] - 0.35, c[1] + 0.2],
        [c[0] - 0.35, B - 0.35],
        [0.35, B - 0.35],
      ]),
      -0.5,
      4.5,
      DARK,
    )

  // ---- what you bump into
  prism(
    out.hit,
    ring([
      [0, 0],
      [A, 0],
      [A, W1],
      [A - PIER, W1],
      [A - PIER, c[1]],
      arc(Math.PI / 4 - half),
      arc(Math.PI / 4 + half),
      [c[0], B - PIER],
      [W2, B - PIER],
      [W2, B],
      [0, B],
    ]),
    -0.5,
    Z.eaves,
  )
  return out
}
let barred: Part | undefined
const cellarPart = () => (barred ??= cellar())
