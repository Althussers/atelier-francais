import { lesson, choice, write } from './lessonBuilder'

export const phonics = [
  lesson({
    id: 'a0-01',
    title: '法语字母与发音',
    fr: 'L’alphabet français',
    minutes: 25,
    goal: '读出 26 个字母的名称，分辨 G 和 J，能在登记时逐字母拼出名字。',
    recap:
      '把自己的名字用拉丁字母写下。试着念一遍，圈出你只会用英语念的字母。今天先练报名字，下一课再看字母进了单词怎么读。',
    points: [
      {
        title: '26 个字母的法语名称',
        rule: '斜线里是国际音标。先读一遍元音字母名，再把尾音相同的辅音字母串起来。比如 B、C、D、G、P、T、V 都以 /e/ 收尾。G 和 J 都从 /ʒ/ 开始，发音时让声带振动。',
        table: [
          ['字母', '按顺序读'],
          ['A B C D', '/a/ · /be/ · /se/ · /de/'],
          ['E F G H', '/ə/ · /ɛf/ · /ʒe/ · /aʃ/'],
          ['I J K L', '/i/ · /ʒi/ · /ka/ · /ɛl/'],
          ['M N O P', '/ɛm/ · /ɛn/ · /o/ · /pe/'],
          ['Q R S T', '/ky/ · /ɛʁ/ · /ɛs/ · /te/'],
          ['U V W', '/y/ · /ve/ · /dubləve/'],
          ['X Y Z', '/iks/ · /i ɡʁɛk/ · /zɛd/'],
        ],
        contrast:
          '先拖长尾音 /e/、/i/，再分别接到 /ʒ/ 后。G 是 /ʒe/，J 是 /ʒi/。W 的名称是 double vé，Y 是 i grec。',
        mistake: 'H 的名称 /aʃ/ 以 /ʃ/ 收尾。单词里的 h 通常不发这个音。',
        examples: [
          ['La lettre G.', '字母 G。'],
          ['La lettre J.', '字母 J。'],
        ],
      },
      {
        title: '字母名与单词的读音',
        rule: '登记时先说完整的名字，对方问 Vous pouvez épeler ?（能拼一下吗？）再按书写顺序念字母名。比如 Luc 整体读 /lyk/，逐个报字母时读 /ɛl/、/y/、/se/。',
        table: [
          ['登记表', '要填的内容'],
          ['Nom', '姓'],
          ['Prénom', '名'],
          ['Épeler', '逐字母拼出'],
        ],
        contrast: '同一个 c 在 Luc 词尾是 /k/，而在 merci 中是 /s/。字母名 C 固定读 /se/。',
        mistake:
          '法语 prénom 是名字。不要把姓填进 prénom 一栏。遇到 é 时可说 e accent aigu，告诉对方要加尖音符。',
        examples: [
          ['Mon prénom, c’est Luc.', '我叫吕克。'],
          ['Ça s’écrit comment ?', '怎么写？'],
          ['Merci, Luc !', '谢谢你，吕克！'],
        ],
      },
    ],
    words: 'alphabet lettre prénom nom bonjour merci',
    dialogue: [
      ['Bonjour ! Votre prénom, s’il vous plaît ?', '您好！请问您叫什么名字？'],
      ['Luc.', '吕克。'],
      ['Vous pouvez épeler ?', '您能拼一下吗？'],
      ['L, U, C.', 'L、U、C。'],
      ['Merci !', '谢谢！'],
    ],
    readingTip:
      '先读 Luc /lyk/，再分三拍说 L、U、C，最后连读 Merci, Luc !。留意完整名字只有一个音节。合成语音可能把孤立字母当成缩写，字母名以表格为准。',
    practice: [
      choice(
        1,
        '哪个字母的名称读 /ʒi/？',
        ['G', 'J', 'I'],
        'J',
        'J 和 I 的尾音相同。G 的尾音是 /e/。',
      ),
      choice(
        2,
        '听登记员的问题。对方想知道什么？',
        ['姓', '年龄', '名'],
        '名',
        'prénom 表示名，“姓”是 nom。',
        { audio: 'Bonjour ! Quel est votre prénom ?' },
      ),
      write(1, '写出法语名称是 double vé 的字母。', 'W', 'double vé 是 W 的法语名称。'),
      write(
        2,
        '读登记表，只写出这位读者的名。',
        'Lina',
        'Prénom 一栏是名。Martin 出现在 Nom 一栏，是姓。',
        'recognize',
        { context: 'Carte de bibliothèque · Nom : Martin · Prénom : Lina' },
      ),
    ],
    output:
      '假设你在巴黎办借书证。先用 Mon prénom, c’est… 报名，再慢慢拼出你的名字。回听时逐个对照字母表，特别检查 G、J 和 U。',
    model: 'Bonjour ! Mon prénom, c’est Lin. L, I, N. Merci !',
    homework: [
      write(1, '看音标 /ʒe/。写出对应字母。', 'G', '/ʒe/ 是 G，/ʒi/ 才是 J。'),
      choice(
        2,
        '听对方说完，选出最合适的回应。',
        ['Merci !', 'L, U, C.', 'Bonjour !'],
        'L, U, C.',
        'épeler 要求逐个说字母。',
        { audio: 'Vous pouvez épeler le prénom Luc ?' },
      ),
      write(
        2,
        '一位新同学逐字母报名字 /ɛl/、E accent aigu、/o/。写出全名，连写三个字母。',
        'Léo',
        '/ɛl/、/o/ 是 L 和 O，中间写带尖音符的 é。',
        'transfer',
      ),
    ],
    summary: [
      '用法语读出自己的姓名拼写。',
      '区分 G /ʒe/ 和 J /ʒi/。',
      '分清 nom、prénom 和 épeler。',
    ],
  }),
  lesson({
    id: 'a0-02',
    title: '口腔元音与重音符号',
    fr: 'Les voyelles orales',
    minutes: 30,
    goal: '控制舌位和唇形，读准 /i y u/，看懂 é、è 和 ê 的常见音值。',
    recap: '回想字母 U 的名称。先读 I，再保持舌尖靠近下门齿，准备把双唇由平展改为圆形。',
    points: [
      {
        title: '舌头靠前还是靠后？',
        rule: '读 /i/ 时舌面前部抬高，嘴角略向两侧。保持舌位，只把双唇收圆，就得到 /y/。保持圆唇，把抬高的位置移向舌面后部，得到 /u/。三个音都要稳定，不滑向另一个元音。',
        table: [
          ['拼写', '发音', '练习词'],
          ['i', '/i/', 'lit /li/'],
          ['u', '/y/', 'rue /ʁy/'],
          ['ou', '/u/', 'roue /ʁu/'],
        ],
        contrast: 'tu /ty/（你）和 tout /tu/（一切）只有元音不同。先对着镜子无声练唇形，再发声。',
        mistake: '把 u 读成 ou 会把 rue（街道）说成 roue（轮子）。先用 /i/ 找回舌位。',
        examples: [
          ['La rue.', '街道。'],
          ['La roue.', '轮子。'],
          ['Tu vois la rue ?', '你看见那条街了吗？'],
        ],
      },
      {
        title: '看懂 e 上的符号',
        rule: 'é 常读闭口的 /e/。è 和 ê 常读开口稍大的 /ɛ/，下巴略放低。法语重音符号属于拼写，并不指示整句话的重读位置。无符号的 e 要看位置，例如 le 常读 /lə/，rue 末尾的 e 不单独发音。',
        table: [
          ['符号', '名称', '例词'],
          ['é', 'accent aigu', 'café /ka.fe/'],
          ['è', 'accent grave', 'mère /mɛʁ/'],
          ['ê', 'accent circonflexe', 'tête /tɛt/'],
        ],
        contrast: 'thé /te/ 的尾音较闭，père /pɛʁ/ 的元音较开。不同地区开口度可能略有差异。',
        mistake: 'café 的 é 必须写出来。写作 cafe 会丢掉读音线索。法语大写字母同样保留重音符号。',
        examples: [
          ['Un café, s’il vous plaît.', '请给我一杯咖啡。'],
          ['Ma mère préfère le thé.', '我妈妈更喜欢茶。'],
        ],
      },
    ],
    words: 'tu tout rue roue café thé père mère',
    dialogue: [
      ['Tu veux du thé ?', '你要喝茶吗？'],
      ['Non, un café, merci. Et toi ?', '不用了，给我一杯咖啡，谢谢。你呢？'],
      ['Du thé, comme ma mère.', '喝茶，跟我妈妈一样。'],
    ],
    readingTip:
      '先交替读 rue、roue，保持 /ʁ/ 不变。再读 Un café, s’il vous plaît.，从 /e/ 过渡到 plaît 常见的 /ɛ/。音标里的点标记音节边界。',
    practice: [
      choice(
        1,
        '听辨最后一个名词。',
        ['roue', 'rue'],
        'roue',
        '听圆唇后的舌位。/u/ 靠后，常写作 ou。',
        { audio: 'Regarde la roue.' },
      ),
      write(2, '用重音符号补正 cafe，写出完整的“咖啡”。', 'café', '末尾 /e/ 在这个词中写 é。'),
      choice(
        2,
        '读留言。谁要喝茶？',
        ['Léa', 'Paul', '两人都要'],
        'Léa',
        'Pour Léa 引出给 Léa 的饮品 thé，Paul 要咖啡。',
        { context: 'Pour Paul, un café. Pour Léa, un thé.' },
      ),
      write(
        1,
        '给法语地图填图例。根据 /ʁy/ 写出“街道”，不加冠词。',
        'rue',
        'r + u 构成 /ʁy/，词尾 e 不单独发音。',
        'produce',
      ),
    ],
    output:
      '把咖啡馆对话改成替父亲和母亲各点一杯饮品。分别读出 père、mère 与两种饮品，听 /ɛ/ 和 /e/ 的差别。',
    model: 'Pour mon père, un thé. Pour ma mère, un café. Merci !',
    homework: [
      write(1, '听写这个词，意思是“你”。', 'tu', '/ty/ 写作 tu。听到 /u/ 才考虑 ou。', 'recall', {
        audio: 'Tu',
      }),
      write(
        2,
        '把 mere 的第一个 e 换成正确字母，写出“母亲”。',
        'mère',
        'mère 的 è 是钝音符，读 /ɛ/。',
      ),
      write(
        1,
        '自行车坏了。用 rue 或 roue 补全 La ___ de mon vélo.，只写名词。',
        'roue',
        '自行车上的是轮子 roue /ʁu/。',
        'transfer',
      ),
      write(
        2,
        '照 un café 的格式写“一杯茶”。',
        'un thé',
        'thé 和 café 都以 é 收尾。茶是阳性名词，前面用 un。',
        'produce',
      ),
    ],
    summary: ['靠唇形区分 /i/ 与 /y/，靠舌位区分 /y/ 与 /u/。', '用 é、è、ê 拼回例词。'],
  }),
  lesson({
    id: 'a0-03',
    title: '鼻化元音',
    fr: 'Les voyelles nasales',
    minutes: 30,
    goal: '分辨 pain、pont、pan 的元音，判断 n、m 什么时候需要读出辅音。',
    recap:
      '读 /ɛ/，让一部分气流同时通过鼻腔，保持舌尖离开上齿龈。试着在元音上停住，别收成汉语的 -n。',
    points: [
      {
        title: '识别鼻化元音',
        rule: '在词尾或辅音前，一个元音或字母组合后接单个 n、m，常共同表示一个鼻化元音。先整体圈出拼写组合，再读其余辅音。p、b 前常用 m，例如 temps /tɑ̃/。',
        table: [
          ['常见拼写', '音标', '例词'],
          ['an, en, am, em', '/ɑ̃/', 'vent /vɑ̃/'],
          ['on, om', '/ɔ̃/', 'pont /pɔ̃/'],
          ['in, ain, ein, im', '/ɛ̃/', 'pain /pɛ̃/'],
          ['un, um', '/œ̃/', 'un /œ̃/'],
        ],
        contrast:
          '读 pain 时嘴角较平，pont 时嘴唇收圆，pan /pɑ̃/ 时口腔开度较大。当代法国许多地区把 /œ̃/ 并入 /ɛ̃/，不用强求四个音都不同。',
        mistake: 'pain 里的 ain 作为整体发一个音，末尾不再加 /n/。读 pont 时 t 也不发音。',
        examples: [
          ['Du pain.', '一些面包。'],
          ['Un pont.', '一座桥。'],
          ['Le vent se lève.', '起风了。'],
        ],
      },
      {
        title: '什么时候读出 n 或 m？',
        rule: '在同一个词内，n、m 后接元音字母，或者拼写为 nn、mm 时，前面的元音通常不鼻化。即使词尾 e 不响，它也会影响前面字母的读法。遇到 femme /fam/ 这类词要连同特殊元音一起记。',
        table: [
          ['鼻化', '元音 + 辅音'],
          ['bon /bɔ̃/', 'bonne /bɔn/'],
          ['fin /fɛ̃/', 'fine /fin/'],
          ['un /œ̃/', 'une /yn/'],
        ],
        contrast:
          'bon 和 bonne 结尾分别是鼻化元音、口腔元音加 /n/。后者发完元音，舌尖要触到上齿龈。',
        mistake:
          '不要把 bonne 读成鼻化元音后再加 /n/。也别把规则绝对化，année /a.ne/ 和 ennui /ɑ̃.nɥi/ 的 nn 表现不同。',
        examples: [
          ['C’est bon !', '这很好吃！'],
          ['Bonne journée !', '祝你今天愉快！'],
        ],
      },
    ],
    words: 'pain bain vin vent bon pont enfant matin',
    dialogue: [
      ['Du pain pour demain matin ?', '买些明早吃的面包吗？'],
      ['Oui, pour les enfants.', '好，给孩子们吃。'],
      ['Il est bon, ce pain !', '这面包真好吃！'],
    ],
    readingTip:
      '读 enfant /ɑ̃.fɑ̃/，把两处不同拼写的 /ɑ̃/ 圈出来。再读 demain matin，听两次 /ɛ̃/，最后把问句的语调抬高。',
    practice: [
      choice(
        1,
        '听句子。说话人看见了什么？',
        ['面包', '桥', '酒'],
        '桥',
        'pont 的 /ɔ̃/ 需要圆唇。pain 的 /ɛ̃/ 嘴角较平。',
        { audio: 'Je vois le pont.' },
      ),
      choice(
        2,
        '哪一个词结尾听得到辅音 /n/？',
        ['bon', 'bonne', 'pont'],
        'bonne',
        'bonne 中的 nn 在此读 /n/。',
      ),
      choice(
        1,
        '读便条。什么时候买面包？',
        ['明天早晨', '今天晚上', '明天晚上'],
        '明天早晨',
        'demain 是明天，matin 是早晨。两词都以 /ɛ̃/ 收尾。',
        { context: 'Du pain pour les enfants, demain matin !' },
      ),
      write(
        2,
        '把 bon 改成搭配 journée 的形式，只写形容词。',
        'bonne',
        'bonne /bɔn/ 保留口腔元音，并发出 /n/。',
        'produce',
      ),
    ],
    output:
      '用 pain 和 bon 评价面包，再用 Bonne journée ! 道别。录下两句，比较 bon 和 bonne 的结尾。',
    model: 'Le pain est bon. Bonne journée !',
    homework: [
      write(
        1,
        '听写一个表示“风”的名词，不加冠词。',
        'vent',
        'vent 中的 en 对应 /ɑ̃/，与 vin /vɛ̃/ 区分。',
        'recall',
        { audio: 'Vent' },
      ),
      write(2, '根据 /yn/ 写出阴性单数不定冠词。', 'une', '词末 e 让 n 发音，u 读 /y/。'),
      write(
        1,
        '拼出一个新词“手” /mɛ̃/。首字母 m，后面沿用 pain 的韵尾拼写。',
        'main',
        'm 和 ain 合在一起写 main。/ɛ̃/ 有多种写法，不能只靠音猜字母。',
        'transfer',
      ),
    ],
    summary: ['把 ain、on、an 等作为整体拼读。', '比较 bon 和 bonne 的元音及词尾。'],
  }),
  lesson({
    id: 'a0-04',
    title: '辅音与词尾',
    fr: 'Les consonnes finales',
    minutes: 30,
    goal: '根据后续字母判断 c、g 的读音，识别常见不发音的词尾。',
    recap: '读 pain 和 pont，标出哪些字母参与表示鼻化音，哪个字母在词尾无声。',
    points: [
      {
        title: '看后一个字母读 c 和 g',
        rule: '在 e、i、y 前，c 常读 /s/，g 常读 /ʒ/。在 a、o、u 前通常读 /k/、/ɡ/。ç 保留 /s/，gu 在 e、i 前常保留 /ɡ/。先扫一眼整个组合再开口。',
        table: [
          ['拼写', '例词', '读音'],
          ['ca · ci · ça', 'café · cinéma · ça', '/k/ · /s/ · /s/'],
          ['ga · gi · gui', 'gare · girafe · guide', '/ɡ/ · /ʒ/ · /ɡ/'],
          ['ch · gn', 'chat · ligne', '/ʃ/ · /ɲ/'],
          ['s · ss（两元音之间）', 'maison · tasse', '/z/ · /s/'],
        ],
        contrast:
          'chat /ʃa/ 和 ça /sa/ 开头不同。ch 先合起来看，常读 /ʃ/，也要留意 chorale /kɔ.ʁal/ 等读 /k/ 的词。',
        mistake:
          'français 和 garçon 里的 ç 在 a、o 前保持 /s/。去掉小尾巴 cédille 就失去这个提示。',
        examples: [
          ['C’est un garçon.', '这是个男孩。'],
          ['La gare est ici.', '车站在这里。'],
        ],
      },
      {
        title: '词尾辅音与复数标记',
        rule: '单独读词时，末尾的 s、x、t、d 常常不响。c、r、f、l 则经常听得到。把它当作第一次试读的线索，再对照音标确认。复数词尾 -s 通常不另外发音。',
        table: [
          ['无声', '有声'],
          ['chat /ʃa/', 'sac /sak/'],
          ['français /fʁɑ̃.sɛ/', 'jour /ʒuʁ/'],
          ['amis /a.mi/', 'neuf /nœf/'],
        ],
        contrast:
          '比较 le livre 和 les livres。名词两次都读 /livʁ/，口头的数主要靠 le /lə/ 和 les /le/ 来区别。',
        mistake:
          '也有例外。fils（儿子）读 /fis/，blanc（白色的）读 /blɑ̃/，常见动词词尾 -er 读 /e/。',
        examples: [
          ['Le chat dort.', '猫在睡觉。'],
          ['Les chats dorment.', '猫们在睡觉。'],
        ],
      },
    ],
    words: 'chat sac gare ville français garçon livre ami',
    dialogue: [
      ['Tu as mon sac ?', '我的包在你那儿吗？'],
      ['Oui, avec ton livre de français.', '对，你的法语书也在里面。'],
      ['Merci ! On va à la gare ?', '谢谢！我们去车站吗？'],
    ],
    readingTip:
      '先把 garçon 拆成 gar /ɡaʁ/ 和 çon /sɔ̃/，再从 sac 扩展到 mon sac、Tu as mon sac ?。保留最后的 /k/。',
    practice: [
      choice(
        1,
        '哪个词的 g 读 /ʒ/？',
        ['gare', 'guide', 'girafe'],
        'girafe',
        'girafe 中 g 直接接 i。guide 的 u 使 g 保持 /ɡ/。',
      ),
      choice(
        2,
        '听句子。包里有什么？',
        ['一本书', '一只猫', '一个杯子'],
        '一本书',
        '听见 livre /livʁ/，sac 的结尾 /k/ 也能听到。',
        { audio: 'Il y a un livre dans mon sac.' },
      ),
      choice(
        2,
        '读便条。要找几只猫？',
        ['一只', '两只', '没写数量'],
        '两只',
        'deux 是二，chats 在纸上写 s，单独读音与 chat 相同。',
        { context: 'Je cherche mes deux chats. Merci !' },
      ),
      write(
        1,
        '把法语的名称 fran_ais 补完整，写出全词。',
        'français',
        'a 前要用 ç 来表示 /s/。',
        'produce',
      ),
    ],
    output: '你在失物招领处描述遗失的法语书和书包。至少说出 sac、livre 和 français，对照检查词尾。',
    model: 'Je cherche mon sac avec mon livre de français.',
    homework: [
      write(1, '听写“男孩”，不加冠词。', 'garçon', 'ga 开头，ç 在 o 前读 /s/。', 'recall', {
        audio: 'Garçon',
      }),
      write(2, '写出 chat 的复数，保留所有无声字母。', 'chats', '原来的 t 保留，复数加 s。'),
      write(
        1,
        '在 c 和 ç 中作选择。把新词 le_on（课）补完整，写出全词，目标读音 /lə.sɔ̃/。',
        'leçon',
        '与 garçon 一样，o 前用 ç 表示 /s/。',
        'transfer',
      ),
    ],
    summary: ['在读 c、g 之前检查后面的字母。', '知道词尾规则有例外，听不见的标记也要写。'],
  }),
  lesson({
    id: 'a0-05',
    title: '元音组合与半元音',
    fr: 'Les groupes de voyelles',
    minutes: 30,
    goal: '从长词中找出 eau、eu、œu、oi 等组合，读出 /j/、/w/ 和 /ɥ/。',
    recap: '回忆 /i y u/ 的舌位与唇形。把元音读得很短，马上接另一个元音，体会嘴形连续移动的感觉。',
    points: [
      {
        title: '多字母写一个元音',
        rule: '看到元音连在一起，先试着整体识别。eau 通常读 /o/，au 也常读 /o/。eu、œu 常在发音音节末读较闭的 /ø/，在读出的辅音前读较开的 /œ/。两者都要圆唇。',
        table: [
          ['组合', '例词', '拆读'],
          ['eau · au', 'beau · chaud', '/bo/ · /ʃo/'],
          ['eu · œu', 'deux · vœu', '/dø/ · /vø/'],
          ['eu · œu', 'heure · sœur', '/œʁ/ · /sœʁ/'],
          ['o', 'mot · porte', '/mo/ · /pɔʁt/'],
        ],
        contrast: '读 /o/ 和 /ɔ/ 时舌位比 /ø/ 和 /œ/ 更靠后。deux 与 heure 的区别则主要在开口度。',
        mistake:
          '不要照字母数数音节。eau 单独是一个词，只读 /o/。也有例外，heureuse /ø.ʁøz/ 的第二个 eu 后有辅音 /z/，仍读 /ø/。',
        examples: [
          ['De l’eau, merci.', '请给我些水，谢谢。'],
          ['Il fait beau.', '天气很好。'],
        ],
      },
      {
        title: '滑向下一个元音',
        rule: '/j/、/w/、/ɥ/ 分别从接近 /i/、/u/、/y/ 的位置迅速滑向元音，不单独占一拍。oi 常读 /wa/，ui 常读 /ɥi/。元音间有分音符时则可能要分开读，例如 Noël /nɔ.ɛl/。',
        table: [
          ['滑音', '例词', '读音'],
          ['/j/', 'pied · fille', '/pje/ · /fij/'],
          ['/w/', 'oui · moi', '/wi/ · /mwa/'],
          ['/ɥ/', 'nuit · huit', '/nɥi/ · /ɥit/'],
        ],
        contrast: 'oui 的起点嘴唇圆、舌面后部抬起。huit 的起点也圆唇，舌面前部却像读 u 一样抬起。',
        mistake: '-ille 的读法要随词记。fille 读 /fij/，ville 读 /vil/。不要把 nuit 拆成两个音节。',
        examples: [
          ['Oui, c’est moi.', '是我。'],
          ['Bonne nuit !', '晚安！'],
          ['La fille est à l’école.', '女孩在学校。'],
        ],
      },
    ],
    words: 'eau moi soir nuit oui fille école beau',
    dialogue: [
      ['Il fait beau ce soir !', '今晚天气真好！'],
      ['Tu viens avec moi ?', '你跟我一起来吗？'],
      ['Oui, après l’école.', '好，放学后一起去。'],
    ],
    readingTip:
      '先读 beau /bo/，再读 bateau /ba.to/、château /ʃɑ.to/。许多说话人也将 château 的第一音节读作 /ʃa/。最后连读 Il fait beau ce soir !',
    practice: [
      choice(
        1,
        'eau 一共有几个发音音节？',
        ['三个', '两个', '一个'],
        '一个',
        '三个字母共同表示一个 /o/。',
      ),
      choice(
        2,
        '听对方约的时间。',
        ['早上', '晚上', '中午'],
        '晚上',
        'soir /swaʁ/ 含 /w/，ce soir 表示今晚。',
        { audio: 'On se voit ce soir ?' },
      ),
      choice(
        1,
        '读便条。要带什么？',
        ['水', '茶', '咖啡'],
        '水',
        'eau 表示水，apporte 是“带来”。',
        { context: 'Il fait chaud. Apporte de l’eau !' },
      ),
      write(
        2,
        '根据 /nɥi/ 写出“夜晚”，不加冠词。',
        'nuit',
        '用 ui 写出滑音和元音，最后别漏掉不发音的 t。',
        'produce',
      ),
    ],
    output: '把天气和时间合成一句，再邀请朋友同行。回听时数一数 beau、soir、moi 各有几拍。',
    model: 'Il fait beau ce soir. Tu viens avec moi ?',
    homework: [
      write(2, '听写末尾的代词“我”，只写一个词。', 'moi', 'moi 中的 oi 读 /wa/。', 'recall', {
        audio: 'Avec moi.',
      }),
      write(
        1,
        '“船”读 /ba.to/。开头是 bat，结尾和 beau 一样，写出全词。',
        'bateau',
        '把 bat 和 eau 连在一起，按两个音节读。',
        'produce',
      ),
      write(
        2,
        '新词“国王” /ʁwa/ 的开头是 r，沿用 moi 的韵尾拼写。写出全词。',
        'roi',
        'oi 可以与多个辅音组合成 /wa/。',
        'transfer',
      ),
    ],
    summary: ['读准 /o ɔ/ 与 /ø œ/ 两组圆唇元音。', '识别 oi、ui 的滑音，区分 fille 和 ville。'],
  }),
  lesson({
    id: 'a0-06',
    title: '音节与连读',
    fr: 'Le rythme de la phrase',
    minutes: 35,
    goal: '区分省音、连音和联诵，在同一节奏组里把词连起来读。',
    recap:
      '单读 ami、petit、grand。找出词尾本来就发音的部分，再把后两个词分别放到 ami 前，留意多出来的声音。',
    points: [
      {
        title: '按声音划分音节',
        rule: '一个发出的元音是一个音节的中心。两个元音之间的单个辅音通常归到后一音节。若上一词的词尾辅音本来就发音，下一词以元音开始，它常滑入下一音节，叫连音（enchaînement）。',
        table: [
          ['现象', '写法', '读法'],
          ['分音节', 'étudiant', '/e.ty.djɑ̃/'],
          ['连音', 'avec elle', '/a.vɛ.kɛl/'],
          ['省音', 'l’ami', '/la.mi/'],
          ['省音', 'l’hôtel', '/lo.tɛl/'],
        ],
        contrast:
          '连音不改变拼写。省音（élision）要写出来，例如 le、la 在元音或哑音 h 前省去元音，用撇号连到后面的词。',
        mistake:
          '嘘音 h 本身通常无声，却会阻止省音与联诵。说 le héros（英雄），不要写 l’héros。查词典时注意 h aspiré 标记。',
        examples: [
          ['Une amie.', '一位女性朋友。'],
          ['L’homme est à l’hôtel.', '那位男士在旅馆。'],
        ],
      },
      {
        title: '联诵与节奏组',
        rule: '有些平时无声的词尾辅音在紧密的词组里遇到元音或哑音 h 才出现，称为联诵（liaison）。优先练限定词与名词、主语代词与动词之间的必读联诵。一个节奏组通常把最末一个发出的音节稍微拉长。',
        table: [
          ['词组', '联诵音', '连起来读'],
          ['les amis', '/z/', '/le.za.mi/'],
          ['deux heures', '/z/', '/dø.zœʁ/'],
          ['vous avez', '/z/', '/vu.za.ve/'],
          ['un grand ami', '/t/（grand 与 ami 之间）', '/œ̃.ɡʁɑ̃.ta.mi/'],
        ],
        contrast:
          'avec elle 中 /k/ 单读也在，属于连音。les amis 中 /z/ 只在这里出现，属于联诵。et（和）之后不能联诵。',
        mistake: '不要见元音就联诵。les héros 不读 /z/，et elle 的 t 也不读。断句处先停再读。',
        examples: [
          ['Les étudiants arrivent.', '大学生们到了。'],
          ['Vous avez deux heures.', '你们有两个小时。'],
        ],
      },
    ],
    words: 'petit grand homme hôtel deux trois étudiant heure',
    dialogue: [
      ['Les étudiants arrivent à quelle heure ?', '大学生们几点到？'],
      ['À deux heures.', '两点。'],
      ['Et les amis de Luc ?', '吕克的朋友们呢？'],
      ['À trois heures, à l’hôtel.', '三点到旅馆。'],
    ],
    readingTip:
      '按意义分为 À trois heures / à l’hôtel 两组。把 trois 的 s 连到 heures，听清 /z/。第二遍刻意放慢，第三遍跟着示范连起来说。',
    practice: [
      choice(
        1,
        'avec elle 中的 /k/ 属于哪种现象？',
        ['省音', '连音', '联诵'],
        '连音',
        'avec 单独读时 /k/ 就存在。',
      ),
      choice(
        2,
        '听学生到达的时间。',
        ['一点', '两点', '三点'],
        '三点',
        'trois heures 中有 /z/，注意 trois 开头的 /tʁ/。',
        { audio: 'Les étudiants arrivent à trois heures.' },
      ),
      write(
        1,
        '把 le 和 hôtel 合并，用正确的省音写法。',
        'l’hôtel',
        'hôtel 以哑音 h 开头，定冠词用 l’。',
      ),
      choice(
        2,
        '读通知。谁两点到？',
        ['朋友们', '大学生们', '两组人都到'],
        '朋友们',
        'les amis 是朋友们，deux heures 是两点。试读两处 /z/。',
        { context: 'Les amis arrivent à deux heures. Les étudiants arrivent à trois heures.' },
      ),
    ],
    output: '给接站的同学发语音，分别说出两组人的到达时间。回听 les、deux 和 trois 后面的联诵。',
    model: 'Les étudiants arrivent à deux heures. Les amis de Luc arrivent à trois heures.',
    homework: [
      write(
        1,
        '给 ami 加阳性单数定冠词，写出整个词组。',
        'l’ami',
        'le 在元音前省音为 l’。',
        'produce',
      ),
      write(
        2,
        '听写时间，使用法语单词，保留开头的介词。',
        'à deux heures',
        'à 带钝音符，deux 末尾写 x，heures 用复数。',
        'recall',
        { audio: 'À deux heures.' },
      ),
      write(
        2,
        '把 les amis 换成“三个朋友”，用法语单词写出词组，保留复数。',
        'trois amis',
        'trois 的 s 也会在 amis 前联诵为 /z/。',
        'transfer',
      ),
    ],
    summary: [
      '区分 avec elle、l’ami 和 les amis 的读法。',
      '在节奏组末尾略延长，记住 et 后不联诵。',
    ],
  }),
]
