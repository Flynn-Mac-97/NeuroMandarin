// =====================================================================
// Multimodal Bridge Mode — audio→character + pitch contour challenge
// =====================================================================

import { getSRSData, saveSRSData, bumpStreak, logActivity } from '@/services/srs-service';
import { getAllCards, findCardByKey } from '@/data/content';
import { processFSRS, FSRS_GRADE } from '@/core/fsrs';
import { drawToneSVG } from '@/ui/tone-svg';
import { speakChinese } from '@/services/audio-service';
import { showToast } from '@/ui/toast';
import { shuffle, escapeHTML } from '@/core/utils';
import type { SRSEntry, SRSData, ResolvedCard } from '@/types';

declare const lucide: { createIcons: () => void };

let mmQueue: SRSEntry[] = [];
let mmIndex = 0;
let mmCorrect = 0;
let mmWrong = 0;
let mmAnswered = false;
let mmPitchAnswered = false;
let mmCurrentCard: ResolvedCard | null = null;

// Direction toggle: 'zh-to-en' = show hanzi+pinyin prompt, pick English meaning
//                   'en-to-zh' = show English meaning prompt, pick hanzi+pinyin
let mmDirection: 'zh-to-en' | 'en-to-zh' = 'zh-to-en';

export function toggleMmDirection(): void {
  mmDirection = mmDirection === 'zh-to-en' ? 'en-to-zh' : 'zh-to-en';
  renderMmDirectionToggle();
  // Re-render current card if mid-session and not yet answered
  if (mmCurrentCard && !mmAnswered) showMultimodalCard();
}

function renderMmDirectionToggle(): void {
  const container = document.getElementById('mm-direction-toggle');
  if (!container) return;
  const isZhToEn = mmDirection === 'zh-to-en';
  container.innerHTML = `
    <div class="flex items-center justify-center gap-1 bg-slate-100 rounded-lg p-0.5">
      <button onclick="toggleMmDirection()" class="px-3 py-1.5 rounded-md text-[11px] font-bold transition-all ${isZhToEn ? 'bg-white shadow-sm text-purple-700' : 'text-slate-400 hover:text-slate-600'}">
        汉字 → English
      </button>
      <button onclick="toggleMmDirection()" class="px-3 py-1.5 rounded-md text-[11px] font-bold transition-all ${!isZhToEn ? 'bg-white shadow-sm text-purple-700' : 'text-slate-400 hover:text-slate-600'}">
        English → 汉字
      </button>
    </div>`;
}

export function startMultimodalMode(srs: SRSData): void {
  const entries = Object.values(srs);
  if (entries.length < 2) {
    showToast('Need at least 2 cards for Multimodal mode!');
    return;
  }

  mmQueue = shuffle(entries);
  mmIndex = 0;
  mmCorrect = 0;
  mmWrong = 0;

  document.getElementById('review-setup')?.classList.add('hidden');
  document.getElementById('multimodal-active')?.classList.remove('hidden');

  renderMmDirectionToggle();
  showMultimodalCard();
}

