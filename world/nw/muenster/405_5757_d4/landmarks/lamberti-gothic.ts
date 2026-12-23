// Gothic parts for St. Lamberti: pointed arches, tracery, crockets, pinnacles, gables, parapets.
// Lines are drawn in the u, v of a Face (u right, v up); a depth is how far something stands out of that wall.
import { mould } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import { add, cross, unit, type Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { box, Face, mitres, random } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

// The church is built of yellow-grey Baumberg sandstone; everything carved has gone dark, the tower nearly black. Soot is a neutral
// grey, not brown: that is what makes the tower stand out against the warm walls.
export const WALL: Paint = { mat: 'dressed', tint: '#cbba94' },
  TRIM: Paint = { mat: 'stone', tint: '#ab9b79' },
  CARVED: Paint = { mat: 'stone', tint: '#4b443a' },
  BASE: Paint = { mat: 'dressed', tint: '#6f675a' },
  TOWER: Paint = { mat: 'dressed', tint: '#5d574e' },
  DUSK: Paint = { mat: 'stone', tint: '#3a3631' },
  SPIRE: Paint = { mat: 'stone', tint: '#494440' },
  DARK: Paint = { mat: 'plain', tint: '#1f1e1c' },
  TILE: Paint = { mat: 'roof-tile', tint: '#88462a' },
  HIP: Paint = { mat: 'roof-tile', tint: '#88462c' },
  LEAD: Paint = { mat: 'plain', tint: '#393733' },
  OAK: Paint = { mat: 'wood', tint: '#4d3a2a' }
export const GLASS: WindowLook = {
  w: 1,
  h: 1,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [12, 15],
  frame: '#23282c',
  fw: 0.06,
  deep: 0,
  arch: 0,
  room: 'dark',
}

export const arc = (cx: number, cy: number, r: number, a0: number, a1: number, n = 6): V2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
  })
export const shift = (p: readonly V2[], u: number, v: number): V2[] => p.map(q => [q[0] + u, q[1] + v])
export const flip = (p: readonly V2[]): V2[] => p.map(q => [-q[0], q[1]] as V2)

/** A pointed opening: `w` wide, straight up to `spring`, then two arcs of radius `r`. */
export type Arch = { w: number; sill: number; spring: number; r: number }
/** Height of the point. `o` moves the whole line inwards. */
export const apex = (a: Arch, o = 0) => a.spring + Math.sqrt(Math.max(0, (a.r - o) ** 2 - (a.r - a.w / 2) ** 2))
/** Radius that gives a pointed arch of width w the rise h. */
export const radius = (w: number, h: number) => (h * h + (w * w) / 4) / w
/** The line of the opening from its lower left corner over the point to the lower right one, moved inwards by `o`. */
export function outline(a: Arch, o = 0, n = 6): V2[] {
  const c = a.r - a.w / 2,
    r = a.r - o,
    t = (Math.acos(Math.min(1, c / r)) * 180) / Math.PI,
    l = arc(c, a.spring, r, 180, 180 - t, n)
  return [[-(a.w / 2 - o), a.sill], ...l, ...flip(l).reverse().slice(1), [a.w / 2 - o, a.sill]]
}
export const ringOf =
  (a: Arch, n = 6) =>
  (f: Face, u: number, v: number) =>
    outline(a, 0, n).map(q => f.at(u + q[0], v + q[1]))

/** The stepped, moulded sides of an opening. `prof` lists [how far in, depth] from the wall inwards. */
export function jamb(m: Mesh, f: Face, u: number, v: number, a: Arch, prof: readonly V2[], p?: Paint, n = 6) {
  if (p) m.paint(p)
  const L = prof.map(q => outline(a, q[0], n)),
    at = (k: number, i: number) => f.at(u + L[k][i][0], v + L[k][i][1], prof[k][1])
  for (let k = 0; k + 1 < prof.length; k++)
    for (let i = 0; i + 1 < L[k].length; i++) m.face([at(k, i), at(k + 1, i), at(k + 1, i + 1), at(k, i + 1)])
}

/** Stone rib along a line, `w` wide and `t` thick, its front at depth `d`. Tracery is made of these. `both` also gives it a back,
 *  for places where the sky shows through; `thin` leaves only a ridge. */
