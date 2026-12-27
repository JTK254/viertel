// The bed of evergreens between the northern footpath and the lecture halls, and the concrete that holds it in: every foot point read off the street picture of
// February 2026 whose camera stood nearest. Along the court runs a level wall of hollow blocks half a metre long; from above the earth in them is a row of dark
// squares (orthophoto). Along the footpath lie long blocks and between them pairs set across, no two of the same height, old leaves in the gaps. The evergreens
// cover the ground along both walls like a carpet (dark in the orthophoto); west of them stand low shrubs with reddish twigs. Their summer dress is a guess.
import type { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, random, type Random } from '../../../../../kit/shapes.ts'
import { far } from './bauteile.ts'
import { groundAt } from './boden.ts'
import { edge } from './moebel.ts'
import { leaves, thicket } from './wiese.ts'

/** The blocks along the footpath from west to east: front corners, depth, top above the sea. The last one stands askew in the corner. */
const BLOCKS: readonly (readonly [x0: number, y0: number, x1: number, y1: number, deep: number, top: number])[] = [
  [17.11, 129.48, 18, 129.86, 0.3, 62.82], [18.12, 129.92, 18.38, 130.03, 0.5, 62.79], [18.48, 130.06, 18.75, 130.17, 0.5, 62.81], [18.86, 130.17, 20.75, 130.43, 0.3, 62.77], [20.76, 130.435, 21.16, 130.545, 0.3, 62.775],
  [21.55, 130.7, 22.02, 130.76, 0.5, 62.8], [22.19, 130.72, 22.62, 130.8, 0.5, 62.83], [22.78, 130.74, 23.74, 130.83, 0.3, 62.78], [23.75, 130.83, 24.71, 130.89, 0.3, 62.775],
  [24.86, 130.9, 25.35, 130.93, 0.5, 62.75], [25.46, 130.92, 25.99, 130.97, 0.5, 62.765], [26.14, 130.93, 27.93, 131.21, 0.3, 62.72], [27.95, 131.47, 28.17, 131.67, 0.5, 62.77],
] // prettier-ignore
/** The wall along the court: front line from its southern end, how many blocks, top. */
const WALL = { from: [28.1, 131.94] as V2, to: [28.06, 137.45] as V2, n: 11, deep: 0.3, top: 62.785 }
/** What grows behind them: the border along the wall and, point for point, the one on the other side. */
const EVERGREEN: [V2[], V2[]] = [[[22.72, 131.2], [24.7, 131.3], [26.1, 131.5], [27.55, 131.95], [27.76, 133.2], [27.74, 135.6], [27.72, 138.1]], [[22.7, 133.35], [23.8, 133.5], [24.7, 133.65], [25.2, 133.9], [25.28, 134.6], [25.22, 136.2], [25.2, 138.1]]], // prettier-ignore
  REDDISH: [V2[], V2[]] = [[[17.2, 129.95], [18.8, 130.55], [21, 130.95], [22.75, 131.2]], [[17.4, 132.4], [19, 132.8], [20.8, 133.1], [22.7, 133.35]]] // prettier-ignore

/** One block, dark where the rain runs over its edge and lighter towards the foot, with moss in places. */
function block(m: Mesh, a: V2, b: V2, deep: number, low: number, top: number, r: Random, light: number) {
  const L = far(a, b),
    [ux, uy] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    ring: V2[] = [a, b, [b[0] - uy * deep, b[1] + ux * deep], [a[0] - uy * deep, a[1] + ux * deep]] // prettier-ignore
  for (const [i, p] of ring.entries()) {
    const q = ring[(i + 1) % 4],
      l = far(p, q),
      n = Math.max(1, Math.round(l / 0.27)),
      [nx, ny] = [(q[1] - p[1]) / l, -(q[0] - p[0]) / l],
      first = m.verts
    m.paint({ mat: 'concrete', tint: '#39362e' })
    for (let k = 0; k <= n; k++) {
      const [x, y] = [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]
      for (const [z, tone] of [[low, r.range(1.1, 1.7)], [top, r.range(0.55, 0.95)]]) m.vert(x, y, z, nx, ny, 0, (k * l) / n + i, z, tone * light * (i & 1 && L < 1 ? 0.55 : 1)) // prettier-ignore
      if (k) {
        m.tri(first + 2 * k - 2, first + 2 * k, first + 2 * k + 1)
        m.tri(first + 2 * k - 2, first + 2 * k + 1, first + 2 * k - 1)
      }
    }
  }
  // the top: grey where people sit, green where nobody does
  const n = Math.max(1, Math.round(L / 0.4)),
    first = m.verts
  for (let k = 0; k <= n; k++)
    for (const d of [0, deep]) {
      m.paint({ mat: 'asphalt', tint: r.pick(['#4b493f', '#43442f', '#55534a', '#3d402a']) })
      m.vert(a[0] + ((b[0] - a[0]) * k) / n - uy * d, a[1] + ((b[1] - a[1]) * k) / n + ux * d, top, 0, 0, 1, (k * L) / n, d)
    }
  for (let k = 0; k < n; k++) {
    m.tri(first + 2 * k, first + 2 * k + 2, first + 2 * k + 3)
    m.tri(first + 2 * k, first + 2 * k + 3, first + 2 * k + 1)
  }
}

