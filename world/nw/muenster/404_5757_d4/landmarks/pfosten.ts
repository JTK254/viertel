// What keeps cars off the lawns, and the iron in the paving. The old stone posts close the avenue and run on across both lawns to the gate houses: a hand's breadth
// thinner at the top than at the foot, with a small ball let into the head, weathered, spotted with lichen, and no two of them alike or upright.
// And the knee-high rails, dark posts with a bright tube, at the two corners by the axis and along the promenade. At the corners somebody
// has always leaned a bicycle.
import { bikeModel, type BikeKind } from '../../../../../kit/bikes.ts'
import { landmark, Part, type Context } from '../../../../../kit/landmark.ts'
import { Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, random, tube } from '../../../../../kit/shapes.ts'

/** x and y in the block, and the height of the ground there above the sea. */
const POSTS: readonly V3[] = [
  [161.05, 174.16, 59.11],
  [160.85, 171.34, 59.1],
  [160.65, 168.52, 59.09],
  [160.46, 165.7, 59.08],
  [160.26, 162.88, 59.04],
  [160.06, 160.06, 59.01],
  [159.86, 157.24, 58.98],
  [159.67, 154.42, 58.93],
  [159.47, 151.6, 58.91],
  [159.27, 148.78, 58.9],
  [160.3, 147.3, 58.88],
  [161.15, 146.0, 58.87],
  [161.3, 144.6, 58.85],
  [161.35, 143.2, 58.83],
  [161.45, 141.7, 58.8],
  [161.9, 140.1, 58.75],
  [162.55, 138.8, 58.72],
  [163.25, 137.5, 58.7],
  [164.0, 136.05, 58.7],
  [163.2, 130.9, 58.69],
  [162.5, 129.6, 58.69],
  [161.7, 128.3, 58.73],
  [160.15, 126.6, 58.81],
  [160.05, 124.7, 58.84],
  [159.9, 123.5, 58.85],
  [158.6, 122.1, 58.87],
  [157.45, 121.0, 58.88],
  // on across the southern lawn to the house: nine even steps that meet four posts of one photo and the last one beside the house on another
  [157.32, 118.04, 58.89],
  [157.19, 115.09, 58.91],
  [157.06, 112.13, 58.93],
  [156.93, 109.18, 58.95],
  [156.8, 106.22, 58.98],
  [156.67, 103.27, 58.99],
  [156.54, 100.31, 59],
  [156.41, 97.36, 59.04],
  [156.28, 94.4, 59.06],
]
/** This one has lost its head. */
const BROKEN = 31
/** The rails: height, and the way of the tube, which starts and ends in the ground. x, y and the height of the ground. */
const RAILS: { h: number; p: V3[] }[] = [
  {
    h: 0.6,
    p: [
      [144.9, 127.8, 58.93],
      [144.1, 127.8, 58.94],
      [142.9, 127.85, 58.96],
      [141.8, 127.75, 58.97],
      [141.15, 127.2, 58.97],
      [141.05, 125.7, 58.98],
      [141, 124.2, 58.99],
      [141, 123.4, 58.99],
    ],
  },
  {
    h: 0.6,
    p: [
      [146.3, 142.75, 58.92],
      [145.5, 142.8, 58.93],
      [144.3, 142.95, 58.95],
      [143.2, 143.2, 58.95],
      [142.75, 143.9, 58.97],
      [142.8, 145.4, 59.0],
      [142.85, 146.9, 59.02],
      [142.9, 147.7, 59.02],
    ],
  },
  {
    // the one along the promenade is lower: eight posts of the photo end 0.25 to 0.37 m above the ground
    h: 0.33,
    p: [
      [170.05, 217.3, 59.22],
      [170, 216.4, 59.21],
      [169.9, 213.9, 59.21],
      [169.72, 211.44, 59.2],
      [169.55, 209.2, 59.19],
      [169.4, 207.1, 59.15],
      [169.25, 204.95, 59.12],
      [169.05, 202.7, 59.11],
      [168.8, 200, 59.07],
      [168.52, 197.1, 59.04],
      [168.3, 194.3, 59.04],
      [168.1, 191.8, 59.05],
      [167.92, 189.3, 59.0],
      [167.86, 188.4, 58.98],
    ],
  },
]
/** Iron in the paving of the axis: grates in the two gutters, round covers between them. x, y and the height of the paving there. */
const GRATES: V3[] = [
  [73.7, 135.72, 59.572],
  [74.4, 144.5, 59.572],
  [163.7, 137.6, 58.76],
  [162.8, 129.3, 58.763],
]
/** The cover on the axis is as red-brown as the grates, the others are grey. */
const RED_COVER: V3 = [59.9, 139.7, 59.745]
const COVERS: V3[] = [
  [165.3, 132, 58.763],
  // two in front of the south house, on the photo of its wall
  [133.93, 75.15, 59.15],
  [132.61, 74.93, 59.153],
]
/** Bicycles on the lawn side of the corner rails: place on the grass, direction they face, colour, and to which side they lean. */
const BIKES: { at: V3; face: number; kind: BikeKind; tint: string; basket: boolean; lean: number }[] = [
  { at: [141.33, 126.35, 59.036], face: 4, kind: 'holland', tint: '#17191a', basket: true, lean: 1 },
  { at: [141.25, 124.5, 59.049], face: 182, kind: 'trekking', tint: '#5c6163', basket: false, lean: -1 },
  { at: [143.02, 144.8, 59.058], face: 182, kind: 'holland', tint: '#23324a', basket: false, lean: -1 },
  { at: [143.08, 146.65, 59.08], face: 2, kind: 'trekking', tint: '#17191a', basket: false, lean: 1 },
]
const AT: V2 = [160, 139],
  ZERO = 59

