// =============================================================
// FSRS-6 Scheduler — Free Spaced Repetition Scheduler (v6)
// Based on the DSR (Difficulty, Stability, Retrievability) model
// =============================================================

/**
 * FSRS-6 Default Weights (w0–w18)
 * Trained on large-scale review datasets for general users.
 * w0–w3:  Initial stability for grades Again(1), Hard(2), Good(3), Easy(4)
 * w4–w5:  Difficulty initialization
 * w6:     Difficulty reversion to mean
 * w7–w10: Stability after success
 * w11–w14: Stability after failure (lapse)
 * w15–w16: Short-term stability modifiers
 * w17–w18: Additional FSRS-6 parameters (fuzz, hard penalty)
 */
const FSRS_WEIGHTS = {
    w0:  0.40255,   // initial stability: Again
    w1:  1.18385,   // initial stability: Hard
    w2:  3.173,     // initial stability: Good
    w3:  15.69105,  // initial stability: Easy
    w4:  7.1949,    // difficulty base
    w5:  0.5345,    // difficulty modifier per grade
    w6:  1.4604,    // difficulty mean reversion strength
    w7:  0.0046,    // stability increase base (success)
    w8:  1.54575,   // stability factor (difficulty)
    w9:  0.1192,    // stability factor (current stability)
    w10: 1.01925,   // stability factor (retrievability)
    w11: 1.9395,    // lapse stability base
    w12: 0.11,      // lapse factor (difficulty)
    w13: 0.29605,   // lapse factor (current stability)
    w14: 2.2698,    // lapse factor (retrievability)
    w15: 0.2315,    // hard penalty on stability
    w16: 2.9898,    // easy bonus on stability
    w17: 0.51655,   // short-term stability decay
    w18: 0.6621,    // FSRS-6 fuzz factor
};

/**
 * Grade constants for the 4-button rating system.
 * Maps to user intent: Again=forgot, Hard=struggled, Good=correct, Easy=trivial.
 */
const FSRS_GRADE = {
    AGAIN: 1,
    HARD:  2,
    GOOD:  3,
    EASY:  4,
};

// Desired retention rate (default 90%)
const DESIRED_RETENTION = 0.9;

// Clamp utility
function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

// ==================== CORE FSRS-6 FUNCTIONS ====================

/**
 * Calculate Retrievability R(t) — probability of recall at elapsed days `t`
 * given current stability S.
 *
 * Formula: R(t, S) = (1 + FACTOR * t / S)^DECAY
 * where FACTOR = 19/81 and DECAY = -0.5 (power-law forgetting curve)
 *
 * @param {number} elapsedDays - Days since last review
 * @param {number} stability   - Current stability in days
 * @returns {number} Retrievability in [0, 1]
 */
function calcRetrievability(elapsedDays, stability) {
    if (stability <= 0) return 0;
    const FACTOR = 19 / 81;  // ≈ 0.2346
    const DECAY  = -0.5;
    return Math.pow(1 + FACTOR * elapsedDays / stability, DECAY);
}

/**
 * Calculate the review interval from stability and desired retention.
 *
 * Formula: I = (S / FACTOR) * (R_d^(1/DECAY) - 1)
 * This inverts the retrievability formula to find the number of days
 * at which R drops to the desired retention R_d.
 *
 * @param {number} stability        - Current stability in days
 * @param {number} desiredRetention - Target retention (default 0.9)
 * @returns {number} Interval in days (minimum 1)
 */
function calcInterval(stability, desiredRetention = DESIRED_RETENTION) {
    const FACTOR = 19 / 81;
    const DECAY  = -0.5;
    const interval = (stability / FACTOR) * (Math.pow(desiredRetention, 1 / DECAY) - 1);
    return Math.max(1, Math.round(interval));
}

