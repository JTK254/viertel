// Helpers shared by the two rows in this block that the survey has wrong: slabs for pitched roofs, flat roofs with an edge, windows.
import { holeOf, stoneWindow, type Opening, type StoneWindow } from '../../../../../kit/classical.ts'
import type { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { prism, tube } from '../../../../../kit/shapes.ts'

export const lerp = (a: V2, b: V2, t: number): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
export const far = (a: V2, b: V2) => Math.hypot(b[0] - a[0], b[1] - a[1])

/** A sloping sheet with a thickness. The ring may be given either way round; its better side looks up. */
export function sheet(part: Part, ring: V3[], thick: number, p: Paint, edge: Paint = p) {
  let turn = 0
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    turn += a[0] * b[1] - b[0] * a[1]
  })
  const top = turn > 0 ? ring : [...ring].reverse(),
    low = top.map(([x, y, z]): V3 => [x, y, z - thick])
  part.m.face(top, p)
  part.m.face([...low].reverse(), edge)
  top.forEach((a, i) => {
    const j = (i + 1) % top.length
    part.m.face([low[i], low[j], top[j], a], edge)
  })
}

/** A gabled roof over two eaves lines that run side by side, point by point. The ridge runs half way between them. */
export function gabled(
  part: Part,
  left: V2[],
  right: V2[],
  o: { eave: number; ridge: number; out?: number; verge?: number; tile: Paint; edge: Paint; gutter?: Paint },
  fine: boolean,
) {
  const n = left.length - 1,
    over = o.out ?? 0.45,
    drop = (i: number) => ((o.ridge - o.eave) / (far(left[i], right[i]) / 2)) * over
  // the roof stands out over the gables as well: move the first and last pair along the ridge
  const push = (l: V2[], i: number, j: number): V2 => lerp(l[i], l[j], -(o.verge ?? 0.3) / far(l[i], l[j])),
    ends = (l: V2[]) => l.map((p, i) => (i === 0 ? push(l, 0, 1) : i === n ? push(l, n, n - 1) : p)),
    a = ends(left),
    b = ends(right)
  const mid = a.map((p, i): V3 => [...lerp(p, b[i], 0.5), o.ridge])
  for (const [near, away] of [
    [a, b],
    [b, a],
  ]) {
    const foot = near.map((p, i): V3 => [...lerp(p, away[i], -over / far(p, away[i])), o.eave - drop(i)])
    for (let i = 0; i < n; i++) sheet(part, [foot[i], foot[i + 1], mid[i + 1], mid[i]], 0.17, o.tile, o.edge)
    if (fine && o.gutter)
      tube(
        part.m,
        foot.map(([x, y, z]): V3 => [x, y, z - 0.03]),
        0.085,
        8,
        o.gutter,
        true,
      )
  }
  if (fine) tube(part.m, mid, 0.1, 8, o.tile, true)
}

/** A house body with a flat roof, a raised edge round it and a box to bump into. The ring runs counter-clockwise. */
export function flat(part: Part, ring: V2[], z0: number, z1: number, wall: Paint, roof: Paint, edge: Paint, fine: boolean) {
  prism(part.m, ring, z0, z1, wall, roof)
  prism(part.hit, ring, z0, z1)
  if (!fine) return
  const c: V2 = [ring.reduce((s, p) => s + p[0], 0) / ring.length, ring.reduce((s, p) => s + p[1], 0) / ring.length]
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length],
      inner = (p: V2) => lerp(p, c, 0.32 / Math.max(1, far(p, c)))
    sheet(
      part,
      [
        [...a, z1 + 0.16],
        [...b, z1 + 0.16],
        [...inner(b), z1 + 0.16],
        [...inner(a), z1 + 0.16],
      ] as V3[],
      0.2,
      edge,
    )
  })
}

/** A window that can be hung into a wall again and again: `win(u, v)` with u its middle and v its lower edge. */
export function hung(o: StoneWindow & { w: number; h: number }, fine: boolean, add?: (p: Part) => void) {
  const part = stoneWindow({ surround: 0, sill: 0, transom: 0, ...o }, fine),
    ring = holeOf(o.w, o.h, o.arch ?? 0)
  if (fine) add?.(part)
  return (u: number, v: number): Opening => ({ u, v, part, ring })
}
