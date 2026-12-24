// The camera: orbits behind the walker, trails the car, or looks through the driver's eyes. Never through a wall.
import * as THREE from 'three'
import type { Input } from './input.ts'
import type { Physics } from './physics.ts'
export type Target = { at: THREE.Vector3; eye: THREE.Vector3; yaw: number; q?: THREE.Quaternion; speed: number; car: boolean; size: number }

/** Glide across the open forecourt and come to rest on the axis of the Schloss. */
export function menuView(camera: THREE.PerspectiveCamera, spawn: THREE.Vector3, seconds: number) {
  const remaining = Math.max(0, 1 - seconds / 20) ** 2
  camera.position.set(spawn.x + 49 + 15 * remaining, spawn.y + 8 * remaining, spawn.z + 11 - 29 * remaining)
  camera.lookAt(spawn.x - 64, spawn.y + 4, spawn.z + 1.5)
}

export class View {
  yaw = 0
  pitch = -0.12
  mode = 0
  private dist = 0
  private want = [3.6, 6.4]
  private at = new THREE.Vector3()
  private fov = 58
  private phys: Physics
  private cam: THREE.PerspectiveCamera
  private free = 0
  private shake = 0
  sens = 1
  private first = true
  constructor(cam: THREE.PerspectiveCamera, phys: Physics) {
    this.cam = cam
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
    this.yaw -= lx * s
    this.pitch = Math.max(-1.35, Math.min(1.2, this.pitch - ly * s))
    if (lx || ly) this.free = 1.6
    else this.free -= dt
    const w = t.car ? 1 : 0
    if (input.zoom) {
      this.want[w] = Math.max(1.6, Math.min(w ? 16 : 9, this.want[w] * (1 + input.zoom * 0.12)))
      input.zoom = 0
    }
    if (t.car && this.free < 0 && !this.inside) {
      let d = ((t.yaw + (t.speed < -2 ? 0 : 0) - this.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI
      if (d < -Math.PI) d += Math.PI * 2
      this.yaw += d * (1 - Math.exp(-dt * Math.min(3.4, 0.6 + Math.abs(t.speed) * 0.22)))
      this.pitch += (-0.13 - this.pitch) * (1 - Math.exp(-dt * 1.5))
    }
    const fov = (this.inside ? 68 : 58) + Math.min(14, Math.abs(t.speed) * (t.car ? 0.3 : 0.55))
    this.fov += (fov - this.fov) * (1 - Math.exp(-dt * 4))
    if (Math.abs(this.cam.fov - this.fov) > 0.02) {
      this.cam.fov = this.fov
      this.cam.updateProjectionMatrix()
    }
    if (this.inside) {
      this.cam.position.copy(t.eye)
      if (t.q) {
        const e = new THREE.Euler().setFromQuaternion(t.q, 'YXZ')
        if (this.free < 0) {
          this.yaw = e.y
          this.pitch += (-0.06 - this.pitch) * (1 - Math.exp(-dt * 3))
        }
        this.cam.rotation.set(this.pitch + e.x * -1, this.yaw + Math.PI, -e.z * 0.8)
      } else this.cam.rotation.set(this.pitch, this.yaw + Math.PI, 0)
      this.first = true
      return
    }
    const far = this.want[w] * (this.mode === 1 ? 1.75 : 1) + (t.car ? t.size * 0.22 : 0),
      head = t.at.clone()
    if (this.first) {
      this.at.copy(head)
      this.dist = far
      this.first = false
    }
    this.at.x += (head.x - this.at.x) * (1 - Math.exp(-dt * 26))
    this.at.z += (head.z - this.at.z) * (1 - Math.exp(-dt * 26))
    this.at.y += (head.y - this.at.y) * (1 - Math.exp(-dt * 11))
    const dir = new THREE.Vector3(
        -Math.sin(this.yaw) * Math.cos(this.pitch),
        -Math.sin(this.pitch),
        -Math.cos(this.yaw) * Math.cos(this.pitch),
      ),
      side = new THREE.Vector3(-Math.cos(this.yaw), 0, Math.sin(this.yaw)),
      from = this.at.clone()
    if (!t.car) from.addScaledVector(side, 0.38 * Math.min(1, this.dist / 2))
    let max = far
    for (const o of [0, 0.22, -0.22]) {
      const h = this.phys.cast(from.clone().addScaledVector(side, o), dir, far + 0.3)
      if (h !== null) max = Math.min(max, Math.max(0.35, h - 0.28))
    }
    this.dist = max < this.dist ? max : this.dist + (max - this.dist) * (1 - Math.exp(-dt * 5))
    this.cam.position.copy(from).addScaledVector(dir, this.dist)
    this.shake *= Math.exp(-dt * 7)
    const k = this.shake * 0.05
    this.cam.position.x += (Math.random() - 0.5) * k
    this.cam.position.y += (Math.random() - 0.5) * k
    this.cam.rotation.set(this.pitch, this.yaw + Math.PI, 0)
  }
}
