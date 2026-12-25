// Riding a bicycle: on the saddle, both hands on the grips and going with them, both feet on the pedals and going round with them, and one foot
// on the ground when it stands. Works for either person on every kind, from the measures in `bikeFit`.
import * as THREE from 'three'
import type { BikeFit } from '../kit/bikes.ts'
import { hold } from './driver.ts'
import { axes, type Hand, type Rig } from './rig.ts'

/** What the rider notices of the bicycle. Angles in radians, to the left positive. */
export type Cycling = {
  fit: BikeFit
  /** Direction of the axis the handlebar turns about, in the scene's axes. */ axis: THREE.Vector3
  /** Angle of the left crank from pointing straight up. */ crank: number
  steer: number
  lean: number
  /** 0 riding … 1 standing on one foot. */ rest: number
  /** How hard they pedal, 0 … 1. */ effort: number
  speed: number
  /** Where the left foot stands when it does, in metres and in the axes of the bicycle: left, up, ahead. */ foot: THREE.Vector3
}
/** How far the bicycle leans over to the foot that stands on the ground, and how far its handlebar turns then, in radians. */
export const LEANS = 0.21,
  TURNS = 0.12
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  Q = () => new THREE.Quaternion(),
  clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)),
  soft = (t: number) => t * t * (3 - 2 * t),
  X = V(1, 0, 0),
  Y = V(0, 1, 0),
  Z = V(0, 0, 1),
  /** Centimetres between the top of the saddle and the hip joints, and how far ahead of its middle those are. */
  SIT = 9,
  FORE = -4,
  /** How much of a leg is used at the lowest point of the pedal. Nobody pedals with stiff knees. */
  LEG = 0.965,
  /** How much of an arm somebody uses to reach the grips. */
  REACH = 0.99,
  /** From the axes of the kit in metres to the body's in centimetres. */
  own = (p: readonly [number, number, number]) => V(p[0], p[2], -p[1]).multiplyScalar(100)

