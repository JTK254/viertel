// Single pieces of the old gable of Rothenburg 44: stone cross windows with leaded lights, the flat arches of bricks over
// them, iron anchors, round piers, pilasters, consoles, shells with their stone balls, and the weather vane.
// Every piece is modelled on the sheet F: u to the right, v up, d out of the wall.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, mitres, random, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { type Arch, F, lineOf, type Win } from './markt-parts.ts'

/** Sandstone of the walls, the darker one of the mullions, that of strings and shells, which rain and soot have reached, and
 *  the bricks. Tints were set by measuring the same places in the photo 0431a and in the game. */
export const STONE = { mat: 'plaster', tint: '#b1a78f' } as const,
  MULLION = { mat: 'plaster', tint: '#a0957f' } as const,
  GREY = { mat: 'plaster', tint: '#837a6a' } as const,
  DARK = { mat: 'plaster', tint: '#6f6759' } as const,
  BRICK = { mat: 'brick', tint: '#845b4d', uv: 1.4 } as const,
  IRON = { mat: 'paint', tint: '#26292b' } as const,
  LEAD = { mat: 'paint', tint: '#4b4f50' } as const
const MORTAR = { mat: 'plaster', tint: '#9c8a78' } as const,
  REDS = ['#8f6150', '#875647', '#735148', '#956956', '#6b4e47', '#82594c']

/** A flat piece whose corners may come in either order. */
export function flat(m: Mesh, q: V2[], d: number, p?: Paint, shade?: (q: V3) => number, f: Face = F) {
  let a = 0
  q.forEach((c, i) => {
    const e = q[(i + 1) % q.length]
    a += c[0] * e[1] - e[0] * c[1]
  })
  m.face(
    (a > 0 ? q : [...q].reverse()).map(c => f.at(c[0], c[1], d)),
    p,
    [],
    shade,
  )
}

// ---- windows ---------------------------------------------------------------------------------------------
const LIGHT: WindowLook = {
    w: 0.6,
    h: 0.8,
    sill: 0,
    sashes: 1,
    transom: 0,
    bars: [1, 1],
    frame: '#6c675c',
    fw: 0.012,
    deep: 0.15,
    arch: 0,
    room: 'office',
  },
  SASH: WindowLook = { ...LIGHT, frame: '#3a2a20', fw: 0.045 }
export type Cross = {
  w: number
  h: number
  /** Lower and upper edge of the transom. */ bar: V2
  /** Lights side by side. */ n?: number
  /** How far the longest stones of the left and right jamb reach. */ side?: V2
  seed: number
}
/** Stone window of two rows of lights: the upper ones are leaded straight into the stone, the lower ones are casements of
 *  dark wood that sit deeper. Origin: middle of the lower edge of the opening. */
