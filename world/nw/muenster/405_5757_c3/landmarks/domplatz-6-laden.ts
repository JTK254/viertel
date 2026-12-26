// The ground floor of Domplatz 6: glass between concrete piers, and the cafés behind it.
// Coordinates are those of the front: u or x to the right, y into the house, z above the zero of the house (61 m above sea).
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, random } from '../../../../../kit/shapes.ts'
import { shine } from './markt-laden.ts'
import { F } from './markt-parts.ts'

/** Undersides of the shop windows' head and of the concrete beam above them. */
export const HEAD = 2.63,
  BEAM = 3.7
type Coat = Exclude<Paint, string>
const FRAME: Coat = { mat: 'paint', tint: '#988776' },
  LEAF: Coat = { mat: 'metal', tint: '#55524d' },
  SOCLE: Coat = { mat: 'stone', tint: '#827c6f' },
  STEEL: Coat = { mat: 'metal', tint: '#b9b6ae' },
  GLASS = -0.28, // the glass; a real depth, because the photo shows a clear shadow beside the piers
  JAMB = 0.07,
  BACK = 3.55, // the rooms end here with a wall: nobody walks in
  TOP = 3.12
export type Bay = {
  a: number
  b: number
  /** Floor behind the glass. */ floor: number
  door?: 'left' | 'right'
  /** Behind the glass hang curtains instead of a café. */ shut?: boolean
}

/** One bay of glass between two piers. */
export function glazing(out: Part, o: Bay, fine: boolean) {
  const { a, b, floor: g } = o,
    m = out.m,
    look = {
      w: 1,
      h: 1,
      sill: 0,
      transom: 0,
      bars: [1, 1] as [number, number],
      frame: '#988776',
      deep: 0.1,
      arch: 0,
      room: 'shop' as const,
    }
  if (!fine) {
    out.panes.add(F, a, g, b, HEAD + 0.12, 0.045, { ...look, sashes: 3, fw: 0.08 }, 0.4)
    return
  }
  const bar = (u0: number, v0: number, u1: number, v1: number, d = -0.225, p = FRAME) => F.block(m, u0, v0, u1, v1, -0.33, d, p)
  F.panel(m, a, HEAD + 0.12, b, BEAM, -0.26, { ...FRAME, k: 0.8 }) // the awnings hang before it
  bar(a, HEAD, b, HEAD + 0.12)
  bar(a, g - 0.4, a + JAMB, HEAD)
  bar(b - JAMB, g - 0.4, b, HEAD)
  let [w0, w1] = [a + JAMB, b - JAMB]
  if (o.door) {
    const left = o.door === 'left',
      d0 = left ? w0 : w1 - 1.02,
      d1 = d0 + 1.02,
      grip = left ? d1 - 0.16 : d0 + 0.16
    if (left) bar(d1, g - 0.4, (w0 = d1 + 0.13), HEAD)
    else bar((w1 = d0 - 0.13), g - 0.4, d0, HEAD)
    // the leaf: narrow stiles, a high foot
    for (const [u0, v0, u1, v1] of [
      [d0, g + 0.01, d0 + 0.08, HEAD],
      [d1 - 0.08, g + 0.01, d1, HEAD],
      [d0 + 0.08, g + 0.01, d1 - 0.08, g + 0.2],
      [d0 + 0.08, HEAD - 0.1, d1 - 0.08, HEAD],
    ] as const)
      // prettier-ignore
      F.block(m, u0, v0, u1, v1, -0.31, -0.25, LEAF)
    F.block(m, grip - 0.014, g + 0.85, grip + 0.014, g + 1.55, -0.21, -0.182, STEEL)
    F.block(m, d0 - 0.02, g - 0.4, d1 + 0.02, g + 0.01, -0.33, -0.16, SOCLE)
    out.clear.face(
      [
        F.at(d0 + 0.08, g + 0.2, GLASS),
        F.at(d1 - 0.08, g + 0.2, GLASS),
        F.at(d1 - 0.08, HEAD - 0.1, GLASS),
        F.at(d0 + 0.08, HEAD - 0.1, GLASS),
      ],
      'plain',
    )
  }
  F.block(m, w0, g - 0.5, w1, g + 0.34, -0.33, -0.2, SOCLE)
  bar(w0, g + 0.34, w1, g + 0.41, -0.16)
  const n = o.door ? 2 : 3
  for (let i = 1; i < n; i++) {
    const u = w0 + ((w1 - w0) * i) / n
    bar(u - 0.03, g + 0.41, u + 0.03, HEAD)
  }
  if (o.shut) out.panes.add(F, w0, g + 0.41, w1, HEAD, GLASS, { ...look, sashes: n, fw: 0.03, room: 'home' }, 0.7)
  else out.clear.face([F.at(w0, g + 0.41, GLASS), F.at(w1, g + 0.41, GLASS), F.at(w1, HEAD, GLASS), F.at(w0, HEAD, GLASS)], 'plain')
}

