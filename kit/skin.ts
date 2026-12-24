// The skin of a body as triangles that can be trimmed: outlines drawn in a flat view (front, side, rear) are cut exactly into it, so that
// lamps, panes and black parts are crisp whatever the mesh below looks like, and lie flush at every level of detail.
import earcut from 'earcut'
import { add, cross, dot, sub, unit, type Mesh, type Paint, type V2, type V3 } from './mesh.ts'
import type { Surface } from './subdiv.ts'

/** A flat picture of the body. Each coordinate is a sum of x, y, z and a constant; `turn` is -1 if u runs to the viewer's left. */
export type View = { u: readonly number[]; v: readonly number[]; turn: 1 | -1 }
/** Points of the skin in the order of a line on it. */
export type Chain = { ids: number[]; closed: boolean }
export type Spot = { p: V3; n: V3 }

const mixed = (a: number, b: number, t: number) => a + (b - a) * t
/** Outline with rounded corners, as few points as keep it within `tol`. Each corner may say as its third number how far before and after
 *  it the rounding begins. */
export function rounded(points: readonly (readonly number[])[], tol: number, open = false): V2[] {
  const o: V2[] = [],
    n = points.length
  points.forEach(([u, v, r = 0], i) => {
    if (r <= 0 || (open && (i === 0 || i === n - 1))) return o.push([u, v])
    const [a, b] = [points[(i + n - 1) % n], points[(i + 1) % n]].map(([a, b]) => {
        const k = Math.min(0.499, r / (Math.hypot(a - u, b - v) || 1))
        return [mixed(u, a, k), mixed(v, b, k)]
      }),
      // how far the curve stays away from its corner
      off = Math.hypot(a[0] - 2 * u + b[0], a[1] - 2 * v + b[1]) / 4,
      steps = off < tol ? 0 : Math.ceil(Math.sqrt(off / tol))
    if (!steps) return o.push([u, v])
    for (let j = 0; j <= steps; j++) {
      const t = j / steps,
        [x, y, z] = [(1 - t) ** 2, 2 * t * (1 - t), t * t]
      o.push([x * a[0] + y * u + z * b[0], x * a[1] + y * v + z * b[1]])
    }
  })
  // points on straight pieces say nothing
  return o.filter(([u, v], i) => {
    if (open && (i === 0 || i === o.length - 1)) return true
    const [a, b] = [o[(i + o.length - 1) % o.length], o[(i + 1) % o.length]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1])
    return l < 1e-9 || Math.abs((b[0] - a[0]) * (v - a[1]) - (b[1] - a[1]) * (u - a[0])) / l > tol * 0.2
  })
}
const area = (r: readonly V2[]) => r.reduce((s, [u, v], i) => s + u * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * v, 0) / 2

/** Chains from pieces given as start, end, start, end …; two chains may touch in a point. */
function linked(ends: readonly number[]): Chain[] {
  const out = new Map<number, number[]>(),
    more = new Map<number, number>(),
    chains: Chain[] = []
  for (let i = 0; i < ends.length; i += 2) {
    const [a, b] = [ends[i], ends[i + 1]],
      l = out.get(a)
    l ? l.push(b) : out.set(a, [b])
    more.set(a, (more.get(a) ?? 0) + 1)
    more.set(b, (more.get(b) ?? 0) - 1)
  }
  const walk = (s: number) => {
    const ids = [s]
    for (let i = out.get(s)?.pop(); i !== undefined; i = out.get(i)?.pop()) {
      if (i === s) return chains.push({ ids, closed: true })
      ids.push(i)
    }
    if (ids.length > 1) chains.push({ ids, closed: false })
  }
  for (const [s, n] of more) for (let k = 0; k < n; k++) walk(s)
  for (const [s, l] of out) while (l.length) walk(s)
  return chains
}
const inTriangle = (x: number, y: number, ax: number, ay: number, bx: number, by: number, cx: number, cy: number) =>
  (bx - ax) * (y - ay) > (by - ay) * (x - ax) && (cx - bx) * (y - by) > (cy - by) * (x - bx) && (ax - cx) * (y - cy) > (ay - cy) * (x - cx)
/** Two points as one number, small enough for the machine to handle it as a whole one. No skin has as many points as this. */
const PAIR = 32768,
  /** What a wrong normal costs against a wrong place: one degree off shows as much as five millimetres. */ SHINE = (0.005 / 0.0175) ** 2

type Hit = { /** Where along the outline: corner number and share of the way to the next. */ s: number; id: number }
type Door = { id: number; hit?: Hit; comes?: boolean }
export class Skin {
  pos: number[] = []
  nor: number[] = []
  tri: number[] = []
  /** What each triangle is. */ tag: string[] = []
  private pictures = new Map<View, number[]>()
  private parts: Map<string, number[]> | null = null
  private same: Int32Array | null = null
  private tall: number[] = []
  /** Points that stay, and the lowest level of detail at which they still do. */ private held = new Map<number, number>()

