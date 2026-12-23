// Shared pieces of the Krameramtshaus: paints, measures, stone and brick work, leaded windows, half columns, shells, ironwork.
// Local frame of the whole landmark: x = 0 is the long east wall, y runs along it from the front corner to the north,
// so everything west of it has a negative x. z = 0 is 61.20 m above sea level, the pavement before the front.
import { volute } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, lathe, mitres, random, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

export const P = {
  brick: { mat: 'brick', tint: '#7d5645' },
  /** The tiers of the old gable: darker, purple bricks with pale joints. */ gable: { mat: 'brick', tint: '#735d58' },
  /** No. 6, a house of 1951 with an orange brick. */ brick6: { mat: 'brick', tint: '#925c46' },
  brickBack: { mat: 'brick', tint: '#a68475' },
  /** Bricks on edge in the relieving arches, and the joints between them. */ arch: { mat: 'plain', tint: '#744032' },
  joint: { mat: 'plain', tint: '#948879' },
  stone: { mat: 'stone', tint: '#b9a688' },
  /** Sandstone that has been out in the rain for four hundred years. */ old: { mat: 'stone', tint: '#877968' },
  oldDark: { mat: 'stone', tint: '#665a4c' },
  /** Tops of cornices and mouldings, where the soot stays: nearly black. */ soot: { mat: 'stone', tint: '#574d42' },
  dressed: { mat: 'dressed', tint: '#bba98c' },
  /** Flat, uneven quarry stones; the rough ashlar of the kit is too regular for them. */ rubble: {
    mat: 'sett-small',
    tint: '#786b5b',
    uv: 1.4,
  },
  tread: { mat: 'stone', tint: '#857a69' },
  tile: { mat: 'roof-tile', tint: '#6c3b2b' },
  zinc: { mat: 'metal', tint: '#868b8c' },
  iron: { mat: 'paint', tint: '#1f2021' },
  oak: { mat: 'wood', tint: '#452c26' },
  oakPale: { mat: 'wood', tint: '#634c44' },
  bronze: { mat: 'paint', tint: '#34362f' },
  flat: { mat: 'roof-flat', tint: '#6b6b68' },
  /** Closed boards at the back of a hatch, in shade: a smooth dark panel would mirror the sky. */ dark: { mat: 'wood', tint: '#1d1513' },
} as const satisfies Record<string, Paint>

/** Brick of the far version: as dark as the wall with its burnt bricks looks from afar. */
export const plain = (p: typeof P.brick | typeof P.brick6 | typeof P.gable, fine: boolean): Paint => (fine ? p : { ...p, k: 0.95 })

/** Block coordinates (as in the survey) to the frame of the landmark. */
export const ORIGIN: V2 = [113.4, 55.45]
const AX = 17.7 / Math.hypot(17.7, 23.17),
  AY = 23.17 / Math.hypot(17.7, 23.17)
export const BEARING = 180 + (Math.atan2(17.7, 23.17) * 180) / Math.PI
export const at = (x: number, y: number): V2 => {
  const a = x - ORIGIN[0],
    b = y - ORIGIN[1]
  return [a * AY - b * AX, a * AX + b * AY]
}
/** Wall from a to b, outside on the right. */
export const faceOf = (a: V2, b: V2): Face => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1])
  return new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0])
}
export const LOW = -2

