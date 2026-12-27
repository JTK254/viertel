// Aegidiistraße 16. The survey has it as a flat block of 9 m; the official surface model shows an ordinary house between its
// neighbours: eaves 11.8 m above the street, ridge 16.5 m, 6.6 m behind the front.
// Colour, dark ground floor, the glazed door and three rows of tall windows, the top one right under the eaves: photo a06, which shows
// the third beside no. 14. ASSUMED: the rest repeats that axis; the balconies further right are left out, because the photo cuts them off.
import type { Paint } from '../../../../../kit/mesh.ts'
import { haus } from './haus.ts'

const SILL: Paint = { mat: 'stone', tint: '#7d8296' },
  GLASS = { sashes: 2, frame: '#f0f0ee' }
export default haus({
  title: 'Aegidiistraße 16',
  sources: ['https://commons.wikimedia.org/wiki/File:Aegidiistraße_14,_1,_Mitte,_Münster.jpg, GeorgDerReisende, CC BY-SA 4.0'],
  z: 58.3,
  // the first two corners are those of no. 14, so that no slit stays open between the houses
  a: [135.8, 189.9],
  b: [128.4, 181],
  c: [140, 172.3],
  d: [144.6, 182.9],
  eave: 11.8,
  ridge: 16.5,
  wall: { mat: 'plaster', tint: '#8f9cc4' },
  roof: { mat: 'roof-tile', tint: '#8a4733' },
  ends: { mat: 'brick', tint: '#7a4a3c' },
  base: { paint: { mat: 'plaster', tint: '#5d5f63' }, h: 3.3 },
  rows: [
    { z: 0.95, h: 1.95, w: 2.2, at: [5.9, 9.4], sashes: 2, frame: '#f0f0ee', room: 'office' },
    ...[3.75, 6.6].map(z => ({ z, h: 2.3, w: 1.8, at: [2.4, 5.9, 9.4], ...GLASS, sill: SILL })),
    { z: 9.45, h: 2.1, w: 1.8, at: [2.4, 5.9, 9.4], ...GLASS, sill: SILL },
  ],
  doors: [
    {
      u: 2.4,
      w: 1.9,
      h: 2.6,
      deep: 0.35,
      reveal: { mat: 'plaster', tint: '#5d5f63' },
      leaf: { mat: 'metal', tint: '#3a3e42' },
      glass: { frame: '#f0f0ee', sashes: 2 },
    },
  ],
  pipes: [11.4],
})
