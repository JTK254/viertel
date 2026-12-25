// Aegidiistraße 17, 18, 48, 58/59, 60 and 62: ordinary houses whose fronts a free photo shows.
//
// Places along the fronts: photos a02 (2010), a04 and b01 (2019), their cameras solved from four to five known house corners each,
// which they hit within 6 pixels; good to about 0.3 m. Roofs and dormers: surface model and aerial picture.
// 18: the survey takes the lid of the long dormer for the eaves. 60 and 62: the survey cuts them at the wrong place; the aerial picture
// shows one gable over the whole of 60, and one roof over 61 and 62.
// ASSUMED: every back, both ends facing Aegidiistraße of 17 and 18, the shop names.
import type { Paint, V2 } from '../../../../../kit/mesh.ts'
import { prism } from '../../../../../kit/shapes.ts'
import { haus } from './haus.ts'
import { rail } from './teile.ts'

const A04 = 'https://commons.wikimedia.org/wiki/File:Aegidiistraße,_1,_Mitte,_Münster.jpg, GeorgDerReisende, CC BY-SA 4.0',
  B01 = 'https://commons.wikimedia.org/wiki/File:Breite_Gasse,_1,_Mitte,_Münster.jpg, GeorgDerReisende, CC BY-SA 4.0'
const P = (tint: string, mat: 'plaster' | 'paint' | 'stone' | 'metal' | 'roof-tile' | 'roof-slate' | 'wood' | 'brick' = 'plaster') =>
  ({ mat, tint }) as Paint
const SILL = P('#6d4a40', 'stone'),
  IRON = P('#4a4c4e', 'metal'),
  WOOD = P('#6a4426', 'wood'),
  RED = P('#8f4a36', 'roof-tile')
const spread = (n: number, step: number, w: number): [number, number][] =>
  Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * step, w])

/** The narrow piece between 48 and the corner house: a stack of loggias under the neighbour's roof. The survey has a sliver of it 25 m high. */
export const h46 = haus({
  title: 'Aegidiistraße 46',
  sources: [A04],
  z: 56.3,
  a: [22.6, 71],
  b: [23.9, 73.5],
  c: [12.7, 78.5],
  d: [11.5, 76.2],
  eave: 9.9,
  ridge: 17,
  wall: { mat: 'brick', tint: '#5f423c' },
  roof: P('#94503a', 'roof-tile'),
  rows: [],
  doors: [0.05, 4.1, 7].map((z, i) => ({
    u: 1.41,
    z,
    w: 2.2,
    h: i ? 2.35 : 2.9,
    deep: 1.5,
    reveal: { mat: 'brick', tint: '#4f3833' } as Paint,
    leaf: P('#3a3d40', 'metal'),
    ...(i ? { glass: { frame: '#d9d9d4', sashes: 2 } } : {}),
  })),
  behind: [4.1, 7].map(z => ({ z, h: 1.5, w: 1.1, at: [1.35] })),
  dormers: [
    {
      u: 1.41,
      w: 2.55,
      d: 0.5,
      z0: 10,
      z1: 13.2,
      cheek: P('#565a5d', 'paint'),
      front: P('#565a5d', 'paint'),
      lid: P('#70746f', 'paint'),
      win: spread(2, 1.15, 0.8),
      h: 2,
    },
  ],
  back: [
    {
      u: 1.3,
      w: 2.4,
      d: 0.5,
      z0: 10,
      z1: 13.2,
      cheek: P('#565a5d', 'paint'),
      front: P('#565a5d', 'paint'),
      lid: P('#70746f', 'paint'),
      win: spread(2, 1.1, 0.8),
      h: 2,
    },
  ],
  pipes: [],
  more(out, f, _L, fine) {
    for (const z of [4.1, 7]) {
      f.block(out.m, 0.3, z - 0.18, 2.52, z, -1.4, 0.04, P('#a7a49b', 'stone'))
      if (fine) rail(out, f, 0.32, 2.5, z + 0.06, z + 0.98, 0, IRON, 0.1)
    }
  },
})

