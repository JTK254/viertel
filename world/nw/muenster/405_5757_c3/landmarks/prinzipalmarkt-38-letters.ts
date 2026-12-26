// Raised letters for the name over the arches of Prinzipalmarkt 38: very bold, with slab serifs, a finger's breadth before the wall.
// Only the letters of that name are here. A letter is made of outlines (counter-clockwise) and of strokes with a changing width,
// all for capitals one unit high.
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { mitres } from '../../../../../kit/shapes.ts'
import { F } from './markt-parts.ts'

type Stroke = readonly (readonly [x: number, y: number, width: number])[]
type Glyph = { w: number; p?: V2[][]; hole?: V2[]; s?: Stroke[] }
const oval = (cx: number, cy: number, rx: number, ry: number, from: number, to: number, n: number): V2[] =>
    Array.from({ length: n + 1 }, (_, i): V2 => {
      const a = ((from + ((to - from) * i) / n) * Math.PI) / 180
      return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]
    }),
  dot = (x: number, y: number, r: number, n: number) => oval(x, y, r, r, 0, 360 - 360 / n, n - 1),
  move = (l: readonly V2[], dx: number): V2[] => l.map((q): V2 => [q[0] + dx, q[1]]),
  bar = (x0: number, y0: number, x1: number, y1: number): V2[] => [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ],
  /** Stem with a slab at its foot and half a one at its head, which lies at `v`. */
  stem = (v: number): V2[] => [
    [0, 0],
    [0.43, 0],
    [0.43, 0.08],
    [0.35, 0.08],
    [0.35, v],
    [0, v],
    [0, v - 0.08],
    [0.08, v - 0.08],
    [0.08, 0.08],
    [0, 0.08],
  ],
  /** The next leg of h and m, with the arch that springs from the stem before it. */
  leg: V2[] = [
    [0.47, 0],
    [0.89, 0],
    [0.89, 0.08],
    [0.81, 0.08],
    [0.81, 0.47],
    [0.76, 0.61],
    [0.65, 0.69],
    [0.52, 0.68],
    [0.35, 0.55],
    [0.35, 0.44],
    [0.45, 0.555],
    [0.51, 0.555],
    [0.54, 0.49],
    [0.54, 0.08],
    [0.47, 0.08],
  ],
  S: Glyph = {
    w: 0.77,
    p: [bar(0.655, 0.66, 0.725, 1), bar(0.035, 0, 0.105, 0.35)],
    s: [
      [
        [0.665, 0.7, 0.06],
        [0.62, 0.86, 0.08],
        [0.49, 0.945, 0.1],
        [0.32, 0.925, 0.15],
        [0.21, 0.8, 0.24],
        [0.235, 0.66, 0.27],
        [0.38, 0.54, 0.29],
        [0.52, 0.42, 0.28],
        [0.575, 0.28, 0.27],
        [0.52, 0.13, 0.2],
        [0.38, 0.055, 0.12],
        [0.23, 0.07, 0.09],
        [0.095, 0.3, 0.06],
      ],
    ],
  },
  GLYPHS: Record<string, Glyph> = {
    S,
    c: {
      w: 0.66,
      p: [
        [...oval(0.33, 0.34, 0.33, 0.355, 50, 322, 9), [0.615, 0.19], ...oval(0.39, 0.34, 0.12, 0.27, 305, 75, 6)],
        dot(0.525, 0.515, 0.115, 7),
      ],
    },
    h: { w: 0.9, p: [stem(1), leg] },
    i: { w: 0.44, p: [stem(0.68), dot(0.215, 0.875, 0.14, 8)] },
    k: {
      w: 0.99,
      p: [
        stem(1),
        [
          [0.35, 0.22],
          [0.78, 0.6],
          [0.66, 0.6],
          [0.35, 0.34],
        ],
        bar(0.55, 0.6, 0.92, 0.68),
        [
          [0.44, 0.35],
          [0.62, 0.08],
          [0.94, 0.08],
          [0.61, 0.49],
        ],
        bar(0.53, 0, 0.99, 0.08),
      ],
    },
    m: { w: 1.36, p: [stem(0.68), leg, move(leg, 0.46)] },
    o: { w: 0.68, p: [oval(0.34, 0.34, 0.34, 0.355, 0, 330, 11)], hole: oval(0.34, 0.34, 0.085, 0.27, 0, 315, 7) },
    r: {
      w: 0.71,
      p: [
        stem(0.68),
        [
          [0.35, 0.4],
          [0.44, 0.54],
          [0.53, 0.465],
          [0.65, 0.48],
          [0.7, 0.58],
          [0.63, 0.685],
          [0.5, 0.69],
          [0.35, 0.56],
        ],
      ],
    },
    t: {
      w: 0.55,
      p: [
        [
          [0.1, 0.18],
          [0.14, 0.05],
          [0.24, -0.012],
          [0.38, -0.012],
          [0.51, 0.045],
          [0.54, 0.16],
          [0.48, 0.16],
          [0.43, 0.095],
          [0.37, 0.15],
          [0.37, 0.6],
          [0.52, 0.6],
          [0.52, 0.68],
          [0.37, 0.68],
          [0.37, 0.93],
          [0.3, 0.93],
          [0.2, 0.76],
          [0, 0.68],
          [0, 0.6],
          [0.1, 0.6],
        ],
      ],
    },
    '&': {
      w: 1.02,
      p: [bar(0.74, 0.44, 1.02, 0.51), bar(0.78, 0, 1.02, 0.08)],
      s: [
        [
          [0.86, 0.02, 0.24],
          [0.62, 0.32, 0.27],
          [0.36, 0.66, 0.24],
          [0.33, 0.82, 0.16],
          [0.43, 0.945, 0.09],
          [0.56, 0.93, 0.1],
          [0.62, 0.8, 0.14],
          [0.52, 0.65, 0.1],
          [0.36, 0.55, 0.07],
        ],
        [
          [0.34, 0.56, 0.07],
          [0.17, 0.4, 0.2],
          [0.15, 0.22, 0.27],
          [0.27, 0.06, 0.14],
          [0.46, 0.03, 0.08],
          [0.68, 0.17, 0.07],
          [0.88, 0.46, 0.07],
        ],
      ],
    },
  },
  GAP = 0.05,
  SPACE = 0.34

