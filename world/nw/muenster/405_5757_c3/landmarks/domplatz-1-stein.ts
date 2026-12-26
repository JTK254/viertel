// Stone, windows and flat roofs of the government building on the Domplatz. The whole house is laid out on one grid:
// courses of travertine, ten to a storey, with open joints between them; every window is eight courses high and stands on
// the floor. All sides are parallel or square to the main front, so walls are named by the way they look.
//
// Coordinates are those of the main front (domplatz-1-plan.ts): x to the west, y into the house, z up.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V3 } from '../../../../../kit/mesh.ts'
import { Face, random } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

export const C = 0.319,
  Z0 = 0.07,
  /** Height of joint number n: windows go from 4 to 12, 14 to 22, 24 to 32 … */ zOf = (n: number) => Z0 + n * C,
  /** Upper edge of the parapet over the wings, over the higher part behind the hall, and the roof below it. */ TOP = 14.8,
  HIGH = 18,
  ROOF = 14.2,
  /** Below the lowest pavement round the house, which falls by 1.5 m to the yard. */ FOOT = -1.7,
  GAP = 0.02,
  /** How far the dark layer lies behind the slabs. */ BACK = 0.035,
  /** Repeat of the stone's picture along the walls at the back: slabs of 1.2 m on average. */ LONG = 3.6,
  STONE: Paint = { mat: 'dressed', tint: '#cac4bd' },
  CREAM: Paint = { mat: 'dressed', tint: '#cbbeac' },
  BASE: Paint = { mat: 'plaster', tint: '#6f6c69' },
  /** The narrow foot below the front to the square. */ FOOTING: Paint = { mat: 'plaster', tint: '#3a3836' },
  JOINT: Paint = { mat: 'plaster', tint: '#302d2a', k: 0.6 },
  /** Lining of the windows. Paint, not metal: metal turns black in the shade. */ JAMB: Paint = { mat: 'paint', tint: '#8f9aa4' },
  DARK: Paint = { mat: 'metal', tint: '#2d3134' },
  /** Coping and sills, and the broad edges of the roofs, nearly white from above. */ CAP: Paint = { mat: 'metal', tint: '#c3c5c2' },
  GREEN: Paint = { mat: 'roof-flat', tint: '#6f7567' },
  GRAVEL = { mat: 'gravel', tint: '#7d766d' } satisfies Paint,
  /** The lower third of every window: a dark sheet of metal. */ SPANDREL: Paint = { mat: 'paint', tint: '#2d3033' },
  /** Panes that mirror the houses across the street instead of the sky, so they are nearly black by day. */ GLOOM: Paint = {
    mat: 'lacquer',
    tint: '#282b29',
    k: 0.6,
  }

/** Travertine is pale, with short dark pores and soft veins that lie level. Two pictures, stretched along the wall, look like it. The first one
 *  has bolt holes and seams: these are the places between them, from its left and from its top; the last four have only few pores. */
const PLACES = {
    u: [0.03, 0.08, 0.13, 0.28, 0.33, 0.38, 0.53, 0.58, 0.63, 0.78, 0.83, 0.88],
    v: [0.36, 0.374, 0.546, 0.56, 0.367, 0.553, 0.056, 0.064, 0.864, 0.872],
  },
  /** Slab for slab, as measured side by side in daylight: most are grey cream, some warmer, some darker. */
  TONES = ['#cec8c1', '#ccc6bf', '#d0c9c0', '#cac4be', '#cdc7bf', '#d1c8bc', '#c7c1ba'],
  LENGTHS = [0.78, 0.9, 1, 1.1, 1.25, 1.4]
type Dice = ReturnType<typeof random>
function slab(m: Mesh, f: Face, a: number, b: number, v0: number, v1: number, r: Dice) {
  const from = m.verts,
    veined = r() > 0.74,
    [su, sv] = veined ? [25.6, 3.2] : [18, 3.6],
    u = veined ? Math.floor(r() * 16) / 16 : r.pick(PLACES.u),
    v = veined ? Math.floor(r() * 16) / 16 : 1 - r.pick(PLACES.v) - 0.084
  f.panel(m, a, v0, b, v1, 0, { mat: veined ? 'compacted' : 'concrete', tint: r.pick(TONES), k: 0.98 + Math.floor(r() * 5) * 0.01 })
  for (const [i, x, y] of [
    [0, 0, 0],
    [1, 1, 0],
    [2, 1, 1],
    [3, 0, 1],
  ]) {
    m.uv[(from + i) * 2] = u + (x * (b - a)) / su
    m.uv[(from + i) * 2 + 1] = v + (y * (v1 - v0)) / sv
  }
}

