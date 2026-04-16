// =====================================================================
// Review Hub — mode selection & session management
// =====================================================================

import { getSRSData, getDueCards, bumpStreak, logActivity } from '@/services/srs-service';
import { getPreSleepQueue } from '@/core/fsrs';
import { buildDiscriminativePairs } from '@/data/content';
import { showToast } from '@/ui/toast';
import { shuffle } from '@/core/utils';
import { todayStr } from '@/core/date-utils';
import { isSleepMode, toggleSleepMode } from '@/views/dashboard';
import { showReviewCard, getReviewSession, resetReviewSession } from '@/views/review/production';
import { startMultimodalMode } from '@/views/review/multimodal';
import { startDiscriminativeMode } from '@/views/review/discriminative';
import { refreshMatchSetup } from '@/views/match';
import type { SRSEntry, HubMode } from '@/types';

declare const lucide: { createIcons: () => void };

let currentHubMode: HubMode = null;

// Scoped review: when set, the hub limits all modes to these entries only
let _scopedEntries: SRSEntry[] | null = null;
let _scopedLabel: string | null = null;

export function getCurrentHubMode(): HubMode { return currentHubMode; }
export function setCurrentHubMode(mode: HubMode): void {
  currentHubMode = mode;
  (window as any).__currentHubMode = mode;
}

/** Set a scoped subset of entries for the review hub (e.g. from a word list) */
export function setScopedReview(entries: SRSEntry[], label: string): void {
  _scopedEntries = entries;
  _scopedLabel = label;
}

/** Clear the scoped review subset */
export function clearScopedReview(): void {
  _scopedEntries = null;
  _scopedLabel = null;
}

export function refreshReviewSetup(): void {
  const srs = getSRSData();

  // If we have scoped entries, show counts relative to those
  const isScoped = _scopedEntries !== null && _scopedEntries.length > 0;
  const scopedKeys = isScoped ? new Set(_scopedEntries!.map(e => e.cardKey)) : null;
  const today = todayStr();

  const allEntries = isScoped ? _scopedEntries! : Object.values(srs);
  const due = isScoped
    ? _scopedEntries!.filter(e => e.dueDate <= today)
    : getDueCards();
  const total = allEntries.length;

  // Scoped banner
  const scopeBanner = document.getElementById('review-scope-banner');
  if (scopeBanner) {
    if (isScoped) {
      scopeBanner.classList.remove('hidden');
      scopeBanner.innerHTML = `
        <div class="flex items-center justify-between px-4 py-2.5 bg-neuro-50 border-2 border-neuro-200 rounded-xl mb-4">
          <span class="text-sm font-bold text-neuro-700">📋 Reviewing: ${_scopedLabel || 'Selected words'} <span class="text-neuro-400 font-normal">(${total} cards)</span></span>
          <button onclick="clearScopedReviewAndRefresh()" class="text-xs font-bold text-neuro-500 hover:text-neuro-700 underline">Clear scope</button>
        </div>`;
    } else {
      scopeBanner.classList.add('hidden');
      scopeBanner.innerHTML = '';
    }
  }

  const queueInfo = document.getElementById('review-queue-info');
  if (queueInfo) queueInfo.textContent = `${due.length} card${due.length !== 1 ? 's' : ''} due for review · ${total} total in queue`;

  const btnDue = document.getElementById('btn-review-due') as HTMLButtonElement | null;
  if (btnDue) btnDue.disabled = due.length === 0;

  const btnAll = document.getElementById('btn-review-all') as HTMLButtonElement | null;
  if (btnAll) btnAll.disabled = total === 0;

  // Pre-Sleep queue count
  const preSleepSRS = isScoped
    ? Object.fromEntries(_scopedEntries!.map(e => [e.cardKey, srs[e.cardKey] || e]))
    : srs;
  const preSleepQueue = getPreSleepQueue(preSleepSRS);
  const preSleepEl = document.getElementById('presleep-count-badge');
  if (preSleepEl) preSleepEl.textContent = String(preSleepQueue.length);
  const preSleepBtn = document.getElementById('btn-review-presleep') as HTMLButtonElement | null;
  if (preSleepBtn) preSleepBtn.disabled = preSleepQueue.length === 0;

  // Hub mode card counts
  const prodEl = document.getElementById('hub-production-count');
  if (prodEl) prodEl.textContent = `${due.length} due`;

  const mmEl = document.getElementById('hub-multimodal-count');
  if (mmEl) mmEl.textContent = `${total} cards`;

  const discSRS = isScoped
    ? Object.fromEntries(_scopedEntries!.map(e => [e.cardKey, srs[e.cardKey] || e]))
    : srs;
  const discPairs = buildDiscriminativePairs(discSRS);
  const discEl = document.getElementById('hub-disc-count');
  if (discEl) discEl.textContent = `${discPairs.length} pairs`;

  const matchEl = document.getElementById('hub-match-count');
  if (matchEl) matchEl.textContent = `${total} cards`;
}

