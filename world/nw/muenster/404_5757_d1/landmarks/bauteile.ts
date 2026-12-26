// Pieces that the terraces, the jetties and the bridge share: walls with openings, rails, decks, lamps and tables.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

export const STEEL: Paint = { mat: 'metal', tint: '#8b9192' },
  DARK: Paint = { mat: 'metal', tint: '#33363a' },
  PLANK: Paint = { mat: 'wood', tint: '#75695c' }

/** The wall from a to b, seen from its right-hand side: u in metres from a, v as height above the sea. */
export const line = (a: V2, b: V2) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1])
  return new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0])
}
export const far = (a: V2, b: V2) => Math.hypot(b[0] - a[0], b[1] - a[1])

/** A square bar between two points, open at its ends. */
export function bar(m: Mesh, a: V3, b: V3, w: number, h: number, p?: Paint) {
  if (p) m.paint(p)
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
    x = ((b[1] - a[1]) / l) * (w / 2),
    y = (-(b[0] - a[0]) / l) * (w / 2),
    q = (o: V3, s: number, z: number): V3 => [o[0] + x * s, o[1] + y * s, o[2] + z]
  m.face([q(a, 1, 0), q(b, 1, 0), q(b, 1, h), q(a, 1, h)])
  m.face([q(b, -1, 0), q(a, -1, 0), q(a, -1, h), q(b, -1, h)])
  m.face([q(a, 1, h), q(b, 1, h), q(b, -1, h), q(a, -1, h)])
  m.face([q(a, -1, 0), q(b, -1, 0), q(b, 1, 0), q(a, 1, 0)])
}

/** A steel railing along the way. `bars` lie level, `upright` stand close together. */
export function rail(
  out: Part,
  path: V3[],
  fine: boolean,
  o: { h?: number; bars?: number; upright?: number; post?: number; paint?: Paint } = {},
) {
  const { h = 1, bars = 5, upright = 0, post = 1.6, paint = STEEL } = o
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      at = (t: number, z: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + z],
      turn = Math.atan2(b[1] - a[1], b[0] - a[0])
    bar(out.m, at(0, h - 0.05), at(1, h - 0.05), 0.06, 0.05, paint)
    if (fine) {
      for (let k = 1; k <= bars; k++) bar(out.m, at(0, (k * (h - 0.05)) / (bars + 1)), at(1, (k * (h - 0.05)) / (bars + 1)), 0.022, 0.022)
      const n = Math.max(1, Math.round(l / post))
      for (let k = i > 1 ? 1 : 0; k <= n; k++) box(out.m, at(k / n, 0), 0.05, 0.05, h - 0.05, turn)
      if (upright) for (let k = 1, c = Math.round(l / upright); k < c; k++) box(out.m, at(k / c, 0.08), 0.02, 0.02, h - 0.13, turn)
    } else bar(out.m, at(0, h * 0.45), at(1, h * 0.45), 0.03, 0.05)
    out.hit.face([at(0, 0), at(1, 0), at(1, h), at(0, h)])
    out.hit.face([at(1, 0), at(0, 0), at(0, h), at(1, h)])
  }
}

/** Something flat to walk on. The outline runs counter-clockwise. */
export function deck(out: Part, ring: V2[], z0: number, z1: number, top: Paint, side: Paint) {
  prism(out.m, ring, z0, z1, side, top)
  prism(out.hit, ring, z0, z1)
}
/** A straight walkway from a to b. */
export function plank(a: V2, b: V2, w: number): V2[] {
  const l = far(a, b),
    x = ((b[1] - a[1]) / l) * (w / 2),
    y = (-(b[0] - a[0]) / l) * (w / 2)
  return [
    [a[0] + x, a[1] + y],
    [b[0] + x, b[1] + y],
    [b[0] - x, b[1] - y],
    [a[0] - x, a[1] - y],
  ]
}

export type Opening = {
  at: [u0: number, v0: number, u1: number, v1: number]
  /** How far the glass or the doors stand back. */ deep?: number
  /** Panes side by side; 0 is closed steel. */ panes?: number
  /** Width of the dark piers between the panes. */ pier?: number
  /** Leaves on the left that are steel doors. */ steel?: number
  transom?: number
  room?: WindowLook['room']
  reveal?: Paint
}
export const glass = (w: number, h: number, room: WindowLook['room'] = 'shop', transom = 0): WindowLook => ({
  w,
  h,
  sill: 0,
  sashes: 1,
  transom,
  bars: [1, 1],
  frame: '#2c2f33',
  fw: 0.06,
  deep: 0.1,
  arch: 0,
  room,
})