export function crossWindow(o: Cross, fine: boolean): Win {
  const { w, h, bar, n = 2, side = [0.27, 0.27], seed } = o,
    part = new Part(),
    m = part.m,
    M = 0.1,
    l = (w - (n - 1) * M) / n,
    r = random(`kreuz${seed}`),
    ring: V2[] = [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]] // prettier-ignore
  if (!fine) {
    part.panes.add(F, -w / 2, 0, w / 2, h, 0.03, { ...LIGHT, w, h, sashes: n as 2, transom: bar[0] / h, frame: '#a39681', fw: 0.05 }, 0.5)
    return { part, ring }
  }
  for (let i = 0; i < n; i++)
    for (const up of [false, true]) {
      const u0 = -w / 2 + i * (l + M),
        u1 = u0 + l,
        [v0, v1] = up ? [bar[1], h] : [0, bar[0]],
        deep = up ? 0.15 : 0.24,
        s = 0.024,
        a: V2[] = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], // prettier-ignore
        b: V2[] = [[u0 + s, v0 + 0.03], [u1 - s, v0 + 0.03], [u1 - s, v1 - s], [u0 + s, v1 - s]] // prettier-ignore
      m.paint(MULLION)
      a.forEach((q, k) => {
        const j = (k + 1) % 4
        m.face([F.at(...q, 0), F.at(...a[j], 0), F.at(...b[j], -deep), F.at(...b[k], -deep)])
      })
      part.panes.add(F, b[0][0], b[0][1], b[2][0], b[2][1], -deep, up ? LIGHT : SASH, r())
      // the net of lead: thinner than any bar the game can draw, so real strips
      const e = up ? 0.008 : 0.045,
        c = up ? 7 : 6,
        [x0, y0, x1, y1] = [b[0][0] + e, b[0][1] + e, b[2][0] - e, b[2][1] - e]
      m.paint(LEAD)
      for (let k = 1; k < c; k++) {
        const [x, y] = [x0 + ((x1 - x0) * k) / c, y0 + ((y1 - y0) * k) / c]
        F.panel(m, x - 0.0045, y0, x + 0.0045, y1, -deep + 0.008)
        F.panel(m, x0, y - 0.0045, x1, y + 0.0045, -deep + 0.01)
      }
      if (up) F.panel(m, u0, bar[0], u1, bar[1], 0, MULLION)
    }
  for (let i = 1; i < n; i++) F.panel(m, -w / 2 + i * l + (i - 1) * M, 0, -w / 2 + i * (l + M), h, 0, MULLION)
  // stones of uneven length round the opening, almost level with the bricks
  const lay = (u0: number, v0: number, u1: number, v1: number) => F.panel(m, u0, v0, u1, v1, 0.009, { ...STONE, k: r.range(0.93, 1.05) })
  for (const s of [0, 1] as const) {
    let long = r.chance(0.5)
    for (let v = 0; v < h - 0.01; long = !long) {
      let e = v + r.range(0.24, 0.5)
      if (h - e < 0.2) e = h
      const reach = side[s] < 0.18 ? side[s] : long ? r.range(0.72, 1) * side[s] : r.range(0.1, 0.15)
      s ? lay(w / 2, v, w / 2 + reach, e) : lay(-w / 2 - reach, v, -w / 2, e)
      v = e
    }
  }
  lay(-w / 2 - Math.min(0.2, side[0]), h, w / 2 + Math.min(0.17, side[1]), h + 0.13)
  lay(-w / 2 - Math.min(0.12, side[0]), -0.13, w / 2 + Math.min(0.13, side[1]), 0)
  return { part, ring }
}

