// The clothes shop behind the arcade of Prinzipalmarkt 5: a real room behind clear glass, because one walks past it at arm's length.
// The room, its light and the figures follow the shops of the west side (`markt-laden.ts` in 405_5757_c3). What stands in it is made up.
import { Part } from '../../../../../kit/landmark.ts'
import { LAYER } from '../../../../../kit/materials.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random, tube, type Random } from '../../../../../kit/shapes.ts'
import { PANE } from './prinzipalmarkt-5-teile.ts'

/** One field of the shop front, from u0 to u1. */
export type Bay = { u0: number; u1: number; kind: 'glass' | 'door' }
const DEEP = 0.25,
  /** Height of the shop floor. */ LIFT = 0.1,
  /** How brightly a white thing under the lamps shines, against 0.3 to 1.6 for the material glow. */ LIGHT = 0.17,
  /** Where the lamps shine from. */ FROM: V3 = [-0.28, -0.6, 0.75],
  paint = (tint: string): Paint => ({ mat: 'paint', tint }),
  WHITE = paint('#dedad0'),
  STEEL = paint('#a4a8aa'),
  DARK = paint('#3a3a40'),
  SKIN = paint('#dcd4c6')
/** Lamps light nothing in the game. So what stands in a lit room shines a little itself: every corner gets the brightness that
 *  lamps at the ceiling would give it, by the direction it faces. The colours stay what they are; the material glow shines more
 *  strongly the more colourful it is (engine/surface.ts), which is taken out here. */
function shine<T extends Mesh | Part>(what: T, from = 0, k = 1): T {
  const m = what instanceof Part ? what.m : (what as Mesh)
  for (let i = from; i < m.verts; i++) {
    if (m.col[i * 4 + 3] === LAYER.glow) continue
    const c = [0, 1, 2].map(j => (m.col[i * 4 + j] / 255) ** 2.2),
      t = Math.min(1, Math.max(0, (0.7 - Math.min(...c) / Math.max(...c, 0.01)) / 0.3)),
      own = 0.3 + 1.3 * t * t * (3 - 2 * t),
      up = Math.max(0, (m.nor[i * 4] * FROM[0] + m.nor[i * 4 + 1] * FROM[1] + m.nor[i * 4 + 2] * FROM[2]) / 127),
      g = (LIGHT * k * (0.42 + 0.62 * up)) / own
    for (const j of [0, 1, 2]) m.col[i * 4 + j] = 255 * Math.min(1, c[j] * g) ** (1 / 2.2)
    m.col[i * 4 + 3] = LAYER.glow
  }
  return what
}

