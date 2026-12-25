// Parked cars and bicycles: thousands of them, drawn as instances. How finely one is modelled depends on how close it stands.
import * as THREE from 'three'
import type { Instances } from '../kit/block.ts'
import { CAR_KINDS, carOf, CARS, type CarKind, type CarShape } from '../kit/cars.ts'
import { BIKE_KINDS, bikeModel, bikeOf, type BikeKind } from '../kit/bikes.ts'
import type { CarPack, CarPart } from '../kit/carpack.ts'
import { buildCars } from './carbuild.ts'
import { Contact, CONTACT, type Foot } from './contact.ts'
import { carGlass, paneGeometry } from './glass.ts'
import { Mirror } from './mirror.ts'
import { pixel } from './paint.ts'
import { Physics } from './physics.ts'
import { across, CASCADES, type SkyUniforms } from './sky.ts'
import { surfaceGeometry, surfaceMaterial } from './surface.ts'
import type { Layers } from './textures.ts'
import type { Block, World } from './world.ts'

/** A car standing somewhere in the city, in scene coordinates. `yaw`: rotation around y; 0 looks south. */
export type Parked = {
  key: string
  kind: CarKind
  paint: string
  plate: number
  /** Trim, wheels and kind of paint, see lookOf in kit/cars.ts. */ look: number
  x: number
  y: number
  z: number
  yaw: number
  pitch: number
  roll: number
}
/** A bicycle standing somewhere, in the same way. */
export type ParkedBike = Omit<Parked, 'kind' | 'plate' | 'look'> & { kind: BikeKind; basket: boolean }
/** Lit lamps of the car somebody drives, see `CarModel`. */
export type Lamp = 'brake' | 'reverse' | 'head'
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

/** Level of detail for something `d` metres away, -1 for none. `reach`: how far each level is used, from the coarsest to the finest.
 *  Whatever has a level already keeps it a little longer, so that nothing flips to and fro at a border. */
export function levelAt(d: number, reach: readonly number[], was: number): number {
  let l = -1
  for (let i = 0; i < reach.length; i++) if (d < reach[i] * (i <= was ? 1.1 : 1)) l = i
  return l
}

type Spot = Pick<Parked, 'kind' | 'x' | 'z' | 'yaw'>
/** How far `b` reaches into the sides of `a`, seen along and across `a`. */
function reach(a: Spot, b: Spot): number {
  const [A, B] = [CARS[a.kind], CARS[b.kind]],
    [sin, cos] = [Math.sin(a.yaw), Math.cos(a.yaw)],
    [s, c] = [Math.abs(Math.sin(b.yaw - a.yaw)), Math.abs(Math.cos(b.yaw - a.yaw))],
    // the origin of a car is between its axles, not in its middle
    p = (A.base - A.L) / 2 + A.nose,
    q = (B.base - B.L) / 2 + B.nose,
    x = b.x + Math.sin(b.yaw) * q - a.x - sin * p,
    z = b.z + Math.cos(b.yaw) * q - a.z - cos * p
  return Math.min((A.L + B.L * c + B.W * s) / 2 - Math.abs(x * sin + z * cos), (A.W + B.L * s + B.W * c) / 2 - Math.abs(x * cos - z * sin))
}
/** How far two cars stand in each other, metres; below zero when there is room between them. */
export const overlap = (a: Spot, b: Spot) => Math.min(reach(a, b), reach(b, a))
/** Keys of cars that stand in another one: the survey sees some twice, above all where two blocks meet. Of two the one stays whose block comes
 *  first by name, or which comes first in its block, so it does not matter which block arrives first. */
export function doubles(lots: ReadonlyMap<string, { cars: readonly { car?: Parked }[] }>): Set<string> {
  const REACH = 6, // no two cars farther apart than this can touch
    cell = (x: number, z: number) => x * 8192 + z,
    cells = new Map<number, Parked[]>(),
    out = new Set<string>()
  for (const id of [...lots.keys()].sort())
    for (const { car } of lots.get(id)!.cars) {
      const c = car!,
        [i, j] = [Math.floor(c.x / REACH), Math.floor(c.z / REACH)]
      let free = true
      for (let k = 0; free && k < 9; k++)
        free = !cells
          .get(cell(i - 1 + (k % 3), j - 1 + Math.floor(k / 3)))
          ?.some(o => Math.abs(o.x - c.x) < REACH && Math.abs(o.z - c.z) < REACH && overlap(o, c) > 0.05)
      const l = cells.get(cell(i, j))
      if (!free) out.add(c.key)
      else l ? l.push(c) : cells.set(cell(i, j), [c])
    }
  return out
}

