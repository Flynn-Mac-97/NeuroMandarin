// =============================================================
// NeuroMandarin — Science-Based Mandarin Learning
// Full application logic
// =============================================================

// ==================== CONTENT DATABASE ====================
// Radical-based schema grouping: characters introduced by shared semantic radical

const UNITS = [
    {
        id: 'water',
        radical: '氵',
        radicalName: 'Water',
        radicalMeaning: 'Semantic link to liquids & fluids',
        color: 'bg-cyan-100 text-cyan-700 border-cyan-200',
        iconBg: 'bg-cyan-100',
        iconColor: 'text-cyan-600',
        cards: [
            { char: '汁', pinyin: 'zhī', pinyinInput: 'zhi1', tone: 1, meaning: 'Juice', emoji: '🧃', example: '果汁 (guǒzhī) — fruit juice' },
            { char: '河', pinyin: 'hé', pinyinInput: 'he2', tone: 2, meaning: 'River', emoji: '🏞️', example: '河水 (héshuǐ) — river water' },
            { char: '海', pinyin: 'hǎi', pinyinInput: 'hai3', tone: 3, meaning: 'Ocean / Sea', emoji: '🌊', example: '大海 (dàhǎi) — the sea' },
            { char: '湖', pinyin: 'hú', pinyinInput: 'hu2', tone: 2, meaning: 'Lake', emoji: '🏕️', example: '湖水 (húshuǐ) — lake water' },
            { char: '泪', pinyin: 'lèi', pinyinInput: 'lei4', tone: 4, meaning: 'Tears', emoji: '😢', example: '眼泪 (yǎnlèi) — tears' },
            { char: '汤', pinyin: 'tāng', pinyinInput: 'tang1', tone: 1, meaning: 'Soup', emoji: '🍲', example: '鸡汤 (jītāng) — chicken soup' },
        ]
    },
    {
        id: 'person',
        radical: '亻',
        radicalName: 'Person',
        radicalMeaning: 'Semantic link to people & actions',
        color: 'bg-amber-100 text-amber-700 border-amber-200',
        iconBg: 'bg-amber-100',
        iconColor: 'text-amber-600',
        cards: [
            { char: '你', pinyin: 'nǐ', pinyinInput: 'ni3', tone: 3, meaning: 'You', emoji: '👉', example: '你好 (nǐhǎo) — hello' },
            { char: '他', pinyin: 'tā', pinyinInput: 'ta1', tone: 1, meaning: 'He / Him', emoji: '👨', example: '他是 (tā shì) — he is' },
            { char: '们', pinyin: 'men', pinyinInput: 'men5', tone: 5, meaning: 'Plural marker', emoji: '👥', example: '我们 (wǒmen) — we / us' },
            { char: '做', pinyin: 'zuò', pinyinInput: 'zuo4', tone: 4, meaning: 'To do / make', emoji: '🛠️', example: '做饭 (zuòfàn) — cook' },
            { char: '住', pinyin: 'zhù', pinyinInput: 'zhu4', tone: 4, meaning: 'To live / reside', emoji: '🏠', example: '住在 (zhù zài) — live at' },
            { char: '休', pinyin: 'xiū', pinyinInput: 'xiu1', tone: 1, meaning: 'To rest', emoji: '😴', example: '休息 (xiūxi) — rest' },
        ]
    },
    {
        id: 'mouth',
        radical: '口',
        radicalName: 'Mouth',
        radicalMeaning: 'Semantic link to speech, eating & sounds',
        color: 'bg-rose-100 text-rose-700 border-rose-200',
        iconBg: 'bg-rose-100',
        iconColor: 'text-rose-600',
        cards: [
            { char: '吃', pinyin: 'chī', pinyinInput: 'chi1', tone: 1, meaning: 'To eat', emoji: '🍜', example: '吃饭 (chīfàn) — eat a meal' },
            { char: '喝', pinyin: 'hē', pinyinInput: 'he1', tone: 1, meaning: 'To drink', emoji: '🥤', example: '喝水 (hē shuǐ) — drink water' },
            { char: '叫', pinyin: 'jiào', pinyinInput: 'jiao4', tone: 4, meaning: 'To call / be called', emoji: '📢', example: '我叫 (wǒ jiào) — my name is' },
            { char: '吗', pinyin: 'ma', pinyinInput: 'ma5', tone: 5, meaning: 'Question particle', emoji: '❓', example: '好吗？(hǎo ma?) — okay?' },
            { char: '听', pinyin: 'tīng', pinyinInput: 'ting1', tone: 1, meaning: 'To listen', emoji: '👂', example: '听音乐 (tīng yīnyuè) — listen to music' },
            { char: '唱', pinyin: 'chàng', pinyinInput: 'chang4', tone: 4, meaning: 'To sing', emoji: '🎤', example: '唱歌 (chànggē) — sing a song' },
        ]
    },
    {
        id: 'heart',
        radical: '忄/ 心',
        radicalName: 'Heart / Mind',
        radicalMeaning: 'Semantic link to emotions & thoughts',
        color: 'bg-pink-100 text-pink-700 border-pink-200',
        iconBg: 'bg-pink-100',
        iconColor: 'text-pink-600',
        cards: [
            { char: '想', pinyin: 'xiǎng', pinyinInput: 'xiang3', tone: 3, meaning: 'To think / want', emoji: '💭', example: '我想 (wǒ xiǎng) — I think / I want' },
            { char: '忙', pinyin: 'máng', pinyinInput: 'mang2', tone: 2, meaning: 'Busy', emoji: '⏰', example: '很忙 (hěn máng) — very busy' },
            { char: '怕', pinyin: 'pà', pinyinInput: 'pa4', tone: 4, meaning: 'To fear', emoji: '😨', example: '害怕 (hàipà) — afraid' },
            { char: '快', pinyin: 'kuài', pinyinInput: 'kuai4', tone: 4, meaning: 'Fast / happy', emoji: '⚡', example: '快乐 (kuàilè) — happy' },
            { char: '情', pinyin: 'qíng', pinyinInput: 'qing2', tone: 2, meaning: 'Feeling / emotion', emoji: '💗', example: '感情 (gǎnqíng) — feelings' },
            { char: '懂', pinyin: 'dǒng', pinyinInput: 'dong3', tone: 3, meaning: 'To understand', emoji: '🧠', example: '看懂 (kàndǒng) — understand by reading' },
        ]
    },
    {
        id: 'hand',
        radical: '扌',
        radicalName: 'Hand',
        radicalMeaning: 'Semantic link to manual actions',
        color: 'bg-indigo-100 text-indigo-700 border-indigo-200',
        iconBg: 'bg-indigo-100',
        iconColor: 'text-indigo-600',
        cards: [
            { char: '打', pinyin: 'dǎ', pinyinInput: 'da3', tone: 3, meaning: 'To hit / make (a call)', emoji: '👊', example: '打电话 (dǎ diànhuà) — make a call' },
            { char: '找', pinyin: 'zhǎo', pinyinInput: 'zhao3', tone: 3, meaning: 'To look for', emoji: '🔍', example: '找到 (zhǎodào) — found' },
            { char: '拉', pinyin: 'lā', pinyinInput: 'la1', tone: 1, meaning: 'To pull', emoji: '🤏', example: '拉开 (lākāi) — pull open' },
            { char: '推', pinyin: 'tuī', pinyinInput: 'tui1', tone: 1, meaning: 'To push', emoji: '🫸', example: '推门 (tuī mén) — push the door' },
            { char: '换', pinyin: 'huàn', pinyinInput: 'huan4', tone: 4, meaning: 'To change / exchange', emoji: '🔄', example: '换钱 (huàn qián) — exchange money' },
            { char: '把', pinyin: 'bǎ', pinyinInput: 'ba3', tone: 3, meaning: 'To hold / particle', emoji: '✋', example: '把门关上 — close the door' },
        ]
    },
];

// Flatten all cards with unit reference
function getAllCards() {
    const all = [];
    for (const unit of UNITS) {
        for (const card of unit.cards) {
            all.push({ ...card, unitId: unit.id, radical: unit.radical, radicalName: unit.radicalName, radicalMeaning: unit.radicalMeaning });
        }
    }
    return all;
}

// ==================== STORAGE ====================

const STORAGE = {
    SRS: 'nm-srs-data',
    SELF_REF: 'nm-self-refs',
    STREAK: 'nm-streak',
    ACTIVITY: 'nm-activity',
    SLEEP: 'nm-sleep-mode',
    CUSTOM: 'nm-custom-cards',
};

function load(key, fallback) { try { const d = JSON.parse(localStorage.getItem(key)); return d !== null ? d : fallback; } catch { return fallback; } }
function save(key, data) { localStorage.setItem(key, JSON.stringify(data)); }

// ==================== SRS ENGINE (FSRS-6 Powered) ====================

/**
 * The SRS engine is now powered by FSRS-6 (fsrsLogic.js).
 * Each SRS card entry stores FSRS state:
 * { cardKey, stability, difficulty, reps, lapses, dueDate, lastReview,
 *   interval, totalReviews, correctCount, state }
 *
 * cardKey = `${unitId}:${char}` for unit cards, or `custom:${char}` for lookup-added cards
 */

function getSRSData() { return load(STORAGE.SRS, {}); }
function saveSRSData(data) { save(STORAGE.SRS, data); }

function cardKey(unitId, char) { return `${unitId}:${char}`; }

function getDefaultSRSEntry(key) {
    return createFSRSCard(key);
}

function todayStr() { return new Date().toISOString().slice(0, 10); }

function addDays(dateStr, days) {
    const d = new Date(dateStr);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
}

/**
 * FSRS-6 review processing — replaces the old SM-2 processSRS.
 * Grade mapping: 1=Again, 2=Hard, 3=Good, 4=Easy
 */
function processSRS(entry, grade) {
    return processFSRS(entry, grade);
}

/**
 * Auto-migrate legacy SM-2 entries on first access.
 * Detects old format by presence of 'efactor' or 'repetition' fields.
 */
function ensureFSRSMigration() {
    const srs = getSRSData();
    let migrated = false;
    for (const key of Object.keys(srs)) {
        const entry = srs[key];
        // Legacy SM-2 entries have 'efactor' and 'repetition' but no 'stability'
        if (entry.efactor !== undefined && entry.stability === undefined) {
            srs[key] = migrateFromSM2(entry);
            migrated = true;
        }
    }
    if (migrated) {
        saveSRSData(srs);
        console.log('[FSRS-6] Migrated legacy SM-2 entries to FSRS format.');
    }
}

function getDueCards() {
    const srs = getSRSData();
    const today = todayStr();
    return Object.values(srs).filter(e => e.dueDate <= today);
}

// ==================== STREAK ====================

function getStreak() {
    const s = load(STORAGE.STREAK, { count: 0, lastDate: null });
    const today = todayStr();
    const yesterday = addDays(today, -1);
    if (s.lastDate === today || s.lastDate === yesterday) return s.count;
    return 0;
}

function bumpStreak() {
    const s = load(STORAGE.STREAK, { count: 0, lastDate: null });
    const today = todayStr();
    if (s.lastDate === today) return s;
    const yesterday = addDays(today, -1);
    s.count = (s.lastDate === yesterday) ? s.count + 1 : 1;
    s.lastDate = today;
    save(STORAGE.STREAK, s);
    return s;
}

// ==================== ACTIVITY LOG ====================

function logActivity(text) {
    const log = load(STORAGE.ACTIVITY, []);
    log.unshift({ text, time: Date.now() });
    if (log.length > 20) log.length = 20;
    save(STORAGE.ACTIVITY, log);
}

function renderActivity() {
    const log = load(STORAGE.ACTIVITY, []);
    const el = document.getElementById('recent-activity');
    if (log.length === 0) { el.innerHTML = '<p>No activity yet — start learning!</p>'; return; }
    el.innerHTML = log.slice(0, 8).map(e => {
        const ago = timeAgo(e.time);
        return `<div class="flex items-center justify-between py-1.5 border-b border-slate-100 last:border-0"><span>${escapeHTML(e.text)}</span><span class="text-xs text-slate-400 whitespace-nowrap ml-4">${ago}</span></div>`;
    }).join('');
}

function timeAgo(ts) {
    const diff = Date.now() - ts;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
}

// ==================== TAB NAVIGATION ====================

const TABS = ['dashboard', 'units', 'learn', 'review', 'lookup', 'match', 'words'];

function switchTab(tab) {
    TABS.forEach(t => {
        document.getElementById(`view-${t}`).classList.toggle('hidden', t !== tab);
        const btn = document.getElementById(`tab-${t}`);
        if (t === tab) { btn.classList.add('bg-white', 'text-slate-900', 'shadow-sm'); btn.classList.remove('text-slate-500'); }
        else { btn.classList.remove('bg-white', 'text-slate-900', 'shadow-sm'); btn.classList.add('text-slate-500'); }
    });
    // Re-trigger fade
    const view = document.getElementById(`view-${tab}`);
    view.classList.remove('fade-in'); void view.offsetWidth; view.classList.add('fade-in');
    // Tab-specific init
    if (tab === 'dashboard') refreshDashboard();
    if (tab === 'units') renderUnits();
    if (tab === 'review') {
        // Reset to hub view if no active session
        const reviewActive = document.getElementById('review-active');
        const mmActive = document.getElementById('multimodal-active');
        const discActive = document.getElementById('disc-active');
        const isInSession = (reviewActive && !reviewActive.classList.contains('hidden'))
            || (mmActive && !mmActive.classList.contains('hidden'))
            || (discActive && !discActive.classList.contains('hidden'));
        if (!isInSession) {
            document.getElementById('review-complete').classList.add('hidden');
            document.getElementById('review-setup').classList.remove('hidden');
        }
        refreshReviewSetup();
    }
    if (tab === 'match') refreshMatchSetup();
    if (tab === 'words') renderMyWords();
    lucide.createIcons();
}

// ==================== DASHBOARD ====================

