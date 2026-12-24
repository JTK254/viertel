// What years of rain, traffic and moss do to a surface. One small picture of noise, made at the start, feeds the whole
// town: large patches, rain streaks, cracks and grain. Nothing to download, and cheaper than working noise out per pixel.
import * as THREE from 'three'
import { COURSES, LAYER, MAT_NAMES, PIECES, type MatName } from '../kit/materials.ts'
import { random } from '../kit/shapes.ts'
import type { PackedStains } from '../kit/stains.ts'

/** ?clean in the address: everything as if it had just been built, to see the plain colours. */
const CLEAN = typeof location !== 'undefined' && new URLSearchParams(location.search).has('clean')
/** Edge of the noise picture in pixels. It repeats seamlessly. */
export const WEAR_SIZE = 512

/** Adds soft random hills to `o`: `cx` of them across, `cy` down, `gain` high. They repeat at the edges. */
function hills(o: Float32Array, N: number, cx: number, cy: number, gain: number) {
  const r = random(`hills ${cx} ${cy}`),
    l = Float32Array.from({ length: cx * cy }, () => r()),
    steps = (c: number) => {
      const a = new Int32Array(N),
        b = new Int32Array(N),
        f = new Float32Array(N)
      for (let i = 0; i < N; i++) {
        const x = ((i + 0.5) * c) / N,
          k = Math.floor(x),
          t = x - k
        a[i] = k % c
        b[i] = (k + 1) % c
        f[i] = t * t * t * (t * (t * 6 - 15) + 10)
      }
      return { a, b, f }
    },
    X = steps(cx),
    Y = steps(cy)
  for (let j = 0; j < N; j++) {
    const p = Y.a[j] * cx,
      q = Y.b[j] * cx,
      g = Y.f[j]
    for (let i = 0; i < N; i++) {
      const f = X.f[i],
        a = X.a[i],
        b = X.b[i],
        u = l[p + a] + (l[p + b] - l[p + a]) * f,
        v = l[q + a] + (l[q + b] - l[q + a]) * f
      o[j * N + i] += (u + (v - u) * g - 0.5) * gain
    }
  }
}
/** Spreads the values evenly from 0 to 255, so that "above 0.8" always means a fifth of the area. */
function even(o: Float32Array, to: Uint8Array, channel: number) {
  let lo = Infinity,
    hi = -Infinity
  for (const v of o) {
    if (v < lo) lo = v
    if (v > hi) hi = v
  }
  const B = 4096,
    k = (B - 1) / (hi - lo),
    count = new Uint32Array(B)
  for (const v of o) count[((v - lo) * k) | 0]++
  let sum = 0
  const rank = Float32Array.from(count, c => {
    const r = (sum + c / 2) / o.length
    sum += c
    return r * 255
  })
  for (let i = 0; i < o.length; i++) to[i * 4 + channel] = rank[((o[i] - lo) * k) | 0]
}
/** Thin wandering lines that branch now and then, as asphalt and old plaster tear. */
function cracks(to: Uint8Array, N: number, channel: number) {
  const r = random('cracks')
  const dot = (x: number, y: number, wide: number) => {
    for (let j = Math.floor(y) - 1; j <= Math.floor(y) + 2; j++)
      for (let i = Math.floor(x) - 1; i <= Math.floor(x) + 2; i++) {
        const v = 255 * Math.max(0, Math.min(1, wide - Math.hypot(i - x, j - y))),
          k = (((j + N) % N) * N + ((i + N) % N)) * 4 + channel
        if (v > to[k]) to[k] = v
      }
  }
  const walk = (x: number, y: number, way: number, steps: number, wide: number) => {
    let lean = 0
    for (let i = 0; i < steps; i++) {
      lean = lean * 0.93 + (r() - 0.5) * 0.75
      x = (x + Math.cos(way + lean) * 0.8 + N) % N
      y = (y + Math.sin(way + lean) * 0.8 + N) % N
      dot(x, y, wide * (0.75 + 0.5 * r()) * Math.min(1, (steps - i) / 60 + 0.45))
      if (r() < 0.007 && steps - i > 50)
        walk(x, y, way + (r() < 0.5 ? -1 : 1) * r.range(0.5, 1.4), (steps - i) * r.range(0.25, 0.7), wide * 0.8)
    }
  }
  for (let i = 0; i < 11; i++) walk(r() * N, r() * N, r() * 6.283, r.range(160, 620), r.range(1, 1.7))
}
/** Red: large patches. Green: streaks running down. Blue: cracks. Alpha: grain. */
export function wearPixels(N = WEAR_SIZE): Uint8Array {
  const out = new Uint8Array(N * N * 4)
  const fill = (channel: number, list: [across: number, down: number, gain: number][]) => {
    const o = new Float32Array(N * N)
    for (const [x, y, g] of list) hills(o, N, x, y, g)
    even(o, out, channel)
  }
  fill(0, [
    [5, 5, 1],
    [9, 9, 0.75],
    [19, 19, 0.5],
    [37, 37, 0.3],
    [83, 83, 0.17],
  ])
  // thin columns of different length: high detail across, little along
  fill(1, [
    [24, 3, 0.5],
    [64, 4, 0.8],
    [128, 6, 0.9],
    [256, 10, 0.55],
  ])
  cracks(out, N, 2)
  fill(3, [
    [32, 32, 0.7],
    [64, 64, 1],
    [128, 128, 0.9],
    [256, 256, 0.6],
  ])
  return out
}
let map: THREE.DataTexture | undefined
export function wearMap(): THREE.DataTexture {
  if (map) return map
  map = new THREE.DataTexture(wearPixels(), WEAR_SIZE, WEAR_SIZE, THREE.RGBAFormat)
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.magFilter = THREE.LinearFilter
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.anisotropy = 4
  map.needsUpdate = true
  return map
}

