// Summer at the two inns. See the 2018 view across the square in
// spiekerhof.ts. Red umbels trail down over the ledges. The pots on the
// tables are smaller, sparser and pinker in the recent spring photograph.
import { Part } from '../../../../../kit/landmark.ts'
import { add, cross, unit, type Mesh, type Paint, type V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, random, tube } from '../../../../../kit/shapes.ts'

type Rand = ReturnType<typeof random>
const iron: Paint = { mat: 'paint', tint: '#292f2d' },
  zinc: Paint = { mat: 'paint', tint: '#47544c' },
  stem: Paint = { mat: 'plain', tint: '#46532a' },
  earth: Paint = { mat: 'soil', tint: '#382b21' },
  reds = ['#d81323', '#ba0b26', '#ef2538', '#e31e25', '#b2101e'],
  pinks = ['#d3445b', '#bf3158', '#e9557e', '#e18092', '#efabba'],
  greens = ['#374722', '#48602e', '#627137', '#405728', '#677843'],
  tau = 2 * Math.PI

function radial(angle: number, r: number, z: number): V3 {
  return [r * Math.cos(angle), r * Math.sin(angle), z]
}

// A thin, turned leaf. The two sides have different tones so that a box
// seen from below still reads as a mass of leaves against the brick.
function leaf(m: Mesh, base: V3, angle: number, span: number, length: number, rise: number, tint: string, close = true) {
  const at = (u: number, v: number, z: number) =>
    add(add(base, radial(angle, u * length, rise * u + z)), radial(angle + Math.PI / 2, span * v, 0))
  const points = close
    ? [base, at(0.41, -0.5, 0.008), at(0.91, -0.31, 0.003), at(1, 0, 0), at(0.84, 0.4, 0.003), at(0.29, 0.48, 0.009)]
    : [base, at(0.52, -0.5, 0.008), at(1, 0, 0), at(0.42, 0.5, 0.01)]
  m.face(points, { mat: 'plain', tint })
  m.face(points.reverse(), { mat: 'plain', tint, k: 0.78 })
}

// The corollas at arm’s length have two rounded shoulders per petal and
// a darker throat. Close the spaces between them with the inner buds.
function flower(m: Mesh, o: V3, n: V3, size: number, tint: string, phase: number, detail: boolean) {
  const x = unit(cross([0, 0, 1], n)),
    y = cross(n, x),
    hub = m.paint({ mat: 'plain', tint }).vert(...o, ...n, 0, 0, 0.47),
    count = detail ? 15 : 6
  // At the upper windows the whole flower is only a few pixels wide.
  for (let i = 0; i < count; i++) {
    const a = phase + (i * tau) / count,
      k = detail ? (i % 3 ? 1 : 0.63) : i % 2 ? 1.09 : 0.92,
      u = Math.cos(a) * size * k,
      v = Math.sin(a) * size * k,
      q = add(add(add(o, n, size * 0.22 * k), x, u), y, v)
    m.vert(...q, ...n, u, v, k >= 1 ? 1 : 0.83)
  }
  for (let i = 0; i < count; i++) m.tri(hub, hub + 1 + i, hub + 1 + ((i + 1) % count))
}

function head(m: Mesh, p: V3, r: Rand, palette: string[], detail: boolean, scale: number) {
  const phase = r() * tau,
    c = r.pick(palette),
    t = scale * (detail ? 0.027 : 0.045)
  // Tiny calyx behind the first ring of petals.
  const tip = m.paint({ mat: 'plain', tint: c, k: 0.63 }).vert(...add(p, [0, 0, t]), 0, 0, 1, 0, 0)
  for (let i = 0; i < 4; i++) {
    const n = radial((i * tau) / 4, 1, 0)
    m.vert(...add(p, n, t), ...n, 0, 0)
  }
  const foot = m.vert(...add(p, [0, 0, -t]), 0, 0, -1, 0, 0)
  for (let i = 0; i < 4; i++) {
    const a = tip + 1 + i,
      b = tip + 1 + ((i + 1) % 4)
    m.tri(tip, a, b)
    m.tri(foot, b, a)
  }
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4 + phase,
      n = unit(radial(a, 0.84, 0.95 - 0.48 * i))
    flower(m, add(p, n, t * 0.65), n, t * 1.24, i % 2 ? c : r.pick(palette), a, detail)
  }
}