export function startDueReview(): void {
  // Navigate to the hub — let the user pick a mode
  (window as any).switchTab('review');
}

/** Scope the hub to only due cards, then let user pick a mode */
export function scopeHubDue(): void {
  const due = getDueCards();
  if (due.length === 0) { showToast('No cards due!'); return; }
  setScopedReview(due, `${due.length} due card${due.length !== 1 ? 's' : ''}`);
  refreshReviewSetup();
}

/** Scope the hub to all learned cards, then let user pick a mode */
export function scopeHubAll(): void {
  const srs = getSRSData();
  const all = Object.values(srs);
  if (all.length === 0) { showToast('No cards to review!'); return; }
  setScopedReview(all, `All ${all.length} card${all.length !== 1 ? 's' : ''}`);
  refreshReviewSetup();
}

export function startPreSleepReview(): void {
  const srs = getSRSData();
  const queue = getPreSleepQueue(srs);
  if (queue.length === 0) { showToast('No unstabilized words to review!'); return; }

  if (!isSleepMode()) toggleSleepMode();

  setScopedReview(queue, `🌙 Pre-Sleep (${queue.length} card${queue.length !== 1 ? 's' : ''})`);
  refreshReviewSetup();
}

export function startReview(mode: string, customEntries?: SRSEntry[]): void {
  const srs = getSRSData();
  let entries: SRSEntry[];
  if (mode === 'due') {
    entries = getDueCards();
  } else if (mode === 'selected' && customEntries) {
    entries = customEntries;
  } else {
    entries = Object.values(srs);
  }
  if (entries.length === 0) { showToast('No cards to review!'); return; }

  resetReviewSession(shuffle(entries));

  document.getElementById('review-setup')?.classList.add('hidden');
  document.getElementById('review-complete')?.classList.add('hidden');
  document.getElementById('review-active')?.classList.remove('hidden');

  showReviewCard();
}

export function completeReview(): void {
  const session = getReviewSession();
  bumpStreak();
  logActivity(`Reviewed ${session.correct + session.wrong} cards (${session.correct} correct)`);

  document.getElementById('review-active')?.classList.add('hidden');
  document.getElementById('review-complete')?.classList.remove('hidden');

  const modeLabel = document.getElementById('sess-mode-label');
  if (modeLabel) modeLabel.textContent = currentHubMode === 'production' ? '✍️ Production Master' : '✍️ Active Recall';

  const sessCorrect = document.getElementById('sess-correct');
  if (sessCorrect) sessCorrect.textContent = String(session.correct);
  const sessWrong = document.getElementById('sess-wrong');
  if (sessWrong) sessWrong.textContent = String(session.wrong);
  const sessTotal = document.getElementById('sess-total');
  if (sessTotal) sessTotal.textContent = String(session.correct + session.wrong);

  // FSRS-6 session stats
  const srs = getSRSData();
  const reviewedKeys = session.queue.map((e: SRSEntry) => e.cardKey);
  let totalS = 0, totalD = 0, count = 0;
  for (const key of reviewedKeys) {
    const entry = srs[key];
    if (entry) {
      totalS += entry.stability || 0;
      totalD += entry.difficulty || 0;
      count++;
    }
  }
  const avgS = document.getElementById('sess-avg-stability');
  if (avgS) avgS.textContent = count > 0 ? `${(totalS / count).toFixed(1)} days` : '—';
  const avgD = document.getElementById('sess-avg-difficulty');
  if (avgD) avgD.textContent = count > 0 ? `${(totalD / count).toFixed(1)} / 10` : '—';
  const simDrills = document.getElementById('sess-sim-drills');
  if (simDrills) simDrills.textContent = String(session.simDrillCount);

  lucide.createIcons();
}

