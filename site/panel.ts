// A floating card for the place the visitor selects. The map stays the same size.
import type { Board } from '../tools/board.ts'
import type { Area } from '../pipeline/germany.ts'
import { BLOCK, blockOrigin, tileOf } from '../pipeline/geo.ts'
import { modelLabel } from './attribution.ts'
import { isQuiet, placeOf, type Taken } from './claims.ts'
import { inNrw, livingMap, pips, type Germany, type Spot } from './city.ts'
import { $, el, n } from './common.ts'
import { buildLabel, gainOf, goalOf, levelName, LEVELS, nextName, type MapLevel } from './levels.ts'
import { avatar } from './people.ts'
import { recentBuilds } from './recent.ts'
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
const day = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { dateStyle: 'medium', timeZone: 'UTC' })
type Kid = Node | string | null | undefined | false

export function panel(b: Board, de: Germany, base: string, districtOf: (id: string) => string, assign: (key: string) => void) {
  const card = $('#panel'),
    box = $('#panel > div'),
    hub = `https://github.com/${b.repo}`,
    spots: Spot[] = Object.entries(b.blocks).flatMap(([id, k]) =>
      (k.problems ?? []).map(([x, y, kind, text]) => ({ id, x, y, kind, text })),
    ),
    grounds = b.tasks.filter(t => t.kind === 'survey')
  let latest = b,
    claims: Taken[] | null = null,
    stale = false,
    /** What is shown again when claims arrive. */ again = () => {},
    general = true
  const show = (...kids: Kid[]) => {
    box.replaceChildren(...(kids.filter(Boolean) as Node[]))
  }
  const h = (t: string) => el('h3', { textContent: t }),
    code = (t: string) => el('span', { className: 'id', textContent: t }),
    back = () => {
      const button = el('button', { type: 'button', className: 'back', textContent: '×', onclick: close })
      button.setAttribute('aria-label', 'Close place details')
      return button
    },
    link = (href: string, textContent: string) => el('a', { href, textContent })
  const take = (key: string, text: string) =>
    el('button', {
      type: 'button',
      className: 'take',
      textContent: text,
      onclick: () => assign(key),
    })

  // Claims describe current work. Only merged work gets a name on the map.
  const construction = (c: Taken) => {
    const quiet = stale || isQuiet(c.last)
    return el(
      'a',
      { className: 'construction-note', href: c.url },
      quiet ? 'Claim · activity unconfirmed' : 'Under construction · @' + c.user,
      el('small', { textContent: ago(c.last) }),
    )
  }
  function creditList(id: string) {
    const list = map.creditsFor(id)
    if (!list?.length) return null
    return el(
      'div',
      { className: 'block-credits' },
      el('div', {}, el('b', { textContent: 'Contributors' }), el('span', { textContent: 'Block points' })),
      ...list.map(({ name, points, models }) =>
        el(
          'div',
          {},
          el(
            'button',
            {
              type: 'button',
              title: `Show all blocks by @${name}`,
              onclick: () => {
                close()
                map.highlight(name)
                map.fly(0, 450)
              },
            },
            avatar(name),
            el('span', {}, '@' + name, el('small', { className: 'model-credit', textContent: modelLabel(models) })),
          ),
          el('strong', { textContent: n(Math.round(points)) }),
        ),
      ),
    )
  }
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
  function close() {
    card.hidden = true
    general = true
    map.select()
    map.mark(null)
    search.close()
  }
  function single(f: () => void) {
    recent.hide()
    general = false
    again = f
    f()
    card.hidden = false
    box.scrollTop = 0
    const bounds = $('#map .sel')?.getBoundingClientRect()
    const view = $('#map').getBoundingClientRect()
    const center = bounds
      ? { x: (bounds.x + bounds.width / 2 - view.x) / view.width, y: (bounds.y + bounds.height / 2 - view.y) / view.height }
      : map.targetCenter()
    card.classList.toggle('above', !!center && center.y > 0.56)
    card.classList.toggle('on-left', !!center && center.x > 0.5)
  }
  function block(id: string, problemAt?: number) {
    search.close(id)
    const [e, m] = blockOrigin(id),
      place = `block:${id}`,
      here = spots.filter(q => q.id === id)
    single(() => {
      const k = latest.blocks[id] ?? b.blocks[id],
        goal = goalOf(k.level),
        passes = k.polished ?? [],
        task = latest.tasks.find(t => t.key === place),
        busy = claims?.filter(c => placeOf(c.key) === place) ?? []
      map.select(id)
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
          el('h3', { textContent: k.title ?? task?.title.replace(/^Build (.)/, (_, c: string) => c.toUpperCase()) ?? id }),
          el(
            'p',
            { className: 'place-meta' },
            pips(k.level, passes.length),
            el('b', { textContent: levelName(k.level, passes.length) }),
            ' · ',
            code(id),
          ),
          creditList(id),
          ...busy.map(construction),
          el(
            'div',
            { className: 'acts' },
            !busy.length && task && take(place, buildLabel(k.level)),
            link(`${base}play/?at=${e + BLOCK / 2},${m + BLOCK / 2}`, 'Teleport there'),
          ),
          el(
            'details',
            { open: problemAt !== undefined },
            el('summary', {
              textContent: 'Block details' + (here.length ? ' · ' + here.length + (here.length === 1 ? ' problem' : ' problems') : ''),
            }),
            el('p', { textContent: 'District · ' + districtOf(id) }),
            !!k.by?.length &&
              el(
                'p',
                { className: 'builders' },
                'Built by',
                ...k.by.map(u => el('a', { className: 'person', href: `https://github.com/${encodeURIComponent(u)}` }, avatar(u), `@${u}`)),
                !!k.agents?.length && `with ${k.agents.join(', ')}`,
              ),
            k.about && el('p', { textContent: k.about }),
            passes.length > 0 && h('Polished so far'),
            // Newest first. What changed says more than how often.
            ...passes
              .toReversed()
              .map((p, i) =>
                el(
                  'a',
                  { className: 'item pass', href: `${hub}/pull/${p.pr}` },
                  el('i', { textContent: `${passes.length - i}` }),
                  el('b', { textContent: p.what }),
                  el('small', { textContent: `${day(p.date)} · ${p.agent} · @${p.by}` }),
                ),
              ),
            el(
              'div',
              { className: 'next' },
              el(
                'b',
                {},
                el('span', { textContent: `Next: ${nextName(k.level, passes.length)}` }),
                el('span', { className: 'win', textContent: `+${n(Math.round(gainOf(k)))} points` }),
              ),
              el('p', { textContent: LEVELS[goal].next }),
            ),
            ...latest.tasks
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
            el(
              'p',
              {},
              link(`${hub}/issues/new?template=wrong.yml&title=${encodeURIComponent(`wrong: ${id}`)}&where=${id}`, 'Report a problem'),
            ),
          ),
        ),
      )
    })
  }
  function kreis(k: Area) {
    search.close()
    map.select()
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
    map.select()
    const t = grounds.find(q => q.key === `survey:${tile}`)
    if (!t) return
    map.locate(tile, false)
    single(() => {
      const busy = claims?.filter(c => c.key === t.key) ?? []
      show(
        back(),
        el(
          'div',
          { className: 'about' },
          el('h3', { textContent: t.title.replace(/^Survey /, '') }),
          el('p', { className: 'place-meta' }, pips(0), el('b', { textContent: LEVELS[0].name }), ' · ', code(tile)),
          ...busy.map(construction),
          el('p', { textContent: 'Build this 1 km² square to open 16 playable blocks at Low detail.' }),
          el('div', { className: 'acts' }, !busy.length && take(t.key, buildLabel(0)), link('#tasks/' + t.key, 'Task details')),
        ),
      )
    })
  }
  function bare(id: string) {
    const tile = tileOf(id)
    if (grounds.some(t => t.key === 'survey:' + tile)) return survey(tile)
    map.locate(tile, false)
    const [e, m] = tile.split('_').map(Number)
    const distance = (key: string) => {
      const [x, y] = key.slice(7).split('_').map(Number)
      return Math.hypot(x - e, y - m)
    }
    single(() => {
      const nearest = grounds.filter(t => !claims?.some(c => c.key === t.key)).sort((a, b) => distance(a.key) - distance(b.key))[0]
      show(
        back(),
        el(
          'div',
          { className: 'about' },
          el('h3', { textContent: districtOf(id) }),
          el('p', { className: 'place-meta' }, pips(0), el('b', { textContent: LEVELS[0].name }), ' · ', code(tile)),
          el('p', {
            textContent: 'New squares must touch the playable map. Start with a dashed square to build towards this area.',
          }),
          nearest && el('div', { className: 'acts' }, link('#tasks/' + nearest.key, 'View nearest open square')),
        ),
      )
    })
  }

  let ready = false
  const map = livingMap(b, de, base, {
    district: districtOf,
    introEnd: arrived => recent.introEnd(arrived),
    stop(i) {
      $('#board').classList.toggle('far', i > 0)
      if (ready && !general && !card.hidden) close()
    },
    block,
    kreis,
    survey,
    bare: id => {
      search.close()
      map.select()
      bare(id)
    },
  })
  const search = taskSearch(b, map, districtOf, assign, id => (b.blocks[id] ? block(id) : bare(id)))
  const recent = recentBuilds(b, map, close)
  ready = true
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') close()
  })
  $('#center').onclick = () => {
    close()
    map.fly(0, 650)
  }
  $('#replay').onclick = () => {
    close()
    map.replay()
    recent.open()
  }
  return {
    progress: map.progress,
    redraw: map.redraw,
    filterLevel(level: MapLevel | null) {
      close()
      map.only(level)
      map.fly(level === 0 ? 1 : 0, 550)
    },
    setClaims(places: Map<string, Taken> | null, old: boolean, fresh?: Board | null) {
      if (fresh) {
        latest = fresh
        map.updateCredits(fresh)
        recent.update(fresh)
      }
      search.update(places, old, fresh)

      claims = places && [...places.values()]
      stale = old
      const changed = map.setClaims(claims ?? [], old)
      if (changed) recent.frame()
      // keep the place in the list: only what is on screen is built again
      const y = box.scrollTop
      if (!general && !card.hidden) {
        const expanded = box.querySelector('details')?.open
        again()
        const details = box.querySelector('details')
        if (details && expanded !== undefined) details.open = expanded
      }
      box.scrollTop = y
    },
  }
}