// Reuse the same small plants on different ledges with a different
// spacing, twist and drop. The outward sprays are rooted inside the rim.
function geranium(seed: number, hanging: boolean, detail: boolean) {
  const p = new Part(),
    m = p.m,
    r = random(seed)
  const z = r.range(0.118, 0.213)
  lathe(
    m,
    [0, -0.015, -0.04],
    [
      [0.067, 0],
      [0.133, 0.067],
      [0.095, z * 0.78],
      [0, z + 0.012],
    ],
    5,
    { mat: 'foliage', tint: r.pick(greens) },
  )
  const crown: V3 = [0, -0.015, z * 0.69]
  for (let i = 0; i < (detail ? 13 : 6); i++) {
    const a = 2.4 * i + r() * 0.36
    leaf(
      m,
      add(crown, radial(a, 0.051, -r() * 0.045)),
      a,
      r.range(0.081, 0.129),
      r.range(0.104, 0.149),
      r.range(-0.071, 0.103),
      r.pick(greens),
      detail,
    )
  }
  const scatter = (start: V3, tip: V3) => {
    tube(m, [start, tip], 0.005, 3, stem)
    head(m, tip, r, reds, detail, detail ? r.range(0.96, 1.43) : r.range(0.94, 1.28))
  }
  scatter(crown, [r.range(-0.095, 0.088), r.range(-0.096, 0.005), z + r.range(0.012, 0.12)])
  scatter(crown, [r.range(0.013, 0.114), -0.173, z - 0.033])
  scatter(crown, [-0.078, -0.206, r.range(0.048, 0.177)])
  const end: V3 = [r.range(-0.093, 0.093), -r.range(0.256, 0.34), hanging ? -r.range(0.121, 0.279) : -r.range(0.021, 0.104)]
  const start: V3 = [0, -0.217, 0.042]
  tube(m, [crown, start, end], 0.008, 3, stem)
  const leaves = hanging ? 9 : 5
  const onStem = (s: number): V3 => [end[0] * s, start[1] * (1 - s) + end[1] * s, start[2] * (1 - s) + end[2] * s]
  for (let i = 0; i < leaves; i++) {
    leaf(
      m,
      onStem(i / leaves),
      -r.range(0.13, 1.18) - (i % 2 ? 1.62 : 0),
      r.range(0.099, 0.146),
      r.range(0.111, 0.177),
      r.range(-0.089, 0.013),
      r.pick(greens),
      detail,
    )
  }
  const b = onStem(r.range(0.18, 0.59))
  scatter(b, add(b, [-0.078, -0.117, 0.041]))
  if (!detail && hanging) scatter(start, [r.range(0.056, 0.109), -0.321, r.range(-0.092, 0.046)])
  scatter(end, add(end, [r.range(-0.067, 0.064), -0.085, 0.019]))
  return p
}

export function windowBoxes(fine: boolean) {
  if (!fine) return () => new Part()
  const sprays = [false, true].map(detail => Array.from({ length: 6 }, (_, i) => geranium(460 + i, i >= 3, detail)))
  return (width: number, seed: number, detail = false) => {
    const p = new Part(),
      m = p.m,
      r = random(seed)
    // Galvanised lip, soil, narrow returns and the folded brackets
    // under the sill. Local zero is the back edge at soil height.
    box(m, [0, -0.16, -0.194], width, 0.284, 0.165, 0, iron, true)
    box(m, [0, -0.158, -0.047], width + 0.022, 0.314, 0.035, 0, zinc, true)
    box(m, [0, -0.158, -0.014], width - 0.028, 0.267, 0.015, 0, earth)
    for (const s of [-1, 1]) {
      const x = s * width * 0.34
      box(m, [x, -0.097, -0.231], 0.047, 0.445, 0.039, 0, iron, true)
      box(m, [x, 0.094, -0.345], 0.047, 0.148, 0.14, 0, iron, true)
      tube(
        m,
        [
          [x, 0.028, -0.322],
          [x, -0.178, -0.215],
        ],
        0.017,
        4,
        iron,
      )
    }
    const count = Math.ceil(width / 0.233),
      variants = sprays[detail ? 1 : 0]
    for (let i = 0; i < count; i++) {
      const x = ((i + r.range(0.38, 0.62)) / count - 0.5) * width
      const spill = (i + seed) % 3 !== 1
      p.put(
        variants[(spill ? 3 : 0) + ((i + seed + Math.floor(i / 3)) % 3)],
        [x, -r.range(0.143, 0.183), r.range(-0.029, 0.016)],
        r.range(-0.359, 0.295),
      )
    }
    return p
  }
}