/** Red front with pale window frames, the arched door in the middle, five dark dormers. */
export const h48 = haus({
  title: 'Aegidiistraße 48',
  sources: [A04],
  z: 56.4,
  a: [23.9, 73.5],
  b: [29.7, 83.7],
  c: [18.9, 89.1],
  d: [12.7, 78.5],
  eave: 9.9,
  ridge: 17,
  wall: P('#743c33'),
  roof: P('#73675c', 'roof-tile'),
  ends: { mat: 'brick', tint: '#5f423c' },
  base: { paint: P('#55524f'), h: 0.75 },
  rows: [
    { z: 1.45, h: 1.7, w: 1, at: [1.45, 3.3, 8.5, 10.3], around: P('#b9a98a', 'stone') },
    { z: 2.5, h: 0.75, w: 0.95, arch: 0.3, bars: [3, 1], at: [5.87], around: P('#b9a98a', 'stone') },
    ...[4.6, 7.6].map(z => ({ z, h: 1.7, w: 1, at: [1.45, 3.25, 5.05, 6.8, 8.5, 10.3], around: P('#a87f6c', 'stone') })),
  ],
  doors: [{ u: 5.87, w: 1, h: 2.15, deep: 0.3, reveal: P('#b9a98a', 'stone'), leaf: P('#7d6a3c', 'paint'), around: P('#b9a98a', 'stone') }],
  dormers: [1.7, 3.87, 6.05, 8.2, 10.4].map(u => ({
    u,
    w: 1.4,
    d: 0.45,
    z0: 10.2,
    z1: 11.9,
    rise: 0.3,
    cheek: P('#3f3d3b', 'roof-slate'),
    lid: P('#73675c', 'roof-tile'),
    win: spread(1, 0, 0.95),
  })),
  chimneys: [
    [0.6, 0.9, 1.2],
    [11.2, 1, 1.4],
  ],
})

/**
 * One long brown roof over both houses with a strip of nine dormer windows, dark brick, arches of pale stone on the ground floor.
 * Photo a02 sees this front at six degrees: the four axes are good to about 0.6 m, the heights to 0.2 m. ASSUMED: the two doors.
 */
export const h58 = haus({
  title: 'Aegidiistraße 58 and 59',
  sources: ['https://commons.wikimedia.org/wiki/File:Münster_Aegidiistr_IMG_0712.JPG, JWBE, 2010, public domain'],
  z: 57.4,
  a: [78.43, 142.23],
  b: [88.17, 152.87],
  c: [78.21, 158.72],
  d: [69.08, 148.95],
  eave: 9.9,
  rear: 11,
  ridge: 16.3,
  wall: P('#5a413b', 'brick'),
  roof: P('#6e483a', 'roof-tile'),
  rows: [
    { z: 0.45, h: 2.35, w: 2.1, at: [3.1, 7.8, 12.6], arch: 0.7, sashes: 2, frame: '#3a302a', room: 'shop', around: P('#cdbf9d', 'stone') },
    ...[4.05, 7].map(z => ({ z, h: 1.55, w: 2.2, at: [1.55, 5.2, 8.9, 12.5], sashes: 2, frame: '#4a3d35', sill: P('#a39a88', 'stone') })),
  ],
  doors: [5.45, 10.2].map(u => ({ u, w: 1, h: 2.25, deep: 0.35, reveal: P('#4b3630', 'brick'), leaf: P('#43332a', 'wood') })),
  behind: [1.4, 4.2, 7].map(z => ({ z, h: 1.45, w: 1.1, at: [1.6, 4.5, 7.4, 10.3, 12.4] })),
  dormers: [
    {
      u: 7.6,
      w: 11.6,
      d: 0.55,
      z0: 10,
      z1: 11.75,
      rise: 0.6,
      cheek: P('#6a4538', 'roof-tile'),
      front: P('#5f4238', 'paint'),
      lid: P('#6e483a', 'roof-tile'),
      win: spread(9, 1.25, 0.92),
      h: 1.2,
    },
  ],
  chimneys: [
    [0.5, 0.8, 1.3],
    [13.6, 0.7, 0.9],
  ],
  pipes: [0.12, 14.2],
  more(out, f, L, fine) {
    if (!fine) return
    f.block(out.m, 0, 3.68, L, 3.84, 0, 0.1, P('#a39a88', 'stone'))
    // round lamps on short arms beside the arches
    for (const u of [5.95, 9.7, 11.2]) {
      f.block(out.m, u - 0.02, 2.72, u + 0.02, 2.76, 0, 0.3, IRON)
      const c = f.at(u, 2.5, 0.3)
      for (const [r, z0, z1] of [
        [0.09, -0.15, -0.1],
        [0.14, -0.1, 0.1],
        [0.09, 0.1, 0.16],
      ])
        prism(
          out.m,
          Array.from({ length: 8 }, (_, i): V2 => [c[0] + r * Math.cos((i * Math.PI) / 4), c[1] + r * Math.sin((i * Math.PI) / 4)]),
          c[2] + z0,
          c[2] + z1,
          P('#e6d9b4', 'paint'),
        )
    }
    const bearing = ((Math.atan2(f.n[0], f.n[1]) * 180) / Math.PI + 360) % 360
    for (const [text, u, w] of [
      ['Blumenstube', 3.1, 2.1],
      ['Zur Laterne', 11.6, 2.2],
    ] as const) {
      const c = f.at(u, 3.32, 0.07)
      out.signs.push({ text, at: [c[0], c[1], c[2]], bearing, w, h: 0.36, kind: 'letters', fg: '#e4d8b8' })
    }
  },
})