export const rect = (u0: number, v0: number, u1: number, v1: number): V2[] => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
]
/** Flat sheet on a wall, `d` in front of it, with holes and with edges back to `d0`. Rings run counter-clockwise in u, v. */
export function slab(m: Mesh, f: Face, ring: readonly V2[], holes: readonly (readonly V2[])[], d: number, p: Paint, d0: number | null = 0) {
  const lift = (r: readonly V2[]) => r.map(q => f.at(q[0], q[1], d))
  m.face(lift(ring), p, holes.map(lift))
  if (d0 !== null)
    ring.forEach((q, i) => {
      const r = ring[(i + 1) % ring.length]
      m.face([f.at(q[0], q[1], d0), f.at(r[0], r[1], d0), f.at(r[0], r[1], d), f.at(q[0], q[1], d)])
    })
}
/** The four (or more) inner sides of an opening, from depth d1 back to d0. */
export function reveal(m: Mesh, f: Face, ring: readonly V2[], d0: number, d1: number, p: Paint) {
  m.paint(p)
  ring.forEach((q, i) => {
    const r = ring[(i + 1) % ring.length]
    m.face([f.at(q[0], q[1], d1), f.at(r[0], r[1], d1), f.at(r[0], r[1], d0), f.at(q[0], q[1], d0)])
  })
}
/** Profile of [out of the wall, height] points, bottom to top, pulled from u0 to u1, with closed ends. */
export function pull(m: Mesh, f: Face, prof: readonly V2[], u0: number, u1: number, p: Paint) {
  m.paint(p)
  for (let i = 0; i + 1 < prof.length; i++) {
    const [d0, v0] = prof[i],
      [d1, v1] = prof[i + 1]
    m.face([f.at(u0, v0, d0), f.at(u1, v0, d0), f.at(u1, v1, d1), f.at(u0, v1, d1)])
  }
  m.face(prof.map(q => f.at(u0, q[1], q[0])))
  m.face([...prof].reverse().map(q => f.at(u1, q[1], q[0])))
}

/** Corner stones of uneven length that bite into the brick. `u` is the edge, `s` = 1 when the wall lies to its right. */
export function teeth(
  m: Mesh,
  f: Face,
  u: number,
  s: 1 | -1,
  v0: number,
  v1: number,
  o: { a?: number; b?: number; seed?: number; d?: number; p?: Paint; past?: number },
) {
  const { a = 0.34, b = 0.58, seed = 1, d = 0.022, p = P.stone, past = 0 } = o,
    r = random(seed),
    base = typeof p === 'string' ? { mat: p } : p
  let v = v0,
    long = r() > 0.5
  while (v < v1 - 0.05) {
    const h = v1 - v < 0.75 ? v1 - v : r.range(0.32, 0.56),
      w = (long ? b : a) + r.range(-0.05, 0.05),
      q = u + s * w,
      e = u - s * past
    f.block(m, Math.min(e, q), v + 0.004, Math.max(e, q), v + h - 0.004, 0, d, { ...base, k: r.range(0.86, 1.06) })
    v += h
    long = !long
  }
}

/** Relieving arch of bricks set on edge over an opening: `w` is the span, `rise` its height in the middle. */
export function brickArch(m: Mesh, f: Face, u: number, v: number, w: number, rise: number, thick = 0.27, seed = 3, d = 0.028) {
  const r = random(seed),
    R = ((w / 2) ** 2 + rise ** 2) / (2 * rise),
    half = Math.asin(Math.min(1, w / 2 / R)),
    a0 = rise > w / 2 ? Math.PI - half : half,
    n = Math.round((2 * a0 * (R + thick / 2)) / 0.095),
    q = (a: number, k: number, e = d): V3 => f.at(u + Math.sin(a) * k, v + rise - R + Math.cos(a) * k, e)
  const bed = Math.max(4, Math.round(n / 4))
  for (let i = 0; i < bed; i++) {
    const x = -a0 + (2 * a0 * i) / bed,
      y = -a0 + (2 * a0 * (i + 1)) / bed
    m.face([q(x, R, d * 0.4), q(y, R, d * 0.4), q(y, R + thick, d * 0.4), q(x, R + thick, d * 0.4)], P.joint)
  }
  for (let i = 0; i < n; i++) {
    const x = -a0 + (2 * a0 * i) / n + 0.006 / R,
      y = -a0 + (2 * a0 * (i + 1)) / n - 0.006 / R
    // every sixth brick is a burnt one
    m.face([q(x, R), q(y, R), q(y, R + thick), q(x, R + thick)], { ...P.arch, k: r() < 0.17 ? r.range(0.45, 0.6) : r.range(0.76, 1.2) })
  }
}

