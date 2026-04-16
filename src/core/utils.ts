// =====================================================================
// General Utilities
// =====================================================================

/** Escape HTML special characters */
export function escapeHTML(str: string): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Fisher-Yates shuffle (returns a new array) */
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Clamp a value to [min, max] */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Check if text contains Chinese characters */
export function containsChinese(text: string): boolean {
  return /[\u4e00-\u9fff]/.test(text);
}

/** Extract only Chinese characters from a string */
export function extractChinese(text: string): string {
  if (!text) return '';
  return text.replace(/[^\u4e00-\u9fff\u3400-\u4dbf]/g, '');
}

/**
 * Clean translation text:
 * - Decode HTML entities
 * - Strip newlines and excessive whitespace
 */
export function cleanTranslation(text: string): string {
  if (!text) return '';
  const el = document.createElement('textarea');
  el.innerHTML = text;
  let cleaned = el.value;
  cleaned = cleaned.replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
  return cleaned;
}