/**
 * One post, standing at the origin: a cone with a small ball let into its top. Rain has bleached it from below, the head is black with soot,
 * and ochre and green lichen sits where it likes. All of that is soft, so it goes into the colour of the corners and not into patches with an
 * edge. No stone of the kit is as coarse as this one and without joints, but the grain of old asphalt in the colour of stone comes very close
 * to the photos.
 */
function post(seed: string, broken: boolean, fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    r = random('post ' + seed),
    h = broken ? 0.68 : r.range(0.86, 0.93),
    foot = r.range(0.185, 0.205),
    slope = (r.range(0.115, 0.125) - foot) / 0.9,
    at = (z: number) => foot + slope * Math.max(0, z),
    top = at(h),
    sides = fine ? 18 : 6,
    rings = fine ? [-0.25, 0.01, ...Array.from({ length: 13 }, (_, i) => 0.05 + ((h - 0.05) * i) / 12)] : [-0.2, h],
    stone: Paint = { mat: 'asphalt-old', uv: 2, tint: r.pick(['#b8b3a7', '#b0aa9c', '#a9a69b']) },
    // the edge of the break
    dir = r.range(0, Math.PI * 2),
    rim = Array.from({ length: sides }, (_, i) => (broken ? 0.03 * Math.cos((i / sides) * Math.PI * 2 - dir) + r.range(-0.014, 0.014) : 0)),
    turn = (c: number) => (c / sides) * Math.PI * 2,
    /** Share of red, green and blue that is left. */ soot = [0.34, 0.34, 0.33],
    runs = Array.from({ length: 5 }, () => ({
      a: turn(r.range(0, sides)),
      w: r.range(0.3, 0.9),
      to: r.range(-0.1, 0.65) * h,
      s: r.range(0.35, 0.75),
    })),
    crusts = Array.from({ length: 16 }, () => ({
      a: turn(r.range(0, sides)),
      z: r.range(0.03, h),
      // they grow along the way of the water
      w: r.range(0.03, 0.08),
      l: r.range(0.04, 0.2),
      c: r.weighted([
        [[0.95, 0.74, 0.26], 3],
        [[0.58, 0.63, 0.36], 2],
        [soot, 4],
        [[1.35, 1.34, 1.3], 4],
      ] as [number[], number][]),
      s: r.range(0.55, 1),
    })),
    apart = (a: number, b: number) => Math.abs(((((a - b) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2)) - Math.PI),
    fade = (x: number) => Math.max(0, Math.min(1, x))
  m.wear = 1.4
  m.paint(stone)
  // one sheet with one width of texture for all heights
  const l = Math.hypot(1, slope)
  m.sheet(rings.length, sides + 1, (i, c) => {
    const x = Math.cos(turn(c % sides)),
      y = Math.sin(turn(c % sides)),
      z = rings[i] + (i === rings.length - 1 ? rim[c % sides] : 0)
    return { p: [x * at(z), y * at(z), z], n: [x / l, y / l, -slope / l], u: turn(c) * 0.16, v: z }
  })
  const head = m.verts
  if (broken) {
    const tip: V3 = [0.03 * Math.cos(dir), 0.03 * Math.sin(dir), h + 0.05]
    for (let i = 0; i < sides; i++) {
      const [p, q] = [i, (i + 1) % sides].map((k): V3 => [
        Math.cos(turn(k)) * at(h + rim[k]),
        Math.sin(turn(k)) * at(h + rim[k]),
        h + rim[k],
      ])
      m.face([p, q, tip])
    }
  } else
    lathe(
      m,
      [0, 0, 0],
      fine
        ? [
            [top, h],
            [top - 0.012, h + 0.008],
            [0.084, h + 0.01],
            [0.08, h + 0.035],
            [0.06, h + 0.063],
            [0.03, h + 0.078],
            [0, h + 0.082],
          ]
        : [
            [top, h],
            [0.07, h + 0.05],
            [0, h + 0.08],
          ],
      sides,
    )
  for (let v = 0; v < m.verts; v++) {
    const [x, y, z] = m.pos.subarray(v * 3, v * 3 + 3),
      a = Math.atan2(y, x),
      up = fade(z / h),
      k = broken && v >= head ? 0.86 : v >= head ? 0.7 : (1.1 - 0.34 * up ** 1.4) * (z < 0.03 ? 0.72 : 1),
      c = [k, k, k],
      mix = (to: readonly number[], s: number) => to.forEach((t, i) => (c[i] *= 1 + (t - 1) * s))
    if (v < head)
      for (const q of runs) {
        const d = apart(a, q.a) / q.w
        // only a breath of it: a stronger run looks like a fold in the stone
        if (d < 1) mix(soot, (1 - d * d) * q.s * fade((z - q.to) / 0.3) * 0.5)
      }
    for (const q of crusts) {
      const d = Math.hypot((apart(a, q.a) * at(z)) / q.w, (z - q.z) / q.l)
      if (d < 1.4) mix(q.c, q.s * (1 - d / 1.4))
    }
    for (let i = 0; i < 3; i++) m.col[v * 4 + i] = Math.min(255, Math.round(m.col[v * 4 + i] * c[i]))
  }
  return out
}

/** A dark iron post with a round cap, and the tube beside it that bends down into the ground at both ends. */
function rail(out: Part, h: number, way: readonly V3[], fine: boolean) {
  const m = out.m,
    p = way.map(([x, y, z]): V3 => [x - AT[0], y - AT[1], z - ZERO]),
    last = p.length - 1,
    iron: Paint = { mat: 'paint', tint: '#2b2d2d' }
  for (let i = 1; i < last; i++) {
    const profile: V2[] = [
      [0.043, -0.1],
      [0.043, h - 0.02],
      [0.03, h + 0.012],
      [0, h + 0.025],
    ]
    lathe(m, p[i], fine ? profile : [profile[0], profile[1], [0, h + 0.02]], fine ? 8 : 4, iron)
    if (i > 1) {
      const a = p[i - 1],
        b = p[i]
      out.hit.face([
        [a[0], a[1], a[2]],
        [b[0], b[1], b[2]],
        [b[0], b[1], b[2] + h],
        [a[0], a[1], a[2] + h],
      ])
      out.hit.face([
        [b[0], b[1], b[2]],
        [a[0], a[1], a[2]],
        [a[0], a[1], a[2] + h],
        [b[0], b[1], b[2] + h],
      ])
    }
  }
  tube(
    m,
    p.map((q, i): V3 => [q[0], q[1], q[2] + (i === 0 || i === last ? -0.05 : h - 0.06)]),
    0.024,
    fine ? 7 : 3,
    { mat: 'metal', tint: '#a7abab' },
  )
}

const RUST: Paint = { mat: 'paint', tint: '#3d2823' },
  IRON: Paint = { mat: 'paint', tint: '#3f4243' },
  PIT: Paint = { mat: 'paint', tint: '#121110' }
/** A square cast-iron grate with two rows of slots, evenly red-brown. Its middle lies at the origin, level with the stones. */
function grate(): Part {
  const out = new Part(),
    m = out.m
  m.face(
    [
      [-0.28, -0.25, 0.01],
      [0.28, -0.25, 0.01],
      [0.28, 0.25, 0.01],
      [-0.28, 0.25, 0.01],
    ],
    PIT,
  )
  for (const y of [-0.235, 0, 0.235]) box(m, [0, y, 0], 0.56, y ? 0.05 : 0.035, 0.02, 0, RUST)
  for (let i = 0; i < 11; i++) box(m, [-0.262 + i * 0.0524, 0, 0], i % 10 ? 0.026 : 0.036, 0.47, 0.019, 0, RUST)
  return out
}
/** A round cover: a ring with teeth, and inside it a lid with rows of small studs. Feet and tyres keep what stands up bright. */
function cover(iron: Paint): Part {
  const out = new Part(),
    m = out.m,
    ring = (r1: number, r0: number) =>
      lathe(
        m,
        [0, 0, 0],
        [
          [r1 + 0.004, 0],
          [r1, 0.017],
          [r0, 0.017],
          [r0 - 0.002, 0.008],
        ],
        28,
        iron,
      )
  lathe(
    m,
    [0, 0, 0],
    [
      [0.385, 0.009],
      [0, 0.009],
    ],
    28,
    PIT,
  )
  ring(0.39, 0.372)
  ring(0.312, 0.292)
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2
    box(m, [Math.cos(a) * 0.341, Math.sin(a) * 0.341, 0.008], 0.05, 0.028, 0.008, a, iron)
  }
  for (let i = -5; i <= 5; i++)
    for (let j = -6; j <= 6; j++) {
      const x = i * 0.052,
        y = (j + (i % 2 ? 0.5 : 0)) * 0.046
      if (Math.hypot(x, y) < 0.265) box(m, [x, y, 0.008], 0.036, 0.026, 0.007, 0, iron)
    }
  return out
}

