// How skin, cloth and hair take the light. These are small additions to the shader of three.js, so sun, shadows and sky stay those of the city.
import * as THREE from 'three'

type Shader = { vertexShader: string; fragmentShader: string }
type Look = (s: Shader) => void
const add = (s: string, after: string, more: string) => s.replace(`#include <${after}>`, `#include <${after}>\n${more}`)

/** Relief maps from pipeline/canvas.ts have the slope in red and green and the roughness in blue. */
export const PACKED: Look = s => {
  s.fragmentShader = s.fragmentShader
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = texture2D( normalMap, vNormalMapUv ).b;')
    .replace(
      '#include <normal_fragment_maps>',
      `vec2 slope = texture2D( normalMap, vNormalMapUv ).xy * 2.0 - 1.0;
      normal = normalize( tbn * vec3( slope, sqrt( max( 0.0, 1.0 - dot( slope, slope ) ) ) ) );`,
    )
}
/** On the head hair is what is dark. The lowest part of the picture holds eyes and mouth, and on its right the ponytail. */
export const DARK = `mix( step( 0.7, vMapUv.x ), smoothstep( 0.14, 0.05, dot( diffuseColor.rgb, vec3( 0.3, 0.59, 0.11 ) ) ), step( 0.3, vMapUv.y ) )`

/** Skin and cloth. Skin is what has the colour of skin; the library painted it for a dimmer sun than ours. Light gets under it and comes out
 *  again a little further on and redder: that warms the border between light and shade, and lifts the shade, so that a face can be read there.
 *  The fibres of cloth and the down on skin catch light where one looks along them. `dye` changes the colour of bright cloth. */
export const SOFT =
  (dye = 'vec3( 1.0 )'): Look =>
  s => {
    s.fragmentShader = add(
      add(
        add(
          s.fragmentShader,
          'color_fragment',
          `float warm = diffuseColor.r / max( diffuseColor.g, 0.001 ),
        skin = smoothstep( 1.3, 1.6, warm ) * smoothstep( 5.0, 4.0, warm ) * smoothstep( 1.4, 1.8, diffuseColor.r / max( diffuseColor.b, 0.001 ) ) * smoothstep( 0.05, 0.11, diffuseColor.g );
      diffuseColor.rgb *= mix( mix( vec3( 1.0 ), ${dye}, smoothstep( 0.05, 0.2, diffuseColor.g ) ), vec3( 0.7, 0.75, 0.92 ), skin );`,
        ),
        'lights_fragment_begin',
        `float toSun = dot( geometryNormal, directLight.direction ), fuzz = pow( 1.0 - dotNVms, 3.5 ),
        // relief cannot catch the sun where the body itself is turned away from it
        lit = smoothstep( 0.0, 0.15, dot( nonPerturbedNormal, directLight.direction ) );
      reflectedLight.directDiffuse *= lit;
      reflectedLight.directSpecular *= lit;
      vec3 down = mix( diffuseColor.rgb * 1.1 + 0.02, diffuseColor.rgb * 0.35, skin ) * fuzz;
      reflectedLight.directDiffuse += directLight.color * RECIPROCAL_PI * ( down * max( toSun, 0.0 )
        + skin * diffuseColor.rgb * vec3( 0.2, 0.05, 0.03 ) * smoothstep( 0.0, 0.2, toSun ) * smoothstep( 0.7, 0.2, toSun ) );`,
      ),
      'lights_fragment_end',
      `reflectedLight.indirectDiffuse = reflectedLight.indirectDiffuse * mix( vec3( 1.0 ), vec3( 1.62, 1.55, 1.42 ), skin ) + down * iblIrradiance * RECIPROCAL_PI;`,
    )
  }
/** Hair, as far as `where` says so (0 to 1). Between hairs most of the sky's mirror image gets lost; without this dark hair looks grey. What it
 *  has instead is a band of light across the strands. `way` tells which way they run, from the place of a corner in the rest pose. */
export const HAIR =
  (where: string, way: string): Look =>
  s => {
    s.vertexShader = add(s.vertexShader, 'common', 'varying vec3 vStrand;').replace(
      '#include <skinnormal_vertex>',
      `#include <skinnormal_vertex>
      #ifdef USE_SKINNING
      vStrand = normalMatrix * ( skinMatrix * vec4( ${way}, 0.0 ) ).xyz;
      #endif`,
    )
    let f = add(s.fragmentShader, 'common', 'varying vec3 vStrand;')
    f = add(f, 'color_fragment', `float hair = ${where};`)
    f = add(
      f,
      'lights_physical_fragment',
      `float mirror = 1.0 - 0.8 * hair;
      material.specularColor *= mirror;
      material.specularColorBlended *= mirror;
      material.specularF90 *= mirror;`,
    )
    f = add(
      f,
      'lights_fragment_begin',
      `vec3 strand = normalize( vStrand - geometryNormal * dot( vStrand, geometryNormal ) );
      // no two locks lie quite the same way
      float lock = dot( diffuseColor.rgb, vec3( 1.2 ) ) - 0.08;
      vec3 upper = normalize( strand + geometryNormal * ( 0.06 + lock ) ), lower = normalize( strand + geometryNormal * ( lock * 1.6 - 0.14 ) ), glow = diffuseColor.rgb * 1.4 + 0.006,
        by = normalize( directLight.direction + geometryViewDir ), over = normalize( geometryViewDir + ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
      vec2 inSun = 1.0 - vec2( pow2( dot( upper, by ) ), pow2( dot( lower, by ) ) ), inSky = 1.0 - vec2( pow2( dot( upper, over ) ), pow2( dot( lower, over ) ) );
      reflectedLight.directSpecular += hair * directLight.color * smoothstep( 0.0, 0.4, dot( geometryNormal, directLight.direction ) ) * ( 0.005 * pow( inSun.x, 80.0 ) + 0.14 * glow * pow( inSun.y, 16.0 ) );`,
    )
    s.fragmentShader = add(
      f,
      'lights_fragment_end',
      `reflectedLight.indirectSpecular += hair * iblIrradiance * RECIPROCAL_PI * ( 0.005 * pow( inSky.x, 50.0 ) + 0.3 * glow * pow( inSky.y, 9.0 ) );`,
    )
  }
/** Shadows as small as a person needs them. Every pixel turns the pattern a shadow's edge is felt out with: on asphalt nobody sees that, on smooth
 *  skin it looks like hatching. And what throws a shadow may be `close` to where it falls, as a part of the margin houses need: otherwise the
 *  sun shines through a neck onto the back. */
export const CALM =
  (close = 1): Look =>
  s => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <shadowmap_pars_fragment>',
      THREE.ShaderChunk.shadowmap_pars_fragment
        .replace(/interleavedGradientNoise\( gl_FragCoord\.xy \) \* PI2/g, '0.6')
        .replace(/directionalLightShadows\[ i \]\.shadowBias/g, `$& * ${close.toFixed(2)}`),
    )
  }
/** Gives a material some looks. */
export function patched(m: THREE.MeshStandardMaterial, ...by: Look[]) {
  m.onBeforeCompile = s => by.forEach(f => f(s))
  // three tells programs apart by the text of the function above, which is always the same
  const all = { vertexShader: '#include <common>#include <skinnormal_vertex>', fragmentShader: '#include <common>#include <shadowmap_pars_fragment>#include <color_fragment>#include <roughnessmap_fragment>#include <lights_physical_fragment>#include <lights_fragment_begin>' } // prettier-ignore
  by.forEach(f => f(all))
  const key = all.vertexShader + all.fragmentShader
  m.customProgramCacheKey = () => key
  return m
}
