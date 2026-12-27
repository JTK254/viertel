// What the university buildings on Einsteinstraße share: slabs of washed concrete with their joints, dark grooves between the storeys, bands of
// windows with blind boxes and louvres, plain sheets of metal. Lengths along a wall count from its left end, seen from outside.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, random, sweep, prism, tube, type Random } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

type Coat = Exclude<Paint, string>
/** Washed concrete: pebbles in light grey cement. */
export const SLAB: Coat = { mat: 'roof-flat', tint: '#9d9a92', uv: 1.5 },
  SEAM: Paint = { mat: 'concrete', tint: '#7a756d' },
  /** The recess that runs round the house below every storey. */ GROOVE: Paint = { mat: 'paint', tint: '#464446' },
  FOOT: Paint = { mat: 'concrete', tint: '#4b4a47' },
  /** Set-back foot of the houses, always in the shade: almost black on every photo. */ RECESS: Paint = {
    mat: 'concrete',
    tint: '#25241f',
  },
  /** Aluminium that has stood in the rain for fifty years. */ ALU: Paint = { mat: 'paint', tint: '#a3a8a7' },
  POST: Paint = { mat: 'paint', tint: '#545652' },
  MULLION: Paint = { mat: 'paint', tint: '#42443f' },
  RAIL: Paint = { mat: 'paint', tint: '#686a66' },
  BOX: Paint = { mat: 'paint', tint: '#8d9190' },
  /** Over the windows of the tower: slats, the shade between them, the sheet above, and all three as one from afar. */ SLAT: Paint = {
    mat: 'paint',
    tint: '#7e8281',
  },
  GAPS: Paint = { mat: 'paint', tint: '#303233' },
  HEAD: Paint = { mat: 'paint', tint: '#1b1d1d' },
  SHEET: Paint = { mat: 'paint', tint: '#5a5d5b' },
  LOUVRE: Paint = { mat: 'paint', tint: '#5c5f5e' },
  DARK: Paint = { mat: 'paint', tint: '#2d3032' },
  STEEL: Paint = { mat: 'metal', tint: '#8d9496' },
  TAR: Paint = { mat: 'roof-flat', tint: '#383838' },
  CREAM: Paint = { mat: 'plaster', tint: '#d8d3bb' }

export const far = (a: V2, b: V2) => Math.hypot(b[0] - a[0], b[1] - a[1])
/** The wall from a to b as a sheet of paper; outside lies on the right of the way. */
export const side = (a: V2, b: V2, z = 0) => {
  const l = far(a, b)
  return new Face([a[0], a[1], z], [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0])
}
export const quad = (f: Face, u0: number, v0: number, u1: number, v1: number, d = 0): V3[] => [
  f.at(u0, v0, d),
  f.at(u1, v0, d),
  f.at(u1, v1, d),
  f.at(u0, v1, d),
]
/** Even steps from a to b, both included. */
export const steps = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)

const HALF = 0.009
/** Height of the grooves of the tower, read off the photo of 2025: 0.13 m. */
export const GAP = 0.13
/** One course of slabs between the joints `us`. Every slab has a shade of its own, and the joint is a strip beside it and not a line on top of it, so
 *  that nothing can flicker from afar. */
export function course(m: Mesh, f: Face, us: readonly number[], v0: number, v1: number, p: Coat, r: Random, fine: boolean, d = 0) {
  if (!fine) return m.face(quad(f, us[0], v0, us[us.length - 1], v1, d), p)
  for (let i = 0; i + 1 < us.length; i++) {
    const a = us[i] + (i ? HALF : 0),
      b = us[i + 1] - (i + 2 < us.length ? HALF : 0)
    m.face(quad(f, a, v0, b, v1, d), { ...p, k: (p.k ?? 1) * r.range(0.94, 1.03) })
    if (i) m.face(quad(f, us[i] - HALF, v0, us[i] + HALF, v1, d), SEAM)
  }
}
/** Several courses with level joints between them. */
export function courses(m: Mesh, f: Face, us: readonly number[], vs: readonly number[], p: Coat, r: Random, fine: boolean, d = 0) {
  if (!fine) return m.face(quad(f, us[0], vs[0], us[us.length - 1], vs[vs.length - 1], d), p)
  for (let i = 0; i + 1 < vs.length; i++) {
    course(m, f, us, vs[i] + (i ? HALF : 0), vs[i + 1] - (i + 2 < vs.length ? HALF : 0), p, r, fine, d)
    if (i) {
      const cuts = us.flatMap((u, k) => (k && k + 1 < us.length ? [u - HALF, u + HALF] : [u]))
      for (let k = 0; k + 1 < cuts.length; k++) m.face(quad(f, cuts[k], vs[i] - HALF, cuts[k + 1], vs[i] + HALF, d), SEAM)
    }
  }
}
/** A groove round a house at height z, `h` high and `d` deep. */
export const groove = (m: Mesh, ring: readonly V2[], z: number, h = GAP, d = 0.05, p: Paint = GROOVE) =>
  sweep(
    m,
    ring,
    [
      [0, 0],
      [-d, 0],
      [-d, h],
      [0, h],
    ],
    z,
    p,
    true,
  )
