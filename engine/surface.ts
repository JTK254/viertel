// The one material for everything opaque, plus the geometry format it reads.
import * as THREE from 'three'
import type { Packed } from '../kit/mesh.ts'
import { LAYER, MAT_NAMES, matDef, type MatName } from '../kit/materials.ts'
import type { Layers } from './textures.ts'
import { SKY_LOOK, type SkyUniforms } from './sky.ts'
import { WEAR_APPLY, WEAR_LOOK, wearMap, wearOf } from './wear.ts'

const NATURAL: MatName[] = ['grass', 'forest', 'soil', 'gravel', 'compacted', 'asphalt', 'asphalt-old', 'foliage'] // sampled twice at different scales to hide repeats
export const INFO = Array.from(MAT_NAMES, (_, i) => {
  const n = MAT_NAMES[i],
    d = n ? matDef(n) : null
  return new THREE.Vector4(
    d?.metal ?? 0,
    n === 'glow' ? 1 : 0,
    n && NATURAL.includes(n) ? 1 : 0,
    n === 'grass' || n === 'foliage' || n === 'forest' ? 1 : 0,
  )
})

/** The surroundings as a shiny surface mirrors them: sky above, the far side of the street below. */
export const REFLECT = /* glsl */ `${SKY_LOOK}
vec3 skyAt( vec3 d ) { return skyShown( textureLod( skyMap, skyUv( d ), 0. ).rgb ); } // d: world direction, y up
vec3 around( vec3 d ) {
  float a = atan( d.x, d.z ), top = .13 + .1 * h21( vec2( floor( a * 9. ), 3. ) ) + .05 * vnoise( vec2( a * 26., 1. ) );
  vec3 s = skyAt( normalize( vec3( d.x, max( d.y, .02 ), d.z ) ) ), town = skyAmbient * mix( vec3( .10, .085, .07 ), vec3( .16, .14, .12 ), h21( vec2( floor( a * 9. ), 9. ) ) );
  return mix( town, s, smoothstep( top - .015, top + .015, d.y ) );
}`
export const NOISE = /* glsl */ `
float h21( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
float vnoise( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( h21( i ), h21( i + vec2( 1, 0 ) ), f.x ), mix( h21( i + vec2( 0, 1 ) ), h21( i + vec2( 1, 1 ) ), f.x ), f.y ); }
`
export type SurfaceOpts = { decal?: boolean; /** Instanced colour for white lacquer, and mirror-like paint. */ paintable?: boolean }
export function surfaceMaterial(layers: Layers, o: SurfaceOpts = {}, sky?: SkyUniforms): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 })
  if (o.decal) {
    m.polygonOffset = true
    m.polygonOffsetFactor = -2
    m.polygonOffsetUnits = -4
  }
  m.defines = { ...m.defines, ...(o.decal ? { DECAL: 1 } : {}), ...(o.paintable ? { PAINTABLE: 1 } : {}) }
  m.onBeforeCompile = s => {
    s.uniforms.texA = layers.a
    s.uniforms.texN = layers.n
    s.uniforms.info = { value: INFO }
    s.uniforms.wearMap = { value: wearMap() }
    s.uniforms.wearOf = { value: wearOf }
    if (sky) Object.assign(s.uniforms, sky)
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute vec2 auv; attribute vec4 tint; attribute float wear; varying vec2 vAuv; varying vec3 vTint; flat varying int vLayer; varying vec3 vWp; varying float vWear;
#ifdef PAINTABLE
attribute vec3 ipaint;
#endif`,
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
vAuv = auv; vLayer = int( tint.a * 255. + .5 ); vTint = pow( tint.rgb, vec3( 2.2 ) ); vWear = 1. + wear;
#ifdef PAINTABLE
if ( vLayer == ${LAYER.lacquer} && tint.r > .99 && tint.g > .99 && tint.b > .99 ) vTint = ipaint;
#endif
vec4 wpos = vec4( transformed, 1. );
#ifdef USE_INSTANCING
wpos = instanceMatrix * wpos;
#endif
vWp = ( modelMatrix * wpos ).xyz;`,
      )
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
precision highp sampler2DArray;
uniform sampler2DArray texA, texN; uniform sampler2D wearMap; uniform vec4 info[ ${MAT_NAMES.length} ], wearOf[ ${MAT_NAMES.length} ];
varying vec2 vAuv; varying vec3 vTint; flat varying int vLayer; varying vec3 vWp; varying float vWear;
${NOISE}
vec4 surfN;
#ifdef PAINTABLE
${REFLECT}
#endif`,
      )
      .replace(
        '#include <map_fragment>',
        `
vec4 inf = info[ vLayer ]; vec2 dU = dFdx( vAuv ), dV = dFdy( vAuv );
vec4 surfA = textureGrad( texA, vec3( vAuv, float( vLayer ) ), dU, dV ); surfN = textureGrad( texN, vec3( vAuv, float( vLayer ) ), dU, dV );
#ifndef PAINTABLE
${WEAR_LOOK}
if ( inf.z > .5 ) { // second look at another scale and angle, swapped in by large soft patches
  vec2 u2 = mat2( .82, .57, -.57, .82 ) * vAuv * .47 + .37;
  surfA = mix( surfA, textureGrad( texA, vec3( u2, float( vLayer ) ), dU * .47, dV * .47 ), smoothstep( .35, .65, big.a ) * .8 );
}
#endif
vec3 alb = surfA.rgb * 2.5 * vTint;
#ifndef PAINTABLE
${WEAR_APPLY}
#endif
#ifdef DECAL
if ( vLayer == ${LAYER.plain} ) alb = mix( alb, vec3( .12 ), smoothstep( .5, .85, fine.a * .6 + big.a * .4 ) * .6 ); // paint of road markings, worn off in flakes
#endif
diffuseColor.rgb = alb;`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp( surfN.b, .05, 1. );')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = inf.x;')
      .replace(
        '#include <normal_fragment_maps>',
        `{
  vec3 q0 = dFdx( - vViewPosition ), q1 = dFdy( - vViewPosition ), q1p = cross( q1, normal ), q0p = cross( normal, q0 );
  vec3 T = q1p * dU.x + q0p * dV.x, B = q1p * dU.y + q0p * dV.y; float det = max( dot( T, T ), dot( B, B ) ), sc = det == 0. ? 0. : inversesqrt( det );
  vec2 nn = surfN.rg * 2. - 1.; float nz = sqrt( max( .05, 1. - dot( nn, nn ) ) );
  normal = normalize( T * ( nn.x * sc ) + B * ( nn.y * sc ) + normal * nz );
}`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `if ( inf.y > .5 ) { float most = max( vTint.r, max( vTint.g, vTint.b ) ), least = min( vTint.r, min( vTint.g, vTint.b ) );
  totalEmissiveRadiance += vTint * mix( .3, 1.6, smoothstep( .3, .6, 1. - least / max( most, .01 ) ) ); } // by day a street lamp is off and its pale glass only catches light; signals and the warm lamps of rooms are on`,
      )
      .replace(
        '#include <aomap_fragment>',
        `reflectedLight.indirectDiffuse *= surfN.a; reflectedLight.indirectSpecular *= surfN.a * surfN.a;
if ( inf.w > .5 ) { // leaves and grass scatter light, they do not shine
  reflectedLight.directSpecular *= .05; reflectedLight.indirectSpecular *= .3;
  if ( vLayer == ${LAYER.grass} ) { reflectedLight.directDiffuse *= vec3( 1.13, .98, .95 ); reflectedLight.indirectDiffuse *= vec3( 1.13, .98, .95 ); } // lawns lean towards yellow, like the blades in grass.ts
  if ( vLayer == ${LAYER.foliage} && vTint.g > max( vTint.r, vTint.b ) ) { reflectedLight.directDiffuse *= .5; reflectedLight.indirectDiffuse *= .65; } // half of a hedge is the dark between its leaves
} else if ( vLayer == ${LAYER['roof-slate']} ) { // split stone: nearly black in itself, but with a dull shine that takes on the grey of the sky, also where no sun gets to
  vec3 up = normalize( ( vec4( normal, 0. ) * viewMatrix ).xyz ), eye = normalize( ( vec4( geometryViewDir, 0. ) * viewMatrix ).xyz );
  reflectedLight.directDiffuse *= .55; reflectedLight.directSpecular *= .35; reflectedLight.indirectSpecular = airOn( air, reflect( - eye, up ) ) * ( .1 + .5 * pow( 1. - clamp( dot( eye, up ), 0., 1. ), 5. ) ) * surfN.a;
}
#ifndef PAINTABLE
else if ( lies && wr.w > 0. ) { reflectedLight.directSpecular *= .22; reflectedLight.indirectSpecular *= .45; } // the grain of a street shades its own shine
#endif
#ifdef PAINTABLE
if ( vLayer == ${LAYER.lacquer} ) { // clear coat: sky and skyline mirrored in the paint
  vec3 wn = normalize( ( vec4( normal, 0. ) * viewMatrix ).xyz ), wv = normalize( vWp - cameraPosition ), wr = reflect( wv, wn ); float fr = .045 + .955 * pow( 1. - clamp( - dot( wv, wn ), 0., 1. ), 5. );
  vec3 mir = mix( airOn( air, wr ), wr.y > -.02 ? around( normalize( vec3( wr.x, max( wr.y, .01 ), wr.z ) ) ) : skyAmbient * .12, smoothstep( .3, .8, airShare( air, wr ) ) ); reflectedLight.indirectSpecular = reflectedLight.indirectSpecular * .35 + min( mir, vec3( 5. ) ) * fr * smoothstep( -.5, .1, wr.y );
}
#endif`,
      )
  }
  m.customProgramCacheKey = () => 'surface' + JSON.stringify(o)
  return m
}
export function surfaceGeometry(p: Packed): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(p.pos, 3))
  const nor = new THREE.InterleavedBuffer(p.nor, 4) // the fourth byte says how weathered: -1 like new, 0 as usual, 1 very
  g.setAttribute('normal', new THREE.InterleavedBufferAttribute(nor, 3, 0, true))
  g.setAttribute('wear', new THREE.InterleavedBufferAttribute(nor, 1, 3, true))
  g.setAttribute('auv', new THREE.BufferAttribute(p.uv, 2))
  g.setAttribute('tint', new THREE.BufferAttribute(p.col, 4, true))
  g.setIndex(new THREE.BufferAttribute(p.idx, 1))
  return g
}

const hash2 = (x: number, y: number) => {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
/** Smooth value noise on the processor side, 0 to 1. */
export function noiseAt(x: number, y: number): number {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = x - i,
    v = y - j,
    a = u * u * (3 - 2 * u),
    b = v * v * (3 - 2 * v)
  return (hash2(i, j) * (1 - a) + hash2(i + 1, j) * a) * (1 - b) + (hash2(i, j + 1) * (1 - a) + hash2(i + 1, j + 1) * a) * b
}
