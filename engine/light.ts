// Light from the sky and from sunlit walls, roofs and ground. kit/light.ts works it out in the background, block by block, while the
// player moves; here it goes to the graphics card, and every material reads it instead of one average sky for the whole city.
//
// Two grids of points hang in the air: a fine one around the player and a coarse one for everything loaded. Both are stored as windows
// that wrap around, so a block always has the same place in them and nothing has to be moved when the player does.
import * as THREE from 'three'
import { BASES, BRIGHT, FAR, NEAR, openAir, type Grid } from '../kit/light.ts'
import type { Answer, Job, Start } from './lightworker.ts'
import type { Block, World } from './world.ts'

/** Blocks per side of the two windows. Wider than what is loaded at once, or two blocks would want the same place. */
const SLOTS = { near: 4, far: 12 },
  WIDE = SLOTS.far * 250,
  /** The fine grid has faded into the coarse one at this distance from the camera. */ REACH = 150
/** three.js copies all values of a material, textures too, unless the copy is the thing itself. */
const shared = <T extends { clone: () => any }>(v: T): T => {
  v.clone = () => v
  return v
}
const volume = (g: Grid, slots: number) => {
  const w = Math.max(1, g.side * slots),
    t = new THREE.Data3DTexture(new Uint8Array(w * w * g.layers * 3 * 4), w, w, g.layers * 3)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.minFilter = t.magFilter = THREE.LinearFilter
  t.unpackAlignment = 4
  t.needsUpdate = true
  return shared(t)
}
const LAND = BASES * SLOTS.far,
  land = shared(
    new THREE.DataTexture(
      new Uint16Array(LAND * LAND * 4),
      LAND,
      LAND,
      THREE.RGBAFormat,
      THREE.HalfFloatType,
      undefined,
      THREE.RepeatWrapping,
      THREE.RepeatWrapping,
      THREE.LinearFilter,
      THREE.LinearFilter,
    ),
  ),
  none = volume({ side: 1, layers: 1, h: [0, 1, 0] }, 1),
  values = {
    airNear: { value: none },
    airFar: { value: none },
    /** Height of the land, then how far the coarse and the fine light are there (0 to 1). */ airLand: { value: land },
    /** Map position of the scene's middle within the window, its height, reach of the fine grid. */ airAt: {
      value: shared(new THREE.Vector4(0, 0, 0, 1)),
    },
    /** What open land gets, for places that are not worked out yet. */ airOpen: {
      value: [0, 1, 2].map(() => shared(new THREE.Vector4())),
    },
  }
land.needsUpdate = true

const f = (v: number) => v.toFixed(4),
  layer = (g: Grid) =>
    `( - ${f(g.h[1])} + sqrt( max( 0., ${f(g.h[1] ** 2)} + ${f(4 * g.h[2])} * ( h - ${f(g.h[0])} ) ) ) ) / ${f(2 * g.h[2])}`,
  chunk = THREE.ShaderChunk as Record<string, string>
