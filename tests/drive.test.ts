// The car somebody drives, as one sees it and as one gets in and out of it: a real one on a flat world, without a browser.
import assert from 'node:assert/strict'
import test from 'node:test'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { MeshBVH } from 'three-mesh-bvh'
import { Car, type Controls } from '../engine/drive.ts'
import type { Fleet, Parked } from '../engine/fleet.ts'
import type { Input } from '../engine/input.ts'
import { Physics } from '../engine/physics.ts'
import { NECK, View } from '../engine/view.ts'
import type { World } from '../engine/world.ts'
import { packCar } from '../kit/carpack.ts'
import { CARS } from '../kit/cars.ts'

const pack = packCar('hatch'),
  mat = new THREE.MeshBasicMaterial(),
  up = new THREE.Vector3(0, 1, 0),
  GO: Controls = { gas: 1, steer: 0, hand: false },
  REST: Controls = { gas: 0, steer: 0, hand: false }
/** A flat world with boxes in it (middle x, z, width, depth, from which height to which) and a car in the middle that looks along z, its
 *  driver's side towards +x. `hill`: how steep the ground is, `gap`: the ground ends there on the driver's side. */
function place(boxes: number[][] = [], parked: Partial<Parked>[] = [], { hill = 0, gap = 450, roll = 0, yaw = 0, runs = true } = {}) {
  const g = mergeGeometries(
    [[gap - 450, 0, 900, 900, -1, 0], ...boxes].map(([x, z, w, d, lo, hi]) =>
      new THREE.BoxGeometry(w, hi - lo, d).translate(x, (lo + hi) / 2, z).rotateX(hill),
    ),
  )
  const block = { e: 0, n: 0, bvh: new MeshBVH(g), reach: new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(), new THREE.Vector3(1e4, 1e4, 1e4)) }, // prettier-ignore
    world = {
      origin: [0, 0],
      blockAt: () => block,
      pos: (e: number, n: number, h = 0) => new THREE.Vector3(e, h, -n),
      map: (p: THREE.Vector3) => [p.x, -p.z],
      heightAt: (_: number, n: number) => Math.tan(hill) * n,
      surfaceUnder: () => 0,
    } as unknown as World,
    others = parked.map((p, i) => ({ key: `${i}`, kind: 'hatch', x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, ...p })),
    fleet = {
      pack: () => pack,
      shadowOf: () => new THREE.Object3D(),
      around: () => others,
      slide: (p: Parked) => others.splice(others.findIndex(o => o.key === p.key), 1),
      lampMat: {},
      ...Object.fromEntries(['carMat', 'ownMat', 'rimMat', 'ringMat', 'carGlass', 'plateMat'].map(n => [n, mat])),
    } as unknown as Fleet,
    phys = new Physics(world),
    car = new Car({ key: 'mine', kind: 'hatch', paint: '#22375c', plate: 4, look: 0, x: 0, y: roll ? 0.9 : 0.02, z: 0, yaw, pitch: hill, roll }, world, phys, fleet) // prettier-ignore
  if (runs) {
    car.motor.start()
    drive(car, 2, REST)
  }
  return { car, phys }
}
function drive(car: Car, seconds: number, c: Controls, hz = 60) {
  for (let t = 0; t < seconds - 1e-6; t += 1 / hz) car.update(1 / hz, c)
}
const ahead = (car: Car, v: number) => car.v.copy(car.forward(new THREE.Vector3())).multiplyScalar(v)

