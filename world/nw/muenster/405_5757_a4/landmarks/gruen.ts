// What grows along Frauenstraße and is no bed of the kit: the hornbeam at the corner of Krummer Timpen, young trees in boxes of weathered
// boards, clipped plants in tubs, the hedge and the hydrangea before no. 41. No plant is a smooth body here: leaves stand off all over it.
import { lump } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import { cross, dot, unit, type Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random, tube } from '../../../../../kit/shapes.ts'
import { frond } from './fronts.ts'
import { road } from './kerbs.ts'

/** Between the leaves of an evergreen it is almost black. */
const DARK = '#26331a'

type Random = ReturnType<typeof random>
/** A place on a body and the way the body looks there; nothing where another part of it lies over the place. */
export type Skin = (q: Random) => readonly [V3, V3] | undefined

/** `n` small leaves all over a body. They stand off from it and never the same way twice, so that its outline is no clean line any more. Each
 *  is folded along its middle; one side is enough, for the body behind them is closed. */
export function leafage(m: Mesh, n: number, skin: Skin, size: readonly [number, number], tints: readonly string[], q: Random, slim = 0.3) {
  for (let i = 0; i < n; i++) {
    const s = skin(q)
    if (!s) continue
    const [o, g] = s,
      l = q.range(...size),
      r: V3 = [q.range(-1, 1), q.range(-1, 1), q.range(-0.7, 1.1)],
      // along the body and a little out of it
      lift = q.range(0.1, 0.85) - dot(r, g),
      d = unit([r[0] + lift * g[0], r[1] + lift * g[1], r[2] + lift * g[2]]),
      w = unit(cross(d, [g[0] + q.range(-0.6, 0.6), g[1] + q.range(-0.6, 0.6), g[2] + q.range(-0.4, 0.8)])),
      f = cross(w, d)
    if (dot(f, g) < 0.05) continue
    m.paint({ mat: 'forest', tint: q.pick(tints), k: q.range(0.8, 1.22) })
    const v = (along: number, across: number) => {
        const p = [0, 1, 2].map(k => o[k] + (d[k] * along + w[k] * across) * l),
          e = unit([0, 1, 2].map(k => f[k] + g[k] * 0.45 + w[k] * across * 1.5) as unknown as V3)
        return m.vert(p[0], p[1], p[2], ...e, p[0] + p[2], p[1] + p[2])
      },
      [foot, right, tip, left] = [v(-0.1, 0), v(0.38, slim), v(0.9, 0), v(0.38, -slim)]
    m.tri(foot, right, tip)
    m.tri(foot, tip, left)
  }
}
/** All over a ball that is `flat` times as high as wide, as `lump` makes it. */
const onBall =
  (at: V3, r: number, flat: number, from = -0.25): Skin =>
  q => {
    const z = q.range(from, 1),
      a = q.range(0, 6.2832),
      c = Math.sqrt(1 - z * z),
      n: V3 = [Math.cos(a) * c, Math.sin(a) * c, z]
    return [[at[0] + n[0] * r, at[1] + n[1] * r, at[2] + n[2] * r * flat], n]
  }

