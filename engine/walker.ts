// Someone on foot: a capsule that walks, runs, jumps, climbs kerbs and steps, and wades through the moat.
import * as THREE from 'three'
import type { Avatar } from './avatar.ts'
import type { Fleet } from './fleet.ts'
import { sizeOf } from './fleet.ts'
import type { Physics } from './physics.ts'
import type { World } from './world.ts'
import { SURFACE_CODE } from '../kit/ground.ts'

export const PACE = { walk: 1.45, jog: 3.5, sprint: 6.3 }
export class Walker {
  pos = new THREE.Vector3()
  vel = new THREE.Vector3()
  yaw = 0
  grounded = true
  avatar: Avatar
  speed = 0
  private air = 0
  surface = 0
  wading = 0
  private phys: Physics
  private world: World
  private fleet: Fleet
  onStep: (surface: number, hard: number) => void = () => {}
  constructor(avatar: Avatar, phys: Physics, world: World, fleet: Fleet) {
    this.avatar = avatar
    this.phys = phys
    this.world = world
    this.fleet = fleet
  }
  place(p: THREE.Vector3, yaw: number) {
    this.pos.copy(p)
    this.yaw = yaw
    this.vel.set(0, 0, 0)
    this.grounded = true
    this.sync()
  }
  private sync() {
    this.avatar.root.position.copy(this.pos)
    this.avatar.root.rotation.y = this.yaw
  }
  /** `dir`: wished direction in scene axes, length 0…1. */
  update(dt: number, dir: THREE.Vector3, pace: number, jump: boolean) {
    const [e, n] = this.world.map(this.pos),
      floor = this.world.heightAt(e, n)
    if (floor === null) {
      this.avatar.update(dt, 0)
      return
    } // still loading: wait instead of falling through the world
    this.surface = this.world.surfaceAt(e, n)
    const wet = this.surface === SURFACE_CODE.water
    this.wading = wet && this.pos.y < floor - 0.1 ? floor - this.pos.y : 0
    const want = dir.clone().multiplyScalar(pace * (this.wading ? 0.45 : 1)),
      k = this.grounded ? (want.lengthSq() > 0.01 ? 9 : 13) : 1.6,
      f = 1 - Math.exp(-dt * k)
    this.vel.x += (want.x - this.vel.x) * f
    this.vel.z += (want.z - this.vel.z) * f
    if (jump && this.grounded && !this.wading) {
      this.vel.y = 4.6
      this.grounded = false
      this.air = 0
    }
    const steps = Math.max(1, Math.ceil((this.vel.length() * dt) / 0.12)),
      h = dt / steps,
      was = this.grounded
    const before = this.pos.clone()
    for (let i = 0; i < steps; i++) {
      this.vel.y -= 14.5 * h
      this.pos.addScaledVector(this.vel, h)
      let floorHit = false
      this.phys.capsule(this.pos, 1.76, 0.29, n => {
        if (n.y > 0.5) floorHit = true
        const into = this.vel.dot(n)
        if (into < 0) {
          if (n.y > 0.5) this.vel.y = Math.max(this.vel.y, -0.4)
          else if (n.y > -0.2) {
            this.vel.x -= n.x * into
            this.vel.z -= n.z * into
          } else this.vel.addScaledVector(n, -into)
        }
      })
      this.cars()
      this.grounded = floorHit
    }
    if (wet && this.pos.y < floor - 0.95) {
      this.pos.y = floor - 0.95
      this.vel.y = 0
      this.grounded = true
    }
    if (was && !this.grounded && this.vel.y <= 0.5) {
      const d = this.phys.down(this.pos.x, this.pos.y + 0.3, this.pos.z, 0.75)
      if (d && d.normal.y > 0.6) {
        this.pos.y = d.y
        this.vel.y = 0
        this.grounded = true
      }
    } // stay on slopes and steps
    if (this.pos.y < floor - 4 && !wet) {
      this.pos.y = floor + 0.1
      this.vel.set(0, 0, 0)
    }
    this.speed = Math.hypot(this.pos.x - before.x, this.pos.z - before.z) / Math.max(dt, 1e-4)
    if (!this.grounded) this.air += dt
    else {
      if (this.air > 0.25) this.onStep(this.surface, 1.6)
      this.air = 0
    }
    if (this.vel.x ** 2 + this.vel.z ** 2 > 0.09) {
      const t = Math.atan2(this.vel.x, this.vel.z)
      let d = ((t - this.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI
      if (dir.lengthSq() < 0.01) d = 0
      this.yaw += d * (1 - Math.exp(-dt * 11))
    }
    const ph = this.avatar.step
    this.avatar.update(dt, this.speed, !this.grounded && this.air > 0.12)
    if (this.grounded && this.speed > 0.5 && this.avatar.footfall(ph))
      this.onStep(this.wading ? SURFACE_CODE.water : this.surface, Math.min(1.2, this.speed / 4))
    this.sync()
  }
  private cars() {
    // parked cars are boxes
    for (const c of this.fleet.around(this.pos.x, this.pos.z, 4)) {
      const s = sizeOf(c.kind)
      if (this.pos.y > c.y + s.H - 0.12 || this.pos.y < c.y - 1.6) continue
      const dx = this.pos.x - c.x,
        dz = this.pos.z - c.z,
        sn = Math.sin(c.yaw),
        cs = Math.cos(c.yaw),
        lx = dx * cs - dz * sn,
        lz = dx * sn + dz * cs,
        mid = s.base / 2 + s.nose - s.L / 2,
        hx = s.W / 2 + 0.29,
        hz = s.L / 2 + 0.27,
        qz = lz - mid
      if (Math.abs(lx) > hx || Math.abs(qz) > hz) continue
      const px = hx - Math.abs(lx),
        pz = hz - Math.abs(qz)
      let ox = 0,
        oz = 0
      if (px < pz) ox = Math.sign(lx) * px
      else oz = Math.sign(qz) * pz
      this.pos.x += ox * cs + oz * sn
      this.pos.z += -ox * sn + oz * cs
    }
  }
}
