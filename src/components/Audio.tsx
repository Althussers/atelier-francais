import { useEffect, useRef, useState } from 'react'
import { AudioLines, Download, Headphones, Mic, Play, Square, Trash2, Volume2 } from 'lucide-react'
import { useStore } from '../data/store'
import { frenchVoices, offlineVoice, stopPlayback, usePlayback } from './playback'
import {
  listRecordings,
  recordingsChanged,
  removeRecording,
  saveRecording,
  type VoiceRecording,
} from './recordingDb'
import './audio.css'

interface SpeakProps {
  text: string
  label?: string
  rate?: number
  repeat?: number
  className?: string
  onPlayed?: () => void
}

export function Speak({ text, label, rate = 1, repeat = 1, className = '', onPlayed }: SpeakProps) {
  const { play, stop, playing, problem } = usePlayback()
  useEffect(() => stop, [text, rate, repeat])
  const name = playing ? '停止播放' : label || '播放法语'
  return (
    <span className={'af-speaker no-print ' + className}>
      <button
        type="button"
        className={label ? 'btn small' : 'af-speak'}
        title={name}
        aria-label={name}
        aria-pressed={playing}
        onClick={(event) => {
          event.stopPropagation()
          if (playing) stop()
          else
            void play([text], rate, repeat).then((done) => {
              if (done) onPlayed?.()
            })
        }}
      >
        {playing ? <Square size={14} fill="currentColor" /> : <Volume2 size={17} />}
        {label && name}
      </button>
      {problem && <small role="alert">{problem}</small>}
    </span>
  )
}

export function VoiceSettings() {
  const { state, update } = useStore()
  const [voices, setVoices] = useState(frenchVoices)
  const choice = state.settings.voice
  useEffect(() => {
    const refresh = () => setVoices(frenchVoices())
    window.speechSynthesis?.addEventListener('voiceschanged', refresh)
    return () => window.speechSynthesis?.removeEventListener('voiceschanged', refresh)
  }, [])
  return (
    <section className="stack af-voice-settings">
      <h2>法语发音</h2>
      <div className="row">
        <select
          aria-label="法语语音"
          value={choice}
          onChange={(event) => {
            const voice = event.target.value
            update((s) => ({ ...s, settings: { ...s.settings, voice } }))
          }}
        >
          <option value="">自动选择 · {voices[0]?.name || '内置语音'}</option>
          <option value={offlineVoice}>内置语音 · Siwis (fr-FR)</option>
          {voices.map((v) => (
            <option key={v.voiceURI} value={v.voiceURI}>
              {v.name} ({v.lang})
            </option>
          ))}
          {choice && choice !== offlineVoice && !voices.some((v) => v.voiceURI === choice) && (
            <option value={choice}>所选语音在此设备不可用 · 自动选择</option>
          )}
        </select>
        <Speak label="试听" text="Bonjour !" />
      </div>
      <p className="muted">
        默认优先使用设备的本地法语语音。内置课程提供 Piper
        合成音，个别读音可能有偏差。自定义文本需安装系统法语语音。
      </p>
      <details>
        <summary>管理本机录音</summary>
        <RecordingHistory />
      </details>
    </section>
  )
}

const clock = (seconds: number) =>
  [Math.floor(seconds / 60), Math.floor(seconds % 60)]
    .map((t) => String(t).padStart(2, '0'))
    .join(':')
const stopTracks = (stream?: MediaStream) => stream?.getTracks().forEach((track) => track.stop())
const maxSeconds = 300

