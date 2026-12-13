import { useState } from 'react'
import { ArrowRight, CalendarClock, Check, RefreshCcw } from 'lucide-react'
import { Favorite, Feedback, Note, Quiz } from '../components/Study'
import { lessons } from '../content/lessons'
import { allWords } from '../content/vocab'
import { wordQuestion } from '../content/wordTools'
import { reviewItems, masteryLabels } from '../data/review'
import { errorKind, results } from '../data/grading'
import { useStore } from '../data/store'
import type { Exercise, ReviewItem } from '../types'

const points = lessons.flatMap((l) => l.points.map((p) => ({ ...p, lesson: l.id })))
const pool = lessons.flatMap((l) => [...l.practice, ...l.homework])
const date = (n: number) =>
  new Date(n).toLocaleString('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
export default function Records({ mode }: { mode: string }) {
  const { state: s } = useStore()
  const words = allWords(s.customWords)
  const [query, search] = useState('')
  const [days, setDays] = useState(7)
  const [round, setRound] = useState<Exercise[]>([])
  const [tab, setTab] = useState('复习计划')
  const attempts = [...s.attempts].sort((a, b) => b.at - a.at)
  const items = reviewItems(attempts)
  const due = items.filter((i) => i.due <= Date.now())
  const wrong = attempts.filter((a) => !a.correct)
  const name = (id: string) =>
    words.find((w) => w.id === id)?.fr ??
    points.find((p) => p.id === id)?.title ??
    lessons.find((l) => l.id === id)?.title ??
    id.replace(/^reading-term-.*-/, '').replace(/^verb-/, '变位 · ')
  const link = (id: string) =>
    id.startsWith('word-')
      ? '#/practice/words'
      : id.startsWith('reading-')
        ? '#/humanities'
        : id.startsWith('verb-')
          ? '#/practice/verbs'
          : '#/lesson/' + (points.find((p) => p.id === id)?.lesson || id)
  function recommend(i: ReviewItem) {
    const q = i.last.exercise
    if (!i.last.correct) return q
    const word = words.find((w) => w.id === i.topic)
    if (word) return wordQuestion(word, q.options ? '中译法' : '法译中选义', words)
    const seen = new Set(attempts.map((a) => a.exercise.id))
    const alternatives = pool.filter((x) => x.topic === i.topic && x.id !== q.id)
    return (
      alternatives.find((x) => !seen.has(x.id)) ?? alternatives[i.stage % alternatives.length] ?? q
    )
  }
  function begin(qs: Exercise[]) {
    setRound(qs.slice(0, Math.max(1, s.settings.reviewLimit)))
    window.scrollTo(0, 0)
  }
  if (mode === 'review')
    return (
      <div className="stack">
        <div>
          <div className="eyebrow">Révision</div>
          <h1>复习中心</h1>
        </div>
        {round.length ? (
          <>
            <div className="between">
              <h2>本轮复习</h2>
              <button className="btn small" onClick={() => setRound([])}>
                结束本轮
              </button>
            </div>
            <Quiz exercises={round} source="review" onFinish={() => setRound([])} />
          </>
        ) : (
          <>
            <section className="card stack">
              <div className="between">
                <h2 className="row">
                  <CalendarClock size={24} />
                  到期复习 · {due.length} 项
                </h2>
                {due.length > 0 ? (
                  <button className="btn primary" onClick={() => begin(due.map(recommend))}>
                    开始复习 <ArrowRight size={16} />
                  </button>
                ) : items.length ? (
                  <button className="btn" onClick={() => begin(items.map(recommend))}>
                    提前练习
                  </button>
                ) : (
                  <a className="btn primary" href="#/courses">
                    选择课程
                  </a>
                )}
              </div>
              <p>
                {due.length
                  ? '优先订正原题。其他知识点会尽量换用不同题型。'
                  : items.length
                    ? '下一次复习在 ' + date(items[0].due) + '。'
                    : '完成一次练习后，这里会显示第一次复习时间。'}
              </p>
              <details>
                <summary>如何安排复习？</summary>
                <p className="muted">
                  同一知识点有错题时立即复习，逐题订正后从 1 天开始。到期答对后依次间隔
                  3、7、14、30、60、120
                  天。提前做对不跳级。长期稳定掌握还需识别、回忆、输出与迁移证据，并在长间隔后再次完成输出或迁移。
                </p>
              </details>
            </section>
            <div className="row">
              {['复习计划', '错题记录', '历史抽查'].map((t) => (
                <button
                  className={'btn ' + (t === tab ? 'primary' : '')}
                  key={t}
                  onClick={() => setTab(t)}
                >
                  {t}
                  {t === '错题记录' ? ' · ' + wrong.length : ''}
                </button>
              ))}
            </div>
            {tab === '复习计划' &&
              items.map((i) => {
                const history = attempts.filter((a) => a.exercise.topic === i.topic)
                return (
                  <section key={i.topic} className="card stack">
                    <div className="between">
                      <div>
                        <span className="tag">
                          {i.last.correct ? masteryLabels[i.mastery] : '需要订正'}
                        </span>
                        <h3>{name(i.topic)}</h3>
                        <small className="muted">
                          {i.due <= Date.now() ? '已到期' : date(i.due) + ' 复习'}
                        </small>
                      </div>
                      <button className="btn small" onClick={() => begin([recommend(i)])}>
                        单项练习
                      </button>
                    </div>
                    <details>
                      <summary>作答历史 · {history.length}</summary>
                      {history.map((a) => (
                        <p key={a.id}>
                          {date(a.at)}　{a.exercise.prompt}　{a.correct ? '✓' : errorKind(a)}
                        </p>
                      ))}
                    </details>
                  </section>
                )
              })}
            {tab === '错题记录' &&
              (!wrong.length ? (
                <p className="muted">目前没有错题。</p>
              ) : (
                wrong.map((a) => (
                  <section key={a.id} className="card stack">
                    <div className="between">
                      <small>
                        {date(a.at)} · {name(a.exercise.topic)}
                      </small>
                      {attempts.find((x) => x.exercise.id === a.exercise.id)?.correct && (
                        <span className="tag">
                          <Check size={14} />
                          已订正
                        </span>
                      )}
                    </div>
                    <h3>{a.exercise.prompt}</h3>
                    {a.exercise.context && <p>{a.exercise.context}</p>}
                    <Feedback attempt={a} />
                    <div className="row">
                      <button className="btn" onClick={() => begin([a.exercise])}>
                        <RefreshCcw size={16} />
                        重练原题
                      </button>
                      {pool.some((q) => q.topic === a.exercise.topic && q.id !== a.exercise.id) && (
                        <button
                          className="btn"
                          onClick={() =>
                            begin(
                              pool.filter(
                                (q) => q.topic === a.exercise.topic && q.id !== a.exercise.id,
                              ),
                            )
                          }
                        >
                          同知识点练习
                        </button>
                      )}
                    </div>
                  </section>
                ))
              ))}
            {tab === '历史抽查' && (
              <section className="card stack">
                <p>从曾经答对的题中随机抽取最多 10 题，不重复计入新课进度。</p>
                <div>
                  <button
                    className="btn"
                    disabled={!attempts.some((a) => a.correct)}
                    onClick={() => {
                      const qs = [
                        ...new Map(
                          attempts.filter((a) => a.correct).map((a) => [a.exercise.id, a.exercise]),
                        ).values(),
                      ]
                      begin(
                        qs
                          .map((q) => ({ q, n: Math.random() }))
                          .sort((a, b) => a.n - b.n)
                          .slice(0, 10)
                          .map((x) => x.q),
                      )
                    }}
                  >
                    开始抽查
                  </button>
                </div>
              </section>
            )}
          </>
        )}
      </div>
    )
  const from = new Date()
  from.setHours(0, 0, 0, 0)
  from.setDate(from.getDate() - days + 1)
  const recent = attempts.filter((a) => a.at >= +from)
  const sessions = s.sessions.filter((a) => a.at >= +from)
  const assignments = s.assignments.filter((a) => a.created >= +from && !a.id.startsWith('exam-'))
  const stats = [
    ['学习分钟', Math.floor(sessions.reduce((sum, t) => sum + t.seconds, 0) / 60)],
    ['完成课程', Object.values(s.completed).filter((at) => at >= +from).length],
    [
      '练习词汇',
      new Set(
        recent.filter((a) => a.exercise.topic.startsWith('word-')).map((a) => a.exercise.topic),
      ).size,
    ],
    ['答对 / 作答', recent.filter((a) => a.correct).length + ' / ' + recent.length],
    [
      '完成 / 布置作业',
      assignments.filter((a) => results(s, a.id).done).length + ' / ' + assignments.length,
    ],
    [
      '测验交卷',
      s.submissions.filter((r) => r.at >= +from && r.assignmentId.startsWith('exam-')).length,
    ],
  ]
  const matches = (str: string) => str.toLowerCase().includes(query.trim().toLowerCase())
  const notes = s.notes.filter((n) => matches(n.title + ' ' + n.body)).sort((a, b) => b.at - a.at)
  const favs = s.favorites.filter((f) => matches(name(f)))
  return (
    <div className="stack">
      <div className="between">
        <div>
          <div className="eyebrow">Carnet de bord</div>
          <h1>学习档案</h1>
        </div>
        <select aria-label="报告时段" value={days} onChange={(e) => setDays(+e.target.value)}>
          <option value={1}>今天</option>
          <option value={7}>近 7 天</option>
          <option value={30}>近 30 天</option>
        </select>
      </div>
      <div className="grid3">
        {stats.map(([label, n]) => (
          <div key={label} className="card">
            <small className="muted">{label}</small>
            <h2>{n}</h2>
          </div>
        ))}
      </div>
      <section className="card stack">
        <div className="between">
          <h2>练习记录</h2>
          <a className="btn small" href="#/review">
            到期复习 · {due.length}
          </a>
        </div>
        {recent.length === 0 ? (
          <p className="muted">所选时段还没有作答记录。</p>
        ) : (
          <>
            <div className="row">
              {[...new Set(recent.filter((a) => !a.correct).map(errorKind))].map((k) => (
                <span className="tag" key={k}>
                  {k} · {recent.filter((a) => errorKind(a) === k).length}
                </span>
              ))}
            </div>
            {recent.slice(0, 12).map((a) => (
              <details key={a.id}>
                <summary>
                  {date(a.at)}　{a.exercise.prompt}　{a.correct ? '✓' : '✗'}
                </summary>
                <Feedback attempt={a} />
              </details>
            ))}
          </>
        )}
        <small className="muted">
          以本机日期分组。学习时长只计算学习页面的前台活动，连续两分钟无操作暂停计时。答对数包含订正和复练。
        </small>
      </section>
      <input
        type="search"
        placeholder="搜索笔记、标签与收藏"
        aria-label="搜索笔记、标签与收藏"
        value={query}
        onChange={(e) => search(e.target.value)}
      />
      <section className="card stack">
        <h2>个人笔记 · {notes.length}</h2>
        {!notes.length && (
          <p className="muted">在课程、阅读或语法条目中记笔记，使用 #标签 归类。</p>
        )}
        {notes.map((n) => (
          <details key={n.id}>
            <summary>
              {n.title} · {date(n.at)}
            </summary>
            <p style={{ whiteSpace: 'pre-wrap' }}>{n.body}</p>
            <Note id={n.id} title={n.title} />
          </details>
        ))}
      </section>
      <section className="card stack">
        <h2>我的收藏 · {favs.length}</h2>
        {!favs.length && <p className="muted">点击课程或词条旁的星标，随时回看。</p>}
        {favs.map((id) => (
          <div className="between" key={id}>
            <a href={link(id)}>
              {name(id)} <ArrowRight size={15} />
            </a>
            <Favorite id={id} />
          </div>
        ))}
      </section>
    </div>
  )
}