function bike(b: (typeof BIKES)[number]): Part {
  const out = new Part(),
    from = bikeModel(b.kind, 2, b.basket),
    // the frame of the model is white; it takes the colour of this one
    dye = (tint: string) => {
      const m = new Mesh()
      m.paint({ mat: 'lacquer', tint })
      m.vert(0, 0, 0, 0, 0, 1, 0, 0)
      return [...m.col.subarray(0, 4)]
    },
    white = dye('#ffffff'),
    own = dye(b.tint)
  for (let v = 0; v < from.verts; v++) {
    if (white.every((c, k) => from.col[v * 4 + k] === c)) own.forEach((c, k) => (from.col[v * 4 + k] = c))
    from.pos[v * 3] += from.pos[v * 3 + 2] * 0.3 * b.lean
  }
  out.m.append(from, [0, 0, 0], Math.PI - (b.face * Math.PI) / 180)
  return out
}

function build({ fine }: Context): Part {
  const out = new Part(),
    r = random('posts')
  POSTS.forEach(([x, y, z], i) => {
    const at: V3 = [x - AT[0], y - AT[1], z - ZERO],
      lean = new Part()
    // a slight lean: every ring of the post moves a little further to one side
    const a = r.range(0, Math.PI * 2),
      k = r.range(0, 0.05)
    lean.m.append(post(String(i), i === BROKEN, fine).m, [0, 0, 0])
    for (let v = 0; v < lean.m.verts; v++) {
      const up = lean.m.pos[v * 3 + 2]
      lean.m.pos[v * 3] += Math.cos(a) * k * up
      lean.m.pos[v * 3 + 1] += Math.sin(a) * k * up
    }
    out.put(lean, at)
    box(out.hit, at, 0.32, 0.32, 0.95)
  })
  for (const l of RAILS) rail(out, l.h, l.p, fine)
  if (fine) {
    const slots = grate(),
      lid = cover(IRON),
      along = (-4 * Math.PI) / 180
    for (const [x, y, z] of GRATES) out.put(slots, [x - AT[0], y - AT[1], z - ZERO], along)
    for (const [x, y, z] of COVERS) out.put(lid, [x - AT[0], y - AT[1], z - ZERO], along)
    out.put(cover(RUST), [RED_COVER[0] - AT[0], RED_COVER[1] - AT[1], RED_COVER[2] - ZERO], along)
  }
  if (fine) for (const b of BIKES) out.put(bike(b), [b.at[0] - AT[0], b.at[1] - AT[1], b.at[2] - ZERO])
  return out
}

export default landmark({
  title: 'Stone posts and rails of the Schlossplatz',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Schlossplatz_06_N%C3%B6rdliches_Wachthaus_A_IMG_3061.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Schloss_4260.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_F%C3%BCrstbisch%C3%B6fliches_Schloss_--_2020_--_6399.jpg (spacing on the southern lawn, the broken post)',
    'https://commons.wikimedia.org/wiki/File:Schlossplatz_01_S%C3%BCdliches_Wachthaus_B_IMG_3068.jpg (the last post beside the south house)',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_F%C3%BCrstbisch%C3%B6fliches_Schloss_--_2026_--_0742-8.jpg (rails at the corners)',
    'https://commons.wikimedia.org/wiki/File:Schlossplatz_06_N%C3%B6rdliches_Wachthaus_B_IMG_3058.jpg (rail of the promenade)',
    'https://commons.wikimedia.org/wiki/File:Schloss_M%C3%BCnster1.jpg (grates)',
    'aerial picture of Land NRW (places on the avenue)',
  ],
  at: [AT[0], AT[1]],
  bearing: 180,
  z: ZERO,
  build,
})
