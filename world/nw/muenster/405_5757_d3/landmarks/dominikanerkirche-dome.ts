// Dome over the crossing and the two choir towers of the Dominikanerkirche, all roofed in slate.
import { band, front, hole } from '../../../../../kit/classical.ts'
import { Part } from '../../../../../kit/landmark.ts'
import type { Mesh, Paint, V2, V3 } from '../../../../../kit/mesh.ts'
import { box, Face, sweep, tube } from '../../../../../kit/shapes.ts'
import { corner, cornice, field, grime, type Coat } from './dominikanerkirche-shade.ts'
import {
  BRICK,
  COPPER,
  DARK,
  eight,
  finial,
  GUTTER,
  leaded,
  plain,
  plate,
  reveal,
  RUBBED,
  shell,
  skin,
  SLATE,
  SOOT,
  sunk,
  TRIM,
  TROUGH,
  VERDIGRIS,
  voussoirs,
} from './dominikanerkirche-parts.ts'

/** Half the width of the drum between two flat sides, and the heights of its cornice and lantern. */
const D = { a: 5.18, eave: 26.1, lantern: 32.75 }
/** Outline of the dome, [distance from the middle, height]: a quarter ellipse with a small kick at the eaves. */
const BOW = (n: number): V2[] => [
  [5.56, D.eave],
  ...Array.from({ length: n + 1 }, (_, i): V2 => {
    const t = 0.05 + (i / n) * 1.29
    return [5.46 * Math.cos(t), D.eave + 6.85 * Math.sin(t)]
  }),
]

