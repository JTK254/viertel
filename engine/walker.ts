// Someone on foot: a capsule that walks, runs, jumps, climbs kerbs and steps, and wades through the moat.
import * as THREE from 'three'
import type { Avatar } from './avatar.ts'
import type { Fleet } from './fleet.ts'
import { sizeOf } from './fleet.ts'
import type { Physics } from './physics.ts'
import type { World } from './world.ts'
import { SURFACE_CODE } from '../kit/ground.ts'

/** The body: height and radius of the capsule, the highest step somebody takes without jumping, and how deep they sink into water. */
const TALL = 1.76,
  R = 0.29,
  STEP = 0.34,
  DEEP = 0.95,
  /** How much the wished way counts against the present one, and how fast a body turns, in radians a second. */
  LEAD = 0.3,
  SPIN = 10,
  wrap = (a: number) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI))
export class Walker {
  pos = new THREE.Vector3()
  vel = new THREE.Vector3()
  yaw = 0
  grounded = true
  avatar: Avatar
  speed = 0
  private air = 0
  /** Off the ground on purpose, not only over an edge. */
  private jumped = false
  /** How far the picture of the body is behind its real height, after a kerb or a step. */
  private lag = 0
  /** Seconds for which hands help: out of the water one climbs banks that are too steep to walk up. */
  private climb = 0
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
    this.lag = 0
    this.sync()
  }
  private sync() {
    this.avatar.root.position.copy(this.pos).setY(this.pos.y + this.lag)
    this.avatar.root.rotation.y = this.yaw
  }
  /** `dir`: wished direction in scene axes, length 0 or 1. `pace` in metres a second. */
  update(dt: number, dir: THREE.Vector3, pace: number, jump: boolean) {
    const [e, n] = this.world.map(this.pos),
      floor = this.world.heightAt(e, n)
    if (floor === null) {
      this.avatar.update(dt, 0)
      return
    } // still loading: wait instead of falling through the world
    this.surface = this.world.surfaceUnder(e, n, this.pos.y)
    const wet = this.surface === SURFACE_CODE.water
    this.wading = wet && this.pos.y < floor - 0.1 ? floor - this.pos.y : 0
    this.climb = this.wading ? 1.5 : Math.max(0, this.climb - dt)
    // quickly up to speed and quickly down again, but legs can only push so hard
    if (this.wading) pace = Math.min(pace * 0.45, 2.2)
    // stairs cost speed, a single kerb does not
    pace *= 1 - 3 * Math.max(0, Math.abs(this.lag) - 0.12)
    const want = dir.clone().multiplyScalar(pace),
      go = want.lengthSq() > 0.01,
      f = 1 - Math.exp(-dt * (this.grounded ? (go ? 10 : 14) : 1.6)),
      dx = (want.x - this.vel.x) * f,
      dz = (want.z - this.vel.z) * f,
      // where the body wants to face: into the way it goes, and already a little into the way it is meant to go
      fx = this.vel.x + want.x * LEAD,
      fz = this.vel.z + want.z * LEAD,
      turn = go && Math.hypot(fx, fz) > 0.05 ? wrap(Math.atan2(fx, fz) - this.yaw) : 0,
      // nobody runs off backwards: first turn, then push
      ahead = this.grounded && this.speed < 2.5 ? Math.max(0.15, Math.cos(turn)) : 1,
      most = (want.x * this.vel.x + want.z * this.vel.z > 0 || this.speed < 0.5 ? 22 : 24) * ahead,
      part = Math.min(1, (most * dt) / Math.max(1e-6, Math.hypot(dx, dz)))
    this.vel.x += dx * part
    this.vel.z += dz * part
    if (jump && this.grounded && !this.wading) {
      this.vel.y = 4.6
      this.grounded = false
      this.jumped = true
      this.air = 0
    }
    const steps = Math.max(1, Math.ceil((this.vel.length() * dt) / 0.12)),
      h = dt / steps,
      was = this.grounded
    const before = this.pos.clone()
    for (let i = 0; i < steps; i++) {
      if (this.grounded) this.tread(h, wet ? floor - DEEP : -1e9)
      else this.fall(h, wet ? floor - DEEP : -1e9)
      this.cars()
    }
    if (this.pos.y < floor - 4 && !wet) {
      this.pos.y = floor + 0.1
      this.vel.set(0, 0, 0)
    }
    this.speed = Math.hypot(this.pos.x - before.x, this.pos.z - before.z) / Math.max(dt, 1e-4)
    // the picture glides over what the body climbs at once
    const up = this.pos.y - before.y
    if (was && this.grounded && Math.abs(up) > 0.02 + this.speed * dt * 0.4) this.lag = Math.max(-0.5, Math.min(0.5, this.lag - up))
    this.lag *= Math.exp(-dt * 16)
    if (!this.grounded) this.air += dt
    else {
      if (this.air > 0.25) this.onStep(this.surface, 1.6)
      this.jumped = false
      this.air = 0
    }
    const round = turn * (1 - Math.exp(-dt * 11))
    this.yaw = wrap(this.yaw + Math.max(-SPIN * dt, Math.min(SPIN * dt, round)))
    this.sync()
    const ph = this.avatar.step
    // each foot on its own ground, unless that is a drop
    this.avatar.ground ??= (x, z) => (this.grounded && this.phys.down(x, this.pos.y + STEP + 0.1, z, 2 * STEP + 0.1)?.y) || this.pos.y
    this.avatar.update(dt, this.speed, !this.grounded && (this.jumped || this.air > 0.12) && this.vel.y)
    if (this.grounded && this.speed > 0.5 && this.avatar.footfall(ph))
      this.onStep(this.wading ? SURFACE_CODE.water : this.surface, Math.min(1.25, 0.2 + this.speed / 7.5))
  }
  /** On the ground. The body is a post from the knees up; kerbs and steps are for the legs, so they cost no speed. */
  private tread(h: number, least: number) {
    const { pos, vel } = this,
      from = pos.clone(),
      step = this.climb ? 0.8 : STEP
    pos.x += vel.x * h
    pos.z += vel.z * h
    const body = pos.clone().setY(pos.y + step)
    this.phys.capsule(body, TALL - step, R, n => this.bump(n), true)
    pos.x = body.x
    pos.z = body.z
    const at = this.phys.down(pos.x, pos.y + step + 0.02, pos.z, step + STEP + 0.05),
      y = Math.max(at ? at.y : -1e9, least)
    if (y < pos.y - STEP - 0.03) {
      // over an edge
      this.grounded = false
      this.vel.y = 0
      return
    }
    if (at && at.normal.y < (this.climb ? 0.2 : 0.5) && y > from.y) {
      // too steep to climb
      pos.copy(from)
      this.bump(at.normal.setY(0).normalize())
      return
    }
    pos.y = y
    // a step ahead: onto it before the toes are in it
    const v = Math.hypot(vel.x, vel.z)
    if (!at || v < 0.3) return
    const dx = (vel.x / v) * 0.2,
      dz = (vel.z / v) * 0.2,
      // whoever has a foot on it already stays there
      top = Math.max(y + STEP, from.y + 0.02),
      next = this.phys.down(pos.x + dx, top + 0.01, pos.z + dz, top - y),
      even = y - (at.normal.x * dx + at.normal.z * dz) / at.normal.y
    if (next && next.normal.y > 0.7 && next.y > even + 0.04) pos.y = next.y
  }
  /** In the air: the whole capsule, down to the soles. */
  private fall(h: number, least: number) {
    this.vel.y -= 14.5 * h
    this.pos.addScaledVector(this.vel, h)
    this.phys.capsule(this.pos, TALL, R, n => {
      if (n.y > 0.5 && this.vel.y < 0.5) this.grounded = true
      this.bump(n)
    })
    if (this.pos.y < least) {
      this.pos.y = least
      this.grounded = true
    }
    if (this.grounded) this.vel.y = 0
  }
  /** Takes away the part of the speed that goes into something. */
  private bump(n: THREE.Vector3) {
    const v = this.vel,
      into = v.dot(n)
    if (into >= 0) return
    if (n.y > 0.5) v.y = Math.max(v.y, 0)
    else if (n.y > -0.2) {
      v.x -= n.x * into
      v.z -= n.z * into
    } else v.addScaledVector(n, -into)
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
