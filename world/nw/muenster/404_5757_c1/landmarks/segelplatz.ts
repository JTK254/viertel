// What stands on the broad stairs beside the boathouse: seats with wooden tops, handrails, and the curved wall with its
// view over the lake up in the garden. Block metres, heights from the quay at 54.9 m.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { box, tube } from '../../../../../kit/shapes.ts'
import { RAILS, SEATS, SLOPES, TREADS } from './stellen.ts'

const QUAY = 54.9,
  STEEL: Paint = { mat: 'metal', tint: '#8f9391' },
  WOOD: Paint = { mat: 'wood', tint: '#5f544a' },
  BLOCK: Paint = { mat: 'concrete', tint: '#a19a8c' },
  STEP: Paint = { mat: 'concrete', tint: '#8b867b' },
  WALL: Paint = { mat: 'dressed', tint: '#8f8674' }

export default landmark({
  title: 'Stairs and lookout at the sailing club',
  at: [0, 0],
  bearing: 180,
  z: QUAY,
  sources: [
    'Geobasis NRW: where seats and rails stand (aerial picture)',
    'Mapillary, sequences by "madmaxms", 25 September 2016, and "ramap", 11 April 2020: how they look',
  ],
  build({ fine }) {
    const out = new Part()
    for (const [x, y, l, d, z, turn] of TREADS) box(out.m, [x, y, z - QUAY - 0.34], l, d, 0.34, turn, STEP)
    for (const [ax, ay, bx, by, za, cx, cy, dx, dy, zc] of SLOPES)
      out.hit.face([[cx, cy, zc - QUAY], [dx, dy, zc - QUAY], [bx, by, za - QUAY], [ax, ay, za - QUAY]]) // prettier-ignore
    for (const [x0, y0, x1, y1, z] of SEATS) {
      const l = Math.hypot(x1 - x0, y1 - y0),
        turn = Math.atan2(y1 - y0, x1 - x0),
        at: V3 = [(x0 + x1) / 2, (y0 + y1) / 2, z - QUAY - 0.3]
      box(out.m, at, l - 0.1, 0.36, 0.64, turn, BLOCK)
      if (fine) {
        const nx = -(y1 - y0) / l,
          ny = (x1 - x0) / l
        for (const s of [-0.155, 0, 0.155]) box(out.m, [at[0] + nx * s, at[1] + ny * s, at[2] + 0.65], l, 0.14, 0.05, turn, WOOD, true)
      } else box(out.m, [at[0], at[1], at[2] + 0.65], l, 0.44, 0.05, turn, WOOD)
      box(out.hit, at, l, 0.44, 0.7, turn)
    }
    for (const path of RAILS) {
      const foot = path.map(q => [q[0], q[1], q[2] - QUAY] as V3),
        up = (h: number) => foot.map(q => [q[0], q[1], q[2] + h] as V3)
      tube(out.m, up(0.92), 0.022, fine ? 6 : 3, STEEL, true)
      if (fine) tube(out.m, up(0.5), 0.014, 5, STEEL)
      for (const q of foot) tube(out.m, [[q[0], q[1], q[2] - 0.2], [q[0], q[1], q[2] + 0.92]], 0.022, fine ? 6 : 3, STEEL) // prettier-ignore
      for (let i = 0; i + 1 < foot.length; i++) {
        const [a, b] = [foot[i], foot[i + 1]]
        box(
          out.hit,
          [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.min(a[2], b[2]) - 0.2],
          Math.hypot(b[0] - a[0], b[1] - a[1]),
          0.06,
          1.1 + Math.abs(a[2] - b[2]),
          Math.atan2(b[1] - a[1], b[0] - a[0]),
        )
      }
    }
    // The lookout: a low wall bent round three benches, 58.4 m up
    const n = fine ? 12 : 5,
      arc = Array.from({ length: n + 1 }, (_, i) => {
        const a = -1.75 + (1.95 * i) / n
        return [202 + 6.3 * Math.cos(a), 167.3 + 6.3 * Math.sin(a)]
      })
    for (let i = 0; i < n; i++) {
      const [a, b] = [arc[i], arc[i + 1]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        turn = Math.atan2(b[1] - a[1], b[0] - a[0]),
        at: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 58.3 - QUAY - 1]
      box(out.m, at, l + 0.12, 0.34, 1.42, turn, WALL)
      box(out.m, [at[0], at[1], at[2] + 1.42], l + 0.14, 0.42, 0.07, turn, BLOCK, true)
      box(out.hit, at, l + 0.1, 0.4, 1.5, turn)
    }
    return out
  },
})
