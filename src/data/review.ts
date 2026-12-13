import type { ExerciseAttempt, ReviewItem, Skill } from '../types'

export const masteryLabels = [
  '尚未接触',
  '初步理解',
  '能够识别',
  '能够回忆',
  '能够主动输出',
  '能够跨情景迁移',
  '长期稳定掌握',
]
export const intervalsDays = [0, 1, 3, 7, 14, 30, 60, 120]
const DAY = 86400000
const skills: Skill[] = ['recognize', 'recall', 'produce', 'transfer']

function schedule(history: ExerciseAttempt[]): ReviewItem {
  const pending = new Map<string, ExerciseAttempt>()
  const evidence = new Set<Skill>()
  let due = 0,
    stage = 0,
    delayedOutput = false
  for (const a of history) {
    if (!a.correct) {
      pending.set(a.exercise.id, a)
      stage = 0
      due = a.at
      evidence.clear()
      delayedOutput = false
      continue
    }
    pending.delete(a.exercise.id)
    evidence.add(a.exercise.skill)
    if (a.exercise.skill === 'produce' && !a.exercise.options) evidence.add('recall')
    if (evidence.has('recall')) evidence.add('recognize')
    // Neither early cramming nor a different question can postpone a missed item.
    if (!pending.size && a.at >= due) {
      stage = Math.min(stage + 1, intervalsDays.length - 1)
      due = a.at + intervalsDays[stage] * DAY
    }
    if (stage >= 6 && !a.exercise.options && ['produce', 'transfer'].includes(a.exercise.skill))
      delayedOutput = true
  }
  let mastery = 1
  if (stage >= 2) {
    for (const skill of skills) {
      if (!evidence.has(skill)) break
      mastery++
    }
    if (delayedOutput && mastery === 5) mastery = 6
  }
  const last = pending.values().next().value ?? history[history.length - 1]
  return { topic: last.exercise.topic, due, stage, last, mastery }
}

export function reviewItems(attempts: ExerciseAttempt[]): ReviewItem[] {
  const groups = new Map<string, ExerciseAttempt[]>()
  for (const a of [...attempts].sort((a, b) => a.at - b.at)) {
    const topic = a.exercise.topic
    if (!groups.has(topic)) groups.set(topic, [])
    groups.get(topic)!.push(a)
  }
  return Array.from(groups.values(), schedule).sort((a, b) => a.due - b.due)
}
