import { useState, useRef } from 'react'
import { BookMarked, Star, CheckCircle2, CircleX, ArrowRight, RotateCcw } from 'lucide-react'
import { useStore } from '../data/store'
import type { Exercise, ExerciseAttempt, Source } from '../types'
import { makeAttempt, errorKind } from '../data/grading'
import { Speak } from './Audio'

export function Accents({ onInsert }: { onInsert: (char: string) => void }) {
  return (
    <div className="accents no-print" aria-label="法语字符">
      {[...'éèêëàâîïôùûüçœæ’'].map((c) => (
        <button
          type="button"
          key={c}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onInsert(c)}
        >
          {c}
        </button>
      ))}
    </div>
  )
}

export function FrenchInput({
  value,
  onChange,
  placeholder = '输入你的答案',
  label = '你的答案',
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  label?: string
}) {
  const ref = useRef<HTMLInputElement>(null)
  return (
    <div>
      <input
        ref={ref}
        style={{ width: '100%' }}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      <Accents
        onInsert={(c) => {
          const el = ref.current!
          const i = el.selectionStart ?? value.length
          onChange(value.slice(0, i) + c + value.slice(el.selectionEnd ?? i))
          el.focus()
          requestAnimationFrame(() => el.setSelectionRange(i + 1, i + 1))
        }}
      />
    </div>
  )
}
export function Favorite({ id }: { id: string }) {
  const { state, update } = useStore()
  const active = state.favorites.includes(id)
  return (
    <button
      type="button"
      className="icon-btn no-print"
      aria-pressed={active}
      aria-label={active ? '取消收藏' : '收藏'}
      title={active ? '取消收藏' : '收藏'}
      onClick={() =>
        update((s) => ({
          ...s,
          favorites: active ? s.favorites.filter((f) => f !== id) : [...s.favorites, id],
        }))
      }
    >
      <Star size={20} color="var(--gold)" fill={active ? 'var(--gold)' : 'none'} />
    </button>
  )
}
export function Note({ id, title }: { id: string; title: string }) {
  const [open, setOpen] = useState(false)
  const { state, update } = useStore(),
    note = state.notes.find((n) => n.id === id)
  return (
    <div className="no-print" style={{ maxWidth: '100%' }}>
      <button
        type="button"
        className="btn small"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <BookMarked size={16} />
        {open ? '收起笔记' : note ? '查看笔记' : '记笔记'}
      </button>
      {open && (
        <div>
          <textarea
            style={{ marginTop: 8, width: '100%', minWidth: 'min(265px, 68vw)' }}
            rows={4}
            aria-label="学习笔记"
            placeholder="记录你的理解，支持 #标签"
            value={note?.body ?? ''}
            onChange={(e) => {
              const body = e.target.value
              update((s) => ({
                ...s,
                notes: [
                  ...s.notes.filter((n) => n.id !== id),
                  ...(body ? [{ id, title, body, at: Date.now() }] : []),
                ],
              }))
            }}
          />
          <small className="muted">自动保存至学习档案</small>
        </div>
      )}
    </div>
  )
}
export function Question({
  q,
  answer,
  setAnswer,
  index,
}: {
  q: Exercise
  answer: string
  setAnswer: (value: string) => void
  index?: number
}) {
  return (
    <div className="stack question">
      <h3>
        {index != null && <span className="muted">{index + 1}. </span>}
        {q.prompt}
      </h3>
      {q.context && (
        <div lang="fr" className="fr">
          {q.context}
        </div>
      )}
      {q.audio && (
        <div className="row">
          <Speak text={q.audio} />
          <small className="muted">听录音作答，可重复播放</small>
        </div>
      )}
      {q.options ? (
        <div className="options">
          {q.options.map((op, i) => (
            <button
              type="button"
              key={op}
              aria-pressed={answer === op}
              onClick={() => setAnswer(op)}
            >
              <span>{'ABCDEFG'[i]}</span>
              {op}
            </button>
          ))}
        </div>
      ) : (
        <FrenchInput value={answer} onChange={setAnswer} />
      )}
    </div>
  )
}

export function Feedback({ attempt: a }: { attempt: ExerciseAttempt }) {
  const q = a.exercise
  return (
    <div role="status" className={'feedback stack ' + (a.correct ? 'ok' : 'miss')}>
      <strong className="row">
        {a.correct ? <CheckCircle2 size={19} /> : <CircleX size={19} />}
        {a.correct ? '回答正确' : '需要订正 · ' + errorKind(a)}
      </strong>
      <div>你的答案　{a.answer || '未作答'}</div>
      {!a.correct && (
        <div>
          参考答案　<b>{q.answers.join(' / ')}</b>
        </div>
      )}
      {q.audio && (
        <div className="row">
          <Speak text={q.audio} />
          <span lang="fr">{q.audio}</span>
        </div>
      )}
      <p>{q.explanation}</p>
    </div>
  )
}

export function Quiz({
  exercises,
  source,
  lessonId,
  onFinish,
}: {
  exercises: Exercise[]
  source: Source
  lessonId?: string
  onFinish?: (attempts: ExerciseAttempt[]) => void
}) {
  const { update } = useStore()
  const [attempts, setAttempts] = useState<ExerciseAttempt[]>([]),
    [answer, setAnswer] = useState(''),
    [step, setStep] = useState(0)
  const q = exercises[step],
    a = attempts[step]
  if (!q)
    return (
      <div className="card stack">
        <h3>练习完成</h3>
        <p>
          本轮答对 {attempts.filter((i) => i.correct).length} / {attempts.length}{' '}
          题。作答记录已纳入复习计划。
        </p>
        <div className="row">
          <button
            className="btn"
            onClick={() => {
              setStep(0)
              setAttempts([])
              setAnswer('')
            }}
          >
            <RotateCcw size={16} />
            再练一次
          </button>
          <a className="btn primary" href="#/review">
            查看复习计划
          </a>
        </div>
      </div>
    )
  return (
    <form
      className="card stack quiz"
      onSubmit={(e) => {
        e.preventDefault()
        if (a) {
          setAnswer('')
          setStep(step + 1)
          if (step + 1 === exercises.length) onFinish?.(attempts)
          return
        }
        if (!answer.trim()) return
        const next = makeAttempt(q, answer, source, lessonId)
        update((s) => ({ ...s, attempts: [...s.attempts, next] }))
        setAttempts([...attempts, next])
      }}
    >
      <div className="between">
        <b className="eyebrow">
          练习　{step + 1} / {exercises.length}
        </b>
        <progress value={step + (a ? 1 : 0)} max={exercises.length} />
      </div>
      {a ? (
        <>
          <h3>{q.prompt}</h3>
          <Feedback attempt={a} />
        </>
      ) : (
        <Question key={q.id} q={q} answer={answer} setAnswer={setAnswer} />
      )}
      <div>
        <button className="btn primary" disabled={!answer.trim()}>
          {a ? (step + 1 === exercises.length ? '完成练习' : '下一题') : '提交答案'}
          <ArrowRight size={17} />
        </button>
      </div>
    </form>
  )
}
