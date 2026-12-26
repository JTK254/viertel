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
