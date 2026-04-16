// =====================================================================
// Types — Shared type definitions for the entire application
// =====================================================================

/** Tone number: 1–4 are standard tones, 5 = neutral */
export type Tone = 1 | 2 | 3 | 4 | 5;

/** FSRS grade: 1=Again, 2=Hard, 3=Good, 4=Easy */
export type FSRSGrade = 1 | 2 | 3 | 4;

/** FSRS card state */
export type FSRSState = 'new' | 'learning' | 'review' | 'relearning';

/** A single vocabulary card within a unit */
export interface Card {
  char: string;
  pinyin: string;
  pinyinInput: string;
  tone: Tone;
  meaning: string;
  emoji: string;
  example: string;
}

/** A unit of cards grouped by radical */
export interface Unit {
  id: string;
  radical: string;
  radicalName: string;
  radicalMeaning: string;
  color: string;
  iconBg: string;
  iconColor: string;
  cards: Card[];
}

/** A card with its unit context attached */
export interface CardWithUnit extends Card {
  unitId: string;
  radical: string;
  radicalName: string;
  radicalMeaning: string;
}

/** FSRS-6 card state stored in SRS data */
export interface SRSEntry {
  cardKey: string;
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
  lastReview: string | null;
  dueDate: string;
  interval: number;
  totalReviews: number;
  correctCount: number;
  state: FSRSState;
}

/** Dictionary of SRS entries keyed by cardKey */
export interface SRSData {
  [cardKey: string]: SRSEntry;
}

/** A custom card added via the lookup feature */
export interface CustomCard extends Card {
  radical: string;
  radicalName: string;
}

/** Streak tracking */
export interface StreakData {
  count: number;
  lastDate: string | null;
}

/** Activity log entry */
export interface ActivityEntry {
  text: string;
  time: number;
}

/** Lookup result from the translation API */
export interface LookupResult {
  chinese: string;
  pinyin: string;
  english: string;
  query: string;
  tone: Tone;
  pinyinInput: string;
  checked: boolean;
  alreadyAdded: boolean;
}

/** Mastery info computed for display */
export interface MasteryInfo {
  level: 'new' | 'learning' | 'familiar' | 'mastered';
  label: string;
  color: string;
  pct: number;
  accuracy: number;
  total: number;
  correct: number;
  stars: number;
}

/** Confusable character pair */
export interface ConfusablePair {
  charA: string;
  charB: string;
  description: string;
}

/** Confusable entry with card key */
export interface ConfusableEntry {
  char: string;
  description: string;
  cardKey?: string;
}

/** Discriminative pair for drills */
export interface DiscriminativePair {
  charA: string;
  charB: string;
  description: string;
  cardKeyA: string;
  cardKeyB: string;
}

/** A resolved card from any source (unit or custom) with optional radical */
export interface ResolvedCard extends Card {
  radical: string;
  radicalName: string;
}

// ==================== HSK DATA TYPES ====================

/** Concise HSK entry as stored in JSON files */
export interface HSKRawEntry {
  s: string;                   // simplified
  r: string;                   // radical
  q: number;                   // frequency rank
  p: string[];                 // parts of speech
  f: HSKRawForm[];             // forms
}

export interface HSKRawForm {
  t: string;                   // traditional
  i: { y: string; n: string; w?: string; b?: string; g?: string }; // transcriptions
  m: string[];                 // meanings
  c: string[];                 // classifiers
}

/** Parsed HSK word ready for display and SRS use */
export interface HSKWord {
  id: string;                  // unique key e.g. "hsk1:爱"
  simplified: string;
  traditional: string;
  pinyin: string;              // tone-marked e.g. "ài"
  pinyinNumbered: string;      // numbered e.g. "ai4"
  tone: Tone;
  meanings: string[];
  meaning: string;             // first meaning, truncated
  radical: string;
  frequency: number;
  partsOfSpeech: string[];
  hskLevel: number;            // 1–7
  classifiers: string[];
}

/** A user-created word list */
export interface WordList {
  id: string;
  name: string;
  createdAt: number;
  cardKeys: string[];          // SRS card keys (e.g. "hsk1:爱", "custom:好")
}

/** HSK level filter for word browser */
export type HSKLevelFilter = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;  // 0 = all

/** Hub modes for the Active Recall section */
export type HubMode = 'production' | 'multimodal' | 'discriminative' | 'radicalMatch' | null;

/** Match game modes */
export type MatchMode = 'pinyin' | 'hanzi' | 'english' | 'link';

/** Match cell state */
export type MatchCellState = 'open' | 'matched' | 'locked';

/** My Words filter */
export type MyWordsFilter = 'all' | 'mastered' | 'learning' | 'new' | 'due' | 'hsk';

/** My Words sub-tab */
export type MyWordsTab = 'collection' | 'browse' | 'lists';

/** Tab IDs for navigation */
export type TabId = 'dashboard' | 'units' | 'learn' | 'review' | 'lookup' | 'match' | 'words';

/** Storage keys */
export enum StorageKey {
  SRS = 'nm-srs-data',
  SELF_REF = 'nm-self-refs',
  STREAK = 'nm-streak',
  ACTIVITY = 'nm-activity',
  SLEEP = 'nm-sleep-mode',
  CUSTOM = 'nm-custom-cards',
  WORD_LISTS = 'nm-word-lists',
  IMAGE_CACHE = 'nm-image-cache',
  PIXABAY_KEY = 'nm-pixabay-key',
}
