// =====================================================================
// Translation Service — lookup via MyMemory API
// =====================================================================

import { containsChinese, extractChinese, cleanTranslation } from '@/core/utils';
import { toPinyin, guessTone, makePinyinInput } from '@/services/pinyin-service';
import type { LookupResult, Tone } from '@/types';
import {
  getSRSData,
  getDefaultSRSEntry,
  saveSRSData,
  getCustomCards,
  saveCustomCards,
  logActivity,
} from '@/services/srs-service';

interface TranslationMatch {
  translation: string;
  [key: string]: unknown;
}

interface TranslationResponse {
  responseData?: { translatedText?: string };
  matches?: TranslationMatch[];
}

async function translateText(text: string, from: string, to: string): Promise<TranslationResponse | null> {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${from}|${to}`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error('Translation error:', err);
    return null;
  }
}

/** Perform lookup for one or more comma-separated queries */
export async function lookupWords(raw: string): Promise<LookupResult[]> {
  const queries = raw.split(/[,，]/).map(s => s.trim()).filter(Boolean);
  if (queries.length === 0) return [];

  const tasks = queries.map(async (q): Promise<LookupResult[]> => {
    const isChinese = containsChinese(q);
    const from = isChinese ? 'zh' : 'en';
    const to = isChinese ? 'en' : 'zh';

    try {
      const data = await translateText(q, from, to);
      if (!data) return [];

      const items: LookupResult[] = [];
      const seen = new Set<string>();

      if (data.matches) {
        for (const m of data.matches) {
          let t = cleanTranslation(m.translation);
          if (!t || seen.has(t.toLowerCase())) continue;
          seen.add(t.toLowerCase());

          let chinese: string;
          let english: string;
          if (isChinese) {
            chinese = extractChinese(q) || q;
            english = t;
          } else {
            chinese = extractChinese(t);
            english = q;
          }
          if (!chinese) continue;

          const pinyin = toPinyin(chinese);
          items.push({
            chinese,
            pinyin,
            english: cleanTranslation(english),
            query: q,
            tone: guessTone(pinyin) as Tone,
            pinyinInput: makePinyinInput(pinyin),
            checked: false,
            alreadyAdded: false,
          });
        }
      }

      if (items.length === 0 && data.responseData?.translatedText) {
        let t = cleanTranslation(data.responseData.translatedText);
        let chinese: string;
        let english: string;
        if (isChinese) {
          chinese = extractChinese(q) || q;
          english = t;
        } else {
          chinese = extractChinese(t);
          english = q;
        }
        if (chinese) {
          const pinyin = toPinyin(chinese);
          items.push({
            chinese,
            pinyin,
            english: cleanTranslation(english),
            query: q,
            tone: guessTone(pinyin) as Tone,
            pinyinInput: makePinyinInput(pinyin),
            checked: false,
            alreadyAdded: false,
          });
        }
      }
      return items;
    } catch {
      return [];
    }
  });

  const allResults = await Promise.all(tasks);
  const globalSeen = new Set<string>();
  const srs = getSRSData();
  const results: LookupResult[] = [];

  for (const group of allResults) {
    for (const item of group) {
      const key = item.chinese + '||' + item.english.toLowerCase();
      if (globalSeen.has(key)) continue;
      globalSeen.add(key);
      const alreadyAdded = !!srs[`custom:${item.chinese}`] ||
        Object.keys(srs).some(k => k.endsWith(':' + item.chinese));
      results.push({ ...item, alreadyAdded });
    }
  }

  // Auto-check best result per query
  const autoChecked = new Set<string>();
  for (const r of results) {
    if (!autoChecked.has(r.query) && !r.alreadyAdded) {
      r.checked = true;
      autoChecked.add(r.query);
    }
  }

  return results;
}

/** Add selected lookup results to SRS */
export function addLookupResults(results: LookupResult[]): number {
  const toAdd = results.filter(r => r.checked && !r.alreadyAdded);
  if (toAdd.length === 0) return 0;

  const srs = getSRSData();
  const custom = getCustomCards();
  let count = 0;

  for (const r of toAdd) {
    const key = `custom:${r.chinese}`;
    if (srs[key]) continue;
    srs[key] = getDefaultSRSEntry(key);
    custom.push({
      char: r.chinese,
      pinyin: r.pinyin,
      pinyinInput: r.pinyinInput || makePinyinInput(r.pinyin),
      tone: r.tone || guessTone(r.pinyin),
      meaning: r.english,
      emoji: '📝',
      example: '',
      radical: '',
      radicalName: 'Custom',
    });
    count++;
  }

  saveSRSData(srs);
  saveCustomCards(custom);
  logActivity(`Added ${count} word${count > 1 ? 's' : ''} from lookup`);
  return count;
}
