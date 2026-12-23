// Parts for older, grander buildings: windows in stone surrounds, columns, balustrades, dormers, sculpture.
// Every part is modelled against the wall plane y = 0 with its front towards −y, centred on x = 0, unless it says otherwise.
import { opening } from './building.ts'
import { Part } from './landmark.ts'
import { add, cross, dot, Mesh, sub, unit, type Paint, type V2, type V3 } from './mesh.ts'
import { box, Face, lathe, random, sweep, tube, mitres } from './shapes.ts'
import type { WindowLook } from './types.ts'
import { under } from './stains.ts'

export const STONE: Paint = { mat: 'stone', tint: '#c5b390' },
  IRON: Paint = { mat: 'paint', tint: '#1d2022' },
  GOLD: Paint = { mat: 'metal', tint: '#e0a92f' }
/** The wall plane y = 0 with its zero at x, z. */
export const front = (x = 0, z = 0) => new Face([x, 0, z], [0, -1, 0])
const WINDOW: WindowLook = {
  w: 1.3,
  h: 2.2,
  sill: 0,
  sashes: 2,
  transom: 0.68,
  bars: [2, 3],
  frame: '#f1efe8',
  fw: 0.055,
  deep: 0.24,
  arch: 0,
  room: 'office',
}

/** Outlines for a hole in a wall: pass the rings to Mesh.face as holes. */
export const hole = (f: Face, u: number, v: number, w: number, h: number, arch = 0): V3[] =>
  opening(u - w / 2, v, u + w / 2, v + h, arch).map(q => f.at(q[0], q[1]))

/** Raised band around an opening: `e` wide, `d` thick. Leaves the bottom open unless `under`. */
export function band(m: Mesh, f: Face, w: number, h: number, arch: number, e: number, d: number, p?: Paint, d0 = 0, inset = 0) {
  if (p) m.paint(p)
  const a = opening(-w / 2 - inset, 0, w / 2 + inset, h + inset, arch && (arch * (w + 2 * inset)) / w),
    W = w + 2 * (inset + e),
    b = opening(-W / 2, 0, W / 2, h + inset + e, arch && (arch * W) / w),
    n = a.length
  for (let i = 1; i < n; i++) {
    const [q, r, s, t] = [a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]]
    m.face([f.at(q[0], q[1], d), f.at(t[0], t[1], d), f.at(s[0], s[1], d), f.at(r[0], r[1], d)])
    m.face([f.at(t[0], t[1], d), f.at(t[0], t[1], d0), f.at(s[0], s[1], d0), f.at(s[0], s[1], d)])
    m.face([f.at(q[0], q[1], d0), f.at(q[0], q[1], d), f.at(r[0], r[1], d), f.at(r[0], r[1], d0)])
    if (i === n - 1) break
  }
}
export type StoneWindow = Partial<WindowLook> & {
  /** Width and thickness of the surround; 0 leaves it out. */ surround?: number
  proud?: number
  trim?: Paint
  sill?: number
  /** Height of the panel under the sill. */ apron?: number
  key?: boolean
  seed?: number
}
/** A window with reveal, surround, sill and, if asked for, apron and keystone. Its origin is the middle of the opening's lower edge. */
export function stoneWindow(o: StoneWindow, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    look = { ...WINDOW, ...o } as WindowLook,
    { w, h, arch, deep } = look,
    f = front(),
    e = o.surround ?? 0.2,
    d = o.proud ?? 0.06,
    trim = o.trim ?? STONE,
    g = new Face([-w / 2, 0, 0], [0, -1, 0])
  if (!fine) {
    p.panes.add(g, 0, 0, w, h, 0.03, { ...look, fw: look.fw * 1.4 }, 0.5)
    return p
  }
  const ring = opening(-w / 2, 0, w / 2, h, arch)
  m.paint(trim)
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      c = ring[(i + 1) % ring.length]
    m.face([f.at(a[0], a[1], 0), f.at(c[0], c[1], 0), f.at(c[0], c[1], -deep), f.at(a[0], a[1], -deep)])
  }
  p.panes.add(g, 0, 0, w, h, -deep, look, random((o.seed ?? 1) + w * 7 + h)())
  if (e) {
    band(m, f, w, h, arch, e, d, trim)
    band(m, f, w, h, arch, 0.05, d + 0.035, trim, 0, e - 0.05)
  }
  if (o.sill !== 0) f.block(m, -w / 2 - e - 0.06, -0.13, w / 2 + e + 0.06, 0, -deep, d + 0.07, trim)
  if (o.apron) f.block(m, -w / 2 - e, -o.apron, w / 2 + e, -0.13, 0, d - 0.01, trim)
  if (o.sill !== 0)
    p.stain('sill', f, -w / 2 - e - 0.12, -Math.max(0.13, o.apron ?? 0) - 0.9, w / 2 + e + 0.12, -Math.max(0.13, o.apron ?? 0), 0.8)
  if (o.key) {
    const y = h - 0.05,
      k = (z: number, W: number, D: number) => [f.at(-W, z, D), f.at(W, z, D), f.at(W, z, 0), f.at(-W, z, 0)] as V3[],
      [a, b] = [k(y, 0.1, 0.13), k(y + 0.48, 0.16, 0.2)]
    m.paint(trim)
    m.face([a[0], a[1], b[1], b[0]])
    m.face([a[1], a[2], b[2], b[1]])
    m.face([a[3], a[0], b[0], b[3]])
    m.face([b[0], b[1], b[2], b[3]])
    m.face([a[3], a[2], a[1], a[0]])
  }
  return p
}

