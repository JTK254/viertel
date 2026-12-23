// St. Lamberti, the church of the market and the citizens at the northern end of Prinzipalmarkt: late Gothic hall church, the tower
// rebuilt 1887–1898 with an openwork spire. The three iron cages over the clock were hung on the old tower in 1536, taken down in 1881
// and put on this one in 1898. Two fell when a bomb hit the tower in 1944; they were restored after the war.
// Frame: x runs along the nave to the east, y to the north, the origin is the axis of the tower, z = 0 the lowest surveyed corner.
// Ground plan, eaves, ridges and the tip follow the official survey; heights and widths of everything else were measured in photos.
// Left out: the light artwork "Himmelsleiter", the "Drei Irrlichter" in the cages, and all figures and reliefs.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import { nave } from './lamberti-nave.ts'
import { tower } from './lamberti-tower.ts'

export default landmark({
  title: 'St. Lamberti',
  sources: [
    'official survey (LoD2 buildings) and aerial picture, Geobasis NRW',
    'https://commons.wikimedia.org/wiki/Category:St._Lamberti_(M%C3%BCnster)',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_St.-Lamberti-Kirche_--_2014_--_7875.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_St.-Lamberti-Kirche_--_2017_--_2080.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_St.-Lamberti-Kirche_--_2020_--_9588.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_St.-Lamberti-Kirche,_NRW-Tag_--_2026_--_2206.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_St.-Lamberti-Kirche,_Turm_--_2017_--_9359.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster-Altstadt-Lambertikirchplatz_DSC8355.jpg',
    'https://commons.wikimedia.org/wiki/File:Saint_Lambertus_church_in_Muenster_(4).jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Lambertikirche_--_2014_--_8291.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_St.-Lamberti-Kirche_--_2020_--_9604.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_St.-Lamberti-Kirche,_Westportal_--_2021_--_9082.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2014_--_6858.jpg',
    'https://commons.wikimedia.org/wiki/File:Saint_Lambertus_church_in_Muenster_(3).jpg',
  ],
  at: [25, 50.1],
  bearing: 178.855,
  z: 60.29,
  build({ fine }) {
    const out = new Part()
    tower(out, fine)
    nave(out, fine)
    return out
  },
})