export const CORNICE: V2[] = [
    [0, 0],
    [0.04, 0.015],
    [0.04, 0.06],
    [0.065, 0.075],
    [0.065, 0.135],
    [0.13, 0.17],
    [0.155, 0.195],
    [0.155, 0.235],
    [0, 0.27],
  ],
  ARCHITRAVE: V2[] = [
    [0, 0],
    [0.025, 0.015],
    [0.025, 0.06],
    [0.085, 0.09],
    [0.085, 0.12],
    [0, 0.135],
  ],
  STRING: V2[] = [
    [0, 0],
    [0.05, 0.03],
    [0.09, 0.08],
    [0.09, 0.12],
    [0, 0.15],
  ]
/** Cornice along a wall from u0 to u1 that steps forward over every column and turns back round the ends. */
export function cornice(
  m: Mesh,
  f: Face,
  u0: number,
  u1: number,
  v: number,
  prof: readonly V2[],
  p: Paint,
  o: { over?: readonly number[]; w?: number; out?: number; back?: number; dentil?: [d: number, v: number, size: number] } = {},
) {
  const { over = [], w = 0.4, out = 0.13, back = 0, dentil } = o,
    path: V2[] = [],
    go = (u: number, d: number) => {
      const q = f.at(u, 0, d)
      path.push([q[0], q[1]])
    }
  if (back) go(u0, -back)
  if (!over.some(c => c - w / 2 <= u0 + 0.01)) go(u0, 0)
  for (const c of over) {
    const a = Math.max(u0, c - w / 2),
      b = Math.min(u1, c + w / 2)
    if (a > u0) go(a, 0)
    go(a, out)
    go(b, out)
    if (b < u1) go(b, 0)
  }
  if (!over.some(c => c + w / 2 >= u1 - 0.01)) go(u1, 0)
  if (back) go(u1, -back)
  sweep(m, path, prof, v, p, false, true)
  if (dentil) {
    const [d, dv, s] = dentil,
      n = Math.round((u1 - u0) / (s * 2.1))
    // the little teeth stay pale under the dark ledge
    m.paint(P.old)
    for (let i = 0; i < n; i++) {
      const u = u0 + ((i + 0.5) * (u1 - u0)) / n,
        e = over.some(c => Math.abs(c - u) < w / 2) ? out : 0,
        [a, b, y0, y1, z0, z1] = [u - s / 2, u + s / 2, v + dv, v + dv + s, d + e, d + e + s * 0.9]
      m.face([f.at(a, y0, z1), f.at(b, y0, z1), f.at(b, y1, z1), f.at(a, y1, z1)])
      m.face([f.at(a, y0, z0), f.at(b, y0, z0), f.at(b, y0, z1), f.at(a, y0, z1)])
      m.face([f.at(a, y0, z0), f.at(a, y0, z1), f.at(a, y1, z1), f.at(a, y1, z0)])
      m.face([f.at(b, y0, z1), f.at(b, y0, z0), f.at(b, y1, z0), f.at(b, y1, z1)])
    }
  }
}
export const DENTIL: [number, number, number] = [0.06, 0.078, 0.052]

const LOOK: WindowLook = {
  w: 1,
  h: 1,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame: '#4b2a26',
  fw: 0.05,
  deep: 0.2,
  arch: 0,
  room: 'office',
}
export const LEAD = { frame: '#57534b', fw: 0.022 },
  WOOD = { frame: '#4b2a26', fw: 0.06 }
/** One light of a stone window. Origin and axes are those of the face. */
export const light = (p: Part, f: Face, u0: number, v0: number, u1: number, v1: number, d: number, look: Partial<WindowLook>, seed = 0.5) =>
  p.panes.add(f, u0, v0, u1, v1, d, { ...LOOK, ...look }, seed)

