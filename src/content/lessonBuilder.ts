import type { Exercise, KnowledgePoint, Lesson } from '../types'

type Item = Omit<Exercise, 'id' | 'topic'> & { point: 1 | 2 }
interface LessonSource extends Omit<
  Lesson,
  'level' | 'points' | 'practice' | 'homework' | 'words'
> {
  id: `a0-${string}` | `a1-${string}`
  points: [Omit<KnowledgePoint, 'id'>, Omit<KnowledgePoint, 'id'>]
  words: string
  practice: Item[]
  homework: Item[]
}

/** Content v1. Question numbers within a set and point numbers are immutable.
 * For new versions append, or migrate ids explicitly. Attempts retain a full snapshot. */
export function lesson({ points, words, practice, homework, ...meta }: LessonSource): Lesson {
  const topic = (n: number) => meta.id + '-k' + n
  const exercise =
    (set: 'p' | 'h') =>
    ({ point, ...item }: Item, index: number): Exercise => ({
      ...item,
      id: meta.id + '-' + set + (index + 1),
      topic: topic(point),
    })
  return {
    ...meta,
    level: meta.id.startsWith('a0') ? 'A0' : 'A1',
    points: points.map((p, i) => ({ ...p, id: topic(i + 1) })),
    words: words.split(' '),
    practice: practice.map(exercise('p')),
    homework: homework.map(exercise('h')),
  }
}
export function choice(
  point: 1 | 2,
  prompt: string,
  options: string[],
  correct: string,
  explanation: string,
  stimulus?: { audio: string } | { context: string },
): Item {
  return {
    point,
    prompt,
    skill: 'recognize',
    options,
    answers: [correct],
    explanation,
    ...stimulus,
  }
}
export function write(
  point: 1 | 2,
  prompt: string,
  answer: string | string[],
  explanation: string,
  skill: 'recognize' | 'recall' | 'produce' | 'transfer' = 'recall',
  stimulus?: { audio: string } | { context: string },
): Item {
  return {
    point,
    prompt,
    answers: Array.isArray(answer) ? answer : [answer],
    explanation,
    skill,
    ...stimulus,
  }
}
