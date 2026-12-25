// The bicycle you ride. Two wheels that roll over the ground, legs that push, and a lean that belongs to every curve. It is no rigid body like
// the car: the rider keeps the balance, so what counts is how fast it goes, how tight it turns and what stands in the way.
import * as THREE from 'three'
import { bikeFit, bikeParts, BIKE_PARTS, WHEEL, type BikeFit, type BikePart } from '../kit/bikes.ts'
import { SURFACE_CODE } from '../kit/ground.ts'
import { LEANS, TURNS, type Cycling } from './cyclist.ts'
import { stepOut } from './drive.ts'
import { outOfCar, type Fleet, type ParkedBike } from './fleet.ts'
import { RIDE } from './pace.ts'
import type { Physics } from './physics.ts'
import { surfaceGeometry } from './surface.ts'
import type { World } from './world.ts'

export type Pedalling = {
  /** 1 pedals, −1 brakes and then pushes the bicycle backwards. */ go: number
  /** How fast the legs want to go, m/s. */ top: number
  /** −1 … 1, to the left positive. */ steer: number
  brake: boolean
}
const G = 9.81,
  { R, F, B } = WHEEL,
  BASE = F - B,
  /** Metres a second squared: the hardest push from standing, brakes, and how hard a curve may pull. All on dry asphalt. */
  PUSH = 3,
  BRAKE = 5,
  STOP = 6.5,
  CURVE = 5.4,
  /** The tightest curve at walking pace, 1/m, and how quickly handlebar and lean follow the wish, 1/s. */
  TIGHT = 0.7,
  FOLLOW = 5.5,
  /** Watts per kilogram of rider and bicycle, at ease and with all one has. More than people have, or 45 km/h would take a minute. */
  EASY = 7.5,
  HARD = 12.5,
  /** What the air takes, 1/m. */
  AIR = 0.0042,
  /** The highest kerb a wheel climbs, and how much speed each metre of climbing at once costs. */
  KERB = 0.22,
  JAR = 1.3,
  BACK = -1.1,
  /** Deep water: how far below its surface the wheels come to rest. */
  DEEP = 0.55,
  /** Where the bicycle and its rider touch walls: how far ahead, how wide and how high above the wheels. */
  BODY = [
    [0.63, 0.27, 1.1],
    [-0.1, 0.25, 1.75],
    [-0.57, 0.24, 1.0],
  ] as const,
  /** Along the tyre: how far ahead of the hub, and how high it is above the lowest point there. */
  TYRE = [-0.25, -0.13, 0, 0.13, 0.25].map(d => [d, R - Math.sqrt(R * R - d * d)] as const),
  /** What rolling costs, m/s², and how much grip is left. Kinds of ground that feel alike share a number. */
  GROUND: Record<number, [roll: number, grip: number]> = {
    [SURFACE_CODE.grass]: [1, 0.65],
    [SURFACE_CODE.forest]: [1, 0.6],
    [SURFACE_CODE.scrub]: [1.6, 0.55],
    [SURFACE_CODE.dirt]: [0.5, 0.7],
    [SURFACE_CODE.gravel]: [0.2, 0.8],
    [SURFACE_CODE.sett]: [0.14, 0.9],
    [SURFACE_CODE.water]: [5, 0.4],
  },
  clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)),
  X = new THREE.Vector3(1, 0, 0),
  /** From the axes of the kit to those of the scene. */
  scene = (p: readonly [number, number, number]) => new THREE.Vector3(p[0], p[2], -p[1]),
  v1 = new THREE.Vector3(),
  v2 = new THREE.Vector3(),
  v3 = new THREE.Vector3()