/** Something set into a wall: `part` hangs at u, v; `ring` is the hole it needs. */
export type Opening = { u: number; v: number; part: Part; ring: (f: Face, u: number, v: number) => V3[] }
export const holeOf =
  (w: number, h: number, arch = 0) =>
  (f: Face, u: number, v: number) =>
    hole(f, u, v, w, h, arch)
/** Flat wall from a to b (outside on the right, so counter-clockwise round the house) with everything that is set into it. */
export function wall(out: Part, a: V2, b: V2, z0: number, z1: number, p: Paint, list: Opening[], fine: boolean): Face {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0])
  out.m.face([f.at(0, z0), f.at(L, z0), f.at(L, z1), f.at(0, z1)], p, fine ? list.map(h => h.ring(f, h.u, h.v)) : [])
  for (const h of list) out.on(f, h.part, h.u, h.v)
  if (fine) {
    // a wall mostly ends below a cornice or a string course, and that is where rain drips from
    const holes = list.map(h => {
      const q = h.ring(f, h.u, h.v).map(p => f.uv(p)),
        [u, v] = [q.map(p => p[0]), q.map(p => p[1])]
      return { u0: Math.min(...u), u1: Math.max(...u), v0: Math.min(...v), v1: Math.max(...v) }
    })
    under(L, z1, Math.min(1, (z1 - z0) * 0.4), holes, (u0, v0, u1, v1) => out.stain('ledge', f, u0, v0, u1, v1, 0.5))
  }
  return f
}
/** Moulding that follows a line drawn on a wall, for arched cornices and curved gables. The line runs to the right in u, v; the profile lists [out of the wall, above the line], from bottom to top. */
export function mould(m: Mesh, f: Face, line: readonly V2[], profile: readonly V2[], p?: Paint) {
  if (p) m.paint(p)
  const o = mitres(line, false),
    at = (i: number, k: number) => f.at(line[i][0] - o[i][0] * profile[k][1], line[i][1] - o[i][1] * profile[k][1], profile[k][0])
  for (let i = 0; i + 1 < line.length; i++)
    for (let k = 0; k + 1 < profile.length; k++) m.face([at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1)])
}

/** Horizontal courses with sunk joints, the usual ground floor of a palace. */
export function banded(m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, step = 0.44, d = 0.05, p?: Paint) {
  if (p) m.paint(p)
  const n = Math.max(1, Math.round((v1 - v0) / step)),
    s = (v1 - v0) / n
  for (let i = 0; i < n; i++) f.block(m, u0, v0 + i * s + 0.02, u1, v0 + (i + 1) * s - 0.02, 0, d)
}