chunk.envmap_physical_pars_fragment += /* glsl */ `
#ifdef STANDARD
uniform highp sampler3D airNear, airFar; uniform highp sampler2D airLand; uniform vec4 airAt, airOpen[ 3 ];
struct Air { vec4 r, g, b; }; // for each colour: average brightness, and its lean towards east, north and up
vec4 airCoef( vec4 s ) { return vec4( s.x * s.x * ${f(BRIGHT)}, s.yzw * 2. - 1.00392157 ); }
Air airRead( highp sampler3D t, vec2 uv, float k, float layers ) {
  float z = ( clamp( k, 0., layers - 1. ) + .5 ) / ( layers * 3. );
  return Air( airCoef( textureLod( t, vec3( uv, z ), 0. ) ), airCoef( textureLod( t, vec3( uv, z + 1. / 3. ), 0. ) ), airCoef( textureLod( t, vec3( uv, z + 2. / 3. ), 0. ) ) );
}
Air airMix( Air a, Air b, float w ) { return Air( mix( a.r, b.r, w ), mix( a.g, b.g, w ), mix( a.b, b.b, w ) ); }
/** Height of p over the land, and whether that is known already (0 to 1). */
vec2 airOver( vec3 p ) { vec4 l = textureLod( airLand, ( vec2( p.x, - p.z ) + airAt.xy ) / ${f(WIDE)}, 0. ); return vec2( p.y - airAt.z - l.x, smoothstep( .3, .9, l.y ) ); }
/** The light around a surface at p that faces n, both in scene axes. Read a step in front of it, so that a wall does not see its own inside. */
Air airBy( vec3 p, vec3 n ) {
  float away = distance( p.xz, cameraPosition.xz ) / airAt.w; p += n * vec3( 1.3, .4, 1.3 );
  vec2 m = vec2( p.x, - p.z ) + airAt.xy; vec4 l = textureLod( airLand, m / ${f(WIDE)}, 0. ); float h = p.y - airAt.z - l.x;
  float far = smoothstep( .3, .9, l.y ), near = smoothstep( .68, 1., l.z ) * ( 1. - smoothstep( .7, 1., away ) );
  Air a = Air( airOpen[ 0 ], airOpen[ 1 ], airOpen[ 2 ] );
  if ( far > 0. && near < 1. ) a = airMix( a, airRead( airFar, m / ${f(WIDE)}, ${layer(FAR)}, ${f(FAR.layers)} ), far );
  if ( near > 0. ) a = airMix( a, airRead( airNear, m / ${f(SLOTS.near * 250)}, ${layer(NEAR)}, ${f(NEAR.layers)} ), near );
  return a;
}
/** What a surface facing q (east, north, up) gets of one colour, over pi. The same as onSurface in kit/light.ts. */
float airOne( vec4 c, vec3 q ) {
  float l = min( length( c.yzw ), .98 ), s = .5 + .5 * dot( c.yzw, q ) / max( l, 1e-4 ), p = 1. + 2. * l, a = ( 1. - l ) / ( 1. + l );
  return c.x * ( a + ( 1. - a ) * ( p + 1. ) * pow( max( s, 0. ), p ) );
}
vec3 airOn( Air a, vec3 n ) { vec3 q = vec3( n.x, - n.z, n.y ); return vec3( airOne( a.r, q ), airOne( a.g, q ), airOne( a.b, q ) ); }
/** How much of the open sky's light comes from direction d: 1 on a meadow, little under trees or towards a near wall. */
float airShare( Air a, vec3 d ) { vec3 q = vec3( d.x, - d.z, d.y ); return min( 1.1, airOne( a.g, q ) / max( airOne( airOpen[ 1 ], q ), 1e-3 ) ); }
#endif
`
const patch = (name: string, from: string, to: string) => {
  if (!chunk[name].includes(from)) console.warn(`the three.js chunk ${name} changed, light from the surroundings is missing`)
  chunk[name] = chunk[name].replace(from, to)
}
patch(
  'lights_fragment_maps',
  'iblIrradiance += getIBLIrradiance( geometryNormal );',
  `#ifdef STANDARD
			vec3 airP = ( vec4( geometryPosition - viewMatrix[ 3 ].xyz, 0. ) * viewMatrix ).xyz;
			Air air = airBy( airP, ( vec4( nonPerturbedNormal, 0. ) * viewMatrix ).xyz );
			iblIrradiance += PI * airOn( air, ( vec4( geometryNormal, 0. ) * viewMatrix ).xyz );
			#else
			iblIrradiance += getIBLIrradiance( geometryNormal );
			#endif`,
)
patch(
  'lights_fragment_maps',
  'radiance += iblRadiance;',
  `#ifdef STANDARD
	iblRadiance *= airShare( air, ( vec4( reflect( - geometryViewDir, geometryNormal ), 0. ) * viewMatrix ).xyz );
	#endif
	radiance += iblRadiance;`,
)
for (const k of ['standard', 'physical'] as const) Object.assign(THREE.ShaderLib[k].uniforms, values)

type State = {
  /** Which neighbours were known when the light was worked out. */ near: string
  far: string
  /** How far it has faded in, and where it is going. */ on: { near: number; far: number }
  to: { near: number; far: number }
  base?: Uint16Array
  /** Average brightness at head height, every ten metres. */ eye?: Float32Array
}
/** Exposure of the picture on open land, how far it goes along with the light where the camera is, and how much brighter it gets at the very most:
 *  a street or an arcade opens the eye a little, a dark passage or a wood as far as it goes. Any wider, and the sunny street outside burns out. */
const EXPOSURE = 1.23,
  ADAPT = 0.56,
  MOST = 2.6
