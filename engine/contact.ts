// The soft dark patch under and beside a car. Neither the sun's shadow nor the light grid knows that a car keeps the sky off the road, and
// without it cars seem to hover, above all in the shade.
import * as THREE from 'three'

/** How far the patch reaches beyond the body, and how far from the viewer it ends, metres. */
const REACH = 1.5
export const CONTACT = 90
/** What one car needs besides its matrix: half its width, front and rear end, then half the track, front and rear axle, half a tyre. */
export type Foot = readonly [half: number, front: number, rear: number, track: number, axle0: number, axle1: number, tyre: number]

export class Contact {
  mesh: THREE.InstancedMesh
  private body: THREE.InstancedBufferAttribute
  private tyres: THREE.InstancedBufferAttribute
  private parts: THREE.InstancedBufferAttribute[]
  constructor(cap: number) {
    const g = new THREE.PlaneGeometry(2, 2)
    this.body = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4)
    this.tyres = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4)
    g.setAttribute('body', this.body)
    g.setAttribute('tyres', this.tyres)
    this.mesh = new THREE.InstancedMesh(g, contactMaterial(), cap)
    this.parts = [this.mesh.instanceMatrix, this.body, this.tyres]
    this.mesh.count = 1
    this.mesh.frustumCulled = false
    this.mesh.receiveShadow = true
    // After the street and before the cars, which would lose the lowest centimetres of their tyres to it.
    this.mesh.renderOrder = 0.5
  }
  /** `m`: the ground the car stands on, with the middle between its axles and the z axis forward. `press`: 1 on its wheels, 0 up in the air. */
  put(i: number, m: ArrayLike<number>, f: Foot, press = 1) {
    if (i >= this.mesh.instanceMatrix.count) return
    ;(this.mesh.instanceMatrix.array as Float32Array).set(m, i * 16)
    this.body.setXYZW(i, f[0], f[1], f[2], press)
    this.tyres.setXYZW(i, f[3], f[4], f[5], f[6])
  }
  /** Leaves a place empty. */
  clear(i: number) {
    ;(this.mesh.instanceMatrix.array as Float32Array).fill(0, i * 16, i * 16 + 16)
  }
  /** Shows the first `n` patches. */
  show(n: number) {
    this.mesh.count = Math.min(n, this.mesh.instanceMatrix.count)
    for (const a of this.parts) a.clearUpdateRanges()
    this.sent(0, this.mesh.count)
  }
  /** Patches `from` to `to` have changed. */
  sent(from: number, to: number) {
    for (const a of this.parts) {
      a.addUpdateRange(from * a.itemSize, (to - from) * a.itemSize)
      a.needsUpdate = true
    }
  }
}
function contactMaterial() {
  // white and matt, so that the light which arrives here can be read off the result; what is drawn is only how much of it goes missing
  const m = new THREE.MeshStandardMaterial({
    roughness: 1,
    fog: false,
    depthWrite: false,
    polygonOffset: true, // in front of road markings, which use the same trick
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -8,
    blending: THREE.CustomBlending,
    blendSrc: THREE.ZeroFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
  })
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 body, tyres; varying vec2 vAt; flat varying vec4 vBody, vTyres;')
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3( 0., 1., 0. );')
      .replace(
        '#include <begin_vertex>',
        `vBody = body; vTyres = tyres; vAt = vec2( position.x * ( body.x + ${REACH.toFixed(2)} ), mix( body.z - ${REACH.toFixed(2)}, body.y + ${REACH.toFixed(2)}, .5 - .5 * position.y ) );
vec3 transformed = vec3( vAt.x, 0., vAt.y );`,
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
// streets are not quite flat: compare depths as if the patch lay four centimetres higher, without moving it on the screen
float eyeUp = dot( normalize( transformedNormal ), - mvPosition.xyz ); vec4 up4 = projectionMatrix * vec4( mvPosition.xyz * ( 1. - .04 / max( eyeUp, .16 ) ), 1. );
gl_Position.z = up4.z / up4.w * gl_Position.w;`,
      )
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec2 vAt; flat varying vec4 vBody, vTyres;
// share of the sky that is hidden by something wide which begins here: s metres under its edge (or, negative, in front of it), with k metres of air below
float hides( float s, float below, float beside ) { float k = s > 0. ? below : beside; return .5 + .5 * s / sqrt( s * s + k * k ); }`,
      )
      .replace(
        '#include <opaque_fragment>',
        `
  float press = vBody.w, air2 = mix( .7, .17, press ), x = abs( vAt.x ), out2 = length( max( vec2( x - vBody.x, max( vAt.y - vBody.y, vBody.z - vAt.y ) ), 0. ) );
  float sky = max( 0., hides( vBody.x - x, air2, .8 ) + hides( vBody.x + x, air2, .8 ) - 1. ) * max( 0., hides( vBody.y - vAt.y, air2, .65 ) + hides( vAt.y - vBody.z, air2, .85 ) - 1. );
  sky *= 1. - smoothstep( .35, ${REACH.toFixed(2)}, out2 );
  vec2 w = vec2( abs( x - vTyres.x ) - vTyres.w, min( abs( vAt.y - vTyres.y ), abs( vAt.y - vTyres.z ) ) );
  float tyre = press * ( 1. - smoothstep( -.015, .05, w.x ) ) * ( 1. - smoothstep( .05, .17, w.y ) );
  sky = 1. - ( 1. - sky * .96 ) * ( 1. - .8 * press * ( 1. - smoothstep( -.05, .3, w.x ) ) * exp( - w.y * w.y * 14. ) );
  float fade = 1. - smoothstep( ${(CONTACT * 0.7).toFixed(1)}, ${CONTACT.toFixed(1)}, length( vViewPosition ) );
  vec3 white = vec3( .3, .5, .2 ); float a = dot( reflectedLight.indirectDiffuse, white ), b = dot( reflectedLight.directDiffuse, white );
  outgoingLight = vec3( 0. ); diffuseColor.a = fade * ( 1. - ( a * ( 1. - sky ) * ( 1. - tyre ) + b * ( 1. - tyre ) ) / max( a + b, 1e-4 ) );
  #include <opaque_fragment>`,
      )
  }
  m.customProgramCacheKey = () => 'contact'
  return m
}
