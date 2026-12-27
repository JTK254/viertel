// Ornaments and shop of rothenburg-3: obelisks, urns, pilasters, window frames, the round top of the gable, spot lamps, joinery and the
// room behind it. Heights come from the same two photos as the front; everything is as fine as one can see it from the street.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, random, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { shine } from './markt-laden.ts'
import { circle, F } from './markt-parts.ts'

/** Cream paint of the walls, measured against the white window frames, and the paler one of the ornaments. */
export const WALL = { mat: 'plaster', tint: '#dacfbb' } satisfies Paint,
  TRIM = { mat: 'plaster', tint: '#ddd3c1' } satisfies Paint,
  /** The same paint in the bottom of grooves and under ledges, where no light gets in. */ GROOVE: Paint = { ...WALL, k: 0.5 },
  SHEET = { mat: 'metal', tint: '#3f4345' } satisfies Paint,
  BLUE: Paint = { mat: 'metal', tint: '#4d5b69' },
  WHITE = { mat: 'paint', tint: '#e4e2da' } satisfies Paint,
  BLACK = { mat: 'paint', tint: '#282828' } satisfies Paint,
  GOLD: Paint = { mat: 'paint', tint: '#a8752e' },
  STEP = { mat: 'stone', tint: '#8f8b84' } satisfies Paint
export const P = (u: number, v: number, d = 0): V3 => F.at(u, v, d)

/** Body on a rectangular plan: rings of [height, half width, half depth] around `at`, closed on top. */
export function stack(m: Mesh, at: V3, rings: readonly (readonly [number, number, number])[], p?: Paint) {
  if (p) m.paint(p)
  const c = rings.map(([z, a, b]): V3[] => [[at[0] - a, at[1] - b, at[2] + z], [at[0] + a, at[1] - b, at[2] + z], [at[0] + a, at[1] + b, at[2] + z], [at[0] - a, at[1] + b, at[2] + z]]) // prettier-ignore
  for (let i = 0; i + 1 < c.length; i++)
    for (let k = 0; k < 4; k++) m.face([c[i][k], c[i][(k + 1) % 4], c[i + 1][(k + 1) % 4], c[i + 1][k]])
  m.face(c[c.length - 1])
}
/** Pointed stud on a square foot. */
export function stud(m: Mesh, u: number, v: number, r: number, d: number, h = r) {
  const c = [P(u - r, v - r, d), P(u + r, v - r, d), P(u + r, v + r, d), P(u - r, v + r, d)]
  for (let k = 0; k < 4; k++) m.face([c[k], c[(k + 1) % 4], P(u, v, d + h)])
}
/** Moulding along the front that steps forward over what carries it: `line` runs from left to right, [u, distance before the wall]. Its ends are closed
 *  here, because the caps of sweep() look inwards. */
