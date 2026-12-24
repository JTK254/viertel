import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as THREE from 'three'
import { buildCars } from '../engine/carbuild.ts'
import { doubles, footOf, levelAt, overlap, type Fleet, type Parked } from '../engine/fleet.ts'
import { partOf, Rims } from '../engine/rims.ts'
import { surfaceGeometry } from '../engine/surface.ts'
import { assemble } from '../kit/block.ts'
import { LINING } from '../kit/carbody.ts'
import { buffersOf, DUSTY, packCar, type CarPack } from '../kit/carpack.ts'
import { CAR_KINDS, CAR_PAINTS, carModel, carOf, CARS, lookOf, ONLY, type CarKind } from '../kit/cars.ts'
import { COLS, columnsOf } from '../kit/columns.ts'
import { Panes } from '../kit/glass.ts'
import type { Around } from '../kit/light.ts'
import { LAYER, rgb } from '../kit/materials.ts'
import { Mesh } from '../kit/mesh.ts'
import { SOLID, surroundings, UP, type View } from '../kit/panorama.ts'
import { box } from '../kit/shapes.ts'
import { DARK, fold, GAP, LIP, METAL, RIDGE, shutLines, WIDEST } from '../kit/shutlines.ts'
import type { Recipe, Survey } from '../kit/types.ts'

