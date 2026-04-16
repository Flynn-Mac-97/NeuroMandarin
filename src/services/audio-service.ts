// =====================================================================
// Audio Service — TTS and speech synthesis for Chinese pronunciation
// =====================================================================

let _audioEl: HTMLAudioElement | null = null;
let _cachedVoices: SpeechSynthesisVoice[] = [];

function getAudioEl(): HTMLAudioElement {
  if (!_audioEl) {
    _audioEl = new Audio();
    _audioEl.volume = 1.0;
  }
  return _audioEl;
}

/** Speak Chinese text using Web Speech API with fallbacks */
export function speakChinese(text: string): void {
  if (!text) return;

  if ('speechSynthesis' in window) {
    if (_cachedVoices.length === 0) {
      _cachedVoices = window.speechSynthesis.getVoices();
    }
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

function tryAudioUrls(urls: string[], index: number, fallbackText: string): void {
  if (index >= urls.length) {
    speakChineseFallback(fallbackText);
    return;
  }

  const audio = getAudioEl();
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

function speakChineseFallback(text: string): void {
  if (!('speechSynthesis' in window)) return;

  window.speechSynthesis.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = 'zh-CN';
  utt.rate = 0.8;

  const voices = window.speechSynthesis.getVoices();
  const zhVoice = voices.find(v => v.lang.startsWith('zh'));
  if (zhVoice) utt.voice = zhVoice;

  window.speechSynthesis.speak(utt);
}

/** Preload voices so they're ready when needed */
export function initVoices(): void {
  function loadVoices() {
    if ('speechSynthesis' in window) {
      _cachedVoices = window.speechSynthesis.getVoices();
    }
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = loadVoices;
    loadVoices();
    setTimeout(loadVoices, 100);
    setTimeout(loadVoices, 500);
  }
}
