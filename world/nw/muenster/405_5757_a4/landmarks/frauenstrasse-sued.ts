// The south side of Frauenstraße, from Schlossplatz to Krummer Timpen, with the hall in the yard of no. 19.
import no11 from './frauenstrasse-11.ts'
import no15 from './frauenstrasse-15.ts'
import no19 from './frauenstrasse-19.ts'
import no21 from './frauenstrasse-21.ts'
import no24 from './frauenstrasse-24.ts'
import no26 from './frauenstrasse-26.ts'
import no9 from './frauenstrasse-9.ts'
import balkone from './frauenstrasse-balkone.ts'
import pavillon from './pavillon.ts'
import { south } from './raeder.ts'
import { row } from './row.ts'

export default row('Frauenstraße, south side', [150, 114], 57, [no26, no24, balkone, no21, no19, pavillon, no15, no11, no9, south])
