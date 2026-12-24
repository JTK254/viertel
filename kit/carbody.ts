// The body of a car: a smooth form (kit/carform.ts) into which windows and lids are cut (kit/cardesign.ts), and lamps, grille and all else that
// makes its face (kit/carface.ts).
// Everything is built for the car's left half and mirrored. All levels of detail are cut from the same surface with the same outlines, so
// that nothing moves or changes colour when the engine swaps them.
import { CARS, ONLY, PANE, type CarKind, type Detail } from './cars.ts'
import { DESIGNS, type Design as Lines, type Outline } from './cardesign.ts'
import { cutFace, farFace, farNames, floorsOf, HOLDER, inRearWindow, nearFace } from './carface.ts'
import { cageOf, curve, FORMS, type Form } from './carform.ts'
import { FACES, type Face } from './facedesign.ts'
import { add, cross, Mesh, sub, unit, type Paint, type V2, type V3 } from './mesh.ts'
import { ease, fewer, nearest, partway, point, rounded, Skin, strip, wall, type Spot, type View } from './skin.ts'
import { Surface } from './subdiv.ts'

const lacquer = (tint: string): Paint => ({ mat: 'lacquer', tint }),
  plain = (tint: string): Paint => ({ mat: 'plain', tint }),
  lit = (tint: string): Paint => ({ mat: 'glow', tint })
/** Pillars, roof and the upper end of the doors as one sees them from inside. The engine keeps the sun off whatever has this colour, see
 *  `CarPart`. */
export const LINING = { mat: 'plain', tint: '#a09f9a' } satisfies Paint
const BODY = lacquer('#ffffff'),
  GLOSS = lacquer('#0d0f10'),
  SATIN = lacquer('#c4cace'),
  /** Panes that nobody can look through any more. */ TINTED = lacquer('#12171a'),
  ALLOY = plain('#8a8f93'),
  PLASTIC = plain('#1c1e20'),
  BLACK = plain('#0b0c0d'),
  /** Where the lining ends at windscreen and rear window. The sun does get there, so `LINING` is not quite the same colour. */
  LINING_EDGE = plain('#a09f9b'),
  RED = lacquer('#6b0d0b')

const mix = (a: number, b: number, t: number) => a + (b - a) * t,
  between = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)],
  steps = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n))

/** Smooth grid: seen from outside, columns run to the right and rows upwards. A first column in the mirror plane has no seam. */
function patch(m: Mesh, g: readonly (readonly V3[])[], p: Paint) {
  const first = m.verts,
    [R, C] = [g.length, g[0].length]
  m.paint(p)
  g.forEach((row, r) =>
    row.forEach((q, c) => {
      const next = row[Math.min(C - 1, c + 1)],
        last: V3 = c ? row[c - 1] : q[0] === 0 ? [-next[0], next[1], next[2]] : q
      point(m, q, unit(cross(sub(next, last), sub(g[Math.min(R - 1, r + 1)][c], g[Math.max(0, r - 1)][c]))))
    }),
  )
  for (let r = 0; r + 1 < R; r++)
    for (let c = 0; c + 1 < C; c++) {
      const a = first + r * C + c
      m.tri(a, a + 1, a + 1 + C)
      m.tri(a, a + 1 + C, a + C)
    }
}
/** Adds a half and its reflection, or only the reflection. */
function both(m: Mesh, half: Mesh, left = true) {
  if (left) m.append(half)
  const f = m.verts
  for (let i = 0; i < half.verts; i++) {
    const j = m.vert(-half.pos[i * 3], half.pos[i * 3 + 1], half.pos[i * 3 + 2], 0, 0, 1, 0, 0)
    m.nor[j * 4] = -half.nor[i * 4]
    for (let k = 1; k < 4; k++) m.nor[j * 4 + k] = half.nor[i * 4 + k]
    // where `point` lays the texture along x it runs on across the middle; reflected, its spots would look like faces
    for (let k = 0; k < 2; k++) m.uv[j * 2 + k] = half.uv[i * 2 + k] * (Math.abs(half.nor[i * 4 + k + 1]) > 0.7 * 127 ? -1 : 1)
    for (let k = 0; k < 4; k++) m.col[j * 4 + k] = half.col[i * 4 + k]
  }
  for (let i = 0; i < half.inds; i += 3) m.tri(f + half.idx[i], f + half.idx[i + 2], f + half.idx[i + 1])
}
const empty = () => {
  const m = new Mesh()
  m.solid = false
  return m
}

type Design = Lines & Face
const formOf = (kind: CarKind): Form => FORMS[kind],
  designOf = (kind: CarKind): Design => ({ ...DESIGNS[kind], ...FACES[kind] })

