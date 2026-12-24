// How cobbles are laid. A paver sets his rows across the lane, because wheels and hooves then meet a joint with every step, and he turns with
// the lane where it bends. A square or a yard is laid in one go: all its rows run one way, and where they come to a house, a kerb or the next
// surface the last stones are cut. The survey knows none of this, so it is read from the outlines of the paved ground.

import { MATERIALS, SETTS } from './materials.ts'

/** The triangles of the ground: corners in centimetres, three per triangle, and for every edge the same edge in the neighbour. */
export type Net = { px: ArrayLike<number>; py: ArrayLike<number>; tri: ArrayLike<number>; half: ArrayLike<number> }
/** One painted area of cobbles. */
export type Paved = {
  /** Its triangles. */ list: number[]
  /** The direction of the rows, in radians from east to north, if somebody knows it. */ rows?: number
  /** A gutter: its few rows run along it, whole stones side by side. */ gutter?: boolean
  /** Made for walking or driving along, not a square or a yard. */ lane?: boolean
}
/** Where every corner of every triangle lies in the pattern: `u` along the rows, `v` across them, in metres. Corners with the same `id` are one point. */
export type Laid = { id: Int32Array; u: Float64Array; v: Float64Array }

const CELLS = 250, // squares of one metre
  EDGE = 14, // and so many around them, so that the border of the block is not mistaken for the edge of a lane
  W = CELLS + 2 * EDGE,
  /** What a circle of this radius fits into is a square and no lane, in metres … */ ROOM = 9,
  /** … if it is more than the widening where two lanes meet, in square metres. */ SQUARE = 900,
  /** A piece smaller than this, and not much longer than wide, is laid like the ground beside it, in square metres. */ PATCH = 250,
  /** One row of stones, in metres. */ ROW = MATERIALS.cobbles.size / SETTS.rows,
  /** After so many metres the whole pattern comes again, along the rows and across them (engine/setts.ts). */ LAP =
    SETTS.dots * MATERIALS.cobbles.size,
  /** Rows bend by as much between two triangles; where it is more they meet in a seam. */ BEND = Math.cos(0.6),
  /** Fields side by side whose rows differ by less than this are laid as one, in radians. */ ALIKE = 0.14,
  /** Rows lie at whole steps of this angle, so that two blocks agree that share a field and measure it a hair apart … */ STEP =
    Math.PI / 60,
  /** … and a square on the border of a block that lies nearly north and south is laid exactly so: each block sees other walls around it. */ NORTH = 0.21

/** Same direction, as an angle from 0 to 180 degrees: a row has no front. */
const fold = (a: number) => ((a % Math.PI) + Math.PI) % Math.PI,
  /** How far two rows are turned against each other. */ apart = (a: number, b: number) => Math.min(fold(a - b), fold(b - a)),
  /** Of the two ways a grid runs, the one nearer to north and south. Any rule would do as long as it is the same everywhere: a block sees only
   *  its own piece of a square, and what is the longer side here may be the shorter one next door. */
  northward = (a: number) => Math.PI / 2 + a - Math.round(a / (Math.PI / 2)) * (Math.PI / 2)

