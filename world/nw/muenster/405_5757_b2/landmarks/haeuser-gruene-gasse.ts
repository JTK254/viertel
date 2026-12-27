// Grüne Gasse 7, 20, 22 and 23, and Aegidiistraße 33 on the corner opposite.
//
// 20, 22 and 23: photo g01 (2019), its camera solved from the four house corners; places good to about 0.3 m, heights to 0.4 m.
// Roofs and dormers: surface model and aerial picture. 7 and 33: only their heights are corrected, the survey has 7 three metres too high and
// 33 one to two metres too low. ASSUMED: the fronts of 7 and 33, for want of a free photo, and every back.
import type { Paint } from '../../../../../kit/mesh.ts'
import { clad, haus } from './haus.ts'
import { evenly, rail } from './teile.ts'

const G01 = 'https://commons.wikimedia.org/wiki/File:Grüne_Gasse,_1,_Mitte,_Münster.jpg, GeorgDerReisende, CC BY-SA 4.0'
const P = (tint: string, mat: 'plaster' | 'paint' | 'stone' | 'metal' | 'roof-tile' | 'roof-slate' | 'wood' | 'brick' = 'plaster') =>
  ({ mat, tint }) as Paint
const spread = (n: number, step: number, w: number): [number, number][] =>
  Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * step, w])
const ZINC = P('#7f8589', 'metal'),
  CREAM = P('#d5cba9', 'paint')

