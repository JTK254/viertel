// Plants at the water's edge: reed beds and water lilies, laid along a line like a hedge.
import { type Mesh, type V3 } from './mesh.ts'
import type { Random } from './shapes.ts'

const REED = ['#5f7a33', '#6b8039', '#56702f', '#7d8a45'],
  DRY = ['#a08d58', '#8f8a52'],
  PAD = ['#5f7f34', '#6c8a3a', '#7b9140', '#547230']

/** One leaf that bends outwards, seen from both sides. `foot` is how wide it starts, as a part of its full width. */
export function blade(m: Mesh, x: number, y: number, z: number, h: number, dir: number, lean: number, w: number, foot = 1) {
  const c = Math.cos(dir),
    s = Math.sin(dir),
    px = -s * w,
    py = c * w,
    at = (k: number, half: number): V3 => {
      const o = lean * k * k
      return [x + c * o + px * half, y + s * o + py * half, z + h * k * (1 - (lean * k * k * 0.12) / h)]
    }
  const ring = [at(0, -0.5 * foot), at(0, 0.5 * foot), at(0.55, -0.5), at(0.55, 0.5), at(1, 0)] // normals lean upwards so that a bed looks lit from the sky, not like a stack of planks
  for (const side of [1, -1]) {
    const f = m.verts,
      [q, up] = side > 0 && lean > h * 0.45 ? [0.92, 0.3] : [0.42, 0.81] /* a leaf that lies flat has a real underside */
    ring.forEach((p, i) => m.vert(p[0], p[1], p[2], c * q * side, s * q * side, up, i & 1, p[2] - z, i < 2 ? 0.55 : 1))
    for (const [i, j, k] of [
      [0, 1, 2],
      [1, 3, 2],
      [2, 3, 4],
    ])
      side > 0 ? m.tri(f + i, f + j, f + k) : m.tri(f + i, f + k, f + j)
  }
}
/** A tuft of cattails about half a metre across. */
export function reedTuft(m: Mesh, x: number, y: number, z: number, h: number, r: Random) {
  const n = 11 + Math.floor(r() * 6)
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283,
      q = Math.sqrt(r()) * 0.3,
      tall = h * r.range(0.62, 1.08)
    m.paint({ mat: 'foliage', tint: r.chance(0.14) ? r.pick(DRY) : r.pick(REED) })
    blade(
      m,
      x + Math.cos(a) * q,
      y + Math.sin(a) * q,
      z - 0.15,
      tall + 0.15,
      a + r.range(-0.9, 0.9),
      r.range(0.08, 0.5),
      r.range(0.03, 0.055),
    )
  }
  for (let i = r.chance(0.6) ? 2 : 1; i > 0; i--) {
    // the brown heads
    const X = x + r.range(-0.25, 0.25),
      Y = y + r.range(-0.25, 0.25),
      top = h * r.range(0.86, 1.12),
      dx = r.range(-0.07, 0.07),
      dy = r.range(-0.07, 0.07),
      ring = (Z: number, R: number): V3[] =>
        [0, 1, 2, 3].map(k => [X + dx * (Z / top) + Math.cos(k * 1.571) * R, Y + dy * (Z / top) + Math.sin(k * 1.571) * R, z + Z])
    const stack = (l: [number, number][]) => {
      for (let j = 1; j < l.length; j++) {
        const p = ring(l[j - 1][0], l[j - 1][1]),
          q = ring(l[j][0], l[j][1])
        for (let k = 0; k < 4; k++) m.face([p[k], p[(k + 1) % 4], q[(k + 1) % 4], q[k]])
      }
    }
    m.paint({ mat: 'foliage', tint: '#7c8447' })
    stack([
      [-0.1, 0.008],
      [top - 0.27, 0.006],
    ])
    m.paint({ mat: 'foliage', tint: '#4b2e1b' })
    stack([
      [top - 0.27, 0.008],
      [top - 0.25, 0.021],
      [top - 0.06, 0.021],
      [top - 0.04, 0.004],
      [top + 0.1, 0.003],
    ])
  }
}
/** Floating leaves with the notch that water lilies have, here and there a flower. */
export function lilyPads(m: Mesh, x: number, y: number, z: number, n: number, spread: number, r: Random) {
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283,
      q = Math.sqrt(r()) * spread,
      X = x + Math.cos(a) * q,
      Y = y + Math.sin(a) * q,
      R = r.range(0.1, 0.19),
      t = r() * 6.283,
      up = z + 0.012 + r() * 0.012
    m.face(
      [
        [X, Y, up],
        ...Array.from({ length: 9 }, (_, k): V3 => {
          const w = t + 0.22 + (k / 8) * 5.84
          return [X + Math.cos(w) * R, Y + Math.sin(w) * R, up + 0.004]
        }),
      ],
      { mat: 'foliage', tint: r.chance(0.08) ? '#b79a3a' : r.pick(PAD) },
      [],
      undefined,
      [0, 0, 1],
    )
    if (r.chance(0.035)) {
      const Z = up + 0.05,
        f = (k: number, R2: number, h: number): V3 => [X + Math.cos(k * 1.257) * R2, Y + Math.sin(k * 1.257) * R2, Z + h]
      m.paint({ mat: 'plain', tint: r.chance(0.5) ? '#e9e4d2' : '#e0b63c' })
      for (let k = 0; k < 5; k++) {
        m.face([f(k, 0.012, 0), f(k + 0.5, 0.075, 0.055), f(k + 1, 0.012, 0)], undefined, [], undefined, [0, 0, 1])
        m.face([f(k + 1, 0.012, 0), f(k + 0.5, 0.075, 0.055), f(k, 0.012, 0)], undefined, [], undefined, [0, 0, 1])
      }
    }
  }
}
