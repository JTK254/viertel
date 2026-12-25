// The people: Microsoft Rocketbox characters (MIT) with their own motion clips. All gaits share one step cycle, with the left foot touching
// down at 0 and the right one at a half. It is driven by the ground covered, so feet stand still on it at any speed.
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { Cyclist, type Cycling } from './cyclist.ts'
import { backOf, Driver, type Ride } from './driver.ts'
import { Feet, solesOf } from './feet.ts'
import { CALM, DARK, HAIR, PACKED, patched, SOFT } from './looks.ts'
import type { Who } from './pace.ts'
import { Tail } from './tail.ts'
import { Rig, trackOf, type Hand, handsOf, type Track } from './rig.ts'

export type { Who }
/** Name of the textures, and whether their relief maps carry the roughness too. */
const FILES: Record<Who, [string, boolean]> = { man: ['m014', false], woman: ['f013', true] }
type Model = { scene: THREE.Group; animations: THREE.AnimationClip[] }
const cache = new Map<string, Promise<Model>>()

/** Which way hair grows from a place on the head, in centimetres of the rest pose: Lena's is drawn back to the elastic and hangs from there, Jan's
 *  lies outwards from the crown. */
const GROWS: Record<Who, string> = {
  man: 'position - vec3( 0.9, 187.0, -3.4 )',
  woman: 'position.z < -16.5 ? vec3( 0.0, -1.0, -0.1 ) : vec3( 0.0, 161.0, -15.5 ) - position',
}
/** Jan's shirt is painted for a dimmer sun than ours. */
const DYE: Record<Who, string | undefined> = { man: 'vec3( 0.42, 0.47, 0.56 )', woman: undefined }
function source(base: string, who: Who): Promise<Model> {
  const key = base + who
  let p = cache.get(key)
  if (p) return p
  p = (async () => {
    const tl = new THREE.TextureLoader(),
      [f, packed] = FILES[who],
      tex = async (n: string, srgb: boolean) => {
        const t = await tl.loadAsync(`${base}people/${f}_${n}.webp`)
        t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
        t.anisotropy = 4
        return t
      }
    const [g, body, bodyN, head, headN, hair] = await Promise.all([
      new GLTFLoader().loadAsync(`${base}people/${who}.glb`),
      tex('body', true),
      tex('body_n', false),
      tex('head', true),
      tex('head_n', false),
      tex('opacity', true),
    ])
    const relief = packed ? [PACKED] : [],
      // both sides of a body throw its shadow. With the far side alone, as usual, the sun shines through a head into the crease beside the nose
      mats: Record<string, THREE.Material> = {
        body: patched(
          new THREE.MeshStandardMaterial({ map: body, normalMap: bodyN, roughness: 0.82, shadowSide: THREE.DoubleSide }),
          ...relief,
          SOFT(DYE[who]),
          CALM(0.25),
        ),
        head: patched(new THREE.MeshStandardMaterial({ map: head, normalMap: headN, roughness: 0.62, shadowSide: THREE.DoubleSide }), ...relief, SOFT(), HAIR(DARK, GROWS[who]), CALM(0.25)), // prettier-ignore
        opacity: patched(new THREE.MeshStandardMaterial({ map: hair, roughness: 0.7, alphaTest: 0.35, alphaToCoverage: true, side: THREE.DoubleSide }), HAIR('1.0', GROWS[who]), CALM()), // prettier-ignore
      }
    g.scene.traverse(o => {
      const m = o as THREE.SkinnedMesh
      if (!m.isMesh) return
      m.name = (m.material as THREE.Material).name
      m.material = mats[m.name] ?? mats.body
      m.castShadow = m.receiveShadow = true
      m.frustumCulled = false
    })
    return g
  })()
  cache.set(key, p)
  return p
}
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)),
  mix = (a: number, b: number, t: number) => a + (b - a) * t,
  /** Metres a second with which somebody leaves the ground in a jump, and comes back to it. */
  LEAP = 4.6,
  X = new THREE.Vector3(1, 0, 0),
  Y = new THREE.Vector3(0, 1, 0),
  Z = new THREE.Vector3(0, 0, 1),
  v1 = new THREE.Vector3(),
  q1 = new THREE.Quaternion(),
  q2 = new THREE.Quaternion(),
  q3 = new THREE.Quaternion()

