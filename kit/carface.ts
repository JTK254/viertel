// Front and rear of a car: lamps, grille, air intakes, plates, reflectors and pipes, made from what kit/facedesign.ts draws on the body.
import type { Bench } from './carbody.ts'
import type { Outline } from './cardesign.ts'
import { exhaust, pipe, towCover } from './carparts.ts'
import { PANE } from './cars.ts'
import type { Bars, Face, Field, Guide, Light, Only } from './facedesign.ts'
import { place } from './loft.ts'
import { add, cross, dot, normalOf, sub, unit, type Mesh, type Paint, type V2, type V3 } from './mesh.ts'
import { fewer, point, rounded, strip, turned, wall, type Skin, type Spot, type View } from './skin.ts'

const lacquer = (tint: string): Paint => ({ mat: 'lacquer', tint }),
  plain = (tint: string): Paint => ({ mat: 'plain', tint }),
  lit = (tint: string): Paint => ({ mat: 'glow', tint }),
  mix = (a: number, b: number, t: number) => a + (b - a) * t
const BODY = lacquer('#ffffff'),
  GLOSS = lacquer('#0d0f10'),
  SATIN = lacquer('#c4cace'),
  CHROME = lacquer('#d3d8da'),
  PLASTIC = plain('#1c1e20'),
  BAR = plain('#151719'),
  /** The dark behind bars. Of all materials metal gives back least when it is black: plastic would shine grey under the sky. */
  HOLE: Paint = { mat: 'metal', tint: '#060606' },
  HOUSING: Paint = { mat: 'metal', tint: '#17191b' },
  /** A rod that carries light, while it carries none. */ MILK = plain('#c3c8ca'),
  /** What shines in a lamp, at walking distance. */ PALE = plain('#838a8d'),
  DULL = plain('#6f7679'),
  LENS = lacquer('#2b3136'),
  /** Tail lamps have no clear cover of their own: sky mirrored by that and by the red below it would leave only grey. */
  RED = lacquer('#9a1511'),
  DEEP = lacquer('#5a0c0a'),
  BRIGHT = lacquer('#b81e18'),
  RIB = lacquer('#7a110e'),
  EDGE = lacquer('#170504'),
  JOINT = plain('#0a0b0c'),
  WINDOW = plain('#8e9395'),
  STOP = lit('#ff2a18'),
  WHITE = lit('#f6f8ff'),
  /** Lamps from afar: cover, housing and what shines in it as one colour. */ LAMP = lacquer('#50565a'),
  TAIL = lacquer('#90130f'),
  PLATE = plain('#b4b5af'),
  /** Lean of a normal that points along the skin. */ UP = Math.PI / 2,
  /** From the cover of a headlamp to the floor behind it. */ DEEP_LAMP = 0.045,
  /** How far the number plates stand off the floor below them, holder and all. */ HOLDER = 0.012

type Views = Bench['V']
/** Cuts what is not paint out of the skin of front and rear. */
export function cutFace(skin: Skin, D: Face, V: Views, tol: number, fine: boolean) {
  const cut = (w: View, o: Outline | undefined, to: string, from = ['skin']) => o && skin.cut(w, rounded(o, tol), to, from)
  cut(V.nose, D.mask?.outline, 'mask')
  for (const o of [D.lamp.outline, D.lamp.second]) cut(V.nose, o, 'lamp', ['skin', 'mask'])
  for (const o of [D.tail.outline, D.tail.second]) cut(V.heel, o, 'tail', ['skin', 'back'])
  if (fine) {
    const [[a, y], [b, z], half] = D.tail.clear,
      r = half * 0.35
    cut(
      V.heel,
      [
        [a, y - half, r],
        [b, z - half, r],
        [b, z + half, r],
        [a, y + half, r],
      ],
      'clear',
      ['tail'],
    )
  }
  cut(V.front, seat(D.plates.front), 'seat', ['skin', 'mask'])
  cut(V.nose, D.grille.outline, 'grille', ['skin', 'mask'])
  cut(V.nose, D.intake?.outline, 'intake', ['skin', 'mask'])
  cut(V.nose, D.duct?.outline, 'duct', ['skin', 'mask'])
  cut(V.nose, D.fog?.outline, 'fog', ['skin', 'mask'])
  cut(V.rear, D.recess, 'recess')
  cut(V.rear, D.ribs?.outline, 'ribs')
  if (D.exhaust) {
    // black around the pipes, whose upper edge goes on where that of the black in the middle of the bumper ends
    const [shape, x, z, top] = D.exhaust
    cut(
      V.rear,
      [
        [x - 0.25, 0.05],
        [x + 0.1, 0.05],
        [x + 0.075, top, 0.035],
        [x - 0.25, top + 0.006],
      ],
      'base',
      ['skin', 'lip'],
    )
    if (fine)
      cut(
        V.rear,
        pipe(shape, 0.002).map(([a, b]): V2 => [x + a, z + b]),
        'pipe',
        ['base'],
      )
  }
}
const PLATE_X = 0.262,
  seat = (z: number): Outline => [
    [-0.1, z - 0.07],
    [0.274, z - 0.07, 0.014],
    [0.274, z + 0.07, 0.014],
    [-0.1, z + 0.07],
  ]
