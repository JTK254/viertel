// Windows: frame, sashes and bars drawn per pixel, a furnished room behind the pane, sky and skyline on it.
import * as THREE from 'three'
import type { PackedPanes } from '../kit/glass.ts'
import type { Packed } from '../kit/mesh.ts'
import { MIRROR, town } from './mirror.ts'
import type { SkyUniforms } from './sky.ts'
import { LOBE } from './paint.ts'
import { NOISE, REFLECT, surfaceGeometry } from './surface.ts'

export function windowMaterial(sky: SkyUniforms): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 })
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, sky)
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute vec2 win; attribute vec4 dim, spec, frame; varying vec2 vWin; flat varying vec4 vDim, vSpec, vFrame; varying vec3 vWp; flat varying vec3 vWn;`,
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
vWin = win; vDim = dim; vSpec = spec; vFrame = frame; vWp = ( modelMatrix * vec4( transformed, 1. ) ).xyz; vWn = normalize( mat3( modelMatrix ) * normal );`,
      )
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec2 vWin; flat varying vec4 vDim, vSpec, vFrame; varying vec3 vWp; flat varying vec3 vWn;
${NOISE}
${REFLECT}
float glassy; vec3 dayHere; float H1( float n ) { return fract( sin( n * 91.345 ) * 47453.5453 ); }
// distance from a point to the nearest piece of frame (negative inside the frame), and to its inner edge
float frameAt( vec2 p, out float outer ) {
  float W = vDim.x, H = vDim.y, a = min( vDim.z, W * .5 ), fw = vFrame.w * .001, top = H - p.y;
  if ( a > .02 ) { float w2 = W * .5, R = ( w2 * w2 + a * a ) / ( 2. * a ); if ( p.y > H - a - fw * 2. ) top = min( top, R - length( p - vec2( w2, H - R ) ) ); }
  outer = min( min( p.x, W - p.x ), min( p.y, top ) ); float d = outer - fw;
  float S = max( 1., floor( vSpec.x + .5 ) ), cw = W / S, xs = mod( p.x, cw ), mx = min( xs, cw - xs ); if ( S > 1.5 && p.x > cw * .5 && p.x < W - cw * .5 ) d = min( d, mx - fw * .62 );
  float ty = vDim.w * H; if ( ty > .01 ) d = min( d, abs( p.y - ty ) - fw * .62 );
  float bx = mod( vSpec.y, 16. ), by = floor( vSpec.y / 16. );
  if ( bx > 1.5 ) { float c = cw / bx, x = mod( xs, c ), e = min( x, c - x ); if ( xs > c * .5 && xs < cw - c * .5 ) d = min( d, e - .013 ); }
  if ( by > 1.5 ) { bool up = ty > .01 && p.y > ty; float y0 = up ? ty : 0., h = up ? H - ty : ( ty > .01 ? ty : H ), n = up ? max( 1., floor( by * h / max( ty, .1 ) + .5 ) ) : by, c = h / n, y = mod( p.y - y0, c ), e = min( y, c - y ); if ( p.y - y0 > c * .5 && p.y - y0 < h - c * .5 ) d = min( d, e - .013 ); }
  return d;
}
vec3 pick( float h ) { return h < .5 ? mix( vec3( .82, .78, .70 ), vec3( .74, .76, .74 ), h * 2. ) : mix( vec3( .85, .80, .66 ), vec3( .62, .68, .72 ), h * 2. - 1. ); }
vec3 roomAt( vec2 p, vec3 d, float seed ) { // d: x right, y up, z into the house
  p = clamp( p, vec2( 0. ), vDim.xy ); // windows smaller than a pixel are sampled outside their own outline
  float kind = mod( vSpec.z, 16. ), W = vDim.x, H = vDim.y, big = kind > 1.5 && kind < 3.5 ? 1. : 0., RW = max( W + 1.5, 3.3 + big * 3.5 ), RH = max( H + .25, 2.65 + big * .9 ), RD = 3.4 + seed * 1.6 + big * 3.;
  if ( kind > 3.5 ) return vec3( .035, .034, .032 );
  vec3 o = vec3( p.x + ( RW - W ) * ( .2 + .6 * H1( seed + 3. ) ), p.y + min( .85, RH - H - .15 ), 0. ), t3 = ( vec3( d.x > 0. ? RW : 0., d.y > 0. ? RH : 0., RD ) - o ) / ( d + vec3( d.x < 0. ? -1e-4 : 1e-4, d.y < 0. ? -1e-4 : 1e-4, 1e-4 ) ); float t = max( 0., min( t3.x, min( t3.y, t3.z ) ) );
  vec3 q = o + d * t, wall = pick( H1( seed + 1. ) ), c; float lamp = 0.;
  if ( t == t3.y ) { if ( d.y > 0. ) { c = vec3( .8 ); vec2 l = q.xz - vec2( RW, RD ) * .5; lamp = kind > .5 ? step( abs( mod( q.x, 1.8 ) - .9 ), .12 ) * step( abs( l.y ), RD * .35 ) : 0.; } else c = mix( vec3( .36, .23, .13 ), vec3( .28, .27, .26 ), step( .5, H1( seed + 5. ) ) ) * ( .85 + .15 * step( .5, fract( q.x * 5. ) ) ); }
  else if ( t == t3.z ) { c = wall; vec2 u = q.xy; if ( kind < .5 ) { float px = RW * ( .25 + .5 * H1( seed + 7. ) ); if ( abs( u.x - px ) < .42 && abs( u.y - 1.55 ) < .3 ) c = mix( vec3( .12 ), vec3( H1( seed + 8. ), H1( seed + 9. ), H1( seed + 10. ) ) * .7, step( abs( u.x - px ), .38 ) * step( abs( u.y - 1.55 ), .26 ) ); float dx = RW * step( .5, H1( seed + 11. ) ); if ( abs( u.x - dx ) < 1.3 && u.y < 2.02 && abs( u.x - dx ) > .35 ) c = vec3( .5, .42, .33 ) * .8; } else { vec2 g = u * vec2( 13., 2.7 ); float bay = floor( u.x / 1.05 ), s = h21( vec2( bay, floor( seed * 90. ) ) ), hue = h21( floor( g ) + 2. ); vec3 book = mix( mix( vec3( .55, .52, .46 ), vec3( .23, .27, .33 ), hue ), vec3( .42, .16, .13 ), step( .86, hue ) ); // shelves of files and books
    if ( u.y < 2.25 && s > .4 ) { c = vec3( .52, .50, .46 ) * .8; if ( fract( u.x / 1.05 ) > .05 && fract( g.y ) > .1 && fract( g.y ) < .62 + .3 * h21( floor( g ) + 7. ) && h21( floor( g ) + 11. ) > .16 ) c = book * ( .75 + .25 * step( .12, fract( g.x ) ) ); } } }
  else { c = wall * .86; }
  float zf = RD * ( .42 + .25 * H1( seed + 13. ) ), tf = ( zf ) / d.z; vec3 f = o + d * tf; // one piece of furniture in front of the back wall
  if ( tf < t ) { float cx = RW * ( .2 + .6 * H1( seed + 14. ) ), w = .5 + .6 * H1( seed + 15. ), h = kind < .5 ? ( H1( seed + 16. ) < .5 ? .8 : 1.9 ) : kind < 1.5 ? .75 : 1.25; if ( abs( f.x - cx ) < w && f.y < h ) { c = mix( vec3( .33, .24, .17 ), vec3( .30, .33, .36 ), H1( seed + 17. ) ); q = f; } if ( kind > .5 && kind < 1.5 && abs( f.x - cx ) < .27 && f.y > .85 && f.y < 1.2 ) { c = vec3( .10, .13, .16 ); q = f; } }
  float lit = exp( - max( q.z, 0. ) * .42 ) * .85 + .1; bool on = H1( seed + 21. ) < ( kind > 1.5 ? .8 : .12 );
  // lamps are weak against daylight: a lit shop is a little warmer and brighter than a dark one, but never brighter than the street in front of it
  return c * ( dayHere * lit * mix( .04, .06, big ) + ( on ? vec3( 1., .84, .6 ) * ( .05 + .035 * H1( seed + 22. ) ) : vec3( 0. ) ) ) + ( on ? lamp * vec3( 1., .92, .78 ) * 1.4 : vec3( 0. ) );
}
`,
      )
      .replace(
        '#include <map_fragment>',
        `
  vec3 up = vec3( 0., 1., 0. ), wT = normalize( cross( up, vWn ) ), wB = cross( vWn, wT ), V = normalize( vWp - cameraPosition ), d = vec3( dot( V, wT ), dot( V, wB ), max( 1e-3, - dot( V, vWn ) ) );
  vec2 aa2 = max( fwidth( vWin ), vec2( 1e-4 ) ); float aa = max( aa2.x, aa2.y ), out1, out2, fw = vFrame.w * .001, seed = vSpec.w / 255. + floor( mod( vWp.x + vWp.z, 97. ) ) * 0.;
  float dF = frameAt( vWin, out1 ), F = clamp( .5 - dF / aa, 0., 1. );
  vec2 pg = vWin + d.xy / d.z * .035; float dG = frameAt( clamp( pg, vec2( 0. ), vDim.xy ), out2 ), side = clamp( .5 - dG / aa, 0., 1. ) * ( 1. - F ); // the frame's inner flank, seen at an angle
  Air wallAir = airBy( vWp, vWn ); dayHere = airOn( wallAir, vWn ) * 4.4; // on open land as much as the sky gives the ground
  vec3 fcol = pow( vFrame.rgb / 255., vec3( 2.2 ) ); float groove = clamp( .5 - ( abs( out1 - fw * .42 ) - .003 ) / aa, 0., 1. ); fcol *= 1. - .45 * groove * F; fcol *= mix( 1., .55, side );
  float cover = max( F, side ), S = max( 1., floor( vSpec.x + .5 ) ), sash = floor( vWin.x / vDim.x * S ), kind = mod( vSpec.z, 16. );
  vec3 inner = roomAt( pg, d, seed + sash * 0. ); float cs = H1( seed + 31. ), u = pg.x / vDim.x, v = pg.y / vDim.y, fold = .82 + .18 * sin( pg.x * 46. + sin( pg.x * 11. ) * 2. );
  if ( kind < .5 ) { // curtains and blinds at home
    vec3 cloth = dayHere * .09 * fold;
    if ( cs < .30 ) inner = mix( inner, cloth * vec3( .93, .92, .88 ), .82 ); else if ( cs < .52 ) { float e = .16 + .1 * H1( seed + 32. ); inner = mix( inner, cloth * mix( vec3( .9, .86, .78 ), pick( H1( seed + 33. ) ), .7 ), .95 * step( min( u, 1. - u ), e ) ); } else if ( cs < .60 ) inner = mix( inner, cloth * vec3( .93, .92, .88 ), .85 * step( v, .45 ) ); else if ( cs < .70 ) { float e = 1. - ( .2 + .6 * H1( seed + 34. ) ); inner = mix( inner, dayHere * .09 * vec3( .8, .79, .75 ) * ( .8 + .2 * step( .18, fract( pg.y * 22. ) ) ), step( e, v ) ); }
  } else if ( kind < 1.5 && cs < .42 ) { float e = 1. - ( .25 + .75 * H1( seed + 35. ) ); inner = mix( inner, dayHere * .09 * vec3( .78, .79, .8 ) * ( .7 + .3 * smoothstep( .1, .5, fract( pg.y * 16. ) ) ), .9 * step( e, v ) ); }
  inner *= mix( .45, 1., smoothstep( 0., .09, dG ) );
  glassy = 1. - cover; diffuseColor.rgb = fcol * cover;
  float tl = H1( seed * 7. + sash ) - .5; vec3 R = reflect( V, normalize( vWn + wT * tl * .02 + wB * ( H1( seed * 9. + sash ) - .5 ) * .02 + wT * ( vnoise( vWin * 2.3 + seed * 9. ) - .5 ) * .012 ) );
  float fr = .08 + .92 * pow( 1. - clamp( d.z, 0., 1. ), 4. ); vec3 pane = inner * vec3( .86, .92, .89 ) * ( 1. - fr ) + mix( airOn( wallAir, R ) * ( .7 + .6 * h21( vec2( floor( atan( R.x, R.z ) * 9. ), 9. ) ) ), around( R ), smoothstep( .3, .8, airShare( wallAir, R ) ) ) * min( fr * 1.7, 1. );`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = .5;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = 0.;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += pane * glassy;')
      .replace(
        '#include <aomap_fragment>',
        'reflectedLight.directDiffuse *= 1. - glassy; reflectedLight.directSpecular *= 1. - glassy; reflectedLight.indirectSpecular *= 1. - glassy;',
      )
  }
  m.customProgramCacheKey = () => 'window'
  return m
}
export function windowGeometry(p: PackedPanes): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry(),
    at = (n: string, a: Float32Array | Uint8Array | Int8Array, s: number, norm = false) =>
      g.setAttribute(n, new THREE.BufferAttribute(a, s, norm))
  at('position', p.pos, 3)
  at('normal', p.nor, 4, true)
  at('win', p.uv, 2)
  at('dim', p.dim, 4)
  at('spec', p.spec, 4)
  at('frame', p.frame, 4)
  g.setIndex(new THREE.BufferAttribute(p.idx, 1))
  return g
}
/** See-through panes of glasshouses and bus shelters. */
export function clearGlass(sky: SkyUniforms): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({
    color: '#9fb5ad',
    roughness: 0.1,
    transparent: true,
    opacity: 1,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, sky)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp, vWn;').replace(
      '#include <project_vertex>',
      `#include <project_vertex>