/** The front of the shop lies at y = D and runs from x = 0 to x = L. */
export function shop(out: Part, o: { L: number; D: number; top: number; bays: Bay[]; wall: Paint; frame: string }, fine: boolean) {
  const { L, D, top } = o,
    f = new Face([0, D, 0], [0, -1, 0]),
    m = out.m,
    r = random('fadenlauf'),
    bays = o.bays.map(b => ({ ...b, v0: b.kind === 'door' ? 0.02 : 0.32, v1: 3 }))
  m.face(
    [f.at(0, -DEEP), f.at(L, -DEEP), f.at(L, top), f.at(0, top)],
    o.wall,
    fine ? bays.map(b => [f.at(b.u0, b.v0), f.at(b.u1, b.v0), f.at(b.u1, b.v1), f.at(b.u0, b.v1)]) : [],
  )
  out.hit.face([f.at(0, -DEEP), f.at(L, -DEEP), f.at(L, top), f.at(0, top)])
  if (!fine) {
    for (const b of bays)
      out.panes.add(f, b.u0, b.v0, b.u1, b.v1, 0.02, { ...PANE, sashes: 1, transom: 0, frame: o.frame, fw: 0.07, room: 'shop' }, 0.4)
    return
  }
  for (const b of bays) bay(out, f, b, o.wall, { mat: 'metal', tint: o.frame })
  // the room, a hand's breadth above the pavement, which slopes and would come up through its floor
  const inside = new Part(),
    i = inside.m,
    x0 = bays[0].u0 - 0.12,
    x1 = bays[bays.length - 1].u1 + 0.12,
    y0 = D + 0.16,
    y1 = D + 4.2,
    z1 = 3.2 - LIFT
  room(i, x0, x1, y0, y1, z1, { wall: '#d9d3c6', floor: '#8d7356' }, r)
  const lamp = lampPart()
  for (let y = y0 + 0.75; y < y1 - 0.4; y += 1.4) for (let x = x0 + 0.6; x < x1 - 0.3; x += 1.45) inside.put(lamp, [x, y, z1])
  // the same few figures and rails stand in several windows, each turned another way
  const people = [
      mannequin('dress', CLOTH[0]),
      mannequin('coat', CLOTH[2], '#7d3b34'),
      mannequin('suit', CLOTH[8]),
      mannequin('dress', CLOTH[9], '#b08b4a'),
      mannequin('coat', CLOTH[1]),
    ],
    rails = [rail(1.25, r, CLOTH), rail(1.25, r, CLOTH.slice(3))],
    bags = [bag(CLOTH[6]), bag(CLOTH[7])]
  let n = 0
  for (const [k, b] of bays.entries()) {
    if (b.kind === 'door') continue
    const h = b.v0 - 0.03 - LIFT,
      w = b.u1 - b.u0
    box(i, [(b.u0 + b.u1) / 2, y0 + 0.42, 0], w + 0.1, 0.84, h, 0, paint('#d6d1c6'))
    for (const t of [0.25, 0.62])
      inside.put(people[n++ % 5], [b.u0 + w * t + r.range(-0.08, 0.08), y0 + 0.42 + r.range(-0.12, 0.12), h], r.range(-0.35, 0.35))
    inside.put(bags[k % 2], [b.u1 - 0.28, y0 + 0.2, h], r.range(-0.35, 0.35))
    inside.put(rails[k % 2], [(b.u0 + b.u1) / 2, (y0 + y1) / 2 + 0.35, 0], r.range(-0.12, 0.12))
  }
  // shelves along the back wall
  const parts = Math.round((x1 - x0 - 0.2) / 1.3),
    w = (x1 - x0 - 0.2) / parts,
    y = y1 - 0.16
  for (let k = 0; k <= parts; k++) box(i, [x0 + 0.1 + k * w, y, 0], 0.035, 0.3, 2.2, 0, WHITE)
  for (let k = 0; k < parts; k++)
    for (const z of [0.35, 0.8, 1.25, 1.7]) {
      const a = x0 + 0.13 + k * w
      box(i, [a + w / 2 - 0.03, y, z - 0.03], w - 0.06, 0.28, 0.03, 0, WHITE, true)
      for (let x = a + 0.2; x < a + w - 0.15; x += 0.36) box(i, [x, y, z], 0.28, 0.24, r.range(0.08, 0.26), 0, paint(r.pick(CLOTH)))
    }
  out.put(shine(inside), [0, 0, LIFT])
  // two hidden skins above and one behind keep the sun from shining through the edges of the room
  const skin = (q: V3[]) => m.face(q, { mat: 'plaster', tint: '#8a857b' })
  for (const e of [LIFT + 0.1, LIFT + 0.3])
    skin([
      [x0 - e, y1 + e, z1 + e],
      [x1 + e, y1 + e, z1 + e],
      [x1 + e, y0 - 0.1, z1 + e],
      [x0 - e, y0 - 0.1, z1 + e],
    ])
  skin([
    [x0 - 0.2, y1 + 0.2, 0],
    [x0 - 0.2, y1 + 0.2, z1 + 0.4],
    [x1 + 0.2, y1 + 0.2, z1 + 0.4],
    [x1 + 0.2, y1 + 0.2, 0],
  ])
}
/** Frame, glass and reveal of one opening. */
function bay(out: Part, f: Face, b: { u0: number; u1: number; v0: number; v1: number; kind: string }, wall: Paint, frame: Paint) {
  const m = out.m,
    { u0, u1, v0, v1 } = b,
    d = -0.12,
    w = b.kind === 'door' ? 0.075 : 0.05,
    bar = (a: number, c: number, e: number, g: number, front = d + 0.05) => f.block(m, a, c, e, g, d - 0.02, front, frame)
  for (const [p, q] of [
    [
      [u0, v0],
      [u1, v0],
    ],
    [
      [u1, v0],
      [u1, v1],
    ],
    [
      [u1, v1],
      [u0, v1],
    ],
    [
      [u0, v1],
      [u0, v0],
    ],
  ] as [V2, V2][])
    m.face([f.at(...p, 0), f.at(...q, 0), f.at(...q, d), f.at(...p, d)], wall)
  bar(u0, v0, u0 + w, v1)
  bar(u1 - w, v0, u1, v1)
  bar(u0 + w, v1 - w, u1 - w, v1)
  bar(u0 + w, v0, u1 - w, v0 + (b.kind === 'door' ? 0.12 : w))
  if (b.kind === 'door') {
    const c = (u0 + u1) / 2,
      t = Math.min(v1 - 0.12, 2.24)
    bar(u0 + w, t, u1 - w, t + 0.06)
    if (u1 - u0 > 1.35) bar(c - 0.055, v0 + 0.12, c + 0.055, t)
    for (const s of u1 - u0 > 1.35 ? [-1, 1] : [1]) {
      const u = u1 - u0 > 1.35 ? c + s * 0.12 : u1 - 0.16
      tube(m, [f.at(u, 0.85, d + 0.055), f.at(u, 0.88, d + 0.1), f.at(u, 1.5, d + 0.1), f.at(u, 1.53, d + 0.055)], 0.014, 5, {
        mat: 'metal',
        tint: '#b9b6ae',
      })
    }
  } else if (u1 - u0 > 2.6) bar((u0 + u1) / 2 - 0.02, v0 + w, (u0 + u1) / 2 + 0.02, v1 - w)
  out.clear.face(
    [f.at(u0 + w, v0 + 0.03, d + 0.01), f.at(u1 - w, v0 + 0.03, d + 0.01), f.at(u1 - w, v1 - w, d + 0.01), f.at(u0 + w, v1 - w, d + 0.01)],
    'plain',
  )
}
/** Floor, walls and ceiling, darker away from the windows. */
function room(m: Mesh, x0: number, x1: number, y0: number, y1: number, z1: number, look: { wall: string; floor: string }, r: Random) {
  const shade = (q: V3) => 0.72 + 0.28 / (1 + Math.max(0, q[1] - y0) * 0.6),
    wall: Paint = { mat: 'plaster', tint: look.wall },
    q = (x: number, y: number, z: number): V3 => [x, y, z],
    n = Math.max(1, Math.round((x1 - x0) / 2.5))
  const boards = Math.round((x1 - x0) / 0.24)
  for (let i = 0; i < boards; i++) {
    const [a, b] = [x0 + ((x1 - x0) * i) / boards, x0 + ((x1 - x0) * (i + 1)) / boards]
    m.face(
      [q(a, y0 - 0.06, 0.01), q(b, y0 - 0.06, 0.01), q(b, y1, 0.01), q(a, y1, 0.01)],
      { mat: 'paint', tint: look.floor, k: r.range(0.88, 1.06) },
      [],
      shade,
    )
  }
  m.face([q(x0, y1, z1), q(x1, y1, z1), q(x1, y0, z1), q(x0, y0, z1)], { mat: 'plaster', tint: '#dedbd3' }, [], shade)
  m.paint(wall)
  for (let i = 0; i < n; i++) {
    const [a, b] = [x0 + ((x1 - x0) * i) / n, x0 + ((x1 - x0) * (i + 1)) / n]
    m.face([q(a, y1, 0), q(b, y1, 0), q(b, y1, z1), q(a, y1, z1)], undefined, [], shade)
  }
  m.face([q(x0, y0, 0), q(x0, y1, 0), q(x0, y1, z1), q(x0, y0, z1)], undefined, [], shade)
  m.face([q(x1, y1, 0), q(x1, y0, 0), q(x1, y0, z1), q(x1, y1, z1)], undefined, [], shade)
  // the inner side of the front, above and beside the glass, is never seen from outside
}
function lampPart(): Part {
  const p = new Part()
  lathe(
    p.m,
    [0, 0, -0.012],
    [
      [0.001, 0],
      [0.055, 0],
    ],
    8,
    { mat: 'glow', tint: '#ffd79c' },
  )
  lathe(
    p.m,
    [0, 0, -0.014],
    [
      [0.055, 0],
      [0.075, 0.002],
      [0.075, 0.014],
    ],
    8,
    WHITE,
  )
  return shine(p)
}