export function rib(
  m: Mesh,
  f: Face,
  line: readonly V2[],
  w: number,
  d: number,
  t: number,
  o: { closed?: boolean; both?: boolean; thin?: boolean; flat?: boolean; p?: Paint } = {},
) {
  if (o.p) m.paint(o.p)
  const h = w / 2,
    e = w * 0.2,
    // `flat` is the far version: a strip without thickness, seen from both sides
    sec: V2[] = o.flat
      ? [
          [-h, d - t / 2],
          [h, d - t / 2],
          [-h, d - t / 2],
        ]
      : o.both
        ? o.thin
          ? [
              [-h, d - t / 2],
              [0, d],
              [h, d - t / 2],
              [0, d - t],
              [-h, d - t / 2],
            ]
          : [
              [-h, d - t / 2],
              [-e, d],
              [e, d],
              [h, d - t / 2],
              [e, d - t],
              [-e, d - t],
              [-h, d - t / 2],
            ]
        : o.thin
          ? [
              [-h, d - t],
              [0, d],
              [h, d - t],
            ]
          : [
              [-h, d - t],
              [-e, d],
              [e, d],
              [h, d - t],
            ],
    n = line.length,
    off = mitres(line, !!o.closed),
    at = (i: number, k: number) => {
      const q = line[i % n],
        s = off[i % n]
      return f.at(q[0] + s[0] * sec[k][0], q[1] + s[1] * sec[k][0], sec[k][1])
    }
  for (let i = 0; i < (o.closed ? n : n - 1); i++)
    for (let k = 0; k + 1 < sec.length; k++) m.face([at(i, k), at(i, k + 1), at(i + 1, k + 1), at(i + 1, k)])
}

// ---- single stones ---------------------------------------------------------------------------------------------------------
// Centuries of repairs have made the walls a patchwork: yellow, grey and nearly black blocks side by side.
const hash = (x: number, y: number, s: number) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453
  return v - Math.floor(v)
}
const COURSE = 0.45,
  REPEAT = 2.7
