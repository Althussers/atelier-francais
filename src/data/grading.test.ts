import { it, expect } from 'vitest'
import { lessons } from '../content/lessons'
import {
  grade,
  makeAttempt,
  completeLesson,
  results,
  submitPaper,
  draftKey,
  errorKind,
} from './grading'
import { initial } from './records'

const first = lessons[0]
it('French punctuation is flexible, but accents and option identities are meaningful', () => {
  const q = { ...first.homework[2], answers: ["L'été arrive.", 'En été.'] }
  expect(grade(q, ' L’ éTÉ   arrive !')).toBe(true)
  expect(grade(q, 'en été')).toBe(true)
  const miss = makeAttempt(q, "L'ete arrive", 'practice')
  expect(miss.correct).toBe(false)
  expect(errorKind(miss)).toBe('重音或变音符号')
  expect(grade({ ...q, options: ['en été', 'En été.'] }, 'en été')).toBe(false)
})
it('course completion creates a single paper, independently from assessment and mastery', () => {
  const clean = initial()
  expect(results(clean, 'unknown').done).toBe(false)
  const weak = makeAttempt(lessons[1].practice[0], '?', 'lesson')
  const once = completeLesson({ ...clean, attempts: [weak] }, first)
  expect(completeLesson(once, first).assignments).toHaveLength(1)
  expect(once.assignments[0].exercises.at(-1)?.id).toEqual(weak.exercise.id)
  expect(results(once, first.id).done).toBe(false)
  expect(submitPaper(once, once.assignments[0], 0)).toBe(once)
})
it('exam deadline preserves answers, counts omissions once and freezes the grade', () => {
  const q = first.practice[0]
  const t = {
    id: 'exam-1',
    title: 'test',
    lessonId: first.id,
    created: 10,
    due: 200,
    exercises: first.practice,
  }
  const s = { ...initial(), assignments: [t], drafts: { [draftKey(t.id, q.id)]: q.answers[0] } }
  const result = submitPaper(s, t, 0, 300)
  expect(result.attempts.filter((a) => a.correct)).toHaveLength(1)
  expect(result.submissions[0].at).toBe(200)
  expect(result.drafts).toEqual({})
  expect(submitPaper(result, t, 1)).toBe(result)
})
