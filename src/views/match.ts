// =====================================================================
// Match Game — study→hide→play memory grid with drag-drop
// =====================================================================

import { getSRSData, cardKey, bumpStreak, logActivity } from '@/services/srs-service';
import { getAllCards, findCardByKey } from '@/data/content';
import { speakChinese } from '@/services/audio-service';
import { getCachedImage, prefetchImages } from '@/services/image-service';
import { showToast } from '@/ui/toast';
import { shuffle, escapeHTML } from '@/core/utils';
import type { MatchCellState, ResolvedCard } from '@/types';

declare const lucide: { createIcons: () => void };

const POSTIT_COLORS = ['postit-yellow', 'postit-blue', 'postit-green', 'postit-pink'];

const STUDY_DURATION = 20; // seconds to study the grid
const HIDE_DURATION = 5;   // countdown before play phase

// Grid size presets: label → card count
const GRID_SIZES = [
  { label: '2 × 2', count: 4 },
  { label: '3 × 2', count: 6 },
  { label: '3 × 3', count: 9 },
  { label: '4 × 3', count: 12 },
  { label: '4 × 4', count: 16 },
  { label: '5 × 4', count: 20 },
];
let matchGridSize = 9; // default 3×3
let singlePostItMode = false; // show one post-it at a time (forces recall)

let matchCards: (ResolvedCard & { _srsKey?: string })[] = [];
let matchState: Record<number, MatchCellState> = {};
let matchCorrect = 0;
let matchLocked = 0;
let matchCountdownTimer: ReturnType<typeof setInterval> | null = null;
let studyCountdownTimer: ReturnType<typeof setInterval> | null = null;
let dragIndex: number | null = null;

// Touch state
let touchDragEl: HTMLElement | null = null;
let touchDragIndex: number | null = null;
let touchGhost: HTMLElement | null = null;

export function setMatchGridSize(count: number): void {
  matchGridSize = count;
  GRID_SIZES.forEach(g => {
    const btn = document.getElementById(`match-grid-${g.count}`);
    if (!btn) return;
    if (g.count === count) {
      btn.classList.add('border-amber-500', 'bg-amber-50', 'text-amber-700');
      btn.classList.remove('border-slate-200', 'text-slate-500');
    } else {
      btn.classList.remove('border-amber-500', 'bg-amber-50', 'text-amber-700');
      btn.classList.add('border-slate-200', 'text-slate-500');
    }
  });
}

export function toggleSinglePostIt(): void {
  singlePostItMode = !singlePostItMode;
  // Re-render the toggle so label + style update
  const toggleContainer = document.getElementById('match-mode-toggle');
  if (toggleContainer) {
    const on = singlePostItMode;
    toggleContainer.innerHTML = `
      <button onclick="toggleSinglePostIt()" id="match-single-toggle"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold border-2 transition-all
        ${on ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-slate-500 border-slate-200'}">
        <span class="text-base">${on ? '🎯' : '📋'}</span>
        ${on ? 'Single Card (Recall)' : 'All Cards (Elimination)'}
      </button>`;
  }
}

export function refreshMatchSetup(): void {
  const srs = getSRSData();
  const total = Object.keys(srs).length;
  const allUnit = getAllCards().length;
  const countEl = document.getElementById('match-card-count');
  if (countEl) countEl.textContent = `${total} cards in SRS · ${allUnit} total available`;
  const startBtn = document.getElementById('btn-start-match') as HTMLButtonElement | null;
  if (startBtn) startBtn.disabled = allUnit === 0;

  // Render grid size buttons
  const sizeContainer = document.getElementById('match-grid-sizes');
  if (sizeContainer) {
    sizeContainer.innerHTML = GRID_SIZES.map(g => {
      const active = g.count === matchGridSize;
      return `<button onclick="setMatchGridSize(${g.count})" id="match-grid-${g.count}"
                class="px-3 py-1.5 rounded-lg text-sm font-bold border-2 transition-all
                ${active ? 'border-amber-500 bg-amber-50 text-amber-700' : 'border-slate-200 text-slate-500'}">${g.label}</button>`;
    }).join('');
  }

  // Render single post-it toggle
  const toggleContainer = document.getElementById('match-mode-toggle');
  if (toggleContainer) {
    const on = singlePostItMode;
    toggleContainer.innerHTML = `
      <button onclick="toggleSinglePostIt()" id="match-single-toggle"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold border-2 transition-all
        ${on ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-slate-500 border-slate-200'}">
        <span class="text-base">${on ? '🎯' : '📋'}</span>
        ${on ? 'Single Card (Recall)' : 'All Cards (Elimination)'}
      </button>`;
  }
}

