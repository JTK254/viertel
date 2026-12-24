// Shapes given as a grid of points: spokes, seats, dashboards, mirror housings. Normals and winding take care of themselves.
import { cross, dot, type Mesh, type Paint, type V3 } from './mesh.ts'

export type Loft = {
  /** The last column joins the first. */ ring?: boolean
  /** Cells that meet at a sharper angle than this keep an edge; given as its cosine. */ edge?: number
  /** Direction the sheet looks in; 'grid': towards who sees rows going up and columns to the right. Left out, it looks away from its own
   *  middle, as closed things do. */ out?: V3 | 'grid'
  /** Share of the light that gets there, for corners and hollows. */ shade?: (p: V3, row: number, col: number) => number
  /** Normals that are known better than from the flat cells, where a strip of two triangles stands for something round. Null: take the cells. */
  normal?: (row: number, col: number) => V3 | null
}
// Math.hypot takes many times as long as a root
const long = (x: number, y: number, z: number) => Math.sqrt(x * x + y * y + z * z),
  far = (a: V3, b: V3) => long(a[0] - b[0], a[1] - b[1], a[2] - b[2])

/** A skin over rows and columns of points. Two equal rows make an edge between smooth parts, a row in one point closes an end.
 *  `paint` may differ from cell to cell, null leaves a cell open; hand in the same object for the same paint. */
export function loft(
  m: Mesh,
  grid: readonly (readonly V3[])[],
  paint: Paint | ((row: number, col: number) => Paint | null),
  { ring = false, edge = 0.76, out, shade, normal }: Loft = {},
) {
  const R = grid.length,
    C = grid[0].length,
    cr = R - 1,
    cc = ring ? C : C - 1,
    n = new Float64Array(cr * cc * 3),
    size = new Float64Array(cr * cc),
    mid = [0, 0, 0]
  if (!out) for (const row of grid) for (const p of row) for (let k = 0; k < 3; k++) mid[k] += p[k] / (R * C)
  let side = 0
  for (let r = 0; r < cr; r++)
    for (let c = 0; c < cc; c++) {
      const d = c + 1 === C ? 0 : c + 1,
        p = grid[r][c],
        q = grid[r][d],
        s = grid[r + 1][c],
        t = grid[r + 1][d],
        [ax, ay, az] = [t[0] - p[0], t[1] - p[1], t[2] - p[2]],
        [bx, by, bz] = [s[0] - q[0], s[1] - q[1], s[2] - q[2]],
        x = ay * bz - az * by,
        y = az * bx - ax * bz,
        z = ax * by - ay * bx,
        i = r * cc + c
      n[i * 3] = x
      n[i * 3 + 1] = y
      n[i * 3 + 2] = z
      size[i] = long(x, y, z)
      if (out === 'grid') continue
      side += out
        ? x * out[0] + y * out[1] + z * out[2]
        : x * ((p[0] + t[0]) / 2 - mid[0]) + y * ((p[1] + t[1]) / 2 - mid[1]) + z * ((p[2] + t[2]) / 2 - mid[2])
    }
  // the texture runs along the skin, in metres
  const U = new Float64Array(R * C),
    V = new Float64Array(R * C),
    point: boolean[] = []
  for (let r = 0; r < R; r++) {
    const row = grid[r]
    point.push(row.every(p => far(p, row[0]) < 1e-6))
    for (let c = 0; c < C; c++) {
      const i = r * C + c
      if (c) U[i] = U[i - 1] + far(row[c], row[c - 1])
      if (r) V[i] = V[i - C] + far(row[c], grid[r - 1][c])
    }
  }
  const flip = side < 0,
    // vertices made so far at every point: the sum of the normals they are smooth with, their paint and number
    made: { x: number; y: number; z: number; paint: Paint; id: number }[][] = []
  let last: Paint | null = null
  const corner = (r: number, c: number, cell: number, p: Paint): number => {
    const ox = n[cell * 3],
      oy = n[cell * 3 + 1],
      oz = n[cell * 3 + 2],
      limit = edge * size[cell],
      cap = point[r],
      cells = cap ? cc : 2
    let x = 0,
      y = 0,
      z = 0
    const given = normal?.(r, c)
    if (given) [x, y, z] = flip ? [-given[0], -given[1], -given[2]] : given
    for (let a = r ? r - 1 : 0; !given && a <= r && a < cr; a++)
      for (let k = 0; k < cells; k++) {
        let e = cap ? k : c - 1 + k
        if (ring) e = e < 0 ? cc - 1 : e === cc ? 0 : e
        else if (e < 0 || e >= cc) continue
        const i = (a * cc + e) * 3
        if (n[i] * ox + n[i + 1] * oy + n[i + 2] * oz < limit * size[i / 3]) continue
        x += n[i]
        y += n[i + 1]
        z += n[i + 2]
      }
    const known = (made[r * C + c] ??= [])
    for (const k of known) if (k.x === x && k.y === y && k.z === z && k.paint === p) return k.id
    if (last !== p) m.paint((last = p))
    const h = (flip ? -1 : 1) / (long(x, y, z) || 1),
      q = grid[r][c],
      id = m.vert(q[0], q[1], q[2], x * h, y * h, z * h, U[r * C + c], V[r * C + c], shade ? shade(q, r, c) : 1)
    known.push({ x, y, z, paint: p, id })
    return id
  }
  for (let r = 0; r < cr; r++)
    for (let c = 0; c < cc; c++) {
      const cell = r * cc + c
      if (size[cell] < 1e-10) continue
      const p = typeof paint === 'function' ? paint(r, c) : paint
      if (!p) continue
      const d = c + 1 === C ? 0 : c + 1,
        [a, b] = [grid[r][c], grid[r][d]],
        [e, f] = [grid[r + 1][d], grid[r + 1][c]],
        tri = (i: number, j: number, k: number) => (flip ? m.tri(i, k, j) : m.tri(i, j, k)),
        A = corner(r, c, cell, p)
      // where two corners fall together, a triangle is left
      if (far(a, b) < 1e-6) tri(A, corner(r + 1, d, cell, p), corner(r + 1, c, cell, p))
      else if (far(b, e) < 1e-6) tri(A, corner(r, d, cell, p), corner(r + 1, c, cell, p))
      else {
        const B = corner(r, d, cell, p),
          E = corner(r + 1, d, cell, p)
        if (far(e, f) < 1e-6 || far(f, a) < 1e-6) {
          tri(A, B, E)
          continue
        }
        const F = corner(r + 1, c, cell, p)
        if (far(a, e) <= far(b, f) + 1e-6) {
          tri(A, B, E)
          tri(A, E, F)
        } else {
          tri(A, B, F)
          tri(B, E, F)
        }
      }
    }
}

