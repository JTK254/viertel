// What all wings of Aegidiimarkt share: columns in front of recessed shops, one to three ribbons of
// windows between tiled bands, and a closed attic with slots, balconies and terraces cut into it.
import { lump } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'
import type { WindowLook } from '../../../../../kit/types.ts'

export const DATUM = 56.17,
  up = (z: number) => z - DATUM
export const tile: Paint = { mat: 'paving', tint: '#a58575', uv: 2.4 }
export const tileDark: Paint = { mat: 'paving', tint: '#8c7062', uv: 2.4 }
export const roofing: Paint = { mat: 'roof-flat', tint: '#a3a698' }
export const gravel: Paint = { mat: 'roof-flat', tint: '#7e7d78' }
export const soffit: Paint = { mat: 'metal', tint: '#6b564c' }
export const frame: Paint = { mat: 'metal', tint: '#2c2725' }
export const yellow: Paint = { mat: 'paint', tint: '#d39a18' }
export const steel: Paint = { mat: 'metal', tint: '#59605f' }
export const glass: Paint = { mat: 'plain', tint: '#b9c6c4' }
// Upper edges and undersides of the bands, metres above sea level.
export const FLOOR = 55.6,
  TOP = 73.05
const LEVELS: V2[] = [
    [62.3, 63.42],
    [65.72, 66.78],
    [68.95, 70.05],
  ],
  CLOSED = [65.72, 68.85, 72.2],
  MID: V2 = [59.0, 59.95]

export const look = (w: number, h: number, room: WindowLook['room'], sashes: number, transom = 0): WindowLook => ({
  w,
  h,
  sill: 0,
  sashes,
  transom,
  bars: [1, 1],
  frame: '#2c2725',
  fw: 0.055,
  deep: 0,
  arch: 0,
  room,
})
export type Cut = {
  u: number
  w: number
  z0: number
  z1: number
  pit?: number
  /** A roofed balcony this deep. */ loggia?: number
  /** Pier in the middle, columns at both ends, white flower boxes on the rail. */ piers?: boolean
}
export type Side = {
  /** How far the shops stand back. */ ground?: number
  mid?: boolean
  cuts?: Cut[]
  blind?: boolean
  /** Tiles instead of the upper ribbons, with single windows cut in. */ closed?: boolean
}

/** A public way through the ground floor, along the line from `a` to `b` in the outer walls. */
export type Way = { a: V2; b: V2; half: number }

/** Moves every side of a closed outline inwards by its own distance. */
export function inset(ring: V2[], by: (i: number) => number): V2[] {
  const line = ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      t: V2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      d = by(i)
    return { p: [a[0] - t[1] * d, a[1] + t[0] * d] as V2, t }
  })
  return line.map(({ p, t }, i) => {
    const o = line[(i + line.length - 1) % line.length],
      c = o.t[0] * t[1] - o.t[1] * t[0]
    if (Math.abs(c) < 0.05) return p
    const k = ((p[0] - o.p[0]) * t[1] - (p[1] - o.p[1]) * t[0]) / c
    return [o.p[0] + o.t[0] * k, o.p[1] + o.t[1] * k]
  })
}
export const sideOf = (ring: V2[], i: number) => {
  const a = ring[i],
    b = ring[(i + 1) % ring.length],
    l = Math.hypot(b[0] - a[0], b[1] - a[1])
  return { f: new Face([a[0], a[1], 0], [(b[1] - a[1]) / l, (a[0] - b[0]) / l, 0]), l, t: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as V2 }
}

const trunk: Paint = { mat: 'metal', tint: '#2f2b29' },
  bloom: Paint = { mat: 'paint', tint: '#b3160f' }

