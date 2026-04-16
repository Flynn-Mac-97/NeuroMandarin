// =====================================================================
// Word List Service — manages user-created word lists
// =====================================================================

import type { WordList } from '@/types';
import { StorageKey } from '@/types';
import { load, save } from '@/core/storage';

// ==================== CRUD ====================

export function getWordLists(): WordList[] {
  return load<WordList[]>(StorageKey.WORD_LISTS, []);
}

export function saveWordLists(lists: WordList[]): void {
  save(StorageKey.WORD_LISTS, lists);
}

export function createWordList(name: string, cardKeys: string[] = []): WordList {
  const lists = getWordLists();
  const id = `list-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const newList: WordList = {
    id,
    name,
    createdAt: Date.now(),
    cardKeys,
  };
  lists.push(newList);
  saveWordLists(lists);
  return newList;
}

export function deleteWordList(listId: string): void {
  const lists = getWordLists().filter(l => l.id !== listId);
  saveWordLists(lists);
}

export function renameWordList(listId: string, newName: string): void {
  const lists = getWordLists();
  const list = lists.find(l => l.id === listId);
  if (list) {
    list.name = newName;
    saveWordLists(lists);
  }
}

export function addToWordList(listId: string, cardKeys: string[]): void {
  const lists = getWordLists();
  const list = lists.find(l => l.id === listId);
  if (!list) return;
  const existing = new Set(list.cardKeys);
  for (const key of cardKeys) {
    if (!existing.has(key)) {
      list.cardKeys.push(key);
      existing.add(key);
    }
  }
  saveWordLists(lists);
}

export function removeFromWordList(listId: string, cardKeys: string[]): void {
  const lists = getWordLists();
  const list = lists.find(l => l.id === listId);
  if (!list) return;
  const toRemove = new Set(cardKeys);
  list.cardKeys = list.cardKeys.filter(k => !toRemove.has(k));
  saveWordLists(lists);
}

export function getWordListById(listId: string): WordList | null {
  return getWordLists().find(l => l.id === listId) || null;
}