/** Marks every square whose middle lies in one of the rings (centimetres). */
function fill(into: Uint8Array, rings: number[][], value: number) {
  let lo = Infinity,
    hi = -Infinity
  for (const r of rings)
    for (let i = 1; i < r.length; i += 2) {
      lo = Math.min(lo, r[i])
      hi = Math.max(hi, r[i])
    }
  for (let j = Math.max(0, Math.floor(lo / 100)); j <= Math.min(CELLS - 1, Math.floor(hi / 100)); j++) {
    const y = j * 100 + 50,
      cut: number[] = []
    for (const r of rings)
      for (let i = 0, k = r.length - 2; i < r.length; k = i, i += 2)
        if (r[i + 1] > y !== r[k + 1] > y) cut.push(r[i] + ((r[k] - r[i]) * (y - r[i + 1])) / (r[k + 1] - r[i + 1]))
    cut.sort((a, b) => a - b)
    for (let k = 0; k + 1 < cut.length; k += 2)
      for (let i = Math.max(0, Math.ceil(cut[k] / 100 - 0.5)); i <= Math.min(CELLS - 1, Math.floor(cut[k + 1] / 100 - 0.5)); i++)
        into[(j + EDGE) * W + i + EDGE] = value
  }
}
/** Metres from every square to the next one that is `from`. */
function distance(from: (i: number) => boolean): Float32Array {
  const d = new Float32Array(W * W)
  for (let i = 0; i < d.length; i++) d[i] = from(i) ? 0 : 1e6
  const step = (i: number, s: number) =>
    (d[i] = Math.min(d[i], d[i - s] + 1, d[i - s * W] + 1, d[i - s * (W + 1)] + 1.41, d[i - s * (W - 1)] + 1.41))
  for (let y = 1; y < W - 1; y++) for (let x = 1; x < W - 1; x++) step(y * W + x, 1)
  for (let y = W - 2; y > 0; y--) for (let x = W - 2; x > 0; x--) step(y * W + x, -1)
  return d
}
/** Softens a picture; three boxes in a row are as good as a bell. */
function blur(a: Float32Array, r: number): Float32Array {
  let from: Float32Array = a,
    to: Float32Array = new Float32Array(W * W)
  const line = new Float32Array(W + 2 * r + 1) // one row of the picture, its ends drawn out: asking for the ends at every dot takes five times as long
  for (let round = 0; round < 6; round++) {
    const along = round % 2 ? W : 1,
      across = round % 2 ? 1 : W
    for (let l = 0; l < W; l++) {
      let sum = 0
      for (let i = 0; i < line.length; i++) line[i] = from[l * across + Math.max(0, Math.min(W - 1, i - r)) * along]
      for (let i = 0; i <= 2 * r; i++) sum += line[i]
      for (let i = 0; i < W; i++) {
        to[l * across + i * along] = sum / (2 * r + 1)
        sum += line[i + 2 * r + 1] - line[i]
      }
    }
    const t = from === a ? new Float32Array(W * W) : from
    from = to
    to = t
  }
  return from
}

/** The direction in which one walks along the paved ground at a place, as [x, y] of length 1: square across the rows. */
function lanes(paved: Uint8Array): (x: number, y: number) => [number, number] | null {
  // the ground goes on beyond the border of the block
  for (let y = 0; y < W; y++)
    for (let x = 0; x < W; x++) {
      const i = Math.max(EDGE, Math.min(W - EDGE - 1, x)),
        j = Math.max(EDGE, Math.min(W - EDGE - 1, y))
      if (i !== x || j !== y) paved[y * W + x] = paved[j * W + i]
    }
  // slopes of the softened picture stand square on the edges of a lane; doubling their angle makes both sides count the same
  const soft = blur(Float32Array.from(paved), 1),
    c = new Float32Array(W * W),
    s = new Float32Array(W * W),
    slope = (i: number): [number, number] => [soft[i + 1] - soft[i - 1], soft[i + W] - soft[i - W]]
  for (let y = 1; y < W - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x,
        [a, b] = slope(i)
      c[i] = a * a - b * b
      s[i] = 2 * a * b
    }
  const C = blur(c, 5),
    S = blur(s, 5)
  // squares: wherever a big circle fits in
  const edge = distance(i => !paved[i]),
    middle = distance(i => edge[i] > ROOM),
    wide = (i: number) => paved[i] && middle[i] <= ROOM,
    of = new Int32Array(W * W).fill(-1),
    squares: ([number, number] | null)[] = []
  for (let i = 0; i < W * W; i++) {
    if (of[i] >= 0 || !wide(i)) continue
    const all = [i]
    of[i] = squares.length
    for (let k = 0; k < all.length; k++) {
      const q = all[k],
        x = q % W
      for (const n of [x ? q - 1 : -1, x < W - 1 ? q + 1 : -1, q - W, q + W])
        if (n >= 0 && n < W * W && of[n] < 0 && wide(n)) {
          of[n] = squares.length
          all.push(n)
        }
    }
    if (all.length < SQUARE) {
      squares.push(null)
      continue
    }
    // a street as wide as a square is still a street: its rows cross the way it is longer
    let mx = 0,
      my = 0,
      xx = 0,
      yy = 0,
      xy = 0
    for (const k of all) {
      mx += (k % W) / all.length
      my += Math.floor(k / W) / all.length
    }
    const lines: [number, number][] = []
    for (const k of all) {
      const x = k % W,
        y = Math.floor(k / W)
      xx += (x - mx) ** 2
      yy += (y - my) ** 2
      xy += (x - mx) * (y - my)
      if (x < 1 || y < 1 || x >= W - 1 || y >= W - 1) continue
      const [a, b] = slope(k),
        l = Math.hypot(a, b)
      if (l > 0.1) lines.push([Math.atan2(b, a), l])
    }
    const g = gridOf(lines),
      long = Math.atan2(2 * xy, xx - yy) / 2,
      t = g + Math.round((long - g) / (Math.PI / 2)) * (Math.PI / 2)
    squares.push([Math.cos(t), Math.sin(t)])
  }
  return (x, y) => {
    const i = Math.max(1, Math.min(W - 2, Math.floor(y / 100) + EDGE)) * W + Math.max(1, Math.min(W - 2, Math.floor(x / 100) + EDGE))
    const square = of[i] >= 0 && squares[of[i]]
    if (square) return square
    if (Math.hypot(C[i], S[i]) < 1e-6) return null
    const t = Math.atan2(-S[i], -C[i]) / 2
    return [Math.cos(t), Math.sin(t)]
  }
}

