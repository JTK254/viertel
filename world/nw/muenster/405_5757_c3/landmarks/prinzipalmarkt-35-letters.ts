// Gilded capitals for the name over the arches of Prinzipalmarkt 35: slim letters with small feet, two centimetres before the plaster,
// with the dark edge under every level stroke that the photos show. A letter is a few flat pieces, all for capitals one unit high.
import type { Mesh, Paint, V2 } from '../../../../../kit/mesh.ts'
import { F } from './markt-parts.ts'

/** Middle line of a bent stroke with its width at every point. */
type Stroke = readonly (readonly [x: number, y: number, width: number])[]
type Glyph = { w: number; p: V2[][]; s?: Stroke[] }
const bar = (x0: number, y0: number, x1: number, y1: number): V2[] => [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ],
  /** Upright stroke with a foot and a head. */
  stem = (x: number, w = 0.17): V2[][] => [
    bar(x, 0, x + w, 1),
    bar(x - 0.065, 0, x + w + 0.065, 0.05),
    bar(x - 0.065, 0.95, x + w + 0.065, 1),
  ],
  /** Slanting stroke between the lower edge at x0 and the upper one at x1. */
  slant = (x0: number, x1: number, w: number): V2[] => [
    [x0, 0],
    [x0 + w, 0],
    [x1 + w, 1],
    [x1, 1],
  ],
  ROUND: Stroke = [
    [0.7, 0.75, 0.05],
    [0.61, 0.9, 0.09],
    [0.45, 0.965, 0.075],
    [0.25, 0.9, 0.12],
    [0.13, 0.72, 0.16],
    [0.1, 0.5, 0.175],
    [0.13, 0.28, 0.16],
    [0.25, 0.1, 0.12],
    [0.46, 0.035, 0.075],
  ],
  GLYPHS: Record<string, Glyph> = {
    C: { w: 0.76, p: [bar(0.69, 0.7, 0.735, 1)], s: [[...ROUND, [0.62, 0.09, 0.07], [0.74, 0.22, 0.05]]] },
    E: {
      w: 0.64,
      p: [
        ...stem(0.065).slice(0, 2),
        bar(0, 0.93, 0.58, 1),
        bar(0, 0, 0.6, 0.07),
        bar(0.23, 0.475, 0.46, 0.54),
        [
          [0.44, 0.93],
          [0.545, 0.76],
          [0.585, 0.76],
          [0.58, 0.93],
        ],
        [
          [0.44, 0.07],
          [0.6, 0.07],
          [0.635, 0.26],
          [0.595, 0.26],
        ],
        bar(0.42, 0.42, 0.455, 0.595),
      ],
    },
    G: {
      w: 0.84,
      p: [bar(0.69, 0.7, 0.735, 1), bar(0.59, 0.05, 0.75, 0.42), bar(0.51, 0.39, 0.83, 0.44)],
      s: [[...ROUND, [0.66, 0.09, 0.09]]],
    },
    H: { w: 0.84, p: [...stem(0.065), ...stem(0.605), bar(0.23, 0.475, 0.61, 0.545)] },
    I: { w: 0.3, p: stem(0.065) },
    J: {
      w: 0.36,
      p: [bar(0.13, 0.05, 0.3, 1), bar(0.065, 0.95, 0.365, 1)],
      s: [
        [
          [0.215, 0.06, 0.17],
          [0.195, -0.07, 0.14],
          [0.11, -0.15, 0.09],
          [0, -0.17, 0.05],
        ],
      ],
    },
    L: {
      w: 0.62,
      p: [
        bar(0.065, 0, 0.235, 1),
        bar(0, 0.95, 0.3, 1),
        bar(0, 0, 0.6, 0.07),
        [
          [0.44, 0.07],
          [0.6, 0.07],
          [0.635, 0.28],
          [0.595, 0.28],
        ],
      ],
    },
    N: {
      w: 0.84,
      p: [
        bar(0.1, 0, 0.18, 1),
        bar(0.66, 0, 0.74, 1),
        slant(0.57, 0.1, 0.17),
        bar(0, 0, 0.28, 0.05),
        bar(0, 0.95, 0.24, 1),
        bar(0.56, 0.95, 0.84, 1),
      ],
    },
    R: {
      w: 0.8,
      p: [
        ...stem(0.065),
        [
          [0.55, 0.04],
          [0.73, 0.04],
          [0.48, 0.51],
          [0.35, 0.51],
        ],
        bar(0.5, 0, 0.81, 0.05),
      ],
      s: [
        [
          [0.22, 0.965, 0.07],
          [0.42, 0.955, 0.085],
          [0.55, 0.88, 0.12],
          [0.59, 0.75, 0.16],
          [0.54, 0.6, 0.13],
          [0.41, 0.525, 0.085],
          [0.22, 0.515, 0.07],
        ],
      ],
    },
    S: {
      w: 0.6,
      p: [bar(0.5, 0.7, 0.54, 1), bar(0.03, 0, 0.07, 0.31)],
      s: [
        [
          [0.51, 0.77, 0.05],
          [0.46, 0.91, 0.08],
          [0.33, 0.965, 0.075],
          [0.17, 0.9, 0.12],
          [0.115, 0.76, 0.165],
          [0.2, 0.62, 0.17],
          [0.35, 0.51, 0.18],
          [0.46, 0.4, 0.18],
          [0.51, 0.25, 0.165],
          [0.44, 0.1, 0.12],
          [0.29, 0.035, 0.075],
          [0.13, 0.09, 0.08],
          [0.06, 0.24, 0.05],
        ],
      ],
    },
    U: {
      w: 0.78,
      p: [bar(0.07, 0.3, 0.24, 1), bar(0, 0.95, 0.31, 1), bar(0.54, 0.3, 0.71, 1), bar(0.47, 0.95, 0.78, 1)],
      s: [
        [
          [0.155, 0.31, 0.17],
          [0.175, 0.17, 0.16],
          [0.25, 0.07, 0.12],
          [0.39, 0.03, 0.085],
          [0.53, 0.07, 0.12],
          [0.605, 0.17, 0.16],
          [0.625, 0.31, 0.17],
        ],
      ],
    },
    W: {
      w: 1.06,
      p: [
        slant(0.24, 0.04, 0.17),
        slant(0.29, 0.48, 0.09),
        slant(0.66, 0.46, 0.17),
        slant(0.71, 0.91, 0.09),
        bar(0, 0.95, 0.27, 1),
        bar(0.41, 0.95, 0.69, 1),
        bar(0.84, 0.95, 1.07, 1),
      ],
    },
    Z: {
      w: 0.68,
      p: [
        bar(0.06, 0.93, 0.64, 1),
        bar(0.02, 0, 0.66, 0.07),
        [
          [0.02, 0.07],
          [0.21, 0.07],
          [0.64, 0.93],
          [0.45, 0.93],
        ],
        bar(0.06, 0.74, 0.1, 0.94),
        bar(0.62, 0.06, 0.66, 0.27),
      ],
    },
  },
  GAP = 0.19,
  SPACE = 0.42

