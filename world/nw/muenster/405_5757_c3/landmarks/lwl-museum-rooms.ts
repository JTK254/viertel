// What one sees through the big panes of the new house: plain rooms with a floor, walls, a ceiling and a little furniture.
// They are real rooms behind clear glass, because the painted offices of the window shader look wrong at this size.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe } from '../../../../../kit/shapes.ts'
import { along, BLACK, glaze, grow, span, type Rect, type Wall } from './lwl-museum-wall.ts'

export type Room = { wall: string; floor: string; ceil: string }
/** The art society's hall is painted a pale green, which tints its whole corner. */
export const MINT: Room = { wall: '#a4c4ac', floor: '#7f847c', ceil: '#b4c6b6' },
  CAFE: Room = { wall: '#6c6d60', floor: '#5d5346', ceil: '#8b9184' },
  FOYER: Room = { wall: '#a9aca4', floor: '#85847d', ceil: '#b3b6ae' },
  GALLERY: Room = { wall: '#66797c', floor: '#4a5454', ceil: '#7f9091' }

/** Clear glass in a thin dark frame, `d` out of the wall plane. */
export function pane(w: Wall, [u0, v0, u1, v1]: Rect, d: number, sashes: number, fw = 0.07) {
  const { p, m, f } = w
  p.clear.face([f.at(u0, v0, d), f.at(u1, v0, d), f.at(u1, v1, d), f.at(u0, v1, d)], 'plain')
  m.paint(BLACK)
  const [a, b] = [d - 0.07, d + 0.035]
  f.block(m, u0, v0, u1, v0 + fw, a, b)
  f.block(m, u0, v1 - fw, u1, v1, a, b)
  f.block(m, u0, v0 + fw, u0 + fw, v1 - fw, a, b)
  f.block(m, u1 - fw, v0 + fw, u1, v1 - fw, a, b)
  for (let i = 1; i < sashes; i++) {
    const u = u0 + ((u1 - u0) * i) / sashes
    f.block(m, u - 0.03, v0 + fw, u + 0.03, v1 - fw, a, b)
  }
}
/** Shop-front glass: clear with a room behind it close up, a dark sheet from afar. */
export function front(w: Wall, q: Rect, d: number, sashes: number, fine: boolean) {
  if (fine) pane(w, q, d, sashes)
  else glaze(w.p, w.f, q, d, { sashes, fw: 0.1, room: 'dark' })
}

/** The inside of a room over a counter-clockwise outline. `open` says which sides are glass. It gets darker away from the windows. */
export function inside(p: Part, ring: readonly V2[], open: readonly boolean[], z0: number, z1: number, look: Room) {
  const m = p.m,
    n = ring.length,
    gap = (q: V3) => {
      let best = 1e9
      for (let i = 0; i < n; i++) {
        if (!open[i]) continue
        const [a, b] = [ring[i], ring[(i + 1) % n]],
          L = span(a, b),
          t = Math.max(0, Math.min(1, ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / (L * L)))
        best = Math.min(best, Math.hypot(q[0] - a[0] - (b[0] - a[0]) * t, q[1] - a[1] - (b[1] - a[1]) * t))
      }
      return best
    },
    shade = (q: V3) => 0.42 + 0.58 / (1 + gap(q) * 0.28),
    at = (z: number) => ring.map((q): V3 => [q[0], q[1], z]),
    plaster = (tint: string): Paint => ({ mat: 'plaster', tint })
  m.face(at(z0), plaster(look.floor), [], shade)
  m.face(at(z1).reverse(), plaster(look.ceil), [], shade)
  m.paint(plaster(look.wall))
  // a second, hidden skin keeps the sun from shining through the edges of the room
  const back = grow(
    ring,
    open.map(o => (o ? 0 : 0.1)),
  )
  m.face(back.map((q): V3 => [q[0], q[1], z1 + 0.1]).reverse())
  for (let i = 0; i < n; i++) {
    if (open[i]) continue
    const [a, b] = [back[i], back[(i + 1) % n]]
    m.face([
      [b[0], b[1], z0 - 0.1],
      [a[0], a[1], z0 - 0.1],
      [a[0], a[1], z1 + 0.1],
      [b[0], b[1], z1 + 0.1],
    ])
  }
  for (let i = 0; i < n; i++) {
    if (open[i]) continue
    const [a, b] = [ring[i], ring[(i + 1) % n]],
      k = Math.max(1, Math.round(span(a, b) / 3))
    // in strips, so that the shade can fall off along the wall
    for (let j = 0; j < k; j++) {
      const [s, t] = [j / k, (j + 1) / k].map((v): V2 => [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v])
      m.face(
        [
          [t[0], t[1], z0],
          [s[0], s[1], z0],
          [s[0], s[1], z1],
          [t[0], t[1], z1],
        ],
        undefined,
        [],
        shade,
      )
    }
  }
}
/** A window with a plain room of its own behind it. */
export function windowRoom(w: Wall, q: Rect, d: number, sashes: number, depth: number, look: Room, fine: boolean, fw = 0.07) {
  if (!fine) return glaze(w.p, w.f, q, Math.max(d, 0.02), { sashes, fw: 0.12, room: 'dark' })
  pane(w, q, d, sashes, fw)
  const ring: V2[] = [
    [q[0], -d],
    [q[2], -d],
    [q[2], depth - d],
    [q[0], depth - d],
  ]
  inside(w.p, ring, [true, false, false, false], q[1], q[3], look)
}

