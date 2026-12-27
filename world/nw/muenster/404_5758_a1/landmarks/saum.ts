// What the mower leaves standing beside the path to the IT centre, read off the photo of April 2025: long grass at the foot of the stele, a carpet of nettles
// east of the round hedge with a few dandelions in it, a row of purple dead nettles where the mower turned, herbs and one bigger plant at the foot of the low
// wall, and tufts of old grass that hang over its top. A low, lumpy body carries the green; what stands out of it is grown in a few pieces, laid side by side,
// each turned another way.
import { Part } from '../../../../../kit/landmark.ts'
import { unit, type Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { random, type Random } from '../../../../../kit/shapes.ts'
import { blade } from '../../../../../kit/shore.ts'

const leaf = (tint: string): Paint => ({ mat: 'foliage', tint }),
  GRASS = ['#465428', '#4e5e2b', '#414e26', '#566332'].map(leaf),
  /** Grass between the nettles, in their shade. */ DEEP = ['#3c4924', '#434f29', '#384422', '#49562f'].map(leaf),
  STRAW = ['#6d623e', '#5f5538', '#786a46'].map(leaf),
  NETTLE = ['#384623', '#3f4d29', '#313d1f', '#475731'].map(leaf),
  PURPLE = ['#282420', '#2d2824', '#24201d', '#3c422e'].map(leaf),
  /** Last year's leaves. */ DRY = ['#4d402c', '#574932', '#403529', '#61543d'].map(leaf),
  ROSETTE = ['#4f642e', '#5a6f36'].map(leaf),
  LAUREL = ['#3b5023', '#475e2a', '#546d32'].map(leaf),
  /** The mass under them, from its rim, where it takes the tone of the lawn, and from the footpath, where dry leaves lie, to its middle. The engine halves the
   *  light on whatever is greener than red, so that none of the tones may leave the green side. */
  RIM = [0x78, 0x90, 0x46],
  LITTER = [0x4e, 0x50, 0x37],
  MASS = {
    grass: [0x40, 0x4e, 0x26],
    meadow: [0x54, 0x67, 0x32],
    nettle: [0x2c, 0x3a, 0x1d],
    row: [0x39, 0x3c, 0x2d],
    herb: [0x46, 0x48, 0x31],
  },
  BLOOM: Paint = { mat: 'paint', tint: '#c8960c' }
const TURN = 6.2832

/** One leaf, a kite of two triangles seen from above: from its stalk outwards, its tip `up` over it. */
function flat(m: Mesh, [x, y, z]: V3, dir: number, long: number, wide: number, up: number) {
  const [c, s, f] = [Math.cos(dir), Math.sin(dir), m.verts]
  for (const [u, v, w] of [[0, 0, 0], [0.45, -1, 0.6], [1, 0, 1], [0.45, 1, 0.6]]) m.vert(x + c * long * u - s * wide * v, y + s * long * u + c * wide * v, z + up * w, c * 0.4, s * 0.4, 0.8, u, v, u ? 1 : 0.6) // prettier-ignore
  m.tri(f, f + 1, f + 2)
  m.tri(f, f + 2, f + 3)
}
/** Tussocks and single blades, half a metre across: `n` blades. */
function tufts(seed: string, tall: number, dry: number, n: number, green = GRASS): Part {
  const p = new Part(),
    r = random(seed)
  for (let i = 0; i < n; i++) {
    const a = r() * TURN,
      k = i % 3,
      [x, y] = [[-0.11, 0.05], [0.13, -0.08], [r.range(-0.28, 0.28), r.range(-0.28, 0.28)]][k], // prettier-ignore
      d = k < 2 ? r.range(0.01, 0.07) : 0
    p.m.paint(r.chance(dry) ? r.pick(STRAW) : r.pick(green))
    blade(
      p.m,
      x + Math.cos(a) * d,
      y + Math.sin(a) * d,
      -0.04,
      tall * r.range(0.5, 1.05),
      a,
      tall * r.range(0.25, 0.8),
      r.range(0.009, 0.018),
    )
  }
  return p
}
/** The top of a shoot: leaves in pairs, each pair across the one below it, smaller towards the tip. */
function shoot(m: Mesh, x: number, y: number, z: number, h: number, r: Random, low: readonly Paint[], top: readonly Paint[], pairs = 3) {
  const dir = r() * TURN
  for (let k = 0; k < pairs; k++) {
    m.paint(r.pick(k + 1 < pairs ? low : top))
    for (const s of [0, 1]) flat(m, [x, y, z + (h * (k + 0.4)) / pairs], dir + k * 1.571 + s * 3.1416 + r.range(-0.35, 0.35), r.range(0.055, 0.085) * (1.2 - k * 0.22), r.range(0.02, 0.028) * (1.2 - k * 0.22), r.range(-0.012, 0.02)) // prettier-ignore
  }
}
const carpet = (seed: string, tall: number, n: number, reach: number, low = NETTLE, top = NETTLE, stalk = false): Part => {
  const p = new Part(),
    r = random(seed)
  for (let i = 0; i < n; i++) {
    const [x, y, h] = [r.range(-reach, reach), r.range(-reach, reach), tall * r.range(0.6, 1.1)]
    if (stalk) (p.m.paint(r.pick(top)), blade(p.m, x, y, -0.03, h, r() * TURN, 0.02, 0.006))
    shoot(p.m, x, y, 0, h, r, low, top, stalk ? 4 : 3)
  }
  return p
}
/** A flat rosette, with or without yellow heads on short stalks. */
function rosette(seed: string, heads: number): Part {
  const p = new Part(),
    r = random(seed)
  for (let i = 0; i < 9; i++) {
    p.m.paint(r.pick(ROSETTE))
    flat(p.m, [0, 0, 0.012], (i / 9) * TURN + r.range(-0.3, 0.3), r.range(0.09, 0.16), r.range(0.015, 0.024), r.range(0.02, 0.07))
  }
  for (let i = 0; i < heads; i++) {
    const [x, y, z] = [r.range(-0.07, 0.07), r.range(-0.07, 0.07), r.range(0.06, 0.13)]
    p.m.paint(ROSETTE[0])
    blade(p.m, x * 0.4, y * 0.4, 0, z, Math.atan2(y, x), Math.hypot(x, y) * 0.6, 0.004)
    for (const [k, up] of [[1, 0], [0.62, 0.009]]) p.m.face(Array.from({ length: 7 }, (_, n): V3 => [x + Math.cos((n / 7) * TURN) * 0.021 * k, y + Math.sin((n / 7) * TURN) * 0.021 * k, z + up]), BLOOM, [], undefined, [0, 0, 1]) // prettier-ignore
  }
  return p
}
/** Dead nettles, densely side by side: stalks a hand or two high, slender bodies of three faces, and round each of them two pairs of leaves that hang like shingles,
 *  the upper ones smaller and more purple. */
function spikes(seed: string): Part {
  const p = new Part(),
    r = random(seed)
  for (let i = 0; i < 7; i++) {
    const [x, y, h, dir, big] = [r.range(-0.17, 0.17), r.range(-0.17, 0.17), r.range(0.13, 0.23), r() * TURN, r.range(0.85, 1.2)]
    p.m.paint(r.pick(PURPLE))
    const foot = p.m.vert(x, y, 0.02, 0, 0, 1, 0, 0, 0.6),
      top = p.m.vert(x, y, h, 0, 0, 1, 0, 0.1),
      ring = [0, 1, 2].map(k => {
        const [c, s] = [Math.cos(dir + k * 2.094), Math.sin(dir + k * 2.094)]
        return p.m.vert(x + c * 0.017 * big, y + s * 0.017 * big, h * 0.62, c * 0.8, s * 0.8, 0.6, k * 0.03, 0.05)
      })
    for (const k of [0, 1, 2]) (p.m.tri(ring[k], ring[(k + 1) % 3], top), p.m.tri(ring[(k + 1) % 3], ring[k], foot))
    for (let k = 0; k < 2; k++) {
      const long = [0.046, 0.034][k] * big
      p.m.paint(r.pick(k ? PURPLE : [...PURPLE, NETTLE[0], NETTLE[1]]))
      for (const s of [0, 1]) flat(p.m, [x, y, h * [0.6, 0.86][k]], dir + k * 1.571 + s * 3.1416 + r.range(-0.25, 0.25), long, long * 0.42, -long * [0.5, 0.35][k]) // prettier-ignore
    }
  }
  return p
}
/** A few dry leaves, flat on the ground. */
function litter(seed: string): Part {
  const p = new Part(),
    r = random(seed)
  for (let i = 0; i < 7; i++) {
    p.m.paint(r.pick(DRY))
    flat(
      p.m,
      [r.range(-0.2, 0.2), r.range(-0.2, 0.2), r.range(0.005, 0.02)],
      r() * TURN,
      r.range(0.035, 0.075),
      r.range(0.01, 0.022),
      r.range(-0.005, 0.02),
    )
  }
  return p
}
/** The bigger plant at the wall, half a metre high: many stems with long shining leaves. */
function laurel(): Part {
  const p = new Part(),
    r = random('laurel')
  for (let i = 0; i < 17; i++) {
    const a = i * 2.4 + r.range(-0.3, 0.3),
      out = 0.03 + 0.25 * Math.sqrt((i + 0.5) / 17),
      h = r.range(0.34, 0.5) * (1.1 - out)
    p.m.paint(r.pick(PURPLE))
    blade(p.m, 0, 0, -0.03, h, a, out, 0.007)
    for (let k = 0; k < 11; k++) {
      const t = 0.25 + k * 0.075
      p.m.paint(r.pick(LAUREL))
      flat(
        p.m,
        [Math.cos(a) * out * t * t, Math.sin(a) * out * t * t, h * t],
        a + k * 2.4,
        r.range(0.1, 0.16),
        r.range(0.018, 0.027),
        r.range(-0.04, 0.04),
      )
    }
  }
  return p
}
const within = (x: number, y: number, ring: readonly V2[]) => {
  let c = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = [ring[i], ring[j]]
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c
  }
  return c
}
/** Where a line given by its corners stands at `x`. */
const level = (line: readonly V2[], x: number) => {
  let i = 1
  while (i + 1 < line.length && line[i][0] < x) i++
  const [a, b] = [line[i - 1], line[i]]
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])
}
/** Where the mower turned, and the edge of the footpath. */
const LINE: V2[] = [[84.6, 156.6], [86.2, 155], [87.3, 154.1], [88.5, 153.4], [89.8, 152.8], [91.6, 151.7], [94, 150.4], [97, 149]], // prettier-ignore
  EDGE: V2[] = [[82.75, 143.8], [86, 144.7], [90, 145.78], [94, 147.07], [97.6, 148.2]] // prettier-ignore
