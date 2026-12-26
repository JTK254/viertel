// The gate of the central cemetery at Himmelreichallee: two tall piers of pale yellow brick with grey-brown sandstone
// corners and gabled caps, two lower piers beside them, an iron gate between, and a curved wall on either side.
// One leaf stands open, as in the photo, so there are three ways in.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, prism, sweep } from '../../../../../kit/shapes.ts'

const BRICK: Paint = { mat: 'brick', tint: '#857657' },
  STONE: Paint = { mat: 'stone', tint: '#6f6455' },
  MOSS: Paint = { mat: 'stone', tint: '#55523a' },
  IRON: Paint = { mat: 'paint', tint: '#1c1e20' },
  HOLE: Paint = { mat: 'stone', tint: '#1f1c17' },
  BOARD: Paint = { mat: 'paint', tint: '#9fada6' }

const square = (w: number): V2[] => [
  [-w / 2, -w / 2],
  [w / 2, -w / 2],
  [w / 2, w / 2],
  [-w / 2, w / 2],
]
/** A square of side w with its corners cut off by c. */
const cut = (w: number, c: number): V2[] => {
  const h = w / 2
  return [
    [-h + c, -h],
    [h - c, -h],
    [h, -h + c],
    [h, h - c],
    [h - c, h],
    [-h + c, h],
    [-h, h - c],
    [-h, -h + c],
  ]
}
const tent = (m: Mesh, w: number, z0: number, z1: number, top: number, p: Paint) => {
  const a = square(w),
    b = square(top)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    m.face(
      [
        [a[i][0], a[i][1], z0],
        [a[j][0], a[j][1], z0],
        [b[j][0], b[j][1], z1],
        [b[i][0], b[i][1], z1],
      ],
      p,
    )
  }
  m.face(
    b.map(q => [q[0], q[1], z1] as V3),
    p,
  )
}
/** A slab that sticks out over what is below it, so it needs an underside. */
const lid = (m: Mesh, w: number, z0: number, z1: number, p: Paint) => {
  prism(m, square(w), z0, z1, p)
  m.face(
    square(w)
      .reverse()
      .map(q => [q[0], q[1], z0] as V3),
    p,
  )
}
/** Plinth and shaft are the same on all four piers: stone corners, a brick panel set back between them. */
function shaft(m: Mesh, w: number, foot: number, top: number, fine: boolean) {
  prism(m, square(w + 0.18), -0.4, foot - 0.08, MOSS)
  tent(m, w + 0.18, foot - 0.08, foot, w + 0.02, MOSS)
  if (!fine) return void prism(m, square(w), foot, top, BRICK)
  prism(m, square(w - 0.07), foot, top, BRICK)
  const c = 0.2
  for (const [x, y] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    // corner stones of different lengths, course by course
    for (let k = 0, z = foot; z < top - 0.02; k++) {
      const h = Math.min(0.44, top - z),
        l = c + (k % 2 ? 0.07 : 0)
      box(m, [x * (w / 2 - l / 2), y * (w / 2 - l / 2), z], l, l, h - 0.012, 0, k % 3 ? STONE : { mat: 'stone', tint: '#776a57' })
      z += h
    }
}
function pier(tall: boolean, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    w = tall ? 1.02 : 0.86,
    foot = 0.42,
    neck = 2.5
  shaft(m, w, foot, neck, fine)
  const ring = square(w),
    band: V2[] = [
      [0, 0],
      [0.07, 0.03],
      [0.07, 0.09],
      [0, 0.12],
    ]
  if (fine) sweep(m, ring, band, neck, MOSS, true)
  prism(m, square(w - 0.04), neck, 3.03, BRICK, false)
  if (tall) {
    sweep(
      m,
      square(w - 0.04),
      [
        [0, 0],
        [0.14, 0.06],
        [0.14, 0.13],
        [-0.12, 0.2],
      ],
      3.03,
      MOSS,
      true,
    )
    const u = 0.86
    prism(m, square(u), 3.2, 3.86, BRICK, false)
    lid(m, u + 0.24, 3.84, 3.92, MOSS)
    // steep cap, a flat collar, and a small saddle on top of it
    tent(m, u + 0.22, 3.92, 4.63, 0.52, MOSS)
    lid(m, 0.66, 4.63, 4.7, MOSS)
    tent(m, 0.58, 4.7, 5, 0.12, MOSS)
    if (fine) {
      // a gable with a dark trefoil on each side of the cap, with a ball on its tip
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2,
          p = (x: number, y: number, z: number): V3 => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z]
        const h = 0.4,
          d = -0.53,
          b = -0.2,
          t = 4.5
        m.face([p(-h, d, 3.92), p(h, d, 3.92), p(0, d, t)], STONE)
        m.face(
          [p(-0.15, d - 0.006, 4), p(0.15, d - 0.006, 4), p(0.11, d - 0.006, 4.14), p(0, d - 0.006, 4.27), p(-0.11, d - 0.006, 4.14)],
          HOLE,
        )
        // coping on both slopes
        for (const s of [-1, 1]) {
          const q: V3[] = [p(s * (h + 0.06), d - 0.04, 3.92), p(s * (h + 0.06), b, 3.92), p(0, b, t + 0.08), p(0, d - 0.04, t + 0.08)],
            front: V3[] = [
              p(s * (h + 0.06), d - 0.04, 3.92),
              p(0, d - 0.04, t + 0.08),
              p(0, d - 0.04, t - 0.02),
              p(s * (h - 0.03), d - 0.04, 3.92),
            ]
          m.face(s > 0 ? q : q.reverse(), MOSS)
          m.face(s > 0 ? front : front.reverse(), MOSS)
        }
        lathe(
          m,
          p(0, d + 0.03, t + 0.02),
          [
            [0, 0],
            [0.07, 0.03],
            [0.08, 0.09],
            [0.05, 0.15],
            [0, 0.17],
          ],
          7,
          MOSS,
        )
      }
      lathe(
        m,
        [0, 0, 4.98],
        [
          [0.05, 0],
          [0.11, 0.05],
          [0.12, 0.11],
          [0.08, 0.19],
          [0, 0.22],
        ],
        10,
        MOSS,
      )
    }
  } else {
    lid(m, w + 0.18, 3.03, 3.1, MOSS)
    tent(m, w + 0.18, 3.1, 3.32, 0.2, MOSS)
  }
  box(out.hit, [0, 0, -0.3], w + 0.16, w + 0.16, 4)
  return out
}
/** One leaf, 1.86 m wide, hinged at x = 0 and reaching to +x. */
function leaf(): Part {
  const out = new Part(),
    m = out.m,
    W = 1.86,
    bar = (x: number, z0: number, z1: number, t = 0.022) => box(m, [x, 0, z0], t, t, z1 - z0, 0, IRON),
    rail = (z: number, h = 0.045) => box(m, [W / 2, 0, z], W, 0.05, h, 0, IRON, true)
  box(m, [0.03, 0, 0.08], 0.06, 0.06, 2.8, 0, IRON)
  box(m, [W - 0.03, 0, 0.08], 0.06, 0.06, 2.95, 0, IRON)
  box(m, [W / 2, 0, 0.1], W - 0.08, 0.02, 0.75, 0, IRON)
  for (const z of [0.08, 0.83, 1.1, 2.35, 2.62]) rail(z)
  for (let i = 1; i < 11; i++) {
    const x = (i * W) / 11
    bar(x, 0.85, 2.72)
    // spear heads
    lathe(
      m,
      [x, 0, 2.66],
      [
        [0.012, 0],
        [0.034, 0.07],
        [0.02, 0.12],
        [0, 0.2],
      ],
      5,
      IRON,
    )
    if (i % 2)
      lathe(
        m,
        [x, 0, 2.44],
        [
          [0.02, 0],
          [0.05, 0.05],
          [0.05, 0.09],
          [0.02, 0.14],
        ],
        5,
        IRON,
      )
  }
  // the flat crosses on the plate and in the band above it
  const cross = (z0: number, z1: number, y: number) => {
    for (const s of [1, -1]) {
      const a: V2 = [0.07, s > 0 ? z0 : z1],
        b: V2 = [W - 0.07, s > 0 ? z1 : z0],
        t = 0.02
      m.face(
        [
          [a[0], y, a[1] - t],
          [b[0], y, b[1] - t],
          [b[0], y, b[1] + t],
          [a[0], y, a[1] + t],
        ],
        IRON,
      )
      m.face(
        [
          [b[0], -y, b[1] - t],
          [a[0], -y, a[1] - t],
          [a[0], -y, a[1] + t],
          [b[0], -y, b[1] + t],
        ],
        IRON,
      )
    }
  }
  cross(0.16, 0.8, -0.028)
  cross(0.88, 1.1, -0.028)
  box(out.hit, [W / 2, 0, 0], W, 0.08, 2.6)
  return out
}

