/**
 * Persistent state manager, deterministic daily seeding, and statistics tracker.
 * Falls back gracefully to in-memory storage if localStorage is unavailable.
 */
(function (global) {
  const STORAGE_KEY = 'lessgames_state_v1';
  const memoryStore = {};

  function safeRead() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {
      if (memoryStore[STORAGE_KEY]) return JSON.parse(memoryStore[STORAGE_KEY]);
    }
    return createDefaultState();
  }

  function safeWrite(state) {
    const serialized = JSON.stringify(state);
    try {
      global.localStorage.setItem(STORAGE_KEY, serialized);
    } catch (_) {
      memoryStore[STORAGE_KEY] = serialized;
    }
  }

  function createDefaultState() {
    return {
      theme: null,
      daily: {},
      stats: {
        wordless: { played: 0, won: 0, streak: 0, bestStreak: 0, dist: [0, 0, 0, 0, 0, 0] },
        songless: { played: 0, won: 0, streak: 0, bestStreak: 0 },
        spellingBee: { played: 0, won: 0, bestScore: 0, pangrams: 0 },
        moreLess: { played: 0, bestStreak: 0, dailyBest: 0 },
        clueless: { played: 0, won: 0, bestGuesses: null },
        guessless: { played: 0, bestScore: 0 },
        linkless: { played: 0, won: 0, streak: 0 },
        mathless: { played: 0, won: 0, streak: 0 },
        flagless: { played: 0, bestScore: 0 }
      }
    };
  }

  function getTodayKey(offsetDays = 0) {
    const now = new Date();
    if (offsetDays) now.setDate(now.getDate() + offsetDays);
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatDisplayDate(dateKey) {
    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const ord = (n) => {
      const s = ['th', 'st', 'nd', 'rd'];
      const v = n % 100;
      return n + (s[(v - 20) % 10] || s[v] || s[0]);
    };
    return `${months[dt.getMonth()]} ${ord(dt.getDate())}`;
  }

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function seededRandom(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function getDayIndex(dateKey) {
    const [y, m, d] = dateKey.split('-').map(Number);
    const epoch = new Date(2025, 0, 1);
    const cur = new Date(y, m - 1, d);
    return Math.max(0, Math.floor((cur - epoch) / 86400000));
  }

  function getState() {
    const st = safeRead();
    const def = createDefaultState();
    if (!st.daily) st.daily = {};
    if (!st.stats) st.stats = def.stats;
    for (const k of Object.keys(def.stats)) {
      if (!st.stats[k]) st.stats[k] = def.stats[k];
    }
    return st;
  }

  function getDailyRecord(gameId, dateKey = getTodayKey()) {
    const st = getState();
    return (st.daily[dateKey] && st.daily[dateKey][gameId]) || null;
  }

  function saveDailyRecord(gameId, record, dateKey = getTodayKey()) {
    const st = getState();
    if (!st.daily[dateKey]) st.daily[dateKey] = {};
    st.daily[dateKey][gameId] = record;
    safeWrite(st);
  }

  function updateStats(gameId, updater) {
    const st = getState();
    if (!st.stats[gameId]) st.stats[gameId] = {};
    updater(st.stats[gameId]);
    safeWrite(st);
  }

  const ALL_GAME_KEYS = ['wordless', 'songless', 'spellingBee', 'moreLess', 'clueless', 'guessless', 'linkless', 'mathless', 'flagless'];

  function getTodayCompletionCount(dateKey = getTodayKey()) {
    const st = getState();
    const day = st.daily[dateKey] || {};
    return ALL_GAME_KEYS.filter((id) => day[id] && day[id].completed).length;
  }

  function getRecentActivity(days = 7) {
    const st = getState();
    const out = [];
    for (let i = days - 1; i >= 0; i--) {
      const dk = getTodayKey(-i);
      const day = st.daily[dk] || {};
      const count = ALL_GAME_KEYS.filter((id) => day[id] && day[id].completed).length;
      const dayNum = Number(dk.split('-')[2]);
      out.push({ dateKey: dk, dayNum, count, isToday: i === 0 });
    }
    return out;
  }

  function getTheme() {
    return getState().theme;
  }

  function setTheme(theme) {
    const st = getState();
    st.theme = theme;
    safeWrite(st);
  }

  global.LessStore = {
    ALL_GAME_KEYS,
    getTodayKey,
    formatDisplayDate,
    hashString,
    seededRandom,
    getDayIndex,
    getState,
    getDailyRecord,
    saveDailyRecord,
    updateStats,
    getTodayCompletionCount,
    getRecentActivity,
    getTheme,
    setTheme
  };
})(window);
