// =====================================================================
// Production Review — typed pinyin recall with FSRS grading
// =====================================================================

import { getSRSData, saveSRSData, getSelfRefs, saveSelfRef, logActivity } from '@/services/srs-service';
import { findCardByKey, findConfusables } from '@/data/content';
import { processFSRS, getCardRetrievability, calcInterval, FSRS_WEIGHTS } from '@/core/fsrs';
import { normalizePinyinInput } from '@/services/pinyin-service';
import { drawToneSVG } from '@/ui/tone-svg';
import { speakChinese } from '@/services/audio-service';
import { showToast } from '@/ui/toast';
import { escapeHTML } from '@/core/utils';
import { todayStr, addDays } from '@/core/date-utils';
import { showSimilarityDrill, handleSimDrillChoice } from '@/views/review/similarity-drill';
import { getWordImage, wordImageHTML, onImageChange } from '@/services/image-service';
import type { SRSEntry, ResolvedCard, ConfusableEntry } from '@/types';

declare const lucide: { createIcons: () => void };

// Session state
let reviewQueue: SRSEntry[] = [];
let reviewIndex = 0;
let reviewSessionCorrect = 0;
let reviewSessionWrong = 0;
let reviewAnswered = false;
let reviewSimDrillCount = 0;
let pendingSimilarityDrill: { confusables: ConfusableEntry[]; currentCard: ResolvedCard; currentEntry: SRSEntry } | null = null;

export interface ReviewSession {
  queue: SRSEntry[];
  correct: number;
  wrong: number;
  simDrillCount: number;
}

export function getReviewSession(): ReviewSession {
  return {
    queue: reviewQueue,
    correct: reviewSessionCorrect,
    wrong: reviewSessionWrong,
    simDrillCount: reviewSimDrillCount,
  };
}

export function resetReviewSession(queue: SRSEntry[]): void {
  reviewQueue = queue;
  reviewIndex = 0;
  reviewSessionCorrect = 0;
  reviewSessionWrong = 0;
  reviewSimDrillCount = 0;
}

export function showReviewCard(): void {
  // Import completeReview lazily to avoid circular dep
  if (reviewIndex >= reviewQueue.length) {
    // Dynamically call completeReview from review-hub
    (window as any).completeReviewFromProduction?.();
    return;
  }

  reviewAnswered = false;
  pendingSimilarityDrill = null;
  const entry = reviewQueue[reviewIndex];
  const card = findCardByKey(entry.cardKey);

  if (!card) { reviewIndex++; showReviewCard(); return; }

  // Progress
  const progressText = document.getElementById('review-progress-text');
  if (progressText) progressText.textContent = `${reviewIndex + 1} / ${reviewQueue.length}`;
  const progressBar = document.getElementById('review-progress-bar');
  if (progressBar) progressBar.style.width = `${((reviewIndex + 1) / reviewQueue.length) * 100}%`;

  // Prompt
  const imagenEl = document.getElementById('review-imagen');
  if (imagenEl) {
    imagenEl.innerHTML = wordImageHTML(entry.cardKey, card.meaning, card.emoji, 'w-20 h-20');
    // Background fetch + update when loaded
    getWordImage(entry.cardKey, card.meaning, () => {
      const el = document.getElementById('review-imagen');
      if (el) el.innerHTML = wordImageHTML(entry.cardKey, card.meaning, card.emoji, 'w-20 h-20');
    });
  }
  const meaningEl = document.getElementById('review-meaning');
  if (meaningEl) meaningEl.textContent = card.meaning;
  const radicalEl = document.getElementById('review-radical-hint');
  if (radicalEl) radicalEl.textContent = `Radical: ${card.radical} (${card.radicalName})`;

  // Memory link display
  const refs = getSelfRefs();
  const memLink = refs[entry.cardKey] || '';
  const memLinkDisplay = document.getElementById('review-memory-link-display');
  const memLinkText = document.getElementById('review-memory-link-text');
  if (memLink && memLinkText && memLinkDisplay) {
    memLinkText.textContent = memLink;
    memLinkDisplay.classList.remove('hidden');
  } else {
    memLinkDisplay?.classList.add('hidden');
  }

  // Retrievability bar
  const rBarContainer = document.getElementById('review-retrievability-bar');
  if (entry.stability > 0 && entry.lastReview && rBarContainer) {
    const r = getCardRetrievability(entry);
    const rPct = Math.round(r * 100);
    const rValue = document.getElementById('review-r-value');
    if (rValue) rValue.textContent = `R = ${rPct}%`;
    const rFill = document.getElementById('review-r-fill');
    if (rFill) rFill.style.width = `${rPct}%`;
    rBarContainer.classList.remove('hidden');
  } else {
    rBarContainer?.classList.add('hidden');
  }

  // Hide answer
  document.getElementById('review-answer-display')?.classList.add('hidden');
  document.getElementById('review-srs-buttons')?.classList.add('hidden');
  document.getElementById('btn-submit-answer')?.classList.remove('hidden');

  // Clear & focus input
  const input = document.getElementById('review-input') as HTMLInputElement | null;
  if (input) {
    input.value = '';
    input.disabled = false;
    input.classList.remove('border-green-500', 'border-red-500', 'bg-green-50', 'bg-red-50');
    input.classList.add('border-slate-200');
    setTimeout(() => input.focus(), 100);
  }

  lucide.createIcons();
}