const FRONT = new Face([0, 0, 0], [0, -1, 0])
/** Lights side by side between stone mullions, split by a transom: leaded glass above, wooden sashes below. Origin: middle of the lower edge. */
export function lights(
  o: {
    w: number
    h: number
    n: number
    t?: number
    mull?: number
    stone?: Paint
    up?: [number, number]
    low?: [number, number]
    seed?: number
    bar?: boolean
  },
  fine: boolean,
): Part {
  const p = new Part(),
    { w, h, n, t = 0, mull = 0.15, stone = P.stone, up = [5, 12], low = [3, 4], seed = 1, bar = true } = o,
    m = p.m,
    f = FRONT,
    lw = (w - (n - 1) * mull) / n,
    r = random(seed + w * 13 + h)
  if (!fine) {
    // far off, two sheets need a hand's breadth between them or they flicker
    light(p, f, -w / 2, 0, w / 2, h, 0.12, { sashes: n, transom: t ? t / h : 0, fw: 0.11, frame: '#9d9078' })
    return p
  }
  reveal(m, f, rect(-w / 2, 0, w / 2, h), -0.24, 0, stone)
  for (let i = 0; i < n; i++) {
    const a = -w / 2 + i * (lw + mull),
      b = a + lw
    if (i) f.block(m, a - mull, 0, a, h, -0.24, -0.015, stone)
    if (t) {
      light(p, f, a, 0, b, t, -0.17, { ...WOOD, bars: low }, r())
      light(p, f, a, t, b, h, -0.17, { ...LEAD, bars: up }, r())
    } else light(p, f, a, 0, b, h, -0.17, { ...LEAD, bars: up }, r())
  }
  if (t && bar) f.block(m, -w / 2, t - 0.06, w / 2, t + 0.07, -0.24, 0.03, stone)
  return p
}
/** Outline of a stone frame with ears at sill and lintel, around an opening w × h standing on v = 0. */
export function eared(w: number, h: number, e = 0.17, ear = 0.13, eh = 0.22): V2[] {
  const a = w / 2 + e,
    b = a + ear
  return [
    [-b, -0.2],
    [b, -0.2],
    [b, -0.2 + eh],
    [a, -0.2 + eh],
    [a, h + 0.2 - eh],
    [b, h + 0.2 - eh],
    [b, h + 0.2],
    [-b, h + 0.2],
    [-b, h + 0.2 - eh],
    [-a, h + 0.2 - eh],
    [-a, -0.2 + eh],
    [-b, -0.2 + eh],
  ]
}
/** Window with a stone cross: four lights in an eared frame. */
export function cross(o: { w: number; h: number; t: number; stone?: Paint; ears?: boolean; mould?: boolean }, fine: boolean): Part {
  const { w, h, t, stone = P.old, ears = true, mould = true } = o,
    p = new Part(),
    f = FRONT
  if (!fine) {
    slab(p.m, f, rect(-w / 2 - 0.19, -0.2, w / 2 + 0.19, h + 0.2), [], 0.06, stone, null)
    p.put(lights({ w, h, n: 2, t }, false), [0, 0, 0])
    return p
  }
  p.put(lights({ w, h, n: 2, t, mull: 0.12, stone, up: [4, 5], low: [1, 1] }, true), [0, 0, 0])
  slab(p.m, f, ears ? eared(w, h) : rect(-w / 2 - 0.19, -0.2, w / 2 + 0.19, h + 0.2), [rect(-w / 2, 0, w / 2, h)], 0.025, stone)
  if (mould)
    pull(
      p.m,
      f,
      STRING.map(q => [q[0], q[1] + t - 0.07] as V2),
      -w / 2 - 0.21,
      w / 2 + 0.21,
      P.oldDark,
    )
  return p
}