/** A sheet of metal round the edge of a flat roof: stands out, goes over the top and down again inside to the roof. */
export const coping = (
  m: Mesh,
  ring: readonly V2[],
  z0: number,
  z1: number,
  p: Paint,
  out = 0.05,
  back = 0.3,
  roof = z1 - 0.45,
  inner: Paint = p,
) => {
  sweep(
    m,
    ring,
    [
      [0, z0],
      [out, z0],
      [out, z1],
      [-back, z1],
    ],
    0,
    p,
    true,
  )
  sweep(
    m,
    ring,
    [
      [-back, z1],
      [-back, roof],
    ],
    0,
    inner,
    true,
  )
}
/** The outline of a house moved `d` metres inwards. Counter-clockwise, corners stay corners. */
export function inset(ring: readonly V2[], d: number): V2[] {
  const n = ring.length
  return ring.map((q, i) => {
    const p = ring[(i + n - 1) % n],
      s = ring[(i + 1) % n],
      [ax, ay, bx, by] = [q[0] - p[0], q[1] - p[1], s[0] - q[0], s[1] - q[1]],
      [la, lb] = [Math.hypot(ax, ay), Math.hypot(bx, by)],
      // inward normals of the two walls that meet here
      [nx, ny, mx, my] = [-ay / la, ax / la, -by / lb, bx / lb],
      k = 1 + nx * mx + ny * my
    return [q[0] + ((nx + mx) * d) / k, q[1] + ((ny + my) * d) / k]
  })
}
/** A dark body that nobody sees, `d` behind the walls of a house. Walls have one side only, and the shadow map holds only what looks away from the sun: without
 *  it the sun shines through a house on ledges and on the foot of the shaded side. Fins shut the gap between it and the corners. */
export function core(m: Mesh, ring: readonly V2[], d: number, low: number, high: number) {
  const q = inset(ring, d)
  prism(m, q, low, high, DARK, false)
  inset(ring, 0.012).forEach((p, i) => {
    for (const [a, b] of [
      [p, q[i]],
      [q[i], p],
    ])
      m.face([[...a, low], [...b, low], [...b, high], [...a, high]], DARK) // prettier-ignore
  })
}
export const lid = (m: Mesh, ring: readonly V2[], z: number, p: Paint) =>
  m.face(
    ring.map(q => [q[0], q[1], z] as V3),
    p,
  )
export const soffit = (m: Mesh, ring: readonly V2[], z: number, p: Paint) =>
  m.face(
    [...ring].reverse().map(q => [q[0], q[1], z] as V3),
    p,
  )

export const PANE: WindowLook = {
  w: 1,
  h: 1.2,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame: '#a9aeac',
  fw: 0.04,
  deep: 0.1,
  arch: 0,
  room: 'office',
}
const BLACK: Paint = { mat: 'lacquer', tint: '#0b0d0d' }
/** Glass that is black by day: smooth black lacquer, which mirrors the sun and a little sky. (The kit's own dark room gives off some light of its own. In the
 *  sun that looks black, under a roof it is a grey board, and so is every pane with clear glass before it.) With `w` it gets a flat frame of that width. */
export function night(
  p: Part,
  f: Face,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  d: number,
  fine: boolean,
  w = 0,
  frame: Paint = BLACK,
) {
  p.m.face(quad(f, u0, v0, u1, v1, d), BLACK)
  if (fine && w) sash(p, f, u0, v0, u1, v1, d, w, frame)
}

/** A number from 0 to 1 that belongs to a place, and soft hills between such places, one a metre. */
const spot = (i: number, j: number) => {
    const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453
    return s - Math.floor(s)
  },
  hills = (x: number, y: number) => {
    const [i, j] = [Math.floor(x), Math.floor(y)],
      [a, b] = [x - i, y - j].map(t => t * t * (3 - 2 * t)),
      [p, q] = [j, j + 1].map(k => spot(i, k) * (1 - a) + spot(i + 1, k) * a)
    return p * (1 - b) + q * b
  },
  ramp = (a: number, b: number, t: number) => {
    const s = Math.max(0, Math.min(1, (t - a) / (b - a)))
    return s * s * (3 - 2 * s)
  }