export function submitReviewAnswer(): void {
  if (reviewAnswered) return;
  reviewAnswered = true;

  const entry = reviewQueue[reviewIndex];
  const card = findCardByKey(entry.cardKey);
  if (!card) return;

  const input = document.getElementById('review-input') as HTMLInputElement | null;
  if (!input) return;
  const userAnswer = input.value.trim().toLowerCase();
  const correctAnswer = card.pinyinInput.toLowerCase();

  const isCorrect = userAnswer === correctAnswer || normalizePinyinInput(userAnswer) === correctAnswer;

  if (isCorrect) {
    reviewSessionCorrect++;
    input.classList.remove('border-slate-200');
    input.classList.add('border-green-500', 'bg-green-50');
  } else {
    reviewSessionWrong++;
    input.classList.remove('border-slate-200');
    input.classList.add('border-red-500', 'bg-red-50', 'shake');
  }
  input.disabled = true;

  // Show answer
  const charDisplay = document.getElementById('review-char-display');
  if (charDisplay) charDisplay.textContent = card.char;
  const pinyinDisplay = document.getElementById('review-pinyin-display');
  if (pinyinDisplay) {
    pinyinDisplay.textContent = card.pinyin;
    pinyinDisplay.className = `text-lg font-semibold tc-${card.tone}`;
  }
  drawToneSVG('review-tone-svg', card.tone);
  document.getElementById('review-answer-display')?.classList.remove('hidden');

  // Radical breakdown on reveal
  const radicalDetail = document.getElementById('review-radical-detail');
  if (radicalDetail) {
    radicalDetail.textContent = card.radical
      ? `${card.radical} = ${card.radicalName} — semantic link to ${card.radicalName.toLowerCase()}-related concepts`
      : 'Custom word — no radical grouping assigned';
  }

  // Load existing memory link
  const refs = getSelfRefs();
  const selfRefEl = document.getElementById('review-self-ref') as HTMLInputElement | null;
  if (selfRefEl) selfRefEl.value = refs[entry.cardKey] || '';

  // Show SRS buttons & interval previews
  document.getElementById('review-srs-buttons')?.classList.remove('hidden');
  document.getElementById('btn-submit-answer')?.classList.add('hidden');

  showIntervalPreviews(entry);

  // Check for confusable characters
  const srs = getSRSData();
  const confusables = findConfusables(card.char, srs);
  if (confusables.length > 0) {
    pendingSimilarityDrill = { confusables, currentCard: card, currentEntry: entry };
  }

  speakChinese(card.char);
  lucide.createIcons();
}

function showIntervalPreviews(entry: SRSEntry): void {
  const gradeLabels = [
    { id: 'preview-again', grade: 1 as const },
    { id: 'preview-hard', grade: 2 as const },
    { id: 'preview-good', grade: 3 as const },
    { id: 'preview-easy', grade: 4 as const },
  ];
  for (const { id, grade } of gradeLabels) {
    const el = document.getElementById(id);
    if (!el) continue;
    const simulated = processFSRS(entry, grade);
    const days = simulated.interval;
    el.textContent = days < 1 ? '<1d' : days < 30 ? `${days}d` : days < 365 ? `${Math.round(days / 30)}mo` : `${(days / 365).toFixed(1)}y`;
  }
}

export function rateSRS(grade: number): void {
  const entry = reviewQueue[reviewIndex];
  const srs = getSRSData();
  let updated = processFSRS(entry, grade as 1 | 2 | 3 | 4);

  // Get current hub mode from window (avoids circular dependency with review-hub)
  const hubMode = (window as any).__currentHubMode as string | null ?? null;

  // Apply production stability bonus when in production mode
  if (hubMode === 'production' || hubMode === null) {
    const productionBonus = 1 + (FSRS_WEIGHTS.w16 || 0);
    updated.stability = updated.stability * productionBonus;
    updated.interval = Math.max(1, Math.round(calcInterval(updated.stability, 0.9)));
    updated.dueDate = addDays(todayStr(), updated.interval);
  }

  srs[entry.cardKey] = updated;
  saveSRSData(srs);

  // Check if a similarity drill should fire BEFORE moving to next card
  if (pendingSimilarityDrill) {
    showSimilarityDrill(pendingSimilarityDrill, () => { reviewSimDrillCount++; });
    return;
  }

  reviewIndex++;
  showReviewCard();
}

export function dismissSimilarityDrill(): void {
  document.getElementById('similarity-drill')?.classList.add('hidden');
  pendingSimilarityDrill = null;
  reviewIndex++;
  showReviewCard();
}

export function saveReviewSelfRef(): void {
  if (reviewIndex >= reviewQueue.length) return;
  const entry = reviewQueue[reviewIndex];
  const card = findCardByKey(entry.cardKey);
  if (!card) return;
  const el = document.getElementById('review-self-ref') as HTMLInputElement | null;
  if (!el) return;
  saveSelfRef(entry.cardKey, el.value.trim());
  showToast('Memory link saved!');
  logActivity(`Saved memory link for ${card.char}`);
}

// Re-render when user changes an image during review
onImageChange(() => {
  if (!reviewAnswered && reviewIndex < reviewQueue.length) showReviewCard();
});

// Expose for inline handlers
(window as any).submitReviewAnswer = submitReviewAnswer;
(window as any).rateSRS = rateSRS;
(window as any).dismissSimilarityDrill = dismissSimilarityDrill;
(window as any).saveReviewSelfRef = saveReviewSelfRef;
