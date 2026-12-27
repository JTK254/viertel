// Raised capitals for the names over the arches of Prinzipalmarkt 29 and 30: metal letters a finger thick, with strong stems and thin
// cross strokes, as the houses wear them. A letter is a few strokes; every stroke is a line that may bend and change its width.
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import { mitres } from '../../../../../kit/shapes.ts'
import { F } from './markt-parts.ts'

/** [x, y, width] along the middle of a stroke, for a letter one unit high. */
type Stroke = readonly (readonly [number, number, number])[]
const B = 0.135, // stem
  H = 0.055, // hairline
  stem = (x: number, y0 = 0, y1 = 1, w = B): Stroke => [
    [x, y0, w],
    [x, y1, w],
  ],
  bar = (x0: number, x1: number, y: number, w = H): Stroke => [
    [x0, y, w],
    [x1, y, w],
  ],
  foot = (x: number, y: number, w = 0.3): Stroke => bar(x - w / 2, x + w / 2, y ? 1 - H / 2 : H / 2),
  round = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n: number): Stroke =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180
      return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, H + (B * 1.05 - H) * Math.abs(Math.cos(a)) ** 1.4] as const
    }),
  GLYPHS: Record<string, { w: number; s: Stroke[] }> = {
    A: {
      w: 0.94,
      s: [
        [
          [0.1, 0, 0.06],
          [0.44, 0.97, 0.06],
        ],
        [
          [0.84, 0, B],
          [0.46, 1, B],
        ],
        bar(0.22, 0.72, 0.32),
        foot(0.1, 0, 0.24),
        foot(0.84, 0),
      ],
    },
    D: { w: 0.94, s: [stem(0.17), foot(0.17, 0), foot(0.17, 1), round(0.32, 0.5, 0.52, 0.47, 90, -90, 10)] },
    E: {
      w: 0.7,
      s: [
        stem(0.17),
        bar(0.04, 0.64, 1 - H / 2),
        bar(0.17, 0.52, 0.52),
        bar(0.04, 0.68, H / 2),
        stem(0.63, 0.82, 1, 0.045),
        stem(0.665, 0, 0.21, 0.045),
      ],
    },
    H: { w: 0.98, s: [stem(0.18), stem(0.8), bar(0.18, 0.8, 0.51), foot(0.18, 0), foot(0.18, 1), foot(0.8, 0), foot(0.8, 1)] },
    K: {
      w: 0.94,
      s: [
        stem(0.18),
        foot(0.18, 0),
        foot(0.18, 1),
        [
          [0.24, 0.42, 0.06],
          [0.74, 0.98, 0.06],
        ],
        [
          [0.36, 0.56, B],
          [0.86, 0.01, B],
        ],
        foot(0.72, 1, 0.26),
      ],
    },
    L: { w: 0.7, s: [stem(0.18), foot(0.18, 1), bar(0.04, 0.68, H / 2), stem(0.665, 0, 0.22, 0.045)] },
    M: {
      w: 1.16,
      s: [
        stem(0.15, 0, 1, 0.06),
        stem(0.99),
        [
          [0.15, 1, B],
          [0.55, 0.02, B],
        ],
        [
          [0.55, 0.02, 0.06],
          [0.97, 1, 0.06],
        ],
        foot(0.15, 0, 0.26),
        foot(0.99, 0),
      ],
    },
    N: {
      w: 0.98,
      s: [
        stem(0.16, 0, 1, 0.06),
        stem(0.82, 0, 1, 0.06),
        [
          [0.14, 1, B],
          [0.82, 0, B],
        ],
        foot(0.16, 0, 0.26),
        foot(0.82, 1, 0.26),
      ],
    },
    O: { w: 1.02, s: [round(0.5, 0.5, 0.42, 0.49, 90, 450, 16)] },
    R: {
      w: 0.86,
      s: [
        stem(0.17),
        foot(0.17, 0),
        foot(0.17, 1, 0.24),
        round(0.3, 0.74, 0.32, 0.235, 90, -90, 7),
        bar(0.17, 0.34, 0.505),
        [
          [0.38, 0.5, B],
          [0.8, 0, B],
        ],
      ],
    },
    S: {
      w: 0.68,
      s: [
        [
          [0.56, 0.76, 0.05],
          [0.52, 0.89, 0.055],
          [0.38, 0.965, 0.06],
          [0.2, 0.93, 0.08],
          [0.115, 0.78, 0.115],
          [0.18, 0.62, 0.135],
          [0.36, 0.51, 0.145],
          [0.52, 0.39, 0.14],
          [0.57, 0.24, 0.115],
          [0.48, 0.09, 0.08],
          [0.3, 0.035, 0.06],
          [0.13, 0.1, 0.055],
          [0.08, 0.25, 0.05],
        ],
      ],
    },
    T: { w: 0.88, s: [stem(0.44), foot(0.44, 0), bar(0.05, 0.83, 1 - H / 2), stem(0.065, 0.8, 1, 0.045), stem(0.815, 0.8, 1, 0.045)] },
    U: {
      w: 0.96,
      s: [
        [
          [0.17, 1, B],
          [0.17, 0.34, B],
          [0.24, 0.12, 0.11],
          [0.42, 0.035, 0.065],
          [0.62, 0.08, 0.055],
          [0.77, 0.26, 0.055],
          [0.79, 1, 0.055],
        ],
        foot(0.17, 1),
        foot(0.79, 1, 0.24),
      ],
    },
    '&': {
      w: 0.98,
      s: [
        [
          [0.9, 0.015, B],
          [0.36, 0.62, B],
          [0.29, 0.8, 0.1],
          [0.36, 0.93, 0.06],
          [0.47, 0.965, 0.055],
          [0.58, 0.88, 0.07],
          [0.56, 0.74, 0.08],
          [0.34, 0.54, 0.06],
          [0.14, 0.36, 0.11],
          [0.12, 0.18, 0.13],
          [0.24, 0.05, 0.09],
          [0.42, 0.035, 0.055],
          [0.62, 0.16, 0.05],
          [0.79, 0.46, 0.045],
        ],
      ],
    },
  },
  GAP = 0.13,
  SPACE = 0.42