export const widthOf = (text: string, h: number) => [...text].reduce((s, c) => s + (c === ' ' ? SPACE : GLYPHS[c].w + GAP), -GAP) * h
/** Writes a name on the front: `u` is its middle, `v` the foot of the letters, `h` the height of its capitals; they reach from d0 to d1 before the wall. */
export function letters(
  m: Mesh,
  text: string,
  o: {
    u: number
    v: number
    h: number
    d0: number
    d1: number
    face: Paint
    /** Narrow sides that look to the left or up, and those that look down or to the right, away from the morning sun. */ lit: Paint
    dim: Paint
    /** The shadow on the wall, painted, because the game cannot draw one as fine as this. */ cast: Paint
  },
) {
  const { v, h, d0, d1, face, lit, dim, cast } = o
  let x = o.u - widthOf(text, h) / 2
  const at = (q: V2, d: number) => F.at(x + q[0] * h, v + q[1] * h, d),
    // the sun stands 9° to the left and 37° high: the shadow of what is d before the wall falls 0.16 d to the right and 0.77 d down
    fall = (q: V2): V3 => F.at(x + q[0] * h + d1 * 0.09, v + q[1] * h - d1 * 0.55, 0.004),
    /** The narrow side over a → b. What looks up is never seen from the street and left out. */
    side = (a: V2, b: V2, d: number) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        [right, up] = [(b[1] - a[1]) / l, (a[0] - b[0]) / l]
      if (l > 1e-4 && up < 0.45) m.face([at(a, d), at(a, d0), at(b, d0), at(b, d)], right * 0.6 - up * 0.8 > 0.15 ? dim : lit)
    }
  for (const c of text) {
    if (c === ' ') {
      x += SPACE * h
      continue
    }
    const g = GLYPHS[c]
    let k = 0
    for (const p of g.p ?? []) {
      // parts that overlap do not lie in one plane, or they would flicker
      const d = d1 - k++ * 0.0015,
        hole = k === 1 ? g.hole : undefined
      m.face(
        p.map(q => at(q, d)),
        face,
        hole ? [hole.map(q => at(q, d))] : [],
      )
      m.face(p.map(fall), cast, hole ? [hole.map(fall)] : [])
      p.forEach((q, i) => side(q, p[(i + 1) % p.length], d))
      hole?.forEach((q, i) => side(hole[(i + 1) % hole.length], q, d))
    }
    for (const s of g.s ?? []) {
      const d = d1 - k++ * 0.0015,
        off = mitres(
          s.map((q): V2 => [q[0], q[1]]),
          false,
        ),
        edges = [1, -1].map(e => s.map((q, i): V2 => [q[0] + (off[i][0] * e * q[2]) / 2, q[1] + (off[i][1] * e * q[2]) / 2]))
      for (let i = 0; i + 1 < s.length; i++) {
        const l = [edges[0][i], edges[0][i + 1], edges[1][i + 1], edges[1][i]]
        m.face(
          l.map(q => at(q, d)),
          face,
        )
        m.face(l.map(fall), cast)
      }
      for (let i = 0; i + 1 < s.length; i++) {
        side(edges[0][i], edges[0][i + 1], d)
        side(edges[1][i + 1], edges[1][i], d)
      }
    }
    x += (g.w + GAP) * h
  }
}
