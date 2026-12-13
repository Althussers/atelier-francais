import type { Assignment, Exercise, ExerciseAttempt, Lesson, Source, State } from '../types'
import { reviewItems } from './review'

/** Preserve French diacritics, apostrophes and lexical hyphens. */
export const normalize = (s: string) =>
  s
    .normalize('NFC')
    .toLocaleLowerCase('fr')
    .replace(/[‘’ʼ]/g, "'")
    .replace(/[‐‑]/g, '-')
    .replace(/\s*'\s*/g, "'")
    .trim()
    .replace(/[.!?。！？…]+$/u, '')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\s*([,;:])\s*/g, '$1')
export function grade(q: Exercise, answer: string) {
  if (!answer.trim()) return false
  const clean = (s: string) =>
    q.id.startsWith('ear-')
      ? normalize(s)
          .replace(/[.,;:!?…。！？]+/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
      : normalize(s)
  return q.answers.some((a) => (q.options ? a === answer : clean(a) === clean(answer)))
}
export function makeAttempt(
  exercise: Exercise,
  answer: string,
  source: Source,
  lessonId?: string,
): ExerciseAttempt {
  return {
    id: crypto.randomUUID(),
    at: Date.now(),
    exercise,
    answer,
    correct: grade(exercise, answer),
    source,
    lessonId,
  }
}
export function errorKind(a: ExerciseAttempt) {
  if (a.correct) return '正确'
  const answer = normalize(a.answer),
    expected = normalize(a.exercise.answers[0])
  if (!answer) return '未作答'
  const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '')
  if (plain(answer) === plain(expected)) return '重音或变音符号'
  if (a.exercise.audio) return '听辨或听写'
  if (
    /^(un|une|le|la|les|des|du|de)\s/.test(expected) &&
    answer.split(' ')[0] !== expected.split(' ')[0]
  )
    return '冠词或性数'
  if (/变位|动词/.test(a.exercise.prompt) || a.exercise.topic.startsWith('verb')) return '动词变位'
  return a.exercise.options ? '理解与辨析' : '拼写与表达'
}
export function completeLesson(s: State, l: Lesson): State {
  const created = Date.now(),
    due = new Date(created)
  due.setHours(23, 59, 59, 999)
  const count = { 轻松: 0, 标准: 1, 强化: 3 }[s.settings.intensity]
  const weak = reviewItems(s.attempts)
    .filter((i) => !i.last.correct && !l.homework.some((q) => q.id === i.last.exercise.id))
    .slice(0, count)
  const task: Assignment = {
    id: l.id,
    title: l.title,
    lessonId: l.id,
    created,
    due: due.getTime(),
    exercises: [...l.homework, ...weak.map((i) => i.last.exercise)],
  }
  return {
    ...s,
    lastLesson: l.id,
    completed: { ...s.completed, [l.id]: s.completed[l.id] || created },
    assignments: s.assignments.some((a) => a.id === l.id)
      ? s.assignments
      : [...s.assignments, task],
  }
}
export function results(s: State, id: string) {
  const submissions = s.submissions.filter((r) => r.assignmentId === id).sort((a, b) => a.at - b.at)
  const byId = new Map<string, ExerciseAttempt>()
  for (const r of submissions) for (const a of r.attempts) byId.set(a.exercise.id, a)
  const exercises = s.assignments.find((a) => a.id === id)?.exercises ?? []
  return {
    submissions,
    byId,
    done: exercises.length > 0 && exercises.every((q) => byId.get(q.id)?.correct),
  }
}

export const draftKey = (assignmentId: string, questionId: string) =>
  'answer/' + assignmentId + '/' + questionId

/** Freeze a paper and its answer snapshots together. Any unanswered items on timeout
 * count as omissions. The exam clock keeps running while a different view is open. */
export function submitPaper(
  s: State,
  t: Assignment,
  expectedCount: number,
  at = Date.now(),
): State {
  const exam = t.id.startsWith('exam-')
  const { submissions, byId } = results(s, t.id)
  if (submissions.length !== expectedCount || (exam && expectedCount > 0)) return s
  const drafts = { ...s.drafts }
  const questions = t.exercises.filter((q) => !byId.get(q.id)?.correct)
  if (!questions.length) return s
  const time = exam ? Math.min(t.due, at) : at
  const attempts = questions.map((q) => {
    const key = draftKey(t.id, q.id)
    const answer = drafts[key] || ''
    delete drafts[key]
    const attempt = makeAttempt(q, answer, exam ? 'exam' : 'homework', t.lessonId)
    return { ...attempt, at: time, ...(exam ? { id: t.id + '/' + q.id } : {}) }
  })
  if ((!exam || at < t.due) && attempts.some((a) => !a.answer.trim())) return s
  const submission = {
    id: exam ? t.id : crypto.randomUUID(),
    at: time,
    assignmentId: t.id,
    attempts,
  }
  return {
    ...s,
    drafts,
    attempts: [...s.attempts, ...attempts],
    submissions: [...s.submissions, submission],
  }
}
