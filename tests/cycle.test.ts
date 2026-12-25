// A real bicycle on a flat world, and the two people from their real files on it, without a browser.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { MeshBVH } from 'three-mesh-bvh'
import { Avatar } from '../engine/avatar.ts'
import { Bike, type Pedalling } from '../engine/cycle.ts'
import { TURNS } from '../engine/cyclist.ts'
import type { Fleet, Parked, ParkedBike } from '../engine/fleet.ts'
import { RIDE, type Who } from '../engine/pace.ts'
import { Physics } from '../engine/physics.ts'
import type { World } from '../engine/world.ts'
import { BIKE_KINDS, BIKE_PARTS, bikeFit, bikeModel, bikeParts, type BikeKind } from '../kit/bikes.ts'
import { SURFACE_CODE } from '../kit/ground.ts'

const DT = 1 / 60,
  V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  kmh = (v: number) => `${(v * 3.6).toFixed(1)} km/h`,
  deg = (r: number) => (r * 180) / Math.PI,
  EASY: Pedalling = { go: 1, top: RIDE.run, steer: 0, brake: false },
  FAST: Pedalling = { ...EASY, top: RIDE.fast },
  REST: Pedalling = { ...EASY, go: 0 }
/** A flat world with boxes in it: middle x, z, width, depth, from which height to which. The bicycle starts in the middle and looks along z. */
function place(
  boxes: number[][] = [],
  { kind = 'holland' as BikeKind, surface = 1, cars = [] as Partial<Parked>[], hill = 0, edge = 1e9 } = {},
) {
  const g = mergeGeometries(
      [[0, 0, 900, 900, -1, 0], ...boxes].map(([x, z, w, d, lo, hi]) =>
        new THREE.BoxGeometry(w, hi - lo, d).translate(x, (lo + hi) / 2, z).rotateX(-hill),
      ),
    ),
    block = { e: 0, n: 0, bvh: new MeshBVH(g), reach: new THREE.Box3(V(-1e4, -1e4, -1e4), V(1e4, 1e4, 1e4)) },
    world = {
      origin: [0, 0],
      blockAt: () => block,
      pos: (e: number, n: number, h = 0) => V(e, h, -n),
      map: (p: THREE.Vector3) => [p.x, -p.z],
      heightAt: (_: number, n: number) => (Math.abs(n) > edge ? null : Math.tan(hill) * -n),
      surfaceUnder: () => surface,
    } as unknown as World,
    parked = cars.map((c, i) => ({ key: `${i}`, kind: 'hatch', x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, ...c })),
    fleet = {
      around: () => parked,
      carMat: new THREE.MeshBasicMaterial(),
      bikeShadow: () => new THREE.Object3D(),
    } as unknown as Fleet,
    from: ParkedBike = { key: 'b', kind, basket: false, paint: '#17191a', x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0.06 }
  return new Bike(from, world, new Physics(world), fleet)
}
function ride(b: Bike, seconds: number, c: Pedalling, each: (t: number) => void = () => {}, dt = DT) {
  for (let t = dt; t <= seconds + 1e-6; t += dt) {
    b.update(dt, c)
    each(t)
  }
}

