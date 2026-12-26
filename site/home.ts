import type { Board } from '../tools/board.ts'
import { assignment } from './assignment.ts'
import { modelLabel, modelsFor } from './attribution.ts'
import { taken } from './claims.ts'
import { type Germany } from './city.ts'
import { $, base, copyButtons, el, loadBoard, n } from './common.ts'
import { detailSlider } from './detail.ts'
import { ALL, COLOUR, FINISHED, gainOf, levelName, LEVELS, MAP_LEVELS, pointsOf, scores, type MapLevel } from './levels.ts'
import { panel } from './panel.ts'
import { avatar } from './people.ts'
import { taskBudget, tokenCost } from './task-cost.ts'

copyButtons()
const previewLevel = detailSlider()

function showBudget(open: Board['tasks']) {
  // Polishing never runs out, so there is no sum for it.
  const tasks = open.filter(t => !t.polish)
  const { counts, total } = taskBudget(tasks),
    names = { S: 'Small', M: 'Medium', L: 'Large' },
    bars = $('.shares'),
    rows = $('#breakdown')
  $('#token-total').textContent = n(total)
  $('#task-count').textContent = `across ${n(tasks.length)} open ${tasks.length === 1 ? 'task' : 'tasks'}`
  bars.replaceChildren()
  rows.replaceChildren()
  for (const size of ['S', 'M', 'L'] as const) {
    const cost = tokenCost[size],
      count = counts[size],
      bar = el('i')
    bar.style.flex = String(cost * count)
    bars.append(bar)
    rows.append(
      el(
        'li',
        {},
        el('b', { textContent: names[size] }),
        el('span', { textContent: `${n(count)} × ${n(cost)}` }),
        el('strong', { textContent: n(cost * count) }),
      ),
    )
  }
  $('#budget').hidden = false
}
try {
  const [b, de] = await Promise.all([
    loadBoard(),
    fetch(new URL('./germany.json', import.meta.url)).then(r => {
      if (!r.ok) throw new Error(`${r.status}`)
      return r.json() as Promise<Germany>
    }),
  ])
  showBudget(b.tasks)
  start(b, de)
} catch (e) {
  console.error(e)
  $('#lead').textContent = 'The map did not load. Reload the page to try again.'
  $('.board').hidden = true
}

// A direct link can land before the map filters and scores have taken up their space.
const section = document.querySelector('#board:target, #score:target, #build:target, #levels:target, #budget:target')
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
    work = assignment(b, previewLevel),
    p = panel(b, de, base, district, work.select),
    { counts, total, playable, detailed } = p.progress

  $('#lead').textContent = `${n(playable)} of ${n(total)} blocks playable`
  $('#lead').title = `${n(detailed)} at Medium or above`
  const menu = $('#layer-options'),
    toggle = $('#layers')
  const layers = (open: boolean) => {
    menu.hidden = !open
    toggle.setAttribute('aria-expanded', String(open))
  }
  toggle.onclick = () => layers(!!menu.hidden)
  document.addEventListener('pointerdown', e => {
    if (e.target instanceof Node && !toggle.contains(e.target) && !menu.contains(e.target)) layers(false)
  })
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') layers(false)
  })
  let only: MapLevel | null = null
  const steps = MAP_LEVELS.map(l =>
    el(
      'button',
      {
        type: 'button',
        title: `${LEVELS[l].name} · ${n(counts[l])} blocks. ${LEVELS[l].means}`,
        style: `--shade:${COLOUR[LEVELS[l].key]}` as never,
        onclick: () => {
          only = only === l ? null : l
          steps.forEach((s, i) => s.setAttribute('aria-pressed', String(only === MAP_LEVELS[i])))
          p.filterLevel(only)
        },
      },
      el('i'),
      el('span', { textContent: LEVELS[l].name }),
      el('small', { textContent: n(counts[l]) }),
    ),
  )
  steps.forEach(s => s.setAttribute('aria-pressed', 'false'))
  $('#ladder').append(el('b', { textContent: 'Detail' }), ...steps)

  // ---- what the map shows
  const map = $('#map'),
    lens = document.querySelectorAll<HTMLButtonElement>('[data-lens]')
  for (const q of lens)
    q.onclick = () => {
      map.classList.toggle('points', q.dataset.lens === 'points')
      p.redraw()
      lens.forEach(o => o.setAttribute('aria-pressed', String(o === q)))
    }
  const layerControls = document.querySelectorAll<HTMLButtonElement>('[data-hide]')
  for (const q of layerControls)
    q.onclick = () => {
      const visible = !map.classList.toggle(q.dataset.hide!)
      // Recent builds and Layers expose the same contribution history.
      for (const control of layerControls)
        if (control.dataset.hide === q.dataset.hide) control.setAttribute('aria-pressed', String(visible))
      p.redraw()
    }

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
        el(
          'a',
          { className: 'person', href: `https://github.com/${encodeURIComponent(s.name)}` },
          avatar(s.name),
          el(
            'span',
            {},
            `@${s.name}`,
            el('span', { className: 'model-credit', textContent: modelLabel(blocks.flatMap(k => modelsFor(k, s.name))) }),
          ),
        ),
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
          textContent:
            (s.blocks ? `${s.blocks} block${s.blocks > 1 ? 's' : ''}: ` : '') +
            parts.map(l => `${levelName(l, s.passes)} ${n(Math.round(s.levels[l]!))}`).join(', '),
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
    quarters.set(district(id), [q[0] + pointsOf(k), q[1] + k.area * LEVELS[FINISHED].worth])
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
      textContent: `${zero.length ? `Still at zero: ${zero.join(', ')}. ` : ''}100% means every playable block in the quarter has reached Ultra.`,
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
      work.update(fresh, claims.places)
      p.setClaims(claims.places, claims.stale, fresh)
      if (fresh) showBudget(fresh.tasks)
    }
    if (!document.hidden) timer = window.setTimeout(ask, Math.max(5000, next - Date.now()))
  }
  document.addEventListener('visibilitychange', ask)
  void ask()
}