/** Outlines of the windows, from the pillars and edges of the form. `n`: pieces of the long line under the roof. */
function windows(F: Form, D: Design, n: number) {
  type Row = Form['screen'][number]
  const bow = (r: Row, x: number, k: 0 | 1) => mix(r[k], r[3 + k], Math.min(1, Math.abs(x) / r[2]) ** 2.1),
    foot = F.bonnet[F.bonnet.length - 1],
    head = F.screen[2],
    roof = F.roof[F.roof.length - 1],
    last = F.rear[2],
    [cowl, top, post, wing] = D.glass.screen,
    [low, high, side] = D.glass.back,
    across = (r: Row, x: number, n: number, k: 0 | 1, d: number) => steps(-0.12, x, n).map((x, i) => [x, bow(r, x, k) + d, i ? 0.06 : 0]),
    screen: Outline = [
      ...across(foot, foot[2] - post - 0.012, 5, 0, -cowl),
      [F.screen[0][2] - post, F.screen[0][3] - 0.012, 0.1],
      [F.screen[1][2] - post, F.screen[1][3] - 0.012, 0.1],
      ...across(head, head[2] - post - 0.01, 4, 0, top).reverse(),
    ],
    back: Outline = [
      ...across(last, last[2] - side, 4, 1, low),
      [F.rear[1][2] - side, F.rear[1][4], 0.1],
      [F.rear[0][2] - side, F.rear[0][4], 0.1],
      ...across(roof, roof[2] - side + 0.01, 4, 1, -high).reverse(),
    ],
    // the side: a line along pillar and roof edge at the right distance from both
    edge = [foot, ...F.screen, ...F.roof, ...(F.deck.length ? F.rear.slice(0, 2) : [])],
    [sill, pillar, frame] = D.glass.side,
    base = curve(F.up[6]),
    lid = curve(
      edge.flatMap((r, i) => {
        const [a, b] = [edge[Math.max(0, i - 1)], edge[Math.min(edge.length - 1, i + 1)]],
          t = unit([b[3] - a[3], b[4] - a[4], 0]),
          d = i < 3 ? pillar : i === 3 ? mix(pillar, frame, 0.7) : frame
        return [r[3] + t[1] * d, r[4] - Math.abs(t[0]) * d]
      }),
    )
  let tip = foot[3]
  while (lid(tip) < base(tip) + sill + 0.01) tip -= 0.004
  /** Everything between two leaning lines, `by` inside the black shape. */
  const shape = (front: readonly [number, number], rear: readonly [number, number], by: number, corner: number) => {
      const l = (f: number) => base(f) + sill + by * 0.7,
        t = (f: number) => lid(f) - by
      return [
        [front[0], l(front[0]), corner],
        ...steps(front[0], rear[0], 3)
          .slice(1, -1)
          .map(f => [f, l(f)]),
        [rear[0], l(rear[0]), corner],
        [rear[1], t(rear[1]), corner],
        ...steps(rear[1], front[1], n)
          .slice(1, -1)
          .map(f => [f, t(f)]),
        [front[1], t(front[1]), corner],
      ]
    },
    [endLow, endHigh, r] = D.glass.end
  return {
    screen,
    back,
    /** The black strip between bonnet and glass. It ends where the gap beside the bonnet arrives, so that the wing hides its end. */
    scuttle: [
      ...steps(-0.12, wing, 6).map(x => [x, bow(foot, x, 0) + 0.004]),
      ...steps(foot[2] - post - 0.01, -0.12, 4).map(x => [x, bow(foot, x, 0) - cowl - 0.04]),
    ] as Outline,
    side: [[tip, base(tip) + sill, 0.012], ...shape([tip, tip], [endLow, endHigh], 0, r).slice(1, -1)] as Outline,
    panes: D.glass.panes.map(p => shape(p.front, p.rear, 0.016, 0.018)) as Outline[],
  }
}

const views = new Map<CarKind, ReturnType<typeof flatViews>>(),
  viewsOf = (kind: CarKind) => {
    let v = views.get(kind)
    if (!v) views.set(kind, (v = flatViews(kind)))
    return v
  }
/** The flat views in which outlines are drawn. */
function flatViews(kind: CarKind) {
  const S = CARS[kind],
    front = S.base / 2 + S.nose,
    rear = front - S.L
  return {
    front: { u: [1, 0, 0, 0], v: [0, 0, 1, 0], turn: 1 },
    rear: { u: [1, 0, 0, 0], v: [0, 0, 1, 0], turn: -1 },
    side: { u: [0, -1, 0, 0], v: [0, 0, 1, 0], turn: -1 },
    top: { u: [1, 0, 0, 0], v: [0, -1, 0, 0], turn: -1 },
    /** Half from the front, half from above, and the same from behind. */ lid: { u: [1, 0, 0, 0], v: [0, 1, 1, 0], turn: 1 },
    boot: { u: [1, 0, 0, 0], v: [0, -1, 1, 0], turn: -1 },
    /** Unrolled around the corners. */ nose: { u: [1, 1, 0, front], v: [0, 0, 1, 0], turn: 1 },
    heel: { u: [1, -1, 0, -rear], v: [0, 0, 1, 0], turn: -1 },
  } satisfies Record<string, View>
}

/** How a mesh is made: how far triangles may be off the form (metres, radians), most pieces per side of a cage face, width of the
 *  rounding on sharp folds, tolerance of outlines, of lines on the skin, how far these may cut below it, and of the hidden black parts,
 *  how far the light may be off where the skin is pressed into shape, and there above the wheels, and pieces of a round arch. */
const FINE = {
    tol: 0.003,
    turn: 0.04,
    max: 4,
    fillet: 0.004,
    outline: 0.0012,
    line: 0.0006,
    sink: 0.0004,
    dark: 0.004,
    bend: 0.03,
    wing: 0.018,
    round: 24,
  } as const,
  COARSE = {
    tol: 0.004,
    turn: 0.1,
    max: 2,
    fillet: 0,
    outline: 0.0035,
    line: 0.002,
    sink: 0.0015,
    dark: 0.009,
    bend: 0.1,
    wing: 0.1,
    round: 16,
  } as const
/** Triangles of half a skin at each level of detail, and of the lining, which only 2 and 3 have. */
const KEEP = [98, 340, 524, 2320],
  KEEP_IN = [92, 160]

