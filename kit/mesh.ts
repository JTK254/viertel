// Growable triangle mesh in map coordinates: x east, y north, z up, metres.
// Each vertex carries a tint and a material layer (kit/materials.ts), so one mesh can mix every material.
import earcut from 'earcut'
import { LAYER, matDef, rgb, type Colour, type MatName } from './materials.ts'

export type V2 = readonly [number, number]
export type V3 = readonly [number, number, number]
/** What a surface is made of: a material name, or one with its own colour. `k` darkens (<1) for grime and contact shadow. */
export type Paint = MatName | { mat: MatName; tint?: Colour; k?: number; uv?: number; turn?: boolean }

export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const unit = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}
/** Normal of a planar ring (Newell), pointing at the viewer who sees it counter-clockwise. */
export function normalOf(r: readonly V3[]): V3 {
  let x = 0,
    y = 0,
    z = 0
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length]
    x += (a[1] - b[1]) * (a[2] + b[2])
    y += (a[2] - b[2]) * (a[0] + b[0])
    z += (a[0] - b[0]) * (a[1] + b[1])
  }
  return unit([x, y, z])
}
/** Texture axes of a plane: u runs level to the right as seen from outside, v runs up the slope. */
export function axes(n: V3): [V3, V3] {
  if (Math.abs(n[2]) > 0.985)
    return [
      [1, 0, 0],
      [0, n[2] > 0 ? 1 : -1, 0],
    ]
  const t = unit([-n[1], n[0], 0])
  return [t, cross(n, t)]
}

const resolve = (p: Paint) =>
  typeof p === 'string'
    ? { mat: p as MatName, tint: undefined, k: 1, uv: 1, turn: false }
    : { mat: p.mat, tint: p.tint, k: p.k ?? 1, uv: p.uv ?? 1, turn: p.turn ?? false }

/** Wear from 0 to 2 as the byte next to the normal: 0 there means as usual. */
const age = (wear: number) => Math.round((Math.max(0, Math.min(2, wear)) - 1) * 127)
export class Mesh {
  pos = new Float32Array(3 * 1024)
  nor = new Int8Array(4 * 1024)
  uv = new Float32Array(2 * 1024)
  col = new Uint8Array(4 * 1024)
  idx = new Uint32Array(3 * 1024)
  /** Triangles the player and cars collide with; a subset of idx. */
  hard = new Uint32Array(3 * 256)
  verts = 0
  inds = 0
  hards = 0
  /** While false, new faces are decoration: visible, but nothing bumps into them. */
  solid = true
  /** How weathered new faces are: 0 like new, 1 as usual, 2 run down. */
  wear = 1
  // current paint, resolved
  private r = 255
  private g = 255
  private b = 255
  private layer = 0
  private scale = 1
  private turn = false

