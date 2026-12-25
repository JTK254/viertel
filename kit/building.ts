// Turns one surveyed building into geometry: official walls and roof planes in, windows, doors, eaves, gutters,
// dormers and shopfronts out. What it looks like is decided by a Look (kit/styles.ts plus the block's recipe).
import {
  backFace,
  BENT,
  buildArcade,
  buildGable,
  cornerOf,
  dressGable,
  frontOf,
  gableOf,
  hangings,
  joined as sheetOf,
  leanOf,
  lining,
  notched,
  notchOf,
  passageOf,
  type Gable,
  type Passage,
  wallLamp,
} from './arcade.ts'
import { add, cross, dot, Mesh, normalOf, unit, type Paint, type V2, type V3 } from './mesh.ts'
import { Panes } from './glass.ts'
import type { Part } from './landmark.ts'
import { shade } from './materials.ts'
import { box, compass, Face, prism, random, sweep, tube, type Random } from './shapes.ts'
import { autoStyle, BASE, mergeLook, STYLES } from './styles.ts'
import { nameFor } from './names.ts'
import { Stains, under } from './stains.ts'
import type { Arcade, BuildingEdit, Compass, Look, SideLook, Sign, SurveyBuilding, WindowLook } from './types.ts'

export type Site = {
  /** Walking height at a point, pavement included. */ ground: (x: number, y: number) => number
  /** Is another building standing at this point and at least this high? */ taken: (
    x: number,
    y: number,
    z: number,
    self?: string,
  ) => boolean
  /** Nearest named or unnamed road. */ street: (x: number, y: number) => { d: number; name: string } | null
  dense: boolean
  /** Does the arcade of another house go on here, behind a front that looks along n? */ arcade?: (
    x: number,
    y: number,
    n: V3,
    self: string,
  ) => boolean
}
export type Out = {
  /** What a recipe asked for and did not get; the checks print it. */ notes: string[]
  fine: boolean
  m: Mesh
  panes: Panes
  clear: Mesh
  hit: Mesh
  signs: Sign[]
  /** x, y, floor, height, seed */ plants: [number, number, number, number, number][]
  stains: Stains
}
/** For a landmark that lets building() raise a plain house: everything goes into its part. The dirt on the ground beside the walls
 *  is left out, because a landmark does not know the pavement of its block. */
export const outOf = (part: Part, fine: boolean): Out => ({
  notes: [],
  fine,
  m: part.m,
  panes: part.panes,
  clear: part.clear,
  hit: part.hit,
  signs: part.signs,
  plants: [],
  stains: Object.assign(new Stains(), {
    on: (...[f, kind, u0, v0, u1, v1, strength = 1, d = 0.008]: Parameters<Stains['on']>) =>
      void part.stain(kind, f, u0, v0, u1, v1, strength, d),
    strip: () => {},
  }),
})

export type Wall = {
  f: Face
  L: number
  poly: V2[]
  top: [number, number]
  mid: number
  open: number
  look: Look
  side?: SideLook
  street: number
  /** Only on fronts with an arcade or a gable: the line of the survey's roof, the passage, the wall at its back, the gable. */
  roof?: V2[]
  passage?: Passage
  behind?: Wall
  gable?: Gable
  /** This is such a wall at the back of a passage; its shop windows end below this height. */ lid?: number
  /** An opening at the foot where a passage goes through: from, to, height. */ notch?: [number, number, number]
}
/** A piece of wall below the survey's: from, to, down to. */
type Foot = [number, number, number]
type Hole = {
  ring: V2[]
  u0: number
  v0: number
  u1: number
  v1: number
  kind: 'win' | 'door'
  w: WindowLook
  door?: Look['door']
  level: number
}

