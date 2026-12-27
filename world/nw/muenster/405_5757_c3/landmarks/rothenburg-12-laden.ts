// Ground floor of Rothenburg 12 and 13: slabs of pale sandstone, frames of metal, doors of glass, and the two shops behind them, one with
// chocolates and one with delicatessen. What stands in the shops is made up; the names on the signs are invented too.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, random, tube } from '../../../../../kit/shapes.ts'
import { shine } from './markt-laden.ts'
import { circle, F } from './markt-parts.ts'
import { P } from './rothenburg-3-teile.ts'
import { line, SAND } from './rothenburg-12-uhr.ts'
import { dim } from './rothenburg-12-ziegel.ts'

export const STEEL: Paint = { mat: 'metal', tint: '#a9a8a3' }
const JOINT = dim(SAND, 0.42)

/** Slabs over the shop windows: columns and rows given by their joints, every slab with a shade of its own. */
export function slabs(m: Mesh, us: readonly number[], vs: readonly number[], seed: string) {
  const r = random(seed)
  for (let i = 0; i + 1 < us.length; i++) for (let j = 0; j + 1 < vs.length; j++) F.panel(m, us[i], vs[j], us[i + 1], vs[j + 1], 0, dim(SAND, r.range(0.94, 1.05))) // prettier-ignore
  for (const v of vs.slice(1, -1)) line(m, [us[0], v], [us[us.length - 1], v], 0.009, 0.004, JOINT)
  for (const u of us.slice(1, -1)) line(m, [u, vs[0]], [u, vs[vs.length - 1]], 0.007, 0.004, JOINT)
}
/** Pier between two openings, D deep, with its bed joint and a dark foot. */
export function pier(m: Mesh, u0: number, u1: number, top: number, D: number, joint: number, k = 1) {
  m.paint(dim(SAND, k))
  F.panel(m, u0, joint, u1, top, 0)
  F.panel(m, u0, 0.05, u1, joint, 0, dim(SAND, k * 0.97))
  m.face([P(u0, 0.05, -D), P(u0, 0.05, 0), P(u0, top, 0), P(u0, top, -D)], dim(SAND, 0.92))
  m.face([P(u1, 0.05, 0), P(u1, 0.05, -D), P(u1, top, -D), P(u1, top, 0)], dim(SAND, 0.92))
  line(m, [u0, joint], [u1, joint], 0.009, 0.004, JOINT)
  F.block(m, u0 - 0.004, -0.12, u1 + 0.004, 0.05, -D, 0.006, { mat: 'stone', tint: '#4a4744' })
}
/** Frame round a light: its face at d1 and its inner sides back to d0. */
export function frame(m: Mesh, u0: number, v0: number, u1: number, v1: number, w: number, d0: number, d1: number, p: Paint) {
  const o: V2[] = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], // prettier-ignore
    i: V2[] = [[u0 + w, v0 + w], [u1 - w, v0 + w], [u1 - w, v1 - w], [u0 + w, v1 - w]] // prettier-ignore
  o.forEach((a, k) => {
    const j = (k + 1) % 4
    m.face([P(...a, d1), P(...o[j], d1), P(...i[j], d1), P(...i[k], d1)], p)
    m.face([P(...i[k], d1), P(...i[j], d1), P(...i[j], d0), P(...i[k], d0)], dim(p, 0.75))
  })
}
export const glass = (out: Part, u0: number, v0: number, u1: number, v1: number, d: number) => out.clear.face([P(u0, v0, d), P(u1, v0, d), P(u1, v1, d), P(u0, v1, d)], 'plain') // prettier-ignore
/** Shop window with its metal frame above a low stone kerb. */
export function light(out: Part, u0: number, u1: number, top: number, D: number, p: Paint) {
  const m = out.m
  F.panel(m, u0, -0.12, u1, 0.1, -D + 0.05, { mat: 'stone', tint: '#6d675f' })
  frame(m, u0, 0.1, u1, top, 0.045, -D - 0.03, -D + 0.04, p)
  glass(out, u0 + 0.045, 0.145, u1 - 0.045, top - 0.045, -D)
  soffit(m, u0, u1, top, D)
}
export const soffit = (m: Mesh, u0: number, u1: number, top: number, D: number) => m.face([P(u0, top, -D), P(u1, top, -D), P(u1, top, 0), P(u0, top, 0)], dim(SAND, 0.7)) // prettier-ignore
/** Glass doors: the left leaf shut, the right one folded in against the side of the opening. Leaves reach from v0 to v1. */
export function doors(out: Part, u0: number, um: number, u1: number, v0: number, v1: number, D: number) {
  const m = out.m,
    d = -D
  glass(out, u0, v0, um, v1, d)
  // the open leaf shows from both sides
  const leaf = [P(u1 - 0.03, v0, d), P(u1 - 0.03, v0, d - 0.86), P(u1 - 0.03, v1, d - 0.86), P(u1 - 0.03, v1, d)]
  out.clear.face(leaf, 'plain')
  out.clear.face([...leaf].reverse(), 'plain')
  for (const v of [v0, v1 - 0.07]) {
    F.block(m, u0 + 0.02, v, u0 + 0.2, v + 0.07, d - 0.02, d + 0.022, STEEL)
    F.block(m, um - 0.16, v, um, v + 0.07, d - 0.02, d + 0.022, STEEL)
    box(m, [u1 - 0.03, D + 0.13, v], 0.045, 0.2, 0.07, 0, STEEL, true)
  }
  const bar = (at: (z: number, o: number) => V3) => tube(m, [at(0.85, 0), at(0.85, 0.055), at(1.45, 0.055), at(1.45, 0)], 0.014, 4, STEEL)
  bar((z, o) => P(um - 0.07, z, d + o))
  bar((z, o) => [u1 - 0.03 - o, D + 0.78, z])
  // a rail of light along the edge of the leaf that stands open
  box(m, [u1 - 0.03, D + 0.86, v0], 0.014, 0.012, v1 - v0, 0, { mat: 'paint', tint: '#a9c2ba' })
}

