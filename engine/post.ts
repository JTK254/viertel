// The camera's side of realism: ambient occlusion, bloom, film response, anti-aliasing.
import * as THREE from 'three'
import { BloomEffect, Effect, EffectComposer, EffectPass, RenderPass, SMAAEffect } from 'postprocessing'
// @ts-ignore no types shipped
import { N8AOPostPass } from 'n8ao'

export type Quality = 'low' | 'medium' | 'high' | 'ultra'
type Level = {
  /** What the menu says about it. */
  says: string
  /** Pixels against those the screen has per point, and how many per point at most. More than the screen can show makes edges and leaves calmer. */
  sharp: [times: number, most: number]
  /** Never more pixels than this altogether: a huge screen strains the graphics card long before anybody sees the gain. */
  pixels: number
  /** Looks per pixel along the edges of things. Without any, thin shadow gaps and railings break up into black dashes. */
  msaa: number
  /** Shade where things meet: samples per pixel, 0 for none. */
  ao: number
  bloom: boolean
  /** Pixels across the three shadow maps, from near to far. */
  shadows: number[]
  /** Shadows that start sharp and get softer with the distance to what throws them. */
  soft: boolean
  /** Blades of grass: how dense, and how many metres far. */
  grass: number
  lawn: number
  /** Full detail of buildings and streets up to this many metres. */
  near: number
  /** With the fine grid of light around the player. */
  light: boolean
  /** How far trees and cars are drawn as full models. */
  trees: number
  /** Materials in full size. */
  full: boolean
  /** Cobbles stand out of the ground near the player: steps with which each pixel feels out the relief, 0 for a flat picture. */
  relief: number
}
/** The picture levels. In the menu they are called Fast, HD, Full HD and Ultra HD. A new effect gets a line here, and a budget in spec/ENGINE.md. */
export const QUALITY: Record<Quality, Level> = {
  low: {
    says: 'For phones and older computers.',
    sharp: [1, 1],
    pixels: 2560 * 1440,
    msaa: 0,
    ao: 0,
    bloom: false,
    shadows: [1024, 1024, 1024],
    soft: false,
    grass: 0,
    lawn: 0,
    near: 130,
    light: false,
    trees: 0.5,
    full: false,
    relief: 0,
  },
  medium: {
    says: 'For most laptops.',
    sharp: [1, 1.25],
    pixels: 2880 * 1620,
    msaa: 2,
    ao: 12,
    bloom: true,
    shadows: [2048, 1536, 1024],
    soft: false,
    grass: 0.5,
    lawn: 30,
    near: 180,
    light: true,
    trees: 0.8,
    full: true,
    relief: 0,
  },
  high: {
    says: 'Sharp, with plenty of grass. Strong graphics card? Try Ultra HD.',
    sharp: [1, 1.6],
    pixels: 3200 * 1800,
    msaa: 4,
    ao: 12,
    bloom: true,
    shadows: [2048, 2048, 2048],
    soft: false,
    grass: 1,
    lawn: 30,
    near: 230,
    light: true,
    trees: 1,
    full: true,
    relief: 14,
  },
  ultra: {
    says: 'Only for strong graphics cards. Everything finer and denser.',
    sharp: [1.34, 2],
    pixels: 3840 * 2160,
    msaa: 2, // half of Full HD, but its pixels are smaller, which makes up for most of it; four would cost 3 ms more
    ao: 12,
    bloom: true,
    shadows: [4096, 4096, 2048],
    soft: true,
    grass: 2.2,
    lawn: 40,
    near: 350,
    light: true,
    trees: 1.8,
    full: true,
    relief: 22,
  },
}
/** Pixels per point for this window. */
export const sharpness = ({ sharp: [times, most], pixels }: Pick<Level, 'sharp' | 'pixels'>) =>
  Math.min(devicePixelRatio * times, most, Math.sqrt(pixels / (innerWidth * innerHeight)))
/** How the picture answers to light, in place of a camera's film: a short toe keeps the dark deep, a straight middle gives walls and trees their
 *  form, and a long shoulder bends bright stone towards white without ever burning it out. The curve is Hajime Uchimura's. Bent for every
 *  colour alone it would turn pale stone yellow and grass poisonous, bent for the brightness alone everything looks painted: so half of each. */
class Film extends Effect {
  constructor() {
    super(
      'Film',
      `uniform float exposure;
const float SLOPE = 1.05, TOE = .2, LINE = .2, DARK = 1.25; // steepness of the middle, where it starts, how long it is, how fast the dark falls off
float film( float x ) {
  const float l = ( 1. - TOE ) * LINE / SLOPE, top = TOE + SLOPE * l, bend = SLOPE / ( 1. - top );
  return x < TOE + l ? mix( TOE * pow( x / TOE, DARK ), TOE + SLOPE * ( x - TOE ), smoothstep( 0., TOE, x ) ) : 1. - ( 1. - top ) * exp( - bend * ( x - TOE - l ) );
}
void mainImage( const in vec4 c, const in vec2 uv, out vec4 o ) {
  vec3 x = max( c.rgb, 0. ) * exposure; float y = max( dot( x, vec3( .2126, .7152, .0722 ) ), 1e-5 ), f = film( y ); vec3 k = x * ( f / y ); float most = max( k.r, max( k.g, k.b ) );
  if ( most > 1. ) k = f + ( k - f ) * ( 1. - f ) / ( most - f ); // what is brighter than a screen can show goes towards white, not towards another colour
  x = mix( vec3( film( x.r ), film( x.g ), film( x.b ) ), k, .5 ); vec2 d = uv - .5; x *= 1. - .24 * dot( d, d );
  float grain = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ) - .5; // half a step of brightness, against stripes in the sky
  o = vec4( max( x + grain / 255. * ( .15 + 2. * sqrt( f ) ), 0. ), 1. ); // always opaque: leaves and glass leave their share behind, and the page would shine through
}`,
      { uniforms: new Map([['exposure', new THREE.Uniform(1)]]) },
    )
  }
  override update(r: THREE.WebGLRenderer) {
    this.uniforms.get('exposure')!.value = r.toneMappingExposure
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
      halfRes: true, // every pixel would cost 4 ms more on a big screen, and nobody could tell the pictures apart
      depthAwareUpsampling: true,
      gammaCorrection: false,
      screenSpaceRadius: false,
      aoSamples: s.ao,
      denoiseSamples: 6,
      denoiseRadius: 10,
      color: new THREE.Color('#05070a'),
    })
    c.addPass(ao)
  }
  const fx: any[] = []
  if (s.bloom)
    fx.push(new BloomEffect({ intensity: 0.35, luminanceThreshold: 1.6, luminanceSmoothing: 0.5, mipmapBlur: true, radius: 0.7 }))
  c.addPass(new EffectPass(camera, ...fx, new Film()))
  c.addPass(new EffectPass(camera, new SMAAEffect()))
  return c
}
