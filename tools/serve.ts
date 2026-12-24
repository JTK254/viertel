// Finds the game server of this folder, or starts one. Several copies of the project can work on one computer, each with an agent in it:
// so a server is asked which folder it serves before its pictures are believed, and every copy gets a port of its own.
import { spawn } from 'node:child_process'
import net from 'node:net'
import path from 'node:path'
import { ROOT } from './world.ts'

const FIRST = 5317,
  PORTS = Array.from({ length: 24 }, (_, i) => FIRST + i)
const serves = async (port: number, root: string) => {
  try {
    const r = await fetch(`http://localhost:${port}/__folder`, { signal: AbortSignal.timeout(2000) })
    return r.ok && (await r.text()) === root
  } catch {
    return false
  }
}
const free = (port: number) =>
  new Promise<boolean>(ok => {
    const s = net
      .createServer()
      .once('error', () => ok(false))
      .once('listening', () => s.close(() => ok(true)))
    s.listen(port, 'localhost')
  })

export type Server = { url: string; stop: () => void }
const at = (port: number) => `http://localhost:${port}`
/** Starts a server for a folder on the first free port. */
async function start(root: string, input: 'pipe' | 'ignore', program: (port: number) => string[]): Promise<Server> {
  for (const p of PORTS) {
    if (!(await free(p))) continue
    const s = spawn(process.execPath, program(p), { cwd: root, stdio: [input, 'ignore', 'ignore'] })
    let gone = false
    s.on('exit', () => {
      gone = true
    })
    for (let i = 0; i < 100 && !gone; i++) {
      if (await serves(p, root))
        return {
          url: at(p),
          stop: () => {
            s.kill()
          },
        }
      await new Promise(r => setTimeout(r, 200))
    }
    s.kill() // somebody else was faster on this port, or it does not start: try the next one
  }
  throw new Error('The game server does not start. "npm run dev" shows why; has "npm ci --ignore-scripts" been run?')
}
export async function gameServer(): Promise<Server> {
  for (const p of PORTS) if (await serves(p, ROOT)) return { url: at(p), stop: () => {} }
  return start(ROOT, 'ignore', p => [path.join(ROOT, 'node_modules/vite/bin/vite.js'), '--port', String(p), '--strictPort'])
}
/** A server for another state of the project that shares its packages with this folder. Always a new one, because nobody tells a running server
 *  when git changes the files there; and with a store of its own for the packages it has prepared, or both would tidy away each other's. */
export const serverOf = (root: string): Promise<Server> =>
  start(path.resolve(root), 'pipe', p => [import.meta.filename, '--for', root, String(p)])
if (import.meta.filename === process.argv[1] && process.argv[2] === '--for') {
  const [root, port] = process.argv.slice(3),
    { createServer } = await import('vite')
  // It ends when it is stopped, and also when the program that wanted it is gone and nobody holds the other end of its input any more.
  process.stdin.on('end', () => process.exit()).resume()
  await (await createServer({ root, cacheDir: '.vite', logLevel: 'silent', server: { port: +port, strictPort: true } })).listen()
}
