// Two houses at the east end of the block: the large building between Alter Steinweg and Mauritzstraße, and Salzstraße 40.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { V3 } from '../../../../../kit/mesh.ts'
import { eckhaus } from './alter-steinweg-ost-eckhaus.ts'
import { halle } from './alter-steinweg-ost-halle.ts'

const AT: V3 = [238, 170, 60.9],
  commons = (n: string) => 'https://commons.wikimedia.org/wiki/File:' + n.replaceAll(' ', '_')
export default landmark({
  title: 'Alter Steinweg Ost und Salzstraße 40',
  sources: [
    'Geobasis NRW: aerial picture, 1 m surface model, buildings (dl-de/zero-2-0)',
    commons('Salzstraße40-41 Geschaeft A IMG 0554.jpg'),
    commons('Salzstraße40-41 Geschaeft B IMG 0557.jpg'),
    commons('Münster-Kiffe Pavillion-WUS00746.jpg'),
    commons('Münster-Kiffe Pavillion-WUS00747.jpg'),
    commons('Münster, Mauritzstraße -- 2017 -- 3336.jpg'),
    commons('Münster, Mauritzstraße -- 2017 -- 3339.jpg'),
  ],
  at: [AT[0], AT[1]],
  z: AT[2],
  bearing: 180,
  // both are drawn in metres of the block and above sea level, like the survey
  build: ({ fine }) => new Part().put(halle(fine), [-AT[0], -AT[1], -AT[2]]).put(eckhaus(fine), [-AT[0], -AT[1], -AT[2]]),
})
