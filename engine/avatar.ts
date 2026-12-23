// The people: Microsoft Rocketbox characters (MIT) with their own motion clips, blended by speed.
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'

export type Who = 'man' | 'woman'
const FILES: Record<Who, string> = { man: 'm014', woman: 'f017' }
/** Metres covered by one cycle of each clip, so feet do not slide. */
type Gait = { action: THREE.AnimationAction; speed: number }
type Source = { scene: THREE.Group; clips: Map<string, { clip: THREE.AnimationClip; stride: number }> }
const cache = new Map<string, Promise<Source>>()

async function source(base: string, who: Who): Promise<Source> {
  const key = base + who
  let p = cache.get(key)
  if (p) return p
  p = (async () => {
    const tl = new THREE.TextureLoader(),
      f = FILES[who],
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
    const mats: Record<string, THREE.Material> = {
      body: new THREE.MeshStandardMaterial({ map: body, normalMap: bodyN, roughness: 0.82 }),
      head: new THREE.MeshStandardMaterial({ map: head, normalMap: headN, roughness: 0.62 }),
      opacity: new THREE.MeshStandardMaterial({ map: hair, roughness: 0.7, alphaTest: 0.45, side: THREE.DoubleSide }),
    }
    g.scene.traverse(o => {
      const m = o as THREE.SkinnedMesh
      if (m.isMesh) {
        const n = (m.material as THREE.Material).name.split('_').pop()!
        m.material = mats[n] ?? mats.body
        m.castShadow = m.receiveShadow = true
        m.frustumCulled = false
      }
    })
    const clips: Source['clips'] = new Map()
    for (const c of g.animations) {
      // run on the spot: take the forward travel out of the hips, remember it as the stride
      let stride = 0
      for (const t of c.tracks)
        if (/^Bip01\.position$/.test(t.name)) {
          const v = t.values,
            n = t.times.length
          stride = (v[(n - 1) * 3 + 2] - v[2]) / 100
          for (let i = 0; i < n; i++) {
            v[i * 3 + 2] -= v[2] * 0 + stride * 100 * (t.times[i] / t.times[n - 1])
          }
        }
      clips.set(c.name, { clip: c, stride })
    }
    return { scene: g.scene, clips }
  })()
  cache.set(key, p)
  return p
}

export class Avatar {
  root = new THREE.Group()
  private mixer!: THREE.AnimationMixer
  private idle!: THREE.AnimationAction
  private gaits: Gait[] = []
  private sit?: THREE.AnimationAction
  private w = { idle: 1, sit: 0, g: [0, 0, 0] }
  bones: Record<string, THREE.Bone> = {}
  private phase = 0
  height = 1.8
  /** `cloth` recolours the clothes, so a crowd does not look cloned. */
  async load(base: string, who: Who, cloth?: string) {
    const s = await source(base, who),
      model = clone(s.scene) as THREE.Group
    model.scale.setScalar(0.01)
    this.root.add(model)
    this.mixer = new THREE.AnimationMixer(model)
    model.traverse(o => {
      if ((o as THREE.Bone).isBone) this.bones[o.name] = o as THREE.Bone
      const m = o as THREE.Mesh
      if (cloth && m.isMesh && /body/.test((m.material as any).map?.image?.src ?? '')) {
        m.material = (m.material as THREE.MeshStandardMaterial).clone()
        ;(m.material as THREE.MeshStandardMaterial).color.set(cloth)
      }
    })
    const act = (n: string) => {
      const c = s.clips.get(n)
      if (!c) return undefined
      const a = this.mixer.clipAction(c.clip)
      a.play()
      a.setEffectiveWeight(0)
      return { a, stride: c.stride, dur: c.clip.duration }
    }
    this.idle = act('idle')!.a
    this.sit = act('sit')?.a
    for (const n of ['walk', 'run', 'sprint']) {
      const g = act(n)
      if (g) this.gaits.push({ action: g.a, speed: g.stride / g.dur })
    }
    this.idle.setEffectiveWeight(1)
    this.mixer.update(Math.random() * 2)
    return this
  }
  /** `speed` in m/s; `air`: jumping or falling; `seated`: behind the wheel. */
  update(dt: number, speed: number, air = false, seated = false) {
    if (!this.mixer) return
    const G = this.gaits,
      want = { idle: 0, sit: seated ? 1 : 0, g: G.map(() => 0) }
    if (!seated) {
      if (speed < 0.15) want.idle = 1
      else if (speed < G[0].speed) {
        const k = Math.min(1, speed / (G[0].speed * 0.55))
        want.g[0] = k
        want.idle = 1 - k
      } else {
        let i = 0
        while (i + 1 < G.length - 1 && speed > G[i + 1].speed) i++
        if (G.length < 2) want.g[0] = 1
        else {
          const k = Math.min(1, Math.max(0, (speed - G[i].speed) / (G[i + 1].speed - G[i].speed)))
          want.g[i] = 1 - k
          want.g[i + 1] = k
        }
      }
    }
    const f = 1 - Math.exp(-dt * (air ? 5 : 11))
    this.w.idle += (want.idle - this.w.idle) * f
    this.w.sit += (want.sit - this.w.sit) * f
    G.forEach((_, i) => {
      this.w.g[i] += (want.g[i] - this.w.g[i]) * f
    })
    // all gaits share one step cycle, driven by the distance actually covered
    let cyc = 0,
      sum = 0
    G.forEach((g, i) => {
      const d = g.action.getClip().duration
      cyc += this.w.g[i] * (1 / (d * g.speed))
      sum += this.w.g[i]
    })
    if (sum > 0.01) this.phase = (this.phase + (air ? 0.15 : 1) * dt * Math.max(speed, 0.4) * (cyc / sum)) % 1
    G.forEach((g, i) => {
      g.action.setEffectiveWeight(this.w.g[i])
      g.action.time = this.phase * g.action.getClip().duration
      g.action.setEffectiveTimeScale(0)
    })
    this.idle.setEffectiveWeight(this.w.idle)
    this.sit?.setEffectiveWeight(this.w.sit)
    this.mixer.update(dt)
  }
  /** True when a foot touches down during this step. */
  footfall(before: number) {
    return before < 0.5 !== this.phase < 0.5
  }
  get step() {
    return this.phase
  }
}
