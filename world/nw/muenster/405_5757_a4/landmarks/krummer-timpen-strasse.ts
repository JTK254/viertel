// Krummer Timpen: the street in front of the houses. Its ground is in recipe.json; here are the kerbs, the long joint in the asphalt that
// somebody sealed with pale mastic, manholes, the garden wall of the university, the lamps and all the bicycles.
// Kerbs, joints, covers, posts and lamps come from the sight lines of twelve photos whose cameras were solved together; kerbs agree with the
// survey within half a metre, so the survey's line was kept.
import type { BikeKind } from '../../../../../kit/bikes.ts'
import { landmark, Part, type Context } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { facing, mitres, random, tube } from '../../../../../kit/shapes.ts'
import { gutter, wall } from './baeckergasse-strasse.ts'
import { bond, clinker } from './fronts.ts'
import { cycle } from './raeder.ts'
import { circle, flat, kerb, leaves, led, looks, manhole, oblong, post, road, stickers, stones, walk, weeds } from './strasse.ts'

const POLE: Paint = { mat: 'paint', tint: '#8c9191' },
  WHITE: Paint = { mat: 'paint', tint: '#e2e1da' },
  RED: Paint = { mat: 'paint', tint: '#b3262a' },
  BLACK: Paint = { mat: 'paint', tint: '#1f2122' }

/** Kerbs with the road on their left: the same points as the carriageway in recipe.json. */
const NW: readonly V2[] = [
    [235.2, 109.1],
    [233.7, 104.7],
    [232.5, 102.1],
    [230.2, 99.3],
    [225.7, 95.2],
    [211.6, 85.4],
    [194.7, 72.4],
    [184.1, 63.2],
    [174.6, 53],
    [173.6, 50.9],
  ],
  SE: readonly V2[] = [
    [168.3, 27.5],
    [171.4, 35.7],
    [179.8, 47],
    [180.9, 48.4],
    [186, 53.9],
    [191, 59.4],
    [196.2, 64.2],
    [215.9, 79.2],
    [236.2, 94.2],
    [240, 98.9],
    [241.2, 104],
    [240.6, 109.1],
  ],
  /** The sealed joint, from the bend to the Bäckergasse. */
  JOINT: readonly V2[] = [
    [231.8, 93.9],
    [229.7, 92.1],
    [227, 90],
    [222.6, 87.1],
    [218.4, 84.5],
    [214.7, 82.1],
    [211, 79.5],
    [207.5, 77],
    [206.3, 76.2],
    [205.1, 75.1],
    [203.5, 73.7],
    [201.4, 71.9],
    [198.6, 69.4],
    [195.4, 66.6],
    [192.6, 64.1],
    [187.9, 60.1],
    [185.2, 58],
    [183.6, 56.2],
    [181.6, 54.1],
    [179.3, 51.4],
    [176.6, 48.1],
    [174, 44.2],
    [171.9, 40.2],
  ],
  /** Garden wall, its outside on the right. */
  WALL: readonly V2[] = [
    [207.2, 68.2],
    [201.6, 64.1],
    [196.2, 59.7],
    [190.8, 55],
    [188.1, 52.7],
  ]

/** A joint in the road filled with mastic: it wavers, is never equally wide and gets darker where wheels cross it. */
function joint(m: Mesh, line: readonly V2[], w: number, tint: string, seed: string) {
  const q = random(seed),
    p: V2[] = []
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]],
      n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.45))
    for (let k = i === 1 ? 0 : 1; k <= n; k++)
      p.push([a[0] + ((b[0] - a[0]) * k) / n + q.range(-0.035, 0.035), a[1] + ((b[1] - a[1]) * k) / n + q.range(-0.035, 0.035)])
  }
  const off = mitres(p, false),
    half = p.map(() => (w / 2) * q.range(0.62, 1.25)),
    at = (i: number, s: number): V3 => {
      const [x, y] = [p[i][0] + off[i][0] * half[i] * s, p[i][1] + off[i][1] * half[i] * s]
      return [x, y, road(x, y) + 0.009]
    }
  for (let i = 0; i + 1 < p.length; i++)
    m.face([at(i, -1), at(i, 1), at(i + 1, 1), at(i + 1, -1)], { mat: 'concrete', tint, k: q.range(0.86, 1.08) })
}