/** How far in front of or behind the hub the edge of a wheel arch is at a height below it: nearly straight down, so that bumper and sill
 *  do not end in points. */
const leg = ({ R, arch }: Form, z: number) => arch * (0.6 + 0.4 * Math.sqrt(Math.max(0, 1 - ((R - z) / arch) ** 2)))
/** What a cage this coarse cannot hold: the wings swell towards the wheel arches, and a long hollow in the doors catches the light above the
 *  sill, deepest near its lower edge and gone before the wheels. */
function pressed(F: Form, on: (f: number, z: number) => Spot | undefined) {
  const { base, arch, lip, R } = F,
    [low, rise, high, deep] = F.hollow,
    end = base / 2 - arch - 0.02,
    // up to the shoulder, so that one line of light runs over wing and doors. A shorter swell shows as a puddle of light above each wheel
    swell = curve(F.up[6])(0) - R - arch + 0.08,
    bell = (s: number) => {
      const c = 1 - s
      return (s * s * s * c * c * c * c * c * c * c) / 0.0022236
    },
    // over the wheel the wing covers the tyre. Towards both ends of the arch it goes back to a little outside of what lies beside it: rising
    // as far as over the wheel it would look dented there
    back = [1, -1].map(hub =>
      [hub, -hub].map(to => {
        const x = on((hub * base) / 2 + to * (arch + 0.002), R)?.p[0] ?? lip
        return Math.max(0.01, Math.min(0.035, lip - 0.012 - x))
      }),
    )
  return (x: number, y: number, z: number) => {
    const h = (z - low - rise * y) / high,
      t = (end - Math.abs(y)) / 0.45,
      f = Math.abs(y) - base / 2,
      far = Math.abs(f) > arch + swell || z > R + arch + swell,
      d = far ? swell : z > R ? Math.sqrt(f * f + (z - R) ** 2) - arch : Math.abs(f) - leg(F, z)
    if (h > 0 && h < 1 && t > 0) x -= deep * bell(h) * ease(t)
    if (d >= swell) return x
    const s = Math.min(1, Math.abs(f) / arch),
      to = lip + 0.001 - back[y < 0 ? 0 : 1][f > 0 ? 0 : 1] * s * s * s * s * (5 - 4 * s) - 0.022 * Math.max(0, (R - z) / 0.13) ** 2
    return mix(x, to, ease(1 - Math.max(0, d) / swell))
  }
}
/** Outline of a wheel arch, `d` wider than it is. */
const ring = (F: Form, hub: number, d: number, n: number): V2[] => [
  [hub - leg(F, 0.05) - d, 0.05],
  [hub - leg(F, F.R - 0.08) - d, F.R - 0.08],
  ...steps(Math.PI, 0, n).map((a): V2 => [hub + (F.arch + d) * Math.cos(a), F.R + (F.arch + d) * Math.sin(a)]),
  [hub + leg(F, F.R - 0.08) + d, F.R - 0.08],
  [hub + leg(F, 0.05) + d, 0.05],
]

/** The skin with everything cut into it. */
function drawn(kind: CarKind, G: typeof FINE | typeof COARSE): Skin {
  const F = formOf(kind),
    D = designOf(kind),
    V = viewsOf(kind),
    W = windows(F, D, G === FINE ? 14 : 8),
    skin = new Skin(surfaceOf(kind), G.tol, G.turn, G.max, G.fillet),
    round = (o: Outline) => rounded(o, G.outline)
  skin.press(
    pressed(F, (f, z) => skin.on(V.side, f, z)),
    // above the wheels the skin is nearly upright, and one degree there shifts what is mirrored by a hand's width
    z => (z > F.R + F.arch ? G.wing : G.bend),
  )
  /** Cuts something round out around both wheels. From afar every second of its corners is enough, and in the end the `last` ones. */
  const around = (d: number, to: string, from: string[], last: number[]) => {
    for (const hub of [F.base / 2, -F.base / 2]) {
      const ids = skin.cut(V.side, ring(F, hub, d, G.round), to, from).slice(2, -2)
      skin.hold(ids, 2)
      skin.hold(
        ids.filter((_, i) => i % 2 === 0),
        1,
      )
      skin.hold(
        last.map(i => ids[i]),
        0,
      )
    }
  }
  around(0, 'wheel', ['skin'], D.arches ? [] : [0, 4, 8, 12, 16])
  skin.only(['skin'])
  /** Cuts a window; some corners of its outline stay however far away it is. */
  const window = (w: View, o: Outline, to: string, corners: number[]) => {
    const ring = round(o),
      ids = skin.cut(w, ring, to),
      off = (c: number, i: number) => Math.hypot(ring[i][0] - o[c][0], ring[i][1] - o[c][1])
    skin.hold(
      corners.map(c => ids[ring.reduce((best, _, i) => (off(c, i) < off(c, best) ? i : best), 0)]),
      0,
    )
  }
  window(V.top, W.screen, 'screen', [5, 8])
  skin.cut(V.top, round(W.scuttle), 'scuttle')
  window(V.rear, W.back, 'back', [4, 7])
  // the two ends of its foot, its upper corner at the rear and where the pillar bends into the roof
  const bent = F.screen[2][3],
    off = (i: number) => Math.abs(W.side[i][0] - bent)
  window(V.side, W.side, 'frame', [0, 3, 4, W.side.reduce((best, _, i) => (i > 4 && off(i) < off(best) ? i : best), 5)])
  W.panes.forEach((p, i) => skin.cut(V.side, round(p), 'pane' + i, ['frame']))
  cutFace(skin, D, V, G.outline, G === FINE)
  for (const [v, o] of D.base) skin.cut(V[v], round(o), 'base')
  for (const [v, o] of D.low) skin.cut(V[v], round(o), 'low')
  // the first and the last just above the black of bumper and sill
  if (D.arches) around(D.arches, 'base', ['skin', 'low'], [1, 4, 8, 12, 15])
  for (const [v, o] of D.skid ?? []) skin.cut(V[v], round(o), 'skid', ['skin', 'base', 'low'])
  return skin
}
const surfaces = new Map<CarKind, Surface>(),
  far = new Map<CarKind, Skin[]>()
