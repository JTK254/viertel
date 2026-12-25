// Breite Gasse 1, 34, 35, 39, 45, 47 and 49/50: ordinary houses whose fronts a free photo shows.
//
// Places along the fronts: photo b01 (2019) for the western end, n01 (2009) for 34, 35 and 39. The cameras were solved from known
// house corners, which they hit within 2 and 6 pixels; good to about 0.3 m. Roofs and dormers: surface model and aerial picture.
// 34 and 35: the survey takes the lid of the slate dormer for the eaves; the photo shows them level with those of the church.
// ASSUMED: every back; of 39 the photo shows the first third, the rest repeats it; the name on the sign of no. 1.
import type { Paint } from '../../../../../kit/mesh.ts'
import { clad, haus } from './haus.ts'

const B01 = 'https://commons.wikimedia.org/wiki/File:Breite_Gasse,_1,_Mitte,_Münster.jpg, GeorgDerReisende, CC BY-SA 4.0',
  N01 = 'https://commons.wikimedia.org/wiki/File:NAK_Münster1.JPG, Taurus65, 2009, CC BY 3.0'
const B03 = 'https://commons.wikimedia.org/wiki/File:Breite_Gasse_46_Wohnhaus_A_IMG_0806.jpg, RoxFuchs, 2019, CC BY-SA 4.0'
const P = (
  tint: string,
  mat: 'plaster' | 'paint' | 'stone' | 'metal' | 'roof-tile' | 'roof-slate' | 'wood' | 'brick' | 'concrete' = 'plaster',
) => ({ mat, tint }) as Paint
const spread = (n: number, step: number, w: number): [number, number][] =>
  Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * step, w])
const PALE = P('#b3aa97', 'stone'),
  OCHRE = P('#ab9160', 'stone'),
  SLATE = P('#474a4f', 'roof-slate')

/**
 * Brown-red brick with narrow windows in frames of ochre stone, a stone band over the ground floor, a wide shingled dormer.
 * Photo b03 (2019) shows the 1.5 m next to 46, square on: heights measured there against 46, good to 0.15 m. Roof and dormer: surface
 * model. ASSUMED: the other four axes repeat the visible one, the door in the middle, the back.
 */
export const b45 = haus({
  title: 'Breite Gasse 45',
  sources: [B03],
  z: 59.2,
  a: [165.2, 138.18],
  b: [157.66, 143.29],
  c: [150.56, 133.2],
  d: [157.82, 128.33],
  eave: 9.75,
  rear: 12.1,
  ridge: 16.4,
  k: 0.47,
  wall: P('#775046', 'brick'),
  roof: P('#4c433f', 'roof-tile'),
  base: { paint: P('#a3916f', 'stone'), h: 1.05, proud: 0.04 },
  rows: [
    { z: 1.15, h: 1.75, w: 0.75, at: [0.95, 2.75, 6.35, 8.15], around: OCHRE },
    { z: 4.4, h: 1.87, w: 0.68, at: [0.95, 2.75, 4.55, 6.35, 8.15], around: OCHRE, frame: '#f0efea' },
    { z: 7.5, h: 1.2, w: 0.66, at: [0.95, 2.75, 4.55, 6.35, 8.15], around: OCHRE, frame: '#f0efea' },
  ],
  doors: [{ u: 4.55, w: 1.05, h: 2.65, deep: 0.3, reveal: OCHRE, leaf: P('#5d3a24', 'wood'), around: OCHRE }],
  behind: [1.4, 4.4, 7.5].map(z => ({ z, h: 1.4, w: 1, at: [1.5, 4.4, 7.3] })),
  dormers: [
    {
      u: 4.35,
      w: 5.5,
      d: 0.6,
      z0: 10.2,
      z1: 12.25,
      rise: 0.6,
      cheek: P('#4a3b35', 'roof-slate'),
      lid: P('#4c433f', 'roof-tile'),
      win: spread(4, 1.25, 0.95),
    },
  ],
  pipes: [8.98],
  metal: P('#41342e', 'metal'),
  more(out, f, L, fine) {
    if (!fine) return
    const m = out.m
    f.block(m, 0, 2.92, L, 3.46, 0, 0.05, OCHRE)
    f.block(m, 0, 3.44, L, 3.58, 0, 0.13, OCHRE)
    // upright bricks over the windows of the first floor; brown shutters behind the ground floor windows
    for (const u of [0.95, 2.75, 4.55, 6.35, 8.15]) f.block(m, u - 0.55, 6.4, u + 0.55, 6.65, 0, 0.012, P('#6b4238', 'brick'))
    for (const u of [0.95, 2.75, 6.35, 8.15])
      for (let i = 0; i < 14; i++) f.block(m, u - 0.37, 1.16 + i * 0.124, u + 0.37, 1.27 + i * 0.124, -0.12, -0.09, P('#7a4527', 'wood'))
    f.block(m, 0, 9.12, L, 9.4, 0, 0.1, P('#51443c', 'paint'))
  },
})