/** How much each material shows of: patches in its colour, dirt that rain leaves, moss, stains (and above 0.5 cracks). */
const SHOWS: Partial<Record<MatName, [patches: number, dirt: number, moss: number, stains: number]>> = {
  plain: [0.5, 0.5, 0.15, 0],
  plaster: [0.7, 0.8, 0.3, 0],
  brick: [0.8, 0.5, 0.35, 0],
  'brick-fine': [0.8, 0.5, 0.35, 0],
  ashlar: [0.9, 0.9, 0.4, 0],
  rustic: [0.9, 0.8, 0.6, 0],
  stone: [0.9, 0.9, 0.4, 0],
  dressed: [1.1, 1, 0.35, 0],
  concrete: [0.9, 1, 0.4, 0.4],
  wood: [0.4, 0.4, 0.1, 0],
  metal: [0.3, 0.3, 0, 0],
  paint: [0.3, 0.3, 0, 0],
  copper: [0.7, 0.8, 0, 0],
  'roof-tile': [1, 0.7, 1, 0],
  'roof-slate': [0.8, 0.6, 0.3, 0],
  'roof-shingle': [1, 0.6, 0.9, 0],
  'roof-flat': [1, 0.3, 0.7, 0.5],
  asphalt: [0.8, 0, 0, 0.8],
  'asphalt-old': [1, 0, 0.1, 1],
  paving: [0.8, 0, 0.45, 0.5],
  'paving-red': [0.8, 0, 0.45, 0.5],
  'paving-small': [0.8, 0, 0.5, 0.5],
  sett: [1, 0, 0.8, 0.5],
  'sett-small': [1, 0, 0.8, 0.5],
  cobbles: [1, 0, 0.8, 0.5],
  mosaic: [0.8, 0, 0.5, 0.5],
  gravel: [0.9, 0, 0.1, 0.4],
  compacted: [1, 0, 0.1, 0.5],
  grass: [0.8, 0, 0, 0],
  forest: [1, 0, 0, 0],
  soil: [1, 0, 0.2, 0],
  foliage: [0.7, 0, 0, 0],
  bark: [0.6, 0, 0.8, 0],
  'bark-smooth': [0.6, 0, 0.7, 0],
}
export const wearOf = Array.from(MAT_NAMES, n => new THREE.Vector4(...((!CLEAN && SHOWS[n]) || [0, 0, 0, 0])))

