// Arcades and gables, tried on the real Prinzipalmarkt: the row of houses No 33 to 40 runs over a block's edge.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { assemble } from '../kit/block.ts'
import { building, outOf } from '../kit/building.ts'
import { terrainOf } from '../kit/ground.ts'
import { decode, encode, Part } from '../kit/landmark.ts'
import { broken, insideOut } from '../kit/lint.ts'
import { LAYER } from '../kit/materials.ts'
import { random } from '../kit/shapes.ts'
import { STAINS } from '../kit/stains.ts'
import { STYLES } from '../kit/styles.ts'
import type { BuildingEdit, Recipe, Survey, SurveyBuilding } from '../kit/types.ts'
import { validate } from '../kit/validate.ts'
import { surveyOf } from '../tools/world.ts'

type P3 = [number, number, number]
const south = surveyOf('nw/muenster', '405_5757_c3'),
  north = surveyOf('nw/muenster', '405_5757_c4'),
  ROW = ['33', '34', '35', '36', '37', '38', '39', '40'],
  /** Every surveyed part of these houses gets the same entry, as spec/RECIPE.md advises. */
  row = (s: Survey, e: (nr: string) => BuildingEdit): Recipe => ({
    title: 'x',
    stage: 'raw',
    buildings: Object.fromEntries(
      s.buildings
        .filter(b => b.t?.['addr:street'] === 'Prinzipalmarkt' && ROW.includes(b.t['addr:housenumber']))
        .map(b => [b.id, e(b.t!['addr:housenumber'])]),
    ),
  }),
  house = (nr: string): BuildingEdit => ({ style: 'gable-arcade', ...(nr === '35' ? { gableH: 19 } : {}) })

/** Middle of the passage from house to house, in metres of the southern block. */
const WAY: [number, number][] = [
    [230.7, 215.8],
    [233, 223.3],
    [235.8, 231.1],
    [238.2, 237.3],
    [240.4, 242.4],
    [242.7, 247.7],
    [245, 253.1],
    [247.2, 258.7],
  ],
  /** What a walker can bump into, both blocks in one frame. */
  solids = (e?: (nr: string) => BuildingEdit) => {
    const l: number[][] = []
    for (const [s, dy] of [
      [south, 0],
      [north, 250],
    ] as const) {
      const c = assemble(s, e ? row(s, e) : null, true)!.collider!
      for (let i = 0; i < c.idx.length; i += 3) {
        const t = [0, 1, 2].flatMap(k => {
          const v = c.idx[i + k] * 3
          return [c.pos[v], -c.pos[v + 2] + dy, c.pos[v + 1]]
        })
        if (Math.max(t[0], t[3], t[6]) > 222 && Math.max(t[1], t[4], t[7]) > 205 && Math.min(t[1], t[4], t[7]) < 270) l.push(t)
      }
    }
    return l
  },
  minus = (a: number[], c: number[]): P3 => [a[0] - c[0], a[1] - c[1], a[2] - c[2]],
  cross = (a: P3, c: P3): P3 => [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]],
  dot = (a: P3, c: P3) => a[0] * c[0] + a[1] * c[1] + a[2] * c[2],
  /** Whether any triangle stands between two points. */
  blocked = (tris: number[][], a: P3, c: P3) =>
    tris.some(t => {
      const d = minus(c, a),
        e1 = minus(t.slice(3, 6), t),
        e2 = minus(t.slice(6, 9), t),
        h = cross(d, e2),
        det = dot(e1, h)
      if (Math.abs(det) < 1e-9) return false
      const s = minus(a, t),
        u = dot(s, h) / det,
        q = cross(s, e1),
        v = dot(d, q) / det,
        k = dot(e2, q) / det
      return u >= 0 && v >= 0 && u + v <= 1 && k > 0 && k < 1
    }),
  grounds = [terrainOf(south), terrainOf(north)],
  foot = ([x, y]: [number, number]) => (y < 250 ? grounds[0].at(x, y) : grounds[1].at(x, y - 250)),
  /** Someone 0.6 m wide and 1.8 m tall walks from one point to the next. Returns the legs where they bump into something. */
  walk = (tris: number[][], way: [number, number][]) =>
    way.slice(1).flatMap((c, i) => {
      const a = way[i],
        l = Math.hypot(c[0] - a[0], c[1] - a[1]),
        n = [-(c[1] - a[1]) / l, (c[0] - a[0]) / l]
      return [-0.3, 0, 0.3].some(o =>
        [0.45, 1.1, 1.8].some(z =>
          blocked(tris, [a[0] + n[0] * o, a[1] + n[1] * o, foot(a) + z], [c[0] + n[0] * o, c[1] + n[1] * o, foot(c) + z]),
        ),
      )
        ? [`${a} to ${c}`]
        : []
    })

