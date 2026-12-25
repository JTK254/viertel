// Everything that stands on the ground: street furniture, hedges, fences, bridges, and where trees, cars and bicycles go.
import { Mesh, type Paint, type V2, type V3 } from './mesh.ts'
import { box, facing, lathe, mitres, random, sweep, tube } from './shapes.ts'
import type { Ground } from './ground.ts'
import { SURFACE_CODE } from './ground.ts'
import type { Out, Site } from './building.ts'
import { PROPS, propModel } from './props.ts'
import type { Instances } from './block.ts'
import type { Recipe, Survey } from './types.ts'
import { SPECIES, speciesOf } from './species.ts'
import { lilyPads, reedTuft } from './shore.ts'
import { plantBed } from './beds.ts'

type P2 = [number, number]
const cmPath = (p: number[]): P2[] => {
  const o: P2[] = []
  for (let i = 0; i + 1 < p.length; i += 2) o.push([p[i] / 100, p[i + 1] / 100])
  return o
}
/** Splits a line into steps of at most `d` metres. */
const steps = (p: P2[], d: number): P2[] =>
  p.flatMap((q, i): P2[] => {
    if (!i) return [q]
    const a = p[i - 1],
      n = Math.max(1, Math.ceil(Math.hypot(q[0] - a[0], q[1] - a[1]) / d))
    return Array.from({ length: n }, (_, k): P2 => [a[0] + ((q[0] - a[0]) * (k + 1)) / n, a[1] + ((q[1] - a[1]) * (k + 1)) / n])
  })
/** How far a place is from the middle line of a surveyed bridge, seen from above, in metres. */
export const toBridge = (b: Survey['bridges'][number], x: number, y: number) => {
  let d = 1e9
  for (let i = 3; i + 2 < b.p.length; i += 3) {
    const [a, c, e, f] = [b.p[i - 3], b.p[i - 2], b.p[i], b.p[i + 1]].map(v => v / 100),
      [dx, dy] = [e - a, f - c],
      t = Math.max(0, Math.min(1, ((x - a) * dx + (y - c) * dy) / (dx * dx + dy * dy || 1)))
    d = Math.min(d, Math.hypot(a + dx * t - x, c + dy * t - y))
  }
  return d
}

