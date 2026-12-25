// Sitting behind the wheel: hips in the seat, heels on the carpet, both hands on the rim and going with it. Works for any person in any car,
// from the measures in `cockpitOf`.
import * as THREE from 'three'
import type { Cockpit } from '../kit/cars.ts'
import { axes, type Hand, type Rig } from './rig.ts'

type V3 = readonly [number, number, number]
/** What the driver notices of the car: `turn` of the steering wheel in radians (left is positive), speed ahead in m/s, the gear, how fast the
 *  car turns, and where the knob of the gear lever is, if not at the usual place. */
export type Ride = { seat: Cockpit; turn: number; v: number; gear?: number; yaw?: number; lever?: V3 }
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  Q = () => new THREE.Quaternion(),
  clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)),
  soft = (t: number) => t * t * (3 - 2 * t),
  X = V(1, 0, 0),
  /** How far the trunk leans back, and where on the rim the hands are: a quarter to three. */
  BACK = 0.37,
  GRIP = 0.1,
  /** How high the eyes of somebody are who fits the cars as they are, standing, in centimetres. */
  FITS = 164
/** How long a gear change takes the hand off the wheel, in seconds, and how far a shoulder comes forward for a long reach, in centimetres. */
const SHIFT = 0.62,
  SHRUG = 7

/** How deep the back is between waist and shoulder blades. `at` gives the place of a corner of the body. */
export function backOf(rig: Rig, count: number, at: (i: number, p: THREE.Vector3) => number) {
  const hip = rig.rp[rig.id('L_Thigh')],
    neck = rig.rp[rig.id('Neck')],
    p = V()
  let deep = 0
  for (let i = 0; i < count; i++) {
    at(i, p)
    if (Math.abs(p.x) > 9 || p.y < hip.y + 12 || p.y > hip.y + 37) continue
    deep = Math.max(deep, hip.z + ((neck.z - hip.z) * (p.y - hip.y)) / (neck.y - hip.y) - p.z)
  }
  return deep
}

