// The ground: which way cobbles lie, that their rows go on from block to block, and the edges and colours of lawns.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { stonePixels } from '../engine/setts.ts'
import { assemble } from '../kit/block.ts'
import { buildGround, SURFACE_CODE, terrainOf } from '../kit/ground.ts'
import { LAYER, MATERIALS, SETTS } from '../kit/materials.ts'
import { Mesh } from '../kit/mesh.ts'
import type { Recipe, Survey } from '../kit/types.ts'
import { validate } from '../kit/validate.ts'
import { cities, surveyOf } from '../tools/world.ts'

/** An empty, level block of paving with cobbles on it, corners in metres. */
const block = (...setts: [number, number][][]) =>
  ({
    v: 1,
    id: '405_5757_d3',
    e: 405750,
    n: 5757500,
    cover: 0.5,
    terrain: { step: 2, size: 126, lo: 6000, z: Buffer.from(new Int16Array(126 * 126).buffer).toString('base64') },
    paint: [
      { s: 'paving', r: 'walk', p: [[0, 0, 25000, 0, 25000, 25000, 0, 25000]] },
      ...setts.map(p => ({ s: 'sett', r: 'lane', p: [p.flat().map(v => Math.round(v * 100))] })),
    ],
    ...Object.fromEntries(
      ['drops', 'marks', 'buildings', 'near', 'trees', 'props', 'lines', 'cars', 'bridges', 'places', 'art', 'roads'].map(k => [k, []]),
    ),
  }) as unknown as Survey
/** Compass bearing of the rows at a place, 0 to 180, and how large a metre of ground is in the pattern. */
function rowsAt(s: Survey, x: number, y: number, r?: Recipe): [bearing: number, metre: number] {
  const { pos, uv, col, idx } = assemble(s, r, true).solid,
    size = MATERIALS.cobbles.size
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]]
    if (col[a * 4 + 3] !== LAYER.cobbles) continue
    const P = [a, b, c].map(k => [pos[k * 3], -pos[k * 3 + 2]]),
      side = (p: number[], q: number[]) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]),
      d = [side(P[0], P[1]), side(P[1], P[2]), side(P[2], P[0])]
    if (!d.every(v => v >= 0) && !d.every(v => v <= 0)) continue
    const [e, f] = [1, 2].map(k => [P[k][0] - P[0][0], P[k][1] - P[0][1]]),
      det = e[0] * f[1] - e[1] * f[0],
      [ve, vf] = [b, c].map(k => (uv[k * 2 + 1] - uv[a * 2 + 1]) * size),
      up = [(ve * f[1] - vf * e[1]) / det, (vf * e[0] - ve * f[0]) / det] // how the count of rows rises: square across them
    return [((((Math.atan2(up[0], up[1]) * 180) / Math.PI + 90) % 180) + 180) % 180, Math.hypot(...up)]
  }
  throw new Error('no cobbles there')
}
const along = ([bearing, metre]: [number, number], want: number, what: string, give = 4) => {
  const off = Math.abs(((bearing - want + 270) % 180) - 90)
  assert.ok(off < give, `${what}: rows run at ${bearing.toFixed(0)}°, not ${want}°`)
  assert.ok(Math.abs(metre - 1) < 0.12, `${what}: stones are stretched ${metre.toFixed(2)} times`)
}
/** A strip of ground along a line. */
const strip = (a: [number, number], b: [number, number], wide: number): [number, number][] => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [x, y] = [((b[1] - a[1]) / l) * (wide / 2), (-(b[0] - a[0]) / l) * (wide / 2)]
  return [[a[0] - x, a[1] - y], [b[0] - x, b[1] - y], [b[0] + x, b[1] + y], [a[0] + x, a[1] + y]] // prettier-ignore
}