/** A wall from u0, v0 to u1, v1 with its openings cut out, their sides and what closes them. */
export function wall(out: Part, f: Face, [u0, v0, u1, v1]: [number, number, number, number], p: Paint, list: Opening[], fine: boolean) {
  const { m } = out
  if (!fine) {
    f.panel(m, u0, v0, u1, v1, 0, p)
    for (const { at } of list) f.panel(m, at[0], at[1], at[2], at[3], 0.03, { mat: 'metal', tint: '#2b3138' })
    return
  }
  m.face(
    [f.at(u0, v0), f.at(u1, v0), f.at(u1, v1), f.at(u0, v1)],
    p,
    list.map(({ at: [a, b, c, d] }) => [f.at(a, b), f.at(a, d), f.at(c, d), f.at(c, b)]),
  )
  for (const o of list) {
    const [a, b, c, d] = o.at,
      { deep = 0.3, panes = 1, pier = 0.1, steel = 0, transom = 0, room, reveal = p } = o
    m.paint(reveal)
    m.face([f.at(a, b), f.at(a, b, -deep), f.at(a, d, -deep), f.at(a, d)])
    m.face([f.at(c, b, -deep), f.at(c, b), f.at(c, d), f.at(c, d, -deep)])
    m.face([f.at(a, b), f.at(c, b), f.at(c, b, -deep), f.at(a, b, -deep)])
    m.face([f.at(a, d, -deep), f.at(c, d, -deep), f.at(c, d), f.at(a, d)])
    const n = panes + steel,
      w = (c - a - pier * (n - 1)) / n
    for (let i = 0; i < n; i++) {
      const l = a + i * (w + pier)
      if (i < steel) {
        f.panel(m, l, b, l + w, d, -deep, DARK)
        f.block(m, l + 0.06, b + 0.05, l + w - 0.06, d - 0.06, -deep, -deep + 0.03, { mat: 'metal', tint: '#3b3f44' })
        f.block(m, l + w - 0.22, b + 1, l + w - 0.17, b + 1.25, -deep + 0.03, -deep + 0.09, STEEL)
      } else out.panes.add(f, l, b, l + w, d, -deep, glass(w, d - b, room, transom), ((l * 7.3 + b * 3.1) % 1) + 0.01)
      if (i) f.block(m, l - pier, b, l, d, -deep, -Math.min(0.12, deep * 0.4), DARK)
    }
  }
}

/** The lake's lamp: a slim dark mast with a long opal cylinder and a dark cap. */
export function stele(fine: boolean) {
  const p = new Part(),
    n = fine ? 12 : 5
  lathe(
    p.m,
    [0, 0, 0],
    [
      [0.085, 0],
      [0.085, 2.95],
    ],
    n,
    { mat: 'metal', tint: '#4c5053' },
  )
  lathe(
    p.m,
    [0, 0, 0],
    [
      [0.078, 2.95],
      [0.078, 4.55],
    ],
    n,
    { mat: 'glow', tint: '#d9d8cd' },
  )
  lathe(
    p.m,
    [0, 0, 0],
    [
      [0.085, 4.55],
      [0.085, 4.95],
      [0, 4.95],
    ],
    n,
    { mat: 'metal', tint: '#4c5053' },
  )
  box(p.hit, [0, 0, 0], 0.2, 0.2, 3)
  return p
}

/** A table with four chairs. */
export function table(top: string, chair: string) {
  const p = new Part(),
    wood: Paint = { mat: 'wood', tint: top },
    seat: Paint = { mat: 'paint', tint: chair }
  box(p.m, [0, 0, 0.71], 0.8, 0.8, 0.04, 0, wood, true)
  box(p.m, [0, 0, 0], 0.07, 0.07, 0.71, 0, DARK)
  for (const [x, y, t] of [
    [0.72, 0.05, 0],
    [-0.7, 0, Math.PI],
    [0.04, 0.74, Math.PI / 2],
    [-0.03, -0.72, -Math.PI / 2],
  ] as const) {
    const c = Math.cos(t),
      s = Math.sin(t)
    box(p.m, [x, y, 0.42], 0.42, 0.42, 0.04, t, seat, true)
    box(p.m, [x + c * 0.2, y + s * 0.2, 0.5], 0.03, 0.4, 0.34, t, seat, true)
    for (const [a, b] of [
      [0.18, 0.18],
      [0.18, -0.18],
      [-0.18, 0.18],
      [-0.18, -0.18],
    ])
      box(p.m, [x + a * c - b * s, y + a * s + b * c, 0], 0.025, 0.025, 0.42, t, DARK)
  }
  box(p.hit, [0, 0, 0], 1.3, 1.3, 0.75)
  return p
}

/** A closed sunshade, or an open one. */
export function shade(open: number, tint: string) {
  const p = new Part(),
    cloth: Paint = { mat: 'plaster', tint }
  lathe(
    p.m,
    [0, 0, 0],
    [
      [0.3, 0],
      [0.3, 0.09],
      [0.03, 0.1],
      [0.03, 2.7],
    ],
    8,
    STEEL,
  )
  if (open)
    lathe(
      p.m,
      [0, 0, 0],
      [
        [open - 0.02, 2.13],
        [open, 2.15],
        [open, 2.3],
        [0.05, 2.85],
      ],
      8,
      cloth,
    )
  if (open)
    lathe(
      p.m,
      [0, 0, 0],
      [
        [0.05, 2.8],
        [open, 2.2],
      ],
      8,
      cloth,
    )
  else
    lathe(
      p.m,
      [0, 0, 0],
      [
        [0.05, 1],
        [0.15, 1.15],
        [0.1, 1.9],
        [0.07, 2.75],
        [0, 2.85],
      ],
      8,
      cloth,
    )
  box(p.hit, [0, 0, 0], 0.3, 0.3, 2)
  return p
}
