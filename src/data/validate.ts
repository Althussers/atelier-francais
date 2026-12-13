import { z } from 'zod'
import type { State } from '../types'
import type { Journal } from './records'

const str = z.string()
const id = str.min(1).refine((v) => !['__proto__', 'constructor', 'prototype'].includes(v))
const at = z.int().min(0).max(8640000000000000)
const exercise = z.object({
  id,
  topic: id,
  skill: z.enum(['recognize', 'recall', 'produce', 'transfer']),
  prompt: str,
  options: z.array(str).optional(),
  answers: z.array(str).min(1),
  explanation: str,
  audio: str.optional(),
  context: str.optional(),
})
const attempt = z.object({
  listening: z
    .object({ rate: z.number().positive(), repeats: z.int().positive(), issue: str.optional() })
    .optional(),
  id,
  at,
  exercise,
  answer: str,
  correct: z.boolean(),
  source: z.enum(['lesson', 'practice', 'homework', 'review', 'exam']),
  lessonId: str.optional(),
})
const word = z.object({
  id,
  fr: str.min(1),
  ipa: str,
  pos: str,
  zh: str.min(1),
  phrase: str,
  form: str,
  example: str,
  translation: str,
  level: z.enum(['A0', 'A1', 'A2', 'B1', 'B2']),
  theme: str,
  lesson: str,
  related: str,
})
function list<T extends z.ZodType<{ id: string }>>(schema: T) {
  return z.array(schema).refine((rows) => new Set(rows.map((r) => r.id)).size === rows.length)
}

const stateSchema: z.ZodType<State> = z.object({
  settings: z.object({
    minutes: z.int().min(1).max(1440),
    newWords: z.int().min(0).max(10000),
    reviewLimit: z.int().min(0).max(10000),
    theme: z.enum(['light', 'dark', 'auto']),
    voice: str,
    intensity: z.enum(['轻松', '标准', '强化']),
  }),
  attempts: list(attempt),
  assignments: list(
    z.object({
      id,
      lessonId: str,
      title: str,
      created: at,
      due: at,
      exercises: z.array(exercise).min(1),
    }),
  ),
  submissions: list(z.object({ id, assignmentId: id, at, attempts: z.array(attempt) })),
  completed: z.record(id, at),
  progress: z.record(id, z.int().nonnegative()),
  favorites: z.array(id),
  notes: list(z.object({ id, title: str, body: str, at })),
  sessions: list(z.object({ id, at, seconds: z.number().nonnegative(), page: str })),
  drafts: z.record(id, str),
  customWords: list(word),
  lastLesson: str,
})
const journalSchema: z.ZodType<Journal> = z.object({
  v: z.literal(1),
  data: stateSchema,
  clocks: z.record(
    z
      .string()
      .regex(
        /^(lastLesson|(attempts|assignments|submissions|notes|sessions|customWords|completed|progress|drafts|settings|favorites)\/.+)$/,
      ),
    z.string().regex(/^0\d{14}-[\da-f-]{36}$/),
  ),
})
export const parseJournal = (raw: unknown) => journalSchema.parse(raw)
const backupSchema = z.object({
  app: z.literal('atelier-francais'),
  version: z.literal(1),
  at,
  data: stateSchema,
  recordings: z.unknown().optional(),
})
export const parseBackup = (raw: unknown) => backupSchema.parse(raw)
