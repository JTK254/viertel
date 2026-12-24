// Sky dome, sunlight with three shadow cascades, and the light the sky throws on everything.
import * as THREE from 'three'
import { skyOf } from '../kit/light.ts'
import type { Start } from './lightworker.ts'

/** The one moment the city stands still at: 23 April, 10:33 in the morning. The sun stands half to the side of the Schloss front then, so it
 *  is lit and still has form, and there is a photo from that minute to compare with. Shadows, light thrown back by walls, sky, haze and
 *  reflections all read it here. The sky is a photographed one from another day, see `bend` and the numbers for sun and sky. */
export const MOMENT = {
  /** Where the sun stands: compass direction and degrees above the horizon. */ bearing: 122,
  elevation: 37.3,
  /** Sunlight against what the sky picture holds. Its many bright clouds leave too little between sun and shade for a clear morning. */
  sun: [1.46, 1.34, 1.24],
  /** The same for the light from the sky, */ sky: 0.96,
  /** its white balance: cameras balance for daylight, without this everything in the shade turns blue. A little blue has to stay. */
  white: [1.1, 1.01, 0.88],
  /** and how bright the sky itself is shown and mirrored. */ show: 1.15,
  /** How fast the air swallows what is far away, per metre, */ haze: 0.0006,
  /** and what colour it takes on, against the light of the sky. */ mist: [0.28, 0.33, 0.33],
}

export type SkyUniforms = {
  skyMap: { value: THREE.Texture | null }
  skyTurn: { value: number }
  skyCover: { value: number }
  /** Squeezes the picture towards the horizon, so that the sun in it stands as high as the one that throws the shadows. */
  skyBend: { value: number }
  skyGain: { value: number }
  skyAmbient: { value: THREE.Color }
  /** Towards the sun, in scene coordinates, and what a surface facing it receives. */ sunDir: { value: THREE.Vector3 }
  sunLight: { value: THREE.Color }
}
/** Finds a direction in the sky picture and turns its bytes back into light. */
export const SKY_LOOK = /* glsl */ `
uniform sampler2D skyMap; uniform float skyTurn, skyCover, skyBend, skyGain; uniform vec3 skyAmbient;
vec2 skyUv( vec3 d ) { return vec2( atan( d.x, - d.z ) / 6.2831853 + skyTurn, 1. - min( pow( acos( clamp( d.y, -1., 1. ) ) / 1.5707963, skyBend ) * .5 / skyCover, .985 ) ); }
vec3 skyLight( vec3 v ) { v = pow( v, vec3( 2.2 ) ); return v / max( 1. - v, vec3( .004 ) ); }
vec3 skyShown( vec3 v ) { v = skyLight( v ); return v * skyGain * mix( vec3( 1. ), vec3( .72, 1.08, .97 ), clamp( 1.3 * ( 1. - v.r / max( v.b, .001 ) ), 0., 1. ) ); } // the blue of the photo leans towards violet`
export type SkyInfo = {
  cover: number
  elevation: number
  sun: number[]
  sky: number[]
  /** The sky without the sun as 24 × 8 squares, from the horizon up; the sun stands between columns 11 and 12. */ dome: number[]
}

/** The three shadow maps: each covers `r` metres in every direction from a point `ahead` metres in front of the viewer. What is on layer
 *  1, 2 or 3 is drawn into only one of them, and nowhere else. */
export const CASCADES = [
  { r: 22, ahead: 10 },
  { r: 85, ahead: 47 },
  { r: 300, ahead: 165 },
]
/** The depths they hold, in metres. */
const NEAR = 1,
  FAR = 900
// Three cascades share one sun. three.js would light the scene once per cascade; this picks the right shadow map instead.
const chunk = THREE.ShaderChunk as Record<string, string>
/** The sun is no point: a shadow is sharp where it starts and gets softer with the distance to what throws it. A few looks into the map find how
 *  far that is, more of them make the edge. Every pixel turns the pattern a little, so that no steps show. Only for the highest picture level. */
