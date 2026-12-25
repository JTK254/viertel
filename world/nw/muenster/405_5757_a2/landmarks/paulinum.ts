// Gymnasium Paulinum: the long, bent school at Am Stadtgraben, three storeys of dark brick under a low tile roof.
//
// The survey has it as one flat block. Its outline is good, its roof is not: the official surface model shows a ridge
// 6.15 m behind the yard front at 70.8 m, eaves at 68.2 m, and a taller wing across the north end with its ridge at 75 m.
// Openings were measured in a photo whose camera was solved from four corners of the head (12 px off at 1400 px wide):
// storeys 3.5 m apart, four glazed axes between u 7.3 and 21.8 of the street side of the head, windows in pairs beyond.
// ASSUMED: the openings to the yard and those of the north wing beyond its glazed gable. No free photo shows them.
import { holeOf, stoneWindow, wall, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, tube } from '../../../../../kit/shapes.ts'

const OX = 40,
  OY = 205,
  GROUND = 56.6
const BRICK: Paint = { mat: 'brick-fine', tint: '#6e4238' },
  FRAME: Paint = { mat: 'concrete', tint: '#b9b3a2' },
  TILE: Paint = { mat: 'roof-tile', tint: '#a85a3b' },
  TILE_NORTH: Paint = { mat: 'roof-tile', tint: '#a65c3e' },
  VERGE: Paint = { mat: 'paint', tint: '#dcdad2' },
  SOFFIT: Paint = { mat: 'plaster', tint: '#cfcabd' },
  ZINC: Paint = { mat: 'metal', tint: '#83888a' },
  FELT: Paint = { mat: 'roof-flat', tint: '#6d6c66' },
  LETTERS = '#2b2c2b'
const RIDGE = 14.2,
  SLOPE = 0.42,
  HALF = 6.15,
  OVER = 0.38
const at = (l: number[][]): V2[] => l.map(([x, y]) => [x - OX, y - OY])

/** The yard side from the south corner northwards, on the outer face of the piers. */
const YARD = at([
    [48.97, 185.75],
    [38.86, 201.25],
    [36.41, 205],
    [28.02, 217.87],
    [21.3, 228.99],
    [20.2, 231.9],
    [16.97, 239.57],
    [14.93, 247.07],
    [13.23, 257.26],
    [10.56, 275.6],
  ]),
  /** The street side: first the head, which stands 2.8 m further out, then the bend. */
  HEAD = at([
    [60.38, 193.18],
    [47.81, 212.46],
  ]),
  STREET = at([
    [45.49, 210.95],
    [34.72, 227.46],
    [32.35, 231.36],
    [30.09, 235.82],
    [28.18, 240.45],
    [26.64, 245.2],
    [25.42, 250.05],
    [24.6, 254.54],
    [21.29, 277.16],
  ])
const dist = (a: V2, b: V2) => Math.hypot(b[0] - a[0], b[1] - a[1]),
  mix = (a: V2, b: V2, t: number): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
