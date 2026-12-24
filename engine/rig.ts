// A person's skeleton as numbers: clips are added up here, and arms and legs bent to where hands and feet belong. Needs no browser, so the
// pipeline that cuts the clips and the tests use the same code as the game.
// Centimetres in the body's own axes: y up, z ahead, x to the person's left.
import * as THREE from 'three'

type Q = THREE.Quaternion
type V = THREE.Vector3
/** A joint in its rest pose, relative to its parent. Parents come first. */
export type Bone = { name: string; parent: number; t: V; q: Q }
/** One clip: keys at even steps, four numbers a joint and key, and where the hips are, with the way covered in z. */
export type Track = {
  name: string
  dur: number
  n: number
  joints: number[]
  q: Float32Array[]
  hip: Float32Array
  /** Joints the clip leaves alone. */
  rest: number[]
  /** Part of the cycle for which each foot carries weight. */
  down: number
}

export class Rig {
  bones: Bone[]
  /** The pose: rotation of every joint relative to its parent, and the place of the hips. */
  q: Q[]
  hip = new THREE.Vector3()
  /** Where the pose puts every joint, after `solve`. */
  w: Q[]
  p: V[]
  /** The same for the rest pose. */
  rw: Q[] = []
  rp: V[] = []
  private ids = new Map<string, number>()
  private sum = 0
  constructor(bones: Bone[]) {
    this.bones = bones
    this.q = bones.map(b => b.q.clone())
    this.w = bones.map(() => new THREE.Quaternion())
    this.p = bones.map(() => new THREE.Vector3())
    this.hip.copy(bones[0].t)
    bones.forEach((b, i) => this.ids.set(b.name, i))
    this.solve()
    this.rw = this.w.map(q => q.clone())
    this.rp = this.p.map(p => p.clone())
  }
  /** Number of a joint: 'L_Hand', '' for the root of the body. −1 if this person has none. */
  id(name: string) {
    return this.ids.get(name ? `Bip01_${name}` : 'Bip01') ?? -1
  }
  /** Starts a new pose; `add` clips to it, then `done`. */
  clear() {
    this.sum = 0
    this.hip.set(0, 0, 0)
    for (const q of this.q) q.set(0, 0, 0, 0)
  }
  /** Adds a clip at `phase` (0 to 1) with weight `w`. The way covered is left out, so that everybody walks on the spot. */
  add(t: Track, phase: number, w: number) {
    if (w <= 0) return
    const f = (phase - Math.floor(phase)) * (t.n - 1),
      a = Math.min(t.n - 2, Math.floor(f)),
      k = f - a
    t.joints.forEach((j, i) => {
      const s = t.q[i],
        o = a * 4,
        q = this.q[j],
        r = this.bones[j].q
      let x = s[o] + (s[o + 4] - s[o]) * k,
        y = s[o + 1] + (s[o + 5] - s[o + 1]) * k,
        z = s[o + 2] + (s[o + 6] - s[o + 2]) * k,
        v = s[o + 3] + (s[o + 7] - s[o + 3]) * k
      // of the two ways to write a rotation the one on the side of the rest pose
      const g = (x * r.x + y * r.y + z * r.z + v * r.w < 0 ? -w : w) / Math.hypot(x, y, z, v)
      q.set(q.x + x * g, q.y + y * g, q.z + z * g, q.w + v * g)
    })
    // joints the clip says nothing about stay as they are at rest
    for (const j of t.rest) {
      const r = this.bones[j].q,
        q = this.q[j]
      q.set(q.x + r.x * w, q.y + r.y * w, q.z + r.z * w, q.w + r.w * w)
    }
    const o = a * 3,
      go = t.hip[(t.n - 1) * 3 + 2] - t.hip[2]
    this.hip.x += w * (t.hip[o] + (t.hip[o + 3] - t.hip[o]) * k)
    this.hip.y += w * (t.hip[o + 1] + (t.hip[o + 4] - t.hip[o + 1]) * k)
    this.hip.z += w * (t.hip[o + 2] + (t.hip[o + 5] - t.hip[o + 2]) * k - go * (phase - Math.floor(phase)))
    this.sum += w
  }
  done() {
    if (this.sum > 0) this.hip.divideScalar(this.sum)
    this.q.forEach((q, i) => (q.lengthSq() < 1e-6 ? q.copy(this.bones[i].q) : q.normalize()))
  }
  /** Works out where everything is, from joint `from` on. */
  solve(from = 0) {
    for (let i = from; i < this.bones.length; i++) {
      const b = this.bones[i]
      if (b.parent < 0) {
        this.w[i].copy(this.q[i])
        this.p[i].copy(this.hip)
      } else {
        this.w[i].multiplyQuaternions(this.w[b.parent], this.q[i])
        this.p[i].copy(b.t).applyQuaternion(this.w[b.parent]).add(this.p[b.parent])
      }
    }
  }
  /** How far a joint has turned from its rest pose, in the body's axes. */
  turned(j: number, out: Q) {
    return out.copy(this.rw[j]).invert().premultiply(this.w[j])
  }
  /** Gives a joint the orientation "rest pose, turned by `d`". What hangs on it follows with the next `solve(j)`. */
  face(j: number, d: Q) {
    const up = this.bones[j].parent
    this.w[j].multiplyQuaternions(d, this.rw[j])
    if (up < 0) this.q[j].copy(this.w[j])
    else this.q[j].copy(this.w[up]).invert().multiply(this.w[j])
  }
  /** Turns a joint, and everything on it, by `d` in the body's axes. */
  twist(j: number, d: Q) {
    this.face(j, this.turned(j, tmp).premultiply(d))
  }
  /** Brings the end of a leg to `to` with the smallest change to its pose: more or less bend in the knee, then a turn at the hip. */
  bend(a: number, b: number, c: number, to: V) {
    const l1 = this.rp[a].distanceTo(this.rp[b]),
      l2 = this.rp[b].distanceTo(this.rp[c]),
      d = Math.min((l1 + l2) * 0.9995, Math.max(Math.abs(l1 - l2) * 1.05, this.p[a].distanceTo(to))),
      want = Math.PI - Math.acos((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2)),
      hinge = v7.set(1, 0, 0).applyQuaternion(this.turned(a, q1)),
      up = v5.copy(this.p[b]).sub(this.p[a]),
      low = v6.copy(this.p[c]).sub(this.p[b]),
      now = Math.atan2(v1.crossVectors(up, low).dot(hinge), up.dot(low))
    this.twist(b, q2.setFromAxisAngle(hinge, want - now))
    this.solve(b)
    this.twist(a, q2.setFromUnitVectors(v1.copy(this.p[c]).sub(this.p[a]).normalize(), v2.copy(to).sub(this.p[a]).normalize()))
    this.solve(a)
  }
  /** Bends the two bones a–b–c so that c comes to `to`. The joint between them moves towards `pole`. `side` is the hinge in the rest pose. */
  reach(a: number, b: number, c: number, to: V, pole: V, side: V) {
    const S = this.p[a],
      l1 = this.rp[a].distanceTo(this.rp[b]),
      l2 = this.rp[b].distanceTo(this.rp[c]),
      dir = v1.copy(to).sub(S),
      d = Math.min((l1 + l2) * 0.997, Math.max(Math.abs(l1 - l2) * 1.02, dir.length())),
      x = (d * d + l1 * l1 - l2 * l2) / (2 * d),
      h = Math.sqrt(Math.max(0, l1 * l1 - x * x))
    dir.normalize()
    const out = v2.copy(pole)
    out.addScaledVector(dir, -out.dot(dir)).normalize()
    const elbow = v3.copy(S).addScaledVector(dir, x).addScaledVector(out, h),
      end = v4.copy(S).addScaledVector(dir, d),
      up = v5.copy(elbow).sub(S),
      low = v6.copy(end).sub(elbow),
      hinge = v7.crossVectors(out, dir)
    this.face(a, from(up, hinge, this.rp[b], this.rp[a], side, q1))
    this.face(b, from(low, hinge, this.rp[c], this.rp[b], side, q2))
    this.p[b].copy(elbow)
    this.p[c].copy(end)
  }
}
const v1 = new THREE.Vector3(),
  v2 = new THREE.Vector3(),
  v3 = new THREE.Vector3(),
  v4 = new THREE.Vector3(),
  v5 = new THREE.Vector3(),
  v6 = new THREE.Vector3(),
  v7 = new THREE.Vector3(),
  v8 = new THREE.Vector3(),
  q1 = new THREE.Quaternion(),
  q2 = new THREE.Quaternion(),
  q3 = new THREE.Quaternion(),
  tmp = new THREE.Quaternion(),
  m1 = new THREE.Matrix4(),
  bx = new THREE.Vector3(),
  by = new THREE.Vector3(),
  bz = new THREE.Vector3()