const inside = (q: V2, r: readonly V2[]) => {
  let c = false
  for (let i = 0, j = r.length - 1; i < r.length; j = i++)
    if (r[i][1] > q[1] !== r[j][1] > q[1] && q[0] < ((r[j][0] - r[i][0]) * (q[1] - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c
  return c
}
/** Recolours single blocks of a wall of material "dressed". The blocks are exactly those the texture draws (pipeline/textures.ts),
 *  so every change of colour falls on a joint. `pick` gets a random number and the height, and may leave a block as it is. */
export function stones(
  m: Mesh,
  f: Face,
  [u0, v0, u1, v1]: readonly [number, number, number, number],
  seed: string,
  pick: (r: number, v: number) => Paint | undefined,
  holes: readonly (readonly V2[])[] = [],
  d = 0.018, // enough to stay apart from the wall at 200 m, too little to be seen from the side
) {
  const rnd = random(seed),
    o = f.at(0, 0),
    ou = o[0] * f.t[0] + o[1] * f.t[1],
    oz = o[2]
  for (let k = Math.floor((v0 + oz) / COURSE); k * COURSE - oz < v1; k++) {
    const row = ((k % 6) + 6) % 6,
      cuts = [0, 0.24 + hash(row, 1, 5) * 0.16, 0.58 + hash(row, 2, 5) * 0.16, 1],
      off = hash(row, 3, 5),
      b0 = Math.max(v0, k * COURSE - oz),
      b1 = Math.min(v1, (k + 1) * COURSE - oz)
    if (b1 - b0 < 0.1) continue
    for (let n = Math.floor((u0 + ou) / REPEAT) - 1; (n + cuts[0] - off) * REPEAT - ou < u1; n++)
      for (let c = 0; c < 3; c++) {
        const a0 = Math.max(u0, (n + cuts[c] - off) * REPEAT - ou),
          a1 = Math.min(u1, (n + cuts[c + 1] - off) * REPEAT - ou)
        if (a1 - a0 < 0.12) continue
        const p = pick(rnd(), (b0 + b1) / 2)
        if (!p) continue
        const touches = holes.some(
          h =>
            h.some(q => q[0] > a0 && q[0] < a1 && q[1] > b0 && q[1] < b1) ||
            [0, 0.25, 0.5, 0.75, 1].some(t => [0, 0.5, 1].some(w => inside([a0 + (a1 - a0) * t, b0 + (b1 - b0) * w], h))),
        )
        if (!touches) m.face([f.at(a0, b0, d), f.at(a1, b0, d), f.at(a1, b1, d), f.at(a0, b1, d)], p)
      }
  }
}
/** The same stone, lighter or darker. */
export const toned = (p: Paint, k: number): Paint => (typeof p === 'string' ? { mat: p, k } : { ...p, k: (p.k ?? 1) * k })
const YELLOW: Paint = { mat: 'dressed', tint: '#cfae70' },
  PALE: Paint = { mat: 'dressed', tint: '#dccfae' },
  GREY: Paint = { mat: 'dressed', tint: '#a99d85' },
  SOOT: Paint = { mat: 'dressed', tint: '#857a67' }
/** Stones of the church walls; under the cornice and above the foot more of them are dark. `age` adds soot: buttresses and the choir. */
export const churchStone =
  (top: number, age = 0) =>
  (r: number, v: number): Paint | undefined => {
    const wet = Math.max(0, 1 - (top - v) / 2.2) * 0.2 + Math.max(0, 1 - (v - 1.5) / 3) * 0.16 + age
    if (r < age * 0.3) return BASE
    return r < 0.05 + wet
      ? SOOT
      : r < 0.17 + wet * 1.6
        ? GREY
        : r < 0.29 + wet * 1.6 - age * 0.4
          ? YELLOW
          : r < 0.42 + age
            ? PALE
            : undefined
  }
/** Stones of the tower: washed ones and nearly black ones. */
export const towerStone = (r: number): Paint | undefined =>
  r < 0.2
    ? toned(TOWER, 0.7)
    : r < 0.34
      ? toned(TOWER, 0.85)
      : r < 0.5
        ? toned(TOWER, 1.22)
        : r < 0.57
          ? { mat: 'dressed', tint: '#837a6c' }
          : undefined
/** Upright pier like `loft`, but built of single stones: broad sides get the patchwork of the walls, narrow ones change their tone from
 *  course to course. `pick` works as in `stones`. */
export function coursed(
  m: Mesh,
  a: readonly V2[],
  z0: number,
  b: readonly V2[],
  z1: number,
  p: Paint,
  seed: string,
  pick: (r: number, v: number) => Paint | undefined = r =>
    r < 0.14 ? toned(p, 0.74) : r < 0.3 ? toned(p, 0.88) : r < 0.44 ? toned(p, 1.1) : r < 0.5 ? toned(p, 1.2) : undefined,
) {
  const rnd = random(seed),
    n = a.length
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n,
      at = (k: number, z: number): V3 => {
        const t = (z - z0) / (z1 - z0)
        return [a[k][0] + (b[k][0] - a[k][0]) * t, a[k][1] + (b[k][1] - a[k][1]) * t, z]
      },
      L = Math.hypot(a[j][0] - a[i][0], a[j][1] - a[i][1])
    if (L > 0.85) {
      m.face([at(i, z0), at(j, z0), at(j, z1), at(i, z1)], p)
      stones(
        m,
        new Face([a[i][0], a[i][1], 0], [(a[j][1] - a[i][1]) / L, -(a[j][0] - a[i][0]) / L, 0]),
        [0, z0, L, z1],
        `${seed} ${i}`,
        pick,
        [],
        0.016,
      )
      continue
    }
    for (let z = z0; z < z1 - 0.01;) {
      // one to three courses are alike
      let e = (Math.floor(z / COURSE + 0.01) + 1 + Math.floor(rnd() * 3)) * COURSE
      if (z1 - e < 0.2) e = z1
      m.face([at(i, z), at(j, z), at(j, e), at(i, e)], toned(p, rnd() < 0.12 ? 0.7 : 0.88 + rnd() * 0.3))
      z = e
    }
  }
}

/** Foils inside a circle: 3 for a trefoil, 4 for a quatrefoil. A closed line. */
export function foil(cx: number, cy: number, R: number, n: number, turn = 90, seg = 5): V2[] {
  const s = Math.sin(Math.PI / n),
    c = R / (1 + s),
    r = R - c,
    half = 90 + 180 / n
  return Array.from({ length: n }, (_, i) => {
    const a = turn - (i * 360) / n,
      k = (a * Math.PI) / 180
    return arc(cx + Math.cos(k) * c, cy + Math.sin(k) * c, r, a + half, a - half, seg).slice(0, -1)
  }).flat()
}
export const circle = (cx: number, cy: number, r: number, n = 16): V2[] => arc(cx, cy, r, 360, 0, n).slice(0, -1)
/** Leaf shape from the middle of a circle to its rim, the "fish bladder" of late Gothic tracery. */
export function petal(cx: number, cy: number, R: number, a: number, fat = 0.27, swing = 0): V2[] {
  const k = (a * Math.PI) / 180,
    c = Math.cos(k),
    s = Math.sin(k),
    side = (z: number): V2[] =>
      [0.1, 0.32, 0.56, 0.78, 0.97].map((t, i) => {
        const w = z * [0.03, 0.75, 1, 0.72, 0][i] * fat * R + swing * R * t * t,
          l = t * R
        return [cx + c * l - s * w, cy + s * l + c * w]
      })
  return [...side(1), ...side(-1).reverse().slice(1)]
}
/** Petal of the big flowers in the windows: pointed at the heart, round at the end, and swung to one side like a flame. */
export function lobe(cx: number, cy: number, R: number, a: number, r = 0.33, swing = 22): V2[] {
  const c = R * (1 - r),
    p: V2[] = [[0.05 * R, 0], ...arc(c, 0, r * R, 122, -122, 8)]
  return p.map(([x, y]): V2 => {
    const l = Math.hypot(x, y),
      k = Math.atan2(y, x) + ((a + swing * (l / R - 0.7)) * Math.PI) / 180
    return [cx + Math.cos(k) * l, cy + Math.sin(k) * l]
  })
}
/** Head of one light: a pointed arch with two cusps. */
export const lightHead = (u: number, v: number, w: number, n = 4): V2[] =>
  outline({ w, sill: v - 0.02, spring: v, r: w * 0.8 }, 0, n).map(q => [q[0] + u, q[1]])

/** A crocket: the curled leaf that sits on every edge of a Gothic roof line. `out` is the way it grows, `up` the way it curls. */
export function crocket(m: Mesh, at: V3, out: V3, up: V3, s: number, fine = true) {
  const side = unit(cross(up, out)),
    p = (o: number, u: number, w: number): V3 => add(add(add(at, out, o * s), up, u * s), side, w * s)
  if (!fine) {
    const a = p(0, -0.45, 0),
      b = p(0, 0.3, 0.32),
      c = p(0, 0.3, -0.32),
      t = p(1.05, 0.45, 0)
    m.face([a, b, t])
    m.face([b, c, t])
    m.face([c, a, t])
    return
  }
  // a fat, blunt knob: from the street the edges look beaded, not thorny
  const knob = (o: number, u: number, w: number, r: number, back: number) => {
    const b = [p(o, u + r, w), p(o + r * 0.1, u, w + r), p(o - r * 0.1, u - r, w), p(o + r * 0.1, u, w - r)],
      q = p(o - r * back, u - r * 0.3, w * 0.6),
      t = p(o + r * 0.8, u + r * 0.1, w * 1.1)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      m.face([b[j], b[i], t])
      m.face([b[i], b[j], q])
    }
  }
  if (s <= 0.25) return knob(0.68, 0.12, 0, 0.5, 1.5)
  // a large one is a leaf of three lobes on a stalk, its middle curled up
  knob(0.8, 0.26, 0, 0.36, 1)
  knob(0.56, 0.02, 0.36, 0.3, 1.2)
  knob(0.56, 0.02, -0.36, 0.3, 1.2)
  const stalk = (o: number, r: number): V3[] => [p(o, r, 0), p(o, 0, r), p(o, -r, 0), p(o, 0, -r)],
    a = stalk(-0.1, 0.2),
    b = stalk(0.6, 0.2)
  for (let i = 0; i < 4; i++) m.face([a[(i + 1) % 4], a[i], b[i], b[(i + 1) % 4]])
}
const kept = new Map<string, Part>()
const once = (key: string, make: () => Part) => {
  let p = kept.get(key)
  if (!p) kept.set(key, (p = make()))
  return p
}
const side4: V3[] = [
  [0, -1, 0],
  [1, 0, 0],
  [0, 1, 0],
  [-1, 0, 0],
]
/** Finial: stem, a cross of leaves, a smaller one, a bud. About `s` tall; origin at its foot. */
export function finial(s: number, p: Paint, fine: boolean): Part {
  return once(`finial ${s} ${JSON.stringify(p)} ${fine}`, () => {
    const out = new Part(),
      m = out.m
    if (!fine) {
      cone(m, 0, 0, 0, 0.17 * s, s, 0.05 * s, p, 4)
      return out
    }
    cone(m, 0, 0, 0, 0.11 * s, 0.86 * s, 0.09 * s, p, 4)
    for (const d of side4) crocket(m, [d[0] * 0.06 * s, d[1] * 0.06 * s, 0.42 * s], d, [0, 0, 1], 0.36 * s)
    for (const d of side4) crocket(m, [d[0] * 0.06 * s, d[1] * 0.06 * s, 0.74 * s], d, [0, 0, 1], 0.27 * s)
    const a = 0.13 * s
    for (let i = 0; i < 4; i++) {
      const d = side4[i],
        e = side4[(i + 1) % 4]
      m.face([
        [d[0] * a, d[1] * a, 0.9 * s],
        [e[0] * a, e[1] * a, 0.9 * s],
        [0, 0, 1.02 * s],
      ])
      m.face([
        [e[0] * a, e[1] * a, 0.9 * s],
        [d[0] * a, d[1] * a, 0.9 * s],
        [0, 0, 0.8 * s],
      ])
    }
    return out
  })
}
/** Straight cone or post with flat sides, turned so that a square one has its sides to the four winds. */
export function cone(m: Mesh, x: number, y: number, z0: number, r0: number, z1: number, r1: number, p?: Paint, n = 4) {
  if (p) m.paint(p)
  const k = Math.cos(Math.PI / n),
    at = (i: number, r: number, z: number): V3 => {
      const a = ((i - 0.5) / n) * 2 * Math.PI - Math.PI / 2
      return [x + (Math.cos(a) * r) / k, y + (Math.sin(a) * r) / k, z]
    }
  for (let i = 0; i < n; i++)
    if (r1 < 0.004) m.face([at(i, r0, z0), at(i + 1, r0, z0), [x, y, z1]])
    else m.face([at(i, r0, z0), at(i + 1, r0, z0), at(i + 1, r1, z1), at(i, r1, z1)])
}
/** Pinnacle: a square post with a small gable on each side, a steep crocketed spire and a finial. `h` is the full height, `post` that of the shaft. */
export function pinnacle(o: { w: number; h: number; post: number; p: Paint; q?: Paint; gap?: number }, fine: boolean): Part {
  return once(`pin ${JSON.stringify(o)} ${fine}`, () => {
    const out = new Part(),
      m = out.m,
      { w, h, post, p } = o,
      top = o.q ?? p,
      r = w / 2,
      f = Math.min(1.2, Math.max(0.55, w * 1.7)),
      tip = h - f * 0.72
    if (!fine) {
      if (post > 0.01) cone(m, 0, 0, 0, r, post, r, p)
      cone(m, 0, 0, post, r * 1.12, h, 0, top)
      return out
    }
    if (post > 1.2) coursed(m, rect(-r, -r, r, r), 0, rect(-r, -r, r, r), post, p, JSON.stringify(o))
    else if (post > 0.01) box(m, [0, 0, 0], w, w, post, 0, p)
    cone(m, 0, 0, post, r * 0.86, tip, r * 0.16, top)
    const g = w * 1.25,
      s = Math.min(0.26, w * 0.36)
    for (const n of side4) {
      // gable with a drip edge; its top leans on the spire
      const F = new Face([n[0] * r, n[1] * r, post], n),
        e = r * 1.1
      m.face([F.at(-e, -0.12 * w, 0.07 * w), F.at(e, -0.12 * w, 0.07 * w), F.at(0, g, 0.03)], top)
      m.face([F.at(-e, -0.12 * w, 0.07 * w), F.at(0, g, 0.03), F.at(0, g * 0.8, -r * 0.55), F.at(-e, -0.12 * w, -r * 0.4)])
      m.face([F.at(0, g, 0.03), F.at(e, -0.12 * w, 0.07 * w), F.at(e, -0.12 * w, -r * 0.4), F.at(0, g * 0.8, -r * 0.55)])
      if (post > w * 2)
        // sunk panel with a pointed head on the shaft
        rib(m, F, outline({ w: w * 0.62, sill: -post * 0.86, spring: -w * 0.55, r: w * 0.55 }, 0, 2), w * 0.13, 0.035, 0.05, { thin: true })
    }
    // crockets climb the four edges
    const gap = o.gap ?? 0.28,
      L = tip - post,
      n = Math.max(2, Math.floor((L - g * 0.45) / gap))
    for (let i = 0; i < n; i++) {
      const z = post + g * 0.55 + (i + 0.3) * ((L - g * 0.55) / n),
        k = r * 0.86 + (r * 0.16 - r * 0.86) * ((z - post) / L)
      for (const [x, y] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ])
        crocket(m, [x * k, y * k, z], [x * 0.7071, y * 0.7071, 0], [0, 0, 1], s)
    }
    out.put(finial(f, top, fine), [0, 0, tip - 0.06])
    return out
  })
}