/** Fluted half column with a turned base and a small Ionic capital, standing on v = 0 before the wall. */
export function halfColumn(h: number, r: number, fine: boolean, p: Paint = P.old): Part {
  const out = new Part(),
    m = out.m,
    y = -0.05
  if (!fine) {
    FRONT.block(m, -r, 0, r, h, 0, r + 0.05, p)
    return out
  }
  lathe(
    m,
    [0, y, 0],
    [
      [r * 1.35, 0],
      [r * 1.35, 0.05],
      [r * 1.2, 0.08],
      [r * 1.28, 0.12],
      [r * 1.05, 0.15],
      [r * 1.05, 0.17],
    ],
    12,
    p,
    Math.PI,
    Math.PI * 2,
  )
  const F = 9,
    cols = F * 4 + 1
  m.paint(p)
  // the lower third swells a little and is plain, a ring closes it off
  const rows: V2[] = [
    [0.17, 1.05],
    [h * 0.33, 1.03],
    [h * 0.33, 1],
    [h - 0.24, 0.86],
  ]
  for (const k of [0, 2])
    m.sheet(2, cols, (i, c) => {
      const a = Math.PI + (c / (cols - 1)) * Math.PI,
        [z, g] = rows[k + i],
        wave = k ? [0, 0.1, 0.13, 0.1][c % 4] : 0,
        R = r * (g - wave),
        tilt = k ? [0, 0.5, 0, -0.5][c % 4] : 0
      return {
        p: [Math.cos(a) * R, y + Math.sin(a) * R, z],
        n: [Math.cos(a + tilt), Math.sin(a + tilt), 0],
        u: a * r,
        v: z,
      }
    })
  lathe(
    m,
    [0, y, h * 0.33 - 0.03],
    [
      [r * 1.03, 0],
      [r * 1.16, 0.02],
      [r * 1.16, 0.05],
      [r, 0.07],
    ],
    12,
    p,
    Math.PI,
    Math.PI * 2,
  )
  lathe(
    m,
    [0, y, h - 0.25],
    [
      [r * 0.86, 0],
      [r * 1.0, 0.02],
      [r * 0.9, 0.05],
      [r * 1.15, 0.14],
    ],
    12,
    p,
    Math.PI,
    Math.PI * 2,
  )
  for (const s of [-1, 1]) volute(m, [s * r * 1.05, y - r * 0.55, h - 0.12], [0, -1, 0], 0.062, r * 0.9)
  FRONT.block(m, -r * 1.35, h - 0.07, r * 1.35, h, 0, r * 1.35 + 0.06, p)
  return out
}
/** Post under a column with a small blank shield. */
export function pedestal(h: number, w: number, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    f = FRONT
  f.block(m, -w / 2, 0, w / 2, h, 0, 0.2, P.old)
  if (!fine) return out
  f.block(m, -w / 2 - 0.03, 0, w / 2 + 0.03, 0.07, 0, 0.23, P.oldDark)
  pull(
    m,
    f,
    [
      [0.2, h - 0.1],
      [0.25, h - 0.05],
      [0.25, h],
      [0, h],
    ],
    -w / 2 - 0.05,
    w / 2 + 0.05,
    P.oldDark,
  )
  slab(
    m,
    f,
    [
      [-0.09, 0.42],
      [-0.07, 0.24],
      [0, 0.17],
      [0.07, 0.24],
      [0.09, 0.42],
      [0, 0.39],
    ],
    [],
    0.235,
    P.stone,
    0.2,
  )
  return out
}
/** Scrolled bracket that carries a column: an S seen from the side. Hangs down from v = 0. */
export function bracket(h: number, w: number, fine: boolean): Part {
  const out = new Part(),
    side: V2[] = fine
      ? [
          [0, -h],
          [0.05, -h],
          [0.09, -h * 0.9],
          [0.07, -h * 0.72],
          [0.1, -h * 0.5],
          [0.2, -h * 0.3],
          [0.25, -h * 0.14],
          [0.24, 0],
          [0, 0],
        ]
      : [
          [0, -h],
          [0.08, -h],
          [0.24, 0],
          [0, 0],
        ]
  pull(out.m, FRONT, side, -w / 2, w / 2, P.old)
  if (fine)
    for (const s of [-1, 1])
      pull(
        out.m,
        FRONT,
        side.slice(1, 8).map(q => [q[0] + 0.018, q[1]] as V2),
        s * w * 0.32 - 0.03,
        s * w * 0.32 + 0.03,
        P.oldDark,
      )
  return out
}