  /** Takes as many triangles from a surface as it needs to be followed within `tol` metres and `turn` radians. With `fillet` metres,
   *  sharp creases get a narrow strip that catches the light. */
  constructor(s?: Surface, tol = 0, turn = 0, max: 1 | 2 | 4 = 1, fillet = 0) {
    if (!s) return
    const id = new Int32Array(s.pos.length / 3).fill(-1),
      take = (i: number) => {
        if (id[i] < 0) {
          id[i] = this.pos.length / 3
          for (let k = i * 3; k < i * 3 + 3; k++) {
            this.pos.push(s.pos[k] + fillet * s.into[k])
            this.nor.push(s.nor[k])
          }
        }
        return id[i]
      }
    s.mesh(tol, turn, max, fillet > 0, (a, b, c, face) => {
      this.tri.push(take(a), take(b), take(c))
      this.tag.push(s.tags[face])
    })
  }
  /** Shares points, normals and held points with the original: only cut, rename and thin a copy, never press or hold it. */
  copy(): Skin {
    const o = new Skin()
    o.pos = this.pos
    o.nor = this.nor
    o.tri = [...this.tri]
    o.tag = [...this.tag]
    o.same = this.same
    o.held = this.held
    return o
  }
  spot(i: number): Spot {
    const { pos: p, nor: n } = this
    return { p: [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]], n: [n[i * 3], n[i * 3 + 1], n[i * 3 + 2]] }
  }
  /** New point inside triangle a, b, c. */
  private blend(a: number, b: number, c: number, wb: number, wc: number): number {
    const { pos: p, nor: n } = this,
      wa = 1 - wb - wc,
      x = wa * n[a * 3] + wb * n[b * 3] + wc * n[c * 3],
      y = wa * n[a * 3 + 1] + wb * n[b * 3 + 1] + wc * n[c * 3 + 1],
      z = wa * n[a * 3 + 2] + wb * n[b * 3 + 2] + wc * n[c * 3 + 2],
      l = Math.sqrt(x * x + y * y + z * z) || 1
    for (let k = 0; k < 3; k++) p.push(wa * p[a * 3 + k] + wb * p[b * 3 + k] + wc * p[c * 3 + k])
    n.push(x / l, y / l, z / l)
    return p.length / 3 - 1
  }

  /** Points at the same place count as one here: both sides of a sharp crease have their own. */
  private places(): Int32Array {
    const { pos } = this,
      n = pos.length / 3
    if (this.same?.length === n) return this.same
    // a table with room for twice as many, the place in it follows from the rounded position; as many points have round numbers, the
    // borders of the rounding lie at odd ones
    const size = 1 << (33 - Math.clz32(n)),
      table = new Int32Array(size).fill(-1),
      R = new Int32Array(n * 3),
      o = new Int32Array(n)
    for (let i = 0; i < n * 3; i++) R[i] = Math.round(pos[i] * 5e4 + 0.2871)
    for (let i = 0; i < n; i++) {
      const [x, y, z] = [R[i * 3], R[i * 3 + 1], R[i * 3 + 2]]
      let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & (size - 1)
      for (let j = table[h]; j >= 0 && (R[j * 3] !== x || R[j * 3 + 1] !== y || R[j * 3 + 2] !== z); j = table[h]) h = (h + 1) & (size - 1)
      if (table[h] < 0) table[h] = i
      o[i] = table[h]
    }
    return (this.same = o)
  }
  /** The edge of what has one of these tags, or of the whole skin, as chains with it to their left. The mirror plane is no edge. */
  edge(tags?: readonly string[]): Chain[] {
    const w = this.places(),
      { tri, tag, pos } = this,
      list = tags ? this.of(tags) : Array.from(tag, (_, t) => t),
      has = new Set<number>(),
      after: number[] = []
    for (const last of [false, true])
      for (const t of list)
        for (let k = 0; k < 3; k++) {
          const a = w[tri[t * 3 + k]],
            b = w[tri[t * 3 + ((k + 1) % 3)]]
          if (a === b) continue
          if (!last) has.add(a * PAIR + b)
          else if (!has.has(b * PAIR + a) && (pos[a * 3] !== 0 || pos[b * 3] !== 0)) after.push(a, b)
        }
    return linked(after)
  }
  /** What lies to the left of each piece of a chain. */
  beside({ ids }: Chain): string[] {
    const w = this.places(),
      { tri, tag } = this,
      on = new Uint8Array(w.length),
      found = new Map<number, string>()
    for (const i of ids) on[i] = 1
    for (let t = 0; t < tag.length; t++)
      for (let k = 0; k < 3; k++) {
        const [a, b] = [w[tri[t * 3 + k]], w[tri[t * 3 + ((k + 1) % 3)]]]
        if (on[a] && on[b]) found.set(a * PAIR + b, tag[t])
      }
    return ids.slice(1).map((b, i) => found.get(ids[i] * PAIR + b) ?? '')
  }
  /** Gives tags other names, so that parts that look the same from afar can be thinned as one. */
  rename(names: Record<string, string>): this {
    this.tag = this.tag.map(t => names[t] ?? t)
    this.parts = null
    return this
  }
  /** Moves points that look sideways, straight out or in: `to` gives the new x of a place. The light on them follows from the slope of that,
   *  so it is as smooth as the function. Edges too long to show it within `bend` radians at their height get new points first. */
  press(to: (x: number, y: number, z: number) => number, bend: (z: number) => number): this {
    const { pos, nor, tri, tag } = this,
      same = [...this.places()],
      n = same.length,
      /** Where points go and how the light falls on them there, six numbers each. */ L: number[] = [],
      /** A place on the skin with its normal, and what becomes of it. */ q = new Float64Array(6),
      r = new Float64Array(6),
      /** How often what a triangle is part of has been split. */ deep = tag.map(() => 0),
      /** The ends of the edge that a new point halves. */ ends: number[] = [],
      /** 0: looks elsewhere, 1: stays, 2: moves. */ way: number[] = [],
      h = 1e-4,
      shift = () => {
        const x = q[0],
          y = q[1],
          z = q[2],
          nx = q[3],
          now = nx > 0.3 ? to(x, y, z) : x
        r.set(q)
        if (now === x) return
        // how far out the skin comes for each metre to the rear and up
        const s = (to(x - (q[4] / nx) * h, y + h, z) - now) / h,
          t = (to(x - (q[5] / nx) * h, y, z + h) - now) / h,
          l = Math.sqrt(1 + s * s + t * t)
        r[0] = now
        r[3] = 1 / l
        r[4] = -s / l
        r[5] = -t / l
      },
      note = () => {
        L.push(r[0], r[1], r[2], r[3], r[4], r[5])
        way.push(q[3] < 0.3 ? 0 : r[0] === q[0] ? 1 : 2)
      },
      long = (a: number, b: number) => {
        const x = pos[a * 3] - pos[b * 3],
          y = pos[a * 3 + 1] - pos[b * 3 + 1],
          z = pos[a * 3 + 2] - pos[b * 3 + 2]
        return Math.sqrt(x * x + y * y + z * z)
      },
      /** Goes to a share u of the way between two points, on a curve that leaves both along the skin. */
      between = (a: number, b: number, u: number) => {
        const i = a * 3,
          j = b * 3,
          l = long(a, b) || 1e-9,
          ex = (pos[j] - pos[i]) / l,
          ey = (pos[j + 1] - pos[i + 1]) / l,
          ez = (pos[j + 2] - pos[i + 2]) / l,
          mx = nor[i] * (1 - u) + nor[j] * u,
          my = nor[i + 1] * (1 - u) + nor[j + 1] * u,
          mz = nor[i + 2] * (1 - u) + nor[j + 2] * u,
          on = mx * ex + my * ey + mz * ez,
          k = Math.sqrt((mx - on * ex) ** 2 + (my - on * ey) ** 2 + (mz - on * ez) ** 2) || 1,
          x = (mx - on * ex) / k,
          y = (my - on * ey) / k,
          z = (mz - on * ez) / k,
          // how it climbs at both ends, and here
          lean = (i: number) => {
            const v = -(nor[i] * ex + nor[i + 1] * ey + nor[i + 2] * ez) / Math.max(0.1, nor[i] * x + nor[i + 1] * y + nor[i + 2] * z)
            return Math.max(-1, Math.min(1, v))
          },
          s = lean(i),
          t = lean(j),
          out = l * u * (1 - u) * (s * (1 - u) - t * u),
          c = s * (1 - u) * (1 - 3 * u) - t * u * (2 - 3 * u),
          d = Math.sqrt(1 + c * c)
        q[0] = pos[i] + (pos[j] - pos[i]) * u + out * x
        q[1] = pos[i + 1] + (pos[j + 1] - pos[i + 1]) * u + out * y
        q[2] = pos[i + 2] + (pos[j + 2] - pos[i + 2]) * u + out * z
        q[3] = (x - c * ex) / d
        q[4] = (y - c * ey) / d
        q[5] = (z - c * ez) / d
        shift()
      },
      /** Is a straight edge good enough at a share u of its way? */
      fits = (a: number, b: number, u: number, turn: number) => {
        between(a, b, u)
        const i = a * 6 + 3,
          j = b * 6 + 3,
          x = L[i] * (1 - u) + L[j] * u,
          y = L[i + 1] * (1 - u) + L[j + 1] * u,
          z = L[i + 2] * (1 - u) + L[j + 2] * u
        return 2 - (2 * (x * r[3] + y * r[4] + z * r[5])) / Math.sqrt(x * x + y * y + z * z) < turn * turn
      },
      /** Does a long edge between two points that stay lead over places that move? */
      crosses = (a: number, b: number) => {
        const [i, j] = [a * 3, b * 3],
          [dx, dy, dz] = [pos[j] - pos[i], pos[j + 1] - pos[i + 1], pos[j + 2] - pos[i + 2]]
        if (dx * dx + dy * dy + dz * dz < 0.0036) return false
        for (let u = 0.25; u < 1; u += 0.25) {
          const x = pos[i] + dx * u
          if (to(x, pos[i + 1] + dy * u, pos[i + 2] + dz * u) !== x) return true
        }
        return false
      },
      add = (a: number, b: number): number => {
        between(a, b, 0.5)
        pos.push(q[0], q[1], q[2])
        nor.push(q[3], q[4], q[5])
        note()
        ends.push(a, b)
        return same.push(same.length) - 1
      },
      /** The points on edges; -1: none. Points on a sharp crease have a second one at the same place, with a normal of its own. */
      halves = new Map<number, number>(),
      twins = new Map<number, number>(),
      middle = (a: number, b: number, may: boolean): number => {
        if (!way[a] && !way[b]) return -1
        if (same[a] > same[b]) [a, b] = [b, a]
        if (way[a] < 2 && way[b] < 2 && !crosses(a, b)) return -1
        const key = same[a] * PAIR + same[b]
        let i = halves.get(key)
        if (i === undefined) {
          const l = may ? long(a, b) : 0,
            turn = bend((pos[a * 3 + 2] + pos[b * 3 + 2]) / 2),
            fine = l < 0.02 || (l < turn * 5 && fits(a, b, 0.25, turn) && fits(a, b, 0.75, turn))
          halves.set(key, (i = fine ? -1 : add(a, b)))
        }
        if (i < 0 || (ends[(i - n) * 2] === a && ends[(i - n) * 2 + 1] === b)) return i
        const own = a * PAIR + b
        let j = twins.get(own)
        if (j === undefined) {
          twins.set(own, (j = add(a, b)))
          same[j] = i
          for (let k = 0; k < 3; k++) {
            pos[j * 3 + k] = pos[i * 3 + k]
            L[j * 6 + k] = L[i * 6 + k]
          }
        }
        return j
      }
    for (let i = 0; i < n * 3; i += 3) {
      for (let k = 0; k < 3; k++) {
        q[k] = pos[i + k]
        q[k + 3] = nor[i + k]
      }
      shift()
      note()
    }
    // new triangles come at the end of the list, so that each is looked at until it is small enough
    for (let t = 0; t < tag.length; t++) {
      let [a, b, c] = [tri[t * 3], tri[t * 3 + 1], tri[t * 3 + 2]]
      if (!way[a] && !way[b] && !way[c]) continue
      const may = deep[t] < 5
      let [p, q, r] = [middle(a, b, may), middle(b, c, may), middle(c, a, may)]
      if (p < 0 && q < 0 && r < 0) continue
      const put = (a: number, b: number, c: number) => {
        tri.push(a, b, c)
        tag.push(tag[t])
        deep.push(deep[t] + 1)
      }
      if (p >= 0 && q >= 0 && r >= 0) {
        put(a, p, r)
        put(p, b, q)
        put(r, q, c)
        put(p, q, r)
      } else {
        // turned until the first side has a point and the last has none
        while (p < 0 || r >= 0) [a, b, c, p, q, r] = [b, c, a, q, r, p]
        if (q < 0) {
          put(a, p, c)
          put(p, b, c)
        } else {
          put(p, b, q)
          if (long(a, q) < long(p, c)) {
            put(a, p, q)
            put(a, q, c)
          } else {
            put(a, p, c)
            put(p, q, c)
          }
        }
      }
      deep[t] = 99
    }
    this.tall = []
    this.tri = tri.filter((_, i) => deep[Math.floor(i / 3)] < 99)
    this.tag = tag.filter((_, t) => deep[t] < 99)
    for (let i = 0; i < pos.length; i++) {
      const k = Math.floor(i / 3) * 6 + (i % 3)
      pos[i] = L[k]
      nor[i] = L[k + 3]
    }
    this.parts = null
    this.pictures.clear()
    this.same = null
    return this
  }
  /** Leaves only what has one of these tags. */
  only(tags: readonly string[]): this {
    const t = this.of(tags),
      tri: number[] = []
    for (const i of t) tri.push(this.tri[i * 3], this.tri[i * 3 + 1], this.tri[i * 3 + 2])
    this.tall = []
    this.tri = tri
    this.tag = t.map(i => this.tag[i])
    this.parts = null
    return this
  }

  /** Marks points that thinning has to leave at this level of detail and all finer ones. */
  hold(ids: readonly number[], level: number) {
    for (const i of ids) if (i >= 0) this.held.set(i, Math.min(level, this.held.get(i) ?? level))
  }
  /** Takes out points where they matter least until `keep` triangles are left. Points that stay do not move and keep their normals, and
   *  outlines between different tags are held, so the far car has the same shape, light and drawing on it as the near one. `light`: how
   *  much the play of light counts; from afar the outlines matter more. `level`: the level of detail this is for. `flanks`: how much more
   *  light counts on upright sides, over whose length one sees every wave in the line of the horizon. */
  thin(keep: number, light = 1, level = 3, flanks = 1): this {
    const { pos, nor, tri, tag } = this,
      nt = tag.length,
      same = this.places(),
      // points in use, numbered from 0; both sides of a sharp crease are one point with two normals
      id = new Int32Array(pos.length / 3).fill(-1),
      T = new Int32Array(nt * 3),
      where: number[] = [],
      star: number[][] = [],
      copies: number[][] = []
    for (let k = 0; k < nt * 3; k++) {
      const w = same[tri[k]]
      let i = id[w]
      if (i < 0) {
        i = id[w] = where.length
        where.push(w)
        star.push([])
        copies.push([])
      }
      T[k] = i
      if (!copies[i].includes(tri[k])) copies[i].push(tri[k])
    }
    const n = where.length,
      P = new Float64Array(n * 3),
      M = new Float64Array(n * 3),
      /** What a point stands for, 23 numbers each: the planes of its faces as a square form of ten, with it how the normal runs over them,
       *  then for each part of the normal a slope and a start, and the sum of the weights. */
      Q = new Float64Array(n * 23),
      one = new Float64Array(23),
      /** Normal of each face. */ N = new Float64Array(nt * 3),
      alive = new Uint8Array(nt).fill(1),
      /** Neighbours along an outline or a free edge; more than two of them: a corner that has to stay. */
      line = new Int32Array(n * 2),
      lines = new Uint8Array(n),
      /** The cheapest move of each point, and how often that has changed. */
      goal = new Int32Array(n).fill(-1),
      price = new Float64Array(n),
      version = new Int32Array(n),
      mark = new Int32Array(n)
    let left = nt,
      stamp = 0
    for (let i = 0; i < n; i++)
      for (let k = 0; k < 3; k++) {
        P[i * 3 + k] = pos[where[i] * 3 + k]
        M[i * 3 + k] = nor[where[i] * 3 + k]
      }
    const face = (t: number) => {
        const [a, b, c] = [T[t * 3] * 3, T[t * 3 + 1] * 3, T[t * 3 + 2] * 3],
          ux = P[b] - P[a],
          uy = P[b + 1] - P[a + 1],
          uz = P[b + 2] - P[a + 2],
          vx = P[c] - P[a],
          vy = P[c + 1] - P[a + 1],
          vz = P[c + 2] - P[a + 2]
        N[t * 3] = uy * vz - uz * vy
        N[t * 3 + 1] = uz * vx - ux * vz
        N[t * 3 + 2] = ux * vy - uy * vx
      },
      /** Adds to a square form what the distance from x·p + d costs. */
      plane = (q: Float64Array, o: number, x: number, y: number, z: number, d: number, weight: number) => {
        q[o] += weight * x * x
        q[o + 1] += weight * x * y
        q[o + 2] += weight * x * z
        q[o + 3] += weight * x * d
        q[o + 4] += weight * y * y
        q[o + 5] += weight * y * z
        q[o + 6] += weight * y * d
        q[o + 7] += weight * z * z
        q[o + 8] += weight * z * d
        q[o + 9] += weight * d * d
      },
      /** Do two faces have different normals at their common point i? */
      folded = (s: number, t: number, i: number) => {
        const at = (t: number) => tri[t * 3 + (T[t * 3] === i ? 0 : T[t * 3 + 1] === i ? 1 : 2)]
        return copies[i].length > 1 && at(s) !== at(t)
      },
      /** The face on the right of the way from point a to point b, or -1. */
      beyond = (a: number, b: number) => {
        for (const t of star[b]) {
          const [i, j, k] = [T[t * 3], T[t * 3 + 1], T[t * 3 + 2]]
          if ((i === b && j === a) || (j === b && k === a) || (k === b && i === a)) return t
        }
        return -1
      }
    for (let t = 0; t < nt; t++) {
      const a = T[t * 3],
        b = T[t * 3 + 1],
        c = T[t * 3 + 2]
      if (a === b || b === c || c === a) {
        alive[t] = 0
        left--
        continue
      }
      face(t)
      const l = Math.sqrt(N[t * 3] ** 2 + N[t * 3 + 1] ** 2 + N[t * 3 + 2] ** 2) || 1e-12,
        nx = N[t * 3] / l,
        ny = N[t * 3 + 1] / l,
        nz = N[t * 3 + 2] / l,
        px = P[a * 3],
        py = P[a * 3 + 1],
        pz = P[a * 3 + 2],
        w = l * SHINE * light * (nx * nx > 0.9 && pz > 0.45 ? flanks : 1)
      star[a].push(t)
      star[b].push(t)
      star[c].push(t)
      one.fill(0)
      plane(one, 0, nx, ny, nz, -(nx * px + ny * py + nz * pz), l)
      if (l > 1e-9) {
        // two vectors in the face whose products with its sides are 1 and 0: with them a value at each corner becomes a slope
        const ux = P[b * 3] - px,
          uy = P[b * 3 + 1] - py,
          uz = P[b * 3 + 2] - pz,
          vx = P[c * 3] - px,
          vy = P[c * 3 + 1] - py,
          vz = P[c * 3 + 2] - pz,
          bx = (vy * nz - vz * ny) / l,
          by = (vz * nx - vx * nz) / l,
          bz = (vx * ny - vy * nx) / l,
          cx = (ny * uz - nz * uy) / l,
          cy = (nz * ux - nx * uz) / l,
          cz = (nx * uy - ny * ux) / l
        for (let k = 0; k < 3; k++) {
          const s = nor[tri[t * 3] * 3 + k],
            du = nor[tri[t * 3 + 1] * 3 + k] - s,
            dv = nor[tri[t * 3 + 2] * 3 + k] - s,
            gx = du * bx + dv * cx,
            gy = du * by + dv * cy,
            gz = du * bz + dv * cz,
            d = s - gx * px - gy * py - gz * pz
          plane(one, 0, gx, gy, gz, d, w)
          one[10 + k * 4] = w * gx
          one[11 + k * 4] = w * gy
          one[12 + k * 4] = w * gz
          one[13 + k * 4] = w * d
        }
        one[22] = w
      }
      for (let k = 0; k < 23; k++) {
        Q[a * 23 + k] += one[k]
        Q[b * 23 + k] += one[k]
        Q[c * 23 + k] += one[k]
      }
    }
    /** The face beyond each side of a face, -1: none. Found from one of the two, it is known for both. */
    const across = new Int32Array(nt * 3).fill(-1)
    for (let k = 0; k < nt * 3; k++) {
      const a = T[k],
        b = T[k % 3 === 2 ? k - 2 : k + 1]
      if (a > b || !alive[(k / 3) | 0]) continue
      const t = beyond(a, b)
      if (t >= 0) across[t * 3 + (T[t * 3] === b ? 0 : T[t * 3 + 1] === b ? 1 : 2)] = (k / 3) | 0
      across[k] = t
    }
    for (let k = 0; k < nt * 3; k++) {
      const t = (k / 3) | 0
      if (!alive[t]) continue
      const a = T[k],
        b = T[k % 3 === 2 ? k - 2 : k + 1],
        other = across[k]
      // outlines, free edges, and folds with a normal of their own on each side
      if (other >= 0 && (a > b || (tag[other] === tag[t] && !folded(t, other, a) && !folded(t, other, b)))) continue
      if (lines[a] < 2) line[a * 2 + lines[a]] = b
      if (lines[b] < 2) line[b * 2 + lines[b]] = a
      lines[a]++
      lines[b]++
      // held by a plane that stands upright on the skin
      const ex = P[b * 3] - P[a * 3],
        ey = P[b * 3 + 1] - P[a * 3 + 1],
        ez = P[b * 3 + 2] - P[a * 3 + 2],
        x = ey * N[t * 3 + 2] - ez * N[t * 3 + 1],
        y = ez * N[t * 3] - ex * N[t * 3 + 2],
        z = ex * N[t * 3 + 1] - ey * N[t * 3],
        l = Math.sqrt(x * x + y * y + z * z) || 1,
        d = -(x * P[a * 3] + y * P[a * 3 + 1] + z * P[a * 3 + 2]) / l,
        size = Math.sqrt(ex * ex + ey * ey + ez * ez),
        // free edges count more: the round of the wheel arches is seen against black; short ones no less, or small lamps lose their corners
        weight = (other < 0 ? 200 : 16) * size * Math.max(size, 0.07)
      plane(Q, a * 23, x / l, y / l, z / l, d, weight)
      plane(Q, b * 23, x / l, y / l, z / l, d, weight)
      // seen from the side, the line down the middle is the outline of the whole
      if (P[a * 3] === 0 && P[b * 3] === 0 && size > 0) {
        const e = -(ez * P[a * 3 + 1] - ey * P[a * 3 + 2]) / size,
          w = 8 * size * size
        plane(Q, a * 23, 0, ez / size, -ey / size, e, w)
        plane(Q, b * 23, 0, ez / size, -ey / size, e, w)
      }
    }
    // the ends of the whole stay: a car is as long, wide and high from afar as it is close up
    for (const [k, s] of [
      [0, 1],
      [1, 1],
      [1, -1],
      [2, 1],
    ]) {
      let end = 0
      for (let i = 1; i < n; i++) if ((P[i * 3 + k] - P[end * 3 + k]) * s > 0) end = i
      lines[end] = 3
    }
    for (const [i, low] of this.held) if (low <= level && id[same[i]] >= 0) lines[id[same[i]]] = 3
    /** Of the normals at point b, the one most like that of an old point. */
    const like = (b: number, old: number) => {
        const l = copies[b]
        if (l.length < 2) return l[0]
        const o = old * 3,
          same = (i: number) => nor[i * 3] * nor[o] + nor[i * 3 + 1] * nor[o + 1] + nor[i * 3 + 2] * nor[o + 2]
        return l.reduce((p, q) => (same(q) > same(p) ? q : p))
      },
      /** What it costs to move point a onto its neighbour b. */
      cost = (a: number, b: number) => {
        const q = a * 23,
          [A, B] = [a * 3, b * 3],
          x = P[B],
          y = P[B + 1],
          z = P[B + 2]
        let sum =
          Q[q] * x * x +
          2 * (Q[q + 1] * x * y + Q[q + 2] * x * z + Q[q + 3] * x + Q[q + 5] * y * z + Q[q + 6] * y + Q[q + 8] * z) +
          Q[q + 4] * y * y +
          Q[q + 7] * z * z +
          Q[q + 9] +
          1e-9 * ((x - P[A]) ** 2 + (y - P[A + 1]) ** 2 + (z - P[A + 2]) ** 2)
        for (let k = 0; k < 3; k++) {
          const s = M[B + k],
            o = q + 10 + k * 4
          sum += s * (s * Q[q + 22] - 2 * (Q[o] * x + Q[o + 1] * y + Q[o + 2] * z + Q[o + 3]))
        }
        return sum
      },
      away = (i: number, x: number, y: number, z: number) => nor[i * 3] * x + nor[i * 3 + 1] * y + nor[i * 3 + 2] * z <= 0,
      /** Would moving a onto b fold the skin, turn a face away from its normals or close a hole? */
      harms = (a: number, b: number, round: number[]) => {
        const x = P[b * 3],
          y = P[b * 3 + 1],
          z = P[b * 3 + 2]
        let shared = 0,
          common = 0
        for (const t of star[a]) {
          // the corners in order, a first
          const c = T[t * 3] === a ? 0 : T[t * 3 + 1] === a ? 1 : 2,
            J = t * 3 + ((c + 1) % 3),
            K = t * 3 + ((c + 2) % 3),
            j = T[J] * 3,
            k = T[K] * 3
          if (j === b * 3 || k === b * 3) {
            shared++
            continue
          }
          const ux = P[j] - x,
            uy = P[j + 1] - y,
            uz = P[j + 2] - z,
            vx = P[k] - x,
            vy = P[k + 1] - y,
            vz = P[k + 2] - z,
            nx = uy * vz - uz * vy,
            ny = uz * vx - ux * vz,
            nz = ux * vy - uy * vx,
            ox = N[t * 3],
            oy = N[t * 3 + 1],
            oz = N[t * 3 + 2],
            l = (nx * nx + ny * ny + nz * nz) * (ox * ox + oy * oy + oz * oz),
            d = nx * ox + ny * oy + nz * oz
          if (l < 1e-28 || d <= 0 || d * d < 0.36 * l) return true
          if (away(tri[J], nx, ny, nz) || away(tri[K], nx, ny, nz) || away(like(b, tri[t * 3 + c]), nx, ny, nz)) return true
        }
        stamp++
        for (const t of star[b]) mark[T[t * 3]] = mark[T[t * 3 + 1]] = mark[T[t * 3 + 2]] = stamp
        for (const i of round) if (i !== b && mark[i] === stamp) common++
        return common !== shared
      },
      beside = (i: number) => {
        const o: number[] = []
        stamp++
        mark[i] = stamp
        for (const t of star[i])
          for (let k = t * 3; k < t * 3 + 3; k++)
            if (mark[T[k]] !== stamp) {
              mark[T[k]] = stamp
              o.push(T[k])
            }
        return o
      },
      // a heap of the cheapest moves, four below each; entries that are out of date are skipped
      C: number[] = [],
      entry: number[] = [],
      /** Of every entry there ever was the point and how often its move had changed. */ who: number[] = [],
      age: number[] = [],
      aim = (a: number, b: number, c: number) => {
        goal[a] = b
        price[a] = c
        let i = C.length
        while (i > 0) {
          const p = (i - 1) >> 2
          if (C[p] <= c) break
          C[i] = C[p]
          entry[i] = entry[p]
          i = p
        }
        C[i] = c
        entry[i] = who.length
        who.push(a)
        age.push(++version[a])
      },
      /** Finds the cheapest move of a point. Whether it does harm is looked at when its turn comes, as most never get there. */
      look = (a: number, careful = false) => {
        goal[a] = -1
        version[a]++
        if (lines[a] && lines[a] !== 2) return
        const round = lines[a] && !careful ? null : beside(a)
        let to = -1,
          c = Infinity
        for (let i = 0, m = lines[a] ? 2 : round!.length; i < m; i++) {
          const b = lines[a] ? line[a * 2 + i] : round![i],
            x = cost(a, b)
          if (x < c && !(careful && harms(a, b, round!))) {
            c = x
            to = b
          }
        }
        if (to >= 0) aim(a, to, c)
      }
    for (let a = 0; a < n; a++) look(a)
    while (left > keep && C.length) {
      const a = who[entry[0]],
        v = age[entry[0]],
        c = C.pop()!,
        e = entry.pop()!,
        size = C.length
      let i = 0
      for (let k = 1; k < size; k = i * 4 + 1) {
        for (let j = k + 1, end = Math.min(k + 4, size); j < end; j++) if (C[j] < C[k]) k = j
        if (C[k] >= c) break
        C[i] = C[k]
        entry[i] = entry[k]
        i = k
      }
      if (size) {
        C[i] = c
        entry[i] = e
      }
      if (version[a] !== v) continue
      const b = goal[a],
        round = beside(a)
      if (harms(a, b, round)) {
        look(a, true)
        continue
      }
      for (const t of star[a]) {
        const gone = T[t * 3] === b || T[t * 3 + 1] === b || T[t * 3 + 2] === b
        for (let k = t * 3; k < t * 3 + 3; k++) {
          if (gone) {
            if (T[k] === a) continue
            const l = star[T[k]],
              end = l.pop()!
            if (end !== t) l[l.indexOf(t)] = end
          } else if (T[k] === a) {
            T[k] = b
            tri[k] = like(b, tri[k])
          }
        }
        if (gone) {
          alive[t] = 0
          left--
        } else {
          star[b].push(t)
          face(t)
        }
      }
      if (lines[a]) {
        const c = line[a * 2] === b ? line[a * 2 + 1] : line[a * 2]
        for (const [i, to] of [
          [b, c],
          [c, b],
        ])
          if (lines[i] <= 2) line[i * 2 + (line[i * 2] === a ? 0 : 1)] = to
      }
      for (let k = 0; k < 23; k++) Q[b * 23 + k] += Q[a * 23 + k]
      version[a] = -1
      // the points around it have b as a new neighbour; only those that were about to move onto a have to look at all others again
      for (const i of round) {
        if (i === b || goal[i] === a || lines[i]) look(i)
        else {
          const x = cost(i, b)
          if (goal[i] < 0 || x < price[i]) aim(i, b, x)
        }
      }
    }
    this.tall = []
    this.tri = tri.filter((_, i) => alive[(i / 3) | 0])
    this.tag = tag.filter((_, i) => alive[i])
    this.parts = null
    return this
  }
  /** Triangles by tag. */
  private of(tags: readonly string[]): number[] {
    if (!this.parts) {
      this.parts = new Map()
      for (let t = 0; t < this.tag.length; t++) {
        const l = this.parts.get(this.tag[t])
        l ? l.push(t) : this.parts.set(this.tag[t], [t])
      }
    }
    return tags.flatMap(t => this.parts!.get(t) ?? [])
  }

  /** Lowest and highest z of every triangle, for views that show heights as they are: there most triangles can be passed over at once.
   *  Cutting only makes them smaller, so just new ones have to be added. */
  private heights(w: View): number[] | null {
    if (w.v[0] || w.v[1] || w.v[3] || w.v[2] !== 1) return null
    const { pos, tri, tall } = this
    for (let i = (tall.length / 2) * 3; i < tri.length; i += 3) {
      const a = pos[tri[i] * 3 + 2],
        b = pos[tri[i + 1] * 3 + 2],
        c = pos[tri[i + 2] * 3 + 2]
      tall.push(Math.min(a, b, c), Math.max(a, b, c))
    }
    return tall
  }
  /** Cuts along a closed outline drawn in a view. What lies inside, faces the viewer and is `from` becomes `to`. Returns the points at the
   *  corners of the outline, -1 where there is none. */
  cut(w: View, outline: readonly V2[], to: string, from: readonly string[] = ['skin']): number[] {
    this.parts = null
    // a hair off round numbers, so that no corner of the mesh ever lies exactly on the outline
    let ring = outline.map(([u, v]): V2 => [w.turn * u + 1.37e-7, v + 0.93e-7])
    const back = area(ring) < 0
    if (back) ring = ring.reverse()
    const n = ring.length,
      { tri, tag } = this,
      F = this.flat(w),
      // the outline again, closed
      X = Float64Array.from([...ring, ring[0]], q => q[0]),
      Y = Float64Array.from([...ring, ring[0]], q => q[1]),
      [u0, u1, v0, v1] = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)],
      /** A new point, known to the view as well. */
      blend = (a: number, b: number, c: number, wb: number, wc: number) => {
        const i = this.blend(a, b, c, wb, wc)
        this.flat(w)
        return i
      },
      side = (ax: number, ay: number, bx: number, by: number, x: number, y: number) => (bx - ax) * (y - ay) - (by - ay) * (x - ax),
      within = (x: number, y: number) => {
        let odd = false
        for (let i = 0; i < n; i++)
          if (Y[i] > y !== Y[i + 1] > y && x < ((X[i] - X[i + 1]) * (y - Y[i + 1])) / (Y[i] - Y[i + 1]) + X[i + 1]) odd = !odd
        return odd
      },
      /** Does a piece of the outline come near a box? */
      near = (x0: number, x1: number, y0: number, y1: number) => {
        for (let i = 0; i < n; i++) {
          const a = Y[i],
            b = Y[i + 1]
          if (a < y0 ? b < y0 : a > y1 && b > y1) continue
          const c = X[i],
            d = X[i + 1]
          if (c < x0 ? d >= x0 : c <= x1 || d <= x1) return true
        }
        return false
      },
      none: Hit[] = [],
      hits = new Map<number, Hit[]>(),
      /** Where the outline crosses the edge between two points, in order from the lower number to the higher. */
      crossings = (a: number, b: number): Hit[] => {
        const ax = F[a * 2],
          ay = F[a * 2 + 1],
          bx = F[b * 2],
          by = F[b * 2 + 1]
        if ((ay > v1 && by > v1) || (ay < v0 && by < v0) || (ax > u1 && bx > u1) || (ax < u0 && bx < u0)) return none
        const key = a * PAIR + b,
          old = hits.get(key)
        if (old) return old
        const found: { t: number; s: number }[] = []
        for (let i = 0, d1 = side(ax, ay, bx, by, X[0], Y[0]); i < n; i++) {
          const d2 = side(ax, ay, bx, by, X[i + 1], Y[i + 1])
          if (d1 > 0 !== d2 > 0) {
            const e1 = side(X[i], Y[i], X[i + 1], Y[i + 1], ax, ay),
              e2 = side(X[i], Y[i], X[i + 1], Y[i + 1], bx, by)
            if (e1 > 0 !== e2 > 0) found.push({ t: e1 / (e1 - e2), s: i + d1 / (d1 - d2) })
          }
          d1 = d2
        }
        if (!found.length) return none
        const l = found.sort((x, y) => x.t - y.t).map(({ t, s }) => ({ s, id: blend(a, b, b, t, 0) }))
        hits.set(key, l)
        return l
      },
      corner = new Int32Array(n).fill(-1),
      /** Edges with new points on them, as long as only one of their two triangles knows. */
      half = new Set<number>(),
      Z = this.heights(w),
      all = tag.length
    let last = '',
      meant = false
    for (let t = 0; t < all; t++) {
      if (Z && (Z[t * 2] > v1 || Z[t * 2 + 1] < v0)) continue
      const was = tag[t]
      if (was !== last) meant = from.includes((last = was))
      if (!meant) continue
      const a = tri[t * 3],
        b = tri[t * 3 + 1],
        c = tri[t * 3 + 2],
        ay = F[a * 2 + 1],
        by = F[b * 2 + 1],
        cy = F[c * 2 + 1]
      if ((ay > v1 && by > v1 && cy > v1) || (ay < v0 && by < v0 && cy < v0)) continue
      const ax = F[a * 2],
        bx = F[b * 2],
        cx = F[c * 2],
        size = side(ax, ay, bx, by, cx, cy)
      if (size < 1e-9 || (ax > u1 && bx > u1 && cx > u1) || (ax < u0 && bx < u0 && cx < u0)) continue
      const close = near(Math.min(ax, bx, cx), Math.max(ax, bx, cx), Math.min(ay, by, cy), Math.max(ay, by, cy)),
        ab = close ? crossings(Math.min(a, b), Math.max(a, b)) : none,
        bc = close ? crossings(Math.min(b, c), Math.max(b, c)) : none,
        ca = close ? crossings(Math.min(c, a), Math.max(c, a)) : none
      if (!ab.length && !bc.length && !ca.length && !(close && inTriangle(X[0], Y[0], ax, ay, bx, by, cx, cy))) {
        if (within((ax + bx + cx) / 3, (ay + by + cy) / 3)) tag[t] = to
        continue
      }
      // walk around the triangle and note where the outline comes in and goes out
      const walk: Door[] = [],
        doors: Door[] = []
      for (const [p, q, l] of [
        [a, b, ab],
        [b, c, bc],
        [c, a, ca],
      ] as const) {
        walk.push({ id: p })
        if (!l.length) continue
        const key = Math.min(p, q) * PAIR + Math.max(p, q)
        half.has(key) ? half.delete(key) : half.add(key)
        for (let j = 0; j < l.length; j++) {
          const hit = l[p < q ? j : l.length - 1 - j],
            i = Math.floor(hit.s),
            comes = (F[q * 2] - F[p * 2]) * (Y[i + 1] - Y[i]) - (F[q * 2 + 1] - F[p * 2 + 1]) * (X[i + 1] - X[i]) > 0,
            door = { id: hit.id, hit, comes }
          walk.push(door)
          doors.push(door)
        }
      }
      let free = true
      const put = (ids: number[], holes: number[], name: string) => {
          const one = (a: number, b: number, c: number) => {
            if (free) {
              tri[t * 3] = a
              tri[t * 3 + 1] = b
              tri[t * 3 + 2] = c
              tag[t] = name
              free = false
            } else {
              tri.push(a, b, c)
              tag.push(name)
            }
          }
          if (ids.length === 3) return one(ids[0], ids[1], ids[2])
          const uv: number[] = []
          for (const i of ids) uv.push(F[i * 2], F[i * 2 + 1])
          const e = earcut(uv, holes)
          for (let i = 0; i < e.length; i += 3) {
            const [x, y, z] = [e[i], e[i + 1], e[i + 2]]
            side(uv[x * 2], uv[x * 2 + 1], uv[y * 2], uv[y * 2 + 1], uv[z * 2], uv[z * 2 + 1]) > 0
              ? one(ids[x], ids[y], ids[z])
              : one(ids[x], ids[z], ids[y])
          }
        },
        inside = (i: number) => {
          // the outline's own corner i, which lies in this triangle
          if (corner[i] < 0) {
            const [x, y] = ring[i]
            corner[i] = blend(a, b, c, side(cx, cy, ax, ay, x, y) / size, side(ax, ay, bx, by, x, y) / size)
          }
          return corner[i]
        }
      if (!doors.length || doors.some((d, i) => d.comes === doors[(i + 1) % doors.length].comes)) {
        if (!doors.length) {
          const hole = ring.map((_, i) => inside(i))
          put(hole, [], to)
          put([a, b, c, ...hole], [3], was)
        } else if (within((ax + bx + cx) / 3, (ay + by + cy) / 3)) tag[t] = to
        continue
      }
      // where each piece of the outline that comes in goes out again, and its corners on the way
      const through = new Map<Door, { out: Door; path: number[] }>()
      for (const d of doors) {
        if (!d.comes) continue
        const s = d.hit!.s,
          way = (x: number) => (x > s ? x - s : x - s + n),
          path: number[] = []
        let out = d
        for (const o of doors) if (!o.comes && (out === d || way(o.hit!.s) < way(out.hit!.s))) out = o
        for (let i = Math.floor(s) + 1, k = way(out.hit!.s); i < s + k; i++) path.push(inside(i % n))
        through.set(d, { out, path })
      }
      for (const inner of [true, false]) {
        const seen = new Set<Door>()
        for (const start of doors) {
          if (start.comes === inner || seen.has(start)) continue
          const ids: number[] = []
          let at = start
          do {
            seen.add(at)
            ids.push(at.id)
            // along the edge of the triangle to the next door
            for (let i = walk.indexOf(at); ;) {
              const w = walk[(i = (i + 1) % walk.length)]
              ids.push(w.id)
              if (!w.hit) continue
              if (inner) {
                const { out, path } = through.get(w)!
                ids.push(...path)
                at = out
              } else
                for (const [door, { out, path }] of through)
                  if (out === w) {
                    for (let j = path.length - 1; j >= 0; j--) ids.push(path[j])
                    at = door
                  }
              break
            }
          } while (at !== start)
          put(ids, [], inner ? to : was)
        }
      }
    }
    // a triangle beside one that was cut gets the points on their common edge as well, or light would shine through the crack
    const corners = back ? [...corner].reverse() : [...corner]
    if (!half.size) return corners
    const known = new Uint8Array(this.pos.length / 3)
    for (const key of half) known[key % PAIR] = known[Math.floor(key / PAIR)] = 1
    for (let t = 0; half.size && t < tag.length; t++) {
      if (Z && t < all && (Z[t * 2] > v1 || Z[t * 2 + 1] < v0)) continue
      if (known[tri[t * 3]] + known[tri[t * 3 + 1]] + known[tri[t * 3 + 2]] < 2) continue
      for (let k = 0; k < 3; k++) {
        const p = tri[t * 3 + k],
          q = tri[t * 3 + ((k + 1) % 3)]
        if (!known[p] || !known[q]) continue
        const o = tri[t * 3 + ((k + 2) % 3)],
          key = Math.min(p, q) * PAIR + Math.max(p, q)
        if (!half.has(key)) continue
        half.delete(key)
        const ids = hits.get(key)!.map(h => h.id),
          all = [p, ...(p < q ? ids : ids.reverse()), q]
        tri[t * 3 + 1] = all[1]
        tri[t * 3] = p
        tri[t * 3 + 2] = o
        for (let i = 1; i + 1 < all.length; i++) {
          tri.push(all[i], all[i + 1], o)
          tag.push(tag[t])
        }
        break
      }
    }
    return corners
  }

  /** The skin as seen in a view: u and v of every point, with u turned so that faces towards the viewer run counter-clockwise. Only `press`
   *  moves points, and it throws these pictures away; otherwise new points are all that has to be added. */
  private flat(w: View): number[] {
    let o = this.pictures.get(w)
    if (!o) this.pictures.set(w, (o = []))
    const { pos } = this,
      [a, b, c, d] = w.u.map(k => k * w.turn),
      [e, f, g, h] = w.v
    for (let i = (o.length / 2) * 3; i < pos.length; i += 3) {
      const x = pos[i],
        y = pos[i + 1],
        z = pos[i + 2]
      o.push(a * x + b * y + c * z + d, e * x + f * y + g * z + h)
    }
    return o
  }
  /** Follows a line drawn in a view over the skin and gives every point where it bends or crosses an edge of the mesh, so that a thin
   *  strip along it lies on the triangles and not in them. Breaks up where there is no skin. */
  trail(w: View, line: readonly V2[], not: readonly string[] = []): Spot[][] {
    const F = this.flat(w),
      { tri, pos, nor } = this,
      box = (l: readonly V2[]) => [
        Math.min(...l.map(p => w.turn * p[0])),
        Math.max(...l.map(p => w.turn * p[0])),
        Math.min(...l.map(p => p[1])),
        Math.max(...l.map(p => p[1])),
      ],
      over = (t: number, b: number[]) => {
        const i = tri[t * 3] * 2,
          j = tri[t * 3 + 1] * 2,
          k = tri[t * 3 + 2] * 2,
          v = F[i + 1]
        if (v < b[2] ? F[j + 1] < b[2] && F[k + 1] < b[2] : v > b[3] && F[j + 1] > b[3] && F[k + 1] > b[3]) return false
        const u = F[i]
        return !(u < b[0] ? F[j] < b[0] && F[k] < b[0] : u > b[1] && F[j] > b[1] && F[k] > b[1])
      },
      size = (t: number) => {
        const a = tri[t * 3] * 2,
          b = tri[t * 3 + 1] * 2,
          c = tri[t * 3 + 2] * 2
        return (F[b] - F[a]) * (F[c + 1] - F[a + 1]) - (F[c] - F[a]) * (F[b + 1] - F[a + 1])
      },
      all = box(line),
      Z = this.heights(w),
      near: number[] = [],
      runs: Spot[][] = [],
      at = (t: number, x: number, y: number): Spot => {
        const [a, b, c] = [tri[t * 3], tri[t * 3 + 1], tri[t * 3 + 2]],
          [ax, ay] = [F[a * 2], F[a * 2 + 1]],
          [bx, by, cx, cy] = [F[b * 2] - ax, F[b * 2 + 1] - ay, F[c * 2] - ax, F[c * 2 + 1] - ay],
          s = bx * cy - by * cx,
          wb = ((x - ax) * cy - (y - ay) * cx) / s,
          wc = (bx * (y - ay) - by * (x - ax)) / s,
          mix = (l: number[], k: number) => (1 - wb - wc) * l[a * 3 + k] + wb * l[b * 3 + k] + wc * l[c * 3 + k]
        return { p: [mix(pos, 0), mix(pos, 1), mix(pos, 2)], n: unit([mix(nor, 0), mix(nor, 1), mix(nor, 2)]) }
      }
    let run: Spot[] = [],
      last: V3 | null = null
    for (let t = 0; t < this.tag.length; t++) {
      if (Z && (Z[t * 2] > all[3] || Z[t * 2 + 1] < all[2])) continue
      if (over(t, all) && size(t) > 1e-9 && !not.includes(this.tag[t])) near.push(t)
    }
    for (let i = 0; i + 1 < line.length; i++) {
      const [x0, y0, x1, y1] = [w.turn * line[i][0], line[i][1], w.turn * line[i + 1][0], line[i + 1][1]],
        here = box([line[i], line[i + 1]]),
        parts: [number, number, number][] = []
      for (const t of near) {
        if (!over(t, here)) continue
        let lo = 0,
          hi = 1
        for (let k = 0; k < 3 && lo < hi; k++) {
          const a = tri[t * 3 + k] * 2,
            b = tri[t * 3 + ((k + 1) % 3)] * 2,
            [ex, ey] = [F[b] - F[a], F[b + 1] - F[a + 1]],
            d0 = ex * (y0 - F[a + 1]) - ey * (x0 - F[a]),
            d1 = ex * (y1 - F[a + 1]) - ey * (x1 - F[a])
          if (d0 < 0 && d1 < 0) hi = -1
          else if (d0 < 0) lo = Math.max(lo, d0 / (d0 - d1))
          else if (d1 < 0) hi = Math.min(hi, d0 / (d0 - d1))
        }
        if (hi - lo > 1e-7) parts.push([lo, hi, t])
      }
      for (const [lo, hi, t] of parts.sort((a, b) => a[0] - b[0])) {
        const from = at(t, mixed(x0, x1, lo), mixed(y0, y1, lo)),
          to = at(t, mixed(x0, x1, hi), mixed(y0, y1, hi))
        if (!last || Math.hypot(from.p[0] - last[0], from.p[1] - last[1], from.p[2] - last[2]) > 0.002) {
          if (run.length > 1) runs.push(run)
          run = [from]
        }
        run.push(to)
        last = to.p
      }
    }
    if (run.length > 1) runs.push(run)
    return runs
  }

  /** Where points go when some parts are moved `out` metres off the surface. All sides of a sharp crease go the same way, or a gap would
   *  open there. */
  private moved(list: readonly number[], out: number): (i: number) => V3 {
    const same = this.places(),
      sides = new Map<number, V3[]>(),
      way = new Map<number, V3>()
    for (const i of new Set(list.flatMap(t => [this.tri[t * 3], this.tri[t * 3 + 1], this.tri[t * 3 + 2]]))) {
      const l = sides.get(same[i])
      l ? l.push(this.spot(i).n) : sides.set(same[i], [this.spot(i).n])
    }
    for (const [i, l] of sides) {
      const w = unit(l.reduce((a, b) => add(a, b)))
      way.set(i, add([0, 0, 0], w, out / Math.max(0.5, Math.min(...l.map(n => dot(w, n))))))
    }
    return i => add(this.spot(i).p, way.get(same[i])!)
  }
  /** Adds all triangles of some kinds to a mesh: `out` metres off the surface, or wherever `move` puts them. `back`: seen from inside. */
  lay(m: Mesh, tags: readonly string[], p: Paint, o: { out?: number; move?: (s: Spot) => V3; back?: boolean } = {}) {
    m.paint(p)
    const id = new Map<number, number>(),
      s = o.back ? -1 : 1,
      list = this.of(tags),
      { out = 0, move } = o,
      off = out ? this.moved(list, out) : null,
      take = (i: number) => {
        let v = id.get(i)
        if (v === undefined) {
          const q = this.spot(i)
          v = (move ? point : smooth)(m, move ? move(q) : off ? off(i) : q.p, [s * q.n[0], s * q.n[1], s * q.n[2]])
          id.set(i, v)
        }
        return v
      }
    for (const t of list) {
      const [a, b, c] = [take(this.tri[t * 3]), take(this.tri[t * 3 + 1]), take(this.tri[t * 3 + 2])]
      if (move) m.tri(a, b, c)
      // a lining is stepped where it bends around something sharp, and a missing step would be a slit with the sky in it
      else o.back ? facing(m, a, c, b, 0.1) : facing(m, a, b, c)
    }
  }
  /** The pieces that the edge of some parts is made of after `lay` has moved these off the surface. */
  rim(tags: readonly string[], out: number): [V3, V3][] {
    const at = this.moved(this.of(tags), out)
    return this.edge(tags).flatMap(({ ids, closed }) =>
      ids.slice(closed ? 0 : 1).map((b, i): [V3, V3] => [at(closed ? ids[(i + ids.length - 1) % ids.length] : ids[i]), at(b)]),
    )
  }
  /** The place on the skin at a point of a view, if there is any. */
  on(w: View, u: number, v: number): Spot | undefined {
    return this.trail(w, [
      [u - 1e-4, v],
      [u + 1e-4, v],
    ])[0]?.[0]
  }
  line(c: Chain): Spot[] {
    return c.ids.map(i => this.spot(i))
  }
}

