// Rothenburg 2, Prinzipalmarkt 19 and Ludgeristraße 116: one house of the years after the war that goes round the south
// end of Prinzipalmarkt in four fronts, with an arcade all the way. The survey has only the front on Rothenburg, cut off
// at a slant. Here the whole house: outline and depth of the arcade from the official cadastre,
// ridge and the thirteen dormers from the aerial picture and the surface model, wall and windows as the recipe had them.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { nameFor } from '../../../../../kit/names.ts'
import { lathe, prism, random, type Face } from '../../../../../kit/shapes.ts'
import type { BuildingEdit, WindowLook } from '../../../../../kit/types.ts'
import { inset, level, meet, raise, settle, sheet, up, wallOver, type Place } from './rothenburg-plan.ts'

const WALL: Paint = { mat: 'dressed', tint: '#a79e8d' },
  TRIM: Paint = { mat: 'stone', tint: '#ccc9c1' },
  PALE: Paint = { mat: 'plaster', tint: '#ddd9cf' },
  CHEEK: Paint = { mat: 'metal', tint: '#7d8388' }

// corners of the street fronts, clockwise as one walks: Rothenburg, the crossing, Prinzipalmarkt, Ludgeristraße
const C0: V2 = [174.15, 88.1],
  C1: V2 = [189.77, 101.36],
  C2: V2 = [198.57, 97.6],
  C3: V2 = [205.98, 88.17],
  C4: V2 = [207.84, 76.29],
  RUN = [C4, C3, C2, C1, C0], // counter-clockwise, as the walls are drawn
  PARTY: V2 = [193.98, 73.97], // the wall towards Ludgeristraße 115 runs from here to C4
  YARD: V2 = [179.51, 73.61], // back corner beside Rothenburg 3
  YARD2: V2 = [190.84, 82.51],
  BASE = 59,
  STREET = 59.56,
  EAVE = 75.81,
  RIDGE = 81.77,
  INNER = 77, // eaves on the yard side, and the terrace there
  DEEP = 5.85, // from the front to the ridge
  PASSAGE = 3.06,
  CEILING = STREET + 4.28,
  CROWN = STREET + 3.5,
  AT: [number, number] = [194, 88]

const ground = (x: number) => 59.4 + Math.max(0, Math.min(1, (x - 173.5) / 28)) * 0.26
const place: Place = {
  ground,
  near: [
    { top: 72.9, ring: [[167.3, 83.7], [174.2, 88.1], [179.3, 74.2], [181.5, 68.2], [172.6, 74.2]] }, // Rothenburg 3
    { top: 80.5, ring: [[193.98, 73.97], [207.84, 76.29], [208.42, 71.4], [194.5, 68.8]] }, // Ludgeristraße 115
    { top: 69.41, ring: [[179.51, 73.61], [190.84, 82.51], [191.17, 78.25], [191.38, 73.54], [191.82, 68.47], [181.5, 68.2]] }, // in the yard
  ], // prettier-ignore
  streets: [{ name: 'Rothenburg', line: [[165, 91], [190, 112]] }, { name: 'Prinzipalmarkt', line: [[190, 112], [203, 106], [213, 92]] }, { name: 'Ludgeristraße', line: [[213, 92], [213, 60]] }], // prettier-ignore
}

const EDIT: BuildingEdit = {
  style: 'town-plaster',
  wall: WALL,
  trim: TRIM,
  base: null,
  baseH: 0,
  roof: { mat: 'roof-tile', tint: '#715448' },
  floors: 4,
  ground: 4.3,
  storey: 3.9,
  bay: 2.55,
  edge: 1.2,
  win: { w: 1.4, h: 2.05, sashes: 2, transom: 0, bars: [2, 3], frame: '#e8e6df' },
  pilasters: 0, // they stand between the windows, see trims()
  surround: 'none',
  course: 'all',
  cornice: 'simple',
  dormers: 'none', // likewise
  chimneys: 0,
  skylights: 0,
  door: 'none',
}
/** The window axes that the kit works out from EDIT for a wall of this length. */
function axesOf(L: number): number[] {
  const span = L - 2.4,
    n = Math.max(1, Math.floor((span - 1.4) / 2.55 + 1.12)),
    step = n > 1 ? Math.min(2.55 * 1.4, (span - 1.4) / (n - 1)) : 0
  return Array.from({ length: n }, (_, i) => L / 2 + (i - (n - 1) / 2) * step)
}

