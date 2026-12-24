// What cars mirror in their paint and panes: the road beside them, the town around the viewer, the sky above it. Road and town are two small
// pictures (kit/panorama.ts), painted piece by piece whenever the viewer has moved on. Because they know how far away everything is,
// houses, kerbs and shadows slide along a flank as they do in a real one.
import * as THREE from 'three'
import { joined, type Around } from '../kit/light.ts'
import { COLS, STEP } from '../kit/columns.ts'
import { GLARE, HALF, SOLID, surroundings, UP } from '../kit/panorama.ts'
import { MOMENT, SKY_LOOK, type SkyUniforms } from './sky.ts'
import type { World } from './world.ts'

const W = 512,
  H = 96,
  /** Metres, and texels, per side of the road. */ N = 96,
  empty = (w: number, h: number, turns: boolean) => {
    const t = new THREE.DataTexture(new Uint8Array(w * h * 4), w, h)
    if (turns) t.wrapS = THREE.RepeatWrapping
    t.magFilter = THREE.LinearFilter
    t.minFilter = THREE.LinearMipmapLinearFilter
    t.generateMipmaps = true
    t.needsUpdate = true
    return t
  }
export const town = {
  /** Two pictures of the town, so that a new one can fade in over the last. */ townA: { value: empty(W, H, true) },
  townB: { value: empty(W, H, true) },
  /** Where each was painted, and how much of the second one shows over the first (0 to 1). */ townAt: {
    value: [new THREE.Vector4(0, 0, 0, 1), new THREE.Vector4(0, 0, 0, 0)],
  },
  roadMap: { value: empty(N, N, false) },
  /** Its middle: x and z in the scene. */ roadAt: { value: new THREE.Vector2(1e6, 1e6) },
}
const f = (v: number) => v.toFixed(5)
/** `mirrored`: light that comes to point p from direction d. `n`: which way the surface there faces. `wide`: how much of the view one pixel or
 *  a rough surface takes in, radians. `high`: how far p is above the road. */
