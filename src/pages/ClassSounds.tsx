import { useState } from 'react'
import { Square, Volume2 } from 'lucide-react'
import { usePlayback } from '../components/playback'

export function Alphabet({ table }: { table: string[][] }) {
  const { play, stop, playing, problem } = usePlayback()
  const [word, setWord] = useState('')
  const [active, setActive] = useState('')
  const letters = table
    .slice(1)
    .flatMap(([row, phonemes]) =>
      row.split(' ').map((letter, i) => [letter, phonemes.split(' · ')[i]]),
    )
  const canSpell = /^[a-zA-Z -]*$/.test(word) && /[a-zA-Z]/.test(word)
  function pronounce(letters: string) {
    if (playing && active === letters) {
      stop()
      return
    }
    setActive(letters)
    void play([...letters])
  }
  return (
    <div className="stack">
      <div className="between">
        <b>点按字母，听它的名称</b>
        <button className="btn small" onClick={() => pronounce('ABCDEFGHIJKLMNOPQRSTUVWXYZ')}>
          {playing && active.length === 26 ? (
            <>
              <Square size={15} />
              停止播放
            </>
          ) : (
            <>
              <Volume2 size={16} />
              顺序播放
            </>
          )}
        </button>
      </div>
      <div className="cl-alphabet" lang="fr">
        {letters.map(([letter, ipa]) => (
          <button
            key={letter}
            type="button"
            onClick={() => pronounce(letter)}
            aria-pressed={playing && letter === active}
            aria-label={'播放字母 ' + letter + ' ' + ipa}
          >
            <b>{letter}</b>
            <span>{ipa}</span>
          </button>
        ))}
      </div>
      <div className="row">
        <input
          aria-label="待拼读的名字"
          placeholder="输入名字，如 Lina"
          autoCapitalize="off"
          maxLength={24}
          value={word}
          onChange={(e) => {
            stop()
            setWord(e.target.value)
          }}
        />
        <button
          className="btn"
          disabled={!canSpell}
          onClick={() => pronounce(word.replace(/[ -]/g, '').toUpperCase())}
        >
          {playing && active === word.replace(/[ -]/g, '').toUpperCase() ? (
            <>
              <Square size={15} />
              停止
            </>
          ) : (
            <>
              <Volume2 size={16} />
              逐字母拼读
            </>
          )}
        </button>
      </div>
      {word && !canSpell && (
        <span className="muted" role="status">
          请用 A–Z 字母输入。含重音符号的字母需要另外说明符号名称。
        </span>
      )}
      {problem && <p role="alert">{problem}</p>}
    </div>
  )
}

// Only highlight the target grapheme inside the named example, avoiding false
// positives in surrounding words (e.g. the adjacent vowel in "la rue").
const patterns: Record<string, [string, string, string][]> = {
  'a0-02-k1': [
    ['rue', 'u', 'y'],
    ['roue', 'ou', 'u'],
  ],
  'a0-02-k2': [
    ['café', 'é', 'e'],
    ['mère', 'è', 'ɛ'],
  ],
  'a0-03-k1': [
    ['pain', 'ain', 'ɛ̃'],
    ['pont', 'on', 'ɔ̃'],
    ['vent', 'en', 'ɑ̃'],
  ],
  'a0-03-k2': [
    ['bon', 'on', 'ɔ̃'],
    ['bonne', 'onn', 'ɔn'],
  ],
  'a0-04-k1': [
    ['garçon', 'ç', 's'],
    ['gare', 'g', 'ɡ'],
  ],
  'a0-04-k2': [
    ['chat', 't', ''],
    ['chats', 'ts', ''],
  ],
  'a0-05-k1': [
    ['eau', 'eau', 'o'],
    ['beau', 'eau', 'o'],
  ],
  'a0-05-k2': [
    ['moi', 'oi', 'wa'],
    ['nuit', 'ui', 'ɥi'],
    ['fille', 'ill', 'ij'],
  ],
  'a0-06-k2': [
    ['les étudiants', 's é', 'ze'],
    ['vous avez', 's a', 'za'],
  ],
}
export function ExampleText({ point, fr }: { point: string; fr: string }) {
  const text = fr.toLowerCase()
  const match = patterns[point]?.find(([word]) =>
    new RegExp('(?:^|[^a-zà-ÿ])' + word + '(?:$|[^a-zà-ÿ])').test(text),
  )
  if (!match)
    return (
      <span className="fr" lang="fr">
        {fr}
      </span>
    )
  const [word, part, sound] = match
  const start = text.indexOf(word) + word.indexOf(part)
  const end = start + part.length
  return (
    <>
      <span className="fr" lang="fr">
        {fr.slice(0, start)}
        <mark className="cl-grapheme">{fr.slice(start, end)}</mark>
        {fr.slice(end)}
      </span>{' '}
      <span className="cl-small muted">{sound ? '/' + sound + '/' : '不发音'}</span>
    </>
  )
}
