// The former Blücher barracks, Einsteinstraße 40–44: three wings of three storeys under hipped roofs, cream plaster over a dark red plinth, sandstone round
// every window. Axes and dormers were counted on an aerial photo and on street pictures. The eastern wing reaches into the next block in the north, where
// the surveyed one is hidden. Fences, gates and the porter's lodge are not modelled.
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, lathe, prism, random, tube } from '../../../../../kit/shapes.ts'
import { coping, core, DARK, far, inset, PANE, quad, side } from './bauteile.ts'
import { groundAt } from './boden.ts'
import { hedgerow } from './wiese.ts'
import { afar } from './ferne.ts'
import { slabs } from './platten.ts'
import { cypress, yew } from './zypresse.ts'

/** Where the plinth ends, the lower edges of the sandstone frames, where the wall ends. Read off street pictures whose cameras were solved against the
 *  surveyed roofs: the eastern wing stands lower in its yard than the others. */
type Levels = { foot: number; rows: readonly number[]; top: number }
const WEST: Levels = { foot: 2.35, rows: [3.15, 6.15, 9.65], top: 12.72 },
  EAST: Levels = { foot: 1.35, rows: [2.1, 5.68, 9.22], top: 12.45 },
  O: V2 = [140, 210],
  Z = 60.69,
  at = (x: number, y: number): V2 => [x - O[0], y - O[1]],
  PLASTER: Paint = { mat: 'plaster', tint: '#ccc8b4', uv: 1.3 },
  PLINTH: Paint = { mat: 'brick', tint: '#5b3f3a', uv: 1.2 },
  SAND: Paint = { mat: 'stone', tint: '#a59b85' },
  TILE: Paint = { mat: 'roof-slate', tint: '#736a61' },
  EAVE: Paint = { mat: 'paint', tint: '#8f8773' },
  LEAD: Paint = { mat: 'metal', tint: '#5f5d58' },
  STRIP: Paint = { mat: 'plaster', tint: '#a59b85', uv: 1.3 },
  /** Downpipes painted like the wall. */ PIPE: Paint = { mat: 'paint', tint: '#b5b09c' },
  SPACE = 3.03,
  /** Lids, boards and slates of the dormers, light sheet round their feet. */ LID: Paint = { mat: 'roof-flat', tint: '#5f6461' },
  BOARD: Paint = { mat: 'paint', tint: '#6a6258' },
  SLATE: Paint = { mat: 'roof-slate', tint: '#5f6364' },
  SHEET: Paint = { mat: 'paint', tint: '#a9afad' },
  GUTTER: Paint = { mat: 'metal', tint: '#8a867b' },
  /** The low fence that holds the snow. */ GRID: Paint = { mat: 'paint', tint: '#8d918f' }

/** How a roof climbs behind its wall, each point as metres behind the wall and height: a flatter foot, then the main slope up to the ridge. Medians of the
 *  official surface model along every wing; two street pictures of the eastern wing say the same within 5 cm. */
type Slope = readonly [V2, V2, V2]
const EASTERN: Slope = [[-0.55, 12.36], [2, 13.91], [8.29, 18.87]], // prettier-ignore
  GABLE: Slope = [[-0.55, 12.36], [0.9, 13.26], [5.45, 18.87]], // prettier-ignore
  WESTERN: Slope = [[-0.55, 12.59], [1.6, 14.03], [7.03, 18.63]], // prettier-ignore
  WHIP: Slope = [[-0.55, 12.59], [1.6, 14.03], [7.2, 18.63]], // prettier-ignore
  SOUTHERN: Slope = [[-0.5, 12.61], [1, 13.66], [4.37, 17.05]], // prettier-ignore
  climb = (s: Slope, y: number) => {
    const [a, b] = y < s[1][0] ? [s[0], s[1]] : [s[1], s[2]]
    return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0])
  },
  /** The way back: how far behind the wall a slope reaches a height. */
  behind = (s: Slope, z: number) => {
    const [a, b] = z < s[1][1] ? [s[0], s[1]] : [s[1], s[2]]
    return a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1])
  }
/** A dormer under a level lid: how wide the lid is, how far its front edge stands behind the wall, how high it lies. With `cut` the roof before it is
 *  cut out down to the gutter, so that one can climb out of a tall window. Read off the orthophoto, the surface model and two street pictures. */
type Kind = { w: number; front: number; top: number; cut?: boolean; dark?: boolean }
const PLAIN: Kind = { w: 2.3, front: 0.95, top: 14.93 },
  ESCAPE: Kind = { ...PLAIN, cut: true },
  GABLED: Kind = { w: 2.2, front: 0.5, top: 14.66, cut: true },
  SOUTH: Kind = { w: 2.1, front: 0.42, top: 14.96 },
  NORTH: Kind = { w: 2.1, front: 0.9, top: 14.75 },
  /** Two street pictures show its boards and cheeks far darker than the tiles, unlike those of the eastern wing. */ WEST_: Kind = {
    w: 1.65,
    front: 0.49,
    top: 14.45,
    dark: true,
  },
  /** Where a cut ends before the gutter, and how far the body of a dormer stands behind the edges of its lid. */ LIP = -0.42,
  body = (k: Kind): V2 => [k.w / 2 - 0.08, k.front + 0.12]