test('a seed always gives the same car', () => {
  // the cars of the city hang on this: with other values every parked car would change its colour or its place in the row
  // prettier-ignore
  const known = [
    [0, 'suv', '#eceded', 8], [1, 'small', '#141516', 12], [2, 'hatch', '#c9ccce', 1], [3, 'hatch', '#eceded', 18],
    [7, 'suv', '#3c648c', 20], [42, 'estate', '#8f9598', 3], [99, 'hatch', '#141516', 24], [1234, 'suv', '#eceded', 4],
    [4711, 'saloon', '#eceded', 11], [20000, 'estate', '#141516', 14], [31337, 'small', '#2c4a3a', 19], [65535, 'estate', '#eceded', 18],
  ] as const
  for (const [seed, kind, paint, plate] of known) {
    const c = carOf(seed)
    assert.deepEqual([c.kind, c.paint, c.plate], [kind, paint, plate], `seed ${seed}`)
  }
  let sum = 2166136261
  for (let s = 0; s < 5000; s++) {
    const c = carOf(s)
    for (const k of `${c.kind}${c.paint}${c.plate}`) sum = Math.imul(sum ^ k.charCodeAt(0), 16777619) >>> 0
  }
  assert.equal(sum, 2243196336)
})
test('looks are spread over all cars', () => {
  const n = 4000,
    looks = new Array(8).fill(0),
    dust: number[] = [],
    metallic = new Map<string, Set<number>>()
  for (let s = 0; s < n; s++) {
    const { look, paint } = carOf(s)
    looks[Math.floor(look)]++
    dust.push(look % 1)
    if (!metallic.has(paint)) metallic.set(paint, new Set())
    metallic.get(paint)!.add(look >> 2)
  }
  dust.sort((a, b) => a - b)
  assert.ok(
    dust[n / 10] < 0.05 && dust[n / 2] > 0.2 && dust[n / 2] < 0.5 && dust[n * 0.95] > 0.8,
    'some cars are clean, most a little dusty, a few very much',
  )
  assert.ok(
    looks.every(k => k > n * 0.05),
    `every trim with every wheel in solid and metallic paint: ${looks}`,
  )
  // nobody orders a metallic white or red here, and no solid silver
  for (const p of ['#eceded', '#8e1b1b']) assert.deepEqual([...metallic.get(p)!], [0], p)
  for (const p of ['#c9ccce', '#55595c', '#22375c']) assert.deepEqual([...metallic.get(p)!], [1], p)
  assert.equal(metallic.get('#141516')!.size, 2, 'black comes in both')
  assert.equal(metallic.size, Object.keys(CAR_PAINTS).length, 'every colour is on the road')
  assert.deepEqual([lookOf(0, 0), lookOf(1, 0), lookOf(0, 1), lookOf(1, 1, 1), lookOf(0, 1, 1, 0.5)], [0, 1, 2, 7, 6.5])
  assert.equal(Math.floor(lookOf(1, 1, 1, 1)), 7, 'the dirtiest car keeps its trim and wheels')
})
test('levels of detail do not flip to and fro at a border', () => {
  const reach = [480, 130, 36, 12],
    seen = new Set<number>()
  for (let d = 0; d < 560; d += 0.25)
    for (let was = -1; was < 4; was++) {
      const l = levelAt(d, reach, was)
      seen.add(l)
      assert.equal(levelAt(d, reach, l), l, `${d} m: level ${l} changes again at once`)
      // half a metre to and fro makes one change at most
      const there = levelAt(d + 0.5, reach, l)
      if (there !== l) assert.equal(levelAt(d, reach, there), there, `${d} m, from level ${l}`)
      if (was < 3 && l > was) assert.ok(d < reach[l], 'a finer level only begins within its reach')
    }
  assert.deepEqual([...seen].sort(), [-1, 0, 1, 2, 3])
})
test('cars arrive, whatever goes wrong with one of them or with the worker', t => {
  const said = [t.mock.method(console, 'error', () => {}), t.mock.method(console, 'warn', () => {})],
    pack = (kind: CarKind) => {
      if (kind === 'van') throw new Error('flat tyre')
      return { kind } as CarPack
    },
    /** What comes when the worker answers like this. */
    run = (answer: ((w: any, k: CarKind) => void) | null) => {
      const got = new Map<CarKind, boolean>(),
        asked: (() => void)[] = []
      let stopped = 0
      const hire = () => {
          if (!answer) throw new Error('no workers here')
          const w = { postMessage: (k: CarKind) => asked.push(() => answer(w, k)), terminate: () => stopped++ } as any
          return w as Worker
        },
        works = buildCars(
          (k, p) => {
            assert.ok(!got.has(k), `${k} comes once`)
            got.set(k, !!p)
          },
          hire,
          pack,
        )
      for (const f of asked) f()
      for (let i = 0; i < 9; i++) works.step()
      assert.deepEqual([...got].filter(([, there]) => !there).map(([k]) => k), ['van']) // prettier-ignore
      assert.equal(got.size, CAR_KINDS.length)
      assert.ok(!answer || stopped, 'nobody needs the worker any more')
    }
  run(null)
  run((w, k) => w.onmessage({ data: k === 'van' ? k : pack(k) }))
  run(w => w.onerror({}))
  let n = 0
  run((w, k) => (n++ < 2 ? w.onmessage({ data: pack(k) }) : w.onerror({ message: 'out of memory' })))
  assert.ok(said[0].mock.callCount() === 4 && said[1].mock.callCount() >= 3, 'and one can read about it')
})
test('cars are packed with their shade and a shadow that fits', () => {
  for (const kind of ['hatch', 'van'] as const) {
    const p = packCar(kind),
      { L, W, H, base, nose, cab } = CARS[kind],
      [front, rear] = [base / 2 + nose, base / 2 + nose - L],
      size = (pos: Float32Array) =>
        [0, 1, 2].map(k => {
          let [a, b] = [1e9, -1e9]
          for (let i = k; i < pos.length; i += 3) [a, b] = [Math.min(a, pos[i]), Math.max(b, pos[i])]
          return [a, b]
        })
    assert.equal(p.levels.length, 4)
    assert.ok(p.plates[0][1] < -base / 2 && p.plates[1][1] > base / 2, 'one number plate in front, one behind')
    for (const [i, l] of [...p.levels, p.drive].entries()) {
      const { pos, nor } = l.body,
        dark = { roof: [] as number[], below: [] as number[] },
        dust = { sill: [] as number[], tail: [] as number[] }
      assert.equal(l.shade.length, (pos.length / 3) * 4, `${kind} ${i}: one value per corner`)
      for (const { pos, nor, idx } of [l.body, l.glass])
        for (let t = 0; t < idx.length; t += 3) {
          const [a, b, c] = [0, 1, 2].map(k => new THREE.Vector3().fromArray(pos, idx[t + k] * 3))
          if (b.sub(a).cross(c.sub(a)).length() < 1e-8) continue
          for (let k = 0; k < 3; k++)
            assert.ok(nor.subarray(idx[t + k] * 4, idx[t + k] * 4 + 3).some(Boolean), `${kind} ${i}: a corner without a normal is black`)
        }
      for (let v = 0; v < pos.length / 3; v++) {
        const y = pos[v * 3 + 1],
          up = nor[v * 4 + 1] / 127
        // dust from the road: on the sills and up the tail, but on nothing inside
        const [x, z] = [Math.abs(pos[v * 3]), pos[v * 3 + 2]],
          [high, much] = [(l.shade[v * 4 + 2] / 255) * DUSTY, l.shade[v * 4 + 3]]
        if (x < W / 2 - 0.3 && z > cab[3] + 0.2 && z < cab[0] - 0.2 && y < H - 0.2) assert.equal(much, 0, `${kind} ${i}: dust in the cabin`)
        if (Math.abs(z) < 0.5 && x > W / 2 - 0.06 && y > 0.3 && y < 0.6) dust.sill.push(much && high)
        if (z < rear + 0.1 && y > 0.4 && y < 0.8 && nor[v * 4 + 2] < -90) dust.tail.push(much && high)
        if (y > H * 0.93 && up > 0.9) dark.roof.push(l.shade[v * 4])
        if (y < 0.35 && up < -0.9 && Math.abs(pos[v * 3 + 2]) < base / 4) dark.below.push(l.shade[v * 4])
      }
      if (dust.sill.length)
        assert.ok(Math.min(...dust.sill) > 0.4 && Math.max(...dust.sill) < 0.9, `${kind} ${i}: knee-high beside the doors`)
      assert.ok(Math.max(...dust.tail) > 0.8, `${kind} ${i}: higher up the tail`)
      const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length / 255
      assert.ok(dark.roof.length && mean(dark.roof) < 0.2, `${kind} ${i}: the roof lies open, ${mean(dark.roof)}`)
      if (dark.below.length)
        assert.ok(mean(dark.below) > mean(dark.roof) + 0.25, `${kind} ${i}: it is dark under a car, ${mean(dark.below)}`)
    }
    const [, y] = size(p.drive.body.pos)
    assert.ok(y[0] > 0.08, `${kind}: the car somebody drives brings its wheels along by itself, but something is at ${y[0]}`)
    for (const [i, c] of p.cast.entries()) {
      const [x, y, z] = size(c.pos)
      assert.ok(c.idx.length <= p.levels[i].body.idx.length, 'only what is there can throw a shadow')
      assert.ok(y[0] < 0.03, `${kind}: the shadow has wheels, down to ${y[0]}`)
      assert.ok(y[1] > H * 0.9 && y[1] < H * 1.15, `${kind}: as high as the car, ${y[1]}`)
      assert.ok(z[0] > rear - 0.05 && z[0] < rear + 0.15 && z[1] < front + 0.05 && z[1] > front - 0.15, `${kind}: as long as the car, ${z}`)
      assert.ok(x[1] > W / 2 - 0.1 && x[0] < 0.1 - W / 2, `${kind}: as wide as the car, ${x}`)
    }
    const all = buffersOf(p)
    assert.equal(new Set(all).size, all.length, 'no memory is handed over twice')
    const [half, a, b, track, axle0, axle1] = footOf(kind)
    assert.ok(track < half && axle0 < a && axle1 > b && axle0 - axle1 === base, `${kind}: the wheels stand under the car`)
  }
  assert.equal(CAR_KINDS.length, 6)
})
test('the sun leaves out the lining of a car, and nothing else', () => {
  const same = (a: readonly number[], col: Uint8Array, v: number) => a.every((c, k) => col[v * 4 + k] === c)
  for (const kind of CAR_KINDS) {
    const { levels, drive } = packCar(kind),
      { H, W, cab } = CARS[kind]
    for (const [i, { body, shade }] of [...levels, drive].entries()) {
      const { pos, nor, col } = body
      let [roof, pillars, wrong] = [0, 0, 0]
      for (let v = 0; v < pos.length / 3; v++) {
        const [x, y, z] = pos.subarray(v * 3, v * 3 + 3),
          kept = shade[v * 4 + 1] === 255
        if (kept !== same(rgb(LINING.tint), col, v) || (!kept && shade[v * 4 + 1])) wrong++
        // what is kept in the shade looks into the car, never out of it, and lies under the skin
        if (kept && (y > H - 0.015 || (Math.abs(x) > 0.3 && nor[v * 4] * Math.sign(x) > 64))) wrong++
        if (kept && y > H - 0.15 && z < cab[1] && z > cab[2]) roof++
        if (kept && y < H - 0.25 && z > (cab[0] + cab[1]) / 2 && Math.abs(x) > W / 4) pillars++
      }
      assert.equal(wrong, 0, `${kind} ${i}: ${wrong} corners in the wrong light`)
      // only the two finest levels have a lining
      assert.ok(
        i < 2 ? !roof && !pillars : roof > 10 && pillars > 10,
        `${kind} ${i}: ${roof} corners of the roof, ${pillars} of the front pillars`,
      )
    }
  }
})
test('lines on the skin of a car know their width and which way to grow', () => {
  const [pos, nor, col, idx]: number[][] = [[], [], [], []],
    /** Bands along z through points of a cross-section, each with the lean of its normal; gives the number of its first corner. */
    band = (across: [x: number, y: number, lean?: number][], rgb: number, layer: number) => {
      const first = pos.length / 3,
        n = across.length
      for (let k = 0; k < 6; k++)
        for (const [x, y, a = 0] of across)
          (pos.push(x, y, k * 0.2), nor.push(127 * Math.sin(a), 127 * Math.cos(a), 0, 0), col.push(rgb, rgb, rgb, layer))
      for (let k = 0; k < 5; k++)
        for (let i = 0; i + 1 < n; i++) {
          const a = first + k * n + i
          idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1)
        }
      return first
    }
  band([[-0.5, 1], [0.5, 1]], 255, LAYER.lacquer) // prettier-ignore
  const gap = band([[-0.002, 1.001], [0.002, 1.001]], 10, LAYER.plain), // prettier-ignore
    chrome = band([[0.194, 1.0005], [0.2, 1.003], [0.206, 1.0005]], 190, LAYER.lacquer), // prettier-ignore
    bar = band([[-0.302, 1.05], [-0.298, 1.05]], 10, LAYER.plain), // prettier-ignore
    strip = band([[0.294, 1.0005], [0.3, 1.003], [0.306, 1.0005]], 30, LAYER.plain), // prettier-ignore
    // steeper than 45 degrees: its sides rise more than they go across
    bead = band([[0.397, 1.0005, -0.86], [0.4, 1.004], [0.403, 1.0005, 0.86]], 30, LAYER.plain), // prettier-ignore
    lip = band([[-0.0052, 1.0005], [-0.002, 1.001, 1]], 255, LAYER.lacquer), // prettier-ignore
    rod = pos.length / 3
  // it stands on the skin with two of its four corners, and leans
  pos.push(-0.104, 1, 0.5, -0.096, 1, 0.5, -0.103, 1.12, 0.66, -0.097, 1.12, 0.66)
  for (let i = 0; i < 4; i++) (nor.push(0, 102, -76, 0), col.push(30, 30, 30, LAYER.plain))
  idx.push(rod, rod + 2, rod + 1, rod + 1, rod + 2, rod + 3)
  const p = { pos: Float32Array.from(pos), nor: Int8Array.from(nor), uv: new Float32Array(0), col: Uint8Array.from(col), idx: Uint32Array.from(idx), hard: new Float32Array(0) }, // prettier-ignore
    seam = shutLines(p),
    of = (i: number) => [...seam.subarray(i * 4, i * 4 + 4)],
    wide = (i: number) => (of(i)[3] / 255) * WIDEST
  /** The way a corner grows, as the shader reads it. */
  const unfold = ([, a, b]: number[]) => {
    const [x, y] = [a, b].map(v => (v / 255) * 2 - 1),
      z = 1 - Math.abs(x) - Math.abs(y),
      d = z < 0 ? [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1), z] : [x, y, z]
    return d.map(v => v / Math.hypot(...d))
  }
  for (let k = 0; k < 6; k++) {
    assert.deepEqual(of(gap + k * 2).slice(0, 3), [GAP, ...fold([-1, 0, 0])], 'the left side of a gap grows to the left')
    assert.deepEqual(of(gap + k * 2 + 1).slice(0, 3), [GAP, ...fold([1, 0, 0])])
    assert.ok(Math.abs(wide(gap + k * 2) - 0.004) < 2e-4, `the gap is ${wide(gap + k * 2)} m wide`)
    assert.deepEqual([0, 1, 2].map(j => of(chrome + k * 3 + j)[0]), [METAL, METAL + RIDGE, METAL]) // prettier-ignore
    assert.deepEqual([0, 1, 2].map(j => of(strip + k * 3 + j)[0]), [DARK, DARK + RIDGE, DARK]) // prettier-ignore
    assert.ok(Math.abs(wide(chrome + k * 3 + 1) - 0.012) < 5e-4, 'metal lines count with all their facets, as wide as they are across')
    assert.deepEqual([0, 1, 2].map(j => of(bead + k * 3 + j)[0]), [DARK, DARK + RIDGE, DARK], 'a steep bead has a ridge as well') // prettier-ignore
    for (const [j, way] of [-1, 0, 1].entries()) {
      const [x, y, z] = unfold(of(bead + k * 3 + j)).map(v => v || 0)
      assert.ok(way ? x * way > 0.99 : Math.abs(x) > 0.99, `corner ${j} of a bead grows along the skin, not down its side: ${[x, y, z]}`)
    }
    assert.equal(of(lip + k * 2)[0], 0)
    assert.deepEqual(of(lip + k * 2 + 1).slice(0, 3), [LIP, ...fold([-1, 0, 0])], 'the paint that bends into a gap goes with its edge')
    assert.equal(of(bar + k * 2)[0], 0, 'a bar that stands off the skin is none')
  }
  for (let i = 0; i < 4; i++) assert.equal(of(rod + i)[0], 0, 'nor a rod that only stands on it')
  assert.deepEqual([...p.col.subarray(rod * 4, rod * 4 + 4)], [30, 30, 30, LAYER.plain], 'which keeps its colour')
  assert.deepEqual(of(0), [0, 0, 0, 0], 'neither is the skin itself')
  assert.equal(p.col[gap * 4], 255, 'gaps fade into the colour of the body')
  assert.deepEqual([...p.col.subarray(strip * 4, strip * 4 + 4)], [30, 30, 30, LAYER.lacquer], 'a strip of plastic keeps its own')
  assert.equal(p.col[bar * 4], 10)
  // two bytes are enough for any direction
  for (let i = 0; i < 200; i++) {
    const [u, a] = [Math.sin(i * 1.7), i * 2.4],
      r = Math.sqrt(1 - u * u),
      d = [r * Math.cos(a), r * Math.sin(a), u] as [number, number, number],
      b = unfold([0, ...fold(d)])
    assert.ok(b[0] * d[0] + b[1] * d[1] + b[2] * d[2] > 0.9997, `${d} became ${b}`)
  }
})

