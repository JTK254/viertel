import { $, base, el } from './common.ts'
const list = (await (await fetch(`${base}data/builders.json`)).json()) as { name: string; blocks: string[]; landmarks: number }[]
$('#builders').append(
  ...list.map(b =>
    el(
      'tr',
      {},
      el('td', {}, el('a', { href: `https://github.com/${encodeURIComponent(b.name)}`, textContent: b.name })),
      el('td', {
        textContent: [...b.blocks, b.landmarks && `${b.landmarks} landmark${b.landmarks > 1 ? 's' : ''}`].filter(Boolean).join('; '),
      }),
    ),
  ),
)
