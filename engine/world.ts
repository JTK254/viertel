// Keeps the blocks around the player loaded: simple shells far out, full detail close by.
import * as THREE from 'three'
import { MeshBVH } from 'three-mesh-bvh'
import type { Instances } from '../kit/block.ts'
import type { Columns } from '../kit/columns.ts'
import { MAP_CELLS, SURFACE_CODE } from '../kit/ground.ts'
import type { Level } from '../site/levels.ts'
import type { Done } from './worker.ts'
import { surfaceGeometry } from './surface.ts'
import { stainGeometry } from './wear.ts'
import { windowGeometry } from './glass.ts'

export type Materials = {
  solid: THREE.Material
  over: THREE.Material
  stains: THREE.Material
  panes: THREE.Material
  clear: THREE.Material
  water: THREE.Material
  sign: (map: THREE.Texture) => THREE.Material
}
/** ?bare in the address: every block as the survey alone gives it, without anyone's work. */
const BARE = new URLSearchParams(location.search).has('bare')
export type CityIndex = {
  id: string
  name: string
  seed: [number, number]
  spawn: { at: [number, number]; bearing: number }
  /** Square kilometres with a map picture. */ tiles: string[]
  /** Neighbouring unbuilt squares, named for their largest district. */ surveys?: Record<string, string>
  blocks: Record<string, { stage: string; level: Level; title?: string; by?: string[]; agents?: string[] }>
}
type Shell = { group: THREE.Group; inst: Instances; dispose: () => void }
export type Block = {
  id: string
  e: number
  n: number
  far?: Shell
  near?: Shell
  busy: '' | 'far' | 'near'
  /** After a failure: the moment from which it may be tried again. */ later?: number
  bvh?: MeshBVH
  /** Reach of its solid parts in scene coordinates; houses lean over block borders. */ reach?: THREE.Box3
  surface?: Uint8Array
  lawns?: number[]
  heights?: Float32Array
  roads?: Done['roads']
  places?: Done['places']
  /** What light meets in it, for engine/light.ts; null if the block could not be loaded. */ columns?: Columns | null
  trees?: Float32Array
  meta: CityIndex['blocks'][string]
}

