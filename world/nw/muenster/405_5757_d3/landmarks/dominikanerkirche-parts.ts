// Materials and small parts that the front, the body and the towers of the Dominikanerkirche share.
import { band, front, holeOf, IRON, type Opening } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import { cross, dot, Mesh, normalOf, unit, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { Face, lathe, random, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import type { Coat } from './dominikanerkirche-shade.ts'

export const BRICK: Coat = { mat: 'brick', tint: '#b08d7c' },
  /** Rubbed bricks of arches and corners, a little redder. */ RUBBED: Coat = { mat: 'stone', tint: '#8f6959' },
  MORTAR: Coat = { mat: 'stone', tint: '#9d8f80' },
  SAND: Coat = { mat: 'dressed', tint: '#e8cfa7', uv: 1.2 },
  /** The upper front has weathered paler and greyer than the lower one. */ PALE: Coat = { mat: 'dressed', tint: '#dccbad', uv: 1.2 },
  TRIM: Coat = { mat: 'stone', tint: '#dbc29c' },
  PALETRIM: Coat = { mat: 'stone', tint: '#d6c5a8' },
  /** The portal has gone browner than the wall. */ PORTAL: Coat = { mat: 'stone', tint: '#bfa582' },
  /** Bands of lighter stone along the brick walls. */ BAND: Coat = { mat: 'stone', tint: '#e6dcc9' },
  /** Ledges on which soot and moss stay. */ SOOT: Coat = { mat: 'stone', tint: '#6b665b' },
  RUBBLE: Coat = { mat: 'dressed', tint: '#a2947e', uv: 0.9 },
  TILE: Coat = { mat: 'roof-tile', tint: '#a95f45' },
  SLATE: Coat = { mat: 'roof-slate', tint: '#989ba0' },
  COPPER: Coat = { mat: 'copper', tint: '#86b5a3' },
  VERDIGRIS: Coat = { mat: 'paint', tint: '#7d9a8c' },
  GUTTER: Coat = { mat: 'paint', tint: '#474d46' },
  GILT: Coat = { mat: 'metal', tint: '#e2ab35' },
  OAK: Coat = { mat: 'wood', tint: '#8c5131', turn: true, uv: 0.2 },
  DARK: Coat = { mat: 'plain', tint: '#1c1f22' }

/** The light version has no shaded corners, so its walls are a little darker all over. */
export const plain = (p: Coat, fine: boolean, k = 0.86): Coat => (fine ? p : { ...p, k })
/** The plane y = `y`, seen from the street; u is x, v is z. */
export const plane = (y: number) => new Face([0, y, 0], [0, -1, 0])
/** Flat polygon that always shows its front towards `out`, whichever way round the corners are listed. */
export function skin(m: Mesh, ring: V3[], p: Paint, out: V3, holes: V3[][] = []) {
  m.face(dot(normalOf(ring), out) >= 0 ? ring : [...ring].reverse(), p, holes)
}
/** Plate cut from a sheet: outline in u, v (counter-clockwise), from depth d0 to d1, with its edges. */
export function plate(
  m: Mesh,
  f: Face,
  ring: readonly V2[],
  d0: number,
  d1: number,
  p: Paint,
  o: { holes?: V3[][]; edge?: Paint; back?: boolean } = {},
) {
  m.face(
    ring.map(q => f.at(q[0], q[1], d1)),
    p,
    o.holes ?? [],
  )
  m.paint(o.edge ?? p)
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    m.face([f.at(a[0], a[1], d1), f.at(a[0], a[1], d0), f.at(b[0], b[1], d0), f.at(b[0], b[1], d1)])
  })
  if (o.back)
    m.face(
      [...ring].reverse().map(q => f.at(q[0], q[1], d0)),
      p,
    )
}
/** Sunk rectangular field: draws its sides, its floor too if that has a paint, and returns the hole the wall needs. */
export function sunk(m: Mesh, f: Face, u0: number, v0: number, u1: number, v1: number, d: number, p: Paint | null, side: Paint): V3[] {
  const q = [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ] as V2[]
  if (p)
    m.face(
      q.map(a => f.at(a[0], a[1], -d)),
      p,
    )
  reveal(m, f, q, 0, -d, side)
  return q.map(a => f.at(a[0], a[1]))
}
/** The sides of an opening, from depth d1 in front back to d0. */
export function reveal(m: Mesh, f: Face, ring: readonly V2[], d1: number, d0: number, p: Paint) {
  m.paint(p)
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    m.face([f.at(a[0], a[1], d1), f.at(b[0], b[1], d1), f.at(b[0], b[1], d0), f.at(a[0], a[1], d0)])
  })
}
/** Bricks standing on end over an arch of span w that rises by `a` and has its crown at height h. */
export function voussoirs(m: Mesh, f: Face, u: number, w: number, h: number, a: number, deep = 0.27, seed = 1, wide = 0.1) {
  const r = random(seed),
    hw = w / 2,
    R = (hw * hw + a * a) / (2 * a),
    c = h - R,
    half = Math.asin(Math.min(1, hw / R)),
    n = Math.round((2 * half * R) / wide),
    P = (t: number, k: number, d: number) => f.at(u + Math.sin(t) * k, c + Math.cos(t) * k, d)
  for (let i = 0; i < n; i++) {
    const t0 = -half + (2 * half * i) / n,
      t1 = -half + (2 * half * (i + 1)) / n,
      g = 0.0075 / R
    m.face([P(t0, R, 0.02), P(t1, R, 0.02), P(t1, R + deep, 0.02), P(t0, R + deep, 0.02)], MORTAR)
    m.face([P(t0 + g, R, 0.034), P(t1 - g, R, 0.034), P(t1 - g, R + deep, 0.034), P(t0 + g, R + deep, 0.034)], {
      mat: 'stone',
      tint: '#a67a67',
      k: r.range(0.78, 1.12),
    })
  }
}

