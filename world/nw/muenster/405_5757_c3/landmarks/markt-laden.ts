// The shops behind the arcades of the Prinzipalmarkt: real rooms behind clear glass, because one walks past them at arm's
// length. Every shop has a front of stone and metal frames, a plinth with a display in every window, shelves along the
// back wall and lamps on the ceiling. Things that repeat are parts of their own. All names and goods are made up.
//
// Coordinates are those of the house (markt-parts.ts): x to the right, y into the house, z up. The front of the shop
// lies at y = D, the back of the passage.
import { Part } from '../../../../../kit/landmark.ts'
import { LAYER } from '../../../../../kit/materials.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

export type Goods = 'mode' | 'herren' | 'schuhe' | 'buch' | 'schmuck' | 'porzellan' | 'cafe' | 'hut' | 'tee' | 'wolle'
/** One field of a shop front, from u0 to u1. */
export type Bay = { u0: number; u1: number; kind: 'glass' | 'door'; /** Lower and upper edge of the glass. */ v0?: number; v1?: number }
export type Shop = {
  L: number
  D: number
  /** Height of the ceiling of the passage. */ top: number
  bays: Bay[]
  goods: Goods
  /** Stone or plaster round the glass, and the strip below it. */ wall: Paint
  base?: Paint
  frame?: string
  /** Name over the windows: straight on the wall, or on a board if `bg` is set. */ name?: {
    text: string
    fg: string
    bg?: Paint
    w: number
    h?: number
    u?: number
    v?: number
  }
  depth?: number
  seed?: number
}
const DEEP = 0.25,
  /** Height of the shop floor. */ LIFT = 0.1,
  /** How brightly a white thing under the lamps shines, against 0.3 to 1.6 for the material glow. */ LIGHT = 0.17,
  /** Where the lamps shine from. */ FROM: V3 = [-0.28, -0.6, 0.75],
  paint = (tint: string): Paint => ({ mat: 'paint', tint }),
  OAK = paint('#a5825a'),
  WHITE = paint('#dedad0'),
  STEEL = paint('#a4a8aa'),
  DARK = paint('#3a3a40'),
  SKIN = paint('#dcd4c6')
type R = ReturnType<typeof random>
/** Lamps light nothing in the game. So what stands in a lit room shines a little itself: every corner gets the brightness that
 *  lamps at the ceiling would give it, by the direction it faces. The colours stay what they are; the material glow shines more
 *  strongly the more colourful it is (engine/surface.ts), which is taken out here. */