/** Little window that looks out of a curved slate roof, with a bowed hood. Origin: middle of its sill line; the roof lies `back(z)` behind its front. */
function lucarne(w: number, h: number, back: (z: number) => number, shut: boolean, fine: boolean): Part {
  const p = new Part(),
    m = p.m,
    f = front(),
    x = w / 2,
    a = w * 0.24,
    wood: Paint = shut ? { mat: 'wood', tint: '#c4bbad', turn: true } : { mat: 'paint', tint: '#6d6156' },
    arc = (k: number, r: number, z: number): V2[] =>
      Array.from({ length: k + 1 }, (_, i) => [x * r * (1 - (2 * i) / k), z + a * r * (1 - (1 - (2 * i) / k) ** 2)] as V2),
    n = fine ? 8 : 2,
    bow = arc(n, 1, h)
  plate(m, f, [[-x, 0], [x, 0], ...bow], -back(0), 0, SLATE)
  if (shut) {
    plate(m, f, [[-x + 0.06, 0.04], [x - 0.06, 0.04], ...arc(n, 0.88, h - 0.02)], 0, 0.02, wood)
    if (fine)
      for (let i = 1; i < 5; i++)
        f.block(m, -x + 0.06 + (i * (w - 0.12)) / 5 - 0.006, 0.05, -x + 0.06 + (i * (w - 0.12)) / 5 + 0.006, h, 0.015, 0.024, DARK)
  } else {
    f.block(m, -x, 0, x, h, 0, 0.04, wood)
    p.panes.add(
      new Face([-x + 0.1, 0, 0.1], [0, -1, 0]),
      0,
      0,
      w - 0.2,
      h - 0.14,
      0.05,
      { w: w - 0.2, h: h - 0.14, sill: 0, sashes: 2, transom: 0, bars: [2, 5], frame: '#d9d7cf', fw: 0.04, deep: 0, arch: 0, room: 'dark' },
      0.4,
    )
  }
  // hood: a bent sheet of copper that sticks out a little
  const hood = arc(n, 1.16, h - 0.02)
  for (let i = 0; i < n; i++) {
    const [q, r] = [hood[i], hood[i + 1]]
    skin(
      m,
      [f.at(q[0], q[1], 0.12), f.at(r[0], r[1], 0.12), f.at(r[0], r[1], -back(r[1])), f.at(q[0], q[1], -back(q[1]))],
      COPPER,
      [0, 0, 1],
    )
    m.face([f.at(q[0], q[1] - 0.08, 0.12), f.at(q[0], q[1], 0.12), f.at(r[0], r[1], 0.12), f.at(r[0], r[1] - 0.08, 0.12)].reverse(), wood)
  }
  f.block(m, -x - 0.08, -0.12, x + 0.08, 0.02, -0.1, 0.1, wood)
  return p
}
/** Eight thin piers with round arches between them, standing on a sill and carrying a cornice. */
function lantern(
  o: { a: number; h: number; pier: number; arch: number; open: (k: number) => boolean; p: Coat; c?: number },
  fine: boolean,
): Part {
  const part = new Part(),
    m = part.m,
    ring = eight(o.a, o.c)
  ring.forEach((q, k) => {
    const r = ring[(k + 1) % 8],
      L = Math.hypot(r[0] - q[0], r[1] - q[1]),
      f = new Face([q[0], q[1], 0], [(r[1] - q[1]) / L, -(r[0] - q[0]) / L, 0]),
      w = L - 2 * o.pier
    if (!fine) {
      f.panel(m, 0, 0, L, o.h, 0, o.p)
      if (o.open(k)) f.panel(m, o.pier, 0.3, L - o.pier, o.arch, 0.02, DARK)
      return
    }
    const open = o.open(k)
    m.face([f.at(0, 0), f.at(L, 0), f.at(L, o.h), f.at(0, o.h)], o.p, open ? [hole(f, L / 2, 0.3, w, o.arch - 0.3, w / 2)] : [])
    if (open) {
      const h = hole(f, L / 2, 0.3, w, o.arch - 0.3, w / 2).map(v => f.uv(v))
      reveal(m, f, h, 0, -0.16, o.p)
      band(m, new Face(f.at(L / 2, 0.3), f.n), w, o.arch - 0.3, w / 2, 0.05, 0.03, o.p)
      // the inner side, seen through the other openings
      const g = new Face(f.at(L, 0, -0.16), [-f.n[0], -f.n[1], 0])
      m.face([g.at(0, 0), g.at(L, 0), g.at(L, o.h), g.at(0, o.h)], { ...o.p, k: 0.42 }, [hole(g, L / 2, 0.3, w, o.arch - 0.3, w / 2)])
    }
    f.block(m, -0.02, 0, 0.09, o.h, 0, 0.03, o.p)
    f.block(m, L - 0.09, 0, L + 0.02, o.h, 0, 0.03, o.p)
  })
  m.face(
    ring.map(q => [q[0], q[1], 0.05] as V3),
    o.p,
  )
  if (fine) m.face(ring.map(q => [q[0], q[1], o.arch + 0.05] as V3).reverse(), { ...o.p, k: 0.3 })
  return part
}

