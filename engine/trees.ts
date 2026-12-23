// Draws thousands of trees: full models nearby, light ones across the square, pictures of trees beyond.
import * as THREE from 'three'
import { growTree, HABITS } from '../kit/trees.ts'
import { SPECIES, type Species } from '../kit/species.ts'
import type { Layers } from './textures.ts'
import { surfaceGeometry, surfaceMaterial } from './surface.ts'
import type { World } from './world.ts'

const VARIANTS = 2,
  TILE = 256
type Kind = { species: Species; h: number; r: number; near: THREE.InstancedMesh[]; mid: THREE.InstancedMesh[] }
type Tree = { x: number; y: number; z: number; h: number; r: number; k: number; turn: number; tone: number }

function leafMaterial(atlas: THREE.Texture, time: { value: number }, sun: THREE.Vector3, depth = false): THREE.Material {
  const m: any = depth
    ? new THREE.MeshDepthMaterial({ side: THREE.DoubleSide })
    : new THREE.MeshStandardMaterial({ roughness: 0.62, side: THREE.DoubleSide })
  m.onBeforeCompile = (s: any) => {
    s.uniforms.atlas = { value: atlas }
    s.uniforms.time = time
    s.uniforms.sunDir = { value: sun }
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute vec2 luv; attribute vec4 tone; attribute vec4 leafTint; varying vec2 vLuv; varying vec4 vTone; varying vec3 vLeaf, vWn2, vWp2, vWp3; uniform float time;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
{ vec3 w = ( instanceMatrix * vec4( position, 1. ) ).xyz; float g = sin( time * 1.1 + w.x * .11 + w.z * .09 ) * .6 + sin( time * 2.7 + w.x * .7 + w.y * .6 ) * .4; transformed += vec3( .05, .025, .04 ) * g * tone.z * ( .4 + position.y * .06 ); vWp2 = ( modelMatrix * vec4( w, 1. ) ).xyz; vWp3 = ( modelMatrix * instanceMatrix * vec4( transformed, 1. ) ).xyz; }
vLuv = luv; vTone = tone; vLeaf = leafTint.rgb; vWn2 = normalize( mat3( instanceMatrix ) * normal );`,
      )
    s.fragmentShader = s.fragmentShader.replace(
      '#include <common>',
      `#include <common>
varying vec2 vLuv; varying vec4 vTone; varying vec3 vLeaf, vWn2, vWp2, vWp3; uniform sampler2D atlas; uniform vec3 sunDir;\nvec3 LEAF( vec3 c ) { c = pow( c, vec3( 2.2 ) ); return mix( vec3( dot( c, vec3( .3, .6, .1 ) ) ), c, .52 ) * vec3( 5.7, 5.6, 4.6 ); }`,
    )
    if (depth)
      s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', 'if ( texture2D( atlas, vLuv ).a < .42 ) discard;')
    else
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
  vec4 tx = texture2D( atlas, vLuv ); vec2 du = fwidth( vLuv ) * 2048.; float lod = log2( max( max( du.x, du.y ), 1. ) ), edge = abs( dot( normalize( cross( dFdx( vWp3 ), dFdy( vWp3 ) ) ), normalize( vWp3 - cameraPosition ) ) ); if ( tx.a < mix( .98, .5 - .045 * lod, smoothstep( .14, .5, edge ) ) ) discard; // cards seen edge-on fade out
  float gap = distance( vWp3, cameraPosition ); if ( gap < 5. && fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ) > smoothstep( 1.6, 5., gap ) ) discard; // leaves right in front of the eyes dissolve, so low branches never hide the player
  diffuseColor = vec4( LEAF( tx.rgb ) * .5 * vLeaf * mix( vec3( .9, 1., .8 ), vec3( 1.18, 1.03, .85 ), vTone.y ), 1. );`,
        )
        .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;')
        .replace(
          '#include <aomap_fragment>',
          `float occ = mix( .6, 1.25, vTone.x ); reflectedLight.indirectDiffuse += airOn( air, - vWn2 ) * diffuseColor.rgb * vec3( .55, .6, .25 ); reflectedLight.indirectDiffuse *= occ; // and what shines through from behind
  reflectedLight.indirectSpecular *= occ * .35; reflectedLight.directDiffuse *= mix( .6, 1., vTone.x ); reflectedLight.directSpecular *= .35;
  #if NUM_DIR_LIGHTS > 0
  { vec3 V = normalize( vWp2 - cameraPosition ); float through = pow( clamp( dot( V, sunDir ), 0., 1. ), 3. ) * .9 + .22 * clamp( - dot( vWn2, sunDir ) + .4, 0., 1. ); float sh = 1.;
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 2
  sh = sunShadow();
  #endif
  reflectedLight.directDiffuse += directionalLights[ 0 ].color * diffuseColor.rgb * vec3( 1.1, 1.15, .45 ) * through * mix( .35, 1., vTone.x ) * sh * .34; }
  #endif`,
        )
  }
  m.customProgramCacheKey = () => 'leaf' + depth
  return m
}
/** Distant trees: one upright card each, showing a picture taken of the model when the game starts. */
function cardMaterial(albedo: THREE.Texture, normals: THREE.Texture, sun: THREE.Vector3, depth = false): THREE.Material {
  const m: any = depth
    ? new THREE.MeshDepthMaterial({ side: THREE.DoubleSide })
    : new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide })
  m.onBeforeCompile = (s: any) => {
    s.uniforms.pic = { value: albedo }
    s.uniforms.picN = { value: normals }
    s.uniforms.sunDir = { value: sun }
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec4 spot; attribute vec4 dims; attribute vec4 leafTint; varying vec2 vLuv; varying vec3 vLeaf, vX, vZ; uniform vec3 sunDir;',
      )
      .replace(
        '#include <begin_vertex>',
        `
  vec3 eye = ${depth ? 'spot.xyz + sunDir * 100.' : 'cameraPosition'}; vec2 to = normalize( eye.xz - spot.xz + 1e-4 ); vX = vec3( to.y, 0., - to.x ); vZ = vec3( to.x, 0., to.y );
  vec3 transformed = spot.xyz + vX * position.x * dims.x + vec3( 0., 1., 0. ) * ( position.y * dims.y - .02 * dims.y ); float c = mod( dims.z, 8. ), r = floor( dims.z / 8. ); vLuv = ( vec2( c, r ) + vec2( position.x * .5 + .5, position.y ) ) / 8.; vLeaf = leafTint.rgb;`,
      )
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3( 0., 1., 0. );')
    s.fragmentShader = s.fragmentShader.replace(
      '#include <common>',
      '#include <common>\nvarying vec2 vLuv; varying vec3 vLeaf, vX, vZ; uniform sampler2D pic, picN;',
    )
    if (depth) s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', 'if ( texture2D( pic, vLuv ).a < .4 ) discard;')
    else
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <map_fragment>',
          'vec4 tx = texture2D( pic, vLuv ), tn = texture2D( picN, vLuv ); if ( tx.a < .4 ) discard; diffuseColor = vec4( tx.rgb / max( tx.a, .3 ) * mix( vec3( .34 ), vLeaf * .5, clamp( tn.a / max( tx.a, .3 ), 0., 1. ) ), 1. );',
        )
        .replace(
          '#include <normal_fragment_begin>',
          'vec3 pn = tn.xyz / max( tx.a, .3 ) * 2. - 1.; vec3 normal = normalize( mat3( viewMatrix ) * ( vX * pn.x + vec3( 0., pn.y, 0. ) + vZ * max( pn.z, .3 ) ) ); vec3 nonPerturbedNormal = normal;',
        )
        .replace(
          '#include <aomap_fragment>',
          'reflectedLight.indirectDiffuse *= .95; reflectedLight.indirectSpecular *= .2; reflectedLight.directSpecular *= .2;',
        )
  }
  m.customProgramCacheKey = () => 'treecard' + depth
  return m
}

