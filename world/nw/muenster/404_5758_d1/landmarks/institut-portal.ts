// The way into the institute of biology, Schlossplatz 8: a tall stone-framed recess over the plinth, a landing and steps
// along the wall with an iron rail. Seen from the oval lawn: x runs north along the wall, the lawn lies at -y.
// Proportions from street pictures taken on the Promenade, the steps from the aerial picture. The coat of arms above
// the door is only a plain stone, because nobody has found out who carved it.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint } from '../../../../../kit/mesh.ts'
import { box, tube } from '../../../../../kit/shapes.ts'
import { front } from '../../../../../kit/classical.ts'

const STONE: Paint = { mat: 'stone', tint: '#c4b699' },
  STEP: Paint = { mat: 'stone', tint: '#9a9284' },
  DARK: Paint = { mat: 'paint', tint: '#2b2624' },
  DOOR: Paint = { mat: 'paint', tint: '#4b4f52' },
  IRON: Paint = { mat: 'metal', tint: '#2d3033' }
const RISE = 0.15,
  STEPS = 8,
  FLOOR = RISE * STEPS,
  DEEP = 1.75,
  SOUTH = -2.3,
  NORTH = 2.4,
  TREAD = 0.46

export default landmark({
  title: 'Portal of the institute of biology (Schlossplatz 8)',
  at: [129.99, 88.44],
  bearing: 93.6,
  sources: [
    'Mapillary, sequence by "Morina", 10 February 2026: portal, frame, rail (pictures 1220725773521134 and 887884287192580)',
    'Geobasis NRW: place and length of the steps (aerial picture)',
  ],
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      f = front(),
      top = 6.2
    // the recess is shallow here: the wall behind it is the surveyed one
    f.panel(m, -1.05, FLOOR, 1.05, top - 0.35, 0.04, DARK)
    for (const s of [-1, 1]) f.block(m, s < 0 ? -1.4 : 1.05, FLOOR - 0.1, s < 0 ? -1.05 : 1.4, top, 0, 0.3, STONE)
    f.block(m, -1.4, top - 0.35, 1.4, top, 0, 0.3, STONE)
    f.block(m, -0.55, top + 0.3, 0.55, top + 1.4, 0, 0.16, STONE)
    for (const s of [-1, 1]) f.block(m, s < 0 ? -0.98 : 0.03, FLOOR, s < 0 ? -0.03 : 0.98, FLOOR + 2.55, 0.04, 0.09, DOOR)
    // landing and steps down to the north
    box(m, [(SOUTH + NORTH) / 2, -DEEP / 2, -0.5], NORTH - SOUTH, DEEP, FLOOR + 0.5, 0, STEP)
    box(out.hit, [(SOUTH + NORTH) / 2, -DEEP / 2, -0.5], NORTH - SOUTH, DEEP, FLOOR + 0.5, 0)
    for (let i = 1; i < STEPS; i++) {
      const h = FLOOR - i * RISE,
        x = NORTH + (i - 0.5) * TREAD
      box(m, [x, -DEEP / 2, -0.5], TREAD, DEEP, h + 0.5, 0, STEP)
      box(out.hit, [x, -DEEP / 2, -0.5], TREAD, DEEP, h + 0.5, 0)
    }
    if (!fine) return out
    const end = NORTH + (STEPS - 1) * TREAD,
      y = -DEEP + 0.08
    for (const h of [0.5, 0.95])
      tube(
        m,
        [
          [SOUTH + 0.08, -0.1, FLOOR + h],
          [SOUTH + 0.08, y, FLOOR + h],
          [NORTH, y, FLOOR + h],
          [end, y, RISE + h],
        ],
        0.022,
        6,
        IRON,
      )
    for (let x = SOUTH + 0.08; x <= end; x += 1.05) {
      const z = x <= NORTH ? FLOOR : FLOOR - (Math.floor((x - NORTH) / TREAD) + 1) * RISE,
        rail = x <= NORTH ? FLOOR : FLOOR - ((x - NORTH) / TREAD) * RISE
      tube(
        m,
        [
          [x, y, z],
          [x, y, rail + 0.95],
        ],
        0.018,
        5,
        IRON,
      )
    }
    // nobody falls off the landing
    box(out.hit, [(SOUTH + NORTH) / 2, y, FLOOR], NORTH - SOUTH, 0.06, 0.95, 0)
    box(out.hit, [SOUTH + 0.05, -DEEP / 2, FLOOR], 0.06, DEEP, 0.95, 0)
    return out
  },
})
