// Converts the Rocketbox characters and motion clips to public/people/*.glb.  Needs the dev server (npm run dev) and Chrome.
import fs from 'node:fs'
import { chromium } from 'playwright-core'
const url = process.env.VIERTEL_URL ?? 'http://localhost:5317',
  clip = (f: string) => `/.data/raw/motion/fbx/${f}.fbx`
const jobs = [
  {
    out: 'man',
    avatar: '/.data/raw/avatars/Male_Adult_08/Male_Adult_08.fbx',
    clips: [
      ['idle', clip('m_idle_breathe_01'), { max: 6 }],
      ['walk', clip('m_walk_neutral')],
      ['run', clip('m_run_neutral')],
      ['sprint', clip('m_run_fast_01')],
      ['sit', clip('m_sit_chair_idle_neutral_01'), { max: 4 }],
    ],
  },
  {
    out: 'woman',
    avatar: '/.data/raw/avatars/Female_Adult_14/Female_Adult_14.fbx',
    clips: [
      ['idle', clip('f_idle_breathe_01'), { max: 6 }],
      ['walk', clip('f_walk_neutral')],
      ['run', clip('f_run_neutral')],
    ],
  },
]
const b = await chromium.launch({ channel: 'chrome', headless: true }),
  p = await b.newPage()
p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 300)))
p.on('pageerror', e => console.log(String(e).slice(0, 500)))
await p.goto(`${url}/pipeline/people.html`)
await p.waitForFunction('window.ready')
for (const j of jobs) {
  const r: any = await p.evaluate(([a, c]) => (window as any).convert(a, c), [j.avatar, j.clips] as any)
  fs.writeFileSync(`public/people/${j.out}.glb`, Buffer.from(r.data, 'base64'))
  console.log(j.out, (fs.statSync(`public/people/${j.out}.glb`).size / 1024).toFixed(0) + 'kB', JSON.stringify(r.info).slice(0, 2600))
}
await b.close()
