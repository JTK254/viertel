// Lambertikirchplatz 1, the corner house opposite the choir of St. Lamberti, with its long front on Alter Steinweg.
//
// The official survey has only the third of it at the corner and leaves 8 m of bare ground up to Salzstraße 3. The aerial
// picture shows one slate roof over the whole length: a ridge along Lambertikirchplatz, a second one along Alter Steinweg
// with four dormers, and a valley between them on the court side.
// The gable follows a photo. On Alter Steinweg photos show the arcade with its round columns and the ground floor of
// sandstone; THE WINDOWS ABOVE IT ARE ASSUMED, with the shapes and the spacing of the gable front.
// The carved heads on the capitals are left out, because their maker is not known.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import { Mesh, type Paint, type V2 } from '../../../../../kit/mesh.ts'
import type { Arcade, BuildingEdit } from '../../../../../kit/types.ts'
import { houses, type House, type Mass, type Slope } from './alter-steinweg-haus.ts'

const GROUND = 61.44,
  EAVE = 74.57,
  RIDGE = 81.99,
  // corners: at No 2, at the bevel between the two streets, and along the walls of Salzstraße 3
  A: V2 = [83.73, 40.2],
  C: V2 = [89.62, 46.57],
  E: V2 = [102.62, 46.03],
  S: V2 = [98.47, 33.21],
  V: V2 = [93.39, 33.92]

/** A roof slope that starts at height EAVE on the line p–q and rises to the left of it by k per metre. */
const slope = (p: V2, q: V2, k: number): Slope => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
    n: V2 = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]
  return [n[0] * k, n[1] * k, EAVE - k * (n[0] * p[0] + n[1] * p[1])]
}
/** Where two slopes both reach the ridge. */
const meet = (a: Slope, b: Slope): V2 => {
  const d = a[0] * b[1] - a[1] * b[0],
    [p, q] = [RIDGE - a[2], RIDGE - b[2]]
  return [(p * b[1] - q * a[1]) / d, (a[0] * q - b[0] * p) / d]
}
/** Where a slope reaches the ridge on the line p–q. */
const onLine = (a: Slope, p: V2, q: V2): V2 => {
  const [zp, zq] = [p, q].map(e => a[0] * e[0] + a[1] * e[1] + a[2]),
    t = (RIDGE - zp) / (zq - zp)
  return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
}

const along: V2 = [E[0] - C[0], E[1] - C[1]],
  square = slope(C, A, 1.733), // towards Lambertikirchplatz, as surveyed
  street = slope(E, C, 1.227), // towards Alter Steinweg, as surveyed
  court = slope(V, [V[0] + 4.51, V[1] + 7.15], 1.4), // goes on from No 2
  south = slope(V, [V[0] + along[0], V[1] + along[1]], 1.153),
  flat: Slope = [0, 0, RIDGE],
  hip = meet(street, square),
  valley = meet(court, south),
  k1 = onLine(square, A, V),
  k2 = onLine(court, A, V),
  east = onLine(south, [100.69, 38.42], [101.84, 42.97])

const ARCADE: Arcade = { depth: 3.2, arch: 'round', pier: 0.8, column: true },
  PLASTER: Paint = { mat: 'plaster', tint: '#dedad0' },
  SAND: Paint = { mat: 'dressed', tint: '#b09a76' },
  EDIT: BuildingEdit = {
    style: 'gable-arcade',
    wall: PLASTER,
    trim: { mat: 'stone', tint: '#ab9874' },
    roof: { mat: 'roof-slate', tint: '#5b5e61' },
    gable: 'none',
    ground: 4.7,
    storey: 3.7,
    edge: 0.7,
    bay: 1.8, // this also spaces the dormers: four of them
    win: { w: 1.35, h: 2.2, sashes: 2, transom: 0, bars: [2, 5], frame: '#e9e7e1' },
    surround: 'none',
    course: 'all',
    gutter: '#6f8f82',
    dormers: 'shed',
    skylights: 0,
    chimneys: 0,
    shop: [{ name: 'Rock & Kragen' }, { name: 'Rock & Kragen' }],
  },
  blind = { rows: [], arcade: null, gable: 'none' as const },
  at = (p: V2, q: V2) => `${((p[0] + q[0]) / 2).toFixed(2)},${((p[1] + q[1]) / 2).toFixed(2)}`