const SOFT = /* glsl */ `
#ifdef LEAVES // many layers over each other, and nobody sees the edge of a shadow in there
const int FIND = 2, EDGE = 3;
#else
const int FIND = 12, EDGE = 16;
#endif
vec2 spiral( int i, float n, float turn ) { float a = float( i ) * 2.39996323 + turn; return vec2( cos( a ), sin( a ) ) * sqrt( ( float( i ) + .5 ) / n ); }
float softShadow( sampler2D map, vec3 p, float bias, float wide, float least ) { // wide: metres across the map, least: smallest blur in metres
  p.z += bias; if ( p.z > 1. ) return 1.;
  float turn = 6.2831853 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ), most = .07 + least, z = 0., n = 0., s = 0.;
  for ( int i = 0; i < FIND; i ++ ) { float d = textureLod( map, p.xy + spiral( i, float( FIND ), turn ) * most / wide, 0. ).r; if ( d < p.z ) { z += d; n ++; } }
  if ( n < .5 ) return 1.; if ( n > float( FIND ) - .5 ) return 0.;
  float r = clamp( ( p.z - z / n ) * DEEP * .0018, least, most ), slope = r * .9 / DEEP; // less soft than under the real sun: with so few and big leaves nothing would be left of their pattern
  for ( int i = 0; i < EDGE; i ++ ) s += step( p.z - slope, textureLod( map, p.xy + spiral( i, float( EDGE ), turn + 1.7 ) * r / wide, 0. ).r );
  float open = 1. - n / float( FIND ); // a gap so small that only one or two looks find it would turn into bright dots: fade it, and small shadows in the sun as well
  return mix( s / float( EDGE ), 1., smoothstep( .65, 1., open ) ) * smoothstep( 0., .35, open );
}`
/** Sheet metal is smooth: the grain of the other filters shows on it as a weave, and where the sun only grazes it, their looks fall below the metal
 *  itself. This one is even, a tent four texels wide, and every look compares with the depth the metal has at that place. */