export class World {
  root = new THREE.Group()
  blocks = new Map<string, Block>()
  onChange = new Set<() => void>()
  errors: string[] = []
  /** The ground under the player's feet is still being built: everything else can wait. */ hurry = false
  private pool: { w: Worker; load: number }[] = []
  near = 230
  far = 1100
  index: CityIndex
  origin: [number, number]
  private mats: Materials
  private url: (id: string) => string
  constructor(
    index: CityIndex,
    origin: [number, number],
    mats: Materials,
    url: (id: string) => string,
    workers = Math.max(2, Math.min(5, (navigator.hardwareConcurrency || 4) - 3)),
  ) {
    this.index = index
    this.origin = origin
    this.mats = mats
    this.url = url
    for (const id in index.blocks) {
      const m = /^(\d+)_(\d+)_([a-d])([1-4])$/.exec(id)!
      this.blocks.set(id, {
        id,
        e: +m[1] * 1000 + 'abcd'.indexOf(m[3]) * 250,
        n: +m[2] * 1000 + (+m[4] - 1) * 250,
        busy: '',
        meta: index.blocks[id],
      })
    }
    for (let i = 0; i < workers; i++) {
      const slot = { w: new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' }), load: 0 }
      slot.w.onmessage = e => {
        slot.load--
        this.done(e.data)
      }
      this.pool.push(slot)
    }
  }
  /** Scene position of a map coordinate. */
  pos(e: number, n: number, z = 0) {
    return new THREE.Vector3(e - this.origin[0], z, -(n - this.origin[1]))
  }
  map(p: THREE.Vector3): [number, number] {
    return [p.x + this.origin[0], this.origin[1] - p.z]
  }
  blockAt(e: number, n: number) {
    const te = Math.floor(e / 1000),
      tn = Math.floor(n / 1000)
    return this.blocks.get(`${te}_${tn}_${'abcd'[Math.floor((e - te * 1000) / 250)]}${Math.floor((n - tn * 1000) / 250) + 1}`)
  }
  surfaceAt(e: number, n: number): number {
    return this.groundAt(e, n) & 15
  }
  /** What carries somebody whose feet or wheels are at height `z`. Above the ground that is a bridge or stairs, hard as asphalt, whatever lies below.
   *  Water is level, so a hand above it is dry; land is drawn in flat triangles and may lie a little above its height here. */
  surfaceUnder(e: number, n: number, z: number): number {
    const h = this.heightAt(e, n),
      s = this.surfaceAt(e, n)
    return h !== null && z > h + (s === SURFACE_CODE.water ? 0.15 : 0.5) ? SURFACE_CODE.asphalt : s
  }
  /** The colour a recipe gives to the lawn here, 0xrrggbb, or 0 if it has the usual one. */
  lawnAt(e: number, n: number): number {
    return this.blockAt(e, n)?.lawns?.[(this.groundAt(e, n) >> 4) - 1] ?? 0
  }
  private groundAt(e: number, n: number): number {
    const b = this.blockAt(e, n)
    if (!b?.surface?.length) return 0
    const k = MAP_CELLS / 250
    return b.surface[Math.min(MAP_CELLS - 1, Math.floor((n - b.n) * k)) * MAP_CELLS + Math.min(MAP_CELLS - 1, Math.floor((e - b.e) * k))]
  }
  /** Ground height at a map position; null while that block is still loading. */
  heightAt(e: number, n: number): number | null {
    const b = this.blockAt(e, n),
      h = b?.heights
    if (!h) return null
    const x = Math.min(249.999, e - b.e),
      y = Math.min(249.999, n - b.n),
      i = Math.floor(x),
      j = Math.floor(y),
      u = x - i,
      v = y - j,
      k = j * 251 + i
    return (h[k] * (1 - u) + h[k + 1] * u) * (1 - v) + (h[k + 251] * (1 - u) + h[k + 252] * u) * v
  }
  /** Blocks that are being built right now. */
  get building(): number {
    return this.pool.reduce((a, s) => a + s.load, 0)
  }
  distance(b: Block, e: number, n: number) {
    return Math.hypot(Math.max(b.e - e, 0, e - b.e - 250), Math.max(b.n - n, 0, n - b.n - 250))
  }
  ready(e: number, n: number, r: number) {
    for (const b of this.blocks.values()) if (this.distance(b, e, n) < r && !b.near) return false
    return true
  }
  /** Call a few times a second with the viewer's map position. */
  stream(e: number, n: number) {
    const want: { b: Block; fine: boolean; k: number }[] = []
    this.hurry = false
    for (const b of this.blocks.values()) {
      const d = this.distance(b, e, n)
      if (d > this.near + 90 && b.near) {
        b.near.dispose()
        b.near = undefined
        b.bvh = undefined
        b.surface = b.heights = undefined
        if (b.far) b.far.group.visible = true
        this.changed()
      }
      if (d > this.far + 150 && (b.far || b.columns)) {
        b.far?.dispose()
        b.far = undefined
        b.columns = b.trees = undefined
        this.changed()
      }
      if (d < 60 && !b.near && b.columns !== null) this.hurry = true // a block that failed is not worth waiting for
      if (b.busy || performance.now() < (b.later ?? 0)) continue
      if (d < this.near && !b.near) want.push({ b, fine: true, k: d < 60 ? d : d + 200 })
      else if (d < this.far && !b.far && !b.near) want.push({ b, fine: false, k: d + 150 })
    }
    want.sort((a, c) => a.k - c.k)
    for (const { b, fine } of want) {
      const s = this.pool.reduce((a, c) => (c.load < a.load ? c : a))
      if (s.load >= 2) break
      s.load++
      b.busy = fine ? 'near' : 'far'
      s.w.postMessage({ id: b.id, url: this.url(b.id), fine, bare: BARE })
    }
  }
  private changed() {
    this.onChange.forEach(f => f())
  }
  private done(r: Done & { error?: string }) {
    const b = this.blocks.get(r.id)!
    b.busy = ''
    if (r.error) {
      this.errors.push(`${r.id}: ${r.error}`)
      b.columns ??= null
      b.later = performance.now() + 10000
      console.error('block', r.id, r.error)
      return
    }
    const g = new THREE.Group(),
      o = r.block,
      free: (() => void)[] = []
    g.position.copy(this.pos(b.e, b.n))
    g.matrixAutoUpdate = false
    g.updateMatrix()
    const add = (geo: THREE.BufferGeometry, mat: THREE.Material, cast: boolean, receive = true, order = 0) => {
      if (!geo.index!.count) return geo.dispose()
      const m = new THREE.Mesh(geo, mat)
      m.castShadow = cast
      m.receiveShadow = receive
      m.renderOrder = order
      m.matrixAutoUpdate = false
      geo.computeBoundingSphere()
      g.add(m)
      free.push(() => geo.dispose())
      return m
    }
    add(surfaceGeometry(o.solid), this.mats.solid, true)
    add(surfaceGeometry(o.over), this.mats.over, false)
    add(stainGeometry(o.stains), this.mats.stains, false, false, 1)
    add(windowGeometry(o.panes), this.mats.panes, true)
    add(surfaceGeometry(o.water), this.mats.water, false, true, 1)
    add(surfaceGeometry(o.clear), this.mats.clear, false, false, 2)
    if (r.signs) {
      const t = new THREE.Texture(r.signs.image)
      t.flipY = false
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = 8
      t.generateMipmaps = true
      t.minFilter = THREE.LinearMipmapLinearFilter
      t.needsUpdate = true
      const q = new THREE.BufferGeometry()
      q.setAttribute('position', new THREE.BufferAttribute(r.signs.pos, 3))
      q.setAttribute('normal', new THREE.BufferAttribute(r.signs.nor, 3))
      q.setAttribute('uv', new THREE.BufferAttribute(r.signs.uv, 2))
      q.setIndex(new THREE.BufferAttribute(r.signs.idx, 1))
      const mat = this.mats.sign(t)
      add(q, mat, false)
      free.push(() => {
        t.dispose()
        mat.dispose()
        r.signs!.image.close()
      })
    }
    this.root.add(g)
    g.updateMatrixWorld(true)
    const shell: Shell = {
      group: g,
      inst: o.inst,
      dispose: () => {
        this.root.remove(g)
        free.forEach(f => f())
      },
    }
    b.roads = r.roads
    b.places = r.places
    if (r.fine || !b.columns) {
      b.columns = o.columns
      b.trees = Float32Array.from(o.inst.trees)
    }
    if (r.fine) {
      b.near?.dispose()
      b.near = shell
      if (b.far) b.far.group.visible = false
      b.surface = o.surface
      b.lawns = o.lawns
      b.heights = o.heights
      const cg = new THREE.BufferGeometry()
      cg.setAttribute('position', new THREE.BufferAttribute(o.collider!.pos, 3))
      b.bvh = MeshBVH.deserialize(r.bvh, cg)
      b.reach = b.bvh.getBoundingBox(new THREE.Box3()).translate(this.pos(b.e, b.n))
    } else {
      b.far?.dispose()
      b.far = shell
      shell.group.visible = !b.near
    }
    this.changed()
  }
}
