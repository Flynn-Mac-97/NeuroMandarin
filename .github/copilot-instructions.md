# NeuroMandarin — Copilot Instructions

## Project Overview
NeuroMandarin is a single-page Mandarin Chinese learning app using **FSRS-6** (Free Spaced Repetition Scheduler) for spaced repetition. It's a zero-dependency TypeScript app bundled with **Vite**, styled with **Tailwind CSS via CDN**, and uses **localStorage** as its only persistence layer. No backend, no database, no framework.

## Architecture

### Layer Structure
```
index.html          ← Static SPA shell; ALL views are pre-defined as hidden <section> elements
src/main.ts         ← Entry point; imports modules for side-effects, runs init()
src/types.ts        ← Shared types + StorageKey enum (single source of truth)
src/core/           ← Pure logic: FSRS scheduler (fsrs.ts), storage wrapper, date/string utils
src/data/content.ts ← Static vocab units (UNITS[]), confusable pairs, card resolution helpers
src/services/       ← Stateful services: SRS data management, audio TTS, pinyin, translation API
src/ui/             ← Reusable UI helpers: navigation, toast, mastery stars, tone SVG renderer
src/views/          ← View controllers that manipulate DOM by ID; each registers window handlers
```

### Critical Pattern: Window-Exposed Functions
Views use `onclick="functionName()"` in `index.html`, so every interactive function must be exposed globally at the bottom of its module:
```ts
// End of every view file:
(window as any).myFunction = myFunction;
```
When adding new interactive features, you **must** expose handlers this way and add corresponding `onclick` attributes in `index.html`.

### View Switching
Navigation is tab-based via `switchTab(tabId)` in `src/ui/navigation.ts`. Each tab corresponds to a `<section id="view-{tabId}">` in `index.html`. Views are shown/hidden by toggling the `hidden` class — no routing library.

### Data Flow
1. **Content** is defined statically in `src/data/content.ts` as `UNITS[]`, each with `cards: Card[]`
2. **SRS state** is stored in localStorage under key `nm-srs-data` as `Record<cardKey, SRSEntry>`
3. **Card keys** follow the format `{unitId}:{character}` (e.g., `water:海`) or `custom:{character}` for user-added words
4. **FSRS-6 scheduling** (`src/core/fsrs.ts`) computes stability, difficulty, retrievability, and due dates using trained weights (w0–w18)
5. Services in `src/services/srs-service.ts` are the gateway for all SRS reads/writes — never access `localStorage` directly from views

### StorageKey Enum
All localStorage keys are centralized in `StorageKey` enum in `src/types.ts` (prefixed `nm-`). Always use this enum, never raw strings.

## Development

- **Dev server**: `npm run dev` → Vite on port 3000 with auto-open
- **Build**: `npm run build` → runs `tsc` then `vite build` to `dist/`
- **Path alias**: `@/` maps to `src/` (configured in both `vite.config.ts` and `tsconfig.json`)
- **No test framework** is configured
- **External CDN deps** loaded in `index.html` head: Tailwind CSS, Lucide icons, Google Fonts (Inter + Noto Sans SC)
- After any DOM update that adds Lucide icon markup, call `lucide.createIcons()` to render them

## Key Conventions

- **TypeScript strict mode** is on, but `noUnusedLocals`/`noUnusedParameters` are off
- **No framework** — all DOM manipulation is imperative via `document.getElementById()` and `.innerHTML`
- **HTML generation** uses template literals with `escapeHTML()` from `src/core/utils.ts` for user content
- **Tone colors** use CSS classes `tc-1` through `tc-5` (defined in `src/styles.css`)
- **Chinese TTS** uses Web Speech API with Google TTS fallback (`src/services/audio-service.ts`)
- **Translation/lookup** uses the MyMemory API (`api.mymemory.translated.net`) — no API key needed
- Unit card data includes `pinyin` (tone-marked: "hǎi"), `pinyinInput` (numbered: "hai3"), and `tone` (1–5)

## Adding New Features

- **New view**: Add a `<section id="view-{tabId}" class="hidden">` in `index.html`, create `src/views/{name}.ts`, expose handlers via `(window as any)`, import in `main.ts`, add tab to `TABS` array in `navigation.ts`
- **New vocab unit**: Add to `UNITS[]` in `src/data/content.ts` following the existing `Unit` shape (cards per unit is flexible)
- **New review mode**: Add under `src/views/review/`, register in `review-hub.ts` `launchHubMode()`, add `HubMode` variant to `types.ts`
- **New storage**: Add key to `StorageKey` enum, use `load()`/`save()` from `src/core/storage.ts`
