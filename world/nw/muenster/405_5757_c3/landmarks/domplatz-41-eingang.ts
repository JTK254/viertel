// The glass porch of Domplatz 41 and the entrance hall behind it: anthracite frames, a double door with a brass pull,
// a white ceiling with small lamps, walls of pale travertine and at the back squares of mahogany in brass frames.
// Measured on the photo of 2014, straightened; the hall after the photo of the foyer. The lettering is left out.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import type { Face } from '../../../../../kit/shapes.ts'
import { ANTHRACITE, floor, rail, SHEET, STONE } from './domplatz-41-teile.ts'
import { shine } from './markt-laden.ts'
import { F } from './markt-parts.ts'
import { sheet } from './rothenburg-plan.ts'

const BRASS: Paint = { mat: 'metal', tint: '#c3a35c' },
  STEP: Paint = { mat: 'plaster', tint: '#a8a4a0' },
  /** The sheet on the porch is redder than the others. */ COVER: Paint = { mat: 'metal', tint: '#6a504a' }
/** Width and depth of the porch, its floor over the pavement of Domplatz, and the lower edge of its stone. */
const [W, D, Z, TOP] = [3.42, 2.2, 0.3, 3.43]

export function porch(): Part {
  const p = new Part(),
    m = p.m,
    sides = [sheet([0, D], [0, 0], 0), { f: F, L: W }, sheet([W, 0], [W, D], 0)],
    bar = (f: Face, u0: number, v0: number, u1: number, v1: number, d1 = 0, d0 = -0.09) => f.block(m, u0, v0, u1, v1, d0, d1, ANTHRACITE),
    glass = (f: Face, u0: number, v0: number, u1: number, v1: number, d = -0.05) => p.clear.face([f.at(u0, v0, d), f.at(u1, v0, d), f.at(u1, v1, d), f.at(u0, v1, d)], 'plain') // prettier-ignore
  // front: corner posts, side lights, double door with a light above
  for (const [a, b] of [[0, 0.16], [3.26, 3.42]]) bar(F, a, 0.1, b, TOP) // prettier-ignore
  for (const [a, b] of [[0.62, 0.74], [2.68, 2.8]]) bar(F, a, Z, b, 3.32, -0.01) // prettier-ignore
  bar(F, 0.16, 3.32, 3.26, TOP, -0.005)
  bar(F, 0.74, 2.37, 2.68, 2.49, -0.015)
  for (const [a, b] of [[0.16, 0.62], [2.8, 3.26]]) {
    bar(F, a, Z, b, 0.44, -0.015)
    glass(F, a, 0.44, b, 3.32)
  } // prettier-ignore
  glass(F, 0.74, 2.49, 2.68, 3.32)
  for (const a of [0.745, 1.715]) {
    const b = a + 0.96
    for (const [q, r] of [[a, a + 0.1], [b - 0.1, b]]) F.panel(m, q, Z + 0.01, r, 2.37, -0.03, ANTHRACITE) // prettier-ignore
    F.panel(m, a + 0.1, Z + 0.01, b - 0.1, 0.46, -0.03, ANTHRACITE)
    F.panel(m, a + 0.1, 2.26, b - 0.1, 2.37, -0.03, ANTHRACITE)
    glass(F, a + 0.1, 0.46, b - 0.1, 2.26)
  }
  // the pull: a bent bar of brass on the right leaf, and the lock below it
  for (const [a, b, c, e] of [[1.75, 1.455, 1.935, 1.485], [1.905, 1.115, 1.935, 1.455], [1.75, 1.085, 1.935, 1.115]]) F.block(m, a, b, c, e, 0.012, 0.045, BRASS) // prettier-ignore
  F.panel(m, 1.745, 1.17, 1.775, 1.25, -0.022, BRASS)
  // sides
  for (const { f, L } of [sides[0], sides[2]]) {
    const [near, far] = f === sides[0].f ? [L - 0.16, 0] : [0, L - 0.12]
    bar(f, near, 0.1, near + 0.16, TOP)
    bar(f, far, 0.1, far + 0.12, TOP)
    const [a, b] = f === sides[0].f ? [0.12, L - 0.16] : [0.16, L - 0.12]
    bar(f, a, 0.1, b, 0.44)
    bar(f, a, 3.32, b, TOP)
    glass(f, a, 0.44, b, 3.32)
  }
  // stone and sheet on top, as on the house
  for (const { f, L } of sides) {
    const over: V2 = f === F ? [0.026, 0.026] : f === sides[0].f ? [0, 0.026] : [0.026, 0]
    m.paint(STONE)
    rail(m, 0, TOP, L, 3.975, -0.1, 0.004, false, true, f)
    m.paint(COVER)
    rail(m, -over[0], 3.975, L + over[1], 4.015, -0.2, 0.03, true, true, f)
  }
  m.face([[0.1, 0.1, 3.98], [W - 0.1, 0.1, 3.98], [W - 0.1, D, 3.98], [0.1, D, 3.98]], { mat: 'roof-flat', tint: '#77726a' }) // prettier-ignore
  F.block(m, -0.05, 0.1, W + 0.05, Z, -0.06, 0.32, STEP)
  // what you bump into
  for (const { f, L } of sides) f.panel(p.hit, 0, 0, L, 4, 0)
  return p
}