/** Adds a part in another position: `x`, `y` and `z` say where its own axes point. A left-handed set mirrors it. */
export function place(m: Mesh, o: Mesh, at: V3 = [0, 0, 0], x: V3 = [1, 0, 0], y: V3 = [0, 1, 0], z: V3 = [0, 0, 1]) {
  const f = m.verts,
    flip = dot(x, cross(y, z)) < 0,
    keep = m.solid,
    { pos, nor, uv, col, idx } = o
  for (let i = 0; i < o.verts; i++) {
    const [a, b, c] = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]],
      [d, e, g] = [nor[i * 4], nor[i * 4 + 1], nor[i * 4 + 2]],
      j =
        m.vert(
          at[0] + x[0] * a + y[0] * b + z[0] * c,
          at[1] + x[1] * a + y[1] * b + z[1] * c,
          at[2] + x[2] * a + y[2] * b + z[2] * c,
          0,
          0,
          1,
          uv[i * 2],
          uv[i * 2 + 1],
        ) * 4
    for (let k = 0; k < 3; k++) m.nor[j + k] = Math.round(x[k] * d + y[k] * e + z[k] * g)
    m.nor[j + 3] = Math.round((m.wear * (1 + nor[i * 4 + 3] / 127) - 1) * 127)
    m.uv[j / 2] = uv[i * 2]
    m.uv[j / 2 + 1] = uv[i * 2 + 1]
    for (let k = 0; k < 4; k++) m.col[j + k] = col[i * 4 + k]
  }
  m.solid = false
  for (let i = 0; i < o.inds; i += 3) m.tri(f + idx[i], f + idx[i + (flip ? 2 : 1)], f + idx[i + (flip ? 1 : 2)])
  m.solid = keep
}
/** Turns a part around one of its axes; `turned('x', a)` are the last three arguments of `place`. */
export function turned(axis: 'x' | 'y' | 'z', a: number): [V3, V3, V3] {
  const c = Math.cos(a),
    s = Math.sin(a)
  if (axis === 'x')
    return [
      [1, 0, 0],
      [0, c, s],
      [0, -s, c],
    ]
  if (axis === 'y')
    return [
      [c, 0, -s],
      [0, 1, 0],
      [s, 0, c],
    ]
  return [
    [c, s, 0],
    [-s, c, 0],
    [0, 0, 1],
  ]
}