const inPoly = (u: number, v: number, p: V2[]) => {
  let c = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    if (p[i][1] > v !== p[j][1] > v && u < ((p[j][0] - p[i][0]) * (v - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c
  return c
}
export const SIDES: Compass[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
const v3 = (r: number[]): V3[] => {
  const o: V3[] = []
  for (let i = 0; i < r.length; i += 3) {
    const p: V3 = [r[i] / 100, r[i + 1] / 100, r[i + 2] / 100],
      q = o[o.length - 1]
    if (!q || Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 0.015) o.push(p)
  }
  if (o.length > 1 && Math.hypot(o[0][0] - o[o.length - 1][0], o[0][1] - o[o.length - 1][1], o[0][2] - o[o.length - 1][2]) < 0.015) o.pop()
  return o
}
/** The survey has pieces of wall 1 cm wide, too narrow for `v3` to tell their corners apart. They are no walls of their own,
 *  but without them there is a crack from the ground to the roof through which the sky shows. */
const sliver = (r: number[]): V3[] | undefined => {
  const l = Array.from({ length: r.length / 3 }, (_, i): V3 => [r[i * 3] / 100, r[i * 3 + 1] / 100, r[i * 3 + 2] / 100]),
    [x, y, z] = [0, 1, 2].map(k => Math.max(...l.map(q => q[k])) - Math.min(...l.map(q => q[k]))),
    wide = Math.hypot(x, y)
  return wide > 0.005 && wide < 0.016 && z > 0.5 ? l : undefined
}
/** The outline of a wall with its feet: wherever it runs along the bottom, it goes down and up again. */
const reaching = (p: V2[], feet: Foot[]): V2[] => {
  if (!feet.length) return p
  const l: V2[] = [],
    put = (u: number, v: number) => {
      const q = l[l.length - 1]
      if (!q || Math.abs(q[0] - u) > 1e-4 || Math.abs(q[1] - v) > 1e-4) l.push([u, v])
    }
  p.forEach((a, i) => {
    const c = p[(i + 1) % p.length],
      way = Math.sign(c[0] - a[0])
    put(...a)
    if (Math.abs(a[1]) > 0.02 || Math.abs(c[1]) > 0.02 || !way) return
    let end = a[0]
    for (const [u0, u1, v] of way > 0 ? feet : [...feet].reverse()) {
      const lo = Math.max(u0, Math.min(a[0], c[0])),
        hi = Math.min(u1, Math.max(a[0], c[0]))
      if (hi - lo < 1e-3) continue
      const [s, e] = way > 0 ? [lo, hi] : [hi, lo]
      // the next piece goes on from the last, without a way up in between
      if (Math.abs(s - end) > 1e-3) {
        if (end !== a[0]) put(end, 0)
        put(s, 0)
      }
      put(s, v)
      put(e, v)
      end = e
    }
    if (end !== a[0]) put(end, 0)
  })
  const [a, z] = [l[0], l[l.length - 1]]
  if (Math.abs(a[0] - z[0]) < 1e-4 && Math.abs(a[1] - z[1]) < 1e-4) l.pop()
  return l
}
/** How far a point lies in front of a wall; behind it the number is negative. */
const ahead = (f: Face, q: V3) => (q[0] - f.o[0]) * f.n[0] + (q[1] - f.o[1]) * f.n[1]
/** Keeps the part of an outline above (or below) a level line. */
const cut = (p: V2[], v: number, above: boolean): V2[] => {
  const o: V2[] = [],
    ok = (q: V2) => (above ? q[1] >= v - 1e-6 : q[1] <= v + 1e-6)
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length]
    if (ok(a)) o.push(a)
    if (ok(a) !== ok(b)) {
      const t = (v - a[1]) / (b[1] - a[1])
      o.push([a[0] + (b[0] - a[0]) * t, v])
    }
  }
  return o
}
/** Outline of an opening, straight or with a segmental arch rising `rise` metres. */
export const opening = (u0: number, v0: number, u1: number, v1: number, rise: number): V2[] => {
  if (rise < 0.02)
    return [
      [u0, v0],
      [u1, v0],
      [u1, v1],
      [u0, v1],
    ]
  const w = (u1 - u0) / 2,
    a = Math.min(rise, w),
    R = (w * w + a * a) / (2 * a),
    c = (u0 + u1) / 2,
    half = Math.asin(Math.min(1, w / R)),
    n = a > w * 0.6 ? 10 : 6,
    o: V2[] = [
      [u0, v0],
      [u1, v0],
    ]
  for (let i = 0; i <= n; i++) {
    const t = half - (2 * half * i) / n
    o.push([c + Math.sin(t) * R, v1 - R + Math.cos(t) * R])
  }
  return o
}

/** Colours in the map data were picked by eye and are often far too strong for a wall in the sun. Keeps the hue, calms the rest. */
export function calm(hex: string) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255),
    hi = Math.max(r, g, b),
    lo = Math.min(r, g, b),
    l = (hi + lo) / 2,
    room = 1 - Math.abs(2 * l - 1),
    s = room ? (hi - lo) / room : 0,
    L = Math.min(0.92, Math.max(0.22, l)),
    k = room && s ? (Math.min(s, 0.42) * (1 - Math.abs(2 * L - 1))) / (hi - lo) : 0
  return (
    '#' +
    [r, g, b]
      .map(v =>
        Math.round(Math.min(1, Math.max(0, L + (v - l) * k)) * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}
export function lookOf(b: SurveyBuilding, edit: BuildingEdit | undefined, site: Site, r: Random): Look {
  let area = 0
  const f = b.foot[0] ?? []
  for (let i = 0, j = f.length - 2; i < f.length; j = i, i += 2) area += (f[j] * f[i + 1] - f[i] * f[j + 1]) / 20000
  const c: V2 = [f[0] / 100, f[1] / 100]
  let hits = 0,
    n = 0
  for (let i = 0, j = f.length - 2; i < f.length; j = i, i += 2) {
    const x = (f[i] + f[j]) / 200,
      y = (f[i + 1] + f[j + 1]) / 200,
      l = Math.hypot(f[i] - f[j], f[i + 1] - f[j + 1]) || 1,
      s = Math.sign(area) || 1
    n += l
    if (site.taken(x + ((f[i + 1] - f[j + 1]) / l) * s * 0.5, y - ((f[i] - f[j]) / l) * s * 0.5, b.z / 100 + 2, b.id)) hits += l
  }
  const name = edit?.style ?? autoStyle(b, random(b.parent ?? b.id), { area: Math.abs(area), attached: hits / n > 0.12, dense: site.dense })
  const preset = STYLES[name]
  if (!preset) throw new Error(`building ${b.id}: there is no style "${name}" (${Object.keys(STYLES).join(', ')})`)
  let look = mergeLook(BASE, preset(random((b.parent ?? b.id) + 's'), b))
  void c
  void r
  const t = b.t ?? {},
    colour = t['building:colour'],
    rc = t['roof:colour'],
    hex = (q?: string) => (q && /^#[0-9a-f]{6}$/i.test(q) ? q : undefined)
  // a wall the map knows to be brick or plaster is that, whatever the style would have
  const known = ({ brick: 'brick-fine', plaster: 'plaster' } as const)[t['building:material'] as 'brick' | 'plaster'],
    brick = typeof look.wall === 'object' && /^brick/.test(look.wall.mat)
  if (
    known &&
    !edit?.style &&
    !look.glazed &&
    typeof look.wall === 'object' &&
    (look.wall.mat === 'plaster' || brick) &&
    brick !== (known !== 'plaster')
  )
    look = { ...look, wall: { mat: known, tint: known === 'plaster' ? '#e3dccb' : '#85523f' } }
  if (hex(colour) && !look.glazed && typeof look.wall === 'object' && /^(plaster|brick)/.test(look.wall.mat))
    look = { ...look, wall: { ...look.wall, tint: shade(calm(colour!), 1.02) } }
  if (hex(rc) && typeof look.roof === 'object') look = { ...look, roof: { ...look.roof, tint: calm(rc!) } }
  return mergeLook(look, edit)
}

export function building(b: SurveyBuilding, edit: BuildingEdit | undefined, site: Site, out: Out) {
  const r = random(b.id),
    { fine, m, panes, hit } = out,
    base = b.z / 100,
    look = lookOf(b, edit, site, r),
    taken = (x: number, y: number, z: number) => site.taken(x, y, z, b.id)
  // neighbours were painted in different years
  const wear = look.wear ?? random(`${b.parent ?? b.id} wear`).range(0.45, 1.45)
  m.wear = wear
  if (b.cls === 51009 || b.t?.building === 'roof') return canopy(b, look, site, out)

  // ---- walls as flat sheets
  const walls: Wall[] = [],
    slivers: V3[][] = [],
    spots = Object.keys(edit?.sides ?? {})
      .filter(k => k.includes(','))
      .map(k => ({ k, p: k.split(',').map(Number), hit: false }))
  for (const raw of b.walls) {
    const thin = sliver(raw)
    if (thin) slivers.push(thin)
    const p = thin ? [] : v3(raw)
    if (p.length < 3) continue
    const nn = normalOf(p)
    if (Math.abs(nn[2]) > 0.3) {
      m.solid = false
      m.face(p, look.wall)
      continue
    }
    const n = unit([nn[0], nn[1], 0]),
      t: V3 = [-n[1], n[0], 0],
      s = p.map(q => dot(q, t)),
      u0 = Math.min(...s),
      L = Math.max(...s) - u0,
      k = s.indexOf(u0)
    const f = new Face([p[k][0], p[k][1], base], n, t),
      poly = p.map((q, i): V2 => [s[i] - u0, q[2] - base])
    // a wall that is not quite flat in the survey misses its corner once it is; a strip leads there
    for (const e of [0, L]) {
      const l = p.filter((_, i) => Math.abs(poly[i][0] - e) < 0.02).sort((q, o) => q[2] - o[2]),
        [q, o] = [l[0], l[l.length - 1]],
        [d, c] = [ahead(f, q), ahead(f, o)],
        flat = (v: V3): V3 => f.at(e, v[2] - base)
      if (Math.max(Math.abs(d), Math.abs(c)) < 0.006 || d * c < 0 || o[2] - q[2] < 0.5) continue
      slivers.push(e ? [flat(q), q, o, flat(o)] : [q, flat(q), flat(o), o])
    }
    const topAt = (u: number) => Math.max(...poly.filter(q => Math.abs(q[0] - u) < 0.05).map(q => q[1])),
      top: [number, number] = [topAt(0), topAt(L)],
      mid = Math.min(...top)
    let open = 0
    const N = 5
    for (let i = 0; i < N; i++) {
      const q = f.at((L * (i + 0.5)) / N, mid * 0.55, 0.45)
      if (!taken(q[0], q[1], q[2])) open += 1 / N
    }
    const c = f.at(L / 2, 0, 1.5),
      st = site.street(c[0], c[1]),
      c0 = f.at(L / 2, 0, -3),
      st0 = site.street(c0[0], c0[1]),
      dir = SIDES[Math.round(compass(n) / 45) % 8],
      spot = spots.find(q => {
        const x = q.p[0] - f.o[0],
          y = q.p[1] - f.o[1],
          u = x * t[0] + y * t[1]
        return Math.abs(x * n[0] + y * n[1]) < 0.8 && u > -0.2 && u < L + 0.2
      }),
      side = edit?.sides?.[spot?.k ?? dir]
    if (spot) spot.hit = true
    walls.push({
      f,
      L,
      poly,
      top,
      mid,
      open,
      look: mergeLook(look, side),
      side,
      street:
        open > 0.4 && L > 2.4 && st
          ? st.d + (st0 && st0.d < st.d ? 60 : 0) - (b.t?.['addr:street'] && st.name === b.t['addr:street'] ? 12 : 0)
          : 1e9,
    })
  }
  for (const q of spots) if (!q.hit) out.notes.push(`building ${b.id}: no wall runs through the point "${q.k}" of its sides`)
  const fronts = streetFronts()
  const bump = (l: Wall[]) => {
    for (const w of l) {
      hit.solid = true
      hit.face(
        w.poly.map(q => w.f.at(q[0], q[1])),
        'plain',
      )
    }
  }
  if (!fronts.length) bump(walls)
  if (look.glazed) {
    if (fine)
      for (const w of walls)
        for (const [u0, u1, v] of footOf(w)) m.face([w.f.at(u0, v), w.f.at(u1, v), w.f.at(u1, 0), w.f.at(u0, 0)], look.base ?? look.wall)
    glasshouse(b, walls, look, site, out)
    return
  }

  // ---- storeys
  const outer = walls.filter(w => w.open > 0.3 && w.L > 1),
    pool = outer.length ? outer : walls,
    levels: number[] = [],
    heights: number[] = []
  const median = (l: { v: number; w: number }[]) => {
    l.sort((p, q) => p.v - q.v)
    const h = l.reduce((s, q) => s + q.w, 0) / 2
    let k = 0
    for (const q of l) if ((k += q.w) >= h) return q.v
    return l[0]?.v ?? 0
  }
  const street = Math.max(
      0,
      median(
        pool.map(w => {
          const q = w.f.at(w.L / 2, 0, 0.6)
          return { v: site.ground(q[0], q[1]) - base, w: w.L }
        }),
      ),
    ),
    eave = median(pool.filter(w => w.mid > street + 1.6).map(w => ({ v: w.mid, w: w.L }))) || b.h / 100
  // storeys are stretched to end at the eaves. A front with a gable has no eaves: there a "storey" from the recipe is exact and
  // counts from the pavement before it, so that the windows of two houses under one gable can stand in line
  const pavement = (w: Wall) => {
      const q = w.f.at(w.L / 2, 0, 0.6)
      return site.ground(q[0], q[1]) - base
    },
    exact = edit?.storey === undefined ? undefined : fronts.find(w => w.look.gable && w.look.gable !== 'none')
  const floor0 = (exact ? pavement(exact) : street) + (eave - street < 3.4 ? Math.min(look.lift, 0.12) : look.lift),
    H = eave - floor0,
    tag = Math.round(+(b.t?.['building:levels'] ?? 0)),
    can = (n: number) => n > 0 && (n === 1 ? H < 5.2 : (H - look.ground * 0.95) / (n - 1) > 2.35 && (H - look.ground) / (n - 1) < 4.7)
  const floors =
    look.floors ??
    (can(tag) ? tag : H < look.ground + look.storey * 0.62 ? 1 : 1 + Math.max(1, Math.round((H - look.ground) / look.storey)))
  {
    const k = exact ? 1 : H / (look.ground + (floors - 1) * look.storey),
      // arcades of one row are about equally high, so there only the storeys above take up the difference
      low = !exact && fronts.some(w => w.look.arcade) && floors > 1 ? look.ground * Math.max(0.94, Math.min(1.04, k)) : look.ground * k,
      up = low === look.ground * k ? k : (H - low) / ((floors - 1) * look.storey)
    let z = floor0
    for (let i = 0; i < floors + 4; i++) {
      const h = i >= floors ? Math.min(2.8, look.storey * k) : i ? look.storey * up : low
      levels.push(z)
      heights.push(h)
      z += h
    }
  }
  const backs = fronts.length ? openFronts() : [],
    every = backs.length ? [...walls, ...backs] : walls

  // ---- openings
  const holes = new Map<Wall, Hole[]>(),
    // a copy: the game builds a block twice from the same recipe, far and near
    names = [...(edit?.shop ?? [])],
    /** Shop names that also hang on boards across an arcade. */ boards: { text: string; fg: string; bg: string }[] = [],
    shops = new Map<Wall, { u: number; kind: string }[]>()
  for (const [kind, x, y] of b.shops ?? []) {
    let best: Wall | null = null,
      bd = 9,
      bu = 0
    for (const w of outer) {
      const q = w.f.uv([x / 100, y / 100, base]),
        u = Math.max(0.5, Math.min(w.L - 0.5, q[0])),
        p = w.f.at(u, 0),
        d = Math.hypot(p[0] - x / 100, p[1] - y / 100) + Math.min(6, Math.max(0, w.street) * 0.25)
      if (w.L > 2.6 && d < bd) {
        best = w
        bd = d
        bu = u
      }
    }
    if (best && !backs.length) {
      const l = shops.get(best) ?? []
      l.push({ u: bu, kind })
      shops.set(best, l)
    }
  }
  let front = outer.reduce<Wall | null>((a, w) => (w.street < (a?.street ?? 1e8) ? w : a), null)
  if (backs.length) {
    front = front?.behind ?? front
    shopsInside()
  }
  const fits = (w: Wall, u0: number, v0: number, u1: number, v1: number) =>
    inPoly(u0 - 0.14, Math.max(v0, 0.05), w.poly) &&
    inPoly(u1 + 0.14, Math.max(v0, 0.05), w.poly) &&
    inPoly(u0 - 0.2, v1 + 0.22, w.poly) &&
    inPoly(u1 + 0.2, v1 + 0.22, w.poly)
  const free = (w: Wall, u: number, v: number) => {
    const q = w.f.at(u, v, 0.5)
    return !taken(q[0], q[1], q[2])
  }
  for (const w of every) {
    const list: Hole[] = []
    holes.set(w, list)
    if (w.open < 0.15 || w.L < 1.3) continue
    const l = w.look,
      put = (u: number, v0: number, ww: WindowLook, level: number, kind: Hole['kind'] = 'win', door?: Look['door']) => {
        const u0 = u - ww.w / 2,
          u1 = u + ww.w / 2,
          v1 = v0 + ww.h
        if (!fits(w, u0, v0, u1, v1) || !free(w, u, (v0 + v1) / 2)) return false
        if (list.some(q => q.u0 < u1 + 0.12 && q.u1 > u0 - 0.12 && q.v0 < v1 + 0.1 && q.v1 > v0 - 0.1)) return false
        list.push({ ring: opening(u0, v0, u1, v1, ww.arch), u0, v0, u1, v1, kind, w: ww, door, level })
        return true
      }
    const gate = (u: number, kind: Look['door'], W?: number, HH?: number) => {
      const q = w.f.at(u, 0, 0.4),
        g = site.ground(q[0], q[1]) - base + 0.03,
        room = levels[0] + heights[0] - g
      const [dw, dh] =
        kind === 'garage'
          ? [2.45, 2.1]
          : kind === 'gate'
            ? [3.4, 3.2]
            : kind === 'grand'
              ? [1.9, 3.2]
              : kind === 'glass'
                ? [1.9, 2.5]
                : [1.15, 2.35]
      const win: WindowLook = {
        ...l.win,
        w: Math.min(W ?? dw, w.L - 0.5),
        h: Math.min(HH ?? dh, room - 0.35),
        arch: kind === 'grand' ? 0.5 : 0,
        room: 'hall',
        sashes: 2,
        transom: 0,
        bars: [1, 1],
      }
      return win.h > 1.7 && put(u, g, win, 0, 'door', kind)
    }
    const lost = (what: string, k: number, of: number) => {
      if (k)
        out.notes.push(
          `building ${b.id}, the ${w.L.toFixed(1)} m wall from ${w.f.o[0].toFixed(1)},${w.f.o[1].toFixed(1)} looking ${SIDES[Math.round(compass(w.f.n) / 45) % 8]}, has no room for: ${k} of ${of} ${what}`,
        )
    }
    for (const d of w.side?.doors ?? []) if (!gate(d.at, d.kind ?? l.door, d.w, d.h)) lost(`doors at ${d.at} m`, 1, 1)
    const sh = shops.get(w)?.sort((a, c) => a.u - c.u)
    if (sh) shopfront(w, sh, put)
    if (w.side?.rows) {
      for (const q of w.side.rows) {
        const ww = { ...l.win, ...q },
          at =
            q.at ??
            Array.from({ length: q.n ?? 1 }, (_, i) => {
              const a = q.from ?? l.edge,
                e = q.to ?? w.L - l.edge
              return a + ((e - a) * (i + 0.5)) / (q.n ?? 1)
            })
        lost(`openings at z ${q.z}`, at.filter(u => !put(u, levels[0] + q.z, ww, 1)).length, at.length)
      }
      continue
    }
    const span = w.L - 2 * l.edge,
      axes: number[] = []
    if (span > l.win.w) {
      const n = Math.max(1, Math.floor((span - l.win.w) / l.bay + 1.12)),
        step = n > 1 ? Math.min(l.bay * 1.4, (span - l.win.w) / (n - 1)) : 0
      for (let i = 0; i < n; i++) axes.push(w.L / 2 + (i - (n - 1) / 2) * step)
    } else if (w.L > l.win.w + 0.7) axes.push(w.L / 2)
    if (w === front && !w.side?.doors && l.door !== 'none' && !sh) {
      const long =
        w.L > 14 ? axes[Math.floor(axes.length / 2)] : l.door === 'garage' ? w.L / 2 : r.chance(0.5) ? axes[0] : axes[axes.length - 1]
      if (l.door === 'garage') {
        const n = Math.max(1, Math.floor((w.L - 0.4) / 2.9))
        for (let i = 0; i < n; i++) gate((w.L * (i + 0.5)) / n, 'garage')
      } else for (const u of [long ?? w.L / 2, w.L / 2, ...axes]) if (gate(u, l.door)) break
    }
    if (l.door === 'garage') continue
    const quiet = r() * 0.9
    levels.forEach((z, k) => {
      if (k === 0 && sh) return
      const ww: WindowLook = { ...l.win, ...(k === 0 ? l.winGround : k === floors - 1 ? l.winTop : {}) },
        h = Math.min(ww.h, heights[k] - Math.min(ww.sill, heights[k] * 0.34) - 0.28),
        sill = Math.min(ww.sill, heights[k] * 0.34)
      if (h < 0.4) return
      for (const [i, u] of axes.entries()) {
        const gable = k >= floors,
          bal = l.balconies > 0 && k > 0 && !gable && w !== front && random(b.id + i)() < l.balconies
        if (gable && Math.abs(u - w.L / 2) > w.L * 0.33) continue
        if (w.street > 40 && w !== front && random(b.id + 'q' + i)() < quiet * 0.22) continue // back walls are never as regular
        if (bal && heights[k] > 2.4) put(u, z + 0.06, { ...ww, w: Math.min(1.9, l.bay - 0.6), h: heights[k] - 0.45, sill: 0.06 }, 100 + k)
        else put(u, z + sill, { ...ww, h }, k)
      }
      // the last window under a gable has the middle for itself
      if (w.gable && k >= floors && !list.some(q => q.level === k)) {
        const [u] = w.gable.line.reduce((a, q) => (q[1] > a[1] ? q : a)),
          c = Math.abs(u - w.L / 2) < w.L * 0.2 ? w.L / 2 : u
        put(c, z + 0.45, { ...ww, w: Math.min(ww.w, 0.85), h: Math.min(ww.h, 1.3) }, k)
      }
    })
  }

  // ---- shopfronts: glass between piers, a door, a fascia with an invented name
  function shopfront(
    w: Wall,
    l: { u: number; kind: string }[],
    put: (u: number, v0: number, ww: WindowLook, level: number, kind?: Hole['kind'], door?: Look['door']) => boolean,
  ) {
    l.forEach((s, i) => {
      let a = i ? (l[i - 1].u + s.u) / 2 : 0,
        e = i + 1 < l.length ? (s.u + l[i + 1].u) / 2 : w.L
      if (e - a > 11 && w.lid === undefined) {
        a = Math.max(a, s.u - 5)
        e = Math.min(e, a + 10)
      }
      const q = w.f.at(s.u, 0, 0.4),
        g = site.ground(q[0], q[1]) - base,
        top = Math.min(g + 2.95, levels[0] + heights[0] - 0.75, (w.lid ?? 1e9) - 0.64),
        n = Math.max(1, Math.round((e - a - 0.5) / 2.5)),
        step = (e - a - 0.3) / n,
        dark = r.pick(['#2f3336', '#3b3a38', '#50371f', '#e4e2dc', '#27423a', '#4a2326'])
      if (top - g < 2) return
      const door = Math.max(0, Math.min(n - 1, Math.floor((s.u - a - 0.15) / step)))
      for (let k = 0; k < n; k++) {
        const c = a + 0.15 + step * (k + 0.5),
          isDoor = k === door,
          W = Math.max(0.9, step - 0.32),
          look: WindowLook = {
            w: W,
            h: isDoor ? top - g - 0.04 : top - g - 0.42,
            sill: 0,
            sashes: isDoor && W > 1.5 ? 2 : 1,
            transom: isDoor ? 0.78 : r.chance(0.4) ? 0.8 : 0,
            bars: [1, 1],
            frame: dark,
            fw: 0.06,
            deep: isDoor ? 0.3 : 0.1,
            arch: 0,
            room: 'shop',
          }
        put(c, isDoor ? g + 0.04 : g + 0.42, look, 0)
      }
      const name = names.shift()?.name ?? nameFor(s.kind, r),
        mid = (a + e) / 2,
        W = Math.min(e - a - 0.5, Math.max(1.6, name.length * 0.24)),
        at = w.f.at(mid, top + 0.36, 0.085)
      if (free(w, mid, top + 0.3)) {
        if (fine) {
          m.solid = false
          w.f.block(m, a + 0.15, top + 0.1, e - 0.15, top + 0.62, 0, 0.07, { mat: 'paint', tint: dark })
        }
        out.signs.push({
          text: name,
          at,
          bearing: compass(w.f.n),
          w: W,
          h: 0.4,
          kind: 'shop',
          fg: dark === '#e4e2dc' ? '#2b2b2b' : '#f3efe4',
          bg: dark,
        })
        if (w.lid !== undefined) boards.push({ text: name, fg: dark === '#e4e2dc' ? '#2b2b2b' : '#f3efe4', bg: dark })
        else if (fine && r.chance(0.3)) {
          // awning
          const c = r.pick(['#8c2f2b', '#2f5a48', '#d9cfb8', '#3b4f73', '#c08a2f']),
            v = top + 0.08,
            A = a + 0.25,
            E = e - 0.25
          m.paint({ mat: 'plain', tint: c })
          m.face([w.f.at(A, v - 0.55, 1.25), w.f.at(E, v - 0.55, 1.25), w.f.at(E, v, 0.08), w.f.at(A, v, 0.08)])
          m.face([w.f.at(A, v, 0.08), w.f.at(E, v, 0.08), w.f.at(E, v - 0.55, 1.25), w.f.at(A, v - 0.55, 1.25)])
          m.face([w.f.at(A, v - 0.78, 1.25), w.f.at(E, v - 0.78, 1.25), w.f.at(E, v - 0.55, 1.25), w.f.at(A, v - 0.55, 1.25)])
          m.face([w.f.at(A, v - 0.55, 1.25), w.f.at(E, v - 0.55, 1.25), w.f.at(E, v - 0.78, 1.25), w.f.at(A, v - 0.78, 1.25)])
        }
      }
    })
  }

  // ---- walls with their holes, and everything in and around the openings
  m.solid = false
  for (const w of every) {
    const l = w.look,
      list = holes.get(w)!,
      to = (q: V2) => w.f.at(q[0], q[1])
    m.wear = l.wear ?? wear
    if (!fine) {
      m.face(w.poly.map(to), l.wall)
      for (const h of list) {
        panes.add(
          w.f,
          h.u0,
          h.v0,
          h.u1,
          h.v1,
          0.03,
          h.kind === 'door' ? { ...h.w, frame: '#5a4a3c', fw: 0.3, arch: 0 } : { ...h.w, fw: h.w.fw * 1.3 },
          r(),
          h.level,
        )
      }
      continue
    }
    const foot = footOf(w, list)
    m.face(
      reaching(w.poly, foot).map(to),
      l.wall,
      list.map(h => h.ring.map(to)),
    )
    for (const h of list) {
      const deep = h.kind === 'door' ? 0.22 : h.w.deep,
        k = h.ring.length
      m.paint(l.surround === 'none' || l.surround === 'sill' ? l.wall : l.trim)
      // the sill is drawn below; a shop window has none, and in a passage one stands close enough to look in under the glass
      for (let i = h.kind === 'win' && l.surround !== 'none' && w.lid === undefined ? 1 : 0; i < k; i++) {
        const a = h.ring[i],
          c = h.ring[(i + 1) % k]
        m.face([w.f.at(a[0], a[1], 0), w.f.at(c[0], c[1], 0), w.f.at(c[0], c[1], -deep), w.f.at(a[0], a[1], -deep)])
      }
      if (h.kind === 'door') {
        doorLeaf(w.f, h, l, deep)
        continue
      }
      const curtain = r()
      panes.add(w.f, h.u0, h.v0, h.u1, h.v1, -deep, { ...h.w }, curtain, h.level % 100)
      if (h.w.room === 'shop') continue
      if (l.surround !== 'none') w.f.block(m, h.u0 - 0.05, h.v0 - 0.07, h.u1 + 0.05, h.v0, -deep, 0.06, l.trim)
      if (l.surround === 'frame' || l.surround === 'keystone') {
        const e = 0.13,
          d = 0.035,
          top = h.v1 - h.w.arch
        m.paint(l.trim)
        w.f.block(m, h.u0 - e, h.v0, h.u0, top, 0, d)
        w.f.block(m, h.u1, h.v0, h.u1 + e, top, 0, d)
        archBand(w.f, h, e * 1.15, d)
        if (l.surround === 'keystone') w.f.block(m, (h.u0 + h.u1) / 2 - 0.1, h.v1 - 0.02, (h.u0 + h.u1) / 2 + 0.1, h.v1 + 0.26, 0, 0.08)
      } else if (l.surround === 'lintel') w.f.block(m, h.u0 - 0.12, h.v1, h.u1 + 0.12, h.v1 + 0.2, 0, 0.02, l.trim)
      else if (l.surround === 'arch') {
        m.paint(l.trim)
        archBand(w.f, h, 0.2, 0.03)
      }
      if (h.level >= 100) balcony(w.f, h, l)
      if (l.shutters && h.level < 100)
        for (const s of [-1, 1]) {
          const c = s < 0 ? h.u0 - h.w.w * 0.28 : h.u1 + h.w.w * 0.28
          w.f.block(m, c - h.w.w * 0.24, h.v0, c + h.w.w * 0.24, h.v1, 0.01, 0.05, { mat: 'paint', tint: l.shutters })
        }
    }
    // plinth, bands, pilasters
    // a wall that starts higher up, above a lower part of the house, has none
    if (l.base && l.baseH > 0.05 && !w.passage && Math.min(...w.poly.map(q => q[1])) < street + l.baseH) {
      let u = 0
      m.paint(l.base)
      const v = street + l.baseH,
        gap = w.notch && { u0: w.notch[0], u1: w.notch[1], v0: 0, v1: w.notch[2], kind: 'door' as const }
      for (const h of [...list, ...(gap ? [gap] : [])].filter(h => h.v0 < v - 0.05).sort((a, c) => a.u0 - c.u0)) {
        if (h.u0 > u + 0.05) w.f.block(m, u, 0, h.u0, v, 0, 0.035)
        if (h.kind === 'win' && h.u0 > u - 0.05) {
          if (h.v0 > 0.1) w.f.block(m, h.u0, 0, h.u1, h.v0 - 0.02, 0, 0.035)
          if (h.v1 < v - 0.1) w.f.block(m, h.u0, h.v1 + 0.02, h.u1, v, 0, 0.035)
        }
        u = Math.max(u, h.u1)
      }
      if (w.L > u + 0.05 && v < w.mid) w.f.block(m, u, 0, w.L, v, 0, 0.035)
      // and below, where the wall goes on down
      const doors = list.filter(h => h.v0 < 0).sort((a, c) => a.u0 - c.u0)
      for (const [from, to, low] of foot) {
        let u = from
        for (const h of doors) {
          if (h.u1 <= u || h.u0 >= to) continue
          if (h.u0 > u) w.f.block(m, u, low, h.u0, 0, 0, 0.035)
          u = h.u1
        }
        if (to > u) w.f.block(m, u, low, to, 0, 0, 0.035)
      }
    }
    if (l.bands)
      for (let k = 1; k < floors; k++)
        if (levels[k] < w.mid - 0.3 && w.lid === undefined) w.f.block(m, 0, levels[k] - 0.28, w.L, levels[k] + 0.06, 0, 0.025, l.trim)
    if (l.pilasters && w.L > 6 && w.lid === undefined) {
      const n = Math.max(1, Math.round(w.L / l.pilasters))
      for (let i = 0; i <= n; i++) {
        const u = Math.max(0.35, Math.min(w.L - 0.35, (w.L * i) / n))
        if (!list.some(h => h.u0 < u + 0.3 && h.u1 > u - 0.3))
          w.f.block(m, u - 0.28, w.passage ? levels[1] : street, u + 0.28, w.mid - 0.3, 0, 0.1, l.trim)
      }
    }
  }

  /** The survey ends every wall at one height. Where the ground before it lies lower, on a bank or a slope, the wall goes on down into it, or one could
   *  look in under the house. So it does around a door that starts lower. From, to, and how deep. */
  function footOf(w: Wall, list: Hole[] = []): Foot[] {
    // the survey lists bridges as buildings too, and those are open below
    if (b.cls === 53001 || w.passage || Math.min(...w.poly.map(q => q[1])) > 0.05) return []
    const l: Foot[] = list.filter(h => h.v0 < 0.02).map(h => [Math.max(0, h.u0 - 0.1), Math.min(w.L, h.u1 + 0.1), h.v0 - 0.3])
    if (w.open > 0 && w.lid === undefined && !fronts.includes(w)) {
      const n = Math.max(1, Math.ceil(w.L)),
        ground = Array.from({ length: n }, (_, i) =>
          Math.min(
            ...[0.05, 0.4].map(d => {
              const [x, y] = w.f.at((w.L * (i + 0.5)) / n, 0, d)
              // nobody here knows how the ground goes on in the next block
              return site.ground(x, y) - base - (Math.min(x, y) < 0 || Math.max(x, y) > 250 ? 1 : 0)
            }),
          ),
        ),
        // what stands more than a storey above the ground hangs there for a reason
        lower = (i: number) => ground[i] < 0 && ground[i] > -3.5
      for (let i = 0; i < n; i++) {
        if (!lower(i)) continue
        const from = i
        while (i + 1 < n && lower(i + 1)) i++
        // the ground is drawn in flat triangles and may be a little lower than it says
        l.push([(w.L * from) / n, (w.L * (i + 1)) / n, Math.min(...ground.slice(from, i + 1)) - 0.35])
      }
    }
    // side by side, each as deep as the deepest there; where a passage goes through, there is none
    const [n0, n1] = w.notch ?? [0, 0],
      at = [...new Set([n0, n1, ...l.flatMap(q => [q[0], q[1]])])].sort((a, c) => a - c),
      feet: Foot[] = []
    for (let i = 0; i + 1 < at.length; i++) {
      const [u0, u1] = [at[i], at[i + 1]],
        u = (u0 + u1) / 2,
        v = Math.min(0, ...l.filter(q => q[0] < u && q[1] > u).map(q => q[2])),
        last = feet[feet.length - 1]
      if (v === 0 || u1 - u0 < 1e-3 || (u > n0 && u < n1)) continue
      if (last && last[1] === u0 && last[2] === v) last[1] = u1
      else feet.push([u0, u1, v])
    }
    for (const [u0, u1, v] of feet) hit.face([w.f.at(u0, v), w.f.at(u1, v), w.f.at(u1, 0), w.f.at(u0, 0)], 'plain')
    return feet
  }

  function archBand(f: Face, h: Hole, e: number, d: number) {
    // band over the opening, following its arch
    const top = h.ring.slice(1),
      n = top.length
    if (h.w.arch < 0.02) return f.block(m, h.u0 - e, h.v1, h.u1 + e, h.v1 + e, 0, d)
    const c: V2 = [(h.u0 + h.u1) / 2, h.v1 - h.w.arch],
      o = top.map((q): V2 => {
        const x = q[0] - c[0],
          y = q[1] - c[1] + 0.35,
          l = Math.hypot(x, y)
        return [q[0] + (x / l) * e, q[1] + (y / l) * e]
      })
    for (let i = 0; i + 1 < n; i++) {
      const [a, b2, p, q] = [top[i], top[i + 1], o[i + 1], o[i]]
      if (a[1] < h.v1 - h.w.arch - 0.01 && b2[1] < h.v1 - h.w.arch - 0.01) continue
      m.face([f.at(a[0], a[1], d), f.at(q[0], q[1], d), f.at(p[0], p[1], d), f.at(b2[0], b2[1], d)])
      m.face([f.at(q[0], q[1], 0), f.at(p[0], p[1], 0), f.at(p[0], p[1], d), f.at(q[0], q[1], d)])
    }
  }
  function doorLeaf(f: Face, h: Hole, l: Look, deep: number) {
    const { u0, u1, v0, v1 } = h,
      W = u1 - u0,
      HH = v1 - v0,
      kind = h.door!,
      p = l.doorPaint,
      g = (a: number, c: number, e: number, q: number, sash = 1) =>
        panes.add(
          f,
          a,
          c,
          e,
          q,
          -deep + 0.012,
          {
            ...h.w,
            w: e - a,
            h: q - c,
            sashes: sash,
            arch: 0,
            fw: 0.05,
            frame: typeof p === 'object' && typeof p.tint === 'string' ? p.tint : '#444444',
            room: 'hall',
          },
          r(),
        )
    if (kind === 'glass')
      return void panes.add(
        f,
        u0,
        v0,
        u1,
        v1,
        -deep,
        {
          ...h.w,
          sashes: 2,
          transom: 0.84,
          fw: 0.07,
          frame: typeof p === 'object' && typeof p.tint === 'string' ? p.tint : '#444444',
          room: 'hall',
        },
        r(),
      )
    m.face(
      [f.at(u0, v0, -deep), f.at(u1, v0, -deep), f.at(u1, v1, -deep), f.at(u0, v1, -deep)],
      typeof p === 'object' ? { ...p, k: 0.82 } : p,
    )
    if (kind === 'garage' || kind === 'gate') {
      const n = kind === 'garage' ? 4 : 5
      for (let i = 0; i < n; i++)
        f.block(m, u0 + 0.03, v0 + (HH * i) / n + 0.015, u1 - 0.03, v0 + (HH * (i + 1)) / n - 0.015, -deep, -deep + 0.03, p)
      return
    }
    const leaves = W > 1.45 ? 2 : 1,
      light = HH > 2.75 ? v0 + 2.25 : v1
    if (light < v1) g(u0 + 0.05, light + 0.05, u1 - 0.05, v1 - 0.06 - h.w.arch * 0.6, 2)
    for (let i = 0; i < leaves; i++) {
      const a = u0 + 0.05 + ((W - 0.1) * i) / leaves,
        e = a + (W - 0.1) / leaves - 0.012,
        hh = light - v0
      f.block(m, a, v0 + 0.02, e, light, -deep, -deep + 0.035, p)
      f.block(m, a + 0.11, v0 + 0.16, e - 0.11, v0 + hh * 0.36, -deep + 0.035, -deep + 0.055, p)
      if (r.chance(0.65)) g(a + 0.13, v0 + hh * 0.43, e - 0.13, light - 0.14)
      else f.block(m, a + 0.11, v0 + hh * 0.43, e - 0.11, light - 0.13, -deep + 0.035, -deep + 0.055, p)
      const x = leaves === 2 ? (i ? a + 0.06 : e - 0.06) : e - 0.08
      f.block(m, x - 0.012, v0 + 1, x + 0.012, v0 + 1.16, -deep + 0.035, -deep + 0.085, { mat: 'metal', tint: '#b9b5a8' })
    }
    const q = f.at((u0 + u1) / 2, 0, 0.3)
    box(m, [q[0], q[1], base + v0 - 0.16], W + 0.5, 0.55, 0.15, Math.atan2(f.t[1], f.t[0]), { mat: 'stone', tint: '#a39c8d' })
  }
  function balcony(f: Face, h: Hole, l: Look) {
    const a = h.u0 - 0.5,
      e = h.u1 + 0.5,
      v = h.v0 - 0.06,
      D = 1.25,
      steel: Paint = { mat: 'metal', tint: '#6b7176' }
    f.block(m, a, v - 0.16, e, v, 0, D, { mat: 'concrete', tint: '#b5b1a7' })
    const panel: Paint = { mat: 'paint', tint: typeof l.wall === 'object' && l.wall.tint ? shade(l.wall.tint, 0.86) : '#a7a39a' }
    f.block(m, a, v + 0.1, e, v + 0.98, D - 0.05, D - 0.02, panel)
    for (const u of [a, e - 0.03]) f.block(m, u, v + 0.1, u + 0.03, v + 0.98, 0.02, D - 0.02, panel)
    f.block(m, a - 0.02, v + 0.98, e + 0.02, v + 1.03, D - 0.07, D, steel)
  }

  for (const l of slivers) {
    const u = (w: Wall) => w.f.uv(l[0])[0],
      // the sheet of a front already covers what lies between its pieces, and a passage stays open
      covered = fronts.some(w => Math.abs(ahead(w.f, l[0])) < BENT && u(w) > 0.02 && u(w) < w.L - 0.02),
      over = fronts.filter(w => w.passage && -ahead(w.f, l[0]) < w.passage.D && u(w) > -BENT && u(w) < w.L + BENT),
      low = base + Math.max(-1e3, ...over.map(w => w.passage!.top)),
      next = walls.find(w => [0, w.L].some(e => Math.hypot(w.f.at(e, 0)[0] - l[0][0], w.f.at(e, 0)[1] - l[0][1]) < 0.03))
    if (!covered && l.some(q => q[2] > low))
      m.face(
        l.map((q): V3 => [q[0], q[1], Math.max(q[2], low)]),
        (next?.look ?? look).wall,
      )
  }

  // ---- where rain runs down and dirt gathers
  m.wear = wear
  // no water runs down an open arch or the mouth of a passage, and nothing gathers at its foot
  const air = (w: Wall) => [
    ...(w.passage?.open ?? []).map(([u0, u1]) => ({ u0, u1, v0: -9, v1: w.passage!.crown })),
    ...(w.notch ? [{ u0: w.notch[0], u1: w.notch[1], v0: -9, v1: w.notch[2] }] : []),
  ]
  const drip = (w: Wall, v: number, len: number, strength: number) =>
    under(w.L, v, len, [...holes.get(w)!, ...air(w)], (a, b2, c, d) =>
      out.stains.on(w.f, 'ledge', a, b2, c, d, strength * (w.look.wear ?? wear)),
    )
  if (fine) {
    const q = random(b.id + ' stains')
    for (const w of walls) {
      const l = w.look,
        list = holes.get(w)!,
        gaps = air(w)
      if (l.surround !== 'none')
        for (const h of list) {
          if (h.kind === 'door' || h.w.room === 'shop' || h.level >= 100) continue
          const floor = Math.max(
              street + (l.base ? l.baseH : 0.1),
              ...[...list, ...gaps].filter(o => o !== h && o.u1 > h.u0 - 0.13 && o.u0 < h.u1 + 0.13 && o.v0 < h.v0).map(o => o.v1 + 0.32),
            ),
            top = h.v0 - 0.07
          out.stains.on(
            w.f,
            'sill',
            h.u0 - 0.13,
            Math.max(floor, top - q.range(0.5, 1.3)),
            h.u1 + 0.13,
            top,
            q.range(0.55, 1) * (l.wear ?? wear),
          )
        }
      if (w.open < 0.3) continue
      if (l.bands) for (let k = 1; k < floors; k++) if (levels[k] < w.mid - 0.3) drip(w, levels[k] - 0.28, 0.6, 0.5)
      if (Math.abs(w.top[0] - w.top[1]) < 0.05 && w.mid > floor0 + 2)
        drip(w, w.mid - { rich: 0.54, simple: 0.32, none: 0.02 }[look.cornice], look.cornice === 'none' ? 0.7 : 0.9, 0.55)
      // the strip of ground along the wall, from one opening to the next
      if (w.L <= 0.6 || Math.min(...w.poly.map(p => p[1])) >= street + 0.3) continue
      let from = 0
      for (const [a, e] of [...gaps.map(o => [o.u0, o.u1]).sort((p, o) => p[0] - o[0]), [w.L, w.L]]) {
        const u = from,
          len = a - u,
          n = Math.max(1, Math.ceil(len / 2.5)),
          mid = w.f.at(u + len / 2, 0, 0.4)
        from = Math.max(from, e)
        if (len < 0.2 || taken(mid[0], mid[1], site.ground(mid[0], mid[1]) + 0.5)) continue
        const foot = Array.from({ length: n + 1 }, (_, i): V2 => {
          const p = w.f.at(u + (len * i) / n, 0, 0.02)
          return [p[0], p[1]]
        })
        out.stains.strip('foot', foot, 0, 0.5, (x, y) => site.ground(x, y) + 0.012, 0.8, [false, false])
      }
    }
  }

  // ---- mouldings that run round corners
  if (fine) {
    const chain = (z: (w: Wall) => boolean) => {
      // joins walls end to start
      const l = walls.filter(w => w.open > 0.3 && z(w)),
        key = (p: V3) => `${Math.round(p[0] * 20)},${Math.round(p[1] * 20)}`,
        from = new Map(l.map(w => [key(w.f.at(0, 0)), w])),
        ends = new Set(l.map(w => key(w.f.at(w.L, 0)))),
        used = new Set<Wall>(),
        runs: { p: V2[]; closed: boolean }[] = []
      const go = (s: Wall) => {
        const p: V2[] = []
        let w: Wall | undefined = s,
          last = s
        while (w && !used.has(w)) {
          used.add(w)
          const a = w.f.at(0, 0)
          p.push([a[0], a[1]])
          last = w
          w = from.get(key(w.f.at(w.L, 0)))
        }
        const e = last.f.at(last.L, 0),
          closed = w === s
        if (!closed) p.push([e[0], e[1]])
        runs.push({ p, closed })
      }
      for (const w of l) if (!ends.has(key(w.f.at(0, 0)))) go(w)
      for (const w of l) if (!used.has(w)) go(w)
      return runs
    }
    if (look.course !== 'none')
      for (let k = 1; k < (look.course === 'all' ? floors : Math.min(2, floors)); k++) {
        for (const w of walls) if (w.open > 0.3 && w.mid > levels[k] + 0.6 && !w.side?.rows) drip(w, levels[k] - 0.22, 0.9, 0.6)
        for (const q of chain(w => w.mid > levels[k] + 0.6 && !w.side?.rows))
          sweep(
            m,
            q.p,
            [
              [0, -0.12],
              [0.05, -0.08],
              [0.05, 0.02],
              [0.09, 0.05],
              [0.09, 0.1],
              [0, 0.13],
            ],
            base + levels[k] - 0.1,
            look.trim,
            q.closed,
          )
      }
    if (look.cornice !== 'none') {
      const tops = new Set(walls.filter(w => w.open > 0.3 && Math.abs(w.top[0] - w.top[1]) < 0.05).map(w => Math.round(w.mid * 5)))
      for (const t of tops)
        for (const q of chain(w => Math.round(w.mid * 5) === t && Math.abs(w.top[0] - w.top[1]) < 0.05 && w.mid > floor0 + 2.4))
          sweep(
            m,
            q.p,
            look.cornice === 'rich'
              ? [
                  [0, -0.52],
                  [0.05, -0.48],
                  [0.05, -0.3],
                  [0.12, -0.24],
                  [0.2, -0.2],
                  [0.2, -0.12],
                  [0.3, -0.05],
                  [0.32, 0.02],
                  [0, 0.04],
                ]
              : [
                  [0, -0.3],
                  [0.08, -0.24],
                  [0.08, -0.12],
                  [0.18, -0.04],
                  [0.18, 0.02],
                  [0, 0.03],
                ],
            base + t / 5 - 0.02,
            look.trim,
            q.closed,
          )
    }
    if (look.quoins)
      for (const w of walls)
        if (w.open > 0.6 && w.L > 3)
          for (let v = w.passage ? levels[1] : street + look.baseH, i = 0; v + 0.32 < w.mid - 0.4; v += 0.36, i++) {
            const e = i % 2 ? 0.3 : 0.46
            w.f.block(m, 0, v, e, v + 0.33, 0, 0.03, look.trim)
            w.f.block(m, w.L - e, v, w.L, v + 0.33, 0, 0.03, look.trim)
          }
  }
  dressFronts()
  const nr = b.t?.['addr:housenumber'],
    door = front && holes.get(front)!.find(h => h.kind === 'door' || h.w.room === 'shop')
  if (nr && front && door) {
    const u = door.u1 + 0.32 < front.L ? door.u1 + 0.32 : door.u0 - 0.32
    out.signs.push({
      text: nr,
      at: front.f.at(u, door.v0 + 1.95, 0.03),
      bearing: compass(front.f.n),
      w: 0.2 + 0.05 * Math.max(0, nr.length - 2),
      h: 0.2,
      kind: 'number',
    })
  }

  const n = roofs(
    b,
    look,
    site,
    out,
    r,
    street,
    walls.filter(w => w.open > 0.3),
  )
  if (out.fine && !n && edit?.dormers && edit.dormers !== 'none')
    out.notes.push(`building ${b.id}: no room for dormers, the roof is too low or too flat`)

  /** Fronts with an arcade or a gable. What the survey cut into pieces becomes one wall, or no window would sit in its middle. */
  function streetFronts(): Wall[] {
    const shaped = (l?: { arcade?: unknown; gable?: string }) => !!l && (!!l.arcade || (!!l.gable && l.gable !== 'none')),
      wanted = Object.entries(edit?.sides ?? {}).filter(([, q]) => shaped(q)),
      // whoever asks for something and does not get it should read why
      lost = (l: { arcade?: unknown; gable?: string }, why: string) =>
        out.notes.push(`building ${b.id}: no ${!l.arcade ? 'gable' : shaped({ gable: l.gable }) ? 'arcade or gable' : 'arcade'}, ${why}`)
    if (look.glazed) {
      for (const l of [look, ...wanted.map(q => q[1])]) if (shaped(l)) lost(l, 'a glasshouse has none')
      return []
    }
    const seeds = walls.filter(w => shaped(w.side) && w.open > 0.3 && w.L > 0.8),
      why = new Map(
        wanted.map(([k, q]) => {
          const own = walls.filter(w => w.side === q)
          return [
            q,
            !own.length
              ? !k.includes(',') && `no wall of it looks ${k}` // a point that hits no wall has its own note
              : own.some(w => w.open > 0.3)
                ? `its side ${k} is under 2 m wide`
                : `its side ${k} leans on a neighbour`,
          ]
        }),
      ),
      l: Wall[] = []
    if (shaped(look)) {
      const w = walls.filter(w => w.open > 0.3 && w.L > 1).reduce<Wall | null>((a, w) => (w.street < (a?.street ?? 11) ? w : a), null),
        // a part of a house whose own front leans on another part stands in the second row; that one has the arcade
        second = walls.some(q => {
          const c = q.f.at(q.L / 2, 0, 1.5),
            st = q.open < 0.3 && q.L > 2 ? site.street(c[0], c[1]) : null
          return st && st.d - (st.name === b.t?.['addr:street'] ? 12 : 0) < (w?.street ?? 11) - 2
        })
      if (w && !second && shaped(w.look)) seeds.push(w)
      else if (!w && !second && !seeds.length && !b.parent)
        out.notes.push(
          `building ${b.id}: no wall looks at a street, so there is no place for its arcade or gable. Name the side: "sides": { "W": { "arcade": {} } }`,
        )
    }
    for (const s of seeds) {
      if (!walls.includes(s)) continue // already part of another front
      const pieces = frontOf(s, walls),
        { f, L, roof } = sheetOf(pieces)
      if (L < 2) {
        if (!s.side || !why.has(s.side)) lost(s.look, `its street front is only ${L.toFixed(1)} m wide`)
        continue
      }
      for (const q of pieces) if (q.side) why.delete(q.side)
      const w: Wall = {
        ...s,
        f,
        L,
        roof,
        poly: [[0, 0], [L, 0], ...[...roof].reverse()],
        top: [roof[0][1], roof[roof.length - 1][1]],
        mid: Math.min(roof[0][1], roof[roof.length - 1][1]),
        open: Math.max(...pieces.map(q => q.open)),
        street: Math.min(...pieces.map(q => q.street)),
      }
      // where one piece stands a little behind the next, the step between them would stick out of the sheet
      const step = (q: Wall) =>
        [0, q.L].every(e => {
          const p = q.f.at(e, 0),
            [u] = f.uv(p)
          return Math.abs(ahead(f, p)) < BENT && u > 0.02 && u < L - 0.02
        })
      walls.splice(walls.indexOf(s), 1, w)
      for (const q of [...walls]) if (q !== w && (pieces.includes(q) || (q.L < BENT && step(q)))) walls.splice(walls.indexOf(q), 1)
      l.push(w)
    }
    for (const [q, reason] of why) if (reason) lost(q, reason)
    return l
  }
  /** Works out passages and gables once the storeys are known, and returns the walls at the back of the passages. */
  function openFronts(): Wall[] {
    const l: Wall[] = []
    const dig = (w: Wall, a: Arcade): Passage | string => {
      const at = (u: number, d: number) => w.f.at(u, 0, -d),
        ground = (u: number, d: number) => {
          const q = at(u, d)
          return site.ground(q[0], q[1]) - base
        },
        inside = (u: number, d: number) => {
          const q = at(u, d),
            rings = b.foot.map(r => r.flatMap((_, i) => (i % 2 ? [] : [[r[i] / 100, r[i + 1] / 100] as V2])))
          return rings.filter(r => inPoly(q[0], q[1], r)).length % 2 === 1 && !across.some(o => near(o, q))
        },
        // a passage on the opposite side keeps its depth, and 1.6 m of house stay between the two
        across = fronts.filter(o => o.passage && dot(o.f.n, w.f.n) < -0.7),
        near = (o: Wall, q: V3) => {
          const [u] = o.f.uv(q),
            d = -ahead(o.f, q)
          return u > 0 && u < o.L && d > -0.1 && d < o.passage!.D + 1.6
        },
        // under a low roof the ceiling stays below its edge
        edge = Math.min(...w.roof!.map(q => q[1])) - 0.3
      if (edge < levels[1] - 0.2 && edge - ground(w.L / 2, 1) < 2.6)
        return `no room for an arcade, the edge of its roof is only ${(edge + 0.3 - ground(w.L / 2, 1)).toFixed(1)} m high`
      const p = passageOf(w, a, walls, Math.min(levels[1] - 0.2, edge), ground, inside)
      if (typeof p !== 'string')
        // between two parts of one house the survey has no wall, so their joint looks like a bevelled corner
        for (const k of [0, 1] as const) {
          const q = w.f.at(k ? w.L + 0.5 : -0.5, 0, -1)
          if (site.arcade?.(q[0], q[1], w.f.n, b.id)) p.shut[k] = false
        }
      return p
    }
    for (const w of fronts) {
      const p = w.look.arcade && dig(w, w.look.arcade)
      if (typeof p === 'string') out.notes.push(`building ${b.id}: ${p}`)
      else if (p) w.passage = p
      if (w.look.gable && w.look.gable !== 'none') {
        w.gable = gableOf(w.look, w.roof!, w.L, pavement(w), random((b.parent ?? b.id) + 'gable'), fine)
        const high = Math.max(...w.gable.line.map(q => q[1])) - pavement(w),
          want = w.look.gableH
        if (want !== undefined && high > want + 0.3)
          out.notes.push(`building ${b.id}: "gableH" ${want} is too low for the roof behind it, so the gable is ${high.toFixed(1)} m high`)
      }
      const line = w.gable?.line ?? w.roof!,
        v = w.passage?.top ?? 0
      w.poly = [[0, v], [w.L, v], ...[...line].reverse()]
    }
    // an arcade that goes round a corner of the house stays open there. In an inner corner the two do not meet
    const turns = () =>
      fronts.flatMap(a =>
        fronts
          .filter(c => {
            const p = a.f.at(a.L, 0),
              q = c.f.at(0, 0)
            return (
              a !== c &&
              a.passage &&
              c.passage &&
              Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.15 &&
              a.f.t[0] * c.f.t[1] - a.f.t[1] * c.f.t[0] > 0.03
            )
          })
          .map(c => ({ a, c, back: cornerOf({ ...a, D: a.passage!.D }, { ...c, D: c.passage!.D }) })),
      )
    const close = (w: Wall, why: string) => {
      const [x, y] = w.f.at(w.L / 2, 0)
      out.notes.push(`building ${b.id}: ${why}, so the side at ${x.toFixed(1)},${y.toFixed(1)} has none`)
      w.passage = undefined
      w.poly = [[0, 0], [w.L, 0], ...[...(w.gable?.line ?? w.roof!)].reverse()]
    }
    // behind a bevelled corner two passages may run into each other
    const meet = (a: Wall, c: Wall) => {
      const A = a.passage!,
        C = c.passage!
      for (let u = 0.2; u < a.L - 0.1; u += 0.3)
        for (let d = 0.2; d < A.D; d += 0.3) {
          const q = a.f.at(u, 0, -d),
            [v] = c.f.uv(q),
            e = -ahead(c.f, q)
          if (v > 0.1 && v < c.L - 0.1 && e > 0.1 && e < C.D - 0.1) return true
        }
      return false
    }
    for (;;) {
      const l = turns(),
        // round a slight bend two passages of different depth would never meet at the back: the deeper one gives way
        uneven = l.find(q => Math.min(...q.back) < 0.1 && Math.abs(q.a.passage!.D - q.c.passage!.D) > 0.02)
      if (uneven) {
        const [w, o] = uneven.a.passage!.D > uneven.c.passage!.D ? [uneven.a, uneven.c] : [uneven.c, uneven.a],
          p = dig(w, { ...w.look.arcade!, depth: o.passage!.D })
        if (typeof p === 'string') close(w, p)
        else w.passage = p
        continue
      }
      // where nothing would be left of the wall at its back, the shorter side goes without; both would cut through each other
      const left = (w: Wall) => w.L - l.reduce((v, q) => v + (q.a === w ? q.back[0] : 0) + (q.c === w ? q.back[1] : 0), 0),
        shorter = (q: Wall[]) => q.sort((a, c) => a.L - c.L)[0] as Wall | undefined,
        tight = shorter(l.flatMap(q => [q.a, q.c]).filter(w => left(w) <= 1.6)),
        dug = fronts.filter(w => w.passage),
        crossed = shorter(
          dug.filter(a => dug.some(c => a !== c && !l.some(q => [q.a, q.c].includes(a) && [q.a, q.c].includes(c)) && meet(a, c))),
        )
      if (tight) close(tight, 'too narrow for its arcade to turn the corner')
      else if (crossed) close(crossed, 'two of its arcades meet behind a bevelled corner')
      else {
        for (const q of l) [q.a.passage!.round[1], q.c.passage!.round[0]] = q.back
        break
      }
    }
    for (const w of fronts) {
      const p = w.passage
      if (!p) continue
      const { f, L } = backFace(w, p),
        low = Math.min(0, p.low)
      w.behind = {
        ...w,
        f,
        L,
        poly: [
          [0, low],
          [L, low],
          [L, p.top],
          [0, p.top],
        ],
        top: [p.top, p.top],
        mid: p.top,
        open: 1,
        side: w.side?.doors && { doors: w.side.doors },
        lid: p.lid,
        roof: undefined,
        passage: undefined,
        gable: undefined,
      }
      if (w.side?.doors) w.side = { ...w.side, doors: undefined }
      l.push(w.behind)
      if (!fine) continue
      const cut = walls.filter(q => {
        const n = q === w || q.passage ? undefined : notchOf(w, p, q)
        if (!n) return false
        q.notch = n
        q.poly = notched(q.poly, n)
        return true
      })
      lining(w, p, cut, m)
    }
    bump(walls)
    bump(l)
    return l
  }
  /** The shops of a house on an arcade open into the passage. An empty "shop" list means that there are none. */
  function shopsInside() {
    if (edit?.shop?.length === 0) return
    for (const [kind, x, y] of b.shops ?? []) {
      const near = backs
          .map(w => {
            const [u] = w.f.uv([x / 100, y / 100, base]),
              q = w.f.at(Math.max(0, Math.min(w.L, u)), 0)
            return { w, u, d: Math.hypot(q[0] - x / 100, q[1] - y / 100) }
          })
          .sort((a, c) => a.d - c.d)[0],
        l = shops.get(near.w) ?? []
      if (near.w.L < 2.6 * (l.length + 1)) continue
      l.push({ u: near.u, kind })
      shops.set(near.w, l)
    }
    for (const w of backs) {
      const l = shops.get(w)
      if (!l)
        shops.set(w, [
          { u: w.L * r.range(0.3, 0.7), kind: r.pick(['clothes', 'shoes', 'jewelry', 'books', 'deli', 'cafe', 'optician', 'gallery']) },
        ])
      // side by side along the passage, whatever the map says about their depth in the house
      else l.sort((a, c) => a.u - c.u).forEach((s, i) => (s.u = (w.L * (i + 0.5)) / l.length))
    }
  }
  function dressFronts() {
    const rr = random(b.id + 'front'),
      planes = b.roofs.map(q => v3(q[0])).filter(q => q.length > 2)
    for (const w of fronts) {
      const p = w.passage
      if (p) {
        buildArcade(w, p, w.look, out)
        if (fine) {
          if (rr.chance(0.6)) wallLamp(w, p, m)
          // golden letters over the arches, and only sometimes a board in the passage as well
          const v = (p.crown + levels[1] + 0.02) / 2,
            h = Math.min(0.36, levels[1] - 0.2 - p.crown - 0.24)
          const letters = boards.length > 0 && h > 0.2 && w.L > 4 && rr.chance(0.6)
          hangings(w, p, letters && rr.chance(0.6) ? [] : boards, out, rr)
          if (letters)
            out.signs.push({
              text: boards[0].text,
              at: w.f.at(w.L / 2, v, 0.03),
              bearing: compass(w.f.n),
              w: Math.min(w.L - 1, boards[0].text.length * h * 0.62),
              h,
              kind: 'letters',
              fg: rr.pick(['#a47c2a', '#5a4a33', '#3a3a3a', '#a47c2a']),
            })
        }
      }
      if (w.gable) {
        buildGable(w, w.gable, w.roof!, w.look, out, rr, p?.lean ?? leanOf(w, walls).lean, (u, d) => {
          const q = w.f.at(u, 0, -d)
          let z: number | undefined
          for (const g of planes) {
            const n = normalOf(g)
            if (
              Math.abs(n[2]) < 0.05 ||
              !inPoly(
                q[0],
                q[1],
                g.map((e): V2 => [e[0], e[1]]),
              )
            )
              continue
            z = Math.max(z ?? -1e9, g[0][2] - (n[0] * (q[0] - g[0][0]) + n[1] * (q[1] - g[0][1])) / n[2] - base)
          }
          return z
        })
        if (fine) dressGable(w, w.gable, w.look, levels, levels[floors], street, out, rr)
      }
    }
  }
}

// ---- roofs ------------------------------------------------------------------------------------------
type Plane = {
  ring: V3[]
  holes: V3[][]
  n: V3
  /** `back` is how far the roof ends behind the line of the survey where a gable stands in front of it. */
  edges: { kind: 'eave' | 'verge' | 'inner' | 'wall' | 'gable'; mate: number; back?: number }[]
}
/** The survey often cuts one slope into triangles. Joined again, it has room for dormers and skylights. */
function joined(l: Plane[]) {
  const same = (a: V3, c: V3) => Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1]) + Math.abs(a[2] - c[2]) < 0.005,
    turned = (r: V3[], k: number) => [...r.slice(k), ...r.slice(0, k)]
  const join = (p: Plane, q: Plane): Plane | undefined => {
    if (dot(p.n, q.n) < 0.9986) return
    for (let k = 0; k < p.ring.length; k++) {
      const a = p.ring[k],
        c = p.ring[(k + 1) % p.ring.length],
        h = q.ring.findIndex((v, i) => same(v, c) && same(q.ring[(i + 1) % q.ring.length], a))
      if (h < 0) continue
      const ring = [...turned(p.ring, (k + 1) % p.ring.length), ...turned(q.ring, (h + 1) % q.ring.length).slice(1, -1)]
      for (let i = 0; i < ring.length && ring.length > 3; i++)
        if (same(ring[(i + ring.length - 1) % ring.length], ring[(i + 1) % ring.length])) {
          const next = ring[(i + 1) % ring.length]
          ring.splice(i, 1)
          ring.splice(ring.indexOf(next), 1)
          i = -1
        } // there and back again
      if (ring.length < 3 || ring.some((v, i) => ring.some((w, j) => j > i && same(v, w)))) return
      const n = normalOf(ring)
      return dot(n, p.n) > 0.9986 && dot(n, q.n) > 0.9986 ? { ring, holes: [...p.holes, ...q.holes], n, edges: [] } : undefined
    }
  }
  for (let i = 0; i < l.length; i++)
    for (let j = i + 1; j < l.length; j++) {
      const p = join(l[i], l[j])
      if (p) {
        l[i] = p
        l.splice(j, 1)
        j = i
      }
    }
  return l
}
function planes(b: SurveyBuilding, taken: (x: number, y: number, z: number) => boolean): Plane[] {
  const l: Plane[] = joined(
    b.roofs
      .map(p => {
        let ring = v3(p[0]),
          n = ring.length > 2 ? normalOf(ring) : ([0, 0, 1] as V3)
        if (n[2] < 0) {
          ring = ring.reverse()
          n = [-n[0], -n[1], -n[2]]
        }
        return {
          ring,
          holes: p
            .slice(1)
            .map(v3)
            .filter(h => h.length > 2),
          n,
          edges: [],
        }
      })
      .filter(p => p.ring.length > 2),
  )
  const close = (p: V3, a: V3, c: V3) => {
    const d = add(c, a, -1),
      t = Math.max(0, Math.min(1, dot(add(p, a, -1), d) / (dot(d, d) || 1))),
      q = add(a, d, t)
    return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 0.06
  }
  l.forEach((p, i) => {
    const down = unit([p.n[0], p.n[1], 0]),
      flat = p.n[2] > 0.996
    p.edges = p.ring.map((a, k) => {
      const c = p.ring[(k + 1) % p.ring.length],
        mid: V3 = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2],
        len = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1,
        o: V2 = [(c[1] - a[1]) / len, -(c[0] - a[0]) / len]
      const mate = l.findIndex((q, j) => j !== i && q.ring.some((e, h) => close(mid, e, q.ring[(h + 1) % q.ring.length])))
      if (mate >= 0) return { kind: 'inner' as const, mate }
      if (taken(mid[0] + o[0] * 0.3, mid[1] + o[1] * 0.3, mid[2] - 0.1)) return { kind: 'wall' as const, mate: -1 }
      return {
        kind: !flat && Math.abs(c[2] - a[2]) < len * 0.06 && o[0] * down[0] + o[1] * down[1] > 0.5 ? ('eave' as const) : ('verge' as const),
        mate: -1,
      }
    })
  })
  return l
}
/** Pushes each edge of a roof plane outward in plan, staying in the plane. */
function grow(p: Plane, by: (k: number) => number): V3[] {
  const n = p.ring.length,
    out = p.ring.map((a, k) => {
      const c = p.ring[(k + 1) % n],
        l = Math.hypot(c[0] - a[0], c[1] - a[1])
      return l < 1e-4 ? null : ([(c[1] - a[1]) / l, -(c[0] - a[0]) / l] as V2)
    }),
    max = 3 * Math.max(...p.ring.map((_, k) => Math.abs(by(k))), 0.01)
  return p.ring.map((v, k) => {
    const j = (k + n - 1) % n,
      a = out[j] ?? out[k],
      c = out[k] ?? out[j]
    if (!a || !c) return v
    const da = by(j),
      dc = by(k),
      det = a[0] * c[1] - a[1] * c[0]
    let x = 0,
      y = 0
    if (Math.abs(det) < 0.05) {
      const d = Math.max(da, dc)
      x = c[0] * d
      y = c[1] * d
    } else {
      x = (da * c[1] - dc * a[1]) / det
      y = (a[0] * dc - c[0] * da) / det
    }
    const l = Math.hypot(x, y)
    if (l > max) {
      x *= max / l
      y *= max / l
    }
    return [v[0] + x, v[1] + y, v[2] - (p.n[0] * x + p.n[1] * y) / p.n[2]]
  })
}
/** Returns how many dormers found room. */
function roofs(b: SurveyBuilding, look: Look, site: Site, out: Out, r: Random, street: number, open: Wall[]) {
  const { fine, m, panes, hit } = out,
    taken = (x: number, y: number, z: number) => site.taken(x, y, z, b.id),
    l = planes(b, taken),
    steep = l.filter(p => p.n[2] < 0.985).length > 0,
    metal: Paint = { mat: 'metal', tint: look.gutter ?? '#7d8388' }
  const tile: Paint = look.roof,
    isFlatMat = typeof tile === 'object' && tile.mat === 'roof-flat',
    wood: Paint = { mat: 'plain', tint: '#d8d3c6' }
  // behind a gable the roof ends inside the wall, without eaves, gutter or verge
  const gabled = open.filter(w => w.gable),
    cut = (a: V3, c: V3) => {
      for (const w of gabled) {
        const out = [a, c].map(q => (q[0] - w.f.o[0]) * w.f.n[0] + (q[1] - w.f.o[1]) * w.f.n[1])
        if ([a, c].every((q, i) => Math.abs(out[i]) < BENT + 0.02 && w.f.uv(q)[0] > -0.2 && w.f.uv(q)[0] < w.L + 0.2))
          return 0.2 + Math.max(0, ...out)
      }
    }
  for (const p of gabled.length ? l : [])
    p.edges.forEach((e, k) => {
      const back = cut(p.ring[k], p.ring[(k + 1) % p.ring.length])
      if (back) p.edges[k] = { kind: 'gable', mate: e.mate, back }
    })
  let dormers = 0
  for (const [i, p] of l.entries()) {
    hit.solid = true
    hit.face(p.ring, 'plain', p.holes)
    m.solid = false
    if (p.n[2] < 0.12) {
      m.face(p.ring, tile, p.holes)
      continue
    }
    if (p.n[2] > 0.996) {
      // flat: sunken behind a parapet
      const ph = look.parapet,
        low = p.ring.map((q): V3 => [q[0], q[1], q[2] - ph])
      m.face(
        low,
        steep && !isFlatMat ? { mat: 'roof-flat', tint: '#7f7b74' } : isFlatMat ? tile : 'roof-flat',
        p.holes.map(h => h.map((q): V3 => [q[0], q[1], q[2] - ph])),
      )
      p.ring.forEach((a, k) => {
        const c = p.ring[(k + 1) % p.ring.length],
          ed = p.edges[k]
        m.face([[c[0], c[1], c[2] - ph], [a[0], a[1], a[2] - ph], a, c], look.wall)
        if (ed.kind === 'verge' || ed.kind === 'eave')
          sweep(
            m,
            [a, c],
            [
              [0.035, -0.07],
              [0.035, 0.02],
              [-0.3, 0.03],
              [-0.3, -0.07],
            ],
            0,
            metal,
            false,
            fine,
          )
      })
      if (fine) gear(p, r, m)
      continue
    }
    if (isFlatMat && p.n[2] > 0.97) {
      m.face(p.ring, tile, p.holes)
      continue
    }
    const T = 0.13,
      ring = grow(p, k => (p.edges[k].kind === 'eave' ? look.eave : p.edges[k].kind === 'verge' ? look.verge : -(p.edges[k].back ?? 0))),
      up = (q: V3, d: number): V3 => [q[0], q[1], q[2] + d]
    m.face(
      ring.map(q => up(q, T)),
      isFlatMat ? { mat: 'roof-tile', tint: '#54504c' } : tile,
      p.holes.map(h => h.map(q => up(q, T))),
    )
    p.ring.forEach((a, k) => {
      const c = p.ring[(k + 1) % p.ring.length],
        [A, C] = [ring[k], ring[(k + 1) % ring.length]],
        e = p.edges[k]
      if (e.kind === 'eave' || e.kind === 'verge') {
        m.face(
          [up(A, -0.05), up(C, -0.05), up(C, T), up(A, T)],
          e.kind === 'eave' ? wood : typeof tile === 'object' ? { ...tile, k: 0.8 } : tile,
        )
        if (!fine) return
        m.face([up(a, -0.05), up(c, -0.05), up(C, -0.05), up(A, -0.05)], wood)
        if (e.kind === 'eave' && look.gutter)
          sweep(
            m,
            [
              [A[0], A[1], A[2]],
              [C[0], C[1], C[2]],
            ],
            [
              [0.13, 0.1],
              [0.13, 0.02],
              [0.09, -0.04],
              [0.04, -0.04],
              [0, 0.02],
            ],
            0,
            metal,
          )
      } else if (fine && e.kind === 'inner' && e.mate > i) {
        // ridge and hip tiles
        const q = l[e.mate],
          ce: V3 = q.ring.reduce((s, v) => add(s, v, 1 / q.ring.length), [0, 0, 0] as V3)
        if (dot(p.n, add(ce, a, -1)) < -0.05)
          tube(
            m,
            [up(A, T + 0.015), up(C, T + 0.015)],
            isTile(tile) ? 0.1 : 0.05,
            6,
            typeof tile === 'object' ? { ...tile, k: 0.88 } : tile,
            true,
          )
      }
    })
    if (fine) onSlope(p)
  }
  if (!fine) return 0
  // downpipes at the corners of the street and garden fronts
  if (look.gutter && steep)
    for (const w of open)
      if (w.L > 3.5 && Math.abs(w.top[0] - w.top[1]) < 0.1 && w.mid - street > 2.2 && !w.gable) {
        const u = 0.22,
          a = w.f.at(u, w.mid - 0.12, look.eave * 0.9),
          c = w.f.at(u, w.mid - 0.75, 0.075),
          g = site.ground(c[0], c[1])
        if (taken(a[0], a[1], a[2] - 1)) continue
        if (w.notch && u > w.notch[0] - 0.1 && u < w.notch[1] + 0.1) continue // it would stand in the opening of a passage
        tube(m, [a, [a[0], a[1], a[2] - 0.1], c, [c[0], c[1], g + 0.02]], 0.042, 6, metal)
        out.stains.on(w.f, 'damp', 0.02, g - w.f.o[2] - 0.05, 0.75, g - w.f.o[2] + r.range(0.5, 1.3), 0.8 * m.wear, 0.045)
      }
  // chimneys sit just off a ridge
  const ridges = l.flatMap(p =>
    p.edges.flatMap((e, k) => {
      const a = p.ring[k],
        c = p.ring[(k + 1) % p.ring.length]
      return e.kind === 'inner' &&
        Math.abs(a[2] - c[2]) < 0.1 &&
        Math.hypot(a[0] - c[0], a[1] - c[1]) > 2.5 &&
        a[2] > b.z / 100 + b.h / 100 - 1.2
        ? [[a, c] as [V3, V3]]
        : []
    }),
  )
  for (let i = 0; i < look.chimneys && ridges.length; i++) {
    const [a, c] = r.pick(ridges),
      t = r.range(0.12, 0.88),
      turn = Math.atan2(c[1] - a[1], c[0] - a[0]),
      o = r.pick([-0.7, 0.7]),
      x = a[0] + (c[0] - a[0]) * t - Math.sin(turn) * o,
      y = a[1] + (c[1] - a[1]) * t + Math.cos(turn) * o,
      w = r.range(0.5, 0.9),
      h = r.range(0.75, 1.2)
    box(
      m,
      [x, y, a[2] - 1.4],
      w,
      0.5,
      1.4 + h,
      turn,
      r.chance(0.7) ? { mat: 'brick', tint: '#7a4a3c' } : { mat: 'plaster', tint: '#b9b2a4' },
    )
    box(m, [x, y, a[2] + h], w + 0.1, 0.6, 0.07, turn, { mat: 'concrete', tint: '#8f8a80' })
    box(m, [x, y, a[2] + h + 0.07], w * 0.5, 0.2, 0.16, turn, { mat: 'paint', tint: '#9a5a44' })
  }

  return dormers

  function onSlope(p: Plane) {
    const k = p.edges
      .map((e, i) => ({ e, i }))
      .filter(q => q.e.kind === 'eave')
      .sort((a, c) => len(c.i) - len(a.i))[0]?.i
    if (k === undefined) return
    const a = p.ring[k],
      c = p.ring[(k + 1) % p.ring.length],
      L = len(k),
      t = unit(add(c, a, -1)),
      o: V3 = [t[1], -t[0], 0],
      tan = Math.hypot(p.n[0], p.n[1]) / p.n[2],
      plan = p.ring.map((q): V2 => [dot(add(q, a, -1), t), -dot(add(q, a, -1), o)])
    const inside = (u: number, s: number) => inPoly(u, s, plan),
      z = (s: number) => a[2] + s * tan,
      P = (u: number, s: number, h: number): V3 => [a[0] + t[0] * u - o[0] * s, a[1] + t[1] * u - o[1] * s, h]
    function len(i: number) {
      const q = p.ring[i],
        e = p.ring[(i + 1) % p.ring.length]
      return Math.hypot(q[0] - e[0], q[1] - e[1])
    }
    let placed: number[] = []
    if (look.dormers !== 'none' && tan > 0.65 && tan < 2.2 && L > 4.5) {
      // full size where the roof is deep enough, smaller on a low roof, none if they would be hatches
      const s0 = (0.9 / tan) * 0.7 + 0.35,
        rise = look.dormers === 'shed' ? 0.28 * tan : 0,
        HF = Math.min(1.45, (Math.max(...plan.map(q => q[1])) - s0 - 0.15) * (tan - rise)),
        W = HF < 1.2 ? 1.15 : 1.35,
        D = HF / (tan - rise),
        n = Math.floor((L - 1.6) / (look.bay * 1.55)),
        step = n > 1 ? (L - 2.4 - W) / (n - 1) : 0
      if (HF > 0.8)
        for (let i = 0; i < n; i++) {
          const u = n > 1 ? 1.2 + W / 2 + i * step : L / 2
          if (
            !inside(u - W / 2 - 0.3, s0) ||
            !inside(u + W / 2 + 0.3, s0) ||
            !inside(u - W / 2 - 0.2, s0 + D) ||
            !inside(u + W / 2 + 0.2, s0 + D)
          )
            continue
          placed.push(u)
          dormers++
          const z0 = z(s0) + 0.1,
            f = new Face(P(u - W / 2, s0, z0), o, t),
            cheek: Paint = r.chance(0.5) ? { mat: 'roof-slate', tint: '#565a60' } : { mat: 'metal', tint: '#7d8388' },
            tp = z0 + HF,
            back = s0 + D
          m.face([f.at(0, 0), f.at(W, 0), f.at(W, HF), f.at(0, HF)], cheek)
          m.face([P(u - W / 2, back, tp + rise * D), P(u - W / 2, s0, z0), P(u - W / 2, s0, tp)], cheek)
          m.face([P(u + W / 2, s0, z0), P(u + W / 2, back, tp + rise * D), P(u + W / 2, s0, tp)], cheek)
          panes.add(f, 0.13, 0.18, W - 0.13, HF - 0.12, 0.02, { ...look.win, arch: 0, transom: 0, sashes: 2, room: 'home' }, r(), 3)
          f.block(m, 0.08, 0.12, W - 0.08, 0.18, 0, 0.06, look.trim)
          const e = 0.16,
            th = 0.1
          if (look.dormers === 'gable') {
            const g = W * 0.42,
              zz = tp + g,
              bk = s0 + (HF + g) / tan,
              q = [P(u - W / 2 - e, s0 - e, tp - 0.06), P(u + W / 2 + e, s0 - e, tp - 0.06), P(u, s0 - e, zz + 0.06)],
              b0 = P(u, bk, zz + 0.06),
              bl = P(u - W / 2 - e, s0 + (HF - 0.06) / tan, tp - 0.06),
              br = P(u + W / 2 + e, s0 + (HF - 0.06) / tan, tp - 0.06)
            m.face([f.at(0, HF), f.at(W, HF), f.at(W / 2, HF + g)], cheek)
            m.face([q[0], q[2], b0, bl].reverse(), tile)
            m.face([q[2], q[1], br, b0].reverse(), tile)
            for (const [x, y] of [
              [q[0], q[2]],
              [q[2], q[1]],
            ] as [V3, V3][])
              m.face([[x[0], x[1], x[2] - th], [y[0], y[1], y[2] - th], y, x], wood)
          } else {
            const F0 = P(u - W / 2 - e, s0 - e, tp + th - rise * e),
              F1 = P(u + W / 2 + e, s0 - e, tp + th - rise * e),
              B0 = P(u - W / 2 - e, back + 0.12, tp + th + rise * (D + 0.12)),
              B1 = P(u + W / 2 + e, back + 0.12, tp + th + rise * (D + 0.12)),
              dn = (q: V3): V3 => [q[0], q[1], q[2] - th]
            m.face([F0, F1, B1, B0], look.dormers === 'shed' ? tile : metal)
            m.face([dn(F0), dn(F1), F1, F0], wood)
            m.face([dn(B0), dn(F0), F0, B0], wood)
            m.face([dn(F1), dn(B1), B1, F1], wood)
            m.face([dn(F0), dn(B0), dn(B1), dn(F1)], wood)
          }
        }
    }
    if (look.skylights > 0 && tan > 0.3 && tan < 1.8)
      for (let u = 1.4; u < L - 1; u += 2.6) {
        // roof windows
        if (!r.chance(look.skylights) || placed.some(q => Math.abs(q - u) < 1.7)) continue
        const s = r.range(1.6, 2.6),
          w = 0.78,
          h = 1.18,
          cos = p.n[2],
          f = new Face(add(P(u - w / 2, s, z(s)), p.n, 0.13), p.n, t)
        if (
          ![
            [-0.5, -0.4],
            [0.5, -0.4],
            [0.5, 1.3],
            [-0.5, 1.3],
          ].every(q => inside(u + q[0] * 1.2, s + q[1] * cos))
        )
          continue
        f.block(m, 0, 0, w, h, -0.05, 0.07, { mat: 'metal', tint: '#53575b' })
        panes.add(
          f,
          0.05,
          0.05,
          w - 0.05,
          h - 0.05,
          0.075,
          { ...look.win, sashes: 1, transom: 0, arch: 0, fw: 0.04, frame: '#53575b', room: 'dark' },
          r(),
          4,
        )
      }
  }
}
const isTile = (p: Paint) => (typeof p === 'object' ? p.mat : p) === 'roof-tile'
/** Vents, skylight domes and lift huts on flat roofs. */
function gear(p: Plane, r: Random, m: Mesh) {
  const plan = p.ring.map((q): V2 => [q[0], q[1]]),
    xs = plan.map(q => q[0]),
    ys = plan.map(q => q[1]),
    w = Math.max(...xs) - Math.min(...xs),
    h = Math.max(...ys) - Math.min(...ys),
    z = p.ring[0][2] - 0.3,
    a = p.ring[0],
    c = p.ring[1],
    turn = Math.atan2(c[1] - a[1], c[0] - a[0])
  if (w * h < 90) return
  for (let i = 0; i < Math.min(9, (w * h) / 110); i++) {
    const x = r.range(Math.min(...xs) + 1.5, Math.max(...xs) - 1.5),
      y = r.range(Math.min(...ys) + 1.5, Math.max(...ys) - 1.5)
    if (
      ![
        [0, 0],
        [1.6, 0],
        [-1.6, 0],
        [0, 1.6],
        [0, -1.6],
      ].every(o => inPoly(x + o[0], y + o[1], plan))
    )
      continue
    const k = r()
    if (k < 0.4) box(m, [x, y, z], 1.2, 1.2, 0.35, turn, { mat: 'plain', tint: '#dfe3e4' })
    else if (k < 0.75) box(m, [x, y, z], r.range(0.9, 2), r.range(0.8, 1.4), r.range(0.7, 1.3), turn, { mat: 'metal', tint: '#a9adae' })
    else
      tube(
        m,
        [
          [x, y, z],
          [x, y, z + 0.8],
        ],
        0.12,
        8,
        { mat: 'metal', tint: '#8f9496' },
        true,
      )
  }
}

/** Open roof on posts: bike shelters, petrol stations, entrance canopies. */
function canopy(b: SurveyBuilding, look: Look, site: Site, out: Out) {
  const { m, hit, fine } = out,
    steel: Paint = { mat: 'metal', tint: '#7b8185' }
  m.solid = false
  void look
  for (const raw of b.roofs) {
    const top = v3(raw[0])
    if (top.length < 3) continue
    const n = normalOf(top),
      ring = n[2] < 0 ? [...top].reverse() : top,
      dn = (q: V3): V3 => [q[0], q[1], q[2] - 0.22]
    hit.solid = true
    hit.face(ring, 'plain')
    m.face(ring, { mat: 'metal', tint: '#8d9396' })
    m.face(ring.map(dn).reverse(), { mat: 'plain', tint: '#d5d3cc' })
    ring.forEach((a, i) => {
      const c = ring[(i + 1) % ring.length]
      m.face([dn(a), dn(c), c, a], steel)
    })
  }
  const f = b.foot[0] ?? []
  if (fine)
    for (let i = 0; i < f.length; i += 2) {
      const x = f[i] / 100,
        y = f[i + 1] / 100,
        j = (i + f.length - 2) % f.length,
        k = (i + 2) % f.length,
        cx = (f[j] + f[k]) / 200,
        cy = (f[j + 1] + f[k + 1]) / 200,
        l = Math.hypot(cx - x, cy - y)
      if (l < 0.6) continue
      const px = x + ((cx - x) / l) * 0.3,
        py = y + ((cy - y) / l) * 0.3,
        g = site.ground(px, py),
        top = (b.z + b.h) / 100 - 0.2
      if (top - g < 1.6 || site.taken(px, py, g + 1.5, b.id)) continue
      box(m, [px, py, g], 0.13, 0.13, top - g, 0, steel)
      box(hit, [px, py, g], 0.2, 0.2, top - g, 0, 'plain')
    }
}

/** Glasshouse: thin white glazing bars, real see-through panes, plants inside. */
function glasshouse(b: SurveyBuilding, walls: Wall[], look: Look, site: Site, out: Out) {
  const { m, clear, fine } = out,
    bar: Paint = { mat: 'plain', tint: look.glazed! },
    base = b.z / 100
  m.solid = false
  clear.solid = false
  const glaze = (f: Face, poly: V2[], v0: number) => {
    // bars at even steps, clipped to the outline
    const p = v0 > 0 ? cut(poly, v0, true) : poly
    if (p.length < 3) return
    clear.face(
      p.map(q => f.at(q[0], q[1])),
      'plain',
    )
    const us = p.map(q => q[0]),
      vs = p.map(q => q[1]),
      u0 = Math.min(...us),
      u1 = Math.max(...us),
      a0 = Math.min(...vs),
      a1 = Math.max(...vs)
    const spans = (axis: 0 | 1, x: number) => {
      const o: number[] = []
      p.forEach((q, i) => {
        const e = p[(i + 1) % p.length]
        if (q[axis] > x !== e[axis] > x) o.push(q[1 - axis] + ((e[1 - axis] - q[1 - axis]) * (x - q[axis])) / (e[axis] - q[axis]))
      })
      return o.sort((g, h) => g - h)
    }
    const n = Math.max(1, Math.round((u1 - u0) / (fine ? 0.8 : 1.6))),
      k = Math.max(1, Math.round((a1 - a0) / 1.35)),
      w = fine ? 0.022 : 0.035
    m.paint(bar)
    for (let i = 1; i < n; i++) {
      const u = u0 + ((u1 - u0) * i) / n,
        s = spans(0, u),
        t = i % 4 ? w : w * 1.9
      for (let j = 0; j + 1 < s.length; j += 2)
        fine ? f.block(m, u - t, s[j], u + t, s[j + 1], -0.03, 0.03) : f.panel(m, u - t, s[j], u + t, s[j + 1], 0.02)
    }
    for (let i = 1; i < k; i++) {
      const v = a0 + ((a1 - a0) * i) / k,
        s = spans(1, v)
      for (let j = 0; j + 1 < s.length; j += 2)
        fine ? f.block(m, s[j], v - w, s[j + 1], v + w, -0.025, 0.025) : f.panel(m, s[j], v - w, s[j + 1], v + w, 0.02)
    }
    p.forEach((q, i) => {
      const e = p[(i + 1) % p.length]
      tube(m, [f.at(q[0], q[1]), f.at(e[0], e[1])], 0.05, 4)
    })
  }
  for (const w of walls) {
    if (w.open < 0.1) {
      m.face(
        w.poly.map(q => w.f.at(q[0], q[1])),
        { mat: 'plaster', tint: '#dedbd0' },
      )
      continue
    } // whitewashed where it leans on a neighbour
    const q = w.f.at(w.L / 2, 0, 0.5),
      g = Math.max(0, site.ground(q[0], q[1]) - base) + look.baseH
    if (g > 0.1) {
      w.f.block(m, 0, 0, w.L, g, -0.1, 0.04, look.wall)
      w.f.block(m, -0.02, g, w.L + 0.02, g + 0.05, -0.12, 0.08, { mat: 'concrete', tint: '#bdb9ae' })
    }
    glaze(w.f, w.poly, g)
  }
  for (const raw of b.roofs) {
    let ring = v3(raw[0])
    if (ring.length < 3) continue
    let n = normalOf(ring)
    if (n[2] < 0) {
      ring = ring.reverse()
      n = [-n[0], -n[1], -n[2]]
    }
    out.hit.solid = true
    out.hit.face(ring, 'plain')
    const h = Math.hypot(n[0], n[1]),
      t: V3 = h < 0.02 ? [1, 0, 0] : [-n[1] / h, n[0] / h, 0],
      f = new Face(ring[0], n, t)
    glaze(
      f,
      ring.map(q => f.uv(q)),
      0,
    )
  }
  // a solid floor, and plants that end below the glass wherever they stand
  const f = b.foot[0]
  if (!f || !fine) return
  const poly: V2[] = []
  for (let i = 0; i < f.length; i += 2) poly.push([f[i] / 100, f[i + 1] / 100])
  const z = Math.min(base + look.baseH, Math.max(base, ...poly.map(q => site.ground(q[0], q[1])))) + 0.04,
    tops = b.roofs
      .map(r => v3(r[0]))
      .filter(r => r.length > 2)
      .map(r => ({ r: r.map((q): V2 => [q[0], q[1]]), n: normalOf(r), p: r[0] }))
      .filter(t => Math.abs(t.n[2]) > 0.05)
  const roof = (x: number, y: number) => {
    const t = tops.find(t => inPoly(x, y, t.r))
    return t ? t.p[2] - (t.n[0] * (x - t.p[0]) + t.n[1] * (y - t.p[1])) / t.n[2] : z
  }
  m.face(
    poly.map((q): V3 => [q[0], q[1], z]),
    { mat: 'concrete', tint: '#a39c8c' },
    [],
    undefined,
    [0, 0, 1],
  )
  const r = random(b.id + 'plants'),
    xs = poly.map(q => q[0]),
    ys = poly.map(q => q[1]),
    area = (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys))
  for (let i = 0; i < Math.min(170, area / 1.8); i++) {
    const x = r.range(Math.min(...xs), Math.max(...xs)),
      y = r.range(Math.min(...ys), Math.max(...ys))
    if (
      ![
        [0, 0],
        [0.8, 0],
        [-0.8, 0],
        [0, 0.8],
        [0, -0.8],
      ].every(o => inPoly(x + o[0], y + o[1], poly))
    )
      continue
    const room = roof(x, y) - z - 0.5
    if (room > 0.7) out.plants.push([x, y, z, Math.min(room, r.chance(0.3) ? r.range(2, 6.5) : r.range(0.7, 1.7)), Math.floor(r() * 65536)])
  }
  void prism
  void cross
}
