# .whatdagame

A sleek, minimalist daily puzzle suite featuring **9 games**, a collapsible activity & streak sidebar, **Apple Music API** song previews (with automatic synth fallback), rich visual How-to-Play guides, a full past **Archive Calendar**, 14 custom studio illustrations, and all **8 official Antigravity Settings color themes**.

## Included Games (9 Daily Puzzles)

1. **Wordless** — Variable **3 to 7-letter** daily & unlimited word puzzles with Hard Mode, Custom secrets, and the `Custom | - len + | Results` bar.
2. **Songless** — Streams real **Apple Music API** 30-second song previews (`0.1s → 0.5s → 2s → 4s → 8s → 15s`) with album art reveal and seamless Web Audio synth fallback across *Top Hits*, *Pop*, *Rock*, *Hip Hop*, and *EDM*.
3. **Spelling Bee** — **5-round Audio Spelling Bee** using Web Speech synthesis, progressive difficulty, **Definition** & **Sentence** hints, and QWERTY input — plus a **Honeycomb** 7-letter toggle.
4. **More/less** — Dramatic side-by-side clickable photo comparison cards across 5 categories (*Google Searches*, *Spotify Streams*, *YouTube Subs*, *Movie Ratings*, *Populations*).
5. **Clueless** — Semantic proximity word hunt with vivid green/orange/red heat bars, `#1` tracker, and `•••` quick menu.
6. **Guessless** — **75 estimation questions** (including Dec 2026 Google-verified facts), 5-icon round bar, built-in **Fermi Mini Calculator (`🖩`)**, `+K/+M/+B/+T` chips, and logarithmic Quick Dial.
7. **Linkless** — 4×4 Word Connections across 12 curated daily boards (4 difficulty tiers, 4 mistakes).
8. **Mathless** — Daily 8-tile arithmetic equation puzzle (`12+35=47`, `9*8-14=58`, etc.) with live validation.
9. **Flagless** — 5-round World Flag quiz featuring 42 crisp geometric SVG flags with Region, Capital, and Population hints.

## Appearance · Antigravity Settings Themes (`◐`)

Switch anytime between `Auto`, `Light`, `Solarized Light`, `Colorblind-Friendly Light`, `Dark`, `Solarized Dark`, `Tokyo Night`, and `Colorblind-Friendly Dark`.

## Running Locally

### Option 1 — Static / GitHub Pages
Open `index.html` directly or enable GitHub Pages on `main` (`/`). Apple Music previews and Wikipedia thumbnails load directly in the browser.

### Option 2 — With Live Sync & Apple Music Proxy (`server.js`, zero npm dependencies)
Requires Node.js 18+:

```bash
node server.js
```

Provides:
- `GET /api/apple-music?term=...` — 24-hour cached Apple Music preview proxy.
- `GET /api/live-refresh` — Live Wikipedia stats + REST Countries populations (plus optional live Google Custom Search API when started with `GOOGLE_API_KEY` and `GOOGLE_CSE_ID`).
