// Takes pictures of the game with a headless browser, so an agent can look at its own work.
//   node tools/shot.ts out.jpg E,N,height,bearing[,pitch[,fov]] [out2.jpg …]   (height: metres above sea level, or +m above ground)
//   Options: --size 1280x720  --q high|medium|low  --url http://…  --query extra=1
import { spawn } from 'node:child_process'
import path from 'node:path'
import { chromium } from 'playwright-core'
import { terrainOf } from '../kit/ground.ts'
import { blockIdAt, blockOrigin } from '../pipeline/geo.ts'
import { cities, ROOT, surveyOf } from './world.ts'

const args = process.argv.slice(2), opt = (k: string, d: string) => { const i = args.indexOf(`--${k}`); return i < 0 ? d : args.splice(i, 2)[1] }
const [W, H] = opt('size', '1280x720').split('x').map(Number), quality = opt('q', 'high'), extra = opt('query', ''), given = opt('url', ''), url = given || 'http://localhost:5317'
const up = async () => { try { return (await fetch(`${url}/play/`)).ok } catch { return false } }
let server: ReturnType<typeof spawn> | null = null
if (!given && !(await up())) { server = spawn(process.execPath, [path.join(ROOT, 'node_modules/vite/bin/vite.js')], { cwd: ROOT, stdio: 'ignore' }); for (let i = 0; i < 60 && !(await up()); i++) await new Promise(r => setTimeout(r, 250)) }
const browser = await chromium.launch({ channel: process.env.CHROME_PATH ? undefined : 'chrome', executablePath: process.env.CHROME_PATH, headless: true, args: ['--use-angle=' + (process.platform === 'darwin' ? 'metal' : 'default'), '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] })
let bad = 0
try {
  for (let i = 0; i + 1 < args.length; i += 2) {
    const [out, view] = [args[i], args[i + 1]], v = view.split(','), page = await browser.newPage({ viewport: { width: W, height: H } }), t0 = Date.now(), log: string[] = []
    if (v[2]?.startsWith('+')) { const id = blockIdAt(+v[0], +v[1]), [e, n] = blockOrigin(id), c = cities().find(c => { try { return !!surveyOf(c.path, id) } catch { return false } }); v[2] = String((c ? terrainOf(surveyOf(c.path, id)).at(+v[0] - e, +v[1] - n) : 60) + +v[2]) }
    page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning' && !/GPU stall|ReadPixels/.test(m.text())) log.push(m.text().slice(0, 900)) }); page.on('pageerror', e => log.push(String(e.stack ?? e).slice(0, 900)))
    await page.goto(`${url}/play/?shot=${v.join(',')}&q=${quality}${extra ? '&' + extra : ''}`)
    try { await page.waitForFunction('window.viertel && window.viertel.ready', null, { timeout: 60000 }) } catch { log.push('timed out before everything was loaded'); bad = 1 }
    await page.screenshot({ path: out, type: /\.jpe?g$/.test(out) ? 'jpeg' : 'png', ...(/\.jpe?g$/.test(out) ? { quality: 88 } : {}) })
    const st: any = await page.evaluate('(() => { const v = window.viertel; if (!v) return null; return { calls: v.renderer.info.render.calls, mtris: +(v.renderer.info.render.triangles / 1e6).toFixed(2), errors: v.world.errors } })()').catch(() => null)
    console.log(`${out}  ${((Date.now() - t0) / 1000).toFixed(1)}s  ${st ? `${st.calls} calls, ${st.mtris} M triangles (with shadows)` : ''}${log.length ? '\n  ' + [...new Set(log)].slice(0, 8).join('\n  ') : ''}`); await page.close()
  }
} finally { await browser.close(); server?.kill() }
process.exit(bad)
