// Catmull–Clark, the way car bodies are modelled: a coarse cage of four-sided faces, weights on edges that shall stay crisp, and a
// smooth surface that follows from both. The cage is one half of a body mirrored at x = 0; the middle is as smooth as any other place.
// All points and normals are those of the limit surface, worked out exactly, so coarse and fine meshes lie on one and the same form.
import type { V3 } from './mesh.ts'

/** An edge of this weight or more stays sharp for good, and each side of it keeps its own normals. Below it: the smaller, the rounder. */
export const SHARP = 3
const pair = (a: number, b: number) => (a < b ? a * 65536 + b : b * 65536 + a)
const next = (h: number) => (h & ~3) | ((h + 1) & 3),
  before = (h: number) => (h & ~3) | ((h + 3) & 3)

export class Cage {
  pos: number[] = []
  /** Four corners per face, counter-clockwise from outside. */ faces: number[] = []
  /** What each face is part of. */ tags: string[] = []
  creases = new Map<number, number>()
  /** Corners the surface goes through without rounding them. */ hold = new Set<number>()
  add(p: V3): number {
    this.pos.push(p[0], p[1], p[2])
    return this.pos.length / 3 - 1
  }
  at(i: number): V3 {
    return [this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2]]
  }
  quad(a: number, b: number, c: number, d: number, tag: string) {
    this.faces.push(a, b, c, d)
    this.tags.push(tag)
  }
  /** Weight along a chain of corners: 0 smooth, 1 to 2 a fold with a soft edge, SHARP a hard one. A sharp crease may end anywhere. */
  crease(chain: readonly number[], w: number | ((i: number) => number)) {
    for (let i = 0; i + 1 < chain.length; i++) this.creases.set(pair(chain[i], chain[i + 1]), typeof w === 'number' ? w : w(i))
  }
}

/** The mesh at one step of the refinement. An edge with a single face lies in the mirror plane or is a rim. */
type Net = {
  n: number
  p: Float64Array
  /** Corners of the faces, four each. */ f: Int32Array
  /** Edges of the faces: number i joins corner i and the next. */ fe: Int32Array
  /** Both ends of each edge, and the faces beside it (-1: none). */ ev: Int32Array
  ef: Int32Array
  s: Float32Array
  /** 1 for an edge along a sharp crease. */ cut: Uint8Array
  /** What a corner is: a sum of the four below. */ is: Uint8Array
}
const MID = 1, // in the mirror plane
  HOLD = 2, // stays where it is
  DART = 4, // where a sharp crease ends: cut open on one side, smooth all around
  CUT = 8 // on one side of a sharp crease

