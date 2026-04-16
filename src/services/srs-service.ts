// =====================================================================
// SRS Service — manages SRS data, streaks, activity log
// =====================================================================

import type { SRSEntry, SRSData, StreakData, ActivityEntry, MasteryInfo, FSRSGrade } from '@/types';
import { StorageKey } from '@/types';
import { load, save } from '@/core/storage';
import { todayStr, addDays, timeAgo } from '@/core/date-utils';
import {
  createFSRSCard,
  processFSRS,
  getCardRetrievability,
  migrateFromSM2,
  getPreSleepQueue as _getPreSleepQueue,
} from '@/core/fsrs';

// ==================== SRS DATA ====================

export function getSRSData(): SRSData {
  return load<SRSData>(StorageKey.SRS, {});
}

export function saveSRSData(data: SRSData): void {
  save(StorageKey.SRS, data);
}

export function cardKey(unitId: string, char: string): string {
  return `${unitId}:${char}`;
}

export function getDefaultSRSEntry(key: string): SRSEntry {
  return createFSRSCard(key);
}

export function getDueCards(): SRSEntry[] {
  const srs = getSRSData();
  const today = todayStr();
  return Object.values(srs).filter(e => e.dueDate <= today);
}

export function processSRS(entry: SRSEntry, grade: FSRSGrade): SRSEntry {
  return processFSRS(entry, grade);
}

export { getCardRetrievability, getPreSleepQueue } from '@/core/fsrs';

function getPreSleepQueue(srsData: SRSData): SRSEntry[] {
  return _getPreSleepQueue(srsData);
}

// ==================== MIGRATION ====================

export function ensureFSRSMigration(): void {
  const srs = getSRSData();
  let migrated = false;
  for (const key of Object.keys(srs)) {
    const entry = srs[key] as SRSEntry & { efactor?: number; stability?: number };
    if (entry.efactor !== undefined && entry.stability === undefined) {
      srs[key] = migrateFromSM2(entry as any);
      migrated = true;
    }
  }
  if (migrated) {
    saveSRSData(srs);
    console.log('[FSRS-6] Migrated legacy SM-2 entries to FSRS format.');
  }
}

// ==================== STREAK ====================

export function getStreak(): number {
  const s = load<StreakData>(StorageKey.STREAK, { count: 0, lastDate: null });
  const today = todayStr();
  const yesterday = addDays(today, -1);
  if (s.lastDate === today || s.lastDate === yesterday) return s.count;
  return 0;
}

export function bumpStreak(): StreakData {
  const s = load<StreakData>(StorageKey.STREAK, { count: 0, lastDate: null });
  const today = todayStr();
  if (s.lastDate === today) return s;
  const yesterday = addDays(today, -1);
  s.count = (s.lastDate === yesterday) ? s.count + 1 : 1;
  s.lastDate = today;
  save(StorageKey.STREAK, s);
  return s;
}

// ==================== ACTIVITY LOG ====================

export function logActivity(text: string): void {
  const log = load<ActivityEntry[]>(StorageKey.ACTIVITY, []);
  log.unshift({ text, time: Date.now() });
  if (log.length > 20) log.length = 20;
  save(StorageKey.ACTIVITY, log);
}

export function getActivityLog(): ActivityEntry[] {
  return load<ActivityEntry[]>(StorageKey.ACTIVITY, []);
}

export function formatActivityEntry(entry: ActivityEntry): { text: string; ago: string } {
  return { text: entry.text, ago: timeAgo(entry.time) };
}

// ==================== MASTERY ====================

export function getMasteryInfo(entry: SRSEntry): MasteryInfo {
  const total = entry.totalReviews || 0;
  const correct = entry.correctCount || 0;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
  const rep = entry.reps || 0;
  const stability = entry.stability || 0;

  let level: MasteryInfo['level'];
  let label: string;
  let color: string;
  let pct: number;
  let stars: number;

  if (total === 0 || entry.state === 'new') {
    level = 'new'; label = 'New'; color = 'bg-slate-200 text-slate-600'; pct = 0; stars = 0;
  } else if (stability >= 30 && rep >= 5 && accuracy >= 70) {
    level = 'mastered'; label = 'Mastered'; color = 'bg-green-100 text-green-700'; pct = 100; stars = 5;
  } else if (stability >= 14 && rep >= 4 && accuracy >= 60) {
    level = 'familiar'; label = 'Familiar'; color = 'bg-blue-100 text-blue-700'; pct = 80; stars = 4;
  } else if (stability >= 7 || (rep >= 3 && accuracy >= 60)) {
    level = 'familiar'; label = 'Familiar'; color = 'bg-blue-100 text-blue-700'; pct = 60; stars = 3;
  } else if (total >= 2) {
    level = 'learning'; label = 'Learning'; color = 'bg-amber-100 text-amber-700'; pct = 35; stars = 2;
  } else {
    level = 'learning'; label = 'Learning'; color = 'bg-amber-100 text-amber-700'; pct = 15; stars = 1;
  }

  return { level, label, color, pct: Math.round(pct), accuracy, total, correct, stars };
}

// ==================== SELF-REFERENCE ====================

export function getSelfRefs(): Record<string, string> {
  return load<Record<string, string>>(StorageKey.SELF_REF, {});
}

export function saveSelfRef(key: string, value: string): void {
  const refs = getSelfRefs();
  refs[key] = value;
  save(StorageKey.SELF_REF, refs);
}

// ==================== CUSTOM CARDS ====================

export function getCustomCards(): import('@/types').CustomCard[] {
  return load<import('@/types').CustomCard[]>(StorageKey.CUSTOM, []);
}

export function saveCustomCards(cards: import('@/types').CustomCard[]): void {
  save(StorageKey.CUSTOM, cards);
}
