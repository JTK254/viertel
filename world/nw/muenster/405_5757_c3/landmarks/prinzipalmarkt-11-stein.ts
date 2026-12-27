// The wall of Prinzipalmarkt 11: single stones in shades of their own, white lime under the ledges, and the black letters over
// the arcade. The material `dressed` draws the courses and their joints; what is laid here lies exactly on them.
import { COURSES } from '../../../../../kit/materials.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { type Face, random } from '../../../../../kit/shapes.ts'

/** The same paint in another shade: every colour times its own factor. */
export function dye(p: Paint, [r, g, b]: V3, k = 1): Paint {
  if (typeof p !== 'object') return { mat: p, k }
  const c = String(p.tint ?? '#e8e8e8'),
    part = (i: number, f: number) =>
      Math.min(232, Math.max(40, Math.round(parseInt(c.slice(i, i + 2), 16) * f)))
        .toString(16)
        .padStart(2, '0')
  return { ...p, tint: `#${part(1, r)}${part(3, g)}${part(5, b)}`, k: (p.k ?? 1) * k }
}

/** Shades of the stones, read off the photos: up to which share of them, and what they look like beside the wall: pale, grey, yellow, rusty, dark. */
export const SORTS: [number, V3][] = [
    [0.33, [1.05, 1.05, 1.03]],
    [0.56, [0.955, 0.95, 0.93]],
    [0.84, [1.03, 0.985, 0.86]],
    [0.94, [1, 0.93, 0.78]],
    [1, [0.89, 0.865, 0.81]],
  ],
  /** The same right under a ledge, where the rain never washes: brown and black. */
  SOOTY: [number, V3][] = [
    [0.4, [0.88, 0.835, 0.75]],
    [0.72, [0.81, 0.75, 0.64]],
    [1, [0.92, 0.89, 0.82]],
  ]
const REPEAT = 2, // `dressed` at uv 1.35 comes again after two metres
  COURSE = REPEAT / 6,
  THIN = 0.004 // so far they lie before the wall, but behind the frames of the windows
type Box = [u0: number, v0: number, u1: number, v1: number]
/** Lays stones over a part of the wall, on `share` of it, the uppermost `soot` metres in the colours of soot. Openings cut them; `open` tells of openings that are not square. */
export function stones(
  m: Mesh,
  f: Face,
  wall: Paint,
  [u0, v0, u1, v1]: Box,
  share: number,
  soot: number,
  holes: Box[],
  open?: (u: number, v: number) => boolean,
) {
  const r = random(`stein11${u0} ${v0}`)
  for (let j = Math.floor(v0 / COURSE + 1e-6); j * COURSE < v1 - 0.01; j++) {
    const [first, b, c] = COURSES[(((-1 - j) % 6) + 6) % 6],
      cuts = [0, b, c, 1]
    for (let k = Math.floor(u0 / REPEAT + first); (k - first) * REPEAT < u1; k++)
      for (let i = 0; i < 3; i++) {
        const at = (e: number) => (k + e - first) * REPEAT,
          q: Box = [Math.max(u0, at(cuts[i])), Math.max(v0, j * COURSE), Math.min(u1, at(cuts[i + 1])), Math.min(v1, (j + 1) * COURSE)],
          [luck, sort, k0] = [r(), r(), r.range(0.95, 1.06)]
        const dirty = q[1] > v1 - soot && u0 + (u1 - u0) * 0.17 < q[0]
        if (luck > (dirty ? 0.8 : share)) continue
        for (const h of holes) {
          if (q[0] >= h[2] || q[2] <= h[0] || q[1] >= h[3] || q[3] <= h[1]) continue
          if (h[0] - q[0] > q[2] - h[2]) q[2] = h[0]
          else q[0] = h[2]
        }
        if (q[2] - q[0] < 0.1 || q[3] - q[1] < 0.1) continue
        if (open && [0, 0.25, 0.5, 0.75, 1].some(t => open(q[0] + (q[2] - q[0]) * t, q[1]) || open(q[0] + (q[2] - q[0]) * t, q[3])))
          continue
        f.panel(m, ...q, THIN, dye(wall, (dirty ? SOOTY : SORTS).find(s => sort <= s[0])![1], k0))
      }
  }
}

/** White lime that the rain washes out of a ledge and leaves on the wall below it: runs of uneven length from `v` down. They lie behind the streaks of dirt that the game draws there. */
export function runs(m: Mesh, f: Face, v: number, at: readonly number[], long: number) {
  const r = random(`kalk11${v}`)
  for (const u of at)
    for (const side of [0, 1]) {
      const w = r.range(0.03, 0.085) * (side ? 0.6 : 1),
        low = w * r.range(0.35, 0.8),
        x = u + side * r.range(0.07, 0.13),
        h = long * r.range(0.35, 1) * (side ? 0.7 : 1),
        lean = r.range(-0.012, 0.012)
      m.face(
        [
          f.at(x + lean - low, v - h, 0.0095),
          f.at(x + lean + low, v - h * r.range(0.8, 1), 0.0095),
          f.at(x + w, v, 0.0095),
          f.at(x - w, v, 0.0095),
        ],
        { mat: 'plain', tint: r.pick(['#d6ccb6', '#cbc0a9', '#d2c7b0']), k: r.range(0.9, 1.02) },
      )
    }
}