test('the paint beside every gap fades with it, on all cars', () => {
  // lips that lean into a gap and stay behind mirror the sky as a row of light beads beside the dark line
  for (const kind of CAR_KINDS) {
    const { body, seam } = packCar(kind).levels[3],
      spot = (i: number) => body.pos.subarray(i * 3, i * 3 + 3).join(),
      rims = new Map<string, number>()
    for (let i = 0; i < seam.length / 4; i++) if (seam[i * 4] === GAP) rims.set(spot(i), i)
    let lips = 0
    for (let i = 0; i < seam.length / 4; i++) {
      const rim = rims.get(spot(i))
      if (seam[i * 4] !== LIP || rim === undefined) continue
      assert.deepEqual([...seam.subarray(i * 4 + 1, i * 4 + 3)], [...seam.subarray(rim * 4 + 1, rim * 4 + 3)])
      lips++
    }
    assert.ok(lips > 200, `${kind}: ${lips} corners`)
  }
})

test('two cars never stand in one place, whichever block arrives first', () => {
  const at = (key: string, x: number, z: number, yaw = 0, kind: CarKind = 'hatch') => ({
      car: { ...carOf(0), key, kind, x, y: 0, z, yaw, pitch: 0, roll: 0 } as Parked,
    }),
    { L, W, base, nose } = CARS.hatch
  assert.ok(Math.abs(overlap(at('', 0, 0).car, at('', W - 0.1, 1).car) - 0.1) < 1e-9)
  assert.ok(Math.abs(overlap(at('', 0, 0).car, at('', W + 0.4, 1).car) + 0.4) < 1e-9)
  // nose to nose; the origin is between the axles
  const front = base / 2 + nose
  assert.ok(Math.abs(overlap(at('', 0, 0).car, at('', 0, 2 * front - 0.2, Math.PI).car) - 0.2) < 1e-9)
  const aside = (L + W) / 2 - (front - L / 2) - 0.3
  assert.ok(Math.abs(overlap(at('', 0, 0).car, at('', aside, 0.1, Math.PI / 2).car) - 0.3) < 1e-9)
  const lots = [
      ['b', { cars: [at('b/0', 0.4, 0.3), at('b/1', 40, 0), at('b/2', 40 + W - 0.04, 0)] }], // almost touching is fine
      ['a', { cars: [at('a/0', 0, 0), at('a/1', -60, 7), at('a/2', -60, 11.9)] }],
      ['c', { cars: [at('c/0', 0.4 + W * 0.8, 0.3), at('c/1', -60.2, 9.5)] }], // the first one stands in b/0 only, which is left out itself
    ] as [string, { cars: { car: Parked }[] }][],
    left = [...doubles(new Map(lots))].sort()
  assert.deepEqual(left, ['b/0', 'c/1'])
  assert.deepEqual([...doubles(new Map(lots.toReversed()))].sort(), left)
})