/** Ogee line over an arch: it follows the arch and then swings up into a point `up` metres above it. */
export function ogee(a: Arch, up: number, o = 0, from = 0, n = 6): V2[] {
  const all = outline(a, o, 10),
    l = all.slice(1, 11).filter(q => q[0] < -a.w * 0.2),
    q = l[l.length - 1],
    b = l[l.length - 2],
    d = Math.hypot(q[0] - b[0], q[1] - b[1]),
    top = apex(a, o) + up,
    g = top - q[1],
    p1: V2 = [q[0] + ((q[0] - b[0]) / d) * g * 0.42, q[1] + ((q[1] - b[1]) / d) * g * 0.42],
    p2: V2 = [-0.02, top - g * 0.52],
    curve = Array.from({ length: n }, (_, i): V2 => {
      const t = (i + 1) / n,
        s = 1 - t
      return [0, 1].map(k => s * s * s * q[k] + 3 * s * s * t * p1[k] + 3 * s * t * t * p2[k] + t * t * t * [0, top][k]) as unknown as V2
    }),
    left: V2[] = [...(from ? [[l[0][0], a.spring - from] as V2] : []), ...l, ...curve]
  return [...left, ...flip(left).reverse().slice(1)]
}
/** Hood over an arch, with crockets and a finial. */
export function hood(
  out: Part,
  f: Face,
  u: number,
  v: number,
  a: Arch,
  o: { up: number; from?: number; e?: number; s?: number; fin?: number; p?: Paint },
  fine: boolean,
) {
  const e = o.e ?? 0.14,
    line = shift(ogee(a, o.up, -e * 0.4, o.from ?? 0, fine ? 6 : 2), u, v),
    p = o.p ?? CARVED,
    s = o.s ?? 0.36,
    d = e * 1.15
  if (!fine) return
  mould(
    out.m,
    f,
    line,
    [
      [0, -e * 0.5],
      [d * 0.8, -e * 0.5],
      [d, -e * 0.1],
      [d * 0.55, e * 0.5],
      [0, e * 0.6],
    ],
    p,
  )
  // crockets at even steps along both halves, never on the point itself
  const half = line.slice(0, (line.length + 1) / 2),
    len = half.map((q, i) => (i ? Math.hypot(q[0] - half[i - 1][0], q[1] - half[i - 1][1]) : 0)),
    L = len.reduce((x, y) => x + y, 0),
    n = Math.max(3, Math.round(L / (s * 1.55)))
  for (let k = 0; k < n; k++) {
    let t = ((k + 0.35) / n) * L,
      i = 1
    while (t > len[i] && i < half.length - 1) t -= len[i++]
    const [a0, b0] = [half[i - 1], half[i]],
      c = Math.min(1, t / (len[i] || 1)),
      q: V2 = [a0[0] + (b0[0] - a0[0]) * c, a0[1] + (b0[1] - a0[1]) * c],
      l = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1,
      T: V2 = [(b0[0] - a0[0]) / l, (b0[1] - a0[1]) / l]
    for (const z of [1, -1]) {
      const at = f.at(u + (q[0] - u) * z, q[1], d * 0.5),
        dir = (x: number, y: number): V3 => unit(add([f.t[0] * x * z, f.t[1] * x * z, f.t[2] * x * z], f.b, y))
      crocket(out.m, at, unit(add(dir(-T[1], T[0]), f.n, 0.25)), dir(T[0], T[1]), s)
    }
  }
  const tip = line[half.length - 1],
    h = o.fin ?? 0.9
  out.put(finial(h, p, fine), f.at(tip[0], tip[1] - 0.05, d * 0.5), Math.atan2(f.t[1], f.t[0]))
}