/** Red brick, two storeys, a long dormer over most of the roof. */
export const b1 = haus({
  title: 'Breite Gasse 1',
  sources: [B01],
  z: 58.8,
  a: [141.9, 162.7],
  b: [154.6, 153.9],
  c: [160.9, 162.8],
  d: [148, 171.3],
  eave: 7.35,
  ridge: 14.2,
  wall: P('#7f4d45', 'brick'),
  roof: P('#8c5039', 'roof-tile'),
  rows: [
    { z: 1, h: 2.55, w: 1.7, at: [1.85], sashes: 2, around: PALE, room: 'shop' },
    { z: 1.9, h: 1.6, w: 1.6, at: [8.15, [11.2, 0.95]], around: PALE },
    { z: 5.1, h: 1.6, w: 1.6, at: [2.2, [5.05, 0.95], 7.9, [10.9, 0.95], [13.6, 0.95]], around: PALE, sill: P('#5b3f39', 'stone') },
  ],
  doors: [
    { u: 4.5, w: 1.3, h: 3.05, deep: 0.5, reveal: PALE, leaf: P('#8b8574', 'paint') },
    { u: 14.25, w: 1.05, h: 2.7, deep: 0.25, reveal: P('#4c3a36', 'brick'), leaf: P('#2e2f2e', 'paint') },
  ],
  right: [{ z: 5.1, h: 1.5, w: 1, at: [3.4, 7.4], around: PALE }],
  dormers: [
    {
      u: 7,
      w: 10.4,
      d: 0.5,
      z0: 7.7,
      z1: 9.75,
      rise: 0.55,
      cheek: P('#8f4a36', 'roof-tile'),
      front: P('#77797b', 'metal'),
      lid: P('#8c5039', 'roof-tile'),
      win: spread(7, 1.45, 1.15),
    },
  ],
  chimneys: [[15, 1, 1]],
  pipes: [15.3],
  more(out, f, _L, fine) {
    if (!fine) return
    // sign across the pavement, 3.5 m up, readable from both sides
    const x = f.at(4.05, 0, 0),
      along = (Math.atan2(f.t[0], f.t[1]) * 180) / Math.PI
    f.block(out.m, 3.98, 3.45, 4.12, 4.4, 0.15, 1.1, P('#26282a', 'metal'))
    for (const s of [-1, 1]) {
      const c = [x[0] + f.n[0] * 0.625 + f.t[0] * s * 0.08, x[1] + f.n[1] * 0.625 + f.t[1] * s * 0.08]
      out.signs.push({
        text: 'Radstube',
        at: [c[0], c[1], 3.92],
        bearing: (along + (s > 0 ? 0 : 180) + 360) % 360,
        w: 0.86,
        h: 0.8,
        kind: 'board',
        fg: '#33363a',
        bg: '#d7d9db',
      })
    }
  },
})
/** Painted brick, three storeys of narrow windows. */
export const b50 = haus({
  title: 'Breite Gasse 49 and 50',
  sources: [B01],
  z: 58.5,
  a: [141.3, 155.3],
  b: [133.5, 160.6],
  c: [127.5, 152],
  d: [135.3, 146.6],
  eave: 9.4,
  ridge: 14.95,
  wall: P('#7c4d4a', 'brick'),
  roof: P('#7c7a74', 'roof-tile'),
  rows: [
    { z: 1.35, h: 1.75, w: 0.75, at: [2.35, 3.6, 7.35, 8.45] },
    { z: 4.25, h: 1.7, w: 0.75, at: [1.6, 2.9, 4.9, 6.75, 7.85] },
    { z: 7.05, h: 1.7, w: 0.75, at: [[2.25, 1.9], 4.9, 6.75, 7.85] },
  ],
  doors: [{ u: 5.75, w: 1, h: 2.3, deep: 0.2, reveal: P('#d9d7d0'), leaf: P('#dcdcd8', 'paint'), around: P('#d9d7d0') }],
  chimneys: [[8.9, 0.9, 0.7]],
  pipes: [0.12, 9.3],
  over: 0.4,
  more(out, f, L) {
    f.block(out.m, 0, 8.72, L, 8.96, 0, 0.36, P('#d7d4cb', 'paint'))
  },
})
/** Ochre plaster, six narrow axes, one long dormer to the street and one to the yard. */
export const b47 = haus({
  title: 'Breite Gasse 47',
  sources: [B01, 'https://commons.wikimedia.org/wiki/Category:Breite_Gasse_(Münster), photo of no. 46'],
  z: 58.8,
  a: [151.6, 147.6],
  b: [141.3, 155.3],
  c: [135.3, 146.6],
  d: [145.2, 139.1],
  eave: 9.2,
  ridge: 15,
  wall: P('#dcc68c'),
  roof: P('#93513a', 'roof-tile'),
  base: { paint: P('#a89a7c'), h: 0.6 },
  rows: [
    { z: 1.35, h: 1.6, w: 0.95, at: [1.3, 3.35, 7.45, 9.5, 11.55], sill: P('#8a7a5c', 'stone') },
    ...[4.2, 7].map(z => ({ z, h: 1.6, w: 0.95, at: [1.3, 3.35, 5.4, 7.45, 9.5, 11.55], sill: P('#8a7a5c', 'stone') })),
  ],
  doors: [{ u: 5.4, w: 1.05, h: 2.35, reveal: P('#c9b57f'), leaf: P('#5d4632', 'wood') }],
  dormers: [
    {
      u: 6.3,
      w: 9.5,
      d: 0.5,
      z0: 9.6,
      z1: 11.45,
      rise: 0.2,
      cheek: P('#6d6f70', 'metal'),
      lid: P('#77736c', 'metal'),
      win: spread(6, 1.55, 1.15),
    },
  ],
  back: [
    {
      u: 5.6,
      w: 7,
      d: 1.1,
      z0: 9.9,
      z1: 11.9,
      rise: 0.2,
      cheek: P('#6d6f70', 'metal'),
      lid: P('#77736c', 'metal'),
      win: spread(4, 1.6, 1.2),
    },
  ],
  chimneys: [[0.6, 1, 0.8]],
  pipes: [12.7],
})
/** Two storeys beside the church, a tall strip of glass for the stairs, a band of slate dormers. */
export const b34 = haus({
  title: 'Breite Gasse 34',
  sources: [N01],
  z: 59.6,
  a: [196.3, 118.5],
  b: [188.8, 123.3],
  c: [183.3, 113.8],
  d: [190.8, 109.3],
  eave: 7,
  ridge: 12.4,
  wall: P('#66463f', 'brick'),
  roof: P('#726e68', 'roof-tile'),
  rows: [
    { z: 1.9, h: 1.55, w: 1.05, at: [4.2, 6.7], sill: P('#4c3833', 'stone') },
    { z: 4.7, h: 1.6, w: 1.05, at: [4.2, 6.7], sill: P('#4c3833', 'stone') },
    { z: 2.55, h: 3.45, w: 1.75, at: [1.35], sashes: 2, bars: [1, 5], frame: '#e9e9e6', room: 'dark' },
  ],
  doors: [{ u: 1.55, w: 1.7, h: 2.2, deep: 0.7, reveal: P('#5a3e38', 'brick'), leaf: P('#2f2925', 'wood') }],
  dormers: [
    { u: 5.75, w: 6.3, d: 0.2, z0: 7, z1: 9.05, rise: 0.5, cheek: SLATE, lid: P('#726e68', 'roof-tile'), win: spread(7, 0.88, 0.72) },
  ],
  chimneys: [[8.6, 0.9, 1]],
  pipes: [0.1],
  more(out, f, _L, fine) {
    clad(out, f, 0.45, 2.27, 6, 6.95, 0.02, P('#d8d5cc'), [])
    f.block(out.m, 0.4, 2.3, 3.4, 2.42, 0, 0.8, P('#a7a49b', 'concrete'))
    if (fine) f.block(out.m, 2.3, 2.42, 2.42, 7, 0, 0.12, P('#5a3e38', 'brick'))
  },
})
export const b35 = haus({
  title: 'Breite Gasse 35',
  sources: [N01],
  z: 59.5,
  a: [188.8, 123.3],
  b: [180.2, 128.7],
  c: [174.5, 118.2],
  d: [183.3, 113.8],
  eave: 7.1,
  ridge: 13.3,
  wall: P('#6b4940', 'brick'),
  roof: P('#8c4f3b', 'roof-tile'),
  rows: [
    { z: 1.9, h: 1.65, w: 1, at: [1.9, 7.6], sill: P('#4c3833', 'stone') },
    { z: 4.8, h: 1.65, w: 1, at: [1.9, 7.6], sill: P('#4c3833', 'stone') },
  ],
  doors: [
    { u: 4.8, w: 1.1, h: 2.3, deep: 0.35, reveal: P('#b8aa85', 'stone'), leaf: P('#8b8f90', 'paint'), around: P('#b8aa85', 'stone') },
  ],
  dormers: [
    { u: 5.05, w: 9.9, d: 0.2, z0: 7.1, z1: 9.2, rise: 0.5, cheek: SLATE, lid: P('#8c4f3b', 'roof-tile'), win: spread(9, 1.05, 0.78) },
  ],
  chimneys: [[9.6, 0.9, 1.1]],
  pipes: [0.1],
  more(out, f, _L, fine) {
    clad(out, f, 4.1, 5.5, 2.55, 3.35, 0.05, P('#b8aa85', 'stone'), [])
    if (fine) for (const z of [4.55, 5.35, 6.15]) f.block(out.m, 4.2, z, 5.4, z + 0.42, 0, 0.07, P('#8d8677', 'stone'))
  },
})
/** Lighter brown brick, windows upstairs in groups of three, wide white glazing below. */
export const b39 = haus({
  title: 'Breite Gasse 39',
  sources: [N01],
  z: 59.3,
  a: [180.2, 128.7],
  b: [165.2, 138.2],
  c: [159.5, 128.1],
  d: [174.5, 118.6],
  eave: 7.7,
  ridge: 12.3,
  wall: P('#6f564b', 'brick'),
  roof: P('#754033', 'roof-tile'),
  rows: [
    { z: 4.75, h: 1.65, w: 0.95, at: [1.6, 3.2, 4.8, 7.3, 8.9, 10.5, 12.9, 14.5, 16.1], sill: P('#574239', 'stone') },
    { z: 0.6, h: 2.45, w: 4, at: [3.3, 14.4], sashes: 4, bars: [1, 2], frame: '#e6e6e2', room: 'office' },
  ],
  doors: [
    {
      u: 8.9,
      w: 1.8,
      h: 2.5,
      deep: 0.4,
      reveal: P('#5f493f', 'brick'),
      leaf: P('#4c5154', 'metal'),
      glass: { frame: '#e6e6e2', sashes: 2 },
    },
  ],
  dormers: [2.95, 11.4].map(u => ({
    u,
    w: 2.4,
    d: 1.2,
    z0: 8.6,
    z1: 10.4,
    cheek: P('#6d6f70', 'metal'),
    lid: P('#8b8c88', 'metal'),
    win: spread(2, 1.1, 1),
  })),
  pipes: [0.1, 17.6],
  metal: P('#c9c9c5', 'metal'),
})
