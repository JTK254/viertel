// The two terraces have different furniture. Spacing from DOP, chairs,
// tablecloths and folded canopies from the spring 2026 view of the square.
import { Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, tube, random } from '../../../../../kit/shapes.ts'

const iron: Paint = { mat: 'paint', tint: '#292a27' },
  canvas: Paint = { mat: 'plain', tint: '#e5d6b8' },
  wine: Paint = { mat: 'plain', tint: '#932533' },
  brass: Paint = { mat: 'paint', tint: '#aea18d' }

function chair() {
  const p = new Part(),
    m = p.m
  // Wire back, sprung seat and the two pairs of splayed legs.
  const back = (a: number, h: number): V3 => [0.232 * Math.sin(a), (0.126 + 0.025 * h) * Math.cos(a) - 0.11 - 0.118 * h, 0.46 + h]
  for (const s of [-1, 1]) {
    tube(
      m,
      [
        [s * 0.21, 0.19, -0.048],
        [s * 0.158, 0.136, 0.445],
        [s * 0.158, -0.145, 0.445],
        [s * 0.21, -0.19, -0.048],
      ],
      0.014,
      5,
      iron,
    )
    tube(
      m,
      [
        [s * 0.205, 0.18, -0.01],
        [-s * 0.16, 0.135, 0.44],
      ],
      0.007,
      4,
      iron,
    )
  }
  box(m, [0, 0, 0.423], 0.437, 0.409, 0.037, 0, iron, true)
  box(m, [0, 0, 0.46], 0.416, 0.388, 0.031, 0, { mat: 'plain', tint: '#837667' }, true)
  const arc: V3[] = []
  for (let i = -5; i <= 5; i++) {
    const a = i * 0.26,
      h = 0.416 - 0.071 * a * a
    // The outside of the back curves away from the table.
    const pt = (z: number): V3 => {
      const [x, y, t] = back(a, z)
      return [x, -0.232 - y - 0.2 * z, t]
    }
    arc.push(pt(h))
    tube(m, [pt(0), pt(h)], Math.abs(i) === 5 ? 0.014 : 0.008, 4, iron)
  }
  tube(m, arc, 0.014, 5, iron)
  return p
}
function table(cloth: boolean) {
  const p = new Part(),
    m = p.m
  box(p.hit, [0, 0, -0.045], 0.73, 0.73, 0.805)
  box(m, [0, 0, -0.046], 0.44, 0.44, 0.075, 0, iron)
  box(m, [0, 0, 0.019], 0.07, 0.07, 0.698, 0, iron)
  box(m, [0, 0, 0.685], 0.6, 0.6, 0.04, 0, iron, true)
  for (let i = -3; i <= 3; i++)
    box(m, [0, i * 0.108, 0.717], 0.785, 0.104, 0.04, 0, { mat: 'wood', tint: i % 2 ? '#96613b' : '#ad7542' }, true)
  if (cloth) {
    // Square cloth turned 45 degrees. The corners hang down in the centre of each side.
    box(m, [0, 0, 0.757], 0.78, 0.78, 0.008, 0, canvas, true)
    const red: Paint = { mat: 'plain', tint: '#ae3940' },
      pink: Paint = { mat: 'plain', tint: '#dd9185' }
    for (let i = -5; i <= 5; i++)
      for (let j = -5; j <= 5; j++) {
        if (!(i % 2 || j % 2)) continue
        const x = i * 0.07,
          y = j * 0.07
        m.face(
          [
            [x - 0.035, y - 0.035, 0.766],
            [x + 0.035, y - 0.035, 0.766],
            [x + 0.035, y + 0.035, 0.766],
            [x - 0.035, y + 0.035, 0.766],
          ],
          i % 2 && j % 2 ? red : pink,
        )
      }
    for (const s of [-1, 1]) {
      const turn = (x: number, y: number, z: number): V3 => [s * x, s * y, z]
      for (let i = -5; i <= 5; i++) {
        const a = i * 0.071 - 0.0355,
          b = a + 0.071,
          hem = (x: number) => 0.512 + Math.abs(x) * 0.52
        for (const east of [false, true]) {
          const at = (u: number, h: number) => (east ? turn(0.398, u, h) : turn(u, -0.398, h))
          m.face([at(a, hem(a)), at(b, hem(b)), at(b, 0.765), at(a, 0.765)], i % 2 ? wine : canvas)
        }
      }
    }
  }
  return p
}
function flowers(seed: number, scale: number) {
  const p = new Part(),
    m = p.m,
    r = random(seed)
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4,
      x = 0.052 * Math.sin(a) * scale,
      y = 0.052 * Math.cos(a) * scale,
      z = r.range(0.075, 0.19) * scale
    lathe(
      m,
      [x, y, 0],
      [
        [0, 0],
        [0.044 * scale, z * 0.67],
        [0.022 * scale, z],
        [0, z + 0.02 * scale],
      ],
      5,
      { mat: 'foliage', tint: r.pick(['#3e5324', '#5b6d34', '#33421f']) },
    )
    if (i % 2)
      lathe(
        m,
        [x, y, z * 0.92],
        [
          [0, 0],
          [0.028 * scale, 0.021 * scale],
          [0.025 * scale, 0.033 * scale],
          [0, 0.031 * scale],
        ],
        5,
        { mat: 'plain', tint: r.pick(['#bf3244', '#f09283', '#eeccae']) },
      )
  }
  return p
}
function shade(folded: boolean) {
  const p = new Part(),
    m = p.m
  box(m, [0, 0, -0.04], 0.47, 0.47, 0.115, 0, iron)
  lathe(
    m,
    [0, 0, 0],
    [
      [0.065, 0.062],
      [0.065, 0.23],
      [0.034, 0.29],
      [0.034, 2.95],
      [0, 2.99],
    ],
    8,
    brass,
  )
  lathe(
    p.hit,
    [0, 0, 0],
    [
      [0.057, -0.04],
      [0.057, 2.3],
      [0, 2.3],
    ],
    6,
  )
  if (folded) {
    for (let i = 0; i < 12; i++) {
      const point = (k: number, r: number, h: number): V3 => [r * Math.cos((k * Math.PI) / 6), r * Math.sin((k * Math.PI) / 6), h]
      const hem = (k: number) => point(k, k % 2 ? 0.165 : 0.25, k % 2 ? 0.99 : 0.83)
      const belt = (k: number) => point(k, 0.105, 1.52)
      const pleat = (k: number) => point(k, k % 2 ? 0.108 : 0.153, 1.89)
      const tip = (k: number) => point(k, 0.044, 2.92)
      for (const [a, b] of [
        [hem, belt],
        [belt, pleat],
        [pleat, tip],
      ])
        m.face([a(i), a(i + 1), b(i + 1), b(i)], wine)
    }
    lathe(
      m,
      [0, 0, 1.48],
      [
        [0.116, 0],
        [0.116, 0.079],
        [0.103, 0.08],
      ],
      12,
      iron,
    )
    return p
  }
  // Double-sided cream canvas, with a slight dip between ribs.
  const centre: V3 = [0, 0, 2.89],
    edge = (i: number): V3 => {
      const r = i % 2 ? 1.796 : 1.955
      return [r * Math.cos((i * Math.PI) / 8), r * Math.sin((i * Math.PI) / 8), i % 2 ? 2.36 : 2.39]
    }
  for (let i = 0; i < 16; i++) {
    const a = edge(i),
      b = edge(i + 1)
    m.face([a, b, centre], canvas)
    m.face([centre, b, a], canvas)
    if (i % 2 === 0) {
      tube(m, [[0, 0, 2.855], a], 0.017, 5, brass)
      tube(
        m,
        [
          [0, 0, 1.99],
          [a[0] * 0.414, a[1] * 0.414, 2.663],
        ],
        0.018,
        5,
        brass,
      )
    }
  }
  lathe(
    m,
    [0, 0, 1.95],
    [
      [0.04, 0],
      [0.078, 0.03],
      [0.067, 0.137],
      [0.034, 0.15],
    ],
    8,
    iron,
  )
  return p
}