/** How wide a line gets with letters of height h. */
export const widthOf = (text: string, h: number) =>
  [...text].reduce((s, c) => s + (c === ' ' ? SPACE : (GLYPHS[c]?.w ?? 0.5) + GAP), -GAP) * h
/** Writes capitals on the front: `u` is their middle, `v` their foot, `h` their height, `d` how far they stand out. */
export function letters(m: Mesh, text: string, o: { u: number; v: number; h: number; d: number; from?: number; p: Paint }) {
  const { v, h, d, from = 0, p } = o
  let x = o.u - widthOf(text, h) / 2
  m.paint(p)
  for (const c of text) {
    if (c === ' ') {
      x += SPACE * h
      continue
    }
    const g = GLYPHS[c]
    if (!g) continue
    for (const [k, s] of g.s.entries()) {
      // strokes that cross do not lie in one plane, or they would flicker
      const e = d - k * 0.0012,
        off = mitres(
          s.map((q): V2 => [q[0], q[1]]),
          false,
        ),
        at = (i: number, side: number): V2 => [
          x + (s[i][0] + (off[i][0] * s[i][2] * side) / 2) * h,
          v + (s[i][1] + (off[i][1] * s[i][2] * side) / 2) * h,
        ]
      for (let i = 0; i + 1 < s.length; i++) {
        const [a, b, r, q] = [at(i, 1), at(i + 1, 1), at(i + 1, -1), at(i, -1)] // right of the stroke, then left of it
        m.face([F.at(...a, e), F.at(...b, e), F.at(...r, e), F.at(...q, e)])
        m.face([F.at(...a, from), F.at(...b, from), F.at(...b, e), F.at(...a, e)])
        m.face([F.at(...r, from), F.at(...q, from), F.at(...q, e), F.at(...r, e)])
      }
    }
    x += (g.w + GAP) * h
  }
}
