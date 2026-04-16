// =====================================================================
// Deep Learn View — card-by-card study with active recall challenges
// =====================================================================

import { UNITS, findCardByKey } from '@/data/content';
import { getSRSData, saveSRSData, cardKey, getSelfRefs, saveSelfRef, logActivity } from '@/services/srs-service';
import { createFSRSCard } from '@/core/fsrs';
import { drawToneSVG } from '@/ui/tone-svg';
import { toneLabel } from '@/services/pinyin-service';
import { normalizePinyinInput } from '@/services/pinyin-service';
import { speakChinese } from '@/services/audio-service';
import { showToast } from '@/ui/toast';
import { getWordImage, wordImageHTML, onImageChange } from '@/services/image-service';
import { shuffle, escapeHTML } from '@/core/utils';
import type { Unit, ResolvedCard } from '@/types';

declare const lucide: { createIcons: () => void };

// ==================== LEARN SESSION STATE ====================

/** A card in the learn queue with its SRS key and resolved display data */
interface LearnItem {
  srsKey: string;
  char: string;
  pinyin: string;
  pinyinInput: string;
  tone: number;
  meaning: string;
  emoji: string;
  radical: string;
  radicalName: string;
  radicalMeaning: string;
  example: string;
}

/** Which phase of the card the user is in */
type LearnPhase = 'study' | 'pinyin-recall' | 'meaning-quiz' | 'done';

let learnQueue: LearnItem[] = [];
let currentLearnIndex = 0;
let learnSessionTitle = '';
let learnPhase: LearnPhase = 'study';

// Meaning quiz state
const MEANING_QUIZ_INTERVAL = 3; // show a quiz after every N cards studied
let cardsStudiedSinceQuiz = 0;
let meaningQuizOptions: { meaning: string; correct: boolean }[] = [];
let meaningQuizAnswered = false;
let meaningQuizTargetItem: LearnItem | null = null;

// ==================== OPEN FROM UNIT ====================

export function openUnit(unitId: string): void {
  const unit = UNITS.find(u => u.id === unitId);
  if (!unit) return;

  learnSessionTitle = `${unit.radicalName} (${unit.radical})`;
  learnQueue = unit.cards.map(c => ({
    srsKey: cardKey(unit.id, c.char),
    char: c.char,
    pinyin: c.pinyin,
    pinyinInput: c.pinyinInput,
    tone: c.tone,
    meaning: c.meaning,
    emoji: c.emoji,
    example: c.example || '',
    radical: unit.radical,
    radicalName: unit.radicalName,
    radicalMeaning: unit.radicalMeaning,
  }));
  currentLearnIndex = 0;
  learnPhase = 'study';
  cardsStudiedSinceQuiz = 0;

  (window as any).switchTab('learn');
  renderLearnCard();
}

// ==================== OPEN FROM CUSTOM LIST ====================

export function openStudySession(title: string, cardKeys: string[]): void {
  const items: LearnItem[] = [];
  for (const key of cardKeys) {
    const card = findCardByKey(key);
    if (!card) continue;
    items.push({
      srsKey: key,
      char: card.char,
      pinyin: card.pinyin,
      pinyinInput: card.pinyinInput,
      tone: card.tone,
      meaning: card.meaning,
      emoji: card.emoji || '',
      example: card.example || '',
      radical: card.radical || '',
      radicalName: card.radicalName || '',
      radicalMeaning: '',
    });
  }
  if (items.length === 0) { showToast('No valid cards to study!'); return; }

  learnSessionTitle = title;
  learnQueue = items;
  currentLearnIndex = 0;
  learnPhase = 'study';
  cardsStudiedSinceQuiz = 0;

  (window as any).switchTab('learn');
  renderLearnCard();
}

// ==================== RENDER ====================