export class Trees {
  group = new THREE.Group()
  private kinds: Kind[] = []
  private cards!: THREE.InstancedMesh
  private list: Tree[] = []
  private dirty = true
  private at = new THREE.Vector3(1e9)
  nearR = 48
  midR = 150
  private cap = { near: 220, mid: 900, far: 9000 }
  count = 0
  private world: World
  private spotAttr!: THREE.InstancedBufferAttribute
  private dimAttr!: THREE.InstancedBufferAttribute
  private tintAttr!: THREE.InstancedBufferAttribute
  constructor(world: World) {
    this.world = world
    world.onChange.add(() => {
      this.dirty = true
    })
  }
  async load(renderer: THREE.WebGLRenderer, layers: Layers, sun: THREE.Vector3, time: { value: number }, base: string, density: number) {
    const atlas = await new THREE.TextureLoader().loadAsync(`${base}tex/leaves.webp`)
    atlas.colorSpace = THREE.NoColorSpace
    atlas.anisotropy = 4
    atlas.generateMipmaps = true
    atlas.minFilter = THREE.LinearMipmapLinearFilter
    const leaf = leafMaterial(atlas, time, sun),
      leafDepth = leafMaterial(atlas, time, sun, true),
      bark = surfaceMaterial(layers)
    this.nearR *= 0.6 + 0.4 * density
    this.midR *= 0.6 + 0.4 * density
    const make = (geo: THREE.BufferGeometry, mat: THREE.Material, cap: number, leaves: boolean) => {
      const m = new THREE.InstancedMesh(geo, mat, cap)
      m.count = 0
      m.frustumCulled = false
      m.castShadow = true
      m.receiveShadow = true
      if (leaves) {
        m.customDepthMaterial = leafDepth
        geo.setAttribute('leafTint', new THREE.InstancedBufferAttribute(new Uint8Array(cap * 4), 4, true))
      }
      this.group.add(m)
      return m
    }
    for (const s of SPECIES)
      for (let v = 0; v < VARIANTS; v++) {
        const [a, b] = [growTree(s, v, 1), growTree(s, v, 0)],
          parts = (t: typeof a, cap: number) => {
            const g = new THREE.BufferGeometry()
            g.setAttribute('position', new THREE.BufferAttribute(t.leaves.pos, 3))
            g.setAttribute('normal', new THREE.BufferAttribute(t.leaves.nor, 4, true))
            g.setAttribute('luv', new THREE.BufferAttribute(t.leaves.uv, 2))
            g.setAttribute('tone', new THREE.BufferAttribute(t.leaves.tone, 4, true))
            g.setIndex(new THREE.BufferAttribute(t.leaves.idx, 1))
            return [make(g, leaf, cap, true), make(surfaceGeometry(t.wood.pack()), bark, cap, false)]
          }
        this.kinds.push({ species: s, h: a.h, r: a.r, near: parts(a, this.cap.near), mid: parts(b, this.cap.mid) })
      }
    const { albedo, normals } = this.takePictures(renderer, layers, atlas)
    const quad = new THREE.BufferGeometry()
    quad.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3))
    quad.setIndex([0, 1, 2, 0, 2, 3])
    this.spotAttr = new THREE.InstancedBufferAttribute(new Float32Array(this.cap.far * 4), 4)
    this.dimAttr = new THREE.InstancedBufferAttribute(new Float32Array(this.cap.far * 4), 4)
    this.tintAttr = new THREE.InstancedBufferAttribute(new Uint8Array(this.cap.far * 4), 4, true)
    quad.setAttribute('spot', this.spotAttr)
    quad.setAttribute('dims', this.dimAttr)
    quad.setAttribute('leafTint', this.tintAttr)
    this.cards = new THREE.InstancedMesh(quad, cardMaterial(albedo, normals, sun), this.cap.far)
    this.cards.count = 0
    this.cards.frustumCulled = false
    this.cards.castShadow = true
    this.cards.receiveShadow = true
    this.cards.customDepthMaterial = cardMaterial(albedo, normals, sun, true)
    const id = new THREE.Matrix4()
    for (let i = 0; i < this.cap.far; i++) this.cards.setMatrixAt(i, id)
    this.group.add(this.cards)
  }
  private takePictures(renderer: THREE.WebGLRenderer, layers: Layers, atlas: THREE.Texture) {
    const target = () => {
      const t = new THREE.WebGLRenderTarget(TILE * 8, TILE * 8, {
        generateMipmaps: true,
        minFilter: THREE.LinearMipmapLinearFilter,
        magFilter: THREE.LinearFilter,
        type: THREE.HalfFloatType,
      })
      t.texture.anisotropy = 4
      return t
    }
    const [A, N] = [target(), target()],
      cam = new THREE.OrthographicCamera(-1, 1, 1, 0, -100, 100),
      scene = new THREE.Scene(),
      old = renderer.getRenderTarget(),
      colour = renderer.getClearColor(new THREE.Color()),
      alpha = renderer.getClearAlpha(),
      auto = renderer.autoClear
    const mat = (leaf: boolean, normal: boolean) =>
      new THREE.ShaderMaterial({
        glslVersion: THREE.GLSL3,
        side: THREE.DoubleSide,
        uniforms: { atlas: { value: atlas }, texA: layers.a as any },
        vertexShader: leaf
          ? 'in vec2 luv; in vec4 tone; out vec2 u; out vec4 t; out vec3 n; void main() { u = luv; t = tone; n = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }'
          : 'in vec2 auv; in vec4 tint; out vec2 u; out vec4 t; out vec3 n; void main() { u = auv; t = tint; n = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }',
        fragmentShader: `precision highp float; precision highp sampler2DArray; in vec2 u; in vec4 t; in vec3 n; out vec4 o; uniform sampler2D atlas; uniform sampler2DArray texA; void main() { ${leaf ? 'vec4 x = texture( atlas, u ); if ( x.a < .42 ) discard; vec3 c = pow( x.rgb, vec3( 2.2 ) ); c = mix( vec3( dot( c, vec3( .3, .6, .1 ) ) ), c, .52 ) * vec3( 5.7, 5.6, 4.6 ) * mix( .35, 1., t.x );' : 'vec3 c = texture( texA, vec3( u, floor( t.a * 255. + .5 ) ) ).rgb * 1.3 * pow( t.rgb, vec3( 2.2 ) );'} o = ${normal ? `vec4( normalize( n ) * .5 + .5, ${leaf ? '1.' : '0.001'} )` : 'vec4( c, 1. )'}; }`,
      })
    const mats = [mat(true, false), mat(false, false), mat(true, true), mat(false, true)]
    renderer.autoClear = false
    renderer.setClearColor(0x3d4a22, 0)
    ;[A, N].forEach((t, pass) => {
      renderer.setRenderTarget(t)
      renderer.clear()
      this.kinds.forEach((k, i) => {
        const h = k.h * 1.04,
          r = k.r * 1.28
        scene.clear()
        scene.add(new THREE.Mesh(k.near[0].geometry, mats[pass * 2]), new THREE.Mesh(k.near[1].geometry, mats[pass * 2 + 1]))
        scene.children.forEach(c => {
          c.frustumCulled = false
        })
        cam.left = -r
        cam.right = r
        cam.top = h
        cam.bottom = -0.02 * h
        cam.updateProjectionMatrix()
        t.viewport.set((i % 8) * TILE, Math.floor(i / 8) * TILE, TILE, TILE)
        t.scissor.copy(t.viewport)
        t.scissorTest = true
        renderer.setRenderTarget(t)
        renderer.render(scene, cam)
      })
      t.viewport.set(0, 0, TILE * 8, TILE * 8)
      t.scissorTest = false
    })
    renderer.setRenderTarget(old)
    renderer.setClearColor(colour, alpha)
    renderer.autoClear = auto
    mats.forEach(m => m.dispose())
    return { albedo: A.texture, normals: N.texture }
  }
  private collect() {
    this.list = []
    for (const b of this.world.blocks.values()) {
      const s = b.near ?? b.far
      if (!s) continue
      const p = this.world.pos(b.e, b.n),
        t = s.inst.trees
      for (let i = 0; i < t.length; i += 7) {
        const seed = t[i + 6]
        this.list.push({
          x: p.x + t[i],
          z: p.z - t[i + 1],
          y: t[i + 2],
          h: t[i + 3],
          r: t[i + 4],
          k: t[i + 5] * VARIANTS + (seed % VARIANTS),
          turn: (seed % 628) / 100,
          tone: ((seed >> 3) % 100) / 100,
        })
      }
    }
    this.count = this.list.length
  }
  update(eye: THREE.Vector3) {
    if (!this.cards || (!this.dirty && this.at.distanceToSquared(eye) < 16)) return
    if (this.dirty) {
      this.collect()
      this.dirty = false
    }
    this.at.copy(eye)
    const n = this.kinds.map(() => 0),
      md = this.kinds.map(() => 0),
      M = new THREE.Matrix4(),
      Q = new THREE.Quaternion(),
      Y = new THREE.Vector3(0, 1, 0),
      P = new THREE.Vector3(),
      S = new THREE.Vector3(),
      a2 = this.nearR ** 2,
      b2 = this.midR ** 2
    let f = 0
    const col = this.kinds.map(k => new THREE.Color(HABITS[k.species].tint).convertSRGBToLinear().multiplyScalar(1.0)),
      spot = this.spotAttr.array as Float32Array,
      dim = this.dimAttr.array as Float32Array,
      tint = this.tintAttr.array as Uint8Array
    const paint = (arr: Uint8Array, i: number, t: Tree) => {
      const c = col[t.k],
        v = 0.82 + t.tone * 0.34,
        w = 0.92 + ((t.tone * 7) % 1) * 0.2
      arr[i * 4] = Math.min(255, c.r * 255 * v * w * 2)
      arr[i * 4 + 1] = Math.min(255, c.g * 255 * v * 2)
      arr[i * 4 + 2] = Math.min(255, c.b * 255 * v * 2)
      arr[i * 4 + 3] = 255
    }
    for (const t of this.list) {
      const d = (t.x - eye.x) ** 2 + (t.z - eye.z) ** 2,
        k = this.kinds[t.k],
        sx = t.r / k.r,
        sy = t.h / k.h,
        near = d < a2 && n[t.k] < this.cap.near,
        mid = !near && d < b2 && md[t.k] < this.cap.mid
      if (near || mid) {
        const set = near ? k.near : k.mid,
          i = near ? n[t.k]++ : md[t.k]++
        M.compose(P.set(t.x, t.y, t.z), Q.setFromAxisAngle(Y, t.turn), S.set(sx, sy, sx))
        set[0].setMatrixAt(i, M)
        set[1].setMatrixAt(i, M)
        paint(set[0].geometry.getAttribute('leafTint').array as Uint8Array, i, t)
      } else if (f < this.cap.far) {
        spot.set([t.x, t.y, t.z, 0], f * 4)
        dim.set([t.r * 1.28, t.h * 1.06, t.k, 0], f * 4)
        paint(tint, f, t)
        f++
      }
    }
    this.kinds.forEach((k, i) => {
      for (const [set, c] of [
        [k.near, n[i]],
        [k.mid, md[i]],
      ] as [THREE.InstancedMesh[], number][]) {
        set.forEach(m => {
          m.count = c
          m.visible = c > 0
          m.instanceMatrix.clearUpdateRanges()
          m.instanceMatrix.addUpdateRange(0, c * 16)
          m.instanceMatrix.needsUpdate = true
        })
        set[0].geometry.getAttribute('leafTint').needsUpdate = true
      }
    })
    this.cards.count = f
    for (const a of [this.spotAttr, this.dimAttr, this.tintAttr]) {
      a.clearUpdateRanges()
      a.addUpdateRange(0, f * 4)
      a.needsUpdate = true
    }
  }
}