export class Avatar {
  root = new THREE.Group()
  rig!: Rig
  who: Who = 'man'
  /** Eyes above the ground, in metres. */
  eye = 1.68
  /** How far the head goes up and down with the steps, for the view through the eyes: only a part of it, a real head keeps its picture steady. */
  nod = 0
  /** Between 0 and 1: where in the double step we are. */
  step = 0
  /** Height of the ground at a place in the world. Without it everything is level. */
  ground?: (x: number, z: number) => number
  private model!: THREE.Group
  private bones: THREE.Bone[] = []
  private heads: { mesh: THREE.Mesh; whole: number; neck: number }[] = []
  private gaits: { track: Track; pace: number; stride: number }[] = []
  private idle!: Track
  private sitting!: Track
  private hands: Hand[] = []
  private driver!: Driver
  /** On a bicycle. */ cyclist!: Cyclist
  private feet!: Feet
  private tail?: Tail
  private w = { idle: 1, g: [] as number[] }
  private t = Math.random() * 9
  private last = { speed: 0, yaw: 0, push: 0, turn: 0 }
  /** The last fall: how fast, how hard it was, how long ago, and how deep the knees are bent now. */
  private land = { fall: 0, hard: 0, t: 9, deep: 0 }
  private blink = 2
  /** How much the arms are drawn up in a hop, and how much they are let go by somebody who stops, from 0 to 1. */
  private arms = 0
  private slack = 0

