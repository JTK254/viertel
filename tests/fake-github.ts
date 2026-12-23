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
  /** The list shows a new or a closed issue only after this many looks at it. */ unseen?: number
  stale?: number
  locked?: boolean
  labels: { name: string }[]
  comments: { user: { login: string }; created_at: string; body: string }[]
  events?: { event: string; created_at: string; rename?: { from: string; to: string } }[]
  /** Of a pull request: where it comes from, and what "gh pr list" says about it. */ pull_request?: { head: string } & Record<
    string,
    unknown
  >
}
const file = process.env.FAKE_GITHUB,
  me = process.env.FAKE_USER ?? 'someone',
  /** The real list of issues runs a moment behind. This says how often one has to look at it until it shows what has just changed. */
  LAG = +(process.env.FAKE_LAG ?? 0)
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
      unseen: LAG,
      ...(head ? { pull_request: { head } } : {}),
    }
  s.issues.push(i)
  save(s)
  return i
}
const list = (state = 'open') => load().issues.filter(i => i.state === state)
/** The same as someone sees who looks at the list right after a change. */
function listLate(state = 'open') {
  const s = load(),
    l = s.issues.filter(i => {
      if (i.unseen) return void i.unseen--
      return (i.stale ? (i.stale--, 'open') : i.state) === state
    })
  save(s)
  return l
}

const asGh = path.resolve(process.argv[1] ?? '') === import.meta.filename
/** What api.github.com answers. */
function answer(method: string, address: string, body?: any): unknown {
  const u = new URL(address, 'https://api.github.com/'),
    p = u.pathname.replace(/^\/repos\/[^/]+\/[^/]+\//, ''),
    page = +(u.searchParams.get('page') ?? 1),
    per = +(u.searchParams.get('per_page') ?? 30),
    cut = <T>(l: T[]) => l.slice((page - 1) * per, page * per)
  if (method === 'GET' && p === 'issues') {
    const state = u.searchParams.get('state') ?? 'open',
      label = u.searchParams.get('labels')
    return cut(
      (asGh && state === 'open' ? listLate : list)(state)
        .filter(i => !label || i.labels.some(l => l.name === label))
        .map(i => ({
          ...i,
          comments: i.comments.length,
          updated_at: [i, ...i.comments, ...(i.events ?? [])]
            .map(q => q.created_at)
            .sort()
            .at(-1),
        })),
    )
  }
  if (method === 'GET' && p === 'pulls')
    return cut(
      list(u.searchParams.get('state') ?? 'open')
        .filter(i => i.pull_request)
        .map(i => ({ number: i.number, user: i.user, head: { ref: i.pull_request!.head.split(':').at(-1) } })),
    )
  if (method === 'GET' && /^\/repos\/[^/]+\/[^/]+$/.test(u.pathname)) return { permissions: { push: process.env.FAKE_PUSH !== 'no' } }
  const m = /^issues\/(\d+)(\/comments|\/labels|\/events)?$/.exec(p),
    s = load(),
    i = m && s.issues.find(q => q.number === +m[1])
  if (!i) throw new Error(`the fake GitHub does not know ${method} ${address}`)
  if (method === 'GET' && m[2] === '/comments') return cut(i.comments)
  if (method === 'GET' && m[2] === '/events') return cut(i.events ?? [])
  if (method === 'POST' && m[2] === '/comments' && i.locked) throw new Error('Unable to create comment because issue is locked.')
  if (method === 'POST' && m[2] === '/comments')
    i.comments.push({ user: { login: 'github-actions[bot]' }, created_at: now(), body: body.body })
  else if (method === 'POST' && m[2] === '/labels') i.labels.push(...body.labels.map((name: string) => ({ name })))
  else if (method === 'PATCH' && !m[2]) Object.assign(i, body, body.state === 'closed' ? { stale: LAG } : {})
  else throw new Error(`the fake GitHub does not know ${method} ${address}`)
  save(s)
  return i
}

if (asGh) {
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
    const method = take('--method') ?? 'GET',
      fields: Record<string, string> = {}
    for (let f = take('-f'); f; f = take('-f')) fields[f.slice(0, f.indexOf('='))] = f.slice(f.indexOf('=') + 1)
    if (rest.length) throw new Error(`gh api does not get ${rest}`)
    if (b === 'user') out(jq ? me : { login: me, id: 7 })
    else {
      const r: any = answer(method, b, fields)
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
  else if (b === 'comment') {
    const s = load()
    s.issues.find(q => q.number === +rest[0].split('/').at(-1)!)!.comments.push({ user: { login: me }, created_at: now(), body: text })
    save(s)
  } else if (a === 'pr' && b === 'create') {
    if (list('open').some(i => i.pull_request?.head === head)) throw new Error(`a pull request for branch "${head}" already exists`)
    out(add(repo, title!, text, head).html_url)
  } else if (a === 'pr' && b === 'list') {
    const by = take('--author'),
      fields = take('--json')!.split(',')
    out(
      // with an author, gh asks GitHub's search, and that runs behind as well
      (by ? listLate : list)(take('--state') ?? 'open')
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
              headRefOid: 'abc',
              mergeable: 'MERGEABLE',
              ...i.pull_request,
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
