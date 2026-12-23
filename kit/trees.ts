// Grows trees. Trunk and limbs are real geometry, foliage is a cloud of twig cards whose shading follows the crown.
// Models are built at a nominal size and stretched to each surveyed tree's height and crown radius.
import { Mesh, type Paint, type V3 } from './mesh.ts'
import { random, tube, type Random } from './shapes.ts'
import { SPECIES, type Species } from './species.ts'

export type Leaves = { pos: Float32Array; nor: Int8Array; uv: Float32Array; tone: Uint8Array; idx: Uint32Array }
export type TreeModel = { wood: Mesh; leaves: Leaves; h: number; r: number }
type Habit = {
  h: number
  r: number
  /** Height where the crown starts, share of the total. */ bole: number
  /** Crown outline: radius share at height t (0 crown base, 1 top). */ shape: (t: number) => number
  bark: Paint
  limbs: number
  rise: number
  cards: number
  size: number
  tint: string
  trunk: number
  droop?: number
  loose?: number
  tiers?: number
}
const dome =
  (peak: number, top = 0.55) =>
  (t: number) =>
    t < peak ? 0.62 + 0.38 * Math.sin(((t / peak) * Math.PI) / 2) : Math.pow(Math.max(0, 1 - ((t - peak) / (1 - peak)) ** 2), top)
