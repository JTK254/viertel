// The proof that a block has been put beside real photos (spec/REALISM.md): what a recipe says about it, and when that is enough.
// Nothing is imported here that runs: the robot that keeps the claims reads this too, on a computer where nothing is installed.
import type { Recipe } from './types.ts'

/** So many views a finished block needs, and so many a recipe may hold. */
export const VIEWS_NEEDED = 2,
  VIEWS_MOST = 8
const FREE = /^(www\.)?(commons\.(m\.)?wikimedia\.org|upload\.wikimedia\.org|mapillary\.com|kartaview\.org)$/i,
  /** Hosts of the maps whose terms forbid building from them, in all their countries and short forms. */
  CLOSED =
    /(^|\.)(google(\.[a-z]{2,3}){1,2}|goo\.gl|googleapis\.com|googleusercontent\.com|ggpht\.com|apple\.com|apple|bing\.com|bing\.net|virtualearth\.net)$/i,
  aerial = (photo: unknown) => typeof photo === 'string' && /^aerial picture\b/i.test(photo)
/** Pictures that need no name of a photographer: one's own, and the official ones from the air. */
export const needsNoName = (photo: unknown) => aerial(photo) || (typeof photo === 'string' && /^own photo\b/i.test(photo))
/** Whether words name one of those maps. A phone may be called Google Pixel, so one's own photo only gives itself away by where it comes from. */
const closedWords = (text: string) =>
  /\bstreet ?view\b|\b(google|apple|bing) ?(maps?|earth)\b|\b(from|by|of|on|via) (google|apple|bing)\b/i.test(text) ||
  (!/^own photo\b/i.test(text) && /\b(google|bing|apple)\b/i.test(text)) ||
  (text.match(/https?:\/\/[^\s/]+/gi) ?? []).some(l => CLOSED.test(l.replace(/^https?:\/\//i, '')))
/** What is wrong with the place a photo is said to come from; nothing when it may be used. */
export function photoProblem(photo: unknown): string | undefined {
  const text = typeof photo === 'string' ? photo : '',
    said = `found ${JSON.stringify(photo)?.slice(0, 80)}`
  let u: URL | undefined
  try {
    u = new URL(text)
  } catch {
    /* not an address */
  }
  if (u ? CLOSED.test(u.hostname) : closedWords(text))
    return `comes from Google, Apple or Bing. Their terms do not allow building from their maps and pictures, not even looking something up there (spec/RULES.md). Take a free photo or your own; ${said}`
  if (text.length <= 500 && (needsNoName(text) || (u?.protocol === 'https:' && FREE.test(u.hostname) && !u.username && !u.port))) return
  return `must be an https link to commons.wikimedia.org, upload.wikimedia.org, mapillary.com or kartaview.org, or start with "own photo" or "aerial picture". Other sources are not allowed (spec/RULES.md); ${said}`
}
/** A draft can show High detail once a contributor documents a view from the ground. */
export const hasGroundView = (views: Recipe['compared']) => views?.some(c => !!c?.photo && !aerial(c.photo))

/** What a finished block still lacks before its "finished" can be believed. Nothing for a block that is enough compared, or not finished. */
export function uncompared(r: Pick<Recipe, 'stage' | 'compared'> | undefined): string | undefined {
  if (r?.stage !== 'finished') return
  // The same photo or the same spot once more says nothing new.
  const all = Array.isArray(r.compared) ? r.compared : [],
    spot = (c: (typeof all)[number]) => String(c?.view?.slice(0, 3)),
    l = all.filter(
      (c, i) => !all.slice(0, i).some(d => spot(d) === spot(c) || (!needsNoName(c?.photo) && String(d?.photo) === String(c?.photo))),
    )
  if (l.length < VIEWS_NEEDED)
    return `${l.length ? `only ${l.length} of its views has` : 'none of its views has'} been put beside a real photo, ${VIEWS_NEEDED} are needed`
  if (!hasGroundView(l)) return 'it has only been compared from the air, at least one photo from another source is needed'
}
