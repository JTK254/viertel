// Dirt has rules too: it belongs where water, tyres and feet leave it, and nowhere else.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { WEAR_SIZE, wearPixels } from '../engine/wear.ts'
import { assemble } from '../kit/block.ts'
import { stoneWindow, wall, holeOf } from '../kit/classical.ts'
import { decode, encode, Part, place } from '../kit/landmark.ts'
import { Mesh } from '../kit/mesh.ts'
import { Panes } from '../kit/glass.ts'
import { wearRoads } from '../kit/roads.ts'
import { random } from '../kit/shapes.ts'
import { Stains, STAINS, under } from '../kit/stains.ts'
import type { Recipe, Survey } from '../kit/types.ts'
import { validate } from '../kit/validate.ts'
import { recipeOf, surveyOf } from '../tools/world.ts'

const N = WEAR_SIZE,
  city = 'nw/muenster'
test('the noise picture repeats without a seam, is spread evenly and the same every time', () => {
  const p = wearPixels()
  assert.deepEqual(p, wearPixels())
  for (const [channel, name] of [
    [0, 'patches'],
    [1, 'streaks'],
    [3, 'grain'],
  ] as const) {
    const at = (x: number, y: number) => p[(y * N + x) * 4 + channel]
    let sum = 0,
      high = 0,
      seam = 0,
      inside = 0
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        sum += at(x, y)
        if (at(x, y) > 204) high++
      }
      seam += Math.abs(at(0, y) - at(N - 1, y)) + Math.abs(at(y, 0) - at(y, N - 1))
      inside += Math.abs(at(200, y) - at(199, y)) + Math.abs(at(y, 200) - at(y, 199))
    }
    assert.ok(Math.abs(sum / N / N - 127.5) < 1.5, `${name}: as much light as dark`)
    assert.ok(Math.abs(high / N / N - 0.2) < 0.01, `${name}: a fifth lies above 0.8`)
    assert.ok(seam < inside * 1.6 + N, `${name}: ${seam} across the edge, ${inside} inside`)
  }
  let torn = 0
  for (let i = 2; i < p.length; i += 4) if (p[i] > 127) torn++
  assert.ok(torn > N * N * 0.005 && torn < N * N * 0.06, `${torn} pixels of cracks`)
})
test('streaks under a ledge stop at windows and leave them clean', () => {
  const holes = [
      { u0: 2, u1: 3, v0: 3, v1: 5.2 },
      { u0: 5, u1: 6, v0: 3, v1: 4.4 },
      { u0: 5.5, u1: 6.6, v0: 3, v1: 4.9 },
      { u0: 5.8, u1: 7, v0: 0, v1: 1 },
    ],
    got: number[][] = []
  under(9, 5.5, 1.2, holes, (...q) => got.push(q))
  assert.ok(got.length >= 4)
  for (const [u0, v0, u1, v1] of got) {
    assert.ok(u0 >= 0 && u1 <= 9 && v1 === 5.5 && u1 > u0 && v0 < v1)
    for (const h of holes) assert.ok(u1 <= h.u0 || u0 >= h.u1 || v0 >= h.v1 || v1 <= h.v0, `${[u0, v0, u1, v1]} covers a window`)
  }
})
test('how worn a surface is survives every step up to the graphics card', () => {
  const nor = (m: Mesh) => m.pack().nor[3],
    quad = (wear: number) => {
      const m = new Mesh()
      m.wear = wear
      m.face(
        [
          [0, 0, 0],
          [1, 0, 0],
          [1, 1, 0],
          [0, 1, 0],
        ],
        'brick',
      )
      return m
    }
  assert.deepEqual(
    [0, 1, 2].map(w => nor(quad(w))),
    [-127, 0, 127],
  )
  const p = new Part()
  p.m.append(quad(2), [0, 0, 0], 0)
  p.stain('sill', { at: (u: number, v: number, d = 0) => [u, -d, v] } as never, 0, 0, 1, 1, 0.8)
  const back = decode(encode(p))
  assert.equal(nor(back.m), 127)
  assert.equal(back.stains.length, 1)
  const target = (wear: number) => {
    const o = { m: new Mesh(), hit: new Mesh(), clear: new Mesh(), panes: new Panes(), signs: [], stains: new Stains() }
    o.m.wear = wear
    place(back, o)
    return o
  }
  assert.equal(target(1).stains.verts, 4)
  assert.equal(target(0).stains.verts, 0, 'a landmark with wear 0 is spotless')
  assert.equal(nor(target(0).m), -127)
})
test('stains lie in the close version only, inside the block, and a new building has none', () => {
  const s = surveyOf(city, '405_5757_a4'),
    r = recipeOf(city, '405_5757_a4') as Recipe,
    near = assemble(s, r, true, []).stains,
    kinds = (q: { at: Uint8Array }) => {
      const n = new Array<number>(STAINS.length).fill(0)
      for (let i = 3; i < q.at.length; i += 4) n[q.at[i]]++
      return Object.fromEntries(STAINS.map((k, i) => [k, n[i]]))
    }
  assert.equal(assemble(s, r, false, []).stains.idx.length, 0)
  // some houses reach over the edge of their block, but no stain hangs in the air beyond walls and ground
  const box = (p: Float32Array) => {
      const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]
      p.forEach((v, i) => {
        b[i % 3] = Math.min(b[i % 3], v)
        b[(i % 3) + 3] = Math.max(b[(i % 3) + 3], v)
      })
      return b
    },
    [all, dirt] = [box(assemble(s, r, true, []).solid.pos), box(near.pos)]
  for (let k = 0; k < 3; k++) assert.ok(dirt[k] > all[k] - 0.7 && dirt[k + 3] < all[k + 3] + 0.7, `stains ${dirt}, block ${all}`)
  const had = kinds(near)
  assert.ok(had.sill > 100 && had.ledge > 100 && had.foot > 100, JSON.stringify(had))
  const fresh = Object.fromEntries(s.buildings.map(b => [b.id, { ...r.buildings?.[b.id], wear: 0 }])),
    clean = kinds(assemble(s, { ...r, buildings: { ...r.buildings, ...fresh } }, true, []).stains)
  assert.equal(clean.sill + clean.ledge, 0, JSON.stringify(clean))
})
test('lanes, seams and patches stay on the road they belong to', () => {
  const road = (kind: string) => ({ roads: [{ p: [0, 12500, 12000, 12500, 25000, 13500], k: kind }], cars: [] }) as unknown as Survey,
    middle = (x: number) => (x < 120 ? 125 : 125 + ((x - 120) * 10) / 130),
    run = (s: Survey, half: number) => {
      const over = new Mesh(),
        stains = new Stains()
      wearRoads(s, {
        on: (x, y) => (x >= 0 && x <= 250 && Math.abs(y - middle(x)) < half ? 'asphalt' : null),
        z: () => 0,
        over,
        stains,
        r: random('road'),
      })
      return { over: over.pack().pos, stains: stains.pack().pos }
    }
  const { over, stains } = run(road('residential'), 3)
  assert.ok(over.length > 30 && stains.length > 100)
  for (const p of [over, stains])
    for (let i = 0; i < p.length; i += 3)
      assert.ok(Math.abs(-p[i + 2] - middle(p[i])) < 3.3, `${p[i].toFixed(1)}, ${(-p[i + 2]).toFixed(1)} is off the road`)
  const none = run(road('residential'), 0)
  assert.equal(none.over.length + none.stains.length, 0)
})
test('a wall of a landmark gets its streaks by itself, the far version none', () => {
  for (const fine of [true, false]) {
    const out = new Part(),
      win = stoneWindow({ w: 1, h: 2 }, fine)
    wall(out, [0, 0], [8, 0], 0, 6, 'brick', [{ u: 4, v: 1.5, part: win, ring: holeOf(1, 2) }], fine)
    assert.equal(out.stains.length + win.stains.length > 0, fine)
  }
})
test('a wrong wear value is explained', () => {
  const s = surveyOf(city, '404_5757_d4'),
    say = (r: object) => validate({ title: 'x', stage: 'raw', ...r } as Recipe, s).join('\n')
  assert.match(say({ buildings: { [s.buildings[0].id]: { wear: 3 } } }), /wear must be a number from 0 to 2/)
  assert.equal(say({ buildings: { [s.buildings[0].id]: { wear: 0.2 } } }), '')
})
