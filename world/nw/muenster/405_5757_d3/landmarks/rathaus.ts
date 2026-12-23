// Historisches Rathaus and Stadtweinhaus on Prinzipalmarkt, two houses in one landmark.
// Seen from the market: x runs from north (−) to south (+), the front looks to −y, z = 0 is the pavement before the middle column
// (60.25 m above sea level). Ground plan, ridges and the stair tower follow the official survey; heights of the two gables come
// from photos taken from known spots, because the survey only knows the roofs behind them.
//
// Who made the figures. The front was finished in 1954, its figures are new creations of the rebuilding (city of Münster, page on the
// Bürgerhalle). The Stadtmuseum names their maker: Aloys Röhr (1887 to 1 March 1953) made the models for all figures of the gable except
// the king and the three coats of arms, and the town hall's crouching creatures, monkeys and dragons (press release of 9 July 2009).
// He died more than 70 years ago, so they may stand here, as free formulas and not as copies. Nobody could be found who made the king:
// his niche is empty. The arms are heraldry. The capitals of the arcade carry figures of 1963/64, perhaps by Paul Waldow, who died in 1972
// (press release of 5 January 1999); here they have leaves.
// The figures of the Stadtweinhaus are explained in rathaus-weinhaus.ts.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import { rathausBody } from './rathaus-body.ts'
import { rathausFront } from './rathaus-front.ts'
import { bridge, weinhaus } from './rathaus-weinhaus.ts'

export default landmark({
  title: 'Historisches Rathaus und Stadtweinhaus',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Münster,_Stadtweinhaus_und_historisches_Rathaus_--_2020_--_4104-6.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Historisches_Rathaus_--_2021_--_8955-7.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Historisches_Rathaus_--_2018_--_1211-29.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Historisches_Rathaus,_Giebel_--_2021_--_1800.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Historisches_Rathaus,_Fenster_--_2021_--_1803.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Prinzipalmarkt,_Historisches_Rathaus,_Giebel_--_2021_--_9481.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Historisches_Rathaus,_Geschäftshaus_und_Stadthausturm_--_2025_--_8777.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Prinzipalmarkt,_Stadtweinhaus_und_Rathaus_--_2023_--_7969-73.jpg',
    'https://commons.wikimedia.org/wiki/File:MuensterRathausBackside.jpg',
    'https://commons.wikimedia.org/wiki/File:MuensterRathausAnbauBogenhalle.jpg',
    'https://commons.wikimedia.org/wiki/File:MuensterRathausKapitellAussen.jpg',
    'https://commons.wikimedia.org/wiki/File:MuensterRathausGrundrissErdgeschoss1815.jpg',
    'https://commons.wikimedia.org/wiki/File:Chillida_-Toleranz_durch_Dialog,_Münster_(03682).jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Stadtweinhaus,_Giebel_und_Balkon_--_2020_--_4099.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster-100725-16062-Stadtweinhaus.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster-100725-16095-Stadtweinhaus.jpg',
    'https://commons.wikimedia.org/wiki/File:Denkmäler_deutscher_Renaissance_-_Band3_-_0130.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Historisches_Rathaus_--_2014_--_4704-8.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Historisches_Rathaus,_Giebel_--_2020_--_4096.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Historisches_Rathaus,_Giebelfiguren_--_2019_--_3573.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster-100725-16055-Rathaus.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster-100725-16096-Stadtweinhaus-cor.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Prinzipalmarkt,_Stadtweinhaus_--_2017_--_3325.jpg',
    'https://commons.wikimedia.org/wiki/File:Chillida_-Toleranz_durch_Dialog,_Münster_(03701).jpg',
    'https://commons.wikimedia.org/wiki/File:MuensterRathaus1900.jpg',
    'https://www.presse-service.de/data.aspx/static/734850.html',
    'https://www.presse-service.de/data.aspx/static/729105.html',
    'https://www.presse-service.de/data.aspx/static/11201.html',
    'https://www.stadt-muenster.de/tourismus/sehenswertes/altstadt/rathaus-stadtweinhaus/ausstellung-buergerhalle',
    'https://de.wikipedia.org/wiki/Rathaus_Münster',
    'Max Geisberg, Die Stadt Münster, volume 3, 1934, pages 313 to 323: https://digital.ub.uni-paderborn.de/download/pdf/8321941.pdf',
    'Ground plan, ridges and stair tower: building survey LoD2 and aerial picture, Geobasis NRW',
  ],
  at: [-21.54, 162.425],
  bearing: 293.64,
  z: 60.25,
  build({ fine }) {
    const out = new Part()
    rathausFront(out, fine)
    rathausBody(out, fine)
    out.put(weinhaus(fine), [-17.53, 5.82, 0], 0.1002)
    bridge(out, fine)
    return out
  },
})