test('at ease about 30 km/h, with all one has 45, and never more', () => {
  for (const [c, top, least, most] of [
    [EASY, RIDE.run, 3, 8],
    [FAST, RIDE.fast, 7, 13],
  ] as const) {
    // prettier-ignore
    const b = place()
    let there = 0,
      max = 0
    ride(b, 20, c, t => {
      if (!there && b.speed > top * 0.98) there = t
      max = Math.max(max, b.speed)
    })
    assert.ok(there > least && there < most, `${kmh(top)} after ${there.toFixed(1)} s`)
    assert.ok(Math.abs(b.speed - top) < 0.05 && max <= top + 1e-6, `rides ${kmh(b.speed)}, at most ${kmh(max)}`)
  }
  assert.equal(RIDE.fast * 3.6, 45)
  // a steep hill does not make it faster than that either
  const down = place([], { hill: -0.12 })
  let max = 0
  ride(down, 15, FAST, () => (max = Math.max(max, down.speed)))
  assert.ok(max <= RIDE.fast + 1e-6 && max > RIDE.fast * 0.98, `downhill ${kmh(max)}`)
})
test('it rolls on without pedalling, stops when braked, and then goes backwards slowly', () => {
  const b = place()
  ride(b, 15, FAST)
  let from = b.pos.z
  ride(b, 3, REST)
  assert.ok(b.speed > 9 && b.speed < 12, `rolls at ${kmh(b.speed)} after 3 s`)
  ride(b, 15, FAST)
  from = b.pos.z
  ride(b, 4, { ...REST, brake: true })
  const way = b.pos.z - from
  assert.ok(b.speed === 0 && way > 8 && way < 20, `stops from 45 km/h within ${way.toFixed(1)} m`)
  ride(b, 2, { ...EASY, go: -1 })
  assert.ok(b.speed < -0.8 && b.speed > -1.5, `backwards at ${kmh(b.speed)}`)
  ride(b, 2, REST)
  assert.ok(Math.abs(b.speed) < 1e-6, 'and stands')
  // left alone on a hill it stays where it is
  const hill = place([], { hill: 0.05 }),
    at = hill.pos.clone()
  ride(hill, 5, REST)
  assert.ok(hill.pos.distanceTo(at) < 0.05, `rolls away by ${hill.pos.distanceTo(at).toFixed(2)} m`)
})
test('grass is hard work', () => {
  const b = place([], { surface: SURFACE_CODE.grass })
  ride(b, 25, EASY)
  assert.ok(b.speed > 3 && b.speed < RIDE.run * 0.8, `at ease ${kmh(b.speed)}`)
  ride(b, 25, FAST)
  assert.ok(b.speed > 6.5 && b.speed < RIDE.fast * 0.85, `at full power ${kmh(b.speed)}`)
})
test('somebody who pushes the stick only a little gets across a meadow too', () => {
  for (const [surface, least] of [
    [SURFACE_CODE.grass, 0.4],
    [SURFACE_CODE.scrub, 0.4],
  ] as const)
    // prettier-ignore
    for (const top of [0.6, 1.2, 2.5]) {
      const b = place([], { surface })
      ride(b, 8, { ...EASY, go: 0.2, top })
      assert.ok(b.speed > least && b.speed <= top + 1e-6, `asks for ${kmh(top)}, gets ${kmh(b.speed)}`)
    }
})
test('the city ends somewhere: there it stops, turns round and lets its rider off', () => {
  const b = place([], { edge: 60 })
  ride(b, 20, FAST)
  assert.ok(b.speed === 0 && b.pos.z > 55 && b.pos.z < 60, `stands at ${b.pos.z.toFixed(1)} m with ${kmh(b.speed)}`)
  assert.ok(Math.abs(b.pos.y) < 0.03 && Math.abs(b.pitch) < 0.05 && b.exit(), 'on level ground')
  ride(b, 4, { ...REST, go: -1 })
  assert.ok(b.pos.z < 58, 'and goes back')
  ride(b, 130, { ...REST, go: -1 })
  assert.ok(b.speed === 0 && Math.abs(b.pos.y) < 0.03, 'at the other end as well')
})
test('put back onto its wheels it stays on the bridge, and left in the middle of a leap it comes down', () => {
  const b = place([[0, 0, 20, 60, 2.7, 3]])
  b.pos.y = 3
  b.upright()
  ride(b, 1, REST)
  assert.ok(Math.abs(b.pos.y - 3) < 0.03, `at ${b.pos.y.toFixed(2)} m`)
  const under = place([[0, 0, 20, 60, 2.7, 3]])
  under.upright()
  ride(under, 1, REST)
  assert.ok(Math.abs(under.pos.y) < 0.03, `below it at ${under.pos.y.toFixed(2)} m`)
  for (let i = 0; i < 1200 && b.grounded; i++) b.update(DT, FAST)
  assert.ok(!b.grounded && b.pos.y > 0.5, 'leaps')
  assert.ok(Math.abs(b.parked().y) < 0.03, `left at ${b.parked().y.toFixed(2)} m`)
})
test('it leans as far as the curve asks for, into the curve', () => {
  for (const top of [2, 5, RIDE.run, RIDE.fast])
    for (const side of [1, -1]) {
      const b = place()
      ride(b, 14, { ...FAST, top })
      const yaw = b.yaw
      ride(b, 1.5, { ...FAST, top, steer: side })
      const v = b.speed,
        was = b.yaw,
        q = b.pos.clone()
      ride(b, DT, { ...FAST, top, steer: side })
      const turn = (b.yaw - was) / DT,
        up = V(0, 1).applyQuaternion(b.group.quaternion),
        left = V(Math.cos(b.yaw), 0, -Math.sin(b.yaw)),
        lean = Math.atan2(up.dot(left), up.y),
        due = Math.atan((v * turn) / 9.81),
        at = `${kmh(top)} to the ${side > 0 ? 'left' : 'right'}`
      assert.ok(Math.sign(b.yaw - yaw) === side, `${at}: turns the other way`)
      assert.ok(Math.abs(lean - due) < 0.03, `${at}: leans ${deg(lean).toFixed(1)}° and not ${deg(due).toFixed(1)}°`)
      assert.ok(Math.abs(lean) < 0.62, `${at}: leans ${deg(lean).toFixed(0)}°`)
      const r = Math.abs(v / turn)
      assert.ok(r < (top > 10 ? 32 : top > 6 ? 14 : 6), `${at}: a curve of ${r.toFixed(1)} m`)
      assert.ok(b.pos.distanceTo(q) < 0.25)
    }
})
test('a kerb costs speed and throws nobody into the air, a high step stops it', () => {
  for (const top of [4, RIDE.run, RIDE.fast]) {
    const b = place([[0, 180, 60, 60, 0, 0.12]])
    let slow = 99,
      high = 0,
      before = 0
    ride(b, 24, { ...FAST, top }, () => {
      if (b.pos.z < 149) before = b.speed
      else if (b.pos.z < 153) slow = Math.min(slow, b.speed)
      high = Math.max(high, b.pos.y)
    })
    assert.ok(b.pos.z > 155 || top < RIDE.run, `${kmh(top)}: gets no farther than ${b.pos.z.toFixed(0)} m`)
    if (b.pos.z < 153) continue
    assert.ok(slow < before * 0.92 && slow > before * 0.45, `${kmh(top)}: from ${kmh(before)} down to ${kmh(slow)}`)
    assert.ok(high < 0.3, `${kmh(top)}: ${high.toFixed(2)} m up`)
  }
  const wall = place([[0, 60, 60, 60, 0, 0.45]])
  ride(wall, 8, FAST)
  assert.ok(wall.pos.z < 30 && wall.pos.y < 0.05, `climbs 45 cm: ${wall.pos.z.toFixed(1)}, ${wall.pos.y.toFixed(2)}`)
})
test('down from a kerb and down a flight of stairs it stays on its wheels', () => {
  const steps = Array.from({ length: 10 }, (_, i) => [0, -20 + (40 + i * 0.3) / 2, 20, 40 + i * 0.3, 0, (10 - i) * 0.16]),
    b = place(steps)
  b.pos.y = 1.6
  b.upright()
  ;(b as any).front.y = (b as any).rear.y = b.pos.y = 1.6
  let low = 9
  ride(b, 8, { ...EASY, top: 5 }, () => (low = Math.min(low, b.pos.y)))
  assert.ok(b.pos.z > 24 && Math.abs(b.pos.y) < 0.02 && low > -0.05, `at ${b.pos.z.toFixed(1)} m, ${b.pos.y.toFixed(2)} m high`)
  assert.ok(Math.abs(b.pitch) < 0.02)
})
test('nobody rides through a thin wall, a parked car or a gate that is too narrow', () => {
  for (let a = -1.2; a <= 1.2; a += 0.15) {
    const b = place([[0, 60, 200, 0.08, 0, 3]])
    b.pos.z = 60 - 45 * Math.cos(a)
    b.yaw = a
    let far = 0,
      hit = 0
    b.onHit = k => (hit = Math.max(hit, k))
    ride(b, 9, FAST, () => (far = Math.max(far, b.pos.z)))
    assert.ok(far < 59.96 - 0.2, `at ${deg(a).toFixed(0)}° it gets to ${far.toFixed(2)} of 59.96`)
    if (Math.abs(a) < 0.3) assert.ok(hit > 0.3, `at ${deg(a).toFixed(0)}° nobody notices: ${hit.toFixed(2)}`)
    const c = place([], { cars: [{ x: 0, z: 40, yaw: 1.57 }] })
    c.yaw = a * 0.04
    ride(c, 8, FAST, () => assert.ok(Math.abs(c.pos.z - 40) > 1 || Math.abs(c.pos.x) > 2, `in the car at ${c.pos.z.toFixed(2)}`))
  }
  const gate = place([[-5.2, 30, 10, 0.3, 0, 3], [5.2, 30, 10, 0.3, 0, 3]]) // prettier-ignore
  ride(gate, 8, FAST)
  assert.ok(gate.pos.z < 30, 'through 40 cm')
  const wide = place([[-5.6, 30, 10, 0.3, 0, 3], [5.6, 30, 10, 0.3, 0, 3]]) // prettier-ignore
  ride(wide, 8, FAST)
  assert.ok(wide.pos.z > 32, 'not through 1.2 m')
})
test('it goes the same way at any number of frames a second', () => {
  const ends = [30, 60, 144].map(hz => {
    const b = place()
    ride(b, 6, FAST, undefined, 1 / hz)
    ride(b, 2, { ...FAST, steer: 0.4 }, undefined, 1 / hz)
    return b.pos.clone()
  })
  for (const e of ends) assert.ok(e.distanceTo(ends[1]) < 0.6, `${e.distanceTo(ends[1]).toFixed(2)} m apart`)
})
test('one gets off beside it, on the free side, and it stays on its stand', () => {
  const free = place()
  ride(free, 2, REST)
  const left = free.exit()!
  assert.ok(left.x > 0.4 && left.x < 0.9 && Math.abs(left.y) < 0.05, `at ${left.toArray()}`)
  const wall = place([[0.5, 0, 0.2, 30, 0, 3]])
  ride(wall, 1, REST)
  assert.ok(wall.exit()!.x < 0, 'on the side of the wall')
  const shut = place([[0.6, 0, 0.2, 30, 0, 3], [-0.6, 0, 0.2, 30, 0, 3], [0, 1.25, 3, 0.2, 0, 3], [0, -1.25, 3, 0.2, 0, 3]]) // prettier-ignore
  assert.equal(shut.exit(), null, 'through a wall')
  // houses are hollow: a thin wall close by must never let anybody through
  for (let x = 0.3; x < 1.1; x += 0.04) {
    const thin = place([[x, 0, 0.02, 30, 0, 3]])
    ride(thin, 0.5, REST)
    const at = thin.exit()
    assert.ok(at && at.x < x - 0.2, `wall at ${x.toFixed(2)}, gets off at ${at?.x.toFixed(2)}`)
  }
  const p = free.parked()
  assert.ok(Math.abs(p.y) < 0.01 && Math.abs(p.roll) < 0.1 && p.key === 'b' && p.kind === 'holland')
})
test('the parts of a ridden bicycle make up the parked one', () => {
  for (const k of BIKE_KINDS)
    for (const basket of [false, true]) {
      const box = (l: { pos: Float32Array; idx: Uint32Array }[]) => {
          const b = new THREE.Box3()
          for (const p of l) for (const i of p.idx) b.expandByPoint(V().fromArray(p.pos, i * 3))
          return b
        },
        parts = bikeParts(k, basket),
        packs = BIKE_PARTS.map(p => parts[p].pack()),
        a = box(packs),
        b = box([bikeModel(k, 2, basket).pack()])
      for (const p of packs) assert.ok(p.idx.length, `${k}: a part is empty`)
      assert.ok(a.min.distanceTo(b.min) < 0.03 && a.max.distanceTo(b.max) < 0.03, `${k}: ${a.min.toArray()} … ${a.max.toArray()}`)
      const n = packs.reduce((s, p) => s + p.idx.length / 3, 0)
      assert.ok(n < 9000, `${k}: ${n} triangles`)
    }
})