export function renderLearnCard(): void {
  const item = learnQueue[currentLearnIndex];
  if (!item) return;

  const progressEl = document.getElementById('learn-progress');
  if (progressEl) progressEl.textContent = `${currentLearnIndex + 1} / ${learnQueue.length}`;

  // Session title
  const titleEl = document.getElementById('learn-session-title');
  if (titleEl) titleEl.textContent = learnSessionTitle;

  // Show/hide the study card vs active recall panel
  const studyCard = document.getElementById('learn-card');
  const recallPanel = document.getElementById('learn-recall-panel');
  const actionsPanel = document.getElementById('learn-actions');

  if (learnPhase === 'study') {
    if (studyCard) studyCard.classList.remove('hidden');
    if (recallPanel) recallPanel.classList.add('hidden');
    if (actionsPanel) actionsPanel.classList.remove('hidden');
    renderStudyPhase(item);
  } else if (learnPhase === 'pinyin-recall') {
    if (studyCard) studyCard.classList.add('hidden');
    if (recallPanel) recallPanel.classList.remove('hidden');
    if (actionsPanel) actionsPanel.classList.add('hidden');
    renderPinyinRecall(item);
  } else if (learnPhase === 'meaning-quiz') {
    if (studyCard) studyCard.classList.add('hidden');
    if (recallPanel) recallPanel.classList.remove('hidden');
    if (actionsPanel) actionsPanel.classList.add('hidden');
    renderMeaningQuiz();
  }

  lucide.createIcons();
}

function renderStudyPhase(item: LearnItem): void {
  const charEl = document.getElementById('learn-char');
  if (charEl) charEl.textContent = item.char;

  const pinyinEl = document.getElementById('learn-pinyin');
  if (pinyinEl) {
    pinyinEl.textContent = item.pinyin;
    pinyinEl.className = `text-2xl font-semibold tc-${item.tone}`;
  }

  const meaningEl = document.getElementById('learn-meaning');
  if (meaningEl) meaningEl.textContent = item.meaning;

  // Image or emoji
  const imagenEl = document.getElementById('learn-imagen');
  if (imagenEl) {
    imagenEl.innerHTML = wordImageHTML(item.srsKey, item.meaning, item.emoji || '📝', 'w-24 h-24');
    getWordImage(item.srsKey, item.meaning, () => {
      const el = document.getElementById('learn-imagen');
      if (el && learnQueue[currentLearnIndex]?.srsKey === item.srsKey) {
        el.innerHTML = wordImageHTML(item.srsKey, item.meaning, item.emoji || '📝', 'w-24 h-24');
      }
    });
  }

  const radicalEl = document.getElementById('learn-radical-info');
  if (radicalEl) {
    if (item.radical && item.radicalMeaning) {
      radicalEl.textContent = `Radical: ${item.radical} (${item.radicalName}) — ${item.radicalMeaning}`;
    } else if (item.radical) {
      radicalEl.textContent = `Radical: ${item.radical} · ${item.radicalName}`;
    } else {
      radicalEl.textContent = item.radicalName || '';
    }
  }

  const toneLabelEl = document.getElementById('tone-label');
  if (toneLabelEl) toneLabelEl.textContent = toneLabel(item.tone as 1|2|3|4|5);

  drawToneSVG('tone-svg', item.tone as 1|2|3|4|5);

  // Self-reference
  const refs = getSelfRefs();
  const selfRefEl = document.getElementById('learn-self-ref') as HTMLInputElement | null;
  if (selfRefEl) selfRefEl.value = refs[item.srsKey] || '';

  // SRS status
  const srs = getSRSData();
  const inSRS = !!srs[item.srsKey];
  const addBtn = document.getElementById('btn-add-srs');
  if (addBtn) addBtn.classList.toggle('hidden', inSRS);
  const alreadyEl = document.getElementById('learn-already-added');
  if (alreadyEl) alreadyEl.classList.toggle('hidden', !inSRS);

  // Add all remaining button
  const addAllBtn = document.getElementById('btn-add-all-srs');
  if (addAllBtn) {
    const remaining = learnQueue.filter(i => !srs[i.srsKey]).length;
    if (remaining > 0) {
      addAllBtn.classList.remove('hidden');
      addAllBtn.textContent = `Add all ${remaining} remaining to Review Queue`;
    } else {
      addAllBtn.classList.add('hidden');
    }
  }
}

// ==================== PINYIN RECALL ====================