/** Get the image HTML for a card (or emoji fallback) for the match grid */
function matchImageHTML(card: ResolvedCard & { _srsKey?: string }, size: string = 'w-14 h-14'): string {
  const key = card._srsKey || cardKey((card as any).unitId || 'custom', card.char);
  const cached = getCachedImage(key);
  if (cached && cached.length > 0) {
    return `<img src="${escapeHTML(cached)}" alt="${escapeHTML(card.meaning)}" class="${size} rounded-lg object-cover" loading="lazy"
                 onerror="this.style.display='none'; this.nextElementSibling.style.display=''" />
            <span class="text-2xl" style="display:none">${card.emoji}</span>`;
  }
  return `<span class="text-2xl">${card.emoji}</span>`;
}

export function startMatchGame(): void {
  const srs = getSRSData();
  const srsKeys = Object.keys(srs);
  const all = getAllCards();
  let pool: (ResolvedCard & { _srsKey?: string })[] = [];

  for (const key of srsKeys) {
    const c = findCardByKey(key);
    if (c) pool.push({ ...c, _srsKey: key });
  }
  if (pool.length < matchGridSize) {
    for (const c of all) {
      const k = cardKey(c.unitId, c.char);
      if (!srs[k]) pool.push({ ...c, _srsKey: k });
      if (pool.length >= matchGridSize) break;
    }
  }

  pool = shuffle(pool);
  const count = Math.min(pool.length, matchGridSize);
  if (count < 2) { showToast('Not enough cards!'); return; }
  initMatchGame(pool.slice(0, count));
}

export function startMatchGameWithCards(pool: (ResolvedCard & { _srsKey?: string })[]): void {
  pool = shuffle(pool);
  const count = Math.min(pool.length, matchGridSize);
  if (count < 2) { showToast('Not enough cards!'); return; }
  initMatchGame(pool.slice(0, count));
}

