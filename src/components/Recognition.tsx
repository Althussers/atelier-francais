import { useEffect, useRef, useState } from 'react'
import { differences } from './transcript'

interface RecognitionEngine {
  lang: string
  start(): void
  abort(): void
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
}
interface VoiceWindow {
  SpeechRecognition?: new () => RecognitionEngine
  webkitSpeechRecognition?: new () => RecognitionEngine
}

export function Recognition({ text }: { text: string }) {
  const browser = window as VoiceWindow
  const Engine = browser.SpeechRecognition || browser.webkitSpeechRecognition
  const engine = useRef<RecognitionEngine | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState('')
  function cancel() {
    const active = engine.current
    if (!active) return
    active.onresult = null
    active.onend = null
    active.onerror = null
    active.abort()
    engine.current = null
  }
  useEffect(() => cancel, [])
  if (!Engine)
    return <small className="muted">此浏览器没有语音识别功能，可通过对比回放自行核对。</small>
  function begin() {
    if (!Engine) return
    setResult('')
    setError('')
    setBusy(true)
    try {
      const recognition = new Engine()
      engine.current = recognition
      recognition.lang = 'fr-FR'
      recognition.onresult = (e) => {
        const utterance = e.results[0]?.[0]?.transcript
        if (utterance) setResult(utterance)
        else setError('没有识别到法语，请尝试短句。')
      }
      recognition.onerror = (e) =>
        setError(
          e.error === 'not-allowed'
            ? '浏览器拒绝了麦克风或识别权限。'
            : '未能识别，请检查网络、设备支持或改用录音对比。',
        )
      recognition.onend = () => {
        engine.current = null
        setBusy(false)
      }
      recognition.start()
    } catch {
      setError('无法启动识别，请使用上方的录音对比。')
      setBusy(false)
    }
  }
  const edits = result ? differences(text, result) : []
  return (
    <details>
      <summary>可选 · 浏览器语音识别</summary>
      <p>
        这是单独的一次朗读。浏览器可能将本次麦克风音频发送给语音服务商。网站不会保存识别结果或上传既有录音。文字差异可能来自识别错误，不能用来评判发音。
      </p>
      <button
        type="button"
        className="btn small"
        onClick={() => (busy ? (cancel(), setBusy(false)) : begin())}
      >
        {busy ? '正在聆听，点此取消' : '同意本次识别并朗读'}
      </button>
      {error && <p role="alert">{error}</p>}
      {result && (
        <div role="status">
          <p>
            识别文本　<span lang="fr">{result}</span>
          </p>
          {edits.length ? (
            edits.map((e, i) => (
              <span key={i} className="af-change">
                {e.before
                  ? e.after
                    ? '替换 ' + e.before + ' → ' + e.after
                    : '遗漏 ' + e.before
                  : '多出 ' + e.after}
              </span>
            ))
          ) : (
            <p>两段文字一致。</p>
          )}
        </div>
      )}
    </details>
  )
}
