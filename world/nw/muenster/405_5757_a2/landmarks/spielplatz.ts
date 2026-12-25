// The playground behind the filling station: a rope carousel in one sand pit, a digger in the other, three blocks of wood to sit on.
//
// Not a landmark of its own: `parkdeck.ts` calls `playground()`, because a block may name only eight.
// Places and the eight arms: aerial picture. ASSUMED: heights, colours, and that the thing in the eastern pit is a digger for sand;
// from above it is only a post with an arm.
import type { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { box, tube } from '../../../../../kit/shapes.ts'

const STEEL: Paint = { mat: 'metal', tint: '#8f9596' },
  RED: Paint = { mat: 'paint', tint: '#a8402f' },
  ROPE: Paint = { mat: 'plain', tint: '#2f3436' },
  WOOD: Paint = { mat: 'wood', tint: '#9a7b58' }

/** `o`: where the part's origin lies in the block; heights are metres above sea level. */
export function playground(out: Part, o: readonly [number, number], fine: boolean) {
  const m = out.m,
    P = (x: number, y: number, z: number): V3 => [x - o[0], y - o[1], z]
  if (!fine) return
  {
    const [x, y, g] = [204.6, 139.2, GROUND],
      ring = (r: number, z: number) =>
        Array.from({ length: 17 }, (_, i) => P(x + Math.cos((i / 8) * Math.PI) * r, y + Math.sin((i / 8) * Math.PI) * r, z))
    tube(m, [P(x, y, g - 0.3), P(x, y, g + 3.6)], 0.075, 8, RED)
    for (let i = 0; i < 8; i++) {
      const [c, s] = [Math.cos((i / 4) * Math.PI), Math.sin((i / 4) * Math.PI)]
      tube(m, [P(x, y, g + 3.5), P(x + c * 1.5, y + s * 1.5, g + 3.25)], 0.022, 5, STEEL)
      tube(
        m,
        [P(x + c * 1.5, y + s * 1.5, g + 3.25), P(x + c * 1.15, y + s * 1.15, g + 0.6), P(x + c * 0.1, y + s * 0.1, g + 0.5)],
        0.012,
        4,
        ROPE,
      )
    }
    for (const [r, z] of [
      [1.15, 0.6],
      [1.24, 1.3],
      [1.33, 2],
    ])
      tube(m, ring(r, g + z), 0.013, 4, ROPE)
    box(out.hit, P(x, y, g - 0.3), 1.7, 1.7, 2, 0)
  }
  {
    const [x, y, g] = [213.6, 145.2, GROUND]
    tube(m, [P(x, y, g - 0.3), P(x, y, g + 1.1), P(x, y - 0.9, g + 1.45), P(x, y - 1.6, g + 0.75), P(x, y - 1.75, g + 0.35)], 0.045, 7, RED)
    box(m, P(x, y + 0.35, g + 0.45), 0.36, 0.3, 0.06, 0, WOOD)
    tube(m, [P(x, y, g + 0.45), P(x, y + 0.35, g + 0.48)], 0.03, 5, STEEL)
    box(m, P(x, y - 1.75, g + 0.12), 0.26, 0.2, 0.24, 0, STEEL)
    box(out.hit, P(x, y, g - 0.3), 0.4, 0.8, 1.6, 0)
  }
  for (const [x, y, t] of [
    [208.3, 142.9, 0.35],
    [208.1, 144.7, 0.35],
    [209, 146.4, 0],
  ]) {
    box(m, P(x, y, GROUND - 0.1), 1.3, 0.45, 0.55, t + 1.1, WOOD)
    box(out.hit, P(x, y, GROUND - 0.1), 1.3, 0.45, 0.55, t + 1.1)
  }
}
const GROUND = 55.95