/** Nearest point of a line to p, with its distance along the line. */
function nearest(line: V2[], p: V2): { q: V2; s: number } {
  let best = { q: line[0], s: 0 },
    d = 1e9,
    s = 0
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]],
      l = dist(a, b),
      t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (l * l))),
      q = mix(a, b, t)
    if (dist(p, q) < d) {
      d = dist(p, q)
      best = { q, s: s + t * l }
    }
    s += l
  }
  return best
}
type Station = { s: number; w: V2; e: V2 }
/** Cross-sections through the building, one at every corner of either side. */
function stations(west: V2[], east: V2[]): Station[] {
  const l: Station[] = []
  for (const e of east) {
    const n = nearest(west, e)
    l.push({ s: n.s, w: n.q, e })
  }
  for (const w of west) {
    const n = nearest(east, w),
      s = nearest(west, w).s
    if (n.s > 0.05 && n.s < east.slice(1).reduce((k, p, i) => k + dist(east[i], p), 0) - 0.05) l.push({ s, w, e: n.q })
  }
  return l.sort((a, b) => a.s - b.s).filter((v, i, a) => !i || v.s - a[i - 1].s > 0.12)
}
const tri = (m: Mesh, a: V3, b: V3, c: V3) => m.face([a, b, c])
/** Four corners that need not lie in one plane. */
const quad = (m: Mesh, a: V3, b: V3, c: V3, d: V3) => {
  tri(m, a, b, c)
  tri(m, a, c, d)
}
/** Low tile roof over the stations: ridge at a fixed distance from the yard side, both slopes equally steep. */
function roof(out: Part, l: Station[], fine: boolean) {
  const m = out.m,
    cut = l.map(({ w, e }) => {
      const W = dist(w, e),
        u: V2 = [(e[0] - w[0]) / W, (e[1] - w[1]) / W],
        p = (d: number, z: number): V3 => [w[0] + u[0] * d, w[1] + u[1] * d, z],
        lowE = RIDGE - SLOPE * (W - HALF + OVER)
      return {
        a: p(-OVER, RIDGE - SLOPE * (HALF + OVER)),
        r: p(HALF, RIDGE),
        b: p(W + OVER, lowE),
        wa: p(0.02, RIDGE - SLOPE * HALF),
        wb: p(W - 0.02, RIDGE - SLOPE * (W - HALF)),
      }
    }),
    down = (p: V3, d: number): V3 => [p[0], p[1], p[2] - d]
  for (let i = 0; i + 1 < cut.length; i++) {
    const [p, q] = [cut[i], cut[i + 1]]
    m.paint(TILE)
    quad(m, q.a, p.a, p.r, q.r)
    quad(m, p.b, q.b, q.r, p.r)
    m.paint(SOFFIT)
    quad(m, down(p.a, 0.16), down(q.a, 0.16), down(q.wa, 0.16), down(p.wa, 0.16))
    quad(m, down(q.b, 0.16), down(p.b, 0.16), down(p.wb, 0.16), down(q.wb, 0.16))
    m.paint(ZINC)
    quad(m, down(q.a, 0.16), down(p.a, 0.16), p.a, q.a)
    quad(m, down(p.b, 0.16), down(q.b, 0.16), q.b, p.b)
  }
  if (!fine) return
  for (const k of ['a', 'b'] as const) {
    const o = k === 'a' ? -0.07 : 0.07
    tube(
      m,
      cut.map((c, i) => {
        const d = l[i],
          W = dist(d.w, d.e)
        return [c[k][0] + ((d.e[0] - d.w[0]) / W) * o, c[k][1] + ((d.e[1] - d.w[1]) / W) * o, c[k][2] - 0.07] as V3
      }),
      0.075,
      6,
      ZINC,
    )
  }
  tube(
    m,
    cut.map(c => [c.r[0], c.r[1], c.r[2] + 0.02] as V3),
    0.1,
    6,
    TILE,
  )
}
/** Low concrete-framed window of the street side and big classroom window of the yard. */
const WHITE = '#eceae3'

