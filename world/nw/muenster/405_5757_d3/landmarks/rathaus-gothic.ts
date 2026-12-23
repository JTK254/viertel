// Gothic parts the kit does not have: pointed arches, tracery cut from stone plates, pinnacles, crockets, leaf friezes.
// Outlines are lists of [u, v] on a wall, counter-clockwise as seen from the street. Parts stand on the wall plane y = 0 and look to −y.
import { lump, mould } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, mitres, random, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

export const DRESSED: Paint = { mat: 'dressed', tint: '#dacdb2' },
  PLAIN: Paint = { mat: 'stone', tint: '#d5c9ae' },
  WEATHERED: Paint = { mat: 'stone', tint: '#ada495' },
  DARKSTONE: Paint = { mat: 'stone', tint: '#7d7468' },
  RUBBLE: Paint = { mat: 'rustic', tint: '#8f8570', uv: 2.6 },
  /** Not as shiny as other metal: polished sheets would flash white wherever the sun comes over the gable. */
  LEAD: Paint = { mat: 'plain', tint: '#62625e' },
  TILE: Paint = { mat: 'roof-tile', tint: '#a05a42' },
  GILT: Paint = { mat: 'metal', tint: '#efc65a' },
  INK: Paint = { mat: 'paint', tint: '#23201f' }

/** The same paint, a little lighter or darker, so that single stones stand apart. */
export const shaded = (p: Paint, k: number): Paint => (typeof p === 'string' ? { mat: p, k } : { ...p, k: (p.k ?? 1) * k })
export const shift = (r: readonly V2[], u: number, v: number, s = 1): V2[] => r.map(q => [q[0] * s + u, q[1] * s + v] as V2)
/** Left and right swapped, still counter-clockwise. */
export const flip = (r: readonly V2[]): V2[] => r.map(q => [-q[0], q[1]] as V2).reverse()
/** Points from p (left out) to q along a shallow bow; `b` is its height as a share of the length, positive to the right of travel. */
export const bow = (p: V2, q: V2, b: number, n = 5): V2[] =>
  Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / n,
      k = 4 * b * t * (1 - t),
      dx = q[0] - p[0],
      dy = q[1] - p[1]
    return [p[0] + dx * t + dy * k, p[1] + dy * t - dx * k] as V2
  })
export const circle = (u: number, v: number, r: number, n = 20): V2[] =>
  Array.from({ length: n }, (_, i) => [u + Math.cos((i / n) * 6.28319) * r, v + Math.sin((i / n) * 6.28319) * r] as V2)

/** Half a pointed arch from the right springer up to the tip: `a` half the width, `rise` its height. */
const half = (a: number, rise: number, n: number): V2[] => {
  const R = (a * a + rise * rise) / (2 * a),
    end = Math.atan2(rise, R - a)
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = (end * i) / n
    return [a - R + R * Math.cos(t), R * Math.sin(t)] as V2
  })
}
/** Opening with a pointed arch: half width a, from v0 straight up to `spring`, tip at `tip`. */
export function ogive(a: number, v0: number, spring: number, tip: number, n = 9): V2[] {
  const h = half(a, tip - spring, n).map(q => [q[0], q[1] + spring] as V2)
  return spring - v0 < 1e-6 ? [...h, ...flip(h).slice(1)] : [[-a, v0], [a, v0], ...h, ...flip(h).slice(1)]
}
/** The line of such an arch from the left foot over the tip to the right foot, for mouldings. */
export const archLine = (a: number, v0: number, spring: number, tip: number, n = 9): V2[] => {
  const r = ogive(a, v0, spring, tip, n)
  if (spring - v0 < 1e-6) return r.reverse()
  return [r[0], ...r.slice(2).reverse(), r[1]]
}
/** A round of leaves: n foils inside radius R. `deep` 0.4 (long points between the foils) to 0.55 (almost a circle). */
export function foil(n: number, u: number, v: number, R: number, turn = Math.PI / 2, deep = 0.43, seg = 5): V2[] {
  const s = R * Math.max(deep, 0.5 * Math.sin(Math.PI / n) * 1.21),
    c = R - s,
    out: V2[] = []
  for (let k = 0; k < n; k++)
    for (let i = 0; i < seg; i++) {
      const phi = (-0.5 + i / seg) * ((2 * Math.PI) / n),
        r = c * Math.cos(phi) + Math.sqrt(Math.max(0, s * s - (c * Math.sin(phi)) ** 2)),
        t = turn + (k * 2 * Math.PI) / n + phi
      out.push([u + Math.cos(t) * r, v + Math.sin(t) * r])
    }
  return out
}
/** One light of a tracery window: straight sides, then a head of three foils. */
export function light(u: number, a: number, v0: number, spring: number, n = 4): V2[] {
  const p: V2 = [a, spring],
    q: V2 = [a * 0.5, spring + a * 0.8],
    t: V2 = [0, spring + a * 1.75],
    r = [p, ...bow(p, q, 0.3, n), ...bow(q, t, 0.24, n)]
  return shift([[-a, v0], [a, v0], ...r, ...flip(r).slice(1)], u, 0)
}
/** Widens an opening by e on all sides. */
const grown = (r: readonly V2[], e: number): V2[] => {
  const o = mitres(r, true)
  return r.map((q, i) => [q[0] + o[i][0] * e, q[1] + o[i][1] * e] as V2)
}

