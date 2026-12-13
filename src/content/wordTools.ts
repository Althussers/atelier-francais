import Papa from 'papaparse'
import type { Exercise, Vocabulary } from '../types'

export const fields = {
  fr: '法语词条',
  zh: '中文释义',
  pos: '词性与性别',
  ipa: 'IPA（不含斜杠）',
  phrase: '搭配',
  form: '变化',
  example: '例句',
  translation: '译文',
  theme: '主题',
  related: '相关词',
  level: '等级',
  lesson: '课程编号',
}
export const levels = ['A0', 'A1', 'A2', 'B1', 'B2']
export const blank: Vocabulary = {
  id: '',
  fr: '',
  zh: '',
  ipa: '',
  pos: '',
  phrase: '',
  form: '',
  example: '',
  translation: '',
  related: '',
  theme: '自建词库',
  lesson: '',
  level: 'A1',
}

export function asCsv(data: Vocabulary[]) {
  return '\uFEFF' + Papa.unparse(data, { columns: Object.keys(blank), escapeFormulae: true })
}

export const fold = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLocaleLowerCase('fr')
    .replaceAll('œ', 'oe')
    .replaceAll('’', "'")
const keyOf = (fr: string) =>
  fr.normalize('NFC').trim().toLocaleLowerCase('fr').replaceAll('’', "'")

// Never hydrate unvalidated values from a user file. Same headword defaults to the existing entry.
// Explicit IDs preserve the association with attempts after an edit or round trip.
export function parseWords(data: string, format: 'csv' | 'json', current: Vocabulary[]) {
  const csv =
    format === 'csv'
      ? Papa.parse(data, {
          header: true,
          skipEmptyLines: 'greedy',
          transformHeader: (k) => k.trim(),
        })
      : null
  if (csv?.errors.length) throw Error('CSV 格式错误，请检查表头、列数或引号。')
  const rows: unknown = csv ? csv.data : JSON.parse(data.replace(/^\uFEFF/, ''))
  if (!Array.isArray(rows) || !rows.length || rows.length > 3000)
    throw Error('文件须包含 1 至 3000 条词汇。')
  const idByFr = new Map(current.map((w) => [keyOf(w.fr), w.id]))
  const ids = new Set<string>(),
    keys = new Set<string>()
  return rows.map((row, i) => {
    const invalid = (why: string) => Error('第 ' + (i + 1) + ' 条记录' + why)
    if (!row || typeof row !== 'object' || Array.isArray(row)) throw invalid('必须是词条对象。')
    const w = { ...blank }
    for (const k of Object.keys(w) as (keyof Vocabulary)[]) {
      if (!Object.hasOwn(row, k)) continue
      if (typeof row[k] !== 'string' || row[k].length > 2000)
        throw invalid('的 ' + k + ' 必须是 2000 字以内的文本。')
      Object.assign(w, { [k]: row[k].trim().normalize('NFC') })
    }
    if (!w.fr || !w.zh || !levels.includes(w.level))
      throw invalid('缺少法语 fr、释义 zh，或等级不是 A0 到 B2。')
    const key = keyOf(w.fr)
    const previous = idByFr.get(key)
    w.id = w.id || previous || 'word-' + crypto.randomUUID()
    if (!/^word-[\p{L}\p{N}_.-]{1,90}$/u.test(w.id)) throw invalid('的 id 无效。可留空以自动生成。')
    if (ids.has(w.id) || keys.has(key) || (previous && previous !== w.id))
      throw invalid('与另一条记录的拼写或编号冲突。每个词条只导入一次。')
    ids.add(w.id)
    keys.add(key)
    return w
  })
}

export function shuffle<T>(items: T[]) {
  const result = [...items]
  for (let j = result.length - 1; j > 0; j--) {
    const k = Math.floor(Math.random() * (j + 1))
    ;[result[k], result[j]] = [result[j], result[k]]
  }
  return result
}

export const questionKinds = [
  '中译法',
  '听音拼写',
  '听音辨词',
  '法译中',
  '法译中选义',
  '例句填空',
  '搭配选择',
  '词组听写',
  '句子听写',
] as const
export type WordTask = (typeof questionKinds)[number]