type Tyre = {
  f: number
  y: number
  /** How fast it rises or falls. */ vy: number
  touch: boolean
}
export class Bike {
  bike: ParkedBike
  fit: BikeFit
  group = new THREE.Group()
  /** On the ground, below the middle of the frame. */
  pos = new THREE.Vector3()
  yaw: number
  pitch: number
  /** Leaning into a curve, to the left positive, and the little it leans on the rider's foot while it stands. */
  lean = 0
  rest = 1
  /** Along the way it points, m/s. */
  speed = 0
  /** How tight the curve is, 1/m, to the left positive. */
  curve = 0
  /** Angle of the left crank from pointing straight up, and how many turns it makes a second. */
  crank: number
  cadence = 0
  /** How hard somebody pedals, 0 … 1. */
  effort = 0
  surface = 0
  wet = false
  /** The hardest blow to the wheels since somebody last asked, 0 … 1. */
  jolt = 0
  /** Something hard is in the way. */
  onHit: (hard: number) => void = () => {}
  private front: Tyre
  private rear: Tyre
  private air = 0
  private roll = 0
  private wobble = 0
  private t = 0
  private walked = 0
  private world: World
  private phys: Physics
  private fleet: Fleet
  private parts: Partial<Record<BikePart, THREE.Object3D>> = {}
  private fork = new THREE.Group()
  private haze = new THREE.MeshBasicMaterial({ color: '#8d9394', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
  private axis: THREE.Vector3
  constructor(bike: ParkedBike, world: World, phys: Physics, fleet: Fleet) {
    this.bike = bike
    this.world = world
    this.phys = phys
    this.fleet = fleet
    this.fit = bikeFit(bike.kind)
    this.crank = this.fit.rest
    this.yaw = bike.yaw
    this.pitch = bike.pitch
    this.pos.set(bike.x, bike.y, bike.z)
    this.front = { f: F, y: bike.y, vy: 0, touch: true }
    this.rear = { f: B, y: bike.y, vy: 0, touch: true }
    const [low, high] = this.fit.head.map(scene)
    this.axis = high.clone().sub(low).normalize()
    this.build(low)
    this.free()
    this.level()
    this.sync()
  }
  /** Every part turns about a place of its own, so its shape is moved there first. */
  private build(low: THREE.Vector3) {
    const { fit, fleet, bike } = this,
      parts = bikeParts(bike.kind, bike.basket),
      paint = new THREE.Color(bike.paint),
      bb = scene(fit.crank),
      pedal = (s: number) => bb.clone().add(v1.set(s * fit.tread, s * Math.cos(fit.rest) * fit.arm, s * Math.sin(fit.rest) * fit.arm)),
      hubs = { front: new THREE.Vector3(0, R, F), rear: new THREE.Vector3(0, R, B) },
      pivot: Record<BikePart, THREE.Vector3> = {
        frame: new THREE.Vector3(),
        saddle: new THREE.Vector3(),
        steer: low,
        front: hubs.front,
        rear: hubs.rear,
        spokesF: hubs.front,
        spokesR: hubs.rear,
        crank: bb,
        pedalL: pedal(1),
        pedalR: pedal(-1),
        stand: scene([0.06, 0.14, 0.29]),
      }
    this.fork.position.copy(low)
    this.group.add(this.fork)
    for (const k of BIKE_PARTS) {
      const at = pivot[k],
        turns = k === 'steer' || k === 'front' || k === 'spokesF',
        g = surfaceGeometry(parts[k].pack()).translate(-at.x, -at.y, -at.z),
        n = g.getAttribute('position').count,
        tint = new Float32Array(n * 4)
      for (let i = 0; i < n; i++) tint.set([paint.r, paint.g, paint.b, 0], i * 4)
      g.setAttribute('ipaint', new THREE.BufferAttribute(tint, 4))
      const mesh = new THREE.Mesh(g, fleet.carMat)
      mesh.receiveShadow = true
      mesh.renderOrder = 1
      mesh.position.copy(at)
      if (turns) mesh.position.sub(low)
      ;(turns ? this.fork : this.group).add(mesh)
      this.parts[k] = mesh
    }
    // spokes that fly round are thinner than anything the eye can hold on to: what is left is a haze
    const disc = new THREE.RingGeometry(0.03, R - 0.05, 40).rotateY(Math.PI / 2)
    for (const k of ['front', 'rear'] as const) this.parts[k]!.add(new THREE.Mesh(disc, this.haze))
    this.parts.stand!.rotation.x = 1.25
    this.group.add(fleet.bikeShadow(bike.kind, bike.basket))
  }
  forward(o: THREE.Vector3) {
    return o.set(Math.sin(this.yaw), 0, Math.cos(this.yaw))
  }
  get grounded() {
    return this.air < 0.12
  }
  /** How far the handlebar is turned, to the left positive. */
  get steer() {
    return Math.atan(this.curve * BASE) * Math.cos(this.lean) + this.wobble
  }
  /** Pulls it out of a rack or away from a wall, if it stands in one. */
  private free() {
    const from = this.pos.clone(),
      dir = this.forward(new THREE.Vector3()),
      side = new THREE.Vector3(dir.z, 0, -dir.x)
    for (const [f, s] of [
      [0, 0],
      [-0.4, 0],
      [0.4, 0],
      [-0.9, 0],
      [0.9, 0],
      [0, 0.6],
      [0, -0.6],
      [-1.6, 0],
      [1.6, 0],
      [-1.2, 0.8],
      [-1.2, -0.8],
    ]) {
      // prettier-ignore
      this.pos.copy(from).addScaledVector(dir, f).addScaledVector(side, s)
      const at = this.phys.down(this.pos.x, from.y + 0.6, this.pos.z, 1.2)
      if (!at || Math.abs(at.y - from.y) > 0.35) continue
      this.pos.y = this.front.y = this.rear.y = at.y
      if (this.push(false) < 0.03) return
    }
    this.pos.copy(from)
    this.front.y = this.rear.y = from.y
  }
  update(dt: number, c: Pedalling) {
    const [e, n] = this.world.map(this.pos),
      floor = this.world.heightAt(e, n)
    // Still loading, or the edge of what is built: wait instead of falling through the world. The wheel that goes first finds out.
    const ahead = v1.copy(this.pos).addScaledVector(this.forward(v2), (Math.abs(this.speed) > 0.3 ? this.speed : c.go) < 0 ? B : F),
      end = floor === null || this.world.heightAt(...this.world.map(ahead)) === null
    if (end) this.speed = 0
    if (floor === null || end) {
      this.legs(dt, { ...c, go: 0 })
      return this.sync()
    }
    this.surface = this.world.surfaceUnder(e, n, this.pos.y)
    this.wet = this.surface === SURFACE_CODE.water
    const steps = Math.max(1, Math.ceil((Math.abs(this.speed) * dt) / 0.1), Math.ceil(dt / 0.017)),
      h = dt / steps
    for (let i = 0; i < steps; i++) this.step(h, c, this.wet ? floor - DEEP : -1e9)
    if (this.pos.y < floor - 4 && !this.wet) this.upright()
    this.legs(dt, c)
    this.sync()
  }
  private step(h: number, c: Pedalling, least: number) {
    const [roll, grip] = GROUND[this.surface] ?? [0.06, 1],
      was = this.speed
    let v = was
    if (this.grounded) {
      const climb = -G * Math.sin(-this.pitch),
        // a sprint asks for everything, a ride with a friend for much less
        hard = clamp((c.top - RIDE.run) / (RIDE.fast - RIDE.run), 0, 1),
        // … but always enough to get across a meadow
        power = c.top < RIDE.run ? Math.max(2.4, (EASY * c.top) / RIDE.run) : EASY + (HARD - EASY) * hard,
        drag = roll + AIR * v * v
      if (c.brake) v -= Math.sign(v) * Math.min(Math.abs(v), STOP * grip * h)
      else if (c.go > 0.05) {
        if (v < 0) v = Math.min(0, v + 4 * h)
        const legs = v < c.top ? Math.min(PUSH, power / Math.max(v, 1)) : 0,
          next = v + (legs + climb - drag * Math.sign(v || 1)) * h
        // whoever has reached the pace they want keeps it, and lets it run down slowly from a faster one
        v = v < c.top ? Math.min(next, c.top) : Math.max(next, Math.min(v, c.top))
        // a steep bank is climbed slowly, but nobody rolls back down it while pedalling
        if (climb < 0 && climb > -3.5) v = Math.max(v, Math.min(was, 0.8))
      } else if (c.go < -0.05) {
        if (v > 0.3) v = Math.max(0, v + (c.go * BRAKE * grip + climb) * h)
        else v = Math.max(BACK * -c.go, v - 2 * h)
      } else {
        const on = v + (climb - drag * Math.sign(v)) * h
        // at walking pace, and backwards, the feet come down and hold it
        v = v < 0.7 ? v - Math.sign(v) * Math.min(Math.abs(v), 1.6 * h) : on
        if (was * v < 0) v = 0
      }
      v = clamp(v, BACK, RIDE.fast)
      if (this.wet) v = clamp(v, -0.8, Math.max(1.2, v - 6 * h))
      // as tight as the handlebar goes, and as fast as tyres hold and somebody dares to lean
      const most = Math.min(TIGHT, (CURVE * grip) / Math.max(0.5, v * v)),
        want = clamp(c.steer, -1, 1) * most
      this.curve += (want - this.curve) * (1 - Math.exp(-h * FOLLOW))
      this.curve = clamp(this.curve, -most * 1.15, most * 1.15)
    }
    this.speed = v
    this.yaw += v * this.curve * h
    const go = v * Math.cos(this.pitch) * h
    this.pos.x += Math.sin(this.yaw) * go
    this.pos.z += Math.cos(this.yaw) * go
    this.push(true)
    this.height(h, least)
    // the curve pulls outwards as hard as gravity pulls the leaning rider inwards
    this.lean = Math.atan((this.speed * this.speed * this.curve) / G)
  }
  /** Both wheels onto the ground below them. A tyre meets a kerb before its hub is there and rolls up on it. */
  private height(h: number, least: number) {
    const { front, rear } = this
    let up = 0
    for (const w of [front, rear]) {
      const g = Math.max(this.under(w), least)
      w.vy -= G * h
      const y = w.y + w.vy * h
      if (y <= g + 0.03) {
        const rise = g - w.y,
          // what the slope does not explain is a kerb
          step = rise - Math.abs(this.speed) * h * 0.35
        if (step > 0) {
          this.speed *= Math.max(0.5, 1 - step * JAR)
          this.jolt = Math.max(this.jolt, clamp((rise / h) * 0.16, 0, 1))
        }
        if (!w.touch && w.vy < -1) this.jolt = Math.max(this.jolt, clamp(-w.vy / 5, 0, 1))
        w.vy = clamp(rise / h, -6, 0.8)
        w.y = g
        w.touch = true
      } else {
        w.y = y
        w.touch = false
      }
      if (w.touch) up++
    }
    // the frame holds the wheels together: one of them cannot fall off an edge without the other
    if (front.y < rear.y - 0.8) front.y = rear.y - 0.8
    if (rear.y < front.y - 0.8) rear.y = front.y - 0.8
    this.air = up ? 0 : this.air + h
    this.level()
  }
  private level() {
    const { front, rear } = this
    this.pitch = -Math.atan((front.y - rear.y) / BASE)
    this.pos.y = rear.y + ((front.y - rear.y) * -B) / BASE
  }
  /** Height of the ground under a wheel, or far below if there is none. */
  private under(w: Tyre) {
    let top = -1e9
    const dir = this.forward(v1)
    for (const [d, gap] of TYRE) {
      const x = this.pos.x + dir.x * (w.f + d),
        z = this.pos.z + dir.z * (w.f + d),
        at = this.phys.down(x, w.y + KERB + 0.28, z, 1.8)
      // the side of something is no ground
      if (at && at.normal.y > 0.35) top = Math.max(top, at.y - gap)
    }
    return top
  }
  /** Out of everything solid. A push at one end turns the bicycle, and what it runs into takes the speed that went that way. */
  private push(feel: boolean) {
    const dir = this.forward(new THREE.Vector3()),
      way = Math.sign(this.speed)
    let blunt = 0,
      total = 0
    for (let pass = 0; pass < 2; pass++)
      for (const [f, r, tall] of BODY) {
        const y = this.rear.y + ((this.front.y - this.rear.y) * (f - B)) / BASE + KERB,
          at = v2.copy(this.pos).addScaledVector(dir, f).setY(y),
          from = at.clone()
        this.phys.capsule(at, tall - KERB, r, m => (blunt = Math.max(blunt, -way * (m.x * dir.x + m.z * dir.z))), true)
        for (const car of this.fleet.around(at.x, at.z, 4)) {
          const out = outOfCar(car, at, r, r, tall)
          if (!out) continue
          at.x += out.x
          at.z += out.z
          blunt = Math.max(blunt, (-way * (out.x * dir.x + out.z * dir.z)) / Math.max(1e-6, Math.hypot(out.x, out.z)))
        }
        const x = at.x - from.x,
          z = at.z - from.z
        if (!x && !z) continue
        total += Math.hypot(x, z)
        const along = x * dir.x + z * dir.z,
          left = x * dir.z - z * dir.x
        // half of a push from the side moves it, the other half turns it
        this.pos.x += dir.x * along + dir.z * left * 0.6
        this.pos.z += dir.z * along - dir.x * left * 0.6
        if (feel) this.yaw += clamp((left * Math.sign(f)) / BASE, -0.2, 0.2)
      }
    if (feel && blunt > 0.02) {
      const v = Math.abs(this.speed),
        lost = v * blunt * blunt
      if (lost > 1) this.onHit(Math.min(1, lost / 9))
      // head on it stops with a little recoil, along a wall it scrapes on
      this.speed = blunt > 0.75 && v > 2 ? -way * Math.min(0.8, v * 0.08) : this.speed * (1 - blunt * blunt)
    }
    return total
  }
  /** Feet on the pedals, or one of them on the ground. */
  private legs(dt: number, c: Pedalling) {
    const v = this.speed,
      pedals = this.grounded && c.go > 0.05 && !c.brake && v < c.top + 0.3 && v > -0.1,
      // first gear, then ever longer ones
      pace = pedals ? Math.min(Math.max(v, 0.6) / 2.6, 0.35 + v * 0.105) : 0,
      still = Math.abs(v) < 0.6 && !pedals
    this.cadence += (pace - this.cadence) * (1 - Math.exp(-dt * 8))
    this.effort += ((pedals ? (v < c.top - 0.2 ? 1 : 0.4) * clamp(c.top / RIDE.fast, 0.4, 1) : 0) - this.effort) * (1 - Math.exp(-dt * 4))
    this.crank += this.cadence * 2 * Math.PI * dt
    if (!pedals && this.cadence < 0.25) {
      // whoever coasts holds the feet level, in a curve the inner one up
      const level = Math.PI / 2 + (Math.abs(this.lean) > 0.2 ? (this.lean > 0 ? -1 : 1) * 1.2 : 0),
        off = Math.abs(this.lean) > 0.2 ? 2 * Math.PI : Math.PI,
        to = level - this.crank
      this.crank += (to - off * Math.round(to / off)) * (1 - Math.exp(-dt * 4))
    }
    this.crank %= 2 * Math.PI
    this.rest += ((still ? 1 : 0) - this.rest) * (1 - Math.exp(-dt * (still ? 6 : 9)))
    this.roll = (this.roll + (v / R) * dt) % (2 * Math.PI)
    this.walked += v * dt
    // slow riders steer all the time to stay upright
    const t = (this.t += dt)
    this.wobble = (Math.sin(t * 5.1) + Math.sin(t * 3.3 + 1)) * 0.022 * clamp(1.4 - Math.abs(v) * 0.4, 0, 1) * (1 - this.rest)
  }
  /** How far it leans to the left as one sees it. */
  private get tilt() {
    return this.lean + this.rest * LEANS
  }
  /** What the rider notices of it. */
  ride(): Cycling {
    const { fit, crank, steer, lean, rest, effort, speed } = this,
      // where the left foot comes down: beside the pedal, on the ground of the world and not of the leaning frame
      out = 0.34,
      ahead = -0.02,
      // pushing backwards it takes small steps
      t = (((this.walked / 0.5) % 1) + 1) % 1,
      steps = clamp(-speed * 2, 0, 1),
      f = ahead + steps * (t < 0.7 ? 0.16 - (t / 0.7) * 0.32 : -0.16 + ((t - 0.7) / 0.3) * 0.32),
      lift = steps * (t < 0.7 ? 0 : Math.sin(((t - 0.7) / 0.3) * Math.PI) * 0.06),
      dir = this.forward(v1),
      x = this.pos.x + dir.z * out + dir.x * f,
      z = this.pos.z - dir.x * out + dir.z * f,
      own = this.pos.y - Math.sin(this.pitch) * f,
      ground = this.phys.down(x, this.pos.y + 0.35, z, 0.7)?.y ?? own,
      foot = this.group.worldToLocal(v3.set(x, clamp(ground, own - 0.12, own + 0.2) + lift, z)).clone()
    return { fit, axis: this.axis, crank, steer, lean, rest, effort, speed, foot }
  }
  /** The rider has the saddle set to their own height, so many metres lower than it was. */
  set saddle(drop: number) {
    this.parts.saddle!.position.set(0, -drop, drop * 0.27)
  }
  private sync() {
    this.group.position.copy(this.pos)
    this.group.rotation.set(this.pitch, this.yaw, -this.tilt, 'YXZ')
    const { parts, fit } = this,
      turn = this.crank - fit.rest
    this.fork.quaternion.setFromAxisAngle(this.axis, this.steer + this.rest * TURNS)
    for (const k of ['front', 'rear', 'spokesF', 'spokesR'] as const) parts[k]!.quaternion.setFromAxisAngle(X, this.roll)
    const fast = clamp((Math.abs(this.speed) - 3.5) / 3, 0, 1)
    parts.spokesF!.visible = parts.spokesR!.visible = fast < 1
    this.haze.opacity = 0.16 * fast
    this.haze.visible = fast > 0
    parts.crank!.rotation.x = turn
    for (const s of [1, -1])
      parts[s > 0 ? 'pedalL' : 'pedalR']!.position.copy(scene(fit.crank)).add(
        v1.set(s * fit.tread, s * Math.cos(this.crank) * fit.arm, s * Math.sin(this.crank) * fit.arm),
      )
    this.group.updateMatrixWorld(true)
  }
  /** Back onto its wheels, wherever it is stuck. */
  upright() {
    const [e, n] = this.world.map(this.pos),
      h = this.world.heightAt(e, n)
    // on top of whatever is here: a bridge as well as the ground below one
    if (h !== null)
      this.pos.y = this.front.y = this.rear.y = (this.phys.down(this.pos.x, Math.max(h, this.pos.y) + 1, this.pos.z, 80)?.y ?? h) + 0.05
    this.front.vy = this.rear.vy = this.speed = this.curve = this.lean = 0
    this.pitch = 0
    this.sync()
  }
  /** Where there is room to get off, on the left side first. */
  exit(): THREE.Vector3 | null {
    const dir = this.forward(new THREE.Vector3()),
      side = new THREE.Vector3(dir.z, 0, -dir.x)
    for (const [s, f] of [
      [1, -0.1],
      [-1, -0.1],
      [1, 0.6],
      [-1, 0.6],
      [1, -0.8],
      [-1, -0.8],
      [0, -1.1],
      [0, 1.1],
    ]) {
      // The second number is how much room there has to be. It is less than the way, so that no wall fits in between two looks at it.
      for (const [way, room] of [
        [0.6, 0.45],
        [0.45, 0.31],
      ]) {
        const from = this.pos.clone().addScaledVector(dir, f),
          to = from.clone().addScaledVector(side, s * way),
          ground = this.phys.down(to.x, to.y + 0.7, to.z, 1.4)?.y
        if (ground === undefined && !this.wet) continue
        to.y = Math.max(ground ?? -1e9, this.wet ? this.pos.y - 0.4 : -1e9) + 0.02
        const spot = stepOut(this.phys, this.fleet, from, to, room)
        if (spot) return spot
      }
    }
    return null
  }
  /** As it stays behind, on its own stand. */
  parked(): ParkedBike {
    // whoever leaves it in the middle of a leap finds it where it came down
    for (const w of [this.front, this.rear])
      if (!w.touch) {
        const dir = this.forward(v1)
        w.y = this.phys.down(this.pos.x + dir.x * w.f, w.y + 0.3, this.pos.z + dir.z * w.f, 80)?.y ?? w.y
      }
    this.level()
    const { x, y, z } = this.pos
    return { ...this.bike, x, y, z, yaw: this.yaw, pitch: this.pitch, roll: -0.05 }
  }
  dispose() {
    this.group.removeFromParent()
    this.haze.dispose()
    this.group.traverse(o => {
      ;(o as THREE.Mesh).geometry?.dispose()
      if (o instanceof THREE.InstancedMesh) o.dispose()
    })
  }
}
