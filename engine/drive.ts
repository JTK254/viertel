// The car you drive: a rigid body on four sprung wheels, with real grip limits and a chassis that hits walls.
import * as THREE from 'three'
import { carModel, CARS, type CarKind, type CarShape } from '../kit/cars.ts'
import { wheel } from '../kit/cars.ts'
import { SURFACE_CODE } from '../kit/ground.ts'
import { plateUv, platesOf, type Fleet, type Parked } from './fleet.ts'
import { surfaceGeometry } from './surface.ts'
import type { Physics } from './physics.ts'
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
  q1 = new THREE.Quaternion()
type Wheel = {
  at: THREE.Vector3
  left: boolean
  front: boolean
  c: number
  last: number
  spin: number
  mesh: THREE.Object3D
  load: number
  slip: number
  touch: boolean
  contact: THREE.Vector3
  long: number
}
export type Controls = { gas: number; steer: number; hand: boolean }
const GRIP: Record<number, number> = {
  [SURFACE_CODE.grass]: 0.62,
  [SURFACE_CODE.forest]: 0.55,
  [SURFACE_CODE.scrub]: 0.5,
  [SURFACE_CODE.water]: 0.3,
}
let glassMat: THREE.Material

export class Car {
  kind: CarKind
  shape: CarShape
  paint: string
  plate: number
  key: string
  group = new THREE.Group()
  pos = new THREE.Vector3()
  q = new THREE.Quaternion()
  v = new THREE.Vector3()
  w = new THREE.Vector3()
  wheels: Wheel[] = []
  steer = 0
  rpm = 0
  gear = 1
  speed = 0
  private inertia: THREE.Vector3
  private rest = 0
  private flipped = 0
  brake!: THREE.MeshStandardMaterial
  onHit: (hard: number, at: THREE.Vector3) => void = () => {}
  private world: World
  private phys: Physics
  private fleet: Fleet
  skid = 0
  surface = 0
  private balls: THREE.Vector3[] = []
  loose: Loose[] = []
  constructor(p: Parked, world: World, phys: Physics, fleet: Fleet) {
    this.kind = p.kind
    this.shape = CARS[p.kind]
    this.paint = p.paint
    this.plate = p.plate
    this.key = p.key
    this.world = world
    this.phys = phys
    this.fleet = fleet
    this.group.add(buildCar(this.kind, this.paint, this.plate, fleet))
    const S = this.shape,
      m = carModel(this.kind, 2, false),
      wg = (() => {
        const g = surfaceGeometry(wheel(S.R, 2, this.kind.length).pack())
        paintGeo(g, this.paint)
        return g
      })()
    for (const w of m.wheels) {
      const h = new THREE.Group(),
        q = new THREE.Mesh(wg, fleet.carMat)
      q.castShadow = q.receiveShadow = true
      q.rotation.y = w.left ? 0 : Math.PI
      const spin = new THREE.Group()
      spin.add(q)
      h.add(spin)
      this.group.add(h)
      this.wheels.push({
        at: new THREE.Vector3(w.at[0], S.R + 0.115, -w.at[1]),
        left: w.left,
        front: -w.at[1] > 0,
        c: 0.1,
        last: 0.1,
        spin: 0,
        mesh: h,
        load: 0,
        slip: 0,
        touch: true,
        contact: new THREE.Vector3(),
        long: 0,
      })
    }
    this.brake = new THREE.MeshStandardMaterial({ color: '#3a0504', emissive: '#ff2412', emissiveIntensity: 0, roughness: 0.4 })
    const bz = -(S.L - S.base / 2 - S.nose) - 0.004,
      bg = new THREE.PlaneGeometry(0.34, 0.018)
    for (const [x, y, z] of [[0, S.H - 0.1, bz + (S.cab[3] - (S.base / 2 + S.nose - S.L)) * 0.8 + 0.05]] as [number, number, number][]) {
      const b = new THREE.Mesh(bg, this.brake)
      b.position.set(x, y, z)
      b.rotation.y = Math.PI
      this.group.add(b)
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
    this.sync()
  }
  get yaw() {
    const f = this.forward(v1)
    return Math.atan2(f.x, f.z)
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
    return { key: this.key, kind: this.kind, paint: this.paint, plate: this.plate, x: o.x, y: o.y, z: o.z, yaw: e.y, pitch: e.x, roll: e.z }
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
      this.rest = 0
      return
    }
    if (this.pos.y < ground - 1.2 || !Number.isFinite(this.pos.y)) this.upright() // fell through a gap: back onto the ground
    this.surface = this.world.surfaceAt(e, n)
    while (this.rest >= H) {
      this.rest -= H
      this.step(c)
    }
    this.collide()
    this.loose = this.loose.filter(l => {
      const go = l.update(dt)
      if (!go) {
        l.dispose()
        this.fleet.leave(l.car)
      }
      return go
    })
    this.sync()
    // sound: a five-speed box somewhere between idle and red line
    const kmh = Math.abs(this.speed) * 3.6,
      top = [0, 38, 68, 102, 140, 260]
    while (this.gear < 5 && kmh > top[this.gear] * 0.96) this.gear++
    while (this.gear > 1 && kmh < top[this.gear - 1] * 0.72) this.gear--
    const lo = this.gear > 1 ? top[this.gear - 1] * 0.5 : 0,
      want2 = 850 + 5200 * Math.min(1, Math.max(0, (kmh - lo) / (top[this.gear] - lo))) * 0.85 + Math.abs(c.gas) * 380
    this.rpm += (want2 - this.rpm) * (1 - Math.exp(-dt * 7))
    this.brake.emissiveIntensity = (c.gas < 0 && this.speed > 0.5) || c.hand ? 3 : 0
  }
  private step(c: Controls) {
    const up = this.up(new THREE.Vector3()),
      fw = this.forward(new THREE.Vector3()),
      dir = v1.copy(up).negate().clone(),
      J = new THREE.Vector3()
    this.v.y -= G * H
    this.skid = 0
    let touching = 0
    const reverse = c.gas < 0 && this.speed < 0.6,
      braking = (c.gas < 0 && this.speed > 0.6) || (c.gas > 0 && this.speed < -0.6),
      P = 98000,
      drive = braking
        ? 0
        : c.gas * Math.min(reverse ? 4200 : 6400, P / Math.max(3, Math.abs(this.speed))) * (this.speed < -11 && reverse ? 0 : 1),
      brake = braking ? Math.abs(c.gas) * 12500 : Math.abs(c.gas) < 0.05 && Math.abs(this.speed) < 1.2 ? 3000 : 0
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
        w.load = w.slip = 0
        w.spin += (this.speed / R) * H
        continue
      }
      touching++
      w.c = Math.min(FREE + R - d!, 0.19)
      const vc = (w.c - w.last) / H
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
        mu = (GRIP[this.world.surfaceAt(e, n)] ?? 1.02) * (lock ? 0.62 : w.front ? 1.02 : 1.06)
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
      w.slip = Math.max(0, tot / Math.max(1, lim) - 1) * Math.min(1, v.length() / 4)
      this.skid = Math.max(this.skid, Math.min(1, Math.abs(vs) / 4) * (w.slip > 0.15 ? 1 : 0), lock && Math.abs(vl) > 3 ? 0.8 : 0)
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
    this.pos.y = (h ?? this.pos.y) + COM + 0.25
    this.flipped = 0
  }
  private collide() {
    const up = this.up(new THREE.Vector3())
    let worst = 0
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
        this.fleet.take(p)
        l = new Loose({ ...p }, this.fleet, this.phys)
        this.group.parent?.add(l.group)
        this.loose.push(l)
      }
      const j = this.bounce(n, at, l ? 1 / MASS + 1 / MASS : 1 / MASS, 0.1, l ? l.velAt(at) : undefined)
      if (l && j) l.push(n, -j, at)
      if (j > worst) {
        worst = j
        where.copy(at)
      }
    }
    if (worst > 400) this.onHit(Math.min(1, worst / 9000), where)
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
    if (tl > 0.05) J.addScaledVector(t, -Math.min(j * 0.28, tl * MASS * 0.3) / tl)
    this.impulse(J, at)
    return j
  }
  sync() {
    this.origin(this.group.position)
    this.group.quaternion.copy(this.q)
    for (const w of this.wheels) {
      w.mesh.position.set(w.at.x, w.at.y - (FREE - Math.max(-0.02, w.c)), w.at.z)
      w.mesh.rotation.y = w.front ? this.steer : 0
      w.mesh.children[0].rotation.x = w.spin
    }
  }
  dispose() {
    this.group.removeFromParent()
    this.group.traverse(o => {
      const g = (o as THREE.Mesh).geometry
      if (g) g.dispose()
    })
    this.loose.forEach(l => {
      l.dispose()
      this.fleet.leave(l.car)
    })
  }
}