/** The triangles of a list, sorted into pieces that hang together. */
function pieces({ half }: Net, list: number[]): number[][] {
  const left = new Set(list),
    out: number[][] = []
  for (const t of list) {
    if (!left.delete(t)) continue
    const all = [t]
    for (let k = 0; k < all.length; k++)
      for (let e = all[k] * 3; e < all[k] * 3 + 3; e++) {
        const n = Math.floor(half[e] / 3)
        if (left.delete(n)) all.push(n)
      }
    out.push(all)
  }
  return out
}
/** What a piece of paving is, read from its outline: which way it runs and how its rows lie if they do not bend. `inner`: ground beyond its rim
 *  that is laid together with it, or a line drawn across a square. Such an edge says nothing about how the square lies. `street`: ground of a lane. */
function shapeOf({ px, py, tri, half }: Net, list: number[], inner: (t: number) => boolean, street: (t: number) => boolean) {
  const mine = new Set(list),
    points = new Set<number>(),
    way = [0, 0],
    walls: [angle: number, long: number][] = []
  let area = 0,
    around = 0,
    known = 0,
    onward = 0,
    rim = 0,
    cut = false
  for (const t of list) {
    const [a, b, c] = [tri[t * 3], tri[t * 3 + 1], tri[t * 3 + 2]]
    area += Math.abs((px[b] - px[a]) * (py[c] - py[a]) - (px[c] - px[a]) * (py[b] - py[a])) / 2e4
    for (let k = 0; k < 3; k++) {
      const e = t * 3 + k,
        p = tri[e],
        q = tri[t * 3 + ((k + 1) % 3)]
      points.add(p)
      if (half[e] >= 0 && mine.has(Math.floor(half[e] / 3))) continue
      rim++
      if (half[e] < 0) {
        cut = true // the border of the block says nothing about the paving
        continue
      }
      const [x, y] = [(px[q] - px[p]) / 100, (py[q] - py[p]) / 100],
        l = Math.hypot(x, y),
        w = Math.atan2(y, x)
      around += l
      way[0] += l * Math.cos(2 * w)
      way[1] += l * Math.sin(2 * w)
      if (street(Math.floor(half[e] / 3))) onward += l
      if (inner(Math.floor(half[e] / 3))) continue
      walls.push([w, l])
      known += l
    }
  }
  // the sides of the rectangle with this area and this way around it
  const half2 = Math.sqrt(Math.max(0, (around * around) / 16 - area)),
    [long, wide] = [around / 4 + half2, around / 4 - half2],
    ratio = wide > 0 ? long / wide : 1,
    /** 1 for a straight strip, 0 for a ring. */ straight =
      Math.hypot(way[0], way[1]) / (around || 1) / Math.max(0.01, (ratio - 1) / (ratio + 1)),
    along = Math.atan2(way[1], way[0]) / 2,
    holes = 1 - (points.size - (list.length * 3 + rim) / 2 + list.length),
    strip = ratio > 3 && wide < 2 * ROOM - 2
  return {
    area,
    along,
    /** Not a street, whatever the survey calls it. */ broad: !cut && (ratio < 3 || (wide > 11 && ratio < 5)),
    /** It goes on in the next block. */ cut,
    /** Nothing at its rim tells how it lies: it goes with the ground beside it. */ open:
      known < 0.3 * around || (!cut && ratio < 3 && area < PATCH),
    /** A strip laid across a street that goes on at both of its long sides, such as the end of a bridge. */ across:
      strip && area < PATCH && onward > around / 2,
    /** A path that bends, with nothing in its middle. */ bends: strip && wide < 7 && !holes && straight > 0.7 && straight <= 0.9,
    /** One length of street. */ runs: strip && straight > 0.9,
    rows: strip && straight > 0.9 ? fold(along + Math.PI / 2) : northward(gridOf(walls)),
  }
}
/** The grid most of these lines stand on, as an angle below 90 degrees. The commonest one, not the mean: a square with one slanting side is
 *  not laid half slanting. */
