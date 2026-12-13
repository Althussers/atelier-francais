import { createRoot } from 'react-dom/client'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import {
  House,
  BookOpen,
  BookOpenText,
  AudioLines,
  ClipboardList,
  History,
  LibraryBig,
  ChartNoAxesColumn,
  Settings as Cog,
  Menu,
  Moon,
  Sun,
  ChevronRight,
  Headphones,
  Mic,
  Languages,
  Layers,
  Feather,
  SpellCheck,
  BookA,
  CloudOff,
  Database,
} from 'lucide-react'
import { submitPaper } from './data/grading'
import { StoreProvider, useStore } from './data/store'
import './base.css'
import './shell.css'
import { Home } from './pages/Home'
import Settings from './pages/Settings'
const Classroom = lazy(() => import('./pages/Classroom'))
const Speech = lazy(() => import('./pages/Speech'))
const Words = lazy(() => import('./pages/Words'))
const Assessment = lazy(() => import('./pages/Assessment'))
const Records = lazy(() => import('./pages/Records'))

const links = [
  ['', '今日学习', House],
  ['courses', '系统课程', BookOpen],
  ['practice', '专项训练', AudioLines],
  ['homework', '作业与考试', ClipboardList],
  ['review', '复习中心', History],
  ['humanities', '人文阅读', LibraryBig],
  ['profile', '学习档案', ChartNoAxesColumn],
  ['settings', '设置', Cog],
] as const
const practice = [
  ['phonics', '语音与拼读', '从字母组合到连读与节奏', AudioLines],
  ['grammar', '语法知识库', '规则、对比与语境应用', BookOpenText],
  ['words', '词汇学习', '查词、收藏与主动回忆', Layers],
  ['dictation', '默写与背诵', '听写、拼写与渐隐提示', SpellCheck],
  ['verbs', '动词变位', '按时态、人称练习变位', Languages],
  ['listening', '听力训练', '盲听、听写与精听核对', Headphones],
  ['speaking', '口语训练', '录音跟读与情景表达', Mic],
  ['reading', '分级阅读', '查词、精读与理解检测', BookA],
  ['writing', '写作与表达', '独立表达与范例对照', Feather],
] as const
function Practice() {
  return (
    <div className="stack">
      <div>
        <div className="eyebrow">Entraînement</div>
        <h1>专项训练</h1>
      </div>
      <div className="grid3">
        {practice.map(([path, label, desc, Icon], i) => (
          <a key={path} className="card stack choice-link" href={'#/practice/' + path}>
            <div className="between">
              <span className={'task-icon ' + ['mint', 'sand', 'terracotta', 'sky'][i % 4]}>
                <Icon />
              </span>
              <ChevronRight size={19} />
            </div>
            <div>
              <h3>{label}</h3>
              <p className="muted">{desc}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}
function Page({ page, id, sub }: { page: string; id?: string; sub?: string }) {
  if (page === 'practice') {
    if (!id) return <Practice />
    if (['listening', 'speaking'].includes(id)) return <Speech mode={id} />
    if (['words', 'dictation', 'verbs'].includes(id)) return <Words mode={id} />
    return <Classroom mode={id} id={sub} />
  }
  if (['courses', 'lesson', 'humanities'].includes(page)) return <Classroom mode={page} id={id} />
  if (page === 'settings') return <Settings />
  if (page === 'review' || page === 'profile') return <Records mode={page} />
  if (page === 'homework' || page === 'exams') return <Assessment mode={page} id={id} />
  return (
    <a href="#/" className="btn">
      返回今日学习
    </a>
  )
}

function useStudyClock(route: string) {
  const { update } = useStore()
  const save = useRef(update)
  save.current = update
  useEffect(() => {
    const [area, mode] = route.split('/')
    if (
      !['lesson', 'humanities', 'review', 'homework', 'exams'].includes(area) &&
      !(area === 'practice' && mode)
    )
      return
    let at = Date.now(),
      active = at,
      seconds = 0,
      visible = !document.hidden,
      id = crypto.randomUUID()
    function append(end: number, delta: number) {
      seconds += delta / 1000
      const session = { at: end, id, page: route, seconds: Math.floor(seconds) }
      if (session.seconds > 0)
        save.current((s) => ({
          ...s,
          sessions: [...s.sessions.filter((t) => t.id !== id), session],
        }))
    }
    function tick() {
      const now = Date.now(),
        delta = now - at
      const midnight = new Date(now).setHours(0, 0, 0, 0)
      const counting = visible && now - active < 120000 && delta > 0 && delta < 30000
      if (at < midnight) {
        if (counting) append(midnight - 1, midnight - at)
        seconds = 0
        id = crypto.randomUUID()
      }
      if (counting) append(now, now - Math.max(at, midnight))
      visible = !document.hidden
      at = now
    }
    const activity = () => {
      active = Date.now()
    }
    const timer = setInterval(tick, 10000)
    const events = ['pointerdown', 'keydown', 'scroll', 'input']
    events.forEach((name) => window.addEventListener(name, activity))
    document.addEventListener('visibilitychange', tick)
    window.addEventListener('pagehide', tick)
    return () => {
      clearInterval(timer)
      tick()
      events.forEach((name) => window.removeEventListener(name, activity))
      document.removeEventListener('visibilitychange', tick)
      window.removeEventListener('pagehide', tick)
    }
  }, [route])
}
function Shell() {
  const { state, update, syncStatus, persistence } = useStore()
  const [route, setRoute] = useState(location.hash.slice(2)),
    [open, setOpen] = useState(false)
  const [page, id, sub] = route.split('/')
  const section = page === 'lesson' ? 'courses' : page === 'exams' ? 'homework' : page
  const label = links.find((l) => l[0] === section)?.[1]
  const [prefersDark, prefer] = useState(matchMedia('(prefers-color-scheme:dark)').matches)
  const dark = state.settings.theme === 'dark' || (state.settings.theme === 'auto' && prefersDark)
  const toggle = () =>
    update((s) => ({ ...s, settings: { ...s.settings, theme: dark ? 'light' : 'dark' } }))
  useStudyClock(route)
  useEffect(() => {
    const exam = state.assignments
      .filter(
        (a) => a.id.startsWith('exam-') && !state.submissions.some((r) => r.assignmentId === a.id),
      )
      .sort((a, b) => a.due - b.due)[0]
    if (!exam) return
    const timer = window.setTimeout(
      () => update((s) => submitPaper(s, exam, 0, Math.max(Date.now(), exam.due))),
      Math.max(0, exam.due - Date.now()),
    )
    return () => clearTimeout(timer)
  }, [state.assignments, state.submissions, update])
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme:dark)')
    const load = () => {
      setRoute(location.hash.slice(2))
      setOpen(false)
      window.scrollTo(0, 0)
    }
    const theme = () => prefer(media.matches)
    const keyboard = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('hashchange', load)
    media.addEventListener('change', theme)
    window.addEventListener('keydown', keyboard)
    return () => {
      window.removeEventListener('hashchange', load)
      media.removeEventListener('change', theme)
      window.removeEventListener('keydown', keyboard)
    }
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document.title = (label || '学习') + ' · Atelier Français'
  }, [dark, label])
  const link = (l: (typeof links)[number]) => {
    const [path, name, Icon] = l
    return (
      <a
        key={path}
        href={'#/' + path}
        aria-current={section === path ? 'page' : undefined}
        onClick={() => setOpen(false)}
      >
        <Icon size={20} />
        {name}
      </a>
    )
  }
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
      >
        直接进入学习区
      </a>
      {open && <button aria-label="关闭菜单" onClick={() => setOpen(false)} className="scrim" />}
      <aside className={'sidebar ' + (open ? 'open' : '')}>
        <a className="brand" href="#/" onClick={() => setOpen(false)}>
          <img src="./mark.svg" alt="" />
          <span>
            Atelier
            <br />
            Français
          </span>
        </a>
        <nav aria-label="主导航">{links.map(link)}</nav>
        <div className="bookshop" />
        <a href="#/settings" className="storage">
          {persistence === 'error' ? <CloudOff size={16} /> : <Database size={15} />}
          {persistence === 'error' ? '保存异常' : syncStatus}
        </a>
      </aside>
      <div className="workspace">
        {page && (
          <div className="breadcrumbs between no-print">
            <div className="row">
              <a href="#/" aria-label="今日学习">
                <House size={17} />
              </a>
              <ChevronRight size={14} />
              <a href={'#/' + section}>{label}</a>
              {(page === 'lesson' || (page === 'practice' && id)) && (
                <>
                  <ChevronRight size={14} />
                  <span>{page === 'lesson' ? '课堂' : practice.find((t) => t[0] === id)?.[1]}</span>
                </>
              )}
            </div>
            <button
              className="icon-btn"
              onClick={toggle}
              aria-label={dark ? '浅色模式' : '深色模式'}
            >
              {dark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        )}
        <main id="main" tabIndex={-1}>
          {persistence === 'error' && <p role="alert">未能保存本地数据，请先到设置导出备份。</p>}
          <Suspense fallback={<p role="status">正在加载…</p>}>
            {!page ? (
              <Home dark={dark} toggle={toggle} />
            ) : (
              <Page key={route} page={page} id={id} sub={sub} />
            )}
          </Suspense>
        </main>
      </div>
      <nav className="bottom-nav" aria-label="移动导航">
        {[links[0], links[1], links[2], links[4]].map(link)}
        <button onClick={() => setOpen(!open)} aria-expanded={open}>
          <Menu size={21} />
          更多
        </button>
      </nav>
    </>
  )
}
createRoot(document.getElementById('root')!).render(
  <StoreProvider>
    <Shell />
  </StoreProvider>,
)
