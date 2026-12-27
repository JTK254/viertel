// Bäckergasse from Schlossplatz to Krummer Timpen: the houses of its north side and the lane in front of them.
import ost from './baeckergasse-ost.ts'
import lane from './baeckergasse-strasse.ts'
import west from './baeckergasse-west.ts'
import { row } from './row.ts'

export default row('Bäckergasse', [100, 66], 57, [west, ost, lane])
