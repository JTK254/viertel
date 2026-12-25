// A bridge over water: what drives or walks on it is on dry land, what is in the water below is not.
import assert from 'node:assert/strict'
import test from 'node:test'
import * as THREE from 'three'
import { MeshBVH } from 'three-mesh-bvh'
import type { Avatar } from '../engine/avatar.ts'
import type { Fleet } from '../engine/fleet.ts'
import { packCar } from '../kit/carpack.ts'
import { MAP_CELLS, SURFACE_CODE } from '../kit/ground.ts'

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
