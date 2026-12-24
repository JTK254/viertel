// Cobbles. The texture (pipeline/textures.ts, `setts`) knows only the shape of ninety stones. What makes a lane of them happens here: the rows
// are laid in any order, each shifted by its own amount, and every stone gets a colour from a small picture with one dot per stone. So the
// same stone never shows twice, and far away, where a stone is thinner than a pixel, the graphics card blends the dots as it does any picture.
import * as THREE from 'three'
import { LAYER, SETTS } from '../kit/materials.ts'
import { random } from '../kit/shapes.ts'

const { rows, stones, cuts, dots: N } = SETTS
/** What lies in a Münster lane: colour beside the average, and how many of a hundred. Grey and brown granite, some of it reddish, some bluish,
 *  and a few nearly black ones of basalt. */
const MIX: [r: number, g: number, b: number, many: number][] = [
  [1.32, 1.18, 1.02, 30],
  [1.14, 1.04, 0.95, 22],
  [0.88, 0.9, 0.93, 14],
  [0.99, 0.84, 0.76, 15],
  [1.26, 1.0, 0.85, 4],
  [0.62, 0.6, 0.6, 9],
  [0.42, 0.45, 0.5, 4],
  [0.15, 0.19, 0.26, 2],
]
/** One dot per stone, 256 stones along the row and 256 rows. Alpha: how the stone leans. */
export function stonePixels(): Uint8Array {
  const r = random('setts'),
    all = MIX.reduce((a, m) => a + m[3], 0),
    kind = new Uint8Array(N * N),
    rgb = new Float32Array(N * N * 3),
    out = new Uint8Array(N * N * 4),
    sum = [0, 0, 0]
  // the faintest of clouds, as wide as high: a lane has been mended a hundred times, each time with what the quarry sent. Any stronger and they
  // are all that is left far away: black strokes along a lane, and from above the coat of a soldier
  const cloud = (across: number, down: number) => {
    const w = N / across,
      h = N / down,
      dots = Float32Array.from({ length: w * h }, () => r()),
      ease = (t: number) => t * t * (3 - 2 * t)
    return (x: number, y: number) => {
      const i = Math.floor(x / across),
        j = Math.floor(y / down),
        a = ease(x / across - i),
        b = ease(y / down - j),
        at = (p: number, q: number) => dots[(q % h) * w + (p % w)]
      return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b - 0.5
    }
  }
  const near = cloud(8, 8),
    far = cloud(32, 32),
    mend = cloud(8, 16) // here and there they had many dark ones
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const i = y * N + x,
        beside = [y * N + ((x + N - 1) % N), ((y + N - 1) % N) * N + x, ((y + N - 1) % N) * N + ((x + 1) % N)]
      let k = 0
      // dark stones never lie side by side: seen flat along the lane, two of them would make a black bar
      do {
        let q = r() * all
        for (k = 0; k < MIX.length - 1 && (q -= MIX[k][3]) > 0;) k++
        if (k < 5 && r() < 0.5 * Math.max(0, mend(x, y))) k = 5 + (r() < 0.4 ? 1 : 0)
      } while (k >= 5 && beside.some(b => kind[b] >= 5) && r() < 0.93)
      kind[i] = k
      const light = r.range(0.68, 1.32) * (1 + 0.2 * near(x, y) + 0.12 * far(x, y)),
        warm = r.range(-0.05, 0.05)
      for (let c = 0; c < 3; c++) sum[c] += rgb[i * 3 + c] = MIX[k][c] * light * (1 + warm * (1 - c))
      out[i * 4 + 3] = Math.round(r() * 255)
    }
  // on average a lane has the colour the recipe asks for
  for (let i = 0; i < N * N; i++)
    for (let c = 0; c < 3; c++) out[i * 4 + c] = Math.min(255, Math.round(((rgb[i * 3 + c] * N * N) / sum[c]) * 0.4 * 255))
  return out
}
let map: THREE.DataTexture | undefined
export function stoneMap(): THREE.DataTexture {
  if (map) return map
  map = new THREE.DataTexture(stonePixels(), N, N, THREE.RGBAFormat)
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.magFilter = THREE.LinearFilter
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.anisotropy = 16
  map.needsUpdate = true
  return map
}

