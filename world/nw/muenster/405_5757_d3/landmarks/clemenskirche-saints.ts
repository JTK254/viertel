// The two saints of the front, each with a child: right of the door (north) Augustine with the burning heart and books, left of it (south)
// John of God, founder of the hospital brothers who lived here, giving his hand to one of the poor.
// Which saint is which: Max Geisberg, Die Stadt Münster, volume 6, 1941, page 446. The record of Foto Marburg in the Deutsche Digitale
// Bibliothek calls the northern one Saint Clement, but heart and book are the signs of Augustine. It dates the figure to 1745 to 1753;
// both were renewed in 1882 (Geisberg, page 436). No source names a sculptor, neither of the first figures nor of 1882. The church's
// design is Schlaun's (died 1773), and whoever carved here in 1882 has almost certainly been dead for more than 70 years.
// The outer walls stood after the bombs of 1944; no source found says whether the two were worked on again in the rebuilding.
// Free, simplified figures after two photographs: only pose and attributes follow them. Cloth, faces and hands are formulas; every
// fold is painted darker at its bottom, because the game's light alone does not reach into something this small.
import { Part } from '../../../../../kit/landmark.ts'
import { add, cross, sub, unit, type Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { box, Face, tube } from '../../../../../kit/shapes.ts'
import { leaf } from './clemenskirche-ornament.ts'

/** A little greyer than the walls: weather has washed the carved stone. */
const PALE: Paint = { mat: 'stone', tint: '#b9af9d' }
const TAU = Math.PI * 2,
  bell = (x: number, w: number) => Math.exp(-((x / w) ** 2)),
  mix = (list: readonly V2[], t: number) => {
    // height of a line through the points at t, softly rounded between them
    const i = Math.max(
        1,
        list.findIndex(q => q[0] >= t),
      ),
      [a, b] = [list[i - 1], list[i]],
      k = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])))
    return a[1] + (b[1] - a[1]) * k * k * (3 - 2 * k)
  }
/** A point of a surface and how light it is painted. */
type Spot = { p: V3; k: number }
/** Bent surface over s (up) and a (round, counter-clockwise from above) with soft normals. */
function cloth(m: Mesh, rows: number, cols: number, a0: number, a1: number, at: (s: number, a: number) => Spot, p: Paint = PALE) {
  m.paint(p)
  const id: number[][] = [],
    e = 0.012
  for (let i = 0; i <= rows; i++) {
    id.push([])
    for (let j = 0; j <= cols; j++) {
      const s = i / rows,
        a = a0 + ((a1 - a0) * j) / cols,
        q = at(s, a),
        n = unit(cross(sub(at(s, a + e).p, at(s, a - e).p), sub(at(Math.min(1, s + e), a).p, at(Math.max(0, s - e), a).p)))
      id[i].push(m.vert(...q.p, ...n, a * 0.2, s, q.k))
    }
  }
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      m.tri(id[i][j], id[i][j + 1], id[i + 1][j + 1])
      m.tri(id[i][j], id[i + 1][j + 1], id[i + 1][j])
    }
}
/** Smooth egg: curls, hands, bellies, stones. */
const egg = (m: Mesh, c: V3, r: V3, k = 1, rows = 5, cols = 8) =>
  cloth(m, rows, cols, 0, TAU, (s, a) => {
    const t = -1.5 + 3 * s
    return {
      p: [c[0] + Math.cos(a) * Math.cos(t) * r[0], c[1] + Math.sin(a) * Math.cos(t) * r[1], c[2] + Math.sin(t) * r[2]],
      k: k * (0.82 + 0.18 * s),
    }
  })