// ---- letters -------------------------------------------------------------------------------------------------------
// Black letter, as over many old doors. Like the pen that wrote it first, every letter is a few upright strokes with pointed
// ends and slanting links between them. One unit is the width of a stroke, small letters are five units high.
type Stem = [x: number, foot: number, head: number]
type Link = [x0: number, y0: number, x1: number, y1: number, high: number]
const FAT = 0.17, // iron letters are fatter than written ones
  TOP: Link = [0.5, 4.75, 2.7, 4.4, 0.75],
  BOTTOM: Link = [0.4, 0.65, 2.6, 0.3, 0.75],
  LETTERS: Record<string, [wide: number, Stem[], Link[]]> = {
    K: [
      5.4,
      [
        [0.5, 0, 7],
        [1.9, 0.6, 6.5],
        [3.7, 0, 3.4],
      ],
      [
        [-0.4, 6.6, 2.5, 7, 0.6],
        [2.6, 4.3, 4.6, 6.5, 1.1],
        [2.6, 4, 4.5, 3.1, 1],
        [-0.3, 0.2, 1.4, 0.5, 0.6],
      ],
    ],
    B: [
      5.6,
      [
        [0.5, 0, 7],
        [1.9, 0.6, 6.4],
        [3.9, 0.4, 3.5],
        [3.7, 3.9, 6.5],
      ],
      [
        [-0.4, 6.7, 2.6, 7.1, 0.6],
        [2.6, 6.6, 4.4, 6.1, 0.8],
        [2.6, 3.9, 4.5, 3.3, 0.8],
        [1.2, 0.35, 4.6, 0.65, 0.7],
      ],
    ],
    a: [
      3.5,
      [
        [2, 0, 4.7],
        [0, 0.2, 2.9],
      ],
      [[0.1, 4.3, 2.6, 4.6, 0.9], [0.5, 2.6, 2.4, 3, 0.55], BOTTOM],
    ],
    e: [
      3.3,
      [
        [0, 0.2, 4.8],
        [2, 2.4, 4.6],
      ],
      [TOP, [0.6, 2.3, 2.7, 2.9, 0.5], [0.4, 0.3, 2.8, 0.85, 0.75]],
    ],
    g: [
      3.6,
      [
        [0, 0.5, 4.8],
        [2, -1.5, 4.9],
      ],
      [TOP, BOTTOM, [0.2, -1.7, 2.5, -1.2, 0.8]],
    ],
    m: [
      6.1,
      [
        [0, 0, 5],
        [2.2, 0, 5],
        [4.4, 0, 5],
      ],
      [
        [0.8, 4, 2.5, 4.75, 0.8],
        [3, 4, 4.7, 4.75, 0.8],
      ],
    ],
    n: [
      3.9,
      [
        [0, 0, 5],
        [2.2, 0, 5],
      ],
      [[0.8, 4, 2.5, 4.75, 0.8]],
    ],
    o: [
      3.7,
      [
        [0, 0.2, 4.8],
        [2.1, 0.2, 4.8],
      ],
      [TOP, BOTTOM],
    ],
    r: [2.9, [[0, 0, 5]], [[0.8, 4, 2.6, 4.7, 1]]],
    t: [
      2.8,
      [[0.6, 0, 6.3]],
      [
        [-0.1, 4.45, 2.3, 4.7, 0.7],
        [1.1, 0.3, 2.4, 0.9, 0.7],
      ],
    ],
    ' ': [2.4, [], []],
  }
/** Writes a word from `u` on, its foot at `v`, with strokes `one` wide, `d` before the wall. */
export function blackletter(m: Mesh, f: Face, word: string, u: number, v: number, one: number, d: number, p: Paint) {
  m.paint(p)
  let x = u
  for (const c of word) {
    const [wide, stems, links] = LETTERS[c],
      at = (l: V2[]) => l.map(q => f.at(x + q[0] * one, v + q[1] * one, d))
    for (const [a, y0, y1] of stems)
      m.face(
        at([
          [a - FAT, y0 + 0.5],
          [a + 0.5, y0],
          [a + 1 + FAT, y0 + 0.5],
          [a + 1 + FAT, y1 - 0.5],
          [a + 0.5, y1],
          [a - FAT, y1 - 0.5],
        ]),
      )
    for (const [x0, y0, x1, y1, h] of links)
      m.face(
        at([
          [x0, y0 - h * 0.6],
          [x1, y1 - h * 0.6],
          [x1, y1 + h * 0.6],
          [x0, y0 + h * 0.6],
        ]),
      )
    x += wide * one
  }
}
