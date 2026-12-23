// What traffic and road works leave on a street: worn lanes, tar seams, mended trenches, manholes, drips of oil.
// Everything follows the surveyed middle line of the road, the way real trenches and lanes do.
import type { Mesh, Paint, V2, V3 } from './mesh.ts'
import { mitres, ribbon, type Random } from './shapes.ts'
import type { Stains } from './stains.ts'
import type { Surface, Survey } from './types.ts'

export type Street = {
  /** Which carriageway lies at a point of the block, if any. */ on: (x: number, y: number) => Surface | null
  z: (x: number, y: number) => number
  over: Mesh
  stains: Stains
  r: Random
}
const STEP = 3,
  /** How strongly traffic marks a road, by its class on the map. */ BUSY: Record<string, number> = {
    primary: 1,
    secondary: 0.9,
    tertiary: 0.75,
    residential: 0.55,
    living_street: 0.35,
    service: 0.35,
  },
  MENDED: Paint[] = [
    { mat: 'asphalt', tint: '#414246' },
    { mat: 'asphalt', tint: '#4b4c50' },
    { mat: 'asphalt', tint: '#5d5e61' },
    { mat: 'asphalt-old', tint: '#6b6b6c' },
  ]

/** Points every `STEP` metres along a surveyed line given in centimetres. */
function pace(p: readonly number[]): V2[] {
  const o: V2[] = []
  let left = 0
  for (let i = 0; i + 3 < p.length; i += 2) {
    const [x, y, X, Y] = [p[i] / 100, p[i + 1] / 100, p[i + 2] / 100, p[i + 3] / 100],
      l = Math.hypot(X - x, Y - y)
    let d = left
    for (; d < l; d += STEP) o.push([x + ((X - x) * d) / l, y + ((Y - y) * d) / l])
    left = d - l
  }
  return o
}
const middle = (l: number[]) => l.sort((a, b) => a - b)[l.length >> 1]

