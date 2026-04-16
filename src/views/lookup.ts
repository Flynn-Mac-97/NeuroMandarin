// =====================================================================
// Lookup View — translation search, results, batch add to SRS
// =====================================================================

import { getSRSData, saveSRSData, getCustomCards, saveCustomCards, logActivity } from '@/services/srs-service';
import { createFSRSCard } from '@/core/fsrs';
import { lookupWords } from '@/services/translation-service';
import { guessTone, makePinyinInput } from '@/services/pinyin-service';
import { showToast } from '@/ui/toast';
import { escapeHTML } from '@/core/utils';
import type { LookupResult } from '@/types';

declare const lucide: { createIcons: () => void };

let lookupResults: LookupResult[] = [];

function setLookupStatus(type: string, message: string): void {
  const el = document.getElementById('lookup-status');
  if (!el) return;
  el.classList.remove('hidden');
  const styles: Record<string, string> = {
    loading: 'bg-blue-50 text-blue-700',
    error: 'bg-red-50 text-red-700',
    success: 'bg-green-50 text-green-700',
  };
  el.className = `mt-4 flex items-center gap-2 text-sm px-4 py-3 rounded-xl ${styles[type] || ''}`;
  const icons: Record<string, string> = {
    loading: '<svg class="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>',
    error: '⚠️',
    success: '✅',
  };
  el.innerHTML = `${icons[type] || ''} ${message}`;
}

function hideLookupResults(): void {
  document.getElementById('lookup-results')?.classList.add('hidden');
  const list = document.getElementById('lookup-results-list');
  if (list) list.innerHTML = '';
  lookupResults = [];
}

export async function lookupWord(): Promise<void> {
  const inputEl = document.getElementById('lookup-input') as HTMLInputElement | null;
  if (!inputEl) return;
  const raw = inputEl.value.trim();
  if (!raw) return;
  hideLookupResults();
  lookupResults = [];

  const queries = raw.split(/[,，]/).map(s => s.trim()).filter(Boolean);
  if (queries.length === 0) return;
  setLookupStatus('loading', `Looking up ${queries.length} word${queries.length > 1 ? 's' : ''}…`);

  try {
    const results = await lookupWords(raw);
    const srs = getSRSData();
    const globalSeen = new Set<string>();

    for (const item of results) {
      const key = item.chinese + '||' + item.english.toLowerCase();
      if (globalSeen.has(key)) continue;
      globalSeen.add(key);
      const alreadyAdded = !!srs[`custom:${item.chinese}`] || Object.keys(srs).some(k => k.endsWith(':' + item.chinese));
      lookupResults.push({ ...item, checked: false, alreadyAdded });
    }

    if (lookupResults.length === 0) {
      setLookupStatus('error', 'No translations found.');
      return;
    }

    // Auto-check best result per query
    const auto = new Set<string>();
    for (const r of lookupResults) {
      if (!auto.has(r.query) && !r.alreadyAdded) {
        r.checked = true;
        auto.add(r.query);
      }
    }

    setLookupStatus('success', `Found ${lookupResults.length} result${lookupResults.length > 1 ? 's' : ''} — tick and add`);
    renderLookupResults();
  } catch {
    setLookupStatus('error', 'Lookup failed. Please try again.');
  }
}

function renderLookupResults(): void {
  const container = document.getElementById('lookup-results');
  const list = document.getElementById('lookup-results-list');
  if (!container || !list) return;
  container.classList.remove('hidden');

  list.innerHTML = lookupResults.map((r, i) => {
    const disabled = r.alreadyAdded;
    const op = disabled ? 'opacity-50' : '';
    const badge = disabled ? '<span class="text-[10px] bg-slate-100 text-slate-400 px-2 py-0.5 rounded-full font-semibold">In queue</span>' : '';
    return `
    <label class="flex items-center gap-3 px-4 py-3 rounded-xl border border-slate-200 hover:border-purple-300 hover:bg-purple-50/50 transition-all cursor-pointer ${op}">
      <input type="checkbox" ${r.checked && !disabled ? 'checked' : ''} ${disabled ? 'disabled' : ''}
             onchange="toggleLookupItem(${i},this.checked)" class="w-4 h-4 accent-purple-600 rounded flex-shrink-0">
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="chinese-font text-lg font-bold text-slate-900">${escapeHTML(r.chinese)}</span>
          <span class="text-sm text-slate-400">${escapeHTML(r.pinyin)}</span>${badge}
        </div>
        <p class="text-sm text-slate-600 truncate">${escapeHTML(r.english)}</p>
      </div>
    </label>`;
  }).join('');

  updateLookupSelectionUI();
  lucide.createIcons();
}

export function toggleLookupItem(i: number, checked: boolean): void {
  if (lookupResults[i]) lookupResults[i].checked = checked;
  updateLookupSelectionUI();
}

export function toggleLookupSelectAll(): void {
  const sa = document.getElementById('lookup-select-all') as HTMLInputElement | null;
  if (!sa) return;
  const checked = sa.checked;
  lookupResults.forEach(r => { if (!r.alreadyAdded) r.checked = checked; });
  renderLookupResults();
  sa.checked = checked;
}

function updateLookupSelectionUI(): void {
  const count = lookupResults.filter(r => r.checked && !r.alreadyAdded).length;
  const countEl = document.getElementById('lookup-selected-count');
  if (countEl) countEl.textContent = `${count} selected`;
  const addBtn = document.getElementById('btn-add-selected') as HTMLButtonElement | null;
  if (addBtn) addBtn.disabled = count === 0;

  const avail = lookupResults.filter(r => !r.alreadyAdded);
  const sa = document.getElementById('lookup-select-all') as HTMLInputElement | null;
  if (sa) {
    sa.checked = avail.length > 0 && avail.every(r => r.checked);
    sa.indeterminate = avail.some(r => r.checked) && !avail.every(r => r.checked);
  }
}

export function addSelectedLookupWords(): void {
  const toAdd = lookupResults.filter(r => r.checked && !r.alreadyAdded);
  if (toAdd.length === 0) return;

  const srs = getSRSData();
  const custom = getCustomCards();
  let count = 0;

  for (const r of toAdd) {
    const key = `custom:${r.chinese}`;
    if (srs[key]) continue;
    srs[key] = createFSRSCard(key);
    custom.push({
      char: r.chinese,
      pinyin: r.pinyin,
      pinyinInput: r.pinyinInput || makePinyinInput(r.pinyin),
      tone: r.tone || guessTone(r.pinyin),
      meaning: r.english,
      emoji: '📝',
      example: '',
      radical: '',
      radicalName: 'Custom',
    });
    count++;
  }

  saveSRSData(srs);
  saveCustomCards(custom);

  lookupResults.forEach(r => { if (r.checked) { r.alreadyAdded = true; r.checked = false; } });
  renderLookupResults();

  logActivity(`Added ${count} word${count > 1 ? 's' : ''} from lookup`);
  showToast(`${count} word${count > 1 ? 's' : ''} added to review queue!`);
}

// Expose for inline handlers
(window as any).lookupWord = lookupWord;
(window as any).toggleLookupItem = toggleLookupItem;
(window as any).toggleLookupSelectAll = toggleLookupSelectAll;
(window as any).addSelectedLookupWords = addSelectedLookupWords;
