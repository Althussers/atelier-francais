import { useState } from 'react'
import { ArrowRight, ArrowLeft, AudioLines, RefreshCw } from 'lucide-react'
import { lessons } from '../content/lessons'
import type { Exercise, ExerciseAttempt, Lesson } from '../types'
import { Recorder, RecordingHistory, Speak } from '../components/Audio'
import { Recognition } from '../components/Recognition'
import { Feedback, Question } from '../components/Study'
import { makeAttempt } from '../data/grading'
import { useStore } from '../data/store'

const listenModes = ['听力理解', '逐句听写', '全文听写']
const speakModes = ['逐句跟读', '课文朗读', '单词练读', '情景表达', '听后复述']
const rates = [0.65, 0.8, 1, 1.15]

export default function Speech({ mode }: { mode: string }) {
  const listening = mode === 'listening'
  const options = listening ? listenModes : speakModes
  const { state } = useStore()
  const requested = location.hash.split('/')[3]
  const initial =
    lessons.find((l) => l.id === requested) ||
    lessons.find((l) => l.id === state.lastLesson) ||
    lessons[0]
  const [lesson, setLesson] = useState(initial)
  const [method, setMethod] = useState('')
  const currentMethod = options.includes(method) ? method : options[0]
  const [pos, setPos] = useState(0)
  const [cycle, setCycle] = useState(0)
  const passage = lesson.dialogue.map(([fr]) => fr).join(' ')
  const questions = lesson.practice.filter((q) => q.audio)
  const lineByLine = currentMethod === '逐句听写' || currentMethod === '逐句跟读'
  const count = lineByLine
    ? lesson.dialogue.length
    : currentMethod === '单词练读'
      ? lesson.words.length
      : currentMethod === '听力理解'
        ? questions.length
        : 1
  const nextLesson = lessons[(lessons.indexOf(lesson) + 1) % lessons.length]
  function jump(l: Lesson) {
    setLesson(l)
    setPos(0)
  }
  function next() {
    if (pos < count - 1) setPos(pos + 1)
    else jump(nextLesson)
  }
  const nextLabel = pos < count - 1 ? '下一条' : nextLesson === lessons[0] ? '回到第一课' : '下一课'
  const row = lesson.dialogue[pos]
  const text =
    currentMethod === '情景表达'
      ? lesson.model
      : currentMethod === '单词练读'
        ? lesson.words[pos]
        : lineByLine
          ? row[0]
          : passage
  const item: Exercise =
    currentMethod === '听力理解'
      ? questions[pos]
      : {
          id: 'ear-' + lesson.id + '-' + (lineByLine ? pos : 'full'),
          topic: 'listening-' + lesson.id,
          audio: text,
          prompt: lineByLine ? '写下你听到的句子。' : '按顺序写下完整对话。',
          answers: [text],
          skill: 'recall',
          explanation:
            (lineByLine ? row[1] : lesson.dialogue.map(([, zh]) => zh).join(' ')) +
            ' ' +
            lesson.readingTip,
        }
  const key = [lesson.id, currentMethod, pos, cycle].join('-')
  const navigation = (
    <div className="between">
      <button type="button" className="btn small" onClick={() => setCycle(cycle + 1)}>
        <RefreshCw size={15} />
        重新练习
      </button>
      <div className="row">
        {pos > 0 && (
          <button type="button" className="btn" onClick={() => setPos(pos - 1)}>
            <ArrowLeft size={16} />
            上一条
          </button>
        )}
        <button type="button" className="btn primary" onClick={next}>
          {nextLabel}
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  )
  return (
    <div className="stack af-speech">
      <div>
        <span className="eyebrow">{listening ? 'Compréhension orale' : 'Production orale'}</span>
        <h1>{listening ? '听力训练' : '口语训练'}</h1>
        <p className="muted">
          {listening
            ? '先听大意，再听细节。提交后可查看原文并跟读。'
            : '选一个短句练习节奏，再试着用自己的话表达。录音自评不会计为发音得分。'}
        </p>
      </div>
      <section className="card stack">
        <div className="row af-toolbar">
          <label>
            课程素材
            <select
              value={lesson.id}
              onChange={(e) => jump(lessons.find((l) => l.id === e.target.value)!)}
            >
              {lessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.level} · {l.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            练习方式
            <select
              value={currentMethod}
              onChange={(e) => {
                setMethod(e.target.value)
                setPos(0)
              }}
            >
              {options.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="between">
          <h2>{currentMethod}</h2>
          {count > 1 && (
            <span className="af-chip">
              {pos + 1} / {count}
            </span>
          )}
        </div>
        {listening ? (
          <Listener key={key} lesson={lesson} item={item} navigation={navigation} />
        ) : (
          <>
            <Speaker
              key={key}
              lesson={lesson}
              text={text}
              method={currentMethod}
              translation={row?.[1]}
            />
            {navigation}
          </>
        )}
      </section>
      {listening ? (
        <ListeningStats />
      ) : (
        <section className="card">
          <h2>朗读历史</h2>
          <RecordingHistory />
        </section>
      )}
    </div>
  )
}

function Listener({
  lesson,
  item,
  navigation,
}: {
  lesson: Lesson
  item: Exercise
  navigation: React.ReactNode
}) {
  const { update } = useStore()
  const [rate, setRate] = useState(1)
  const [repeats, setRepeats] = useState(1)
  const [heard, setHeard] = useState(0)
  const [answer, setAnswer] = useState('')
  const [result, setResult] = useState<ExerciseAttempt>()
  function submit() {
    if (result || !answer.trim() || !heard) return
    const attempt = {
      ...makeAttempt(item, answer, 'practice', lesson.id),
      listening: { rate, repeats: heard },
    }
    update((s) => ({ ...s, attempts: [...s.attempts, attempt] }))
    setResult(attempt)
  }
  function categorize(issue: string) {
    if (!result?.listening) return
    const next = { ...result, listening: { ...result.listening, issue } }
    update((s) => ({ ...s, attempts: s.attempts.map((a) => (a.id === next.id ? next : a)) }))
    setResult(next)
  }
  return (
    <>
      <div className="af-listen">
        <Speak
          rate={rate}
          repeat={repeats}
          text={item.audio!}
          onPlayed={() => setHeard((n) => n + repeats)}
          label={heard ? '再听一遍' : '播放听力'}
        />
        <label>
          语速
          <select
            value={rate}
            onChange={(e) => {
              setHeard(0)
              setRate(Number(e.target.value))
            }}
          >
            {rates.map((r) => (
              <option key={r} value={r}>
                {r}×
              </option>
            ))}
          </select>
        </label>
        <label>
          连续播放
          <select value={repeats} onChange={(e) => setRepeats(Number(e.target.value))}>
            {[1, 2, 3, 5].map((n) => (
              <option key={n} value={n}>
                {n} 次
              </option>
            ))}
          </select>
        </label>
      </div>
      {result ? (
        <>
          <Feedback attempt={result} />
          {!result.correct && (
            <label>
              这次卡在哪里？{' '}
              <select
                value={result.listening?.issue || ''}
                onChange={(e) => categorize(e.target.value)}
              >
                <option value="">记录原因（可选）</option>
                {['没听清发音', '词汇不熟悉', '句法理解困难', '没记住细节', '拼写不熟练'].map(
                  (t) => (
                    <option key={t}>{t}</option>
                  ),
                )}
              </select>
            </label>
          )}
          <details>
            <summary>跟读这段原文</summary>
            <Recorder text={item.audio!} />
          </details>
          {navigation}
        </>
      ) : (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
        >
          <Question q={{ ...item, audio: undefined }} answer={answer} setAnswer={setAnswer} />
          {item.id.startsWith('ear-') && (
            <small className="muted">忽略大小写和句读标点。保留重音符号、连字符和省音撇号。</small>
          )}
          <div className="row">
            <button type="submit" className="btn primary" disabled={!answer.trim() || !heard}>
              提交答案
            </button>
            <small className="muted">
              {heard ? '已完整播放 ' + heard + ' 次' : '请先完整听一遍'}
            </small>
          </div>
        </form>
      )}
    </>
  )
}

function ListeningStats() {
  const { state } = useStore()
  const heard = state.attempts.filter((a) => a.listening)
  return (
    <section className="card stack">
      <h2>听力记录</h2>
      {!heard.length && (
        <p className="muted">提交后，这里会按提交前最后一次完整播放的语速统计答对题数。</p>
      )}
      <div className="row">
        {rates.map((rate) => {
          const records = heard.filter((a) => a.listening?.rate === rate)
          return records.length ? (
            <span className="af-chip" key={rate}>
              {rate}×　答对 {records.filter((a) => a.correct).length} / {records.length} 题
            </span>
          ) : null
        })}
      </div>
      {heard
        .slice(-5)
        .reverse()
        .map((a) => (
          <div key={a.id} className="between">
            <span>
              {lessons.find((l) => l.id === a.lessonId)?.title} · {a.listening?.rate}×
            </span>
            <small className="muted">
              {new Date(a.at).toLocaleDateString()} ·{' '}
              {a.correct ? '正确' : a.listening?.issue || '待订正'}
            </small>
          </div>
        ))}
    </section>
  )
}

function Speaker({
  lesson,
  text,
  method,
  translation,
}: {
  lesson: Lesson
  text: string
  method: string
  translation?: string
}) {
  const prompt = method === '情景表达',
    retell = method === '听后复述'
  const [show, setShow] = useState(!prompt && !retell)
  return (
    <>
      {prompt && <p>{lesson.output}</p>}
      {retell && (
        <div className="row">
          <Speak text={text} label="听完整对话" />
          <p>听完后，不看原文，用法语复述人物和事件。</p>
        </div>
      )}
      {(prompt || retell) && (
        <div>
          <button
            type="button"
            className="btn small"
            onClick={() => setShow(!show)}
            aria-expanded={show}
          >
            {show ? '收起' : '查看'}
            {prompt ? '参考表达' : '对话原文'}
          </button>
        </div>
      )}
      {show && (
        <div className="af-line">
          <p lang="fr">{text}</p>
          {method === '逐句跟读' && <p className="muted">{translation}</p>}
          <div className="row">
            <Speak text={text} rate={0.7} label="慢速 0.7×" />
            <Speak text={text} repeat={3} label="连听三遍" />
          </div>
        </div>
      )}
      <Recorder text={prompt || retell ? '' : text} />
      {show && !prompt && !retell && <Recognition text={text} />}
      <div className="row">
        <AudioLines size={18} />
        <strong>朗读提示</strong>
      </div>
      <p className="muted">{lesson.readingTip}</p>
    </>
  )
}
