import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import { landmarkFile, slugOf } from './tools/landmark.ts'
import { mapLabels, mapTile } from './tools/maps.ts'
import { bundleOf, cities, indexOf, recipeOf } from './tools/world.ts'

/** Serves world/ as the game expects it: data/<land>/<city>/index.json and one bundle per block. */
const world = (): Plugin => ({
  name: 'viertel-world',
  configureServer(s) {
    s.middlewares.use(async (q, r, next) => {
      const t = /^\/data\/([a-z]+\/[a-z-]+)\/map\/(labels\.json|\d+_\d+\.webp)/.exec(q.url ?? '')
      if (t) { try { r.setHeader('cache-control', 'no-store'); if (t[2] === 'labels.json') { r.setHeader('content-type', 'application/json'); r.end(JSON.stringify(mapLabels(t[1]))) } else { r.setHeader('content-type', 'image/webp'); r.end(await mapTile(t[1], t[2].slice(0, -5))) } } catch (e) { r.statusCode = 500; r.end(String(e)) } return }
      const l = /^\/data\/([a-z]+\/[a-z-]+)\/(\d+_\d+_[a-d][1-4])\/([a-z0-9-]+?)(\.far)?\.bin/.exec(q.url ?? '')
      if (l) { try { const f = await landmarkFile(l[1], l[2], l[3], !l[4]); r.setHeader('content-type', 'application/octet-stream'); r.setHeader('cache-control', 'no-store'); r.end(fs.readFileSync(f)) } catch (e) { console.error(String(e)); r.statusCode = 500; r.end(String(e)) } return }
      const m = /^\/data\/([a-z]+\/[a-z-]+)\/(index|\d+_\d+_[a-d][1-4])\.json/.exec(q.url ?? ''); if (!m) return next()
      try { r.setHeader('content-type', 'application/json'); r.setHeader('cache-control', 'no-store'); r.end(m[2] === 'index' ? JSON.stringify(indexOf(cities().find(c => c.path === m[1])!)) : bundleOf(m[1], m[2])) } catch (e) { r.statusCode = 500; r.end(String(e)) }
    })
  },
  async generateBundle() {
    for (const c of cities()) { this.emitFile({ type: 'asset', fileName: `data/${c.path}/map/labels.json`, source: JSON.stringify(mapLabels(c.path)) }); for (const t of c.tiles) this.emitFile({ type: 'asset', fileName: `data/${c.path}/map/${t}.webp`, source: await mapTile(c.path, t) }); const i = indexOf(c); this.emitFile({ type: 'asset', fileName: `data/${c.path}/index.json`, source: JSON.stringify(i) }); for (const b in i.blocks) { this.emitFile({ type: 'asset', fileName: `data/${c.path}/${b}.json`, source: bundleOf(c.path, b) }); for (const l of recipeOf(c.path, b)?.landmarks ?? []) for (const fine of [true, false]) this.emitFile({ type: 'asset', fileName: `data/${c.path}/${b}/${slugOf(l.src)}${fine ? '' : '.far'}.bin`, source: fs.readFileSync(await landmarkFile(c.path, b, l.src, fine)) }) } }
  },
})
const pages = ['index.html', 'play/index.html', 'map/index.html'].filter(f => fs.existsSync(path.join(import.meta.dirname, f)))
export default defineConfig({
  base: './', plugins: [world()], worker: { format: 'es' },
  server: { port: 5317, strictPort: true, watch: { ignored: ['**/.data/**', '**/world/**/survey.json'] } },
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 1500, rollupOptions: { input: Object.fromEntries(pages.map(p => [p.replace(/\/?index\.html$/, '') || 'home', path.join(import.meta.dirname, p)])) } },
})