test('at any number of frames a second the car goes as far in each as its speed says', () => {
  for (const hz of [30, 60, 75, 144]) {
    const { car } = place(),
      was = new THREE.Vector3(),
      q = new THREE.Quaternion(),
      wheel = car.wheels[0].mesh.children[0]
    drive(car, 3, GO)
    // the clock of a screen is never quite even
    for (let i = 0; i < 2 * hz; i++) {
      const dt = 1 / hz + (((i * 7) % 5) - 2) * 6e-5,
        spin = wheel.rotation.x,
        k = i < hz ? 0 : 0.3
      was.copy(car.group.position)
      q.copy(car.group.quaternion)
      car.update(dt, { ...GO, steer: k })
      const share = (way: number, due: number, what: string) =>
        assert.ok(Math.abs(way / due - 1) < 0.02, `${what} at ${hz} a second: ${(way / due).toFixed(2)} of what is due`)
      share(car.group.position.distanceTo(was), car.v.length() * dt, 'the car')
      if (!k) share((wheel.rotation.x - spin) * car.shape.R, car.speed * dt, 'a wheel')
      if (i > 1.5 * hz) share(car.group.quaternion.angleTo(q), car.w.length() * dt, 'turning')
      // camera, sound and whoever gets out go by the same place
      assert.ok(car.origin().distanceTo(car.group.position) < 1e-9 && car.q.angleTo(car.group.quaternion) < 1e-6)
    }
  }
})
test('in a crash nobody sees the car inside the wall', () => {
  for (const hz of [60, 144])
    for (let k = 0; k < 9; k++) {
      const wall = 12 + k * 0.05,
        { car } = place([[0, wall + 0.5, 60, 1, 0, 4]]),
        nose = new THREE.Vector3(),
        S = car.shape
      ahead(car, 14)
      let most = -9
      for (let t = 0; t < 1.2; t += 1 / hz) {
        car.update(1 / hz, REST)
        nose.set(0.6, 0.5, S.base / 2 + S.nose).applyQuaternion(car.group.quaternion)
        most = Math.max(most, nose.add(car.group.position).z - wall)
      }
      assert.ok(most > -0.1 && most < 0.03, `${(most * 100).toFixed(0)} cm in the wall at ${hz} frames a second`)
    }
})
test('sliding along a wall is felt all the way, without knock after knock; leaning on one or pushing a parked car is no sliding', () => {
  const watch = (car: Car, seconds: number, c: Controls) => {
    let slid = 0,
      knocks = 0,
      joules = 0
    car.rub = 0
    car.onHit = () => knocks++
    for (let i = 0; i < seconds * 60; i++) {
      car.update(1 / 60, c)
      if (car.rub > 50) slid++
      joules += car.rub
      car.rub = 0
    }
    return { slid: slid / seconds / 60, knocks, watts: joules / seconds }
  }
  // a house on the driver's side, and somebody who steers into it with all his might
  const { car } = place([[3, 0, 3, 200, 0, 4]])
  ahead(car, 11)
  drive(car, 0.5, { ...GO, steer: 1 })
  const along = watch(car, 1.5, { ...GO, steer: 1 })
  assert.ok(along.slid > 0.8 && along.watts > 1e4 && along.watts < 2e5, JSON.stringify(along))
  assert.ok(along.knocks < 3, `${along.knocks} knocks`)
  const away = (drive(car, 0.6, { ...GO, steer: -1 }), watch(car, 0.3, { ...GO, steer: -0.3 }))
  assert.equal(away.watts, 0)
  const { car: stuck } = place([[0, 4, 60, 1, 0, 4]])
  drive(stuck, 3, GO)
  for (const steer of [0, 1, -1]) assert.ok(watch(stuck, 1, { ...GO, steer }).watts < 100, `against a wall, steering ${steer}`)
  const { car: pushing } = place([], [{ z: 5 }])
  drive(pushing, 0.5, GO)
  const push = watch(pushing, 1.5, GO)
  assert.ok(push.watts < 1500 && pushing.loose.length === 1 && pushing.pos.z > 1, `${push.watts} W, pushed ${pushing.pos.z} m`)
})

