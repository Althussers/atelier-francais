import { useRef, useState } from 'react'
import { BookOpenText, Check, ChevronDown, Import, Languages, Trash2 } from 'lucide-react'
import { readings, type ReadingMaterial } from './ClassTexts'
import { allWords } from '../content/vocab'
import { Speak } from '../components/Audio'
import { Favorite, Note, Quiz } from '../components/Study'
import { useStore } from '../data/store'

const prefix = 'reading-import-'
const maxLength = 20000
const historyKey = (id: string) => 'reading-history-' + id
const termKey = (id: string, token: string) => 'reading-term-' + id + '-' + token
const headword = (s: string) => s.normalize('NFC').toLowerCase().replaceAll('’', "'")

function ImportText({ close }: { close: (id?: string) => void }) {
  const { update } = useStore()
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [notice, setNotice] = useState('')
  const lines = text
    .trim()
    .split(/\r?\n/)
    .filter((l) => l.trim())
  const valid = title.trim() && text.trim() && lines.length <= 300 && text.length <= maxLength
  return (
    <form
      className="card stack"
      onSubmit={(e) => {
        e.preventDefault()
        if (!valid) return
        const id = prefix + crypto.randomUUID()
        const at = Date.now()
        update((s) => ({
          ...s,
          notes: [...s.notes, { id, body: text.trim(), title: title.trim(), at }],
        }))
        close(id)
      }}
    >
      <h2>导入私人阅读材料</h2>
      <p>请使用原创、公版或获授权的篇章。文本将保存为学习笔记，开启同步后也会随笔记同步。</p>
      <label>
        篇名
        <input maxLength={120} required value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label>
        选择纯文本文件（可选）
        <input
          type="file"
          accept=".txt,text/plain"
          onChange={async (e) => {
            const file = e.currentTarget.files?.[0]
            if (!file) return
            try {
              if (file.size > maxLength * 4) throw Error()
              const body = await file.text()
              if (body.includes('\uFFFD') || body.includes('\0')) throw Error()
              setText(body)
              if (!title) setTitle(file.name.replace(/\.txt$/i, '').slice(0, 120))
              setNotice('')
            } catch {
              setNotice('无法读取文件，请选择较短的 UTF-8 纯文本。')
            }
          }}
        />
      </label>
      <label>
        每行一句，可用制表符将法语原文与自备译文分隔。
        <textarea
          required
          rows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="在这里粘贴法语原文…"
        />
      </label>
      <p className="muted">
        {text.length} / {maxLength} 字符 · {lines.length} / 300 行
      </p>
      {notice && <p role="alert">{notice}</p>}
      <div className="between">
        <button type="button" className="btn" onClick={() => close()}>
          取消
        </button>
        <button className="btn primary" type="submit" disabled={!valid}>
          保存并阅读
        </button>
      </div>
    </form>
  )
}