/** New names for the parts at detail 1 and 0. In the first only black, lamps and paint can be told apart. So few triangles are left in the
 *  second that they cannot hold an outline: there `patch` lays all of it on the paint, as it does before that with the small openings that
 *  only one of the trims has. */
export function farNames(D: Face): [Record<string, string>, Record<string, string>] {
  const small = (o: Only | undefined) => (o?.only === undefined ? 'dark' : 'skin')
  return [
    { grille: 'dark', intake: 'dark', mask: 'dark' + (D.mask?.only ?? ''), duct: small(D.duct), fog: small(D.fog), ribs: 'base' },
    Object.fromEntries(['seat', 'recess', 'lamp', 'tail', 'dark', 'dark0', 'dark1'].map(t => [t, 'skin'])),
  ]
}

/** Where the number plates hang: y of the floors behind them. */
export function floorsOf(skin: Skin, D: Face, V: Views): V2 {
  const ys = (v: View, points: readonly (readonly [number, number])[]) => points.flatMap(([x, z]) => skin.on(v, x, z)?.p[1] ?? []),
    f = D.plates.front,
    ring = rounded(D.recess, 0.003).map(([x, z]) => [Math.max(0.001, x), z] as const)
  return [
    // the bumper bulges between the ends of the plate, so its seat is pressed in there until it is flat
    Math.max(
      ...ys(
        V.front,
        [-0.062, 0, 0.062].map(z => [PLATE_X, f + z] as const),
      ),
    ),
    Math.min(...ys(V.rear, ring)) - D.sunk,
  ]
}
/** Where a level line runs inside an outline: from and to. */
function across(ring: readonly V2[], z: number): V2[] {
  const at: number[] = []
  ring.forEach(([u, v], i) => {
    const [a, b] = ring[(i + 1) % ring.length]
    if (v > z !== b > z) at.push(u + ((a - u) * (z - v)) / (b - v))
  })
  at.sort((a, b) => a - b)
  return at.flatMap((v, i) => (i % 2 ? [[at[i - 1], v] as V2] : []))
}
/** What of an outline is above (1) or below (-1) a height. */
const cropped = (o: Outline, z: number, side: 1 | -1): V2[] => {
  const ring = rounded(o, 0.01)
  return ring.flatMap(([u, v], i) => {
    const [a, b] = ring[(i + 1) % ring.length],
      stays: V2[] = (v - z) * side > 0 ? [[u, v]] : []
    return v > z !== b > z ? [...stays, [u + ((a - u) * (z - v)) / (b - v), z]] : stays
  })
}
/** An outline as a band of flat pieces, `out` metres in front of the skin, that bends where the skin is `bend` metres off them. */
function patch({ h, skin, along, S, V }: Bench, view: 'nose' | 'heel', o: Outline | undefined, out: number, p: Paint, bend = 0.03) {
  if (!o) return
  const w = V[view],
    front = S.base / 2 + S.nose,
    // on its side, so that `across` finds its lower and upper edge
    ring = rounded(o, 0.01).map(([u, z]): V2 => [z, u]),
    at = (u: number) => across(ring, u)[0] ?? [0, 0],
    tall = (u: number) => at(u)[1] - at(u)[0],
    us = ring.map(q => q[1]),
    [from, to] = [Math.max(0, Math.min(...us)), Math.max(...us)],
    ends = [from ? mix(from, to, 0.03) : 0, mix(from, to, 0.97)].map((u): V2 => [u, (at(u)[0] + at(u)[1]) / 2])
  for (const l of along(w, ends)) {
    // the front begins somewhat further in than the furthest point of the car, where its flat view has no place for the middle
    const columns = fewer(l, bend, false, 9, (out + 0.006) * 0.6).map(m => (m.p[0] < 0.01 ? 0 : m.p[0] + (m.p[1] * w.u[1] + w.u[3])))
    for (let i = columns.length - 1; i > 0; i--) {
      const [a, b] = [columns[i - 1], columns[i]],
        m = (a + b) / 2
      if (tall(m) > 0.75 * (tall(a) + tall(b))) columns.splice(i, 0, m)
    }
    const edges = columns.map(u => {
      const [low, high] = at(u),
        on = (z: number) => skin.on(u ? w : V[view === 'nose' ? 'front' : 'rear'], u || 0.002, z),
        ends = [low, high].flatMap(z => {
          // the lower edge of so coarse a skin may lie higher than the outline
          for (let s = 0; s < 1; s += 0.1) {
            const q = on(mix(z, (low + high) / 2, s))
            if (q) return [q]
          }
          return []
        }),
        middle = on((low + high) / 2)
      if (!middle || ends.length < 2) return []
      // between them the skin may bulge
      const [a, b] = ends.map(q => q.p),
        bulge = Math.max(0, dot(add(middle.p, add(a, b, 1), -0.5), middle.n) - out * 0.6)
      return ends.map(q => {
        // nothing may make the car wider, or longer than one can see
        const [x, y, h] = add(q.p, q.n, 0.006 + (out + bulge) * Math.abs(q.n[1]))
        return [u ? x : 0, Math.max(-front - 0.012, Math.min(S.L - front + 0.008, y)), h] as V3
      })
    })
    for (let i = 1; i < edges.length; i++) {
      const [a, d] = edges[i - 1],
        [b, c] = edges[i]
      if (a && b && c && d) h.face(view === 'nose' ? [a, b, c, d] : [d, c, b, a], p)
    }
  }
}
/** Runs `f` for the cars that have a part; the others get paint where it would be. */
function having({ h, skin, trims }: Bench, tag: string, o: Only, f: () => void) {
  if (o.only === undefined) return f()
  trims(t => (t === o.only ? f() : skin.lay(h, [tag], BODY)))
}

