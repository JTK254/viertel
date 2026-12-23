import { landmark, Part } from '../../../../../kit/landmark.ts'
import { newHouse } from './lwl-museum-new.ts'
import { oldHouse } from './lwl-museum-old.ts'

// Two houses that work as one museum: the stone front of 1908 at Domplatz and the long new house of 2014 beside and
// behind it. The new one is not in the building survey yet and lies almost wholly in the next block, 405_5757_b3. It
// cannot be cut at the edge, so it stands here complete.
export default landmark({
  title: 'LWL-Museum für Kunst und Kultur',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Muenster_LWL_Museum_fuer_Kunst_und_Kultur_36.jpg',
    'https://commons.wikimedia.org/wiki/File:LWL-Museum_Münster_(2014).jpg',
    'https://commons.wikimedia.org/wiki/File:LWL-Museum_für_Kunst_und_Kultur_Münster,_Neubau-1034.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Pferdegasse_6.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_LWL-Museum_für_Kunst_und_Kultur_--_2020_--_8332.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_LWL-Museum_für_Kunst_und_Kultur_--_2018_--_0521.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_LWL-Museum_für_Kunst_und_Kultur_--_2018_--_3408.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_LWL-Museum_für_Kunst_und_Kultur_--_2022_--_0133-7.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster-LWL-Museum_Kunst_und_Kultur_DSC8247-Pano.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Landesmuseum_7123.jpg',
    'https://commons.wikimedia.org/wiki/File:County_Museum_Münster.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_LWL-Landesmuseum_--_2020_--_7966.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_LWL-Landesmuseum_für_Kunst_und_Kultur_--_2020_--_8730.jpg',
    'https://commons.wikimedia.org/wiki/File:Hugo_Lederer,_Hl.Georg,1908,Münster(1).jpg',
    'https://commons.wikimedia.org/wiki/File:Dreharbeiten_Tatort_Die_chinesische_Prinzessin_Landesmuseum_Münster.JPG',
    'https://commons.wikimedia.org/wiki/File:WestfLandesmuseum.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster2018_(75).JPG',
    'https://commons.wikimedia.org/wiki/File:Münster2018_(110).JPG',
    'https://commons.wikimedia.org/wiki/File:Münster_(Westfalen)_(34991972284).jpg',
    'https://commons.wikimedia.org/wiki/File:Lederer-St.Georg-Münster-1908.jpg',
    'https://commons.wikimedia.org/wiki/File:LWL-Museum_für_Kunst_und_Kultur2018_(75).JPG',
    'https://commons.wikimedia.org/wiki/File:LWL-Museum_für_Kunst_und_Kultur2018_(103).JPG',
    'https://commons.wikimedia.org/wiki/File:Münster,_LWL-Museum_für_Kunst_und_Kultur_--_2016_--_2391.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_LWL-Museum_für_Kunst_und_Kultur_--_2018_--_0761.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster-LWL-Museum_Kunst_und_Kultur_DSC8255.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster-LWL-Museum_Kunst_und_Kultur_DSC8256.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster-LWL-Museum_Kunst_und_Kultur_DSC8257.jpg',
    'https://commons.wikimedia.org/wiki/File:LWL_-_Landesmuseum_für_Kunst_und_Kulturgeschichte,_Westfälisches_Landesmuseum,_Bibliothek.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_LWL-Museum_für_Kunst_und_Kultur,_(ehemaliger)_Eingang_--_2022_--_0139.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_LWL-Museum_für_Kunst_und_Kultur,_Blick_auf_den_Dom_--_2020_--_6715-7.jpg',
    'Geobasis NRW: building survey, surface model (DOM) and aerial picture, dl-de/zero-2-0',
  ],
  // block metres as they are: x east, y north; z = 0 is the floor of the museum, 60.00 m above sea level
  at: [0, 0],
  bearing: 180,
  z: 60,
  build({ fine }) {
    const out = new Part()
    out.put(newHouse(fine), [0, 0, 0])
    out.put(oldHouse(fine), [0, 0, 0])
    return out
  },
})