export const north = (y: number) => new Face([0, y, 0], [0, -1, 0]), // u = x
  south = (y: number) => new Face([0, y, 0], [0, 1, 0]), // u = −x
  west = (x: number) => new Face([x, 0, 0], [1, 0, 0]), // u = y
  east = (x: number) => new Face([x, 0, 0], [-1, 0, 0]) // u = −y

/** An opening from u0 to u1, between two joints. */
export type Hole = { u0: number; u1: number; n0: number; n1: number; /** Seen already by another part, no window put in. */ bare?: boolean }
export type Wall = {
  u0: number
  u1: number
  /** First joint, where the stone begins, and the height where it ends. */ n0?: number
  top?: number
  foot?: number
  holes?: Hole[]
  p?: Paint
  /** Real slabs with open joints: for the walls one walks past. */ open?: boolean
  /** Slabs so many times as long as usual, where nobody comes close. */ long?: number
  hit?: boolean
  cap?: boolean
}
const rect = (f: Face, a: number, b: number, c: number, e: number, d = 0): V3[] => [
  f.at(a, b, d),
  f.at(c, b, d),
  f.at(c, e, d),
  f.at(a, e, d),
]
/** Lays the picture of the stone so that its rows are the courses of the house. */
function lay(m: Mesh, from: number, f: Face, shift = 0) {
  for (let i = from; i < m.verts; i++) {
    const q = f.uv([m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]])
    m.uv[i * 2] = q[0] / LONG + shift
    m.uv[i * 2 + 1] = (q[1] - Z0) / (6 * C)
  }
}
export function wall(out: Part, f: Face, w: Wall, fine: boolean) {
  const m = out.m,
    p = w.p ?? STONE,
    n0 = w.n0 ?? 0,
    top = w.top ?? TOP,
    foot = w.foot ?? FOOT,
    holes = [...(w.holes ?? [])].sort((a, b) => a.u0 - b.u0),
    low = zOf(n0),
    dark = n0 || foot < -0.9 ? BASE : FOOTING
  if (w.hit !== false) out.hit.face(rect(f, w.u0, foot, w.u1, top))
  if (foot < low) {
    // the dark plinth, interrupted where an opening goes down to the pavement
    let u = w.u0
    for (const h of holes)
      if (fine && h.n0 <= n0) {
        if (h.u0 > u) f.panel(m, u, foot, h.u0, low, w.open ? -0.03 : 0, dark)
        u = h.u1
      }
    if (u < w.u1) f.panel(m, u, foot, w.u1, low, w.open && fine ? -0.03 : 0, dark)
  }
  if (!fine) {
    const from = m.verts
    f.panel(m, w.u0, low, w.u1, top, 0, p)
    lay(m, from, f)
    return
  }
  if (!w.open) {
    const from = m.verts
    m.face(
      rect(f, w.u0, low, w.u1, top),
      p,
      holes.map(h => rect(f, h.u0, zOf(h.n0), h.u1, zOf(h.n1))),
    )
    lay(m, from, f)
  } else {
    // what one sees between the slabs is the dark layer behind them
    const r = random(`travertin ${f.o.map(q => q.toFixed(1)).join(' ')} ${w.u0.toFixed(1)}`)
    for (let n = n0; zOf(n) < top - 0.1; n++) {
      const v0 = zOf(n) + (n > n0 ? GAP / 2 : 0),
        v1 = zOf(n + 1) > top - 0.1 ? top : zOf(n + 1) - GAP / 2,
        long = (w.long ?? 1) * (n < 24 ? 1 : 1.5),
        seam = n < 12 && long < 1.2 ? 0.002 : 0
      let u = w.u0
      const run = (a: number, b: number) => {
        if (b - a < 0.02) return
        let l = (0.4 + r() * 0.9) * long
        while (b - a > 1.5 * long) {
          slab(m, f, a, a + l - seam, v0, v1, r)
          a += l
          l = r.pick(LENGTHS) * long
        }
        slab(m, f, a, b, v0, v1, r)
      }
      for (const h of holes)
        if (n >= h.n0 && n < h.n1) {
          run(u, h.u0)
          u = h.u1
        }
      run(u, w.u1)
    }
    m.face(
      rect(f, w.u0, low, w.u1, top - 0.02, -BACK),
      JOINT,
      holes.map(h => rect(f, h.u0, zOf(h.n0), h.u1, zOf(h.n1), -BACK)),
    )
  }
  if (w.cap !== false) f.block(m, w.u0, top - 0.025, w.u1, top + 0.02, -0.02, 0.018, CAP)
}

