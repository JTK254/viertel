// The white and brick house at the west end of the avenue. The survey only knows a flat box of nine metres.
// The aerial picture shows a steep tiled roof with its gables to the street and the garden, eight white barrel dormers and
// planted troughs above the eaves; street pictures show the brick gable above a curved white front with a roof terrace.
// Built with x along the ridge (north-west to south-east) and y across it; the curved fronts keep their surveyed outline.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

const BRICK: Paint = { mat: 'brick-fine', tint: '#7d574b' },
  TILE: Paint = { mat: 'roof-tile', tint: '#96563f' },
  WHITE: Paint = { mat: 'plaster', tint: '#dbd8cf' },
  SHEET: Paint = { mat: 'metal', tint: '#c3c7c7' },
  EARTH: Paint = { mat: 'soil', tint: '#4a4a30' },
  STONE: Paint = { mat: 'concrete', tint: '#9a968c' },
  DOOR: Paint = { mat: 'paint', tint: '#4b4f50' }
const PANE: WindowLook = {
  w: 1.6,
  h: 1.4,
  sill: 0,
  arch: 0,
  deep: 0.1,
  sashes: 2,
  transom: 0,
  bars: [1, 1],
  frame: '#d8d8d2',
  fw: 0.07,
  room: 'home',
}

// Heights above 59 m: ground 3.1, eaves 5.6, terrace 8.7, ridge 14.2
const RIDGE = 14.2,
  FALL = 0.93,
  X0 = 0.76,
  X1 = 16.75,
  SIDE = 9.25,
  roofAt = (y: number) => RIDGE - FALL * Math.abs(y)

/** A slab of the roof on the side y > 0, between two distances from the ridge. */
function slab(p: Part, x0: number, x1: number, ya: number, yb: number) {
  const t = 0.24,
    [za, zb] = [roofAt(ya), roofAt(yb)],
    q = (x: number, y: number, z: number): V3 => [x, y, z],
    m = p.m
  m.face([q(x0, ya, za), q(x1, ya, za), q(x1, yb, zb), q(x0, yb, zb)], TILE)
  m.face([q(x1, yb, zb), q(x1, yb, zb - t), q(x0, yb, zb - t), q(x0, yb, zb)], TILE)
  m.face([q(x1, ya, za - t), q(x1, yb, zb - t), q(x1, yb, zb), q(x1, ya, za)], TILE)
  m.face([q(x0, yb, zb - t), q(x0, ya, za - t), q(x0, ya, za), q(x0, yb, zb)], TILE)
  m.face([q(x0, yb, zb - t), q(x1, yb, zb - t), q(x1, ya, za - t), q(x0, ya, za - t)], WHITE)
}

/** A dormer with a barrel roof of pale sheet metal; it looks to y > 0, the ridge is at y = 0. */
function dormer(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    r = 1.1,
    spring = 9.75,
    front = 7,
    foot = roofAt(front) - 0.05,
    n = fine ? 10 : 4,
    back = (z: number) => (RIDGE - z) / FALL,
    arc = Array.from({ length: n + 1 }, (_, i) => [r * Math.cos((Math.PI * i) / n), spring + 0.8 * Math.sin((Math.PI * i) / n)] as V2)
  m.face([[r, front, foot], [-r, front, foot], ...arc.map(([x, z]) => [x, front, z] as V3).reverse()], WHITE) // prettier-ignore
  for (let i = 0; i < n; i++) {
    const [a, b] = [arc[i], arc[i + 1]]
    m.face([[b[0], back(b[1]), b[1]], [a[0], back(a[1]), a[1]], [a[0], front + 0.12, a[1]], [b[0], front + 0.12, b[1]]], SHEET) // prettier-ignore
  }
  m.face([[r, back(spring), spring], [r, front, foot], [r, front, spring]], SHEET) // prettier-ignore
  m.face([[-r, front, spring], [-r, front, foot], [-r, back(spring), spring]], SHEET) // prettier-ignore
  const f = new Face([r, front, foot], [0, 1, 0], [-1, 0, 0])
  p.panes.add(f, 0.25, 0.35, 2 * r - 0.25, 2.1, 0.02, PANE, 0.4)
  return p
}

