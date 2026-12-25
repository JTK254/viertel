// The car you drive: a rigid body on four sprung wheels, with real grip limits and a chassis that hits walls.
import * as THREE from 'three'
import { brake, hands, steeringWheel, wheel } from '../kit/carparts.ts'
import { CAR_KINDS, CARS, cockpitOf, ONLY, type CarKind, type CarShape } from '../kit/cars.ts'
import { SURFACE_CODE } from '../kit/ground.ts'
import { wheelDust } from '../kit/carpack.ts'
import { LAYER } from '../kit/materials.ts'
import { bodyGeometry, plateUv, type Fleet, type Lamp, type Parked } from './fleet.ts'
import { paneGeometry } from './glass.ts'
import { engineOf, Motor } from './motor.ts'
import type { Physics } from './physics.ts'
import { partOf, Rims } from './rims.ts'
import { surfaceGeometry } from './surface.ts'
import type { World } from './world.ts'

const MASS = 1320,
  G = 9.81,
  K = 36000,
  C = 3300,
  FREE = 0.205,
  COM = 0.46,
  H = 1 / 120
const v1 = new THREE.Vector3(),
  v2 = new THREE.Vector3(),
  v3 = new THREE.Vector3(),
  q1 = new THREE.Quaternion(),
  m1 = new THREE.Matrix4()
type Wheel = {
  at: THREE.Vector3
  left: boolean
  front: boolean
  c: number
  last: number
  spin: number
  /** `c` and `spin` one step ago. */ was: [number, number]
  /** Turns a second. */ fast: number
  mesh: THREE.Object3D
  load: number
  touch: boolean
  contact: THREE.Vector3
  long: number
  /** For the ear: the hardest blow to its spring since somebody listened, m/s, and how much it drags over the ground, 0 … 1. */
  bump: number
  drag: number
}
export type Controls = { gas: number; steer: number; hand: boolean }
/** Lit lamps are drawn in one plain colour, by a material that knows nothing of trims. So the lamps of the other trim are left out here. */
function lampsOf(g: THREE.BufferGeometry, look: number) {
  const mark = (g.getAttribute('wear') as THREE.InterleavedBufferAttribute).data.array,
    other = Math.round((ONLY.trim[1 - (look & 1)] - 1) * 127),
    idx = g.index!.array
  return g.setIndex(Array.from(idx).filter((_, i) => mark[idx[i - (i % 3)] * 4 + 3] !== other))
}
const GRIP: Record<number, number> = {
  [SURFACE_CODE.grass]: 0.62,
  [SURFACE_CODE.forest]: 0.55,
  [SURFACE_CODE.scrub]: 0.5,
  [SURFACE_CODE.water]: 0.3,
}

/** A place, and which way up something is there. */
type Spot = { pos: THREE.Vector3; q: THREE.Quaternion }
const spot = (): Spot => ({ pos: new THREE.Vector3(), q: new THREE.Quaternion() }),
  put = (o: Spot, at: Spot) => {
    o.pos.copy(at.pos)
    o.q.copy(at.q)
  },
  /** Somebody who gets out: how wide, and from the knees up how tall. Kerbs are for the legs. */
  BODY = { r: 0.29, knee: 0.34, tall: 1.42 }

/** Whether somebody can step from the side of a car or bicycle at `from` to the ground at `to`, `room` metres away, with nothing solid on the way
 *  and no car there. Returns where they stand then. */
export function stepOut(phys: Physics, fleet: Pick<Fleet, 'around'>, from: THREE.Vector3, to: THREE.Vector3, room: number) {
  // houses are hollow: behind a wall there is room as well, so it is the whole way that has to be free
  const body = new THREE.Vector3(),
    free = [0, 1, 2, 3].every(i => {
      body.lerpVectors(from, to, i / 3).y += BODY.knee
      const push = phys.capsule(body, BODY.tall, BODY.r, undefined, true)
      // a wall may push somebody nearer to the car, but not into it
      return Math.hypot(push.x, push.z) < room - BODY.r
    })
  if (!free) return null
  const spot = new THREE.Vector3(body.x, to.y, body.z),
    me = { x: spot.x, z: spot.z, c: 1, s: 0, hx: BODY.r, hz: BODY.r }
  if (fleet.around(spot.x, spot.z, 5).some(p => Math.abs(p.y - spot.y) < 1.5 && overlap(me, boxOf(p.kind, p.x, p.z, p.yaw)))) return null
  return spot
}