const paintGeo = (g: THREE.BufferGeometry, paint: string) => {
  const c = new THREE.Color(paint),
    n = g.getAttribute('position').count,
    a = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3)
  g.setAttribute('ipaint', new THREE.BufferAttribute(a, 3))
}
/** Body, glass and plates of a single car, without wheels unless asked. */
export function buildCar(kind: CarKind, paint: string, plate: number, fleet: Fleet, wheels = false): THREE.Group {
  const g = new THREE.Group(),
    m = carModel(kind, 2, wheels),
    b = surfaceGeometry(m.body.pack())
  paintGeo(b, paint)
  const body = new THREE.Mesh(b, fleet.carMat),
    glass = new THREE.Mesh(surfaceGeometry(m.glass.pack()), (glassMat ??= fleet.carGlass))
  body.castShadow = body.receiveShadow = true
  glass.renderOrder = 3
  g.add(body, glass)
  const uv = plateUv(plate)
  platesOf(kind).forEach((p, i) => {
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
  group: THREE.Group
  private vx = 0
  private vz = 0
  private w = 0
  private phys: Physics
  constructor(p: Parked, fleet: Fleet, phys: Physics) {
    this.car = p
    this.phys = phys
    this.group = buildCar(p.kind, p.paint, p.plate, fleet, true)
    this.sync()
  }
  velAt(at: THREE.Vector3) {
    return new THREE.Vector3(this.vx + this.w * (at.z - this.car.z), 0, this.vz - this.w * (at.x - this.car.x))
  }
  push(n: THREE.Vector3, j: number, at: THREE.Vector3) {
    this.vx += (n.x * j) / MASS
    this.vz += (n.z * j) / MASS
    this.w += ((at.z - this.car.z) * n.x * j - (at.x - this.car.x) * n.z * j) / (MASS * 2.1)
  }
  private sync() {
    const c = this.car
    this.group.position.set(c.x, c.y, c.z)
    this.group.rotation.set(c.pitch, c.yaw, c.roll, 'YXZ')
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
    this.sync()
    return v > 0.05 || Math.abs(this.w) > 0.03
  }
  dispose() {
    this.group.removeFromParent()
    this.group.traverse(o => (o as THREE.Mesh).geometry?.dispose())
  }
}
