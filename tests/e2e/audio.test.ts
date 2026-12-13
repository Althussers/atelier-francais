import { statSync } from 'node:fs'
import { expect, it } from 'vitest'
import audioIndex from '../../src/components/audioIndex.json'
import { vocab } from '../../src/content/vocab'
import { lessons } from '../../src/content/lessons'

it('本地语音包的偏移量不超界，听力题、生词和课文都有录音索引', () => {
  const sizes = new Map<string, number>()
  for (const [phrase, clip] of Object.entries(audioIndex)) {
    const [file, start, end] = clip as [string, number, number]
    if (!sizes.has(file)) sizes.set(file, statSync('public/audio/' + file).size)
    expect(start >= 0 && start < end && end <= sizes.get(file)!, phrase).toBe(true)
  }
  const phrases = [
    ...vocab.flatMap((v) => [v.fr, v.example]),
    ...lessons.flatMap((l) =>
      [...l.practice, ...l.homework].flatMap((q) => (q.audio ? [q.audio] : [])),
    ),
    ...lessons.flatMap((l) => l.dialogue.map(([fr]) => fr)),
  ]
  const missing = phrases.filter((fr) => {
    const key = fr.trim().toLowerCase().normalize('NFC').replaceAll('’', "'").replace(/\s+/g, ' ')
    return !Object.hasOwn(audioIndex, key)
  })
  expect(missing).toEqual([])
})
