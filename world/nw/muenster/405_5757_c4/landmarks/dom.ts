// St.-Paulus-Dom. Built between 1225 and 1264, Paradise and Salvator front finished in the early sixteenth century.
// x runs east along the nave, y north, z = height above 59.76 m, the same numbers as in the survey.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { V2 } from '../../../../../kit/mesh.ts'
import { prism } from '../../../../../kit/shapes.ts'
import { choir } from './dom-choir.ts'
import { nave } from './dom-nave.ts'
import { paradise } from './dom-paradise.ts'
import { salvator } from './dom-salvator.ts'
import { west } from './dom-west.ts'

/** What you bump into: a few upright blocks with a flat lid. Buttresses and steps bring their own. */
const BLOCKS: [V2[], number][] = [
  // west wall and towers
  [
    [
      [-24.7, -11.1],
      [-8, -11],
      [-8, 7],
      [-25.05, 6.9],
    ],
    21.3,
  ],
  [
    [
      [-18.65, -19.6],
      [-8.1, -19.6],
      [-8.1, -9],
      [-18.65, -9],
    ],
    47,
  ],
  [
    [
      [-19.3, 5.7],
      [-8.75, 5.7],
      [-8.75, 16.3],
      [-19.3, 16.3],
    ],
    47,
  ],
  // west transept with corner piers, nave, east transept
  [
    [
      [-8.7, -22.5],
      [8.5, -22.5],
      [8.3, 12.8],
      [9.05, 12.8],
      [9.05, 18.45],
      [-8.75, 18.3],
    ],
    22,
  ],
  [
    [
      [8.4, -22.5],
      [10.1, -22.5],
      [10.1, -16.6],
      [8.4, -16.6],
    ],
    8.9,
  ],
  [
    [
      [-9.5, -22.5],
      [-8, -22.5],
      [-8, -21],
      [-9.5, -21],
    ],
    21,
  ],
  [
    [
      [8.3, -10.5],
      [61.5, -9.7],
      [61.6, 5.9],
      [8.3, 6.5],
    ],
    22,
  ],
  [
    [
      [36.6, -23.9],
      [53.45, -23.8],
      [52.6, 20],
      [36.1, 19.8],
    ],
    22,
  ],
  // aisles, with their two big buttresses
  [
    [
      [8.4, -16.8],
      [36.5, -16.5],
      [36.5, -10],
      [8.4, -10],
    ],
    13.5,
  ],
  [
    [
      [8.2, 6],
      [36.2, 6],
      [36.2, 13.3],
      [8.2, 12.8],
    ],
    13.5,
  ],
  [
    [
      [21.6, -18.4],
      [23.7, -18.4],
      [23.7, -16.5],
      [21.6, -16.5],
    ],
    10,
  ],
  [
    [
      [20.7, 12.8],
      [23.5, 12.8],
      [23.5, 14.7],
      [20.7, 14.7],
    ],
    10,
  ],
  // porch
  [
    [
      [-7.4, -34.6],
      [7.8, -34.6],
      [8.45, -34],
      [8.5, -22.4],
      [-8.05, -22.4],
      [-8.05, -33.9],
    ],
    13.2,
  ],
  // chapel in the corner, apse and ambulatory with the chapels
  [
    [
      [29.25, 13],
      [36.2, 13],
      [36.1, 19.2],
      [34.35, 20.4],
      [31.45, 20.4],
      [29.2, 17.9],
    ],
    11,
  ],
  [
    [
      [53, -16.6],
      [61.5, -16.7],
      [61.8, -17.5],
      [63.3, -20.6],
      [66.3, -21.7],
      [69.9, -20.5],
      [72.2, -17.2],
      [73.7, -15.2],
      [77.4, -14.8],
      [79.9, -11],
      [79.1, -7.3],
      [80.4, -5.4],
      [82.8, -2.3],
      [82.3, 1.8],
      [79.2, 4.1],
      [79.2, 9.5],
      [76.7, 13],
      [72.6, 13.1],
      [69.4, 11],
      [53, 13],
    ],
    11.4,
  ],
  // sacristy, chapter house, Marienkapelle, gabled house, low rooms
  [
    [
      [52, 5.9],
      [61.6, 5.9],
      [61.7, 23.2],
      [52.3, 23.8],
    ],
    18,
  ],
  [
    [
      [48.2, 24],
      [61.7, 23.2],
      [62.5, 34.7],
      [48.9, 35.9],
    ],
    14,
  ],
  [
    [
      [48.9, 35.9],
      [59.2, 35],
      [61.5, 37.4],
      [62, 41.1],
      [59.2, 44],
      [49.5, 44.6],
    ],
    13.7,
  ],
  [
    [
      [47.9, 19.4],
      [52.6, 19.2],
      [52.6, 27.6],
      [48.4, 27.8],
    ],
    11.5,
  ],
  [
    [
      [61.6, 13],
      [73.1, 13.2],
      [73.6, 21.2],
      [74.3, 21.7],
      [72.5, 25.2],
      [68.2, 33.7],
      [64.9, 40.2],
      [63, 41.5],
      [61, 41.5],
      [59.3, 35.1],
      [62.4, 34.7],
    ],
    3.6,
  ],
]

export default landmark({
  title: 'St.-Paulus-Dom',
  // storeys, windows and heights were measured in these photos, with cameras worked out from the survey
  sources: [
    'Geobasis NRW: LoD2 building model, terrain and aerial picture (outline, eaves and ridges)',
    'https://www.openstreetmap.org/#map=19/51.96300/7.62560',
    'https://commons.wikimedia.org/wiki/File:Muenster_Cathedral_nave_exterior.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_St.-Paulus-Dom,_Paradiesportal_--_2022_--_0189-90-92.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_St.-Paulus-Dom,_Salvatorgiebel_--_2025_--_9859.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster_Kathedrale_St._Paulus_Front.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Sankt_Paulus_Dom_76.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Dom_76_Schiff.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster_Kathedrale_St._Paulus_Rosette.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster_Kathedrale_St._Paulus_6.jpg',
    'https://commons.wikimedia.org/wiki/File:Paulusdom_Kapellenkranz.JPG',
    'https://commons.wikimedia.org/wiki/File:Paulusdom_Sakristei.JPG',
    'https://commons.wikimedia.org/wiki/File:Paulusdom_Di%C3%B6zesanmuseum.JPG',
    "https://commons.wikimedia.org/wiki/File:Saint_Paul's_Cathedral_of_Muenster_(9).jpg",
    'https://commons.wikimedia.org/wiki/File:Muenster_Cathedral_towers_from_the_north.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster-Altstadt-St._Paulus_Dom-Kreuzgang_DSC8455.jpg',
    'https://commons.wikimedia.org/wiki/File:Aerial_image_of_the_M%C3%BCnster_Cathedral_(view_from_the_southwest).jpg',
    'https://commons.wikimedia.org/wiki/File:20140601_121309_Paulusdom,_M%C3%BCnster_(DSC02088).jpg',
    'https://commons.wikimedia.org/wiki/File:Grundriss_Paulusdom_M%C3%BCnster.png',
  ],
  at: [54.5, 69],
  bearing: 174.5,
  z: 59.76,
  build({ fine }) {
    const out = new Part()
    west(out, fine)
    paradise(out, fine)
    salvator(out, fine)
    nave(out, fine)
    choir(out, fine)
    for (const [ring, z] of BLOCKS) prism(out.hit, ring, -0.8, z)
    return out
  },
})
