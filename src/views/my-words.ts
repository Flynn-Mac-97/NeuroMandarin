// =====================================================================
// My Words View — HSK browser, word lists, collection management
// =====================================================================

import { getSRSData, saveSRSData, getSelfRefs, getCustomCards, saveCustomCards, getMasteryInfo, getDefaultSRSEntry, logActivity } from '@/services/srs-service';
import { findCardByKey } from '@/data/content';
import { getAllHSKWords, getHSKLevelCounts, findHSKWord, searchHSKWords } from '@/data/hsk-loader';
import { getWordLists, createWordList, deleteWordList, addToWordList, removeFromWordList, getWordListById } from '@/services/wordlist-service';
import { getCardRetrievability } from '@/core/fsrs';
import { masteryStarsHTML } from '@/ui/mastery-stars';
import { showToast } from '@/ui/toast';
import { escapeHTML } from '@/core/utils';
import { todayStr } from '@/core/date-utils';
import { openStudySession } from '@/views/learn';
import { setScopedReview } from '@/views/review/review-hub';
import type { MyWordsFilter, MyWordsTab, HSKLevelFilter, SRSEntry, HSKWord } from '@/types';

declare const lucide: { createIcons: () => void };

// ==================== STATE ====================

let currentTab: MyWordsTab = 'browse';
let myWordsSortKey = 'char';
let myWordsSortAsc = true;
let myWordsFilter: MyWordsFilter = 'all';
let myWordsShowHanzi = true;
let myWordsShowPinyin = true;
let myWordsShowEnglish = true;
let myWordsSelected = new Set<string>();

// Browse tab state
let browseHSKLevel: HSKLevelFilter = 1;
let browseSearch = '';
let browseSelected = new Set<string>();
let browsePage = 0;
const BROWSE_PAGE_SIZE = 60;

// Lists tab state
let activeListId: string | null = null;

// ==================== TAB SWITCHING ====================

export function setMyWordsTab(tab: MyWordsTab): void {
  currentTab = tab;
  renderMyWords();
}

// ==================== COLLECTION TAB ====================

export function setMyWordsFilter(filter: MyWordsFilter): void {
  myWordsFilter = filter;
  myWordsSelected.clear();
  renderMyWords();
}

export function toggleMyWordsLayer(layer: string): void {
  if (layer === 'hanzi') myWordsShowHanzi = !myWordsShowHanzi;
  else if (layer === 'pinyin') myWordsShowPinyin = !myWordsShowPinyin;
  else if (layer === 'english') myWordsShowEnglish = !myWordsShowEnglish;
  if (!myWordsShowHanzi && !myWordsShowPinyin && !myWordsShowEnglish) {
    myWordsShowHanzi = true;
  }
  renderMyWords();
}

export function sortMyWords(key: string): void {
  if (myWordsSortKey === key) myWordsSortAsc = !myWordsSortAsc;
  else { myWordsSortKey = key; myWordsSortAsc = true; }
  renderMyWords();
}

export function toggleWordSelect(key: string, ev?: Event): void {
  if (ev) ev.stopPropagation();
  if (myWordsSelected.has(key)) myWordsSelected.delete(key);
  else myWordsSelected.add(key);
  renderMyWords();
}

export function selectAllWords(wordKeys: string[]): void {
  if (myWordsSelected.size === wordKeys.length) {
    myWordsSelected.clear();
  } else {
    myWordsSelected = new Set(wordKeys);
  }
  renderMyWords();
}

export function removeSelectedWords(): void {
  if (myWordsSelected.size === 0) return;
  if (!confirm(`Remove ${myWordsSelected.size} word${myWordsSelected.size > 1 ? 's' : ''} from your collection?`)) return;
  const srs = getSRSData();
  let custom = getCustomCards();
  for (const key of myWordsSelected) {
    delete srs[key];
    if (key.startsWith('custom:')) {
      const charToRemove = key.split(':').slice(1).join(':');
      custom = custom.filter(c => c.char !== charToRemove);
    }
  }
  saveSRSData(srs);
  saveCustomCards(custom);
  showToast(`${myWordsSelected.size} word${myWordsSelected.size > 1 ? 's' : ''} removed`);
  myWordsSelected.clear();
  renderMyWords();
}

export function reviewSelectedWords(): void {
  if (myWordsSelected.size === 0) { showToast('Select some words first!'); return; }
  const srs = getSRSData();
  const entries: SRSEntry[] = [];
  for (const key of myWordsSelected) {
    if (srs[key]) entries.push(srs[key]);
  }
  if (entries.length === 0) { showToast('No valid cards found!'); return; }
  setScopedReview(entries, `${entries.length} selected word${entries.length > 1 ? 's' : ''}`);
  (window as any).switchTab('review');
}

// ==================== BROWSE TAB ====================

export function setBrowseHSKLevel(level: number): void {
  browseHSKLevel = level as HSKLevelFilter;
  browsePage = 0;
  browseSelected.clear();
  renderMyWords();
}

let _browseSearchTimer: ReturnType<typeof setTimeout> | null = null;

export function setBrowseSearch(query: string): void {
  browseSearch = query.toLowerCase();
  browsePage = 0;
  if (_browseSearchTimer) clearTimeout(_browseSearchTimer);
  _browseSearchTimer = setTimeout(() => renderMyWords(), 150);
}

export function setBrowsePage(page: number): void {
  browsePage = page;
  renderMyWords();
}

export function toggleBrowseSelect(wordId: string, ev?: Event): void {
  if (ev) ev.stopPropagation();
  if (browseSelected.has(wordId)) browseSelected.delete(wordId);
  else browseSelected.add(wordId);
  renderMyWords();
}

export function selectAllBrowse(wordIds: string[]): void {
  if (browseSelected.size === wordIds.length) {
    browseSelected.clear();
  } else {
    browseSelected = new Set(wordIds);
  }
  renderMyWords();
}

export function addBrowseSelectionToSRS(): void {
  if (browseSelected.size === 0) { showToast('Select some words first!'); return; }
  const srs = getSRSData();
  let added = 0;
  for (const wordId of browseSelected) {
    if (!srs[wordId]) {
      srs[wordId] = getDefaultSRSEntry(wordId);
      added++;
    }
  }
  saveSRSData(srs);
  logActivity(`Added ${added} HSK words to collection`);
  showToast(`${added} word${added !== 1 ? 's' : ''} added to collection`);
  browseSelected.clear();
  renderMyWords();
}