/** Everything over the crossing from the drum upwards; origin in its middle, heights as in the church. */
export function buildDome(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    ring = eight(D.a),
    T = Math.tan(Math.PI / 8),
    ledge = fine ? cornice : sweep
  const win = leaded({ w: 1.76, h: 3.96, arch: 0.24, frame: 0.16, back: -0.03, crown: 0, sill: false, sashes: 3, bars: [4, 15] }, fine)
  ring.forEach((a, k) => {
    const b = ring[(k + 1) % 8],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      f = new Face([a[0], a[1], 0], [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0]),
      diag = k % 2 === 1
    // windows only look out between the roofs, over the four corners of the crossing
    if (!fine) f.panel(m, 0, 15.5, L, D.eave, 0, plain(BRICK, fine))
    if (!fine && diag)
      // only a frame: whatever lies closely behind the glass would flicker through it from afar
      m.face(
        [f.at(L / 2 - 1.05, 18.95, 0.1), f.at(L / 2 + 1.05, 18.95, 0.1), f.at(L / 2 + 1.05, 23.4, 0.1), f.at(L / 2 - 1.05, 23.4, 0.1)],
        plain(TRIM, fine),
        [[f.at(L / 2 - 0.72, 19.3, 0.1), f.at(L / 2 + 0.72, 19.3, 0.1), f.at(L / 2 + 0.72, 23.1, 0.1), f.at(L / 2 - 0.72, 23.1, 0.1)]],
      )
    if (diag) {
      out.on(f, win.part, L / 2, 19.3, fine ? 0 : 0.16)
      if (fine) {
        // pale stone frame and the green copper that leads the rain into the valley
        band(m, new Face(f.at(L / 2, 19.3), f.n), 1.5, 3.83, 0.21, 0.32, 0.05, TRIM)
        f.block(m, L / 2 - 1.06, 18.95, L / 2 + 1.06, 19.32, 0, 0.12, TRIM)
      }
      // copper trough from the sill down to the gutter, between the cut edges of two roofs
      const { sill, w, end } = TROUGH,
        far = 3.26,
        c = L / 2
      skin(m, [f.at(c - w, sill, 0.02), f.at(c + w, sill, 0.02), f.at(c + end, 16.6, far), f.at(c - end, 16.6, far)], COPPER, [
        f.n[0],
        f.n[1],
        1,
      ])
      for (const s of [-1, 1]) {
        const at = (t: number, z: number) => f.at(c + s * (w + (end - w) * t), z, far * t),
          out = [-s * f.t[0], -s * f.t[1], 0] as V3,
          edge = { mat: 'stone', tint: '#a9a298' } as Paint
        skin(m, [at(0, sill - 0.02), at(0.47, 17.86), at(0.47, 18.52), at(0, 20.32)], edge, out)
        skin(m, [at(0.47, 17.86), at(1, 16.58), at(1, 16.64), at(0.76, 17.52), at(0.47, 18.52)], edge, out)
        if (fine) tube(m, [at(0, 20.34), at(0.47, 18.54), at(0.76, 17.54), at(1, 16.66)], 0.05, 5, { mat: 'metal', tint: '#c9c6be' })
      }
    }
    if (!fine) return
    field(
      m,
      f,
      [0.36, 15.5, L - 0.36, D.eave],
      BRICK,
      (u, v) => grime(u + k * 5, v) * corner(25.2 - v, 0.35, 0.3) * corner(v - 16, 0.3, 1.2),
      {
        holes: diag ? [win.ring(f, L / 2, 19.3)] : [],
      },
    )
    for (const u of [0, L - 0.36]) f.panel(m, u, 15.5, u + 0.36, D.eave, 0, { mat: 'brick', tint: '#b98675' })
  })
  // cornice of the drum: thin string, a brick course, then the moulded eaves
  if (fine)
    ledge(
      m,
      ring,
      [
        [0, 0],
        [0.09, 0.05],
        [0.1, 0.16],
        [0.04, 0.2],
        [0, 0.22],
      ],
      25.18,
      TRIM,
      true,
    )
  ledge(
    m,
    ring,
    fine
      ? [
          [0, 0],
          [0.08, 0.05],
          [0.12, 0.17],
          [0.27, 0.27],
          [0.32, 0.33],
          [0.36, 0.45],
          [0.36, 0.5],
        ]
      : [
          [0, 0],
          [0.36, 0.3],
          [0.36, 0.5],
        ],
    25.62,
    TRIM,
    true,
  )
  if (fine)
    ledge(
      m,
      ring,
      [
        [0.36, 0],
        [0.41, 0.0],
        [0.41, 0.07],
        [0.3, 0.09],
      ],
      26.1,
      GUTTER,
      true,
    )
  // slate skin: eight curved sides, smooth from bottom to top
  const bow = BOW(fine ? 14 : 5)
  let arcs = [0]
  for (let i = 1; i < bow.length; i++) arcs.push(arcs[i - 1] + Math.hypot(bow[i][0] - bow[i - 1][0], bow[i][1] - bow[i - 1][1]))
  const nor = bow.map((_, i): V2 => {
    const a = bow[Math.max(0, i - 1)],
      b = bow[Math.min(bow.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [(b[1] - a[1]) / l, (a[0] - b[0]) / l]
  })
  m.paint(SLATE)
  for (let k = 0; k < 8; k++) {
    const t = (k * Math.PI) / 4,
      n: V2 = [Math.cos(t), Math.sin(t)]
    m.sheet(bow.length, 2, (r, c) => {
      const w = (c ? 1 : -1) * bow[r][0] * T
      return {
        p: [n[0] * bow[r][0] - n[1] * w, n[1] * bow[r][0] + n[0] * w, bow[r][1]],
        n: [n[0] * nor[r][0], n[1] * nor[r][0], nor[r][1]],
        u: w,
        v: arcs[r],
      }
    })
    if (fine) {
      const e = t + Math.PI / 8,
        K = 1 / Math.cos(Math.PI / 8)
      tube(
        m,
        bow.map(([a, z]): V3 => [Math.cos(e) * a * K, Math.sin(e) * a * K, z]),
        0.045,
        4,
        { mat: 'roof-slate', tint: '#6d7276' },
      )
      m.paint(SLATE)
    }
  }
  const top = bow[bow.length - 1]
  m.face(
    eight(top[0]).map(q => [q[0], q[1], top[1]] as V3),
    SLATE,
  )
  // four small windows in the slate, above the roof ridges
  const lay = (z: number) => {
      const s = Math.min(1, (z - D.eave) / 6.85)
      return 5.46 * Math.sqrt(1 - s * s)
    },
    front0 = lay(28.65) + 0.14,
    eye = lucarne(0.95, 1.42, z => front0 - lay(28.65 + z) + 0.15, false, fine)
  for (let k = 0; k < 4; k++) {
    const t = (k * Math.PI) / 2
    out.put(eye, [Math.sin(t) * front0, -Math.cos(t) * front0, 28.65], t)
  }
  // copper lantern
  const l = lantern({ a: 1.0, h: 2.45, pier: 0.17, arch: 2.0, open: () => true, p: VERDIGRIS }, fine)
  ledge(
    m,
    eight(1.02),
    fine
      ? [
          [0.22, -0.3],
          [0.24, 0],
          [0.16, 0.05],
          [0.12, 0.2],
          [0.05, 0.26],
          [0, 0.26],
        ]
      : [
          [0.24, -0.3],
          [0, 0.26],
        ],
    D.lantern,
    VERDIGRIS,
    true,
  )
  out.put(l, [0, 0, D.lantern + 0.2])
  const e = D.lantern + 2.45
  ledge(
    m,
    eight(1.0),
    fine
      ? [
          [0, 0],
          [0.05, 0.04],
          [0.07, 0.14],
          [0.2, 0.22],
          [0.26, 0.26],
          [0.27, 0.36],
          [0.36, 0.42],
          [0.38, 0.5],
        ]
      : [
          [0, 0],
          [0.38, 0.4],
          [0.38, 0.5],
        ],
    e,
    VERDIGRIS,
    true,
  )
  shell(
    m,
    [0, 0, e + 0.48],
    fine
      ? [
          { a: 1.42, z: 0 },
          { a: 1.26, z: 0.12 },
          { a: 1.18, z: 0.35 },
          { a: 1.04, z: 0.75 },
          { a: 0.84, z: 1.1 },
          { a: 0.58, z: 1.38 },
          { a: 0.3, z: 1.56 },
          { a: 0.12, z: 1.66 },
        ]
      : [
          { a: 1.42, z: 0 },
          { a: 1.1, z: 0.6 },
          { a: 0.2, z: 1.6 },
        ],
    SLATE,
  )
  out.put(finial({ neck: 1.05, ball: 0.29, top: 'sun' }, fine), [0, 0, e + 2.08], 0.6)
  if (fine) {
    // brick pier with a stone cap where the sweep climbs up, on the side of the old monastery
    box(m, [-D.a - 0.12, -0.2, 20], 0.5, 1.0, 5.2, 0, BRICK)
    box(m, [-D.a - 0.12, -0.2, 25.2], 0.6, 1.1, 0.14, 0, TRIM)
  }
  return out
}

/** Half the width of a tower, the string course that divides it, its eaves. */
export const TOWER = { a: 2.4, string: 16.25, eave: 26.2 }
/** Upper stage and spire of a choir tower; origin in its middle, heights as in the church. Windows look to ±x, blind arches to ±y. */
export function buildTower(fine: boolean): Part {
  const out = new Part(),
    m = out.m,
    ledge = fine ? cornice : sweep,
    { a, string, eave } = TOWER,
    grey: Coat = { mat: 'brick', tint: '#857a70' },
    sooty: Coat = { mat: 'brick', tint: '#94705f' }
  const w = leaded({ w: 1.16, h: 3.0, arch: 0.3, frame: 0.12, back: 0.12, wall: BRICK, sashes: 2, bars: [4, 13], seed: 8 }, fine)
  for (let k = 0; k < 4; k++) {
    const t = (k * Math.PI) / 2,
      n: V3 = [Math.sin(t), -Math.cos(t), 0],
      f = new Face([n[0] * a, n[1] * a, 0], n),
      glass = k % 2 === 1
    if (!fine) {
      f.panel(m, -a, string, a, eave, 0, plain(glass ? grey : sooty, fine, 0.8))
      f.panel(m, -1.38, 17.05, 1.38, 25.1, 0.06, plain(glass ? grey : sooty, fine, 0.72))
      if (glass) for (const z of [17.3, 21.65]) out.on(f, w.part, 0, z)
      else for (const z of [17.3, 21.65]) f.panel(m, -0.6, z, 0.6, z + 3, 0.12, { mat: 'brick', tint: '#8f6757' })
      continue
    }
    const g = new Face(f.at(0, 0, -0.13), n),
      holes = glass ? [w.ring(g, 0, 17.3), w.ring(g, 0, 21.65)] : [hole(g, 0, 17.3, 1.35, 3.1, 0.34), hole(g, 0, 21.65, 1.35, 3.1, 0.34)]
    const tone = glass ? grey : sooty
    field(m, f, [-a, string, a, eave], tone, (u, v) => grime(u + k * 7, v, 0.36) * corner(eave - 0.8 - v, 0.35, 0.3), {
      holes: [sunk(m, f, -1.38, 17.05, 1.38, 25.1, 0.13, null, { ...BRICK, k: 0.8 })],
    })
    field(
      m,
      g,
      [-1.38, 17.05, 1.38, 25.1],
      tone,
      (u, v) => grime(u + k * 7, v, 0.36) * corner(25.1 - v, 0.4, 0.2) * corner(1.38 - Math.abs(u), 0.3, 0.1),
      { holes },
    )
    for (const z of [17.3, 21.65])
      if (glass) out.on(g, w.part, 0, z)
      else {
        const q = hole(g, 0, z, 1.35, 3.1, 0.34)
        reveal(
          m,
          g,
          q.map(v => g.uv(v)),
          0,
          -0.12,
          RUBBED,
        )
        m.face(
          q.map(v => [v[0] - n[0] * 0.12, v[1] - n[1] * 0.12, v[2]] as V3),
          { mat: 'brick', tint: '#a27563' },
        )
        voussoirs(m, g, 0, 1.35, z + 3.1, 0.34, 0.25, 4)
      }
  }
  const sq: V2[] = [
    [-a, -a],
    [a, -a],
    [a, a],
    [-a, a],
  ]
  ledge(
    m,
    sq,
    fine
      ? [
          [0, 0],
          [0.1, 0.03],
          [0.12, 0.16],
          [0, 0.3],
        ]
      : [
          [0, 0],
          [0.12, 0.1],
          [0, 0.3],
        ],
    string - 0.15,
    SOOT,
    true,
  )
  if (fine)
    ledge(
      m,
      sq,
      [
        [0, 0],
        [0.05, 0.02],
        [0.06, 0.12],
        [0, 0.14],
      ],
      eave - 0.72,
      TRIM,
      true,
    )
  ledge(
    m,
    sq,
    fine
      ? [
          [0, 0],
          [0.06, 0.04],
          [0.1, 0.14],
          [0.2, 0.2],
          [0.22, 0.32],
          [0.25, 0.38],
        ]
      : [
          [0, 0],
          [0.24, 0.24],
          [0.24, 0.38],
        ],
    eave - 0.38,
    TRIM,
    true,
  )
  // the bell-shaped slate hood: square at the eaves, its corners cut wider and wider towards the lantern
  const hood = fine
    ? [
        { a: 2.68, c: 0, z: 0 },
        { a: 2.46, c: 0.16, z: 0.14 },
        { a: 2.28, c: 0.5, z: 0.4 },
        { a: 2.17, c: 0.85, z: 0.75 },
        { a: 2.08, c: 1.05, z: 1.2 },
        { a: 1.98, c: 1.14, z: 1.7 },
        { a: 1.86, c: 1.14, z: 2.2 },
        { a: 1.68, c: 1.05, z: 2.7 },
        { a: 1.45, c: 0.9, z: 3.12 },
        { a: 1.16, c: 0.7, z: 3.45 },
        { a: 0.95, c: 0.56, z: 3.62 },
      ]
    : [
        { a: 2.68, c: 0.01, z: 0 },
        { a: 2.2, c: 0.7, z: 0.6 },
        { a: 1.95, c: 1.1, z: 1.8 },
        { a: 1.5, c: 0.9, z: 3 },
        { a: 0.95, c: 0.56, z: 3.62 },
      ]
  shell(m, [0, 0, eave], hood, SLATE)
  if (fine)
    ledge(
      m,
      sq,
      [
        [0.25, 0],
        [0.31, 0],
        [0.31, 0.05],
        [0.2, 0.08],
      ],
      eave - 0.01,
      GUTTER,
      true,
    )
  const side = (z: number) => {
      for (let i = 0; i + 1 < hood.length; i++)
        if (z <= hood[i + 1].z) return hood[i].a + ((hood[i + 1].a - hood[i].a) * (z - hood[i].z)) / (hood[i + 1].z - hood[i].z)
      return 0.95
    },
    eye = lucarne(0.98, 1.36, z => 2.3 - side(1.2 + z) + 0.12, true, fine)
  for (let k = 0; k < 4; k++) {
    const t = (k * Math.PI) / 2
    out.put(eye, [Math.sin(t) * 2.3, -Math.cos(t) * 2.3, eave + 1.2], t)
  }
  // slated lantern, open to four sides
  const b = eave + 3.62,
    dark: Coat = { mat: 'roof-slate', tint: '#7d8287' }
  ledge(
    m,
    eight(0.94),
    fine
      ? [
          [0.12, -0.12],
          [0.16, 0],
          [0.16, 0.06],
          [0.02, 0.14],
        ]
      : [
          [0.16, -0.1],
          [0, 0.14],
        ],
    b,
    VERDIGRIS,
    true,
  )
  out.put(lantern({ a: 0.88, h: 1.6, pier: 0.26, arch: 1.28, open: k => k % 2 === 0, p: dark, c: 0.5 }, fine), [0, 0, b + 0.05])
  const ez = b + 1.5
  ledge(
    m,
    eight(0.88, 0.5),
    fine
      ? [
          [0, 0],
          [0.06, 0.04],
          [0.1, 0.14],
          [0.24, 0.2],
          [0.28, 0.3],
        ]
      : [
          [0, 0],
          [0.28, 0.3],
        ],
    ez,
    { mat: 'paint', tint: '#6b6a62' },
    true,
  )
  shell(
    m,
    [0, 0, ez + 0.29],
    (fine
      ? [
          [1.22, 0],
          [1.0, 0.12],
          [0.93, 0.32],
          [0.92, 0.6],
          [0.86, 0.85],
          [0.68, 1.06],
          [0.44, 1.22],
          [0.28, 1.42],
          [0.17, 1.7],
        ]
      : [
          [1.22, 0],
          [0.92, 0.35],
          [0.8, 0.9],
          [0.17, 1.7],
        ]
    ).map(([r, z]) => ({ a: r, c: r * 0.57, z })),
    SLATE,
  )
  out.put(finial({ neck: 1.35, ball: 0.33, top: 'vane' }, fine), [0, 0, ez + 1.96], 0.35)
  return out
}