/** A clipped evergreen in a round tub of dark stone, broadest near its foot and blunt at the top: `w` wide, `h` high without the tub. */
export function tub(
  w: number,
  h: number,
  pot: { r: number; h: number; p: Paint },
  tints: readonly string[],
  fine: boolean,
  seed: string,
): Part {
  const out = new Part(),
    m = out.m,
    q = random(seed),
    foot = pot.h - 0.05,
    reach = (k: number) => (w / 2) * Math.min(1, 0.62 + k * 2.4) * Math.max(0, 1 - Math.max(0, (k - 0.16) / 0.84) ** 1.65) ** 0.62,
    steps = fine ? [0, 0.08, 0.16, 0.35, 0.55, 0.75, 0.9, 1] : [0, 0.16, 0.6, 1]
  lathe(
    m,
    [0, 0, 0],
    [
      [pot.r * 0.74, 0],
      [pot.r * 0.9, pot.h * 0.45],
      [pot.r, pot.h],
      [pot.r - 0.035, pot.h],
      [pot.r - 0.05, pot.h - 0.05],
    ],
    fine ? 18 : 6,
    pot.p,
  )
  lathe(
    m,
    [0, 0, pot.h - 0.05],
    [
      [pot.r - 0.04, 0],
      [0, 0.02],
    ],
    fine ? 12 : 6,
    { mat: 'soil', tint: '#4a3d30' },
  )
  out.hit.solid = true
  box(out.hit, [0, 0, 0], pot.r * 1.6, pot.r * 1.6, pot.h + h * 0.8, 0, 'plain')
  lathe(
    m,
    [0, 0, foot],
    steps.map((k): V2 => [reach(k) * (fine ? 0.86 : 1), h * k * (fine ? 0.96 : 1)]),
    fine ? 11 : 6,
    fine ? { mat: 'forest', tint: DARK } : { mat: 'foliage', tint: tints[0] },
  )
  if (!fine) return out
  leafage(
    m,
    Math.round(w * h * 3400),
    r => {
      const k = r() ** 1.25 * 0.985,
        a = r.range(0, 6.2832),
        [r0, r1] = [reach(k), reach(Math.min(1, k + 0.02))],
        n = unit([Math.cos(a) * 0.02 * h, Math.sin(a) * 0.02 * h, r0 - r1]),
        e = r0 * r.range(0.9, 1.05)
      return [[Math.cos(a) * e, Math.sin(a) * e, foot + h * k], n]
    },
    [0.032, 0.062],
    tints,
    q,
    0.25,
  )
  return out
}

/** A clipped hedge from `a` to `b`, with rounded shoulders and a skin of small leaves that is never quite even. */
export function hedge(a: V2, b: V2, w: number, h: number, tints: readonly string[], fine: boolean, seed: string): Part {
  const out = new Part(),
    m = out.m,
    q = random(seed),
    [A, B, C] = [Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, w / 2, h / 2],
    t = Math.atan2(b[1] - a[1], b[0] - a[0]),
    [c, s] = [Math.cos(t), Math.sin(t)],
    mid: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
    P = 6,
    /** On its skin: `e` 1 along the hedge and 0 in the middle of an end, y and z anywhere on the rim of its section. */
    on = (x: number, e: number, y: number, z: number, off: number): readonly [V3, V3] => {
      const k = (Math.abs(y / B) ** P + Math.abs(z / C) ** P) ** (-1 / P) * e,
        [Y, Z] = [y * k, z * k],
        n = unit([
          (Math.sign(x) * Math.abs(x / A) ** 11) / 0.12,
          (Math.sign(Y) * Math.abs(Y / B) ** (P - 1)) / B,
          (Math.sign(Z) * Math.abs(Z / C) ** (P - 1)) / C,
        ]),
        d = off + 0.022 * Math.sin(x * 5.3 + z * 4 + 1) + 0.018 * Math.sin(x * 11 - y * 9),
        p: V3 = [x + n[0] * d, Y + n[1] * d, C + Z + n[2] * d]
      return [
        [mid[0] + p[0] * c - p[1] * s, mid[1] + p[0] * s + p[1] * c, p[2]],
        [n[0] * c - n[1] * s, n[0] * s + n[1] * c, n[2]],
      ]
    },
    ROWS = fine ? 13 : 4,
    COLS = fine ? 17 : 9
  m.paint(fine ? { mat: 'forest', tint: DARK } : { mat: 'foliage', tint: tints[0] })
  m.sheet(ROWS, COLS, (i, j) => {
    const g = -Math.PI / 2 + (Math.PI * i) / (ROWS - 1),
      f = (j / (COLS - 1)) * 6.2832,
      x = A * Math.sign(Math.sin(g)) * Math.abs(Math.sin(g)) ** 0.7,
      e = i && i < ROWS - 1 ? Math.max(0.02, 1 - Math.abs(x / A) ** 12) ** 0.16 : 0.01
    const [p, n] = on(x, e, Math.cos(f) * B, Math.sin(f) * C, fine ? -0.03 : 0)
    return { p, n, u: x + Math.cos(f) * 0.4, v: Math.sin(f) * C }
  })
  out.hit.solid = true
  box(out.hit, [...mid, 0], A * 2, w, h, t, 'plain')
  if (!fine) return out
  leafage(
    m,
    Math.round((4 * A * (B + 2 * C) + 8 * B * C) * 520),
    r => {
      const end = r.chance(0.2),
        x = end ? A * r.pick([-1, 1]) * r.range(0.985, 1) : r.range(-A, A) * 0.985,
        e = end ? Math.sqrt(r()) : Math.max(0.02, 1 - Math.abs(x / A) ** 12) ** 0.16,
        u = r.range(-B - 2 * C, B + 2 * C)
      // over the top and down both sides
      return on(x, e, Math.max(-B, Math.min(B, u)), Math.abs(u) < B ? C : C - (Math.abs(u) - B), r.range(-0.03, 0.03))
    },
    [0.042, 0.078],
    tints,
    q,
  )
  return out
}

