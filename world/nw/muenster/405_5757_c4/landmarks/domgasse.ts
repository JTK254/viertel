// Drubbel 2. The survey splits the house along the ridge and closes the
// passage below its southern slope. The block supplies the sloping pavement.
import { front, holeOf, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, compass, lathe, prism, tube } from '../../../../../kit/shapes.ts'

const stone: Paint = { mat: 'dressed', tint: '#bdac92' },
  trim: Paint = { mat: 'stone', tint: '#bca98e' },
  capping: Paint = { mat: 'stone', tint: '#998b78' },
  reveal: Paint = { mat: 'stone', tint: '#aa9880' },
  iron: Paint = { mat: 'metal', tint: '#393634' },
  bronze: Paint = { mat: 'metal', tint: '#6f5942' },
  tile: Paint = { mat: 'roof-tile', tint: '#93513d' },
  zinc: Paint = { mat: 'metal', tint: '#646464' }

// Coordinates rotated onto the 8.096 m street wall, datum +59.84 m.
// The house widens towards the yard. The shop wraps round a radiused corner.
const width = 8.096,
  eave = 13.46,
  parapet = 17.25,
  ridge = 19.49
const curve: V2[] = [
  [5.929, 17.254],
  [6.532, 20.143],
  [6.618, 20.378],
  [6.742, 20.599],
  [6.899, 20.796],
  [7.084, 20.952],
  [7.291, 21.079],
  [7.509, 21.18],
  [7.741, 21.233],
  [7.982, 21.251],
  [10.21, 20.934],
]
const a: V2 = [0, 0],
  b: V2 = [width, 0],
  c: V2 = [10.21, 20.934],
  d: V2 = [2.747, 17.697],
  e: V2 = [1.703, 11.689]
const lerp = (a: V2, b: V2, t: number): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
const at = (p: V2, z: number): V3 => [p[0], p[1], z]
const lengthOf = (a: V2, b: V2) => Math.hypot(a[0] - b[0], a[1] - b[1])

// Tall narrow lights in the upper three rows have shallow iron guards.
// The photograph shows paired flat rails over tapered loops.
function guard() {
  const p = new Part(),
    m = p.m
  for (const z of [0.055, 0.78, 0.925]) {
    box(m, [0, -0.116, z], 0.936, 0.038, 0.03, 0, iron, true)
    for (const x of [-0.45, 0.45]) box(m, [x, -0.027, z], 0.028, 0.208, 0.027, 0, iron, true)
  }
  for (const x of [-0.405, -0.135, 0.135, 0.405]) box(m, [x, -0.116, 0.055], 0.021, 0.021, 0.87, 0, iron)
  for (const x of [-0.27, 0, 0.27]) {
    for (const s of [-1, 1])
      tube(
        m,
        [
          [x + s * 0.094, -0.116, 0.78],
          [x + s * 0.042, -0.116, 0.52],
          [x + s * 0.092, -0.116, 0.064],
        ],
        0.01,
        5,
        iron,
      )
    tube(
      m,
      Array.from({ length: 11 }, (_, i): V3 => [
        x + Math.cos((i * Math.PI) / 5) * 0.064,
        -0.12,
        0.47 + Math.sin((i * Math.PI) / 5) * 0.089,
      ]),
      0.009,
      5,
      iron,
    )
  }
  return p
}