/** A moulding whose hollows are darker than its edges. The front never sees the sun, so its depth has to be helped along. */
export function carved(m: Mesh, f: Face, line: V2[], profile: V2[], p: Paint, low = 0.52) {
  const d = profile.map(q => q[0]),
    a = Math.min(...d),
    b = Math.max(...d)
  for (let i = 0; i + 1 < profile.length; i++)
    mould(m, f, line, [profile[i], profile[i + 1]], shaded(p, low + ((1.04 - low) * ((d[i] + d[i + 1]) / 2 - a)) / (b - a || 1)))
}
/** Upright shaft over a ground plan, one paint for each side. */
export function shaft(m: Mesh, ring: readonly V2[], z0: number, z1: number, paints: Paint[]) {
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    m.face(
      [
        [a[0], a[1], z0],
        [b[0], b[1], z0],
        [b[0], b[1], z1],
        [a[0], a[1], z1],
      ],
      paints[i % paints.length],
    )
  })
}

/** Hidden wall inside the visible one. The sun stands behind both houses, and without it light seeps along every ledge of the fronts. */
export const lightproof = (m: Mesh, f: Face, ring: readonly V2[], d: number) =>
  m.face(
    ring.map(q => f.at(q[0], q[1], d)),
    INK,
  )

/** The inside of an opening between depths d1 (front) and d0 (back). */
export function reveal(m: Mesh, f: Face, ring: readonly V2[], d0: number, d1: number, p?: Paint) {
  if (p) m.paint(p)
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      c = ring[(i + 1) % ring.length]
    m.face([f.at(a[0], a[1], d1), f.at(c[0], c[1], d1), f.at(c[0], c[1], d0), f.at(a[0], a[1], d0)])
  }
}
/** Stone plate from depth d0 to d1 with openings cut into it; their edges are chamfered by `cut`. `back` closes it for openwork seen from behind, `rim` adds the outer edge. */
export function plate(
  m: Mesh,
  f: Face,
  outline: readonly V2[],
  holes: readonly V2[][],
  d0: number,
  d1: number,
  p: Paint,
  o: { cut?: number; back?: boolean; rim?: boolean } = {},
) {
  const e = o.cut ?? 0.03,
    at = (r: readonly V2[], d: number) => r.map(q => f.at(q[0], q[1], d)),
    wide = holes.map(h => (e ? grown(h, e) : h))
  m.face(
    at(outline, d1),
    p,
    wide.map(h => at(h, d1)),
  )
  holes.forEach((h, k) => {
    const g = wide[k]
    if (e)
      for (let i = 0; i < h.length; i++) {
        const j = (i + 1) % h.length
        m.face([f.at(g[i][0], g[i][1], d1), f.at(g[j][0], g[j][1], d1), f.at(h[j][0], h[j][1], d1 - e), f.at(h[i][0], h[i][1], d1 - e)])
      }
    reveal(m, f, h, d0, d1 - e, shaded(p, 0.66))
    m.paint(p)
  })
  if (o.back)
    m.face(
      at([...outline].reverse(), d0),
      p,
      holes.map(h => at([...h].reverse(), d0)),
    )
  if (o.rim)
    for (let i = 0; i < outline.length; i++) {
      const a = outline[i],
        c = outline[(i + 1) % outline.length]
      m.face([f.at(a[0], a[1], d0), f.at(c[0], c[1], d0), f.at(c[0], c[1], d1), f.at(a[0], a[1], d1)])
    }
}

