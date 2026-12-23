import type { Board } from '../tools/board.ts'
export const $ = <T extends Element = HTMLElement>(s: string, in_: ParentNode = document) => in_.querySelector<T>(s)!
/** Builds an element; text from others only ever goes in as text. */
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> & { data?: Record<string, string> } = {},
  ...kids: (Node | string | null | undefined | false)[]
): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag),
    { data, ...p } = props
  Object.assign(e, p)
  if (data) Object.assign(e.dataset, data)
  e.append(...kids.filter((k): k is Node | string => !!k))
  return e
}
/** Paragraphs, **bold** and `code` of a task text, as elements. Nothing else of Markdown is needed, and no HTML gets through. */
export const rich = (text: string) =>
  text
    .split(/\n{2,}/)
    .map(p =>
      el(
        'p',
        {},
        ...p
          .split(/(\*\*[^*]+\*\*|`[^`]+`)/)
          .map(t =>
            /^\*\*[^*]+\*\*$/.test(t)
              ? el('b', { textContent: t.slice(2, -2) })
              : /^`[^`]+`$/.test(t)
                ? el('code', { textContent: t.slice(1, -1) })
                : t,
          ),
      ),
    )
export const base = document.documentElement.dataset.base ?? './'
export const loadBoard = async (city = 'nw/muenster', cache: RequestCache = 'default'): Promise<Board> => {
  const r = await fetch(`${base}data/${city}/board.json`, { cache, signal: AbortSignal.timeout(12000) })
  if (!r.ok) throw new Error(`${r.status}`)
  return r.json()
}
export const n = (v: number) => v.toLocaleString('en')
/** Every button with data-copy copies the text of the element it names. */
export function copyButtons() {
  document.addEventListener('click', async e => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-copy]')
    if (!b) return
    const from = $(b.dataset.copy!),
      text = from.textContent!.trim(),
      was = (b.dataset.label ??= b.textContent!)
    try {
      await navigator.clipboard.writeText(text)
      b.textContent = 'Copied'
    } catch {
      getSelection()?.selectAllChildren(from)
      b.textContent = 'Selected, now copy it'
    }
    setTimeout(() => {
      b.textContent = was
    }, 2200)
  })
}
