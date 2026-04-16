// =====================================================================
// Image Service — auto-fetch + cache word images for visual encoding
//
// Uses the Pixabay free API (free key — get yours at pixabay.com/api/docs).
// The user sets their key once via a small settings prompt.
// Falls back gracefully to emoji if no key is set or fetch fails.
// All URLs are cached in localStorage to avoid redundant requests.
// =====================================================================

import { StorageKey } from '@/types';
import { load, save } from '@/core/storage';

/** Cached image map: cardKey → image URL (or empty string = no image found) */
type ImageCache = Record<string, string>;

const PIXABAY_URL = 'https://pixabay.com/api/';

// In-flight dedup: prevent concurrent fetches for same search term
const _inflight = new Map<string, Promise<string | null>>();

// ==================== API KEY ====================

export function getPixabayKey(): string {
  return load<string>(StorageKey.PIXABAY_KEY, '');
}

export function setPixabayKey(key: string): void {
  save(StorageKey.PIXABAY_KEY, key.trim());
}

export function hasPixabayKey(): boolean {
  return getPixabayKey().length > 0;
}

// ==================== CACHE ====================

function getCache(): ImageCache {
  return load<ImageCache>(StorageKey.IMAGE_CACHE, {});
}

function setCache(cache: ImageCache): void {
  save(StorageKey.IMAGE_CACHE, cache);
}

/** Get cached image URL for a card key. Returns undefined if not cached. */
export function getCachedImage(cardKey: string): string | undefined {
  const cache = getCache();
  const val = cache[cardKey];
  return val === undefined ? undefined : val || undefined; // empty string = "searched, nothing found"
}

/** Check whether we've attempted to find an image for this key (even if nothing was found) */
export function isImageSearched(cardKey: string): boolean {
  const cache = getCache();
  return cardKey in cache;
}

/** Store an image URL for a card key */
export function setCachedImage(cardKey: string, url: string): void {
  const cache = getCache();
  cache[cardKey] = url;
  setCache(cache);
}

/** Remove a cached image (e.g. to force re-fetch) */
export function clearCachedImage(cardKey: string): void {
  const cache = getCache();
  delete cache[cardKey];
  setCache(cache);
}

// ==================== FETCH ====================

/**
 * Search Pixabay for a thumbnail image matching the given query.
 * Returns the image URL or null if nothing suitable was found.
 */
async function searchPixabay(query: string): Promise<string | null> {
  const apiKey = getPixabayKey();
  if (!apiKey) return null;
  try {
    const params = new URLSearchParams({
      key: apiKey,
      q: query,
      image_type: 'photo',
      per_page: '5',
      safesearch: 'true',
      lang: 'en',
    });
    const res = await fetch(`${PIXABAY_URL}?${params}`);
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.hits || data.hits.length === 0) return null;
    // Prefer the first result's web-format image (640px) or preview (150px)
    const hit = data.hits[0];
    return hit.webformatURL || hit.previewURL || null;
  } catch (err) {
    console.warn('[ImageService] Pixabay search failed:', err);
    return null;
  }
}

/**
 * Build an optimal search query for a Chinese vocabulary word.
 * We search by English meaning, stripping things like "to " prefix for verbs,
 * parenthetical clarifications, etc.
 */
function buildSearchQuery(meaning: string): string {
  let q = meaning
    .replace(/^to\s+/i, '')           // "to eat" → "eat"
    .replace(/\(.*?\)/g, '')           // "(classifier) something" → "something"
    .replace(/\[.*?\]/g, '')           // remove brackets
    .replace(/;.*$/, '')               // take first meaning before semicolons
    .replace(/,.*$/, '')               // take first meaning before commas
    .trim();
  // If very short or single letter, pad with context
  if (q.length <= 2) q = `${q} concept`;
  return q;
}

/**
 * Fetch an image for a card by its meaning. Returns the URL or null.
 * Deduplicates concurrent requests for the same query.
 */
export async function fetchImageForWord(meaning: string): Promise<string | null> {
  const query = buildSearchQuery(meaning);
  if (_inflight.has(query)) return _inflight.get(query)!;

  const promise = searchPixabay(query).finally(() => _inflight.delete(query));
  _inflight.set(query, promise);
  return promise;
}

/**
 * High-level: get or fetch an image for a card key + meaning.
 * - Returns cached URL immediately if available
 * - Fetches in background if not cached, then calls onLoaded with the URL
 * - Returns null synchronously if not yet cached
 */