export const MIRROR = /* glsl */ `${SKY_LOOK}
uniform sampler2D townA, townB, roadMap; uniform vec3 sunDir, sunLight; uniform vec4 townAt[ 2 ]; uniform vec2 roadAt;
vec3 skySeen( vec3 d, float wide ) {
  vec3 v = min( skyShown( textureLod( skyMap, skyUv( d ), log2( max( 1., wide * 652. ) ) ).rgb ), vec3( 5. ) );
  return mix( v, skyAmbient * vec3( ${MOMENT.mist.join(', ')} ), smoothstep( .05, .0, d.y ) ); // the photograph ends in a dark horizon
}
vec4 townSeen( sampler2D t, vec3 at, vec3 p, vec3 d, float wide ) {
  // another spot than the one the picture was painted from: look for the point of the town that lies in direction d from here
  vec3 o = p - at; float off = length( o.xz ); o *= 1. - smoothstep( 25., 60., off ); off = length( o.xz );
  float flat2 = max( length( d.xz ), 1e-4 ), far = 50., s = 50., soft = log2( max( 2., wide * ${f(W / 2 / Math.PI)} ) ); vec2 h = d.xz / flat2, q = h;
  for ( int i = 0; i < 3; i ++ ) {
    far = max( ${f(HALF)} * ( ${f(1 - SOLID)} / max( textureLod( t, vec2( atan( q.x, - q.y ) / 6.2831853, .06 ), max( 3.5, soft ) ).a - ${f(SOLID)}, .03 ) - 1. ), off * 1.25 + 1.5 );
    float b = dot( o.xz, h ); s = sqrt( b * b + far * far - off * off ) - b; q = ( o.xz + h * s ) / far;
  }
  return textureLod( t, vec2( atan( q.x, - q.y ) / 6.2831853, atan( ( o.y + d.y / flat2 * s ) / far ) / ${f(UP)} ), soft );
}
vec3 mirrored( Air air, vec3 p, vec3 n, vec3 d, float wide, float high ) {
  vec3 up = normalize( vec3( d.x, max( d.y, .002 ), d.z ) ), sky = skySeen( up, wide ), seen = sky; float gone = smoothstep( 25., 60., distance( p.xz, townAt[ 0 ].xz ) );
  if ( gone < 1. ) {
    vec4 t = townSeen( townA, townAt[ 0 ].xyz, p, up, wide ); if ( townAt[ 1 ].w > 0. ) t = mix( t, townSeen( townB, townAt[ 1 ].xyz, p, up, wide ), townAt[ 1 ].w );
    seen = mix( sky, t.rgb * t.rgb * ${f(GLARE)}, clamp( t.a / ${f(SOLID)}, 0., 1. ) );
  }
  // Too far from where the town was painted: a car in the open would mirror the wall the viewer stands at. The light grid knows whether there is
  // sky in this direction, and how bright it is where there is none.
  if ( gone > 0. ) seen = mix( seen, mix( airOn( air, d ), sky, smoothstep( .3, .8, airShare( air, d ) ) * smoothstep( .02, .3, d.y ) ), gone );
  float edge = .008 + wide;
  if ( d.y < edge ) { // the road where this line meets it, or the foot of the wall that stands there
    float flat2 = length( d.xz ), far = max( high, .05 ) / max( - d.y, .002 ); vec2 g = ( p.xz + d.xz * far - roadAt ) * vec2( 1., -1. ) / ${f(N)};
    vec4 r = textureLod( roadMap, g + .5, log2( max( 1., wide * far * 3. ) ) );
    // it was painted under an open sky; between houses and trees less of that arrives
    float sunny = clamp( r.a * 2. - 1., 0., 1. ), direct = sunny * sunLight.g * sunDir.y, open = skyAmbient.g * .8;
    r.rgb *= sqrt( ( direct + min( open, PI * airOn( air, vec3( 0., 1., 0. ) ).g ) ) / ( direct + open ) );
    vec3 road = mix( airOn( air, vec3( 0., -1., 0. ) ), mix( seen, r.rgb * r.rgb * ${f(GLARE)}, min( r.a * 2., 1. ) ), 1. - smoothstep( .4, .5, max( abs( g.x ), abs( g.y ) ) ) );
    // close by, the car itself takes the light away, and on the side away from the sun it throws its shadow there
    float own = far * flat2; vec2 away = - sunDir.xz / max( length( sunDir.xz ), 1e-4 ); float lee = dot( d.xz, away ) * far;
    float shadow = smoothstep( .1, .5, dot( n.xz, away ) ) * smoothstep( -.1, .1, lee ) * ( 1. - smoothstep( .8, 1.3, lee ) ) * ( 1. - smoothstep( 1.5, 4., own ) );
    road *= 1. - max( .75 * exp( - own / .5 ), .78 * shadow * sunny );
    seen = mix( road, seen, smoothstep( - edge, edge, d.y ) );
  }
  return seen;
}`

