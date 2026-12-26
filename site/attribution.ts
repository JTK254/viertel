import type { Recipe } from '../kit/types.ts'

type Credits = Pick<Recipe, 'by' | 'agents' | 'polished'>

export function modelLabel(models: string[] = []) {
  return [...new Set(models)].join(', ') || 'Model unrecorded'
}

// Recipe models belong to the build as a whole. Only polishing passes explicitly
// pair one person with one model. Never zip the two independent lists.
export function modelsFor(block: Credits, name: string) {
  const same = (login: string) => login.toLowerCase() === name.toLowerCase()
  const built = block.by?.some(same) ? (block.agents ?? []) : []
  const passes = block.polished?.filter(p => same(p.by)).map(p => p.agent) ?? []
  return [...new Set([...built, ...passes])]
}

export function recentCredit(block: Credits, pr?: number, author?: string) {
  const pass = block.polished?.find(p => p.pr === pr)
  if (pass) return { name: '@' + pass.by, model: pass.agent }
  const builder = block.by?.find(user => user.toLowerCase() === author?.toLowerCase())
  const names = builder ? [builder] : block.by
  return { name: names?.map(u => '@' + u).join(', ') || 'Community build', model: modelLabel(block.agents) }
}
