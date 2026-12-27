// Neighbouring houses, put together here: a block may name eight landmarks, and these belong side by side.
import { landmark } from '../../../../../kit/landmark.ts'
import a from './aegidiistrasse-51-55.ts'
import b from './aegidiistrasse-50.ts'
import { h46, h48, h58, h60, h62 } from './haeuser-aegidii.ts'
import { row } from './teile.ts'

export default landmark(row('Aegidiistraße 46, 48 to 56 and 58 to 62', [a, b, h46, h48, h58, h60, h62]))