const surfaceOf = (kind: CarKind) => {
  let s = surfaces.get(kind)
  if (!s) {
    surfaces.set(kind, (s = new Surface(cageOf(formOf(kind), kind))))
  }
  return s
}
/** The lining for detail 2 and 3: pillars, roof and the upper end of the doors. Cut before points are taken out of the skin, so that
 *  windows seen from inside have round corners. */
function linings(inner: Skin, kind: CarKind): Skin[] {
  const F = formOf(kind),
    V = viewsOf(kind),
    foot = F.bonnet[F.bonnet.length - 1],
    sill = curve(F.up[6]),
    solid = [...new Set(inner.tag)].filter(t => !/^(screen|back|pane.|scuttle)$/.test(t))
  inner.cut(
    V.side,
    [
      [foot[3] + 0.12, sill(0) - 0.12],
      [foot[3] + 0.12, foot[4] - 0.04],
      [0.1, 2.2],
      [-3, 2.2],
      [-3, sill(-1) - 0.12],
    ],
    'lining',
    solid,
  )
  // the hollow of the doors looks up too, and is none of it
  inner.cut(
    V.side,
    [
      [3, -1],
      [3, sill(0) - 0.13],
      [-3, sill(-1) - 0.13],
      [-3, -1],
    ],
    'door',
    solid,
  )
  // with the corner in front of the foot of the pillar
  inner.cut(
    V.top,
    [
      [-0.1, foot[0] - 0.02],
      [foot[2] - 0.08, foot[3] - 0.02],
      [foot[2] - 0.13, foot[3] + 0.05],
      [foot[2] + 0.1, foot[3] + 0.05],
      [foot[2] + 0.1, F.rear[2][3] + 0.02],
      [-0.1, F.rear[2][0] + 0.02],
    ],
    'lining',
    [...solid, 'scuttle'],
  )
  inner.only(['lining']).thin(KEEP_IN[1], 0.1)
  return [inner.copy().thin(KEEP_IN[0], 0.1), inner]
}
/** Cut skins for detail 0, 1 and 2, and the linings for 2 and 3: each is what is left of the finer one. */
function skins(kind: CarKind): Skin[] {
  let l = far.get(kind)
  if (l) return l
  const all = drawn(kind, COARSE),
    inner = linings(all.copy(), kind),
    two = all.thin(KEEP[2], 1, 2),
    [nearer, farther] = farNames(designOf(kind)),
    // from afar only black, glass, lamps and paint can be told apart
    one = two
      .copy()
      .rename({ ...nearer, scuttle: 'glass' })
      .rename({ frame: 'glass', screen: 'glass', back: 'glass', pane0: 'glass', pane1: 'glass', pane2: 'glass', pane3: 'glass' })
      .thin(KEEP[1], 1, 1),
    // what differs between the trims is there twice; under black cladding nothing does
    zero = one
      .copy()
      .rename({ ...farther, skid: 'base' })
      .thin(KEEP[0] + (designOf(kind).arches ? 6 : 0), 0.25, 0)
  hung.set(kind, floorsOf(two, designOf(kind), viewsOf(kind)))
  l = [zero, one, two, ...inner]
  far.set(kind, l)
  return l
}

/** y of the floors behind the two number plates. The engine draws the plates by itself and once for all levels of detail. */
const hung = new Map<CarKind, V2>()

/** The skin for detail 3, which is wanted twice in a row: for the car at rest and for the one somebody drives. */
let finest: { kind: CarKind; skin: Skin } | undefined
const fineSkin = (kind: CarKind) => {
  if (finest?.kind !== kind) finest = { kind, skin: drawn(kind, FINE).thin(KEEP[3], 1, 3, 5) }
  return finest.skin
}

/** What the parts of one body are made with. */
function bench(kind: CarKind, detail: Detail) {
  const fine = detail === 3,
    G = fine ? FINE : COARSE,
    far = skins(kind),
    skin = fine ? fineSkin(kind) : far[detail],
    floors = hung.get(kind)!,
    /** Left half. */ h = empty(),
    onTrim = (t: 0 | 1, f: () => void) => {
      h.wear = ONLY.trim[t]
      f()
      h.wear = ONLY.all
    }
  return {
    S: CARS[kind],
    F: formOf(kind),
    D: designOf(kind),
    V: viewsOf(kind),
    G,
    detail,
    fine,
    near: detail >= 2,
    /** So far away that nobody can tell what is below the car. */ far: !detail,
    skin,
    /** The lower edge of the skin with the wheel arches in it. */ low: skin.edge().find(c => !c.closed)!,
    h,
    floors,
    plates: [floors[0] - HOLDER, floors[1] + HOLDER] as V2,
    /** Glass. */ g: empty(),
    /** What only the right side has, drawn on the left, and what only the left one has. */ right: empty(),
    left: empty(),
    /** Lamps that are on. */ brake: empty(),
    reverse: empty(),
    head: empty(),
    /** Builds something for one trim only. */ onTrim,
    trims: (f: (t: 0 | 1) => void) => {
      for (const t of [0, 1] as const) onTrim(t, () => f(t))
    },
    /** The edge of a part of the skin, that part to its left. */
    border: (tags: string | string[], tol: number = G.line) =>
      skin.edge([tags].flat()).map(c => ({ line: fewer(skin.line(c), tol, c.closed), closed: c.closed })),
    /** A line drawn in a view, on the skin, except where that is tagged as one of `not`. */
    along: (w: View, l: Outline, tol: number = G.line * 1.6, not?: string[]) =>
      skin.trail(w, rounded(l, G.outline, true), not).map(r => fewer(r, tol, false, 0.26, G.sink)),
  }
}
export type Bench = ReturnType<typeof bench>

