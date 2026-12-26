// What the wings of the Borromaeum have in common: brick fronts with tall stone frames between banded strips, the string,
// the coved cornice, the steep slate storey with its copper dormers, giant pilasters and scrollwork.
// Domplatz 8 and Domplatz 9 are both put together from these parts.
//
// Measures: the cameras of six free photos were solved together from some 650 readings, with the corners of the survey as fixed
// points. Heights are above the pavement of the main front (60.35 m) and agree between the photos to about 5 cm.
import { mould } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, lathe, random, sweep } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { sheet } from './rothenburg-plan.ts'

export const BRICK: Paint = { mat: 'brick', tint: '#754e46' },
  /** Upright courses, bands and everything that catches the dirt. */ DARK = { mat: 'brick', tint: '#5d403a' } satisfies Paint,
  STONE = { mat: 'stone', tint: '#baa88a' } satisfies Paint,
  /** Lighter sandstone near the street. */ PALE: Paint = { mat: 'dressed', tint: '#bfb298' },
  FOOT: Paint = { mat: 'stone', tint: '#aca389' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#596066' },
  UPPER: Paint = { mat: 'roof-slate', tint: '#71767a' },
  GREEN: Paint = { mat: 'copper', tint: '#86a99a' },
  BROWN: Paint = { mat: 'copper', tint: '#5f574d' },
  LEAD: Paint = { mat: 'metal', tint: '#434a47' },
  /** Weathered metal edge between the two roof slopes. */ RIM: Paint = { mat: 'copper', tint: '#6b6a55' },
  FLAT: Paint = { mat: 'roof-flat', tint: '#8b8983' }
const FRAME = '#e6e5df'

/** Below the lowest ground round the house. */
export const LOW = -1.2,
  /** Top of the string course, of the brick, of the gutter, of the steep slate, and the ridge. */ STRING = 4.2,
  TOP = 13.81,
  EAVE = 14.72,
  BREAK = 17.55,
  RIDGE = 20.9
/** The wall as a sheet of paper for everything that is modelled once and hung up several times. */
export const F = new Face([0, 0, 0], [0, -1, 0])

// ---- small tools -----------------------------------------------------------------------------------------
/** Outline of an opening from its lower left corner, counter-clockwise. `arch` is the rise of a flat arch within the height. */
export function ringOf(u: number, v: number, w: number, h: number, arch = 0, n = 6): V2[] {
  const q: V2[] = [
    [u - w / 2, v],
    [u + w / 2, v],
  ]
  if (!arch) return [...q, [u + w / 2, v + h], [u - w / 2, v + h]]
  const r = (w * w) / 8 / arch + arch / 2,
    a = Math.asin(Math.min(1, w / 2 / r))
  for (let i = 0; i <= n; i++) {
    const t = a - (2 * a * i) / n
    q.push([u + Math.sin(t) * r, v + h - r + Math.cos(t) * r])
  }
  return q
}
/** The cut edges of an opening from `d0` back to `d1`. */
export function cut(m: Mesh, f: Face, ring: readonly V2[], d0: number, d1: number, p?: Paint) {
  if (p) m.paint(p)
  ring.forEach((a, i) => {
    const c = ring[(i + 1) % ring.length]
    m.face([f.at(...a, d0), f.at(...c, d0), f.at(...c, d1), f.at(...a, d1)])
  })
}
/** A length of moulding or a console: `side` is its outline [out of the wall, up] from below; the ends are closed. */
export function solidOf(m: Mesh, f: Face, u0: number, u1: number, side: readonly V2[], p?: Paint, back = 0) {
  if (p) m.paint(p)
  for (let k = 0; k + 1 < side.length; k++) {
    const [a, b] = [side[k], side[k + 1]]
    m.face([f.at(u0, a[1], a[0]), f.at(u1, a[1], a[0]), f.at(u1, b[1], b[0]), f.at(u0, b[1], b[0])])
  }
  const end = (u: number) => [f.at(u, side[0][1], back), ...side.map(q => f.at(u, q[1], q[0])), f.at(u, side[side.length - 1][1], back)]
  m.face(end(u0))
  m.face(end(u1).reverse())
}
/** A flat band along a line on the wall: scrolls, frames, leaves. `edges` 0 leaves its sides out, 1 shows the one that is seen from below, 2 both. */
export function ribbon(
  m: Mesh,
  f: Face,
  line: readonly V2[],
  w: number | ((t: number) => number),
  d0: number,
  d1: number,
  p?: Paint,
  edges = 2,
) {
  if (p) m.paint(p)
  const n = line.length,
    unit = (i: number): V2 => {
      const [a, b] = [line[i], line[i + 1]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
    },
    side = line.map((q, i): [V2, V2] => {
      const [s, t] = [unit(Math.max(0, i - 1)), unit(Math.min(n - 2, i))],
        // mitred, so that a frame keeps its width round the corners
        k = (typeof w === 'number' ? w : w(i / (n - 1))) / 2 / Math.max(0.35, (1 + s[0] * t[0] + s[1] * t[1]) / 2),
        [x, y] = [(-(s[1] + t[1]) / 2) * k, ((s[0] + t[0]) / 2) * k]
      return [
        [q[0] + x, q[1] + y],
        [q[0] - x, q[1] - y],
      ]
    })
  for (let i = 0; i + 1 < n; i++) {
    const [[l0, r0], [l1, r1]] = [side[i], side[i + 1]],
      left = line[i + 1][0] < line[i][0]
    m.face([f.at(...r0, d1), f.at(...r1, d1), f.at(...l1, d1), f.at(...l0, d1)])
    if (edges > 1 || (edges && left)) m.face([f.at(...l0, d1), f.at(...l1, d1), f.at(...l1, d0), f.at(...l0, d0)])
    if (edges > 1 || (edges && !left)) m.face([f.at(...r0, d0), f.at(...r1, d0), f.at(...r1, d1), f.at(...r0, d1)])
  }
}
/** Line of a scroll from its outer end round into its eye; `turn` in radians, counter-clockwise if positive. */
export const scroll = (u: number, v: number, r: number, from: number, turn: number, n = 6): V2[] =>
  Array.from({ length: n + 1 }, (_, i): V2 => {
    const k = r * (1 - (0.82 * i) / n),
      a = from + (turn * i) / n
    return [u + Math.cos(a) * k, v + Math.sin(a) * k]
  })
/** Round or oval slab on the wall. */
export function disc(m: Mesh, f: Face, u: number, v: number, r: number, d0: number, d1: number, p?: Paint, n = 12, tall = 1) {
  if (p) m.paint(p)
  const q = Array.from({ length: n }, (_, i): V2 => [
    u + Math.cos((i / n) * 2 * Math.PI) * r,
    v + Math.sin((i / n) * 2 * Math.PI) * r * tall,
  ])
  m.face(q.map(a => f.at(...a, d1)))
  if (d1 > d0)
    q.forEach((a, i) => {
      const b = q[(i + 1) % n]
      m.face([f.at(...a, d0), f.at(...b, d0), f.at(...b, d1), f.at(...a, d1)])
    })
}
/** Low dome on six corners with rounded light: a leaf or fruit of a carving, a clump of leaves of a climber. */
export function bud(m: Mesh, f: Face, u: number, v: number, a: number, b: number, d0: number, d1: number) {
  const vert = (x: number, y: number, d: number, side: number, out: number) => {
    const p = f.at(u + x * a, v + y * b, d),
      n = [0, 1, 2].map(i => (f.t[i] ?? 0) * x * side + (i === 2 ? y * side : 0) + f.n[i] * out)
    return m.vert(p[0], p[1], p[2], n[0], n[1], n[2], u + x * a, v + y * b)
  }
  const top = vert(0, 0, d1, 0, 1),
    foot = Array.from({ length: 6 }, (_, i) => vert(Math.cos(i * 1.0472), Math.sin(i * 1.0472), d0, 0.86, 0.5))
  foot.forEach((q, i) => m.tri(top, q, foot[(i + 1) % 6]))
}
/** The same line on the other side of the axis. */
export const flip = (l: readonly V2[]): V2[] => l.map((q): V2 => [-q[0], q[1]]).reverse()

export type Glazing = {
  w: number
  h: number
  /** Where the glass lies, out of the wall (negative: set back). */ d: number
  /** Panes across in every light, and panes up below and above the transom. */ cols: number[]
  rows: [number, number?]
  /** Height of the transom as a share. */ split?: number
  arch?: number
  room?: WindowLook['room']
  seed: number
}
/** White sashes with their bars. Below and above the transom are sheets of their own, and so are lights of unequal width. */
export function glass(out: Part, f: Face, u: number, v: number, o: Glazing, fine: boolean) {
  const { w, h, d, cols, rows, arch = 0, split = 0 } = o,
    r = random(`pane${o.seed}`),
    look = (W: number, H: number, sashes: number, bars: [number, number], a: number): WindowLook => ({ w: W, h: H, sill: 0, sashes, transom: 0, bars, frame: FRAME, fw: 0.045, deep: 0.15, arch: a, room: o.room ?? 'home' }) // prettier-ignore
  if (!fine) {
    out.panes.add(f, u - w / 2, v, u + w / 2, v + h, Math.max(d, 0.045), { ...look(w, h, cols.length, [cols[0], rows[0] + (rows[1] ?? 0)], arch), fw: 0.07 }, 0.5) // prettier-ignore
    return
  }
  const all = cols.reduce((a, b) => a + b, 0),
    even = cols.every(c => c === cols[0]),
    band = (v0: number, v1: number, n: number, a: number) => {
      if (even) return out.panes.add(f, u - w / 2, v0, u + w / 2, v1, d, look(w, v1 - v0, cols.length, [cols[0], n], a), r())
      let u0 = u - w / 2
      for (const c of cols) {
        const W = (w * c) / all
        out.panes.add(f, u0, v0, u0 + W, v1, d, look(W, v1 - v0, 1, [c, n], 0), r())
        u0 += W
      }
    }
  if (!split) return band(v, v + h, rows[0], arch)
  band(v, v + h * split, rows[0], 0)
  band(v + h * split, v + h, rows[1] ?? 1, arch)
}

// ---- the steep slate storey ----------------------------------------------------------------------------------
/** Slope of the slate storey, [out of the wall, up]: it flares a little over the gutter. */
export const STEEP: V2[] = [
  [0.52, 14.66],
  [0.26, 15.15],
  [-0.06, 16],
  [-0.55, BREAK],
]
/** Copper dormer under a flat arch, with a scroll at each foot. Origin: the wall line at the pavement. */
export function dormerOf(p: Paint, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    [w, W, D] = [0.86, 0.67, 0.4], // glass, half the front, and how far the front stands out
    [v0, h, foot, spring, crown] = [15.1, 1.35, 14.88, 16.62, 16.84],
    look: Glazing = { w, h, d: D - 0.1, cols: [2, 2], rows: [4], seed: 7 },
    arc = ringOf(0, foot, 2 * W + 0.14, crown + 0.05 - foot, crown - spring, 4).slice(2)
  m.paint(p)
  if (!fine) {
    out.panes.add(F, -W, foot, W, crown, D, { w: 2 * W, h: crown - foot, sill: 0, sashes: 2, transom: 0, bars: [1, 2], frame: typeof p === 'object' && typeof p.tint === 'string' ? p.tint : '#86a99a', fw: 0.22, deep: 0.1, arch: 0.2, room: 'home' }, 0.4) // prettier-ignore
    return out
  }
  const hole = ringOf(0, v0, w, h)
  m.face(ringOf(0, foot, 2 * W, crown - foot, crown - spring, 4).map(q => F.at(...q, D)), p, [hole.map(q => F.at(...q, D))]) // prettier-ignore
  cut(m, F, hole, D, D - 0.1)
  glass(out, F, 0, v0, look, true)
  for (let i = 0; i + 1 < arc.length; i++) {
    const [a, b] = [arc[i], arc[i + 1]],
      [c, e] = [a, b].map((q): V2 => [q[0] * 0.93, q[1] - 0.07])
    m.face([F.at(...a, -0.5), F.at(...b, -0.5), F.at(...b, D + 0.08), F.at(...a, D + 0.08)])
    m.face([F.at(...c, D + 0.08), F.at(...a, D + 0.08), F.at(...b, D + 0.08), F.at(...e, D + 0.08)])
    m.face([F.at(...e, D), F.at(...c, D), F.at(...c, D + 0.08), F.at(...e, D + 0.08)])
  }
  for (const s of [1, -1]) {
    const q: V2[] = [[D, foot], [-0.02, foot], [-0.12, 15.72], [-0.36, spring + 0.06], [D, spring + 0.06]], // prettier-ignore
      l = q.map(c => F.at(s * W, c[1], c[0]))
    m.face(s > 0 ? l : l.reverse())
    const curl: V2[] = [[0.62, 15.76], [0.69, 15.24], [0.56, 15.08]], // prettier-ignore
      brow = [F.at(s * W, spring + 0.05, -0.28), F.at(s * W, spring + 0.05, D + 0.08), F.at(s * (W + 0.07), spring + 0.05, D + 0.08), F.at(s * (W + 0.07), spring + 0.05, -0.28)] // prettier-ignore
    m.face(s > 0 ? brow : brow.reverse())
    ribbon(m, F, s > 0 ? curl : curl.map((c): V2 => [-c[0], c[1]]), 0.07, D, D + 0.05, undefined, 1)
  }
  solidOf(m, F, -W - 0.02, W + 0.02, [[0.36, foot - 0.06], [D + 0.08, foot - 0.05], [D + 0.08, foot + 0.05], [0.36, foot + 0.07]]) // prettier-ignore
  return out
}
/** Eyebrow window on the upper roof: its metal cover runs back into the slates in a point. Origin: middle of its foot, front in y = 0. */
export function lunetteOf(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    // the cover swings out flat on both sides
    brow: V2[] = fine ? [[1.45, 0], [1.08, 0.13], [0.8, 0.42], [0.45, 0.67], [0, 0.76], [-0.45, 0.67], [-0.8, 0.42], [-1.08, 0.13], [-1.45, 0]] : [[1.45, 0], [0.6, 0.6], [-0.6, 0.6], [-1.45, 0]], // prettier-ignore
    tip = F.at(0, 1.75, -1.55)
  m.paint(GREEN)
  brow.slice(1).forEach((b, i) => m.face([F.at(...b, 0.06), F.at(...brow[i], 0.06), tip]))
  out.panes.add(F, -0.78, -0.02, 0.78, 0.5, fine ? -0.08 : 0.02, { w: 1.56, h: 0.52, sill: 0, sashes: 4, transom: 0, bars: [1, 1], frame: FRAME, fw: 0.05, deep: 0.1, arch: 0.5, room: 'dark' }, 0.4) // prettier-ignore
  if (!fine) return out
  const glassy = ringOf(0, -0.02, 1.56, 0.52, 0.5, 6)
  m.face([...brow].map(q => F.at(...q, 0.06)).concat([F.at(-1.45, -0.08, 0.06), F.at(1.45, -0.08, 0.06)]), GREEN, [
    glassy.map(q => F.at(...q, 0.06)),
  ])
  cut(m, F, glassy, 0.06, -0.08)
  return out
}

/** String course with the dark band below it, along the foot line of the walls (outside on the right). */
export function course(out: Part, path: readonly V2[], fine: boolean) {
  const lay = (l: V2[], p: Paint) => sweep(out.m, path, l, 0, p, false, false)
  if (!fine) return lay([[0, 3.95], [0.17, 4.2]], STONE) // prettier-ignore
  lay([[0, 3.52], [0.035, 3.525], [0.035, 3.6], [0, 3.605]], DARK) // prettier-ignore
  lay([[0, 3.96], [0.06, 3.98], [0.1, 4.02], [0.16, 4.05], [0.16, 4.14]], STONE) // prettier-ignore
  lay([[0.16, 4.14], [0.175, 4.15], [0, 4.27]], LEAD) // prettier-ignore
  lay(
    [
      [0, 4.1],
      [0.15, 4.1],
    ],
    STONE,
  ) // hidden, keeps the sun off the brick below
}
/** Cornice, gutter, steep slate and the metal edge above it along the foot line of the walls. A head has its own, measured in photo E:
 *  the cornice runs round the corners, while slates and metal edge follow the line `hips`, lie further back and end 30 cm lower. */
export function runs(out: Part, path: readonly V2[], fine: boolean, hips?: readonly V2[]) {
  const lay = (l: V2[], p: Paint, way = path) => sweep(out.m, way, l, 0, p, false, false)
  if (hips) {
    if (fine) {
      lay([[0, 14.6], [0.85, 14.6]], SLATE) // hidden: the sun would shine through the lip of the cornice
      lay([[0.05, 13.73], [0.07, 14.15], [0.13, 14.18], [0.2, 14.42], [0.52, 14.38], [0.64, 14.52], [0.7, 14.52]], STONE) // prettier-ignore
      lay([[0.66, 14.46], [0.8, 14.46], [0.87, 14.54], [0.87, 14.67], [0.68, 14.67]], LEAD) // prettier-ignore
      lay([[0.68, 14.67], [-0.32, 14.95]], SLATE)
    } else lay([[0, 13.73], [0.87, 14.55], [0.84, 14.67], [-0.3, 14.95]], STONE) // prettier-ignore
    lay(fine ? [[-0.2, 14.78], [-0.36, 15.6], [-0.58, 17.07]] : [[-0.25, 14.8], [-0.6, 17.2]], SLATE, hips) // prettier-ignore
    lay(fine ? [[-0.6, 17.04], [-0.55, 17.05], [-0.42, 17.28], [-0.42, 17.32], [-0.8, 17.37]] : [[-0.5, 17.05], [-0.42, 17.3], [-0.8, 17.37]], RIM, hips) // prettier-ignore
    return
  }
  if (!fine) {
    lay(
      [
        [0, TOP],
        [0.72, 14.6],
      ],
      STONE,
    )
    lay([[0.72, 14.6], [0.66, EAVE], [-0.55, BREAK]], SLATE) // prettier-ignore
    return
  }
  lay([[0.05, TOP], [0.07, 14.28], [0.12, 14.32], [0.17, 14.42], [0.4, 14.52], [0.56, 14.55]], STONE) // prettier-ignore
  lay([[0.56, 14.54], [0.68, 14.54], [0.72, 14.62], [0.72, EAVE], [0.5, EAVE]], LEAD) // prettier-ignore
  lay(STEEP, SLATE)
  lay([[-0.54, 17.33], [-0.5, 17.34], [-0.36, 17.56], [-0.36, 17.6], [-0.66, 17.66]], RIM) // prettier-ignore
}
/** The sun of the game stands behind these houses and shines through every wall that looks towards it. Hidden sheets behind the
 *  fronts in the shade and below the sunny slopes keep it off frames and reveals: only faces that look away from it throw a shadow. */
export function dark(m: Mesh, a: V2, b: V2, top: number, d = 0.55) {
  const { f, L } = sheet(a, b, 0)
  f.panel(m, 0.1, LOW, L - 0.1, top, -d, BRICK)
}
/** One plane of the upper roof, counter-clockwise from above. */
export function slope(m: Mesh, ...l: V3[]) {
  m.face(l, UPPER)
}
/** The hidden underside of a slope in the sun. */
export const under = (m: Mesh, ...l: V3[]) => m.face(l.map((q): V3 => [q[0], q[1], q[2] - 0.35]).reverse(), UPPER)
/** The same as a level sheet from x0, y0 to x1, y1: the roofs let the sun through onto every front that lies in their shade. */
export const lidOf = (m: Mesh, x0: number, y0: number, x1: number, y1: number, z: number) => m.face([[x0, y0, z], [x0, y1, z], [x1, y1, z], [x1, y0, z]], UPPER) // prettier-ignore

export const at = (p: V2, z: number): V3 => [p[0], p[1], z]
/** Foot of the upper roof: the copper edge, set back from the wall. */
export const INNER = 0.62,
  FOOTZ = BREAK + 0.1

// ---- a wing towards the yard ----------------------------------------------------------------------------------
const S = 0.73, // half the width of a stone frame
  E = 0.035 // thickness of its face
/** Windows of one axis: sill, height, height of the transom, panes up, rise of the arch. */
const FLOORS: { v: number; h: number; split: number; rows: [number, number]; arch: number }[] = [
  { v: 4.5, h: 1.91, split: 0.61, rows: [3, 2], arch: 0 },
  { v: 8.12, h: 1.96, split: 0.587, rows: [3, 2], arch: 0.19 },
  { v: 11.57, h: 1.6, split: 0.7, rows: [3, 1], arch: 0 },
]
/** One axis above the string: three windows in one stone frame, the first with a small pediment. Origin: on the axis at the pavement. */
export function axisOf(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    w = 1.06,
    look = (i: number, d: number): Glazing => ({ w, h: FLOORS[i].h, d, cols: [2, 2], rows: FLOORS[i].rows, split: FLOORS[i].split, arch: FLOORS[i].arch, seed: i + 1 }) // prettier-ignore
  if (!fine) {
    F.panel(m, -S, 4.25, S, 13.5, 0.03, STONE)
    FLOORS.forEach((q, i) => glass(out, F, 0, q.v, look(i, 0.05), false))
    return out
  }
  const holes = FLOORS.map(q => ringOf(0, q.v, w, q.h, q.arch, 5))
  m.face(ringOf(0, 4.24, 2 * S, 9.26).map(q => F.at(...q, E)), STONE, holes.map(r => r.map(q => F.at(...q, E)))) // prettier-ignore
  for (const s of [1, -1]) {
    const l = [F.at(s * S, 4.24, E), F.at(s * S, 4.24, 0), F.at(s * S, 13.5, 0), F.at(s * S, 13.5, E)]
    m.face(s > 0 ? l : l.reverse())
  }
  holes.forEach((r, i) => {
    cut(m, F, r, E, -0.2)
    glass(out, F, 0, FLOORS[i].v, look(i, -0.2), true)
  })
  // sill of the second floor and the stepped label below it
  solidOf(m, F, -S - 0.03, S + 0.03, [[E, 8.02], [0.1, 8.04], [0.13, 8.08], [0.13, 8.11], [E, 8.13]], STONE) // prettier-ignore
  F.panel(m, -0.42, 7.88, 0.42, 7.92, E + 0.012, { ...STONE, k: 0.7 })
  // brick panel below the third floor, under a sill of upright bricks
  F.panel(m, -0.55, 10.53, 0.55, 11.44, E + 0.01, BRICK)
  F.block(m, -0.6, 11.42, 0.6, 11.56, E, 0.1, DARK)
  // pediment on two consoles
  solidOf(m, F, -0.92, 0.92, [[E, 6.83], [0.1, 6.86], [0.17, 6.92], [0.2, 6.97], [0.2, 7.02], [E, 7.03]], STONE) // prettier-ignore
  mould(m, F, [[-0.97, 7.03], [0, 7.6], [0.97, 7.03]], [[E, -0.13], [0.12, -0.12], [0.17, -0.06], [0.21, -0.03], [0.21, 0.01]], STONE) // prettier-ignore
  mould(m, F, [[-0.97, 7.03], [0, 7.6], [0.97, 7.03]], [[0.21, 0.01], [E, 0.05]], LEAD) // prettier-ignore
  m.face([F.at(-0.8, 7.02, 0.06), F.at(0.8, 7.02, 0.06), F.at(0, 7.5, 0.06)], STONE)
  for (const s of [-1, 1]) solidOf(m, F, s * 0.625 - 0.095, s * 0.625 + 0.095, [[0.07, 6.37], [0.09, 6.58], [0.16, 6.7], [0.16, 6.84]], undefined, E) // prettier-ignore
  out.stain('sill', F, -0.6, 10.7, 0.6, 11.42, 0.5, E + 0.02)
  out.stain('sill', F, -S, 7.3, S, 8.02, 0.4, E + 0.012)
  return out
}
/** Window of the ground floor, without any frame of stone. Its hole is cut by the wall. */
export const GROUND = { v: 0.9, w: 1.06, h: 2.02 }
export function groundOf(fine: boolean): Part {
  const out = new Part(),
    { v, w, h } = GROUND
  glass(out, F, 0, v, { w, h, d: -0.22, cols: [2, 2], rows: [3, 1], split: 0.73, room: 'office', seed: 9 }, fine)
  if (!fine) return out
  cut(out.m, F, ringOf(0, v, w, h), 0, -0.22, BRICK)
  F.panel(out.m, -w / 2 - 0.12, v + h, w / 2 + 0.12, v + h + 0.33, 0.012, DARK)
  F.block(out.m, -w / 2 - 0.05, v - 0.09, w / 2 + 0.05, v + 0.01, -0.1, 0.05, DARK)
  return out
}
/** Strip between two axes, its brick banded by courses that stand out. */
export function stripOf(half: number, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    d = 0.055
  if (!fine) return out
  F.block(m, -half, 4.24, half, 13.56, 0, d, BRICK)
  for (let i = 0; i < 20; i++) {
    const v = 4.55 + i * 0.452
    m.face([F.at(-half, v, d), F.at(half, v, d), F.at(half, v + 0.075, d + 0.035), F.at(-half, v + 0.075, d + 0.035)], DARK)
  }
  return out
}
/** A whole front from `a` to `b` (outside on the right) with window axes at these distances from `a`. */
export function wing(
  out: Part,
  a: V2,
  b: V2,
  axes: readonly number[],
  fine: boolean,
  o: { dormers?: readonly Paint[]; ground?: readonly number[]; strips?: boolean; plinth?: number } = {},
) {
  // prettier-ignore
  const { f, L } = sheet(a, b, 0),
    m = out.m,
    low = o.ground ?? axes,
    put = (p: Part, u: number) => out.on(f, p, u, 0)
  f.panel(out.hit, 0, LOW, L, EAVE, 0)
  if (!fine) f.panel(m, 0, LOW, L, TOP, 0, BRICK)
  else {
    m.face(ringOf(L / 2, LOW, L, 4.1 - LOW).map(q => f.at(...q)), BRICK, low.map(u => ringOf(u, GROUND.v, GROUND.w, GROUND.h).map(q => f.at(...q)))) // prettier-ignore
    // brick only shows between the stone frames
    const edges = [0, ...axes.flatMap(u => [u - S, u + S]), L]
    for (let i = 0; i < edges.length; i += 2) f.panel(m, edges[i], 4.1, edges[i + 1], 13.62, 0, BRICK)
    for (const u of axes) f.panel(m, u - S, 13.49, u + S, 13.62, 0, BRICK)
    f.panel(m, 0, 13.56, L, TOP + 0.03, 0.055, BRICK)
    m.face([f.at(0, 13.56), f.at(L, 13.56), f.at(L, 13.56, 0.055), f.at(0, 13.56, 0.055)], DARK)
    out.stain('ledge', f, 0.2, 2.9, L - 0.2, 3.96, 0.55)
    out.stain('ledge', f, 0.2, 12.9, L - 0.2, TOP, 0.4, 0.07)
  }
  const [axis, ground] = [axisOf(fine), groundOf(fine)]
  for (const u of axes) put(axis, u)
  if (fine) for (const u of low) put(ground, u) // from afar cars and hedges hide them
  if (fine && (o.strips ?? true)) {
    const strip = stripOf(0.44, fine)
    axes.slice(1).forEach((u, i) => put(strip, (u + axes[i]) / 2))
  }
  if (o.plinth) f.block(m, 0, LOW, L, o.plinth, 0, 0.07, FOOT)
  o.dormers?.forEach((p, i) => put(dormerOf(p, fine), axes[i]))
}
/** Plain wall at the back: rows of windows without any ornament. */
export function plain(
  out: Part,
  a: V2,
  b: V2,
  top: number,
  o: {
    n: number
    rows: readonly (readonly [v: number, w: number, h: number])[]
    p?: Paint
    edge?: number
    flat?: boolean
    /** foot of the wall, when something else stands below it */ from?: number
  },
  near: boolean,
) {
  // prettier-ignore
  const { f, L } = sheet(a, b, 0),
    fine = near && !o.flat,
    e = o.edge ?? L / o.n / 2,
    n = near ? o.n : Math.ceil(o.n / 2),
    at = Array.from({ length: n }, (_, i) => (n > 1 ? e + ((L - 2 * e) * i) / (n - 1) : L / 2)),
    list = at.flatMap(u => o.rows.map(([v, w, h]) => ({ u, v, w, h })))
  const from = o.from ?? LOW
  f.panel(out.hit, 0, from, L, top, 0)
  out.m.face(ringOf(L / 2, from, L, top - from).map(q => f.at(...q)), o.p ?? BRICK, fine ? list.map(q => ringOf(q.u, q.v, q.w, q.h).map(c => f.at(...c))) : []) // prettier-ignore
  list.forEach((q, i) => {
    glass(out, f, q.u, q.v, { w: q.w, h: q.h, d: fine ? -0.16 : 0.03, cols: [2, 2], rows: [3, 1], split: 0.68, seed: 20 + i }, near)
    if (fine) cut(out.m, f, ringOf(q.u, q.v, q.w, q.h), 0, -0.16, o.p ?? BRICK)
  })
}

// ---- giant pilaster --------------------------------------------------------------------------------------------
/** Pilaster over three storeys, seven flutes between two plain strips; its head is a medallion in scrollwork. Origin: on its axis at the pavement. */
export function giant(
  o: { w: number; foot: number; top: number; /** height of the capital */ cap?: number; p?: Paint; d?: number; bare?: boolean },
  fine: boolean,
): Part {
  const out = new Part(),
    m = out.m,
    { w, foot, top } = o,
    [s, thin, d] = [w / 2 + 0.17, 0.05, o.d ?? 0.27],
    x = w / 2
  m.paint(o.p ?? STONE)
  if (!fine) {
    F.panel(m, -x, foot, x, top, d)
    return out
  }
  const lay = (l: V2[], v0: number, v1: number) => {
    for (let i = 0; i + 1 < l.length; i++) {
      const [a, b] = [l[i], l[i + 1]]
      m.face([F.at(a[0], v0, a[1]), F.at(b[0], v0, b[1]), F.at(b[0], v1, b[1]), F.at(a[0], v1, a[1])])
    }
  }
  const k = (o.cap ?? 1.05) / 1.05, // the measures below are those of the capitals at the bay
    neck = top - 1.05 * k,
    pitch = (w - 0.04) / 7,
    flutes = Array.from({ length: 7 }, (_, i): V2[] => {
      const u = -x + 0.02 + pitch * i
      return [[u + pitch * 0.17, d], [u + pitch * 0.32, d - 0.045], [u + pitch * 0.68, d - 0.045], [u + pitch * 0.83, d]] // prettier-ignore
    })
  lay([[-s, 0], [-s, thin], [-x, thin]], foot, top) // prettier-ignore
  lay([[x, thin], [s, thin], [s, 0]], foot, top) // prettier-ignore
  const stone = o.p ?? STONE
  lay([[-x, thin], [-x, d], flutes[0][0]], foot + 0.36, neck) // prettier-ignore
  flutes.forEach((l, i) => {
    m.paint({ ...(typeof stone === 'object' ? stone : { mat: stone }), k: 0.74 })
    lay(l, foot + 0.36, neck)
    m.paint(stone)
    lay([l[3], flutes[i + 1]?.[0] ?? [x, d]], foot + 0.36, neck)
  })
  lay([[x, d], [x, thin]], foot + 0.36, neck) // prettier-ignore
  lay(
    [
      [-x, thin],
      [-x, d - 0.02],
      [x, d - 0.02],
      [x, thin],
    ],
    neck,
    top,
  )
  solidOf(m, F, -x - 0.05, x + 0.05, [[d + 0.05, foot], [d + 0.05, foot + 0.27], [d + 0.02, foot + 0.32], [d, foot + 0.37], [thin, foot + 0.37]], undefined, thin) // prettier-ignore
  if (o.bare) {
    F.block(m, -x - 0.05, top - 0.16, x + 0.05, top, thin, d + 0.07)
    F.block(m, -x - 0.03, neck, x + 0.03, neck + 0.12, thin, d + 0.05)
    return out
  }
  // neck, medallion, scrolls, and the slab above, which rises a little in the middle
  solidOf(m, F, -x - 0.03, x + 0.03, [[d - 0.02, neck], [d + 0.05, neck + 0.03], [d + 0.06, neck + 0.09], [d - 0.02, neck + 0.12]], undefined, thin) // prettier-ignore
  const v = top - 0.47 * k,
    e = d - 0.02
  disc(m, F, 0, v, 0.22, d + 0.05, d + 0.05, undefined, 8)
  ribbon(m, F, Array.from({ length: 9 }, (_, i): V2 => [Math.cos(i * 0.7854) * 0.24, v + Math.sin(i * 0.7854) * 0.24]), 0.07, e, d + 0.08, undefined, 1) // prettier-ignore
  for (const t of [-1, 1]) {
    disc(m, F, t * (x - 0.1), top - 0.33 * k, 0.135 * k, e, d + 0.05, undefined, 8)
    disc(m, F, t * (x - 0.1), top - 0.33 * k, 0.07 * k, d + 0.05, d + 0.09, undefined, 6)
    disc(m, F, t * (x - 0.11), top - 0.8 * k, 0.105 * k, e, d + 0.06, undefined, 7)
  }
  ribbon(m, F, [[-x - 0.05, top - 0.13], [-x * 0.55, top - 0.1], [-x * 0.3, top - 0.03], [x * 0.3, top - 0.03], [x * 0.55, top - 0.1], [x + 0.05, top - 0.13]], 0.09, thin, d + 0.12) // prettier-ignore
  F.block(m, -x - 0.03, top - 0.1, x + 0.03, top, thin, d + 0.06)
  ribbon(m, F, [[0, neck + 0.2], [0, neck - 0.02], [0, neck - 0.17]], t => 0.15 - 0.12 * t, e, d + 0.09) // prettier-ignore
  return out
}

// ---- front of a wing's head -------------------------------------------------------------------------------------
const CLEAR = 0.94 // width of the windows between the pilasters of a head
/** The three windows of one axis between the giant pilasters of a head, each framed in its own way. */
export function headAxis(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    panes = (i: number, d: number): Glazing => ({ w: CLEAR, h: HEAD[i].h, d, cols: [2, 2], rows: FLOORS[i].rows, split: FLOORS[i].split, arch: HEAD[i].arch, seed: 30 + i }) // prettier-ignore
  if (!fine) {
    F.panel(m, -0.66, 4.3, 0.66, 7.9, 0.03, STONE)
    F.panel(m, -0.7, 11.5, 0.7, 13.2, 0.03, STONE)
    HEAD.forEach((q, i) => glass(out, F, 0, q.v, panes(i, 0.05), false))
    return out
  }
  HEAD.forEach((q, i) => {
    cut(m, F, ringOf(0, q.v, CLEAR, q.h, q.arch, 5), i === 1 ? 0 : 0.05, -0.24, i === 1 ? DARK : STONE)
    glass(out, F, 0, q.v, panes(i, -0.24), true)
  })
  // first floor: frame and apron in one, a brick panel with cut corners, two consoles carrying the sill above
  const slab = (u: number, v0: number, v1: number, hole: V2[]) => {
    const r = ringOf(0, v0, 2 * u, v1 - v0)
    m.face(r.map(q => F.at(...q, 0.05)), STONE, [hole.map(q => F.at(...q, 0.05))]) // prettier-ignore
    cut(m, F, [...r].reverse(), 0.05, 0)
  }
  slab(0.66, 4.28, 7.9, ringOf(0, HEAD[0].v, CLEAR, HEAD[0].h))
  m.face([[-0.37, 7.65], [-0.37, 6.95], [-0.29, 6.95], [-0.29, 6.79], [0.29, 6.79], [0.29, 6.95], [0.37, 6.95], [0.37, 7.65]].map(q => F.at(q[0], q[1], 0.062)), BRICK) // prettier-ignore
  solidOf(m, F, -0.63, 0.63, [[0.05, 6.46], [0.1, 6.48], [0.15, 6.54], [0.17, 6.58], [0.14, 6.63], [0.05, 6.64]], STONE) // prettier-ignore
  for (const s of [-1, 1]) solidOf(m, F, s * 0.57 - 0.12, s * 0.57 + 0.12, [[0.05, 7.1], [0.1, 7.12], [0.12, 7.32], [0.2, 7.42], [0.18, 7.58], [0.24, 7.74], [0.24, 7.88]]) // prettier-ignore
  solidOf(m, F, -0.95, 0.95, [[0, 7.86], [0.2, 7.88], [0.26, 7.95], [0.28, 8.04], [0.28, 8.08], [0, 8.11]]) // prettier-ignore
  // second floor: half pilasters, a brick arch and its keystone
  const [q] = [HEAD[1]],
    [i0, i1] = [ringOf(0, q.v, CLEAR, q.h, q.arch, 8).slice(2), ringOf(0, q.v, CLEAR + 0.52, q.h + 0.46, q.arch + 0.2, 8).slice(2)]
  for (let i = 0; i < 8; i++) m.face([F.at(...i0[i], 0.012), F.at(...i1[i], 0.012), F.at(...i1[i + 1], 0.012), F.at(...i0[i + 1], 0.012)], { ...DARK, k: i % 2 ? 1 : 1.18 }) // prettier-ignore
  for (const s of [-1, 1]) {
    const c = s * 0.62
    F.block(m, c - 0.1, 8.1, c + 0.1, 9.46, 0, 0.06, STONE)
    F.block(m, c - 0.13, 8.1, c + 0.13, 8.32, 0, 0.09)
    F.block(m, c - 0.12, 9.46, c + 0.12, 9.7, 0, 0.1)
    F.block(m, c - 0.15, 9.7, c + 0.15, 9.94, 0, 0.14)
  }
  const key: V2[] = [[-0.13, 10.02], [0.13, 10.02], [0.17, 10.5], [-0.17, 10.5]] // prettier-ignore
  m.face(key.map(c => F.at(...c, 0.13)))
  cut(m, F, [...key].reverse(), 0.13, 0)
  F.block(m, -0.21, 10.5, 0.21, 10.62, 0, 0.17)
  // third floor
  slab(0.7, 11.5, 13.2, ringOf(0, HEAD[2].v, CLEAR, HEAD[2].h))
  solidOf(m, F, -0.86, 0.86, [[0, 11.34], [0.1, 11.36], [0.16, 11.44], [0.16, 11.52], [0.05, 11.57]]) // prettier-ignore
  out.stain('sill', F, -0.95, 7.0, 0.95, 7.86, 0.4)
  out.stain('sill', F, -0.86, 10.6, 0.86, 11.34, 0.5)
  return out
}
const HEAD = [
  { v: 4.48, h: 1.9, arch: 0 },
  { v: 8.12, h: 1.9, arch: 0.2 },
  { v: 11.58, h: 1.47, arch: 0 },
]
/** Places of the axes and of the giant pilasters left and right of the middle. */
export const HEADAXES = [-3.17, 0, 3.17],
  HEADPIERS = [-4.72, -1.5, 1.5, 4.72]
/** Front of a head: brick between four giant pilasters, three axes. `c` is its middle on the sheet `f`. The corners are not part of it. */
/** `piers` puts other pilasters in place of the four alike, `notch` lets a hood cut into the lower edge of the brick (points from left to right). */
export function headFront(
  out: Part,
  f: Face,
  c: number,
  half: number,
  fine: boolean,
  o: { low?: readonly number[]; bare?: boolean; piers?: readonly (readonly [number, Part])[]; notch?: readonly V2[] } = {},
) {
  const m = out.m,
    [axis, ground, pier] = [headAxis(fine), groundOf(fine), giant({ w: 0.98, foot: STRING, top: 13.57, cap: 1.26, bare: o.bare }, fine)]
  f.panel(out.hit, c - half, LOW, c + half, EAVE, 0)
  if (!fine) f.panel(m, c - half, LOW, c + half, TOP, 0, BRICK)
  else {
    if (o.low) m.face(ringOf(c, LOW, 2 * half, 4.1 - LOW).map(q => f.at(...q)), BRICK, o.low.map(u => ringOf(c + u, GROUND.v, GROUND.w, GROUND.h).map(q => f.at(...q)))) // prettier-ignore
    const field = ringOf(c, 4.1, 2 * half, TOP - 4.08)
    field.splice(1, 0, ...(o.notch ?? []).map((q): V2 => [q[0] + c, q[1]]))
    m.face(field.map(q => f.at(...q)), BRICK, HEADAXES.flatMap(u => HEAD.map(h => ringOf(c + u, h.v, CLEAR, h.h, h.arch, 5).map(q => f.at(...q))))) // prettier-ignore
    // courses under the cornice that step forward between the capitals
    for (const u of HEADAXES) {
      f.block(m, c + u - 1.02, 13.55, c + u + 1.02, 13.76, 0, 0.09, BRICK)
      f.block(m, c + u - 1.02, 13.41, c + u + 1.02, 13.55, 0, 0.045, DARK)
    }
    out.stain('ledge', f, c - half + 0.2, 2.9, c + half - 0.2, 3.96, 0.5)
  }
  for (const u of HEADAXES) out.on(f, axis, c + u, 0)
  for (const [u, p] of o.piers ?? HEADPIERS.map(u => [u, pier] as const)) out.on(f, p, c + u, 0)
  for (const u of o.low ?? []) out.on(f, ground, c + u, 0)
}
/** Lamp beside a door: a glass globe on a black arm. Origin: on the wall. */
export function globe(fine: boolean): Part {
  const out = new Part()
  if (!fine) return out
  F.block(out.m, -0.06, -0.08, 0.06, 0.08, 0, 0.05, { mat: 'paint', tint: '#26282a' })
  F.block(out.m, -0.025, -0.03, 0.025, 0.02, 0.05, 0.2)
  lathe(out.m, [0, -0.18, 0.02], [[0.045, 0], [0.05, 0.07]], 6) // prettier-ignore
  lathe(out.m, [0, -0.18, 0.08], [[0.045, 0], [0.115, 0.06], [0.122, 0.14], [0.07, 0.23], [0.001, 0.25]], 7, { mat: 'glow', tint: '#d9d6c8', k: 0.8 }) // prettier-ignore
  return out
}
/** Points of a rounded corner from the line a → b to the line b → c, with radius r, outside on the right. */
export function rounded(a: V2, b: V2, c: V2, r: number, n = 4): V2[] {
  const unit = (p: V2, q: V2): V2 => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1])
      return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]
    },
    [s, t] = [unit(a, b), unit(b, c)],
    turn = Math.atan2(s[0] * t[1] - s[1] * t[0], s[0] * t[0] + s[1] * t[1]),
    k = r * Math.tan(turn / 2),
    from: V2 = [b[0] - s[0] * k, b[1] - s[1] * k],
    mid: V2 = [from[0] - s[1] * r, from[1] + s[0] * r]
  return Array.from({ length: n + 1 }, (_, i): V2 => {
    const w = (turn * i) / n,
      [x, y] = [s[1] * r, -s[0] * r]
    return [mid[0] + x * Math.cos(w) - y * Math.sin(w), mid[1] + x * Math.sin(w) + y * Math.cos(w)]
  })
}
/** Brick of a rounded corner between two fronts. */
export function bend(out: Part, line: readonly V2[], fine: boolean, plinth = 0) {
  for (let i = 0; i + 1 < line.length; i++) {
    const { f, L } = sheet(line[i], line[i + 1], 0)
    f.panel(out.m, 0, LOW, L, TOP + 0.03, 0, BRICK)
    f.panel(out.hit, 0, LOW, L, EAVE, 0)
  }
  if (plinth && fine) sweep(out.m, line, [[0.07, LOW], [0.07, plinth], [0, plinth + 0.03]], 0, FOOT, false, false) // prettier-ignore
}