/** From 0 to 1 with a soft start and a soft end. */
export const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * t * (t * (t * 6 - 15) + 10))

/** One point with a normal. */
export const point = (m: Mesh, p: V3, n: V3): number =>
  m.vert(p[0], p[1], p[2], n[0], n[1], n[2], Math.abs(n[1]) > 0.7 ? p[0] : p[1], Math.abs(n[2]) > 0.7 ? p[0] : p[2])
/** The same for large smooth panels, where the sky mirrored in the paint shows every tenth of a degree: of all lengths a normal may have
 *  in a byte per axis, takes the one that keeps its direction best. */
function smooth(m: Mesh, p: V3, n: V3): number {
  const i = point(m, p, n)
  let best = Infinity,
    k = 127
  for (let s = 127; s > 110; s--) {
    const [x, y, z] = [n[0] * s, n[1] * s, n[2] * s],
      d = ((x - Math.round(x)) ** 2 + (y - Math.round(y)) ** 2 + (z - Math.round(z)) ** 2) / (s * s)
    if (d < best) {
      best = d
      k = s
    }
  }
  for (let j = 0; j < 3; j++) m.nor[i * 4 + j] = Math.round(n[j] * k)
  return i
}

/** Adds a triangle unless it faces away from its normals, which happens where something thick is folded into a tight corner. `past`: how far
 *  beyond standing on edge it may lean (sine). */
