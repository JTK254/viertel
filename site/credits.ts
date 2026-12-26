import type { Builder } from '../tools/board.ts'
import { modelLabel } from './attribution.ts'
import { $, base, el } from './common.ts'
const list = (await (await fetch(`${base}data/builders.json`)).json()) as Builder[]
$('#builders').append(
  ...list.map(b =>
    el(
      'tr',
      {},
      el(
        'td',
        {},
        el('a', { href: `https://github.com/${encodeURIComponent(b.name)}`, textContent: b.name }),
        el('small', { className: 'model-credit', textContent: modelLabel(b.models) }),
      ),
      el('td', {
        textContent: [
          ...b.blocks,
          b.landmarks && `${b.landmarks} landmark${b.landmarks > 1 ? 's' : ''}`,
          b.passes && `polished ${b.passes === 1 ? 'once' : `${b.passes} times`}`,
        ]
          .filter(Boolean)
          .join('; '),
      }),
    ),
  ),
)