function showMultimodalCard(): void {
  if (mmIndex >= mmQueue.length) { completeMultimodalMode(); return; }

  mmAnswered = false;
  mmPitchAnswered = false;
  const entry = mmQueue[mmIndex];
  const card = findCardByKey(entry.cardKey);
  if (!card) { mmIndex++; showMultimodalCard(); return; }
  mmCurrentCard = card;

  // Progress
  const progressText = document.getElementById('mm-progress-text');
  if (progressText) progressText.textContent = `${mmIndex + 1} / ${mmQueue.length}`;
  const progressBar = document.getElementById('mm-progress-bar');
  if (progressBar) progressBar.style.width = `${((mmIndex + 1) / mmQueue.length) * 100}%`;

  // Meaning hint — changes based on direction
  const meaningHint = document.getElementById('mm-meaning-hint');
  const promptLabel = document.getElementById('mm-prompt-label');
  if (mmDirection === 'zh-to-en') {
    // Show hanzi + pinyin as prompt, user picks English
    if (promptLabel) promptLabel.textContent = 'What does this mean?';
    if (meaningHint) meaningHint.innerHTML = `<span class="chinese-font text-4xl font-black text-slate-900">${escapeHTML(card.char)}</span><br><span class="text-base font-semibold tc-${card.tone}">${escapeHTML(card.pinyin)}</span>`;
  } else {
    // Show English meaning as prompt, user picks hanzi+pinyin
    if (promptLabel) promptLabel.textContent = 'Listen and choose the correct character';
    if (meaningHint) meaningHint.textContent = `"${card.meaning}"`;
  }

  // Build 4 options: correct + 3 distractors
  const allCards = getAllCards();
  let distractors = allCards.filter(c => c.char !== card.char);
  distractors = shuffle(distractors).slice(0, 3);
  const options = shuffle([card, ...distractors]);

  const optContainer = document.getElementById('mm-options');
  if (optContainer) {
    if (mmDirection === 'zh-to-en') {
      // Options show English meanings
      optContainer.innerHTML = options.map((opt, i) => `
        <div class="multimodal-option bg-white border border-slate-200 text-center" id="mm-opt-${i}"
             onclick="handleMultimodalChoice(${i}, ${opt.char === card.char})" data-char="${escapeHTML(opt.char)}">
          <p class="text-base font-bold text-slate-700">${escapeHTML(opt.meaning)}</p>
        </div>
      `).join('');
    } else {
      // Options show hanzi + pinyin
      optContainer.innerHTML = options.map((opt, i) => `
        <div class="multimodal-option bg-white border border-slate-200 text-center" id="mm-opt-${i}"
             onclick="handleMultimodalChoice(${i}, ${opt.char === card.char})" data-char="${escapeHTML(opt.char)}">
          <p class="chinese-font text-4xl font-black text-slate-900 mb-1">${escapeHTML(opt.char)}</p>
          <p class="text-xs font-semibold tc-${opt.tone}">${escapeHTML(opt.pinyin)}</p>
        </div>
      `).join('');
    }
  }

  document.getElementById('mm-feedback')?.classList.add('hidden');
  document.getElementById('mm-pitch-challenge')?.classList.add('hidden');
  document.getElementById('btn-mm-next')?.classList.add('hidden');

  // Auto-play audio after first card
  if (mmIndex > 0) {
    setTimeout(() => speakChinese(card.char), 300);
  }
  lucide.createIcons();
}

export function playMultimodalAudio(): void {
  if (mmCurrentCard) speakChinese(mmCurrentCard.char);
}

export function handleMultimodalChoice(index: number, isCorrect: boolean): void {
  if (mmAnswered) return;
  mmAnswered = true;

  const optContainer = document.getElementById('mm-options');
  if (!optContainer) return;
  const allOpts = optContainer.querySelectorAll('.multimodal-option');
  allOpts.forEach((opt, i) => {
    (opt as HTMLElement).style.pointerEvents = 'none';
    if (i === index) {
      opt.classList.add(isCorrect ? 'mm-correct' : 'mm-wrong');
    } else if (!isCorrect && mmCurrentCard) {
      // Find the correct option by data-char attribute
      const optChar = (opt as HTMLElement).dataset.char;
      if (optChar === mmCurrentCard.char) opt.classList.add('mm-correct');
      else opt.classList.add('mm-dimmed');
    } else {
      opt.classList.add('mm-dimmed');
    }
  });

  const feedback = document.getElementById('mm-feedback');
  if (feedback && mmCurrentCard) {
    feedback.classList.remove('hidden');
    if (isCorrect) {
      mmCorrect++;
      feedback.className = 'text-center py-3 px-4 rounded-xl text-sm font-bold bg-green-50 text-green-700 border border-green-200';
      feedback.textContent = `✓ Correct! ${mmCurrentCard.char} = ${mmCurrentCard.pinyin}`;
    } else {
      mmWrong++;
      feedback.className = 'text-center py-3 px-4 rounded-xl text-sm font-bold bg-red-50 text-red-700 border border-red-200';
      feedback.textContent = `✗ That's ${mmCurrentCard.char} (${mmCurrentCard.pinyin}) — "${mmCurrentCard.meaning}"`;
    }
  }

  // Grade FSRS
  const entry = mmQueue[mmIndex];
  const srs = getSRSData();
  const grade = isCorrect ? FSRS_GRADE.GOOD : FSRS_GRADE.AGAIN;
  srs[entry.cardKey] = processFSRS(entry, grade);
  saveSRSData(srs);

  // Show Pitch Contour Challenge
  if (mmCurrentCard) showPitchChallenge(mmCurrentCard);
}

