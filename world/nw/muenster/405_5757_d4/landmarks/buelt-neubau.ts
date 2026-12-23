// Neubrückenstraße 66, the corner of Bült and Voßgasse: the half of an office building that the official survey leaves out.
//
// The survey has the other half (Voßgasse 3) and calls it "construction"; in the aerial picture the walls stand behind
// scaffolding and the top floor is open. THE FRONTS ARE ASSUMED: no photo and no public drawing was found. This half takes
// over the look that the recipe gives to the other one, so that both read as one house.
// Outline and set-back roof storey: OpenStreetMap (five floors and one in the roof), aerial picture, and the old house in
// the surface model. The low building in the yard follows the surface model and goes on at the height the survey has beside it.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { V2 } from '../../../../../kit/mesh.ts'
import { Face } from '../../../../../kit/shapes.ts'
import type { BuildingEdit } from '../../../../../kit/types.ts'
import { houses, level, type House, type Mass } from './alter-steinweg-haus.ts'

const W0: V2 = [-6.23, 206.79], // corner with Neubrückenstraße 68 to 72
  C: V2 = [22.7, 230.2], // corner of Bült and Voßgasse
  L = Math.hypot(C[0] - W0[0], C[1] - W0[1]),
  T: V2 = [(C[0] - W0[0]) / L, (C[1] - W0[1]) / L],
  /** s metres along the front from the neighbour, d metres behind it. */
  Q = (s: number, d: number): V2 => [W0[0] + T[0] * s + T[1] * d, W0[1] + T[1] * s - T[0] * d],
  BACK: V2 = [3.34, 196.22],
  INNER: V2 = [23.45, 212.2],
  SEAM: V2[] = [
    [25.33, 211.13],
    [23.95, 225.8],
    [23.59, 229.67],
  ],
  GROUND = 55.56,
  EAVE = 72.3

// the same look as Voßgasse 3 in recipe.json
const LOOK: BuildingEdit = {
    style: 'uni-modern',
    wall: { mat: 'dressed', tint: '#c6baa0' },
    trim: { mat: 'metal', tint: '#55524e' },
    roof: { mat: 'roof-flat', tint: '#7a766e' },
    floors: 5,
    bay: 2.4,
    win: { w: 1.4, h: 2.2, sill: 0.45, sashes: 1, frame: '#39383a', room: 'office' },
  },
  blind = { rows: [] },
  at = (p: V2, q: V2) => `${((p[0] + q[0]) / 2).toFixed(2)},${((p[1] + q[1]) / 2).toFixed(2)}`

const front: House = {
    id: 'neubrueckenstrasse-66',
    foot: [W0, BACK, INNER, ...SEAM, C],
    roof: [level(EAVE)],
    z: 54.9,
    ground: GROUND,
    nr: '66',
    edit: {
      ...LOOK,
      winGround: { w: 1.8, h: 2.95, sill: 0.12 },
      sides: { [at(C, W0)]: { doors: [{ at: L / 2, kind: 'glass', w: 1.9, h: 3 }] }, [at(W0, BACK)]: blind },
    },
  },
  attic: House = {
    id: 'neubrueckenstrasse-66-roof',
    foot: [Q(3, 2.3), Q(3, 12.2), Q(20.6, 12.2), Q(20.6, 2.3)],
    roof: [level(75.2)],
    z: 71.6,
    ground: 71.95,
    edit: { ...LOOK, wall: { mat: 'metal', tint: '#b9b3a6' }, floors: 1, win: { ...LOOK.win, h: 2.1, sill: 0.3 }, parapet: 0.12 },
  },
  core: House = {
    id: 'neubrueckenstrasse-66-stairs',
    foot: [Q(20.6, 2), Q(20.6, 12.4), Q(27.4, 12.4), Q(27.4, 2)],
    roof: [level(75.8)],
    z: 71.6,
    ground: 71.95,
    edit: { ...LOOK, wall: { mat: 'plaster', tint: '#c9c2b2' }, floors: 1, parapet: 0.12, sides: { [at(Q(27.4, 2), Q(20.6, 2))]: blind } },
  },
  YARD: V2[] = [
    BACK,
    [4.36, 195.09],
    [9.94, 186],
    [11.41, 184.34],
    [15.63, 181.28],
    [17.1, 180.2],
    [18.9, 179],
    [22.8, 179.1],
    [23.2, 177],
    [26.4, 175.25],
    [28.66, 175.62],
    [26.45, 199.12],
    [25.33, 211.13],
    INNER,
  ],
  low: House = {
    id: 'neubrueckenstrasse-66-yard',
    foot: YARD,
    roof: [level(63.7)],
    z: 55.4,
    ground: 56.8,
    edit: {
      ...LOOK,
      wall: { mat: 'concrete', tint: '#c4beb0' },
      roof: { mat: 'roof-flat', tint: '#77796a' }, // planted
      floors: 2,
      sides: Object.fromEntries(YARD.slice(0, 10).map((p, i) => [at(p, YARD[i + 1]), blind])),
    },
  }

const around: Mass[] = [
  { top: 72.6, foot: [...SEAM, [66.53, 205.04], [61.56, 191.47]] }, // Voßgasse 3
  {
    top: 64,
    foot: [
      [28.66, 175.62],
      [61, 175],
      [61.56, 191.47],
      [25.33, 211.13],
      [26.45, 199.12],
    ],
  },
  { top: 70, foot: [W0, [-11.09, 202.33], [0.94, 191.24], [4.36, 195.09]] },
]

export default landmark({
  title: 'Neubrückenstraße 66, corner of Bült and Voßgasse',
  sources: [
    'OpenStreetMap: outline, five floors and one in the roof, under construction',
    'Geobasis NRW, aerial picture and surface model 2024 (dl-de/zero-2-0)',
    'the fronts are assumed',
  ],
  at: [C[0], C[1]],
  bearing: 180, // the program works in the block's own axes
  z: 0,
  build({ fine }) {
    const out = new Part(),
      body = new Part()
    houses(body, [front, attic, core, low], around, [[Q(0, -9), Q(L, -9)]], fine)
    if (fine) {
      // a flat metal canopy over the entrance
      const f = new Face([C[0], C[1], GROUND], [-T[1], T[0], 0])
      f.block(body.m, L / 2 - 2.1, 3.14, L / 2 + 2.1, 3.3, 0, 1.3, { mat: 'metal', tint: '#4a4744' })
    }
    return out.put(body, [-C[0], -C[1], 0])
  },
})