/** Lets everything added since `first` look towards the ground as far as light is concerned: into a black hole neither sun nor sky shines. */
function unlit(m: Mesh, first: number) {
  for (let i = first; i < m.verts; i++) {
    const [x, y] = unit([m.nor[i * 4] * 0.3, m.nor[i * 4 + 1], -76])
    m.nor.set([x * 127, y * 127, -127 * Math.sqrt(1 - x * x - y * y)].map(Math.round), i * 4)
  }
}
/** Lays what was added since `first` around the place `at` of the front flat along the skin, `out` metres off it, as it looks along `axis`.
 *  From afar nothing has to be deep, but light has to fall on it as if it were, or a reflector turns into a white spot. */
function flattened({ skin, V }: Bench, m: Mesh, first: number, at: Spot, axis: V3, out: number) {
  for (let i = first; i < m.verts; i++) {
    const [x, y, z] = m.pos.subarray(i * 3, i * 3 + 3),
      deep = dot(sub([x, y, z], at.p), at.n) / dot(axis, at.n),
      p = add([x, y, z], axis, -deep),
      q = skin.on(V.nose, p[0] + p[1] + V.nose.u[3], p[2])
    if (q) m.pos.set(add(q.p, q.n, out), i * 3)
  }
}
/** Pushes a part of the skin in, or straight, with walls around it. */
function sink({ h, skin, border }: Bench, tag: string, move: (s: Spot) => V3, floor: Paint, side: Paint) {
  const first = h.verts
  skin.lay(h, [tag], floor, { move })
  if (floor === HOLE) unlit(h, first)
  for (const { line, closed } of border(tag))
    wall(
      h,
      line.map(q => q.p),
      line.map(move),
      closed,
      side,
    )
}

/** The bumper bulges, but behind the front plate it is flat. */
const seated = ({ floors }: Bench, { p }: Spot): V3 => [p[0], Math.max(p[1], floors[0]), p[2]]
/** A black hole in front or rear. Its walls run back to a few points only and its floor lies between those: what is that dark shows no shape
 *  of its own. At walking distance not even that is needed. */
function pit(b: Bench, tag: string, deep: number) {
  const { h, skin, border, fine, D } = b
  if (!fine) {
    const first = h.verts
    skin.lay(h, [tag], HOLE)
    return unlit(h, first)
  }
  for (const { line: edge, closed } of border(tag)) {
    const { front, within } = D.plates,
      line =
        within && tag === 'grille'
          ? edge.map(q => (q.p[0] < 0.275 && Math.abs(q.p[2] - front) < 0.071 ? { ...q, p: seated(b, q) } : q))
          : edge,
      back = new Set(fewer(line, 0.008, closed, 9)),
      n = line.length,
      into: V3 = [0, line[0].p[1] < 0 ? deep : -deep, 0],
      first = h.verts,
      /** The last point of the back before each point of the edge. */ last: number[] = [],
      floor: Spot[] = []
    h.paint(HOLE)
    line.forEach(({ p }, i) => {
      const [a, b] = closed ? [(i + n - 1) % n, (i + 1) % n] : [Math.max(0, i - 1), Math.min(n - 1, i + 1)],
        nor = unit(cross(add(line[b].p, line[a].p, -1), into))
      point(h, p, nor)
      if (back.has(line[i])) floor.push({ p: add(p, into), n: nor })
      last[i] = first + n + floor.length - 1
    })
    for (const { p, n } of floor) point(h, p, n)
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const j = (i + 1) % n
      h.tri(first + i, first + j, last[i])
      if (last[j] !== last[i]) h.tri(first + j, last[j], last[i])
    }
    const end = h.verts,
      ring = floor.map(q => q.p)
    h.face(normalOf(ring)[1] * into[1] < 0 ? ring : ring.reverse(), HOLE)
    unlit(h, end)
  }
}

