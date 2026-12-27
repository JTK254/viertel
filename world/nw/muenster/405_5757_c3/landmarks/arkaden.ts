// Arkaden (Rothenburg, Königsstraße, Ludgeristraße): shopping arcade of 2004 to 2006, the largest building of the block.
// Pale stone, two rows of tall narrow windows in boxes of dark bronze, a third row standing back behind a terrace,
// long roofs of metal sheets. Along Rothenburg one walks behind square pillars from the great portal to the last house.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { BEND, K0, K1, k, N0, roofs, S0 } from './arkaden-dach.ts'
import { frontK, frontL1, frontL2, frontR, kitOf, range } from './arkaden-front.ts'
import { PLACE, SITE } from './arkaden-plan.ts'
import { corner, portal } from './arkaden-portal.ts'
import { shine } from './markt-laden.ts'
import { site } from './markt-parts.ts'

/** Large slabs of grey granite under the arcades. */
const FLOOR: Paint = { mat: 'stone', tint: '#7e8184' },
  SEAM: Paint = { mat: 'stone', tint: '#5f6164' }
const turn = (a: V2, b: V2) => Math.atan2(b[1] - a[1], b[0] - a[0])
/** Floor behind the line a → b, `D` deep, a finger above the pavement, whose slope it follows: large smooth slabs of granite in the
 *  direction of the front, with joints one hardly sees. `up` is the height over the land of the plan, `rise` lifts the middle where the land bulges. */
function floor(out: Part, a: V2, b: V2, D: number, up = 0.03, rise = 0) {
  const p = new Part(),
    L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [tx, ty] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    n = Math.ceil(L / 3.6),
    rows = 2,
    z = (x: number, d: number) => PLACE.ground(a[0] + tx * x - ty * d, a[1] + ty * x + tx * d) + up + rise * 4 * (d / D) * (1 - d / D),
    at = (i: number, j: number): V3 => [(L * i) / n, (D * j) / rows, z((L * i) / n, (D * j) / rows)],
    /** A place on the floor as it is drawn, a hair higher. */ on = (x: number, d: number): V3 => {
      const u = Math.min(n - 1, Math.floor((x / L) * n)),
        v = Math.min(rows - 1, Math.floor((d / D) * rows)),
        [f, g] = [(x / L) * n - u, (d / D) * rows - v],
        [A, B, C, E] = [at(u, v)[2], at(u + 1, v)[2], at(u + 1, v + 1)[2], at(u, v + 1)[2]]
      return [x, d, (f > g ? A + (B - A) * f + (C - B) * g : A + (C - E) * f + (E - A) * g) + 0.004]
    }
  for (const j of range(rows))
    for (const i of range(n)) {
      // two triangles, as the four corners need not lie in one plane
      p.m.face([at(i, j), at(i + 1, j), at(i + 1, j + 1)], FLOOR)
      p.m.face([at(i, j), at(i + 1, j + 1), at(i, j + 1)], FLOOR)
    }
  // joints: across every 1.8 m, one along the middle
  const e = 0.004,
    m = Math.round(L / 1.8)
  for (const i of range(m).slice(1)) for (const j of range(rows)) p.m.face([on((L * i) / m - e, (D * j) / rows), on((L * i) / m + e, (D * j) / rows), on((L * i) / m + e, (D * (j + 1)) / rows - 0.001), on((L * i) / m - e, (D * (j + 1)) / rows - 0.001)], SEAM) // prettier-ignore
  for (const i of range(n)) p.m.face([on((L * i) / n, D / 2 - e), on((L * (i + 1)) / n - 0.001, D / 2 - e), on((L * (i + 1)) / n - 0.001, D / 2 + e), on((L * i) / n, D / 2 + e)], SEAM) // prettier-ignore
  out.put(p, [a[0], a[1], 0], Math.atan2(ty, tx))
}

export function build(fine: boolean): Part {
  const out = new Part(),
    win = kitOf(fine)
  out.put(frontR(win, fine), [0, 0, 0])
  out.put(frontK(win, fine), [K0[0], K0[1], 0], turn(K0, K1))
  out.put(frontL1(win, fine), [S0[0], S0[1], 0], turn(S0, BEND))
  out.put(frontL2(win, fine), [BEND[0], BEND[1], 0], turn(BEND, N0))
  portal(out, fine)
  corner(out, k, fine)
  roofs(out, win, fine)
  if (fine) {
    floor(out, [0.05, 0.02], [56.8, 0.02], 4.1)
    floor(out, [56.8, 0.02], [63.71, 0.02], 6.3)
    floor(out, [27, 85.3], BEND, 3.9, 0.055, 0.09)
    floor(out, BEND, N0, 3.9, 0.055)
    floor(out, [33.26, 90.09], [26.9, 85.25], 3, 0.055, 0.05)
  }
  // the passage ends at the neighbour's wall, which is plastered in a warm pale yellow; the lamps light it (Muenster-Arkaden-3195)
  const end = new Part()
  end.m.face(([[0.68, 3.83, -0.35], [0.03, 0, -0.35], [0.03, 0, 4.17], [0.68, 3.83, 4.17]] as V3[]).reverse(), { mat: 'plaster', tint: '#ddd0ae' }) // prettier-ignore
  out.put(fine ? shine(end, 0, 0.95) : end, [0, 0, 0])
  return out
}

export default landmark({
  title: 'Arkaden',
  sources: [
    'Geobasis NRW: building models, terrain and aerial picture',
    'https://commons.wikimedia.org/wiki/File:MuensterArkaden72.JPG',
    'https://commons.wikimedia.org/wiki/File:Muenster_Arkaden_3193.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Arkaden_3195.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Arkaden_3196.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Rothenburg_--_2017_--_6860.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Arkaden2Abschn_7180.jpg',
    'https://commons.wikimedia.org/wiki/File:Ludgeristrasse.jpg',
    'https://commons.wikimedia.org/wiki/File:Ludgeristra%C3%9Fe_110_Gesch%C3%A4ftshaus_A_IMG_0913.jpg',
    'https://commons.wikimedia.org/wiki/File:Ludgeristra%C3%9Fe_110_Gesch%C3%A4ftshaus_B_IMG_0911.jpg',
  ],
  ...site(...SITE),
  build: ({ fine }) => build(fine),
})