test('rows of cobbles cross a lane, whichever way it runs, and on a square they go with its edges', () => {
  along(rowsAt(block(strip([40, 100], [200, 100], 6)), 120.2, 100.3), 0, 'a lane from west to east')
  along(rowsAt(block(strip([40, 40], [180, 180], 8)), 110.3, 110.1), 135, 'a lane to the north-east')
  const [c, n] = [Math.cos(0.45), Math.sin(0.45)],
    turned = [[-30, -20], [30, -20], [30, 20], [-30, 20]].map(([x, y]) => [120 + x * c - y * n, 90 + x * n + y * c] as [number, number]) // prettier-ignore
  along(rowsAt(block(turned), 120.3, 90.2), 180 - (0.45 * 180) / Math.PI, 'a square that stands at an angle')
})
test('where a lane bends the rows turn with it and the stones keep their size', () => {
  const bend: [number, number][] = [[40, 97], [120, 97], [180, 157], [175, 162], [117, 104], [40, 104]], // prettier-ignore
    s = block(bend)
  along(rowsAt(s, 70.2, 100.3), 0, 'before the bend')
  along(rowsAt(s, 155.3, 137.1), 135, 'after the bend', 8)
})
test('a strip laid across a street goes with it, whether the street runs straight or bends', () => {
  const over: [number, number][] = [[99, 97], [100.5, 97], [100.5, 104], [99, 104]], // prettier-ignore
    bend: [number, number][] = [[40, 97], [120, 97], [180, 157], [175, 162], [117, 104], [40, 104]] // prettier-ignore
  along(rowsAt(block(strip([40, 100.5], [200, 100.5], 7), over), 99.7, 100.3), 0, 'in a straight street')
  along(rowsAt(block(bend, over), 99.7, 100.3), 0, 'in one that bends')
})
test('a gutter lies lengthwise, and a recipe has the last word', () => {
  along(rowsAt(block(strip([40, 100], [200, 100], 0.34)), 120.2, 100.02), 90, 'a gutter', 2)
  const p = [[40, 97], [200, 97], [200, 103], [40, 103]] as [number, number][] // prettier-ignore
  along(rowsAt(block(), 120.2, 100.3, { paint: [{ s: 'sett', r: 'lane', p, rows: 30 }] }), 30, 'told so', 1)
  const says = (rows: unknown) => validate({ title: 'Test', stage: 'raw', paint: [{ s: 'sett', r: 'lane', p, rows }] } as Recipe, block())
  assert.deepEqual(says(30), [])
  assert.match(says('north').join(), /paint\[0\]\.rows/)
})
test('a recipe can turn the rows of a surveyed square, but not of a lawn', () => {
  const s = block([[60, 60], [180, 60], [180, 120], [60, 120]]) // prettier-ignore
  along(rowsAt(s, 120.3, 90.2, { repaint: [[100, 100, 'sett', 20]] }), 20, 'told by repaint', 1)
  const says = (r: object) => validate({ title: 'Test', stage: 'raw', ...r } as Recipe, s)
  assert.deepEqual(says({ repaint: [[100, 100, 'sett', 20]] }), [])
  assert.match(says({ repaint: [[100, 100, 'grass', 20]] }).join(), /repaint\[0\]\[3\].*"grass" has none/)
  assert.match(says({ paint: [{ s: 'grass', r: 'green', p: [[1, 1], [9, 1], [9, 9]], rows: 20 }] }).join(), /paint\[0\]\.rows/) // prettier-ignore
})
/** Every triangle of cobbles: corners in metres, and there the place in the pattern, in metres too. */
function* cobbles(s: Survey, r?: Recipe) {
  const { pos, nor, uv, col, idx } = assemble(s, r, true).solid,
    size = MATERIALS.cobbles.size
  for (let i = 0; i < idx.length; i += 3) {
    const v = [idx[i], idx[i + 1], idx[i + 2]]
    if (col[v[0] * 4 + 3] === LAYER.cobbles && nor[v[0] * 4 + 1] > 60)
      // not the skirt that hangs down along the border
      yield v.map(q => ({ x: pos[q * 3], y: -pos[q * 3 + 2], u: uv[q * 2] * size, v: uv[q * 2 + 1] * size, tint: col[q * 4] }))
  }
}
test('the rows of a square go on in the next block, wherever the two lie', () => {
  const all: [number, number][] = [[0, 0], [250, 0], [250, 250], [0, 250]], // prettier-ignore
    lap = SETTS.dots * MATERIALS.cobbles.size,
    square = block(all),
    // 720 m was once the length after which places began again, and 405360 is a multiple of it
    pairs: [Partial<Survey>, Partial<Survey>, 'x' | 'y'][] = [
      [{ e: 404750, n: 5757750 }, { e: 405000, n: 5757750 }, 'x'],
      [{ e: 405250, n: 5757750 }, { e: 405500, n: 5757750 }, 'x'],
      [{ e: 405250, n: 5757250 }, { e: 405250, n: 5757500 }, 'y'],
    ]
  square.paint[1].r = 'walk'
  for (const told of [undefined, { repaint: [[100, 100, 'sett', 4]] } as Recipe])
    for (const [a, b, way] of pairs) {
      const edge = (o: Partial<Survey>, at: number) => {
          const l = new Map<string, number[]>()
          for (const t of cobbles({ ...square, ...o }, told))
            for (const q of t) if (Math.abs(q[way] - at) < 1e-3) l.set((way === 'x' ? q.y : q.x).toFixed(2), [q.u, q.v])
          return l
        },
        [mine, next] = [edge(a, 250), edge(b, 0)]
      let met = 0
      for (const [k, p] of mine) {
        const q = next.get(k)
        if (!q) continue
        met++
        for (const i of [0, 1]) {
          const d = (((p[i] - q[i]) % lap) + 1.5 * lap) % lap
          assert.ok(
            Math.abs(d - lap / 2) < 0.01,
            `at ${k} on the border at ${b.e}, ${b.n} the pattern jumps by ${(d - lap / 2).toFixed(2)} m`,
          )
        }
      }
      assert.ok(met > 1)
    }
})
test('in the old town hardly a stone is stretched, and rows seldom meet at an angle', () => {
  const city = cities().find(c => c.path.endsWith('muenster'))!
  let [area, bad] = [0, 0]
  for (const [id, most] of [
    ['405_5757_d3', 900],
    ['404_5757_d4', 550],
    ['405_5757_b4', 220],
    ['405_5757_d4', 120],
  ] as const) {
    // prettier-ignore
    const edges = new Map<string, { u: number; v: number }[]>()
    let seams = 0
    for (const t of cobbles(surveyOf(city.path, id)!)) {
      const [p, q, r] = t,
        [x1, y1, x2, y2] = [q.x - p.x, q.y - p.y, r.x - p.x, r.y - p.y],
        [u1, v1, u2, v2] = [q.u - p.u, q.v - p.v, r.u - p.u, r.v - p.v],
        det = x1 * y2 - x2 * y1
      if (Math.abs(det) < 0.02) continue
      // the longest over the shortest way a stone is pulled
      const [ux, uy, vx, vy] = [u1 * y2 - u2 * y1, x1 * u2 - x2 * u1, v1 * y2 - v2 * y1, x1 * v2 - x2 * v1].map(k => k / det),
        sum = ux * ux + uy * uy + vx * vx + vy * vy,
        flat = Math.abs(ux * vy - uy * vx),
        long = (sum + Math.sqrt(Math.max(0, sum * sum - 4 * flat * flat))) / 2
      area += Math.abs(det) / 2
      if (long / flat > 1.25) bad += Math.abs(det) / 2
      for (const [a, b] of [
        [p, q],
        [q, r],
        [r, p],
      ]) {
        // prettier-ignore
        const name = [a, b].map(k => `${k.x.toFixed(2)},${k.y.toFixed(2)}`),
          ends = name[0] < name[1] ? [a, b] : [b, a],
          key = name.sort().join(' ') + a.tint,
          o = edges.get(key)
        if (!o) edges.set(key, ends)
        else if (ends.some((k, i) => Math.hypot(k.u - o[i].u, k.v - o[i].v) > 0.02)) seams += Math.hypot(a.x - b.x, a.y - b.y)
      }
    }
    assert.ok(seams < most, `${id}: rows meet along ${seams.toFixed(0)} m, more than ${most}`)
  }
  assert.ok(bad < area * 0.015, `${((100 * bad) / area).toFixed(1)} % of the ground has stones stretched by more than a quarter`)
})
test('dark stones do not lie side by side, and on average a lane has the colour it was given', () => {
  const p = stonePixels(),
    N = 256,
    sum = [0, 0, 0],
    dark = (x: number, y: number) => p[(y * N + (x % N)) * 4 + 1] < 32
  let bars = 0,
    all = 0
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      for (let c = 0; c < 3; c++) sum[c] += p[(y * N + x) * 4 + c] / N / N
      if (dark(x, y)) all++
      if (dark(x, y) && dark(x + 1, y)) bars++
    }
  for (const s of sum) assert.ok(Math.abs(s / 255 - 0.4) < 0.01)
  assert.ok(all > 300 && bars < all * 0.02, `${bars} of ${all} dark stones have a dark neighbour`)
})
test('the edge of a lawn wanders over a path, and a straight edge of 200 m takes a handful of triangles', () => {
  const s = block()
  s.paint.push({ s: 'grass', r: 'green', p: [[2000, 2000, 22000, 2000, 22000, 10000, 2000, 10000]] } as Survey['paint'][number])
  const { pos, col, idx } = assemble(s, undefined, true).over
  let many = 0,
    out = 0
  for (let i = 0; i < idx.length; i++) {
    if (col[idx[i] * 4 + 3] !== LAYER.grass) continue
    many++
    out = Math.max(out, -pos[idx[i] * 3 + 2] - 100)
  }
  assert.ok(many > 0 && many / 3 <= 40, `${many / 3} triangles for four straight edges`)
  assert.ok(out > 0.1 && out < 0.2, `it reaches ${out.toFixed(2)} m over the path`)
})
test('a lawn keeps the colour its recipe gives it, along its edge and under the blades', () => {
  const p = [[20, 20], [220, 20], [220, 100], [20, 100]] as [number, number][], // prettier-ignore
    o = assemble(block(), { paint: [{ s: 'grass', r: 'green', p, tint: '#607547' }] }, true),
    greens = (m: { col: Uint8Array }) => {
      const l = new Set<string>()
      for (let i = 0; i < m.col.length; i += 4) if (m.col[i + 3] === LAYER.grass) l.add(m.col.subarray(i, i + 3).join())
      return [...l]
    }
  assert.equal(greens(o.solid).length, 1)
  assert.deepEqual(greens(o.over), greens(o.solid))
  const cell = o.surface[120 * 500 + 200]
  assert.equal(cell & 15, SURFACE_CODE.grass)
  assert.equal(
    o.lawns[(cell >> 4) - 1],
    greens(o.solid)[0]
      .split(',')
      .reduce((a, v) => a * 256 + +v, 0),
  )
})
test('a hedge is closed at both ends, whichever way it runs', () => {
  const ways = [[100, 110], [110, 100]] // prettier-ignore
  for (const way of ways) {
    const s = block()
    s.lines = [{ k: 'hedge', h: 100, w: 80, p: [way[0] * 100, 10000, way[1] * 100, 10000] }] as Survey['lines']
    const { pos, idx, col } = assemble(s, undefined, true).solid,
      out: Record<string, number> = { west: 0, east: 0 }
    for (let i = 0; i < idx.length; i += 3) {
      const [a, b, c] = [0, 1, 2].map(k => Array.from(pos.slice(idx[i + k] * 3, idx[i + k] * 3 + 3))),
        end = [a, b, c].every(p => Math.abs(p[0] - 100) < 0.1) ? 'west' : [a, b, c].every(p => Math.abs(p[0] - 110) < 0.1) ? 'east' : ''
      // twice the area seen from the east: what looks west counts below zero
      if (end && col[idx[i] * 4 + 3] === LAYER.foliage) out[end] += (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1])
    }
    assert.ok(out.east > 1.2 && out.west < -1.2, `the ends look the wrong way: east ${out.east.toFixed(2)}, west ${out.west.toFixed(2)}`)
  }
})