/** One white gable over the whole width, five windows a floor, red verges. */
export const h60 = haus({
  title: 'Aegidiistraße 60',
  sources: ['https://commons.wikimedia.org/wiki/File:Münster_Aegidiistr_IMG_0712.JPG, JWBE, 2010, public domain'],
  z: 57.3,
  a: [88.2, 152.9],
  b: [95.9, 162],
  c: [85.7, 169],
  d: [77.7, 159.1],
  eave: 10.6,
  ridge: 16.8,
  gable: { foot: 10.9, peak: 16.8, verge: P('#a2503c', 'roof-tile') },
  wall: P('#dcdacd'),
  roof: P('#824c3a', 'roof-tile'),
  base: { paint: P('#6f6459'), h: 0.9 },
  rows: [
    { z: 1.05, h: 1.75, w: 0.95, at: [2.2, 4.05, 5.85, 7.6, 9.25] },
    ...[4.4, 7.55].map(z => ({ z, h: 1.55, w: 1, at: [1.2, 3.6, 5.96, 8.3, 10.7] })),
    { z: 10.65, h: 1.45, w: 0.95, at: [3.6, 5.96, 8.3] },
    { z: 13.5, h: 1.45, w: 0.95, at: [5.96] },
  ],
  doors: [{ u: 11, w: 1.15, h: 2.65, reveal: P('#6f6459'), leaf: P('#4a2a22', 'wood') }],
})

/** Cream front over a stone ground floor, two French windows at the corner, two wide dormers. Covers 61 and 62. */
export const h62 = haus({
  title: 'Aegidiistraße 62',
  sources: ['https://commons.wikimedia.org/wiki/File:Münster_Aegidiistr_IMG_0712.JPG, JWBE, 2010, public domain'],
  z: 57.7,
  a: [95.9, 162],
  b: [108.4, 177.1],
  c: [97.95, 183.2],
  d: [85.7, 169],
  eave: 10,
  ridge: 16.5,
  wall: P('#e2dfd0'),
  roof: P('#80695a', 'roof-tile'),
  ends: { mat: 'brick', tint: '#6a4a42' },
  base: { paint: P('#b3a283', 'stone'), h: 3.9, proud: 0.05 },
  rows: [
    ...[4.65, 7.65].map(z => ({ z, h: 1.7, w: 1.02, at: [2.4, 4.25, 6.7, 9.1, 11.3, 13.7], sill: P('#5c5148', 'stone') })),
    ...[4.4, 7.35].map(z => ({ z, h: 2.05, w: 1.05, at: [16, 17.8] })),
    { z: 0.35, h: 2.9, w: 2.6, at: [8.2], sashes: 1, frame: '#3b3a39', room: 'shop', bars: [1, 1] },
    { z: 0.6, h: 2.6, w: 4.9, at: [16], sashes: 2, frame: '#3b3a39', room: 'shop', bars: [1, 1] },
    { z: 2.65, h: 0.5, w: 1.1, at: [11.6] },
  ],
  doors: [{ u: 11.6, w: 1.1, h: 2.35, deep: 0.5, reveal: P('#8d7f68', 'stone'), leaf: P('#45382f', 'wood') }],
  dormers: [
    { u: 5.8, w: 4.3, d: 0.3, z0: 10.1, z1: 11.6, rise: 0.58, cheek: RED, lid: P('#80695a', 'roof-tile'), win: spread(4, 1, 0.8) },
    { u: 14.6, w: 4.8, d: 0.3, z0: 10.1, z1: 11.6, rise: 0.58, cheek: RED, lid: P('#80695a', 'roof-tile'), win: spread(4, 1.1, 0.85) },
  ],
  pipes: [0.1, 19.5],
  chimneys: [
    [9.5, 1, 0.9],
    [4, 0.9, 0.6],
  ],
  more(out, f, L, fine) {
    if (!fine) return
    f.block(out.m, 0, 3.86, L, 4.02, 0, 0.12, P('#8a7558', 'stone'))
    for (const z of [4.4, 7.35]) for (const u of [16, 17.8]) rail(out, f, u - 0.55, u + 0.55, z + 0.06, z + 0.6, 0.09, IRON, 0.11)
    const c = f.at(16, 3.55, 0.09)
    out.signs.push({
      text: 'Stoff und Faden',
      at: [c[0], c[1], c[2]],
      bearing: ((Math.atan2(f.n[0], f.n[1]) * 180) / Math.PI + 360) % 360,
      w: 2.6,
      h: 0.36,
      kind: 'letters',
      fg: '#4b4138',
    })
  },
})

