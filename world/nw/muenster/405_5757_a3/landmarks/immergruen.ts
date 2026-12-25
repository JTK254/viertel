// Evergreens that a landmark plants itself: clipped or free yews and box balls, closed and dark, with tufts of leaves on them.
import { rgb } from '../../../../../kit/materials.ts'
import type { Mesh, V2, V3 } from '../../../../../kit/mesh.ts'
import { random } from '../../../../../kit/shapes.ts'

const far = (a: V2, b: V2) => Math.hypot(b[0] - a[0], b[1] - a[1]),
  between = (a: V2, b: V2, k: number): V2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k],
  /** Running length at every corner. */ marks = (p: readonly V2[]) =>
    p.reduce<number[]>((l, q, i) => [...l, i ? l[i - 1] + far(p[i - 1], q) : 0], [])

export type Green = {
  at: V3
  /** Outline from the middle of the underside over the edge to the tip: [distance from the middle, height]. */ side: readonly V2[]
  /** Stretched along y. */ long?: number
  /** How deep the boughs are parted. */ rough: number
  /** Points up and around the crown. */ net: V2
  /** Number of tufts, length and width of their leaves, how many leaves in a tuft, and how far they lean to the sky. */ tufts: number
  size: V2
  fan: 1 | 3
  up: number
  tints: readonly string[]
  seed: string
  /** A yew that was never clipped to a shape: see `grown`. `tufts`, `size`, `fan` and `up` do not count for it. */ boughs?: Boughs
}
export type Boughs = {
  /** How many, how long and how thick the largest are, and how far they reach beyond the outline. */ n: number
  long: number
  thick: number
  reach: number
  /** Sprays of needles on a square metre at eye height, and the usual length of one there. */ many: number
  spray: number
  /** So many times longer, and that much rarer, are they at the top, which is only seen from afar. */ grow: number
  /** Nothing hangs lower than this height above the foot. */ low?: number
  /** Where the boughs begin, as a part of the outline: what lies before it is out of sight. */ from?: number
  /** How bright the closed middle is; what is clipped shows it everywhere. */ inner?: number
}
/** Evergreens grown by hand, because the yew of the kit is open and shows its trunk. A closed, lumpy crown keeps the light out, and tufts of leaves lie
 *  on it like shingles with their tips outwards. They give the ragged edge and shade each other. */
