// Dormers on houses that the kit raises. It spreads dormers by its own rule and cannot take their number or place; here they sit where the
// aerial picture of 27 February 2026 and the surface model show them, good to about 0.3 m. The recipe leaves these roofs empty.
// ASSUMED: the windows in them.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face } from '../../../../../kit/shapes.ts'
import { type Gaube, gaube } from './haus.ts'
import { facing, local } from './teile.ts'

const RED: Paint = { mat: 'roof-tile', tint: '#8f4a36' },
  TILE: Paint = { mat: 'roof-tile', tint: '#99543c' },
  ZINC: Paint = { mat: 'metal', tint: '#8d9092' },
  PALE: Paint = { mat: 'metal', tint: '#b5b4ae' },
  WHITE: Paint = { mat: 'paint', tint: '#d9d6ce' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#5a5d60' },
  BROWN: Paint = { mat: 'roof-tile', tint: '#75675c' },
  PANEL: Paint = { mat: 'metal', tint: '#4b565d' }
/** Eaves from a to b, seen from the street from left to right; height of the eaves above z; rise of the roof per metre. */
type Roof = { a: V2; b: V2; z: number; eave: number; rise: number; list: Gaube[]; strips?: [number, number, number, number][] }
const spread = (n: number, step: number, w: number): [number, number][] =>
  Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * step, w])
const box = (u: number, w: number): Gaube => ({
    u,
    w,
    d: 0.15,
    z0: 9.95,
    z1: 12.7,
    cheek: WHITE,
    front: WHITE,
    lid: PALE,
    win: spread(2, 1.2, 1.05),
  }),
  shed = (u: number): Gaube => ({ u, w: 2.2, d: 0.5, z0: 10.6, z1: 12.35, rise: 0.4, cheek: RED, lid: TILE, win: spread(2, 0.95, 0.85) })

export const roofs = (title: string, list: Roof[]) =>
  landmark({
    title,
    sources: ['Geobasis NRW: LoD2, DOM and DOP of 27 February 2026, dl-de/zero-2-0'],
    at: [list[0].a[0], list[0].a[1]],
    bearing: 180,
    z: list[0].z,
    build({ fine }) {
      const out = new Part()
      for (const r of list) {
        const [a, b] = local([r.a, r.b], list[0].a),
          l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, (a[0] - b[0]) / l, 0]),
          dz = r.z - list[0].z
        for (const g of r.list) gaube(out, f, { ...g, z0: g.z0 + dz, z1: g.z1 + dz }, r.eave + dz, r.rise, fine)
        // long glazed strips lying on the slope
        for (const [u, w, d0, d1] of r.strips ?? []) {
          const q = (x: number, d: number, up: number): V3 => f.at(x, r.eave + dz + r.rise * d + up, -d)
          facing(out.m, [q(u - w / 2, d0, 0.28), q(u + w / 2, d0, 0.28), q(u + w / 2, d1, 0.28), q(u - w / 2, d1, 0.28)], [0, 0, 1], PANEL)
          facing(out.m, [q(u - w / 2, d0, 0), q(u + w / 2, d0, 0), q(u + w / 2, d0, 0.28), q(u - w / 2, d0, 0.28)], f.n, ZINC)
          for (const [x, n] of [
            [u - w / 2, -1],
            [u + w / 2, 1],
          ] as const)
            facing(out.m, [q(x, d0, 0), q(x, d1, 0), q(x, d1, 0.28), q(x, d0, 0.28)], [f.t[0] * n, f.t[1] * n, 0], ZINC)
          if (fine)
            for (let i = 0; i <= 6; i++) {
              const d = d0 + ((d1 - d0 - 0.06) * i) / 6
              facing(
                out.m,
                [q(u - w / 2, d, 0.31), q(u + w / 2, d, 0.31), q(u + w / 2, d + 0.06, 0.31), q(u - w / 2, d + 0.06, 0.31)],
                [0, 0, 1],
                ZINC,
              )
            }
        }
      }
      return out
    },
  })
/** Dormer with a nearly flat lid of metal: middle, width, depth of its front behind the eaves, foot and top. */
const lid = (u: number, w: number, d: number, z0: number, z1: number, n: number, lid: Paint = ZINC, rise = 0.05): Gaube => ({
  u,
  w,
  d,
  z0,
  z1,
  rise,
  cheek: SLATE,
  front: SLATE,
  lid,
  win: spread(n, (w - 0.3) / n, (w - 0.3) / n - 0.15),
})

