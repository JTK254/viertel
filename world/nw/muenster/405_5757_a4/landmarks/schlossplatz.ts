// The houses that look at Schlossplatz: the lecture hall, no. 38 and the Vom-Stein-Haus.
import halle from './hoersaalgebaeude.ts'
import { row } from './row.ts'
import no38 from './schlossplatz-38.ts'
import stein from './vom-stein-haus.ts'

export default row('Schlossplatz, east side', [55, 120], 57, [halle, no38, stein])
