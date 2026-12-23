// The city library of Münster, Bolles+Wilson, 1993: two bodies like ship's hulls and a lane between them that points at the
// tower of St. Lamberti. North of the lane the long house with its café, its white gate and a keel of brown copper; south of it
// the bow-shaped house on two steel columns; a copper bridge joins them.
// Outline and heights come from the official survey. What the survey does not know (the canopy, the folds of the copper, the
// windows) was measured in eight free photos whose viewpoints were worked out from surveyed corners, good to about 0.2 m.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import { north } from './stadtbuecherei-nord.ts'
import { south } from './stadtbuecherei-sued.ts'

/** Middle of the lane, and the height of its paving above sea level. */
const AT: [number, number] = [185, 49],
  GROUND = 61.2

export default landmark({
  title: 'Stadtbücherei',
  sources: [
    'survey and aerial picture, Geobasis NRW',
    'https://commons.wikimedia.org/wiki/File:Muenster,Stadtb%C3%BCcherei9477.JPG',
    'https://commons.wikimedia.org/wiki/File:Stadtbuecherei_MS.jpg',
    'https://commons.wikimedia.org/wiki/File:Stadtb%C3%BCcherei_M%C3%BCnster_02.JPG',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Alfred-Flechtheim-Platz_(und_Stadtb%C3%BCcherei)_--_2014_--_6873.jpg',
    'https://commons.wikimedia.org/wiki/File:Stadtb%C3%BCcherei_M%C3%BCnster_(36810403780).jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster_(Westfalen)_Stadtb%C3%BCcherei.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Stadtb%C3%BCcherei_--_2022_--_0873.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster_1858.JPG',
    'https://commons.wikimedia.org/wiki/File:Stadtb%C3%BCcherei_M%C3%BCnster_-_Infotag_Digitales_Engagement.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Stadtbuecherei_7218.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Germany_-_panoramio_(29).jpg',
    'https://commons.wikimedia.org/wiki/File:Tom_Otterness_%C3%9Cberfrau_2.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Skulptur_%22%C3%9Cberfrau%22_--_2020_--_3348.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_KiffePavillon_7212.jpg',
    'https://commons.wikimedia.org/wiki/File:Stadtb%C3%BCcherei_M%C3%BCnster_01.JPG',
    'https://commons.wikimedia.org/wiki/File:Stadtb%C3%BCcherei_M%C3%BCnster_Innen_01.jpg',
    'https://commons.wikimedia.org/wiki/File:Stadtb%C3%BCcherei_M%C3%BCnster_Innen_03.jpg',
    'https://commons.wikimedia.org/wiki/File:Stadtb%C3%BCcherei_M%C3%BCnster_Caf%C3%A9_Colibri.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster-Rosenmontag-2023-06543.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Stadtbuecherei_7219.jpg',
  ],
  at: AT,
  bearing: 180,
  z: GROUND,
  build({ fine }) {
    // both houses are written in block metres and metres above sea level; this moves them to the origin of the landmark
    const out = new Part()
    for (const house of [north(fine), south(fine)]) out.put(house, [-AT[0], -AT[1], -GROUND])
    return out
  },
})
