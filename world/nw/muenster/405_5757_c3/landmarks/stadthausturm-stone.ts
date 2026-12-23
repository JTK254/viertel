// Stonework of the Stadthausturm: single blocks with their own weathering, half columns, mouldings, cross windows.
// Everything here works on a Face: u runs to the right along the wall, v up, d out of it.
import { volute } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { mix } from '../../../../../kit/materials.ts'
import { box, Face, lathe, random, sweep } from '../../../../../kit/shapes.ts'

/** Half width (north to south) and half depth (west to east) of the shaft. */
export const HX = 3.5,
  HY = 3.55
/** Levels, metres above the pavement. */
export const Z = { corbel: 15.5, one: 19.15, two: 23.05, three: 26.75, ridge: 31.0 }
/** The kit's `stone` has joints of its own, which would run across these blocks; `plain` has none. */
export const stone = (tint: string): Paint => ({ mat: 'plain', tint })
export const PALE = stone('#b8a582'),
  TRIM = stone('#a18e6b'),
  AGED = stone('#7e6e54'),
  SOOT = stone('#4d4337'),
  JOINT = stone('#b3a180'),
  DARK: Paint = { mat: 'paint', tint: '#1b1916' }
/** Mean colour of a wall for the version seen from far away. */
export const FAR = { pale: stone('#a5957a'), mixed: stone('#867759'), dark: stone('#6c5f4c') }
const FRESH = ['#b3a182', '#a79573', '#baa887', '#a0906f', '#b09c76', '#998868'],
  BLACK = ['#4c4338', '#574b3d', '#433b32', '#625443', '#51473a', '#6b5c47', '#786850']

/** The four walls, seen from outside: west (to Rothenburg), south, east, north. */
export const WEST = new Face([-HX, -HY, 0], [0, -1, 0]),
  SOUTH = new Face([HX, -HY, 0], [1, 0, 0]),
  EAST = new Face([HX, HY, 0], [0, 1, 0]),
  NORTH = new Face([-HX, HY, 0], [-1, 0, 0])