export function furnish(s: Survey, r: Recipe | undefined, g: Ground, site: Site, out: Out, over: Mesh): Instances {
  const { m, hit, clear, fine } = out,
    inst: Instances = { trees: [], cars: [], bikes: [] },
    rnd = random(s.id + 'f'),
    away = (l: readonly (readonly [number, number, number])[] | undefined, x: number, y: number) =>
      !l?.some(q => Math.hypot(q[0] - x, q[1] - y) < q[2])
  m.solid = false
  void over
  const solid = (at: V3, w: number, d: number, h: number, turn = 0) => {
    hit.solid = true
    box(hit, at, w, d, h, turn, 'plain')
  }

  // ---- props
  const props = [
    ...s.props.filter(p => away(r?.removeProps, p[1] / 100, p[2] / 100)).map(p => [p[0], p[1] / 100, p[2] / 100, p[3], p[4]] as const),
    ...(r?.props ?? []),
  ]
  for (const [i, [kind, x, y, bearing, extra]] of props.entries()) {
    if (x < 0 || y < 0 || x >= 250 || y >= 250) continue
    const z = g.z(x, y),
      turn = facing(bearing)
    if (kind === 'bikes') {
      // a row of hoops along the bearing, most of them in use: this is Münster
      const n = Math.max(2, Math.min(24, Math.round(+(extra ?? 8) / 2))),
        a = (bearing * Math.PI) / 180,
        dx = Math.sin(a),
        dy = Math.cos(a)
      for (let k = 0; k < n; k++) {
        const o = (k - (n - 1) / 2) * 0.8,
          X = x + dx * o,
          Y = y + dy * o
        if (site.taken(X, Y, z + 1)) continue
        const Z = g.z(X, Y)
        if (fine) {
          m.append(propModel('hoop', 0), [X, Y, Z], facing(bearing + 90))
        }
        for (const e of [-1, 1])
          if (rnd.chance(0.62))
            inst.bikes.push(
              X + dx * e * 0.2,
              Y + dy * e * 0.2,
              Z,
              (bearing + 90 + (rnd.chance(0.5) ? 180 : 0) + rnd.range(-6, 6)) % 360,
              Math.floor(rnd() * 256),
            )
      }
      continue
    }
    const p = PROPS[kind]
    if (!p) {
      if (r?.props?.some(q => q[0] === kind)) throw new Error(`block ${s.id}: recipe uses unknown prop "${kind}"`)
      continue
    }
    if (fine || (p.hit && p.hit[2] > 2.5)) m.append(propModel(kind, i, extra), [x, y, z - 0.01], turn)
    if (fine && p.hit) solid([x, y, z - 0.1], p.hit[0], p.hit[1], p.hit[2] + 0.1, turn)
    if (fine && kind === 'bus-stop') {
      const c = Math.cos(turn),
        n = Math.sin(turn),
        q = (u: number, v: number, h: number): V3 => [x + u * c - v * n, y + u * n + v * c, z + h]
      clear.face([q(-1.8, 1.05, 0.25), q(1.8, 1.05, 0.25), q(1.8, 1.05, 2.3), q(-1.8, 1.05, 2.3)], 'plain')
      clear.face([q(-1.85, 0.1, 0.25), q(-1.85, 1.02, 0.25), q(-1.85, 1.02, 2.3), q(-1.85, 0.1, 2.3)], 'plain')
      solid(q(0, 1.05, 0), 3.7, 0.1, 2.4, turn)
    }
  }

  if (fine) streetSigns(s, g, site, out)

  // ---- reeds stand in the shallows on both sides of the line, lilies float; paths and gaps stay free
  const shore = (l: { k: string; h: number; w: number; p: P2[] }) => {
    const reeds = l.k === 'reeds',
      d = reeds ? 0.42 : 0.8,
      path = steps(l.p, d),
      rows = Math.max(1, Math.round(l.w / d)),
      wave = rnd() * 9
    for (const [i, q] of path.entries()) {
      const a = path[Math.max(0, i - 1)],
        b = path[Math.min(path.length - 1, i + 1)],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        full = Math.sin(i * d * 0.37 + wave) + Math.sin(i * d * 0.113 + wave * 2) > -1.15
      for (let k = 0; k < rows; k++) {
        const o = ((k + 0.5) / rows - 0.5) * l.w + rnd.range(-0.3, 0.3) * d,
          f = rnd.range(-0.4, 0.4) * d,
          x = q[0] + ((b[0] - a[0]) * f - (b[1] - a[1]) * o) / L,
          y = q[1] + ((b[1] - a[1]) * f + (b[0] - a[0]) * o) / L
        if (!full || !rnd.chance(reeds ? 0.8 : 0.72) || x < 0 || y < 0 || x >= 250 || y >= 250) continue
        const c = g.codeAt(x, y),
          wet = c === SURFACE_CODE.water
        if (reeds ? wet || c >= SURFACE_CODE.forest || c === SURFACE_CODE.grass : wet) {
          if (reeds) reedTuft(m, x, y, g.z(x, y), l.h * (0.8 + 0.25 * Math.sin(i * 0.6 + k)), rnd)
          else lilyPads(m, x, y, g.z(x, y), 4, 0.62, rnd)
        }
      }
    }
  }

  if (fine)
    for (const [i, b] of (r?.beds ?? []).entries()) {
      const q = random(`${s.id}bed${i}`)
      plantBed(
        m,
        b,
        g.z,
        q,
        (x, y) => !props.some(p => p[0] !== 'rock' && Math.abs(p[1] - x) < 0.9 && Math.abs(p[2] - y) < 0.9),
        (x, y, h) => {
          if (!site.taken(x, y, g.z(x, y) + 0.5))
            inst.trees.push(x, y, g.z(x, y), h, h * 0.55, SPECIES.indexOf('shrub'), Math.floor(q() * 4096))
        },
      )
    }

  // ---- hedges, walls, fences
  const lines = [
    ...s.lines
      .map(l => {
        const o = { k: l.k as string, h: l.h / 100, w: l.w / 100, look: undefined as string | undefined, p: cmPath(l.p) }
        for (const e of r?.lineEdits ?? [])
          if ((!e.k || e.k === l.k) && steps(o.p, 1).some(q => Math.hypot(q[0] - e.at[0], q[1] - e.at[1]) < e.r)) {
            o.h = e.h ?? o.h
            o.w = e.w ?? o.w
            o.look = e.look ?? o.look
          }
        return o
      })
      .filter(l => l.h > 0),
    ...(r?.lines ?? []).map(l => ({ k: l.k as string, h: l.h, w: l.w ?? 0.3, look: l.look as string | undefined, p: l.p as P2[] })),
  ]
  for (const l of lines) {
    if (l.p.length < 2) continue
    if (l.k === 'reeds' || l.k === 'lilies') {
      if (fine) shore(l)
      continue
    }
    const path = steps(l.p, l.k === 'hedge' ? 1.1 : l.k === 'chain' ? 4.2 : 2.5),
      z = path.map(q => g.z(q[0], q[1])),
      closed = Math.hypot(path[0][0] - path[path.length - 1][0], path[0][1] - path[path.length - 1][1]) < 0.05,
      off = mitres(path, false)
    if (fine)
      for (let i = 1; i < path.length; i++) {
        const a = path[i - 1],
          b = path[i],
          L = Math.hypot(b[0] - a[0], b[1] - a[1])
        if (l.k === 'chain')
          solid([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (z[i] + z[i - 1]) / 2], L, 0.06, l.h * 0.55, Math.atan2(b[1] - a[1], b[0] - a[0]))
        else if (l.k !== 'hedge' || l.h > 0.5)
          solid(
            [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (z[i] + z[i - 1]) / 2 - 0.2],
            L,
            Math.max(0.12, l.w),
            l.h + 0.2,
            Math.atan2(b[1] - a[1], b[0] - a[0]),
          )
      }
    if (l.k === 'hedge') {
      const w = Math.max(0.5, l.w) / 2,
        prof: V2[] = [
          [w * 0.98, -0.05],
          [w, l.h * 0.88],
          [w * 0.82, l.h],
          [0, l.h * 1.015],
          [-w * 0.82, l.h],
          [-w, l.h * 0.88],
          [-w * 0.98, -0.05],
        ],
        // nine throws a point, the last two for the shoots: with fewer, every car and lamp after the hedge would become another one
        j = path.map(() => Array.from({ length: 9 }, () => rnd.range(-0.035, 0.035))),
        // leaves keep their size: along the hedge and up its sides they are counted in metres
        up = prof.map(() => 0),
        along = path.map(q => (q[0] + q[1]) % 1), // no two hedges begin with the same leaf
        tint = rnd.pick(['#36471f', '#324320', '#3b4b22'])
      for (let k = 1; k < prof.length; k++) up[k] = up[k - 1] + Math.hypot(prof[k][0] - prof[k - 1][0], prof[k][1] - prof[k - 1][1])
      for (let i = 1; i < path.length; i++) along[i] = along[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1])
      m.paint({ mat: 'foliage', tint })
      m.sheet(prof.length, path.length, (k, i) => {
        const q = path[i],
          o = off[i],
          d = prof[k][0] + j[i][k],
          rise = k > 1 && k < 5 ? 0.9 : k === 1 || k === 5 ? 0.5 : 0.05,
          side = Math.sign(prof[k][0]) * Math.sqrt(1 - rise * rise)
        return {
          p: [q[0] + o[0] * d, q[1] + o[1] * d, z[i] + prof[k][1] + j[i][k] * 0.8],
          n: [o[0] * side, o[1] * side, rise],
          u: along[i],
          v: up[k],
        }
      })
      // shoots that have grown since the last cut stand up here and there on the outer hand's breadth of the top. The engine cuts them out: v is how far they stick out
      if (fine) {
        over.paint({ mat: 'foliage', tint })
        for (const k of [2, 4])
          for (const turn of [0, 1]) {
            const s = Math.sign(prof[k][0]),
              rows = path.map((q, i) =>
                [-0.02, 0.09].map(h => {
                  const d = prof[k][0] + j[i][k] + s * (h * 0.35 - Math.min(w * 0.7, 0.1 + 2.6 * j[i][k === 2 ? 7 : 8]))
                  return over.vert(
                    q[0] + off[i][0] * d,
                    q[1] + off[i][1] * d,
                    z[i] + prof[k][1] + j[i][k] * 0.8 + h,
                    off[i][0] * s * 0.5,
                    off[i][1] * s * 0.5,
                    0.86,
                    along[i],
                    Math.max(0, h),
                  )
                }),
              )
            for (let i = 1; i < rows.length; i++) {
              const [a, b, c, d] = [...rows[i - 1], ...rows[i]]
              if (turn) (over.tri(a, d, b), over.tri(a, c, d))
              else (over.tri(a, b, d), over.tri(a, d, c))
            }
          }
      }
      if (!closed)
        for (const e of [0, path.length - 1]) {
          const ring = prof.map((q, k): V3 => [
            path[e][0] + off[e][0] * (q[0] + j[e][k]),
            path[e][1] + off[e][1] * (q[0] + j[e][k]),
            z[e] + q[1] + j[e][k] * 0.8,
          ])
          m.face(e ? ring.reverse() : ring)
        }
    } else if (l.k === 'wall') {
      const w = Math.max(0.24, l.w) / 2,
        p3 = path.map((q, i): V3 => [q[0], q[1], z[i]]),
        any = rnd.chance(0.6),
        mat: Paint = l.look === 'brick' || (!l.look && any) ? { mat: 'brick', tint: '#7a4538' } : { mat: 'ashlar', tint: '#b9ab8e' }
      sweep(
        m,
        p3,
        [
          [w, -0.3],
          [w, l.h],
          [-w, l.h],
          [-w, -0.3],
        ],
        0,
        mat,
        false,
      )
      if (fine)
        sweep(
          m,
          p3,
          [
            [w + 0.05, l.h],
            [w + 0.05, l.h + 0.07],
            [-w - 0.05, l.h + 0.07],
            [-w - 0.05, l.h],
          ],
          0,
          { mat: 'stone', tint: '#aaa08c' },
          false,
        )
    } else if (l.k === 'guard_rail') {
      const p3 = path.map((q, i): V3 => [q[0], q[1], z[i]])
      sweep(
        m,
        p3,
        [
          [0.04, 0.45],
          [0.09, 0.52],
          [0.03, 0.6],
          [0.09, 0.68],
          [0.04, 0.75],
          [0.02, 0.75],
          [0.02, 0.45],
        ],
        0,
        { mat: 'metal', tint: '#a3a8a9' },
      )
      if (fine)
        for (const [i, q] of path.entries())
          if (i % 2 === 0) box(m, [q[0], q[1], z[i]], 0.1, 0.06, 0.7, 0, { mat: 'metal', tint: '#8d9293' })
    } else if (l.k === 'chain') {
      chain(m, path, z, l.h, fine)
      if (fine) for (const [i, q] of path.entries()) solid([q[0], q[1], z[i] - 0.1], 0.3, 0.3, l.h + 0.1)
    } else fence(m, path, z, l.h, l.k === 'rail' ? 1 : 0.115, fine)
  }

  // ---- bridges
  for (const b of s.bridges) {
    // deck, rails and what carries people go together
    if (r?.removeBridges?.some(([x, y, R]) => toBridge(b, x, y) < R)) continue
    const p: V3[] = []
    for (let i = 0; i + 2 < b.p.length; i += 3) p.push([b.p[i] / 100, b.p[i + 1] / 100, b.p[i + 2] / 100 + 0.05])
    if (p.length < 2) continue
    const w = b.w / 200,
      wood = b.s === 'wood',
      big = w > 2.2,
      deck: Paint = wood
        ? { mat: 'wood', tint: '#7d5e40', turn: true }
        : b.s === 'asphalt'
          ? 'asphalt'
          : b.s === 'metal'
            ? 'metal'
            : b.s === 'sett'
              ? { mat: 'cobbles', tint: '#6a6157', turn: true }
              : 'paving',
      T = big ? 0.7 : 0.28,
      side: Paint = wood ? { mat: 'wood', tint: '#5f4730' } : big ? { mat: 'ashlar', tint: '#a99d86' } : { mat: 'metal', tint: '#5f676a' }
    m.solid = true
    sweep(
      m,
      p,
      [
        [w, 0],
        [-w, 0],
      ],
      0,
      deck,
    )
    m.solid = false
    sweep(
      m,
      p,
      [
        [w, -T],
        [w, 0],
      ],
      0,
      side,
    )
    sweep(
      m,
      p,
      [
        [-w, 0],
        [-w, -T],
      ],
      0,
      side,
    )
    sweep(
      m,
      p,
      [
        [-w, -T],
        [w, -T],
      ],
      0,
      side,
    )
    const off = mitres(
      p.map(q => [q[0], q[1]] as V2),
      false,
    )
    for (const e of [-1, 1]) {
      const rail = p.map((q, i): P2 => [q[0] + off[i][0] * (w - 0.08) * e, q[1] + off[i][1] * (w - 0.08) * e]),
        zz = p.map(q => q[2])
      if (big && !wood) {
        const q3 = rail.map((q, i): V3 => [q[0], q[1], zz[i]])
        sweep(
          m,
          q3,
          [
            [0.16, -0.1],
            [0.16, 0.95],
            [-0.16, 0.95],
            [-0.16, -0.1],
          ],
          0,
          { mat: 'ashlar', tint: '#b3a78e' },
        )
        sweep(
          m,
          q3,
          [
            [0.22, 0.95],
            [0.22, 1.05],
            [-0.22, 1.05],
            [-0.22, 0.95],
          ],
          0,
          { mat: 'stone', tint: '#c2b69c' },
        )
      } else {
        const f = steps(rail, 1.6),
          z3 = f.map(q => {
            let bd = 1e9,
              h = zz[0]
            for (let i = 1; i < rail.length; i++) {
              const a = rail[i - 1],
                c = rail[i],
                dx = c[0] - a[0],
                dy = c[1] - a[1],
                t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))),
                d = Math.hypot(a[0] + dx * t - q[0], a[1] + dy * t - q[1])
              if (d < bd) {
                bd = d
                h = zz[i - 1] + (zz[i] - zz[i - 1]) * t
              }
            }
            return h
          })
        fence(m, f, z3, 1.1, wood ? 0.4 : 0.115, fine, wood)
      }
      for (let i = 1; i < rail.length; i++) {
        const a = rail[i - 1],
          c = rail[i]
        solid(
          [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (zz[i] + zz[i - 1]) / 2],
          Math.hypot(c[0] - a[0], c[1] - a[1]),
          0.15,
          1.1,
          Math.atan2(c[1] - a[1], c[0] - a[0]),
        )
      }
    }
  }

  // ---- trees, cars
  const plant = (x: number, y: number, h: number, rad: number, genus: string | 0) => {
    if (site.taken(x, y, g.z(x, y) + 1.5)) return
    const z = g.z(x, y) - 0.06,
      seed = Math.floor(random(Math.round(x * 100) * 7919 + Math.round(y * 100))() * 65536),
      code = g.codeAt(x, y)
    if (code === SURFACE_CODE.water) return
    const sp = speciesOf(genus, h, rad, seed, code === SURFACE_CODE.forest || code === SURFACE_CODE.scrub)
    inst.trees.push(x, y, z, h, rad, sp, seed)
    if (fine) solid([x, y, z - 0.1], 0.1 + h * 0.018, 0.1 + h * 0.018, 2.6, seed)
    if (fine && code <= 4) {
      const R = 0.75
      for (const [q, t] of [
        [R, 0.5],
        [R * 0.8, 0.25],
      ])
        (void q, void t)
      m.face(
        [
          [x - R, y - R, z + 0.075],
          [x + R, y - R, z + 0.075],
          [x + R, y + R, z + 0.075],
          [x - R, y + R, z + 0.075],
        ],
        { mat: 'soil', tint: '#5b4a38' },
      )
    } // open pit in the pavement
  }
  for (const [x, y, h, rad, genus] of s.trees) {
    const X = x / 100,
      Y = y / 100
    if (away(r?.trees?.remove, X, Y)) plant(X, Y, h / 10, rad / 10, (r?.trees?.set?.[`${x},${y}`] ?? genus) as string | 0)
  }
  for (const [x, y, h, rad, genus] of r?.trees?.add ?? []) plant(x, y, h, rad, genus ?? 0)
  const stood: [number, number, number][] = [],
    park = (x: number, y: number, b: number, seed: number) => {
      // never two cars in one bay
      for (const [X, Y, B] of stood) {
        const dx = x - X,
          dy = y - Y,
          a = (B * Math.PI) / 180,
          along = Math.abs(dx * Math.sin(a) + dy * Math.cos(a)),
          across = Math.abs(dx * Math.cos(a) - dy * Math.sin(a)),
          same = Math.abs(Math.cos(((b - B) * Math.PI) / 180)) > 0.8
        if (along < (same ? 4.7 : 3.4) && across < (same ? 2.05 : 3.4)) return
      }
      stood.push([x, y, b])
      inst.cars.push(x, y, g.z(x, y), b, seed)
    }
  // the look comes from the place: the shared row of random numbers is at another point in the far form, which leaves out small things
  for (const [x, y, b] of r?.cars ?? []) park(x, y, b, Math.floor(random(Math.round(x * 100) * 7919 + Math.round(y * 100))() * 65536))
  for (const [x, y, b, seed] of s.cars) if (away(r?.noCars, x / 100, y / 100)) park(x / 100, y / 100, b, seed)
  return inst
}