export function market(out: Part, fine: boolean, seed: string) {
  const m = out.m,
    rnd = random(seed)
  const columns = new Map<string, Part>()
  const columnOf = (floor: number, attic: number) => {
    const key = `${floor}|${attic}`,
      had = columns.get(key)
    if (had) return had
    const part = new Part()
    lathe(
      part.m,
      [0, 0, up(floor)],
      [
        [0.41, 0],
        [0.41, attic - floor + 0.1],
      ],
      fine ? 18 : 6,
      tile,
    )
    box(part.hit, [0, 0, up(floor)], 0.62, 0.62, LEVELS[0][0] - floor)
    columns.set(key, part)
    return part
  }
  const stub = new Part()
  lathe(
    stub.m,
    [0, 0, 0],
    [
      [0.36, 0],
      [0.36, 1],
    ],
    14,
    tile,
  )

  /** One wing, from the shops to the coping. */
  function wing(ring: V2[], top: number, sides: Side[], cover: Paint, ribbons: 1 | 2 | 3 = 2, floor = FLOOR, ways: Way[] = []) {
    const lines = ways.map(({ a, b, half }) => {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1])
        return { a, l, half, d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as V2, ends: [[], []] as [number[], number[]] }
      }),
      REACH = 3.2, // recessed shops lie this far inside the outer wall at most
      /** What a side keeps between the ways that cross it. */
      pieces = (p: V2, q: V2, note = false) => {
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
          t: V2 = [(q[0] - p[0]) / l, (q[1] - p[1]) / l],
          at = (u: number): V2 => [p[0] + t[0] * u, p[1] + t[1] * u]
        let spans: V2[] = [[0, l]]
        for (const w of lines) {
          const c = t[0] * w.d[1] - t[1] * w.d[0]
          if (Math.abs(c) < 0.5) continue
          const hit = (k: number) => {
            const x = w.a[0] - w.d[1] * k - p[0],
              y = w.a[1] + w.d[0] * k - p[1]
            return { u: (x * w.d[1] - y * w.d[0]) / c, s: (x * t[1] - y * t[0]) / c }
          }
          const mid = hit(0)
          if (mid.u < 0 || mid.u > l || mid.s < -REACH || mid.s > w.l + REACH) continue
          const h = w.half / Math.abs(c)
          spans = spans.flatMap(([a, b]) =>
            [[a, Math.min(b, mid.u - h)] as V2, [Math.max(a, mid.u + h), b] as V2].filter(([a, b]) => b - a > 0.05),
          )
          if (note) [w.half, -w.half].forEach((k, i) => w.ends[i].push(hit(k).s))
        }
        return spans.map(([a, b]) => ({ a: at(a), b: at(b), ...sideOf([at(a), at(b)], 0) }))
      },
      inWay = (q: V3) =>
        lines.some(w => {
          const x = q[0] - w.a[0],
            y = q[1] - w.a[1],
            s = x * w.d[0] + y * w.d[1]
          return s > -REACH && s < w.l + REACH && Math.abs(x * w.d[1] - y * w.d[0]) < w.half + 0.42
        }),
      wall = (on: Mesh, a: V2, b: V2, p?: Paint) =>
        on.face(
          [
            [a[0], a[1], up(floor)],
            [b[0], b[1], up(floor)],
            [b[0], b[1], up(LEVELS[0][0])],
            [a[0], a[1], up(LEVELS[0][0])],
          ],
          p,
        )
    const bands = LEVELS.slice(0, ribbons),
      attic = CLOSED[ribbons - 1],
      column = columnOf(floor, attic),
      S = (i: number) => sides[i] ?? {},
      back = inset(ring, i => S(i).ground ?? 2.3),
      ribbon = inset(ring, () => 0.75)
    for (const [z0, z1] of bands)
      sweep(
        m,
        ring,
        [
          [-0.85, 0],
          [0, 0],
          [0, z1 - z0],
          [-0.85, z1 - z0],
        ],
        up(z0),
        tile,
        true,
      )
    m.face(ring.map(q => [q[0], q[1], up(bands[0][0]) + 0.02] as V3).reverse(), soffit)
    if (ways.length) {
      back.forEach((a, i) => {
        for (const e of pieces(a, back[(i + 1) % back.length], true)) wall(out.hit, e.a, e.b)
      })
      for (const { a, d, half, ends } of lines)
        ends.forEach((s, i) => {
          const k = i ? -half : half,
            at = (s: number): V2 => [a[0] + d[0] * s - d[1] * k, a[1] + d[1] * s + d[0] * k],
            run: [V2, V2] = i ? [at(Math.max(...s)), at(Math.min(...s))] : [at(Math.min(...s)), at(Math.max(...s))]
          wall(m, ...run, tile)
          wall(out.hit, ...run)
        })
    } else
      prism(
        out.hit,
        inset(ring, i => (S(i).ground ?? 2.3) - 0.05),
        up(floor),
        up(bands[0][0]),
      )
    prism(out.hit, ring, up(bands[0][0]), up(top))
    // One ceiling under the whole attic: strips along each side would leave a wedge of sky at every inner corner.
    m.face(ring.map(q => [q[0], q[1], up(attic) + 0.01] as V3).reverse(), soffit)
    const holes: V3[][] = []
    ring.forEach((_, i) => {
      const { f, l, t } = sideOf(ring, i),
        s = S(i),
        along = (r: V2[]) => {
          const e = sideOf(r, i)
          return e.t[0] * t[0] + e.t[1] * t[1] > 0.5 ? e : null
        }
      // The shops stand well back, behind a dark frame with a light above each door.
      const whole = along(back)
      for (const g of whole && whole.l > 0.4 && !s.blind ? pieces(back[i], back[(i + 1) % back.length]) : []) {
        const n = Math.max(1, Math.round(g.l / 3.1)),
          z0 = up(floor),
          z1 = up(bands[0][0])
        for (let k = 0; k < n; k++)
          out.panes.add(g.f, (k * g.l) / n, z0, ((k + 1) * g.l) / n, z1, 0, look(g.l / n, z1 - z0, 'shop', 2, 0.66), rnd())
        if (fine) g.f.block(m, 0, up(bands[0][0]) - 2.15, g.l, up(bands[0][0]) - 1.9, -0.05, 0.07, frame)
      }
      if (s.blind) f.block(m, 0, up(floor), l, up(bands[0][0]), -0.4, -0.02, tile)
      if (s.mid) {
        for (const e of pieces(ring[i], ring[(i + 1) % ring.length])) e.f.block(m, 0, up(MID[0]), e.l, up(MID[1]), -2.4, 0, tile)
        if (along(ribbon)) for (const w of pieces(ribbon[i], ribbon[(i + 1) % ribbon.length])) panels(w.f, w.l, up(MID[1]), up(bands[0][0]))
      }
      const w = along(ribbon)
      if (w && w.l > 0.3)
        for (const [k, [, z0]] of bands.entries()) {
          if (s.closed && k) break
          const z1 = bands[k + 1]?.[0] ?? attic
          panels(w.f, w.l, up(z0), up(z1))
        }
      // Columns at the corners and in the length of a side.
      if (!s.blind) {
        const n = Math.max(1, Math.round(l / 6.4))
        const stand = (u: number) => {
          if (!inWay(f.at(u, 0, -0.44))) out.on(f, column, u, 0, -0.44)
        }
        for (let k = 0; k < n; k++) stand(k ? (k * l) / n : Math.min(0.55, l / 2))
        if (l > 3) stand(l - 0.55)
      }
      const cuts = fine ? (s.cuts ?? []).filter(c => c.u - c.w / 2 > 0.3 && c.u + c.w / 2 < l - 0.3) : []
      const low = s.closed && ribbons > 1 ? bands[1][1] : attic,
        at = (u: number, z: number, d = 0) => f.at(u, up(z), d)
      m.face(
        [at(0, low), at(l, low), at(l, top), at(0, top)],
        tile,
        cuts.map(c => [at(c.u - c.w / 2, c.z0), at(c.u + c.w / 2, c.z0), at(c.u + c.w / 2, c.z1), at(c.u - c.w / 2, c.z1)]),
      )
      for (const c of cuts) {
        const a = c.u - c.w / 2,
          b = c.u + c.w / 2,
          d = c.loggia ?? (c.pit ? 0.42 : 1)
        m.paint(tile)
        m.face([at(a, c.z0), at(a, c.z1), at(a, c.z1, -d), at(a, c.z0, -d)].reverse())
        m.face([at(b, c.z0, -d), at(b, c.z1, -d), at(b, c.z1), at(b, c.z0)].reverse())
        m.face([at(a, c.z0), at(b, c.z0), at(b, c.z0, -d), at(a, c.z0, -d)])
        m.face([at(a, c.z1, -d), at(b, c.z1, -d), at(b, c.z1), at(a, c.z1)])
        if (c.loggia) {
          m.face([at(a, c.z0, -d), at(b, c.z0, -d), at(b, c.z1, -d), at(a, c.z1, -d)], tileDark)
          out.panes.add(
            f,
            a + 0.05,
            up(c.z0) + 0.03,
            b - 0.05,
            up(c.z1) - 0.06,
            -d + 0.03,
            look(c.w - 0.1, c.z1 - c.z0 - 0.09, 'home', 3),
            rnd(),
          )
          out.clear.face([at(a, c.z0 + 0.04, -0.2), at(b, c.z0 + 0.04, -0.2), at(b, c.z0 + 0.86, -0.2), at(a, c.z0 + 0.86, -0.2)], glass)
          tube(m, [at(a, c.z0 + 0.9, -0.2), at(b, c.z0 + 0.9, -0.2)], 0.028, 6, steel)
          lathe(
            m,
            at(a + 0.42, c.z0, -0.44),
            [
              [0.36, 0],
              [0.36, c.z1 - c.z0],
            ],
            14,
            tile,
          )
          continue
        }
        if (!c.pit) {
          // A column stands free in the slot, the glass is a narrow strip beside it.
          m.face([at(a, c.z0, -d), at(b, c.z0, -d), at(b, c.z1, -d), at(a, c.z1, -d)], tileDark)
          out.panes.add(
            f,
            b - 0.72,
            up(c.z0) + 0.05,
            b - 0.04,
            up(c.z1) - 0.05,
            -d + 0.03,
            look(0.68, c.z1 - c.z0 - 0.1, 'office', 1, 0.48),
            rnd(),
          )
          for (let z = c.z0; z < c.z1 - 0.01; z += Math.min(1, c.z1 - z)) if (c.z1 - z >= 0.99) out.on(f, stub, a + 0.42, up(z), -0.44)
          lathe(
            m,
            at(a + 0.42, c.z1 - 1, -0.44),
            [
              [0.36, 0],
              [0.36, 1],
            ],
            14,
            tile,
          )
          continue
        }
        // A terrace: open to the sky, with its own walls and a pane as balustrade.
        const sole = c.z0 - 0.02,
          A = a - 0.35,
          B = b + 0.35,
          D = -c.pit - 0.42,
          rim = top - 0.28
        m.face([at(A, sole, -0.42), at(B, sole, -0.42), at(B, sole, D), at(A, sole, D)], gravel)
        m.face([at(A, sole, D), at(B, sole, D), at(B, rim, D), at(A, rim, D)], tile)
        m.face([at(A, sole, -0.42), at(A, sole, D), at(A, rim, D), at(A, rim, -0.42)], tile)
        m.face([at(B, sole, D), at(B, sole, -0.42), at(B, rim, -0.42), at(B, rim, D)], tile)
        m.face([at(b, sole, -0.42), at(a, sole, -0.42), at(a, c.z0, -0.42), at(b, c.z0, -0.42)], tile)
        m.face([at(B, c.z1, -0.42), at(A, c.z1, -0.42), at(A, rim, -0.42), at(B, rim, -0.42)], tile)
        out.panes.add(f, A + 0.3, up(sole) + 0.05, B - 0.3, up(sole) + 2.3, D + 0.03, look(B - A - 0.6, 2.25, 'home', 3), rnd())
        out.clear.face([at(a, c.z0 + 0.04, -0.2), at(b, c.z0 + 0.04, -0.2), at(b, c.z0 + 0.86, -0.2), at(a, c.z0 + 0.86, -0.2)], glass)
        tube(m, [at(a, c.z0 + 0.9, -0.2), at(b, c.z0 + 0.9, -0.2)], 0.028, 6, steel)
        if (c.piers) {
          f.block(m, c.u - 0.15, up(c.z0), c.u + 0.15, up(c.z1), -0.42, -0.01, tile)
          for (const u of [a + 0.28, b - 0.28])
            lathe(
              m,
              at(u, c.z0, -0.44),
              [
                [0.36, 0],
                [0.36, c.z1 - c.z0],
              ],
              14,
              tile,
            )
          for (let u = a + 1.15; u < b - 1.1; u += 0.86) {
            if (Math.abs(u - c.u) < 0.55) continue
            f.block(m, u - 0.36, up(c.z0) + 0.78, u + 0.36, up(c.z0) + 0.96, -0.14, 0.05, { mat: 'paint', tint: '#e8e6df' })
            for (let k = 0; k < 7; k++)
              lump(
                m,
                at(u - 0.3 + k * 0.1, c.z0 + 1 + rnd() * 0.08, -0.05),
                0.07 + rnd() * 0.05,
                k % 3 ? { mat: 'foliage', tint: '#567033' } : bloom,
                0.8,
                k,
                5,
              )
          }
        }
        holes.push([at(A, rim, -0.43), at(B, rim, -0.43), at(B, rim, D), at(A, rim, D)])
        for (const [p, q] of [
          [A - 0.32, A],
          [B, B + 0.32],
        ])
          f.block(m, p, up(rim), q, up(top) + 0.08, D - 0.32, -0.42, tile)
        f.block(m, A - 0.32, up(rim), B + 0.32, up(top) + 0.08, D - 0.32, D, tile)
      }
    })
    // Coping, the inner side of the parapet and the roof behind it.
    sweep(
      m,
      ring,
      [
        [0, 0],
        [0.05, 0],
        [0.05, 0.1],
        [-0.44, 0.1],
        [-0.44, -0.3],
      ],
      up(top),
      tile,
      true,
    )
    m.face(
      inset(ring, () => 0.42).map(q => [q[0], q[1], up(top) - 0.28] as V3),
      cover,
      holes,
    )
  }
  /** A strip of windows with the yellow boards that divide it. */
  function panels(f: Face, l: number, z0: number, z1: number) {
    const n = Math.max(1, Math.round(l / 2.45)),
      p = l / n
    if (!fine) return void out.panes.add(f, 0, z0, l, z1, 0, look(l, z1 - z0, 'office', n * 2), rnd())
    for (let k = 0; k < n; k++) {
      const board = l > 3 ? 0.4 : 0
      if (board) f.block(m, k * p, z0, k * p + board, z1, -0.05, 0.05, yellow)
      out.panes.add(f, k * p + board, z0, (k + 1) * p, z1, 0, look(p - board, z1 - z0, 'office', 2), rnd())
      for (const u of [k * p + board, (k + 1) * p - 0.07]) f.block(m, u, z0, u + 0.07, z1, -0.04, 0.03, frame)
    }
  }
  /** A closed shaft or box of tiles with a coping. */
  function tower(ring: V2[], top: number, floor = FLOOR) {
    prism(m, ring, up(floor), up(top) - 0.25, tile, gravel)
    prism(out.hit, ring, up(floor), up(top))
    if (floor > FLOOR + 3) m.face(ring.map(q => [q[0], q[1], up(floor)] as V3).reverse(), soffit) // stands over a way
    sweep(
      m,
      ring,
      [
        [0, -0.25],
        [0.05, -0.05],
        [0.05, 0.05],
        [-0.4, 0.05],
        [-0.4, -0.26],
      ],
      up(top),
      tile,
      true,
    )
  }
  /** Folded glass roofs: each bay rises to a point. Geraniums hang over the edges that `planted` names. */
  function canopies(rings: V2[][], planted?: (a: V2, b: V2) => boolean) {
    for (const ring of rings) {
      const c: V2 = [ring.reduce((s, q) => s + q[0], 0) / ring.length, ring.reduce((s, q) => s + q[1], 0) / ring.length],
        z = up(62.75),
        tip: V3 = [c[0], c[1], z + 1.35]
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length],
          e: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z + 0.5]
        for (const [p, q] of [
          [[a[0], a[1], z] as V3, e],
          [e, [b[0], b[1], z] as V3],
        ]) {
          out.clear.face([p, q, tip], glass)
          out.clear.face([tip, q, p], glass)
          if (!fine) continue
          tube(m, [p, q], 0.05, 5, steel)
          tube(m, [q, tip], 0.035, 5, steel)
          for (const k of [0.35, 0.68])
            tube(
              m,
              [p.map((v, j) => v + (tip[j] - v) * k) as unknown as V3, q.map((v, j) => v + (tip[j] - v) * k) as unknown as V3],
              0.02,
              4,
              steel,
            )
        }
      })
      // One steel trunk with an arm to every corner.
      tube(
        m,
        [
          [c[0], c[1], up(56)],
          [c[0], c[1], z - 1.35],
        ],
        0.13,
        fine ? 10 : 4,
        trunk,
      )
      box(out.hit, [c[0], c[1], up(56)], 0.28, 0.28, 5.4)
      for (const a of ring)
        tube(
          m,
          [
            [c[0], c[1], z - 1.4],
            [a[0], a[1], z - 0.04],
          ],
          0.07,
          fine ? 6 : 3,
          trunk,
        )
      if (!fine) continue
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length],
          l = Math.hypot(b[0] - a[0], b[1] - a[1])
        if (planted && !planted(a, b)) return
        const n = Math.max(3, Math.round(l / 0.55)),
          line = Array.from({ length: n + 1 }, (_, k): V3 => {
            const s = k / n,
              rise = 0.5 * (1 - Math.abs(2 * s - 1))
            return [
              a[0] + (b[0] - a[0]) * s + (rnd() - 0.5) * 0.16,
              a[1] + (b[1] - a[1]) * s + (rnd() - 0.5) * 0.16,
              z + rise + 0.05 + rnd() * 0.12,
            ]
          })
        const spot = () => {
          const v = rnd() * (n - 0.001),
            j = Math.floor(v)
          return line[j].map((c0, x) => c0 + (line[j + 1][x] - c0) * (v - j))
        }
        // Hanging geraniums: small single leaves round a thin core, and flower heads that sit on the outside of the leaves.
        tube(
          m,
          line.map((q): V3 => [q[0], q[1], q[2] - 0.08]),
          0.17,
          6,
          { mat: 'foliage', tint: '#3c5024' },
        )
        const sprig = (r: number): [V3, V3] => {
          const q = spot(),
            w = rnd() * Math.PI * 2,
            e = rnd() * 1.7 - 0.95,
            d: V3 = [Math.cos(w) * Math.cos(e), Math.sin(w) * Math.cos(e), Math.sin(e)]
          return [[q[0] + d[0] * r, q[1] + d[1] * r, q[2] - 0.1 + d[2] * r * (d[2] < 0 ? 1.7 : 0.9)], d]
        }
        for (let k = 0; k < l * 62; k++) {
          const [c, d] = sprig(0.1 + rnd() * 0.22),
            s = 0.085 + rnd() * 0.06,
            w = Math.atan2(d[1], d[0]) + (rnd() - 0.5) * 1.4,
            tip: V3 = [Math.cos(w) * s, Math.sin(w) * s, (d[2] - 0.35 + rnd() * 0.5) * s],
            side: V3 = [-Math.sin(w) * s * 0.9, Math.cos(w) * s * 0.9, (rnd() - 0.5) * s],
            leaf: V3[] = [
              [c[0] - tip[0] * 0.8, c[1] - tip[1] * 0.8, c[2] - tip[2] * 0.8],
              [c[0] + side[0], c[1] + side[1], c[2] + side[2]],
              [c[0] + tip[0], c[1] + tip[1], c[2] + tip[2]],
              [c[0] - side[0], c[1] - side[1], c[2] - side[2]],
            ],
            green: Paint = { mat: 'foliage', tint: ['#567033', '#66803c', '#455b28', '#5f7a35'][k % 4] }
          m.face(leaf, green)
          m.face([...leaf].reverse(), green)
        }
        for (let k = 0; k < l * 17; k++) lump(m, sprig(0.24 + rnd() * 0.1)[0], 0.034 + rnd() * 0.028, bloom, 0.75, k, 4)
      })
    }
  }
  const slot = (u: number, z = 70.05, h = 2.35): Cut => ({ u, w: 1.55, z0: z, z1: z + h }),
    terrace = (u: number, w = 3.4, pit = 2.9): Cut => ({ u, w, z0: 70.05, z1: 72.42, pit }),
    loggia = (u: number, z: number, w = 3.4, h = 2.2): Cut => ({ u, w, z0: z, z1: z + h, loggia: 1.5 })
  return { wing, panels, tower, canopies, slot, terrace, loggia }
}
