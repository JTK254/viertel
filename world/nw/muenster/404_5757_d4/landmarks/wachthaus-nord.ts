// The northern gate house, Schlossplatz 6. The house itself is drawn in wachthaus.ts.
import { landmark } from '../../../../../kit/landmark.ts'
import { wachthaus } from './wachthaus.ts'

export default landmark({
  title: 'Nördliches Wachthaus',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Schlossplatz_06_N%C3%B6rdliches_Wachthaus_A_IMG_3061.jpg',
    'https://commons.wikimedia.org/wiki/File:Schlossplatz_06_N%C3%B6rdliches_Wachthaus_B_IMG_3058.jpg',
    'official survey and 3D mesh of Land NRW (outline, eaves and ridge)',
  ],
  at: [162.84, 192.85],
  bearing: 3.4,
  z: 59.25,
  build: c =>
    wachthaus(
      {
        side: 1,
        A: 18.08,
        B: 17.87,
        W1: 9.71,
        W2: 9.96,
        ridge: 9.75,
        ground: -0.13,
        chimneys: [
          [11.6, 4.86, 2.4, 0.9, 10.7],
          [6.5, 4.86, 0.9, 0.7, 10.6],
          [4.98, 12.4, 0.8, 1.1, 10.6],
        ],
        bins: [
          [8.5, true, '#2c3033'],
          [7.05, true, '#26418f'],
        ],
      },
      c,
    ),
})
