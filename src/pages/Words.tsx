import { useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  FileUp,
  Pencil,
  Plus,
  Printer,
  Search,
  Shuffle,
  Undo2,
} from 'lucide-react'
import { useStore } from '../data/store'
import { reviewItems } from '../data/review'
import { Speak, Recorder } from '../components/Audio'
import { Accents, Favorite, Note, Quiz } from '../components/Study'
import { lessons } from '../content/lessons'
import { vocab, allWords } from '../content/vocab'
import { conjugated, persons, subject, tenses, verbQuestion, verbs } from '../content/verbs'
import {
  asCsv,
  blank,
  eligible,
  fields,
  fold,
  levels,
  maskText,
  parseWords,
  questionKinds,
  shuffle,
  wordQuestion,
  type WordTask,
} from '../content/wordTools'
import type { Exercise, Vocabulary } from '../types'
import './words.css'

const titles: Record<string, [string, string]> = {
  words: ['Vocabulaire', '词汇学习'],
  dictation: ['Dictée', '默写与背诵'],
  verbs: ['Conjugaison', '动词变位'],
}

export default function Words({ mode }: { mode: string }) {
  const lesson = location.hash.split('/')[3]
  return (
    <div className="lex stack">
      <div className="between no-print">
        <div>
          <div className="eyebrow">{titles[mode][0]}</div>
          <h1>{titles[mode][1]}</h1>
        </div>
        <nav className="lex-tabs" aria-label="相关专项">
          {Object.entries(titles).map(([path, [, label]]) => (
            <a
              key={path}
              href={'#/practice/' + path}
              aria-current={mode === path ? 'page' : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
      {mode === 'verbs' ? (
        <Conjugation />
      ) : (
        <Bank key={mode + lesson} dictation={mode === 'dictation'} lesson={lesson} />
      )}
    </div>
  )
}

function download(items: Vocabulary[], ext: 'json' | 'csv') {
  const csv = ext === 'csv'
  const url = URL.createObjectURL(
    new Blob([csv ? asCsv(items) : JSON.stringify(items, null, 2)], {
      type: csv ? 'text/csv;charset=utf-8' : 'application/json',
    }),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = 'atelier-vocabulaire.' + ext
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}

function WordEditor({
  value,
  words,
  onSave,
  onCancel,
}: {
  value: Vocabulary
  words: Vocabulary[]
  onSave: (word: Vocabulary) => void
  onCancel: () => void
}) {
  const [word, setWord] = useState(value)
  const [error, setError] = useState('')
  return (
    <form
      className="card stack"
      onSubmit={(e) => {
        e.preventDefault()
        try {
          const [item] = parseWords(JSON.stringify([word]), 'json', words)
          if (!value.id && words.some((v) => v.id === item.id))
            throw Error('词条已存在，请搜索词条并选择“编辑”。')
          onSave(item)
        } catch (err) {
          setError((err as Error).message)
        }
      }}
    >
      <h2>{word.id ? '编辑词条' : '添加词汇'}</h2>
      <div className="grid2">
        {(Object.keys(fields) as (keyof typeof fields)[]).map((key) => {
          const required = key === 'fr' || key === 'zh'
          return (
            <label key={key}>
              {fields[key]}
              {required ? ' *' : ''}
              {key === 'level' ? (
                <select
                  value={word.level}
                  onChange={(e) =>
                    setWord({ ...word, level: e.target.value as Vocabulary['level'] })
                  }
                >
                  {levels.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              ) : (
                <input
                  required={required}
                  maxLength={2000}
                  autoComplete="off"
                  value={word[key]}
                  onChange={(e) => setWord({ ...word, [key]: e.target.value })}
                />
              )}
            </label>
          )
        })}
      </div>
      <p className="muted">带 * 的项目必填。自定义词句的朗读需要设备的法语语音。</p>
      {error && <p role="alert">{error}</p>}
      <div className="row">
        <button className="btn primary">保存词条</button>
        <button type="button" className="btn" onClick={onCancel}>
          取消
        </button>
      </div>
    </form>
  )
}

function WordTransfer({
  words,
  filtered,
  save,
}: {
  words: Vocabulary[]
  filtered: Vocabulary[]
  save: (items: Vocabulary[]) => void
}) {
  const [pending, setPending] = useState<Vocabulary[]>([])
  const [warning, setWarning] = useState('')
  const file = useRef<HTMLInputElement>(null)
  async function openFile(f: File) {
    setPending([])
    setWarning('')
    try {
      if (f.size > 4 * 1024 * 1024) throw Error('文件过大，请拆分成 4 MB 以内的文件。')
      const next = parseWords(
        await f.text(),
        f.name.toLowerCase().endsWith('.json') ? 'json' : 'csv',
        words,
      )
      setPending(next)
    } catch (err) {
      setWarning(
        err instanceof SyntaxError ? 'JSON 格式错误。请检查括号与引号。' : (err as Error).message,
      )
    }
  }
  const old = new Map(words.map((w) => [w.id, w]))
  const changes = pending.filter(
    (w) =>
      !old.has(w.id) ||
      Object.entries(w).some(([k, v]) => old.get(w.id)?.[k as keyof Vocabulary] !== v),
  )
  return (
    <details className="lex-transfer">
      <summary>导入与导出</summary>
      <p className="muted">
        导出当前筛选的 {filtered.length} 条记录。导入可使用导出文件作为模板，或准备带 fr、zh 两列的
        UTF-8 CSV 或 JSON 数组。同编号或未指定编号的同名词会更新整个词条，包括空白字段。
      </p>
      <div className="row">
        <button className="btn small" onClick={() => file.current?.click()}>
          <FileUp size={16} />
          导入词库
        </button>
        <input
          hidden
          ref={file}
          type="file"
          accept=".csv,.json"
          aria-label="选择词库文件"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) void openFile(f)
            e.target.value = ''
          }}
        />
        <button
          disabled={!filtered.length}
          className="btn small"
          onClick={() => download(filtered, 'csv')}
        >
          导出 CSV
        </button>
        <button
          disabled={!filtered.length}
          className="btn small"
          onClick={() => download(filtered, 'json')}
        >
          导出 JSON
        </button>
      </div>
      {warning && <p role="alert">{warning}</p>}
      {pending.length > 0 && (
        <div className="lex-tint stack">
          <div role="status">
            已校验 {pending.length} 条，新增 {changes.filter((w) => !old.has(w.id)).length} 条，更新{' '}
            {changes.filter((w) => old.has(w.id)).length} 条。
          </div>
          {changes.length > 0 && (
            <div className="lex-preview">
              {changes.map((w) => (
                <div key={w.id}>
                  {old.has(w.id) ? '更新' : '新增'}　{w.fr} · {w.zh}
                </div>
              ))}
            </div>
          )}
          <div className="row">
            {changes.length > 0 && (
              <button
                className="btn small primary"
                onClick={() => {
                  save(changes)
                  setPending([])
                }}
              >
                确认导入
              </button>
            )}
            <button className="btn small" onClick={() => setPending([])}>
              关闭
            </button>
          </div>
        </div>
      )}
    </details>
  )
}

type Round = { kind: '纸笔' | '键盘'; items: Exercise[] }
function RoundView({ round, back }: { round: Round; back: () => void }) {
  const [show, setShow] = useState(false)
  const paper = round.kind === '纸笔'
  return (
    <div className="stack">
      <div className="between no-print">
        <button className="btn small" onClick={back}>
          <Undo2 size={16} />
          返回设置
        </button>
        {paper && (
          <button className="btn small" onClick={() => window.print()}>
            <Printer size={16} />
            {show ? '打印答案卷' : '打印练习卷'}
          </button>
        )}
      </div>
      {paper ? (
        <article className="card stack lex-sheet">
          <h2>Atelier Français · {show ? '核对答案' : '纸笔默写'}</h2>
          <p className="muted">纸笔作答后自主核对，不计入系统成绩。听写题请在网站上播放音频。</p>
          {round.items.map((q, i) => (
            <div key={q.id} className="stack">
              <strong>
                {i + 1}. {q.prompt}
              </strong>
              {q.context && <span>{q.context}</span>}
              {q.audio && <Speak text={q.audio} label="播放" />}
              {q.options && <span>{q.options.join(' / ')}</span>}
              {show ? <b>{q.answers.join(' / ')}</b> : <div className="lex-line" />}
            </div>
          ))}
          <div className="no-print">
            <button className="btn primary" onClick={() => setShow(!show)}>
              {show ? '隐藏答案' : '已完成，核对答案'}
            </button>
          </div>
        </article>
      ) : (
        <Quiz source="practice" exercises={round.items} />
      )}
    </div>
  )
}

function AnswerArea({ id, reference }: { id: string; reference: string }) {
  const { state, update } = useStore()
  const [reveal, setReveal] = useState(false)
  const ref = useRef<HTMLTextAreaElement>(null)
  const value = state.drafts[id] || ''
  const set = (text: string) => update((s) => ({ ...s, drafts: { ...s.drafts, [id]: text } }))
  return (
    <div className="stack">
      <div>
        <textarea
          rows={4}
          ref={ref}
          aria-label="自主练习"
          placeholder="先独立完成，再和参考内容对照。草稿自动保存。"
          value={value}
          onChange={(e) => {
            set(e.target.value)
            setReveal(false)
          }}
        />
        <Accents
          onInsert={(c) => {
            const el = ref.current!
            const start = el.selectionStart
            set(value.slice(0, start) + c + value.slice(el.selectionEnd))
            setReveal(false)
            el.focus()
            requestAnimationFrame(() => el.setSelectionRange(start + 1, start + 1))
          }}
        />
      </div>
      <div className="row">
        <button className="btn small" disabled={!value.trim()} onClick={() => setReveal(!reveal)}>
          {reveal ? '收起参考' : '提交并自主核对'}
        </button>
        <small className="muted">开放表达与自主核对不计分</small>
      </div>
      {reveal && <p className="lex-tint">{reference}</p>}
    </div>
  )
}

function Entry({
  w,
  isCustom,
  onEdit,
  onRemove,
  practice,
  related,
}: {
  w: Vocabulary
  isCustom: boolean
  onEdit: () => void
  onRemove: () => void
  practice: () => void
  related: () => void
}) {
  const { state } = useStore()
  const history = state.attempts.filter((a) => a.exercise.topic === w.id)
  const stats = (skills: string[]) => {
    const records = history.filter((a) => skills.includes(a.exercise.skill))
    return records.length
      ? records.filter((a) => a.correct).length + ' / ' + records.length
      : '暂无作答'
  }
  const [open, setOpen] = useState(false)
  const system = vocab.some((v) => v.id === w.id)
  const lesson = lessons.find((l) => l.id === w.lesson)
  return (
    <article className="lex-entry">
      <div className="lex-row">
        <button className="lex-head" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span>
            <b lang="fr" className="fr">
              {w.fr}
            </b>{' '}
            {w.ipa && <span className="muted">/{w.ipa}/</span>}
          </span>
          <span>
            {w.zh}
            <small className="muted">{w.pos}</small>
          </span>
        </button>
        <div className="row lex-actions">
          <Speak text={w.fr} />
          <Favorite id={w.id} />
          <button
            type="button"
            className="icon-btn"
            aria-expanded={open}
            aria-label={(open ? '收起' : '展开') + w.fr}
            onClick={() => setOpen(!open)}
          >
            <ChevronDown size={20} />
          </button>
        </div>
      </div>
      {open && (
        <div className="lex-detail stack">
          <div className="row">
            <span className="tag">{w.level}</span>
            {w.theme && <span>{w.theme}</span>}
            {lesson && (
              <a className="lex-link" href={'#/lesson/' + lesson.id}>
                {lesson.title} ↗
              </a>
            )}
          </div>
          {w.phrase && (
            <div className="row">
              搭配{' '}
              <span lang="fr" className="fr">
                {w.phrase}
              </span>
              <Speak text={w.phrase} />
            </div>
          )}
          {w.form && <div>变化　{w.form}</div>}
          {w.example && (
            <div className="lex-example">
              <div className="row">
                <span lang="fr" className="fr">
                  {w.example}
                </span>
                <Speak text={w.example} />
              </div>
              <p className="muted">{w.translation}</p>
            </div>
          )}
          {w.related && (
            <div>
              关联词　
              <button className="lex-link" onClick={related}>
                {w.related}
              </button>
            </div>
          )}
          <small className="muted">
            答对 / 尝试　识别 {stats(['recognize'])}　回忆 {stats(['recall'])}　应用{' '}
            {stats(['produce', 'transfer'])}
          </small>
          <div className="row">
            <button className="btn small primary" onClick={practice}>
              练这个词
            </button>
            <button className="btn small" onClick={onEdit}>
              <Pencil size={15} />
              编辑
            </button>
            {isCustom && (
              <button
                className="btn small"
                onClick={() => {
                  if (
                    window.confirm(
                      system
                        ? '恢复内置词条？将清除本词条的个人修改。'
                        : '删除自建词条？历史作答会保留。',
                    )
                  )
                    onRemove()
                }}
              >
                {system ? '恢复内置词条' : '删除词条'}
              </button>
            )}
          </div>
          <Note id={w.id} title={w.fr} />
          <details>
            <summary>用 {w.fr} 造句</summary>
            <AnswerArea
              id={'compose-' + w.id}
              reference={w.example || '请自行检查词义、词序、限定词与时态。此词条未提供例句。'}
            />
          </details>
        </div>
      )}
    </article>
  )
}

function Recall() {
  const [lessonId, setLessonId] = useState(lessons[0].id)
  const [material, setMaterial] = useState('课文背诵')
  const [step, setStep] = useState(0)
  const [round, setRound] = useState<Round>()
  const lesson = lessons.find((l) => l.id === lessonId)!
  const fr = lesson.dialogue.map(([line]) => line).join('\n')
  const zh = lesson.dialogue.map(([, line]) => line).join('\n')
  if (round) return <RoundView round={round} back={() => setRound(undefined)} />
  return (
    <div className="card stack">
      <div className="grid2">
        <label>
          选择材料
          <select
            value={lessonId}
            onChange={(e) => {
              setLessonId(e.target.value)
              setStep(0)
            }}
          >
            {lessons.map((l) => (
              <option key={l.id} value={l.id}>
                {l.level} · {l.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          记忆任务
          <select
            value={material}
            onChange={(e) => {
              setMaterial(e.target.value)
              setStep(0)
            }}
          >
            <option>课文背诵</option>
            <option>全文听写</option>
            <option>规则默写</option>
          </select>
        </label>
      </div>
      {material === '规则默写' ? (
        lesson.points.map((p) => (
          <div className="stack" key={p.id}>
            <h3>{p.title}</h3>
            <AnswerArea id={'rule-' + p.id} reference={p.rule + '\n' + p.mistake} />
          </div>
        ))
      ) : material === '全文听写' ? (
        <>
          <p>按原文顺序听写，每次提交一句。作答后可逐句检查拼写。</p>
          <button
            className="btn primary"
            onClick={() =>
              setRound({
                kind: '键盘',
                items: lesson.dialogue.map(([audio, translation], i) => ({
                  id: 'passage-' + lesson.id + '-' + i,
                  topic: 'passage-' + lesson.id,
                  skill: 'recall',
                  audio,
                  answers: [audio],
                  prompt: '听写第 ' + (i + 1) + ' 句。',
                  explanation: translation,
                })),
              })
            }
          >
            开始全文听写
          </button>
        </>
      ) : (
        <>
          <div className="row lex-mask">
            {['完整原文', '隐藏关键词', '首字母', '中文提示', '完全隐藏'].map((s, i) => (
              <button
                className={'btn small' + (i === step ? ' primary' : '')}
                key={s}
                aria-pressed={i === step}
                onClick={() => setStep(i)}
              >
                {i + 1} · {s}
              </button>
            ))}
          </div>
          <p
            className={'lex-tint lex-text' + (step < 3 ? ' fr' : '')}
            lang={step < 3 ? 'fr' : 'zh-CN'}
          >
            {maskText(fr, zh, step)}
          </p>
          <Recorder key={lesson.id} text={fr} />
          <AnswerArea key={lesson.id} id={'recite-' + lesson.id} reference={fr} />
        </>
      )}
    </div>
  )
}

function Bank({ dictation, lesson }: { dictation: boolean; lesson?: string }) {
  const { state, update } = useStore()
  const words = useMemo(() => allWords(state.customWords), [state.customWords])
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState('全部词条')
  const [group, setGroup] = useState(lessons.some((l) => l.id === lesson) ? lesson : '')
  const [kind, setKind] = useState<WordTask>(dictation ? '中译法' : '法译中选义')
  const [limit, setLimit] = useState(10)
  const [notice, setNotice] = useState('')
  const [count, setCount] = useState(Math.min(30, Math.max(1, state.settings.newWords || 10)))
  const [writing, setWriting] = useState<Round['kind']>('键盘')
  const [editing, setEditing] = useState<Vocabulary>()
  const [round, setRound] = useState<Round>()
  const [memory, setMemory] = useState(false)
  const filter = fold(query.trim())
  const listed = useMemo(() => {
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const touched = state.attempts.filter(
      (a) => scope !== '昨日学过' || new Date(a.at).toDateString() === yesterday.toDateString(),
    )
    const topics = new Set(touched.map((a) => a.exercise.topic))
    const previous = new Set(touched.map((a) => a.lessonId))
    const wrong = new Set(
      reviewItems(state.attempts)
        .filter((r) => !r.last.correct)
        .map((r) => r.topic),
    )
    const custom = new Set(state.customWords.map((w) => w.id))
    const matches = words.filter((w) => {
      if (group && w.lesson !== group) return false
      if (filter && !fold(w.fr + ' ' + w.zh + ' ' + w.phrase).includes(filter)) return false
      switch (scope) {
        case '我的收藏':
          return state.favorites.includes(w.id)
        case '待订正':
          return wrong.has(w.id)
        case '自建与编辑':
          return custom.has(w.id)
        case '昨日学过':
        case '历史抽查':
          return topics.has(w.id) || previous.has(w.lesson)
        case '未练词条':
          return !topics.has(w.id)
        default:
          return true
      }
    })
    if (filter)
      matches.sort((a, b) => Number(fold(b.fr) === filter) - Number(fold(a.fr) === filter))
    return matches
  }, [state.attempts, state.customWords, state.favorites, words, scope, filter, group])
  const available = listed.filter((w) => eligible(w, kind))

  const top = () => window.scrollTo({ top: 0 })
  function save(items: Vocabulary[]) {
    const ids = new Set(items.map((w) => w.id))
    update((s) => ({
      ...s,
      customWords: [...s.customWords.filter((w) => !ids.has(w.id)), ...items],
    }))
    setEditing(undefined)
    setScope('自建与编辑')
    setQuery(items.length === 1 ? items[0].fr : '')
    setGroup('')
    setLimit(10)
    setNotice('已保存 ' + items.length + ' 条词汇。')
    top()
  }
  function start(items: Exercise[]) {
    setRound({ kind: writing, items })
    top()
  }
  if (editing)
    return (
      <WordEditor
        value={editing}
        words={words}
        onSave={(word) => save([word])}
        onCancel={() => setEditing(undefined)}
      />
    )
  if (round) return <RoundView round={round} back={() => setRound(undefined)} />
  return (
    <>
      {dictation && (
        <div className="row no-print">
          {['单词与句子', '课文与规则'].map((value, i) => (
            <button
              className={'btn' + (memory === Boolean(i) ? ' primary' : '')}
              aria-pressed={memory === Boolean(i)}
              key={value}
              onClick={() => setMemory(Boolean(i))}
            >
              {value}
            </button>
          ))}
          <a className="btn" href="#/practice/verbs">
            变位默写 <ArrowRight size={16} />
          </a>
        </div>
      )}
      {memory ? (
        <Recall />
      ) : (
        <>
          <section className="card stack">
            <div className="between">
              <h2>{dictation ? '安排一次默写' : '我的词库'}</h2>
              {!dictation && (
                <button
                  className="btn small"
                  onClick={() => {
                    setEditing(blank)
                    top()
                  }}
                >
                  <Plus size={16} />
                  添加词汇
                </button>
              )}
            </div>
            {!dictation && (
              <div className="lex-search">
                <Search size={18} />
                <input
                  type="search"
                  autoComplete="off"
                  aria-label="词汇搜索"
                  placeholder="搜索法语、释义或搭配"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    setLimit(10)
                  }}
                />
              </div>
            )}
            <div className="lex-filters">
              <label>
                词汇范围
                <select
                  value={scope}
                  onChange={(e) => {
                    setScope(e.target.value)
                    setLimit(10)
                  }}
                >
                  {[
                    '全部词条',
                    '未练词条',
                    '我的收藏',
                    '待订正',
                    '自建与编辑',
                    '昨日学过',
                    '历史抽查',
                  ].map((val) => (
                    <option key={val}>{val}</option>
                  ))}
                </select>
              </label>
              <label>
                关联课程
                <select
                  value={group}
                  onChange={(e) => {
                    setGroup(e.target.value)
                    setLimit(10)
                  }}
                >
                  <option value="">全部课程</option>
                  {lessons.map((l) => (
                    <option value={l.id} key={l.id}>
                      {l.level} · {l.title}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                训练题型
                <select value={kind} onChange={(e) => setKind(e.target.value as WordTask)}>
                  {questionKinds.map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </label>
              <label>
                题量
                <select value={count} onChange={(e) => setCount(Number(e.target.value))}>
                  {[...new Set([1, 5, 10, 15, 20, 30, count])]
                    .sort((a, b) => a - b)
                    .map((n) => (
                      <option key={n} value={n}>
                        {n} 题
                      </option>
                    ))}
                </select>
              </label>
              {dictation && (
                <label>
                  作答方式
                  <select
                    value={writing}
                    onChange={(e) => setWriting(e.target.value as Round['kind'])}
                  >
                    <option>键盘</option>
                    <option>纸笔</option>
                  </select>
                </label>
              )}
            </div>
            <div className="between">
              <div className="muted" aria-live="polite">
                共 {listed.length} 词 ·{' '}
                {available.length
                  ? '随机抽取 ' + Math.min(count, available.length) + ' 题'
                  : '此范围没有可用题目'}
              </div>
              <button
                className="btn primary"
                disabled={!available.length}
                onClick={() =>
                  start(
                    shuffle(available)
                      .slice(0, count)
                      .map((w) => wordQuestion(w, kind, words)),
                  )
                }
              >
                <Shuffle size={16} />
                {dictation ? '开始默写' : '开始练习'}
              </button>
            </div>
            {kind === '法译中' && (
              <small className="muted">
                键盘作答按词库列出的释义核对。要使用近义表达，可在默写中选择纸笔自评。
              </small>
            )}
            {scope === '待订正' && (
              <p className="muted">
                这里可以换题型巩固同一词条。到
                <a className="lex-link" href="#/review">
                  复习中心
                </a>
                可直接订正错题。
              </p>
            )}
            {!dictation && <WordTransfer words={words} filtered={listed} save={save} />}
            {notice && (
              <div role="status" className="row">
                <Check size={16} />
                {notice}
                <button className="lex-link" onClick={() => setNotice('')}>
                  关闭
                </button>
              </div>
            )}
            {!listed.length && (
              <div className="lex-tint">
                没有匹配的词条。
                <button
                  className="lex-link"
                  onClick={() => {
                    setScope('全部词条')
                    setGroup('')
                    setQuery('')
                  }}
                >
                  清除筛选
                </button>
              </div>
            )}
          </section>
          {!dictation && listed.length > 0 && (
            <section className="card lex-list">
              {listed.slice(0, limit).map((w) => (
                <Entry
                  key={w.id}
                  w={w}
                  isCustom={state.customWords.some((item) => item.id === w.id)}
                  onEdit={() => {
                    setEditing(w)
                    top()
                  }}
                  onRemove={() =>
                    update((s) => ({
                      ...s,
                      customWords: s.customWords.filter((item) => item.id !== w.id),
                      favorites: vocab.some((v) => v.id === w.id)
                        ? s.favorites
                        : s.favorites.filter((f) => f !== w.id),
                    }))
                  }
                  practice={() =>
                    start(
                      (['法译中选义', '听音拼写', '例句填空'] as WordTask[])
                        .filter((k) => eligible(w, k))
                        .map((k) => wordQuestion(w, k, words)),
                    )
                  }
                  related={() => {
                    setGroup('')
                    setScope('全部词条')
                    setQuery(w.related)
                    setLimit(10)
                    top()
                  }}
                />
              ))}
              {listed.length > limit && (
                <div className="lex-more">
                  <button className="btn" onClick={() => setLimit(limit + 15)}>
                    更多词条 <ChevronDown size={16} />
                  </button>
                </div>
              )}
            </section>
          )}
        </>
      )}
    </>
  )
}

function Conjugation() {
  const [group, setGroup] = useState('')
  const [fr, setFr] = useState('être')
  const [tense, setTense] = useState(0)
  const [hidden, hide] = useState<number[]>([])
  const [kind, setKind] = useState('变位默写')
  const [person, setPerson] = useState(-1)
  const [round, setRound] = useState<Round>()
  const [mix, setMix] = useState(false)
  const pool = verbs.filter((v) => !group || v.group === group)
  const verb = pool.find((v) => v.fr === fr) ?? pool[0]
  const form = verb.forms[tense]
  if (round) return <RoundView round={round} back={() => setRound(undefined)} />
  function begin(method: Round['kind']) {
    const selected = mix ? pool : [verb]
    const items = shuffle(
      selected.flatMap((v) =>
        persons.flatMap((_, i) =>
          person < 0 || person === i ? [verbQuestion(v, tense, i, kind)] : [],
        ),
      ),
    ).slice(0, 12)
    setRound({ kind: method, items })
    window.scrollTo({ top: 0 })
  }
  return (
    <>
      <div className="card stack">
        <div className="grid3">
          <label>
            动词类型
            <select
              value={group}
              onChange={(e) => {
                const next = e.target.value
                setGroup(next)
                setFr(verbs.find((v) => !next || v.group === next)!.fr)
                hide([])
              }}
            >
              <option value="">全部动词</option>
              <option>第一组</option>
              <option>第二组</option>
              <option>不规则</option>
            </select>
          </label>
          <label>
            动词原形
            <select
              value={verb.fr}
              onChange={(e) => {
                setFr(e.target.value)
                hide([])
              }}
            >
              {pool.map((v) => (
                <option key={v.fr}>{v.fr}</option>
              ))}
            </select>
          </label>
          <label>
            时态与语式
            <select
              value={tense}
              onChange={(e) => {
                setTense(Number(e.target.value))
                hide([])
              }}
            >
              {tenses.map(([title], i) => (
                <option key={title} value={i}>
                  {title}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="lex-tint">
          <div className="row">
            <h2 lang="fr">
              {verb.fr} · {tenses[tense][1]}
            </h2>
            <Speak text={verb.fr} />
          </div>
          <p>
            {vocab.find((w) => w.fr === verb.fr)?.zh}　{tenses[tense][2]}
          </p>
        </div>
      </div>
      <div className="grid2 lex-verb">
        <section className="card stack">
          <div className="between">
            <h2>变位表</h2>
            <button
              className="btn small"
              onClick={() => hide(hidden.length === 6 ? [] : [0, 1, 2, 3, 4, 5])}
            >
              {hidden.length === 6 ? <Eye size={16} /> : <EyeOff size={16} />}
              {hidden.length === 6 ? '全部显示' : '全部遮挡'}
            </button>
          </div>
          <div>
            {form.map((f, i) => (
              <div key={i} className="lex-conjugation">
                <button
                  lang="fr"
                  className="fr"
                  aria-pressed={hidden.includes(i)}
                  onClick={() =>
                    hide(hidden.includes(i) ? hidden.filter((n) => n !== i) : [...hidden, i])
                  }
                >
                  {subject(f, i, tense)}
                  <b>{hidden.includes(i) ? '_____' : f}</b>
                </button>
                <Speak text={conjugated(verb, tense, i)} />
              </div>
            ))}
          </div>
          <small className="muted">
            点按单行可以遮挡或显示变位。第三人称也可用 elle、elles 作主语，人称词尾不变。
          </small>
        </section>
        <section className="card stack">
          <h2>专项练习</h2>
          <label>
            练习方式
            <select value={kind} onChange={(e) => setKind(e.target.value)}>
              <option>变位默写</option>
              <option>语境填空</option>
              <option>听音判断</option>
            </select>
          </label>
          <label>
            人称
            <select value={person} onChange={(e) => setPerson(Number(e.target.value))}>
              <option value={-1}>全部人称 · 随机顺序</option>
              {persons.map((p, i) => (
                <option key={p} value={i}>
                  {p}
                </option>
              ))}
            </select>
          </label>
          {pool.length > 1 && (
            <label className="row lex-check">
              <input type="checkbox" checked={mix} onChange={(e) => setMix(e.target.checked)} />
              混合所选类型的动词
            </label>
          )}
          <p className="muted">
            本轮 {Math.min(12, (mix ? pool.length : 1) * (person < 0 ? 6 : 1))} 题 ·{' '}
            {tenses[tense][0]}
          </p>
          <div className="row">
            <button className="btn primary" onClick={() => begin('键盘')}>
              开始训练 <ArrowRight size={16} />
            </button>
            <button className="btn" onClick={() => begin('纸笔')}>
              <Printer size={16} />
              纸笔练习
            </button>
          </div>
        </section>
      </div>
    </>
  )
}
