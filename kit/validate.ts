// Checks recipe.json by hand-written rules, so that the message says what to do and not only that something is wrong.
import { BEDS } from './beds.ts'
import { needsNoName, photoProblem, VIEWS_MOST } from './compared.ts'
import { toBridge } from './furnish.ts'
import { LAID } from './ground.ts'
import { MAT_NAMES } from './materials.ts'
import { PROPS } from './props.ts'
import { STYLES } from './styles.ts'
import { PROBLEMS, type Recipe, type Survey } from './types.ts'

type Rule = (v: any, at: string, bad: (at: string, why: string) => void) => void
const is =
  (ok: (v: any) => boolean, why: string): Rule =>
  (v, at, bad) => {
    if (!ok(v)) bad(at, `${why}, found ${JSON.stringify(v)?.slice(0, 60)}`)
  }
const num = (lo: number, hi: number) => is(v => typeof v === 'number' && v >= lo && v <= hi, `must be a number from ${lo} to ${hi}`),
  text = (max: number) => is(v => typeof v === 'string' && !!v.trim() && v.length <= max, `must be a text of at most ${max} characters`),
  yes = is(v => typeof v === 'boolean', 'must be true or false')
const one = (l: readonly string[]) => is(v => l.includes(v), `must be one of ${l.join(', ')}`),
  list =
    (r: Rule, max = 5000): Rule =>
    (v, at, bad) => {
      if (!Array.isArray(v)) return bad(at, 'must be a list')
      if (v.length > max) bad(at, `has ${v.length} entries, at most ${max}`)
      v.forEach((x, i) => r(x, `${at}[${i}]`, bad))
    }
const row =
    (...r: Rule[]): Rule =>
    (v, at, bad) => {
      if (!Array.isArray(v)) return bad(at, 'must be a list')
      if (v.length > r.length) bad(at, `has ${v.length} values, at most ${r.length}`)
      r.forEach((x, i) => x(v[i], `${at}[${i}]`, bad))
    },
  maybe =
    (r: Rule): Rule =>
    (v, at, bad) => {
      if (v !== undefined && v !== null) r(v, at, bad)
    }
const obj =
  (need: Record<string, Rule>, may: Record<string, Rule> = {}): Rule =>
  (v, at, bad) => {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return bad(at, 'must be an object')
    for (const k in need) if (v[k] === undefined) bad(at, `needs "${k}"`)
    for (const k in v) {
      const r = need[k] ?? may[k]
      r ? r(v[k], at ? `${at}.${k}` : k, bad) : bad(at, `has no field "${k}" (${[...Object.keys(need), ...Object.keys(may)].join(', ')})`)
    }
  }
const map =
  (r: Rule): Rule =>
  (v, at, bad) => {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return bad(at, 'must be an object')
    for (const k in v) r(v[k], `${at}.${k}`, bad)
  }

