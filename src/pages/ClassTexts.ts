import type { Exercise, Level } from '../types'

export interface ReadingMaterial {
  id: string
  title: string
  fr: string
  source: string
  level?: Level
  domain: '人文' | '日常' | '导入'
  lines: [string, string][]
  /** token in the text, IPA, meaning in context */
  terms?: [string, string, string][]
  focus?: string
  syntax?: string
  question?: Exercise
}

export const readings: ReadingMaterial[] = [
  {
    id: 'bibliotheque',
    title: '周六的图书馆',
    fr: 'Un samedi à la bibliothèque',
    level: 'A1',
    domain: '日常',
    source: '原创短文 · 校园生活',
    lines: [
      ['Le samedi, Léa va à la bibliothèque avec son frère.', '每周六，莱娅和弟弟一起去图书馆。'],
      [
        'Elle aime les romans, mais son frère préfère les bandes dessinées.',
        '她喜欢小说，弟弟却更喜欢漫画。',
      ],
      ['Aujourd’hui, la bibliothèque est fermée.', '今天图书馆关门了。'],
      ['Ils vont donc au parc et lisent sous un arbre.', '于是他们去公园，在树下读书。'],
    ],
    terms: [
      ['samedi', 'sam.di', 'n.m. 星期六'],
      ['bibliothèque', 'bi.bli.jɔ.tɛk', 'n.f. 图书馆'],
      ['frère', 'fʁɛʁ', 'n.m. 兄弟，文中译为弟弟'],
      ['romans', 'ʁɔ.mɑ̃', 'n.m.pl. 小说'],
      ['bandes dessinées', 'bɑ̃d de.si.ne', 'n.f.pl. 漫画'],
      ['fermée', 'fɛʁ.me', 'adj.f. 关门的'],
      ['lisent', 'liz', 'v. 读，lire 的第三人称复数现在时'],
      ['arbre', 'aʁbʁ', 'n.m. 树'],
    ],
    focus: 'Le samedi',
    syntax:
      'Le samedi 表示习惯性的“每周六”，与 Aujourd’hui 形成对照。最后一句中，主语 Ils 同时支配 vont 和 lisent。donc 点明结果。',
    question: {
      id: 'read-bibliotheque-q1',
      topic: 'read-bibliotheque',
      prompt: 'Où est-ce que Léa et son frère lisent aujourd’hui ?',
      skill: 'recognize',
      options: ['À la bibliothèque.', 'Au parc.', 'Chez eux.'],
      answers: ['Au parc.'],
      explanation:
        '先定位 aujourd’hui。图书馆当天关门，最后一句的 au parc 和 sous un arbre 交代了实际阅读地点。',
    },
  },
  {
    id: 'mot',
    title: '一张便条',
    fr: 'Un mot sur la table',
    level: 'A1',
    domain: '日常',
    source: '原创便条 · 相约出行',
    lines: [
      ['Salut Marc !', '马克，你好！'],
      ['Je suis au marché avec Anna.', '我在和安娜逛市场。'],
      ['Notre train part à onze heures.', '我们的火车十一点发车。'],
      [
        'Rendez-vous à dix heures et demie devant la gare, pas au café !',
        '十点半在火车站前见，别去咖啡馆！',
      ],
      ['À tout à l’heure ! Lucie', '一会儿见！露西'],
    ],
    terms: [
      ['marché', 'maʁ.ʃe', 'n.m. 市场'],
      ['train', 'tʁɛ̃', 'n.m. 火车'],
      ['part', 'paʁ', 'v. 出发，partir 的第三人称单数现在时'],
      ['demie', 'də.mi', 'adj.f. 半，此处与 heure 配合'],
      ['devant', 'də.vɑ̃', 'prép. 在……前面'],
      ['gare', 'ɡaʁ', 'n.f. 火车站'],
    ],
    focus: 'à dix heures et demie',
    syntax:
      'à 引出具体时刻。demi 放在名词后面时只配合性，不配合数，dix heures et demie 中用阴性单数。区分集合时间与发车时间。',
    question: {
      id: 'read-mot-q1',
      topic: 'read-mot',
      prompt: 'Quand Marc doit-il retrouver Lucie ?',
      skill: 'recognize',
      options: ['À dix heures.', 'À onze heures.', 'À dix heures et demie.'],
      answers: ['À dix heures et demie.'],
      explanation: 'Rendez-vous 引出约定的见面时间。十一点是火车发车时间。',
    },
  },
  {
    id: 'hugo-aube',
    title: '明天，黎明时分',
    fr: 'Demain, dès l’aube…',
    domain: '人文',
    level: 'B1',
    source: 'Victor Hugo · Les Contemplations, IV, XIV · 1856 · 首节，公版',
    lines: [
      ['Demain, dès l’aube, à l’heure où blanchit la campagne,', '明天，黎明刚至，田野泛白之时，'],
      ['Je partirai. Vois-tu, je sais que tu m’attends.', '我就动身。你看，我知道你在等我。'],
      ['J’irai par la forêt, j’irai par la montagne.', '我将穿过森林，我将翻越山岭。'],
      ['Je ne puis demeurer loin de toi plus longtemps.', '我无法再长久地远离你。'],
    ],
    terms: [
      ['aube', 'ob', 'n.f. 黎明、破晓'],
      ['blanchit', 'blɑ̃.ʃi', 'v. 泛白，blanchir 的第三人称单数现在时'],
      ['campagne', 'kɑ̃.paɲ', 'n.f. 乡野、田野'],
      ['partirai', 'paʁ.ti.ʁe', 'v. 我将出发，partir 的简单将来时'],
      ['forêt', 'fɔ.ʁɛ', 'n.f. 森林'],
      ['montagne', 'mɔ̃.taɲ', 'n.f. 山、山地'],
      ['puis', 'pɥi', 'v. 我能，peux 的书面变体'],
      ['demeurer', 'də.mœ.ʁe', 'v. 停留、处于某状态'],
    ],
    focus: 'où blanchit la campagne',
    syntax:
      'où 指回 l’heure。关系从句里主语 la campagne 放在动词 blanchit 后。把第一行的时间状语暂时移开，下一行的 Je partirai 才是主句。朗读时留意两次 j’irai 如何带出脚步的节奏。',
    question: {
      id: 'read-hugo-q1',
      topic: 'read-hugo',
      prompt: 'Quel est le sujet de « blanchit » ?',
      skill: 'recognize',
      options: ['L’aube', 'La campagne', 'L’heure'],
      answers: ['La campagne'],
      explanation:
        '将时间关系从句改回普通语序可得 la campagne blanchit。动词与后置的名词主语相呼应。',
    },
  },
  {
    id: 'rousseau',
    title: '论自由与秩序',
    fr: 'De la liberté',
    level: 'B2',
    domain: '人文',
    source: 'Jean-Jacques Rousseau · Du contrat social, I, 1 · 1762 · 节选，拼写现代化，公版',
    lines: [
      [
        'L’homme est né libre, et partout il est dans les fers.',
        '人是生而自由的，却处处身陷枷锁。',
      ],
      [
        'Tel se croit le maître des autres, qui ne laisse pas d’être plus esclave qu’eux.',
        '有人自以为是别人的主人，却仍比他们更像奴隶。',
      ],
      ['Comment ce changement s’est-il fait ? Je l’ignore.', '这一变化是如何发生的？我不知道。'],
      [
        'Qu’est-ce qui peut le rendre légitime ? Je crois pouvoir résoudre cette question.',
        '什么能使它具有正当性？我相信自己能解答这个问题。',
      ],
    ],
    terms: [
      ['libre', 'libʁ', 'adj. 自由的'],
      ['partout', 'paʁ.tu', 'adv. 到处'],
      ['fers', 'fɛʁ', 'n.m.pl. 镣铐，借指束缚'],
      ['maître', 'mɛtʁ', 'n.m. 主人、支配者'],
      ['esclave', 'ɛs.klav', 'n. 奴隶'],
      ['changement', 'ʃɑ̃ʒ.mɑ̃', 'n.m. 变化、转变'],
      ['légitime', 'le.ʒi.tim', 'adj. 正当的、合乎法理的'],
      ['résoudre', 'ʁe.zudʁ', 'v. 解决'],
    ],
    focus: 'le rendre légitime',
    syntax:
      'rendre + 宾语 + 形容词，表示“使……成为某种状态”。这里 le 回指 ce changement。前后两个问句分别追问历史的发生过程和秩序的正当性，作者把论述目标定在后一问。ne pas laisser de 是旧式让步表达，意为“仍然”。',
    question: {
      id: 'read-rousseau-q1',
      topic: 'read-rousseau',
      prompt: 'Quelle question Rousseau se propose-t-il de résoudre ?',
      skill: 'recognize',
      options: [
        'Celle de la date du changement.',
        'Celle de sa légitimité.',
        'Celle du nombre des maîtres.',
      ],
      answers: ['Celle de sa légitimité.'],
      explanation:
        '对变化如何发生，作者回答 Je l’ignore。结尾的 cette question 指向紧邻的关于正当性的问句。',
    },
  },
]