export class Cyclist {
  private rig: Rig
  private hands: Hand[]
  private legs: { side: number; thigh: number; calf: number; foot: number; ball: THREE.Vector3; ankle: THREE.Vector3; long: number }[]
  /** Both change slowly, or every kerb and every push would throw somebody about. */
  private press = 0
  private look = 0
  private last = 0
  private brakes = 0
  /** Set for the bicycle they sat down on: how far the trunk leans forward. */
  private bow = 0
  private on: BikeFit | null = null
  /** How far the saddle has to come down for these legs, in metres. */
  drop = 0
  constructor(rig: Rig, hands: Hand[]) {
    this.rig = rig
    this.hands = hands
    this.legs = ['L', 'R'].map(s => {
      const [thigh, calf, foot, toe] = ['Thigh', 'Calf', 'Foot', 'Toe0'].map(n => rig.id(`${s}_${n}`)),
        r = rig.rp
      return {
        ...{ side: s === 'L' ? 1 : -1, thigh, calf, foot, ankle: r[foot], ball: V(r[toe].x, 0, r[toe].z) },
        long: r[thigh].distanceTo(r[calf]) + r[calf].distanceTo(r[foot]),
      }
    })
  }
  /** How far the heel is up, in radians: a little more on the way down and at the lowest point than on top. */
  private heel = (a: number) => 0.24 - 0.2 * Math.cos(a - 0.5)
  /** Sets saddle and trunk for a bicycle, as somebody does who rides it every day. */
  mount(fit: BikeFit) {
    if (this.on === fit) return
    const { rig, legs, hands } = this,
      l = legs[0],
      r = rig.rp,
      hip = (drop: number) => own(fit.saddle).add(V(0, SIT - drop, FORE + drop * 0.27)),
      far = (drop: number) => {
        let most = 0
        for (let a = 0; a < 6.28; a += 0.2) {
          const up = this.heel(a),
            ball = own(fit.crank).add(V(0, Math.cos(a) * fit.arm * 100, Math.sin(a) * fit.arm * 100)),
            back = l.ball.z - l.ankle.z
          ball.y += l.ankle.y * Math.cos(up) + back * Math.sin(up)
          ball.z -= back * Math.cos(up) - l.ankle.y * Math.sin(up)
          most = Math.max(most, hip(drop).setX(0).distanceTo(ball.setX(0)))
        }
        return most
      }
    let drop = 0
    while (drop < 10 && far(drop) > l.long * LEG) drop += 0.25
    this.drop = drop / 100
    const [, upper, fore, hand] = hands[0].arm,
      arm = r[upper].distanceTo(r[fore]) + r[fore].distanceTo(r[hand]),
      shoulder = r[upper].clone().sub(r[l.thigh].clone().setX(0)),
      grip = own(fit.grips[0][0])
    let bow = 0.04
    while (bow < 1 && shoulder.clone().applyAxisAngle(X, bow).add(hip(drop)).distanceTo(grip) > arm * REACH + 6) bow += 0.02
    this.bow = bow
    this.on = fit
    this.press = this.look = this.brakes = 0
  }
  sit(dt: number, c: Cycling) {
    this.mount(c.fit)
    const { rig, legs } = this,
      id = (n: string) => rig.id(n),
      ease = (rate: number) => 1 - Math.exp(-dt * rate)
    if (dt > 0) {
      this.press += (c.effort - this.press) * ease(3)
      this.look += (clamp(c.lean * 0.7 + c.steer * 0.35, -0.5, 0.5) - this.look) * ease(5)
      this.brakes += (clamp((this.last - c.speed) / dt / 6, 0, 1) - this.brakes) * ease(7)
    }
    this.last = c.speed
    const rest = soft(clamp(c.rest, 0, 1)),
      // whoever gives everything goes down to the bar, whoever stands sits up
      bow = this.bow + 0.2 * Math.max(0, this.press - 0.35) - 0.06 * this.brakes - 0.05 * rest,
      sway = Math.sin(c.crank) * (0.4 + this.press) * (1 - rest)
    // trunk: the clip gives the breathing, the bicycle the direction. The hips go with the pedals a little
    rig.solve()
    const mid = () => rig.p[id('L_Thigh')].clone().add(rig.p[id('R_Thigh')]).multiplyScalar(0.5),
      up = rig.p[id('Neck')].clone().sub(mid()),
      left = rig.p[id('L_UpperArm')].clone().sub(rig.p[id('R_UpperArm')]),
      // … while the bicycle leans over to the foot on the ground, the rider stays upright
      tip = sway * 0.018 + rest * 0.08,
      low = bow * 0.72
    rig.twist(0, axes(V(-tip, Math.cos(low), Math.sin(low)), V(1, tip, 0), Q()).multiply(axes(up, left, Q()).invert()))
    rig.solve()
    rig.hip
      .add(own(c.fit.saddle))
      .add(V(sway * 0.5 + rest * 4.5, SIT - this.drop * 100 - rest * 4, FORE + this.drop * 27 + rest * 5))
      .sub(mid())
    rig.solve()
    for (const [n, k] of [
      ['Spine1', 0.24],
      ['Spine2', 0.2],
    ] as const) {
      rig.twist(id(n), Q().setFromAxisAngle(X, bow * k))
      rig.twist(id(n), Q().setFromAxisAngle(Y, c.steer * 0.12))
      rig.solve(id(n))
    }
    // the head stays nearly level and looks to where the curve leads
    const see = Q().setFromEuler(new THREE.Euler(0.06 + bow * 0.12, this.look, (c.lean + c.rest * LEANS) * 0.65, 'YXZ'))
    rig.face(id('Neck'), rig.turned(id('Neck'), Q()).slerp(see, 0.5))
    rig.solve(id('Neck'))
    rig.face(id('Head'), see)
    rig.solve(id('Head'))
    for (const l of legs) this.leg(l, c, l.side > 0 ? rest : 0)
    const head = own(c.fit.head[0])
    for (const h of this.hands) {
      const [grip, inner] = c.fit.grips[h.side > 0 ? 0 : 1].map(p =>
        own(p)
          .sub(head)
          .applyAxisAngle(c.axis, c.steer + c.rest * TURNS)
          .add(head),
      )
      hold(rig, h, grip, inner.sub(grip).normalize())
      h.grip(rig)
    }
    rig.solve(this.hands[0].arm[0])
  }
  /** `down`: how far the foot has gone from the pedal to the ground. */
  private leg(l: Cyclist['legs'][number], c: Cycling, down: number) {
    const { rig } = this,
      { fit } = c,
      a = c.crank + (l.side > 0 ? 0 : Math.PI),
      ball = own(fit.crank).add(V(l.side * fit.tread, Math.cos(a) * fit.arm, Math.sin(a) * fit.arm).multiplyScalar(100)),
      open = l.side * (0.09 + 0.2 * down),
      arm = l.ankle.clone().sub(l.ball),
      along = l.ball.clone().sub(l.ankle).setY(0),
      hip = rig.p[l.thigh],
      d = Q(),
      ankle = V()
    let heel = this.heel(a) * (1 - down)
    ball.lerp(c.foot.clone().multiplyScalar(100), down).y += Math.sin(down * Math.PI) * 7
    // a leg that is too short stands on its toes
    for (let i = 0; i < 40; i++) {
      axes(V(Math.sin(open) * Math.cos(heel), -Math.sin(heel), Math.cos(open) * Math.cos(heel)), Y, d).multiply(
        axes(along, Y, Q()).invert(),
      )
      // the bicycle leans, the ground does not
      if (down) d.premultiply(Q().setFromAxisAngle(Z, LEANS * down))
      ankle.copy(arm).applyQuaternion(d).add(ball)
      if (heel > 1.05 || ankle.distanceTo(hip) < l.long * 0.985) break
      heel += 0.03
    }
    rig.reach(l.thigh, l.calf, l.foot, ankle, V(l.side * (0.05 + 0.25 * down), 0.25, 1), X)
    rig.solve(l.calf + 1)
    rig.face(l.foot, d)
    rig.solve(l.foot)
  }
}