/** The same block on land that is `high(x, y)` metres above 60. */
const hilly = (s: Survey, high: (x: number, y: number) => number): Survey => {
    const z = Int16Array.from({ length: 126 * 126 }, (_, i) => Math.round(high((i % 126) * 2, Math.floor(i / 126) * 2) * 100))
    return { ...s, terrain: { ...s.terrain, z: Buffer.from(z.buffer).toString('base64') } }
  },
  /** The drawn ground: how many triangles, and how high it is at a place. */
  drawn = (s: Survey, fine = true) => {
    const m = new Mesh()
    const { water } = buildGround(s, undefined, terrainOf(s), m, new Mesh(), fine)
    return {
      tris: m.tris,
      water: water.tris,
      at: (x: number, y: number) => {
        for (let i = 0; i < m.hards; i += 3) {
          const [a, b, c] = [0, 1, 2].map(k => m.pos.subarray(m.hard[i + k] * 3, m.hard[i + k] * 3 + 3)),
            all = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]),
            u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / all,
            v = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / all
          if (all && u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6) return a[2] + (b[2] - a[2]) * u + (c[2] - a[2]) * v
        }
        throw new Error(`no ground at ${x}, ${y}`)
      },
    }
  }

test('a long straight path goes over a rise and through a hollow with the land', () => {
  const land = (x: number) => 2 * Math.exp(-(((x - 80) / 12) ** 2)) - 1.5 * Math.exp(-(((x - 170) / 10) ** 2)),
    path = block(strip([20, 100], [230, 100], 3)),
    s = hilly(path, land)
  for (const [fine, give] of [
    [true, 0.15],
    [false, 0.45],
  ] as const) {
    // prettier-ignore
    const g = drawn(s, fine)
    for (let x = 22; x < 230; x += 2)
      for (const y of [98, 100.2, 102]) {
        const off = g.at(x, y) - 0.06 - 60 - land(x)
        assert.ok(Math.abs(off) < give, `${off.toFixed(2)} m off the land at ${x}, ${y}${fine ? '' : ' from afar'}`)
      }
  }
  assert.ok(drawn(path).tris < drawn(s).tris, 'level land needs fewer triangles')
})
/** The same block with a pond in it, 60 m above the sea. */
const pond = (s: Survey): Survey => ({
  ...s,
  paint: [...s.paint, { s: 'water', r: 'water', lvl: 6000, p: [[5000, 10100, 20000, 10100, 20000, 14900, 5000, 14900]] }],
})
test('a high bank rises right behind the water, whatever the land does along it', () => {
  for (const land of [() => 3, (x: number) => 3 + 0.5 * Math.sin(x / 4)]) {
    const g = drawn(hilly(pond(block()), land))
    for (let x = 60; x < 190; x += 2)
      for (const y of [98, 100]) {
        const off = g.at(x, y) - 0.06 - 60 - land(x)
        assert.ok(Math.abs(off) < 0.3, `${off.toFixed(2)} m off the land, ${101 - y} m from the water at ${x}`)
      }
    assert.ok(g.at(120, 101) < 60.03, 'at the edge it meets the water')
  }
})
test('the shore gets no points of its own, because each would pull the bank down', () => {
  const shore = (land: (x: number) => number) => drawn(hilly(pond(block()), land)).water
  assert.equal(
    shore(x => 3 + 0.5 * Math.sin(x / 4)),
    shore(() => 3),
  )
})
test('a path that ends at the water leaves the shore on level ground, not in a trench', () => {
  const s = hilly(pond(block([[118, 40], [122, 40], [122, 101], [118, 101]])), () => 3), // prettier-ignore
    g = drawn(s)
  for (let y = 60; y < 100; y += 2)
    for (const x of [118.2, 120, 121.8]) assert.ok(Math.abs(g.at(x, y) - 63.06) < 0.1, `${(g.at(x, y) - 63.06).toFixed(2)} m at ${x}, ${y}`)
})
/** A house of 11 × 10 m on this land. `at`: does its eastern wall, seen from outside, show something solid at this place and height? */
function houseOn(land: (x: number) => number, cls = 31001, doors: { at: number }[] = []) {
  const sides: [number, number][] = [[100, 100], [100, 110], [111, 110], [111, 100]], // prettier-ignore
    cm = (x: number, y: number, z: number) => [x * 100, y * 100, 6000 + z * 100],
    s = hilly(block(), land)
  s.buildings.push({
    id: 'a',
    cls,
    rt: 1000,
    z: 6000,
    h: 600,
    foot: [sides.flatMap(([x, y]) => [x * 100, y * 100])],
    walls: sides.map(([x, y], i) => {
      const [X, Y] = sides[(i + 1) % 4]
      return [cm(x, y, 6), cm(X, Y, 6), cm(X, Y, 0), cm(x, y, 0)].flat()
    }),
    roofs: [[[...sides].reverse().flatMap(([x, y]) => cm(x, y, 6))]],
  })
  const { solid, collider } = assemble(s, { v: 1, buildings: { a: { sides: { E: { doors } } } } } as unknown as Recipe, true),
    // the wall stands between two points of the terrain grid, so nothing else lies in its plane; the plinth stands out a little
    faces = ({ pos, idx }: { pos: ArrayLike<number>; idx: ArrayLike<number> }) => {
      const l: number[][][] = []
      for (let i = 0; i < idx.length; i += 3) {
        const t = [0, 1, 2].map(k => [0, 1, 2].map(j => pos[idx[i + k] * 3 + j]))
        if (t.every(q => q[0] > 110.99 && q[0] < 111.05)) l.push(t.map(q => [-q[2], q[1] - 60]))
      }
      return l
    },
    on = (l: number[][][], y: number, z: number, seen: boolean) =>
      l.some(t => {
        const d = t.map((a, k) => {
          const c = t[(k + 1) % 3]
          return (c[0] - a[0]) * (z - a[1]) - (c[1] - a[1]) * (y - a[0])
        })
        return d.every(v => v > 0) || (!seen && d.every(v => v < 0))
      }),
    [drawn, solidly] = [faces(solid), faces(collider!)]
  return { drawn: (y: number, z: number) => on(drawn, y, z, true), solid: (y: number, z: number) => on(solidly, y, z, false) }
}
const slope = (x: number) => (x < 100 ? 0 : Math.max(-1.5, (100 - x) / 8))

