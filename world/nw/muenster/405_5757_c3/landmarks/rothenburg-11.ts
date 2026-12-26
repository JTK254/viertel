// The corner house at Rothenburg 11 and Königsstraße: two storeys of sandstone with deep windows over shops, and a steep
// metal roof with two rows of pointed dormers, set alternately like scales. The top is flat, planted, with a glazed court.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import type { WindowLook } from '../../../../../kit/types.ts'
import { box, Face } from '../../../../../kit/shapes.ts'
import { HOUSES, SITE, without } from './rothenburg-11-plan.ts'
import { site } from './markt-parts.ts'
import { meet, sheet } from './rothenburg-plan.ts'
import { display } from './lud-auslage.ts'

/** Eaves, flat roof, and how far its edge stands back from the fronts. */
const EAVES = 12.6,
  TOP = 20.4,
  RUN = 3.2,
  PITCH = (TOP - EAVES) / RUN
const STONE: Paint = { mat: 'dressed', tint: '#a89a7f' },
  CUT: Paint = { mat: 'plain', tint: '#9c8d73' },
  PLINTH: Paint = { mat: 'dressed', tint: '#7d766a' },
  BRONZE: Paint = { mat: 'paint', tint: '#3a332d' },
  SHEET: Paint = { mat: 'metal', tint: '#7f858b' },
  SEAM: Paint = { mat: 'metal', tint: '#6a7077' },
  RIM: Paint = { mat: 'paint', tint: '#a3a6a5' },
  GUTTER: Paint = { mat: 'metal', tint: '#45484b' },
  PLANTS: Paint = { mat: 'roof-flat', tint: '#5a5451' },
  YARD: Paint = { mat: 'plaster', tint: '#bdb7ab' },
  CHEEK: Paint = { mat: 'paint', tint: '#8f9090' },
  GLASS: Paint = { mat: 'lacquer', tint: '#30353a' }
/** The outline of a dormer from its left foot over the point to the right one: half widths and heights. */
const LANCET: V2[] = [[0.98, 0], [0.95, 0.95], [0.8, 1.75], [0.48, 2.5], [0, 3.05]] // prettier-ignore
const outline = (thin: number): V2[] => {
  const r = LANCET.map(([u, v], i): V2 => [Math.max(0, u - thin * (i === 4 ? 0 : 1)), i ? v - thin * (i / 4) * 1.6 : 0.1 * Math.sign(thin)])
  return [...r.slice(0, 4).map(([u, v]): V2 => [-u, v]), ...r.reverse()]
}
/** One pointed dormer; y = 0 is its front, and its vault runs back into the slope of the roof. */
function dormer(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    big = outline(0),
    small = outline(0.13),
    deep = 0.42
  if (!fine) {
    m.face([[-0.95, 0], [0.95, 0], [0.8, 1.75], [0, 3.05], [-0.8, 1.75]].map(q => f.at(q[0], q[1], 0)), GLASS) // prettier-ignore
    return out
  }
  for (let i = 0; i + 1 < big.length; i++) {
    const [a, b, c, d] = [big[i], big[i + 1], small[i + 1], small[i]],
      back = (q: V2) => -Math.max(0, q[1]) / PITCH - 0.06
    m.face([f.at(...a, 0), f.at(...b, 0), f.at(...b, back(b)), f.at(...a, back(a))], SHEET)
    m.face([f.at(...a, 0), f.at(...d, 0), f.at(...c, 0), f.at(...b, 0)], RIM)
    m.face([f.at(...d, 0), f.at(...d, -deep), f.at(...c, -deep), f.at(...c, 0)], CHEEK)
  }
  // glass: two doors with a fixed point above them, a low pane before them as a rail
  const w = 0.66
  out.panes.add(
    f,
    -w,
    0.1,
    w,
    1.72,
    -deep,
    { w: 1.3, h: 1.6, sill: 0, sashes: 2, transom: 0, bars: [1, 1], frame: '#4a4742', fw: 0.05, deep: 0, arch: 0, room: 'office' },
    0.35,
  )
  m.face([[-0.86, 0.05], [0.86, 0.05], [0.84, 1.0], [0.68, 1.72], [0.36, 2.35], [0, 2.86], [-0.36, 2.35], [-0.68, 1.72], [-0.84, 1.0]].map(q => f.at(q[0], q[1], -deep - 0.02)), GLASS) // prettier-ignore
  f.panel(m, -w, 1.7, w, 1.77, -deep + 0.02, BRONZE)
  m.face([f.at(-0.85, 0.02, 0), f.at(0.85, 0.02, 0), f.at(0.85, 0.02, -deep), f.at(-0.85, 0.02, -deep)], SHEET)
  return out
}

