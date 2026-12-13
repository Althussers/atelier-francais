import { useState } from 'react'
import { Check } from 'lucide-react'
import { useStore } from '../data/store'
import DataSettings from '../data/DataSettings'
import { VoiceSettings } from '../components/Audio'
import type { UserSettings } from '../types'

export function Plan({ onClose }: { onClose?: () => void }) {
  const { state, update } = useStore()
  const [saved, setSaved] = useState(false)
  return (
    <form
      className="card stack"
      onChange={() => setSaved(false)}
      onSubmit={(e) => {
        e.preventDefault()
        const f = new FormData(e.currentTarget)
        update((s) => ({
          ...s,
          settings: {
            ...s.settings,
            minutes: Number(f.get('minutes')),
            newWords: Number(f.get('newWords')),
            reviewLimit: Number(f.get('reviewLimit')),
            intensity: f.get('intensity') as UserSettings['intensity'],
          },
        }))
        setSaved(true)
        onClose?.()
      }}
    >
      <h2>每日学习计划</h2>
      <div
        className="grid2"
        key={[
          state.settings.minutes,
          state.settings.newWords,
          state.settings.reviewLimit,
          state.settings.intensity,
        ].join('-')}
      >
        {(
          [
            ['minutes', '学习时长（分钟）', 1, 480],
            ['newWords', '新词目标（个）', 0, 100],
            ['reviewLimit', '每轮复习上限（项）', 1, 200],
          ] as const
        ).map(([k, label, min, max]) => (
          <label key={k}>
            {label}
            <input
              style={{ width: '100%' }}
              name={k}
              required
              min={min}
              max={max}
              type="number"
              defaultValue={state.settings[k]}
            />
          </label>
        ))}
        <label>
          作业强度
          <select
            style={{ width: '100%' }}
            name="intensity"
            defaultValue={state.settings.intensity}
          >
            {['轻松', '标准', '强化'].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>
      <p className="muted">
        轻松模式保留本课作业，标准与强化模式会额外选取至多 1 道或 3
        道历史错题。可随时自由选课，计划不限制学习。
      </p>
      <div className="row">
        <button className="btn primary">
          <Check size={17} />
          保存计划
        </button>
        {onClose && (
          <button className="btn" type="button" onClick={onClose}>
            取消
          </button>
        )}
        {saved && <span role="status">已更新</span>}
      </div>
    </form>
  )
}
export default function Settings() {
  const { state, update } = useStore()
  return (
    <div className="stack">
      <div>
        <div className="eyebrow">Préférences</div>
        <h1>设置</h1>
      </div>
      <Plan />
      <section className="card between">
        <h2>外观</h2>
        <select
          aria-label="显示主题"
          value={state.settings.theme}
          onChange={(e) => {
            const theme = e.target.value as UserSettings['theme']
            update((s) => ({ ...s, settings: { ...s.settings, theme } }))
          }}
        >
          <option value="light">浅色模式</option>
          <option value="dark">深色模式</option>
          <option value="auto">跟随系统</option>
        </select>
      </section>
      <div className="card">
        <VoiceSettings />
      </div>
      <DataSettings />
    </div>
  )
}