export class Mirror {
  private world: World
  private sky: SkyUniforms
  private bytes = new Uint8Array(W * H * 4)
  private ground = new Uint8Array(N * N * 4)
  private seen: ReturnType<typeof surroundings> | null = null
  /** What is painted already: columns of the town, then rows of the road. */ private next = W + N
  /** Where the newest picture is painted from, in scene coordinates, and the metre the road is centred on. */ private at =
    new THREE.Vector3(1e9)
  private mid = new THREE.Vector2()
  /** Where the viewer stood then. */ private from = new THREE.Vector3(1e9)
  private around: Around = { columns: [], trees: [] }
  /** Which blocks are around it. */ private key = ''
  /** A block has come or gone. */ private stale = true
  private fading = 0
  private last = 0
  /** Everything at once and without fading, for pictures. */ instant = false
  constructor(world: World, sky: SkyUniforms) {
    this.world = world
    this.sky = sky
    world.onChange.add(() => {
      this.stale = true
    })
  }
  /** Every frame, with the camera's place in the scene. Takes about half a millisecond while there is something to paint. */
  update(eye: THREE.Vector3) {
    const now = performance.now(),
      dt = Math.min(0.1, (now - this.last) / 1000),
      [a, b] = town.townAt.value
    this.last = now
    if (this.fading > 0) {
      this.fading = Math.max(0, this.fading - dt / 0.25)
      b.w = 1 - this.fading
      if (!this.fading) {
        // the new picture becomes the first one
        const t = town.townA.value
        town.townA.value = town.townB.value
        town.townB.value = t
        a.copy(b).setW(1)
        b.w = 0
      }
    }
    const first = this.instant || this.at.x > 1e8
    if (first) this.fading = b.w = 0
    if (this.next >= W + N) {
      if (this.fading || !this.look(eye)) return
      this.next = 0
    }
    while (this.next < W + N && (first || performance.now() - now < 0.5)) {
      if (this.next < W) this.seen!.panorama(this.bytes, W, H, this.next, this.next + 16)
      else this.seen!.road(this.ground, N, this.next - W, Math.min(N, this.next - W + 8))
      this.next += this.next < W ? 16 : 8
    }
    if (this.next < W + N || this.fading) return
    const show = (t: THREE.DataTexture, bytes: Uint8Array) => {
      ;(t.image.data as Uint8Array).set(bytes)
      t.needsUpdate = true
    }
    show(town.roadMap.value, this.ground)
    town.roadAt.value.copy(this.mid)
    show(first ? town.townA.value : town.townB.value, this.bytes)
    ;(first ? a : b).set(this.at.x, this.at.y, this.at.z, +first)
    if (!first) this.fading = 1
  }
  /** Whether it is time for new pictures; if so, gets ready for them. */
  private look(eye: THREE.Vector3): boolean {
    const near = Math.hypot(eye.x - this.from.x, eye.z - this.from.z) < 2.5
    if (near && !this.stale) return false
    this.stale = false
    const [e, n] = this.world.map(eye),
      b = this.world.blockAt(e, n)
    if (!b?.columns) return false
    const nine = Array.from({ length: 9 }, (_, i) =>
        this.world.blockAt(b.e + ((i % 3) - 1) * COLS + 125, b.n + (Math.floor(i / 3) - 1) * COLS + 125),
      ),
      key = b.id + nine.map(o => +!!o?.columns).join('')
    if (key === this.key && near) return false
    if (key !== this.key) this.around = { columns: joined(nine.map(o => o?.columns)), trees: nine.map(o => o?.trees) }
    this.key = key
    const x = e - b.e,
      y = n - b.n,
      { sunDir: d, sunLight: l, skyAmbient: s } = this.sky,
      height = (of: ArrayLike<number>, dx: number, dy: number) => {
        const [i, j] = [x + dx, y + dy].map(v => Math.max(0, Math.min(COLS - 1, Math.floor(v))))
        return of[j * COLS + i]
      }
    // from the highest ground near by: somebody above a river looks at cars on the quay
    let z = 0
    for (let i = -8; i <= 8; i += 2) for (let j = -8; j <= 8; j += 2) z = Math.max(z, height(b.columns.ground, i, j) * STEP + 1)
    // whoever leans on a wall can share a square metre with it, and would look out through the back of the house: so take a step into the open
    let dx = 0,
      dy = 0,
      least = 3
    for (let i = -2; i <= 2; i++)
      for (let j = -2; j <= 2; j++) {
        const far = Math.hypot(i, j)
        if (far >= least || height(b.columns.top, i, j) * STEP - z > 0.6) continue
        ;[dx, dy, least] = [i, j, far]
      }
    this.from.copy(eye)
    this.at.set(eye.x + dx, z, eye.z - dy)
    this.mid.set(eye.x - x + Math.floor(x + dx), eye.z + y - Math.floor(y + dy))
    this.seen = surroundings({
      x: x + dx + COLS,
      y: y + dy + COLS,
      z,
      around: this.around,
      sun: { dir: [d.value.x, -d.value.z, d.value.y], light: l.value.toArray() },
      sky: s.value.toArray(),
    })
    return true
  }
}