export const g20 = haus({
  title: 'Grüne Gasse 20',
  sources: [G01],
  z: 60.3,
  a: [220.9, 25.1],
  b: [230.2, 17.9],
  c: [236.5, 26.9],
  d: [227.7, 33.8],
  eave: 7.4,
  ridge: 12.9,
  wall: P('#ecebe7'),
  roof: P('#857b6d', 'roof-tile'),
  rows: [
    { z: 1.35, h: 1.7, w: 0.8, at: [7.6, 9.6], sill: P('#6e6a64', 'stone') },
    { z: 4.6, h: 1.95, w: 0.9, at: [3.1, 5.4, 8.5, 10.7], sill: P('#6e6a64', 'stone') },
  ],
  doors: [
    { u: 3.5, w: 1.4, h: 2.4, deep: 0.35, reveal: P('#e2e1dc'), leaf: P('#3d4247', 'metal'), glass: { frame: '#5b6166', sashes: 2 } },
  ],
  dormers: [
    [2.35, 3.3, 3],
    [5.95, 1.35, 1],
    [9.2, 3.3, 3],
  ].map(([u, w, n]) => ({
    u,
    w,
    d: 0.4,
    z0: 7.5,
    z1: 8.95,
    rise: 0.75,
    cheek: P('#35363a', 'roof-slate'),
    lid: P('#857b6d', 'roof-tile'),
    win: spread(n, 1, 0.85),
  })),
  chimneys: [[11.5, 0.9, 0.9]],
  more(out, f) {
    f.block(out.m, 2.3, 2.62, 5, 2.76, 0, 0.9, P('#e2e1dc', 'paint'))
  },
})
/** Red brick, the stairs behind one tall cream-framed window, three red-cheeked dormers. */
export const g22 = haus({
  title: 'Grüne Gasse 22',
  sources: [G01],
  z: 60.5,
  a: [230.2, 17.9],
  b: [239.9, 11.4],
  c: [244.9, 19.1],
  d: [235.4, 25.3],
  eave: 7.4,
  ridge: 12.2,
  wall: P('#7f5248', 'brick'),
  roof: P('#a4553a', 'roof-tile'),
  rows: [
    { z: 1.35, h: 1.75, w: 0.75, at: [1.75, 2.9, 8.7, 9.85], sill: P('#5e4038', 'stone'), lintel: P('#734a40', 'brick') },
    { z: 4.7, h: 1.6, w: 0.95, at: [2.35, 9.4], sill: P('#5e4038', 'stone') },
    { z: 2.95, h: 4, w: 1.15, arch: 0.35, bars: [1, 4], at: [5.95], around: CREAM, frame: '#ded6b8', room: 'dark' },
  ],
  doors: [{ u: 5.95, w: 1.45, h: 2.5, deep: 0.45, reveal: CREAM, leaf: P('#4c4a3c', 'paint') }],
  dormers: [2.3, 5.95, 9.5].map(u => ({
    u,
    w: 2.5,
    d: 0.5,
    z0: 7.8,
    z1: 9.1,
    rise: 0.45,
    cheek: P('#a04f37', 'roof-tile'),
    front: P('#57494a', 'paint'),
    lid: P('#a4553a', 'roof-tile'),
    win: spread(2, 1.1, 0.95),
  })),
  chimneys: [
    [0.4, 0.9, 0.9],
    [11.2, 0.8, 0.9],
  ],
  pipes: [11.55],
})
/** Light brick, a stack of zinc-framed French windows on the left, two tall zinc dormers. */
export const g23 = haus({
  title: 'Grüne Gasse 23',
  sources: [G01],
  z: 60.6,
  a: [239.9, 11.4],
  b: [247.6, 6.1],
  c: [251, 11.4],
  d: [243.7, 17.3],
  eave: 7.4,
  ridge: 11.8,
  k: 0.45,
  wall: P('#836657', 'brick'),
  roof: P('#a4553a', 'roof-tile'),
  rows: [
    { z: 0.35, h: 2.75, w: 1.3, at: [2.05], sashes: 2, bars: [1, 2], frame: '#8b9194' },
    { z: 3.95, h: 2.55, w: 1.3, at: [2.05], sashes: 2, frame: '#8b9194' },
    { z: 1.55, h: 1.5, w: 0.75, at: [5.3], frame: '#8b9194', sill: P('#5e4a40', 'stone') },
    { z: 2.65, h: 0.65, w: 0.75, at: [7.95], frame: '#8b9194', sill: P('#5e4a40', 'stone') },
    { z: 5, h: 1.45, w: 0.8, at: [5.35, 8.1], frame: '#8b9194', sill: P('#5e4a40', 'stone') },
  ],
  doors: [{ u: 7.95, w: 1.05, h: 2.15, deep: 0.5, reveal: P('#6d5548', 'brick'), leaf: P('#5e6467', 'metal') }],
  dormers: [3.9, 6.9].map(u => ({
    u,
    w: 1.7,
    d: 0.35,
    z0: 7.7,
    z1: 10,
    cheek: ZINC,
    lid: ZINC,
    win: spread(1, 0, 1.15),
    frame: '#8b9194',
  })),
  pipes: [0.1, 9.25],
  metal: ZINC,
  over: 0.55,
  more(out, f, _L, fine) {
    clad(out, f, 1.4, 2.7, 3.1, 3.95, 0.02, ZINC, [])
    if (!fine) return
    rail(out, f, 1.4, 2.7, 4, 4.95, 0.12, ZINC, 0.11)
    rail(out, f, 1.4, 2.7, 0.4, 1.3, 0.12, ZINC, 0.11)
  },
})
const row = (L: number, z: number, step = 2.7) => ({ z, h: 1.5, w: 1.05, at: evenly(L, step, 1.6), sill: P('#6e6a64', 'stone') })
export const g7 = haus({
  title: 'Grüne Gasse 7',
  sources: [],
  z: 60.1,
  a: [168.7, 80.3],
  b: [182.4, 72],
  c: [188.1, 81.5],
  d: [174.3, 89.7],
  eave: 9.6,
  rear: 9.1,
  ridge: 13.3,
  k: 0.31,
  wall: P('#a2473a'),
  roof: P('#96523b', 'roof-tile'),
  rows: [{ ...row(16, 1.3), at: evenly(16, 2.7, 1.6).filter((_, i) => i !== 2) }, ...[4.2, 7.1].map(z => row(16, z))],
  left: [1.3, 4.2, 7.1].map(z => row(10.9, z, 3)),
  right: [1.3, 4.2, 7.1].map(z => row(11, z, 3)),
  doors: [{ u: evenly(16, 2.7, 1.6)[2], w: 1.1, h: 2.3, deep: 0.3, reveal: P('#8d8578', 'stone'), leaf: P('#4a3a30', 'wood') }],
})
export const a33 = haus({
  title: 'Aegidiistraße 33',
  sources: [],
  z: 56.4,
  a: [35.3, 32.7],
  b: [23.4, 39.4],
  c: [18.8, 31.4],
  d: [30.4, 24],
  eave: 11.3,
  ridge: 16.2,
  wall: P('#5f423c', 'brick'),
  roof: P('#774537', 'roof-tile'),
  // no window where the door is
  rows: [1.4, 5, 8.35].map(z => row(13.6, z)).map((r, i) => (i ? r : { ...r, at: r.at.filter(u => Math.abs(u - 4) > 1.4) })),
  right: [
    ...[5, 8.35].map(z => row(9.2, z, 2.9)),
    { z: 0.7, h: 2.3, w: 2.6, at: [2.4, 6.8], sashes: 2, frame: '#4a4a48', room: 'shop' as const },
    { z: 11.9, h: 1.4, w: 0.95, at: [3.6, 5.6] },
  ],
  left: [5, 8.35].map(z => row(9.4, z, 3.4)),
  doors: [{ u: 1.4 + 2.6, w: 1.05, h: 2.25, reveal: P('#a89a82', 'stone'), leaf: P('#4b382a', 'wood'), around: P('#a89a82', 'stone') }],
  dormers: [2.55, 6.55, 10.6].map(u => ({ u, w: 1.7, d: 0.35, z0: 11.5, z1: 13.35, cheek: ZINC, lid: ZINC, win: spread(1, 0, 1.1) })),
  chimneys: [
    [6.5, 0.9, 0.9],
    [9.5, 0.9, 0.9],
  ],
})
