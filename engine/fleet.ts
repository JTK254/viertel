// Parked cars and bicycles: thousands of them, drawn as instances in three levels of detail.
import * as THREE from 'three'
import { CAR_KINDS, carModel, carOf, CARS, type CarKind } from '../kit/cars.ts'
import { BIKE_KINDS, bikeModel, bikeOf } from '../kit/bikes.ts'
import { clearGlass } from './glass.ts'
import { surfaceGeometry, surfaceMaterial } from './surface.ts'
import type { SkyUniforms } from './sky.ts'
import type { Layers } from './textures.ts'
import type { World } from './world.ts'

/** A car standing somewhere in the city, in scene coordinates. `yaw`: rotation around y; 0 looks south. */
export type Parked = {
  key: string
  kind: CarKind
  paint: string
  plate: number
  x: number
  y: number
  z: number
  yaw: number
  pitch: number
  roll: number
}
type Bike = { x: number; y: number; z: number; yaw: number; model: number; paint: THREE.Color }
export const bearingToYaw = (b: number) => Math.PI - (b * Math.PI) / 180
const colour = new Map<string, THREE.Color>(),
  linear = (c: string) => {
    let v = colour.get(c)
    if (!v) colour.set(c, (v = new THREE.Color(c)))
    return v
  }

/** German plates, drawn once: 32 numbers on one sheet. */
export function plateTexture(): THREE.Texture {
  const c = document.createElement('canvas'),
    W = 256,
    H = 56
  c.width = W * 4
  c.height = H * 8
  const g = c.getContext('2d')!,
    L = 'ABCDEFGHJKLMNPRSTUVWXYZ'
  let s = 7
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 32; i++) {
    const x = (i % 4) * W,
      y = Math.floor(i / 4) * H
    g.fillStyle = '#16181a'
    g.fillRect(x, y, W, H)
    g.fillStyle = '#f3f3ef'
    g.beginPath()
    g.roundRect(x + 2, y + 2, W - 4, H - 4, 7)
    g.fill()
    g.fillStyle = '#1c4fa1'
    g.beginPath()
    g.roundRect(x + 2, y + 2, 25, H - 4, [7, 0, 0, 7])
    g.fill()
    g.fillStyle = '#fff'
    g.font = '700 15px Archivo, Arial, sans-serif'
    g.fillText('D', x + 8, y + H - 10)
    g.fillStyle = '#ffd94a'
    for (let k = 0; k < 10; k++) g.fillRect(x + 13.6 + Math.sin(k * 0.628) * 7, y + 16 + Math.cos(k * 0.628) * 7, 1.8, 1.8)
    const t = i < 26 ? 'MS' : ['ST', 'COE', 'WAF', 'BOR', 'OS', 'DO'][i - 26],
      n = `${L[Math.floor(r() * 23)]}${r() < 0.8 ? L[Math.floor(r() * 23)] : ''} ${Math.floor(10 + r() * (t.length > 2 ? 89 : 989))}`
    g.fillStyle = '#131415'
    g.font = `700 ${t.length > 2 ? 35 : 39}px "Archivo Narrow", "Arial Narrow", Arial, sans-serif`
    g.textBaseline = 'middle'
    g.fillText(t, x + 35, y + H / 2 + 2)
    const w = g.measureText(t).width
    g.fillStyle = '#9db0a6'
    g.beginPath()
    g.arc(x + 45 + w, y + 18, 6, 0, 7)
    g.arc(x + 45 + w, y + 38, 6, 0, 7)
    g.fill()
    g.fillStyle = '#131415'
    g.fillText(n, x + 58 + w, y + H / 2 + 2, W - 68 - w)
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}
export const plateUv = (i: number): [number, number, number, number] => [(i % 4) / 4, 1 - (Math.floor(i / 4) + 1) / 8, 0.25, 0.125]