/** The orientation whose first axis is `a` and whose second lies as close as possible to `b`. */
export function axes(a: V, b: V, out: Q) {
  bx.copy(a).normalize()
  by.copy(b).addScaledVector(bx, -b.dot(bx)).normalize()
  bz.crossVectors(bx, by)
  return out.setFromRotationMatrix(m1.makeBasis(bx, by, bz))
}
/** Turns the rest direction r0→r1 with hinge `side` into direction `dir` with hinge `hinge`. */
function from(dir: V, hinge: V, r1: V, r0: V, side: V, out: Q) {
  axes(v8.copy(r1).sub(r0), side, q3).invert()
  return axes(dir, hinge, out).multiply(q3)
}
/** A clip as three.js reads it from a GLB, as plain rows of numbers. */
export function trackOf(c: THREE.AnimationClip, rig: Rig): Track {
  const joints: number[] = [],
    q: Float32Array[] = []
  let hip = new Float32Array(0)
  for (const t of c.tracks) {
    const [name, what] = t.name.split('.'),
      j = rig.bones.findIndex(b => b.name === name)
    if (what === 'position' && j === 0) hip = Float32Array.from(t.values)
    if (what !== 'quaternion' || j < 0) continue
    joints.push(j)
    q.push(Float32Array.from(t.values))
  }
  return {
    ...{ name: c.name, dur: c.duration, n: hip.length / 3, joints, q, hip, down: (c.userData?.down as number) ?? 0 },
    rest: rig.bones.flatMap((_, j) => (joints.includes(j) ? [] : [j])),
  }
}