async function initMatchGame(cards: (ResolvedCard & { _srsKey?: string })[]): Promise<void> {
  matchCards = cards;
  matchCorrect = 0;
  matchLocked = 0;
  matchState = {};
  matchCards.forEach((_, i) => matchState[i] = 'open');

  document.getElementById('match-setup')?.classList.add('hidden');
  document.getElementById('match-complete')?.classList.add('hidden');
  document.getElementById('match-active')?.classList.remove('hidden');

  // Show loading state while prefetching images
  const grid = document.getElementById('match-grid');
  const timerBar = document.getElementById('match-study-timer');
  if (timerBar) {
    timerBar.classList.remove('hidden');
    timerBar.innerHTML = `
      <div class="flex items-center justify-center gap-3 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl">
        <span class="text-sm font-bold text-slate-500">Loading images...</span>
        <span class="text-sm text-slate-400" id="match-load-progress">0/${matchCards.length}</span>
      </div>`;
  }

  // Prefetch all images before building the grid
  const imageCards = matchCards.map(card => ({
    cardKey: card._srsKey || cardKey((card as any).unitId || 'custom', card.char),
    meaning: card.meaning,
  }));
  await prefetchImages(imageCards, (done, total) => {
    const progEl = document.getElementById('match-load-progress');
    if (progEl) progEl.textContent = `${done}/${total}`;
  });

  // Now build the grid — images are cached
  const cols = matchCards.length <= 4 ? 2 : matchCards.length <= 9 ? 3 : matchCards.length <= 16 ? 4 : 5;

  if (grid) {
    grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    // Study phase: show image, hanzi, pinyin, english
    grid.innerHTML = matchCards.map((card, i) => `
      <div class="match-cell phase-study cs bg-white border border-slate-200/60 shadow-sm flex flex-col items-center justify-center p-3 gap-1"
           id="match-cell-${i}" data-index="${i}"
           ondragover="onMatchDragOver(event)" ondragleave="onMatchDragLeave(event)" ondrop="onMatchDrop(event)">
        <div class="match-study-content flex flex-col items-center justify-center gap-1">
          ${matchImageHTML(card, 'w-12 h-12')}
          <span class="chinese-font text-xl font-bold text-slate-900">${escapeHTML(card.char)}</span>
          <span class="text-xs font-semibold tc-${card.tone}">${escapeHTML(card.pinyin)}</span>
          <span class="text-[10px] text-slate-400 truncate max-w-full">${escapeHTML(card.meaning)}</span>
        </div>
        <div class="match-overlay absolute inset-0 flex items-center justify-center rounded-2xl transition-all duration-300">
          <div class="match-play-content flex flex-col items-center justify-center gap-1">
            <span class="chinese-font text-xl font-bold text-slate-800">${escapeHTML(card.char)}</span>
            <span class="text-[11px] text-slate-500 font-medium truncate max-w-full">${escapeHTML(card.meaning)}</span>
          </div>
        </div>
      </div>`).join('');
  }

  updateMatchScore();

  // Switch to study timer bar
  if (timerBar) {
    timerBar.innerHTML = `
      <div class="flex items-center justify-center gap-3 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl">
        <span class="text-sm font-bold text-amber-700">📸 Memorise the grid!</span>
        <span class="text-2xl font-black text-amber-600" id="match-study-seconds">${STUDY_DURATION}</span>
        <div class="flex-1 h-2 bg-amber-100 rounded-full overflow-hidden">
          <div id="match-study-bar" class="h-full bg-amber-500 rounded-full transition-all duration-1000" style="width:100%"></div>
        </div>
      </div>`;
  }

  let studyRemaining = STUDY_DURATION;
  if (studyCountdownTimer) clearInterval(studyCountdownTimer);
  studyCountdownTimer = setInterval(() => {
    studyRemaining--;
    const secEl = document.getElementById('match-study-seconds');
    if (secEl) secEl.textContent = String(studyRemaining);
    const barEl = document.getElementById('match-study-bar');
    if (barEl) barEl.style.width = `${(studyRemaining / STUDY_DURATION) * 100}%`;
    if (studyRemaining <= 0) {
      if (studyCountdownTimer) clearInterval(studyCountdownTimer);
      if (timerBar) timerBar.classList.add('hidden');
      beginMatchHidePhase();
    }
  }, 1000);
}

function beginMatchHidePhase(): void {
  // Hide the study content on all open cards
  matchCards.forEach((_, i) => {
    const cell = document.getElementById(`match-cell-${i}`);
    if (cell && matchState[i] === 'open') {
      cell.classList.remove('phase-study');
      cell.classList.add('phase-hidden');
    }
  });

  const overlay = document.getElementById('match-countdown');
  const numEl = document.getElementById('match-countdown-num');
  const labelEl = document.getElementById('match-countdown-label');
  if (overlay) overlay.classList.remove('hidden');
  if (labelEl) labelEl.textContent = 'Words hidden — get ready!';

  let remaining = HIDE_DURATION;
  if (numEl) numEl.textContent = String(remaining);
  if (matchCountdownTimer) clearInterval(matchCountdownTimer);
  matchCountdownTimer = setInterval(() => {
    remaining--;
    if (numEl) numEl.textContent = String(remaining);
    if (remaining <= 0) {
      if (matchCountdownTimer) clearInterval(matchCountdownTimer);
      overlay?.classList.add('hidden');
      beginMatchPlayPhase();
    }
  }, 1000);
}

function beginMatchPlayPhase(): void {
  // Play phase: overlay shows hanzi + image (no pinyin)
  matchCards.forEach((_, i) => {
    const cell = document.getElementById(`match-cell-${i}`);
    if (cell && matchState[i] === 'open') {
      cell.classList.remove('phase-hidden');
      cell.classList.add('phase-play');
    }
  });
  renderPostIts();
}

