// Parts of the Arkaden that come back again and again: the tall window in its shallow stone recess, the shop opening,
// one field of the passage with its beam and its frosted lamp, the hanging board, the railing. Every part is modelled
// with the wall as its plane y = 0, looking to −y. The measures were read off photos with solved cameras.
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { shine } from './markt-laden.ts'
import { F, reveal } from './markt-parts.ts'
import { sheet } from './rothenburg-plan.ts'

/** Pale natural stone, tint measured against the plaster of Rothenburg 3 in the same sun. Thirteen courses of 30.1 cm reach
 *  the first lintel and eighteen the first sill: with this scale the joints of the texture fall on both. */
export const STONE: Paint = { mat: 'dressed', tint: '#c7c1b6', uv: 1.4954 },
  /** The piers of the ground floor are clad with slabs as tall as a door, without courses. */ PIER: Paint = {
    mat: 'stone',
    tint: '#c7c1b6',
  },
  JOINT: Paint = { mat: 'plaster', tint: '#7b766d' },
  /** Hidden faces inside the house that look away from the sun: only such faces throw a shadow, and without them the sun shines in at every edge. */ SHEET: Paint =
    { mat: 'plaster', tint: '#8a857b' },
  /** The smooth slabs inside the recesses and under the lintels. */ SLAB: Paint = { mat: 'stone', tint: '#c4beb2' },
  /** Frames of dark bronze: the edge that catches light, and the deep inside. */ BRONZE: Paint = { mat: 'metal', tint: '#4a4845' },
  INNER: Paint = { mat: 'paint', tint: '#2b2a29' },
  BLACK: Paint = { mat: 'paint', tint: '#292a2b' },
  WHITE: Paint = { mat: 'plaster', tint: '#dedbd3' },
  /** Fields over the shop windows, dark glass with the names on it. */ DARKGLASS: Paint = { mat: 'lacquer', tint: '#30353a' },
  RAIL: Paint = { mat: 'metal', tint: '#6f7375' },
  GLOW: Paint = { mat: 'glow', tint: '#e9ece6', k: 0.62 }
/** A hidden floor inside the house. It looks down to throw a shadow; its twin just above looks up, or the light of the sky would take everything below it for open air. */
export function hidden(m: Mesh, ring: V2[], z: number) {
  m.face(flat(ring, z).reverse(), SHEET)
  m.face(flat(ring, z + 0.05), SHEET)
}
/** The game takes the light of the sky from a point 1.3 m along the normal. For the narrow sides of a flat recess that point lies in the
 *  wall, and they come out nearly black. So the normals of the upright faces since `from` turn half towards the street (-y). */
function outward(m: Mesh, from: number) {
  for (let i = from; i < m.verts; i++)
    if (Math.abs(m.nor[i * 4]) > 100) {
      m.nor[i * 4] = Math.sign(m.nor[i * 4]) * 64
      m.nor[i * 4 + 1] = -110
    }
}
/** How far everything reaches below the pavement, which slopes. */
export const LOW = -0.35

export const LOOK: WindowLook = {
  w: 1.2,
  h: 3.9,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame: '#2c2b2a',
  fw: 0.05,
  deep: 0.3,
  arch: 0,
  room: 'office',
}

export type Win = { part: Part; w: number; h: number }
/** A window: recess of 10 cm in the wall (`w` wide), in it a box frame of bronze that stands 4 cm before the wall, the glass 30 cm deep.
 *  `panel` is the height of the closed field at its foot. Without `ears` the pale sill beside the frame is left out. */
