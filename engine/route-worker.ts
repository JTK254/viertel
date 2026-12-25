import { Router, type RequestRoute, type RouteResult } from './route.ts'
let network: Promise<Router> | undefined
async function load(url: string) {
  const r = await fetch(url)
  if (!r.ok || !r.body) throw new Error('Map unavailable')
  const data = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  return new Router(data)
}
self.onmessage = async ({ data }: MessageEvent<RequestRoute>) => {
  const { id, url, from, to, car } = data
  try {
    const router = await (network ??= load(url))
    self.postMessage({ id, route: router.route(from, to, car) } satisfies RouteResult)
  } catch {
    network = undefined
    self.postMessage({ id, route: null, unavailable: true } satisfies RouteResult)
  }
}
