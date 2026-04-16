// =====================================================================
// Dashboard View
// =====================================================================

import { getSRSData, getStreak, getMasteryInfo, getActivityLog, formatActivityEntry } from '@/services/srs-service';
import { todayStr } from '@/core/date-utils';
import { escapeHTML } from '@/core/utils';
import { StorageKey } from '@/types';
import { load, save } from '@/core/storage';

import { showToast } from '@/ui/toast';

declare const lucide: { createIcons: () => void };

// ==================== STATS ====================

export function refreshDashboard(): void {
  const srs = getSRSData();
  const entries = Object.values(srs);
  const today = todayStr();
  const mastered = entries.filter(e => getMasteryInfo(e).level === 'mastered').length;
  const due = entries.filter(e => e.dueDate <= today).length;

  const streakEl = document.getElementById('stat-streak');
  const masteredEl = document.getElementById('stat-mastered');
  const dueEl = document.getElementById('stat-due');
  const totalEl = document.getElementById('stat-total');

  if (streakEl) streakEl.textContent = String(getStreak());
  if (masteredEl) masteredEl.textContent = String(mastered);
  if (dueEl) dueEl.textContent = String(due);
  if (totalEl) totalEl.textContent = String(entries.length);

  renderActivity();
}

function renderActivity(): void {
  const log = getActivityLog();
  const el = document.getElementById('recent-activity');
  if (!el) return;

  if (log.length === 0) {
    el.innerHTML = '<p>No activity yet — start learning!</p>';
    return;
  }

  el.innerHTML = log.slice(0, 8).map(e => {
    const { text, ago } = formatActivityEntry(e);
    return `<div class="flex items-center justify-between py-1.5 border-b border-slate-100 last:border-0">
      <span>${escapeHTML(text)}</span>
      <span class="text-xs text-slate-400 whitespace-nowrap ml-4">${ago}</span>
    </div>`;
  }).join('');
}

// ==================== SLEEP-PREP MODE ====================

let sleepMode = load<boolean>(StorageKey.SLEEP, false);

export function applySleepMode(): void {
  const body = document.getElementById('app-body');
  const toggle = document.getElementById('sleep-toggle');
  const knob = document.getElementById('sleep-knob');
  if (!body || !toggle || !knob) return;

  if (sleepMode) {
    body.classList.add('sleep-mode');
    toggle.classList.add('bg-indigo-600');
    toggle.classList.remove('bg-slate-200');
    knob.style.transform = 'translateX(28px)';
  } else {
    body.classList.remove('sleep-mode');
    toggle.classList.remove('bg-indigo-600');
    toggle.classList.add('bg-slate-200');
    knob.style.transform = 'translateX(0)';
  }
}

export function toggleSleepMode(): void {
  sleepMode = !sleepMode;
  save(StorageKey.SLEEP, sleepMode);
  applySleepMode();

  showToast(sleepMode ? '🌙 Sleep-Prep Mode ON — low arousal review' : '☀️ Sleep-Prep Mode OFF');
}

export function isSleepMode(): boolean {
  return sleepMode;
}

// Expose to window for inline handlers
(window as any).toggleSleepMode = toggleSleepMode;