/** A car or bicycle in its place, and what it takes to draw it. */
type Stand = {
  car?: Parked
  bike?: ParkedBike
  /** Which model it is. */ model: number
  colour: THREE.Color
  look: number
  /** Its matrix. */ m: Float32Array
  x: number
  y: number
  z: number
  /** The same place across the sunlight, for the shadow maps. */ u: number
  v: number
  /** Distance to the viewer. */ d: number
  level: number
  /** Stands on its own wheels already, not just at the height the survey gives for its middle. */ firm: boolean
}
/** One model in one level of detail with all its copies in view. */
type Lod = { mesh: THREE.InstancedMesh; glass?: THREE.InstancedMesh; paint: THREE.InstancedBufferAttribute }
/** Cars or bicycles. */
type Herd = {
  all: Stand[]
  /** By model, then by level. A level that is still being built is missing. */ lods: (Lod | undefined)[][]
  /** What has which level, by model and level. */ shown: Stand[][][]
  /** Simple bodies that throw the shadows, by shadow map and model. */ casters: (THREE.InstancedMesh | undefined)[][]
  /** Most copies of one model in each level; what does not fit is drawn one level simpler. */ most: number[]
  reach: () => number[]
}
const herd = (models: number, most: number[], reach: () => number[]): Herd => ({
    all: [],
    lods: Array.from({ length: models }, () => []),
    shown: Array.from({ length: models }, () => most.map(() => [])),
    casters: CASCADES.map(() => []),
    most,
    reach,
  }),
  matrix = new THREE.Matrix4(),
  turn = new THREE.Quaternion(),
  angles = new THREE.Euler(0, 0, 0, 'YXZ'),
  place = new THREE.Vector3(),
  one = new THREE.Vector3(1, 1, 1),
  size = new THREE.Vector2(),
  pose = (m: Float32Array, x: number, y: number, z: number, yaw: number, pitch: number, roll: number) => {
    matrix.compose(place.set(x, y, z), turn.setFromEuler(angles.set(pitch, yaw, roll)), one).toArray(m)
    return m
  },
  /** Only the shape, for shadows. */
  bare = (p: { pos: Float32Array; idx: Uint32Array }) => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(p.pos, 3))
    return g.setIndex(new THREE.BufferAttribute(p.idx, 1))
  },
  /** Both sides count: a car is open below in places, and the sun would shine through. */
  dull = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
  /** What is in view, or would be if the camera turned a little further. */ view = new THREE.Frustum(),
  middle = new THREE.Vector3(),
  /** Hands the first `n` entries over to the graphics card. */
  send = (a: THREE.InstancedBufferAttribute, n: number) => {
    a.clearUpdateRanges()
    a.addUpdateRange(0, n * a.itemSize)
    a.needsUpdate = true
  },
  show = (m: THREE.InstancedMesh, n = m.count) => {
    m.count = n
    m.visible = n > 0
    if (n) send(m.instanceMatrix, n)
  }
/** Body of a car with the light it keeps from itself and the lines on its skin. */
export const bodyGeometry = (p: CarPart) =>
  surfaceGeometry(p.body)
    .setAttribute('shade', new THREE.BufferAttribute(p.shade, 4, true))
    .setAttribute('seam', new THREE.BufferAttribute(p.seam, 4, true))
/** Where a car touches the ground, see `Foot`. */
export const footOf = (k: CarKind): Foot => {
  const S = CARS[k]
  return [S.W / 2 - 0.04, S.base / 2 + S.nose - 0.08, S.base / 2 + S.nose - S.L + 0.06, S.W / 2 - 0.115, S.base / 2, -S.base / 2, 0.1]
}
const FEET = CAR_KINDS.map(footOf),
  /** Most number plates in view. */ PLATES = 1000,
  /** Whether a point in the axes of a car lies inside it. */
  inCar = ({ x, y, z }: THREE.Vector3, { L, W, H, base, nose }: CarShape) =>
    Math.abs(x) < W / 2 && y > 0 && y < H && z < base / 2 + nose && z > base / 2 + nose - L

