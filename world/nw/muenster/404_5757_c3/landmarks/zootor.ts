// The old zoo gate, built as an artificial ruin: two walls of rough stone that meet at a corner, an arch over the path in
// one and a smaller barred arch in the other. The survey does not know it; it was measured from the aerial picture and
// two photos. x runs along the wall over the path, z = 0 at the paving (60.75 m above sea level).
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, random, tube } from '../../../../../kit/shapes.ts'
import { clear, holeRing, niche, rim, rubble, solid, TAN, type Gap, type Look } from './mauerwerk.ts'

const LOOK: Look = {
    ...TAN,
    row: 0.36,
    len: 0.85,
    thick: [0.02, 0.14],
    stones: [...TAN.stones, { mat: 'stone', tint: '#6a6a45' }, { mat: 'stone', tint: '#5f5a40' }],
  },
  IRON: Paint = { mat: 'paint', tint: '#1f2325' },
  INNER: Paint = { mat: 'sett-small', tint: '#5e5340' }

/** A broken upper edge: height by length along the wall, in steps. */
const edge = (p: [number, number][]) => (u: number) => {
  for (let i = 0; i + 1 < p.length; i++)
    if (u <= p[i + 1][0]) return p[i][1] + ((p[i + 1][1] - p[i][1]) * (u - p[i][0])) / (p[i + 1][0] - p[i][0])
  return p[p.length - 1][1]
}