/** A hydrangea in flower: broad leaves, and all over it heads of pale pink that are made of many small flowers. */
export function hydrangea(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    q = random('hydrangea'),
    LOBES: readonly [number, number, number, number][] = [
      [0, 0, 0.66, 0.8],
      [-0.42, 0.6, 0.56, 0.62],
      [0.36, -0.58, 0.56, 0.64],
      [0.05, 0.22, 1.06, 0.5],
      [0.48, 0.24, 0.5, 0.56],
    ],
    /** Anywhere on it that no other lobe covers, `off` metres above its leaves. */
    skin =
      (off: number, from: number): Skin =>
      r => {
        const l = r.pick(LOBES),
          [[x, y, z], n] = onBall([l[0], l[1], l[2]], l[3] + off, 0.88, from)(r)!
        return LOBES.some(o => o !== l && Math.hypot(x - o[0], y - o[1], (z - o[2]) / 0.88) < (o[3] + off) * 0.95) || z < 0.05
          ? undefined
          : [[x, y, z], n]
      }
  for (const [x, y, z, r] of LOBES)
    lump(
      m,
      [x, y, z],
      r * (fine ? 0.9 : 1),
      fine ? { mat: 'forest', tint: DARK } : { mat: 'foliage', tint: '#4a6832' },
      0.88,
      7,
      fine ? 9 : 5,
    )
  out.hit.solid = true
  box(out.hit, [0, 0, 0], 1.5, 1.9, 1.3, 0.44, 'plain')
  if (!fine) return out
  leafage(m, 1500, skin(0, -0.75), [0.1, 0.19], ['#48652d', '#557237', '#3d5826', '#627f42'], q, 0.34)
  const HEADS = ['#b793a0', '#c6aab1', '#c9b6b6', '#c4b9ae', '#ab8593', '#bfa7ad']
  for (let i = 0; i < 230; i++) {
    const s = skin(0.035, -0.35)(q)
    if (!s) continue
    const r = q.range(0.055, 0.095),
      tint = q.pick(HEADS)
    lump(m, s[0], r * 0.86, { mat: 'plain', tint, k: 0.74 }, 0.75, i, 5)
    for (let k = 0; k < 15; k++) {
      // four petals each, lying on the head
      const [o, n] = onBall(s[0], r, 0.78, -0.3)(q)!,
        a = unit(cross(n, [q.range(-1, 1), q.range(-1, 1), 0.3])),
        b = cross(n, a),
        e = q.range(0.016, 0.024)
      m.paint({ mat: 'plain', tint, k: q.range(0.85, 1.2) })
      const at = (x: number, y: number) =>
          m.vert(o[0] + (a[0] * x + b[0] * y) * e, o[1] + (a[1] * x + b[1] * y) * e, o[2] + (a[2] * x + b[2] * y) * e, ...n, x, y),
        [p0, p1, p2, p3] = [at(-1, -0.2), at(0.2, -1), at(1, 0.2), at(-0.2, 1)]
      m.tri(p0, p1, p2)
      m.tri(p0, p2, p3)
    }
  }
  return out
}

