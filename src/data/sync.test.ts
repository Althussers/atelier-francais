import { expect, it } from 'vitest'
import { sync, type SyncQueue, type Remote } from './cloud'
import { changeData, empty, merge, mergeBackup } from './records'
import { parseBackup, parseJournal } from './validate'
import type { ExerciseAttempt } from '../types'

function attempt(id: string): ExerciseAttempt {
  return {
    id,
    source: 'review',
    at: id === 'b' ? 2 : 1,
    correct: true,
    exercise: {
      id: 'dict',
      topic: 'words',
      skill: 'recall',
      prompt: '听写',
      audio: 'clé',
      answers: ['clé'],
      explanation: '名词',
    },
    answer: 'clé',
    listening: { rate: 1, repeats: 2 },
  }
}
const withAttempt = (id: string) => {
  const doc = empty()
  return changeData(doc, { ...doc.data, attempts: [attempt(id)] })
}

it('journal preserves independently changed settings, attempts and deletion tombstones', () => {
  const initial = empty()
  const before = changeData(initial, { ...initial.data, favorites: ['rule'] })
  const left = changeData(before, {
    ...before.data,
    favorites: [],
    settings: { ...before.data.settings, minutes: 25 },
    notes: [{ id: 'reading', body: 'Bonjour', title: '笔记', at: 1 }],
  })
  const right = changeData(before, {
    ...before.data,
    settings: { ...before.data.settings, newWords: 5 },
    attempts: [attempt('a')],
  })
  const a = merge(left, right)
  expect(a).toEqual(merge(right, left))
  expect(a.data).toMatchObject({
    favorites: [],
    settings: { minutes: 25, newWords: 5 },
    notes: [{ body: 'Bonjour' }],
    attempts: [{ id: 'a' }],
  })
  expect(merge(a, before)).toBe(a)
  expect(parseJournal(JSON.parse(JSON.stringify(a)))).toEqual(a)
})

it('offline devices converge even when a second writer wins the first compare-and-swap', async () => {
  let row: Awaited<ReturnType<Remote['load']>> = null
  let conflicts = 0
  const server: Remote = {
    async load() {
      return row
    },
    async save(next, base) {
      if (base !== row) {
        conflicts++
        return false
      }
      row = next
      return true
    },
  }
  const device = (id: string): SyncQueue => ({
    journal: withAttempt(id),
    dirty: true,
    generation: null,
    revision: 0,
  })
  const [one, two] = await Promise.all([sync(device('b'), server), sync(device('a'), server)])
  expect(conflicts).toBe(1)
  const after = await sync(one, server)
  expect(after.journal.data.attempts).toEqual([attempt('a'), attempt('b')])
  expect(after).toEqual(two)
  expect(after.dirty).toBe(false)
  expect(after.revision).toBe(2)

  await server.save({ revision: 3, document: empty(), generation: crypto.randomUUID() }, row)
  const deleted = await sync({ ...after, dirty: true }, server)
  expect(deleted.journal.data.attempts).toEqual([])
  expect(deleted.revision).toBe(3)
})

it('rejects malformed backups before applying changes, retains accented text and listening metadata', () => {
  const data = withAttempt('a').data
  const backup = { app: 'atelier-francais', version: 1, at: Date.now(), data }
  expect(parseBackup(backup)).toEqual(backup)
  for (const malformed of [
    { ...backup, version: 2 },
    { ...backup, data: { ...data, settings: { ...data.settings, minutes: -1 } } },
    { ...backup, data: { ...data, attempts: [attempt('a'), attempt('a')] } },
    { ...backup, data: { ...data, attempts: [{ ...attempt('a'), correct: 'false' }] } },
    { ...backup, data: { ...data, notes: [{ id: '__proto__', at: 1, title: '', body: '' }] } },
  ])
    expect(() => parseBackup(malformed)).toThrow()
})

it('account backup imports preserve attempts and distinct notes while honoring explicit edits', () => {
  const account = {
    ...withAttempt('a').data,
    notes: [
      { id: 'a', title: 'Note', body: 'avant', at: 1 },
      { id: 'b', title: 'Note', body: 'bonjour', at: 1 },
    ],
  }
  const imported = {
    ...withAttempt('b').data,
    notes: [{ id: 'a', title: 'Note', body: 'après', at: 2 }],
  }
  const merged = mergeBackup(account, imported)
  expect(merged.attempts.map((a) => a.id)).toEqual(['a', 'b'])
  expect(merged.notes.map((n) => n.body)).toEqual(['après', 'bonjour'])
})
