import type { Board } from '../tools/board.ts'
import { placeOf, type Taken } from './claims.ts'
import { $, el } from './common.ts'
import { brief, targets } from './brief.ts'
import { ALL, LEVELS, type Level } from './levels.ts'

type Task = Board['tasks'][number]

export function assignment(initial: Board, previewLevel: (level: Level) => void) {
  const modeButtons = document.querySelectorAll<HTMLButtonElement>('#work-mode button'),
    place = $<HTMLSelectElement>('#work-place'),
    choices = $('#work-level'),
    copy = $<HTMLButtonElement>('#copy-brief'),
    line = $('#line'),
    grid = $('#work-grid'),
    status = $('#work-status')
  let board = initial,
    claims: Map<string, Taken> | null = null,
    mode: 'block' | 'survey' = 'block',
    target: Level | undefined,
    task: Task | undefined
  const levelOf = (t: Task) => (t.kind === 'survey' ? 0 : t.block ? board.blocks[t.block]?.level : undefined)
  const buttons = ALL.map(l =>
    el(
      'button',
      {
        type: 'button',
        onclick: () => {
          target = l
          render()
        },
      },
      el('span', { className: 'pips' }, ...ALL.map(i => el('i', { className: i <= l ? 'on' : '' }))),
      LEVELS[l].name,
    ),
  )
  choices.append(...buttons)
  function render() {
    const current = task && levelOf(task)
    const allowed = typeof current === 'number' ? targets(current) : []
    if (!target || !allowed.includes(target)) target = allowed[0]
    buttons.forEach((btn, i) => {
      const l = ALL[i]
      btn.disabled = !allowed.includes(l)
      btn.setAttribute('aria-pressed', String(target === l))
      btn.querySelector('.pips')!.setAttribute('aria-hidden', 'true')
    })
    copy.textContent = 'Copy prompt'
    copy.disabled = !task || !target
    $('#work-preview').hidden = copy.disabled
    $('#work-goal').textContent = ''
    line.textContent = ''
    if (!task || !target || typeof current !== 'number') {
      status.textContent = 'No available task here. Choose another place or switch the kind of work.'
      return
    }
    const before = LEVELS[current],
      after = LEVELS[target],
      id = task.key.split(':')[1],
      cell = id.split('_')[2]
    grid.replaceChildren(
      ...Array.from({ length: 16 }, (_, i) => {
        const code = 'abcd'[i % 4] + (4 - Math.floor(i / 4))
        return el('i', { className: !cell || code === cell ? 'chosen' : '' })
      }),
    )
    $('#work-transition').textContent = before.name + ' → ' + after.name
    $('#work-id').textContent = id + (cell ? ' · 250 × 250 m' : ' · 1 km²')
    const example = $('#work-example'),
      selected = target
    example.textContent = 'See the ' + after.name + ' example'
    example.onclick = () => previewLevel(selected)
    $('#work-goal').textContent = after.next
    status.textContent =
      (mode === 'survey' ? 'One survey opens 16 blocks at Low.' : 'Current detail is ' + before.name + '.') +
      (claims ? '' : ' Your agent checks availability.')
    line.textContent = brief(board.repo, task.key, target)
  }
  function populate(requested?: string) {
    const previous = task?.key
    const list = board.tasks.filter(t => t.kind === mode && levelOf(t) !== 5)
    modeButtons.forEach(b => b.setAttribute('aria-pressed', String(mode === b.dataset.mode)))
    const options = list.map(t => {
      const held = claims?.has(placeOf(t.key)),
        title = (t.block && board.blocks[t.block]?.title) || t.title.replace(/^(Build |Survey |Finish )/, ''),
        option = new Option(`${title} · ${t.key.split(':')[1]}${held ? ' · Claimed' : ''}`, t.key)
      option.disabled = !!held
      return option
    })
    place.replaceChildren(...options)
    const key = requested ?? options.find((o, i) => !o.disabled && levelOf(list[i]) === 2)?.value ?? options.find(o => !o.disabled)?.value
    place.value = key ?? ''
    task = list.find(t => t.key === key && !claims?.has(placeOf(t.key)))
    if (previous !== key) target = undefined
    place.disabled = !options.some(o => !o.disabled)
    render()
  }
  place.onchange = () => {
    task = board.tasks.find(t => t.key === place.value)
    target = undefined
    render()
  }
  modeButtons.forEach(
    b =>
      (b.onclick = () => {
        if (b.dataset.mode === mode) return
        mode = b.dataset.mode === 'survey' ? 'survey' : 'block'
        populate()
      }),
  )
  $('#work-options').hidden = false
  populate()
  return {
    select(key: string) {
      mode = key.startsWith('survey:') ? 'survey' : 'block'
      target = undefined
      populate(key)
      location.hash = 'build'
      $('#build').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
      place.focus({ preventScroll: true })
    },
    update(fresh: Board | null | undefined, held: Map<string, Taken> | null) {
      claims = held
      if (fresh) board = fresh
      populate(place.value || undefined)
    },
  }
}