function renderPinyinRecall(item: LearnItem): void {
  const panel = document.getElementById('learn-recall-panel');
  if (!panel) return;

  panel.innerHTML = `
    <div class="cs bg-white rounded-2xl shadow-lg border border-slate-200/60 overflow-hidden">
      <div class="p-6 text-center border-b border-slate-100 bg-gradient-to-br from-neuro-50 to-indigo-50">
        <p class="text-[10px] uppercase tracking-widest text-neuro-500 font-semibold mb-2">🧠 Active Recall — Type the Pinyin</p>
        <h2 class="text-7xl font-black chinese-font text-slate-900 mb-3">${escapeHTML(item.char)}</h2>
        <p class="text-lg font-bold text-slate-700">${escapeHTML(item.meaning)}</p>
      </div>
      <div class="p-6">
        <label class="block text-xs uppercase tracking-widest text-slate-400 font-semibold mb-2">What is the pinyin? (include tone number, e.g. hai3)</label>
        <div class="flex gap-3">
          <input type="text" id="learn-pinyin-input" autocomplete="off" autocapitalize="off" spellcheck="false"
                 placeholder="e.g. ${item.pinyinInput}"
                 onkeydown="if(event.key==='Enter')checkLearnPinyin()"
                 class="flex-1 px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-neuro-400 focus:outline-none text-lg font-semibold text-slate-900 text-center chinese-font transition-colors" />
          <button onclick="checkLearnPinyin()" class="px-5 py-3 bg-neuro-600 text-white rounded-xl font-bold hover:bg-neuro-700 transition-colors text-sm">Check</button>
        </div>
        <div id="learn-pinyin-feedback" class="mt-4 hidden"></div>
        <button onclick="skipLearnPinyin()" class="mt-3 text-xs text-slate-400 hover:text-slate-600 transition-colors font-medium">Skip →</button>
      </div>
    </div>
  `;
  lucide.createIcons();
  setTimeout(() => {
    const input = document.getElementById('learn-pinyin-input') as HTMLInputElement | null;
    if (input) input.focus();
  }, 100);
}

export function checkLearnPinyin(): void {
  const item = learnQueue[currentLearnIndex];
  if (!item) return;

  const input = document.getElementById('learn-pinyin-input') as HTMLInputElement | null;
  if (!input) return;

  const userAnswer = input.value.trim().toLowerCase();
  if (!userAnswer) return;

  const correctAnswer = item.pinyinInput.toLowerCase();
  // Accept both numbered (zhi1) and tone-marked (zhī) input
  const isCorrect = userAnswer === correctAnswer || normalizePinyinInput(userAnswer) === correctAnswer;

  const feedback = document.getElementById('learn-pinyin-feedback');
  if (!feedback) return;
  feedback.classList.remove('hidden');

  input.disabled = true;

  if (isCorrect) {
    input.classList.remove('border-slate-200', 'border-neuro-400');
    input.classList.add('border-green-500', 'bg-green-50');
    feedback.innerHTML = `
      <div class="flex items-center gap-3 p-4 bg-green-50 rounded-xl border border-green-200">
        <span class="text-2xl">✅</span>
        <div>
          <p class="font-bold text-green-700">Correct!</p>
          <p class="text-sm text-green-600">${escapeHTML(item.char)} = ${escapeHTML(item.pinyin)} — ${escapeHTML(item.meaning)}</p>
        </div>
      </div>
      <button onclick="advanceAfterRecall()" class="mt-3 w-full px-5 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors text-sm">Continue →</button>
    `;
    speakChinese(item.char);
  } else {
    input.classList.remove('border-slate-200', 'border-neuro-400');
    input.classList.add('border-red-500', 'bg-red-50');
    feedback.innerHTML = `
      <div class="flex items-center gap-3 p-4 bg-red-50 rounded-xl border border-red-200">
        <span class="text-2xl">❌</span>
        <div>
          <p class="font-bold text-red-700">Not quite — the answer is:</p>
          <p class="text-lg font-bold tc-${item.tone}">${escapeHTML(item.pinyin)} <span class="text-slate-400 text-sm">(${escapeHTML(item.pinyinInput)})</span></p>
        </div>
      </div>
      <button onclick="advanceAfterRecall()" class="mt-3 w-full px-5 py-3 bg-slate-700 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors text-sm">Got it — Continue →</button>
    `;
    speakChinese(item.char);
  }
  lucide.createIcons();
}

export function skipLearnPinyin(): void {
  advanceAfterRecall();
}