/** How far the finished lawn lies over the surveyed ground, in millimetres: every metre from 75, 143 eastwards, row by row to the north. The kit lays it over coarser
 *  triangles than the survey's, here up to a hand higher. */
const LAWN =
    `61 59 56 57 65 66 59 60 57 59 72 78 80 74 71 73 75 78 64 36 -96 -110 -112, 38 28 30 42 54 60 55 46 56 61 61 61 60 60 58 55 53 65 63 62 61 31 17, 9 13 27 41 55 70 49 35 69 73 80 70 57 43 52 52 54 59 49 46 62 62 80, 2 9 24 40 56 80 30 24 76 100 88 90 72 55 49 49 52 58 60 63 41 33 62, 2 4 21 39 49 70 13 13 54 80 84 83 70 58 56 55 53 49 50 53 58 50 52, 20 5 19 38 39 60 2 2 23 60 75 90 75 60 60 60 60 60 36 43 41 54 45, 53 35 38 49 40 60 8 11 26 82 108 124 94 80 84 82 81 72 51 46 52 58 82, 64 65 64 63 40 60 14 15 29 105 131 158 129 100 102 105 94 83 66 49 51 52 85, 69 55 59 58 41 60 21 19 35 82 94 121 108 80 81 98 114 95 74 52 49 53 97, 60 45 53 54 42 60 27 23 32 60 72 85 72 60 75 90 105 120 87 55 58 60 60, 68 53 59 63 54 68 44 39 33 65 75 77 80 65 65 79 92 105 105 70 75 75 65, 80 67 68 71 61 75 61 54 42 70 70 70 70 70 55 66 77 88 86 85 88 90 78, 65 59 64 70 69 83 78 68 52 65 63 62 60 57 58 53 62 70 77 85 75 75 83, 60 60 65 70 95 91 95 80 63 60 56 52 48 43 42 40 58 75 80 85 73 60 65, 65 60 61 63 89 63 79 69 56 51 56 54 53 48 45 41 54 70 79 85 51 42 63`
      .split(',')
      .map(r => r.trim().split(' ').map(Number)),
  over = (x: number, y: number) => {
    const [i, j] = [Math.min(21, Math.max(0, Math.floor(x - 75))), Math.min(13, Math.max(0, Math.floor(y - 143)))],
      [s, t] = [Math.min(1, Math.max(0, x - 75 - i)), Math.min(1, Math.max(0, y - 143 - j))]
    return ((LAWN[j][i] * (1 - s) + LAWN[j][i + 1] * s) * (1 - t) + (LAWN[j + 1][i] * (1 - s) + LAWN[j + 1][i + 1] * s) * t) / 1000
  }
