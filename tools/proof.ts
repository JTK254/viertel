// The proof that somebody has compared pictures before a change to the look of the city is handed in: which files shape the picture,
// a fingerprint of them, and the report that tools/realism.ts writes. Needs no browser, so the desk can ask at any time.
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import type { Recipe } from '../kit/types.ts'
import { formatRecipe } from './format.ts'
import { git } from './github.ts'
import { ROOT } from './world.ts'

/** Everything that tools/realism.ts writes lies here, and git ignores it. */
export const OUT = `${ROOT}/.shots/realism`,
  REPORT = `${OUT}/report.json`
/** One picture in numbers. Brightness goes from 0 to 255, shares and saturation are percent. */
export type Look = {
  bright: number
  /** The brightest hundredth of the picture is at least this bright … */ top: number
  /** … and the darkest twentieth at most this. */ low: number
  black: number
  burnt: number
  colour: number
  /** What the graphics card was asked to draw, with shadows. The game says it, a photo cannot. */ calls?: number
  mtris?: number
}
/** Milliseconds for one frame, each the middle of several turns. `diff` is the middle of the differences within a turn, `noise` how far they lie apart. */
export type Frames = { q: string; size: string; before: number; after: number; diff: number; noise: number }
export type Report = {
  /** Of the files that the pictures show, see fingerprint(). */ fingerprint: string
  /** The commit of the project's main they were compared with. */ base: string
  q: string
  size: string
  views: { name: string; title: string; view: string; /** Missing where the project has nothing yet. */ before?: Look; after: Look }[]
  /** Missing without a graphics card: then nobody can measure how long a player's takes. */ card?: string
  frames?: Frames[]
}

/** Whether a file changes how the city looks for everybody. The invitation, the icon and the start page's pictures lie in public/ as well, but not in the city. */
export const looks = (file: string) => /^(kit|engine|public)\//.test(file) && !/^public\/(join\.txt|icon\.svg|share\.jpg|home\/)/.test(file)
/** … or how one place looks. Notes and postcards tell about it, they do not change it. */
const shapes = (file: string) => looks(file) || (file.startsWith('world/') && !/\/(NOTES\.md|postcard\.webp|landmarks\.json)$/.test(file))
/** What one can see of a recipe. The rest says who made it, what it is called and where to look from. */
export const visible = ({ title, stage, by, agents, confirmed, problems, about, view, compared, ...seen }: Recipe) => seen as Recipe

/** A fingerprint of everything that shapes the picture, as it lies in this folder, committed or not. The desk tidies up code and recipes when
 *  something is handed in, and takes postcards. None of that changes a picture, so none of it changes the fingerprint: otherwise the desk
 *  itself would make every report old. */
export async function fingerprint(): Promise<string> {
  const { parseSync } = await import('vite'),
    h = createHash('sha256'),
    files = git('ls-files', '-co', '--exclude-standard', '-z', '--', 'kit', 'engine', 'public', 'world').split('\0')
  /** A program without comments and layout: neither where things stand nor how a text or a name is quoted. One that cannot be read counts as it is written. */
  const code = (file: string, text: string) => {
    const { program, errors } = parseSync(file, text, { preserveParens: false } as object)
    return errors.length
      ? text
      : JSON.stringify(program, function (this: any, k, v) {
          if (k === 'start' || k === 'end' || (k === 'raw' && this.type === 'Literal')) return
          const name = k === 'key' && !this.computed ? (v?.name ?? v?.value) : undefined
          return name === undefined ? v : String(name)
        })
  }
  const recipe = (text: string) => {
    try {
      return formatRecipe(visible(JSON.parse(text)))
    } catch {
      return text
    }
  }
  for (const f of [...new Set(files)].filter(shapes).sort()) {
    const file = `${ROOT}/${f}`
    if (!fs.existsSync(file)) continue // deleted, but git has not been told yet
    const b = fs.readFileSync(file)
    h.update(`\0${f}\0`).update(f.endsWith('.ts') ? code(f, b.toString()) : f.endsWith('/recipe.json') ? recipe(b.toString()) : b)
  }
  return h.digest('hex')
}
/** The last report, if it shows this folder as it is now, compared with this commit of the project's main or one that looks the same. */
export async function fitting(base: string): Promise<Report | undefined> {
  if (!fs.existsSync(REPORT)) return
  let r: Report
  try {
    r = JSON.parse(fs.readFileSync(REPORT, 'utf8'))
    if (r.base !== base && git('diff', '--no-renames', '--name-only', r.base, base).split('\n').some(shapes)) return
  } catch {
    return // half written, or from a history that is gone
  }
  return r.fingerprint === (await fingerprint()) ? r : undefined
}

const n = (v: number, digits = 0) => String(+v.toFixed(digits)),
  signed = (v: number) => (+v.toFixed(1) > 0 ? '+' : '') + n(v, 1),
  /** "118 → 121", or only one number when both are the same. */
  step = (a: Look | undefined, b: Look | undefined, k: keyof Look, digits = 0, unit = '') => {
    const [x, y] = [a, b].map(l => (l?.[k] === undefined ? '?' : n(l[k], digits)))
    if (x === '?' && y === '?') return '–'
    return (!a || x === y ? y : `${x} → ${y}`) + unit
  }
/** The numbers of pictures as a table, one row for each pair. */
export const table = (rows: { title: string; before?: Look; after: Look }[]) =>
  [
    '| View | Brightness | Brightest 1 % from | Darkest 5 % up to | Black | Burnt out | Saturation | Draw calls | Triangles |',
    '|---|---|---|---|---|---|---|---|---|',
    ...rows.map(({ title, before: a, after: b }) => {
      const cell = (k: keyof Look, digits = 0, unit = '') => step(a, b, k, digits, unit)
      return `| ${title} | ${cell('bright')} | ${cell('top')} | ${cell('low')} | ${cell('black', 1, ' %')} | ${cell('burnt', 1, ' %')} | ${cell('colour', 0, ' %')} | ${cell('calls')} | ${cell('mtris', 2, ' M')} |`
    }),
  ].join('\n')
/** The report as it stands in the pull request. */
export function markdown(r: Report): string {
  const added = r.views.filter(v => !v.before).map(v => v.title),
    silent = r.views.some(v => v.before && (v.before.calls === undefined) !== (v.after.calls === undefined))
  return `## Before and after

The project's main (${r.base.slice(0, 7)}) against this branch, ${r.size.replace('x', ' × ')}, quality "${r.q}"${r.card ? '' : ', drawn without a graphics card'}. Brightness goes from 0 to 255. One number means that nothing changed.${silent ? ' "?": the tools of that state could not say it.' : ''}${added.length ? ` New here, so without a before: ${added.join(', ')}.` : ''}

${table(r.views)}

${
  r.frames
    ? `| Time for one frame | Before | After | Difference |
|---|---|---|---|
${r.frames.map(f => `| ${f.q}, ${f.size.replace('x', ' × ')} | ${n(f.before, 1)} ms | ${n(f.after, 1)} ms | ${signed(f.diff)} ms ± ${n(f.noise, 1)} |`).join('\n')}

Schlossplatz on ${r.card}. Before and after took turns; the difference is the middle of what each pair says, so it is steadier than the two times beside it. Smaller than its ± it is chance.`
    : 'Time for one frame: **not measured**, there was no graphics card. Whoever reviews this and has one: `node tools/realism.ts`.'
}
`
}
