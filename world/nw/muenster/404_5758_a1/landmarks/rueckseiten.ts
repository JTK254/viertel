// What stands behind the houses, where only the aerial picture looks in: old blocks of stone laid out on the leaves beside the way behind the lecture halls,
// a table with two seats in the court between the tower and the IT centre, the terraces of the row Rottendorffweg 43 to 51. Places and sizes are traced
// there, heights come from the length of the shadows and from the surface model. What the stones are kept for is not known; table and seats are a guess.
import type { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, prism, random } from '../../../../../kit/shapes.ts'
import { edge } from './moebel.ts'

type On = (x: number, y: number, up?: number) => V3
type Dice = ReturnType<typeof random>
const stone = (tint: string): Paint => ({ mat: 'stone', tint }),
  /** Tones of the stones: washed by the rain, weathered, green with moss. */ TONES = ['#aaa18b', '#8d8675', '#74725f'],
  BOARDS: Paint = { mat: 'wood', tint: '#6a5a47' },
  GREY: Paint = { mat: 'wood', tint: '#6f695c' }

/** The stored blocks: x, y, width, depth, height, tone. They lie in three loose rows, a hand's breadth to half a metre apart. */
const BLOCKS: readonly (readonly [number, number, number, number, number, number])[] = [
  [202.29, 89.6, 0.89, 1.2, 0.68, 0],
  [203.64, 90.13, 1.07, 1, 0.5, 0],
  [203.45, 88.8, 0.96, 0.72, 0.62, 1],
  [204.53, 87.95, 0.8, 1.45, 0.45, 0],
  [202.42, 87.95, 0.82, 1.1, 0.66, 1],
  [203.45, 87.62, 1.1, 0.62, 0.7, 1],
  [202.2, 86.4, 1.17, 1.23, 0.75, 0],
  [203.87, 86.5, 0.67, 0.8, 0.66, 2],
  [204.86, 86.2, 0.6, 0.9, 0.5, 2],
  [202.7, 85.1, 0.84, 0.79, 0.6, 1],
  [203.93, 85, 0.8, 0.87, 0.7, 1],
  [202.8, 84.4, 0.7, 0.36, 0.42, 0],
  [202.85, 83.72, 0.8, 0.6, 0.55, 2],
  [204, 83.8, 0.98, 0.64, 0.7, 2],
  [202.28, 82, 0.84, 0.66, 0.8, 0],
  [203.02, 82.05, 0.44, 0.88, 0.6, 2],
  [204.07, 82.55, 0.68, 0.46, 0.5, 2],
  [204.07, 81.3, 0.68, 0.36, 0.45, 1],
  [203, 80.7, 0.6, 0.54, 0.4, 0],
  [202.87, 79.6, 0.66, 0.95, 0.35, 0],
]
/** Broken pieces: middle, radius and height of a heap, number of pieces. */
const HEAPS: readonly (readonly [number, number, number, number, number])[] = [
  [202.7, 77.5, 1.1, 0.3, 26],
  [202.45, 73.5, 0.7, 0.16, 11],
  [205.1, 86.95, 0.55, 0.06, 5],
  [204.95, 90.35, 0.5, 0.06, 4],
  [201.35, 68.2, 1.5, 0, 9],
  [201.2, 64.8, 1.2, 0, 6],
]

/** A block hewn by hand: no corner is quite square, the top leans a little, `worn` is how far its upper edges are rounded off. */
function block(m: Mesh, at: V3, w: number, d: number, h: number, turn: number, p: Paint, worn: number, rough: number, r: Dice) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)],
    [lx, ly] = [r.range(-rough, rough), r.range(-rough, rough)],
    ring = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([a, b]): V2 => [(a * w) / 2 + r.range(-rough, rough), (b * d) / 2 + r.range(-rough, rough)]),
    q = ([x, y]: V2, z: number): V3 => [at[0] + x * c - y * s, at[1] + x * s + y * c, at[2] + z],
    top = ([x, y]: V2) => h + lx * x + ly * y,
    inner = ring.map(([x, y]): V2 => [x * (1 - (2 * worn) / w), y * (1 - (2 * worn) / d)])
  m.paint(p)
  for (let i = 0; i < 4; i++) {
    const [a, b, e, f] = [ring[i], ring[(i + 1) % 4], inner[(i + 1) % 4], inner[i]]
    m.face([q(a, -0.25), q(b, -0.25), q(b, top(b) - worn), q(a, top(a) - worn)])
    if (worn) m.face([q(a, top(a) - worn), q(b, top(b) - worn), q(e, top(e)), q(f, top(f))])
  }
  m.face(inner.map(v => q(v, top(v))))
}

