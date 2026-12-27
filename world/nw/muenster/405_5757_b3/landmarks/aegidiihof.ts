// The southern half of Aegidiimarkt and its court: the wing by Rothenburg with the glass bridge, the adult
// education centre with the low glazed hall in front, the towers, the pavilion over the car park and the steps.
// Outlines come from the survey and the aerial picture. Heights were read from a solved photo of the court and
// agree with the survey within 0.3 m. The fountain sculpture (François Stahly, died 2006) is left out, its basin is not.
import { lump } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'
import { DATUM, FLOOR, glass, gravel, inset, look, market, roofing, sideOf, steel, tile, TOP, up } from './market.ts'

const COURT = 59.45,
  teal: Paint = { mat: 'metal', tint: '#24605f' },
  brick: Paint = { mat: 'brick', tint: '#8c4f40' },
  stone: Paint = { mat: 'concrete', tint: '#7f8482' },
  grey: Paint = { mat: 'metal', tint: '#696c6c' },
  sedum: Paint = { mat: 'grass', tint: '#6a6a3c' },
  dark: Paint = { mat: 'metal', tint: '#2a2827' },
  sheet: Paint = { mat: 'paint', tint: '#dbe3e2' }
/** Outlines run counter-clockwise, whichever way they were surveyed. */
const ccw = (r: V2[]) =>
  r.reduce((s, a, i) => s + a[0] * r[(i + 1) % r.length][1] - a[1] * r[(i + 1) % r.length][0], 0) > 0 ? r : [...r].reverse()

