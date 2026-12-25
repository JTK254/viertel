import { el } from './common.ts'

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

/** Only the tool pulses. The contributors on the block stay still. */
export function hammer(live: boolean) {
  const icon = el('span', { className: live ? 'hammer live' : 'hammer quiet' })
  icon.setAttribute('aria-hidden', 'true')
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  const path = document.createElementNS(svg.namespaceURI, 'path')
  path.setAttribute(
    'd',
    'M2 19.2 11.6 9.6 14.5 12.5 4.9 22.1a1 1 0 0 1-1.4 0L2 20.6a1 1 0 0 1 0-1.4ZM6 5C9 1.4 13 1 16 4l3.2 3.2 1-.5 2.4 2.4-5.3 5.3-2.4-2.4.5-1L11 6.6C9.4 5 8 5 6 5Z',
  )
  svg.append(path)
  icon.append(svg)
  return icon
}