export default landmark({
  title: 'Gymnasium Paulinum',
  sources: [
    'Geobasis NRW: building outlines, surface model and aerial picture (dl-de/zero-2-0)',
    'https://commons.wikimedia.org/wiki/File:Muenster_Paulinum_4608.jpg',
    'https://commons.wikimedia.org/wiki/File:Muenster_Paulinum_4614.jpg',
    'KartaView, sequences 4444841 and 4445897 (28 January 2022)',
  ],
  at: [OX, OY],
  bearing: 180,
  z: GROUND,
  build({ fine }) {
    const out = new Part(),
      m = out.m
    const pane = (
      w: number,
      h: number,
      sashes: number,
      transom: number,
      o: { e?: number; frame?: string; fw?: number; deep?: number; room?: 'office' | 'hall' | 'dark'; bars?: [number, number] } = {},
    ) =>
      stoneWindow(
        {
          w,
          h,
          sashes,
          transom,
          bars: o.bars ?? [1, 1],
          frame: o.frame ?? WHITE,
          fw: o.fw ?? 0.07,
          deep: o.deep ?? 0.16,
          arch: 0,
          surround: o.e ?? 0.11,
          proud: 0.03,
          trim: FRAME,
          room: o.room ?? 'office',
        },
        fine,
      )
    const small = pane(1.5, 1.42, 2, 0),
      smallG = pane(1.5, 1.25, 2, 0),
      gable3 = pane(1.95, 2.35, 3, 0.26, { e: 0.05 }),
      gable2 = pane(1.95, 2.25, 3, 0.26, { e: 0.05 }),
      gable1 = pane(1.62, 1.75, 1, 0, { e: 0.05, fw: 0.09 }),
      gableS = pane(1.05, 1.2, 1, 0, { e: 0.05 }),
      yard = pane(4.3, 2.2, 4, 0.26, { e: 0.06 }),
      yardS = pane(1.85, 2.2, 2, 0.26, { e: 0.06 }),
      door = pane(1.95, 3.15, 2, 0.62, { e: 0.24, frame: '#e4e2da', fw: 0.1, deep: 0.55, room: 'hall' })
    const open = (u: number, v: number, part: Part, w: number, h: number): Opening => ({ u, v, part, ring: holeOf(w, h) })
    const FLOORS = [
      [2.95, 1.25, smallG],
      [6.32, 1.42, small],
      [9.72, 1.42, small],
    ] as const

    // ——— The head: gable to the south, glazed stair hall to the street
    const S0 = YARD[0],
      A = HEAD[0],
      B = HEAD[1],
      top = (W: number) => RIDGE - SLOPE * (W - HALF)
    {
      const W = dist(S0, A),
        f = new Face([S0[0], S0[1], 0], [(A[1] - S0[1]) / W, -(A[0] - S0[0]) / W, 0]),
        list: Opening[] = []
      if (fine) {
        for (const u of [2.75, 5.53, 8.32]) list.push(open(u, 8.92, gable3, 1.95, 2.35), open(u, 5.42, gable2, 1.95, 2.25))
        list.push(open(11.4, 9.3, gableS, 1.05, 1.2), open(11.4, 5.95, gableS, 1.05, 1.2))
        for (const u of [2.35, 4.62, 6.8, 9.02]) list.push(open(u, 2.3, gable1, 1.62, 1.75))
        list.push(open(11.5, 0.75, door, 1.95, 3.15))
      }
      m.face(
        [f.at(0, -1), f.at(W, -1), f.at(W, top(W) - 0.1), f.at(HALF, RIDGE - 0.1), f.at(0, RIDGE - SLOPE * HALF - 0.1)],
        BRICK,
        list.map(h => h.ring(f, h.u, h.v)),
      )
      for (const h of list) out.on(f, h.part, h.u, h.v)
      // white boards along the slopes
      for (const [u0, z0, u1, z1] of [
        [-OVER, RIDGE - SLOPE * (HALF + OVER), HALF, RIDGE],
        [HALF, RIDGE, W + OVER, top(W) - SLOPE * OVER],
      ]) {
        m.paint(VERGE)
        const p = (u: number, z: number, d: number) => f.at(u, z, d)
        m.face([p(u0, z0 - 0.3, 0.24), p(u1, z1 - 0.3, 0.24), p(u1, z1 + 0.03, 0.24), p(u0, z0 + 0.03, 0.24)])
        m.face([p(u0, z0 - 0.3, 0), p(u1, z1 - 0.3, 0), p(u1, z1 - 0.3, 0.24), p(u0, z0 - 0.3, 0.24)])
        m.face([p(u0, z0 + 0.03, 0.24), p(u1, z1 + 0.03, 0.24), p(u1, z1 + 0.03, -0.02), p(u0, z0 + 0.03, -0.02)], TILE)
      }
      if (fine) {
        // steps to the side door, 0.75 m up
        f.block(m, 10.3, -0.3, 12.7, 0.75, 0, 1.3, FRAME)
        for (let i = 0; i < 4; i++) f.block(m, 10.3, -0.3, 12.7, 0.6 - i * 0.15, 1.3 + i * 0.32, 1.62 + i * 0.32, FRAME)
        out.hit.face([f.at(10.3, 0, 2.7), f.at(12.7, 0, 2.7), f.at(12.7, 0.75, 1.3), f.at(10.3, 0.75, 1.3)])
        out.hit.face([f.at(10.3, 0.75, 1.3), f.at(12.7, 0.75, 1.3), f.at(12.7, 0.75, 0), f.at(10.3, 0.75, 0)])
        tube(m, [f.at(W - 0.15, -0.3, 0.1), f.at(W - 0.15, top(W) - 0.3, 0.1)], 0.055, 6, ZINC)
      }
    }
    {
      const L = dist(A, B),
        z = top(dist(S0, A)),
        f = new Face([A[0], A[1], 0], [(B[1] - A[1]) / L, -(B[0] - A[0]) / L, 0]),
        // four axes, three rows, all in one concrete frame
        axes = [
          [7.52, 10.3],
          [11.35, 14.1],
          [15.2, 17.8],
          [18.96, 21.32],
        ],
        rows = [
          [1.45, 4.3],
          [4.72, 7.85],
          [8.42, 10.32],
        ],
        [u0, u1, v0, v1] = [7.25, 21.78, 1.1, 10.55]
      m.face(
        [f.at(0, -1), f.at(L, -1), f.at(L, z), f.at(0, z)],
        BRICK,
        fine ? [[f.at(u0, v0), f.at(u1, v0), f.at(u1, v1), f.at(u0, v1)]] : [],
      )
      if (fine) {
        const holes = axes.flatMap(([a, b]) =>
          rows.map(([c, d]) => [f.at(a, c, 0.05), f.at(b, c, 0.05), f.at(b, d, 0.05), f.at(a, d, 0.05)] as V3[]),
        )
        m.face([f.at(u0, v0, 0.05), f.at(u1, v0, 0.05), f.at(u1, v1, 0.05), f.at(u0, v1, 0.05)], FRAME, holes)
        for (const [a, b, c, d] of [
          [u0, v0, u1, v0],
          [u1, v0, u1, v1],
          [u1, v1, u0, v1],
          [u0, v1, u0, v0],
        ])
          m.face([f.at(a, b, 0), f.at(c, d, 0), f.at(c, d, 0.05), f.at(a, b, 0.05)])
        axes.forEach(([a, b], i) =>
          rows.forEach(([c, d], k) => {
            const g = -0.2
            m.paint(FRAME)
            m.face([f.at(a, c, 0.05), f.at(a, c, g), f.at(b, c, g), f.at(b, c, 0.05)].reverse())
            m.face([f.at(a, d, g), f.at(a, d, 0.05), f.at(b, d, 0.05), f.at(b, d, g)].reverse())
            m.face([f.at(a, c, g), f.at(a, c, 0.05), f.at(a, d, 0.05), f.at(a, d, g)].reverse())
            m.face([f.at(b, c, 0.05), f.at(b, c, g), f.at(b, d, g), f.at(b, d, 0.05)].reverse())
            // a broad pane, a narrow one beside it, a low one across the foot
            const w = 0.42,
              look = {
                w: b - a,
                h: d - c,
                sill: 0,
                sashes: 1,
                transom: 0,
                bars: [1, 1] as [number, number],
                frame: WHITE,
                fw: 0.075,
                deep: 0.2,
                arch: 0,
                room: 'hall' as const,
              },
              foot = k === 2 ? 0 : 0.42
            out.panes.add(f, a, c + foot, b - w, d, g, look, 0.2 + i * 0.13 + k * 0.21)
            out.panes.add(f, b - w, c + foot, b, d, g, look, 0.4 + i * 0.17 + k * 0.11)
            if (foot) out.panes.add(f, a, c, b, c + foot, g, look, 0.6 + i * 0.07)
          }),
        )
        // the bracket stays empty: the bronze figure on it is left out, its sculptor is not known here
        f.block(m, 2.75, 2.55, 3.95, 3.5, 0, 0.62, FRAME)
        out.signs.push({
          text: 'GYMNASIUM PAULINUM',
          at: f.at(5.75, 3.35, 0.05),
          bearing: (Math.atan2(f.n[0], f.n[1]) * 180) / Math.PI,
          w: 2.5,
          h: 0.24,
          kind: 'letters',
          fg: LETTERS,
        })
      } else for (const [a, b] of axes) f.panel(m, a - 0.3, v0, b + 0.3, v1, 0.04, { mat: 'concrete', tint: '#7d8385' })
      // the short wall where the head steps back to the bend, and the wall above the lower roof
      const C = STREET[0],
        l = dist(B, C),
        g = new Face([B[0], B[1], 0], [(C[1] - B[1]) / l, -(C[0] - B[0]) / l, 0])
      m.face([g.at(0, -1), g.at(l, -1), g.at(l, z + SLOPE * l), g.at(0, z)], BRICK)
    }

    // ——— The bend: pairs of windows to the street, piers and wide windows to the yard
    let s = 0
    const lens = STREET.slice(1).map((p, i) => dist(STREET[i], p)),
      total = lens.reduce((a, b) => a + b, 0),
      centres: number[] = []
    // measured: 6.75, 11.6, 14.25, 18.9 m from the corner. The rhythm goes on round the bend
    for (let p = 4.12; p < total - 1.5; p += 7.48) centres.push(p, p + 2.63)
    for (let i = 0; i + 1 < STREET.length; i++) {
      const [a, b] = [STREET[i], STREET[i + 1]],
        list: Opening[] = []
      for (const c of centres) {
        let u = c - s
        if (u < -0.001 || u >= lens[i]) continue
        u = Math.max(1.0, Math.min(lens[i] - 1.0, u)) // on a short piece the window moves a little rather than round the corner
        for (const [v, h, part] of FLOORS) list.push(open(u, v, part, 1.5, h))
      }
      const f = wall(out, a, b, -1, RIDGE - SLOPE * HALF - 0.05, BRICK, list, fine)
      if (fine && i % 3 === 0 && i) tube(m, [f.at(0.08, -0.3, 0.09), f.at(0.08, RIDGE - SLOPE * HALF - 0.3, 0.09)], 0.05, 6, ZINC)
      s += lens[i]
    }
    // Yard: the wall lies 0.33 m behind the piers. Two widths of bay take turns, 4.84 and 2.32 m, and the piers sit on the bends
    for (let i = 0; i + 1 < YARD.length; i++) {
      const [b, a] = [YARD[i], YARD[i + 1]], // outside is on the right when walking south
        l = dist(a, b),
        list: Opening[] = [],
        piers: number[] = [],
        wide: boolean[] = []
      if (l < 4) wide.push(false)
      else {
        const pairs = Math.max(1, Math.round((l * 2) / 7.78)) // half pairs
        for (let k = 0; k < pairs; k++) wide.push(k % 2 === i % 2)
      }
      const sum = wide.reduce((k, w) => k + (w ? 4.84 : 2.32) + 0.31, 0),
        scale = l / sum
      let u = 0
      for (const w of wide) {
        const bay = ((w ? 4.84 : 2.32) + 0.31) * scale,
          clear = bay - 0.31,
          part = clear > 4.55 ? yard : clear > 2.1 ? yardS : null,
          width = part === yard ? 4.3 : 1.85
        piers.push(u)
        if (part && !(i === 5)) for (const v of [1.75, 5.35, 8.85]) list.push(open(u + bay / 2, v, part, width, 2.2))
        u += bay
      }
      const f = wall(out, a, b, -1, RIDGE - SLOPE * HALF - 0.05, BRICK, list, fine)
      if (fine) for (const q of piers.slice(1)) f.block(m, q - 0.155, -0.4, q + 0.155, RIDGE - SLOPE * HALF - 0.05, 0, 0.3, BRICK)
    }
    const N = nearest(YARD, B)
    const cutAt = (line: V2[], q: V2, s: number, head: boolean): V2[] => {
      let k = 0
      const r: V2[] = head ? [] : [q]
      line.forEach((p, i) => {
        if (i) k += dist(line[i - 1], p)
        if (head ? k < s - 0.01 : k > s + 0.01) r.push(p)
      })
      if (head) r.push(q)
      return r
    }
    roof(out, stations(cutAt(YARD, N.q, N.s, true), HEAD), fine)
    roof(out, stations(cutAt(YARD, N.q, N.s, false), STREET), fine)

    // ——— The north wing: four storeys, its ridge 4 m higher, a glazed gable to the street
    const R0: V2 = at([[21.32, 283.65]])[0],
      SE = at([[22.26, 277.29]])[0],
      ax: V2 = [-0.98968, -0.14327], // westwards along the wing
      up: V2 = [-0.14327, 0.98968], // northwards across it
      P = (along: number, across: number): V2 => [SE[0] + ax[0] * along + up[0] * across, SE[1] + ax[1] * along + up[1] * across],
      LEN = 65.6,
      RN = 18.4,
      K = 0.435,
      zS = RN - K * 6.5,
      F = (a: V2, b: V2) => {
        const l = dist(a, b)
        return [new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0]), l] as const
      }
    void R0
    const zN = (d: number) => RN - K * (d - 6.5)
    // plan of the north side: full depth at both ends, 11 m in between, a low flat annex in the gap
    const plan: [V2, V2, number, number][] = [
      [P(LEN, 0), P(0, 0), zS, zS],
      [P(0, 16.05), P(10.2, 16.05), zN(16.05), zN(16.05)],
      [P(10.2, 16.05), P(10.2, 11), zN(16.05), zN(11)],
      [P(10.2, 11), P(51.5, 11), zN(11), zN(11)],
      [P(51.5, 11), P(51.5, 16.05), zN(11), zN(16.05)],
      [P(51.5, 16.05), P(LEN, 16.05), zN(16.05), zN(16.05)],
    ]
    const wingW = pane(1.95, 2.0, 2, 0.26, { e: 0.06 })
    plan.forEach(([a, b, z0, z1], i) => {
      const [f, l] = F(a, b),
        list: Opening[] = []
      if (fine && l > 6)
        for (let u = 1.9; u < l - 1.5; u += 2.72) {
          if (!i && u > LEN - 13.6) continue // the bend leans against this part up to the third storey
          for (const v of i === 3 ? [5.4, 8.9, 12.2] : [1.8, 5.3, 8.8, 12.2]) if (v + 2.2 < z0) list.push(open(u, v, wingW, 1.95, 2))
        }
      m.face(
        [f.at(0, -1), f.at(l, -1), f.at(l, z1), f.at(0, z0)],
        BRICK,
        list.map(h => h.ring(f, h.u, h.v)),
      )
      for (const h of list) out.on(f, h.part, h.u, h.v)
    })
    for (const west of [false, true]) {
      const [f, l] = west ? F(P(LEN, 16.05), P(LEN, 0)) : F(P(0, 0), P(0, 16.05)),
        r = west ? l - 6.5 : 6.5,
        glass = !west && fine
      // the glazed strip ends in the gable's own slope
      const gu0 = 4.2,
        gu1 = 9.3,
        zu = (u: number) => (u < 6.5 ? RN - K * (6.5 - u) : RN - K * (u - 6.5)) - 0.75,
        strip = [f.at(gu0, 0.2), f.at(gu1, 0.2), f.at(gu1, zu(gu1)), f.at(6.5, zu(6.5)), f.at(gu0, zu(gu0))]
      m.face(
        [f.at(0, -1), f.at(l, -1), f.at(l, west ? zS : zN(16.05)), f.at(r, RN), f.at(0, west ? zN(16.05) : zS)],
        BRICK,
        glass ? [strip] : [],
      )
      if (glass) {
        const look = {
          w: 1,
          h: 1,
          sill: 0,
          sashes: 1,
          transom: 0,
          bars: [1, 1] as [number, number],
          frame: '#8fa0a6',
          fw: 0.06,
          deep: 0.1,
          arch: 0,
          room: 'hall' as const,
        }
        const us = [gu0, 5.35, 6.5, 7.9, gu1]
        for (let i = 0; i < 4; i++) {
          const low = Math.min(zu(us[i]), zu(us[i + 1]))
          for (let v = 0.2; v < low - 0.4; v += 1.72)
            out.panes.add(f, us[i], v, us[i + 1], Math.min(low, v + 1.72), -0.12, look, (i * 5 + v) % 1)
          // the slanted heads are blank metal
          m.face(
            [
              f.at(us[i], low, -0.12),
              f.at(us[i + 1], low, -0.12),
              f.at(us[i + 1], zu(us[i + 1]) + 0.01, -0.12),
              f.at(us[i], zu(us[i]) + 0.01, -0.12),
            ].filter(
              (p, k, a) =>
                Math.hypot(p[0] - a[(k + 1) % a.length][0], p[1] - a[(k + 1) % a.length][1], p[2] - a[(k + 1) % a.length][2]) > 0.02,
            ),
            { mat: 'metal', tint: '#8fa0a6' },
          )
        }
        for (const u of us) f.block(m, u - 0.05, 0.2, u + 0.05, zu(u), -0.12, 0.03, { mat: 'metal', tint: '#b9c0c0' })
        for (const [k, v] of [
          [12.6, 1.8],
          [12.6, 5.3],
          [12.6, 8.8],
        ])
          out.on(f, gableS, k, v)
      }
      for (const [u0, z0, u1, z1] of west
        ? [
            [-0.3, zN(16.35), r, RN],
            [r, RN, l + 0.3, zS - 0.13],
          ]
        : [
            [-0.3, zS - 0.13, r, RN],
            [r, RN, l + 0.3, zN(16.35)],
          ]) {
        m.face([f.at(u0, z0 - 0.28, 0.2), f.at(u1, z1 - 0.28, 0.2), f.at(u1, z1 + 0.03, 0.2), f.at(u0, z0 + 0.03, 0.2)], VERGE)
        m.face([f.at(u0, z0 - 0.28, 0), f.at(u1, z1 - 0.28, 0), f.at(u1, z1 - 0.28, 0.2), f.at(u0, z0 - 0.28, 0.2)])
      }
    }
    const V = (al: number, ac: number, z: number): V3 => [...P(al, ac), z]
    m.paint(TILE_NORTH)
    m.face([V(LEN + 0.2, -0.35, zS - K * 0.35), V(-0.2, -0.35, zS - K * 0.35), V(-0.2, 6.5, RN), V(LEN + 0.2, 6.5, RN)])
    for (const [a, b, d] of [
      [-0.2, 10.2, 16.05],
      [10.2, 51.5, 11],
      [51.5, LEN + 0.2, 16.05],
    ]) {
      m.face([V(a, d + 0.35, zN(d + 0.35)), V(b, d + 0.35, zN(d + 0.35)), V(b, 6.5, RN), V(a, 6.5, RN)], {
        mat: 'roof-tile',
        tint: '#8c5140',
      })
      m.face(
        [
          V(b, d + 0.35, zN(d + 0.35) - 0.16),
          V(a, d + 0.35, zN(d + 0.35) - 0.16),
          V(a, d - 0.02, zN(d) - 0.16),
          V(b, d - 0.02, zN(d) - 0.16),
        ],
        SOFFIT,
      )
      m.face(
        [
          V(b, d + 0.35, zN(d + 0.35)),
          V(a, d + 0.35, zN(d + 0.35)),
          V(a, d + 0.35, zN(d + 0.35) - 0.16),
          V(b, d + 0.35, zN(d + 0.35) - 0.16),
        ],
        ZINC,
      )
    }
    m.face(
      [
        V(-0.2, -0.35, zS - K * 0.35 - 0.16),
        V(LEN + 0.2, -0.35, zS - K * 0.35 - 0.16),
        V(LEN + 0.2, 0.02, zS - 0.16),
        V(-0.2, 0.02, zS - 0.16),
      ].reverse(),
      SOFFIT,
    )
    m.face(
      [
        V(LEN + 0.2, -0.35, zS - K * 0.35 - 0.16),
        V(-0.2, -0.35, zS - K * 0.35 - 0.16),
        V(-0.2, -0.35, zS - K * 0.35),
        V(LEN + 0.2, -0.35, zS - K * 0.35),
      ],
      ZINC,
    )
    // flat annexes: one in the gap to the north, one at the gym to the south-west
    const flat = (r: V2[], z: number) => {
      r.forEach((a, i) => {
        const [f, l] = F(a, r[(i + 1) % r.length])
        f.panel(m, 0, -1.4, l, z, 0, BRICK)
      })
      m.face(
        r.map(q => [q[0], q[1], z] as V3),
        FELT,
      )
    }
    flat([P(10.2, 11), P(10.2, 15.2), P(51.5, 15.2), P(51.5, 11)], 4.75)
    flat([P(52, 0), P(63.6, 0), P(63.6, -8.6), P(52, -8.6)], 6.6)

    // ——— What you bump into
    const solid = (r: V2[], z: number) => {
      r.forEach((a, i) => {
        const [f, l] = F(a, r[(i + 1) % r.length])
        f.panel(out.hit, 0, -1, l, z, 0)
      })
      out.hit.face(r.map(q => [q[0], q[1], z] as V3))
    }
    solid([S0, A, B, N.q], 11)
    const w = stations(cutAt(YARD, N.q, N.s, false), STREET)
    for (let i = 0; i + 1 < w.length; i++) solid([w[i].w, w[i].e, w[i + 1].e, w[i + 1].w], 11)
    solid([P(LEN, 0), P(0, 0), P(0, 16.05), P(LEN, 16.05)], 15)
    void box
    return out
  },
})