/** After so many stones and rows the lane repeats, once in 435 m. Two blocks count from places that lie whole repeats apart (kit/rows.ts),
 *  so everything below has to come out the same one repeat further on. */
const AROUND = N * stones,
  DOWN = N * rows,
  f = (n: number) => n.toFixed(4),
  /** A wave that comes round so many times in a repeat, in radians per stone or row. */ wave = (times: number, per: number) =>
    ((2 * Math.PI * times) / per).toFixed(8)
/** Places are counted in stones along the row and in rows. */
export const SETT_PARS = /* glsl */ `
uniform sampler2D stoneMap; float settSun = 1.;
const float cuts[ ${cuts.length} ] = float[ ${cuts.length} ]( ${cuts.map(f).join(', ')} );
float settShift( float row ) { return fract( sin( mod( row, ${f(DOWN)} ) * 12.9898 ) * 43758.5453 ) * ${f(stones * 4)}; }
float settRow( float row ) { return floor( fract( sin( mod( row, ${f(DOWN)} ) * 78.233 + 1.7 ) * 24634.6345 ) * ${f(rows)} ); }
vec2 settIn( vec2 p ) { float row = floor( p.y ); return vec2( ( p.x + settShift( row ) ) / ${f(stones)}, ( settRow( row ) + p.y - row ) / ${f(rows)} ); } // where to look it up in the texture`
/** Replaces what the texture says at `vAuv` by a lane of stones. `steps`: how finely the relief near the eye is felt out, 0 for none. `dense`: so
 *  many pixels are drawn for one of the screen, in each direction. */