function gridOf(lines: [angle: number, long: number][]): number {
  const N = 90,
    turn = (a: number, b: number) => a - b - Math.round((a - b) / (Math.PI / 2)) * (Math.PI / 2),
    near = (a: number) => {
      let sum = 0,
        lean = 0
      for (const [w, l] of lines) {
        const d = turn(w, a),
          k = l * Math.max(0, 1 - Math.abs(d) / 0.1)
        sum += k
        lean += k * d
      }
      return [sum, lean / (sum || 1)]
    }
  let best = 0,
    most = 0
  for (let i = 0; i < N; i++) {
    const a = (i * Math.PI) / 2 / N,
      [sum, lean] = near(a)
    if (sum > most) ((most = sum), (best = a + lean))
  }
  return best
}

/** Lays the rows on all paved ground of a block. `built`: outlines of the houses, because a lane between two walls is a lane even if the paving
 *  runs on below them. `at`: where the block lies on the survey grid, in metres, so that rows do not begin anew at its border. `lines`: thin
 *  strips of anything else, which part a square without ending it. */
export function layRows(net: Net, all: Paved[], built: number[][][], at: [number, number], lines: number[][] = []): Laid {
  const { px, py, tri, half } = net,
    out = { id: new Int32Array(tri.length).fill(-1), u: [] as number[], v: [] as number[] },
    fields: { list: number[]; rows: number; area: number; told: boolean; open?: boolean; cut?: boolean }[] = [],
    lanes: number[] = [],
    across: typeof fields = [],
    thin = [...lines, ...all.filter(p => p.gutter).map(p => p.list)].flatMap(l => pieces(net, l)),
    line = new Map<number, number>(thin.flatMap((l, i) => l.map(t => [t, i] as [number, number]))),
    wide = new Set(all.flatMap(p => (p.lane || p.gutter ? [] : p.list))),
    inner = (t: number) => wide.has(t) || line.has(t),
    street = new Set(all.flatMap(p => (p.lane && !p.gutter ? p.list : [])))
  let roofs: Uint8Array | undefined
  const houses = () => {
    if (!roofs) {
      roofs = new Uint8Array(W * W)
      for (const f of built) fill(roofs, f, 1)
    }
    return roofs
  }
  for (const p of all)
    for (const list of pieces(net, p.list)) {
      const s = shapeOf(net, list, inner, t => street.has(t)),
        told = p.rows !== undefined
      if (p.gutter && (!told || apart(p.rows!, s.along) < 0.35)) bend(net, list, true, houses, at, out)
      else if (told) fields.push({ list, rows: fold(p.rows!), area: Infinity, told })
      else if (p.lane && s.runs && s.across) across.push({ list, rows: s.rows, area: s.area, told, open: true })
      else if (s.bends || (p.lane && !s.broad && (s.cut || !s.runs))) for (const t of list) lanes.push(t)
      else fields.push({ list, rows: s.rows, area: s.area, told, open: s.open, cut: s.cut && !s.runs })
    }
  // a strip across a street is no street of its own that runs from kerb to kerb: it goes with the one it lies in
  const turning = new Set(lanes)
  for (const f of across)
    if (f.list.some(t => [0, 1, 2].some(k => turning.has(Math.floor(half[t * 3 + k] / 3))))) for (const t of f.list) lanes.push(t)
    else fields.push(f)
  if (lanes.length) bend(net, lanes, false, houses, at, out)

  // fields side by side that lie nearly alike are laid in one go; what a recipe says comes first, then the largest leads
  fields.sort((a, b) => b.area - a.area)
  const of = new Map<number, number>(fields.flatMap((f, i) => f.list.map(t => [t, i] as [number, number]))),
    seen = new Set<number>(),
    /** The fields on the other side of an edge, across a thin line as well. */
    beyond = (e: number): number[] => {
      const t = half[e] < 0 ? -1 : Math.floor(half[e] / 3),
        n = of.get(t),
        l = line.get(t)
      return n !== undefined
        ? [n]
        : l === undefined
          ? []
          : (over[l] ??= [...new Set(thin[l].flatMap(t => [0, 1, 2].flatMap(k => of.get(Math.floor(half[t * 3 + k] / 3)) ?? [])))])
    },
    over: number[][] = []
  fields.forEach((f, first) => {
    if (seen.has(first)) return
    seen.add(first)
    const north = f.cut && f.area > PATCH && apart(f.rows, Math.PI / 2) < NORTH,
      rows = f.told ? f.rows : north ? Math.PI / 2 : fold(Math.round(f.rows / STEP) * STEP),
      group = [first],
      [c, s] = [Math.cos(rows), Math.sin(rows)],
      ids = new Map<number, number>()
    let lap: [number, number] | undefined
    for (let k = 0; k < group.length; k++)
      for (const t of fields[group[k]].list)
        for (let e = t * 3; e < t * 3 + 3; e++) {
          for (const n of beyond(e))
            if (!seen.has(n) && apart(fields[n].rows, rows) < (fields[n].told ? 1e-6 : fields[n].open ? 9 : ALIKE)) {
              seen.add(n)
              group.push(n)
            }
          const p = tri[e]
          let i = ids.get(p)
          if (i === undefined) {
            const [x, y] = [px[p] / 100 + at[0], py[p] / 100 + at[1]],
              [u, v] = [x * c + y * s, y * c - x * s]
            // whole laps are left out: the numbers stay small enough for the graphics card, and the pattern is the same
            lap ??= [Math.round(u / LAP) * LAP, Math.round(v / LAP) * LAP]
            ids.set(p, (i = out.u.length))
            out.u.push(u - lap[0])
            out.v.push(v - lap[1])
          }
          out.id[e] = i
        }
  })
  return { id: out.id, u: Float64Array.from(out.u), v: Float64Array.from(out.v) }
}