/** Half round top with a pierced shell and three stone balls, `w` wide and `h` high over v = 0; 0.42 m thick, reaching back from the wall. */
export function shell(w: number, h: number, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    f = FRONT,
    n = fine ? 24 : 8,
    A = w / 2,
    el = (k: number, a: number): V2 => [Math.cos(a) * A * k, Math.sin(a) * h * k],
    arc = Array.from({ length: n + 1 }, (_, i) => (Math.PI * i) / n),
    T = -0.4
  // rim
  const rim = arc.map(a => el(1, a)),
    inner = arc.map(a => el(fine ? 0.8 : 0.01, a))
  m.paint(P.old)
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [rim[i], rim[i + 1], inner[i + 1], inner[i]]
    m.face([f.at(...a, 0.04), f.at(...b, 0.04), f.at(...c, 0.04), f.at(...d, 0.04)])
    m.face([f.at(...b, T), f.at(...a, T), f.at(...d, T), f.at(...c, T)])
    m.face([f.at(...a, T), f.at(...b, T), f.at(...b, 0.04), f.at(...a, 0.04)])
    if (fine) m.face([f.at(...c, T), f.at(...d, T), f.at(...d, 0.04), f.at(...c, 0.04)])
  }
  if (fine) {
    // leaf of the shell: seven petals cut right through it
    const petals: V2[][] = Array.from({ length: 7 }, (_, i) => {
        const a = (Math.PI * (i + 0.5)) / 7,
          g = Math.PI / 7,
          q = (k: number, x: number) => el(k, a + g * x)
        return [
          q(0.3, -0.12),
          q(0.6, -0.25),
          q(0.7, -0.27),
          q(0.76, -0.17),
          q(0.78, 0),
          q(0.76, 0.17),
          q(0.7, 0.27),
          q(0.6, 0.25),
          q(0.3, 0.12),
        ]
      }),
      leaf = arc.map(a => el(0.81, a))
    slab(m, f, leaf, petals, -0.05, P.old, null)
    m.face(
      [...leaf].reverse().map(q => f.at(...q, -0.34)),
      P.oldDark,
      petals.map(r => r.map(q => f.at(...q, -0.34))),
    )
    for (const r of petals) reveal(m, f, r, -0.34, -0.05, P.oldDark)
    lathe(
      m,
      [0, 0.02, 0],
      [
        [A * 0.2, -0.02],
        [A * 0.2, h * 0.12],
        [A * 0.12, h * 0.2],
        [0, h * 0.24],
      ],
      10,
      P.old,
      Math.PI,
      Math.PI * 2,
    )
    // beads along the rim
    for (let i = 0; i < 26; i++) {
      const q = el(0.9, (Math.PI * (i + 0.5)) / 26)
      f.block(m, q[0] - 0.02, q[1] - 0.02, q[0] + 0.02, q[1] + 0.02, 0.04, 0.065, P.oldDark)
    }
  }
  for (const a of [0.55, Math.PI / 2, Math.PI - 0.55]) {
    const q = el(1, a),
      r = 0.155,
      c: V3 = [q[0] + Math.cos(a) * r * 0.9, 0.13, q[1] + Math.sin(a) * r * 0.9 - r],
      k = fine ? 6 : 2
    lathe(
      m,
      c,
      Array.from({ length: k + 1 }, (_, i) => [Math.sin((Math.PI * i) / k) * r, r - Math.cos((Math.PI * i) / k) * r] as V2),
      fine ? 12 : 5,
      P.old,
    )
  }
  return out
}

/** Wall anchor of wrought iron: two bars that curl away from each other at both ends. */
export function anchor(h: number, fine: boolean): Part {
  const out = new Part()
  if (!fine) return out
  for (const s of [-1, 1]) {
    const pts: V3[] = []
    for (const e of [-1, 1]) {
      const c: V3[] = Array.from({ length: 7 }, (_, i) => {
        const a = (i / 6) * 4.4,
          r = 0.062 * (1 - i * 0.05)
        return [s * (0.03 + 0.062 - Math.cos(a) * r), -0.035, e * (h * 0.27 + Math.sin(a) * r * 1.5)] as V3
      })
      pts.push(...(e < 0 ? c.reverse() : c))
    }
    tube(out.m, pts, 0.017, 4, P.iron)
  }
  FRONT.block(out.m, -0.045, -0.03, 0.045, 0.03, 0, 0.06, P.iron)
  return out
}