export class Fleet {
  group = new THREE.Group()
  cars: Parked[] = []
  /** Cars someone has driven away; they come back where they were left. */ gone = new Set<string>()
  moved = new Map<string, Parked>()
  /** The same for bicycles, whose keys look different. */ private left = new Map<string, Stand>()
  /** The ground under the car somebody drives, and how firmly it stands there: see `Contact.put`. */
  driven: { car: THREE.Object3D; model: number; m: Float32Array; press: number } | null = null
  mirror!: Mirror
  carMat!: THREE.Material
  /** `carMat` for the car somebody drives, whose cabin gets lighter for whoever looks out of it. */ ownMat!: THREE.Material
  /** Whether that is the case just now. */ inside = false
  private within = { value: 0 }
  carGlass!: THREE.MeshStandardMaterial
  /** Two more of `carMat` that one can see through: spokes that fade, and the rings that take their place. */ rimMat!: THREE.Material
  ringMat!: THREE.Material
  /** Far brighter than white, so that they glow in the picture. */ lampMat = {
    brake: new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(9, 0.35, 0.12) }),
    reverse: new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(4.5, 4.6, 4.7) }),
    head: new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(5, 5.2, 5.4) }),
  } satisfies Record<Lamp, THREE.Material>
  plateMat!: THREE.MeshStandardMaterial
  dist = { hero: 12, near: 36, mid: 130, far: 480, bikeNear: 13, bikeMid: 48, bikeFar: 130 }
  /** Settles when every kind of car is built. */ ready: Promise<void>
  whole = false
  private world: World
  private phys: Physics
  private dirty = true
  private grid = new Map<number, Parked[]>()
  private packs = new Map<CarKind, CarPack>()
  /** Kinds that cannot be built. Others park in their place. */ private lost = new Set<CarKind>()
  private works!: ReturnType<typeof buildCars>
  private cold: THREE.Mesh[] = []
  private wasDriven = false
  private built!: () => void
  private autos = herd(CAR_KINDS.length, [700, 300, 60, 16], () => [this.dist.far, this.dist.mid, this.dist.near, this.dist.hero])
  private bikes = herd(BIKE_KINDS.length * 2, [900, 300, 60], () => [this.dist.bikeFar, this.dist.bikeMid, this.dist.bikeNear])
  /** Kinds in the order in which their panes are drawn. */ private turns = CAR_KINDS.map((_, i) => i)
  private plates!: THREE.InstancedMesh
  private plateRect!: THREE.InstancedBufferAttribute
  private contact = new Contact(500)
  /** Everything that stands in a block, for as long as the block is there. */
  private lots = new Map<string, { inst: Instances; cars: Stand[]; bikes: Stand[] }>()
  /** Cars that are left out because another one stands there. */ private twice: Set<string> | null = null
  private stands = new WeakMap<Parked, Stand>()
  /** Cars that were hit and are still sliding. */ private sliding = new Set<Parked>()
  /** Cars near by that do not stand on their wheels yet. */ private afloat: Stand[] = []
  /** From where the levels were chosen; from where, which way and with which lens the copies in view were picked. */
  private at = new THREE.Vector3(1e9)
  private eye = new THREE.Vector3(1e9)
  private way = new THREE.Vector3()
  private lens = 0
  private sun: readonly THREE.Vector3[] = []
  constructor(world: World) {
    this.world = world
    this.phys = new Physics(world)
    this.ready = new Promise(done => (this.built = done))
    world.onChange.add(() => {
      this.dirty = true
    })
  }
  load(layers: Layers, sky: SkyUniforms, scale: number) {
    this.mirror = new Mirror(this.world, sky)
    this.sun = across(sky.sunDir.value)
    for (const k in this.dist) (this.dist as any)[k] *= 0.6 + 0.4 * scale
    this.carMat = surfaceMaterial(layers, { paintable: true }, sky)
    this.ownMat = surfaceMaterial(layers, { paintable: true, within: this.within }, sky)
    this.carGlass = carGlass(sky, this.dist.near)
    this.rimMat = surfaceMaterial(layers, { paintable: true, veil: true }, sky)
    this.ringMat = surfaceMaterial(layers, { paintable: true, veil: true }, sky)
    this.ringMat.depthWrite = false
    this.bikes.lods.forEach((lods, n) => {
      for (const d of [0, 1, 2] as const) {
        const p = bikeModel(BIKE_KINDS[n >> 1], d, n % 2 > 0).pack()
        lods.push(this.lod(surfaceGeometry(p), this.bikes.most[d]))
        if (d < 2) this.bikes.casters[1 - d][n] = this.caster(p, 1 - d, 400) // too thin for the widest shadow map
      }
    })
    const quad = new THREE.PlaneGeometry(0.52, 0.114),
      mat = (this.plateMat = new THREE.MeshStandardMaterial({ map: plateTexture(), roughness: 0.45 }))
    this.plateRect = new THREE.InstancedBufferAttribute(new Float32Array(PLATES * 4), 4)
    quad.setAttribute('rect', this.plateRect)
    mat.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 rect;')
        .replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = rect.xy + uv * rect.zw;')
    }
    this.plates = this.copies(quad, mat, PLATES)
    this.contact.mesh.onBeforeRender = (r, _, camera) => {
      pixel.value = 2 / (camera.projectionMatrix.elements[5] * r.getDrawingBufferSize(size).y)
    }
    this.group.add(this.contact.mesh)
    this.works = buildCars((k, p) => this.add(k, p))
  }
  /** Draws a bit of a car as somebody drives it, once and far below the city. So its materials are compiled while the game still loads; when
   *  somebody gets in, that would take a moment. */
  private warm(p: CarPack) {
    const body = (more: Record<string, THREE.BufferAttribute>) => {
        const g = bodyGeometry(p.drive)
        g.setAttribute('ipaint', new THREE.BufferAttribute(new Float32Array(p.drive.shade.length), 4))
        for (const k in more) g.setAttribute(k, more[k])
        return g
      },
      veil = new THREE.InstancedBufferAttribute(new Float32Array(1), 1),
      quad = new THREE.PlaneGeometry()
    quad.setAttribute('rect', new THREE.BufferAttribute(new Float32Array(16), 4))
    this.cold = [
      new THREE.Mesh(body({}), this.carMat),
      new THREE.InstancedMesh(body({ veil }), this.rimMat, 1),
      new THREE.Mesh(surfaceGeometry(p.drive.body), this.lampMat.head),
      ...[() => paneGeometry(p.drive.glass), () => quad].flatMap((g, i) => {
        const mat = i ? this.plateMat : this.carGlass
        return [new THREE.Mesh(g(), mat), new THREE.InstancedMesh(g(), mat, 1)]
      }),
    ]
    for (const m of this.cold) {
      m.geometry.setDrawRange(0, 3)
      m.position.y = -1e3
      m.frustumCulled = false
      m.receiveShadow = m.material !== this.lampMat.head
      m.onAfterRender = () => {
        m.visible = false
      }
      this.group.add(m)
    }
  }
  /** A kind of car is built, or there will never be one. */
  private add(k: CarKind, p?: CarPack) {
    const n = CAR_KINDS.indexOf(k),
      { lods, most, casters } = this.autos
    this.dirty = true
    if (p) {
      if (!this.packs.size) this.warm(p)
      p.levels.forEach((l, d) => {
        const o = (lods[n][d] = this.lod(bodyGeometry(l), most[d]))
        if (!l.glass.idx.length) return
        // one buffer of matrices for body and panes
        o.glass = this.copies(paneGeometry(l.glass), this.carGlass, most[d])
        o.glass.instanceMatrix = o.mesh.instanceMatrix
      })
      CASCADES.forEach((_, i) => (casters[i][n] = this.caster(p.cast[i ? 0 : 1], i, [200, 500, 1200][i])))
      this.packs.set(k, p)
    } else {
      lods[n] = []
      this.lost.add(k)
      this.lots.clear()
      this.twice = null
    }
    if (this.packs.size + this.lost.size < CAR_KINDS.length) return
    this.whole = true
    this.built()
  }
  /** Everything about one kind of car. Builds it on the spot if nobody has yet. */
  pack(k: CarKind): CarPack {
    if (!this.packs.has(k)) this.works.now(k)
    return this.packs.get(k)!
  }
  private copies(geo: THREE.BufferGeometry, mat: THREE.Material, most: number) {
    const m = new THREE.InstancedMesh(geo, mat, most)
    m.count = 0
    m.visible = m.frustumCulled = false
    m.receiveShadow = true
    m.renderOrder = 1 // after the dark patches on the ground, see engine/contact.ts
    this.group.add(m)
    return m
  }
  private lod(geo: THREE.BufferGeometry, most: number): Lod {
    const paint = new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4)
    geo.setAttribute('ipaint', paint)
    return { mesh: this.copies(geo, this.carMat, most), paint }
  }
  private caster(p: { pos: Float32Array; idx: Uint32Array }, map: number, most: number) {
    const m = this.copies(bare(p), dull, most)
    m.castShadow = true
    m.layers.set(1 + map)
    return m
  }
  /** A shadow for a single car that moves about by itself: add it to the car's group. */
  shadowOf(k: CarKind) {
    return this.shadow(this.pack(k).cast[1])
  }
  /** The same for a bicycle. */
  bikeShadow(k: BikeKind, basket: boolean) {
    return this.shadow(bikeModel(k, 1, basket).pack())
  }
  private shadow(p: { pos: Float32Array; idx: Uint32Array }) {
    const m = new THREE.InstancedMesh(bare(p), dull, 1) // instanced like the others, for the sake of one shader less
    m.setMatrixAt(0, matrix.identity())
    m.castShadow = true
    m.layers.disableAll()
    CASCADES.forEach((_, i) => m.layers.enable(1 + i))
    return m
  }
  private stand(model: number, colour: THREE.Color, look: number, x: number, y: number, z: number, m: Float32Array, car?: Parked): Stand {
    const [a, b] = this.sun
    return {
      car,
      model,
      colour,
      look,
      m,
      x,
      y,
      z,
      u: a.x * x + a.y * y + a.z * z,
      v: b.x * x + b.y * y + b.z * z,
      d: 0,
      level: -1,
      firm: false,
    }
  }
  private standOf(c: Parked): Stand {
    let s = this.stands.get(c)
    if (!s) {
      const m = pose(new Float32Array(16), c.x, c.y, c.z, c.yaw, c.pitch, c.roll)
      this.stands.set(c, (s = this.stand(CAR_KINDS.indexOf(c.kind), linear(c.paint), c.look, c.x, c.y, c.z, m, c)))
    }
    return s
  }
  /** Notes the car's new place after it has moved. */
  private follow(s: Stand) {
    const c = s.car!,
      [a, b] = this.sun
    pose(s.m, (s.x = c.x), (s.y = c.y), (s.z = c.z), c.yaw, c.pitch, c.roll)
    s.u = a.dot(place)
    s.v = b.dot(place)
  }
  private bikeStand(b: ParkedBike): Stand {
    const m = pose(new Float32Array(16), b.x, b.y, b.z, b.yaw, b.pitch, b.roll),
      model = BIKE_KINDS.indexOf(b.kind) * 2 + (b.basket ? 1 : 0)
    return { ...this.stand(model, linear(b.paint), 0, b.x, b.y, b.z, m), bike: b }
  }
  private lot(b: Block, inst: Instances) {
    const { x, z } = this.world.pos(b.e, b.n),
      was = this.lots.get(b.id)?.cars,
      cars: Stand[] = [],
      bikes: Stand[] = []
    for (let i = 0; i < inst.cars.length; i += 5) {
      const [e, n, h, turned, seed] = inst.cars.slice(i, i + 5),
        own = carOf(seed),
        kind = this.lost.has(own.kind) ? (CAR_KINDS.find(k => !this.lost.has(k)) ?? own.kind) : own.kind,
        c = { key: `${b.id}/${i / 5}`, ...own, kind, x: x + e, y: h, z: z - n, yaw: bearingToYaw(turned), pitch: 0, roll: 0 },
        old = was?.[i / 5]
      if (old?.firm) Object.assign(c, { y: old.car!.y, pitch: old.car!.pitch, roll: old.car!.roll })
      const s = this.standOf(c)
      if (old) [s.level, s.firm] = [old.level, old.firm]
      cars.push(s)
    }
    for (let i = 0; i < inst.bikes.length; i += 5) {
      const [e, n, h, turned, seed] = inst.bikes.slice(i, i + 5),
        at = { x: x + e, y: h, z: z - n, yaw: bearingToYaw(turned), pitch: 0, roll: 0.06 }
      bikes.push(this.bikeStand({ key: `${b.id}/bike${i / 5}`, ...bikeOf(seed), ...at }))
    }
    const l = { inst, cars, bikes }
    this.lots.set(b.id, l)
    // the near and the far form of a block have the same cars
    if (was?.length !== cars.length) this.twice = null
    return l
  }
  private collect() {
    this.autos.all = []
    this.bikes.all = []
    this.grid.clear()
    for (const b of this.world.blocks.values()) {
      const inst = (b.near ?? b.far)?.inst
      if (!inst) {
        if (this.lots.delete(b.id)) this.twice = null
      } else if (this.lots.get(b.id)?.inst !== inst) this.lot(b, inst)
    }
    // Whether somebody has driven one of them away makes no difference, or the other one would appear out of nowhere.
    this.twice ??= doubles(this.lots)
    for (const l of this.lots.values()) {
      for (const s of l.cars)
        if (!this.gone.has(s.car!.key) && !this.lost.has(s.car!.kind) && !this.twice.has(s.car!.key)) this.autos.all.push(s)
      for (const s of l.bikes) if (!this.gone.has(s.bike!.key)) this.bikes.all.push(s)
    }
    this.bikes.all.push(...this.left.values())
    for (const c of this.moved.values()) {
      const s = this.standOf(c)
      s.firm = true
      this.autos.all.push(s)
    }
    this.cars = this.autos.all.map(s => s.car!)
    for (const c of this.cars) {
      const k = Math.floor(c.x / 16) * 4096 + Math.floor(c.z / 16),
        l = this.grid.get(k)
      l ? l.push(c) : this.grid.set(k, [c])
    }
    for (const c of this.sliding) this.autos.all.push(this.standOf(c))
  }
  /** Cars whose middle is within `r` metres. */
  around(x: number, z: number, r: number): Parked[] {
    const o: Parked[] = []
    for (let i = Math.floor((x - r) / 16); i <= Math.floor((x + r) / 16); i++)
      for (let j = Math.floor((z - r) / 16); j <= Math.floor((z + r) / 16); j++)
        this.grid.get(i * 4096 + j)?.forEach(c => (c.x - x) ** 2 + (c.z - z) ** 2 < r * r && o.push(c))
    return o
  }
  /** Bicycles whose middle is within `r` metres. */
  bikesAround(x: number, z: number, r: number): ParkedBike[] {
    const o: ParkedBike[] = []
    for (const s of this.bikes.all) if (Math.abs(s.x - x) < r && Math.abs(s.z - z) < r) o.push(s.bike!)
    return o
  }
  /** Somebody rides this bicycle away. */
  takeBike(b: ParkedBike) {
    this.gone.add(b.key)
    this.left.delete(b.key)
    this.touch()
  }
  /** This bicycle stays where it is now. */
  leaveBike(b: ParkedBike) {
    this.gone.add(b.key)
    this.left.set(b.key, this.bikeStand(b))
    this.touch()
  }
  /** Somebody drives this car away. */
  take(c: Parked) {
    this.gone.add(c.key)
    this.moved.delete(c.key)
    this.touch()
  }
  /** This car stays where it is now. */
  leave(c: Parked) {
    this.gone.add(c.key)
    this.sliding.delete(c)
    this.moved.set(c.key, c)
    this.touch()
  }
  /** This car was hit. Until it is left somewhere it is drawn wherever it is, and `around` does not find it. */
  slide(c: Parked) {
    this.take(c)
    this.sliding.add(c)
  }
  touch() {
    this.dirty = true
  }
  /** Every frame. With the camera, only what is in its view gets drawn. */
  update(eye: THREE.Vector3, camera?: THREE.PerspectiveCamera) {
    if (!this.plates) return
    const d = this.driven
    this.inside = !!d && inCar(d.car.worldToLocal(place.copy(eye)), CARS[CAR_KINDS[d.model]])
    this.within.value = +this.inside
    // what the driven car mirrors is seen best from the car itself
    this.mirror.update(d ? place.fromArray(d.m, 12) : eye)
    this.works.step()
    if (this.cold.length && !this.cold.some(m => m.visible)) {
      for (const m of this.cold.splice(0)) {
        m.removeFromParent()
        m.geometry.dispose()
      }
    }
    let stale = this.sliding.size > 0
    for (const c of this.sliding) this.follow(this.standOf(c))
    if (this.dirty) {
      this.collect()
      this.dirty = false
      this.at.setScalar(1e9)
    }
    if (this.at.distanceToSquared(eye) > 2) {
      this.at.copy(eye)
      this.choose(this.autos)
      this.choose(this.bikes)
      this.afloat = this.autos.all.filter(s => !s.firm && s.d < CONTACT)
      stale = true
    }
    for (let i = 0; i < 6 && this.afloat.length; i++) stale = this.settle(this.afloat.pop()!) || stale
    const way = camera ? camera.getWorldDirection(place) : place.set(0, 0, 0),
      lens = camera ? camera.projectionMatrix.elements[0] : 0
    if (
      stale ||
      this.eye.distanceToSquared(eye) > 0.8 ||
      way.distanceToSquared(this.way) > 0.006 ||
      Math.abs(lens / this.lens - 1) > 0.02
    ) {
      this.eye.copy(eye)
      this.way.copy(way)
      this.lens = lens
      this.draw(camera)
    }
    if (d) this.contact.put(0, d.m, FEET[d.model], d.press)
    else if (this.wasDriven) this.contact.clear(0)
    if (d || this.wasDriven) this.contact.sent(0, 1)
    this.wasDriven = !!d
  }
  private choose(h: Herd) {
    const { x, z } = this.at,
      reach = h.reach()
    for (const levels of h.shown) for (const l of levels) l.length = 0
    for (const s of h.all) {
      s.d = Math.hypot(s.x - x, s.z - z)
      s.level = levelAt(s.d, reach, s.level)
      while (s.level >= 0 && !h.lods[s.model][s.level]) s.level--
      if (s.level >= 0) h.shown[s.model][s.level].push(s)
    }
    for (const levels of h.shown)
      for (let l = levels.length - 1; l >= 0; l--) {
        if (levels[l].length <= h.most[l]) continue
        levels[l].sort((a, b) => a.d - b.d)
        for (const s of levels[l].splice(h.most[l])) {
          s.level = l - 1
          if (l) levels[l - 1].push(s)
        }
      }
  }
  /** Puts a parked car onto its four wheels. */
  private settle(s: Stand): boolean {
    const c = s.car!,
      [e, n] = this.world.map(place.set(c.x, c.y, c.z))
    if (!this.world.blockAt(e, n)?.bvh) return false
    s.firm = true
    const [, , , track, front, rear] = FEET[s.model],
      [sin, cos] = [Math.sin(c.yaw), Math.cos(c.yaw)],
      // front left, front right, rear left, rear right
      y = [front, rear].flatMap(f =>
        [track, -track].map(t => this.phys.down(c.x + cos * t + sin * f, c.y + 0.7, c.z - sin * t + cos * f, 1.2)?.y ?? NaN),
      )
    if (!y.every(h => Math.abs(h - c.y) < 0.4)) return false
    c.pitch = -Math.atan((y[0] + y[1] - y[2] - y[3]) / (2 * (front - rear)))
    c.roll = Math.atan((y[0] - y[1] + y[2] - y[3]) / (4 * track))
    // on uneven ground two wheels would hang in the air; better the others sink in a little
    c.y = (y[0] + y[1] + y[2] + y[3]) / 4 - Math.abs(y[0] - y[1] - y[2] + y[3]) * 0.15
    this.follow(s)
    return true
  }
  /** Whether the camera sees it, with some margin, because this is not worked out for every small turn of it. */
  private visible(s: Stand) {
    const margin = 3.7 + s.d * 0.09
    for (let i = 0; i < 6; i++) {
      const { normal: n, constant: k } = view.planes[i]
      if (i !== 4 && n.x * s.x + n.y * (s.y + 0.7) + n.z * s.z + k < -margin) return false // 4: nothing is too far away
    }
    return true
  }
  /** Fills the buffers with everything that is in view, and with everything that throws a shadow into it. */
  private draw(camera?: THREE.PerspectiveCamera) {
    if (camera) view.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    let plates = 0,
      patches = 1
    for (const h of [this.autos, this.bikes])
      h.shown.forEach((levels, model) =>
        levels.forEach((list, level) => {
          const l = h.lods[model][level]
          if (!l) return
          if (l.glass) list.sort((a, b) => b.d - a.d) // panes from far to near
          const to = l.mesh.instanceMatrix.array as Float32Array
          let n = 0
          for (const s of list) {
            if (camera && !this.visible(s)) continue
            to.set(s.m, n * 16)
            l.paint.setXYZW(n++, s.colour.r, s.colour.g, s.colour.b, s.look)
            if (!s.car) continue
            if (s.d < CONTACT) this.contact.put(patches++, s.m, FEET[model])
            if (level) plates = this.plate(s, plates) // the simplest body has pale spots instead
          }
          show(l.mesh, n)
          if (n) send(l.paint, n)
          if (l.glass) {
            l.glass.count = n
            l.glass.visible = n > 0
          }
        }),
      )
    this.order()
    show(this.plates, plates)
    if (plates) send(this.plateRect, plates)
    this.contact.show(patches)
    const [a, b] = this.sun,
      flat = place.copy(this.way).setY(0).normalize()
    CASCADES.forEach(({ r, ahead }, i) => {
      middle.copy(this.eye).addScaledVector(flat, ahead)
      const u = a.dot(middle),
        v = b.dot(middle),
        reach = r + 4 + (camera ? 0.09 : 1) * ahead
      for (const h of [this.autos, this.bikes]) {
        const casters = h.casters[i]
        if (!casters.length) continue
        for (const m of casters) if (m) m.count = 0
        for (const s of h.all) {
          if (s.level < 0 || Math.abs(s.u - u) > reach || Math.abs(s.v - v) > reach) continue
          const m = casters[s.model]
          if (m && m.count < m.instanceMatrix.count) (m.instanceMatrix.array as Float32Array).set(s.m, m.count++ * 16)
        }
        for (const m of casters) if (m) show(m)
      }
    })
  }
  private plate(s: Stand, n: number) {
    const { m } = s,
      ahead = (this.eye.x - s.x) * m[8] + (this.eye.y - s.y) * m[9] + (this.eye.z - s.z) * m[10]
    this.pack(s.car!.kind).plates.forEach((p, i) => {
      // most of the time one of the two is out of sight; with room for the few steps until this is worked out again
      if (n >= PLATES || (i ? ahead > 1.5 - p[1] : ahead < -1.5 - p[1])) return
      matrix.makeRotationY(i ? Math.PI : 0).setPosition(p[0], p[2], -p[1])
      this.plates.setMatrixAt(n, matrix.premultiply(stood.fromArray(s.m)))
      this.plateRect.setXYZW(n++, ...plateUv(s.car!.plate))
    })
    return n
  }
  /** Panes are drawn from far to near: the simpler level first, and in a level the kind of car whose nearest one is farthest away. */
  private order() {
    const { shown, lods } = this.autos
    for (const level of [2, 3]) {
      const nearest = (model: number) => shown[model][level].at(-1)?.d ?? 0
      this.turns.sort((a, b) => nearest(b) - nearest(a))
      this.turns.forEach((model, i) => {
        const glass = lods[model][level]?.glass
        if (glass) glass.renderOrder = 1 + level + i / 10
      })
    }
  }
}
const stood = new THREE.Matrix4()
export const sizeOf = (k: CarKind) => CARS[k]
/** The shortest way out of a parked car for something at `p`: `side` metres clear of its flanks, `end` of its nose and tail, and as high as `tall`.
 *  Null if it does not touch. */
export function outOfCar(c: Parked, p: THREE.Vector3, side: number, end: number, tall: number): { x: number; z: number } | null {
  const s = sizeOf(c.kind)
  if (p.y > c.y + s.H - 0.12 || p.y < c.y - tall) return null
  const dx = p.x - c.x,
    dz = p.z - c.z,
    sn = Math.sin(c.yaw),
    cs = Math.cos(c.yaw),
    lx = dx * cs - dz * sn,
    lz = dx * sn + dz * cs - (s.base / 2 + s.nose - s.L / 2),
    px = s.W / 2 + side - Math.abs(lx),
    pz = s.L / 2 + end - Math.abs(lz)
  if (px < 0 || pz < 0) return null
  const ox = px < pz ? Math.sign(lx) * px : 0,
    oz = px < pz ? 0 : Math.sign(lz) * pz
  return { x: ox * cs + oz * sn, z: -ox * sn + oz * cs }
}