/** Branches inside the crown get little light. */
const shaded = (p: Paint): Paint => (typeof p === 'string' ? { mat: p, k: 0.5 } : { ...p, k: (p.k ?? 1) * 0.5 })
const BARK: Paint = { mat: 'bark', tint: '#6a5d4e' }
export const HABITS: Record<Species, Habit> = {
  lime: {
    h: 15,
    r: 4.6,
    bole: 0.17,
    shape: dome(0.32, 0.62),
    bark: { mat: 'bark', tint: '#625849' },
    limbs: 15,
    rise: 0.55,
    cards: 430,
    size: 1.5,
    tint: '#6d8a3c',
    trunk: 0.27,
  },
  maple: {
    h: 14,
    r: 5,
    bole: 0.18,
    shape: dome(0.42, 0.5),
    bark: BARK,
    limbs: 14,
    rise: 0.5,
    cards: 420,
    size: 1.6,
    tint: '#64803a',
    trunk: 0.27,
  },
  plane: {
    h: 18,
    r: 6.6,
    bole: 0.24,
    shape: dome(0.45, 0.5),
    bark: { mat: 'bark-smooth', tint: '#a39b83' },
    limbs: 13,
    rise: 0.5,
    cards: 440,
    size: 2,
    tint: '#76903f',
    trunk: 0.42,
    loose: 0.25,
  },
  oak: {
    h: 17,
    r: 6.6,
    bole: 0.2,
    shape: dome(0.45, 0.48),
    bark: { mat: 'bark', tint: '#5b5145' },
    limbs: 13,
    rise: 0.35,
    cards: 450,
    size: 1.95,
    tint: '#5b7434',
    trunk: 0.42,
    loose: 0.2,
  },
  chestnut: {
    h: 15,
    r: 5.6,
    bole: 0.15,
    shape: dome(0.36, 0.5),
    bark: { mat: 'bark', tint: '#5f5348' },
    limbs: 14,
    rise: 0.45,
    cards: 430,
    size: 1.8,
    tint: '#4f6f2f',
    trunk: 0.38,
  },
  birch: {
    h: 14,
    r: 3.4,
    bole: 0.2,
    shape: dome(0.3, 0.8),
    bark: { mat: 'bark-smooth', tint: '#d9d6cc' },
    limbs: 13,
    rise: 0.75,
    cards: 300,
    size: 1.3,
    tint: '#83994a',
    trunk: 0.16,
    loose: 0.35,
    droop: 0.3,
  },
  willow: {
    h: 12,
    r: 5.6,
    bole: 0.14,
    shape: dome(0.55, 0.5),
    bark: BARK,
    limbs: 13,
    rise: 0.7,
    cards: 420,
    size: 1.9,
    tint: '#8a9f55',
    trunk: 0.4,
    droop: 1,
  },
  small: {
    h: 6,
    r: 2.4,
    bole: 0.26,
    shape: dome(0.4, 0.55),
    bark: { mat: 'bark-smooth', tint: '#5f5046' },
    limbs: 10,
    rise: 0.6,
    cards: 230,
    size: 1,
    tint: '#6a8540',
    trunk: 0.1,
  },
  conifer: {
    h: 17,
    r: 3.2,
    bole: 0.08,
    shape: t => Math.max(0.04, (1 - t) ** 0.85),
    bark: { mat: 'bark', tint: '#5d4a3b' },
    limbs: 0,
    rise: 0,
    cards: 380,
    size: 1.5,
    tint: '#46603a',
    trunk: 0.24,
    tiers: 15,
  },
  yew: {
    h: 6,
    r: 2.4,
    bole: 0.02,
    shape: t => Math.max(0.08, 0.72 + 0.4 * Math.sin(t * 2.2) - t * 0.98),
    bark: { mat: 'bark', tint: '#6b4a3a' },
    limbs: 8,
    rise: 0.9,
    cards: 290,
    size: 1.05,
    tint: '#33492a',
    trunk: 0.16,
  },
  poplar: {
    h: 20,
    r: 2.6,
    bole: 0.1,
    shape: dome(0.3, 0.75),
    bark: BARK,
    limbs: 17,
    rise: 1.5,
    cards: 380,
    size: 1.45,
    tint: '#667f3c',
    trunk: 0.3,
  },
  beech: {
    h: 17,
    r: 5.4,
    bole: 0.13,
    shape: dome(0.38, 0.55),
    bark: { mat: 'bark-smooth', tint: '#7d786c' },
    limbs: 15,
    rise: 0.6,
    cards: 460,
    size: 1.75,
    tint: '#5c7a36',
    trunk: 0.34,
  },
  shrub: {
    h: 1.8,
    r: 1.15,
    bole: 0,
    shape: dome(0.45, 0.5),
    bark: BARK,
    limbs: 5,
    rise: 1,
    cards: 60,
    size: 0.85,
    tint: '#587234',
    trunk: 0.03,
  },
  palm: {
    h: 3.4,
    r: 1.9,
    bole: 0.45,
    shape: () => 1,
    bark: { mat: 'bark', tint: '#7d6a50' },
    limbs: 0,
    rise: 0,
    cards: 15,
    size: 2.1,
    tint: '#5f8540',
    trunk: 0.09,
  },
}