const x = num(0, 250),
  colour = is(v => /^#[0-9a-f]{6}$/i.test(v), 'must be a colour like #c4a47c'),
  point = row(x, x),
  path = list(point, 400),
  bearing = num(-360, 720),
  spot = row(x, x, num(0.1, 250))
const paint: Rule = (v, at, bad) =>
    typeof v === 'string'
      ? one(MAT_NAMES)(v, at, bad)
      : obj({ mat: one(MAT_NAMES) }, { tint: colour, uv: num(0.05, 20), turn: yes, k: num(0, 2) })(v, at, bad),
  nil =
    (r: Rule): Rule =>
    (v, at, bad) => {
      if (v !== null) r(v, at, bad)
    }
const win = {
    w: num(0.2, 12),
    h: num(0.2, 15),
    sill: num(-1, 15),
    sashes: num(1, 12),
    transom: num(0, 1),
    bars: row(num(1, 12), num(1, 16)),
    frame: colour,
    fw: num(0.01, 0.4),
    deep: num(0, 1.2),
    arch: num(0, 6),
    room: one(['home', 'office', 'shop', 'hall', 'dark']),
  },
  door = one(['panel', 'glass', 'grand', 'garage', 'gate', 'none'])
const whole = is(v => Number.isInteger(v) && v >= 1 && v <= 12, 'must be a whole number from 1 to 12'),
  arcade: Rule = (v, at, bad) => {
    if (v === true || typeof v === 'string')
      return bad(at, `must be an object like { "depth": 3.6, "arch": "round", "pier": 0.8 }, or null for none, found ${JSON.stringify(v)}`)
    obj(
      {},
      {
        depth: num(1.6, 12),
        arch: one(['round', 'pointed', 'flat']),
        pier: num(0.3, 3),
        n: whole,
        h: num(2.1, 9),
        column: yes,
        vault: yes,
      },
    )(v, at, bad)
  }
const look: Record<string, Rule> = {
  wall: paint,
  base: nil(paint),
  baseH: num(0, 6),
  trim: paint,
  ground: num(1.8, 20),
  storey: num(1.8, 20),
  lift: num(-1, 4),
  floors: num(1, 40),
  bay: num(0.8, 15),
  edge: num(0, 8),
  win: obj({}, win),
  winGround: obj({}, win),
  winTop: obj({}, win),
  surround: one(['none', 'sill', 'lintel', 'frame', 'arch', 'keystone']),
  quoins: yes,
  course: one(['none', 'ground', 'all']),
  cornice: one(['none', 'simple', 'rich']),
  pilasters: num(0, 20),
  roof: paint,
  eave: num(0, 3),
  verge: num(0, 3),
  gutter: nil(colour),
  chimneys: num(0, 12),
  dormers: one(['none', 'shed', 'gable', 'flat']),
  skylights: num(0, 1),
  parapet: num(0, 3),
  wear: num(0, 2),
  balconies: num(0, 1),
  shutters: nil(colour),
  bands: yes,
  door,
  doorPaint: paint,
  glazed: colour,
  arcade: nil(arcade),
  gable: one(['none', 'stepped', 'curved', 'triangular']),
  gableH: num(4, 60),
  gableAt: num(0, 1),
}
const side = obj(
    {},
    {
      ...look,
      rows: list(obj({ z: num(-3, 80) }, { ...win, n: num(1, 80), from: num(0, 250), to: num(0, 250), at: list(num(0, 250), 80) }), 40),
      doors: list(obj({ at: num(0, 250) }, { w: num(0.6, 8), h: num(1.6, 8), kind: door }), 40),
    },
  ),
  SIDES = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
const surface = one([
    'asphalt',
    'concrete',
    'paving',
    'paving-red',
    'sett',
    'gravel',
    'compacted',
    'dirt',
    'grass',
    'grass-paver',
    'wood',
    'metal',
    'sand',
    'tartan',
    'water',
    'forest',
    'scrub',
    'soil',
    'steps',
  ]),
  role = one(['road', 'lane', 'walk', 'path', 'green', 'yard', 'water']),
  prop = one([...Object.keys(PROPS), 'bikes']),
  wall = one(['brick', 'stone']),
  view = row(num(-250, 500), num(-250, 500), bearing, maybe(num(-60, 60)), maybe(num(15, 100)), maybe(num(0.3, 120)))
const compared: Rule = (v, at, bad) => {
  obj(
    {
      view,
      photo: (p, at, bad) => {
        const why = photoProblem(p)
        if (why) bad(at, why)
      },
      differs: is(
        v => typeof v === 'string' && v.trim().length >= 15 && v.length <= 400,
        'must say in 15 to 400 characters what still differs from the photo',
      ),
    },
    { by: text(160) },
  )(v, at, bad)
  if (typeof v?.photo === 'string' && v.by === undefined && !needsNoName(v.photo))
    bad(at, 'needs "by": who took the photo, and its licence, for example "Octo Cat, CC BY-SA 4.0"')
}
const person = is(v => /^[a-z\d](?:[a-z\d-]{0,38})$/i.test(v), 'must be a GitHub name'),
  problem = row(x, x, one(PROBLEMS), text(160)),
  day = is(v => /^\d{4}-\d\d-\d\d$/.test(v) && new Date(`${v}T00:00:00Z`).toJSON()?.slice(0, 10) === v, 'must be a day like "2027-01-09"'),
  pass = obj({
    date: day,
    by: person,
    agent: text(40),
    pr: is(v => Number.isInteger(v) && v > 0, 'must be the number of a pull request'),
    what: text(120),
  })
const recipe = obj(
  { title: text(60), stage: one(['raw', 'draft', 'finished']) },
  {
    by: list(person, 40),
    agents: list(text(40), 12),
    polished: list(pass, 500),
    problems: list(problem, 40),
    about: text(400),
    view,
    compared: list(compared, VIEWS_MOST),
    buildings: map(
      obj(
        {},
        {
          ...look,
          style: one(Object.keys(STYLES)),
          sides: (v, at, bad) => {
            map(side)(v, at, bad)
            for (const k in v ?? {})
              if (!SIDES.includes(k) && !/^-?\d+(\.\d+)?, ?-?\d+(\.\d+)?$/.test(k))
                bad(at, `"${k}" is neither a compass side (${SIDES.join(', ')}) nor a point on a wall ("44.5,12")`)
          },
          shop: list(obj({ name: text(40) }, { side: one(SIDES) }), 12),
        },
      ),
    ),
    hide: list(text(60), 200),
    paint: list(obj({ s: surface, r: role, p: path }, { holes: list(path, 40), under: yes, tint: colour, rows: bearing }), 300),
    beds: list((v, at, bad) => {
      obj({ of: one(BEDS) }, { p: path, at: row(x, x, num(0.2, 40)), h: num(0.05, 4), tint: colour, labels: yes })(v, at, bad)
      if (v && !v.p === !v.at) bad(at, 'needs either "p", its outline, or "at": [x, y, radius]')
    }, 400),
    repaint: list(row(x, x, surface, maybe(bearing)), 200),
    marks: list(obj({ k: one(['dash', 'solid', 'zebra', 'furt', 'stop', 'bay']), w: num(0.05, 8), p: path }), 300),
    props: list(row(prop, x, x, bearing, maybe(is(v => typeof v === 'number' || typeof v === 'string', 'must be a number or text'))), 1500),
    removeProps: list(spot, 500),
    removeBridges: list(spot, 40),
    trees: obj({}, { add: list(row(x, x, num(1, 45), num(0.4, 16), maybe(text(40))), 1500), remove: list(spot, 500), set: map(text(40)) }),
    lines: list(
      obj(
        { k: one(['hedge', 'fence', 'wall', 'guard_rail', 'rail', 'chain', 'reeds', 'lilies']), h: num(0.1, 8), p: path },
        { w: num(0.03, 12), look: wall },
      ),
      400,
    ),
    lineEdits: list(
      obj({ at: point, r: num(0.2, 250) }, { k: one(['hedge', 'fence', 'wall', 'guard_rail']), h: num(0, 8), w: num(0.03, 4), look: wall }),
      200,
    ),
    cars: list(row(x, x, bearing), 400),
    noCars: list(spot, 200),
    signs: list(
      obj(
        {
          text: text(80),
          at: row(x, x, num(-2, 120)),
          bearing,
          w: num(0.05, 20),
          h: num(0.05, 6),
          kind: one(['street', 'number', 'shop', 'board', 'plate', 'letters']),
        },
        { fg: colour, bg: colour },
      ),
      200,
    ),
    landmarks: list(
      obj(
        { src: is(v => /^[a-z0-9-]+$/.test(v), 'must be the name of a file in landmarks/, without folder and .ts') },
        { replaces: list(text(60), 60), wear: num(0, 2) },
      ),
      8,
    ),
  },
)

/** Everything wrong with a recipe; empty when it is fine. */
export function validate(r: Recipe, s: Survey): string[] {
  const out: string[] = [],
    bad = (at: string, why: string) => {
      if (out.length < 40) out.push(`${at || 'recipe'} ${why}`)
    }
  recipe(r, '', bad)
  if (out.length) return out
  for (const [i, p] of (r.paint ?? []).entries())
    if ((p.s === 'water') !== (p.r === 'water')) bad(`paint[${i}]`, 'has "water" as surface or role only; a pond needs both')
  for (const [what, sf, rows] of [
    ...(r.paint ?? []).map((p, i) => [`paint[${i}].rows`, p.s, p.rows] as const),
    ...(r.repaint ?? []).map((p, i) => [`repaint[${i}][3]`, p[2], p[3]] as const),
  ])
    if (rows !== undefined && !LAID.includes(sf))
      bad(what, `turns rows of stones or boards, but "${sf}" has none (${LAID.join(', ')} have)`)
  const ids = new Set(s.buildings.map(b => b.id)),
    known = (id: string, at: string) => {
      if (ids.has(id)) return
      const like = [...ids].filter(k => k.endsWith(id))
      bad(at, `names building "${id}", which is not in this block's survey.json${like.length === 1 ? `. Did you mean "${like[0]}"?` : ''}`)
    }
  for (const id in r.buildings ?? {}) known(id, 'buildings')
  for (const id of r.hide ?? []) known(id, 'hide')
  for (const l of r.landmarks ?? []) for (const id of l.replaces ?? []) known(id, `landmarks "${l.src}"`)
  for (const [i, [x, y, R]] of (r.removeBridges ?? []).entries()) {
    const far = Math.min(...s.bridges.map(b => toBridge(b, x, y)))
    if (far >= R)
      bad(
        `removeBridges[${i}]`,
        s.bridges.length
          ? `finds no surveyed bridge within ${R} m of ${x},${y}: the nearest one passes ${far.toFixed(1)} m away. Bridges are purple on the plan`
          : "has nothing to take away: this block's survey.json has no bridge",
      )
  }
  for (const [i, p] of (r.polished ?? []).entries()) {
    const at = `polished[${i}]`,
      earlier = r.polished!.slice(0, i)
    if (earlier.some(q => q.pr === p.pr)) bad(at, `names pull request ${p.pr} again. One pull request is one pass`)
    if (i && p.date < earlier[i - 1].date) bad(at, 'is older than the one before it. New passes go to the end')
  }
  if (r.stage !== 'raw' && !r.by?.length) bad('by', 'must name at least one GitHub user once the stage is not raw')
  return out
}