/** Post with red and white rings. */
function ringed(out: Part, x: number, y: number, h: number) {
  const z = walk(x, y)
  post(out, x, y, z, 0.038, h, WHITE)
  for (const v of [0.16, 0.44, 0.72])
    tube(
      out.m,
      [
        [x, y, z + v],
        [x, y, z + v + 0.14],
      ],
      0.0395,
      8,
      RED,
    )
}

function build({ fine }: Context): Part {
  const all = new Part(),
    m = all.m,
    q = random('timpen')
  // ---- the garden wall of the university, dark brick like the house behind it
  const BRICK = clinker('#5f3d38')
  for (let i = 0; i + 1 < WALL.length; i++) {
    const [a, b] = [WALL[i], WALL[i + 1]],
      top = (p: V2) => walk(...p) + 1.5
    wall(all, a, b, 0.3, [56.5, 56.5], [top(a), top(b)], BRICK, { mat: 'concrete', tint: '#77716b' }, 0.5)
  }
  for (const [x, y] of [
    [192.15, 59.2],
    [215.95, 78.75],
    [178.55, 43.4],
  ])
    led(all, x, y, 6.9, 318, fine)

  // ---- bicycles: under the trees with their front wheels to the wall, on the other side nose to nose with the kerb
  type Bike = [x: number, y: number, bearing: number]
  const row = (line: readonly V2[], from: number, to: number, d: number, gap: V2, turn: number, holes: readonly V2[]): Bike[] => {
      const list: Bike[] = []
      let s = 0
      for (let i = 1; i < line.length; i++) {
        const [a, b] = [line[i - 1], line[i]],
          L = Math.hypot(b[0] - a[0], b[1] - a[1]),
          [tx, ty] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]
        for (; s < L; s += q.range(...gap)) {
          const [x, y] = [a[0] + tx * s, a[1] + ty * s]
          if (x < from || x > to || holes.some(h => x > h[0] && x < h[1])) continue
          const e = d + q.range(-0.12, 0.12),
            // the houses' side lies on the right of a kerb whose road is on the left
            course = (Math.atan2(ty, -tx) * 180) / Math.PI + 180
          list.push([x + ty * e, y - tx * e, course + turn + q.range(-11, 11) + (q() < 0.22 ? 180 : 0)])
        }
        s -= L
      }
      return list
    },
    kinds: BikeKind[] = ['holland', 'trekking', 'diamond', 'holland', 'trekking'],
    tints = [
      '#1c1e1f',
      '#23272a',
      '#8d9396',
      '#5d6569',
      '#273449',
      '#7b2f2b',
      '#33383b',
      '#1b1d1e',
      '#b9bcba',
      '#454b4e',
      '#3d5a4a',
      '#1f2224',
    ],
    models = Array.from({ length: fine ? 12 : 3 }, (_, i) =>
      cycle(kinds[i % 5], tints[i], i % 4 === 1, (i % 2 ? 1 : -1) * (0.05 + (i % 3) * 0.03), fine),
    ),
    list = [
      ...row(SE, 183.4, 201.6, 1.05, [0.56, 0.86], 180, [
        [184.6, 185.5],
        [191.5, 192.7],
      ]),
      ...row(SE, 203.5, 219.6, 1.05, [0.62, 1.25], 180, [
        [205.8, 207.4],
        [211, 213.2],
        [215.2, 216.4],
      ]),
      ...row(SE, 176.2, 181.6, 1.05, [0.6, 0.95], 180, [[178, 179.2]]),
      ...row(NW, 173.9, 180.3, -1.02, [0.55, 0.78], 166, []),
      ...row(NW, 205.6, 207.9, 2.3, [0.7, 1], 80, []),
    ]
  list.forEach(([x, y, b], i) => {
    if (fine || i % 3 === 0) all.put(models[(i * 5) % models.length], [x, y, ground(x, y)], facing(b))
  })
  // three more lean at the wall beside the arched door
  for (const [x, y, b, k] of [
    [187.95, 67.85, 228, 1],
    [188.75, 68.6, 45, 6],
    [185.1, 65.3, 226, 2],
  ])
    if (fine) all.put(models[k], [x, y, walk(x, y)], facing(b))
  if (!fine) return shift(all)

  // ---- kerbs and flat stones in the gutter: along the houses as in the photos. On the other side the asphalt runs up to the kerb, but there the
  // kit lays two rows of setts that nothing can cover from afar, so these stones hide them as well as they can
  const r = random('timpen kerbs')
  kerb(m, NW, r, '#5f5a53')
  kerb(m, SE, r, '#5f5a53')
  gutter(m, NW, 1, 0.33, 0.5, '#75706a', 'concrete', 'timpen')
  gutter(m, SE, 1, 0.33, 0.62, '#5c5a57', 'concrete', 'timpen south')
  joint(m, JOINT, 0.06, '#98948d', 'long joint')
  joint(
    m,
    [
      [196.7, 70.5],
      [198.8, 72.2],
      [200.8, 73.9],
      [201.3, 74.6],
      [202.6, 76],
    ],
    0.035,
    '#8f8a82',
    'short joint',
  )
  joint(
    m,
    [
      [204.4, 74.7],
      [203.7, 75.7],
      [202.9, 76.9],
    ],
    0.03,
    '#4c4b4a',
    'patch',
  )
  joint(
    m,
    [
      [181.5, 54.1],
      [180.2, 55.2],
      [178.8, 56.4],
    ],
    0.025,
    '#4c4b4a',
    'cross',
  )
  for (const [x, y, n] of [
    [196.1, 70.9, 0],
    [182.4, 51.4, 1],
    [228.4, 95, 0],
    [209.6, 79.9, 0],
  ])
    manhole(m, x, y, n)
  // two little caps of the waterworks
  for (const [x, y] of [
    [205.2, 73.5],
    [205.1, 74.1],
  ])
    m.face(
      circle(x, y, 0.1, 12).map((p): V3 => [p[0], p[1], road(x, y) + 0.01]),
      { mat: 'metal', tint: '#6b6a68' },
    )

  // ---- posts and signs
  ringed(all, 184.2, 50.75, 0.95)
  ringed(all, 182.9, 49.2, 0.95)
  {
    // a striped board keeps cars away from the bicycles
    const [x, y] = [180.75, 57.35],
      z = road(x, y),
      f = looks(x, y, z, 48)
    post(all, x, y, z, 0.03, 1.15, POLE)
    f.block(m, -0.125, 0.3, 0.125, 1.1, 0.03, 0.05, WHITE)
    for (let i = 0; i < 4; i++) {
      const v = 0.34 + i * 0.2
      m.face(
        [
          [-0.12, v],
          [0.12, Math.min(1.09, v + 0.12)],
          [0.12, Math.min(1.09, v + 0.21)],
          [-0.12, v + 0.09],
        ].map(([u, w]) => f.at(u, w, 0.052)),
        RED,
      )
    }
  }
  {
    // this street has the right of way
    const [x, y] = [170.4, 49.35],
      z = walk(x, y),
      f = looks(x, y, z, 58),
      ring = (s: number): V2[] => [
        [0, 2.5 - s],
        [s, 2.5],
        [0, 2.5 + s],
        [-s, 2.5],
      ]
    post(all, x, y, z, 0.032, 3, POLE)
    m.face(
      ring(0.42)
        .map(p => f.at(p[0], p[1], 0.045))
        .reverse(),
      { mat: 'paint', tint: '#83888a' },
    )
    flat(m, f, ring(0.42), 0.05, WHITE, ring(0.3))
    flat(m, f, ring(0.3), 0.05, { mat: 'paint', tint: '#d9a62c' })
    stickers(m, [x, y, z], 0.033, 0.9, 1.8, 6, 'right of way')
  }
  {
    // the lane beside the last house belongs to those on foot
    const [x, y] = [166.7, 47.2],
      z = walk(x, y),
      f = looks(x, y, z, 62)
    post(all, x, y, z, 0.032, 3.2, POLE)
    flat(m, f, oblong(0, 2.88, 0.6, 0.6), 0.05, WHITE, oblong(0, 2.88, 0.54, 0.54))
    flat(m, f, oblong(0, 2.88, 0.54, 0.54), 0.05, { mat: 'paint', tint: '#1f4f94' })
    f.block(m, -0.025, 2.78, 0.045, 2.94, 0.05, 0.056, WHITE)
    f.block(m, -0.03, 2.95, 0.05, 3.03, 0.05, 0.056, WHITE)
    f.block(m, -0.025, 2.65, 0.0, 2.78, 0.05, 0.056, WHITE)
    f.block(m, 0.02, 2.65, 0.045, 2.78, 0.05, 0.056, WHITE)
    flat(m, f, circle(0, 2.27, 0.3), 0.05, WHITE, circle(0, 2.27, 0.28))
    flat(m, f, circle(0, 2.27, 0.28), 0.05, RED, oblong(0, 2.27, 0.42, 0.1))
    flat(m, f, oblong(0, 2.27, 0.42, 0.1), 0.05, WHITE)
    f.block(m, -0.21, 1.66, 0.21, 1.9, 0.035, 0.05, WHITE)
    f.panel(m, -0.12, 1.75, 0.12, 1.81, 0.053, BLACK)
    const back = looks(x, y, z, 242)
    back.block(m, -0.3, 2.58, 0.3, 3.18, -0.05, -0.04, { mat: 'paint', tint: '#83888a' })
    flat(m, back, circle(0, 2.27, 0.3), -0.045, { mat: 'paint', tint: '#83888a' })
  }

  // ---- moss, grass and what the trees have dropped
  weeds(m, [181.4, 61.3], [191.9, 71.4], 26, 'timpen 62')
  weeds(m, [168.7, 50.6], [180.7, 61.3], 60, 'timpen 61')
  weeds(m, [195.9, 75.4], [203, 81.5], 22, 'timpen 64')
  weeds(m, [203.5, 81.8], [211, 87.4], 12, 'timpen 65')
  weeds(m, [188, 53.1], [207, 68.6], 46, 'timpen wall')
  leaves(m, SE.slice(2, 7), 260, 'timpen south')
  leaves(m, NW.slice(3, 9), 170, 'timpen north')
  return shift(bond(all))
}
/** Bicycles stand on the pavement or, in front of the kerb, on the road. */
function ground(x: number, y: number) {
  let on = false
  for (let i = 1; i < NW.length; i++) {
    const [a, b] = [NW[i], NW[i - 1]]
    if (y >= Math.min(a[1], b[1]) && y <= Math.max(a[1], b[1])) on ||= (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) > 0
  }
  for (let i = 1; i < SE.length; i++) {
    const [a, b] = [SE[i - 1], SE[i]]
    if (y >= a[1] && y <= b[1]) on ||= (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) < 0
  }
  return on ? walk(x, y) : road(x, y)
}
/** Everything above is in the block's own metres and in heights above the sea. */
const shift = (all: Part) => new Part().put(all, [-200, -70, -57])

export default landmark({
  title: 'Krummer Timpen: kerbs, wall, lamps and bicycles',
  sources: [
    'Mapillary, ride by Morina through Krummer Timpen, 27 February 2026, CC BY-SA 4.0: https://www.mapillary.com/app/?pKey=2214318792308326&focus=photo',
    'Aerial picture, terrain and surface model: Geobasis NRW, dl-de/zero-2-0',
  ],
  at: [200, 70],
  bearing: 180,
  z: 57,
  build,
})