export default landmark({
  title: 'Tor des Alten Zoos',
  sources: [
    'place: aerial picture, Geobasis NRW',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Alter_Zoo,_Tor_--_2016_--_1563.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Alter_Zoo,_Tor_--_2016_--_1564.jpg',
    'photos by Dietmar Rabich, CC BY-SA 4.0',
  ],
  at: [29, 157.2],
  bearing: 154.5,
  z: 60.75,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      t = 0.42,
      wall = (o: V3, n: V3, along: V3, L: number, top: (u: number) => number, gaps: Gap[]) => {
        // both faces of a thick wall; u runs the other way on the back
        const f = new Face([o[0] + n[0] * t, o[1] + n[1] * t, 0], n, along),
          b = new Face([o[0] - n[0] * t + along[0] * L, o[1] - n[1] * t + along[1] * L, 0], [-n[0], -n[1], 0], [-along[0], -along[1], 0]),
          mirror = gaps.map(g => ({ ...g, u: L - g.u })),
          cuts = Array.from({ length: Math.round(L / 0.28) + 1 }, (_, i) => (L * i) / Math.round(L / 0.28))
        for (const [g, list, h] of [
          [f, gaps, top],
          [b, mirror, (u: number) => top(L - u)],
        ] as const) {
          m.face(
            [g.at(0, -1), g.at(L, -1), ...[...cuts].reverse().map(u => g.at(u, h(u)))],
            fine ? LOOK.joint : LOOK.far,
            list.map(q => holeRing(g, q)),
          )
          if (!fine) continue
          rubble(m, g, { u0: 0, u1: L, v0: -0.4, v1: 7.4 }, { ...LOOK, seed: g === f ? 3 : 7 }, clear([...list]), h)
          for (const q of list) rim(m, g, q, 0.09, LOOK.stones, q.u)
        }
        for (let i = 0; i + 1 < cuts.length; i++)
          m.face(
            [
              f.at(cuts[i], top(cuts[i])),
              f.at(cuts[i + 1], top(cuts[i + 1])),
              b.at(L - cuts[i + 1], top(cuts[i + 1])),
              b.at(L - cuts[i], top(cuts[i])),
            ],
            INNER,
          )
        m.face([b.at(L, -1), f.at(0, -1), f.at(0, top(0)), b.at(L, top(0))], INNER)
        m.face([f.at(L, -1), b.at(0, -1), b.at(0, top(L)), f.at(L, top(L))], INNER)
        for (const q of gaps) niche(m, f, q, 2 * t, INNER, false, 0)
        if (!fine) return f
        // rough stones along the broken edge and out of both ends
        const r = random(L * 3)
        for (let u = 0.1; u < L - 0.1; u += r.range(0.16, 0.34)) {
          const p = f.at(u, top(u) - 0.12, -t + r.range(-0.22, 0.22))
          box(m, p, r.range(0.2, 0.5), r.range(0.24, 0.6), r.range(0.14, 0.42), r.range(-0.7, 0.7), r.pick(LOOK.stones), true)
        }
        for (const e of [0, L])
          for (let v = 0; v < top(e) - 0.2; v += r.range(0.2, 0.34)) {
            const p = f.at(e + (e ? 1 : -1) * r.range(-0.12, 0.1), v, -t)
            box(
              m,
              p,
              r.range(0.3, 0.62),
              2 * t + r.range(-0.1, 0.12),
              r.range(0.18, 0.3),
              Math.atan2(along[1], along[0]) + r.range(-0.12, 0.12),
              r.pick(LOOK.stones),
              true,
            )
          }
        return f
      },
      bars = (o: V3, dir: number, w: number, h: number) => {
        // one iron leaf with pointed bars, hung at `o` and turned to `dir`
        const p = (x: number, z: number): V3 => [o[0] + Math.cos(dir) * x, o[1] + Math.sin(dir) * x, o[2] + z]
        const n = Math.round(w / 0.115)
        for (let i = 0; i <= n; i++)
          tube(
            m,
            [p((w * i) / n, 0.08), p((w * i) / n, h), p((w * i) / n, h + 0.16)],
            k => (k === 2 ? 0.003 : i === 0 || i === n ? 0.022 : 0.011),
            4,
            IRON,
          )
        for (const z of [0.12, 0.98, 1.1, h - 0.12]) tube(m, [p(0, z), p(w, z)], 0.017, 4, IRON)
        for (const s of [0, 1]) tube(m, [p(s ? w : 0, 0.12), p(s ? 0 : w, 0.98)], 0.01, 4, IRON)
      }
    // ---- over the path
    const main: Gap = { u: 4.4, v: 0, w: 3, h: 4.55, arch: 1.5, rim: 0.42, sill: 0 },
      door: Gap = { u: 7.35, v: 0, w: 0.86, h: 2.15, arch: 0, rim: 0.2, sill: 0 },
      A = edge([
        [0, 3.6],
        [0.35, 4.3],
        [0.7, 4.75],
        [1.7, 4.95],
        [1.9, 5.5],
        [2.25, 6.3],
        [2.5, 5.2],
        [3, 5.1],
        [3.6, 5.35],
        [4.6, 5.5],
        [5.4, 5.6],
        [6.2, 6.35],
        [6.9, 6.5],
        [7.3, 5.4],
        [7.9, 4.7],
        [8.5, 3.7],
        [9.1, 2.6],
      ])
    wall([0, 0, 0], [0, -1, 0], [1, 0, 0], 9.1, A, [main, door])
    // ---- the wall beside it, coming towards the park
    const low: Gap = { u: 3.6, v: 0.15, w: 2, h: 3.85, arch: 1, rim: 0.36, sill: 0 },
      B = edge([
        [0, 3.2],
        [0.4, 4.4],
        [1, 5.3],
        [1.7, 5.9],
        [2.3, 5.5],
        [3.2, 5.7],
        [4, 5.4],
        [4.6, 5.9],
        [5.3, 6.1],
      ])
    const side = wall([6.75, 0, 0], [-1, 0, 0], [0, -1, 0], 0.001 + 5.6, u => B(5.6 - u), [{ ...low, u: 5.6 - low.u }])
    void side
    if (fine) {
      bars([2.98, -0.1, 0], -Math.PI / 2 + 0.55, 1.4, 2.5)
      bars([5.82, -0.1, 0], -Math.PI / 2 - 0.1, 1.4, 2.5)
      bars([6.75, -1.02, 0.15], -Math.PI / 2, 1.95, 2.5)
      bars([6.95, 0.05, 0], 0, 0.8, 1.95)
      // the fixed grille in the head of the arch
      for (let x = -1.35; x < 1.4; x += 0.16)
        tube(
          m,
          [
            [4.4 + x, 0, 2.95 + 0.25 * (1 - (x / 1.5) ** 2)],
            [4.4 + x, 0, 3.05 + Math.sqrt(Math.max(0, 2.25 - x * x)) - 0.03],
          ],
          0.011,
          4,
          IRON,
        )
      tube(
        m,
        Array.from({ length: 9 }, (_, i): V3 => [2.9 + 0.375 * i, 0, 2.95 + 0.25 * (1 - ((0.375 * i - 1.5) / 1.5) ** 2)]),
        0.02,
        4,
        IRON,
      )
    }
    solid(out, 0, -t, 2.9, t, -1, 4)
    solid(out, 5.9, -t, 9.1, t, -1, 4)
    solid(out, 6.33, -5.6, 7.17, -t, -1, 4)
    return out
  },
})
