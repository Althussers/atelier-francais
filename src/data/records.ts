import type { State } from '../types'

export function initial(): State {
  return {
    settings: {
      minutes: 60,
      newWords: 10,
      reviewLimit: 20,
      theme: 'light',
      voice: '',
      intensity: '标准',
    },
    attempts: [],
    assignments: [],
    submissions: [],
    completed: {},
    progress: {},
    favorites: [],
    notes: [],
    sessions: [],
    drafts: {},
    customWords: [],
    lastLesson: '',
  }
}

/** Independent clocks per entity (including tombstones), never one clock for the entire collection. */
export interface Journal {
  v: 1
  data: State
  clocks: Record<string, string>
}
export const empty = (): Journal => ({ v: 1, data: initial(), clocks: {} })

type KeyedList = 'attempts' | 'assignments' | 'submissions' | 'notes' | 'sessions' | 'customWords'
type Fields = 'completed' | 'progress' | 'drafts' | 'settings'
const listNames: KeyedList[] = [
  'attempts',
  'assignments',
  'submissions',
  'notes',
  'sessions',
  'customWords',
]
const fieldNames: Fields[] = ['completed', 'progress', 'drafts', 'settings']

function entries(s: State): Map<string, unknown> {
  const map = new Map<string, unknown>([['lastLesson', s.lastLesson]])
  for (const key of listNames) for (const value of s[key]) map.set(key + '/' + value.id, value)
  for (const key of fieldNames)
    for (const [id, value] of Object.entries(s[key])) map.set(key + '/' + id, value)
  for (const id of s.favorites) map.set('favorites/' + id, id)
  return map
}

export function changeData(before: Journal, after: State): Journal {
  if (before.data === after) return before
  const old = entries(before.data),
    next = entries(after)
  const clocks = { ...before.clocks }
  // Wall time with a logical increment to handle equal milliseconds and clock rollback.
  let tick = Date.now()
  for (const clock of Object.values(clocks)) tick = Math.max(tick, Number(clock.slice(0, 15)) + 1)
  const stamp = String(tick).padStart(15, '0') + '-' + crypto.randomUUID()
  for (const key of new Set([...old.keys(), ...next.keys()])) {
    const a = old.get(key),
      b = next.get(key)
    if (a !== b && JSON.stringify(a) !== JSON.stringify(b)) clocks[key] = stamp
  }
  return { v: 1, data: after, clocks }
}

export function merge(local: Journal, remote: Journal): Journal {
  const clocks = { ...local.clocks }
  const incoming = entries(remote.data),
    merged = entries(local.data)
  let changed = false
  for (const [key, stamp] of Object.entries(remote.clocks)) {
    if (stamp <= (clocks[key] ?? '')) continue
    changed = true
    clocks[key] = stamp
    if (incoming.has(key)) merged.set(key, incoming.get(key))
    else merged.delete(key)
  }
  if (!changed) return local

  const data = initial()
  data.lastLesson = merged.get('lastLesson') as string
  for (const [path, value] of merged) {
    const sep = path.indexOf('/')
    if (sep === -1) continue
    const key = path.slice(0, sep) as KeyedList | Fields | 'favorites'
    const id = path.slice(sep + 1)
    if (Array.isArray(data[key])) (data[key] as unknown[]).push(value)
    else (data[key] as Record<string, unknown>)[id] = value
  }
  data.attempts.sort((a, b) => a.at - b.at)
  data.sessions.sort((a, b) => a.at - b.at)
  data.submissions.sort((a, b) => a.at - b.at)
  return { v: 1, data, clocks }
}

// Explicit backup import is different from background synchronization. Preserve the
// account's history but let the chosen backup supply any overlapping editable values.
export function mergeBackup(account: State, backup: State): State {
  function union<T extends { id: string }>(a: T[], b: T[]) {
    return [...new Map([...a, ...b].map((row) => [row.id, row])).values()]
  }
  return {
    ...backup,
    attempts: union(backup.attempts, account.attempts).sort((a, b) => a.at - b.at),
    sessions: union(backup.sessions, account.sessions).sort((a, b) => a.at - b.at),
    assignments: union(backup.assignments, account.assignments),
    submissions: union(backup.submissions, account.submissions).sort((a, b) => a.at - b.at),
    notes: union(account.notes, backup.notes),
    favorites: [...new Set([...account.favorites, ...backup.favorites])],
    customWords: union(account.customWords, backup.customWords),
    drafts: { ...account.drafts, ...backup.drafts },
    completed: { ...backup.completed, ...account.completed },
    progress: { ...account.progress, ...backup.progress },
    lastLesson: backup.lastLesson || account.lastLesson,
  }
}
