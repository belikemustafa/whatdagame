# Lessgames (`whatdagame`)

A clean, minimalist daily puzzle web app featuring six browser games, a full past **Archive Calendar**, tactile Web Audio sound effects + confetti, 11 custom minimalist illustrations, all 8 official Antigravity Settings color themes, and optional live trivia syncing.

## Included Games

- **Wordless** — 5-letter word puzzle (2,250 answers / 4,673 valid words) with Daily, Unlimited, Hard Mode, and Custom word challenges.
- **Songless** — Web Audio API polyphonic synth music-guessing game (26 playable hooks across *Top Hits*, *Pop*, *Rock*, *Hip Hop*, and *EDM*).
- **Spelling Bee** — Interactive SVG honeycomb word builder (14 verified pangram hives, shuffle, hints, and ranks up to Queen Bee).
- **More/less** — Higher-or-lower comparison game across 5 categories (*Google Searches*, *Spotify Streams*, *YouTube Subs*, *Movie Ratings*, *Populations*) with mobile swipe up/down gestures.
- **Clueless** — Semantic proximity word hunt (16 themed puzzles with heat bars & hints).
- **Guessless** — Numerical estimation challenge with **75 questions** (including Dec 2026 Google-verified facts), `+K/+M/+B/+T` chips, and a logarithmic Quick Dial slider.
- **Archive Calendar** — Play and persist any past daily puzzle across all 6 games.

## Themes (Antigravity Settings)

Click the **`◐`** button in the top bar to switch between all 8 themes:
`Auto`, `Light`, `Solarized Light`, `Colorblind-Friendly Light`, `Dark`, `Solarized Dark`, `Tokyo Night`, and `Colorblind-Friendly Dark`.

## Running Locally

### Option 1 — Static / GitHub Pages
Open `index.html` directly or deploy the repository root to GitHub Pages / Netlify / Vercel.

### Option 2 — With Live Trivia Sync (`server.js`, zero npm dependencies)
Requires Node.js 18+:

```bash
node server.js
```

This serves the app and enables `GET /api/live-refresh` (pulling live Wikipedia statistics and REST Countries populations automatically). To also enable live Google Custom Search queries:

```bash
GOOGLE_API_KEY=your_key GOOGLE_CSE_ID=your_cx node server.js
```
