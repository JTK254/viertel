// Broad gilded capitals for the name over the arches of Prinzipalmarkt 30/31: heavy stems, thin cross strokes and small feet, a hand's
// breadth thick, like the letters on the photos of 2014. Every letter is a few flat pieces, each with its front and its edges.
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import { F } from './markt-parts.ts'

/** Pieces of a letter one unit high, counter-clockwise. */
type Piece = readonly V2[]
const S = 0.34, // stem
  WIDE = 1.16, // all letters are drawn out to the sides
  H = 0.085, // hairline
  block = (x0: number, y0: number, x1: number, y1: number): Piece => [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ],
  stem = (x: number, y0 = 0, y1 = 1, w = S) => block(x - w / 2, y0, x + w / 2, y1),
  foot = (x: number, up: 0 | 1, w = 0.5) => block(x - w / 2, up ? 1 - H : 0, x + w / 2, up ? 1 : H),
  /** Between two ellipses [middle x, y, half width, half height], from one angle to another. */
  bow = (o: number[], i: number[], from: number, to: number, n: number): Piece[] =>
    Array.from({ length: n }, (_, k) => {
      const at = (e: number[], j: number): V2 => {
        const a = ((from + ((to - from) * j) / n) * Math.PI) / 180
        return [e[0] + Math.cos(a) * e[2], e[1] + Math.sin(a) * e[3]]
      }
      return [at(o, k), at(o, k + 1), at(i, k + 1), at(i, k)]
    }),
  LETTERS: Record<string, { w: number; p: Piece[] }> = {
    E: {
      w: 1.14,
      p: [
        stem(0.3),
        block(0.06, 1 - H, 1.02, 1),
        block(0.45, 0.47, 0.8, 0.55),
        block(0.73, 0.38, 0.81, 0.64),
        block(0.06, 0, 1.06, H),
        [
          [0.94, 0.7],
          [1.02, 0.7],
          [1.02, 1],
          [0.84, 1],
        ],
        [
          [0.86, 0],
          [1.06, 0],
          [1.11, 0.32],
          [1.03, 0.32],
        ],
      ],
    },
    H: { w: 1.44, p: [stem(0.3), stem(1.14), block(0.45, 0.46, 0.99, 0.545), foot(0.3, 0), foot(0.3, 1), foot(1.14, 0), foot(1.14, 1)] },
    K: {
      w: 1.46,
      p: [
        stem(0.3),
        foot(0.3, 0),
        foot(0.3, 1),
        [
          [0.45, 0.38],
          [0.6, 0.38],
          [1.14, 0.95],
          [1, 0.95],
        ],
        [
          [0.96, 0],
          [1.36, 0],
          [0.8, 0.62],
          [0.56, 0.47],
        ],
        foot(1.06, 1, 0.44),
        foot(1.18, 0, 0.52),
      ],
    },
    L: {
      w: 1.1,
      p: [
        stem(0.3),
        foot(0.3, 1),
        block(0.06, 0, 1.02, H),
        [
          [0.82, 0],
          [1.02, 0],
          [1.07, 0.34],
          [0.99, 0.34],
        ],
      ],
    },
    N: {
      w: 1.42,
      p: [
        stem(0.24, 0, 1, 0.1),
        stem(1.18, 0, 1, 0.1),
        [
          [0.88, 0],
          [1.23, 0],
          [0.47, 1],
          [0.08, 1],
        ],
        foot(0.24, 0, 0.42),
        foot(1.18, 1, 0.42),
      ],
    },
    O: { w: 1.38, p: bow([0.69, 0.5, 0.66, 0.52], [0.69, 0.5, 0.35, 0.44], 0, 360, 16) },
    T: {
      w: 1.24,
      p: [
        stem(0.62),
        block(0.06, 1 - H, 1.18, 1),
        foot(0.62, 0, 0.54),
        [
          [0.06, 0.68],
          [0.14, 0.68],
          [0.28, 1],
          [0.06, 1],
        ],
        [
          [1.1, 0.68],
          [1.18, 0.68],
          [1.18, 1],
          [0.96, 1],
        ],
      ],
    },
    U: {
      w: 1.38,
      p: [
        stem(0.3, 0.36),
        stem(1.13, 0.36, 1, 0.1),
        foot(0.3, 1),
        foot(1.13, 1, 0.42),
        ...bow([0.655, 0.36, 0.525, 0.38], [0.775, 0.36, 0.305, 0.29], 180, 360, 7),
      ],
    },
  },
  GAP = 0.2

/** How wide a word gets with letters of height h. */
export const widthOf = (text: string, h: number) => [...text].reduce((s, c) => s + LETTERS[c].w + GAP, -GAP) * WIDE * h
/** Writes a word on the front: `u` is its middle, `v` its foot, `h` the height of the letters, which reach from `from` to `d` before the wall.
 *  On every photo the wall is dark right under them, so they leave a shade there in the colour `shade`. */
export function word(m: Mesh, text: string, o: { u: number; v: number; h: number; from: number; d: number; p: Paint; shade: Paint }) {
  let x = o.u - widthOf(text, o.h) / 2
  for (const c of text) {
    for (const [j, piece] of LETTERS[c].p.entries()) {
      // pieces that cross do not lie in one plane, or they would flicker
      const d = o.d - (c === 'O' ? 0 : j * 0.0008),
        ring = piece.map((q): V2 => [x + q[0] * WIDE * o.h, o.v + q[1] * o.h])
      m.face(
        ring.map(q => F.at(q[0] + 0.016, q[1] - 0.036, 0.0045)),
        o.shade,
      )
      m.paint(o.p)
      m.face(ring.map(q => F.at(q[0], q[1], d)))
      ring.forEach((q, i) => {
        const e = ring[(i + 1) % ring.length]
        // where two pieces of a bow meet there is no edge
        if (
          LETTERS[c].p.some(
            r => r !== piece && r.some((a, k) => same(a, piece[(i + 1) % piece.length]) && same(r[(k + 1) % r.length], piece[i])),
          )
        )
          return
        m.face([F.at(q[0], q[1], d), F.at(q[0], q[1], o.from), F.at(e[0], e[1], o.from), F.at(e[0], e[1], d)])
      })
    }
    x += (LETTERS[c].w + GAP) * WIDE * o.h
  }
}
const same = (a: V2, b: V2) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 1e-6