export function ledge(m: Mesh, line: readonly V2[], z: number, profile: readonly V2[], p: Paint, caps = true) {
  sweep(
    m,
    line.map(([u, d]): V2 => [u, -d]),
    profile,
    z,
    p,
    false,
    false,
  )
  if (!caps) return
  for (const e of [0, line.length - 1]) {
    const [a, b] = e ? [line[e - 1], line[e]] : [line[0], line[1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n: V2 = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l],
      top = profile[profile.length - 1],
      c = [...profile, ...(top[0] > 0.001 ? [[0, top[1]] as V2] : [])].map(q =>
        P(line[e][0] + n[0] * q[0], z + q[1], line[e][1] + n[1] * q[0]),
      )
    m.face(e ? c.reverse() : c)
  }
}
/** Flat polygon at distance d with its rim back to d0. */
export function plate(m: Mesh, ring: readonly V2[], d: number, d0: number, p?: Paint) {
  m.face(
    ring.map(q => P(q[0], q[1], d)),
    p,
  )
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    m.face([P(a[0], a[1], d), P(a[0], a[1], d0), P(b[0], b[1], d0), P(b[0], b[1], d)])
  })
}
/** Little obelisk of about 1.2 m on a pedestal with a ribbed cap; origin in the middle of its foot. */
export function obelisk(h: number, fine: boolean): Part {
  const o = new Part(),
    k = h / 1.2,
    r = (l: [number, number][]) => l.map(([z, a]) => [z * k, a, a] as const)
  if (!fine) {
    stack(o.m, [0, 0, 0], r([[0, 0.18], [1.15, 0.05]]), TRIM) // prettier-ignore
    return o
  }
  stack(o.m, [0, 0, 0], r([[0, 0.17], [0.16, 0.15], [0.2, 0.17], [0.32, 0.23], [0.36, 0.23]]), TRIM) // prettier-ignore
  stack(o.m, [0, 0, 0.36 * k], r([[0, 0.17], [0.1, 0.15], [0.15, 0.17]]), TRIM) // prettier-ignore
  stack(o.m, [0, 0, 0.51 * k], r([[0, 0.125], [0.46, 0.055], [0.465, 0.085], [0.5, 0.085]]), TRIM) // prettier-ignore
  // a boss on the face of the shaft and the flat ball on top
  o.m.face([P(-0.05, 0.62 * k, 0.12), P(0, 0.56 * k, 0.12), P(0.05, 0.62 * k, 0.12), P(0, 0.74 * k, 0.1)], { ...TRIM, k: 1.05 })
  lathe(
    o.m,
    [0, 0, 1.01 * k],
    [
      [0.03, 0],
      [0.03, 0.05],
      [0.075, 0.1],
      [0, 0.18],
    ],
    6,
    TRIM,
  )
  return o
}
/** Fluted urn with a lid, 0.95 m high; origin in the middle of its foot. */
export function urn(fine: boolean): Part {
  const o = new Part()
  if (!fine) {
    stack(
      o.m,
      [0, 0, 0],
      [
        [0, 0.17, 0.17],
        [0.95, 0.06, 0.06],
      ],
      TRIM,
    )
    return o
  }
  box(o.m, [0, 0, 0], 0.36, 0.36, 0.06, 0, TRIM)
  lathe(o.m, [0, 0, 0.06], [[0.1, 0], [0.06, 0.08], [0.07, 0.12], [0.155, 0.3], [0.18, 0.44], [0.195, 0.46], [0.18, 0.51], [0.05, 0.67], [0.035, 0.73], [0.065, 0.81], [0, 0.89]], 8, TRIM) // prettier-ignore
  return o
}
/** Keystone with its little roof of sheet metal; origin at the middle of its lower edge. */
export function keystone(m: Mesh, u: number, v: number, h: number, a: number, b: number, d: number) {
  const s = h - 0.05
  m.paint(TRIM)
  m.face([P(u - a, v, d), P(u + a, v, d), P(u + b, v + s, d + 0.03), P(u - b, v + s, d + 0.03)])
  m.face([P(u - a, v, 0), P(u - a, v, d), P(u - b, v + s, d + 0.03), P(u - b, v + s, 0)])
  m.face([P(u + a, v, d), P(u + a, v, 0), P(u + b, v + s, 0), P(u + b, v + s, d + 0.03)])
  m.face([P(u - a, v, 0), P(u + a, v, 0), P(u + a, v, d), P(u - a, v, d)])
  // the raised field on its face
  m.face(
    [
      P(u - a * 0.5, v + 0.03, d + 0.017),
      P(u + a * 0.5, v + 0.03, d + 0.017),
      P(u + b * 0.62, v + s - 0.03, d + 0.045),
      P(u - b * 0.62, v + s - 0.03, d + 0.045),
    ],
    { ...TRIM, k: 1.07 },
  )
  ledge(m, [[u - b, 0], [u - b, d + 0.03], [u + b, d + 0.03], [u + b, 0]], v + h, [[0, -0.05], [0.035, -0.02], [0.04, -0.008]], TRIM) // prettier-ignore
  ledge(m, [[u - b, 0], [u - b, d + 0.03], [u + b, d + 0.03], [u + b, 0]], v + h, [[0.035, -0.008], [0.045, -0.008], [0.045, 0.002], [0, 0.025]], SHEET) // prettier-ignore
}
export type Pane = { v0: number; v1: number; look?: Partial<WindowLook> }
const LOOK: WindowLook = {
  w: 1,
  h: 1.3,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame: '#e4e2da',
  fw: 0.06,
  deep: 0.185,
  arch: 0,
  room: 'home',
}
/** Window with all that frames it. Origin in the middle of its lower edge; `panes` are its lights from below. */
export function window(
  w: number,
  h: number,
  panes: Pane[],
  fine: boolean,
  o: { side: [number, number]; key: number; seed: number; sill?: boolean },
): Part {
  const part = new Part(),
    m = part.m,
    D = 0.185,
    a = w / 2
  if (!fine) {
    part.panes.add(F, -a, 0, a, h, 0.02, { ...LOOK, w, h, transom: panes.length > 1 ? 0.72 : 0, fw: 0.09 }, 0.4)
    return part
  }
  m.paint({ ...WALL, k: 0.97 })
  m.face([P(-a, 0, 0), P(-a, 0, -D), P(-a, h, -D), P(-a, h, 0)])
  m.face([P(a, 0, -D), P(a, 0, 0), P(a, h, 0), P(a, h, -D)])
  m.face([P(-a, h, -D), P(a, h, -D), P(a, h, 0), P(-a, h, 0)], { ...WALL, k: 0.72 })
  panes.forEach((p, i) => {
    part.panes.add(
      F,
      -a + 0.02,
      p.v0,
      a - 0.02,
      p.v1,
      -D + 0.012,
      { ...LOOK, w: w - 0.04, h: p.v1 - p.v0, ...p.look },
      random(`p${o.seed}${i}`)(),
    )
    // white wood round the lights
    F.panel(m, -a, i ? panes[i - 1].v1 : 0, a, p.v0, -D + (i ? 0.03 : 0.012), WHITE)
    if (i) F.panel(m, -a, panes[i - 1].v1 - 0.012, a, panes[i - 1].v1, -D + 0.022, { ...WHITE, k: 0.5 })
  })
  F.panel(m, -a, panes[panes.length - 1].v1, a, h, -D + 0.01, WHITE)
  for (const s of [-1, 1]) F.panel(m, s < 0 ? -a : a - 0.02, 0, s < 0 ? -a + 0.02 : a, h, -D + 0.01, WHITE)
  if (o.sill) {
    m.paint(SHEET)
    m.face([P(-a - 0.02, 0, 0.045), P(a + 0.02, 0, 0.045), P(a + 0.02, 0.035, -D), P(-a - 0.02, 0.035, -D)])
    m.face([P(-a - 0.02, -0.03, 0.045), P(a + 0.02, -0.03, 0.045), P(a + 0.02, 0, 0.045), P(-a - 0.02, 0, 0.045)])
    m.face([P(-a - 0.02, -0.03, 0), P(a + 0.02, -0.03, 0), P(a + 0.02, -0.03, 0.045), P(-a - 0.02, -0.03, 0.045)], { ...SHEET, k: 0.6 })
  }
  // flat frame beside the opening, its upper end rounded, and the shouldered piece over it
  const [s0, s1] = o.side
  for (const s of [-1, 1]) {
    const r: V2[] = [[a, s0], [a + 0.075, s0], [a + 0.075, s1 - 0.075], [a + 0.05, s1 - 0.02], [a, s1]] // prettier-ignore
    plate(m, s > 0 ? r : r.map((q): V2 => [-q[0], q[1]]).reverse(), 0.022, 0, TRIM)
    stud(m, s * (a + 0.04), s0 - 0.05, 0.025, 0, 0.025)
  }
  const b = a - 0.09
  ledge(m, [[-b, 0], [b, 0]], h + 0.075, [[0, -0.1], [0.025, -0.095], [0.04, -0.05], [0.04, -0.012], [0.055, -0.004], [0.05, 0.004], [0, 0.012]], TRIM) // prettier-ignore
  keystone(m, 0, h + 0.005, o.key, 0.055, 0.105, 0.05)
  return part
}
/** Pilaster of the second floor, 0.34 m wide from v = 0 to 2.34; the cornice above steps forward over it. */
export function pilaster(fine: boolean): Part {
  const o = new Part(),
    m = o.m,
    a = 0.17,
    d = 0.045,
    round: V2[] = [[-a, 0], [-a, d], [a, d], [a, 0]] // prettier-ignore
  F.block(m, -a, 0, a, 2.34, 0, d, TRIM)
  if (!fine) return o
  // foot with its plate, a stud in every corner
  F.block(m, -0.1, 0.13, 0.1, 0.46, d, d + 0.014)
  F.block(m, -0.145, 0.2, 0.145, 0.39, d, d + 0.014)
  for (const u of [-1, 1]) for (const v of [0.165, 0.425]) stud(m, u * 0.122, v, 0.017, d, 0.02)
  ledge(m, round, 0.555, [[0, -0.075], [0.022, -0.06], [0.026, -0.03], [0.045, -0.02], [0.045, -0.004], [0, 0.008]], TRIM) // prettier-ignore
  // the field of the shaft: a line round it, and the bunch of leaves that hangs in it
  for (const [u0, v0, u1, v1] of [[-0.115, 0.6, -0.101, 1.69], [0.101, 0.6, 0.115, 1.69], [-0.101, 0.6, 0.101, 0.614], [-0.101, 1.676, 0.101, 1.69]]) F.panel(m, u0, v0, u1, v1, d + 0.004, { ...TRIM, k: 0.66 }) // prettier-ignore
  m.paint({ ...TRIM, k: 1.05 })
  for (const [u, v, r, h] of [[-0.05, 1.6, 0.032, 0.03], [0.05, 1.6, 0.032, 0.03], [0, 1.57, 0.045, 0.045], [0, 1.48, 0.03, 0.035], [0, 1.41, 0.02, 0.03], [0, 1.35, 0.013, 0.02]]) stud(m, u, v, r, d, h) // prettier-ignore
  // cap and the studded block above it
  ledge(m, round, 1.985, [[0, -0.17], [0.012, -0.165], [0.018, -0.12], [0.055, -0.085], [0.06, -0.05], [0.09, -0.035], [0.095, -0.006]], TRIM) // prettier-ignore
  ledge(m, round, 1.985, [[0.09, -0.006], [0.1, -0.006], [0.1, 0.003], [0, 0.03]], SHEET) // prettier-ignore
  for (const u of [-1, 1]) for (const v of [2.07, 2.27]) stud(m, u * 0.12, v, 0.02, d, 0.025)
  return o
}
/** Bracket under the string: a block cut like a pyramid; `drop` hangs a half-round tongue with a ball below it, else five teeth. */
export function bracket(m: Mesh, u: number, v0: number, v1: number, w: number, d: number, drop: boolean) {
  const a = w / 2
  F.block(m, u - a, v0 - 0.02, u + a, v1 + 0.03, 0, d, TRIM)
  const c = [P(u - a + 0.02, v0, d), P(u + a - 0.02, v0, d), P(u + a - 0.02, v1, d), P(u - a + 0.02, v1, d)],
    t = [P(u - 0.05, (v0 + v1) / 2, d + 0.05), P(u + 0.05, (v0 + v1) / 2, d + 0.05)]
  m.face([c[0], c[1], t[1], t[0]], { ...TRIM, k: 0.95 })
  m.face([c[1], c[2], t[1]], TRIM)
  m.face([c[2], c[3], t[0], t[1]], { ...TRIM, k: 1 })
  m.face([c[3], c[0], t[0]], TRIM)
  ledge(m, [[u - a, 0], [u - a, d - 0.01], [u + a, d - 0.01], [u + a, 0]], v0 - 0.02, [[0, -0.06], [0.03, -0.045], [0.03, -0.008], [0, 0.002]], TRIM) // prettier-ignore
  if (drop) {
    const r = 0.125
    plate(
      m,
      [
        [u - r, v0 - 0.08],
        ...[6, 7, 8, 9, 10, 11, 12].map((i): V2 => [u + Math.cos((i / 6) * Math.PI) * r, v0 - 0.13 + Math.sin((i / 6) * Math.PI) * r]),
        [u + r, v0 - 0.08],
      ],
      d - 0.02,
      0,
      TRIM,
    )
    lathe(
      m,
      P(u, v0 - 0.16, d - 0.02),
      [
        [0.045, -0.03],
        [0.05, 0],
        [0.03, 0.035],
        [0, 0.045],
      ],
      7,
      { ...TRIM, k: 0.96 },
    )
  } else
    for (let i = 0; i < 5; i++) {
      const x = u - a + 0.045 + (i * (w - 0.09)) / 4
      m.paint({ ...TRIM, k: 0.95 })
      m.face([
        P(x - 0.026, v0 - 0.17, 0.02),
        P(x + 0.026, v0 - 0.17, 0.02),
        P(x + 0.012, v0 - 0.08, d - 0.01),
        P(x - 0.012, v0 - 0.08, d - 0.01),
      ])
      m.face([P(x - 0.026, v0 - 0.17, 0), P(x - 0.026, v0 - 0.17, 0.02), P(x - 0.012, v0 - 0.08, d - 0.01), P(x - 0.012, v0 - 0.08, 0)])
      m.face([P(x + 0.026, v0 - 0.17, 0.02), P(x + 0.026, v0 - 0.17, 0), P(x + 0.012, v0 - 0.08, 0), P(x + 0.012, v0 - 0.08, d - 0.01)])
    }
}
/** Rosette: a flat ring with a boss. */
export function rosette(m: Mesh, u: number, v: number, r: number, d: number, n = 10) {
  plate(m, circle(r, n, u, v), d + 0.02, d, TRIM)
  m.paint({ ...TRIM, k: 0.78 })
  const c = circle(r * 0.62, n, u, v)
  c.forEach((a, i) => m.face([P(...a, d + 0.024), P(...c[(i + 1) % n], d + 0.024), P(u, v, d + 0.05)], { ...TRIM, k: i % 2 ? 0.95 : 0.76 }))
}
/** Black spot lamp on an arm of 0.7 m; `twin` carries a second one that shines on the wall above. Origin on the wall at the arm. */
export function spot(twin: boolean): Part {
  const o = new Part(),
    m = o.m
  F.block(m, -0.045, -0.08, 0.045, 0.08, 0, 0.03, BLACK)
  tube(m, [P(0, 0, 0.02), P(0, 0.06, 0.62)], 0.014, 4)
  const head = (v: number, t: number) => {
    const c = Math.cos(t),
      s = Math.sin(t),
      q = (d: number, h: number): V2 => [0.68 + d * c - h * s, v + d * s + h * c],
      [a, b, e, f] = [q(-0.1, -0.09), q(0.1, -0.12), q(0.1, 0.12), q(-0.1, 0.09)]
    m.paint(BLACK)
    for (const [x, y] of [[a, b], [b, e], [e, f], [f, a]]) m.face([P(-0.12, x[1], x[0]), P(-0.12, y[1], y[0]), P(0.12, y[1], y[0]), P(0.12, x[1], x[0])].reverse()) // prettier-ignore
    m.face([a, b, e, f].map(x => P(-0.12, x[1], x[0])))
    m.face([a, b, e, f].map(x => P(0.12, x[1], x[0])).reverse())
  }
  head(-0.09, 0.35)
  if (twin) head(0.27, -0.5)
  return o
}