/** The stones beside the way behind the lecture halls. */
export function stones(out: Part, on: On, fine: boolean) {
  const r = random('stones')
  for (const [x, y, w, d, h, tone] of BLOCKS) {
    const at = on(x, y, 0.05),
      turn = r.range(-0.07, 0.07)
    if (fine) block(out.m, at, w, d, h, turn, stone(TONES[tone]), 0.035, 0.03, r)
    box(out.hit, at, w, d, h, turn)
    edge(out, at[0], at[1], at[2] + h, w, d, turn, h)
  }
  for (const [x, y, R, H, n] of HEAPS) {
    if (H > 0.1) {
      // upright faces inside its outline: a car would climb a body as low as the heap itself (see edge() in moebel.ts)
      const [a, b, z] = on(x, y),
        ring = Array.from({ length: 8 }, (_, i): V2 => [
          a + Math.cos((i * Math.PI) / 4) * R * 0.75,
          b + Math.sin((i * Math.PI) / 4) * R * 0.75,
        ])
      prism(out.hit, ring, z - 0.2, z + 0.75, undefined, false)
    }
    if (!fine) continue
    for (let i = 0; i < n; i++) {
      // the sunflower's way of filling a circle evenly
      const [t, a] = [Math.sqrt((i + 0.5) / n), i * 2.4 + r.range(-0.3, 0.3)],
        size = r.range(0.16, 0.4),
        up = 0.03 + H * (1 - t) * r.range(0.6, 1)
      block(out.m, on(x + Math.cos(a) * R * t, y + Math.sin(a) * R * t, up), size, size * r.range(0.6, 1), size * r.range(0.3, 0.55), r.range(0, 3.1), stone(TONES[r.chance(0.6) ? 0 : 1]), 0, 0.05, r) // prettier-ignore
    }
  }
}

/** Table and seats in the narrow court, seats towards the sun, and one pale block of stone. */
export function court(out: Part, on: On, fine: boolean) {
  const m = out.m,
    seat = (x: number, y: number, w: number) => {
      const [a, b, z] = on(x, y, 0.05),
        t = 0.05
      for (const [u, v, h] of [
        [-1, -1, 0.42],
        [1, -1, 0.42],
        [1, 1, 0.88],
        [-1, 1, 0.88],
      ])
        box(m, [a + (u * (w - t)) / 2, b + v * 0.24, z], t, t, h, 0, GREY)
      box(m, [a, b, z + 0.42], w, 0.54, 0.035, 0, GREY, true)
      for (const v of [0.56, 0.7, 0.84]) box(m, [a, b + 0.235, z + v - 0.05], w - t, 0.022, 0.09, 0, GREY, true)
      box(out.hit, [a, b, z], w, 0.54, 0.46)
      box(out.hit, [a, b + 0.24, z], w, 0.08, 0.88)
    }
  if (fine) {
    const [a, b, z] = on(62.25, 201.1, 0.05)
    for (const u of [-0.66, 0.66]) for (const v of [-0.34, 0.34]) box(m, [a + u, b + v, z], 0.07, 0.07, 0.7, 0, GREY)
    for (let i = 0; i < 6; i++) box(m, [a, b + (i - 2.5) * 0.147, z + 0.7], 1.5, 0.135, 0.035, 0, GREY, true)
    for (const v of [-0.36, 0.36]) box(m, [a, b + v, z + 0.6], 1.3, 0.03, 0.09, 0, GREY, true)
    seat(63.97, 201.15, 0.62)
    seat(65.4, 201.15, 0.5)
    block(m, on(61.6, 200.15, 0.05), 0.88, 0.5, 0.52, 0.03, stone(TONES[0]), 0.03, 0.02, random('court'))
  }
  box(out.hit, on(62.25, 201.1), 1.5, 0.88, 0.78)
  box(out.hit, on(61.6, 200.15), 0.88, 0.5, 0.57)
}

