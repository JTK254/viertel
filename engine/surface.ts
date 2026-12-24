// The one material for everything opaque, plus the geometry format it reads.
import * as THREE from 'three'
import type { Packed } from '../kit/mesh.ts'
import { LAYER, MAT_NAMES, matDef, type MatName } from '../kit/materials.ts'
import type { Layers } from './textures.ts'
import { town } from './mirror.ts'
import { DUST, PAINT_LIGHT, PAINT_PARS, PAINT_PARS_VERTEX, PAINT_VERTEX, pixel, SEAM_VERTEX } from './paint.ts'
import { settLook, SETT_PARS, stoneMap } from './setts.ts'
import { SKY_LOOK, type SkyUniforms } from './sky.ts'
import { LAWN_PATCH, WEAR_APPLY, WEAR_LOOK, wearMap, wearOf } from './wear.ts'

const NATURAL: MatName[] = ['grass', 'forest', 'soil', 'gravel', 'compacted', 'asphalt', 'asphalt-old'] // sampled twice at different scales to hide repeats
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
/** Lawns and hedges do not end along a ruler. A narrow strip beside the edge (kit/ground.ts, kit/furnish.ts) is cut into tufts and shoots here:
 *  v says how far a place lies outside. The edge of a lawn wanders by a hand to either side, and where it falls back it leaves soil. Far away
 *  the cut is even, so that nothing flickers. */
const FRINGE = /* glsl */ `if ( vLayer == ${LAYER.grass} || vLayer == ${LAYER.foliage} ) {
  bool mown = vLayer == ${LAYER.grass}; float size = mown ? ${matDef('grass').size.toFixed(2)} : ${matDef('foliage').size.toFixed(2)}, out_ = vAuv.y * size, u = vAuv.x * size, away = smoothstep( 8., 30., distance( vWp, cameraPosition ) );
  float tuft = textureLod( wearMap, vec2( u * .9, .71 ), 0. ).a, blade = h21( vec2( floor( u * ( mown ? 200. : 60. ) + out_ * ( tuft - .5 ) * 200. ), 5. ) );
  if ( mown ) {
    float edge = .2 * ( textureLod( wearMap, vec2( u * .05, .37 ), 0. ).r - .5 ), reach = edge + mix( ( .012 + .045 * smoothstep( .3, .95, tuft ) ) * ( .2 + blade ), .02, away );
    if ( out_ > max( reach, max( edge, 0. ) + .008 + .035 * textureLod( wearMap, vec2( u * .31, .13 ), 0. ).r ) ) discard;
    alb = mix( alb, vec3( .062, .045, .026 ) * ( .6 + .8 * fine.a ), smoothstep( - .01, .003, out_ - reach ) * .9 );
  } else {
    if ( out_ > mix( .07 * smoothstep( .45, .9, tuft ) * ( .2 + blade ) * ( 1. - 1.5 * abs( fract( u * 60. + out_ * ( tuft - .5 ) * 260. ) - .5 ) ), 0., away ) ) discard;
    alb = vTint * ( .7 + .9 * blade ); // young leaves are paler than the old ones they stand on
  }
}`