/** Round stone bar that follows a line on a wall: the net of a tracery window. */
export function bar(m: Mesh, f: Face, line: readonly V2[], d: number, r: number, p: Paint, closed = false) {
  const q = line.map(k => f.at(k[0], k[1], d))
  tube(m, closed ? [...q, q[0], q[1]] : q, r, 4, p)
}

/** Curled leaf that sits on sloping edges. Its origin lies on the edge, it grows to −y and up. */
export function crocket(s = 1, p: Paint = WEATHERED): Part {
  const part = new Part()
  // a stem that bends outwards, a rolled bud at its end and a leaf on each side
  tube(part.m, [[0, 0.03 * s, -0.02 * s], [0, -0.045 * s, 0.025 * s], [0, -0.095 * s, 0.075 * s]], i => [0.04, 0.036, 0.03][i] * s, 5, p) // prettier-ignore
  lump(part.m, [0, -0.1 * s, 0.1 * s], 0.052 * s, p, 0.95, 7, 6)
  for (const k of [-1, 1]) lump(part.m, [k * 0.042 * s, -0.062 * s, 0.045 * s], 0.036 * s, p, 0.75, 7 + k, 4)
  return part
}
/** Four-leaved flower on top of small gables. Origin: foot of its stem. */
export function finial(h: number, p: Paint = WEATHERED, fine = true): Part {
  const part = new Part(),
    m = part.m
  lathe(
    m,
    [0, 0, 0],
    [
      [h * 0.07, 0],
      [h * 0.06, h * 0.34],
      [h * 0.11, h * 0.38],
      [h * 0.1, h * 0.44],
      [h * 0.06, h * 0.48],
      [h * 0.055, h * 0.86],
      [0, h],
    ],
    fine ? 8 : 4,
    p,
  )
  if (!fine) return part
  for (const [z, r, k] of [
    [0.6, 0.2, 0.095],
    [0.8, 0.12, 0.07],
  ])
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2
      lump(m, [Math.cos(a) * r * h * 0.55, Math.sin(a) * r * h * 0.55, z * h - 0.02], k * h * 0.8, p, 0.8, i + 2, 5)
      lump(m, [Math.cos(a) * r * h, Math.sin(a) * r * h, (z + 0.035) * h], k * h * 0.72, p, 0.8, i + 5, 5)
    }
  return part
}