function refreshDashboard() {
    const srs = getSRSData();
    const entries = Object.values(srs);
    const today = todayStr();
    const mastered = entries.filter(e => getMasteryInfo(e).level === 'mastered').length;
    const due = entries.filter(e => e.dueDate <= today).length;

    document.getElementById('stat-streak').textContent = getStreak();
    document.getElementById('stat-mastered').textContent = mastered;
    document.getElementById('stat-due').textContent = due;
    document.getElementById('stat-total').textContent = entries.length;
    renderActivity();
}

// ==================== SLEEP-PREP MODE ====================

let sleepMode = load(STORAGE.SLEEP, false);

function applySleepMode() {
    const body = document.getElementById('app-body');
    const toggle = document.getElementById('sleep-toggle');
    const knob = document.getElementById('sleep-knob');
    if (sleepMode) {
        body.classList.add('sleep-mode');
        toggle.classList.add('bg-indigo-600'); toggle.classList.remove('bg-slate-200');
        knob.style.transform = 'translateX(28px)';
    } else {
        body.classList.remove('sleep-mode');
        toggle.classList.remove('bg-indigo-600'); toggle.classList.add('bg-slate-200');
        knob.style.transform = 'translateX(0)';
    }
}

function toggleSleepMode() {
    sleepMode = !sleepMode;
    save(STORAGE.SLEEP, sleepMode);
    applySleepMode();
    showToast(sleepMode ? '🌙 Sleep-Prep Mode ON — low arousal review' : '☀️ Sleep-Prep Mode OFF');
}

// ==================== UNITS VIEW ====================

function renderUnits() {
    const srs = getSRSData();
    const grid = document.getElementById('units-grid');
    grid.innerHTML = UNITS.map(unit => {
        const learned = unit.cards.filter(c => srs[cardKey(unit.id, c.char)]).length;
        const total = unit.cards.length;
        const pct = total > 0 ? Math.round((learned / total) * 100) : 0;
        return `
        <button onclick="openUnit('${unit.id}')" class="cs bg-white rounded-2xl p-6 shadow-sm border border-slate-200/60 hover:shadow-md hover:border-neuro-300 transition-all text-left group">
            <div class="flex items-center gap-3 mb-3">
                <div class="w-12 h-12 rounded-xl ${unit.iconBg} flex items-center justify-center text-2xl chinese-font font-bold ${unit.iconColor}">${unit.radical}</div>
                <div>
                    <h3 class="font-bold text-slate-900">${unit.radicalName} (${unit.radical})</h3>
                    <p class="text-xs text-slate-500">${unit.radicalMeaning}</p>
                </div>
            </div>
            <div class="flex items-center gap-3">
                <div class="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div class="h-full bg-neuro-500 rounded-full transition-all" style="width:${pct}%"></div>
                </div>
                <span class="text-xs font-semibold text-slate-500">${learned}/${total}</span>
            </div>
            <div class="flex flex-wrap gap-2 mt-3">
                ${unit.cards.map(c => {
                    const inSRS = srs[cardKey(unit.id, c.char)];
                    return `<span class="inline-block px-2 py-1 rounded-lg text-sm chinese-font font-semibold ${inSRS ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}">${c.char}</span>`;
                }).join('')}
            </div>
        </button>`;
    }).join('');
}

function openUnit(unitId) {
    const unit = UNITS.find(u => u.id === unitId);
    if (!unit) return;
    currentLearnUnit = unit;
    currentLearnIndex = 0;
    switchTab('learn');
    renderLearnCard();
}

// ==================== DEEP LEARN VIEW ====================

let currentLearnUnit = UNITS[0];
let currentLearnIndex = 0;

function renderLearnCard() {
    const card = currentLearnUnit.cards[currentLearnIndex];
    if (!card) return;

    document.getElementById('learn-progress').textContent = `${currentLearnIndex + 1} / ${currentLearnUnit.cards.length}`;
    document.getElementById('learn-char').textContent = card.char;
    document.getElementById('learn-pinyin').textContent = card.pinyin;
    document.getElementById('learn-pinyin').className = `text-2xl font-semibold tc-${card.tone}`;
    document.getElementById('learn-meaning').textContent = card.meaning;
    document.getElementById('learn-imagen').textContent = card.emoji;
    document.getElementById('learn-radical-info').textContent = `Radical: ${currentLearnUnit.radical} (${currentLearnUnit.radicalName}) — ${currentLearnUnit.radicalMeaning}`;
    document.getElementById('tone-label').textContent = toneLabel(card.tone);

    drawToneSVG('tone-svg', card.tone);

    // Self-reference
    const refs = load(STORAGE.SELF_REF, {});
    const key = cardKey(currentLearnUnit.id, card.char);
    document.getElementById('learn-self-ref').value = refs[key] || '';

    // SRS status
    const srs = getSRSData();
    const inSRS = !!srs[key];
    document.getElementById('btn-add-srs').classList.toggle('hidden', inSRS);
    document.getElementById('learn-already-added').classList.toggle('hidden', !inSRS);

    lucide.createIcons();
}

function learnPrev() {
    if (currentLearnIndex > 0) { currentLearnIndex--; renderLearnCard(); }
}

function learnNext() {
    if (currentLearnIndex < currentLearnUnit.cards.length - 1) { currentLearnIndex++; renderLearnCard(); }
}

function saveSelfRef() {
    const card = currentLearnUnit.cards[currentLearnIndex];
    const key = cardKey(currentLearnUnit.id, card.char);
    const refs = load(STORAGE.SELF_REF, {});
    refs[key] = document.getElementById('learn-self-ref').value.trim();
    save(STORAGE.SELF_REF, refs);
    showToast('Personal link saved — stronger encoding!');
    logActivity(`Saved self-reference for ${card.char}`);
}

function saveReviewSelfRef() {
    if (reviewIndex >= reviewQueue.length) return;
    const entry = reviewQueue[reviewIndex];
    const card = findCardByKey(entry.cardKey);
    if (!card) return;
    const refs = load(STORAGE.SELF_REF, {});
    refs[entry.cardKey] = document.getElementById('review-self-ref').value.trim();
    save(STORAGE.SELF_REF, refs);
    showToast('Memory link saved!');
    logActivity(`Saved memory link for ${card.char}`);
}

function addCurrentToSRS() {
    const card = currentLearnUnit.cards[currentLearnIndex];
    const key = cardKey(currentLearnUnit.id, card.char);
    const srs = getSRSData();
    if (srs[key]) return;
    srs[key] = getDefaultSRSEntry(key);
    saveSRSData(srs);
    renderLearnCard();
    showToast(`${card.char} added to review queue!`);
    logActivity(`Added ${card.char} (${card.meaning}) to SRS`);
}

// ==================== TONE VISUALIZATION (SVG) ====================

const TONE_PATHS = {
    1: 'M 15 25 L 105 25',                           // Flat high
    2: 'M 15 55 Q 60 50 105 20',                     // Rising
    3: 'M 15 30 Q 40 65 60 60 Q 80 55 105 25',      // Dipping
    4: 'M 15 15 Q 60 30 105 65',                     // Falling
    5: 'M 15 45 Q 60 42 105 45',                     // Neutral (flat mid)
};

const TONE_COLORS = { 1: '#ef4444', 2: '#f97316', 3: '#22c55e', 4: '#3b82f6', 5: '#9ca3af' };
const TONE_NAMES = { 1: 'Tone 1 — High Flat', 2: 'Tone 2 — Rising', 3: 'Tone 3 — Dipping', 4: 'Tone 4 — Falling', 5: 'Tone 5 — Neutral' };

function toneLabel(tone) { return TONE_NAMES[tone] || 'Unknown'; }

function drawToneSVG(svgId, tone) {
    const svg = document.getElementById(svgId);
    if (!svg) return;
    const path = TONE_PATHS[tone] || TONE_PATHS[5];
    const color = TONE_COLORS[tone] || TONE_COLORS[5];
    svg.innerHTML = `
        <rect x="0" y="0" width="120" height="80" rx="8" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1"/>
        <line x1="15" y1="15" x2="15" y2="65" stroke="#e2e8f0" stroke-width="0.5" stroke-dasharray="3,3"/>
        <line x1="105" y1="15" x2="105" y2="65" stroke="#e2e8f0" stroke-width="0.5" stroke-dasharray="3,3"/>
        <text x="8" y="12" font-size="7" fill="#94a3b8">High</text>
        <text x="8" y="72" font-size="7" fill="#94a3b8">Low</text>
        <path d="${path}" fill="none" stroke="${color}" stroke-width="3.5" stroke-linecap="round" class="tone-path"/>
        <circle cx="${path.match(/M\s*([\d.]+)/)[1]}" cy="${path.match(/M\s*[\d.]+\s+([\d.]+)/)[1]}" r="4" fill="${color}" opacity="0.6"/>
    `;
}

// ==================== AUDIO ====================

let _audioEl = null;
function getAudioEl() {
    if (!_audioEl) { _audioEl = new Audio(); _audioEl.volume = 1.0; }
    return _audioEl;
}

function playToneAudio() {
    const card = currentLearnUnit.cards[currentLearnIndex];
    if (!card) return;
    speakChinese(card.char);
}

/**
 * Try multiple TTS sources in order, fall back gracefully.
 * Priority: 1. Web Speech API (most reliable, no CORS)
 *           2. Google TTS endpoints (may be blocked)
 */
function speakChinese(text) {
    if (!text) return;

    // Prefer Web Speech API — works locally, no CORS issues
    if ('speechSynthesis' in window) {
        // Use cached voices, refresh if empty
        if (_cachedVoices.length === 0) _cachedVoices = window.speechSynthesis.getVoices();
        const voices = _cachedVoices.length > 0 ? _cachedVoices : window.speechSynthesis.getVoices();
        const zhVoice = voices.find(v => v.lang.startsWith('zh'));

        window.speechSynthesis.cancel();
        const utt = new SpeechSynthesisUtterance(text);
        utt.lang = 'zh-CN';
        utt.rate = 0.85;
        if (zhVoice) utt.voice = zhVoice;
        window.speechSynthesis.speak(utt);
        return;
    }

    // Fallback: try Google TTS audio URLs
    const encoded = encodeURIComponent(text);
    const ttsUrls = [
        `https://translate.googleapis.com/translate_tts?ie=UTF-8&tl=zh-CN&client=gtx&q=${encoded}`,
        `https://translate.google.com/translate_tts?ie=UTF-8&tl=zh-CN&client=tw-ob&q=${encoded}`,
    ];
    tryAudioUrls(ttsUrls, 0, text);
}

function tryAudioUrls(urls, index, fallbackText) {
    if (index >= urls.length) {
        // All URLs failed — use Web Speech API
        speakChineseFallback(fallbackText);
        return;
    }

    const audio = getAudioEl();
    // Clear previous handlers
    audio.oncanplaythrough = null;
    audio.onerror = null;

    audio.onerror = () => {
        tryAudioUrls(urls, index + 1, fallbackText);
    };

    audio.src = urls[index];
    const playPromise = audio.play();
    if (playPromise !== undefined) {
        playPromise.catch(() => {
            tryAudioUrls(urls, index + 1, fallbackText);
        });
    }
}

/** Fallback: browser-native Web Speech API */
function speakChineseFallback(text) {
    if (!('speechSynthesis' in window)) {
        showToast('Audio not available — no TTS source found');
        return;
    }
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = 'zh-CN';
    utt.rate = 0.8;

    const voices = window.speechSynthesis.getVoices();
    const zhVoice = voices.find(v => v.lang.startsWith('zh'));
    if (zhVoice) utt.voice = zhVoice;

    window.speechSynthesis.speak(utt);
}

// Preload voices so they're ready when needed
let _cachedVoices = [];
function _loadVoices() {
    if ('speechSynthesis' in window) {
        _cachedVoices = window.speechSynthesis.getVoices();
    }
}
if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = _loadVoices;
    _loadVoices();
    // Some browsers need a small delay
    setTimeout(_loadVoices, 100);
    setTimeout(_loadVoices, 500);
}

// ==================== ACTIVE RECALL REVIEW ====================

let reviewQueue = [];
let reviewIndex = 0;
let reviewSessionCorrect = 0;
let reviewSessionWrong = 0;
let reviewAnswered = false;
let reviewSimDrillCount = 0;
let pendingSimilarityDrill = null; // { confusables, currentCard, currentEntry }

function refreshReviewSetup() {
    const due = getDueCards();
    const srs = getSRSData();
    const total = Object.keys(srs).length;
    document.getElementById('review-queue-info').textContent = `${due.length} card${due.length !== 1 ? 's' : ''} due for review · ${total} total in queue`;
    document.getElementById('btn-review-due').disabled = due.length === 0;
    document.getElementById('btn-review-all').disabled = total === 0;

    // Pre-Sleep queue count
    const preSleepQueue = getPreSleepQueue(srs);
    const preSleepEl = document.getElementById('presleep-count-badge');
    if (preSleepEl) preSleepEl.textContent = preSleepQueue.length;
    const preSleepBtn = document.getElementById('btn-review-presleep');
    if (preSleepBtn) preSleepBtn.disabled = preSleepQueue.length === 0;

    // Hub mode card counts
    const today = todayStr();
    const dueCount = due.length;
    const prodEl = document.getElementById('hub-production-count');
    if (prodEl) prodEl.textContent = `${dueCount} due`;

    const mmEl = document.getElementById('hub-multimodal-count');
    if (mmEl) mmEl.textContent = `${total} cards`;

    const discPairs = typeof buildDiscriminativePairs === 'function' ? buildDiscriminativePairs(srs) : [];
    const discEl = document.getElementById('hub-disc-count');
    if (discEl) discEl.textContent = `${discPairs.length} pairs`;

    const matchEl = document.getElementById('hub-match-count');
    if (matchEl) matchEl.textContent = `${total} cards`;
}

function startDueReview() {
    switchTab('review');
    setTimeout(() => startReview('due'), 50);
}

/**
 * Start a Pre-Sleep review session: only unstabilized words.
 * Primes hippocampal–neocortical transfer during Slow-Wave Sleep.
 */
function startPreSleepReview() {
    const srs = getSRSData();
    const queue = getPreSleepQueue(srs);
    if (queue.length === 0) { showToast('No unstabilized words to review!'); return; }

    // Auto-enable sleep mode visual
    if (!sleepMode) toggleSleepMode();

    switchTab('review');
    setTimeout(() => startReview('selected', queue), 50);
}