function showPitchChallenge(card: ResolvedCard): void {
  const pitchDiv = document.getElementById('mm-pitch-challenge');
  if (!pitchDiv) return;
  pitchDiv.classList.remove('hidden');
  mmPitchAnswered = false;

  drawToneSVG('mm-pitch-svg', card.tone);

  const toneNames: Record<number, string> = { 1: 'Tone 1 — Flat', 2: 'Tone 2 — Rising', 3: 'Tone 3 — Dipping', 4: 'Tone 4 — Falling' };
  const tones = shuffle([1, 2, 3, 4]);
  const optContainer = document.getElementById('mm-pitch-options');
  if (optContainer) {
    optContainer.innerHTML = tones.map(t => `
      <button class="pitch-option" onclick="handlePitchChoice(${t}, ${card.tone})" id="pitch-opt-${t}">
        ${toneNames[t]}
      </button>
    `).join('');
  }

  document.getElementById('mm-pitch-feedback')?.classList.add('hidden');
  lucide.createIcons();
}

export function handlePitchChoice(chosen: number, correct: number): void {
  if (mmPitchAnswered) return;
  mmPitchAnswered = true;

  const allBtns = document.querySelectorAll('#mm-pitch-options .pitch-option');
  allBtns.forEach(btn => (btn as HTMLElement).style.pointerEvents = 'none');

  const chosenBtn = document.getElementById(`pitch-opt-${chosen}`);
  const correctBtn = document.getElementById(`pitch-opt-${correct}`);

  const isCorrect = chosen === correct;
  const pitchFeedback = document.getElementById('mm-pitch-feedback');
  if (pitchFeedback) {
    pitchFeedback.classList.remove('hidden');
    if (isCorrect) {
      chosenBtn?.classList.add('pitch-correct');
      pitchFeedback.className = 'mt-3 text-center text-sm font-bold text-green-600';
      pitchFeedback.textContent = '✓ Correct tone identification!';
    } else {
      chosenBtn?.classList.add('pitch-wrong');
      correctBtn?.classList.add('pitch-correct');
      pitchFeedback.className = 'mt-3 text-center text-sm font-bold text-red-600';
      const toneNames: Record<number, string> = { 1: 'Tone 1 (Flat)', 2: 'Tone 2 (Rising)', 3: 'Tone 3 (Dipping)', 4: 'Tone 4 (Falling)' };
      pitchFeedback.textContent = `✗ It was ${toneNames[correct]}`;
    }
  }

  document.getElementById('btn-mm-next')?.classList.remove('hidden');
}

export function mmNext(): void {
  mmIndex++;
  showMultimodalCard();
}

function completeMultimodalMode(): void {
  bumpStreak();
  logActivity(`Multimodal Bridge: ${mmCorrect} correct, ${mmWrong} missed out of ${mmCorrect + mmWrong}`);

  document.getElementById('multimodal-active')?.classList.add('hidden');
  document.getElementById('review-complete')?.classList.remove('hidden');

  const modeLabel = document.getElementById('sess-mode-label');
  if (modeLabel) modeLabel.textContent = '🎧 Multimodal Bridge';
  const sessCorrect = document.getElementById('sess-correct');
  if (sessCorrect) sessCorrect.textContent = String(mmCorrect);
  const sessWrong = document.getElementById('sess-wrong');
  if (sessWrong) sessWrong.textContent = String(mmWrong);
  const sessTotal = document.getElementById('sess-total');
  if (sessTotal) sessTotal.textContent = String(mmCorrect + mmWrong);

  // FSRS stats
  const srs = getSRSData();
  const reviewedKeys = mmQueue.slice(0, mmIndex).map(e => e.cardKey);
  let totalS = 0, totalD = 0, count = 0;
  for (const key of reviewedKeys) {
    const entry = srs[key];
    if (entry) { totalS += entry.stability || 0; totalD += entry.difficulty || 0; count++; }
  }
  const avgS = document.getElementById('sess-avg-stability');
  if (avgS) avgS.textContent = count > 0 ? `${(totalS / count).toFixed(1)} days` : '—';
  const avgD = document.getElementById('sess-avg-difficulty');
  if (avgD) avgD.textContent = count > 0 ? `${(totalD / count).toFixed(1)} / 10` : '—';
  const simDrills = document.getElementById('sess-sim-drills');
  if (simDrills) simDrills.textContent = '0';
  lucide.createIcons();
}

// Expose for inline handlers
(window as any).handleMultimodalChoice = handleMultimodalChoice;
(window as any).playMultimodalAudio = playMultimodalAudio;
(window as any).handlePitchChoice = handlePitchChoice;
(window as any).mmNext = mmNext;
(window as any).toggleMmDirection = toggleMmDirection;
