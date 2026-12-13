import {
  ArrowRight,
  ChevronRight,
  SlidersHorizontal,
  BookOpen,
  Headphones,
  Layers3,
  ClipboardPen,
  Clock3,
  Check,
  AudioLines,
  RotateCcw,
  BookA,
  CalendarDays,
  Sun,
  Moon,
  GraduationCap,
  Feather,
} from 'lucide-react'
import { lessons, courses } from '../content/lessons'
import { useStore } from '../data/store'
import { results } from '../data/grading'
import { reviewItems } from '../data/review'
import { Speak } from '../components/Audio'
import { useState, useEffect } from 'react'
import { listRecordings } from '../components/recordingDb'
import { Plan } from './Settings'
import './home.css'

const quotes = [
  ['Petit à petit, l’oiseau fait son nid.', '积少成多，水滴石穿。'],
  ['Après la pluie, le beau temps.', '雨过天晴。'],
  ['Il n’est jamais trop tard pour bien faire.', '做好事永远不嫌晚。'],
  ['Qui cherche trouve.', '用心寻找，终会找到。'],
  ['Vouloir, c’est pouvoir.', '有志者，事竟成。'],
  ['La nuit porte conseil.', '睡一觉，明天再作决定。'],
  ['L’union fait la force.', '团结就是力量。'],
]
export function Home({ dark, toggle }: { dark: boolean; toggle: () => void }) {
  const { state: s } = useStore()
  const [planning, showPlan] = useState(false)
  const now = new Date(),
    today = new Date().setHours(0, 0, 0, 0)
  const [quote, zh] = quotes[now.getDay()]
  const current =
    lessons.find((l) => l.id === s.lastLesson && !s.completed[l.id]) ??
    lessons.find((l) => !s.completed[l.id]) ??
    lessons.at(-1)!
  const started = s.progress[current.id] != null
  const course = courses.find((c) => c.level === current.level)!
  const target = lessons.find((l) => l.id === s.lastLesson && s.completed[l.id] >= today) ?? current
  const [recorded, setRecorded] = useState(false)
  useEffect(() => {
    if (s.settings.minutes > 60)
      void listRecordings()
        .then((rows) => setRecorded(rows.some((r) => r.at >= today)))
        .catch(() => {})
  }, [s.settings.minutes, today])
  const pending = s.assignments
    .filter((a) => !a.id.startsWith('exam-') && !results(s, a.id).done)
    .sort((a, b) => a.due - b.due)
  const review = reviewItems(s.attempts)
  const due = review.filter((i) => i.due <= Date.now())
  const studied = Math.floor(
    s.sessions.filter((i) => i.at >= today).reduce((sum, t) => sum + t.seconds, 0) / 60,
  )
  const n = s.settings.minutes,
    wordCount = s.settings.newWords
  const wordToday = new Set(
    s.attempts
      .filter((a) => a.exercise.topic.startsWith('word-') && a.at >= today)
      .map((a) => a.exercise.topic),
  ).size
  const nr = now.getDay() || 7
  const lessonHref = '#/lesson/' + current.id
  const tasks = [
    ...pending.map((a) => ({
      icon: ClipboardPen,
      label: a.due < today ? '补交作业' : '课后作业',
      detail: a.title,
      href: '#/homework/' + a.id,
      time: a.exercises.length * 2,
      color: 'terracotta',
      done: false,
    })),
    ...(due.length
      ? [
          {
            icon: RotateCcw,
            label: '到期复习',
            detail:
              due.filter((i) => i.topic.startsWith('word-')).length +
              ' 个词汇 · ' +
              due.filter((i) => !i.topic.startsWith('word-')).length +
              ' 个其他知识点',
            href: '#/review',
            time: Math.min(due.length, s.settings.reviewLimit || due.length) * 2,
            color: 'sky',
            done: false,
          },
        ]
      : []),
    {
      icon: BookOpen,
      label: '系统课程',
      detail: target.title,
      href: '#/lesson/' + target.id,
      time: target.minutes,
      color: 'mint',
      done: !!s.completed[target.id],
    },
    ...(wordCount
      ? [
          {
            icon: Layers3,
            label: '词汇学习',
            detail: wordCount + ' 个基础词汇',
            href: '#/practice/words',
            time: Math.ceil(wordCount * 1.5),
            color: 'sand',
            done: wordToday >= wordCount,
          },
        ]
      : []),
    {
      icon: Headphones,
      label: '听力训练',
      detail: target.level + ' 分级精听',
      href: '#/practice/listening/' + target.id,
      time: 10,
      color: 'sky',
      done: s.attempts.some((a) => a.at >= today && a.listening && a.lessonId === target.id),
    },
    {
      icon: Feather,
      label: '单词默写',
      detail: '本课核心词汇',
      href: '#/practice/dictation/' + target.id,
      time: 10,
      color: 'terracotta',
      done: target.words.every((w) =>
        s.attempts.some(
          (a) =>
            a.at >= today &&
            a.exercise.topic === 'word-' + w &&
            a.exercise.skill === 'recall' &&
            a.correct,
        ),
      ),
    },
    {
      icon: AudioLines,
      label: '口语训练',
      detail: '朗读与跟读',
      href: '#/practice/speaking',
      time: 10,
      color: 'mint',
      done: recorded,
    },
  ]
  let minutes = 0
  const planned = tasks.filter((t, i) => {
    const show =
      i === 0 || minutes < n || t.href.startsWith('#/lesson/') || t.href.startsWith('#/homework/')
    if (show) minutes += t.time
    return show
  })
  return (
    <div className="home">
      <header className="welcome between">
        <div className="row">
          <h1 lang="fr">Bonjour !</h1>
          <Sun className="morning" size={29} />
          <span className="date">
            <CalendarDays size={17} />
            {now.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' })}
          </span>
        </div>
        <div className="row">
          <button
            className="btn small"
            onClick={() => showPlan(!planning)}
            aria-expanded={planning}
          >
            <SlidersHorizontal size={16} />
            调整计划
          </button>
          <button className="icon-btn" onClick={toggle} aria-label={dark ? '浅色模式' : '深色模式'}>
            {dark ? <Sun size={21} /> : <Moon size={21} />}
          </button>
        </div>
      </header>
      {planning && <Plan onClose={() => showPlan(false)} />}
      <section className="hero">
        <div className="hero-copy">
          <div className="row lesson-kicker">
            <span>
              <GraduationCap size={17} />
              {course.level} · {course.title}
            </span>
            <i />第 {current.id.slice(-2)} 课
          </div>
          <h2>{current.title}</h2>
          <p lang="fr">{current.fr}</p>
          <div className="row lesson-meta">
            <Clock3 size={16} />
            {current.minutes} 分钟
            <b /> <BookA size={17} />
            {current.words.length} 个核心词汇
          </div>
          <a className="btn primary" href={lessonHref}>
            {s.completed[current.id]
              ? '重温课程'
              : started
                ? '继续学习'
                : target !== current
                  ? '学习下一课'
                  : '开始学习'}{' '}
            <ArrowRight size={18} />
          </a>
        </div>
      </section>
      <div className="home-grid">
        <section className="card tasks">
          <div className="between">
            <h2>今日任务</h2>
            <span className="muted small">预计 {minutes} 分钟</span>
          </div>
          {planned.map((t) => (
            <a className="task" key={t.href} href={t.href}>
              <span className={'task-icon ' + t.color}>
                <t.icon size={22} />
              </span>
              <div>
                <strong>{t.label}</strong>
                <small>{t.detail}</small>
              </div>
              {t.done ? (
                <span className="tag">
                  <Check size={14} />
                  已完成
                </span>
              ) : (
                <small>{t.time} 分钟</small>
              )}
              <ChevronRight size={17} />
            </a>
          ))}
          <a className="extra" href="#/practice">
            全部专项训练 <ArrowRight size={15} />
          </a>
        </section>
        <div className="stack home-right">
          <section className="card today">
            <div className="between">
              <h2>学习进度</h2>
              <a className="icon-btn" href="#/profile" aria-label="查看学习档案">
                <ChevronRight size={18} />
              </a>
            </div>
            <div className="between goal">
              <span>今日已学</span>
              <div>
                <strong>{studied}</strong> / {n} 分钟
              </div>
            </div>
            <div
              role="progressbar"
              aria-label="今日学习时长"
              aria-valuemin={0}
              aria-valuemax={n}
              aria-valuenow={Math.min(studied, n)}
              className="meter"
            >
              <div style={{ width: Math.min(100, (studied / n) * 100) + '%' }} />
            </div>
            <div className="week">
              {Array.from('一二三四五六日', (w, i) => {
                const d = new Date(today)
                d.setDate(d.getDate() - nr + 1 + i)
                const end = new Date(d)
                end.setDate(end.getDate() + 1)
                const sec = s.sessions
                  .filter((t) => t.at >= +d && t.at < +end)
                  .reduce((sum, t) => sum + t.seconds, 0)
                return (
                  <div
                    key={w}
                    className={nr === i + 1 ? 'current' : ''}
                    title={Math.floor(sec / 60) + ' 分钟'}
                  >
                    {w}
                    <span className={sec >= n * 60 ? 'met' : sec ? 'some' : ''}>
                      {sec >= n * 60 ? <Check size={14} /> : d.getDate()}
                    </span>
                  </div>
                )
              })}
            </div>
          </section>
          <section className="card quote">
            <div className="between">
              <div className="row">
                <span aria-hidden>“</span>每日一句
              </div>
              <Speak text={quote} />
            </div>
            <blockquote lang="fr">{quote}</blockquote>
            <p>{zh}</p>
          </section>
        </div>
      </div>
      {!!s.attempts.length && (
        <section className="card stack">
          <div className="between">
            <h2>最近学习</h2>
            <a href="#/review" className="btn small">
              {review.filter((i) => !i.last.correct).length} 个薄弱点 <ArrowRight size={15} />
            </a>
          </div>
          {s.attempts
            .slice()
            .sort((a, b) => b.at - a.at)
            .slice(0, 3)
            .map((a) => (
              <div className="between" key={a.id}>
                <span>{a.exercise.prompt}</span>
                <small className="muted">
                  {a.correct ? '正确' : '需复习'} · {new Date(a.at).toLocaleString('zh-CN')}
                </small>
              </div>
            ))}
        </section>
      )}
    </div>
  )
}