function street(out: Part, fine: boolean) {
  const f = front(),
    m = out.m,
    center = width / 2,
    grille = guard()
  const course = (w: number, z: number, deep: boolean) => {
    for (const [delta, offset, h, d] of [
      [0.06, -0.135, 0.078, 0.092],
      [0.105, -0.06, 0.044, 0.135],
      [0.14, -0.018, 0.068, 0.168],
    ]) {
      if (!fine && offset < -0.02) continue
      box(
        m,
        [center, deep ? 0.105 : -0.035, z + offset],
        w + delta,
        deep ? 0.49 + d * 2 : d * 2,
        h,
        0,
        offset < -0.04 ? reveal : capping,
        true,
      )
    }
  }
  // Two rows of broad 4×3 lights. At the third row the mullions and
  // window centres shift to a five-axis grid, independent of the ridge.
  const tiers = [
    [width, 3.8, 7.04, 4, 1.88, 4.87, 1.29, 1.83],
    [width, 7.04, 10.22, 4, 1.88, 7.96, 1.29, 1.88],
    [width, 10.22, 13.46, 5, 1.48, 10.34, 0.9, 2.38],
    [width, 13.46, 16.33, 3, 1.48, 13.58, 0.9, 2.13],
    [4.96, 16.33, 19.09, 1, 1.48, 16.45, 0.9, 2.05],
    [1.86, 19.09, 21.48, 0, 0, 0, 0, 0],
  ]
  course(width, 3.8, false)
  for (const [w, z0, z1, n, step, sill, l, h] of tiers) {
    const lo = center - w / 2,
      hi = center + w / 2,
      high = n % 2 === 1,
      list: Opening[] = []
    const sash = stoneWindow(
      {
        w: l || 1,
        h: h || 1,
        sashes: 1,
        transom: 0,
        bars: high ? [3, 5] : [4, 3],
        deep: 0.16,
        frame: '#e5e3dd',
        fw: 0.05,
        trim: reveal,
        surround: 0,
        sill: 0,
        room: 'office',
      },
      fine,
    )
    for (let i = 0; i < n; i++) {
      const u = center + step * (i - (n - 1) / 2)
      list.push({ part: sash, ring: holeOf(l, h), u: u - lo, v: sill })
      if (!fine) continue
      if (high) out.on(f, grille, u, sill)
      else {
        f.block(m, u - l / 2 - 0.102, sill + h, u + l / 2 + 0.102, sill + h + 0.145, -0.1, 0.053, trim)
        f.block(m, u - l / 2 - 0.102, sill - 0.115, u + l / 2 + 0.102, sill, -0.166, 0.084, trim)
      }
      out.stain('sill', f, u - l / 2, sill - 0.78, u + l / 2, sill - 0.11, 0.44)
    }
    wall(out, [lo, 0], [hi, 0], z0, z1, stone, list, fine)
    if (fine) {
      const upright = (x: number, r: number) => f.block(m, x - r, z0, x + r, z1 - 0.07, 0, 0.067, trim)
      for (let i = 0; n > 0 && i <= n; i++) upright(center + (i - n / 2) * step, high ? 0.175 : 0.16)
      if (n <= 3) for (const x of [lo + 0.175, hi - 0.175]) upright(x, 0.175)
    }
    if (z0 >= eave) {
      for (const x of [lo, hi]) wall(out, [x, x === lo ? 0.42 : 0], [x, x === lo ? 0 : 0.42], z0, z1, stone, [], false)
      // The rear face closes the freestanding steps above the two roofs.
      wall(out, [hi, 0.42], [lo, 0.42], z0, z1, stone, [], false)
      m.face(
        [
          [lo, 0, z1],
          [hi, 0, z1],
          [hi, 0.42, z1],
          [lo, 0.42, z1],
        ],
        capping,
      )
    }
    course(w, z1, z1 > eave)
  }
  if (!fine) return
  for (const x of [0.082, width - 0.072]) {
    tube(
      m,
      [
        [x, -0.125, -0.3],
        [x, -0.125, 13.11],
      ],
      0.057,
      9,
      zinc,
    )
    lathe(
      m,
      [x, -0.125, 13.08],
      [
        [0.061, 0],
        [0.09, 0.11],
        [0.136, 0.16],
        [0.14, 0.33],
        [0.157, 0.34],
        [0.157, 0.38],
        [0.06, 0.38],
      ],
      8,
      zinc,
    )
    for (let z = 1.18; z < 13; z += 2.82)
      lathe(
        m,
        [x, -0.125, z],
        [
          [0.062, 0],
          [0.072, 0.01],
          [0.072, 0.045],
          [0.062, 0.054],
        ],
        9,
        iron,
      )
    out.stain('damp', f, x - 0.12, 0, x + 0.12, 2.9, 0.68)
  }
}