export function advanceAfterRecall(): void {
  cardsStudiedSinceQuiz++;

  // Check if it's time for a meaning quiz (every N cards, and we have ≥3 cards studied)
  if (cardsStudiedSinceQuiz >= MEANING_QUIZ_INTERVAL && currentLearnIndex >= 2) {
    cardsStudiedSinceQuiz = 0;
    prepareMeaningQuiz();
    learnPhase = 'meaning-quiz';
    renderLearnCard();
    return;
  }

  // Otherwise go to next card's study phase
  if (currentLearnIndex < learnQueue.length - 1) {
    currentLearnIndex++;
    learnPhase = 'study';
    renderLearnCard();
  } else {
    // End of queue — back to study phase on last card
    learnPhase = 'study';
    renderLearnCard();
    showToast('🎉 You\'ve studied all cards!');
  }
}

// ==================== MEANING QUIZ ====================

function prepareMeaningQuiz(): void {
  // Pick a random card from what we've studied so far
  const studiedCards = learnQueue.slice(0, currentLearnIndex + 1);
  const target = studiedCards[Math.floor(Math.random() * studiedCards.length)];
  meaningQuizTargetItem = target;
  meaningQuizAnswered = false;

  // Build 4 options: 1 correct + 3 distractors
  const distractorPool = learnQueue.filter(c => c.srsKey !== target.srsKey);
  const distractors = shuffle(distractorPool).slice(0, 3);
  const options = shuffle([
    { meaning: target.meaning, correct: true },
    ...distractors.map(d => ({ meaning: d.meaning, correct: false })),
  ]);

  // If not enough distractors, pad with dummy
  while (options.length < 4) {
    options.push({ meaning: '—', correct: false });
  }

  meaningQuizOptions = options;
}

function renderMeaningQuiz(): void {
  const panel = document.getElementById('learn-recall-panel');
  if (!panel || !meaningQuizTargetItem) return;

  const item = meaningQuizTargetItem;

  panel.innerHTML = `
    <div class="cs bg-white rounded-2xl shadow-lg border border-slate-200/60 overflow-hidden">
      <div class="p-6 text-center border-b border-slate-100 bg-gradient-to-br from-amber-50 to-orange-50">
        <p class="text-[10px] uppercase tracking-widest text-amber-600 font-semibold mb-2">⚡ Quick Quiz — What does this mean?</p>
        <h2 class="text-7xl font-black chinese-font text-slate-900 mb-2">${escapeHTML(item.char)}</h2>
        <p class="text-base font-semibold tc-${item.tone}">${escapeHTML(item.pinyin)}</p>
      </div>
      <div class="p-6">
        <div class="grid grid-cols-1 gap-2" id="learn-quiz-options">
          ${meaningQuizOptions.map((opt, i) => `
            <button onclick="answerMeaningQuiz(${i})" id="learn-quiz-opt-${i}"
              class="w-full px-5 py-3.5 rounded-xl border-2 border-slate-200 text-left font-semibold text-slate-700 hover:border-neuro-400 hover:bg-neuro-50 transition-all text-sm">
              ${escapeHTML(opt.meaning)}
            </button>
          `).join('')}
        </div>
        <div id="learn-quiz-feedback" class="mt-4 hidden"></div>
      </div>
    </div>
  `;
  lucide.createIcons();
}

export function answerMeaningQuiz(index: number): void {
  if (meaningQuizAnswered || !meaningQuizTargetItem) return;
  meaningQuizAnswered = true;

  const chosen = meaningQuizOptions[index];
  const item = meaningQuizTargetItem;

  // Highlight correct / wrong
  meaningQuizOptions.forEach((opt, i) => {
    const btn = document.getElementById(`learn-quiz-opt-${i}`);
    if (!btn) return;
    btn.classList.remove('hover:border-neuro-400', 'hover:bg-neuro-50');
    (btn as HTMLButtonElement).disabled = true;
    if (opt.correct) {
      btn.classList.remove('border-slate-200');
      btn.classList.add('border-green-500', 'bg-green-50', 'text-green-700');
    } else if (i === index && !opt.correct) {
      btn.classList.remove('border-slate-200');
      btn.classList.add('border-red-500', 'bg-red-50', 'text-red-500');
    }
  });

  const feedback = document.getElementById('learn-quiz-feedback');
  if (feedback) {
    feedback.classList.remove('hidden');
    if (chosen.correct) {
      feedback.innerHTML = `
        <div class="flex items-center gap-3 p-3 bg-green-50 rounded-xl border border-green-200">
          <span class="text-xl">🎯</span>
          <p class="font-bold text-green-700 text-sm">Correct! ${escapeHTML(item.char)} = ${escapeHTML(item.meaning)}</p>
        </div>
        <button onclick="advanceAfterQuiz()" class="mt-3 w-full px-5 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors text-sm">Continue →</button>
      `;
    } else {
      feedback.innerHTML = `
        <div class="flex items-center gap-3 p-3 bg-red-50 rounded-xl border border-red-200">
          <span class="text-xl">❌</span>
          <p class="font-bold text-red-700 text-sm">It was: <span class="tc-${item.tone}">${escapeHTML(item.char)}</span> = ${escapeHTML(item.meaning)}</p>
        </div>
        <button onclick="advanceAfterQuiz()" class="mt-3 w-full px-5 py-3 bg-slate-700 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors text-sm">Got it — Continue →</button>
      `;
    }
  }
  speakChinese(item.char);
}