/** Flat arch of standing bricks in the wall over a window: `w` wide and `rise` high at its lower edge, bricks `h` long. */
export function reliefArch(m: Mesh, u: number, v: number, w: number, rise: number, h: number, seed: number, n = 15, f: Face = F) {
  const R = (w * w) / 8 / rise + rise / 2,
    c = v + rise - R,
    a = Math.asin(w / 2 / R),
    at = (t: number, k: number): V2 => [u + Math.sin(t) * (R + k), c + Math.cos(t) * (R + k)],
    r = random(`bogen${seed}`)
  for (let i = 0; i < 5; i++) {
    const [s, e] = [-a + (2 * a * i) / 5, -a + (2 * a * (i + 1)) / 5]
    flat(m, [at(s, -0.01), at(e, -0.01), at(e, h), at(s, h)], 0.004, MORTAR, undefined, f)
  }
  for (let i = 0; i < n; i++) {
    const t = (k: number) => -a + (2 * a * (i + k)) / n
    flat(
      m,
      [at(t(0.11), 0), at(t(0.89), 0), at(t(0.9), h), at(t(0.1), h)],
      0.011,
      { mat: 'plaster', tint: r.pick(REDS), k: r.range(0.9, 1.08) },
      undefined,
      f,
    )
  }
}
/** Stones of a pointed arch, no two of the same length, and the underside of the arch through the wall. */
export function voussoirs(m: Mesh, a: Arch, t: number, seed: number, n = 11) {
  const l = lineOf(a, 2 * n + 2),
    off = mitres(l, false),
    r = random(`arch${seed}`)
  let [k, w] = [1, 0.33]
  for (let i = 0; i + 1 < l.length; i++) {
    if (i % 2 === 0) [k, w] = [r.range(0.9, 1.05), i < 2 || i > l.length - 4 ? 0.33 : r.range(0.27, 0.4)]
    const at = (j: number, by: number): V2 => [l[j][0] - off[j][0] * by, l[j][1] - off[j][1] * by],
      p = { ...STONE, k }
    m.face([F.at(...l[i], 0.012), F.at(...l[i + 1], 0.012), F.at(...at(i + 1, w), 0.012), F.at(...at(i, w), 0.012)], p)
    m.face([F.at(...l[i], 0.012), F.at(...l[i], -t), F.at(...l[i + 1], -t), F.at(...l[i + 1], 0.012)])
  }
}
/** Stones on the corner of the house, long and short in turn; the flank beside it has them the other way round. */
export function cornerStones(
  m: Mesh,
  f: Face,
  u: number,
  side: -1 | 1,
  v0: number,
  v1: number,
  odd: number,
  seed: number,
  long = 0.5,
  short = 0.29,
) {
  const n = Math.round((v1 - v0) / 0.37),
    r = random(`ecke${seed}`)
  for (let i = 0; i < n; i++) {
    const w = (i + odd) % 2 ? long * r.range(0.86, 1.06) : short * r.range(0.9, 1.1),
      [a, b] = [v0 + ((v1 - v0) * i) / n, v0 + ((v1 - v0) * (i + 1)) / n]
    f.panel(m, side > 0 ? u : u - w, a, side > 0 ? u + w : u, b, 0.01, { ...STONE, k: r.range(0.92, 1.05) })
  }
}

// ---- iron ------------------------------------------------------------------------------------------------
/** Anchor: an iron bar with a scroll at each of its four ends. Origin in its middle. */
export function anchor(h: number, w = 0.27): Part {
  const out = new Part(),
    m = out.m
  F.block(m, -0.022, -h / 2 + 0.05, 0.022, h / 2 - 0.05, 0.02, 0.05, IRON)
  F.block(m, -0.045, -0.045, 0.045, 0.045, 0.02, 0.06)
  const R = Math.min(w / 4, h / 6)
  for (const s of [-1, 1])
    for (const e of [-1, 1]) {
      const c: V2 = [s * R * 1.05, e * (h / 2 - R)],
        at = (i: number, k: number): V2 => {
          const t = Math.PI - i * 0.92,
            q = R * (1.06 - i * 0.085) - k * 0.031
          return [c[0] + s * Math.cos(t) * q, c[1] + e * Math.sin(t) * q]
        }
      for (let i = 0; i < 6; i++) flat(m, [at(i, 0), at(i + 1, 0), at(i + 1, 1), at(i, 1)], 0.04)
    }
  return out
}
/** Weather vane: a pole with scrolls and a gilded pennant. Origin: where it leaves the ball. */
export function vane(): Part {
  const out = new Part(),
    m = out.m,
    gilt: Paint = { mat: 'metal', tint: '#a88a4c' }
  tube(
    m,
    [
      [0, 0, 0],
      [0, 0, 2.02],
    ],
    0.017,
    5,
    IRON,
  )
  const f = new Face([0, 0, 0], [0, -1, 0]),
    b = new Face([0, 0, 0], [0, 1, 0])
  for (const g of [f, b]) {
    for (const s of [-1, 1])
      for (const e of [-1, 1]) {
        const at = (i: number, k: number): V2 => {
          const t = Math.PI - i * 0.95,
            q = 0.105 * (1 - i * 0.08) - k * 0.024
          return [s * (0.11 + Math.cos(t) * q), 0.6 + e * (0.12 + Math.sin(t) * q)]
        }
        for (let i = 0; i < 6; i++) flat(m, [at(i, 0), at(i + 1, 0), at(i + 1, 1), at(i, 1)], 0.01, IRON, undefined, g)
      }
    const s = g === f ? 1 : -1
    flat(m, [[0, 1.2], [s * 0.52, 1.17], [s * 0.52, 1.52], [0, 1.55]], 0.006, gilt, undefined, g) // prettier-ignore
    for (const v of [1.18, 1.29, 1.4]) flat(m, [[s * 0.52, v], [s * 0.86, v + 0.01], [s * 0.52, v + 0.1]], 0.006, gilt, undefined, g) // prettier-ignore
    flat(m, [[-0.11, 1.98], [-0.03, 1.9], [0.03, 1.9], [0.11, 1.98], [0.03, 2.02], [0, 2.2], [-0.03, 2.02]], 0.004, IRON, undefined, g) // prettier-ignore
  }
  return out
}