/** Grille and air intakes: a floor pushed in, walls around it, bars across. */
function openings(b: Bench) {
  const { h, g, skin, border, along, trims, fine, D, V, G } = b,
    inwards =
      (d: number) =>
      (q: Spot): V3 => [q.p[0], q.p[1] + (q.p[1] < 0 ? d : -d), q.p[2]],
    bars = (w: View, o: Outline, list: Bars, paint: Paint) => {
      const ring = rounded(o, G.outline)
      for (const [z, half, start = 0] of list) {
        // no longer than the hole is at its upper and lower edge
        const [from, to] = [z - half, z, z + half]
            .flatMap(z => across(ring, z).slice(0, 1))
            .reduce((a, b) => [Math.max(a[0], b[0]), Math.min(a[1], b[1])]),
          profile = fine
            ? [-half, -0.03, -1.4, -half, -0.0065, -0.6, half, -0.0065, 0.6, half, -0.03, 1.4]
            : [-half, 0.004, -0.2, half, 0.004, 0.2],
          way: Outline = [
            [Math.max(start, from), z],
            // from afar the edge of the hole is only roughly where it should be
            [to - (fine ? 0.002 : 0.02), z],
          ]
        const first = h.verts
        for (const l of along(w, way))
          strip(h, fine ? fewer(l, 0.003) : fewer(l, 0.006, false, 0.5, 0.002), false, profile, fine ? paint : plain('#1e2224'))
        // thinner than a dot of the picture there, sunlit ones would flicker with every step
        if (!fine) unlit(h, first)
      }
    }
  pit(b, 'grille', 0.09)
  bars(V.nose, D.grille.outline, D.grille.bars, BAR)
  pit(b, 'intake', 0.09)
  if (D.intake) bars(V.nose, D.intake.outline, D.intake.bars, BAR)
  if (D.mask) having(b, 'mask', D.mask, () => skin.lay(h, ['mask'], GLOSS))
  if (D.duct) {
    const d = D.duct
    having(b, 'duct', d, () => {
      if (fine) sink(b, 'duct', q => add(q.p, q.n, -0.035), HOLE, PLASTIC)
      else pit(b, 'duct', 0)
      bars(V.nose, d.outline, d.bars, BAR)
    })
  }
  if (D.fog) {
    const f = D.fog,
      [u, z, r] = f.lens
    having(b, 'fog', f, () => {
      const q = skin.on(V.nose, u, z)
      if (!q) return
      const axis: V3 = [q.n[0] * 0.8, q.n[1], 0],
        disc = (m: Mesh, deep: number, profile: number[], p: Paint) =>
          turned(m, add(q.p, q.n, -deep), axis, profile, fine ? 14 : 6, p, 2, 1, q.n)
      if (!fine) {
        skin.lay(h, ['fog'], PLASTIC)
        const first = h.verts
        disc(h, 0.03, [r, 0.018, r * 0.7, 0.007, 0, 0.002], CHROME)
        return flattened(b, h, first, q, axis, 0.003)
      }
      sink(b, 'fog', q => add(q.p, q.n, -0.03), PLASTIC, PLASTIC)
      disc(h, 0.03, [r * 1.1, 0.02, r * 0.95, 0.018], GLOSS)
      disc(h, 0.03, [r * 0.96, 0.018, r * 0.7, 0.007, 0, 0.002], CHROME)
      disc(g, 0.03, [r * 0.97, 0.0185, 0, 0.0225], plain(PANE.lamp))
    })
  }
  if (D.ribs) {
    if (fine) sink(b, 'ribs', inwards(0.02), HOLE, PLASTIC)
    else pit(b, 'ribs', 0)
    bars(V.rear, D.ribs.outline, D.ribs.bars, PLASTIC)
  }
  if (D.grille.ring) {
    const w = D.grille.ring,
      flat = [-w * 0.65, 0.0025, 0, 0.001, 0.0025, 0],
      black = [-w, 0.0005, -1.1, -w * 0.4, 0.003, 0, 0.002, -0.004, 1.4],
      bright = [-w, 0.0005, -1.1, -w * 0.55, 0.003, -0.3, 0.001, 0.0022, 0.5, 0.002, -0.004, 1.4]
    trims(t => {
      for (const { line, closed } of border('grille'))
        // not around the plate inside it
        if (line.some(q => q.p[0] > 0.3))
          strip(
            h,
            fewer(line, fine ? 0.0012 : 0.003, closed),
            closed,
            fine ? (t ? bright : black) : flat,
            t ? (fine ? SATIN : lacquer('#a2a8ab')) : GLOSS,
          )
    })
  }
  for (const [v, o, half, plainOne, dressed] of D.accents)
    for (const l of along(V[v], o, G.line * (fine ? 2 : 3)))
      trims(t => {
        const p = [plainOne, dressed][t]
        if (p)
          strip(
            h,
            l,
            false,
            fine ? [-half, 0.0005, -1.1, 0, 0.003, 0, half, 0.0005, 1.1] : [-half * 0.9, 0.0028, -0.4, half * 0.9, 0.0028, 0.4],
            p === 'satin' ? SATIN : p === 'gloss' ? GLOSS : PLASTIC,
            0.03,
          )
      })
}