/**
 * Get initial stability S_0 for a first review based on grade.
 * Uses weights w0–w3.
 *
 * @param {number} grade - 1 (Again) to 4 (Easy)
 * @returns {number} Initial stability in days
 */
function getInitialStability(grade) {
    const w = FSRS_WEIGHTS;
    switch (grade) {
        case FSRS_GRADE.AGAIN: return Math.max(0.1, w.w0);
        case FSRS_GRADE.HARD:  return Math.max(0.1, w.w1);
        case FSRS_GRADE.GOOD:  return Math.max(0.1, w.w2);
        case FSRS_GRADE.EASY:  return Math.max(0.1, w.w3);
        default:               return Math.max(0.1, w.w2);
    }
}

/**
 * Get initial difficulty D_0 based on grade.
 *
 * Formula: D_0 = w4 - e^(w5 * (grade - 1)) + 1
 * Clamped to [1, 10].
 *
 * @param {number} grade - 1–4
 * @returns {number} Initial difficulty in [1, 10]
 */
function getInitialDifficulty(grade) {
    const w = FSRS_WEIGHTS;
    const d0 = w.w4 - Math.exp(w.w5 * (grade - 1)) + 1;
    return clamp(d0, 1, 10);
}

/**
 * Update difficulty D after a review.
 *
 * Uses mean reversion: D' = w6 * D_0(3) + (1 - w6) * (D - w5 * (grade - 3))
 * This pulls D toward the "Good" baseline over time.
 *
 * @param {number} currentD - Current difficulty
 * @param {number} grade    - 1–4
 * @returns {number} New difficulty in [1, 10]
 */
function updateDifficulty(currentD, grade) {
    const w = FSRS_WEIGHTS;
    const dMeanReversion = w.w6 * getInitialDifficulty(FSRS_GRADE.GOOD) + (1 - w.w6) * (currentD - w.w5 * (grade - 3));
    return clamp(dMeanReversion, 1, 10);
}

/**
 * Calculate new stability after a SUCCESSFUL review (grade >= 2).
 *
 * Formula: S' = S * (1 + e^(w7) * (11 - D) * S^(-w9) * (e^(w10 * (1 - R)) - 1) * hardPenalty * easyBonus)
 *
 * @param {number} difficulty     - Current difficulty D
 * @param {number} stability      - Current stability S
 * @param {number} retrievability - Current retrievability R at review time
 * @param {number} grade          - 2 (Hard), 3 (Good), or 4 (Easy)
 * @returns {number} New stability (minimum: current stability)
 */
function calcSuccessStability(difficulty, stability, retrievability, grade) {
    const w = FSRS_WEIGHTS;

    const hardPenalty = (grade === FSRS_GRADE.HARD) ? w.w15 : 1;
    const easyBonus   = (grade === FSRS_GRADE.EASY) ? w.w16 : 1;

    const newS = stability * (1 +
        Math.exp(w.w7) *
        (11 - difficulty) *
        Math.pow(stability, -w.w9) *
        (Math.exp(w.w10 * (1 - retrievability)) - 1) *
        hardPenalty *
        easyBonus
    );

    // New stability must not decrease after a successful review
    return Math.max(stability + 0.1, newS);
}

/**
 * Calculate new stability after a LAPSE (grade = 1, Again).
 *
 * Formula: S' = w11 * D^(-w12) * ((S + 1)^w13 - 1) * e^(w14 * (1 - R))
 * Clamped to at most the current stability (lapses should reduce it).
 *
 * @param {number} difficulty     - Current difficulty D
 * @param {number} stability      - Current stability S
 * @param {number} retrievability - Retrievability R at review time
 * @returns {number} New (reduced) stability, minimum 0.1
 */
function calcLapseStability(difficulty, stability, retrievability) {
    const w = FSRS_WEIGHTS;
    const newS = w.w11 *
        Math.pow(difficulty, -w.w12) *
        (Math.pow(stability + 1, w.w13) - 1) *
        Math.exp(w.w14 * (1 - retrievability));

    return Math.max(0.1, Math.min(newS, stability));
}

