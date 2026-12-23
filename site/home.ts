import { $, base, copyButtons, el, loadBoard, n } from './common.ts'
import { COLOUR, Plan, STAGE } from './plan.ts'
copyButtons()
const cmp = $('#compare'),
  bar = $<HTMLInputElement>('input', cmp)
bar.oninput = () => cmp.style.setProperty('--at', `${bar.value}%`)
try {
  const b = await loadBoard(),
    all = Object.values(b.tiles).reduce((s, t) => s + [...t].filter(c => c !== '.').length, 0),
    of = (s: string) => Object.values(b.blocks).filter(q => q.stage === s).length,
    done = Object.keys(b.blocks).length
  $('#all').textContent = n(all)
  $('#key').append(
    ...(['finished', 'draft', 'raw'] as const).flatMap(s => [
      el('i', { style: `background:${COLOUR[s]}` as any }),
      STAGE[s],
      el('b', { textContent: n(of(s)) }),
    ]),
    el('i', { style: `background:${COLOUR.none}` as any }),
    STAGE.none,
    el('b', { textContent: n(all - done) }),
  )
  for (const r of document.querySelectorAll<HTMLElement>('#kinds tr'))
    r.lastElementChild!.textContent = n(b.tasks.filter(t => t.kind === r.dataset.kind).length)
  const c = $<HTMLCanvasElement>('#city'),
    p = new Plan(c, b, null),
    fit = () => p.fit()
  fit()
  addEventListener('resize', fit)
  void document.fonts?.ready.then(() => p.draw())
  c.onpointermove = e => {
    const o = p.at(e.offsetX, e.offsetY)
    if (o !== p.over) {
      p.over = o
      c.title = o ? (b.blocks[o]?.title ?? o) : ''
      p.draw()
    }
  }
  c.onpointerleave = () => {
    p.over = null
    p.draw()
  }
  c.onclick = e => {
    const o = p.at(e.offsetX, e.offsetY)
    location.href = `${base}map/${o ? `#${o}` : ''}`
  }
} catch (e) {
  console.error(e)
  $('.city').replaceChildren(el('p', { className: 'quiet', textContent: 'The plan did not load. Reload the page to try again.' }))
}
