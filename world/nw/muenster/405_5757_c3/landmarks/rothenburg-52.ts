// Rothenburg 52: a low white house with a flat roof between two tall neighbours. Its upper floor leans a hand's breadth out over the shop.
//
// Heights and widths come from two photos of No 51 that show it at an angle, solved together with the corners of the survey; the right
// third is only seen at a flat angle, there the even spacing of the five windows helped. The survey has the front 0.2 m farther back.
import { mould } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, tube } from '../../../../../kit/shapes.ts'
import { shine } from './markt-laden.ts'
import { BLACK, F, front, houseNo, name, reveal, site, type Win, windowOf } from './markt-parts.ts'
import { HOUSES, SITE } from './rothenburg-52-plan.ts'

/** How far upper floor and shop front stand before the line of the survey. */
const UP = 0.2,
  LOW = 0.05,
  /** Left and right end, and where the left end bends back to the neighbour. */ A = -1.1,
  B = 10.04,
  BEND = -0.17,
  LINE = 3.9,
  TOP = 8.2,
  ROOF = 8.17,
  AXES = [1.03, 2.76, 4.48, 6.2, 7.92],
  WALL: Paint = { mat: 'plain', tint: '#e0e0da' },
  SHADE: Paint = { mat: 'plain', tint: '#cacac4' },
  PLINTH: Paint = { mat: 'plaster', tint: '#6b6a68' },
  SHEET: Paint = { mat: 'paint', tint: '#9a9c9b' },
  FLAT: Paint = { mat: 'roof-flat', tint: '#93948a' },
  STEEL: Paint = { mat: 'metal', tint: '#b9bcbd' },
  GREY: Paint = { mat: 'paint', tint: '#8d9290' }
const paint = (tint: string): Paint => ({ mat: 'paint', tint })

function upper(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    spots = AXES.map((u, i) => ({
      u,
      v: 5.6,
      win: windowOf(
        {
          w: 1.07,
          h: 2.02,
          p: WALL,
          bars: [2, 4],
          sashes: 2,
          transom: 0,
          frame: '#e4e4de',
          fw: 0.075,
          deep: 0.19,
          sillOut: [0.09, 0.05, 0.05],
          seed: 5 + i * 3,
        },
        fine,
      ),
    }))
  front(out, [[BEND, LINE], [B, LINE], [B, TOP], [BEND, TOP]], WALL, spots, fine) // prettier-ignore
  // the left end bends back; both ends return to the neighbours
  const p: V2 = [A, UP - 0.1],
    l = Math.hypot(BEND - A, p[1]),
    t: V3 = [(BEND - A) / l, -p[1] / l, 0],
    f = new Face([A, p[1], 0], [t[1], -t[0], 0], t)
  f.panel(m, 0, LINE, l, TOP, 0, WALL)
  m.face([[A, 0.3, LINE - 0.16], [A, p[1], LINE - 0.16], [A, p[1], TOP + 0.2], [A, 0.3, TOP + 0.2]], SHADE) // prettier-ignore
  m.face([[B, 0, LINE - 0.16], [10.33, UP + 0.05, LINE - 0.16], [10.33, UP + 0.05, TOP + 0.2], [B, 0, TOP + 0.2]]) // prettier-ignore
  const CORNICE: V2[] = [[0, -0.13], [0.04, -0.11], [0.06, -0.01], [0.13, 0.06], [0.13, 0.13], [0.15, 0.14]], // prettier-ignore
    COPING: V2[] = [[0.15, 0.13], [0.17, 0.16], [0.17, 0.24], [-0.32, 0.27], [-0.32, 0.0]], // prettier-ignore
    STRING: V2[] = [[0, -0.16], [0.03, -0.16], [0.035, -0.1], [0.075, -0.07], [0.075, 0], [0, 0.03]] // prettier-ignore
  for (const [q, pr, v] of [
    [CORNICE, WALL, TOP],
    [COPING, SHEET, TOP],
    [STRING, WALL, LINE],
  ] as const) {
    if (!fine && q === STRING) continue
    mould(m, F, [[BEND, v], [B, v]], fine ? q : [q[0], q[q.length - 2], q[q.length - 1]], pr) // prettier-ignore
    mould(m, f, [[0, v], [l, v]], fine ? q : [q[0], q[q.length - 2], q[q.length - 1]], pr) // prettier-ignore
    if (fine) for (const [g, u, s] of [[f, 0, 0], [F, B, 1]] as const) { const e = q.map(([d, z]) => g.at(u, v + z, d)); m.face(s ? e.reverse() : e) } // prettier-ignore
  }
  if (!fine) return out
  // soffit over the shop, flat panels under the windows
  m.face([[A, p[1], LINE - 0.16], [A, UP, LINE - 0.16], [B, UP, LINE - 0.16], [B, 0, LINE - 0.16], [BEND, 0, LINE - 0.16]], SHADE) // prettier-ignore
  for (const u of AXES) F.block(m, u - 0.63, 4.53, u + 0.62, 5.07, 0, 0.035, WALL)
  for (const u of AXES) out.stain('sill', F, u - 0.63, 4.1, u + 0.62, 4.53, 0.35)
  out.stain('ledge', F, BEND, 7.5, B, 8.07, 0.3)
  // the white back of the parapet
  m.face([[B, 0.32, ROOF], [A, 0.32, ROOF], [A, 0.32, TOP + 0.05], [B, 0.32, TOP + 0.05]], SHADE) // prettier-ignore
  return out
}

