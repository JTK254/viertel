// What grows wild here. The meadow on the forecourt is mown once a year: short in the picture of April 2025, dead stalks as high as a table in that of
// February 2026, so here it stands knee-high: grasses and herbs, some of them in flower, thick enough to hide the ground.
// Ivy covers the strip between cycle path and footpath and climbs the chestnuts. A few pieces of each are grown and laid side by side, each turned another way.
// And the round hedge beside the sign, clipped only now and then, so that its shoulders are soft and twigs stand out of it.
import { Part } from '../../../../../kit/landmark.ts'
import { cross, unit, type Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { prism, random, tube, type Random } from '../../../../../kit/shapes.ts'
import { blade } from '../../../../../kit/shore.ts'

const leaf = (tint: string): Paint => ({ mat: 'foliage', tint }),
  GRASS = ['#4d5d2b', '#58692f', '#46582a', '#626f38', '#716f42'].map(leaf),
  HERB = ['#4d5f2c', '#586a33', '#62713a'].map(leaf),
  DRY = ['#6f6340', '#62573a'].map(leaf),
  STRAW = ['#a07a4c', '#8a6a42', '#ad8856', '#77603f'].map(leaf),
  HEADS = ['#bdb89f', '#a98d38', '#7d637d', '#8f8461'].map(leaf)
const TURN = 6.2832

/** An upright herb: a stalk with small leaves going up it, and on some a flat head of flowers. */
function herb(p: Part, x: number, y: number, h: number, r: Random) {
  const m = p.m,
    dir = r() * TURN,
    lean = r.range(0.02, 0.12)
  m.paint(r.chance(0.2) ? r.pick(DRY) : r.pick(HERB))
  blade(m, x, y, -0.05, h, dir, lean, 0.014)
  const n = 4 + Math.floor(r() * 3)
  for (let i = 0; i < n; i++) {
    const k = 0.28 + (i / n) * 0.6
    blade(
      m,
      x + Math.cos(dir) * lean * k * k,
      y + Math.sin(dir) * lean * k * k,
      h * k - 0.05,
      r.range(0.06, 0.11),
      dir + i * 2.4,
      r.range(0.09, 0.17),
      r.range(0.028, 0.05),
      0.3,
    )
  }
  if (!r.chance(0.42)) return
  const [X, Y, Z, R] = [x + Math.cos(dir) * lean, y + Math.sin(dir) * lean, h - 0.06, r.range(0.03, 0.055)],
    head = r.pick(HEADS)
  for (const [k, z] of [
    [1, 0],
    [0.6, 0.02],
  ])
    m.face(
      Array.from(
        { length: 6 },
        (_, i) => [X + Math.cos((i / 6) * TURN + z * 20) * R * k, Y + Math.sin((i / 6) * TURN + z * 20) * R * k, Z + z] as V3,
      ),
      head,
      [],
      undefined,
      [0, 0, 1],
    )
}
/** One square metre and a little more, so that neighbours reach into each other. */
function patch(seed: string, tall: number): Part {
  const p = new Part(),
    r = random(seed)
  for (let i = 0; i < 46; i++) {
    p.m.paint(r.chance(0.12) ? r.pick(DRY) : r.pick(GRASS))
    blade(
      p.m,
      r.range(-0.62, 0.62),
      r.range(-0.62, 0.62),
      -0.05,
      tall * r.range(0.32, 0.88),
      r() * TURN,
      r.range(0.08, 0.4),
      r.range(0.016, 0.034),
    )
  }
  for (let i = 0; i < 13; i++) herb(p, r.range(-0.6, 0.6), r.range(-0.6, 0.6), tall * r.range(0.62, 1.05), r)
  return p
}
const within = (x: number, y: number, ring: readonly V2[]) => {
  let c = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = [ring[i], ring[j]]
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c
  }
  return c
}
/** Fills `ring` with the meadow. `at` says where a point of the block lies in the landmark. */
export function meadow(out: Part, ring: readonly V2[], at: (x: number, y: number) => V3) {
  const r = random('meadow'),
    kinds = [0.6, 0.68, 0.52, 0.64].map((h, i) => patch(`meadow ${i}`, h)),
    xs = ring.map(q => q[0]),
    ys = ring.map(q => q[1])
  for (let y = Math.min(...ys); y < Math.max(...ys); y += 0.98)
    for (let x = Math.min(...xs); x < Math.max(...xs); x += 0.98) {
      const [X, Y] = [x + r.range(0.2, 0.75), y + r.range(0.2, 0.75)]
      if (within(X, Y, ring)) out.put(r.pick(kinds), at(X, Y), r() * TURN)
    }
}
/** What grows at the foot of a post where no mower gets to. */
export function weeds(seed: string, size = 1): Part {
  const p = new Part(),
    r = random(seed)
  for (let i = 0; i < 9; i++) {
    const a = r() * TURN
    p.m.paint(r.chance(0.35) ? r.pick(DRY) : r.pick(GRASS))
    blade(
      p.m,
      Math.cos(a) * 0.06,
      Math.sin(a) * 0.06,
      -0.02,
      r.range(0.07, 0.2) * size,
      a,
      r.range(0.08, 0.2) * size,
      r.range(0.012, 0.022),
    )
  }
  return p
}
/** Fine grass in the joints of a pavement: hand-high at most, yellowish, spread along the joint. */
export function sprouts(seed: string): Part {
  const p = new Part(),
    r = random(seed)
  for (let i = 0; i < 34; i++) {
    const [u, v] = [r.range(-0.09, 0.09) * r.range(0.3, 1), r.range(-0.022, 0.022)]
    p.m.paint(r.chance(0.4) ? r.pick(DRY) : r.pick(GRASS))
    blade(p.m, u, v, -0.012, r.range(0.012, 0.05), r() * TURN, r.range(0.03, 0.075), r.range(0.004, 0.0075))
  }
  return p
}
/** A dead tuft of grass that stays at the foot of a post over the winter, and the old leaves it has caught. */
export function hay(seed: string): Part {
  const p = new Part(),
    r = random(seed)
  for (let i = 0; i < 90; i++) {
    const a = r() * TURN,
      d = r.range(0.03, 0.17)
    p.m.paint(r.pick(STRAW))
    blade(p.m, Math.cos(a) * d, Math.sin(a) * d, -0.02, r.range(0.05, 0.17), a + r.range(-1, 1), r.range(0.1, 0.28), r.range(0.007, 0.013))
  }
  for (let i = 0; i < 34; i++) {
    const a = r() * TURN,
      d = 0.1 + 0.34 * Math.sqrt(r())
    p.m.paint(r.pick(FALLEN))
    ivyLeaf(
      p.m,
      [Math.cos(a) * d, Math.sin(a) * d, 0.012 + 0.03 * r()],
      unit([r.range(-0.4, 0.4), r.range(-0.4, 0.4), 1]),
      r() * TURN,
      r.range(0.05, 0.09),
      r.range(0.75, 1),
    )
  }
  return p
}
const FALLEN = ['#5b4028', '#6d4c2f', '#4a3523', '#7a5a38'].map(leaf)
const IVY = ['#62803a', '#6f8f42', '#7d9c4c', '#55713a', '#92aa5c'].map(leaf),
  // on the trunks it stands in the shade of the crowns
  SHADED = ['#4f6a2e', '#5b7737', '#668240', '#47602b', '#748f49'].map(leaf),
  IVY_BODY = leaf('#4c6430'),
  CLOAK = leaf('#3a4d24')