function TextView({ article: a, remove }: { article: ReadingMaterial; remove: () => void }) {
  const { state, update } = useStore()
  const [translated, translate] = useState(false)
  const [parsed, parse] = useState(false)
  const [word, lookUp] = useState('')
  const [active, setActive] = useState(-1)
  const [confirm, setConfirm] = useState(false)
  const definitions = new Map(allWords(state.customWords).map((w) => [headword(w.fr), w]))
  const terms = a.terms ?? []
  const contextual = terms.find(([fr]) => headword(fr) === headword(word))
  const found = definitions.get(headword(word))
  const ipa = contextual?.[1] || found?.ipa
  const meaning = contextual?.[2] || (found && found.pos + ' · ' + found.zh)
  const remembered = terms.filter(([fr]) => state.favorites.includes(termKey(a.id, fr)))
  const known = state.drafts[historyKey(a.id)]
  const termsByKey = new Map(terms.map((t) => [headword(t[0]), t]))
  const lookupRef = useRef<HTMLDivElement>(null)
  function select(token: string, index: number) {
    lookUp(token)
    setActive(index)
    requestAnimationFrame(() => lookupRef.current?.scrollIntoView({ block: 'nearest' }))
  }
  function tokens(line: string, index: number) {
    const start = a.focus ? line.indexOf(a.focus) : -1
    // Keep multi-word entries together without building patterns from user content.
    const multi = terms.map((t) => t[0]).filter((t) => t.includes(' '))
    const pieces = line.split(/([\p{L}\p{M}]+(?:-[\p{L}\p{M}]+)*)/gu)
    let offset = 0
    const children = []
    for (let i = 0; i < pieces.length; i++) {
      let s = pieces[i]
      const phrase = multi.find((t) => line.startsWith(t, offset))
      if (phrase && s && i % 2) {
        while (s.length < phrase.length && i + 1 < pieces.length) s += pieces[++i]
      }
      const focus = parsed && start >= 0 && offset >= start && offset < start + a.focus!.length
      const key = headword(s)
      const indexed = termsByKey.has(key) || definitions.has(key)
      children.push(
        i % 2 ? (
          <button
            key={i}
            className={'cl-token' + (indexed ? ' defined' : '') + (focus ? ' focus' : '')}
            onClick={() => select(s, index)}
            aria-pressed={active === index && word === s}
          >
            {s}
          </button>
        ) : (
          s
        ),
      )
      offset += s.length
    }
    return children
  }
  return (
    <article className="stack">
      <section className="card stack cl-text">
        <header>
          <div className="row muted">
            {a.level && <span className="tag">{a.level}</span>}
            {a.source}
          </div>
          <h2 lang="fr">{a.fr}</h2>
          {a.domain !== '导入' && <p>{a.title}</p>}
        </header>
        <div className="row">
          {a.lines.some(([, zh]) => zh) && (
            <button
              className="btn small"
              aria-pressed={translated}
              onClick={() => translate(!translated)}
            >
              <Languages size={16} />
              {translated ? '隐藏译文' : '双语对照'}
            </button>
          )}
          {a.syntax && (
            <button className="btn small" aria-pressed={parsed} onClick={() => parse(!parsed)}>
              <BookOpenText size={16} />
              {parsed ? '收起精读' : '句法精读'}
            </button>
          )}
          <span className="muted cl-small">点词查义 · 虚线标出已收录词</span>
        </div>
        <div>
          {a.lines.map(([fr, zh], i) => (
            <div key={i}>
              <div className="cl-sentence">
                <div className="cl-expand">
                  <div lang="fr">{tokens(fr, i)}</div>
                  {translated && zh && <p className="muted">{zh}</p>}
                </div>
                <Speak text={fr} />
              </div>
              {active === i && (
                <div className="cl-tips" aria-live="polite" ref={lookupRef}>
                  <div className="between">
                    <div className="row">
                      <Speak text={word} />
                      <b className="fr">{word}</b>
                      {ipa && <span>/{ipa}/</span>}
                      {contextual ? (
                        <Favorite id={termKey(a.id, contextual[0])} />
                      ) : found ? (
                        <Favorite id={found.id} />
                      ) : null}
                    </div>
                    <button className="btn small" onClick={() => setActive(-1)}>
                      收起
                    </button>
                  </div>
                  <p>{meaning || '本地词库尚未收录此写法，可将查到的含义记入笔记。'}</p>
                  {!contextual && found && (
                    <p className="muted">词汇收藏会保存在专项训练的词库中。</p>
                  )}
                  {!meaning && (
                    <Note id={'reading-word-' + a.id + '-' + word} title={a.title + ' · ' + word} />
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
        {parsed && (
          <div className="cl-tips">
            <strong>句法精读</strong>
            <p>{a.syntax}</p>
          </div>
        )}
        {terms.length > 0 && (
          <details>
            <summary className="cl-sum">
              篇章词汇 · 已收藏 {remembered.length} / {terms.length}
              <ChevronDown size={16} />
            </summary>
            {terms.map(([fr, ipa, zh]) => (
              <div className="row cl-example" key={fr}>
                <Speak text={fr} />
                <div className="cl-expand">
                  <b className="fr">{fr}</b> /{ipa}/<p>{zh}</p>
                </div>
                <Favorite id={termKey(a.id, fr)} />
              </div>
            ))}
          </details>
        )}
      </section>
      {a.question && (
        <section className="stack">
          <h2>阅读理解</h2>
          <Quiz source="practice" exercises={[a.question]} />
        </section>
      )}
      <section className="card stack">
        <h3>阅读手记</h3>
        <p>试用一句法语概括这段文字，再写下值得反复推敲的词句。</p>
        <Note id={'reading-note-' + a.id} title={a.title + ' · 阅读手记'} />
        <div className="between">
          <button
            className="btn"
            onClick={() => {
              const stamp = String(Date.now())
              update((s) => ({ ...s, drafts: { ...s.drafts, [historyKey(a.id)]: stamp } }))
            }}
          >
            <Check size={16} />
            {known ? '更新阅读日期' : '标记已读'}
          </button>
          {known && (
            <span className="muted">上次读完于 {new Date(+known).toLocaleDateString('zh-CN')}</span>
          )}
        </div>
        {a.domain === '导入' &&
          (confirm ? (
            <div className="stack">
              <p>确定删除这篇导入的原文吗？单独添加的批注和阅读手记将保留在学习档案中。</p>
              <div className="row">
                <button className="btn" onClick={() => setConfirm(false)}>
                  取消
                </button>
                <button className="btn" onClick={remove}>
                  确认删除原文
                </button>
              </div>
            </div>
          ) : (
            <button className="btn small" onClick={() => setConfirm(true)}>
              <Trash2 size={16} />
              删除原文
            </button>
          ))}
      </section>
    </article>
  )
}

export default function Reader({ humanities }: { humanities: boolean }) {
  const { state, update } = useStore()
  const saved: ReadingMaterial[] = state.notes
    .filter((n) => n.id.startsWith(prefix))
    .map((n) => ({
      id: n.id,
      title: n.title,
      fr: n.title,
      domain: '导入',
      source: '私人阅读材料',
      lines: n.body
        .split(/\r?\n/)
        .filter((l) => l.trim())
        .map((l) => {
          const [fr, zh] = l.trim().split('\t')
          return [fr, zh || '']
        }),
    }))
  const all = [...readings.filter((r) => r.domain === (humanities ? '人文' : '日常')), ...saved]
  const [selected, setSelected] = useState(all[0].id)
  const [adding, setAdding] = useState(false)
  const article = all.find((a) => a.id === selected) ?? all[0]
  return (
    <div className="stack">
      <header className="between">
        <div>
          <div className="eyebrow">{humanities ? 'Bibliothèque' : 'Lecture'}</div>
          <h1>{humanities ? '人文阅读' : '阅读训练'}</h1>
        </div>
        {!adding && (
          <button className="btn" onClick={() => setAdding(true)}>
            <Import size={16} />
            导入文章
          </button>
        )}
      </header>
      {adding ? (
        <ImportText
          close={(id) => {
            setAdding(false)
            if (id) setSelected(id)
          }}
        />
      ) : (
        <>
          <select
            value={article.id}
            aria-label="选择阅读材料"
            onChange={(e) => setSelected(e.target.value)}
          >
            {all.map((a) => (
              <option key={a.id} value={a.id}>
                {a.level || '导入'} · {a.title}
                {state.drafts[historyKey(a.id)] ? '　✓ 已读' : ''}
              </option>
            ))}
          </select>
          <TextView
            key={article.id}
            article={article}
            remove={() => {
              update((s) => {
                const drafts = { ...s.drafts }
                delete drafts[historyKey(article.id)]
                return { ...s, drafts, notes: s.notes.filter((n) => n.id !== article.id) }
              })
              setSelected(all[0].id)
            }}
          />
        </>
      )}
    </div>
  )
}