function renderPostIts(): void {
  const container = document.getElementById('match-postits');
  if (!container) return;
  // Gather all open (unmatched/unlocked) post-its
  const notes: { index: number; label: string; color: string }[] = [];
  matchCards.forEach((card, i) => {
    if (matchState[i] === 'open') {
      notes.push({ index: i, label: card.pinyin, color: POSTIT_COLORS[i % POSTIT_COLORS.length] });
    }
  });

  const shuffled = shuffle(notes);
  // In single post-it mode, show only one at a time
  const visible = singlePostItMode ? shuffled.slice(0, 1) : shuffled;
  container.innerHTML = visible.map(n => `
    <div class="postit ${n.color} px-4 py-2.5 rounded-lg border-2 text-sm font-bold shadow-sm"
         draggable="true" id="postit-${n.index}" data-index="${n.index}"
         ondragstart="onMatchDragStart(event)"
         ontouchstart="onMatchTouchStart(event)">
      ${escapeHTML(n.label)}
    </div>`).join('');
}

// --- Drag & Drop ---

export function onMatchDragStart(e: DragEvent): void {
  const target = e.target as HTMLElement;
  dragIndex = parseInt(target.dataset.index || '0');
  e.dataTransfer?.setData('text/plain', String(dragIndex));
  if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
  target.style.opacity = '0.5';
  setTimeout(() => { if (target) target.style.opacity = ''; }, 0);
}

export function onMatchDragOver(e: DragEvent): void {
  e.preventDefault();
  if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
  (e.currentTarget as HTMLElement).classList.add('drag-over');
}

export function onMatchDragLeave(e: DragEvent): void {
  (e.currentTarget as HTMLElement).classList.remove('drag-over');
}

export function onMatchDrop(e: DragEvent): void {
  e.preventDefault();
  const cell = e.currentTarget as HTMLElement;
  cell.classList.remove('drag-over');
  const droppedIndex = parseInt(e.dataTransfer?.getData('text/plain') || '0');
  const cellIndex = parseInt(cell.dataset.index || '0');
  handleMatchAttempt(cellIndex, droppedIndex);
}

// --- Touch support ---

export function onMatchTouchStart(e: TouchEvent): void {
  const target = e.currentTarget as HTMLElement;
  touchDragIndex = parseInt(target.dataset.index || '0');
  touchDragEl = target;

  touchGhost = target.cloneNode(true) as HTMLElement;
  touchGhost.style.cssText = 'position:fixed;pointer-events:none;z-index:9999;opacity:0.85;transform:scale(1.08);';
  document.body.appendChild(touchGhost);

  const moveGhost = (x: number, y: number) => {
    if (touchGhost) {
      touchGhost.style.left = (x - 40) + 'px';
      touchGhost.style.top = (y - 20) + 'px';
    }
  };
  const touch = e.touches[0];
  moveGhost(touch.clientX, touch.clientY);

  const onTouchMove = (ev: TouchEvent) => {
    ev.preventDefault();
    const t = ev.touches[0];
    moveGhost(t.clientX, t.clientY);
    document.querySelectorAll('.match-cell').forEach(c => c.classList.remove('drag-over'));
    const el = document.elementFromPoint(t.clientX, t.clientY);
    const cell = el?.closest?.('.match-cell') as HTMLElement | null;
    if (cell) cell.classList.add('drag-over');
  };

  const onTouchEnd = (ev: TouchEvent) => {
    document.removeEventListener('touchmove', onTouchMove);
    document.removeEventListener('touchend', onTouchEnd);
    if (touchGhost) { touchGhost.remove(); touchGhost = null; }
    document.querySelectorAll('.match-cell').forEach(c => c.classList.remove('drag-over'));

    const t = ev.changedTouches[0];
    const el = document.elementFromPoint(t.clientX, t.clientY);
    const cell = el?.closest?.('.match-cell') as HTMLElement | null;
    if (cell && touchDragIndex !== null) {
      const cellIndex = parseInt(cell.dataset.index || '0');
      handleMatchAttempt(cellIndex, touchDragIndex);
    }
    touchDragEl = null;
    touchDragIndex = null;
  };

  document.addEventListener('touchmove', onTouchMove, { passive: false });
  document.addEventListener('touchend', onTouchEnd);
}

// --- Core match logic ---

