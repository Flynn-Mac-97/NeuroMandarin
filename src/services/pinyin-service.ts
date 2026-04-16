// =====================================================================
// Pinyin Service — conversion, normalization, tone detection, lookup map
// =====================================================================

import type { Tone } from '@/types';

// ==================== TONE DATA ====================

export const TONE_PATHS: Record<number, string> = {
  1: 'M 15 25 L 105 25',
  2: 'M 15 55 Q 60 50 105 20',
  3: 'M 15 30 Q 40 65 60 60 Q 80 55 105 25',
  4: 'M 15 15 Q 60 30 105 65',
  5: 'M 15 45 Q 60 42 105 45',
};

export const TONE_COLORS: Record<number, string> = {
  1: '#ef4444', 2: '#f97316', 3: '#22c55e', 4: '#3b82f6', 5: '#9ca3af',
};

export const TONE_NAMES: Record<number, string> = {
  1: 'Tone 1 — High Flat',
  2: 'Tone 2 — Rising',
  3: 'Tone 3 — Dipping',
  4: 'Tone 4 — Falling',
  5: 'Tone 5 — Neutral',
};

export function toneLabel(tone: number): string {
  return TONE_NAMES[tone] || 'Unknown';
}

// ==================== PINYIN NORMALIZATION ====================

const TONE_MARK_MAP: Record<string, string> = {
  'ā': 'a1', 'á': 'a2', 'ǎ': 'a3', 'à': 'a4',
  'ē': 'e1', 'é': 'e2', 'ě': 'e3', 'è': 'e4',
  'ī': 'i1', 'í': 'i2', 'ǐ': 'i3', 'ì': 'i4',
  'ō': 'o1', 'ó': 'o2', 'ǒ': 'o3', 'ò': 'o4',
  'ū': 'u1', 'ú': 'u2', 'ǔ': 'u3', 'ù': 'u4',
  'ǖ': 'v1', 'ǘ': 'v2', 'ǚ': 'v3', 'ǜ': 'v4',
};

/** Convert tone-marked pinyin (e.g. "zhī") to numbered form (e.g. "zhi1") */
export function normalizePinyinInput(input: string): string {
  let tone = '5';
  let result = input;
  for (const [mark, replacement] of Object.entries(TONE_MARK_MAP)) {
    if (result.includes(mark)) {
      const letter = replacement[0];
      tone = replacement[1];
      result = result.replace(mark, letter);
      break;
    }
  }
  return result + tone;
}

/** Detect tone from marked pinyin */
export function guessTone(pinyin: string): Tone {
  const marks: Record<string, Tone> = {
    'ā': 1, 'á': 2, 'ǎ': 3, 'à': 4,
    'ē': 1, 'é': 2, 'ě': 3, 'è': 4,
    'ī': 1, 'í': 2, 'ǐ': 3, 'ì': 4,
    'ō': 1, 'ó': 2, 'ǒ': 3, 'ò': 4,
    'ū': 1, 'ú': 2, 'ǔ': 3, 'ù': 4,
    'ǖ': 1, 'ǘ': 2, 'ǚ': 3, 'ǜ': 4,
  };
  for (const ch of pinyin) {
    if (marks[ch]) return marks[ch];
  }
  return 5;
}

/** Convert toned pinyin to numbered form (first syllable) */
export function makePinyinInput(pinyin: string): string {
  return normalizePinyinInput(pinyin.split(' ')[0].toLowerCase());
}

// ==================== PINYIN DICTIONARY ====================