export function getWordImage(
  cardKey: string,
  meaning: string,
  onLoaded?: (url: string | null) => void,
): string | null {
  const cached = getCachedImage(cardKey);
  if (cached !== undefined) return cached || null;

  // Not cached — start background fetch
  if (!isImageSearched(cardKey)) {
    fetchImageForWord(meaning).then(url => {
      setCachedImage(cardKey, url || '');
      onLoaded?.(url);
    });
  }
  return null;
}

/**
 * Force re-fetch image for a card key with a custom search query.
 * Used for manual "change image" flow.
 */
export async function searchAndCacheImage(cardKey: string, query: string): Promise<string | null> {
  const url = await searchPixabay(query);
  setCachedImage(cardKey, url || '');
  return url;
}

/**
 * Build the HTML for a word image element.
 * Shows the image if available, otherwise the emoji, with a click-to-change overlay.
 */
export function wordImageHTML(
  cardKey: string,
  meaning: string,
  emoji: string,
  sizeClass: string = 'w-24 h-24',
  extraClass: string = '',
): string {
  const cached = getCachedImage(cardKey);
  const hasImage = cached && cached.length > 0;

  if (hasImage) {
    return `<div class="${sizeClass} rounded-xl overflow-hidden flex-shrink-0 relative group cursor-pointer ${extraClass}"
                 onclick="changeWordImage('${escapeAttr(cardKey)}', '${escapeAttr(meaning)}')" title="Click to change image">
              <img src="${escapeAttr(cached!)}" alt="${escapeAttr(meaning)}"
                   class="w-full h-full object-cover" loading="lazy"
                   onerror="this.style.display='none'; this.parentElement.classList.add('bg-gradient-to-br','from-neuro-100','to-neuro-200','flex','items-center','justify-center','text-4xl'); this.parentElement.textContent='${emoji || '📝'}';" />
              <div class="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                <span class="text-white text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity">📷</span>
              </div>
            </div>`;
  }

  // No image yet — show emoji with fetch indicator
  return `<div class="${sizeClass} rounded-xl bg-gradient-to-br from-neuro-100 to-neuro-200 flex items-center justify-center flex-shrink-0 text-4xl cursor-pointer ${extraClass}"
               onclick="changeWordImage('${escapeAttr(cardKey)}', '${escapeAttr(meaning)}')" title="Click to search for an image">
            ${emoji || '📝'}
          </div>`;
}

/** Escape a string for safe use inside HTML attribute values */
function escapeAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/'/g, '&#39;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ==================== CHANGE IMAGE MODAL ====================

/**
 * Prompt user to search for a different image.
 * If no API key is set, shows a key setup prompt first.
 */
