// Contributor markers move with the plan. CSS can pulse a square without redrawing the whole city every frame.
import { BLOCK, blockOrigin, tileOf } from '../pipeline/geo.ts'
import { isQuiet, placeOf, type Taken } from './claims.ts'
import { el } from './common.ts'
import type { Plan } from './plan.ts'

export function avatar(user: string) {
  const img = el('img', {
    alt: '',
    loading: 'lazy',
    referrerPolicy: 'no-referrer',
    src: `https://github.com/${encodeURIComponent(user)}.png?size=80`,
  })
  img.onerror = () => img.remove()
  const face = el('span', { className: 'avatar' }, user.slice(0, 1).toUpperCase(), img)
  face.setAttribute('aria-hidden', 'true')
  return face
}

export function markers(p: Plan, layer: HTMLElement, claims: Map<string, Taken> | null, stale: boolean, select: (id: string) => void) {
  layer.replaceChildren()
  const pins: { id: string; e: number; n: number; size: number; box: HTMLElement; pin: HTMLButtonElement }[] = []
  function add(id: string, names: string[], claim?: Taken) {
    const survey = claim?.key.startsWith('survey:') ? claim.key : null,
      size = survey ? BLOCK * 4 : BLOCK,
      [e, n] = blockOrigin(id),
      label = `${survey ? 'Survey ' + tileOf(id) : (p.board.blocks[id]?.title ?? id)}. ${claim ? 'Claimed' : 'Built'} by ${names.join(', ')}`,
      pin = el('button', { type: 'button', title: label, onclick: () => select(survey ?? id) }, ...names.slice(0, 3).map(avatar)),
      box = el('div', { className: 'place' }, pin)
    pin.setAttribute('aria-label', label)
    if (claim) {
      box.classList.add('claimed')
      if (!stale && !isQuiet(claim.last)) box.classList.add('pulse')
    }
    layer.append(box)
    pins.push({ id, e, n: n + size, size, box, pin })
  }

  // A survey covers one square kilometre. Give it one marker, not sixteen copies of the same face.
  const places = new Set(p.board.tasks.map(t => placeOf(t.key)))
  for (const [place, claim] of claims ?? []) {
    if (!places.has(place)) continue
    if (place.startsWith('survey:')) add(place.slice(7) + '_a1', [claim.user], claim)
    if (place.startsWith('block:')) add(place.slice(6), [claim.user], claim)
  }
  for (const [id, block] of Object.entries(p.board.blocks)) {
    const place = `block:${id}`
    if (block.by?.length && !(places.has(place) && claims?.has(place))) add(id, block.by)
  }

  p.afterPaint = () => {
    // At city scale, show one face per cluster, giving claims priority. Zooming in reveals each square.
    const used: [number, number][] = [],
      w = p.w,
      h = p.h
    for (const { id, e, n, size, box, pin } of pins) {
      const [x, y] = p.to(e, n),
        side = size * p.s,
        small = side < 34,
        cx = x + side / 2
      box.hidden = x > w || y > h || x + side < 0 || y + side < 0 || !!(p.shown && !p.shown.has(id))
      if (box.hidden) continue
      box.style.transform = `translate(${x}px, ${y}px)`
      box.style.width = box.style.height = `${side}px`
      box.classList.toggle('small', small)
      box.classList.toggle('roomy', side >= 88)
      pin.hidden = small && used.some(([a, b]) => Math.abs(cx - a) < 30 && Math.abs(y - b) < 36)
      if (small && !pin.hidden) used.push([cx, y])
    }
  }
  p.draw()
}