test('a car from the recipe looks the same from afar and up close', () => {
  // reeds are only there up close, and take many random numbers
  const lists = ['drops', 'marks', 'buildings', 'near', 'trees', 'props', 'lines', 'cars', 'bridges', 'places', 'art', 'roads'],
    s = {
      v: 1,
      id: '405_5757_d3',
      e: 405750,
      n: 5757500,
      cover: 0.5,
      terrain: { step: 2, size: 126, lo: 6000, z: Buffer.from(new Int16Array(126 * 126).buffer).toString('base64') },
      paint: [{ s: 'paving', r: 'walk', p: [[0, 0, 25000, 0, 25000, 25000, 0, 25000]] }],
      ...Object.fromEntries(lists.map(k => [k, []])),
    } as unknown as Survey,
    r = { title: 'Probe', stage: 'draft', lines: [{ k: 'reeds', w: 1.2, h: 1, p: [[20, 20], [60, 60]] }], cars: [[100, 100, 0], [110, 100, 0], [120, 100, 90]] } as unknown as Recipe, // prettier-ignore
    [near, far] = [true, false].map(fine => assemble(s, r, fine, []).inst.cars)
  assert.equal(near.length, 15)
  assert.deepEqual(near, far)
})

test('the aerial is no line, and the bright line below the windows is one from close by and from across the street', () => {
  for (const kind of CAR_KINDS) {
    const { W, H } = CARS[kind],
      ends = [2, 3].map(d => {
        const { body, seam } = packCar(kind).levels[d]
        let [lo, hi] = [9, -9]
        for (let i = 0; i < seam.length / 4; i++) {
          const [x, y, z] = body.pos.subarray(i * 3, i * 3 + 3)
          assert.ok(
            Math.abs(x) > 0.03 || y < H * 0.9 || (seam[i * 4] & 3) !== DARK,
            `${kind} ${d}: the aerial would grow and fade into the paint`,
          )
          if ((seam[i * 4] & 3) === METAL && x > W * 0.35 && y > H * 0.55) [lo, hi] = [Math.min(lo, z), Math.max(hi, z)]
        }
        return [lo, hi]
      })
    assert.ok(ends[0][1] - ends[0][0] > 1.5, `${kind}: from across the street the bright line is ${ends[0][1] - ends[0][0]} m long`)
    for (const k of [0, 1])
      assert.ok(Math.abs(ends[0][k] - ends[1][k]) < 0.1, `${kind}: it ends at ${ends[0][k]}, up close at ${ends[1][k]}`)
  }
})
test('sills and wheel arches are no lines, not even in part', () => {
  for (const kind of CAR_KINDS)
    for (const { body, seam } of packCar(kind).levels)
      for (let t = 0; t < body.idx.length; t += 3) {
        const dark = [0, 1, 2].filter(k => (seam[body.idx[t + k] * 4] & 3) === DARK).length,
          at = [...body.pos.subarray(body.idx[t] * 3, body.idx[t] * 3 + 3)].map(v => v.toFixed(2))
        assert.ok(!dark || dark === 3, `${kind}: a triangle that is only partly a line at ${at}`)
      }
})