/** The hall, seen from its door: u to the right from its left wall, `deep` into the house. The porch before it shares floor and ceiling. */
export function hall(w: number, deep: number): Part {
  const p = new Part(),
    m = p.m,
    C = 3.4,
    WOOD: Paint = { mat: 'paint', tint: '#5a2c1a' },
    SQUARE: Paint = { mat: 'paint', tint: '#6d3820' },
    WALL: Paint = { mat: 'stone', tint: '#cdc2ae' },
    front = D - 0.1,
    [a, b] = [0.1, w - 0.1] // the porch is a little narrower
  m.face([F.at(a, Z, 0), F.at(a, Z, front), F.at(b, Z, front), F.at(b, Z, 0)], { mat: 'stone', tint: '#b9b1a3' })
  m.face([F.at(0, Z, -deep), F.at(0, Z, 0), F.at(w, Z, 0), F.at(w, Z, -deep)], { mat: 'stone', tint: '#b9b1a3' })
  m.face([F.at(0, C, -deep), F.at(w, C, -deep), F.at(w, C, front), F.at(0, C, front)], { mat: 'plaster', tint: '#dcd8cf' })
  m.face([F.at(0, Z, 0), F.at(0, Z, -deep), F.at(0, C, -deep), F.at(0, C, 0)], WALL)
  m.face([F.at(w, Z, -deep), F.at(w, Z, 0), F.at(w, C, 0), F.at(w, C, -deep)], WALL)
  F.panel(m, 0, Z, w, C, -deep, WOOD)
  // six by six squares: a raised field each, and round it a line of brass
  const n = 6,
    [sw, sh] = [(w - 0.12) / n, (C - Z - 0.08) / n]
  for (let i = 0; i < n; i++)
    for (let k = 0; k < n; k++) F.panel(m, 0.06 + i * sw + 0.09, Z + 0.04 + k * sh + 0.09, 0.06 + (i + 1) * sw - 0.09, Z + 0.04 + (k + 1) * sh - 0.09, -deep + 0.03, SQUARE) // prettier-ignore
  for (let i = 0; i < n; i++)
    for (const s of [0.045, sw - 0.07]) F.panel(m, 0.06 + i * sw + s, Z + 0.05, 0.06 + i * sw + s + 0.025, C - 0.05, -deep + 0.018, BRASS)
  for (let k = 0; k < n; k++)
    for (const s of [0.045, sh - 0.07])
      F.panel(m, 0.07, Z + 0.04 + k * sh + s, w - 0.07, Z + 0.04 + k * sh + s + 0.025, -deep + 0.02, BRASS)
  shine(p, 0, 0.72) // the real hall is not much brighter than the street in the shade
  // the lamps in the ceiling
  const LAMP: Paint = { mat: 'glow', tint: '#fff1d8' }
  for (const u of [0.75, w - 0.75])
    for (const d of [1.1, -0.9, -2.9, -deep + 0.6]) {
      const c = F.at(u, C - 0.012, d)
      m.face([0, 1, 2, 3, 4, 5].map((k): V3 => [c[0] + Math.cos((k * Math.PI) / 3) * 0.075, c[1] - Math.sin((k * Math.PI) / 3) * 0.075, c[2]]), LAMP) // prettier-ignore
    }
  // hidden skins above, or the sun would shine through the edges
  const ring: V2[] = [[-0.3, -front + 0.1], [w + 0.1, -front + 0.1], [w + 0.1, deep + 0.3], [-0.3, deep + 0.3]] // prettier-ignore
  floor(m, ring, C + 0.1)
  floor(m, ring, C + 0.3)
  m.face(
    [F.at(-0.3, 0, -deep - 0.2), F.at(-0.3, C + 0.4, -deep - 0.2), F.at(w + 0.3, C + 0.4, -deep - 0.2), F.at(w + 0.3, 0, -deep - 0.2)],
    SHEET,
  )
  return p
}