/** Panes a little behind the skin, with a black border that hides the glue, and what closes the pillars on their inner side. */
function glazing({ h, g, skin, border, fine, D, F }: Bench, inner: Skin) {
  const deep = -0.024,
    rim = fine ? inner.rim(['lining'], deep) : [],
    /** The rubber around a pane. It ends at the edge of the lining and has a point at each of its corners, so that no light comes
     *  through between them. Where there is no lining, below windscreen and rear window, it hangs down as an apron, so that nobody looks
     *  past the dashboard into the bonnet. */
    rubber = (line: Spot[], closed: boolean, from: number, p: Paint) => {
      const low = (q: Spot) => add(q.p, q.n, deep),
        round = closed ? [...line, line[0]] : line,
        pieces = round.slice(1).map((q, i): [V3, V3] => [low(round[i]), low(q)]),
        more = rim.flatMap(([q]) => nearest(pieces, q, 0.04) ?? []).filter(({ t }) => t > 0.01 && t < 0.99),
        spots = [...line.map((q, i) => ({ q, at: i })), ...more.map(({ i, t }) => ({ q: partway(round[i], round[i + 1], t), at: i + t }))]
          .sort((a, b) => a.at - b.at)
          .map(({ q }, i, all) => {
            const on = nearest(rim, low(q), 0.04)?.p,
              // where the lining has a corner the rubber has its own there, or it would cut across and leave a slit
              end = on && (rim.find(([c]) => Math.hypot(...sub(c, on)) < 0.004)?.[0] ?? on),
              way = unit(sub((all[i + 1] ?? all[i]).q.p, (all[i - 1] ?? all[i]).q.p)),
              off = end ? sub(end, low(q)) : way
            // past the end of the lining its last corner is still near, but behind
            return { q, end: Math.abs(off[0] * way[0] + off[1] * way[1] + off[2] * way[2]) < 0.008 ? end : undefined }
          }),
        columns = spots.flatMap(({ q, end }, i): [V3, V3][] => {
          const outer = add(q.p, q.n, from),
            apron: [V3, V3] = [outer, add(q.p, [0, q.p[1] < 0 ? 0.03 : -0.03, -0.12])],
            next = (d: 1 | -1) => (spots[i + d] && !spots[i + d].end ? [apron] : [])
          return end ? [...next(-1), [outer, add(end, q.n, -0.002)], ...next(1)] : [apron]
        })
      wall(
        h,
        columns.map(c => c[0]),
        columns.map(c => c[1]),
        closed,
        p,
      )
    },
    pane = (tag: string, tint: string, frit: number) => {
      // from a few metres away the edges of side panes only have to be shut
      skin.lay(g, [tag], plain(tint), { out: fine || frit ? -0.0045 : 0 })
      for (const { line, closed } of border(tag)) {
        if (frit) strip(h, line, closed, fine ? [0, 0, 1, 0.003, -0.003, 0.2, frit, -0.0034, 0] : [-0.001, 0, 0, frit, -0.0025, 0], GLOSS)
        if (fine) rubber(frit ? fewer(line, 0.003, closed) : line, closed, frit ? -0.004 : 0, frit ? LINING_EDGE : PLASTIC)
      }
    }
  pane('screen', PANE.windscreen, 0.022)
  // the black strip before it comes up from under the rear edge of the bonnet
  const foot = F.bonnet[F.bonnet.length - 1],
    under = (q: Spot): V3 => {
      const front = mix(foot[0], foot[3], Math.min(1, q.p[0] / foot[2]) ** 2.1)
      return add(q.p, q.n, -mix(0.014, 0.003, Math.min(1, (front + q.p[1]) / D.glass.screen[0])))
    }
  skin.lay(h, ['scuttle'], PLASTIC, { move: under })
  for (const { line, closed } of border('scuttle'))
    wall(
      h,
      line.map(q => q.p),
      line.map(under),
      closed,
      BLACK,
    )
  pane('back', D.glass.dark ? PANE.rear : PANE.side, 0.026)
  D.glass.panes.forEach((p, i) => pane('pane' + i, p.dark ? PANE.rear : PANE.side, 0))
  inner.lay(h, ['lining'], LINING, { out: deep, back: true })
}