function handleMatchAttempt(cellIndex: number, postitIndex: number): void {
  if (matchState[cellIndex] !== 'open') return;

  if (cellIndex === postitIndex) {
    // CORRECT
    matchState[cellIndex] = 'matched';
    matchCorrect++;

    const cell = document.getElementById(`match-cell-${cellIndex}`);
    if (cell) {
      cell.classList.remove('phase-play');
      cell.classList.add('matched');
    }

    const postit = document.getElementById(`postit-${postitIndex}`);
    if (postit) postit.classList.add('used');

    const card = matchCards[cellIndex];
    const overlay = cell?.querySelector('.match-overlay') as HTMLElement | null;
    if (overlay) {
      overlay.innerHTML = `
        <div class="flex flex-col items-center justify-center gap-1 p-2">
          <p class="chinese-font text-lg font-bold text-green-700">${escapeHTML(card.char)}</p>
          <p class="text-[11px] text-green-600 font-medium">${escapeHTML(card.meaning)}</p>
          <p class="text-xs tc-${card.tone} font-semibold">${escapeHTML(card.pinyin)}</p>
        </div>`;
      overlay.style.opacity = '1';
      overlay.style.background = 'rgba(220,252,231,0.92)';
    }

    speakChinese(card.char);
    updateMatchScore();

    if (matchCorrect + matchLocked === matchCards.length) {
      setTimeout(() => completeMatchGame(), 800);
    } else if (singlePostItMode) {
      renderPostIts(); // show next single post-it
    }
  } else {
    // WRONG — lock the cell
    matchState[cellIndex] = 'locked';
    matchLocked++;

    const cell = document.getElementById(`match-cell-${cellIndex}`);
    if (cell) {
      cell.classList.add('wrong-flash');
      setTimeout(() => cell.classList.remove('wrong-flash'), 500);
      setTimeout(() => {
        cell.classList.remove('phase-play');
        cell.classList.add('locked');
        const overlay = cell.querySelector('.match-overlay') as HTMLElement | null;
        if (overlay) {
          overlay.innerHTML = `<div class="text-center"><span class="text-2xl">🔒</span><p class="text-xs text-red-400 font-semibold mt-1">Locked</p></div>`;
          overlay.style.opacity = '1';
          overlay.style.background = 'rgba(254,226,226,0.9)';
        }
      }, 400);
    }

    const correctPostit = document.getElementById(`postit-${cellIndex}`);
    if (correctPostit) correctPostit.classList.add('used');

    updateMatchScore();

    if (matchCorrect + matchLocked === matchCards.length) {
      setTimeout(() => completeMatchGame(), 800);
    } else if (singlePostItMode) {
      renderPostIts(); // show next single post-it
    }
  }
}

function updateMatchScore(): void {
  const total = matchCards.length;
  const scoreEl = document.getElementById('match-score');
  if (scoreEl) scoreEl.textContent = `${matchCorrect} ✓  ${matchLocked} 🔒  of ${total}`;
}

function completeMatchGame(): void {
  document.getElementById('match-active')?.classList.add('hidden');
  document.getElementById('match-complete')?.classList.remove('hidden');
  const resCorrect = document.getElementById('match-res-correct');
  if (resCorrect) resCorrect.textContent = String(matchCorrect);
  const resLocked = document.getElementById('match-res-locked');
  if (resLocked) resLocked.textContent = String(matchLocked);
  bumpStreak();
  logActivity(`Match game: ${matchCorrect} matched, ${matchLocked} locked out of ${matchCards.length}`);
  lucide.createIcons();
}

export function exitMatchGame(): void {
  if (matchCountdownTimer) clearInterval(matchCountdownTimer);
  if (studyCountdownTimer) clearInterval(studyCountdownTimer);
  document.getElementById('match-countdown')?.classList.add('hidden');
  document.getElementById('match-study-timer')?.classList.add('hidden');
  document.getElementById('match-active')?.classList.add('hidden');
  document.getElementById('match-complete')?.classList.add('hidden');
  document.getElementById('match-setup')?.classList.remove('hidden');
  // Navigate back to the review hub (match no longer has its own tab)
  (window as any).switchTab('review');
}

// Expose for inline handlers
(window as any).setMatchGridSize = setMatchGridSize;
(window as any).toggleSinglePostIt = toggleSinglePostIt;
(window as any).startMatchGame = startMatchGame;
(window as any).exitMatchGame = exitMatchGame;
(window as any).onMatchDragStart = onMatchDragStart;
(window as any).onMatchDragOver = onMatchDragOver;
(window as any).onMatchDragLeave = onMatchDragLeave;
(window as any).onMatchDrop = onMatchDrop;
(window as any).onMatchTouchStart = onMatchTouchStart;
