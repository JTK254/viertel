// Draws the survey of a block (or any window) as a north-up plan, with building ids and a metre grid.
//   node tools/plan.ts 404_5757_c4 [out.png] [--ids] [--px 1400] [--no-labels] [--pad 10]
//   node tools/plan.ts 404250,5757550,405150,5758250 out.png
// The labels are the last 8 characters of the ids; a list of the larger buildings follows, --ids lists all of them.
// Red-brown: buildings (dark: public ones). Green circles: trees. Dark boxes: parked cars. Lines: green hedges, black walls and fences.
// Dots: yellow lamps, blue benches, red traffic lights, black everything else. Purple: bridges.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { BLOCK, blockOrigin } from '../pipeline/geo.ts'
import { area } from './tasks.ts'
import { help, surveyOf } from './world.ts'

const root = path.resolve(import.meta.dirname, '..')
help(import.meta.filename)
const args = process.argv.slice(2),
  ids = args.includes('--ids') && !!args.splice(args.indexOf('--ids'), 1),
  flag = (n: string) => {
    const i = args.indexOf(n)
    if (i < 0) return undefined
    const v = args[i + 1]
    args.splice(i, n.startsWith('--no') ? 1 : 2)
    return v ?? ''
  }
const px = +(flag('--px') ?? 1400),
  pad = +(flag('--pad') ?? 8),
  labels = flag('--no-labels') === undefined,
  city = flag('--city') ?? 'nw/muenster'
const [target, outArg] = args
if (!target) {
  console.log('usage: node tools/plan.ts <block | e0,n0,e1,n1> [out.png]')
  process.exit(1)
}
const box = target.includes(',')
  ? target.split(',').map(Number)
  : (([e, n]) => [e - pad, n - pad, e + BLOCK + pad, n + BLOCK + pad])(blockOrigin(target))
const [X0, Y0, X1, Y1] = box,
  S = px / (X1 - X0),
  one = X1 - X0 < 400,
  out = outArg ?? path.join(root, '.shots', `plan-${target.replaceAll(',', '-')}.png`)

const FILL: Record<string, string> = {
  asphalt: '#8a8d92',
  concrete: '#b9b7b0',
  paving: '#cfc8bb',
  'paving-red': '#c8553d',
  sett: '#9d968c',
  gravel: '#d8ccb0',
  compacted: '#e2d3ae',
  dirt: '#b79a72',
  grass: '#a9cf86',
  'grass-paver': '#b8c79a',
  wood: '#b08a5a',
  metal: '#9999aa',
  sand: '#eedd9b',
  tartan: '#cc6655',
  water: '#5f9bc4',
  forest: '#6fa35c',
  scrub: '#86b36f',
  soil: '#8a6a4a',
  steps: '#777766',
}
let g = '',
  t = ''