/** What stands opposite a pane, as red, green and blue: the shade in the crowns, their leaves, the sky between them, and from 0 to 1 how much sky there is. */
export type Opposite = { dark: V3; leaf: V3; sky: V3; gaps: number }
/** Glass by day with the trees across the street in it: black lacquer that carries a soft picture. Where panes face the light `night` is too black, on the
 *  photo of April 2025 they are .1 to .4 as bright as the wall beside them and never plain. `shift` moves the picture, which runs on from pane to pane. */
export function mirror(
  p: Part,
  f: Face,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  d: number,
  fine: boolean,
  o: Opposite,
  shift = 0,
  w = 0,
  frame: Paint = BLACK,
  /** How fine the picture is, in metres. What is smaller than two of these cannot be drawn and would come out as blocks. */ grain = 0.085,
) {
  const m = p.m,
    [nu, nv] = fine ? [u1 - u0, v1 - v0].map(l => Math.max(1, Math.round(l / grain))) : [1, 1],
    small = (x: number, y: number) => (grain > 0.1 ? 0.5 : hills(x, y)),
    corners: number[] = []
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const u = u0 + ((u1 - u0) * i) / nu,
        v = v0 + ((v1 - v0) * j) / nv,
        x = u + shift,
        leaf = ramp(
          0.36,
          0.6,
          0.45 * hills(x * 0.45, v * 0.5 + 3) + 0.35 * hills(x * 1.7, v * 1.9 + 9) + 0.2 * small(x * 4.3, v * 4.1 + 5),
        ),
        gap = 0.7 - 0.34 * o.gaps,
        sky = ramp(
          gap - 0.07,
          gap + 0.07,
          0.45 * hills(x * 0.9 + 31, v * 0.8) + 0.33 * hills(x * 2.6 + 17, v * 2.2) + 0.22 * small(x * 5.1, v * 4.7 + 23),
        ),
        q = f.at(u, v, d)
      m.paint({ mat: 'lacquer', tint: o.dark.map((c, k) => (c + (o.leaf[k] - c) * leaf) * (1 - sky) + o.sky[k] * sky) as unknown as V3 })
      corners.push(m.vert(q[0], q[1], q[2], f.n[0], f.n[1], f.n[2], u, v))
    }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = corners[j * (nu + 1) + i],
        b = corners[(j + 1) * (nu + 1) + i]
      m.tri(a, a + 1, b + 1)
      m.tri(a, b + 1, b)
    }
  if (fine && w) sash(p, f, u0, v0, u1, v1, d, w, frame)
}
/** A flat frame round a pane. */
function sash(p: Part, f: Face, u0: number, v0: number, u1: number, v1: number, d: number, w: number, frame: Paint) {
  for (const [a, b, c, e] of [
    [u0, v0, u0 + w, v1],
    [u1 - w, v0, u1, v1],
    [u0 + w, v0, u1 - w, v0 + w],
    [u0 + w, v1 - w, u1 - w, v1],
  ])
    p.m.face(quad(f, a, b, c, e, d + 0.012), frame)
}

/** A band of n windows, `w` apart, as it runs along every storey of the tower. Zero is the groove below the storey; the band fills the wall from 1.05
 *  to 2.95. From afar it is one long pane. `low`: panes near the ground get a second one. They mirror houses and trees and not the sky, and the game would
 *  show a black hole where the photos show blue-grey glass. */