export function exitReview(): void {
  currentHubMode = null;
  (window as any).__currentHubMode = null;
  clearScopedReview();
  document.getElementById('review-active')?.classList.add('hidden');
  document.getElementById('multimodal-active')?.classList.add('hidden');
  document.getElementById('disc-active')?.classList.add('hidden');
  document.getElementById('review-setup')?.classList.remove('hidden');
  document.getElementById('review-complete')?.classList.add('hidden');
  refreshReviewSetup();
}

export function launchHubMode(mode: string): void {
  currentHubMode = mode as HubMode;
  (window as any).__currentHubMode = mode;
  const srs = getSRSData();
  const isScoped = _scopedEntries !== null && _scopedEntries.length > 0;

  if (mode === 'production') {
    if (isScoped) {
      startReview('selected', _scopedEntries!);
    } else {
      startReview('due');
    }
    return;
  }
  if (mode === 'multimodal') {
    if (isScoped) {
      const scopedSRS: Record<string, SRSEntry> = {};
      for (const e of _scopedEntries!) scopedSRS[e.cardKey] = srs[e.cardKey] || e;
      startMultimodalMode(scopedSRS);
    } else {
      startMultimodalMode(srs);
    }
    return;
  }
  if (mode === 'discriminative') {
    if (isScoped) {
      const scopedSRS: Record<string, SRSEntry> = {};
      for (const e of _scopedEntries!) scopedSRS[e.cardKey] = srs[e.cardKey] || e;
      startDiscriminativeMode(scopedSRS);
    } else {
      startDiscriminativeMode(srs);
    }
    return;
  }
  if (mode === 'radicalMatch') {
    (window as any).switchTab('match');
    refreshMatchSetup();
    return;
  }
}

export function exitHubMode(): void {
  currentHubMode = null;
  (window as any).__currentHubMode = null;
  clearScopedReview();
  document.getElementById('multimodal-active')?.classList.add('hidden');
  document.getElementById('disc-active')?.classList.add('hidden');
  document.getElementById('review-active')?.classList.add('hidden');
  document.getElementById('review-complete')?.classList.add('hidden');
  document.getElementById('review-setup')?.classList.remove('hidden');
  refreshReviewSetup();
}

export function clearScopedReviewAndRefresh(): void {
  clearScopedReview();
  refreshReviewSetup();
}

// Expose for inline handlers
(window as any).startDueReview = startDueReview;
(window as any).startPreSleepReview = startPreSleepReview;
(window as any).scopeHubDue = scopeHubDue;
(window as any).scopeHubAll = scopeHubAll;
(window as any).startReview = startReview;
(window as any).exitReview = exitReview;
(window as any).launchHubMode = launchHubMode;
(window as any).exitHubMode = exitHubMode;
(window as any).refreshReviewSetup = refreshReviewSetup;
(window as any).completeReviewFromProduction = completeReview;
(window as any).clearScopedReviewAndRefresh = clearScopedReviewAndRefresh;
(window as any).setScopedReview = setScopedReview;