export function windowPart(
  o: { w: number; h: number; /** Width of the bronze box. */ box?: number; panel?: number; ears?: boolean; seed: number },
  fine: boolean,
): Win {
  const part = new Part(),
    m = part.m,
    { w, h, panel = 0, box: B = 1.22 } = o,
    [a, b] = [-B / 2, B / 2],
    [D, P, G, R] = [0.1, 0.04, 0.3, 0.045]
  if (!fine) {
    part.panes.add(F, a, 0, b, h, 0.03, { ...LOOK, fw: 0.11 }, o.seed)
    return { part, w, h }
  }
  const from = m.verts
  reveal(m, [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], D, SLAB) // prettier-ignore
  outward(m, from)
  F.panel(m, -w / 2, 0, a, h, -D, SLAB)
  F.panel(m, b, 0, w / 2, h, -D, SLAB)
  // the frame: outer sides, front edge, inner sides
  m.paint(BRONZE)
  m.face([F.at(a, 0, -D), F.at(a, 0, P), F.at(a, h, P), F.at(a, h, -D)])
  m.face([F.at(b, 0, P), F.at(b, 0, -D), F.at(b, h, -D), F.at(b, h, P)])
  m.face([F.at(a, 0, -D), F.at(b, 0, -D), F.at(b, 0, P), F.at(a, 0, P)])
  F.panel(m, a, 0, a + R, h, P)
  F.panel(m, b - R, 0, b, h, P)
  F.panel(m, a + R, h - R, b - R, h, P)
  F.panel(m, a + R, 0, b - R, R, P)
  reveal(m, [[a + R, R], [b - R, R], [b - R, h - R], [a + R, h - R]], G, INNER, P) // prettier-ignore
  if (panel) {
    F.panel(m, a + R, R, b - R, panel, -0.09, INNER)
    m.face([F.at(a + R, panel, -0.09), F.at(b - R, panel, -0.09), F.at(b - R, panel, -G), F.at(a + R, panel, -G)])
  }
  part.panes.add(F, a + R, panel || R, b - R, h - R, -G + 0.004, LOOK, o.seed)
  if (o.ears !== false) {
    for (const [c, e] of [[-w / 2 - 0.03, a], [b, w / 2 + 0.03]]) F.block(m, c, -0.012, e, 0.045, -D, 0.03, SLAB) // prettier-ignore
    part.stain('sill', F, -w / 2 - 0.05, -0.75, w / 2 + 0.05, -0.02, 0.35)
  }
  return { part, w, h }
}

/** One side of a pier: a slab up to the height of a door, the joint, and above it two stones (one on a narrow side). A wide wall gets several. */
export function slabs(m: Mesh, f: Face, a: number, b: number, z0: number, z1: number, joint: number, fine = true, p: Paint = PIER) {
  if (!fine) return f.panel(m, a, z0, b, z1, 0, p)
  const e = 0.004,
    row = (n: number, v0: number, v1: number) => {
      for (let i = 0; i < n; i++) {
        const [c, d] = [a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n]
        f.panel(m, i ? c + e : c, v0, i + 1 < n ? d - e : d, v1, 0, p)
        if (i) f.panel(m, c - e, v0, c + e, v1, 0, JOINT)
      }
    },
    n = Math.max(1, Math.round((b - a) / 1.15))
  row(n, z0, joint - e)
  f.panel(m, a, joint - e, b, joint + e, 0, JOINT)
  row(b - a > 0.6 ? Math.max(2, n) : n, joint + e, z1)
}
/** What stands between the openings of a wall. */
export const solids = (L: number, gaps: readonly (readonly [number, number, number])[]): V2[] => {
  const at = [0, ...gaps.flatMap(g => [g[0], g[1]]), L]
  return at.flatMap((_, i) => (i % 2 || at[i + 1] - at[i] < 0.02 ? [] : [[at[i], at[i + 1]] as V2]))
}

/** Where a window sits on a wall: the middle of its lower edge. */
export type Spot = { u: number; v: number; win: Win }
export const holes = (l: Spot[]): V2[][] =>
  l.map(({ u, v, win: { w, h } }) => [
    [u - w / 2, v],
    [u + w / 2, v],
    [u + w / 2, v + h],
    [u - w / 2, v + h],
  ])
