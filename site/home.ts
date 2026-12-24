import type { Board } from '../tools/board.ts'
import { taken } from './claims.ts'
import { pips, type Germany } from './city.ts'
import { $, base, copyButtons, el, loadBoard, n } from './common.ts'
import { ALL, COLOUR, gainOf, LEVELS, MAP_LEVELS, pointsOf, scores, type MapLevel } from './levels.ts'
import { panel } from './panel.ts'
import { avatar } from './people.ts'

copyButtons()
const cmp = $('#compare'),
  bar = $<HTMLInputElement>('input', cmp)
bar.oninput = () => cmp.style.setProperty('--at', `${bar.value}%`)
try {
  const [b, de] = await Promise.all([
    loadBoard(),
    fetch(new URL('./germany.json', import.meta.url)).then(r => {
      if (!r.ok) throw new Error(`${r.status}`)
      return r.json() as Promise<Germany>
    }),
  ])
  for (const r of document.querySelectorAll<HTMLElement>('#kinds tr'))
    r.lastElementChild!.textContent = n(b.tasks.filter(t => t.kind === r.dataset.kind).length)
  start(b, de)
} catch (e) {
  console.error(e)
  $('#lead').textContent = 'The map did not load. Reload the page to try again.'
  $('.board').hidden = true
}

// A direct link can land before the map filters and scores have taken up their space.
const section = document.querySelector('#board:target, #score:target, #build:target')
const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
if (section && navigation?.type === 'navigate') {
  await document.fonts.ready
  requestAnimationFrame(() => {
    if (section.matches(':target')) section.scrollIntoView({ behavior: 'instant' })
  })
}

function start(b: Board, de: Germany) {
  const blocks = Object.values(b.blocks),
    district = (id: string) => {
      const k = b.tiles[id.slice(0, -3)]?.['abcd'.indexOf(id.at(-2)!) * 4 + +id.at(-1)! - 1]
      return b.districts.find(d => d.key === k)?.name ?? b.name
    },
    p = panel(b, de, base, district),
    { counts, total, playable, detailed } = p.progress

  $('#lead').replaceChildren(
    el('span', {}, el('b', { textContent: 'Coverage' }), ` ${n(playable)} of ${n(total)} blocks playable`),
    el('span', {}, el('b', { textContent: 'Detail' }), ` ${n(detailed)} of ${n(playable)} playable blocks at Medium or above`),
  )

  let only: MapLevel | null = null
  const steps = MAP_LEVELS.map(l =>
    el(
      'button',
      {
        type: 'button',
        style: `--shade:${COLOUR[LEVELS[l].key]}` as never,
        onclick: () => {
          only = only === l ? null : l
          steps.forEach((s, i) => s.setAttribute('aria-pressed', String(only === MAP_LEVELS[i])))
          p.filterLevel(only)
        },
      },
      pips(l),
      el('strong', {}, el('span', { textContent: LEVELS[l].name }), el('span', { textContent: n(counts[l]) })),
      el('span', { textContent: LEVELS[l].means }),
    ),
  )
  steps.forEach(s => s.setAttribute('aria-pressed', 'false'))
  $('#ladder').append(...steps)

  // ---- what the map shows
  const map = $('#map'),
    lens = document.querySelectorAll<HTMLButtonElement>('[data-lens]')
  for (const q of lens)
    q.onclick = () => {
      map.classList.toggle('points', q.dataset.lens === 'points')
      lens.forEach(o => o.setAttribute('aria-pressed', String(o === q)))
    }
  for (const q of document.querySelectorAll<HTMLButtonElement>('[data-hide]'))
    q.onclick = () => q.setAttribute('aria-pressed', String(!map.classList.toggle(q.dataset.hide!)))

  // ---- points
  const all = scores(blocks),
    smallest = Math.min(...blocks.filter(k => k.level === 1).map(gainOf)),
    row = (place: number, free: boolean, ...kids: Parameters<typeof el>[2][]) =>
      el('div', { className: free ? 'row free' : 'row' }, el('b', { textContent: `${place}` }), ...kids)
  $('#ranks').append(
    ...all.map((s, i) => {
      const parts = ALL.filter(l => s.levels[l])
      return row(
        i + 1,
        false,
        el('a', { className: 'person', href: `https://github.com/${encodeURIComponent(s.name)}` }, avatar(s.name), `@${s.name}`),
        el('strong', { textContent: n(Math.round(s.points)) }),
        el(
          'div',
          { className: 'bar' },
          ...parts.map(l =>
            el('i', {
              style: `width:${(s.levels[l]! / s.points) * 100}%;background:${COLOUR[LEVELS[l].key]}` as never,
              title: LEVELS[l].name,
            }),
          ),
        ),
        el('small', {
          textContent: `${s.blocks} block${s.blocks > 1 ? 's' : ''}: ${parts.map(l => `${LEVELS[l].name} ${n(Math.round(s.levels[l]!))}`).join(', ')}`,
        }),
      )
    }),
    ...Array.from({ length: Math.max(0, 3 - all.length) }, (_, i) =>
      row(
        all.length + 1 + i,
        true,
        el('b', { textContent: i ? 'Free' : 'Free. This could be you' }),
        el('strong', { textContent: '0' }),
        !i &&
          Number.isFinite(smallest) &&
          el('small', { textContent: `Taking a block from Low to Medium earns at least ${n(Math.round(smallest))} points.` }),
      ),
    ),
  )
  const quarters = new Map<string, [number, number]>()
  for (const [id, k] of Object.entries(b.blocks)) {
    const q = quarters.get(district(id)) ?? [0, 0]
    quarters.set(district(id), [q[0] + pointsOf(k), q[1] + k.area * LEVELS[5].worth])
  }
  const ranked = [...quarters].map(([name, [is, most]]) => ({ name, part: is / most })).sort((x, y) => y.part - x.part),
    zero = ranked.filter(q => !q.part).map(q => q.name)
  $('#quarters').append(
    ...ranked
      .filter(q => q.part)
      .map(q =>
        el(
          'div',
          { className: 'quarter' },
          el('span', { textContent: q.name }),
          el('div', { className: 'bar' }, el('i', { style: `width:${q.part * 100}%;background:${COLOUR.ultra}` as never })),
          el('b', { textContent: `${Math.round(q.part * 100)}%` }),
        ),
      ),
    el('p', {
      className: 'quiet',
      textContent: `${zero.length ? `Still at zero: ${zero.join(', ')}. ` : ''}100% means every playable block in the quarter is Polished.`,
    }),
  )

  // ---- who is building: asked again every two minutes, but only while somebody is looking
  let timer = 0,
    checking = false,
    next = 0
  const ask = async () => {
    clearTimeout(timer)
    if (document.hidden || checking) return
    if (Date.now() >= next) {
      checking = true
      const [claims, fresh] = await Promise.all([taken(b.repo), next ? loadBoard(b.city, 'no-cache').catch(() => null) : null])
      checking = false
      next = claims.next
      p.setClaims(claims.places, claims.stale, fresh)
    }
    if (!document.hidden) timer = window.setTimeout(ask, Math.max(5000, next - Date.now()))
  }
  document.addEventListener('visibilitychange', ask)
  void ask()
}
