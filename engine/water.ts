import * as THREE from 'three'
import type { SkyUniforms } from './sky.ts'
import { NOISE, REFLECT } from './surface.ts'
/** Still, greenish moat water: small ripples, sky and tree line mirrored, bed showing through at the edge. */
export function waterMaterial(sky: SkyUniforms, time: { value: number }): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color: '#20291c', roughness: 0.08, transparent: true, depthWrite: true })
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, sky, { time })
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWp;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWp = ( modelMatrix * vec4( transformed, 1. ) ).xyz;')
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec3 vWp; uniform float time;${NOISE}${REFLECT}
float wave( vec2 p ) { return vnoise( p * 1.3 + time * vec2( .11, .07 ) ) + .5 * vnoise( p * 3.1 - time * vec2( .16, .1 ) ) + .22 * vnoise( p * 7.7 + time * vec2( .3, -.22 ) ); }`,
      )
      .replace(
        '#include <opaque_fragment>',
        `
  vec3 V = normalize( vWp - cameraPosition ); float dist = length( vWp - cameraPosition ), k = .035 / ( 1. + dist * .03 ), e = .09; float w0 = wave( vWp.xz ); vec3 N = normalize( vec3( ( w0 - wave( vWp.xz + vec2( e, 0. ) ) ) / e * k, 1., ( w0 - wave( vWp.xz + vec2( 0., e ) ) ) / e * k ) );
  vec3 R = reflect( V, N ); R.y = abs( R.y ); float a = atan( R.x, R.z ), top = .16 + .12 * vnoise( vec2( a * 5., 2. ) ) + .06 * vnoise( vec2( a * 23., 5. ) ) + .025 * vnoise( vec2( a * 90., 7. ) );
  vec3 trees = skyAmbient * mix( vec3( .035, .05, .02 ), vec3( .075, .095, .035 ), vnoise( vec2( a * 60., R.y * 40. ) ) ), mir = mix( trees, skyAt( normalize( vec3( R.x, max( R.y, .03 ), R.z ) ) ), smoothstep( top - .03, top + .03, R.y ) );
  float fr = .03 + .97 * pow( 1. - clamp( dot( - V, N ), 0., 1. ), 5. ); float duck = smoothstep( .70, .78, vnoise( vWp.xz * .35 ) * .6 + vnoise( vWp.xz * 2.7 ) * .4 );
  vec3 here = PI * airOn( air, vec3( 0., 1., 0. ) ), deep = here * vec3( .030, .040, .020 ); outgoingLight = mix( deep, mir, fr ); outgoingLight = mix( outgoingLight, ( here + vec3( 2.5 ) ) * vec3( .052, .075, .022 ), duck * .5 ); diffuseColor.a = mix( .86, 1., fr );
  #include <opaque_fragment>`,
      )
  }
  m.customProgramCacheKey = () => 'water'
  return m
}
