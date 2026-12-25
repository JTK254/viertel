// What the two gabled houses Grevener Straße 9 and 11 carry on their street fronts: the upper windows, which a recipe cannot
// place because the surveyed wall ends between their sills and heads, the cornices, window frames and the stepped line under
// the roof. Walls, lower windows and roofs are in the recipe. x runs east and y north here; heights count from the pavement.
// Positions were read off the two photos with the camera solved from the surveyed outline.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { Face } from '../../../../../kit/shapes.ts'
import { mould } from '../../../../../kit/classical.ts'

const AT: V2 = [168.9, 131],
  STONE: Paint = { mat: 'stone', tint: '#7b665b' },
  PLAIN: Paint = { mat: 'plaster', tint: '#a0968d' }
const glass = (sashes: number, transom: number, arch: number) => ({
  sashes,
  transom,
  arch,
  sill: 0,
  bars: [1, 1] as [number, number],
  frame: '#dddcd6',
  fw: 0.08,
  deep: 0,
  room: 'home' as const,
})

export default landmark({
  title: 'Gables of Grevener Straße 9 and 11',
  at: [AT[0], AT[1]],
  bearing: 180,
  sources: [
    'https://commons.wikimedia.org/wiki/File:Grevener_Stra%C3%9Fe_09_Wohnhaus_A_IMG_2796.jpg (RoxFuchs, CC BY-SA 4.0)',
    'https://commons.wikimedia.org/wiki/File:Grevener_Stra%C3%9Fe_11_Wohnhaus_A_IMG_2795.jpg (RoxFuchs, CC BY-SA 4.0)',
    'Geobasis NRW: outlines and heights',
  ],
  build({ fine }) {
    const out = new Part(),
      m = out.m
    /** The street front of a house from its left corner, seen from the street. */
    const front = (a: V2, b: V2) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1])
      return { L, f: new Face([a[0] - AT[0], a[1] - AT[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]) }
    }
    /** A frame of stone round an opening of w by h whose sill is at v. */
    const frame = (f: Face, u: number, v: number, w: number, h: number, t: number) => {
      f.block(m, u - w / 2 - t, v, u - w / 2, v + h, 0, 0.07, STONE)
      f.block(m, u + w / 2, v, u + w / 2 + t, v + h, 0, 0.07, STONE)
      f.block(m, u - w / 2 - t, v + h, u + w / 2 + t, v + h + t, 0, 0.07, STONE)
      f.block(m, u - w / 2 - t - 0.1, v - 0.14, u + w / 2 + t + 0.1, v, 0, 0.16, STONE)
    }
    const pane = (f: Face, u: number, v: number, w: number, h: number, sashes: number, transom: number, arch = 0) =>
      out.panes.add(new Face(f.at(u - w / 2, v, 0.025), f.n), 0, 0, w, h, 0, { w, h, ...glass(sashes, transom, arch) }, u / 10)
    /** Small stepped cornice, the plinth moulding, and the line that climbs in steps under the roof. */
    const lines = (f: Face, L: number, cornice: number, eaves: number, ridge: number) => {
      mould(
        m,
        f,
        [
          [-0.04, cornice],
          [L + 0.04, cornice],
        ],
        [
          [0, 0],
          [0.08, 0.05],
          [0.12, 0.18],
          [0.24, 0.26],
          [0.24, 0.34],
          [0, 0.4],
        ],
        STONE,
      )
      mould(
        m,
        f,
        [
          [0, 1.78],
          [L, 1.78],
        ],
        [
          [0, 0],
          [0.09, 0.03],
          [0.09, 0.13],
          [0, 0.2],
        ],
        STONE,
      )
      if (!fine) return
      const up = (u: number, less: number) => eaves + ((ridge - eaves) * u) / (L / 2) - less,
        half: V2[] = [
          [0.72, cornice + 0.4],
          [0.72, up(0.72, 0.55)],
          [2.7, up(2.7, 0.75)],
          [3.02, up(2.7, 0.75)],
          [3.02, up(3.02, 0.5)],
          [L / 2, ridge - 0.72],
        ]
      mould(
        m,
        f,
        [
          ...half,
          ...half
            .slice(0, -1)
            .reverse()
            .map(q => [L - q[0], q[1]] as V2),
        ],
        [
          [0, -0.05],
          [0.05, -0.05],
          [0.05, 0.05],
          [0, 0.05],
        ],
        STONE,
      )
    }
    {
      // no. 11: painted brick, straight caps over the windows
      const { L, f } = front([168.58, 132.11], [169.75, 141.47])
      lines(f, L, 6.12, 7.59, 11.06)
      for (const u of [3.72, 5.68]) {
        pane(f, u, 6.75, 0.95, 1.8, 1, 0)
        frame(f, u, 6.75, 0.95, 1.8, 0.13)
        f.block(m, u - 0.72, 8.82, u + 0.72, 8.95, 0, 0.18, STONE)
      }
      for (const u of [2.03, 7.42]) {
        pane(f, u, 7, 0.42, 0.52, 1, 0)
        frame(f, u, 7, 0.42, 0.52, 0.11)
      }
      for (const u of [1.8, 3.72, 5.9, 7.78]) {
        if (fine) frame(f, u, 2.7, 1.1, 2.25, 0.12)
        f.block(m, u - 0.8, 5.45, u + 0.8, 5.58, 0, 0.2, STONE)
      }
    }
    {
      // no. 9: smooth plaster, round windows above, fluted pilasters between the lower ones
      const { L, f } = front([167.12, 120.28], [168.31, 129.93])
      lines(f, L, 6.12, 7.27, 11.02)
      mould(
        m,
        f,
        [
          [0, 2.42],
          [L, 2.42],
        ],
        [
          [0, 0],
          [0.12, 0.04],
          [0.12, 0.12],
          [0, 0.18],
        ],
        STONE,
      )
      for (const u of [3.89, 5.97]) {
        const w = 0.92,
          r = w / 2 + 0.07,
          v = 6.7,
          spring = 7.98
        pane(f, u, v, w, 1.74, 1, 0.68, w / 2)
        f.block(m, u - w / 2 - 0.15, v, u - w / 2, spring, 0, 0.07, STONE)
        f.block(m, u + w / 2, v, u + w / 2 + 0.15, spring, 0, 0.07, STONE)
        f.block(m, u - w / 2 - 0.27, v - 0.14, u + w / 2 + 0.27, v, 0, 0.16, STONE)
        const n = fine ? 12 : 5
        mould(
          m,
          f,
          Array.from({ length: n + 1 }, (_, i) => [u - Math.cos((i / n) * Math.PI) * r, spring + Math.sin((i / n) * Math.PI) * r] as V2),
          [
            [0, -0.07],
            [0.08, -0.07],
            [0.08, 0.1],
            [0, 0.1],
          ],
          STONE,
        )
      }
      for (const u of [2.27, 7.6]) {
        pane(f, u, 6.95, 0.55, 0.55, 1, 0)
        frame(f, u, 6.95, 0.55, 0.55, 0.11)
      }
      for (const u of [1.72, 3.67, 5.95, 7.95]) if (fine) frame(f, u, 2.65, 1.02, 2.15, 0.12)
      for (const u of [2.7, 4.45, 5.1, 6.98]) {
        f.block(m, u - 0.17, 2.6, u + 0.17, 5.0, 0, 0.1, PLAIN)
        if (fine) for (let i = 0; i < 4; i++) f.block(m, u - 0.14 + i * 0.075, 2.85, u - 0.1 + i * 0.075, 4.8, 0.1, 0.125, STONE)
        f.block(m, u - 0.23, 5.0, u + 0.23, 5.15, 0, 0.17, STONE)
      }
      f.block(m, 2.45, 5.3, 7.22, 5.55, 0, 0.2, STONE)
    }
    return out
  },
})