/** Flat dormer. Its front stands `back` behind the wall line; the origin is on that line at the height of the eaves. */
function dormer(slope: number): Part {
  const p = new Part(),
    m = p.m,
    [w, back, z0, z1] = [0.85, 0.2, 0.3, 1.86],
    end = (z1 - 0.13) / slope + 0.05
  m.face([[-w, back, z0], [w, back, z0], [w, back, z1], [-w, back, z1]], CHEEK) // prettier-ignore
  m.face([[-w, end, z1], [-w, back, z0], [-w, back, z1]], CHEEK) // prettier-ignore
  m.face([[w, back, z0], [w, end, z1], [w, back, z1]], CHEEK) // prettier-ignore
  const o = 0.14
  prism(m, [[-w - o, back - o], [w + o, back - o], [w + o, end + 0.12], [-w - o, end + 0.12]], z1, z1 + 0.11, { mat: 'metal', tint: '#8f979b' }) // prettier-ignore
  m.face([[-w - o, end, z1], [w + o, end, z1], [w + o, back - o, z1], [-w - o, back - o, z1]], PALE) // prettier-ignore
  const f = sheet([-w, back], [w, back], 0).f
  p.panes.add(f, 0.12, z0 + 0.16, 2 * w - 0.12, z1 - 0.12, 0.015, { ...GLASS, w: 1.46, h: 1.3, bars: [2, 2], frame: '#e8e6df', room: 'home' }, 0.4, 3) // prettier-ignore
  return p
}
const GLASS: WindowLook = { w: 2, h: 3, sill: 0, sashes: 1, transom: 0.8, bars: [1, 1], frame: '#33373a', fw: 0.06, deep: 0.1, arch: 0, room: 'shop' } // prettier-ignore

