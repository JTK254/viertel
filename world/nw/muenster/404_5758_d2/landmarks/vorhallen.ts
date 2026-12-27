// The porches of the two gatehouses at the Neutor: four stout columns, a light entablature and a brick pediment under tiles.
// The houses behind them are in the recipe. Number 1 is measured on a photo (porch 6.9 m wide in the survey), number 2 is its
// twin across the street; how deep its porch is could only be estimated.
import { column } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { V2 } from '../../../../../kit/mesh.ts'
import { box } from '../../../../../kit/shapes.ts'
import { front, paint, ZERO } from './teile.ts'

const STONE = paint('stone', '#c9b993'),
  BRICK = paint('brick', '#84402f'),
  TILE = paint('roof-tile', '#96502f')

export default landmark({
  title: 'Porches of the two gatehouses at the Neutor',
  at: [0, 0],
  bearing: 180,
  z: ZERO,
  sources: [
    'Wikimedia Commons "Neutor 1 Torhaus A IMG 2224" (RoxFuchs, CC BY-SA 4.0)',
    'Mapillary, "Morina", 11 September 2025: number 2',
    'Geobasis NRW: survey, aerial picture',
  ],
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      H = 3.35,
      post = column({ r: 0.27, h: H, p: STONE, cap: 0.34 }, fine)
    // a, b: the wall behind the porch from left to right; deep: to the front of the columns; zf: the pavement before it
    for (const [a, b, deep, zf] of [
      [[131, 9], [125.8, 13.6], 1.75, 61.0],
      [[147.3, 39.7], [152.5, 35.1], 1.3, 61.72],
    ] as [V2, V2, number, number][]) {
      const { f, L } = front(a, b, zf),
        t = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI
      f.block(m, -0.15, -0.6, L + 0.15, 0.06, 0, deep + 0.12, paint('stone', '#9a9284'))
      const turn = (t * Math.PI) / 180,
        mid = f.at(L / 2, -0.6, (deep + 0.12) / 2)
      box(out.hit, mid, L + 0.3, deep + 0.12, 0.66, turn)
      for (const k of [0, 1, 2, 3]) {
        const u = 0.32 + (k * (L - 0.64)) / 3
        const q = f.at(u, 0.06, deep - 0.3)
        out.put(post, q, turn)
        box(out.hit, q, 0.5, 0.5, 3, turn)
      }
      // entablature in two steps, open below
      f.block(m, -0.05, H, L + 0.05, H + 0.32, 0, deep - 0.02, STONE)
      f.block(m, -0.18, H + 0.32, L + 0.18, H + 0.55, 0, deep + 0.12, STONE)
      const v = H + 0.55,
        top = v + 1.45,
        X = 0.3
      m.paint(BRICK)
      m.face([f.at(0.2, v, deep - 0.1), f.at(L - 0.2, v, deep - 0.1), f.at(L / 2, top - 0.2, deep - 0.1)])
      for (const s of [-1, 1]) {
        const e = s < 0 ? -X : L + X,
          foot = (d: number, up: number) => f.at(e, v - 0.06 + up, d),
          peak = (d: number, up: number) => f.at(L / 2, top + up, d),
          face = (...q: ReturnType<typeof foot>[]) => m.face(s < 0 ? q : q.reverse())
        m.paint(STONE)
        face(foot(deep + 0.22, 0), peak(deep + 0.22, -0.22), peak(deep + 0.22, 0.08), foot(deep + 0.22, 0.3))
        face(foot(deep - 0.1, 0), peak(deep - 0.1, -0.22), peak(deep + 0.22, -0.22), foot(deep + 0.22, 0))
        m.paint(TILE)
        // the tiles run on over the house until they meet its roof
        face(foot(deep + 0.24, 0.3), peak(deep + 0.24, 0.08), peak(-2.4, 0.08), foot(-0.4, 0.3))
      }
    }
    return out
  },
})
