import { brief } from './brief.ts'
import { kindOf, taskIndex } from './task-index.ts'
import type { Board } from '../tools/board.ts'
import { BLOCK, blockOrigin, tileOf } from '../pipeline/geo.ts'
import { isQuiet, placeOf, type Taken } from './claims.ts'
import type { livingMap } from './city.ts'
import { $, base, el, rich } from './common.ts'
import { buildLabel, goalOf, levelName, LEVELS, nextName } from './levels.ts'
import { hammer } from './people.ts'

type Task = Board['tasks'][number]
const kinds = { block: 'Block', polish: 'Polish', landmark: 'Landmark', survey: 'New ground', kit: 'Kit', engine: 'Game' }
const sizes = { S: 'Small', M: 'Medium', L: 'Large' }
const locationOf = (t: Task) => t.block ?? (t.kind === 'survey' ? t.key.slice(7) : undefined)

export function taskSearch(
  b: Board,
  map: ReturnType<typeof livingMap>,
  district: (id: string) => string,
  assign: (key: string) => void,
  showBlock: (id: string) => void,
) {
  const search = $<HTMLInputElement>('#query'),
    kind = $<HTMLSelectElement>('#task-kind'),
    size = $<HTMLSelectElement>('#task-size'),
    free = $<HTMLInputElement>('#free'),
    browse = $('#browse'),
    results = $('#results'),
    list = $('#list'),
    detail = $('#detail'),
    panel = $('#panel'),
    status = $('#activity')
  let claims: Map<string, Taken> | null = null,
    stale = false,
    current: Task | undefined,
    tasks = b.tasks
  const holder = (t: Task) => claims?.get(placeOf(t.key))
  let find = taskIndex(b, district)
  function counts() {
    const selected = kind.value
    kind.length = 1
    for (const [value, name] of Object.entries(kinds))
      kind.append(new Option(`${name} (${tasks.filter(t => kindOf(t) === value).length})`, value))
    kind.value = selected
  }
  counts()
  const row = (t: Task) => {
    const c = holder(t)
    return el(
      'li',
      {},
      el(
        'a',
        { href: '#tasks/' + t.key, data: { task: t.key } },
        el('b', { textContent: t.title }),
        el('span', { textContent: sizes[t.size] }),
        c
          ? el(
              'span',
              { className: 'busy' },
              hammer(!stale && !isQuiet(c.last)),
              stale || isQuiet(c.last) ? 'Claim · activity unconfirmed' : 'Under construction',
            )
          : el('span', { textContent: kinds[kindOf(t)] + (t.block ? ', ' + district(t.block) : '') }),
      ),
    )
  }
  function refresh() {
    const found = find(search.value, kind.value, size.value, free.checked, claims),
      filtered = search.value.trim() || kind.value || size.value || free.checked
    const focused = list.querySelector<HTMLElement>(':focus')?.dataset.task
    list.replaceChildren(...found.map(row))
    if (focused) list.querySelector<HTMLElement>(`[data-task="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true })
    status.textContent =
      (found.length ? `${found.length} open task${found.length === 1 ? '' : 's'}` : 'No matches. Try fewer filters.') +
      (stale ? (claims ? ' · Claims may be out of date' : ' · Claim status unavailable') : !claims ? ' · Checking claims…' : '')
    map.filter(filtered ? new Set(found.flatMap(t => locationOf(t) ?? [])) : null)
  }
  function render(t: Task) {
    const c = holder(t),
      id = t.block
    detail.replaceChildren(
      el('a', { href: '#tasks', className: 'back', textContent: '← Back to results' }),
      el('h3', { textContent: t.title }),
      el('p', { className: 'quiet', textContent: `${kinds[kindOf(t)]} · ${sizes[t.size]}` }),
    )
    const level = t.kind === 'survey' ? 0 : t.kind === 'block' && id ? b.blocks[id]?.level : undefined
    if (level !== undefined) {
      const passes = id && b.blocks[id]?.polished?.length
      detail.append(
        el(
          'p',
          {},
          el('b', { textContent: `${levelName(level, passes || 0)} → ${nextName(level, passes || 0)}` }),
          ' ',
          LEVELS[goalOf(level)].next,
        ),
      )
    }
    if (id) {
      const [e, m] = blockOrigin(id)
      detail.append(
        el(
          'div',
          { className: 'links' },
          el('a', { href: '#tasks/' + id, textContent: `${district(id)} · ${id}` }),
          el('a', { href: `${base}play/?at=${e + BLOCK / 2},${m + BLOCK / 2}`, textContent: 'Teleport there' }),
          el('a', { href: `https://github.com/${b.repo}/tree/main/world/${b.city}/${id}`, textContent: 'Files' }),
        ),
      )
    }
    if (stale || !claims)
      detail.append(
        el('p', {
          className: 'quiet',
          textContent: stale ? 'Live claims unavailable. Your agent checks before starting.' : 'Checking claims…',
        }),
      )
    if (c)
      detail.append(
        el(
          'p',
          {},
          el(
            'a',
            { href: c.url, className: 'person' },
            hammer(!stale && !isQuiet(c.last)),
            c.key === t.key ? 'Task claimed' : 'Block claimed',
          ),
          isQuiet(c.last) && ' No recent updates. Your agent checks before starting.',
        ),
      )
    detail.append(...rich(t.text))
    if (!c || isQuiet(c.last)) {
      if (level !== undefined)
        detail.append(
          el('button', {
            type: 'button',
            className: 'choose-target',
            textContent: buildLabel(level),
            onclick: () => {
              close()
              assign(t.key)
            },
          }),
        )
      detail.append(
        el(
          'div',
          { className: 'line' },
          el('code', {
            id: 'task-line',
            textContent: brief(b.repo, t.key, level !== undefined ? goalOf(level) : undefined),
          }),
          el('button', { type: 'button', textContent: 'Copy', data: { copy: '#task-line' } }),
        ),
      )
    }
  }
  const findButton = $('#find'),
    bar = $('#tasks')
  findButton.onclick = () => {
    if (results.hidden) {
      open()
      search.focus({ preventScroll: true })
    } else close()
  }
  function show(t?: Task) {
    bar.hidden = false
    findButton.setAttribute('aria-expanded', 'true')
    current = t
    results.hidden = false
    panel.hidden = true
    browse.textContent = 'Close'
    browse.setAttribute('aria-expanded', 'true')
    $('#filters').hidden = status.hidden = list.hidden = !!t
    detail.hidden = !t
    map.select()
    map.locate(t && locationOf(t))
    if (t) {
      map.filter(null)
      render(t)
      detail.scrollTop = 0
    } else refresh()
  }
  function close(keepBlock?: string) {
    if (!results.hidden) {
      current = undefined
      results.hidden = true
      bar.hidden = true
      findButton.setAttribute('aria-expanded', 'false')
      browse.textContent = 'Browse'
      browse.setAttribute('aria-expanded', 'false')
      map.filter(null)
    }
    if (keepBlock && location.hash === '#tasks/' + keepBlock) return
    map.locate()
    if (location.hash.startsWith('#tasks')) history.replaceState(null, '', '#board')
  }
  function open() {
    if (results.hidden || current || location.hash !== '#tasks') {
      if (location.hash !== '#tasks') history.pushState(null, '', '#tasks')
      show()
    }
  }
  browse.onclick = () => (results.hidden ? open() : close())
  search.onfocus = open
  search.oninput = () => {
    open()
    refresh()
    list.scrollTop = 0
  }
  for (const control of [kind, size, free])
    control.onchange = () => {
      refresh()
      list.scrollTop = 0
    }
  $('#reset').onclick = () => {
    search.value = kind.value = size.value = ''
    free.checked = false
    refresh()
    list.scrollTop = 0
    search.focus()
  }
  function route() {
    if (!/^#tasks(?:\/|$)/.test(location.hash)) {
      if (location.hash === '#board' || !location.hash) close()
      return
    }
    let key = location.hash.slice('#tasks/'.length)
    try {
      key = decodeURIComponent(key)
    } catch {
      /* Treat a malformed bookmark as an unknown task. */
    }
    const t = tasks.find(t => t.key === key)
    if (!t && /^\d+_\d+_[a-d][1-4]$/.test(key) && b.tiles[tileOf(key)]) {
      close(key)
      map.locate(key)
      showBlock(key)
      $('.board').scrollIntoView({ behavior: 'instant' })
      return
    }
    show(t)
    if (key && !t) status.textContent = 'This task is no longer open. Choose another below.'
    $('.board').scrollIntoView({ behavior: 'instant' })
    if (t) detail.querySelector('a')?.focus({ preventScroll: true })
  }
  addEventListener('hashchange', route)
  void document.fonts.ready.then(() => requestAnimationFrame(route))
  return {
    close,
    update(places: Map<string, Taken> | null, old: boolean, fresh?: Board | null) {
      claims = places
      stale = old
      free.disabled = !places || old
      if (free.disabled) free.checked = false
      if (fresh && JSON.stringify(fresh.tasks) !== JSON.stringify(tasks)) {
        tasks = fresh.tasks
        find = taskIndex(fresh, district)
        counts()
        if (current) {
          current = tasks.find(t => t.key === current?.key)
          if (!current) {
            if (location.hash.startsWith('#tasks/')) history.replaceState(null, '', '#tasks')
            show()
            return
          }
        }
      }
      if (results.hidden) return
      if (current) {
        const y = detail.scrollTop
        render(current)
        detail.scrollTop = y
      } else refresh()
    },
  }
}
