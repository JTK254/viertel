// Schützenstraße 29: one long brick building in four sections with fire walls between them.
//
// Outline: survey, whose roof does not fit. Sections, eaves, ridges and the sunken roof terraces: official surface model at 0.5 m, read
// square to the street, good to 0.2 m; fire walls and roof windows: aerial picture, 0.4 m. The second and the fourth section stand 1.3 m higher
// than the others and have a full roof at the back; the first and the third end at a roof terrace 11.7 m up.
// ASSUMED: every window and door, for no free photo shows this front.
import { wall } from '../../../../../kit/classical.ts'
import { type Landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, prism, tube } from '../../../../../kit/shapes.ts'
import { haus } from './haus.ts'
import { ccw, evenly, facing, pane } from './teile.ts'

const Z = 56.86,
  LOW = -0.9,
  DEEP = 12.2,
  P = (tint: string, mat: 'brick' | 'stone' | 'metal' | 'wood' | 'roof-tile' | 'roof-flat') => ({ mat, tint }) as Paint,
  WALL = P('#5f423c', 'brick'),
  ROOF = P('#6f493c', 'roof-tile'),
  LEDGE = P('#8b8276', 'stone'),
  ZINC = P('#c3c6c5', 'metal'),
  A: V2 = [65.24, 13.02],
  T: V2 = [-0.8245, 0.5659]
/** u metres along the street from the eastern corner, d metres into the block. */
const at = (u: number, d: number): V2 => [A[0] + T[0] * u - T[1] * d, A[1] + T[1] * u + T[0] * d]

type Section = { u0: number; u1: number; ground: number; high: boolean; door: number; step?: number }
function section({ u0, u1, ground, high, door, step = 0 }: Section): Landmark {
  const z = Z + ground,
    slope = high ? 0.73 : 0.75,
    eave = (high ? 11 : 9.6) - ground + slope * step,
    ridge = (high ? 15.4 : 14.15) - ground,
    deep = high ? DEEP - step : 7.9,
    rear = high ? 10.9 - ground : 12.75 - ground,
    L = u1 - u0,
    us = evenly(L, 2.2, 1.25),
    floors = [1.3, 4.2, 7.1].filter(v => !step || v > 7.6 - ground)
  return haus({
    title: 'Schützenstraße 29',
    sources: [],
    z,
    a: at(u0, step),
    b: at(u1, step),
    c: at(u1, step + deep),
    d: at(u0, step + deep),
    eave,
    rear,
    ridge,
    k: (6.05 - step) / deep,
    wall: WALL,
    roof: ROOF,
    base: { paint: P('#7d756a', 'stone'), h: 0.7 },
    rows: step
      ? [{ z: 11, h: 1.35, w: 1, at: [L / 2], sill: LEDGE }]
      : floors.map((v, i) => ({ z: v, h: 1.5, w: 1.05, at: us.filter((_, j) => i > 0 || j !== door), sill: LEDGE })),
    doors: door < 0 ? [] : [{ u: us[door], w: 1.1, h: 2.3, deep: 0.35, reveal: LEDGE, leaf: P('#4a3a30', 'wood') }],
    behind: high ? [1.4, 4.3, 7.2].map(v => ({ z: v, h: 1.45, w: 1.1, at: evenly(L, 2.3, 1.2) })) : [],
    pipes: step ? [] : [L - 0.14],
    metal: P('#6d7173', 'metal'),
    more(out: Part, f: Face, _L: number, fine: boolean) {
      const m = out.m,
        roofAt = (d: number) =>
          d < 6.05 - step
            ? eave + ((ridge - eave) * d) / (6.05 - step)
            : ridge - ((ridge - rear) * (d - 6.05 + step)) / (deep - 6.05 + step)
      if (!high) {
        // the terrace behind the short rear slope, with a low wall round it
        const o = at(u0, step),
          p = (u: number, d: number): V2 => [at(u0 + u, d)[0] - o[0], at(u0 + u, d)[1] - o[1]],
          top = 11.7 - ground,
          inner = step + deep - 0.02,
          strip = (d0: number, d1: number, over = 0) => ccw([p(-over, d0), p(L + over, d0), p(L + over, d1), p(-over, d1)])
        wall(
          out,
          p(L, DEEP),
          p(0, DEEP),
          LOW,
          top,
          WALL,
          evenly(L, 2.3, 1.2).flatMap(u => [1.4, 4.3, 7.2].map(v => pane(fine, 1.1, 1.45)(u, v))),
          fine,
        )
        for (const [u, n] of [
          [0, -1],
          [L, 1],
        ] as const) {
          const side: V3[] = [
            [...p(u, inner), LOW],
            [...p(u, DEEP), LOW],
            [...p(u, DEEP), top],
            [...p(u, inner), top],
          ]
          facing(m, side, [T[0] * n, T[1] * n, 0], WALL)
        }
        m.paint(P('#8a8172', 'roof-flat'))
        m.face(strip(inner, DEEP).map(([x, y]): V3 => [x, y, top]))
        prism(m, strip(DEEP - 0.22, DEEP), top - 0.02, top + 0.75, WALL)
        prism(m, strip(DEEP - 0.26, DEEP + 0.04, 0.03), top + 0.75, top + 0.83, ZINC)
        prism(out.hit, strip(inner, DEEP), LOW, top)
      }
      if (!fine) return
      // coping of the fire wall on the section's western side
      tube(m, [f.at(L, eave + 0.14, 0), f.at(L, ridge + 0.14, -6.05 + step), f.at(L, rear + 0.14, -deep)], 0.13, 5, ZINC)
      if (!step)
        for (const u of [L * 0.32, L * 0.68]) {
          const q = (x: number, d: number): V3 => f.at(u + x, roofAt(d) + 0.09, -d)
          facing(m, [q(-0.42, 3), q(0.42, 3), q(0.42, 3.95), q(-0.42, 3.95)], [0, 0, 1], P('#9aa3a8', 'metal'))
        }
    },
  })
}
export const s29 = [
  section({ u0: 0, u1: 6.7, ground: 0.35, high: false, door: 1 }),
  section({ u0: 6.7, u1: 13.5, ground: 0.2, high: true, door: 1 }),
  section({ u0: 13.5, u1: 20.4, ground: 0.05, high: false, door: 1 }),
  section({ u0: 20.4, u1: 23.72, ground: 0, high: true, door: 0 }),
  section({ u0: 23.72, u1: 26.5, ground: 0, high: true, door: -1, step: 4.3 }),
]
/** The low flat building in the yard behind the western end. */
export const yard29: Landmark = {
  title: 'Schützenstraße 29, yard',
  sources: [],
  at: [36.66, 17.34],
  bearing: 180,
  z: Z,
  build() {
    const out = new Part(),
      ring = ccw(
        (
          [
            [36.66, 17.34],
            [33.24, 10.83],
            [40.43, 7.02],
            [42.75, 11.3],
            [40.12, 12.68],
            [41.21, 14.75],
          ] as V2[]
        ).map(([x, y]): V2 => [x - 36.66, y - 17.34]),
      )
    prism(out.m, ring, -0.9, 3.2, WALL)
    out.m.face(
      ring.map(([x, y]): V3 => [x, y, 3.22]),
      P('#8a8172', 'roof-flat'),
    )
    prism(out.hit, ring, -0.9, 3.2)
    return out
  },
}