test('the wheels do not pull before the engine runs, but they brake', () => {
  for (const gas of [1, -1]) {
    // a steep street, up and down
    for (const hill of [0, 0.12, -0.12]) {
      const { car } = place([], [], { hill, runs: false })
      drive(car, 0.6, REST)
      const from = car.pos.clone()
      car.motor.start(0.45)
      let t = 0
      for (; car.motor.phase !== 'run'; t += 1 / 60) {
        car.update(1 / 60, { ...GO, gas })
        assert.ok(car.pos.distanceTo(from) < 0.05, `rolls off on a slope of ${hill} after ${t.toFixed(2)} s`)
      }
      if (gas > 0) assert.ok(t < 0.5, `the engine takes ${t.toFixed(2)} s`)
      drive(car, 1, { ...GO, gas })
      assert.ok(car.speed * gas > 1.5, `then it goes: ${car.speed.toFixed(1)} m/s`)
    }
  }
  for (const c of [
    { ...REST, gas: -1 },
    { ...REST, hand: true },
  ]) {
    const { car } = place([], [], { runs: false })
    drive(car, 0.5, REST)
    ahead(car, 8)
    car.motor.start(9)
    drive(car, 0.8, c)
    assert.ok(car.speed < 6, `${c.hand ? 'handbrake' : 'brake'}: still ${car.speed.toFixed(1)} m/s`)
  }
})
test('getting out: never through a wall, over a railing or into another car', () => {
  const wall = (x: number, hi = 4, d = 60) => [x, 0, 0.1, d, 0, hi],
    { W: wide, L, base, nose } = CARS.hatch,
    W = wide / 2,
    front = [0, base / 2 + nose + 0.4, 4, 0.1, 0, 4],
    back = [0, base / 2 + nose - L - 0.4, 4, 0.1, 0, 4],
    where = (...a: Parameters<typeof place>) => {
      const { car, phys } = place(...a),
        at = car.exit()
      if (!at) return 'nowhere'
      const from = car.origin().setY(at.y + 1.1),
        way = at.clone().setY(at.y + 1.1).sub(from) // prettier-ignore
      assert.equal(phys.cast(from, way.clone().normalize(), way.length()), null, 'something is in between')
      assert.ok(Math.abs(at.y) < 0.1, `${at.y.toFixed(2)} m up`)
      way.applyAxisAngle(up, -car.yaw)
      return Math.abs(way.x) > 0.9 ? (way.x > 0 ? 'left' : 'right') : way.z > 0 ? 'ahead' : 'behind'
    }
  assert.equal(where(), 'left', "the driver's door comes first")
  for (const room of [0.05, 0.25, 0.5]) {
    assert.equal(where([wall(W + room + 0.05)]), 'right', `a wall ${room} m away`)
    assert.equal(where([wall(W + room + 0.05), wall(-W - room - 0.05)]), 'behind')
  }
  assert.equal(where([wall(W + 1)]), 'left', 'room enough')
  assert.equal(where([wall(1.2), wall(-1.2), back]), 'ahead')
  assert.equal(where([wall(1.2), wall(-1.2), back, front]), 'nowhere')
  // on a bridge: the railing is lower than the eyes, and behind it there is nothing, or a ledge far below
  assert.equal(where([wall(1.3, 1)], [], { gap: 1.4 }), 'right')
  assert.equal(where([[6, 0, 9, 60, -3, -1.2]], [], { gap: 1.1 }), 'right')
  // a kerb is no wall, and beside the trunk of a tree there is room
  assert.equal(where([[1.6, 0, 1, 60, 0, 0.08]]), 'left')
  const tree = [1.3, 0.1, 0.4, 0.4, 0, 3]
  assert.equal(where([tree]), 'right')
  assert.equal(where([tree, wall(-1.2)]), 'left')
  for (const room of [0.3, 0.5]) assert.equal(where([], [{ x: 1.8 + room }, { x: -1.8 - room }]), 'behind', `cars ${room} m away`)
  assert.equal(where([], [{ x: 2.6 }, { x: -2.6 }]), 'left')
  // lying on its side or its roof, whichever way it points
  for (const roll of [Math.PI / 2, -Math.PI / 2, Math.PI])
    for (const turned of [0, 30, 90, 135, 180, 270])
      assert.equal(
        where([], [], { roll, yaw: (turned * Math.PI) / 180, runs: false }),
        'left',
        `${roll.toFixed(1)} over, ${turned} degrees`,
      )
})
test('at the wheel one can look round as far as a neck turns, and gets there softly', () => {
  const cam = new THREE.PerspectiveCamera(),
    view = new View(cam, { cast: () => null, ball: () => null } as unknown as Physics),
    input = { lookX: 0, lookY: 0, zoom: 0 } as Input,
    at = new THREE.Vector3(),
    side = (yaw: number) => Math.atan2(Math.sin(view.yaw - yaw), Math.cos(view.yaw - yaw)),
    look = (x: number, yaw: number, y = 0) => {
      input.lookX = x
      input.lookY = y
      view.update(1 / 60, { at, eye: at, yaw, q: new THREE.Quaternion().setFromAxisAngle(up, yaw), speed: 0, car: true, size: 4 }, input)
      return side(yaw)
    }
  view.mode = 2
  for (const way of [1, -1]) {
    view.reset(1)
    let last = look(0, 1),
      step = 9
    for (let i = 0; i < 90; i++) {
      const now = look(-way * 50, 1),
        d = (now - last) * way
      assert.ok(now * way <= NECK + 1e-9 && d >= 0, `${now.toFixed(2)} rad`)
      // slower and slower, never at once
      assert.ok(d <= step + 1e-9 && step - d < (step > 8 ? 9 : 0.04))
      step = d
      last = now
    }
    assert.ok(last * way > NECK - 0.02, 'and nearly all the way')
    // the car turns away under the eyes, then the head comes along
    for (let i = 1; i < 60; i++) assert.ok(Math.abs(look(0.001, 1 - way * i * 0.02)) <= NECK + 1e-9)
    assert.ok(Math.abs(look(way * 200, 1 - way * 59 * 0.02)) < NECK - 0.4, 'back it goes at once')
    // over the shoulder one cannot look down into the empty collar, straight ahead one sees the pedals
    view.reset(0)
    for (let i = 0; i < 60; i++) look(-way * 60, 0, 60)
    assert.ok(view.pitch > -0.2)
    view.reset(0)
    for (let i = 0; i < 60; i++) look(0, 0, 60)
    assert.ok(view.pitch < -1.3)
  }
  // whoever leaves the mouse alone looks at the road again, and stays there in a bend
  view.reset(0)
  for (let i = 0; i < 9; i++) look(-80, 0)
  for (let i = 0; i < 200; i++) look(0, 0)
  assert.ok(Math.abs(side(0)) < 0.01)
  for (let i = 0; i < 30; i++) assert.ok(Math.abs(look(0, i * 0.03)) < 0.01)
})
