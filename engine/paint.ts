// Car paint: a coloured layer, solid or full of metal flakes, under a clear coat that mirrors street, town and sky. The same material also
// covers what else is glossy on cars and bicycles: chrome and alloy, black gloss, lamp covers.
import { DUSTY } from '../kit/carpack.ts'
import { LAYER } from '../kit/materials.ts'
import { DARK, GAP, LIP, METAL, RIDGE, WIDEST } from '../kit/shutlines.ts'
import { MIRROR } from './mirror.ts'

/** How a surface of roughness `a` spreads a highlight. Both take the squared sine of the angle, because the cosine is too coarse for a clear
 *  coat. `lobe` (GGX) is for metal. `spot` is the sun in clear coat and glass: small and sharp, with only a breath of light around it. */
export const LOBE = /* glsl */ `
float lobe( float sin2, float nh, float a ) { float q = sin2 + nh * nh * a * a; return a * a / ( PI * q * q ); }
float spot( float sin2, float nh, float a ) { float c = max( nh * nh, .01 ); return exp( - sin2 / ( c * a * a ) ) / ( PI * a * a * c * c ) + .02 * lobe( sin2, nh, a + .07 ); }`
/** The angle one pixel of the picture covers, radians. The fleet keeps it up to date. */
export const pixel = { value: 1e-3 }
/** Colour of the dust that a street leaves on everything that drives on it. */
export const DUST = 'vec3( .175, .162, .14 )'
/** For the vertex shader, before the position: narrow strips on the skin, see kit/shutlines.ts. They stay a good pixel wide and get fainter in
 *  turn. `grow` is what to add to the position. A rounded strip mirrors the sky with its upper edge and the road with its lower one; when all
 *  of it is hardly wider than a pixel, that would leave black and white dashes. So then it lies flat and shows the mean of both. */
export const SEAM_VERTEX = /* glsl */ `
vec3 grow = vec3( 0. ); vSeam = 0.; float own = 1.; // own: how much is left of the line's own colour
#ifndef VEIL
if ( seam.x > 0. ) {
  int what = int( seam.x * 255. + .5 ), kind = what % ${RIDGE}; float wide = seam.w * ${WIDEST};
  vec3 side = vec3( seam.yz * 2. - 1., 0. ); side.z = 1. - abs( side.x ) - abs( side.y );
  if ( side.z < 0. ) side.xy = ( 1. - abs( side.yx ) ) * vec2( side.x < 0. ? -1. : 1., side.y < 0. ? -1. : 1. );
  side = normalize( side ); mat4 to = modelMatrix;
#ifdef USE_INSTANCING
  to = modelMatrix * instanceMatrix;
#endif
  vec3 v = cameraPosition - ( to * vec4( position, 1. ) ).xyz; float seen = wide * length( cross( mat3( to ) * side, v ) ) / ( dot( v, v ) * pixel ); // pixels across it
  if ( kind == ${GAP} ) vSeam = own = min( 1., seen );
  else {
    float round = smoothstep( 1.5, 5., seen ); if ( what != ${LIP} ) own = min( 1., seen / 1.35 ); vSeam = kind == ${METAL} ? - own - round : kind == ${DARK} ? 2. + own : 0.;
    vNormal = transformedNormal = normalize( ( viewMatrix * to * vec4( normal - side * dot( normal, side ) * ( 1. - round ), 0. ) ).xyz ); // the shadow is looked up along it as well
  }
  if ( what < ${RIDGE} ) grow = side * wide * max( 0., .675 / max( seen, .08 ) - .5 ); // exactly one pixel would jump between covering one and touching two
}
#endif`
/** For the vertex shader, after the tint is known. */
export const PAINT_VERTEX = /* glsl */ `
vLocal = position; vShade = vec2( shade.x, 1. ); vCoat = 0; vDust = vec2( shade.z * ${DUSTY.toFixed(2)}, shade.w * fract( ipaint.a ) );
#ifdef VEIL
vVeil = veil * ( 1. - shade.y );
#else
vShade.y -= shade.y;
#endif
if ( vLayer == ${LAYER.lacquer} && tint.r > .99 && tint.g > .99 && tint.b > .99 ) { vTint = ipaint.rgb; vCoat = 1 + look / 4 % 2; }
if ( vSeam < 0. || vSeam > 1. ) { vTint = mix( ipaint.rgb, vTint, own ); vCoat = 1 + look / 4 % 2; }`
export const PAINT_PARS_VERTEX = /* glsl */ `
attribute vec4 ipaint; // colour of the body, and its look: kit/cars.ts, lookOf
attribute vec4 shade; // see CarPart in kit/carpack.ts
varying vec3 vLocal; varying vec2 vShade; // how dark it is here, and whether the sun may shine on it: 0 for the lining
varying vec2 vDust; // how high the dust of the road climbs here, and how much of it there is
varying float vSeam; // how much is there of a line on the skin: gaps count from 0 to 1, metal downwards, to -1 while it is flat and to -2 when it is round, dark plastic from 2 to 3
flat varying int vCoat; // 1: the car's own colour, 2: the same, metallic
#ifdef VEIL
attribute float veil; varying float vVeil; // for wheels that turn fast, see engine/rims.ts
#else
attribute vec4 seam; uniform float pixel;
#endif`
export const PAINT_PARS = /* glsl */ `
varying vec3 vLocal; varying float vSeam; varying vec2 vShade, vDust; flat varying int vCoat; uniform float within;
#ifdef VEIL
varying float vVeil;
#endif
${MIRROR}
${LOBE}
// Share of the surface that lies under dust. It grows from nothing towards the road, a little cloudy; a breath of it is everywhere.
float dusted() {
  if ( vDust.y < .01 ) return 0.;
  if ( vDust.x > ${(DUSTY - 0.02).toFixed(2)} ) return vDust.y * .5;
  float low = 1. - vLocal.y / max( .1, vDust.x );
  if ( low > -.2 ) low += .22 * ( vnoise( vec2( vLocal.z + vLocal.x, vLocal.y * .55 ) * 6.5 ) - .5 );
  low = clamp( low * 1.25, 0., 1. ); return vDust.y * ( .035 + .5 * low * low * ( 1.6 - .6 * low ) );
}
vec3 h33( vec3 p ) { p = fract( p * vec3( .1031, .1030, .0973 ) ); p += dot( p, p.yxz + 33.33 ); return fract( ( p.xxy + p.yxx ) * p.zyx ); }`

