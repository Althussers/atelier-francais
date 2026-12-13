import { build } from 'esbuild'
// Collect the French text for offline synthesis. Nothing in an individual's
// notes, recordings or imported texts enters this list.
import { existsSync } from 'node:fs'
const corpus = new Set([
  'Bonjour !',
  'Petit à petit, l’oiseau fait son nid.',
  'Après la pluie, le beau temps.',
  'Il n’est jamais trop tard pour bien faire.',
  'Qui cherche trouve.',
  'Vouloir, c’est pouvoir.',
  'La nuit porte conseil.',
  'L’union fait la force.',
  ...'abcdefghijklmnopqrstuvwxyz',
])
const add = (text) => {
  if (text?.trim()) corpus.add(text.trim())
}
async function load(name) {
  const file = new URL('../src/content/' + name + '.ts', import.meta.url)
  if ((process.env.PARTIAL && !process.env.PARTIAL.split(',').includes(name)) || !existsSync(file))
    return {}
  const result = await build({
    entryPoints: [decodeURI(file.pathname)],
    platform: 'node',
    bundle: true,
    format: 'esm',
    write: false,
  })
  return import(
    'data:text/javascript;base64,' + Buffer.from(result.outputFiles[0].contents).toString('base64')
  )
}
const { vocab = [] } = await load('vocab')
for (const word of vocab) [word.fr, word.phrase, word.example].forEach(add)
const { lessons = [] } = await load('lessons')
for (const lesson of lessons) {
  add(lesson.fr)
  add(lesson.model)
  lesson.words.forEach(add)
  for (const { examples } of lesson.points) examples.forEach(([fr]) => add(fr))
  for (const { audio } of [...lesson.practice, ...lesson.homework]) add(audio)
  lesson.dialogue.forEach(([fr]) => add(fr))
  add(lesson.dialogue.map(([fr]) => fr).join(' '))
}
const { verbAudio = [] } = await load('verbs')
verbAudio.forEach(add)
const { readings = [] } = await load('../pages/ClassTexts')
for (const { lines, terms = [], fr } of readings) {
  add(fr)
  add(lines.map(([fr]) => fr).join(' '))
  ;[...lines, ...terms].forEach(([fr]) => add(fr))
}
for (const { lines } of readings)
  for (const [fr] of lines) {
    for (const token of fr.match(/[\p{L}\p{M}]+(?:-[\p{L}\p{M}]+)*/gu) || [])
      if (token.length > 1) add(token)
  }
console.log(JSON.stringify([...corpus]))