export function gap(text: string, fr: string) {
  const parts = text.split(/([^\p{L}\p{M}]+)/u)
  const indices = parts.map((part) => keyOf(part) === keyOf(fr))
  if (!indices.includes(true)) return ''
  return parts.map((part, i) => (indices[i] ? '____' : part)).join('')
}

export function eligible(w: Vocabulary, kind: WordTask) {
  switch (kind) {
    case '例句填空':
      return Boolean(gap(w.example, w.fr))
    case '搭配选择':
      return Boolean(gap(w.phrase, w.fr))
    case '词组听写':
      return !!w.phrase
    case '句子听写':
      return !!w.example
    default:
      return true
  }
}

export function wordQuestion(w: Vocabulary, kind: WordTask, dictionary: Vocabulary[]): Exercise {
  const q: Exercise = {
    id: w.id + '-' + kind,
    topic: w.id,
    prompt: '写出对应的法语词条，不加冠词。',
    context: w.zh,
    answers: [w.fr],
    skill: 'recall',
    explanation: [
      w.fr,
      w.ipa && '/' + w.ipa + '/',
      w.pos,
      w.zh,
      w.form,
      w.phrase,
      w.example,
      w.translation,
    ]
      .filter(Boolean)
      .join(' · '),
  }
  const options = (key: 'fr' | 'zh') => {
    const other = shuffle(
      dictionary.filter(
        (d) => d.id !== w.id && d.zh !== w.zh && d.fr !== w.fr && (!w.ipa || w.ipa !== d.ipa),
      ),
    )
    return shuffle([w[key], ...[...new Set(other.map((d) => d[key]))].slice(0, 3)])
  }
  switch (kind) {
    case '中译法':
      return q
    case '听音拼写':
      return { ...q, prompt: '听写单词，注意重音符号。', context: w.pos || undefined, audio: w.fr }
    case '听音辨词':
      return {
        ...q,
        prompt: '选出听到的单词。',
        context: undefined,
        audio: w.fr,
        skill: 'recognize',
        options: options('fr'),
      }
    case '法译中选义':
      return {
        ...q,
        prompt: '选出对应的中文释义。',
        context: w.fr,
        answers: [w.zh],
        options: options('zh'),
        skill: 'recognize',
      }
    case '法译中':
      return {
        ...q,
        prompt: '回忆词库中的中文释义，写出一项即可。',
        context: w.fr,
        answers: [
          ...new Set([
            w.zh,
            ...w.zh
              .split(/[；;]/)
              .flatMap((item) => [item, item.replace(/（.*?）/g, '')])
              .map((s) => s.trim())
              .filter(Boolean),
          ]),
        ],
      }
    case '例句填空':
      return {
        ...q,
        prompt: '根据释义补全例句 · ' + w.zh,
        context: gap(w.example, w.fr),
        skill: 'produce',
      }
    case '搭配选择':
      return {
        ...q,
        prompt: '选择与释义匹配的词 · ' + w.zh,
        context: gap(w.phrase, w.fr),
        skill: 'recognize',
        options: options('fr'),
      }
    case '词组听写':
      return {
        ...q,
        prompt: '听写整组搭配。',
        context: undefined,
        audio: w.phrase,
        answers: [w.phrase],
      }
    case '句子听写':
      return {
        ...q,
        prompt: '写下听到的整句，句末标点可省略。',
        context: undefined,
        audio: w.example,
        answers: [w.example],
        skill: 'recall',
      }
  }
}

export function maskText(fr: string, zh: string, index: number) {
  const letters = /\p{L}+/gu
  let counter = 0
  switch (index) {
    case 0:
      return fr
    case 1:
      return fr.replace(letters, (w) => (w.length > 2 && counter++ % 2 === 0 ? '____' : w))
    case 2:
      return fr.replace(letters, (w) => w[0] + '…')
    case 3:
      return zh || '此材料尚无译文。'
    default:
      return '请凭记忆复述。'
  }
}