function facing(m: Mesh, a: number, b: number, c: number, past = 0) {
  const { pos: p, nor: n } = m,
    [i, j, k] = [a * 3, b * 3, c * 3],
    [ux, uy, uz] = [p[j] - p[i], p[j + 1] - p[i + 1], p[j + 2] - p[i + 2]],
    [vx, vy, vz] = [p[k] - p[i], p[k + 1] - p[i + 1], p[k + 2] - p[i + 2]],
    x = uy * vz - uz * vy,
    y = uz * vx - ux * vz,
    z = ux * vy - uy * vx,
    sum = (o: number) => n[a * 4 + o] + n[b * 4 + o] + n[c * 4 + o]
  // the three normals together are about 3 · 127 long
  if (x * sum(0) + y * sum(1) + z * sum(2) > (past && -past * 381 * Math.sqrt(x * x + y * y + z * z))) m.tri(a, b, c)
}

/** Leaves out points of a line that a straight piece shows as well, within `tol` metres. */
export function fewer(line: readonly Spot[], tol: number, closed = false, turn = 0.2, sink = tol): Spot[] {
  const n = line.length
  if (n < 4) return [...line]
  const keep = new Uint8Array(n),
    go = (a: number, b: number) => {
      if (b - a < 2) return
      const [p, q] = [line[a], line[b % n]],
        d = sub(q.p, p.p),
        l = dot(d, d) || 1e-12
      let far = 1,
        at = -1
      for (let i = a + 1; i < b; i++) {
        const e = sub(line[i].p, p.p),
          t = Math.max(0, Math.min(1, dot(e, d) / l)),
          off: V3 = [e[0] - d[0] * t, e[1] - d[1] * t, e[2] - d[2] * t],
          o = Math.max(
            Math.hypot(...off) / tol,
            dot(off, line[i].n) / sink,
            Math.acos(Math.min(1, dot(line[i].n, unit(add(add([0, 0, 0], p.n, 1 - t), q.n, t))))) / turn,
          )
        if (o > far) {
          far = o
          at = i
        }
      }
      if (at < 0) return
      keep[at] = 1
      go(a, at)
      go(at, b)
    }
  keep[0] = 1
  if (closed) {
    let far = 0,
      at = 1
    line.forEach((q, i) => {
      const d = Math.hypot(...sub(q.p, line[0].p))
      if (d > far) {
        far = d
        at = i
      }
    })
    keep[at] = 1
    go(0, at)
    go(at, n)
  } else {
    keep[n - 1] = 1
    go(0, n - 1)
  }
  return line.filter((_, i) => keep[i])
}