/** Looks the noise up at two scales. Whole numbers over 250 keep the pattern in step with the survey grid: a spot stays where it is, wherever you start. */
export const WEAR_LOOK = /* glsl */ `
vec4 wr = wearOf[ vLayer ] * vec4( .5 + .5 * vWear, vec3( vWear ) ), big = vec4( .5 ), fine = big; vec3 dX = dFdx( vWp ), dY = dFdy( vWp ), wn = normalize( ( vec4( vNormal, 0. ) * viewMatrix ).xyz );
bool lies = wn.y > .8;
if ( wr.x > 0. ) {
  vec3 q = vec3( vWp.x + airAt.x, vWp.y, vWp.z - airAt.y ); bool side = abs( wn.x ) > abs( wn.z );
  vec2 w = lies ? q.xz : side ? q.zy : q.xy, wx = lies ? dX.xz : side ? dX.zy : dX.xy, wy = lies ? dY.xz : side ? dY.zy : dY.xy;
  mat2 k = lies ? mat2( .168, .12, -.12, .168 ) : mat2( .112, 0., 0., .044 );
  big = textureGrad( wearMap, w * .032, wx * .032, wy * .032 ); fine = textureGrad( wearMap, k * w, k * wx, k * wy );
  if ( lies ) big.g = textureGrad( wearMap, w * .008, wx * .008, wy * .008 ).r; // squares and lawns also change over tens of metres
}`
const v = (l: readonly number[]) => `vec${l.length}( ${l.map(n => n.toFixed(5)).join(', ')} )`,
  pieces = Object.entries(PIECES)
    .map(([n, p]) => `vLayer == ${LAYER[n as MatName]} ? ${v(p)} : `)
    .join('')
