// Small things that give Annette-Allee its look: two bent steel tubes guard every lime between the parked cars, and
// weathered round timber posts keep cars off the verge in the east. The kit only has a knee-high hoop and a steel bollard.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, tube } from '../../../../../kit/shapes.ts'
import { LIMES, POSTS } from './allee-list.ts'

const STEEL: Paint = { mat: 'metal', tint: '#7b7d7b' },
  TIMBER: Paint = { mat: 'wood', tint: '#6f675a' },
  BRICK: Paint = { mat: 'brick', tint: '#7a4c40' },
  STONE: Paint = { mat: 'stone', tint: '#8d8471' }

export default landmark({
  title: 'Tree guards, posts and wall piers in Annette-Allee',
  at: [0, 0],
  bearing: 180,
  z: 59,
  sources: [
    'Mapillary, "ramap", 11 April 2020 (pictures 490560685703326 and 344210073715928): shape and height of the tree guards',
    'Mapillary, "Morina", 10 August 2025 (pictures 758308067000837 and 768064692343741): timber posts, brick piers where the cemetery wall ends',
    'City of Münster, tree register: where the limes stand',
  ],
  build({ fine }) {
    const out = new Part(),
      hoop = new Part(),
      post = new Part(),
      pier = new Part()
    // 0.85 m wide, 0.95 m high, legs a little apart at the foot
    const arc: V3[] = [[-0.45, 0, -0.2], [-0.4, 0, 0.55]]
    for (let k = 1; k < 6; k++) arc.push([-0.4 * Math.cos((k / 6) * Math.PI), 0, 0.55 + 0.4 * Math.sin((k / 6) * Math.PI)])
    arc.push([0.4, 0, 0.55], [0.45, 0, -0.2])
    if (fine) tube(hoop.m, arc, 0.03, 7, STEEL)
    box(hoop.hit, [0, 0, -0.2], 0.9, 0.08, 1.15, 0)
    if (fine) lathe(post.m, [0, 0, -0.3], [[0.075, 0], [0.072, 1.2], [0.055, 1.24], [0, 1.25]], 8, TIMBER)
    box(post.hit, [0, 0, -0.3], 0.15, 0.15, 1.25, 0)
    box(pier.m, [0, 0, -0.3], 0.62, 0.62, 2.5, 0, BRICK)
    box(pier.m, [0, 0, 2.2], 0.76, 0.76, 0.14, 0, STONE, true)
    box(pier.hit, [0, 0, -0.3], 0.62, 0.62, 2.6, 0)
    for (const [x, y, z, turn] of LIMES)
      for (const side of [-0.62, 0.62]) out.put(hoop, [x + Math.cos(turn) * side, y + Math.sin(turn) * side, z], turn + Math.PI / 2)
    for (const [x, y, z] of POSTS) out.put(post, [x, y, z])
    for (const [x, y, z] of [[177.6, 84.4, 3.05], [170.9, 80, 3.05]] as const) out.put(pier, [x, y, z], 0.6)
    return out
  },
})