/** Lays ground whose rows turn with it: lanes, and gutters lengthwise. */
function bend(
  net: Net,
  list: number[],
  gutter: boolean,
  houses: () => Uint8Array,
  at: [number, number],
  { id, u, v }: { id: Int32Array; u: number[]; v: number[] },
) {
  const { px, py, tri, half } = net
  {
    // 1. which way does each triangle lie?
    const mine = new Map<number, number>(list.map((t, i) => [t, i])),
      way: [number, number][] = [],
      size = list.map(t => {
        const [a, b, c] = [tri[t * 3], tri[t * 3 + 1], tri[t * 3 + 2]]
        return Math.abs((px[b] - px[a]) * (py[c] - py[a]) - (px[c] - px[a]) * (py[b] - py[a])) / 2e4
      })
    {
      let ways: ReturnType<typeof lanes> | undefined
      /** Which way the lane runs. Drawing the picture for it takes a few milliseconds, and most gutters never ask. */
      const lane = (x: number, y: number) => {
        if (!ways) {
          const paved = new Uint8Array(W * W),
            taken = houses()
          for (const t of list) fill(paved, [[0, 1, 2].flatMap(k => [px[tri[t * 3 + k]], py[tri[t * 3 + k]]])], 1)
          for (let i = 0; i < paved.length; i++) if (taken[i]) paved[i] = 0
          ways = lanes(paved)
        }
        return ways(x, y)
      }
      // a strip too thin for the squares of the picture: it runs where its longest edges run
      let c = 0,
        s = 0
      for (const t of list)
        for (let k = 0; k < 3; k++) {
          if (mine.has(Math.floor(half[t * 3 + k] / 3))) continue
          const a = tri[t * 3 + k],
            b = tri[t * 3 + ((k + 1) % 3)],
            dx = px[b] - px[a],
            dy = py[b] - py[a],
            l = Math.hypot(dx, dy) || 1
          c += (dx * dx - dy * dy) / l
          s += (2 * dx * dy) / l
        }
      const e = Math.atan2(s, c) / 2
      /** The longest side a triangle has at the edge of the paving. */
      const beside = (t: number): [number, number] | null => {
        let to: [number, number] | null = null,
          long = 0
        for (let k = 0; k < 3; k++) {
          if (mine.has(Math.floor(half[t * 3 + k] / 3))) continue
          const a = tri[t * 3 + k],
            b = tri[t * 3 + ((k + 1) % 3)],
            l = Math.hypot(px[b] - px[a], py[b] - py[a])
          if (l > long) to = [(px[b] - px[a]) / l, (py[b] - py[a]) / l]
          long = Math.max(long, l)
        }
        return long > 60 ? to : null
      }
      for (const t of list) {
        const x = (px[tri[t * 3]] + px[tri[t * 3 + 1]] + px[tri[t * 3 + 2]]) / 3,
          y = (py[tri[t * 3]] + py[tri[t * 3 + 1]] + py[tri[t * 3 + 2]]) / 3,
          to = (gutter && beside(t)) || (lane(x, y) ?? [Math.cos(e), Math.sin(e)])
        way.push(gutter ? [-to[1], to[0]] : to)
      }
    }
    // 2. from neighbour to neighbour: each goes on where the last one stopped
    const start = new Float64Array(list.length * 2),
      seen = new Uint8Array(list.length),
      join: [number, number, number, number][] = [],
      /** Place of point q in the pattern of triangle i. */
      place = (i: number, q: [number, number]): [number, number] => [
        q[0] * way[i][1] - q[1] * way[i][0] + start[i * 2],
        q[0] * way[i][0] + q[1] * way[i][1] + start[i * 2 + 1],
      ],
      point = (q: number): [number, number] => [px[q] / 100 + (at[0] % LAP), py[q] / 100 + (at[1] % LAP)]
    for (const r of list.map((_, i) => i).sort((a, b) => size[b] - size[a])) {
      if (seen[r]) continue
      seen[r] = 1
      const queue = [r]
      for (let k = 0; k < queue.length; k++) {
        const i = queue[k],
          t = list[i]
        for (let e = t * 3; e < t * 3 + 3; e++) {
          const o = half[e],
            n = o < 0 ? undefined : mine.get(Math.floor(o / 3))
          if (n === undefined) continue
          const a = tri[e],
            b = tri[e % 3 === 2 ? e - 2 : e + 1],
            A = point(a),
            B = point(b),
            m: [number, number] = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]
          let turn = way[i][0] * way[n][0] + way[i][1] * way[n][1]
          if (!seen[n] && Math.abs(turn) >= BEND) {
            seen[n] = 1
            if (turn < 0) {
              way[n] = [-way[n][0], -way[n][1]]
              turn = -turn
            }
            const p = place(i, m),
              q = place(n, m)
            start[n * 2] = p[0] - q[0]
            start[n * 2 + 1] = p[1] - q[1]
            queue.push(n)
          }
          if (!seen[n] || turn < BEND) continue
          // a lane that runs in a ring does not come out even: there the rows meet in a seam as well
          const p = place(i, m),
            q = place(n, m)
          if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 4) join.push([e, o % 3 === 2 ? o - 2 : o + 1, e % 3 === 2 ? e - 2 : e + 1, o])
        }
      }
    }
    // 3. corners that belong together become one point …
    const up = new Map<number, number>(),
      top = (c: number): number => {
        let r = c
        for (let n = up.get(r); n !== undefined; n = up.get(r)) r = n
        if (r !== c) up.set(c, r)
        return r
      }
    for (const [a, b, c, d] of join)
      for (const [p, q] of [
        [a, b],
        [c, d],
      ]) {
        const x = top(p),
          y = top(q)
        if (x !== y) up.set(x, y)
      }
    const first = u.length,
      many: number[] = []
    list.forEach((t, i) => {
      for (let k = 0; k < 3; k++) {
        const c = t * 3 + k,
          r = top(c)
        if (id[r] < 0) {
          id[r] = u.length
          u.push(0)
          v.push(0)
          many.push(0)
        }
        id[c] = id[r]
        const p = place(i, point(tri[c])),
          n = id[r]
        u[n] += p[0]
        v[n] += p[1]
        many[n - first]++
      }
    })
    for (let i = first; i < u.length; i++) {
      u[i] /= many[i - first]
      v[i] /= many[i - first]
    }
    // 4. … and are moved until every stone has its own size again as nearly as possible. Where nothing bends they are there already
    {
      relax(net, list, id, u, first, i => [way[i][1], -way[i][0]])
      relax(net, list, id, v, first, i => way[i], gutter ? undefined : meetings(net, list, mine, id, v))
      if (gutter) {
        let low = Infinity,
          high = -Infinity
        for (let i = first; i < v.length; i++) {
          low = Math.min(low, v[i])
          high = Math.max(high, v[i])
        }
        // whole rows fill it, a finger less than whole ones, so that no sliver of the next row shows at the rim
        const middle = (low + high) / 2,
          count = Math.max(1, Math.round((high - low) / ROW)),
          onto = (Math.round(middle / ROW) + (count % 2 ? 0.5 : 0)) * ROW, // an odd number of rows has a stone in the middle, an even one a joint
          fit = Math.min(1.25, ((count - 0.12) * ROW) / Math.max(0.01, high - low))
        for (let i = first; i < v.length; i++) v[i] = onto + (v[i] - middle) * fit
      }
    }
  }
}