// ---- stone -----------------------------------------------------------------------------------------------
/** Round pier on a rough square slab, with a ring and square slabs as its head. Origin: its middle on the pavement. */
export function pierOf(spring: number, fine: boolean, seed: number): Part {
  const out = new Part(),
    m = out.m,
    r = 0.31,
    c: V3 = [0, 0, 0],
    k = random(`pfeiler${seed}`),
    p: Paint = { ...STONE, k: k.range(0.96, 1.03) },
    slab = (w: number, z0: number, z1: number, q: Paint = p) => box(m, [0, 0, z0], w, w, z1 - z0, 0, q, true)
  box(out.hit, [0, 0, -0.25], 2 * r, 2 * r, spring + 0.25, 0, 'plain')
  if (!fine) {
    box(m, [0, 0, -0.25], 2 * r, 2 * r, spring + 0.25, 0, p)
    return out
  }
  box(m, [0, 0, -0.25], 0.78, 0.76, 0.59, 0, { mat: 'rustic', tint: '#a99c84' })
  lathe(m, c, [[r + 0.075, 0.34], [r + 0.085, 0.4], [r + 0.05, 0.46], [r + 0.005, 0.5]], 18, p) // prettier-ignore
  lathe(m, c, [[r, 0.5], [r - 0.004, 1.2], [r - 0.01, 2.16]], 14, p) // prettier-ignore
  lathe(m, c, [[r - 0.01, 2.15], [r + 0.03, 2.17], [r + 0.035, 2.21], [r - 0.01, 2.25]], 14, p) // prettier-ignore
  slab(0.64, 2.24, 2.36)
  slab(0.7, 2.36, 2.43)
  slab(0.76, 2.43, spring - 0.09)
  slab(0.82, spring - 0.09, spring, MULLION)
  return out
}
/** Pilaster with a sunk panel. */
export function pilaster(m: Mesh, f: Face, u0: number, u1: number, v0: number, v1: number, d = 0.05, p: Paint = STONE) {
  const [a, b, c, e] = [u0 + 0.065, u1 - 0.065, v0 + 0.09, v1 - 0.09],
    s = d - 0.03,
    hole: V2[] = [[a, c], [b, c], [b, e], [a, e]] // prettier-ignore
  m.face([f.at(u0, v0, d), f.at(u1, v0, d), f.at(u1, v1, d), f.at(u0, v1, d)], p, [hole.map(q => f.at(q[0], q[1], d))])
  hole.forEach((q, i) => {
    const j = hole[(i + 1) % 4]
    m.face([f.at(...q, d), f.at(...j, d), f.at(...j, s), f.at(...q, s)])
  })
  f.panel(m, a, c, b, e, s, p)
  m.face([f.at(u0, v0, 0), f.at(u0, v0, d), f.at(u0, v1, d), f.at(u0, v1, 0)])
  m.face([f.at(u1, v0, d), f.at(u1, v0, 0), f.at(u1, v1, 0), f.at(u1, v1, d)])
}
/** Fluted console under the main cornice. Origin: middle of its lower edge. `h` is its height. */
export function consoleOf(w: number, h: number): Part {
  const out = new Part(),
    m = out.m,
    p = MULLION,
    [a, b, t] = [w / 2 - 0.045, w / 2, h - 0.1],
    [d0, d1] = [0.05, 0.13]
  m.paint(p)
  m.face([F.at(-a, 0, d0), F.at(a, 0, d0), F.at(b, t, d1), F.at(-b, t, d1)])
  m.face([F.at(-a, 0, 0), F.at(-a, 0, d0), F.at(-b, t, d1), F.at(-b, t, 0)])
  m.face([F.at(a, 0, d0), F.at(a, 0, 0), F.at(b, t, 0), F.at(b, t, d1)])
  m.face([F.at(-a, 0, 0), F.at(a, 0, 0), F.at(a, 0, d0), F.at(-a, 0, d0)])
  F.block(m, -w / 2 - 0.02, t, w / 2 + 0.02, h, 0, 0.155)
  // the flutes: hollows, dark where the stone hangs over them
  for (const k of [-1, 0, 1]) {
    const u = k * 0.085,
      at = (x: number, v: number) => F.at(u + x, v, d0 + ((d1 - d0) * v) / t + 0.004),
      dark = (q: V3) => (q[2] > t * 0.6 ? 0.5 : 0.78)
    m.face([at(-0.02, 0.1), at(0, 0.075), at(0.02, 0.1), at(0.026, t - 0.05), at(-0.026, t - 0.05)], p, [], dark)
  }
  return out
}
/** Profiles, from below: [out of the wall, up]. The upper edge lies at 0; it runs back over the wall above, which stands a little further in. */
export const STRING: V2[] = [[0, -0.27], [0.035, -0.25], [0.06, -0.15], [0.11, -0.11], [0.115, -0.03], [-0.06, 0.02]], // prettier-ignore
  CORNICE: V2[] = [[0, -0.27], [0.05, -0.25], [0.09, -0.16], [0.17, -0.11], [0.18, -0.02], [-0.06, 0.02]], // prettier-ignore
  SMALL: V2[] = [[0, -0.18], [0.04, -0.15], [0.09, -0.08], [0.1, -0.02], [-0.05, 0.01]] // prettier-ignore