/** Cuts the cage open along sharp edges, so that afterwards every corner has just one normal. `edge`: which edge of the cage it was. */
function open(c: Cage): { net: Net; edge: Int32Array; edges: number } {
  const F = c.faces,
    nc = F.length,
    up = Int32Array.from({ length: nc }, (_, i) => i),
    root = (i: number) => {
      while (up[i] !== i) i = up[i] = up[up[i]]
      return i
    },
    sides = new Map<number, number[]>(),
    n0 = c.pos.length / 3,
    ends = new Uint8Array(n0),
    cuts = new Uint8Array(n0)
  for (let h = 0; h < nc; h++) {
    const k = pair(F[h], F[next(h)]),
      l = sides.get(k)
    l ? l.push(h) : sides.set(k, [h])
  }
  for (const [k, l] of sides) {
    const [g, h] = l,
      a = F[g],
      b = F[next(g)]
    if (l.length === 2 && (c.creases.get(k) ?? 0) < SHARP) {
      up[root(g)] = root(next(h))
      up[root(next(g))] = root(h)
    } else if (l.length === 2 || c.pos[a * 3] !== 0 || c.pos[b * 3] !== 0) {
      ends[a]++
      ends[b]++
      if (l.length === 2) cuts[a] = cuts[b] = 1
    }
  }
  const id = new Map<number, number>(),
    from: number[] = [],
    f = Int32Array.from({ length: nc }, (_, h) => {
      const r = root(h)
      let v = id.get(r)
      if (v === undefined) {
        id.set(r, (v = from.length))
        from.push(F[h])
      }
      return v
    }),
    fe = new Int32Array(nc),
    ev: number[] = [],
    ef: number[] = [],
    s: number[] = [],
    cut: number[] = [],
    edge: number[] = []
  let count = 0
  for (const [k, l] of sides) {
    const w = c.creases.get(k) ?? 0,
      whole = l.length === 2 && w < SHARP
    for (const h of whole ? [l[0]] : l) {
      if (whole) fe[l[1]] = s.length
      fe[h] = s.length
      ev.push(f[h], f[next(h)])
      ef.push(h >> 2, whole ? l[1] >> 2 : -1)
      s.push(w < SHARP ? w : 0)
      cut.push(!whole && l.length === 2 ? 1 : 0)
      edge.push(count)
    }
    count++
  }
  const n = from.length,
    p = new Float64Array(n * 3),
    is = new Uint8Array(n)
  from.forEach((v, i) => {
    for (let k = 0; k < 3; k++) p[i * 3 + k] = c.pos[v * 3 + k]
    const mid = c.pos[v * 3] === 0,
      dart = cuts[v] && ends[v] === 1 && !mid
    // where three sharp edges meet, or one ends in the mirror plane beside another, nothing may be rounded
    is[i] = (mid ? MID : 0) | (c.hold.has(v) || ends[v] > (mid ? 1 : 2) ? HOLD : 0) | (dart ? DART : cuts[v] ? CUT : 0)
  })
  const net = { n, p, f, fe, ev: Int32Array.from(ev), ef: Int32Array.from(ef), s: Float32Array.from(s), cut: Uint8Array.from(cut), is }
  return { net, edge: Int32Array.from(edge), edges: count }
}

