// =====================================================================
// HSK Loader — parses concise HSK JSON files into app-ready HSKWord[]
// =====================================================================

import type { HSKRawEntry, HSKWord, Tone } from '@/types';

// Static JSON imports (Vite resolves these at build time)
import hsk1 from '@/data/1.min.json';
import hsk2 from '@/data/2.min.json';
import hsk3 from '@/data/3.min.json';
import hsk4 from '@/data/4.min.json';
import hsk5 from '@/data/5.min.json';
import hsk6 from '@/data/6.min.json';
import hsk7 from '@/data/7.min.json';

/** Guess tone number from numbered pinyin string (e.g. "ai4" → 4) */
function extractTone(numbered: string): Tone {
  // Take the first syllable's tone
  const match = numbered.match(/([1-5])/);
  if (match) return parseInt(match[1]) as Tone;
  return 5; // neutral
}

/** Parse a single raw HSK entry into an HSKWord */
function parseEntry(raw: HSKRawEntry, level: number): HSKWord {
  const form = raw.f[0]; // Use the first (primary) form
  const pinyin = form?.i?.y || '';
  const numbered = form?.i?.n || '';
  const meanings = form?.m || [];
  const traditional = form?.t || raw.s;
  const classifiers = form?.c || [];

  // Truncate first meaning for card display
  let meaning = meanings[0] || '';
  // Strip leading "to " for verbs in display, keep it short
  if (meaning.length > 50) meaning = meaning.substring(0, 47) + '...';

  return {
    id: `hsk${level}:${raw.s}`,
    simplified: raw.s,
    traditional,
    pinyin,
    pinyinNumbered: numbered,
    tone: extractTone(numbered),
    meanings,
    meaning,
    radical: raw.r || '',
    frequency: raw.q || 999999,
    partsOfSpeech: raw.p || [],
    hskLevel: level,
    classifiers,
  };
}

/** Parse an entire level's worth of raw entries */
function parseLevel(rawEntries: HSKRawEntry[], level: number): HSKWord[] {
  return rawEntries.map(entry => parseEntry(entry, level));
}

// ==================== CACHED DATA ====================

let _allWords: HSKWord[] | null = null;
let _byLevel: Map<number, HSKWord[]> | null = null;
let _bySimplified: Map<string, HSKWord> | null = null;

/** Initialize and cache all HSK words. Call once at startup. */
export function initHSKData(): void {
  if (_allWords) return; // already initialized

  const levels: [HSKRawEntry[], number][] = [
    [hsk1 as HSKRawEntry[], 1],
    [hsk2 as HSKRawEntry[], 2],
    [hsk3 as HSKRawEntry[], 3],
    [hsk4 as HSKRawEntry[], 4],
    [hsk5 as HSKRawEntry[], 5],
    [hsk6 as HSKRawEntry[], 6],
    [hsk7 as HSKRawEntry[], 7],
  ];

  _allWords = [];
  _byLevel = new Map();
  _bySimplified = new Map();

  for (const [rawEntries, level] of levels) {
    const words = parseLevel(rawEntries, level);
    const uniqueForLevel: HSKWord[] = [];
    for (const w of words) {
      // Skip duplicates — only keep the first (lowest level) occurrence
      if (_bySimplified.has(w.simplified)) continue;
      _bySimplified.set(w.simplified, w);
      _allWords.push(w);
      uniqueForLevel.push(w);
    }
    _byLevel.set(level, uniqueForLevel);
  }

  console.log(`[HSK] Loaded ${_allWords.length} unique words across 7 levels`);
}

/** Get all HSK words (flat array) */
export function getAllHSKWords(): HSKWord[] {
  if (!_allWords) initHSKData();
  return _allWords!;
}

/** Get HSK words for a specific level (1–7) */
export function getHSKWordsByLevel(level: number): HSKWord[] {
  if (!_byLevel) initHSKData();
  return _byLevel!.get(level) || [];
}

/** Find an HSK word by its simplified form */
export function findHSKWord(simplified: string): HSKWord | null {
  if (!_bySimplified) initHSKData();
  return _bySimplified!.get(simplified) || null;
}

/** Search HSK words by simplified, pinyin, or English meaning. Returns all matches. */
export function searchHSKWords(query: string): HSKWord[] {
  if (!_allWords) initHSKData();
  const q = query.toLowerCase().trim();
  if (!q) return [];

  // Exact simplified match first
  const exact = _bySimplified!.get(q);
  if (exact) return [exact];

  // Escape regex special chars then build word-boundary pattern
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const wordRe = new RegExp(`\\b${escaped}\\b`, 'i');

  // Normalize query pinyin: strip spaces so "nǐmen" matches "nǐ men"
  const qNoSpaces = q.replace(/\s+/g, '');

  const results: HSKWord[] = [];
  const seen = new Set<string>();

  for (const w of _allWords!) {
    if (seen.has(w.id)) continue;
    // Match pinyin (tone-marked or numbered) — compare with spaces stripped
    const pNorm = w.pinyin.toLowerCase().replace(/\s+/g, '');
    const pnNorm = w.pinyinNumbered.toLowerCase().replace(/\s+/g, '');
    if (pNorm === qNoSpaces || pnNorm === qNoSpaces) {
      results.push(w);
      seen.add(w.id);
      continue;
    }
    // Match English meaning (whole-word boundary match)
    for (const m of w.meanings) {
      if (wordRe.test(m)) {
        results.push(w);
        seen.add(w.id);
        break;
      }
    }
  }
  return results;
}

/** Find an HSK word by its card key (e.g. "hsk1:爱") */
export function findHSKWordByKey(key: string): HSKWord | null {
  const match = key.match(/^hsk(\d):(.+)$/);
  if (!match) return null;
  const level = parseInt(match[1]);
  const char = match[2];
  const words = getHSKWordsByLevel(level);
  return words.find(w => w.simplified === char) || null;
}

/** Get HSK level counts */
export function getHSKLevelCounts(): Record<number, number> {
  if (!_byLevel) initHSKData();
  const counts: Record<number, number> = {};
  for (let i = 1; i <= 7; i++) {
    counts[i] = (_byLevel!.get(i) || []).length;
  }
  return counts;
}