export class Car {
  kind: CarKind
  shape: CarShape
  paint: string
  plate: number
  look: number
  key: string
  group = new THREE.Group()
  /** The steering wheel, turning around its column. */ private rim = new THREE.Group()
  private rims: Rims
  /** The shade on the ground below. */ private patch: NonNullable<Fleet['driven']>
  /** What shines, and only while it does. */ private lamps: Partial<Record<Lamp, THREE.Object3D>> = {}
  /** The driver has chosen to go backwards. */ private backwards = false
  /** Hands of the instruments: revolutions, speed. */ private hands: THREE.Object3D[] = []
  private sweep: number
  /** Where one sees it: on its way between the last two steps, because hardly any picture falls on the end of one. Camera, sound and whoever
   *  gets out go by this. */
  pos = new THREE.Vector3()
  q = new THREE.Quaternion()
  /** Where the last step has taken it, and the one before. Only `update` has the car there, for as long as it reckons. */
  private now = spot()
  private was = spot()
  v = new THREE.Vector3()
  w = new THREE.Vector3()
  wheels: Wheel[] = []
  steer = 0
  /** Engine and gearbox. They follow the car; what moves it are the forces in `step`. */ motor: Motor
  rpm = 0
  gear = 1
  /** What the driver does just now. */ pedals: Controls = { gas: 0, steer: 0, hand: false }
  speed = 0
  private inertia: THREE.Vector3
  private rest = 0
  private flipped = 0
  /** `car`: it was a parked car. */
  onHit: (hard: number, at: THREE.Vector3, car: boolean) => void = () => {}
  /** What sliding along a wall has cost since somebody last asked: how hard they press against each other times how far, joules. */ rub = 0
  private world: World
  private phys: Physics
  private fleet: Fleet
  surface = 0
  private balls: THREE.Vector3[] = []
  loose: Loose[] = []
  constructor(p: Parked, world: World, phys: Physics, fleet: Fleet) {
    this.kind = p.kind
    this.shape = CARS[p.kind]
    this.paint = p.paint
    this.plate = p.plate
    this.look = p.look
    this.key = p.key
    this.motor = new Motor(engineOf(p.kind, p.plate))
    this.world = world
    this.phys = phys
    this.fleet = fleet
    this.group.add(buildCar(p, fleet))
    const S = this.shape,
      m = fleet.pack(this.kind).drive,
      C = cockpitOf(this.kind),
      [front, rear] = [true, false].map(front =>
        [wheel(S.R, 3, this.kind, front), brake(S.R, 3, front).caliper].map(o => {
          const g = surfaceGeometry(o.pack())
          paintGeo(g, this.paint, this.look)
          return dim(g, 0.35, rim => wheelDust(rim, front))
        }),
      )
    // the rims of both axles are alike, only the brakes behind them differ
    this.rims = new Rims(
      front[0],
      S.R,
      this.paint,
      this.look,
      fleet,
      m.wheels.map(w => w.at[1] < 0),
    )
    this.group.add(this.rims.group)
    for (const w of m.wheels) {
      const h = new THREE.Group(),
        [turns, stands] = w.at[1] < 0 ? front : rear,
        q = new THREE.Mesh(partOf(turns, false), fleet.carMat),
        caliper = new THREE.Mesh(stands, fleet.carMat)
      q.receiveShadow = caliper.receiveShadow = true
      q.rotation.y = w.left ? 0 : Math.PI
      caliper.scale.x = w.left ? 1 : -1
      const spin = new THREE.Group()
      spin.add(q)
      h.add(spin, caliper)
      this.group.add(h)
      this.wheels.push({
        at: new THREE.Vector3(w.at[0], S.R + 0.115, -w.at[1]),
        left: w.left,
        front: -w.at[1] > 0,
        c: 0.1,
        last: 0.1,
        spin: 0,
        was: [0.1, 0],
        fast: 0,
        mesh: h,
        load: 0,
        touch: true,
        contact: new THREE.Vector3(),
        long: 0,
        bump: 0,
        drag: 0,
      })
    }
    const column = new THREE.Group(),
      sg = surfaceGeometry(steeringWheel(C.wheel.r, 3).pack())
    paintGeo(dim(sg, 0.5), this.paint, this.look)
    column.position.set(C.wheel.at[0], C.wheel.at[2], -C.wheel.at[1])
    column.rotation.x = C.wheel.lean
    this.rim.add(new THREE.Mesh(sg, fleet.ownMat))
    column.add(this.rim)
    this.group.add(column)
    const I = hands(this.kind),
      ig = surfaceGeometry(I.mesh.pack())
    paintGeo(dim(ig, 0.5), this.paint, this.look)
    this.sweep = I.sweep
    for (const [x, y, z] of I.at) {
      const tilt = new THREE.Group(),
        hand = new THREE.Mesh(ig, fleet.ownMat)
      tilt.position.set(x, z, -y)
      tilt.rotation.x = I.lean
      tilt.add(hand)
      this.group.add(tilt)
      this.hands.push(hand)
    }
    this.group.traverse(o => (o.renderOrder ||= 1)) // after the dark patch on the ground, see engine/contact.ts
    // the roof keeps the sun off them
    for (const o of [this.rim, ...this.hands]) o.traverse(m => (m.receiveShadow = true))
    for (const k in m.lamps) {
      const l = (this.lamps[k as Lamp] = new THREE.Mesh(lampsOf(surfaceGeometry(m.lamps[k as Lamp]), this.look), fleet.lampMat[k as Lamp]))
      l.visible = k === 'head'
      this.group.add(l)
    }
    const F = S.base / 2 + S.nose,
      B = F - S.L,
      r = 0.4
    for (const z of [F - r, F - r - 1, (F + B) / 2, B + r + 0.9, B + r])
      for (const x of [-1, 1]) this.balls.push(new THREE.Vector3(x * (S.W / 2 - r), S.clear + r + 0.06, z))
    for (const z of [0.5, -0.9]) this.balls.push(new THREE.Vector3(0.4, S.H - 0.42, z), new THREE.Vector3(-0.4, S.H - 0.42, z))
    this.inertia = new THREE.Vector3(
      (MASS / 12) * (S.L ** 2 + S.H ** 2),
      (MASS / 12) * (S.L ** 2 + S.W ** 2) * 1.05,
      (MASS / 12) * (S.W ** 2 + S.H ** 2) * 1.5,
    )
    this.q.setFromEuler(new THREE.Euler(p.pitch, p.yaw, p.roll, 'YXZ'))
    this.pos.set(p.x, p.y, p.z).add(v1.set(0, COM, 0).applyQuaternion(this.q))
    this.patch = fleet.driven = { car: this.group, model: CAR_KINDS.indexOf(this.kind), m: new Float32Array(16), press: 1 }
    this.hold()
    this.sync()
  }
  get yaw() {
    const f = this.forward(v1)
    return Math.atan2(f.x, f.z)
  }
  /** How far the steering wheel is turned, radians, to the left positive. Less than in a real car, so that hands can stay on it. */
  get turn() {
    return THREE.MathUtils.clamp(this.steer * 3.4, -1.9, 1.9)
  }
  forward(o: THREE.Vector3) {
    return o.set(0, 0, 1).applyQuaternion(this.q)
  }
  up(o: THREE.Vector3) {
    return o.set(0, 1, 0).applyQuaternion(this.q)
  }
  /** Model origin: on the ground between the axles. */
  origin(o = new THREE.Vector3()) {
    return o.set(0, -COM, 0).applyQuaternion(this.q).add(this.pos)
  }
  parked(): Parked {
    const o = this.origin(),
      e = new THREE.Euler().setFromQuaternion(this.q, 'YXZ')
    return {
      key: this.key,
      kind: this.kind,
      paint: this.paint,
      plate: this.plate,
      look: this.look,
      x: o.x,
      y: o.y,
      z: o.z,
      yaw: e.y,
      pitch: e.x,
      roll: e.z,
    }
  }
  /** Where there is room to get out, at the driver's door first: on ground about as high as the car's, with nothing solid on the way there and
   *  no other car. */
  exit(): THREE.Vector3 | null {
    const { phys, shape: S } = this,
      // a car that lies on its side is as wide as it was high, and what was below it is no ground
      lies = this.up(v1).y < 0.7,
      q = lies ? new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw) : this.q,
      side = new THREE.Vector3(1, 0, 0).applyQuaternion(q),
      ahead = new THREE.Vector3(0, 0, 1).applyQuaternion(q),
      o = this.origin()
    if (lies) o.copy(this.pos).setY(phys.down(this.pos.x, this.pos.y, this.pos.z, 3)?.y ?? this.pos.y)
    const half = lies ? Math.max(S.W / 2, S.H) : S.W / 2,
      nose = S.base / 2 + S.nose
    for (const [x, z] of [
      [half, 0.1],
      [-half, 0.1],
      [half, -1.2],
      [-half, -1.2],
      [0, nose - S.L],
      [0, nose],
    ])
      for (const room of [0.45, 0.31]) {
        const from = o.clone().addScaledVector(side, x).addScaledVector(ahead, z),
          to = from.clone().addScaledVector(x ? side : ahead, Math.sign(x || z) * room),
          ground = phys.down(to.x, to.y + 0.7, to.z, 1.4)
        if (!ground) continue
        to.y = ground.y + 0.02
        const free = stepOut(phys, this.fleet, from, to, room)
        if (free) return free
      }
    return null
  }
  private impulse(j: THREE.Vector3, at: THREE.Vector3) {
    // at: world position
    this.v.addScaledVector(j, 1 / MASS)
    const t = v3.copy(at).sub(this.pos).cross(j).applyQuaternion(q1.copy(this.q).invert())
    t.set(t.x / this.inertia.x, t.y / this.inertia.y, t.z / this.inertia.z).applyQuaternion(this.q)
    this.w.add(t)
  }
  velAt(at: THREE.Vector3, o: THREE.Vector3) {
    return o.copy(this.w).cross(v3.copy(at).sub(this.pos)).add(this.v)
  }
  update(dt: number, c: Controls) {
    put(this, this.now)
    this.rest += Math.min(dt, 0.05)
    const f0 = this.forward(new THREE.Vector3())
    this.speed = this.v.dot(f0)
    const max = THREE.MathUtils.lerp(0.6, 0.1, Math.min(1, Math.abs(this.speed) / 34) ** 0.7),
      drift = Math.abs(this.speed) > 4 ? Math.atan2(this.v.dot(v2.set(1, 0, 0).applyQuaternion(this.q)), Math.abs(this.speed)) : 0,
      want = c.steer * max + THREE.MathUtils.clamp(-drift * -0.35, -0.25, 0.25) * (Math.abs(c.steer) < 0.1 ? 1 : 0),
      rate = (Math.abs(want) < Math.abs(this.steer) ? 5.5 : 3) * dt
    this.steer += THREE.MathUtils.clamp(want - this.steer, -rate, rate)
    const [e, n] = this.world.map(this.pos)
    const ground = this.world.heightAt(e, n)
    if (ground === null) {
      // still loading: wait instead of falling through the world
      this.rest = 0
      this.hold()
      this.sync()
      return
    }
    c = this.edge(c)
    if (this.pos.y < ground - 1.2 || !Number.isFinite(this.pos.y)) this.upright() // fell through a gap: back onto the ground
    this.surface = this.world.surfaceUnder(e, n, this.origin(v1).y)
    const turned = this.wheels.map(w => w.spin)
    let steps = 0
    while (this.rest >= H) {
      this.rest -= H
      put(this.was, this)
      for (const w of this.wheels) ((w.was[0] = w.c), (w.was[1] = w.spin))
      this.step(c)
      steps++
    }
    if (steps) this.wheels.forEach((w, i) => (w.fast = (w.spin - turned[i]) / (2 * Math.PI * steps * H)))
    // what pushes it out of a wall does so for the way there as well, or one would see it in the wall for a moment
    put(this.now, this)
    this.collide()
    this.was.pos.add(v1.subVectors(this.pos, this.now.pos))
    put(this.now, this)
    this.signal(c)
    this.loose = this.loose.filter(l => {
      const go = l.update(dt)
      if (!go) this.fleet.leave(l.car)
      return go
    })
    const part = this.rest / H
    this.pos.lerpVectors(this.was.pos, this.now.pos, part)
    this.q.slerpQuaternions(this.was.q, this.now.q, part)
    this.sync(part)
    this.motor.update(dt, c.gas, this.speed, !this.wheels.some(w => w.front && w.touch))
    this.rpm = this.motor.rpm
    this.gear = this.motor.gear
    this.pedals = c
  }
  /** Where the built city ends there is nothing to drive on. The car brakes for that by itself, and none of its ends goes beyond. */
  private edge(c: Controls): Controls {
    const { L, W } = this.shape,
      fw = this.forward(new THREE.Vector3()).setY(0).normalize(),
      ends = (dir: THREE.Vector3, far: number) => !this.world.blockAt(...this.world.map(v2.copy(this.pos).addScaledVector(dir, far)))
    for (const [dir, far] of [
      [fw, L / 2],
      [new THREE.Vector3(fw.z, 0, -fw.x), W / 2],
    ] as const)
      for (const s of [1, -1]) {
        const v = this.v.dot(dir)
        if (v * s > 0 && ends(dir, s * (far + 0.3))) this.v.addScaledVector(dir, -v)
      }
    const v = this.v.dot(fw),
      way = Math.sign(v)
    if (Math.abs(v) > 0.8) return ends(fw, way * (L / 2 + 0.6 + (v * v) / 13)) ? { ...c, gas: -way } : c
    // … and there it stands, or it would creep on with the gas down
    return c.gas && ends(fw, Math.sign(c.gas) * (L / 2 + 0.3)) ? { ...c, gas: 0 } : c
  }
  /** Lamps tell the others what the driver does. */
  private signal({ gas, hand }: Controls) {
    const v = this.speed,
      on = Math.abs(gas) > 0.05 ? Math.sign(gas) : 0
    // rolling back is not enough: somebody has to want it. Then it holds until the car stands or is to go forwards.
    this.backwards = on < 0 ? this.backwards || v < 0.6 : this.backwards && !on && v < -0.3
    const { brake, reverse } = this.lamps
    if (brake) brake.visible = hand || on * v < -0.6
    if (reverse) reverse.visible = this.backwards
  }
  private step(c: Controls) {
    const up = this.up(new THREE.Vector3()),
      fw = this.forward(new THREE.Vector3()),
      dir = v1.copy(up).negate().clone(),
      J = new THREE.Vector3()
    this.v.y -= G * H
    let touching = 0
    const reverse = c.gas < 0 && this.speed < 0.6,
      braking = (c.gas < 0 && this.speed > 0.6) || (c.gas > 0 && this.speed < -0.6),
      P = 98000,
      runs = this.motor.phase === 'run',
      drive =
        braking || !runs
          ? 0
          : c.gas * Math.min(reverse ? 4200 : 6400, P / Math.max(3, Math.abs(this.speed))) * (this.speed < -11 && reverse ? 0 : 1),
      // whoever has the foot on the gas before the engine runs does not want to roll down the hill
      brake = braking ? Math.abs(c.gas) * 12500 : (!runs || Math.abs(c.gas) < 0.05) && Math.abs(this.speed) < 1.2 ? 3000 : 0
    for (const w of this.wheels) {
      const mount = w.at
          .clone()
          .add(v2.set(0, -COM, 0))
          .applyQuaternion(this.q)
          .add(this.pos),
        R = this.shape.R,
        nm = new THREE.Vector3(),
        d = this.phys.cast(mount, dir, FREE + R, nm)
      w.touch = d !== null && nm.dot(up) > 0.35
      if (!w.touch) {
        w.c = Math.max(-0.06, w.c - H * 1.2)
        w.last = w.c
        w.load = w.drag = 0
        w.spin += (this.speed / R) * H
        continue
      }
      touching++
      w.c = Math.min(FREE + R - d!, 0.19)
      const vc = (w.c - w.last) / H
      w.bump = Math.max(w.bump, vc)
      w.last = w.c
      w.load = Math.max(0, K * w.c + C * THREE.MathUtils.clamp(vc, -4, 4) + (w.c > 0.16 ? (w.c - 0.16) * 260000 : 0))
      w.contact.copy(mount).addScaledVector(dir, d!)
      J.copy(nm).multiplyScalar(w.load * H)
      this.impulse(J, w.contact)
      const f = fw.clone()
      if (w.front) f.applyAxisAngle(up, this.steer)
      f.addScaledVector(nm, -f.dot(nm)).normalize()
      const s = new THREE.Vector3().crossVectors(nm, f),
        v = this.velAt(w.contact, new THREE.Vector3()),
        vl = v.dot(f),
        vs = v.dot(s),
        lock = c.hand && !w.front,
        [e, n] = [w.contact.x + this.world.origin[0], this.world.origin[1] - w.contact.z],
        mu = (GRIP[this.world.surfaceUnder(e, n, w.contact.y)] ?? 1.02) * (lock ? 0.62 : w.front ? 1.02 : 1.06)
      let fs = ((-vs * (MASS / 4)) / H) * 0.22,
        fl =
          (drive / 2) * (w.front ? 1 : 0) +
          (lock || brake
            ? -Math.sign(vl) * Math.min(((Math.abs(vl) * (MASS / 4)) / H) * 0.5, lock ? 6000 : (brake / 4) * (w.front ? 1.25 : 0.75))
            : 0) -
          vl * 7
      const lim = mu * w.load,
        tot = Math.hypot(fs, fl)
      if (tot > lim) {
        const q = lim / tot
        fs *= q
        fl *= q
      }
      w.drag = tot > lim ? Math.min(1, Math.hypot(vs, lock ? vl * 0.6 : 0) / 4) : 0
      J.copy(f)
        .multiplyScalar(fl * H)
        .addScaledVector(s, fs * H)
      this.impulse(J, v2.copy(w.contact).addScaledVector(up, 0.22).clone())
      if (!lock) w.spin += (vl / R) * H
    }
    if (this.surface === SURFACE_CODE.water) this.v.multiplyScalar(1 - 1.4 * H)
    this.v.addScaledVector(this.v, -0.00042 * this.v.length() * H * 1.1)
    const damp = touching > 2 ? 1.1 : 0.25
    this.w.multiplyScalar(1 - damp * H)
    this.pos.addScaledVector(this.v, H)
    const a = this.w.length() * H
    if (a > 1e-9) this.q.premultiply(q1.setFromAxisAngle(v2.copy(this.w).normalize(), a)).normalize()
    this.flipped = up.y < 0.3 && this.v.length() < 1.5 ? this.flipped + H : 0
    if (this.flipped > 1.6) this.upright()
  }
  upright() {
    const y = this.yaw
    this.q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), y)
    this.v.set(0, 0, 0)
    this.w.set(0, 0, 0)
    const [e, n] = this.world.map(this.pos),
      h = this.world.heightAt(e, n)
    if (h !== null) {
      // On a bridge the ground is far below. What counts is what all four corners find below them, or it would stand on every wall it got stuck on.
      const { L, W } = this.shape,
        dir = this.forward(new THREE.Vector3()),
        top = Math.max(h, Number.isFinite(this.pos.y) ? this.pos.y - COM : h) + 1
      let floor = 1e9
      for (const f of [-L / 3, L / 3])
        for (const s of [-W / 2, W / 2])
          floor = Math.min(floor, this.phys.down(this.pos.x + dir.x * f + dir.z * s, top, this.pos.z + dir.z * f - dir.x * s, 80)?.y ?? h)
      this.pos.y = Math.max(h, floor)
    }
    this.pos.y += COM + 0.25
    this.flipped = 0
    this.hold()
  }
  /** It was put where it is now, and did not get there by itself. Whoever sets `pos` or `q` from outside calls this afterwards. */
  hold() {
    put(this.was, this)
    put(this.now, this)
  }
  private collide() {
    const up = this.up(new THREE.Vector3())
    let worst = 0,
      car = false
    const where = new THREE.Vector3()
    for (let pass = 0; pass < 2; pass++)
      for (const b of this.balls) {
        const c = b
            .clone()
            .add(v1.set(0, -COM, 0))
            .applyQuaternion(this.q)
            .add(this.pos),
          h = this.phys.ball(c, 0.4)
        if (!h || (h.n.dot(up) > 0.62 && up.y > 0.5)) continue
        this.pos.addScaledVector(h.n, h.depth * 0.9)
        const at = c.addScaledVector(h.n, -0.4),
          j = this.bounce(h.n, at, 1 / MASS, 0.12)
        if (j > worst) {
          worst = j
          where.copy(at)
        }
      }
    // parked cars nearby; a real knock sends them sliding
    const o = this.origin(new THREE.Vector3()),
      me = boxOf(this.kind, o.x, o.z, this.yaw)
    for (const p of [...this.fleet.around(this.pos.x, this.pos.z, 6), ...this.loose.map(l => l.car)]) {
      if (Math.abs(p.y - o.y) > 1.3) continue
      const hit = overlap(me, boxOf(p.kind, p.x, p.z, p.yaw))
      if (!hit) continue
      const n = new THREE.Vector3(hit.nx, 0, hit.nz),
        at = new THREE.Vector3(hit.x, this.pos.y, hit.z)
      this.pos.addScaledVector(n, hit.depth * 0.8)
      let l = this.loose.find(q => q.car.key === p.key)
      const rel = -this.velAt(at, v2).dot(n)
      if (rel > 0.8 && !l && this.loose.length < 8) {
        l = new Loose({ ...p }, this.phys)
        this.fleet.slide(l.car)
        this.loose.push(l)
      }
      const j = this.bounce(n, at, l ? 1 / MASS + 1 / MASS : 1 / MASS, 0.1, l ? l.velAt(at) : undefined)
      if (l && j) l.push(n, -j, at)
      if (j > worst) {
        worst = j
        car = true
        where.copy(at)
      }
    }
    if (worst > 400) this.onHit(Math.min(1, worst / 9000), where, car)
  }
  private bounce(n: THREE.Vector3, at: THREE.Vector3, invMass: number, e: number, other?: THREE.Vector3): number {
    const v = this.velAt(at, new THREE.Vector3())
    if (other) v.sub(other)
    const vn = v.dot(n)
    if (vn >= 0) return 0
    const r = at.clone().sub(this.pos).cross(n).applyQuaternion(q1.copy(this.q).invert()),
      I = this.inertia,
      k = invMass + r.x ** 2 / I.x + r.y ** 2 / I.y + r.z ** 2 / I.z,
      j = (-(1 + e) * vn) / k,
      t = v.addScaledVector(n, -vn),
      tl = t.length(),
      J = n.clone().multiplyScalar(j)
    // whoever only leans on something creeps to and fro, and that is no sliding
    if (tl > 0.5) this.rub += j * tl
    if (tl > 0.05) J.addScaledVector(t, -Math.min(j * 0.28, tl * MASS * 0.3) / tl)
    this.impulse(J, at)
    return j
  }
  /** Puts everything one sees where it belongs. `part`: how much of the last step is over. */
  sync(part = 1) {
    this.origin(this.group.position)
    this.group.quaternion.copy(this.q)
    this.wheels.forEach((w, i) => {
      const c = w.was[0] + (w.c - w.was[0]) * part,
        spin = w.was[1] + (w.spin - w.was[1]) * part
      w.mesh.position.set(w.at.x, w.at.y - (FREE - Math.max(-0.02, c)), w.at.z)
      w.mesh.rotation.y = w.front ? this.steer : 0
      w.mesh.children[0].rotation.x = spin
      this.rims.set(i, w.mesh, w.left, spin, w.fast)
    })
    this.rim.rotation.z = -this.turn
    // scales end at 7000 revolutions and 200 km/h
    ;[this.rpm / 7000, Math.abs(this.speed) / 55.6].forEach((k, i) => (this.hands[i].rotation.z = Math.min(1, k) * this.sweep))
    this.ground()
  }
  /** The shade under the car lies on the plane through the lowest points of its tyres. While it flies, the shade stays below and fades. */
  private ground() {
    const { R, base } = this.shape,
      m = m1.identity()
    let h = 0,
      nose = 0,
      side = 0
    for (const w of this.wheels) {
      const y = w.mesh.position.y - R
      h += y / 4
      nose += (w.front ? y : -y) / (2 * base)
      side += (w.left ? y : -y) / (4 * Math.abs(w.at.x))
    }
    v1.set(1, side, 0).normalize()
    v2.set(0, nose, 1).normalize()
    m.makeBasis(v1, v3.crossVectors(v2, v1).normalize(), v2).setPosition(0, h, 0)
    this.group.updateMatrix()
    m.premultiply(this.group.matrix).toArray(this.patch.m)
    let up = 0
    if (!this.wheels.some(w => w.touch)) {
      const [e, n] = this.world.map(this.group.position),
        y = this.world.heightAt(e, n) ?? -1e3
      up = Math.max(0, this.patch.m[13] - y)
      this.patch.m[13] -= up
    }
    this.patch.press = this.up(v1).y < 0.5 ? 0 : Math.max(0, 1 - up / 0.7)
  }
  dispose() {
    this.group.removeFromParent()
    this.group.traverse(o => {
      const g = (o as THREE.Mesh).geometry
      if (g) g.dispose()
      if (o instanceof THREE.InstancedMesh) o.dispose()
    })
    if (this.fleet.driven === this.patch) this.fleet.driven = null
    this.loose.forEach(l => this.fleet.leave(l.car))
  }
}

