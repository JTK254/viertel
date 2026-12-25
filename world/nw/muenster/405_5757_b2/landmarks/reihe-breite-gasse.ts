// Neighbouring houses, put together here: a block may name eight landmarks, and these belong side by side.
import { landmark } from '../../../../../kit/landmark.ts'
import a from './breite-gasse-32.ts'
import b from './breite-gasse-24.ts'
import { b1, b34, b35, b39, b45, b47, b50 } from './haeuser-breite-gasse.ts'
import { leezen } from './leezen.ts'
import { row } from './teile.ts'

export default landmark(
  row('Breite Gasse: New Apostolic church, 1, 24 to 27, 34, 35, 39, 45, 47, 49 and 50', [a, b, b1, b34, b35, b39, b45, b47, b50, leezen]),
)
