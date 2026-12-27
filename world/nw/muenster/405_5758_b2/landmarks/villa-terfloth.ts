// Villa Terfloth, Am Kreuztor 1, built in 1904 by Alexander Cerzin: rough sandstone front with a round corner tower, an oriel
// over the arched porch and a steep tiled roof, whose north gable is a plain plastered wall.
//
// Outline, eaves (8.4 m), ridge (18.6 m) and tower (12.8 m to the eaves, 17.7 m to the top) are the survey's. Openings and
// ornaments are read from two photographs by Manfred Sundermann, both taken from the north-west: along the front about 0.3 m
// uncertain. South and east side cannot be seen from the street; their few windows are guessed.
//
// x runs south along the street front, y goes into the house.
import { front, hole, holeOf, ironBalcony, stoneWindow, wall, type Opening, type StoneWindow } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import { dot, normalOf, type Mesh, type Paint, type V2, type V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, sweep, tube } from '../../../../../kit/shapes.ts'

const ROUGH: Paint = { mat: 'rustic', tint: '#b3a17c' },
  SMOOTH: Paint = { mat: 'stone', tint: '#baa986' },
  PLASTER: Paint = { mat: 'plaster', tint: '#cfcabd' },
  TILE: Paint = { mat: 'roof-tile', tint: '#94492f' },
  CONE: Paint = { mat: 'roof-shingle', tint: '#8a4e38' },
  DARK: Paint = { mat: 'metal', tint: '#33322f' },
  OAK: Paint = { mat: 'wood', tint: '#43301f' },
  FRAME = '#e9e7df'
const EAVE = 8.37,
  RIDGE = 18.55,
  L = 16.51,
  D = 15.71,
  /** Middle and radius of the tower. */ TX = 14.83,
  TY = 1.79,
  R = 2.95,
  TOWER = 12.75

/** One flat face that looks towards `dir`, whichever way round its corners are given. */
const skin = (m: Mesh, ring: V3[], dir: V3, p: Paint) => m.face(dot(normalOf(ring), dir) < 0 ? [...ring].reverse() : ring, p)