class Cards {
  pos: number[] = []
  nor: number[] = []
  uv: number[] = []
  tone: number[] = []
  idx: number[] = []
  /** Quad with its stem at `at`, growing along `up`, `side` across. */
  add(
    at: V3,
    up: V3,
    side: V3,
    w: number,
    h: number,
    tile: number,
    n: (p: V3) => V3,
    shade: number,
    hue: number,
    sway: number,
    flip: boolean,
  ) {
    const i = this.pos.length / 3,
      tx = tile % 4,
      ty = Math.floor(tile / 4)
    for (const [u, v] of [
      [-0.5, 0],
      [0.5, 0],
      [0.5, 1],
      [-0.5, 1],
    ]) {
      const p: V3 = [
          at[0] + side[0] * u * w + up[0] * v * h,
          at[1] + side[1] * u * w + up[1] * v * h,
          at[2] + side[2] * u * w + up[2] * v * h,
        ],
        q = n(p)
      this.pos.push(...p)
      this.nor.push(Math.round(q[0] * 127), Math.round(q[1] * 127), Math.round(q[2] * 127), 0)
      this.uv.push((tx + (flip ? 0.5 - u : u + 0.5) * 0.98 + 0.01) / 4, 1 - (ty + (1 - v) * 0.98 + 0.01) / 4)
      this.tone.push(Math.round(Math.max(0, Math.min(1, shade)) * 255), Math.round(hue * 255), Math.round((v ? 1 : 0.55) * sway * 255), 0)
    }
    this.idx.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  pack(): Leaves {
    const n = this.pos.length / 3,
      pos = new Float32Array(n * 3),
      nor = new Int8Array(n * 4)
    for (let i = 0; i < n; i++) {
      pos[i * 3] = this.pos[i * 3]
      pos[i * 3 + 1] = this.pos[i * 3 + 2]
      pos[i * 3 + 2] = -this.pos[i * 3 + 1]
      nor[i * 4] = this.nor[i * 4]
      nor[i * 4 + 1] = this.nor[i * 4 + 2]
      nor[i * 4 + 2] = -this.nor[i * 4 + 1]
    }
    return { pos, nor, uv: new Float32Array(this.uv), tone: new Uint8Array(this.tone), idx: new Uint32Array(this.idx) }
  }
}
const norm = (v: V3): V3 => {
    const l = Math.hypot(...v) || 1
    return [v[0] / l, v[1] / l, v[2] / l]
  },
  cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

/** `detail` 1 is the tree next to you, 0 the one across the square. */
export function growTree(kind: Species, variant: number, detail: 0 | 1): TreeModel {
  const H = HABITS[kind],
    r = random(`${kind}${variant}`),
    wood = new Mesh(),
    cards = new Cards(),
    tile = SPECIES.indexOf(kind),
    z0 = H.h * H.bole,
    hc = H.h - z0,
    near = detail === 1
  wood.solid = false
  const lean: V3 = [r.range(-0.05, 0.05) * H.h, r.range(-0.05, 0.05) * H.h, 0],
    axis = (z: number): V3 => {
      const t = z / H.h
      return [
        lean[0] * t * t + Math.sin(t * 5 + variant) * 0.02 * H.h * t,
        lean[1] * t * t + Math.cos(t * 4.3 + variant) * 0.018 * H.h * t,
        z,
      ]
    }
  const mid = axis(z0 + hc * 0.42),
    lump = (a: number, t: number) => 1 + 0.16 * Math.sin(a * 2 + variant * 2.1 + t * 4) + 0.1 * Math.sin(a * 5 + variant + t * 9)
  const bent = (p: V3): V3 => {
    const o = norm([p[0] - mid[0], p[1] - mid[1], (p[2] - mid[2]) * (H.r / hc) * 1.7])
    return norm([o[0], o[1], o[2] + 0.28])
  }
  if (H.trunk > 0.04) {
    const top = kind === 'palm' ? H.h * 0.5 : H.h * (H.tiers ? 0.97 : 0.78),
      n = near ? 9 : 4
    tube(
      wood,
      Array.from({ length: n }, (_, i) => axis((top * i) / (n - 1) - (i ? 0 : 0.15))),
      i => {
        const t = i / (n - 1)
        return H.trunk * (i === 0 ? 1.45 : (1 - t) ** 0.75 * 0.95 + 0.05)
      },
      near ? 9 : 5,
      H.bark,
    )
  }
  const put = (at: V3, dir: V3, s: number, hue: number, sway = 1) => {
    const o = bent(at),
      out = norm([dir[0] + r.range(-0.55, 0.55), dir[1] + r.range(-0.55, 0.55), dir[2] + r.range(-0.45, 0.45)]),
      side = norm(cross(out, norm([o[0] + r.range(-0.5, 0.5), o[1] + r.range(-0.5, 0.5), o[2] + r.range(-0.5, 0.5)])))
    const d = Math.hypot(at[0] - mid[0], at[1] - mid[1]) / H.r,
      depth = Math.min(1, Math.hypot(d, (at[2] - mid[2]) / (hc * 0.55))),
      low = (at[2] - z0) / hc,
      k = 0.3 + 0.52 * depth ** 1.5 + 0.22 * low
    cards.add(
      [at[0] - out[0] * s * 0.4, at[1] - out[1] * s * 0.4, at[2] - out[2] * s * 0.4],
      out,
      side,
      s,
      s,
      tile,
      bent,
      k,
      hue,
      sway,
      r.chance(0.5),
    )
  }
  if (kind === 'palm') {
    const c = axis(H.h * 0.5)
    for (let i = 0; i < H.cards; i++) {
      const a = i * 2.4,
        up = 0.25 + (i / H.cards) * 1.1,
        d = norm([Math.cos(a), Math.sin(a), up]),
        side = norm(cross(d, [0, 0, 1]))
      let p: V3 = c,
        dir = d
      for (let k = 0; k < 2; k++) {
        cards.add(p, dir, side, 0.8, k ? 0 : H.size, tile, bent, 0.75, r(), 0.5, false)
        if (k) break
        p = [p[0] + dir[0] * H.size, p[1] + dir[1] * H.size, p[2] + dir[2] * H.size]
        dir = norm([dir[0], dir[1], dir[2] - 0.8])
      }
    }
    return { wood, leaves: cards.pack(), h: H.h, r: H.r }
  }
  if (H.tiers) {
    // whorls of drooping boughs
    const T = near ? H.tiers : 9
    for (let i = 0; i < T; i++) {
      const t = (i + 0.3) / T,
        z = z0 + hc * t,
        R = H.r * H.shape(t) * r.range(0.88, 1.1),
        n = Math.max(4, Math.round((near ? 9 : 6) * (1 - t * 0.5)))
      for (let k = 0; k < n; k++) {
        const a = (k / n) * 6.283 + i * 1.3 + r.range(-0.2, 0.2),
          c = axis(z),
          d: V3 = norm([Math.cos(a), Math.sin(a), -0.18 - 0.2 * (1 - t)]),
          steps = near ? Math.max(1, Math.round(R / 1.05)) : 1
        if (near && R > 0.8)
          tube(
            wood,
            [c, [c[0] + d[0] * R * 0.85, c[1] + d[1] * R * 0.85, c[2] + d[2] * R * 0.85]],
            q => (q ? 0.012 : 0.035),
            3,
            shaded(H.bark),
          )
        for (let s = 0; s < steps; s++) {
          const q = (R * (s + 0.15)) / steps,
            S = near ? Math.min(H.size, R * 0.9 + 0.35) : R * 1.05
          cards.add(
            [c[0] + d[0] * q, c[1] + d[1] * q, c[2] + d[2] * q],
            d,
            norm(cross(d, [r.range(-0.3, 0.3), r.range(-0.3, 0.3), 1])),
            S * 0.95,
            S,
            tile,
            bent,
            0.35 + 0.55 * ((s + 1) / steps) + t * 0.15,
            r(),
            0.7,
            r.chance(0.5),
          )
        }
      }
    }
    cards.add(axis(H.h * 0.9), [0, 0, 1], [1, 0, 0], 0.6, H.h * 0.1, tile, bent, 0.95, 0.5, 1, false)
    return { wood, leaves: cards.pack(), h: H.h, r: H.r }
  }
  // limbs reach for points on the crown's outline; twigs branch off towards their neighbourhood
  const spots: { p: V3; d: V3 }[] = []
  for (let i = 0; i < H.limbs; i++) {
    const t = Math.min(0.97, (i + r.range(0.2, 0.8)) / H.limbs),
      a = i * 2.39996 + r.range(-0.3, 0.3),
      R = H.r * H.shape(t) * lump(a, t) * 0.84,
      end: V3 = [mid[0] + Math.cos(a) * R, mid[1] + Math.sin(a) * R, z0 + hc * (t * 0.92 + 0.04)],
      from = axis(Math.max(z0 * 0.8, end[2] - R * H.rise - hc * 0.06)),
      bow = R * 0.16
    const at = (k: number): V3 => {
        const w = Math.sin(k * Math.PI) * bow
        return [
          from[0] + (end[0] - from[0]) * k,
          from[1] + (end[1] - from[1]) * k,
          from[2] + (end[2] - from[2]) * k + w * (H.rise > 0.8 ? -0.6 : 0.8),
        ]
      },
      thick = H.trunk * (0.42 - t * 0.22)
    if (near) tube(wood, [0, 0.25, 0.5, 0.75, 1].map(at), k => thick * (1 - k * 0.21), 5, shaded(H.bark))
    else if (i % 3 === 0) tube(wood, [at(0), at(0.6)], k => thick * (1 - k * 0.6), 3, shaded(H.bark))
    const twigs = near ? 6 : 2
    for (let j = 0; j < twigs; j++) {
      const k = 0.35 + (0.65 * (j + r())) / twigs,
        p = at(k),
        d = norm([Math.cos(a + r.range(-1.3, 1.3)), Math.sin(a + r.range(-1.3, 1.3)), r.range(-0.35, 0.9)]),
        L = H.r * r.range(0.22, 0.42) * (1.15 - k * 0.4),
        q: V3 = [p[0] + d[0] * L, p[1] + d[1] * L, p[2] + d[2] * L]
      if (near) tube(wood, [p, q], e => (e ? 0.008 : thick * 0.3), 3, shaded(H.bark))
      for (const e of [0.55, 1]) spots.push({ p: [p[0] + d[0] * L * e, p[1] + d[1] * L * e, p[2] + d[2] * L * e], d })
    }
  }
  const total = near ? Math.round(H.cards * 1.7) : Math.round(H.cards * 0.24),
    S = near ? H.size * 0.8 : H.size * 1.7,
    onTwigs = Math.min(spots.length, Math.round(total * 0.32))
  for (let i = 0; i < onTwigs; i++) {
    const s = spots[Math.floor((i * spots.length) / onTwigs)]
    put(s.p, s.d, S * r.range(0.8, 1.1), r())
  }
  for (let i = 0, tries = 0; i < total - onTwigs && tries < total * 3; tries++) {
    // fill the outline, thinning towards the inside
    const t = 1 - Math.max(0, 1 - (i + r()) / (total - onTwigs)) ** 0.8,
      a = r() * 6.283,
      l = lump(a, t),
      inner = r.chance(0.24) ? r.range(0.35, 0.75) : r.range(0.82, 1.02),
      R = H.r * H.shape(t) * l * inner
    if (H.loose && random(Math.floor(a * 3) * 31 + Math.floor(t * 6) * 7 + variant)() < H.loose) {
      i += 0.5
      continue
    }
    i++
    const p: V3 = [mid[0] + Math.cos(a) * R, mid[1] + Math.sin(a) * R, z0 + hc * t * 0.98],
      o = bent(p),
      dr = H.droop ?? 0
    if (dr && r.chance(dr * 0.8)) {
      const L = S * r.range(1, 1.5) * (dr > 0.6 ? 1.35 : 1)
      cards.add(
        [p[0], p[1], p[2] + S * 0.2],
        norm([o[0] * 0.25, o[1] * 0.25, -1]),
        norm([-o[1] + r.range(-0.4, 0.4), o[0] + r.range(-0.4, 0.4), 0]),
        S * 0.85,
        L,
        tile,
        bent,
        0.55 + 0.35 * inner,
        r(),
        1.6,
        r.chance(0.5),
      )
    } else put(p, [o[0], o[1], o[2] * 0.6 + 0.1], S * r.range(0.75, 1.12), r())
  }
  return { wood, leaves: cards.pack(), h: H.h, r: H.r }
}
