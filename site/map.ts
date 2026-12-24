// The map page: every block of the city, the open tasks, and who is working on what right now.
import type { Board } from '../tools/board.ts'
import { BLOCK, blockOrigin, tileOf as tileId, blocksOfTile } from '../pipeline/geo.ts'
import { isQuiet, LEASE_HOURS, placeOf, taken, type Taken } from './claims.ts'
import { $, base, copyButtons, el, loadBoard, rich } from './common.ts'
import { ALL, LEVELS } from './levels.ts'
import { COLOUR, Plan, STATE } from './plan.ts'
import { avatar, markers } from './people.ts'

type Task = Board['tasks'][number]
const KIND: Record<string, string> = { block: 'Blocks', landmark: 'Landmarks', survey: 'New ground', kit: 'Kit', engine: 'Game' },
  ONE: Record<string, string> = { block: 'Block', landmark: 'Landmark', survey: 'New ground', kit: 'Kit', engine: 'Game' }
copyButtons()
try {
  await start(await loadBoard())
} catch (e) {
  console.error(e)
  $('#none').hidden = false
  $('#none').textContent = 'The map did not load. Reload the page to try again.'
}

async function start(b: Board) {
  const canvas = $<HTMLCanvasElement>('#plan'),
    p = new Plan(canvas, b, base),
    list = $('#list'),
    card = $('#card'),
    back = $<HTMLButtonElement>('.back'),
    tip = $('#tip'),
    search = $<HTMLInputElement>('#find input'),
    site = `https://${b.repo.split('/')[0]}.github.io/${b.repo.split('/')[1]}/`,
    hub = `https://github.com/${b.repo}`
  let claims: Map<string, Taken> | null = null,
    stale = true,
    quiet = new Set<string>(),
    kind = '',
    size = '',
    free = false
  const districtOf = (id: string) => {
      const [e, m, c] = id.split('_'),
        k = b.tiles[`${e}_${m}`]?.['abcd'.indexOf(c[0]) * 4 + +c[1] - 1]
      return b.districts.find(d => d.key === k)?.name ?? b.name
    },
    tileOf = (t: Task) => (t.kind === 'survey' ? t.key.slice(7) : null)
  const index = () =>
      new Map(b.tasks.map(t => [t.key, `${t.title} ${t.text} ${t.key} ${t.block ? districtOf(t.block) : ''}`.toLowerCase()])),
    tasksAt = (id: string) => b.tasks.filter(t => t.block === id || tileOf(t) === id.slice(0, id.lastIndexOf('_')))

  let words = index()

  // ---- plan
  const start = () => {
    const s = b.surveyed.map(t => t.split('_').map(Number))
    return innerWidth > 860
      ? p.bounds
      : [
          Math.min(...s.map(q => q[0])) * 1000 - 1500,
          Math.min(...s.map(q => q[1])) * 1000 - 1500,
          Math.max(...s.map(q => q[0])) * 1000 + 2500,
          Math.max(...s.map(q => q[1])) * 1000 + 2500,
        ]
  }
  const zoom = (k: number, x = p.w / 2, y = p.h / 2) => {
    const [e, m] = p.from(x, y)
    p.s = Math.min(3, Math.max(0.012, p.s * k))
    const [e2, m2] = p.from(x, y)
    p.e += e - e2
    p.n += m - m2
    p.draw()
  }
  const show = (id: string) => {
    const [e, m] = blockOrigin(id)
    if (p.s * BLOCK < 40) p.s = 150 / BLOCK
    p.e = e + BLOCK / 2
    p.n = m + BLOCK / 2
    p.draw()
  }
  const showTip = () => {
    const id = p.over
    tip.hidden = !id
    if (!id) return
    const block = b.blocks[id],
      c = claims?.get(`block:${id}`) ?? claims?.get(`survey:${tileId(id)}`)
    tip.textContent = [
      `${block?.title ?? districtOf(id)}, ${id.replaceAll('_', ' ')}: ${STATE[p.state(id)]}`,
      c && `Claimed by @${c.user}`,
      block?.by?.length && `Built by ${block.by.map(name => '@' + name).join(', ')}`,
    ]
      .filter(Boolean)
      .join(' · ')
  }
  const hover = (x: number, y: number) => {
    const o = p.at(x, y)
    if (o === p.over) return
    p.over = o
    showTip()
    p.draw()
  }
  const fingers = new Map<number, [number, number]>()
  let moved = 0,
    spread = 0
  canvas.onpointerdown = e => {
    canvas.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId, [e.offsetX, e.offsetY])
    if (fingers.size === 1) moved = 0
    spread = 0
    canvas.classList.add('drag')
  }
  canvas.onpointermove = e => {
    const was = fingers.get(e.pointerId)
    if (!was) {
      hover(e.offsetX, e.offsetY)
      return
    }
    fingers.set(e.pointerId, [e.offsetX, e.offsetY])
    const dx = e.offsetX - was[0],
      dy = e.offsetY - was[1]
    moved += Math.abs(dx) + Math.abs(dy)
    p.e -= dx / p.s / fingers.size
    p.n += dy / p.s / fingers.size
    if (fingers.size === 2) {
      const [a, c] = [...fingers.values()],
        d = Math.hypot(a[0] - c[0], a[1] - c[1])
      if (spread) zoom(d / spread, (a[0] + c[0]) / 2, (a[1] + c[1]) / 2)
      spread = d
    }
    p.draw()
  }
  canvas.onpointerup = canvas.onpointercancel = e => {
    const tap = e.type === 'pointerup' && fingers.size === 1 && moved < 7
    fingers.delete(e.pointerId)
    spread = 0
    if (!fingers.size) canvas.classList.remove('drag')
    if (tap) {
      const id = p.at(e.offsetX, e.offsetY)
      if (id) go(id)
    }
  }
  canvas.onpointerleave = () => {
    p.over = null
    tip.hidden = true
    p.draw()
  }
  $('main').addEventListener(
    'wheel',
    e => {
      if (e.target !== canvas && !$('#people').contains(e.target as Node)) return
      e.preventDefault()
      const rect = canvas.getBoundingClientRect()
      zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0022)), e.clientX - rect.left, e.clientY - rect.top)
    },
    { passive: false },
  )
  canvas.ondblclick = e => zoom(1.8, e.offsetX, e.offsetY)
  canvas.onkeydown = e => {
    const d = 70 / p.s,
      k: Record<string, () => void> = {
        ArrowLeft: () => {
          p.e -= d
        },
        ArrowRight: () => {
          p.e += d
        },
        ArrowUp: () => {
          p.n += d
        },
        ArrowDown: () => {
          p.n -= d
        },
        '+': () => zoom(1.4),
        '=': () => zoom(1.4),
        '-': () => zoom(1 / 1.4),
        Enter: () => {
          const id = p.at((p.w + 22) / 2, (p.h - 22) / 2)
          if (id) go(id)
        },
      }
    if (k[e.key]) {
      e.preventDefault()
      k[e.key]()
      p.draw()
    }
  }
  const [plus, minus] = document.querySelectorAll<HTMLButtonElement>('.zoom button')
  plus.onclick = () => zoom(1.6)
  minus.onclick = () => zoom(1 / 1.6)
  $('#key').append(
    ...([...ALL.map(l => LEVELS[l].key).reverse(), 'none'] as const).flatMap(s => [
      el('i', { style: `background:${COLOUR[s]}` as any }),
      el('span', { textContent: STATE[s] }),
      el('span'),
    ]),
    el('i', { style: `outline:3px solid ${COLOUR.claimed};outline-offset:-3px` as any }),
    el('span', { textContent: 'Claimed on GitHub' }),
    el('span'),
    el('small', { textContent: `Pulses for ${LEASE_HOURS}h after an update` }),
  )

  // ---- list
  const chip = (box: Element, text: string, on: () => boolean, set: () => void) => {
      const c = el('button', {
        type: 'button',
        textContent: text,
        onclick: () => {
          set()
          refresh()
        },
      })
      c.dataset.on = ''
      box.append(c)
      return () => c.setAttribute('aria-pressed', String(on()))
    },
    chips: (() => void)[] = []
  chips.push(
    chip(
      $('#kinds'),
      'All',
      () => !kind,
      () => {
        kind = ''
      },
    ),
  )
  const counts = new Map<string, Element>()
  for (const k in KIND) {
    chips.push(
      chip(
        $('#kinds'),
        KIND[k],
        () => kind === k,
        () => {
          kind = kind === k ? '' : k
        },
      ),
    )
    counts.set(k, $('#kinds').lastElementChild!)
  }
  function updateCounts() {
    for (const [k, button] of counts) button.textContent = `${KIND[k]} ${b.tasks.filter(t => t.kind === k).length}`
  }
  updateCounts()
  for (const [s, t] of [
    ['S', 'Small'],
    ['M', 'Medium'],
    ['L', 'Large'],
  ])
    chips.push(
      chip(
        $('#sizes'),
        t,
        () => size === s,
        () => {
          size = size === s ? '' : s
        },
      ),
    )
  chips.push(
    chip(
      $('#sizes'),
      'Free only',
      () => free,
      () => {
        free = !free
      },
    ),
  )
  const only = $('#sizes').lastElementChild as HTMLElement
  only.hidden = true
  /** Who is there: on this task, or on another one in the same block. */
  const holder = (t: Task) => claims?.get(placeOf(t.key))
  const row = (t: Task) => {
    const c = holder(t)
    return el(
      'li',
      {},
      el(
        'button',
        { type: 'button', data: { task: t.key }, onclick: () => go(t.key) },
        el('b', { textContent: t.title }),
        el('span', { textContent: { S: 'Small', M: 'Medium', L: 'Large' }[t.size] }),
        c
          ? el('span', { className: 'busy' }, avatar(c.user), `${c.key === t.key ? 'Claimed' : 'Block claimed'} by @${c.user}`)
          : el('span', { textContent: `${ONE[t.kind]}${t.block ? `, ${districtOf(t.block)}` : ''}` }),
      ),
    )
  }
  function refresh() {
    chips.forEach(f => f())
    const q = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean),
      l = b.tasks.filter(
        t =>
          (!kind || t.kind === kind) && (!size || t.size === size) && (!free || !holder(t)) && q.every(w => words.get(t.key)!.includes(w)),
      )
    const focused = list.querySelector<HTMLButtonElement>(':focus')?.dataset.task
    list.replaceChildren(...l.map(row))
    if (focused) list.querySelector<HTMLButtonElement>(`[data-task="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true })
    $('#none').hidden = l.length > 0 || !card.hidden
    $('#none').textContent = 'No open task fits. Try fewer filters, or click a block on the map.'
    const some = kind || size || free || q.length
    p.shown = some ? new Set(l.flatMap(t => (t.block ? [t.block] : tileOf(t) ? blocksOfTile(tileOf(t)!) : []))) : null
    p.draw()
  }
  search.oninput = refresh

  // ---- one task or one block
  const paste = (t: Task) => {
    const id = `line-${t.key.replace(/\W/g, '-')}`
    return el(
      'div',
      { className: 'line' },
      el('code', { id, textContent: `Read ${site}join.txt and follow it. Claim ${t.key} and wait for confirmation before starting.` }),
      el('button', { type: 'button', textContent: 'Copy', data: { copy: `#${id}` } }),
    )
  }
  const about = (t: Task, title: boolean) => {
    const c = holder(t),
      hours = (t: string) => Math.max(0, Math.round((Date.now() - +new Date(t)) / 36e5)),
      quiet = c && isQuiet(c.last)
    return [
      title && el('h2', { textContent: t.title }),
      ...rich(t.text),
      el('p', { className: 'quiet', textContent: `${b.kinds[t.kind]}, ${b.tokens[t.size]}` }),
      c
        ? el(
            'p',
            {},
            el('a', { href: c.url, className: 'person' }, avatar(c.user), `@${c.user}`),
            c.key === t.key ? ' claimed this task' : ' claimed another task in this block',
            ` on ${new Date(c.since).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`,
            quiet
              ? `. No updates for ${hours(c.last)} hours. The work may be awaiting review. Your agent checks before it starts.`
              : c.key === t.key
                ? '.'
                : '. One person at a time, because both would change the same files.',
          )
        : undefined,
      (!c || quiet) && paste(t),
    ]
  }
  function render(what: string, center = false) {
    const task = b.tasks.find(t => t.key === what),
      id = task ? (task.block ?? null) : what,
      near = task ? [] : tasksAt(id!)
    card.replaceChildren()
    p.chosen = id
    if (task && !id) card.append(...([el('h1', { textContent: task.title }), ...about(task, false)].filter(Boolean) as Node[]))
    if (center && task && tileOf(task)) {
      p.chosen = null
      const [e, m] = tileOf(task)!.split('_').map(Number)
      p.s = Math.max(p.s, 0.06)
      p.e = e * 1000 + 500
      p.n = m * 1000 + 500
    }
    if (id) {
      const k = b.blocks[id],
        [e, m] = blockOrigin(id)
      if (k?.card)
        card.append(
          el('img', {
            src: `${base}data/${b.city}/${id}/postcard.webp`,
            alt: `Picture of ${k.title ?? id} in the game`,
            width: 960,
            height: 600,
          }),
        )
      card.append(
        ...([
          el('h1', {
            textContent:
              task?.kind === 'landmark'
                ? task.title
                : (k?.title ??
                  (task ? task.title.replace(/^Build (.)/, (_, c: string) => c.toUpperCase()) : `A block in ${districtOf(id)}`)),
          }),
          el('p', {
            className: 'quiet',
            textContent: `Block ${id.replaceAll('_', ' ')}, ${districtOf(id)}. ${STATE[p.state(id)]}`,
          }),
          k?.by?.length &&
            el(
              'p',
              { className: 'builders' },
              'Built by',
              ...k.by.map(name =>
                el('a', { className: 'person', href: `https://github.com/${encodeURIComponent(name)}` }, avatar(name), '@' + name),
              ),
            ),
          k?.agents?.length && el('p', { className: 'quiet', textContent: `Made with ${k.agents.join(', ')}` }),
          k?.about && el('p', { textContent: k.about }),
        ].filter(Boolean) as Node[]),
      )
      if (k)
        card.append(
          el(
            'div',
            { className: 'links' },
            el('a', { href: `${base}play/?at=${e + BLOCK / 2},${m + BLOCK / 2}`, textContent: 'Go there' }),
            el('a', { href: `${hub}/tree/main/world/${b.city}/${id}`, textContent: 'Files' }),
            el('a', {
              href: `${hub}/issues/new?template=wrong.yml&title=${encodeURIComponent(`wrong: ${id}`)}&where=${id}`,
              textContent: 'Something looks wrong',
            }),
          ),
        )
      const l = task ? [task, ...tasksAt(id).filter(t => t !== task)] : near
      for (const t of l) card.append(...(about(t, true).filter(Boolean) as Node[]))
      if (!k && !l.length)
        card.append(
          el('p', {
            textContent: `This part of ${b.name} has not been surveyed yet. Its turn comes when the square kilometre next to it is on the map. You can speed that up: every survey is a small task.`,
          }),
          el(
            'div',
            { className: 'links' },
            el('a', {
              href: '#survey',
              textContent: 'Show me those tasks',
              onclick: ev => {
                ev.preventDefault()
                kind = 'survey'
                close()
              },
            }),
          ),
        )
    }
    card.hidden = back.hidden = false
    list.hidden = $('#find').hidden = $('#none').hidden = true
    card.scrollTop = 0
    p.draw()
  }
  function close() {
    card.hidden = back.hidden = true
    list.hidden = $('#find').hidden = false
    p.chosen = null
    if (location.hash) history.pushState(null, '', location.pathname)
    refresh()
  }
  const valid = (w: string) =>
    b.tasks.some(t => t.key === w) ||
    (/^\d+_\d+_[a-d][1-4]$/.test(w) && (b.tiles[w.slice(0, -3)]?.['abcd'.indexOf(w.at(-2)!) * 4 + +w.at(-1)! - 1] ?? '.') !== '.')
  function go(w: string) {
    if (location.hash !== `#${w}`) history.pushState(null, '', `#${w}`)
    render(w, true)
    if (innerWidth <= 860) $('aside').scrollIntoView()
  }
  back.onclick = close
  const route = () => {
    const w = decodeURIComponent(location.hash.slice(1))
    if (w && valid(w)) {
      const id = b.tasks.find(t => t.key === w)?.block ?? (/_/.test(w) && !w.includes(':') ? w : null)
      render(w, true)
      if (id) show(id)
    } else if (!card.hidden) close()
  }
  addEventListener('popstate', route)

  p.fit(start())
  refresh()
  route()
  void document.fonts?.ready.then(() => p.draw())
  // A pin at city scale also zooms into the place.
  function updatePeople() {
    markers(p, $('#people'), claims, stale, id => {
      if (!id.includes(':')) show(id)
      go(id)
    })
    showTip()
  }
  updatePeople()
  let timer: number | undefined,
    checking = false,
    next = 0
  document.addEventListener('visibilitychange', () => {
    window.clearTimeout(timer)
    if (!document.hidden) void check()
  })
  await check()

  async function check() {
    if (document.hidden || checking) return
    if (Date.now() < next) {
      timer = window.setTimeout(check, next - Date.now())
      return
    }
    checking = true
    // A merge can add builders or finish a task while the map is open. Revalidate Pages alongside the claims.
    const recheck = next > 0
    const [answer, board] = await Promise.all([taken(b.repo), recheck ? loadBoard(b.city, 'no-cache').catch(() => null) : null])
    checking = false
    next = answer.next
    if (!document.hidden) timer = window.setTimeout(check, Math.max(0, next - Date.now()))

    const status = $('#activity'),
      count = answer.places?.size ?? 0,
      news = JSON.stringify([...(answer.places ?? [])]) !== JSON.stringify([...(claims ?? [])]),
      changed = board && JSON.stringify(board) !== JSON.stringify(b),
      nowQuiet = new Set([...(answer.places?.values() ?? [])].filter(c => isQuiet(c.last)).map(c => c.key)),
      w = decodeURIComponent(location.hash.slice(1)),
      task = b.tasks.find(t => t.key === w),
      here = () =>
        JSON.stringify(
          (task && !task.block ? [task] : tasksAt(task?.block ?? w)).map(t => {
            const c = holder(t)
            return c && [c, quiet.has(c.key)]
          }),
        ),
      before = here()
    status.classList.toggle('stale', answer.stale || (recheck && !board))
    const message = answer.stale
      ? answer.places
        ? 'GitHub unavailable. Showing the last known claims.'
        : 'GitHub unavailable. Claims are unknown.'
      : `${count || 'No'} open claim${count === 1 ? '' : 's'} · ${recheck && !board ? 'Map data may be out of date' : 'Auto-refresh on'}`
    if (status.textContent !== message) status.textContent = message
    only.hidden = !answer.places
    if (!changed && !news && stale === answer.stale && quiet.size === nowQuiet.size) return

    claims = answer.places
    stale = answer.stale
    quiet = nowQuiet
    if (changed) {
      b = p.board = board
      words = index()
      updateCounts()
    }
    updatePeople()
    refresh()
    // Leave the reader's place alone unless the selected task or block has changed.
    if (!card.hidden && (changed || here() !== before)) {
      let target = w
      if (!valid(target)) {
        if (!task?.block || !valid(task.block)) return close()
        target = task.block
        history.replaceState(null, '', '#' + target)
      }
      const y = card.scrollTop
      render(target)
      card.scrollTop = y
    }
  }
}