/** Dry and lush patches of a lawn: what its colour is multiplied by. The blades in grass.ts ask here as well, so that they match the ground they stand on. */
export const LAWN_PATCH = /* glsl */ `
vec3 lawnPatch( float near, float vast, float small ) {
  float dry = smoothstep( .5, 1., near * .45 + vast * .35 + small * .2 ), lush = smoothstep( .62, .1, near * .6 + vast * .4 );
  return mix( vec3( 1. ), vec3( 1.32, 1.12, .92 ), dry * .75 ) * ( 1. - .2 * lush );
}`
/** Changes the colour `alb` and the roughness in `surfN.b`. Lightens as much as it darkens, so a tint taken from a photo still comes out right. */
export const WEAR_APPLY = /* glsl */ `
if ( wr.x > 0. ) {
  float pit = 1. - surfN.a; // joints and dents, where dirt and moss hold on
  vec4 pc = ${pieces}vec4( 0. );
  if ( pc.w > 0. ) { // every slab, tile and block has a shade of its own; the pictures lie with their first row on top
    vec2 at = vec2( vAuv.x, - vAuv.y ), id = vec2( 0., floor( at.y * pc.y ) ); id.x = floor( at.x * pc.x + mod( id.y, 2. ) * pc.z );
    if ( vLayer == ${LAYER.dressed} ) { const vec3 courses[ 6 ] = vec3[ 6 ]( ${COURSES.map(v).join(', ')} ); vec3 c = courses[ int( mod( id.y, 6. ) ) ]; float u = at.x + c.x; id.x = floor( u ) * 3. + step( c.y, fract( u ) ) + step( c.z, fract( u ) ); }
    float own = pc.w * ( 1. - smoothstep( .35, .9, max( length( dU * pc.xy ), length( dV * pc.xy ) ) ) );
    alb *= 1. + own * ( h21( id + 7.3 ) - .5 ) + own * ( h21( id + 41.7 ) - .5 ) * vec3( .25, 0., -.4 );
  }
  alb *= 1. + wr.x * ( ( big.r - .5 ) * .3 + ( big.a - .5 ) * .14 + ( fine.a - .5 ) * .12 + ( lies ? ( big.g - .5 ) * .26 : 0. ) );
  if ( vLayer == ${LAYER.grass} ) alb *= lawnPatch( big.r, lies ? big.g : .5, big.a ) * ( .91 + .18 * fine.a );
  else if ( inf.w > .5 ) { // leaves: dry and lush patches
    alb = mix( alb, alb * vec3( 1.3, 1.08, .6 ), smoothstep( .45, .95, big.r * .45 + big.g * .35 + big.a * .2 ) * .7 ); alb *= 1. - .18 * smoothstep( .6, .1, big.r );
  } else if ( lies ) {
    float damp = smoothstep( .45, .85, big.r * .4 + big.g * .35 + fine.a * .25 );
    alb *= 1. - .9 * max( 0., wr.w - .5 ) * fine.b * smoothstep( .5, .8, big.r ); // only asphalt and concrete tear
    alb *= 1. - .22 * min( 1., wr.w ) * smoothstep( .7, .92, big.a );
    alb = mix( alb, vec3( .07, .078, .032 ) * ( .6 + fine.a ), wr.z * damp * smoothstep( .1, .45, pit ) * .75 );
    if ( wr.y > 0. ) alb *= mix( vec3( 1. ), vec3( .62, .61, .52 ), min( 1., wr.y ) * ( .25 + .75 * fine.a ) * .8 ); // ledges and sills collect dust
  } else {
    // old stone, plaster and tiles lose their colour in patches
    alb = mix( alb, dot( alb, vec3( .3, .6, .1 ) ) * vec3( .97, .97, .93 ), .42 * min( 1., wr.y ) * smoothstep( .35, .9, big.r * .5 + big.a * .3 + fine.a * .2 ) );
    float north = clamp( .4 - .6 * wn.z, 0., 1. ), run = smoothstep( .6, 1., fine.g ) * smoothstep( .45, .95, big.r * .6 + big.a * .4 );
    if ( wn.y < .25 ) {
      vec2 o = airOver( vWp ); float foot = o.y * ( 1. - smoothstep( .02, .25 + 1.2 * big.r * big.r, o.x + .3 * ( fine.a - .5 ) ) );
      alb *= 1. - .2 * wr.y * run;
      alb *= mix( vec3( 1. ), mix( vec3( .64, .6, .53 ), vec3( .52, .6, .36 ), north * smoothstep( .35, .8, big.a ) ), foot * min( 1., wr.y + wr.z ) * .85 );
      if ( wn.y < -.5 ) alb *= 1. - .3 * wr.y; // undersides never get washed
    } else {
      float m = wr.z * smoothstep( .8 - .22 * north, 1. - .16 * north, big.r * .35 + big.a * .3 + fine.a * .35 + pit * .3 );
      alb *= 1. - .3 * wr.y * run; alb = mix( alb, vec3( .085, .1, .036 ) * ( .5 + fine.a ), clamp( m, 0., 1. ) * .85 ); surfN.b = mix( surfN.b, 1., clamp( m, 0., 1. ) );
    }
  }
  if ( vWear > 1.47 && ( vLayer == ${LAYER.paint} || vLayer == ${LAYER.metal} ) ) { // a house gets up to 1.45 by itself, so rust is there only where a recipe asks for it
    float old = vWear - 1., rust = smoothstep( 1.05 - .5 * old, 1.2 - .5 * old, big.a * .3 + fine.a * .7 + fine.g * .2 );
    alb = mix( alb, vec3( .16, .062, .026 ) * ( .5 + fine.a ), rust ); surfN.b = mix( surfN.b, .95, rust );
  }
}`