export async function changeWordImage(cardKey: string, defaultQuery: string): Promise<void> {
  if (!hasPixabayKey()) {
    showApiKeyPrompt(cardKey, defaultQuery);
    return;
  }

  // Remove existing modal if any
  document.getElementById('image-search-modal')?.remove();

  const modal = document.createElement('div');
  modal.id = 'image-search-modal';
  modal.className = 'fixed inset-0 z-[999] flex items-center justify-center bg-black/50 p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
      <div class="p-4 border-b border-slate-100">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-lg font-bold text-slate-900">🖼️ Search Image</h3>
          <button onclick="document.getElementById('image-search-modal')?.remove()" class="text-slate-400 hover:text-slate-600 text-xl leading-none">&times;</button>
        </div>
        <div class="flex gap-2">
          <input id="img-search-input" type="text" value="${escapeAttr(buildSearchQuery(defaultQuery))}"
                 class="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-neuro-400"
                 placeholder="Search for an image..." />
          <button id="img-search-btn" onclick="runImageSearch('${escapeAttr(cardKey)}')"
                  class="px-4 py-2 bg-neuro-600 text-white text-sm font-semibold rounded-xl hover:bg-neuro-700 transition-colors">Search</button>
        </div>
      </div>
      <div id="img-search-results" class="p-4 min-h-[200px] max-h-[300px] overflow-y-auto">
        <p class="text-sm text-slate-400 text-center mt-8">Press Search or Enter to find images</p>
      </div>
      <div class="p-3 border-t border-slate-100 flex justify-between">
        <button onclick="removeWordImage('${escapeAttr(cardKey)}')"
                class="text-xs text-red-500 hover:text-red-700 font-medium">Remove image</button>
        <button onclick="document.getElementById('image-search-modal')?.remove()"
                class="px-4 py-1.5 text-sm text-slate-600 hover:text-slate-800 font-medium">Cancel</button>
      </div>
    </div>`;

  document.body.appendChild(modal);

  // Enter key triggers search
  const input = document.getElementById('img-search-input') as HTMLInputElement;
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') (window as any).runImageSearch(cardKey);
  });
  input?.focus();
  input?.select();
}

/** Run image search from the modal */
export async function runImageSearch(cardKey: string): Promise<void> {
  const input = document.getElementById('img-search-input') as HTMLInputElement;
  const resultsEl = document.getElementById('img-search-results');
  if (!input || !resultsEl) return;

  const query = input.value.trim();
  if (!query) return;

  const apiKey = getPixabayKey();
  if (!apiKey) {
    resultsEl.innerHTML = '<p class="text-sm text-red-400 text-center mt-8">No API key set. Go to Settings ⚙️ to add your Pixabay key.</p>';
    return;
  }

  resultsEl.innerHTML = '<p class="text-sm text-slate-400 text-center mt-8">Searching...</p>';

  try {
    const params = new URLSearchParams({
      key: apiKey,
      q: query,
      image_type: 'photo',
      per_page: '12',
      safesearch: 'true',
      lang: 'en',
    });
    const res = await fetch(`${PIXABAY_URL}?${params}`);
    const data = await res.json();

    if (!data.hits || data.hits.length === 0) {
      resultsEl.innerHTML = '<p class="text-sm text-slate-400 text-center mt-8">No images found. Try different keywords.</p>';
      return;
    }

    resultsEl.innerHTML = `<div class="grid grid-cols-3 gap-2">
      ${data.hits.map((hit: any) => `
        <div class="aspect-square rounded-lg overflow-hidden cursor-pointer border-2 border-transparent hover:border-neuro-500 transition-colors"
             onclick="selectSearchImage('${escapeAttr(cardKey)}', '${escapeAttr(hit.webformatURL)}')">
          <img src="${escapeAttr(hit.previewURL)}" alt="" class="w-full h-full object-cover" loading="lazy" />
        </div>
      `).join('')}
    </div>
    <p class="text-[10px] text-slate-300 text-center mt-2">Images by Pixabay</p>`;
  } catch (err) {
    resultsEl.innerHTML = '<p class="text-sm text-red-400 text-center mt-8">Search failed. Check your connection.</p>';
  }
}

/** Select an image from search results */
export function selectSearchImage(cardKey: string, url: string): void {
  setCachedImage(cardKey, url);
  document.getElementById('image-search-modal')?.remove();
  // Trigger a re-render of the current view
  _notifyImageChange(cardKey, url);
}

/** Remove image for a word */
export function removeWordImage(cardKey: string): void {
  clearCachedImage(cardKey);
  document.getElementById('image-search-modal')?.remove();
  _notifyImageChange(cardKey, '');
}

// ==================== CHANGE NOTIFICATION ====================

type ImageChangeCallback = (cardKey: string, url: string) => void;
const _changeCallbacks: ImageChangeCallback[] = [];

/** Register a callback for when a word's image changes */
export function onImageChange(cb: ImageChangeCallback): void {
  _changeCallbacks.push(cb);
}

function _notifyImageChange(cardKey: string, url: string): void {
  for (const cb of _changeCallbacks) {
    try { cb(cardKey, url); } catch { /* ignore */ }
  }
}

// ==================== AUTO-FETCH FOR BATCH ====================

/**
 * Auto-fetch images for a batch of cards in the background.
 * Throttled to avoid hammering the API. Skips already-cached keys.
 */
export async function prefetchImages(
  cards: { cardKey: string; meaning: string }[],
  onProgress?: (done: number, total: number) => void,
): Promise<void> {
  if (!hasPixabayKey()) return;
  const unfetched = cards.filter(c => !isImageSearched(c.cardKey));
  if (unfetched.length === 0) return;

  let done = 0;
  for (const card of unfetched) {
    const url = await fetchImageForWord(card.meaning);
    setCachedImage(card.cardKey, url || '');
    done++;
    onProgress?.(done, unfetched.length);
    // Small delay to be nice to the API (100ms between requests)
    if (done < unfetched.length) {
      await new Promise(r => setTimeout(r, 100));
    }
  }
}

// ==================== API KEY SETUP PROMPT ====================

function showApiKeyPrompt(afterCardKey?: string, afterQuery?: string): void {
  document.getElementById('image-search-modal')?.remove();

  const modal = document.createElement('div');
  modal.id = 'image-search-modal';
  modal.className = 'fixed inset-0 z-[999] flex items-center justify-center bg-black/50 p-4';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
      <div class="p-5">
        <h3 class="text-lg font-bold text-slate-900 mb-2">🖼️ Image Search Setup</h3>
        <p class="text-sm text-slate-500 mb-4 leading-relaxed">
          To auto-fetch images for your vocabulary, you need a free <strong>Pixabay API key</strong>. It takes 30 seconds:
        </p>
        <ol class="text-sm text-slate-600 space-y-1.5 mb-4 pl-4">
          <li>1. Go to <a href="https://pixabay.com/api/docs/" target="_blank" class="text-neuro-600 underline font-semibold">pixabay.com/api/docs</a></li>
          <li>2. Sign up for free (or log in)</li>
          <li>3. Copy your API key from the page</li>
          <li>4. Paste it below</li>
        </ol>
        <input id="pixabay-key-input" type="text" placeholder="Paste your Pixabay API key here..."
               class="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-neuro-400 mb-3"
               value="${escapeAttr(getPixabayKey())}" />
        <div class="flex gap-2">
          <button id="btn-save-pixabay-key" onclick="savePixabayApiKey()" class="flex-1 py-2.5 bg-neuro-600 text-white text-sm font-bold rounded-xl hover:bg-neuro-700 transition-colors">Save Key</button>
          <button onclick="document.getElementById('image-search-modal')?.remove()" class="px-4 py-2.5 text-sm text-slate-500 font-medium hover:text-slate-700">Skip</button>
        </div>
        <p id="pixabay-key-status" class="text-xs text-center mt-2 hidden"></p>
      </div>
    </div>`;

  document.body.appendChild(modal);

  const input = document.getElementById('pixabay-key-input') as HTMLInputElement;
  input?.focus();
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') (window as any).savePixabayApiKey();
  });

  // Stash context for after save
  (window as any).__imageKeyContext = { afterCardKey, afterQuery };
}

