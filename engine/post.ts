// The camera's side of realism: ambient occlusion, bloom, film response, anti-aliasing.
import * as THREE from 'three'
import { BloomEffect, Effect, EffectComposer, EffectPass, RenderPass, SMAAEffect, ToneMappingEffect, ToneMappingMode } from 'postprocessing'
// @ts-ignore no types shipped
import { N8AOPostPass } from 'n8ao'

export type Quality = 'low' | 'medium' | 'high'
export const QUALITY: Record<
  Quality,
  {
    dpr: number
    msaa: number
    ao: boolean
    aoHalf: boolean
    bloom: boolean
    shadows: number[]
    grass: number
    near: number
    /** With the fine grid of light around the player. */ light: boolean
    trees: number
    full: boolean
  }
> = {
  low: {
    dpr: 1,
    msaa: 0,
    ao: false,
    aoHalf: true,
    bloom: false,
    shadows: [1024, 1024, 1024],
    grass: 0,
    near: 130,
    light: false,
    trees: 0.5,
    full: false,
  },
  medium: {
    dpr: 1.25,
    msaa: 0,
    ao: true,
    aoHalf: true,
    bloom: true,
    shadows: [2048, 1536, 1024],
    grass: 0.5,
    near: 180,
    light: true,
    trees: 0.8,
    full: true,
  },
  high: {
    dpr: 1.6,
    msaa: 4,
    ao: true,
    aoHalf: true,
    bloom: true,
    shadows: [2048, 2048, 2048],
    grass: 1,
    near: 230,
    light: true,
    trees: 1,
    full: true,
  },
}
/** Contrast, saturation and a soft vignette, kept strictly positive. */
class Grade extends Effect {
  constructor() {
    super(
      'Grade',
      `void mainImage( const in vec4 c, const in vec2 uv, out vec4 o ) {
  vec3 x = clamp( c.rgb, 0., 1. ); float l = dot( x, vec3( .2126, .7152, .0722 ) ); x = max( mix( vec3( l ), x, 1.14 ), 0. );
  x = mix( x, x * x * ( 3. - 2. * x ), .22 ) * vec3( 1.02, 1., .975 ); vec2 d = uv - .5; o = vec4( x * ( 1. - .34 * dot( d, d ) ), c.a ); }`,
    )
  }
}
export function makeComposer(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, q: Quality) {
  const s = QUALITY[q],
    c = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType, multisampling: s.msaa })
  c.addPass(new RenderPass(scene, camera))
  if (s.ao) {
    const ao = new N8AOPostPass(scene, camera, 1, 1)
    Object.assign(ao.configuration, {
      aoRadius: 1.6,
      distanceFalloff: 1,
      intensity: 1.5,
      halfRes: s.aoHalf,
      depthAwareUpsampling: true,
      gammaCorrection: false,
      screenSpaceRadius: false,
      aoSamples: 12,
      denoiseSamples: 6,
      denoiseRadius: 10,
      color: new THREE.Color('#05070a'),
    })
    c.addPass(ao)
  }
  const tone = new ToneMappingEffect({ mode: ToneMappingMode.AGX })
  const fx: any[] = []
  if (s.bloom)
    fx.push(new BloomEffect({ intensity: 0.35, luminanceThreshold: 1.6, luminanceSmoothing: 0.5, mipmapBlur: true, radius: 0.7 }))
  c.addPass(new EffectPass(camera, ...fx, tone, new Grade()))
  c.addPass(new EffectPass(camera, new SMAAEffect()))
  return c
}
