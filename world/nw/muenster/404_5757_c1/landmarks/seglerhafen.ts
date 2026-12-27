// The small sailing harbour: quay deck, five jetties, boat racks, signal mast, the light columns along the water and the
// low block walls people sit on. Drawn in block metres (x east, y north), heights measured from the quay at 54.9 m.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, tube } from '../../../../../kit/shapes.ts'
import { COLUMNS } from './stellen.ts'

const QUAY = 54.9,
  WATER = -0.81,
  WOOD: Paint = { mat: 'wood', tint: '#6d6259' },
  GRATE: Paint = { mat: 'metal', tint: '#7d8482' },
  EDGE: Paint = { mat: 'metal', tint: '#b4b8b5' },
  DARK: Paint = { mat: 'metal', tint: '#5d6062' },
  FLOAT: Paint = { mat: 'plain', tint: '#33383a' },
  BLUE: Paint = { mat: 'plain', tint: '#2f4a68' },
  WHITE: Paint = { mat: 'paint', tint: '#cfd0cb' },
  STONE: Paint = { mat: 'dressed', tint: '#a49b8a' }

/** A beam lying along the line a to b: width, top and thickness. */
function beam(m: Mesh, a: V2, b: V2, w: number, top: number, thick: number, p: Paint) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1])
  box(m, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, top - thick], l, w, thick, Math.atan2(b[1] - a[1], b[0] - a[0]), p, true)
}
/** Where a line stands after `t` metres, `s` metres to its left. */
const along = (a: V2, b: V2, t: number, s = 0): V2 => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    x = (b[0] - a[0]) / l,
    y = (b[1] - a[1]) / l
  return [a[0] + x * t - y * s, a[1] + y * t + x * s]
}
const long = (a: V2, b: V2) => Math.hypot(b[0] - a[0], b[1] - a[1])

/** A deck of boards laid across, with a pale metal edge on both sides. */
function boards(out: Part, a: V2, b: V2, w: number, top: number, fine: boolean) {
  const l = long(a, b),
    turn = Math.atan2(b[1] - a[1], b[0] - a[0])
  beam(out.hit, a, b, w, top, 0.4, WOOD)
  beam(out.m, a, b, w - 0.1, top - (fine ? 0.045 : 0), 0.3, fine ? FLOAT : WOOD)
  if (!fine) return
  const n = Math.floor(l / 0.145),
    plank = [0, 1, 2].map(i => {
      const p = new Part()
      box(p.m, [0, 0, -0.045], l / n - 0.012, w - 0.04, 0.045, 0, { mat: 'wood', tint: ['#5f554d', '#584e47', '#665b52'][i] })
      return p
    })
  for (let i = 0; i < n; i++) {
    const q = along(a, b, ((i + 0.5) * l) / n)
    out.put(plank[(i * 7 + (i >> 2)) % 3], [q[0], q[1], top], turn)
  }
  for (const s of [-1, 1]) beam(out.m, along(a, b, 0, (s * w) / 2), along(a, b, l, (s * w) / 2), 0.05, top + 0.02, 0.16, EDGE)
}
/** A floating jetty with a metal grating, on dark floats. */
function floating(out: Part, a: V2, b: V2, w: number, top: number, fine: boolean) {
  const l = long(a, b)
  beam(out.m, a, b, w, top, 0.14, GRATE)
  beam(out.hit, a, b, w, top, 0.4, GRATE)
  if (!fine) return
  for (const s of [-1, 1]) beam(out.m, along(a, b, 0, (s * w) / 2), along(a, b, l, (s * w) / 2), 0.07, top + 0.03, 0.26, EDGE)
  for (let t = 1.2; t < l - 0.4; t += 3) beam(out.m, along(a, b, t - 0.7), along(a, b, t + 0.7), w - 0.3, top - 0.14, 0.62, FLOAT)
  for (let t = 1; t < l; t += 1) beam(out.m, along(a, b, t, -w / 2 + 0.05), along(a, b, t, w / 2 - 0.05), 0.025, top + 0.006, 0.02, DARK)
}
function boat(out: Part, a: V2, b: V2, base: number, hull: Paint, inside: Paint, mast: number) {
  // stern at a, bow at b: seven frames, each a flat V with a rounded chine
  const p = new Part(),
    l = long(a, b),
    W = l * 0.18,
    ring = (t: number): V3[] => {
      const w = W * (t < 0.45 ? 0.82 + 0.4 * t : 1 - ((t - 0.45) / 0.55) ** 2.2 * 0.98),
        h = 0.62 + 0.2 * t * t,
        x = t * l
      return [
        [x, -w, h],
        [x, -w * 0.82, 0.18 + 0.3 * t ** 4],
        [x, 0, 0.35 * t ** 6],
        [x, w * 0.82, 0.18 + 0.3 * t ** 4],
        [x, w, h],
      ]
    }
  const N = 8
  p.m.paint(hull)
  for (let i = 0; i < N; i++) {
    const q = ring(i / N),
      r = ring((i + 1) / N)
    for (let k = 0; k < 4; k++) p.m.face([q[k + 1], r[k + 1], r[k], q[k]])
  }
  p.m.face([...ring(0)].reverse())
  p.m.paint(inside)
  for (let i = 0; i < N; i++) {
    const q = ring(i / N),
      r = ring((i + 1) / N)
    p.m.face([
      [q[0][0], q[0][1], q[0][2] - 0.04],
      [r[0][0], r[0][1], r[0][2] - 0.04],
      [r[4][0], r[4][1], r[4][2] - 0.04],
      [q[4][0], q[4][1], q[4][2] - 0.04],
    ])
  }
  if (mast) {
    lathe(p.m, [l * 0.62, 0, 0.6], [[0.045, 0], [0.03, mast]], 6, EDGE) // prettier-ignore
    tube(p.m, [[l * 0.6, 0, 1.35], [l * 0.06, 0, 1.25]], 0.1, 6, WHITE, true) // prettier-ignore
  }
  box(p.hit, [l / 2, 0, 0], l * 0.9, W * 1.7, 0.7)
  out.put(p, [a[0], a[1], base], Math.atan2(b[1] - a[1], b[0] - a[0]))
}