function startReview(mode, customEntries) {
    const srs = getSRSData();
    let entries;
    if (mode === 'due') {
        entries = getDueCards();
    } else if (mode === 'selected' && customEntries) {
        entries = customEntries;
    } else {
        entries = Object.values(srs);
    }
    if (entries.length === 0) { showToast('No cards to review!'); return; }

    // Shuffle
    reviewQueue = shuffle(entries);
    reviewIndex = 0;
    reviewSessionCorrect = 0;
    reviewSessionWrong = 0;
    reviewSimDrillCount = 0;

    document.getElementById('review-setup').classList.add('hidden');
    document.getElementById('review-complete').classList.add('hidden');
    document.getElementById('review-active').classList.remove('hidden');

    showReviewCard();
}

function showReviewCard() {
    if (reviewIndex >= reviewQueue.length) { completeReview(); return; }

    reviewAnswered = false;
    pendingSimilarityDrill = null;
    const entry = reviewQueue[reviewIndex];
    const card = findCardByKey(entry.cardKey);

    if (!card) { reviewIndex++; showReviewCard(); return; }

    // Progress
    document.getElementById('review-progress-text').textContent = `${reviewIndex + 1} / ${reviewQueue.length}`;
    document.getElementById('review-progress-bar').style.width = `${((reviewIndex + 1) / reviewQueue.length) * 100}%`;

    // Prompt
    document.getElementById('review-imagen').textContent = card.emoji;
    document.getElementById('review-meaning').textContent = card.meaning;
    document.getElementById('review-radical-hint').textContent = `Radical: ${card.radical} (${card.radicalName})`;

    // Show Memory Link in prompt phase (if one exists)
    const refs = load(STORAGE.SELF_REF, {});
    const memLink = refs[entry.cardKey] || '';
    const memLinkDisplay = document.getElementById('review-memory-link-display');
    const memLinkText = document.getElementById('review-memory-link-text');
    if (memLink) {
        memLinkText.textContent = memLink;
        memLinkDisplay.classList.remove('hidden');
    } else {
        memLinkDisplay.classList.add('hidden');
    }

    // Show retrievability bar
    const rBarContainer = document.getElementById('review-retrievability-bar');
    if (entry.stability > 0 && entry.lastReview) {
        const r = getCardRetrievability(entry);
        const rPct = Math.round(r * 100);
        document.getElementById('review-r-value').textContent = `R = ${rPct}%`;
        document.getElementById('review-r-fill').style.width = `${rPct}%`;
        rBarContainer.classList.remove('hidden');
    } else {
        rBarContainer.classList.add('hidden');
    }

    // Hide answer
    document.getElementById('review-answer-display').classList.add('hidden');
    document.getElementById('review-srs-buttons').classList.add('hidden');
    document.getElementById('btn-submit-answer').classList.remove('hidden');

    // Clear & focus input
    const input = document.getElementById('review-input');
    input.value = '';
    input.disabled = false;
    input.classList.remove('border-green-500', 'border-red-500', 'bg-green-50', 'bg-red-50');
    input.classList.add('border-slate-200');
    setTimeout(() => input.focus(), 100);

    lucide.createIcons();
}

function submitReviewAnswer() {
    if (reviewAnswered) return;
    reviewAnswered = true;

    const entry = reviewQueue[reviewIndex];
    const card = findCardByKey(entry.cardKey);
    if (!card) return;

    const input = document.getElementById('review-input');
    const userAnswer = input.value.trim().toLowerCase();
    const correctAnswer = card.pinyinInput.toLowerCase();

    // Normalize: also accept toned pinyin like "zhī" → "zhi1"
    const isCorrect = userAnswer === correctAnswer || normalizePinyinInput(userAnswer) === correctAnswer;

    if (isCorrect) {
        reviewSessionCorrect++;
        input.classList.remove('border-slate-200');
        input.classList.add('border-green-500', 'bg-green-50');
    } else {
        reviewSessionWrong++;
        input.classList.remove('border-slate-200');
        input.classList.add('border-red-500', 'bg-red-50', 'shake');
    }

    input.disabled = true;

    // Show answer
    document.getElementById('review-char-display').textContent = card.char;
    document.getElementById('review-pinyin-display').textContent = card.pinyin;
    document.getElementById('review-pinyin-display').className = `text-lg font-semibold tc-${card.tone}`;
    drawToneSVG('review-tone-svg', card.tone);
    document.getElementById('review-answer-display').classList.remove('hidden');

    // Radical breakdown on reveal
    const radicalDetail = document.getElementById('review-radical-detail');
    if (card.radical) {
        radicalDetail.textContent = `${card.radical} = ${card.radicalName} — semantic link to ${card.radicalName.toLowerCase()}-related concepts`;
    } else {
        radicalDetail.textContent = 'Custom word — no radical grouping assigned';
    }

    // Load existing memory link
    const refs = load(STORAGE.SELF_REF, {});
    document.getElementById('review-self-ref').value = refs[entry.cardKey] || '';

    // Show SRS buttons with interval previews
    document.getElementById('review-srs-buttons').classList.remove('hidden');
    document.getElementById('btn-submit-answer').classList.add('hidden');

    // Calculate and show next-interval preview for each grade
    showIntervalPreviews(entry);

    // Check for confusable characters (Similarity Alert)
    const srs = getSRSData();
    const confusables = findConfusables(card.char, srs);
    if (confusables.length > 0) {
        // Store pending drill — will trigger after grading
        pendingSimilarityDrill = { confusables, currentCard: card, currentEntry: entry };
    }

    // Speak
    speakChinese(card.char);

    lucide.createIcons();
}

/**
 * Show interval previews under each grade button.
 * Simulates what would happen for each grade choice.
 */
function showIntervalPreviews(entry) {
    const gradeLabels = [
        { id: 'preview-again', grade: 1 },
        { id: 'preview-hard',  grade: 2 },
        { id: 'preview-good',  grade: 3 },
        { id: 'preview-easy',  grade: 4 },
    ];
    for (const { id, grade } of gradeLabels) {
        const el = document.getElementById(id);
        if (!el) continue;
        const simulated = processFSRS(entry, grade);
        const days = simulated.interval;
        el.textContent = days < 1 ? '<1d' : days < 30 ? `${days}d` : days < 365 ? `${Math.round(days / 30)}mo` : `${(days / 365).toFixed(1)}y`;
    }
}

function rateSRS(grade) {
    const entry = reviewQueue[reviewIndex];
    const srs = getSRSData();
    let updated = processSRS(entry, grade);

    // Apply production stability bonus when in production mode
    if (typeof currentHubMode !== 'undefined' && (currentHubMode === 'production' || currentHubMode === null)) {
        const productionBonus = 1 + (FSRS_WEIGHTS[16] || 0);
        updated.stability = updated.stability * productionBonus;
        updated.interval = Math.max(1, Math.round(calcInterval(updated.stability, 0.9)));
        updated.dueDate = addDays(todayStr(), updated.interval);
    }

    srs[entry.cardKey] = updated;
    saveSRSData(srs);

    // Check if a similarity drill should fire BEFORE moving to next card
    if (pendingSimilarityDrill) {
        showSimilarityDrill(pendingSimilarityDrill);
        return;
    }

    reviewIndex++;
    showReviewCard();
}

// ==================== SIMILARITY DRILL ====================

function showSimilarityDrill(drillData) {
    reviewSimDrillCount++;
    const { confusables, currentCard } = drillData;

    // Pick the first confusable for the drill
    const confusable = confusables[0];
    const confusableCard = findCardByKey(confusable.cardKey);

    const overlay = document.getElementById('similarity-drill');
    overlay.classList.remove('hidden');

    document.getElementById('sim-drill-prompt').textContent = `Which character means: "${currentCard.meaning}"?`;
    document.getElementById('sim-drill-hint').textContent = confusable.description;

    // Randomize order of the two cards
    const pair = shuffle([
        { char: currentCard.char, pinyin: currentCard.pinyin, meaning: currentCard.meaning, isCorrect: true },
        { char: confusableCard ? confusableCard.char : confusable.char, pinyin: confusableCard ? confusableCard.pinyin : '—', meaning: confusableCard ? confusableCard.meaning : '—', isCorrect: false },
    ]);

    const cardsContainer = document.getElementById('sim-drill-cards');
    cardsContainer.innerHTML = pair.map((p, i) => `
        <button class="sim-card bg-white border-2 border-slate-200 hover:border-neuro-400" id="sim-card-${i}"
                onclick="handleSimDrillChoice(${i}, ${p.isCorrect})">
            <p class="chinese-font text-5xl font-black text-slate-900 mb-2">${escapeHTML(p.char)}</p>
            <p class="text-sm text-slate-400">${escapeHTML(p.pinyin)}</p>
        </button>
    `).join('');

    document.getElementById('sim-drill-feedback').classList.add('hidden');
    document.getElementById('btn-sim-continue').classList.add('hidden');

    lucide.createIcons();
}

function handleSimDrillChoice(index, isCorrect) {
    const card0 = document.getElementById('sim-card-0');
    const card1 = document.getElementById('sim-card-1');

    // Disable further clicks
    card0.onclick = null;
    card1.onclick = null;
    card0.style.pointerEvents = 'none';
    card1.style.pointerEvents = 'none';

    const clicked = document.getElementById(`sim-card-${index}`);
    const other = document.getElementById(`sim-card-${1 - index}`);

    const feedback = document.getElementById('sim-drill-feedback');
    feedback.classList.remove('hidden');

    if (isCorrect) {
        clicked.classList.add('sim-correct');
        feedback.className = 'mb-4 py-3 px-4 rounded-xl text-sm font-bold bg-green-50 text-green-700 border border-green-200';
        feedback.textContent = '✓ Correct! You distinguished the confusable pair.';
    } else {
        clicked.classList.add('sim-wrong');
        other.classList.add('sim-correct');
        feedback.className = 'mb-4 py-3 px-4 rounded-xl text-sm font-bold bg-red-50 text-red-700 border border-red-200';
        feedback.textContent = '✗ Wrong — study the difference between these two characters.';
    }

    document.getElementById('btn-sim-continue').classList.remove('hidden');
}

function dismissSimilarityDrill() {
    document.getElementById('similarity-drill').classList.add('hidden');
    pendingSimilarityDrill = null;
    reviewIndex++;
    showReviewCard();
}

function completeReview() {
    bumpStreak();
    logActivity(`Reviewed ${reviewSessionCorrect + reviewSessionWrong} cards (${reviewSessionCorrect} correct)`);

    document.getElementById('review-active').classList.add('hidden');
    document.getElementById('review-complete').classList.remove('hidden');
    document.getElementById('sess-mode-label').textContent = currentHubMode === 'production' ? '✍️ Production Master' : '✍️ Active Recall';
    document.getElementById('sess-correct').textContent = reviewSessionCorrect;
    document.getElementById('sess-wrong').textContent = reviewSessionWrong;
    document.getElementById('sess-total').textContent = reviewSessionCorrect + reviewSessionWrong;

    // FSRS-6 session stats
    const srs = getSRSData();
    const reviewedKeys = reviewQueue.map(e => e.cardKey);
    let totalS = 0, totalD = 0, count = 0;
    for (const key of reviewedKeys) {
        const entry = srs[key];
        if (entry) {
            totalS += entry.stability || 0;
            totalD += entry.difficulty || 0;
            count++;
        }
    }
    document.getElementById('sess-avg-stability').textContent = count > 0 ? `${(totalS / count).toFixed(1)} days` : '—';
    document.getElementById('sess-avg-difficulty').textContent = count > 0 ? `${(totalD / count).toFixed(1)} / 10` : '—';
    document.getElementById('sess-sim-drills').textContent = reviewSimDrillCount;

    lucide.createIcons();
}

function exitReview() {
    currentHubMode = null;
    document.getElementById('review-active').classList.add('hidden');
    document.getElementById('multimodal-active').classList.add('hidden');
    document.getElementById('disc-active').classList.add('hidden');
    document.getElementById('review-setup').classList.remove('hidden');
    document.getElementById('review-complete').classList.add('hidden');
    refreshReviewSetup();
}

/**
 * Find a card object from its SRS key.
 * Key format: "unitId:char" for unit cards, "custom:char" for lookup-added.
 */
function findCardByKey(key) {
    const [source, char] = key.split(':');
    // Check units
    for (const unit of UNITS) {
        if (unit.id === source) {
            const c = unit.cards.find(cd => cd.char === char);
            if (c) return { ...c, radical: unit.radical, radicalName: unit.radicalName };
        }
    }
    // Check custom cards
    const custom = load(STORAGE.CUSTOM, []);
    const cc = custom.find(c => c.char === char);
    if (cc) return { ...cc, radical: '', radicalName: 'Custom' };
    return null;
}

// ==================== PINYIN INPUT NORMALIZATION ====================

/**
 * Convert tone-marked pinyin (e.g. "zhī") to numbered form (e.g. "zhi1").
 * Simple heuristic for common vowels.
 */
function normalizePinyinInput(input) {
    const toneMap = {
        'ā': 'a1', 'á': 'a2', 'ǎ': 'a3', 'à': 'a4',
        'ē': 'e1', 'é': 'e2', 'ě': 'e3', 'è': 'e4',
        'ī': 'i1', 'í': 'i2', 'ǐ': 'i3', 'ì': 'i4',
        'ō': 'o1', 'ó': 'o2', 'ǒ': 'o3', 'ò': 'o4',
        'ū': 'u1', 'ú': 'u2', 'ǔ': 'u3', 'ù': 'u4',
        'ǖ': 'v1', 'ǘ': 'v2', 'ǚ': 'v3', 'ǜ': 'v4',
    };
    let tone = '5';
    let result = input;
    for (const [mark, replacement] of Object.entries(toneMap)) {
        if (result.includes(mark)) {
            const letter = replacement[0];
            tone = replacement[1];
            result = result.replace(mark, letter);
            break;
        }
    }
    return result + tone;
}

// ==================== TRANSLATION API (Lookup) ====================