/** One leaf of ivy: a kite of two triangles, folded a little along its middle. `n` is where it looks. */
function ivyLeaf(m: Mesh, c: V3, n: V3, dir: number, s: number, shade: number) {
  const h: V3 = [Math.cos(dir), Math.sin(dir), 0],
    d = h[0] * n[0] + h[1] * n[1],
    a = unit([h[0] - n[0] * d, h[1] - n[1] * d, -n[2] * d]),
    b = cross(n, a),
    at = (u: number, v: number, w: number): V3 => [
      c[0] + (a[0] * u + b[0] * v + n[0] * w) * s,
      c[1] + (a[1] * u + b[1] * v + n[1] * w) * s,
      c[2] + (a[2] * u + b[2] * v + n[2] * w) * s,
    ],
    f = m.verts
  // lit from the sky like the mass it is part of, not each like a mirror of its own
  const l = unit([n[0], n[1], n[2] + 0.6])
  for (const [u, v, w] of [
    [-0.45, 0, 0],
    [0, -0.48, -0.14],
    [0.55, 0, 0],
    [0, 0.48, -0.14],
  ]) {
    // prettier-ignore
    const p = at(u, v, w)
    m.vert(p[0], p[1], p[2], l[0], l[1], l[2], p[0], p[1], shade)
  }
  m.tri(f, f + 1, f + 2)
  m.tri(f, f + 2, f + 3)
}
/** A piece of the carpet, 1.15 m of a strip `w` wide that runs along x, about `H` high. */
export function ivy(seed: string, w: number, H = 0.36): Part {
  const p = new Part(),
    r = random(seed),
    n = Math.round((w + H) * 1.15 * 78),
    bump = [r.range(0, 6), r.range(0, 6)],
    // the pieces meet at their ends, so the humps die down there
    top = (x: number, v: number) =>
      (1 - Math.abs(v) ** 3) *
      H *
      (1 + (0.28 * Math.sin(x * 4 + bump[0]) + 0.2 * Math.sin(v * 5 + bump[1])) * Math.cos(Math.min(1, Math.abs(x) / 0.6) * 1.57))
  // a dark body under the leaves
  const X = [-0.6, -0.3, 0, 0.3, 0.6],
    V = [-1, -0.8, -0.45, 0, 0.45, 0.8, 1]
  for (let i = 0; i + 1 < X.length; i++)
    for (let k = 0; k + 1 < V.length; k++) {
      const q = (x: number, v: number): V3 => [x, (v * w) / 2, top(x, v) - 0.03]
      p.m.face([q(X[i], V[k]), q(X[i + 1], V[k]), q(X[i + 1], V[k + 1])], IVY_BODY)
      p.m.face([q(X[i], V[k]), q(X[i + 1], V[k + 1]), q(X[i], V[k + 1])], IVY_BODY)
    }
  for (let i = 0; i < n; i++) {
    const [x, v] = [r.range(-0.6, 0.6), r.range(-1, 1)],
      side = Math.abs(v) ** 3,
      z = Math.max(0.03, top(x, v) + r.range(-0.03, 0.08)),
      nrm = unit([r.range(-0.55, 0.55), Math.sign(v) * side * 1.3 + r.range(-0.5, 0.5), 1])
    p.m.paint(r.pick(IVY))
    ivyLeaf(p.m, [x, (v * w) / 2, z], nrm, r() * TURN, r.range(0.075, 0.13), 0.62 + 0.38 * Math.min(1, z / H))
  }
  // a few shoots of other things that come through it
  for (let i = 0; i < 5; i++) {
    p.m.paint(r.pick(GRASS))
    blade(
      p.m,
      r.range(-0.55, 0.55),
      r.range(-0.4, 0.4) * w,
      H * 0.3,
      H * 0.7 + r.range(0.1, 0.36),
      r() * TURN,
      r.range(0.05, 0.25),
      r.range(0.012, 0.03),
      0.4,
    )
  }
  return p
}
/** Old leaves blown together: `n` of them round a place, up to `long` away along `dir` and `wide` across it. */
export function leaves(m: Mesh, r: Random, [x, y, z]: V3, n: number, long: number, wide: number, dir: number) {
  const [c, s] = [Math.cos(dir), Math.sin(dir)]
  for (let i = 0; i < n; i++) {
    const [u, v] = [r.range(-long, long) * r.range(0.5, 1), r.range(-wide, wide) * r.range(0.3, 1)]
    m.paint(r.pick(FALLEN))
    ivyLeaf(
      m,
      [x + u * c - v * s, y + u * s + v * c, z + r.range(0, 0.02)],
      unit([r.range(-0.5, 0.5), r.range(-0.5, 0.5), 1]),
      r() * TURN,
      r.range(0.05, 0.09),
      r.range(0.75, 1),
    )
  }
}
const LOW = ['#5c6f35', '#6d8040', '#4f6330', '#7a8747', '#455729'].map(leaf),
  MAT = leaf('#33431f'),
  // green in summer, but with a breath of red in it
  RUSTY = ['#575a32', '#645a38', '#4f5a30', '#6b5f3c', '#5a6234'].map(leaf)