/** How far a place lies inside (below 0) or outside the round hedge, in metres. */
const hedge = (x: number, y: number) => (Math.hypot((x - 85.35) / 2.93, (y - 149) / 3.3) - 1) * 3.1
const ease = (d: number, over: number) => Math.max(0, Math.min(1, d / over)) ** 0.7
/** A soft noise between about -1 and 1, so that nothing ends along a ruler. */
const stir = (x: number, y: number) =>
  0.55 * Math.sin(x * 2.3 + y * 1.7 + 1) * Math.sin(y * 2.9 - x * 0.8) +
  0.45 * Math.sin(x * 6.1 - y * 2.2) * Math.sin(y * 5.3 + x * 1.9 + 2)
/** How high the mass stands over the lawn and its tint. Long grass round the stele, dry leaves and low herbs in the shade south of the hedge, nettles east of it, low
 *  grass behind it and a ridge along the line. */
function mass(x: number, y: number): [h: number, tint: string, nettles: boolean] {
  const d = hedge(x, y),
    line = level(LINE, x) - y,
    foot = y - level(EDGE, x),
    s = stir(x, y),
    behind = y > 149,
    west = 85.7 + 0.35 * s,
    east = 87.4 - 0.4 * s,
    rag = 0.04 * Math.sin(x * 7.3 + 1) + 0.03 * Math.sin(x * 17.9) + 0.02 * Math.sin(x * 31),
    rim = Math.min(ease(x - 82.86, 0.25), ease(line + 0.44 + rag, 0.3)),
    lump = 1 + 0.3 * Math.sin(x * 5.3 + y * 2.1) * Math.sin(y * 4.7 - x * 1.3) + 0.22 * Math.sin(x * 11 + 2) * Math.sin(y * 9.4 + 1),
    each = {
      grass: Math.max(0.15 * ease(west - x, 0.7) * ease(147.6 - y, 0.8), 0.07 * ease(x - east, 0.6) * ease(96.5 - x, 3)),
      meadow: behind ? 0.055 * ease(x - 84.8 - 0.3 * s, 0.9) * ease(line + 0.3, 0.4) : 0,
      nettle: 0.2 * ease(x - east, 0.6) * ease(2.5 + 0.5 * s - d, 1.1) * ease(152.4 + 0.7 * s - y, 1.4) * ease(line - 0.25, 0.4),
      herb: behind ? 0 : 0.055 * ease(d + 0.25, 0.2) * ease(x - west + 0.5, 0.5) * ease(east + 0.5 - x, 0.5),
      row: 0.11 * ease(0.58 - Math.abs(line - 0.14), 0.34) * ease(x - 84.6, 0.4) * ease(95.6 - x, 1.5),
    },
    full = Math.max(each.grass, each.meadow, each.nettle, each.row, each.herb) * rim * lump - 0.012,
    // from the footpath it rises gently, but at once so far that it covers the ragged edge of the lawn
    h = Math.min(
      Math.max(full, !behind && x > 83 && line > 0.3 ? 0.055 * ease(96.6 - x, 1.4) - 0.02 : -1),
      0.05 * ease(foot + 0.18 + rag * 0.5, 0.06) - 0.012 + 0.45 * Math.max(0, foot),
    ),
    // the kinds run into each other, and all of them into the lawn or into the dry leaves at the edge of the footpath
    kinds = Object.keys(each) as (keyof typeof each)[],
    sum = kinds.reduce((a, k) => a + each[k] ** 2, 1e-9),
    k = ease(h, 0.05),
    edge = 1 - ease(foot - 0.02 + rag, 0.3),
    tint = [0, 1, 2].map(i => {
      const v = RIM[i] * (1 - k) + (k * kinds.reduce((a, n) => a + MASS[n][i] * each[n] ** 2, 0)) / sum
      return Math.round(v + (LITTER[i] - v) * edge)
    })
  return [h, '#' + tint.map(v => v.toString(16).padStart(2, '0')).join(''), each.nettle > each.grass && each.nettle > each.row]
}