export type Store = {
  u: V2
  z: V2
  y: V2
  wall: string
  back: string
  floor: string
  goods: readonly string[]
  /** Stretches of the back wall with shelves. */ shelves: V2[]
  /** Counter: middle, width and distance from the front. */ counter: [number, number, number]
  lamps: readonly V2[]
  tall: boolean
  seed: string
}
/** Room with shelves along its back wall. It shines a little by itself, because lamps light nothing in the game. */
export function store(out: Part, o: Store, extra: (w: Part) => void) {
  const w = new Part(),
    m = w.m,
    r = random(o.seed),
    { u: [u0, u1], z: [z0, z1], y: [y0, y1] } = o, // prettier-ignore
    q = (...c: V3[]) => m.face(c)
  m.paint({ mat: 'wood', tint: o.floor })
  q([u0, y0, z0], [u1, y0, z0], [u1, y1, z0], [u0, y1, z0])
  m.paint({ mat: 'plaster', tint: o.wall })
  q([u0, y1, z1], [u1, y1, z1], [u1, y0, z1], [u0, y0, z1])
  q([u0, y0, z0], [u0, y1, z0], [u0, y1, z1], [u0, y0, z1])
  q([u1, y1, z0], [u1, y0, z0], [u1, y0, z1], [u1, y1, z1])
  m.paint({ mat: 'plaster', tint: o.back })
  q([u0, y1, z0], [u1, y1, z0], [u1, y1, z1], [u0, y1, z1])
  for (const [a, b] of o.shelves)
    for (let i = 0; i < 5; i++) {
      const [v, d] = [z0 + 0.4 + i * 0.42, -y1 + 0.32]
      F.panel(m, a, v, b, v + 0.028, d, { mat: 'wood', tint: '#a88057' })
      if (i < 3) m.face([P(a, v + 0.028, d), P(b, v + 0.028, d), P(b, v + 0.028, -y1), P(a, v + 0.028, -y1)])
      for (let x = a + 0.05; x < b - 0.1;) {
        const [s, h] = o.tall ? [r.range(0.1, 0.17), r.range(0.18, 0.32)] : [r.range(0.16, 0.28), r.range(0.09, 0.24)],
          e = d - r.range(0.03, 0.08),
          t = r.pick(o.goods)
        if (r.chance(0.86) && x + s < b) {
          F.panel(m, x, v + 0.028, x + s, v + 0.028 + h, e, { mat: 'paint', tint: t, k: r.range(0.85, 1.1) })
          // a ribbon round the box, or the label of a jar
          const plain = r.chance(0.4)
          if (plain) void 0
          else if (o.tall) F.panel(m, x + 0.008, v + 0.07, x + s - 0.008, v + 0.07 + h * 0.4, e + 0.005, { mat: 'paint', tint: '#dccfae' })
          else F.panel(m, x + s * 0.45, v + 0.028, x + s * 0.55, v + 0.028 + h, e + 0.005, { mat: 'paint', tint: '#cfae62' })
        }
        x += s + r.range(0.03, 0.09)
      }
    }
  const [c, cw, cy] = o.counter
  box(m, [c, cy, z0], cw, 0.5, 0.95, 0, { mat: 'wood', tint: '#6b4a32' })
  box(m, [c, cy, z0 + 0.95], cw + 0.08, 0.58, 0.04, 0, { mat: 'wood', tint: '#b89467' }, true)
  shine(w, 0, 0.6)
  extra(w)
  const lamp = new Part()
  lathe(lamp.m, [0, 0, -0.5], [[0.13, 0], [0.05, 0.12], [0.012, 0.14], [0.012, 0.5]], 7, { mat: 'metal', tint: '#3a3836' }) // prettier-ignore
  shine(lamp, 0, 0.7)
  lamp.m.face(Array.from({ length: 7 }, (_, i): V3 => [Math.cos(-(i / 7) * 6.2832) * 0.12, Math.sin(-(i / 7) * 6.2832) * 0.12, -0.495]), { mat: 'glow', tint: '#ffdca6' }) // prettier-ignore
  for (const [x, y] of o.lamps) w.put(lamp, [x, y, z1], 0)
  out.put(w, [0, 0, 0])
  // Hidden skins over the ceiling. Two look down: only such faces throw a shadow, and the sun would shine through the edges of the room. Three look
  // up: the game counts faces from the sky down and takes what hangs over a room for leaves, which would cast green light on the front.
  const [a, b, c1] = [u0 - 0.15, u1 + 0.15, y1 + 0.25]
  for (const e of [0.08, 0.24]) out.m.face([[a, c1, z1 + e], [b, c1, z1 + e], [b, 0.2, z1 + e], [a, 0.2, z1 + e]], SAND) // prettier-ignore
  for (const e of [0.4, 0.44, 0.48]) out.m.face([[a, 0.02, z1 + e], [b, 0.02, z1 + e], [b, c1, z1 + e], [a, c1, z1 + e]], SAND) // prettier-ignore
}
/** Low table in a shop window with parcels in two steps. */
export function parcels(w: number, tints: readonly string[], seed: string): Part {
  const o = new Part(),
    r = random(seed)
  box(o.m, [0, 0, 0], w, 0.42, 0.42, 0, { mat: 'wood', tint: '#8a6444' })
  box(o.m, [0, 0.1, 0.42], w * 0.8, 0.2, 0.16, 0, { mat: 'paint', tint: '#d9cbb0' })
  for (const [n, y, z] of [
    [3, -0.1, 0.42],
    [2, 0.1, 0.58],
  ] as const)
    // prettier-ignore
    for (let i = 0; i < n; i++) {
      const [x, s, h] = [((i + 0.5) / n - 0.5) * w * 0.9, r.range(0.09, 0.15), r.range(0.06, 0.16)]
      box(o.m, [x, y, z], s, 0.11, h, r.range(-0.3, 0.3), { mat: 'paint', tint: r.pick(tints) })
    }
  return shine(o, 0, 0.95)
}
/** Tall stand with a pyramid of pralines. */
export function pyramid(tint: string): Part {
  const o = new Part()
  lathe(o.m, [0, 0, 0], [[0.022, 0], [0.022, 0.25], [0.15, 0.272], [0.15, 0.285]], 6, { mat: 'paint', tint: '#d9d6cb' }) // prettier-ignore
  lathe(o.m, [0, 0, 0.285], [[0.15, 0], [0.12, 0.004], [0.07, 0.11], [0, 0.2]], 6, { mat: 'paint', tint }) // prettier-ignore
  return shine(o, 0, 0.95)
}
/** Bottle, or a jar when it is wide. */
export function bottle(r: number, h: number, tint: string, cap: string): Part {
  const o = new Part()
  lathe(o.m, [0, 0, 0], [[r, 0], [r, h * 0.62], [r * 0.36, h * 0.76], [r * 0.36, h * 0.9]], 5, { mat: 'paint', tint }) // prettier-ignore
  lathe(o.m, [0, 0, h], [[r * 0.42, -h * 0.1], [r * 0.3, 0]], 5, { mat: 'paint', tint: cap }) // prettier-ignore
  F.panel(o.m, -r * 0.7, h * 0.18, r * 0.7, h * 0.45, r * 0.98, { mat: 'paint', tint: '#dccfae' })
  return shine(o, 0, 0.95)
}
/** Ham or sausage on its string, hanging from z = 0. */
export function ham(l: number, r: number, tint: string): Part {
  const o = new Part()
  lathe(o.m, [0, 0, -l - 0.15], [[0.01, 0], [r, l * 0.3], [r * 0.5, l * 0.8], [r * 0.12, l]], 6, { mat: 'paint', tint }) // prettier-ignore
  F.panel(o.m, -0.007, -0.16, 0.007, 0, 0, { mat: 'paint', tint: '#cbbb93' })
  return shine(o, 0, 0.9)
}
/** Round of cheese, cut open. */
export function cheese(r: number, h: number, tint: string): Part {
  const o = new Part()
  lathe(
    o.m,
    [0, 0, 0],
    [
      [r, 0],
      [r, h],
    ],
    8,
    { mat: 'paint', tint },
  )
  o.m.face(circle(r, 8).map((q): V3 => [q[0], q[1], h]))
  return shine(o, 0, 0.95)
}