const LEAD: WindowLook = {
  w: 2,
  h: 4,
  sill: 0,
  sashes: 3,
  transom: 0,
  bars: [4, 14],
  frame: '#69737a',
  fw: 0.016,
  deep: 0.2,
  arch: 0,
  room: 'dark',
}
/** Church window: brick reveal, narrow stone frame, leaded glass behind iron bars, bricks on end above. w × h is the hole in the brickwork. */
export function leaded(
  o: {
    w: number
    h: number
    arch: number
    frame?: number
    back?: number
    crown?: number
    sill?: boolean
    wall?: Coat
    proud?: number
    seed?: number
    sashes?: number
    bars?: [number, number]
    /** How much soot has dimmed the stone frame. */ dim?: number
  },
  fine: boolean,
): { part: Part; ring: Opening['ring']; w: number; h: number } {
  const part = new Part(),
    m = part.m,
    f = front(),
    { w, h, arch } = o,
    e = o.frame ?? 0.14,
    r = o.back ?? 0.12,
    iw = w - 2 * e,
    ih = h - e,
    ia = (arch * iw) / w,
    look: WindowLook = { ...LEAD, w: iw, h: ih, arch: ia, sashes: o.sashes ?? 3, bars: o.bars ?? [4, Math.min(15, Math.round(ih / 0.19))] },
    g = new Face([-iw / 2, 0, 0], [0, -1, 0]),
    ring = holeOf(w, h, arch)
  if (!fine) {
    // well in front of the wall: at 300 m a gap of a few centimetres flickers
    part.panes.add(g, 0, 0, iw, ih, 0.14, { ...look, bars: [1, 5], fw: 0.05 }, 0.5)
    return { part, ring, w, h }
  }
  const D = r + 0.15
  reveal(
    m,
    f,
    ring(f, 0, 0).map(q => f.uv(q)),
    0,
    -r - 0.02,
    o.wall ?? { ...BRICK, k: 0.72 },
  )
  band(m, f, iw, ih, ia, e, -r, { ...TRIM, k: o.dim ?? 0.72 }, -D)
  part.panes.add(g, 0, 0, iw, ih, -D, look, random((o.seed ?? 3) + w * 5 + h)())
  // the iron bars that carry the leaded panels
  const iron: Paint = { mat: 'paint', tint: '#b4bab9' },
    rows = Math.max(2, Math.round(ih / 0.66)),
    cols = look.sashes,
    // the bent top: how high the glass reaches at u
    top = (u: number) => {
      if (ia <= 0) return ih
      const R = ((iw * iw) / 4 + ia * ia) / (2 * ia)
      return ih - R + Math.sqrt(Math.max(0, R * R - u * u))
    }
  for (let i = 1; i < cols; i++) {
    const u = -iw / 2 + (iw * i) / cols
    f.block(m, u - 0.017, 0, u + 0.017, top(u), -D, -D + 0.04, iron)
  }
  for (let i = 1; i < rows; i++) f.block(m, -iw / 2, (ih * i) / rows - 0.014, iw / 2, (ih * i) / rows + 0.014, -D, -D + 0.038, iron)
  if (o.sill !== false) {
    const s = w / 2 + 0.09
    m.paint(SOOT)
    m.face([f.at(-s, -0.12, 0.09), f.at(s, -0.12, 0.09), f.at(s, -0.03, 0.09), f.at(-s, -0.03, 0.09)])
    m.face([f.at(-s, -0.03, 0.09), f.at(s, -0.03, 0.09), f.at(s, 0.03, -D), f.at(-s, 0.03, -D)])
    for (const k of [-1, 1])
      skin(m, [f.at(k * s, -0.12, 0), f.at(k * s, -0.12, 0.09), f.at(k * s, -0.03, 0.09), f.at(k * s, 0, 0)], SOOT, [k, 0, 0])
    m.face([f.at(-s, -0.12, 0), f.at(s, -0.12, 0), f.at(s, -0.12, 0.09), f.at(-s, -0.12, 0.09)])
  }
  if (o.crown !== 0) voussoirs(m, f, 0, w, h, arch, o.crown ?? 0.27, o.seed ?? 3)
  return { part, ring, w, h }
}