export default landmark({
  title: 'Sailing harbour at the Annette-Allee',
  at: [0, 0],
  bearing: 180,
  z: QUAY,
  sources: [
    'Geobasis NRW: plan of deck, jetties, racks, boats and walls (aerial picture)',
    'Commons, "Münster, Aasee, Restaurants -- 2019 -- 3461" and "3464-8" by Dietmar Rabich, CC BY-SA 4.0: deck, jetties, light column',
    'Mapillary, sequence by "madmaxms", 25 September 2016: signal mast, walls, rails, light columns',
  ],
  build({ fine }) {
    const out = new Part(),
      m = out.m
    // Deck along the quay, pale edge stones on its land side
    boards(out, [210.6, 198.7], [235.4, 157.3], 2.3, -0.08, fine)
    for (const [a, b, s, w, t] of [
      [[210.6, 198.7], [235.4, 157.3], -1.42, 0.55, 0.6],
      [[188.6, 127.8], [236.1, 157.8], 0.3, 0.6, 1.3],
    ] as [V2, V2, number, number, number][]) {
      // edge stones, 2 m long
      const l = long(a, b),
        n = fine ? Math.round(l / 2) : 1
      for (let i = 0; i < n; i++)
        beam(m, along(a, b, (i * l) / n, s), along(a, b, ((i + 1) * l) / n - 0.012, s), w, -0.09, t, {
          mat: 'concrete',
          tint: i % 3 ? '#8b8579' : '#827c70',
        })
      beam(out.hit, along(a, b, 0, s), along(a, b, l, s), w, -0.09, t, STONE)
    }
    // Edge stones where the square ends at the water: higher beside the slipway, low along the stairs
    for (const [a, b, top] of [
      [[210.9, 200.05], [217.6, 204.2], -0.46],
      [[217.6, 204.2], [233.6, 214.1], -0.62],
      [[233.6, 214.1], [240.2, 218.45], -0.62],
      [[240.2, 218.45], [246.6, 222.85], -0.62],
      [[246.6, 222.85], [250, 224.95], -0.62],
    ] as [V2, V2, number][]) {
      const l = long(a, b),
        n = fine ? Math.max(1, Math.round(l / 2)) : 1
      for (let i = 0; i < n; i++) beam(m, along(a, b, (i * l) / n), along(a, b, ((i + 1) * l) / n - 0.012), 0.55, top, 1, { mat: 'concrete', tint: i % 3 ? '#8b8579' : '#827c70' }) // prettier-ignore
      beam(out.hit, a, b, 0.55, top, 1, STONE)
    }
    // Wooden jetty in the south, 3 m wide, with a plate where it meets the deck
    boards(out, [237.6, 160.8], [251.6, 169.8], 3, -0.09, fine)
    beam(m, [235.6, 159.5], [237.6, 160.8], 2.9, -0.07, 0.06, { mat: 'metal', tint: '#5a5e5e' })
    beam(out.hit, [235.4, 159.4], [237.8, 160.9], 2.9, -0.07, 0.3, GRATE)
    // The two floating ones
    floating(out, [217.4, 189], [234.9, 199.8], 1.65, -0.2, fine)
    floating(out, [228.5, 171], [243.2, 180], 1.65, -0.2, fine)
    floating(out, [242, 183.1], [244.2, 179.4], 1.7, -0.2, fine)
    // Short wooden ones at the square
    boards(out, [231.4, 217], [237, 207.4], 1.3, -0.1, fine)
    boards(out, [246.3, 226], [251.9, 216.4], 1.3, -0.1, fine)
    if (fine)
      for (const [a, b] of [
        [
          [221.4, 191.2],
          [223.5, 187.4],
        ],
        [
          [225.5, 193.7],
          [227.5, 190],
        ],
        [
          [232, 173.6],
          [230, 177.4],
        ],
        [
          [236.1, 176.2],
          [234.1, 180.1],
        ],
        [
          [232.6, 164.9],
          [235.4, 166.9],
        ],
      ] as [V2, V2][])
        // prettier-ignore
        beam(m, a, b, 0.16, -0.3, 0.16, EDGE)
    // Landing stage in the south-west, the bank path runs above it
    beam(m, [27, 8.4], [16, -5.8], 2.1, -0.35, 0.5, { mat: 'concrete', tint: '#8b8a84' })
    beam(out.hit, [27, 8.4], [16, -5.8], 2.1, -0.35, 0.5, STONE)
    // Racks for dinghies: white rollers in the north, blue floats in the south
    const racks: [V2, V2][] = [[[220.7, 193.1], [218.6, 196.7]], [[222.5, 194.2], [220.3, 197.8]], [[224.3, 195.3], [222.1, 198.9]], [[226, 196.5], [223.8, 200]], [[227.7, 197.5], [225.5, 201.1]], [[229.4, 198.6], [227.1, 202.1]], [[231, 199.6], [228.9, 203.1]]] // prettier-ignore
    for (const [a, b] of racks) {
      if (fine) for (const s of [-0.17, 0.17]) beam(m, along(a, b, 0, s), along(a, b, long(a, b), s), 0.13, -0.28, 0.13, WHITE)
      else beam(m, a, b, 0.4, -0.28, 0.13, WHITE)
      if (fine) for (let t = 0.3; t < 4; t += 0.75) beam(m, along(a, b, t, -0.24), along(a, b, t, 0.24), 0.1, -0.22, 0.1, FLOAT)
    }
    for (const [t, w] of [[0.6, 0.06], [3.4, 0.06]]) beam(m, along(racks[0][0], racks[0][1], t), along(racks[6][0], racks[6][1], t), w, -0.42, 0.08, EDGE) // prettier-ignore
    for (const [a, b] of [
      [
        [228.3, 195],
        [231, 190.6],
      ],
      [
        [230.6, 196.4],
        [233.4, 192],
      ],
      [
        [232.8, 197.7],
        [235.7, 193.3],
      ],
      [
        [235, 199],
        [238, 194.5],
      ],
    ] as [V2, V2][])
      // prettier-ignore
      beam(m, a, b, 0.55, -0.42, 0.55, BLUE)
    // Raft with a box at the root of the northern jetty
    beam(m, [215.9, 194.9], [217.9, 191.4], 2.7, -0.3, 0.5, FLOAT)
    beam(out.hit, [215.9, 194.9], [217.9, 191.4], 2.7, -0.3, 0.5, FLOAT)
    box(m, [216.8, 193.3, -0.3], 1.4, 0.9, 0.55, -1, GRATE)
    boat(out, [231.7, 188.1], [235.9, 184.8], WATER - 0.16, WHITE, { mat: 'plain', tint: '#8f9490' }, 6.2)
    boat(out, [237.9, 184.6], [241.2, 180.9], WATER - 0.16, WHITE, { mat: 'plain', tint: '#8f9490' }, 6.2)
    boat(out, [205, 200.9], [207.4, 197.4], 0.12, { mat: 'plain', tint: '#9aa1a3' }, { mat: 'plain', tint: '#6a6f70' }, 0)
    for (const t of [1, 2.8])
      beam(m, along([204.5, 200.6], [206.9, 197.1], t), along([205.5, 201.2], [207.9, 197.7], t), 0.12, 0.2, 0.3, WOOD)

    // Seat walls: three courses of pale blocks along the lawn, with a thin joint every block
    const wall = (path: V2[], h: number) => {
      for (let i = 0; i + 1 < path.length; i++) {
        const [a, b] = [path[i], path[i + 1]],
          l = long(a, b)
        beam(out.hit, a, b, 0.5, h, h + 0.5, STONE)
        if (!fine) {
          beam(m, a, b, 0.5, h, h + 0.5, STONE)
          continue
        }
        beam(m, a, b, 0.46, h - 0.02, h + 0.5, { mat: 'concrete', tint: '#6f685c' })
        const course = h / 3
        for (let c = 0; c < 3; c++)
          for (let t = c % 2 ? -0.75 : 0; t < l; t += 1.5)
            beam(m, along(a, b, Math.max(0, t + 0.006)), along(a, b, Math.min(l, t + 1.494)), 0.5, h - c * course, course - 0.012, STONE)
      }
    }
    wall([[204.6, 194.6], [207.5, 189.8], [214.5, 177.6]], 0.5) // prettier-ignore
    wall([[214.5, 177.6], [225.7, 159.2], [193.5, 138.5]], 0.72) // prettier-ignore
    wall([[193.5, 138.5], [187, 134.9], [184.4, 135.2]], 0.5) // prettier-ignore
    // Cheek beside the slipway
    beam(m, [214.3, 209.2], [217.6, 204.4], 0.35, 0.7, 1.6, STONE)
    beam(out.hit, [214.3, 209.2], [217.6, 204.4], 0.35, 0.7, 1.6, STONE)

    // Light columns: dark steel, the upper part a frosted tube, a small sensor on the cap
    const col = new Part()
    lathe(col.m, [0, 0, -0.1], [[0.095, 0], [0.095, 2.9]], fine ? 14 : 5, DARK) // prettier-ignore
    lathe(col.m, [0, 0, 2.8], [[0.088, 0], [0.088, 1.35]], fine ? 14 : 5, { mat: 'plain', tint: '#d5dad6' }) // prettier-ignore
    lathe(col.m, [0, 0, 4.15], [[0.095, 0], [0.095, 0.27], [0, 0.29]], fine ? 14 : 5, DARK) // prettier-ignore
    if (fine) lathe(col.m, [0, 0, 4.43], [[0.02, 0], [0.02, 0.1], [0.05, 0.1], [0.05, 0.2], [0, 0.21]], 8, DARK) // prettier-ignore
    box(col.hit, [0, 0, 0], 0.22, 0.22, 4.4)
    for (const [x, y, z] of COLUMNS) out.put(col, [x, y, z - QUAY])

    // Signal mast of the club with its yard; the lines run down to a cleat
    const M: V3 = [229.5, 154.7, 0],
      yard = 1.8,
      dir: V2 = [0.86, 0.51]
    lathe(m, M, [[0.075, -0.1], [0.07, 5], [0.045, 9.3], [0, 9.4]], fine ? 10 : 5, { mat: 'metal', tint: '#8b8f8e' }) // prettier-ignore
    box(out.hit, M, 0.2, 0.2, 6)
    tube(m, [[M[0] - dir[0] * yard, M[1] - dir[1] * yard, 6.3], [M[0] + dir[0] * yard, M[1] + dir[1] * yard, 6.3]], 0.04, fine ? 6 : 4, DARK, true) // prettier-ignore
    if (fine)
      for (const s of [-1.6, -1.2, -0.8, -0.4, 0.4, 0.8, 1.2, 1.6]) {
        const x = M[0] + dir[0] * s,
          y = M[1] + dir[1] * s
        tube(m, [[x, y, 6.27], [M[0] + dir[0] * s * 0.62, M[1] + dir[1] * s * 0.62, 5.05], [M[0] + dir[0] * s * 0.05, M[1] + dir[1] * s * 0.05 - 0.08, 4.1]], 0.008, 3, DARK) // prettier-ignore
      }

    // Railings where the quay ends
    const rail = (path: V2[], h: number) => {
      const top = path.map(q => [q[0], q[1], h] as V3)
      tube(m, top, 0.025, fine ? 6 : 3, EDGE, true)
      if (fine) for (const k of [0.36, 0.68]) tube(m, path.map(q => [q[0], q[1], h * k] as V3), 0.012, 4, EDGE) // prettier-ignore
      for (let i = 0; i + 1 < path.length; i++) {
        const l = long(path[i], path[i + 1]),
          n = Math.max(1, Math.round(l / 1.6))
        beam(out.hit, path[i], path[i + 1], 0.06, h, h + 0.3, EDGE)
        for (let k = 0; k <= n; k++) {
          const q = along(path[i], path[i + 1], (k * l) / n)
          tube(m, [[q[0], q[1], -0.4], [q[0], q[1], h]], 0.022, fine ? 6 : 3, EDGE) // prettier-ignore
        }
      }
    }
    rail([[202.9, 137.4], [210.8, 142.5]], 1.05) // prettier-ignore
    rail([[176.4, 133], [178, 131.1], [180.2, 129.7], [183.4, 128.4], [188, 128]], 1.05) // prettier-ignore
    return out
  },
})
