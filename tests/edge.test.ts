// Where the built city ends: nobody gets stuck there, whether driving or on foot. And back on its wheels a car stands on what is below it.
import assert from 'node:assert/strict'
import test from 'node:test'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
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

const LAND = 54,
  V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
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
/** A city of one block, 250 m wide and flat, with boxes in it: middle x, z, width, depth, from which height above the ground to which. */
function city(boxes: number[][] = []) {
  const w = new World({ blocks: { '0_0_a1': {} } } as any, [0, 0], {} as any, id => id, 0),
    b = w.blockAt(125, 125)!
  b.heights = new Float32Array(251 * 251).fill(LAND)
  b.surface = new Uint8Array(MAP_CELLS * MAP_CELLS).fill(SURFACE_CODE.asphalt)
  b.bvh = new MeshBVH(
    mergeGeometries(
      [[125, -125, 250, 250, -1, 0], ...boxes].map(([x, z, wide, deep, lo, hi]) =>
        new THREE.BoxGeometry(wide, hi - lo, deep).translate(x, LAND + (lo + hi) / 2, z),
      ),
    ),
  )
  b.reach = new THREE.Box3(V(0, 0, -250), V(250, 99, 0))
  return w
}
function carIn(world: ReturnType<typeof city>, x: number, z: number, yaw = 0, y = 0) {
  const car = new Car({ key: 'a', kind: 'hatch', paint: '#888888', plate: 0, look: 0, x, y: LAND + y + 0.02, z, yaw, pitch: 0, roll: 0 }, world, new Physics(world), fleet) // prettier-ignore
  car.motor.start()
  drive(car, 2, 0)
  return car
}
function drive(car: InstanceType<typeof Car>, seconds: number, gas: number, steer = 0, each = () => {}) {
  for (let t = 0; t < seconds; t += 1 / 60) {
    car.update(1 / 60, { gas, steer, hand: false })
    each()
  }
}
/** How far it is from the nearest edge of the city, from inside. */
const inside = (p: THREE.Vector3) => Math.min(p.x, 250 - p.x, -p.z, 250 + p.z)

test('a car stops where the city ends, lets its driver out, and drives back', () => {
  for (const [name, yaw, gas] of [
    ['ahead', 0, 1],
    ['askew', 0.6, 1],
    ['backwards', Math.PI, -1],
  ] as const) {
    // prettier-ignore
    const car = carIn(city(), 125, -90, yaw)
    let least = 99,
      top = 0
    drive(car, 25, gas, 0, () => {
      least = Math.min(least, inside(car.pos))
      top = Math.max(top, Math.abs(car.speed))
    })
    assert.ok(top > 8, `${name}: was at ${(top * 3.6).toFixed(0)} km/h`)
    assert.ok(
      least > 1.5 && inside(car.pos) < 12,
      `${name}: came as close as ${least.toFixed(1)} m, stands at ${inside(car.pos).toFixed(1)} m`,
    )
    assert.ok(Math.abs(car.speed) < 1, `${name}: still shows ${(car.speed * 3.6).toFixed(0)} km/h`)
    assert.ok(Math.abs(car.origin().y - LAND) < 0.15 && car.up(V()).y > 0.99, `${name}: hangs over the edge`)
    assert.ok(car.exit(), `${name}: nobody can get out`)
    const from = car.pos.clone()
    drive(car, 4, -gas)
    assert.ok(car.pos.distanceTo(from) > 5, `${name}: does not get away again`)
  }
})
test('at 160 km/h it brakes in time instead of running into nothing', () => {
  const car = carIn(city(), 125, -200)
  car.v.set(0, 0, 44)
  let hardest = 0,
    was = 44
  drive(car, 12, 1, 0, () => {
    hardest = Math.max(hardest, was - car.v.length())
    was = car.v.length()
  })
  assert.ok(inside(car.pos) > 2 && Math.abs(car.speed) < 1, `stands ${inside(car.pos).toFixed(1)} m from the end`)
  assert.ok(hardest < 1.5, `loses ${(hardest * 3.6).toFixed(0)} km/h at once`)
})
test('thrown sideways towards the end of the city it stays inside as well', () => {
  const car = carIn(city(), 20, -125)
  car.v.set(-22, 0, 0)
  let least = 99
  drive(car, 3, 0, 0, () => (least = Math.min(least, inside(car.pos))))
  assert.ok(least > 0.5, `${least.toFixed(1)} m`)
})
test('on a street that is still loading a car waits and then goes on', () => {
  const world = city(),
    car = carIn(world, 125, -200),
    block = world.blockAt(125, 125)!,
    { heights } = block
  drive(car, 3, 1)
  const at = car.pos.clone(),
    v = car.v.length()
  block.heights = undefined
  drive(car, 1, 1)
  assert.ok(car.pos.distanceTo(at) < 0.5 && Math.abs(car.pos.y - at.y) < 0.05, 'waits')
  block.heights = heights
  drive(car, 0.2, 1)
  assert.ok(car.v.length() > v * 0.9, 'as fast as before')
})
test('back on its wheels a car stands on the bridge, below it, or beside the wall it was stuck on', () => {
  const deck = [125, -125, 20, 60, 2.7, 3],
    after = (boxes: number[][], y: number) => {
      const car = carIn(city(boxes), 125, -125, 0, y)
      car.upright()
      drive(car, 1.5, 0)
      return car.origin().y - LAND
    }
  assert.ok(Math.abs(after([deck], 3) - 3) < 0.15, 'on the bridge')
  assert.ok(Math.abs(after([deck], 0)) < 0.15, 'below the bridge')
  // a low wall between the wheels
  assert.ok(after([[125, -125, 0.3, 8, 0, 0.6]], 0.6) < 0.45, 'off the wall')
})
test('somebody on foot can turn round where the city ends, and walk along there', () => {
  const avatar = { root: new THREE.Object3D(), step: 0, update() {}, footfall: () => false } as unknown as Avatar,
    world = city(),
    w = new Walker(avatar, new Physics(world), world, fleet),
    go = (x: number, z: number, seconds: number) => {
      for (let t = 0; t < seconds; t += 1 / 60) w.update(1 / 60, V(x, 0, z).normalize(), 8, false)
    }
  w.place(V(125, LAND, -10), 0)
  go(0, 1, 4)
  assert.ok(inside(w.pos) > 0 && inside(w.pos) < 1, `at ${inside(w.pos).toFixed(2)} m`)
  assert.ok(Math.abs(w.pos.y - LAND) < 0.05 && w.speed < 0.5, 'stands there')
  const x = w.pos.x
  go(1, 1, 3)
  assert.ok(w.pos.x > x + 8 && inside(w.pos) > 0, 'goes along')
  go(0, -1, 2)
  assert.ok(inside(w.pos) > 8, 'and comes back')
})