/** A leaf that curls over at the tip, for capitals. */
function acanthus(m: Mesh, at: V3, out: V3, w: number, h: number) {
  const side: V3 = unit(cross(out, [0, 0, 1])),
    P = (t: number, s: number): V3 => {
      const r = 0.05 * h + 0.42 * h * Math.max(0, t - 0.45) ** 1.6 * 1.9,
        z = h * (t < 0.82 ? t * 1.1 : 0.9 - (t - 0.82) * 0.9),
        ww = w * (1 - (0.75 * Math.max(0, t - 0.55)) / 0.45) * (0.8 + 0.2 * Math.sin(t * 9))
      return add(add([at[0], at[1], at[2] + z], out, r - Math.abs(s) * 0.03), side, s * ww)
    }
  for (let i = 0; i < 4; i++)
    for (const s of [-1, 0]) {
      const a = i / 4,
        b = (i + 1) / 4,
        q = [P(a, s), P(b, s), P(b, s + 1), P(a, s + 1)],
        n = cross(sub(q[1], q[0]), sub(q[2], q[0]))
      m.face(dot(n, out) >= 0 || i === 3 ? q : [...q].reverse())
    }
}
/** Curled band of a capital or bracket, seen from the side: `r` is its radius. */
export function volute(m: Mesh, at: V3, axis: V3, r: number, w: number) {
  const a = unit(axis),
    s = unit(cross(a, [0, 0, 1])),
    P = (t: number, k: number, d: number): V3 => add(add(add(at, s, Math.cos(t) * k), [0, 0, 1], Math.sin(t) * k), a, d)
  const n = 10
  for (let i = 0; i < n; i++) {
    const t0 = (i / n) * 6.2832,
      t1 = ((i + 1) / n) * 6.2832
    m.face([P(t0, r, w / 2), P(t0, r, -w / 2), P(t1, r, -w / 2), P(t1, r, w / 2)].reverse())
    for (const d of [1, -1]) {
      const q = [
        P(t0, r, (d * w) / 2),
        P(t1, r, (d * w) / 2),
        P(t1, r * 0.55, (d * w) / 2 + d * r * 0.12),
        P(t0, r * 0.55, (d * w) / 2 + d * r * 0.12),
      ]
      m.face(d > 0 ? q : q.reverse())
      const e = [
        P(t0, r * 0.55, (d * w) / 2 + d * r * 0.12),
        P(t1, r * 0.55, (d * w) / 2 + d * r * 0.12),
        add(at, a, d * (w / 2 + r * 0.25)),
      ]
      m.face(d > 0 ? e : e.reverse())
    }
  }
}

/** Full column on its own centre: base, swelling shaft, composite capital, square slab. `h` includes base and capital. */
export function column(o: { r: number; h: number; p?: Paint; cap?: number }, fine: boolean): Part {
  const part = new Part(),
    m = part.m,
    { r, h } = o,
    p = o.p ?? STONE,
    c = o.cap ?? r * 2.2,
    top = h - c,
    R = r * 0.86
  m.paint(p)
  if (!fine) {
    lathe(
      m,
      [0, 0, 0],
      [
        [r, 0],
        [R, top],
        [r * 1.25, h],
      ],
      7,
      p,
    )
    return part
  }
  box(m, [0, 0, 0], r * 2.7, r * 2.7, r * 0.32)
  lathe(
    m,
    [0, 0, r * 0.32],
    [
      [r * 1.32, 0],
      [r * 1.36, r * 0.12],
      [r * 1.3, r * 0.24],
      [r * 1.12, r * 0.3],
      [r * 1.1, r * 0.4],
      [r * 1.18, r * 0.48],
      [r * 1.14, r * 0.58],
      [r, r * 0.64],
    ],
    18,
  )
  lathe(
    m,
    [0, 0, 0],
    [
      [r, r * 0.96],
      [r, h * 0.3],
      [r * 0.97, h * 0.5],
      [r * 0.92, h * 0.7],
      [R, top - r * 0.16],
      [R * 1.1, top - r * 0.1],
      [R * 1.1, top],
    ],
    18,
  )
  lathe(
    m,
    [0, 0, top],
    [
      [R * 0.98, 0],
      [R, c * 0.5],
      [R * 1.16, c * 0.84],
    ],
    14,
  )
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * 6.2832,
      d: V3 = [Math.cos(a), Math.sin(a), 0]
    acanthus(m, add([0, 0, top], d, R * 0.96), d, R * 0.34, c * 0.5)
    const b = a + 0.3927,
      e: V3 = [Math.cos(b), Math.sin(b), 0]
    acanthus(m, add([0, 0, top + c * 0.14], e, R * 0.96), e, R * 0.32, c * 0.62)
  }
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + (k * Math.PI) / 2
    volute(m, [Math.cos(a) * R * 1.42, Math.sin(a) * R * 1.42, h - c * 0.24], [-Math.sin(a), Math.cos(a), 0], c * 0.17, R * 0.3)
  }
  box(m, [0, 0, h - c * 0.11], R * 2.5, R * 2.5, c * 0.11, 0, undefined, true)
  return part
}
/** Flat pilaster standing `d` out of the wall, base and leafy capital included; `plain` swaps the capital for a moulding. */
export function pilaster(o: { w: number; h: number; d?: number; p?: Paint; plain?: boolean }, fine: boolean): Part {
  const part = new Part(),
    m = part.m,
    f = front(),
    { w, h } = o,
    d = o.d ?? 0.14,
    p = o.p ?? STONE,
    c = o.plain ? 0.3 : w * 0.95
  m.paint(p)
  if (!fine) {
    f.block(m, -w / 2, 0, w / 2, h, 0, d, p)
    return part
  }
  f.block(m, -w * 0.6, 0, w * 0.6, w * 0.2, 0, d + 0.1)
  f.block(m, -w * 0.56, w * 0.2, w * 0.56, w * 0.34, 0, d + 0.06)
  f.block(m, -w / 2, w * 0.34, w / 2, h - c, 0, d)
  f.block(m, -w * 0.54, h - c - 0.07, w * 0.54, h - c, 0, d + 0.04)
  if (o.plain) {
    f.block(m, -w * 0.53, h - 0.22, w * 0.53, h - 0.1, 0, d + 0.05)
    f.block(m, -w * 0.57, h - 0.1, w * 0.57, h, 0, d + 0.1)
    return part
  }
  f.block(m, -w * 0.46, h - c, w * 0.46, h - c * 0.12, 0, d - 0.02)
  f.block(m, -w * 0.62, h - c * 0.12, w * 0.62, h, 0, d + 0.14)
  for (const [n, z, s] of [
    [3, 0, 0.5],
    [4, 0.14, 0.62],
  ])
    for (let k = 0; k < n; k++)
      acanthus(m, [((-(n - 1) / 2 + k) * (w * 0.92)) / n, -d + 0.03, h - c + c * z], [0, -1, 0], (w * 0.42) / n, c * s)
  for (const s of [-1, 1]) volute(m, [s * w * 0.5, -d - 0.03, h - c * 0.27], [0, 1, 0], c * 0.17, 0.14)
  return part
}