export function advanceAfterQuiz(): void {
  // Move to next card's study phase
  if (currentLearnIndex < learnQueue.length - 1) {
    currentLearnIndex++;
    learnPhase = 'study';
    renderLearnCard();
  } else {
    learnPhase = 'study';
    renderLearnCard();
    showToast('🎉 You\'ve studied all cards!');
  }
}

// ==================== NAVIGATION ====================

export function learnPrev(): void {
  if (currentLearnIndex > 0) {
    currentLearnIndex--;
    learnPhase = 'study';
    renderLearnCard();
  }
}

export function learnNext(): void {
  const item = learnQueue[currentLearnIndex];
  if (!item) return;

  if (learnPhase === 'study') {
    // After studying, go to pinyin recall challenge
    learnPhase = 'pinyin-recall';
    renderLearnCard();
  } else if (currentLearnIndex < learnQueue.length - 1) {
    currentLearnIndex++;
    learnPhase = 'study';
    renderLearnCard();
  }
}

// ==================== ACTIONS ====================

export function saveLearnSelfRef(): void {
  const item = learnQueue[currentLearnIndex];
  if (!item) return;
  const el = document.getElementById('learn-self-ref') as HTMLInputElement | null;
  if (!el) return;
  saveSelfRef(item.srsKey, el.value.trim());
  showToast('Personal link saved — stronger encoding!');
  logActivity(`Saved self-reference for ${item.char}`);
}

export function addCurrentToSRS(): void {
  const item = learnQueue[currentLearnIndex];
  if (!item) return;
  const srs = getSRSData();
  if (srs[item.srsKey]) return;
  srs[item.srsKey] = createFSRSCard(item.srsKey);
  saveSRSData(srs);
  renderLearnCard();
  showToast(`${item.char} added to review queue!`);
  logActivity(`Added ${item.char} (${item.meaning}) to SRS`);
}

export function addAllRemainingToSRS(): void {
  const srs = getSRSData();
  let added = 0;
  for (const item of learnQueue) {
    if (!srs[item.srsKey]) {
      srs[item.srsKey] = createFSRSCard(item.srsKey);
      added++;
    }
  }
  if (added === 0) { showToast('All cards already in review queue!'); return; }
  saveSRSData(srs);
  renderLearnCard();
  showToast(`${added} card${added !== 1 ? 's' : ''} added to review queue!`);
  logActivity(`Bulk-added ${added} cards to SRS from study session`);
}

export function playToneAudio(): void {
  const item = learnQueue[currentLearnIndex];
  if (!item) return;
  speakChinese(item.char);
}

// Re-render current card when user manually changes an image
onImageChange((cardKey) => {
  const item = learnQueue[currentLearnIndex];
  if (item && item.srsKey === cardKey) renderLearnCard();
});

// Expose for inline handlers
(window as any).learnPrev = learnPrev;
(window as any).learnNext = learnNext;
(window as any).saveSelfRef = saveLearnSelfRef;
(window as any).addCurrentToSRS = addCurrentToSRS;
(window as any).addAllRemainingToSRS = addAllRemainingToSRS;
(window as any).playToneAudio = playToneAudio;
(window as any).checkLearnPinyin = checkLearnPinyin;
(window as any).skipLearnPinyin = skipLearnPinyin;
(window as any).advanceAfterRecall = advanceAfterRecall;
(window as any).answerMeaningQuiz = answerMeaningQuiz;
(window as any).advanceAfterQuiz = advanceAfterQuiz;
