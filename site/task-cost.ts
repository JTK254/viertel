import type { Task } from '../tools/tasks.ts'

/** Approximate new input and output per task, excluding cache reads. */
export const tokenCost = { S: 250_000, M: 600_000, L: 1_000_000 }

export function taskBudget(tasks: readonly Pick<Task, 'size'>[]) {
  const counts = { S: 0, M: 0, L: 0 }
  let total = 0
  for (const { size } of tasks) {
    counts[size]++
    total += tokenCost[size]
  }
  return { counts, total }
}