/** Shut lines: a dark gap, up close with the light on the rounded edge of the lower side. */
function gaps({ h, right, along, fine, D, V }: Bench) {
  const seam = (m: Mesh, l: Spot[]) => {
    if (!fine) return strip(m, l, false, [-0.003, 0.0025, 0, 0.003, 0.0025, 0], BLACK)
    let left = 0
    for (let i = 0; i + 1 < l.length; i++) left += cross(l[i].n, sub(l[i + 1].p, l[i].p))[2]
    strip(m, l, false, [-0.0024, 0.0008, 0, 0.0024, 0.0008, 0], BLACK)
    strip(m, l, false, left < 0 ? [0.0024, 0.0008, -1, 0.0055, 0.0005, 0] : [-0.0055, 0.0005, 0, -0.0024, 0.0008, 1], BODY)
  }
  // bumpers and bonnet end at the lamps and at black cladding; where the tailgate runs through its lamps, these draw the gap
  const lamps = ['lamp', 'tail', 'clear']
  for (const [v, o] of D.seams)
    for (const l of along(V[v], o, undefined, v === 'side' || v === 'lid' ? [...lamps, 'base', 'scuttle'] : lamps)) seam(h, l)
  const [p, q, ...more] = D.flap,
    middle = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
  for (const l of along(V.side, [middle, q, ...more, p, middle])) seam(right, l)
}

/** What is fixed onto the skin: window line, strips, handles, rails. */
function fixtures(b: Bench) {
  const { h, border, along, trims, fine, D, F, V, G } = b,
    /** Rounded strip along a line, `half` its width. */
    bead = (half: number, rise = 0.003) =>
      fine ? [-half, 0.0005, -1.1, 0, rise, 0, half, 0.0005, 1.1] : [-half, 0.003, -0.4, half, 0.003, 0.4],
    flat = (half: number, out: number) => [-half, fine ? out : 0.0025, 0, half, fine ? out : 0.0025, 0],
    // along the foot of the side windows, or all around them. The coarser skin leaves the outline a little, and no paint may show between
    [half, below] = fine ? [0.0095, 0.007] : [0.012, 0.0045],
    foot = along(
      V.side,
      windows(F, D, 8)
        .side.slice(0, 4)
        .map(([f, z]) => [f, z - below]),
    )
  trims(t => {
    if (t && D.glass.ring)
      for (const { line, closed } of border(['frame', 'pane0', 'pane1', 'pane2', 'pane3'], G.line * 2))
        strip(h, line, closed, bead(0.0055), SATIN)
    else {
      // broad and dark, or it falls apart into dashes a few metres away. The dressed-up car has a bright line on it, and farther away only that:
      // the engine keeps it a pixel wide, and by then the dark beside it cannot be told from the frame of the window
      if (!t || fine) for (const l of foot) strip(h, l, false, bead(half), PLASTIC, 0.03)
      else for (const l of foot) strip(h, l, false, bead(0.0029), SATIN, 0.03)
      if (t && fine) for (const l of foot) strip(h, l, false, [-0.0035, 0.0031, -0.7, 0, 0.0042, 0, 0.0035, 0.0031, 0.7], SATIN, 0.03)
    }
  })
  // the dark joint along the roof
  const [head, roof] = [F.screen[2][3], F.roof[F.roof.length - 1][3]],
    joint: Outline = [
      [D.ditch[0], head - 0.02],
      [mix(D.ditch[0], D.ditch[1], 0.5) + 0.004, mix(head, roof, 0.5), 0.3],
      [D.ditch[1], roof + 0.03],
    ]
  for (const l of along(V.top, joint, G.line * 2)) strip(h, l, false, flat(0.005, 0.0008), BLACK)
  if (D.slide)
    for (const l of along(V.side, D.slide)) {
      strip(h, l, false, flat(0.013, 0.0008), BLACK)
      if (fine) strip(h, l, false, bead(0.003, 0.004), PLASTIC)
    }
  for (const [f, z] of D.handles) handle(b, f, z)
  if (D.rails) rails(b, D.rails)
}

/** A door handle: a grip over a hollow. */
function handle({ h, skin, fine, V }: Bench, f: number, z: number) {
  const [a, b] = [skin.on(V.side, f + 0.1, z), skin.on(V.side, f - 0.1, z)]
  if (!a || !b) return
  const [n, c] = [7, 6],
    out = unit(add(a.n, b.n)),
    way = unit(sub(b.p, a.p)),
    up = cross(out, way),
    m = between(a.p, b.p, 0.42)
  if (fine) {
    // only the light tells that it is hollow
    const first = h.verts,
      k = 12
    h.paint(BODY)
    point(h, add(m, out, 0.001), out)
    for (const [r, lean] of [
      [0.62, 0.75],
      [1, 0],
    ])
      for (let i = 0; i < k; i++) {
        const w = (i / k) * Math.PI * 2,
          [x, y] = [Math.cos(w), -Math.sin(w)],
          to = add(add([0, 0, 0], way, x), up, y)
        point(
          h,
          add(add(add(m, way, x * 0.062 * r), up, y * 0.03 * r), out, 0.001 - 0.0006 * r),
          unit(add(add([0, 0, 0], out, Math.cos(lean)), to, -Math.sin(lean))),
        )
      }
    for (let i = 0; i < k; i++) {
      const [p, q] = [first + 1 + i, first + 1 + ((i + 1) % k)]
      h.tri(first, q, p)
      h.tri(p, q, q + k)
      h.tri(p, q + k, p + k)
    }
  }
  const grip = (t: number) => add(between(a.p, b.p, (t + 1) / 2), out, 0.022 - 0.026 * Math.abs(t) ** 5)
  // with so few corners a round grip would look straight up and straight down, and turn into a dark dash: this one is told where it looks
  if (!fine)
    return strip(
      h,
      steps(-1, 1, 3).map(t => ({ p: grip(t), n: unit(add(out, way, 0.7 * t ** 3)) })),
      false,
      [-0.013, -0.018, -0.9, 0, 0.007, 0.3, 0.013, -0.018, 1],
      BODY,
    )
  patch(
    h,
    steps(0, Math.PI * 2, c).map(w =>
      steps(-1, 1, n - 1).map(t => add(add(grip(t), out, 0.007 * Math.cos(w)), up, 0.014 * (1 - 0.35 * t * t) * Math.sin(w))),
    ),
    BODY,
  )
}

