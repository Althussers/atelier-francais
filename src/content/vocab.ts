import type { Vocabulary } from '../types'

// Rows: headword | IPA | part of speech | meaning | collocation | inflection | example | translation | semantic link.
// Pronunciation follows one standard metropolitan reading in isolation.
const groups: Record<string, [string, string]> = {
  'a0-01': [
    '字母与问候',
    `
alphabet|al.fa.bɛ|阳性名词|字母表|l’alphabet français|alphabets|L’alphabet français a vingt-six lettres.|法语字母表有二十六个字母。|lettre
lettre|lɛtʁ|阴性名词|字母；信件|une lettre de l’alphabet|lettres|Quelle est la première lettre de ton nom ?|你姓氏的第一个字母是什么？|alphabet
prénom|pʁe.nɔ̃|阳性名词|名字（不含姓氏）|un prénom français|prénoms|Mon prénom est Alice.|我的名字叫阿丽丝。|nom
nom|nɔ̃|阳性名词|姓氏；名称|le nom de famille|noms|Votre nom, s’il vous plaît ?|请问您贵姓？|prénom
bonjour|bɔ̃.ʒuʁ|感叹词|你好；您好|dire bonjour|用作问候语时不变|Bonjour, madame !|女士，您好！|merci
merci|mɛʁ.si|感叹词|谢谢|merci beaucoup|用作感叹词时不变|Merci pour le café !|谢谢你的咖啡！|bonjour
`,
  ],
  'a0-02': [
    '日常事物与家人',
    `
tu|ty|主语代词|你（熟人间）|tu es|复数 vous|Tu aimes le thé ?|你喜欢茶吗？|vous
tout|tu|不定代词|一切|tout va bien|指一切时用中性单数|Tout est prêt.|一切准备好了。|rien
rue|ʁy|阴性名词|街道|dans la rue|rues|J’habite dans une petite rue.|我住在一条小街上。|ville
roue|ʁu|阴性名词|车轮|une roue de vélo|roues|Mon vélo a deux roues.|我的自行车有两个轮子。|vélo
café|ka.fe|阳性名词|咖啡；咖啡馆|un café au lait|cafés|Je prends un café au lait.|我要一杯牛奶咖啡。|thé
thé|te|阳性名词|茶|du thé vert|thés|Vous voulez du thé ?|您想喝茶吗？|café
père|pɛʁ|阳性名词|父亲|mon père|pères|Mon père habite à Pékin.|我父亲住在北京。|mère
mère|mɛʁ|阴性名词|母亲|ma mère|mères|Ma mère est professeur de français.|我母亲是法语教师。|père
`,
  ],
  'a0-03': [
    '食物与生活',
    `
pain|pɛ̃|阳性名词|面包|du pain frais|pains|Je voudrais du pain, s’il vous plaît.|麻烦给我来点面包。|eau
bain|bɛ̃|阳性名词|沐浴；泡澡|prendre un bain|bains|Je prends un bain le soir.|我晚上泡澡。|eau
vin|vɛ̃|阳性名词|葡萄酒|du vin rouge|vins|Ce vin vient de Bordeaux.|这种葡萄酒来自波尔多。|rouge
vent|vɑ̃|阳性名词|风|du vent|vents|Il y a du vent ce matin.|今天早晨有风。|matin
bon|bɔ̃|形容词|好的；美味的|un bon repas|bonne · bons · bonnes|Ce pain est très bon.|这面包很好吃。|beau
pont|pɔ̃|阳性名词|桥|traverser un pont|ponts|Le pont est près de la gare.|桥在火车站附近。|gare
enfant|ɑ̃.fɑ̃|阳性或阴性名词|孩子|un enfant de six ans|enfants|Cet enfant aime lire.|这个孩子喜欢阅读。|fille
matin|ma.tɛ̃|阳性名词|早晨|ce matin|matins|Le matin, je bois du thé.|我早上喝茶。|soir
`,
  ],
  'a0-04': [
    '城市与身边事物',
    `
chat|ʃa|阳性名词|猫；公猫|un chat noir|chats · 阴性 chatte|Le chat dort sur la chaise.|猫在椅子上睡觉。|noir
sac|sak|阳性名词|包；袋子|un sac à dos|sacs|Mon sac est sur la table.|我的包在桌子上。|livre
gare|ɡaʁ|阴性名词|火车站|à la gare|gares|Où est la gare ?|火车站在哪儿？|ville
ville|vil|阴性名词|城市|en ville|villes|Lyon est une grande ville.|里昂是一座大城市。|rue
français|fʁɑ̃.sɛ|阳性名词|法语|apprendre le français|指语言时通常用单数|J’étudie le français à Paris.|我在巴黎学习法语。|anglais
garçon|ɡaʁ.sɔ̃|阳性名词|男孩|un petit garçon|garçons|Le garçon regarde un chat.|男孩正看着一只猫。|fille
livre|livʁ|阳性名词|书|lire un livre|livres|Ce livre est à moi.|这本书是我的。|lire
ami|a.mi|阳性名词|朋友（男性）|un ami de Paul|amis · 阴性 amie|Paul est un ami de mon frère.|保罗是我哥哥的朋友。|frère
`,
  ],
  'a0-05': [
    '人物与时段',
    `
eau|o|阴性名词|水|un verre d’eau|eaux|Je bois de l’eau.|我喝水。|thé
moi|mwa|重读人称代词|我（重读形式）|avec moi|复数 nous|Tu viens avec moi ?|你跟我一起去吗？|je
soir|swaʁ|阳性名词|傍晚；晚间|ce soir|soirs|Ce soir, on va au cinéma.|今晚我们去看电影。|matin
nuit|nɥi|阴性名词|夜晚|bonne nuit|nuits|La nuit, la rue est calme.|夜里街道很安静。|soir
oui|wi|副词|是；对|dire oui|不变|Oui, je suis ici.|是的，我在这里。|non
fille|fij|阴性名词|女孩；女儿|une petite fille|filles|Ma fille a huit ans.|我女儿八岁了。|garçon
école|e.kɔl|阴性名词|学校|aller à l’école|écoles|L’école est près du jardin.|学校在花园附近。|étudiant
beau|bo|形容词|漂亮的；美好的|un beau jardin|bel（元音或哑音 h 前）· belle · beaux · belles|C’est un beau livre.|这是一本漂亮的书。|joli
`,
  ],
  'a0-06': [
    '数量与描述',
    `
petit|pə.ti|形容词|小的；矮的|un petit village|petite · petits · petites|Le sac est trop petit.|这只包太小了。|grand
grand|ɡʁɑ̃|形容词|大的；高的|une grande maison|grande · grands · grandes|Mon frère est grand.|我哥哥个子高。|petit
homme|ɔm|阳性名词|男人；人|un jeune homme|hommes|Cet homme est mon professeur.|这位男士是我的老师。|garçon
hôtel|o.tɛl|阳性名词|旅馆；酒店|à l’hôtel|hôtels|L’hôtel est en face de la gare.|酒店在火车站对面。|gare
deux|dø|基数词|二|deux amis|不变|J’ai deux frères.|我有两个兄弟。|trois
trois|tʁwa|基数词|三|trois heures|不变|Il est trois heures.|现在是三点。|deux
étudiant|e.ty.djɑ̃|阳性名词|大学生（男性）|un étudiant en lettres|étudiants · 阴性 étudiante|Je suis étudiant en lettres.|我是文学专业的大学生。|étudiante
heure|œʁ|阴性名词|小时；时刻|une heure de cours|heures|Quelle heure est-il ?|现在几点了？|temps
`,
  ],
  'a1-01': [
    '自我介绍',
    `
je|ʒə|主语代词|我（主语）|je suis|元音或哑音 h 前 j’ · 复数 nous|Je suis à la bibliothèque.|我在图书馆。|moi
vous|vu|人称代词|您；你们|vous êtes|对应熟称单数 tu|Vous êtes professeur ?|您是老师吗？|tu
être|ɛtʁ|不规则动词|是；处于|être à Paris|je suis · nous sommes · ils sont|Je voudrais être professeur.|我想当老师。|avoir
professeur|pʁɔ.fɛ.sœʁ|名词，传统阳性，也可作阴性|教师|un professeur de français|professeurs · 阴性亦作 professeure|Notre professeur parle chinois.|我们的老师会说中文。|étudiant
étudiante|e.ty.djɑ̃t|阴性名词|大学生（女性）|une étudiante chinoise|étudiantes · 阳性 étudiant|Elle est étudiante à Lyon.|她在里昂上大学。|étudiant
chinois|ʃi.nwa|形容词、阳性名词|中国的；汉语|parler chinois|形容词 chinoise · chinois · chinoises|Ce roman chinois est très connu.|这部中国小说很有名。|français
aussi|o.si|副词|也；同样|moi aussi|不变|Moi aussi, j’aime lire.|我也喜欢阅读。|avec
ici|i.si|地点副词|这里|habiter ici|不变|J’habite ici depuis deux ans.|我在这里住了两年了。|où
`,
  ],
  'a1-02': [
    '书桌与教室',
    `
un|œ̃|不定冠词、基数词|一个（阳性）|un livre|阴性 une · 不定冠词复数 des|J’ai un livre dans mon sac.|我包里有一本书。|une
une|yn|不定冠词、基数词|一个（阴性）|une table|阳性 un · 不定冠词复数 des|Il y a une table près de la porte.|门旁有一张桌子。|un
le|lə|定冠词|该；这（阳性单数）|le livre|元音或哑音 h 前 l’ · 复数 les|Le livre de Marie est ici.|玛丽的书在这里。|la
la|la|定冠词|该；这（阴性单数）|la chaise|元音或哑音 h 前 l’ · 复数 les|La table est blanche.|这张桌子是白色的。|le
des|de|复数不定冠词|一些（复数不定冠词）|des livres|单数 un 或 une|J’achète des cahiers.|我买一些笔记本。|un
cahier|ka.je|阳性名词|练习本；笔记本|un cahier de français|cahiers|Mon cahier est bleu.|我的笔记本是蓝色的。|stylo
table|tabl|阴性名词|桌子|sur la table|tables|Le thé est sur la table.|茶在桌上。|chaise
chaise|ʃɛz|阴性名词|椅子|une chaise en bois|chaises|C’est une chaise en bois.|这是一把木椅。|table
`,
  ],
  'a1-03': [
    '家庭与物品',
    `
avoir|a.vwaʁ|不规则动词|有；拥有|avoir vingt ans|j’ai · nous avons · ils ont|J’aimerais avoir un vélo.|我想有一辆自行车。|être
an|ɑ̃|阳性名词|年；岁|un an|ans|Je suis ici depuis un an.|我来这里一年了。|vingt
frère|fʁɛʁ|阳性名词|兄弟|mon grand frère|frères|Mon frère a vingt ans.|我哥哥二十岁。|sœur
sœur|sœʁ|阴性名词|姐妹|ma petite sœur|sœurs|Ma sœur étudie à Paris.|我姐姐在巴黎读书。|frère
stylo|sti.lo|阳性名词|笔（如钢笔、圆珠笔）|un stylo à bille|stylos|Tu as un stylo rouge ?|你有红笔吗？|cahier
vélo|ve.lo|阳性名词|自行车|à vélo|vélos|Je vais à l’école à vélo.|我骑自行车去上学。|roue
voiture|vwa.tyʁ|阴性名词|汽车|en voiture|voitures|La voiture est devant la maison.|汽车在房子前面。|vélo
vingt|vɛ̃|基数词|二十|vingt ans|整倍数作基数且末尾无其他数词时如 quatre-vingts|J’ai vingt minutes.|我有二十分钟时间。|an
`,
  ],
  'a1-04': [
    '色彩与居所',
    `
noir|nwaʁ|形容词|黑色的|un sac noir|noire · noirs · noires|Le chat est noir.|猫是黑色的。|blanc
blanc|blɑ̃|形容词|白色的|un mur blanc|blanche · blancs · blanches|Le vélo de Marie est blanc.|玛丽的自行车是白色的。|noir
rouge|ʁuʒ|形容词|红色的|une voiture rouge|阴阳同形 · 复数 rouges|J’aime ce stylo rouge.|我喜欢这支红笔。|vert
bleu|blø|形容词|蓝色的|le ciel bleu|bleue · bleus · bleues|Son cahier est bleu.|他那本练习本是蓝色的。|vert
vert|vɛʁ|形容词|绿色的|un jardin vert|verte · verts · vertes|Je bois du thé vert.|我喝绿茶。|rouge
joli|ʒɔ.li|形容词|好看的；可爱的|un joli sac|jolie · jolis · jolies|Ce jardin est très joli.|这座花园真漂亮。|beau
maison|mɛ.zɔ̃|阴性名词|房子；家|à la maison|maisons|Nous sommes à la maison.|我们在家。|chambre
chambre|ʃɑ̃bʁ|阴性名词|卧室；客房|une chambre double|chambres|Ma chambre donne sur le jardin.|我的卧室朝向花园。|hôtel
`,
  ],
  'a1-05': [
    '学习与爱好',
    `
parler|paʁ.le|第一组动词|说话；讲（语言）|parler français|je parle · nous parlons · ils parlent|Vous voulez parler français ?|您想说法语吗？|écouter
aimer|e.me|第一组动词|喜欢；爱|aimer lire|j’aime · nous aimons · ils aiment|J’aime les romans français.|我喜欢法国小说。|lire
regarder|ʁə.ɡaʁ.de|第一组动词|看；观看|regarder un film|je regarde · nous regardons · ils regardent|Nous allons regarder un film.|我们打算看一部电影。|écouter
écouter|e.ku.te|第一组动词|听；倾听|écouter de la musique|j’écoute · nous écoutons · ils écoutent|J’aime écouter la radio.|我喜欢听广播。|musique
habiter|a.bi.te|第一组动词|居住|habiter à Paris|j’habite · nous habitons · ils habitent|Ma sœur veut habiter à Lyon.|我姐姐想住在里昂。|ville
étudier|e.ty.dje|第一组动词|学习；研究|étudier le français|j’étudie · nous étudions · ils étudient|Je vais étudier à Paris.|我要去巴黎学习。|étudiant
musique|my.zik|阴性名词|音乐|la musique classique|musiques（不同种类）|J’aime la musique classique.|我喜欢古典音乐。|écouter
anglais|ɑ̃.ɡlɛ|阳性名词|英语|un cours d’anglais|指语言时通常用单数|Je parle français et anglais.|我会说法语和英语。|français
`,
  ],
  'a1-06': [
    '时间与工作',
    `
ne|nə|否定副词|不（否定前项）|ne pas savoir|元音或哑音 h 前 n’|Je ne travaille pas le soir.|我晚上不工作。|pas
pas|pa|否定副词|不（否定后项）|ne pas être|作副词时不变|Je n’ai pas de voiture.|我没有汽车。|ne
de|də|介词|……的；来自|le livre de Paul|元音或哑音 h 前 d’ · 与定冠词缩合 du、des|C’est la maison de mon frère.|这是我哥哥的房子。|à
temps|tɑ̃|阳性名词|时间；天气|avoir le temps|temps|Je n’ai pas le temps de lire.|我没有时间读书。|heure
argent|aʁ.ʒɑ̃|阳性名词|钱；银|de l’argent|指钱时通常用单数|Je n’ai pas d’argent sur moi.|我身上没带钱。|travail
travail|tʁa.vaj|阳性名词|工作；劳动|aller au travail|travaux（多指工程、研究等）|J’ai beaucoup de travail.|我有很多工作要做。|travailler
lire|liʁ|不规则动词|阅读|lire un roman|je lis · nous lisons · ils lisent|J’aime lire le matin.|我喜欢早上阅读。|livre
travailler|tʁa.va.je|第一组动词|工作；用功|travailler à la maison|je travaille · nous travaillons · ils travaillent|On peut travailler ici ?|这里可以办公吗？|travail
rien|ʁjɛ̃|不定代词|什么也没有（与 ne 搭配）|ne rien dire|不变|Je ne vois rien.|我什么也看不见。|tout
non|nɔ̃|副词|不；不是|dire non|不变|Non, je ne suis pas libre.|不，我没空。|oui
`,
  ],
  'a1-07': [
    '询问与课程',
    `
où|u|疑问副词|在哪里；到哪里|où est la gare|不变|Où habitez-vous ?|您住在哪里？|ici
quand|kɑ̃|疑问副词|何时|quand partir|不变|Tu pars quand ?|你什么时候走？|heure
comment|kɔ.mɑ̃|疑问副词|怎样；如何|comment ça va|不变|Comment allez-vous ?|您好吗？|pourquoi
pourquoi|puʁ.kwa|疑问副词|为什么|pourquoi pas|不变|Pourquoi tu apprends le français ?|你为什么学法语？|comment
qui|ki|疑问代词|谁|avec qui|不变|Qui parle anglais ?|谁会说英语？|quel
quel|kɛl|疑问限定词|哪一个（阳性单数）|quel livre|quelle · quels · quelles|Quel livre lis-tu ?|你在读哪本书？|qui
cours|kuʁ|阳性名词|课；课程|un cours de français|cours|Le cours commence à neuf heures.|九点开始上课。|professeur
commencer|kɔ.mɑ̃.se|第一组动词|开始|commencer à lire|je commence · nous commençons · ils commencent|On va commencer le cours.|我们要开始上课了。|finir
`,
  ],
  'a1-08': [
    '地点与出行',
    `
aller|a.le|不规则动词|去；前往|aller au musée|je vais · nous allons · ils vont|Je veux aller au musée.|我想去博物馆。|venir
à|a|介词|在；向；到|à Paris|与定冠词缩合 au、aux|J’étudie à Paris.|我在巴黎学习。|de
bibliothèque|bi.bli.jɔ.tɛk|阴性名词|图书馆；书柜|à la bibliothèque|bibliothèques|La bibliothèque ferme à six heures.|图书馆六点关门。|livre
université|y.ni.vɛʁ.si.te|阴性名词|大学|à l’université|universités|L’université est près du musée.|大学在博物馆附近。|étudiant
musée|my.ze|阳性名词|博物馆|visiter un musée|musées|Le musée est ouvert le matin.|博物馆上午开放。|ville
cinéma|si.ne.ma|阳性名词|电影院；电影艺术|aller au cinéma|cinémas|On va au cinéma ce soir ?|今晚一起去看电影吗？|soir
jardin|ʒaʁ.dɛ̃|阳性名词|花园|dans le jardin|jardins|Les enfants jouent dans le jardin.|孩子们在花园里玩耍。|maison
avec|a.vɛk|介词|和……一起；带有|avec un ami|不变|Je vais au musée avec ma sœur.|我和姐姐一起去博物馆。|moi
venir|və.niʁ|不规则动词|来|venir de Paris|je viens · nous venons · ils viennent|Tu peux venir demain ?|你明天能来吗？|aller
finir|fi.niʁ|第二组动词|结束；完成|finir un livre|je finis · nous finissons · ils finissent|Je dois finir mon travail.|我得完成工作。|commencer
prendre|pʁɑ̃dʁ|不规则动词|拿；乘坐；取用|prendre le train|je prends · nous prenons · ils prennent|Je vais prendre le train.|我打算乘火车。|gare
faire|fɛʁ|不规则动词|做；进行|faire du vélo|je fais · nous faisons · ils font|On peut faire du vélo ici.|在这里可以骑自行车。|vélo
boire|bwaʁ|不规则动词|喝|boire de l’eau|je bois · nous buvons · ils boivent|Je voudrais boire un café.|我想喝杯咖啡。|eau
écrire|e.kʁiʁ|不规则动词|写|écrire une lettre|j’écris · nous écrivons · ils écrivent|J’aime écrire le soir.|我喜欢在晚上写作。|lettre
`,
  ],
}

export const vocab: Vocabulary[] = Object.entries(groups).flatMap(([lesson, [theme, rows]]) =>
  rows
    .trim()
    .split('\n')
    .map((row) => {
      const [fr, ipa, pos, zh, phrase, form, example, translation, related] = row.split('|')
      return {
        id: 'word-' + fr,
        fr,
        ipa,
        pos,
        zh,
        phrase,
        form,
        example,
        translation,
        related,
        level: lesson.startsWith('a0') ? 'A0' : 'A1',
        theme,
        lesson,
      } as Vocabulary
    }),
)

export function allWords(customWords: Vocabulary[]) {
  const merged = new Map(vocab.map((w) => [w.id, w]))
  for (const word of customWords) merged.set(word.id, word)
  return [...merged.values()]
}