// ---- windows: a deep reveal of grey metal, a dark frame, a dark pane in the lower third
export const WIDE = 1.66,
  DEEP = 0.26,
  SPLIT = 0.31
const look = (o: Partial<WindowLook>): WindowLook => ({
  w: 1.6,
  h: 2.5,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame: '#2b2f32',
  fw: 0.045,
  deep: 0.1,
  arch: 0,
  room: 'office',
  ...o,
})
export const PANE = look({}),
  /** Towards the square nobody lowers a blind: only what the pane mirrors. */ CALM = look({ room: 'dark' }),
  SPLITTED = look({ transom: SPLIT })
/** One window, its lower left corner at the origin. */
export function windowPart(fine: boolean, w = WIDE, n = 8, deep = DEEP, seed = 0.3, pane: WindowLook | Paint = PANE): Part {
  const out = new Part(),
    f = north(0),
    h = n * C,
    m = out.m,
    s = h * SPLIT
  if (!fine) {
    out.panes.add(f, 0, 0, w, h, 0.02, SPLITTED, seed)
    return out
  }
  m.face([f.at(0, 0, -deep), f.at(0, 0, 0), f.at(0, h, 0), f.at(0, h, -deep)].reverse(), JAMB)
  m.face([f.at(w, 0, 0), f.at(w, 0, -deep), f.at(w, h, -deep), f.at(w, h, 0)].reverse())
  m.face([f.at(0, h, 0), f.at(w, h, 0), f.at(w, h, -deep), f.at(0, h, -deep)].reverse(), DARK)
  m.face([f.at(0, 0, 0.03), f.at(w, 0, 0.03), f.at(w, 0.03, -deep), f.at(0, 0.03, -deep)], CAP)
  f.panel(m, 0, -0.018, w, 0, 0.03, CAP)
  m.face([f.at(0, -0.018, 0), f.at(w, -0.018, 0), f.at(w, -0.018, 0.03), f.at(0, -0.018, 0.03)])
  f.panel(m, 0, 0.03, w, s, -deep, SPANDREL)
  f.panel(m, 0, s - 0.03, w, s + 0.01, -deep + 0.012, DARK)
  if (typeof pane === 'object' && 'sashes' in pane) out.panes.add(f, 0, s, w, h, -deep, pane, seed)
  else {
    // a dark frame, and the pane 2 cm behind it
    f.panel(m, 0, s, w, h, -deep, DARK)
    f.panel(m, 0.045, s + 0.045, w - 0.045, h - 0.045, -deep + 0.004, pane)
  }
  return out
}
/** Cuts the same window into a wall at every axis and every storey, and puts it there. */
export function rows(out: Part, f: Face, axes: readonly number[], storeys: readonly number[], win: Part, w = WIDE, n = 8): Hole[] {
  const l: Hole[] = []
  for (const s of storeys)
    for (const u of axes) {
      out.on(f, win, u - w / 2, zOf(s))
      l.push({ u0: u - w / 2, u1: u + w / 2, n0: s, n1: s + n })
    }
  return l
}
/** A window that turns the corner: `a` ends there, `b` begins there. Returns the openings of both walls. */
export function corner(
  out: Part,
  a: Face,
  ua: number,
  b: Face,
  ub: number,
  storeys: readonly number[],
  fine: boolean,
  wa = 1.85,
  wb = 1.85,
  deep = DEEP,
): [Hole[], Hole[]] {
  const m = out.m,
    A: Hole[] = [],
    B: Hole[] = []
  for (const s of storeys) {
    const v0 = zOf(s),
      v1 = zOf(s + 8),
      sp = v0 + (v1 - v0) * SPLIT
    A.push({ u0: ua - wa, u1: ua, n0: s, n1: s + 8 })
    B.push({ u0: ub, u1: ub + wb, n0: s, n1: s + 8 })
    if (!fine) {
      a === b || out.panes.add(a, ua - wa, v0, ua, v1, 0.02, SPLITTED, 0.2)
      out.panes.add(b, ub, v0, ub + wb, v1, 0.02, SPLITTED, 0.7)
      continue
    }
    m.face([a.at(ua - wa, v0, -deep), a.at(ua - wa, v0, 0), a.at(ua - wa, v1, 0), a.at(ua - wa, v1, -deep)].reverse(), JAMB)
    m.face([b.at(ub + wb, v0, 0), b.at(ub + wb, v0, -deep), b.at(ub + wb, v1, -deep), b.at(ub + wb, v1, 0)].reverse())
    // lintel and sill are mitred at the corner
    for (const [f, u0, u1, i0, i1] of [
      [a, ua - wa, ua, 0, deep],
      [b, ub, ub + wb, deep, 0],
    ] as const) {
      m.face([f.at(u0, v1, 0), f.at(u1, v1, 0), f.at(u1 - i1, v1, -deep), f.at(u0 + i0, v1, -deep)].reverse(), DARK)
      m.face([f.at(u0, v0, 0), f.at(u1, v0, 0), f.at(u1 - i1, v0 + 0.01, -deep), f.at(u0 + i0, v0 + 0.01, -deep)], CAP)
      f.panel(m, u0, v0 - 0.02, u1, v0, 0.003)
    }
    a.block(m, ua - deep - 0.05, v0, ua - deep + 0.02, v1, -deep - 0.05, -deep + 0.02, DARK)
    for (const [f, u0, u1, seed] of [
      [a, ua - wa, ua - deep - 0.04, 0.2],
      [b, ub + deep + 0.04, ub + wb, 0.7],
    ] as const) {
      f.panel(m, u0, v0 + 0.01, u1, sp, -deep, SPANDREL)
      f.panel(m, u0, sp - 0.03, u1, sp + 0.01, -deep + 0.012, DARK)
      out.panes.add(f, u0, sp, u1, v1, -deep, PANE, seed)
    }
  }
  return [A, B]
}