/** Pinnacle over a buttress: four small gables, a spire with crockets on its edges, a neck and a collar on which a figure can stand. Origin: middle of the foot of the gables. */
export function pinnacle(o: { w: number; gable: number; h: number; p?: Paint }, fine: boolean): Part {
  const part = new Part(),
    m = part.m,
    { w, gable, h } = o,
    p = o.p ?? WEATHERED,
    a = w / 2,
    q = a * 0.72,
    z0 = gable * 0.45,
    z1 = h * 0.86,
    t = 0.075
  box(m, [0, 0, -0.09], w * 1.04, w * 1.04, 0.1, 0, shaded(p, 0.8), true)
  m.paint(p)
  // the spire, straight, with a slim neck
  for (let i = 0; i < 4; i++) {
    const c = Math.cos((i * Math.PI) / 2),
      s = Math.sin((i * Math.PI) / 2),
      P = (x: number, y: number, z: number): V3 => [x * c - y * s, x * s + y * c, z]
    m.face([P(-q, -q, z0), P(q, -q, z0), P(t, -t, z1), P(-t, -t, z1)])
    m.face([P(-a, -a, 0), P(a, -a, 0), P(a * 0.86, -a, gable * 0.3), P(0, -a, gable), P(-a * 0.86, -a, gable * 0.3)])
    m.face([P(-a * 0.86, -a, gable * 0.3), P(0, -a, gable), P(0, -q * 0.72, gable * 0.98), P(-q, -q, z0)])
    m.face([P(0, -a, gable), P(a * 0.86, -a, gable * 0.3), P(q, -q, z0), P(0, -q * 0.72, gable * 0.98)])
  }
  lathe(
    m,
    [0, 0, z1 - 0.06],
    [
      [t * 1.3, 0],
      [t * 1.25, h * 0.05],
      [t * 1.75, h * 0.075],
      [t * 2.35, h * 0.095],
      [t * 2.35, h * 0.125],
      [t * 1.9, h * 0.14 + 0.06],
      [0, h * 0.14 + 0.06],
    ],
    fine ? 12 : 5,
    p,
  )
  if (!fine) return part
  const leaf = crocket(0.85, p),
    small = crocket(0.62, p),
    n = Math.round((z1 - gable * 0.7) / 0.27)
  for (let i = 0; i < 4; i++) {
    const turn = (i * Math.PI) / 2,
      c = Math.cos(turn),
      s = Math.sin(turn),
      put = (g: Part, x: number, y: number, z: number, r: number) => part.put(g, [x * c - y * s, x * s + y * c, z], turn + r)
    for (let k = 0; k < n; k++) {
      const z = gable * 0.7 + ((z1 - gable * 0.7) * (k + 0.3)) / n,
        r = q + ((t - q) * (z - z0)) / (z1 - z0)
      put(leaf, r, -r, z, Math.PI / 4) // on the edge between two sides
    }
    for (const x of [-1, 1])
      for (const k of [0.25, 0.62]) put(small, x * a * 0.86 * (1 - k), -a + 0.02, gable * (0.3 + 0.7 * k), (x * Math.PI) / 2)
    put(small, 0, -a + 0.02, gable - 0.02, 0)
    const niche = ogive(a * 0.5, 0.06, gable * 0.2, gable * 0.66, 3).map(u => {
      const x = u[0],
        y = -a - 0.012
      return [x * c - y * s, x * s + y * c, u[1]] as V3
    })
    m.face(niche, shaded(p, 0.62))
    m.paint(p)
  }
  return part
}

/** Row of carved leaves: one tile of a frieze, `w` wide and `h` high. Origin: middle of the lower edge. */
export function leafTile(w: number, h: number, kind: number, p: Paint = PLAIN): Part {
  const part = new Part(),
    m = part.m,
    y = -0.02,
    r = random(`leaf${kind}`)
  // a winding branch, and leaves that fill the space on both sides of it
  tube(m, [[-w / 2, y - 0.02, h * 0.5], [-w * 0.25, y - 0.05, h * 0.74], [0, y - 0.05, h * 0.5], [w * 0.25, y - 0.05, h * 0.26], [w / 2, y - 0.02, h * 0.5]], h * 0.07, 5, p) // prettier-ignore
  for (const [x, z, s] of [
    [-0.34, 0.3, 0.3],
    [-0.12, 0.26, 0.24],
    [0.12, 0.76, 0.26],
    [0.35, 0.72, 0.3],
    [-0.42, 0.8, 0.18],
    [0.44, 0.22, 0.18],
  ])
    // prettier-ignore
    lump(m, [x * w, y - r.range(0.02, 0.05), z * h], s * h * r.range(0.9, 1.15), shaded(p, r.range(0.85, 1.05)), r.range(0.65, 1), kind * 7 + Math.round(x * 50) + 30, 6)
  return part
}

