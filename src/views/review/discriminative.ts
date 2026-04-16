// =====================================================================
// Discriminative Drill Mode — confusable pair training
// =====================================================================

import { getSRSData, saveSRSData, bumpStreak, logActivity } from '@/services/srs-service';
import { findCardByKey, buildDiscriminativePairs } from '@/data/content';
import { processFSRS, FSRS_GRADE } from '@/core/fsrs';
import { speakChinese } from '@/services/audio-service';
import { showToast } from '@/ui/toast';
import { shuffle, escapeHTML } from '@/core/utils';
import type { SRSData, DiscriminativePair } from '@/types';

declare const lucide: { createIcons: () => void };

let discQueue: DiscriminativePair[] = [];
let discIndex = 0;
let discCorrect = 0;
let discWrong = 0;
let discAnswered = false;
let discTarget: { char: string; cardKey: string } | null = null;

export function startDiscriminativeMode(srs: SRSData): void {
  const pairs = buildDiscriminativePairs(srs);
  if (pairs.length === 0) {
    showToast('No confusable pairs found in your collection!');
    return;
  }

  discQueue = shuffle(pairs);
  discIndex = 0;
  discCorrect = 0;
  discWrong = 0;

  document.getElementById('review-setup')?.classList.add('hidden');
  document.getElementById('disc-active')?.classList.remove('hidden');

  showDiscriminativeCard();
}

function showDiscriminativeCard(): void {
  if (discIndex >= discQueue.length) { completeDiscriminativeMode(); return; }

  discAnswered = false;
  const pair = discQueue[discIndex];

  const askAboutA = Math.random() < 0.5;
  const targetChar = askAboutA ? pair.charA : pair.charB;
  const targetKey = askAboutA ? pair.cardKeyA : pair.cardKeyB;
  discTarget = { char: targetChar, cardKey: targetKey };

  const targetCard = findCardByKey(targetKey);
  if (!targetCard) { discIndex++; showDiscriminativeCard(); return; }

  // Progress
  const progressText = document.getElementById('disc-progress-text');
  if (progressText) progressText.textContent = `${discIndex + 1} / ${discQueue.length}`;
  const progressBar = document.getElementById('disc-progress-bar');
  if (progressBar) progressBar.style.width = `${((discIndex + 1) / discQueue.length) * 100}%`;

  // Prompt
  const meaningEl = document.getElementById('disc-prompt-meaning');
  if (meaningEl) meaningEl.textContent = targetCard.meaning;
  const hintEl = document.getElementById('disc-prompt-hint');
  if (hintEl) hintEl.textContent = pair.description;

  // Cards — show both chars
  const cardA = findCardByKey(pair.cardKeyA);
  const cardB = findCardByKey(pair.cardKeyB);

  const displayPair = shuffle([
    { char: pair.charA, pinyin: cardA ? cardA.pinyin : '—', meaning: cardA ? cardA.meaning : '—', isCorrect: pair.charA === targetChar, cardKey: pair.cardKeyA },
    { char: pair.charB, pinyin: cardB ? cardB.pinyin : '—', meaning: cardB ? cardB.meaning : '—', isCorrect: pair.charB === targetChar, cardKey: pair.cardKeyB },
  ]);

  const cardsContainer = document.getElementById('disc-cards');
  if (cardsContainer) {
    cardsContainer.innerHTML = displayPair.map((p, i) => `
      <div class="disc-pair-card" id="disc-card-${i}" onclick="handleDiscChoice(${i}, ${p.isCorrect})">
        <p class="chinese-font text-5xl font-black text-slate-900 mb-2">${escapeHTML(p.char)}</p>
        <p class="text-sm text-slate-500">${escapeHTML(p.pinyin)}</p>
      </div>
    `).join('');
  }

  document.getElementById('disc-feedback')?.classList.add('hidden');
  document.getElementById('disc-detail')?.classList.add('hidden');
  document.getElementById('btn-disc-next')?.classList.add('hidden');

  lucide.createIcons();
}

