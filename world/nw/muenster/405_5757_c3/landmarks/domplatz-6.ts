// Domplatz 6, the long wing on the square. The survey puts its north-east corner into the carriageway, at (91, 212), and lets
// the roof hang over Geisbergweg. Outline here from the official cadastre, roof from the aerial picture and the surface
// model, which agree to 20 cm. The wing along Geisbergweg is right in the survey and stays.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { V2, V3 } from '../../../../../kit/mesh.ts'
import { level, raise, settle, up, type Place } from './rothenburg-plan.ts'

const EAVE = 76.21,
  RIDGE = 81.95,
  BASE = 60.4,
  NW: V2 = [43.8, 206.92],
  SW: V2 = [41.87, 193.56],
  SE: V2 = [94.65, 185.89],
  NE: V2 = [96.59, 199.26],
  // the surveyed wing joins here, and the tip of its roof lies on ours
  J0: V2 = [80.81, 187.9],
  J1: V2 = [94.06, 185.97],
  TIP: V2 = [88.12, 191.64],
  // cafés with awnings and tables as far as here, offices beyond
  END: V2 = [82.2, 201.35],
  AT: [number, number] = [70, 196]
const mid = (a: V2, b: V2): V2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]

const place: Place = {
  ground: (x, y) => 60.88 + Math.max(0, Math.min(1, (x - 42) / 54)) * 0.52 + (y < 192 ? 0.05 : 0),
  near: [{ top: 80.25, ring: [[76.58, 158.73], [89.83, 156.82], J1, J0] }], // prettier-ignore
  streets: [{ name: 'Domplatz', line: [[40, 214], [100, 209.5], [130, 202]] }, { name: 'Geisbergweg', line: [[100.5, 208], [97.5, 175], [95, 155]] }], // prettier-ignore
}

export default landmark({
  title: 'Domplatz 6',
  sources: [
    'Geobasis NRW: cadastre, aerial picture and surface model 2024 (dl-de/zero-2-0)',
    'https://commons.wikimedia.org/wiki/File:Münster,_Geisbergweg_--_2016_--_4191.jpg',
  ],
  at: AT,
  bearing: 180,
  z: 61.1,
  build({ fine }) {
    const p = new Part(),
      [w, e] = [mid(NW, SW), mid(NE, SE)],
      L = Math.hypot(e[0] - w[0], e[1] - w[1]),
      t: V2 = [(e[0] - w[0]) / L, (e[1] - w[1]) / L],
      RW: V3 = [w[0] + t[0] * 5.85, w[1] + t[1] * 5.85, RIDGE],
      RE: V3 = [e[0] - t[0] * 5.85, e[1] - t[1] * 5.85, RIDGE],
      // height of the south slope at the tip of the other wing's roof
      b: V2 = [(SE[0] - SW[0]) / 53.33, (SE[1] - SW[1]) / 53.33],
      far = (q: readonly number[]) => (q[1] - SW[1]) * b[0] - (q[0] - SW[0]) * b[1],
      tip = up(TIP, EAVE + ((RIDGE - EAVE) * far(TIP)) / ((far(RW) + far(RE)) / 2))
    raise(
      {
        id: 'domplatz-6',
        z: BASE,
        foot: [SW, SE, NE, NW],
        walls: [level(SW, J0, BASE, EAVE), level(J1, SE, BASE, EAVE), level(SE, NE, BASE, EAVE), level(NE, END, BASE, EAVE), level(END, NW, BASE, EAVE), level(NW, SW, BASE, EAVE)], // prettier-ignore
        roofs: [
          [up(NE, EAVE), up(NW, EAVE), RW, RE],
          [up(NW, EAVE), up(SW, EAVE), RW],
          [up(SE, EAVE), up(NE, EAVE), RE],
          [up(SW, EAVE), up(J0, EAVE), tip, up(J1, EAVE), up(SE, EAVE), RE, RW],
        ],
        t: { 'building:levels': '4', 'addr:street': 'Domplatz', 'addr:housenumber': '6' },
        shops: [['cafe', 77.6, 202.0], ['restaurant', 68.2, 203.38], ['cafe', 58.8, 204.74], ['restaurant', 49.4, 206.1]], // prettier-ignore
        // the same words as in recipe.json for the wing that stays
        edit: {
          style: 'uni-60s',
          wall: { mat: 'brick', tint: '#6f4b43' },
          trim: { mat: 'stone', tint: '#bfb8a9' },
          roof: { mat: 'roof-tile', tint: '#59504b' },
          floors: 4,
          ground: 4.6,
          storey: 3.6,
          bay: 1.95,
          edge: 0.9,
          win: { w: 1.2, h: 1.75, sashes: 2, transom: 0, bars: [1, 2], frame: '#e8e6df' },
          surround: 'none',
          course: 'ground',
          cornice: 'simple',
          dormers: 'none',
          chimneys: 1,
          skylights: 0.03,
        },
      },
      place,
      p,
      fine,
    )
    return settle(p, AT, 61.1)
  },
})