/** Round Gothic column with an eight-sided foot, bell capital with leaves at the corners and a square slab. `h` includes everything. */
export function roundColumn(r: number, h: number, slab: number, fine: boolean, p: Paint = PLAIN): Part {
  const part = new Part(),
    m = part.m,
    oct = (k: number): V2[] =>
      Array.from({ length: 8 }, (_, i) => [
        Math.cos(((i + 0.5) * Math.PI) / 4) * k * 1.0824,
        Math.sin(((i + 0.5) * Math.PI) / 4) * k * 1.0824,
      ]),
    ring = (k0: number, z0: number, k1: number, z1: number, q: Paint) => {
      const a = oct(k0),
        b = oct(k1)
      m.paint(q)
      for (let i = 0; i < 8; i++) {
        const j = (i + 1) % 8
        m.face([
          [a[i][0], a[i][1], z0],
          [a[j][0], a[j][1], z0],
          [b[j][0], b[j][1], z1],
          [b[i][0], b[i][1], z1],
        ])
      }
    }
  const c0 = h - 0.6
  if (!fine) {
    ring(r * 1.05, -0.8, r, c0, p)
    box(m, [0, 0, c0], slab, slab * 0.95, 0.6, 0, p)
    return part
  }
  ring(r * 1.2, -0.8, r * 1.2, 0.2, { mat: 'stone', tint: '#8d8069' })
  ring(r * 1.2, 0.2, r * 1.12, 0.26, p)
  ring(r * 1.12, 0.26, r * 1.12, 0.62, p)
  ring(r * 1.12, 0.62, r * 1.02, 0.74, p)
  lathe(
    m,
    [0, 0, 0],
    [
      [r, 0.7],
      [r, c0 - 0.02],
      [r * 1.1, c0],
      [r * 1.1, c0 + 0.05],
      [r * 1.0, c0 + 0.08],
    ],
    20,
    p,
  )
  for (const [k, z0, z1] of [
    [1, h - 0.17, h - 0.09],
    [1.08, h - 0.09, h],
  ])
    box(m, [0, 0, z0], slab * k, slab * k * 0.95, z1 - z0, 0, p, true)
  // The bell: four bunches of leaves swell out of it towards the corners of the slab and curl over at the top.
  const H = 0.36,
    rows = 13,
    cols = 57,
    radius = (z: number, a: number) => {
      const k = z / H,
        q = Math.round((a - Math.PI / 4) / (Math.PI / 2)),
        t = (a - Math.PI / 4 - (q * Math.PI) / 2) / 0.62,
        side = 0.5 + q, // every corner a little different
        on = Math.max(0, 1 - t * t) ** 0.7 * Math.min(1, k * 5),
        flare = k < 0.8 ? 0.05 + 0.2 * k ** 1.7 : 0.187 - (k - 0.8) * 0.28,
        lobes = 0.03 * Math.cos(t * 8.5) * Math.sin(k * 5 + side) + 0.022 * Math.sin(k * 15 + Math.abs(t) * 6 + side * 2),
        vein = -0.035 * Math.exp(-((t * 7) ** 2)) * k
      return r * (1 + 0.2 * k ** 2.4) + on * (flare + (lobes + vein) * Math.min(1, k * 3))
    },
    P = (i: number, j: number): V3 => {
      const a = (j / (cols - 1)) * 2 * Math.PI,
        z = (H * i) / (rows - 1),
        R = radius(z, a)
      return [Math.cos(a) * R, Math.sin(a) * R, c0 + 0.08 + z]
    }
  m.paint(p)
  m.sheet(rows, cols, (i, j) => {
    const [a, b, c, d] = [P(i, j - 0.5), P(i, j + 0.5), P(i - 0.5, j), P(i + 0.5, j)],
      u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      v = [d[0] - c[0], d[1] - c[1], d[2] - c[2]],
      n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
      l = Math.hypot(n[0], n[1], n[2]) || 1
    return { p: P(i, j), n: [n[0] / l, n[1] / l, n[2] / l], u: (j / (cols - 1)) * 2.7, v: (H * i) / (rows - 1) }
  })
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2,
      R = r + 0.13
    for (const [t, k, z, b] of [[-0.3, 0.86, 0.3, 0.06], [0.02, 1.06, 0.31, 0.075], [0.33, 0.86, 0.29, 0.062]]) lump(m, [Math.cos(a + t) * R * k, Math.sin(a + t) * R * k, c0 + 0.08 + z], b, p, 0.85, i * 3 + Math.round(t * 10) + 20, 7) // prettier-ignore
  }
  return part
}