export default landmark({
  title: 'Villa Terfloth',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Alexander_Cerzin,Villa_Terfloth_am_Kreuztor_in_M%C3%BCnster_-_Westf._(1904),_Foto-_August_2016.jpg',
    'https://commons.wikimedia.org/wiki/File:Villa_Terfloth.jpg',
    'Geobasis NRW LoD2 and aerial picture',
  ],
  at: [178.96, 65.49],
  bearing: 260.6,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      win = (u: number, v: number, w: number, h: number, o: StoneWindow = {}): Opening => ({
        u,
        v,
        part: stoneWindow(
          { w, h, transom: 0, bars: [1, 1], sashes: 1, frame: FRAME, surround: 0, sill: 0, trim: SMOOTH, room: 'office', ...o },
          fine,
        ),
        ring: holeOf(w, h, o.arch ?? 0),
      })

    // ---- street front
    const porch = new Part()
    {
      const f = front(),
        ring = hole(f, 0, 0, 1.9, 2.75, 0.95),
        deep = 1.1
      if (fine) {
        porch.m.paint(SMOOTH)
        for (let i = 0; i < ring.length; i++) {
          const a = ring[i],
            b = ring[(i + 1) % ring.length]
          porch.m.face([a, b, [b[0], deep, b[2]], [a[0], deep, a[2]]])
        }
      }
      const back = new Face([0, fine ? deep : -0.02, 0], [0, -1, 0])
      porch.m.face(hole(back, 0, 0, 1.9, 2.75, 0.95), OAK)
      if (fine) for (const x of [-0.5, 0.5]) back.block(porch.m, x - 0.4, 0.15, x + 0.4, 1.75, 0, 0.04, { mat: 'wood', tint: '#553c27' })
    }
    const f = wall(
      out,
      [0, 0],
      [L, 0],
      0,
      EAVE,
      ROUGH,
      [
        { u: 1.95, v: 0.25, part: porch, ring: holeOf(1.9, 2.75, 0.95) },
        win(4.35, 1.75, 0.38, 1.25),
        win(5.3, 1.75, 0.38, 1.5, { arch: 0.19 }),
        win(8.1, 0.7, 1.8, 3, { sashes: 3, transom: 0.72, surround: 0.12, proud: 0.03 }),
        win(7.42, 4.62, 0.85, 2.2, { arch: 0.42, transom: 0.7, sashes: 2 }),
        win(8.82, 4.62, 0.85, 2.2, { arch: 0.42, transom: 0.7, sashes: 2 }),
      ],
      fine,
    )
    // string courses: over the plinth, at the first floor and below the eaves
    const line = (z: number, h: number, d: number) => f.block(m, 0, z, 12.4, z + h, 0, d, SMOOTH)
    line(0, 0.6, 0.1)
    if (fine) {
      f.block(m, 3.2, 4.12, 6.4, 4.38, 0, 0.12, SMOOTH)
      f.block(m, 9.9, 4.12, 12.3, 4.38, 0, 0.12, SMOOTH)
      f.block(m, 3.2, EAVE - 0.62, 12.4, EAVE - 0.5, 0, 0.1, SMOOTH)
    }
    /** Wedge-shaped stones round an arch, a little proud of the wall. */
    const voussoirs = (u: number, v: number, r: number, e: number, n: number) => {
      for (let i = 0; i < n; i++) {
        const a = Math.PI - (i / n) * Math.PI - 0.015,
          b = Math.PI - ((i + 1) / n) * Math.PI + 0.015,
          d = 0.05 + 0.035 * ((i * 7) % 3),
          k = r + e * (i % 2 ? 1 : 0.9),
          P = (t: number, s: number, o: number) => f.at(u + Math.cos(t) * s, v + Math.sin(t) * s, o)
        m.paint(SMOOTH)
        m.face([P(a, r, d), P(b, r, d), P(b, k, d), P(a, k, d)])
        m.face([P(a, k, d), P(b, k, d), P(b, k, 0), P(a, k, 0)])
        m.face([P(a, r, 0), P(a, r, d), P(a, k, d), P(a, k, 0)])
        m.face([P(b, r, d), P(b, r, 0), P(b, k, 0), P(b, k, d)])
        m.face([P(b, r, d), P(a, r, d), P(a, r, 0), P(b, r, 0)])
      }
    }
    if (fine) {
      voussoirs(1.95, 2.05, 0.95, 0.75, 17)
      for (const u of [7.42, 8.82]) voussoirs(u, 6.4, 0.44, 0.42, 9)
      voussoirs(5.3, 3.05, 0.2, 0.3, 7)
      // blind niche beside the tower
      voussoirs(11.1, 2.9, 0.24, 0.32, 7)
      f.panel(m, 10.86, 1.5, 11.34, 2.9, 0.02, SMOOTH)
    }
    // balcony on two brackets
    f.block(m, 6.55, 4.3, 9.75, 4.52, 0, 1.05, SMOOTH)
    if (fine) {
      for (const u of [6.95, 9.35])
        for (const [z, d] of [
          [3.95, 0.85],
          [3.6, 0.6],
          [3.25, 0.32],
        ])
          f.block(m, u - 0.17, z, u + 0.17, z + 0.36, 0, d, SMOOTH)
      out.on(f, ironBalcony(3, 0.95, 0.95, true, SMOOTH), 8.15, 4.52)
      for (const u of [6.66, 9.64]) f.block(m, u - 0.11, 4.52, u + 0.11, 5.6, 0.85, 1.07, SMOOTH)
    }

    // ---- north gable and the plain sides
    const g = new Face([0, 12.56, 0], [-1, 0, 0]),
      gable: V3[] = [g.at(0, 0), g.at(12.56, 0), g.at(12.56, EAVE), g.at(6.29, RIDGE), g.at(0, EAVE)]
    const north: Opening[] = [
      ...[2.55, 3.2, 8.4, 9.05].map(u => win(u, 1.3, 0.32, 1.1)),
      win(5.6, 3.6, 2, 2.9, { arch: 1, sashes: 3, transom: 0.4, bars: [2, 2], surround: 0.3, trim: SMOOTH, room: 'hall' }),
      ...[4.6, 5.3, 6].map(u => win(u, 7.9, 0.36, 2.3)),
      ...[5.6, 6.25, 6.9].map(u => win(u, 12.2, 0.34, 0.95)),
    ]
    m.face(gable, PLASTER, fine ? north.map(h => h.ring(g, h.u, h.v)) : [])
    if (fine) {
      for (const h of north) out.on(g, h.part, h.u, h.v)
      // ledge below the panelled top of the gable
      g.block(m, 3.25, 13.45, 9.33, 13.6, 0, 0.09, SMOOTH)
      g.block(m, 0.9, 10.75, 11, 10.87, 0, 0.07, SMOOTH)
      for (const [u, z] of [
        [4.6, 13.6],
        [5.45, 13.6],
        [6.3, 13.6],
        [7.15, 13.6],
        [8, 13.6],
      ]) {
        const top = RIDGE - Math.abs(u - 6.29) * 1.62 - 0.25
        g.block(m, u - 0.05, z, u + 0.05, top, 0, 0.04, SMOOTH)
      }
      for (const z of [14.6, 15.6, 16.6]) {
        const half = (RIDGE - z) / 1.62 - 0.15
        g.block(m, 6.29 - half, z, 6.29 + half, z + 0.09, 0, 0.04, SMOOTH)
      }
    }
    // rough stone wraps the corner, with a stepped buttress at its foot
    g.block(m, 12.56 - 1.5, 0, 12.6, 3.2, 0, 0.12, ROUGH)
    if (fine) {
      g.block(m, 12.56 - 1.15, 3.2, 12.6, 3.7, 0, 0.12, ROUGH)
      g.block(m, 12.56 - 0.75, 3.7, 12.6, 4.2, 0, 0.12, ROUGH)
      g.block(m, 12.56 - 0.35, 4.2, 12.6, 4.9, 0, 0.12, ROUGH)
    }
    const plain = [
      win(3, 1.2, 1.1, 2),
      win(8, 1.2, 1.1, 2),
      win(12.6, 1.2, 1.1, 2),
      win(3, 5, 1.1, 1.9),
      win(8, 5, 1.1, 1.9),
      win(12.6, 5, 1.1, 1.9),
    ]
    wall(
      out,
      [L, 0],
      [L, D],
      0,
      EAVE,
      SMOOTH,
      plain.slice(1).filter(o => o.u > 5),
      fine,
    )
    wall(
      out,
      [L, D],
      [3, 15.77],
      0,
      EAVE,
      PLASTER,
      plain.slice(3).filter(o => o.u > 5),
      fine,
    )
    wall(out, [3, 15.77], [3, 12.51], 0, EAVE, PLASTER, [], fine)
    wall(out, [3, 12.51], [0, 12.56], 0, EAVE, PLASTER, [], fine)

    // ---- roof
    const e = 0.38,
      N: V3 = [-0.12, 6.27, RIDGE],
      S: V3 = [9.76, 6.25, RIDGE],
      zw = EAVE - e * 1.63,
      zs = EAVE - e * 1.51,
      ze = EAVE - e * 1.076,
      sw: V3 = [L + e, -e, zw],
      se: V3 = [L + e, D + e, ze],
      nw: V3 = [-0.12, -e, zw]
    skin(m, [nw, sw, S, N], [0, -1, 1], TILE)
    skin(m, [sw, [L + e, D / 2, zs], se, S], [1, 0, 1], TILE)
    skin(m, [se, [3 - e, D + e, ze], N, S], [0, 1, 1], TILE)
    skin(m, [N, [3 - e, D + e, ze], [3 - e, 12.5, EAVE - 0.3]], [-1, 1, 1], TILE)
    skin(m, [N, [3 - e, 12.5, EAVE - 0.3], [-0.12, 12.75, EAVE - 0.3]], [0, 1, 1], TILE)
    // boarded underside, gutters, metal edge of the gable
    skin(m, [nw, sw, [L, 0, zw + 0.02], [-0.12, 0, zw + 0.02]], [0, 0, -1], DARK)
    skin(m, [sw, se, [L, D, ze + 0.02], [L, 0, zw + 0.02]], [0, 0, -1], DARK)
    skin(m, [se, [3 - e, D + e, ze], [3 - e, D, ze + 0.02], [L, D, ze + 0.02]], [0, 0, -1], DARK)
    if (fine) {
      const gutter: V2[] = [
        [0, 0],
        [0.13, 0.02],
        [0.15, 0.13],
        [0, 0.15],
      ]
      sweep(
        m,
        [
          [4, -e],
          [12, -e],
        ],
        gutter,
        zw - 0.05,
        DARK,
      )
      sweep(
        m,
        [
          [L + e, 3],
          [L + e, D + e],
          [3, D + e],
        ],
        gutter,
        ze - 0.08,
        DARK,
      )
      for (const [a, b] of [
        [[-0.12, -e, zw], N],
        [N, [-0.12, 12.75, EAVE - 0.3]],
      ] as [V3, V3][])
        tube(m, [a, b], 0.07, 5, DARK)
      tube(m, [N, S], 0.11, 6, TILE)
      tube(m, [S, sw], 0.1, 6, TILE)
      tube(m, [S, se], 0.1, 6, TILE)
    }
    const slope = (y: number) => EAVE + y * 1.63
    // dormer with its own lean-to roof, two roof windows, chimney
    {
      const y0 = 1.05,
        [x0, x1] = [6.9, 9.2],
        z0 = slope(y0),
        z1 = z0 + 1.45,
        back = (z1 + 0.75 - EAVE) / 1.63,
        q = new Face([x0, y0, 0], [0, -1, 0])
      q.panel(m, 0, z0 - 0.05, x1 - x0, z1, 0, DARK)
      for (const [x, s] of [
        [x0, -1],
        [x1, 1],
      ])
        skin(
          m,
          [
            [x, y0, z0 - 0.05],
            [x, y0, z1],
            [x, back, z1 + 0.7],
          ],
          [s, 0, 0],
          TILE,
        )
      skin(
        m,
        [
          [x0 - 0.3, y0 - 0.35, z1 - 0.1],
          [x1 + 0.3, y0 - 0.35, z1 - 0.1],
          [x1 + 0.3, back + 0.1, z1 + 0.85],
          [x0 - 0.3, back + 0.1, z1 + 0.85],
        ],
        [0, -1, 2],
        TILE,
      )
      skin(
        m,
        [
          [x0 - 0.3, y0 - 0.35, z1 - 0.12],
          [x1 + 0.3, y0 - 0.35, z1 - 0.12],
          [x1 + 0.3, y0, z1],
          [x0 - 0.3, y0, z1],
        ],
        [0, 0, -1],
        DARK,
      )
      if (fine) {
        const w = stoneWindow(
          { w: 0.62, h: 1.05, transom: 0, bars: [1, 1], sashes: 1, frame: FRAME, surround: 0, sill: 0, deep: 0.02, room: 'office' },
          fine,
        )
        for (const u of [0.72, 1.58]) out.on(q, w, u, z0 + 0.25, 0.04)
        for (const x of [6.6, 8.3]) {
          const n: V3 = [0, -0.852, 0.523],
            r = new Face([x, 3.4, slope(3.4)], n, [1, 0, 0])
          r.block(m, 0, 0, 0.75, 1.15, 0, 0.07, DARK)
          out.panes.add(
            r,
            0.07,
            0.07,
            0.68,
            1.08,
            0.08,
            { w: 0.6, h: 1, sill: 0, sashes: 1, transom: 0, bars: [1, 1], frame: '#4a4a48', fw: 0.05, deep: 0, arch: 0, room: 'dark' },
            0.4,
          )
        }
      }
    }
    box(m, [2.7, 4.4, 14.2], 1.15, 1.15, 2.9, 0, SMOOTH)
    box(m, [2.7, 4.4, 17.1], 1.35, 1.35, 0.2, 0, SMOOTH, true)
    box(m, [2.7, 4.4, 17.3], 0.85, 0.85, 1.9, 0, SMOOTH)
    box(m, [2.7, 4.4, 19.2], 1, 1, 0.18, 0, SMOOTH, true)

    // ---- oriel over the porch
    {
      const ring: V2[] = [
          [-0.06, 1.95],
          [-0.06, -0.7],
          [0.85, -1.6],
          [2.2, -1.6],
          [3.1, -0.7],
          [3.1, 1.95],
        ],
        z0 = 4.55,
        top = 11.35,
        low = [undefined, { w: 0.7, u: 0.64 }, { w: 0.8, u: 0.675 }, { w: 0.7, u: 0.64 }, undefined]
      for (let i = 0; i < 5; i++) {
        const o = low[i],
          list: Opening[] = o ? [win(o.u, 5.55, o.w, 2.35, { transom: 0.68 }), win(o.u, 9.5, o.w * 0.85, 1.2)] : []
        // the part behind the house wall starts at the roof, so that only the oriel itself shows below
        if (i === 0) {
          const [a, b] = [ring[0], ring[1]],
            k: V2 = [a[0], 0]
          wall(out, a, k, 8.3, top, SMOOTH, [win(0.6, 9.5, 0.45, 1.2), win(1.35, 9.5, 0.45, 1.2)], fine)
          wall(out, k, b, z0, top, SMOOTH, [win(0.36, 5.55, 0.4, 2.35), win(0.36, 9.5, 0.4, 1.2)], fine)
        } else wall(out, ring[i], ring[i + 1], z0, top, SMOOTH, list, fine)
      }
      const path = ring.slice(1, 5)
      if (fine)
        for (const [z, h, d] of [
          [z0 - 0.02, 0.32, 0.16],
          [8.75, 0.4, 0.09],
          [top - 0.32, 0.26, 0.08],
        ])
          sweep(
            m,
            [[-0.06, z > 8 ? 1.9 : 0], ...path, [3.1, 0.6]],
            [
              [0, 0],
              [d, 0.08],
              [d, h - 0.06],
              [0, h],
            ],
            z,
            SMOOTH,
          )
      const eave = [
        [-0.25, 1.98],
        [-0.25, -0.8],
        [0.78, -1.82],
        [2.28, -1.82],
        [3.3, -0.8],
        [3.3, 1.98],
      ] as V2[]
      prism(m, eave, top, top + 0.16, DARK)
      m.face(
        [...eave].reverse().map(q => [q[0], q[1], top] as V3),
        DARK,
      )
      // corbel: the outline shrinks in steps down to the wall
      const c: V2 = [1.52, 0],
        scale = (k: number, z: number) =>
          [[-0.06, 0] as V2, ...path, [3.1, 0] as V2].map(q => [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k, z] as V3),
        steps: [number, number][] = [
          [1, z0],
          [0.8, z0 - 0.32],
          [0.78, z0 - 0.42],
          [0.52, z0 - 0.78],
          [0.5, z0 - 0.88],
          [0.14, z0 - 1.25],
        ]
      for (let i = 0; i + 1 < steps.length; i++) {
        const a = scale(...steps[i]),
          b = scale(...steps[i + 1])
        for (let j = 0; j + 1 < a.length; j++) m.face([b[j], b[j + 1], a[j + 1], a[j]], SMOOTH)
      }
    }

    // ---- round tower: sixteen flat sides, which the rough stone hides
    const n = 16,
      half = Math.PI / n,
      rim = (a: number, r: number): V2 => [TX + Math.sin(a) * r, TY - Math.cos(a) * r],
      side = 2 * R * Math.sin(half)
    for (let k = -6; k <= 9; k++) {
      const a = (k * 2 * Math.PI) / n,
        p = rim(a - half, R),
        q = rim(a + half, R),
        low: Opening[] = k === 2 || k === 5 ? [win(side / 2, 0.9, 0.85, 2.7, { transom: 0.7 }), win(side / 2, 5.4, 0.75, 2.2)] : [],
        high: Opening[] = k >= -1 && k <= 6 && k !== 0 && k !== 4 ? [win(side / 2, 11.15, 0.55, 1.1)] : []
      wall(out, p, q, 0, 10.2, ROUGH, low, fine)
      wall(out, p, q, 10.2, TOWER, SMOOTH, high, fine)
    }
    lathe(
      m,
      [TX, TY, 0],
      [
        [R + 0.1, 0],
        [R + 0.1, 0.6],
        [R - 0.05, 0.66],
      ],
      fine ? 32 : 12,
      SMOOTH,
    )
    if (fine) {
      lathe(
        m,
        [TX, TY, 9.98],
        [
          [R - 0.05, 0],
          [R + 0.17, 0.1],
          [R + 0.17, 0.3],
          [R - 0.05, 0.4],
        ],
        32,
        SMOOTH,
      )
      lathe(
        m,
        [TX, TY, 4.12],
        [
          [R - 0.05, 0],
          [R + 0.1, 0.04],
          [R + 0.1, 0.24],
          [R - 0.05, 0.28],
        ],
        32,
        SMOOTH,
      )
    }
    lathe(
      m,
      [TX, TY, TOWER - 0.12],
      [
        [R - 0.1, 0],
        [R + 0.42, 0],
      ],
      fine ? 32 : 12,
      DARK,
    )
    lathe(
      m,
      [TX, TY, TOWER - 0.12],
      [
        [R + 0.42, 0],
        [R + 0.42, 0.14],
        [2.35, 1.1],
        [0.16, 5.05],
        [0.05, 5.5],
      ],
      fine ? 32 : 12,
      CONE,
    )
    if (fine)
      lathe(
        m,
        [TX, TY, TOWER + 5.3],
        [
          [0.05, 0],
          [0.05, 0.4],
          [0.2, 0.55],
          [0.2, 0.68],
          [0.05, 0.85],
          [0, 0.86],
        ],
        12,
        DARK,
      )

    // what you bump into
    prism(
      out.hit,
      [
        [0, 0],
        [L, 0],
        [L, D],
        [3, D],
        [3, 12.5],
        [0, 12.5],
      ],
      0,
      EAVE,
      undefined,
    )
    prism(
      out.hit,
      Array.from({ length: 8 }, (_, i) => rim((i / 8) * Math.PI * 2, R)),
      0,
      EAVE,
      undefined,
    )
    return out
  },
})