const wheelWith = (design: 0 | 1) => {
  // a tyre all around, and one spoke of each design
  const m = new Mesh()
  m.solid = false
  for (let i = 0; i < 12; i++) {
    const at = (r: number, k: number): [number, number, number] => [0.1, r * Math.cos((k / 6) * Math.PI), r * Math.sin((k / 6) * Math.PI)]
    m.face([at(0.2, i), at(0.3, i), at(0.3, i + 1), at(0.2, i + 1)], 'plain')
  }
  for (const [k, z] of [
    [0, 0.02],
    [1, 0.04],
  ] as const) {
    m.wear = ONLY.rim[k]
    m.face([[0.12, 0, -z], [0.12, 0.2, -z], [0.12, 0.2, z], [0.12, 0, z]], 'lacquer') // prettier-ignore
  }
  m.wear = 1
  return { g: surfaceGeometry(m.pack()), look: lookOf(0, design) }
}
test('fast wheels turn into rings without a jump', () => {
  const { g, look } = wheelWith(0),
    all = g.index!.count,
    [spokes, rest] = [partOf(g, true).index!.count, partOf(g, false).index!.count]
  assert.equal(spokes + rest, all)
  assert.equal(spokes, 12, 'one spoke of each design')
  const mat = () => new THREE.MeshBasicMaterial(),
    fleet = { carMat: mat(), rimMat: mat(), ringMat: mat() } as unknown as Fleet,
    r = new Rims(g, 0.3, '#c9ccce', look, fleet),
    [a, b] = r.group.children as THREE.InstancedMesh[],
    hub = new THREE.Object3D(),
    seen = (m: THREE.InstancedMesh) => (m.visible ? m.geometry.getAttribute('veil').getX(0) : 0)
  let last = 1
  for (let fast = 0; fast <= 14; fast += 0.1) {
    for (let i = 0; i < 4; i++) r.set(i, hub, i % 2 > 0, fast * 7, fast)
    const now = seen(a)
    assert.ok(now <= last && last - now < 0.08, `the spokes fade evenly, ${last} to ${now} at ${fast}`)
    assert.ok(Math.abs(now + seen(b) - 1) < 1e-6, 'what the spokes lose the rings gain')
    // sorting and blending four wheels costs something, so whole spokes are drawn like the rest of the car
    assert.equal(a.material === fleet.carMat, now === 1)
    last = now
  }
  assert.equal(last, 0)
  const x = new THREE.Box3().setFromBufferAttribute(b.geometry.getAttribute('position') as THREE.BufferAttribute)
  assert.ok(x.max.y > 0.17 && x.max.y < 0.23, `the rings reach as far out as the spokes, ${x.max.y}`)
})