/** Map of Chinese characters/words → their pinyin (for lookup-added words) */
export const PINYIN_MAP: Record<string, string> = {
  '的': 'de', '一': 'yī', '是': 'shì', '不': 'bù', '了': 'le', '人': 'rén', '我': 'wǒ', '在': 'zài', '有': 'yǒu', '他': 'tā',
  '这': 'zhè', '中': 'zhōng', '大': 'dà', '来': 'lái', '上': 'shàng', '国': 'guó', '个': 'gè', '到': 'dào', '说': 'shuō', '们': 'men',
  '为': 'wèi', '子': 'zǐ', '和': 'hé', '你': 'nǐ', '地': 'dì', '出': 'chū', '会': 'huì', '时': 'shí', '要': 'yào', '也': 'yě',
  '就': 'jiù', '女': 'nǚ', '那': 'nà', '得': 'de', '于': 'yú', '着': 'zhe', '下': 'xià', '自': 'zì', '之': 'zhī', '年': 'nián',
  '过': 'guò', '发': 'fā', '后': 'hòu', '作': 'zuò', '里': 'lǐ', '用': 'yòng', '道': 'dào', '行': 'xíng', '所': 'suǒ', '然': 'rán',
  '家': 'jiā', '种': 'zhǒng', '事': 'shì', '成': 'chéng', '方': 'fāng', '多': 'duō', '经': 'jīng', '么': 'me', '去': 'qù', '法': 'fǎ',
  '学': 'xué', '如': 'rú', '都': 'dōu', '同': 'tóng', '现': 'xiàn', '当': 'dāng', '没': 'méi', '动': 'dòng', '面': 'miàn', '起': 'qǐ',
  '看': 'kàn', '定': 'dìng', '天': 'tiān', '分': 'fēn', '还': 'hái', '进': 'jìn', '好': 'hǎo', '小': 'xiǎo', '部': 'bù', '其': 'qí',
  '些': 'xiē', '主': 'zhǔ', '样': 'yàng', '理': 'lǐ', '心': 'xīn', '她': 'tā', '本': 'běn', '前': 'qián', '开': 'kāi', '但': 'dàn',
  '因': 'yīn', '只': 'zhǐ', '从': 'cóng', '想': 'xiǎng', '实': 'shí', '日': 'rì', '军': 'jūn', '者': 'zhě', '意': 'yì', '无': 'wú',
  '力': 'lì', '它': 'tā', '与': 'yǔ', '长': 'cháng', '把': 'bǎ', '机': 'jī', '十': 'shí', '民': 'mín', '公': 'gōng',
  '已': 'yǐ', '工': 'gōng', '使': 'shǐ', '情': 'qíng', '明': 'míng', '性': 'xìng', '知': 'zhī', '全': 'quán', '三': 'sān',
  '又': 'yòu', '关': 'guān', '点': 'diǎn', '正': 'zhèng', '业': 'yè', '外': 'wài', '两': 'liǎng', '高': 'gāo', '间': 'jiān',
  '问': 'wèn', '很': 'hěn', '最': 'zuì', '重': 'zhòng', '物': 'wù', '手': 'shǒu', '向': 'xiàng',
  '头': 'tóu', '文': 'wén', '体': 'tǐ', '美': 'měi', '见': 'jiàn', '被': 'bèi', '什': 'shén',
  '二': 'èr', '等': 'děng', '新': 'xīn', '己': 'jǐ', '身': 'shēn', '果': 'guǒ', '加': 'jiā',
  '西': 'xī', '月': 'yuè', '话': 'huà', '合': 'hé', '回': 'huí', '内': 'nèi', '信': 'xìn',
  '老': 'lǎo', '给': 'gěi', '世': 'shì', '位': 'wèi', '次': 'cì', '门': 'mén',
  '先': 'xiān', '海': 'hǎi', '通': 'tōng', '教': 'jiào', '儿': 'ér', '东': 'dōng', '声': 'shēng',
  '立': 'lì', '及': 'jí', '比': 'bǐ', '水': 'shuǐ', '名': 'míng', '真': 'zhēn',
  '走': 'zǒu', '各': 'gè', '入': 'rù', '几': 'jǐ', '口': 'kǒu', '认': 'rèn', '平': 'píng',
  '气': 'qì', '活': 'huó', '别': 'bié', '打': 'dǎ', '变': 'biàn', '四': 'sì',
  '电': 'diàn', '数': 'shù', '安': 'ān', '少': 'shǎo', '报': 'bào', '才': 'cái',
  '反': 'fǎn', '受': 'shòu', '太': 'tài', '量': 'liàng', '再': 'zài', '感': 'gǎn', '做': 'zuò',
  '接': 'jiē', '必': 'bì', '场': 'chǎng', '件': 'jiàn', '计': 'jì', '管': 'guǎn', '期': 'qī', '市': 'shì',
  '山': 'shān', '金': 'jīn', '指': 'zhǐ', '许': 'xǔ', '区': 'qū', '保': 'bǎo',
  '队': 'duì', '空': 'kōng', '马': 'mǎ',
  '科': 'kē', '五': 'wǔ', '眼': 'yǎn', '书': 'shū', '听': 'tīng', '白': 'bái',
  '光': 'guāng', '放': 'fàng', '难': 'nán',
  '思': 'sī', '王': 'wáng', '完': 'wán', '色': 'sè', '路': 'lù', '记': 'jì',
  '南': 'nán', '品': 'pǐn', '住': 'zhù',
  '死': 'sǐ', '该': 'gāi', '交': 'jiāo', '万': 'wàn',
  '觉': 'jué', '师': 'shī', '清': 'qīng', '今': 'jīn',
  '让': 'ràng', '带': 'dài', '争': 'zhēng', '运': 'yùn', '笑': 'xiào',
  '飞': 'fēi', '风': 'fēng', '步': 'bù', '改': 'gǎi', '收': 'shōu',
  '每': 'měi', '车': 'chē', '亲': 'qīn', '快': 'kuài',
  '办': 'bàn', '往': 'wǎng', '元': 'yuán', '英': 'yīng',
  '近': 'jìn', '失': 'shī', '远': 'yuǎn', '叫': 'jiào',
  '花': 'huā', '吃': 'chī', '喝': 'hē', '茶': 'chá', '饭': 'fàn', '菜': 'cài', '鱼': 'yú', '肉': 'ròu', '米': 'mǐ',
  '酒': 'jiǔ', '买': 'mǎi', '卖': 'mài', '钱': 'qián', '块': 'kuài', '谢': 'xiè', '请': 'qǐng', '对': 'duì', '错': 'cuò',
  '早': 'zǎo', '晚': 'wǎn', '午': 'wǔ', '哪': 'nǎ', '谁': 'shuí', '吗': 'ma', '妈': 'mā',
  '爸': 'bà', '哥': 'gē', '姐': 'jiě', '弟': 'dì', '妹': 'mèi', '朋': 'péng', '友': 'yǒu', '爱': 'ài',
  '累': 'lèi', '忙': 'máng', '慢': 'màn', '冷': 'lěng', '饿': 'è', '渴': 'kě', '病': 'bìng', '痛': 'tòng', '药': 'yào', '医': 'yī',
  '左': 'zuǒ', '右': 'yòu', '低': 'dī', '短': 'duǎn', '深': 'shēn', '轻': 'qīng',
  '旧': 'jiù', '黑': 'hēi', '红': 'hóng', '黄': 'huáng', '绿': 'lǜ', '蓝': 'lán',
  '春': 'chūn', '夏': 'xià', '秋': 'qiū', '冬': 'dōng', '雨': 'yǔ', '雪': 'xuě', '云': 'yún', '星': 'xīng', '阳': 'yáng',
  '河': 'hé', '湖': 'hú', '树': 'shù', '草': 'cǎo', '鸟': 'niǎo',
  '狗': 'gǒu', '猫': 'māo', '牛': 'niú', '羊': 'yáng', '鸡': 'jī', '猪': 'zhū',
  '桌': 'zhuō', '椅': 'yǐ', '床': 'chuáng', '窗': 'chuāng', '灯': 'dēng', '楼': 'lóu', '房': 'fáng',
  '站': 'zhàn', '坐': 'zuò', '跑': 'pǎo', '跳': 'tiào', '唱': 'chàng', '画': 'huà', '写': 'xiě',
  '读': 'dú', '懂': 'dǒng', '帮': 'bāng',
  '送': 'sòng', '拿': 'ná', '穿': 'chuān', '洗': 'xǐ', '玩': 'wán',
  '睡': 'shuì', '找': 'zhǎo', '哭': 'kū', '喜': 'xǐ', '欢': 'huān',
  '忘': 'wàng', '希': 'xī', '望': 'wàng', '需': 'xū', '能': 'néng', '可': 'kě', '应': 'yīng', '须': 'xū',
  '您': 'nín',
  '谢谢': 'xièxie', '你好': 'nǐhǎo', '再见': 'zàijiàn',
  '什么': 'shénme', '怎么': 'zěnme', '为什么': 'wèishénme',
  '可以': 'kěyǐ', '应该': 'yīnggāi', '需要': 'xūyào', '喜欢': 'xǐhuān', '知道': 'zhīdào',
  '觉得': 'juéde', '希望': 'xīwàng', '高兴': 'gāoxìng', '开心': 'kāixīn', '漂亮': 'piàoliang',
  '简单': 'jiǎndān', '容易': 'róngyì', '有趣': 'yǒuqù',
  '好吃': 'hǎochī', '好看': 'hǎokàn', '欢迎': 'huānyíng', '加油': 'jiāyóu',
  '图书馆': 'túshūguǎn', '打车': 'dǎchē', '出租车': 'chūzūchē', '火车站': 'huǒchēzhàn',
  '飞机场': 'fēijīchǎng', '公共汽车': 'gōnggòngqìchē', '地铁': 'dìtiě', '银行': 'yínháng',
  '医院': 'yīyuàn', '学校': 'xuéxiào', '超市': 'chāoshì', '饭店': 'fàndiàn', '宾馆': 'bīnguǎn',
  '公司': 'gōngsī', '咖啡': 'kāfēi', '电脑': 'diànnǎo', '手机': 'shǒujī', '电视': 'diànshì',
  '电影': 'diànyǐng', '音乐': 'yīnyuè', '时候': 'shíhou', '时间': 'shíjiān', '昨天': 'zuótiān',
  '明天': 'míngtiān', '今天': 'jīntiān', '星期': 'xīngqī', '周末': 'zhōumò', '生日': 'shēngrì',
  '工作': 'gōngzuò', '学生': 'xuésheng', '老师': 'lǎoshī', '同学': 'tóngxué', '朋友': 'péngyou',
  '先生': 'xiānsheng', '小姐': 'xiǎojiě', '孩子': 'háizi', '女人': 'nǚrén', '男人': 'nánrén',
  '东西': 'dōngxi', '衣服': 'yīfu', '水果': 'shuǐguǒ', '苹果': 'píngguǒ', '西瓜': 'xīguā',
  '可能': 'kěnéng', '已经': 'yǐjīng', '一起': 'yīqǐ', '非常': 'fēicháng', '特别': 'tèbié',
  '一下': 'yīxià', '一点': 'yīdiǎn', '有点': 'yǒudiǎn', '比较': 'bǐjiào', '越来越': 'yuèláiyuè',
  '虽然': 'suīrán', '但是': 'dànshì', '因为': 'yīnwèi', '所以': 'suǒyǐ', '如果': 'rúguǒ',
  '或者': 'huòzhě', '还是': 'háishi', '而且': 'érqiě', '不过': 'búguò', '然后': 'ránhòu',
  '告诉': 'gàosu', '认为': 'rènwéi', '相信': 'xiāngxìn', '担心': 'dānxīn',
  '准备': 'zhǔnbèi', '打算': 'dǎsuàn', '决定': 'juédìng', '开始': 'kāishǐ', '结束': 'jiéshù',
  '问题': 'wèntí', '答案': "dá'àn", '考试': 'kǎoshì', '练习': 'liànxí', '作业': 'zuòyè',
  '生活': 'shēnghuó', '健康': 'jiànkāng', '运动': 'yùndòng', '旅游': 'lǚyóu', '散步': 'sànbù',
  '图': 'tú', '馆': 'guǎn', '故': 'gù', '租': 'zū', '火': 'huǒ', '银': 'yín',
  '院': 'yuàn', '校': 'xiào', '超': 'chāo', '宾': 'bīn', '司': 'sī', '脑': 'nǎo',
  '视': 'shì', '影': 'yǐng', '乐': 'lè', '候': 'hòu', '昨': 'zuó', '周': 'zhōu',
  '末': 'mò', '男': 'nán', '衣': 'yī', '服': 'fú', '苹': 'píng', '瓜': 'guā',
  '非': 'fēi', '常': 'cháng', '特': 'tè', '虽': 'suī', '或': 'huò', '而': 'ér',
  '且': 'qiě', '告': 'gào', '诉': 'sù', '担': 'dān', '准': 'zhǔn',
  '备': 'bèi', '算': 'suàn', '决': 'jué', '始': 'shǐ', '结': 'jié', '束': 'shù',
  '题': 'tí', '案': 'àn', '考': 'kǎo', '练': 'liàn', '健': 'jiàn',
  '康': 'kāng', '旅': 'lǚ', '游': 'yóu', '散': 'sàn',
  '岁': 'suì', '百': 'bǎi', '千': 'qiān', '零': 'líng', '号': 'hào',
  '第': 'dì', '层': 'céng', '条': 'tiáo', '张': 'zhāng', '双': 'shuāng',
  '瓶': 'píng', '杯': 'bēi', '碗': 'wǎn', '盘': 'pán', '筷': 'kuài',
  '刀': 'dāo', '叉': 'chā', '勺': 'sháo',
  '米饭': 'mǐfàn', '面条': 'miàntiáo', '包子': 'bāozi', '饺子': 'jiǎozi', '面包': 'miànbāo',
  '牛奶': 'niúnǎi', '果汁': 'guǒzhī',
  '奶': 'nǎi',
  '猪肉': 'zhūròu', '牛肉': 'niúròu', '鸡肉': 'jīròu',
  '鸡蛋': 'jīdàn', '蛋': 'dàn', '豆': 'dòu', '腐': 'fǔ', '豆腐': 'dòufu',
  '厕所': 'cèsuǒ', '厕': 'cè',
  '热': 'rè', '暖': 'nuǎn', '凉': 'liáng', '干': 'gān', '湿': 'shī',
  '胖': 'pàng', '瘦': 'shòu', '矮': 'ǎi', '年轻': 'niánqīng', '年纪': 'niánjì',
  '聪明': 'cōngming', '笨': 'bèn', '懒': 'lǎn', '勤': 'qín',
  '容': 'róng', '易': 'yì', '简': 'jiǎn', '单': 'dān', '复': 'fù', '杂': 'zá',
  '复杂': 'fùzá', '危险': 'wēixiǎn', '安全': 'ānquán',
  '危': 'wēi', '险': 'xiǎn',
  '重要': 'zhòngyào', '必须': 'bìxū',
  '着急': 'zháojí', '急': 'jí', '紧': 'jǐn', '松': 'sōng',
  '舒': 'shū', '适': 'shì', '舒服': 'shūfu',
  '聪': 'cōng',
};

/** Convert Chinese text to pinyin using the dictionary */
export function toPinyin(chinese: string): string {
  if (!chinese) return '';
  const chars = chinese.replace(/[^\u4e00-\u9fff\u3400-\u4dbf]/g, '');
  if (!chars) return '';

  const result: string[] = [];
  let i = 0;
  while (i < chars.length) {
    let matched = false;
    for (let len = 3; len >= 1; len--) {
      const slice = chars.substring(i, i + len);
      if (PINYIN_MAP[slice]) {
        result.push(PINYIN_MAP[slice]);
        i += len;
        matched = true;
        break;
      }
    }
    if (!matched) i++;
  }
  return result.join(' ').replace(/\s+/g, ' ').trim();
}