/** A wall with its windows. Far away the windows lie on a wall without holes. */
export function facade(out: Part, f: Face, ring: V2[], spots: Spot[], p: Paint, fine: boolean) {
  const at = (l: V2[]) => l.map(q => f.at(q[0], q[1]))
  out.m.face(at(ring), p, fine ? holes(spots).map(at) : [])
  for (const s of spots) out.on(f, s.win.part, s.u, s.v)
}

/** Opening of a shop on the street: reveal of stone, then a black frame with a bar across at the height of a door. `clear` leaves the glass open to a real room. */
export function shopOpening(
  w: number,
  h: number,
  o: {
    deep?: number
    clear?: boolean
    /** Dark glass over the bar, with the name on it. */ dark?: boolean
    /** Pavement, where it is not level with z = 0. */ floor?: number
    seed: number
    name?: string
    fg?: string
  },
  fine: boolean,
): Part {
  const part = new Part(),
    m = part.m,
    D = o.deep ?? 0.3,
    Z = o.floor ?? 0,
    [a, b, T, S] = [-w / 2, w / 2, 2.95 + Z, 0.1 + Z]
  if (!fine) {
    part.panes.add(F, a, LOW, b, h, 0.02, { ...LOOK, w, h, transom: 0.76, fw: 0.08, room: 'shop' }, o.seed)
    return part
  }
  slabs(m, sheet([a, 0], [a, D], 0).f, 0, D, LOW, h, 3 + Z)
  slabs(m, sheet([b, D], [b, 0], 0).f, 0, D, LOW, h, 3 + Z)
  m.face([F.at(a, h, 0), F.at(b, h, 0), F.at(b, h, -D), F.at(a, h, -D)].reverse(), SLAB)
  const bar = (u0: number, v0: number, u1: number, v1: number) => F.block(m, u0, v0, u1, v1, -D - 0.02, -D + 0.07, BLACK)
  bar(a, LOW, a + 0.09, h)
  bar(b - 0.09, LOW, b, h)
  bar(a + 0.09, h - 0.08, b - 0.09, h)
  bar(a + 0.09, T, b - 0.09, T + 0.09)
  bar(a + 0.09, LOW, b - 0.09, S)
  if (o.clear) {
    part.clear.face(
      [F.at(a + 0.09, S, -D + 0.01), F.at(b - 0.09, S, -D + 0.01), F.at(b - 0.09, T, -D + 0.01), F.at(a + 0.09, T, -D + 0.01)],
      'plain',
    )
    if (o.dark) F.panel(m, a + 0.09, T + 0.09, b - 0.09, h - 0.08, -D + 0.01, DARKGLASS)
    else
      part.clear.face(
        [
          F.at(a + 0.09, T + 0.09, -D + 0.01),
          F.at(b - 0.09, T + 0.09, -D + 0.01),
          F.at(b - 0.09, h - 0.08, -D + 0.01),
          F.at(a + 0.09, h - 0.08, -D + 0.01),
        ],
        'plain',
      )
  } else {
    part.panes.add(F, a + 0.09, S, b - 0.09, T, -D + 0.01, { ...LOOK, w, h: T, fw: 0.01, room: 'shop' }, o.seed)
    F.panel(m, a + 0.09, T + 0.09, b - 0.09, h - 0.08, -D + 0.01, DARKGLASS)
  }
  if (o.name)
    part.signs.push({
      text: o.name,
      at: F.at(0, (T + h) / 2 + 0.02, -D + 0.03),
      bearing: 180,
      w: Math.min(w - 0.6, o.name.length * 0.24),
      h: 0.34,
      kind: 'letters',
      fg: o.fg ?? '#d9d6cc',
    })
  return part
}

