// Ground floor of rothenburg-53: two shops behind wide openings, set back 0.84 m between piers of pale slabs, with a sheet-metal box over
// both from which the awnings come. Measured in two photos; what lies deeper inside than the first shelves is invented.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V3 } from '../../../../../kit/mesh.ts'
import { lump } from '../../../../../kit/classical.ts'
import { box, Face, lathe, random, tube } from '../../../../../kit/shapes.ts'
import { shine } from './markt-laden.ts'
import { BLACK, F, name } from './markt-parts.ts'
import { MORTAR, SLAB, snail, type Stone } from './rothenburg-53-steine.ts'

/** Glass behind the front, height of the ceiling. */
const D = 0.84,
  TOP = 3.4,
  LOW = -0.25
const paint = (tint: string, k?: number): Stone => ({ mat: 'paint', tint, ...(k ? { k } : {}) }),
  STEEL: Stone = { mat: 'metal', tint: '#b9bcbd' },
  WOOD: Stone = { mat: 'wood', tint: '#a8763f' },
  FLOOR = paint('#6d6358'),
  TIN = paint('#4a4d50')
/** Wall seen from inside a room: from a to b as one faces it. */
const side = (m: Mesh, a: readonly [number, number], b: readonly [number, number], z0: number, z1: number, p: Paint) =>
  m.face([[...a, z0], [...b, z0], [...b, z1], [...a, z1]] as V3[], p) // prettier-ignore

/** Pier of slabs: front u0 to u1, as deep as the recess. */
function pier(out: Part, u0: number, u1: number, tints: [string, string, string, string]) {
  const m = out.m,
    v = [LOW, 0.85, 1.76, 2.67, TOP + 0.05]
  box(m, [(u0 + u1) / 2, D / 2 + 0.03, LOW], u1 - u0 - 0.03, D + 0.03, TOP - LOW, 0, MORTAR)
  for (let i = 0; i < 4; i++)
    box(m, [(u0 + u1) / 2, D / 2 + 0.03, v[i] + 0.003], u1 - u0, D + 0.06, v[i + 1] - v[i] - 0.006, 0, { ...SLAB, tint: tints[i] })
  box(out.hit, [(u0 + u1) / 2, D / 2, LOW], u1 - u0, D, TOP - LOW, 0, 'plain')
}
/** Room behind a shop window: floor, walls, ceiling, everything lit by its own lamps. */
function room(
  out: Part,
  u0: number,
  u1: number,
  depth: number,
  z: number,
  rise: [number, number, number, number],
  walls: string,
  k: number,
  goods: (p: Part) => void,
) {
  const m = out.m,
    lit = new Part(),
    inside = new Part(),
    i = inside.m
  // the pavement of the block runs into the recess and rises inside; the floor stays a little above it
  F.block(m, u0, -0.15, u1, Math.min(rise[0], rise[1]), -D - 0.12, -D + 0.05, paint('#5d5348'))
  m.face([[u0, 0, TOP], [u0, D, TOP], [u1, D, TOP], [u1, 0, TOP]], paint('#8b857a')) // prettier-ignore
  i.face([[u0, D, rise[0]], [u1, D, rise[1]], [u1, depth, rise[2]], [u0, depth, rise[3]]], FLOOR) // prettier-ignore
  i.face([[u0, D, TOP], [u0, depth, TOP], [u1, depth, TOP], [u1, D, TOP]], paint('#4b463f')) // prettier-ignore
  side(i, [u0, depth], [u1, depth], z, TOP, paint(walls))
  side(i, [u0, D], [u0, depth], z, TOP, paint(walls))
  side(i, [u1, depth], [u1, D], z, TOP, paint(walls))
  goods(lit)
  out.put(shine(inside), [0, 0, 0])
  // what stands under the lamps close to the glass
  out.put(shine(lit, 0, k), [0, 0, 0])
  // hidden skins above and behind: the sun would shine through the edges of the room
  for (const e of [0.1, 0.3]) m.face([[u0 - e, 0.05, TOP + e], [u0 - e, depth + e, TOP + e], [u1 + e, depth + e, TOP + e], [u1 + e, 0.05, TOP + e]], SLAB) // prettier-ignore
  side(m, [u1 + 0.2, depth + 0.2], [u0 - 0.2, depth + 0.2], z - 0.2, TOP + 0.4, SLAB)
}
/** Awning run out over the pavement: cloth on two arms, its bar in front. */
function awning(out: Part, u0: number, u1: number, cloth: string, bar: Stone, flap: Stone) {
  const m = out.m,
    [a, b]: [V3, V3] = [F.at(u0, 3.5, 0.2), F.at(u1, 3.5, 0.2)],
    [c, d]: [V3, V3] = [F.at(u1, 2.8, 1.5), F.at(u0, 2.8, 1.5)],
    down = (q: V3): V3 => [q[0], q[1], q[2] - 0.008]
  m.face([d, c, b, a], { mat: 'plaster', tint: cloth })
  m.face([a, b, c, d].map(down), { mat: 'plaster', tint: cloth, k: 0.8 })
  F.block(m, u0 - 0.05, 2.73, u1 + 0.05, 2.82, 1.44, 1.54, bar)
  F.block(m, u0 - 0.03, 2.6, u1 + 0.03, 2.735, 1.5, 1.515, flap)
  m.face([F.at(u1, 2.6, 1.5), F.at(u0, 2.6, 1.5), F.at(u0, 2.735, 1.5), F.at(u1, 2.735, 1.5)], { ...flap, k: 0.7 })
  for (const s of [0.12, 0.88]) {
    const u = u0 + (u1 - u0) * s,
      e = s < 0.5 ? 0.5 : -0.5
    tube(m, [F.at(u, 3.32, 0.2), F.at(u + e, 3.05, 0.85), F.at(u, 2.76, 1.45)], 0.022, 5, paint('#8f9396'))
  }
}
/** Round loaf. */
const loaf = (m: Mesh, at: V3, r: number, tint: string, turn: number) => {
  // a dome of six sides, a little longer than wide, darker at its foot
  const ring = (k: number, z: number) => Array.from({ length: 6 }, (_, i): V3 => { const a = turn + (i * Math.PI) / 3; return [at[0] + Math.cos(a) * r * k * 1.15, at[1] + Math.sin(a) * r * k * 0.9, at[2] + r * z] }) // prettier-ignore
  const l = [ring(0.9, -0.5), ring(1.04, -0.12), ring(0.74, 0.36)]
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6
    for (const k of [0, 1]) m.face([l[k][i], l[k][j], l[k + 1][j], l[k + 1][i]], paint(tint, k ? 1 : 0.75))
    m.face([l[2][i], l[2][j], [at[0], at[1], at[2] + r * 0.6]], paint(tint, 1.15))
  }
}