export function addBrowseSelectionToList(): void {
  if (browseSelected.size === 0) { showToast('Select some words first!'); return; }
  const lists = getWordLists();
  if (lists.length === 0) {
    const name = prompt('Create a new list. Enter a name:');
    if (!name) return;
    ensureInSRS([...browseSelected]);
    createWordList(name, [...browseSelected]);
    showToast(`Created list "${name}" with ${browseSelected.size} words`);
    browseSelected.clear();
    renderMyWords();
    return;
  }
  showListPicker([...browseSelected]);
}

function ensureInSRS(cardKeys: string[]): void {
  const srs = getSRSData();
  let changed = false;
  for (const key of cardKeys) {
    if (!srs[key]) {
      srs[key] = getDefaultSRSEntry(key);
      changed = true;
    }
  }
  if (changed) saveSRSData(srs);
}

function showListPicker(cardKeys: string[]): void {
  const lists = getWordLists();
  const overlay = document.createElement('div');
  overlay.id = 'list-picker-overlay';
  overlay.className = 'fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4';
  overlay.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full">
      <h3 class="text-lg font-extrabold text-slate-900 mb-4">Add ${cardKeys.length} words to list</h3>
      <div class="space-y-2 max-h-60 overflow-y-auto mb-4">
        ${lists.map(l => `
          <button onclick="pickListForWords('${l.id}')" class="w-full text-left px-4 py-3 rounded-xl border-2 border-slate-200 hover:border-neuro-400 hover:bg-neuro-50 transition-all">
            <span class="font-bold text-slate-900">${escapeHTML(l.name)}</span>
            <span class="text-xs text-slate-400 ml-2">${l.cardKeys.length} words</span>
          </button>
        `).join('')}
      </div>
      <div class="flex gap-2">
        <button onclick="pickListNew()" class="flex-1 px-4 py-2.5 bg-neuro-600 text-white rounded-xl font-bold text-sm hover:bg-neuro-700 transition-colors">+ New List</button>
        <button onclick="closeListPicker()" class="flex-1 px-4 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-bold text-sm hover:bg-slate-200 transition-colors">Cancel</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
  (window as any).__listPickerKeys = cardKeys;
}

export function pickListForWords(listId: string): void {
  const keys: string[] = (window as any).__listPickerKeys || [];
  ensureInSRS(keys);
  addToWordList(listId, keys);
  const list = getWordListById(listId);
  showToast(`Added ${keys.length} words to "${list?.name || 'list'}"`);
  browseSelected.clear();
  myWordsSelected.clear();
  closeListPicker();
  renderMyWords();
}

export function pickListNew(): void {
  const keys: string[] = (window as any).__listPickerKeys || [];
  const name = prompt('Enter list name:');
  if (!name) return;
  ensureInSRS(keys);
  createWordList(name, keys);
  showToast(`Created list "${name}" with ${keys.length} words`);
  browseSelected.clear();
  myWordsSelected.clear();
  closeListPicker();
  renderMyWords();
}

export function closeListPicker(): void {
  const overlay = document.getElementById('list-picker-overlay');
  if (overlay) overlay.remove();
  delete (window as any).__listPickerKeys;
}

// ==================== BULK ADD ====================

interface BulkResult {
  input: string;
  words: HSKWord[];
}

let bulkResults: BulkResult[] = [];
let bulkSelectedIds = new Set<string>();