export type SurfaceOpts = {
  decal?: boolean
  /** Cars and bicycles: instanced colour for white lacquer, paint and chrome that mirror the town. */ paintable?: boolean
  /** The same, but one can see through it as far as the attribute `veil` says. */ veil?: boolean
  /** 1 while the viewer sits inside the car that is painted with it. */ within?: { value: number }
  /** Cobbles close to the eye stand out: steps with which their relief is felt out, 0 for a flat picture. */ relief?: number
  /** So many pixels are drawn for one of the screen: far cobbles must stay different from each other after they are melted together. */ dense?: number
}
export function surfaceMaterial(layers: Layers, o: SurfaceOpts = {}, sky?: SkyUniforms): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 })
  if (o.decal) {
    m.polygonOffset = true
    m.polygonOffsetFactor = -2
    m.polygonOffsetUnits = -4
  }
  if (o.veil) m.transparent = true
  m.defines = { ...m.defines, ...(o.decal && { DECAL: 1 }), ...(o.paintable && { PAINTABLE: 1 }), ...(o.veil && { VEIL: 1 }) }
  m.onBeforeCompile = s => {
    s.uniforms.texA = layers.a
    s.uniforms.texN = layers.n
    s.uniforms.info = { value: INFO }
    s.uniforms.wearMap = { value: wearMap() }
    s.uniforms.wearOf = { value: wearOf }
    if (sky) Object.assign(s.uniforms, sky, town)
    if (o.paintable) Object.assign(s.uniforms, { within: o.within ?? { value: 0 }, pixel })
    else s.uniforms.stoneMap = { value: stoneMap() }
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute vec2 auv; attribute vec4 tint; attribute float wear; varying vec2 vAuv; varying vec3 vTint; flat varying int vLayer; varying vec3 vWp; varying float vWear;
#ifdef PAINTABLE
${PAINT_PARS_VERTEX}
#endif`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
#ifdef PAINTABLE
${SEAM_VERTEX}
transformed += grow;
int only = int( floor( wear * 127. + .5 ) ), look = int( ipaint.a ); // what another trim or other wheels have shrinks to a point here
if ( only > 0 && ( only < 3 ? look % 2 != only - 1 : look / 2 % 2 != only - 3 ) ) transformed = vec3( 0., .4, 0. );
#endif`,
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
vAuv = auv; vLayer = int( tint.a * 255. + .5 ); vTint = pow( tint.rgb, vec3( 2.2 ) ); vWear = 1. + wear;
#ifdef PAINTABLE
${PAINT_VERTEX}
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
#ifndef PAINTABLE
${LAWN_PATCH}
${SETT_PARS}
#endif`,
      )
      .replace(
        '#include <envmap_physical_pars_fragment>',
        `#include <envmap_physical_pars_fragment>
#ifdef PAINTABLE
${PAINT_PARS}
#endif`,
      )
      .replace(
        '#include <map_fragment>',
        `
vec4 inf = info[ vLayer ]; vec2 uvAt = vAuv;
#ifdef DECAL
if ( vLayer == ${LAYER.grass} ) uvAt = vec2( vWp.x + airAt.x, airAt.y - vWp.z ) / ${matDef('grass').size.toFixed(2)}; // the edge of a lawn goes on with its picture
#endif
vec2 dU = dFdx( uvAt ), dV = dFdy( uvAt );
vec4 surfA = textureGrad( texA, vec3( uvAt, float( vLayer ) ), dU, dV ); surfN = textureGrad( texN, vec3( uvAt, float( vLayer ) ), dU, dV );
#ifndef PAINTABLE
${WEAR_LOOK}
${settLook(o.relief ?? 0, o.dense)}
if ( inf.z > .5 ) { // second look at another scale and angle, swapped in by large soft patches
  float wide = vLayer == ${LAYER.grass} ? .81 : .47; // blades of grass cannot be twice as big next door
  vec2 u2 = mat2( .82, .57, -.57, .82 ) * uvAt * wide + .37;
  surfA = mix( surfA, textureGrad( texA, vec3( u2, float( vLayer ) ), dU * wide, dV * wide ), smoothstep( .35, .65, big.a ) * .8 );
}
#endif
vec3 alb = surfA.rgb * 2.5 * vTint;
#ifdef PAINTABLE
float film = dusted(); if ( vLayer != ${LAYER.lacquer} ) alb = mix( alb, ${DUST}, film );
#else
${WEAR_APPLY}
#endif
#ifdef DECAL
${FRINGE}
if ( vLayer == ${LAYER.plain} ) alb = mix( alb, vec3( .12 ), smoothstep( .5, .85, fine.a * .6 + big.a * .4 ) * .6 ); // paint of road markings, worn off in flakes
#endif
diffuseColor.rgb = alb;
#ifdef VEIL
diffuseColor.a = vVeil;
#endif`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `float roughnessFactor = clamp( surfN.b, .05, 1. );
#ifdef PAINTABLE
if ( vLayer == ${LAYER.plain} ) roughnessFactor = .9; // rubber and grained plastic
#endif`,
      )
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = inf.x;')
      .replace(
        '#include <normal_fragment_maps>',
        `
#ifdef PAINTABLE
if ( vLayer != ${LAYER.lacquer} )
#endif
{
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
        `#ifndef PAINTABLE
reflectedLight.directDiffuse *= settSun; reflectedLight.directSpecular *= settSun;
#endif
reflectedLight.indirectDiffuse *= surfN.a; reflectedLight.indirectSpecular *= surfN.a * surfN.a;
if ( inf.w > .5 ) { // leaves and grass scatter light, they do not shine
  reflectedLight.directSpecular *= .05; reflectedLight.indirectSpecular *= .3;
  if ( vLayer == ${LAYER.foliage} && vTint.g > max( vTint.r, vTint.b ) ) { reflectedLight.directDiffuse *= .5; reflectedLight.indirectDiffuse *= .65; } // half of a hedge is the dark between its leaves
} else if ( vLayer == ${LAYER['roof-slate']} ) { // split stone: nearly black in itself, but with a dull shine that takes on the grey of the sky, also where no sun gets to
  vec3 up = normalize( ( vec4( normal, 0. ) * viewMatrix ).xyz ), eye = normalize( ( vec4( geometryViewDir, 0. ) * viewMatrix ).xyz );
  reflectedLight.directDiffuse *= .55; reflectedLight.directSpecular *= .35; reflectedLight.indirectSpecular = airOn( air, reflect( - eye, up ) ) * ( .1 + .5 * pow( 1. - clamp( dot( eye, up ), 0., 1. ), 5. ) ) * surfN.a;
}
#ifndef PAINTABLE
else if ( lies && wr.w > 0. ) { reflectedLight.directSpecular *= .22; reflectedLight.indirectSpecular *= .45; } // the grain of a street shades its own shine
#endif
#ifdef PAINTABLE
${PAINT_LIGHT}
#endif`,
      )
  }
  m.customProgramCacheKey = () => 'surface' + JSON.stringify({ ...o, within: undefined }) // a uniform does not make another program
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