// The display cases inside the passage follow the westward rise. Separate
// slender bronze frames and pulls catch light even in the shade.
// A narrow glazed case sits in front of the usual shop pane. The projecting
// shelves and stacks of fabric are visible in the street photo. Their contents
// change, so the passage uses a few related, unmarked arrangements.
function showcase(p: Part, w: number, h: number, variant: number) {
  const f = front(),
    m = p.m,
    half = w / 2,
    oak: Paint = { mat: 'wood', tint: '#957354' },
    cloth = ['#d3c5a5', '#627271', '#983f36', '#bd8b52', '#384558', '#d2b798']
  f.panel(p.clear, -half, 0, half, h, -0.051, 'plain')
  f.block(m, -half, h - 0.085, half, h, -0.26, -0.06, oak)
  f.panel(m, -half + 0.145, h - 0.067, half - 0.145, h - 0.049, -0.057, { mat: 'glow', tint: '#edc987' })
  const rows = variant % 2 === 0 ? 3 : 2,
    n = w > 2.5 ? 5 : 3
  for (const x of [-half + 0.1, half - 0.1]) f.block(m, x - 0.016, 0, x + 0.016, h - 0.085, -0.23, -0.202, bronze)
  for (let j = 0; j < rows; j++) {
    const z = 0.32 + 0.5 * j + 0.07 * (variant % 3)
    f.block(m, -half + 0.065, z - 0.034, half - 0.065, z, -0.247, -0.078, oak)
    for (let k = 0; k < n; k++) {
      if ((k + variant + 2 * j) % 5 === 0) continue
      const x = (k - (n - 1) / 2) * 0.49
      for (let i = 0; i < 1 + ((variant + j + k) % 3); i++) {
        const d = 0.32 + 0.014 * ((i + k) % 3)
        box(m, [x, 0.163, z + i * 0.072], d, 0.133, 0.071, 0.024 * (i - 1), {
          mat: 'plain',
          tint: cloth[(j * 3 + k + variant + i) % cloth.length],
        })
      }
    }
  }
}

function display(w: number, h: number, door: boolean, fine: boolean, variant = -1) {
  const p = stoneWindow(
    {
      w,
      h,
      sashes: door ? 2 : 1,
      frame: '#3f3934',
      fw: 0.054,
      bars: [1, 1],
      transom: door ? 0.81 : 0,
      room: 'shop',
      surround: 0,
      sill: 0,
      deep: variant >= 0 ? 0.254 : 0.065,
      trim: iron,
    },
    fine,
  )
  if (fine) {
    const f = front()
    if (variant >= 0) showcase(p, w, h, variant)
    for (const x of [-w / 2, w / 2]) f.block(p.m, x - 0.021, 0, x + 0.021, h, -0.073, 0.022, iron)
    f.block(p.m, -w / 2, 0, w / 2, 0.067, -0.073, 0.014, zinc)
    if (door) {
      for (const x of [-0.11, 0.11])
        tube(
          p.m,
          [
            [x, 0.069, 0.81],
            [x, -0.075, 0.81],
            [x, -0.075, 1.31],
            [x, 0.069, 1.31],
          ],
          0.018,
          6,
          bronze,
        )
    }
  }
  return p
}