/** Head with brow, nose, sockets and mouth, looking `yaw` to its left (seen from outside: to the right) and `nod` down. */
function head(m: Mesh, c: V3, r: number, yaw: number, nod: number, beard: boolean, curls: number) {
  const [cy, sy, cn, sn] = [Math.cos(yaw), Math.sin(yaw), Math.cos(nod), Math.sin(nod)],
    to = ([x, y, z]: V3): V3 => {
      const [y1, z1] = [y * cn - z * sn, y * sn + z * cn]
      return [c[0] + (x * cy - y1 * sy) * r, c[1] + (x * sy + y1 * cy) * r, c[2] + z1 * r]
    }
  cloth(m, 14, 18, -Math.PI, Math.PI, (s, a) => {
    const t = -1.5 + 3 * s,
      [x, y, z] = [Math.sin(a) * Math.cos(t), -Math.cos(a) * Math.cos(t), Math.sin(t)],
      f = y < 0 ? 1 : 0,
      nose = f * bell(x, 0.17) * (z > -0.28 && z < 0.24 ? 1 - (z + 0.28) * 1.6 : 0),
      eye = f * (bell(x - 0.36, 0.17) + bell(x + 0.36, 0.17)) * bell(z - 0.17, 0.1),
      brow = f * bell(z - 0.34, 0.1) * bell(x, 0.6),
      lips = f * bell(z + 0.5, 0.05) * bell(x, 0.28),
      g = 1 + 0.2 * nose - 0.09 * eye + 0.05 * brow
    return { p: to([x * 0.8 * (z < 0 ? 1 + z * 0.25 : 1), y * 0.95 * g, z * 1.22]), k: 1 - 0.7 * eye - 0.55 * lips }
  })
  for (let i = 0; i < curls; i++) {
    // locks: from ear to ear over the back of the head, and round the brow
    const a = (i / curls) * TAU,
      up = 0.55 + 0.28 * Math.sin(i * 2.4) - (Math.sin(a) > 0 ? 0.35 : 0)
    egg(m, to([Math.cos(a) * 0.78, Math.sin(a) * 0.85, up]), [r * 0.27, r * 0.27, r * 0.3], i % 2 ? 0.86 : 0.98, 3, 6)
  }
  if (!beard) return
  for (const [x, z, l] of [
    [0, -0.95, 0.62],
    [0.3, -0.8, 0.5],
    [-0.3, -0.8, 0.5],
    [0.52, -0.5, 0.42],
    [-0.52, -0.5, 0.42],
    [0.13, -1.25, 0.45],
    [-0.13, -1.2, 0.45],
  ])
    egg(m, to([x, -0.72 + Math.abs(x) * 0.45, z]), [r * 0.2, r * 0.2, r * l], x ? 0.84 : 0.96, 4, 6)
}
/** Wide sleeve from the shoulder over the elbow to the wrist, and a hand with four fingers and a thumb. */
function arm(m: Mesh, q: [V3, V3, V3], r: number, reach: V3, curl = 0) {
  const [a, b, c] = q,
    path = [a, add(a, sub(b, a), 0.55), b, add(b, sub(c, b), 0.5), c]
  tube(m, path, i => r * [1.05, 1.0, 0.98, 1.0, 1.12][i], 9, PALE, true)
  const d = unit(reach),
    h = add(c, d, r * 0.85),
    side = unit(cross(d, [0, 0.3, 1]))
  egg(m, h, [r * 0.55, r * 0.5, r * 0.62], 0.98)
  for (let i = 0; i < 4; i++) {
    const s = (i - 1.5) * r * 0.25,
      f = add(add(h, d, r * 0.3), side, s),
      g = add(f, d, r * 0.5)
    tube(
      m,
      [f, g, [g[0] + d[0] * r * 0.3, g[1] + d[1] * r * 0.3 + curl * r * 0.3, g[2] + d[2] * r * 0.3 - curl * r * 0.4]],
      r * 0.19,
      5,
      PALE,
      true,
    )
  }
  tube(m, [add(h, side, r * 0.45), add(add(h, side, r * 0.75), d, r * 0.5)], r * 0.15, 5, PALE, true)
}

/** Robe from the feet to the neck. `lean` bends the body to one side, the knee on the other side presses through the cloth. */
type Robe = { h: number; foot: number; lean: number; pull: number; k?: number }
const WIDE: V2[] = [
    [0, 0.2],
    [0.1, 0.172],
    [0.42, 0.15],
    [0.62, 0.122],
    [0.8, 0.142],
    [0.92, 0.135],
    [0.975, 0.075],
    [1, 0.042],
  ],
  mid = (o: Robe, s: number): V2 => [o.lean * o.h * Math.sin(s * 2.7), -0.02 * o.h * Math.sin(s * 3.1)]