/** Double door of glass between two side lights: posts, a beam under the upper light, two pulls and a step. */
function entrance(m: Mesh, f: Face, u: number) {
  for (const s of [-1, 1]) {
    f.block(m, u + s * 0.86 - 0.045, 0.03, u + s * 0.86 + 0.045, 3.5, -0.34, -0.24, BRONZE)
    f.block(m, u + s * 0.09 - 0.015, 0.75, u + s * 0.09 + 0.015, 1.75, -0.27, -0.24, RIM)
  }
  f.block(m, u - 1.35, 2.42, u + 1.35, 2.52, -0.34, -0.25, BRONZE)
  f.block(m, u - 0.03, 0.03, u + 0.03, 2.42, -0.34, -0.29, BRONZE)
  f.block(m, u - 0.86, 0.03, u + 0.86, 0.13, -0.34, -0.29, BRONZE)
  m.face([f.at(u - 1.35, 0.035, 0), f.at(u + 1.35, 0.035, 0), f.at(u + 1.35, 0.035, -0.34), f.at(u - 1.35, 0.035, -0.34)], PLINTH)
}

type Ground = {
  /** Bays with a door. */ doors: number[]
  /** Behind the glass of each bay. */ room: (i: number) => 'shop' | 'office' | 'clothes' | 'bags'
  /** Small high windows instead of shop windows. */ high?: boolean
}
/** One street front between the ends `a` (left) and `b`, with bays at `at` and its slope of roof up to the points `c`, `d`. */
function street(out: Part, a: V2, b: V2, c: V2, d: V2, at: number[], step: number, lance: Part, g: Ground, fine: boolean) {
  const m = out.m,
    { f, L } = sheet(a, b, 0),
    holes: V2[][] = [],
    look = (w: number, h: number, sashes: number, room: WindowLook['room']): WindowLook => ({
      w,
      h,
      sill: 0,
      sashes,
      transom: 0,
      bars: [1, 1],
      frame: '#3a332d',
      fw: 0.06,
      deep: 0,
      arch: 0,
      room,
    }),
    opening = (
      u0: number,
      v0: number,
      u1: number,
      v1: number,
      deep: number,
      l: WindowLook,
      seed: number,
      sill: boolean,
      goods?: 'clothes' | 'bags',
    ) => {
      if (!fine) return out.panes.add(f, u0, v0, u1, v1, 0.02, { ...l, fw: 0.09 }, seed)
      if (goods) out.on(f, display(u1 - u0, v1 - v0, goods, `${goods} ${u0.toFixed(1)}`), u0, v0, -deep)
      else out.panes.add(f, u0, v0, u1, v1, -deep, l, seed)
      holes.push([[u0, v0], [u0, v1], [u1, v1], [u1, v0]]) // prettier-ignore
      const r: V2[] = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]] // prettier-ignore
      r.forEach((q, i) => {
        const e = r[(i + 1) % 4]
        m.face([f.at(...q, 0), f.at(...e, 0), f.at(...e, -deep - 0.02), f.at(...q, -deep - 0.02)], CUT)
      })
      if (sill) {
        f.panel(m, u0 - 0.05, v0 - 0.09, u1 + 0.05, v0, 0.06, CUT)
        m.face([f.at(u0 - 0.05, v0, 0.06), f.at(u1 + 0.05, v0, 0.06), f.at(u1 + 0.05, v0 + 0.03, 0), f.at(u0 - 0.05, v0 + 0.03, 0)], CUT)
        m.face(
          [
            f.at(u0 - 0.05, v0 - 0.09, 0),
            f.at(u1 + 0.05, v0 - 0.09, 0),
            f.at(u1 + 0.05, v0 - 0.09, 0.06),
            f.at(u0 - 0.05, v0 - 0.09, 0.06),
          ],
          CUT,
        )
        out.stain('sill', f, u0 - 0.1, v0 - 0.9, u1 + 0.1, v0 - 0.09, 0.4)
      }
    }
  at.forEach((u, i) => {
    if (!fine)
      for (const v0 of [6.15, 9.45])
        out.panes.add(f, u - 1.34, v0, u + 1.34, v0 + 2.05, 0.02, { ...look(2.7, 2.05, 2, 'office'), fw: 0.12 }, u * 0.1)
    if (fine) for (const [v0, v1] of [[6.15, 8.2], [9.45, 11.5]]) for (const s of [-1, 1]) opening(u + s * 0.78 - 0.56, v0, u + s * 0.78 + 0.56, v1, 0.26, look(1.12, 2.05, 1, 'office'), u * 0.1 + v0 * 0.07 + s * 0.2, true) // prettier-ignore
    const door = g.doors.includes(i),
      r = g.room(i),
      goods = r === 'clothes' || r === 'bags' ? r : undefined,
      room = r === 'office' ? 'office' : 'shop'
    if (g.high && !door) opening(u - 1.3, 1.7, u + 1.3, 3.3, 0.26, look(2.6, 1.6, 2, room), u * 0.07, true)
    else
      opening(
        u - 1.35,
        door ? 0.03 : 0.45,
        u + 1.35,
        3.55,
        0.34,
        look(2.7, 3.1, door ? 3 : 2, room),
        room === 'office' ? u * 0.13 : 0.62,
        false,
        door ? undefined : goods,
      )
    // hidden sheet behind the glass, so that no sun shines through; behind a lit room it lies further back
    const lit = goods && !door,
      [s0, s1] = [Math.max(0.6, u - step / 2), Math.min(L - 0.6, u + step / 2)]
    if (fine && lit) f.panel(m, s0, -0.2, s1, 3.9, -1.75, BRONZE)
    if (fine) f.panel(m, s0, lit ? 3.65 : -0.2, s1, 5.9, -0.9, BRONZE)
    if (door && fine) entrance(m, f, u)
  })
  m.face([[0, -0.3], [L, -0.3], [L, EAVES], [0, EAVES]].map(q => f.at(q[0], q[1])), STONE, holes.map(h => h.map(q => f.at(...q)))) // prettier-ignore
  f.panel(out.hit, 0, 0, L, EAVES, 0, STONE)
  // the slope, cut out behind every dormer
  const up = (u: number, v: number, lift = 0): V3 => f.at(u, v, -(v - EAVES) / PITCH + lift),
    set: V2[] = [...at.map((u): V2 => [u, EAVES + 0.12]), ...at.slice(1).map((u): V2 => [u - step / 2, EAVES + 3.75])], // prettier-ignore
    ring = small()
  const slope: V3[] = [[...a, EAVES], [...b, EAVES], [...d, TOP], [...c, TOP]] // prettier-ignore
  m.face(slope, SHEET, fine ? set.map(([u, v]) => ring.map(q => up(u + q[0], v + q[1]))) : [])
  for (const [u, v] of set) out.on(f, lance, u, v, -(v - EAVES) / PITCH + 0.06)
  if (!fine) {
    f.panel(m, 0, EAVES - 0.15, L, EAVES + 0.12, 0.2, GUTTER)
    return f
  }
  // standing seams, but for those a dormer would cut
  const rise = (q: V2) => (q[0] - f.at(0, 0)[0]) * f.t[0] + (q[1] - f.at(0, 0)[1]) * f.t[1],
    [u0, u1] = [rise(c), rise(d)]
  for (let u = 0.45; u < L; u += step / 4) {
    const lo = EAVES + 0.1,
      hi = Math.min(
        TOP,
        u < u0 ? EAVES + (TOP - EAVES) * (u / u0) : TOP,
        u > u1 ? EAVES + ((TOP - EAVES) * (L - u)) / Math.max(0.01, L - u1) : TOP,
      ),
      cuts = set.filter(q => Math.abs(q[0] - u) < 1).map((q): V2 => [q[1] - 0.1, q[1] + 3.1])
    let v = lo
    for (const [p, q] of [...cuts.sort((x, y) => x[0] - y[0]), [hi, hi]]) {
      const e = Math.min(p, hi)
      if (e - v > 0.25) m.face([up(u - 0.018, v, 0.03), up(u + 0.018, v, 0.03), up(u + 0.018, e, 0.03), up(u - 0.018, e, 0.03)], SEAM)
      v = Math.max(v, q)
    }
  }
  f.block(m, -0.1, EAVES - 0.2, L + 0.1, EAVES + 0.1, -0.05, 0.3, GUTTER)
  f.block(m, 0, EAVES - 0.42, L, EAVES - 0.2, 0, 0.1, CUT)
  // plinth between the doors
  const gaps = at.filter((_, i) => g.doors.includes(i))
  ;[...gaps, L + 1.35].forEach((u, i) => f.panel(m, i ? gaps[i - 1] + 1.35 : 0, -0.3, u - 1.35, 0.42, 0.03, PLINTH))
  out.stain('ledge', f, 0, EAVES - 1.3, L, EAVES - 0.42, 0.45)
  f.panel(m, 0.6, 5.9, L - 0.6, EAVES, -0.9, BRONZE)
  return f
}
const small = () => outline(0.05).reverse()