export const aegidii = roofs('Dormers of Aegidiistraße 20a, 27, 30, 32 and 63, Schützenstraße 31', [
  { a: [108.4, 177.1], b: [124.8, 197.4], z: 58.08, eave: 9.9, rise: 1.2, list: [3.4, 6.9, 10.55, 14.5, 18.5, 23.1].map(u => box(u, 2.6)) },
  { a: [113.4, 203.3], b: [97.2, 183.6], z: 58.08, eave: 9.9, rise: 1.21, list: [2.4, 5.8, 9.5, 13.7, 17.5, 21.5].map(u => box(u, 2.6)) },
  { a: [34.4, 61.5], b: [25.9, 46.3], z: 56.36, eave: 10.3, rise: 1.145, list: [2.7, 5.55, 8.7, 11.65].map(shed) },
  { a: [35, 41], b: [43.7, 56.5], z: 56.36, eave: 10.3, rise: 1.145, list: [10.3, 13, 16.2].map(shed) },
  { a: [105.9, 152.5], b: [95.5, 140], z: 57.68, eave: 12.9, rise: 0.88, list: [], strips: [2.5, 5.3, 8.2].map(u => [u, 1.5, 0.5, 3.9]) },
  {
    a: [35.2, 41.1],
    b: [52.2, 31.1],
    z: 56.59,
    eave: 9,
    rise: 0.74,
    list: [
      [2.2, 2.9],
      [5.8, 2.9],
      [8.9, 2.2],
      [11.85, 2.9],
      [15, 2.2],
      [18.1, 2.9],
    ].map(([u, w]) => ({ ...lid(u, w, 0.35, 9.1, 10.6, 2, TILE, 0.12), cheek: RED, front: RED })),
  },
  { a: [43, 76.6], b: [35.8, 63.9], z: 56.58, eave: 10.9, rise: 1, list: [7, 13.1].map(u => lid(u, 2.6, 2, 12.7, 15.2, 2)) },
  { a: [48.3, 57.4], b: [55, 69.4], z: 56.58, eave: 10.9, rise: 0.52, list: [3.1, 9.7].map(u => lid(u, 4.7, 3.7, 12.7, 15.2, 3)) },
  {
    a: [55, 69.4],
    b: [57.1, 72.5],
    z: 56.77,
    eave: 10.2,
    rise: 0.62,
    list: [{ ...lid(2.7, 1.6, 1.5, 11, 12.4, 1), rise: 0, hip: true, lid: SLATE }],
  },
  {
    a: [65.5, 80.8],
    b: [68.7, 85.4],
    z: 56.77,
    eave: 10.3,
    rise: 0.64,
    list: [3.5, 8.2].map(u => ({ ...lid(u, 1.6, 1.5, 11.1, 12.5, 1), rise: 0, hip: true, lid: SLATE })),
  },
])
export const gruene = roofs('Dormers of Grüne Gasse 4 and 5, Jungfer-Willemin-Stiege 1 and 2, Krumme Straße 40', [
  {
    a: [143.4, 74.5],
    b: [152.2, 69.2],
    z: 59.01,
    eave: 6.8,
    rise: 1,
    list: [{ u: 4.7, w: 9, d: 0.2, z0: 6.9, z1: 8.95, cheek: ZINC, front: ZINC, lid: PALE, win: spread(6, 1.45, 1.1) }],
  },
  {
    a: [152.2, 69.2],
    b: [157.5, 66.1],
    z: 59.2,
    eave: 7.1,
    rise: 0.91,
    list: [{ ...lid(3.7, 3.4, 0.7, 7.6, 9.2, 2, BROWN, 0.25), cheek: BROWN, front: BROWN }],
  },
  {
    a: [130.4, 32.5],
    b: [136.6, 42.4],
    z: 58.87,
    eave: 8.2,
    rise: 0.95,
    list: [2, 6.15, 9.9, 13.7].map(u => lid(u, 2.2, 0.05, 8.3, 9.8, 2)),
  },
  { a: [118.8, 35.2], b: [128.1, 29.4], z: 58.87, eave: 8.5, rise: 1.31, list: [lid(5.95, 5.6, 0.05, 8.6, 9.95, 4)] },
  {
    a: [138.7, 45.8],
    b: [149.5, 62.8],
    z: 58.95,
    eave: 8.5,
    rise: 0.98,
    list: [
      [3.5, 2.6],
      [7.3, 2.2],
      [10.75, 2.2],
      [14.3, 2.2],
    ].map(([u, w]) => lid(u, w, 0.05, 8.6, 10, 2)),
  },
  {
    a: [219.66, 51.4],
    b: [239.3, 39.6],
    z: 58.43,
    eave: 11.1,
    rise: 0.77,
    list: [2.9, 7.7, 12.3, 16.4, 23.5].map(u => lid(u, 2.7, 2, 12.4, 14.7, 2)),
  },
])
