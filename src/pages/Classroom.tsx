import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock3,
  Lightbulb,
  Search,
} from 'lucide-react'
import { lessons, courses } from '../content/lessons'
import { allWords } from '../content/vocab'
import type { KnowledgePoint, Lesson } from '../types'
import { useStore } from '../data/store'
import { completeLesson } from '../data/grading'
import { Speak, Recorder } from '../components/Audio'
import { Quiz, Note, Favorite, Accents } from '../components/Study'
import Reader from './ClassReader'
import { Alphabet, ExampleText } from './ClassSounds'
import './classroom.css'

const steps = ['新课讲解', '词汇与对话', '课堂练习', '主动表达', '课堂小结']
const number = (l: Lesson) => l.id.split('-').at(-1)
const code = (l: Lesson) => l.level + ' · ' + number(l)
const lessonUrl = (l: Lesson) => '#/lesson/' + l.id
const prev = (l: Lesson) => lessons[lessons.indexOf(l) - 1]
const scrollTop = () => window.scrollTo({ top: 0 })

function Catalog({ id }: { id?: string }) {
  const { state } = useStore()
  const resume = lessons.find((l) => l.id === state.lastLesson)
  const next =
    resume && !state.completed[resume.id] ? resume : lessons.find((l) => !state.completed[l.id])
  const course =
    courses.find((c) => c.level === id) ??
    courses.find((c) => c.level === next?.level) ??
    courses[0]
  const available = lessons.filter((l) => l.level === course.level)
  const count = available.filter((l) => state.completed[l.id]).length
  return (
    <div className="stack">
      <header className="between">
        <div>
          <div className="eyebrow">Parcours</div>
          <h1>系统课程</h1>
        </div>
        {next && (
          <a className="btn primary" href={lessonUrl(next)}>
            {state.progress[next.id] != null ? '继续学习' : '开始学习'} · {code(next)}{' '}
            <ArrowRight size={17} />
          </a>
        )}
      </header>
      <nav className="cl-levels" aria-label="课程等级">
        {courses.map((c) => (
          <a
            key={c.level}
            href={'#/courses/' + c.level}
            aria-current={c === course ? 'page' : undefined}
          >
            <b>{c.level}</b>
            <span>{c.title}</span>
          </a>
        ))}
      </nav>
      <section className="cl-banner">
        <div>
          <span className="eyebrow">{course.level} · Objectif</span>
          <h2>{course.title}</h2>
          <p>{course.goal}</p>
        </div>
        {!!available.length && (
          <div className="cl-count">
            <strong>
              {count} <small>/ {available.length}</small>
            </strong>
            <span>已完成课程</span>
            <progress value={count} max={available.length} aria-label="已完成课程" />
          </div>
        )}
      </section>
      {available.length > 0 && (
        <section className="card cl-index">
          {available.map((l) => {
            const done = !!state.completed[l.id]
            const progress = state.progress[l.id]
            return (
              <a key={l.id} href={lessonUrl(l)} className="cl-entry">
                <span className="cl-number">
                  {done ? <CheckCircle2 aria-label="已完成" /> : number(l)}
                </span>
                <div className="cl-expand">
                  <h3>{l.title}</h3>
                  <div lang="fr">{l.fr}</div>
                </div>
                <div className="row cl-status">
                  {done ? (
                    <span className="tag">已完成</span>
                  ) : progress != null ? (
                    <span className="tag">{steps[progress]}</span>
                  ) : next === l ? (
                    <span className="tag">推荐学习</span>
                  ) : null}
                  <span className="row muted">
                    <Clock3 size={15} />
                    {l.minutes} 分钟
                  </span>
                </div>
                <ChevronRight size={19} />
              </a>
            )
          })}
        </section>
      )}
      <details className="card" key={course.level} open={!available.length}>
        <summary className="cl-sum">
          阶段大纲 · {course.units.length} 个单元
          <ChevronDown size={18} />
        </summary>
        <p className="muted">
          {available.length
            ? '本级已开放上方课程，未列出的单元仍在编写。'
            : '本级为课程规划，课程与练习尚未开放。'}
        </p>
        <ol className="cl-syllabus">
          {course.units.map((u) => (
            <li key={u}>{u}</li>
          ))}
        </ol>
      </details>
    </div>
  )
}