function shops(out: Part, fine: boolean) {
  const m = out.m,
    f = front(),
    left: V2 = [0.382, 0],
    right: V2 = [3.874, 0],
    l = lerp(d, curve[0], 0.088),
    r = lerp(d, curve[0], 0.952),
    soffit = 3.24
  // These are also the collision solids. No wall, stairs or extra deck
  // crosses the route. The straight line through the arcade remains open.
  prism(out.hit, [a, left, l, d, e], -0.7, 3.8)
  prism(out.hit, [right, b, c, ...curve.slice(0, -1).reverse(), r], -0.7, 3.8)
  wall(out, a, left, -0.7, soffit, stone, [], false)
  wall(
    out,
    right,
    b,
    -0.7,
    soffit,
    stone,
    [{ u: 1.955, v: 0.225, ring: holeOf(2.94, 2.965), part: display(2.94, 2.965, false, fine, 0) }],
    fine,
  )
  wall(out, a, b, soffit, 3.8, stone, [], false)
  wall(out, l, d, -0.7, soffit, stone, [], false)
  wall(out, curve[0], r, -0.7, soffit, stone, [], false)
  wall(out, curve[0], d, soffit, 3.8, stone, [], false)
  // Clockwise from above. The underside is a continuous pale soffit.
  m.face([at(left, soffit), at(l, soffit), at(r, soffit), at(right, soffit)], { mat: 'plaster', tint: '#c6bca9' })
  for (const [start, end] of [
    [left, l],
    [r, right],
  ]) {
    const length = lengthOf(start, end),
      list: Opening[] = []
    for (let i = 0; i < 7; i++) {
      const door = i === 2 || i === 5,
        w = door ? 1.57 : 2.08,
        u = (length * (i + 0.5)) / 7,
        v = 0.15 + (start === left ? i : 6 - i) * 0.036 + (door ? -0.11 : 0.094),
        h = 2.99 - v
      list.push({
        u,
        v,
        ring: holeOf(w, h),
        part: display(w, h, door, fine, door || (start === left && i !== 0 && i !== 3) ? -1 : i + (start === left ? 1 : 3)),
      })
    }
    const side = wall(out, start, end, -0.7, soffit, stone, list, fine)
    if (fine) {
      side.block(m, 0, 3.07, length, 3.147, -0.023, 0.022, bronze)
      for (let i = 1; i < 7; i++) {
        const u = (length * i) / 7
        side.block(m, u - 0.053, -0.32, u + 0.053, 3.066, 0, 0.041, trim)
      }
    }
  }
  if (!fine) return
  const fixture = new Part()
  lathe(
    fixture.m,
    [0, 0, 0],
    [
      [0, 0],
      [0.098, 0],
      [0.117, 0.027],
      [0.117, 0.055],
    ],
    12,
    iron,
  )
  lathe(
    fixture.m,
    [0, 0, 0],
    [
      [0, -0.01],
      [0.084, -0.01],
      [0.084, 0.005],
    ],
    12,
    { mat: 'glow', tint: '#f8e5be' },
  )
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7,
      u = lerp(left, l, t),
      v = lerp(right, r, t)
    for (const s of [0.19, 0.81]) out.put(fixture, at(lerp(u, v, s), soffit - 0.052))
  }
  for (const [x, w, text] of [
    [2.08, 2.42, 'Kaffeestube'],
    [5.85, 1.68, 'Leinenhof'],
  ] as const)
    out.signs.push({ kind: 'letters', text, at: f.at(x, 3.49, 0.044), bearing: 180, w, h: 0.285, fg: '#403632' })
  out.signs.push({ kind: 'number', text: '2', at: f.at(7.729, 2.92, 0.025), bearing: 180, w: 0.178, h: 0.172 })
  f.block(m, 7.47, 1.6, 7.953, 2.028, 0, 0.032, iron)
  for (const x of [7.502, 7.92]) for (const z of [1.633, 1.99]) f.block(m, x - 0.009, z - 0.009, x + 0.009, z + 0.009, 0.032, 0.039, bronze)
  f.block(m, 4.345, -0.4, 7.323, 0.225, 0, 0.019, capping)
}

