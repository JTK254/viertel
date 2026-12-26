// The owl tower of the old zoo: a round stone tower under a steep thatched cone, with a low arcade of pointed arches to
// both sides and a paved terrace in front. x runs along the arcade to the east, y to the back, z = 0 on the terrace.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, lathe, prism, random, tube, type Face } from '../../../../../kit/shapes.ts'
import { clear, faceOf, holeRing, niche, rim, round, rubble, solid, TAN, type Gap, type Look } from './mauerwerk.ts'

const R = 2.27,
  LOOK: Look = { ...TAN, row: 0.4, len: 0.62, thick: [0.02, 0.07] },
  CREAM: Paint = { mat: 'plaster', tint: '#b3a585' },
  ROUGH: Paint = { mat: 'plaster', tint: '#958a75' },
  NICHE: Paint = { mat: 'plaster', tint: '#80725e' },
  THATCH: Paint = { mat: 'bark', tint: '#675c4e' },
  CAP: Paint = { mat: 'brick-fine', tint: '#4b332b' },
  IRON: Paint = { mat: 'paint', tint: '#202426' },
  LEDGE: Paint = { mat: 'dressed', tint: '#6f6552' }

export default landmark({
  title: 'Eulenturm im Alten Zoo',
  sources: [
    'outline: official survey, Geobasis NRW',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Alter_Zoo,_Eulenhaus_--_2016_--_1541.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Alter_Zoo,_Eulenhaus_--_2016_--_1543.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Alter_Zoo,_Eulenturm_--_2020_--_9293.jpg',
    'photos by Dietmar Rabich, CC BY-SA 4.0. The stone owl is only a plain block: its maker is unknown',
  ],
  at: [153.69, 73.05],
  bearing: 194,
  z: 57.98,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      base = fine ? LOOK.joint : LOOK.far,
      N = 9,
      step = (2 * Math.PI) / N,
      from = -Math.PI / 2 - step,
      f = round([0, 0, 0], R, from),
      each = R * step,
      gaps: Gap[] = Array.from({ length: N }, (_, i) => ({
        u: each * (i + 0.5),
        v: 0,
        w: 0.86,
        h: 1.95,
        arch: 0.5,
        point: true,
        rim: 0.16,
        sill: 0,
      })),
      eyes = gaps.map(g => ({ u: g.u + (Math.abs(g.u - each) < each ? 0 : 0), v: 3.15 }))
    // ---- tower: a wall of nine flat pieces behind the stones
    for (let i = 0; i < N; i++) {
      const p = (k: number, z: number): V3 => {
          const a = from + step * k,
            r = R / Math.cos(0)
          return [Math.cos(a) * r, Math.sin(a) * r, z]
        },
        n = 4
      if (!fine) {
        m.face([p(i, -0.8), p(i + 1, -0.8), p(i + 1, 4.8), p(i, 4.8)], base)
        continue
      }
      // beside and above the niche the wall follows the round
      const g = gaps[i],
        a0 = (i * each) as number,
        strip = (u0: number, u1: number, v0: number, v1: number) => {
          for (let k = 0; k < n; k++) {
            const a = u0 + ((u1 - u0) * k) / n,
              b = u0 + ((u1 - u0) * (k + 1)) / n
            m.face([f.at(a, v0), f.at(b, v0), f.at(b, v1), f.at(a, v1)], base)
          }
        }
      strip(a0, g.u - g.w / 2, -0.8, 1.95)
      strip(g.u + g.w / 2, a0 + each, -0.8, 1.95)
      strip(a0, a0 + each, 1.95, 4.35)
      strip(g.u - g.w / 2, g.u + g.w / 2, -0.8, 0)
      const top = holeRing(f, g).slice(2).reverse()
      for (let k = 0; k + 1 < top.length; k++) {
        const [a, b] = [top[k], top[k + 1]]
        m.face([a, b, [b[0], b[1], 1.95], [a[0], a[1], 1.95]], base)
      }
      niche(m, f, g, 0.55, NICHE, NICHE, 0.02)
      rim(m, f, g, 0.07, LOOK.stones, i + 2)
      // a round blind window with a pale ring
      const e = eyes[i],
        c = (r: number, t: number, d: number) => f.at(e.u + Math.cos(t) * r, e.v + Math.sin(t) * r, d)
      for (let k = 0; k < 14; k++) {
        const t0 = (k / 14) * 6.2832,
          t1 = ((k + 1) / 14) * 6.2832
        m.paint(CREAM)
        m.face([c(0.27, t0, 0.075), c(0.42, t0, 0.075), c(0.42, t1, 0.075), c(0.27, t1, 0.075)])
        m.face([c(0.42, t0, 0.075), c(0.42, t0, 0), c(0.42, t1, 0), c(0.42, t1, 0.075)])
        m.face([c(0.27, t0, 0.02), c(0.27, t0, 0.075), c(0.27, t1, 0.075), c(0.27, t1, 0.02)])
      }
      m.face(
        Array.from({ length: 14 }, (_, k) => c(0.27, (k / 14) * 6.2832, 0.022)),
        { mat: 'plaster', tint: '#8f8268' },
      )
    }
    if (fine)
      rubble(m, f, { u0: 0, u1: each * N, v0: 0, v1: 4.3 }, LOOK, [
        ...clear(gaps),
        ...eyes.map(e => ({ u0: e.u - 0.4, u1: e.u + 0.4, v0: e.v - 0.3, v1: e.v + 0.3 })),
        ...eyes.map(e => ({ u0: e.u - 0.28, u1: e.u + 0.28, v0: e.v - 0.42, v1: e.v + 0.42 })),
      ])
    const S = fine ? 36 : 12
    lathe(
      m,
      [0, 0, 0],
      [
        [R + 0.03, 4.28],
        [R + 0.12, 4.3],
        [R + 0.12, 4.38],
        [R + 0.17, 4.42],
        [R + 0.17, 4.52],
        [R + 0.05, 4.56],
      ],
      S,
      CREAM,
    )
    lathe(
      m,
      [0, 0, 0],
      [
        [R + 0.05, 4.56],
        [R + 0.05, 5],
      ],
      S,
      ROUGH,
    )
    // ---- thatch: a cone with a slight bell curve, thick at the eaves
    lathe(
      m,
      [0, 0, 0],
      [
        [R - 0.1, 4.92],
        [R + 0.36, 4.7],
        [R + 0.47, 4.84],
      ],
      S,
      { mat: 'bark', tint: '#453d34' },
    )
    lathe(
      m,
      [0, 0, 0],
      [
        [R + 0.47, 4.84],
        [2.2, 5.86],
        [1.68, 6.98],
        [1.16, 8.02],
        [0.66, 8.86],
      ],
      S,
      THATCH,
    )
    if (fine) {
      // tufts of reed, so that the outline is not a clean cone
      const r = random(11),
        at = (z: number) => {
          const p: V2[] = [
            [R + 0.47, 4.84],
            [2.2, 5.86],
            [1.68, 6.98],
            [1.16, 8.02],
            [0.66, 8.86],
          ]
          for (let i = 0; i + 1 < p.length; i++)
            if (z <= p[i + 1][1]) return p[i][0] + ((p[i + 1][0] - p[i][0]) * (z - p[i][1])) / (p[i + 1][1] - p[i][1])
          return 0.66
        }
      for (let i = 0; i < 2600; i++) {
        const z = 4.8 + 3.9 * (1 - Math.sqrt(1 - r() * 0.97)),
          a = r.range(0, 6.2832),
          l = r.range(0.14, 0.34),
          w = r.range(0.03, 0.07) / Math.max(0.8, at(z)),
          k = r.range(0.015, 0.05),
          q = (t: number, h: number, d: number): V3 => [Math.cos(t) * (at(h) + d), Math.sin(t) * (at(h) + d), h]
        m.paint({ mat: 'bark', tint: r.pick(['#5f5548', '#70665a', '#524a3f', '#7b7062']) })
        m.face([
          q(a - w, Math.max(4.8, z), k),
          q(a + w, Math.max(4.8, z), k),
          q(a + w * 0.8, Math.min(8.8, z + l), 0.004),
          q(a - w * 0.8, Math.min(8.8, z + l), 0.004),
        ])
      }
    }
    lathe(
      m,
      [0, 0, 0],
      [
        [0.72, 8.76],
        [0.7, 8.9],
        [0.48, 9.06],
      ],
      fine ? 20 : 8,
      { mat: 'metal', tint: '#a3a7a8' },
    )
    box(m, [0, 0, 8.98], 0.86, 0.86, 0.78, 0.62, CAP)
    if (fine) box(m, [0, 0, 9.76], 0.92, 0.92, 0.05, 0.62, { mat: 'concrete', tint: '#5f5a55' }, true)
    // ---- console on the tower: the owl on it is left as a plain stone
    if (fine) {
      const u = each * 2.02
      f.block(m, u - 0.2, 2.62, u + 0.2, 2.9, 0, 0.42, LOOK.stones[3])
      f.block(m, u - 0.13, 2.42, u + 0.13, 2.62, 0, 0.28, LOOK.stones[4])
      f.block(m, u - 0.13, 2.9, u + 0.13, 3.55, 0.06, 0.32, { mat: 'stone', tint: '#94886f' })
    }

    // ---- the arcade: blocks of wall with arched niches, some closed by iron bars, and a broken upper edge
    const wing = (x0: number, x1: number, y0: number, z: number, front: Gap[], side: Gap[], sideOf: 'W' | 'E' | '', ragged: number) => {
      const y1 = 1.76,
        ring: V2[] = [
          [x0, y0],
          [x1, y0],
          [x1, y1],
          [x0, y1],
        ]
      for (let i = 0; i < 4; i++) {
        const a = ring[i],
          b = ring[(i + 1) % 4],
          L = Math.hypot(b[0] - a[0], b[1] - a[1]),
          g: Face = faceOf(a, b),
          list = i === 0 ? front : (i === 1 && sideOf === 'E') || (i === 3 && sideOf === 'W') ? side : []
        m.face([g.at(0, -0.9), g.at(L, -0.9), g.at(L, z), g.at(0, z)], base, fine ? list.map(o => holeRing(g, o)) : [])
        if (!fine) continue
        rubble(m, g, { u0: 0, u1: L, v0: -0.5, v1: z }, LOOK, clear(list))
        for (const o of list) {
          niche(m, g, o, 0.85, NICHE, { mat: 'plaster', tint: '#6b5f4e' }, 0.02)
          rim(m, g, o, 0.08, LOOK.stones, o.u + i)
          if (o.sill !== 0) continue
          for (let u = -o.w / 2 + 0.08; u < o.w / 2; u += 0.12)
            tube(m, [g.at(o.u + u, 0, -0.5), g.at(o.u + u, o.h - 0.05 - Math.abs(u) * 0.75, -0.5)], 0.011, 4, IRON)
          for (const v of [0.12, 1.2]) tube(m, [g.at(o.u - o.w / 2, v, -0.5), g.at(o.u + o.w / 2, v, -0.5)], 0.016, 4, IRON)
        }
      }
      m.face(
        ring.map(p => [p[0], p[1], z] as V3),
        { mat: 'sett-small', tint: '#5c553f' },
      )
      solid(out, x0, y0, x1, y1, -0.9, z)
      if (!fine) return
      const r = random(x0 * 9 + 4)
      for (let i = 0; i < 4; i++) {
        const a = ring[i],
          b = ring[(i + 1) % 4],
          L = Math.hypot(b[0] - a[0], b[1] - a[1]),
          t = Math.atan2(b[1] - a[1], b[0] - a[0])
        for (let u = 0.12; u < L - 0.1;) {
          const w = r.range(0.22, 0.46),
            h = r.range(0.05, 0.16) + (r.chance(0.25) ? ragged : 0)
          box(
            m,
            [a[0] + Math.cos(t) * (u + w / 2) - Math.sin(t) * 0.17, a[1] + Math.sin(t) * (u + w / 2) + Math.cos(t) * 0.17, z],
            w,
            0.36,
            h,
            t + r.range(-0.06, 0.06),
            r.pick(LOOK.stones),
          )
          u += w + 0.02
        }
      }
    }
    const arch = (u: number, w: number, h: number, barred: boolean): Gap => ({
      u,
      v: 0,
      w,
      h,
      arch: w * 0.62,
      point: true,
      rim: 0.2,
      sill: barred ? 0 : 1,
    })
    wing(-7.62, -5.1, -0.75, 2.75, [arch(1.3, 1.35, 2.15, true)], [arch(1.25, 1.1, 2, false)], 'W', 0.28)
    wing(-5.1, -1.9, 0.28, 2.42, [arch(0.72, 0.72, 1.85, false), arch(1.98, 0.72, 1.85, true)], [], '', 0.08)
    wing(1.9, 4, 0.28, 2.42, [arch(1.2, 0.78, 1.9, false)], [], '', 0.08)
    wing(4, 6.4, -0.62, 2.6, [arch(1.15, 0.85, 1.95, false)], [arch(1.2, 0.85, 1.9, true)], 'E', 0.12)

    // ---- terrace of small setts behind a low wall; three steps at its east end
    const edge: V2[] = [
        [-7.7, -2.5],
        [-5.4, -3.1],
        [-0.5, -3.55],
        [4.4, -3.5],
        [7.2, -3.1],
        [7.2, -1.7],
        [6.4, -0.6],
        [6.4, 0.4],
        [-7.7, 0.4],
      ],
      SETT: Paint = { mat: 'sett-small', tint: '#7a7162' }
    prism(m, edge, -0.9, 0.02, LEDGE, SETT)
    out.hit.face(edge.map(p => [p[0], p[1], 0.02] as V3))
    const low: [V2, V2, number][] = [
      [edge[0], edge[1], 0.16],
      [[-4.1, -3.22], edge[2], 0.2],
      [edge[2], edge[3], 0.22],
      [edge[3], edge[4], 0.22],
    ]
    for (const [a, b, h] of low) {
      const g = faceOf(a, b),
        L = Math.hypot(b[0] - a[0], b[1] - a[1])
      g.block(m, 0, -0.9, L, h - 0.1, -0.34, 0.02, LEDGE)
      if (fine) {
        rubble(
          m,
          g,
          { u0: 0, u1: L, v0: -0.7, v1: h - 0.1 },
          {
            ...LOOK,
            row: 0.2,
            len: 0.7,
            thick: [0.03, 0.06],
            stones: ['#6d624e', '#625846', '#786c56', '#5a5142'].map(t => ({ mat: 'stone', tint: t }) as Paint),
          },
        )
        for (let u = 0; u < L - 0.05; u += 0.8) g.block(m, u + 0.01, h - 0.1, Math.min(L, u + 0.79), h, -0.38, 0.08, LEDGE)
      } else g.block(m, 0, h - 0.1, L, h, -0.36, 0.06, LEDGE)
    }
    for (let i = 0; i < 3; i++) box(m, [7.35 + i * 0.36, -2.4, -0.62], 0.46, 1.5 + i * 0.16, 0.5 - i * 0.16, 0, LEDGE)
    // a ramp instead of three steps keeps feet from catching
    out.hit.face([
      [7.2, -3.1, 0.02],
      [8.5, -3.1, -0.5],
      [8.5, -1.7, -0.5],
      [7.2, -1.7, 0.02],
    ])
    const post = Array.from({ length: 12 }, (_, i): V2 => [Math.cos((i / 12) * 6.2832) * R, Math.sin((i / 12) * 6.2832) * R])
    prism(out.hit, post, -0.9, 4.9)
    return out
  },
})