/** Corners of an eight-sided plan, flat sides to the front; `a` is the distance from the middle to a flat side, `c` cuts the corners (a regular octagon when left out). */
export function eight(a: number, c = a * (2 - Math.SQRT2)): V2[] {
  const b = a - c
  return [
    [-b, -a],
    [b, -a],
    [a, -b],
    [a, b],
    [b, a],
    [-b, a],
    [-a, b],
    [-a, -b],
  ]
}
/** Skin over eight-sided rings stacked on each other: curved spires and lantern roofs. */
export function shell(m: Mesh, at: V3, rings: { a: number; c?: number; z: number }[], p: Paint) {
  for (let i = 0; i + 1 < rings.length; i++) {
    const [lo, hi] = [rings[i], rings[i + 1]].map(r => eight(r.a, r.c).map(q => [at[0] + q[0], at[1] + q[1], at[2] + r.z] as V3))
    for (let k = 0; k < 8; k++) {
      const j = (k + 1) % 8,
        q = [lo[k], lo[j], hi[j], hi[k]],
        clean = q.filter((v, n) => Math.hypot(...([0, 1, 2].map(x => v[x] - q[(n + 1) % 4][x]) as [number, number, number])) > 1e-3)
      if (clean.length > 2) m.face(clean, p)
    }
  }
}
/** Gilded ball with the sun of the Dominicans, or a scrolled iron cross, on a needle. Stands on its own origin. */
export function finial(o: { neck: number; ball: number; top: 'sun' | 'vane' }, fine: boolean): Part {
  const part = new Part(),
    m = part.m,
    { neck, ball } = o
  lathe(
    m,
    [0, 0, 0],
    [
      [0.17, 0],
      [0.075, neck * 0.55],
      [0.055, neck],
    ],
    fine ? 8 : 4,
    { mat: 'copper', tint: '#93aca2' },
  )
  const b = neck + ball * 0.95,
    n = fine ? 14 : 6,
    k = fine ? 9 : 5
  lathe(
    m,
    [0, 0, b],
    Array.from({ length: k }, (_, i): V2 => {
      const a = -Math.PI / 2 + (Math.PI * i) / (k - 1)
      return [Math.cos(a) * ball, Math.sin(a) * ball]
    }),
    n,
    GILT,
  )
  const z = b + ball * 0.9,
    rod = (h: number, r = 0.025) =>
      tube(
        m,
        [
          [0, 0, z],
          [0, 0, z + h],
        ],
        r,
        fine ? 5 : 3,
        IRON,
      )
  const sun = (x: number, h: number, r: number) => {
    for (const s of [1, -1]) {
      const f = new Face([x, 0, z + h], [0, -s, 0])
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 6.2832,
          w = 0.13,
          R = r * (i % 2 ? 1 : 0.86)
        m.face(
          [
            f.at(Math.cos(a - w) * r * 0.55, Math.sin(a - w) * r * 0.55, 0.01),
            f.at(Math.cos(a + w) * r * 0.55, Math.sin(a + w) * r * 0.55, 0.01),
            f.at(Math.cos(a) * R, Math.sin(a) * R, 0.004),
          ],
          GILT,
        )
        const c = ((i + 1) / 16) * 6.2832
        m.face(
          [
            f.at(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, 0.012),
            f.at(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, 0.012),
            f.at(Math.cos(c) * r * 0.62, Math.sin(c) * r * 0.62, 0.012),
            f.at(Math.cos(c) * r * 0.42, Math.sin(c) * r * 0.42, 0.012),
          ],
          GILT,
        )
      }
    }
  }
  if (!fine) {
    rod(o.top === 'sun' ? 1 : 1.9)
    return part
  }
  if (o.top === 'sun') {
    rod(1)
    sun(0, 1.15, 0.46)
    return part
  }
  rod(2)
  sun(0.2, 1.02, 0.36)
  // scrolls below and above the ball and the little lily at the top
  const curl = (x: number, h: number, r: number, s: number, turns = 1.2) =>
    tube(
      m,
      Array.from({ length: 10 }, (_, i): V3 => {
        const t = i / 9,
          a = -1.4 + t * turns * 6.2832,
          q = r * (1 - 0.72 * t)
        return [s * (x + Math.cos(a) * q), 0, h + Math.sin(a) * q]
      }),
      0.014,
      4,
      IRON,
    )
  for (const s of [-1, 1]) {
    curl(0.12, neck - 0.18, 0.11, s)
    curl(0.12, neck - 0.42, 0.09, s, -1.2)
    curl(0.13, z + 0.2, 0.12, s)
    curl(0.13, z + 0.48, 0.12, s, -1.2)
    curl(0.14, z + 1.72, 0.13, s, 1)
  }
  return part
}
/** Carved blossom lying on a wall: a ring of round petals, a smaller ring on it, a bud in the middle. */
export function flower(m: Mesh, at: V3, n: V3, r: number, petals: number, p: Paint, turn = 0) {
  const t = unit(cross([0, 0, 1], n)),
    b = cross(n, t),
    P = (a: number, k: number, d: number): V3 =>
      [0, 1, 2].map(i => at[i] + (t[i] * Math.cos(a) + b[i] * Math.sin(a)) * k + n[i] * d) as unknown as V3
  m.paint(p)
  const ring = (count: number, r0: number, r1: number, d0: number, d1: number, off: number) => {
    for (let i = 0; i < count; i++) {
      const a = off + (i / count) * 6.2832,
        w = (Math.PI / count) * 0.94,
        rim = [-1, -0.6, 0, 0.6, 1].map((k): [number, number] => [a + k * w, r1 * (1 - 0.16 * k * k)])
      for (let k = 0; k < 4; k++) {
        const [a0, q0] = rim[k],
          [a1, q1] = rim[k + 1],
          h = (x: number) => d1 * (1 - 0.35 * (x / 2 - 1) ** 2)
        m.face([P(a, r0, d0), P(a0, q0, h(k)), P(a1, q1, h(k + 1))])
        m.face([P(a0, q0, h(k)), P(a0, q0, d0 * 0.3), P(a1, q1, d0 * 0.3), P(a1, q1, h(k + 1))])
      }
    }
  }
  ring(petals, r * 0.2, r, r * 0.18, r * 0.5, turn)
  if (r > 0.085) ring(petals - 1, r * 0.1, r * 0.62, r * 0.42, r * 0.8, turn + 0.4)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 6.2832,
      c = ((i + 1) / 6) * 6.2832
    m.face([P(a, r * 0.24, r * 0.5), P(c, r * 0.24, r * 0.5), P(0, 0, r * 0.92)])
  }
}
/** Where the roofs stop short of the inner corners between nave and transept, so that a copper trough can lead from the windows of the drum
 *  to the gutter: extra distance along the ridge for the roof line `d` from it. */
