// A ponytail: a chain of links that hangs, swings behind the head and keeps off neck and back. It lives in the world, so running moves it.
import * as THREE from 'three'
import type { Rig } from './rig.ts'

type V = THREE.Vector3
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  STEP = 1 / 120,
  /** How firmly each link goes back to its place, from the elastic to the tip, and how far it bends against the one before. */
  HOLD = [170, 90, 50, 32],
  BEND = [1.25, 0.62, 0.55, 0.5],
  /** How far a link may rise above level, as the sine of the angle. Hair is heavy: it streams behind a runner, but it does not stand up. */
  RISE = [0, 0.08, 0.14, 0.18],
  /** Hair rubs against hair: of the bobbing and swaying of the head this part is carried along, and only the rest makes it swing. */
  BOB = 0.62,
  SWAY = 0.25,
  /** In a car there is a head restraint where it would hang, so it lies over the left shoulder. Where each link ends there, in centimetres of the
   *  rest pose, and the joint it lies on. */
  LAID: [on: string, x: number, y: number, z: number][] = [
    ['Head', 6.2, 156.2, -11.4],
    ['Neck', 9.2, 149.8, -5.6],
    ['Spine2', 9.6, 146.4, 1.6],
    ['Spine2', 9.2, 140, 5.4],
  ]

export class Tail {
  private rig: Rig
  private joints: number[] = []
  /** Length of each link in metres; where its end is, and how fast that moves. */
  private long: number[] = []
  private p: V[] = []
  private v: V[] = []
  /** Where the elastic was, how fast it moves on average, and time not yet worked off. */
  private last?: V
  private pace = V()
  private left = 0
  private laid = false
  constructor(rig: Rig) {
    this.rig = rig
    for (let i = 0; rig.id(`Tail${i}`) >= 0; i++) this.joints.push(rig.id(`Tail${i}`))
    this.joints.forEach((j, i) => {
      const next = this.joints[i + 1]
      this.long.push(next ? rig.rp[j].distanceTo(rig.rp[next]) / 100 : 0.07)
    })
  }
  /** `world` takes the body to the world. Needs a solved pose, and turns only the links. `laid`: over the shoulder, for somebody who leans back. */
  swing(dt: number, world: THREE.Matrix4, laid = false) {
    const { rig, joints, long } = this,
      n = joints.length,
      body = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(world)),
      head = rig.turned(rig.id('Head'), new THREE.Quaternion()),
      turn = body.clone().multiply(head),
      put = (p: V) => p.clone().applyMatrix4(world),
      from = put(rig.p[joints[0]]),
      // which way each link points in the rest pose, and where it wants to point now
      rest = joints.map((_, i) => {
        const a = joints[Math.min(i, n - 2)],
          b = joints[Math.min(i, n - 2) + 1]
        return rig.rp[b].clone().sub(rig.rp[a]).normalize().applyQuaternion(turn)
      }),
      dir = laid ? this.over(from, put) : rest,
      skull = put(V(0, 9, 1.5).applyQuaternion(head).add(rig.p[rig.id('Head')])),
      nape = put(rig.p[rig.id('Neck')]),
      back = put(rig.p[rig.id('Spine2')]),
      // somebody on a bicycle bends forward, and then the hair lies on the back instead of hanging behind it
      behind = V(0, 0, -1)
        .applyQuaternion(rig.turned(rig.id('Spine2'), new THREE.Quaternion()))
        .applyQuaternion(body)
    if (!this.last || laid !== this.laid || this.last.distanceTo(from) > 1.5) {
      const at = from.clone()
      this.p = dir.map((d, i) => at.addScaledVector(d, long[i]).clone())
      this.v = dir.map(() => V())
      this.last = from.clone()
      this.pace.set(0, 0, 0)
      this.laid = laid
    }
    const steps = Math.floor((this.left = Math.min(this.left + dt, 0.1)) / STEP),
      pull = from.clone().sub(this.last),
      own = pull.clone().divideScalar(Math.max(dt, STEP)),
      carry = V(),
      was = V(),
      line = V()
    if (steps) {
      this.pace.lerp(own, 1 - Math.exp(-dt * 6))
      carry
        .copy(own)
        .sub(this.pace)
        .multiplyScalar(STEP)
        .multiply(line.set(SWAY, BOB, SWAY))
    }
    for (let s = 1; s <= steps; s++) {
      let up = this.last.clone().addScaledVector(pull, s / steps),
        before = dir[0]
      for (let i = 0; i < n; i++) {
        const p = this.p[i].add(carry),
          v = this.v[i],
          k = Math.min(i, 3)
        was.copy(p)
        v.y -= 9.81 * STEP
        // the air slows it down against the world, the hair itself against the head
        v.multiplyScalar(1 - STEP * (0.3 + 0.14 * v.length()))
        v.addScaledVector(line.copy(own).sub(v), (laid ? 16 : 5) * STEP)
        v.addScaledVector(line.copy(up).addScaledVector(dir[i], long[i]).sub(p), (laid ? 900 : HOLD[k]) * STEP)
        p.addScaledVector(v, STEP)
        if (!laid) {
          let rubs = false
          for (const [c, r] of [[skull, 0.1], [nape, 0.085]] as const) if (p.distanceTo(c) < r) (p.sub(c).setLength(r).add(c), (rubs = true)) // prettier-ignore
          const deep = line.copy(p).sub(back).dot(behind)
          if (deep < 0.15) (p.addScaledVector(behind, 0.15 - deep), (rubs = true))
          // what lies on neck and back does not slide freely
          if (rubs) p.lerp(line.copy(was).addScaledVector(own, STEP).sub(carry), 0.12)
        }
        line.copy(p).sub(up).normalize()
        const angle = line.angleTo(before),
          most = BEND[k]
        if (!laid && angle > most) line.applyAxisAngle(line.clone().cross(before).normalize(), angle - most)
        if (line.y > RISE[k]) line.setY(0).setLength(Math.sqrt(1 - RISE[k] ** 2)).setY(RISE[k]) // prettier-ignore
        p.copy(up).addScaledVector(line, long[i])
        v.copy(p).sub(was).divideScalar(STEP)
        up = p
        before = line.clone()
      }
    }
    this.left -= steps * STEP
    if (steps) this.last.copy(from)
    const back2 = body.clone().invert(),
      start = steps ? from : this.last,
      links = this.p.map((p, i) =>
        p
          .clone()
          .sub(i ? this.p[i - 1] : start)
          .normalize(),
      )
    joints.forEach((j, i) => {
      // each link looks a little like its neighbours: a bow instead of corners
      const d = links[i].clone()
      if (i) d.addScaledVector(links[i - 1], 0.3)
      if (i < n - 1) d.addScaledVector(links[i + 1], 0.3)
      rig.face(j, new THREE.Quaternion().setFromUnitVectors(rest[i], d.normalize()).multiply(turn).premultiply(back2))
      rig.solve(j)
    })
  }
  /** Directions from the elastic at `from` along the neck and over the shoulder. */
  private over(from: V, put: (p: V) => V) {
    const { rig } = this
    let at = from
    return this.joints.map((_, i) => {
      const [on, x, y, z] = LAID[Math.min(i, LAID.length - 1)],
        j = rig.id(on),
        to = put(V(x, y, z).sub(rig.rp[j]).applyQuaternion(rig.turned(j, new THREE.Quaternion())).add(rig.p[j])),
        d = to.clone().sub(at).normalize()
      // the next one starts where this one really ends
      at = at.clone().addScaledVector(d, this.long[i])
      return d
    })
  }
}