function containsChinese(text) { return /[\u4e00-\u9fff]/.test(text); }

async function translateText(text, from, to) {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${from}|${to}`;
    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        return data;
    } catch (err) { console.error('Translation error:', err); return null; }
}

/**
 * Clean translation text:
 * - Decode HTML entities (&#10; &#x27; &amp; etc.)
 * - Strip newlines and excessive whitespace
 * - Remove non-printable chars
 */
function cleanTranslation(text) {
    if (!text) return '';
    // Decode HTML entities via a temporary element
    const el = document.createElement('textarea');
    el.innerHTML = text;
    let cleaned = el.value;
    // Collapse newlines, tabs, multiple spaces
    cleaned = cleaned.replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
    return cleaned;
}

/**
 * Extract only Chinese characters from a string, removing punctuation,
 * latin text, numbers, and symbols.
 */
function extractChinese(text) {
    if (!text) return '';
    return text.replace(/[^\u4e00-\u9fff\u3400-\u4dbf]/g, '');
}

// Pinyin map for lookup-added words
const PINYIN_MAP = {
    '的':'de','一':'yī','是':'shì','不':'bù','了':'le','人':'rén','我':'wǒ','在':'zài','有':'yǒu','他':'tā',
    '这':'zhè','中':'zhōng','大':'dà','来':'lái','上':'shàng','国':'guó','个':'gè','到':'dào','说':'shuō','们':'men',
    '为':'wèi','子':'zǐ','和':'hé','你':'nǐ','地':'dì','出':'chū','会':'huì','时':'shí','要':'yào','也':'yě',
    '就':'jiù','女':'nǚ','那':'nà','得':'de','于':'yú','着':'zhe','下':'xià','自':'zì','之':'zhī','年':'nián',
    '过':'guò','发':'fā','后':'hòu','作':'zuò','里':'lǐ','用':'yòng','道':'dào','行':'xíng','所':'suǒ','然':'rán',
    '家':'jiā','种':'zhǒng','事':'shì','成':'chéng','方':'fāng','多':'duō','经':'jīng','么':'me','去':'qù','法':'fǎ',
    '学':'xué','如':'rú','都':'dōu','同':'tóng','现':'xiàn','当':'dāng','没':'méi','动':'dòng','面':'miàn','起':'qǐ',
    '看':'kàn','定':'dìng','天':'tiān','分':'fēn','还':'hái','进':'jìn','好':'hǎo','小':'xiǎo','部':'bù','其':'qí',
    '些':'xiē','主':'zhǔ','样':'yàng','理':'lǐ','心':'xīn','她':'tā','本':'běn','前':'qián','开':'kāi','但':'dàn',
    '因':'yīn','只':'zhǐ','从':'cóng','想':'xiǎng','实':'shí','日':'rì','军':'jūn','者':'zhě','意':'yì','无':'wú',
    '力':'lì','它':'tā','与':'yǔ','长':'cháng','把':'bǎ','机':'jī','十':'shí','民':'mín','公':'gōng',
    '已':'yǐ','工':'gōng','使':'shǐ','情':'qíng','明':'míng','性':'xìng','知':'zhī','全':'quán','三':'sān',
    '又':'yòu','关':'guān','点':'diǎn','正':'zhèng','业':'yè','外':'wài','两':'liǎng','高':'gāo','间':'jiān',
    '问':'wèn','很':'hěn','最':'zuì','重':'zhòng','物':'wù','手':'shǒu','向':'xiàng',
    '头':'tóu','文':'wén','体':'tǐ','美':'měi','见':'jiàn','被':'bèi','什':'shén',
    '二':'èr','等':'děng','新':'xīn','己':'jǐ','身':'shēn','果':'guǒ','加':'jiā',
    '西':'xī','月':'yuè','话':'huà','合':'hé','回':'huí','内':'nèi','信':'xìn',
    '老':'lǎo','给':'gěi','世':'shì','位':'wèi','次':'cì','门':'mén',
    '先':'xiān','海':'hǎi','通':'tōng','教':'jiào','儿':'ér','东':'dōng','声':'shēng',
    '立':'lì','及':'jí','比':'bǐ','水':'shuǐ','名':'míng','真':'zhēn',
    '走':'zǒu','各':'gè','入':'rù','几':'jǐ','口':'kǒu','认':'rèn','平':'píng',
    '气':'qì','活':'huó','别':'bié','打':'dǎ','变':'biàn','四':'sì',
    '电':'diàn','数':'shù','安':'ān','少':'shǎo','报':'bào','才':'cái',
    '反':'fǎn','受':'shòu','太':'tài','量':'liàng','再':'zài','感':'gǎn','做':'zuò',
    '接':'jiē','必':'bì','场':'chǎng','件':'jiàn','计':'jì','管':'guǎn','期':'qī','市':'shì',
    '山':'shān','金':'jīn','指':'zhǐ','许':'xǔ','区':'qū','保':'bǎo',
    '队':'duì','空':'kōng','马':'mǎ',
    '科':'kē','五':'wǔ','眼':'yǎn','书':'shū','听':'tīng','白':'bái',
    '光':'guāng','放':'fàng','难':'nán',
    '思':'sī','王':'wáng','完':'wán','色':'sè','路':'lù','记':'jì',
    '南':'nán','品':'pǐn','住':'zhù',
    '死':'sǐ','该':'gāi','交':'jiāo','万':'wàn',
    '觉':'jué','师':'shī','清':'qīng','今':'jīn',
    '让':'ràng','带':'dài','争':'zhēng','运':'yùn','笑':'xiào',
    '飞':'fēi','风':'fēng','步':'bù','改':'gǎi','收':'shōu',
    '每':'měi','车':'chē','亲':'qīn','快':'kuài',
    '办':'bàn','往':'wǎng','元':'yuán','英':'yīng',
    '近':'jìn','失':'shī',
    '远':'yuǎn','叫':'jiào',
    '花':'huā','吃':'chī','喝':'hē','茶':'chá','饭':'fàn','菜':'cài','鱼':'yú','肉':'ròu','米':'mǐ',
    '酒':'jiǔ','买':'mǎi','卖':'mài','钱':'qián','块':'kuài','谢':'xiè','请':'qǐng','对':'duì','错':'cuò',
    '早':'zǎo','晚':'wǎn','午':'wǔ','哪':'nǎ','谁':'shuí','吗':'ma','妈':'mā',
    '爸':'bà','哥':'gē','姐':'jiě','弟':'dì','妹':'mèi','朋':'péng','友':'yǒu','爱':'ài',
    '累':'lèi','忙':'máng','慢':'màn','冷':'lěng','饿':'è','渴':'kě','病':'bìng','痛':'tòng','药':'yào','医':'yī',
    '左':'zuǒ','右':'yòu',
    '低':'dī','短':'duǎn',
    '深':'shēn','轻':'qīng',
    '新':'xīn','旧':'jiù',
    '黑':'hēi','红':'hóng','黄':'huáng','绿':'lǜ','蓝':'lán',
    '春':'chūn','夏':'xià','秋':'qiū','冬':'dōng','雨':'yǔ','雪':'xuě','云':'yún','星':'xīng','阳':'yáng',
    '河':'hé','湖':'hú','树':'shù','草':'cǎo','鸟':'niǎo',
    '狗':'gǒu','猫':'māo','牛':'niú','羊':'yáng','鸡':'jī','猪':'zhū',
    '桌':'zhuō','椅':'yǐ','床':'chuáng','窗':'chuāng','灯':'dēng','楼':'lóu','房':'fáng',
    '站':'zhàn','坐':'zuò','跑':'pǎo','跳':'tiào','唱':'chàng','画':'huà','写':'xiě',
    '读':'dú','懂':'dǒng','帮':'bāng',
    '送':'sòng','拿':'ná','穿':'chuān','洗':'xǐ','玩':'wán',
    '睡':'shuì','起':'qǐ','找':'zhǎo',
    '哭':'kū','喜':'xǐ','欢':'huān',
    '忘':'wàng','希':'xī','望':'wàng','需':'xū','能':'néng','可':'kě','应':'yīng','须':'xū',
    '您':'nín','谢谢':'xièxie','你好':'nǐhǎo','再见':'zàijiàn',
    '什么':'shénme','怎么':'zěnme','为什么':'wèishénme',
    '可以':'kěyǐ','应该':'yīnggāi','需要':'xūyào','喜欢':'xǐhuān','知道':'zhīdào',
    '觉得':'juéde','希望':'xīwàng','高兴':'gāoxìng','开心':'kāixīn','漂亮':'piàoliang',
    '简单':'jiǎndān','容易':'róngyì','有趣':'yǒuqù',
    '好吃':'hǎochī','好看':'hǎokàn','欢迎':'huānyíng','加油':'jiāyóu',
    '图书馆':'túshūguǎn','打车':'dǎchē','出租车':'chūzūchē','火车站':'huǒchēzhàn',
    '飞机场':'fēijīchǎng','公共汽车':'gōnggòngqìchē','地铁':'dìtiě','银行':'yínháng',
    '医院':'yīyuàn','学校':'xuéxiào','超市':'chāoshì','饭店':'fàndiàn','宾馆':'bīnguǎn',
    '公司':'gōngsī','咖啡':'kāfēi','电脑':'diànnǎo','手机':'shǒujī','电视':'diànshì',
    '电影':'diànyǐng','音乐':'yīnyuè','时候':'shíhou','时间':'shíjiān','昨天':'zuótiān',
    '明天':'míngtiān','今天':'jīntiān','星期':'xīngqī','周末':'zhōumò','生日':'shēngrì',
    '工作':'gōngzuò','学生':'xuésheng','老师':'lǎoshī','同学':'tóngxué','朋友':'péngyou',
    '先生':'xiānsheng','小姐':'xiǎojiě','孩子':'háizi','女人':'nǚrén','男人':'nánrén',
    '东西':'dōngxi','衣服':'yīfu','水果':'shuǐguǒ','苹果':'píngguǒ','西瓜':'xīguā',
    '可能':'kěnéng','已经':'yǐjīng','一起':'yīqǐ','非常':'fēicháng','特别':'tèbié',
    '一下':'yīxià','一点':'yīdiǎn','有点':'yǒudiǎn','比较':'bǐjiào','越来越':'yuèláiyuè',
    '虽然':'suīrán','但是':'dànshì','因为':'yīnwèi','所以':'suǒyǐ','如果':'rúguǒ',
    '或者':'huòzhě','还是':'háishi','而且':'érqiě','不过':'búguò','然后':'ránhòu',
    '告诉':'gàosu','觉得':'juéde','认为':'rènwéi','相信':'xiāngxìn','担心':'dānxīn',
    '准备':'zhǔnbèi','打算':'dǎsuàn','决定':'juédìng','开始':'kāishǐ','结束':'jiéshù',
    '问题':'wèntí','答案':'dá\'àn','考试':'kǎoshì','练习':'liànxí','作业':'zuòyè',
    '生活':'shēnghuó','健康':'jiànkāng','运动':'yùndòng','旅游':'lǚyóu','散步':'sànbù',
    // Extra single characters commonly missing
    '图':'tú','馆':'guǎn','故':'gù','租':'zū','火':'huǒ','银':'yín',
    '院':'yuàn','校':'xiào','超':'chāo','宾':'bīn','司':'sī','脑':'nǎo',
    '视':'shì','影':'yǐng','乐':'lè','候':'hòu','昨':'zuó','周':'zhōu',
    '末':'mò','男':'nán','衣':'yī','服':'fú','苹':'píng','瓜':'guā',
    '非':'fēi','常':'cháng','特':'tè','虽':'suī','或':'huò','而':'ér',
    '且':'qiě','告':'gào','诉':'sù','信':'xìn','担':'dān','准':'zhǔn',
    '备':'bèi','算':'suàn','决':'jué','始':'shǐ','结':'jié','束':'shù',
    '题':'tí','案':'àn','考':'kǎo','练':'liàn','业':'yè','健':'jiàn',
    '康':'kāng','旅':'lǚ','游':'yóu','散':'sàn',
    '岁':'suì','百':'bǎi','千':'qiān','零':'líng','号':'hào',
    '第':'dì','层':'céng','条':'tiáo','张':'zhāng','双':'shuāng','件':'jiàn',
    '瓶':'píng','杯':'bēi','碗':'wǎn','盘':'pán','筷':'kuài',
    '刀':'dāo','叉':'chā','勺':'sháo',
    '米饭':'mǐfàn','面条':'miàntiáo','包子':'bāozi','饺子':'jiǎozi','面包':'miànbāo',
    '牛奶':'niúnǎi','果汁':'guǒzhī','咖啡':'kāfēi',
    '面':'miàn','条':'tiáo','包':'bāo','奶':'nǎi','汁':'zhī',
    '猪肉':'zhūròu','牛肉':'niúròu','鸡肉':'jīròu',
    '鸡蛋':'jīdàn','蛋':'dàn','豆':'dòu','腐':'fǔ','豆腐':'dòufu',
    '厕所':'cèsuǒ','厕':'cè',
    '热':'rè','暖':'nuǎn','凉':'liáng','干':'gān','湿':'shī',
    '胖':'pàng','瘦':'shòu','高':'gāo','矮':'ǎi','年轻':'niánqīng','年纪':'niánjì',
    '聪明':'cōngming','笨':'bèn','懒':'lǎn','勤':'qín',
    '容':'róng','易':'yì','简':'jiǎn','单':'dān','复':'fù','杂':'zá',
    '复杂':'fùzá','危险':'wēixiǎn','安全':'ānquán',
    '危':'wēi','险':'xiǎn','全':'quán',
    '重要':'zhòngyào','必须':'bìxū','应该':'yīnggāi',
    '着急':'zháojí','急':'jí','紧':'jǐn','松':'sōng',
    '舒':'shū','适':'shì','舒服':'shūfu',
    '聪':'cōng',
};

function toPinyin(chinese) {
    if (!chinese) return '';
    // Strip anything that isn't a Chinese character first
    const chars = chinese.replace(/[^\u4e00-\u9fff\u3400-\u4dbf]/g, '');
    if (!chars) return '';
    let result = [], i = 0;
    while (i < chars.length) {
        let matched = false;
        // Try multi-char compounds first (up to 3), then single char
        for (let len = 3; len >= 1; len--) {
            const slice = chars.substring(i, i + len);
            if (PINYIN_MAP[slice]) { result.push(PINYIN_MAP[slice]); i += len; matched = true; break; }
        }
        if (!matched) {
            // Character not in our map — skip it rather than outputting hanzi
            i++;
        }
    }
    return result.join(' ').replace(/\s+/g, ' ').trim();
}

function guessTone(pinyin) {
    // Detect tone from marked pinyin
    const marks = { 'ā':1,'á':2,'ǎ':3,'à':4,'ē':1,'é':2,'ě':3,'è':4,'ī':1,'í':2,'ǐ':3,'ì':4,'ō':1,'ó':2,'ǒ':3,'ò':4,'ū':1,'ú':2,'ǔ':3,'ù':4,'ǖ':1,'ǘ':2,'ǚ':3,'ǜ':4 };
    for (const ch of pinyin) { if (marks[ch]) return marks[ch]; }
    return 5;
}

function makePinyinInput(pinyin) {
    // Convert toned pinyin to numbered form
    return normalizePinyinInput(pinyin.split(' ')[0].toLowerCase());
}

// ==================== LOOKUP & BATCH ADD ====================

let lookupResults = [];

function setLookupStatus(type, message) {
    const el = document.getElementById('lookup-status');
    el.classList.remove('hidden');
    const styles = { loading: 'bg-blue-50 text-blue-700', error: 'bg-red-50 text-red-700', success: 'bg-green-50 text-green-700' };
    el.className = `mt-4 flex items-center gap-2 text-sm px-4 py-3 rounded-xl ${styles[type] || ''}`;
    const icons = { loading: '<svg class="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"/><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>', error: '⚠️', success: '✅' };
    el.innerHTML = `${icons[type] || ''} ${message}`;
}

function hideLookupResults() {
    document.getElementById('lookup-results').classList.add('hidden');
    document.getElementById('lookup-results-list').innerHTML = '';
    lookupResults = [];
}

async function lookupWord() {
    const raw = document.getElementById('lookup-input').value.trim();
    if (!raw) return;
    hideLookupResults();
    lookupResults = [];

    const queries = raw.split(/[,，]/).map(s => s.trim()).filter(Boolean);
    if (queries.length === 0) return;
    setLookupStatus('loading', `Looking up ${queries.length} word${queries.length > 1 ? 's' : ''}…`);

    const tasks = queries.map(async q => {
        const isChinese = containsChinese(q);
        const from = isChinese ? 'zh' : 'en', to = isChinese ? 'en' : 'zh';
        try {
            const data = await translateText(q, from, to);
            if (!data) return [];
            const items = [], seen = new Set();
            if (data.matches) {
                for (const m of data.matches) {
                    let t = cleanTranslation(m.translation);
                    if (!t || seen.has(t.toLowerCase())) continue;
                    seen.add(t.toLowerCase());
                    // For en→zh: extract only Chinese chars for the char field
                    let chinese, english;
                    if (isChinese) {
                        chinese = extractChinese(q) || q;
                        english = t;
                    } else {
                        chinese = extractChinese(t);
                        english = q;
                    }
                    if (!chinese) continue; // skip if no Chinese characters extracted
                    const pinyin = toPinyin(chinese);
                    items.push({ chinese, pinyin, english: cleanTranslation(english), query: q, tone: guessTone(pinyin), pinyinInput: makePinyinInput(pinyin) });
                }
            }
            if (items.length === 0 && data.responseData?.translatedText) {
                let t = cleanTranslation(data.responseData.translatedText);
                let chinese, english;
                if (isChinese) {
                    chinese = extractChinese(q) || q;
                    english = t;
                } else {
                    chinese = extractChinese(t);
                    english = q;
                }
                if (chinese) {
                    const pinyin = toPinyin(chinese);
                    items.push({ chinese, pinyin, english: cleanTranslation(english), query: q, tone: guessTone(pinyin), pinyinInput: makePinyinInput(pinyin) });
                }
            }
            return items;
        } catch { return []; }
    });

    const allResults = await Promise.all(tasks);
    const globalSeen = new Set();
    const srs = getSRSData();
    for (const group of allResults) {
        for (const item of group) {
            const key = item.chinese + '||' + item.english.toLowerCase();
            if (globalSeen.has(key)) continue;
            globalSeen.add(key);
            const alreadyAdded = !!srs[`custom:${item.chinese}`] || Object.keys(srs).some(k => k.endsWith(':' + item.chinese));
            lookupResults.push({ ...item, checked: false, alreadyAdded });
        }
    }

    if (lookupResults.length === 0) { setLookupStatus('error', 'No translations found.'); return; }

    // Auto-check best result per query
    const auto = new Set();
    for (const r of lookupResults) { if (!auto.has(r.query) && !r.alreadyAdded) { r.checked = true; auto.add(r.query); } }

    setLookupStatus('success', `Found ${lookupResults.length} result${lookupResults.length > 1 ? 's' : ''} — tick and add`);
    renderLookupResults();
}

function renderLookupResults() {
    const container = document.getElementById('lookup-results');
    const list = document.getElementById('lookup-results-list');
    container.classList.remove('hidden');
    list.innerHTML = lookupResults.map((r, i) => {
        const disabled = r.alreadyAdded, op = disabled ? 'opacity-50' : '';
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

function toggleLookupItem(i, checked) { if (lookupResults[i]) lookupResults[i].checked = checked; updateLookupSelectionUI(); }

function toggleLookupSelectAll() {
    const checked = document.getElementById('lookup-select-all').checked;
    lookupResults.forEach(r => { if (!r.alreadyAdded) r.checked = checked; });
    renderLookupResults();
    document.getElementById('lookup-select-all').checked = checked;
}

function updateLookupSelectionUI() {
    const count = lookupResults.filter(r => r.checked && !r.alreadyAdded).length;
    document.getElementById('lookup-selected-count').textContent = `${count} selected`;
    document.getElementById('btn-add-selected').disabled = count === 0;
    const avail = lookupResults.filter(r => !r.alreadyAdded);
    const sa = document.getElementById('lookup-select-all');
    sa.checked = avail.length > 0 && avail.every(r => r.checked);
    sa.indeterminate = avail.some(r => r.checked) && !avail.every(r => r.checked);
}

function addSelectedLookupWords() {
    const toAdd = lookupResults.filter(r => r.checked && !r.alreadyAdded);
    if (toAdd.length === 0) return;

    const srs = getSRSData();
    const custom = load(STORAGE.CUSTOM, []);
    let count = 0;

    for (const r of toAdd) {
        const key = `custom:${r.chinese}`;
        if (srs[key]) continue;
        // Add to SRS
        srs[key] = getDefaultSRSEntry(key);
        // Add to custom cards store
        custom.push({
            char: r.chinese, pinyin: r.pinyin, pinyinInput: r.pinyinInput || makePinyinInput(r.pinyin),
            tone: r.tone || guessTone(r.pinyin), meaning: r.english, emoji: '📝', example: '',
            radical: '', radicalName: 'Custom',
        });
        count++;
    }

    saveSRSData(srs);
    save(STORAGE.CUSTOM, custom);

    lookupResults.forEach(r => { if (r.checked) { r.alreadyAdded = true; r.checked = false; } });
    renderLookupResults();

    logActivity(`Added ${count} word${count > 1 ? 's' : ''} from lookup`);
    showToast(`${count} word${count > 1 ? 's' : ''} added to review queue!`);
}

// ==================== UTILITIES ====================

function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
}

let toastTimer = null;
function showToast(message) {
    const toast = document.getElementById('toast');
    document.getElementById('toast-message').textContent = message;
    toast.classList.remove('translate-y-20', 'opacity-0');
    toast.classList.add('translate-y-0', 'opacity-100');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.classList.add('translate-y-20', 'opacity-0'); toast.classList.remove('translate-y-0', 'opacity-100'); }, 2500);
}

// ==================== MATCH GAME ====================

let matchMode = 'pinyin'; // pinyin | hanzi | english | link
let matchCards = [];       // cards in play this round
let matchState = {};       // { [index]: 'open' | 'matched' | 'locked' }
let matchCorrect = 0;
let matchLocked = 0;
let matchCountdownTimer = null;

const POSTIT_COLORS = ['postit-yellow', 'postit-blue', 'postit-green', 'postit-pink'];

function setMatchMode(mode) {
    matchMode = mode;
    ['pinyin', 'hanzi', 'english', 'link'].forEach(m => {
        const btn = document.getElementById(`match-mode-${m}`);
        if (m === mode) { btn.classList.add('border-neuro-500', 'bg-neuro-50', 'text-neuro-700'); btn.classList.remove('border-slate-200', 'text-slate-500'); }
        else { btn.classList.remove('border-neuro-500', 'bg-neuro-50', 'text-neuro-700'); btn.classList.add('border-slate-200', 'text-slate-500'); }
    });
}

function refreshMatchSetup() {
    const srs = getSRSData();
    const total = Object.keys(srs).length;
    const allUnit = getAllCards().length;
    document.getElementById('match-card-count').textContent = `${total} cards in SRS · ${allUnit} total available`;
    document.getElementById('btn-start-match').disabled = allUnit === 0;
}

function getMatchLabel(card) {
    const selfRefs = load(STORAGE.SELF_REF, {});
    const key = card._srsKey || cardKey(card.unitId || 'custom', card.char);
    switch (matchMode) {
        case 'pinyin': return card.pinyin;
        case 'hanzi': return card.char;
        case 'english': return card.meaning;
        case 'link': return selfRefs[key] || card.meaning; // fallback to meaning if no link
        default: return card.pinyin;
    }
}

function startMatchGame() {
    // Gather cards: prefer SRS cards, pad with unit cards
    const srs = getSRSData();
    const srsKeys = Object.keys(srs);
    const all = getAllCards();
    let pool = [];

    // First add all SRS cards
    for (const key of srsKeys) {
        const c = findCardByKey(key);
        if (c) pool.push({ ...c, _srsKey: key });
    }
    // Pad from units if needed
    if (pool.length < 6) {
        for (const c of all) {
            const k = cardKey(c.unitId, c.char);
            if (!srs[k]) pool.push({ ...c, _srsKey: k });
            if (pool.length >= 20) break;
        }
    }

    // Cap at a reasonable grid
    pool = shuffle(pool);
    const maxCards = Math.min(pool.length, 20);
    // Choose a nice grid: try to be square-ish
    const count = maxCards < 4 ? Math.max(pool.length, 1) : maxCards;
    matchCards = pool.slice(0, count);
    matchCorrect = 0;
    matchLocked = 0;
    matchState = {};
    matchCards.forEach((_, i) => matchState[i] = 'open');

    // Determine grid cols
    const cols = matchCards.length <= 4 ? 2 : matchCards.length <= 9 ? 3 : matchCards.length <= 16 ? 4 : 5;

    // Show setup → active
    document.getElementById('match-setup').classList.add('hidden');
    document.getElementById('match-complete').classList.add('hidden');
    document.getElementById('match-active').classList.remove('hidden');

    // Render grid (STUDY phase — everything visible)
    const grid = document.getElementById('match-grid');
    grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    grid.innerHTML = matchCards.map((card, i) => `
        <div class="match-cell phase-study cs bg-white border border-slate-200/60 shadow-sm flex flex-col items-center justify-center p-3"
             id="match-cell-${i}" data-index="${i}"
             ondragover="onMatchDragOver(event)" ondragleave="onMatchDragLeave(event)" ondrop="onMatchDrop(event)">
            <span class="text-3xl mb-1">${card.emoji}</span>
            <span class="chinese-font text-xl font-bold text-slate-900">${escapeHTML(card.char)}</span>
            <span class="text-xs text-slate-500 tc-${card.tone}">${escapeHTML(card.pinyin)}</span>
            <span class="text-[10px] text-slate-400 mt-0.5 truncate max-w-full">${escapeHTML(card.meaning)}</span>
            <div class="match-overlay absolute inset-0 flex items-center justify-center rounded-2xl transition-all duration-300">
                <span class="text-3xl" id="match-overlay-emoji-${i}">${card.emoji}</span>
            </div>
        </div>`).join('');

    updateMatchScore();

    // PHASE 1: Study (show everything) — 4 seconds
    showToast('📸 Memorise the grid!');
    setTimeout(() => beginMatchHidePhase(), 4000);
}

function beginMatchHidePhase() {
    // PHASE 2: Hide everything — 6 second countdown
    matchCards.forEach((_, i) => {
        const cell = document.getElementById(`match-cell-${i}`);
        if (matchState[i] === 'open') {
            cell.classList.remove('phase-study');
            cell.classList.add('phase-hidden');
        }
    });

    // Show countdown overlay
    const overlay = document.getElementById('match-countdown');
    const numEl = document.getElementById('match-countdown-num');
    const labelEl = document.getElementById('match-countdown-label');
    overlay.classList.remove('hidden');
    labelEl.textContent = 'Words hidden — get ready!';

    let remaining = 6;
    numEl.textContent = remaining;
    clearInterval(matchCountdownTimer);
    matchCountdownTimer = setInterval(() => {
        remaining--;
        numEl.textContent = remaining;
        if (remaining <= 0) {
            clearInterval(matchCountdownTimer);
            overlay.classList.add('hidden');
            beginMatchPlayPhase();
        }
    }, 1000);
}

function beginMatchPlayPhase() {
    // PHASE 3: Show emoji only, paper-cutout style
    matchCards.forEach((_, i) => {
        const cell = document.getElementById(`match-cell-${i}`);
        if (matchState[i] === 'open') {
            cell.classList.remove('phase-hidden');
            cell.classList.add('phase-play');
        }
    });

    // Render post-it notes (shuffled)
    renderPostIts();
}

function renderPostIts() {
    const container = document.getElementById('match-postits');
    // Build labels for non-matched, non-locked cards
    const notes = [];
    matchCards.forEach((card, i) => {
        if (matchState[i] === 'open') {
            notes.push({ index: i, label: getMatchLabel(card), color: POSTIT_COLORS[i % POSTIT_COLORS.length] });
        }
    });

    const shuffled = shuffle(notes);
    container.innerHTML = shuffled.map(n => `
        <div class="postit ${n.color} px-4 py-2.5 rounded-lg border-2 text-sm font-bold shadow-sm"
             draggable="true" id="postit-${n.index}" data-index="${n.index}"
             ondragstart="onMatchDragStart(event)"
             ontouchstart="onMatchTouchStart(event)">
            ${escapeHTML(n.label)}
        </div>`).join('');
}

// --- Drag & Drop ---

let dragIndex = null;

function onMatchDragStart(e) {
    dragIndex = parseInt(e.target.dataset.index);
    e.dataTransfer.setData('text/plain', dragIndex);
    e.dataTransfer.effectAllowed = 'move';
    e.target.style.opacity = '0.5';
    setTimeout(() => { if (e.target) e.target.style.opacity = ''; }, 0);
}

function onMatchDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const cell = e.currentTarget;
    cell.classList.add('drag-over');
}

function onMatchDragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
}

function onMatchDrop(e) {
    e.preventDefault();
    const cell = e.currentTarget;
    cell.classList.remove('drag-over');
    const droppedIndex = parseInt(e.dataTransfer.getData('text/plain'));
    const cellIndex = parseInt(cell.dataset.index);
    handleMatchAttempt(cellIndex, droppedIndex);
}

// --- Touch support for mobile ---

let touchDragEl = null;
let touchDragIndex = null;
let touchGhost = null;

function onMatchTouchStart(e) {
    const target = e.currentTarget;
    touchDragIndex = parseInt(target.dataset.index);
    touchDragEl = target;

    // Create ghost element
    touchGhost = target.cloneNode(true);
    touchGhost.style.cssText = 'position:fixed;pointer-events:none;z-index:9999;opacity:0.85;transform:scale(1.08);';
    document.body.appendChild(touchGhost);

    const moveGhost = (x, y) => { touchGhost.style.left = (x - 40) + 'px'; touchGhost.style.top = (y - 20) + 'px'; };
    const touch = e.touches[0];
    moveGhost(touch.clientX, touch.clientY);

    const onTouchMove = (ev) => {
        ev.preventDefault();
        const t = ev.touches[0];
        moveGhost(t.clientX, t.clientY);
        // Highlight cell under finger
        document.querySelectorAll('.match-cell').forEach(c => c.classList.remove('drag-over'));
        const el = document.elementFromPoint(t.clientX, t.clientY);
        const cell = el?.closest?.('.match-cell');
        if (cell) cell.classList.add('drag-over');
    };

    const onTouchEnd = (ev) => {
        document.removeEventListener('touchmove', onTouchMove);
        document.removeEventListener('touchend', onTouchEnd);
        if (touchGhost) { touchGhost.remove(); touchGhost = null; }
        document.querySelectorAll('.match-cell').forEach(c => c.classList.remove('drag-over'));

        const t = ev.changedTouches[0];
        const el = document.elementFromPoint(t.clientX, t.clientY);
        const cell = el?.closest?.('.match-cell');
        if (cell) {
            const cellIndex = parseInt(cell.dataset.index);
            handleMatchAttempt(cellIndex, touchDragIndex);
        }
        touchDragEl = null; touchDragIndex = null;
    };

    document.addEventListener('touchmove', onTouchMove, { passive: false });
    document.addEventListener('touchend', onTouchEnd);
}

// --- Core match logic ---

function handleMatchAttempt(cellIndex, postitIndex) {
    if (matchState[cellIndex] !== 'open') return;

    if (cellIndex === postitIndex) {
        // CORRECT
        matchState[cellIndex] = 'matched';
        matchCorrect++;

        const cell = document.getElementById(`match-cell-${cellIndex}`);
        cell.classList.remove('phase-play');
        cell.classList.add('matched');

        // Mark post-it used
        const postit = document.getElementById(`postit-${postitIndex}`);
        if (postit) postit.classList.add('used');

        // Reveal full card info
        const card = matchCards[cellIndex];
        cell.querySelector('.match-overlay').innerHTML = `
            <div class="text-center p-2">
                <span class="text-2xl">${card.emoji}</span>
                <p class="chinese-font text-lg font-bold text-green-700">${escapeHTML(card.char)}</p>
                <p class="text-xs tc-${card.tone} font-semibold">${escapeHTML(card.pinyin)}</p>
            </div>`;
        cell.querySelector('.match-overlay').style.opacity = '1';
        cell.querySelector('.match-overlay').style.background = 'rgba(220,252,231,0.92)';

        speakChinese(card.char);
        updateMatchScore();

        // Check if round complete
        if (matchCorrect + matchLocked === matchCards.length) {
            setTimeout(() => completeMatchGame(), 800);
        }
    } else {
        // WRONG — lock the cell
        matchState[cellIndex] = 'locked';
        matchLocked++;

        const cell = document.getElementById(`match-cell-${cellIndex}`);
        cell.classList.add('wrong-flash');
        setTimeout(() => cell.classList.remove('wrong-flash'), 500);
        setTimeout(() => {
            cell.classList.remove('phase-play');
            cell.classList.add('locked');
            cell.querySelector('.match-overlay').innerHTML = `<div class="text-center"><span class="text-2xl">🔒</span><p class="text-xs text-red-400 font-semibold mt-1">Locked</p></div>`;
            cell.querySelector('.match-overlay').style.opacity = '1';
            cell.querySelector('.match-overlay').style.background = 'rgba(254,226,226,0.9)';
        }, 400);

        // Also remove the correct post-it for this cell (since it's locked)
        const correctPostit = document.getElementById(`postit-${cellIndex}`);
        if (correctPostit) correctPostit.classList.add('used');

        updateMatchScore();

        if (matchCorrect + matchLocked === matchCards.length) {
            setTimeout(() => completeMatchGame(), 800);
        }
    }
}

function updateMatchScore() {
    const total = matchCards.length;
    document.getElementById('match-score').textContent = `${matchCorrect} ✓  ${matchLocked} 🔒  of ${total}`;
}

function completeMatchGame() {
    document.getElementById('match-active').classList.add('hidden');
    document.getElementById('match-complete').classList.remove('hidden');
    document.getElementById('match-res-correct').textContent = matchCorrect;
    document.getElementById('match-res-locked').textContent = matchLocked;
    bumpStreak();
    logActivity(`Match game: ${matchCorrect} matched, ${matchLocked} locked out of ${matchCards.length}`);
    lucide.createIcons();
}

function exitMatchGame() {
    clearInterval(matchCountdownTimer);
    document.getElementById('match-countdown').classList.add('hidden');
    document.getElementById('match-active').classList.add('hidden');
    document.getElementById('match-complete').classList.add('hidden');
    document.getElementById('match-setup').classList.remove('hidden');
    refreshMatchSetup();
}

// ==================== RECALL SELECTION HUB ====================

let currentHubMode = null; // 'production' | 'multimodal' | 'discriminative' | 'radicalMatch'

/**
 * Build discriminative pair list from SRS data using confusable map.
 * Returns array of { charA, charB, description, cardKeyA, cardKeyB }
 */
function buildDiscriminativePairs(srs) {
    const pairs = [];
    const seen = new Set();
    const entries = Object.values(srs);
    for (const entry of entries) {
        const card = findCardByKey(entry.cardKey);
        if (!card) continue;
        const confusables = findConfusables(card.char, srs);
        for (const c of confusables) {
            const pairId = [card.char, c.char].sort().join('|');
            if (seen.has(pairId)) continue;
            seen.add(pairId);
            pairs.push({
                charA: card.char, charB: c.char,
                description: c.description,
                cardKeyA: entry.cardKey, cardKeyB: c.cardKey
            });
        }
    }
    return pairs;
}

/**
 * Launch one of the four hub modes.
 */
function launchHubMode(mode) {
    currentHubMode = mode;
    const srs = getSRSData();

    if (mode === 'production') {
        // Production Master = existing typed review, but with stability bonus
        startReview('due');
        return;
    }

    if (mode === 'multimodal') {
        startMultimodalMode(srs);
        return;
    }

    if (mode === 'discriminative') {
        startDiscriminativeMode(srs);
        return;
    }

    if (mode === 'radicalMatch') {
        // Switch to the match tab and start the game
        switchTab('match');
        setTimeout(() => startMatchGame(), 50);
        return;
    }
}

function exitHubMode() {
    currentHubMode = null;
    // Hide all mode panels
    document.getElementById('multimodal-active').classList.add('hidden');
    document.getElementById('disc-active').classList.add('hidden');
    document.getElementById('review-active').classList.add('hidden');
    document.getElementById('review-complete').classList.add('hidden');
    document.getElementById('review-setup').classList.remove('hidden');
    refreshReviewSetup();
}

// ==================== MULTIMODAL BRIDGE MODE ====================

let mmQueue = [];
let mmIndex = 0;
let mmCorrect = 0;
let mmWrong = 0;
let mmAnswered = false;
let mmPitchAnswered = false;
let mmCurrentCard = null;

function startMultimodalMode(srs) {
    const entries = Object.values(srs);
    if (entries.length < 2) { showToast('Need at least 2 cards for Multimodal mode!'); return; }

    mmQueue = shuffle(entries);
    mmIndex = 0;
    mmCorrect = 0;
    mmWrong = 0;

    document.getElementById('review-setup').classList.add('hidden');
    document.getElementById('multimodal-active').classList.remove('hidden');

    showMultimodalCard();
}

function showMultimodalCard() {
    if (mmIndex >= mmQueue.length) { completeMultimodalMode(); return; }

    mmAnswered = false;
    mmPitchAnswered = false;
    const entry = mmQueue[mmIndex];
    const card = findCardByKey(entry.cardKey);
    if (!card) { mmIndex++; showMultimodalCard(); return; }
    mmCurrentCard = card;

    // Progress
    document.getElementById('mm-progress-text').textContent = `${mmIndex + 1} / ${mmQueue.length}`;
    document.getElementById('mm-progress-bar').style.width = `${((mmIndex + 1) / mmQueue.length) * 100}%`;

    // Show meaning hint
    document.getElementById('mm-meaning-hint').textContent = `"${card.meaning}"`;

    // Build 4 options: correct + 3 distractors
    const allCards = getAllCards();
    let distractors = allCards.filter(c => c.char !== card.char);
    distractors = shuffle(distractors).slice(0, 3);
    const options = shuffle([card, ...distractors]);

    const optContainer = document.getElementById('mm-options');
    optContainer.innerHTML = options.map((opt, i) => `
        <div class="multimodal-option bg-white border border-slate-200 text-center" id="mm-opt-${i}"
             onclick="handleMultimodalChoice(${i}, ${opt.char === card.char})">
            <p class="chinese-font text-4xl font-black text-slate-900 mb-1">${escapeHTML(opt.char)}</p>
            <p class="text-xs text-slate-400">${escapeHTML(opt.emoji)}</p>
        </div>
    `).join('');

    // Hide feedback, pitch challenge, next button
    document.getElementById('mm-feedback').classList.add('hidden');
    document.getElementById('mm-pitch-challenge').classList.add('hidden');
    document.getElementById('btn-mm-next').classList.add('hidden');

    // Auto-play audio after first card (first card needs user gesture)
    if (mmIndex > 0) {
        setTimeout(() => speakChinese(card.char), 300);
    }
    lucide.createIcons();
}

function playMultimodalAudio() {
    if (mmCurrentCard) speakChinese(mmCurrentCard.char);
}

function handleMultimodalChoice(index, isCorrect) {
    if (mmAnswered) return;
    mmAnswered = true;

    // Dim all options and highlight
    const optContainer = document.getElementById('mm-options');
    const allOpts = optContainer.querySelectorAll('.multimodal-option');
    allOpts.forEach((opt, i) => {
        opt.style.pointerEvents = 'none';
        if (i === index) {
            opt.classList.add(isCorrect ? 'mm-correct' : 'mm-wrong');
        } else if (!isCorrect) {
            // Show correct one
            const card = mmCurrentCard;
            const charText = opt.querySelector('.chinese-font').textContent;
            if (charText === card.char) opt.classList.add('mm-correct');
            else opt.classList.add('mm-dimmed');
        } else {
            opt.classList.add('mm-dimmed');
        }
    });

    const feedback = document.getElementById('mm-feedback');
    feedback.classList.remove('hidden');
    if (isCorrect) {
        mmCorrect++;
        feedback.className = 'text-center py-3 px-4 rounded-xl text-sm font-bold bg-green-50 text-green-700 border border-green-200';
        feedback.textContent = `✓ Correct! ${mmCurrentCard.char} = ${mmCurrentCard.pinyin}`;
    } else {
        mmWrong++;
        feedback.className = 'text-center py-3 px-4 rounded-xl text-sm font-bold bg-red-50 text-red-700 border border-red-200';
        feedback.textContent = `✗ That's ${mmCurrentCard.char} (${mmCurrentCard.pinyin}) — "${mmCurrentCard.meaning}"`;
    }

    // Grade FSRS: correct = Good(3), wrong = Again(1)
    const entry = mmQueue[mmIndex];
    const srs = getSRSData();
    const grade = isCorrect ? FSRS_GRADE.GOOD : FSRS_GRADE.AGAIN;
    srs[entry.cardKey] = processFSRS(entry, grade);
    saveSRSData(srs);

    // Show Pitch Contour Challenge
    showPitchChallenge(mmCurrentCard);
}

