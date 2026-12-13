# .whatdagame

A sleek, minimalist daily puzzle suite featuring **9 daily games** across word, music, audio, trivia, logic, numbers, groups, math, and geography — built with a collapsible activity & streak sidebar, **Apple Music API** song previews (with Web Audio synth fallback), visual How-to-Play guides, a full past **Archive Calendar**, and all **8 official Antigravity Settings color themes**.

**Live Play:** https://whatdagame.pages.dev

## Included Games (9 Daily Puzzles)

1. **Wordless** — Variable **3 to 7-letter** daily & unlimited word puzzles with Hard Mode, Custom secrets, and the `Custom | - len + | Results` bar.
2. **Songless** — Streams **Apple Music API** 30-second song previews (`0.1s → 0.5s → 2s → 4s → 8s → 15s`) with album art reveal and seamless Web Audio synth fallback across *Top Hits*, *Pop*, *Rock*, *Hip Hop*, and *EDM*.
3. **Spelling Bee** — **5-round Audio Spelling Bee** using Web Speech synthesis, progressive difficulty, **Definition** & **Sentence** hints, and QWERTY input — plus a **Honeycomb** 7-letter toggle.
4. **More/less** — Side-by-side clickable photo comparison cards across 5 categories (*Google Searches*, *Spotify Streams*, *YouTube Subs*, *Movie Ratings*, *Populations*).
5. **Clueless** — Semantic proximity word hunt with vivid green/orange/red heat bars, `#1` tracker, and `•••` quick menu.
6. **Guessless** — **75 estimation questions** (including Dec 2026 Google-verified facts), 5-icon round bar, built-in **Fermi Mini Calculator (`🖩`)**, `+K/+M/+B/+T` chips, and logarithmic Quick Dial.
7. **Linkless** — 4×4 Word Connections across 12 curated daily boards (4 difficulty tiers, 4 mistakes).
8. **Mathless** — Daily 8-tile arithmetic equation puzzle (`12+35=47`, `9*8-14=58`, etc.) with live validation.
9. **Flagless** — 5-round World Flag quiz featuring 42 crisp geometric SVG flags with Region, Capital, and Population hints.

## Features & Highlights

- **Activity & Streak Sidebar**: Collapsible navigation drawer (`☰`) showing solved checkmarks, 7-day activity dots, and a live midnight reset countdown.
- **Archive Calendar (`📅`)**: Browse and replay past daily puzzles per game with `Days Played`, `Complete Rate`, and `This Month` progress.
- **Stats & Daily Progress (`≡`)**: Local progress tracking (`localStorage`) with per-game streaks, best scores, and shareable result summaries.
- **Visual How-to-Play (`?`) & Sound FX (`🔊`)**: Built-in rule cards for every game and synthesized Web Audio feedback with mute toggle.
- **Live Data Refresh (`↻ Live`)**: Syncs live Wikipedia stats and REST Countries populations when backed by `server.js` (with curated offline snapshots built in).
- **Antigravity Settings Themes (`◐`)**: Switch anytime between `Auto`, `Light`, `Solarized Light`, `Colorblind-Friendly Light`, `Dark`, `Solarized Dark`, `Tokyo Night`, and `Colorblind-Friendly Dark`.

## Mobile & Phone Compatibility

- **Responsive Phone Layouts (`360px–430px`)**: Compact vertical pacing, edge-to-edge thumb-friendly keyboards for Wordless, Spelling Bee, and Mathless, upward-opening search dropdowns in Songless and Flagless, and a sticky 4-tab mobile bottom dock (`Games`, `Archive`, `Live`, `Stats`).
- **Safe-Area Support**: Uses `viewport-fit=cover` and `env(safe-area-inset-*)` padding across headers, modals, sidebars, toasts, and the bottom dock on notched and gesture-bar devices.
- **Virtual-Keyboard Viewport Stability**:
  - Uses `interactive-widget=overlays-content` so software keyboards overlay without compressing layout height.
  - Width-locked `--stable-vh` (`100svh` / `window.innerHeight` locked on width changes) plus `focusin`/`focusout` scroll stabilization (`kb-open`) prevent screen jumping when the mobile keyboard opens or closes.
  - Enforces `font-size: 16px` on text inputs on mobile/coarse pointers to prevent iOS Safari auto-zoom, alongside `touch-action: manipulation` on interactive controls.

## Tech Stack

- **Frontend**: Zero-dependency static HTML5, CSS3 (`styles.css`), and vanilla JavaScript (`js/app.js`, `js/store.js`, `js/fx.js`, `js/live-sync.js`, `js/audio-engine.js`, `js/apple-music.js`, `js/data/*`, `js/games/*`).
- **Optional Local Backend**: Zero-dependency Node.js 18+ HTTP server (`server.js`).
- **Hosting**: Deployed as a static site on **Cloudflare Pages** (`https://whatdagame.pages.dev`).

## Running Locally

### Option 1 — Static / Cloudflare Pages
Open `index.html` directly or serve the directory with any static file server (e.g. `npx serve .` or `python -m http.server`). Apple Music previews and Wikipedia thumbnails load directly in the browser.

### Option 2 — With Live Sync & Apple Music Proxy (`server.js`, zero npm dependencies)
Requires Node.js 18+:

```bash
node server.js
```

Serves the app on `http://localhost:3000` (or `PORT`) and provides:
- `GET /api/apple-music?term=...` — 24-hour cached Apple Music preview proxy.
- `GET /api/live-refresh` — Live Wikipedia stats + REST Countries populations (plus optional live Google Custom Search API when started with `GOOGLE_API_KEY` and `GOOGLE_CSE_ID`).