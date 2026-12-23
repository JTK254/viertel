import { landmark, Part } from '../../../../../kit/landmark.ts'
import { wings } from './stadthaus-hoefe.ts'
import { tower } from './stadthaus-hoch.ts'
import { slab } from './stadthaus-lang.ts'

// Stadthaus 1, the city's offices, built from 1956 to 1961: the wings on Klemensstrasse first, the tower ready in April 1960, the last parts
// early in 1961. The survey has only its western wing on Klemensstrasse; this is all the rest.
// Measured in the official surface model (0.5 m grid) and aerial picture and in the outline of OpenStreetMap.
export default landmark({
  title: 'Stadthaus 1',
  sources: [
    'Geobasis NRW: surface model nDOM50 and DOM1, terrain DGM1, aerial picture (dl-de/zero-2-0)',
    'OpenStreetMap contributors: outlines, storeys, passage, trees (ODbL)',
    'Dates and facade work: LWL opinion on the value of Stadthaus 1 as a monument, paper V/0293/2016 of the city council of Münster',
    'https://commons.wikimedia.org/wiki/Category:Stadthaus_1_(Münster)',
    'https://commons.wikimedia.org/wiki/File:Münster,_Stadthaus_1_--_2017_--_9807.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Stadthaus_1_--_2022_--_0262.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Stadthaus_1_--_2022_--_0264.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Stadthaus_1,_Magnolie_--_2026_--_0561.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Altstadt,_Panorama_--_2017_--_2075-9.jpg',
    // from the air, 2014: the lawn court, the front to the Syndikatplatz, the number of fields
    'https://commons.wikimedia.org/wiki/File:Münster,_Lambertikirche_--_2014_--_8274.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Lambertikirche_--_2014_--_8278.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Lambertikirche_--_2014_--_8289.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Altstadt_--_2014_--_8298.jpg',
    'https://commons.wikimedia.org/wiki/File:Chillida_-Toleranz_durch_Dialog,_Münster_(03676).jpg',
  ],
  at: [65.8, 100.9],
  bearing: 201.9,
  z: 61,
  build({ fine }) {
    const p = new Part()
    p.put(slab(fine), [0, 0, 0])
    p.put(wings(fine), [0, 0, 0])
    // the tower's own axes start in the middle of its south wall and are turned by 2.7 degrees
    p.put(tower(fine), [13.16, 49.33, 0], (-2.7 * Math.PI) / 180)
    return p
  },
})
