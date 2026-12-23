// The old walls are speckled: burnt, almost black bricks and pale orange ones between the red. The brick texture repeats every
// 1.17 m and has none of that, so single bricks are laid over it with the same texture in another colour, exactly on its joints.
import type { Mesh, Paint } from '../../../../../kit/mesh.ts'
import { type Face, random } from '../../../../../kit/shapes.ts'

/** Left, bottom, right, top on a wall. */
export type Rect = readonly [number, number, number, number]

const REPEAT = 1.17,
  COURSE = REPEAT / 14,
  /** Height of the lowest joint in the texture. */ BED = 0.014,
  /** Upright joints in the even and in the odd courses. */ JOINTS = [
    [0.105, 0.343, 0.594, 0.802, 1.035],
    [0.22, 0.461, 0.676, 0.915, 1.153],
  ],
  JOINT = 0.012

/** Colours a part of the bricks inside `areas` that do not touch `skip` (windows, stone, arches). `share` is how many of them. */
export function speckle(
  m: Mesh,
  f: Face,
  areas: readonly Rect[],
  skip: readonly Rect[],
  tints: readonly (readonly [tint: string, weight: number])[],
  share: number,
  seed: number,
) {
  const r = random(seed),
    from = f.o[0] * f.t[0] + f.o[1] * f.t[1],
    all = tints.reduce((s, t) => s + t[1], 0)
  for (const [u0, v0, u1, v1] of areas)
    for (let row = Math.ceil((v0 - BED) / COURSE); (row + 1) * COURSE + BED <= v1; row++) {
      const js = JOINTS[Math.abs(row) % 2],
        a = row * COURSE + BED + JOINT / 2,
        b = a + COURSE - JOINT
      for (let i = Math.floor(((u0 + from) / REPEAT) * 5) - 5; i <= Math.ceil(((u1 + from) / REPEAT) * 5) + 1; i++) {
        const j = (k: number) => js[((k % 5) + 5) % 5] + Math.floor(k / 5) * REPEAT - from,
          p = j(i) + JOINT / 2,
          q = j(i + 1) - JOINT / 2,
          hit = r(),
          pick = r() * all,
          k = r.range(0.8, 1.12)
        if (hit > share || p < u0 || q > u1 || skip.some(s => q > s[0] && p < s[2] && b > s[1] && a < s[3])) continue
        let w = 0
        const tint = (tints.find(t => (w += t[1]) >= pick) ?? tints[0])[0]
        f.panel(m, p, a, q, b, 0.008, { mat: 'brick', tint, k } satisfies Paint)
      }
    }
}
/** Rectangle round a middle, for windows given by axis, width, lower and upper edge. */
export const about = (u: number, w: number, v0: number, v1: number): Rect => [u - w / 2, v0, u + w / 2, v1]