export default landmark({
  title: 'Gate of the central cemetery, Himmelreichallee',
  sources: [
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Zentralfriedhof,_Alter_Teil,_Eingang_Himmelreichallee_--_2016_--_1573.jpg',
    'OpenStreetMap (survey): line of the gate and of its curved walls',
  ],
  at: [96.85, 196.51],
  bearing: 56.9,
  build({ fine }) {
    const out = new Part(),
      tall = pier(true, fine),
      low = pier(false, fine)
    for (const s of [-1, 1]) {
      out.put(tall, [s * 2.4, 0, 0])
      out.put(low, [s * 4.57, 0, 0])
      // the wall runs back into the cemetery and out again, 2 m high
      const path: V2[] = [
          [4.57, 0.4],
          [4.86, 1.3],
          [5.55, 2.05],
          [6.6, 2.5],
          [7.7, 2.35],
          [8.9, 1.6],
          [9.9, 0.4],
        ],
        line = s > 0 ? path : path.map(q => [-q[0], q[1]] as V2).reverse()
      const t = 0.19
      sweep(
        out.m,
        line,
        [
          [t, -0.4],
          [t, 1.98],
          [t + 0.07, 2.02],
          [t + 0.07, 2.08],
          [0, 2.16],
          [-t - 0.07, 2.08],
          [-t - 0.07, 2.02],
          [-t, 1.98],
          [-t, -0.4],
        ],
        0,
        BRICK,
      )
      for (let i = 0; i + 1 < line.length; i++) {
        const [a, b] = [line[i], line[i + 1]]
        box(
          out.hit,
          [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -0.3],
          Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.1,
          0.4,
          2.5,
          Math.atan2(b[1] - a[1], b[0] - a[0]),
        )
      }
    }
    if (fine) {
      const l = leaf()
      out.put(l, [-1.88, 0, 0]) // closed
      out.put(l, [1.88, 0.05, 0], Math.PI / 2 - 0.12) // folded back into the cemetery
      box(out.m, [-2.4, -0.53, 1.46], 0.46, 0.02, 0.98, 0, BOARD, true)
      out.signs.push({
        text: 'ZENTRAL',
        at: [-2.4, -0.545, 2.1],
        bearing: 180,
        w: 0.38,
        h: 0.1,
        kind: 'plate',
        fg: '#3c4a44',
        bg: '#9fada6',
      })
      out.signs.push({
        text: 'FRIEDHOF',
        at: [-2.4, -0.545, 1.99],
        bearing: 180,
        w: 0.38,
        h: 0.1,
        kind: 'plate',
        fg: '#3c4a44',
        bg: '#9fada6',
      })
      // two brass-coloured posts for the notice boards behind the right-hand passage
      for (const x of [3.1, 3.42]) box(out.m, [x, 1.9, 0], 0.13, 0.05, 1.9, 0.3, { mat: 'paint', tint: '#6b6230' })
      box(out.hit, [3.26, 1.9, 0], 0.5, 0.2, 1.9, 0.3)
    }
    return out
  },
})