export type Rect = readonly [u0: number, v0: number, u1: number, v1: number]
const less = (r: Rect, k: Rect): Rect[] => {
  if (k[2] <= r[0] || k[0] >= r[2] || k[3] <= r[1] || k[1] >= r[3]) return [r]
  const o: Rect[] = [],
    a = Math.max(r[1], k[1]),
    b = Math.min(r[3], k[3])
  if (k[1] > r[1]) o.push([r[0], r[1], r[2], k[1]])
  if (k[3] < r[3]) o.push([r[0], k[3], r[2], r[3]])
  if (k[0] > r[0]) o.push([r[0], a, k[0], b])
  if (k[2] < r[2]) o.push([k[2], a, r[2], b])
  return o
}
/** Slow change over a wall, −1 to 1, so that soot lies in clouds and not in a chequered pattern. */
const cloud = (seed: string) => {
  const r = random(seed + ' cloud'),
    g = Array.from({ length: 256 }, () => r() * 2 - 1),
    at = (x: number, y: number) => g[(((x % 16) + 16) % 16) + 16 * (((y % 16) + 16) % 16)]
  return (u: number, v: number) => {
    const x = u / 1.5,
      y = v / 1.1,
      i = Math.floor(x),
      j = Math.floor(y),
      s = (x - i) ** 2 * (3 - 2 * (x - i)),
      t = (y - j) ** 2 * (3 - 2 * (y - j))
    return (at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t
  }
}
/** Stone left rough: a slanted edge all round and a broken face, `d` thick at its highest point. */
function rough(m: Mesh, f: Face, r: Rect, d: number, rnd: ReturnType<typeof random>, p: Paint) {
  const w = r[2] - r[0],
    h = r[3] - r[1],
    e = Math.min(0.055, w * 0.25, h * 0.25),
    base: V2[] = [
      [r[0], r[1]],
      [r[2], r[1]],
      [r[2], r[3]],
      [r[0], r[3]],
    ],
    low = base.map(q => f.at(q[0], q[1], -0.012)),
    high = base.map(([u, v], i) =>
      f.at(u + (i === 1 || i === 2 ? -e : e) * rnd.range(0.7, 1.5), v + (i > 1 ? -e : e) * rnd.range(0.7, 1.5), d * rnd.range(0.45, 0.85)),
    ),
    mid = f.at((r[0] + r[2]) / 2 + w * rnd.range(-0.22, 0.22), (r[1] + r[3]) / 2 + h * rnd.range(-0.2, 0.2), d)
  m.paint(p)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    m.face([low[i], low[j], high[j]])
    m.face([low[i], high[j], high[i]])
    m.face([high[i], high[j], mid])
  }
}
/** Wall of single blocks. `sooty` says how black the stones at u, v are, 0 to 1; `keep` stays free for windows and the like. */
export function blocks(
  m: Mesh,
  f: Face,
  r: Rect,
  keep: Rect[],
  sooty: (u: number, v: number) => number,
  seed: string,
  o: { course?: number; long?: number; proud?: V2; boss?: number } = {},
) {
  const rnd = random(seed),
    haze = cloud(seed),
    n = Math.max(1, Math.round((r[3] - r[1]) / (o.course ?? 0.36))),
    h = (r[3] - r[1]) / n,
    long = o.long ?? 0.82,
    g = 0.008
  for (let i = 0; i < n; i++) {
    const v0 = r[1] + i * h,
      v1 = v0 + h
    let u = r[0]
    const first = (i % 2 ? 0.5 : 1) * long * rnd.range(0.8, 1.15)
    while (u < r[2] - 1e-6) {
      let e = u + (u === r[0] ? first : long * rnd.range(0.62, 1.35))
      if (r[2] - e < long * 0.4) e = r[2]
      const um = (u + e) / 2,
        vm = (v0 + v1) / 2,
        // now and then a stone was replaced and is still pale
        t = rnd() < 0.05 ? 0 : Math.max(0, Math.min(1, 0.5 + (sooty(um, vm) - 0.5) * 1.15 + haze(um, vm) * 0.3 + rnd.range(-0.3, 0.3))),
        tint = mix(rnd.pick(FRESH), rnd.pick(BLACK), t),
        k = rnd.range(0.93, 1.05),
        d = o.proud ? rnd.range(o.proud[0], o.proud[1]) : 0,
        cell: Rect = [u === r[0] ? u : u + g, v0 + g, e === r[2] ? e : e - g, v1 - g]
      let parts: Rect[] = [cell]
      for (const q of keep) parts = parts.flatMap(x => less(x, q))
      for (const q of parts) {
        if (q[2] - q[0] < 0.03 || q[3] - q[1] < 0.03) continue
        const paint: Paint = { mat: 'plain', tint, k }
        if (o.boss) rough(m, f, q, o.boss * rnd.range(0.65, 1.1), rnd, paint)
        else if (d) f.block(m, q[0], q[1], q[2], q[3], -0.03, d, paint)
        else f.panel(m, q[0], q[1], q[2], q[3], 0, paint)
      }
      u = e
    }
  }
}
/** The same wall for the version seen from far away: large flat patches with the mean colour of the stones in them. */
export function patches(m: Mesh, f: Face, r: Rect, sooty: (u: number, v: number) => number, seed: string, w = 1.4, h = 0.92) {
  const rnd = random(seed),
    n = Math.round((r[2] - r[0]) / w),
    k = Math.round((r[3] - r[1]) / h)
  for (let j = 0; j < k; j++)
    for (let i = 0; i < n; i++) {
      const at = (a: number, b: number): V2 => [r[0] + ((r[2] - r[0]) * (i + a)) / n, r[1] + ((r[3] - r[1]) * (j + b)) / k],
        [u, v] = at(0.5, 0.5),
        [u0, v0] = at(0, 0),
        [u1, v1] = at(1, 1),
        t = Math.max(0, Math.min(1, 0.5 + (sooty(u, v) - 0.5) * 1.05 + rnd.range(-0.2, 0.2)))
      f.panel(m, u0, v0, u1, v1, 0, { mat: 'plain', tint: mix('#ac9a7a', '#64574a', t) })
    }
}
/** Flat shape `ring` (u, v, counter-clockwise from outside) of a wall that is as thick as d1 − d0. */
export function slab(m: Mesh, f: Face, ring: readonly V2[], d0: number, d1: number, p: Paint, back = true, edge: Paint = p) {
  m.face(
    ring.map(q => f.at(q[0], q[1], d1)),
    p,
  )
  if (back) m.face(ring.map(q => f.at(q[0], q[1], d0)).reverse(), p)
  m.paint(edge)
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    m.face([f.at(a[0], a[1], d1), f.at(a[0], a[1], d0), f.at(b[0], b[1], d0), f.at(b[0], b[1], d1)])
  })
}
/** Round plate on a wall. */
export function disc(m: Mesh, f: Face, u: number, v: number, r: number, d0: number, d1: number, p: Paint, n = 20) {
  slab(
    m,
    f,
    Array.from({ length: n }, (_, i): V2 => [u + Math.cos((i / n) * 6.2832) * r, v + Math.sin((i / n) * 6.2832) * r]),
    d0,
    d1,
    p,
    false,
  )
}
/** Curled end of a gable scroll, lying flat against the wall. */
export function curl(m: Mesh, f: Face, u: number, v: number, r: number, d: number, p: Paint) {
  disc(m, f, u, v, r, -0.3, d, p, 14)
  disc(m, f, u, v, r * 0.66, d, d + 0.03, TRIM, 12)
  disc(m, f, u, v, r * 0.3, d, d + 0.06, p, 8)
}
/** Quarter curves and other bends as points. */
export const bend = (c: V2, r: V2, from: number, to: number, n = 8): V2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180
    return [c[0] + Math.cos(a) * r[0], c[1] + Math.sin(a) * r[1]]
  })

