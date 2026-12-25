// The bay on the gable that greets you at the corner of Mühlenstraße and Am Stadtgraben: two storeys of pale panels that hang over the
// ground floor, with a balcony on top.
//
// Read from two KartaView pictures of 5 January 2025, against the gable's surveyed width of 11.0 m and height of 16.9 m: about 0.3 m
// uncertain. Only the bay is built here; the house is the survey's, its windows are in the recipe.
//
// Not a landmark of its own: `am-stadtgraben-47.ts` calls `bay()`, because a block may name only eight.
import type { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { Face, tube } from '../../../../../kit/shapes.ts'

const A = [171.76, 91.06],
  B = [167.42, 80.98],
  G = 55.9,
  PANEL: Paint = { mat: 'plaster', tint: '#c4beb2' },
  RAIL: Paint = { mat: 'paint', tint: '#d3d2cb' },
  STEEL: Paint = { mat: 'metal', tint: '#a4a6a4' }

/** Builds the bay into `out`, whose origin lies at `at` in the block; heights are metres above sea level. */
export function bay(out: Part, at: readonly [number, number], fine: boolean) {
  const m = out.m,
    l = Math.hypot(B[0] - A[0], B[1] - A[1]),
    f = new Face([A[0] - at[0], A[1] - at[1], G], [(B[1] - A[1]) / l, -(B[0] - A[0]) / l, 0]),
    [u0, u1, D, z0, z1] = [0.35, 4.85, 0.95, 2.65, 8.55],
    front = new Face(f.at(0, 0, D), f.n)
  f.block(m, u0, z0, u1, z1, 0, D, PANEL)
  m.face([f.at(u0, z0, 0), f.at(u1, z0, 0), f.at(u1, z0, D), f.at(u0, z0, D)], PANEL)
  if (!fine) return
  const look = {
      w: 2.9,
      h: 1.7,
      sill: 0,
      sashes: 3,
      transom: 0,
      bars: [1, 1] as [number, number],
      frame: '#efeee9',
      fw: 0.08,
      deep: 0,
      arch: 0,
      room: 'home' as const,
    },
    [w0, w1] = [1.45, 4.55]
  for (const [i, z] of [3.4, 6.2].entries()) {
    front.block(m, w0 - 0.07, z - 0.06, w1 + 0.07, z + 1.76, -0.05, 0.03, { mat: 'paint', tint: '#e7e6e0' })
    out.panes.add(front, w0, z, w1, z + 1.7, 0.045, look, 0.3 + i * 0.3)
    const side = new Face(f.at(u1, 0, D), [f.t[0], f.t[1], 0])
    out.panes.add(side, 0.18, z, D - 0.18, z + 1.7, 0.02, { ...look, sashes: 1, w: 0.6 }, 0.7 - i * 0.2)
    if (i) front.block(m, u0 - 0.03, z - 0.95, u1 + 0.03, z - 0.86, -D, 0.03, STEEL)
  }
  // balcony over the bay, with a door in the gable behind it
  f.block(m, u0 - 0.1, z1, u1 + 0.1, z1 + 0.12, 0, D + 0.1, STEEL)
  front.block(m, u0 - 0.1, z1 + 0.12, u1 + 0.1, z1 + 1.1, 0.02, 0.08, RAIL)
  for (const s of [u0 - 0.08, u1 + 0.02]) f.block(m, s, z1 + 0.12, s + 0.06, z1 + 1.1, 0, D + 0.05, RAIL)
  tube(m, [f.at(u0 - 0.1, z1 + 1.14, D + 0.05), f.at(u1 + 0.1, z1 + 1.14, D + 0.05)] as V3[], 0.03, 5, STEEL)
  out.panes.add(f, 1.5, z1 + 0.15, 4.6, z1 + 2.2, 0.03, { ...look, sashes: 3, w: 3.1, h: 2 }, 0.55)
}