function robe(o: Robe, out = 0) {
  return (s: number, a: number): Spot => {
    const low = 1 - Math.min(1, s / 0.85),
      // round ridges with sharp valleys between them, slanting towards the hand that gathers the cloth
      w = (x: number) => Math.abs(Math.cos(x / 2)),
      twist = o.pull * (s - 0.2) * 2.2,
      f = 0.62 * w(9 * (a + twist) + 0.7) + 0.38 * w(15 * (a + twist * 0.6) + 2),
      side = o.lean > 0 ? -1 : 1,
      knee = bell(s - 0.36, 0.16) * Math.max(0, Math.cos(a + Math.PI / 2 - side * 0.5)) ** 2,
      deep = (0.07 + 0.26 * low ** 0.7) * (1 - 0.6 * knee),
      r = o.h * mix(WIDE, s) * (1 + deep * (f - 0.7) + 0.2 * knee) + out,
      c = mid(o, s)
    return {
      p: [c[0] + Math.cos(a) * r * 1.08, c[1] + Math.sin(a) * r * (0.8 - 0.1 * s), o.foot + s * o.h * 0.835],
      k: (o.k ?? 1) * Math.min(1, 0.22 + 0.85 * f + 0.3 * knee + 0.2 * s),
    }
  }
}
const rock = (m: Mesh, w: number, h: number, x = 0) => {
  for (let i = 0; i < 3; i++)
    box(m, [x + (i - 1) * 0.02, 0.02 * i, (h * i) / 3], w - i * 0.04, 0.42 - i * 0.03, h / 3 + 0.01, 0.06 * (i - 1), {
      ...(PALE as { mat: 'stone' }),
      k: 0.92 - (i % 2) * 0.12,
    })
}

