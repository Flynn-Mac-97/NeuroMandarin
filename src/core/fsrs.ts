// =====================================================================
// FSRS-6 Scheduler — Free Spaced Repetition Scheduler (v6)
// Based on the DSR (Difficulty, Stability, Retrievability) model
// =====================================================================

import type { SRSEntry, FSRSGrade, FSRSState } from '@/types';
import { clamp } from '@/core/utils';
import { todayStr, addDays } from '@/core/date-utils';

// ==================== CONSTANTS ====================

/** FSRS-6 trained weights (w0–w18) */
export const FSRS_WEIGHTS = {
  w0: 0.40255,   // initial stability: Again
  w1: 1.18385,   // initial stability: Hard
  w2: 3.173,     // initial stability: Good
  w3: 15.69105,  // initial stability: Easy
  w4: 7.1949,    // difficulty base
  w5: 0.5345,    // difficulty modifier per grade
  w6: 1.4604,    // difficulty mean reversion strength
  w7: 0.0046,    // stability increase base (success)
  w8: 1.54575,   // stability factor (difficulty)
  w9: 0.1192,    // stability factor (current stability)
  w10: 1.01925,  // stability factor (retrievability)
  w11: 1.9395,   // lapse stability base
  w12: 0.11,     // lapse factor (difficulty)
  w13: 0.29605,  // lapse factor (current stability)
  w14: 2.2698,   // lapse factor (retrievability)
  w15: 0.2315,   // hard penalty on stability
  w16: 2.9898,   // easy bonus on stability
  w17: 0.51655,  // short-term stability decay
  w18: 0.6621,   // FSRS-6 fuzz factor
} as const;

/** Grade constants */
export const FSRS_GRADE = {
  AGAIN: 1 as FSRSGrade,
  HARD: 2 as FSRSGrade,
  GOOD: 3 as FSRSGrade,
  EASY: 4 as FSRSGrade,
} as const;

/** Desired retention rate (90%) */
const DESIRED_RETENTION = 0.9;

// ==================== CORE FUNCTIONS ====================

/**
 * Calculate Retrievability R(t) — probability of recall at elapsed days `t`.
 * R(t, S) = (1 + FACTOR * t / S)^DECAY
 */
export function calcRetrievability(elapsedDays: number, stability: number): number {
  if (stability <= 0) return 0;
  const FACTOR = 19 / 81;
  const DECAY = -0.5;
  return Math.pow(1 + FACTOR * elapsedDays / stability, DECAY);
}

/**
 * Calculate interval from stability and desired retention.
 * I = (S / FACTOR) * (R_d^(1/DECAY) - 1)
 */
export function calcInterval(stability: number, desiredRetention = DESIRED_RETENTION): number {
  const FACTOR = 19 / 81;
  const DECAY = -0.5;
  const interval = (stability / FACTOR) * (Math.pow(desiredRetention, 1 / DECAY) - 1);
  return Math.max(1, Math.round(interval));
}

/** Get initial stability S_0 based on grade (uses w0–w3) */
function getInitialStability(grade: FSRSGrade): number {
  const w = FSRS_WEIGHTS;
  switch (grade) {
    case 1: return Math.max(0.1, w.w0);
    case 2: return Math.max(0.1, w.w1);
    case 3: return Math.max(0.1, w.w2);
    case 4: return Math.max(0.1, w.w3);
    default: return Math.max(0.1, w.w2);
  }
}

/** Get initial difficulty D_0 based on grade */
function getInitialDifficulty(grade: FSRSGrade): number {
  const w = FSRS_WEIGHTS;
  const d0 = w.w4 - Math.exp(w.w5 * (grade - 1)) + 1;
  return clamp(d0, 1, 10);
}

/** Update difficulty D after a review (mean reversion) */
function updateDifficulty(currentD: number, grade: FSRSGrade): number {
  const w = FSRS_WEIGHTS;
  const dMeanReversion =
    w.w6 * getInitialDifficulty(FSRS_GRADE.GOOD) +
    (1 - w.w6) * (currentD - w.w5 * (grade - 3));
  return clamp(dMeanReversion, 1, 10);
}

/** Calculate new stability after a SUCCESSFUL review (grade >= 2) */
function calcSuccessStability(
  difficulty: number,
  stability: number,
  retrievability: number,
  grade: FSRSGrade
): number {
  const w = FSRS_WEIGHTS;
  const hardPenalty = grade === FSRS_GRADE.HARD ? w.w15 : 1;
  const easyBonus = grade === FSRS_GRADE.EASY ? w.w16 : 1;

  const newS = stability * (1 +
    Math.exp(w.w7) *
    (11 - difficulty) *
    Math.pow(stability, -w.w9) *
    (Math.exp(w.w10 * (1 - retrievability)) - 1) *
    hardPenalty *
    easyBonus
  );

  return Math.max(stability + 0.1, newS);
}

/** Calculate new stability after a LAPSE (grade = 1, Again) */
function calcLapseStability(
  difficulty: number,
  stability: number,
  retrievability: number
): number {
  const w = FSRS_WEIGHTS;
  const newS = w.w11 *
    Math.pow(difficulty, -w.w12) *
    (Math.pow(stability + 1, w.w13) - 1) *
    Math.exp(w.w14 * (1 - retrievability));

  return Math.max(0.1, Math.min(newS, stability));
}