/** A window with its frame, 1.35 by 2.25 m over all if nothing else is said: white casements with a bar across. Zero is the lower left corner of the frame. */
function window(fine: boolean, W = 1.35, H = 2.25, sashes = 2): Part {
  const p = new Part(),
    m = p.m,
    f = new Face([0, 0, 0], [0, -1, 0]),
    e = 0.18,
    low = H < 1.5 // the ones under the eaves of the staircases have one row of panes
  if (!fine) {
    m.face(quad(f, 0, 0, W, H, 0.02), SAND)
    p.panes.add(
      f,
      e,
      e,
      W - e,
      H - e,
      0.04,
      { ...PANE, sashes, transom: low ? 0 : 0.77, bars: [1, low ? 1 : 3], frame: '#e6e6e0', fw: 0.1, room: 'dark' },
      0.4,
    )
    return p
  }
  for (const [u0, v0, u1, v1, d] of [
    [0, e, e, H - e, 0.04],
    [W - e, e, W, H - e, 0.04],
    [0, H - e, W, H, 0.04],
    [-0.05, 0, W + 0.05, e, 0.09],
  ])
    f.block(m, u0, v0, u1, v1, -0.16, d, SAND)
  p.panes.add(
    f,
    e,
    e,
    W - e,
    H - e,
    -0.12,
    { ...PANE, sashes, transom: low ? 0 : 0.77, bars: [1, low ? 1 : 3], frame: '#e6e6e0', fw: 0.08 },
    0.4,
  )
  p.stain('sill', f, 0, -0.8, W, -0.02, 0.5)
  return p
}
/** A dormer on its slope. Zero is on the wall below its middle, y runs into the house. */
function dormer(s: Slope, k: Kind, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    [b, y] = body(k),
    [h, top, under] = [k.w / 2, k.top, k.top - 0.26],
    low = k.cut ? climb(s, LIP) + 0.02 : climb(s, y),
    f = new Face([-b, y, 0], [0, -1, 0]),
    [board, slate]: Paint[] = k.dark ? [{ mat: 'paint', tint: '#38342f' }, { mat: 'roof-slate', tint: '#43443f' }] : [BOARD, SLATE],
    /** One side of something, and its mirror image on the other. */
    both = (x: number, e: V2[], paint: Paint) => {
      m.face(e.map(([q, z]) => [x, q, z] as V3), paint) // prettier-ignore
      m.face(e.map(([q, z]) => [-x, q, z] as V3).reverse(), paint) // prettier-ignore
    },
    onRoof = (x0: number, x1: number, y0: number, y1: number, up: number) =>
      m.face([[x0, y0, climb(s, y0) + up], [x1, y0, climb(s, y0) + up], [x1, y1, climb(s, y1) + up], [x0, y1, climb(s, y1) + up]], SHEET) // prettier-ignore
  m.face(quad(f, 0, low - 0.05, 2 * b, under), slate)
  const W = k.cut ? 1.2 : k.w > 2 ? 1.1 : 0.9,
    sill = low + (k.cut ? 0.2 : 0.13),
    head = Math.min(sill + 1.45, under - 0.14)
  p.panes.add(
    f,
    b - W / 2,
    sill,
    b + W / 2,
    head,
    0.02,
    { ...PANE, sashes: 2, transom: k.cut ? 0.5 : 0, frame: '#dcdcd6', fw: 0.07, room: 'dark' },
    0.3,
  )
  // the cheeks, slated as well
  const e = behind(s, under)
  both(b, [[y, climb(s, y)], ...(y < s[1][0] && s[1][0] < e ? [s[1]] : []), [e, under], [y, under]], slate)
  // the lid with boards round it
  const end = behind(s, top)
  m.face([[-h, k.front, top], [h, k.front, top], [h, end, top], [-h, end, top]], LID) // prettier-ignore
  m.face([[-h, k.front, under], [h, k.front, under], [h, k.front, top], [-h, k.front, top]], board) // prettier-ignore
  both(h, [[k.front, under], [e, under], [end, top], [k.front, top]], board) // prettier-ignore
  if (!fine) {
    onRoof(-b, b, k.cut ? LIP : y - 0.3, y, 0.03)
    return p
  }
  m.face([[-h, k.front, under], [-h, e, under], [h, e, under], [h, k.front, under]], board) // prettier-ignore
  if (k.cut) {
    // the floor of the cut, its sides, and the sheet dressed over the slates along them
    m.face([[-b, LIP, low], [b, LIP, low], [b, y, low], [-b, y, low]], SHEET) // prettier-ignore
    both(
      -b,
      [
        [LIP, low],
        [y, low],
        [y, climb(s, y)],
      ],
      SHEET,
    )
    onRoof(-b - 0.17, -b, LIP, y, 0.015)
    onRoof(b, b + 0.17, LIP, y, 0.015)
  } else onRoof(-b, b, y - 0.3, y, 0.015)
  return p
}