/** Low shrubs grown together into a carpet between two borders of as many points each, up to `H` high over `z`: small leaves in upright sprays over a humped
 *  body. Along `outer` it leans against a wall, along `inner` it rounds off to the ground. */
export function thicket(
  m: Mesh,
  seed: string,
  outer: readonly V2[],
  inner: readonly V2[],
  z: number,
  H: number,
  fine: boolean,
  rusty = false,
) {
  const r = random(seed),
    w = [r.range(0, 6), r.range(0, 6), r.range(0, 6)],
    N = outer.length - 1,
    spot = (u: number, v: number): V2 => {
      const i = Math.min(N - 1, Math.floor(u)),
        f = u - i,
        [p, q] = [outer, inner].map(l => [0, 1].map(k => l[i][k] + (l[i + 1][k] - l[i][k]) * f))
      return [p[0] + (q[0] - p[0]) * v, p[1] + (q[1] - p[1]) * v]
    },
    top = (u: number, v: number) => {
      const [x, y] = spot(u, v),
        humps = 0.84 + 0.09 * Math.sin(x * 2.3 + w[0]) * Math.sin(y * 1.9 + w[1]) + 0.07 * Math.sin(x * 5.1 + y * 3.7 + w[2]),
        end = Math.min(u, N - u)
      return (
        H *
        humps *
        (1 - 0.32 * Math.max(0, 1 - v / 0.12) ** 2) *
        (1 - 0.86 * Math.max(0, 1 - (1 - v) / 0.17) ** 2) *
        (1 - 0.7 * Math.max(0, 1 - end / 0.16) ** 2)
      )
    },
    V = [0, 0.07, 0.2, 0.42, 0.64, 0.8, 0.9, 0.96, 1],
    rows = fine ? N * 5 : N,
    first = m.verts
  m.paint(MAT)
  for (let i = 0; i <= rows; i++)
    for (const v of V) {
      const u = (i / rows) * N,
        [x, y] = spot(u, v),
        h = top(u, v)
      m.vert(x, y, z - 0.04 + Math.max(0, h - (fine ? 0.05 : 0)), 0, 0, 1, x, y, fine ? 0.6 + 0.4 * (h / H) : 1.2)
    }
  const n = V.length,
    [p, q, s] = [spot(0, 0), spot(1, 0), spot(0, 1)],
    left = (q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]) > 0
  for (let i = 0; i < rows; i++)
    for (let k = 0; k + 1 < n; k++) {
      const [e, f, g, h] = [i * n + k, (i + 1) * n + k, (i + 1) * n + k + 1, i * n + k + 1].map(j => first + j)
      if (left) (m.tri(e, f, g), m.tri(e, g, h))
      else (m.tri(e, g, f), m.tri(e, h, g))
    }
  if (!fine) return
  for (let i = 0; i < N; i++) {
    const [a, b, c, d] = [outer[i], outer[i + 1], inner[i + 1], inner[i]],
      area = Math.abs((c[0] - a[0]) * (d[1] - b[1]) - (d[0] - b[0]) * (c[1] - a[1])) / 2
    for (let k = Math.round(area * 200); k > 0; k--) {
      const [u, v] = [i + r(), r.range(-0.015, 1.01)],
        [x, y] = spot(Math.min(N, u), v),
        h = top(Math.min(N, u), Math.max(0, Math.min(1, v))),
        shoot = r.chance(0.08) ? r.range(0.03, 0.1) : r.range(-0.045, 0.03),
        up = Math.max(0.02, h - 0.03 + shoot)
      m.paint(r.pick(rusty ? RUSTY : LOW))
      // sprays stand up rather than lie: each leaf leans some way or other
      ivyLeaf(m, [x, y, z + up], unit([r.range(-0.9, 0.9), r.range(-0.9, 0.9), 0.8]), r() * TURN, r.range(0.045, 0.088), 0.55 + 0.45 * Math.min(1, up / (0.85 * H))) // prettier-ignore
    }
  }
}
const PRIVET = ['#434f22', '#4c5927', '#52602b', '#3e4b1f', '#566330'].map(leaf),
  // brownish, but still more green than red: the game shows such leaves half as bright as others
  TWIG = ['#555630', '#5e5f36'].map(leaf),
  PRIVET_BODY = leaf('#2c3819'),
  EVERGREEN = ['#33442a', '#3c4e30', '#455833', '#2e3e25', '#52643b'].map(leaf),
  FRESH = ['#64763f', '#5b6d39'].map(leaf),
  HEDGE_BODY = leaf('#1d2716')
