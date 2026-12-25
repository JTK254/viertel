// A bridge over water: what drives or walks on it is on dry land, what is in the water below is not. And a surveyed bridge that a recipe takes away.
import assert from 'node:assert/strict'
import test from 'node:test'
import { isDeepStrictEqual } from 'node:util'
import * as THREE from 'three'
import { MeshBVH } from 'three-mesh-bvh'
import type { Avatar } from '../engine/avatar.ts'
import type { Fleet } from '../engine/fleet.ts'
import { packCar } from '../kit/carpack.ts'
import { assemble, type BlockOut } from '../kit/block.ts'
import { MAP_CELLS, SURFACE_CODE } from '../kit/ground.ts'
import type { Recipe, Survey } from '../kit/types.ts'
import { validate } from '../kit/validate.ts'

// the engine looks at the address of the page as soon as it is loaded
Object.assign(globalThis, { location: new URL('http://localhost/') })
const { Car } = await import('../engine/drive.ts'),
  { Physics } = await import('../engine/physics.ts'),
  { Walker } = await import('../engine/walker.ts'),
  { World } = await import('../engine/world.ts')

const LAKE = 54,
  /** Block 0_0_a1, level and all of it one surface. The only solid thing is a floor at height `y`: a deck, or the bed of the lake. */
  land = (surface: number, y = LAKE) => {
    const w = new World({ blocks: { '0_0_a1': {} } } as any, [0, 0], {} as any, id => id, 0),
      b = w.blockAt(125, 125)!
    b.heights = new Float32Array(251 * 251).fill(LAKE)
    b.surface = new Uint8Array(MAP_CELLS * MAP_CELLS).fill(surface)
    b.bvh = new MeshBVH(new THREE.BoxGeometry(250, 1, 250).translate(125, y - 0.5, -125))
    b.reach = new THREE.Box3(new THREE.Vector3(0, 0, -250), new THREE.Vector3(250, 99, 0))
    return w
  },
  mat = new THREE.MeshBasicMaterial(),
  pack = packCar('hatch'),
  fleet = {
    pack: () => pack,
    shadowOf: () => new THREE.Object3D(),
    around: () => [],
    leave() {},
    lampMat: {},
    ...Object.fromEntries(['carMat', 'ownMat', 'rimMat', 'ringMat', 'carGlass', 'plateMat'].map(n => [n, mat])),
  } as unknown as Fleet
/** How fast a car at full throttle is after `s` seconds on a floor at height `y` in the lake, in metres per second. */
const after = (s: number, y: number) => {
  const w = land(SURFACE_CODE.water, y),
    car = new Car({ key: 'a', kind: 'hatch', paint: '#888888', plate: 0, look: 0, x: 125, y: y + 0.02, z: -240, yaw: 0, pitch: 0, roll: 0 }, w, new Physics(w), fleet) // prettier-ignore
  car.motor.start()
  for (let t = -2; t < s; t += 1 / 60) car.update(1 / 60, { gas: t < 0 ? 0 : 1, steer: 0, hand: false })
  return car.speed
}

test('a bridge carries a car over water at full speed, and the water itself still slows it down', () => {
  const bridge = after(6, LAKE + 6),
    bed = after(6, LAKE - 1.1)
  assert.ok(bridge > 15, `${(bridge * 3.6).toFixed(0)} km/h on the bridge after six seconds`)
  assert.ok(bed < 3, `${(bed * 3.6).toFixed(0)} km/h in the lake`)
})

test('steps on a bridge sound dry, and somebody in the lake below wades', () => {
  const walk = (y: number) => {
    const heard = new Set<number>(),
      avatar = { root: new THREE.Object3D(), step: 0, update() {}, footfall: () => true } as unknown as Avatar,
      world = land(SURFACE_CODE.water, y),
      w = new Walker(avatar, new Physics(world), world, fleet)
    w.onStep = f => heard.add(f)
    w.place(new THREE.Vector3(125, y, -125), 0)
    for (let i = 0; i < 60; i++) w.update(1 / 60, new THREE.Vector3(0, 0, 1), 1.45, false)
    return { heard: [...heard], wading: w.wading }
  }
  assert.deepEqual(walk(LAKE + 6), { heard: [SURFACE_CODE.asphalt], wading: 0 })
  const { heard, wading } = walk(LAKE - 0.9)
  assert.deepEqual(heard, [SURFACE_CODE.water])
  assert.ok(wading > 0.8)
})

test('what counts is what lies under the feet: water up to its level, a lawn a little higher, then a deck', () => {
  const { water, grass, asphalt } = SURFACE_CODE,
    under = (s: number, z: number) => land(s).surfaceUnder(125, 125, LAKE + z)
  for (const z of [-1.1, -0.25, 0.02]) assert.equal(under(water, z), water, `${z} m from the level of the water`)
  for (const z of [0.3, 1, 6]) assert.equal(under(water, z), asphalt, `on a deck ${z} m above the water`)
  for (const z of [-0.3, 0, 0.35]) assert.equal(under(grass, z), grass, `on a lawn, ${z} m from its height`)
  assert.equal(under(grass, 2), asphalt, 'on a bridge over a lawn')
  const loading = land(water)
  loading.blockAt(125, 125)!.heights = undefined
  assert.equal(loading.surfaceUnder(125, 125, 99), water, 'while the heights are not there yet, the map has the say')
})

