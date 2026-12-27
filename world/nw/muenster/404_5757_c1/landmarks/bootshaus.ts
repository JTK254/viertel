// Boathouse of the sailing club: a long box of pale, very flat bricks in the slope. Towards the garden it is nearly closed;
// towards the square both upper floors are glass, and at the lake they open into two loggias behind a brick frame.
// Drawn in block metres; z = 0 is the quay level 54.98 m from the survey.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { Face, prism, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

const N: V2 = [197.12, 236.59],
  E: V2 = [209.51, 216.65],
  S: V2 = [200.62, 211.07],
  W: V2 = [188.19, 231.07]
const BRICK: Paint = { mat: 'brick-fine', tint: '#a1968a' },
  RIM: Paint = { mat: 'metal', tint: '#a9aba8' },
  DARK: Paint = { mat: 'metal', tint: '#4a4c4d' },
  GREEN: Paint = { mat: 'grass', tint: '#5c553a' },
  SOFFIT: Paint = { mat: 'plaster', tint: '#86837c' }
const H = 10.84,
  F1 = 3.75, // floors of the two upper storeys
  F2 = 7.05,
  TOP = 10.2, // underside of the roof
  DEEP = 3.2 // depth of the loggias
const GLASS: WindowLook = {
  w: 3,
  h: 2.9,
  arch: 0,
  sill: 0,
  sashes: 1,
  transom: 0,
  bars: [1, 1],
  frame: '#3b3d3f',
  fw: 0.06,
  room: 'hall',
} as WindowLook

const len = (a: V2, b: V2) => Math.hypot(b[0] - a[0], b[1] - a[1])
/** The outside of the wall from a to b, u running from a. The outline runs clockwise from above, so b lies to the right. */
function side(a: V2, b: V2): Face {
  const l = len(a, b),
    t: V3 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l, 0]
  return new Face([a[0], a[1], 0], [t[1], -t[0], 0], t)
}