/** One half of the house: long wall, roof with its trough, dormers. `cuts` are the troughs, `at` the dormers. */
function half(fine: boolean, cuts: V2[], at: number[], seed: number): Part {
  const p = new Part(),
    m = p.m,
    [e0, e1] = [X0 - 0.35, X1 + 0.35],
    [ya, yb] = [7.4, 8.9]
  slab(p, e0, e1, 0, ya)
  slab(p, e0, e1, yb, SIDE + 0.45)
  let x = e0
  for (const [a, b] of cuts) {
    slab(p, x, a, ya, yb)
    m.face([[a, ya, 5], [b, ya, 5], [b, yb, 5], [a, yb, 5]], EARTH) // prettier-ignore
    m.face([[b, ya, 5], [a, ya, 5], [a, ya, roofAt(ya) - 0.2], [b, ya, roofAt(ya) - 0.2]], WHITE) // prettier-ignore
    m.face([[a, yb, 5], [b, yb, 5], [b, yb, roofAt(yb)], [a, yb, roofAt(yb)]], WHITE) // prettier-ignore
    if (fine) for (let k = a + 0.8; k < b - 0.4; k += 1.7) lathe(m, [k, 8.3, 5], [[0.1, 0], [0.42, 0.3], [0.36, 0.75], [0, 1]], 7, { mat: 'grass', tint: '#3d4a28' }) // prettier-ignore
    x = b
  }
  slab(p, x, e1, ya, yb)
  const f = new Face([X1, SIDE, 0], [0, 1, 0], [-1, 0, 0]),
    l = X1 - X0
  f.panel(m, 0, 0, l, roofAt(SIDE) - 0.1, 0, BRICK)
  for (let i = 0; i < 4; i++) {
    const u = 2 + i * 4
    p.panes.add(f, u - 0.8, 3.75, u + 0.8, 5.15, 0.02, PANE, (seed + i * 0.23) % 1)
    if (fine) f.block(m, u - 0.9, 3.65, u + 0.9, 3.75, 0, 0.09, STONE)
  }
  const d = dormer(fine)
  for (const q of at) p.put(d, [q, 0, 0])
  if (fine)
    for (const q of at) {
      // roof windows, one row higher than the dormers
      const s = Math.hypot(1, FALL),
        g = new Face([q + 1.5, 3, roofAt(3)], [0, FALL / s, 1 / s], [-1, 0, 0])
      g.block(m, -0.06, -0.06, 0.96, 1.26, 0, 0.09, DOOR)
      p.panes.add(g, 0, 0, 0.9, 1.2, 0.1, { ...PANE, sashes: 1 }, (q * 0.31) % 1)
    }
  return p
}