  /** `cloth` recolours the clothes, so a crowd does not look cloned. */
  async load(base: string, who: Who, cloth?: string) {
    const s = await source(base, who)
    this.fit({ scene: clone(s.scene) as THREE.Group, animations: s.animations }, who)
    if (cloth)
      this.model.traverse(o => {
        const m = o as THREE.Mesh
        if (!m.isMesh || m.name !== 'body') return
        m.material = (m.material as THREE.MeshStandardMaterial).clone()
        ;(m.material as THREE.MeshStandardMaterial).color.set(cloth)
      })
    return this
  }
  /** Takes over a model as the loader gives it. */
  fit(m: Model, who: Who) {
    this.who = who
    this.model = m.scene
    this.model.scale.setScalar(0.01)
    this.root.add(this.model)
    this.model.updateMatrixWorld(true)
    const list: THREE.Bone[] = [],
      walk = (o: THREE.Object3D) => {
        if ((o as THREE.Bone).isBone) list.push(o as THREE.Bone)
        o.children.forEach(walk)
      }
    walk(this.model)
    this.bones = list
    this.rig = new Rig(list.map(b => ({ name: b.name, parent: list.indexOf(b.parent as THREE.Bone), t: b.position.clone(), q: b.quaternion.clone() }))) // prettier-ignore
    const rig = this.rig,
      clips = new Map(m.animations.map(c => [c.name, trackOf(c, rig)]))
    this.idle = clips.get('idle')!
    this.sitting = clips.get('sit')!
    this.gaits = ['walk', 'jog', 'run', 'sprint'].map(n => {
      const track = clips.get(n)!,
        stride = (track.hip[(track.n - 1) * 3 + 2] - track.hip[2]) / 100
      return { track, stride, pace: stride / track.dur }
    })
    this.w.g = this.gaits.map(() => 0)
    this.hands = handsOf(rig)
    this.eye = rig.rp[rig.id('LEye')].y / 100
    if (rig.id('Tail0') >= 0) this.tail = new Tail(rig)
    this.model.traverse(o => {
      const mesh = o as THREE.SkinnedMesh
      if (!mesh.isMesh) return
      if (mesh.name !== 'body') return void this.heads.push(behead(mesh, rig))
      // what somebody sits against and stands on
      const { position, skinIndex } = mesh.geometry.attributes,
        joint = mesh.skeleton.bones.map(b => list.indexOf(b)),
        corner = (i: number, p: THREE.Vector3) => (p.fromBufferAttribute(position, i), joint[skinIndex.getX(i)])
      this.driver = new Driver(rig, this.hands, backOf(rig, position.count, corner))
      this.cyclist = new Cyclist(rig, this.hands)
      this.feet = new Feet(rig, solesOf(rig, position.count, corner))
    })
    this.faceless = false
    this.update(0, 0)
    return this
  }
  /** Leaves out head and hair, for a camera between the eyes. The neck stays. */
  set faceless(yes: boolean) {
    for (const h of this.heads) {
      h.mesh.geometry.setDrawRange(0, yes ? h.neck : h.whole)
      h.mesh.visible = !yes || h.neck > 0
    }
  }
  /** `speed` in m/s over the ground; `air`: how fast somebody rises or falls who has no ground under the feet; `ride`: behind the wheel of a car
   *  or on a bicycle. */
  update(dt: number, speed: number, air: number | false = false, ride?: Ride | Cycling) {
    const rig = this.rig,
      G = this.gaits
    if (!rig) return
    const car = ride && 'seat' in ride
    dt = Math.min(dt, 0.1)
    this.t += dt
    rig.clear()
    this.model.scale.setScalar(car ? 0.01 * this.driver.size : 0.01)
    this.root.updateWorldMatrix(true, false)
    const world = this.model.matrixWorld
    if (ride) {
      rig.add(this.sitting, this.t / this.sitting.dur, 1)
      rig.done()
      this.model.rotation.set(0, 0, 0)
      'seat' in ride ? this.driver.sit(dt, ride) : this.cyclist.sit(dt, ride)
      this.feet.reset()
      this.w.idle = 1
      this.w.g.fill(0)
      this.last.speed = this.last.push = this.last.turn = 0
      this.land = { fall: 0, hard: 0, t: 9, deep: 0 }
    } else {
      this.stride(dt, speed, air)
      rig.add(this.idle, this.t / this.idle.dur, this.w.idle)
      G.forEach((g, i) => rig.add(g.track, this.step, this.w.g[i]))
      rig.done()
      this.poise(dt, speed, air)
    }
    this.model.updateMatrix()
    world.multiplyMatrices(this.root.matrixWorld, this.model.matrix)
    if (!ride) {
      const up = air !== false,
        still = speed < 0.15 && !up,
        down = G.reduce((s, g, i) => s + this.w.g[i] * g.track.down, 0) / Math.max(1 - this.w.idle, 0.01),
        free = [this.step, (this.step + 0.5) % 1].map(p => (still ? 0 : up ? 0.5 : Math.max(0, (p - down) / (1 - down))))
      this.feet.update(dt, world, this.root.matrixWorld.elements[13], free, still, this.crouch(dt, air), this.ground)
      const head = rig.id('Head')
      this.nod = (rig.p[head].y - rig.rp[head].y) * 0.004
    }
    this.lids(dt)
    this.tail?.swing(dt, world, car)
    this.bones.forEach((b, i) => b.quaternion.copy(rig.q[i]))
    this.bones[0].position.copy(rig.hip)
  }
  /** Between the eyes, in the world. */
  eyes(out: THREE.Vector3) {
    const { rig } = this
    return out.addVectors(rig.p[rig.id('LEye')], rig.p[rig.id('REye')]).multiplyScalar(0.5).applyMatrix4(this.model.matrixWorld)
  }
  /** Shares out the gaits by speed and moves the step on by the ground covered. */
  private stride(dt: number, speed: number, air: number | false) {
    const G = this.gaits,
      still = this.w.idle > 0.97,
      want = G.map(() => 0)
    let rest = 0
    if (air !== false) {
      // a runner leaps, somebody who stands hops
      want[2] = clamp(speed / 2.5, 0, 1)
      rest = 1 - want[2]
    } else if (speed < G[0].pace) {
      want[0] = speed < 0.12 ? 0 : Math.min(1, speed / (G[0].pace * 0.6))
      rest = 1 - want[0]
    } else {
      let i = 0
      while (i < G.length - 2 && speed > G[i + 1].pace) i++
      const k = clamp((speed - G[i].pace) / (G[i + 1].pace - G[i].pace), 0, 1)
      want[i] = 1 - k
      want[i + 1] = k
    }
    // the first step starts from one standing leg, the other one already on its way
    if (still && rest < 0.9) this.step = this.step < 0.5 ? 0.1 : 0.6
    const f = 1 - Math.exp(-dt * (air !== false ? 9 : 14))
    this.w.idle += (rest - this.w.idle) * f
    // standing takes part in slow steps and makes them shorter
    let way = 0
    G.forEach((g, i) => {
      this.w.g[i] += (want[i] - this.w.g[i]) * f
      way += this.w.g[i] * g.stride
    })
    if (air !== false) {
      // a leap is the flight between two steps, only longer: off one foot, legs apart, and down onto the other one
      const to = (this.step < 0.5 ? 0 : 0.5) + mix(0.3, 0.49, clamp((LEAP - air) / (2 * LEAP), 0, 1))
      this.step += (to - this.step) * (1 - Math.exp(-dt * 12))
    } else this.step = (this.step + dt * Math.min(2.25, speed / Math.max(way, 0.3))) % 1
  }
  /** Knees that give: how many centimetres the hips come down after a fall, less than nothing for legs drawn up in the air. */
  private crouch(dt: number, air: number | false) {
    const l = this.land
    if (air !== false) {
      l.fall = Math.max(0, -air)
      l.t = 0
      return (l.deep += (-11 * (1 - 0.75 * Math.min(1, this.w.g[2])) - l.deep) * (1 - Math.exp(-dt * 9)))
    }
    if (l.fall > 1.5) {
      l.hard = Math.min(1.7, l.fall / LEAP)
      l.fall = 0
    }
    l.t += dt
    const to = 9 * l.hard * (l.t / 0.09) * Math.exp(1 - l.t / 0.09)
    if (l.t > 0.7) l.hard = 0
    return (l.deep += (to - l.deep) * (1 - Math.exp(-dt * 40)))
  }
  /** What the clips do not know: leaning into curves, into a start and against braking, a calm head, loose fists. */
  private poise(dt: number, speed: number, air: number | false) {
    const rig = this.rig,
      l = this.last,
      yaw = this.root.rotation.y,
      ease = 1 - Math.exp(-dt * 7)
    if (dt > 0) {
      const turn = ((yaw - l.yaw + Math.PI * 3) % (2 * Math.PI)) - Math.PI
      l.push += ((air !== false ? 0 : clamp((speed - l.speed) / dt, -30, 30)) - l.push) * ease
      l.turn += (clamp(turn / dt, -4, 4) - l.turn) * ease
    }
    l.speed = speed
    l.yaw = yaw
    const lean = clamp(l.push * 0.008, -0.1, 0.11) + Math.max(0, this.land.deep) * 0.02,
      // the whole body, feet included: ahead of them when it pushes off, behind them when it brakes
      over = clamp(l.push * 0.011, -0.2, 0.12),
      // as steep as the curve asks for, up to a point
      tilt = clamp((l.turn * speed) / 9.81, -1, 1) * 0.2,
      fast = clamp((speed - 1) / 5, 0, 1)
    this.model.rotation.set(over, 0, -tilt)
    this.model.position.set(0, 0, 0)
    rig.solve()
    for (const n of ['Spine', 'Spine1', 'Spine2']) (rig.twist(rig.id(n), q1.setFromAxisAngle(X, lean / 3)), rig.solve(rig.id(n)))
    // eyes ahead: most of what the trunk does stops at the neck
    const neck = rig.id('Neck'),
      head = rig.id('Head'),
      calm = 0.35 + 0.4 * fast,
      look = q2.setFromAxisAngle(Y, clamp(l.turn * 0.12, -0.35, 0.35)).multiply(q3.setFromAxisAngle(Z, tilt * 0.7)).multiply(q1.setFromAxisAngle(X, 0.03)) // prettier-ignore
    const now = rig.turned(head, new THREE.Quaternion()),
      to = now.clone().slerp(look, calm)
    rig.face(neck, rig.turned(neck, new THREE.Quaternion()).slerp(to, 0.4 * calm))
    rig.solve(neck)
    rig.face(head, to)
    // elbows: off the body and bent in a hop
    this.arms += ((air !== false ? 1 - this.w.g[2] : 0) - this.arms) * (1 - Math.exp(-dt * 10))
    // whoever stops lets the arms fall to the ribs, or half a runner's swing would hold a hand out ahead
    this.slack += ((air !== false ? 0 : clamp(-l.push * 0.09, 0, 1) * (1 - fast)) - this.slack) * (1 - Math.exp(-dt * 14))
    for (const h of this.hands) {
      const [, upper, fore] = h.arm
      if (this.slack > 0.02) {
        const down = v1.copy(rig.p[fore]).sub(rig.p[upper])
        rig.twist(upper, q1.setFromAxisAngle(X, Math.max(0, Math.atan2(down.z, -down.y)) * this.slack))
        rig.twist(upper, q1.setFromAxisAngle(Z, h.side * this.slack * 0.08))
        rig.solve(upper)
      }
      if (this.arms > 0.02) {
        rig.twist(upper, q1.setFromAxisAngle(Z, h.side * this.arms * 0.42))
        rig.solve(upper)
        rig.twist(fore, q1.setFromAxisAngle(v1.copy(h.hinge).applyQuaternion(rig.turned(upper, q2)), this.arms * 0.85))
        rig.solve(fore)
      }
      h.curl(rig, 0.3 + 0.38 * fast)
    }
  }
  private lids(dt: number) {
    this.blink -= dt
    if (this.blink < -0.17) this.blink = 1.5 + Math.random() * 4
    const k = this.blink < 0 ? Math.sin((-this.blink / 0.17) * Math.PI) : 0,
      rig = this.rig
    for (const s of ['L', 'R']) {
      const j = rig.id(`${s}EyeBlinkTop`)
      // the lid slides down over the eye; its joint hangs on the head
      if (j >= 0) this.bones[j].position.copy(rig.bones[j].t).add(v1.set(0, -0.85 * k, 0.1 * k).applyQuaternion(q1.copy(rig.rw[rig.bones[j].parent]).invert())) // prettier-ignore
    }
  }
  /** True when a foot touched down since `before`. */
  footfall(before: number) {
    return before < 0.5 !== this.step < 0.5
  }
}

/** Sorts the triangles of a head so that neck and shoulders come first: then face and hair can be left out. */
function behead(mesh: THREE.SkinnedMesh, rig: Rig) {
  const g = mesh.geometry,
    ix = g.index!,
    whole = ix.count,
    chin = rig.rp[rig.id('Head')].y - 3,
    y = g.attributes.position,
    joint = g.attributes.skinIndex,
    neck = (i: number) => y.getY(i) < chin && !/Tail/.test(mesh.skeleton.bones[joint.getX(i)].name),
    low: number[] = [],
    high: number[] = []
  if (g.userData.neck === undefined) {
    for (let k = 0; k < whole; k += 3) {
      const t = [ix.getX(k), ix.getX(k + 1), ix.getX(k + 2)]
      ;(t.every(neck) ? low : high).push(...t)
    }
    ;[...low, ...high].forEach((i, k) => ix.setX(k, i))
    ix.needsUpdate = true
    g.userData.neck = low.length
  }
  return { mesh, whole, neck: g.userData.neck as number }
}
