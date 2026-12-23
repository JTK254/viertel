// Sky dome, sunlight with three shadow cascades, and the light the sky throws on everything.
import * as THREE from 'three'
import { skyOf } from '../kit/light.ts'
import type { Start } from './lightworker.ts'

export type SkyUniforms = {
  skyMap: { value: THREE.Texture | null }
  skyTurn: { value: number }
  skyCover: { value: number }
  skyGain: { value: number }
  skyAmbient: { value: THREE.Color }
}
export type SkyInfo = {
  cover: number
  elevation: number
  sun: number[]
  sky: number[]
  /** The sky without the sun as 24 × 8 squares, from the horizon up; the sun stands between columns 11 and 12. */ dome: number[]
}

// Three cascades share one sun. three.js would light the scene once per cascade; this picks the right shadow map instead.
const chunk = THREE.ShaderChunk as Record<string, string>
chunk.shadowmap_pars_fragment = chunk.shadowmap_pars_fragment.replace(
  /#endif\s*$/,
  `
#if NUM_DIR_LIGHT_SHADOWS > 2
float sunShadow() {
  vec3 a = vDirectionalShadowCoord[ 0 ].xyz, b = vDirectionalShadowCoord[ 1 ].xyz, c = vDirectionalShadowCoord[ 2 ].xyz;
  vec2 ea = abs( a.xy * 2. - 1. ), eb = abs( b.xy * 2. - 1. ), ec = abs( c.xy * 2. - 1. ); float ma = max( ea.x, ea.y ), mb = max( eb.x, eb.y ), mc = max( ec.x, ec.y ), s = 1.;
  #define CASCADE( i ) getShadow( directionalShadowMap[ i ], directionalLightShadows[ i ].shadowMapSize, directionalLightShadows[ i ].shadowIntensity, directionalLightShadows[ i ].shadowBias, directionalLightShadows[ i ].shadowRadius, vDirectionalShadowCoord[ i ] )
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
  if ( receiveShadow && dot( geometryNormal, directLight.direction ) > 0. ) directLight.color *= sunShadow();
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

/** Cameras balance for daylight; without this, everything in the shade turns blue. */
const WHITE = [1.2, 1.02, 0.76]
/** Sun and sky as kit/light.ts wants them, for a sun in compass direction `bearing`. */
export function lightOf(info: SkyInfo, bearing: number): Start {
  const e = (info.elevation * Math.PI) / 180,
    b = (bearing * Math.PI) / 180,
    look = (x: number, y: number, z: number) => {
      const u = ((Math.atan2(x, y) / (2 * Math.PI) + 0.5 - bearing / 360 + 2) % 1) * 24 + 23.5,
        v = Math.max(0, Math.min(6.999, (Math.asin(z) / Math.PI) * 16 - 0.5)),
        i = Math.floor(u),
        j = Math.floor(v),
        at = (i: number, j: number, c: number) => info.dome[(j * 24 + (i % 24)) * 3 + c]
      return WHITE.map((w, c) => {
        const a = at(i, j, c) * (1 - u + i) + at(i + 1, j, c) * (u - i),
          b = at(i, j + 1, c) * (1 - u + i) + at(i + 1, j + 1, c) * (u - i)
        return w * (a * (1 - v + j) + b * (v - j))
      })
    }
  return {
    sky: skyOf(64, look),
    first: skyOf(32, look),
    sun: { dir: [Math.cos(e) * Math.sin(b), Math.cos(e) * Math.cos(b), Math.sin(e)], light: info.sun },
  }
}
export class Sky {
  uniforms: SkyUniforms = {
    skyMap: { value: null },
    skyTurn: { value: 0 },
    skyCover: { value: 0.53 },
    skyGain: { value: 1 },
    skyAmbient: { value: new THREE.Color(1, 1, 1) },
  }
  dome: THREE.Mesh
  lights: THREE.DirectionalLight[] = []
  dir = new THREE.Vector3()
  env: THREE.Texture | null = null
  light!: Start
  private radii = [22, 85, 300]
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
        fragmentShader: `varying vec3 vD; uniform sampler2D skyMap; uniform float skyTurn, skyCover, skyGain; uniform vec3 skyAmbient;
void main() { vec3 d = normalize( vD ); float a = atan( d.x, - d.z ) / 6.2831853 + skyTurn, e = acos( clamp( d.y, -1., 1. ) ) / 3.14159265 / skyCover; vec2 uv = vec2( a, 1. - min( e, .985 ) );
vec3 v = pow( textureGrad( skyMap, uv, vec2( dFdx( d.x ), 0. ) * .16, vec2( 0., dFdy( uv.y ) ) ).rgb, vec3( 2.2 ) ); v = v / max( 1. - v, vec3( .004 ) ) * skyGain; v = mix( v, skyAmbient * vec3( .30, .33, .36 ), smoothstep( .02, -.06, d.y ) ); gl_FragColor = vec4( min( v, vec3( 40. ) ), 1. ); }`,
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
        r = this.radii[i]
      c.left = c.bottom = -r
      c.right = c.top = r
      c.near = 1
      c.far = 900
      c.updateProjectionMatrix()
      scene.add(l, l.target)
      this.lights.push(l)
    }
  }
  /** `bearing`: compass direction the sun stands in. */
  async load(renderer: THREE.WebGLRenderer, base: string, bearing: number) {
    const [info, tex] = await Promise.all([
      fetch(`${base}sky/day.json`).then(r => r.json() as Promise<SkyInfo>),
      new THREE.TextureLoader().loadAsync(`${base}sky/day.webp`),
    ])
    tex.colorSpace = THREE.NoColorSpace
    tex.wrapS = THREE.RepeatWrapping
    tex.generateMipmaps = true
    tex.minFilter = THREE.LinearMipmapLinearFilter
    this.light = lightOf(info, bearing)
    const u = this.uniforms,
      gain = 1
    u.skyMap.value = tex
    u.skyCover.value = info.cover
    u.skyGain.value = gain
    u.skyTurn.value = 0.5 - bearing / 360
    u.skyAmbient.value.setRGB(info.sky[0] * WHITE[0], info.sky[1] * WHITE[1], info.sky[2] * WHITE[2])
    const e = THREE.MathUtils.degToRad(info.elevation),
      b = THREE.MathUtils.degToRad(bearing)
    this.dir.set(Math.cos(e) * Math.sin(b), Math.sin(e), -Math.cos(e) * Math.cos(b))
    for (const l of this.lights) {
      l.color.setRGB(info.sun[0], info.sun[1], info.sun[2])
      l.intensity = 1
    }
    // light from the sky: a small panorama without the sun, ground colour below the horizon
    const pm = new THREE.PMREMGenerator(renderer),
      s = new THREE.Scene(),
      ground = new THREE.Color(
        info.sky[0] + info.sun[0] * 0.74,
        info.sky[1] + info.sun[1] * 0.74,
        info.sky[2] + info.sun[2] * 0.74,
      ).multiplyScalar(1 / Math.PI)
    s.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(50, 64, 32),
        new THREE.ShaderMaterial({
          side: THREE.BackSide,
          uniforms: { ...u, ground: { value: ground } } as any,
          vertexShader:
            'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }',
          fragmentShader: `varying vec3 vD; uniform sampler2D skyMap; uniform float skyTurn, skyCover; uniform vec3 ground; void main() { vec3 d = normalize( vD ); float a = atan( d.x, - d.z ) / 6.2831853 + skyTurn, e = acos( clamp( d.y, -1., 1. ) ) / 3.14159265 / skyCover; vec3 v = pow( textureLod( skyMap, vec2( a, 1. - min( e, .985 ) ), 3. ).rgb, vec3( 2.2 ) ); v = min( v / max( 1. - v, vec3( .004 ) ), vec3( 3.5 ) ) * vec3( ${WHITE} ); gl_FragColor = vec4( mix( v, ground * vec3( .15, .145, .12 ), smoothstep( .03, -.03, d.y ) ), 1. ); }`,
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
      const r = this.radii[i],
        c = focus.clone().addScaledVector(forward, r * (i ? 0.55 : 0.45)),
        moved = c.distanceTo(this.last[i])
      if ((i === 1 && this.frame % 2 && moved < 8) || (i === 2 && this.frame % 12 !== 5 && moved < 40)) return
      const texel = (2 * r) / l.shadow.mapSize.x,
        z = this.dir,
        x = new THREE.Vector3(0, 1, 0).cross(z).normalize(),
        y = z.clone().cross(x),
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
