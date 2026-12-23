// The map page: every block of the city, the open tasks, and who is working on what right now.
import type { Board } from '../tools/board.ts'
import { BLOCK, blockOrigin } from '../pipeline/geo.ts'
import { isQuiet, placeOf, taken, type Taken } from './claims.ts'
import { $, base, copyButtons, el, loadBoard, rich } from './common.ts'
import { COLOUR, Plan, STAGE } from './plan.ts'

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
    asking: Promise<void> | undefined,
    kind = '',
    size = '',
    free = false
  const districtOf = (id: string) => {
      const [e, m, c] = id.split('_'),
        k = b.tiles[`${e}_${m}`]?.['abcd'.indexOf(c[0]) * 4 + +c[1] - 1]
      return b.districts.find(d => d.key === k)?.name ?? b.name
    },
    tileOf = (t: Task) => (t.kind === 'survey' ? t.key.slice(7) : null)
  const words = new Map(b.tasks.map(t => [t.key, `${t.title} ${t.text} ${t.key} ${t.block ? districtOf(t.block) : ''}`.toLowerCase()])),
    tasksAt = (id: string) => b.tasks.filter(t => t.block === id || tileOf(t) === id.slice(0, id.lastIndexOf('_')))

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
  const hover = (x: number, y: number) => {
    const o = p.at(x, y)
    if (o === p.over) return
    p.over = o
    tip.hidden = !o
    if (o) tip.textContent = `${b.blocks[o]?.title ?? districtOf(o)}, ${o.replaceAll('_', ' ')}: ${STAGE[p.stage(o)].toLowerCase()}`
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
  canvas.addEventListener(
    'wheel',
    e => {
      e.preventDefault()
      zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0022)), e.offsetX, e.offsetY)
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
    ...(['finished', 'draft', 'raw', 'none'] as const).flatMap(s => [
      el('i', { style: `background:${COLOUR[s]}` as any }),
      el('span', { textContent: STAGE[s] }),
      el('span'),
    ]),
    el('i', { style: `outline:3px solid ${COLOUR.claimed};outline-offset:-3px` as any }),
    el('span', { textContent: 'Someone is on it' }),
    el('span'),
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
  for (const k in KIND)
    chips.push(
      chip(
        $('#kinds'),
        `${KIND[k]} ${b.tasks.filter(t => t.kind === k).length}`,
        () => kind === k,
        () => {
          kind = kind === k ? '' : k
        },
      ),
    )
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
  /** Who is there: on this task, or on another one in the same block. */
  const holder = (t: Task) => claims?.get(placeOf(t.key))
  const row = (t: Task) => {
    const c = holder(t)
    return el(
      'li',
      {},
      el(
        'button',
        { type: 'button', onclick: () => go(t.key) },
        el('b', { textContent: t.title }),
        el('span', { textContent: { S: 'Small', M: 'Medium', L: 'Large' }[t.size] }),
        c
          ? el('span', { className: 'busy', textContent: `${c.user} is ${c.key === t.key ? 'on it' : 'working in this block'}` })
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
    list.replaceChildren(...l.map(row))
    $('#none').hidden = l.length > 0 || !card.hidden
    $('#none').textContent = 'No open task fits. Try fewer filters, or click a block on the map.'
    const some = kind || size || free || q.length
    p.shown = some
      ? new Set(
          l.flatMap(t => (t.block ? [t.block] : tileOf(t) ? [...'abcd'].flatMap(c => [1, 2, 3, 4].map(r => `${tileOf(t)}_${c}${r}`)) : [])),
        )
      : null
    p.draw()
  }
  search.oninput = refresh

  // ---- one task or one block
  const paste = (t: Task) => {
    const id = `line-${t.key.replace(/\W/g, '-')}`
    return el(
      'div',
      { className: 'line' },
      el('code', { id, textContent: `Read ${site}join.txt and follow it. Take the task ${t.key}` }),
      el('button', { type: 'button', textContent: 'Copy', data: { copy: `#${id}` } }),
    )
  }
  const about = (t: Task, title: boolean) => {
    const c = holder(t),
      hours = (t: string) => Math.max(0, Math.round((Date.now() - +new Date(t)) / 36e5)),
      ago = c && hours(c.since),
      time = ago ? `for ${ago} hour${ago === 1 ? '' : 's'}` : 'since a moment ago',
      quiet = c && isQuiet(c.last)
    return [
      title && el('h2', { textContent: t.title }),
      ...rich(t.text),
      el('p', { className: 'quiet', textContent: `${b.kinds[t.kind]}, ${b.tokens[t.size]}` }),
      c
        ? el(
            'p',
            {},
            el('a', {
              href: c.url,
              textContent: `${c.user} has been ${c.key === t.key ? 'on it' : 'working in this block'} ${time}`,
            }),
            quiet
              ? `, without a word for ${hours(c.last)} hours. Either it is handed in and waits for a review, or it is free again. Your agent finds out.`
              : c.key === t.key
                ? '. If it goes quiet, it will be free again.'
                : '. One person at a time, because both would change the same files.',
          )
        : undefined,
      (!c || quiet) && paste(t),
    ]
  }
  function open(what: string) {
    render(what)
    void ask()
  }
  function render(what: string) {
    const task = b.tasks.find(t => t.key === what),
      id = task ? (task.block ?? null) : what,
      near = task ? [] : tasksAt(id!)
    card.replaceChildren()
    p.chosen = id
    if (task && !id) card.append(...([el('h1', { textContent: task.title }), ...about(task, false)].filter(Boolean) as Node[]))
    if (task && tileOf(task)) {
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
            textContent: `Block ${id.replaceAll('_', ' ')}, ${districtOf(id)}. ${STAGE[p.stage(id)]}${k?.by?.length ? `, built by ${k.by.join(', ')}` : ''}`,
          }),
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
    open(w)
    if (innerWidth <= 860) $('aside').scrollIntoView()
  }
  back.onclick = close
  const route = () => {
    const w = decodeURIComponent(location.hash.slice(1))
    if (w && valid(w)) {
      const id = b.tasks.find(t => t.key === w)?.block ?? (/_/.test(w) && !w.includes(':') ? w : null)
      open(w)
      if (id) show(id)
    } else if (!card.hidden) close()
  }
  addEventListener('popstate', route)

  p.fit(start())
  refresh()
  route()
  void document.fonts?.ready.then(() => p.draw())
  addEventListener('visibilitychange', () => document.visibilityState === 'visible' && void ask())
  await ask()

  /** Asks who works on what, also when a page has been open for hours. Answers are kept for two minutes, so this may be called often. */
  function ask() {
    return (asking ??= hear().finally(() => {
      asking = undefined
    }))
  }
  async function hear() {
    const l = await taken(b.repo),
      news = !!l && JSON.stringify([...l]) !== JSON.stringify([...(claims ?? [])]),
      w = decodeURIComponent(location.hash.slice(1)),
      t = b.tasks.find(t => t.key === w),
      // who is on the tasks of the open card
      here = () => JSON.stringify((t && !t.block ? [t] : tasksAt(t?.block ?? w)).map(holder)),
      before = here()
    claims = l ?? claims // when GitHub does not answer, what was known stays …
    $('#unknown').hidden = !!claims // … and when nothing was known, the page says so instead of calling everything free
    only.hidden = !claims
    if (!news) return
    p.claimed = new Set(
      [...l.keys()].flatMap(k =>
        k.startsWith('block:')
          ? [k.slice(6)]
          : k.startsWith('survey:')
            ? [...'abcd'].flatMap(c => [1, 2, 3, 4].map(r => `${k.slice(7)}_${c}${r}`))
            : [],
      ),
    )
    refresh()
    // An open card is only written anew when something on it has changed: a screen reader reads all of it again, and the keyboard loses its place.
    if (!card.hidden && valid(w) && here() !== before) {
      const y = card.scrollTop
      render(w)
      card.scrollTop = y
    }
  }
}