export function openBulkAdd(): void {
  bulkResults = [];
  bulkSelectedIds.clear();

  const overlay = document.createElement('div');
  overlay.id = 'bulk-add-overlay';
  overlay.className = 'fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4';
  overlay.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl p-6 max-w-lg w-full max-h-[90vh] flex flex-col">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <i data-lucide="file-text" class="w-5 h-5 text-neuro-600"></i> Bulk Add Words
        </h3>
        <button onclick="closeBulkAdd()" class="text-slate-400 hover:text-slate-600 transition-colors">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>
      <p class="text-sm text-slate-500 mb-3">Paste your vocab list — characters, pinyin, or English words separated by commas or new lines.</p>
      <textarea id="bulk-add-input" rows="4" placeholder="爱, hǎo, eat, shuǐ, big&#10;or one per line..."
                class="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-neuro-400 focus:outline-none text-base font-medium text-slate-900 placeholder-slate-400 resize-none chinese-font mb-3"></textarea>
      <button onclick="processBulkInput()" class="w-full px-4 py-2.5 bg-neuro-600 text-white rounded-xl font-bold text-sm hover:bg-neuro-700 transition-colors mb-3">
        <i data-lucide="search" class="w-4 h-4 inline-block mr-1 -mt-0.5"></i> Find Words
      </button>
      <div id="bulk-results-container" class="flex-1 overflow-y-auto"></div>
    </div>
  `;
  document.body.appendChild(overlay);
  lucide.createIcons();

  // Auto-focus the textarea
  setTimeout(() => {
    const ta = document.getElementById('bulk-add-input') as HTMLTextAreaElement | null;
    if (ta) ta.focus();
  }, 50);
}

export function closeBulkAdd(): void {
  const overlay = document.getElementById('bulk-add-overlay');
  if (overlay) overlay.remove();
  bulkResults = [];
  bulkSelectedIds.clear();
}

export function processBulkInput(): void {
  const ta = document.getElementById('bulk-add-input') as HTMLTextAreaElement | null;
  if (!ta) return;
  const raw = ta.value.trim();
  if (!raw) { showToast('Enter some characters first!'); return; }

  // Split on spaces, commas, newlines, tabs, or Chinese comma/pause marks
  const tokens = raw.split(/[\s,，、\t\n\r]+/).map(t => t.trim()).filter(Boolean);

  // Deduplicate while preserving order
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const t of tokens) {
    if (!seen.has(t)) { seen.add(t); unique.push(t); }
  }

  bulkResults = unique.map(input => ({
    input,
    words: searchHSKWords(input),
  }));

  // Auto-select all found words
  bulkSelectedIds.clear();
  for (const r of bulkResults) {
    for (const w of r.words) {
      bulkSelectedIds.add(w.id);
    }
  }

  renderBulkResults();
}

export function toggleBulkSelect(wordId: string): void {
  if (bulkSelectedIds.has(wordId)) bulkSelectedIds.delete(wordId);
  else bulkSelectedIds.add(wordId);
  renderBulkResults();
}

export function bulkSelectAll(): void {
  const foundIds = bulkResults.flatMap(r => r.words.map(w => w.id));
  if (foundIds.length > 0 && foundIds.every(id => bulkSelectedIds.has(id))) {
    bulkSelectedIds.clear();
  } else {
    bulkSelectedIds = new Set(foundIds);
  }
  renderBulkResults();
}

function renderBulkResults(): void {
  const container = document.getElementById('bulk-results-container');
  if (!container) return;

  // Flatten all found words, deduped
  const allFoundWords: { word: HSKWord; query: string }[] = [];
  const seenIds = new Set<string>();
  const notFound: BulkResult[] = [];

  for (const r of bulkResults) {
    if (r.words.length === 0) {
      notFound.push(r);
    } else {
      for (const w of r.words) {
        if (!seenIds.has(w.id)) {
          seenIds.add(w.id);
          allFoundWords.push({ word: w, query: r.input });
        }
      }
    }
  }

  const srs = getSRSData();
  const allSelected = allFoundWords.length > 0 && allFoundWords.every(f => bulkSelectedIds.has(f.word.id));

  container.innerHTML = `
    ${allFoundWords.length > 0 ? `
      <div class="flex items-center justify-between mb-2">
        <span class="text-xs font-bold text-green-600">${allFoundWords.length} word${allFoundWords.length !== 1 ? 's' : ''} found</span>
        <button onclick="bulkSelectAll()" class="text-[11px] font-bold text-neuro-600 hover:underline">
          ${allSelected ? 'Deselect All' : 'Select All'}
        </button>
      </div>
      <div class="space-y-1.5 mb-3 max-h-48 overflow-y-auto">
        ${allFoundWords.map(({ word: w, query }) => {
          const sel = bulkSelectedIds.has(w.id);
          const inSRS = !!srs[w.id];
          // Show which query matched this word if it wasn't the character itself
          const matchHint = query.toLowerCase() !== w.simplified ? `<span class="text-[9px] text-slate-400 italic ml-1">\u2190 "${escapeHTML(query)}"</span>` : '';
          return `
          <div class="flex items-center gap-3 px-3 py-2 rounded-lg border cursor-pointer transition-all
               ${sel ? 'border-neuro-400 bg-neuro-50' : 'border-slate-200 hover:border-slate-300'}"
               onclick="toggleBulkSelect('${w.id.replace(/'/g, "\\'")}')">
            <i data-lucide="${sel ? 'check-square' : 'square'}" class="w-4 h-4 ${sel ? 'text-neuro-600' : 'text-slate-300'} flex-shrink-0"></i>
            <span class="chinese-font text-lg font-bold text-slate-900 w-8 text-center">${escapeHTML(w.simplified)}</span>
            <span class="text-sm font-semibold tc-${w.tone} w-16">${escapeHTML(w.pinyin)}</span>
            <span class="text-sm text-slate-600 flex-1 truncate">${escapeHTML(w.meaning)}${matchHint}</span>
            <span class="text-[10px] text-slate-300">HSK ${w.hskLevel}</span>
            ${inSRS ? '<span class="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" title="In collection"></span>' : ''}
          </div>`;
        }).join('')}
      </div>
      <div class="flex gap-2 mb-3">
        <button onclick="bulkAddToCollection()" class="flex-1 px-3 py-2 rounded-xl text-xs font-bold border border-green-200 text-green-600 hover:bg-green-50 hover:border-green-300 transition-all flex items-center justify-center gap-1.5" ${bulkSelectedIds.size === 0 ? 'disabled' : ''}>
          <i data-lucide="plus-circle" class="w-3.5 h-3.5"></i> Add ${bulkSelectedIds.size} to Collection
        </button>
        <button onclick="bulkAddToList()" class="flex-1 px-3 py-2 rounded-xl text-xs font-bold border border-neuro-200 text-neuro-600 hover:bg-neuro-50 hover:border-neuro-300 transition-all flex items-center justify-center gap-1.5" ${bulkSelectedIds.size === 0 ? 'disabled' : ''}>
          <i data-lucide="list-plus" class="w-3.5 h-3.5"></i> Add ${bulkSelectedIds.size} to List
        </button>
      </div>
    ` : ''}
    ${notFound.length > 0 ? `
      <div class="mb-2">
        <span class="text-xs font-bold text-red-500">${notFound.length} not found in HSK</span>
      </div>
      <div class="flex flex-wrap gap-1.5">
        ${notFound.map(r => `
          <span class="px-2.5 py-1 rounded-lg bg-red-50 border border-red-200 text-sm text-red-600">${escapeHTML(r.input)}</span>
        `).join('')}
      </div>
    ` : ''}
    ${bulkResults.length === 0 ? '<p class="text-sm text-slate-400 text-center py-4">Results will appear here</p>' : ''}
  `;
  lucide.createIcons();
}

export function bulkAddToCollection(): void {
  if (bulkSelectedIds.size === 0) { showToast('Select some words first!'); return; }
  const keys = [...bulkSelectedIds];
  ensureInSRS(keys);
  logActivity(`Bulk-added ${keys.length} HSK words to collection`);
  showToast(`${keys.length} word${keys.length !== 1 ? 's' : ''} added to collection`);
  closeBulkAdd();
  renderMyWords();
}

export function bulkAddToList(): void {
  if (bulkSelectedIds.size === 0) { showToast('Select some words first!'); return; }
  const keys = [...bulkSelectedIds];
  // Close bulk modal first, then open list picker
  const overlay = document.getElementById('bulk-add-overlay');
  if (overlay) overlay.remove();
  showListPicker(keys);
}

// ==================== LISTS TAB ====================

export function createNewWordList(): void {
  const name = prompt('Enter list name:');
  if (!name) return;
  createWordList(name);
  showToast(`List "${name}" created`);
  renderMyWords();
}

export function deleteList(listId: string): void {
  const list = getWordListById(listId);
  if (!list) return;
  if (!confirm(`Delete list "${list.name}"?`)) return;
  deleteWordList(listId);
  if (activeListId === listId) activeListId = null;
  showToast(`List "${list.name}" deleted`);
  renderMyWords();
}

export function openList(listId: string): void {
  activeListId = listId;
  renderMyWords();
}

export function closeListDetail(): void {
  activeListId = null;
  renderMyWords();
}

export function removeFromList(listId: string, cardKey: string): void {
  removeFromWordList(listId, [cardKey]);
  renderMyWords();
}

export function reviewList(listId: string): void {
  const list = getWordListById(listId);
  if (!list || list.cardKeys.length === 0) { showToast('List is empty!'); return; }
  ensureInSRS(list.cardKeys);
  const srs = getSRSData();
  const entries: SRSEntry[] = [];
  for (const key of list.cardKeys) {
    if (srs[key]) entries.push(srs[key]);
  }
  if (entries.length === 0) { showToast('No valid cards!'); return; }
  setScopedReview(entries, list.name);
  (window as any).switchTab('review');
}

export function studyList(listId: string): void {
  const list = getWordListById(listId);
  if (!list || list.cardKeys.length === 0) { showToast('List is empty!'); return; }
  openStudySession(`📚 ${list.name}`, list.cardKeys);
}

// ==================== RENDER ENTRY POINT ====================

function getCardDisplayText(w: { char: string; pinyin: string; tone: number; meaning: string }): string {
  const parts: string[] = [];
  if (myWordsShowHanzi) parts.push(`<span class="chinese-font text-3xl font-black text-slate-900 leading-tight">${escapeHTML(w.char)}</span>`);
  if (myWordsShowPinyin) parts.push(`<span class="text-base font-semibold tc-${w.tone || 5} leading-tight">${escapeHTML(w.pinyin || '\u2014')}</span>`);
  if (myWordsShowEnglish) parts.push(`<span class="text-sm font-semibold text-slate-700 leading-tight truncate max-w-[120px]">${escapeHTML(w.meaning || '\u2014')}</span>`);
  return `<div class="flex flex-col items-center gap-0.5">${parts.join('')}</div>`;
}

interface WordEntry {
  key: string;
  char: string;
  pinyin: string;
  meaning: string;
  emoji: string;
  tone: number;
  source: string;
  totalReviews: number;
  correctCount: number;
  mastery: ReturnType<typeof getMasteryInfo>;
  isDue: boolean;
  lastReview: string | null;
  interval: number;
  dueDate: string;
  selfRef: string;
  stability: number;
  retrievability: number;
  fsrsState: string;
}

export function renderMyWords(): void {
  const container = document.getElementById('my-words-content');
  if (!container) return;

  const tabBar = `
    <div class="flex gap-1 mb-6 bg-slate-100 rounded-xl p-1">
      <button onclick="setMyWordsTab('browse')" class="flex-1 px-4 py-2.5 rounded-lg text-sm font-bold transition-all ${currentTab === 'browse' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}">
        <i data-lucide="search" class="w-4 h-4 inline-block mr-1 -mt-0.5"></i> Browse HSK
      </button>
      <button onclick="setMyWordsTab('collection')" class="flex-1 px-4 py-2.5 rounded-lg text-sm font-bold transition-all ${currentTab === 'collection' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}">
        <i data-lucide="book-marked" class="w-4 h-4 inline-block mr-1 -mt-0.5"></i> My Collection
      </button>
      <button onclick="setMyWordsTab('lists')" class="flex-1 px-4 py-2.5 rounded-lg text-sm font-bold transition-all ${currentTab === 'lists' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}">
        <i data-lucide="list" class="w-4 h-4 inline-block mr-1 -mt-0.5"></i> My Lists
      </button>
    </div>
  `;

  if (currentTab === 'browse') {
    container.innerHTML = tabBar + renderBrowseTab();
  } else if (currentTab === 'collection') {
    container.innerHTML = tabBar + renderCollectionTab();
  } else {
    container.innerHTML = tabBar + renderListsTab();
  }

  lucide.createIcons();

  // Restore search input focus after re-render
  if (currentTab === 'browse') {
    const searchInput = document.getElementById('browse-search-input') as HTMLInputElement | null;
    if (searchInput && document.activeElement?.tagName !== 'INPUT') {
      // Only auto-focus if user was likely typing (browseSearch is non-empty)
    }
    if (searchInput && browseSearch) {
      searchInput.focus();
      searchInput.setSelectionRange(searchInput.value.length, searchInput.value.length);
    }
  }
}

// ==================== BROWSE TAB RENDER ====================

function renderBrowseTab(): string {
  const allWords = getAllHSKWords();
  const levelCounts = getHSKLevelCounts();
  const srs = getSRSData();

  let filtered = browseHSKLevel === 0 ? allWords : allWords.filter(w => w.hskLevel === browseHSKLevel);

  if (browseSearch) {
    filtered = filtered.filter(w =>
      w.simplified.includes(browseSearch) ||
      w.pinyin.toLowerCase().includes(browseSearch) ||
      w.pinyinNumbered.toLowerCase().includes(browseSearch) ||
      w.meaning.toLowerCase().includes(browseSearch) ||
      w.meanings.some(m => m.toLowerCase().includes(browseSearch))
    );
  }

  const totalFiltered = filtered.length;
  const totalPages = Math.ceil(totalFiltered / BROWSE_PAGE_SIZE);
  if (browsePage >= totalPages) browsePage = Math.max(0, totalPages - 1);
  const pageWords = filtered.slice(browsePage * BROWSE_PAGE_SIZE, (browsePage + 1) * BROWSE_PAGE_SIZE);
  const pageWordIds = pageWords.map(w => w.id);
  const allPageSelected = pageWordIds.length > 0 && pageWordIds.every(id => browseSelected.has(id));

  return `
    <!-- HSK Level Chips -->
    <div class="flex items-center gap-2 mb-4 flex-wrap">
      <button onclick="setBrowseHSKLevel(0)" class="px-3.5 py-1.5 rounded-full text-xs font-bold border-2 transition-all ${browseHSKLevel === 0 ? 'border-neuro-500 bg-neuro-50 text-neuro-700' : 'border-slate-200 text-slate-500 hover:border-slate-300'}">All <span class="opacity-60">${allWords.length}</span></button>
      ${[1,2,3,4,5,6,7].map(l => `
        <button onclick="setBrowseHSKLevel(${l})" class="px-3.5 py-1.5 rounded-full text-xs font-bold border-2 transition-all ${browseHSKLevel === l ? 'border-neuro-500 bg-neuro-50 text-neuro-700' : 'border-slate-200 text-slate-500 hover:border-slate-300'}">HSK ${l} <span class="opacity-60">${levelCounts[l] || 0}</span></button>
      `).join('')}
    </div>

    <!-- Search -->
    <div class="mb-4 flex gap-2">
      <input type="text" id="browse-search-input" placeholder="Search by character, pinyin, or meaning..." value="${escapeHTML(browseSearch)}"
             oninput="setBrowseSearch(this.value)"
             class="flex-1 px-4 py-2.5 rounded-xl border-2 border-slate-200 focus:border-neuro-400 focus:outline-none text-sm font-medium text-slate-900 placeholder-slate-400" />
      <button onclick="openBulkAdd()" class="px-4 py-2.5 rounded-xl border-2 border-neuro-200 text-neuro-600 hover:bg-neuro-50 hover:border-neuro-300 transition-all text-sm font-bold flex items-center gap-1.5 whitespace-nowrap">
        <i data-lucide="file-text" class="w-4 h-4"></i> Bulk Add
      </button>
    </div>

    <!-- Selection toolbar -->
    <div class="flex items-center justify-between mb-4 flex-wrap gap-2">
      <div class="flex items-center gap-2">
        <button onclick="selectAllBrowse([${pageWordIds.map(id => "'" + id.replace(/'/g, "\\'") + "'").join(',')}])" class="px-3 py-1.5 rounded-lg text-[11px] font-bold border border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-700 transition-all flex items-center gap-1.5">
          <i data-lucide="${allPageSelected ? 'check-square' : 'square'}" class="w-3.5 h-3.5"></i> ${allPageSelected ? 'Deselect' : 'Select'} Page
        </button>
        <span class="text-xs text-slate-400">${totalFiltered} words${browseSearch ? ' matching' : ''}</span>
      </div>
      <div class="flex items-center gap-2">
        ${browseSelected.size > 0 ? `
          <span class="text-[11px] font-semibold text-neuro-600">${browseSelected.size} selected</span>
          <button onclick="addBrowseSelectionToSRS()" class="px-3 py-1.5 rounded-lg text-[11px] font-bold border border-green-200 text-green-600 hover:bg-green-50 hover:border-green-300 transition-all flex items-center gap-1.5">
            <i data-lucide="plus-circle" class="w-3.5 h-3.5"></i> Add to Collection
          </button>
          <button onclick="addBrowseSelectionToList()" class="px-3 py-1.5 rounded-lg text-[11px] font-bold border border-neuro-200 text-neuro-600 hover:bg-neuro-50 hover:border-neuro-300 transition-all flex items-center gap-1.5">
            <i data-lucide="list-plus" class="w-3.5 h-3.5"></i> Add to List
          </button>
        ` : ''}
      </div>
    </div>

    <!-- Word grid -->
    <div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2.5">
      ${pageWords.map(w => {
        const inSRS = !!srs[w.id];
        const sel = browseSelected.has(w.id);
        const shortMeaning = w.meaning.length > 25 ? w.meaning.substring(0, 22) + '...' : w.meaning;
        return `
        <div class="relative border-2 rounded-xl p-2.5 flex flex-col items-center justify-center text-center cursor-pointer transition-all hover:shadow-md
             ${sel ? 'border-neuro-400 bg-neuro-50 shadow-sm' : inSRS ? 'border-green-200 bg-green-50/50' : 'border-slate-200 bg-white hover:border-slate-300'}"
             onclick="toggleBrowseSelect('${w.id.replace(/'/g, "\\'")}', event)">
          ${inSRS ? '<span class="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-green-500" title="In collection"></span>' : ''}
          ${sel ? '<span class="absolute top-1.5 left-1.5"><i data-lucide="check-circle-2" class="w-3.5 h-3.5 text-neuro-600"></i></span>' : ''}
          <span class="chinese-font text-2xl font-black text-slate-900 leading-tight mb-0.5">${escapeHTML(w.simplified)}</span>
          <span class="text-xs font-semibold tc-${w.tone} leading-tight">${escapeHTML(w.pinyin)}</span>
          <span class="text-[10px] text-slate-500 leading-tight truncate w-full mt-0.5">${escapeHTML(shortMeaning)}</span>
          <span class="text-[9px] text-slate-300 mt-0.5">HSK ${w.hskLevel}</span>
        </div>`;
      }).join('')}
    </div>

    <!-- Pagination -->
    ${totalPages > 1 ? `
    <div class="flex items-center justify-center gap-2 mt-5">
      <button onclick="setBrowsePage(${browsePage - 1})" ${browsePage === 0 ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 text-slate-500 hover:border-slate-300 disabled:opacity-30 disabled:cursor-not-allowed transition-all">\u2190 Prev</button>
      <span class="text-xs text-slate-400 font-medium">Page ${browsePage + 1} of ${totalPages}</span>
      <button onclick="setBrowsePage(${browsePage + 1})" ${browsePage >= totalPages - 1 ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 text-slate-500 hover:border-slate-300 disabled:opacity-30 disabled:cursor-not-allowed transition-all">Next \u2192</button>
    </div>
    ` : ''}
  `;
}

// ==================== COLLECTION TAB RENDER ====================

function renderCollectionTab(): string {
  const srs = getSRSData();
  const entries = Object.values(srs);
  const today = todayStr();
  const selfRefs = getSelfRefs();

  let words: WordEntry[] = entries.map(entry => {
    const card = findCardByKey(entry.cardKey);
    const mastery = getMasteryInfo(entry);
    return {
      key: entry.cardKey,
      char: card ? card.char : entry.cardKey.split(':').slice(1).join(':'),
      pinyin: card ? card.pinyin : '\u2014',
      meaning: card ? card.meaning : '\u2014',
      emoji: card ? (card.emoji || '\uD83D\uDCDD') : '\uD83D\uDCDD',
      tone: card ? (card.tone || 5) : 5,
      source: entry.cardKey.startsWith('custom:') ? 'Lookup' : entry.cardKey.startsWith('hsk') ? `HSK ${entry.cardKey.match(/hsk(\d)/)?.[1] || ''}` : (entry.cardKey.split(':')[0] || '\u2014'),
      totalReviews: entry.totalReviews || 0,
      correctCount: entry.correctCount || 0,
      mastery,
      isDue: entry.dueDate <= today,
      lastReview: entry.lastReview,
      interval: entry.interval || 0,
      dueDate: entry.dueDate,
      selfRef: selfRefs[entry.cardKey] || '',
      stability: entry.stability || 0,
      retrievability: getCardRetrievability(entry),
      fsrsState: entry.state || 'new',
    };
  });

  // Filter
  if (myWordsFilter === 'mastered') words = words.filter(w => w.mastery.level === 'mastered');
  else if (myWordsFilter === 'learning') words = words.filter(w => w.mastery.level === 'learning' || w.mastery.level === 'familiar');
  else if (myWordsFilter === 'new') words = words.filter(w => w.mastery.level === 'new');
  else if (myWordsFilter === 'due') words = words.filter(w => w.isDue);

  // Sort
  const dir = myWordsSortAsc ? 1 : -1;
  words.sort((a, b) => {
    let va: any = (a as any)[myWordsSortKey];
    let vb: any = (b as any)[myWordsSortKey];
    if (myWordsSortKey === 'mastery') { va = a.mastery.stars; vb = b.mastery.stars; }
    if (typeof va === 'string') return va.localeCompare(vb) * dir;
    return ((va || 0) - (vb || 0)) * dir;
  });

  // Stats
  const allEntries = Object.values(srs);
  const totalWords = allEntries.length;
  const masteredCount = allEntries.filter(e => getMasteryInfo(e).level === 'mastered').length;
  const learningCount = allEntries.filter(e => { const l = getMasteryInfo(e).level; return l === 'learning' || l === 'familiar'; }).length;
  const newCount = allEntries.filter(e => getMasteryInfo(e).level === 'new').length;
  const dueCount = allEntries.filter(e => e.dueDate <= today).length;

  const wordKeys = words.map(w => w.key);
  const allSelected = wordKeys.length > 0 && wordKeys.every(k => myWordsSelected.has(k));
  const someSelected = myWordsSelected.size > 0;

  if (totalWords === 0) {
    return `
      <div class="text-center py-16">
        <div class="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4"><i data-lucide="book-open" class="w-8 h-8 text-slate-400"></i></div>
        <h3 class="text-lg font-bold text-slate-900 mb-2">No words in collection yet</h3>
        <p class="text-sm text-slate-500 mb-4">Browse HSK words or use Quick Lookup to add words.</p>
        <button onclick="setMyWordsTab('browse')" class="px-6 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-colors text-sm">Browse HSK Words</button>
      </div>`;
  }

  return `
    <!-- Filter chips -->
    <div class="flex items-center gap-2 mb-4 flex-wrap">
      <button onclick="setMyWordsFilter('all')" class="px-3.5 py-1.5 rounded-full text-xs font-bold border-2 transition-all ${myWordsFilter === 'all' ? 'border-neuro-500 bg-neuro-50 text-neuro-700' : 'border-slate-200 text-slate-500 hover:border-slate-300'}">All <span class="opacity-60">${totalWords}</span></button>
      <button onclick="setMyWordsFilter('mastered')" class="px-3.5 py-1.5 rounded-full text-xs font-bold border-2 transition-all ${myWordsFilter === 'mastered' ? 'border-green-500 bg-green-50 text-green-700' : 'border-slate-200 text-slate-500 hover:border-slate-300'}">Mastered <span class="opacity-60">${masteredCount}</span></button>
      <button onclick="setMyWordsFilter('learning')" class="px-3.5 py-1.5 rounded-full text-xs font-bold border-2 transition-all ${myWordsFilter === 'learning' ? 'border-amber-500 bg-amber-50 text-amber-700' : 'border-slate-200 text-slate-500 hover:border-slate-300'}">Learning <span class="opacity-60">${learningCount}</span></button>
      <button onclick="setMyWordsFilter('new')" class="px-3.5 py-1.5 rounded-full text-xs font-bold border-2 transition-all ${myWordsFilter === 'new' ? 'border-slate-400 bg-slate-100 text-slate-700' : 'border-slate-200 text-slate-500 hover:border-slate-300'}">New <span class="opacity-60">${newCount}</span></button>
      <button onclick="setMyWordsFilter('due')" class="px-3.5 py-1.5 rounded-full text-xs font-bold border-2 transition-all ${myWordsFilter === 'due' ? 'border-red-500 bg-red-50 text-red-700' : 'border-slate-200 text-slate-500 hover:border-slate-300'}">Due <span class="opacity-60">${dueCount}</span></button>
    </div>

    <!-- Toolbar -->
    <div class="flex items-center justify-between mb-4 flex-wrap gap-2">
      <div class="flex items-center gap-3">
        <div class="flex bg-slate-100 rounded-lg p-0.5 gap-0.5">
          <button onclick="toggleMyWordsLayer('hanzi')" class="px-3 py-1.5 rounded-md text-[11px] font-bold transition-all ${myWordsShowHanzi ? 'bg-white shadow-sm text-slate-900' : 'text-slate-400 hover:text-slate-600'}">\u6F22\u5B57</button>
          <button onclick="toggleMyWordsLayer('pinyin')" class="px-3 py-1.5 rounded-md text-[11px] font-bold transition-all ${myWordsShowPinyin ? 'bg-white shadow-sm text-slate-900' : 'text-slate-400 hover:text-slate-600'}">Pinyin</button>
          <button onclick="toggleMyWordsLayer('english')" class="px-3 py-1.5 rounded-md text-[11px] font-bold transition-all ${myWordsShowEnglish ? 'bg-white shadow-sm text-slate-900' : 'text-slate-400 hover:text-slate-600'}">English</button>
        </div>
        <div class="flex bg-slate-100 rounded-lg p-0.5 gap-0.5">
          <button onclick="sortMyWords('char')" class="px-2.5 py-1.5 rounded-md text-[11px] font-bold transition-all ${myWordsSortKey === 'char' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}">A-Z ${myWordsSortKey === 'char' ? (myWordsSortAsc ? '\u2191' : '\u2193') : ''}</button>
          <button onclick="sortMyWords('mastery')" class="px-2.5 py-1.5 rounded-md text-[11px] font-bold transition-all ${myWordsSortKey === 'mastery' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}">Stars ${myWordsSortKey === 'mastery' ? (myWordsSortAsc ? '\u2191' : '\u2193') : ''}</button>
          <button onclick="sortMyWords('totalReviews')" class="px-2.5 py-1.5 rounded-md text-[11px] font-bold transition-all ${myWordsSortKey === 'totalReviews' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}">Reviews ${myWordsSortKey === 'totalReviews' ? (myWordsSortAsc ? '\u2191' : '\u2193') : ''}</button>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <button onclick="selectAllWords([${wordKeys.map(k => "'" + k.replace(/'/g, "\\'") + "'").join(',')}])" class="px-3 py-1.5 rounded-lg text-[11px] font-bold border border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-700 transition-all flex items-center gap-1.5">
          <i data-lucide="${allSelected ? 'check-square' : 'square'}" class="w-3.5 h-3.5"></i> ${allSelected ? 'Deselect' : 'Select'} All
        </button>
        ${someSelected ? `
          <span class="text-[11px] font-semibold text-neuro-600">${myWordsSelected.size} selected</span>
          <button onclick="reviewSelectedWords()" class="px-3 py-1.5 rounded-lg text-[11px] font-bold border border-neuro-200 text-neuro-600 hover:bg-neuro-50 hover:border-neuro-300 transition-all flex items-center gap-1.5">
            <i data-lucide="pen-tool" class="w-3.5 h-3.5"></i> Review
          </button>
          <button onclick="addCollectionSelectionToList()" class="px-3 py-1.5 rounded-lg text-[11px] font-bold border border-teal-200 text-teal-600 hover:bg-teal-50 hover:border-teal-300 transition-all flex items-center gap-1.5">
            <i data-lucide="list-plus" class="w-3.5 h-3.5"></i> To List
          </button>
          <button onclick="removeSelectedWords()" class="px-3 py-1.5 rounded-lg text-[11px] font-bold border border-red-200 text-red-500 hover:bg-red-50 hover:border-red-300 transition-all flex items-center gap-1.5">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Delete
          </button>
        ` : ''}
      </div>
    </div>

    <!-- Card grid -->
    <div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
      ${words.map(w => {
        const sel = myWordsSelected.has(w.key);
        const dueDot = w.isDue ? '<span class="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-red-500 shadow-sm shadow-red-200"></span>' : '';
        const borderColor = w.mastery.level === 'mastered' ? 'border-green-200 bg-gradient-to-br from-green-50 to-emerald-50'
          : w.mastery.level === 'familiar' ? 'border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50'
          : w.mastery.level === 'learning' ? 'border-amber-200 bg-gradient-to-br from-amber-50 to-yellow-50'
          : 'border-slate-200 bg-gradient-to-br from-slate-50 to-white';
        const rPct = Math.round(w.retrievability * 100);
        const rColor = rPct >= 80 ? 'bg-green-400' : rPct >= 50 ? 'bg-amber-400' : 'bg-red-400';
        return `
        <div class="word-card border-2 ${borderColor} ${sel ? 'selected' : ''} p-3 flex flex-col items-center justify-center text-center group"
             onclick="toggleWordSelect('${w.key.replace(/'/g, "\\'")}', event)">
          ${dueDot}
          ${sel ? '<span class="absolute top-2 left-2"><i data-lucide="check-circle-2" class="w-4 h-4 text-neuro-600"></i></span>' : ''}
          <div class="card-tooltip bg-white rounded-xl shadow-xl border border-slate-200 p-3 text-left">
            <div class="flex items-center gap-2 mb-1.5">
              <span class="chinese-font text-lg font-bold">${escapeHTML(w.char)}</span>
              <span class="text-sm tc-${w.tone}">${escapeHTML(w.pinyin)}</span>
            </div>
            <p class="text-xs font-medium text-slate-700 mb-1.5">${escapeHTML(w.meaning)}</p>
            ${w.selfRef
              ? `<p class="text-xs text-slate-500 italic mb-1">\uD83D\uDD17 "${escapeHTML(w.selfRef)}"</p>`
              : '<p class="text-xs text-slate-400 italic mb-1">No memory link yet</p>'}
            <div class="grid grid-cols-3 gap-1 mb-1.5 text-center">
              <div class="bg-slate-50 rounded px-1 py-0.5"><p class="text-[9px] text-slate-400">S</p><p class="text-[10px] font-bold text-slate-600">${w.stability.toFixed(1)}d</p></div>
              <div class="bg-slate-50 rounded px-1 py-0.5"><p class="text-[9px] text-slate-400">R</p><p class="text-[10px] font-bold text-slate-600">${rPct}%</p></div>
              <div class="bg-slate-50 rounded px-1 py-0.5"><p class="text-[9px] text-slate-400">State</p><p class="text-[10px] font-bold text-slate-600">${w.fsrsState}</p></div>
            </div>
            <div class="w-full h-1 bg-slate-100 rounded-full overflow-hidden mb-1.5"><div class="h-full ${rColor} rounded-full" style="width:${rPct}%"></div></div>
            <div class="flex items-center justify-between pt-1.5 border-t border-slate-100">
              <span class="text-[10px] text-slate-400">${w.totalReviews} reviews \u00B7 ${w.mastery.accuracy}% acc</span>
              <span class="text-[10px] font-bold ${w.mastery.color} px-1.5 py-0.5 rounded">${w.mastery.label}</span>
            </div>
          </div>
          <div class="mb-2 min-h-[40px] flex items-center justify-center">
            ${getCardDisplayText(w)}
          </div>
          <div class="mb-1">
            ${masteryStarsHTML(w.mastery.stars)}
          </div>
          <p class="text-[10px] text-slate-400 leading-tight truncate w-full">${escapeHTML(w.source)}</p>
        </div>`;
      }).join('')}
    </div>

    <p class="text-xs text-slate-400 text-center mt-5">Showing ${words.length} of ${totalWords} words \u00B7 Hover a card for details</p>
  `;
}

// ==================== LISTS TAB RENDER ====================

function renderListsTab(): string {
  const lists = getWordLists();

  if (activeListId) {
    return renderListDetail(activeListId);
  }

  return `
    <div class="flex items-center justify-between mb-5">
      <p class="text-sm text-slate-500">${lists.length} list${lists.length !== 1 ? 's' : ''}</p>
      <button onclick="createNewWordList()" class="px-4 py-2 bg-neuro-600 text-white rounded-xl font-bold text-sm hover:bg-neuro-700 transition-colors flex items-center gap-2">
        <i data-lucide="plus" class="w-4 h-4"></i> New List
      </button>
    </div>

    ${lists.length === 0 ? `
      <div class="text-center py-16">
        <div class="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4"><i data-lucide="list" class="w-8 h-8 text-slate-400"></i></div>
        <h3 class="text-lg font-bold text-slate-900 mb-2">No lists yet</h3>
        <p class="text-sm text-slate-500 mb-4">Create lists to organize words for focused review sessions.</p>
        <button onclick="createNewWordList()" class="px-6 py-3 bg-neuro-600 text-white rounded-xl font-bold hover:bg-neuro-700 transition-colors text-sm">Create First List</button>
      </div>
    ` : `
      <div class="space-y-3">
        ${lists.map(list => `
          <div class="bg-white border-2 border-slate-200 rounded-xl p-4 hover:border-slate-300 transition-all">
            <div class="flex items-center justify-between">
              <div class="cursor-pointer flex-1" onclick="openList('${list.id}')">
                <h3 class="font-bold text-slate-900">${escapeHTML(list.name)}</h3>
                <p class="text-xs text-slate-400 mt-0.5">${list.cardKeys.length} word${list.cardKeys.length !== 1 ? 's' : ''} \u00B7 Created ${new Date(list.createdAt).toLocaleDateString()}</p>
              </div>
              <div class="flex items-center gap-2">
                <button onclick="studyList('${list.id}')" class="px-3 py-1.5 rounded-lg text-[11px] font-bold border border-green-200 text-green-600 hover:bg-green-50 transition-all flex items-center gap-1" ${list.cardKeys.length === 0 ? 'disabled' : ''}>
                  <i data-lucide="book-open" class="w-3 h-3"></i> Study
                </button>
                <button onclick="reviewList('${list.id}')" class="px-3 py-1.5 rounded-lg text-[11px] font-bold border border-neuro-200 text-neuro-600 hover:bg-neuro-50 transition-all flex items-center gap-1" ${list.cardKeys.length === 0 ? 'disabled' : ''}>
                  <i data-lucide="pen-tool" class="w-3 h-3"></i> Review
                </button>
                <button onclick="deleteList('${list.id}')" class="px-2 py-1.5 rounded-lg text-[11px] font-bold border border-red-200 text-red-500 hover:bg-red-50 transition-all">
                  <i data-lucide="trash-2" class="w-3 h-3"></i>
                </button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `}
  `;
}

