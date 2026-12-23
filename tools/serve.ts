// Finds the game server of this folder, or starts one. Several copies of the project can work on one computer, each with an agent in it:
// so a server is asked which folder it serves before its pictures are believed, and every copy gets a port of its own.
import { spawn } from 'node:child_process'
import net from 'node:net'
import path from 'node:path'
import { ROOT } from './world.ts'

const FIRST = 5317,
  PORTS = Array.from({ length: 24 }, (_, i) => FIRST + i)
const mine = async (port: number) => {
  try {
    const r = await fetch(`http://localhost:${port}/__folder`, { signal: AbortSignal.timeout(2000) })
    return r.ok && (await r.text()) === ROOT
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

export async function gameServer(): Promise<{ url: string; stop: () => void }> {
  const at = (port: number) => `http://localhost:${port}`
  for (const p of PORTS) if (await mine(p)) return { url: at(p), stop: () => {} }
  for (const p of PORTS) {
    if (!(await free(p))) continue
    const s = spawn(process.execPath, [path.join(ROOT, 'node_modules/vite/bin/vite.js'), '--port', String(p), '--strictPort'], {
      cwd: ROOT,
      stdio: 'ignore',
    })
    let gone = false
    s.on('exit', () => {
      gone = true
    })
    for (let i = 0; i < 100 && !gone; i++) {
      if (await mine(p))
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
