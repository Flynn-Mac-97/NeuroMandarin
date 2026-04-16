// =====================================================================
// Similarity Drill — confusable pair micro-quiz after review grading
// =====================================================================

import { findCardByKey } from '@/data/content';
import { shuffle, escapeHTML } from '@/core/utils';
import type { ResolvedCard, SRSEntry, ConfusableEntry } from '@/types';

declare const lucide: { createIcons: () => void };

export interface SimilarityDrillData {
  confusables: ConfusableEntry[];
  currentCard: ResolvedCard;
  currentEntry: SRSEntry;
}

export function showSimilarityDrill(
  drillData: SimilarityDrillData,
  onDrillCountIncrement: () => void
): void {
  onDrillCountIncrement();
  const { confusables, currentCard } = drillData;

  const confusable = confusables[0];
  const confusableCard = confusable.cardKey ? findCardByKey(confusable.cardKey) : null;

  const overlay = document.getElementById('similarity-drill');
  if (!overlay) return;
  overlay.classList.remove('hidden');

  const prompt = document.getElementById('sim-drill-prompt');
  if (prompt) prompt.textContent = `Which character means: "${currentCard.meaning}"?`;
  const hint = document.getElementById('sim-drill-hint');
  if (hint) hint.textContent = confusable.description;

  const pair = shuffle([
    { char: currentCard.char, pinyin: currentCard.pinyin, meaning: currentCard.meaning, isCorrect: true },
    { char: confusableCard ? confusableCard.char : confusable.char, pinyin: confusableCard ? confusableCard.pinyin : '—', meaning: confusableCard ? confusableCard.meaning : '—', isCorrect: false },
  ]);

  const cardsContainer = document.getElementById('sim-drill-cards');
  if (cardsContainer) {
    cardsContainer.innerHTML = pair.map((p, i) => `
      <button class="sim-card bg-white border-2 border-slate-200 hover:border-neuro-400" id="sim-card-${i}"
              onclick="handleSimDrillChoice(${i}, ${p.isCorrect})">
        <p class="chinese-font text-5xl font-black text-slate-900 mb-2">${escapeHTML(p.char)}</p>
        <p class="text-sm text-slate-400">${escapeHTML(p.pinyin)}</p>
      </button>
    `).join('');
  }

  document.getElementById('sim-drill-feedback')?.classList.add('hidden');
  document.getElementById('btn-sim-continue')?.classList.add('hidden');

  lucide.createIcons();
}

export function handleSimDrillChoice(index: number, isCorrect: boolean): void {
  const card0 = document.getElementById('sim-card-0') as HTMLElement | null;
  const card1 = document.getElementById('sim-card-1') as HTMLElement | null;

  if (card0) { card0.onclick = null; card0.style.pointerEvents = 'none'; }
  if (card1) { card1.onclick = null; card1.style.pointerEvents = 'none'; }

  const clicked = document.getElementById(`sim-card-${index}`);
  const other = document.getElementById(`sim-card-${1 - index}`);
  const feedback = document.getElementById('sim-drill-feedback');

  if (feedback) {
    feedback.classList.remove('hidden');
    if (isCorrect) {
      clicked?.classList.add('sim-correct');
      feedback.className = 'mb-4 py-3 px-4 rounded-xl text-sm font-bold bg-green-50 text-green-700 border border-green-200';
      feedback.textContent = '✓ Correct! You distinguished the confusable pair.';
    } else {
      clicked?.classList.add('sim-wrong');
      other?.classList.add('sim-correct');
      feedback.className = 'mb-4 py-3 px-4 rounded-xl text-sm font-bold bg-red-50 text-red-700 border border-red-200';
      feedback.textContent = '✗ Wrong — study the difference between these two characters.';
    }
  }

  document.getElementById('btn-sim-continue')?.classList.remove('hidden');
}

// Expose for inline handlers
(window as any).handleSimDrillChoice = handleSimDrillChoice;