/** A leg, and points under the shoe in the rest pose, on the ground. */
export type Leg = { thigh: number; calf: number; foot: number; toe: number; long: number; heel: V; ball: V; tip: V }
export const legsOf = (rig: Rig): Leg[] =>
  ['L', 'R'].map(s => {
    const [thigh, calf, foot, toe] = ['Thigh', 'Calf', 'Foot', 'Toe0'].map(n => rig.id(`${s}_${n}`)),
      heel = rig.rp[foot].clone().setY(0),
      ball = rig.rp[toe].clone().setY(0),
      ahead = ball.clone().sub(heel).normalize(),
      long = rig.rp[thigh].distanceTo(rig.rp[calf]) + rig.rp[calf].distanceTo(rig.rp[foot])
    return { thigh, calf, foot, toe, long, ball, heel: heel.addScaledVector(ahead, -5), tip: ball.clone().addScaledVector(ahead, 8) }
  })
/** For an ankle at `to` and a foot turned by `q`: if the leg behind the body is too short, the foot rolls over its ball and the heel comes up.
 *  Changes both, and tells how many centimetres the hips are still too high. */
export function roll(rig: Rig, l: Leg, to: V, q: Q, most = 0.99) {
  const hip = rig.p[l.thigh],
    long = l.long * most,
    arm = v1.copy(rig.rp[l.foot]).sub(l.ball).applyQuaternion(q),
    ball = v2.copy(to).sub(arm)
  if (to.distanceTo(hip) > long && to.z < hip.z) {
    const across = v3.set(-arm.z, 0, arm.x).normalize(),
      at = (a: number) => v4.copy(arm).applyAxisAngle(across, a).add(ball)
    let a = 0
    while (a < 0.95 && at(a).distanceTo(hip) > long) a += 0.02
    to.copy(at(a))
    q.premultiply(q1.setFromAxisAngle(across, a))
  }
  return hip.y - to.y - Math.sqrt(Math.max(0, long ** 2 - (hip.x - to.x) ** 2 - (hip.z - to.z) ** 2))
}

/** A hand: which way it lies in the rest pose, and how its fingers close. */
export type Hand = {
  /** +1 left, −1 right. */ side: number
  arm: [clavicle: number, upper: number, fore: number, hand: number]
  /** In the rest pose: towards the thumb, along the fingers, out of the palm. */ thumb: V
  ahead: V
  palm: V
  /** From the wrist to the middle of a rod held in the fist, in the rest pose. */ hold: V
  /** The axis the elbow bends around, in the rest pose. */ hinge: V
  /** A fist: 0 is flat, 1 closed. */ curl: (rig: Rig, k: number) => void
  /** Around a rod as thick as the rim of a steering wheel, with the thumb along it. */ grip: (rig: Rig) => void
}
/** In centimetres: how thick the rim is and how much flesh lies between it and the bones, in the palm, on a finger and on the thumb. */
const ROD = 1.6,
  PALM = 1.45,
  FINGER = 0.78,
  THUMB = 0.95
