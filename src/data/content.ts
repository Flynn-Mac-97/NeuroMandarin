// =====================================================================
// Content Database — Units, cards, confusable pairs, pinyin data
// =====================================================================

import type { Unit, CardWithUnit, ResolvedCard, ConfusableEntry, DiscriminativePair, SRSData, CustomCard } from '@/types';
import { getCustomCards } from '@/services/srs-service';
import { findHSKWordByKey } from '@/data/hsk-loader';

// ==================== UNIT DATA ====================

export const UNITS: Unit[] = [
  {
    id: 'water',
    radical: '氵',
    radicalName: 'Water',
    radicalMeaning: 'Semantic link to liquids & fluids',
    color: 'bg-cyan-100 text-cyan-700 border-cyan-200',
    iconBg: 'bg-cyan-100',
    iconColor: 'text-cyan-600',
    cards: [
      { char: '汁', pinyin: 'zhī', pinyinInput: 'zhi1', tone: 1, meaning: 'Juice', emoji: '🧃', example: '果汁 (guǒzhī) — fruit juice' },
      { char: '河', pinyin: 'hé', pinyinInput: 'he2', tone: 2, meaning: 'River', emoji: '🏞️', example: '河水 (héshuǐ) — river water' },
      { char: '海', pinyin: 'hǎi', pinyinInput: 'hai3', tone: 3, meaning: 'Ocean / Sea', emoji: '🌊', example: '大海 (dàhǎi) — the sea' },
      { char: '湖', pinyin: 'hú', pinyinInput: 'hu2', tone: 2, meaning: 'Lake', emoji: '🏕️', example: '湖水 (húshuǐ) — lake water' },
      { char: '泪', pinyin: 'lèi', pinyinInput: 'lei4', tone: 4, meaning: 'Tears', emoji: '😢', example: '眼泪 (yǎnlèi) — tears' },
      { char: '汤', pinyin: 'tāng', pinyinInput: 'tang1', tone: 1, meaning: 'Soup', emoji: '🍲', example: '鸡汤 (jītāng) — chicken soup' },
    ],
  },
  {
    id: 'person',
    radical: '亻',
    radicalName: 'Person',
    radicalMeaning: 'Semantic link to people & actions',
    color: 'bg-amber-100 text-amber-700 border-amber-200',
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
    cards: [
      { char: '你', pinyin: 'nǐ', pinyinInput: 'ni3', tone: 3, meaning: 'You', emoji: '👉', example: '你好 (nǐhǎo) — hello' },
      { char: '他', pinyin: 'tā', pinyinInput: 'ta1', tone: 1, meaning: 'He / Him', emoji: '👨', example: '他是 (tā shì) — he is' },
      { char: '们', pinyin: 'men', pinyinInput: 'men5', tone: 5, meaning: 'Plural marker', emoji: '👥', example: '我们 (wǒmen) — we / us' },
      { char: '做', pinyin: 'zuò', pinyinInput: 'zuo4', tone: 4, meaning: 'To do / make', emoji: '🛠️', example: '做饭 (zuòfàn) — cook' },
      { char: '住', pinyin: 'zhù', pinyinInput: 'zhu4', tone: 4, meaning: 'To live / reside', emoji: '🏠', example: '住在 (zhù zài) — live at' },
      { char: '休', pinyin: 'xiū', pinyinInput: 'xiu1', tone: 1, meaning: 'To rest', emoji: '😴', example: '休息 (xiūxi) — rest' },
    ],
  },
  {
    id: 'mouth',
    radical: '口',
    radicalName: 'Mouth',
    radicalMeaning: 'Semantic link to speech, eating & sounds',
    color: 'bg-rose-100 text-rose-700 border-rose-200',
    iconBg: 'bg-rose-100',
    iconColor: 'text-rose-600',
    cards: [
      { char: '吃', pinyin: 'chī', pinyinInput: 'chi1', tone: 1, meaning: 'To eat', emoji: '🍜', example: '吃饭 (chīfàn) — eat a meal' },
      { char: '喝', pinyin: 'hē', pinyinInput: 'he1', tone: 1, meaning: 'To drink', emoji: '🥤', example: '喝水 (hē shuǐ) — drink water' },
      { char: '叫', pinyin: 'jiào', pinyinInput: 'jiao4', tone: 4, meaning: 'To call / be called', emoji: '📢', example: '我叫 (wǒ jiào) — my name is' },
      { char: '吗', pinyin: 'ma', pinyinInput: 'ma5', tone: 5, meaning: 'Question particle', emoji: '❓', example: '好吗？(hǎo ma?) — okay?' },
      { char: '听', pinyin: 'tīng', pinyinInput: 'ting1', tone: 1, meaning: 'To listen', emoji: '👂', example: '听音乐 (tīng yīnyuè) — listen to music' },
      { char: '唱', pinyin: 'chàng', pinyinInput: 'chang4', tone: 4, meaning: 'To sing', emoji: '🎤', example: '唱歌 (chànggē) — sing a song' },
    ],
  },
  {
    id: 'heart',
    radical: '忄/ 心',
    radicalName: 'Heart / Mind',
    radicalMeaning: 'Semantic link to emotions & thoughts',
    color: 'bg-pink-100 text-pink-700 border-pink-200',
    iconBg: 'bg-pink-100',
    iconColor: 'text-pink-600',
    cards: [
      { char: '想', pinyin: 'xiǎng', pinyinInput: 'xiang3', tone: 3, meaning: 'To think / want', emoji: '💭', example: '我想 (wǒ xiǎng) — I think / I want' },
      { char: '忙', pinyin: 'máng', pinyinInput: 'mang2', tone: 2, meaning: 'Busy', emoji: '⏰', example: '很忙 (hěn máng) — very busy' },
      { char: '怕', pinyin: 'pà', pinyinInput: 'pa4', tone: 4, meaning: 'To fear', emoji: '😨', example: '害怕 (hàipà) — afraid' },
      { char: '快', pinyin: 'kuài', pinyinInput: 'kuai4', tone: 4, meaning: 'Fast / happy', emoji: '⚡', example: '快乐 (kuàilè) — happy' },
      { char: '情', pinyin: 'qíng', pinyinInput: 'qing2', tone: 2, meaning: 'Feeling / emotion', emoji: '💗', example: '感情 (gǎnqíng) — feelings' },
      { char: '懂', pinyin: 'dǒng', pinyinInput: 'dong3', tone: 3, meaning: 'To understand', emoji: '🧠', example: '看懂 (kàndǒng) — understand by reading' },
    ],
  },
  {
    id: 'hand',
    radical: '扌',
    radicalName: 'Hand',
    radicalMeaning: 'Semantic link to manual actions',
    color: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    iconBg: 'bg-indigo-100',
    iconColor: 'text-indigo-600',
    cards: [
      { char: '打', pinyin: 'dǎ', pinyinInput: 'da3', tone: 3, meaning: 'To hit / make (a call)', emoji: '👊', example: '打电话 (dǎ diànhuà) — make a call' },
      { char: '找', pinyin: 'zhǎo', pinyinInput: 'zhao3', tone: 3, meaning: 'To look for', emoji: '🔍', example: '找到 (zhǎodào) — found' },
      { char: '拉', pinyin: 'lā', pinyinInput: 'la1', tone: 1, meaning: 'To pull', emoji: '🤏', example: '拉开 (lākāi) — pull open' },
      { char: '推', pinyin: 'tuī', pinyinInput: 'tui1', tone: 1, meaning: 'To push', emoji: '🫸', example: '推门 (tuī mén) — push the door' },
      { char: '换', pinyin: 'huàn', pinyinInput: 'huan4', tone: 4, meaning: 'To change / exchange', emoji: '🔄', example: '换钱 (huàn qián) — exchange money' },
      { char: '把', pinyin: 'bǎ', pinyinInput: 'ba3', tone: 3, meaning: 'To hold / particle', emoji: '✋', example: '把门关上 — close the door' },
    ],
  },
];