function Point({ point: p, lesson: l }: { point: KnowledgePoint; lesson: Lesson }) {
  return (
    <div className="stack">
      <p>{p.rule}</p>
      {p.table &&
        (p.id === 'a0-01-k1' ? (
          <Alphabet table={p.table} />
        ) : (
          <div className="cl-scroll" tabIndex={0} role="region" aria-label={p.title + '对照表'}>
            <table>
              <thead>
                <tr>
                  {p.table[0].map((h, i) => (
                    <th scope="col" key={i}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {p.table.slice(1).map((r, i) => (
                  <tr key={i}>
                    {r.map((value, j) => (
                      <td key={j}>{value}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      <div className="cl-tips">
        <p>
          <strong>辨析</strong>
          {p.contrast}
        </p>
        <p>
          <strong>易错点</strong>
          {p.mistake}
        </p>
      </div>
      <div>
        {p.examples.map(([fr, zh]) => (
          <div className="row cl-example" key={fr}>
            <Speak text={fr} />
            <div className="cl-expand">
              <ExampleText point={p.id} fr={fr} />
              <p className="muted">{zh}</p>
            </div>
          </div>
        ))}
      </div>
      <Note id={p.id} title={l.title + ' · ' + p.title} />
    </div>
  )
}

function Lecture({ lesson: l }: { lesson: Lesson }) {
  const prerequisite = prev(l)
  return (
    <>
      <aside className="cl-banner">
        <div>
          <div className="row">
            <Lightbulb size={19} />
            <b>本课目标</b>
          </div>
          <p>{l.goal}</p>
          <hr />
          <div className="between">
            <b>课前回顾</b>
            {prerequisite && (
              <a href={lessonUrl(prerequisite)} className="row cl-small">
                上一课 · {prerequisite.title}
                <ChevronRight size={15} />
              </a>
            )}
          </div>
          <p>{l.recap}</p>
        </div>
      </aside>
      {l.points.map((p, i) => (
        <section key={p.id} className="card stack">
          <div className="between">
            <h2>
              <span className="cl-num">{String(i + 1).padStart(2, '0')}</span>
              {p.title}
            </h2>
            <Favorite id={p.id} />
          </div>
          <Point lesson={l} point={p} />
        </section>
      ))}
    </>
  )
}

function Dialogue({ lesson: l }: { lesson: Lesson }) {
  const { state } = useStore()
  const words = allWords(state.customWords)
  const [show, setShow] = useState(false)
  const [line, setLine] = useState(0)
  return (
    <>
      <section className="card stack">
        <div className="between">
          <h2>核心词汇</h2>
          <a className="btn small" href="#/practice/words">
            前往词库 <ArrowRight size={15} />
          </a>
        </div>
        <div className="grid2 cl-words">
          {l.words.map((fr) => {
            const w = words.find((v) => v.id === 'word-' + fr) ?? words.find((v) => v.fr === fr)
            return (
              <div key={fr} className="row cl-word">
                <Speak text={w?.fr ?? fr} />
                <div className="cl-expand">
                  <b lang="fr" className="fr">
                    {w?.fr ?? fr}
                  </b>{' '}
                  <span className="muted">{w ? `/${w.ipa}/` : ''}</span>
                  {w && (
                    <p>
                      {w.pos} · {w.zh}
                    </p>
                  )}
                </div>
                {w && <Favorite id={w.id} />}
              </div>
            )
          })}
        </div>
      </section>
      <section className="card stack">
        <div className="between">
          <h2>情景对话</h2>
          <button className="btn small" aria-pressed={show} onClick={() => setShow(!show)}>
            {show ? '隐藏' : '显示'}译文
          </button>
        </div>
        <p className="cl-tips">{l.readingTip}</p>
        <div>
          {l.dialogue.map(([fr, zh], i) => (
            <div key={i} className="row cl-example">
              <span className="cl-num">{String(i + 1).padStart(2, '0')}</span>
              <div className="cl-expand">
                <span lang="fr" className="fr">
                  {fr}
                </span>
                {show && <p className="muted">{zh}</p>}
              </div>
              <Speak text={fr} />
            </div>
          ))}
        </div>
        <Speak text={l.dialogue.map(([fr]) => fr).join(' ')} label="播放全文" />
        <label>
          选择跟读句
          <select value={line} onChange={(e) => setLine(+e.target.value)}>
            {l.dialogue.map(([fr], i) => (
              <option key={i} value={i}>
                {i + 1}. {fr}
              </option>
            ))}
          </select>
        </label>
        <Recorder key={line} text={l.dialogue[line][0]} />
      </section>
    </>
  )
}

function Expression({ lesson: l, onDone }: { lesson: Lesson; onDone?: () => void }) {
  const { state, update } = useStore()
  const key = 'output-' + l.id
  const checkedKey = 'checked-' + l.id
  const value = state.drafts[key] ?? ''
  const checked = !!value && state.drafts[checkedKey] === value
  const [shown, setShown] = useState(checked)
  const edit = useRef<HTMLTextAreaElement>(null)
  const save = (s: string) => update((old) => ({ ...old, drafts: { ...old.drafts, [key]: s } }))
  const insert = (accent: string) => {
    const el = edit.current!
    const caret = el.selectionStart
    save(value.slice(0, caret) + accent + value.slice(el.selectionEnd))
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(caret + accent.length, caret + accent.length)
    })
  }
  return (
    <section className="card stack">
      <h2>轮到你了</h2>
      <p>{l.output}</p>
      <textarea
        aria-label="我的表达"
        rows={5}
        value={value}
        ref={edit}
        onChange={(e) => save(e.target.value)}
        placeholder="用法语写下你的回答，口头练习可以先写提纲。"
        lang="fr"
        autoComplete="off"
      />
      <Accents onInsert={insert} />
      <div className="between">
        <span className="muted cl-small">
          {value.trim() ? value.trim().split(/\s+/).length : 0} 词 · 自动保存草稿
        </span>
        {!shown && (
          <button disabled={!value.trim()} className="btn primary" onClick={() => setShown(true)}>
            查看参考表达
          </button>
        )}
      </div>
      {shown && (
        <>
          <div className="cl-tips">
            <div className="between">
              <strong>参考表达</strong>
              <Speak text={l.model} />
            </div>
            <p className="fr" lang="fr">
              {l.model}
            </p>
          </div>
          <p>对照下列要点检查自己的回答。参考表达只是其中一种说法，自评不计入客观成绩。</p>
          <ul>
            {l.summary.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <div className="between">
            <button
              className="btn"
              onClick={() => {
                setShown(false)
                edit.current?.focus()
              }}
            >
              再修改
            </button>
            <button
              className="btn primary"
              disabled={!value.trim() || (!onDone && checked)}
              onClick={() => {
                update((s) => ({ ...s, drafts: { ...s.drafts, [checkedKey]: value } }))
                onDone?.()
              }}
            >
              <Check size={18} />
              {!onDone && checked ? '已自评' : '完成自评'}
            </button>
          </div>
          <details>
            <summary className="cl-sum">
              录音练习 · 跟读参考表达
              <ChevronDown size={18} />
            </summary>
            <Recorder text={l.model} />
          </details>
        </>
      )}
    </section>
  )
}

function LessonQuiz({ lesson: l, next }: { lesson: Lesson; next: () => void }) {
  const { state } = useStore()
  const [questions] = useState(() => {
    const seen = new Set(
      state.attempts.filter((a) => a.source === 'lesson').map((a) => a.exercise.id),
    )
    const pending = l.practice.filter((q) => !seen.has(q.id))
    return pending.length ? pending : l.practice
  })
  return (
    <>
      {questions.length < l.practice.length && (
        <p className="muted">已保留已作答题目，继续完成余下 {questions.length} 题。</p>
      )}
      <Quiz exercises={questions} lessonId={l.id} source="lesson" onFinish={next} />
    </>
  )
}

function LessonView({ lesson: l }: { lesson: Lesson }) {
  const { state, update } = useStore()
  const [step, setStep] = useState(() => (state.completed[l.id] ? 0 : (state.progress[l.id] ?? 0)))
  useEffect(() => {
    update((s) => ({ ...s, lastLesson: l.id, progress: { ...s.progress, [l.id]: step } }))
    scrollTop()
  }, [l.id, step])
  const attempts = l.practice.map((q) =>
    state.attempts.findLast((a) => a.source === 'lesson' && a.exercise.id === q.id),
  )
  const practiced = attempts.every(Boolean)
  const output = state.drafts['output-' + l.id]
  const expressed = output?.trim() && output === state.drafts['checked-' + l.id]
  const done = !!state.completed[l.id]
  const finish = () => {
    update((s) => completeLesson(s, l))
    location.hash = '#/homework/' + l.id
  }
  return (
    <article className="cl-lesson stack">
      <header>
        <div className="between">
          <a className="row muted" href={'#/courses/' + l.level}>
            <ArrowLeft size={16} />
            系统课程 · {code(l)}
          </a>
          <div className="row muted">
            <Clock3 size={16} />
            {l.minutes} 分钟
            <Favorite id={l.id} />
          </div>
        </div>
        <h1>{l.title}</h1>
        <div className="fr muted" lang="fr">
          {l.fr}
        </div>
      </header>
      <nav className="cl-steps" aria-label="课堂环节">
        {steps.map((s, i) => (
          <button key={s} aria-current={step === i ? 'step' : undefined} onClick={() => setStep(i)}>
            <span>{i + 1}</span>
            {s}
          </button>
        ))}
      </nav>
      {step === 0 && <Lecture lesson={l} />}
      {step === 1 && <Dialogue lesson={l} />}
      {step === 2 && <LessonQuiz lesson={l} next={() => setStep(3)} />}
      {step === 3 && <Expression lesson={l} onDone={() => setStep(4)} />}
      {step === 4 && (
        <section className="stack card">
          <div className="eyebrow">À retenir</div>
          <h2>合上笔记，回想本课要点</h2>
          <ul>
            {l.summary.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <div className="cl-tips">
            <p>
              课堂练习 · {attempts.filter(Boolean).length} / {l.practice.length}{' '}
              题已答，最近一次答对 {attempts.filter((a) => a?.correct).length} 题。
            </p>
            <p>主动表达 · {expressed ? '已完成自评' : '待写作并自评'}</p>
          </div>
          <p>
            {done
              ? '已完成本课，重学不会重复布置作业。'
              : '完成课堂练习与主动表达后，系统将布置课后作业。答错的题目会保留在复习中心。'}
          </p>
          {done ? (
            <a href={'#/homework/' + l.id} className="btn primary">
              查看课后作业 <ArrowRight size={16} />
            </a>
          ) : !practiced ? (
            <button className="btn primary" onClick={() => setStep(2)}>
              去完成课堂练习
            </button>
          ) : !expressed ? (
            <button className="btn primary" onClick={() => setStep(3)}>
              去完成主动表达
            </button>
          ) : (
            <button className="btn primary" onClick={finish}>
              完成本课，前往作业 <ArrowRight size={16} />
            </button>
          )}
        </section>
      )}
      <div className="card">
        <Note id={l.id} title={l.title} />
      </div>
      <footer className="between">
        {step > 0 ? (
          <button className="btn" onClick={() => setStep(step - 1)}>
            <ArrowLeft size={16} />
            上一步
          </button>
        ) : (
          <span />
        )}
        {step < 2 && (
          <button className="btn primary" onClick={() => setStep(step + 1)}>
            {step ? '开始课堂练习' : '学习词汇与对话'}
            <ArrowRight size={16} />
          </button>
        )}
      </footer>
    </article>
  )
}

function Library({ phonics }: { phonics: boolean }) {
  const { state } = useStore()
  const [saved, setSaved] = useState(false)
  const [term, setTerm] = useState('')
  const [opened, setOpened] = useState('')
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
  const results = lessons
    .filter((l) => (l.level === 'A0') === phonics)
    .flatMap((l) => l.points.map((p) => ({ l, p })))
    .filter(
      ({ l, p }) =>
        (!saved || state.favorites.includes(p.id)) &&
        normalize(
          [
            l.title,
            l.fr,
            p.title,
            p.rule,
            p.examples.flat().join(' '),
            p.contrast,
            p.mistake,
            p.table?.flat().join(' '),
          ].join(' '),
        ).includes(normalize(term.trim())),
    )
  return (
    <div className="stack">
      <header>
        <div className="eyebrow">{phonics ? 'Phonétique' : 'Grammaire'}</div>
        <h1>{phonics ? '语音与拼读' : '语法知识库'}</h1>
      </header>
      <div className="between">
        <label className="cl-search">
          <Search size={18} />
          <input
            type="search"
            aria-label="搜索知识点"
            value={term}
            placeholder="搜索知识点、规则和例句"
            onChange={(e) => setTerm(e.target.value)}
          />
        </label>
        <button
          className={'btn' + (saved ? ' primary' : '')}
          aria-pressed={saved}
          onClick={() => setSaved(!saved)}
        >
          <Bookmark size={16} />
          只看收藏
        </button>
      </div>
      <div className="between muted">
        <span>
          {phonics ? 'A0' : 'A1'} · {results.length} 个知识点
        </span>
        <a href={phonics ? '#/practice/grammar' : '#/practice/phonics'} className="row">
          {phonics ? '语法知识库' : '语音与拼读'}
          <ArrowRight size={16} />
        </a>
      </div>
      {!results.length && (
        <p className="card muted">没有符合条件的知识点，请更换关键词或查看全部。</p>
      )}
      {results.map(({ l, p }) => {
        const open = opened === p.id
        const mistakes = state.attempts.filter((a) => a.exercise.topic === p.id && !a.correct)
        return (
          <section className="card stack cl-knowledge" key={p.id}>
            <div className="row">
              <button
                className="cl-open-point cl-expand"
                aria-expanded={open}
                onClick={() => setOpened(open ? '' : p.id)}
              >
                <div>
                  <span className="eyebrow">
                    {code(l)} · {l.title}
                  </span>
                  <h3>{p.title}</h3>
                </div>
                {open ? <ChevronDown size={19} /> : <ChevronRight size={19} />}
              </button>
              <Favorite id={p.id} />
            </div>
            {open && (
              <>
                <Point lesson={l} point={p} />
                <div className="between">
                  <a href={lessonUrl(l)} className="btn small">
                    <BookOpen size={16} />
                    关联课程
                  </a>
                  {!!mistakes.length && (
                    <a className="row" href="#/review">
                      {mistakes.length} 次答错 · 前往复习 <ArrowRight size={16} />
                    </a>
                  )}
                </div>
                <h3>专项练习</h3>
                <Quiz
                  source="practice"
                  lessonId={l.id}
                  exercises={l.practice.filter((q) => q.topic === p.id)}
                />
                <details>
                  <summary className="cl-sum">
                    主动表达与自评 <ChevronDown size={18} />
                  </summary>
                  <Expression lesson={l} />
                </details>
              </>
            )}
          </section>
        )
      })}
    </div>
  )
}

function Writing() {
  const [selected, setSelected] = useState(
    lessons.find((l) => l.level === 'A1')?.id ?? lessons[0].id,
  )
  const lesson = lessons.find((l) => l.id === selected)!
  return (
    <div className="stack">
      <header>
        <div className="eyebrow">Expression écrite</div>
        <h1>写作与表达</h1>
      </header>
      <label>
        课堂表达任务
        <select value={selected} onChange={(e) => setSelected(e.target.value)}>
          {lessons.map((l) => (
            <option key={l.id} value={l.id}>
              {code(l)} · {l.title}
            </option>
          ))}
        </select>
      </label>
      <Expression key={lesson.id} lesson={lesson} />
      <Note id={lesson.id + '-writing'} title={lesson.title + ' · 写作反思'} />
    </div>
  )
}

export default function Classroom({ mode, id }: { mode: string; id?: string }) {
  const lesson = lessons.find((l) => l.id === id)
  return (
    <div className="classroom" key={mode}>
      {mode === 'lesson' && lesson ? (
        <LessonView key={id} lesson={lesson} />
      ) : mode === 'grammar' || mode === 'phonics' ? (
        <Library phonics={mode === 'phonics'} />
      ) : mode === 'reading' || mode === 'humanities' ? (
        <Reader humanities={mode === 'humanities'} />
      ) : mode === 'writing' ? (
        <Writing />
      ) : (
        <Catalog id={id} />
      )}
    </div>
  )
}
