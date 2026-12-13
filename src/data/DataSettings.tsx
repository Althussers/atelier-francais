import { useRef, useState } from 'react'
import { Cloud, Download, RefreshCw, Trash2, Upload } from 'lucide-react'
import {
  clearRecordings,
  exportRecordings,
  restoreRecordings,
  validateRecordings,
} from '../components/recordingDb'
import { configured, signedIn, signIn, signOut } from './cloud'
import { useStore } from './store'
import { parseBackup } from './validate'
import { mergeBackup } from './records'

export default function DataSettings() {
  const { state, persistence, syncStatus, restore, clearProfile, synchronize } = useStore()
  const [audio, setAudio] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const openFile = useRef<HTMLInputElement>(null)

  async function run(task: () => Promise<void>) {
    setBusy(true)
    setMessage('')
    try {
      await task()
    } catch (e) {
      setMessage(
        e instanceof Error && e.name === 'Error'
          ? e.message
          : '操作未完成，请检查文件格式和可用存储空间。',
      )
    } finally {
      setBusy(false)
    }
  }
  async function download() {
    const data = {
      app: 'atelier-francais',
      version: 1,
      at: Date.now(),
      data: state,
      recordings: audio ? await exportRecordings() : undefined,
    }
    if (audio) validateRecordings(data.recordings)
    const link = document.createElement('a')
    const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }))
    link.href = url
    link.download = 'atelier-' + new Date().toISOString().slice(0, 10) + '.json'
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 60000)
    setMessage('已生成备份，请妥善保管下载的 JSON 文件。')
  }

  async function upload(file: File) {
    let b
    try {
      b = parseBackup(JSON.parse(await file.text()))
      if (b.recordings !== undefined) validateRecordings(b.recordings)
    } catch {
      throw Error('文件无效或版本不兼容。现有学习记录未修改。')
    }
    const warning = signedIn
      ? '将与当前账号合并并同步。备份将覆盖同一条笔记、草稿、词条、课程位置与设置。'
      : '将替换当前本机学习档案。'
    const recordings = b.recordings !== undefined ? '录音将按编号合并。' : '现有录音不变。'
    if (
      !confirm(
        '备份含 ' +
          b.data.attempts.length +
          ' 次作答、' +
          b.data.notes.length +
          ' 条笔记。' +
          warning +
          recordings +
          '确认导入吗？',
      )
    )
      return
    const data = signedIn ? mergeBackup(state, b.data) : b.data
    await restore(data)
    if (b.recordings !== undefined) {
      try {
        await restoreRecordings(b.recordings)
      } catch {
        throw Error('学习数据已恢复，录音未写入。请检查剩余空间后重试。')
      }
    }
    setMessage('备份已恢复。')
  }

  async function erase() {
    const warning = signedIn
      ? '永久清空此账号的云端学习数据及本机对应档案。其他设备下次联网也会清除旧学习数据。'
      : '永久清空当前本机学习档案。'
    if (
      prompt(warning + '本机此档案的录音也将删除。此操作无法撤销。请输入「清空」确认。') !== '清空'
    )
      return
    await clearProfile()
    try {
      await clearRecordings()
    } catch {
      alert('学习档案已清空，但录音未能删除。请在口语训练中检查。')
    }
    location.reload()
  }

  return (
    <section className="card stack" aria-labelledby="backup-heading">
      <div className="between">
        <h2 id="backup-heading">数据与备份</h2>
        <span className="tag">
          {persistence === 'saved'
            ? '本机已保存'
            : persistence === 'saving'
              ? '正在保存'
              : '本机保存失败'}
        </span>
      </div>
      <p className="muted">
        进度、作业、笔记、词库和设置可导出为
        JSON。备份不加密。清除浏览器数据或更换网址前，请先导出。
      </p>
      <label className="row">
        <input
          type="checkbox"
          style={{ width: 'auto' }}
          checked={audio}
          onChange={(e) => setAudio(e.target.checked)}
        />
        备份中包含本机录音（文件较大）
      </label>
      <div className="row">
        <button className="btn" disabled={busy} onClick={() => run(download)}>
          <Download size={17} />
          导出备份
        </button>
        <button className="btn" disabled={busy} onClick={() => openFile.current?.click()}>
          <Upload size={17} />
          导入备份
        </button>
        <input
          hidden
          style={{ display: 'none' }}
          type="file"
          accept=".json,application/json"
          aria-label="选择备份文件"
          ref={openFile}
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (file) void run(() => upload(file))
          }}
        />
      </div>
      {message && <p role="status">{message}</p>}
      <div style={{ borderTop: '1px solid var(--line)', paddingTop: 18 }} className="between">
        <h3 className="row">
          <Cloud size={19} />
          跨设备同步
        </h3>
        <small role="status">{syncStatus}</small>
      </div>
      {!configured ? (
        <p className="muted">此站点尚未配置 Supabase。可通过导出和导入备份在设备间迁移。</p>
      ) : (
        <>
          {signedIn ? (
            <div className="stack">
              <p className="muted">
                云端保存账号的学习记录、草稿、笔记、导入文章、词库与设置。录音只留在本机。退出将切回本机独立档案，此设备保留账号的离线副本。
              </p>
              <div className="row">
                <button className="btn" disabled={busy} onClick={() => run(synchronize)}>
                  <RefreshCw size={16} />
                  立即同步
                </button>
                <button className="btn" disabled={busy} onClick={() => run(signOut)}>
                  退出账号
                </button>
              </div>
            </div>
          ) : (
            <p className="muted">
              登录后切换到独立账号档案，自动同步进度、笔记、导入文章、作业、词库和设置，不上传录音。首次迁移请先导出备份，登录后再导入。仅在私人设备使用。
            </p>
          )}
          {(!signedIn || syncStatus.includes('过期')) && (
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault()
                const form = new FormData(e.currentTarget)
                void run(() => signIn(String(form.get('email')), String(form.get('password'))))
              }}
            >
              <div className="grid2">
                <label>
                  账号邮箱
                  <input type="email" name="email" required autoComplete="username" />
                </label>
                <label>
                  密码
                  <input type="password" name="password" required autoComplete="current-password" />
                </label>
              </div>
              <div>
                <button disabled={busy} className="btn primary">
                  登录并启用同步
                </button>
              </div>
            </form>
          )}
        </>
      )}
      <div style={{ borderTop: '1px solid var(--line)', paddingTop: 18 }}>
        <button
          className="btn small"
          style={{ color: 'var(--danger)' }}
          disabled={busy}
          onClick={() => run(erase)}
        >
          <Trash2 size={16} />
          {signedIn ? '清空云端和本机账号档案' : '清空本机档案'}
        </button>
      </div>
    </section>
  )
}