// Table arrangements are small enough to see the stems, the lip of the
// pot, and soil in the gaps. The plants sit just above the wood or cloth.
export function tablePot(seed: number) {
  const p = new Part(),
    m = p.m,
    r = random(seed)
  lathe(
    m,
    [0, 0, 0],
    [
      [0.05, 0],
      [0.055, 0.006],
      [0.07, 0.098],
      [0.079, 0.1],
      [0.08, 0.116],
      [0.076, 0.122],
      [0.067, 0.122],
      [0.064, 0.108],
    ],
    12,
    { mat: 'plain', tint: r.pick(['#93644a', '#9b6e52', '#755744']) },
  )
  lathe(
    m,
    [0, 0, 0.108],
    [
      [0.066, 0],
      [0, 0.001],
    ],
    12,
    earth,
  )
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4,
      h = r.range(0.23, 0.331),
      base = radial(a, 0.023, 0.104),
      extent = r.range(0.039, 0.08),
      end = radial(a, extent, h)
    tube(m, [base, end], 0.0035, 3, stem)
    for (let k = 0; k < 4; k++) {
      const v = 0.12 + ((h - 0.14) * k) / 4
      leaf(
        m,
        radial(a, 0.023 + (extent - 0.023) * ((v - 0.104) / (h - 0.104)), v),
        a + (k % 2 ? 1 : -1) * 0.86,
        r.range(0.027, 0.047),
        0.048,
        r.range(0.005, 0.04),
        r.pick(greens),
      )
    }
    if (i < 4) head(m, end, r, pinks, true, 0.53)
  }
  return p
}

// A spray of long narrow leaves. The same branch is turned about the
// trunk several times, with the flower heads held above the lower leaves.
function branch(seed: number, blossom: boolean) {
  const p = new Part(),
    m = p.m,
    r = random(seed)
  const wood: Paint = { mat: 'plain', tint: '#6d593a' }
  const end = radial(0, 0.342, r.range(0.41, 0.68))
  tube(m, [[0, 0, 0], end], 0.009, 4, wood)
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4,
      origin = add([0, 0, 0], end, 0.15 + i * 0.13),
      tip = add(origin, radial(a, 0.148, r.range(0.164, 0.328)))
    tube(m, [origin, tip], 0.005, 3, stem)
    for (let j = 0; j < 12; j++) {
      const k = j / 12,
        b = add(origin, radial(a, k * 0.148, (tip[2] - origin[2]) * k)),
        angle = a + j * 2.4
      const c = r.pick(greens),
        w = radial(angle + Math.PI / 2, 0.019, 0),
        d = radial(angle, r.range(0.103, 0.182), r.range(-0.107, 0.138)),
        v = add(add(b, d, 0.49), [0, 0, 0.026])
      const shape = [b, add(v, w, -1), add(b, d), add(v, w)]
      // Fold at the midrib.
      for (const side of [shape, [shape[0], shape[3], shape[2], shape[1]]]) {
        m.face([side[0], side[1], side[2]], { mat: 'plain', tint: c })
        m.face([side[2], side[3], side[0]], { mat: 'plain', tint: c, k: 0.84 })
      }
    }
    if (blossom && i % 3 === 2) head(m, tip, r, pinks, true, 1.075)
  }
  return p
}

export function floweringShrub() {
  const p = new Part(),
    twigs = [branch(401, true), branch(403, false)],
    r = random(101)
  for (let i = 0; i < 12; i++) {
    const a = 2.4 * i,
      tip = radial(a, i < 8 ? 0.265 : 0.167, i < 8 ? r.range(0.166, 0.546) : r.range(0.586, 0.914))
    tube(p.m, [radial(a, 0.059, -0.07), tip], 0.014, 5, { mat: 'wood', tint: '#634a32' })
    p.put(twigs[i % 3 === 0 ? 1 : 0], tip, a + (i >= 8 ? 1.79 : 0))
  }
  return p
}
