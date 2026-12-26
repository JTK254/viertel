// Government building, Domplatz 1 to 3: a hall of glass between two wings of travertine, and the parts behind it.
// Everything lies on one grid of courses (domplatz-1-stein.ts). Lettering, flags and works of art are left out.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import { eastWing, westWing } from './domplatz-1-fluegel.ts'
import { hall } from './domplatz-1-halle.ts'
import { rear } from './domplatz-1-hinten.ts'
import { SITE } from './domplatz-1-plan.ts'
import { site } from './markt-parts.ts'

export function build(fine: boolean): Part {
  const out = new Part()
  westWing(out, fine)
  eastWing(out, fine)
  hall(out, fine)
  rear(out, fine)
  return out
}
export default landmark({
  title: 'Bezirksregierung, Domplatz 1–3',
  sources: [
    'Geobasis NRW: building models, terrain and aerial picture',
    // by day: hall from the front, west wing from the corner, east wing and hall from the east, side to the lane
    'https://commons.wikimedia.org/wiki/File:20230520_xl_1910_Bezirksregierung,_Bibliothek_2.jpg',
    'https://commons.wikimedia.org/wiki/File:20230520_xl_1910_Bezirksregierung,_Bibliothek.jpg',
    'https://commons.wikimedia.org/wiki/File:Geb%C3%A4ude_der_Bezirksregierung_M%C3%BCnster_am_Domplatz.JPG',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Geisbergweg_--_2016_--_4191.jpg',
    // in the evening: what stands in the hall and behind the strips of glass
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Freiherr-vom-Stein-Haus_--_2021_--_8925-7.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Freiherr-vom-Stein-Haus_--_2021_--_9007-11.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Freiherr-vom-Stein-Haus_--_2021_--_9042-6.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Bezirksregierung_M%C3%BCnster_--_2023_--_9225-7.jpg',
    // from the tower of the town house: roofs and the parts behind
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster-Blick_vom_Stadhaus-WUS09935.jpg',
  ],
  ...site(...SITE),
  build: ({ fine }) => build(fine),
})