export default landmark({
  title: 'Aegidiimarkt, court and southern wings',
  sources: [
    'Geobasis NRW LoD2 and DOP NRW',
    'https://commons.wikimedia.org/wiki/File:Aegidiimarkt_VHS_Eingang.jpg',
    'https://commons.wikimedia.org/wiki/File:Aegidiimarkt_Münster_02.JPG',
    'https://commons.wikimedia.org/wiki/File:Aegidiimarkt_Münster_05.jpg',
    'https://commons.wikimedia.org/wiki/File:Aegidiimarkt_Münster_08.jpg',
  ],
  at: [0, 0],
  bearing: 180,
  z: DATUM,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      rnd = random('aegidiihof'),
      { wing, tower, canopies, slot, terrace, loggia } = market(out, fine, 'aegidiihof'),
      high = (u: number, w = 3.4) => ({ u, w, z0: 73.15, z1: 75.5, pit: 2.6 })

    // By Rothenburg. The storey on top stands back behind a terrace.
    wing(
      [
        [181.4, 22],
        [183.7, 20.6],
        [192.6, 35.6],
        [184.9, 40.1],
        [173.3, 37.1],
        [168.8, 29.5],
        [172.1, 27.5],
        [178.9, 23.4],
      ],
      TOP,
      [
        { ground: 0.4 },
        { cuts: [slot(3), slot(6.8), terrace(13.6, 3.6)] },
        { cuts: [slot(7.4)] },
        { cuts: [slot(1.6)] },
        { cuts: [{ ...terrace(4.42, 7.5), piers: true }] },
        { ground: 0.4 },
        { ground: 0.4 },
        { ground: 0.4 },
      ],
      gravel,
      2,
      57.9,
    )
    tower(
      [
        [180.9, 23.9],
        [188.2, 34.3],
        [181.6, 38],
        [174.9, 36.1],
        [171.4, 29.9],
      ],
      76.36,
      72.7,
    )
    // The higher part in the corner of the court, next to the entrance.
    wing(
      [
        [172.1, 27.5],
        [168.8, 29.5],
        [165.1, 23.3],
        [169.8, 20.5],
      ],
      76.1,
      [{ ground: 0.4 }, { cuts: [slot(1.3, 69.6, 2.4), slot(1.3, 73.1, 2.3), high(5, 2.6)] }, { ground: 0.4 }, { ground: 0.4 }],
      gravel,
      2,
      58.4,
    )
    // The adult education centre: one storey more than its neighbours.
    wing(
      [
        [158.5, 27],
        [149.2, 12.5],
        [153.9, 9.6],
        [158, 7.4],
        [161.7, 5.3],
        [164.9, 6.1],
        [171.7, 19.3],
        [165.1, 23.3],
      ],
      76.1,
      [
        { cuts: [slot(1.3, 73.15), loggia(5.4, 73.15, 3.5, 2.3), high(10, 3.6), slot(14.2, 73.15)] },
        { ground: 0.4 },
        { ground: 0.4 },
        { ground: 0.4 },
        { ground: 0.4 },
        { cuts: [slot(3.4, 73.15), slot(10.6, 73.15)] },
        {},
        { cuts: [] },
      ],
      roofing,
      3,
      58.4,
    )
    // Lower towards Aegidiistraße, with a gravelled roof behind the last band.
    wing(
      [
        [164.2, 3.9],
        [175.5, 6.8],
        [180, 14.4],
        [173.7, 18.2],
        [171.5, 18.9],
        [164.9, 6.1],
      ],
      70,
      [{}, {}, {}, { ground: 0.4 }, { ground: 0.4 }, { ground: 0.4 }],
      gravel,
      2,
      57.9,
    )
    // South-western wing and the low piece that joins it to the west.
    wing(
      [
        [123.4, -0.8],
        [132.2, 14.2],
        [124, 19.1],
        [125, 20.7],
        [119.8, 24],
        [118.5, 22.3],
        [110.6, 27],
        [105.8, 19.1],
        [108.7, 7.9],
      ],
      73.2,
      [
        { ground: 0.4 },
        { cuts: [terrace(4.4)] },
        { ground: 0.6 },
        { cuts: [slot(3)] },
        { ground: 0.6 },
        { cuts: [slot(1.6), terrace(5.8, 3)] },
        { ground: 0.4 },
        { cuts: [slot(3), slot(8.4)] },
        { cuts: [terrace(4.4), slot(9), terrace(13.4, 3)] },
      ],
      gravel,
      2,
      57.6,
    )
    wing(
      [
        [105.8, 19.1],
        [110.6, 27],
        [104, 30.9],
        [99.4, 23],
      ],
      66.6,
      [{ ground: 0.4 }, {}, { ground: 0.4 }, {}],
      gravel,
      1,
      57,
      [{ a: [108.3, 28.4], b: [103.6, 20.5], half: 2 }],
    )
    wing(
      [
        [97.5, 19.9],
        [104, 30.9],
        [107.8, 37.1],
        [101.6, 40.7],
        [99.4, 37],
        [95.4, 39.4],
        [93.9, 36.9],
        [89.1, 39.7],
        [81.7, 27.2],
        [82.4, 23.9],
        [93.4, 17.3],
      ],
      TOP,
      [
        { ground: 0.4 },
        { cuts: [slot(3.6)] },
        { ground: 0.4 },
        { ground: 0.4 },
        { ground: 0.4 },
        { ground: 0.4 },
        { ground: 0.4 },
        { mid: true, cuts: [slot(3), terrace(9)] },
        { ground: 0.4 },
        { mid: true, cuts: [terrace(4.4), slot(10)] },
        { ground: 0.4 },
      ],
      gravel,
      2,
      FLOOR,
      [{ a: [94.65, 38.15], b: [105, 32.4], half: 1 }],
    )
    const OVER = 62.3 // the underside of a tower that stands over a way
    const towers: [V2[], number, number?][] = [
      [
        [
          [173.7, 18.2],
          [175.4, 17.3],
          [175.7, 17.9],
          [179.1, 16],
          [179.9, 16.3],
          [181, 18.2],
          [180.8, 19],
          [177.5, 20.9],
          [170.7, 25],
          [169.2, 22.5],
          [169.8, 20.5],
        ],
        82.25,
      ],
      [
        [
          [147.4, 6.1],
          [150.7, 4.2],
          [154.8, 1.9],
          [156.5, 4.8],
          [152.6, 7.2],
          [149.2, 9.1],
          [148.4, 8.9],
          [147.2, 7],
        ],
        82.5,
      ],
      [
        [
          [160.4, -2.5],
          [164.2, 3.9],
          [161.7, 5.3],
          [158, 7.4],
          [153.9, 9.6],
          [152.6, 7.2],
          [156.5, 4.8],
          [154.3, 1.1],
        ],
        79.5,
        OVER,
      ],
      [
        [
          [177.5, 20.9],
          [178.9, 23.4],
          [172.1, 27.5],
          [170.7, 25],
        ],
        76.4,
      ],
      [
        [
          [128.7, 2.4],
          [131, 6.4],
          [134.2, 11.8],
          [134.8, 12.7],
          [132.2, 14.2],
          [126.2, 3.9],
        ],
        76.4,
        OVER,
      ],
      [
        [
          [99.4, 37],
          [101.6, 40.7],
          [97.5, 43.1],
          [97.1, 42.3],
          [95, 43.6],
          [93.8, 44.3],
          [93, 44],
          [91.9, 42.2],
          [92.1, 41.4],
          [93.2, 40.7],
        ],
        76.1,
      ],
      [
        [
          [80.4, 25],
          [82.4, 23.9],
          [82.5, 24.1],
          [82.1, 25.9],
          [81.7, 27.2],
        ],
        73.4,
      ],
      [
        [
          [93.4, 17.3],
          [95.3, 16.2],
          [97.5, 19.9],
          [96.4, 20],
          [94.7, 19.5],
        ],
        73.4,
      ],
    ]
    for (const [ring, top, floor] of towers) tower(ccw(ring), top, floor)
    // Under the tower by Aegidiistraße a covered way leads from the street into the court.
    const side: V2[] = [
      [160.4, -2.5],
      [162.7, 1.4],
      [156.5, 4.8],
      [154.3, 1.1],
    ]
    prism(m, side, up(FLOOR), up(OVER), tile)
    prism(out.hit, side, up(FLOOR), up(OVER))
    for (const [x, y, w, h] of [
      [163, 14.6, 1.6, 2.4],
      [118, 9.6, 1.5, 1.4],
      [92, 29.4, 1.5, 1.3],
    ] as const)
      box(m, [x, y, up(h > 2 ? 75.8 : 72.8)], w, w * 0.8, h, 0.53, { mat: 'paving', tint: '#ab927f', uv: 2.4 })

    // The entrance in the corner: a dark canopy and glass doors under it.
    prism(
      m,
      ccw([
        [166.2, 25.15],
        [168.2, 28.5],
        [165.6, 30.05],
        [163.3, 26.1],
      ]),
      up(62.2),
      up(62.95),
      dark,
    )
    bridge()
    hall()
    pavilion()
    steps()
    planters()
    basin()
    canopies(
      [
        [
          [120.1, 24.2],
          [125, 21.3],
          [128, 24.2],
          [121.7, 27.8],
        ],
        [
          [125, 21.3],
          [130, 18.3],
          [131.6, 22.1],
          [128, 24.2],
        ],
      ],
      (a, b) => !(a[0] === 125 && b[0] === 128) && !(a[0] === 128 && b[0] === 125),
    )
    return out

    /** A glazed room over the way into the court, bent like a greenhouse. */
    function bridge() {
      const a: V2 = [179.15, 38.6],
        b: V2 = [176.55, 48.9],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        t: V2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
        at = (s: number, d: number, z: number): V3 => [a[0] + t[0] * s + t[1] * d, a[1] + t[1] * s - t[0] * d, up(z)],
        rib: V2[] = [
          [-4.2, 62.45],
          [-4.9, 63.5],
          [-4.9, 65.3],
          [-3.9, 67.3],
          [-2, 68.4],
          [2, 68.4],
          [3.9, 67.3],
          [4.9, 65.3],
          [4.9, 63.5],
          [4.2, 62.45],
        ],
        n = fine ? 9 : 1
      prism(
        m,
        [at(0, 4.3, 0), at(l, 4.3, 0), at(l, -4.3, 0), at(0, -4.3, 0)].map(q => [q[0], q[1]] as V2),
        up(62.25),
        up(62.6),
        dark,
      )
      m.face([at(0, -4.3, 62.25), at(l, -4.3, 62.25), at(l, 4.3, 62.25), at(0, 4.3, 62.25)], dark)
      prism(
        out.hit,
        [at(0, 4.9, 0), at(l, 4.9, 0), at(l, -4.9, 0), at(0, -4.9, 0)].map(q => [q[0], q[1]] as V2),
        up(62.25),
        up(68.4),
      )
      for (let i = 0; i + 1 < rib.length; i++) {
        const [p, q] = [rib[i], rib[i + 1]],
          pane = [at(0, p[0], p[1]), at(l, p[0], p[1]), at(l, q[0], q[1]), at(0, q[0], q[1])]
        out.clear.face(pane, glass)
        out.clear.face([...pane].reverse(), glass)
        tube(m, [at(0, p[0], p[1]), at(l, p[0], p[1])], 0.06, 4, dark)
      }
      tube(m, [at(0, 4.2, 62.45), at(l, 4.2, 62.45)], 0.06, 4, dark)
      // a gutter along the ridge, ribs, and a row of windows that open
      box(m, at(l / 2, 0, 68.4), 0.35, l, 0.12, Math.atan2(t[1], t[0]) - Math.PI / 2, dark)
      for (let i = 0; i <= n; i++)
        tube(
          m,
          rib.map(q => at((i * l) / n, q[0], q[1])),
          0.05,
          4,
          dark,
        )
      if (fine)
        for (const s of [-1, 1])
          for (let i = 1; i < n; i += 2) {
            const u = (i * l) / n,
              w = l / n
            tube(
              m,
              [
                at(u + 0.1, s * 4.93, 63.75),
                at(u + w - 0.1, s * 4.93, 63.75),
                at(u + w - 0.1, s * 4.93, 65.1),
                at(u + 0.1, s * 4.93, 65.1),
                at(u + 0.1, s * 4.93, 63.75),
              ],
              0.07,
              4,
              dark,
            )
          }
      // plants stand behind the glass of the side to the street
      if (fine)
        for (let i = 0; i < 12; i++)
          lump(
            m,
            at(0.8 + i * 0.8, 3.7 - rnd() * 0.5, 63.1 + rnd() * 0.5),
            0.45 + rnd() * 0.25,
            { mat: 'foliage', tint: '#3c4a2a' },
            1.1,
            i,
            6,
          )
    }

    /** One low storey of glass under a planted roof. */
    function hall() {
      const ring: V2[] = [
          [144, 35],
          [140.2, 27.7],
          [143.4, 17],
          [149.4, 12.9],
          [158.3, 27],
        ],
        eave = 62.69,
        inner = inset(ring, () => 3.2)
      ring.forEach((_, i) => {
        const { f, l } = sideOf(ring, i)
        if (i === 3) return
        const n = Math.max(2, Math.round(l / 1.75))
        f.block(m, 0, up(58.4), l, up(COURT) + 0.38, -0.12, 0, grey)
        if (!fine) return void out.panes.add(f, 0, up(COURT) + 0.38, l, up(eave) - 0.34, -0.05, look(l, 2.5, 'shop', n, 0.68), rnd())
        for (let k = 0; k < n; k++) {
          const a = (k * l) / n,
            b = ((k + 1) * l) / n
          out.panes.add(
            f,
            a + 0.04,
            up(COURT) + 0.38,
            b - 0.04,
            up(eave) - 0.34,
            -0.05,
            { ...look(b - a - 0.08, 2.52, 'shop', 1, 0.68), frame: '#696c6c' },
            rnd(),
          )
          f.block(m, a - 0.04, up(COURT) + 0.38, a + 0.04, up(eave) - 0.34, -0.08, 0.03, grey)
        }
      })
      sweep(
        m,
        ring,
        [
          [-0.3, -0.36],
          [0.08, -0.36],
          [0.08, 0.06],
          [-0.3, 0.06],
        ],
        up(eave),
        grey,
        true,
      )
      ring.forEach((a, i) => {
        const j = (i + 1) % ring.length,
          b = ring[j]
        m.face(
          [
            [a[0], a[1], up(eave)],
            [b[0], b[1], up(eave)],
            [inner[j][0], inner[j][1], up(eave) + 1.05],
            [inner[i][0], inner[i][1], up(eave) + 1.05],
          ],
          sedum,
        )
      })
      m.face(
        inner.map(q => [q[0], q[1], up(eave) + 1.05] as V3),
        sedum,
      )
      prism(out.hit, ring, up(58.4), up(eave))
      box(m, [149, 26.6, up(eave) + 0.75], 1.7, 1.1, 0.75, -0.53, dark)
    }

    /** Over the stairs and lifts of the car park: blue-green steel, glass, a pale tent roof. */
    function pavilion() {
      const roof: V2[] = ccw([
          [126, 35.9],
          [132.4, 31.8],
          [128.2, 24.6],
          [121.6, 28.4],
        ]),
        body = inset(roof, () => 0.75),
        ground = 58.6,
        eave = 62.5,
        c: V2 = [127.05, 30.2]
      body.forEach((q, i) => {
        const { f, l } = sideOf(body, i),
          n = Math.round(l / 1.35)
        box(m, [q[0], q[1], up(ground)], 0.18, 0.18, eave - ground, 0.55, teal)
        f.block(m, 0, up(ground), l, up(COURT) - 0.25, -0.06, 0, teal)
        out.panes.add(
          f,
          0.08,
          up(COURT) - 0.25,
          l - 0.08,
          up(61.75),
          -0.03,
          { ...look(l - 0.16, 2.5, 'hall', n, 0.72), frame: '#24605f' },
          rnd(),
        )
        f.block(m, 0, up(61.75), l, up(61.92), -0.09, 0.04, teal)
        if (fine)
          for (let k = 0; k < n; k++) {
            const u0 = (k * l) / n,
              u1 = ((k + 1) * l) / n
            tube(m, [f.at(u0, up(61.9)), f.at((u0 + u1) / 2, up(eave)), f.at(u1, up(61.9))], 0.03, 4, teal)
          }
      })
      sweep(
        m,
        roof,
        [
          [-0.12, -0.14],
          [0.03, -0.14],
          [0.03, 0.05],
          [-0.12, 0.05],
        ],
        up(eave),
        teal,
        true,
      )
      const crown = roof.map(q => [c[0] + (q[0] - c[0]) * 0.3, c[1] + (q[1] - c[1]) * 0.3, up(64.5)] as V3)
      roof.forEach((a, i) => {
        const j = (i + 1) % 4,
          b = roof[j]
        m.face([[a[0], a[1], up(eave)], [b[0], b[1], up(eave)], crown[j], crown[i]], sheet)
        m.face(
          [
            [b[0], b[1], up(eave) - 0.02],
            [a[0], a[1], up(eave) - 0.02],
            [crown[i][0], crown[i][1], crown[i][2] - 0.05],
            [crown[j][0], crown[j][1], crown[j][2] - 0.05],
          ],
          teal,
        )
      })
      m.face(crown, sheet)
      prism(out.hit, body, up(ground), up(eave))
      // The open stair beside it, behind a brick parapet and a rail.
      const pit: V2[] = ccw([
        [128.9, 37.5],
        [134, 34.6],
        [132.9, 32.7],
        [127.8, 35.6],
      ])
      m.face(
        pit.map(q => [q[0], q[1], up(59.12)] as V3),
        { mat: 'plain', tint: '#1b1c1e' },
      )
      sweep(
        m,
        pit,
        [
          [-0.24, -0.9],
          [0, -0.9],
          [0, 0],
          [-0.24, 0],
          [-0.24, -0.9],
        ],
        up(59.75),
        brick,
        true,
      )
      const rail = pit.map(q => [q[0], q[1], up(60.15)] as V3)
      tube(m, [...rail, rail[0]], 0.025, 5, steel)
      for (const q of pit)
        tube(
          m,
          [
            [q[0], q[1], up(59.7)],
            [q[0], q[1], up(60.15)],
          ],
          0.022,
          5,
          steel,
        )
      prism(out.hit, pit, up(58.6), up(60.15))
    }

    /** Five broad steps from the lower to the upper court, with a rail on the southern side. */
    function steps() {
      const low: V2[] = [
          [131.8, 42.6],
          [135.5, 49.2],
        ],
        top: V2[] = [
          [136.3, 39.7],
          [140.3, 46.5],
        ],
        mix = (a: V2, b: V2, s: number): V2 => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s],
        n = 5,
        z = (i: number) => up(58.86 + (i * (59.44 - 58.86)) / (n - 1))
      for (let i = 0; i < n; i++) {
        const ring = ccw([mix(low[0], top[0], i / n), mix(low[1], top[1], i / n), top[1], top[0]])
        prism(m, ring, up(58.3), z(i), brick, { mat: 'paving-red', tint: '#9a5a48' })
        prism(out.hit, ring, up(58.3), z(i))
      }
      const rail = [0, 0.5, 1].map((s): V3 => {
        const q = mix(low[0], top[0], s)
        return [q[0], q[1], up(58.86 + s * 0.6 + 0.95)]
      })
      tube(m, rail, 0.045, 8, { mat: 'metal', tint: '#9a9d9c' }, true)
      for (const q of rail) tube(m, [[q[0], q[1], up(58.6)], q], 0.03, 6, { mat: 'metal', tint: '#9a9d9c' })
    }

    /** Round brick beds that touch each other, with stones and low plants. */
    function planters() {
      for (const [x, y, r, h] of [
        [118, 59.4, 2.1, 0.95],
        [121, 58, 1.35, 0.8],
        [117.2, 56.2, 1.6, 0.55],
      ] as const) {
        const k = fine ? 28 : 8,
          ring = Array.from({ length: k }, (_, i): V2 => [x + r * Math.cos((i / k) * Math.PI * 2), y + r * Math.sin((i / k) * Math.PI * 2)])
        prism(m, ring, up(57.2), up(58.15) + h, brick, { mat: 'soil', tint: '#8d765a' })
        sweep(
          m,
          ring,
          [
            [-0.3, 0],
            [0.03, 0],
            [0.03, 0.08],
            [-0.3, 0.08],
          ],
          up(58.15) + h,
          { mat: 'brick', tint: '#7d4538' },
          true,
        )
        prism(out.hit, ring, up(57.2), up(58.2) + h)
        if (fine)
          for (let i = 0; i < 9; i++) {
            const w = rnd() * 6.28,
              d = rnd() * (r - 0.6)
            lump(
              m,
              [x + Math.cos(w) * d, y + Math.sin(w) * d, up(58.15) + h + 0.1],
              0.16 + rnd() * 0.16,
              i % 3 ? { mat: 'foliage', tint: '#4c5f2e' } : { mat: 'stone', tint: '#9a9488' },
              0.7,
              i,
              6,
            )
          }
      }
    }

    function basin() {
      const ring = Array.from({ length: 6 }, (_, i): V2 => [
        156 + 2.75 * Math.cos((i / 6) * Math.PI * 2 + 0.25),
        42.8 + 2.75 * Math.sin((i / 6) * Math.PI * 2 + 0.25),
      ])
      sweep(
        m,
        ring,
        [
          [-0.62, -0.5],
          [0, -0.5],
          [0, 0.14],
          [-0.12, 0.24],
          [-0.5, 0.21],
          [-0.62, 0.02],
        ],
        up(59.55),
        stone,
        true,
      )
      m.face(
        inset(ring, () => 0.55).map(q => [q[0], q[1], up(59.68)] as V3),
        { mat: 'lacquer', tint: '#4f5524' },
      )
      prism(out.hit, ring, up(59.2), up(59.7))
    }
  },
})
