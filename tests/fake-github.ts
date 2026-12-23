// A GitHub that lives in one JSON file, so that claiming and handing in can be rehearsed without anybody seeing it.
//   as the "gh" command:  FAKE_GITHUB=state.json FAKE_USER=name node tests/fake-github.ts issue create …
//   as the web address:   FAKE_GITHUB=state.json node --import ./tests/fake-github.ts tools/claims.ts
// It knows only what the tools use and stops at everything else.
import fs from 'node:fs'
import path from 'node:path'

type Issue = {
  number: number
  title: string
  body: string
  user: { login: string }
  created_at: string
  html_url: string
  state: string
  labels: { name: string }[]
  comments: { user: { login: string }; created_at: string; body: string }[]
  pull_request?: { head: string }
}
const file = process.env.FAKE_GITHUB,
  me = process.env.FAKE_USER ?? 'someone'
const load = (): { issues: Issue[] } => (file && fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { issues: [] })
const save = (s: unknown) => fs.writeFileSync(file!, JSON.stringify(s, null, 1)),
  now = () => new Date().toISOString()
const add = (repo: string, title: string, body: string, head?: string) => {
  const s = load(),
    number = s.issues.length + 1,
    i: Issue = {
      number,
      title,
      body,
      user: { login: me },
      created_at: now(),
      html_url: `https://github.com/${repo}/${head ? 'pull' : 'issues'}/${number}`,
      state: 'open',
      labels: [],
      comments: [],
      ...(head ? { pull_request: { head } } : {}),
    }
  s.issues.push(i)
  save(s)
  return i
}
const list = (state: string | null) => load().issues.filter(i => i.state === (state ?? 'open'))

/** What api.github.com answers. */
function answer(method: string, address: string, body?: any): unknown {
  const u = new URL(address, 'https://api.github.com/'),
    p = u.pathname.replace(/^\/repos\/[^/]+\/[^/]+\//, ''),
    page = +(u.searchParams.get('page') ?? 1),
    per = +(u.searchParams.get('per_page') ?? 30),
    cut = <T>(l: T[]) => l.slice((page - 1) * per, page * per)
  if (method === 'GET' && p === 'issues') return cut(list(u.searchParams.get('state')))
  if (method === 'GET' && p === 'pulls')
    return cut(
      list(u.searchParams.get('state'))
        .filter(i => i.pull_request)
        .map(i => ({ number: i.number, user: i.user, head: { ref: i.pull_request!.head.split(':').at(-1) } })),
    )
  if (method === 'GET' && /^\/repos\/[^/]+\/[^/]+$/.test(u.pathname)) return { permissions: { push: process.env.FAKE_PUSH !== 'no' } }
  const m = /^issues\/(\d+)(\/comments|\/labels)?$/.exec(p),
    s = load(),
    i = m && s.issues.find(q => q.number === +m[1])
  if (!i) throw new Error(`the fake GitHub does not know ${method} ${address}`)
  if (method === 'GET' && m[2] === '/comments') return cut(i.comments)
  if (method === 'POST' && m[2] === '/comments')
    i.comments.push({ user: { login: 'github-actions[bot]' }, created_at: now(), body: body.body })
  else if (method === 'POST' && m[2] === '/labels') i.labels.push(...body.labels.map((name: string) => ({ name })))
  else if (method === 'PATCH' && !m[2]) Object.assign(i, body)
  else throw new Error(`the fake GitHub does not know ${method} ${address}`)
  save(s)
  return i
}

if (path.resolve(process.argv[1] ?? '') === import.meta.filename) {
  const [a, b, ...rest] = process.argv.slice(2),
    take = (...k: string[]) => {
      const i = rest.findIndex(r => k.includes(r))
      return i < 0 ? undefined : rest.splice(i, 2)[1]
    },
    out = (s: unknown) => console.log(typeof s === 'string' ? s : JSON.stringify(s))
  const repo = take('-R', '--repo') ?? '',
    title = take('--title'),
    text = take('--body-file') === '-' ? fs.readFileSync(0, 'utf8') : '',
    head = take('--head'),
    jq = take('--jq')
  take('--base')
  take('--limit')
  if (a === 'api') {
    if (rest.length) throw new Error(`gh api does not get ${rest}`)
    if (b === 'user') out(me)
    else {
      const r: any = answer('GET', b)
      out(
        jq
          ? jq
              .slice(1)
              .split('.')
              .reduce((v, k) => v?.[k], r)
          : r,
      )
    }
  } else if (a === 'issue' && b === 'create') out(add(repo, title!, text).html_url)
  else if (b === 'comment' || (a === 'issue' && b === 'close')) {
    const s = load(),
      said = take('--comment') ?? text,
      why = take('--reason'),
      i = s.issues.find(q => q.number === +rest[0].split('/').at(-1)!)!
    if (said) i.comments.push({ user: { login: me }, created_at: now(), body: said })
    if (b === 'close') Object.assign(i, { state: 'closed', state_reason: why })
    save(s)
  } else if (a === 'pr' && b === 'create') out(add(repo, title!, text, head).html_url)
  else if (a === 'pr' && b === 'list') {
    const by = take('--author'),
      fields = take('--json')!.split(',')
    out(
      list(take('--state') ?? 'open')
        .filter(i => i.pull_request && (!by || i.user.login === by) && (!head || i.pull_request.head.split(':').at(-1) === head))
        .map(i =>
          Object.fromEntries(
            Object.entries({
              number: i.number,
              title: i.title,
              url: i.html_url,
              author: i.user,
              headRefName: i.pull_request!.head.split(':').at(-1),
              isDraft: false,
              reviews: [],
              reviewDecision: '',
              statusCheckRollup: [],
              files: [{ path: 'world/nw/muenster/404_5757_c4/recipe.json' }],
            }).filter(([k]) => fields.includes(k)),
          ),
        ),
    )
  } else throw new Error(`the fake GitHub does not know gh ${a} ${b}`)
} else if (file)
  globalThis.fetch = (async (u: string, o: RequestInit = {}) => {
    try {
      return new Response(JSON.stringify(answer(o.method ?? 'GET', String(u), o.body ? JSON.parse(String(o.body)) : undefined)), {
        status: 200,
      })
    } catch (e) {
      return new Response(String(e), { status: 404 })
    }
  }) as typeof fetch