export default landmark({
  title: 'Ehemalige Blücher-Kaserne, Einsteinstraße 40–44',
  sources: [
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Mensa_II_und_Mathematisches_Institut_--_2014_--_8257.jpg',
    'https://www.mapillary.com/app/?pKey=1211121374460209 (Morina, CC BY-SA 4.0)',
    'https://www.mapillary.com/app/?pKey=1958892381553045 (descilla, CC BY-SA 4.0): south front of the eastern wing',
    'https://www.mapillary.com/app/?pKey=1091574566425385 (Morina, CC BY-SA 4.0): the same from the other side',
    'Geobasis NRW: LoD2, orthophoto',
  ],
  at: [O[0], O[1]],
  bearing: 180,
  z: Z,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      r = random('barracks'),
      win = window(fine)
    /** The corners of the houses that stand free. */
    const posts = new Set<V2>()
    /** One front with its windows at `us` (left edges of the frames) on every floor but where `skip` says no. */
    const front = (
      a: V2,
      b: V2,
      us: number[],
      skip: (u: number, k: number) => boolean = () => false,
      { foot: FOOT, rows, top }: Levels = WEST,
      more: (readonly [number, number, number, number, Part])[] = [],
    ): Face => {
      const f = side(a, b),
        L = far(a, b),
        list = us.flatMap(u => rows.map((z, k) => [u, z, k] as const)).filter(([u, , k]) => !skip(u, k)),
        hole = (u: number, z: number, w: number, h: number) => quad(f, u + 0.02, z + 0.02, u + w - 0.02, z + h - 0.02)
      // the plinth stands out by 5 cm and has to reach round the corners by as much
      m.face(quad(f, -0.05, -0.9, L + 0.05, FOOT, 0.05), PLINTH)
      m.face([f.at(-0.05, FOOT, 0.05), f.at(L + 0.05, FOOT, 0.05), f.at(L, FOOT + 0.05), f.at(0, FOOT + 0.05)], SAND)
      m.face(
        quad(f, 0, FOOT, L, top),
        PLASTER,
        fine ? [...list.map(([u, z]) => hole(u, z, 1.35, 2.25)), ...more.map(([u, z, w, h]) => hole(u, z, w, h))] : [],
      )
      // strips of sandstone up both sides of a free corner, 34 cm wide in the street picture
      for (const [q, u] of [[a, -0.02], [b, L - 0.34]] as [V2, number][]) if (posts.has(q)) f.block(m, u, FOOT, u + 0.36, top - 0.33, 0, 0.02, STRIP) // prettier-ignore
      for (const [u, z] of list) out.on(f, win, u, z)
      for (const [u, z, , , p] of more) out.on(f, p, u, z)
      if (fine) {
        // the cornice in two steps
        for (const [lo, hi, d] of [[0.32, 0.14, 0.07], [0.41, 0.32, 0.035]]) f.block(m, posts.has(a) ? -d : 0, top - lo, posts.has(b) ? L + d : L, top - hi, 0, d, EAVE) // prettier-ignore
        out.stain('ledge', f, 0, top - 0.75, L, top - 0.32, 0.12)
        // slits of the basement in the plinth
        for (const u of us) if (r() < 0.6) f.block(m, u + 0.3, FOOT - 0.62, u + 1.05, FOOT - 0.22, 0.05, 0.07, DARK)
      }
      return f
    }
    /** A downpipe that bends out to the gutter. */
    const spout = (f: Face, u: number, top: number) =>
      tube(m, [f.at(u, 0.2, 0.12), f.at(u, top - 1.05, 0.12), f.at(u, top - 0.9, 0.15), f.at(u, top - 0.4, 0.44), f.at(u, top - 0.2, 0.5), f.at(u, top - 0.04, 0.5)], 0.055, 7, PIPE) // prettier-ignore
    /** A roof over a rectangle a b c d (counter-clockwise, a b a long side), with a hip at either end where there is a slope for it. `cuts`: the openings
     *  before the dormers over a b, over c d and over d a. `bare` leaves the hips to the roof next to it. */
    const roof = (q: [V2, V2, V2, V2], sides: Slope, ends: [Slope?, Slope?], cuts: V3[][][] = [], bare = [false, false]) => {
      const [a, b, , d] = q,
        half = far(a, d) / 2,
        [low, ridge] = [sides[0][1], sides[2][1]],
        run: Slope = [sides[0], sides[1], [half, ridge]],
        e0: V2 = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2],
        L = far(a, b),
        u: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
        // every height at which one of the slopes bends: there the hips bend as well
        zs = [...new Set([run, ...ends].flatMap(s => (s ? s.map(p => p[1]) : [])))].sort((p, s) => p - s),
        from = (z: number) => (ends[0] ? behind(ends[0], z) : 0),
        to = (z: number) => L - (ends[1] ? behind(ends[1], z) : 0),
        /** The corner of the roof at a height: at the end of a or of b, on the side of a b or across. */
        P = (far: boolean, across: boolean, z: number): V3 => {
          const [k, s] = [far ? to(z) : from(z), (half - behind(run, z)) * (across ? -1 : 1)]
          return [e0[0] + u[0] * k + u[1] * s, e0[1] + u[1] * k - u[0] * s, z]
        },
        slope = (s: Slope, l: [boolean, boolean], r: [boolean, boolean], holes: V3[][] = []) => {
          for (const i of [0, 1]) {
            const own = zs.filter(z => z > s[i][1] - 1e-6 && z < s[i + 1][1] + 1e-6),
              ring = [P(...l, own[0]), ...own.map(z => P(...r, z)), ...own.slice(1).reverse().map(z => P(...l, z))] // prettier-ignore
            m.face(ring.filter((p, j) => p.some((v, n) => Math.abs(v - ring[(j + 1) % ring.length][n]) > 1e-4)), TILE, i ? [] : holes) // prettier-ignore
          }
        }
      slope(run, [false, false], [true, false], cuts[0])
      slope(run, [true, true], [false, true], cuts[1])
      if (ends[0] && !bare[0]) slope(ends[0], [false, true], [false, false], cuts[2])
      if (ends[1] && !bare[1]) slope(ends[1], [true, false], [true, true])
      const ring = [P(false, false, low), P(true, false, low), P(true, true, low), P(false, true, low)],
        down = ([x, y, z]: V3): V3 => [x, y, z - 0.16]
      for (let i = 0; i < 4; i++) {
        const [p, s] = [ring[i], ring[(i + 1) % 4]]
        if ((i === 1 && (!ends[1] || bare[1])) || (i === 3 && (!ends[0] || bare[0]))) continue
        m.face([down(p), down(s), s, p], LEAD)
        if (!fine) continue
        // the gutter, half a pipe wide before the edge
        const l = Math.hypot(s[0] - p[0], s[1] - p[1]),
          [x, y] = [((s[0] - p[0]) / l) * 0.05, ((s[1] - p[1]) / l) * 0.05]
        tube(m, [[p[0] - x * 0.12 + y * 0.05, p[1] - y * 0.12 - x * 0.05, low - 0.05], [s[0] + x * 0.12 + y * 0.05, s[1] + y * 0.12 - x * 0.05, low - 0.05]], 0.075, 7, GUTTER) // prettier-ignore
      }
      m.face([...ring].reverse().map(down), EAVE) // prettier-ignore
      if (!fine) return
      const cap = (l: V3[], r: number) => tube(m, l.map(([x, y, z]) => [x, y, z + 0.02] as V3), r, 6, TILE) // prettier-ignore
      cap([P(false, false, ridge), P(true, false, ridge)], 0.11)
      for (const far of [false, true]) if (ends[+far] && !bare[+far]) for (const across of [false, true]) cap(zs.map(z => P(far, across, z)), 0.08) // prettier-ignore
    }
    /** Dormers along one eaves line, `us` being their middles and `plain` the numbers of those one cannot climb out of. Gives the openings in the roof before these. */
    const dormers = (f: Face, us: number[], s: Slope, k: Kind, plain: readonly number[] = []): V3[][] => {
      const [p, simple] = [k, { ...k, cut: false }].map(q => dormer(s, q, fine)),
        [b, y] = body(k)
      us.forEach((u, i) => out.on(f, plain.includes(i) ? simple : p, u, 0))
      return k.cut && fine
        ? us.filter((_, i) => !plain.includes(i)).map(u => [[-b, LIP], [b, LIP], [b, y], [-b, y]].map(([x, q]) => f.at(u + x, climb(s, q), -q))) // prettier-ignore
        : []
    }
    const every = (from: number, step: number, n: number) => Array.from({ length: n }, (_, i) => from + step * i)

    // ---- the western wing
    const [wa, wb, wc, wd] = [at(123.38, 175.32), at(136.82, 179.48), at(120.08, 233.57), at(106.64, 229.41)],
      // two street pictures solved together (cit3, mouth in NOTES.md) see them 3.00 m apart, the first 3.65 m from the northern corner; the downpipes follow the 4th and the 13th
      axes = every(3.65 - 0.675, 3.0, 17)
    for (const q of [wa, wb, wc, wd]) posts.add(q)
    const west = front(wd, wa, axes),
      L = far(wb, wc)
    // in the east the other wing meets it
    const east = front(
      wb,
      wc,
      every(3.3 - 0.675, SPACE, 17).filter(u => u < 32.6 || u > 42.6),
    )
    front(wa, wb, [4.2, 6.95, 9.5])
    front(wc, wd, [3.3, 6.2, 9.2])
    roof([wb, wc, wd, wa], WESTERN, [WHIP, WHIP])
    dormers(west, every(5.45, 5.087, 10), WESTERN, WEST_)
    dormers(east, [...every(6.2, 5.17, 6), 46, 51.2], WESTERN, WEST_)
    for (const f of [side(wa, wb), side(wc, wd)]) dormers(f, [7], WHIP, WEST_)
    prism(out.hit, [wa, wb, wc, wd], -1, WEST.top)

    // ---- the southern wing, a little lower, with a middle that stands forward and holds the staircase
    const [sa, sb, sc, sd] = [at(126.83, 211.76), at(175.84, 226.92), at(173.26, 235.26), at(124.25, 220.11)],
      S = far(sa, sb),
      us = every(5.0, 2.93, 16).filter(u => u + 1.4 < S)
    posts.add(sb)
    const south = front(sa, sb, us, u => u > 18.6 && u < 27.2),
      north = front(
        sc,
        sd,
        us.map(u => u + 0.4),
      )
    front(sb, sc, [2.2, 5.1])
    // its roof turns the corner: the slope to the east goes on over the short wing behind, whose ridge meets the long one there
    // In the west it runs into the slope of the other wing: 5.4 m reach until it has vanished under it, light sheet lines the valley.
    const [ux, uy] = [(sb[0] - sa[0]) / S, (sb[1] - sa[1]) / S],
      deeper = (p: V2): V2 => [p[0] - ux * 5.4, p[1] - uy * 5.4]
    roof([deeper(sa), sb, sc, deeper(sd)], SOUTHERN, [undefined, SOUTHERN], [], [false, true])
    if (fine)
      for (const f of [south, new Face(north.at(S, 0), north.n)]) {
        const w = f === south ? 0.2 : -0.2,
          P = (z: number, e: number) => f.at((f === south ? -1 : 1) * behind(WESTERN, z) + e, z + 0.02, -behind(SOUTHERN, z))
        for (const [z, y] of [[12.7, 13.66], [13.66, 14.03], [14.03, 17.03]]) m.face(w > 0 ? [P(z, 0), P(z, w), P(y, w), P(y, 0)] : [P(z, w), P(z, 0), P(y, 0), P(y, w)], SHEET) // prettier-ignore
      }
    dormers(south, every(2.5, 5.36, 9), SOUTHERN, SOUTH)
    dormers(north, [12.5, 18.8, 30.3, 42.6, 47.2], SOUTHERN, NORTH)
    prism(out.hit, [sa, sb, sc, sd], -1, WEST.top)
    // five tall slits of glass between piers of sandstone. What leads into the house is left out on purpose here too (spec/RULES.md)
    south.block(m, 19.2, -0.5, 26.8, 10.1, 0, 0.45, PLASTER)
    south.block(m, 19.0, 10.1, 27.0, 10.35, 0, 0.75, SAND)
    // the plinth goes round it, with its ledge
    south.block(m, 19.15, -0.9, 26.85, WEST.foot, 0, 0.5, PLINTH)
    south.block(m, 19.17, WEST.foot, 26.83, WEST.foot + 0.05, 0, 0.48, SAND)
    for (let i = 0; i < 5; i++) {
      const u = 20.35 + i * 1.14
      south.block(m, u - 0.12, 5.1, u + 0.86, 9.4, 0.45, 0.5, SAND)
      out.panes.add(south, u, 5.25, u + 0.74, 9.25, 0.515, { ...PANE, bars: [2, 6], frame: '#dcdcd6', fw: 0.05, room: 'hall' }, i * 0.2)
    }
    south.block(out.hit, 19.2, -1, 26.8, 10.35, -0.2, 0.5)

    // ---- behind it a short wing and a lower house with a flat roof and a tall chimney
    const [ta, tb, tc, td] = [at(173.26, 235.26), at(171.66, 240.44), at(163.41, 237.89), at(165.01, 232.71)]
    const tongue = side(sb, tb)
    posts.add(tb).add(tc)
    front(ta, tb, [2.0])
    front(tb, tc, [2.0, 5.2])
    front(tc, td, [2.0])
    roof([sb, tb, tc, [sb[0] + tc[0] - tb[0], sb[1] + tc[1] - tb[1]]], SOUTHERN, [SOUTHERN, SOUTHERN], [], [true, false])
    dormers(tongue, [5.1, 9.5], SOUTHERN, SOUTH)
    prism(out.hit, [ta, tb, tc, td], -1, WEST.top)
    const flat = [at(153.09, 229.03), at(151.49, 234.2), at(134.62, 228.98), at(136.22, 223.81)]
    // its short sides have the plinth as well, so that it closes round both corners
    for (const [i, us] of [[], [2.4, 6.2, 10, 13.8], []].entries()) front(flat[i], flat[i + 1], us, undefined, { ...WEST, top: 13.4 })
    m.face(flat.map(p => [p[0], p[1], 13.4] as V3), { mat: 'roof-flat', tint: '#565a5c' }) // prettier-ignore
    // a light edge of sheet round it
    coping(m, flat, 13.36, 13.5, { mat: 'metal', tint: '#a9aaa6' }, 0.05, 0.22, 13.4)
    prism(out.hit, flat, -1, 13.4)
    // the chimney of four flues stands on the wall between the two; its shadow on the flat roof is more than 6 m long at a sun 27° high
    box(m, [...at(138.99, 224.75), 11], 2.5, 0.83, 6.45, 0.3, { mat: 'brick', tint: '#7a4a3c' })
    box(m, [...at(138.99, 224.75), 17.45], 2.62, 0.95, 0.15, 0.3, { mat: 'stone', tint: '#b9aa9f' }, true)
    if (fine) for (const s of [-0.87, -0.29, 0.29, 0.87]) box(m, [139 - O[0] - 0.01 + s * 0.955, 224.75 - O[1] + s * 0.295, 17.52], 0.3, 0.42, 0.09, 0.3, DARK) // prettier-ignore
    // ---- the eastern wing beside the drive. Its axes were read off the solved aerial photo: 2.9 m apart, three of them staircases with
    // windows between the floors, fourteen dormers. What leads into the house on the side of the yard is left out on purpose (spec/RULES.md). The front to the street has five axes, the middle one wide, and two blind ones on the ground floor
    const [ea, eb, ec, ed] = [at(208.27, 206.22), at(224.47, 209.79), at(207.72, 285.84), at(191.53, 282.28)]
    posts.add(ea).add(eb).add(ec).add(ed)
    const E = far(ed, ea),
      stairs = [6.2, 20.7, 55.4],
      row = every(3.35, 2.896, 25).map(u => u - 0.675),
      free = (u: number) => stairs.every(s => Math.abs(u + 0.675 - s) > 1),
      small = window(fine, 1.35, 0.72),
      wide = window(fine, 1.95, 2.25, 3),
      yard = front(ed, ea, row.filter(free), (u, k) => u > 71 && !k, EAST, stairs.flatMap(s => [[s - 0.675, 3.7, 1.35, 2.25, win], [s - 0.675, 7.25, 1.35, 2.25, win], [s - 0.675, 10.85, 1.35, 0.72, small]] as const)), // prettier-ignore
      gable = front(ea, eb, [2.87, 5.45, 11.17, 13.72].map(u => u - 0.675), (u, k) => u < 6 && !k, EAST, EAST.rows.map(z => [8.3 - 0.975, z, 1.95, 2.25, wide] as const)), // prettier-ignore
      garden = front(eb, ec, row.map(u => E - u - 1.35).reverse(), (u, k) => u > E - 9 && k < 2, EAST)
    front(
      ec,
      ed,
      [2.87, 5.45, 11.17, 13.72].map(u => u - 0.675),
      undefined,
      EAST,
    )
    // fourteen dormers on either side; from all but three on each one can climb out
    const holes = [
      dormers(garden, every(7.69, 4.83, 14), EASTERN, ESCAPE, [3, 4, 13]),
      dormers(yard, every(7.4, 4.84, 14), EASTERN, ESCAPE, [0, 3, 10]),
      dormers(gable, [8.15], GABLE, GABLED),
    ]
    roof([eb, ec, ed, ea], EASTERN, [GABLE, GABLE], holes)
    prism(out.hit, [ea, eb, ec, ed], -1, EAST.top)
    // cores that nobody sees: the sun would find its way under and between the thin walls to the shaded side
    if (fine)
      for (const [ring, top] of [
        [[wa, wb, wc, wd], WEST.top],
        [[sa, sb, sc, sd], WEST.top],
        [[ta, tb, tc, td], WEST.top],
        [flat, 13.4],
        [[ea, eb, ec, ed], EAST.top],
      ] as [V2[], number][])
      // prettier-ignore
      {
 core(m, ring, 0.28, -1, top - 0.35)
 prism(m, inset(ring, 0.06), -1, 0.7, DARK, false)
 }
    if (fine) {
      // bars that hold the snow, on the slope just over the gutter
      for (const [f, s, l] of [
        [yard, EASTERN, E],
        [gable, GABLE, far(ea, eb)],
      ] as [Face, Slope, number][]) {
        const z = climb(s, -0.33)
        for (const v of [0.05, 0.27]) tube(m, [f.at(0.3, z + v, 0.33), f.at(l - 0.3, z + v, 0.33)], 0.014, 4, GRID) // prettier-ignore
        for (let u = 0.3; u < l; u += f === gable ? 0.11 : 0.9) for (const d of [0, 1]) m.face(d ? quad(f, u + 0.012, z, u, z + 0.27, 0.33) : quad(f, u, z, u + 0.012, z + 0.27, 0.33), GRID) // prettier-ignore
      }
      for (const [f, u] of [
        [yard, 0.25],
        [yard, 22.2],
        [yard, 48.4],
        [yard, 71.4],
      ] as [Face, number][])
        spout(f, u, EAST.top)
      box(m, [...at(212.75, 231.4), 16.9], 0.95, 2.1, 2.2, 0.217, { mat: 'metal', tint: '#c3bfb2' })
      for (const [x, y, z] of [[211.3, 231, 18.8], [208.9, 241.8, 18.8], [214.1, 219.9, 18.3], [216.2, 217.8, 17.2], [207.1, 249.6, 18.8]]) lathe(m, [...at(x, y), z - 0.7] as V3, [[0.13, 0], [0.13, 0.75], [0.2, 0.8], [0.18, 1.0], [0, 1.08]], 8, { mat: 'metal', tint: '#8d8f8c' }) // prettier-ignore
    }

    // three lamps in the garden beside the drive, 28 m apart: a thin mast with one long flat head. Two photos and the orthophoto agree on places and height
    const lamp = new Part(),
      ZINC: Paint = { mat: 'metal', tint: '#8c908e' }
    tube(lamp.m, [[0, 0, -0.3], [0, 0, 3.2], [0, 0, 7.8]], (i: number) => [0.062, 0.05, 0.036][i], fine ? 9 : 4, ZINC) // prettier-ignore
    box(lamp.m, [0.5, 0, 7.76], 1.08, 0.26, 0.085, 0, { mat: 'paint', tint: '#a3a7a5' }, true)
    if (fine) box(lamp.m, [0.55, 0, 7.745], 0.84, 0.18, 0.012, 0, { mat: 'paint', tint: '#8f9492' }, true)
    box(lamp.hit, [0, 0, 0], 0.4, 0.4, 3)
    for (const [x, y] of [[108.42, 200.1], [116.65, 173.2], [100.05, 225.5]]) out.put(lamp, [...at(x, y), groundAt(x, y) - Z] as V3, 0.3) // prettier-ignore
    // three bushes clipped to boxes before the cars at the IT centre: sight lines of two street pictures of February 2026 cross at their corners. The
    // outer two had kept their brown winter leaves, the middle one is evergreen
    for (const [seed, x0, x1, y, R, h] of [
      ['hornbeam', 93.35, 93.6, 162.4, 0.62, 1.2],
      ['box', 95.85, 96.05, 162.3, 0.62, 1.08],
      ['beech', 97.75, 99.1, 162.5, 0.62, 1.15],
    ] as const) {
      const mid = (x0 + x1) / 2,
        z = groundAt(mid, y) - Z - 0.02,
        p = fine ? hedgerow(seed, [[x0 - mid, 0], [x1 - mid, 0]], R, () => h, seed !== 'box', 46) : new Part() // prettier-ignore
      if (fine) box(p.hit, [0, 0, 0], x1 - x0 + 1.6 * R, 1.6 * R, h - 0.05, 0)
      else box(p.m, [0, 0, 0], x1 - x0 + 2 * R, 1.9 * R, h, 0, { mat: 'foliage', tint: seed === 'box' ? '#33442a' : '#48552a' }, true)
      out.put(p, [x0 - O[0] + (x1 - x0) / 2, y - O[1], z], 0)
    }
    // behind the wall of the cemetery: false cypresses, and dark yews before them (laser model, orthophoto of winter, street picture 1867822960808167)
    for (const [grow, x, y, high, wide] of [
      [cypress, 240.6, 219.7, 16.4, 2.25],
      [cypress, 241.9, 225.2, 19.2, 2.6],
      [cypress, 238.9, 224.8, 17.6, 2.2],
      [cypress, 244.4, 222.5, 16.4, 2.05],
      [cypress, 246.6, 222.4, 16.2, 1.9],
      [cypress, 248.5, 222.6, 17, 1.75],
      [yew, 243, 218.4, 6.3, 1.25],
      [yew, 244.2, 219.2, 7.9, 1.4],
      [yew, 245.5, 219.3, 8.4, 1.4],
      [yew, 246.7, 220.1, 7.1, 1.4],
      [yew, 247.9, 220.7, 6.7, 1.25],
    ] as const)
      out.put(grow(`${x}`, high, wide, fine, -1.8), [...at(x, y), groundAt(x, y) - Z + 0.03], 0)
    // the kit's coping on the wall of the cemetery is open from below; heights read out of the built wall (whoever moves it reads them anew)
    if (fine) {
      m.paint({ mat: 'stone', tint: '#aaa08c' })
      const wall = [[234.5, 212, 63.057], [236.333, 212.983, 62.882], [238.167, 213.967, 62.747], [240, 214.95, 62.728], [241.667, 215.867, 62.644], [243.333, 216.783, 62.689], [245, 217.7, 62.641], [246.667, 218.6, 62.674], [248.333, 219.5, 62.734], [250, 220.4, 62.792]] // prettier-ignore
      for (let i = 0; i + 1 < wall.length; i++)
        for (const s of [-1, 1]) {
          const rim = (q: readonly number[], d: number): V3 => [...at(q[0] + 0.4745 * d * s, q[1] - 0.8803 * d * s), q[2] - Z + 0.001],
            strip = [rim(wall[i], 0.17), rim(wall[i + 1], 0.17), rim(wall[i + 1], 0.23), rim(wall[i], 0.23)]
          m.face(s > 0 ? strip : strip.reverse())
        }
    }
    // beside the eastern forecourt: a white cabinet as high as a table, and a low box of concrete with a pale rim
    const [cx, cy] = [180.25, 238],
      [bx, by] = [185.4, 247.55]
    for (const o of fine ? [m, out.hit] : [m]) {
      box(
        o,
        [...at(cx, cy), groundAt(cx, cy) - Z - 0.1],
        0.45,
        0.45,
        1.1,
        0.3,
        o === m ? { mat: 'paint', tint: '#d9dad5' } : undefined,
        true,
      )
      box(
        o,
        [...at(bx, by), groundAt(bx, by) - Z - 0.2],
        1.6,
        1.7,
        1.07,
        0.02,
        o === m ? { mat: 'concrete', tint: '#8f8b80' } : undefined,
        true,
      )
    }
    if (fine) box(m, [...at(bx, by), groundAt(bx, by) - Z + 0.8], 1.68, 1.78, 0.09, 0.02, { mat: 'concrete', tint: '#b8b3a6' }, true)

    // pipes, vents and roof lights
    if (fine) {
      for (const [f, u] of [
        [west, 14.4],
        [west, 41.25],
        [west, 0.3],
        [west, 56.3],
        [south, 32.9],
        [south, S - 0.3],
        [east, L - 0.3],
        [east, 0.3],
      ] as [Face, number][])
        spout(f, u, WEST.top)
      // on the ridge of the western wing three hoods, a chimney with two flues and small vents, each on the slope it stands on (orthophoto)
      const mid = (p: V2, s: V2): V2 => [(p[0] + s[0]) / 2, (p[1] + s[1]) / 2],
        [e0, e1] = [mid(wa, wb), mid(wc, wd)],
        l = far(e0, e1),
        ax: V2 = [(e1[0] - e0[0]) / l, (e1[1] - e0[1]) / l],
        slopeAt = (x: number, y: number): V3 => {
          const [px, py] = at(x, y),
            [dx, dy] = [px - e0[0], py - e0[1]],
            [along, off] = [dx * ax[0] + dy * ax[1], Math.abs(dx * ax[1] - dy * ax[0])]
          return [px, py, Math.min(climb(WESTERN, WESTERN[2][0] - off), climb(WHIP, along))]
        },
        HOOD: Paint = { mat: 'metal', tint: '#9a9d9b' }
      for (const [x, y] of [
        [125.6, 189.2],
        [125.7, 185.7],
        [126.4, 183],
      ]) {
        // prettier-ignore
        const [px, py, z] = slopeAt(x, y)
        lathe(m, [px, py, z - 0.4], [[0.16, 0], [0.16, 1.05], [0.3, 1.1], [0.27, 1.32], [0, 1.44]], 10, HOOD) // prettier-ignore
      }
      for (const [x, y] of [
        [122.6, 195.6],
        [128.2, 188.1],
        [125.6, 196.6],
        [129.6, 184.2],
        [126.4, 180.8],
        [121.1, 201],
        [124.8, 198.4],
      ]) {
        // prettier-ignore
        const [px, py, z] = slopeAt(x, y)
        lathe(m, [px, py, z - 0.2], [[0.06, 0], [0.06, 0.55], [0.09, 0.56], [0, 0.62]], 7, HOOD) // prettier-ignore
      }
      const [px, py, z] = slopeAt(125.35, 179.85)
      box(m, [px, py, z - 0.6], 1.35, 0.82, 2.15, 0.3, { mat: 'brick', tint: '#6d5648' })
      box(m, [px, py, z + 1.55], 1.5, 0.96, 0.12, 0.3, SAND, true)
      for (const s of [-0.33, 0.33]) lathe(m, [px + s * 0.955, py + s * 0.295, z + 1.67], [[0.14, 0], [0.12, 0.28], [0.09, 0.28], [0.09, 0.05]], 8, DARK) // prettier-ignore
      // the pavement and the parking bay before the barracks
      slabs(m, out.hit, (x, y, h) => [x - O[0], y - O[1], h - Z], 'east')
    }
    return fine ? out : afar(out)
  },
})