/** Hanging cloth behind the glass between two points, in soft folds. */
export function curtain(p: Part, a: V2, b: V2, z0: number, z1: number, tint = '#b4d3b4') {
  const L = span(a, b),
    n = Math.max(4, Math.round(L / 0.09)),
    at = (i: number) => along(a, b, (L * i) / n, i % 2 ? 0.05 : -0.05)
  p.m.paint({ mat: 'plaster', tint })
  for (let i = 0; i < n; i++) {
    const [s, t] = [at(i), at(i + 1)]
    p.m.face([
      [s[0], s[1], z0],
      [t[0], t[1], z0],
      [t[0], t[1], z1],
      [s[0], s[1], z1],
    ])
  }
}
const WHITE: Paint = { mat: 'plaster', tint: '#e6e6df' }
export const post = (p: Part, q: V2, z0: number, z1: number) =>
  lathe(
    p.m,
    [q[0], q[1], z0],
    [
      [0.17, 0],
      [0.17, z1 - z0],
    ],
    14,
    WHITE,
  )
/** Round café table with two chairs. */
export function table(): Part {
  const p = new Part(),
    WOOD: Paint = { mat: 'wood', tint: '#7a5a3c' }
  lathe(
    p.m,
    [0, 0, 0],
    [
      [0.24, 0],
      [0.03, 0.03],
      [0.03, 0.71],
      [0.38, 0.72],
      [0.38, 0.75],
      [0, 0.75],
    ],
    12,
    BLACK,
  )
  for (const s of [-1, 1]) {
    box(p.m, [s * 0.72, 0, 0.4], 0.42, 0.42, 0.05, 0, WOOD, true)
    box(p.m, [s * 0.92, 0, 0.45], 0.04, 0.42, 0.42, 0, WOOD, true)
    for (const [x, y] of [
      [-0.18, -0.18],
      [0.18, -0.18],
      [-0.18, 0.18],
      [0.18, 0.18],
    ])
      box(p.m, [s * 0.72 + x, y, 0], 0.03, 0.03, 0.4, 0, BLACK)
  }
  return p
}
/** Lamp on a cable: hangs from z = 0 down. */
export function lamp(drop: number): Part {
  const p = new Part()
  lathe(
    p.m,
    [0, 0, -drop],
    [
      [0.16, 0],
      [0.13, 0.12],
      [0.012, 0.16],
      [0.012, drop],
    ],
    10,
    BLACK,
  )
  lathe(
    p.m,
    [0, 0, -drop - 0.02],
    [
      [0, 0],
      [0.13, 0.03],
    ],
    10,
    { mat: 'glow', tint: '#ffe9c4' },
  )
  return p
}
/** Counter or desk. */
export const desk = (p: Part, q: V2, w: number, d: number, z: number, turn: number, paint: Paint = WHITE) =>
  box(p.m, [q[0], q[1], z], w, d, 1.05, turn, paint)