/** Skin over oval rings: [height, half width, half depth, shift to the front]. */
function loft(m: Mesh, rings: readonly (readonly [number, number, number, number?])[], sides: number, p: Paint, at: V3 = [0, 0, 0]) {
  m.paint(p)
  m.sheet(rings.length, sides + 1, (i, c) => {
    const [z, a, b, s = 0] = rings[i],
      [z0, a0] = rings[Math.max(0, i - 1)],
      [z2, a2] = rings[Math.min(rings.length - 1, i + 1)],
      t = (c / sides) * Math.PI * 2,
      [x, y] = [Math.cos(t), Math.sin(t)],
      lean = (a0 - a2) / Math.max(0.02, z2 - z0),
      n = Math.hypot(x / a, y / b) || 1,
      N: V3 = [x / a / n, y / b / n, lean],
      l = Math.hypot(...N)
    return { p: [at[0] + x * a, at[1] + y * b - s, at[2] + z], n: [N[0] / l, N[1] / l, N[2] / l], u: (c / sides) * 1.2, v: z }
  })
}
const CLOTH = ['#7d3b34', '#2f3d55', '#b89a6a', '#3f4a3c', '#8a8d92', '#c9bfae', '#5a3f4d', '#a8583b', '#31343b', '#6d7f8c'] as const
/** A dressed figure without a face. `kind`: dress, coat or suit. */
function mannequin(kind: 'dress' | 'coat' | 'suit', tint: string, second = '#d9d4c8'): Part {
  const p = new Part(),
    m = p.m,
    c = paint(tint)
  lathe(
    m,
    [0, 0, 0],
    [
      [0.17, 0],
      [0.17, 0.012],
      [0.02, 0.016],
    ],
    10,
    STEEL,
  )
  if (kind === 'suit') {
    for (const s of [-1, 1])
      loft(
        m,
        [
          [0.05, 0.075, 0.08],
          [0.45, 0.08, 0.085],
          [0.86, 0.1, 0.11],
        ],
        7,
        paint(tint),
        [s * 0.095, 0, 0],
      )
    for (const s of [-1, 1]) box(m, [s * 0.095, -0.05, 0], 0.09, 0.27, 0.07, 0, DARK)
    loft(
      m,
      [
        [0.76, 0.2, 0.135],
        [1.02, 0.175, 0.12],
        [1.28, 0.215, 0.13],
        [1.42, 0.215, 0.09],
        [1.49, 0.075, 0.065],
      ],
      12,
      c,
    )
    m.face(
      [
        [-0.055, -0.133, 1.4],
        [0, -0.139, 1.12],
        [0.055, -0.133, 1.4],
        [0, -0.115, 1.47],
      ],
      paint(second),
    )
  } else {
    for (const s of [-1, 1])
      tube(
        m,
        [
          [s * 0.07, 0, 0.62],
          [s * 0.065, 0, 0.32],
          [s * 0.05, -0.01, 0.06],
        ],
        i => [0.055, 0.045, 0.03][i],
        6,
        SKIN,
      )
    if (kind === 'coat')
      loft(
        m,
        [
          [0.52, 0.27, 0.19],
          [0.85, 0.22, 0.16],
          [1.05, 0.17, 0.125],
          [1.28, 0.2, 0.13],
          [1.41, 0.2, 0.09],
          [1.48, 0.085, 0.075],
        ],
        12,
        c,
      )
    else
      loft(
        m,
        [
          [0.55, 0.25, 0.2],
          [0.82, 0.2, 0.155],
          [1.03, 0.13, 0.1],
          [1.24, 0.165, 0.12, 0.01],
          [1.38, 0.175, 0.085],
          [1.44, 0.08, 0.06],
        ],
        12,
        c,
      )
    loft(
      m,
      [
        [1.0, 0.145, 0.115],
        [1.05, 0.142, 0.112],
      ],
      12,
      paint(second),
    )
  }
  const y = kind === 'suit' ? 1.44 : 1.38,
    a = kind === 'suit' ? 0.235 : 0.2
  for (const s of [-1, 1]) {
    tube(
      m,
      [
        [s * (a - 0.03), 0, y],
        [s * (a + 0.035), 0, y - 0.26],
        [s * (a + 0.02), -0.06, y - 0.48],
      ],
      i => [0.055, 0.045, 0.038][i],
      6,
      kind === 'dress' ? SKIN : c,
    )
    loft(
      m,
      [
        [y - 0.62, 0.004, 0.006],
        [y - 0.59, 0.022, 0.034],
        [y - 0.46, 0.034, 0.036],
        [y - 0.44, 0.003, 0.004],
      ],
      6,
      SKIN,
      [s * (a + 0.018), -0.062, 0],
    )
  }
  loft(
    m,
    [
      [1.42, 0.055, 0.055],
      [1.52, 0.05, 0.052],
      [1.56, 0.06, 0.075, 0.01],
      [1.65, 0.077, 0.098, 0.01],
      [1.74, 0.062, 0.08],
      [1.785, 0.01, 0.012],
    ],
    9,
    SKIN,
  )
  return shine(p)
}
/** Rail with hanging clothes, `w` wide. */
function rail(w: number, r: Random, tints: readonly string[]): Part {
  const p = new Part(),
    m = p.m
  for (const s of [-1, 1]) {
    tube(
      m,
      [
        [s * w * 0.5, 0, 0.02],
        [s * w * 0.5, 0, 1.5],
      ],
      0.014,
      5,
      STEEL,
    )
    box(m, [s * w * 0.5, 0, 0], 0.04, 0.46, 0.03, 0, STEEL)
  }
  tube(
    m,
    [
      [-w * 0.5, 0, 1.5],
      [w * 0.5, 0, 1.5],
    ],
    0.014,
    5,
  )
  const n = Math.floor(w / 0.085)
  for (let i = 0; i < n; i++) {
    const h = r.range(0.62, 0.95),
      d = r.range(0.4, 0.46)
    box(m, [-w * 0.46 + ((i + 0.5) * w * 0.92) / n, 0, 1.44 - h], 0.052, d, h, r.range(-0.06, 0.06), paint(r.pick(tints)), true)
  }
  return shine(p)
}
function bag(tint: string): Part {
  const p = new Part()
  box(p.m, [0, 0, 0], 0.3, 0.13, 0.22, 0, paint(tint))
  tube(
    p.m,
    [
      [-0.08, 0, 0.22],
      [-0.06, 0, 0.33],
      [0.06, 0, 0.33],
      [0.08, 0, 0.22],
    ],
    0.009,
    4,
  )
  return shine(p)
}
