import type { Board } from '../tools/board.ts'
import { placeOf, type Taken } from './claims.ts'
import { polishOrder } from './levels.ts'

/** Polishing is block work, but one looks for it separately. */
export const kindOf = (t: Pick<Board['tasks'][number], 'kind' | 'polish'>) => (t.polish ? 'polish' : t.kind)
const fold = (s: string) => s.toLowerCase().replaceAll('ß', 'ss').normalize('NFD').replace(/\p{M}/gu, '')

/** Build the searchable text once, including places whose names are missing from the task title. */
export function taskIndex(b: Pick<Board, 'blocks' | 'tasks'>, district: (id: string) => string) {
  const entries = b.tasks.map(t => ({
    task: t,
    words: fold([t.title, t.key, t.text, t.block && district(t.block), t.block && b.blocks[t.block]?.title].join(' ')),
  }))
  return (query: string, kind: string, size: string, unclaimed: boolean, claims: Map<string, Taken> | null) => {
    const words = fold(query).trim().split(/\s+/).filter(Boolean)
    const found = entries
      .filter(
        ({ task: t, words: text }) =>
          (!kind || kindOf(t) === kind) &&
          (!size || t.size === size) &&
          (!unclaimed || !claims?.has(placeOf(t.key))) &&
          words.every(w => text.includes(w)),
      )
      .map(e => e.task)
    return kind === 'polish' ? found.sort((x, y) => polishOrder(x.polish!, y.polish!)) : found
  }
}