function renderListDetail(listId: string): string {
  const list = getWordListById(listId);
  if (!list) return '<p>List not found</p>';

  return `
    <div class="mb-5">
      <button onclick="closeListDetail()" class="text-sm text-neuro-600 font-bold hover:underline flex items-center gap-1 mb-3">
        <i data-lucide="arrow-left" class="w-4 h-4"></i> Back to Lists
      </button>
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-xl font-extrabold text-slate-900">${escapeHTML(list.name)}</h3>
          <p class="text-sm text-slate-400">${list.cardKeys.length} word${list.cardKeys.length !== 1 ? 's' : ''}</p>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="studyList('${list.id}')" class="px-4 py-2 bg-green-600 text-white rounded-xl font-bold text-sm hover:bg-green-700 transition-colors" ${list.cardKeys.length === 0 ? 'disabled' : ''}>Study</button>
          <button onclick="reviewList('${list.id}')" class="px-4 py-2 bg-neuro-600 text-white rounded-xl font-bold text-sm hover:bg-neuro-700 transition-colors" ${list.cardKeys.length === 0 ? 'disabled' : ''}>Review All</button>
        </div>
      </div>
    </div>

    ${list.cardKeys.length === 0 ? `
      <div class="text-center py-12">
        <p class="text-sm text-slate-500">This list is empty. Browse HSK words to add some!</p>
        <button onclick="setMyWordsTab('browse')" class="mt-3 px-5 py-2.5 bg-neuro-600 text-white rounded-xl font-bold text-sm hover:bg-neuro-700 transition-colors">Browse HSK Words</button>
      </div>
    ` : `
      <div class="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
        ${list.cardKeys.map(key => {
          const card = findCardByKey(key);
          if (!card) return '';
          return `
          <div class="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-3 hover:border-slate-300 transition-all">
            <span class="chinese-font text-xl font-bold text-slate-900 w-12 text-center">${escapeHTML(card.char)}</span>
            <span class="text-sm font-semibold tc-${card.tone} w-20">${escapeHTML(card.pinyin)}</span>
            <span class="text-sm text-slate-600 flex-1 truncate">${escapeHTML(card.meaning)}</span>
            <span class="text-[10px] text-slate-300">${key.startsWith('hsk') ? 'HSK ' + (key.match(/hsk(\d)/)?.[1] || '') : key.split(':')[0]}</span>
            <button onclick="removeFromList('${list.id}', '${key.replace(/'/g, "\\'")}')" class="text-red-400 hover:text-red-600 transition-colors p-1">
              <i data-lucide="x" class="w-3.5 h-3.5"></i>
            </button>
          </div>`;
        }).join('')}
      </div>
    `}
  `;
}