/** One turned post, about 0.7 m tall for a height of 1. */
export function baluster(h = 0.72, p: Paint = STONE): Part {
  const part = new Part()
  lathe(
    part.m,
    [0, 0, 0],
    [
      [0.09, 0],
      [0.09, 0.06],
      [0.05, 0.1],
      [0.095, h * 0.32],
      [0.055, h * 0.66],
      [0.05, h * 0.74],
      [0.085, h * 0.8],
      [0.085, h],
    ].map(q => [q[0], q[1]] as V2),
    8,
    p,
  )
  return part
}
/** Stone balustrade along a path at height z; the path runs with the outside on its right. */
export function balustrade(out: Part, path: V2[], z: number, o: { h?: number; p?: Paint; post?: Part; solid?: boolean } = {}, fine = true) {
  const h = o.h ?? 1,
    p = o.p ?? STONE
  sweep(
    out.m,
    path,
    [
      [0.14, 0],
      [0.14, 0.16],
      [-0.14, 0.16],
      [-0.14, 0],
    ],
    z,
    p,
  )
  sweep(
    out.m,
    path,
    [
      [0.12, h - 0.14],
      [0.17, h - 0.08],
      [0.17, h],
      [-0.17, h],
      [-0.17, h - 0.08],
      [-0.12, h - 0.14],
    ],
    z,
    p,
  )
  if (!fine) return
  const post = o.post ?? baluster(h - 0.3, p)
  for (let i = 0; i + 1 < path.length; i++) {
    const a = path[i],
      b = path[i + 1],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.floor(L / 0.3),
      t = Math.atan2(b[1] - a[1], b[0] - a[0])
    box(out.m, [a[0], a[1], z + 0.1], 0.3, 0.3, h - 0.2, t, p)
    if (i + 2 === path.length) box(out.m, [b[0], b[1], z + 0.1], 0.3, 0.3, h - 0.2, t, p)
    for (let k = 1; k < n; k++) out.put(post, [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, z + 0.16])
  }
}