/** The four fronts below the ceiling of the arcade, and what is set on the wall above it. */
function fronts(fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    r = random('rothenburg-2'),
    T = 0.55, // thickness of the piers
    P = 0.36, // half the width of a pier
    inner = inset(RUN, T),
    back = inset(RUN, PASSAGE),
    low = BASE,
    ends: { f: Face; L: number }[] = RUN.slice(1).map((b, i) => sheet(RUN[i], b, 0)),
    flat = (f: Face, u: number, d: number): V2 => {
      const q = f.at(u, 0, d)
      return [q[0], q[1]]
    },
    post = (ring: V2[]) => {
      prism(m, ring, low, CROWN + 0.02, WALL, false)
      prism(p.hit, ring, low, CROWN + 0.02)
      if (fine) {
        // a plain base and a flat band under the beam
        const wide = (d: number): V2[] => {
          const c: V2 = [ring.reduce((s, q) => s + q[0], 0) / ring.length, ring.reduce((s, q) => s + q[1], 0) / ring.length]
          return ring.map(q => {
            const l = Math.hypot(q[0] - c[0], q[1] - c[1])
            return [q[0] + ((q[0] - c[0]) / l) * d, q[1] + ((q[1] - c[1]) / l) * d]
          })
        }
        prism(m, wide(0.05), low, STREET + 0.42, TRIM)
      }
    }
  // piers: one between every two windows, and one at each bend
  const half = 0.7,
    mids = ends.map(({ L }) => axesOf(L).slice(1).map((u, i) => (u + axesOf(L)[i]) / 2)) // prettier-ignore
  ends.forEach(({ f }, i) => {
    for (const u of mids[i]) post([flat(f, u - P, 0), flat(f, u + P, 0), flat(f, u + P, -T), flat(f, u - P, -T)])
  })
  for (let i = 1; i < 4; i++) {
    const [a, b] = [ends[i - 1], ends[i]]
    post([flat(a.f, a.L - half, 0), RUN[i], flat(b.f, half, 0), flat(b.f, half, -T), inner[i], flat(a.f, a.L - half, -T)])
  }
  const [first, last] = [ends[0], ends[3]]
  post([flat(first.f, 0.02, 0), flat(first.f, half, 0), flat(first.f, half, -T), flat(first.f, 0.02, -T)])
  post([flat(last.f, last.L - half, 0), flat(last.f, last.L - 0.02, 0), flat(last.f, last.L - 0.02, -T), flat(last.f, last.L - half, -T)])
  // the beam over them, and the ceiling behind it
  const beam = [...RUN, ...[...inner].reverse()]
  prism(m, beam, CROWN, CEILING + 0.02, WALL, false)
  m.face(beam.map(q => up(q, CROWN)).reverse(), WALL)
  m.face([...inner, ...[...back].reverse()].map(q => up(q, CEILING)).reverse(), PALE)

  // ---- the wall behind, nearly all glass; every front has its shops
  const names = [['shoes'], ['cafe'], ['books'], ['clothes', 'optician']]
  RUN.slice(1).forEach((_, i) => {
    const { f, L } = sheet(back[i], back[i + 1], 0),
      n = Math.max(2, Math.round((L - 0.6) / 2.75)),
      step = (L - 0.6) / n,
      top = STREET + 2.86
    f.panel(m, 0, low, L, CEILING, 0, WALL)
    f.panel(p.hit, 0, low, L, CEILING, 0)
    const shops = names[i]
    for (let k = 0; k < n; k++) {
      const c = 0.3 + step * (k + 0.5),
        w = step - 0.42,
        door = k % Math.ceil(n / shops.length) === (i % 2 ? 1 : 0),
        g = ground(f.at(c, 0)[0]) + 0.03
      p.panes.add(f, c - w / 2, door ? g : g + 0.45, c + w / 2, top, 0.02, { ...GLASS, sashes: door ? 2 : 1, transom: door ? 0.78 : 0 }, r(), 0) // prettier-ignore
      if (!fine) continue
      const [a, e, v] = [c - w / 2 - 0.09, c + w / 2 + 0.09, top + 0.09]
      f.block(m, a, low, a + 0.09, v, 0, 0.1, TRIM)
      f.block(m, e - 0.09, low, e, v, 0, 0.1, TRIM)
      f.block(m, a, top, e, v, 0, 0.1, TRIM)
      if (!door) f.block(m, a, low, e, g + 0.45, 0, 0.12, TRIM)
    }
    if (!fine) return
    shops.forEach((kind, k) => {
      const text = nameFor(kind, r),
        c = (L * (k + 0.5)) / shops.length,
        at = f.at(c, STREET + 3.2, 0.03)
      p.signs.push({ text, at, bearing: bearingOf(f), w: Math.min(L / shops.length - 0.8, text.length * 0.23), h: 0.36, kind: 'letters', fg: r.pick(['#3a3a3a', '#6b2c26', '#2f4a3e']) }) // prettier-ignore
    })
  })
  // blind ends of the passage
  for (const [a, b] of [
    [back[0], RUN[0]],
    [RUN[4], back[4]],
  ]) {
    // prettier-ignore
    const { f, L } = sheet(b, a, 0),
      g = { f, L }
    g.f.panel(m, 0, low, L, CEILING, 0.04, WALL)
    g.f.panel(p.hit, 0, low, L, CEILING, 0.04)
  }

  // ---- white strips between the windows, and the dormers over them
  const slope = (RIDGE - EAVE) / DEEP,
    d = dormer(slope),
    places = [[3.4, 6.1, 8.8], [3.3, 6.05, 8.8], [3.2, 6.05], [5.85, 8.6, 11.4, 14.2, 17]] // prettier-ignore
  ends.forEach(({ f, L }, i) => {
    if (fine) {
      const v0 = CEILING + 0.42
      for (const u of [0.42, ...mids[i], L - 0.42]) f.block(m, u - 0.21, v0, u + 0.21, EAVE - 0.28, 0, 0.07, TRIM)
    }
    for (const u of places[i]) p.put(d, f.at(u, EAVE), Math.atan2(f.t[1], f.t[0]))
  })
  if (!fine) return p
  // lamps under the ceiling
  const lamp = new Part()
  lathe(
    lamp.m,
    [0, 0, -0.62],
    [
      [0, 0],
      [0.13, 0.05],
      [0.17, 0.17],
      [0.13, 0.29],
      [0.04, 0.34],
    ],
    10,
    { mat: 'glow', tint: '#fff0d2' },
  )
  lathe(
    lamp.m,
    [0, 0, -0.29],
    [
      [0.05, 0],
      [0.012, 0.03],
      [0.012, 0.29],
    ],
    6,
    { mat: 'metal', tint: '#3a3d40' },
  )
  ends.forEach(({ f }, i) => {
    mids[i].forEach((u, k) => {
      if (k % 2 === 0) p.put(lamp, f.at(u, CEILING, -(T + PASSAGE) / 2))
    })
  })
  return p
}
const bearingOf = (f: Face) => ((Math.atan2(f.n[0], f.n[1]) * 180) / Math.PI + 360) % 360