function useRecording(text: string) {
  const [latest, setLatest] = useState<VoiceRecording>()
  const [status, setStatus] = useState<'idle' | 'request' | 'record' | 'save'>('idle')
  const [seconds, setSeconds] = useState(0)
  const [warning, setWarning] = useState('')
  const token = useRef(0)
  const recorder = useRef<MediaRecorder | null>(null)
  const timer = useRef<number | undefined>(undefined)

  function release() {
    clearInterval(timer.current)
    const mr = recorder.current
    if (mr && mr.state !== 'inactive') mr.stop()
    stopTracks(mr?.stream)
    recorder.current = null
  }
  function stop() {
    release()
    stopPlayback()
    setStatus('save')
  }
  function cancel() {
    token.current++
    release()
    setStatus('idle')
  }
  useEffect(() => {
    setLatest(undefined)
    setStatus('idle')
    setWarning('')
    return () => {
      token.current++
      release()
    }
  }, [text])

  useEffect(() => {
    const id = latest?.id
    if (!id) return
    let stale = false
    function check() {
      listRecordings()
        .then((all) => {
          if (!stale)
            setLatest((active) => (active?.id === id ? all.find((v) => v.id === id) : active))
        })
        .catch(() => setWarning('无法检查录音，请下载后再离开。'))
    }
    window.addEventListener(recordingsChanged, check)
    return () => {
      stale = true
      window.removeEventListener(recordingsChanged, check)
    }
  }, [latest?.id])
  async function record(shadow?: () => void) {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setWarning('无法访问麦克风。请在 HTTPS 下使用支持录音的 Safari、Chrome 或 Firefox。')
      return
    }
    stopPlayback()
    setStatus('request')
    setSeconds(0)
    setWarning('')
    const run = ++token.current
    let stream: MediaStream | undefined
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (run !== token.current) {
        stopTracks(stream)
        return
      }
      const mimeType = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find(
        (type) => MediaRecorder.isTypeSupported?.(type),
      )
      const mr = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
      recorder.current = mr
      const chunks: Blob[] = []
      mr.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data)
      }
      mr.onerror = () => {
        if (run !== token.current) return
        cancel()
        setWarning('录音中断，请确认麦克风连接后重试。')
      }
      const started = performance.now()
      mr.onstop = async () => {
        stopTracks(stream)
        if (run !== token.current) return
        clearInterval(timer.current)
        setStatus('save')
        const blob = new Blob(chunks, { type: mr.mimeType || chunks[0]?.type || mimeType })
        if (!blob.size) {
          setWarning('录音过短或没有收到音频，请重新录制。')
          setStatus('idle')
          return
        }
        const entry = {
          id: crypto.randomUUID(),
          at: Date.now(),
          duration: (performance.now() - started) / 1000,
          text,
          blob,
        }
        setLatest(entry)
        try {
          await saveRecording(entry)
        } catch {
          if (run === token.current) setWarning('本机存储空间不足或不可用，离开前请下载这段录音。')
        } finally {
          if (run === token.current) setStatus('idle')
        }
      }
      mr.start()
      setStatus('record')
      timer.current = window.setInterval(() => {
        const elapsed = Math.floor((performance.now() - started) / 1000)
        setSeconds(elapsed)
        if (elapsed >= maxSeconds) stop()
      }, 250)
      shadow?.()
    } catch {
      stopTracks(stream)
      if (run === token.current) {
        setWarning('无法访问麦克风。请允许本站使用麦克风，检查设备是否被占用，然后重试。')
        setStatus('idle')
      }
    }
  }
  return { record, cancel, stop, status, warning, seconds, latest, setLatest }
}

function Clip({
  entry,
  onChange,
}: {
  entry: VoiceRecording
  onChange?: (v?: VoiceRecording) => void
}) {
  const { play, stop, playing, problem } = usePlayback()
  const [url, setUrl] = useState('')
  const [message, setMessage] = useState('')
  const { id, at, blob, rating, duration, text } = entry
  useEffect(() => {
    const src = URL.createObjectURL(blob)
    setUrl(src)
    return () => URL.revokeObjectURL(src)
  }, [blob])
  const ext = blob.type.includes('mp4') ? 'm4a' : blob.type.includes('ogg') ? 'ogg' : 'webm'
  return (
    <div className="af-clip">
      <div className="between">
        <small className="muted">
          {new Date(at).toLocaleString('zh-CN')} · {clock(duration)}
        </small>
        <div className="row">
          <a
            href={url}
            className="icon-btn"
            download={'atelier-' + at + '.' + ext}
            title="下载录音"
            aria-label="下载录音"
          >
            <Download size={16} />
          </a>
          <button
            type="button"
            className="icon-btn"
            aria-label="删除录音"
            title="删除录音"
            onClick={async () => {
              if (!window.confirm('永久删除本机上的这段录音？')) return
              stop()
              try {
                await removeRecording(id)
                onChange?.()
              } catch {
                setMessage('删除失败，请重试。')
              }
            }}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
      {url && (
        <audio
          controls
          src={url}
          preload="metadata"
          aria-label="录音回放"
          onPlay={stopPlayback}
          onError={() => setMessage('浏览器不支持此录音格式，请下载后播放。')}
        />
      )}
      <div className="row">
        <button
          type="button"
          className="btn small"
          onClick={() => (playing ? stop() : void play([blob]))}
        >
          {playing ? <Square size={15} /> : <Play size={15} />}
          {playing ? '停止播放' : '播放录音'}
        </button>
        {text && (
          <button type="button" className="btn small" onClick={() => void play([text, blob])}>
            <Headphones size={15} />
            示范与录音对比
          </button>
        )}
        <label>
          自评{' '}
          <select
            aria-label="录音自评"
            value={rating || ''}
            onChange={async (event) => {
              const updated = {
                ...entry,
                rating: (event.target.value || undefined) as VoiceRecording['rating'],
              }
              try {
                await saveRecording(updated)
                onChange?.(updated)
              } catch {
                setMessage('自评保存失败，请重试。')
              }
            }}
          >
            <option value="">待评价</option>
            <option>再练一次</option>
            <option>基本流畅</option>
            <option>轻松完成</option>
          </select>
        </label>
      </div>
      {(problem || message) && <small role="alert">{problem || message}</small>}
    </div>
  )
}

