// Sets up renderer, light, materials and the streamed city. Shared by the game and the screenshot tool.
import * as THREE from 'three'
import { clearGlass, windowMaterial } from './glass.ts'
import { Light } from './light.ts'
import { makeComposer, QUALITY, sharpness, type Quality } from './post.ts'
import { MOMENT, Sky } from './sky.ts'
import { surfaceMaterial } from './surface.ts'
import { stainMaterial } from './wear.ts'
import { loadLayers, type Layers } from './textures.ts'
import { waterMaterial } from './water.ts'
import { World, type CityIndex, type Materials } from './world.ts'

export type Stage = Awaited<ReturnType<typeof openStage>>
export async function openStage(canvas: HTMLCanvasElement, base: string, city: string, quality: Quality, note: (s: string) => void) {
  const q = QUALITY[quality],
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false })
  renderer.setPixelRatio(sharpness(q))
  renderer.setSize(innerWidth, innerHeight, false)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = q.soft ? THREE.BasicShadowMap : THREE.PCFShadowMap // plain depths for the soft ones, see sky.ts
  renderer.toneMapping = THREE.NoToneMapping
  renderer.info.autoReset = false
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.18, 3200)
  camera.position.set(0, 60, 0)
  scene.fog = new THREE.FogExp2(0xffffff, MOMENT.haze)
  const sky = new Sky(scene, q.shadows),
    time = { value: 0 }
  note('Loading map and materials')
  const [index, tex] = await Promise.all([
    fetch(`${base}data/${city}/index.json`).then(r => {
      if (!r.ok) throw new Error(`city index: ${r.status}`)
      return r.json() as Promise<CityIndex>
    }),
    loadLayers(renderer, base, q.full),
    sky.load(renderer, base),
  ])
  ;(scene.fog as THREE.FogExp2).color.copy(sky.uniforms.skyAmbient.value).multiply(new THREE.Color().fromArray(MOMENT.mist))
  const layers: Layers = tex.layers,
    cobbles = { relief: q.relief, dense: Math.max(1, sharpness(q) / devicePixelRatio) },
    mats: Materials = {
      solid: surfaceMaterial(layers, cobbles),
      over: surfaceMaterial(layers, { decal: true, ...cobbles }),
      stains: stainMaterial(),
      panes: windowMaterial(sky.uniforms),
      clear: clearGlass(sky.uniforms),
      water: waterMaterial(sky.uniforms, time),
      sign: map => new THREE.MeshStandardMaterial({ map, roughness: 0.55, side: THREE.DoubleSide, alphaTest: 0.4 }),
    }
  const world = new World(index, index.seed, mats, id => new URL(`${base}data/${city}/${id}.bin`, location.href).href)
  world.near = q.near
  scene.add(world.root)
  const light = new Light(renderer, world, sky.light, q.light)
  let composer = makeComposer(renderer, scene, camera, quality)
  composer.setSize(innerWidth, innerHeight, false)
  const resize = () => {
    renderer.setPixelRatio(sharpness(q) * stage.share)
    renderer.setSize(innerWidth, innerHeight, false)
    composer.setSize(innerWidth, innerHeight, false)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  addEventListener('resize', resize)
  const stage = {
    renderer,
    scene,
    camera,
    sky,
    world,
    light,
    layers,
    mats,
    time,
    index,
    quality,
    q,
    texturesFull: tex.full,
    /** How much of the sharpness of this picture level is left, 1 for all of it: the game gives some up when the frames take too long. */
    share: 1,
    get composer() {
      return composer
    },
    resize,
  }
  return stage
}