const person = async (who: Who) => {
  const b = fs.readFileSync(new URL(`../public/people/${who}.glb`, import.meta.url)),
    g = await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.length) as ArrayBuffer, '')
  g.scene.traverse(o => {
    const m = o as THREE.Mesh
    if (m.isMesh) m.name = (m.material as THREE.Material).name
  })
  const a = new Avatar()
  ;(a as unknown as { t: number }).t = 0
  return a.fit(g, who)
}
for (const who of ['man', 'woman'] as const)
  test(`${who === 'man' ? 'Jan' : 'Lena'} rides every kind with hands on the grips and feet on the pedals`, async () => {
    const a = await person(who)
    for (const kind of BIKE_KINDS) {
      const b = place([], { kind }),
        fit = bikeFit(kind),
        scene = (p: readonly [number, number, number]) => V(p[0], p[2], -p[1]),
        /** Where a joint is, in the axes of the bicycle. */
        p = (n: string) => a.rig.p[a.rig.id(n)].clone().multiplyScalar(0.01)
      a.cyclist.mount(b.fit)
      b.saddle = a.cyclist.drop
      assert.ok(a.cyclist.drop < 0.09, `${who}, ${kind}: saddle ${(a.cyclist.drop * 100).toFixed(1)} cm lower`)
      b.group.add(a.root)
      const frame = (c: Pedalling) => {
          b.update(DT, c)
          a.update(DT, 0, false, b.ride())
        },
        check = (at: string, feet: boolean) => {
          const hip = p('L_Thigh').add(p('R_Thigh')).multiplyScalar(0.5),
            over = hip.clone().sub(scene(fit.saddle))
          assert.ok(Math.abs(over.x) < 0.05 && over.y > -0.02 && over.y < 0.12 && Math.abs(over.z) < 0.11, `${at}: hips off by ${over.toArray().map(x => x.toFixed(3))}`) // prettier-ignore
          for (const [i, s] of (['L', 'R'] as const).entries()) {
            const side = i ? -1 : 1,
              turn = b.crank + (i ? Math.PI : 0),
              pedal = scene(fit.crank).add(V(side * fit.tread, Math.cos(turn) * fit.arm, Math.sin(turn) * fit.arm)),
              ball = p(`${s}_Toe0`),
              bend = (x: string, y: string, z: string) =>
                180 -
                deg(
                  p(y)
                    .sub(p(x))
                    .angleTo(p(z).sub(p(y))),
                ),
              knee = bend(`${s}_Thigh`, `${s}_Calf`, `${s}_Foot`),
              elbow = bend(`${s}_UpperArm`, `${s}_Forearm`, `${s}_Hand`)
            if (feet || i)
              assert.ok(ball.distanceTo(pedal) < 0.02, `${at}: ${s} foot ${(ball.distanceTo(pedal) * 100).toFixed(1)} cm from its pedal`)
            assert.ok(knee > 55 && knee < 172, `${at}: ${s} knee at ${knee.toFixed(0)}°`)
            // the knee is ahead of the line from hip to ankle. On an upright bicycle it may well be behind the ankle
            const [h, k, f] = ['Thigh', 'Calf', 'Foot'].map(n => p(`${s}_${n}`)),
              line = h.z + ((f.z - h.z) * (k.y - h.y)) / (f.y - h.y)
            assert.ok(
              k.z > line + 0.03 && k.z > hip.z,
              `${at}: ${s} knee only ${((k.z - line) * 100).toFixed(1)} cm ahead of the leg's line`,
            )
            assert.ok(p(`${s}_Calf`).x * side > 0.04, `${at}: ${s} knee in the frame`)
            assert.ok(elbow > 65 && elbow < 172, `${at}: ${s} elbow at ${elbow.toFixed(0)}°`)
            // the fist is around the grip, wherever the handlebar has taken it
            const [g] = fit.grips[i].map(q =>
                scene(q)
                  .sub(scene(fit.head[0]))
                  .applyAxisAngle(b.ride().axis, b.steer + b.rest * TURNS)
                  .add(scene(fit.head[0])),
              ),
              palm = p(`${s}_Finger2`)
                .lerp(p(`${s}_Finger21`), 0.5)
                .distanceTo(g)
            assert.ok(palm < 0.05, `${at}: ${s} hand ${(palm * 100).toFixed(1)} cm from the grip`)
          }
          const trunk = p('Neck').sub(hip),
            bow = deg(Math.atan2(trunk.z, trunk.y))
          assert.ok(bow > 0 && bow < (kind === 'diamond' ? 60 : 35), `${at}: leans forward ${bow.toFixed(0)}°`)
          const face = p('LEye').add(p('REye')).multiplyScalar(0.5).sub(p('Head'))
          assert.ok(face.z > 0.02 && Math.abs(Math.atan2(face.x, face.z)) < 0.9, `${at}: looks away`)
        }
      for (let i = 0; i < 90; i++) frame(REST)
      check(`${who}, ${kind}, standing`, false)
      if (who === 'woman') {
        const [from, to] = ['Tail0', 'Tail3'].map(n => b.group.localToWorld(p(n))),
          d = to.sub(from),
          low = deg(Math.atan2(-d.y, Math.hypot(d.x, d.z)))
        assert.ok(low > 35, `${kind}: standing still, her hair hangs only ${low.toFixed(0)}° down`)
      }
      const toe = b.group.localToWorld(p('L_Toe0'))
      assert.ok(Math.abs(toe.y) < 0.025, `${who}, ${kind}: the foot is ${(toe.y * 100).toFixed(1)} cm above the ground`)
      for (const [c, s] of [
        [EASY, 6],
        [FAST, 12],
        [{ ...FAST, steer: 1 }, 2],
        [{ ...FAST, steer: -1 }, 2],
        [REST, 2],
        [{ ...EASY, top: 2, steer: 1 }, 8],
      ] as const)
        // prettier-ignore
        for (let i = 0; i < s * 60; i++) {
          frame(c)
          if (b.rest < 0.02 && i % 7 === 0) check(`${who}, ${kind}, ${kmh(b.speed)}, steering ${c.steer}, crank ${deg(b.crank).toFixed(0)}°`, true)
        }
    }
    // off again: no trace of the bicycle
    a.root.removeFromParent()
    for (let i = 0; i < 90; i++) a.update(DT, 0)
    const foot = a.rig.p[a.rig.id('L_Foot')].y
    assert.ok(foot < 14 && a.rig.p[a.rig.id('Head')].y > 140, 'stands upright')
  })