/** Fluted half column on a wall, with base, ring and Ionic capital. Origin: foot, on the wall plane. */
export function halfColumn(h: number, fine: boolean, r = 0.17, out = 0.06, shaft: Paint = AGED): Part {
  const part = new Part(),
    m = part.m,
    c: V3 = [0, -out, 0]
  if (!fine) {
    box(m, [0, -0.09, 0], r * 1.9, 0.26, h, 0, FAR.mixed)
    return part
  }
  box(m, [0, -out + 0.02, 0], r * 2.5, r * 2.5, 0.1, 0, TRIM)
  const turned = (z: number, prof: V2[], p: Paint) => lathe(m, [c[0], c[1], z], prof, 14, p, Math.PI * 0.92, Math.PI * 2.08)
  turned(
    0.1,
    [
      [r * 1.22, 0],
      [r * 1.26, 0.04],
      [r * 1.1, 0.08],
      [r * 1.14, 0.12],
      [r, 0.16],
    ],
    TRIM,
  )
  const cap = 0.24,
    ring = h * 0.4,
    flutes = (z0: number, z1: number, r0: number, r1: number, p: Paint, n = 11) => {
      m.paint(p)
      const at = (i: number, z: number, R: number): V3 => {
        const a = Math.PI * (0.94 + (1.12 * i) / (2 * n)),
          q = i % 2 ? R * 0.87 : R
        return [c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q, z]
      }
      for (let i = 0; i < 2 * n; i++) m.face([at(i, z0, r0), at(i + 1, z0, r0), at(i + 1, z1, r1), at(i, z1, r1)])
    }
  flutes(0.26, ring, r, r, shaft)
  turned(
    ring,
    [
      [r, 0],
      [r * 1.1, 0.02],
      [r * 1.1, 0.07],
      [r * 0.98, 0.09],
    ],
    TRIM,
  )
  flutes(ring + 0.09, h - cap, r * 0.98, r * 0.86, shaft)
  turned(
    h - cap,
    [
      [r * 0.88, 0],
      [r * 0.98, 0.03],
      [r * 0.9, 0.06],
      [r * 1.15, 0.17],
    ],
    TRIM,
  )
  for (const s of [-1, 1]) volute(m, [s * r * 1.02, -out - r * 1.05, h - cap + 0.12], [0, 1, 0], 0.075, r * 1.6)
  box(m, [0, -out + 0.02, h - 0.07], r * 2.7, r * 2.7, 0.07, 0, TRIM, true)
  return part
}

