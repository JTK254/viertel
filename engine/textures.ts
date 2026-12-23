// Loads the material layers into two texture arrays: small versions first so the world shows up at once, full ones after.
import * as THREE from 'three'
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js'
import { MAT_NAMES } from '../kit/materials.ts'

export type Layers = { a: { value: THREE.CompressedArrayTexture | null }; n: { value: THREE.CompressedArrayTexture | null } }
type Mip = { data: Uint8Array; width: number; height: number }

async function stack(loader: KTX2Loader, base: string, set: string, map: 'a' | 'n', aniso: number) {
  const t = (await Promise.all(
    MAT_NAMES.map(n => loader.loadAsync(`${base}tex/${set}/${n}.${map}.ktx2`)),
  )) as unknown as (THREE.CompressedTexture & { mipmaps: Mip[] })[]
  const f = t[0],
    mips = f.mipmaps.map((m, l) => {
      const size = m.data.byteLength,
        data = new Uint8Array(size * t.length)
      t.forEach((q, i) => data.set(q.mipmaps[l].data, i * size))
      return { data, width: m.width, height: m.height }
    })
  const out = new THREE.CompressedArrayTexture(mips as any, f.image.width, f.image.height, t.length, f.format, f.type)
  out.wrapS = out.wrapT = THREE.RepeatWrapping
  out.minFilter = THREE.LinearMipmapLinearFilter
  out.magFilter = THREE.LinearFilter
  out.anisotropy = aniso
  out.colorSpace = map === 'a' ? THREE.SRGBColorSpace : THREE.NoColorSpace
  out.needsUpdate = true
  t.forEach(q => q.dispose())
  return out
}
export async function loadLayers(
  renderer: THREE.WebGLRenderer,
  base: string,
  full = true,
): Promise<{ layers: Layers; full: Promise<void> }> {
  const loader = new KTX2Loader().setTranscoderPath(`${base}basis/`).detectSupport(renderer),
    an = Math.min(8, renderer.capabilities.getMaxAnisotropy()),
    layers: Layers = { a: { value: null }, n: { value: null } }
  const set = async (s: string) => {
    const [a, n] = await Promise.all([stack(loader, base, s, 'a', an), stack(loader, base, s, 'n', an)])
    const old = [layers.a.value, layers.n.value]
    layers.a.value = a
    layers.n.value = n
    old.forEach(o => o?.dispose())
  }
  await set('low')
  return { layers, full: full ? set('full').finally(() => loader.dispose()) : Promise.resolve() }
}