const paintGeo = (g: THREE.BufferGeometry, paint: string, look: number) => {
  const c = new THREE.Color(paint),
    n = g.getAttribute('position').count,
    a = new Float32Array(n * 4)
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b, look], i * 4)
  g.setAttribute('ipaint', new THREE.BufferAttribute(a, 4))
}
/** The same share of the daylight kept off everywhere, for parts that turn, and the dust on them: on what is made of lacquer, and on the rest. */
const dim = (g: THREE.BufferGeometry, by: number, dust: (lacquer: boolean) => number = () => 0) => {
  const tint = g.getAttribute('tint').array,
    shade = new Uint8Array(tint.length)
  for (let i = 0; i < shade.length; i += 4) shade.set([by * 255, 0, 255, dust(tint[i + 3] === LAYER.lacquer) * 255], i)
  return g.setAttribute('shade', new THREE.BufferAttribute(shade, 4, true))
}
/** Body, glass and plates of a single car, without wheels. */
export function buildCar({ kind, paint, plate, look }: Pick<Parked, 'kind' | 'paint' | 'plate' | 'look'>, fleet: Fleet): THREE.Group {
  const g = new THREE.Group(),
    { drive: m, plates } = fleet.pack(kind),
    b = bodyGeometry(m)
  paintGeo(b, paint, look)
  const body = new THREE.Mesh(b, fleet.ownMat),
    glass = new THREE.Mesh(paneGeometry(m.glass), fleet.carGlass)
  body.receiveShadow = glass.receiveShadow = true
  glass.renderOrder = 5 // after the panes of all parked cars
  // For somebody inside, the panes are no surface: ambient occlusion would darken the street along their edges.
  glass.onBeforeRender = () => {
    fleet.carGlass.depthWrite = !fleet.inside
  }
  glass.onAfterRender = () => {
    fleet.carGlass.depthWrite = true
  }
  g.add(body, glass, fleet.shadowOf(kind))
  const uv = plateUv(plate)
  plates.forEach((p, i) => {
    const q = new THREE.PlaneGeometry(0.52, 0.114),
      r = new Float32Array(16)
    for (let k = 0; k < 4; k++) r.set(uv, k * 4)
    q.setAttribute('rect', new THREE.BufferAttribute(r, 4))
    const mesh = new THREE.Mesh(q, fleet.plateMat)
    mesh.position.set(p[0], p[2], -p[1])
    mesh.rotation.y = i ? Math.PI : 0
    g.add(mesh)
  })
  return g
}
type Box = { x: number; z: number; c: number; s: number; hx: number; hz: number }
function boxOf(k: CarKind, x: number, z: number, yaw: number): Box {
  const S = CARS[k],
    mid = S.base / 2 + S.nose - S.L / 2,
    s = Math.sin(yaw),
    c = Math.cos(yaw)
  return { x: x + s * mid, z: z + c * mid, c, s, hx: S.W / 2 - 0.02, hz: S.L / 2 - 0.02 }
}
/** Overlap of two turned rectangles: smallest push that separates `a` from `b`, and roughly where they touch. */
function overlap(a: Box, b: Box): { nx: number; nz: number; depth: number; x: number; z: number } | null {
  const dx = a.x - b.x,
    dz = a.z - b.z
  let best = 1e9,
    nx = 0,
    nz = 0
  for (const [q, side] of [
    [a, 0],
    [a, 1],
    [b, 0],
    [b, 1],
  ] as [Box, number][]) {
    const x = side ? q.c : q.s,
      z = side ? -q.s : q.c,
      ra = (o: Box) => Math.abs(o.hx * (o.c * x - o.s * z)) + Math.abs(o.hz * (o.s * x + o.c * z)),
      d = dx * x + dz * z,
      pen = ra(a) + ra(b) - Math.abs(d)
    if (pen <= 0) return null
    if (pen < best) {
      best = pen
      const s = d < 0 ? -1 : 1
      nx = x * s
      nz = z * s
    }
  }
  const inside = (o: Box, x: number, z: number) => {
      const u = (x - o.x) * o.c - (z - o.z) * o.s,
        v = (x - o.x) * o.s + (z - o.z) * o.c
      return Math.abs(u) <= o.hx + 0.02 && Math.abs(v) <= o.hz + 0.02
    },
    pts: number[][] = []
  for (const [o, p] of [
    [a, b],
    [b, a],
  ])
    for (const i of [-1, 1])
      for (const j of [-1, 0, 1]) {
        const x = o.x + o.c * o.hx * i + o.s * o.hz * j,
          z = o.z - o.s * o.hx * i + o.c * o.hz * j
        if (inside(p, x, z)) pts.push([x, z])
      }
  const n = pts.length || 1,
    s = pts.reduce((q, p) => [q[0] + p[0], q[1] + p[1]], [0, 0])
  return { nx, nz, depth: best, x: pts.length ? s[0] / n : (a.x + b.x) / 2, z: pts.length ? s[1] / n : (a.z + b.z) / 2 }
}
/** A parked car that was hit: slides and turns on locked wheels until it stands still. */
class Loose {
  car: Parked
  private vx = 0
  private vz = 0
  private w = 0
  private phys: Physics
  constructor(p: Parked, phys: Physics) {
    this.car = p
    this.phys = phys
  }
  velAt(at: THREE.Vector3) {
    return new THREE.Vector3(this.vx + this.w * (at.z - this.car.z), 0, this.vz - this.w * (at.x - this.car.x))
  }
  push(n: THREE.Vector3, j: number, at: THREE.Vector3) {
    this.vx += (n.x * j) / MASS
    this.vz += (n.z * j) / MASS
    this.w += ((at.z - this.car.z) * n.x * j - (at.x - this.car.x) * n.z * j) / (MASS * 2.1)
  }
  update(dt: number) {
    const v = Math.hypot(this.vx, this.vz),
      k = Math.max(0, 1 - (6.2 * dt) / Math.max(v, 0.01))
    this.vx *= k
    this.vz *= k
    this.w *= Math.max(0, 1 - (4.5 * dt) / Math.max(Math.abs(this.w), 0.01))
    const c = this.car
    c.x += this.vx * dt
    c.z += this.vz * dt
    c.yaw += this.w * dt
    const b = boxOf(c.kind, c.x, c.z, c.yaw)
    for (const i of [-1, 0, 1]) {
      const p = new THREE.Vector3(b.x + b.s * b.hz * 0.8 * i, c.y + 0.75, b.z + b.c * b.hz * 0.8 * i),
        h = this.phys.ball(p, 0.85)
      if (h && h.n.y < 0.6) {
        c.x += h.n.x * h.depth
        c.z += h.n.z * h.depth
        const d = this.vx * h.n.x + this.vz * h.n.z
        if (d < 0) {
          this.vx -= h.n.x * d * 1.1
          this.vz -= h.n.z * d * 1.1
        }
      }
    }
    const g = this.phys.down(c.x, c.y + 0.8, c.z, 3)
    if (g) c.y += (g.y - c.y) * Math.min(1, dt * 12)
    return v > 0.05 || Math.abs(this.w) > 0.03
  }
}