/** `ground` turns a place of the block and a height, counted from six centimetres over the surveyed ground, into one of the landmark. */
export function hem(out: Part, ground: (x: number, y: number, up?: number) => V3) {
  /** The same over the finished lawn; `ground` counts from six centimetres over the survey. */
  const at = (x: number, y: number, up = 0) => ground(x, y, up + over(x, y) - 0.06)
  const r = random('hem'),
    long = [0, 1, 2].map(i => tufts(`long ${i}`, 0.27, 0.02, 30)),
    short = [0, 1, 2, 3].map(i => tufts(`short ${i}`, 0.13, 0.02, 14)),
    /** In the belt, where it stands in nettles and shade. */ deep = [0, 1, 2, 3].map(i => tufts(`deep ${i}`, 0.14, 0.03, 18, DEEP)),
    dry = [0, 1, 2, 3].map(i => litter(`dry ${i}`)),
    old = [0, 1, 2].map(i => tufts(`old ${i}`, 0.2, 0.18, 22)),
    nettles = [0, 1, 2, 3].map(i => carpet(`nettles ${i}`, 0.1, 12, 0.26)),
    /** Here and there a few shoots have outgrown the others. */ tall = [0, 1, 2].map(i => carpet(`tall ${i}`, 0.24, 9, 0.17)),
    herbs = [0, 1, 2].map(i => carpet(`foot ${i}`, 0.15, 3, 0.05, ROSETTE, NETTLE, true)),
    purple = [0, 1, 2, 3].map(i => spikes(`purple ${i}`)),
    blooms = [rosette('bloom a', 2), rosette('bloom b', 1), rosette('bloom c', 3)],
    plain = [rosette('plain a', 0), rosette('plain b', 0)],
    /** Lays pieces over a field: `pick` says which one lies at a place and how high, or none. */
    sow = (ring: readonly V2[], step: number, pick: (x: number, y: number) => [Part, number] | undefined) => {
      const [xs, ys] = [0, 1].map(k => ring.map(q => q[k]))
      for (let y = Math.min(...ys); y < Math.max(...ys); y += step)
        for (let x = Math.min(...xs); x < Math.max(...xs); x += step) {
          const [X, Y] = [x + r() * step, y + r() * step],
            p = within(X, Y, ring) ? pick(X, Y) : undefined
          if (p) out.put(p[0], at(X, Y, p[1]), r() * TURN)
        }
    }
  // the mass. Its body is woven from the footpath to the mowing line, close where it ends: a grid that crosses them slantwise would end in teeth
  const up = (x: number, y: number) => mass(x, y)[0],
    weave = (xs: readonly number[], rows: (x: number) => number[]) => {
      const m = out.m,
        g = xs.map(x =>
          rows(x).map((y): [number, number] => {
            const [h, tint] = mass(x, y),
              n = unit([(up(x - 0.1, y) - up(x + 0.1, y)) * 4, (up(x, y - 0.1) - up(x, y + 0.1)) * 4, 1]),
              p = at(x, y, h)
            m.paint(leaf(tint))
            return [m.vert(p[0], p[1], p[2], n[0], n[1], n[2], x, y, 0.7 + Math.min(0.3, Math.max(0, h) * 3)), h]
          }),
        )
      for (let i = 0; i + 1 < g.length; i++)
        for (let j = 0; j + 1 < g[i].length; j++) {
          const [a, b, c, d] = [g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]]
          if (Math.max(a[1], b[1], c[1], d[1]) <= 0) continue
          m.tri(a[0], b[0], c[0])
          m.tri(a[0], c[0], d[0])
        }
    },
    /** From `a` to `b`: first in the given steps, the rest in five equal ones. */
    steps = (a: number, b: number, first: readonly number[]) => {
      const k = Math.min(1, (0.7 * Math.abs(b - a)) / first[first.length - 1]) * Math.sign(b - a),
        s = first.map(v => a + v * k),
        e = s[s.length - 1]
      return [...s, ...[1, 2, 3, 4, 5].map(i => e + ((b - e) * i) / 5)]
    },
    /** Half the width of the hedge at `x`, as far as the body runs in under it. */ under = (x: number) =>
      2.87 * Math.sqrt(Math.max(0, 1 - ((x - 85.35) / 2.55) ** 2)),
    across = (a: number, b: number) =>
      Array.from({ length: Math.round((b - a) / 0.21) + 1 }, (_, i, all = Math.round((b - a) / 0.21)) => a + ((b - a) * i) / all),
    /** Where the two halves meet beside the hedge. */ middle = (x: number) =>
      149 + Math.max(0, Math.min(1, (x - 87.9) / 1.5)) * ((level(EDGE, x) + level(LINE, x)) / 2 - 149)
  weave(across(82.86, 97), x => steps(level(EDGE, x) - 0.2, middle(x) - under(x), [0, 0.05, 0.1, 0.16, 0.24, 0.34, 0.48, 0.7]))
  weave(across(84.6, 97), x =>
    steps(level(LINE, x) + 0.58, middle(x) + under(x), [0, 0.07, 0.14, 0.22, 0.32, 0.44, 0.56, 0.7, 0.86, 1.05]).reverse(),
  )
  // what stands out of it, between footpath, hedge and mowing line
  sow([...EDGE, ...[...LINE].reverse(), [83.6, 153.5], [82.8, 150]], 0.44, (x, y) => {
    const [h, , nettle] = mass(x, y)
    if (hedge(x, y) < 0.05) return
    if (nettle && h > 0.03) return [r.pick(r.chance(hedge(x, y) < 1.5 ? 0.45 : 0.15) ? tall : nettles), h - 0.02]
    if (x < 86 && y < 147.4) return [r.pick(long), Math.max(0, h - 0.03)]
    if (x < 87.9 && y < 147) return [r.pick(r.chance(0.45) ? dry : [...deep, ...plain, ...herbs, ...herbs]), Math.max(0, h)]
    return h > 0.02 && r.chance(x > 92 ? (98 - x) / 12 : 0.4) ? [r.pick(deep), h - 0.01] : undefined
  }) // prettier-ignore
  // along the footpath grass and herbs lean over the edge of the slabs, and dry leaves lie between them
  for (let x = 83; x < 97; x += r.range(0.14, 0.34)) out.put(r.pick(x > 85.9 && x < 87.8 ? [...herbs, ...deep] : deep), at(x, level(EDGE, x) + r.range(-0.03, 0.14), 0), r() * TURN) // prettier-ignore
  for (let x = 85; x < 97; x += r.range(0.2, 0.5)) out.put(r.pick(dry), at(x, level(EDGE, x) + r.range(0, 0.25), 0.045), r() * TURN) // prettier-ignore
  for (let i = 0; i < 6; i++) {
    const [a, b] = [LINE[i], LINE[i + 1]],
      n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.105)
    for (let k = i ? 0 : 4; k < n; k++) out.put(r.pick(purple), at(a[0] + ((b[0] - a[0]) * (k + r())) / n + r.range(-0.08, 0.08), a[1] + ((b[1] - a[1]) * (k + r())) / n - 0.12 + r.range(-0.3, 0.3), 0.04), r() * TURN) // prettier-ignore
  }
  for (const [x, y, k] of [[88.6, 146.9, 2], [88.85, 147.2, 0], [88.4, 146.5, 1], [89.7, 146.5, 0], [89.9, 146.8, 1], [83.5, 146.9, 1], [96.3, 148.6, 0]]) out.put(blooms[k], at(x, y, Math.max(0, up(x, y)) + 0.08), r() * TURN) // prettier-ignore
  // behind the low wall the lawn rises until it lies flush with its top. It is rough there, and old grass hangs over the edge. The rise is only to be seen: were it
  // solid, cars would slide over the wall and hang on it
  const bank = (x: number, y: number) => {
      const s = Math.min(1, Math.max(0, (x - 76) / 1.98)),
        e = Math.min(1, Math.max(0, Math.min(y - 142.7, 149.9 - y) / 0.7))
      return s * s * (3 - 2 * s) * e * e * (3 - 2 * e)
    },
    /** Finished lawn, and at the wall two fingers under its top. */ lawn = (x: number, y: number): V3 => {
      const p = at(x, y, -0.02)
      return [p[0], p[1], p[2] + bank(x, y) * 0.245]
    }
  const [X, Y] = [[76, 76.5, 77, 77.5, 77.99], Array.from({ length: 13 }, (_, i) => 142.7 + i * 0.6)] // prettier-ignore
  const m = out.m
  for (let i = 0; i + 1 < X.length; i++)
    for (let j = 0; j + 1 < Y.length; j++) {
      const f = m.verts
      m.paint({ mat: 'grass' })
      for (const [x, y] of [
        [X[i], Y[j]],
        [X[i + 1], Y[j]],
        [X[i + 1], Y[j + 1]],
        [X[i], Y[j + 1]],
      ]) {
        // prettier-ignore
        const p = lawn(x, y),
            [a, b] = [(bank(x - 0.05, y) - bank(x + 0.05, y)) * 2.45, (bank(x, y - 0.05) - bank(x, y + 0.05)) * 2.45],
            n = unit([a, b, 1])
        m.vert(p[0], p[1], p[2], n[0], n[1], n[2], x, y)
      }
      m.tri(f, f + 1, f + 2)
      m.tri(f, f + 2, f + 3)
    }
  sow([[76.6, 142.9], [77.8, 143.1], [77.85, 149.6], [76.7, 149.6]], 0.27, (x, y) => (r.chance((x - 76.4) / 1.2) ? [r.pick(short), bank(x, y) * 0.245 - 0.02] : undefined)) // prettier-ignore
  for (let y = 143; y < 149.6; y += r.range(0.1, 0.24)) out.put(r.pick(old), at(77.9 + r.range(-0.09, 0.05), y, bank(77.9, y) * 0.245 - 0.02), r() * TURN) // prettier-ignore
  // at the foot of the wall, on the side of the path
  for (const y of [143.45, 143.6, 144.08, 144.2, 144.49, 145.07, 145.34, 145.89, 146.5, 146.91, 147.4, 148.37, 148.62, 148.9]) out.put(r.pick(y > 145 && y < 147 ? herbs : [...herbs, ...plain]), at(78.4 + r.range(-0.02, 0.05), y, -0.01), r() * TURN) // prettier-ignore
  for (const [y, k] of [[144.62, 0], [144.8, 1], [147.1, 2]]) out.put(blooms[k], at(78.5, y), r() * TURN) // prettier-ignore
  out.put(laurel(), at(78.5, 147.95), 0.4)
}