const dir = path.join(root, 'world', city)
for (const id of fs.readdirSync(dir)) {
  const f = path.join(dir, id, 'survey.json')
  if (!fs.existsSync(f)) continue
  const [e, n] = blockOrigin(id)
  if (e + BLOCK < X0 || e > X1 || n + BLOCK < Y0 || n > Y1) continue
  const b = JSON.parse(fs.readFileSync(f, 'utf8'))
  const x = (v: number) => ((e + v / 100 - X0) * S).toFixed(1),
    y = (v: number) => ((Y1 - n - v / 100) * S).toFixed(1)
  const P = (p: number[], k = 2) => {
    let s = 'M'
    for (let i = 0; i < p.length; i += k) s += `${x(p[i])} ${y(p[i + 1])}${i + k < p.length ? 'L' : ''}`
    return s
  }
  for (const a of b.paint)
    g += `<path fill-rule="evenodd" d="${a.p.map((r: number[]) => P(r) + 'Z').join('')}" fill="${FILL[a.s] ?? '#f0f'}"/>`
  for (const m of b.marks)
    g += `<path d="${P(m.p)}" stroke="#fff" stroke-width="${Math.max(0.7, (m.w / 100) * S)}" stroke-dasharray="${m.k === 'dash' ? `${3 * S} ${3 * S}` : m.k === 'zebra' ? `${0.5 * S} ${0.5 * S}` : 'none'}" fill="none" opacity="${m.k === 'furt' ? 0.35 : 0.95}"/>`
  for (const h of b.buildings) {
    g += `<path fill-rule="evenodd" d="${h.foot.map((r: number[]) => P(r) + 'Z').join('')}" fill="${h.cls === 51009 ? 'none' : h.cls === 31001 ? (h.use >= 3000 && h.use < 4000 ? '#b8604a' : '#d8a48f') : '#999'}" stroke="#5b2f24" stroke-width=".6"/>`
    if (labels && one) {
      const r = h.foot[0]
      let cx = 0,
        cy = 0
      for (let i = 0; i < r.length; i += 2) {
        cx += r[i]
        cy += r[i + 1]
      }
      t += `<text x="${x((cx / r.length) * 2)}" y="${y((cy / r.length) * 2)}" font-size="9" text-anchor="middle" fill="#300">${h.id.slice(-8)}</text>`
    }
  }
  for (const l of b.lines)
    g += `<path d="${P(l.p)}" stroke="${l.k === 'hedge' ? '#2f6b2b' : '#444'}" stroke-width="${Math.max(1, (l.w / 100) * S)}" fill="none"/>`
  for (const r of b.trees)
    t += `<circle cx="${x(r[0])}" cy="${y(r[1])}" r="${((r[3] / 10) * S).toFixed(1)}" fill="${r[4] ? '#1f7a3a' : '#3c8f3c'}" opacity=".2" stroke="#113344" stroke-width=".4"/>`
  for (const c of b.cars)
    t += `<rect x="${-0.9 * S}" y="${-2.2 * S}" width="${1.8 * S}" height="${4.4 * S}" fill="#223344" transform="translate(${x(c[0])} ${y(c[1])}) rotate(${c[2]})"/>`
  for (const p of b.props)
    t += `<circle cx="${x(p[1])}" cy="${y(p[2])}" r="${one ? 2.6 : 1.6}" fill="${/lamp/.test(p[0]) ? '#ffbb00' : /signal/.test(p[0]) ? '#f00' : /bench/.test(p[0]) ? '#00f' : '#000'}"/>`
  for (const d of b.bridges) t += `<path d="${P(d.p, 3)}" stroke="#aa00ff" stroke-width="${(d.w / 100) * S}" fill="none" opacity=".6"/>`
  t += `<path d="M${x(0)} ${y(0)}H${x(25000)}V${y(25000)}H${x(0)}Z" fill="none" stroke="#d00" stroke-width=".8" stroke-dasharray="6 4"/><text x="${+x(0) + 6}" y="${+y(25000) + 16}" font-size="13" fill="#d00">${id}</text>`
  if (one && target === id)
    for (let m = 0; m <= BLOCK; m += 50)
      t += `<text x="${x(m * 100)}" y="${(px * (Y1 - Y0)) / (X1 - X0) - 2}" font-size="10" fill="#d00" text-anchor="middle">${m}</text><text x="2" y="${y(m * 100)}" font-size="10" fill="#d00">${m}</text><path d="M${x(m * 100)} ${y(0)}V${y(25000)}M${x(0)} ${y(m * 100)}H${x(25000)}" stroke="#d00" stroke-width=".25"/>`
}
const W = Math.round((X1 - X0) * S),
  H = Math.round((Y1 - Y0) * S)
fs.mkdirSync(path.dirname(out), { recursive: true })
await sharp(
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="Helvetica,Arial,sans-serif"><rect width="100%" height="100%" fill="#efe9dc"/>${g}${t}</svg>`,
  ),
)
  .png()
  .toFile(out)
console.log(path.relative(root, out))
if (one && !target.includes(',')) {
  const s = surveyOf(city, target),
    l = s.buildings
      .map(b => ({ b, a: area(b.foot[0]) }))
      .filter(q => ids || (q.b.h > 450 && q.a > 45))
      .sort((p, q) => q.a - p.a),
    at = (r: number[], k: number) => {
      let v = 0
      for (let i = k; i < r.length; i += 2) v += r[i]
      return (v / r.length / 50).toFixed(0)
    }
  console.log(`\n${l.length} ${ids ? 'buildings' : 'larger buildings (--ids: all of them)'}\n  ${'id'.padEnd(42)} m²    m high  x,y`)
  for (const { b, a } of l.slice(0, ids ? 999 : 40))
    console.log(
      `  ${b.id.padEnd(42)} ${a.toFixed(0).padEnd(5)} ${(b.h / 100).toFixed(1).padEnd(7)} ${at(b.foot[0], 0)},${at(b.foot[0], 1)}${b.name ? `  ${b.name}` : ''}`,
    )
  if (l.length > 40 && !ids) console.log(`  … ${l.length - 40} more`)
}
