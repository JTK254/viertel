// The Tuckesburg, 1891: the house of the founder of the old zoo. Rubble stone, a tiled saddle roof with a long dormer,
// and a tower under a bell-cast slate roof. The survey mixes it with the trees around, so heights come from photos.
// x runs along the south wall, y to the north, z = 0 at the lawn in front of it (61.2 m above sea level).
import { hole, wall } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, prism, tube } from '../../../../../kit/shapes.ts'
import { clear, ivy, openings, rim, rubble, solid, TAN, type Box, type Win } from './mauerwerk.ts'

const DRESSED: Paint[] = ['#a8946e', '#9a8661', '#b09c78', '#8f7b5a'].map(t => ({ mat: 'dressed', tint: t })),
  PALE: Paint = { mat: 'dressed', tint: '#a3906c' },
  GREY: Paint = { mat: 'dressed', tint: '#837c6d' },
  PINK: Paint = { mat: 'dressed', tint: '#9c7f69' },
  TILE: Paint = { mat: 'roof-tile', tint: '#a4543a' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#5b6066' },
  METAL: Paint = { mat: 'metal', tint: '#7f868b' },
  BRICK: Paint = { mat: 'brick-fine', tint: '#7e4334' },
  WOOD: Paint = { mat: 'wood', tint: '#3c2d23' },
  GREEN = '#2f4a40',
  W = 9.52,
  D = 10.27,
  RIDGE = 4.85,
  TOP = 12.3,
  K = 0.955,
  /** Upper side of the roof over the house. */ roof = (y: number) => TOP - Math.abs(y - RIDGE) * K,
  T = { x0: 8.4, x1: 12.58, y0: 1.77, y1: 6 }

const win = (u: number, v: number, w: number, h: number, arch: number, o: Partial<Win> = {}): Win => ({
  u,
  v,
  w,
  h,
  arch,
  sashes: 2,
  transom: 0.66,
  bars: [1, 1],
  frame: GREEN,
  fw: 0.06,
  deep: 0.26,
  room: 'home',
  trim: GREY,
  ...o,
})

export default landmark({
  title: 'Tuckesburg',
  sources: [
    'outline: official survey, Geobasis NRW',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Alter_Zoo,_Tuckesburg_--_2016_--_1562.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Alter_Zoo,_Tuckesburg_--_2017_--_9482.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Alter_Zoo,_Tuckesburg_--_2020_--_9297.jpg',
    'photos by Dietmar Rabich, CC BY-SA 4.0. North side inferred',
  ],
  at: [70.36, 155.58],
  bearing: 175.72,
  z: 61.2,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      base = fine ? TAN.joint : TAN.far,
      ring: V2[] = [
        [0, 0],
        [W, 0],
        [W, D],
        [0, D],
      ]
    // ---- walls of the house
    const south = [1.76, 4.38, 7].flatMap(u => [win(u, 0.3, 0.84, 1.9, 0.16), win(u, 4.55, 0.86, 2, 0.43)]),
      north = [2.3, 5, 7.6].flatMap(u => [win(u, 0.3, 0.84, 1.9, 0.16), win(u, 4.4, 0.86, 1.95, 0.43)]),
      west = [3.2, 7.2]
        .flatMap(u => [win(u, 0.3, 0.84, 1.9, 0.16), win(u, 4.55, 0.8, 1.9, 0.4)])
        .concat(win(5.2, 8.35, 0.75, 1.55, 0.37, { sill: 0 })),
      side = (a: V2, b: V2, z1: number, list: Win[]) => {
        const f = wall(out, a, b, -1.6, z1, base, openings(list, fine), fine),
          L = Math.hypot(b[0] - a[0], b[1] - a[1])
        if (!fine) return f
        rubble(m, f, { u0: 0, u1: L, v0: -0.3, v1: z1 }, TAN, clear(list))
        for (const o of list) rim(m, f, o, 0.06, DRESSED, o.u)
        // a string course on small brackets, and a band at the spring of the upper arches
        f.block(m, 0, 3.42, L, 3.56, 0, 0.13, GREY)
        for (let u = 0.2; u < L; u += 0.42) f.block(m, u - 0.07, 3.24, u + 0.07, 3.42, 0, 0.1, GREY)
        const cuts = [
          0,
          ...list
            .filter(o => o.v > 4 && o.v < 5)
            .flatMap(o => [o.u - o.w / 2 - 0.24, o.u + o.w / 2 + 0.24])
            .sort((p, q) => p - q),
          L,
        ]
        for (let i = 0; i < cuts.length; i += 2) f.block(m, cuts[i], 6.02, cuts[i + 1], 6.18, 0, 0.1, GREY)
        return f
      }
    const sf = side(ring[0], ring[1], 7.62, south)
    side(ring[2], ring[3], 7.1, north)
    // gables: the west one with the wooden balcony, the east one half behind the tower
    // `behind` is wall that the tower covers: no stones there
    const gable = (a: V2, b: V2, along: (u: number) => number, list: Win[], behind: Box[] = []) => {
      const L = D,
        f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]),
        peak = along(0) < along(L) ? RIDGE : D - RIDGE,
        top = (u: number) => roof(along(u)) - 0.12
      m.face(
        [f.at(0, -1.6), f.at(L, -1.6), f.at(L, top(L)), f.at(peak, top(peak)), f.at(0, top(0))],
        base,
        fine ? list.map(o => hole(f, o.u, o.v, o.w, o.h, o.arch)) : [],
      )
      const set = openings(list, fine)
      for (const o of set) out.on(f, o.part, o.u, o.v)
      if (fine) {
        rubble(m, f, { u0: 0, u1: L, v0: -0.3, v1: TOP }, TAN, [...clear(list), ...behind], top)
        for (const o of list) rim(m, f, o, 0.06, DRESSED, o.v)
        f.block(m, 0, 3.42, L, 3.56, 0, 0.13, GREY)
        for (let u = 0.2; u < L; u += 0.42) f.block(m, u - 0.07, 3.24, u + 0.07, 3.42, 0, 0.1, GREY)
      }
      return f
    }
    const wf = gable(ring[3], ring[0], u => D - u, west)
    gable(
      ring[1],
      ring[2],
      u => u,
      [win(8.2, 4.5, 0.8, 1.9, 0.4), win(8.2, 0.3, 0.84, 1.9, 0.16)],
      [{ u0: T.y0 + 0.02, u1: T.y1 - 0.02, v0: -1, v1: 13 }],
    )

    // ---- the roof: two thin slabs with wooden undersides, dark boards at the gables
    const x0 = -0.62,
      x1 = W + 0.3,
      t = 0.16
    for (const [y, s] of [
      [-0.8, 1],
      [D + 0.8, -1],
    ] as const) {
      const z = roof(y),
        a: V3[] = [
          [x0, y, z],
          [x1, y, z],
          [x1, RIDGE, TOP],
          [x0, RIDGE, TOP],
        ],
        low = a.map(p => [p[0], p[1], p[2] - t] as V3)
      m.face(s > 0 ? a : [...a].reverse(), TILE)
      m.face(s > 0 ? [...low].reverse() : low, WOOD)
      for (const x of [x0, x1]) {
        const i = x === x0 ? [0, 3] : [1, 2],
          q = [a[i[0]], low[i[0]], low[i[1]], a[i[1]]]
        m.face((x === x0) === s > 0 ? [...q].reverse() : q, WOOD)
      }
      m.face(s > 0 ? [low[0], low[1], a[1], a[0]] : [low[1], low[0], a[0], a[1]], WOOD)
      if (fine) {
        tube(
          m,
          [
            [x0, y - s * 0.06, z - 0.05],
            [x1, y - s * 0.06, z - 0.05],
          ],
          0.065,
          6,
          METAL,
        )
        // rafters that carry the overhang
        for (let x = 0.3; x < W; x += 0.95) {
          const g = new Face([x, 0, 0], [1, 0, 0], [0, 1, 0])
          for (const [n, d] of [
            [1, 0.05],
            [-1, -0.05],
          ]) {
            const q = [
              [s > 0 ? y + 0.05 : D, 0],
              [s > 0 ? 0 : y - 0.05, 0],
            ].map(p => p[0])
            const r = [
              g.at(q[0], roof(q[0]) - t - 0.14, d),
              g.at(q[1], roof(q[1]) - t - 0.14, d),
              g.at(q[1], roof(q[1]) - t, d),
              g.at(q[0], roof(q[0]) - t, d),
            ]
            m.face(n > 0 ? r : r.reverse(), WOOD)
          }
        }
      }
    }
    if (fine) {
      tube(
        m,
        [
          [x0, RIDGE, TOP + 0.02],
          [x1, RIDGE, TOP + 0.02],
        ],
        0.12,
        8,
        { mat: 'roof-tile', tint: '#94492f' },
      )
      // purlins and a struck gable frame
      for (const y of [0.2, 2.4, RIDGE, 7.3, 9.9]) box(m, [-0.32, y, roof(y) - t - 0.2], 0.62, 0.16, 0.2, 0, WOOD, true)
    }
    // ---- the long dormer
    const dx0 = 1.65,
      dx1 = 6.93,
      dy = 0.62,
      dz = 9.42,
      back = 3.35,
      df = new Face([dx0, dy, 0], [0, -1, 0]),
      panes: Win[] = [0.86, 2.64, 4.42].map(u =>
        win(u, 8.52, 1.2, 0.76, 0.34, { frame: '#d9d6cb', bars: [2, 1], transom: 0, sill: 0, deep: 0.1 }),
      )
    m.face(
      [df.at(0, roof(dy) - 0.05), df.at(dx1 - dx0, roof(dy) - 0.05), df.at(dx1 - dx0, dz), df.at(0, dz)],
      BRICK,
      fine ? panes.map(o => hole(df, o.u, o.v, o.w, o.h, o.arch)) : [],
    )
    for (const o of openings(panes, fine)) out.on(df, o.part, o.u, o.v)
    for (const [x, s] of [
      [dx0, -1],
      [dx1, 1],
    ]) {
      const q: V3[] = [
        [x, dy, roof(dy)],
        [x, back, roof(back)],
        [x, dy, dz],
      ]
      m.face(s > 0 ? q : q.reverse(), SLATE)
    }
    const dr: V3[] = [
        [dx0 - 0.3, dy - 0.45, dz - 0.12],
        [dx1 + 0.3, dy - 0.45, dz - 0.12],
        [dx1 + 0.3, back, roof(back) + 0.05],
        [dx0 - 0.3, back, roof(back) + 0.05],
      ],
      dl = dr.map(p => [p[0], p[1], p[2] - 0.12] as V3)
    m.face(dr, TILE)
    m.face([...dl].reverse(), WOOD)
    m.face([dl[0], dl[1], dr[1], dr[0]], WOOD)
    m.face([dl[3], dl[0], dr[0], dr[3]], WOOD)
    m.face([dl[1], dl[2], dr[2], dr[1]], WOOD)
    if (fine)
      tube(
        m,
        [
          [dx0 - 0.3, dy - 0.5, dz - 0.17],
          [dx1 + 0.3, dy - 0.5, dz - 0.17],
        ],
        0.055,
        6,
        METAL,
      )
    // ---- chimney
    box(m, [3.8, 4.3, 11.2], 0.62, 0.5, 1.72, 0, BRICK)
    if (fine) {
      box(m, [3.8, 4.3, 12.78], 0.72, 0.6, 0.1, 0, BRICK, true)
      box(m, [3.8, 4.3, 11.55], 0.8, 0.68, 0.12, 0, METAL)
      tube(
        m,
        [
          [3.8, 4.3, 12.9],
          [3.8, 4.3, 13.35],
        ],
        0.03,
        5,
        METAL,
      )
    }
    // ---- wooden balcony in the west gable
    const by = D - 5.2
    box(m, [-0.52, by, 7.1], 1.04, 2.2, 0.16, 0, WOOD, true)
    for (const [cx, cy, w, d] of [
      [-1, by, 0.08, 2.2],
      [-0.52, by - 1.07, 1.04, 0.06],
      [-0.52, by + 1.07, 1.04, 0.06],
    ])
      box(m, [cx, cy, 7.1], w, d, 1.14, 0, WOOD, true)
    if (fine) {
      const g = new Face([-1.04, by + 1.1, 0], [-1, 0, 0])
      for (let u = 0.07; u < 2.2; u += 0.155) g.block(m, u - 0.055, 7.18, u + 0.055, 8.2, 0, 0.03, { mat: 'wood', tint: '#46362b' })
      g.block(m, -0.05, 8.2, 2.25, 8.28, -0.06, 0.06, WOOD)
      for (const s of [-0.85, 0.85])
        tube(
          m,
          [
            [0, by + s, 6.2],
            [-0.8, by + s, 7.1],
          ],
          0.07,
          5,
          WOOD,
        )
    }

    // ---- the tower
    const tw = (a: V2, b: V2, z0: number, list: Win[], inside: Box[] = []) => {
      const z1 = 13.3,
        L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        top = [0.75, L / 2, L - 0.75].map(u =>
          win(u, 11.98, 0.62, 0.84, 0.31, { rim: 0.14, sill: 0, frame: '#2a2622', room: 'dark', bars: [0, 0], transom: 0, deep: 0.3 }),
        ),
        all = [...list, ...top],
        f = wall(out, a, b, z0, z1, base, openings(all, fine), fine)
      if (!fine) return f
      rubble(m, f, { u0: 0, u1: L, v0: Math.max(z0, -0.3), v1: 11.6 }, TAN, [...clear(list), ...inside])
      rubble(m, f, { u0: 0, u1: L, v0: 11.86, v1: z1 }, { ...TAN, row: 0.28, len: 0.4 }, clear(top))
      for (const o of all) rim(m, f, o, 0.06, DRESSED, o.v + o.u)
      f.block(m, -0.1, 11.72, L + 0.1, 11.86, 0, 0.12, GREY)
      for (let u = 0.12; u < L; u += 0.3) f.block(m, u - 0.08, 11.52, u + 0.08, 11.72, 0, 0.09, { mat: 'brick-fine', tint: '#7a3b2c' })
      return f
    }
    const door: Partial<Win> = { frame: '#3a2a20', sill: 0, rim: 0.36, sashes: 2, bars: [1, 2], transom: 0.62, room: 'hall', deep: 0.4 }
    // the tower stands with one side in the house
    tw(
      [T.x0, T.y0],
      [T.x1, T.y0],
      -1.6,
      [win(2.55, 0.05, 1.3, 2.6, 0.65, { ...door, rim: 0.3 }), win(2.5, 8.35, 0.7, 1.35, 0.35)],
      [{ u0: -1, u1: W - T.x0 - 0.02, v0: -1, v1: 9 }],
    )
    tw([T.x1, T.y0], [T.x1, T.y1], -1.6, [
      win(2.12, 0.05, 2.1, 2.85, 1.05, door),
      win(2.12, 3.62, 1.15, 2.1, 0.57, { sill: 0, rim: 0.32 }),
      win(2.12, 7.6, 0.9, 2, 0.45, { rim: 0.26 }),
    ])
    tw([T.x1, T.y1], [T.x0, T.y1], -1.6, [win(1.6, 8.35, 0.7, 1.35, 0.35)], [{ u0: T.x1 - W + 0.02, u1: 5, v0: -1, v1: 10.8 }])
    tw([T.x0, T.y1], [T.x0, T.y0], 7.5, [])
    // bell-cast roof: four curved sides up to a short ridge
    const o = 1.52,
      levels: [number, number][] = fine
        ? [
            [0, 12.95],
            [0.16, 13.36],
            [0.32, 13.98],
            [0.5, 14.84],
            [0.75, 16.06],
            [1, 17.3],
          ]
        : [
            [0, 12.95],
            [0.32, 13.98],
            [1, 17.3],
          ],
      corner = (f: number, i: number): V2 => {
        const e: V2[] = [
            [T.x0 - o, T.y0 - o],
            [T.x1 + o, T.y0 - o],
            [T.x1 + o, T.y1 + o],
            [T.x0 - o, T.y1 + o],
          ],
          r: V2[] = [
            [9.45, 3.885],
            [11.53, 3.885],
            [11.53, 3.885],
            [9.45, 3.885],
          ]
        return [e[i][0] + (r[i][0] - e[i][0]) * f, e[i][1] + (r[i][1] - e[i][1]) * f]
      }
    for (let k = 0; k + 1 < levels.length; k++)
      for (let i = 0; i < 4; i++) {
        const [f0, z0] = levels[k],
          [f1, z1] = levels[k + 1],
          j = (i + 1) % 4,
          q = [
            [...corner(f0, i), z0],
            [...corner(f0, j), z0],
            [...corner(f1, j), z1],
            [...corner(f1, i), z1],
          ] as unknown as V3[]
        m.face(f1 === 1 && i % 2 ? q.slice(0, 3) : q, SLATE)
      }
    const eave = [0, 1, 2, 3].map(i => corner(0, i))
    m.face(eave.map(p => [p[0], p[1], 12.86] as V3).reverse(), WOOD)
    for (let i = 0; i < 4; i++) {
      const a = eave[i],
        b = eave[(i + 1) % 4]
      m.face(
        [
          [a[0], a[1], 12.86],
          [b[0], b[1], 12.86],
          [b[0], b[1], 12.96],
          [a[0], a[1], 12.96],
        ],
        METAL,
      )
      if (!fine) continue
      tube(
        m,
        levels.map(([f, z]) => [...corner(f, i), z + 0.03] as unknown as V3),
        0.075,
        6,
        METAL,
      )
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0])
      // curved struts between the small arches
      for (const u of [o + 0.06, o + 1.42, L - o - 1.42, L - o - 0.06])
        tube(m, [f.at(u, 11.95, -o + 0.1), f.at(u, 12.42, -o + 0.32), f.at(u, 12.8, -0.35)], 0.06, 5, WOOD)
      for (let u = 0.35; u < L; u += 0.62) f.block(m, u - 0.04, 12.74, u + 0.04, 12.86, -o, -0.08, WOOD)
    }
    for (const x of [9.45, 11.53])
      tube(
        m,
        [
          [x, 3.885, 17.2],
          [x, 3.885, 17.5],
          [x, 3.885, 18.3],
        ],
        i => [0.09, 0.07, 0.008][i],
        fine ? 6 : 4,
        METAL,
      )
    if (fine) {
      tube(
        m,
        [
          [9.52, 3.885, 17.32],
          [11.46, 3.885, 17.32],
        ],
        0.075,
        6,
        METAL,
      )
      // rain pipes at the tower and at the corner of the house
      tube(
        m,
        [
          [T.x0 + 0.25, T.y0 - o - 0.05, 12.85],
          [T.x0 + 0.25, T.y0 - 0.12, 12.1],
          [T.x0 + 0.25, T.y0 - 0.12, 9.5],
        ],
        0.045,
        6,
        METAL,
      )
      tube(
        m,
        [
          [W - 0.35, -0.85, 6.8],
          [W - 0.35, -0.12, 6.1],
          [W - 0.35, -0.12, 0],
        ],
        0.045,
        6,
        METAL,
      )
    }

    // ---- stone balcony around the foot of the tower
    const slab: V2[] = [
        [W, 0.55],
        [15, 0.55],
        [15, 7.3],
        [W, 7.3],
      ],
      edges: [V2, V2][] = [
        [slab[0], slab[1]],
        [slab[1], slab[2]],
        [slab[2], [T.x1, 7.3]],
      ]
    prism(m, slab, 3.2, 3.42, GREY)
    m.face(slab.map(p => [p[0], p[1], 3.2] as V3).reverse(), GREY)
    for (const [a, b] of edges) {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0])
      if (!fine) {
        f.block(m, 0, 3.42, L, 4.3, -0.18, 0, GREY)
        continue
      }
      f.block(m, 0, 3.42, L, 3.62, -0.2, 0.02, GREY)
      f.block(m, 0, 4.16, L, 4.3, -0.22, 0.04, GREY)
      const n = Math.round(L / 0.42)
      for (let i = 0; i <= n; i++) {
        const k = i === 0 || i === n ? 0.15 : 0.1,
          u = Math.max(k, Math.min(L - k, (L * i) / n))
        f.block(m, u - k, 3.62, u + k, 4.16, -0.2, 0, GREY)
      }
      for (let u = 0.2; u < L; u += 0.44) f.block(m, u - 0.08, 2.98, u + 0.08, 3.2, -0.5, -0.02, GREY)
    }
    // carved brackets; the masks at their feet are left as plain blocks
    const console_ = (x: number, y: number, a: number, reach: number) => {
      const c = Math.cos(a),
        s = Math.sin(a),
        w = 0.19,
        P = (r: number, z: number, k: number): V3 => [x + c * r - s * k, y + s * r + c * k, z],
        line: [number, number][] = [
          [0.12, 1.5],
          [0.24, 1.72],
          [0.3, 2.1],
          [0.52, 2.55],
          [reach * 0.7, 2.86],
          [reach, 3],
        ]
      m.paint(PALE)
      for (let i = 0; i + 1 < line.length; i++) {
        const [r0, z0] = line[i],
          [r1, z1] = line[i + 1]
        m.face([P(r0, z0, w), P(r0, z0, -w), P(r1, z1, -w), P(r1, z1, w)])
      }
      for (const k of [w, -w]) {
        const q = [P(0, 1.5, k), ...line.map(([r, z]) => P(r, z, k)), P(reach, 3.2, k), P(0, 3.2, k)]
        m.face(k < 0 ? q : q.reverse())
      }
      m.face([P(reach, 3, w), P(reach, 3, -w), P(reach, 3.2, -w), P(reach, 3.2, w)])
    }
    if (fine) {
      console_(T.x1 - 0.05, T.y0 + 0.05, -Math.PI / 4, 2.3)
      console_(T.x1, T.y1 - 0.2, 0, 1.9)
      console_(W + 0.35, T.y0 - 0.02, -Math.PI / 2, 1)
      box(m, [T.x1 + 0.2, T.y0 - 0.2, 1.2], 0.42, 0.42, 0.32, -Math.PI / 4, PALE, true)
      out.signs.push({ text: 'Tuckesburg A. D. 1891', at: [15.02, 5.4, 3.3], bearing: 90, w: 1.7, h: 0.17, kind: 'letters', fg: '#4a4234' })
    }

    // ---- the terrace under it, with a low parapet of reddish stone
    const tx = 15.4,
      ty = 7.7,
      s0 = -0.25,
      foot: V2[] = [
        [W, s0],
        [tx, s0],
        [tx, ty],
        [T.x1 - 1.5, ty],
        [T.x1 - 1.5, D - 0.5],
        [W, D - 0.5],
      ]
    prism(m, foot.slice(0, 4).concat([[W, ty]]), -2.4, 0.04, base, { mat: 'paving', tint: '#8a7f6f' })
    const rails: [V2, V2][] = [
      [
        [W + 1.75, s0],
        [tx, s0],
      ],
      [
        [tx, s0],
        [tx, ty],
      ],
      [
        [tx, ty],
        [W, ty],
      ],
    ]
    for (const [a, b] of rails) {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
        f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0])
      f.block(m, 0, 0.04, L, 0.5, -0.24, 0.05, PINK)
      if (fine) {
        const vault: Win[] =
          a[0] === tx && b[0] === tx
            ? [win(4, -1.35, 1.1, 1.15, 0.45, { sill: 0, room: 'dark', bars: [3, 0], frame: '#2c2f2f', transom: 0 })]
            : []
        rubble(m, f, { u0: 0, u1: L, v0: -2.2, v1: 0.02 }, TAN, clear(vault))
        for (const v of vault) {
          out.on(f, openings([v], fine)[0].part, v.u, v.v, 0.32)
          rim(m, f, v, 0.07, DRESSED, 4)
        }
        const n = Math.round(L / 0.62)
        for (let i = 0; i <= n; i++) {
          const big = i === 0 || i === n || i % 4 === 0,
            k = big ? 0.24 : 0.17,
            u = Math.max(k, Math.min(L - k, (L * i) / n))
          f.block(m, u - k, 0.5, u + k, big ? 1.02 : 0.84, -0.24, big ? 0.07 : 0.03, PINK)
          if (big) f.block(m, u - k - 0.04, 1.02, u + k + 0.04, 1.12, -0.28, 0.11, PINK)
        }
      } else f.block(m, 0, 0.5, L, 0.85, -0.2, 0.02, PINK)
      solid(
        out,
        Math.min(a[0], b[0]) - 0.24,
        Math.min(a[1], b[1]) - (a[1] === b[1] && a[1] > 1 ? 0.24 : 0),
        Math.max(a[0], b[0]) + 0.02,
        Math.max(a[1], b[1]) + 0.2,
        -2.4,
        1,
      )
    }
    if (fine) {
      // a gate of dark iron beside the hedge
      for (let x = W + 0.2; x < W + 1.7; x += 0.13)
        tube(
          m,
          [
            [x, s0, 0.05],
            [x, s0, 1.35],
          ],
          0.012,
          4,
          { mat: 'paint', tint: '#1f2426' },
        )
      for (const z of [0.2, 1.3])
        tube(
          m,
          [
            [W + 0.1, s0, z],
            [W + 1.7, s0, z],
          ],
          0.02,
          4,
          { mat: 'paint', tint: '#1f2426' },
        )
      for (const x of [W + 0.1, W + 1.7]) box(m, [x, s0, 0], 0.08, 0.08, 1.5, 0, { mat: 'paint', tint: '#1f2426' })
      // ivy: thick at the south-west corner, thin over the rest of the west gable
      const dent = (list: Win[], u: number, v: number) =>
        list.some(q => Math.abs(u - q.u) < q.w / 2 + 0.08 && v > q.v - 0.1 && v < q.v + q.h + 0.05)
      ivy(
        m,
        wf,
        { u0: 5.6, u1: D, v0: 0, v1: 9.5 },
        5200,
        (u, v) => (dent(west, u, v) || v > roof(D - u) - 0.4 ? 0 : 1.15 - (D - u) * 0.18 - Math.max(0, v - 6) * 0.2),
        5,
      )
      ivy(
        m,
        sf,
        { u0: 0, u1: 2.6, v0: 0, v1: 7 },
        3200,
        (u, v) => (dent(south, u, v) ? 0 : 1 - u * (0.75 + 0.25 * Math.sin(v * 2.1)) + (v < 1 ? 0.1 : 0)),
        6,
      )
      ivy(
        m,
        sf,
        { u0: 2, u1: W, v0: 2.7, v1: 4.9 },
        900,
        (u, v) => (dent(south, u, v) ? 0 : 0.22 + 0.22 * Math.sin(u * 1.7) - Math.abs(v - 3.7) * 0.18),
        7,
      )
    }
    solid(out, 0, 0, W, D, -1.6, 9)
    solid(out, W, T.y0, T.x1, T.y1, -1.6, 9)
    out.hit.face([
      [W, s0, 0.04],
      [tx, s0, 0.04],
      [tx, ty, 0.04],
      [W, ty, 0.04],
    ])
    return out
  },
})
