// The camera: orbits behind the walker, trails the car, or looks through the driver's eyes. Never through a wall.
import * as THREE from 'three'
import type { Input } from './input.ts'
import type { Physics } from './physics.ts'
export type Target = {
  at: THREE.Vector3
  eye: THREE.Vector3
  yaw: number
  q?: THREE.Quaternion
  speed: number
  /** Drives or rides: the camera follows by itself. */ car: boolean
  /** On a bicycle. */ bike?: boolean
  size: number
}
/** One frame of following something that went evenly from `was` to `now`. How far one stays behind depends on its speed alone and not on how
 *  long the frame took, so nothing twitches when a frame comes late. */
export function follow(at: number, was: number, now: number, rate: number, dt: number): number {
  const behind = (now - was) / Math.max(dt, 1e-4) / rate
  return now - behind + (at - was + behind) * Math.exp(-rate * dt)
}

/** How far somebody at the wheel can look round to either side, and the last bit of it, where the neck gets stiff. In radians. Their own head is
 *  left out of the picture, and farther round one would look into the collar it came out of. */
export const NECK = 1.92
const STIFF = 0.5,
  /** How far down one can look: at the pedals straight ahead, over the shoulder only just below level, for the same reason. */
  lowest = (side: number) => -1.35 + 0.93 * Math.max(0, Math.abs(side) - 0.6),
  wrap = (a: number) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI))
/** Turns a head that looks `at` radians to the side by `by` more. Towards the end it goes ever slower, back it comes at once. */
export function glance(at: number, by: number): number {
  at = Math.max(-NECK, Math.min(NECK, at))
  const way = Math.sign(by),
    left = NECK - at * way,
    stiff = Math.abs(by) - Math.max(0, left - STIFF)
  return stiff < 0 ? at + by : way * (NECK - Math.min(left, STIFF) * Math.exp(-stiff / STIFF))
}

/** Glide across the open forecourt and come to rest on the axis of the Schloss. */
export function menuView(camera: THREE.PerspectiveCamera, spawn: THREE.Vector3, seconds: number) {
  const remaining = Math.max(0, 1 - seconds / 20) ** 2
  camera.position.set(spawn.x + 49 + 15 * remaining, spawn.y + 8 * remaining, spawn.z + 11 - 29 * remaining)
  camera.lookAt(spawn.x - 64, spawn.y + 4, spawn.z + 1.5)
}

/** What the camera wants to see: head, shoulders and hips, to the right and up from the head in metres. Over which shoulder it looks, how much
 *  room it keeps to a wall beside it, and for how many seconds it lets something pass that stands in between. */
const BODY = [[0, 0], [-0.2, -0.25], [0.2, -0.25], [0, -0.6]], // prettier-ignore
  SHOULDER = 0.38,
  ROOM = 0.8,
  LENS = 0.24,
  PATIENCE = 0.07