function showPitchChallenge(card) {
    const pitchDiv = document.getElementById('mm-pitch-challenge');
    pitchDiv.classList.remove('hidden');
    mmPitchAnswered = false;

    // Draw the correct tone SVG
    drawToneSVG('mm-pitch-svg', card.tone);

    // Generate tone options (all 4 + neutral)
    const toneNames = { 1: 'Tone 1 — Flat', 2: 'Tone 2 — Rising', 3: 'Tone 3 — Dipping', 4: 'Tone 4 — Falling' };
    const tones = shuffle([1, 2, 3, 4]);
    const optContainer = document.getElementById('mm-pitch-options');
    optContainer.innerHTML = tones.map(t => `
        <button class="pitch-option" onclick="handlePitchChoice(${t}, ${card.tone})" id="pitch-opt-${t}">
            ${toneNames[t]}
        </button>
    `).join('');

    document.getElementById('mm-pitch-feedback').classList.add('hidden');
    lucide.createIcons();
}

function handlePitchChoice(chosen, correct) {
    if (mmPitchAnswered) return;
    mmPitchAnswered = true;

    const allBtns = document.querySelectorAll('#mm-pitch-options .pitch-option');
    allBtns.forEach(btn => btn.style.pointerEvents = 'none');

    const chosenBtn = document.getElementById(`pitch-opt-${chosen}`);
    const correctBtn = document.getElementById(`pitch-opt-${correct}`);

    const isCorrect = chosen === correct;
    const pitchFeedback = document.getElementById('mm-pitch-feedback');
    pitchFeedback.classList.remove('hidden');

    if (isCorrect) {
        chosenBtn.classList.add('pitch-correct');
        pitchFeedback.className = 'mt-3 text-center text-sm font-bold text-green-600';
        pitchFeedback.textContent = '✓ Correct tone identification!';
    } else {
        chosenBtn.classList.add('pitch-wrong');
        if (correctBtn) correctBtn.classList.add('pitch-correct');
        pitchFeedback.className = 'mt-3 text-center text-sm font-bold text-red-600';
        const toneNames = { 1: 'Tone 1 (Flat)', 2: 'Tone 2 (Rising)', 3: 'Tone 3 (Dipping)', 4: 'Tone 4 (Falling)' };
        pitchFeedback.textContent = `✗ It was ${toneNames[correct]}`;
    }

    // Show next button
    document.getElementById('btn-mm-next').classList.remove('hidden');
}