/** Window with stone mullions and a stone transom. Origin: middle of the opening's lower edge; `lights` side by side, two rows. */
export function crossWindow(w: number, h: number, lights: number, fine: boolean, split = 0.5, seed = 1): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([-w / 2, 0, 0], [0, -1, 0]),
    post = 0.13,
    deep = 0.2,
    lw = (w - post * (lights - 1)) / lights,
    zt = h * split,
    look = {
      w: lw,
      h: zt,
      sill: 0,
      sashes: 1,
      transom: 0,
      bars: [1, 1] as [number, number],
      fw: 0.05,
      deep,
      arch: 0,
      room: 'office' as const,
    }
  if (!fine) {
    p.panes.add(f, 0, 0, w, h, 0.14, { ...look, w, h, sashes: lights, transom: split, frame: '#8d7e63', fw: 0.09 }, 0.4)
    return p
  }
  const rnd = random(seed + w * 13)
  m.paint(TRIM)
  const jamb = (a: V2, b: V2) => m.face([f.at(a[0], a[1], 0.03), f.at(b[0], b[1], 0.03), f.at(b[0], b[1], -deep), f.at(a[0], a[1], -deep)])
  jamb([0, 0], [w, 0])
  jamb([w, 0], [w, h])
  jamb([w, h], [0, h])
  jamb([0, h], [0, 0])
  // flat stone frame round the opening, a hair in front of the blocks
  const e = 0.13
  for (const [a, b, c, d] of [
    [-e, 0, 0, h],
    [w, 0, w + e, h],
    [-e, h, w + e, h + e],
  ])
    f.block(m, a, b, c, d, -0.03, 0.03, PALE)
  for (let i = 1; i < lights; i++) f.block(m, i * lw + (i - 1) * post, 0, i * (lw + post), h, -deep, -0.03, TRIM)
  f.block(m, 0, zt - 0.07, w, zt + 0.07, -deep, 0, TRIM)
  f.block(m, -e - 0.12, zt - 0.02, w + e + 0.12, zt + 0.07, -0.03, 0.1, AGED)
  f.block(m, -e, -0.12, w + e, 0, -deep, 0.05, TRIM)
  for (let i = 0; i < lights; i++) {
    const u = i * (lw + post)
    p.panes.add(f, u, 0, u + lw, zt - 0.07, -deep + 0.04, { ...look, frame: '#e4e0d4' }, rnd())
    p.panes.add(f, u, zt + 0.07, u + lw, h, -deep + 0.02, { ...look, frame: '#5b4d3b', fw: 0.03 }, rnd())
  }
  return p
}
/** Moulding on all four sides or along a piece of the outline (outside on the right). Profile: [out of the wall, height]. */
export const ledge = (m: Mesh, path: readonly V2[], profile: readonly V2[], z: number, p: Paint, closed = false) =>
  sweep(m, path, profile, z, p, closed)
/** The same with a black weathered top: the last two steps of the profile are its slope. */
export const cornice = (m: Mesh, path: readonly V2[], profile: readonly V2[], z: number, closed = false) => {
  sweep(m, path, profile.slice(0, -2), z, TRIM, closed)
  sweep(m, path, profile.slice(-3), z, SOOT, closed)
}
export const SQUARE: V2[] = [
  [-HX, -HY],
  [HX, -HY],
  [HX, HY],
  [-HX, HY],
]
/** Row of small teeth under a cornice. */
export function teeth(m: Mesh, f: Face, u0: number, u1: number, v: number, d0: number, d1: number, p: Paint, step = 0.15, h = 0.07) {
  const n = Math.max(1, Math.round((u1 - u0) / step)),
    s = (u1 - u0) / n
  m.paint(p)
  for (let i = 0; i < n; i++) {
    const a = u0 + (i + 0.2) * s,
      b = u0 + (i + 0.8) * s
    m.face([f.at(a, v, d1), f.at(b, v, d1), f.at(b, v + h, d1), f.at(a, v + h, d1)])
    m.face([f.at(a, v, d0), f.at(a, v, d1), f.at(a, v + h, d1), f.at(a, v + h, d0)])
    m.face([f.at(b, v, d1), f.at(b, v, d0), f.at(b, v + h, d0), f.at(b, v + h, d1)])
    m.face([f.at(a, v, d0), f.at(b, v, d0), f.at(b, v, d1), f.at(a, v, d1)])
  }
}