// ==================== HIGH-LEVEL API ====================

/** Create a default FSRS card state for a new word */
export function createFSRSCard(cardKey: string): SRSEntry {
  return {
    cardKey,
    stability: 0,
    difficulty: 0,
    reps: 0,
    lapses: 0,
    lastReview: null,
    dueDate: todayStr(),
    interval: 0,
    totalReviews: 0,
    correctCount: 0,
    state: 'new',
  };
}

/** Process a single FSRS review — main entry point */
export function processFSRS(card: SRSEntry, grade: FSRSGrade): SRSEntry {
  const today = todayStr();

  let elapsedDays = 0;
  if (card.lastReview) {
    const diff = new Date(today).getTime() - new Date(card.lastReview).getTime();
    elapsedDays = Math.max(0, diff / (1000 * 60 * 60 * 24));
  }

  let newStability: number;
  let newDifficulty: number;
  let newState: FSRSState;

  if (card.state === 'new' || card.reps === 0) {
    newStability = getInitialStability(grade);
    newDifficulty = getInitialDifficulty(grade);
    newState = grade === FSRS_GRADE.AGAIN ? 'learning' : 'review';
  } else {
    const retrievability = calcRetrievability(elapsedDays, card.stability);
    newDifficulty = updateDifficulty(card.difficulty, grade);

    if (grade === FSRS_GRADE.AGAIN) {
      newStability = calcLapseStability(card.difficulty, card.stability, retrievability);
      newState = 'relearning';
    } else {
      newStability = calcSuccessStability(card.difficulty, card.stability, retrievability, grade);
      newState = 'review';
    }
  }

  const newInterval = calcInterval(newStability);
  const newDueDate = addDays(today, newInterval);

  return {
    ...card,
    stability: Math.round(newStability * 1000) / 1000,
    difficulty: Math.round(newDifficulty * 1000) / 1000,
    reps: grade >= FSRS_GRADE.HARD ? card.reps + 1 : 0,
    lapses: grade === FSRS_GRADE.AGAIN ? (card.lapses || 0) + 1 : (card.lapses || 0),
    lastReview: today,
    dueDate: newDueDate,
    interval: newInterval,
    totalReviews: (card.totalReviews || 0) + 1,
    correctCount: (card.correctCount || 0) + (grade >= FSRS_GRADE.HARD ? 1 : 0),
    state: newState,
  };
}

/** Get current retrievability for a card */
export function getCardRetrievability(card: SRSEntry): number {
  if (!card.lastReview || card.stability <= 0) return 0;
  const today = todayStr();
  const diff = new Date(today).getTime() - new Date(card.lastReview).getTime();
  const elapsedDays = Math.max(0, diff / (1000 * 60 * 60 * 24));
  return calcRetrievability(elapsedDays, card.stability);
}

/** Check if a card is unstabilized (ideal for pre-sleep review) */
export function isUnstabilized(card: SRSEntry): boolean {
  if (card.state === 'new' || card.state === 'learning' || card.state === 'relearning') return true;
  if (card.stability < 7) return true;
  if (card.reps < 3) return true;
  return false;
}

/** Get pre-sleep review queue: most fragile words first */
export function getPreSleepQueue(srsData: Record<string, SRSEntry>): SRSEntry[] {
  const entries = Object.values(srsData);
  const unstable = entries.filter(card => isUnstabilized(card));

  unstable.sort((a, b) => {
    if (a.stability !== b.stability) return a.stability - b.stability;
    return (a.dueDate || '').localeCompare(b.dueDate || '');
  });

  return unstable;
}

// ==================== MIGRATION ====================

interface LegacySM2Entry {
  cardKey: string;
  efactor?: number;
  repetition?: number;
  interval?: number;
  lastReview?: string | null;
  dueDate?: string;
  totalReviews?: number;
  correctCount?: number;
  stability?: number;
  [key: string]: unknown;
}

/** Migrate a legacy SM-2 entry to FSRS-6 format */
export function migrateFromSM2(oldEntry: LegacySM2Entry): SRSEntry {
  const reps = oldEntry.repetition || 0;
  const efactor = oldEntry.efactor || 2.5;
  const interval = oldEntry.interval || 0;

  const estimatedStability = Math.max(0.1, interval);
  const estimatedDifficulty = clamp(11 - (efactor * 3.6), 1, 10);

  let state: FSRSState;
  if (reps === 0 && interval === 0) state = 'new';
  else if (reps >= 3) state = 'review';
  else state = 'learning';

  return {
    cardKey: oldEntry.cardKey,
    stability: Math.round(estimatedStability * 1000) / 1000,
    difficulty: Math.round(estimatedDifficulty * 1000) / 1000,
    reps,
    lapses: 0,
    lastReview: oldEntry.lastReview || null,
    dueDate: oldEntry.dueDate || todayStr(),
    interval,
    totalReviews: oldEntry.totalReviews || 0,
    correctCount: oldEntry.correctCount || 0,
    state,
  };
}