/** Draws the stains of kit/stains.ts. They multiply what is already in the picture, light and shadow included. */
export function stainMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    visible: !CLEAN,
    // not `transparent`: they belong between the opaque world and the glass, and the corner shadows must not leave them out
    blending: THREE.CustomBlending,
    blendSrc: THREE.ZeroFactor,
    blendDst: THREE.SrcColorFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -6,
    uniforms: { wearMap: { value: wearMap() } },
    vertexShader: /* glsl */ `
attribute vec4 at; varying vec3 vAt; flat varying int vKind; varying vec2 vUv; varying vec3 vWp;
void main() { vAt = at.xyz; vKind = int( at.w * 255. + .5 ); vUv = uv; vec4 w = modelMatrix * vec4( position, 1. ); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
uniform sampler2D wearMap; varying vec3 vAt; flat varying int vKind; varying vec2 vUv; varying vec3 vWp;
void main() {
  float a = vAt.x, b = vAt.y, m = 0., along = min( 1., 4. * b * ( 1. - b ) ); vec3 c = vec3( .6, .56, .48 ); vec4 n = texture( wearMap, vUv * .11 );
  if ( vKind < 2 ) { // sill, ledge
    float ends = vKind == 0 ? max( smoothstep( .2, .04, a ), smoothstep( .8, .96, a ) ) : .4, s = texture( wearMap, vec2( vUv.x * .33, vUv.y * .05 ) ).g;
    float reach = ( .25 + .75 * texture( wearMap, vec2( vUv.x * .29, vUv.y * .01 + .5 ) ).g ) * mix( .6, 1., ends );
    m = smoothstep( .8 - .55 * ends, 1.1 - .35 * ends, s ) * smoothstep( reach, reach * .15, 1. - b ) * smoothstep( 0., .03, a ) * smoothstep( 1., .97, a );
  } else if ( vKind == 2 ) { // foot
    float q = texture( wearMap, vUv * .043 ).r; m = along * smoothstep( .95, .05, a + ( n.a - .5 ) * .6 + ( .5 - q ) * .9 ); c = mix( c, vec3( .46, .52, .3 ), smoothstep( .55, .85, q ) );
  } else if ( vKind == 3 ) { // damp
    m = smoothstep( 1., .1, length( vec2( ( a - .5 ) * 2.1, b * 1.05 ) ) + ( n.a - .5 ) * .5 ); c = vec3( .5, .55, .38 );
  } else if ( vKind == 4 ) { // lane, u counts from its middle
    float x = abs( vUv.x ), g = texture( wearMap, vec2( vUv.x * .12 + .3, vUv.y * .017 ) ).g, q = texture( wearMap, vec2( vUv.x * .05, vUv.y * .04 ) ).r;
    m = along * max( .75 * exp( - pow( ( x - .78 ) / .27, 2. ) ), exp( - pow( x / .24, 2. ) ) * ( .3 + .7 * q ) ) * ( .5 + .5 * g ); c = vec3( .7, .7, .71 );
  } else if ( vKind == 5 ) { // seam
    m = along * smoothstep( .5, .3, abs( a - .5 ) + ( n.a - .5 ) * .35 ); c = vec3( .36, .36, .38 );
  } else if ( vKind == 6 ) { // oil
    m = smoothstep( 1., .2, length( vec2( a, b ) - .5 ) * 2. + ( n.a - .5 ) * .5 + ( texture( wearMap, vUv * .4 ).r - .5 ) * .5 ); c = vec3( .45, .43, .41 );
  } else { // trodden: feet cut the corner here, elsewhere the grass has grown back
    float q = texture( wearMap, vUv * .043 ).r; m = along * smoothstep( 1., .1, a + ( n.a - .5 ) * .8 + ( .5 - q ) * 1.3 ); c = vec3( .92, .8, .72 );
  }
  gl_FragColor = vec4( mix( vec3( 1. ), c, clamp( m * vAt.z * ( 1. - smoothstep( 80., 140., distance( vWp, cameraPosition ) ) ), 0., 1. ) ), 1. );
}`,
  })
}
export function stainGeometry(p: PackedStains): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(p.pos, 3))
  g.setAttribute('at', new THREE.BufferAttribute(p.at, 4, true))
  g.setAttribute('uv', new THREE.BufferAttribute(p.uv, 2))
  g.setIndex(new THREE.BufferAttribute(p.idx, 1))
  return g
}
