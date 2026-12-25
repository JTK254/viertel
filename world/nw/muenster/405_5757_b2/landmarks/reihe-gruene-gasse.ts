// Neighbouring houses, put together here: a block may name eight landmarks, and these belong side by side.
import { landmark } from '../../../../../kit/landmark.ts'
import { gruene } from './gauben.ts'
import a from './gymnasium.ts'
import { g7, g20, g22, g23 } from './haeuser-gruene-gasse.ts'
import { s29, yard29 } from './schuetzenstrasse-29.ts'
import { row } from './teile.ts'

export default landmark(
  row('Grüne Gasse: Annette-von-Droste-Hülshoff-Gymnasium, 7, 20, 22 and 23, Schützenstraße 29', [
    a,
    g7,
    g20,
    g22,
    g23,
    gruene,
    ...s29,
    yard29,
  ]),
)
