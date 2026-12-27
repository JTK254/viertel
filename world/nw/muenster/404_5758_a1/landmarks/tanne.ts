// The great fir at Hittorfstraße 62. The kit's conifers let their boughs hang down to the knees of those who walk beside them, and at this size their
// needles look like fern. So it is built by hand: height and outline from the laser model, the free trunk and the flat, feathery boughs from the street
// picture 1255451519856437 of Mapillary.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V3 } from '../../../../../kit/mesh.ts'
import { lathe, random, tube, type Random } from '../../../../../kit/shapes.ts'

/** Top of the tree, and where the lowest boughs leave the trunk. */
const TOP = 28.3,
  LOW = 3.35,
  BARK: Paint = { mat: 'bark', tint: '#4b4038' },
  GREENS = ['#6c8460', '#607856', '#768d66', '#65805e', '#6f8659'],
  /** This year's shoots. */ FRESH = '#8ba56d',
  /** How far the lowest boughs over the pavement sink: people walk under them. */ FLAT = 0.05,
  FINE = 3.2
/** How far the boughs reach whose tips are this high (laser model: 7.3 m near the ground, 5 m at 18 m, 3.2 m at 24 m). */
const reach = (z: number) => 7.35 * Math.max(0, 1 - (z - 2) / (TOP - 2)) ** 0.44

export const unit = ([x, y, z]: V3): V3 => {
  const l = Math.hypot(x, y, z) || 1
  return [x / l, y / l, z / l]
}
/** A spray of needles from p along d, `l` long: a closed frond with a serrated edge. `n` is its upper side. High up, where nobody looks down on it
 *  from nearby, a plain outline is enough for that side. */
export function spray(
  m: Mesh,
  r: Random,
  p: V3,
  d: V3,
  n: V3,
  l: number,
  step: number,
  wide: number,
  k: number,
  paint: Paint,
  plain: boolean,
) {
  const s = unit([d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]]),
    teeth = Math.max(2, Math.round(l / step)),
    own = r() * 3,
    sag = (t: number) => -0.1 * l * t * t,
    at = (u: number, v: number, w: number): V3 => [
      p[0] + d[0] * u + s[0] * v + n[0] * w,
      p[1] + d[1] * u + s[1] * v + n[1] * w,
      p[2] + d[2] * u + s[2] * v + n[2] * w,
    ],
    half = (t: number) => wide * Math.min(1, 0.4 + t * 2.4) * (1 - t ** 2.2 * 0.7),
    // lit like the mass of the crown, not each like a mirror of its own
    top = unit([n[0] + d[0] * 0.35, n[1] + d[1] * 0.35, n[2] + 0.15]),
    under = unit([d[0] - n[0] * 0.5, d[1] - n[1] * 0.5, -n[2] * 0.5]),
    // the picture of leaves runs along the shoots, which leave the twig at some forty degrees, and is squeezed in that direction: rows of needles, not
    // blotches, for those who stand under the tree
    put = (q: V3, N: V3, shade: number) => {
      const c = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
        u = c[0] * d[0] + c[1] * d[1] + c[2] * d[2],
        v = Math.abs(c[0] * s[0] + c[1] * s[1] + c[2] * s[2])
      return m.vert(
        q[0],
        q[1],
        q[2],
        N[0],
        N[1],
        N[2],
        (u * 0.78 + v * 0.63) * FINE * 2 + own,
        (v * 0.78 - u * 0.63) * FINE * 0.6 + own,
        shade,
      )
    },
    spine = Array.from({ length: teeth + 2 }, (_, i) => at((l * Math.min(i, teeth + 0.4)) / teeth, 0, sag(i / teeth))),
    tips = [1, -1].map(side =>
      Array.from({ length: teeth }, (_, i) => {
        const t = (i + 0.4) / teeth,
          w = half(t) * r.range(0.85, 1.12)
        return at(l * t + w * 1.25, side * w, sag(t) - w * 0.2)
      }),
    )
  m.paint(paint)
  for (const up of plain ? [false] : [false, true]) {
    const f = m.verts
    for (const [i, q] of spine.entries()) put(q, up ? top : under, k * (0.65 + (0.2 * i) / teeth))
    for (const row of tips) for (const q of row) put(q, up ? top : under, k * 0.95)
    for (let i = 0; i < teeth; i++) {
      // each shoot starts on the spine as wide as two, so that they overlap
      const [a, b, x, y] = [f + i, f + i + 2, f + teeth + 2 + i, f + 2 * teeth + 2 + i]
      if (up) (m.tri(a, x, b), m.tri(a, b, y))
      else (m.tri(a, b, x), m.tri(a, y, b))
    }
  }
  if (!plain) return
  const g = m.verts
  for (const [t, v] of [[0, 0], [0.4, 0.8], [0.8, 0.75], [1.06, 0], [0.8, -0.75], [0.4, -0.8]]) put(at(l * t, half(t) * v, sag(t) + 0.004), top, k * (0.8 + 0.25 * t)) // prettier-ignore
  for (const [a, b, c] of [[0, 1, 5], [1, 4, 5], [1, 2, 4], [2, 3, 4]]) m.tri(g + a, g + b, g + c) // prettier-ignore
}
/** A shoot from p along d: a slender spike, `wide` across at its foot, with the rows of needles across it. `n` is its upper side; `both` false leaves that side out.
 *  It lies a hair above the underside: at the same height the light of the game (kit/columns.ts) could meet the two in the wrong order and take what is below for solid. */