/** Where a lane crosses the border of the block its rows have to meet those next door. Both blocks know the same two ends of the crossing and the
 *  same two kerbs that run through them, so both can say where a joint lies. Returns for every point there how far across the rows it belongs. */
function meetings({ px, py, tri, half }: Net, list: number[], mine: Map<number, number>, id: Int32Array, v: number[]): Map<number, number> {
  const out = new Map<number, number>(),
    rims = new Map<number, [number, number][]>(), // the kerbs through a point, as directions doubled so that both ways count the same
    cuts: [number, number, number, number][] = [] // corner and point at both ends of an edge on the border
  for (const t of list)
    for (let e = t * 3; e < t * 3 + 3; e++) {
      const f = e % 3 === 2 ? e - 2 : e + 1,
        [p, q] = [tri[e], tri[f]]
      if (half[e] < 0) cuts.push([e, p, f, q])
      else if (!mine.has(Math.floor(half[e] / 3))) {
        const a = 2 * Math.atan2(py[q] - py[p], px[q] - px[p])
        for (const k of [p, q]) rims.set(k, [...(rims.get(k) ?? []), [Math.cos(a), Math.sin(a)]])
      }
    }
  while (cuts.length) {
    const chain = [cuts.pop()!],
      held = new Set([chain[0][1], chain[0][3]])
    for (let i = 0; i < cuts.length; i++)
      if (held.has(cuts[i][1]) || held.has(cuts[i][3])) {
        const [c] = cuts.splice(i, 1)
        chain.push(c)
        held.add(c[1]).add(c[3])
        i = -1
      }
    const ends = [...held].filter(k => rims.has(k)),
      w = ends.flatMap(k => rims.get(k)!).reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0])
    if (ends.length !== 2 || Math.hypot(...w) < 1.8) continue // the corner of a square, or kerbs that do not agree
    const [A, B] = ends,
      a = Math.atan2(w[1], w[0]) / 2,
      far = (k: number) => ((px[k] - (px[A] + px[B]) / 2) * Math.cos(a) + (py[k] - (py[A] + py[B]) / 2) * Math.sin(a)) / 100,
      [e, p, f, q] = chain.find(([, p, , q]) => Math.abs(far(p) - far(q)) > 0.05) ?? chain[0],
      way = (v[id[f]] - v[id[e]]) * (far(q) - far(p)) < 0 ? -1 : 1,
      rows = Math.round((v[id[e]] - way * far(p)) / ROW) * ROW
    for (const [e, p, f, q] of chain) {
      out.set(id[e], rows + way * far(p))
      out.set(id[f], rows + way * far(q))
    }
  }
  return out
}