// ==================== HIGH-LEVEL API ====================

/**
 * Create a default FSRS card state for a brand-new word.
 *
 * @param {string} cardKey - Unique key (e.g., "water:汁" or "custom:你好")
 * @returns {Object} FSRS card state
 */
function createFSRSCard(cardKey) {
    return {
        cardKey,
        stability: 0,       // S: will be set on first review
        difficulty: 0,       // D: will be set on first review
        reps: 0,             // number of successful reviews
        lapses: 0,           // number of "Again" ratings
        lastReview: null,    // ISO date string
        dueDate: todayStr(), // ISO date string — due immediately
        interval: 0,         // current interval in days
        totalReviews: 0,     // total review count (all grades)
        correctCount: 0,     // reviews with grade >= 2
        state: 'new',        // 'new' | 'learning' | 'review' | 'relearning'
    };
}

/**
 * Process a single FSRS review. This is the main entry point.
 *
 * @param {Object} card  - Current card state (from createFSRSCard or prior review)
 * @param {number} grade - 1 (Again), 2 (Hard), 3 (Good), 4 (Easy)
 * @returns {Object} Updated card state with new S, D, interval, dueDate
 */
function processFSRS(card, grade) {
    const today = todayStr();

    // Elapsed days since last review
    let elapsedDays = 0;
    if (card.lastReview) {
        const diff = new Date(today) - new Date(card.lastReview);
        elapsedDays = Math.max(0, diff / (1000 * 60 * 60 * 24));
    }

    let newStability, newDifficulty, newState;

    if (card.state === 'new' || card.reps === 0) {
        // === FIRST REVIEW ===
        newStability  = getInitialStability(grade);
        newDifficulty = getInitialDifficulty(grade);
        newState = (grade === FSRS_GRADE.AGAIN) ? 'learning' : 'review';
    } else {
        // === SUBSEQUENT REVIEW ===
        const retrievability = calcRetrievability(elapsedDays, card.stability);

        // Update difficulty regardless of grade
        newDifficulty = updateDifficulty(card.difficulty, grade);

        if (grade === FSRS_GRADE.AGAIN) {
            // Lapse
            newStability = calcLapseStability(card.difficulty, card.stability, retrievability);
            newState = 'relearning';
        } else {
            // Success (Hard, Good, Easy)
            newStability = calcSuccessStability(card.difficulty, card.stability, retrievability, grade);
            newState = 'review';
        }
    }

    // Calculate new interval
    const newInterval = calcInterval(newStability);
    const newDueDate  = addDays(today, newInterval);

    // Update counters
    const newReps       = (grade >= FSRS_GRADE.HARD) ? card.reps + 1 : 0;
    const newLapses     = (grade === FSRS_GRADE.AGAIN) ? (card.lapses || 0) + 1 : (card.lapses || 0);
    const newTotalReviews = (card.totalReviews || 0) + 1;
    const newCorrectCount = (card.correctCount || 0) + (grade >= FSRS_GRADE.HARD ? 1 : 0);

    return {
        ...card,
        stability:    Math.round(newStability * 1000) / 1000,
        difficulty:   Math.round(newDifficulty * 1000) / 1000,
        reps:         newReps,
        lapses:       newLapses,
        lastReview:   today,
        dueDate:      newDueDate,
        interval:     newInterval,
        totalReviews: newTotalReviews,
        correctCount: newCorrectCount,
        state:        newState,
    };
}

/**
 * Get current retrievability for a card (how likely the user recalls it right now).
 *
 * @param {Object} card - Card state
 * @returns {number} Retrievability in [0, 1], or 0 for new cards
 */