/** A string that goes round the corners of a wall `T` thick and steps forward `by` over every pilaster in `at`. */
export function string(
  m: Mesh,
  u0: number,
  u1: number,
  v: number,
  profile: V2[],
  at: readonly V2[],
  by: number,
  T: number,
  y = 0,
  p: Paint = GREY,
) {
  const l: V2[] = [[u0, y + T], [u0, y]] // prettier-ignore
  for (const [a, b] of at) {
    if (a > u0 + 0.02) l.push([a, y], [a, y - by])
    else {
      l[0] = [u0 - by * 0.6, y + T]
      l[1] = [u0 - by * 0.6, y - by]
    }
    if (b < u1 - 0.02) l.push([b, y - by], [b, y])
    else l.push([u1 + by * 0.6, y - by], [u1 + by * 0.6, y + T])
  }
  if (!at.length || at[at.length - 1][1] < u1 - 0.02) l.push([u1, y], [u1, y + T])
  sweep(m, l, profile, v, p, false, false)
}
/** Half-round shell on a low plinth: a rim, and inside it eight hollow leaves round a knob. Three balls stand on it. Origin: middle of its lower edge, `T` is the thickness of the stone. */
export function shell(R: number, T: number, fine: boolean, tip = true): Part {
  const out = new Part(),
    m = out.m,
    H = 0.1,
    n = fine ? 14 : 6,
    at = (i: number, r: number, d: number) => F.at(-Math.cos((i / n) * Math.PI) * r, H + Math.sin((i / n) * Math.PI) * r, d),
    all = Array.from({ length: n + 1 }, (_, i) => n - i),
    steps: V2[] = [[R, -T], [R, 0.03], [R - 0.035, 0.085], [R - 0.13, 0.085], [R - 0.17, 0.02]] // prettier-ignore
  m.paint(GREY)
  if (!fine) {
    m.face([F.at(-R, 0, 0), F.at(R, 0, 0), ...all.map(i => at(i, R, 0))])
    return out
  }
  F.block(m, -R, 0, R, H, -T, 0.05)
  for (let k = 0; k + 1 < steps.length; k++) {
    const [[r0, d0], [r1, d1]] = [steps[k], steps[k + 1]]
    for (let i = 0; i < n; i++) m.face([at(i, r0, d0), at(i, r1, d1), at(i + 1, r1, d1), at(i + 1, r0, d0)])
  }
  const [r, d] = steps[steps.length - 1]
  m.face(all.map(i => at(i, r, d)))
  m.face(all.map(i => at(n - i, R, -T)))
  const q = r * 0.93
  for (let i = 0; i < 8; i++) {
    const t = ((i + 0.5) / 8) * Math.PI,
      w = q * 0.3,
      c = (along: number, across: number): V2 => [
        -Math.cos(t) * along * q - Math.sin(t) * across * w,
        H + Math.sin(t) * along * q - Math.cos(t) * across * w,
      ]
    flat(m, [c(0.15, 0), c(0.6, -0.36), c(0.84, -0.5), c(0.97, -0.3), c(0.97, 0.3), c(0.84, 0.5), c(0.6, 0.36)], d + 0.006, DARK, p => (Math.hypot(p[0], p[2] - H) > q * 0.7 ? 0.62 : 0.92)) // prettier-ignore
  }
  m.paint(GREY)
  for (let i = 0; i < 5; i++) {
    const k = (j: number, d: number) => F.at(-Math.cos((j / 5) * Math.PI) * 0.1, H + Math.sin((j / 5) * Math.PI) * 0.1, d)
    m.face([k(i, 0.07), F.at(0, H, 0.07), k(i + 1, 0.07)])
    m.face([k(i, 0.02), k(i, 0.07), k(i + 1, 0.07), k(i + 1, 0.02)])
  }
  const ball = ballOf()
  for (const a of [0.735, Math.PI - 0.735, ...(tip ? [Math.PI / 2] : [])])
    out.put(ball, F.at(Math.cos(a) * (R + 0.175), H + Math.sin(a) * (R + 0.175), -T / 2))
  return out
}
/** Stone ball, 38 cm across, with moss on its upper half. Origin in its middle. */
export function ballOf(): Part {
  const out = new Part(),
    l = Array.from({ length: 6 }, (_, i): V2 => [
      Math.max(0.001, 0.19 * Math.cos((i / 5 - 0.5) * Math.PI)),
      0.19 * Math.sin((i / 5 - 0.5) * Math.PI),
    ])
  lathe(out.m, [0, 0, 0], l, 10, { mat: 'plaster', tint: '#7b7460' })
  return out
}
/** Scroll that leans against the foot of the gable at its outer ends. `side` −1 leans to the left. */
export function scrollOf(side: -1 | 1): Part {
  const out = new Part(),
    m = out.m,
    l: V2[] = [[0, 0], [0.36, 0], [0.4, 0.1], [0.34, 0.2], [0.22, 0.24], [0.13, 0.34], [0.09, 0.5], [0, 0.6]] // prettier-ignore
  for (const [d, s] of [[0.06, 1], [-0.34, -1]] as const) flat(m, l.map((q): V2 => [side * q[0] * s, q[1]]), d * s, GREY, undefined, s > 0 ? F : new Face([0, 0, 0], [0, 1, 0])) // prettier-ignore
  for (let i = 1; i + 1 < l.length; i++) {
    const [a, b] = [l[i], l[i + 1]],
      q = [F.at(side * a[0], a[1], 0.06), F.at(side * a[0], a[1], -0.34), F.at(side * b[0], b[1], -0.34), F.at(side * b[0], b[1], 0.06)]
    m.face(side > 0 ? q : q.reverse())
  }
  return out
}