const BOARD = '#81786b'
/** Weathered boards around earth, plates of red and white where cars pass. */
export function planter(w: number, d: number, h: number, fine: boolean, seed: string): Part {
  const out = new Part(),
    m = out.m,
    q = random(seed)
  out.hit.solid = true
  box(out.hit, [0, 0, 0], w, d, h, 0, 'plain')
  if (!fine) {
    box(m, [0, 0, 0], w, d, h, 0, { mat: 'wood', tint: BOARD })
    return out
  }
  box(m, [0, 0, 0], w - 0.1, d - 0.1, h - 0.1, 0, { mat: 'soil', tint: '#4a3d30' })
  for (const [n, o, L] of [
    [[0, -1, 0], [0, -d / 2, 0], w],
    [[0, 1, 0], [0, d / 2, 0], w],
    [[-1, 0, 0], [-w / 2, 0, 0], d],
    [[1, 0, 0], [w / 2, 0, 0], d],
  ] as [V3, V3, number][]) {
    const f = new Face(o, n),
      c = Math.round(L / 0.145)
    for (let i = 0; i < c; i++) {
      const u = -L / 2 + (L * i) / c
      f.block(m, u + 0.004, 0.09 + q.range(-0.006, 0.006), u + L / c - 0.004, h - 0.04, -0.03, q.range(-0.003, 0.004), {
        mat: 'wood',
        tint: BOARD,
        k: q.range(0.78, 1.12),
        turn: true,
      })
    }
    f.block(m, -L / 2 - 0.02, h - 0.045, L / 2 + 0.02, h, -0.12, 0.025, { mat: 'wood', tint: BOARD, k: q.range(0.9, 1.05) })
    f.block(m, -L / 2 + 0.05, 0, L / 2 - 0.05, 0.09, -0.08, -0.04, { mat: 'wood', tint: '#4b443b' })
  }
  // low evergreens, some of them clipped, all of them grown into each other
  for (let i = 0; i < 8; i++) {
    const at: V3 = [q.range(-0.34, 0.34) * w, (-0.36 + (0.72 * (i + 0.5)) / 8) * d, h - 0.03],
      r = q.range(0.11, 0.19)
    lump(m, at, r * 0.86, { mat: 'forest', tint: DARK }, 0.85, i + 2, 6)
    leafage(m, 95, onBall(at, r, 0.85), [0.035, 0.065], ['#4d612d', '#5a6f36', '#425628', '#66793e'], q)
  }
  return out
}

const UP: V3 = [0, -0.35, 0.937]

/** A young tree in a box, with feathered leaves that hang from the ends of its branches: `h` high, the crown from `from` up, `spread` wide to
 *  each side. `thick`: leaves on each branch. `lobed`: a plane or a maple, whose branches climb and whose leaves are broad and have three points. */