export default landmark({
  title: 'Rothenburg 2 and Prinzipalmarkt 19',
  sources: [
    'Geobasis NRW: cadastre, aerial picture and surface model 2024 (dl-de/zero-2-0)',
    'https://commons.wikimedia.org/wiki/File:Rothenburg03_ScotchSoda_B_IMG_0474a.jpg (its wall, pilasters and eaves, at the left edge)',
  ],
  at: AT,
  bearing: 180,
  z: STREET,
  build({ fine }) {
    const p = new Part(),
      // the ridge runs level round the bends, at the same distance from all fronts
      line = inset(RUN, DEEP),
      R3 = up(line[1], RIDGE),
      R2 = up(line[2], RIDGE),
      R1 = up(line[3], RIDGE),
      // it ends in a hip towards No 115, at y 79.5
      R4: V3 = [line[0][0] + ((line[1][0] - line[0][0]) * (79.5 - line[0][1])) / (line[1][1] - line[0][1]), 79.5, RIDGE],
      R0: V3 = [176.4, 82.02, RIDGE],
      // yard side of the part on Prinzipalmarkt and Ludgeristraße
      off = DEEP + (RIDGE - INNER) / ((RIDGE - EAVE) / 5.2),
      yard = inset([C4, C3, C2], off),
      n34: V2 = [C3[0] - C4[0], C3[1] - C4[1]],
      south: V2 = [PARTY[0] - C4[0], PARTY[1] - C4[1]],
      K2 = yard[1],
      K1 = meet(K2, [C2[0] - C3[0], C2[1] - C3[1]], YARD2, [C1[0] - C0[0], C1[1] - C0[1]]),
      S1 = meet(K2, n34, C4, south),
      // where the slope over the wall of No 115 is as high as the yard's eaves
      k = (INNER - EAVE) / (RIDGE - EAVE),
      rise = Math.abs((R4[0] - C4[0]) * south[1] - (R4[1] - C4[1]) * south[0]) / Math.hypot(...south),
      K3 = meet(
        K2,
        n34,
        [C4[0] + (south[1] / Math.hypot(...south)) * rise * k, C4[1] - (south[0] / Math.hypot(...south)) * rise * k],
        south,
      ),
      e = (q: V2) => up(q, EAVE),
      c = (q: V2) => up(q, INNER)
    raise(
      {
        id: 'rothenburg-2',
        z: BASE,
        foot: [C4, C3, C2, C1, C0, YARD, YARD2, K1, K2, S1],
        walls: [
          ...RUN.slice(1).map((b, i) => level(RUN[i], b, CEILING, EAVE)),
          wallOver(C0, YARD, BASE, [e(YARD), R0, e(C0)]),
          level(YARD, YARD2, BASE, EAVE),
          wallOver(YARD2, K1, BASE, [c(K1), e(YARD2)]),
          level(K1, K2, BASE, INNER),
          wallOver(K2, S1, BASE, [e(S1), c(K3), c(K2)]),
          level(S1, C4, BASE, EAVE),
        ],
        roofs: [
          [e(C4), e(C3), R3, R4],
          [e(C3), e(C2), R2, R3],
          [e(C2), e(C1), R1, R2],
          [e(C1), e(C0), R0, R1],
          [e(YARD), R1, R0],
          [e(YARD), e(YARD2), R1],
          [e(YARD2), c(K1), R1],
          [c(K1), R2, R1],
          [c(K1), c(K2), R3, R2],
          [c(K2), c(K3), R4, R3],
          [e(S1), e(C4), R4, c(K3)],
        ],
        t: { 'building:levels': '4' },
        edit: EDIT,
      },
      place,
      p,
      fine,
    )
    // the terrace in the yard, a full storey under the ridge
    p.m.solid = true
    prism(p.m, [YARD2, [191.17, 78.25], [190.98, 78.24], [191.38, 73.54], PARTY, S1, K2, K1], BASE, INNER - 0.02, { mat: 'plaster', tint: '#c9c4b8' }, { mat: 'roof-flat', tint: '#8a867e' }) // prettier-ignore
    p.m.solid = false
    p.put(fronts(fine), [0, 0, 0])
    return settle(p, AT, STREET)
  },
})