const PARTY: V2[] = [E, [102.51, 45.11], [102.35, 45.13], [101.84, 42.97], east, [100.69, 38.42], [100.3, 36.88], S],
  // the outline runs counter-clockwise, so the walls to the neighbours come in the other direction
  FOOT: V2[] = [C, A, k1, k2, V, ...[...PARTY].reverse()],
  AXES = [1.6, 3.55, 5.5, 7.5, 9.45, 11.4],
  house: House = {
    id: 'lambertikirchplatz-1',
    foot: FOOT,
    roof: [],
    faces: [
      { over: [C, A, k1, hip], on: square },
      { over: [k1, k2, valley, hip], on: flat },
      { over: [k2, V, valley], on: court },
      { over: [C, hip, valley, east, [101.84, 42.97], [102.35, 45.13], [102.51, 45.11], E], on: street },
      { over: [V, S, [100.3, 36.88], [100.69, 38.42], east, valley], on: south },
    ],
    z: 61.14,
    ground: GROUND,
    nr: '1',
    shops: [['clothes', 9600, 4250]],
    edit: {
      ...EDIT,
      sides: {
        [at(C, A)]: {
          gable: 'triangular',
          gableH: 21,
          arcade: { ...ARCADE, n: 3 },
          rows: [
            { z: 5.4, at: [1.5, 3.45, 5.3, 7.2], w: 1.4, h: 2.3 },
            { z: 9.1, at: [1.5, 3.45, 5.3, 7.2], w: 1.4, h: 2.2 },
            { z: 13.2, at: [2.5, 4.35, 6.2], w: 1, h: 1.4 },
            { z: 16.8, at: [4.35], w: 0.8, h: 0.8, sashes: 1, bars: [2, 2] },
          ],
        },
        [at(E, C)]: {
          gable: 'none',
          arcade: { ...ARCADE, n: 4 },
          rows: [5.4, 9.1].map((z, i) => ({ z, at: AXES, w: 1.35, h: 2.3 - 0.1 * i })),
        },
        ...Object.fromEntries(FOOT.slice(1).flatMap((p, i) => (p === V || p === E ? [] : [[at(p, FOOT[(i + 2) % FOOT.length]), blind]]))),
      },
    },
  }

// what stands around, from the survey
const around: Mass[] = [
  { top: 82.6, foot: [A, [74.67, 30.4], [72.48, 28.02], [84.9, 20.22], V] }, // Lambertikirchplatz 2
  { top: 79, foot: [...PARTY.filter(p => p !== east), [125.09, 27.17], [126.5, 41.96]] }, // Salzstraße 3
  {
    top: 74.57,
    foot: [S, [92.13, 20.66], [116.27, 29.17]],
  },
]

/** The kit builds a front in one colour. Here every wall below the first floor is sandstone, as in the photos. */
function sandstone(m: Mesh, below: number) {
  const first = (p: Paint) => {
      const q = new Mesh().paint(p)
      q.vert(0, 0, 0, 0, 0, 1, 1, 1)
      return { col: [...q.col.slice(0, 4)], uv: q.uv[0] }
    },
    [from, to] = [first(PLASTER), first(SAND)],
    repaint = new Set<number>(),
    is = (i: number) =>
      from.col.every((c, k) => Math.abs(m.col[i * 4 + k] - c) < 2) && Math.abs(m.nor[i * 4 + 2]) < 9 && m.pos[i * 3 + 2] < below
  for (let t = 0; t < m.inds; t += 3) {
    const v = [m.idx[t], m.idx[t + 1], m.idx[t + 2]]
    if (!v.every(is)) continue
    for (const i of v) repaint.add(i)
  }
  for (const i of repaint) {
    to.col.forEach((c, k) => (m.col[i * 4 + k] = c))
    m.uv[i * 2] *= to.uv / from.uv
    m.uv[i * 2 + 1] *= to.uv / from.uv
  }
}

export default landmark({
  title: 'Lambertikirchplatz 1',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Lambertikirchplatz_1_Kaplanei_A_IMG_0708.jpg (the gable)',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Lambertikirchplatz-Alter_Steinweg,_Arkaden_--_2020_--_8293.jpg (the arcade on Alter Steinweg)',
    'Geobasis NRW, survey, aerial picture and surface model (dl-de/zero-2-0): outline, roof, dormers',
    'the windows on Alter Steinweg are assumed',
  ],
  at: [C[0], C[1]],
  bearing: 180, // the program works in the block's own axes
  z: 0,
  build({ fine }) {
    const out = new Part(),
      body = new Part()
    houses(
      body,
      [house],
      around,
      [
        [
          [80, 45],
          [87, 53],
        ],
        [
          [90, 51],
          [103, 50],
        ],
      ],
      fine,
    )
    sandstone(body.m, GROUND + 4.7)
    return out.put(body, [-C[0], -C[1], 0])
  },
})
