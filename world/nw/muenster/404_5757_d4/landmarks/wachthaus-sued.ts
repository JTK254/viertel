// The southern gate house, Schlossplatz 1: the northern one, mirrored. The house itself is drawn in wachthaus.ts.
import { landmark } from '../../../../../kit/landmark.ts'
import { wachthaus } from './wachthaus.ts'

export default landmark({
  title: 'Südliches Wachthaus',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Schlossplatz_01_S%C3%BCdliches_Wachthaus_A_IMG_3070.jpg',
    'https://commons.wikimedia.org/wiki/File:Schlossplatz_01_S%C3%BCdliches_Wachthaus_B_IMG_3068.jpg',
    'https://commons.wikimedia.org/wiki/File:Schlossplatz_01_S%C3%BCdliches_Wachthaus_C_IMG_3071.jpg',
    'official survey and 3D mesh of Land NRW (outline, eaves and ridge)',
  ],
  at: [155.12, 75.88],
  bearing: 183.9,
  z: 59.13,
  build: c =>
    wachthaus(
      {
        side: -1,
        A: 18.2,
        B: 18.07,
        W1: 9.85,
        W2: 9.83,
        ridge: 9.53,
        ground: 0,
        chimneys: [
          [12.4, 4.7, 0.85, 1.5, 10.17],
          [5.7, 4.8, 0.65, 1.1, 10.17],
          [4.98, 12.43, 0.75, 0.95, 10.0],
        ],
        bins: [
          [8.65, true, '#2c3033'],
          [7.2, true, '#26418f'],
          [6.1, false, '#2b5a94'],
        ],
      },
      c,
    ),
})