// Tapered cast iron shanks with a flared foot and button finial. Eleven
// centres are surveyed, three gaps filled from the 2019 south-east view.
function bollards() {
  const p = new Part(),
    fixed = new Part(),
    striped = new Part()
  const post: Paint = { mat: 'metal', tint: '#42413f' }
  for (const part of [fixed, striped]) {
    lathe(
      part.m,
      [0, 0, 0],
      [
        [0.092, -0.025],
        [0.092, 0.023],
        [0.077, 0.036],
        [0.071, 0.058],
        [0.063, 0.093],
        [0.05, 0.715],
        [0.06, 0.737],
        [0.06, 0.753],
        [0.043, 0.76],
        [0.04, 0.78],
        [0.062, 0.796],
        [0.068, 0.829],
        [0.059, 0.852],
        [0.024, 0.868],
        [0, 0.868],
      ],
      10,
      post,
    )
    for (const h of [0.082, 0.693])
      lathe(
        part.m,
        [0, 0, h],
        [
          [0.053, 0],
          [h < 0.1 ? 0.071 : 0.057, 0.004],
          [h < 0.1 ? 0.071 : 0.057, 0.015],
          [0.051, 0.019],
        ],
        10,
        iron,
      )
    lathe(
      part.hit,
      [0, 0, 0],
      [
        [0.076, -0.02],
        [0.076, 0.867],
        [0, 0.867],
      ],
      6,
    )
  }
  for (let i = 0; i < 3; i++)
    lathe(
      striped.m,
      [0, 0, 0.53 + 0.061 * i],
      [
        [0.056, 0],
        [0.056, 0.061],
      ],
      10,
      i === 1 ? wine : canvas,
    )
  const line: V3[] = [
    [108.35, 187.29, 54.927],
    [109.74, 187.15, 54.93],
    [111.13, 187.02, 54.935],
    [112.54, 186.88, 54.938],
    [113.96, 186.73, 54.94],
    [115.71, 186.56, 54.941],
    [117.58, 186.37, 54.938],
    [119.5, 186.18, 54.935],
    [121.42, 185.99, 54.932],
    [122.54, 185.87, 54.932],
    [123.65, 185.75, 54.929],
    [125.28, 185.58, 54.931],
    [127.01, 185.42, 54.963],
    [128.88, 185.25, 54.998],
  ]
  for (const [i, at] of line.entries()) p.put(i === 0 || i === 5 ? striped : fixed, at)
  return p
}