/** A post with the names of both streets where two named streets meet, on the first free bit of pavement beside the junction. */
function streetSigns(s: Survey, g: Ground, site: Site, { m, signs }: Out) {
  const roads = s.roads.filter(r => r.n && !/footway|path|cycleway|steps|track/.test(r.c)).map(r => ({ n: r.n, p: cmPath(r.p) })),
    done: [string, P2, P2][] = [],
    BESIDE = [0, 0.3, -0.3],
    apart = (a: P2, b: P2) => Math.hypot(a[0] - b[0], a[1] - b[1]),
    free = (q: P2) => {
      const [x, y] = q,
        c = g.codeAt(x, y)
      return (
        x > 1 &&
        y > 1 &&
        x < 249 &&
        y < 249 &&
        c !== SURFACE_CODE.asphalt &&
        c !== SURFACE_CODE.water &&
        !g.roadAt(x, y) &&
        // nor right against a wall
        !BESIDE.some(a => BESIDE.some(b => site.taken(x + a, y + b, g.z(x, y) + 1.5))) &&
        done.every(d => apart(d[2], q) > 2.5) // the boards of two posts would cross
      )
    }
  for (const a of roads)
    for (const [e, f] of [
      [0, 1],
      [a.p.length - 1, a.p.length - 2],
    ]) {
      const q = a.p[e],
        q2 = a.p[f]
      if (!q2 || q[0] < 4 || q[1] < 4 || q[0] > 246 || q[1] > 246) continue
      for (const b of roads) {
        if (b.n === a.n) continue
        let dir: P2 | null = null
        for (let i = 1; i < b.p.length && !dir; i++) {
          const u = b.p[i - 1],
            v = b.p[i],
            dx = v[0] - u[0],
            dy = v[1] - u[1],
            L = Math.hypot(dx, dy) || 1,
            t = Math.max(0, Math.min(1, ((q[0] - u[0]) * dx + (q[1] - u[1]) * dy) / L / L))
          if (Math.hypot(u[0] + dx * t - q[0], u[1] + dy * t - q[1]) < 1.2) dir = [dx / L, dy / L]
        }
        const key = [a.n, b.n].sort().join('|')
        if (!dir || done.some(d => d[0] === key && apart(d[1], q) < 45)) continue
        const l = Math.hypot(q2[0] - q[0], q2[1] - q[1]) || 1,
          da: P2 = [(q2[0] - q[0]) / l, (q2[1] - q[1]) / l]
        // the four corners of the junction, and where none of them is free, all round it
        const spots: P2[] = []
        for (let r = 4; r < 13; r += 0.75)
          for (const [x, y] of [
            [1, 1],
            [1, -1],
            [-1, 1],
            [-1, -1],
          ])
            spots.push([q[0] + (da[0] * x + dir[0] * y) * r * 0.8, q[1] + (da[1] * x + dir[1] * y) * r * 0.8])
        for (let r = 3; r < 13; r += 0.5)
          for (let k = 0; k < 24; k++) spots.push([q[0] + Math.cos((k * Math.PI) / 12) * r, q[1] + Math.sin((k * Math.PI) / 12) * r])
        const at = spots.find(free)
        if (!at) continue
        done.push([key, q, at])
        const z = g.z(at[0], at[1])
        m.solid = false
        tube(
          m,
          [
            [at[0], at[1], z],
            [at[0], at[1], z + 2.95],
          ],
          0.03,
          7,
          { mat: 'metal', tint: '#8d9395' },
          true,
        )
        for (const [name, d, h] of [
          [a.n, da, 2.72],
          [b.n, dir, 2.47],
        ] as const) {
          const w = Math.max(0.6, 0.16 + name.length * 0.098),
            bearing = (Math.atan2(d[1], -d[0]) * 180) / Math.PI,
            X = at[0] + d[0] * (w / 2 + 0.04),
            Y = at[1] + d[1] * (w / 2 + 0.04)
          box(m, [X, Y, z + h - 0.11], w + 0.02, 0.012, 0.22, Math.atan2(d[1], d[0]), { mat: 'metal', tint: '#c9ccca' }, true)
          for (const k of [0, 180]) {
            const t = ((bearing + k) * Math.PI) / 180
            signs.push({
              text: name,
              at: [X + Math.sin(t) * 0.009, Y + Math.cos(t) * 0.009, z + h],
              bearing: bearing + k,
              w,
              h: 0.2,
              kind: 'street',
            })
          }
        }
      }
    }
}