function getCardRetrievability(card) {
    if (!card.lastReview || card.stability <= 0) return 0;
    const today = todayStr();
    const diff = new Date(today) - new Date(card.lastReview);
    const elapsedDays = Math.max(0, diff / (1000 * 60 * 60 * 24));
    return calcRetrievability(elapsedDays, card.stability);
}

/**
 * Determine if a card is "stabilized" (high stability, high retrievability)
 * vs. "unstabilized" (new or fragile — ideal for pre-sleep review).
 *
 * Criteria for UNSTABILIZED:
 * - state is 'new' or 'learning' or 'relearning'
 * - OR stability < 7 days (fragile memory)
 * - OR reps < 3 (insufficient repetitions)
 *
 * @param {Object} card - Card state
 * @returns {boolean} true if unstabilized
 */
function isUnstabilized(card) {
    if (card.state === 'new' || card.state === 'learning' || card.state === 'relearning') return true;
    if (card.stability < 7) return true;
    if (card.reps < 3) return true;
    return false;
}

/**
 * Get the Pre-Sleep review queue: unstabilized words that benefit most
 * from review before Slow-Wave Sleep (SWS) for hippocampal–neocortical transfer.
 *
 * @param {Object} srsData - Full SRS data object { cardKey: cardState }
 * @returns {Array} Array of card states, sorted by stability ascending (most fragile first)
 */
function getPreSleepQueue(srsData) {
    const entries = Object.values(srsData);
    const unstable = entries.filter(card => isUnstabilized(card));

    // Sort by stability ascending (most fragile first), then by due date
    unstable.sort((a, b) => {
        if (a.stability !== b.stability) return a.stability - b.stability;
        return (a.dueDate || '').localeCompare(b.dueDate || '');
    });

    return unstable;
}

// ==================== SIMILARITY CHECKER ====================

/**
 * Confusable character pairs — visually similar characters that cause
 * interference in learner memory (discriminative learning targets).
 *
 * Each entry: [charA, charB, description]
 */
const CONFUSABLE_PAIRS = [
    // Structural confusables
    ['人', '入', 'person vs. enter — stroke angle differs'],
    ['大', '太', 'big vs. too — extra dot'],
    ['大', '犬', 'big vs. dog — extra dot position'],
    ['日', '目', 'sun vs. eye — extra horizontal stroke'],
    ['日', '曰', 'sun vs. say — width difference'],
    ['天', '夫', 'sky vs. husband — top stroke'],
    ['土', '士', 'earth vs. scholar — stroke length'],
    ['已', '己', 'already vs. self — gap in stroke'],
    ['已', '巳', 'already vs. snake — closed/open'],
    ['末', '未', 'end vs. not yet — stroke length'],
    ['千', '干', 'thousand vs. dry — top stroke'],
    ['王', '玉', 'king vs. jade — dot'],
    ['田', '由', 'field vs. from — bottom line'],
    ['刀', '力', 'knife vs. power — stroke shape'],
    ['九', '丸', 'nine vs. ball — dot'],
    ['午', '牛', 'noon vs. cow — top stroke'],
    ['买', '卖', 'buy vs. sell — extra top part'],
    ['拿', '拳', 'take vs. fist — bottom radical'],
    ['问', '间', 'ask vs. between — inside component'],
    ['快', '块', 'fast vs. piece — radical difference'],
    ['很', '跟', 'very vs. follow — left radical'],
    ['请', '清', 'please vs. clear — left radical'],
    ['请', '情', 'please vs. feeling — left radical'],
    ['清', '情', 'clear vs. feeling — left radical'],
    ['做', '作', 'to do vs. to make — right component'],
    ['他', '她', 'he vs. she — left radical'],
    ['他', '它', 'he vs. it — top component'],
    ['看', '着', 'look vs. aspect — component arrangement'],
    ['远', '近', 'far vs. near — inner component'],
    ['吃', '喝', 'eat vs. drink — right component complexity'],
    ['住', '往', 'live vs. go toward — right component'],
    ['找', '我', 'look for vs. I — left radical'],
    ['开', '关', 'open vs. close — structure'],
    ['没', '每', 'not have vs. every — right side'],
    ['洗', '选', 'wash vs. choose — right side'],
    ['话', '活', 'speech vs. live — left radical'],
    ['机', '几', 'machine vs. how many — left radical'],
    ['鸡', '鸟', 'chicken vs. bird — left component'],
    ['猪', '猫', 'pig vs. cat — right component'],
    ['冷', '令', 'cold vs. order — ice radical'],
    ['低', '底', 'low vs. bottom — additional strokes'],
];

