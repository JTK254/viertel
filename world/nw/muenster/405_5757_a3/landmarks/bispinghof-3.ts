import { stoneWindow, volute, type Opening } from '../../../../../kit/classical.ts'
import { landmark, Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { add, normalOf } from '../../../../../kit/mesh.ts'
import { box, compass, Face, lathe, mitres, prism, random, sweep, tube } from '../../../../../kit/shapes.ts'
import { FAR_UP, pantiles, SHALLOW } from './bispinghof-9.ts'
import { grid, ridge, ring, shed, windows, type Span } from './fassade.ts'
import { bins } from './werkstatt.ts'

const BRICK: Paint = { mat: 'brick', tint: '#784b3a' },
  /** Bricks standing on end over the windows. */ SOLDIER: Paint = { mat: 'brick', tint: '#7d4838', turn: true },
  CREAM: Paint = { mat: 'plaster', tint: '#bbaf95' },
  /** Smooth sandstone: frames, cornices, columns. */ TRIM: Paint = { mat: 'stone', tint: '#bcae96' },
  DRESSED: Paint = { mat: 'dressed', tint: '#baab91' },
  /** Mortar behind the rough blocks, and the colours of those blocks. */ MORTAR: Paint = { mat: 'stone', tint: '#958871' },
  BOSS = ['#b9ab8e', '#b1a48a', '#beb194', '#b6a788', '#aea188', '#bbac8d'],
  /** The yellower ones on the sides to the yard. */ YELLOW = ['#ab966c', '#a28e69', '#b09c74', '#a59066', '#9d8a66', '#ad9a76'],
  /** Behind the fronts in the shade, never seen; its colour tints the light in the openings. */ INSIDE: Paint = {
    mat: 'stone',
    tint: '#c2b69f',
  },
  FOOT: Paint = { mat: 'rustic', tint: '#a28e69' },
  LINTEL: Paint = { mat: 'stone', tint: '#a08c66' },
  /** Mortar of the yellower stone to the yard. */ BED: Paint = { mat: 'stone', tint: '#85765a' },
  /** Mortar between smooth blocks. */ JOINT: Paint = { mat: 'stone', tint: '#7a6d57' },
  GRANITE: Paint = { mat: 'concrete', tint: '#8d8983' },
  TILE: Paint = { mat: 'roof-tile', tint: '#8a3f2c' },
  /** Plain tiles hung on the upright wall above the link. */ HUNG: Paint = { mat: 'roof-slate', tint: '#a34735', uv: 1.5 },
  SLATE: Paint = { mat: 'roof-slate', tint: '#474c52' },
  ZINC: Paint = { mat: 'metal', tint: '#8a9092' },
  LEAD: Paint = { mat: 'paint', tint: '#5d6467' },
  IRON: Paint = { mat: 'paint', tint: '#2a3034' },
  BLUE: Paint = { mat: 'paint', tint: '#1c2747' },
  GLASS: Paint = { mat: 'lacquer', tint: '#27323b' }

/** Single stones with a calm face in the pictures of `ashlar` (worn) and `rustic` (split): left, right, bottom, top in metres. */
const WORN = [
    [0.86, 1.47, 0.78, 0.98],
    [1.52, 2.01, 1.07, 1.25],
    [1.03, 1.42, 1.07, 1.23],
    [2.65, 3.05, 1.07, 1.25],
    [0.07, 0.48, 1.07, 1.25],
    [1.07, 1.7, 1.73, 1.9],
    [1.8, 2.3, 1.75, 1.9],
  ],
  SPLIT = [
    [2.19, 2.82, 0.41, 0.68],
    [2.03, 2.57, 1.92, 2.2],
    [1.41, 1.97, 1.07, 1.36],
    [0.41, 1.08, 1.92, 2.2],
  ]

// An L round the forecourt: the yard sides south and west, sandstone fronts north and east, a round stair tower in the inner corner.
const SW: V2 = [221.67, 23.17],
  SE: V2 = [257.86, 23.77],
  E1: V2 = [257.59, 40],
  IC: V2 = [237.95, 39.7],
  NE: V2 = [237.39, 60.74],
  NW: V2 = [221.28, 60.5],
  outline: V2[] = [SW, SE, E1, IC, NE, NW],
  TOP = 14.35,
  /** Foot of the tiles: this high and this far in front of the wall. Knee of the mansard: this high and this far behind it. All four from the corners in two solved photos. */
  EAVE: V2 = [14.5, 0.42],
  KNEE: V2 = [17.75, 1.3],
  R1: V3 = [229.7, 31.4, 23.5],
  /** The ridge over the south wing lies lower: it starts at the slope of the west wing. */ R2: V3 = [250.5, 31.8, 22.8],
  RL: V3 = [230.6, 31.5, 22.8],
  R3: V3 = [229.44, 52.39, 23.5],
  STEEP = (KNEE[0] - EAVE[0]) / (KNEE[1] + EAVE[1])
/** Height of the roof, metres behind the wall, and the way back for its steep part. */
const roof = (d: number) => (d < KNEE[1] ? EAVE[0] + (d + EAVE[1]) * STEEP : KNEE[0] + (d - KNEE[1]) * 0.83),
  behind = (z: number) => (z - EAVE[0]) / STEEP - EAVE[1]

/** Bottom and top of the windows on the three full floors, first for the yard, then for the forecourt. */
const YARD: V2[] = [
    [2.95, 5.5],
    [7.15, 9.65],
    [11.55, 13.55],
  ],
  COURT: V2[] = [
    [3.2, 5.55],
    [7.25, 9.65],
    [11.75, 13.7],
  ],
  /** The gabled part of the court front stands forward. */ OUT = 0.27,
  G0 = 3.6,
  G1 = 10.5,
  /** Middle of the gable. */ AX = 7

const wallOf = (a: V2, b: V2): [Face, number] => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1])
  return [new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]), L]
}
const flat = (p: V3): V2 => [p[0], p[1]]
/** A thin plate that lies on any plane polygon. */
function plate(m: Mesh, poly: readonly V3[], lift: number, p: Paint) {
  const n = normalOf(poly),
    up = poly.map(q => add(q, n, lift))
  m.paint(p)
  m.face(up)
  for (let i = 0; i < poly.length; i++) {
    const j = (i + 1) % poly.length
    m.face([poly[i], poly[j], up[j], up[i]])
  }
}
/** Points of an oval on a wall, from the right counter-clockwise. */
const oval = (u: number, v: number, a: number, b: number, n: number): V2[] =>
  Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2
    return [u + a * Math.cos(t), v + b * Math.sin(t)]
  })
/** Moulding round an oval; the profile lists [out of the wall, away from the middle], from inside to outside. */
function wreath(m: Mesh, f: Face, u: number, v: number, a: number, b: number, profile: readonly V2[], n: number, p: Paint) {
  m.paint(p)
  const rows = profile.map(([d, e]) => oval(u, v, a + e, b + e, n).map(q => f.at(q[0], q[1], d)))
  for (let i = 0; i < n; i++)
    for (let k = 0; k + 1 < rows.length; k++) {
      const j = (i + 1) % n
      m.face([rows[k][j], rows[k][i], rows[k + 1][i], rows[k + 1][j]])
    }
}

