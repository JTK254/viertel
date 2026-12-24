// Blades of grass around the camera. The lawn texture carries the distance; these carry the first metres.
import * as THREE from 'three'
import { SURFACE_CODE } from '../kit/ground.ts'
import { LAYER, MATERIALS, rgb } from '../kit/materials.ts'
import type { Layers } from './textures.ts'
import { LAWN_PATCH, wearMap } from './wear.ts'
import type { World } from './world.ts'

const CHUNK = 6,
  BLADES = 11,
  /** So many of them bend; the others are short and straight and cost one triangle each. */ BENT = 4,
  /** From here on it is a meadow or the floor of a wood, and nobody mows it. */ WILD = 0.1
/** The colour of a lawn for which no recipe wants another, as one number. */
const LAWN = rgb(MATERIALS.grass.tint).reduce((a, v) => a * 256 + v, 0)
const EDGES = [
  [0.25, 0],
  [-0.25, 0],
  [0, 0.25],
  [0, -0.25],
]
/** Per clump: where it stands and how it is turned; how high, how light, how green. */
type Chunk = { spot: Float32Array; look: Float32Array }
const dice = (a: number, b: number) => {
  let s = (Math.imul(a, 374761393) + Math.imul(b, 668265263)) | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export class Grass {
  mesh: THREE.Mesh
  private geo = new THREE.InstancedBufferGeometry()
  private spot: THREE.InstancedBufferAttribute
  private look: THREE.InstancedBufferAttribute
  private world: World
  private chunks = new Map<string, Chunk>()
  private key = ''
  private per: number
  private far: number
  private cap: number
  private dirty = true
  /** Squares just out of sight, still to be grown. */ private ahead: [number, number][] = []
  /** `amount`: 1 is a dense lawn. `far`: metres, thinning out from half way. */
  constructor(world: World, layers: Layers, amount: number, far: number, time: { value: number }) {
    this.world = world
    this.far = far
    this.per = Math.round(11.5 * amount * CHUNK * CHUNK)
    this.cap = Math.round((((far + CHUNK) * 2) / CHUNK) ** 2 * this.per * 0.82)
    // one clump: a handful of blades
    const pos: number[] = [],
      side: number[] = [],
      idx: number[] = [],
      q = dice(11, 5)
    for (let b = 0; b < BLADES; b++) {
      const a = b * 2.4,
        r = 0.012 + 0.13 * Math.sqrt(q()),
        x = Math.cos(a) * r,
        z = Math.sin(a) * r,
        t = q() * 6.283,
        lean = 0.3 + 1.1 * q(),
        bent = b < BENT,
        h = bent ? 0.7 + 0.45 * q() : 0.5 + 0.35 * q(),
        hue = q(),
        o = pos.length / 3
      for (const [v, w] of bent
        ? [
            [0, 1],
            [0.5, 0.78],
            [1, 0],
          ]
        : [
            [0, 1.1],
            [1, 0],
          ])
        for (const s of w ? [-1, 1] : [0]) {
          const bend = lean * v * v * 0.55
          pos.push(x + Math.cos(t) * bend * h * 0.1, v * h, z + Math.sin(t) * bend * h * 0.1)
          side.push(-Math.sin(t) * s * w, Math.cos(t) * s * w, v, hue)
        }
      idx.push(...(bent ? [o, o + 1, o + 2, o + 2, o + 1, o + 3, o + 2, o + 3, o + 4] : [o, o + 1, o + 2]))
    }
    this.geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    this.geo.setAttribute(
      'normal',
      new THREE.Float32BufferAttribute(
        pos.map((_, i) => +(i % 3 === 1)),
        3,
      ),
    )
    this.geo.setAttribute('blade', new THREE.Float32BufferAttribute(side, 4))
    this.geo.setIndex(idx)
    this.spot = new THREE.InstancedBufferAttribute(new Float32Array(this.cap * 4), 4)
    this.look = new THREE.InstancedBufferAttribute(new Float32Array(this.cap * 3), 3)
    this.spot.setUsage(THREE.DynamicDrawUsage)
    this.look.setUsage(THREE.DynamicDrawUsage)
    this.geo.setAttribute('spot', this.spot)
    this.geo.setAttribute('look', this.look)
    this.geo.instanceCount = 0
    const m = new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide })
    m.onBeforeCompile = (s: any) => {
      s.uniforms.time = time
      s.uniforms.wearMap = { value: wearMap() }
      s.uniforms.texA = layers.a
      s.uniforms.lawnAt = { value: new THREE.Vector2(...world.origin.map(o => o % MATERIALS.grass.size)) } // the picture on the ground hangs on the survey grid
      s.vertexShader = s.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nattribute vec4 blade, spot; attribute vec3 look; uniform float time; uniform sampler2D wearMap; uniform vec4 airAt; uniform vec2 lawnAt; uniform highp sampler2DArray texA; varying vec3 vB, vLow, vTop;\n' +
            LAWN_PATCH,
        )
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize( vec3( blade.x * .5, 1.4, blade.y * .5 ) );')
        .replace(
          '#include <begin_vertex>',
          `
  vec2 lawn = vec2( spot.x + airAt.x, spot.z - airAt.y ); vec4 big = textureLod( wearMap, lawn * .032, 1. ); float vast = textureLod( wearMap, lawn * .008, 0. ).r;
  if ( look.x < ${WILD} ) { // a mown blade has the colour of the lawn it stands on: the same picture, the same dry patches, see wear.ts
    vec3 green = pow( floor( mod( look.z / vec3( 65536., 256., 1. ), 256. ) ) / 255., vec3( 2.2 ) ), below = textureLod( texA, vec3( vec2( spot.x + lawnAt.x, lawnAt.y - spot.z ) / ${MATERIALS.grass.size.toFixed(2)}, ${LAYER.grass}. ), 4. ).rgb * 2.5 * green * lawnPatch( big.r, vast, big.a ) * ( 1. + .24 * ( big.r - .5 ) + .2 * ( vast - .5 ) );
    vLow = below * .55; vTop = below * ( 1.2 + .5 * look.y ) * mix( vec3( 1. ), vec3( 1.5, 1.2, 1.1 ), step( .93, blade.w ) );
  } else { vLow = vec3( .070, .086, .021 ); vTop = mix( vec3( .176, .220, .050 ), vec3( .27, .25, .10 ), step( .84, blade.w ) * .8 ) * ( .82 + .36 * look.y ); }
  float d = distance( spot.xyz, cameraPosition ), keep = 1. - smoothstep( ${(far * 0.45).toFixed(1)}, ${far.toFixed(1)}, d + look.y * ${(far * 0.3).toFixed(1)} ), c = cos( spot.w ), sn = sin( spot.w ), wide = .0036 + .00042 * d; vec3 p = position; p.xz += blade.xy * wide; p.xz = mat2( c, sn, - sn, c ) * p.xz; p.y *= look.x * keep;
  float g = sin( time * 1.6 + spot.x * .35 + spot.z * .27 ) + .5 * sin( time * 3.7 + spot.x * 1.9 ); p.xz += vec2( .5, .32 ) * g * look.x * .16 * blade.z * blade.z; vec3 transformed = spot.xyz + p; if ( keep < .02 ) transformed = vec3( 0., - 1e4, 0. ); vB = vec3( blade.z, blade.w, look.y );`,
        )
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vB, vLow, vTop;')
        .replace('#include <map_fragment>', 'diffuseColor = vec4( mix( vLow, vTop, pow( vB.x, .8 ) ), 1. );')
        .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;')
        .replace(
          '#include <aomap_fragment>',
          'reflectedLight.indirectDiffuse *= mix( .62, 1.05, vB.x ); reflectedLight.indirectSpecular *= .12; reflectedLight.directSpecular *= .05;',
        )
    }
    m.customProgramCacheKey = () => 'grass'
    this.mesh = new THREE.Mesh(this.geo, m)
    this.mesh.frustumCulled = false
    this.mesh.receiveShadow = true
    world.onChange.add(() => {
      this.dirty = true
    })
  }
  private grow(cx: number, cy: number): Chunk | null {
    const w = this.world,
      o = w.origin,
      spot = new Float32Array(this.per * 4),
      look = new Float32Array(this.per * 3),
      r = dice(cx, cy)
    let n = 0
    if (w.heightAt((cx + 0.5) * CHUNK, (cy + 0.5) * CHUNK) === null) return null
    for (let i = 0; i < this.per; i++) {
      const e = (cx + r()) * CHUNK,
        m = (cy + r()) * CHUNK,
        k = r(),
        turn = r() * 6.283,
        s = w.surfaceAt(e, m)
      if (s !== SURFACE_CODE.grass && s !== SURFACE_CODE.forest && s !== SURFACE_CODE.scrub) continue
      const wild = s !== SURFACE_CODE.grass
      if (s === SURFACE_CODE.forest && k > 0.35) continue
      // the map of surfaces is drawn in half metres: at its edge a blade might stand on the paving
      if (!wild && EDGES.some(([x, y]) => w.surfaceAt(e + x, m + y) !== s)) continue
      const h = w.heightAt(e, m)
      if (h === null) continue
      spot[n * 4] = e - o[0]
      spot[n * 4 + 1] = h - 0.008
      spot[n * 4 + 2] = o[1] - m
      spot[n * 4 + 3] = turn
      look[n * 3] = wild ? 0.12 + 0.2 * k : 0.028 + 0.024 * k
      look[n * 3 + 1] = k
      look[n * 3 + 2] = wild ? 0 : w.lawnAt(e, m) || LAWN
      n++
    }
    return { spot: spot.slice(0, n * 4), look: look.slice(0, n * 3) }
  }
  update(eye: THREE.Vector3) {
    if (!this.per) return
    const [e, m] = this.world.map(eye),
      cx = Math.floor(e / CHUNK),
      cy = Math.floor(m / CHUNK),
      key = `${cx} ${cy}`
    if (key === this.key && !this.dirty) {
      // a whole row of squares at once would cost a frame at every sixth metre: grow the next row two by two while the last one is being crossed
      for (const [x, y] of this.ahead.splice(0, 2)) {
        const c = this.grow(x, y)
        if (c) this.chunks.set(`${x} ${y}`, c)
      }
      return
    }
    this.key = key
    this.dirty = false
    this.ahead = []
    const R = Math.ceil(this.far / CHUNK) + 1,
      keep = new Set<string>()
    let n = 0
    for (let y = -R; y <= R; y++)
      for (let x = -R; x <= R; x++) {
        const d = Math.hypot(Math.max(0, Math.abs(x) - 0.5), Math.max(0, Math.abs(y) - 0.5)) * CHUNK
        if (d > this.far + CHUNK) continue
        const k = `${cx + x} ${cy + y}`
        let c = this.chunks.get(k) ?? null
        if (d > this.far) {
          if (c) keep.add(k)
          else this.ahead.push([cx + x, cy + y])
          continue
        }
        if (!c) {
          c = this.grow(cx + x, cy + y)
          if (!c) continue
          this.chunks.set(k, c)
        }
        keep.add(k)
        const m = Math.min(c.look.length / 3, this.cap - n)
        this.spot.array.set(c.spot.subarray(0, m * 4), n * 4)
        this.look.array.set(c.look.subarray(0, m * 3), n * 3)
        n += m
      }
    for (const k of this.chunks.keys()) if (!keep.has(k)) this.chunks.delete(k)
    this.spot.clearUpdateRanges()
    this.look.clearUpdateRanges()
    this.spot.addUpdateRange(0, n * 4)
    this.look.addUpdateRange(0, n * 3)
    this.spot.needsUpdate = this.look.needsUpdate = true
    this.geo.instanceCount = n
  }
}