/** A light unit in a housing `deep` below the skin. It looks ahead, but its rings lie as the cover above them does. Profiles are given as
 *  shares of its radius and as depths. */
function light(b: Bench, [what, u, z, r, flat = 1]: Light, deep: number) {
  const { skin, fine, V } = b,
    q = skin.on(V.nose, u, z),
    axis = unit([0.12, -1, 0.02]),
    square = what === 'cell' || what === 'box' ? 5 : 2,
    bowl = what === 'bowl' || what === 'box',
    sides = fine
      ? r > 0.045 && square < 3
        ? 18
        : { bowl: 14, box: 16, lens: 14, cell: 12 }[what]
      : what === 'cell'
        ? 4
        : r > 0.03
          ? 8
          : 6,
    part = (m: Mesh, profile: number[], p: Paint, n = sides, out = 0.004) => {
      if (!q) return
      const up = dot(axis, q.n),
        first = m.verts
      turned(
        m,
        add(q.p, q.n, -DEEP_LAMP),
        axis,
        profile.map((v, i) => (i % 2 ? (DEEP_LAMP - v) / up : v * r)),
        n,
        p,
        square,
        flat,
        q.n,
      )
      if (!fine) flattened(b, m, first, q, axis, out - deep)
    }
  return {
    off(m: Mesh) {
      if (!fine) {
        if (bowl) return part(m, [1, 0.012, r > 0.045 ? 0.26 : 0, 0.041], CHROME)
        part(m, [1, 0.0125, 0.74, 0.0125], PALE)
        part(m, [0.76, 0.0125, 0, 0.011], LENS, sides, 0.006)
      } else if (bowl) {
        part(m, [1, 0.018, 0.92, 0.012], GLOSS)
        part(m, [0.92, 0.012, 0.72, 0.03, 0.24, 0.041], CHROME)
        part(m, [0.23, 0.041, 0.2, 0.024, 0, 0.019], SATIN, 6)
      } else if (what === 'lens') {
        part(m, [1, 0.018, 0.94, 0.0105, 0.8, 0.02], CHROME)
        part(m, [0.8, 0.02, 0.55, 0.0135, 0, 0.011], LENS)
      } else {
        part(m, [1, 0.022, 0.9, 0.011, 0.82, 0.018], CHROME)
        part(m, [0.84, 0.018, 0, 0.0105], LENS)
      }
    },
    on: (m: Mesh) =>
      part(
        m,
        fine ? [bowl ? 0.9 : 0.72, 0.016, 0.42, 0.0105, 0, 0.0095] : [0.8, 0.004, 0, 0.003],
        lit(bowl ? '#fff3dc' : '#f4f8ff'),
        sides,
        0.0085,
      ),
  }
}
/** Headlamps: a clear cover in the skin, below it a dark housing in which the light units and rods of light stand. */
function headlamps(b: Bench) {
  const { h, g, head, skin, border, along, onTrim, fine, D, V, G } = b,
    deep = fine ? DEEP_LAMP : 0.01
  skin.lay(h, ['lamp'], HOUSING, { out: -deep })
  skin.lay(g, ['lamp'], plain(PANE.lamp), { out: -0.0008 })
  if (fine)
    for (const { line, closed } of border('lamp')) {
      strip(h, line, closed, [0, -0.0008, UP, 0, -deep, UP], plain('#2b2c2c'))
      strip(h, line, closed, [0, 0.0006, 0, 0.0045, 0.0002, 0], GLOSS)
    }
  D.lamp.inside.forEach(({ lights, guides }, t) =>
    onTrim(t as 0 | 1, () => {
      head.wear = h.wear
      for (const l of lights) {
        const unit = light(b, l, deep)
        unit.off(h)
        unit.on(head)
      }
      for (const [o, half, far = half * 1.6] of guides)
        for (const l of along(V.nose, o, G.line * 2)) {
          const s = half + 0.006
          if (fine) {
            strip(h, l, false, [-s, -0.016, 0, s, -0.016, 0], GLOSS)
            strip(h, l, false, [-half, -0.015, -1.1, 0, -0.009, 0, half, -0.015, 1.1], MILK, 0.01)
          } else strip(h, l, false, [-far, -0.006, 0, far, -0.006, 0], DULL)
          strip(head, l, false, [-half * 1.1, -0.0075, -0.3, half * 1.1, -0.0075, 0.3], lit('#f4f8ff'))
        }
    }),
  )
  head.wear = h.wear
}