function shoot(m: Mesh, p: V3, d: V3, n: V3, l: number, wide: number, k: number, own: number, both: boolean) {
  const s = unit([d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]]),
    at = (u: number, v: number): V3 => [p[0] + d[0] * u + s[0] * v, p[1] + d[1] * u + s[1] * v, p[2] + d[2] * u + s[2] * v],
    q: V3[] = [at(-0.05, -wide / 2), at(-0.05, wide / 2), at(l, 0)],
    uv = [
      [0, 0],
      [0, wide],
      [l, wide / 2],
    ]
  for (const up of both ? [false, true] : [false]) {
    // lit like the mass of the crown, not each like a mirror of its own
    const N = up ? unit([n[0] + d[0] * 0.5, n[1] + d[1] * 0.5, n[2] + 0.1]) : unit([d[0] - n[0] * 0.6, d[1] - n[1] * 0.6, -n[2] * 0.6]),
      f = m.verts
    q.forEach((e, i) =>
      m.vert(
        e[0],
        e[1],
        e[2] + (up ? 0.004 : 0),
        N[0],
        N[1],
        N[2],
        uv[i][0] * FINE * 2.4 + own,
        uv[i][1] * FINE + own,
        k * (up ? 1.05 : 0.9) * (i === 2 ? 1.12 : 0.8),
      ),
    )
    if (up) m.tri(f, f + 1, f + 2)
    else m.tri(f, f + 2, f + 1)
  }
}
/** One bough along x: it sinks from the trunk and lifts its tip. `drop` is how far it sinks, as a share of its length. Twigs leave it on both sides, and from
 *  each twig and from its own end grow slender shoots in all directions but straight up. */
