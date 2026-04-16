// =====================================================================
// Storage — localStorage wrapper with type safety
// =====================================================================

import { StorageKey } from '@/types';

/** Load a value from localStorage with a typed fallback */
export function load<T>(key: StorageKey | string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    return parsed !== null ? parsed : fallback;
  } catch {
    return fallback;
  }
}

/** Save a value to localStorage */
export function save<T>(key: StorageKey | string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
}