// ==================== FLATTEN CARDS ====================

/** Get all unit cards with unit context attached */
export function getAllCards(): CardWithUnit[] {
  const all: CardWithUnit[] = [];
  for (const unit of UNITS) {
    for (const card of unit.cards) {
      all.push({
        ...card,
        unitId: unit.id,
        radical: unit.radical,
        radicalName: unit.radicalName,
        radicalMeaning: unit.radicalMeaning,
      });
    }
  }
  return all;
}

/** Find a card by its SRS key. Checks units first, then HSK, then custom cards. */
export function findCardByKey(key: string): ResolvedCard | null {
  const [source, ...charParts] = key.split(':');
  const char = charParts.join(':');

  // Check unit cards
  for (const unit of UNITS) {
    if (unit.id === source) {
      const c = unit.cards.find(cd => cd.char === char);
      if (c) return { ...c, radical: unit.radical, radicalName: unit.radicalName };
    }
  }

  // Check HSK cards (keys like "hsk1:爱")
  const hskWord = findHSKWordByKey(key);
  if (hskWord) {
    return {
      char: hskWord.simplified,
      pinyin: hskWord.pinyin,
      pinyinInput: hskWord.pinyinNumbered,
      tone: hskWord.tone,
      meaning: hskWord.meaning,
      emoji: '',
      example: hskWord.meanings.length > 1 ? hskWord.meanings.slice(0, 3).join('; ') : '',
      radical: hskWord.radical,
      radicalName: `HSK ${hskWord.hskLevel}`,
    };
  }

  // Check custom cards
  const custom = getCustomCards();
  const cc = custom.find(c => c.char === char);
  if (cc) return { ...cc, radical: '', radicalName: 'Custom' };
  return null;
}

