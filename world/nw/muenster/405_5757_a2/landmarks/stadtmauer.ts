// What is left of Münster's town wall on the River Aa, with the stone banks of the river below it.
//
// The survey knows neither. The official terrain model shows a step of six metres in a 2 m grid, which the ground turns into a
// slope; the wall therefore stands about 2 m in front of the step's middle, so that no earth shows through its face.
// Line and top: terrain and surface model. The two materials, the loopholes and the ragged top: photos by Rainer Halama (2021)
// and Dietmar Rabich (2020). ASSUMED: the low part west of x 30, seen only far away in the photos, is all rubble.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, random, tube } from '../../../../../kit/shapes.ts'
import { blade } from '../../../../../kit/shore.ts'

const OX = 75,
  OY = 120,
  BRICK: Paint = { mat: 'brick', tint: '#a07a5c' },
  RUBBLE: Paint = { mat: 'ashlar', tint: '#b3a077' },
  COPING: Paint = { mat: 'brick', tint: '#74584b' },
  EARTH: Paint = { mat: 'grass', tint: '#4a5030' },
  DARK: Paint = { mat: 'plain', tint: '#221e1a' },
  BLOCKS: Paint[] = [
    { mat: 'stone', tint: '#8a7348' },
    { mat: 'stone', tint: '#75663f' },
    { mat: 'stone', tint: '#97845a' },
  ],
  // the lower course is wet and green with moss
  MOSSY: Paint[] = [
    { mat: 'stone', tint: '#66683a' },
    { mat: 'stone', tint: '#5a5a38' },
    { mat: 'stone', tint: '#77703f' },
  ]
/** x, y of the face, top of the wall. West to east, so that the river lies on the right. */
const LINE: [number, number, number][] = [
  [0.1, 123.4, 57.4],
  [8, 122.7, 57.5],
  [14, 123.1, 57.6],
  [20, 124.2, 57.7],
  [25, 126.6, 58.1],
  [28, 130.6, 58.6],
  [30.9, 133.6, 59],
  [31.7, 137.6, 60],
  [33.6, 139.5, 60.3],
  [36.8, 141.2, 60.4],
  [40.8, 143.1, 60.4],
  [44, 144.7, 60.5],
  [47.4, 142.4, 60.6],
  [54.2, 136.7, 60.65],
  [62.4, 132.7, 60.6],
  [73.9, 125.8, 60.6],
  [83.7, 119.8, 60.55],
  [93.7, 113.1, 60.3],
  [101.2, 107.9, 60],
  [106.6, 107.9, 57.2],
]
const FOOT = 53.6,
  SPLIT = 57.55