/** Beast that spits rain water, after Aloys Röhr's dragons and creatures (see rathaus.ts). It crouches on the buttress, head and shoulders lean out to −y. */
export function gargoyle(p: Paint = DARKSTONE): Part {
  const part = new Part(),
    m = part.m
  tube(m, [[0, 0.1, -0.75], [0, -0.1, -0.5], [0, -0.22, -0.18], [0, -0.38, 0.1], [0, -0.58, 0.2], [0, -0.74, 0.14]], i => [0.1, 0.2, 0.21, 0.17, 0.12, 0.09][i], 8, p, true) // prettier-ignore
  lump(m, [0, -0.66, 0.2], 0.16, p, 0.95, 5, 8)
  lump(m, [0, -0.82, 0.12], 0.085, p, 0.75, 8, 6)
  for (const s of [-1, 1]) {
    lump(m, [s * 0.1, -0.56, 0.34], 0.055, p, 1.6, 4, 5)
    tube(m, [[s * 0.16, -0.3, 0.02], [s * 0.24, -0.4, -0.22], [s * 0.15, -0.26, -0.5]], 0.065, 6, p, true) // prettier-ignore
    tube(m, [[s * 0.15, -0.12, -0.4], [s * 0.26, -0.3, -0.5], [s * 0.18, -0.2, -0.85]], 0.075, 6, p, true) // prettier-ignore
  }
  // a big cat, not a bear
  for (let i = 0; i < m.pos.length; i++) m.pos[i] *= 0.8
  return part
}

export const LEADED: WindowLook = {
  w: 1,
  h: 2,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [3, 6],
  frame: '#4b4a46',
  fw: 0.02,
  deep: 0.3,
  arch: 0,
  room: 'dark',
}
/** Statue that copies none: a slender draped figure as they were carved in the 14th century. Hips swing to one side, the gown falls in long
 * folds, a cloak crosses the body, both hands hold something in front of the chest. `seed` changes the pose. Origin: middle of the feet, looks to −y. */