export function sapling(
  h: number,
  from: number,
  spread: number,
  thick: number,
  tints: readonly string[],
  fine: boolean,
  seed: string,
  lobed = false,
): Part {
  const out = new Part(),
    m = out.m,
    q = random(seed),
    bark: Paint = { mat: 'bark', tint: '#a8a196' },
    [lx, ly] = [q.range(-0.12, 0.12), q.range(-0.12, 0.12)],
    stem = (z: number): V3 => [lx * Math.sin((z / h) * 2.4), ly * Math.sin((z / h) * 2.1), z],
    // widest a little below the middle, closed at the top
    wide = (k: number) => spread * (0.4 + 0.62 * Math.sin(Math.min(1, k * 1.15 + 0.12) * Math.PI))
  tube(
    m,
    [0, 0.2, 0.42, 0.65, 0.85, 1].map(k => stem(0.6 + (h - 0.6) * k)),
    i => 0.045 - i * 0.0072,
    fine ? 8 : 3,
    bark,
  )
  if (!fine) {
    for (const [k, r] of [
      [0.22, 0.62],
      [0.55, 0.68],
      [0.85, 0.42],
    ])
      lump(m, stem(from + (h - from) * k), spread * r, { mat: 'foliage', tint: tints[0] }, 0.85, 3 + Math.round(k * 9), 6)
    return out
  }
  const n = Math.round((h - from) * 6.5)
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1),
      z = from - 0.25 + (h - from) * k,
      a = i * 2.4 + q.range(-0.4, 0.4),
      l = wide(k) * q.range(0.75, 1.08),
      o = stem(Math.min(z, h)),
      at = (t: number): V3 => [
        o[0] + Math.cos(a + t * 0.25) * l * t,
        o[1] + Math.sin(a + t * 0.25) * l * t,
        o[2] + l * (lobed ? 1.02 * t - 0.2 * t * t : 0.72 * t - 0.42 * t * t),
      ]
    tube(m, [at(0), at(0.35), at(0.7), at(1)], j => 0.014 - j * 0.0034, 4, bark)
    for (let j = 0; j < thick; j++) {
      const t = 0.28 + (0.76 * (j + q())) / thick,
        c = at(t),
        w = a + (j % 2 ? 1 : -1) * q.range(0.35, 1.5),
        e = lobed ? q.range(0.1, 0.17) : q.range(0.22, 0.4)
      // those near the stem lie in the shade of the others
      frond(
        m,
        [c[0], c[1], c[2] + q.range(-0.04, 0.03)],
        w,
        e,
        e * q.range(0.25, 0.95),
        { mat: 'forest', tint: q.pick(tints), k: q.range(0.85, 1.2) * (0.72 + 0.34 * t) },
        lobed ? 1 : 5,
        lobed ? 0.4 : 0.17,
        UP,
      )
    }
  }
  return out
}

/** A flat spray as hornbeams have them: broad leaves in two rows that meet at the twig and part at the rim, `l` long and `wide` to each side,
 *  one piece for each side of it. `n`: where both sides look for the light, for leaves are thin and shine through. */
function spray(m: Mesh, o: V3, a: number, l: number, wide: number, fall: number, tilt: number, p: Paint, n: V3) {
  const [c, s, ct, st] = [Math.cos(a), Math.sin(a), Math.cos(tilt), Math.sin(tilt)],
    PAIRS = 4
  m.paint(p)
  // The lower side comes first and lies 2 mm deeper. The light of the game (kit/columns.ts) looks for the next surface below one that faces up;
  // when both have the same height it takes the air down to the next spray for solid, and the crown throws green light on everything around.
  for (const up of [-1, 1]) {
    const at = (t: number, y: number) => {
        const pos = [
            o[0] + c * l * t - s * y * ct,
            o[1] + s * l * t + c * y * ct,
            o[2] + l * 0.1 * Math.sin(t * 3) - fall * t * t + y * st - Math.abs(y) * 0.22 - (up < 0 ? 0.002 : 0),
          ] as const,
          // where this side of the leaf really faces. It is lit as if it looked to n, as far as that does not turn it inside out:
          // the lower side gets its light from the side, for a leaf in the sun is bright from below too
          along = 0.3 * Math.cos(t * 3) - (2 * fall * t) / l,
          across = st - Math.sign(y) * 0.22,
          g = unit([up * (s * across - along * c * ct), up * (-along * s * ct - c * across), up * ct]),
          more = Math.max(0, 0.5 - n[0] * g[0] - n[1] * g[1] - n[2] * g[2]),
          k = unit([n[0] + more * g[0], n[1] + more * g[1], n[2] + more * g[2]])
        return m.vert(...pos, ...k, pos[0], pos[1])
      },
      tri = (i: number, j: number, k: number) => (up > 0 ? m.tri(i, j, k) : m.tri(i, k, j)),
      axis = Array.from({ length: PAIRS + 1 }, (_, i) => at(i / PAIRS, 0))
    for (const side of [-1, 1])
      for (let i = 0; i < PAIRS; i++) {
        const w = wide * (0.72 + 0.4 * Math.sin((0.2 + (0.75 * i) / PAIRS) * 3.1)) * side,
          belly = at((i + (side > 0 ? 0.02 : 0.16)) / PAIRS, w * 0.64),
          tip = at((i + (side > 0 ? 0.98 : 1.15)) / PAIRS, w)
        if (side < 0) {
          tri(axis[i], belly, tip)
          tri(axis[i], tip, axis[i + 1])
        } else {
          tri(axis[i], tip, belly)
          tri(axis[i], axis[i + 1], tip)
        }
      }
    const [left, right, end] = [at(1.1, wide * 0.3), at(1.1, -wide * 0.3), at(1.34, 0)]
    tri(axis[PAIRS], right, end)
    tri(axis[PAIRS], end, left)
  }
}