export function Recorder({ text }: { text: string }) {
  const { record, cancel, stop, status, warning, seconds, latest, setLatest } = useRecording(text)
  const shadow = usePlayback()
  return (
    <div className="af-recorder no-print">
      <div className="row">
        {status === 'idle' && (
          <>
            <button type="button" className="btn primary" onClick={() => void record()}>
              <Mic size={17} />
              {latest ? '重新录音' : '开始录音'}
            </button>
            {text && (
              <>
                <Speak text={text} label="听示范" />
                <button
                  type="button"
                  className="btn"
                  onClick={() => void record(() => void shadow.play([text], 0.85))}
                >
                  <AudioLines size={17} />
                  影子跟读
                </button>
              </>
            )}
          </>
        )}
        {status === 'request' && (
          <>
            <span role="status">请允许麦克风访问</span>
            <button type="button" className="btn small" onClick={cancel}>
              取消
            </button>
          </>
        )}
        {status === 'record' && (
          <>
            <button type="button" className="btn af-stop" onClick={stop}>
              <Square fill="currentColor" size={14} />
              结束录音
            </button>
            <span role="timer">{clock(seconds)} / 05:00</span>
            <button
              type="button"
              className="btn small"
              onClick={() => {
                cancel()
                shadow.stop()
              }}
            >
              放弃
            </button>
          </>
        )}
        {status === 'save' && <span role="status">正在保存录音…</span>}
      </div>
      <small className="muted">
        录音仅存本机，每次最多 5 分钟。{text && '影子跟读会边播放边录音，建议佩戴耳机。'}
      </small>
      {(warning || shadow.problem) && <small role="alert">{warning || shadow.problem}</small>}
      {latest && status === 'idle' && <Clip key={latest.id} entry={latest} onChange={setLatest} />}
    </div>
  )
}

export function RecordingHistory() {
  const [entries, setEntries] = useState<VoiceRecording[]>([])
  const [error, setError] = useState(false)
  const [limit, setLimit] = useState(5)
  const [open, setOpen] = useState('')
  useEffect(() => {
    let disposed = false
    const refresh = () =>
      listRecordings()
        .then((items) => {
          if (!disposed) setEntries(items)
        })
        .catch(() => setError(true))
    void refresh()
    window.addEventListener(recordingsChanged, refresh)
    return () => {
      disposed = true
      window.removeEventListener(recordingsChanged, refresh)
    }
  }, [])
  return (
    <div className="af-history">
      {error && <p role="alert">此浏览器无法读取本机录音。</p>}
      {!error && !entries.length && (
        <p className="muted">本机还没有录音。录制后可以在这里回听、下载或删除。</p>
      )}
      {entries.slice(0, limit).map((entry) => (
        <div key={entry.id}>
          <button
            type="button"
            className="af-entry"
            aria-expanded={open === entry.id}
            onClick={() => setOpen(open === entry.id ? '' : entry.id)}
          >
            <Mic size={17} />
            <span>{entry.text || '自由表达'}</span>
            <small>
              {new Date(entry.at).toLocaleDateString()} · {clock(entry.duration)}
            </small>
          </button>
          {open === entry.id && <Clip entry={entry} />}
        </div>
      ))}
      {entries.length > limit && (
        <button type="button" className="btn small" onClick={() => setLimit(limit + 5)}>
          更多录音
        </button>
      )}
    </div>
  )
}