export type TraceryWindow = {
  /** Clear width and height up to the point. */ w: number
  h: number
  lights: number
  /** Width of the moulded sides, and how deep the glass sits. */ splay?: number
  deep?: number
  /** Radius of the arch in clear widths: 0.8 is stout, 1.1 is steep. */ k?: number
  /** Tracery over the lights. */ head?: 'star' | 'foils' | 'simple'
  /** Height of the ogee above the arch; 0 leaves the hood out. */ hood?: number
  stone?: Paint
  carved?: Paint
  fin?: number
  sill?: number
  /** Nothing behind the tracery. */ blind?: Paint
}
export const outer = (o: TraceryWindow): Arch => {
  const s = o.splay ?? 0.4,
    k = o.k ?? 0.86,
    r = o.w * k,
    rise = Math.sqrt(r * r - (r - o.w / 2) ** 2)
  return { w: o.w + 2 * s, sill: 0, spring: o.h - rise, r: r + s }
}
const windows = new Map<string, Part>()
/** Church window with moulded sides, mullions, tracery, leaded glass and an ogee hood. Origin: middle of its lower edge on the wall; the hole is ringOf(outer(o)). */
export function traceryWindow(o: TraceryWindow, fine: boolean): Part {
  const key = JSON.stringify(o) + fine,
    old = windows.get(key)
  if (old) return old
  const out = new Part(),
    m = out.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    a = outer(o),
    s = o.splay ?? 0.4,
    D = -(o.deep ?? 0.55),
    p = o.stone ?? TRIM,
    { w, lights: n } = o,
    c = a.spring
  windows.set(key, out)
  if (!fine) {
    // from far away: a pale band and dark glass laid on the wall
    const g = outline(a, s * 0.75, 2).map(q => f.at(q[0], q[1], 0.05))
    m.face([...g].reverse(), DARK)
    return out
  }
  jamb(
    m,
    f,
    0,
    0,
    a,
    [
      [0, 0],
      [0, 0.03],
      [s * 0.12, 0.04],
      [s * 0.2, D * 0.12],
      [s * 0.42, D * 0.16],
      [s * 0.5, D * 0.42],
      [s * 0.6, D * 0.4],
      [s * 0.74, D * 0.5],
      [s, D * 0.72],
      [s, D],
    ],
    p,
    6,
  )
  const W = a.w / 2,
    b = o.sill ?? 0.4
  m.face([f.at(-W - 0.08, -0.1, 0.12), f.at(W + 0.08, -0.1, 0.12), f.at(w / 2, b, D), f.at(-w / 2, b, D)], p)
  m.face([f.at(-W - 0.08, -0.22, 0.12), f.at(W + 0.08, -0.22, 0.12), f.at(W + 0.08, -0.1, 0.12), f.at(-W - 0.08, -0.1, 0.12)])
  m.face([f.at(-W - 0.08, -0.28, 0), f.at(W + 0.08, -0.28, 0), f.at(W + 0.08, -0.22, 0.12), f.at(-W - 0.08, -0.22, 0.12)])
  if (o.blind)
    m.face(
      [...outline(a, s, 6)].reverse().map(q => f.at(q[0], q[1], D - 0.02)),
      o.blind,
    )
  else {
    const rows = Math.max(1, Math.round(o.h / 3.2))
    for (let i = 0; i < rows; i++)
      out.panes.add(f, -w / 2 - 0.05, (o.h / rows) * i, w / 2 + 0.05, (o.h / rows) * (i + 1), D - 0.03, GLASS, 0.37 + i * 0.13)
  }
  const T = 0.2,
    d = D + T,
    head = o.head ?? 'star',
    lw = w / n,
    lh = head === 'simple' ? c - lw * 0.1 : c - w * (head === 'star' ? 0.1 : 0.02) - lw * 0.78
  m.paint(p)
  for (let i = 1; i < n; i++)
    rib(
      m,
      f,
      [
        [-w / 2 + i * lw, b],
        [-w / 2 + i * lw, head === 'simple' ? apex(a, s) - Math.abs(i - n / 2) * lw * 0.9 : lh],
      ],
      i * 2 === n ? 0.17 : 0.13,
      d,
      T,
    )
  for (let i = 0; i < n; i++) {
    const u = -w / 2 + (i + 0.5) * lw
    rib(m, f, lightHead(u, lh, lw, 4), 0.12, d - 0.02, T * 0.8, { thin: true })
    // two cusps give every light its trefoil head
    for (const z of [-1, 1])
      rib(
        m,
        f,
        [
          [u + z * lw * 0.5, lh - lw * 0.02],
          [u + z * lw * 0.2, lh + lw * 0.16],
          [u + z * lw * 0.24, lh + lw * 0.5],
        ],
        0.075,
        d - 0.06,
        T * 0.5,
        { thin: true },
      )
  }
  const r = a.r - s,
    R = w * (head === 'star' ? 0.41 : 0.355),
    cy = c + Math.sqrt(Math.max(0, (r - R) ** 2 - (r - w / 2) ** 2))
  if (head === 'star') {
    // six flames turn round one heart; two cusps in each
    for (let i = 0; i < 6; i++) {
      const q = 30 + i * 60
      rib(m, f, lobe(0, cy, R, q), 0.09, d, T, { closed: true, thin: true })
      for (const z of [-1, 1]) {
        const k = ((q + z * 23) * Math.PI) / 180,
          e = ((q + z * 7 + 2) * Math.PI) / 180
        rib(
          m,
          f,
          [
            [Math.cos(k) * R * 0.66, cy + Math.sin(k) * R * 0.66],
            [Math.cos(e) * R * 0.6, cy + Math.sin(e) * R * 0.6],
          ],
          0.06,
          d - 0.04,
          T * 0.6,
          { thin: true },
        )
      }
    }
    rib(m, f, circle(0, cy, R * 0.1, 6), 0.1, d + 0.02, T, { closed: true, thin: true })
    // small foils fill the corners between the flower, the arch and the lights
    for (const z of [-1, 1])
      rib(m, f, foil(z * w * 0.408, c - w * 0.045, w * 0.085, 3, 90, 3), 0.075, d - 0.02, T * 0.7, { closed: true, thin: true })
    rib(m, f, foil(0, apex(a, s) - w * 0.115, w * 0.07, 3, 90, 3), 0.06, d - 0.02, T * 0.7, { closed: true, thin: true })
  } else if (head === 'foils') {
    const q = R * 0.62
    for (const [x, y] of [
      [0, cy + R * 0.42],
      [-R * 0.66, cy - R * 0.48],
      [R * 0.66, cy - R * 0.48],
    ]) {
      rib(m, f, circle(x, y, q, 12), 0.12, d, T, { closed: true, thin: true })
      rib(m, f, foil(x, y, q * 0.86, 3, y > cy ? 90 : 30, 3), 0.075, d - 0.02, T * 0.7, { closed: true, thin: true })
    }
  }
  if (o.hood) hood(out, f, 0, 0, a, { up: o.hood, from: 0.5, e: 0.17, s: 0.35, fin: o.fin ?? 1.15, p: o.carved }, fine)
  return out
}

