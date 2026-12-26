// The Aaseeterrassen: two brick boxes on a long base of pale stone, with a terrace between them. The survey knows them only as one flat block
// with a wrong height, so everything is measured on the surface model and on two photographs whose cameras were worked out.
// Coordinates are those of the block, heights are above the sea.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, prism, sweep, type Face } from '../../../../../kit/shapes.ts'
import { bar, DARK, far, line, rail, shade, STEEL, table, wall } from './bauteile.ts'

const BRICK: Paint = { mat: 'brick-fine', tint: '#4f403d' },
  STONE: Paint = { mat: 'dressed', tint: '#a0978a', uv: 1.5 },
  FLOOR: Paint = { mat: 'paving', tint: '#8d867b' },
  CAP: Paint = { mat: 'metal', tint: '#73787a' },
  PANEL: Paint = { mat: 'metal', tint: '#45484d' },
  ROOF: Paint = 'roof-flat',
  A: V2 = [13.18, 239.32],
  B: V2 = [44.36, 232.05],
  C: V2 = [84.23, 222.74],
  D: V2 = [105.6, 217.7],
  FOOT = 54.2,
  DECK = 58.42

export default landmark({
  title: 'Aaseeterrassen',
  sources: [
    'Geobasis NRW: DOM and DGM (heights), DOP (outlines), dl-de/zero-2-0',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Restaurant_-A2_am_See-_--_2016_--_2369.jpg (Dietmar Rabich, CC BY-SA 4.0): camera solved, windows and storeys of the west front measured',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Aaseeufer_--_2017_--_6193-9.jpg (Dietmar Rabich, CC BY-SA 4.0): camera solved, east pavilion measured',
    'Mapillary, madmaxms, 25 September 2016, CC BY-SA 4.0: doors under the east pavilion, furniture',
  ],
  at: [0, 0],
  bearing: 180,
  z: 0,
  build({ fine }) {
    const out = new Part(),
      { m, hit } = out
    /** Point in a pavilion: u along the lake front, w into the house. */
    const spot = (f: Face, u: number, w: number): V2 => {
        const q = f.at(u, 0, -w)
        return [q[0], q[1]]
      },
      ring = (f: Face, u0: number, u1: number, w0: number, w1: number): V2[] => [
        spot(f, u0, w0),
        spot(f, u1, w0),
        spot(f, u1, w1),
        spot(f, u0, w1),
      ],
      flat = (r: V2[], z: number, p: Paint, up = true) =>
        m.face(
          (up ? r : [...r].reverse()).map(q => [q[0], q[1], z] as V3),
          p,
        ),
      parapet = (r: V2[], top: number, roof: number) => {
        sweep(
          m,
          r,
          [
            [0.04, -0.12],
            [0.04, 0.05],
            [-0.42, 0.05],
            [-0.42, roof - top],
          ],
          top,
          CAP,
          true,
        )
        flat(r, roof, ROOF)
      }

    // ---- west pavilion
    const W: V2[] = [A, B, [46.53, 241.3], [15.35, 248.57]],
      S = line(W[0], W[1]),
      long = far(A, B),
      deep = far(W[1], W[2])
    wall(
      out,
      S,
      [0, 61.11, long, 67.35],
      BRICK,
      [{ at: [5.1, 61.55, 31.32, 65.72], deep: 0.45, panes: 6, pier: 0.66, transom: 0.49, room: 'hall', reveal: DARK }],
      fine,
    )
    wall(
      out,
      line(W[3], W[0]),
      [0, 61.11, deep, 67.35],
      BRICK,
      [{ at: [4.7, 61.65, 9.1, 63.65], deep: 0.35, room: 'dark', reveal: DARK }],
      fine,
    )
    wall(out, line(W[1], W[2]), [0, 61.11, deep, 67.35], BRICK, [], fine)
    wall(out, line(W[2], W[3]), [0, 61.11, long, 67.35], BRICK, [], fine)
    flat(W, 61.11, { mat: 'plaster', tint: '#6b6865' }, false)
    parapet(W, 67.35, 66.3)
    prism(m, ring(S, 4.4, 17.5, 2.2, 7.5), 66.3, 69.2, PANEL)
    prism(m, ring(S, 18, 22, 1.9, 6), 66.3, 68.6, PANEL)
    prism(hit, W, 61.11, 67.4)
    if (fine) {
      for (let i = 0; i < 6; i++) {
        const u = 5.1 + i * 4.481
        for (const z of [61.75, 61.98, 62.21, 62.44, 62.68]) S.block(m, u, z, u + 3.82, z + 0.03, -0.2, -0.16, STEEL)
      }
      lathe(
        m,
        [28.7, 240.9, 66.3],
        [
          [0.65, 0],
          [0.65, 1.5],
          [0.8, 1.55],
          [0.8, 1.8],
          [0, 1.8],
        ],
        14,
        STEEL,
      )
      for (const u of [7, 10.5, 14]) S.block(m, u, 67.9, u + 0.03, 68.9, -2.2, -2.18, STEEL)
      out.stain('ledge', S, 0.2, 65.9, long - 0.2, 67.2, 0.35)
    }
    // the storey below stands back: glass at both ends, dark panels between them
    const H = 61.11,
      F = line(spot(S, 1.2, 2.6), spot(S, 30.9, 2.6))
    wall(
      out,
      F,
      [0, DECK, 29.7, H],
      PANEL,
      [
        { at: [0.1, DECK + 0.05, 3.9, H - 0.15], panes: 2, deep: 0.08, room: 'shop' },
        { at: [9.2, DECK + 0.05, 11.4, H - 0.5], panes: 2, deep: 0.1, room: 'shop' },
        { at: [12.4, DECK + 0.05, 29.5, H - 0.15], panes: 7, deep: 0.08, room: 'shop' },
      ],
      fine,
    )
    wall(
      out,
      line(spot(S, 1.2, 9.4), spot(S, 1.2, 2.6)),
      [0, DECK, 6.8, H],
      PANEL,
      [{ at: [0.4, DECK + 0.05, 6.7, H - 0.15], panes: 3, deep: 0.08, room: 'shop' }],
      fine,
    )
    wall(
      out,
      line(spot(S, 30.9, 2.6), spot(S, 30.9, 9.4)),
      [0, DECK, 6.8, H],
      PANEL,
      [{ at: [0.1, DECK + 0.05, 4.2, H - 0.15], panes: 2, deep: 0.08, room: 'shop' }],
      fine,
    )
    wall(out, line(spot(S, 30.9, 9.4), spot(S, 1.2, 9.4)), [0, DECK, 29.7, H], PANEL, [], fine)
    prism(hit, ring(S, 1.2, 30.9, 2.6, 9.4), DECK, H)
    for (const u of [4.75, 13.7, 22.7, 31.65]) {
      const q = spot(S, u, 0.32)
      lathe(
        m,
        [q[0], q[1], DECK],
        [
          [0.2, 0],
          [0.2, H - DECK],
        ],
        fine ? 16 : 6,
        { mat: 'concrete', tint: '#a9a49a' },
      )
      box(hit, [q[0], q[1], DECK], 0.36, 0.36, H - DECK)
    }

    // ---- the base and the terrace on it
    const E1: V2 = [86.42, 231.9],
      base: V2[] = [spot(S, 4.5, 0), B, C, E1, W[2], W[3], spot(S, 0, 2.45), spot(S, 4.5, 2.45)]
    flat(base, DECK, FLOOR)
    prism(hit, base, FOOT, DECK)
    const T = line(B, C),
      mid = far(B, C),
      Q = line(C, D),
      right = far(C, D)
    wall(
      out,
      S,
      [4.5, FOOT, long, DECK],
      STONE,
      [
        { at: [5.35, 54.92, 13.5, 57.7], panes: 2, steel: 2, deep: 0.55, reveal: DARK, room: 'shop' },
        { at: [17.85, 56.55, 22.25, 57.25], panes: 1, deep: 0.3, room: 'dark', reveal: DARK },
        { at: [23.3, 54.92, 31.7, 57.73], panes: 5, deep: 0.4, reveal: DARK, room: 'shop' },
      ],
      fine,
    )
    wall(
      out,
      T,
      [0, FOOT, mid, DECK],
      STONE,
      [
        { at: [5.4, 54.92, 24.28, 57.73], panes: 9, deep: 0.35, reveal: DARK, room: 'shop' },
        { at: [26.68, 54.92, 31.99, 57.73], panes: 3, deep: 0.35, reveal: DARK, room: 'shop' },
        { at: [32.6, 56.73, 40.4, 57.31], panes: 2, deep: 0.3, room: 'dark', reveal: DARK },
      ],
      fine,
    )
    wall(
      out,
      Q,
      [0, FOOT, right, 58.25],
      STONE,
      [
        { at: [0.77, 54.92, 6.2, 57.7], panes: 0, steel: 5, deep: 0.35, reveal: DARK },
        { at: [6.9, 54.92, 18.24, 57.7], panes: 5, deep: 0.35, reveal: DARK, room: 'shop' },
      ],
      fine,
    )
    // the sides that lean against the bank
    const sides: [V2, V2][] = [
      [E1, W[2]],
      [W[2], W[3]],
      [W[3], spot(S, 0, 2.45)],
    ]
    for (const [a, b] of sides) line(a, b).panel(m, 0, FOOT, far(a, b), DECK, 0, STONE)
    sweep(
      m,
      [spot(S, 4.5, 0), B, C],
      [
        [0.03, -0.14],
        [0.03, 0.03],
        [-0.3, 0.03],
      ],
      DECK,
      { mat: 'stone', tint: '#a39a8d' },
    )

    // ---- the stair up from the square in the west: 20 steps between two stone cheeks
    const stairs = 20,
      from = -2.5,
      run = 7 / stairs,
      rise = (DECK - 54.95) / stairs
    if (fine)
      for (let i = 0; i < stairs; i++) {
        const u = from + i * run,
          z = 54.95 + i * rise,
          p: Paint = { mat: 'stone', tint: i % 2 ? '#9c9387' : '#a2998d' }
        m.face(
          [
            [...spot(S, u, 2.4), z],
            [...spot(S, u, 0.18), z],
            [...spot(S, u, 0.18), z + rise],
            [...spot(S, u, 2.4), z + rise],
          ],
          p,
        )
        flat(ring(S, u, u + run, 0.18, 2.4), z + rise, p)
      }
    else
      m.face(
        [
          [...spot(S, from, 0.18), 54.95],
          [...spot(S, 4.5, 0.18), DECK],
          [...spot(S, 4.5, 2.4), DECK],
          [...spot(S, from, 2.4), 54.95],
        ],
        STONE,
      )
    hit.face([
      [...spot(S, from, 0), 54.95],
      [...spot(S, 4.5, 0), DECK],
      [...spot(S, 4.5, 2.45), DECK],
      [...spot(S, from, 2.45), 54.95],
    ])
    m.paint(STONE)
    m.face([S.at(from, FOOT), S.at(4.5, FOOT), S.at(4.5, DECK), S.at(from, 55.1)])
    m.face([
      [...spot(S, 4.5, 0.18), FOOT],
      [...spot(S, from, 0.18), FOOT],
      [...spot(S, from, 0.18), 55.1],
      [...spot(S, 4.5, 0.18), DECK],
    ])
    m.face([[...spot(S, from, 0.18), FOOT], S.at(from, FOOT), S.at(from, 55.1), [...spot(S, from, 0.18), 55.1]])
    m.face([S.at(from, 55.1), S.at(4.5, DECK), [...spot(S, 4.5, 0.18), DECK], [...spot(S, from, 0.18), 55.1]])
    rail(
      out,
      [
        [...spot(S, from, 0.09), 55.1],
        [...spot(S, 4.5, 0.09), DECK],
      ],
      fine,
    )
    rail(
      out,
      [
        [...spot(S, from, 2.4), 55.1],
        [...spot(S, 0.3, 2.4), 56.35],
      ],
      fine,
    )
    rail(
      out,
      [
        [...spot(S, 4.5, 0.12), DECK],
        [...spot(S, long, 0.12), DECK],
        [...spot(T, 0, 0.12), DECK],
        [...spot(T, mid - 1, 0.12), DECK],
      ],
      fine,
    )
    // the terrace ends above the bank in the north, too
    const back = line(E1, W[2]),
      gap = far(E1, W[2])
    rail(
      out,
      [
        [...spot(back, 6, 0.1), DECK],
        [...spot(back, gap, 0.1), DECK],
      ],
      fine,
    )

    // ---- awnings over the restaurant's front
    const cloth: Paint = { mat: 'plaster', tint: '#a98a80' }
    for (const [a, b] of [
      [6, 11.8],
      [11.9, 17.7],
      [17.8, 23.8],
    ]) {
      m.face([T.at(a, 57.62, 1.7), T.at(b, 57.62, 1.7), T.at(b, 57.98, 0.02), T.at(a, 57.98, 0.02)], cloth)
      m.face([T.at(a, 57.96, 0.02), T.at(b, 57.96, 0.02), T.at(b, 57.6, 1.7), T.at(a, 57.6, 1.7)], cloth)
      T.panel(m, a, 57.42, b, 57.62, 1.7, cloth)
    }

    // ---- east pavilion: it reaches out over the promenade
    const P: V2[] = [
        [83.41, 219.16],
        [104.73, 214.1],
        [107.84, 226.94],
        [86.5, 232],
      ],
      R = line(P[0], P[1]),
      wide = far(P[0], P[1]),
      side = far(P[1], P[2])
    wall(
      out,
      R,
      [0, 58.25, wide, 62.7],
      BRICK,
      [
        { at: [0.53, 58.6, 12, 61.8], panes: 5, deep: 2.6, pier: 0.09, reveal: { mat: 'plaster', tint: '#5d5955' }, room: 'shop' },
        { at: [12.5, 58.6, 21.3, 61.8], panes: 4, deep: 0.2, pier: 0.09, reveal: DARK, room: 'shop' },
      ],
      fine,
    )
    wall(out, line(P[1], P[2]), [0, 58.25, side, 62.7], BRICK, [], fine)
    wall(out, line(P[2], P[3]), [0, 58.25, wide, 62.7], BRICK, [], fine)
    wall(out, line(P[3], P[0]), [0, 58.25, side, 62.7], BRICK, [], fine)
    flat(P, 58.25, { mat: 'metal', tint: '#3c3d3f' }, false)
    parapet(P, 62.7, 62.4)
    prism(m, ring(R, 4.5, 18.7, 3.8, 10.3), 62.4, 63.9, PANEL)
    prism(hit, P, 58.25, 62.75)
    prism(hit, [C, D, P[2], P[3]], FOOT, 58.25)
    if (fine) {
      for (const z of [58.85, 59.08, 59.31, 59.54]) R.block(m, 0.53, z, 12, z + 0.03, -0.14, -0.1, STEEL)
      for (let u = 0.6; u < 12; u += 1.42) R.block(m, u, 58.6, u + 0.05, 59.56, -0.16, -0.1, STEEL)
      for (let i = 0; i < 7; i++) {
        // lamps in the ceiling above the promenade
        const q = spot(R, 1.8 + i * 3, 1.6)
        box(m, [q[0], q[1], 58.2], 0.16, 0.16, 0.05, 0, { mat: 'glow', tint: '#d8cba8' }, true)
      }
    }

    // ---- east of it: a stone block with the way to the street, and the public stair beside it
    const block: V2[] = [
      [105.6, 217.7],
      [108.1, 217.1],
      [110.1, 225.9],
      [107.7, 226.5],
    ]
    prism(m, block, FOOT, 58.3, STONE, FLOOR)
    prism(hit, block, FOOT, 58.3)
    line(block[1], block[2]).panel(m, 4.4, 56.2, 7.2, 57.2, 0.03, { mat: 'metal', tint: '#2b3138' })
    rail(
      out,
      [
        [105.75, 217.9, 58.3],
        [107.95, 217.35, 58.3],
        [109.85, 225.6, 58.3],
      ],
      fine,
    )
    const way = line([111.55, 215.3], [113.75, 225.9]), // its left-hand side is the stair
      flights: [number, number, number, number, number][] = [
        [0, 3.4, 54.98, 56.28, 8],
        [4.9, 10.8, 56.28, 58.38, 13],
      ],
      wideStair = 2.9,
      step = (u: number, w: number, z: number): V3 => {
        const q = way.at(u, 0, -w)
        return [q[0], q[1], z]
      }
    for (const [u0, u1, z0, z1, n] of flights) {
      if (fine)
        for (let i = 0; i < n; i++) {
          const a = u0 + ((u1 - u0) * i) / n,
            b = u0 + ((u1 - u0) * (i + 1)) / n,
            lo = z0 + ((z1 - z0) * i) / n,
            hi = z0 + ((z1 - z0) * (i + 1)) / n,
            p: Paint = { mat: 'stone', tint: i % 2 ? '#9c9387' : '#a59c90' }
          m.face([step(a, wideStair, lo), step(a, 0, lo), step(a, 0, hi), step(a, wideStair, hi)], p)
          m.face([step(a, 0, hi), step(b, 0, hi), step(b, wideStair, hi), step(a, wideStair, hi)], p)
        }
      else m.face([step(u0, 0, z0), step(u1, 0, z1), step(u1, wideStair, z1), step(u0, wideStair, z0)], STONE)
      hit.face([step(u0, 0, z0), step(u1, 0, z1), step(u1, wideStair, z1), step(u0, wideStair, z0)])
    }
    const pad = [step(3.4, 0, 56.28), step(4.9, 0, 56.28), step(4.9, wideStair, 56.28), step(3.4, wideStair, 56.28)]
    m.face(pad, FLOOR)
    hit.face(pad)
    m.paint(STONE)
    m.face([way.at(0, FOOT), way.at(10.8, FOOT), way.at(10.8, 58.42), way.at(4.9, 56.32), way.at(3.4, 56.32), way.at(0, 55.02)])
    rail(out, [way.at(0, 55, -0.08), way.at(3.4, 56.28, -0.08), way.at(4.9, 56.28, -0.08), way.at(10.8, 58.38, -0.08)], fine)

    // ---- what stands on the terrace
    if (fine) {
      const brown = table('#7a4f39', '#4d4440'),
        grey = table('#55595d', '#3f4347'),
        shut = shade(0, '#5d6063'),
        cream = shade(2.1, '#d2b98a')
      for (const [k, w] of [1.7, 4.3, 6.9].entries())
        for (let i = 0; i < 6 - k; i++) {
          const q = spot(T, 2.6 + i * 2.75 + k * 0.8, w)
          out.put(brown, [q[0], q[1], DECK], -0.23 + ((i * 7 + k) % 5) * 0.04)
        }
      for (const [k, w] of [1.7, 3.7, 5.7].entries())
        for (let i = 0; i < 8; i++) {
          const q = spot(T, 20.4 + i * 2.35 + (k % 2) * 0.9, w)
          if (q[0] < 83) out.put(grey, [q[0], q[1], DECK], ((i * 5 + k * 3) % 7) * 0.12)
        }
      for (const [u, w] of [
        [8, 5.6],
        [14, 5.6],
        [22, 7.4],
        [28, 7.4],
        [33, 7.6],
      ])
        out.put(shut, [...spot(T, u, w), DECK])
      for (const [u, w] of [
        [34.6, 2.7],
        [38, 2.8],
      ])
        out.put(cream, [...spot(T, u, w), DECK])
      for (let i = 0; i < 12; i++) {
        // the row in front of the restaurant below; the ground climbs a little towards the house
        const q = T.at(3.5 + i * 2.35, 0, 2.6)
        out.put(brown, [q[0], q[1], 54.98], -0.23)
      }
      // the square orange awning on its single mast
      const c: V3 = [47.1, 229.1, 54.95],
        r = 2.05,
        corner = (k: number): V3 => {
          const a = -0.23 + Math.PI / 4 + (k * Math.PI) / 2
          return [c[0] + Math.cos(a) * r * Math.SQRT2, c[1] + Math.sin(a) * r * Math.SQRT2, 57.35]
        },
        tip: V3 = [c[0], c[1], 58.05]
      for (let k = 0; k < 4; k++) {
        m.face([corner(k), corner(k + 1), tip], { mat: 'plaster', tint: '#a85e3c' })
        m.face([corner(k + 1), corner(k), [tip[0], tip[1], 58.03]], { mat: 'plaster', tint: '#8a4e33' })
      }
      bar(m, [c[0] - 0.04, c[1], c[2]], [c[0] + 0.04, c[1], c[2]], 0.08, 3, STEEL)
      box(hit, c, 0.2, 0.2, 2)
    }
    return out
  },
})