/** Metal letters a hand's breadth before the wall: under them lies their own shadow. */
function lettering(out: Part, text: string, u: number, v: number, w: number, h: number, fg: string) {
  name(out, text, u + 0.012, v - 0.018, w, h, '#4d4338', 0.012)
  name(out, text, u, v, w, h, fg, 0.05)
}
/** The bakery on the left. */
export function bakery(out: Part) {
  const m = out.m,
    [u0, u1] = [0.6, 7.79]
  pier(out, 0, u0, ['#7f7058', '#8c7c66', '#93826b', '#96866e'])
  pier(out, u1, 8.46, ['#84745b', '#927f66', '#99866c', '#988770'])
  room(out, u0, u1, 2.9, 0.04, [0.09, 0.14, 0.31, 0.3], '#4a3626', 2.4, p => {
    const i = p.m,
      r = random('brot'),
      CRUST = ['#8a5527', '#9c6430', '#7a4a22', '#b07a3f']
    // the shelves right behind the glass
    for (const [a, b] of [
      [0.78, 1.52],
      [1.66, 1.98],
      [2.12, 3.5],
    ]) {
      box(i, [(a + b) / 2, 1.24, 0.2], b - a, 0.5, 0.42, 0, WOOD)
      for (const [v, y] of [
        [0.66, 1.2],
        [1.0, 1.28],
        [1.33, 1.36],
      ]) {
        i.face([[a, y - 0.26, v], [b, y - 0.26, v], [b, y + 0.26, v + 0.16], [a, y + 0.26, v + 0.16]], WOOD) // prettier-ignore
        i.face([[a, y - 0.27, v - 0.03], [b, y - 0.27, v - 0.03], [b, y - 0.27, v + 0.07], [a, y - 0.27, v + 0.07]]) // prettier-ignore
        for (let x = a + 0.17; x < b - 0.1; x += r.range(0.3, 0.42))
          loaf(i, [x, y - 0.03, v + 0.13], r.range(0.11, 0.14), r.pick(CRUST), r() * 6)
      }
    }
    // a rack with rolls beside the door
    for (const x of [3.72, 4.08]) box(i, [x, 1.2, 0.1], 0.04, 0.4, 1.45, 0, paint('#5a4632'))
    for (const v of [0.35, 0.75, 1.15]) {
      box(i, [3.9, 1.2, v], 0.34, 0.4, 0.03, 0, WOOD)
      for (const x of [3.82, 3.98]) loaf(i, [x, 1.15, v + 0.07], 0.075, r.pick(CRUST), r() * 6)
    }
    // counter, shelf wall and lamps farther in
    box(i, [5.6, 2.35, 0.04], 3.2, 0.5, 1.0, 0, WOOD)
    i.face([[4.0, 2.08, 0.1], [7.2, 2.08, 0.1], [7.2, 2.08, 0.98], [4.0, 2.08, 0.98]], paint('#7c4f2b')) // prettier-ignore
    for (const v of [1.35, 1.75, 2.15]) {
      box(i, [3.9, 2.76, v], 6.2, 0.26, 0.03, 0, WOOD)
      for (let x = 1.0; x < 6.9; x += r.range(0.42, 0.7)) i.face([[0, 0.02], [0.3, 0.02], [0.33, 0.08], [0.27, 0.16], [0.15, 0.19], [0.04, 0.16], [-0.02, 0.08]].map(([a, c]): V3 => [x + a, 2.62, v + c]), paint(r.pick(CRUST))) // prettier-ignore
    }
    for (const u of [2.1, 3.25, 3.95, 5.4]) {
      lathe(
        i,
        [u, 1.75, 2.12],
        [
          [0.17, 0],
          [0.13, 0.12],
          [0.04, 0.2],
        ],
        8,
        paint('#a5673c'),
      )
      lathe(
        i,
        [u, 1.75, 2.13],
        [
          [0.001, 0.0],
          [0.15, 0.001],
        ],
        8,
        { mat: 'glow', tint: '#ffe9bf' },
      )
      box(i, [u, 1.75, 2.3], 0.012, 0.012, 1.1, 0, BLACK)
    }
  })
  // black posts, fixed panes and the double door
  for (const [a, b] of [
    [u0, u0 + 0.05],
    [1.54, 1.63],
    [1.99, 2.1],
    [4.08, 4.17],
    [6.43, 6.49],
    [u1 - 0.05, u1],
  ])
    F.block(m, a, 0, b, TOP, -D - 0.05, -D + 0.03, BLACK)
  F.block(m, u0, TOP - 0.1, u1, TOP, -D - 0.05, -D + 0.03, BLACK)
  out.clear.face([F.at(u0, 0.04, -D), F.at(u1, 0.04, -D), F.at(u1, TOP, -D), F.at(u0, TOP, -D)], 'plain')
  out.hit.face([F.at(u0, LOW, -D), F.at(u1, LOW, -D), F.at(u1, TOP, -D), F.at(u0, TOP, -D)])
  for (const v of [0.07, 2.13])
    for (const [a, b] of [
      [4.42, 4.58],
      [5.24, 5.56],
      [6.22, 6.4],
    ])
      F.block(m, a, v, b, v + 0.06, -D - 0.02, -D + 0.02, STEEL)
  F.panel(m, 4.2, 2.195, 6.43, 2.21, -D + 0.005, paint('#33373a'))
  F.panel(m, 5.395, 0.05, 5.405, 2.19, -D + 0.005, paint('#33373a'))
  for (const u of [5.24, 5.56]) {
    tube(m, [F.at(u, 0.24, -D + 0.07), F.at(u, 2.08, -D + 0.07)], 0.014, 5, STEEL)
    for (const v of [0.45, 1.15, 1.86]) F.block(m, u - 0.012, v - 0.012, u + 0.012, v + 0.012, -D, -D + 0.07, STEEL)
  }
  // a baker's shovel on the pier's flank, as in the photo
  const w = new Face([u0, 0, 0], [1, 0, 0])
  w.block(m, 0.43, 0.68, 0.455, 2.1, 0.02, 0.04, BLACK)
  snail(m, w, 0.4425, 2.33, 0.2, 0.035, 0.02, 10)
  awning(out, 0.55, 8.1, '#e0cd6e', paint('#8d9295'), paint('#9a9ea0'))
  lettering(out, 'Bäckerei Kornähre', 4.15, 4.06, 5.4, 0.52, '#4a443f')
  // wrought bracket with a plain oval board; the real one carries figures
  const IRON = paint('#2c2d2e')
  F.block(m, 0.2, 2.45, 0.23, 3.5, 0, 0.03, IRON)
  tube(m, [F.at(0.215, 3.08, 0.02), F.at(0.215, 3.08, 1.0)], 0.014, 5, IRON)
  tube(m, [F.at(0.215, 2.6, 0.02), F.at(0.215, 2.66, 0.2), F.at(0.215, 2.85, 0.36), F.at(0.215, 3.07, 0.42)], 0.012, 4, IRON)
  tube(m, [F.at(0.215, 3.42, 0.02), F.at(0.215, 3.4, 0.22), F.at(0.215, 3.24, 0.4), F.at(0.215, 3.09, 0.62)], 0.012, 4, IRON)
  const disc = (s: 1 | -1) => Array.from({ length: 12 }, (_, i): V3 => { const a = (s * i * Math.PI) / 6; return [0.215 + s * 0.015, -0.68 - Math.cos(a) * 0.29, 2.82 + Math.sin(a) * 0.19] }) // prettier-ignore
  for (const s of [1, -1] as const) m.face(disc(s).reverse(), paint('#3a4238'))
  for (const d of [0.52, 0.84]) F.block(m, 0.21, 2.95, 0.22, 3.08, d - 0.006, d + 0.006, IRON)
}

