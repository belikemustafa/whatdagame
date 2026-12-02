/**
 * Lessgames Live Server (zero external npm dependencies, Node.js 18+).
 * Serves the static Lessgames website AND provides GET /api/live-refresh to pull
 * live updated trivia & rankings from Google Custom Search JSON API (when configured)
 * plus live public Wikimedia / REST Countries APIs.
 *
 * Usage:
 *   node server.js
 * Optional Google Custom Search live queries:
 *   GOOGLE_API_KEY=your_key GOOGLE_CSE_ID=your_cx node server.js
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes
let cachedPayload = null;
let cachedAt = 0;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

async function fetchJson(url, headers = {}) {
  const res = await fetch(url, { headers: { 'User-Agent': 'LessgamesLiveBot/1.0', ...headers } });
  if (!res.ok) throw new Error(`Fetch ${url} -> ${res.status}`);
  return res.json();
}

function extractFirstNumber(text) {
  const m = /(\d[\d,]*(?:\.\d+)?)\s*(trillion|billion|million|thousand)?/i.exec(text || '');
  if (!m) return null;
  let val = parseFloat(m[1].replace(/,/g, ''));
  const mult = { thousand: 1e3, million: 1e6, billion: 1e9, trillion: 1e12 };
  if (m[2]) val *= mult[m[2].toLowerCase()] || 1;
  return Number.isFinite(val) && val > 0 ? Math.round(val) : null;
}

async function queryGoogleCustomSearch(query) {
  const key = process.env.GOOGLE_API_KEY;
  const cx = process.env.GOOGLE_CSE_ID;
  if (!key || !cx) return null;
  const url = `https://www.googleapis.com/customsearch/v1?key=${encodeURIComponent(key)}&cx=${encodeURIComponent(cx)}&q=${encodeURIComponent(query)}&num=3`;
  const data = await fetchJson(url);
  return (data.items || []).map((i) => `${i.title} ${i.snippet}`).join(' ');
}

async function buildLiveRefreshPayload() {
  const now = Date.now();
  if (cachedPayload && now - cachedAt < CACHE_TTL_MS) return cachedPayload;

  const guesslessQuestions = [];
  const moreLessUpdates = {};
  const sources = [];

  // 1) Optional Google Custom Search API live queries
  if (process.env.GOOGLE_API_KEY && process.env.GOOGLE_CSE_ID) {
    sources.push('Google Custom Search API');
    const googleProbes = [
      { id: 'q5', cat: 'Live 2026', query: 'current world population billion 2026', prompt: 'What is the current human population of planet Earth?', unit: 'People', min: 7e9, max: 11e9 },
      { id: 'q2', cat: 'Live 2026', query: 'MrBeast YouTube subscribers million', prompt: 'How many subscribers does MrBeast currently have on YouTube?', unit: 'Subscribers', min: 200e6, max: 1.5e9 },
      { id: 'q6', cat: 'Space', query: 'how many Starlink satellites in orbit', prompt: 'How many Starlink satellites are currently in Earth orbit?', unit: 'Satellites', min: 5000, max: 50000 }
    ];
    for (const probe of googleProbes) {
      try {
        const text = await queryGoogleCustomSearch(probe.query);
        const num = extractFirstNumber(text);
        if (num && num >= probe.min && num <= probe.max) {
          guesslessQuestions.push({
            id: probe.id,
            category: probe.cat,
            prompt: probe.prompt,
            unit: probe.unit,
            answer: num,
            explanation: `Live figure refreshed via Google Search (${num.toLocaleString()}).`,
            live: true
          });
        }
      } catch (_) {}
    }
  }

  // 2) Live English Wikipedia statistics (free, no key needed)
  try {
    const wiki = await fetchJson('https://en.wikipedia.org/w/api.php?action=query&meta=siteinfo&siprop=statistics&format=json');
    const stats = wiki?.query?.statistics;
    if (stats?.articles) {
      sources.push('Live Wikipedia API');
      guesslessQuestions.push({
        id: 'q3',
        category: 'Live 2026',
        prompt: 'How many total English articles are live on Wikipedia right now?',
        unit: 'Articles',
        answer: stats.articles,
        explanation: `Live Wikipedia API reports exactly ${stats.articles.toLocaleString()} English articles.`,
        live: true
      });
    }
    if (stats?.users) {
      guesslessQuestions.push({
        id: 'live-wiki-users',
        category: 'Tech',
        prompt: 'How many registered user accounts exist on English Wikipedia right now?',
        unit: 'Accounts',
        answer: stats.users,
        explanation: `Live Wikipedia stats report ${stats.users.toLocaleString()} registered accounts.`,
        live: true
      });
    }
  } catch (_) {}

  // 3) Live World Populations via REST Countries (free, no key needed)
  try {
    const countries = await fetchJson('https://restcountries.com/v3.1/all?fields=name,population,subregion');
    if (Array.isArray(countries) && countries.length > 30) {
      sources.push('Live World Population API');
      const top = countries
        .filter((c) => c.population > 300000 && c.name?.common)
        .sort((a, b) => b.population - a.population)
        .slice(0, 40)
        .map((c) => ({ name: c.name.common, sub: c.subregion || 'World', value: c.population }));
      if (top.length >= 20) moreLessUpdates.populations = top;
    }
  } catch (_) {}

  const payload = {
    source: sources.length ? sources.join(' + ') : 'Google Search Snapshot',
    updatedAt: new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
    guesslessQuestions,
    moreLessUpdates
  };
  cachedPayload = payload;
  cachedAt = now;
  return payload;
}

const appleCache = new Map();

async function searchAppleMusic(term) {
  const key = term.trim().toLowerCase();
  if (!key) return [];
  const hit = appleCache.get(key);
  if (hit && Date.now() - hit.at < 86400000) return hit.items;
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=music&entity=song&limit=6`;
  const data = await fetchJson(url);
  const items = (data.results || [])
    .filter((r) => r.previewUrl)
    .map((r) => ({
      trackId: r.trackId,
      title: r.trackName,
      artist: r.artistName,
      album: r.collectionName || '',
      year: r.releaseDate ? r.releaseDate.slice(0, 4) : '',
      previewUrl: r.previewUrl,
      artwork: (r.artworkUrl100 || '').replace('100x100bb', '400x400bb')
    }));
  appleCache.set(key, { at: Date.now(), items });
  return items;
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
  const urlPath = parsedUrl.pathname;

  if (urlPath === '/api/apple-music') {
    const term = parsedUrl.searchParams.get('term') || '';
    try {
      const results = await searchAppleMusic(term);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=3600' });
      res.end(JSON.stringify({ results }));
    } catch (err) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ results: [], error: err.message }));
    }
    return;
  }

  if (urlPath === '/api/live-refresh') {
    try {
      const data = await buildLiveRefreshPayload();
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(data));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  let filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(content);
  });
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Lessgames live server running on http://localhost:${PORT}`);
    if (!process.env.GOOGLE_API_KEY) {
      console.log('Tip: Set GOOGLE_API_KEY and GOOGLE_CSE_ID for live Google Custom Search API queries (Wikimedia/REST Countries live APIs are active by default).');
    }
  });
}

module.exports = { server, buildLiveRefreshPayload };
