// Carved ornament of the front of the Dominikanerkirche: hanging bunches of flowers and fruit, and the urns on its corners.
import { lump } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { lathe, random, tube } from '../../../../../kit/shapes.ts'
import { flower, leaf, PALETRIM, plane } from './dominikanerkirche-parts.ts'
import { carve, type Coat } from './dominikanerkirche-shade.ts'

/** Flowers, fruit and leaves tied to a ribbon, hanging from a shell: about 0.5 m wide, `l` long. Origin: top middle, against the wall. */
export function festoon(l: number, seed: number, w = 0.5, P: Paint = PALETRIM): Part {
  const p = new Part(),
    m = p.m,
    r = random(`festoon${seed}`),
    n: V3 = [0, -1, 0],
    down = -Math.PI / 2
  // shell: seven ribs in a fan over a small knot
  for (let i = 0; i < 7; i++) leaf(m, [0, 0, -0.17], n, 0.2 + (i / 6) * 2.74, w * 0.44, 0.13, P, 0.5)
  lump(m, [0, -0.08, -0.2], 0.08, P, 1, 3, 8)
  /** Three lobes that curl away from the wall, like a leaf of acanthus. */
  const spray = (x: number, z: number, a: number, s: number) => {
    for (const [q, k] of [
      [-0.62, 0.72],
      [0.62, 0.72],
      [0, 1],
    ])
      leaf(m, [x, -0.035, z], n, a + q, s * k, s * 0.5, P, 0.55)
  }
  /** Grapes: a cluster that gets narrower downwards. */
  const grapes = (x: number, z: number) => {
    for (const [row, count] of [4, 3, 3, 2, 1].entries())
      for (let i = 0; i < count; i++)
        lump(
          m,
          [x + (i - (count - 1) / 2) * 0.072 + r.range(-0.01, 0.01), -0.085 - (row % 2) * 0.03, z + 0.13 - row * 0.062],
          r.range(0.038, 0.048),
          P,
          1,
          row * 5 + i,
          6,
        )
  }
  /** Rose: open petals outside, a tight bud inside. */
  const rose = (x: number, z: number, s: number) => {
    flower(m, [x, -0.05, z], n, s, 5, P, r() * 6)
    flower(m, [x, -0.05 - s * 0.45, z], n, s * 0.62, 4, P, r() * 6)
    lump(m, [x, -0.05 - s * 0.95, z], s * 0.24, P, 1, 2, 6)
  }
  // the ribbon itself shows between the bunches
  tube(
    m,
    Array.from({ length: Math.round(l * 4) }, (_, i): V3 => [
      Math.sin(i * 1.7) * 0.05,
      -0.03,
      -0.25 - (i / Math.round(l * 4)) * (l - 0.55),
    ]),
    0.045,
    5,
    P,
  )
  let k = seed
  for (let z = -0.5; z > -l + 0.42; k++) {
    const side = k % 2 ? 1 : -1
    // leaves behind, never the same twice
    for (const q of [-1, 1]) {
      spray(q * 0.07, z + r.range(-0.02, 0.1), down + q * r.range(1.15, 1.75), w * r.range(0.36, 0.5))
      if (r() < 0.7) spray(q * 0.06, z - r.range(0.08, 0.16), down + q * r.range(0.35, 0.8), w * r.range(0.34, 0.46))
    }
    const what = k % 4
    if (what === 0) {
      rose(side * 0.03, z, r.range(0.15, 0.17))
      z -= 0.36
    } else if (what === 1) {
      grapes(side * 0.05, z)
      rose(-side * 0.13, z + 0.1, 0.085)
      z -= 0.38
    } else if (what === 2) {
      rose(-0.1, z + 0.04, r.range(0.1, 0.12))
      rose(0.11, z - 0.05, r.range(0.1, 0.12))
      z -= 0.32
    } else {
      // a leaf that rolls forward over two small roses and a pear
      spray(side * 0.04, z + 0.14, down + side * 0.25, 0.3)
      rose(-side * 0.13, z - 0.02, 0.09)
      rose(side * 0.14, z - 0.1, 0.08)
      lump(m, [-side * 0.02, -0.1, z - 0.15], 0.06, P, 1.35, 5, 8)
      z -= 0.36
    }
  }
  // tassel
  for (const a of [-0.4, 0, 0.4]) leaf(m, [a * 0.1, -0.04, -l + 0.36], n, down + a, 0.34, 0.14, P, 0.45)
  lump(m, [0, -0.07, -l + 0.36], 0.065, P, 1, 6, 8)
  carve(m, 0, plane(0), 0.17, 0.52)
  return p
}
/** Urn on the corner pedestals: a wide bowl on a slim foot, its lid carrying a stone flame. */
export function urn(fine: boolean, p: Coat): Part {
  const part = new Part(),
    m = part.m
  lathe(
    m,
    [0, 0, 0],
    fine
      ? [
          [0.24, 0],
          [0.24, 0.07],
          [0.13, 0.12],
          [0.09, 0.2],
          [0.13, 0.26],
          [0.13, 0.29],
          [0.22, 0.35],
          [0.31, 0.48],
          [0.35, 0.64],
          [0.37, 0.76],
          [0.47, 0.82],
          [0.5, 0.86],
          [0.48, 0.91],
          [0.33, 0.95],
          [0.2, 1.0],
          [0.17, 1.06],
          [0.2, 1.1],
          [0.12, 1.15],
          [0.09, 1.2],
          [0.14, 1.27],
          [0.17, 1.38],
          [0.12, 1.5],
          [0, 1.55],
        ]
      : [
          [0.24, 0],
          [0.1, 0.2],
          [0.35, 0.6],
          [0.5, 0.86],
          [0.2, 1.05],
          [0.1, 1.2],
          [0.2, 1.4],
          [0, 1.65],
        ],
    fine ? 20 : 6,
    p,
  )
  if (!fine) return part
  for (let i = 0; i < 12; i++) {
    // lobes on the bowl
    const a = (i / 12) * 6.2832
    lump(m, [Math.cos(a) * 0.235, Math.sin(a) * 0.235, 0.46], 0.082, { ...p, k: 0.92 * (p.k ?? 1) }, 1.5, 7, 6)
  }
  for (const [count, r, z, l, off] of [
    [8, 0.15, 1.3, 0.38, 0],
    [6, 0.09, 1.42, 0.36, 0.4],
  ])
    for (let i = 0; i < count; i++) {
      const a = off + (i / count) * 6.2832,
        n: V3 = [Math.cos(a), Math.sin(a), 0]
      leaf(m, [n[0] * r, n[1] * r, z], n, Math.PI / 2, l, 0.13, p, 0.45)
      leaf(m, [n[0] * r * 0.7, n[1] * r * 0.7, z], [-n[0], -n[1], 0], Math.PI / 2, l, 0.13, p, -0.2)
    }
  return part
}