test('a house on a slope stands on the ground all along its wall, to look at and to bump into', () => {
  const h = houseOn(slope)
  for (let y = 100.33; y < 110; y += 0.71)
    for (const z of [2.9, 0.2, -0.2, -1.4]) {
      assert.ok(h.drawn(y, z), `a gap at ${y.toFixed(1)} m along, ${z} m from the foot of the house`)
      assert.ok(h.solid(y, z), `one walks in at ${y.toFixed(1)} m, ${z} m from the foot of the house`)
    }
  assert.ok(!houseOn(() => 0).drawn(105.1, -0.2), 'on level ground there is nothing to add')
  assert.ok(!houseOn(slope, 53001).drawn(105.1, -0.3), 'a bridge is open below')
  assert.ok(!houseOn(x => (x < 100 ? 0 : -8)).drawn(105.1, -0.3), 'so is what stands on posts')
})
test('a door that starts below the foot of the house is not walled up', () => {
  const h = houseOn(slope, 31001, [{ at: 5 }])
  for (const z of [-1.2, -0.7, -0.2, 0.2]) {
    assert.ok(!h.drawn(105.1, z), `a wall across the door, ${z} m from the foot of the house`)
    for (const y of [102.6, 107.6]) assert.ok(h.drawn(y, z), `no wall beside the door at ${y}, ${z}`)
  }
  assert.ok(h.drawn(105.1, 2.9), 'and wall again above it')
})
test('a high bank that runs on into the next block meets itself there', () => {
  // the moat below the promenade, where a point too many on one side once opened a gap of two metres
  const city = cities().find(c => c.path.endsWith('muenster'))!.path,
    edge = (id: string, at: number) => {
      const s = surveyOf(city, id),
        m = new Mesh(),
        l: [number, number, number, number][] = []
      buildGround(s, undefined, terrainOf(s), m, new Mesh(), true)
      for (let i = 0; i < m.hards; i++) {
        const [a, c] = [m.hard[i], m.hard[i % 3 === 2 ? i - 2 : i + 1]].map(v => [m.pos[v * 3], m.pos[v * 3 + 1], m.pos[v * 3 + 2]])
        if (Math.abs(a[1] - at) < 0.004 && Math.abs(c[1] - at) < 0.004 && Math.abs(a[0] - c[0]) > 0.005)
          l.push(a[0] < c[0] ? [a[0], a[2], c[0], c[2]] : [c[0], c[2], a[0], a[2]])
      }
      return (x: number) => {
        const q = l.find(q => q[0] <= x && q[2] >= x)!
        return q[1] + ((q[3] - q[1]) * (x - q[0])) / (q[2] - q[0])
      }
    },
    [south, north] = [edge('404_5757_d2', 250), edge('404_5757_d3', 0)]
  for (let x = 180.1; x < 220; x += 0.31)
    assert.ok(Math.abs(south(x) - north(x)) < 0.3, `${(south(x) - north(x)).toFixed(2)} m apart at ${x.toFixed(1)}`)
})