function mmNext() {
    mmIndex++;
    showMultimodalCard();
}

function completeMultimodalMode() {
    bumpStreak();
    logActivity(`Multimodal Bridge: ${mmCorrect} correct, ${mmWrong} missed out of ${mmCorrect + mmWrong}`);

    document.getElementById('multimodal-active').classList.add('hidden');
    document.getElementById('review-complete').classList.remove('hidden');
    document.getElementById('sess-mode-label').textContent = '🎧 Multimodal Bridge';
    document.getElementById('sess-correct').textContent = mmCorrect;
    document.getElementById('sess-wrong').textContent = mmWrong;
    document.getElementById('sess-total').textContent = mmCorrect + mmWrong;

    // FSRS stats
    const srs = getSRSData();
    const reviewedKeys = mmQueue.slice(0, mmIndex).map(e => e.cardKey);
    let totalS = 0, totalD = 0, count = 0;
    for (const key of reviewedKeys) {
        const entry = srs[key];
        if (entry) { totalS += entry.stability || 0; totalD += entry.difficulty || 0; count++; }
    }
    document.getElementById('sess-avg-stability').textContent = count > 0 ? `${(totalS / count).toFixed(1)} days` : '—';
    document.getElementById('sess-avg-difficulty').textContent = count > 0 ? `${(totalD / count).toFixed(1)} / 10` : '—';
    document.getElementById('sess-sim-drills').textContent = '0';
    lucide.createIcons();
}