vec4 gp = vec4( transformed, 1. ); vec3 gn = normal;
#ifdef USE_INSTANCING
gp = instanceMatrix * gp; gn = mat3( instanceMatrix ) * gn;
#endif
vWp = ( modelMatrix * gp ).xyz; vWn = mat3( modelMatrix ) * gn;`,
    )
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp, vWn;${NOISE}${REFLECT}`).replace(
      '#include <opaque_fragment>',
      `
  vec3 V = normalize( vWp - cameraPosition ), N = normalize( vWn ); if ( dot( N, V ) > 0. ) N = - N; float c = clamp( - dot( N, V ), 0., 1. ), fr = .08 + .92 * pow( 1. - c, 5. ), dirt = .05 + .07 * vnoise( vWp.xz * 1.7 + vWp.y );
  vec3 R = reflect( V, N ); outgoingLight = mix( airOn( air, R ), around( R ), smoothstep( .3, .8, airShare( air, R ) ) ) * fr + PI * airOn( air, N ) * vec3( .30, .34, .31 ) * dirt; diffuseColor.a = clamp( fr + dirt, 0., 1. ); outgoingLight /= max( diffuseColor.a, .01 );
  #include <opaque_fragment>`,
    )
  }
  m.customProgramCacheKey = () => 'clear'
  return m
}
/** Panes of cars: they mirror street, town and sky, and let through as much of what is behind them as their tint says (PANE in kit/cars.ts).
 *  What they show is added to the picture and the rest of it dimmed, so nothing looks milky. Draw them from far to near.
 *  `reach`: metres from which on cars have no panes any more, only black gloss. Up to there they close slowly, all but the clear covers of
 *  lamps, so that nobody sees them go. */
