import { describe, expect, it } from 'vitest'
import { conjugated, persons, tenses, verbs, verbQuestion } from '../../src/content/verbs'

describe('变位表与训练一致', () => {
  it('规则、特殊拼写和不规则词干均有覆盖', () => {
    const cases: [string, number, number, string][] = [
      ['être', 0, 4, 'vous êtes'],
      ['avoir', 0, 0, 'j’ai'],
      ['être', 1, 0, 'j’étais'],
      ['commencer', 1, 0, 'je commençais'],
      ['commencer', 1, 3, 'nous commencions'],
      ['étudier', 1, 3, 'nous étudiions'],
      ['aller', 2, 0, 'j’irai'],
      ['venir', 2, 1, 'tu viendras'],
      ['boire', 3, 3, 'nous boirions'],
      ['lire', 3, 2, 'il lirait'],
      ['être', 4, 3, 'que nous soyons'],
      ['avoir', 4, 2, 'qu’il ait'],
      ['faire', 4, 5, 'qu’ils fassent'],
      ['prendre', 4, 3, 'que nous prenions'],
      ['boire', 4, 0, 'que je boive'],
      ['finir', 4, 4, 'que vous finissiez'],
    ]
    for (const [infinitive, t, p, expected] of cases) {
      const verb = verbs.find((v) => v.fr === infinitive)!
      expect(conjugated(verb, t, p), infinitive).toBe(expected)
    }
  })
  it('每表覆盖六人称，听辨不混入 il parle 和 ils parlent 同音项', () => {
    expect(persons).toHaveLength(6)
    for (const verb of verbs) {
      expect(verb.forms).toHaveLength(tenses.length)
      for (const [t, row] of verb.forms.entries()) {
        expect(row).toHaveLength(6)
        for (const [p, form] of row.entries()) {
          const gap = verbQuestion(verb, t, p, '语境填空')
          expect(gap.answers).toContain(form)
          const listening = verbQuestion(verb, t, p, '听音判断')
          expect(listening.options).toContain(listening.audio)
          if (verb.fr === 'parler' && t === 0 && (p === 2 || p === 5)) {
            expect(listening.options).not.toContain(p === 2 ? 'ils parlent' : 'il parle')
          }
        }
      }
    }
  })
})
