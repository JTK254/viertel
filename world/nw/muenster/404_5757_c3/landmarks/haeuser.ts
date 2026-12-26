// Hüfferstraße 3 to 6, the four houses opposite the garden gate. The survey draws their roofs as boxes, so the fronts,
// steep roofs and dormers are built here from a photo taken through the gate. Also the gable and portal of nos 9 and 10.
// Everything is in block metres: x east, y north, and z above 58 m.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, prism, tube, type Face } from '../../../../../kit/shapes.ts'
import { bow, faceOf, holeRing, niche, openings, type Gap, type Win } from './mauerwerk.ts'

const paint = (
    mat: 'plaster' | 'metal' | 'roof-tile' | 'roof-slate' | 'concrete' | 'paint' | 'roof-flat' | 'wood' | 'brick-fine',
    tint: string,
  ): Paint => ({ mat, tint }),
  WHITE = '#dcdad2',
  GLASS_FRAME = '#d9d7cf',
  ZINC = paint('metal', '#6f7577')

type House = {
  /** Front corners, east then west, and back corners, west then east. */ foot: [V2, V2, V2, V2]
  ground: number
  eave: number
  /** Height of the ridge or flat top and how far behind the front it starts. */ top: number
  run: number
  back: number
  wall: Paint
  rear: Paint
  base: Paint
  baseH: number
  roof: Paint
  wins: Win[]
}