// ---- flat roofs
export type Deck = {
  x: [number, number]
  y: [number, number]
  top: number
  roof: number
  /** Width of the parapet on the north, east, south and west side; 0 where there is none. */ par: [number, number, number, number]
  p?: Paint
  holes?: [x0: number, x1: number, y0: number, y1: number][]
}
export function deck(m: Mesh, d: Deck, fine: boolean) {
  const [x0, x1] = d.x,
    [y0, y1] = d.y,
    [n, e, s, w] = d.par,
    [X0, X1, Y0, Y1] = [x0 + e, x1 - w, y0 + n, y1 - s],
    q = (x: number, y: number, v: number): V3 => [x, y, v],
    flat = (a: number, b: number, c: number, g: number, v: number, p: Paint) => m.face([q(a, c, v), q(b, c, v), q(b, g, v), q(a, g, v)], p)
  if (!fine) {
    flat(x0, x1, y0, y1, d.top - 0.1, d.p ?? GREEN)
    return
  }
  m.face(
    [q(X0, Y0, d.roof), q(X1, Y0, d.roof), q(X1, Y1, d.roof), q(X0, Y1, d.roof)],
    d.p ?? GREEN,
    (d.holes ?? []).map(([a, b, c, g]) => [q(a, c, d.roof), q(b, c, d.roof), q(b, g, d.roof), q(a, g, d.roof)]),
  )
  if (n) {
    flat(x0, x1, y0, Y0, d.top, CAP)
    m.face([q(X1, Y0, d.roof), q(X0, Y0, d.roof), q(X0, Y0, d.top), q(X1, Y0, d.top)], CAP)
  }
  if (s) {
    flat(x0, x1, Y1, y1, d.top, CAP)
    m.face([q(X0, Y1, d.roof), q(X1, Y1, d.roof), q(X1, Y1, d.top), q(X0, Y1, d.top)], CAP)
  }
  if (e) {
    flat(x0, X0, Y0, Y1, d.top, CAP)
    m.face([q(X0, Y0, d.roof), q(X0, Y1, d.roof), q(X0, Y1, d.top), q(X0, Y0, d.top)], CAP)
  }
  if (w) {
    flat(X1, x1, Y0, Y1, d.top, CAP)
    m.face([q(X1, Y1, d.roof), q(X1, Y0, d.roof), q(X1, Y0, d.top), q(X1, Y1, d.top)], CAP)
  }
}
/** A plain box from corner to corner. */
export function crate(
  m: Mesh,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
  p: Paint,
  lid: Paint = p,
  bottom = false,
) {
  north(y0).panel(m, x0, z0, x1, z1, 0, p)
  south(y1).panel(m, -x1, z0, -x0, z1, 0, p)
  west(x1).panel(m, y0, z0, y1, z1, 0, p)
  east(x0).panel(m, -y1, z0, -y0, z1, 0, p)
  m.face(
    [
      [x0, y0, z1],
      [x1, y0, z1],
      [x1, y1, z1],
      [x0, y1, z1],
    ],
    lid,
  )
  if (bottom)
    m.face(
      [
        [x0, y1, z0],
        [x1, y1, z0],
        [x1, y0, z0],
        [x0, y0, z0],
      ],
      p,
    )
}