export const widthOf = (text: string, h: number) => [...text].reduce((s, c) => s + (c === ' ' ? SPACE : GLYPHS[c].w + GAP), -GAP) * h
/** Pieces of a bent stroke. */
const bent = (l: Stroke): V2[][] => {
  const side = l.map(([x, y, w], i): [V2, V2] => {
    const [a, b] = [l[Math.max(0, i - 1)], l[Math.min(l.length - 1, i + 1)]],
      k = w / 2 / Math.hypot(b[0] - a[0], b[1] - a[1]),
      n: V2 = [(a[1] - b[1]) * k, (b[0] - a[0]) * k]
    return [
      [x + n[0], y + n[1]],
      [x - n[0], y - n[1]],
    ]
  })
  return side.slice(1).map((q, i) => [side[i][1], q[1], q[0], side[i][0]])
}
/** Writes a line on the front: `u` is its middle, `v` the foot of the letters, `h` their height, `d` how far they stand before the plaster. */
export function letters(m: Mesh, text: string, o: { u: number; v: number; h: number; d: number; face: Paint; shade: Paint }) {
  let x = o.u - widthOf(text, o.h) / 2
  for (const c of text) {
    if (c === ' ') {
      x += SPACE * o.h
      continue
    }
    const g = GLYPHS[c]
    for (const l of [...g.p, ...(g.s ?? []).flatMap(bent)]) {
      m.face(
        l.map(q => F.at(x + q[0] * o.h, o.v + q[1] * o.h, o.d)),
        o.face,
      )
      // the edge and the shade of the letter in one: the same piece on the plaster, a little lower
      m.face(
        l.map(q => F.at(x + q[0] * o.h + 0.007, o.v + q[1] * o.h - 0.017, 0.004)),
        o.shade,
      )
    }
    x += (g.w + GAP) * o.h
  }
}