// ---- the shop ---------------------------------------------------------------------------------------------------
type Gap = readonly [u0: number, v0: number, u1: number, v1: number, deep: number]
const NICHE: Gap = [-0.93, 0.02, -0.38, 1.95, 0.3],
  DOOR: Gap = [0.28, 0.02, 1.69, 3.7, 0.14],
  SHOW: readonly Gap[] = [[2.13, 0.2, 4.57, 3.02, 0.2], [4.89, 0.2, 6.52, 3.02, 0.36], [6.79, 0.2, 9.06, 3.02, 0.2]] // prettier-ignore
const gap = ([u0, v0, u1, v1]: Gap): V2[] => { const w = (u1 - u0) / 2; return [[-w, 0], [w, 0], [w, v1 - v0], [-w, v1 - v0]] } // prettier-ignore
function shop(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    all = [NICHE, DOOR, ...SHOW]
  front(out, [[A - 0.06, -0.15], [B, -0.15], [B, LINE - 0.16], [A - 0.06, LINE - 0.16]], WALL, all.map(g => ({ u: (g[0] + g[2]) / 2, v: g[1], win: { part: new Part(), ring: gap(g) } satisfies Win })), fine) // prettier-ignore
  m.face([[A - 0.06, 0.2, -0.15], [A - 0.06, 0, -0.15], [A - 0.06, 0, LINE], [A - 0.06, 0.2, LINE]], SHADE) // prettier-ignore
  m.face([[B, 0, -0.15], [10.33, UP - LOW, -0.15], [10.33, UP - LOW, LINE], [B, 0, LINE]]) // prettier-ignore
  if (!fine) {
    F.panel(m, ...(NICHE.slice(0, 4) as [number, number, number, number]), 0.01, GREY)
    for (const g of [DOOR, ...SHOW]) F.panel(m, g[0], g[1], g[2], g[3], 0.01, paint('#3a3d3e'))
    F.panel(m, 1.9, -0.15, B, 0.2, 0.02, PLINTH)
    return out
  }
  for (const g of all) {
    const q = new Part()
    reveal(q.m, gap(g), g[4], WALL)
    out.put(q, F.at((g[0] + g[2]) / 2, g[1], 0))
  }
  // grey door in the niche
  F.panel(m, NICHE[0], NICHE[1], NICHE[2], NICHE[3], -0.29, GREY)
  F.block(m, NICHE[2] - 0.1, 0.95, NICHE[2] - 0.07, 1.1, -0.29, -0.25, STEEL)
  // white strips beside the glass door, the door itself with its frosted leaves
  for (const [a, b] of [
    [0.15, 0.28],
    [1.69, 1.82],
  ])
    F.block(m, a, 0, b, LINE - 0.18, 0, 0.03, WALL)
  F.panel(m, DOOR[0], 0.06, DOOR[2], 2.22, -0.13, paint('#8c9896'))
  F.panel(m, 0.985, 0.06, 0.993, 2.22, -0.127, paint('#4b5150'))
  F.panel(m, DOOR[0], 2.215, DOOR[2], 2.235, -0.125, paint('#4b5150'))
  for (const [a, b] of [
    [0.3, 0.46],
    [0.84, 1.14],
    [1.55, 1.68],
  ])
    F.block(m, a, 2.18, b, 2.3, -0.13, -0.1, STEEL)
  F.block(m, 0.84, 0.03, 1.14, 0.12, -0.13, -0.1, STEEL)
  for (const u of [0.92, 1.06]) {
    tube(m, [F.at(u, 0.75, -0.07), F.at(u, 1.38, -0.07)], 0.013, 5, STEEL)
    for (const v of [0.8, 1.33]) F.block(m, u - 0.01, v - 0.01, u + 0.01, v + 0.01, -0.13, -0.07, STEEL)
  }
  out.clear.face(
    [F.at(DOOR[0], 2.24, -0.13), F.at(DOOR[2], 2.24, -0.13), F.at(DOOR[2], DOOR[3], -0.13), F.at(DOOR[0], DOOR[3], -0.13)],
    'plain',
  )
  // shop windows in black frames over a grey step
  F.block(m, 1.95, -0.15, 9.9, 0.17, 0, 0.05, PLINTH)
  for (const [u0, v0, u1, v1, deep] of SHOW) {
    const d = -deep + 0.02
    F.block(m, u0, v0 - 0.05, u1, v0 + 0.02, -deep, 0.09, PLINTH)
    for (const [a, b, c, e] of [
      [u0, v0, u0 + 0.07, v1],
      [u1 - 0.07, v0, u1, v1],
      [u0 + 0.07, v0, u1 - 0.07, v0 + 0.09],
      [u0 + 0.07, v1 - 0.07, u1 - 0.07, v1],
    ])
      F.block(m, a, b, c, e, d - 0.05, d + 0.03, BLACK)
    out.clear.face(
      [F.at(u0 + 0.07, v0 + 0.09, d), F.at(u1 - 0.07, v0 + 0.09, d), F.at(u1 - 0.07, v1 - 0.07, d), F.at(u0 + 0.07, v1 - 0.07, d)],
      'plain',
    )
  }
  room(out)
  // white light box at right angles to the wall, letters, number
  const BOX = paint('#e2e2de')
  box(m, [1.9, -0.42, 3.0], 0.11, 0.62, 0.72, 0, BOX, true)
  F.block(m, 1.88, 3.6, 1.92, 3.64, 0, 0.12, BLACK)
  for (const s of [-1, 1])
    out.signs.push({
      text: 'Klarblick',
      at: [1.9 + s * 0.058, -0.42, 3.24],
      bearing: s > 0 ? 90 : 270,
      w: 0.54,
      h: 0.15,
      kind: 'letters',
      fg: '#2f3231',
    })
  for (const s of [-1, 1]) { const e = new Face([1.9 + s * 0.056, -0.42, 3.5], [s, 0, 0]); for (const k of [-1, 1]) m.face(Array.from({ length: 8 }, (_, i) => e.at(k * 0.1 + Math.cos((i / 4) * Math.PI) * 0.075, Math.sin((i / 4) * Math.PI) * 0.06, 0.002)), paint('#2f3231')) } // prettier-ignore
  name(out, 'Klarblick', 6.21, 3.33, 1.75, 0.42, '#6f7270', 0.012)
  name(out, 'Klarblick', 6.2, 3.35, 1.75, 0.42, '#262827', 0.035)
  houseNo(out, '52', 9.45, 2.8, 0.012, 0.22)
  return out
}
/** An optician's: white shelves with rows of glasses, long tables, round lamps. What lies behind the glass is invented. */
function room(out: Part) {
  const inside = new Part(),
    m = inside.m,
    [u0, u1, y0, y1, z1] = [0.1, 9.5, 0.4, 3.3, 3.74],
    wall = paint('#4a4b4a'),
    quad = (a: V2, b: V2, v0: number, v1: number, p: Paint) => m.face([[...a, v0], [...b, v0], [...b, v1], [...a, v1]] as V3[], p) // prettier-ignore
  m.face([[u0, 0.13, 0.14], [u1, 0.13, 0.2], [u1, y1, 0.42], [u0, y1, 0.42]], paint('#4f4a45')) // prettier-ignore
  m.face([[u0, 0.13, z1], [u0, y1, z1], [u1, y1, z1], [u1, 0.13, z1]], paint('#353635')) // prettier-ignore
  quad([u0, y1], [u1, y1], 0, z1, wall)
  quad([u0, y0 - 0.2], [u0, y1], 0, z1, wall)
  quad([u1, y1], [u1, y0 - 0.2], 0, z1, wall)
  for (let i = 0; i < 7; i++) {
    const a = 0.75 + i * 1.22
    quad([a, y1 - 0.08], [a + 1.05, y1 - 0.08], 0.75, 2.55, paint('#a9aaa6'))
    quad([a, y1 - 0.1], [a + 1.05, y1 - 0.1], 2.55, 2.62, { mat: 'glow', tint: '#fff4de' })
    for (let k = 0; k < 5; k++)
      for (let j = 0; j < 3; j++)
        quad(
          [a + 0.14 + j * 0.29, y1 - 0.09],
          [a + 0.34 + j * 0.29, y1 - 0.09],
          0.98 + k * 0.32,
          1.05 + k * 0.32,
          paint(['#2b2b2b', '#5a3b28', '#3c4650'][(i + k + j) % 3]),
        )
  }
  for (const [a, b, y] of [
    [2.5, 4.3, 1.7],
    [5.2, 6.3, 2.0],
    [6.9, 8.8, 1.6],
  ]) {
    box(m, [(a + b) / 2, y, 1.0], b - a, 0.6, 0.06, 0, paint('#c9a271'))
    box(m, [(a + b) / 2, y, 0.3], b - a - 0.5, 0.36, 0.7, 0, paint('#cfcfca'))
    for (let x = a + 0.25; x < b - 0.1; x += 0.34) box(m, [x, y - 0.05, 1.06], 0.2, 0.3, 0.05, 0, paint('#efefec'))
  }
  for (const u of [3.0, 3.9, 5.7, 7.4, 8.3]) {
    lathe(
      m,
      [u, 1.75, 2.45],
      [
        [0.19, 0],
        [0.12, 0.12],
        [0.02, 0.16],
      ],
      8,
      paint('#3a3d3f'),
    )
    lathe(
      m,
      [u, 1.75, 2.46],
      [
        [0.001, 0],
        [0.17, 0.001],
      ],
      8,
      { mat: 'glow', tint: '#fff1d6' },
    )
  }
  out.put(shine(inside, 0, 1.7), [0, 0, 0])
  // hidden skins against the sun
  for (const e of [0.05, 0.25]) out.m.face([[u0 - 0.2, 0.1, z1 + e], [u0 - 0.2, y1 + 0.2, z1 + e], [u1 + 0.2, y1 + 0.2, z1 + e], [u1 + 0.2, 0.1, z1 + e]], SHADE) // prettier-ignore
  out.m.face([[u1 + 0.1, y1 + 0.2, 0], [u0 - 0.1, y1 + 0.2, 0], [u0 - 0.1, y1 + 0.2, z1 + 0.3], [u1 + 0.1, y1 + 0.2, z1 + 0.3]], SHADE) // prettier-ignore
}