/** The place on some pieces of line that is nearest to a point, if one is within `far` metres: on which piece, and how far along it. */
export function nearest(pieces: readonly (readonly [V3, V3])[], q: V3, far: number): { p: V3; i: number; t: number } | undefined {
  let best = far * far,
    at: { p: V3; i: number; t: number } | undefined
  pieces.forEach(([a, b], i) => {
    const [dx, dy, dz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      along = ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy + (q[2] - a[2]) * dz) / (dx * dx + dy * dy + dz * dz || 1),
      t = Math.max(0, Math.min(1, along)),
      p: V3 = [a[0] + dx * t, a[1] + dy * t, a[2] + dz * t],
      l = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2
    if (l < best) {
      best = l
      at = { p, i, t }
    }
  })
  return at
}

/** The spot at a share of the way from one to another. */
export const partway = (a: Spot, b: Spot, t: number): Spot => ({ p: add(a.p, sub(b.p, a.p), t), n: unit(add(a.n, sub(b.n, a.n), t)) })
/** Sweeps a profile along a line on the skin. The profile is a list of threes: how far a point lies to the left of the way, how far off the
 *  surface, and how much the normal there leans to the left (radians). From right to left the strip is seen from outside.
 *  `tip`: over this length the ends run out to a point, except in the mirror plane. */