/** Lays a small rectangle on the tail, `out` metres off the skin. */
function field({ along, V, G }: Bench, m: Mesh, [from, to, half]: Field, out: number, p: Paint) {
  for (const l of along(V.heel, [from, to], G.line * 2)) strip(m, l, false, [-half, out, 0, half, out, 0], p)
}
/** A small raised lens with a dark edge on the tail: reflectors, rear fog lamp. */
function lens(b: Bench, m: Mesh, at: Field, out: number, p: Paint) {
  const [from, to, half] = at
  if (!b.fine) return field(b, m, at, out, p)
  field(b, m, [[from[0] - 0.002, from[1]], [to[0] + 0.002, to[1]], half + 0.002], 0.0007, GLOSS)
  for (const l of b.along(b.V.heel, [from, to], b.G.line * 2))
    strip(m, l, false, [-half, 0.0009, -1.1, -half * 0.8, out, -0.2, half * 0.8, out, 0.2, half, 0.0009, 1.1], p)
}

/** The pieces of a level line that are free of lines of light. */
function beside(guides: readonly Guide[], z: number, from: number, to: number): V2[] {
  const free = (u: number) =>
      guides.every(([line, half]) =>
        line.slice(1).every(([c, d], i) => {
          const [a, b] = line[i],
            t = Math.max(0, Math.min(1, ((u - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)))
          return Math.hypot(u - mix(a, c, t), z - mix(b, d, t)) > half + 0.009
        }),
      ),
    n = Math.ceil((to - from) / 0.004),
    pieces: V2[] = []
  for (let i = 0, start = -1; i <= n + 1; i++) {
    const on = i <= n && free(mix(from, to, i / n))
    if (on && start < 0) start = i
    if (on || start < 0) continue
    pieces.push([mix(from, to, start / n), mix(from, to, (i - 1) / n)])
    start = -1
  }
  return pieces
}
/** Tail lamps: red through and through, with a window for the white light. */
function tails(b: Bench) {
  const { h, g, brake, reverse, skin, border, along, onTrim, trims, fine, D, V, G } = b
  skin.lay(h, ['tail'], fine ? RED : TAIL)
  if (fine) {
    skin.lay(h, ['clear'], WINDOW, { out: -0.012 })
    skin.lay(g, ['clear'], plain(PANE.lamp), { out: -0.0005 })
    for (const { line, closed } of border('clear')) {
      strip(h, line, closed, [0, 0.0004, UP, 0, -0.012, UP], WINDOW)
      strip(h, line, closed, [-0.003, 0.0006, 0, 0, 0.0008, 0], DEEP)
    }
    for (const { line, closed } of border(['tail', 'clear'])) strip(h, line, closed, [0, 0.0006, 0, 0.004, 0.0002, 0], EDGE)
    // the plain car has fine dark ribs in its lamps. They lie flat: each would flash white in the sun if it stood out
    onTrim(0, () => {
      for (const o of [D.tail.outline, D.tail.second]) {
        if (!o) continue
        const ring = rounded(o, G.outline),
          heights = ring.map(q => q[1]),
          [low, high] = [Math.min(...heights), Math.max(...heights)],
          step = (high - low) / Math.max(3, Math.round((high - low) / (high - low > 0.3 ? 0.036 : 0.024)))
        for (let z = low + step * 0.5; z < high; z += step)
          for (let [a, b] of across(ring, z)) {
            // where the edge of the lamp comes near they end, or they would run out over the paint
            for (const next of [z - 0.008, z + 0.008]) {
              const [c, d] = across(ring, next).find(([c, d]) => c < b && d > a) ?? [b, a]
              a = Math.max(a, c)
              b = Math.min(b, d)
            }
            // and they stop beside what shines when braking
            for (const [from, to] of beside(D.tail.guides[0], z, Math.max(0, a + 0.004), b - 0.004))
              if (to - from > 0.02)
                for (const l of along(
                  V.heel,
                  [
                    [from, z],
                    [to, z],
                  ],
                  G.line * 2,
                  ['clear'],
                ))
                  strip(h, l, false, [-0.003, 0.0003, 0, 0.003, 0.0003, 0], RIB)
          }
      }
    })
    skin.lay(reverse, ['clear'], WHITE, { out: 0.001 })
  } else {
    field(b, h, D.tail.clear, 0.0025, WINDOW)
    field(b, reverse, D.tail.clear, 0.0035, WHITE)
  }
  trims(t => {
    brake.wear = h.wear
    for (const [o, half] of D.tail.guides[t])
      for (const l of along(V.heel, o, G.line * (fine ? 2 : 3), ['clear'])) {
        if (fine) strip(h, l, false, [-half - 0.004, 0.0006, 0, half + 0.004, 0.0006, 0], DEEP)
        strip(h, l, false, [-half, 0.001, -0.25, half, 0.001, 0.25], BRIGHT)
        strip(brake, l, false, [-half * 1.15, 0.002, -0.2, half * 1.15, 0.002, 0.2], STOP)
      }
  })
  brake.wear = h.wear
  // the gap of the tailgate runs through them
  const others = [...new Set(skin.tag)].filter(t => t !== 'tail' && t !== 'clear')
  for (const [v, o] of D.seams)
    if (v === 'rear' || v === 'boot')
      for (const l of along(V[v], o, undefined, others)) {
        if (fine) strip(h, l, false, [-0.004, 0.0022, 0, 0.004, 0.0022, 0], EDGE)
        strip(h, l, false, [-0.002, 0.0026, 0, 0.002, 0.0026, 0], JOINT)
      }
}

/** The places pressed in for the number plates. */
function seats(b: Bench) {
  if (b.D.plates.within && b.fine) b.skin.lay(b.h, ['seat'], PLASTIC, { move: q => seated(b, q) })
  else sink(b, 'seat', q => seated(b, q), ...(b.D.plates.within ? ([PLASTIC, PLASTIC] as const) : ([BODY, BODY] as const)))
  sink(b, 'recess', ({ p }) => [p[0], Math.min(p[1], b.floors[1]), p[2]], BODY, BODY)
}
/** Holders of the number plates, and what is over the rear one. */
function plates({ h, along, trims, plates, fine, D, V }: Bench) {
  for (const [y, z, to] of [
    [plates[0] + 0.0015, D.plates.front, 1],
    [plates[1] - 0.0015, D.plates.rear, -1],
  ]) {
    const [w, t] = [0.2655, 0.0625],
      [p, q, r, s]: V3[] = [
        [0, y, z - t],
        [w, y, z - t],
        [w, y, z + t],
        [0, y, z + t],
      ],
      deep = (v: V3): V3 => [v[0], v[1] + to * HOLDER, v[2]]
    for (const f of [
      [p, q, r, s],
      [q, deep(q), deep(r), r],
      [s, r, deep(r), deep(s)],
      [deep(p), deep(q), q, p],
    ])
      h.face(to > 0 ? f : f.reverse(), PLASTIC)
  }
  // a strip over the rear plate, where its lamps are and the hand opens the lid
  if (D.grip) {
    const [x, z] = D.grip,
      way: Outline = [
        [x, z],
        [0, z],
      ],
      profile = fine
        ? [-0.012, 0, -1.4, -0.012, 0.014, -1.1, -0.008, 0.017, -0.3, 0.006, 0.014, 0.5, 0.012, 0, 1.3]
        : [-0.012, 0.014, -0.4, 0.012, 0.012, 0.4]
    for (const l of along(V.rear, way)) trims(t => strip(h, fewer(l, 0.0015), false, profile, t ? SATIN : GLOSS))
  }
}

/** What else is fixed to the bumpers and the tailgate. */
function extras(b: Bench) {
  const { h, left, right, skin, along, onTrim, fine, detail, D, V, G } = b
  lens(b, h, D.reflector, 0.003, BRIGHT)
  if (D.mist) lens(b, left, D.mist, 0.003, RED)
  badges(b)
  if (D.wiper && fine)
    for (const l of along(V.rear, D.wiper, G.line * 2)) {
      strip(right, l, false, [-0.008, 0.004, -0.6, 0.002, 0.018, 0, 0.008, 0.004, 0.6], PLASTIC)
      const q = l[l.length - 1]
      turned(right, q.p, q.n, [0.022, 0, 0.02, 0.022, 0, 0.026], 8, PLASTIC)
    }
  if (D.exhaust) {
    const [shape, x, z] = D.exhaust,
      q = skin.on(V.rear, x, z)
    if (q) onTrim(1, () => place(h, exhaust(shape, detail), [x, q.p[1] + 0.022, z]))
    onTrim(0, () => skin.lay(h, ['pipe'], PLASTIC))
  }
  for (const [side, w, p] of [
    [right, V.rear, D.tow?.rear],
    [right, V.front, D.tow?.front],
  ] as const) {
    const q = p && skin.on(w, p[0], p[1])
    if (!q) continue
    const x = unit(cross(q.n, [0, 0, 1]))
    place(side, towCover(detail), q.p, x, q.n, cross(x, q.n))
  }
}
/** Where a maker has its sign, ours have a plain piece of enamel in a bright rim. */
function badges({ right, skin, fine, D, V }: Bench) {
  const { front, rear, r, flat = 1, square = 2, sides = 14, tint = '#0d0f10' } = D.badge
  for (const [w, z] of [
    [V.front, front],
    [V.rear, rear],
  ] as const) {
    const q = skin.on(w, 0.002, z)
    if (!q) continue
    const piece = (profile: number[], p: Paint, n = sides) =>
      turned(right, [0, q.p[1], q.p[2]], unit([0, q.n[1], q.n[2]]), profile, n, p, square, flat)
    if (fine) {
      piece([r, 0.0005, r * 0.84, 0.0045], CHROME)
      piece([r * 0.85, 0.0043, 0, 0.0056], lacquer(tint))
    } else {
      const n = Math.min(sides, 8)
      piece([r, 0.008, r * 0.84, 0.012], CHROME, n)
      piece([r * 0.86, 0.0118, 0, 0.013], lacquer(tint), n)
    }
  }
}
/** The third brake lamp of a car without a spoiler: at the upper edge of the rear window, behind the glass. */
export function inRearWindow({ h, brake, skin, V }: Bench, z: number, patch: (m: Mesh, g: V3[][], p: Paint) => void) {
  for (const [m, out, p] of [
    [h, -0.0025, RED],
    [brake, -0.0015, STOP],
  ] as const) {
    const row = (z: number) =>
      [0, 0.08, 0.15].map((x): V3 => {
        const q = skin.on(V.rear, x || 1e-3, z)!
        return add([x, q.p[1], q.p[2]], q.n, out)
      })
    patch(m, [row(z + 0.006), row(z - 0.012)], p)
  }
}

/** Front and rear seen from close by. */
export function nearFace(b: Bench) {
  openings(b)
  headlamps(b)
  tails(b)
  seats(b)
  plates(b)
  extras(b)
}
/** The same from afar: flat, but each part as bright as it is close by. */
export function farFace(b: Bench) {
  const { h, right, skin, onTrim, far, S, D, V } = b,
    first = h.verts,
    front = S.base / 2 + S.nose
  if (!far) {
    seats(b)
    pit(b, 'dark', 0)
    if (D.mask?.only !== undefined) having(b, 'dark' + D.mask.only, D.mask, () => pit(b, 'dark' + D.mask!.only, 0))
    // the small openings that only one of the trims has: no more than their four corners
    for (const o of [D.duct, D.fog])
      if (o?.only !== undefined)
        onTrim(o.only, () => {
          const first = h.verts,
            at = o.outline.flatMap(([u, z]) => skin.on(V.nose, u, z) ?? [])
          h.face(
            at.map(q => add(q.p, q.n, 0.02)),
            HOLE,
          )
          unlit(h, first)
        })
    skin.lay(h, ['lamp'], LAMP)
    skin.lay(h, ['tail'], TAIL)
    return lens(b, h, D.reflector, 0.008, BRIGHT)
  }
  // one that is as tall as the bumper bends where that is furthest out: right above the plate
  const { front: z, within } = D.plates
  for (const o of within ? [cropped(D.grille.outline, z + 0.07, 1), cropped(D.grille.outline, z + 0.08, -1)] : [D.grille.outline])
    patch(b, 'nose', o, 0.015, HOLE)
  patch(b, 'nose', D.intake?.outline, 0.035, HOLE, 0.06)
  unlit(h, first)
  patch(b, 'nose', D.lamp.outline, 0.045, LAMP)
  // where a lamp stands in black, both together make one spot of the same tone
  patch(b, 'nose', D.mask && D.mask.only === undefined ? D.mask.outline : D.lamp.second, 0.045, LAMP)
  patch(b, 'heel', D.tail.outline, 0.04, TAIL)
  patch(b, 'heel', D.tail.second, 0.04, TAIL)
  // there the engine draws no plates any more, only a pale spot is left of them
  for (const [w, z, to] of [
    [V.front, D.plates.front, -1],
    [V.rear, D.plates.rear, 1],
  ] as const) {
    const skins = [0.001, 0.25].flatMap(x => [-0.055, 0.055].map(d => skin.on(w, x, z + d)!.p[1])),
      y = to < 0 ? Math.max(Math.min(...skins) - 0.03, -front - 0.0145) : Math.min(Math.max(...skins) + 0.02, S.L - front + 0.009),
      f: V3[] = [
        [-0.26, y, z - 0.057],
        [0.26, y, z - 0.057],
        [0.26, y, z + 0.057],
        [-0.26, y, z + 0.057],
      ]
    right.face(to < 0 ? f : f.reverse(), PLATE)
  }
}
export { HOLDER }