/** One ring of the parapet: a round band, a trefoil that leans against it from inside, so that a crescent stays open beside it, and
 *  a leaf in the gap to the next ring. `len` long and `h` high, seen from both sides. */
export function wave(p: Paint, len: number, h: number): Part {
  return once(`wave ${len} ${h} ${JSON.stringify(p)}`, () => {
    const out = new Part(),
      f = new Face([0, 0, 0], [0, -1, 0]),
      R = Math.min(h * 0.5, len * 0.53),
      cx = len / 2,
      cy = h / 2
    rib(
      out.m,
      f,
      circle(0, 0, 1, 16).map(([x, y]): V2 => [cx + x * R, cy + y * (h * 0.49)]),
      0.15 * h,
      0.1,
      0.2,
      { both: true, thin: true, closed: true, p },
    )
    // the smaller curve inside, low on the left, with a cusp on either side
    rib(out.m, f, arc(cx - 0.13 * h, cy - 0.12 * h, 0.26 * h, 215, -45, 9), 0.085 * h, 0.06, 0.12, { both: true, thin: true })
    for (const [x, y, u, v] of [
      [-0.38, 0.0, -0.22, -0.13],
      [0.1, 0.02, -0.04, -0.12],
    ])
      rib(
        out.m,
        f,
        [
          [cx + x * h, cy + y * h],
          [cx + u * h, cy + v * h],
        ],
        0.07 * h,
        0.05,
        0.1,
        { both: true, thin: true },
      )
    for (const [y, t] of [
      [0, 0.24],
      [h, -0.2],
    ])
      rib(
        out.m,
        f,
        [
          [0, y],
          [0, y + t * h],
        ],
        0.15 * h,
        0.05,
        0.1,
        { both: true, thin: true },
      )
    return out
  })
}
/** A run of parapet from a to b at height z: rails, waves, leaf cornice underneath. The outside is on the right. */
export function parapet(out: Part, a: V2, b: V2, z: number, o: { h?: number; p?: Paint; frieze?: boolean; step?: number }, fine: boolean) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n: V3 = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0],
    f = new Face([a[0], a[1], z], n),
    p = o.p ?? CARVED,
    h = o.h ?? 1.05,
    r = 0.15,
    m = out.m
  if (!fine) {
    f.block(m, 0, 0, L, h, -0.14, 0.14, p)
    m.face([f.at(L, 0, -0.14), f.at(0, 0, -0.14), f.at(0, h, -0.14), f.at(L, h, -0.14)])
    return
  }
  for (const [v0, v1, d] of [
    [0, r * 0.8, 0.12],
    [h - r, h, 0.15],
  ]) {
    f.block(m, 0, v0, L, v1, -d, d, p)
    m.face([f.at(L, v0, -d), f.at(0, v0, -d), f.at(0, v1, -d), f.at(L, v1, -d)])
  }
  const k = Math.max(1, Math.round(L / (o.step ?? 0.88))),
    part = wave(p, Math.round((L / k) * 100) / 100, h - r * 1.8)
  for (let i = 0; i < k; i++) out.on(f, part, (i / k) * L, r * 0.8)
}
/** Row of small carved leaves under a cornice. */
export function leafRow(m: Mesh, f: Face, u0: number, u1: number, v: number, d: number, s = 0.17, p?: Paint) {
  if (p) m.paint(p)
  const n = Math.max(1, Math.round((u1 - u0) / (s * 2.1)))
  for (let i = 0; i < n; i++) {
    const u = u0 + ((i + 0.5) / n) * (u1 - u0),
      t = f.at(u, v, d + s * 0.55),
      a = f.at(u - s, v - s * 0.2, d),
      b = f.at(u, v - s * 0.9, d),
      c = f.at(u + s, v - s * 0.2, d),
      e = f.at(u, v + s * 0.8, d)
    m.face([a, b, t])
    m.face([b, c, t])
    m.face([c, e, t])
    m.face([e, a, t])
  }
}
/** Solid between two level outlines with the same number of corners: tapering piers, sloping caps. */
export function loft(m: Mesh, a: readonly V2[], z0: number, b: readonly V2[], z1: number, p?: Paint, lid = false) {
  if (p) m.paint(p)
  const n = a.length
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n,
      q: V3[] = [
        [a[i][0], a[i][1], z0],
        [a[j][0], a[j][1], z0],
        [b[j][0], b[j][1], z1],
        [b[i][0], b[i][1], z1],
      ]
    // an edge that shrinks to a point leaves a triangle
    m.face(Math.hypot(b[i][0] - b[j][0], b[i][1] - b[j][1]) < 1e-4 ? q.slice(0, 3) : q)
  }
  if (lid) m.face(b.map(q => [q[0], q[1], z1] as V3))
}
export const rect = (x0: number, y0: number, x1: number, y1: number): V2[] => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
]
export const grow = (r: readonly V2[], d: number): V2[] => {
  const o = mitres(r, true)
  return r.map((q, i) => [q[0] + o[i][0] * d, q[1] + o[i][1] * d])
}
/** Gargoyle: a beast that leans out and spits rain. It grows from `at` along `dir`. */
export function gargoyle(m: Mesh, at: V3, dir: V2, L: number, p: Paint) {
  m.paint(p)
  const l = Math.hypot(dir[0], dir[1]),
    x = dir[0] / l,
    y = dir[1] / l,
    q = (d: number, w: number, z: number): V3 => [at[0] + x * d - y * w, at[1] + y * d + x * w, at[2] + z],
    S: [number, number, number, number][] = [
      [0, 0.16, -0.16, 0.18],
      [L * 0.45, 0.13, -0.1, 0.17],
      [L * 0.7, 0.1, 0.02, 0.22],
      [L * 0.8, 0.15, 0.02, 0.36],
      [L, 0.08, 0.06, 0.2],
    ],
    ring = ([d, w, lo, hi]: [number, number, number, number]): V3[] => [q(d, w, lo), q(d, -w, lo), q(d, -w * 0.8, hi), q(d, w * 0.8, hi)]
  for (let i = 0; i + 1 < S.length; i++) {
    const a = ring(S[i]),
      b = ring(S[i + 1])
    for (let k = 0; k < 4; k++) m.face([a[(k + 1) % 4], a[k], b[k], b[(k + 1) % 4]])
  }
  m.face(ring(S[S.length - 1]).reverse())
  for (const z of [1, -1]) {
    // folded wings and ears
    m.face([q(L * 0.12, z * 0.15, 0.1), q(L * 0.5, z * 0.13, 0.12), q(L * 0.2, z * 0.26, 0.42)])
    m.face([q(L * 0.5, z * 0.13, 0.12), q(L * 0.12, z * 0.15, 0.1), q(L * 0.2, z * 0.26, 0.42)])
  }
}