export default landmark({
  title: 'Bispinghof 3, former state insurance office of 1910',
  sources: [
    'Geobasis NRW LoD2, DENW49AL00009OFs, and the official aerial picture',
    'https://commons.wikimedia.org/wiki/File:Bispinghof_2-3_EhemLandesversicherungsanstalt_B_IMG_0792.jpg (RoxFuchs, CC BY-SA 4.0)',
    'https://commons.wikimedia.org/wiki/File:Bispinghof2-3_EhemLandesversicherungsanstalt_C_IMG_9744a.jpg (RoxFuchs, CC BY-SA 4.0)',
    'https://commons.wikimedia.org/wiki/File:Bispinghof2-3_EhemLandesversicherungsanstalt_A_IMG_9739a.jpg (RoxFuchs, CC BY-SA 4.0)',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Bispinghof_3_--_2020_--_8265.jpg (Dietmar Rabich, CC BY-SA 4.0)',
    'https://commons.wikimedia.org/wiki/File:M%C3%BCnster,_Bispinghof_3_--_2020_--_8266.jpg (Dietmar Rabich, CC BY-SA 4.0)',
  ],
  at: [0, 0],
  bearing: 180,
  z: 55.05,
  build({ fine }) {
    const out = new Part(),
      m = out.m,
      win = windows(fine, {
        sashes: 2,
        bars: [1, 1],
        transom: 0.6,
        surround: 0.2,
        proud: 0.05,
        sill: 0.1,
        fw: 0.07,
        deep: 0.28,
        frame: '#f3f1ea',
        trim: TRIM,
        room: 'office',
      }),
      cellar = { surround: 0, sill: 0, transom: 0, deep: 0.3, trim: LINTEL }
    prism(out.hit, outline, -1, TOP)

    /** A piece of wall with the openings that lie in it. */
    const field = (f: Face, u0: number, u1: number, v0: number, v1: number, p: Paint, list: readonly Opening[], d = 0) => {
      const inside = list.filter(h => h.u > u0 && h.u < u1 && h.v >= v0 && h.v < v1)
      m.face(
        [f.at(u0, v0, d), f.at(u1, v0, d), f.at(u1, v1, d), f.at(u0, v1, d)],
        p,
        fine ? inside.map(h => h.ring(f, h.u, h.v).map((q): V3 => [q[0] + f.n[0] * d, q[1] + f.n[1] * d, q[2]])) : [],
      )
      for (const h of inside) out.on(f, h.part, h.u, h.v, d)
    }
    // Rough blocks with a chiselled edge and thin joints. The face of each is cut out of a single stone of the picture, so its dark joints stay away.
    // Alike ones are stored once.
    const bosses = new Map<string, Part>()
    const boss = (w: number, h: number, i: number, yard = false) => {
      const key = [w.toFixed(2), h.toFixed(2), i, ...(yard ? ['yard'] : [])].join()
      let part = bosses.get(key)
      if (part) return part
      bosses.set(key, (part = new Part()))
      const r = random(key),
        mesh = part.m,
        split = r() < (yard ? 0.5 : 0.22),
        // the picture is drawn larger than life, that calms it; each block takes another piece of a stone
        fits = (split ? SPLIT : WORN)
          .map(([x0, x1, z0, z1]) => ({ x0, x1, z0, z1, k: Math.min(0.42 + r() * 0.2, (x1 - x0) / w, (z1 - z0) / h) }))
          .filter(q => q.k > 0.36),
        q = fits[Math.floor(r() * fits.length)] ?? { x0: 0.7, x1: 1.47, z0: 0.78, z1: 0.98, k: 0.3 },
        s = { k: q.k, x0: q.x0 + r() * (q.x1 - q.x0 - w * q.k), z0: q.z0 + r() * (q.z1 - q.z0 - h * q.k) },
        j = 0.005,
        /** Points as [to the right, up, out of the wall]. The edges are flat enough that the low sun never lights them on a front in the shade. */
        near = (u: number, v: number): V3 => {
          const d = 0.009 + r() * 0.014,
            a = Math.max(0.014 + r() * 0.03, 1.8 * d),
            b = Math.max(0.012 + r() * 0.026, 1.7 * d)
          return [u ? w - a : a, v ? h - b : b, d]
        },
        edge: V3[] = [
          [j, j, 0.003],
          [w - j, j, 0.003],
          [w - j, h - j, 0.003],
          [j, h - j, 0.003],
        ],
        rim = [near(0, 0), near(1, 0), near(1, 1), near(0, 1)],
        peak: V3 = [w * (0.3 + r() * 0.4), h * (0.35 + r() * 0.3), 0.013 + r() * 0.016],
        tri = (...q: V3[]) => {
          const at = q.map((p): V3 => [p[0] - w / 2, -p[2], p[1]]),
            n = normalOf(at),
            [a, b, c] = at.map((p, e) => mesh.vert(p[0], p[1], p[2], n[0], n[1], n[2], s.x0 / s.k + q[e][0], s.z0 / s.k + q[e][1]))
          mesh.tri(a, b, c)
        }
      mesh.paint({ mat: split ? 'rustic' : 'ashlar', tint: (yard ? YELLOW : BOSS)[Math.floor(r() * 6)], uv: s.k })
      for (let k = 0; k < 4; k++) {
        const n = (k + 1) % 4
        tri(edge[k], edge[n], rim[n])
        tri(edge[k], rim[n], rim[k])
        tri(rim[k], rim[n], peak)
      }
      return part
    }
    /** Lengths of the blocks between a and b, about `step` long. */
    const lengths = (r: () => number, a: number, b: number, step: number) => {
      const n = Math.max(1, Math.round((b - a) / step)),
        raw = Array.from({ length: n }, () => 0.62 + r() * 0.76),
        sum = raw.reduce((s, v) => s + v, 0)
      let u = a
      return raw.map((v, i): V2 => {
        const e = i === n - 1 ? b : Math.round((u + (v / sum) * (b - a)) * 25) / 25,
          q: V2 = [u, e]
        u = e
        return q
      })
    }
    /** Fills a wall with rough blocks in courses that end at `levels`, and leaves out what is taken. */
    const blocks = (
      f: Face,
      u0: number,
      u1: number,
      levels: readonly number[],
      taken: readonly Span[],
      d = 0,
      step = 0.6,
      yard = false,
    ) => {
      if (!fine) return
      const r = random(`${f.o} ${u0} ${levels[0]}`)
      for (let k = 0; k + 1 < levels.length; k++) {
        const [v0, v1] = [levels[k], levels[k + 1]]
        let a = u0
        for (const [x0, x1] of [
          ...taken.filter(q => q[2] < v1 - 0.03 && q[3] > v0 + 0.03 && q[1] > u0 && q[0] < u1).sort((p, q) => p[0] - q[0]),
          [u1, u1],
        ]) {
          if (x0 - a > 0.07)
            for (const [p, q] of lengths(r, a, x0, step)) out.on(f, boss(q - p, v1 - v0, Math.floor(r() * 3), yard), (p + q) / 2, v0, d)
          a = Math.max(a, x1)
        }
      }
    }
    const courses = (v0: number, v1: number, n: number) => Array.from({ length: n + 1 }, (_, i) => v0 + ((v1 - v0) * i) / n),
      /** Courses of the rough foot, of the ground floor between its windows and arches, and of the strips above. */
      LOW = [-0.27, 0.24, 0.75, 1.13, 1.5, 2.05],
      GROUND = [2.35, 2.71, ...courses(3.07, 5.72, 8), 6.17],
      FIRST = courses(6.47, 10.74, 12),
      SECOND = courses(11.47, 13.82, 7)
    /** Small blocks under a ledge. */
    const tooth = (w: number, h: number, d: number, p: Paint) => {
      const part = new Part()
      const f = new Face([0, 0, 0], [0, -1, 0]),
        x = w / 2
      part.m.paint(p)
      f.panel(part.m, -x, 0, x, h, d)
      part.m.face([f.at(-x, 0, 0), f.at(-x, 0, d), f.at(-x, h, d), f.at(-x, h, 0)])
      part.m.face([f.at(x, 0, d), f.at(x, 0, 0), f.at(x, h, 0), f.at(x, h, d)])
      part.m.face([f.at(-x, 0, 0), f.at(x, 0, 0), f.at(x, 0, d), f.at(-x, 0, d)])
      return part
    }
    const yardTooth = tooth(0.16, 0.13, 0.26, CREAM),
      courtTooth = tooth(0.2, 0.17, 0.3, TRIM)
    const teeth = (f: Face, u0: number, u1: number, v: number, step: number, part: Part, d = 0) => {
      if (!fine) return
      const n = Math.max(1, Math.round((u1 - u0) / step))
      for (let i = 0; i <= n; i++) out.on(f, part, u0 + ((u1 - u0) * i) / n, v, d)
    }
    /** Rain pipe: out of the gutter to the wall, round the ledge, and down into the ground, with clips. */
    const drain = (f: Face, u: number, d = 0, r = 0.055) => {
      if (!fine) return
      const at = (v: number, k: number) => f.at(u, v, d + k)
      tube(
        m,
        [
          at(TOP + 0.1, 0.5 - d),
          at(TOP - 0.08, 0.42 - d),
          at(TOP - 0.45, 0.1),
          at(11.85, 0.1),
          at(11.55, 0.54),
          at(11.1, 0.54),
          at(10.7, 0.12),
          at(0, 0.12),
        ],
        r,
        6,
        ZINC,
      )
      for (const v of [13, 9.3, 7.4, 4.6, 2.7, 0.9])
        tube(m, [at(v, v > 11 ? 0.1 : 0.12), at(v + 0.05, v > 11 ? 0.1 : 0.12)], r + 0.014, 6, LEAD)
      out.stain('damp', f, u - 0.35, 0, u + 0.35, 3, 0.4, d + 0.012)
    }

    // ---- Yard sides: rough stone foot, brick ground floor, above it cream fields between brick piers.
    const yard = (a: V2, b: V2, cols: V2[], cellars: V2[], piers: V2[]) => {
      const [f, L] = wallOf(a, b),
        wide = ([u0, u1]: V2) => u1 - u0 > 1.35,
        full = YARD.flatMap(([v0, v1], k) =>
          cols.map(([u0, u1]) =>
            win([u0, u1, v0, v1], {
              sashes: wide([u0, u1]) ? 3 : 2,
              trim: CREAM,
              surround: k === 2 ? 0.12 : 0.2,
              proud: k === 2 ? 0.03 : 0.06,
              transom: k === 2 ? 0.64 : 0.575,
            }),
          ),
        ),
        low = grid(cellars, [[0.55, 1.45]]).map(s => win(s, cellar)),
        start = a === SW ? -0.12 : 0
      field(f, -0.06, L + 0.06, -1, 2.05, fine ? BED : FOOT, low, 0.06)
      blocks(
        f,
        -0.06,
        L + 0.06,
        [-0.27, 0.15, 0.55, 1, 1.45, 1.98],
        // the blocks run on over the cellar windows, as in the photo
        cellars.map(([a, b]): Span => [a, b, 0.55, 1.45]),
        0.06,
        0.75,
        true,
      )
      field(f, 0, L, 2.05, 5.95, BRICK, full)
      field(f, 0, L, 5.95, TOP, CREAM, full)
      f.block(m, -0.1, 1.98, L + 0.1, 2.16, 0, 0.1, LINTEL)
      if (fine) {
        f.block(m, -0.05, 2.16, L + 0.05, 2.42, 0, 0.05, BRICK)
        // soldier courses and a frame line over the windows
        for (const [u0, u1] of cols) {
          f.block(m, u0 - 0.24, 5.71, u1 + 0.24, 5.95, 0, 0.025, SOLDIER)
          // the fields of the first floor step back twice round each window
          for (const [x0, y0, x1, y1] of [
            [u0 - 0.42, 6.86, u0 - 0.36, 10],
            [u1 + 0.36, 6.86, u1 + 0.42, 10],
            [u0 - 0.42, 9.94, u1 + 0.42, 10],
          ])
            f.panel(m, x0, y0, x1, y1, 0.03, CREAM)
        }
      }
      let u = 0
      for (const [p0, p1] of [...piers, [L, L] as V2]) {
        // a strip of rough yellow stone where brick turns to plaster, and one below the ledge
        if (p0 - u > 0.05) {
          for (const [v0, v1] of [
            [5.95, 6.27],
            [10.72, 10.98],
          ]) {
            f.block(m, u, v0, p0, v1, 0, 0.04, fine ? BED : FOOT)
            blocks(f, u, p0, [v0, v1], [], 0.04, 0.55, true)
          }
        }
        u = p1
        if (p1 <= p0) continue
        const q0 = p0 < 0.01 ? start : p0
        // at the corner the two sides are not quite square to each other: a hair further, or light shows in the seam
        const q1 = start || p1 < L - 0.01 ? p1 : L + 0.004
        f.block(m, q0, 2.42, q1, 10.55, 0, 0.12, BRICK)
        f.block(m, q0, 11.45, q1, 13.9, 0, 0.1, BRICK)
        if (fine)
          for (const [k, v] of [11.45, 11.65, 11.85].entries()) {
            const e = 0.21 - k * 0.07
            f.block(m, q0 < 0.01 ? q0 : p0 - e, v, p1 > L - 0.1 ? p1 : p1 + e, v + 0.2, 0, 0.1 + e * 0.35, BRICK)
          }
      }
      f.block(m, start, 10.55, L, 10.72, 0, 0.14, CREAM)
      f.block(m, start, 13.9, L, 14.1, 0, 0.07, CREAM)
      teeth(f, 0.1, L - 0.1, 10.97, 0.5, yardTooth)
      return f
    }
    const south = yard(
        SW,
        SE,
        [
          [1.95, 3.92],
          [6.16, 7.34],
          [8.86, 9.98],
          [12.2, 14.12],
          [17.2, 18.84],
          [20.6, 21.62],
          [22.56, 23.58],
          [25.28, 26.78],
          [29.68, 31.1],
          [32.66, 34.06],
        ],
        [
          [2.3, 3.5],
          [6.3, 7.2],
          [9, 9.9],
          [12.6, 13.8],
          [17.3, 18],
          [18.35, 19],
          [21, 22.1],
          [23, 24.1],
          [25.5, 26.6],
          [29.8, 30.4],
          [30.8, 31.4],
          [32.6, 33.2],
          [33.6, 34.2],
        ],
        [
          [0, 1.25],
          [15.2, 16.76],
          [27.9, 29.1],
          [35.3, 36.19],
        ],
      ),
      mod = [29.15, 20.25, 11.35, 2.6],
      westCols = mod
        .flatMap((c): V2[] => [
          [c - 3.1 > 0 ? c - 3.1 : 0.5, c - 3.1 > 0 ? c - 2.1 : 1.35],
          [c - 0.88, c + 0.88],
          [c + 2.1, c + 3.15],
        ])
        .sort((a, b) => a[0] - b[0]),
      west = yard(
        NW,
        SW,
        westCols,
        westCols.map(([a, b]) => [(a + b) / 2 - 0.45, (a + b) / 2 + 0.45]),
        [
          [6.1, 7.2],
          [15, 16.1],
          [23.9, 25],
          [33.2, 34.6],
          [35.8, 37.33],
        ],
      )
    drain(south, 16.72, 0.12)
    drain(south, 35.42, 0.12)
    drain(west, 35.2)
    drain(west, 6.65, 0.12)
    drain(west, 24.45, 0.12)

    // ---- Sandstone fronts to the forecourt.
    const [link, linkL] = wallOf(E1, IC),
      [cf, courtL] = wallOf(IC, NE),
      [north, northL] = wallOf(NE, NW),
      [east, eastL] = wallOf(SE, E1),
      /** The outline with the step of the gabled part, for everything that runs round. */ girdle: V2[] = [
        E1,
        IC,
        flat(cf.at(G0, 0)),
        flat(cf.at(G0, 0, OUT)),
        flat(cf.at(G1, 0, OUT)),
        flat(cf.at(G1, 0)),
        NE,
      ],
      stoneSides: V2[] = [SE, ...girdle, NW]
    /** Rough foot with its small windows, a rough ground floor, smooth floors above with rough strips. */
    const stone = (
      f: Face,
      u0: number,
      u1: number,
      list: Opening[],
      low: Opening[],
      o: { d?: number; ends?: V2; rough?: V2[]; show?: V2 } = {},
    ) => {
      const { d = 0, ends = [0, 0], rough = [], show = [u0, u1] } = o,
        base = fine ? MORTAR : DRESSED,
        span = (h: Opening, e: number, up: number): Span => {
          const q = h.ring(f, h.u, h.v).map(p => f.uv(p))
          return [
            Math.min(...q.map(p => p[0])) - e,
            Math.max(...q.map(p => p[0])) + e,
            h.v - (e ? 0.12 : 0),
            Math.max(...q.map(p => p[1])) + up,
          ]
        }
      // the foot stands forward, and has to run on round the corners
      field(f, u0 - ends[0], u1 + ends[1], -1, 2.1, base, low, d + 0.08)
      blocks(
        f,
        show[0] - (show[0] === u0 ? ends[0] : 0),
        show[1] + (show[1] === u1 ? ends[1] : 0),
        LOW,
        low.map(h => span(h, 0, 0)),
        d + 0.08,
        0.78,
      )
      field(f, u0, u1, 2.1, 6.3, base, list, d)
      blocks(
        f,
        show[0],
        show[1],
        GROUND,
        list.filter(h => h.v < 6).map(h => span(h, 0.14, 0.6)),
        d,
      )
      let u = u0
      for (const [a, b] of [...rough, [u1, u1]]) {
        if (a - u > 0.01) field(f, u, a, 6.3, TOP, DRESSED, list, d)
        if (b - a > 0.01) {
          field(f, a, b, 6.3, TOP, base, [], d)
          blocks(f, a, b, FIRST, [], d, 0.52)
          blocks(f, a, b, SECOND, [], d, 0.52)
        }
        u = b
      }
    }
    /** Smooth flat arch over a window: five wedges, the middle one longest. */
    const arch = (f: Face, u0: number, u1: number, v: number, d: number) => {
      if (!fine) return
      const n = 5,
        w = (u1 - u0 + 0.2) / n,
        x = u0 - 0.1,
        h = 0.44,
        /** The joints lean outwards from the middle. */ lean = (i: number) => x + i * w + (i - n / 2) * 0.05
      plate(m, [f.at(x, v, d), f.at(x + n * w, v, d), f.at(lean(n), v + h, d), f.at(lean(0), v + h, d)], 0.05, TRIM)
      m.paint(JOINT)
      for (let i = 1; i < n; i++)
        m.face([
          f.at(x + i * w - 0.006, v, d + 0.056),
          f.at(x + i * w + 0.006, v, d + 0.056),
          f.at(lean(i) + 0.006, v + h, d + 0.056),
          f.at(lean(i) - 0.006, v + h, d + 0.056),
        ])
    }
    // Between the houses nothing can be seen from public ground: a plain wall.
    field(east, -0.06, eastL + 0.08, -1, 2.1, DRESSED, [], 0.08)
    field(east, 0, eastL, 2.1, TOP, DRESSED, [])
    const five: V2[] = [2.95, 5.05, 7.15, 9.95, 11.95].map(u => [u, u + 1.27]),
      smooth = { surround: 0.22, proud: 0.045 },
      flatTop = { surround: 0.16, proud: 0.045 }
    const floors = (cols: V2[], d = 0, f: Face): Opening[] =>
      COURT.flatMap((v, k) =>
        cols.map(c => {
          if (!k) arch(f, c[0] - 0.05, c[1] + 0.05, v[1] + 0.17, d)
          return win([c[0], c[1], v[0], v[1]], k ? smooth : flatTop)
        }),
      )
    stone(
      north,
      0,
      northL,
      floors(five, 0, north),
      grid([five[1], five[3]], [[0.75, 1.5]]).map(s => win(s, { ...cellar, trim: TRIM })),
      {
        ends: [0.08, 0.06],
        rough: [
          [0, 1.9],
          [14.3, northL],
        ],
      },
    )
    const six: V2[] = [1.8, 3.95, 6.7, 8.85, 11.65, 13.85].map(c => [c - 0.66, c + 0.66])
    stone(
      link,
      0,
      linkL,
      floors(six, 0, link),
      grid(
        [
          [8.45, 9.3],
          [11.2, 12.1],
          [13.4, 14.3],
        ],
        [[0.75, 1.72]],
      ).map(s => win(s, { ...cellar, trim: TRIM, transom: 0.62 })),
      { ends: [0.08, 0], show: [0, 16.4] },
    )
    const bays: V2[] = [13.4, 15.7, 18].map(c => [c - 0.68, c + 0.68]),
      three: V2[] = [-1, 0, 1].map(k => [AX + 2.06 * k - 0.59, AX + 2.06 * k + 0.59]),
      four: V2[] = [-1.95, -0.65, 0.65, 1.95].map(k => [AX + k - 0.36, AX + k + 0.36])
    stone(cf, 0, G0, [], [], { rough: [[0, G0]], show: [3, G0] })
    stone(
      cf,
      G1,
      courtL,
      floors(bays, 0, cf),
      grid(bays, [[0.75, 1.5]]).map(s => win(s, { ...cellar, trim: TRIM })),
      {
        ends: [0, 0.08],
        rough: [
          [G1, 12],
          [19.4, courtL],
        ],
      },
    )
    const gabled = [
      ...grid(three, [COURT[0]]).map(s => win(s, flatTop)),
      ...grid(three, [COURT[1]]).map(s => win(s, { surround: 0, sill: 0.1 })),
      ...grid(four, [[11.75, 13.74]]).map(s => win(s, { surround: 0, sill: 0, sashes: 1, transom: 0.66, deep: 0.34 })),
    ]
    for (const [u0, u1] of three) arch(cf, u0 - 0.05, u1 + 0.05, COURT[0][1] + 0.17, OUT)
    field(
      cf,
      G0,
      G1,
      -1,
      2.1,
      fine ? MORTAR : DRESSED,
      grid(three, [[0.75, 1.5]]).map(s => win(s, { ...cellar, trim: TRIM })),
      OUT + 0.08,
    )
    blocks(cf, G0, G1, LOW, grid(three, [[0.75, 1.5]]), OUT + 0.08, 0.78)
    field(cf, G0, G1, 2.1, 6.3, fine ? MORTAR : DRESSED, gabled, OUT)
    blocks(
      cf,
      G0,
      G1,
      GROUND,
      three.map(([a, b]): Span => [a - 0.14, b + 0.14, COURT[0][0] - 0.12, 6.2]),
      OUT,
    )
    field(cf, G0, G1, 6.3, 11.2, DRESSED, gabled, OUT)
    field(cf, G0, G1, 11.2, 14.18, TRIM, gabled, OUT)
    // the side of the step
    m.face([cf.at(G1, -1, OUT + 0.08), cf.at(G1, -1, 0), cf.at(G1, 14.9, 0), cf.at(G1, 14.9, OUT)], TRIM)
    m.face([cf.at(G0, -1, 0), cf.at(G0, -1, OUT), cf.at(G0, 14.9, OUT), cf.at(G0, 14.9, 0)], TRIM)
    if (fine) {
      // First floor of the gabled part: flat strips between the windows, sunk panels above them.
      for (const k of [-1.5, -0.5, 0.5, 1.5]) {
        const u = AX + 2.06 * k,
          w = Math.abs(k) > 1 ? 0.22 : 0.27
        cf.block(m, u - w, 6.62, u + w, 6.95, OUT, OUT + 0.12, TRIM)
        cf.block(m, u - w + 0.03, 6.95, u + w - 0.03, 10.42, OUT, OUT + 0.08, TRIM)
        cf.block(m, u - w, 10.42, u + w, 10.72, OUT, OUT + 0.12, TRIM)
        for (const s of [-0.12, 0, 0.12]) cf.block(m, u + s - 0.025, 10, u + s + 0.025, 10.36, OUT + 0.08, OUT + 0.1, TRIM)
      }
      for (const [u0, u1] of three) {
        cf.block(m, u0, 9.8, u1, 9.92, OUT, OUT + 0.05, TRIM)
        wreath(
          m,
          cf,
          (u0 + u1) / 2,
          10.3,
          0.36,
          0.17,
          [
            [OUT, 0],
            [OUT + 0.04, 0.02],
            [OUT + 0.04, 0.07],
            [OUT, 0.09],
          ],
          20,
          TRIM,
        )
      }
    }
    // Second floor: five squat columns in front of the window band, a beam across them. Beside it, flat columns between the wide windows.
    const post = (w: number, h: number, r: number) => {
      const part = new Part(),
        g = new Face([0, 0, 0], [0, -1, 0])
      if (!fine) {
        g.block(part.m, -w / 2, 0, w / 2, h, 0, r, TRIM)
        return part
      }
      g.block(part.m, -w * 0.58, 0, w * 0.58, 0.22, 0, r + 0.07, TRIM)
      const shaft = [
        [w * 0.55, 0.22],
        [w * 0.56, 0.27],
        [w * 0.5, 0.33],
        [w * 0.47, 0.4],
        [w * 0.44, h - 0.36],
        [w * 0.48, h - 0.33],
        [w * 0.46, h - 0.29],
        [w * 0.56, h - 0.14],
      ].map((q): V2 => [q[0], q[1]])
      lathe(part.m, [0, -(r - w * 0.42), 0], shaft, 8, TRIM, Math.PI, Math.PI * 2)
      g.block(part.m, -w * 0.46, 0.22, w * 0.46, h - 0.14, 0, r - w * 0.42, TRIM)
      g.block(part.m, -w * 0.6, h - 0.14, w * 0.6, h, 0, r + 0.09, TRIM)
      return part
    }
    const five5 = post(0.44, 2.28, 0.2),
      flatPost = post(0.42, 2.3, 0.14)
    for (let k = -2; k <= 2; k++) out.on(cf, five5, AX + 1.3 * k, 11.55, OUT)
    cf.block(m, AX - 2.98, 13.83, AX + 2.98, 14.06, OUT, OUT + 0.24, TRIM)
    cf.block(m, AX - 3.04, 14.06, AX + 3.04, 14.18, OUT, OUT + 0.32, TRIM)
    if (fine) for (const u of [12.25, 14.55, 16.85, 19.15]) out.on(cf, flatPost, u, 11.5)
    if (fine) for (const u of [2.3, 4.66, 6.76, 9.18, 11.55, 13.86]) out.on(north, flatPost, u, 11.5)
    cf.block(m, G1, 13.8, courtL, 14.02, 0, 0.12, TRIM)
    north.block(m, 0, 13.8, northL, 14.02, 0, 0.12, TRIM)
    link.block(m, 0, 13.95, linkL, 14.12, 0, 0.09, TRIM)

    // What runs round the stone sides: a tooled plinth, a string course, the lower edge of the main ledge.
    const run = (path: readonly V2[], profile: V2[], p: Paint) =>
      sweep(m, path, fine ? profile : [profile[0], profile[1], profile[profile.length - 1]], 0, p)
    run(
      stoneSides,
      [
        [0, 2.02],
        [0.13, 2.06],
        [0.13, 2.26],
        [0.06, 2.36],
        [0, 2.38],
      ],
      TRIM,
    )
    run(
      stoneSides,
      [
        [0, 6.14],
        [0.05, 6.16],
        [0.07, 6.27],
        [0.12, 6.32],
        [0.14, 6.42],
        [0, 6.5],
      ],
      TRIM,
    )
    run(
      stoneSides,
      [
        [0, 10.72],
        [0.06, 10.74],
        [0.08, 10.88],
        [0, 10.9],
      ],
      TRIM,
    )
    // The ledge with its zinc cover goes all the way round.
    const ledge: V2[] = [SW, SE, ...girdle, NW]
    sweep(
      m,
      ledge,
      [
        [0, 11.1],
        [0.32, 11.1],
        [0.35, 11.17],
        [0.4, 11.2],
        [0.4, 11.38],
      ],
      0,
      TRIM,
      true,
    )
    sweep(
      m,
      ledge,
      [
        [0.4, 11.38],
        [0.43, 11.37],
        [0.43, 11.41],
        [0, 11.52],
      ],
      0,
      LEAD,
      true,
    )
    teeth(link, 0.4, 16.2, 10.93, 0.72, courtTooth)
    teeth(cf, G0 + 0.4, G1 - 0.2, 10.93, 0.72, courtTooth, OUT)
    teeth(cf, G1 + 0.4, courtL - 0.15, 10.93, 0.72, courtTooth)
    teeth(north, 0.15, northL - 0.15, 10.93, 0.72, courtTooth)
    for (const [f, L] of [
      [link, linkL],
      [north, northL],
      [south, 36.1],
      [west, 37.2],
    ] as const)
      for (let u = 0.5; u < L - 3; u += 3.4) out.stain('ledge', f, u, 9.9, u + 3, 10.6, 0.45, 0.13)
    out.stain('ledge', cf, G1 + 0.2, 9.7, courtL, 10.7, 0.5)

    // Cornice, and the gutter that hangs on it. Both stop at the gable.
    const brim = [flat(cf.at(G1, 0)), NE, NW, SW, SE, E1, IC]
    sweep(
      m,
      brim,
      [
        [0, TOP - 0.2],
        [0.08, TOP - 0.18],
        [0.12, TOP - 0.04],
        [0.34, TOP],
        [0.38, TOP + 0.1],
        [0.3, TOP + 0.14],
      ],
      0,
      TRIM,
    )
    sweep(
      m,
      brim,
      fine
        ? [
            [0.38, 0.1],
            [0.41, 0.03],
            [0.47, 0.0],
            [0.53, 0.03],
            [0.56, 0.1],
            [0.55, 0.15],
            [0.53, 0.1],
            [0.47, 0.05],
            [0.4, 0.12],
          ]
        : [
            [0.38, 0],
            [0.56, 0],
            [0.56, 0.14],
          ],
      TOP,
      ZINC,
    )

    // The photos show clean, newly laid tiles.
    m.wear = 0.45
    // ---- Roof: a steep mansard with windows cut into it, a flatter roof above.
    const eave = ring(outline, EAVE[1], EAVE[0]),
      knee = ring(outline, -KNEE[1], KNEE[0]),
      K: V3 = add([0, 0, 0], south.at(15, KNEE[0], -KNEE[1]))
    type Cut = { u: V2; v: V2 }
    /** One steep side, left open where something stands or is cut in. */
    const steep = (i: number, f: Face, cuts: Cut[]) => {
      const j = (i + 1) % 6,
        [e0, e1, k0, k1] = [eave[i], eave[j], knee[i], knee[j]].map(p => f.uv(p)[0]),
        side = (z: number): V2 => {
          const t = (z - EAVE[0]) / (KNEE[0] - EAVE[0])
          return [e0 + (k0 - e0) * t, e1 + (k1 - e1) * t]
        },
        levels = [...new Set([EAVE[0], KNEE[0], ...cuts.flatMap(c => c.v)])].filter(z => z >= EAVE[0] && z <= KNEE[0]).sort((a, b) => a - b)
      for (let n = 0; n + 1 < levels.length; n++) {
        const [z0, z1] = [levels[n], levels[n + 1]],
          here = cuts.filter(c => c.v[0] < (z0 + z1) / 2 && c.v[1] > (z0 + z1) / 2).sort((a, b) => a.u[0] - b.u[0]),
          [a, b] = [side(z0), side(z1)]
        let left: V2 = [a[0], b[0]]
        for (const c of [...here, undefined]) {
          const right: V2 = c ? [c.u[0], c.u[0]] : [a[1], b[1]]
          if (right[0] - left[0] > 0.02 || right[1] - left[1] > 0.02)
            pantiles(
              m,
              [
                f.at(left[0], z0, -behind(z0)),
                f.at(right[0], z0, -behind(z0)),
                f.at(right[1], z1, -behind(z1)),
                f.at(left[1], z1, -behind(z1)),
              ],
              TILE,
              fine && i !== 1,
              i > 3 ? FAR_UP : SHALLOW,
            )
          if (c) left = [c.u[1], c.u[1]]
        }
      }
    }
    /** A window that stands upright in a niche cut into the steep tiles: cream cheeks, zinc round the edge, a small roof with its own gutter. */
    const niche = (f: Face, c: number, w: number, glass: number): Cut => {
      const [v0, v1] = [15.02, 17.12],
        [u0, u1] = [c - w / 2, c + w / 2],
        [d0, d1] = [behind(v0), behind(v1)],
        o = win([c - glass / 2, c + glass / 2, v0 + 0.32, v1 - 0.12], {
          surround: 0,
          sill: 0,
          deep: 0.06,
          trim: CREAM,
          sashes: glass > 1.3 ? 3 : 2,
        })
      field(f, u0, u1, v0, v1, CREAM, [o], -d1)
      m.face([f.at(u0, v0, -d0), f.at(u0, v0, -d1), f.at(u0, v1, -d1)], CREAM)
      m.face([f.at(u1, v0, -d1), f.at(u1, v0, -d0), f.at(u1, v1, -d1)], CREAM)
      m.face([f.at(u0, v0, -d0), f.at(u1, v0, -d0), f.at(u1, v0 + 0.05, -d1), f.at(u0, v0 + 0.05, -d1)], LEAD)
      // roof of the niche: it rests on the knee and looks out over the window
      const lid: V3[] = [
        f.at(u0 - 0.1, v1, 0.42 - d1),
        f.at(u1 + 0.1, v1, 0.42 - d1),
        f.at(u1 + 0.1, v1 + 0.2, -d1 - 0.12),
        f.at(u0 - 0.1, v1 + 0.2, -d1 - 0.12),
      ]
      plate(m, lid, 0.13, LEAD)
      m.face([...lid].reverse(), CREAM)
      if (fine) {
        tube(m, [f.at(u0 - 0.12, v1 + 0.08, 0.47 - d1), f.at(u1 + 0.12, v1 + 0.08, 0.47 - d1)], 0.05, 5, LEAD, true)
        for (const [a, b] of [
          [u0 - 0.1, u0],
          [u1, u1 + 0.1],
        ])
          plate(
            m,
            [f.at(a, v0 - 0.1, -behind(v0 - 0.1)), f.at(b, v0 - 0.1, -behind(v0 - 0.1)), f.at(b, v1, -d1), f.at(a, v1, -d1)],
            0.055,
            LEAD,
          )
        plate(
          m,
          [
            f.at(u0 - 0.1, v0 - 0.22, -behind(v0 - 0.22)),
            f.at(u1 + 0.1, v0 - 0.22, -behind(v0 - 0.22)),
            f.at(u1 + 0.1, v0, -d0),
            f.at(u0 - 0.1, v0, -d0),
          ],
          0.05,
          LEAD,
        )
        f.block(m, c - glass / 2 - 0.05, v0 + 0.24, c + glass / 2 + 0.05, v0 + 0.31, -d1, 0.09 - d1, LEAD)
        tube(
          m,
          [
            f.at(u1 + 0.05, v1 + 0.05, 0.45 - d1),
            f.at(u1 + 0.05, v1 - 0.12, 0.28 - d1),
            f.at(u1 + 0.05, v0 + 0.9, 0.06 - behind(v0 + 0.9)),
          ],
          0.03,
          5,
          LEAD,
        )
      }
      return { u: [u0, u1], v: [v0, v1] }
    }
    // South: three niches, then a long cream dormer behind a strip of tiles.
    const L0 = 15.4,
      L1 = 33.3,
      BACK = 0.45,
      FOOTV = 14.97
    steep(0, south, [...[4, 8.2, 12.45].map(c => niche(south, c, 2.5, 1.7)), { u: [L0, L1], v: [EAVE[0] - 1, KNEE[0] + 1] }])
    pantiles(
      m,
      [south.at(L0, EAVE[0], EAVE[1]), south.at(L1, EAVE[0], EAVE[1]), south.at(L1, FOOTV, -BACK), south.at(L0, FOOTV, -BACK)],
      TILE,
      fine,
      SHALLOW,
    )
    m.face([south.at(L0, EAVE[0], EAVE[1]), south.at(L0, FOOTV, -BACK), south.at(L0, roof(BACK), -BACK)], LEAD)
    m.face([south.at(L1, FOOTV, -BACK), south.at(L1, EAVE[0], EAVE[1]), south.at(L1, roof(BACK), -BACK)], LEAD)
    const eight = Array.from({ length: 8 }, (_, i): V2 => [16.45 + i * 2.07, 17.7 + i * 2.07])
    shed(
      out,
      south,
      {
        span: [L0, L1, FOOTV, 17.5],
        back: BACK,
        roof,
        rise: 0.2,
        openings: grid(eight, [[15.32, 17]]).map(s => win(s, { surround: 0.1, proud: 0.03, sill: 0.08, deep: 0.2, trim: CREAM })),
        front: CREAM,
        cheek: CREAM,
        top: LEAD,
        edge: ZINC,
        over: 0.34,
      },
      fine,
    )
    if (fine)
      for (const u of [L0 + 0.12, L1 - 0.12])
        tube(
          m,
          [south.at(u, 17.45, -0.16), south.at(u, 17.25, 0.1 - BACK), south.at(u, 15, 0.1 - BACK), south.at(u, 14.75, 0.42 - BACK)],
          0.045,
          7,
          ZINC,
        )
    // The plane between the houses, and the valley side towards the link.
    steep(1, east, [])
    const A0 = 1.15,
      A1 = 15.2
    steep(2, link, [{ u: [A0, A1], v: [EAVE[0] - 1, KNEE[0] + 1] }])
    // Above the link the attic is an upright wall hung with red tiles, its windows deep in cream niches.
    pantiles(
      m,
      [link.at(A0, EAVE[0], EAVE[1]), link.at(A1, EAVE[0], EAVE[1]), link.at(A1, 14.72, 0.02), link.at(A0, 14.72, 0.02)],
      TILE,
      false,
    )
    shed(
      out,
      link,
      {
        span: [A0, A1, 14.6, 17.42],
        back: 0,
        roof,
        rise: 0.3,
        openings: [2.85, 4.87, 6.95, 9.1, 11.2, 13.3].map(c =>
          win([c - 0.66, c + 0.66, 15.15, 16.85], { surround: 0, sill: 0.08, deep: 0.42, trim: CREAM }),
        ),
        front: HUNG,
        cheek: HUNG,
        top: TILE,
        edge: { mat: 'paint', tint: '#d8dcda' },
        over: 0.2,
      },
      fine,
    )
    for (const [u, s] of [
      [A0, 1],
      [A1, -1],
    ]) {
      const t = [link.at(u, 14.5, EAVE[1]), link.at(u, 14.6, 0), link.at(u, roof(0), 0)]
      m.face(s > 0 ? t : t.reverse(), LEAD)
    }
    if (fine) tube(m, [link.at(A0 - 0.05, 17.4, 0.28), link.at(A1 + 0.05, 17.4, 0.28)], 0.06, 7, ZINC, true)
    // Court: the gable stands before the lowest tiles, which would look out in front of it. Then three niches.
    const SHOW = 14.9
    steep(3, cf, [
      { u: [G0, G1], v: [EAVE[0] - 1, SHOW] },
      ...[13.4, 15.7, 18].map((c, i) => niche(cf, c, i === 1 ? 2 : 1.9, i === 1 ? 1.4 : 1.2)),
    ])
    m.face([cf.at(G1, EAVE[0], EAVE[1]), cf.at(G1, SHOW, -behind(SHOW)), cf.at(G1, EAVE[0], 0)], LEAD)
    steep(
      4,
      north,
      [4.3, 8.1, 11.9].map(c => niche(north, c, 1.9, 1.2)),
    )
    // West: eight niches, the third one from the south wide. Places from the aerial picture.
    steep(
      5,
      west,
      [52.9, 49.5, 45.4, 41.5, 37.9, 34.1, 31.3, 28.6].map((y, i) =>
        niche(west, west.uv([221.5, y, 0])[0], i === 3 ? 2.3 : 1.7, i === 3 ? 1.5 : 1.05),
      ),
    )
    // The west wing keeps its own hipped end; the roof of the south wing runs into it a little lower.
    const [k0, k1, k2, k3, k4, k5] = knee
    for (const poly of [
      [k0, K, R1],
      [K, RL, R1],
      [K, k1, R2, RL],
      [k2, k3, RL, R2],
      [k3, k4, R3, R1, RL],
      [k4, k5, R3],
      [k5, k0, R1, R3],
    ])
      pantiles(m, poly, TILE, fine, FAR_UP)
    m.face([k1, k2, R2], TILE)
    for (const path of [
      [eave[0], k0, R1],
      [K, R1],
      [R1, R3],
      [RL, R2],
      [eave[1], k1, R2],
      [k2, R2],
      [eave[4], k4, R3],
      [eave[5], k5, R3],
    ])
      ridge(m, path, TILE, 0.11)
    // the flatter tiles look out over the steep ones
    sweep(
      m,
      [flat(cf.at(-1.4, 0)), NE, NW, SW, flat(south.at(L0, 0))],
      [
        [-1.38, 17.7],
        [-1.12, 17.68],
        [-1.12, 17.76],
        [-1.4, 17.92],
      ],
      0,
      { mat: 'roof-tile', tint: '#8a3f2c', k: 0.8 },
    )

    m.wear = 1
    // ---- The curved gable: 7.5 m of rough stone with a smooth coping, an oval window and the tablet with the name of the office.
    const half: V2[] = [
        [0, 19.32],
        [0.33, 19.27],
        [0.9, 19.02],
        [1.42, 18.55],
        [1.88, 17.98],
        [2.22, 17.4],
        [2.52, 16.92],
        [2.91, 16.5],
        [3.2, 16.02],
        [3.42, 15.4],
        [3.56, 14.95],
        [3.9, 14.72],
      ],
      /** One more point between each two, on a round line through all of them. */ round: V2[] = fine
        ? half.flatMap((p, i): V2[] => {
            const [a, c, e] = [half[Math.max(0, i - 1)], half[i + 1], half[Math.min(half.length - 1, i + 2)]]
            return c ? [p, [(9 * (p[0] + c[0]) - a[0] - e[0]) / 16, (9 * (p[1] + c[1]) - a[1] - e[1]) / 16]] : [p]
          })
        : half,
      /** From the left foot over the point to the right foot. */ curve: V2[] = [
        ...round
          .slice(1)
          .reverse()
          .map((p): V2 => [AX - p[0], p[1]]),
        ...round.map((p): V2 => [AX + p[0], p[1]]),
      ],
      inner = curve.slice(1, -1).map((p): V2 => [Math.max(G0, Math.min(G1, p[0])), p[1]]),
      plane = (p: V2, d: number) => cf.at(p[0], p[1], d),
      eye: V2[] = oval(AX, 17.05, 0.94, 0.48, 24)
    m.face(
      [plane([G0, 14.18], OUT), plane([G1, 14.18], OUT), ...[...inner].reverse().map(p => plane(p, OUT))],
      DRESSED,
      fine ? [eye.map(p => plane(p, OUT))] : [],
    )
    {
      // coping: a double roll in front, a slab with zinc on top that covers wall and tiles
      const o = mitres(curve, false),
        off = (i: number, e: number): V2 => [curve[i][0] - o[i][0] * e, curve[i][1] - o[i][1] * e],
        prof: V2[] = [
          [OUT, -0.42],
          [OUT + 0.05, -0.4],
          [OUT + 0.05, -0.3],
          [OUT + 0.12, -0.25],
          [OUT + 0.12, -0.08],
          [OUT + 0.17, -0.04],
          [OUT + 0.17, 0.05],
        ],
        cap: V2[] = [
          [OUT + 0.17, 0.05],
          [OUT + 0.2, 0.045],
          [OUT + 0.2, 0.08],
          [-0.2, 0.1],
          [-0.2, -0.1],
        ]
      for (const [q, p] of [
        [fine ? prof : [prof[0], prof[4], prof[6]], TRIM],
        [cap, LEAD],
      ] as const)
        for (let i = 0; i + 1 < curve.length; i++)
          for (let k = 0; k + 1 < q.length; k++)
            m.face(
              [
                cf.at(...off(i, q[k][1]), q[k][0]),
                cf.at(...off(i + 1, q[k][1]), q[k][0]),
                cf.at(...off(i + 1, q[k + 1][1]), q[k + 1][0]),
                cf.at(...off(i, q[k + 1][1]), q[k + 1][0]),
              ],
              p,
            )
      // the foot of the coping ends flat
      for (const [i, s] of [
        [0, -1],
        [curve.length - 1, 1],
      ]) {
        const a = off(i, -0.42),
          b = off(i, 0.05)
        const t = [
          cf.at(a[0], a[1], OUT),
          cf.at(a[0], a[1], OUT + 0.17),
          cf.at(b[0], b[1], OUT + 0.17),
          cf.at(b[0], b[1], -0.2),
          cf.at(a[0], a[1], -0.2),
        ]
        m.face(s > 0 ? t : t.reverse(), TRIM)
      }
      // the little tiled roof behind it follows the curve back into the main roof
      const into = (v: number) => {
        let d = 0
        while (roof(d) < v && d < 6) d += 0.02
        return d + 0.1
      }
      for (let i = 0; i + 1 < curve.length; i++) {
        const [a, b] = [off(i, -0.06), off(i + 1, -0.06)]
        m.face(
          [cf.at(a[0], a[1], 0.2), cf.at(b[0], b[1], 0.2), cf.at(b[0], b[1], -into(b[1])), cf.at(a[0], a[1], -into(a[1]))],
          a[1] < 16.6 ? LEAD : TILE,
        )
      }
    }
    if (fine) {
      m.paint(TRIM)
      for (let i = 0; i < eye.length; i++) {
        const [a, b] = [eye[i], eye[(i + 1) % eye.length]]
        m.face([plane(a, OUT), plane(b, OUT), plane(b, 0.02), plane(a, 0.02)])
      }
      out.on(
        cf,
        stoneWindow(
          {
            w: 1.94,
            h: 1,
            sashes: 3,
            bars: [1, 1],
            transom: 0,
            surround: 0,
            sill: 0,
            deep: 0.01,
            fw: 0.09,
            frame: '#f3f1ea',
            room: 'office',
          },
          true,
        ),
        AX,
        16.55,
        0.02,
      )
      wreath(
        m,
        cf,
        AX,
        17.05,
        0.94,
        0.48,
        [
          [OUT, 0],
          [OUT + 0.1, 0.02],
          [OUT + 0.14, 0.09],
          [OUT + 0.1, 0.17],
          [OUT + 0.07, 0.19],
          [OUT + 0.07, 0.26],
          [OUT, 0.29],
        ],
        28,
        TRIM,
      )
      // Tablet. Its frame of scrolls, fruit and two figures is sculpture by an unknown hand and is left out.
      m.face(
        oval(AX, 15.36, 1.62, 0.74, 32).map(p => plane(p, OUT + 0.05)),
        TRIM,
      )
      wreath(
        m,
        cf,
        AX,
        15.36,
        1.62,
        0.74,
        [
          [OUT + 0.05, 0],
          [OUT + 0.13, 0.03],
          [OUT + 0.17, 0.1],
          [OUT + 0.13, 0.18],
          [OUT + 0.08, 0.2],
          [OUT + 0.08, 0.27],
          [OUT, 0.3],
        ],
        32,
        TRIM,
      )
      const turn = compass(cf.n)
      for (const [text, v, w, h] of [
        ['LANDES=', 15.77, 0.98, 0.25],
        ['VERSICHERUNGSANSTALT', 15.36, 2.95, 0.27],
        ['WESTFALEN', 14.93, 1.75, 0.27],
      ] as const)
        out.signs.push({ text, at: [...cf.at(AX, v, OUT + 0.058)], bearing: turn, w, h, kind: 'letters', fg: '#665236', bg: '#bcae96' })
      cf.block(m, AX - 0.34, 14.2, AX + 0.34, 14.6, OUT, OUT + 0.24, TRIM)
      out.signs.push({
        text: '1910',
        at: [...cf.at(AX, 14.41, OUT + 0.248)],
        bearing: turn,
        w: 0.46,
        h: 0.22,
        kind: 'letters',
        fg: '#665236',
        bg: '#bcae96',
      })
      // plain blocks and bowls either side
      for (const k of [-2.62, 2.62]) {
        cf.block(m, AX + k - 0.36, 14.18, AX + k + 0.36, 14.52, OUT, OUT + 0.3, TRIM)
        cf.block(m, AX + k - 0.42, 14.52, AX + k + 0.42, 14.6, OUT, OUT + 0.36, TRIM)
        lathe(
          m,
          [...cf.at(AX + k, 14.6, OUT + 0.02)],
          [
            [0.2, 0],
            [0.2, 0.05],
            [0.12, 0.1],
            [0.17, 0.17],
            [0.3, 0.32],
            [0.34, 0.42],
            [0.34, 0.47],
            [0.27, 0.48],
            [0.16, 0.56],
            [0, 0.6],
          ],
          14,
          { mat: 'stone', tint: '#a99a7c' },
        )
      }
      out.stain('sill', cf, AX - 1.9, 14.62, AX + 1.9, 15.4, 0.25, OUT + 0.012)
      for (const k of [-1, 1]) out.stain('ledge', cf, AX + k * 2.2 - 0.6, 15.9, AX + k * 2.2 + 0.6, 17, 0.45, OUT + 0.012)
    }

    // ---- Round stair tower with leaded panes.
    const C: V2 = [239.5, 41.15],
      r = 2.35,
      MID = Math.PI / 4,
      deg = Math.PI / 180,
      N = fine ? 24 : 8,
      from = MID - 105 * deg,
      to = MID + 105 * deg,
      drum = (z: number, profile: V2[], p: Paint, n = N, a = from, b = to) => lathe(m, [C[0], C[1], z], profile, n, p, a, b),
      /** Windows sit at these angles from the portal, as [middle, half the width]. */ slots: V2[] = [
        [-36, 10],
        [0, 13.5],
        [36, 10],
      ],
      REVEAL = 0.24
    /** Thin lead between small panes, just in front of the glass. */
    const lattice = (f: Face, w: number, v0: number, v1: number, nu: number, nv: number) => {
      m.paint({ mat: 'paint', tint: '#3c3f3f' })
      for (let i = 1; i < nu; i++)
        if (i * 2 !== nu) f.panel(m, -w / 2 + (w * i) / nu - 0.006, v0 + 0.05, -w / 2 + (w * i) / nu + 0.006, v1 - 0.05, 0.012)
      for (let i = 1; i < nv; i++)
        f.panel(m, -w / 2 + 0.05, v0 + ((v1 - v0) * i) / nv - 0.006, w / 2 - 0.05, v0 + ((v1 - v0) * i) / nv + 0.006, 0.013)
    }
    /** One storey of the drum with windows between smooth piers. */
    const storey = (
      z0: number,
      z1: number,
      v0: number,
      v1: number,
      list: V2[],
      pier: Paint,
      rest: Paint,
      bars: [number, number],
      transom: number,
    ) => {
      if (!fine) {
        drum(
          z0,
          [
            [r, 0],
            [r, z1 - z0],
          ],
          rest,
        )
        for (const [c, h] of list) {
          const a = MID + c * deg,
            w = 2 * r * Math.sin(h * deg),
            f = new Face([C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r, 0], [Math.cos(a), Math.sin(a), 0])
          out.on(f, win([0, w, v0, v1], { surround: 0 }).part, 0, v0, 0.03)
        }
        return
      }
      drum(
        z0,
        [
          [r, 0],
          [r, v0 - z0],
          [r - REVEAL - 0.06, v0 - z0 + 0.02],
        ],
        rest,
      )
      drum(
        v1,
        [
          [r - REVEAL - 0.06, 0],
          [r, 0],
          [r, z1 - v1],
        ],
        rest,
      )
      const cuts = [...list].sort((a, b) => a[0] - b[0])
      let last = from
      for (const s of [...cuts, undefined]) {
        const end = s ? MID + (s[0] - s[1]) * deg : to
        drum(
          v0,
          [
            [r, 0],
            [r, v1 - v0],
          ],
          pier,
          Math.max(2, Math.round((end - last) / deg / 5)),
          last,
          end,
        )
        if (!s) break
        last = MID + (s[0] + s[1]) * deg
        const q = (a: number, k: number, z: number): V3 => [C[0] + Math.cos(a) * k, C[1] + Math.sin(a) * k, z],
          b = r - REVEAL - 0.08
        m.face([q(end, r, v0), q(end, b, v0), q(end, b, v1), q(end, r, v1)], pier)
        m.face([q(last, b, v0), q(last, r, v0), q(last, r, v1), q(last, b, v1)], pier)
        const a = MID + s[0] * deg,
          k = (r - REVEAL) * Math.cos(s[1] * deg),
          w = 2 * (r - REVEAL) * Math.sin(s[1] * deg),
          f = new Face([C[0] + Math.cos(a) * k, C[1] + Math.sin(a) * k, 0], [Math.cos(a), Math.sin(a), 0])
        out.on(
          f,
          stoneWindow(
            {
              w: Math.round(w * 100) / 100,
              h: v1 - v0,
              sashes: w > 0.6 ? 2 : 1,
              bars: [1, 1],
              transom,
              surround: 0,
              sill: 0,
              deep: 0.02,
              fw: 0.05,
              frame: '#ece9df',
              // no lamps: from below they were white bars across the leaded glass
              room: 'dark',
            },
            true,
          ),
          0,
          v0,
          0.02,
        )
        lattice(f, w, v0, v1, w > 0.6 ? bars[0] * 2 : bars[0], bars[1])
      }
    }
    storey(
      -1,
      6.12,
      1.95,
      4,
      fine
        ? [
            [-47, 6],
            [47, 6],
          ]
        : [],
      TRIM,
      fine ? MORTAR : DRESSED,
      [3, 9],
      0,
    )
    if (fine) {
      // rough blocks go round the foot of the tower, except where portal and windows are
      const r2 = random('turm')
      for (const [levels, step, lift] of [
        [LOW, 0.46, 0],
        [GROUND, 0.42, 0],
      ] as const)
        for (let k = 0; k + 1 < levels.length; k++) {
          const [v0, v1] = [levels[k], levels[k + 1]],
            half = v0 < 4.86 ? 41 : v0 < 6 ? 27 : 0,
            gaps: V2[] = v1 > 1.98 && v0 < 3.97 ? [[-53, 53]] : [[-half, half]]
          let a = -82
          for (const [x0, x1] of [...gaps, [82, 82] as V2]) {
            for (const [p, q] of lengths(r2, a, x0, (step / r) * (180 / Math.PI))) {
              const c = MID + ((p + q) / 2) * deg,
                w = 2 * r * Math.sin(((q - p) / 2) * deg),
                k2 = r * Math.cos(((q - p) / 2) * deg) + lift
              out.put(
                boss(Math.round(w * 50) / 50, v1 - v0, Math.floor(r2() * 3)),
                [C[0] + Math.cos(c) * k2, C[1] + Math.sin(c) * k2, v0],
                c + Math.PI / 2,
              )
            }
            a = x1
          }
        }
    }
    storey(6.4, 10.9, 6.72, 9.45, slots, DRESSED, DRESSED, [4, 14], 0.36)
    storey(11.5, 14.2, 11.98, 13.7, slots, TRIM, TRIM, [3, 8], 0.52)
    const hoop = (z: number, profile: V2[], p: Paint) =>
      drum(
        z,
        (fine ? profile : [profile[0], profile[profile.length - 2], profile[profile.length - 1]]).map(([d, h]): V2 => [r + d, h]),
        p,
      )
    hoop(
      1.98,
      [
        [0, 0],
        [0.1, 0.05],
        [0.1, 0.26],
        [0, 0.36],
      ],
      TRIM,
    )
    hoop(
      6.02,
      [
        [0, 0],
        [0.06, 0.03],
        [0.09, 0.18],
        [0.17, 0.26],
        [0.19, 0.38],
        [0, 0.48],
      ],
      TRIM,
    )
    if (fine) {
      // a band of upright grooves above the tall panes
      hoop(
        9.62,
        [
          [0, 0],
          [0.05, 0.02],
          [0.05, 0.1],
          [0, 0.12],
        ],
        TRIM,
      )
      const groove = new Part(),
        g = new Face([0, 0, 0], [0, -1, 0])
      g.block(groove.m, -0.045, 0, 0.045, 0.5, 0, 0.03, TRIM)
      for (let a = -88; a <= 88; a += 4) {
        const t = MID + a * deg
        out.put(groove, [C[0] + Math.cos(t) * r, C[1] + Math.sin(t) * r, 9.76], t + Math.PI / 2)
      }
      hoop(
        10.3,
        [
          [0, 0],
          [0.07, 0.03],
          [0.07, 0.12],
          [0, 0.16],
        ],
        TRIM,
      )
      for (let a = -84; a <= 84; a += 14) {
        const t = MID + a * deg
        out.put(courtTooth, [C[0] + Math.cos(t) * r, C[1] + Math.sin(t) * r, 10.93], t + Math.PI / 2)
      }
      // flat strips with a small capital between the top windows
      for (const a of [-57, -19.5, 19.5, 57]) {
        const t = MID + a * deg,
          f = new Face([C[0] + Math.cos(t) * (r - 0.03), C[1] + Math.sin(t) * (r - 0.03), 0], [Math.cos(t), Math.sin(t), 0])
        f.block(m, -0.15, 11.9, 0.15, 12.1, 0, 0.11, TRIM)
        f.block(m, -0.12, 12.1, 0.12, 13.5, 0, 0.08, TRIM)
        f.block(m, -0.16, 13.5, 0.16, 13.72, 0, 0.13, TRIM)
      }
    }
    hoop(
      10.78,
      [
        [0, 0],
        [0.05, 0.02],
        [0.07, 0.12],
        [0, 0.14],
      ],
      TRIM,
    )
    hoop(
      11.1,
      [
        [0, 0],
        [0.32, 0],
        [0.36, 0.08],
        [0.4, 0.1],
        [0.4, 0.28],
      ],
      TRIM,
    )
    hoop(
      11.38,
      [
        [0.4, 0],
        [0.43, -0.01],
        [0.43, 0.03],
        [0, 0.14],
      ],
      LEAD,
    )
    hoop(
      13.78,
      [
        [0, 0],
        [0.06, 0.04],
        [0.07, 0.24],
        [0.15, 0.32],
        [0.18, 0.5],
        [0.26, 0.58],
        [0.26, 0.68],
        [0, 0.7],
      ],
      TRIM,
    )
    lathe(
      m,
      [C[0], C[1], 14.42],
      [
        [r + 0.24, 0],
        [r + 0.34, -0.02],
        [r + 0.38, 0.06],
        [r + 0.36, 0.13],
        [r + 0.2, 0.1],
      ],
      fine ? 28 : 8,
      ZINC,
    )
    lathe(
      m,
      [C[0], C[1], 14.5],
      [
        [r + 0.3, 0],
        [r + 0.12, 0.5],
        [r - 0.12, 1.02],
        [r - 0.48, 1.6],
        [r - 0.95, 2.16],
        [r - 1.45, 2.66],
        [r - 1.86, 3.12],
        [r - 2.1, 3.5],
      ],
      fine ? 28 : 8,
      SLATE,
    )
    lathe(
      m,
      [C[0], C[1], 17.95],
      [
        [0.3, 0],
        [0.2, 0.2],
        [0.11, 0.62],
        [0.055, 1.12],
        [0.05, 1.2],
        [0.14, 1.27],
        [0.18, 1.38],
        [0.14, 1.5],
        [0.03, 1.57],
        [0.02, 1.75],
        [0, 1.76],
      ],
      fine ? 10 : 4,
      ZINC,
    )
    lathe(
      out.hit,
      [C[0], C[1], -1],
      [
        [r, 0],
        [r, 8],
      ],
      10,
    )
    drain(link, 15.98)
    drain(cf, 20.67)
    if (fine)
      tube(
        m,
        [
          cf.at(G0 + 0.26, 14.9, OUT + 0.2),
          cf.at(G0 + 0.26, 11.9, OUT + 0.1),
          cf.at(G0 + 0.26, 11.55, OUT + 0.54),
          cf.at(G0 + 0.26, 11.1, OUT + 0.54),
          cf.at(G0 + 0.26, 10.7, OUT + 0.13),
          cf.at(G0 + 0.26, 0, OUT + 0.17),
        ],
        0.055,
        6,
        ZINC,
      )

    // ---- Portal in front of the tower: two columns, a beam, a blue door of many panes.
    const s = Math.SQRT1_2,
      gate = new Face([C[0] + s * 2.95, C[1] + s * 2.95, 0], [s, s, 0]),
      DOOR = 0.78,
      BASE = 0.47,
      UNDER = 4.1,
      MOSS: Paint = { mat: 'stone', tint: '#7f8060' }
    gate.block(m, -2.15, -0.5, 2.15, BASE, -0.85, 0.72, GRANITE)
    gate.block(m, -0.93, BASE, 0.93, 0.66, -0.85, 0.02, GRANITE)
    if (fine) gate.block(m, -0.93, 0.66, 0.93, DOOR, -0.85, -0.28, GRANITE)
    // jambs, and the wall round the door
    for (const k of [-1, 1]) {
      gate.block(m, Math.min(k * 0.93, k * 1.72), BASE, Math.max(k * 0.93, k * 1.72), UNDER, -0.95, -0.24, DRESSED)
      if (fine) {
        gate.block(m, Math.min(k * 0.93, k * 1.02), DOOR, Math.max(k * 0.93, k * 1.02), 3.9, -0.24, -0.18, TRIM)
        gate.block(m, k * 1.34 - 0.24, 3.78, k * 1.34 + 0.24, UNDER, -0.24, -0.1, TRIM)
      }
    }
    gate.block(m, -0.93, 3.84, 0.93, UNDER, -0.95, -0.3, TRIM)
    // beam in three steps, frieze, and a cornice that looks far out
    for (const [w, v0, v1, d] of [
      [1.54, UNDER, 4.2, 0.36],
      [1.57, 4.2, 4.27, 0.39],
      [1.54, 4.27, 4.58, 0.35],
      [1.6, 4.58, 4.65, 0.42],
      [1.72, 4.65, 4.72, 0.56],
      [1.82, 4.72, 4.86, 0.66],
    ])
      if (fine || w === 1.57 || w === 1.82) gate.block(m, -w, fine ? v0 : v0 - 0.4, w, v1, -0.95, d, TRIM)
    if (fine) gate.block(m, -1.84, 4.86, 1.84, 4.885, -0.95, 0.68, LEAD)
    for (const k of [-1, 1]) {
      const [x, y] = gate.at(k * 1.29, 0, 0.1),
        turn = Math.atan2(gate.t[1], gate.t[0]),
        H = UNDER - BASE
      if (fine) box(m, [x, y, BASE], 0.62, 0.62, 0.2, turn, MOSS)
      if (fine)
        lathe(
          m,
          [x, y, BASE + 0.2],
          [
            [0.29, 0],
            [0.31, 0.05],
            [0.28, 0.1],
            [0.25, 0.13],
            [0.27, 0.18],
            [0.25, 0.23],
            [0.225, 0.25],
          ],
          fine ? 16 : 5,
          MOSS,
        )
      lathe(
        m,
        [x, y, BASE],
        fine
          ? [
              [0.225, 0.45],
              [0.235, 0.47],
              [0.235, 0.95],
              [0.225, 0.97],
              [0.22, 1.4],
              [0.205, H - 0.95],
            ]
          : [
              [0.23, 0],
              [0.21, H],
            ],
        fine ? 16 : 5,
        TRIM,
      )
      if (!fine) continue
      // grooves only on the neck, then a simple capital with two scrolls
      const neck = Array.from({ length: 48 }, (_, i): V2 => {
        const a = (i / 48) * Math.PI * 2,
          k2 = i % 3 === 0 ? 0.187 : 0.207
        return [x + Math.cos(a) * k2, y + Math.sin(a) * k2]
      })
      prism(m, neck, BASE + H - 0.95, BASE + H - 0.48, TRIM, false)
      lathe(
        m,
        [x, y, BASE + H - 0.48],
        [
          [0.2, 0],
          [0.235, 0.02],
          [0.235, 0.06],
          [0.21, 0.08],
          [0.22, 0.2],
          [0.27, 0.32],
        ],
        20,
        TRIM,
      )
      box(m, [x, y, BASE + H - 0.13], 0.56, 0.56, 0.13, turn, TRIM, true)
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        const q = gate.at(k * 1.29 + a * 0.2, BASE + H - 0.24, 0.1 + b * 0.2)
        volute(m, q, gate.n, 0.095, 0.1)
      }
      // plain bowl on a block
      const top = gate.at(k * 1.3, 4.885, 0.16)
      box(m, [...top], 0.5, 0.5, 0.32, turn, TRIM)
      lathe(
        m,
        [top[0], top[1], top[2] + 0.32],
        [
          [0.16, 0],
          [0.16, 0.05],
          [0.1, 0.1],
          [0.15, 0.17],
          [0.25, 0.36],
          [0.29, 0.48],
          [0.29, 0.53],
          [0.23, 0.54],
          [0.13, 0.62],
          [0, 0.66],
        ],
        14,
        { mat: 'stone', tint: '#a3997b' },
      )
    }
    // A smooth arched field between them. In reality a horse in relief under fruit and scrolls; nobody says by whom, so it stays empty.
    {
      const bow: V2[] = [
          [-0.95, 4.885],
          [-0.95, 5.45],
          [-0.82, 5.85],
          [-0.5, 6.1],
          [0, 6.18],
          [0.5, 6.1],
          [0.82, 5.85],
          [0.95, 5.45],
          [0.95, 4.885],
        ],
        inside = bow.map((p): V2 => [p[0] * 0.78, p[1] <= 4.9 ? p[1] : 4.885 + (p[1] - 4.885) * 0.8]),
        at = (p: V2, d: number) => gate.at(p[0], p[1], d)
      m.paint(TRIM)
      m.face([...inside].reverse().map(p => at(p, -0.18)))
      for (let i = 0; i + 1 < bow.length; i++) {
        const [a, b, c, d] = [bow[i], bow[i + 1], inside[i + 1], inside[i]]
        m.face([at(d, -0.02), at(c, -0.02), at(b, 0.06), at(a, 0.06)])
        m.face([at(a, 0.06), at(b, 0.06), at(b, -0.95), at(a, -0.95)])
        m.face([at(d, -0.18), at(c, -0.18), at(c, -0.02), at(d, -0.02)])
      }
    }
    // Door: two leaves of dark blue wood, each with two by six panes in pale beads.
    gate.panel(m, -0.93, DOOR, 0.93, 3.84, -0.36, BLUE)
    if (fine) {
      const pane = stoneWindow(
          {
            w: 0.33,
            h: 0.4,
            sashes: 1,
            bars: [1, 1],
            transom: 0,
            surround: 0,
            sill: 0,
            deep: 0.005,
            fw: 0.012,
            frame: '#c9c2a8',
            trim: BLUE,
            room: 'hall',
          },
          true,
        ),
        bead = new Part(),
        g = new Face([0, 0, 0], [0, -1, 0])
      for (const [u0, v0, u1, v1] of [
        [-0.187, -0.022, -0.165, 0.422],
        [0.165, -0.022, 0.187, 0.422],
        [-0.165, -0.022, 0.165, 0],
        [-0.165, 0.4, 0.165, 0.422],
      ])
        g.panel(bead.m, u0, v0, u1, v1, 0.02, { mat: 'paint', tint: '#b9ad8c' })
      for (const x of [-0.66, -0.235, 0.235, 0.66])
        for (let i = 0; i < 6; i++) {
          const v = DOOR + 0.08 + i * 0.5
          out.on(gate, pane, x, v, -0.35)
          out.on(gate, bead, x, v, -0.355)
        }
      gate.block(m, -0.035, DOOR, 0.035, 3.84, -0.36, -0.325, BLUE)
      tube(m, [gate.at(0.08, DOOR + 1.06, -0.33), gate.at(0.08, DOOR + 1.06, -0.26), gate.at(0.2, DOOR + 1.06, -0.26)], 0.012, 6, ZINC)
      // glass lamp like a diamond under the beam
      const lamp = gate.at(0, UNDER, 0)
      lathe(
        m,
        [lamp[0], lamp[1], UNDER - 0.24],
        [
          [0, 0],
          [0.17, 0.17],
          [0.17, 0.2],
        ],
        4,
        { mat: 'lacquer', tint: '#dcd8c8' },
      )
      box(m, [lamp[0], lamp[1], UNDER - 0.04], 0.26, 0.26, 0.04, 0, ZINC, true)
      const no = gate.at(0, 4.42, 0.358)
      out.signs.push({ text: 'A', at: [...no], bearing: 45, w: 0.22, h: 0.25, kind: 'letters', fg: '#3b342a', bg: '#bcae96' })
      // gratings to wipe the feet on
      for (const x of [-0.95, 0.12]) {
        gate.block(m, x, 0.1, x + 0.83, 0.205, 0.86, 1.3, { mat: 'metal', tint: '#6b7072' })
        gate.panel(m, x + 0.04, 0.1, x + 0.79, 0.2, 1.301, IRON)
      }
      // railing round the light well on the left
      const post2 = (u: number) => tube(m, [gate.at(u, 0, 0.42), gate.at(u, 1.14, 0.42)], 0.022, 6, IRON, true)
      for (const u of [-2.25, -3.45, -4.65]) post2(u)
      for (const v of [0.32, 1.0, 1.12]) tube(m, [gate.at(-4.65, v, 0.42), gate.at(-2.25, v, 0.42)], v > 1.1 ? 0.02 : 0.012, 6, IRON)
      for (const u of [-3.45, -4.65]) {
        tube(m, [gate.at(u, 0.32, 0.42), gate.at(u + 1.2, 1, 0.42)], 0.01, 5, IRON)
        tube(m, [gate.at(u, 1, 0.42), gate.at(u + 1.2, 0.32, 0.42)], 0.01, 5, IRON)
        gate.block(m, u + 0.56, 0.62, u + 0.64, 0.7, 0.405, 0.435, IRON)
      }
      out.stain('foot', gate, -2.15, 0.15, 2.15, BASE, 0.7, 0.73)
      // beside it: a blue-green board on a post (blank), a slim ashtray and the bins for paper and waste
      const POST: Paint = { mat: 'metal', tint: '#8d9294' }
      tube(m, [gate.at(2.72, -0.2, 0.62), gate.at(2.72, 2.62, 0.62)], 0.028, 8, POST, true)
      gate.block(m, 2.24, 1.86, 3.2, 2.6, 0.655, 0.675, { mat: 'paint', tint: '#1f7f8f' })
      gate.block(m, 2.24, 1.86, 3.2, 2.6, 0.65, 0.655, POST)
      gate.block(m, 2.32, 2.1, 3.12, 2.108, 0.675, 0.677, { mat: 'paint', tint: '#c3d4d6' })
      gate.block(m, 2.32, 0, 2.48, 1.02, 0.3, 0.44, { mat: 'paint', tint: '#2a2c2e' })
      gate.block(m, 2.335, 0.86, 2.465, 0.96, 0.44, 0.443, { mat: 'paint', tint: '#101112' })
      bins(m, gate, 2.86, 0.1)
    }
    const solid = (w: number, d: number, top: number) =>
      prism(out.hit, [gate.at(-w, 0, -1), gate.at(-w, 0, d), gate.at(w, 0, d), gate.at(w, 0, -1)].map(flat), -1, top)
    solid(2.15, 0.72, BASE)
    solid(0.93, 0.02, 0.66)
    solid(1.72, -0.26, 4.7)
    for (const k of [-1, 1]) {
      const [x, y] = gate.at(k * 1.29, 0, 0.1)
      box(out.hit, [x, y, 0], 0.5, 0.5, 4, Math.PI / 4)
    }

    // ---- Out of sight inside the house: a second sheet behind every front in the shade. The shadow of a wall as thin as paper begins a hand's breadth
    // behind it, and the stone, the frames and the reveals of such a front would glitter as if the sun stood on them.
    if (fine) {
      const liner = (f: Face, u0: number, u1: number, top: number, ends: [boolean, boolean]) => {
        const deep = 0.8,
          [a, b] = [ends[0] ? u0 + 0.8 : u0, ends[1] ? u1 - 0.8 : u1]
        f.panel(m, a, -1.2, b, top, -deep, INSIDE)
        for (const [on, u, w] of [
          [ends[0], u0 + 0.03, a],
          [ends[1], u1 - 0.03, b],
        ] as const) {
          if (!on) continue
          const end = [f.at(u, -1.2, -0.03), f.at(w, -1.2, -deep - 0.05), f.at(w, top, -deep - 0.05), f.at(u, top, -0.03)]
          m.face(end, INSIDE)
          m.face([...end].reverse(), INSIDE)
        }
      }
      liner(west, 0, 37.33, TOP + 0.3, [true, true])
      // and one across the seam where the brick piers of both sides meet at the corner
      west.panel(m, 36.9, 2.45, 37.42, 10.5, 0.05, INSIDE)
      west.panel(m, 36.9, 12.1, 37.4, 13.85, 0.04, INSIDE)
      liner(north, 0, northL, TOP + 0.3, [true, true])
      liner(link, 0, linkL, TOP + 0.3, [true, true])
      // the upright attic over the link
      link.panel(m, A0 + 0.1, TOP + 0.3, A1 - 0.1, 17.3, -0.8, INSIDE)
    }

    // ---- On the roof: chimneys with slotted heads, roof windows, gratings against sliding snow.
    const stack = (x: number, y: number, w: number, d: number, z0: number, z1: number, turn = 0) => {
      const body: Paint = { mat: 'plaster', tint: '#98805f' },
        head: Paint = { mat: 'concrete', tint: '#6d6252' }
      box(m, [x, y, z0], w, d, z1 - z0 - (fine ? 0.62 : 0), turn, body)
      if (!fine) return
      box(m, [x, y, z1 - 0.62], w + 0.12, d + 0.12, 0.16, turn, head, true)
      // corner posts, and one between on the long side, carry the lid
      const n = d > 0.75 ? 2 : 1
      for (const i of [-1, 1])
        for (let j = 0; j <= n; j++)
          box(m, [x + (i * (w - 0.1)) / 2, y + (j / n - 0.5) * (d - 0.1), z1 - 0.46], 0.14, 0.14, 0.28, turn, head)
      box(m, [x, y, z1 - 0.46], w * 0.5, d * 0.5, 0.26, turn, { mat: 'paint', tint: '#15130f' })
      box(m, [x, y, z1 - 0.18], w + 0.16, d + 0.16, 0.18, turn, head, true)
      box(m, [x, y, z0 + 0.9], w + 0.1, d + 0.1, 0.1, turn, LEAD)
      tube(
        m,
        [
          [x, y, z1],
          [x, y, z1 + 0.9],
        ],
        0.012,
        4,
        ZINC,
      )
    }
    stack(230.95, 42.65, 0.6, 0.6, 21.4, 24.5)
    stack(230.95, 50.15, 0.6, 0.95, 21.2, 24.5)
    stack(230.95, 52.85, 0.6, 0.6, 20.8, 24.4)
    stack(249, 30.6, 1.05, 1.5, 21, 25.1, Math.PI / 2)
    if (fine) {
      const pick = (f: Face, u: number, d: number, w: number, h: number, k = 0.83) => {
        const z = (x: number) => KNEE[0] + (x - KNEE[1]) * k,
          p = f.at(u, z(d), -d),
          n = normalOf([f.at(u, z(2), -2), f.at(u + 1, z(2), -2), f.at(u + 1, z(3), -3)]),
          g = new Face(p, n)
        g.panel(m, -w / 2 - 0.09, -h / 2 - 0.14, w / 2 + 0.09, h / 2 + 0.08, 0.045, LEAD)
        g.block(m, -w / 2, -h / 2, w / 2, h / 2, 0, 0.09, LEAD)
        g.panel(m, -w / 2 + 0.06, -h / 2 + 0.07, w / 2 - 0.06, h / 2 - 0.06, 0.096, GLASS)
      }
      for (const [f, u, d, w, h, k] of [
        [south, 8.8, 4.4, 0.5, 0.7],
        [south, 19.5, 3.6, 0.5, 0.7, 0.711],
        [south, 28, 3, 0.5, 0.7, 0.711],
        [west, 9, 3.4, 0.5, 0.7],
        [west, 18, 4.8, 0.5, 0.7],
        [west, 28, 3.2, 0.5, 0.7],
        [cf, 1.3, 4.6, 0.8, 1.2],
        [cf, 6, 4.4, 0.5, 0.7],
        [cf, 9.6, 3.6, 0.5, 0.7],
      ] as [Face, number, number, number, number, number?][])
        pick(f, u, d, w, h, k)
      const LONG = 1.5,
        grate = new Part(),
        g = new Face([0, 0, 0], [0, -1, 0]),
        BAR: Paint = { mat: 'paint', tint: '#6b6f70' }
      for (const v of [0.05, 0.24]) tube(grate.m, [g.at(0, v), g.at(LONG, v)], 0.013, 3, BAR)
      for (let u = 0.09; u < LONG; u += 0.3) tube(grate.m, [g.at(u, 0.05), g.at(u, 0.24)], 0.007, 3, BAR)
      tube(grate.m, [g.at(0.75, 0.24), g.at(0.75, 0.3, -0.24)], 0.012, 3, BAR)
      const fence = (f: Face, u0: number, u1: number) => {
        const d = 1.75,
          n = Math.floor((u1 - u0) / LONG)
        for (let i = 0; i < n; i++) out.on(f, grate, u0 + i * LONG, roof(d) + 0.02, -d)
      }
      fence(south, 2, 15.4)
      fence(west, 2.2, 35.2)
      fence(cf, 11, courtL - 2)
      fence(north, 2.2, northL - 2)
    }
    return out
  },
})