/** Weather vane: iron rod with scrollwork, a flag with four tails and a ball on the arrow. */
export function vane(fine: boolean): Part {
  const out = new Part(),
    m = out.m
  if (!fine) {
    tube(
      m,
      [
        [0, 0, 0],
        [0, 0, 2.75],
      ],
      0.03,
      3,
      P.iron,
    )
    return out
  }
  tube(
    m,
    [
      [0, 0, -0.1],
      [0, 0, 1.4],
      [0, 0, 2.75],
    ],
    i => [0.028, 0.02, 0.008][i],
    6,
    P.iron,
  )
  lathe(
    m,
    [0, 0, 1.72],
    [
      [0, 0],
      [0.06, 0.02],
      [0.06, 0.04],
      [0, 0.07],
    ],
    8,
    P.iron,
  )
  const curl = (o: V3, sx: number, sz: number, r: number, turns: number, dir: V2) =>
    tube(
      m,
      Array.from({ length: 13 }, (_, i) => {
        const a = (i / 12) * turns,
          k = r * (1 - i / 17),
          x = sx * (r - Math.cos(a) * k)
        return [o[0] + x * dir[0], o[1] + x * dir[1], o[2] + sz * Math.sin(a) * k] as V3
      }),
      0.009,
      4,
      P.iron,
    )
  for (const d of [
    [1, 0],
    [0, 1],
  ] as V2[])
    for (const s of [-1, 1]) {
      curl([0, 0, 0.42], s, 1, 0.13, 5.4, d)
      curl([0, 0, 0.36], s, -1, 0.1, 5.4, d)
      curl([0, 0, 0.72], s, 1, 0.07, 5, d)
      curl([0, 0, 2.2], s, 1, 0.045, 5, d)
      curl([0, 0, 2.12], s, -1, 0.035, 5, d)
    }
  const flag = new Face([0, 0, 1.18], [0.5, -0.866, 0], [0.866, 0.5, 0]),
    both = (r: V2[]) => {
      m.face(
        r.map(q => flag.at(q[0], q[1], 0.006)),
        P.iron,
      )
      m.face([...r].reverse().map(q => flag.at(q[0], q[1], -0.006)))
    }
  both(rect(0.02, 0, 0.06, 0.36))
  both(rect(0.06, 0, 0.4, 0.03))
  both(rect(0.06, 0.33, 0.4, 0.36))
  both(rect(0.37, 0.03, 0.4, 0.33))
  both([
    [0.13, 0.1],
    [0.21, 0.05],
    [0.3, 0.1],
    [0.3, 0.26],
    [0.21, 0.31],
    [0.13, 0.26],
  ])
  for (let i = 0; i < 4; i++) {
    const v = 0.02 + i * 0.09
    both([
      [0.4, v],
      [0.52, v + 0.02],
      [0.64, v - 0.01],
      [0.76, v + 0.03],
      [0.64, v + 0.04],
      [0.52, v + 0.07],
      [0.4, v + 0.05],
    ])
  }
  tube(m, [flag.at(0, 0.2), flag.at(-0.55, 0.2)], 0.012, 4, P.iron)
  lathe(
    m,
    flag.at(-0.4, 0.155),
    [
      [0, 0],
      [0.045, 0.045],
      [0, 0.09],
    ],
    8,
    P.iron,
  )
  return out
}

/** Gutter along an eave, and a downpipe. */
export const gutter = (m: Mesh, a: V3, b: V3, fine: boolean) => tube(m, [a, b], 0.075, fine ? 8 : 3, P.zinc, fine)
export const pipe = (m: Mesh, path: readonly V3[], fine: boolean) => fine && tube(m, path, 0.05, 8, P.zinc)

/** Sloping sheet between a ridge line and an eave line that are not quite parallel, so the tiles turn slowly from one into the other. */
export function twisted(m: Mesh, ridge: readonly [V3, V3], eave: readonly [V3, V3], n: number, p: Paint) {
  m.paint(p)
  const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
  m.sheet(2, n + 1, (r, c) => {
    const lo = mix(eave[0], eave[1], c / n),
      hi = mix(ridge[0], ridge[1], c / n),
      q = r ? hi : lo,
      s: V3 = [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]],
      l = Math.hypot(s[0], s[2]),
      side = Math.sign(-s[0])
    return { p: q, n: [(side * s[2]) / l, 0, Math.abs(s[0]) / l], u: q[1], v: r ? Math.hypot(...s) : 0 }
  })
}
export { mitres }
