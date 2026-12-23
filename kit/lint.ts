// Checks on finished geometry that catch the mistakes nobody sees in code: faces turned inside out, broken numbers.
import type { Packed } from './mesh.ts'

/** Triangles whose front looks clearly the other way than their normals say: they vanish or go black in the game. */
export function insideOut(p: Packed): { bad: number; all: number; at: [number, number, number] | null } {
  const { pos, idx } = p,
    nor = p.nor as ArrayLike<number>,
    k = nor.length / (pos.length / 3),
    one = p.nor instanceof Int8Array ? 127 : 1
  let bad = 0,
    all = 0,
    at: [number, number, number] | null = null
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3],
      ux = pos[b] - pos[a],
      uy = pos[b + 1] - pos[a + 1],
      uz = pos[b + 2] - pos[a + 2],
      vx = pos[c] - pos[a],
      vy = pos[c + 1] - pos[a + 1],
      vz = pos[c + 2] - pos[a + 2]
    const nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx,
      A = Math.hypot(nx, ny, nz)
    if (A < 1e-6 || A < 4e-3 * Math.max(ux * ux + uy * uy + uz * uz, vx * vx + vy * vy + vz * vz)) continue
    all++ // slivers do not show
    let d = 0
    for (const q of [idx[i], idx[i + 1], idx[i + 2]]) d += (nor[q * k] * nx + nor[q * k + 1] * ny + nor[q * k + 2] * nz) / A
    if (d < -0.9 * one) {
      bad++
      at ??= [pos[a], -pos[a + 2], pos[a + 1]]
    }
  }
  return { bad, all, at }
}

/** Vertices that are not numbers. */
export function broken(p: Packed): number {
  let n = 0
  for (const v of p.pos) if (!Number.isFinite(v)) n++
  return n
}
