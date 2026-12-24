// Feet that stand still. At an even pace the clips do that by themselves. This holds a foot where it came down while somebody starts, stops,
// turns or changes from one gait to another, and lets a person who has stopped bring the feet together with a last small step.
import * as THREE from 'three'
import { legsOf, roll, type Leg, type Rig } from './rig.ts'

type V = THREE.Vector3
/** A point under a shoe in the rest pose, and the joint it hangs on. */
export type Sole = { j: number; p: V }
type Foot = Leg & {
  under: Sole[]
  /** From each of these points to the ball of the foot. */
  arms: V[]
  /** In the world, in metres: where the foot stands, and how far that is from where the clip has it. */
  held: boolean
  spot: V
  off: V
  up: number
  /** Which way the body faced when the foot came down, and how far the foot is turned against it now. */
  way: number
  twist: number
  /** A quick step to where the clip has the foot: how far it is, and what place and angle it started from. */
  go: number
  from: V
  bent: number
}
const V = () => new THREE.Vector3(),
  Q = () => new THREE.Quaternion(),
  /** Metres a foot may be away from where the clip wants it, and radians it may be turned against the body. */
  FAR = 0.42,
  TWIST = 0.75,
  /** Centimetres the left ankle stays to the left of the right one, unless the clip itself has them closer. */
  APART = 3,
  /** Centimetres a foot may stand beyond the middle of the body, as it does in a tight curve. */
  ACROSS = 5,
  X = new THREE.Vector3(1, 0, 0),
  Y = new THREE.Vector3(0, 1, 0),
  wrap = (a: number) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI))

/** What both shoes stand on: the lowest corner in every three centimetres of their length. `at` gives the place of a corner of the body and
 *  tells which joint it hangs on. */
export function solesOf(rig: Rig, count: number, at: (i: number, p: V) => number): Sole[][] {
  const p = V(),
    own = ['L', 'R'].map(s => [rig.id(`${s}_Foot`), rig.id(`${s}_Toe0`)]),
    rows = [new Map<string, Sole>(), new Map<string, Sole>()]
  for (let i = 0; i < count; i++) {
    const j = at(i, p),
      s = own.findIndex(o => o.includes(j))
    if (s < 0 || p.y > 3) continue
    const key = `${j},${Math.round(p.z / 3)}`,
      old = rows[s].get(key)
    if (!old || p.y < old.p.y) rows[s].set(key, { j, p: p.clone() })
  }
  return rows.map(r => [...r.values()])
}