export default landmark({
  title: 'White house with the brick gable, Annette-Allee',
  at: [0, 0],
  bearing: 180,
  z: 59,
  sources: [
    'Geobasis NRW: roof, dormers, roof windows and troughs (aerial picture); outline and height of the curved fronts (LoD2)',
    'Mapillary, sequence by "ramap", 11 April 2020: brick gable, white front, terrace; height of the ridge estimated from it',
  ],
  build({ fine }) {
    const out = new Part(),
      body = new Part(),
      m = body.m
    // both gables, brick from the ground to the roof
    for (const [x, s] of [
      [X1, 1],
      [X0, -1],
    ]) {
      // prettier-ignore
      const ring: V3[] = [[x, -SIDE, 0], [x, SIDE, 0], [x, SIDE, roofAt(SIDE) - 0.1], [x, 0, RIDGE - 0.1], [x, -SIDE, roofAt(SIDE) - 0.1]] // prettier-ignore
      m.face(s > 0 ? ring : ring.reverse(), BRICK)
      const f = new Face([x, 0, 0], [s, 0, 0], [0, s, 0])
      body.panes.add(f, -1.1, 8.75, 1.1, 11.35, 0.02, { ...PANE, transom: 0.3 }, 0.6)
      for (const u of [-3.2, 3.2]) body.panes.add(f, u - 0.6, 8.75, u + 0.6, 10.7, 0.02, { ...PANE, sashes: 1 }, 0.2)
      body.panes.add(f, 7, 3.75, 8.2, 5.15, 0.02, PANE, 0.8)
      if (s < 0) body.panes.add(f, -8.2, 3.75, -7, 5.15, 0.02, PANE, 0.1)
      else {
        // house door beside the curved front, one step above the ground
        f.block(m, -8.2, 3.2, -7, 5.4, 0, 0.05, DOOR)
        body.panes.add(f, -7.95, 4.1, -7.25, 5.2, 0.07, { ...PANE, sashes: 1 }, 0.5)
        f.block(m, -8.5, 2.6, -6.7, 3.2, 0, 1, STONE)
      }
    }
    body.put(half(fine, [[1.6, 7], [10, 16]], [2.6, 6.2, 11.8, 15], 0.1), [0, 0, 0]) // prettier-ignore
    // the other half is the same shape turned round, so its places count from the other end
    body.put(half(fine, [[2.4, 15.4]], [3.3, 7, 10.7, 14.4], 0.6), [X0 + X1, 0, 0], Math.PI) // prettier-ignore
    box(m, [8.8, 0, RIDGE - 0.6], 0.7, 0.9, 1.5, 0, BRICK)
    box(body.hit, [(X0 + X1) / 2, 0, 0], X1 - X0, SIDE * 2, 9)
    out.put(body, [6.4, 175.2, 0], Math.atan2(-14.5, 9.8))

    // the curved white fronts with their terraces, in block metres, counter-clockwise from above
    const south: V2[] = [[12.22, 155.93], [12.81, 156.2], [13.52, 156.54], [14.21, 156.89], [14.88, 157.25], [15.54, 157.63], [16.2, 158.02], [16.87, 158.44], [17.41, 158.8], [17.94, 159.16], [18.59, 159.62], [19.21, 160.08], [19.8, 160.55], [20.39, 161.03], [20.98, 161.53], [21.57, 162.06], [22.04, 162.5]], // prettier-ignore
      north: V2[] = [[10.28, 179.91], [9.7, 179.64], [8.98, 179.29], [8.29, 178.94], [7.63, 178.58], [6.97, 178.2], [6.3, 177.8], [5.63, 177.38], [5.09, 177.03], [4.56, 176.66], [3.91, 176.2], [3.29, 175.73], [2.7, 175.27], [2.11, 174.79], [1.52, 174.28], [0.93, 173.75], [0.46, 173.31]] // prettier-ignore
    for (const [curve, a, b] of [
      [south, [20.5, 164.9], [10.6, 158.3]],
      [north, [2, 170.95], [11.9, 177.6]],
    ] as [V2[], V2, V2][]) {
      // prettier-ignore
      const ring = [...curve, a, b]
      prism(out.m, ring, 0, 8.7, WHITE, STONE)
      prism(out.hit, ring, 0, 9.7, WHITE)
      const top = [b, ...curve, a]
      for (let i = 0; i + 1 < top.length; i++) {
        const [p, q] = [top[i], top[i + 1]]
        box(
          out.m,
          [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 8.6],
          Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.05,
          0.2,
          1.1,
          Math.atan2(q[1] - p[1], q[0] - p[0]),
          WHITE,
        )
      }
    }

    // the white garden wall of the house next door: low wall, piers with caps, four rails between them
    const a: V2 = [33.1, 157.1],
      b: V2 = [55.1, 172.1],
      n = 8,
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      turn = Math.atan2(b[1] - a[1], b[0] - a[0]),
      at = (k: number): V3 => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n, 2.85]
    for (let k = 0; k <= n; k++) {
      box(out.m, [at(k)[0], at(k)[1], 2], 0.45, 0.45, 2.35, turn, WHITE)
      box(out.m, [at(k)[0], at(k)[1], 4.35], 0.56, 0.56, 0.1, turn, WHITE, true)
      if (k === n) break
      const c = at(k + 0.5)
      box(out.m, [c[0], c[1], 2], l / n, 0.28, 1.6, turn, WHITE)
      if (fine) for (const h of [3.75, 3.89, 4.03, 4.17]) box(out.m, [c[0], c[1], h], l / n, 0.04, 0.04, turn, SHEET, true)
    }
    box(out.hit, [at(n / 2)[0], at(n / 2)[1], 2], l, 0.4, 2.3, turn)
    return out
  },
})