export function statue(h: number, seed: number, fine: boolean, p: Paint = WEATHERED, slim = 1): Part {
  const part = new Part(),
    m = part.m,
    r = random(`figure${seed}`),
    side = r() < 0.5 ? -1 : 1,
    turn = r() * 6,
    // height, half width, half depth, all as a share of h
    body = [[0, 0.118, 0.1], [0.04, 0.125, 0.108], [0.2, 0.112, 0.1], [0.36, 0.106, 0.094], [0.48, 0.108, 0.09], [0.58, 0.1, 0.082], [0.66, 0.108, 0.08], [0.73, 0.124, 0.078], [0.78, 0.118, 0.068], [0.81, 0.08, 0.055], [0.83, 0.046, 0.044], [0.87, 0.04, 0.042]], // prettier-ignore
    size = (t: number) => {
      const i = Math.max(
          1,
          body.findIndex(q => q[0] >= t),
        ),
        [a, b] = [body[i - 1], body[i]],
        k = (t - a[0]) / (b[0] - a[0])
      return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
    },
    lean = (t: number) => side * 0.03 * Math.sin(t * 3.6),
    P = (t: number, a: number): V3 => {
      const [w, d] = size(Math.max(0, Math.min(0.87, t))),
        gown = Math.max(0, 1 - t / 0.62),
        long = Math.abs(Math.sin(4 * a + turn)) * 2 - 1.2, // round ridges with sharp valleys between them
        sling = Math.sin(t * 34 + side * a * 1.6) * Math.exp(-(((t - 0.5) / 0.16) ** 2)) * Math.max(0, -Math.sin(a)),
        k = 1 + 0.13 * gown ** 0.6 * long + 0.075 * sling
      return [(Math.cos(a) * w * k * slim + lean(t)) * h, Math.sin(a) * d * k * slim * h, t * h]
    },
    rows = fine ? 16 : 4,
    cols = fine ? 24 : 6
  m.paint(p)
  m.sheet(rows, cols + 1, (i, j) => {
    const t = (0.87 * i) / (rows - 1),
      a = (j / cols) * 2 * Math.PI,
      [q, b, c, d] = [P(t, a - 0.12), P(t, a + 0.12), P(t - 0.02, a), P(t + 0.02, a)],
      u = [b[0] - q[0], b[1] - q[1], b[2] - q[2]],
      v = [d[0] - c[0], d[1] - c[1], d[2] - c[2]],
      n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
      l = Math.hypot(n[0], n[1], n[2]) || 1
    return { p: P(t, a), n: [n[0] / l, n[1] / l, n[2] / l], u: a * 0.1 * h, v: t * h }
  })
  const x0 = lean(0.9) * h
  if (!fine) {
    lump(m, [x0, 0, 0.92 * h], 0.062 * h, p, 1.2, seed, 5)
    return part
  }
  // head, hair that falls to the shoulders, and a beard for every second one
  lump(m, [x0, -0.008 * h, 0.925 * h], 0.05 * h, p, 1.4, seed, 10)
  lump(m, [x0, 0.016 * h, 0.935 * h], 0.06 * h, shaded(p, 0.9), 1.15, seed + 1, 9)
  for (const s of [-1, 1]) lump(m, [x0 + s * 0.043 * h, 0.012 * h, 0.885 * h], 0.027 * h, shaded(p, 0.9), 1.7, seed + s + 3, 6)
  if (seed % 2) lump(m, [x0, -0.05 * h, 0.878 * h], 0.027 * h, p, 1.5, seed + 5, 6)
  // arms in wide sleeves, one hand higher than the other
  for (const s of [-1, 1]) {
    const hand: V3 = [s * 0.045 * h + x0 * 0.5, -0.115 * h, (s === side ? 0.69 : 0.6) * h],
      elbow: V3 = [s * 0.142 * h + lean(0.6) * h, -0.03 * h, 0.585 * h]
    tube(m, [[s * 0.108 * h + x0, 0, 0.765 * h], elbow, hand], i => [0.036, 0.04, 0.024][i] * h, 7, p, true) // prettier-ignore
    tube(m, [[elbow[0], elbow[1], elbow[2]], [elbow[0] * 0.92, elbow[1] - 0.02 * h, elbow[2] - 0.13 * h]], i => [0.036, 0.012][i] * h, 6, shaded(p, 0.94), true) // prettier-ignore
    lump(m, hand, 0.026 * h, p, 1, seed + s + 9, 6)
  }
  // book, or something round and long to play on
  if (seed % 3) box(m, [side * 0.03 * h, -0.13 * h, 0.625 * h], 0.075 * h, 0.03 * h, 0.095 * h, side * 0.3, shaded(p, 1.05))
  else tube(m, [[-side * 0.06 * h, -0.12 * h, 0.56 * h], [side * 0.07 * h, -0.135 * h, 0.74 * h]], i => [0.034, 0.016][i] * h, 7, p, true) // prettier-ignore
  // the slab it stands on
  lathe(m, [0, 0, 0], [[0, -0.05], [0.145 * h, -0.05], [0.15 * h, 0.03], [0, 0.03]], 8, shaded(p, 0.9)) // prettier-ignore
  return part
}
/** Angel with folded wings, on top of the four middle buttresses (Aloys Röhr, see rathaus.ts). */
export function angel(h: number, seed: number, fine: boolean, p: Paint = WEATHERED): Part {
  const part = statue(h, seed, fine, p),
    f = new Face([0, 0.075 * h, 0], [0, -1, 0]),
    wing: V2[] = [[0.02, 0.52], [0.09, 0.24], [0.14, 0.36], [0.185, 0.58], [0.2, 0.8], [0.185, 0.97], [0.15, 1.05], [0.105, 1.0], [0.06, 0.86], [0.02, 0.76]] // prettier-ignore
  if (!fine) return part
  for (const r of [wing, flip(wing)]) {
    const s = r.map(q => [q[0] * h, q[1] * h] as V2)
    plate(part.m, f, s, [], -0.03, 0.03, shaded(p, 0.92), { back: true, rim: true })
  }
  return part
}