export const TROUGH = { sill: 19, w: 1.05, end: 0.13, gap: (d: number) => 2.791 - 0.4472 * d }
/** Pointed leaf that arches away from the wall; `a` is the direction of its tip, 0 to the right, counter-clockwise. */
export function leaf(m: Mesh, at: V3, n: V3, a: number, l: number, w: number, p: Paint, lift = 0.35) {
  const t = unit(cross([0, 0, 1], n)),
    b = cross(n, t),
    ca = Math.cos(a),
    sa = Math.sin(a),
    P = (x: number, y: number, d: number): V3 =>
      [0, 1, 2].map(i => at[i] + (t[i] * ca + b[i] * sa) * x + (b[i] * ca - t[i] * sa) * y + n[i] * d) as unknown as V3,
    row = [
      [0, 0.25, 0.1],
      [0.3, 1, lift],
      [0.65, 0.8, lift],
      [1, 0, 0.12],
    ]
  m.paint(p)
  for (let i = 0; i < 3; i++) {
    const [x0, w0, d0] = row[i],
      [x1, w1, d1] = row[i + 1]
    const mid0 = P(x0 * l, 0, d0 * l * 0.6),
      mid1 = P(x1 * l, 0, d1 * l * 0.6)
    for (const s of [-1, 1]) {
      const q = [mid0, mid1, P(x1 * l, (s * w1 * w) / 2, d1 * l * 0.3), P(x0 * l, (s * w0 * w) / 2, d0 * l * 0.3)],
        c = i === 2 ? [q[0], q[1], q[3]] : q
      skin(m, c, p, n)
    }
  }
}