  paint(p: Paint): this {
    const q = resolve(p),
      d = matDef(q.mat),
      c = rgb(q.tint ?? d.tint)
    this.r = Math.min(255, c[0] * q.k)
    this.g = Math.min(255, c[1] * q.k)
    this.b = Math.min(255, c[2] * q.k)
    this.layer = LAYER[q.mat]
    this.scale = q.uv / d.size
    this.turn = q.turn
    return this
  }
  vert(x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number, k = 1): number {
    const i = this.verts++
    if (i * 3 + 3 > this.pos.length) {
      const g = <T extends Float32Array | Int8Array | Uint8Array>(a: T): T => {
        const n = new (a.constructor as any)(a.length * 2)
        n.set(a)
        return n
      }
      this.pos = g(this.pos)
      this.nor = g(this.nor)
      this.uv = g(this.uv)
      this.col = g(this.col)
    }
    this.pos[i * 3] = x
    this.pos[i * 3 + 1] = y
    this.pos[i * 3 + 2] = z
    this.nor[i * 4] = Math.round(nx * 127)
    this.nor[i * 4 + 1] = Math.round(ny * 127)
    this.nor[i * 4 + 2] = Math.round(nz * 127)
    this.nor[i * 4 + 3] = age(this.wear)
    this.uv[i * 2] = this.turn ? v * this.scale : u * this.scale
    this.uv[i * 2 + 1] = this.turn ? u * this.scale : v * this.scale
    this.col[i * 4] = this.r * k
    this.col[i * 4 + 1] = this.g * k
    this.col[i * 4 + 2] = this.b * k
    this.col[i * 4 + 3] = this.layer
    return i
  }
  tri(a: number, b: number, c: number) {
    if (this.inds + 3 > this.idx.length) {
      const n = new Uint32Array(this.idx.length * 2)
      n.set(this.idx)
      this.idx = n
    }
    this.idx[this.inds++] = a
    this.idx[this.inds++] = b
    this.idx[this.inds++] = c
    if (!this.solid) return
    if (this.hards + 3 > this.hard.length) {
      const n = new Uint32Array(this.hard.length * 2)
      n.set(this.hard)
      this.hard = n
    }
    this.hard[this.hards++] = a
    this.hard[this.hards++] = b
    this.hard[this.hards++] = c
  }
  /** Flat polygon, counter-clockwise from outside. `shade` can darken individual corners (0…1). */
  face(ring: readonly V3[], p?: Paint, holes: readonly (readonly V3[])[] = [], shade?: (q: V3) => number, n: V3 = normalOf(ring)) {
    if (p) this.paint(p)
    const [t, b] = axes(n),
      first = this.verts,
      put = (q: V3) => this.vert(q[0], q[1], q[2], n[0], n[1], n[2], dot(q, t), dot(q, b), shade ? shade(q) : 1)
    for (const q of ring) put(q)
    if (ring.length === 3 && !holes.length) return this.tri(first, first + 1, first + 2)
    if (ring.length === 4 && !holes.length) {
      // convex quads are nearly everything
      const s = (i: number) => dot(cross(sub(ring[(i + 1) % 4], ring[i]), sub(ring[(i + 2) % 4], ring[(i + 1) % 4])), n) > -1e-7
      if (s(0) && s(1) && s(2) && s(3)) {
        this.tri(first, first + 1, first + 2)
        this.tri(first, first + 2, first + 3)
        return
      }
    }
    const flat: number[] = [],
      cut: number[] = []
    for (const q of ring) flat.push(dot(q, t), dot(q, b))
    for (const h of holes) {
      cut.push(flat.length / 2)
      for (const q of h) {
        put(q)
        flat.push(dot(q, t), dot(q, b))
      }
    }
    const e = earcut(flat, cut)
    for (let i = 0; i < e.length; i += 3) {
      // earcut does not promise a winding
      const [i0, i1, i2] = [e[i], e[i + 1], e[i + 2]],
        ar =
          (flat[i1 * 2] - flat[i0 * 2]) * (flat[i2 * 2 + 1] - flat[i0 * 2 + 1]) -
          (flat[i2 * 2] - flat[i0 * 2]) * (flat[i1 * 2 + 1] - flat[i0 * 2 + 1])
      ar > 0 ? this.tri(first + i0, first + i1, first + i2) : ar < 0 && this.tri(first + i0, first + i2, first + i1)
    }
  }
  /** Grid of points with smooth normals; rows × cols, optionally closed around the columns. */
  sheet(rows: number, cols: number, at: (r: number, c: number) => { p: V3; n: V3; u: number; v: number }, flip = false) {
    const f = this.verts
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const q = at(r, c)
        this.vert(q.p[0], q.p[1], q.p[2], q.n[0], q.n[1], q.n[2], q.u, q.v)
      }
    for (let r = 0; r + 1 < rows; r++)
      for (let c = 0; c + 1 < cols; c++) {
        const a = f + r * cols + c,
          b = a + 1,
          d = a + cols,
          e = d + 1
        if (flip) {
          this.tri(a, d, b)
          this.tri(b, d, e)
        } else {
          this.tri(a, b, d)
          this.tri(b, e, d)
        }
      }
  }
  append(o: Mesh, at: V3 = [0, 0, 0], turn = 0) {
    const f = this.verts,
      s = Math.sin(turn),
      c = Math.cos(turn),
      keep = this.solid
    for (let i = 0; i < o.verts; i++) {
      const x = o.pos[i * 3],
        y = o.pos[i * 3 + 1],
        j = this.vert(at[0] + x * c - y * s, at[1] + x * s + y * c, at[2] + o.pos[i * 3 + 2], 0, 0, 1, 0, 0)
      const nx = o.nor[i * 4],
        ny = o.nor[i * 4 + 1]
      this.nor[j * 4] = Math.round(nx * c - ny * s)
      this.nor[j * 4 + 1] = Math.round(nx * s + ny * c)
      this.nor[j * 4 + 2] = o.nor[i * 4 + 2]
      this.nor[j * 4 + 3] = age(this.wear * (1 + o.nor[i * 4 + 3] / 127))
      this.uv[j * 2] = o.uv[i * 2]
      this.uv[j * 2 + 1] = o.uv[i * 2 + 1]
      for (let k = 0; k < 4; k++) this.col[j * 4 + k] = o.col[i * 4 + k]
    }
    this.solid = false
    for (let i = 0; i < o.inds; i += 3) this.tri(f + o.idx[i], f + o.idx[i + 1], f + o.idx[i + 2])
    for (let i = 0; i < o.hards; i++) {
      if (this.hards + 1 > this.hard.length) {
        const n = new Uint32Array(this.hard.length * 2)
        n.set(this.hard)
        this.hard = n
      }
      this.hard[this.hards++] = f + o.hard[i]
    }
    this.solid = keep
  }
  /** Exact-size copies in renderer coordinates (x east, y up, z south), ready to hand to the GPU. */
  pack() {
    const n = this.verts,
      pos = new Float32Array(n * 3),
      nor = new Int8Array(n * 4)
    for (let i = 0; i < n; i++) {
      pos[i * 3] = this.pos[i * 3]
      pos[i * 3 + 1] = this.pos[i * 3 + 2]
      pos[i * 3 + 2] = -this.pos[i * 3 + 1]
      nor[i * 4] = this.nor[i * 4]
      nor[i * 4 + 1] = this.nor[i * 4 + 2]
      nor[i * 4 + 2] = -this.nor[i * 4 + 1]
      nor[i * 4 + 3] = this.nor[i * 4 + 3]
    }
    return {
      pos,
      nor,
      uv: this.uv.slice(0, n * 2),
      col: this.col.slice(0, n * 4),
      idx: this.idx.slice(0, this.inds),
      hard: this.hard.slice(0, this.hards),
    }
  }
  get tris() {
    return this.inds / 3
  }
}
export type Packed = ReturnType<Mesh['pack']>