/** A grown street tree that was pruned high: the stem forks into steep limbs, the crown starts at `from` metres and is so full that one sees
 *  the limbs only from below. The kit's trees all begin much lower. `h` high, `wide` to each side. */
export function hornbeam(h: number, wide: number, from: number, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    q = random('hornbeam'),
    bark: Paint = { mat: 'bark-smooth', tint: '#5d5851' },
    TINTS = ['#6b8a38', '#7c9a40', '#5e7c33', '#8ba646', '#73923c']
  out.hit.solid = true
  box(out.hit, [0, 0, -0.2], 0.42, 0.42, 3, 0)
  tube(
    m,
    [
      [0, 0, -0.15],
      [0.01, 0, 0.35],
      [0.03, 0.02, 1.6],
      [0.05, 0.02, 3.1],
    ],
    i => [0.31, 0.235, 0.205, 0.185][i],
    fine ? 12 : 5,
    bark,
  )
  /** How far the crown reaches at this height: widest a little below its middle, closed at the top. */
  const reach = (z: number) => {
    const k = Math.max(0, Math.min(1, (z - from) / (h - from)))
    return wide * (0.5 + 0.5 * Math.sin(Math.min(1, k * 1.9 + 0.15) * 1.5708)) * Math.sqrt(1 - Math.max(0, (k - 0.5) / 0.5) ** 2 * 0.92)
  }
  if (!fine) {
    for (const [k, e] of [
      [0.24, 0.9],
      [0.58, 0.86],
      [0.86, 0.55],
    ])
      lump(m, [0, 0, from + (h - from) * k], wide * e, { mat: 'foliage', tint: TINTS[0] }, 0.72, 5 + Math.round(k * 9), 7)
    return out
  }
  const LIMBS = 9,
    heart = from + (h - from) * 0.42
  for (let i = 0; i < LIMBS; i++) {
    const a = i * 2.4 + q.range(-0.25, 0.25),
      lead = i === 0,
      z0 = lead ? 3 : 2.55 + i * 0.13,
      top = lead ? h - 0.35 : h - 1 - (i % 4) * 0.75,
      far = lead ? 0.35 : reach(top) * 0.62 + 0.35,
      limb = (t: number): V3 => [
        0.05 + Math.cos(a + t * 0.35) * far * t ** 1.15,
        0.02 + Math.sin(a + t * 0.35) * far * t ** 1.15,
        z0 + (top - z0) * (0.86 * t + 0.14 * t * t),
      ]
    tube(m, [0, 0.2, 0.42, 0.65, 0.85, 1].map(limb), j => 0.105 - j * 0.0185, 6, bark)
    const n = lead ? 12 : 10
    for (let j = 0; j < n; j++) {
      const t = 0.24 + (0.76 * (j + 0.5)) / n,
        o = limb(t)
      if (o[2] < from - 0.7) continue
      const w = (lead ? j * 2.4 : a + (j % 2 ? 1 : -1) * q.range(0.35, 1.45)) + q.range(-0.2, 0.2),
        already = o[0] * Math.cos(w) + o[1] * Math.sin(w),
        l = Math.max(0.7, reach(o[2] + 0.5) * q.range(0.82, 1.08) - already),
        twig = (k: number): V3 => [o[0] + Math.cos(w) * l * k, o[1] + Math.sin(w) * l * k, o[2] + l * (0.55 * k - 0.36 * k * k)],
        sprays = Math.max(6, Math.round(l * 5.4))
      tube(m, [twig(0), twig(0.5), twig(1)], k => 0.026 - k * 0.009, 4, bark)
      for (let k = 0; k < sprays; k++) {
        const u = 0.16 + (0.9 * (k + q())) / sprays,
          c = twig(u),
          e = q.range(0.4, 0.72),
          turn = w + (k % 2 ? 1 : -1) * q.range(0.15, 1.35),
          tip: V3 = [c[0] + Math.cos(turn) * e, c[1] + Math.sin(turn) * e, c[2]],
          outer = Math.min(1.1, Math.hypot(tip[0], tip[1], (tip[2] - heart) * 0.75) / Math.max(1, reach(tip[2]))),
          g = unit([tip[0] * 0.5, tip[1] * 0.5, (tip[2] - heart) * 0.45 + 1.5])
        spray(
          m,
          [c[0], c[1], c[2] + q.range(-0.07, 0.07)],
          turn,
          e,
          e * q.range(0.34, 0.46),
          e * q.range(0.05, 0.6),
          q.range(-0.55, 0.55),
          // the deeper in the crown, the darker
          { mat: 'forest', tint: q.pick(TINTS), k: q.range(0.86, 1.14) * (0.34 + 0.72 * outer * outer) },
          g,
        )
      }
    }
  }
  return out
}

