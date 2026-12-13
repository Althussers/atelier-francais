import { it, expect } from 'vitest'
import { reviewItems } from './review'
import type { ExerciseAttempt, Skill } from '../types'

const day = 86400000
const attempt = (
  offset: number,
  correct = true,
  skill: Skill = 'recognize',
  id = 'a',
): ExerciseAttempt => ({
  id: crypto.randomUUID(),
  at: offset * day,
  correct,
  answer: correct ? 'oui' : 'non',
  source: 'review',
  exercise: { id, topic: 'topic', skill, prompt: '?', answers: ['oui'], explanation: '' },
})
it('no invented reviews, no credit for one success or a cram session', () => {
  expect(reviewItems([])).toEqual([])
  expect(reviewItems([attempt(0), attempt(0.3), attempt(0.4)])[0]).toMatchObject({
    due: day,
    stage: 1,
    mastery: 1,
  })
})
it('a different question cannot dismiss a mistake and a correction restarts spacing', () => {
  const wrong = attempt(0, false)
  const history = [wrong, attempt(1, true, 'recall', 'b')]
  expect(reviewItems(history)[0]).toMatchObject({ last: wrong, due: 0, stage: 0 })
  expect(reviewItems([...history, attempt(2)])[0]).toMatchObject({ due: 3 * day, mastery: 1 })
})
it('stability requires independent evidence over 55 days; a miss resets', () => {
  const history = [
    attempt(0),
    attempt(1, true, 'recall'),
    attempt(4, true, 'produce'),
    attempt(11, true, 'transfer'),
    attempt(25),
    attempt(55, true, 'transfer'),
  ]
  expect(history.map((_, i) => reviewItems(history.slice(0, i + 1).reverse())[0].mastery)).toEqual([
    1, 3, 4, 5, 5, 6,
  ])
  expect(reviewItems([attempt(0, true, 'recall'), attempt(1, true, 'recall')])[0].mastery).toBe(3)
  expect(reviewItems([...history.slice(0, -1), attempt(55)])[0].mastery).toBe(5)
  expect(reviewItems(history.map((a) => attempt(a.at / day)))[0].mastery).toBe(2)
  expect(reviewItems([...history, attempt(56, false)])[0]).toMatchObject({
    stage: 0,
    due: 56 * day,
    mastery: 1,
  })
})
