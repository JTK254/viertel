// Westfälische Schule für Musik, Himmelreichallee 50: a brick villa of the 1890s with white quoins, bands and window
// frames, a rich cornice, and a set-back top floor behind a railing. x runs along the street front, y into the house.
import { holeOf, stoneWindow, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, mitres, prism, sweep, tube } from '../../../../../kit/shapes.ts'
import { faceOf } from './mauerwerk.ts'

const BRICK: Paint = { mat: 'brick-fine', tint: '#7d4538' },
  FILL: Paint = { mat: 'brick', tint: '#8a5546' },
  WHITE: Paint = { mat: 'plaster', tint: '#c2beb3' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#565b62' },
  ZINC: Paint = { mat: 'metal', tint: '#6b787a' },
  RAIL: Paint = { mat: 'paint', tint: '#b0a79c' },
  FRAME = '#d9d7d0',
  // corners from the survey in block metres, counter-clockwise from the west end of the street front
  MAP: V2[] = [
    [104.39, 30.8],
    [109.15, 25.85],
    [115.3, 19.6],
    [120.36, 14.69],
    [124.84, 19.17],
    [132.42, 26.72],
    [133.69, 25.43],
    [139.21, 30.89],
    [133.2, 37.55],
    [127.6, 43.2],
    [121.08, 49.15],
    [115.53, 43.66],
    [116.64, 42.54],
    [108.95, 35.13],
  ],
  O = MAP[0],
  L = Math.hypot(MAP[3][0] - O[0], MAP[3][1] - O[1]),
  C = (MAP[3][0] - O[0]) / L,
  S = (MAP[3][1] - O[1]) / L,
  loc = (p: V2): V2 => [(p[0] - O[0]) * C + (p[1] - O[1]) * S, -(p[0] - O[0]) * S + (p[1] - O[1]) * C],
  RING = MAP.map(loc)

/** What each wall shows: a number of windows, one double window, a blind one filled with brick, or nothing. */
const SHOW: (number | 'double' | 'blind' | '')[] = [2, 3, 2, 'double', 4, '', 'double', 2, 3, 2, 'double', '', 4, 'blind']

export default landmark({
  title: 'Westfälische Schule für Musik',
  sources: [
    'outline and roof: official survey, Geobasis NRW',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Westf%C3%A4lische_Schule_f%C3%BCr_Musik_--_2016_--_1568.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Westf%C3%A4lische_Schule_f%C3%BCr_Musik_--_2016_--_1539.jpg',
    'photos by Dietmar Rabich, CC BY-SA 4.0. The front to the park is inferred from the street front',
  ],
  at: [104.39, 30.8],
  bearing: 225.25,
  z: 58.72,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      hood = (w: number, z: number, arched: boolean): Part => {
        const p = new Part(),
          f = faceOf([-5, 0], [5, 0]),
          e = w / 2 + 0.26
        if (arched) {
          f.block(p.m, 5 - e, z + 0.05, 5 + e, z + 0.17, 0, 0.12, WHITE)
          f.block(p.m, 5 - 0.42, z + 0.17, 5 + 0.42, z + 0.3, 0, 0.13, WHITE)
          f.block(p.m, 5 - 0.12, z - 0.12, 5 + 0.12, z + 0.44, 0, 0.17, WHITE)
        } else {
          f.block(p.m, 5 - e, z + 0.2, 5 + e, z + 0.42, 0, 0.08, WHITE)
          sweep(
            p.m,
            [
              [-e, 0],
              [e, 0],
            ],
            [
              [0, 0],
              [0.12, 0.04],
              [0.2, 0.13],
              [0.22, 0.2],
              [0, 0.24],
            ],
            z + 0.42,
            WHITE,
          )
        }
        return p
      },
      win = (w: number, h: number, arch: number, blind = false): Part => {
        const p = stoneWindow(
          {
            w,
            h,
            arch,
            surround: 0.19,
            proud: 0.07,
            trim: WHITE,
            frame: FRAME,
            transom: 0.66,
            bars: [1, 1],
            sashes: 2,
            deep: 0.2,
            room: 'office',
            sill: blind ? 0 : 1,
          },
          fine,
        )
        return p
      },
      low = win(1.12, 2.5, 0),
      high = win(1.12, 2.45, 0.16),
      wide = win(0.98, 2.5, 0),
      wideUp = win(0.98, 2.4, 0.1),
      cellar = stoneWindow(
        {
          w: 0.92,
          h: 1.02,
          arch: 0.16,
          surround: 0.13,
          proud: 0.05,
          trim: WHITE,
          frame: FRAME,
          transom: 0,
          bars: [1, 2],
          sashes: 2,
          deep: 0.22,
          room: 'dark',
          sill: 0,
        },
        fine,
      ),
      topWin = stoneWindow(
        {
          w: 1.05,
          h: 2.1,
          surround: 0.06,
          proud: 0.02,
          trim: WHITE,
          frame: '#dedcd6',
          transom: 0,
          bars: [1, 2],
          sashes: 2,
          deep: 0.1,
          room: 'office',
          sill: 0,
        },
        fine,
      ),
      headLow = hood(1.12, 2.6, false),
      headUp = hood(1.12, 2.45, true),
      headWide = hood(2.35, 2.6, false)
    const N = RING.length
    for (let i = 0; i < N; i++) {
      const a = RING[i],
        b = RING[(i + 1) % N],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        f = faceOf(a, b),
        show = SHOW[i],
        us =
          typeof show === 'number'
            ? Array.from({ length: show }, (_, k) => (l * (k + 0.5)) / show + (show === 2 ? (k ? -0.35 : 0.35) : 0))
            : [],
        list: Opening[] = []
      for (const u of us) {
        list.push({ u, v: 0.42, part: cellar, ring: holeOf(0.92, 1.02, 0.16) }, { u, v: 7.02, part: high, ring: holeOf(1.12, 2.45, 0.16) })
        // the entrance is in the middle of the front to the park
        if (i === 8 && u === us[1]) continue
        list.push({ u, v: 2.55, part: low, ring: holeOf(1.12, 2.5) })
      }
      if (show === 'double')
        for (const s of [-0.62, 0.62]) {
          const u = l / 2 + s
          list.push(
            { u, v: 2.55, part: wide, ring: holeOf(0.98, 2.5) },
            { u, v: 7.02, part: wideUp, ring: holeOf(0.98, 2.4, 0.1) },
            { u: u + Math.sign(s) * 0.25, v: 0.42, part: cellar, ring: holeOf(0.92, 1.02, 0.16) },
          )
        }
      m.face([f.at(0, -1.2), f.at(l, -1.2), f.at(l, 11), f.at(0, 11)], BRICK, fine ? list.map(h => h.ring(f, h.u, h.v)) : [])
      for (const h of list) out.on(f, h.part, h.u, h.v)
      if (!fine) {
        f.block(m, 0, 6.72, l, 7, 0, 0.12, WHITE)
        continue
      }
      for (const u of us) {
        if (!(i === 8 && u === us[1])) out.on(f, headLow, u, 2.55)
        out.on(f, headUp, u, 7.02)
      }
      if (show === 'double' || show === 'blind') {
        if (show === 'blind')
          for (const v of [2.55, 7.02])
            for (const s of [-0.62, 0.62]) {
              const u = l / 2 + s
              f.block(m, u - 0.49, v, u + 0.49, v + 2.45, 0, 0.02, FILL)
              for (const [p, q] of [
                [u - 0.62, u - 0.49],
                [u + 0.49, u + 0.62],
              ])
                f.block(m, p, v, q, v + 2.45, 0, 0.07, WHITE)
              f.block(m, u - 0.68, v - 0.13, u + 0.68, v, 0, 0.13, WHITE)
            }
        out.on(f, headWide, l / 2, 2.55)
        // one flat arch over the pair upstairs
        const R = 3.2,
          A = 0.46,
          n = 9,
          at = (t: number, r: number, d: number): V3 => f.at(l / 2 + Math.sin(t) * r, 10.42 - R + Math.cos(t) * r, d)
        m.paint(WHITE)
        for (let k = 0; k < n; k++) {
          const t0 = -A + (2 * A * k) / n,
            t1 = -A + (2 * A * (k + 1)) / n
          m.face([at(t0, R - 0.3, 0.09), at(t1, R - 0.3, 0.09), at(t1, R, 0.16), at(t0, R, 0.16)])
          m.face([at(t0, R, 0.16), at(t1, R, 0.16), at(t1, R, 0), at(t0, R, 0)])
          m.face([at(t1, R - 0.3, 0.09), at(t0, R - 0.3, 0.09), at(t0, R - 0.3, 0), at(t1, R - 0.3, 0)])
        }
        f.block(m, l / 2 - 1.36, 9.4, l / 2 + 1.36, 9.72, 0, 0.06, WHITE)
      }
      // bands of light stone run from window to window
      const cuts = [
        0,
        ...us.flatMap(u => [u - 0.76, u + 0.76]),
        ...(show === 'double' || show === 'blind' ? [l / 2 - 1.32, l / 2 + 1.32] : []),
        l,
      ]
      for (let k = 0; k < cuts.length; k += 2)
        for (const [v0, v1] of [
          [3.35, 3.6],
          [4.75, 5],
        ])
          f.block(m, cuts[k], v0, cuts[k + 1], v1, 0, 0.05, WHITE)
      // quoins
      if (l > 3)
        for (const end of [0, 1])
          for (let k = 0; k < 25; k++) {
            const v = -0.3 + k * 0.45,
              w = k % 2 ? 0.34 : 0.62
            if (v > 10.5) break
            f.block(m, end ? l - w : 0, v + 0.012, end ? l : w, v + 0.438, 0, 0.055, WHITE)
          }
    }
    // ---- string courses and the cornice with its small brackets
    const line = RING as V2[]
    sweep(
      m,
      line,
      [
        [0, 0],
        [0.09, 0.02],
        [0.13, 0.14],
        [0.05, 0.22],
        [0, 0.22],
      ],
      1.66,
      WHITE,
      true,
    )
    sweep(
      m,
      line,
      [
        [0, 0],
        [0.08, 0.02],
        [0.1, 0.1],
        [0.17, 0.14],
        [0.19, 0.26],
        [0, 0.32],
      ],
      6.68,
      WHITE,
      true,
    )
    sweep(
      m,
      line,
      fine
        ? [
            [0, 0],
            [0.09, 0.03],
            [0.1, 0.2],
            [0.22, 0.26],
            [0.24, 0.5],
            [0.5, 0.54],
            [0.55, 0.7],
            [0, 0.74],
          ]
        : [
            [0, 0],
            [0.24, 0.3],
            [0.55, 0.6],
            [0, 0.74],
          ],
      10.72,
      WHITE,
      true,
    )
    sweep(
      m,
      line,
      [
        [0.5, 0.74],
        [0.6, 0.72],
        [0.62, 0.86],
        [-0.9, 0.95],
      ],
      10.72,
      ZINC,
      true,
    )
    if (fine)
      for (let i = 0; i < N; i++) {
        const a = RING[i],
          b = RING[(i + 1) % N],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          f = faceOf(a, b),
          n = Math.max(1, Math.round(l / 0.48))
        for (let k = 0; k < n; k++) f.block(m, (l * (k + 0.5)) / n - 0.08, 10.98, (l * (k + 0.5)) / n + 0.08, 11.24, 0.18, 0.46, WHITE)
      }
    // ---- the top floor, one step back, with its railing in front
    const off = mitres(line, true),
      move = (d: number): V2[] => line.map((p, i) => [p[0] + off[i][0] * d, p[1] + off[i][1] * d]),
      attic = move(-0.95),
      E = 14.05
    for (let i = 0; i < N; i++) {
      const a = attic[i],
        b = attic[(i + 1) % N],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        f = faceOf(a, b),
        n = l < 3 ? 0 : i === 2 || i === 0 ? 2 : i === 4 || i === 12 ? 3 : l > 6.5 ? 3 : 1,
        list: Opening[] = Array.from({ length: n }, (_, k) => ({ u: (l * (k + 0.5)) / n, v: 11.62, part: topWin, ring: holeOf(1.05, 2.1) }))
      m.face([f.at(0, 11.4), f.at(l, 11.4), f.at(l, E), f.at(0, E)], BRICK, fine ? list.map(h => h.ring(f, h.u, h.v)) : [])
      for (const h of list) out.on(f, h.part, h.u, h.v)
      if (!fine) continue
      if (l > 3)
        for (const end of [0, 1])
          for (let k = 0; k < 5; k++)
            f.block(m, end ? l - (k % 2 ? 0.3 : 0.5) : 0, 11.7 + k * 0.45, end ? l : k % 2 ? 0.3 : 0.5, 12.13 + k * 0.45, 0, 0.05, WHITE)
      const p = move(0.42)[i],
        q = move(0.42)[(i + 1) % N],
        d = Math.hypot(q[0] - p[0], q[1] - p[1]),
        k = Math.round(d / 0.125),
        at = (t: number, z: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, z]
      for (const z of [11.66, 12.62]) tube(m, [at(0, z), at(1, z)], 0.02, 4, RAIL)
      for (let j = 0; j < k; j++) {
        const t = j / k
        // flat bars: two crossed strips are enough at this height
        m.paint(RAIL)
        const g = 0.011 / d
        m.face([at(t - g, 11.6), at(t + g, 11.6), at(t + g, 12.62), at(t - g, 12.62)])
        m.face([at(t + g, 11.6), at(t - g, 11.6), at(t - g, 12.62), at(t + g, 12.62)])
      }
    }
    // ---- roof: a hipped main roof with a flat top, and a small hip over each projecting end
    const over = 0.55,
      cross = (p: V2, d: V2, q: V2, e: V2): V2 => {
        const k = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / (d[0] * e[1] - d[1] * e[0])
        return [p[0] + d[0] * k, p[1] + d[1] * k]
      },
      along = (p: V2, q: V2): V2 => [q[0] - p[0], q[1] - p[1]],
      eave = move(-0.95 + over),
      body: V2[] = [
        eave[0],
        eave[3],
        cross(eave[3], along(eave[3], eave[5]), eave[7], along(eave[7], eave[10])),
        cross(eave[0], along(eave[0], eave[12]), eave[7], along(eave[7], eave[10])),
      ],
      crown = (
        [
          [113.3, 31.3],
          [120.7, 23.7],
          [129.1, 32.2],
          [121.9, 39.6],
        ] as V2[]
      ).map(loc),
      top = 20.75
    for (let i = 0; i < 4; i++) {
      const a = body[i],
        b = body[(i + 1) % 4],
        c = crown[(i + 1) % 4],
        d = crown[i]
      m.face(
        [
          [a[0], a[1], E],
          [b[0], b[1], E],
          [c[0], c[1], top],
          [d[0], d[1], top],
        ],
        SLATE,
      )
      if (fine)
        tube(
          m,
          [
            [a[0], a[1], E + 0.03],
            [d[0], d[1], top + 0.03],
          ],
          0.06,
          5,
          ZINC,
        )
    }
    m.face(
      crown.map(p => [p[0], p[1], top] as V3),
      { mat: 'roof-flat', tint: '#77756e' },
    )
    sweep(
      m,
      crown,
      [
        [0, -0.05],
        [0.08, 0],
        [0.08, 0.12],
        [-0.2, 0.12],
      ],
      top,
      ZINC,
      true,
    )
    for (const [i, j] of [
      [6, 7],
      [10, 11],
    ]) {
      const a = eave[i],
        b = eave[j],
        w = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n: V2 = [-(b[1] - a[1]) / w, (b[0] - a[0]) / w],
        mid: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
        z = E + (w / 2) * 0.86,
        r1: V3 = [mid[0] + (n[0] * w) / 2, mid[1] + (n[1] * w) / 2, z],
        r2: V3 = [mid[0] + n[0] * 7.4, mid[1] + n[1] * 7.4, z],
        q = (p: V2, k: number): V3 => [p[0] + n[0] * k, p[1] + n[1] * k, E]
      m.face([q(a, 0), q(b, 0), r1], SLATE)
      m.face([q(b, 0), q(b, 7.4), r2, r1], SLATE)
      m.face([q(a, 7.4), q(a, 0), r1, r2], SLATE)
    }
    sweep(
      m,
      eave,
      [
        [-over, -0.1],
        [-0.05, -0.1],
        [0, -0.02],
        [0.1, 0.02],
        [0.1, 0.12],
        [-0.05, 0.12],
      ],
      E,
      { mat: 'metal', tint: '#6f7577' },
      true,
    )
    m.face(eave.map(p => [p[0], p[1], E - 0.1] as V3).reverse(), { mat: 'wood', tint: '#a59f92' })
    const s2 = crown[2]
    for (const [t, k, w, h] of [
      [0.08, 0.12, 0.9, 1.1],
      [0.5, 0.02, 1.5, 1.5],
      [0.92, 0.5, 0.9, 0.9],
      [0.45, 0.95, 1.2, 1.2],
    ]) {
      const x = crown[0][0] + (crown[1][0] - crown[0][0]) * t + (s2[0] - crown[1][0]) * k,
        y = crown[0][1] + (crown[1][1] - crown[0][1]) * t + (s2[1] - crown[1][1]) * k
      box(m, [x, y, top - 1.4], w, 0.75, h + 1.4, 0, SLATE)
      if (fine) box(m, [x, y, top + h], w + 0.14, 0.89, 0.12, 0, ZINC, true)
    }
    // ---- the door to the park: steps, a frame of white stone, two leaves
    {
      const a = RING[8],
        b = RING[9],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        f = faceOf(a, b),
        u = l / 2,
        STEP: Paint = { mat: 'dressed', tint: '#8d8474' }
      f.block(m, u - 0.85, 1.75, u + 0.85, 4.75, 0, 0.1, WHITE)
      f.block(m, u - 0.62, 1.8, u + 0.62, 4.45, 0.1, 0.14, { mat: 'wood', tint: '#4b3a2c' })
      if (fine) {
        for (const s of [-0.31, 0.31]) {
          f.block(m, u + s - 0.22, 2.05, u + s + 0.22, 2.75, 0.14, 0.16, { mat: 'wood', tint: '#59463a' })
          f.block(m, u + s - 0.22, 2.9, u + s + 0.22, 4.25, 0.14, 0.15, { mat: 'paint', tint: '#23292c' })
        }
        out.on(f, headWide, u, 2.35)
      }
      for (let k = 0; k < 9; k++) f.block(m, u - 1.1, -1, u + 1.1, 1.75 - k * 0.195, 0.05, 1.2 + k * 0.29, STEP)
      for (const s of [-1.16, 1.16]) f.block(m, u + s - 0.14, -1, u + s + 0.14, 1.9, 0, 1.25, STEP)
      // one slope instead of nine steps
      const h = (x: number, z: number, d: number): V3 => f.at(u + x, z, d)
      out.hit.face([h(-1.1, 1.75, 0), h(-1.1, 1.75, 1.2), h(1.1, 1.75, 1.2), h(1.1, 1.75, 0)].reverse())
      out.hit.face([h(-1.1, 1.75, 1.2), h(-1.1, 0, 3.8), h(1.1, 0, 3.8), h(1.1, 1.75, 1.2)].reverse())
    }
    // ---- pale railing on the low wall before the street front, and the steel posts along the kerb
    if (fine) {
      const a = loc([101.4, 32.5]),
        b = loc([122, 11.7]),
        d = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.round(d / 0.14),
        P: Paint = { mat: 'paint', tint: '#b3a69f' },
        at = (t: number, z: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z]
      for (const z of [0.72, 1.92]) tube(m, [at(0, z), at(1, z)], 0.022, 4, P)
      for (let j = 0; j <= n; j++) {
        const q = at(j / n, 0.4)
        box(m, q, j % 16 ? 0.02 : 0.06, j % 16 ? 0.02 : 0.06, 1.55, 0, P)
      }
      for (let j = 0; j < 8; j++) {
        const q = loc([97.6 + j * 3.95, 32.2 - j * 3.95])
        box(m, [q[0], q[1], -0.3], 0.07, 0.07, 1.4, 0, { mat: 'metal', tint: '#777a7a' })
        box(out.hit, [q[0], q[1], -0.3], 0.1, 0.1, 1.4)
      }
    }
    prism(out.hit, RING, -1.2, 11.4)
    return out
  },
})
