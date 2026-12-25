import fs from 'node:fs'
import path from 'node:path'
import { gzipSync } from 'node:zlib'
import { defineConfig, type Plugin } from 'vite'
import { boardOf, buildersOf, modelOf } from './tools/board.ts'
import { landmarkFile, slugOf } from './tools/landmark.ts'
import { mapLabels, mapTile } from './tools/maps.ts'
import { navigationData } from './tools/navigation.ts'
import { BLOCK_ID, bundleOf, cities, indexOf, recipeOf, ROOT } from './tools/world.ts'

const json = (v: unknown) => Buffer.from(JSON.stringify(v))
/** Everything the game and the website download about the world, by the name they ask for. The dev server and the build use the same list. */
async function file(name: string): Promise<Buffer | null> {
  if (name === 'builders.json') return json(buildersOf())
  const m = /^([a-z]+\/[a-z-]+)\/(.+)$/.exec(name),
    city = m && cities().find(c => c.path === m[1])
  if (!city) return null
  const p = m![2],
    [block, inner] = p.split('/')
  if (p === 'index.json') return json(indexOf(city))
  if (p === 'board.json') return json(boardOf(city))
  if (p === 'model.json') return json(modelOf(city))
  if (p === 'map/labels.json') return json(mapLabels(city.path))
  if (p === 'map/routes.bin') return navigationData(city.path)
  if (/^map\/\d+_\d+\.webp$/.test(p)) return mapTile(city.path, p.slice(4, -5))
  if (!BLOCK_ID.test(block.replace(/\.bin$/, ''))) return null
  if (!inner) return gzipSync(bundleOf(city.path, block.slice(0, -4)), { level: 9 })
  if (inner === 'postcard.webp') return fs.readFileSync(`${ROOT}/world/${city.path}/${block}/postcard.webp`)
  const l = /^([a-z0-9-]+?)(\.far)?\.bin$/.exec(inner)
  return l ? fs.readFileSync(await landmarkFile(city.path, block, l[1], !l[2])) : null
}
const names = () => [
  'builders.json',
  ...cities().flatMap(c =>
    [
      ...['index.json', 'board.json', 'model.json', 'map/labels.json', 'map/routes.bin'],
      ...c.tiles.map(t => `map/${t}.webp`),
      ...Object.keys(indexOf(c).blocks).flatMap(b => [
        `${b}.bin`,
        ...(fs.existsSync(`${ROOT}/world/${c.path}/${b}/postcard.webp`) ? [`${b}/postcard.webp`] : []),
        ...(recipeOf(c.path, b)?.landmarks ?? []).flatMap(l => [`${b}/${slugOf(l.src)}.bin`, `${b}/${slugOf(l.src)}.far.bin`]),
      ]),
    ].map(f => `${c.path}/${f}`),
  ),
]
const world = (): Plugin => ({
  name: 'viertel-world',
  configureServer(s) {
    s.middlewares.use('/__folder', (_, res) => {
      res.end(ROOT)
    }) // tools/serve.ts asks whose server this is
    s.middlewares.use(async (q, r, next) => {
      const name = /^\/data\/([^?]+)/.exec(q.url ?? '')?.[1]
      if (!name) return next()
      try {
        const b = await file(name)
        if (!b) return next()
        r.setHeader(
          'content-type',
          name.endsWith('.json') ? 'application/json' : name.endsWith('.webp') ? 'image/webp' : 'application/octet-stream',
        )
        r.setHeader('cache-control', 'no-store')
        r.end(b)
      } catch (e) {
        console.error(String(e))
        r.statusCode = 500
        r.end(String(e))
      }
    })
  },
  async generateBundle() {
    await Promise.all(
      names().map(async n => {
        this.emitFile({ type: 'asset', fileName: `data/${n}`, source: (await file(n))! })
      }),
    )
  },
})
const pages = ['index.html', 'play/index.html', 'map/index.html', 'credits/index.html'].filter(f =>
  fs.existsSync(path.join(import.meta.dirname, f)),
)
export default defineConfig({
  base: './',
  plugins: [world()],
  worker: { format: 'es' },
  server: { port: 5317, watch: { ignored: ['**/.data/**', '**/.shots/**', '**/world/**'] } },
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 1500,
    reportCompressedSize: false,
    rollupOptions: {
      input: Object.fromEntries(pages.map(p => [p.replace(/\/?index\.html$/, '') || 'home', path.join(import.meta.dirname, p)])),
    },
  },
})