/** Augustine as a bishop: mitre, beard, cope over his shoulders, a burning heart in the raised hand and a book against his hip. */
function augustine(): Part {
  const out = new Part(),
    m = out.m,
    o: Robe = { h: 1.98, foot: 0.17, lean: 0.03, pull: 0.25 },
    at = robe(o),
    H = o.h
  rock(m, 0.62, 0.17, 0.08)
  cloth(m, 24, 44, -Math.PI, Math.PI, at)
  // cope: open in front, reaching to the calves
  const over = robe({ ...o, pull: -0.1, k: 0.94 }, 0.045)
  cloth(m, 18, 34, -0.95, Math.PI + 0.75, (s, a) => over(0.12 + s * 0.83, a))
  for (const a of [-0.95, Math.PI + 0.75])
    tube(
      m,
      Array.from({ length: 10 }, (_, i): V3 => over(0.12 + (i / 9) * 0.82, a).p),
      0.028,
      6,
      PALE,
      true,
    )
  // clasp, and the ends of the stole
  const z = (s: number) => o.foot + s * H * 0.835,
    c = mid(o, 0.85)
  egg(m, [c[0], c[1] - 0.235, z(0.86)], [0.055, 0.03, 0.05])
  for (const s of [-1, 1])
    tube(
      m,
      [0.84, 0.7, 0.55, 0.4].map((t): V3 => {
        const q = at(t, -Math.PI / 2 + s * 0.22).p
        return [q[0], q[1] - 0.012, q[2]]
      }),
      0.024,
      5,
      PALE,
      true,
    )
  const top: V3 = [c[0] + 0.01, c[1] - 0.03, o.foot + H * 0.9]
  tube(
    m,
    [
      [c[0], c[1], z(0.96)],
      [top[0], top[1] + 0.01, top[2] - 0.03],
    ],
    0.062,
    8,
    PALE,
  )
  head(m, top, 0.112, 0.18, 0.1, true, 9)
  // mitre: two pointed shields leaning together
  const b = top[2] + 0.075
  for (const s of [-1, 1]) {
    const y = (d: number) => top[1] + s * d,
      q: V3[] = [
        [top[0] - 0.105, y(0.05), b],
        [top[0], y(0.112), b],
        [top[0] + 0.105, y(0.05), b],
        [top[0] + 0.125, y(0.03), b + 0.13],
        [top[0], y(0.02), b + 0.32],
        [top[0] - 0.125, y(0.03), b + 0.13],
        [top[0], y(0.105), b + 0.13],
      ]
    for (const [i, j, k] of [
      [0, 1, 6],
      [0, 6, 5],
      [1, 2, 3],
      [1, 3, 6],
      [6, 3, 4],
      [6, 4, 5],
    ])
      m.face(s < 0 ? [q[i], q[j], q[k]] : [q[k], q[j], q[i]], PALE)
    tube(m, [q[0], q[1], q[2]], 0.016, 5, PALE, true)
    tube(m, [q[1], q[6], q[4]], 0.012, 5, PALE, true)
  }
  // arms: his right one up with the heart, the left one round the book
  const sh = (s: number): V3 => [c[0] + s * 0.235, c[1] - 0.01, z(0.89)],
    up: V3 = [c[0] - 0.33, c[1] - 0.2, z(0.93)]
  arm(m, [sh(-1), [c[0] - 0.36, c[1] - 0.12, z(0.7)], up], 0.075, [0.1, -0.1, 1], 1)
  const heart: V3 = [up[0] + 0.02, up[1] - 0.035, up[2] + 0.17]
  egg(m, heart, [0.052, 0.045, 0.06])
  const flame = new Face([heart[0], heart[1], heart[2] + 0.02], [0, -1, 0])
  for (const [a, l] of [
    [90, 0.17],
    [66, 0.14],
    [114, 0.14],
    [42, 0.1],
    [138, 0.1],
  ])
    leaf(m, flame, 0, 0, a, l, 0.045, 0, 0.035)
  arm(m, [sh(1), [c[0] + 0.3, c[1] - 0.05, z(0.68)], [c[0] + 0.15, c[1] - 0.25, z(0.6)]], 0.075, [-0.5, -0.25, -0.75])
  box(m, [c[0] + 0.12, c[1] - 0.215, z(0.5)], 0.2, 0.07, 0.25, 0.25, { ...(PALE as { mat: 'stone' }), k: 0.9 })
  box(m, [c[0] + 0.12, c[1] - 0.22, z(0.5) + 0.015], 0.17, 0.085, 0.22, 0.25, PALE)
  // the tip of a shoe
  egg(m, [c[0] - 0.1, c[1] - 0.29, o.foot + 0.025], [0.05, 0.1, 0.035])
  return out
}
/** John of God as a monk: curls, a hood round his neck, one hand on his breast, the other held out to the child. */
function johnOfGod(): Part {
  const out = new Part(),
    m = out.m,
    o: Robe = { h: 1.98, foot: 0.17, lean: -0.035, pull: -0.45 },
    at = robe(o),
    H = o.h,
    z = (s: number) => o.foot + s * H * 0.835,
    c = mid(o, 0.85)
  rock(m, 0.66, 0.17)
  cloth(m, 26, 48, -Math.PI, Math.PI, at)
  // shoulder cape with its hood
  const cape = robe({ ...o, k: 0.95 }, 0.035)
  cloth(m, 8, 36, -Math.PI, Math.PI, (s, a) => {
    const q = cape(0.74 - 0.05 * Math.cos(a + Math.PI / 2) + s * (0.24 + 0.05 * Math.cos(a + Math.PI / 2)), a)
    return { p: q.p, k: q.k * (s < 0.1 ? 0.75 : 1) }
  })
  tube(
    m,
    Array.from({ length: 13 }, (_, i): V3 => {
      const a = (i / 12) * TAU
      return [c[0] + Math.cos(a) * 0.105, c[1] + Math.sin(a) * 0.1, z(0.965) + Math.sin(a) * 0.03]
    }),
    0.036,
    7,
    PALE,
  )
  const top: V3 = [c[0] + 0.015, c[1] - 0.02, o.foot + H * 0.925]
  tube(
    m,
    [
      [c[0], c[1], z(0.94)],
      [top[0], top[1] + 0.01, top[2] - 0.05],
    ],
    0.06,
    8,
    PALE,
  )
  head(m, top, 0.112, 0.75, 0.12, false, 15)
  const sh = (s: number): V3 => [c[0] + s * 0.23, c[1] - 0.01, z(0.88)]
  arm(m, [sh(-1), [c[0] - 0.33, c[1] - 0.08, z(0.68)], [c[0] - 0.12, c[1] - 0.24, z(0.78)]], 0.082, [0.8, -0.12, 0.3])
  arm(m, [sh(1), [c[0] + 0.31, c[1] - 0.06, z(0.69)], [c[0] + 0.2, c[1] - 0.24, z(0.55)]], 0.08, [0.15, -0.3, -0.9])
  // a fold of the robe drawn up and across to the hand
  for (const [d, r] of [
    [0, 0.034],
    [0.07, 0.026],
  ])
    tube(
      m,
      [
        [-0.75, 0.3 + d],
        [-1.15, 0.36 + d],
        [-1.57, 0.41 + d],
        [-2.0, 0.44 + d],
        [-2.5, 0.45 + d],
      ].map(([a, s]): V3 => at(s, a).p),
      r,
      6,
      PALE,
      true,
    )
  for (const s of [-1, 1]) egg(m, [c[0] + s * 0.09, c[1] - 0.28, o.foot + 0.022], [0.045, 0.1, 0.032])
  return out
}
/** Naked child of about a metre: sitting with one arm up, or standing and reaching for the saint's hand with both. */
function child(sits: boolean): Part {
  const out = new Part(),
    m = out.m,
    z0 = sits ? 0.24 : 0.47,
    limb = (q: V3[], r: number) => {
      tube(m, q, i => r * (1.1 - (0.4 * i) / (q.length - 1)), 7, PALE, true)
      egg(m, q[q.length - 1], [r * 0.85, r * 0.95, r * 0.8], 0.96, 4, 6)
    }
  if (sits) {
    egg(m, [0, 0.03, 0.1], [0.19, 0.17, 0.13], 0.8)
    limb(
      [
        [-0.06, 0, 0.23],
        [-0.13, -0.19, 0.25],
        [-0.13, -0.17, 0.05],
      ],
      0.052,
    )
    limb(
      [
        [0.06, 0, 0.23],
        [0.09, -0.2, 0.21],
        [0.02, -0.22, 0.02],
      ],
      0.052,
    )
  } else {
    limb(
      [
        [-0.05, 0, 0.46],
        [-0.05, -0.05, 0.25],
        [-0.04, 0, 0.03],
      ],
      0.055,
    )
    limb(
      [
        [0.05, 0, 0.46],
        [0.1, -0.05, 0.26],
        [0.13, 0.05, 0.05],
      ],
      0.055,
    )
    // cloth round his hips
    cloth(m, 6, 20, -Math.PI, Math.PI, (s, a) => {
      const f = Math.abs(Math.cos(a * 4 + s * 3)),
        r = 0.135 - s * 0.02 + 0.018 * f
      return { p: [Math.cos(a) * r, Math.sin(a) * r * 0.85, 0.33 + s * 0.2 + 0.02 * Math.cos(a)], k: 0.6 + 0.4 * f }
    })
  }
  egg(m, [0, -0.01, z0 + 0.07], [0.1, 0.088, 0.11])
  egg(m, [0, 0, z0 + 0.19], [0.105, 0.078, 0.12])
  head(m, [0, -0.02, z0 + 0.38], 0.082, sits ? 0.5 : -0.9, -0.35, false, 11)
  if (sits) {
    limb(
      [
        [-0.09, 0, z0 + 0.25],
        [-0.16, -0.06, z0 + 0.38],
        [-0.1, -0.08, z0 + 0.56],
      ],
      0.04,
    )
    limb(
      [
        [0.09, 0, z0 + 0.25],
        [0.17, -0.07, z0 + 0.14],
        [0.13, -0.16, z0 + 0.06],
      ],
      0.04,
    )
  } else {
    limb(
      [
        [-0.09, 0, z0 + 0.25],
        [-0.18, -0.09, z0 + 0.28],
        [-0.23, -0.1, z0 + 0.46],
      ],
      0.04,
    )
    limb(
      [
        [0.09, -0.02, z0 + 0.25],
        [0.03, -0.16, z0 + 0.2],
        [-0.13, -0.17, z0 + 0.22],
      ],
      0.04,
    )
  }
  return out
}
/** Fills a niche: Augustine right of the door, John of God left of it, and the child on the side of the door. */
export function saint(out: Part, side: number) {
  if (side > 0) {
    out.put(augustine(), [0.04, 0.15, 0], 0)
    out.put(child(true), [-0.23, -0.03, 0], 0.1)
  } else {
    out.put(johnOfGod(), [-0.07, 0.14, 0], 0)
    out.put(child(false), [0.25, -0.03, 0.04], 0)
  }
}