export async function savePixabayApiKey(): Promise<void> {
  const input = document.getElementById('pixabay-key-input') as HTMLInputElement;
  const status = document.getElementById('pixabay-key-status');
  if (!input) return;

  const key = input.value.trim();
  if (!key) {
    if (status) { status.textContent = 'Please enter a key'; status.className = 'text-xs text-center mt-2 text-red-500'; status.classList.remove('hidden'); }
    return;
  }

  // Validate by making a test request
  if (status) { status.textContent = 'Validating...'; status.className = 'text-xs text-center mt-2 text-slate-400'; status.classList.remove('hidden'); }

  try {
    const res = await fetch(`${PIXABAY_URL}?key=${encodeURIComponent(key)}&q=test&per_page=3`);
    const data = await res.json();
    if (data.hits) {
      setPixabayKey(key);
      if (status) { status.textContent = '✅ Key saved! Images are now enabled.'; status.className = 'text-xs text-center mt-2 text-green-600'; status.classList.remove('hidden'); }

      // Re-open image search if we had a context
      const ctx = (window as any).__imageKeyContext;
      setTimeout(() => {
        document.getElementById('image-search-modal')?.remove();
        if (ctx?.afterCardKey && ctx?.afterQuery) {
          changeWordImage(ctx.afterCardKey, ctx.afterQuery);
        }
      }, 800);
    } else {
      if (status) { status.textContent = '❌ Invalid key. Please check and try again.'; status.className = 'text-xs text-center mt-2 text-red-500'; status.classList.remove('hidden'); }
    }
  } catch (err) {
    console.error('[ImageService] Key validation failed:', err);
    if (status) { status.textContent = '❌ Network error. Check your connection.'; status.className = 'text-xs text-center mt-2 text-red-500'; status.classList.remove('hidden'); }
  }
}

/** Open the API key settings prompt directly (e.g. from a settings button) */
export function openImageSettings(): void {
  showApiKeyPrompt();
}

// Expose for inline onclick handlers
(window as any).changeWordImage = changeWordImage;
(window as any).runImageSearch = runImageSearch;
(window as any).selectSearchImage = selectSearchImage;
(window as any).removeWordImage = removeWordImage;
(window as any).savePixabayApiKey = savePixabayApiKey;
(window as any).openImageSettings = openImageSettings;