test('the rims of the real wheels are found, whichever way they are made', () => {
  for (const kind of ['small', 'saloon'] as const) {
    const { body } = carModel(kind, 3),
      { R } = CARS[kind],
      { at } = carModel(kind, 0, false).wheels.find(w => w.left)!,
      p = body.pack(),
      // the wheel of a parked car, cut out and put with its hub into the middle
      near = (v: number) =>
        Math.abs(p.pos[v * 3] - at[0]) < 0.16 && Math.hypot(p.pos[v * 3 + 1] - at[2], p.pos[v * 3 + 2] + at[1]) < R + 0.001,
      idx = p.idx.filter((_, i) => [0, 1, 2].every(k => near(p.idx[i - (i % 3) + k]))),
      g = surfaceGeometry({ ...p, idx })
    g.translate(-at[0], -at[2], at[1])
    const rim = partOf(g, true).index!.count / 3,
      rest = partOf(g, false).index!.count / 3
    assert.ok(rim > 40 && rest > 40, `${kind}: ${rim} triangles of the rim, ${rest} of the tyre and the brake`)
    for (const design of [0, 1] as const) {
      const mat = new THREE.MeshBasicMaterial(),
        fleet = { carMat: mat, rimMat: mat, ringMat: mat } as unknown as Fleet,
        rings = new Rims(g, R, '#c9ccce', lookOf(0, design), fleet).group.children[1] as THREE.InstancedMesh,
        far = new THREE.Box3().setFromBufferAttribute(rings.geometry.getAttribute('position') as THREE.BufferAttribute).max.y / R
      assert.ok(far > 0.55 && far < 0.8, `${kind}: the rings fill the wheel up to the tyre, ${far}`)
    }
  }
})