// ==================== DISCRIMINATIVE DRILL MODE ====================

let discQueue = [];    // Array of { charA, charB, description, cardKeyA, cardKeyB }
let discIndex = 0;
let discCorrect = 0;
let discWrong = 0;
let discAnswered = false;
let discTarget = null; // which char is the "correct" one this round

function startDiscriminativeMode(srs) {
    const pairs = buildDiscriminativePairs(srs);
    if (pairs.length === 0) {
        showToast('No confusable pairs found in your collection!');
        return;
    }

    discQueue = shuffle(pairs);
    discIndex = 0;
    discCorrect = 0;
    discWrong = 0;

    document.getElementById('review-setup').classList.add('hidden');
    document.getElementById('disc-active').classList.remove('hidden');

    showDiscriminativeCard();
}

function showDiscriminativeCard() {
    if (discIndex >= discQueue.length) { completeDiscriminativeMode(); return; }

    discAnswered = false;
    const pair = discQueue[discIndex];

    // Randomly choose which char to ask about
    const askAboutA = Math.random() < 0.5;
    const targetChar = askAboutA ? pair.charA : pair.charB;
    const targetKey = askAboutA ? pair.cardKeyA : pair.cardKeyB;
    discTarget = { char: targetChar, cardKey: targetKey };

    const targetCard = findCardByKey(targetKey);
    if (!targetCard) { discIndex++; showDiscriminativeCard(); return; }

    // Progress
    document.getElementById('disc-progress-text').textContent = `${discIndex + 1} / ${discQueue.length}`;
    document.getElementById('disc-progress-bar').style.width = `${((discIndex + 1) / discQueue.length) * 100}%`;

    // Prompt
    document.getElementById('disc-prompt-meaning').textContent = targetCard.meaning;
    document.getElementById('disc-prompt-hint').textContent = pair.description;

    // Cards — show both chars
    const cardA = findCardByKey(pair.cardKeyA);
    const cardB = findCardByKey(pair.cardKeyB);

    const displayPair = shuffle([
        { char: pair.charA, pinyin: cardA ? cardA.pinyin : '—', meaning: cardA ? cardA.meaning : '—', isCorrect: pair.charA === targetChar, cardKey: pair.cardKeyA },
        { char: pair.charB, pinyin: cardB ? cardB.pinyin : '—', meaning: cardB ? cardB.meaning : '—', isCorrect: pair.charB === targetChar, cardKey: pair.cardKeyB },
    ]);

    const cardsContainer = document.getElementById('disc-cards');
    cardsContainer.innerHTML = displayPair.map((p, i) => `
        <div class="disc-pair-card" id="disc-card-${i}" onclick="handleDiscChoice(${i}, ${p.isCorrect})">
            <p class="chinese-font text-5xl font-black text-slate-900 mb-2">${escapeHTML(p.char)}</p>
            <p class="text-sm text-slate-500">${escapeHTML(p.pinyin)}</p>
        </div>
    `).join('');

    // Hide extras
    document.getElementById('disc-feedback').classList.add('hidden');
    document.getElementById('disc-detail').classList.add('hidden');
    document.getElementById('btn-disc-next').classList.add('hidden');

    lucide.createIcons();
}

function handleDiscChoice(index, isCorrect) {
    if (discAnswered) return;
    discAnswered = true;

    const card0 = document.getElementById('disc-card-0');
    const card1 = document.getElementById('disc-card-1');
    card0.style.pointerEvents = 'none';
    card1.style.pointerEvents = 'none';

    const clicked = document.getElementById(`disc-card-${index}`);
    const other = document.getElementById(`disc-card-${1 - index}`);

    const feedback = document.getElementById('disc-feedback');
    feedback.classList.remove('hidden');

    if (isCorrect) {
        discCorrect++;
        clicked.classList.add('disc-correct');
        other.classList.add('disc-pair-card'); // dimmed
        feedback.className = 'text-center py-3 px-4 rounded-xl text-sm font-bold bg-green-50 text-green-700 border border-green-200';
        feedback.textContent = '✓ Correct! You distinguished the confusable pair.';
    } else {
        discWrong++;
        clicked.classList.add('disc-wrong');
        other.classList.add('disc-correct');
        feedback.className = 'text-center py-3 px-4 rounded-xl text-sm font-bold bg-red-50 text-red-700 border border-red-200';
        feedback.textContent = '✗ Wrong — study the differences below.';
    }

    // Show character comparison
    const pair = discQueue[discIndex];
    const cardA = findCardByKey(pair.cardKeyA);
    const cardB = findCardByKey(pair.cardKeyB);
    const detailDiv = document.getElementById('disc-detail');
    const compDiv = document.getElementById('disc-comparison');
    detailDiv.classList.remove('hidden');

    compDiv.innerHTML = [
        { card: cardA, char: pair.charA, key: pair.cardKeyA },
        { card: cardB, char: pair.charB, key: pair.cardKeyB },
    ].map(item => {
        const c = item.card;
        return `<div class="bg-slate-50 rounded-xl p-3">
            <p class="chinese-font text-3xl font-black text-slate-900 mb-1">${escapeHTML(item.char)}</p>
            <p class="text-sm font-semibold tc-${c ? c.tone : 5}">${escapeHTML(c ? c.pinyin : '—')}</p>
            <p class="text-xs text-slate-600 mt-1">${escapeHTML(c ? c.meaning : '—')}</p>
            ${c && c.radical ? `<p class="text-[10px] text-slate-400 mt-1">Radical: ${escapeHTML(c.radical)} (${escapeHTML(c.radicalName)})</p>` : ''}
        </div>`;
    }).join('');

    // Grade FSRS for the target card
    const srs = getSRSData();
    const targetEntry = srs[discTarget.cardKey];
    if (targetEntry) {
        const grade = isCorrect ? FSRS_GRADE.GOOD : FSRS_GRADE.AGAIN;
        srs[discTarget.cardKey] = processFSRS(targetEntry, grade);
        saveSRSData(srs);
    }

    // Play target pronunciation
    speakChinese(discTarget.char);

    document.getElementById('btn-disc-next').classList.remove('hidden');
}

function discNext() {
    discIndex++;
    showDiscriminativeCard();
}

function completeDiscriminativeMode() {
    bumpStreak();
    logActivity(`Discriminative Drill: ${discCorrect} correct, ${discWrong} missed out of ${discCorrect + discWrong} pairs`);

    document.getElementById('disc-active').classList.add('hidden');
    document.getElementById('review-complete').classList.remove('hidden');
    document.getElementById('sess-mode-label').textContent = '⚡ Discriminative Drill';
    document.getElementById('sess-correct').textContent = discCorrect;
    document.getElementById('sess-wrong').textContent = discWrong;
    document.getElementById('sess-total').textContent = discCorrect + discWrong;

    // FSRS stats
    const srs = getSRSData();
    const keys = discQueue.slice(0, discIndex).flatMap(p => [p.cardKeyA, p.cardKeyB]);
    const uniqueKeys = [...new Set(keys)];
    let totalS = 0, totalD = 0, count = 0;
    for (const key of uniqueKeys) {
        const entry = srs[key];
        if (entry) { totalS += entry.stability || 0; totalD += entry.difficulty || 0; count++; }
    }
    document.getElementById('sess-avg-stability').textContent = count > 0 ? `${(totalS / count).toFixed(1)} days` : '—';
    document.getElementById('sess-avg-difficulty').textContent = count > 0 ? `${(totalD / count).toFixed(1)} / 10` : '—';
    document.getElementById('sess-sim-drills').textContent = String(discCorrect + discWrong);
    lucide.createIcons();
}

// ==================== MY WORDS VIEW ====================

let myWordsSortKey = 'char';
let myWordsSortAsc = true;
let myWordsFilter = 'all'; // all | mastered | learning | new | due
let myWordsShowHanzi = true;
let myWordsShowPinyin = true;
let myWordsShowEnglish = true;
let myWordsSelected = new Set(); // set of cardKey strings

function getMasteryInfo(entry) {
    const total = entry.totalReviews || 0;
    const correct = entry.correctCount || 0;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
    const rep = entry.reps || entry.repetition || 0;
    const stability = entry.stability || 0;
    let level, label, color, pct, stars;
    if (total === 0 || entry.state === 'new') {
        level = 'new'; label = 'New'; color = 'bg-slate-200 text-slate-600'; pct = 0; stars = 0;
    } else if (stability >= 30 && rep >= 5 && accuracy >= 70) {
        level = 'mastered'; label = 'Mastered'; color = 'bg-green-100 text-green-700'; pct = 100; stars = 5;
    } else if (stability >= 14 && rep >= 4 && accuracy >= 60) {
        level = 'familiar'; label = 'Familiar'; color = 'bg-blue-100 text-blue-700'; pct = 80; stars = 4;
    } else if (stability >= 7 || (rep >= 3 && accuracy >= 60)) {
        level = 'familiar'; label = 'Familiar'; color = 'bg-blue-100 text-blue-700'; pct = 60; stars = 3;
    } else if (total >= 2) {
        level = 'learning'; label = 'Learning'; color = 'bg-amber-100 text-amber-700'; pct = 35; stars = 2;
    } else {
        level = 'learning'; label = 'Learning'; color = 'bg-amber-100 text-amber-700'; pct = 15; stars = 1;
    }
    return { level, label, color, pct: Math.round(pct), accuracy, total, correct, stars };
}

function masteryStarsHTML(stars) {
    let html = '<div class="word-stars">';
    for (let i = 1; i <= 5; i++) {
        html += i <= stars
            ? '<svg class="star filled" viewBox="0 0 20 20" fill="currentColor"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.37 2.448a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.37-2.448a1 1 0 00-1.176 0l-3.37 2.448c-.784.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z"/></svg>'
            : '<svg class="star empty" viewBox="0 0 20 20" fill="currentColor"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.37 2.448a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.37-2.448a1 1 0 00-1.176 0l-3.37 2.448c-.784.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z"/></svg>';
    }
    html += '</div>';
    return html;
}

function setMyWordsFilter(filter) {
    myWordsFilter = filter;
    myWordsSelected.clear();
    renderMyWords();
}

function toggleMyWordsLayer(layer) {
    if (layer === 'hanzi') myWordsShowHanzi = !myWordsShowHanzi;
    else if (layer === 'pinyin') myWordsShowPinyin = !myWordsShowPinyin;
    else if (layer === 'english') myWordsShowEnglish = !myWordsShowEnglish;
    // Ensure at least one layer is visible
    if (!myWordsShowHanzi && !myWordsShowPinyin && !myWordsShowEnglish) {
        myWordsShowHanzi = true;
    }
    renderMyWords();
}

function sortMyWords(key) {
    if (myWordsSortKey === key) myWordsSortAsc = !myWordsSortAsc;
    else { myWordsSortKey = key; myWordsSortAsc = true; }
    renderMyWords();
}

function toggleWordSelect(key, ev) {
    if (ev) ev.stopPropagation();
    if (myWordsSelected.has(key)) myWordsSelected.delete(key);
    else myWordsSelected.add(key);
    renderMyWords();
}