export class Feet {
  private rig: Rig
  private legs: Foot[]
  private drop = 0
  private facing = 0
  constructor(rig: Rig, under: Sole[][]) {
    this.rig = rig
    this.legs = legsOf(rig).map((l, i) => ({ ...l, under: under[i], arms: under[i].map(V), held: false, spot: V(), off: V(), up: 0, way: 0, twist: 0, go: 0, from: V(), bent: 0 })) // prettier-ignore
  }
  /** Forgets where the feet were: after a jump to another place, or getting out of a car. */
  reset() {
    this.drop = 0
    for (const l of this.legs) {
      l.held = false
      l.off.set(0, 0, 0)
      l.up = l.go = l.twist = 0
    }
  }
  /** `m` takes the body to the world, `floor` is the height it walks at, `ground` the real one at a place. `free` says for each foot how far
   *  it is on its way through the air, from 0 to 1; 0 means that it carries weight. `deep` centimetres the knees give, or the legs are drawn up. */
  update(
    dt: number,
    m: THREE.Matrix4,
    floor: number,
    free: number[],
    still: boolean,
    deep = 0,
    ground = (_x: number, _z: number) => floor,
  ) {
    const { rig, legs } = this,
      back = new THREE.Matrix3().setFromMatrix4(m).invert(),
      ahead = V().setFromMatrixColumn(m, 2).setLength(0.22),
      left = V().setFromMatrixColumn(m, 0),
      facing = Math.atan2(ahead.x, ahead.z),
      turned = wrap(facing - this.facing),
      upright = Y.clone().applyMatrix3(back).normalize(),
      aim: V[] = [],
      turns: THREE.Quaternion[][] = [],
      on = (j: number, rest: V, q: THREE.Quaternion) => rest.clone().sub(rig.rp[j]).applyQuaternion(q).add(rig.p[j]).applyMatrix4(m)
    this.facing = facing
    const now = legs.map((l, i) => {
      const q = rig.turned(l.foot, Q()),
        toe = rig.turned(l.toe, Q()),
        ball = on(l.foot, l.ball, q),
        under = l.under.map(s => on(s.j, s.p, s.j === l.foot ? q : toe)),
        low = under.reduce((a, p, k) => (p.y < under[a].y ? k : a), 0),
        arms = under.map(p => ball.clone().sub(p))
      // a foot in the air goes round with the body, one on the ground stays
      if (free[i] || l.go) for (const v of [l.off, l.from]) v.applyAxisAngle(Y, turned)
      else {
        if (!l.held) {
          l.spot.copy(ball).add(l.off)
          l.way = facing + l.twist
        }
        // a shoe that rolls over its heel or its tip takes the ball of the foot along
        else if (!still) l.spot.add(l.arms[low].applyAxisAngle(Y, turned).negate().add(arms[low]).setY(0).applyAxisAngle(Y, l.twist))
        l.held = true
        l.off.copy(l.spot).sub(ball).setY(0)
        // the shoe points where it did when it came down
        l.twist = wrap(l.way - facing)
      }
      l.arms = arms
      return { q, ball, toe, low: under[low].y, arm: rig.rp[l.foot].clone().sub(l.ball).applyQuaternion(q) }
    })
    const ankles = () =>
        legs.map((l, i) => {
          const { arm } = now[i]
          return l.off.clone().applyMatrix3(back).add(rig.p[l.foot]).sub(arm).add(arm.clone().applyAxisAngle(upright, l.twist))
        }),
      apart = () => ankles().reduce((s, a, i) => s + (i ? -a.x : a.x), 0),
      usual = Math.min(APART, rig.p[legs[0].foot].x - rig.p[legs[1].foot].x),
      // legs that cross, or a foot far on the other side of the body, now or when that has turned on as much again
      astray = (i: number) => {
        const [a, b] = ankles().map((p, k) => (p.x - p.z * turned) * (k ? -1 : 1))
        return a + b < usual - 2.5 || (i ? b : a) < Math.min(0, i ? -rig.p[legs[1].foot].x : rig.p[legs[0].foot].x) - ACROSS
      }
    let need = 0
    legs.forEach((l, i) => {
      const { q, ball, toe, arm } = now[i]
      if (free[i]) {
        l.held = false
        l.go = 0
        l.off.multiplyScalar(Math.exp(-dt * 9))
        l.twist *= Math.exp(-dt * 12)
      } else if (!l.go) {
        const wrung = l.off.length() > FAR || Math.abs(l.twist) > TWIST || astray(i)
        if (wrung || (still && (l.off.length() > 0.025 || Math.abs(l.twist) > 0.3) && !legs.some(o => o.go))) {
          l.go = 1e-3
          l.from.copy(l.off.clampLength(0, FAR))
          l.bent = l.twist = Math.max(-TWIST, Math.min(TWIST, l.twist))
        }
      }
      let lift = 0
      if (l.go) {
        l.go += dt / 0.26
        const k = Math.min(1, l.go),
          rest = 1 - k * k * (3 - 2 * k)
        l.off.copy(l.from).multiplyScalar(rest)
        l.twist = l.bent * rest
        lift = Math.min(still ? 0.06 : 0.1, 0.015 + l.from.length() * 0.2) * Math.sin(Math.PI * k)
      }
      if (free[i] || l.go) {
        // round the other leg, not through it
        const more = usual - apart()
        if (more > 0) l.off.addScaledVector(left, i ? -more : more)
        l.spot.copy(ball).add(l.off)
        l.way = facing + l.twist
        if (l.go >= 1) l.go = 0
      }
      const x = ball.x + l.off.x,
        z = ball.z + l.off.z,
        // a swinging foot is already above the next step
        level = free[i] && !still ? Math.max(ground(x, z), ground(x + ahead.x, z + ahead.z)) : ground(x, z),
        low = now[i].low - level,
        // a standing foot is on the ground, a swinging one clears it
        least = 0.028 * Math.sin(Math.PI * Math.min(1, free[i]))
      l.up += ((free[i] ? Math.max(0, least - low) : -low) - l.up) * (1 - Math.exp(-dt * 25))
      l.up = Math.max(l.up, least * 0.7 - low)
      const to = rig.p[l.foot].clone().add(
        l.off
          .clone()
          .setY(l.up + lift)
          .applyMatrix3(back),
      )
      if (Math.abs(l.twist) > 0.01) {
        // around the ball of the foot
        const round = Q().setFromAxisAngle(upright, l.twist)
        to.sub(arm).add(arm.applyQuaternion(round))
        q.premultiply(round)
        toe.premultiply(round)
      }
      if (deep < 0) {
        // drawn up, toes down
        const point = Q().setFromAxisAngle(X, deep * -0.04)
        to.y -= deep
        q.premultiply(point)
        toe.premultiply(point)
      }
      // somebody who stands may stretch a leg, a runner's never is
      if (!free[i] && (still || !l.go)) need = Math.max(need, roll(rig, l, to, q, still ? 0.9995 : 0.99))
      aim.push(to)
      turns.push([q, toe])
    })
    // legs too short for where the feet stand: the hips come down
    this.drop += (Math.min(need, 11) - this.drop) * (1 - Math.exp(-dt * 30))
    const down = this.drop + Math.max(0, deep)
    if (down > 0.01) {
      rig.hip.y -= down
      rig.solve()
    }
    legs.forEach((l, i) => {
      rig.bend(l.thigh, l.calf, l.foot, aim[i])
      rig.face(l.foot, turns[i][0])
      rig.solve(l.foot)
      rig.face(l.toe, turns[i][1])
    })
  }
}