export function shine<T extends Mesh | Part>(what: T, from = 0, k = 1): T {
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
const pick = <T>(r: R, l: readonly T[]): T => l[Math.min(l.length - 1, Math.floor(r() * l.length))]

export function shop(out: Part, o: Shop, fine: boolean) {
  const { L, D, top } = o,
    f = new Face([0, D, 0], [0, -1, 0]),
    m = out.m,
    r = random(`laden${o.seed ?? 1}`),
    bays = o.bays.map(b => ({ ...b, v0: b.v0 ?? (b.kind === 'door' ? 0.02 : 0.38), v1: b.v1 ?? 2.72 })),
    tint = o.frame ?? '#2c2a28'
  m.face(
    [f.at(0, -DEEP), f.at(L, -DEEP), f.at(L, top), f.at(0, top)],
    o.wall,
    fine ? bays.map(b => [f.at(b.u0, b.v0), f.at(b.u1, b.v0), f.at(b.u1, b.v1), f.at(b.u0, b.v1)]) : [],
  )
  out.hit.face([f.at(0, -DEEP), f.at(L, -DEEP), f.at(L, top), f.at(0, top)])
  if (!fine) {
    const look: WindowLook = {
      w: 1,
      h: 1,
      sill: 0,
      sashes: 1,
      transom: 0,
      bars: [1, 1],
      frame: tint,
      fw: 0.07,
      deep: 0.1,
      arch: 0,
      room: 'shop',
    }
    for (const b of bays) out.panes.add(f, b.u0, b.v0, b.u1, b.v1, 0.02, look, 0.4)
    return
  }
  const frame: Paint = { mat: 'metal', tint }
  for (const b of bays) bay(out, f, b, o.wall, frame)
  if (o.base) for (const b of bays) if (b.v0 > 0.12) f.panel(m, b.u0 - 0.05, -DEEP, b.u1 + 0.05, b.v0 - 0.03, 0.012, o.base)
  const n = o.name
  if (n) {
    const u = n.u ?? L / 2,
      h = n.h ?? 0.34,
      v = n.v ?? 2.84
    if (n.bg) f.block(m, u - n.w / 2, v, u + n.w / 2, v + h, 0, 0.05, n.bg)
    out.signs.push({
      text: n.text,
      at: f.at(u, v + h / 2, n.bg ? 0.062 : 0.02),
      bearing: 180,
      w: n.w * 0.92,
      h: h * 0.7,
      kind: 'letters',
      fg: n.fg,
    })
  }
  // the room, a hand's breadth above the pavement, which slopes and would come up through its floor
  const inside = new Part(),
    i = inside.m,
    x0 = Math.min(...bays.map(b => b.u0)) - 0.12,
    x1 = Math.max(...bays.map(b => b.u1)) + 0.12,
    deep = o.depth ?? 3.6,
    y0 = D + 0.16,
    y1 = D + deep,
    z1 = Math.min(top - 0.1, 3.1) - LIFT,
    look = LOOK[o.goods]
  room(i, x0, x1, y0, y1, z1, look, r)
  const lamp = lampPart()
  for (let y = y0 + 0.75; y < y1 - 0.4; y += 1.25) for (let x = x0 + 0.6; x < x1 - 0.3; x += 1.15) inside.put(lamp, [x, y, z1])
  for (const b of bays)
    if (b.kind === 'glass') {
      const h = Math.max(0.08, b.v0 - 0.03 - LIFT)
      box(i, [(b.u0 + b.u1) / 2, y0 + 0.42, 0], b.u1 - b.u0 + 0.1, 0.84, h, 0, paint(look.plinth))
      display(inside, o.goods, b.u0 + 0.08, b.u1 - 0.08, y0 + 0.42, h, r)
    }
  shelves(inside, o.goods, x0 + 0.1, x1 - 0.1, y1, r)
  middle(inside, o.goods, bays, x0, x1, y0, y1, r)
  out.put(shine(inside), [0, 0, LIFT])
  // a hidden skin above and behind keeps the sun from shining through the edges of the room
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
type Look = { wall: string; floor: string; plinth: string; mat?: string }
const LOOK: Record<Goods, Look> = {
  mode: { wall: '#d9d3c6', floor: '#8d7356', plinth: '#d6d1c6', mat: 'wood' },
  herren: { wall: '#7d6a55', floor: '#6b5039', plinth: '#8a6b4b', mat: 'wood' },
  schuhe: { wall: '#cfc8ba', floor: '#8b8478', plinth: '#c9c3b7' },
  buch: { wall: '#b9ab94', floor: '#7d6247', plinth: '#94734f', mat: 'wood' },
  schmuck: { wall: '#4d5560', floor: '#55504a', plinth: '#33383f' },
  porzellan: { wall: '#d5d6d0', floor: '#9b9488', plinth: '#c4c6c0' },
  cafe: { wall: '#b79d78', floor: '#70543b', plinth: '#8c6a47', mat: 'wood' },
  hut: { wall: '#9c8f7c', floor: '#6e5740', plinth: '#a08c70', mat: 'wood' },
  tee: { wall: '#8f9a83', floor: '#6f573f', plinth: '#8f744f', mat: 'wood' },
  wolle: { wall: '#ddd5c6', floor: '#97805f', plinth: '#cbbfa9', mat: 'wood' },
}
/** Floor, walls and ceiling, darker away from the windows. */
function room(m: Mesh, x0: number, x1: number, y0: number, y1: number, z1: number, look: Look, r: R) {
  const shade = (q: V3) => 0.72 + 0.28 / (1 + Math.max(0, q[1] - y0) * 0.6),
    wall: Paint = { mat: 'plaster', tint: look.wall },
    q = (x: number, y: number, z: number): V3 => [x, y, z],
    n = Math.max(1, Math.round((x1 - x0) / 2.5))
  const boards = Math.round((x1 - x0) / (look.mat ? 0.24 : 0.62))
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

// ---- goods -------------------------------------------------------------------------------------------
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
export function mannequin(kind: 'dress' | 'coat' | 'suit', tint: string, second = '#d9d4c8'): Part {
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
function rail(w: number, r: R, tints: readonly string[]): Part {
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
    box(m, [-w * 0.46 + ((i + 0.5) * w * 0.92) / n, 0, 1.44 - h], 0.052, d, h, r.range(-0.06, 0.06), paint(pick(r, tints)), true)
  }
  return shine(p)
}
function shoe(tint: string): Part {
  const p = new Part()
  // sole and upper from three cross sections, toe towards −y
  loft(
    p.m,
    [
      [0, 0.042, 0.13],
      [0.03, 0.044, 0.132],
      [0.06, 0.038, 0.1, -0.02],
      [0.095, 0.03, 0.05, -0.06],
    ],
    8,
    paint(tint),
  )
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
function hat(tint: string, band: string): Part {
  const p = new Part()
  lathe(
    p.m,
    [0, 0, 0],
    [
      [0.165, 0.012],
      [0.1, 0],
      [0.098, 0.03],
    ],
    12,
    paint(tint),
  )
  lathe(
    p.m,
    [0, 0, 0],
    [
      [0.099, 0.0],
      [0.097, 0.035],
    ],
    12,
    paint(band),
  )
  lathe(
    p.m,
    [0, 0, 0],
    [
      [0.097, 0.035],
      [0.088, 0.11],
      [0.05, 0.125],
      [0.001, 0.1],
    ],
    12,
    paint(tint),
  )
  return shine(p)
}
const vase = (tint: string, h: number): Part => {
  const p = new Part()
  lathe(
    p.m,
    [0, 0, 0],
    [
      [0.05, 0],
      [0.09, h * 0.35],
      [0.075, h * 0.6],
      [0.035, h * 0.8],
      [0.05, h],
    ],
    10,
    paint(tint),
  )
  return shine(p)
}
const plate = (tint: string): Part => {
  const p = new Part()
  // stands on its rim and leans back
  const n = 12,
    at = (i: number, r: number, d: number): V3 => {
      const a = (i / n) * Math.PI * 2
      return [Math.cos(a) * r, -d + (Math.sin(a) * r + r) * 0.22, 0.12 + Math.sin(a) * r]
    }
  p.m.paint(paint('#e2ded2'))
  p.m.face(Array.from({ length: n }, (_, i) => at(i, 0.12, 0.02)))
  p.m.face(
    Array.from({ length: n }, (_, i) => at(i, 0.075, 0.024)),
    paint(tint),
  )
  return shine(p)
}
const cup = (tint: string): Part => {
  const p = new Part()
  lathe(
    p.m,
    [0, 0, 0],
    [
      [0.075, 0.004],
      [0.03, 0],
      [0.03, 0.01],
      [0.045, 0.07],
    ],
    9,
    paint(tint),
  )
  lathe(
    p.m,
    [0, 0, 0],
    [
      [0.04, 0.06],
      [0.001, 0.055],
    ],
    9,
    paint('#4b2f20'),
  )
  return shine(p)
}
const tin = (tint: string, h: number): Part => {
  const p = new Part()
  lathe(
    p.m,
    [0, 0, 0],
    [
      [0.055, 0],
      [0.055, h],
      [0.045, h + 0.012],
      [0.001, h + 0.014],
    ],
    9,
    paint(tint),
  )
  return shine(p)
}
const ball = (tint: string): Part => {
  const p = new Part()
  lathe(
    p.m,
    [0, 0, 0],
    [
      [0.02, 0],
      [0.062, 0.03],
      [0.062, 0.075],
      [0.02, 0.108],
      [0.001, 0.11],
    ],
    8,
    paint(tint),
  )
  return shine(p)
}
/** Bust with a necklace. */
function bust(): Part {
  const p = new Part()
  loft(
    p.m,
    [
      [0, 0.07, 0.055],
      [0.09, 0.09, 0.06],
      [0.2, 0.1, 0.05],
      [0.25, 0.04, 0.035],
      [0.32, 0.034, 0.032],
    ],
    10,
    paint('#c9c3b8'),
  )
  tube(
    p.m,
    [
      [-0.05, -0.03, 0.24],
      [-0.03, -0.058, 0.17],
      [0, -0.066, 0.14],
      [0.03, -0.058, 0.17],
      [0.05, -0.03, 0.24],
    ],
    0.006,
    4,
    { mat: 'metal', tint: '#d8a93f', k: 0.9 },
  )
  return shine(p)
}
/** Block of books: only what one sees of them. */
function books(m: Mesh, x0: number, x1: number, y: number, z: number, r: R) {
  for (let x = x0; x < x1 - 0.03;) {
    const w = r.range(0.03, 0.07),
      h = r.range(0.19, 0.27),
      e = Math.min(x + w, x1)
    m.paint(
      paint(
        pick(r, ['#7a2e2a', '#28435e', '#c2b28c', '#36503f', '#d8d2c2', '#8a5a2c', '#4a3558', '#b8742f', '#5f6a72', '#1f2a33'] as const),
      ),
    )
    m.face([
      [x, y, z],
      [e, y, z],
      [e, y, z + h],
      [x, y, z + h],
    ])
    m.face([
      [x, y, z + h],
      [e, y, z + h],
      [e, y + 0.14, z + h],
      [x, y + 0.14, z + h],
    ])
    x = e + 0.004
  }
}
const pedestal = (m: Mesh, x: number, y: number, z: number, w: number, h: number, p: Paint = WHITE) => box(m, [x, y, z], w, w, h, 0, p)

/** What stands in the window: x0…x1 on a plinth at height z, y is its middle. */
function display(out: Part, g: Goods, x0: number, x1: number, y: number, z: number, r: R) {
  const m = out.m,
    w = x1 - x0,
    turn = () => r.range(-0.35, 0.35),
    spots = (step: number) => {
      const n = Math.max(1, Math.floor(w / step))
      return Array.from({ length: n }, (_, i) => x0 + (w * (i + 0.5)) / n)
    }
  if (g === 'mode' || g === 'herren' || g === 'wolle') {
    for (const x of spots(0.85)) {
      const kind = g === 'herren' ? pick(r, ['suit', 'suit', 'coat'] as const) : pick(r, ['dress', 'coat', 'dress'] as const)
      out.put(
        mannequin(kind, pick(r, CLOTH), pick(r, ['#d9d4c8', '#b08b4a', '#7d3b34'] as const)),
        [x, y + r.range(-0.12, 0.12), z],
        turn(),
      )
    }
    const x = r() < 0.5 ? x0 + 0.2 : x1 - 0.2
    out.put(bag(pick(r, CLOTH)), [x, y - 0.24, z], turn())
  } else if (g === 'schuhe')
    for (const x of spots(0.46)) {
      const h = r.range(0.12, 0.7)
      pedestal(m, x, y + r.range(-0.18, 0.18), z, 0.3, h)
      const s = shoe(pick(r, ['#5a3522', '#26221f', '#8b2f2b', '#a9793f', '#d9cfbb', '#2c3d55'] as const)),
        a = turn()
      for (const k of [-0.07, 0.07]) out.put(s, [x + k, y, z + h], a)
    }
  else if (g === 'buch') {
    for (const x of spots(0.34)) {
      const h = pick(r, [0.1, 0.25, 0.4, 0.6] as const),
        yy = y + r.range(-0.2, 0.2)
      pedestal(m, x, yy, z, 0.26, h, OAK)
      // one book leans on a small stand, some lie below it
      const c = pick(r, CLOTH)
      m.face(
        [
          [x - 0.09, yy - 0.06, z + h],
          [x + 0.09, yy - 0.06, z + h],
          [x + 0.09, yy + 0.02, z + h + 0.25],
          [x - 0.09, yy + 0.02, z + h + 0.25],
        ],
        paint(c),
      )
      m.face(
        [
          [x - 0.055, yy - 0.036, z + h + 0.09],
          [x + 0.055, yy - 0.036, z + h + 0.09],
          [x + 0.055, yy + 0.0, z + h + 0.2],
          [x - 0.055, yy + 0.0, z + h + 0.2],
        ],
        paint('#e6dfcc'),
      )
    }
  } else if (g === 'schmuck')
    for (const x of spots(0.42)) {
      const h = r.range(0.5, 0.95)
      pedestal(m, x, y, z, 0.24, h, paint('#4a5260'))
      out.put(bust(), [x, y, z + h], turn())
    }
  else if (g === 'porzellan')
    for (const x of spots(0.36)) {
      const h = pick(r, [0.08, 0.3, 0.55, 0.8] as const)
      pedestal(m, x, y + 0.05, z, 0.28, h)
      const t = pick(r, ['#3d5f8a', '#7f9a83', '#b0533c', '#c9a24a', '#e2ded2'] as const)
      out.put(r() < 0.45 ? vase(t, r.range(0.24, 0.42)) : r() < 0.6 ? plate(t) : cup(t), [x, y, z + h], turn())
    }
  else if (g === 'hut')
    for (const x of spots(0.4)) {
      const h = r.range(0.35, 1.05)
      tube(
        m,
        [
          [x, y, z],
          [x, y, z + h],
        ],
        0.012,
        5,
        STEEL,
      )
      lathe(
        m,
        [x, y, z],
        [
          [0.09, 0],
          [0.09, 0.012],
          [0.012, 0.016],
        ],
        8,
      )
      out.put(
        hat(pick(r, ['#4b3a2c', '#7a6a55', '#2b2d31', '#a68a5f', '#59333a'] as const), pick(r, ['#1f1d1c', '#8a4b32'] as const)),
        [x, y, z + h],
        turn(),
      )
    }
  else if (g === 'tee')
    for (const x of spots(0.3)) {
      const h = pick(r, [0.06, 0.22, 0.42] as const)
      pedestal(m, x, y, z, 0.27, h, OAK)
      for (const k of [-0.06, 0.07])
        out.put(tin(pick(r, ['#7a2e2a', '#2f5a4a', '#c69a3c', '#27405c', '#c9c0ab'] as const), r.range(0.12, 0.2)), [
          x + k,
          y + k * 0.6,
          z + h,
        ])
    }
  else
    // café: cakes under the window
    for (const x of spots(0.42)) {
      lathe(
        m,
        [x, y, z],
        [
          [0.08, 0],
          [0.02, 0.02],
          [0.02, 0.16],
          [0.16, 0.17],
          [0.16, 0.185],
        ],
        12,
        WHITE,
      )
      lathe(
        m,
        [x, y, z + 0.185],
        [
          [0.125, 0],
          [0.125, 0.08],
          [0.001, 0.085],
        ],
        12,
        paint(pick(r, ['#8a5230', '#d8b06a', '#6b3a30', '#e3d3ae'] as const)),
      )
    }
}
/** Shelves along the back wall. */
function shelves(out: Part, g: Goods, x0: number, x1: number, y1: number, r: R) {
  const m = out.m,
    n = Math.max(1, Math.round((x1 - x0) / 1.25)),
    w = (x1 - x0) / n,
    rows = g === 'buch' ? [0.12, 0.47, 0.82, 1.17, 1.52, 1.87] : [0.35, 0.8, 1.25, 1.7],
    board = g === 'schmuck' || g === 'schuhe' || g === 'mode' || g === 'porzellan' ? WHITE : OAK,
    y = y1 - 0.16
  for (let i = 0; i <= n; i++) box(m, [x0 + i * w, y, 0], 0.035, 0.3, 2.2, 0, board)
  for (let i = 0; i < n; i++)
    for (const z of rows) {
      const a = x0 + i * w + 0.03,
        b = a + w - 0.06
      box(m, [(a + b) / 2, y, z - 0.03], b - a, 0.28, 0.03, 0, board, true)
      if (r() < 0.08) continue
      if (g === 'buch') books(m, a, b, y - 0.11, z, r)
      else if (g === 'mode' || g === 'herren')
        for (let x = a + 0.17; x < b - 0.1; x += 0.33) {
          const c = pick(r, CLOTH)
          for (let k = 0, t = Math.floor(r.range(2, 5)); k < t; k++)
            box(m, [x, y, z + k * 0.055], 0.27, 0.24, 0.048, 0, paint(k % 2 ? c : pick(r, CLOTH)))
        }
      else {
        const step = g === 'schuhe' ? 0.3 : g === 'hut' ? 0.42 : g === 'wolle' ? 0.13 : g === 'schmuck' ? 0.42 : 0.22
        for (let x = a + step / 2; x < b - step * 0.3; x += step) {
          const at: V3 = [x, y - 0.02, z],
            t = pick(r, CLOTH)
          if (g === 'schuhe') {
            const s = shoe(pick(r, ['#5a3522', '#26221f', '#8b2f2b', '#a9793f', '#d9cfbb', '#2c3d55'] as const))
            for (const k of [-0.055, 0.055]) out.put(s, [x + k, y, z])
          } else if (g === 'hut') out.put(hat(pick(r, ['#4b3a2c', '#7a6a55', '#2b2d31', '#a68a5f'] as const), '#1f1d1c'), at)
          else if (g === 'wolle') out.put(ball(pick(r, ['#a8583b', '#c9bfae', '#6d7f8c', '#b89a6a', '#7d3b34', '#5f7a5a'] as const)), at)
          else if (g === 'schmuck') out.put(bust(), at)
          else if (g === 'tee' || g === 'cafe') out.put(tin(t, r.range(0.12, 0.2)), at)
          else out.put(r() < 0.35 ? vase(t, r.range(0.2, 0.3)) : r() < 0.6 ? plate(t) : cup('#dcd8cc'), at)
        }
      }
    }
}
/** What stands in the room: rails, tables, a counter. It keeps clear of the doors. */
function middle(out: Part, g: Goods, bays: Bay[], x0: number, x1: number, y0: number, y1: number, r: R) {
  const m = out.m,
    y = (y0 + y1) / 2 + 0.35,
    free = bays.filter(b => b.kind === 'glass').map(b => (b.u0 + b.u1) / 2)
  for (const x of free) {
    if (g === 'mode' || g === 'herren' || g === 'hut') out.put(rail(1.25, r, CLOTH), [x, y, 0], r.range(-0.12, 0.12))
    else if (g === 'cafe') {
      lathe(
        m,
        [x, y, 0],
        [
          [0.22, 0],
          [0.03, 0.03],
          [0.03, 0.72],
        ],
        8,
        DARK,
      )
      lathe(
        m,
        [x, y, 0.72],
        [
          [0.001, -0.002],
          [0.36, 0],
          [0.36, 0.03],
          [0.001, 0.032],
        ],
        14,
        OAK,
      )
      for (const s of [-1, 1]) {
        out.put(cup('#e2ded2'), [x + s * 0.16, y - 0.08, 0.752])
        box(m, [x + s * 0.62, y, 0.43], 0.4, 0.4, 0.04, 0, OAK, true)
        box(m, [x + s * 0.81, y, 0.47], 0.03, 0.4, 0.42, 0, OAK, true)
        for (const a of [-0.17, 0.17]) for (const b of [-0.17, 0.17]) box(m, [x + s * 0.62 + a, y + b, 0], 0.03, 0.03, 0.43, 0, DARK)
      }
      tube(
        m,
        [
          [x, y, 2.0],
          [x, y, 3.05],
        ],
        0.006,
        4,
        DARK,
      )
      lathe(
        m,
        [x, y, 1.8],
        [
          [0.17, 0],
          [0.05, 0.17],
          [0.02, 0.2],
        ],
        10,
        paint('#8a6a3a'),
      )
      lathe(
        m,
        [x, y, 1.82],
        [
          [0.001, 0],
          [0.1, 0.01],
        ],
        8,
        { mat: 'glow', tint: '#ffd79c' },
      )
    } else {
      box(m, [x, y, 0.72], 1.15, 0.6, 0.05, 0, OAK, true)
      for (const a of [-0.52, 0.52]) for (const b of [-0.25, 0.25]) box(m, [x + a, y + b, 0], 0.05, 0.05, 0.72, 0, OAK)
      for (let i = 0; i < 5; i++) {
        const at: V3 = [x - 0.44 + i * 0.22, y + r.range(-0.12, 0.12), 0.77],
          t = pick(r, CLOTH)
        if (g === 'buch') box(m, at, 0.16, 0.22, r.range(0.05, 0.16), r.range(-0.3, 0.3), paint(t))
        else if (g === 'schuhe') out.put(bag(t), at, r.range(-0.3, 0.3))
        else if (g === 'schmuck') out.put(bust(), at)
        else if (g === 'tee') out.put(tin(t, r.range(0.12, 0.2)), at)
        else if (g === 'wolle') out.put(ball(t), at)
        else out.put(r() < 0.5 ? vase(t, 0.3) : cup('#dcd8cc'), at)
      }
    }
  }
  // the counter at the side without a window behind it
  const cx = r() < 0.5 ? x0 + 0.75 : x1 - 0.75
  box(m, [cx, y1 - 0.75, 0], 1.2, 0.5, 0.95, 0, paint('#7c5f42'))
  box(m, [cx, y1 - 0.75, 0.95], 1.26, 0.56, 0.04, 0, WHITE)
}