/** Terraces, stepping stones and the hut in the gardens to the south of the row Rottendorffweg 43 to 51. */
export function gardens(out: Part, on: On, fine: boolean) {
  const m = out.m
  for (const [tint, ...ring] of [
    ['#7a7768', [6.5, 3.7], [10.55, 3.7], [10.75, 9.2], [6.4, 8.9]],
    ['#7a7768', [11.3, 5.7], [16.5, 5.7], [16.8, 9.7], [11.1, 9.3]],
    ['#a39d8b', [19.2, 6.3], [24.3, 6.45], [24.5, 10.6], [18.95, 10.2]],
    ['#8b8777', [26.4, 7.6], [31.6, 7.7], [31.6, 11.2], [26.2, 10.8]],
  ] as [string, ...V2[]][]) {
    // over the highest point of the lawn below, not only over its corners
    const level =
        Math.max(
          ...Array.from({ length: 49 }, (_, k) => {
            const [s, t] = [(k % 7) / 6, Math.floor(k / 7) / 6],
              mix = (v: 0 | 1) => (ring[0][v] * (1 - s) + ring[1][v] * s) * (1 - t) + (ring[3][v] * (1 - s) + ring[2][v] * s) * t
            return on(mix(0), mix(1))[2]
          }),
        ) + 0.11,
      low = Math.min(...ring.map(([x, y]) => on(x, y)[2])) - 0.1,
      p = ring.map(([x, y]): V2 => [on(x, y)[0], on(x, y)[1]])
    prism(m, p, low, level, { mat: 'concrete', tint }, { mat: 'paving', tint })
    prism(out.hit, p, low, level)
  }
  // two steps up to each terrace door; the doors are in the recipe and, like the steps, a guess
  for (const [x, y] of [
    [9.67, 9.51],
    [14.05, 9.81],
    [21.36, 10.32],
    [28.14, 10.89],
  ]) {
    const [a, b, z] = on(x, y),
      turn = 0.085
    for (const [d, h] of [[0.64, 0.4], [0.32, 0.58]]) for (const to of fine ? [m, out.hit] : [out.hit]) box(to, [a + (Math.sin(turn) * d) / 2, b - (Math.cos(turn) * d) / 2, z - 0.05], 1.75, d, h, turn, { mat: 'concrete', tint: '#9a9587' }) // prettier-ignore
  }
  // screens between the terraces: rendered walls with a pale cover, their ends seen from the air
  for (const [a, b, h] of [
    [[4.2, 9.4], [4.15, 4], 1.65],
    [[10.9, 9.8], [10.92, 6.1], 1.5],
    [[24.5, 11], [24.45, 6.4], 1.5],
  ] as [V2, V2, number][]) {
    const [p, q] = [on(...a), on(...b)],
      turn = Math.atan2(q[1] - p[1], q[0] - p[0]),
      l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      mid: V3 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.min(p[2], q[2]) - 0.1]
    box(m, mid, l, 0.16, h + 0.1, turn, { mat: 'plaster', tint: '#b9b3a3' })
    box(m, [mid[0], mid[1], mid[2] + h + 0.1], l + 0.06, 0.24, 0.05, turn, { mat: 'concrete', tint: '#a8a294' }, true)
    box(out.hit, mid, l, 0.24, h + 0.15, turn)
  }
  // from the pale terrace down to the end of the garden
  if (fine) {
    const r = random('steps')
    for (let i = 0; i < 7; i++) box(m, on(19.65 + i * 0.13 + r.range(-0.08, 0.08), 5.85 - i * 0.74, 0.02), 0.52, 0.42, 0.065, r.range(-0.12, 0.12), { mat: 'concrete', tint: '#a39d8b' }) // prettier-ignore
  }
  // a hut of boards, its roof falls to the south
  const [a, b, z] = on(33.35, 3.8),
    [w, d] = [1.1, 1.5],
    roof = (y: number) => 2.32 + (y / d) * 0.13
  m.paint(BOARDS)
  m.face([[a - w, b - d, z - 0.2], [a + w, b - d, z - 0.2], [a + w, b - d, z + roof(-d)], [a - w, b - d, z + roof(-d)]]) // prettier-ignore
  m.face([[a + w, b - d, z - 0.2], [a + w, b + d, z - 0.2], [a + w, b + d, z + roof(d)], [a + w, b - d, z + roof(-d)]]) // prettier-ignore
  m.face([[a + w, b + d, z - 0.2], [a - w, b + d, z - 0.2], [a - w, b + d, z + roof(d)], [a + w, b + d, z + roof(d)]]) // prettier-ignore
  m.face([[a - w, b + d, z - 0.2], [a - w, b - d, z - 0.2], [a - w, b - d, z + roof(-d)], [a - w, b + d, z + roof(d)]]) // prettier-ignore
  const e = 0.12,
    lid = (up: number): V3[] => [
      [a - w - e, b - d - e, z + roof(-d - e) + up],
      [a + w + e, b - d - e, z + roof(-d - e) + up],
      [a + w + e, b + d + e, z + roof(d + e) + up],
      [a - w - e, b + d + e, z + roof(d + e) + up],
    ],
    [under, over] = [lid(0), lid(0.07)]
  m.face(over, { mat: 'roof-flat', tint: '#6b574b' })
  m.paint(GREY)
  m.face([...under].reverse())
  for (let i = 0; i < 4; i++) m.face([under[i], under[(i + 1) % 4], over[(i + 1) % 4], over[i]])
  if (fine) {
    // a door to the west
    box(m, [a - w - 0.012, b - 0.2, z], 0.03, 0.86, 1.95, 0, GREY)
    box(m, [a - w - 0.04, b + 0.14, z + 0.98], 0.05, 0.03, 0.12, 0, { mat: 'paint', tint: '#2a2c2c' }, true)
  }
  box(out.hit, [a, b, z - 0.2], 2 * w, 2 * d, 2.65)
}