// ==================== CONFUSABLE PAIRS ====================

const CONFUSABLE_PAIRS: [string, string, string][] = [
  ['人', '入', 'person vs. enter — stroke angle differs'],
  ['大', '太', 'big vs. too — extra dot'],
  ['大', '犬', 'big vs. dog — extra dot position'],
  ['日', '目', 'sun vs. eye — extra horizontal stroke'],
  ['日', '曰', 'sun vs. say — width difference'],
  ['天', '夫', 'sky vs. husband — top stroke'],
  ['土', '士', 'earth vs. scholar — stroke length'],
  ['已', '己', 'already vs. self — gap in stroke'],
  ['已', '巳', 'already vs. snake — closed/open'],
  ['末', '未', 'end vs. not yet — stroke length'],
  ['千', '干', 'thousand vs. dry — top stroke'],
  ['王', '玉', 'king vs. jade — dot'],
  ['田', '由', 'field vs. from — bottom line'],
  ['刀', '力', 'knife vs. power — stroke shape'],
  ['九', '丸', 'nine vs. ball — dot'],
  ['午', '牛', 'noon vs. cow — top stroke'],
  ['买', '卖', 'buy vs. sell — extra top part'],
  ['拿', '拳', 'take vs. fist — bottom radical'],
  ['问', '间', 'ask vs. between — inside component'],
  ['快', '块', 'fast vs. piece — radical difference'],
  ['很', '跟', 'very vs. follow — left radical'],
  ['请', '清', 'please vs. clear — left radical'],
  ['请', '情', 'please vs. feeling — left radical'],
  ['清', '情', 'clear vs. feeling — left radical'],
  ['做', '作', 'to do vs. to make — right component'],
  ['他', '她', 'he vs. she — left radical'],
  ['他', '它', 'he vs. it — top component'],
  ['看', '着', 'look vs. aspect — component arrangement'],
  ['远', '近', 'far vs. near — inner component'],
  ['吃', '喝', 'eat vs. drink — right component complexity'],
  ['住', '往', 'live vs. go toward — right component'],
  ['找', '我', 'look for vs. I — left radical'],
  ['开', '关', 'open vs. close — structure'],
  ['没', '每', 'not have vs. every — right side'],
  ['洗', '选', 'wash vs. choose — right side'],
  ['话', '活', 'speech vs. live — left radical'],
  ['机', '几', 'machine vs. how many — left radical'],
  ['鸡', '鸟', 'chicken vs. bird — left component'],
  ['猪', '猫', 'pig vs. cat — right component'],
  ['冷', '令', 'cold vs. order — ice radical'],
  ['低', '底', 'low vs. bottom — additional strokes'],
];

/** Build lookup map: character → confusable entries */
function buildConfusableMap(): Map<string, ConfusableEntry[]> {
  const map = new Map<string, ConfusableEntry[]>();
  for (const [a, b, desc] of CONFUSABLE_PAIRS) {
    if (!map.has(a)) map.set(a, []);
    if (!map.has(b)) map.set(b, []);
    map.get(a)!.push({ char: b, description: desc });
    map.get(b)!.push({ char: a, description: desc });
  }
  return map;
}

const CONFUSABLE_MAP = buildConfusableMap();

/** Find confusable characters that are also in the user's SRS collection */
export function findConfusables(character: string, srsData: SRSData): ConfusableEntry[] {
  const confusables = CONFUSABLE_MAP.get(character);
  if (!confusables || confusables.length === 0) return [];

  const srsChars = new Map<string, string>();
  for (const key of Object.keys(srsData)) {
    const parts = key.split(':');
    const char = parts.slice(1).join(':');
    srsChars.set(char, key);
  }

  return confusables
    .filter(c => srsChars.has(c.char))
    .map(c => ({ ...c, cardKey: srsChars.get(c.char) }));
}

/** Build discriminative pair list from SRS data */
export function buildDiscriminativePairs(srs: SRSData): DiscriminativePair[] {
  const pairs: DiscriminativePair[] = [];
  const seen = new Set<string>();
  const entries = Object.values(srs);

  for (const entry of entries) {
    const card = findCardByKey(entry.cardKey);
    if (!card) continue;
    const confusables = findConfusables(card.char, srs);
    for (const c of confusables) {
      const pairId = [card.char, c.char].sort().join('|');
      if (seen.has(pairId)) continue;
      seen.add(pairId);
      pairs.push({
        charA: card.char,
        charB: c.char,
        description: c.description,
        cardKeyA: entry.cardKey,
        cardKeyB: c.cardKey!,
      });
    }
  }
  return pairs;
}