/** Level paving, 60 m above the sea, and two footbridges over it: one slopes down to the ground like that of the Stadtbad, one crosses high above its lower end. */
const SLOPE = { w: 240, k: 'footway', s: 'wood', p: [10000, 12500, 6350, 12500, 12500, 6000] },
  HIGH = { w: 240, k: 'footway', s: 'paving', p: [12000, 11000, 6400, 12000, 14000, 6400] },
  meadow = (...bridges: Survey['bridges']) =>
    ({
      v: 1,
      id: '0_0_a1',
      e: 0,
      n: 0,
      cover: 0,
      terrain: { step: 2, size: 126, lo: 6000, z: Buffer.from(new Int16Array(126 * 126).buffer).toString('base64') },
      paint: [{ s: 'paving', r: 'walk', p: [[0, 0, 25000, 0, 25000, 25000, 0, 25000]] }],
      ...Object.fromEntries(
        ['drops', 'marks', 'buildings', 'near', 'trees', 'props', 'lines', 'cars', 'places', 'art', 'roads'].map(k => [k, []]),
      ),
      bridges,
    }) as unknown as Survey,
  without = (...removeBridges: [number, number, number][]): Recipe => ({ title: 'x', stage: 'raw', removeBridges }),
  /** Whether two blocks are the same but for the time they took. Only yes or no: to print how such long lists differ takes minutes. */
  same = (a: BlockOut, b: BlockOut) => isDeepStrictEqual({ ...a, stats: { ...a.stats, ms: 0 } }, { ...b, stats: { ...b.stats, ms: 0 } })

test('a recipe takes one surveyed bridge away, near and far, and nothing else', () => {
  for (const fine of [true, false]) {
    const all = meadow(SLOPE, HIGH),
      like = (r: Recipe, s: Survey) => same(assemble(all, r, fine), assemble(s, undefined, fine))
    assert.ok(like(without([110, 125, 1]), meadow(HIGH)), 'only the one that slopes')
    assert.ok(like(without([120, 112, 1]), meadow(SLOPE)), 'only the high one')
    assert.ok(like(without([120, 125, 1]), meadow()), 'both, where they cross')
    assert.ok(like(without(), all), 'none')
    assert.ok(!like(without(), meadow(HIGH)), 'one bridge more is a difference')
  }
})

test('where a bridge was taken away nobody stands on it or bumps into its rails, and the other one still carries', () => {
  const place = (r?: Recipe) => {
      const o = assemble(meadow(SLOPE, HIGH), r, true),
        w = land(SURFACE_CODE.paving, 60),
        b = w.blockAt(125, 125)!
      b.heights = o.heights
      b.bvh = new MeshBVH(
        new THREE.BufferGeometry()
          .setAttribute('position', new THREE.BufferAttribute(o.collider!.pos, 3))
          .setIndex(new THREE.BufferAttribute(o.collider!.idx, 1)),
      )
      b.reach = b.bvh.getBoundingBox(new THREE.Box3())
      return w
    },
    /** Height of what a player stands on who comes from above. */
    floor = (w: InstanceType<typeof World>, x: number, y: number) =>
      70 - new Physics(w).cast(new THREE.Vector3(x, 70, -y), new THREE.Vector3(0, -1, 0), 40)!,
    /** How far north somebody gets in six seconds who starts south of the bridges. */
    north = (w: InstanceType<typeof World>, x: number) => {
      const avatar = { root: new THREE.Object3D(), step: 0, update() {}, footfall: () => false } as unknown as Avatar,
        p = new Walker(avatar, new Physics(w), w, fleet)
      p.place(new THREE.Vector3(x, 60.2, -121), 0)
      for (let i = 0; i < 360; i++) p.update(1 / 60, new THREE.Vector3(0, 0, -1), 1.45, false)
      return -p.pos.z
    },
    both = place(),
    one = place(without([110, 125, 1])),
    near = (a: number, b: number, what: string) => assert.ok(Math.abs(a - b) < 0.15, `${what}: ${a.toFixed(2)} m, not ${b}`)
  near(floor(both, 110, 125), 62.15, 'on the slope')
  near(floor(one, 110, 125), 60, 'where the slope was')
  for (const w of [both, one]) near(floor(w, 120, 115), 64.05, 'on the high bridge')
  assert.ok(north(both, 118) < 125, `the rail stops a walker, who got to ${north(both, 118).toFixed(1)}`)
  assert.ok(north(one, 118) > 128, `nothing stops a walker, who got to ${north(one, 118).toFixed(1)}`)
  assert.ok(north(one, 120) > 128, `the way under the high bridge is free, but a walker got to ${north(one, 120).toFixed(1)}`)
})

test('a recipe that takes away a bridge which is not there is told so, and where the nearest one is', () => {
  const say = (s: Survey, ...at: [number, number, number][]) => validate(without(...at), s)
  assert.deepEqual(say(meadow(SLOPE, HIGH), [110, 125, 1], [120, 112, 1]), [])
  assert.match(
    say(meadow(SLOPE), [110, 125, 1], [110, 130, 2]).join(),
    /^removeBridges\[1\] finds no surveyed bridge within 2 m of 110,130: the nearest one passes 5\.0 m away/,
  )
  assert.match(say(meadow(), [110, 125, 1]).join(), /^removeBridges\[0\] has nothing to take away/)
  assert.match(say(meadow(SLOPE), [110, 125] as any).join(), /removeBridges\[0\]\[2\] must be a number/)
})