/** Post-and-bar fence following the ground. `gap` is the distance between uprights. */
/** Rough stone posts with an iron chain hanging between them, as around many old squares. */
function chain(m: Mesh, path: P2[], z: number[], h: number, fine: boolean) {
  for (const [i, q] of path.entries())
    lathe(
      m,
      [q[0], q[1], z[i] - 0.1],
      [
        [0.19, 0],
        [0.165, h * 0.8],
        [0.135, h * 0.97],
        [0.07, h + 0.08],
        [0, h + 0.1],
      ],
      fine ? 7 : 4,
      { mat: 'stone', tint: i % 3 ? '#8c877c' : '#97917f' },
    )
  if (fine)
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i]
      tube(
        m,
        Array.from({ length: 29 }, (_, k): V3 => {
          const f = k / 28
          return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, z[i - 1] + (z[i] - z[i - 1]) * f + h * (0.8 - 0.9 * f * (1 - f))]
        }),
        k => (k % 2 ? 0.02 : 0.009),
        4,
        { mat: 'paint', tint: '#3a3d3e' },
      )
    }
}
function fence(m: Mesh, path: P2[], z: number[], h: number, gap: number, fine: boolean, wood = false) {
  const p: Paint = wood ? { mat: 'wood', tint: '#6b4f35' } : { mat: 'paint', tint: '#2f3a36' },
    at = (i: number, k: number): V3 => [path[i][0], path[i][1], z[i] + k],
    R = wood ? 0.045 : 0.018
  for (let i = 0; i < path.length; i++) box(m, [path[i][0], path[i][1], z[i] - 0.1], wood ? 0.1 : 0.05, wood ? 0.1 : 0.05, h + 0.14, 0, p)
  for (const k of fine ? [h, h * 0.12] : [h])
    tube(
      m,
      path.map((_, i) => at(i, k)),
      R,
      4,
      p,
    )
  if (!fine) return
  m.paint(p)
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.floor(L / gap),
      t: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
      w = wood ? 0.05 : 0.007
    for (let k = 1; k < n; k++) {
      const f = k / n,
        x = a[0] + (b[0] - a[0]) * f,
        y = a[1] + (b[1] - a[1]) * f,
        Z = z[i - 1] + (z[i] - z[i - 1]) * f
      for (const s of [1, -1]) {
        const q = (d: number, v: number): V3 => [x + t[0] * d * s, y + t[1] * d * s, Z + v]
        m.face([q(-w, h * 0.12), q(w, h * 0.12), q(w, h), q(-w, h)])
      }
    }
  }
}