export const settLook = (steps: number, dense = 1) => /* glsl */ `
if ( vLayer == ${LAYER.cobbles} ) {
  const vec2 many = vec2( ${f(stones)}, ${f(rows)} );
  vec2 p = vAuv * many, px = dU * many, py = dV * many; float gap = distance( vWp, cameraPosition ); // dU: how fast u changes, across and down the screen
  p.y += .035 * sin( p.x * ${wave(114, AROUND)} + 1.7 * sin( p.y * ${wave(18, DOWN)} ) ) + .02 * sin( p.x * ${wave(304, AROUND)} + p.y * ${wave(86, DOWN)} ); // nobody has laid a row dead straight
${
  steps
    ? `  float near = 1. - smoothstep( 7., 15., gap );
  // walk down into the joints along the line of sight, then towards the sun. Seen flat, the rims of the stones would crawl with every step: there it ends
  if ( near > 0. && lies ) {
    vec3 q0 = dFdx( vWp ), q1 = dFdy( vWp ), up = normalize( cross( q0, q1 ) ); up *= sign( up.y ); vec3 a = cross( q1, up ), b = cross( up, q0 ), V = ( vWp - cameraPosition ) / gap; float dt = dot( q0, a );
    vec3 gu = ( a * px.x + b * py.x ) / dt, gv = ( a * px.y + b * py.y ) / dt; float fall = max( .16, - dot( V, up ) ), deep = .024 * near * smoothstep( .12, .5, fall ), lod = max( 1.7, log2( max( 1., 512. * min( length( dU ), length( dV ) ) ) ) + 1. ); // the shape of a stone, not its grain: that would look like wool
    vec3 way = ( V + up * fall ) / fall * deep; vec2 go = vec2( dot( gu, way ), dot( gv, way ) ), was = vec2( 0. ); float z = 0.;
    for ( int i = 1; i <= ${steps}; i ++ ) {
      float t = float( i ) / ${f(steps)}, d = 1. - textureLod( texN, vec3( settIn( p + go * t ), float( vLayer ) ), lod ).a; z = t;
      if ( t >= d ) { float o = was.y - was.x, n = t - d; z = mix( was.x, t, o / max( 1e-4, o + n ) ); break; } was = vec2( t, d );
    }
    p += go * z;
    #if NUM_DIR_LIGHTS > 0
    vec3 L = ( vec4( directionalLights[ 0 ].direction, 0. ) * viewMatrix ).xyz; float high = max( .15, dot( L, up ) ); vec3 to = ( L - up * dot( L, up ) ) / high * deep; vec2 lg = vec2( dot( gu, to ), dot( gv, to ) ); float dark = 0.;
    for ( int i = 1; i <= ${Math.max(4, Math.round(steps / 3))}; i ++ ) { float t = float( i ) / ${f(Math.max(4, Math.round(steps / 3)))} * z; dark = max( dark, z - t - 1. + textureLod( texN, vec3( settIn( p + lg * t ), float( vLayer ) ), lod ).a ); }
    settSun = 1. - smoothstep( .02, .2, dark ) * near;
    #endif
  }`
    : ''
}
  float row = floor( p.y ), shift = settShift( row ), s = p.x + shift, k = floor( s + .5 ), edge = k + cuts[ int( settRow( row ) ) * ${stones} + int( mod( k, ${f(stones)} ) ) ];
  vec2 wide = vec2( length( vec2( px.x, py.x ) ), length( vec2( px.y, py.y ) ) ); float thin = smoothstep( .6, 1.3, wide.y ); // stones and rows in one pixel, and 1 where a row is thinner than that
  // from a few metres on a little softer than the screen could show it, or joints and grain sparkle while you walk
  float soft = 1. + .5 * smoothstep( 4., 9., gap ) + .5 * thin; vec2 at = vec2( ( p.x + shift ) / many.x, ( settRow( row ) + p.y - row ) / many.y ); surfA = textureGrad( texA, vec3( at, float( vLayer ) ), dU * soft, dV * soft ); surfN = textureGrad( texN, vec3( at, float( vLayer ) ), dU * soft, dV * soft );
  // the dot of this stone, with an edge one pixel wide to its neighbours. Which of the thin rows a pixel hits is another one after every step, and
  // each is shifted by its own amount: far stones would jump to and fro. So there the rows lie less far apart from each other
  float line = floor( p.y + .5 ); vec2 rim = clamp( wide, .01, 1. ), dot1 = vec2( mix( k - floor( shift ) + clamp( ( s - edge ) / rim.x, - .5, .5 ), p.x + .5, .7 * thin ), line + clamp( ( p.y - line ) / rim.y, - .5, .5 ) );
  // this too softer than the screen could show it: what follows makes far stones stand out, and with them everything finer than a pixel, which flickers
  vec2 sx = px / ${f(N)}, sy = py / ${f(N)}; vec4 stone = textureGrad( stoneMap, dot1 / ${f(N)}, sx * 1.6, sy * 1.6 );
  // many stones in one pixel would become an even grey, but the eye goes on telling light ones from dark ones. So what sets a stone apart from
  // those around it counts for more far away. What a whole patch has in common does not, or the lane would turn to camouflage
  float crowd = smoothstep( .35, 2.2, ${f(dense)} * max( wide.y, .5 * wide.x ) );
  if ( crowd > 0. ) surfA.rgb = max( vec3( .02 ), .4 + ( surfA.rgb - .4 ) * ( 1. + 1.5 * crowd ) ), stone.rgb = max( vec3( .03 ), stone.rgb + ( stone.rgb - textureGrad( stoneMap, dot1 / ${f(N)}, sx * 5., sy * 5. ).rgb ) * 3.4 * crowd );
  float tall = surfN.a, top = smoothstep( .22, .42, tall ); surfA.rgb *= mix( vec3( 1. ), stone.rgb * 2.5, top ); surfN.a = mix( .5, 1., smoothstep( .1, .6, tall ) ); surfN.xy += ( stone.a - .5 ) * vec2( .05, .09 ) * top;
}`