export class Driver {
  private rig: Rig
  private hands: Hand[]
  private last = { v: 0, gear: 0 }
  private push = 0
  private side = 0
  /** Centimetres the arms are too short for the wheel as it stands now, and how far the trunk comes forward for that. */
  private short = 0
  private fore = 0
  private shift = 0
  /** Tall people are drawn a little smaller at the wheel. Nobody sees that, but hair in the headlining is seen by everybody. */
  readonly size: number
  /** From the hip point of the car, which stays with its seat: tall people sink deeper into the cushion, and short legs bring somebody forward as
   *  long as the back stays against the backrest. */
  private seat: THREE.Vector3
  private back: number
  /** `deep`: how many centimetres of a person are behind the line from the hips to the neck. */
  constructor(rig: Rig, hands: Hand[], deep: number) {
    this.rig = rig
    this.hands = hands
    const r = rig.rp,
      id = (n: string) => rig.id(n),
      eyes = r[id('LEye')].y,
      leg = r[id('L_Thigh')].distanceTo(r[id('L_Calf')]) + r[id('L_Calf')].distanceTo(r[id('L_Foot')])
    this.size = clamp((FITS - 1) / eyes, 0.96, 1)
    this.seat = V(0, clamp(FITS - eyes, -2.4, -0.8), Math.min(6 * clamp((89 - leg) / 6, 0, 1), deep - 6.5))
    this.back = BACK + clamp((eyes - FITS) * 0.012, 0, 0.045)
  }
  /** From car axes in metres (backwards, up) to the body's in centimetres (up, ahead). */
  private at(p: V3) {
    return V(p[0], p[2], -p[1]).multiplyScalar(100 / this.size)
  }
  sit(dt: number, ride: Ride) {
    const { rig, last } = this,
      { seat } = ride,
      id = (n: string) => rig.id(n),
      ease = 1 - Math.exp(-dt * 5)
    if (dt > 0) {
      this.push += (clamp((ride.v - last.v) / dt, -12, 12) - this.push) * ease
      this.side += (clamp(ride.v * (ride.yaw ?? 0), -9, 9) - this.side) * ease
      this.fore = clamp(this.fore + clamp(this.short / 45, -0.06, 0.06) * (1 - Math.exp(-dt * 12)), 0, 0.15)
      const g = ride.gear ?? 0
      if (last.gear && g && g !== last.gear && this.shift <= 0 && Math.abs(ride.turn) < 0.5) this.shift = SHIFT
      last.gear = g
      this.shift = Math.max(0, this.shift - dt)
    }
    last.v = ride.v
    // trunk: the clip gives the breathing, the car the direction. It presses into the seat and hangs outwards in curves
    rig.solve()
    const mid = () => rig.p[id('L_Thigh')].clone().add(rig.p[id('R_Thigh')]).multiplyScalar(0.5),
      up = rig.p[id('Neck')].clone().sub(mid()),
      left = rig.p[id('L_UpperArm')].clone().sub(rig.p[id('R_UpperArm')]),
      back = this.back - this.fore * 0.4 + clamp(this.push * 0.006, -0.06, 0.05),
      hang = clamp(this.side * 0.011, -0.09, 0.09)
    rig.twist(0, axes(V(-hang, Math.cos(back), -Math.sin(back)), V(1, -hang, 0), Q()).multiply(axes(up, left, Q()).invert()))
    rig.solve()
    // … and whoever bends forward sinks a little into the cushion
    rig.hip.add(this.at(seat.hip)).add(this.seat).sub(mid()).y -= this.fore * 12
    rig.solve()
    // for the top of the wheel the back gets round: a whole trunk coming upright would put the head into the roof
    rig.twist(id('Spine1'), Q().setFromAxisAngle(X, this.fore))
    rig.solve(id('Spine1'))
    // the shoulder of the hand that goes over the top comes along a little
    rig.twist(id('Spine2'), Q().setFromAxisAngle(V(0, 1, 0), clamp(ride.turn * 0.085, -0.15, 0.15)))
    rig.solve(id('Spine2'))
    // head: level, eyes on the road and a little into the curve
    const look = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.05 + this.push * 0.004, clamp(ride.turn * 0.17, -0.3, 0.3), clamp(-hang * 0.5 - ride.turn * 0.025, -0.07, 0.07), 'YXZ')) // prettier-ignore
    rig.face(id('Neck'), rig.turned(id('Neck'), Q()).slerp(look, 0.55))
    rig.solve(id('Neck'))
    rig.face(id('Head'), look)
    rig.solve(id('Head'))
    this.legs(seat)
    this.arms(ride)
  }
  private legs(seat: Cockpit) {
    const { rig } = this
    for (const [k, s] of [
      [0, 'R'],
      [1, 'L'],
    ] as const) {
      // prettier-ignore
      const [thigh, calf, foot, toe] = ['Thigh', 'Calf', 'Foot', 'Toe0'].map(n => rig.id(`${s}_${n}`)),
        out = s === 'L' ? 1 : -1,
        ankle = rig.rp[foot],
        ball = V(rig.rp[toe].x, 0, rig.rp[toe].z),
        heel = V(ankle.x, 0, ankle.z - 5),
        to = this.at(seat.feet[k]),
        rise = clamp((to.y - (seat.floor * 100) / this.size) / ball.distanceTo(heel), 0, 0.8),
        flat = Math.sqrt(1 - rise * rise),
        open = out * (k ? 0.2 : 0.1),
        d = axes(V(Math.sin(open) * flat, rise, Math.cos(open) * flat), V(0, 1, 0), Q()).multiply(axes(ball.clone().sub(heel), V(0, 1, 0), Q()).invert()) // prettier-ignore
      to.sub(ball.clone().sub(ankle).applyQuaternion(d))
      rig.reach(thigh, calf, foot, to, V(out * 0.2, 1, 0.35), X)
      rig.solve(calf + 1)
      rig.face(foot, d)
      rig.solve(foot)
    }
  }
  private arms(ride: Ride) {
    const { rig } = this,
      { at, r, lean } = ride.seat.wheel,
      c = this.at(at),
      R = (r * 100) / this.size,
      // near full lock the rim slips through the hands
      kept = clamp(ride.turn, -1.3, 1.3),
      turn = kept + (ride.turn - kept) * 0.5,
      rise = V(0, Math.cos(lean), Math.sin(lean)),
      off = this.shift > 0 ? soft(clamp(Math.min(this.shift, SHIFT - this.shift) / 0.2, 0, 1)) : 0
    this.short = -9
    for (const h of this.hands) {
      const a = (h.side > 0 ? GRIP : Math.PI - GRIP) - turn,
        spot = c
          .clone()
          .addScaledVector(X, Math.cos(a) * R)
          .addScaledVector(rise, Math.sin(a) * R),
        // the rim runs through the fist, the thumb points along it
        along = X.clone().multiplyScalar(-Math.sin(a)).addScaledVector(rise, Math.cos(a)).multiplyScalar(h.side)
      if (h.side < 0 && off) {
        // over to the knob in a small arc, the palm on top of it
        const lever = this.at(ride.lever ?? [0, ride.seat.hip[1] - 0.27, ride.seat.floor + 0.455])
        spot.lerp(lever, off).add(V(0, 5 * Math.sin(off * Math.PI), 0))
        along.lerp(V(0.9, 0.1, 0.35), off).normalize()
      }
      this.short = Math.max(this.short, hold(rig, h, spot, along))
      h.side < 0 && off > 0.5 ? h.curl(rig, 0.75) : h.grip(rig)
    }
    rig.solve(this.hands[0].arm[0])
  }
}