/** One step: every face becomes four. New corners are numbered old corners, then edges, then faces. */
function refine(m: Net): Net {
  const { n, p, f, fe, ev, ef, s, cut, is } = m,
    ne = s.length,
    nf = f.length / 4,
    nv = n + ne + nf,
    q = new Float64Array(nv * 3),
    E = n * 3,
    C = (n + ne) * 3,
    // sums over what surrounds each corner; in the mirror plane everything beside it counts twice and x cancels out
    near = new Float64Array(n * 3),
    face = new Float64Array(n * 3),
    fold = new Float64Array(n * 3),
    rim = new Float64Array(n * 3),
    faces = new Uint8Array(n),
    deg = new Float32Array(n),
    rims = new Uint8Array(n),
    folds = new Uint8Array(n),
    sharp = new Float32Array(n)
  for (let i = 0; i < nf; i++) {
    const a = f[i * 4] * 3,
      b = f[i * 4 + 1] * 3,
      c = f[i * 4 + 2] * 3,
      d = f[i * 4 + 3] * 3
    for (let k = 0; k < 3; k++) q[C + i * 3 + k] = (p[a + k] + p[b + k] + p[c + k] + p[d + k]) / 4
    for (let j = i * 4; j < i * 4 + 4; j++) {
      const v = f[j],
        w = is[v] & MID ? 2 : 1
      faces[v] += w
      for (let k = 0; k < 3; k++) face[v * 3 + k] += w * q[C + i * 3 + k]
    }
  }
  for (let e = 0; e < ne; e++) {
    const a = ev[e * 2],
      b = ev[e * 2 + 1],
      single = ef[e * 2 + 1] < 0,
      plane = single && !!(is[a] & is[b] & MID),
      isRim = single && !plane,
      g = C + ef[e * 2] * 3,
      h = single ? g : C + ef[e * 2 + 1] * 3,
      w = Math.min(1, s[e])
    for (let k = 0; k < 3; k++) {
      const half = (p[a * 3 + k] + p[b * 3 + k]) / 2
      q[E + e * 3 + k] = isRim ? half : (half / 2 + (q[g + k] + q[h + k]) / 4) * (1 - w) + half * w
    }
    if (plane) q[E + e * 3] = 0
    for (let d = 0; d < 2; d++) {
      const v = d ? b : a,
        o = (d ? a : b) * 3,
        // both sides of the cut that ends in a dart are one edge
        t = is[v] & MID && !plane ? 2 : isRim && is[v] & DART ? 0.5 : 1,
        creased = isRim || s[e] > 0
      deg[v] += t
      if (isRim && !(is[v] & DART)) rims[v] += t
      else if (creased) {
        folds[v] += isRim ? (rims[v] ? 0 : 1) : t
        if (isRim) rims[v] = 1
        sharp[v] += t * (isRim ? SHARP : s[e])
      }
      for (let k = 0; k < 3; k++) {
        const x = t * p[o + k]
        near[v * 3 + k] += x
        if (isRim && !(is[v] & DART)) rim[v * 3 + k] += x
        else if (creased) fold[v * 3 + k] += x
      }
    }
  }
  for (let v = 0; v < n; v++) {
    const d = deg[v],
      on = rims[v] && !(is[v] & DART),
      w = folds[v] > 1 ? Math.min(1, sharp[v] / folds[v]) : 0
    for (let k = 0, i = v * 3; k < 3; k++, i++)
      if (is[v] & HOLD) q[i] = p[i]
      else if (on) q[i] = (rim[i] + 6 * p[i]) / 8
      else
        q[i] = ((face[i] / faces[v] + near[i] / d + (d - 2) * p[i]) / d) * (1 - w) + (folds[v] === 2 ? (fold[i] + 6 * p[i]) / 8 : p[i]) * w
    if (is[v] & MID) q[v * 3] = 0
  }
  const F = new Int32Array(nf * 16),
    FE = new Int32Array(nf * 16),
    EV = new Int32Array((ne + nf * 2) * 4),
    EF = new Int32Array(EV.length).fill(-1),
    S = new Float32Array(EV.length / 2),
    CUTS = new Uint8Array(S.length),
    IS = new Uint8Array(nv)
  IS.set(is)
  for (let e = 0; e < ne; e++) {
    const a = ev[e * 2],
      b = ev[e * 2 + 1]
    EV[e * 4] = a
    EV[e * 4 + 1] = EV[e * 4 + 2] = n + e
    EV[e * 4 + 3] = b
    S[e * 2] = S[e * 2 + 1] = Math.max(0, s[e] - 1)
    CUTS[e * 2] = CUTS[e * 2 + 1] = cut[e]
    IS[n + e] = cut[e] ? CUT : ef[e * 2 + 1] < 0 ? is[a] & is[b] & MID : 0
  }
  for (let c = 0; c < nf * 4; c++) {
    const b = before(c),
      v = f[c],
      o = c * 4,
      mine = fe[c],
      last = fe[b]
    F[o] = v
    F[o + 1] = EV[(ne * 2 + c) * 2] = n + mine
    F[o + 2] = EV[(ne * 2 + c) * 2 + 1] = n + ne + (c >> 2)
    F[o + 3] = n + last
    FE[o] = mine * 2 + (ev[mine * 2] === v ? 0 : 1)
    FE[o + 1] = ne * 2 + c
    FE[o + 2] = ne * 2 + b
    FE[o + 3] = last * 2 + (ev[last * 2] === v ? 0 : 1)
    for (let d = o; d < o + 4; d++) EF[FE[d] * 2 + (EF[FE[d] * 2] < 0 ? 0 : 1)] = c
  }
  return { n: nv, p: q, f: F, fe: FE, ev: EV, ef: EF, s: S, cut: CUTS, is: IS }
}