export function wearRoads(s: Survey, { on, z, over, stains, r }: Street) {
  const up = (x: number, y: number) => z(x, y) + 0.011,
    ground = (l: V2[]) => l.map((q): V3 => [q[0], q[1], z(q[0], q[1])])
  for (const road of s.roads) {
    const p = pace(road.p),
      n = mitres(p, false),
      side = (i: number, d: number): V2 => [p[i][0] + n[i][0] * d, p[i][1] + n[i][1] * d],
      tar = (i: number, d: number) => on(...side(i, d)) === 'asphalt',
      reach = (i: number, k: number) => {
        let d = 0.5
        while (d < 9 && on(...side(i, d * k))) d += 0.5
        return d - 0.25
      },
      open = p.flatMap((_, i) => (on(...p[i]) ? [i] : []))
    if (open.length < 4) continue
    const L = middle(open.map(i => reach(i, -1))),
      R = middle(open.map(i => reach(i, 1))),
      W = L + R,
      mid = (R - L) / 2,
      busy = BUSY[road.c] ?? 0.5
    /** Calls `f` with every unbroken stretch where `ok` holds. */
    const stretches = (ok: (i: number) => boolean, f: (l: number[]) => void) => {
      let l: number[] = []
      for (let i = 0; i <= p.length; i++)
        if (i < p.length && ok(i)) l.push(i)
        else {
          if (l.length > 2) f(l)
          l = []
        }
    }
    const inside = (q: V2) => q[0] > 2 * STEP && q[0] < 250 - 2 * STEP && q[1] > 2 * STEP && q[1] < 250 - 2 * STEP

    const lanes = W < 4.4 ? 1 : Math.max(2, Math.round(W / 3.4))
    for (let k = 0; k < lanes; k++) {
      const d = mid - W / 2 + (W * (k + 0.5)) / lanes
      stretches(
        i => !!on(...side(i, d - 0.9)) && !!on(...side(i, d + 0.9)),
        l => {
          const path = l.map(i => side(i, d))
          stains.strip('lane', path, -1.35, 1.35, up, busy, [inside(path[0]), inside(path[path.length - 1])])
        },
      )
    }

    /** A mended piece along `path`: other asphalt, with tar poured into the joint around it. */
    const mend = (path: V2[], half: number) => {
      const o = mitres(path, false),
        edge = (k: number) => path.map((q, i): V2 => [q[0] + o[i][0] * half * k, q[1] + o[i][1] * half * k]),
        [a, b] = [edge(-1), edge(1)]
      if (![...a, ...b].every(q => on(...q) === 'asphalt')) return
      ribbon(over, ground(path), half * 2, r.pick(MENDED), 0.006)
      const tarred = r.range(0.35, 1)
      for (const l of [a, b, [a[0], b[0]], [a[a.length - 1], b[b.length - 1]]] as V2[][])
        stains.strip('seam', l, -0.03, 0.03, up, tarred, [false, false])
    }
    stretches(
      i => tar(i, mid) && tar(i, mid - W / 2 + 0.8) && tar(i, mid + W / 2 - 0.8),
      l => {
        const first = l[0],
          count = l.length,
          at = (k: number) => first + Math.max(0, Math.min(count - 1, Math.round(k)))
        // the joint between the two halves the paver laid
        if (W > 4.6)
          for (let k = r.range(0, 5); k + 3 < count;) {
            const m = Math.min(count - k, r.range(3, 14)),
              d = mid + r.range(-0.2, 0.2)
            stains.strip(
              'seam',
              Array.from({ length: Math.floor(m) }, (_, j) => side(at(k + j), d + r.range(-0.03, 0.03))),
              -0.028,
              0.028,
              up,
              r.range(0.4, 1),
            )
            k += m + r.range(1, 9)
          }
        // cracks across, mended with tar
        for (let k = r.range(1, 6); k < count; k += r.range(2.5, 13)) {
          const i = at(k),
            t: V2 = [-n[i][1], n[i][0]],
            whole = r.chance(0.4),
            from = r.chance(0.5) ? -L + 0.4 : R - 0.4,
            to = whole ? -from + 2 * mid : mid + r.range(-0.8, 0.8),
            m = Math.ceil(Math.abs(to - from) / 0.4)
          let drift = 0,
            turn = r.range(-0.15, 0.15)
          const path = Array.from({ length: m + 1 }, (_, j): V2 => {
            turn = turn * 0.8 + r.range(-0.12, 0.12)
            drift += turn
            const q = side(i, from + ((to - from) * j) / m)
            return [q[0] + t[0] * drift, q[1] + t[1] * drift]
          })
          if (path.every(q => on(...q))) stains.strip('seam', path, -0.02, 0.02, up, r.range(0.3, 0.9))
        }
        // trenches for pipes: along one side, or across to a house
        for (let k = r.range(2, 16); k + 2 < count; k += r.range(9, 26)) {
          const kind = r.weighted([
            ['along', 3],
            ['across', 4],
            ['spot', 5],
          ] as const)
          if (kind === 'along') {
            const d = (r.chance(0.5) ? 1 : -1) * r.range(0.25, 0.36) * W + mid,
              m = Math.min(count - k, r.range(3, 11))
            mend(
              Array.from({ length: Math.floor(m) }, (_, j) => side(at(k + j), d)),
              r.range(0.35, 0.6),
            )
          } else if (kind === 'across') {
            const i = at(k),
              e = r.chance(0.5) ? 1 : -1,
              a = mid + e * (W / 2 - 0.55),
              b = mid + (r.chance(0.3) ? -e * (W / 2 - 0.55) : e * r.range(-0.3, 0.6)),
              m = Math.max(1, Math.ceil(Math.abs(b - a) / 2))
            mend(
              Array.from({ length: m + 1 }, (_, j) => side(i, a + ((b - a) * j) / m)),
              r.range(0.35, 0.65),
            )
          } else {
            const i = at(k),
              q = side(i, mid + r.range(-0.36, 0.36) * W),
              h = r.range(0.4, 1.3)
            mend(
              [
                [q[0] - n[i][1] * h, q[1] + n[i][0] * h],
                [q[0] + n[i][1] * h, q[1] - n[i][0] * h],
              ],
              r.range(0.35, 0.8),
            )
          }
        }
        // the sewer runs below the middle
        for (let k = r.range(2, 12); k < count; k += r.range(8, 17)) manhole(side(at(k), mid + r.range(-0.5, 0.5)))
        for (let k = r.range(0, 6); k < count; k += r.range(1.5, 9))
          oil(side(at(k), mid + r.range(-0.4, 0.4) * W), r.range(0.12, 0.35), r.range(0.3, 0.8))
      },
    )
  }
  // below the engines of parked cars, to be seen once somebody drives one away
  for (const [x, y, b, seed] of s.cars) {
    if (seed % 5 > 2) continue
    const w = (b * Math.PI) / 180,
      d = seed % 2 ? 1.3 : -1.3
    oil([x / 100 + Math.sin(w) * d, y / 100 + Math.cos(w) * d], 0.2 + (seed % 7) * 0.045, 0.45 + (seed % 3) * 0.2)
  }

  function oil([x, y]: V2, R: number, strength: number) {
    const at = (a: number, b: number): V3 => [x + a * R, y + b * R, up(x + a * R, y + b * R)]
    stains.quad('oil', [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)], R * 2, R * 2, strength)
  }
  function manhole([x, y]: V2) {
    const ring = Array.from({ length: 18 }, (_, k): V3 => {
      const w = (k / 18) * Math.PI * 2,
        X = x + Math.cos(w) * 0.34,
        Y = y + Math.sin(w) * 0.34
      return [X, Y, z(X, Y) + 0.008]
    })
    if (!ring.every(q => on(q[0], q[1]))) return
    over.face(ring, { mat: 'metal', tint: '#4b4a48' })
    over.face(
      ring.map((v): V3 => [x + (v[0] - x) * 0.74, y + (v[1] - y) * 0.74, v[2] + 0.002]),
      { mat: 'concrete', tint: '#6a6864' },
    )
    oil([x, y], 0.75, 0.45)
  }
}
