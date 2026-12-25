// Aegidiistraße 42: a flat block of 16 m in the survey. In the aerial picture two wings have steep tiled roofs, one along the street
// and one behind it to the west. Outline from the survey; the ridge is taken as the surveyed height, the eaves follow from four
// storeys. No free photo of the front was found, so windows and colour are those of its neighbours.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { V2, V3 } from '../../../../../kit/mesh.ts'
import type { BuildingEdit } from '../../../../../kit/types.ts'
import { raise, settle, type Haus, type Nachbar } from './haus.ts'

const AT: [number, number] = [212, 249],
  Z = 57.3,
  E = 68.4,
  R = 73.4,
  A: V2[] = [
    [210.61, 237.59],
    [226.6, 259.2],
    [217.3, 266.1],
    [201.3, 244.5],
  ],
  B: V2[] = [
    [201.9, 247.7],
    [208.9, 257],
    [197.6, 264.9],
    [193.2, 258.6],
    [194.5, 253.1],
  ],
  C: V2[] = [
    [204.9, 236.8],
    [210.61, 237.59],
    [201.3, 244.5],
    [198.7, 242.4],
    [198.9, 241.1],
  ],
  mid = (a: V2, b: V2, z: number): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z],
  up = (r: V2[], z: number): V3[] => r.map(q => [q[0], q[1], z]),
  look: BuildingEdit = {
    style: 'town-brick',
    wall: { mat: 'brick-fine', tint: '#8d5442' },
    roof: { mat: 'roof-tile', tint: '#a9553a' },
    floors: 4,
    ground: 3.2,
    storey: 2.6,
    surround: 'sill',
    dormers: 'none',
    skylights: 0.5,
    chimneys: 1,
  },
  street = [
    {
      name: 'Aegidiistraße',
      line: [
        [203, 210],
        [214, 225],
        [241, 260],
      ] as V2[],
    },
  ]
/** The tower of Am Stadtgraben 51: four storeys over an open base of two, which stands back to the south. */
export default landmark({
  title: 'Aegidiistraße 42',
  sources: [
    'survey of Geobasis NRW (LoD2): outline and height',
    'aerial picture of Geobasis NRW (dl-de/zero-2-0): the two tiled roofs, roof windows',
    'OpenStreetMap: four storeys and two in the roof (ODbL)',
  ],
  at: AT,
  bearing: 180,
  z: Z,
  build({ fine }) {
    const p = new Part(),
      a = up(A, E),
      b = up(B, E),
      a0 = mid(A[3], A[0], R),
      a1 = mid(A[1], A[2], R),
      b0 = mid(B[0], B[1], R - 0.4),
      b1: V3 = [198, 259.3, R - 0.4],
      near = (...r: V2[][]): Nachbar[] => r.map(ring => ({ ring, top: E })),
      parts: [Haus, Nachbar[]][] = [
        [
          {
            id: 'aegidii-42-a',
            z: 56.8,
            ring: a,
            tops: { 1: [a1], 3: [a0] },
            roofs: [
              [a[0], a[1], a1, a0],
              [a[2], a[3], a0, a1],
            ],
            edit: look,
          },
          near(B, C),
        ],
        [
          {
            id: 'aegidii-42-b',
            z: 56.8,
            ring: b,
            tops: { 0: [b0] },
            roofs: [
              [b[1], b[2], b1, b0],
              [b[2], b[3], b1],
              [b[3], b[4], b1],
              [b[4], b[0], b0, b1],
            ],
            edit: { ...look, chimneys: 0, door: 'none' },
          },
          near(A),
        ],
        [
          {
            id: 'aegidii-42-c',
            z: 56.8,
            ring: up(C, E - 2.7),
            roofs: [up(C, E - 2.7)],
            edit: { ...look, floors: 3, chimneys: 0, door: 'none' },
          },
          near(A),
        ],
      ]
    for (const [h, n] of parts) raise(h, 57.5, n, street, p, fine)
    return settle(p, AT, Z)
  },
})
