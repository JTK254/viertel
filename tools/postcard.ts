// The picture of a block that everybody sees: in the pull request, on the map, on the website.
//   node tools/postcard.ts 404_5757_c4         looks from the recipe's "view" and writes world/…/404_5757_c4/postcard.webp
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import sharp from 'sharp'
import type { Recipe } from '../kit/types.ts'
import { requireBlock } from './ownership.ts'
import { formatRecipe } from './format.ts'
import { shoot, type ShotOptions } from './shot.ts'
import { cities, help, recipeOf, ROOT, surveyOf } from './world.ts'

export const POSTCARD = { w: 960, h: 600, kb: 110 }
/** Without a chosen view: from the longest named street in the block, along it. */
export function viewFor(city: string, block: string): string {
  const v = recipeOf(city, block)?.view
  if (v) return `${block}:${v[0]},${v[1]},${v[2]},${v[3] ?? 4},${v[4] ?? 62},${v[5] ?? 1.7}`
  let best = 0,
    at = [125, 20, 0]
  for (const r of surveyOf(city, block).roads)
    for (let i = 0; i + 3 < r.p.length; i += 2) {
      const [x, y, X, Y] = r.p.slice(i, i + 4).map(q => q / 100),
        dx = X - x,
        dy = Y - y,
        L = Math.hypot(dx, dy)
      for (const [a, b, c, d] of [
        [x, y, dx, dy],
        [X, Y, -dx, -dy],
      ])
        if (a > 8 && b > 8 && a < 242 && b < 242 && L > best) {
          best = L
          at = [a, b, ((Math.atan2(c, d) * 180) / Math.PI + 360) % 360]
        }
    }
  return `${block}:${at[0].toFixed(1)},${at[1].toFixed(1)},${at[2].toFixed(0)},4,65`
}
/** A fingerprint of everything in the recipe and the landmarks that one can see. The postcard carries it, and so tells which state of the block it shows;
 *  the dates of the files do not, because git writes new ones with every change of branch. */
function look(city: string, block: string) {
  const { title, stage, by, agents, confirmed, problems, about, compared, ...seen } = recipeOf(city, block)!,
    dir = `${ROOT}/world/${city}/${block}/landmarks`,
    h = createHash('sha256').update(formatRecipe(seen as Recipe))
  if (fs.existsSync(dir))
    for (const f of fs.readdirSync(dir).sort()) h.update(f + fs.readFileSync(`${dir}/${f}`, 'utf8').replace(/[\s;,'"`()]/g, '')) // how code is laid out changes no picture
  return h.digest('hex').slice(0, 12)
}
/** Whether the postcard shows the block as it is now. Undefined for an old one that does not say. */
export async function upToDate(city: string, block: string) {
  const file = `${ROOT}/world/${city}/${block}/postcard.webp`
  if (!fs.existsSync(file)) return false
  const said = /viertel ([0-9a-f]{12})/.exec((await sharp(file).metadata()).exif?.toString('latin1') ?? '')?.[1]
  return said && said === look(city, block)
}
export async function postcard(city: string, block: string, o: ShotOptions = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'viertel-')),
    shot = path.join(dir, 'p.png')
  try {
    const [r] = await shoot([{ out: shot, view: viewFor(city, block) }], { size: '1440x900', ...o })
    if (!r.ok) throw new Error(r.note)
    const file = `${ROOT}/world/${city}/${block}/postcard.webp`,
      shows = { IFD0: { ImageDescription: `viertel ${look(city, block)}` } }
    let q = 82,
      b: Buffer
    do {
      b = await sharp(shot).resize(POSTCARD.w, POSTCARD.h).withExif(shows).webp({ quality: q, effort: 6 }).toBuffer()
      q -= 8
    } while (b.length > POSTCARD.kb * 1024 && q > 30)
    fs.writeFileSync(file, b)
    return { file, kb: b.length / 1024, note: r.note }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}
if (import.meta.filename === process.argv[1]) {
  help(import.meta.filename)
  const software = process.argv.includes('--software'),
    blocks = process.argv.slice(2).filter(a => !a.startsWith('--'))
  if (!blocks.length) {
    console.log('usage: node tools/postcard.ts <block>')
    process.exit(1)
  }
  for (const b of blocks) {
    const c = cities().find(c => surveyOf(c.path, b))
    if (!c) {
      console.error(`There is no surveyed block ${b}.`)
      process.exit(1)
    }
    try {
      await requireBlock(b)
      const p = await postcard(c.path, b, software ? { software, q: 'low' } : {})
      console.log(`${path.relative(ROOT, p.file)}  ${p.kb.toFixed(0)} kB. Look at it before you hand it in.`)
    } catch (e) {
      console.error((e as Error).message)
      process.exit(1)
    }
  }
}