/** Long white side in Breite Gasse on a pebble-dashed base, small red dormers. */
export const h17 = haus({
  title: 'Aegidiistraße 17',
  sources: [B01],
  z: 58.3,
  a: [123.8, 175.3],
  b: [141.9, 162.7],
  c: [145.85, 168.05],
  d: [128.4, 181],
  eave: 9.5,
  ridge: 13.95,
  wall: P('#e0ded8'),
  roof: P('#8f4f39', 'roof-tile'),
  base: { paint: P('#958d7e'), h: 1.1 },
  rows: [
    { z: 1.15, h: 1.65, w: 1.05, at: [2.4, 5.4, 8.2, 13.3, 16.4, 19.5], sill: SILL },
    { z: 2.5, h: 0.42, w: 1, at: [10.8], sill: SILL },
    ...[4.2, 7.1].map(z => ({ z, h: 1.7, w: 1.05, at: [2.4, 5.4, 8.2, 10.8, 13.3, 16.4, 19.5], sill: SILL })),
  ],
  doors: [{ u: 10.8, w: 1.02, h: 2.25, deep: 0.35, reveal: P('#d8d5cd'), leaf: P('#8d949a', 'paint') }],
  left: [1.4, 4.2, 7.1]
    .map(z => ({ z, h: 1.65, w: 1.05, at: [2.2, 5.1], sill: SILL }))
    .concat([{ z: 10.2, h: 1.2, w: 0.95, at: [3.67], sill: SILL }]),
  dormers: [3.2, 8.3, 13.7, 19.1].map(u => ({
    u,
    w: 1.7,
    d: 0.6,
    z0: 10,
    z1: 11.6,
    rise: 0.25,
    cheek: RED,
    lid: P('#8f4f39', 'roof-tile'),
    win: spread(1, 0, 1.15),
  })),
  chimneys: [
    [21.6, 0.9, 1.4],
    [9, 0.8, 0.6],
  ],
  pipes: [21.9],
})

/** White front on a blue-grey base; the door and the window above it share one frame. */
export const h18 = haus({
  title: 'Aegidiistraße 18',
  sources: [B01],
  z: 58,
  a: [133.5, 160.6],
  b: [120, 169.9],
  c: [113.4, 161.8],
  d: [127.4, 152.1],
  eave: 9.9,
  ridge: 15.4,
  wall: P('#e2e1dd'),
  roof: P('#8d5039', 'roof-tile'),
  base: { paint: P('#7d8187'), h: 1.45, proud: 0.015 },
  rows: [
    ...[1.95, 4.65, 7.35].map(z => ({ z, h: 1.6, w: 0.95, at: [3.4, 6.4, 8.95, 14.4], sill: SILL })),
    { z: 2.95, h: 1.35, w: 0.95, at: [10.9], sill: SILL },
    { z: 6.1, h: 1.4, w: 0.95, at: [10.9], sill: SILL },
  ],
  doors: [{ u: 10.9, w: 1.15, h: 2.6, deep: 0.45, reveal: P('#cfcdc6'), leaf: WOOD }],
  right: [
    ...[1.95, 4.65, 7.35].map(z => ({ z, h: 1.6, w: 0.95, at: [2.2, 5.2, 8.2], sill: SILL })),
    { z: 10.4, h: 1.4, w: 0.95, at: [4.1, 6.3], sill: SILL },
  ],
  dormers: [
    {
      u: 8.2,
      w: 9.8,
      d: 0.2,
      z0: 9.9,
      z1: 12.05,
      rise: 0.55,
      cheek: P('#5a5d60', 'metal'),
      lid: P('#8d5039', 'roof-tile'),
      win: spread(7, 1.35, 1),
    },
  ],
  chimneys: [[4.6, 0.9, 0.9]],
  pipes: [0.12, 16.2],
})