// ---- the cafés ---------------------------------------------------------------------------------------
export type Room = {
  x0: number
  x1: number
  floor: number
  /** Colours of the wall, its panelling, the floor and the furniture. */ wall: string
  wood: string
  boards: string
  seat: string
  /** Where tables stand, and from where to where the counter runs. */ tables: number[]
  bar: [number, number]
  /** What stands on the counter: ice in tubs, cakes under glass, or taps. */ goods: 'ice' | 'cake' | 'beer'
  seed: number
}
const paint = (tint: string, k = 1): Paint => ({ mat: 'paint', tint, k })
/** Four sides without lid or foot: legs, cords, bottles. */
function stick(m: Mesh, x: number, y: number, z0: number, z1: number, r: number, p: Paint) {
  const q = (i: number, z: number): V3 => [x + [-r, r, r, -r][i % 4], y + [-r, -r, r, r][i % 4], z]
  m.paint(p)
  for (let i = 0; i < 4; i++) m.face([q(i, z0), q(i + 1, z0), q(i + 1, z1), q(i, z1)])
}
/** A small round table with two chairs that face each other. */
function table(wood: string, seat: string): Part {
  const out = new Part(),
    m = out.m,
    leg = paint('#3b3632')
  lathe(
    m,
    [0, 0, 0.72],
    [
      [0.36, 0],
      [0.36, 0.03],
      [0.001, 0.031],
    ],
    10,
    paint(wood, 1.15),
  )
  stick(m, 0, 0, 0.02, 0.72, 0.03, leg)
  box(m, [0, 0, 0], 0.42, 0.42, 0.02, 0.4, leg)
  for (const s of [-1, 1]) {
    const x = s * 0.62
    box(m, [x, 0, 0.44], 0.4, 0.42, 0.05, 0, paint(seat))
    box(m, [x + s * 0.19, 0, 0.55], 0.03, 0.4, 0.34, 0, paint(seat, 0.9))
    for (const e of [-1, 1]) for (const f of [-1, 1]) stick(m, x + e * 0.17, f * 0.18, 0, e === s ? 0.86 : 0.44, 0.015, leg)
  }
  // a cup and a menu
  lathe(
    m,
    [0.12, -0.08, 0.751],
    [
      [0.03, 0],
      [0.04, 0.06],
      [0.001, 0.05],
    ],
    6,
    paint('#e9e6de'),
  )
  box(m, [-0.1, 0.1, 0.751], 0.02, 0.14, 0.2, 0.5, paint('#d8cbb2'))
  return shine(out)
}
function pendant(): Part {
  const out = new Part(),
    m = out.m
  stick(m, 0, 0, 0.16, 1, 0.005, paint('#26282a'))
  lathe(
    m,
    [0, 0, 0],
    [
      [0.001, 0],
      [0.055, 0.05],
      [0.03, 0.13],
      [0.02, 0.17],
    ],
    7,
    { mat: 'glow', tint: '#ffb35c' },
  )
  return out
}
export function room(out: Part, o: Room) {
  const { x0, x1, floor: g } = o,
    r = random(`dom6${o.seed}`),
    inside = new Part(),
    m = inside.m,
    y0 = 0.33,
    shade = (q: V3) => 0.62 + 0.38 / (1 + Math.max(0, q[1] - y0) * 0.55),
    n = Math.round((x1 - x0) / 0.34),
    at = (i: number, k = n) => x0 + ((x1 - x0) * i) / k
  for (let i = 0; i < n; i++)
    m.face(
      [
        [at(i), y0, g],
        [at(i + 1), y0, g],
        [at(i + 1), BACK, g],
        [at(i), BACK, g],
      ],
      paint(o.boards, r.range(0.86, 1.08)),
      [],
      shade,
    )
  m.face(
    [
      [x0, BACK, TOP],
      [x1, BACK, TOP],
      [x1, y0, TOP],
      [x0, y0, TOP],
    ],
    paint('#cfc8ba'),
    [],
    shade,
  )
  const tall = g + 1.15,
    side = (x: number, a: number, b: number, z0: number, z1: number, p: Paint) =>
      m.face(
        [
          [x, a, z0],
          [x, b, z0],
          [x, b, z1],
          [x, a, z1],
        ],
        p,
        [],
        shade,
      )
  for (const [z0, z1, p] of [
    [g, tall, paint(o.wood)],
    [tall, TOP, paint(o.wall)],
  ] as const) {
    m.face(
      [
        [x0, BACK, z0],
        [x1, BACK, z0],
        [x1, BACK, z1],
        [x0, BACK, z1],
      ],
      p,
      [],
      shade,
    )
    side(x0, y0, BACK, z0, z1, p)
    side(x1, BACK, y0, z0, z1, p)
  }
  // panelling, pictures
  for (let x = x0 + 0.6; x < x1 - 0.2; x += 0.85) box(m, [x, BACK - 0.01, g + 0.12], 0.05, 0.03, 1.03, 0, paint(o.wood, 0.72))
  box(m, [(x0 + x1) / 2, BACK - 0.02, tall], x1 - x0, 0.05, 0.05, 0, paint(o.wood, 1.2))
  const [b0, b1] = o.bar,
    w = b1 - b0,
    c = (b0 + b1) / 2
  for (let x = x0 + 0.9; x < x1 - 0.7; x += 1.5) {
    if (x > b0 - 0.4 && x < b1 + 0.4) continue
    const h = r.range(0.4, 0.62)
    box(m, [x, BACK - 0.02, g + 1.6], h * r.range(0.8, 1.3) + 0.08, 0.03, h + 0.08, 0, paint('#2f2a25'))
    F.panel(
      m,
      x - h * 0.42,
      g + 1.64,
      x + h * 0.42,
      g + 1.6 + h,
      0.05 - BACK,
      paint(['#a9895a', '#7f8c86', '#b9a990', '#8c5b46'][Math.floor(r() * 4)]),
    )
  }
  // the counter with what stands on it, shelves and bottles behind
  box(m, [c, 2.35, g], w, 0.6, 1.06, 0, paint(o.wood, 0.9))
  box(m, [c, 2.33, g + 1.06], w + 0.08, 0.72, 0.05, 0, paint('#4a3a2c'))
  for (const z of [1.42, 1.78, 2.14]) {
    box(m, [c, BACK - 0.13, g + z], w, 0.24, 0.03, 0, paint('#5b4632'), true)
    for (let x = b0 + 0.12; x < b1 - 0.08; x += r.range(0.12, 0.26))
      box(
        m,
        [x, BACK - 0.13, g + z + 0.03],
        0.068,
        0.068,
        r.range(0.13, 0.26),
        0,
        paint(['#3f5a3c', '#7a4a22', '#c9c3b2', '#8a2f2a', '#b98b3a', '#4c5a66'][Math.floor(r() * 6)]),
      )
  }
  if (o.goods === 'beer') for (const e of [-0.4, 0, 0.4]) box(m, [c + e, 2.2, g + 1.11], 0.05, 0.05, 0.34, 0, STEEL)
  else
    for (let i = 0; i < Math.floor(w / 0.27); i++) {
      const x = b0 + 0.18 + i * 0.27,
        ice = ['#e8c8c4', '#d8b27a', '#6b4330', '#b9cfa6', '#efe6cc', '#b5475a', '#e3a45a'],
        cake = ['#8a5a34', '#c9a066', '#5c3524', '#d9c7a6']
      box(
        m,
        [x, 2.18, g + 1.11],
        0.2,
        o.goods === 'ice' ? 0.34 : 0.2,
        0.09,
        0,
        paint((o.goods === 'ice' ? ice : cake)[(i * 3 + o.seed) % (o.goods === 'ice' ? 7 : 4)]),
      )
    }
  out.put(shine(inside), [0, 0, 0])
  const set = table(o.wood, o.seat),
    lamp = pendant()
  for (const x of o.tables) out.put(set, [x, 0.98 + r() * 0.25, g + 0.005], r.range(-0.5, 0.5))
  for (let x = x0 + 1; x < x1 - 0.5; x += 1.95) out.put(lamp, [x, 1.15 + r() * 0.5, TOP - 1 - r() * 0.12])
}