// ---- the shop -------------------------------------------------------------------------------------------
/** Joinery of one opening, black with thin gilt lines round its panes, 0.3 m behind the piers. Lights as [u0, u1, v0, v1]; `open` leaves the door open. */
export function joinery(out: Part, u0: number, u1: number, v0: number, top: number, lights: V2[], up: V2, low: V2, open: boolean) {
  const m = out.m,
    D = -0.3,
    bar = (a: number, b: number, c: number, e: number, d = D) => F.block(m, a, b, c, e, D - 0.06, d, BLACK)
  const [[a0, a1], [b0, b1]] = lights
  for (const [x, y] of [[u0, a0], [a1, b0], [b1, u1]]) bar(x, open && x === a1 ? low[1] : v0, y, top) // prettier-ignore
  for (const [x, y] of lights) {
    bar(x, up[1], y, top)
    bar(x, low[1], y, up[0])
    if (!open) bar(x, v0, y, low[0])
  }
  bar(u0, low[1] + 0.06, u1, up[0] - 0.05, D + 0.035)
  if (!open) for (const [x, y] of lights) F.block(m, x + 0.06, v0 + 0.1, y - 0.06, low[0] - 0.08, D, D + 0.012, { ...BLACK, k: 1.2 })
  for (const [x, y] of lights)
    for (const [c, e] of open ? [up] : [up, low]) {
      const t = 0.014,
        d = D + 0.006
      m.paint(GOLD)
      for (const q of [[x - t, c - t, y + t, c], [x - t, e, y + t, e + t], [x - t, c, x, e], [y, c, y + t, e]]) F.panel(m, q[0], q[1], q[2], q[3], d) // prettier-ignore
      out.clear.face([P(x, c, D - 0.03), P(y, c, D - 0.03), P(y, e, D - 0.03), P(x, e, D - 0.03)], 'plain')
    }
}
/** A leaf of the open door, folded back against the left side of the opening. */
export function leaf(out: Part, u: number, v0: number, v1: number) {
  const m = out.m
  box(m, [u, 0.62, v0], 0.05, 0.56, 0.62, 0, BLACK, true)
  for (const y of [0.38, 0.86]) box(m, [u, y, v0 + 0.62], 0.05, 0.09, v1 - v0 - 0.62, 0, BLACK)
  box(m, [u, 0.62, v1 - 0.1], 0.05, 0.56, 0.1, 0, BLACK, true)
  tube(m, [[u + 0.04, 0.82, v0 + 0.95], [u + 0.08, 0.82, v0 + 0.95], [u + 0.08, 0.72, v0 + 0.95]], 0.011, 5, { mat: 'metal', tint: '#a88a4c' }) // prettier-ignore
}
const CLOTH = ['#8c3b34', '#c08a3e', '#3f5a52', '#33475f', '#d8cdb8', '#7a4a58', '#8d9a7a', '#a9683f']
/** Tailor's dummy with a coat or a dress. */
function dummy(tint: string, skirt: number): Part {
  const o = new Part()
  box(o.m, [0, 0, 0], 0.26, 0.26, 0.03, 0.4, { mat: 'paint', tint: '#5b4636' })
  box(o.m, [0, 0, 0.03], 0.03, 0.03, skirt, 0.4)
  lathe(o.m, [0, 0, skirt], [[0.02, 0], [0.24, 0.01], [0.145, 1.08 - skirt], [0.2, 1.36 - skirt], [0.18, 1.46 - skirt], [0.06, 1.53 - skirt], [0, 1.62 - skirt]], 8, { mat: 'paint', tint }) // prettier-ignore
  return shine(o, 0, 0.95)
}
/** Clothes on a rail along x. */
function rail(w: number, seed: number): Part {
  const o = new Part(),
    r = random(seed)
  for (const s of [-1, 1]) box(o.m, [(s * w) / 2, 0, 0], 0.025, 0.025, 1.45, 0, { mat: 'metal', tint: '#6a6660' })
  box(o.m, [0, 0, 1.45], w + 0.03, 0.025, 0.025, 0)
  for (let x = -w / 2 + 0.07; x < w / 2 - 0.05; x += 0.1) {
    const [y, z] = [-0.21 + r.range(-0.02, 0.02), r.range(0.42, 0.7)]
    o.m.paint({ mat: 'paint', tint: r.pick(CLOTH), k: r.range(0.85, 1.1) })
    o.m.face([
      [x - 0.035, y, z],
      [x + 0.035, y, z],
      [x + 0.035, y, 1.42],
      [x - 0.035, y, 1.42],
    ])
    o.m.face([
      [x - 0.035, y + 0.42, z],
      [x - 0.035, y, z],
      [x - 0.035, y, 1.42],
      [x - 0.035, y + 0.42, 1.42],
    ])
  }
  return shine(o, 0, 0.7)
}
/** The room behind the three openings: 1.6 m deep, with a wall of cloth at its back. */
export function room(out: Part, u0: number, u1: number, z0: number, z1: number) {
  const w = new Part(),
    m = w.m,
    r = random('kattun'),
    [y0, y1] = [0.34, 2.05],
    q = (...c: V3[]) => m.face(c)
  m.paint({ mat: 'wood', tint: '#8f7355' })
  q([u0, y0, z0], [u1, y0, z0], [u1, y1, z0], [u0, y1, z0])
  // dark walls, so that the goods stand out as they do behind the real panes
  m.paint({ mat: 'plaster', tint: '#6b6156' })
  q([u0, y1, z1], [u1, y1, z1], [u1, y0, z1], [u0, y0, z1])
  q([u0, y1, z0], [u1, y1, z0], [u1, y1, z1], [u0, y1, z1])
  q([u0, y0, z0], [u0, y1, z0], [u0, y1, z1], [u0, y0, z1])
  q([u1, y1, z0], [u1, y0, z0], [u1, y0, z1], [u1, y1, z1])
  // shelves with bales of cloth; a door-high gap behind the entrance leads on into the house
  for (const [a, b] of [
    [u0 + 0.12, 3.35],
    [5.02, u1 - 0.12],
  ]) {
    // prettier-ignore
    for (let i = 0; i < 5; i++) {
      const [v, d] = [z0 + 0.42 + i * 0.44, -y1 + 0.34]
      F.panel(m, a, v, b, v + 0.03, d, { mat: 'wood', tint: '#a98a63' })
      if (i < 3) m.face([P(a, v + 0.03, d), P(b, v + 0.03, d), P(b, v + 0.03, -y1), P(a, v + 0.03, -y1)])
      else m.face([P(a, v, -y1), P(b, v, -y1), P(b, v, d), P(a, v, d)])
    }
    for (let i = 0; i < 4; i++)
      for (let x = a + 0.04; x < b - 0.2;) {
        const s = r.range(0.2, 0.34),
          h = r.range(0.14, 0.34)
        // only the front and the top of a bale show
        if (r.chance(0.9)) {
          const [x1, v0, d] = [Math.min(x + s, b - 0.02), z0 + 0.45 + i * 0.44, -y1 + r.range(0.24, 0.3)]
          F.panel(m, x, v0, x1, v0 + h, d, { mat: 'paint', tint: r.pick(CLOTH), k: r.range(0.85, 1.1) })
          if (i < 2) m.face([P(x, v0 + h, d), P(x1, v0 + h, d), P(x1, v0 + h, -y1), P(x, v0 + h, -y1)])
        }
        x += s + r.range(0.02, 0.06)
      }
  }
  F.panel(m, 3.55, z0, 4.82, z0 + 2.25, -y1 + 0.012, { mat: 'plaster', tint: '#3a352f' })
  // counter opposite the door
  box(m, [4.18, 1.72, z0], 1.1, 0.4, 0.92, 0, { mat: 'wood', tint: '#6d5138' })
  box(m, [4.18, 1.72, z0 + 0.92], 1.2, 0.48, 0.04, 0, { mat: 'wood', tint: '#a98a63' }, true)
  for (const [x, t] of [[3.85, 1], [4.42, 5]]) box(m, [x, 1.72, z0 + 0.96], 0.34, 0.24, 0.1, 0.1, { mat: 'paint', tint: CLOTH[t] }) // prettier-ignore
  shine(w, 0, 0.55)
  w.put(dummy('#8c3b34', 0.62), [1.38, 0.78, z0], 0)
  w.put(dummy('#d8cdb8', 0.78), [2.36, 0.72, z0], 0)
  w.put(dummy('#c08a3e', 0.74), [6.05, 0.74, z0], 0)
  w.put(dummy('#5f8478', 0.6), [6.86, 0.8, z0], 0)
  w.put(rail(1.3, 3), [1.8, 1.35, z0], 0)
  w.put(rail(1.1, 8), [6.5, 1.35, z0], 0)
  const lamp = new Part()
  lathe(lamp.m, [0, 0, -0.012], [[0.001, 0], [0.07, 0.004]], 6, { mat: 'glow', tint: '#ffe2b0' }) // prettier-ignore
  for (const x of [1.2, 2.5, 3.6, 4.8, 6, 7.1]) w.put(lamp, [x, 0.9, z1], 0)
  out.put(w, [0, 0, 0])
  // hidden skins above the ceiling, facing down: only such faces throw a shadow, and the sun would shine through the edges of the room
  for (const e of [0.08, 0.26]) out.m.face([[u0 - 0.2, y1 + 0.3, z1 + e], [u1 + 0.2, y1 + 0.3, z1 + e], [u1 + 0.2, 0.25, z1 + e], [u0 - 0.2, 0.25, z1 + e]], WALL) // prettier-ignore
  // three more that look up. The game takes whatever hangs over a room for a haze of leaves and lets it throw green light at the wall above
  // (kit/columns.ts counts faces from the sky down); with as many looking up as down the house counts as solid
  for (const e of [0.4, 0.44, 0.48]) out.m.face([[u0 - 0.3, 0.02, z1 + e], [u1 + 0.3, 0.02, z1 + e], [u1 + 0.3, y1 + 0.35, z1 + e], [u0 - 0.3, y1 + 0.35, z1 + e]], WALL) // prettier-ignore
}