test('you can walk through the arcades, from house to house and over the edge of the block', () => {
  assert.equal(walk(solids(), WAY).length, WAY.length - 1, 'without a recipe the houses are closed')
  for (const arch of ['round', 'pointed', 'flat'] as const)
    assert.deepEqual(
      walk(
        solids(nr => ({ ...house(nr), arcade: { arch } })),
        WAY,
      ),
      [],
      arch,
    )
})
test('piers and the back wall stop you, and the street side is open between the piers', () => {
  const tris = solids(house)
  let open = 0,
    all = 0
  for (const [i, a] of WAY.slice(1).entries()) {
    const l = Math.hypot(a[0] - WAY[i][0], a[1] - WAY[i][1]),
      // to the right of the way lies the street, to the left the shops
      n = [(a[1] - WAY[i][1]) / l, -(a[0] - WAY[i][0]) / l],
      hits = (k: number, o: number) => {
        const p = [WAY[i][0] + (a[0] - WAY[i][0]) * k, WAY[i][1] + (a[1] - WAY[i][1]) * k]
        return blocked(tris, [p[0], p[1], foot(a) + 1.1], [p[0] + n[0] * o, p[1] + n[1] * o, foot(a) + 1.1])
      }
    for (let k = 0.02; k < 1; k += 0.04) {
      assert.ok(hits(k, -3.2), `one walks into the shops between ${WAY[i]} and ${a}`)
      all++
      if (!hits(k, 2.8)) open++
    }
  }
  assert.ok(open / all > 0.45 && open / all < 0.85, `${open} of ${all} steps are open to the street`)
})
test('a block built twice from the same recipe keeps the names of its shops', () => {
  // the game builds it from afar first and again when you come near
  for (const style of ['gable-arcade', 'altbau-plaster']) {
    const r = row(south, nr => ({ style, ...(nr === '34' ? { shop: [{ name: 'Zum Prüfstein' }] } : {}) })),
      names = () => assemble(south, r, true).signs.filter(s => s.text === 'Zum Prüfstein').length,
      first = names()
    assert.ok(first > 0, style)
    assert.equal(names(), first, style)
  }
})
test('two houses under one gable have their windows in line when the recipe gives the storeys', () => {
  const pair = ['30', '31'],
    sills = (e: BuildingEdit) =>
      pair.map(nr => {
        const id = south.buildings
            .filter(b => b.t?.['addr:street'] === 'Prinzipalmarkt' && b.t['addr:housenumber'] === nr)
            .map((b): [string, BuildingEdit] => [b.id, { style: 'gable-arcade', gable: 'triangular', ...e }]),
          p = assemble(south, { title: 'x', stage: 'raw', buildings: Object.fromEntries(id) }, true).panes,
          // on the front, the line from 225.7,197.4 to 228.9,205.5; above the arcade
          [ax, ay, cx, cy] = nr === '30' ? [225.71, 197.42, 227.27, 201.14] : [227.27, 201.14, 228.89, 205.54],
          l = Math.hypot(cx - ax, cy - ay),
          z = new Set<number>()
        for (let i = 0; i < p.pos.length; i += 12) {
          const x = p.pos[i] - ax,
            y = -p.pos[i + 2] - ay,
            u = (x * (cx - ax) + y * (cy - ay)) / l
          if (u > 0 && u < l && Math.abs(x * (cy - ay) - y * (cx - ax)) / l < 0.4 && p.pos[i + 1] > 65) z.add(p.pos[i + 1])
        }
        return [...z].sort((a, c) => a - c).slice(0, 2)
      }),
    [a, c] = sills({ ground: 4.3, storey: 3.2, win: { h: 2, sill: 0.7 } })
  assert.equal(a.length, 2)
  a.forEach((v, i) => assert.ok(Math.abs(v - c[i]) < 0.12, `${a} and ${c}`))
  assert.ok(Math.abs(a[1] - a[0] - 3.2) < 0.01, `${a}`)
})
test('arcades and gables are closed the right way round, near and far', () => {
  const kinds: BuildingEdit[] = [
    { gable: 'stepped', arcade: { arch: 'round', column: true, vault: true } },
    { gable: 'curved', arcade: { arch: 'pointed' } },
    { gable: 'triangular', arcade: { arch: 'flat', n: 2, h: 3 } },
    { gable: 'none' },
    { gable: 'stepped', arcade: null, gableH: 21, gableAt: 0 },
  ]
  for (const k of kinds)
    for (const fine of [true, false]) {
      const o = assemble(
          south,
          row(south, nr => ({ ...house(nr), ...k })),
          fine,
        ),
        name = `${JSON.stringify(k)} ${fine ? 'near' : 'far'}`,
        r = insideOut(o.solid)
      assert.equal(broken(o.solid), 0, name)
      assert.equal(r.bad, 0, `${name}: ${r.bad} triangles are inside out, the first at ${r.at?.map(v => v.toFixed(2))}`)
    }
})
test('shop signs hang in the passage, not over the street', () => {
  const at = (e?: (nr: string) => BuildingEdit) =>
      assemble(south, row(south, e ?? house), true).signs.filter(s => s.kind === 'shop' && s.at[0] > 228 && s.at[1] > 212 && s.at[1] < 249),
    // the line of the fronts runs from No 33 to No 38
    behind = (s: { at: number[] }) => ((s.at[0] - 231.1) * (249.6 - 212.2) - (s.at[1] - 212.2) * (245.4 - 231.1)) / Math.hypot(37.4, 14.3)
  const l = at()
  assert.ok(l.length >= 6)
  for (const s of l) assert.ok(behind(s) < -0.8, `${s.text} hangs ${behind(s).toFixed(1)} m in front of the row`)
  assert.equal(at(nr => ({ ...house(nr), shop: [] })).length, 0, 'an empty list means no shops')
})
test('a gable rises to the height the recipe asks for', () => {
  const top = (e: BuildingEdit) => {
      const p = assemble(
        south,
        row(south, nr => ({ ...house(nr), ...(nr === '35' ? e : {}) })),
        false,
      ).solid
      let z = 0
      // only around the middle of the front of No 35: the body of the house behind it is higher than a low gable
      for (let i = 0; i < p.pos.length; i += 3) if (Math.hypot(p.pos[i] - 237.3, -p.pos[i + 2] - 230.4) < 2.2) z = Math.max(z, p.pos[i + 1])
      return z - foot([238.5, 230])
    },
    [low, high] = [top({ gable: 'stepped', gableH: 17 }), top({ gable: 'stepped', gableH: 21 })]
  assert.ok(Math.abs(high - low - 4) < 0.05, `${low} and ${high}`)
  assert.ok(Math.abs(high - 21) < 0.4, `${high}`)
})
test('buildings without the new fields come out as before', () => {
  const plain = (e: BuildingEdit) =>
      assemble(
        south,
        row(south, () => ({ style: 'altbau-plaster', ...e })),
        true,
      ),
    a = plain({}),
    c = plain({ arcade: null, gable: 'none' })
  assert.deepEqual(c.solid.pos, a.solid.pos)
  assert.deepEqual(c.collider!.pos, a.collider!.pos)
})
test('neighbours in the arcade style are never twins', () => {
  const of = (nr: number) => STYLES['gable-arcade'](random('same'), { t: { 'addr:housenumber': String(nr) } } as unknown as SurveyBuilding)
  for (let n = 1; n < 60; n++)
    for (const step of [1, 2]) {
      assert.notEqual(of(n).gable, of(n + step).gable, `${n} and ${n + step}`)
      assert.notDeepEqual(of(n).wall, of(n + step).wall, `${n} and ${n + step}`)
    }
})
test('mistakes in arcades and gables are explained', () => {
  const id = Object.keys(row(south, house).buildings!)[0],
    say = (e: unknown) => validate({ title: 'x', stage: 'raw', buildings: { [id]: e } } as Recipe, south).join('\n')
  assert.equal(say({ arcade: { depth: 3.5, arch: 'round', pier: 0.8 }, gable: 'curved', gableH: 18, gableAt: 0.5 }), '')
  assert.equal(say({ arcade: null, sides: { E: { arcade: {}, gable: 'stepped' } } }), '')
  assert.match(say({ arcade: true }), /arcade must be an object like \{ "depth": 3\.6/)
  assert.match(say({ arcade: { depth: 0.5 } }), /arcade\.depth must be a number from 1\.6 to 12/)
  assert.match(say({ arcade: { arch: 'gothic' } }), /arcade\.arch must be one of round, pointed, flat/)
  assert.match(say({ gable: 'steped' }), /gable must be one of none, stepped, curved, triangular/)
})

// ---- small invented houses, one for each fault that a real street has shown

/** A house on level ground: its corners clockwise in metres, `top` the height of its walls. A gable end has its peak in the middle. */
const home = (
    id: string,
    ring: [number, number][],
    { top = 12, peak = 0, less = [], ...more }: { top?: number; peak?: number; less?: number[] } & Partial<SurveyBuilding> = {},
  ): SurveyBuilding => {
    const cm = (x: number, y: number, z: number) => [Math.round(x * 100), Math.round(y * 100), Math.round((60 + z) * 100)]
    return {
      id,
      z: 6000,
      h: (top + peak) * 100,
      foot: [ring.flatMap(([x, y]) => cm(x, y, 0).slice(0, 2))],
      walls: ring.flatMap(([x, y], i) => {
        const [X, Y] = ring[(i + 1) % ring.length],
          ridge = peak && Math.abs(Y - y) < 0.01 ? [cm((x + X) / 2, y, top + peak)] : []
        return less.includes(i) ? [] : [[cm(x, y, top), ...ridge, cm(X, Y, top), cm(X, Y, 0), cm(x, y, 0)].flat()]
      }),
      roofs: [[[...ring].reverse().flatMap(([x, y]) => cm(x, y, top))]],
      ...more,
    } as unknown as SurveyBuilding
  },
  /** A block with nothing in it but these houses and a street to the north of them. */
  town = (...buildings: SurveyBuilding[]) =>
    ({
      v: 1,
      id: '405_5757_d3',
      e: 405750,
      n: 5757500,
      cover: 0.5,
      terrain: { step: 2, size: 126, lo: 6000, z: Buffer.from(new Int16Array(126 * 126).buffer).toString('base64') },
      paint: [{ s: 'paving', r: 'walk', p: [[0, 0, 25000, 0, 25000, 25000, 0, 25000]] }],
      roads: [{ c: 'residential', n: 'Langgasse', p: [0, 10200, 25000, 10200] }],
      ...Object.fromEntries(['drops', 'marks', 'near', 'trees', 'props', 'lines', 'cars', 'bridges', 'places', 'art'].map(k => [k, []])),
      buildings,
    }) as unknown as Survey,
  PLAIN: BuildingEdit = { style: 'altbau-plaster', chimneys: 0, skylights: 0, dormers: 'none', shop: [] },
  built = (s: Survey, e: Record<string, BuildingEdit>, fine = true) => {
    const o = assemble(
        s,
        { title: 'x', stage: 'raw', buildings: Object.fromEntries(Object.entries(e).map(([k, v]) => [k, { ...PLAIN, ...v }])) },
        fine,
      ),
      list = (pos: Float32Array, idx: Uint32Array) =>
        Array.from({ length: idx.length / 3 }, (_, i) =>
          [0, 1, 2].flatMap(k => {
            const v = idx[i * 3 + k] * 3
            return [pos[v], -pos[v + 2], pos[v + 1]]
          }),
        )
    return { ...o, seen: list(o.solid.pos, o.solid.idx), solids: o.collider ? list(o.collider.pos, o.collider.idx) : [] }
  },
  /** Whether a straight way, 1.1 m above the pavement, is barred. */
  barred = (tris: number[][], a: [number, number], c: [number, number], z = 61.1) => blocked(tris, [...a, z], [...c, z]),
  /** A house from 100,85 to 112,95 unless its measures are given. */
  box4 = (w = 12, d = 10): [number, number][] => [
    [100, 95],
    [100 + w, 95],
    [100 + w, 95 - d],
    [100, 95 - d],
  ]

test('where a house is too narrow for an arcade round its corner, only the longer side has one', () => {
  const o = built(town(home('a', box4(4.5, 10))), { a: { sides: { N: { arcade: {} }, W: { arcade: {} } } } })
  assert.ok(o.notes.some(n => /too narrow/.test(n)))
  // along the west side nothing stands in the way, and the north side is a closed wall again except where the passage comes out
  assert.ok(!barred(o.solids, [101.8, 84], [101.8, 96]))
  assert.ok(barred(o.solids, [104, 96], [104, 94]))
})
test('a side with a gable opens where the arcade of the next side ends', () => {
  const o = built(town(home('a', box4())), { a: { sides: { N: { arcade: {} }, W: { gable: 'stepped', arcade: null } } } })
  assert.ok(!barred(o.solids, [98, 93], [110, 93]))
})
test('an arcade goes on where the survey has no wall between two parts of a house', () => {
  const west = home('a', box4(), { less: [1] }),
    east = home('b', [[112, 95], [124, 95], [124, 85], [112, 85]], { less: [3] }), // prettier-ignore
    open = (e: BuildingEdit) => !barred(built(town(west, east), { a: { sides: { N: { arcade: {} } } }, b: e }).solids, [106, 93], [118, 93])
  assert.ok(open({ sides: { N: { arcade: {} } } }))
  assert.ok(open({ sides: { '118,95': { arcade: {} } } }), 'a side named by a point')
  assert.ok(!open({}), 'the part next to it has no arcade')
  assert.ok(!open({ sides: { S: { arcade: {} } } }), 'the part next to it has its arcade on the other side')
})
test('a gap of a few millimetres in a front does not wall up its arches', () => {
  const b = home('a', box4()),
    // two pieces for the north front, 3 cm apart
    [n, ...rest] = b.walls,
    piece = (x: number, X: number) => n.map((v, i) => (i % 3 ? v : v === 10000 ? x : X)),
    o = built(town({ ...b, walls: [piece(10000, 10600), piece(10603, 11200), ...rest] }), { a: { arcade: { n: 3 }, gable: 'stepped' } })
  assert.ok(!barred(o.seen, [106, 97], [106, 93]))
  assert.ok(!o.notes.length, o.notes.join())
})
test('arcades on both sides of a shallow house leave room for each other', () => {
  const sides = { N: { arcade: {} }, S: { arcade: {} } },
    o = built(town(home('a', box4(12, 8))), { a: { sides } }),
    small = built(town(home('a', box4(12, 6))), { a: { sides } })
  assert.ok(!barred(o.solids, [98, 93], [114, 93]))
  assert.ok(!barred(o.solids, [98, 88.2], [114, 88.2]))
  assert.ok(barred(o.solids, [106, 93], [106, 88.2]), 'house stays between the two')
  assert.ok(small.notes.some(n => /no room for an arcade/.test(n)))
})
test('an arcade stays below the edge of a low roof', () => {
  const at = (top: number) => built(town(home('a', box4(), { top })), { a: { ground: 5.5, floors: 1, arcade: {} } }),
    low = at(3.6)
  assert.ok(!barred(low.solids, [98, 93], [114, 93]), 'there is a passage')
  assert.ok(Math.max(...low.solids.flatMap(t => [t[2], t[5], t[8]])) < 63.7)
  assert.ok(at(2.7).notes.some(n => /the edge of its roof is only 2\.\d m high/.test(n)))
})
test('every kind of gable is as high as the recipe says', () => {
  for (const gable of ['stepped', 'curved', 'triangular'] as const)
    for (const w of [5, 8, 13])
      for (const peak of [0, 6]) {
        const o = built(town(home('a', box4(w), { peak })), { a: { gable, gableH: 21 } }, false),
          high = Math.max(...o.seen.flatMap(t => [t[2], t[5], t[8]])) - 60.06
        assert.ok(Math.abs(high - 21) < 0.25, `${gable}, ${w} m wide, over a roof ${peak} m high: ${high.toFixed(2)}`)
      }
})
test('a wish for an arcade or a gable that comes to nothing is explained', () => {
  const a = home('a', box4()),
    next = home('b', [[112, 95], [124, 95], [124, 85], [112, 85]]), // prettier-ignore
    say = (e: BuildingEdit, ...l: SurveyBuilding[]) => built(town(...l), { a: e }).notes.join('\n')
  assert.match(say({ sides: { E: { arcade: {} } } }, a, next), /no arcade, its side E leans on a neighbour/)
  assert.match(say({ sides: { NE: { gable: 'stepped' } } }, a), /no gable, no wall of it looks NE/)
  assert.match(say({ glazed: '#444444', arcade: {} }, a), /no arcade, a glasshouse has none/)
  assert.match(say({ sides: { N: { arcade: {} } } }, home('a', box4(1.8))), /no arcade, its side N is under 2 m wide/)
  assert.match(say({ gable: 'curved', gableH: 9 }, a), /"gableH" 9 is too low for the roof behind it, so the gable is 1\d\.\d m high/)
  assert.equal(say({ arcade: {}, gable: 'curved', gableH: 20 }, a), '')
})
test('pieces of wall 1 cm wide, and walls that are not flat, leave no crack', () => {
  // every upright edge of the shell belongs to two walls
  const loose = (b: SurveyBuilding) => {
      const ends = new Map<string, number>()
      for (const t of built(town(b), {}, false).seen) {
        const cut = [0, 3, 6].flatMap(k => {
          const [p, q] = [t.slice(k, k + 3), t.slice((k + 3) % 9, ((k + 3) % 9) + 3)],
            s = (65.123 - p[2]) / (q[2] - p[2])
          return p[2] > 65.123 !== q[2] > 65.123 ? [[p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s]] : []
        })
        for (const q of cut) {
          const k = q.map(v => v.toFixed(3)).join()
          ends.set(k, (ends.get(k) ?? 0) + 1)
        }
      }
      return [...ends].filter(([, n]) => n % 2).map(([k]) => k)
    },
    ring = box4()
  assert.deepEqual(loose(home('a', ring)), [])
  assert.deepEqual(loose(home('a', [...ring, [100, 94.99]])), [], '1 cm of wall at the corner')
  // the north wall has a slight bend and is still one wall in the survey
  const b = home('a', [[100, 95], [111, 95], [112, 95.2], [112, 85], [100, 85]]), // prettier-ignore
    [w0, w1, ...rest] = b.walls,
    bent = [w0.slice(0, 3), w1.slice(0, 6), w1.slice(6, 9), w0.slice(6, 9), w0.slice(9)].flat()
  bent[8] += 300 // higher at one end, which tips the plane that the kit lays through it
  assert.deepEqual(loose({ ...b, walls: [bent, ...rest] }), [], 'a wall with a bend')
})
test('at the end of an arcade no sky shows between the party wall and the arch before it', () => {
  // the party wall in the west steps out by 13 cm, 1 m behind the front
  const o = built(town(home('a', [[100, 95], [112, 95], [112, 85], [99.87, 85], [99.87, 94], [100, 94]])), {
      a: { sides: { N: { arcade: { arch: 'flat', h: 3 } } } },
    }), // prettier-ignore
    up = (x: number, y: number): [P3, P3] => [
      [x, y, 61.5],
      [x, y, 66],
    ]
  assert.ok(!barred(o.solids, [98, 93], [110, 93]))
  assert.ok(!barred(o.seen, [99.93, 96], [99.93, 93]), 'the step itself stands in the way')
  for (const y of [93.8, 93, 92.2]) assert.ok(blocked(o.seen, ...up(99.93, y)), `one looks up into the sky at ${y}`)
  // the end of the beam over the front
  assert.ok(blocked(o.seen, [98, 94.8, 63.3], [99.9, 94.8, 63.3]) || blocked(o.seen, [98, 94.8, 63.3], [100.3, 94.8, 63.3]))
})
test('a passage that ends at a bevelled corner is closed with the wall of the house', () => {
  const o = built(town(home('a', [[100, 95], [110, 95], [112, 93], [112, 85], [100, 85]])), {
      a: { wall: { mat: 'brick', tint: '#7a4a3f' }, sides: { N: { arcade: {} } } },
    }), // prettier-ignore
    { pos, nor, col } = o.solid,
    layers = new Set<number>()
  for (let i = 0; i < pos.length / 3; i++)
    if (Math.abs(pos[i * 3] - 109.66) < 0.02 && Math.abs(nor[i * 4]) > 120 && pos[i * 3 + 1] > 63 && -pos[i * 3 + 2] < 92.6)
      layers.add(col[i * 4 + 3])
  assert.deepEqual([...layers], [LAYER.brick])
})
test('an arcade that goes round a corner of any angle has a closed wall at its back', () => {
  // seen from above, the corner in the north-east turns by 14, 45 and 104 degrees
  const rings: [string, [number, number][]][] = [
    ['a slight bend', [[100, 95], [110, 95], [120, 92.5], [120, 80], [100, 80]]],
    ['half a corner', [[100, 95], [110, 95], [118, 87], [118, 80], [100, 80]]],
    ['a sharp corner', [[100, 95], [114, 95], [111, 83], [100, 83]]],
  ] // prettier-ignore
  for (const [name, ring] of rings) {
    const mid = (i: number) => [0, 1].map(k => ((ring[i][k] + ring[i + 1][k]) / 2).toFixed(2)).join(),
      o = built(town(home('a', ring)), { a: { sides: { [mid(0)]: { arcade: {} }, [mid(1)]: { arcade: {} } } } }),
      [x, y] = ring[1]
    assert.deepEqual(o.notes, [], name)
    // from the corner pier into the house, in all directions that do not run along one of the two fronts
    const [a, c] = [ring[0], ring[2]].map(q => Math.atan2(q[1] - y, q[0] - x)),
      wide = ((a - c + Math.PI * 4) % (Math.PI * 2)) - Math.PI * 2
    let open = 0
    for (let k = 0; k < 40; k++) {
      const t = c + Math.sign(wide) * 0.45 + ((wide - Math.sign(wide) * 0.9) * (k + 0.5)) / 40,
        at = (l: number): [number, number] => [x + Math.cos(t) * l, y + Math.sin(t) * l]
      if (barred(o.solids, at(1.2), at(1.4))) continue
      open++
      assert.ok(barred(o.solids, at(1.4), at(9)), `${name}: one walks into the house at ${at(4).map(v => v.toFixed(1))}`)
    }
    assert.ok(open > 10, `${name}: there is no passage at the corner`)
  }
})
test('two arcades that would meet behind a bevelled corner do not cut through each other', () => {
  const o = built(town(home('a', [[100, 95], [110, 95], [112, 93], [112, 85], [100, 85]])), {
      a: { sides: { N: { arcade: {} }, E: { arcade: {} } } },
    }) // prettier-ignore
  assert.ok(
    o.notes.some(n => /two of its arcades meet behind a bevelled corner, so the side at 112\.0,89\.0 has none/.test(n)),
    o.notes.join(),
  )
  assert.ok(!barred(o.solids, [98, 93], [109, 93]))
  assert.ok(barred(o.solids, [113, 89], [111, 89]), 'the other side is a closed wall again')
})
test('a deep arcade between party walls that lean towards each other ends before they meet', () => {
  const wedge = (ring: [number, number][]) =>
      built(town(home('a', ring)), { a: { sides: { N: { arcade: { depth: 11, vault: true } } } } }),
    o = wedge([[100, 95], [109, 95], [104.9, 85], [104.1, 85]]) // prettier-ignore
  assert.deepEqual(o.notes, [])
  assert.equal(insideOut(o.solid).bad, 0)
  assert.match(wedge([[100, 95], [102.1, 95], [101.3, 92.5], [100.8, 92.5]]).notes.join(), /too narrow behind its front/) // prettier-ignore
})
test('pilasters farther apart than the wall is long stand at its two ends', () => {
  const o = built(town(home('a', box4(7))), { a: { pilasters: 20 } })
  assert.equal(broken(o.solid), 0)
})
test('rain streaks and dirt keep to the walls and leave open arches and passages alone', () => {
  const o = built(town(home('a', box4())), {
      a: { wear: 2, bands: true, course: 'all', sides: { N: { arcade: { n: 3 } }, W: { gable: 'stepped', arcade: null } } },
    }),
    { pos, at, idx } = o.stains,
    count: Record<string, number> = {}
  for (let i = 0; i < idx.length; i += 6) {
    // four corners from the bottom left; a strip on the ground has its left edge, the first and the last corner, at the wall
    const [a, b, c, d] = [0, 1, 2, 5].map(k => {
        const v = idx[i + k] * 3
        return [pos[v], -pos[v + 2], pos[v + 1]] as P3
      }),
      kind = STAINS[at[idx[i] * 4 + 3]],
      ground = kind === 'foot',
      mid = [0, 1, 2].map(k => (ground ? (a[k] + d[k]) / 2 : (a[k] + b[k] + c[k] + d[k]) / 4)) as P3,
      out = ground ? minus(b, a) : cross(minus(b, a), minus(d, a)),
      l = Math.hypot(...out),
      p = (k: number): P3 => [mid[0] + (out[0] / l) * k, mid[1] + (out[1] / l) * k, mid[2] + (ground ? 0.7 : 0)]
    assert.ok(blocked(o.seen, p(0.06), p(-0.25)), `${kind} in the open air at ${mid.map(q => q.toFixed(1))}`)
    count[kind] = (count[kind] ?? 0) + 1
  }
  assert.ok(count.ledge > 5 && count.sill > 5 && count.foot > 5, JSON.stringify(count))
})
test('a landmark can let the kit raise a house, streaks included', () => {
  for (const fine of [true, false]) {
    const part = new Part()
    building(
      home('a', box4()),
      { ...PLAIN, arcade: { n: 3 }, wear: 2, sides: { N: { arcade: { n: 3 } } } },
      { ground: () => 60, taken: () => false, street: () => ({ d: 6, name: 'Langgasse' }), dense: true },
      outOf(part, fine),
    )
    const back = decode(encode(part))
    assert.ok(back.m.tris > 20)
    assert.equal(back.stains.length > 5, fine, `${back.stains.length} streaks`)
  }
})