/** The body under the leaves of a hedge: a skin over `at`, once round in `turn`, through the heights K. Its normals run smoothly round it, so that the sun fades out along
 *  the hedge; on flat facets it would end at an upright line. `round` is its length in metres. */
function skin(
  m: Mesh,
  at: (a: number, k: number, d?: number) => V3,
  turn: number,
  round: number,
  N: number,
  K: readonly number[],
  d: number,
  p: Paint,
) {
  m.paint(p)
  const w = K.length,
    P = Array.from({ length: N }, (_, i) => K.map(k => at((i / N) * turn, k, d))),
    sum = P.map(row => row.map((): [number, number, number] => [0, 0, 0])),
    up = P[0].map((q, i, all) => (i ? Math.hypot(q[0] - all[i - 1][0], q[1] - all[i - 1][1], q[2] - all[i - 1][2]) : 0)),
    tris: [n: V3, ...corners: V2[]][] = []
  for (let i = 0; i < N; i++)
    for (let j = 0; j + 1 < w; j++)
      for (const c of [
        [
          [i, j],
          [i + 1, j],
          [i + 1, j + 1],
        ],
        [
          [i, j],
          [i + 1, j + 1],
          [i, j + 1],
        ],
      ] as V2[][]) {
        // prettier-ignore
        const [q, e, f] = c.map(([x, y]) => P[x % N][y]),
          n = cross([e[0] - q[0], e[1] - q[1], e[2] - q[2]], [f[0] - q[0], f[1] - q[1], f[2] - q[2]])
        // on the middle of a round top all corners meet in one point
        if (Math.hypot(...n) < 1e-7) continue
        tris.push([n, ...c])
        for (const [x, y] of c) for (const o of [0, 1, 2]) sum[x % N][y][o] += n[o]
      }
  const first = m.verts
  for (let j = 1; j < w; j++) up[j] += up[j - 1]
  for (let i = 0; i <= N; i++)
    for (let j = 0; j < w; j++) {
      const [q, s] = [P[i % N][j], sum[i % N][j]],
        n = Math.hypot(...s) < 1e-7 ? [0, 0, 1] : unit(s)
      m.vert(q[0], q[1], q[2], n[0], n[1], n[2], (i / N) * round, up[j])
    }
  for (const [n, ...c] of tris) {
    const s = c.map(([x, y]) => sum[x % N][y])
    // what folds over at a bend lies under its neighbours
    if (s.some(v => v[0] * n[0] + v[1] * n[1] + v[2] * n[2] <= 0)) continue
    const [q, e, f] = c.map(([x, y]) => first + x * w + y)
    m.tri(q, e, f)
  }
}
/** A round hedge of radius `R` and height `h`: a dark body, and small leaves all over it. */
export function bush(seed: string, R: number, h: number, long = 1): Part {
  const p = new Part(),
    r = random(seed),
    w = [r.range(0, 6), r.range(0, 6), r.range(0, 6)],
    /** A point of the outside: `a` round, `k` from the foot (0) over the shoulder (0.62) to the middle of the top (1). */
    at = (a: number, k: number, d = 0): V3 => {
      const up = Math.min(1, k / 0.62),
        // upright sides, a shoulder like a quarter of a circle, then almost flat
        t = Math.max(0, (up - 0.72) / 0.28) * 1.57,
        q = k < 0.62 ? 0.94 + 0.06 * Math.min(1, up / 0.4) - 0.14 * (1 - Math.cos(t)) : 0.86 * (1 - (k - 0.62) / 0.38),
        z = k < 0.62 ? 0.74 * Math.min(1, up / 0.72) + 0.2 * Math.sin(t) : 0.94 + 0.06 * Math.sin(Math.min(1, (k - 0.62) / 0.3) * 1.57),
        n = 1 + 0.035 * Math.sin(a * 3 + w[0]) + 0.025 * Math.sin(a * 7 + w[1] + z * 3) + 0.02 * Math.sin(a * 13 + z * 7 + w[2]),
        s = q * R * n + d * (k < 0.62 ? 1 : 0.25)
      return [Math.cos(a) * s, Math.sin(a) * s * long, z * h * (1 + 0.03 * Math.sin(a * 2 + q * 5 + w[1])) + (k < 0.62 ? 0 : d)]
    },
    N = 34,
    K = [0, 0.22, 0.44, 0.5, 0.56, 0.62, 0.72, 0.85, 1]
  skin(p.m, at, TURN, (TURN * R * (1 + long)) / 2, N, K, -Math.min(0.05, R * 0.12), PRIVET_BODY)
  // a second skin inside, which nobody sees: the shadow of the outer one begins a hand behind it and would leave a bright line at the foot
  skin(p.m, at, TURN, (TURN * R * (1 + long)) / 2, N, [0, 0.44], -Math.min(0.24, R * 0.4), PRIVET_BODY)
  // leaves lie in flat sprays one over the other, with dark gaps between them: five rows up the side, then rings on the top
  const kinds = (tip: number, shade: number) => [0, 1, 2].map(i => spray(`${seed} ${tip} ${i}`, tip, shade, PRIVET, TWIG, 57, 0.97)),
    top = kinds(1, 1),
    /** Nobody looks onto the middle of the top. */ thin = [0, 1].map(i => spray(`${seed} thin ${i}`, 1, 1, PRIVET, TWIG, 30, 1)),
    rows: [k: number, reach: number, kinds: Part[]][] = [
      [0.065, 0.95, kinds(0, 0.72)],
      [0.2, 1, kinds(0.01, 0.86)],
      [0.34, 1, kinds(0.04, 0.96)],
      [0.484, 0.97, kinds(0.2, 1)],
      [0.589, 0.88, kinds(0.62, 1)],
      [0.632, 0.84, kinds(0.8, 1)],
      ...[0.76, 0.62, 0.48, 0.34, 0.2, 0.07].map((s): [number, number, Part[]] => [1 - (0.38 * s) / 0.86, s, s > 0.55 ? top : thin]),
    ]
  for (const [k, reach, parts] of rows) {
    const n = Math.max(3, Math.round((TURN * R * reach * (1 + long)) / 2 / 0.42))
    for (let i = 0; i < n; i++) {
      const g = ((i + r.range(0.3, 0.7)) / n) * TURN
      p.put(r.pick(parts), at(g, k + r.range(-0.02, 0.02)), Math.atan2(Math.cos(g), -Math.sin(g)) + r.range(-0.12, 0.12))
    }
  }
  return p
}
/** A dense evergreen hedge that nobody has cut to a line: `path` is its middle, `R` half its depth, `h` its height along the path (0 to 1). Its ends are round. */
export function hedgerow(seed: string, path: readonly V2[], R: number, h: (t: number) => number, privet = false, leaves = 78): Part {
  const p = new Part(),
    r = random(seed),
    w = [r.range(0, 6), r.range(0, 6), r.range(0, 6)],
    lens = path.slice(1).map((q, i) => Math.hypot(q[0] - path[i][0], q[1] - path[i][1])),
    L = lens.reduce((a, b) => a + b, 0),
    round = 2 * L + TURN * R,
    /** Once round the outline: the point of the middle line that belongs to it, the way out from there, and how far along the path it lies. */
    foot = (u: number): [x: number, y: number, nx: number, ny: number, t: number] => {
      let s = (((u % 1) + 1) % 1) * round
      const mid = (d: number): [number, number, number, number] => {
          let i = 0
          for (; i + 1 < lens.length && d > lens[i]; i++) d -= lens[i]
          const [ux, uy] = [(path[i + 1][0] - path[i][0]) / lens[i], (path[i + 1][1] - path[i][1]) / lens[i]]
          return [path[i][0] + ux * d, path[i][1] + uy * d, ux, uy]
        },
        cap = (d: number, a: number): [number, number, number, number, number] => {
          const [x, y, ux, uy] = mid(d)
          return [x, y, ux * Math.cos(a) - uy * Math.sin(a), uy * Math.cos(a) + ux * Math.sin(a), d / L]
        }
      if (s < L) return cap(s, -TURN / 4)
      s -= L
      if (s < (TURN / 2) * R) return cap(L, s / R - TURN / 4)
      s -= (TURN / 2) * R
      if (s < L) return cap(L - s, TURN / 4)
      return cap(0, (s - L) / R + TURN / 4)
    },
    // upright sides, a shoulder, then almost flat, as with the round shrubs
    at = (u: number, k: number, d = 0): V3 => {
      const [x, y, nx, ny, t] = foot(u),
        up = Math.min(1, k / 0.62),
        q = Math.max(0, (up - 0.66) / 0.34) * 1.57,
        s = k < 0.62 ? 0.9 + 0.1 * Math.min(1, up / 0.45) - 0.18 * (1 - Math.cos(q)) : 0.82 * (1 - (k - 0.62) / 0.38),
        z = k < 0.62 ? 0.72 * Math.min(1, up / 0.66) + 0.21 * Math.sin(q) : 0.93 + 0.07 * Math.sin(Math.min(1, (k - 0.62) / 0.3) * 1.57),
        a = u * round,
        n = 1 + 0.05 * Math.sin(a * 0.9 + w[0]) + 0.04 * Math.sin(a * 2.3 + w[1] + z * 3) + 0.03 * Math.sin(a * 5.1 + z * 7 + w[2]),
        g = s * R * n + d * (k < 0.62 ? 1 : 0.25)
      return [x + nx * g, y + ny * g, z * h(t) * (1 + 0.035 * Math.sin(a * 0.7 + s * 5 + w[1])) + (k < 0.62 ? 0 : d)]
    },
    N = Math.round(round / 0.45),
    K = [0, 0.2, 0.4, 0.48, 0.55, 0.62, 0.72, 0.85, 1]
  skin(p.m, at, 1, round, N, K, -0.06, HEDGE_BODY)
  // the skin inside, for the shadow at the foot
  skin(p.m, at, 1, round, N, [0, 0.4], -0.24, HEDGE_BODY)
  // four rows of sprays up the sides, the last on the shoulder, and two rings on the top
  const kinds = (tip: number, shade: number) =>
      [0, 1, 2].map(i =>
        spray(`${seed} ${tip} ${i}`, tip, shade, privet ? PRIVET : EVERGREEN, privet ? TWIG : FRESH, leaves, Math.sqrt(78 / leaves)),
      ),
    rows: [k: number, reach: number, kinds: Part[]][] = [
      [0.1, 0.94, kinds(0, 0.68)],
      [0.27, 1, kinds(0.02, 0.86)],
      [0.42, 1, kinds(0.14, 0.98)],
      [0.56, 0.9, kinds(0.55, 1)],
      [0.7, 0.65, kinds(0.96, 1)],
      [0.87, 0.28, kinds(1, 1)],
    ]
  for (const [k, reach, parts] of rows) {
    const n = Math.round((2 * L + TURN * R * reach) / 0.42)
    for (let i = 0; i < n; i++) {
      const u = (i + r.range(0.3, 0.7)) / n,
        // the ring lies at the same places along the path as the outline, only nearer to its middle
        [, , nx, ny] = foot(u)
      p.put(r.pick(parts), at(u, k + r.range(-0.03, 0.03)), Math.atan2(nx, -ny) + r.range(-0.12, 0.12))
    }
  }
  return p
}
const YEW = ['#2f4531', '#374f38', '#40583f', '#293c2b', '#4b6547'].map(leaf),
  TIPS = ['#5d7a50', '#557149'].map(leaf),
  YEW_BODY = leaf('#1a261b')