export function build(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    NE: V2 = [0, 0],
    NW: V2 = [28.46, 0],
    SE: V2 = [-6.57, 23.17],
    SW: V2 = [15.9, 31.98],
    lance = dormer(fine),
    set = (n: number, first: number, step: number) => Array.from({ length: n }, (_, i) => first + i * step)
  // edge of the flat roof: every front pushed back by RUN
  const inner = (a: V2, b: V2): [V2, V2] => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        t: V2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
      return [[a[0] - t[1] * RUN, a[1] + t[0] * RUN], t]
    },
    [n0, nt] = inner(NE, NW),
    [e0, et] = inner(SE, NE),
    [s0, st] = inner(SW, SE),
    ne = meet(n0, nt, e0, et),
    se = meet(e0, et, s0, st),
    nw: V2 = [28.06, RUN],
    sw: V2 = [17.1, 28.8]
  const north = street(
      out,
      NE,
      NW,
      ne,
      nw,
      set(7, 3.7, 3.65),
      3.65,
      lance,
      { doors: [1, 5], room: i => (i < 3 ? 'clothes' : i < 5 ? 'office' : 'bags') },
      fine,
    ),
    east = street(out, SE, NE, se, ne, set(6, 3.04, 3.6), 3.6, lance, { doors: [3], room: () => 'office' }, fine)
  street(out, SW, SE, sw, se, set(6, 3.05, 3.6), 3.6, lance, { doors: [1], room: () => 'office', high: true }, fine)
  const sign = (f: Face, text: string, u: number, w: number) =>
    out.signs.push({
      text,
      at: f.at(u, 4.55, 0.05),
      bearing: (Math.atan2(f.n[0], f.n[1]) * 180) / Math.PI,
      w,
      h: 0.5,
      kind: 'letters',
      fg: '#38322c',
    })
  if (fine) {
    sign(north, 'Kleiderwerk', 7.35, 3.6)
    sign(north, 'Ranzen', 21.95, 2.3)
    sign(east, 'Bankhaus Taler', 13.8, 4.2)
  }
  // walls to the yard and to the neighbours as the survey has them, all up to the flat roof
  for (const w of without('00009OwC', '00009OwC/39', '00009OwC/40', '00009OwC/41', '00009OwC/42', '00009OwC/43', '00009OwC/38'))
    m.face(
      w.map(q => [q[0], q[1], q[2] > 1 ? TOP : q[2]] as V3),
      YARD,
    )
  const party = (a: V2, b: V2, over: V2, atA: boolean) =>
    m.face(atA ? [[...a, -0.2], [...b, -0.2], [...b, TOP], [...over, TOP], [...a, EAVES]] : [[...a, -0.2], [...b, -0.2], [...b, EAVES], [...over, TOP], [...a, TOP]], YARD) // prettier-ignore
  party(NW, [27.47, 7.75], nw, true)
  party([18.69, 24.59], SW, sw, false)
  // the flat top: planted, with a pale edge, the glazed court and a small hut
  const foot = HOUSES['00009OwC'].foot as V2[],
    yard = foot.filter(q => q[0] > 17 && q[1] > 7 && q[1] < 27),
    from = yard.findIndex(q => q[0] === 27.47),
    round = [...yard.slice(from), ...yard.slice(0, from)]
  m.face(
    [ne, nw, ...round, sw, se].map(q => [q[0], q[1], TOP] as V3),
    PLANTS,
  )
  for (const [a, b] of [
    [ne, nw],
    [se, ne],
    [sw, se],
  ] as [V2, V2][]) {
    const { f, L } = sheet(a, b, 0)
    if (fine) f.block(m, 0, TOP - 0.12, L, TOP + 0.3, -0.35, 0.04, RIM)
    else f.panel(m, 0, TOP - 0.12, L, TOP + 0.3, 0.04, RIM)
  }
  const court: V2[] = [[7.66, 17.53], [8.2, 10.05], [15.49, 10.58], [14.94, 18.06]] // prettier-ignore
  m.face(
    court.map(q => [q[0], q[1], TOP + 0.06] as V3),
    GLASS,
  )
  if (fine) {
    court.forEach((a, i) => {
      const b = court[(i + 1) % 4],
        { f, L } = sheet(a, b, 0)
      f.block(m, -0.4, TOP, L + 0.4, TOP + 0.4, 0, 0.4, RIM)
      f.panel(m, 0, TOP, L, TOP + 0.4, 0, RIM)
    })
    box(m, [22.2, 8.4, TOP], 3, 2.4, 2.1, 0, YARD)
  }
  return out
}

export default landmark({
  title: 'Corner house with pointed dormers, Rothenburg 11',
  sources: [
    'https://commons.wikimedia.org/wiki/File:K%C3%B6nigsstra%C3%9Fe_59_WestfVereinsdruckerei_A_IMG_0833.jpg',
    'https://commons.wikimedia.org/wiki/File:K%C3%B6nigsstra%C3%9Fe_59_WestfVereinsdruckerei_B_IMG_0834.jpg',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Rothenburg,_Weltuhr_mit_Glockenspiel_--_2018_--_1790.jpg',
    'Geobasis NRW: building models, aerial pictures and terrain',
  ],
  ...site(...SITE),
  build: ({ fine }) => build(fine),
})