export function ribbon(n: number, w: number, fine: boolean, seed: string, low = false): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    L = n * w,
    r = random(seed)
  if (!fine) {
    p.panes.add(f, 0, 1.12, L, 2.38, 0, { ...PANE, sashes: n, fw: 0.2, frame: '#50524d' }, 0.4)
    m.face(quad(f, 0, 2.38, L, 2.575), BOX)
    m.face(quad(f, 0, 2.575, L, 2.95), LOUVRE)
    m.face(quad(f, 0, 1.05, L, 1.12), MULLION)
    return p
  }
  // behind everything a dark sheet, and the flanks of the opening
  m.face(quad(f, 0, 1.05, L, 2.95, -0.2), DARK)
  m.face([f.at(0, 1.05, 0), f.at(0, 1.05, -0.2), f.at(0, 2.95, -0.2), f.at(0, 2.95, 0)], SEAM)
  m.face([f.at(L, 1.05, -0.2), f.at(L, 1.05, 0), f.at(L, 2.95, 0), f.at(L, 2.95, -0.2)], SEAM)
  m.face([f.at(0, 2.95, -0.2), f.at(L, 2.95, -0.2), f.at(L, 2.95, 0), f.at(0, 2.95, 0)], SEAM)
  f.block(m, 0, 1.05, L, 1.12, -0.19, 0.03, MULLION)
  for (let i = 0; i <= n; i++) {
    const u = i * w,
      a = Math.max(0, u - 0.13),
      b = Math.min(L, u + 0.13)
    f.block(m, a, 1.12, b, 2.4, -0.19, -0.07, MULLION)
    const c = Math.max(0.02, Math.min(L - 0.02, u))
    f.block(m, c - 0.018, 1.12, c + 0.018, 2.4, -0.07, -0.035, RAIL) // the rail of the blind
    if (i === n) continue
    // offices with a blind, or a light curtain: on the photos two windows out of three have one of them drawn
    p.panes.add(
      f,
      a === 0 ? b : u + 0.13,
      1.12,
      Math.min(L, u + w - 0.13),
      2.38,
      -0.12,
      r.chance(0.6) ? { ...PANE, room: 'home' } : PANE,
      r(),
    )
    if (low) p.clear.face(quad(f, (a === 0 ? b : u + 0.13) + 0.03, 1.15, Math.min(L, u + w - 0.13) - 0.03, 2.35, -0.11), 'plain')
  }
  // box of the blinds, three rounded slats over it, a dull sheet on top: measured on the photo of 2025, 28 times enlarged. Their contrast is low on
  // purpose, as it is there: white slats on black flicker from the street
  f.block(m, -0.03, 2.38, L + 0.03, 2.575, -0.19, 0.14, BOX)
  m.face(quad(f, 0, 2.575, L, 2.856, -0.07), GAPS)
  for (const v of [2.61, 2.7, 2.788]) f.block(m, 0, v, L, v + 0.047, -0.07, -0.035, SLAT)
  f.block(m, 0, 2.856, L, 2.95, -0.19, -0.03, SHEET)
  // under the box the heads of the windows are never lit: a dark line along every storey
  m.face(quad(f, 0, 2.27, L, 2.385, -0.1), HEAD)
  p.stain('sill', f, 0, 0.15, L, 1.03, 0.55)
  return p
}
/** A plain window in a sheet of a wall: reveal, pane and a thin metal sill. Its zero is the lower left corner of the opening. */
export function plain(w: number, h: number, look: Partial<WindowLook>, fine: boolean, reveal: Paint, seed = 0.5): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    d = look.deep ?? 0.12
  if (!fine) {
    p.panes.add(f, 0, 0, w, h, 0.02, { ...PANE, ...look, w, h }, seed)
    return p
  }
  m.paint(reveal)
  m.face([f.at(0, 0, 0), f.at(0, 0, -d), f.at(0, h, -d), f.at(0, h, 0)])
  m.face([f.at(w, 0, -d), f.at(w, 0, 0), f.at(w, h, 0), f.at(w, h, -d)])
  m.face([f.at(0, h, -d), f.at(w, h, -d), f.at(w, h, 0), f.at(0, h, 0)])
  m.face([f.at(0, 0, 0), f.at(w, 0, 0), f.at(w, 0, -d), f.at(0, 0, -d)])
  p.panes.add(f, 0, 0, w, h, -d, { ...PANE, ...look, w, h }, seed)
  f.block(m, -0.03, -0.03, w + 0.03, 0.012, -d, 0.05, STEEL)
  p.stain('sill', f, -0.05, -0.85, w + 0.05, -0.04, 0.4)
  return p
}
/** A pair of glass doors set back in a wall: dark metal frames, bars to pull, a closer over each leaf, panes above `head`, on request a fixed pane `fixed` metres
 *  wide on the left, and the number of the house over the doors. Behind the glass lies a hall without light. Zero is the lower left corner of the opening. */