export function carGlass(sky: SkyUniforms, reach: number): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({
    roughness: 0.1,
    transparent: true,
    fog: false,
    // the pane counts as a surface, or the picture's ambient occlusion would draw the seats behind it on top of the sky it mirrors
    depthWrite: true,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
  })
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, sky, town, { reach: { value: reach } })
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 tint; varying vec3 vWp, vWn, vLocal, vShare;')
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
vec4 gp = vec4( transformed, 1. ); vec3 gn = normal;
#ifdef USE_INSTANCING
gp = instanceMatrix * gp; gn = mat3( instanceMatrix ) * gn;
#endif
vWp = ( modelMatrix * gp ).xyz; vWn = mat3( modelMatrix ) * gn; vLocal = position; vShare = tint.rgb;`,
      )
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWp, vWn, vLocal, vShare; uniform float reach;')
      .replace('#include <envmap_physical_pars_fragment>', `#include <envmap_physical_pars_fragment>\n${MIRROR}${LOBE}`)
      .replace(
        '#include <opaque_fragment>',
        `
  vec3 V = cameraPosition - vWp, N = normalize( vWn ), share = vShare; float away = length( V ); V /= away; float nv = dot( N, V );
  if ( nv < 0. ) { // the far pane, seen through the near one; or the driver looking out, whose view stays clear
    outgoingLight = vec3( 0. ); share = mix( vec3( .985 ), share, smoothstep( 1.4, 2.2, away ) ); diffuseColor.a = 1. - share.g;
  } else {
    // both faces of the pane mirror, and at a shallow angle light has a longer way through the tinted glass
    bool lamp = share.g > .9; nv = max( nv, .02 ); float shut = lamp ? 0. : smoothstep( .66, 1., away / reach ), one = .04 + .96 * pow( 1. - nv, 5. ), both = mix( 2. * one / ( 1. + one ), one, shut );
    vec3 R = reflect( - V, N ), H = normalize( V + sunDir ), x = cross( N, H ), pass = pow( share, vec3( 1. / sqrt( 1. - ( 1. - nv * nv ) / 2.31 ) ) ) * ( 1. - both ) * ( 1. - shut );
    float wide = max( length( dFdx( R ) ), length( dFdy( R ) ) ), vh = max( dot( V, H ), .1 );
    vec3 seen = mirrored( air, vWp, N, R, lamp ? max( wide, .4 ) : wide, vLocal.y );
    if ( lamp ) seen = .75 * mix( seen, vec3( dot( seen, vec3( .3, .5, .2 ) ) ), .6 ); // ribbed and bent much more than its shape here says, a cover mirrors a bit of everything
    outgoingLight = seen * both + directLight.color * .08 * spot( dot( x, x ), max( dot( N, H ), 0. ), sqrt( 6e-6 + .06 * wide * wide ) ) * max( dot( N, sunDir ), 0. ) / ( 4. * vh * vh );
    outgoingLight += airOn( air, N ) * vec3( .002, .012, .008 ) * ( 1. - nv ) * ( 1. - shut ); // glass is a little green where one looks along it
    outgoingLight += shut * vec3( .0065, .009, .011 ) * ( airOn( air, N ) + directLight.color * max( dot( N, sunDir ), 0. ) / PI );
    diffuseColor.a = 1. - dot( pass, vec3( .3, .5, .2 ) );
  }
  #include <opaque_fragment>`,
      )
  }
  m.customProgramCacheKey = () => 'car glass'
  return m
}
/** Panes seen from outside and from inside. The inner sides come first, so that the far pane of a car is drawn before the near one. */
export function paneGeometry(p: Packed): THREE.BufferGeometry {
  const g = surfaceGeometry(p),
    n = p.idx.length,
    i = new Uint32Array(n * 2)
  for (let k = 0; k < n; k += 3) i.set([p.idx[k], p.idx[k + 2], p.idx[k + 1]], k)
  i.set(p.idx, n)
  g.setIndex(new THREE.BufferAttribute(i, 1))
  return g
}
