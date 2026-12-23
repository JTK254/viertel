// The Clemenskirche by Johann Conrad Schlaun, 1745 to 1753, burnt out in 1944, its outside rebuilt from 1956 to 1959: a round baroque
// church of brick and pale sandstone.
// Seen from the door: front at −y, the bell tower behind the church at +y. Outline from the official survey, heights from the
// official surface model (the survey's roof shapes stop too low at the lantern), everything else measured in photos.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import { box, prism } from '../../../../../kit/shapes.ts'
import { body, SIDES } from './clemenskirche-body.ts'
import { line } from './clemenskirche-bow.ts'
import { facade } from './clemenskirche-front.ts'
import { roof } from './clemenskirche-roof.ts'
import { passage, tower, TOWER } from './clemenskirche-tower.ts'

export default landmark({
  title: 'Clemenskirche',
  // photos to measure from, three texts, and the official survey: buildings, aerial picture and surface model
  sources: [
    'https://commons.wikimedia.org/wiki/Category:Clemenskirche_(M%C3%BCnster)',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Clemenskirche_--_2017_--_9809.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Clemenskirche_--_2017_--_9811.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Clemenskirche_--_2017_--_9812.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Clemenskirche_--_2017_--_9815.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Clemenskirche_--_2017_--_9816.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Clemenskirche_--_2017_--_9817.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Clemenskirche_--_2017_--_9819.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Clemenskirche_--_2014_--_3997.jpg',
    'https://commons.wikimedia.org/wiki/File:Clemenskirche_(M%C3%BCnster)-msu-1715-.jpg',
    'https://commons.wikimedia.org/wiki/File:34_M%C3%BCnster_St._Clemenskirche_05.JPG',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster2018_(43).JPG',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Clemenskirche,_T%C3%BCrme_--_2022_--_0272.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Clemenskirche,_T%C3%BCrme_--_2022_--_0275.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Clemenskirche,_T%C3%BCrme_--_2024_--_6431.jpg',
    'https://commons.wikimedia.org/wiki/File:NRW,_Munster_-_Clemenskirche_01.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Clemenskirche_4190.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Clemenskirche.jpg',
    'https://commons.wikimedia.org/wiki/File:Clemenskirche_M%C3%BCnster_02.JPG',
    'https://de.wikipedia.org/wiki/Clemenskirche_(Münster)',
    'Max Geisberg, Die Stadt Münster, volume 6, 1941, pages 410 to 447: https://digital.ub.uni-paderborn.de/download/pdf/8324067.pdf',
    'https://www.deutsche-digitale-bibliothek.de/item/I24W5AJHLIGT7LES3TUGKRCO6AXRK4W7',
    'Geobasis NRW: LoD2 building parts, aerial picture and surface model',
  ],
  at: [185.31, 60.03],
  bearing: 81.7,
  build({ fine }) {
    const out = new Part()
    body(out, fine)
    facade(out, fine)
    roof(out, fine)
    passage(out, fine)
    out.put(tower(fine), [...TOWER.at, 0], TOWER.turn)
    box(out.hit, [...TOWER.at, -1], TOWER.foot[0] * 2, TOWER.foot[1] * 2, 26, TOWER.turn)
    prism(
      out.hit,
      line(
        SIDES.map(p => p.bow),
        40,
      ),
      -1,
      14,
    )
    return out
  },
})