export default landmark({
  title: 'Hüfferstraße 3 bis 6',
  sources: [
    'outlines and heights: official survey, Geobasis NRW',
    'https://commons.wikimedia.org/wiki/File:Schlossgarten-H%C3%BCfferstra%C3%9Fe_Br%C3%BCcke_B_IMG_3023.jpg',
    'https://commons.wikimedia.org/wiki/File:H%C3%BCfferstra%C3%9Fe_9-10_Wohnhaus_A_IMG_3073.jpg',
    'photos by RoxFuchs, CC BY-SA 4.0; street pictures on Mapillary, 2015 to 2018. Fronts to the gardens are inferred',
  ],
  at: [0, 0],
  bearing: 180,
  z: 58,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      win = (u: number, v: number, w: number, h: number, o: Partial<Win> = {}): Win => ({
        u,
        v,
        w,
        h,
        arch: 0,
        sashes: 2,
        transom: 0,
        bars: [0, 0],
        frame: GLASS_FRAME,
        fw: 0.065,
        deep: 0.13,
        room: 'home',
        trim: paint('concrete', '#a9a69e'),
        ...o,
      }),
      hung = (f: Face, list: Win[]) => {
        for (const o of openings(list, fine)) out.on(f, o.part, o.u, o.v)
      },
      frame = (f: Face, o: Gap, e: number, d: number, p: Paint) => {
        // a flat raised frame, square or round-headed
        f.block(m, o.u - o.w / 2 - e, o.v, o.u - o.w / 2, o.v + o.h - o.arch, 0, d, p)
        f.block(m, o.u + o.w / 2, o.v, o.u + o.w / 2 + e, o.v + o.h - o.arch, 0, d, p)
        if (o.arch < 0.02) return f.block(m, o.u - o.w / 2 - e, o.v + o.h, o.u + o.w / 2 + e, o.v + o.h + e, 0, d, p)
        const a = bow(o.w, o.h, o.arch, o.point, 8),
          k = (o.w + 2 * e) / o.w,
          c = o.h - o.arch,
          b = a.map((q): V2 => [q[0] * k, c + (q[1] - c) * ((o.arch + e) / o.arch)])
        m.paint(p)
        for (let i = 0; i + 1 < a.length; i++) {
          const g = (q: V2, dd: number) => f.at(o.u + q[0], o.v + q[1], dd)
          m.face([g(a[i], d), g(a[i + 1], d), g(b[i + 1], d), g(b[i], d)])
          m.face([g(b[i], d), g(b[i + 1], d), g(b[i + 1], 0), g(b[i], 0)])
          m.face([g(a[i + 1], d), g(a[i], d), g(a[i], 0), g(a[i + 1], 0)])
        }
      },
      house = (h: House): Face => {
        const [a, b, c, d] = h.foot,
          f = faceOf(a, b),
          L = Math.hypot(b[0] - a[0], b[1] - a[1]),
          g = h.ground - 58,
          face = f,
          lift = (o: Win) => ({ ...o, v: o.v + g }),
          wins = h.wins.map(lift)
        m.face(
          [f.at(0, g - 1), f.at(L, g - 1), f.at(L, g + h.eave), f.at(0, g + h.eave)],
          h.wall,
          fine ? wins.map(o => holeRing(f, o)) : [],
        )
        hung(f, wins)
        // the plinth goes round window by window
        if (fine) f.block(m, 0, g - 0.6, L, g + h.baseH, -0.01, 0.045, h.base)
        const at = (p: V2, z: number): V3 => [p[0], p[1], g + z],
          in_ = (p: V2, q: V2, k: number): V2 => {
            const l = Math.hypot(q[0] - p[0], q[1] - p[1])
            return [p[0] + ((q[0] - p[0]) * k) / l, p[1] + ((q[1] - p[1]) * k) / l]
          },
          a1 = in_(a, d, h.run),
          b1 = in_(b, c, h.run),
          a0 = in_(a, d, -0.32),
          b0 = in_(b, c, -0.32),
          // steep fronts flare out a little at the foot
          low = h.eave - 0.32 * Math.min(0.9, (h.top - h.eave) / h.run)
        // side walls up to the slope of the roof, back wall
        m.face([at(d, -1), at(a, -1), at(a, h.eave), at(a1, h.top), at(d, h.back)].reverse().reverse(), h.rear)
        m.face([at(b, -1), at(c, -1), at(c, h.back), at(b1, h.top), at(b, h.eave)], h.rear)
        const r = faceOf(c, d),
          R = Math.hypot(d[0] - c[0], d[1] - c[1]),
          rows = Math.max(2, Math.floor((h.back - 1.2) / 3)),
          rear: Win[] = Array.from({ length: rows * 3 }, (_, i) =>
            win((R * ((i % 3) + 0.5)) / 3, g + 1.4 + Math.floor(i / 3) * ((h.back - 1.2) / rows), 1.3, 1.6),
          )
        m.face(
          [r.at(0, g - 1.4), r.at(R, g - 1.4), r.at(R, g + h.back), r.at(0, g + h.back)],
          h.rear,
          fine ? rear.map(o => holeRing(r, o)) : [],
        )
        hung(r, rear)
        // roof: a steep front, then flat or gently falling to the back
        m.face([at(a0, low), at(b0, low), at(b, h.eave), at(a, h.eave)], h.roof)
        m.face([at(a, h.eave), at(b, h.eave), at(b1, h.top), at(a1, h.top)], h.roof)
        m.face([at(b0, low - 0.14), at(a0, low - 0.14), at(a, h.eave - 0.14), at(b, h.eave - 0.14)], paint('wood', '#8d867a'))
        m.face([at(a0, low - 0.14), at(b0, low - 0.14), at(b0, low), at(a0, low)], ZINC)
        m.face([at(a1, h.top), at(b1, h.top), at(c, h.back), at(d, h.back)], paint('roof-flat', '#66645e'))
        if (fine) {
          tube(m, [at(a0, low), at(b0, low)], 0.07, 6, ZINC)
          const p = f.at(L - 0.16, 0, 0.07)
          tube(
            m,
            [
              [p[0], p[1], g + h.eave - 0.2],
              [p[0], p[1], g + 0.1],
            ],
            0.045,
            6,
            ZINC,
          )
        }
        prism(out.hit, [a, b, c, d].reverse(), g - 1, g + h.top)
        return face
      },
      /** A dormer: front `d` behind the wall face, with a small pyramid or flat roof. */
      dormer = (
        f: Face,
        u: number,
        w: number,
        z0: number,
        z1: number,
        d: number,
        deep: number,
        side: Paint,
        cap: number,
        roof: Paint,
        list: Win[],
        e = 0.14,
      ) => {
        const q = (x: number, z: number, k: number) => f.at(u + x, z, -d - k)
        m.face(
          [q(-w / 2, z0, 0), q(w / 2, z0, 0), q(w / 2, z1, 0), q(-w / 2, z1, 0)],
          side,
          fine
            ? list
                .map(o => o)
                .map(o => holeRing(f, { ...o, u: u + o.u, v: z0 + o.v }).map(p => [p[0] - f.n[0] * d, p[1] - f.n[1] * d, p[2]] as V3))
            : [],
        )
        for (const o of openings(list, fine)) out.on(f, o.part, u + o.u, z0 + o.v, -d)
        m.face([q(-w / 2, z0, deep), q(-w / 2, z0, 0), q(-w / 2, z1, 0), q(-w / 2, z1, deep)], side)
        m.face([q(w / 2, z0, 0), q(w / 2, z0, deep), q(w / 2, z1, deep), q(w / 2, z1, 0)], side)
        const o: V3[] = [q(-w / 2 - e, z1, -e), q(w / 2 + e, z1, -e), q(w / 2 + e, z1, deep), q(-w / 2 - e, z1, deep)],
          up = o.map(p => [p[0], p[1], p[2] + 0.1] as V3)
        m.paint(roof)
        for (let i = 0; i < 4; i++) m.face([o[i], o[(i + 1) % 4], up[(i + 1) % 4], up[i]])
        m.face([...o].reverse())
        if (cap < 0.05) return m.face(up)
        const t = q(0, z1 + cap, Math.min(deep, w) / 2)
        m.face([up[0], up[1], t])
        m.face([up[1], up[2], q(0, z1 + cap, deep), t])
        m.face([up[3], up[0], t, q(0, z1 + cap, deep)])
      }

    // ---- no. 3: beige plaster, brown windows, steep dark roof with three dormers
    {
      const brown = { frame: '#46352b', bars: [0, 0] as [number, number], trim: paint('plaster', '#7c6a55') },
        us = [1.05, 2.75, 7.3, 9],
        wins = [
          ...us.flatMap(u => [win(u, 2.65, 1, 1.8, brown), win(u, 6.35, 1, 1.75, brown)]),
          win(5.1, 4.2, 1.15, 1.95, { ...brown, arch: 0.12 }),
          win(5.1, 7.25, 0.8, 0.8, { arch: 0.4, sill: 0, frame: '#46352b', sashes: 1 }),
        ],
        f = house({
          foot: [
            [197.24, 193.37],
            [186.97, 194.01],
            [186.23, 179.54],
            [195.6, 178.97],
          ],
          ground: 58.62,
          eave: 8.75,
          top: 12.5,
          run: 3.3,
          back: 11.6,
          wall: paint('plaster', '#b3a892'),
          rear: paint('plaster', '#a59a85'),
          base: paint('plaster', '#5f5147'),
          baseH: 1.35,
          roof: paint('roof-tile', '#3d3c3e'),
          wins,
        })
      const g = 0.62
      if (fine) {
        for (const o of wins.slice(0, -2)) frame(f, { ...o, v: o.v + g }, 0.12, 0.03, paint('plaster', '#8a7a63'))
        const door: Gap = { u: 5.1, v: g + 0.55, w: 1.15, h: 2.3, arch: 0.3, sill: 0 }
        f.block(m, 4.35, g, 5.85, g + 0.55, 0, 0.5, paint('concrete', '#77716a'))
        f.block(m, 4.5, g + 0.55, 5.7, g + 2.6, 0.02, 0.05, paint('wood', '#33261d'))
        frame(f, door, 0.16, 0.09, paint('plaster', '#7c6a55'))
        f.block(m, 4.95, g + 3.2, 5.25, g + 3.5, 0, 0.28, paint('metal', '#4b3a2c'))
      }
      for (const u of [2, 5.1, 8.2])
        dormer(f, u, 1.15, g + 9.55, g + 10.95, 0.62, 1.7, paint('metal', '#3c3a3a'), 0.35, paint('roof-tile', '#3d3c3e'), [
          win(0, 0.18, 0.8, 1.05, { sill: 0 }),
        ])
    }
    // ---- no. 4: a plain house of the 1960s, four rows and a brown top floor over a tiled skirt
    {
      const z = [2.15, 5.3, 8.25],
        wins = [
          ...z.map(v => win(1.45, v + (v < 3 ? 1.05 : 0), 1.9, v < 3 ? 0.62 : 1.5)),
          ...z.flatMap(v => [win(4.4, v, 1.95, 1.6), win(7.3, v, 1.95, 1.6)]),
        ],
        g = 0.57,
        f = house({
          foot: [
            [186.97, 194.01],
            [177.51, 194.6],
            [176.62, 178.29],
            [186.23, 179.54],
          ],
          ground: 58.57,
          eave: 10.4,
          top: 13.25,
          run: 0.62,
          back: 13.1,
          wall: paint('plaster', '#c1c8d0'),
          rear: paint('plaster', '#b0b0ac'),
          base: paint('concrete', '#77736c'),
          baseH: 1.1,
          roof: paint('wood', '#3f2a22'),
          wins,
        })
      // the skirt of tiles in front of the brown storey
      const L = 9.48,
        s = (u: number, v: number, d: number) => f.at(u, g + v, d)
      m.face([s(0, 10.3, 0.42), s(L, 10.3, 0.42), s(L, 11.05, -0.1), s(0, 11.05, -0.1)], paint('roof-tile', '#3d3a3b'))
      m.face([s(0, 10.3, 0), s(L, 10.3, 0), s(L, 10.3, 0.42), s(0, 10.3, 0.42)].reverse(), paint('wood', '#8d867a'))
      f.block(m, 0, g + 13.15, L, g + 13.3, -1.1, 0.12, paint('roof-tile', '#4a4644'))
      const top: V3[] = [s(0, 13.3, 0.1), s(L, 13.3, 0.1), s(L, 14.6, -4.4), s(0, 14.6, -4.4)]
      m.face(top, paint('roof-tile', '#4a4644'))
      const loft = [win(1.65, 11.3, 1.15, 1.2), win(4.5, 11.3, 1.15, 1.2), win(7.35, 11.3, 2.4, 1.2)]
      for (const o of loft) {
        // windows stand a little proud, as the brown wall leans back in the model
        const [part] = openings([o], fine)
        f.block(m, o.u - o.w / 2 - 0.1, g + o.v - 0.1, o.u + o.w / 2 + 0.1, g + o.v + o.h + 0.1, -0.5, -0.06, paint('wood', '#3f2a22'))
        out.on(f, part.part, o.u, g + o.v, 0.1)
      }
      if (fine) {
        for (const [v0, v1] of [
          [4.35, 5.2],
          [6.95, 8.15],
          [9.8, 10.3],
        ])
          for (let v = v0; v < v1 - 0.05; v += 0.17)
            f.block(m, 0.42, g + v, 2.5, g + Math.min(v1, v + 0.155), 0, 0.035, paint('metal', '#3e444c'))
        f.block(m, 0.45, g + 0.1, 2.45, g + 2.95, 0.045, 0.06, paint('concrete', '#b9b7b0'))
        for (const [a, b] of [
          [0.55, 0.95],
          [1.05, 1.85],
          [1.95, 2.35],
        ]) {
          f.block(m, a, g + 0.15, b, g + 2.85, 0.06, 0.09, paint('paint', WHITE))
          for (const v of [0.35, 1.15, 1.95]) f.block(m, a + 0.08, g + v, b - 0.08, g + v + 0.65, 0.09, 0.095, paint('paint', '#343b40'))
        }
        f.block(m, 0.3, g + 2.98, 2.6, g + 3.1, 0, 0.75, paint('concrete', '#8d8a83'))
        for (const u of [3.9, 5.4, 6.7, 8]) f.block(m, u - 0.45, g + 0.4, u + 0.45, g + 0.95, 0.045, 0.06, paint('paint', '#33363a'))
      }
      box(m, [180.4, 189.6, g + 14.2], 0.5, 0.9, 1.3, 0, paint('brick-fine', '#5f4437'))
    }
    // ---- no. 5: dark green, with a white bay that ends in a round gable
    {
      const g = 0.47,
        w1 = { transom: 0.7, arch: 0 },
        wins = [
          win(1.35, 2.3, 1.05, 2.2, w1),
          win(3.2, 2.3, 1.05, 2.2, w1),
          win(1.35, 6.3, 1.05, 2.25, w1),
          win(3.2, 6.3, 1.05, 2.25, w1),
          win(8.55, 6.3, 0.9, 2, w1),
          win(6.1, 2.3, 1.3, 2.2, w1),
        ],
        f = house({
          foot: [
            [177.51, 194.6],
            [168.06, 195.19],
            [167.14, 180.66],
            [176.72, 180.05],
          ],
          ground: 58.47,
          eave: 10.45,
          top: 13.9,
          run: 2.2,
          back: 13.6,
          wall: paint('plaster', '#41584f'),
          rear: paint('plaster', '#b0aca1'),
          base: paint('plaster', '#384a45'),
          baseH: 1.5,
          roof: paint('roof-tile', '#403c3c'),
          wins,
        }),
        P = paint('plaster', '#bdbdb6')
      const bay: Gap[] = [win(1.3, 6.35, 1.35, 2.15, w1), win(1.3, 10.75, 1.2, 2.35, { transom: 0.7, arch: 0.6, sill: 0 })]
      // the bay stands on a corbel; its gable is a half circle
      const b0 = 4.8,
        b1 = 7.4,
        k = (u: number, v: number, d: number) => f.at(b0 + u, g + v, d),
        W = b1 - b0,
        ring: V3[] = [
          k(0, 5.5, 0.55),
          k(W, 5.5, 0.55),
          k(W, 12.6, 0.55),
          ...Array.from({ length: 9 }, (_, i) =>
            k(W / 2 + (Math.cos((i / 8) * Math.PI) * W) / 2, 12.6 + (Math.sin((i / 8) * Math.PI) * W) / 2, 0.55),
          ),
          k(0, 12.6, 0.55),
        ]
      m.face(
        ring,
        P,
        fine
          ? bay.map(o => holeRing(f, { ...o, u: b0 + o.u, v: g + o.v }).map(p => [p[0] + f.n[0] * 0.55, p[1] + f.n[1] * 0.55, p[2]] as V3))
          : [],
      )
      for (const o of openings(bay as Win[], fine)) out.on(f, o.part, b0 + o.u, g + o.v, 0.55)
      m.face([k(0, 5.5, 0), k(0, 5.5, 0.55), k(0, 12.6, 0.55), k(0, 12.6, -2)], P)
      m.face([k(W, 5.5, 0.55), k(W, 5.5, 0), k(W, 12.6, -2), k(W, 12.6, 0.55)], P)
      for (let i = 0; i < 8; i++) {
        const c = (t: number, d: number) =>
          k(W / 2 + (Math.cos((t / 8) * Math.PI) * W) / 2, 12.6 + (Math.sin((t / 8) * Math.PI) * W) / 2, d)
        m.face([c(i, 0.55), c(i, -2), c(i + 1, -2), c(i + 1, 0.55)], ZINC)
      }
      m.face([k(0, 5.5, 0.55), k(0.35, 4.8, 0), k(W - 0.35, 4.8, 0), k(W, 5.5, 0.55)], P)
      m.face([k(0, 5.5, 0), k(0.35, 4.8, 0), k(0, 5.5, 0.55)], P)
      m.face([k(W, 5.5, 0.55), k(W - 0.35, 4.8, 0), k(W, 5.5, 0)], P)
      dormer(f, 2.25, 3.1, g + 11, g + 13, 0.55, 2, paint('metal', '#2f3033'), 0, paint('roof-flat', '#4a4a4a'), [
        win(-0.75, 0.25, 1.25, 1.5, { sill: 0, frame: '#54585a', sashes: 1 }),
        win(0.75, 0.25, 1.25, 1.5, { sill: 0, frame: '#54585a', sashes: 1 }),
      ])
      if (fine) {
        f.block(m, b0 - 0.05, g + 9.6, b1 + 0.05, g + 9.95, 0.5, 0.65, P)
        f.block(m, b0 - 0.05, g + 6, b1 + 0.05, g + 6.2, 0.5, 0.63, P)
        for (const o of wins) {
          const q = { ...o, v: o.v + g }
          frame(f, q, 0.17, 0.05, P)
          f.block(m, q.u - 0.95, q.v + q.h + 0.17, q.u + 0.95, q.v + q.h + 0.3, 0, 0.13, P)
          f.block(m, q.u - 0.45, q.v + q.h + 0.3, q.u + 0.45, q.v + q.h + 0.62, 0, 0.07, P)
        }
        f.block(m, 0, g + 5.35, 4.7, g + 5.55, 0, 0.1, P)
        f.block(m, 7.5, g + 5.35, 9.47, g + 5.55, 0, 0.1, P)
        // the door at the west end
        f.block(m, 7.95, g + 0.35, 9.1, g + 3.1, 0.045, 0.07, paint('wood', '#2c332c'))
        frame(f, { u: 8.53, v: g + 0.35, w: 1.15, h: 3.1, arch: 0.4 }, 0.2, 0.12, P)
        f.block(m, 7.85, g - 0.1, 9.2, g + 0.35, 0, 0.55, paint('concrete', '#77716a'))
      }
    }
    // ---- no. 6: pale blue stucco with white pointed hoods, steep roof with one large and one small dormer
    {
      const g = 0.46,
        P = paint('plaster', '#c3c5c6'),
        lowW: Win[] = [
          win(3.25, 2.25, 1.35, 2.1, { transom: 0.72 }),
          win(5.95, 2.25, 0.95, 2.15, { transom: 0.72 }),
          win(7.85, 2.25, 0.95, 2.15, { transom: 0.72 }),
          win(9.55, 2.25, 0.95, 2.15, { transom: 0.72 }),
        ],
        upW: Win[] = [
          win(0.98, 6.45, 1, 2.2, { transom: 0.7, arch: 0.3 }),
          win(3.25, 6.45, 1.35, 2.25, { transom: 0.7, arch: 0.3 }),
          win(5.95, 6.45, 0.95, 2.2, { transom: 0.7, arch: 0.3 }),
          win(7.85, 6.45, 0.95, 2.2, { transom: 0.7, arch: 0.3 }),
          win(9.55, 6.45, 0.95, 2.2, { transom: 0.7, arch: 0.3 }),
        ],
        f = house({
          foot: [
            [168.06, 195.19],
            [157.57, 195.85],
            [157.7, 178.27],
            [167.11, 180.2],
          ],
          ground: 58.46,
          eave: 10.5,
          top: 13.65,
          run: 1.85,
          back: 13.3,
          wall: paint('plaster', '#a6b0c4'),
          rear: paint('plaster', '#c0bdb3'),
          base: paint('plaster', '#858c98'),
          baseH: 1.7,
          roof: paint('roof-slate', '#4c4a47'),
          wins: [...lowW, ...upW],
        })
      if (fine) {
        const L = 10.51
        for (const o of [...lowW, ...upW]) {
          const q = { ...o, v: o.v + g }
          frame(f, q, 0.13, 0.05, P)
          if (o.v < 3 && o.w < 1.2) {
            // a pointed hood with a plain field over the narrow windows
            const h: Gap = { u: q.u, v: q.v + q.h, w: 1.22, h: 1.1, arch: 1, point: true }
            f.block(m, h.u - 0.5, h.v + 0.08, h.u + 0.5, h.v + 0.5, 0, 0.03, P)
            frame(f, h, 0.14, 0.11, P)
          }
          if (o.v > 3) f.block(m, q.u - o.w / 2 - 0.3, q.v - 0.16, q.u + o.w / 2 + 0.3, q.v, 0, 0.14, P)
        }
        f.block(m, 3.25 - 0.62, g + 5.05, 3.25 + 0.62, g + 6, 0, 0.05, P)
        for (const u of [4.75, 6.9, 8.72]) f.block(m, u - 0.28, g + 7.1, u + 0.28, g + 8.1, 0, 0.04, P)
        for (const [v0, v1, d] of [
          [1.62, 1.85, 0.14],
          [4.95, 5.15, 0.06],
          [9.55, 9.75, 0.08],
          [10.05, 10.45, 0.24],
        ]) {
          if (v0 === 4.95) {
            f.block(m, 0, g + v0, 2.4, g + v1, 0, d, P)
            continue
          }
          f.block(m, 0, g + v0, L, g + v1, 0, d, P)
        }
        for (const u of [3.25, 5.95, 7.85, 9.55]) f.block(m, u - 0.55, g + 0.45, u + 0.55, g + 1.25, 0.045, 0.06, paint('paint', '#2f3338'))
        // door with an arched light over it
        f.block(m, 0.45, g + 0.4, 1.5, g + 3.2, 0.045, 0.07, paint('wood', '#2a2724'))
        frame(f, { u: 0.98, v: g + 0.4, w: 1.05, h: 3.9, arch: 0.52 }, 0.2, 0.12, P)
        f.block(m, 0.3, g - 0.1, 1.65, g + 0.4, 0, 0.6, paint('concrete', '#77716a'))
      }
      dormer(
        f,
        2.95,
        2.1,
        g + 11.2,
        g + 13.1,
        0.2,
        1.8,
        paint('paint', '#c4c4bf'),
        1.05,
        paint('roof-slate', '#4c4a47'),
        [
          win(-0.42, 0.3, 0.78, 1.35, { sill: 0, sashes: 1, transom: 0.7 }),
          win(0.42, 0.3, 0.78, 1.35, { sill: 0, sashes: 1, transom: 0.7 }),
        ],
        0.2,
      )
      dormer(f, 5.95, 0.95, g + 11.3, g + 12.6, 0.42, 1.5, paint('paint', '#c4c4bf'), 0.4, paint('roof-slate', '#4c4a47'), [
        win(0, 0.25, 0.62, 0.95, { sill: 0, sashes: 1 }),
      ])
    }

    // ---- nos 9 and 10: the wide gable with its half-round window and the portal on pillars
    {
      const f = faceOf([132.72, 199.92], [114.9, 203.94]),
        g = 1.44,
        e = g + 11.05,
        P = paint('plaster', '#7e8c96'),
        LIGHT = paint('plaster', '#98a2a8'),
        half = 4.55,
        mid = 9.13,
        rise = 4.15,
        q = (u: number, v: number, d: number) => f.at(mid + u, e + v, d),
        moon: Gap = { u: mid, v: e + 0.95, w: 2.3, h: 1.15, arch: 1.15 }
      m.face(
        [q(-half, 0, 0.03), q(half, 0, 0.03), q(0, rise, 0.03)],
        P,
        fine ? [holeRing(f, moon).map(p => [p[0] + f.n[0] * 0.03, p[1] + f.n[1] * 0.03, p[2]] as V3)] : [],
      )
      out.on(
        f,
        openings([win(mid, moon.v, 2.3, 1.15, { arch: 1.15, sashes: 2, bars: [1, 1], transom: 0, deep: 0.16 })], fine)[0].part,
        mid,
        moon.v,
        0.03,
      )
      const T = paint('roof-tile', '#694638')
      for (const s of [-1, 1]) {
        const r: V3[] = [
          q(s * (half + 0.25), -0.23, 0.28),
          q(0, rise + 0.03, 0.28),
          q(0, rise + 0.03, -5.2),
          q(s * (half + 0.25), -0.23, -0.4),
        ]
        m.face(s > 0 ? r : [...r].reverse(), T)
        const v: V3[] = [
          q(s * (half + 0.25), -0.4, 0.28),
          q(0, rise - 0.16, 0.28),
          q(0, rise + 0.03, 0.28),
          q(s * (half + 0.25), -0.23, 0.28),
        ]
        m.face(s < 0 ? v : [...v].reverse(), paint('wood', '#4b3a32'))
        const w: V3[] = [q(s * (half + 0.25), -0.4, 0.28), q(0, rise - 0.16, 0.28), q(0, rise - 0.16, 0), q(s * (half + 0.25), -0.4, 0)]
        m.face(s > 0 ? w : [...w].reverse(), paint('wood', '#4b3a32'))
      }
      if (fine) {
        f.block(m, moon.u - 1.4, moon.v - 0.12, moon.u + 1.4, moon.v, 0.03, 0.14, LIGHT)
        frame(f, { ...moon }, 0.14, 0.07, LIGHT)
        // two bands of mouldings run the whole front
        for (const [v, d, h] of [
          [7.55, 0.1, 0.12],
          [7.95, 0.16, 0.12],
          [8.12, 0.24, 0.16],
          [10.72, 0.14, 0.16],
          [10.9, 0.24, 0.14],
        ])
          f.block(m, 0.05, g + v, 18.2, g + v + h, 0, d, LIGHT)
        const W = paint('plaster', '#a9afb2')
        for (const s of [-1.1, 1.1]) {
          f.block(m, mid + s - 0.3, g - 0.2, mid + s + 0.3, g + 0.5, 0, 0.72, W)
          f.block(m, mid + s - 0.25, g + 0.5, mid + s + 0.25, g + 3.75, 0, 0.66, W)
          f.block(m, mid + s - 0.32, g + 3.75, mid + s + 0.32, g + 3.95, 0, 0.74, W)
        }
        f.block(m, mid - 1.5, g + 3.95, mid + 1.5, g + 4.15, 0, 0.8, W)
        f.block(m, mid - 1.6, g + 4.15, mid + 1.6, g + 4.25, 0, 0.9, LIGHT)
        const arch: Gap = { u: mid, v: g + 0.3, w: 1.5, h: 3.4, arch: 0.75 }
        niche(m, f, arch, -0.02, W, paint('paint', '#3a5e72'), 0.08)
        frame(f, arch, 0.12, 0.1, W)
        // the half-round light over the two leaves, with rays
        m.face(
          bow(1.4, 0.7, 0.7).map(p => f.at(mid - p[0], g + 2.98 + p[1], 0.035)),
          paint('paint', '#2c3438'),
        )
        for (const t of [0.8, 1.57, 2.34])
          tube(
            m,
            [f.at(mid, g + 2.98, 0.05), f.at(mid + Math.cos(t) * 0.7, g + 2.98 + Math.sin(t) * 0.7, 0.05)],
            0.018,
            4,
            paint('paint', '#c9cbc8'),
          )
        for (const s of [-0.37, 0.37])
          for (const v of [0.55, 1.25, 1.95])
            f.block(m, mid + s - 0.22, g + v, mid + s + 0.22, g + v + 0.5, 0.02, 0.05, paint('paint', '#c9cbc8'))
        f.block(m, mid - 0.7, g - 0.2, mid + 0.7, g + 0.3, 0, 0.5, paint('concrete', '#7a746c'))
      }
    }
    return out
  },
})