export function strip(m: Mesh, line: readonly Spot[], closed: boolean, profile: readonly number[], p: Paint, tip = 0) {
  if (line.length < 2) return
  const pointed = [0, line.length - 1].map(i => tip > 0 && !closed && Math.abs(line[i].p[0]) > 1e-6),
    run = (a: Spot, b: Spot) => partway(a, b, Math.min(0.9, tip / (Math.hypot(...sub(b.p, a.p)) || 1)))
  if (pointed[0]) line = [line[0], run(line[0], line[1]), ...line.slice(1)]
  if (pointed[1]) line = [...line.slice(0, -1), run(line[line.length - 1], line[line.length - 2]), line[line.length - 1]]
  const n = line.length,
    k = profile.length / 3,
    first = m.verts
  m.paint(p)
  for (let i = 0; i < n; i++) {
    const q = line[i],
      a = line[closed ? (i + n - 1) % n : Math.max(0, i - 1)],
      b = line[closed ? (i + 1) % n : Math.min(n - 1, i + 1)],
      come = unit(sub(q.p, a.p)),
      go = unit(sub(b.p, q.p)),
      // what ends in the mirror plane meets its reflection there without a kink
      t: V3 = !closed && (!i || i === n - 1) && Math.abs(q.p[0]) < 1e-6 ? [Math.sign(b.p[0] - a.p[0]), 0, 0] : unit(add(come, go)),
      left = unit(cross(q.n, t)),
      // in a corner the strip keeps its width
      wide = 1 / Math.max(0.5, closed || (i && i < n - 1) ? dot(t, come) : 1),
      size = pointed[i ? 1 : 0] && (!i || i === n - 1) ? 0.12 : 1
    for (let j = 0; j < k; j++) {
      const c = Math.cos(profile[j * 3 + 2]),
        s = Math.sin(profile[j * 3 + 2]),
        out = profile[j * 3 + 1]
      point(m, add(add(q.p, left, profile[j * 3] * wide * size), q.n, Math.min(out, out * size)), [
        q.n[0] * c + left[0] * s,
        q.n[1] * c + left[1] * s,
        q.n[2] * c + left[2] * s,
      ])
    }
  }
  for (let i = 0; i < (closed ? n : n - 1); i++)
    for (let j = 0; j + 1 < k; j++) {
      const a = first + i * k + j,
        b = first + ((i + 1) % n) * k + j
      facing(m, a, b, b + 1)
      facing(m, a, b + 1, a + 1)
    }
}