/** Two rails on the roof, standing on their ends. */
function rails({ h, skin, onTrim, fine, V }: Bench, [x0, f0, x1, f1, high]: readonly number[]) {
  const line: Spot[] = []
  for (const t of steps(0, 1, fine ? 12 : 5)) {
    const q = skin.on(V.top, mix(x0, x1, t) + 0.012 * Math.sin(t * Math.PI), mix(f0, f1, t))
    if (q) line.push({ p: add(q.p, [0, 0, 1], high * Math.min(1, 7 * Math.min(t, 1 - t)) ** 0.7 - 0.006), n: q.n })
  }
  const [w, d] = [0.015, -0.02],
    profile = fine
      ? [-w, d, -1.5, -w * 0.85, 0.004, -0.7, w * 0.85, 0.004, 0.7, w, d, 1.5, -w, d, Math.PI]
      : [-w, d, -1.2, 0, 0.004, 0, w, d, 1.2]
  onTrim(1, () => strip(h, line, false, profile, SATIN))
}

/** Carries on the line of the roof over the rear window and holds the third brake lamp. `down`: how far its ends run down the pillars beside
 *  the window; without that they sweep forward into the edge of the roof. */
function spoiler({ h, brake, skin, fine, near, far, V, F }: Bench, [from, to, z, half, lip, down = 0]: NonNullable<Design['spoiler']>) {
  const [n, m] = fine ? [7, 6] : near ? [4, 3] : far ? [2, 1] : [3, 1],
    rows = fine ? [0, 0.45, 1] : [0, 1],
    top: V3[][] = rows.map(() => []),
    under: V3[] = [],
    inside: V3[] = [],
    end = F.roof[F.roof.length - 1],
    /** f of the edge between side and rear at a height. */ edge = curve([end, ...F.rear].flatMap(r => [r[4], r[3]])),
    deep = down ? 0.07 : 0.045,
    /** The way to the rear along the skin. */ back = ({ n }: Spot) => unit(sub([0, 1, 0], [n[0] * n[1], n[1] ** 2, n[2] * n[1]])),
    /** One cut through it: from a place on the skin to its edge, around that, and back to the body. */
    rib = (a: Spot, c: V3, thick: V3, last: V3) => {
      const b = add(a.p, back(a), Math.hypot(...sub(c, a.p)) * 0.6)
      rows.forEach((t, r) => top[r].push(between(between(a.p, b, t), between(b, c, t), t)))
      under.push(add(c, thick))
      inside.push(last)
    }
  for (let i = 0; i <= n; i++) {
    const x = half * (1 - (1 - i / n) ** 1.6),
      bend = (x / half) ** 3.2,
      a = skin.on(V.top, x || 1e-3, from)
    if (!a) continue
    const c: V3 = [x, -mix(to, edge(end[4]) - deep, bend), mix(z, end[4] - 0.008, bend)],
      thick = lip * (down ? 1 : 1 - 0.5 * bend)
    rib({ p: [x, a.p[1], a.p[2]], n: a.n }, c, [0, -0.005, -thick], [x, c[1] - 0.14, c[2] - thick - 0.006])
  }
  for (let i = 1; down && i <= m; i++) {
    const t = i / m,
      up = end[4] - 0.008 - down * t,
      f = edge(up),
      start = 0.06 - 0.03 * t,
      a = skin.on(V.side, f + start, up)
    if (!a) continue
    const way = back(a),
      // its end dips into the skin
      c = add(add(a.p, way, (start + deep * (1 - t) ** 1.5) / way[1]), a.n, -0.004 * t * t),
      turn = Math.min(1, t * 2.2) * 1.35,
      thick = lip * (1 - t) ** 0.6,
      wide = 0.02 + 0.035 * (1 - t),
      q = skin.on(V.rear, c[0] - wide, up)
    rib(a, c, [-Math.sin(turn) * thick, -0.005 * (1 - t), -Math.cos(turn) * thick], q ? add(q.p, q.n, -0.005) : add(c, [-wide, -0.05, 0]))
  }
  const rim = top[rows.length - 1]
  patch(h, top, BODY)
  if (near) {
    patch(h, [rim, under], BODY)
    patch(h, [under, inside], BODY)
  } else patch(h, [rim, inside], BODY)
  if (!down) {
    const e = rim.length - 1
    h.face([...top.map(r => r[e]).reverse(), inside[e], under[e]], BODY)
  }
  if (!near) return
  const lamp = (m: Mesh, out: number, p: Paint) =>
    patch(
      m,
      [0.78, 0.22].map(t =>
        [0, 0.09, 0.17].map((x): V3 => {
          const i = Math.max(
              1,
              rim.findIndex(q => q[0] >= x),
            ),
            s = (x - rim[i - 1][0]) / (rim[i][0] - rim[i - 1][0])
          return add(between(between(under[i - 1], under[i], s), between(rim[i - 1], rim[i], s), t), [0, 1, 0], out)
        }),
      ),
      p,
    )
  lamp(h, 0.001, RED)
  lamp(brake, 0.003, lit('#ff2a18'))
}
/** The rolled edge of the wheel arches, in the colour of what it runs along. */
function lips({ h, skin, low, trims, S, F }: Bench) {
  const line = skin.line(low),
    tags = skin.beside(low),
    profile = [0, 0.002, -0.9, 0.015, 0.0008, 0.25],
    on = line.map(({ p: [, y, z] }) => {
      const f = Math.abs(y) - S.base / 2
      return Math.abs(z > S.R ? Math.hypot(f, z - S.R) - F.arch : Math.abs(f) - leg(F, z)) < 0.004
    })
  for (let i = 0; i + 1 < line.length;) {
    const tag = tags[i]
    let j = i
    while (j + 1 < line.length && on[j] && on[j + 1] && tags[j] === tag) j++
    if (j > i) {
      const run = line.slice(i, j + 1)
      if (tag === 'low') trims(t => strip(h, run, false, profile, t ? BODY : PLASTIC))
      else strip(h, run, false, profile, tag === 'skin' ? BODY : PLASTIC)
    }
    i = Math.max(j, i + 1)
  }
}