export function doorway(w: number, h: number, head: number, fine: boolean, reveal: Paint, number = '', fixed = 0): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    d = 0.18,
    FRAME: Paint = { mat: 'paint', tint: '#3a3f42' },
    mid = (fixed + w) / 2
  if (!fine) {
    night(p, f, 0, 0, w, h, 0.02, false)
    return p
  }
  m.paint(reveal)
  m.face([f.at(0, 0, 0), f.at(0, 0, -d), f.at(0, h, -d), f.at(0, h, 0)])
  m.face([f.at(w, 0, -d), f.at(w, 0, 0), f.at(w, h, 0), f.at(w, h, -d)])
  m.face([f.at(0, h, -d), f.at(w, h, -d), f.at(w, h, 0), f.at(0, h, 0)])
  f.block(m, 0, -0.02, w, 0.03, -d, 0.03, STEEL)
  if (fixed) night(p, f, 0, 0.03, fixed, head, -d, true, 0.05, FRAME)
  for (const [a, c] of [
    [fixed, mid - 0.004],
    [mid + 0.004, w],
  ]) {
    // prettier-ignore
    night(p, f, a, 0.03, c, head, -d, true, 0.08, FRAME)
    // the bottom rail takes the kicks and is wider
    m.face(quad(f, a + 0.08, 0.11, c - 0.08, 0.24, 0.012 - d), FRAME)
    const s = a === fixed ? mid - 0.11 : mid + 0.11
    tube(m, [f.at(s, 0.8, 0.065 - d), f.at(s, 1.5, 0.065 - d)], 0.015, 7, STEEL, true)
    for (const v of [0.92, 1.38]) f.block(m, s - 0.008, v - 0.008, s + 0.008, v + 0.008, 0.012 - d, 0.055 - d, STEEL)
    const k = a === fixed ? a + 0.05 : c - 0.4
    f.block(m, k, head - 0.075, k + 0.35, head - 0.01, 0.012 - d, 0.07 - d, STEEL)
  }
  for (const [a, c] of [[0, w / 2], [w / 2, w]]) night(p, f, a, head, c, h, -d, true, 0.06, FRAME) // prettier-ignore
  // a sheet with the opening hours, too small to read
  m.face(quad(f, fixed + 0.2, 1.32, fixed + 0.41, 1.62, 0.002 - d), { mat: 'paint', tint: '#c2c5c1' })
  for (let i = 0; i < 5; i++)
    m.face(quad(f, fixed + 0.23, 1.55 - i * 0.04, fixed + 0.36 - (i % 2) * 0.04, 1.56 - i * 0.04, 0.004 - d), DARK)
  if (number)
    p.signs.push({
      text: number,
      at: [w / 2 + 0.3, d - 0.005, (head + h) / 2],
      bearing: 180,
      w: 0.5,
      h: 0.3,
      kind: 'letters',
      fg: '#d9dcda',
    })
  return p
}
/** A handrail with posts along a path: `h` high, with level bars between. */
export function railing(m: Mesh, path: readonly V3[], h: number, bars: number, p: Paint, fine: boolean, step = 1.3) {
  const bar = (a: V3, b: V3, t: number) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      n: V3 = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0],
      q = (e: V3, s: number, z: number): V3 => [e[0] + n[0] * s * t, e[1] + n[1] * s * t, e[2] + z * t]
    m.face([q(a, 1, -1), q(b, 1, -1), q(b, 1, 1), q(a, 1, 1)], p)
    m.face([q(b, -1, -1), q(a, -1, -1), q(a, -1, 1), q(b, -1, 1)], p)
    m.face([q(a, 1, 1), q(b, 1, 1), q(b, -1, 1), q(a, -1, 1)], p)
    m.face([q(a, -1, -1), q(b, -1, -1), q(b, 1, -1), q(a, 1, -1)], p)
  }
  const up = (q: V3, z: number): V3 => [q[0], q[1], q[2] + z]
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]]
    bar(up(a, h), up(b, h), 0.022)
    if (!fine) continue
    for (let k = 1; k <= bars; k++) bar(up(a, (h * k) / (bars + 1)), up(b, (h * k) / (bars + 1)), 0.011)
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.round(l / step))
    for (let k = i ? 1 : 0; k <= n; k++) {
      const t = k / n,
        q: V3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
        s = 0.018
      for (const [x0, y0, x1, y1] of [
        [-s, -s, s, -s],
        [s, -s, s, s],
        [s, s, -s, s],
        [-s, s, -s, -s],
      ])
        m.face(
          [
            [q[0] + x0, q[1] + y0, q[2]],
            [q[0] + x1, q[1] + y1, q[2]],
            [q[0] + x1, q[1] + y1, q[2] + h],
            [q[0] + x0, q[1] + y0, q[2] + h],
          ],
          p,
        )
    }
  }
}
