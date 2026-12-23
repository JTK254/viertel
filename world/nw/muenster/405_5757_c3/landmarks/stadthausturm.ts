// The Stadthausturm, all that is left of the Stadthaus that Alfred Hensen built from 1902 to 1907: it closes Prinzipalmarkt in the south, where Klemensstraße begins.
// Seen from the west: x runs from north (−) to south (+), the front looks to −y, z = 0 is the pavement (59.8 m above sea level).
// The official survey does not have it. Place and plan come from the aerial picture and the surface model (0.5 m); all heights were
// worked out from four photos whose camera places were calculated together, and agree with the surface model to about 0.3 m.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import { gables } from './stadthausturm-gables.ts'
import { shaft } from './stadthausturm-shaft.ts'
import { spire } from './stadthausturm-spire.ts'

export default landmark({
  title: 'Stadthausturm',
  sources: [
    'https://commons.wikimedia.org/wiki/File:MuensterStadtturmWestside.jpg',
    'https://commons.wikimedia.org/wiki/File:MuensterStadtturmSouthside.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Stadthausturm_--_2014_--_0278.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Stadthausturm_--_2014_--_0279.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Stadthausturm_--_2014_--_7877.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Stadthausturm_--_2014_--_7878.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Stadthausturm_--_2014_--_7879.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Stadthausturm_--_2014_--_4754-8.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Stadthausturm_--_2017_--_2096.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Stadthausturm_--_2017_--_6864.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Stadthausturm_--_2018_--_3702.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Stadthausturm_--_2019_--_3556.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Stadthausturm_--_2019_--_3560.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Stadthausturm_--_2021_--_9465.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Stadthausturm_--_2021_--_9467.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Stadthausturm_--_2021_--_9469.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Historisches_Rathaus_und_Stadthausturm_--_2025_--_8781.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Prinzipalmarkt_--_2018_--_2414.jpg',
    'https://commons.wikimedia.org/wiki/File:2008-07-13_17.46_Münster,_Stadhausturm.JPG',
    'https://commons.wikimedia.org/wiki/File:Münster,_Stadthausturm_--_2014_--_0269.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Stadthausturm_--_2022_--_0232.jpg',
    'https://commons.wikimedia.org/wiki/File:Stadthausturm_-_Münster_-_003_-_Part_2.jpg',
    'https://commons.wikimedia.org/wiki/File:Stadthausturm_-_Münster_-_005_-_Part_4.jpg',
    'https://commons.wikimedia.org/wiki/File:Stadthausturm_-_Münster_-_007_-_Tower_detail.jpg',
    'https://commons.wikimedia.org/wiki/File:Stadthausturm_-_Münster_-_008_-_Tower_detail.jpg',
    'https://commons.wikimedia.org/wiki/File:NRW,_Munster,_Altstadt_-_Stadthausturm_03.jpg',
    'Place, plan and heights: aerial picture, surface model (nDOM50, DOM1) and terrain, Geobasis NRW',
  ],
  at: [218.1, 111.3],
  bearing: 278,
  z: 59.8,
  build({ fine }) {
    const out = new Part()
    shaft(out, fine)
    gables(out, fine)
    spire(out, fine)
    return out
  },
})