function bough(seed: string, l: number, drop: number, fine: 0 | 1 | 2): Part {
  let nth = 0
  const p = new Part(),
    r = random(seed),
    z = (s: number) => l * drop * (-2 * s + 1.25 * s * s),
    bend = r.range(-0.05, 0.05),
    at = (s: number): V3 => [l * s, l * bend * s * s, z(s)],
    STEP = [0.2, 0.28, 0.37][fine],
    gap = Math.min([0.42, 0.5, 0.62][fine], 0.12 + l * 0.11),
    n = Math.max(2, Math.round((l * 0.8) / gap)),
    /** Shoots along a line from q along d. Nobody looks down on them from nearby: of those that see the `sky` every fourth one has an upper side. Never give a bough
     *  one plain face on top instead: for the light of the game a face that looks up begins a body, and without an underside right below it is a block down to the ground. */
    twig = (q: V3, d: V3, long: number, k0: number, k1: number, green: string, sky: boolean) => {
      const up = unit([-d[2] * d[0], -d[2] * d[1], 1 - d[2] * d[2]]),
        side = unit([d[1] * up[2] - d[2] * up[1], d[2] * up[0] - d[0] * up[2], d[0] * up[1] - d[1] * up[0]]),
        count = Math.max(1, Math.round(long / STEP))
      p.m.paint({ mat: 'foliage', tint: green })
      for (let i = 0; i <= count; i++) {
        const t = i / count,
          e: V3 = [q[0] + d[0] * long * t, q[1] + d[1] * long * t, q[2] + d[2] * long * t - long * 0.1 * t * t],
          k = (k0 + (k1 - k0) * t) * r.range(0.8, 1.15),
          size = (1.15 - 0.45 * t) * r.range(0.8, 1.2)
        for (const w of i === count ? [0] : [1, -1]) {
          const a = w * r.range(0.55, 0.95),
            lift = r.range(-0.55, 0.3),
            g = unit([
              d[0] * Math.cos(a) + side[0] * Math.sin(a) + up[0] * lift,
              d[1] * Math.cos(a) + side[1] * Math.sin(a) + up[1] * lift,
              d[2] * Math.cos(a) + side[2] * Math.sin(a) + up[2] * lift,
            ]),
            h = unit([-g[2] * g[0], -g[2] * g[1], 1 - g[2] * g[2]]),
            // turned a little about its own line, so that no two catch the light alike
            c = unit([g[1] * h[2] - g[2] * h[1], g[2] * h[0] - g[0] * h[2], g[0] * h[1] - g[1] * h[0]]),
            o = r.range(-0.5, 0.5)
          shoot(
            p.m,
            e,
            g,
            unit([h[0] + c[0] * o, h[1] + c[1] * o, h[2] + c[2] * o]),
            Math.max(0.2, STEP * 1.75 * size),
            [0.095, 0.17, 0.23][fine],
            k,
            r() * 3,
            sky && nth++ % 4 === 0,
          )
        }
      }
    }
  tube(p.m, [at(0), at(0.45), at(0.92)], i => 0.012 + (0.012 + l * 0.0085) * (1 - i / 2), 4, BARK) // prettier-ignore
  for (let i = 0; i < n; i++)
    for (const side of [1, -1]) {
      const s = Math.min(0.97, 0.18 + (0.8 * (i + (side > 0 ? 0.25 : 0.75))) / n),
        full = s < 0.36 ? 0.35 + (0.65 * (s - 0.12)) / 0.24 : 1 - ((s - 0.36) / 0.64) ** 1.4 * 0.75,
        w = Math.max(0.25, l * 0.3 * full * r.range(0.82, 1.15)),
        a = side * r.range(0.75, 1.05) * (1 - 0.35 * s),
        tilt = drop === FLAT ? r.range(-0.12, 0.2) : r.range(-0.42, 0.05),
        slope = 2 * drop * (1.25 * s - 1),
        // near the trunk hardly any light arrives
        light = 0.48 + 0.52 * Math.min(1, s * 1.2)
      twig(
        at(s),
        unit([Math.cos(a), Math.sin(a), slope * Math.cos(a) + tilt]),
        w,
        light * 0.7,
        light,
        r.chance(0.06) ? FRESH : r.pick(GREENS),
        s > 0.4,
      )
    }
  twig(at(0.72), unit([1, bend, slopeAt(drop, 0.85)]), l * 0.28, 0.8, 1, r.pick(GREENS), true)
  // hanging twigs under the bough, where hardly any light arrives, close the crown. Those one can stand under are drawn singly, higher up they are a ragged
  // dark curtain
  if (fine === 0) {
    const down = Math.round(l * 4)
    p.m.paint({ mat: 'foliage', tint: GREENS[1] })
    for (let i = 0; i < down; i++) {
      const s = 0.1 + (0.8 * (i + r())) / down,
        w = r() * 6.283,
        g = unit([Math.cos(w) * 0.5 + 0.35, Math.sin(w) * 0.6, -r.range(0.35, 1.1)]),
        h = unit([-g[2] * g[0], -g[2] * g[1], 1 - g[2] * g[2]])
      shoot(p.m, at(s), g, h, r.range(0.22, 0.45), 0.1, 0.45 + 0.35 * s, r() * 3, true)
    }
  } else
    for (const side of [1, -1]) {
      const teeth = Math.max(3, Math.round(l * 1.5)),
        f = p.m.verts
      p.m.paint({ mat: 'foliage', tint: GREENS[1] })
      for (let i = 0; i <= teeth; i++) {
        const s = Math.min(0.82, 0.08 + (0.72 * (i + (i % teeth ? r.range(-0.35, 0.35) : 0))) / teeth),
          [x, y, h] = at(s)
        p.m.vert(x, y + side * 0.01, h + 0.03, 0, side, 0, x * 5, 0, 0.5 + 0.3 * s)
        if (i < teeth) p.m.vert(x + (l * r.range(0.1, 0.8)) / teeth, y + side * r.range(-0.05, 0.35), h - (0.14 + l * 0.07) * r.range(0.45, 1.4) * (1 - s * 0.5), 0, side, 0, x * 5 + 1.6, 1.2, 0.55 + 0.35 * s) // prettier-ignore
      }
      for (let i = 0; i < teeth; i++) {
        const [a, b, c] = [f + 2 * i, f + 2 * i + 2, f + 2 * i + 1]
        if (side > 0) p.m.tri(a, b, c)
        else p.m.tri(a, c, b)
      }
    }
  return p
}
const slopeAt = (drop: number, s: number) => 2 * drop * (1.25 * s - 1) + 0.12
/** The fir, its foot in the origin. `path` is the bearing in radians (counter-clockwise from x) on which people pass: there no bough hangs lower than 2.2 m. */
export function fir(fine: boolean, path: number): Part {
  const p = new Part(),
    r = random('fir')
  if (!fine) {
    // from afar: a trunk and a dozen skirts with ragged hems, darker than the needles because no bough shades another here
    lathe(p.m, [0, 0, -0.3], [[0.62, 0], [0.45, 4], [0.05, TOP - 1]], 6, BARK) // prettier-ignore
    const N = 13
    for (let i = 0; i < N; i++) {
      const z = 2.6 + ((TOP - 3.4) * i) / N,
        R = reach(z),
        h = Math.min(((TOP - 3.4) / N) * 2.1, TOP - z)
      for (let k = 0; k < 16; k++) {
        const a = [k, k + 0.5, k + 1].map(q => ((q + i * 0.4) / 16) * Math.PI * 2),
          rim = R * r.range(0.88, 1.08),
          q = (b: number, s: number, up: number): V3 => [Math.cos(b) * s, Math.sin(b) * s, z + up]
        p.m.face([q(a[0], R * 0.72, 0.5), q(a[1], rim, 0), q(a[2], R * 0.72, 0.5), q(a[1], R * 0.12, h)], {
          mat: 'foliage',
          tint: GREENS[(i + k) % 5],
          k: 0.48,
        })
      }
    }
    lathe(p.m, [0, 0, TOP - 3.6], [[0.9, 0], [0, 3.6]], 6, { mat: 'foliage', tint: GREENS[0], k: 0.48 }) // prettier-ignore
    return p
  }
  lathe(p.m, [0, 0, -0.35], [[1.02, 0], [0.86, 0.4], [0.7, 0.9], [0.62, 2], [0.55, 4.5], [0.42, 11], [0.24, 19], [0.09, 26], [0.02, TOP + 0.3]], 16, BARK) // prettier-ignore
  lathe(p.hit, [0, 0, -0.3], [[0.66, 0], [0.62, 3.4]], 8, BARK) // prettier-ignore
  const kept = new Map<string, Part>(),
    of = (l: number, drop: number, fine: 0 | 1 | 2) => {
      const q = Math.max(0.6, Math.round(l / 0.45) * 0.45),
        key = `${fine} ${q.toFixed(2)} ${drop} ${Math.floor(r() * (fine === 2 ? 2 : 3))}`
      if (!kept.has(key)) kept.set(key, bough(key, q, drop, fine))
      return kept.get(key)!
    }
  let turn = 0
  for (let z = LOW; z < TOP - 0.5; z += z < 8 ? 0.5 : z < 19 ? 0.6 : z < 24 ? 0.46 : 0.34) {
    const up = (z - LOW) / (TOP - LOW),
      n = up < 0.8 ? 7 : 6
    for (let k = 0; k < n; k++) {
      const a = turn + ((k + r.range(-0.2, 0.2)) / n) * Math.PI * 2,
        over = Math.cos(a - path) > 0.2,
        // the lowest ones sink most, those near the top rise
        drop = z < 5 && over ? FLAT : up < 0.4 ? 0.16 : up < 0.7 ? 0.08 : up < 0.88 ? -0.1 : -0.4,
        l = (reach(z - drop * 4) + up * 0.35) * r.range(0.84, 1.08)
      p.put(of(l, drop, z < 6 ? 0 : z < 13 ? 1 : 2), [0, 0, z + r.range(-0.18, 0.18)], a)
    }
    turn += 2.39996 / 1.7
  }
  return p
}