// ==================== COLLECTION -> LIST ====================

export function addCollectionSelectionToList(): void {
  if (myWordsSelected.size === 0) { showToast('Select some words first!'); return; }
  showListPicker([...myWordsSelected]);
}

// ==================== EXPOSE FOR INLINE HANDLERS ====================

(window as any).setMyWordsTab = setMyWordsTab;
(window as any).setMyWordsFilter = setMyWordsFilter;
(window as any).toggleMyWordsLayer = toggleMyWordsLayer;
(window as any).sortMyWords = sortMyWords;
(window as any).toggleWordSelect = toggleWordSelect;
(window as any).selectAllWords = selectAllWords;
(window as any).removeSelectedWords = removeSelectedWords;
(window as any).reviewSelectedWords = reviewSelectedWords;
(window as any).setBrowseHSKLevel = setBrowseHSKLevel;
(window as any).setBrowseSearch = setBrowseSearch;
(window as any).setBrowsePage = setBrowsePage;
(window as any).toggleBrowseSelect = toggleBrowseSelect;
(window as any).selectAllBrowse = selectAllBrowse;
(window as any).addBrowseSelectionToSRS = addBrowseSelectionToSRS;
(window as any).addBrowseSelectionToList = addBrowseSelectionToList;
(window as any).pickListForWords = pickListForWords;
(window as any).pickListNew = pickListNew;
(window as any).closeListPicker = closeListPicker;
(window as any).createNewWordList = createNewWordList;
(window as any).deleteList = deleteList;
(window as any).openList = openList;
(window as any).closeListDetail = closeListDetail;
(window as any).removeFromList = removeFromList;
(window as any).reviewList = reviewList;
(window as any).studyList = studyList;
(window as any).addCollectionSelectionToList = addCollectionSelectionToList;
(window as any).openBulkAdd = openBulkAdd;
(window as any).closeBulkAdd = closeBulkAdd;
(window as any).processBulkInput = processBulkInput;
(window as any).toggleBulkSelect = toggleBulkSelect;
(window as any).bulkSelectAll = bulkSelectAll;
(window as any).bulkAddToCollection = bulkAddToCollection;
(window as any).bulkAddToList = bulkAddToList;
