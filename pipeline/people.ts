// Makes public/people/ from the Rocketbox characters and motion clips that `node pipeline/fetch.ts people` brings.
//   node pipeline/people.ts [man] [woman]
import fs from 'node:fs'
import { PACE, type Who } from '../engine/pace.ts'
import { readFigure, writeGlb, type Figure } from './figure.ts'
import { crop, locks, open } from './jan.ts'
import { dye } from './lena-paint.ts'
import { dress } from './lena.ts'
import { gait, loop, type Gait } from './motion.ts'

const out = 'public/people/',
  clip = (f: string) => `.data/raw/motion/fbx/${f}.fbx`,
  size = (f: string) => `${f} ${(fs.statSync(out + f).size / 1024).toFixed(0)} kB`
/** Paces as in the game. The slow run only fills the gap between walking and running; the sprint is the fast run with longer strides. */
const SPRINT = { bob: 0.9, swing: 1.22, lean: 0.12, knee: 0.62, kick: 0.45, tuck: 0.6 },
  GAITS: Record<Who, Gait[]> = {
    man: [
      { name: 'walk', file: 'm_walk_neutral', pace: PACE.man.walk, stride: 1.48, sink: 1 },
      { name: 'jog', file: 'm_run_neutral', pace: 3.1, sink: 1 },
      { name: 'run', file: 'm_run_fast_01', pace: PACE.man.run, stride: 3.4, sway: 0.6, quick: 0.02, elbow: 0.25, sink: -3, land: [4, 0] },
      {
        name: 'sprint',
        file: 'm_run_fast_01',
        pace: PACE.man.fast,
        stride: 3.9,
        ...SPRINT,
        sway: 0.5,
        quick: 0.05,
        elbow: 0.6,
        lean: 0.05,
        knee: 0.42,
        tuck: 0.25,
        sink: -4.5,
        land: [7, -2],
      },
    ],
    woman: [
      { name: 'walk', file: 'f_walk_neutral', pace: PACE.woman.walk, sink: 1.5, stay: 2, wide: 3 },
      { name: 'jog', file: 'f_run_neutral', pace: 3.1, sink: 1, wide: 2 },
      {
        name: 'run',
        file: 'f_run_fast_01',
        pace: PACE.woman.run,
        stride: 3.55,
        sway: 0.7,
        lean: 0.05,
        knee: 0.26,
        tuck: 0.3,
        sink: 1.5,
        land: [5, 4],
      },
      {
        name: 'sprint',
        file: 'f_run_fast_01',
        pace: PACE.woman.fast,
        stride: 4.1,
        ...SPRINT,
        sway: 0.6,
        elbow: 0.3,
        sink: 2,
        land: [9, 3],
      },
    ],
  }
/** A person at the wheel needs only the breathing: arms and legs go where the car wants them. */
const TRUNK = /Spine|Neck|Clavicle/
function clips(who: Who, f: Figure) {
  const s = who === 'man' ? 'm' : 'f',
    gaits = GAITS[who].map(g => gait(f, { ...g, file: clip(g.file) }))
  for (const g of gaits) console.log(`  ${g.report}`)
  return [
    loop(f, 'idle', clip(`${s}_idle_breathe_01`)),
    ...gaits.map(g => g.clip),
    loop(f, 'sit', clip(`${s}_sit_chair_idle_neutral_01`), { to: 4.4, only: TRUNK }),
  ]
}
const wanted = process.argv.slice(2)
for (const who of ['man', 'woman'] as const) {
  if (wanted.length && !wanted.includes(who)) continue
  console.log(who)
  let f: Figure
  if (who === 'woman') {
    const from = '.data/raw/avatars/Sports_Female_02/',
      lena = dress(await readFigure(`${from}Sports_Female_02.fbx`))
    f = lena.figure
    await dye(f, lena.rims, from, out)
  } else {
    // body and face stay as they are; without the raw file those in the game serve as well
    const raw = '.data/raw/avatars/Male_Adult_08/Male_Adult_08.fbx',
      head = `${out}m014_head.webp`
    f = crop(await readFigure(fs.existsSync(raw) ? raw : `${out}man.glb`), await open(head), await open(head, 9))
    await locks(`${out}m014_opacity.webp`)
  }
  fs.writeFileSync(`${out}${who}.glb`, writeGlb(f, clips(who, f)))
  console.log(
    `  ${fs
      .readdirSync(out)
      .filter(n => n.startsWith(who) || n.startsWith(who === 'man' ? 'm014' : 'f013'))
      .map(size)
      .join(', ')}`,
  )
}