/** The boxes along the street and the young trees in them, in the block's own axes. */
export function plants(fine: boolean): Part {
  const all = new Part()
  for (const [seed, w, d, h, x, y, turn] of [
    ['west', 1.1, 1.4, 0.82, 110.42, 127.4, 0],
    ['east', 1.05, 1.5, 0.82, 122.2, 126.45, 0],
    ['third', 1, 1.45, 0.8, 126, 125.65, -0.12],
    ['fourth', 1.35, 1.5, 0.82, 239.75, 136.5, 0.41],
    ['fifth', 1.3, 1.35, 0.82, 249, 140.95, 0.41],
  ] as const)
    all.put(planter(w, d, h, fine, seed), [x, y, road(x, y)], turn)
  // what stands in them turns yellow long before the hornbeam does
  all.put(sapling(7, 4.1, 1.35, 26, ['#a9b045', '#bdb84a', '#95a23c', '#8b9a3e'], fine, 'yellow'), [110.45, 127.45, road(110.42, 127.4)])
  all.put(sapling(6.8, 3.5, 1.15, 13, ['#bf9f3f', '#a9a243', '#c98f3a', '#8f9440'], fine, 'orange'), [122.3, 126.43, road(122.2, 126.45)])
  all.put(sapling(8.2, 3, 1.4, 21, ['#c0c160', '#cdc76a', '#aab354', '#b9ad5a'], fine, 'church'), [239.8, 136.5, road(239.75, 136.5)])
  all.put(sapling(7.4, 2.9, 1.3, 19, ['#b9bb5c', '#a9ad4c', '#c4b75c', '#93a246'], fine, 'fifth'), [249.05, 140.95, road(249, 140.95)])
  return all
}
