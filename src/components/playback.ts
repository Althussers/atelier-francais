import { useEffect, useRef, useState } from 'react'
import index from './audioIndex.json'
import { useStore } from '../data/store'

export const offlineVoice = 'atelier:siwis'
export const frenchVoices = () =>
  window.speechSynthesis
    ?.getVoices()
    .filter((v) => v.localService && /^fr($|[-_])/i.test(v.lang))
    .sort((a, b) => Number(b.lang === 'fr-FR') - Number(a.lang === 'fr-FR')) || []

const packs = new Map<string, Blob>()

async function getClip(text: string, signal: AbortSignal) {
  const key = text.trim().toLowerCase().normalize('NFC').replaceAll('’', "'").replace(/\s+/g, ' ')
  if (!Object.hasOwn(index, key)) return
  const [name, start, end] = index[key as keyof typeof index] as [string, number, number]
  let pack = packs.get(name)
  if (!pack) {
    const response = await fetch(import.meta.env.BASE_URL + 'audio/' + name, { signal })
    if (!response.ok) throw Error('无法载入语音包，请联网重试。')
    pack = await response.blob()
    if (packs.size >= 4) packs.delete(packs.keys().next().value!)
    packs.set(name, pack)
  }
  return pack.slice(start, end, 'audio/mpeg')
}

function playAudio(blob: Blob, rate: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) return resolve()
    const url = URL.createObjectURL(blob)
    const player = new Audio(url)
    player.playbackRate = rate
    player.preservesPitch = true
    function done() {
      signal.removeEventListener('abort', done)
      player.onended = null
      player.onerror = null
      player.pause()
      URL.revokeObjectURL(url)
      resolve()
    }
    signal.addEventListener('abort', done)
    player.onended = done
    player.onerror = () => {
      reject(Error('浏览器无法解码这段音频。'))
      done()
    }
    player.play().catch(() => {
      reject(Error('无法自动播放，请点按播放按钮或检查网页声音权限。'))
      done()
    })
  })
}

function speakSystem(text: string, voice: SpeechSynthesisVoice, rate: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) return resolve()
    const speech = new SpeechSynthesisUtterance(text)
    speech.lang = voice.lang
    speech.rate = rate
    speech.voice = voice
    const timeout = window.setTimeout(
      () => {
        if (!signal.aborted) {
          reject(Error('系统语音无响应。'))
          cancel()
        }
      },
      Math.max(10000, (text.length * 350) / rate),
    )
    function done() {
      clearTimeout(timeout)
      signal.removeEventListener('abort', cancel)
      speech.onend = null
      speech.onerror = null
      resolve()
    }
    function cancel() {
      done()
      speechSynthesis.cancel()
    }
    signal.addEventListener('abort', cancel)
    speech.onend = done
    speech.onerror = () => {
      reject(Error('系统语音不可用。'))
      done()
    }
    speechSynthesis.speak(speech)
  })
}

async function playPhrase(text: string, voice: string, rate: number, signal: AbortSignal) {
  const voices = frenchVoices()
  const preferred = voices.find((v) => v.voiceURI === voice) || voices[0]
  if (preferred && voice !== offlineVoice) {
    try {
      return await speakSystem(text, preferred, rate, signal)
    } catch {
      if (signal.aborted) return
    }
  }
  const clip = await getClip(text, signal)
  if (clip) return playAudio(clip, rate, signal)
  if (preferred && voice === offlineVoice) return speakSystem(text, preferred, rate, signal)
  throw Error('这段文本没有内置音频。请在设备安装法语语音，再到设置中选择。')
}

// One active playback across all views. Abort also releases a detached
// HTMLAudioElement or native utterance if the user switches page mid-phrase.
let active: AbortController | undefined
export function stopPlayback() {
  active?.abort()
}

export function usePlayback() {
  const { state } = useStore()
  const [playing, setPlaying] = useState(false)
  const [problem, setProblem] = useState('')
  const current = useRef<AbortController | null>(null)
  const stop = () => current.current?.abort()
  useEffect(() => stop, [])
  const play = async (items: (string | Blob)[], rate = 1, repeat = 1) => {
    stopPlayback()
    const session = new AbortController()
    current.current = session
    active = session
    const { signal } = session
    setPlaying(true)
    setProblem('')
    signal.addEventListener('abort', () => setPlaying(false))
    try {
      for (let i = 0; i < repeat; i++) {
        for (const item of items) {
          if (signal.aborted) return
          if (typeof item === 'string') await playPhrase(item, state.settings.voice, rate, signal)
          else await playAudio(item, 1, signal)
          if (items.length > 1 || i < repeat - 1)
            await new Promise((resolve) => setTimeout(resolve, 400))
        }
      }
      return !signal.aborted
    } catch (e) {
      if (!signal.aborted) setProblem(e instanceof Error ? e.message : '播放失败，请稍后再试。')
    } finally {
      if (!signal.aborted) {
        active = undefined
        current.current = null
        setPlaying(false)
      }
    }
  }
  return { play, playing, stop, problem }
}