export function terrace(fine: boolean) {
  const p = new Part()
  if (!fine) return p
  p.put(bollards(), [0, 0, 0])
  const seat = chair(),
    bare = table(false),
    checked = table(true),
    sprig = flowers(16, 1),
    pot = new Part(),
    r = random(47)
  lathe(
    pot.m,
    [0, 0, 0],
    [
      [0.057, 0],
      [0.08, 0.099],
      [0.084, 0.102],
      [0.084, 0.128],
      [0, 0.128],
    ],
    8,
    { mat: 'plain', tint: '#96755e' },
  )
  pot.put(sprig, [0, 0, 0.12])
  // Ground contacts in metres above sea level. The square drops by 35 cm towards no. 47.
  for (const [x, y, z, degrees] of [
    [110.4, 204.4, 54.6, 6],
    [113, 204.3, 54.602, -3],
    [116.65, 204.2, 54.601, 3],
    [118.4, 204.1, 54.606, 0],
    [121, 204, 54.603, 0],
    [111.6, 202.2, 54.598, 2],
    [117.2, 202, 54.608, -5],
    [120.3, 201.4, 54.627, 7],
    [110.6, 190.6, 54.928, 6],
    [111.26, 193, 54.913, 6],
    [110.8, 195.4, 54.877, 4],
    [112.6, 197.6, 54.777, 10],
    [112.9, 188.6, 54.949, -5],
    [115.5, 188.1, 54.943, 0],
    [118.1, 188, 54.946, 1],
    [117, 191.9, 54.92, 8],
    [116.1, 196.4, 54.793, -3],
    [118.3, 194.6, 54.837, -7],
    [117.8, 198.6, 54.712, 0],
  ]) {
    const turn = (degrees * Math.PI) / 180,
      north = y > 200
    p.put(north ? checked : bare, [x, y, z], turn)
    p.put(pot, [x + r.range(-0.16, 0.16), y + r.range(-0.09, 0.09), z + (north ? 0.767 : 0.757)], x)
    for (const s of [-1, 1]) {
      const d = s * r.range(0.593, 0.696)
      p.put(
        seat,
        [x - d * Math.sin(turn) + r.range(-0.045, 0.045), y + d * Math.cos(turn), z],
        turn + (s === 1 ? Math.PI : 0) + r.range(-0.22, 0.22),
      )
    }
  }
  const shadeOpen = shade(false),
    folded = shade(true)
  for (const at of [
    [111.3, 190.7, 54.927],
    [111.5, 195.5, 54.871],
    [117.7, 192, 54.92],
    [116.85, 187.97, 54.94],
    [118.88, 196.15, 54.79],
  ] as V3[])
    p.put(shadeOpen, at)
  for (const at of [
    [111.6, 204.5, 54.607],
    [115.91, 204.34, 54.608],
    [121.7, 204.2, 54.599],
  ] as V3[])
    p.put(folded, at)
  const shrub = flowers(2, 3.98)
  for (const at of [
    [122.2, 205.5, 55.206],
    [117.96, 205.63, 55.241],
  ] as V3[])
    p.put(shrub, at)
  return p
}