const EVEN = /* glsl */ `
vec2 lean; // how much farther from the sun the surface lies, per metre across the map
void leaning( vec3 n, vec3 sun ) { vec3 x = normalize( cross( viewMatrix[ 1 ].xyz, sun ) ); lean = vec2( dot( n, x ), dot( n, cross( sun, x ) ) ) / ( max( dot( n, sun ), .12 ) * DEEP ); }
#ifdef SHADOWMAP_TYPE_BASIC
float evenShadow( sampler2D map, vec3 p, float bias, float size, float wide ) {
  vec2 at = p.xy * size, first = floor( at + .5 ) - 1.5, tilt = lean * wide / size; float s = 0.; p.z += bias;
  for ( int i = 0; i < 16; i ++ ) { vec2 c = first + vec2( i % 4, i / 4 ), w = 2. - abs( c - at ); s += w.x * w.y * step( p.z + dot( tilt, c - at ), textureLod( map, c / size, 0. ).r ); }
  return s / 16.;
}
#else
float evenShadow( sampler2DShadow map, vec3 p, float bias, float size, float wide ) { // the same tent out of four looks that each mix four texels
  vec2 at = p.xy * size, base = floor( at + .5 ), f = at + .5 - base, wa = 3. - 2. * f, wb = 1. + 2. * f, a = base - 1.5 + ( 2. - f ) / wa, b = base + .5 + f / wb, tilt = lean * wide / size; p.z += bias;
  #define LOOK( u, v ) texture( map, vec3( vec2( u, v ) / size, p.z + dot( tilt, vec2( u, v ) - at ) ) )
  return ( wa.y * ( wa.x * LOOK( a.x, a.y ) + wb.x * LOOK( b.x, a.y ) ) + wb.y * ( wa.x * LOOK( a.x, b.y ) + wb.x * LOOK( b.x, b.y ) ) ) / 16.;
}
#endif`
const DEEP = (FAR - NEAR).toFixed(1)
chunk.shadowmap_pars_fragment = chunk.shadowmap_pars_fragment.replace(
  /#endif\s*$/,
  `
#if NUM_DIR_LIGHT_SHADOWS > 2
#ifdef PAINTABLE
${EVEN.replaceAll('DEEP', DEEP)}
#define CASCADE( i ) evenShadow( directionalShadowMap[ i ], vDirectionalShadowCoord[ i ].xyz, directionalLightShadows[ i ].shadowBias, directionalLightShadows[ i ].shadowMapSize.x, i == 0 ? ${2 * CASCADES[0].r}. : i == 1 ? ${2 * CASCADES[1].r}. : ${2 * CASCADES[2].r}. )
#elif defined( SHADOWMAP_TYPE_BASIC )
${SOFT.replaceAll('DEEP', DEEP)}
#define CASCADE( i ) softShadow( directionalShadowMap[ i ], vDirectionalShadowCoord[ i ].xyz, directionalLightShadows[ i ].shadowBias, i == 0 ? ${2 * CASCADES[0].r}. : i == 1 ? ${2 * CASCADES[1].r}. : ${2 * CASCADES[2].r}., i == 0 ? .014 : i == 1 ? .05 : .3 )
#else
#define CASCADE( i ) getShadow( directionalShadowMap[ i ], directionalLightShadows[ i ].shadowMapSize, directionalLightShadows[ i ].shadowIntensity, directionalLightShadows[ i ].shadowBias, directionalLightShadows[ i ].shadowRadius, vDirectionalShadowCoord[ i ] )
#endif
float sunShadow() {
  vec3 a = vDirectionalShadowCoord[ 0 ].xyz, b = vDirectionalShadowCoord[ 1 ].xyz, c = vDirectionalShadowCoord[ 2 ].xyz;
  vec2 ea = abs( a.xy * 2. - 1. ), eb = abs( b.xy * 2. - 1. ), ec = abs( c.xy * 2. - 1. ); float ma = max( ea.x, ea.y ), mb = max( eb.x, eb.y ), mc = max( ec.x, ec.y ), s = 1.;
  if ( ma < 1. ) { s = CASCADE( 0 ); if ( ma > .86 ) s = mix( s, CASCADE( 1 ), ( ma - .86 ) / .14 ); }
  else if ( mb < 1. ) { s = CASCADE( 1 ); if ( mb > .86 ) s = mix( s, CASCADE( 2 ), ( mb - .86 ) / .14 ); }
  else if ( mc < 1. ) s = mix( CASCADE( 2 ), 1., smoothstep( .85, 1., mc ) );
  return s;
}
#endif
#endif`,
)
chunk.lights_fragment_begin = chunk.lights_fragment_begin.replace(
  /#if \( NUM_DIR_LIGHTS > 0 \) && defined\( RE_Direct \)[\s\S]*?#pragma unroll_loop_end\s*#endif/,
  `#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
  getDirectionalLightInfo( directionalLights[ 0 ], directLight );
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 2
  if ( receiveShadow && dot( geometryNormal, directLight.direction ) > 0. ) {
    #ifdef PAINTABLE
    leaning( nonPerturbedNormal, directLight.direction );
    #endif
    directLight.color *= sunShadow();
  }
  #endif
  RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,
)
// one bad pixel would be spread over half the screen by the bloom
chunk.opaque_fragment = chunk.opaque_fragment.replace(
  'gl_FragColor = vec4( outgoingLight, diffuseColor.a );',
  'gl_FragColor = vec4( outgoingLight.r >= 0. && outgoingLight.g >= 0. && outgoingLight.b >= 0. ? min( outgoingLight, vec3( 24. ) ) : vec3( 0. ), diffuseColor.a );',
)
if (!chunk.opaque_fragment.includes('24.')) console.warn('the three.js output chunk changed, bright pixels are not capped')
if (!chunk.lights_fragment_begin.includes('sunShadow'))
  console.warn('sun cascades: the three.js light chunk changed, shadows will be wrong')

/** The two directions across the sunlight, for a sun in direction `z`: the axes of the shadow maps. */
export const across = (z: THREE.Vector3) => {
  const x = new THREE.Vector3(0, 1, 0).cross(z).normalize()
  return [x, z.clone().cross(x)] as const
}
/** The power that moves the sun of the picture to the height it has to have. The horizon and the point overhead stay where they are. */
const bendOf = (info: SkyInfo) => Math.log(1 - info.elevation / 90) / Math.log(1 - MOMENT.elevation / 90)
/** Sun and sky as kit/light.ts wants them. */
export function lightOf(info: SkyInfo): Start {
  const { bearing } = MOMENT,
    bend = bendOf(info),
    e = (MOMENT.elevation * Math.PI) / 180,
    b = (bearing * Math.PI) / 180,
    white = MOMENT.white.map(w => w * MOMENT.sky),
    look = (x: number, y: number, z: number) => {
      const u = ((Math.atan2(x, y) / (2 * Math.PI) + 0.5 - bearing / 360 + 2) % 1) * 24 + 23.5,
        v = Math.max(0, Math.min(6.999, (1 - (Math.acos(z) / (Math.PI / 2)) ** bend) * 8 - 0.5)),
        i = Math.floor(u),
        j = Math.floor(v),
        at = (i: number, j: number, c: number) => info.dome[(j * 24 + (i % 24)) * 3 + c]
      return white.map((w, c) => {
        const a = at(i, j, c) * (1 - u + i) + at(i + 1, j, c) * (u - i),
          b = at(i, j + 1, c) * (1 - u + i) + at(i + 1, j + 1, c) * (u - i)
        return w * (a * (1 - v + j) + b * (v - j))
      })
    }
  return {
    sky: skyOf(64, look),
    first: skyOf(32, look),
    sun: { dir: [Math.cos(e) * Math.sin(b), Math.cos(e) * Math.cos(b), Math.sin(e)], light: info.sun.map((v, c) => v * MOMENT.sun[c]) },
  }
}
export class Sky {
  uniforms: SkyUniforms = {
    skyMap: { value: null },
    skyTurn: { value: 0 },
    skyCover: { value: 0.53 },
    skyBend: { value: 1 },
    skyGain: { value: MOMENT.show },
    skyAmbient: { value: new THREE.Color(1, 1, 1) },
    sunDir: { value: new THREE.Vector3(0, 1, 0) },
    sunLight: { value: new THREE.Color(1, 1, 1) },
  }
  dome: THREE.Mesh
  lights: THREE.DirectionalLight[] = []
  dir = this.uniforms.sunDir.value
  env: THREE.Texture | null = null
  light!: Start
  private last = [new THREE.Vector3(1e9), new THREE.Vector3(1e9), new THREE.Vector3(1e9)]
  private frame = 0
  scene: THREE.Scene
  constructor(scene: THREE.Scene, sizes: number[]) {
    this.scene = scene
    this.dome = new THREE.Mesh(
      new THREE.SphereGeometry(1, 48, 24),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        depthTest: true,
        uniforms: this.uniforms as any,
        vertexShader:
          'varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * mat4( mat3( viewMatrix ) ) * vec4( position * 1000., 1. ); gl_Position = p.xyww; }',
        fragmentShader: `varying vec3 vD; ${SKY_LOOK}
void main() { vec3 d = normalize( vD ); vec2 uv = skyUv( d ); vec3 v = skyShown( textureGrad( skyMap, uv, vec2( dFdx( d.x ), 0. ) * .16, vec2( 0., dFdy( uv.y ) ) ).rgb ); v = mix( v, skyAmbient * vec3( ${MOMENT.mist.join(', ')} ), smoothstep( .02, -.06, d.y ) ); gl_FragColor = vec4( min( v, vec3( 40. ) ), 1. ); }`,
      }),
    )
    this.dome.frustumCulled = false
    this.dome.renderOrder = -1
    scene.add(this.dome)
    for (let i = 0; i < 3; i++) {
      const l = new THREE.DirectionalLight('#fff', 1)
      l.castShadow = true
      l.shadow.mapSize.set(sizes[i], sizes[i])
      l.shadow.bias = [-0.00012, -0.0002, -0.0004][i]
      l.shadow.normalBias = [0.02, 0.06, 0.2][i]
      l.shadow.radius = [1.6, 1.3, 1][i]
      l.shadow.autoUpdate = false
      const c = l.shadow.camera,
        { r } = CASCADES[i]
      c.layers.enable(1 + i)
      c.left = c.bottom = -r
      c.right = c.top = r
      c.near = NEAR
      c.far = FAR
      c.updateProjectionMatrix()
      scene.add(l, l.target)
      this.lights.push(l)
    }
  }
  async load(renderer: THREE.WebGLRenderer, base: string) {
    const [info, tex] = await Promise.all([
      fetch(`${base}sky/day.json`).then(r => r.json() as Promise<SkyInfo>),
      new THREE.TextureLoader().loadAsync(`${base}sky/day.webp`),
    ])
    tex.colorSpace = THREE.NoColorSpace
    tex.wrapS = THREE.RepeatWrapping
    tex.generateMipmaps = true
    tex.minFilter = THREE.LinearMipmapLinearFilter
    this.light = lightOf(info)
    const u = this.uniforms,
      { sun, sky } = this.light,
      [east, north, up] = sun.dir
    u.skyMap.value = tex
    u.skyCover.value = info.cover
    u.skyBend.value = bendOf(info)
    u.skyTurn.value = 0.5 - MOMENT.bearing / 360
    u.skyAmbient.value.setRGB(sky.up[0], sky.up[1], sky.up[2])
    this.dir.set(east, up, -north)
    u.sunLight.value.setRGB(sun.light[0], sun.light[1], sun.light[2])
    for (const l of this.lights) {
      l.color.copy(u.sunLight.value)
      l.intensity = 1
    }
    // light from the sky: a small panorama without the sun, ground colour below the horizon
    const pm = new THREE.PMREMGenerator(renderer),
      s = new THREE.Scene(),
      ground = new THREE.Color().setRGB(...(sun.light.map((v, c) => (sky.up[c] + v * up) / Math.PI) as [number, number, number])),
      white = new THREE.Vector3(...MOMENT.white).multiplyScalar(MOMENT.sky)
    s.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(50, 64, 32),
        new THREE.ShaderMaterial({
          side: THREE.BackSide,
          uniforms: { ...u, ground: { value: ground }, white: { value: white } } as any,
          vertexShader:
            'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }',
          fragmentShader: `varying vec3 vD; uniform vec3 ground, white; ${SKY_LOOK}
void main() { vec3 d = normalize( vD ), v = min( skyLight( textureLod( skyMap, skyUv( d ), 3. ).rgb ), vec3( 3.5 ) ) * white; gl_FragColor = vec4( mix( v, ground * vec3( .15, .145, .12 ), smoothstep( .03, -.03, d.y ) ), 1. ); }`,
        }),
      ),
    )
    this.env = pm.fromScene(s, 0, 0.1, 100).texture
    this.scene.environment = this.env
    pm.dispose()
  }
  /** Moves the cascades along with the viewer, in whole texels so edges do not crawl. Wide ones refresh rarely. */
  update(focus: THREE.Vector3, forward: THREE.Vector3) {
    this.frame++
    this.lights.forEach((l, i) => {
      const { r, ahead } = CASCADES[i],
        c = focus.clone().addScaledVector(forward, ahead),
        moved = c.distanceTo(this.last[i])
      if ((i === 1 && this.frame % 2 && moved < 8) || (i === 2 && this.frame % 12 !== 5 && moved < 40)) return
      const texel = (2 * r) / l.shadow.mapSize.x,
        z = this.dir,
        [x, y] = across(z),
        a = Math.round(c.dot(x) / texel) * texel,
        b = Math.round(c.dot(y) / texel) * texel
      l.target.position.copy(x).multiplyScalar(a).addScaledVector(y, b).addScaledVector(z, c.dot(z))
      l.position.copy(l.target.position).addScaledVector(z, 420)
      l.target.updateMatrixWorld()
      l.updateMatrixWorld()
      l.shadow.needsUpdate = true
      this.last[i].copy(c)
    })
  }
  refresh() {
    this.last.forEach(v => v.setScalar(1e9))
    this.frame = 4
  }
}