/** Comes after all lights: weighs what they gave and puts the coat on top. */
export const PAINT_LIGHT = /* glsl */ `{
  reflectedLight.directDiffuse *= vShade.y; reflectedLight.directSpecular *= vShade.y;
  float open = 1. - vShade.x * ( 1. - .45 * within ); reflectedLight.indirectDiffuse *= open; reflectedLight.indirectSpecular *= open * open;
  reflectedLight.indirectDiffuse += within * vShade.x * .07 * skyAmbient * diffuseColor.rgb; // eyes get used to the dark of the cabin they are in
  if ( vLayer == ${LAYER.plain} ) { // Rubber and grained plastic: the grain shades its own shine, all the more the flatter one looks along it, and light goes to and fro in it.
    reflectedLight.directSpecular *= mix( .3, 1., clamp( dot( normal, geometryViewDir ), 0., 1. ) ); reflectedLight.indirectSpecular *= 1.5;
  }
  if ( vLayer == ${LAYER.lacquer} ) {
    vec3 N = normalize( ( vec4( normal, 0. ) * viewMatrix ).xyz ), V = cameraPosition - vWp; float away = length( V ); V /= away;
    vec3 R = reflect( - V, N ), H = normalize( V + sunDir ), sun = directLight.color, c = diffuseColor.rgb, x = cross( N, H ), arrives = ( reflectedLight.directDiffuse + reflectedLight.indirectDiffuse ) / max( c, vec3( 1e-4 ) );
    float nv = clamp( dot( N, V ), .001, 1. ), nl = max( dot( N, sunDir ), 0. ), nh = max( dot( N, H ), 0. ), vh = max( dot( V, H ), .1 ), sin2 = dot( x, x ), hit = nl / ( 4. * vh * vh );
    float wide = max( length( dFdx( R ) ), length( dFdy( R ) ) ), low = min( c.r, min( c.g, c.b ) ), high = max( c.r, max( c.g, c.b ) );
    float metal = vSeam < 0. ? min( 1., - vSeam ) : vCoat > 0 ? 0. : smoothstep( .1, .3, low ) * ( 1. - smoothstep( .1, .35, 1. - low / high ) ); // light grey gloss that is not body paint: chrome, alloy
    float matt = max( 0., vSeam - 2. ); // dark plastic has no coat
    if ( vSeam < 0. ) wide = max( wide, .8 * min( 1., 2. + vSeam ) ); else wide = max( wide, .8 * matt );
    nv = max( nv, min( .5, wide * .3 ) ); // a pixel that takes in a whole rounded edge is never as bright as the steepest part of it
    float coat = .04 + .96 * pow( 1. - nv, 5. ) * ( 1. - .8 * matt ), under = 1. - coat;
    if ( vCoat == 1 ) { // White would leave the film no room for the shape of the car, and a strong colour swallows more light than its number says.
      vec3 real = ( c * mix( .56, .86, low / max( high, 1e-4 ) ) / ( 1. + .55 * c * c ) + .0015 ) / max( c, vec3( 1e-4 ) ); reflectedLight.directDiffuse *= real; reflectedLight.indirectDiffuse *= real;
    } else if ( vCoat == 2 ) { // Flakes lie roughly flat: bright when one looks straight at them, darker and richer towards the edge.
      // The coat bends the light, so they see eye and sun steeper than those stand. Without that a roof glares as soon as one looks along it.
      vec3 v = refract( - V, N, .667 ), h = normalize( v + refract( - sunDir, N, .667 ) ), y = cross( N, h ); float vf = dot( v, h ), nf = max( - dot( N, h ), 0. );
      vec3 tone = mix( c, vec3( dot( c, vec3( .3, .5, .2 ) ) ), .1 ), k = ( pow( tone, vec3( 1.1 + .4 * ( 1. - nv ) ) ) + .006 ) * mix( .62, 1.02, nv ), bright = pow( tone, vec3( .85 ) ) + .006;
      float flare = .1 * nl / ( vf * vf ) * lobe( dot( y, y ), nf, .16 );
      if ( away < .7 && nl > 0. ) { // right in front of the eye single flakes flash up in the sun
        float px = max( length( dFdx( vLocal ) ), length( dFdy( vLocal ) ) ); vec3 r = h33( floor( vLocal / ( .0001 * exp2( max( 0., ceil( log2( px / .0001 ) ) ) ) ) + .5 ) + 61. );
        flare += smoothstep( .7, .35, away ) * ( pow( .5 + .5 * sin( 6.2832 * r.x + dot( H, ( r - .5 ) * 150. ) ), 26. ) - .157 ) * ( flare + .05 * nl );
      }
      reflectedLight.directDiffuse = sun * ( bright * flare + k * .15 * nl / PI );
      reflectedLight.indirectDiffuse = k * open * ( .5 * mirrored( air, vWp, N, normalize( N * .25 + R ), .5, vLocal.y ) + .45 * airOn( air, normalize( N + R * .7 ) ) ); // they mirror the street as well, but melted together, and two fifths of their light come from all around
    } else c = min( c, vec3( .76 ) );
    float a = max( sqrt( 6e-6 + .06 * wide * wide ), .5 * matt );
    vec3 shine = vec3( coat ), glint = vec3( ( .04 + .96 * pow( 1. - vh, 5. ) ) * ( 1. - .7 * matt ) * spot( sin2, nh, a ) );
    if ( metal > 0. ) {
      float rough = mix( .3, .07, smoothstep( .3, .55, low ) ); vec3 f0 = c * 1.2; f0 += ( 1. - f0 ) * pow( 1. - nv, 5. );
      shine = mix( shine, f0, metal ); under *= 1. - metal * .92; glint = mix( glint, f0 * lobe( sin2, nh, max( a, rough * rough + .02 ) ), metal ); wide = max( wide, rough * metal );
    }
    if ( vCoat == 0 && c.r > 12. * max( c.g, c.b ) ) reflectedLight.directDiffuse *= .42; // The red of a lamp is no pigment: more than half of the sun goes in and is lost in the housing. As bright as paint it would turn pink.
    reflectedLight.directDiffuse *= under; reflectedLight.indirectDiffuse *= under;
    reflectedLight.directSpecular = sun * glint * hit;
    reflectedLight.indirectSpecular = mirrored( air, vWp, N, R, wide, vLocal.y ) * shine * open;
    if ( film > 0. ) { // Dust lies on the coat and dulls it, all the more the flatter one looks along it. What comes off the brakes is darker.
      float veil = 1. - pow( 1. - film, 1. / max( nv, .25 ) ), clear = 1. - veil; vec3 dust = vDust.x < ${(DUSTY - 0.02).toFixed(2)} ? ${DUST} : vec3( .06, .052, .044 );
      reflectedLight.directDiffuse = reflectedLight.directDiffuse * clear + arrives * dust * veil; reflectedLight.indirectDiffuse *= clear;
      reflectedLight.directSpecular *= clear * clear; reflectedLight.indirectSpecular *= clear;
    }
    if ( vSeam < 0. ) { // The picture is smoothed before the film bends it: a line far brighter than white would turn every pixel white that it only touches, and look like a saw.
      vec3 all = reflectedLight.directSpecular + reflectedLight.indirectSpecular; float most = max( all.r, max( all.g, all.b ) ), room = mix( .75, 6., clamp( - 1. - vSeam, 0., 1. ) );
      if ( most > room ) { reflectedLight.directSpecular *= room / most; reflectedLight.indirectSpecular *= room / most; }
    }
    if ( vSeam > 0. && vSeam < 1.5 ) { float lit = 1. - .9 * vSeam; reflectedLight.directDiffuse *= lit; reflectedLight.indirectDiffuse *= lit; reflectedLight.directSpecular *= lit; reflectedLight.indirectSpecular *= lit; }
  }
}`
