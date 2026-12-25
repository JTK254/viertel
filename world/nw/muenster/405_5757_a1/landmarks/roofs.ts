// Bismarckallee 3 and 5, two white houses with steep tiled roofs. Number 5: the survey has it flat at 6.5 m. The aerial picture shows a steep tiled roof with a hip at the east end and
// about 17 dormers on each long side. Its shadow (28 m long where a person of 1.75 m casts 3.2 m) puts the ridge 15.3 m above
// the street; with the pitch of number 3 next door that leaves 7.9 m to the eaves. Number 3 has its roof in the survey, but not
// the six flat dormers on each long side and the three above the short south side. Weseler Straße 1 and 5 keep their surveyed
// roofs and only get dormers: five white ones above the street front of number 5, a long white band on the north side of number 1.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { gauben, raise, settle, solar, type Dach, type Nachbar } from './haus.ts'

const AT: [number, number] = [18, 14],
  Z = 57.3,
  E = 65.2,
  R = 72.4,
  // the low link to number 3 begins at the east hip
  ring: V3[] = [
    [-6.99, -8.46, E],
    [2.34, -2.64, E],
    [16.32, 6.09, E],
    [20.68, 8.82, E],
    [35.26, 16.57, E],
    [43.96, 20.25, E],
    [38.13, 34.61, E],
    [25.92, 28.77, E],
    [17.01, 23.93, E],
    [-5.84, 9.58, E],
    [-15.11, 3.04, E],
  ],
  // ridge, from the gable at the west end to the point of the hip
  W0: V3 = [-11.05, -2.71, R],
  W1: V3 = [18.85, 16.38, R],
  W2: V3 = [34.9, 24.6, R],
  // number 3
  E3 = 66.6,
  three: V3[] = [
    [57.94, 54.08, E3],
    [45.15, 50.04, E3],
    [48.81, 38.46, E3],
    [53.31, 24.2, E3],
    [65.36, 29.29, E3],
  ],
  T0: V3 = [52.5, 47.33, 74],
  T1: V3 = [57.52, 31.42, 74],
  PLASTER: Paint = { mat: 'plaster', tint: '#e9e6dd' },
  WHITE: Paint = { mat: 'metal', tint: '#d9d8d2' },
  LEAD: Paint = { mat: 'metal', tint: '#6f7477' },
  street = [
    {
      name: 'Bismarckallee',
      line: [
        [-20, 22],
        [10, 40],
        [50, 62],
        [75, 68],
      ] as V2[],
    },
  ]