/** Wrought-iron balcony front, `w` wide and `d` deep, with scrolls. Origin: middle of its floor line on the wall. */
export function ironBalcony(w: number, d = 0.42, h = 0.95, fine = true, slab: Paint = STONE): Part {
  const part = new Part(),
    m = part.m,
    f = front(),
    x = w / 2,
    bar = (a: V3, b: V3, r = 0.012) => tube(m, [a, b], r, 4, IRON)
  f.block(m, -x - 0.06, -0.16, x + 0.06, 0, 0, d + 0.06, slab)
  if (!fine) {
    f.block(m, -x, 0, x, h, d - 0.02, d, { mat: 'paint', tint: '#5b5a56' })
    return part
  }
  for (const z of [0.05, 0.16, h - 0.1, h]) {
    const r = z === h ? 0.02 : 0.011
    tube(
      m,
      [
        [-x, 0, z],
        [-x, -d, z],
        [x, -d, z],
        [x, 0, z],
      ],
      r,
      z === h ? 6 : 4,
      IRON,
    )
  }
  for (const s of [-1, 1]) {
    bar([s * x, -d, 0], [s * x, -d, h], 0.016)
    bar([s * x, -0.03, 0], [s * x, -0.03, h], 0.012)
    bar([s * x, -d / 2, 0], [s * x, -d / 2, h - 0.1])
  }
  const curl = (cx: number, cz: number, r: number, from: number, dir: number, turns = 1.35) => {
    const n = 11
    tube(
      m,
      Array.from({ length: n }, (_, i): V3 => {
        const t = i / (n - 1),
          a = from + dir * t * turns * 6.2832,
          k = r * (1 - 0.78 * t)
        return [cx + Math.cos(a) * k, -d, cz + Math.sin(a) * k]
      }),
      0.0095,
      4,
      IRON,
    )
  }
  const n = Math.max(2, Math.round(w / 0.5)),
    s = w / n
  for (let i = 0; i < n; i++) {
    const c = -x + s * (i + 0.5),
      k = i % 2 ? 1 : -1,
      mid = (h + 0.06) / 2
    if (i) bar([-x + s * i, -d, 0.05], [-x + s * i, -d, h - 0.1], 0.011)
    curl(c, mid + 0.17, s * 0.36, k > 0 ? -2.2 : -0.95, k)
    curl(c, mid - 0.17, s * 0.36, k > 0 ? 0.95 : 2.2, k)
    curl(c + k * s * 0.1, mid, s * 0.16, 0, -k, 1)
  }
  return part
}

/** Carved relief: a lively surface between the outline `mask` (1 inside, falling to 0 at the edge) and the wall. x and y run −1…1. */
export function relief(
  m: Mesh,
  f: Face,
  u: number,
  v: number,
  w: number,
  h: number,
  o: {
    depth?: number
    seed?: number
    lumps?: number
    cols?: number
    rows?: number
    mask?: (x: number, y: number) => number
    /** Distance the wall behind bends away at u. */ bend?: (u: number) => number
    p?: Paint
  } = {},
) {
  const r = random(o.seed ?? 5),
    D = o.depth ?? 0.2,
    C = o.cols ?? 18,
    R = o.rows ?? 14,
    mask = o.mask ?? ((x, y) => Math.max(0, 1 - (x * x + y * y) ** 2)),
    lumps = Array.from({ length: o.lumps ?? 26 }, () => {
      const x = r() * 2 - 1,
        y = r() * 2 - 1
      return { x, y, a: r() * 3.14, l: 0.1 + r() * 0.22, t: 0.045 + r() * 0.07, k: 0.45 + r() * 0.75 }
    })
  const height = (x: number, y: number) => {
    let q = 0.12
    for (const b of lumps) {
      const dx = x - b.x,
        dy = y - b.y,
        c = Math.cos(b.a),
        s = Math.sin(b.a),
        p = (dx * c + dy * s) / b.l,
        t = (dy * c - dx * s) / b.t
      q = Math.max(q, b.k * Math.exp(-(p * p + t * t) * 0.8))
    }
    return D * q * Math.min(1, mask(x, y) * 1.6)
  }
  if (o.p) m.paint(o.p)
  const at = (i: number, j: number) => [-1 + (2 * i) / C, -1 + (2 * j) / R] as const,
    first = m.verts,
    e = 0.03
  for (let j = 0; j <= R; j++)
    for (let i = 0; i <= C; i++) {
      const [x, y] = at(i, j),
        z = height(x, y),
        nx = (height(x - e, y) - height(x + e, y)) / (e * w),
        ny = (height(x, y - e) - height(x, y + e)) / (e * h),
        n = unit(add(add(f.n, f.t, nx), f.b, ny)),
        q = f.at(u + (x * w) / 2, v + (y * h) / 2, z + 0.004 - (o.bend?.(u + (x * w) / 2) ?? 0))
      m.vert(q[0], q[1], q[2], n[0], n[1], n[2], (x * w) / 2, (y * h) / 2, 0.62 + 0.42 * Math.min(1, z / (D * 0.7)))
    }
  for (let j = 0; j < R; j++)
    for (let i = 0; i < C; i++) {
      const [x, y] = at(i + 0.5, j + 0.5)
      if (mask(x, y) <= 0) continue
      const a = first + j * (C + 1) + i,
        b = a + C + 1
      m.tri(a, a + 1, b + 1)
      m.tri(a, b + 1, b)
    }
}
/** Small round-ish lump, for fruit, flowers, rocks, hair. */
export function lump(m: Mesh, at: V3, r: number, p?: Paint, flat = 1, seed = 1, sides = 7) {
  if (p) m.paint(p)
  const q = random(seed),
    k = Array.from({ length: 24 }, () => 0.82 + q() * 0.32),
    rows = 5
  m.sheet(rows, sides + 1, (i, j) => {
    const t = -Math.PI / 2 + (Math.PI * i) / (rows - 1),
      a = ((j % sides) / sides) * 6.2832,
      s = i === 0 || i === rows - 1 ? 0.95 : k[(i * 5 + (j % sides)) % 24],
      n: V3 = [Math.cos(t) * Math.cos(a), Math.cos(t) * Math.sin(a), Math.sin(t)]
    return { p: [at[0] + n[0] * r * s, at[1] + n[1] * r * s, at[2] + n[2] * r * s * flat], n, u: a * r, v: t * r }
  })
}