/** Smooth wall between two lines with the same number of points. Seen from where the first runs to the right below the second. */
export function wall(m: Mesh, low: readonly V3[], high: readonly V3[], closed: boolean, p: Paint) {
  const n = low.length,
    first = m.verts
  m.paint(p)
  for (let i = 0; i < n; i++) {
    const a = closed ? (i + n - 1) % n : Math.max(0, i - 1),
      b = closed ? (i + 1) % n : Math.min(n - 1, i + 1),
      along = add(sub(low[b], low[a]), sub(high[b], high[a])),
      nor = unit(cross(along, sub(high[i], low[i])))
    point(m, low[i], nor)
    point(m, high[i], nor)
  }
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = first + i * 2,
      b = first + ((i + 1) % n) * 2
    m.tri(a, b, b + 1)
    m.tri(a, b + 1, a + 1)
  }
}

/** Something turned around an axis, such as a lens or a reflector. The profile is a list of pairs, radius and height along the axis, from
 *  outside inwards. `square` above 2 makes it squarish; `flat` squeezes it upright. `floor`: the normal of a surface on which it shall lie
 *  flat; looked at along its axis it stays as it is. */
export function turned(m: Mesh, at: V3, axis: V3, profile: readonly number[], n: number, p: Paint, square = 2, flat = 1, floor = axis) {
  const w = unit(axis),
    u = unit(cross([0, 0, 1], w)),
    v = cross(w, u),
    [du, dv] = [u, v].map(e => -dot(floor, e) / dot(floor, w)),
    first = m.verts,
    k = profile.length / 2,
    R = (j: number) => profile[j * 2],
    H = (j: number) => profile[j * 2 + 1]
  m.paint(p)
  for (let i = 0; i < n; i++) {
    // squarish shapes need their points near the corners
    const w0 = ((i + 0.5) / n) * Math.PI * 2,
      a = w0 + (square > 2 ? 0.2 * Math.sin(4 * w0) : 0),
      [c, s] = [Math.cos(a), Math.sin(a)],
      r = 1 / (Math.abs(c) ** square + Math.abs(s) ** square) ** (1 / square)
    for (let j = 0; j < k; j++) {
      const [q, o] = [Math.max(0, j - 1), Math.min(k - 1, j + 1)],
        l = Math.hypot(R(o) - R(q), H(o) - H(q)) || 1,
        nor = add(add([0, 0, 0], w, (R(q) - R(o)) / l), add(add([0, 0, 0], u, c), v, s), (H(o) - H(q)) / l)
      const [x, y] = [c * r * R(j), s * r * R(j) * flat]
      point(m, add(add(add(at, u, x), v, y), w, H(j) + x * du + y * dv), unit(nor))
    }
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j + 1 < k; j++) {
      const a = first + i * k + j,
        b = first + ((i + 1) % n) * k + j
      if (R(j) > 0) m.tri(a, b, b + 1)
      if (R(j + 1) > 0) m.tri(a, b + 1, a + 1)
    }
}