/** Wheel housings and floor: black and closed, so that nobody looks through the car. The floor also throws the shadow below it. */
function underside({ h, skin, low: edge, near, S, F, G }: Bench, tol: number = G.dark) {
  const plan: V3[] = [],
    /** How far in the housing of an axle reaches: front wheels need room to turn, behind the rear ones the bench begins. */
    depth = (f: number) => S.W / 2 - (f > 0 ? 0.21 + S.R * 0.565 : 0.245),
    low = fewer(skin.line(edge), tol),
    hubs = low.map(q => [S.base / 2, -S.base / 2].find(f => Math.hypot(-q.p[1] - f, q.p[2] - S.R) < F.arch + 0.012 && q.p[2] > 0.2))
  // what leads down from the round of the arch to the corner of bumper or sill belongs to the housing as well
  for (const step of [1, -1])
    for (let i = step > 0 ? 1 : low.length - 2; low[i]; i += step) {
      const [p, q] = [low[i - step].p, low[i].p]
      if (p[2] - q[2] > Math.abs(p[1] - q[1]) / 2) hubs[i] ??= hubs[i - step]
    }
  for (let i = 0; i < low.length;) {
    const f = hubs[i]
    if (f === undefined) {
      plan.push(low[i++].p)
      continue
    }
    const arch: V3[] = []
    while (i < low.length && hubs[i] === f) arch.push(low[i++].p)
    const ends = [arch[0], arch[arch.length - 1]]
    if (near) {
      const wide = arch.map((p): V3 => [depth(f), -f + (p[1] + f) * 1.03, S.R + (p[2] - S.R) * (p[2] > S.R ? 1.03 : 1)])
      wall(h, wide, arch, false, BLACK)
      h.face([...wide].reverse(), BLACK)
      plan.push(ends[0], wide[0], wide[wide.length - 1], ends[1])
    } else {
      // from afar a funnel is black enough, and a tyre in it hides that it gets narrow
      const deep: V3 = [depth(f), -f, S.R]
      for (let k = 0; k + 1 < arch.length; k++) h.face([deep, arch[k + 1], arch[k]], BLACK)
      plan.push(ends[0], deep, ends[1])
    }
  }
  const floor = empty()
  floor.face(
    plan.map((p): V3 => [p[0], p[1], 0]),
    BLACK,
    [],
    undefined,
    [0, 0, -1],
  )
  // the edge goes up and down, so every triangle gets its own normal
  for (let i = 0; i < floor.inds; i += 3)
    h.face(
      [0, 1, 2].map(k => plan[floor.idx[i + k]]),
      BLACK,
    )
}

export type CarBody = {
  body: Mesh
  glass: Mesh
  /** Middle of the number plates, front and rear. */ plates: [V3, V3]
  /** Lit parts, a hair in front of the unlit ones. */ lamps?: { brake: Mesh; reverse: Mesh; head: Mesh }
}
/** Body, panes and lamps of one kind of car, in car axes. `on`: also the lamps as they look when they shine. */
export function carBody(kind: CarKind, detail: Detail, on = false): CarBody {
  const b = bench(kind, detail),
    { h, g, skin, trims, near, D } = b
  skin.lay(h, ['skin'], BODY)
  skin.lay(h, ['base'], PLASTIC)
  trims(t => {
    skin.lay(h, ['low'], t ? BODY : PLASTIC)
    skin.lay(h, ['skid'], t ? ALLOY : PLASTIC)
  })
  if (near) {
    skin.lay(h, ['frame'], GLOSS)
    glazing(b, skins(kind)[detail + 1])
    nearFace(b)
    gaps(b)
    fixtures(b)
    lips(b)
    if (D.third) inRearWindow(b, D.third, patch)
  } else {
    skin.lay(h, ['glass'], TINTED)
    farFace(b)
  }
  if (D.spoiler) spoiler(b, D.spoiler)
  underside(b, [0.03, 0.012, undefined, undefined][detail])

  const whole = (l: Mesh) => {
      const m = empty()
      both(m, l)
      return m
    },
    body = whole(h)
  both(body, b.right, false)
  body.append(b.left)
  return {
    body,
    glass: whole(g),
    plates: [
      [0, b.plates[0], D.plates.front],
      [0, b.plates[1], D.plates.rear],
    ],
    lamps: on ? { brake: whole(b.brake), reverse: whole(b.reverse), head: whole(b.head) } : undefined,
  }
}
/** Where the left door mirror stands on the door. */
export function mirrorAt(kind: CarKind): V3 {
  const { out, up } = formOf(kind),
    f = CARS[kind].doors[0] - 0.06
  return [curve(out[6])(f), -f, curve(up[6])(f)]
}