/** Moves every corner to where endless refinement would take it, and finds the normal there. `into`: along the surface, away from a cut. */
function limit(m: Net): { p: Float64Array; n: Float64Array; into: Float64Array } {
  const { n, p, f, fe, ef, is } = m,
    P = new Float64Array(n * 3),
    N = new Float64Array(n * 3),
    into = new Float64Array(n * 3),
    start = new Int32Array(n).fill(-1),
    // what lies around a corner, counter-clockwise: e along the edges, d across the faces between them
    e = new Float64Array(3 * 40),
    d = new Float64Array(3 * 40),
    t = [0, 0, 0],
    u = [0, 0, 0]
  for (let c = 0; c < f.length; c++) if (start[f[c]] < 0 || ef[fe[c] * 2 + 1] < 0) start[f[c]] = c
  for (let v = 0; v < n; v++) {
    const i = v * 3
    let c = start[v],
      k = 0,
      rim = false
    for (;;) {
      const s = fe[before(c)],
        g = ef[s * 2] === c >> 2 ? ef[s * 2 + 1] : ef[s * 2],
        a = f[next(c)] * 3,
        b = f[next(next(c))] * 3
      for (let q = 0; q < 3; q++) {
        e[k * 3 + q] = p[a + q]
        d[k * 3 + q] = p[b + q]
      }
      k++
      if (g < 0) {
        const o = f[before(c)] * 3
        for (let q = 0; q < 3; q++) e[k * 3 + q] = p[o + q]
        rim = true
        break
      }
      for (c = g * 4; f[c] !== v;) c++
      if (c === start[v]) break
    }
    if (is[v] & DART) rim = false
    if (is[v] & MID) {
      // the other half of the ring is the reflection of this one: put it before, or after if the ring ends in the plane
      const last = e[k * 3] === 0
      rim = !(last && e[0] === 0)
      if (last)
        for (let j = 0; j < k; j++) {
          for (let q = 0; q < 3; q++) {
            const w = q ? 1 : -1
            e[(k + 1 + j) * 3 + q] = w * e[(k - 1 - j) * 3 + q]
            d[(k + j) * 3 + q] = w * d[(k - 1 - j) * 3 + q]
          }
        }
      else {
        for (let j = k; j >= 0; j--) for (let q = 0; q < 3; q++) e[(k + j) * 3 + q] = e[j * 3 + q]
        for (let j = k - 1; j >= 0; j--) for (let q = 0; q < 3; q++) d[(k + j) * 3 + q] = d[j * 3 + q]
        for (let j = 0; j < k; j++)
          for (let q = 0; q < 3; q++) {
            const w = q ? 1 : -1
            e[j * 3 + q] = w * e[(2 * k - j) * 3 + q]
            d[j * 3 + q] = w * d[(2 * k - 1 - j) * 3 + q]
          }
      }
      k *= 2
    }
    if (!rim && k === 4)
      for (let q = 0; q < 3; q++) {
        const [a, b, x, y] = [e[q], e[3 + q], e[6 + q], e[9 + q]],
          [g, h, r, s] = [d[q], d[3 + q], d[6 + q], d[9 + q]]
        t[q] = 4 * (a - x) + g + s - h - r
        u[q] = 4 * (b - y) + g + h - r - s
        P[i + q] = (16 * p[i + q] + 4 * (a + b + x + y) + g + h + r + s) / 36
      }
    else if (!rim) {
      const a = (2 * Math.PI) / k,
        A = 1 + Math.cos(a) + Math.cos(a / 2) * Math.sqrt(2 * (9 + Math.cos(a)))
      for (let q = 0; q < 3; q++) {
        let sum = k * k * p[i + q]
        t[q] = u[q] = 0
        for (let j = 0; j < k; j++) {
          const o = e[j * 3 + q],
            x = d[j * 3 + q]
          sum += 4 * o + x
          t[q] += A * Math.cos(a * j) * o + (Math.cos(a * j) + Math.cos(a * (j + 1))) * x
          u[q] += A * Math.sin(a * j) * o + (Math.sin(a * j) + Math.sin(a * (j + 1))) * x
        }
        P[i + q] = sum / (k * (k + 5))
      }
    } else {
      // on a rim: t runs along it, u across it into the surface
      const a = Math.PI / k,
        co = Math.cos(a),
        R = k > 1 ? (co + 1) / Math.sin(a) : 0
      for (let q = 0; q < 3; q++) {
        const o = p[i + q],
          x = e[q],
          y = e[k * 3 + q]
        t[q] = k > 1 ? x - y : x - o
        u[q] = k > 1 ? 4 * R * (co - 1) * o - R * (1 + 2 * co) * (x + y) + Math.sin(a) * d[q] : y - o
        for (let j = 1; j < k; j++) u[q] += 4 * Math.sin(j * a) * e[j * 3 + q] + (Math.sin(j * a) + Math.sin((j + 1) * a)) * d[j * 3 + q]
        P[i + q] = (x + 4 * o + y) / 6
      }
      if ((is[v] & (CUT | HOLD)) === CUT) {
        const w = (t[0] * u[0] + t[1] * u[1] + t[2] * u[2]) / (t[0] * t[0] + t[1] * t[1] + t[2] * t[2] || 1),
          [x, y, z] = [u[0] - w * t[0], u[1] - w * t[1], u[2] - w * t[2]],
          l = Math.hypot(x, y, z) || 1
        into[i] = is[v] & MID ? 0 : x / l
        into[i + 1] = y / l
        into[i + 2] = z / l
      }
    }
    if (is[v] & HOLD) for (let q = 0; q < 3; q++) P[i + q] = p[i + q]
    const x = t[1] * u[2] - t[2] * u[1],
      y = t[2] * u[0] - t[0] * u[2],
      z = t[0] * u[1] - t[1] * u[0],
      l = Math.hypot(x, y, z) || 1
    N[i] = x / l
    N[i + 1] = y / l
    N[i + 2] = z / l
    if (is[v] & MID) P[i] = N[i] = 0
  }
  return { p: P, n: N, into }
}