export default landmark({
  title: 'Boathouse of the sailing club',
  at: [0, 0],
  bearing: 180,
  z: 54.98,
  sources: [
    'Survey (LoD2): outline and height',
    'Geobasis NRW: planted roof with pale rim, one roof hatch (aerial picture)',
    'Mapillary, sequence by "madmaxms", 25 September 2016 (pictures 306738437692606 to 219466179565486): lake end, glass towards the square',
  ],
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      // u runs from the first corner; seen from outside it goes to the right
      ne = side(E, N),
      sw = side(W, S),
      se = side(S, E),
      nw = side(N, W),
      long = len(E, N),
      wide = len(S, E),
      pane = (f: Face, u0: number, v0: number, u1: number, v1: number, d: number, seed: number, look = GLASS) =>
        out.panes.add(f, u0, v0, u1, v1, d, look, seed)
    const glazed = 17.4, // how far the glass runs along the square
      pier = 1.5 // brick frame at the garden corner of the lake end

    // Garden side, closed but for flat slits
    const slits: [number, number, number, number][] = [
      [4.6, 8.2, 8, 8.75],
      [11.5, 8.2, 14.9, 8.75],
      [8.6, 5.9, 11.4, 6.45],
    ]
    sw.panel(m, 0, -1, long, H, 0, BRICK)
    for (const [a, b, c, d] of slits) {
      sw.block(m, a - 0.06, b - 0.06, c + 0.06, d + 0.06, 0, 0.03, DARK)
      pane(sw, a, b, c, d, 0.035, 0.2, { ...GLASS, sashes: 2, room: 'dark' })
    }
    // Street end: closed, with the entrance beside the low annexe
    nw.panel(m, 0, -1, wide, H, 0, BRICK)
    nw.block(m, 1.2, 3.8, 2.5, 6.1, 0, 0.04, DARK)
    pane(nw, 1.26, 3.86, 2.44, 6.04, 0.045, 0.4, { ...GLASS, room: 'dark' })

    // Side of the square: brick foot, then two storeys of glass between dark floors, brick again at the street end
    ne.panel(m, 0, -1, long, F1 + 0.1, 0, BRICK)
    ne.panel(m, glazed, F1 + 0.1, long, H, 0, BRICK)
    ne.panel(m, 0, TOP, glazed, H, 0, BRICK)
    m.paint(BRICK)
    m.face([ne.at(glazed, F1, 0), ne.at(glazed, TOP, 0), ne.at(glazed, TOP, -0.45), ne.at(glazed, F1, -0.45)]) // reveal
    for (const [i, v0, v1] of [
      [0, F1 + 0.1, F2 - 0.3],
      [1, F2 + 0.1, TOP],
    ]) {
      ne.panel(m, DEEP, v0, glazed, v1, -0.43, DARK)
      const n = 5,
        w = (glazed - DEEP) / n
      for (let k = 0; k < n; k++) {
        pane(ne, DEEP + k * w + 0.05, v0, DEEP + (k + 1) * w - 0.05, v1, -0.4, 0.13 * k + 0.4 * i, { ...GLASS, bars: [1, 1], sashes: 2 })
        if (fine) ne.block(m, DEEP + k * w - 0.05, v0, DEEP + k * w + 0.05, v1, -0.42, -0.32, DARK)
      }
    }
    for (const [v, up] of [
      [TOP, false],
      [F1 + 0.1, true],
    ] as [number, boolean][]) {
      const q = [ne.at(DEEP, v, 0), ne.at(glazed, v, 0), ne.at(glazed, v, -0.45), ne.at(DEEP, v, -0.45)]
      m.face(up ? q : q.reverse(), up ? RIM : SOFFIT) // sill and head of the glass
    }
    ne.block(m, 0, F2 - 0.3, glazed, F2 + 0.1, -0.42, -0.02, DARK) // floor edge

    // Lake end: brick pier and roof edge as a frame, loggias behind, boats below
    se.panel(m, 0, -1, pier, H, 0, BRICK)
    se.panel(m, 0, TOP, wide, H, 0, BRICK)
    m.paint(BRICK)
    m.face([se.at(pier, -1, 0), se.at(pier, -1, -DEEP), se.at(pier, TOP, -DEEP), se.at(pier, TOP, 0)]) // inner face of the pier
    // ground floor: wide shutter between brick, a little set back
    se.panel(m, wide - 1.6, -1, wide, F1 - 0.3, 0, BRICK)
    se.panel(m, pier, -1, wide - 1.6, F1 - 0.3, -1.1, { mat: 'metal', tint: '#6d6f6f' })
    m.paint(BRICK)
    m.face([se.at(wide - 1.6, -1, -1.1), se.at(wide - 1.6, -1, 0), se.at(wide - 1.6, F1 - 0.3, 0), se.at(wide - 1.6, F1 - 0.3, -1.1)])
    if (fine) for (let v = 0.35; v < 3.3; v += 0.3) se.block(m, pier, v, wide - 1.6, v + 0.03, -1.1, -1.075, DARK)
    for (const f of [F1, F2]) {
      const p = [se.at(pier, f, 0), se.at(wide, f, 0), se.at(wide, f, -DEEP), se.at(pier, f, -DEEP)]
      m.face(p, { mat: 'wood', tint: '#7a7064' }) // floor
      m.face(p.map(q => [q[0], q[1], q[2] - 0.3] as V3).reverse(), SOFFIT)
      se.panel(m, pier, f - 0.3, wide, f, 0, DARK)
      ne.panel(m, 0, f - 0.3, DEEP, f, 0.01, DARK)
      se.panel(m, pier, f, wide, f === F1 ? F2 - 0.3 : TOP, -DEEP - 0.03, DARK)
      // glass at the back of the loggia
      const n = 3,
        w = (wide - pier - 0.4) / n
      for (let k = 0; k < n; k++)
        pane(se, pier + k * w + 0.05, f, pier + (k + 1) * w - 0.05, f === F1 ? F2 - 0.3 : TOP, -DEEP, 0.2 + 0.3 * k, {
          ...GLASS,
          sashes: 2,
        })
      // railing round the open corner
      const at = (h: number, r = 0.06): V3[] => [se.at(pier, f + h, -r), se.at(wide - r, f + h, -r), ne.at(DEEP, f + h, -r)]
      tube(m, at(1.05), 0.025, fine ? 6 : 3, DARK, true)
      if (fine) for (const h of [0.2, 0.37, 0.54, 0.71, 0.88]) tube(m, at(h), 0.01, 4, DARK)
      if (fine)
        for (const q of [
          se.at(pier + 2, f, -0.06),
          se.at(pier + 4.2, f, -0.06),
          se.at(pier + 6.4, f, -0.06),
          se.at(wide - 0.06, f, -0.06),
          ne.at(1.6, f, -0.06),
        ])
          tube(m, [q, [q[0], q[1], q[2] + 1.05]], 0.02, 5, DARK)
    }
    m.face([se.at(0, TOP, 0), se.at(0, TOP, -DEEP), se.at(wide, TOP, -DEEP), se.at(wide, TOP, 0)], SOFFIT) // ceiling of the loggia
    const post = se.at(wide - 0.16, F1, -0.16)
    tube(m, [post, [post[0], post[1], TOP]], 0.08, fine ? 10 : 5, DARK)

    // Planted roof inside a pale rim, the hatch near the street
    m.face(
      [W, S, E, N].map(q => [q[0], q[1], H - 0.18] as V3),
      GREEN,
    )
    for (const [f, l] of [[ne, long], [sw, long], [se, wide], [nw, wide]] as [Face, number][]) f.block(m, 0, H - 0.18, l, H + 0.04, -0.4, 0.05, RIM) // prettier-ignore
    prism(m, [[190.8, 228.9], [191.6, 228.4], [192.1, 229.2], [191.3, 229.7]], H - 0.2, H + 0.3, RIM) // prettier-ignore

    // what you bump into: the four walls; the loggias are out of reach
    for (const [f, l] of [[ne, long], [sw, long], [nw, wide]] as [Face, number][]) f.panel(out.hit, 0, -1, l, H, 0) // prettier-ignore
    se.panel(out.hit, 0, -1, pier, H, 0)
    se.panel(out.hit, pier, -1, wide - 1.6, H, -1.05)
    se.panel(out.hit, wide - 1.6, -1, wide, H, 0)
    return out
  },
})
