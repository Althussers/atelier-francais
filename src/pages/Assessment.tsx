import { useEffect, useState } from 'react'
import { ArrowRight, Plus, Printer, Timer, CheckCircle2, ArrowLeft } from 'lucide-react'
import { lessons } from '../content/lessons'
import { useStore } from '../data/store'
import { results, draftKey, submitPaper } from '../data/grading'
import type { Assignment, ExerciseAttempt } from '../types'
import { Question, Feedback } from '../components/Study'

const date = (at: number) => new Date(at).toLocaleDateString('zh-CN')
const time = (seconds: number) =>
  Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
const localDate = () => {
  const d = new Date()
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
export default function Assessment({ mode, id }: { mode: string; id?: string }) {
  const { state, update } = useStore()
  const exam = mode === 'exams'
  const [create, setCreate] = useState(false)
  const [unit, setUnit] = useState(state.lastLesson || lessons[0].id)
  const lesson = lessons.find((l) => l.id === unit)
  const pool = lesson
    ? [...lesson.practice, ...lesson.homework]
    : lessons.filter((l) => l.level === unit).flatMap((l) => l.practice)
  const tasks = state.assignments
    .filter((a) => a.id.startsWith('exam-') === exam)
    .sort((a, b) => b.created - a.created)
  const selected = tasks.find((t) => t.id === id)
  if (selected) return <Paper task={selected} exam={exam} />
  return (
    <div className="stack">
      <div className="between">
        <div>
          <div className="eyebrow">Devoirs et bilans</div>
          <h1>作业与考试</h1>
        </div>
        <button className="btn primary" onClick={() => setCreate(!create)}>
          <Plus size={18} />
          {exam ? '创建测验' : '添加作业'}
        </button>
      </div>
      <nav aria-label="作业与考试" className="row">
        <a className={'btn ' + (!exam ? 'primary' : '')} href="#/homework">
          课后作业
        </a>
        <a className={'btn ' + (exam ? 'primary' : '')} href="#/exams">
          限时测验
        </a>
      </nav>
      {create && (
        <form
          className="card stack"
          onSubmit={(e) => {
            e.preventDefault()
            const f = new FormData(e.currentTarget)
            const created = Date.now(),
              id = (exam ? 'exam-' : 'manual-') + crypto.randomUUID()
            const chosen = pool.slice()
            for (let n = chosen.length - 1; n > 0; n--) {
              const i = Math.floor(Math.random() * (n + 1))
              ;[chosen[n], chosen[i]] = [chosen[i], chosen[n]]
            }
            const task = {
              id,
              created,
              lessonId: unit,
              title: lesson?.title ?? unit + ' 综合练习',
              due: exam
                ? created + Number(f.get('minutes')) * 60000
                : new Date(f.get('date') + 'T23:59:59').getTime(),
              exercises: chosen.slice(0, Number(f.get('amount'))),
            }
            update((s) => ({ ...s, assignments: [...s.assignments, task] }))
            location.hash = '#/' + mode + '/' + id
          }}
        >
          <h2>{exam ? '限时测验' : '自选作业'}</h2>
          <p className="muted">
            从已发布题库中随机抽题。
            {exam
              ? '开始后持续计时。时间到自动提交，关闭应用时会在下次打开时结算。仅供自测，不代表 DELF 等级。'
              : '提交后可以逐题订正。'}
          </p>
          <label>
            范围　
            <select value={unit} onChange={(e) => setUnit(e.target.value)}>
              {['A0', 'A1']
                .filter((level) => lessons.some((l) => l.level === level))
                .map((l) => (
                  <option key={l} value={l}>
                    {l} 综合
                  </option>
                ))}
              {lessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.level} · {l.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            题数　
            <input
              type="number"
              name="amount"
              required
              min="1"
              max={pool.length}
              defaultValue={Math.min(pool.length, 5)}
            />{' '}
            / {pool.length}
          </label>
          {exam ? (
            <label>
              分钟　
              <input type="number" name="minutes" min={1} max={120} required defaultValue={10} />
            </label>
          ) : (
            <label>
              截止日期　
              <input
                type="date"
                name="date"
                required
                min={localDate()}
                defaultValue={localDate()}
              />
            </label>
          )}
          <div className="row">
            <button className="btn primary">{exam ? '开始测验' : '生成作业'}</button>
            <button type="button" className="btn" onClick={() => setCreate(false)}>
              取消
            </button>
          </div>
        </form>
      )}
      {!tasks.length && !create && (
        <section className="card stack">
          <h2>{exam ? '按课程或等级自测' : '完成一课，领取作业'}</h2>
          <p className="muted">
            {exam
              ? '选择范围、题数与时间，在规定时间内独立作答。结果仅供个人复习。'
              : '完成课堂练习和主动表达后，系统会根据本课目标和历史错题生成作业。也可以手动添加作业。'}
          </p>
          <div>
            {exam ? (
              <button className="btn" onClick={() => setCreate(true)}>
                设置测验
              </button>
            ) : (
              <a className="btn" href="#/courses">
                选择课程 <ArrowRight size={16} />
              </a>
            )}
          </div>
        </section>
      )}
      {tasks.map((t) => {
        const { done, submissions, byId } = results(state, t.id)
        const submitted = !!submissions.length
        const label = exam
          ? submitted
            ? '已交卷'
            : '进行中'
          : done
            ? '已完成'
            : submitted
              ? '待订正'
              : t.due < Date.now()
                ? '已逾期'
                : '待提交'
        return (
          <a key={t.id} href={'#/' + mode + '/' + t.id} className="card choice-link between">
            <div className="stack" style={{ gap: 6 }}>
              <div className="row">
                <span className="tag">{label}</span>
                <h3>{t.title}</h3>
              </div>
              <small className="muted">
                {exam
                  ? date(t.created) + ' · ' + time((t.due - t.created) / 1000)
                  : '截止 ' + date(t.due)}
                　
                {submitted
                  ? '已答对 ' + [...byId.values()].filter((a) => a.correct).length + ' / '
                  : ''}
                {t.exercises.length} 题
              </small>
            </div>
            <ArrowRight size={19} />
          </a>
        )
      })}
    </div>
  )
}

function Paper({ task: t, exam }: { task: Assignment; exam: boolean }) {
  const { state, update } = useStore()
  const { submissions, byId, done } = results(state, t.id)
  const submitted = !!submissions.length
  const [correcting, correct] = useState(false)
  const [remaining, setRemaining] = useState(Math.max(0, Math.ceil((t.due - Date.now()) / 1000)))
  const writing = !submitted || correcting
  const qs = t.exercises.filter((q) => !correcting || !byId.get(q.id)?.correct)
  const key = (id: string) => draftKey(t.id, id)
  const answer = (id: string) => state.drafts[key(id)] || ''
  const ready = qs.length > 0 && qs.every((q) => answer(q.id).trim())
  const count = [...byId.values()].filter((a) => a.correct).length
  function submit() {
    update((s) => submitPaper(s, t, submissions.length))
    correct(false)
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    if (submitted || !exam) return
    const id = setInterval(
      () => setRemaining(Math.max(0, Math.ceil((t.due - Date.now()) / 1000))),
      500,
    )
    return () => clearInterval(id)
  }, [submitted, exam, t.due])

  const groups = (items: ExerciseAttempt[]) =>
    ['听力', '阅读', '辨析', '拼写与表达'].map((label, i) => {
      const part = items.filter(
        (a) => (a.exercise.audio ? 0 : a.exercise.context ? 1 : a.exercise.options ? 2 : 3) === i,
      )
      return part.length ? (
        <span key={label} className="tag">
          {label} {part.filter((a) => a.correct).length}/{part.length}
        </span>
      ) : null
    })
  return (
    <div className="stack">
      <div className="between no-print">
        <a className="row" href={exam ? '#/exams' : '#/homework'}>
          <ArrowLeft size={17} />
          返回{exam ? '测验' : '作业'}列表
        </a>
        <button className="btn small" onClick={() => print()}>
          <Printer size={16} />
          {writing ? '打印试卷' : '打印答案与解析'}
        </button>
      </div>
      <div>
        <div className="eyebrow">
          {exam ? '限时测验' : correcting ? '错题订正' : '课后作业'} · {qs.length} 题
        </div>
        <h1>{t.title}</h1>
      </div>
      {writing ? (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault()
            if (ready) submit()
          }}
        >
          {exam ? (
            <div
              className="row tag"
              style={{ position: 'sticky', top: 5, zIndex: 1, alignSelf: 'start' }}
            >
              <Timer size={18} />
              剩余 {time(remaining)}
            </div>
          ) : (
            <p className="muted">截止日期 {date(t.due)} · 答案自动保存为草稿，交卷后查看解析。</p>
          )}
          {qs.map((q, i) => (
            <div key={q.id} className="card">
              <Question
                q={q}
                index={i}
                answer={answer(q.id)}
                setAnswer={(value) =>
                  update((s) =>
                    exam && Date.now() >= t.due
                      ? s
                      : { ...s, drafts: { ...s.drafts, [key(q.id)]: value } },
                  )
                }
              />
            </div>
          ))}
          <div className="row">
            <button className="btn primary" disabled={!ready}>
              {exam ? '提交试卷' : correcting ? '提交订正' : '提交作业'}
            </button>
            <small className="muted">
              已答 {qs.filter((q) => answer(q.id).trim()).length} / {qs.length}
            </small>
          </div>
        </form>
      ) : (
        <>
          <section className="card stack">
            <div className="between">
              <h2 className="row">
                {done && <CheckCircle2 size={22} />}答对 {count} / {t.exercises.length} 题
              </h2>
              {!done && !exam ? (
                <button className="btn primary" onClick={() => correct(true)}>
                  开始订正
                </button>
              ) : (
                <a href="#/review" className="btn">
                  前往复习中心 <ArrowRight size={16} />
                </a>
              )}
            </div>
            {exam && (
              <p>
                用时{' '}
                {time(
                  (Math.min(t.due - t.created, Math.max(0, submissions[0].at - t.created)) / 1000) |
                    0,
                )}{' '}
                · 内部自测成绩
              </p>
            )}
            <div className="row">{groups([...byId.values()])}</div>
          </section>
          {t.exercises.map((q, i) => (
            <div className="card stack" key={q.id}>
              <h3>
                {i + 1}. {q.prompt}
              </h3>
              {q.context && <p>{q.context}</p>}
              {byId.has(q.id) && <Feedback attempt={byId.get(q.id)!} />}
            </div>
          ))}
          <details className="card">
            <summary>提交历史 · {submissions.length} 次</summary>
            {submissions.map((r) => (
              <div className="stack" style={{ marginTop: 16 }} key={r.id}>
                <strong>{new Date(r.at).toLocaleString('zh-CN')}</strong>
                {r.attempts.map((a) => (
                  <div key={a.id}>
                    {a.exercise.prompt}　{a.answer}　{a.correct ? '✓' : '✗'}
                  </div>
                ))}
              </div>
            ))}
          </details>
        </>
      )}
    </div>
  )
}