/** Finds the heights over the points that rise in every triangle as `rise` says, or as nearly as they can: least squares, by conjugate gradients.
 *  `fixed`: points that have to be at a certain height. */
function relax(
  { px, py, tri }: Net,
  list: number[],
  id: Int32Array,
  x: number[],
  first: number,
  rise: (i: number) => [number, number],
  fixed?: Map<number, number>,
) {
  const n = x.length - first,
    own = new Float64Array(n),
    pull = new Float64Array(n),
    parts: [number, number, number, number, number, number][] = [] // three points, and how strongly each pair hangs together
  list.forEach((t, i) => {
    const c = [0, 1, 2].map(k => tri[t * 3 + k]),
      p = [0, 1, 2].map(k => id[t * 3 + k] - first),
      double = ((px[c[1]] - px[c[0]]) * (py[c[2]] - py[c[0]]) - (px[c[2]] - px[c[0]]) * (py[c[1]] - py[c[0]])) / 1e4
    if (Math.abs(double) < 1e-4) return
    const g = [0, 1, 2].map(k => {
        const a = c[(k + 1) % 3],
          b = c[(k + 2) % 3]
        return [(py[a] - py[b]) / 100 / double, (px[b] - px[a]) / 100 / double]
      }),
      area = Math.abs(double) / 2,
      r = rise(i),
      with2 = (a: number, b: number) => area * (g[a][0] * g[b][0] + g[a][1] * g[b][1])
    for (let k = 0; k < 3; k++) {
      own[p[k]] += with2(k, k)
      pull[p[k]] += area * (g[k][0] * r[0] + g[k][1] * r[1])
    }
    parts.push([p[0], p[1], p[2], with2(0, 1), with2(1, 2), with2(2, 0)])
  })
  for (const [i, to] of fixed ?? []) {
    own[i - first] += 1e3
    pull[i - first] += 1e3 * to
  }
  const times = (a: Float64Array) => {
      const o = new Float64Array(n)
      for (let i = 0; i < n; i++) o[i] = own[i] * a[i]
      for (const [p, q, r, pq, qr, rp] of parts) {
        o[p] += pq * a[q] + rp * a[r]
        o[q] += pq * a[p] + qr * a[r]
        o[r] += qr * a[q] + rp * a[p]
      }
      return o
    },
    now = Float64Array.from({ length: n }, (_, i) => x[first + i]),
    left = times(now).map((k, i) => pull[i] - k),
    ready = left.map((k, i) => (own[i] ? k / own[i] : 0)),
    go = Float64Array.from(ready)
  let rz = left.reduce((a, k, i) => a + k * ready[i], 0)
  for (let round = 0; round < 60 && rz > 1e-7 * n; round++) {
    const q = times(go),
      step = rz / (go.reduce((a, k, i) => a + k * q[i], 0) || 1)
    for (let i = 0; i < n; i++) {
      now[i] += step * go[i]
      left[i] -= step * q[i]
      ready[i] = own[i] ? left[i] / own[i] : 0
    }
    const next = left.reduce((a, k, i) => a + k * ready[i], 0)
    for (let i = 0; i < n; i++) go[i] = ready[i] + (next / rz) * go[i]
    rz = next
  }
  for (let i = 0; i < n; i++) x[first + i] = now[i]
}
