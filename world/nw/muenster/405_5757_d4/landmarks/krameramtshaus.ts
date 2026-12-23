// Krameramtshaus (1589), guild house of the merchants, with Alter Steinweg 6 beside it. Together they are the Haus der Niederlande.
// Block coordinates of the walls are those of the official survey; its single huge roof is replaced by the three wings and the
// glazed courtyard that the surface model and the aerial picture show.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import { gable } from './krameramtshaus-gable.ts'
import { eastSide, northGable, roofs, solid } from './krameramtshaus-house.ts'
import { BEARING, ORIGIN } from './krameramtshaus-parts.ts'
import { sechs } from './krameramtshaus-sechs.ts'

export default landmark({
  title: 'Krameramtshaus (Haus der Niederlande)',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Münster,_Krameramtshaus_(Haus_der_Niederlande)_--_2014_--_6865.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Krameramtshaus_(Haus_der_Niederlande)_--_2014_--_6866.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Krameramtshaus_(Haus_der_Niederlande)_--_2014_--_6867.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Krameramtshaus_(Haus_der_Niederlande)_--_2022_--_4237.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Krameramtshaus_(Haus_der_Niederlande)_--_2022_--_4238.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Krameramtshaus_(Haus_der_Niederlande)_--_2022_--_0869.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Alter_Steinweg,_Giebel_--_2019_--_3595.jpg',
    'https://commons.wikimedia.org/wiki/File:Alter_Steinweg_6_Haus_der_Niederlande_A_IMG_0719.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster,Krameramtshaus9474.JPG',
    'https://commons.wikimedia.org/wiki/File:Krameramtshaus_Münster.jpg',
    'https://commons.wikimedia.org/wiki/File:Untitled1_-_panoramio_(818).jpg',
    'https://commons.wikimedia.org/wiki/File:NRW,_Munster,_Altstadt_-_Krameramtshaus.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster-Altstadt-Alter_Steinweg-Lambertikirche_und_Krameramtshaus-WUS05212.jpg',
    'Building survey LoD2, aerial picture, surface models DOM1 and nDOM50, Geobasis NRW (dl-de/zero-2-0)',
  ],
  at: [ORIGIN[0], ORIGIN[1]],
  bearing: BEARING,
  z: 61.2,
  build({ fine }) {
    const out = new Part()
    gable(out, fine)
    eastSide(out, fine)
    northGable(out, fine)
    roofs(out, fine)
    sechs(out, fine)
    solid(out)
    return out
  },
})