export class View {
  yaw = 0
  pitch = -0.12
  mode = 0
  private dist = 0
  /** How far away it likes to be from somebody on foot, in a car and on a bicycle. */
  private want = [3.6, 6.4, 3.9]
  private at = new THREE.Vector3()
  private was = new THREE.Vector3()
  private fov = 58
  private phys: Physics
  private cam: THREE.PerspectiveCamera
  /** Nothing closer than this is drawn. */
  private near: number
  /** How much of a sprint the camera has taken up, from 0 to 1. */
  private rush = 0
  /** How far the camera looks past the runner, and how long something has been standing in between. */
  private aside = SHOULDER
  private wait = 0
  /** Speed with which the camera is coming in, and how far something beside it has pushed it away. */
  private dash = 0
  private off = new THREE.Vector3()
  private free = 0
  private shake = 0
  sens = 1
  private first = true
  /** Which way the car went in the last frame, for somebody who looks out of it. */
  private ahead: number | null = null
  constructor(cam: THREE.PerspectiveCamera, phys: Physics) {
    this.cam = cam
    this.near = cam.near
    this.phys = phys
    cam.rotation.order = 'YXZ'
  }
  reset(yaw: number) {
    this.yaw = yaw
    this.pitch = -0.12
    this.first = true
  }
  bump(k: number) {
    this.shake = Math.min(1, this.shake + k)
  }
  get inside() {
    return this.mode === 2
  }
  /** So close behind somebody, with a wall at the back, that one would look into their head. */
  get tight() {
    return !this.inside && !this.first && this.dist < 0.8
  }
  next() {
    this.mode = (this.mode + 1) % 3
  }
  /** Flat direction the player means by "forward". */
  forward(o: THREE.Vector3) {
    return o.set(Math.sin(this.yaw), 0, Math.cos(this.yaw))
  }
  update(dt: number, t: Target, input: Input) {
    const lx = input.lookX,
      ly = input.lookY
    input.lookX = input.lookY = 0
    const s = 0.0023 * this.sens
    if (lx || ly) this.free = 1.6
    else this.free -= dt
    if (this.inside && t.car) {
      const was = this.ahead ?? t.yaw,
        side = wrap(this.yaw - was)
      // Whoever looks around keeps an eye on the same spot while the car turns under them, as far as the neck allows. Then back to the road.
      if (this.free < 0) this.yaw = t.yaw + (this.ahead === null ? 0 : side * Math.exp(-dt * 7))
      else this.yaw = t.yaw + glance(side, -lx * s - wrap(t.yaw - was))
      this.ahead = t.yaw
    } else {
      this.yaw -= lx * s
      this.ahead = null
    }
    this.pitch = Math.max(this.ahead === null ? -1.35 : lowest(wrap(this.yaw - t.yaw)), Math.min(1.2, this.pitch - ly * s))
    const w = t.bike ? 2 : t.car ? 1 : 0
    if (input.zoom) {
      this.want[w] = Math.max(1.6, Math.min(w === 1 ? 16 : 9, this.want[w] * (1 + input.zoom * 0.12)))
      input.zoom = 0
    }
    if (t.car && this.free < 0 && !this.inside) {
      let d = ((t.yaw - this.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI
      if (d < -Math.PI) d += Math.PI * 2
      this.yaw += d * (1 - Math.exp(-dt * Math.min(3.4, 0.6 + Math.abs(t.speed) * 0.22)))
      this.pitch += (-0.13 - this.pitch) * (1 - Math.exp(-dt * 1.5))
    }
    // speed opens the view a little: a car evenly, somebody on foot mostly from running to running as fast as possible
    const v = Math.abs(t.speed),
      sprint = t.car ? 0 : Math.min(1, Math.max(0, (v - 5.4) / 2.4)),
      fov =
        (!this.inside ? 58 : t.bike ? 76 : 68) +
        (t.bike ? v * (this.inside ? 0.4 : 0.9) : t.car ? Math.min(14, v * 0.3) : Math.min(v, 5.4) * 0.5 + sprint * 6)
    this.fov += (fov - this.fov) * (1 - Math.exp(-dt * 4))
    // at the wheel one's own arms are very close
    const near = this.inside && t.car ? 0.08 : this.near
    if (Math.abs(this.cam.fov - this.fov) > 0.02 || this.cam.near !== near) {
      this.cam.fov = this.fov
      this.cam.near = near
      this.cam.updateProjectionMatrix()
    }
    if (this.inside) {
      this.cam.position.copy(t.eye)
      if (t.q) {
        const e = new THREE.Euler().setFromQuaternion(t.q, 'YXZ')
        // from a saddle one looks down a little, over the handlebar
        if (this.free < 0) this.pitch += ((t.bike ? -0.38 : -0.06) - this.pitch) * (1 - Math.exp(-dt * 3))
        this.cam.rotation.set(this.pitch + e.x * -1, this.yaw + Math.PI, -e.z * 0.8)
      } else this.cam.rotation.set(this.pitch, this.yaw + Math.PI, 0)
      this.first = true
      return
    }
    // and closer in, so that the runner does not get small in it
    this.rush += (sprint - this.rush) * (1 - Math.exp(-dt * 3))
    const far = this.want[w] * (this.mode === 1 ? 1.75 : 1) * (1 - 0.12 * this.rush) + (t.car ? t.size * 0.22 : 0),
      head = t.at.clone()
    const fresh = this.first
    if (fresh) {
      this.at.copy(head)
      this.was.copy(head)
      this.off.set(0, 0, 0)
      this.dist = far
      this.wait = this.dash = 0
      this.first = false
    }
    // somebody who runs off gets a little ahead of the camera
    const rate = t.car ? 26 : 16
    this.at.x = follow(this.at.x, this.was.x, head.x, rate, dt)
    this.at.z = follow(this.at.z, this.was.z, head.z, rate, dt)
    this.at.y = follow(this.at.y, this.was.y, head.y, 11, dt)
    this.was.copy(head)
    const dir = new THREE.Vector3(
        -Math.sin(this.yaw) * Math.cos(this.pitch),
        -Math.sin(this.pitch),
        -Math.cos(this.yaw) * Math.cos(this.pitch),
      ),
      side = new THREE.Vector3(-Math.cos(this.yaw), 0, Math.sin(this.yaw)),
      from = this.at.clone()
    if (!t.car) {
      // a wall one runs along pushes the camera over to the free side: there no pillar gets in between
      const left = this.phys.cast(from, side.clone().negate(), 1.3) ?? 1.3,
        right = this.phys.cast(from, side, 1.3) ?? 1.3,
        out = SHOULDER + Math.max(0, ROOM - left) - 1.6 * Math.max(0, ROOM - right)
      this.aside += (Math.max(0.25 - left, Math.min(right - 0.25, out)) - this.aside) * (1 - Math.exp(-dt * 5))
      from.addScaledVector(side, this.aside * Math.min(1, this.dist / 2))
    }
    // what hides three of five places on the body is a wall, less is a railing or a lamp post
    const wide = t.car && !t.bike ? 3 : 1,
      to = from.clone().addScaledVector(dir, far),
      ray = new THREE.Vector3(),
      clear = [
        from,
        ...BODY.map(([x, y]) =>
          this.at
            .clone()
            .addScaledVector(side, x * wide)
            .setY(this.at.y + y / wide),
        ),
      ].map(p => {
        const l = ray.subVectors(to, p).length(),
          h = this.phys.cast(p, ray.divideScalar(l), l + 0.3)
        return h === null ? far : Math.min(far, Math.max(0.35, ((h - 0.28) / l) * far))
      }),
      max = clear.sort((a, b) => a - b)[2]
    if (fresh) this.dist = max
    else if (max >= this.dist) {
      this.dist += (max - this.dist) * (1 - Math.exp(-dt * 5))
      this.wait = this.dash = 0
    } else if (!this.dash && max > this.dist - 0.4) {
      this.dist = max
      this.wait = 0
    } else if ((this.wait += lx || ly ? 1 : dt) > PATIENCE) {
      // a trunk or a pillar that only passes by is gone again before the camera moves. For the corner of a house it comes in, quickly, but
      // not in one jump
      const gap = this.dist - max,
        w = 22,
        k = this.dash + w * gap,
        e = Math.exp(-w * dt)
      this.dist = Math.max(max, max + (gap + k * dt) * e)
      this.dash = (this.dash - w * k * dt) * e
      if (this.dist - max < 0.03) this.wait = this.dash = 0
    }
    this.cam.position.copy(from).addScaledVector(dir, this.dist)
    // the lens keeps its distance from whatever is beside it, or one would look into the wall
    const by = this.phys.ball(this.cam.position, LENS)
    this.off.lerp(by ? ray.copy(by.n).multiplyScalar(by.depth) : ray.set(0, 0, 0), 1 - Math.exp(-dt * 20))
    this.cam.position.add(this.off)
    this.shake *= Math.exp(-dt * 7)
    const k = this.shake * 0.05
    this.cam.position.x += (Math.random() - 0.5) * k
    this.cam.position.y += (Math.random() - 0.5) * k
    this.cam.rotation.set(this.pitch, this.yaw + Math.PI, 0)
  }
}