export function evergreen(m: Mesh, g: Green, fine: boolean) {
  if (g.boughs) {
    if (fine) return grown(m, g, g.boughs)
    // from afar one smooth crown, as wide as the boughs would reach
    const more = g.boughs.reach * 0.7
    g = { ...g, side: g.side.map(([d, h]): V2 => [d < 0.4 ? d : d + more, d < 0.6 && h > 3 ? h + more : h]) }
  }
  const r = random(g.seed),
    [f1, f2, f3, f4] = Array.from({ length: 4 }, () => r.range(0, 6.3)),
    run = marks(g.side),
    whole = run[run.length - 1],
    norm = (v: V3): V3 => {
      const l = Math.hypot(v[0], v[1], v[2]) || 1
      return [v[0] / l, v[1] / l, v[2] / l]
    },
    across = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    outline = (t: number): V2 => {
      const q = Math.max(0, Math.min(1, t)) * whole
      let i = 0
      while (i + 2 < run.length && run[i + 1] < q) i++
      return between(g.side[i], g.side[i + 1], (q - run[i]) / (run[i + 1] - run[i]))
    },
    point = (t: number, a: number): V3 => {
      const [d, h] = outline(t),
        k =
          1 +
          g.rough *
            (0.55 * Math.sin(a * 3 + f1 + h * 0.9) +
              0.4 * Math.sin(a * 5 + f2 - h * 1.7) +
              0.45 * Math.sin(h * 2.6 + f3 + 1.4 * Math.sin(a * 2 + f4)))
      return [
        g.at[0] + Math.cos(a) * d * k,
        g.at[1] + Math.sin(a) * d * k * (g.long ?? 1),
        g.at[2] + h + g.rough * 0.7 * Math.sin(a * 4 + f4 + d) * Math.min(1, d),
      ]
    },
    normal = (t: number, a: number): V3 => {
      const [p, q, u, v] = [point(t, a - 0.05), point(t, a + 0.05), point(t - 0.02, a), point(t + 0.02, a)]
      return norm(across([q[0] - p[0], q[1] - p[1], q[2] - p[2]], [v[0] - u[0], v[1] - u[1], v[2] - u[2]]))
    },
    [rows, cols] = fine ? g.net : [6, 9],
    // every point is pushed in or out a little, or the lower rim is a ruled line from close by
    push = Array.from({ length: rows * cols }, () => r.range(-1.3, 1) * g.rough)
  m.paint({ mat: 'foliage', tint: g.tints[0], k: 0.95 })
  m.sheet(rows, cols + 1, (i, c) => {
    const t = i / (rows - 1),
      a = ((c % cols) / cols) * Math.PI * 2,
      n = t < 0.01 ? ([0, 0, -1] as V3) : t > 0.99 ? ([0, 0, 1] as V3) : normal(t, a)
    const p = point(t, a),
      k = i && i < rows - 1 ? push[i * cols + (c % cols)] : 0
    return { p: [p[0] + n[0] * k, p[1] + n[1] * k, p[2] + n[2] * k], n, u: (c / cols) * 6.28 * outline(0.5)[0], v: t * whole }
  })
  if (!fine) return
  const most = Math.max(...g.side.map(q => q[0]))
  for (let left = g.tufts; left > 0;) {
    const t = r.range(0.14, 1),
      a = r.range(0, Math.PI * 2)
    // fewer where the crown is thin
    if (r() * most > outline(t)[0] + 0.1) continue
    left--
    const n = normal(t, a),
      p = point(t, a),
      wild: V3 = [r.range(-1, 1), r.range(-1, 1), r.range(-1, 1)],
      along = norm([n[0] * 0.55 + wild[0] * 0.6, n[1] * 0.55 + wild[1] * 0.6, n[2] * 0.55 + wild[2] * 0.45 + g.up]),
      right = norm(across(along, n)),
      // short and fine at the lower rim, where one walks close by
      close = 0.74 + 0.26 * Math.min(1, Math.max(0, (t - 0.3) / 0.3)),
      L = g.size[0] * r.range(0.55, 1.5) * close,
      W = ((g.size[1] * r.range(0.8, 1.25)) / 2) * close,
      soft = norm([n[0], n[1], n[2] + 0.4]),
      u0 = r.range(0, 3),
      v0 = r.range(0, 3),
      put = (u: number, v: number, lift: number, k: number) =>
        m.vert(
          p[0] + along[0] * u + right[0] * v + n[0] * lift,
          p[1] + along[1] * u + right[1] * v + n[1] * lift,
          p[2] + along[2] * u + right[2] * v + n[2] * lift,
          soft[0],
          soft[1],
          soft[2],
          u0 + v,
          v0 + u,
          k,
        )
    m.paint({ mat: 'foliage', tint: r.pick(g.tints), k: r.range(0.75, 1.15) })
    if (g.fan === 1) {
      const [a, b, c, d] = [put(-0.05, 0, -0.03, 0.7), put(L * 0.42, W, 0, 0.95), put(L, 0, -0.1 * L, 1.1), put(L * 0.42, -W, 0, 0.95)]
      m.tri(a, b, c)
      m.tri(a, c, d)
    } else
      for (const s of [-1, 0, 1]) {
        const l = L * (s ? r.range(0.6, 0.85) : 1),
          e = s * l * r.range(0.22, 0.42)
        m.tri(put(-0.06, s * W - W, -0.03, 0.7), put(-0.06, s * W + W, -0.03, 0.7), put(l, e, -0.08 * l, 1.2))
      }
  }
}
const norm = (v: V3): V3 => {
    const l = Math.hypot(v[0], v[1], v[2]) || 1
    return [v[0] / l, v[1] / l, v[2] / l]
  },
  across = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  /** Whole centimetres and few directions keep the file small. */ cm = (v: number) => Math.round(v * 100) / 100,
  coarse = (v: V3): V3 => {
    const n = norm(v)
    return norm([Math.round(n[0] * 6), Math.round(n[1] * 6), Math.round(n[2] * 6)])
  },
  clamp = (v: number) => Math.max(0, Math.min(1, v)),
  /** Light that comes through the leaves: what looks down or away from the sun (it stands at 122 degrees) is paler in itself, or it would be black. */
  shade = (n: V3) => 1 + 0.95 * Math.max(0, -n[2]) + 0.4 * Math.max(0, 0.53 * n[1] - 0.85 * n[0])