/** The coffee shop on the right, in the coordinates of the right gable. */
export function coffee(out: Part) {
  const m = out.m,
    [u0, u1, show, Z] = [0.4, 5.33, 2.8, 0.13]
  pier(out, 0.0, u0, ['#84745b', '#948168', '#9a886e', '#9a8972'])
  pier(out, u1, 6.03, ['#7a6b56', '#887862', '#907f69', '#94836c'])
  room(out, u0, u1, 3.1, Z, [0.16, 0.24, 0.42, 0.38], '#3a2d24', 1.7, p => {
    const i = p.m,
      r = random('kaffee')
    // display: rows of white cups before a dark wall
    side(i, [show, 1.75], [u1, 1.75], Z, 2.9, paint('#2f2a27'))
    i.face([[show, D, 0.67], [u1, D, 0.67], [u1, 1.75, 0.67], [show, 1.75, 0.67]], paint('#5b4a3a')) // prettier-ignore
    for (let k = 0; k < 4; k++) {
      const v = 1.05 + k * 0.2
      box(i, [show + 1.35, 1.38 + k * 0.05, v - 0.02], 1.9, 0.2, 0.015, 0, paint('#3b3633'))
      for (let x = show + 0.48; x < show + 2.25; x += 0.18)
        lathe(
          i,
          [x, 1.33 + k * 0.05, v],
          [
            [0.03, 0],
            [0.045, 0.08],
          ],
          6,
          paint(r() < 0.25 ? '#b9c4c4' : '#e2dfd6'),
        )
    }
    box(i, [show + 1.2, 1.45, 1.86], 1.6, 0.2, 0.03, 0, paint('#a4532a'))
    for (let k = 0; k < 9; k++)
      lathe(
        i,
        [show + 0.5 + k * 0.17, 1.42, 1.89 + (k % 3) * 0.09],
        [
          [0.02, 0],
          [r.range(0.05, 0.075), 0.06],
          [0.02, 0.12],
        ],
        5,
        paint(r.pick(['#b8402f', '#c85a44', '#a83328'])),
      )
    for (const [x, w, h, t] of [
      [0.2, 0.17, 0.17, '#8c7a86'],
      [0.4, 0.17, 0.17, '#b9a9b0'],
      [0.21, 0.16, 0.34, '#5b4a58'],
      [0.62, 0.12, 0.13, '#7d6a4f'],
      [0.98, 0.2, 0.09, '#8fb8a8'],
      [1.2, 0.2, 0.17, '#7fae9e'],
    ] as const)
      box(i, [show + x, 1.12, 0.67], w, 0.16, h, 0, paint(t))
    for (const [x, q] of [
      [1.75, 0.2],
      [2.12, 0.22],
    ])
      lump(i, [show + x, 1.14, 0.67 + q * 0.7], q, paint('#a58a5e'), 0.8, 7, 7)
    // shelves with tins and bags at the back
    for (let k = 0; k < 5; k++) {
      const v = 0.6 + k * 0.45
      box(i, [1.75, 2.95, v], 2.5, 0.28, 0.03, 0, WOOD)
      for (let x = 0.56; x < 2.9; x += 0.19)
        if (r() < 0.9)
          side(
            i,
            [x, 2.8],
            [x + 0.14, 2.8],
            v + 0.03,
            v + r.range(0.18, 0.34),
            paint(r.pick(['#7a2f27', '#c0a15a', '#3d5a4a', '#8a6a48', '#d6cdbb', '#4a3a30'])),
          )
    }
    box(i, [1.35, 2.2, Z], 1.5, 0.5, 0.98, 0, paint('#4e3a2a'))
    box(i, [1.35, 2.18, Z + 0.98], 1.6, 0.6, 0.05, 0, WOOD)
    box(i, [1.0, 2.2, Z + 1.03], 0.6, 0.4, 0.36, 0, paint('#8f9496'))
    for (const x of [1.5, 1.66, 1.82])
      lathe(
        i,
        [x, 2.1, Z + 1.03],
        [
          [0.055, 0],
          [0.055, 0.17],
          [0.03, 0.2],
        ],
        6,
        paint('#6b4a30'),
      )
    for (const u of [1.0, 1.9])
      lathe(
        i,
        [u, 1.6, 2.5],
        [
          [0.14, 0],
          [0.11, 0.1],
          [0.03, 0.16],
        ],
        8,
        paint('#8f8b84'),
      )
    for (const u of [1.0, 1.9])
      lathe(
        i,
        [u, 1.6, 2.51],
        [
          [0.001, 0],
          [0.12, 0.001],
        ],
        8,
        { mat: 'glow', tint: '#ffe9bf' },
      )
  })
  // plinth of grey marble, dark ledge, glass; the entrance stands open
  F.block(m, show, 0.0, u1, 0.56, -D - 0.1, -D + 0.02, { mat: 'stone', tint: '#83868a' })
  F.block(m, show, 0.0, u1, 0.14, -D - 0.1, -D + 0.035, paint('#7d5f43'))
  F.block(m, show - 0.04, 0.56, u1, 0.66, -D - 0.1, -D + 0.07, paint('#2c2f32'))
  for (const [a, b] of [
    [show - 0.03, show + 0.03],
    [u1 - 0.04, u1],
  ])
    F.block(m, a, 0.66, b, TOP, -D - 0.03, -D + 0.03, TIN)
  F.block(m, u0, TOP - 0.12, u1, TOP, -D - 0.05, -D + 0.03, TIN)
  out.clear.face([F.at(show, 0.66, -D), F.at(u1, 0.66, -D), F.at(u1, TOP, -D), F.at(show, TOP, -D)], 'plain')
  const w = new Face([show, 1.75, 0], [-1, 0, 0])
  out.clear.face([w.at(0, 0.66), w.at(0.91, 0.66), w.at(0.91, TOP), w.at(0, TOP)], 'plain')
  m.face([w.at(0, 0), w.at(0.91, 0), w.at(0.91, 0.66), w.at(0, 0.66)], { mat: 'stone', tint: '#83868a' })
  // the leaf of the door, folded back along the pier
  const leaf = new Face([u0 + 0.06, D, 0], [1, 0, 0])
  out.clear.face([leaf.at(0, Z), leaf.at(0.9, Z), leaf.at(0.9, 2.3), leaf.at(0, 2.3)], 'plain')
  for (const [a, b, c, d] of [
    [0, 0.05, Z, 2.3],
    [0.85, 0.9, Z, 2.3],
    [0, 0.9, Z, Z + 0.1],
    [0, 0.9, 2.25, 2.3],
  ])
    leaf.block(m, a, c, b, d, -0.02, 0.02, TIN)
  F.block(m, u0, 2.3, show, 2.36, -D - 0.03, -D + 0.03, TIN)
  out.clear.face([F.at(u0, 2.36, -D), F.at(show, 2.36, -D), F.at(show, TOP, -D), F.at(u0, TOP, -D)], 'plain')
  // one can step inside as far as the counter
  for (const q of [
    [
      [show, D],
      [u1, D],
    ],
    [
      [u0, 1.8],
      [show, 1.8],
    ],
    [
      [u0, D],
      [u0, 1.8],
    ],
    [
      [show, 1.8],
      [show, D],
    ],
  ] as const)
    side(out.hit, q[0], q[1], LOW, TOP, 'plain')
  awning(out, 0.05, 5.35, '#dcb970', paint('#8d9295'), paint('#b3713d'))
  lettering(out, 'Rosmarin', 2.9, 4.05, 3.4, 0.62, '#7d3c08')
  out.signs.push({ text: '53–54', at: F.at(5.68, 2.42, 0.014), bearing: 180, w: 0.42, h: 0.14, kind: 'letters', fg: '#35312c' })
}
/** The metal box over both openings, from which the awnings run. */
export function awningBox(m: Mesh, u0: number, u1: number, ends: [boolean, boolean]) {
  F.block(m, u0, 3.44, u1, 3.66, 0, 0.2, TIN)
  m.face([F.at(u0, 3.66, 0.2), F.at(u1, 3.66, 0.2), F.at(u1, 3.74, 0), F.at(u0, 3.74, 0)], TIN)
  for (const [i, u] of [u0, u1].entries()) if (ends[i]) { const q = [F.at(u, 3.66, 0), F.at(u, 3.66, 0.2), F.at(u, 3.74, 0)]; m.face(i ? q.reverse() : q) } // prettier-ignore
}
