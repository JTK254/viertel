// The panel beside the map of the start page: who is building, where to start, one block, one district.
import type { Board } from '../tools/board.ts'
import type { Area } from '../pipeline/germany.ts'
import { BLOCK, blockOrigin } from '../pipeline/geo.ts'
import { isQuiet, placeOf, type Taken } from './claims.ts'
import { FIRST, inNrw, livingMap, pips, type Germany, type Spot } from './city.ts'
import { $, el, n } from './common.ts'
import { gainOf, goalOf, LEVELS, type MapLevel } from './levels.ts'
import { avatar } from './people.ts'
import { taskSearch } from './tasks.ts'

const KINDS: Record<string, string> = {
  light: 'Light',
  ground: 'Ground',
  outline: 'Outline',
  green: 'Green',
  near: 'Near things',
  life: 'Life',
}
const ago = (t: string) => {
  const min = Math.max(0, Math.round((Date.now() - +new Date(t)) / 6e4))
  return min < 60 ? `${min} min ago` : min < 48 * 60 ? `${Math.round(min / 60)} h ago` : `${Math.round(min / 1440)} days ago`
}
type Kid = Node | string | null | undefined | false

export function panel(b: Board, de: Germany, base: string, districtOf: (id: string) => string) {
  const box = $('#panel > div'),
    hub = `https://github.com/${b.repo}`,
    site = `https://${b.repo.split('/')[0]}.github.io/${b.repo.split('/')[1]}/`,
    spots: Spot[] = Object.entries(b.blocks).flatMap(([id, k]) =>
      (k.problems ?? []).map(([x, y, kind, text]) => ({ id, x, y, kind, text })),
    ),
    grounds = b.tasks.filter(t => t.kind === 'survey')
  let claims: Taken[] | null = null,
    stale = false,
    asked = false,
    stop = 0,
    filter: MapLevel | null = null,
    /** What is shown again when claims arrive. */ again = () => {},
    general = true
  const show = (...kids: Kid[]) => {
    box.replaceChildren(...(kids.filter(Boolean) as Node[]))
  }
  const h = (t: string) => el('h3', { textContent: t }),
    code = (t: string) => el('span', { className: 'id', textContent: t }),
    item = (o: { title: string; right?: string; small?: Kid[]; click?: () => void }) =>
      el(
        o.click ? 'button' : 'div',
        { className: 'item', ...(o.click ? { type: 'button', onclick: o.click } : {}) } as object,
        el('b', { textContent: o.title }),
        o.right && el('span', { className: 'win', textContent: o.right }),
        o.small && el('small', {}, ...o.small),
      ),
    back = () =>
      el('button', {
        type: 'button',
        className: 'back',
        textContent: filter === null ? 'Back to all' : 'Back to ' + LEVELS[filter].name,
        onclick: () => {
          search.close()
          overview()
        },
      }),
    bar = (part: number) => el('div', { className: 'track' }, el('i', { style: `width:${part * 100}%` as never })),
    link = (href: string, textContent: string) => el('a', { href, textContent })
  const take = (key: string, text: string) =>
    el('button', {
      type: 'button',
      className: 'take',
      textContent: text,
      onclick: () => {
        $('#line').textContent = `Read ${site}join.txt and follow it. Claim ${key} and wait for confirmation before starting.`
        $('#build').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
      },
    })

  // ---- who is building
  const doing = (c: Taken) => {
    const kind = c.key.split(':')[0]
    return kind === 'landmark'
      ? (b.tasks.find(t => t.key === c.key)?.title ?? 'a landmark')
      : ({ block: 'building the block', survey: 'opening new ground', kit: 'making parts for every block', engine: 'working on the game' }[
          kind
        ] ?? c.key)
  }
  const person = (c: Taken) => {
    const id = /\d+_\d+(_[a-d][1-4])?/.exec(c.key)?.[0],
      quiet = stale || isQuiet(c.last)
    return el(
      'a',
      { className: 'item now', href: c.url },
      el('span', { className: `face ${quiet ? 'quiet' : 'live'}` }, avatar(c.user)),
      el('b', { textContent: `@${c.user}` }),
      el('em', { textContent: ago(c.last) }),
      el('small', {}, id && code(id), ` ${doing(c)}`),
    )
  }
  const now = () => [
    h('Building right now'),
    ...(claims?.length
      ? [
          ...claims.map(person),
          stale && el('p', { className: 'aside', textContent: 'GitHub is not answering. This is how it was a moment ago.' }),
        ]
      : [
          el('p', {
            className: 'aside',
            textContent: !asked
              ? 'Asking GitHub …'
              : claims
                ? 'Nobody at the moment. Take a block, and your GitHub picture appears on it while you work.'
                : 'GitHub is not answering, so this is unknown right now.',
          }),
        ]),
  ]

  // ---- lists
  const problem = (q: Spot) => {
    const i = spots.indexOf(q)
    return el(
      'button',
      { type: 'button', className: 'item iss', onclick: () => block(q.id, i) },
      el('i', { textContent: `${i + 1}` }),
      el('b', { textContent: q.text }),
      el('small', {}, code(q.id), ` ${KINDS[q.kind] ?? q.kind}`),
    )
  }
  function town() {
    if (filter !== null && filter > 0) {
      const current = LEVELS[filter],
        list = Object.entries(b.blocks).filter(([, k]) => k.level === filter)
      show(
        el(
          'div',
          { className: 'about' },
          h(current.name),
          el('p', { textContent: current.means }),
          !list.length && el('p', { textContent: 'No blocks have reached this level yet.' }),
          link(hub + '/blob/main/spec/BLOCK.md#how-good-is-good-enough', 'How to reach each level'),
        ),
        ...list.map(([id, k]) =>
          item({
            title: k.title ?? b.tasks.find(t => t.key === 'block:' + id)?.title.replace(/^Build /, '') ?? id,
            right: k.level < 5 ? `+${n(Math.round(gainOf(k)))}` : 'Done',
            small: [code(id), ' ' + districtOf(id)],
            click: () => block(id),
          }),
        ),
      )
      return
    }
    const free = Object.entries(b.blocks).filter(([id]) => !claims?.some(c => placeOf(c.key) === `block:${id}`)),
      open = new Map(b.tasks.filter(t => t.kind === 'block').map(t => [t.block, t])),
      best = (l: typeof free) => l.sort((x, y) => gainOf(y[1]) - gainOf(x[1]))[0],
      built = best(free.filter(([, k]) => k.level === 3)),
      small = best(free.filter(([id, k]) => k.level === 1 && open.get(id)?.size === 'S'))
    show(
      ...now(),
      (built || small) && h('Good ways to start'),
      built &&
        item({
          title: `Compare ${built[1].title}`,
          right: `+${n(Math.round(gainOf(built[1])))}`,
          small: [code(built[0]), ' Check the photo comparisons for Ultra detail.'],
          click: () => block(built[0]),
        }),
      small &&
        item({
          title: open.get(small[0])!.title,
          right: `+${n(Math.round(gainOf(small[1])))}`,
          small: [code(small[0]), ' Small block, nobody has touched it.'],
          click: () => block(small[0]),
        }),
      spots.length > 0 && h('Known problems, spot by spot'),
      ...spots.map(problem),
    )
  }
  function overview() {
    general = true
    map.select()
    map.mark(null)
    again = overview
    const s = map.stops[stop],
      { playable: surveyed, detailed: done } = map.progress,
      card = (title: string, first: string, last: string) =>
        el(
          'div',
          { className: 'about' },
          el('h3', { textContent: title }),
          el('p', { textContent: first }),
          bar(surveyed / s.blocks),
          el('p', { textContent: last }),
        )
    if (stop === 0) town()
    if (stop === 1)
      show(
        card(
          `All of ${b.name}`,
          `${surveyed} of ${s.label} blocks are playable. ${done} have reached Medium or above.`,
          `Grey blocks are unbuilt. Pick a dashed square to open 16 blocks at Low detail.`,
        ),
        h('Unbuilt → Low'),
        ...grounds.map(t =>
          item({
            title: t.title.replace(/^Survey /, ''),
            right: '16 blocks',
            small: [code(t.key.slice(7))],
            click: () => survey(t.key.slice(7)),
          }),
        ),
      )
    if (stop === 2) {
      const l = de.kreis.filter(inNrw).sort((x, y) => x.n.localeCompare(y.n, 'de'))
      show(
        card(
          'North Rhine-Westphalia',
          `${surveyed} of about ${s.label} blocks are playable. ${b.name} is the first of ${l.length} cities and districts.`,
          'The open data for all of them is already there. A new city needs a few people who know it.',
        ),
        h('Is yours next?'),
        ...l.map(k =>
          item({
            title: k.n,
            right: k.k === FIRST ? 'Started' : '',
            small: [`${k.z}, ${n(k.b)} blocks`],
            click: k.k === FIRST ? () => map.fly(1) : () => kreis(k),
          }),
        ),
      )
    }
    if (stop === 3)
      show(
        card(
          'Germany',
          `${surveyed} of about ${s.label} blocks are playable.`,
          'Every Land publishes its data in its own format, so each needs a data reader once. North Rhine-Westphalia has one.',
        ),
        h(`${de.land.length} Länder`),
        ...[...de.land]
          .sort((x, y) => +inNrw(y) - +inNrw(x) || y.b - x.b)
          .map(l =>
            item({
              title: l.n,
              right: inNrw(l) ? 'Started' : '',
              small: [`${n(l.b)} blocks${inNrw(l) ? '' : ', needs a data reader'}`],
              click: inNrw(l) ? () => map.fly(2) : undefined,
            }),
          ),
      )
  }

  // ---- one thing
  const single = (f: () => void) => {
    general = false
    again = f
    f()
    box.scrollTop = 0
  }
  function block(id: string, problemAt?: number) {
    search.close(id)
    const k = b.blocks[id],
      [e, m] = blockOrigin(id),
      goal = goalOf(k.level),
      place = `block:${id}`,
      here = spots.filter(q => q.id === id),
      task = b.tasks.find(t => t.key === place)
    single(() => {
      const busy = claims?.filter(c => placeOf(c.key) === place) ?? []
      map.select(id, problemAt)
      show(
        back(),
        k.card &&
          el('img', {
            className: 'pic',
            src: `${base}data/${b.city}/${id}/postcard.webp`,
            alt: `${k.title ?? id} in the game`,
            width: 960,
            height: 600,
          }),
        el(
          'div',
          { className: 'about' },
          code(id),
          el('h3', { textContent: k.title ?? task?.title.replace(/^Build (.)/, (_, c: string) => c.toUpperCase()) ?? id }),
          el('p', {}, pips(k.level), ' ', el('b', { textContent: LEVELS[k.level].name }), `, ${districtOf(id)}`),
          !!k.by?.length &&
            el(
              'p',
              { className: 'builders' },
              'Built by',
              ...k.by.map(u => el('a', { className: 'person', href: `https://github.com/${encodeURIComponent(u)}` }, avatar(u), `@${u}`)),
              !!k.agents?.length && `with ${k.agents.join(', ')}`,
            ),
          k.about && el('p', { textContent: k.about }),
          ...busy.map(person),
          k.level < 5 &&
            el(
              'div',
              { className: 'next' },
              el(
                'b',
                {},
                el('span', { textContent: `Next: ${LEVELS[goal].name}` }),
                el('span', { className: 'win', textContent: `+${n(Math.round(gainOf(k)))} points` }),
              ),
              el('p', { textContent: LEVELS[goal].next }),
            ),
          el(
            'div',
            { className: 'acts' },
            !busy.length && task && take(place, 'Take this block'),
            link(`${base}play/?at=${e + BLOCK / 2},${m + BLOCK / 2}`, 'Walk there'),
            link(`${hub}/issues/new?template=wrong.yml&title=${encodeURIComponent(`wrong: ${id}`)}&where=${id}`, 'Report a problem'),
          ),
        ),
        ...b.tasks
          .filter(t => t.block === id)
          .map(t =>
            el(
              'a',
              { className: 'item task-link', href: '#tasks/' + t.key },
              el('b', { textContent: t.title }),
              el('span', { textContent: '→' }),
              el('small', { textContent: b.kinds[t.kind] }),
            ),
          ),
        here.length > 0 && h('Problems here'),
        ...here.map(problem),
      )
    })
  }
  function kreis(k: Area) {
    search.close()
    const land = de.land.find(l => l.k === k.k.slice(0, 2))!
    single(() => {
      map.mark(k.k)
      show(
        back(),
        el(
          'div',
          { className: 'about' },
          el('h3', { textContent: k.n }),
          el('p', { textContent: `${k.z} in ${land.n}, ${n(k.b)} blocks` }),
          el(
            'div',
            { className: 'next' },
            el('b', { textContent: 'Nobody has started here' }),
            el('p', {
              textContent: inNrw(k)
                ? 'The survey data is open and already readable. What it needs is a few people who know the place.'
                : `First somebody has to write a reader for the open data of ${land.n}. After that every city there can begin.`,
            }),
          ),
          el('div', { className: 'acts' }, link(`${hub}/issues/new?template=city.yml`, 'Propose this place')),
        ),
      )
    })
  }
  function survey(tile: string) {
    search.close()
    const t = grounds.find(q => q.key === `survey:${tile}`)
    if (!t) return
    single(() => {
      const busy = claims?.filter(c => c.key === t.key) ?? []
      show(
        back(),
        el(
          'div',
          { className: 'about' },
          code(tile),
          el('h3', { textContent: t.title.replace(/^Survey /, '') }),
          el('p', {}, pips(0), ' ', el('b', { textContent: LEVELS[0].name })),
          ...busy.map(person),
          el(
            'div',
            { className: 'next' },
            el('b', {}, el('span', { textContent: 'Next: Low' }), el('span', { className: 'win', textContent: '16 blocks' })),
            el('p', { textContent: LEVELS[1].next }),
          ),
          el('div', { className: 'acts' }, !busy.length && take(t.key, 'Take this ground'), link('#tasks/' + t.key, 'Task details')),
        ),
      )
    })
  }
  const bare = (id: string) =>
    single(() =>
      show(
        back(),
        el(
          'div',
          { className: 'about' },
          code(id),
          el('h3', {}, pips(0), ' ', LEVELS[0].name),
          el('p', { textContent: districtOf(id) }),
          el('p', {
            textContent:
              'This area is outside the playable world. Survey a dashed square next to the existing map to extend it towards this block.',
          }),
        ),
      ),
    )

  let ready = false
  const map = livingMap(b, de, spots, base, {
    stop(i) {
      stop = i
      document.querySelectorAll('#rail button').forEach((q, k) => q.setAttribute('aria-pressed', String(k === i)))
      $('#board').classList.toggle('far', i > 0)
      $('#say').textContent = [
        '',
        'Every small square is one block of 250 × 250 m.',
        'The same open data covers all of North Rhine-Westphalia. Pick your district.',
        'Every outline is a district somebody could start.',
      ][i]
      if (ready) {
        overview()
        box.scrollTop = 0
      }
    },
    block,
    kreis,
    survey,
    bare: id => {
      search.close()
      bare(id)
    },
  })
  $('#rail').append(
    ...map.stops.map((s, i) =>
      el(
        'button',
        { type: 'button', onclick: () => map.fly(i) },
        el('b', { textContent: s.name }),
        el('span', { textContent: `${s.label} blocks` }),
      ),
    ),
  )
  ready = true
  overview()
  document.querySelectorAll('#rail button').forEach((q, k) => q.setAttribute('aria-pressed', String(k === stop)))
  const search = taskSearch(b, map, districtOf, id => (b.blocks[id] ? block(id) : bare(id)))
  return {
    progress: map.progress,
    filterLevel(level: MapLevel | null) {
      search.close()
      filter = level
      box.classList.toggle('filtered', !!level)
      map.only(level)
      overview()
      box.scrollTop = 0
      if (level !== null) map.fly(level === 0 ? 1 : 0, 550)
    },
    setClaims(places: Map<string, Taken> | null, old: boolean, fresh?: Board | null) {
      search.update(places, old, fresh)
      asked = true
      claims = places && [...places.values()]
      stale = old
      map.setClaims(claims ?? [], old)
      // keep the place in the list: only what is on screen is built again
      const y = box.scrollTop
      if (!general || stop === 0) again()
      box.scrollTop = y
    },
  }
}