/** A yew that grows as it likes: round a closed dark inside stand boughs like flames, each rising outwards to a tip of its own, with deep hollows between
 *  them. Small sprays of needles cover them, fine and dense at eye height, longer and rarer towards the top. */
function grown(m: Mesh, g: Green, b: Boughs) {
  const r = random(g.seed),
    [f1, f2, f3] = Array.from({ length: 3 }, () => r.range(0, 6.3)),
    run = marks(g.side),
    whole = run[run.length - 1],
    most = Math.max(...g.side.map(q => q[0])),
    peak = Math.max(...g.side.map(q => q[1])),
    [rows, cols] = g.net,
    low = b.low ?? -9,
    /** No colour may run over 255, or it starts again at black. */ ceiling = Math.min(2, 235 / Math.max(...g.tints.flatMap(c => rgb(c)))),
    outline = (t: number): V2 => {
      const q = clamp(t) * whole
      let i = 0
      while (i + 2 < run.length && run[i + 1] < q) i++
      return between(g.side[i], g.side[i + 1], (q - run[i]) / (run[i + 1] - run[i]))
    },
    /** The crown is a little out of round. */ swell = (a: number, h: number) =>
      1 + g.rough * (0.5 * Math.sin(a + f1 + h * 0.2) + 0.5 * Math.sin(a * 2 + f2 - h * 0.35) + 0.4 * Math.sin(a * 3 + f3 + h * 0.8)),
    point = (t: number, a: number): V3 => {
      const [d, h] = outline(t),
        k = swell(a, h)
      return [Math.cos(a) * d * k, Math.sin(a) * d * k * (g.long ?? 1), h]
    },
    normal = (t: number, a: number): V3 => {
      const [p, q, u, v] = [point(t, a - 0.05), point(t, a + 0.05), point(t - 0.02, a), point(t + 0.02, a)]
      return norm(across([q[0] - p[0], q[1] - p[1], q[2] - p[2]], [v[0] - u[0], v[1] - u[1], v[2] - u[2]]))
    },
    /** Height of the underside so far from the trunk. */ under = (d: number) => {
      let z = 1e9
      for (let i = 0; i + 1 < g.side.length; i++) {
        const [[d0, h0], [d1, h1]] = [g.side[i], g.side[i + 1]]
        if (d0 < d !== d1 < d) z = Math.min(z, h0 + ((h1 - h0) * (d - d0)) / (d1 - d0))
      }
      return z > 1e8 ? g.side[0][1] : z
    },
    /** True inside the dark middle. */ within = (p: V3) => {
      let wide = 0
      for (let i = 0; i + 1 < g.side.length; i++) {
        const [[d0, h0], [d1, h1]] = [g.side[i], g.side[i + 1]]
        if (h0 < p[2] !== h1 < p[2]) wide = Math.max(wide, d0 + ((d1 - d0) * (p[2] - h0)) / (h1 - h0))
      }
      return Math.hypot(p[0], p[1] / (g.long ?? 1)) < wide * swell(Math.atan2(p[1], p[0]), p[2]) - 0.05
    }
  // the closed middle
  const push = Array.from({ length: rows * cols }, () => r.range(-1, 1) * g.rough * 0.9),
    inner = b.inner ?? 0.5
  m.paint({ mat: 'foliage', tint: g.tints[0], uv: 1.2 })
  const base = m.verts
  for (let i = 0; i < rows; i++)
    for (let c = 0; c <= cols; c++) {
      const t = i / (rows - 1),
        a = ((c % cols) / cols) * Math.PI * 2,
        p = point(t, a),
        n: V3 = t < 0.01 ? [0, 0, -1] : t > 0.99 ? [0, 0, 1] : normal(t, a),
        k = i && i < rows - 1 ? push[i * cols + (c % cols)] : 0
      m.vert(
        g.at[0] + p[0] + n[0] * k,
        g.at[1] + p[1] + n[1] * k,
        g.at[2] + p[2] + n[2] * k,
        ...n,
        (c / cols) * 6.28 * most * 3,
        t * whole,
        inner * shade(n),
      )
    }
  for (let i = 0; i + 1 < rows; i++)
    for (let c = 0; c < cols; c++) {
      const k = base + i * (cols + 1) + c
      m.tri(k, k + 1, k + cols + 1)
      m.tri(k + 1, k + cols + 2, k + cols + 1)
    }
  /** A bough: from its root along a bent line to its tip, thickest before the middle. */
  type Bough = { p: V3; u: V3; w: V3; n: V3; l: number; r: number; sag: number; tone: number }
  const list: Bough[] = [],
    from = b.from ?? 0.05
  for (let i = 0; i < 6000 && list.length < b.n; i++) {
    // the first one is the leader at the very top
    const t = i ? r.range(from, 0.985) : 1,
      a = r.range(0, Math.PI * 2),
      d = outline(t)[0]
    if (i && r() * most > d + 0.3) continue
    const c = point(t, a),
      n: V3 = i ? normal(t, a) : [0, 0, 1],
      k = r.range(0.65, 1.1) * (0.55 + (0.45 * d) / most),
      R = b.thick * k,
      l = b.long * k * r.range(0.85, 1.2)
    if (list.some(o => Math.hypot(o.p[0] - c[0], o.p[1] - c[1], o.p[2] - c[2]) < (o.r + R) * 0.5)) continue
    // they rise at an angle; those at the lower rim lie level, so that no root hangs out below
    const flat = clamp((n[2] + 0.75) / 0.75),
      tip = b.reach * k * r.range(0.7, 1.3),
      back = l - tip,
      lift = n[2] < -0.3 ? R * r.range(0.6, 1) : 0,
      steep = Math.max(-0.02, n[2]) + (0.12 + 0.7 * flat) * r.range(0.75, 1.3),
      room = (c[2] + lift - under(Math.max(0.3, d - back * 0.9)) - R * 0.55) / back,
      u = norm([n[0] + r.range(-0.25, 0.25), n[1] + r.range(-0.25, 0.25), Math.min(steep, Math.max(-0.05, room))]),
      w = norm(across([0.03, 0.02, 1], u)),
      p: V3 = [c[0] - u[0] * back, c[1] - u[1] * back, c[2] - u[2] * back + lift]
    list.push({ p, u, w, n: norm(across(u, w)), l, r: R, sag: r.range(-0.05, 0.12) * l, tone: r.range(0.8, 1.16) })
  }
  const girth = (s: number) => (s < 0.4 ? 0.2 + 0.8 * Math.sin((s / 0.4) * 1.5708) : Math.cos(((s - 0.4) / 0.6) * 1.45)),
    /** Point of a bough at part s of its length, v to the side and w upwards. */ on = (o: Bough, s: number, v: number, w: number): V3 => {
      const e = s * o.l,
        z = -o.sag * s * s
      return [
        o.p[0] + o.u[0] * e + o.w[0] * v + o.n[0] * w,
        o.p[1] + o.u[1] * e + o.w[1] * v + o.n[1] * w,
        o.p[2] + o.u[2] * e + o.w[2] * v + o.n[2] * w + z,
      ]
    },
    hidden = (p: V3, self?: Bough) =>
      list.some(o => {
        if (o === self) return false
        const q: V3 = [p[0] - o.p[0], p[1] - o.p[1], p[2] - o.p[2]],
          s = (q[0] * o.u[0] + q[1] * o.u[1] + q[2] * o.u[2]) / o.l
        if (s < 0 || s > 0.95) return false
        const c = on(o, s, 0, 0)
        return Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) < o.r * girth(s) * 0.88
      }),
    size = (z: number) => 1 + (b.grow - 1) * clamp((z - 2.6) / Math.max(1, peak - 2.6)),
    floor = (z: number) => g.at[2] + Math.max(low, z)
  /** One spray at p: q points out of the leaves, `grow` is where it wants to. */
  const spray = (p: V3, q: V3, grow: V3, loose: number, bright: number) => {
    const wild: V3 = [r.range(-1, 1), r.range(-1, 1), r.range(-1, 1)],
      along = norm([grow[0] + wild[0] * loose, grow[1] + wild[1] * loose, grow[2] + wild[2] * loose]),
      right = norm(across(along, norm([q[0] + wild[1] * 0.3, q[1] + wild[2] * 0.3, q[2] + wild[0] * 0.3]))),
      up = across(right, along),
      wide = size(p[2]),
      // few sizes, colours and places in the picture, so that the file stays small
      kind = Math.floor(r() * 8),
      L = b.spray * wide * (0.65 + kind * 0.1),
      W = L * (kind % 2 ? 0.11 : 0.15),
      soft = coarse([up[0] * 0.3 + q[0] * 0.7, up[1] * 0.3 + q[1] * 0.7, up[2] * 0.3 + q[2] * 0.7 + 0.3]),
      own = Math.min(ceiling, Math.round(bright * shade(q) * r.range(0.9, 1.1) * 14) / 14),
      put = (u: number, v: number, lift: number, dark: number) =>
        m.vert(
          cm(g.at[0] + p[0] + along[0] * u + right[0] * v + up[0] * lift),
          cm(g.at[1] + p[1] + along[1] * u + right[1] * v + up[1] * lift),
          cm(floor(p[2] + along[2] * u + right[2] * v + up[2] * lift)),
          ...soft,
          // needles run off at an angle on both sides, long and thin
          kind * 0.4 + (u * 0.6 + Math.abs(v) * 0.8) / wide,
          ((kind * 0.7) % 1.6) + ((Math.abs(v) * 0.6 - u * 0.8) * 3.4) / wide,
          own * dark,
        )
    m.paint({ mat: 'foliage', tint: r.pick(g.tints) })
    const [k0, k1, k2, k3] = [
      put(-0.1 * L, 0, -0.015, 0.75),
      put(0.5 * L, W, 0.012, 1),
      put(L, 0, -0.08 * L, 1.08),
      put(0.5 * L, -W, 0.012, 1),
    ]
    m.tri(k0, k1, k2)
    m.tri(k0, k2, k3)
  }
  // on the middle itself, where no bough hides it
  let skin = 0
  const cells: V3[] = []
  for (let i = Math.floor(from * (rows - 1)); i + 1 < rows; i++)
    for (let c = 0; c < cols; c++) {
      const [p, q, v] = [
        point(i / (rows - 1), (c / cols) * 6.283),
        point(i / (rows - 1), ((c + 1) / cols) * 6.283),
        point((i + 1) / (rows - 1), (c / cols) * 6.283),
      ]
      skin += Math.hypot(...across([q[0] - p[0], q[1] - p[1], q[2] - p[2]], [v[0] - p[0], v[1] - p[1], v[2] - p[2]])) / size(p[2]) ** 2
      cells.push([i, c, skin])
    }
  for (let i = 0, j = 0; i < skin * b.many; i++) {
    while (j + 1 < cells.length && cells[j][2] * b.many < i) j++
    const t = (cells[j][0] + r()) / (rows - 1),
      a = ((cells[j][1] + r()) / cols) * 6.283,
      p = point(t, a),
      n = normal(Math.min(0.99, t), a)
    if (p[2] < -0.05 || hidden(p)) continue
    if (n[2] < -0.4) spray(p, n, [Math.cos(a) * 0.5, Math.sin(a) * 0.5, -0.35], 0.6, inner * 1.2)
    else spray(p, n, [n[0] * 0.6, n[1] * 0.6, n[2] * 0.6 + 0.55], 0.45, inner * 1.1)
  }
  for (const o of list) {
    // its body, unless it is a mere tuft
    const [S, K] = o.r > 0.3 ? [4, 6] : [-1, 0],
      first = m.verts
    m.paint({ mat: 'foliage', tint: g.tints[0], uv: 1.2 })
    for (let i = 0; i <= S; i++)
      for (let c = 0; c <= K; c++) {
        const s = 0.02 + (0.96 * i) / S,
          a = ((c % K) / K) * Math.PI * 2 + i * 0.4,
          R = (i < S ? 0.84 : 0) * o.r * girth(s) * (1 + 0.2 * Math.sin((c % K) * 2.4 + i * 1.9 + o.sag * 50)),
          p = on(o, s, Math.cos(a) * R, Math.sin(a) * R),
          [x, y] = [Math.cos(a), Math.sin(a)],
          n = norm([o.w[0] * x + o.n[0] * y + o.u[0] * 0.3, o.w[1] * x + o.n[1] * y + o.u[1] * 0.3, o.w[2] * x + o.n[2] * y + o.u[2] * 0.3])
        m.vert(
          g.at[0] + p[0],
          g.at[1] + p[1],
          floor(p[2]),
          ...n,
          (c / K) * 6.28 * o.r * 3.2,
          s * o.l,
          o.tone * (0.48 + 0.42 * s) * shade(n),
        )
      }
    for (let i = 0; i < S; i++)
      for (let c = 0; c < K; c++) {
        const k = first + i * (K + 1) + c
        m.tri(k, k + 1, k + K + 1)
        m.tri(k + 1, k + K + 2, k + K + 1)
      }
    // its needles
    const area = 6.28 * o.r * o.l * 0.68,
      count = Math.round((area * b.many) / size(o.p[2] + o.u[2] * o.l * 0.6) ** 2)
    for (let i = 0; i < count; i++) {
      const s = 0.14 + 0.86 * ((i + r()) / count) ** 0.65,
        a = r.range(0, 6.283),
        [x, y] = [Math.cos(a), Math.sin(a)],
        R = o.r * girth(s),
        p = on(o, s, x * R, y * R)
      if (hidden(p, o) || within(p)) continue
      const q: V3 = [o.w[0] * x + o.n[0] * y, o.w[1] * x + o.n[1] * y, o.w[2] * x + o.n[2] * y],
        e = 0.55 - 0.25 * s
      spray(p, q, [o.u[0] * 0.7 + q[0] * e, o.u[1] * 0.7 + q[1] * e, o.u[2] * 0.7 + q[2] * e - 0.12], 0.33, o.tone * (0.62 + 0.55 * s))
    }
  }
}
/** Leaves and tints of a yew, for the crown of a tree. */
export const YEW = {
  rough: 0.155,
  net: [12, 20] as V2,
  tufts: 3150,
  size: [0.56, 0.13] as V2,
  fan: 3 as const,
  up: 0.35,
  tints: ['#3b4d30', '#3e5232', '#475c39', '#35462b', '#4f633b'],
}