function selectAllWords(wordKeys) {
    if (myWordsSelected.size === wordKeys.length) {
        myWordsSelected.clear();
    } else {
        myWordsSelected = new Set(wordKeys);
    }
    renderMyWords();
}

function removeSelectedWords() {
    if (myWordsSelected.size === 0) return;
    if (!confirm(`Remove ${myWordsSelected.size} word${myWordsSelected.size > 1 ? 's' : ''} from your collection?`)) return;
    const srs = getSRSData();
    let custom = load(STORAGE.CUSTOM, []);
    for (const key of myWordsSelected) {
        delete srs[key];
        if (key.startsWith('custom:')) {
            const charToRemove = key.split(':').slice(1).join(':');
            custom = custom.filter(c => c.char !== charToRemove);
        }
    }
    saveSRSData(srs);
    save(STORAGE.CUSTOM, custom);
    showToast(`${myWordsSelected.size} word${myWordsSelected.size > 1 ? 's' : ''} removed`);
    myWordsSelected.clear();
    renderMyWords();
}

function removeWord(cardKeyStr) {
    if (!confirm('Remove this word from your collection?')) return;
    const srs = getSRSData();
    delete srs[cardKeyStr];
    saveSRSData(srs);
    if (cardKeyStr.startsWith('custom:')) {
        const charToRemove = cardKeyStr.split(':').slice(1).join(':');
        const custom = load(STORAGE.CUSTOM, []);
        const filtered = custom.filter(c => c.char !== charToRemove);
        save(STORAGE.CUSTOM, filtered);
    }
    myWordsSelected.delete(cardKeyStr);
    renderMyWords();
    showToast('Word removed');
}

function reviewSelectedWords() {
    if (myWordsSelected.size === 0) { showToast('Select some words first!'); return; }
    const srs = getSRSData();
    const entries = [];
    for (const key of myWordsSelected) {
        if (srs[key]) entries.push(srs[key]);
    }
    if (entries.length === 0) { showToast('No valid cards found!'); return; }
    switchTab('review');
    setTimeout(() => startReview('selected', entries), 50);
}

function matchSelectedWords() {
    if (myWordsSelected.size === 0) { showToast('Select some words first!'); return; }
    if (myWordsSelected.size < 2) { showToast('Select at least 2 words for match!'); return; }
    const selectedKeys = [...myWordsSelected];
    const pool = [];
    for (const key of selectedKeys) {
        const c = findCardByKey(key);
        if (c) pool.push({ ...c, _srsKey: key });
    }
    if (pool.length < 2) { showToast('Not enough valid cards!'); return; }
    switchTab('match');
    setTimeout(() => startMatchGameWithCards(pool), 50);
}

function startMatchGameWithCards(pool) {
    pool = shuffle(pool);
    const count = Math.min(pool.length, 20);
    matchCards = pool.slice(0, count);
    matchCorrect = 0;
    matchLocked = 0;
    matchState = {};
    matchCards.forEach((_, i) => matchState[i] = 'open');

    const cols = matchCards.length <= 4 ? 2 : matchCards.length <= 9 ? 3 : matchCards.length <= 16 ? 4 : 5;

    document.getElementById('match-setup').classList.add('hidden');
    document.getElementById('match-complete').classList.add('hidden');
    document.getElementById('match-active').classList.remove('hidden');

    const grid = document.getElementById('match-grid');
    grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    grid.innerHTML = matchCards.map((card, i) => `
        <div class="match-cell phase-study cs bg-white border border-slate-200/60 shadow-sm flex flex-col items-center justify-center p-3"
             id="match-cell-${i}" data-index="${i}"
             ondragover="onMatchDragOver(event)" ondragleave="onMatchDragLeave(event)" ondrop="onMatchDrop(event)">
            <span class="text-3xl mb-1">${card.emoji}</span>
            <span class="chinese-font text-xl font-bold text-slate-900">${escapeHTML(card.char)}</span>
            <span class="text-xs text-slate-500 tc-${card.tone}">${escapeHTML(card.pinyin)}</span>
            <span class="text-[10px] text-slate-400 mt-0.5 truncate max-w-full">${escapeHTML(card.meaning)}</span>
            <div class="match-overlay absolute inset-0 flex items-center justify-center rounded-2xl transition-all duration-300">
                <span class="text-3xl" id="match-overlay-emoji-${i}">${card.emoji}</span>
            </div>
        </div>`).join('');

    updateMatchScore();

    showToast('📸 Memorise the grid!');
    setTimeout(() => beginMatchHidePhase(), 4000);
}

function getCardDisplayText(w) {
    const parts = [];
    if (myWordsShowHanzi) parts.push(`<span class="chinese-font text-3xl font-black text-slate-900 leading-tight">${escapeHTML(w.char)}</span>`);
    if (myWordsShowPinyin) parts.push(`<span class="text-base font-semibold tc-${w.tone || 5} leading-tight">${escapeHTML(w.pinyin || '—')}</span>`);
    if (myWordsShowEnglish) parts.push(`<span class="text-sm font-semibold text-slate-700 leading-tight">${escapeHTML(w.meaning || '—')}</span>`);
    return `<div class="flex flex-col items-center gap-0.5">${parts.join('')}</div>`;
}

function renderMyWords() {
    const srs = getSRSData();
    const entries = Object.values(srs);
    const today = todayStr();
    const selfRefs = load(STORAGE.SELF_REF, {});

    // Build word list
    let words = entries.map(entry => {
        const card = findCardByKey(entry.cardKey);
        const mastery = getMasteryInfo(entry);
        return {
            key: entry.cardKey,
            char: card ? card.char : entry.cardKey.split(':').slice(1).join(':'),
            pinyin: card ? card.pinyin : '—',
            meaning: card ? card.meaning : '—',
            emoji: card ? (card.emoji || '📝') : '📝',
            tone: card ? (card.tone || 5) : 5,
            source: entry.cardKey.startsWith('custom:') ? 'Lookup' : (entry.cardKey.split(':')[0] || '—'),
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
        let va = a[myWordsSortKey], vb = b[myWordsSortKey];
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

    const container = document.getElementById('my-words-content');
    const wordKeys = words.map(w => w.key);
    const allSelected = wordKeys.length > 0 && wordKeys.every(k => myWordsSelected.has(k));
    const someSelected = myWordsSelected.size > 0;

    if (totalWords === 0) {
        container.innerHTML = `
            <div class="text-center py-16">
                <div class="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4"><i data-lucide="book-open" class="w-8 h-8 text-slate-400"></i></div>
                <h3 class="text-lg font-bold text-slate-900 mb-2">No words yet</h3>
                <p class="text-sm text-slate-500 mb-4">Add words from Radical Units or Quick Lookup to see them here.</p>
                <button onclick="switchTab('lookup')" class="px-6 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-colors text-sm">Go to Lookup</button>
            </div>`;
        lucide.createIcons();
        return;
    }

    container.innerHTML = `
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
                <!-- Display toggles -->
                <div class="flex bg-slate-100 rounded-lg p-0.5 gap-0.5">
                    <button onclick="toggleMyWordsLayer('hanzi')" class="px-3 py-1.5 rounded-md text-[11px] font-bold transition-all ${myWordsShowHanzi ? 'bg-white shadow-sm text-slate-900' : 'text-slate-400 hover:text-slate-600'}">漢字</button>
                    <button onclick="toggleMyWordsLayer('pinyin')" class="px-3 py-1.5 rounded-md text-[11px] font-bold transition-all ${myWordsShowPinyin ? 'bg-white shadow-sm text-slate-900' : 'text-slate-400 hover:text-slate-600'}">Pinyin</button>
                    <button onclick="toggleMyWordsLayer('english')" class="px-3 py-1.5 rounded-md text-[11px] font-bold transition-all ${myWordsShowEnglish ? 'bg-white shadow-sm text-slate-900' : 'text-slate-400 hover:text-slate-600'}">English</button>
                </div>
                <!-- Sort -->
                <div class="flex bg-slate-100 rounded-lg p-0.5 gap-0.5">
                    <button onclick="sortMyWords('char')" class="px-2.5 py-1.5 rounded-md text-[11px] font-bold transition-all ${myWordsSortKey === 'char' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}">A-Z ${myWordsSortKey === 'char' ? (myWordsSortAsc ? '↑' : '↓') : ''}</button>
                    <button onclick="sortMyWords('mastery')" class="px-2.5 py-1.5 rounded-md text-[11px] font-bold transition-all ${myWordsSortKey === 'mastery' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}">Stars ${myWordsSortKey === 'mastery' ? (myWordsSortAsc ? '↑' : '↓') : ''}</button>
                    <button onclick="sortMyWords('totalReviews')" class="px-2.5 py-1.5 rounded-md text-[11px] font-bold transition-all ${myWordsSortKey === 'totalReviews' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}">Reviews ${myWordsSortKey === 'totalReviews' ? (myWordsSortAsc ? '↑' : '↓') : ''}</button>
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
                    <button onclick="matchSelectedWords()" class="px-3 py-1.5 rounded-lg text-[11px] font-bold border border-amber-200 text-amber-600 hover:bg-amber-50 hover:border-amber-300 transition-all flex items-center gap-1.5">
                        <i data-lucide="grid-3x3" class="w-3.5 h-3.5"></i> Match
                    </button>
                    <button onclick="removeSelectedWords()" class="px-3 py-1.5 rounded-lg text-[11px] font-bold border border-red-200 text-red-500 hover:bg-red-50 hover:border-red-300 transition-all flex items-center gap-1.5">
                        <i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Delete
                    </button>
                ` : ''}
            </div>
        </div>

        <!-- Card grid -->
        <div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3" id="words-grid">
            ${words.map(w => {
                const sel = myWordsSelected.has(w.key);
                const dueDot = w.isDue ? '<span class="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-red-500 shadow-sm shadow-red-200"></span>' : '';
                const borderColor = w.mastery.level === 'mastered' ? 'border-green-200 bg-gradient-to-br from-green-50 to-emerald-50'
                    : w.mastery.level === 'familiar' ? 'border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50'
                    : w.mastery.level === 'learning' ? 'border-amber-200 bg-gradient-to-br from-amber-50 to-yellow-50'
                    : 'border-slate-200 bg-gradient-to-br from-slate-50 to-white';
                const tooltipContent = w.selfRef
                    ? `<p class="text-xs text-slate-500 italic mb-1">🔗 "${escapeHTML(w.selfRef)}"</p>`
                    : '<p class="text-xs text-slate-400 italic mb-1">No memory link yet</p>';
                const rPct = Math.round(w.retrievability * 100);
                const rColor = rPct >= 80 ? 'bg-green-400' : rPct >= 50 ? 'bg-amber-400' : 'bg-red-400';
                return `
                <div class="word-card border-2 ${borderColor} ${sel ? 'selected' : ''} p-3 flex flex-col items-center justify-center text-center group"
                     onclick="toggleWordSelect('${w.key.replace(/'/g, "\\'")}', event)">
                    ${dueDot}
                    ${sel ? '<span class="absolute top-2 left-2"><i data-lucide="check-circle-2" class="w-4 h-4 text-neuro-600"></i></span>' : ''}

                    <!-- Tooltip on hover -->
                    <div class="card-tooltip bg-white rounded-xl shadow-xl border border-slate-200 p-3 text-left">
                        <div class="flex items-center gap-2 mb-1.5">
                            <span class="chinese-font text-lg font-bold">${escapeHTML(w.char)}</span>
                            <span class="text-sm tc-${w.tone}">${escapeHTML(w.pinyin)}</span>
                        </div>
                        <p class="text-xs font-medium text-slate-700 mb-1.5">${escapeHTML(w.meaning)}</p>
                        ${tooltipContent}
                        <!-- FSRS-6 Stats -->
                        <div class="grid grid-cols-3 gap-1 mb-1.5 text-center">
                            <div class="bg-slate-50 rounded px-1 py-0.5"><p class="text-[9px] text-slate-400">S</p><p class="text-[10px] font-bold text-slate-600">${w.stability.toFixed(1)}d</p></div>
                            <div class="bg-slate-50 rounded px-1 py-0.5"><p class="text-[9px] text-slate-400">R</p><p class="text-[10px] font-bold text-slate-600">${rPct}%</p></div>
                            <div class="bg-slate-50 rounded px-1 py-0.5"><p class="text-[9px] text-slate-400">State</p><p class="text-[10px] font-bold text-slate-600">${w.fsrsState}</p></div>
                        </div>
                        <div class="w-full h-1 bg-slate-100 rounded-full overflow-hidden mb-1.5"><div class="h-full ${rColor} rounded-full" style="width:${rPct}%"></div></div>
                        <div class="flex items-center justify-between pt-1.5 border-t border-slate-100">
                            <span class="text-[10px] text-slate-400">${w.totalReviews} reviews · ${w.mastery.accuracy}% acc</span>
                            <span class="text-[10px] font-bold ${w.mastery.color} px-1.5 py-0.5 rounded">${w.mastery.label}</span>
                        </div>
                    </div>

                    <!-- Main card content -->
                    <div class="mb-2 min-h-[40px] flex items-center justify-center">
                        ${getCardDisplayText(w)}
                    </div>

                    <!-- Stars -->
                    <div class="mb-1">
                        ${masteryStarsHTML(w.mastery.stars)}
                    </div>

                    <!-- Tiny sub-info (shows hidden layers hint) -->
                    <p class="text-[10px] text-slate-400 leading-tight truncate w-full">${!myWordsShowHanzi ? escapeHTML(w.char) : !myWordsShowPinyin ? escapeHTML(w.pinyin) : !myWordsShowEnglish ? escapeHTML(w.meaning) : ''}</p>
                </div>`;
            }).join('')}
        </div>

        <p class="text-xs text-slate-400 text-center mt-5">Showing ${words.length} of ${totalWords} words · Hover a card for details</p>
    `;
    lucide.createIcons();
}

// ==================== INIT ====================

function init() {
    ensureFSRSMigration(); // Migrate legacy SM-2 entries to FSRS-6
    applySleepMode();
    refreshDashboard();
    lucide.createIcons();
}

init();