// ---- roof and rear ------------------------------------------------------------------------------------------------
function rest(out: Part, fine: boolean) {
  const m = out.m,
    foot: V2[] = [[8.29, 15.9], [8.25, 16.15], [0.43, 15.86], [-0.58, 15.82]], // prettier-ignore
    wall: Paint = { mat: 'plaster', tint: '#c3c0b6' }
  const side = (p: V2, q: V2, z0: number, z1: number, rows: readonly number[]) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      t: V3 = [(q[0] - p[0]) / l, (q[1] - p[1]) / l, 0],
      f = new Face([p[0], p[1], 0], [t[1], -t[0], 0], t),
      n = l > 1.5 ? Math.max(1, Math.floor(l / 1.9)) : 0
    f.panel(m, 0, z0, l, z1, 0, wall)
    f.panel(out.hit, 0, -0.3, l, Math.min(4, z1), 0, 'plain')
    if (fine || l > 4)
      for (const v of rows)
        for (let i = 0; i < n; i++)
          out.panes.add(
            f,
            (l * (i + 0.5)) / n - 0.5,
            v,
            (l * (i + 0.5)) / n + 0.5,
            v + 1.5,
            0.03,
            {
              w: 1,
              h: 1.5,
              sill: 0,
              sashes: 2,
              transom: 0.7,
              bars: [1, 1],
              frame: '#dcdcd6',
              fw: 0.06,
              deep: 0.1,
              arch: 0,
              room: 'office',
            },
            ((i * 7 + v) * 0.137) % 1,
          )
  }
  side([10.36, 0], foot[0], 4.4, ROOF, [])
  side(foot[0], foot[1], 4.4, ROOF, [])
  side(foot[1], foot[2], 4.4, ROOF, [5.4])
  side(foot[2], foot[3], 0, ROOF, [])
  side(foot[3], [0, 0], 0, ROOF, [])
  m.face([[A, UP * -1 + 0.12, ROOF], [B, -UP + 0.12, ROOF], [10.36, 0, ROOF], ...foot.map((q): V3 => [q[0], q[1], ROOF])], FLAT) // prettier-ignore
  const low = HOUSES['14e10e96'].foot,
    turn = low.reduce((s, p, i) => s + p[0] * low[(i + 1) % low.length][1] - p[1] * low[(i + 1) % low.length][0], 0) > 0,
    ring = turn ? low : [...low].reverse()
  if (fine) ring.forEach((p, i) => side(p, ring[(i + 1) % ring.length], -0.2, 4.6, [1]))
  else ring.forEach((p, i) => side(p, ring[(i + 1) % ring.length], -0.2, 4.6, []))
  m.face(
    ring.map((p): V3 => [p[0], p[1], 4.53]),
    FLAT,
  )
  if (!fine) return
  // a skylight and the opening of a small light well, as the aerial picture shows them
  box(m, [1.45, 6.9, ROOF], 1.3, 0.8, 0.35, 0.8, SHEET, true)
  box(m, [8.1, 8.8, ROOF], 1.9, 3.0, 0.25, 0, { mat: 'plaster', tint: '#b5b3aa' }, true)
  m.face([[7.3, 7.45, ROOF + 0.255], [8.9, 7.45, ROOF + 0.255], [8.9, 10.15, ROOF + 0.255], [7.3, 10.15, ROOF + 0.255]], paint('#33352f')) // prettier-ignore
}

export function build(fine: boolean): Part {
  const out = new Part()
  out.put(upper(fine), [0, -UP, 0])
  out.put(shop(fine), [0, -LOW, 0])
  rest(out, fine)
  // hidden sheet that keeps the sun out of the hollow upper floor
  if (fine) out.m.face([[A, 0.45, 3.8], [A, 0.45, ROOF - 0.05], [B, 0.45, ROOF - 0.05], [B, 0.45, 3.8]], SHADE) // prettier-ignore
  return out
}

export default landmark({
  title: 'Rothenburg 52',
  sources: [
    'https://commons.wikimedia.org/wiki/File:Rothenburg_51,_1,_Mitte,_M%C3%BCnster.jpg',
    'https://commons.wikimedia.org/wiki/File:Rothenburg_51,_2,_Altstadt,_M%C3%BCnster.jpg',
    'https://commons.wikimedia.org/wiki/File:Rothenburg53-54_Geschaeftshaus_A_IMG_0406a.jpg',
    'Geobasis NRW: building models, terrain and aerial pictures',
  ],
  ...site(...SITE),
  build: ({ fine }) => build(fine),
})