const Z = 60
/** Nine flat blocks with one box in the middle one; positions count from the south-west corner of all nine. */
function town(x: number, y: number, w: number, d: number, h: number, tint: string): Around {
  const columns = Array.from({ length: 9 }, (_, n) => {
    const m = new Mesh()
    // prettier-ignore
    m.face([[0, 0, Z], [250, 0, Z], [250, 250, Z], [0, 250, Z]], { mat: 'plaster', tint: '#808080' })
    if (n === 4) box(m, [x + w / 2 - COLS, y + d / 2 - COLS, Z], w, d, h, 0, { mat: 'plaster', tint })
    return columnsOf(m, new Panes(), () => Z)
  })
  return { columns, trees: columns.map(() => []) }
}
test('cars mirror the houses that are there', () => {
  // a red house 20 m north of the viewer, 12 m high, with the sun in the south
  const [W, H, N] = [128, 48, 96],
    [x, y] = [375, 375],
    v = surroundings({
      x,
      y,
      z: Z + 1,
      around: town(x - 15, y + 20, 30, 10, 12, '#c03020'),
      sun: { dir: [0, -Math.SQRT1_2, Math.SQRT1_2], light: [4, 4, 4] },
      sky: [1.2, 1.2, 1.2],
    }),
    out = new Uint8Array(W * H * 4),
    road = new Uint8Array(N * N * 4),
    at = (col: number, row: number) => out.subarray((row * W + col) * 4, (row * W + col) * 4 + 4),
    rowOf = (up: number) => Math.floor((Math.atan(up) / UP) * H)
  // piece by piece, as in the game
  for (let i = 0; i < W; i += 16) v.panorama(out, W, H, i, i + 16)
  for (let j = 0; j < N; j += 8) v.road(road, N, j, j + 8)
  const top = rowOf(11 / 20),
    [r, g, b, a] = at(0, 2)
  assert.ok(r > g * 1.5 && r > b * 1.5, `a red wall in the north: ${[r, g, b]}`)
  assert.ok(a / 255 >= SOLID)
  assert.ok(at(0, top - 2)[3] > 0 && at(0, top + 2)[3] === 0, 'as high as the house, and the sky above it')
  for (const col of [W / 4, W / 2, (3 * W) / 4]) assert.equal(at(col, 4)[3], 0, 'open land all around: only sky')
  const facts = {
      z: Z + 1,
      around: town(x - 15, y + 20, 30, 10, 12, '#c03020'),
      sun: { dir: [0, -0.7, 0.7], light: [4, 4, 4] },
      sky: [1, 1, 1],
    } satisfies Partial<View>,
    nearer = surroundings({ ...facts, x, y: y + 10 }),
    close = new Uint8Array(W * H * 4)
  nearer.panorama(close, W, H)
  assert.ok(close[3] > out[3], 'what stands closer has a higher alpha')
  // on the pavement right in front of it, less than one step of a ray away
  const front = new Uint8Array(W * H * 4)
  surroundings({ ...facts, x, y: y + 19.6 }).panorama(front, W, H)
  assert.ok(front[2 * W * 4 + 3] > close[3] && front[2 * W * 4] > front[2 * W * 4 + 1] * 1.5, 'nobody looks through the wall he stands at')
  const ground = (dx: number, dy: number) => road[((N / 2 + dy) * N + N / 2 + dx) * 4 + 3]
  assert.equal(ground(0, 0), 255, 'the road lies in the sun')
  assert.equal(ground(0, 25), 0, 'no road where the house stands')
  assert.equal(ground(0, 35), 128, 'its shadow falls to the north')
})
