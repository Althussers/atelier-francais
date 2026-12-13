import type { Exercise } from '../types'

interface Verb {
  fr: string
  group: string
  forms: string[][]
  context: string
}
export const tenses = [
  ['直陈式现在时', 'Présent', '描述当前的状态、习惯或一般事实。'],
  [
    '未完成过去时',
    'Imparfait',
    '写出过去的背景或习惯。通常从现在时 nous 形式去掉 -ons，再加 -ais, -ais, -ait, -ions, -iez, -aient。être 例外，词干为 ét-。',
  ],
  [
    '简单将来时',
    'Futur simple',
    '把事情放在未来。将来时词干后加 -ai, -as, -a, -ons, -ez, -ont，注意不规则词干。',
  ],
  [
    '条件式现在时',
    'Conditionnel présent',
    '练习假想条件下的结果。将来时词干搭配未完成过去时词尾。',
  ],
  [
    '虚拟式现在时',
    'Subjonctif présent',
    '这里用 il faut que 引出有必要做的事。第三人称复数的现在时去掉 -ent 常能得到单数词干。',
  ],
]
export const persons = ['je', 'tu', 'il', 'nous', 'vous', 'ils']
const imparfaitEndings = 'ais ais ait ions iez aient'
const withEndings = (stem: string, endings: string) => endings.split(' ').map((e) => stem + e)

function verb(fr: string, context: string, irregular?: [string, string, string?]): Verb {
  const isCer = fr === 'commencer'
  const root = fr.slice(0, -2)
  const present = irregular ? irregular[0].split(' ') : withEndings(root, 'e es e ons ez ent')
  if (isCer) present[3] = 'commençons'
  const futureStem = irregular?.[1] ?? fr
  const imperfectStem = fr === 'être' ? 'ét' : present[3].slice(0, -3)
  const imperfect = withEndings(imperfectStem, imparfaitEndings)
  if (isCer) {
    imperfect[3] = 'commencions'
    imperfect[4] = 'commenciez'
  }
  const subjunctive =
    irregular?.[2]?.split(' ') ?? withEndings(present[5].slice(0, -3), 'e es e ions iez ent')
  if (!irregular?.[2]) {
    subjunctive[3] = imperfect[3]
    subjunctive[4] = imperfect[4]
  }
  return {
    fr,
    context,
    group: fr === 'finir' ? '第二组' : irregular ? '不规则' : '第一组',
    forms: [
      present,
      imperfect,
      withEndings(futureStem, 'ai as a ons ez ont'),
      withEndings(futureStem, imparfaitEndings),
      subjunctive,
    ],
  }
}

export const verbs: Verb[] = [
  verb('être', 'à Paris', [
    'suis es est sommes êtes sont',
    'ser',
    'sois sois soit soyons soyez soient',
  ]),
  verb('avoir', 'du temps libre', [
    'ai as a avons avez ont',
    'aur',
    'aie aies ait ayons ayez aient',
  ]),
  verb('aller', 'au musée', [
    'vais vas va allons allez vont',
    'ir',
    'aille ailles aille allions alliez aillent',
  ]),
  verb('parler', 'français'),
  verb('aimer', 'la musique classique'),
  verb('regarder', 'un film'),
  verb('écouter', 'la radio'),
  verb('habiter', 'à Lyon'),
  verb('étudier', 'le français'),
  verb('travailler', 'à la bibliothèque'),
  verb('commencer', 'un nouveau livre'),
  verb('finir', 'le travail', ['finis finis finit finissons finissez finissent', 'finir']),
  verb('lire', 'un roman', ['lis lis lit lisons lisez lisent', 'lir']),
  verb('venir', 'en train', ['viens viens vient venons venez viennent', 'viendr']),
  verb('prendre', 'le bus', ['prends prends prend prenons prenez prennent', 'prendr']),
  verb('faire', 'du vélo', [
    'fais fais fait faisons faites font',
    'fer',
    'fasse fasses fasse fassions fassiez fassent',
  ]),
  verb('boire', 'de l’eau', ['bois bois boit buvons buvez boivent', 'boir']),
  verb('écrire', 'une lettre', ['écris écris écrit écrivons écrivez écrivent', 'écrir']),
]

export function subject(form: string, person: number, tense: number) {
  const pronoun = person === 0 && /^[aeéiouyh]/.test(form) ? 'j’' : persons[person] + ' '
  return (tense === 4 ? ([2, 5].includes(person) ? 'qu’' : 'que ') : '') + pronoun
}

export function conjugated(v: Verb, t: number, p: number) {
  const form = v.forms[t][p]
  return subject(form, p, t) + form
}

export const verbAudio = verbs.flatMap((v) =>
  v.forms.flatMap((_, t) => persons.map((_, p) => conjugated(v, t, p))),
)

export function verbQuestion(v: Verb, t: number, p: number, kind: string): Exercise {
  const form = v.forms[t][p]
  const expression = conjugated(v, t, p)
  const context = ['En général, ', 'À cette époque, ', 'Demain, ', 'Dans ce cas, ', 'Il faut '][t]
  const sentence = context + expression + ' ' + v.context + '.'
  const gap = context + subject(form, p, t) + '____ ' + v.context + '.'
  const prefix = v.fr + ' · ' + tenses[t][0]
  const isListening = kind === '听音判断'
  const isContext = kind === '语境填空'
  return {
    id: ['verb', v.fr, t, p, kind].join('-'),
    topic: 'verb-' + v.fr + '-' + t,
    prompt: isListening ? '听完整的主语与动词，选择对应写法。' : prefix + ' · 只写动词变位',
    audio: isListening ? expression : undefined,
    context: isListening ? undefined : isContext ? gap : subject(form, p, t) + '____',
    answers: [isListening ? expression : form],
    options: isListening
      ? persons
          .map((_, i) => conjugated(v, t, i))
          .filter((_, i) => !((i === 2 && p === 5) || (i === 5 && p === 2)))
      : undefined,
    explanation: prefix + ' → ' + expression + '。' + sentence,
    skill: isListening ? 'recognize' : isContext ? 'produce' : 'recall',
  }
}