/** Puts one hand around something round at `spot` that runs in the direction `along`, towards the thumb. Tells by how many centimetres the arm
 *  is too short for it. */
export function hold(rig: Rig, h: Hand, spot: THREE.Vector3, along: THREE.Vector3): number {
  const [collar, upper, fore, hand] = h.arm,
    r = rig.rp,
    side = V().crossVectors(r[fore].clone().sub(r[upper]), r[hand].clone().sub(r[fore])).normalize(),
    long = r[upper].distanceTo(r[fore]) + r[fore].distanceTo(r[hand]),
    rest = axes(h.thumb, h.ahead, Q()).invert(),
    C = rig.p[collar].clone(),
    S = rig.p[upper].clone(),
    pose = rig.turned(collar, Q()),
    elbow = S.clone().add(V(h.side * 6, -24, 10)),
    d = Q(),
    wrist = V()
  for (let i = 0; i < 5; i++) {
    // the hand carries on in the direction of the forearm
    axes(along, spot.clone().sub(elbow), d).multiply(rest)
    wrist.copy(h.hold).applyQuaternion(d).negate().add(spot)
    // where the arm would have to be nearly straight, the shoulder comes along
    const far = clamp((wrist.distanceTo(S) - long * 0.93) * 1.25, 0, SHRUG),
      to = S.clone().addScaledVector(wrist.clone().sub(S).normalize(), far)
    rig.face(collar, Q().setFromUnitVectors(S.clone().sub(C).normalize(), to.sub(C).normalize()).multiply(pose))
    rig.solve(collar)
    rig.reach(upper, fore, hand, wrist, V(h.side * 0.42, -1, -0.1), side)
    elbow.copy(rig.p[fore])
  }
  const short = wrist.distanceTo(S) - long * 0.93 - SHRUG * 0.4
  // half of the turning of the wrist happens in the forearm
  const axis = wrist.clone().sub(elbow).normalize(),
    rel = d.clone().multiply(rig.turned(fore, Q()).invert()),
    about = 2 * Math.atan2(V(rel.x, rel.y, rel.z).dot(axis), rel.w),
    half = ((((about + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI
  rig.twist(fore, Q().setFromAxisAngle(axis, half * 0.5))
  rig.solve(fore)
  rig.face(hand, d)
  rig.solve(hand)
  return short
}