/**
 * Build a lookup map from the confusable pairs for fast querying.
 * Returns a Map where key = character, value = array of { char, description }
 */
function buildConfusableMap() {
    const map = new Map();
    for (const [a, b, desc] of CONFUSABLE_PAIRS) {
        if (!map.has(a)) map.set(a, []);
        if (!map.has(b)) map.set(b, []);
        map.set(a, [...map.get(a), { char: b, description: desc }]);
        map.set(b, [...map.get(b), { char: a, description: desc }]);
    }
    return map;
}

const CONFUSABLE_MAP = buildConfusableMap();

/**
 * Find confusable characters for a given character that are ALSO in the user's
 * SRS collection. Only triggers discriminative drills for known pairs.
 *
 * @param {string} character  - The current review character
 * @param {Object} srsData    - Full SRS data { cardKey: cardState }
 * @returns {Array} Array of { char, description, cardKey } for matching confusables
 */
function findConfusables(character, srsData) {
    const confusables = CONFUSABLE_MAP.get(character);
    if (!confusables || confusables.length === 0) return [];

    // Extract all characters in the user's SRS collection
    const srsChars = new Map();
    for (const key of Object.keys(srsData)) {
        const parts = key.split(':');
        const char = parts.slice(1).join(':');
        srsChars.set(char, key);
    }

    // Return only confusables the user has already added
    return confusables
        .filter(c => srsChars.has(c.char))
        .map(c => ({ ...c, cardKey: srsChars.get(c.char) }));
}

// ==================== MIGRATION HELPER ====================

/**
 * Migrate a legacy SM-2 card entry to FSRS-6 format.
 * Preserves review history and estimates reasonable S/D values.
 *
 * @param {Object} oldEntry - Legacy SM-2 entry
 * @returns {Object} FSRS-compatible card state
 */
function migrateFromSM2(oldEntry) {
    const reps = oldEntry.repetition || 0;
    const efactor = oldEntry.efactor || 2.5;
    const interval = oldEntry.interval || 0;

    // Estimate stability from the current interval
    // If the card is in good standing, S ≈ interval
    const estimatedStability = Math.max(0.1, interval);

    // Estimate difficulty from e-factor: SM-2 efactor 1.3–2.5 → FSRS D 1–10
    // Higher efactor = easier = lower difficulty
    const estimatedDifficulty = clamp(11 - (efactor * 3.6), 1, 10);

    // Determine state
    let state;
    if (reps === 0 && interval === 0) state = 'new';
    else if (reps >= 3) state = 'review';
    else state = 'learning';

    return {
        cardKey:       oldEntry.cardKey,
        stability:     Math.round(estimatedStability * 1000) / 1000,
        difficulty:    Math.round(estimatedDifficulty * 1000) / 1000,
        reps:          reps,
        lapses:        0,
        lastReview:    oldEntry.lastReview || null,
        dueDate:       oldEntry.dueDate || todayStr(),
        interval:      interval,
        totalReviews:  oldEntry.totalReviews || 0,
        correctCount:  oldEntry.correctCount || 0,
        state:         state,
    };
}

// ==================== UTILITY (shared with script.js) ====================

function todayStr() {
    return new Date().toISOString().slice(0, 10);
}

function addDays(dateStr, days) {
    const d = new Date(dateStr);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
}