type Lod = { mesh: THREE.InstancedMesh; paint: THREE.InstancedBufferAttribute; glass?: THREE.InstancedMesh; n: number; cap: number }
export class Fleet {
  group = new THREE.Group()
  cars: Parked[] = []
  private bikes: Bike[] = []
  private carLods: Lod[][] = []
  private bikeLods: Lod[][] = []
  private plates!: THREE.InstancedMesh
  private plateRect!: THREE.InstancedBufferAttribute
  /** Cars someone has driven away; they come back where they were left. */ gone = new Set<string>()
  moved = new Map<string, Parked>()
  private world: World
  private dirty = true
  private at = new THREE.Vector3(1e9)
  private grid = new Map<number, Parked[]>()
  carMat!: THREE.Material
  carGlass!: THREE.Material
  plateMat!: THREE.MeshStandardMaterial
  dist = { near: 34, mid: 130, far: 480, bikeNear: 13, bikeMid: 48, bikeFar: 130 }
  constructor(world: World) {
    this.world = world
    world.onChange.add(() => {
      this.dirty = true
    })
  }
  load(layers: Layers, sky: SkyUniforms, scale: number) {
    this.carMat = surfaceMaterial(layers, { paintable: true }, sky)
    this.carGlass = clearGlass(sky, 0.42)
    ;(this.carGlass as THREE.MeshStandardMaterial).side = THREE.FrontSide
    for (const k in this.dist) (this.dist as any)[k] *= 0.6 + 0.4 * scale
    const lod = (geo: THREE.BufferGeometry, cap: number, glass?: THREE.BufferGeometry): Lod => {
      const paint = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3)
      geo.setAttribute('ipaint', paint)
      const mk = (g: THREE.BufferGeometry, m: THREE.Material, cast: boolean) => {
        const q = new THREE.InstancedMesh(g, m, cap)
        q.count = 0
        q.frustumCulled = false
        q.castShadow = cast
        q.receiveShadow = true
        this.group.add(q)
        return q
      }
      const o: Lod = { mesh: mk(geo, this.carMat, true), paint, n: 0, cap }
      if (glass) {
        o.glass = mk(glass, this.carGlass, true)
        o.glass.renderOrder = 3
      }
      return o
    }
    this.carLods = CAR_KINDS.map(k =>
      [2, 1, 0].map(d => {
        const c = carModel(k, d as 0 | 1 | 2)
        return lod(surfaceGeometry(c.body.pack()), d === 2 ? 40 : d ? 260 : 700, d === 2 ? surfaceGeometry(c.glass.pack()) : undefined)
      }),
    )
    this.bikeLods = BIKE_KINDS.flatMap(k =>
      [false, true].map(b =>
        [2, 1, 0].map(d => lod(surfaceGeometry(bikeModel(k, d as 0 | 1 | 2, b).pack()), d === 2 ? 60 : d ? 300 : 900)),
      ),
    )
    const quad = new THREE.PlaneGeometry(0.52, 0.114)
    this.plateRect = new THREE.InstancedBufferAttribute(new Float32Array(500 * 4), 4)
    quad.setAttribute('rect', this.plateRect)
    const mat = (this.plateMat = new THREE.MeshStandardMaterial({ map: plateTexture(), roughness: 0.45 }))
    mat.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 rect;')
        .replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = rect.xy + uv * rect.zw;')
    }
    this.plates = new THREE.InstancedMesh(quad, mat, 500)
    this.plates.count = 0
    this.plates.frustumCulled = false
    this.plates.receiveShadow = true
    this.group.add(this.plates)
  }
  private collect() {
    this.cars = []
    this.bikes = []
    this.grid.clear()
    for (const b of this.world.blocks.values()) {
      const s = b.near ?? b.far
      if (!s) continue
      const p = this.world.pos(b.e, b.n),
        c = s.inst.cars,
        k = s.inst.bikes
      for (let i = 0; i < c.length; i += 5) {
        const key = `${b.id}/${i / 5}`
        if (this.gone.has(key)) continue
        const o = carOf(c[i + 4])
        this.cars.push({ key, ...o, x: p.x + c[i], y: c[i + 2], z: p.z - c[i + 1], yaw: bearingToYaw(c[i + 3]), pitch: 0, roll: 0 })
      }
      for (let i = 0; i < k.length; i += 5) {
        const o = bikeOf(k[i + 4])
        this.bikes.push({
          x: p.x + k[i],
          y: k[i + 2],
          z: p.z - k[i + 1],
          yaw: bearingToYaw(k[i + 3]),
          model: BIKE_KINDS.indexOf(o.kind) * 2 + (o.basket ? 1 : 0),
          paint: linear(o.paint),
        })
      }
    }
    this.cars.push(...this.moved.values())
    for (const c of this.cars) {
      const k = Math.floor(c.x / 16) * 4096 + Math.floor(c.z / 16),
        l = this.grid.get(k)
      l ? l.push(c) : this.grid.set(k, [c])
    }
  }
  /** Cars whose middle is within `r` metres. */
  around(x: number, z: number, r: number): Parked[] {
    const o: Parked[] = []
    for (let i = Math.floor((x - r) / 16); i <= Math.floor((x + r) / 16); i++)
      for (let j = Math.floor((z - r) / 16); j <= Math.floor((z + r) / 16); j++)
        for (const c of this.grid.get(i * 4096 + j) ?? []) if ((c.x - x) ** 2 + (c.z - z) ** 2 < r * r) o.push(c)
    return o
  }
  take(c: Parked) {
    this.gone.add(c.key)
    this.moved.delete(c.key)
    this.touch()
  }
  leave(c: Parked) {
    this.gone.add(c.key)
    this.moved.set(c.key, c)
    this.touch()
  }
  touch() {
    this.dirty = true
  }
  update(eye: THREE.Vector3) {
    if (!this.plates || (!this.dirty && this.at.distanceToSquared(eye) < 6)) return
    if (this.dirty) {
      this.collect()
      this.dirty = false
    }
    this.at.copy(eye)
    const all = [...this.carLods.flat(), ...this.bikeLods.flat()]
    for (const l of all) l.n = 0
    const M = new THREE.Matrix4(),
      Q = new THREE.Quaternion(),
      E = new THREE.Euler(0, 0, 0, 'YXZ'),
      P = new THREE.Vector3(),
      one = new THREE.Vector3(1, 1, 1),
      T = new THREE.Matrix4(),
      R = new THREE.Matrix4(),
      D = this.dist
    let pl = 0
    const put = (l: Lod, col: THREE.Color) => {
      if (l.n >= l.cap) return false
      l.mesh.setMatrixAt(l.n, M)
      l.glass?.setMatrixAt(l.n, M)
      l.paint.setXYZ(l.n, col.r, col.g, col.b)
      l.n++
      return true
    }
    for (const c of this.cars) {
      const d = Math.hypot(c.x - eye.x, c.z - eye.z)
      if (d > D.far) continue
      const set = this.carLods[CAR_KINDS.indexOf(c.kind)]
      M.compose(P.set(c.x, c.y, c.z), Q.setFromEuler(E.set(c.pitch, c.yaw, c.roll)), one)
      const col = linear(c.paint)
      ;(d < D.near && put(set[0], col)) || (d < D.mid && put(set[1], col)) || put(set[2], col)
      if (d < 60 && pl < 498) {
        const pp = platesOf(c.kind)
        for (let i = 0; i < 2; i++) {
          const q = pp[i]
          R.makeRotationY(i ? Math.PI : 0)
          T.makeTranslation(q[0], q[2], -q[1]).multiply(R).premultiply(M)
          this.plates.setMatrixAt(pl, T)
          this.plateRect.setXYZW(pl, ...plateUv(c.plate))
          pl++
        }
      }
    }
    for (const b of this.bikes) {
      const d = Math.hypot(b.x - eye.x, b.z - eye.z)
      if (d > D.bikeFar) continue
      const set = this.bikeLods[b.model]
      M.compose(P.set(b.x, b.y, b.z), Q.setFromEuler(E.set(0, b.yaw, 0.06)), one)
      ;(d < D.bikeNear && put(set[0], b.paint)) || (d < D.bikeMid && put(set[1], b.paint)) || put(set[2], b.paint)
    }
    for (const l of all)
      for (const m of [l.mesh, l.glass])
        if (m) {
          m.count = l.n
          m.visible = l.n > 0
          m.instanceMatrix.clearUpdateRanges()
          m.instanceMatrix.addUpdateRange(0, l.n * 16)
          m.instanceMatrix.needsUpdate = true
          if (m === l.mesh) {
            l.paint.clearUpdateRanges()
            l.paint.addUpdateRange(0, l.n * 3)
            l.paint.needsUpdate = true
          }
        }
    this.plates.count = pl
    this.plates.instanceMatrix.needsUpdate = true
    this.plateRect.needsUpdate = true
  }
}
const plateCache = new Map<CarKind, ReturnType<typeof carModel>['plates']>()
export const platesOf = (k: CarKind) => {
  let p = plateCache.get(k)
  if (!p) plateCache.set(k, (p = carModel(k, 0, false).plates))
  return p
}
export const sizeOf = (k: CarKind) => CARS[k]