export function handleDiscChoice(index: number, isCorrect: boolean): void {
  if (discAnswered) return;
  discAnswered = true;

  const card0 = document.getElementById('disc-card-0') as HTMLElement | null;
  const card1 = document.getElementById('disc-card-1') as HTMLElement | null;
  if (card0) card0.style.pointerEvents = 'none';
  if (card1) card1.style.pointerEvents = 'none';

  const clicked = document.getElementById(`disc-card-${index}`);
  const other = document.getElementById(`disc-card-${1 - index}`);

  const feedback = document.getElementById('disc-feedback');
  if (feedback) {
    feedback.classList.remove('hidden');
    if (isCorrect) {
      discCorrect++;
      clicked?.classList.add('disc-correct');
      feedback.className = 'text-center py-3 px-4 rounded-xl text-sm font-bold bg-green-50 text-green-700 border border-green-200';
      feedback.textContent = '✓ Correct! You distinguished the confusable pair.';
    } else {
      discWrong++;
      clicked?.classList.add('disc-wrong');
      other?.classList.add('disc-correct');
      feedback.className = 'text-center py-3 px-4 rounded-xl text-sm font-bold bg-red-50 text-red-700 border border-red-200';
      feedback.textContent = '✗ Wrong — study the differences below.';
    }
  }

  // Show character comparison
  const pair = discQueue[discIndex];
  const cardA = findCardByKey(pair.cardKeyA);
  const cardB = findCardByKey(pair.cardKeyB);
  const detailDiv = document.getElementById('disc-detail');
  const compDiv = document.getElementById('disc-comparison');
  detailDiv?.classList.remove('hidden');

  if (compDiv) {
    compDiv.innerHTML = [
      { card: cardA, char: pair.charA, key: pair.cardKeyA },
      { card: cardB, char: pair.charB, key: pair.cardKeyB },
    ].map(item => {
      const c = item.card;
      return `<div class="bg-slate-50 rounded-xl p-3">
        <p class="chinese-font text-3xl font-black text-slate-900 mb-1">${escapeHTML(item.char)}</p>
        <p class="text-sm font-semibold tc-${c ? c.tone : 5}">${escapeHTML(c ? c.pinyin : '—')}</p>
        <p class="text-xs text-slate-600 mt-1">${escapeHTML(c ? c.meaning : '—')}</p>
        ${c && c.radical ? `<p class="text-[10px] text-slate-400 mt-1">Radical: ${escapeHTML(c.radical)} (${escapeHTML(c.radicalName)})</p>` : ''}
      </div>`;
    }).join('');
  }

  // Grade FSRS for the target card
  if (discTarget) {
    const srs = getSRSData();
    const targetEntry = srs[discTarget.cardKey];
    if (targetEntry) {
      const grade = isCorrect ? FSRS_GRADE.GOOD : FSRS_GRADE.AGAIN;
      srs[discTarget.cardKey] = processFSRS(targetEntry, grade);
      saveSRSData(srs);
    }
    speakChinese(discTarget.char);
  }

  document.getElementById('btn-disc-next')?.classList.remove('hidden');
}

export function discNext(): void {
  discIndex++;
  showDiscriminativeCard();
}

function completeDiscriminativeMode(): void {
  bumpStreak();
  logActivity(`Discriminative Drill: ${discCorrect} correct, ${discWrong} missed out of ${discCorrect + discWrong} pairs`);

  document.getElementById('disc-active')?.classList.add('hidden');
  document.getElementById('review-complete')?.classList.remove('hidden');

  const modeLabel = document.getElementById('sess-mode-label');
  if (modeLabel) modeLabel.textContent = '⚡ Discriminative Drill';
  const sessCorrect = document.getElementById('sess-correct');
  if (sessCorrect) sessCorrect.textContent = String(discCorrect);
  const sessWrong = document.getElementById('sess-wrong');
  if (sessWrong) sessWrong.textContent = String(discWrong);
  const sessTotal = document.getElementById('sess-total');
  if (sessTotal) sessTotal.textContent = String(discCorrect + discWrong);

  // FSRS stats
  const srs = getSRSData();
  const keys = discQueue.slice(0, discIndex).flatMap(p => [p.cardKeyA, p.cardKeyB]);
  const uniqueKeys = [...new Set(keys)];
  let totalS = 0, totalD = 0, count = 0;
  for (const key of uniqueKeys) {
    const entry = srs[key];
    if (entry) { totalS += entry.stability || 0; totalD += entry.difficulty || 0; count++; }
  }
  const avgS = document.getElementById('sess-avg-stability');
  if (avgS) avgS.textContent = count > 0 ? `${(totalS / count).toFixed(1)} days` : '—';
  const avgD = document.getElementById('sess-avg-difficulty');
  if (avgD) avgD.textContent = count > 0 ? `${(totalD / count).toFixed(1)} / 10` : '—';
  const simDrills = document.getElementById('sess-sim-drills');
  if (simDrills) simDrills.textContent = String(discCorrect + discWrong);
  lucide.createIcons();
}

// Expose for inline handlers
(window as any).handleDiscChoice = handleDiscChoice;
(window as any).discNext = discNext;