/** Short shoots on 40 × 34 cm of a clipped yew, looking to -y and pointing up. `tip` is how far the place leans back, from 0 on an upright side to 1 on the flat top. */
function shoots(seed: string, tip: number, shade: number, n: number): Part {
  const p = new Part(),
    m = p.m,
    r = random(seed),
    [c, s] = [Math.cos((tip * TURN) / 4), Math.sin((tip * TURN) / 4)],
    /** From across, up along the surface and out of it into the frame of the plant. */
    lay = (x: number, up: number, out: number): V3 => [x, s * up - c * out, c * up + s * out]
  for (let i = 0; i < n; i++) {
    const [x, up, d] = [r.range(-0.22, 0.22), r.range(-0.24, 0.13), r.range(-0.045, 0.02)],
      a = r.range(-0.8, 0.8) * (1 + tip),
      [l, w, rise] = [r.range(0.11, 0.19), r.range(0.017, 0.026), r.range(0.2, 0.75)],
      [dx, dy] = [Math.sin(a), Math.cos(a)],
      lean = r.range(-0.5, 0.5),
      q = [[0, -1], [0, 1], [1, 0]].map(([k, e]) => lay(x + dx * k * l + dy * e * w, up + dy * k * l - dx * e * w, d + rise * l * k + lean * e * w)), // prettier-ignore
      v = unit(lay(lean * -dy + r.range(-0.2, 0.2), 0.35 * (1 - tip) + lean * dx + r.range(-0.2, 0.2), 1)),
      light = shade * r.range(0.85, 1)
    m.paint(r.chance(0.08) ? r.pick(TIPS) : r.pick(YEW))
    const k = m.verts
    q.forEach((o, j) => m.vert(o[0], o[1], o[2], v[0], v[1], v[2], j / 3, j % 2, light * (j === 2 ? 1 : 0.6)))
    m.tri(k, k + 1, k + 2)
  }
  return p
}
/** A yew clipped to a round head that stands on the ground like half an egg: `R` its radius, `h` its height. From afar only its body. */
export function dome(seed: string, R: number, h: number, fine: boolean): Part {
  const p = new Part(),
    r = random(seed),
    w = [r.range(0, 6), r.range(0, 6)],
    /** A point of the outside: `a` round, `k` from the foot (0) to the crown (1). */
    at = (a: number, k: number, d = 0): V3 => {
      const [c, s] = [Math.max(0, Math.cos((k * TURN) / 4)), Math.sin((k * TURN) / 4)],
        n = 1 + 0.045 * Math.sin(a * 3 + w[0] + k * 4) + 0.03 * Math.sin(a * 5 + w[1] - k * 7),
        q = R * n * c ** 0.85 * (0.92 + 0.08 * Math.min(1, k / 0.2)) + d * c
      return [Math.cos(a) * q, Math.sin(a) * q, h * s * (1 + 0.02 * Math.sin(a * 2 + w[1]) * c) + d * s]
    }
  if (!fine) {
    skin(p.m, at, TURN, TURN * R, 9, [0, 0.3, 0.65, 1], 0, YEW[1])
    return p
  }
  skin(p.m, at, TURN, TURN * R, 20, [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1], -0.05, YEW_BODY)
  // the skin inside, for the shadow at the foot
  skin(p.m, at, TURN, TURN * R, 20, [0, 0.3], -0.2, YEW_BODY)
  const kinds = [0, 0.25, 0.5, 0.75, 1].map(tip =>
      [0, 1, 2].map(i => shoots(`${seed} ${tip} ${i}`, tip, 0.72 + 0.28 * Math.min(1, tip * 1.6), 58)),
    ),
    rows = Math.round((1.2 * Math.hypot(R, h)) / 0.31)
  for (let j = 0; j < rows; j++) {
    const k = (j + 0.45) / rows,
      [c, s] = [Math.cos((k * TURN) / 4), Math.sin((k * TURN) / 4)],
      n = Math.max(3, Math.round((TURN * R * c ** 0.85) / 0.36)),
      lean = (Math.atan2(s * R, c * h) * 4) / TURN
    for (let i = 0; i < n; i++) {
      const g = ((i + r.range(0.3, 0.7)) / n) * TURN
      p.put(
        r.pick(kinds[Math.round(lean * 4)]),
        at(g, k + r.range(-0.02, 0.02)),
        Math.atan2(Math.cos(g), -Math.sin(g)) + r.range(-0.12, 0.12),
      )
    }
  }
  return p
}
/** `n` leaves on half a metre of hedge, looking to -y. `tip` is how far the place leans back: 0 on an upright side, 1 on the flat top. */
function spray(seed: string, tip: number, shade: number, main: readonly Paint[], few: readonly Paint[], n: number, size: number): Part {
  const p = new Part(),
    r = random(seed),
    [c, s] = [Math.cos((tip * TURN) / 4), Math.sin((tip * TURN) / 4)]
  for (let i = 0; i < n; i++) {
    const [x, up, d] = [r.range(-0.27, 0.27), r.range(-0.24, 0.24), r.chance(0.07) ? r.range(0.05, 0.1) : r.range(-0.03, 0.08)]
    p.m.paint(r.chance(0.03 + 0.13 * tip) ? r.pick(few) : r.pick(main))
    ivyLeaf(
      p.m,
      [x, s * up - c * d, c * up + s * d],
      // leaves of one spray lie much alike, else each sparkles for itself
      unit([r.range(-0.38, 0.38), -c + r.range(-0.38, 0.38), s * 2 + r.range(0.5, 1.2)]),
      r() * TURN,
      size * r.range(0.046, 0.074),
      shade * r.range(0.85, 1),
    )
  }
  return p
}
/** Ivy that climbs a trunk of `R` metres to `h`, thick at the foot and thinner above, and leaves the side at `bare` free. */
export function climber(seed: string, R: number, h: number, bare: number): Part {
  const p = new Part(),
    r = random(seed),
    n = Math.round(h * 250)
  for (let i = 0; i < n; i++) {
    const k = r() ** 1.35,
      z = k * h,
      a = r() * TURN
    if (Math.cos(a - bare) > 0.97 - k * 0.85 && r.chance(0.9)) continue
    const q = R * (1.12 - 0.07 * Math.min(4, z)) + r.range(0.01, 0.07) * (1.2 - k)
    p.m.paint(r.pick(SHADED))
    ivyLeaf(
      p.m,
      [Math.cos(a) * q, Math.sin(a) * q, z],
      unit([Math.cos(a) + r.range(-0.4, 0.4), Math.sin(a) + r.range(-0.4, 0.4), r.range(0.1, 0.8)]),
      r() * TURN,
      r.range(0.08, 0.14),
      r.range(0.7, 1),
    )
  }
  return p
}
/** The trunk of an old chestnut with its fork, and the ivy that wraps it: up to `up` metres, and less far where it looks to `bare`. The kit grows crown and twigs above it. */
export function chestnut(seed: string, R: number, fork: number, up: number, bare: number): Part {
  const p = new Part(),
    r = random(seed),
    BARK: Paint = { mat: 'bark', tint: '#84766a' },
    sway = r() * TURN,
    axis = (z: number): V3 => {
      const lean = 0.035 * Math.sqrt(Math.max(0, z))
      return [Math.cos(sway + z * 0.5) * lean, Math.sin(sway + z * 0.5) * lean, z]
    },
    Z = [-0.25, 0.2, 0.7, 1.6, 2.8, fork - 0.5, fork + 0.15],
    W = [1.5, 1.22, 1.06, 1, 0.98, 1.05, 0.8]
  tube(p.m, Z.map(axis), i => W[i] * R, 14, BARK)
  // four or five limbs as thick as trees, that rise steeply from one place
  const n = r.chance(0.5) ? 4 : 5
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TURN + sway + r.range(-0.25, 0.25),
      out = r.range(0.85, 1.5),
      at = (q: number, z: number): V3 => [Math.cos(a) * q, Math.sin(a) * q, fork + z],
      thick = R * r.range(0.4, 0.52)
    tube(
      p.m,
      [at(R * 0.42, -0.6), at(R * 0.72, 0.1), at(R + out * 0.3, 1.1), at(R + out * 0.62, 2.6), at(R + out, 5.2)],
      i => thick * [1.05, 1, 0.86, 0.72, 0.4][i],
      8,
      BARK,
    )
  }
  // ivy: a dark body, ragged at the top, with leaves all over it
  const K = 18,
    high = Array.from({ length: K }, (_, i) => {
      const a = (i / K) * TURN,
        open = Math.max(0, Math.cos(a - bare))
      return up * (1 - 0.72 * open ** 2) * r.range(0.78, 1.05)
    }),
    ring = (i: number, k: number): V3 => {
      const a = (i / K) * TURN,
        z = high[i % K] * k,
        q = R * (z < 0.7 ? 1.5 - 0.6 * z : 1.06) + 0.075 * (1 - k ** 3) + 0.005,
        o = axis(Math.max(0, z))
      return [o[0] + Math.cos(a) * q, o[1] + Math.sin(a) * q, z - (k ? 0 : 0.1)]
    }
  for (let i = 0; i < K; i++)
    for (const [k0, k1] of [
      [0, 0.3],
      [0.3, 0.7],
      [0.7, 1],
    ]) {
      // prettier-ignore
      p.m.face([ring(i, k0), ring(i + 1, k0), ring(i + 1, k1)], CLOAK)
      p.m.face([ring(i, k0), ring(i + 1, k1), ring(i, k1)], CLOAK)
    }
  const mean = high.reduce((s, h) => s + h, 0) / K
  for (let i = 0, count = Math.round(mean * TURN * R * 150); i < count; i++) {
    const a = r() * TURN,
      h = high[Math.floor((a / TURN) * K) % K],
      // single shoots run ahead of the rest
      k = r.chance(0.07) ? r.range(1, 1.2) : r() ** 0.9,
      z = k * h,
      o = axis(z),
      q = R * (z < 0.7 ? 1.5 - 0.6 * z : 1.06) + 0.075 * Math.max(0, 1 - k ** 3) + r.range(0.01, 0.07)
    p.m.paint(r.pick(SHADED))
    ivyLeaf(
      p.m,
      [o[0] + Math.cos(a) * q, o[1] + Math.sin(a) * q, z],
      unit([Math.cos(a) + r.range(-0.4, 0.4), Math.sin(a) + r.range(-0.4, 0.4), r.range(0.1, 0.8)]),
      r() * TURN,
      r.range(0.09, 0.16),
      r.range(0.72, 1),
    )
  }
  prism(
    p.hit,
    Array.from({ length: 8 }, (_, i): V2 => [Math.cos((i / 8) * TURN) * R * 1.05, Math.sin((i / 8) * TURN) * R * 1.05]),
    -0.2,
    fork,
  )
  return p
}