export default landmark({
  title: 'Town wall on the Aa',
  sources: [
    'Geobasis NRW: terrain model, surface model and aerial picture (dl-de/zero-2-0)',
    'https://commons.wikimedia.org/wiki/File:Münster-Altstadt-Westerholtsche_Wiese_DSC8574.jpg',
    'https://commons.wikimedia.org/wiki/File:Münster,_Westerholtsche_Wiese,_Reste_der_Stadtmauer_--_2020_--_7644.jpg',
  ],
  at: [OX, OY],
  bearing: 180,
  z: 0,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      r = random('stadtmauer'),
      tri = (a: V3, b: V3, c: V3) => m.face([a, b, c]),
      quad = (a: V3, b: V3, c: V3, d: V3) => {
        tri(a, b, c)
        tri(a, c, d)
      }
    // Columns about 0.9 m apart, each leaning a little differently; the top is as ragged as a roofless wall gets.
    type Col = { x: number; y: number; n: V2; top: number; k: number; /** metres along the wall */ s: number }
    const cols: Col[] = [],
      step = fine ? 0.9 : 6,
      normal = (i: number): V2 => {
        const [a, b] = [LINE[Math.max(0, i - 1)], LINE[Math.min(LINE.length - 1, i + 1)]],
          l = Math.hypot(b[0] - a[0], b[1] - a[1])
        return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]
      }
    let course = 0,
      run0 = 0
    for (let i = 0; i + 1 < LINE.length; i++) {
      const [a, b] = [LINE[i], LINE[i + 1]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.max(1, Math.round(l / step)),
        [na, nb] = [normal(i), normal(i + 1)]
      for (let k = 0; k < n + (i + 2 === LINE.length ? 1 : 0); k++) {
        const t = k / n
        if (r.chance(0.22)) course = r.range(-0.22, 0.12)
        cols.push({
          x: a[0] + (b[0] - a[0]) * t - OX,
          y: a[1] + (b[1] - a[1]) * t - OY,
          n: [na[0] + (nb[0] - na[0]) * t, na[1] + (nb[1] - na[1]) * t],
          top: a[2] + (b[2] - a[2]) * t + (fine ? course : 0),
          k: r(),
          s: run0 + l * t,
        })
      }
      run0 += l
    }
    const at = (c: Col, d: number, z: number): V3 => [c.x + c.n[0] * d, c.y + c.n[1] * d, z]
    const rows = fine ? [0, 0.2, 0.42, 0.62, 0.82, 1] : [0, 1],
      bulge = new Map<string, number>(),
      b = (i: number, k: string, s: number) => {
        const key = i + k
        if (!bulge.has(key)) bulge.set(key, fine ? r.range(-s, s) : 0)
        return bulge.get(key)!
      }
    /** A piece of wall face between two columns. Stones and bricks run on from piece to piece, `k` makes them smaller. */
    const skin = (p: Col, q: Col, low: [number, number, number, number], high: [number, number, number, number], k: number) => {
      const v = (c: Col, d: number, z: number) => {
        const [x, y] = at(c, d, z)
        return m.vert(x, y, z, c.n[0], c.n[1], 0, c.s * k, z * k)
      }
      const [a, b, c, d] = [v(p, low[0], low[2]), v(q, low[1], low[3]), v(q, high[1], high[3]), v(p, high[0], high[2])]
      m.tri(a, b, c)
      m.tri(a, c, d)
    }
    /** The ground behind the wall. Towards the road the wall stands free: there the terrain is up to two metres lower than its top. */
    const behind = (c: Col) => {
      const x = c.x + OX
      return Math.min(
        c.top - 0.3,
        x < 93.7 ? c.top - 0.55 : x < 101.2 ? 59.75 - ((x - 93.7) / 7.5) * 2 : 57.75 - ((x - 101.2) / 5.4) * 1.15,
      )
    }
    for (let i = 0; i + 1 < cols.length; i++) {
      const [p, q] = [cols[i], cols[i + 1]],
        // where stone gives way to brick, the seam wanders with the old courses
        sp = Math.min(p.top - 0.15, SPLIT + b(i, 's', 0.22)),
        sq = Math.min(q.top - 0.15, SPLIT + b(i + 1, 's', 0.22))
      m.paint(RUBBLE)
      for (let k = 0; k + 1 < rows.length; k++) {
        const z = (s: number, t: number) => FOOT + (s - FOOT) * t,
          d = (c: number, k: number) => 0.32 - rows[k] * 0.22 + b(c, 'r' + k, 0.02) // battered foot
        skin(
          p,
          q,
          [d(i, k), d(i + 1, k), z(sp, rows[k]), z(sq, rows[k])],
          [d(i, k + 1), d(i + 1, k + 1), z(sp, rows[k + 1]), z(sq, rows[k + 1])],
          1.7,
        )
      }
      m.paint(BRICK)
      const d0 = [0.1 + b(i, 'r' + (rows.length - 1), 0), 0.1 + b(i + 1, 'r' + (rows.length - 1), 0)],
        mid = [b(i, 'm', 0.03), b(i + 1, 'm', 0.03)],
        zm = [(sp + p.top) / 2, (sq + q.top) / 2]
      if (p.top - sp > 0.3 || q.top - sq > 0.3) {
        skin(p, q, [d0[0], d0[1], sp, sq], [mid[0], mid[1], zm[0], zm[1]], 1)
        skin(p, q, [mid[0], mid[1], zm[0], zm[1]], [0, 0, p.top, q.top], 1)
      } else skin(p, q, [d0[0], d0[1], sp, sq], [0, 0, p.top, q.top], 1)
      m.paint(COPING)
      quad(at(p, 0, p.top), at(q, 0, q.top), at(q, -0.55, q.top + b(i + 1, 't', 0.06)), at(p, -0.55, p.top + b(i, 't', 0.06)))
      quad(
        at(p, -0.55, p.top + b(i, 't', 0.06)),
        at(q, -0.55, q.top + b(i + 1, 't', 0.06)),
        at(q, -0.6, behind(q) - 0.2),
        at(p, -0.6, behind(p) - 0.2),
      )
      // the ground behind it runs up to the wall
      m.paint(EARTH)
      quad(at(p, -0.6, behind(p)), at(q, -0.6, behind(q)), at(q, -3.8, behind(q)), at(p, -3.8, behind(p)))
      // a low bank at the foot hides where the coarse terrain still leans against the wall
      if (fine && p.top > 59.5 && q.top > 59.5 && p.x > -32)
        quad(at(p, 1.9, 54.15), at(q, 1.9, 54.15), at(q, 0.2, 55.05 + b(i + 1, 'e', 0.12)), at(p, 0.2, 55.05 + b(i, 'e', 0.12)))
      out.hit.face([at(p, 0.25, FOOT), at(q, 0.25, FOOT), at(q, 0, q.top), at(p, 0, p.top)])
      out.hit.face([at(p, 0, p.top), at(q, 0, q.top), at(q, -0.6, q.top), at(p, -0.6, p.top)])
      out.hit.face([at(q, -0.6, behind(q) - 0.2), at(p, -0.6, behind(p) - 0.2), at(p, -0.6, p.top), at(q, -0.6, q.top)])
      out.hit.face([at(p, -0.6, behind(p)), at(q, -0.6, behind(q)), at(q, -3.8, behind(q)), at(p, -3.8, behind(p))])
    }
    // the open end at the bank of the road
    const last = cols[cols.length - 1]
    m.face([at(last, 0.3, FOOT), at(last, -0.6, FOOT), at(last, -0.6, last.top), at(last, 0, last.top)].reverse(), BRICK)

    // behind the open end the ground runs down to the slope of the road
    const [z0, z1] = [behind(last), 54.45],
      bank = [at(last, -0.6, z0), [last.x + 3.1, last.y + 0.2, z1], [last.x + 2.4, last.y + 3.8, z0 - 0.35], at(last, -3.8, z0)] as V3[]
    m.face([at(last, -0.6, FOOT), at(last, -0.6, z0), [last.x + 3.1, last.y + 0.2, z1]], EARTH)
    m.paint(EARTH)
    quad(bank[0], bank[1], bank[2], bank[3])
    out.hit.face([bank[0], bank[1], bank[2]])
    out.hit.face([bank[0], bank[2], bank[3]])
    // and the cut at the border of the block, until the neighbour goes on with the wall
    const first = cols[0]
    m.face([at(first, 0.3, FOOT), at(first, 0, first.top), at(first, -0.6, first.top), at(first, -0.6, FOOT)], RUBBLE)
    m.face([at(first, 0.3, FOOT), at(first, 0, first.top), at(first, -0.6, first.top), at(first, -0.6, FOOT)].reverse(), RUBBLE)

    if (fine) {
      // loopholes in the brick, each in a frame of light stone, and the balls that stuck in the rubble in 1661
      let s = 0
      cols.forEach((c, i) => {
        if (!i || i + 1 >= cols.length) return
        s += Math.hypot(c.x - cols[i - 1].x, c.y - cols[i - 1].y)
        const f = new Face(at(c, 0.05, 0), [c.n[0], c.n[1], 0])
        if (c.top > 59.8 && Math.floor(s / 6.3) !== Math.floor((s - 0.9) / 6.3)) {
          f.block(m, -0.24, 58.62, 0.24, 58.78, -0.05, 0.05, BLOCKS[2])
          f.block(m, -0.24, 59.18, 0.24, 59.36, -0.05, 0.05, BLOCKS[2])
          f.panel(m, -0.13, 58.78, 0.13, 59.18, 0.045, DARK)
        }
        if (c.top > 59.8 && r.chance(0.14)) {
          const z = r.range(55.6, 57.1),
            p = at(c, 0.16, z)
          lathe(
            m,
            p,
            [
              [0, -0.13],
              [0.09, -0.09],
              [0.13, 0],
              [0.09, 0.09],
              [0, 0.13],
            ],
            8,
            { mat: 'stone', tint: '#6e685c' },
          )
        }
      })
    }

    // The banks. Two courses of big quarry blocks on the north side, single ones and a low edge on the south side
    const block = (m: Mesh, x: number, y: number, z: number, w: number, d: number, h: number, turn: number, paints = BLOCKS) => {
      const c = Math.cos(turn),
        s = Math.sin(turn),
        j = () => r.range(-0.07, 0.07),
        P = (u: number, v: number, z1: number): V3 => [x - OX + u * c - v * s, y - OY + u * s + v * c, z1]
      if (!fine) return box(m, [x - OX, y - OY, z], w, d, h, turn, BLOCKS[0])
      const lo = [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].map(([u, v]) => P((u * w) / 2 + j(), (v * d) / 2 + j(), z)),
        hi = [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].map(([u, v]) => P((u * (w - 0.16)) / 2 + j(), (v * (d - 0.16)) / 2 + j(), z + h + j() * 0.7)),
        mi = lo.map((p, i) => [p[0] + j() * 0.5, p[1] + j() * 0.5, z + h * 0.72] as V3)
      m.paint(r.pick(paints))
      for (let i = 0; i < 4; i++) {
        const k = (i + 1) % 4
        quad(lo[i], lo[k], mi[k], mi[i])
        quad(mi[i], mi[k], hi[k], hi[i])
      }
      quad(hi[0], hi[1], hi[2], hi[3])
    }
    const run = (line: V2[], courses: number, z0: number, gap: number) => {
      for (let i = 0; i + 1 < line.length; i++) {
        const [a, b] = [line[i], line[i + 1]],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          turn = Math.atan2(b[1] - a[1], b[0] - a[0]),
          nx = -Math.sin(turn),
          ny = Math.cos(turn)
        for (let c = 0; c < courses; c++)
          for (let u = 0; u < l - 0.3;) {
            const w = Math.min(l - u, fine ? r.range(0.75, 1.35) : 3)
            if (!r.chance(gap))
              block(
                m,
                a[0] + Math.cos(turn) * (u + w / 2) + nx * c * 0.22,
                a[1] + Math.sin(turn) * (u + w / 2) + ny * c * 0.22,
                z0 + c * 0.5,
                w - 0.07,
                0.75,
                0.52,
                turn,
                courses > 1 && !c ? MOSSY : BLOCKS,
              )
            u += w
          }
      }
    }
    run(
      [
        [58, 103.3],
        [66, 101.2],
        [74, 101.9],
        [84, 101.9],
        [94, 101.7],
        [106, 101.7],
        [114, 102.5],
        [120.5, 104.6],
        [127, 108.2],
      ],
      2,
      52.35,
      0.04,
    )
    run(
      [
        [105, 93.6],
        [92, 94.6],
      ],
      2,
      52.4,
      0,
    )
    run(
      [
        [91, 91.4],
        [91, 87],
      ],
      1,
      53.3,
      0.1,
    )
    if (fine) {
      run(
        [
          [29, 94],
          [25, 94.6],
        ],
        1,
        52.5,
        0,
      )
      // ASSUMED: a rough ramp of stones where our water meets the higher level of the block to the west (its water 53.06 m, ours 52.47 m)
      for (let y = 99.5; y < 115.5; y += 0.42)
        for (const [x, top] of [
          [8.95, 53.12],
          [9.55, 52.9],
          [10.2, 52.68],
        ])
          block(
            m,
            x + r.range(-0.12, 0.12),
            y + r.range(-0.12, 0.12),
            52.1,
            r.range(0.62, 0.9),
            r.range(0.5, 0.75),
            top - 52.1 + r.range(-0.08, 0.05),
            r.range(0, 3),
          )
      // the sill across the river and loose stones around it
      for (let i = 0; i < 15; i++)
        block(
          m,
          74.5 - i * 0.14 + r.range(-0.3, 0.3),
          100.4 - i * 0.6,
          52.0,
          r.range(0.5, 0.9),
          r.range(0.45, 0.7),
          r.range(0.3, 0.44),
          r.range(0, 3),
        )
      for (const [x, y, n, w] of [
        [6, 103, 14, 3.4],
        [33, 98.6, 26, 9],
        [64, 92.6, 9, 4],
        [16, 97.6, 6, 3],
        [47, 92.6, 8, 5],
      ])
        for (let i = 0; i < n; i++)
          block(
            m,
            x + r.range(-w, w),
            y + r.range(-1.6, 1.6),
            52.05,
            r.range(0.3, 0.75),
            r.range(0.25, 0.55),
            r.range(0.24, 0.5),
            r.range(0, 3),
          )
      // rushes stand in tufts along both banks; the ones that lean over dry out first
      const rush = (x: number, y: number, h: number) => {
        for (let i = 0; i < 22; i++) {
          const a = r() * 6.283,
            q = Math.sqrt(r()) * 0.2
          m.paint({ mat: 'foliage', tint: r.chance(0.2) ? '#8d8450' : r.pick(['#5a6d33', '#667a3a', '#4f6330']) })
          blade(
            m,
            x - OX + Math.cos(a) * q,
            y - OY + Math.sin(a) * q,
            52.3,
            h * r.range(0.6, 1.05),
            a,
            r.range(0.1, 0.6),
            r.range(0.012, 0.023),
          )
        }
      }
      const along = (line: V2[], every: number, off: number) => {
        for (let i = 0; i + 1 < line.length; i++) {
          const [a, b] = [line[i], line[i + 1]],
            l = Math.hypot(b[0] - a[0], b[1] - a[1])
          for (let u = 0; u < l; u += every * r.range(0.4, 1.7)) {
            const d = off * r.range(0.35, 1.5)
            rush(a[0] + ((b[0] - a[0]) * u - (b[1] - a[1]) * d) / l, a[1] + ((b[1] - a[1]) * u + (b[0] - a[0]) * d) / l, r.range(0.8, 1.35))
          }
        }
      }
      along(
        [
          [13, 112],
          [20, 109],
          [35, 110],
          [47, 105],
          [58, 103.2],
        ],
        0.9,
        -0.6,
      )
      along(
        [
          [58, 103.2],
          [66, 101.2],
          [74, 101.8],
          [84, 101.8],
          [94, 101.6],
        ],
        1.5,
        -0.7,
      )
      along(
        [
          [55, 91],
          [70, 91],
          [77.4, 91.6],
          [79.6, 93],
          [83, 94],
          [88, 93.4],
          [91.2, 92.6],
        ],
        1.2,
        0.3,
      )
      // three tree trunks that lie in the shallow water since the river was given back its banks
      const LOG: Paint = { mat: 'bark', tint: '#a3978a' }
      for (const [x0, y0, x1, y1, w] of [
        [36.4, 103.8, 37.4, 107.2, 0.3],
        [50.2, 100.6, 53.9, 101.7, 0.26],
        [57.6, 100.3, 59.4, 102.4, 0.24],
      ])
        tube(
          m,
          [
            [x0 - OX, y0 - OY, 52.5],
            [(x0 + x1) / 2 - OX + 0.1, (y0 + y1) / 2 - OY, 52.62],
            [x1 - OX, y1 - OY, 52.72],
          ],
          w,
          9,
          LOG,
        )
    }
    return out
  },
})