/** One field of the ceiling: x from 0 to `w`, y from `y0` to `y1`, seen from below. A beam at its left edge, a flat coffer and the lamp in it: a box of frosted glass under a black grid. */
export function ceilingField(w: number, y0: number, y1: number, top: number, lamp: boolean, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    B = 0.625,
    drop = 0.17,
    down = (x0: number, a: number, x1: number, b: number, z: number, paint?: Paint) => m.face([[x0, a, z], [x0, b, z], [x1, b, z], [x1, a, z]], paint) // prettier-ignore
  if (!fine) return p
  down(0, y0, B, y1, top - drop, WHITE)
  m.face([[0, y1, top - drop], [0, y0, top - drop], [0, y0, top], [0, y1, top]]) // prettier-ignore
  m.face([[B, y0, top - drop], [B, y1, top - drop], [B, y1, top], [B, y0, top]]) // prettier-ignore
  down(B, y0, w, y1, top)
  // the line that runs round the field
  const line: Paint = { mat: 'plaster', tint: '#a9a69e' },
    [a, b, c, d, t] = [B + 0.3, y0 + 0.44, w - 0.3, y1 - 0.44, 0.025]
  down(a, b, c, b + t, top - 0.006, line)
  down(a, d - t, c, d, top - 0.006)
  down(a, b + t, a + t, d - t, top - 0.006)
  down(c - t, b + t, c, d - t, top - 0.006)
  // lit by the lamps and by the pavement: in the photos the ceiling is brighter than the piers, and nothing else lights it here
  shine(p, 0, 0.8)
  if (!lamp) return p
  const [x, y, s, r, z] = [(B + w) / 2, (y0 + y1) / 2, 0.83, 0.73, top - 0.21]
  box(m, [x, y, z + 0.006], 2 * s, 2 * r, 0.12, 0, GLOW)
  down(x - s, y - r, x + s, y + r, z + 0.006)
  for (const k of [-1, 0, 1]) {
    down(x + k * (s - 0.018) - 0.02, y - r, x + k * (s - 0.018) + 0.02, y + r, z, BLACK)
    down(x - s, y + k * (r - 0.018) - 0.02, x + s, y + k * (r - 0.018) + 0.02, z - 0.003)
  }
  // the black edge round its top, on which it hangs a hand below the ceiling
  box(m, [x, y, z + 0.126], 2 * s + 0.02, 2 * r + 0.02, 0.035, 0, BLACK)
  return p
}

/** Board across a passage on two rods from the beam at `top`: a white field in a black frame, the name on both sides. */
export function board(out: Part, text: string, x: number, y: number, top: number, fg: string, fine: boolean) {
  if (!fine) return
  const [w, h] = [1.54, 0.385],
    z = top - 0.55 - h
  box(out.m, [x, y, z], 0.07, w, h, 0, BLACK, true)
  for (const s of [-1, 1]) {
    const f = new Face([x + s * 0.036, y, z], [s, 0, 0])
    f.panel(out.m, -w / 2 + 0.035, 0.035, w / 2 - 0.035, h - 0.035, 0.002, { mat: 'glow', tint: '#e6e5df', k: 0.5 })
    out.signs.push({
      text,
      at: f.at(0, h / 2, 0.01),
      bearing: s > 0 ? 90 : 270,
      w: Math.min(w - 0.24, text.length * 0.16),
      h: 0.2,
      kind: 'letters',
      fg,
    })
    tube(out.m, [[x, y + s * 0.385, z + h], [x, y + s * 0.385, top]], 0.016, 5, BLACK) // prettier-ignore
  }
}

/** Light railing on a parapet: two rails and a post every `step` metres, along the corners of the roof. */
export function railing(m: Mesh, run: V2[], z: number, step: number) {
  m.paint(RAIL)
  for (let i = 0; i + 1 < run.length; i++) {
    const { f, L } = sheet(run[i], run[i + 1], z)
    for (const v of [0.18, 0.4]) f.block(m, 0, v, L, v + 0.03, -0.03, 0)
    const n = Math.max(1, Math.round(L / step))
    for (let k = 0; k < n + (i + 2 === run.length ? 1 : 0); k++) {
      const u = (L * k) / n
      f.block(m, u - 0.02, -0.02, u + 0.02, 0.4, -0.055, -0.03)
    }
  }
}
export const flat = (l: V2[], z: number): V3[] => l.map(q => [q[0], q[1], z])