/** Draped standing figure on its own centre, facing −y. */
export function figure(
  o: { h: number; p?: Paint; seed?: number; arms?: 'down' | 'up' | 'wide'; wings?: boolean; plinth?: number },
  fine: boolean,
): Part {
  const part = new Part(),
    m = part.m,
    H = o.h,
    p = o.p ?? STONE,
    r = random(o.seed ?? 3),
    base = o.plinth ?? 0,
    ph = r() * 6,
    sway = (r() < 0.5 ? -1 : 1) * (0.02 + r() * 0.035) * H,
    sides = fine ? 16 : 6,
    rows = fine ? 13 : 4
  m.paint(p)
  if (base) box(m, [0, 0, 0], H * 0.3, H * 0.28, base)
  const R = (t: number) =>
    t < 0.05
      ? 0.19
      : t < 0.42
        ? 0.185 - 0.045 * (t / 0.42)
        : t < 0.58
          ? 0.14 - 0.025 * ((t - 0.42) / 0.16)
          : t < 0.77
            ? 0.115 + 0.035 * ((t - 0.58) / 0.19)
            : 0.15 * Math.max(0.3, 1 - ((t - 0.77) / 0.09) ** 2 * 0.72)
  const body = (t: number, a: number): V3 => {
    const w = 1 - Math.min(1, t / 0.62),
      knee = 0.16 * Math.exp(-(((t - 0.3) / 0.13) ** 2)) * Math.max(0, Math.cos(a + 1.1 + (sway > 0 ? 0.9 : 0))),
      k = H * R(t) * (1 + 0.17 * w * Math.sin(5 * a + ph + t * 5) + 0.07 * Math.sin(9 * a - t * 8) + knee),
      lean = sway * Math.sin(t * 3.1)
    return [Math.cos(a) * k * 1.14 + lean, Math.sin(a) * k * 0.82, base + t * H]
  }
  m.sheet(rows, sides + 1, (i, j) => {
    const t = (0.86 * i) / (rows - 1),
      a = ((j % sides) / sides) * 6.2832,
      e = 0.02,
      q = body(t, a),
      n = unit(cross(sub(body(t, a + e), body(t, a - e)), sub(body(Math.min(0.86, t + e), a), body(Math.max(0, t - e), a))))
    return { p: q, n, u: a * H * 0.12, v: t * H }
  })
  const head: V3 = [sway * 0.5, -H * 0.012, base + H * 0.925]
  lathe(
    m,
    [head[0], head[1], base + H * 0.83],
    [
      [H * 0.04, 0],
      [H * 0.034, H * 0.06],
    ],
    fine ? 8 : 5,
  )
  lump(m, head, H * 0.076, undefined, 1.16, 9, fine ? 9 : 5)
  if (!fine) return part
  lump(m, [head[0], head[1] + H * 0.018, head[2] + H * 0.022], H * 0.083, undefined, 0.95, 4)
  const arm = (s: number, pose: string) => {
    const a: V3 = [s * H * 0.145 + sway * 0.4, 0, base + H * 0.775],
      q: V3[] =
        pose === 'up'
          ? [a, [s * H * 0.2, -H * 0.06, base + H * 0.9], [s * H * 0.19, -H * 0.09, base + H * 1.09]]
          : pose === 'wide'
            ? [a, [s * H * 0.23, -H * 0.05, base + H * 0.74], [s * H * 0.33, -H * 0.1, base + H * 0.86]]
            : [a, [s * H * 0.19, -H * 0.03, base + H * 0.62], [s * H * 0.1, -H * 0.14, base + H * 0.57]]
    tube(m, q, i => H * [0.056, 0.046, 0.034][i], 7, p, true)
    lump(m, q[2], H * 0.04)
  }
  const pose = o.arms ?? 'down'
  arm(1, pose === 'down' ? 'down' : pose)
  arm(-1, pose === 'wide' ? 'wide' : 'down')
  tube(
    m,
    Array.from({ length: 7 }, (_, i): V3 => {
      const t = i / 6,
        a = -2.6 + t * 3.6
      return [Math.cos(a) * H * 0.15, Math.sin(a) * H * 0.125, base + H * (0.8 - t * 0.4)]
    }),
    i => H * (0.04 + 0.018 * Math.sin(i)),
    6,
    p,
  ) // cloak
  if (o.wings)
    for (const s of [-1, 1])
      for (const back of [0, 1]) {
        m.paint(p)
        m.sheet(
          6,
          5,
          (i, j) => {
            const t = i / 5,
              k = j / 4,
              x = s * H * (0.05 + 0.34 * t ** 0.8),
              z = base + H * (0.74 + 0.42 * t ** 0.7 - k * (0.42 - 0.16 * t) - 0.016 * Math.sin(j * 2.4)),
              y = H * (0.09 + 0.13 * Math.sin(t * 2.2)) + (back ? H * 0.02 : 0)
            return { p: [x, y, z], n: [0, back ? 1 : -1, 0], u: t, v: k }
          },
          s > 0 === !!back,
        )
      }
  return part
}
/** Stone vase with fruit or a flame on top, on its own centre. */
export function vase(h: number, p: Paint = STONE, fine = true, seed = 2): Part {
  const part = new Part(),
    m = part.m,
    n = fine ? 12 : 6
  lathe(
    m,
    [0, 0, 0],
    (
      [
        [0.19, 0],
        [0.19, 0.06],
        [0.12, 0.09],
        [0.07, 0.13],
        [0.06, 0.2],
        [0.09, 0.24],
        [0.16, 0.29],
        [0.215, 0.37],
        [0.235, 0.46],
        [0.22, 0.54],
        [0.17, 0.6],
        [0.13, 0.635],
        [0.14, 0.67],
        [0.22, 0.71],
        [0.235, 0.74],
        [0.2, 0.755],
        [0, 0.76],
      ] as V2[]
    ).map(q => [q[0] * h, q[1] * h] as V2),
    n,
    p,
  )
  if (!fine) return part
  for (const s of [-1, 1])
    tube(
      m,
      (
        [
          [0.2, 0.4],
          [0.3, 0.5],
          [0.31, 0.62],
          [0.24, 0.69],
          [0.17, 0.66],
        ] as V2[]
      ).map(q => [s * q[0] * h, 0, q[1] * h] as V3),
      h * 0.022,
      6,
      p,
    )
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * 6.2832
    lump(m, [Math.cos(a) * h * 0.225, Math.sin(a) * h * 0.225, h * (0.5 - 0.035 * Math.abs(Math.sin(a * 2)))], h * 0.035, p, 1, i + 3, 5)
  }
  const r = random(seed)
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      k = i < 6 ? 0.13 : 0.05
    lump(
      m,
      [Math.cos(a) * k * h, Math.sin(a) * k * h, h * (0.78 + (i < 6 ? 0 : 0.1) + r() * 0.04)],
      h * (0.075 + r() * 0.03),
      p,
      1,
      i + seed,
      6,
    )
  }
  return part
}
/** Clock dial, centred, facing −y. */
export function clock(r: number, fine = true): Part {
  const part = new Part(),
    m = part.m,
    f = front(),
    n = fine ? 28 : 10,
    disc = (R: number, d: number, p: Paint) =>
      m.face(
        Array.from({ length: n }, (_, k): V3 => f.at(Math.cos((k / n) * 6.2832) * R, Math.sin((k / n) * 6.2832) * R, d)),
        p,
      )
  disc(r, 0.02, GOLD)
  disc(r * 0.93, 0.03, { mat: 'plain', tint: '#efece2' })
  disc(r * 0.52, 0.034, { mat: 'paint', tint: '#23282a' })
  if (!fine) return part
  const hand = (a: number, l: number, w: number) => {
    const c = Math.cos(a),
      s = Math.sin(a)
    m.face(
      (
        [
          [-w, -l * 0.18],
          [w, -l * 0.18],
          [w * 0.5, l],
          [-w * 0.5, l],
        ] as V2[]
      ).map(([x, y]) => f.at(x * c + y * s, y * c - x * s, 0.05)),
      GOLD,
    )
  }
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * 6.2832,
      c = Math.cos(a),
      s = Math.sin(a),
      w = r * (k % 3 ? 0.025 : 0.045)
    m.face(
      (
        [
          [-w, r * 0.62],
          [w, r * 0.62],
          [w, r * 0.86],
          [-w, r * 0.86],
        ] as V2[]
      ).map(([x, y]) => f.at(x * c + y * s, y * c - x * s, 0.036)),
      { mat: 'paint', tint: '#1b1d1e' },
    )
  }
  hand(5.3, r * 0.56, r * 0.05)
  hand(1.2, r * 0.82, r * 0.035)
  return part
}
/** Stone-framed dormer for a mansard roof. Origin: middle of the sill line on the plane of its front; the roof lies `back(z)` metres behind it at height z. */
export function dormer(
  o: { w: number; h: number; e?: number; back: (z: number) => number; trim?: Paint; slate: Paint; bars?: [number, number] },
  fine: boolean,
): Part {
  const part = new Part(),
    m = part.m,
    f = front(),
    { w, h } = o,
    e = o.e ?? 0.2,
    trim = o.trim ?? STONE,
    W = w / 2 + e,
    z0 = -0.22,
    z1 = h + e
  m.paint(trim)
  const win = stoneWindow({ w, h, surround: 0, sill: 0, deep: 0.16, bars: o.bars ?? [2, 3], transom: 0, trim }, fine)
  part.put(win, [0, 0, 0])
  m.face([f.at(-W, z0), f.at(W, z0), f.at(W, z1), f.at(-W, z1)], trim, fine ? [hole(f, 0, 0, w, h)] : [])
  if (fine) {
    f.block(m, -W - 0.05, z0 - 0.02, W + 0.05, z0 + 0.12, 0, 0.09)
    f.block(m, -W - 0.03, z1 - 0.06, W + 0.03, z1 + 0.02, 0, 0.05)
    f.block(m, -W - 0.09, z1 + 0.02, W + 0.09, z1 + 0.13, -0.05, 0.13)
  }
  const b0 = o.back(z0),
    b1 = o.back(z1 + 0.13)
  for (const s of [-1, 1]) {
    const q = [f.at(s * W, z0, 0), f.at(s * W, z0, -b0), f.at(s * W, z1, -b1), f.at(s * W, z1, 0)]
    m.face(s > 0 ? q : q.reverse(), o.slate)
  }
  const zt = z1 + 0.13,
    up = 0.42,
    bt = o.back(zt + up) + 0.05
  m.face([f.at(-W - 0.09, zt, 0.13), f.at(W + 0.09, zt, 0.13), f.at(W + 0.02, zt + up, -bt), f.at(-W - 0.02, zt + up, -bt)], o.slate)
  if (fine)
    for (const s of [-1, 1]) {
      const q = [f.at(s * (W + 0.09), zt, 0.13), f.at(s * (W + 0.09), zt - 0.02, -b1 - 0.1), f.at(s * (W + 0.02), zt + up, -bt)]
      m.face(s > 0 ? q : q.reverse(), o.slate)
    }
  return part
}
