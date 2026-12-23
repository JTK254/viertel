// Runs in several copies next to the game: fetches a block, grows its geometry, hands the arrays over.
import { BufferAttribute, BufferGeometry } from 'three'
import { MeshBVH } from 'three-mesh-bvh'
import { assemble, transferables, type BlockOut } from '../kit/block.ts'
import type { Recipe, Survey } from '../kit/types.ts'
import { paintSigns, type SignSheet } from './signs.ts'

export type Job = { id: string; url: string; fine: boolean }
export type Done = { id: string; fine: boolean; block: BlockOut; bvh: any; signs: SignSheet | null; roads: Survey['roads']; places: Survey['places'] }
const cache = new Map<string, Promise<{ survey: Survey; recipe?: Recipe }>>()
self.onmessage = async (e: MessageEvent<Job>) => {
  const { id, url, fine } = e.data
  try {
    let data = cache.get(url); if (!data) { data = fetch(url).then(r => { if (!r.ok) throw new Error(`${r.status}`); return r.json() }); cache.set(url, data); if (cache.size > 40) cache.delete(cache.keys().next().value!) }
    const { survey, recipe } = await data, block = assemble(survey, recipe, fine), move: Transferable[] = transferables(block)
    let bvh: any = null
    if (block.collider) { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(block.collider.pos, 3)); g.setIndex(new BufferAttribute(block.collider.idx, 1)); const s = MeshBVH.serialize(new MeshBVH(g, { targetLeafSize: 8 } as any), { cloneBuffers: false }); bvh = s; move.push(...(s.roots as ArrayBuffer[])) }
    const signs = block.signs.length ? await paintSigns(block.signs, fine) : null; if (signs) move.push(signs.image, signs.pos.buffer, signs.uv.buffer, signs.nor.buffer, signs.idx.buffer)
    ;(self as any).postMessage({ id, fine, block, bvh, signs, roads: survey.roads, places: survey.places } satisfies Done, [...new Set(move)])
  } catch (err) { cache.delete(url); (self as any).postMessage({ id, fine, error: String((err as Error)?.stack ?? err) }) }
}