export function handsOf(rig: Rig): Hand[] {
  return ['L', 'R'].map(s => {
    const id = (n: string) => rig.id(`${s}_${n}`),
      wrist = rig.rp[id('Hand')],
      at = (n: string) => rig.rp[id(n)].clone().sub(wrist),
      side = s === 'L' ? 1 : -1,
      ahead = at('Finger2').normalize(),
      thumb = at('Finger1').sub(at('Finger4'))
    thumb.addScaledVector(ahead, -thumb.dot(ahead)).normalize()
    const palm = new THREE.Vector3().crossVectors(thumb, ahead).multiplyScalar(-side),
      bend = new THREE.Vector3().crossVectors(ahead, palm).normalize(),
      hold = ahead
        .clone()
        .multiplyScalar(at('Finger2').length() * 0.86)
        .addScaledVector(palm, ROD + PALM),
      joints: { j: number; fist: THREE.Quaternion; rod: THREE.Quaternion }[] = [],
      /** A turn in body axes as the joint itself sees it. */
      own = (j: number, q: THREE.Quaternion) => rig.rw[j].clone().invert().multiply(q).multiply(rig.rw[j]),
      about = (axis: V, a: number) => new THREE.Quaternion().setFromAxisAngle(axis, a),
      chain = (f: number) => {
        const p = ['', '1', '2'].map(n => at(`Finger${f}${n}`))
        return [...p, p[2].clone().lerp(p[1], -0.8)]
      }
    for (const [f, more] of [
      [1, 0.94],
      [2, 1],
      [3, 1.04],
      [4, 1.08],
    ]) {
      // seen along the rod: each bone turns until it touches it
      const p = chain(f).map(v => new THREE.Vector2(v.dot(ahead), v.dot(palm))),
        rod = new THREE.Vector2(hold.dot(ahead), hold.dot(palm)),
        from = p[0].clone()
      let turn = 0
      for (let i = 0; i < 3; i++) {
        const bone = p[i + 1].clone().sub(p[i]),
          way = rod.clone().sub(from),
          now = bone.angle() + turn
        let aim = way.angle() - Math.asin(Math.min(1, (ROD + FINGER) / way.length()))
        while (aim < now - Math.PI) aim += 2 * Math.PI
        while (aim > now + Math.PI) aim -= 2 * Math.PI
        const a = Math.min([1.5, 1.8, 1.3][i], Math.max(0, aim - now)),
          j = id(`Finger${f}${['', '1', '2'][i]}`)
        turn += a
        from.add(bone.rotateAround(new THREE.Vector2(), turn))
        joints.push({ j, fist: own(j, about(bend, [1.05, 1.35, 0.8][i] * more)), rod: own(j, about(bend, a)) })
      }
    }
    // the thumb closes across the palm, or lies on the near side of the rod and points along it
    const t = chain(0),
      over = at('Finger2').addScaledVector(palm, 3).sub(t[0]).normalize(),
      axis = new THREE.Vector3().crossVectors(t[2].clone().sub(t[0]).normalize(), over).normalize(),
      on = (a: number, up: number) =>
        hold
          .clone()
          .addScaledVector(ahead, -Math.cos(a) * (ROD + THUMB))
          .addScaledVector(palm, Math.sin(a) * (ROD + THUMB))
          .addScaledVector(thumb, t[0].dot(thumb) + up),
      to = [t[0], new THREE.Vector3(), on(0.85, 3.4), on(1.3, 6)],
      l0 = t[0].distanceTo(t[1]),
      l1 = t[1].distanceTo(t[2]),
      way = to[2].clone().sub(t[0]),
      d = Math.min(way.length(), (l0 + l1) * 0.995),
      x = (d * d + l0 * l0 - l1 * l1) / (2 * d),
      out = ahead.clone().multiplyScalar(-0.6).addScaledVector(palm, -0.2).addScaledVector(thumb, 0.8)
    way.normalize()
    out.addScaledVector(way, -out.dot(way)).normalize()
    to[1]
      .copy(t[0])
      .addScaledVector(way, x)
      .addScaledVector(out, Math.sqrt(Math.max(0, l0 * l0 - x * x)))
    to[2].copy(t[0]).addScaledVector(way, d)
    let last = new THREE.Quaternion()
    for (let i = 0; i < 3; i++) {
      const j = id(`Finger0${['', '1', '2'][i]}`),
        q = new THREE.Quaternion().setFromUnitVectors(t[i + 1].clone().sub(t[i]).normalize(), to[i + 1].clone().sub(to[i]).normalize())
      joints.push({ j, fist: own(j, about(axis, [0.45, 0.5, 0.55][i])), rod: own(j, last.clone().invert().multiply(q)) })
      last = q
    }
    const q = new THREE.Quaternion()
    return {
      side,
      arm: [id('Clavicle'), id('UpperArm'), id('Forearm'), id('Hand')],
      thumb,
      ahead,
      palm,
      hold,
      hinge: new THREE.Vector3().crossVectors(at('Forearm').sub(at('UpperArm')), at('Forearm').negate()).normalize(),
      curl(rig, k) {
        for (const o of joints) rig.q[o.j].copy(rig.bones[o.j].q).multiply(q.identity().slerp(o.fist, k))
      },
      grip(rig) {
        for (const o of joints) rig.q[o.j].copy(rig.bones[o.j].q).multiply(o.rod)
      },
    }
  })
}