/** Fills the gap between two chains that run the same way, `b` to the left of `a` seen from outside. The numbers are places along both. */
function zip(a: number[], b: number[], ta: number[], tb: number[], tri: (a: number, b: number, c: number) => void) {
  let x = 0,
    y = 0
  while (x + 1 < a.length || y + 1 < b.length)
    if (y + 1 === b.length || (x + 1 < a.length && ta[x + 1] + ta[x] <= tb[y + 1] + tb[y])) tri(a[x], a[++x], b[y])
    else tri(a[x], b[y + 1], b[y++])
}
const STEPS = [[], [0, 4], [0, 2, 4], [], [0, 1, 2, 3, 4]],
  BETWEEN = [[], [], [2], [], [1, 2, 3]],
  /** The sides of a face in its net of 5 × 5 points: first point and step in rising order, then the same counter-clockwise. */
  SIDE = [
    [0, 1, 0, 1],
    [4, 5, 4, 5],
    [20, 1, 24, -1],
    [0, 5, 20, -5],
  ]

/** The smooth surface of a cage: a net of 5 × 5 points with normals on every face, of which a mesh takes as many as it needs. */
export class Surface {
  pos: Float64Array
  nor: Float64Array
  tags: string[]
  /** 25 points per face: across from corner 0 to 1, then in rows towards corner 3. */ grid: Int32Array
  /** At points on a sharp crease: along the surface, away from the crease. */ into: Float64Array
  /** Sharp creases: the side (four per face) to the left and to the right of each piece. */ private cuts: number[] = []
  private edge: Int32Array
  private edges: number
  private fe: Int32Array
  constructor(c: Cage) {
    const { net: a, edge, edges } = open(c),
      b = refine(a),
      l = limit(refine(b)),
      nf = a.f.length / 4,
      ne = a.s.length,
      B = b.n,
      D = B + b.s.length
    this.pos = l.p
    this.nor = l.n
    this.into = l.into
    this.tags = c.tags
    this.edge = edge
    this.edges = edges
    this.fe = a.fe
    this.grid = new Int32Array(nf * 25)
    const half = new Map<number, number>()
    for (let h = 0; h < nf * 4; h++)
      if (a.cut[a.fe[h]]) {
        const e = edge[a.fe[h]],
          g = half.get(e)
        g === undefined ? half.set(e, h) : this.cuts.push(g, h)
      }
    for (let i = 0; i < nf; i++) {
      const o = i * 4,
        [v0, v1, v2, v3] = [a.f[o], a.f[o + 1], a.f[o + 2], a.f[o + 3]],
        [e0, e1, e2, e3] = [a.fe[o], a.fe[o + 1], a.fe[o + 2], a.fe[o + 3]],
        half = (e: number, v: number) => B + e * 2 + (a.ev[e * 2] === v ? 0 : 1),
        x = B + ne * 2 + o,
        y = D + o
      // prettier-ignore
      this.grid.set([
        v0, half(e0, v0), a.n + e0, half(e0, v1), v1,
        half(e3, v0), y, x, y + 1, half(e1, v1),
        a.n + e3, x + 3, a.n + ne + i, x + 1, a.n + e1,
        half(e3, v3), y + 3, x + 2, y + 2, half(e1, v2),
        v3, half(e2, v3), a.n + e2, half(e2, v2), v2,
      ], i * 25)
    }
  }
  /** How far b is from what a straight edge from a to c shows at t: distance and turn of the normal, each as a share of what is allowed. */
  private off(a: number, b: number, c: number, t: number, tol: number, turn: number) {
    const { pos, nor } = this,
      [i, j, k] = [a * 3, b * 3, c * 3],
      x = pos[k] - pos[i],
      y = pos[k + 1] - pos[i + 1],
      z = pos[k + 2] - pos[i + 2],
      px = pos[j] - pos[i],
      py = pos[j + 1] - pos[i + 1],
      pz = pos[j + 2] - pos[i + 2],
      s = (px * x + py * y + pz * z) / (x * x + y * y + z * z || 1e-12),
      nx = nor[i] * (1 - t) + nor[k] * t,
      ny = nor[i + 1] * (1 - t) + nor[k + 1] * t,
      nz = nor[i + 2] * (1 - t) + nor[k + 2] * t,
      co = (nx * nor[j] + ny * nor[j + 1] + nz * nor[j + 2]) / (Math.hypot(nx, ny, nz) || 1)
    return Math.max(Math.hypot(px - s * x, py - s * y, pz - s * z) / tol, Math.sqrt(Math.max(0, 2 - 2 * co)) / turn)
  }
  /** How many pieces (1, 2 or 4) the five points from g on, `step` apart in the grid, need. */
  private pieces(g: number, step: number, tol: number, turn: number) {
    const G = this.grid,
      [a, b, c, d, e] = [G[g], G[g + step], G[g + 2 * step], G[g + 3 * step], G[g + 4 * step]],
      o = (x: number, y: number, z: number, t: number) => this.off(x, y, z, t, tol, turn) < 1
    return o(a, c, e, 0.5) && o(a, b, e, 0.25) && o(a, d, e, 0.75) ? 1 : o(a, b, c, 0.5) && o(c, d, e, 0.5) ? 2 : 4
  }
  /** Triangles that follow the surface within `tol` metres and `turn` radians of normal, without gaps between fine and coarse faces.
   *  `max`: most pieces along one side of a face. `fillet`: also fill the gap along sharp creases, for meshes whose points beside one are
   *  moved a little `into` the surface. */
  mesh(tol: number, turn: number, max: 1 | 2 | 4, fillet: boolean, each: (a: number, b: number, c: number, face: number) => void) {
    const { grid, fe, edge, nor, cuts } = this,
      nf = grid.length / 25,
      need = new Uint8Array(this.edges).fill(1),
      inner = new Uint8Array(nf * 2).fill(1),
      like = (a: number, b: number) => nor[a * 3] * nor[b * 3] + nor[a * 3 + 1] * nor[b * 3 + 1] + nor[a * 3 + 2] * nor[b * 3 + 2]
    for (let i = 0; i < nf && max > 1; i++) {
      const o = i * 25
      for (let k = 0; k < 4; k++) {
        const e = edge[fe[i * 4 + k]]
        need[e] = Math.max(need[e], Math.min(max, this.pieces(o + SIDE[k][0], SIDE[k][1], tol, turn)))
      }
      inner[i * 2] = Math.min(max, this.pieces(o + 10, 1, tol, turn))
      inner[i * 2 + 1] = Math.min(max, this.pieces(o + 2, 5, tol, turn))
    }
    for (let i = 0; i < nf; i++) {
      const o = i * 25,
        [n0, n1, n2, n3] = [need[edge[fe[i * 4]]], need[edge[fe[i * 4 + 1]]], need[edge[fe[i * 4 + 2]]], need[edge[fe[i * 4 + 3]]]],
        U = Math.max(n0, n2, inner[i * 2]),
        V = Math.max(n1, n3, inner[i * 2 + 1]),
        du = 4 / U,
        dv = 4 / V,
        even = n0 === U && n2 === U && n1 === V && n3 === V,
        at = (u: number, v: number) => grid[o + v * 5 + u],
        tri = (a: number, b: number, c: number) => each(a, b, c, i)
      if (even || (U > 1 && V > 1)) {
        const m = even ? 0 : 1
        for (let v = m * dv; v < 4 - m * dv; v += dv)
          for (let u = m * du; u < 4 - m * du; u += du) {
            const [a, b, c, d] = [at(u, v), at(u + du, v), at(u + du, v + dv), at(u, v + dv)]
            // the diagonal joins the two corners that face more alike: highlights break less
            if (like(a, c) >= like(b, d)) {
              tri(a, b, c)
              tri(a, c, d)
            } else {
              tri(a, b, d)
              tri(b, c, d)
            }
          }
      }
      if (even) continue
      const [b, r, t, l] = [STEPS[n0], STEPS[n1], STEPS[n2], STEPS[n3]],
        us = BETWEEN[U],
        vs = BETWEEN[V]
      if (V === 1)
        zip(
          b.map(u => at(u, 0)),
          t.map(u => at(u, 4)),
          b,
          t,
          tri,
        )
      else if (U === 1)
        zip(
          r.map(v => at(4, v)),
          l.map(v => at(0, v)),
          r,
          l,
          tri,
        )
      else {
        zip(
          b.map(u => at(u, 0)),
          us.map(u => at(u, dv)),
          b,
          us,
          tri,
        )
        zip(
          r.map(v => at(4, v)),
          vs.map(v => at(4 - du, v)),
          r,
          vs,
          tri,
        )
        zip(
          t.map(u => at(4 - u, 4)),
          us.map(u => at(4 - u, 4 - dv)),
          t,
          us,
          tri,
        )
        zip(
          l.map(v => at(0, 4 - v)),
          vs.map(v => at(du, 4 - v)),
          l,
          vs,
          tri,
        )
      }
    }
    for (let i = 0; i < cuts.length && fillet; i += 2) {
      const [g, h] = [cuts[i], cuts[i + 1]],
        step = STEPS[need[edge[fe[g]]]],
        side = (h: number, k: number) => grid[(h >> 2) * 25 + SIDE[h & 3][2] + SIDE[h & 3][3] * k]
      for (let k = 0; k + 1 < step.length; k++) {
        const [a, b, c, d] = [side(h, 4 - step[k]), side(h, 4 - step[k + 1]), side(g, step[k + 1]), side(g, step[k])]
        if (b !== c) each(a, b, c, g >> 2)
        if (a !== d) each(a, c, d, g >> 2)
      }
    }
  }
}