export class Light {
  /** No fading, for pictures. */ instant = false
  /** Nothing left to work out for what is loaded. */ settled = false
  /** Milliseconds each job took, for measuring. */ took: { near: number[]; far: number[] } = { near: [], far: [] }
  private pool: { w: Worker; job: Job | null }[] = []
  private states = new Map<string, State>()
  private inbox: Answer[] = []
  private fading = new Set<string>()
  /** Jobs that went wrong are not tried again. */ private failed = new Set<string>()
  private zero: number
  private texels = new Uint16Array(BASES * BASES * 4)
  private wait = 0
  private renderer: THREE.WebGLRenderer
  private world: World
  private fine: boolean
  /** `fine`: with the grid of points around the player; without it only the coarse one. */
  constructor(
    renderer: THREE.WebGLRenderer,
    world: World,
    start: Start,
    fine: boolean,
    workers = Math.max(1, Math.min(3, Math.floor((navigator.hardwareConcurrency || 4) / 3))),
  ) {
    this.renderer = renderer
    this.world = world
    this.fine = fine
    this.zero = 0
    const open = openAir(start.sky, start.sun)
    for (let c = 0; c < 3; c++) values.airOpen.value[c].fromArray(open, c * 4)
    values.airFar.value = volume(FAR, SLOTS.far)
    if (fine) values.airNear.value = volume(NEAR, SLOTS.near)
    for (const t of [values.airFar.value, values.airNear.value, land]) {
      renderer.initTexture(t)
      ;(t.image as any).data = null // 30 MB that nobody reads again
    }
    const wrap = (v: number) => ((v % WIDE) + WIDE) % WIDE
    values.airAt.value.set(wrap(world.origin[0]), wrap(world.origin[1]), 0, fine ? REACH : 1e-3)
    for (let i = 0; i < workers; i++) {
      const slot = { w: new Worker(new URL('./lightworker.ts', import.meta.url), { type: 'module' }), job: null as Job | null }
      slot.w.onmessage = (e: MessageEvent<Answer>) => {
        slot.job = null
        this.inbox.push(e.data)
      }
      slot.w.onerror = e => {
        const j = slot.job
        console.error('light', j?.id, j?.grid, e.message)
        if (j) this.failed.add(`${j.id} ${j.grid} ${j.key}`)
        slot.job = null
      }
      slot.w.postMessage(start)
      this.pool.push(slot)
    }
    world.onChange.add(() => {
      this.wait = 0
      this.settled = false
    })
  }
  /** Every frame, with the viewer's map position. */
  update(e: number, n: number, dt: number) {
    const a = this.inbox.shift()
    if (a) this.place(a)
    for (const id of this.fading) this.fade(id, this.instant ? 1 : dt / 0.8)
    if (!a && (this.wait -= dt) > 0) return
    this.wait = 0.25
    this.leave(e, n)
    // blocks come first: the light gets one helper while some are being built, and none while the player waits for the ground
    const most = this.world.hurry ? 0 : this.world.building ? 1 : this.pool.length
    let more = true,
      at = this.pool.filter(p => p.job).length
    for (const p of this.pool) if (!p.job && more && at < most) more = this.send(p, e, n) && ++at > 0
    this.settled = !more && !this.inbox.length && !this.fading.size && this.pool.every(p => !p.job)
  }
  private nine(b: Block): (Block | undefined)[] {
    return Array.from({ length: 9 }, (_, i) =>
      this.world.blockAt(b.e + ((i % 3) - 1) * 250 + 125, b.n + (Math.floor(i / 3) - 1) * 250 + 125),
    )
  }
  /** Finds the most urgent job. Returns false when there is none. */
  private send(p: { w: Worker; job: Job | null }, e: number, n: number): boolean {
    let best: { b: Block; grid: 'near' | 'far'; key: string; nine: (Block | undefined)[] } | null = null,
      first = Infinity
    for (const b of this.world.blocks.values()) {
      if (!b.columns || this.pool.some(q => q.job?.id === b.id) || this.inbox.some(a => a.id === b.id)) continue
      const d = this.world.distance(b, e, n),
        s = this.states.get(b.id)
      let nine: (Block | undefined)[] | null = null,
        key = ''
      for (const grid of ['far', 'near'] as const) {
        const rank = grid === 'far' ? d : 1.5 * d + 120
        if (rank >= first || (grid === 'near' && (!this.fine || !b.near || d > REACH + 20))) continue
        if (!nine) {
          nine = this.nine(b)
          // neighbours on their way are worth waiting for
          if (nine.some(o => o && o.columns === undefined && this.world.distance(o, e, n) < this.world.far)) break
          key = nine.map(o => +!!o?.columns).join('')
        }
        if (s?.[grid] === key || this.failed.has(`${b.id} ${grid} ${key}`)) continue
        best = { b, grid, key, nine }
        first = rank
      }
    }
    if (!best) return false
    p.job = {
      id: best.b.id,
      grid: best.grid,
      key: best.key,
      around: { columns: best.nine.map(o => o?.columns), trees: best.nine.map(o => o?.trees) },
    }
    p.w.postMessage(p.job)
    p.job.around = { columns: [], trees: [] }
    return true
  }
  private place(a: Answer) {
    const b = this.world.blocks.get(a.id)!
    this.took[a.grid].push(a.ms)
    if (!b.columns || (a.grid === 'near' && !b.near)) return
    let s = this.states.get(a.id)
    if (!s) this.states.set(a.id, (s = { near: '', far: '', on: { near: 0, far: 0 }, to: { near: 0, far: 0 } }))
    const g = a.grid === 'near' ? NEAR : FAR,
      src = new THREE.Data3DTexture(a.bytes as Uint8Array<ArrayBuffer>, g.side, g.side, g.layers * 3),
      span = SLOTS[a.grid] * 250
    this.renderer.copyTextureToTexture(
      src,
      values[a.grid === 'near' ? 'airNear' : 'airFar'].value,
      null,
      new THREE.Vector3(((b.e % span) / 250) * g.side, ((b.n % span) / 250) * g.side, 0),
    )
    s[a.grid] = a.key
    s.to[a.grid] = 1
    if (!s.base) {
      if (!this.zero) values.airAt.value.z = this.zero = Math.round(a.base[0])
      s.base = Uint16Array.from(a.base, v => THREE.DataUtils.toHalfFloat(v - this.zero))
    }
    if (a.grid === 'far') {
      const N = FAR.side ** 2
      s.eye = Float32Array.from({ length: N }, (_, i) => (a.bytes[(N * FAR.layers + N + i) * 4] / 255) ** 2 * BRIGHT)
    }
    this.fading.add(a.id)
  }
  /** Eyes and cameras get used to the shade. Sets the exposure for a camera at this map position, `up` metres above the ground. */
  adapt(e: number, n: number, up: number, dt: number) {
    const b = this.world.blockAt(e, n),
      eye = b && this.states.get(b.id)?.eye,
      open = values.airOpen.value[1].x
    let here = open
    if (eye) {
      const S = FAR.side,
        x = Math.min(S - 1.001, Math.max(0, ((e - b.e) / 250) * S - 0.5)),
        y = Math.min(S - 1.001, Math.max(0, ((n - b.n) / 250) * S - 0.5)),
        i = Math.floor(x),
        j = Math.floor(y),
        k = j * S + i
      here = (eye[k] * (1 - x + i) + eye[k + 1] * (x - i)) * (1 - y + j) + (eye[k + S] * (1 - x + i) + eye[k + S + 1] * (x - i)) * (y - j)
      here += (open - here) * Math.min(1, Math.max(0, up / 15 - 0.6)) // up in the air it is always bright
    }
    const more = Math.max(0, (open / Math.max(here, 1e-3)) ** ADAPT - 1),
      want = EXPOSURE * (1 + (MOST - 1) * (1 - Math.exp(-more / (MOST - 1)))),
      r = this.renderer
    r.toneMappingExposure += (want - r.toneMappingExposure) * (this.instant ? 1 : 1 - Math.exp(-dt / 0.9))
  }
  /** Lets go of what is far away, so that its place is free for others. */
  private leave(e: number, n: number) {
    for (const [id, s] of this.states) {
      const b = this.world.blocks.get(id)!
      if (s.near && (!b.near || this.world.distance(b, e, n) > REACH + 120)) {
        s.near = ''
        s.on.near = s.to.near = 0
        this.paint(b, s)
      }
      if (!b.columns) {
        s.on.far = s.to.far = 0
        this.paint(b, s)
        this.states.delete(id)
        this.fading.delete(id)
      }
    }
  }
  private fade(id: string, step: number) {
    const s = this.states.get(id)!
    for (const g of ['near', 'far'] as const) s.on[g] = Math.min(s.to[g], s.on[g] + step)
    if (s.on.near === s.to.near && s.on.far === s.to.far) this.fading.delete(id)
    this.paint(this.world.blocks.get(id)!, s)
  }
  /** Writes a block's land and how much of its light is there. */
  private paint(b: Block, s: State) {
    if (!s.base) return
    const far = THREE.DataUtils.toHalfFloat(s.on.far),
      near = THREE.DataUtils.toHalfFloat(s.on.near)
    for (let i = 0; i < BASES * BASES; i++) {
      this.texels[i * 4] = s.base[i]
      this.texels[i * 4 + 1] = far
      this.texels[i * 4 + 2] = near
    }
    const src = new THREE.DataTexture(this.texels, BASES, BASES, THREE.RGBAFormat, THREE.HalfFloatType)
    this.renderer.copyTextureToTexture(src, land, null, new THREE.Vector2(((b.e % WIDE) / 250) * BASES, ((b.n % WIDE) / 250) * BASES))
  }
}