// On the yard side the surveyed radius, stepped eaves and flat wing
// are known. Window divisions here are inferred from the street side.
function yard(out: Part, fine: boolean) {
  const m = out.m,
    face = (a: V2, b: V2, z0: number, z1: number, n: number) => {
      const list: Opening[] = [],
        length = lengthOf(a, b),
        w = Math.min(1.02, length / n - 0.36),
        h = 1.69,
        sash = stoneWindow({ w, h, sashes: 2, bars: [1, 3], frame: '#dbd7cc', trim: reveal, transom: 0, surround: 0 }, fine)
      for (let z = 4.83; z + 2 < z1; z += 3.14)
        for (let i = 0; i < n; i++) list.push({ part: sash, u: ((i + 0.5) * length) / n, v: z, ring: holeOf(w, h) })
      if (z0 < 0) {
        const w = length - 0.41
        list.push({ part: display(w, 2.52, false, fine), u: length / 2, v: 0.63, ring: holeOf(w, 2.52) })
      }
      const f = wall(out, a, b, z0, z1, { mat: 'plaster', tint: '#cbbb9f' }, list, fine)
      if (fine) {
        f.block(m, 0, z1 - 0.21, length, z1, 0, 0.117, capping)
        if (z0 < 0) f.block(m, 0, -0.52, length, 0.605, 0, 0.026, reveal)
      }
      return f
    }
  const rear = face(curve[0], d, 3.8, 14.17, 2)
  face(curve[1], curve[0], -0.7, parapet, 2)
  face(c, curve[9], -0.7, parapet, 1)
  for (let i = 1; i < 9; i++) {
    const f = wall(out, curve[i + 1], curve[i], -0.7, parapet, stone, [], false)
    if (fine) f.block(m, 0, -0.45, lengthOf(curve[i], curve[i + 1]), 0.6, 0, 0.026, reveal)
  }
  if (fine) {
    out.signs.push({ kind: 'street', text: 'Domgasse', at: rear.at(1.56, 3.52, 0.04), bearing: compass(rear.n), w: 1.04, h: 0.225 })
    const pipe = [curve[1][0] - 0.1, curve[1][1] + 0.037] as const
    tube(m, [at(pipe, -0.18), at(pipe, parapet - 0.15), at(curve[1], parapet - 0.075)], 0.058, 8, zinc)
  }
  // Surveyed rise at the southern party wall, with a shallower
  // pitch behind the first 11.81 m. Each roof triangle is planar.
  const A = at(a, eave),
    B = at(b, eave),
    E = at(e, 13.74),
    D = at(d, 14.17),
    P: V3 = [3.728, 0.42, ridge],
    Q = at(curve[0], ridge),
    H: V3 = [3.728, 0.42, parapet],
    T: V3 = [6.34, 0.42, parapet],
    U = at(lerp(b, c, 0.085), parapet)
  m.face([at(a, -0.7), A, E, at(e, -0.7)], stone)
  m.face([at(e, -0.7), E, D, at(d, -0.7)], stone)
  m.face([D, Q, at(curve[0], 14.17)], stone)
  m.face([A, at([3.728, 0.42], eave), P], stone)
  m.face([A, P, E], tile)
  m.face([E, P, Q], tile)
  m.face([E, Q, D], tile)
  m.face([Q, P, H, at(curve[0], parapet)], stone)
  m.face([P, [3.728, 0.42, eave], B, T], stone)
  m.face([B, U, T], tile)
  m.face([at(b, -0.7), at(c, -0.7), at(c, parapet), U, B], stone)
  m.face(
    [
      at(curve[0], parapet),
      H,
      T,
      U,
      ...curve
        .slice(1)
        .reverse()
        .map(v => at(v, parapet)),
    ],
    'roof-flat',
  )
  if (fine) tube(m, [P, Q], 0.098, 8, tile, true)
}

export default landmark({
  title: 'Drubbel 2 und der Durchgang zur Domgasse',
  sources: [
    'Geobasis NRW, LoD2, DENW49AL00009NCm',
    'OpenStreetMap, Domgasse',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Prinzipalmarkt_--_2017_--_6893.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster-100725-16259-Drubbel.jpg',
  ],
  at: [246.19, 72.14],
  bearing: 69.841548,
  z: 59.84,
  build({ fine }) {
    const out = new Part()
    shops(out, fine)
    street(out, fine)
    yard(out, fine)
    return out
  },
})