/** `on` turns a place of the block into one of the landmark, `up` metres above the ground; `Z` is the landmark's height above the sea. */
export function bed(out: Part, on: (x: number, y: number, up?: number) => V3, Z: number, fine: boolean) {
  const r = random('beet'),
    here = ([x, y]: V2): V2 => [on(x, y)[0], on(x, y)[1]],
    mid = (a: V2, b: V2, deep: number): V2 => {
      const l = far(a, b)
      return here([(a[0] + b[0]) / 2 - ((b[1] - a[1]) / l) * (deep / 2), (a[1] + b[1]) / 2 + ((b[0] - a[0]) / l) * (deep / 2)])
    },
    turn = (a: V2, b: V2) => Math.atan2(b[1] - a[1], b[0] - a[0]),
    /** What stops feet and wheels: the row is one piece for them, nobody fits into its gaps. */
    stop = (a: V2, b: V2, top: number) => {
      const [x, y] = mid(a, b, 0.32),
        ground = [0, 0.25, 0.5, 0.75, 1].map(t => groundAt(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)),
        low = Math.min(...ground)
      box(out.hit, [x, y, low - 0.3 - Z], far(a, b), 0.32, top - low + 0.3, turn(a, b))
      // bumpers are held as high over the highest place before the row (see edge() in moebel.ts)
      edge(out, x, y, top - Z, far(a, b), 0.32, turn(a, b), top - Math.max(...ground) - 0.07)
    },
    CORE: Paint = { mat: 'concrete', tint: '#1d1b17' }
  stop([17.11, 129.5], [21.2, 130.57], 62.84)
  stop([21.2, 130.57], [28, 131.24], 62.84)
  stop([28, 131.24], [28.12, 131.94], 62.84)
  stop(WALL.from, WALL.to, 62.84)
  if (!fine) {
    for (const [a, b, top] of [[[17.11, 129.5], [21.2, 130.57], 62.79], [[21.2, 130.57], [28, 131.24], 62.77], [WALL.from, WALL.to, 62.785]] as [V2, V2, number][]) box(out.m, [...mid(a, b, 0.3), 62.1 - Z], far(a, b), 0.3, top - 62.1, turn(a, b), { mat: 'concrete', tint: '#39362e' }) // prettier-ignore
    thicket(out.m, 'beet', EVERGREEN[0].map(here), EVERGREEN[1].map(here), 62.46 - Z, 0.5, false)
    thicket(out.m, 'rot', REDDISH[0].map(here), REDDISH[1].map(here), 62.5 - Z, 0.56, false, true)
    return
  }
  for (const [x0, y0, x1, y1, deep, top] of BLOCKS)
    block(out.m, here([x0, y0]), here([x1, y1]), deep, groundAt((x0 + x1) / 2, (y0 + y1) / 2) - 0.1 - Z, top - Z, r, 1.15)
  const step = (k: number): V2 => [
    WALL.from[0] + ((WALL.to[0] - WALL.from[0]) * k) / WALL.n,
    WALL.from[1] + ((WALL.to[1] - WALL.from[1]) * k) / WALL.n,
  ]
  for (let k = 0; k < WALL.n; k++) {
    const [a, b] = [step(k + 0.006), step(k + 0.994)],
      top = WALL.top - Z + r.range(-0.004, 0.004),
      side = r.range(-0.006, 0.006)
    block(out.m, here([a[0] + side, a[1]]), here([b[0] + side, b[1]]), WALL.deep, groundAt(...a) - 0.1 - Z, top, r, 0.85)
    // earth in the two holes of the block
    for (const t of [0.27, 0.73]) box(out.m, [...mid(step(k + t - 0.18), step(k + t + 0.18), WALL.deep), top - 0.02], 0.17, 0.17, 0.026, 1.578, { mat: 'soil', tint: '#1f1d15' }) // prettier-ignore
  }
  // a dark core closes the joints; the shadow of a wall begins a hand behind its far side and would leave a bright line at the foot
  box(
    out.m,
    [...mid(WALL.from, WALL.to, WALL.deep), 62.1 - Z],
    far(WALL.from, WALL.to) - 0.03,
    WALL.deep - 0.03,
    WALL.top - 62.11,
    turn(WALL.from, WALL.to),
    CORE,
  )
  thicket(out.m, 'beet', EVERGREEN[0].map(here), EVERGREEN[1].map(here), 62.46 - Z, 0.5, true)
  thicket(out.m, 'rot', REDDISH[0].map(here), REDDISH[1].map(here), 62.5 - Z, 0.56, true, true)
  // old leaves of the hornbeams, blown against the wall and into the gaps
  for (const [x, y, n, long, wide, dir] of [[21.36, 130.72, 60, 0.18, 0.14, 0.2], [22.1, 130.64, 30, 0.08, 0.22, 0.2], [22.7, 130.66, 26, 0.08, 0.22, 0.2], [19.8, 130.2, 30, 0.9, 0.07, 0.13], [23.7, 130.72, 34, 0.95, 0.07, 0.08], [24.79, 130.84, 24, 0.08, 0.18, 0.1], [25.41, 130.86, 18, 0.06, 0.16, 0.1], [26.06, 130.84, 24, 0.08, 0.16, 0.1], [27, 130.96, 26, 0.85, 0.07, 0.16], [28.24, 133.6, 60, 1.6, 0.1, 1.57], [28.27, 136.2, 46, 1.1, 0.1, 1.57], [28.14, 131.84, 26, 0.12, 0.1, 0.6]]) leaves(out.m, r, on(x, y, 0.075), n, long, wide, dir) // prettier-ignore
}