export default landmark({
  title: 'Roofs of Bismarckallee 3 and 5, dormers of Weseler Straße 1 and 5',
  sources: [
    'aerial picture of Geobasis NRW (dl-de/zero-2-0): outline of the roof, ridge, dormers, length of the shadow',
    'https://www.mapillary.com/app/?pKey=277592491535095 (VIA_KK, CC BY-SA 4.0): number 5 seen from Bismarckallee',
    'https://www.mapillary.com/app/?pKey=3577495182522586 (VIA_KK, CC BY-SA 4.0): number 3 seen from Bismarckallee',
    'https://www.mapillary.com/app/?pKey=843565120620528 (VIA_KK, CC BY-SA 4.0): dormer band of Weseler Straße 1',
  ],
  at: AT,
  bearing: 180,
  z: Z,
  build({ fine }) {
    const p = new Part(),
      near: Nachbar[] = [
        {
          ring: [
            [43.96, 20.25],
            [53.31, 24.2],
            [48.81, 38.46],
            [38.36, 34.13],
          ],
          top: 61,
        },
      ]
    raise(
      {
        id: 'bismarckallee-5',
        z: 56.4,
        ring,
        tops: { 10: [W0] },
        roofs: [
          [ring[0], ring[1], ring[2], ring[3], W1, W0],
          [ring[3], ring[4], ring[5], W2, W1],
          [ring[5], ring[6], W2],
          [ring[6], ring[7], ring[8], W1, W2],
          [ring[8], ring[9], ring[10], W0, W1],
        ],
        t: { 'building:colour': 'white' },
        edit: {
          style: 'town-plaster',
          wall: PLASTER,
          base: { mat: 'plaster', tint: '#b9b4a8' },
          roof: { mat: 'roof-tile', tint: '#b4593a' },
          floors: 2,
          ground: 3.9,
          storey: 3.5,
          lift: 0.6,
          bay: 2.75,
          win: { w: 1.3, h: 1.75, sill: 0.85, sashes: 2, transom: 0.7, bars: [1, 1], frame: '#efeeea' },
          surround: 'sill',
          dormers: 'none',
          skylights: 0,
          chimneys: 1,
          door: 'glass',
          gutter: '#8b8f92',
        },
      },
      57.3,
      near,
      street,
      p,
      fine,
    )
    // the link to number 3 is one storey with a terrace on top
    raise(
      {
        id: 'bismarckallee-5-link',
        z: 56.4,
        ring: [
          [43.96, 20.25, 60.9],
          [53.31, 24.2, 60.9],
          [48.81, 38.46, 60.9],
          [38.36, 34.13, 60.9],
        ],
        roofs: [
          [
            [43.96, 20.25, 60.9],
            [53.31, 24.2, 60.9],
            [48.81, 38.46, 60.9],
            [38.36, 34.13, 60.9],
          ],
        ],
        edit: {
          style: 'town-plaster',
          wall: { mat: 'plaster', tint: '#e4e1d8' },
          floors: 1,
          dormers: 'none',
          chimneys: 0,
          skylights: 0,
          parapet: 0.9,
          door: 'glass',
        },
      },
      57.4,
      [
        { ring: ring.map(q => [q[0], q[1]]), top: 66 },
        {
          ring: [
            [57.94, 54.08],
            [45.15, 50.04],
            [48.81, 38.46],
            [53.31, 24.2],
            [65.36, 29.29],
          ],
          top: 66,
        },
      ],
      street,
      p,
      fine,
    )
    raise(
      {
        id: 'bismarckallee-3',
        z: 57,
        ring: three,
        roofs: [
          [three[0], three[1], T0],
          [three[1], three[2], three[3], T1, T0],
          [three[3], three[4], T1],
          [three[4], three[0], T0, T1],
        ],
        edit: {
          style: 'town-plaster',
          wall: PLASTER,
          base: { mat: 'plaster', tint: '#a9a59b' },
          baseH: 0.9,
          roof: { mat: 'roof-tile', tint: '#b2522f' },
          floors: 2,
          ground: 4.1,
          storey: 3.7,
          lift: 0.9,
          bay: 2.9,
          win: { w: 1.25, h: 2, sill: 0.8, sashes: 2, transom: 0.7, bars: [1, 1], frame: '#efede6' },
          surround: 'sill',
          dormers: 'none',
          skylights: 0,
          chimneys: 1,
          gutter: '#8b8f92',
          door: 'panel',
        },
      },
      57.7,
      [
        {
          ring: [
            [43.96, 20.25],
            [53.31, 24.2],
            [48.81, 38.46],
            [38.36, 34.13],
          ],
          top: 61,
        },
      ],
      street,
      p,
      fine,
    )
    // ---- dormers and solar panels, counted and placed after the aerial picture
    const g = { w: 1.3, h: 1.35, s: 1.05, front: LEAD, side: LEAD },
      T3 = (74 - E3) / 6.6,
      T5 = (R - E) / 7.35,
      west: Dach = { a: [45.15, 50.04], b: [53.31, 24.2], z: E3, tan: T3 },
      east: Dach = { a: [65.36, 29.29], b: [57.94, 54.08], z: E3, tan: T3 },
      south: Dach = { a: [53.31, 24.2], b: [65.36, 29.29], z: E3, tan: (74 - E3) / 6.3 },
      six = [4.6, 7.8, 11, 14.2, 17.4, 20.6]
    gauben(p, west, six, g, fine)
    gauben(p, east, six, g, fine)
    gauben(p, south, [4, 6.6, 9.2], g, fine)
    const n1: Dach = { a: [38.13, 34.61], b: [17.01, 23.93], z: E, tan: T5 },
      n2: Dach = { a: [17.01, 23.93], b: [-15.11, 3.04], z: E, tan: T5 }
    gauben(p, n1, [5.6, 8.15, 10.7, 13.25, 15.8, 18.35, 20.9], g, fine)
    gauben(p, n2, [0.9, 3.45, 6, 8.55, 11.1, 13.65, 16.2, 18.75, 21.3, 23.85, 26.4, 28.95], g, fine)
    const s1: Dach = { a: [20.68, 8.82], b: [43.96, 20.25], z: E, tan: T5 },
      s2: Dach = { a: [-6.99, -8.46], b: [20.68, 8.82], z: E, tan: T5 }
    for (const [lo, hi] of [
      [2, 4.1],
      [4.8, 6.9],
    ]) {
      solar(p, s1, 1.2, lo, 17.4, hi, 10, 2, fine)
      solar(p, s2, 3, lo, 16.4, hi, 8, 2, fine)
      solar(p, s2, 17.6, lo, 32, hi, 9, 2, fine)
    }
    const w = { h: 1.45, front: WHITE, side: WHITE }
    gauben(p, { a: [147.6, 49.52], b: [151.63, 32.46], z: 68.9, tan: 1.01 }, [2.3, 5.25, 8.2, 11.2, 14.15], { ...w, w: 1.75, s: 1 }, fine)
    gauben(p, { a: [155.98, 77.53], b: [142.15, 74.79], z: 65.82, tan: 1.036 }, [7.1], { ...w, w: 7.2, s: 1.1, sashes: 6 }, fine)
    return settle(p, AT, Z)
  },
})
