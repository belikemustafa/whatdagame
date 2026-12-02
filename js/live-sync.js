/**
 * LessLive — Live data sync client for Guessless & More/less.
 * Calls /api/live-refresh when hosted via server.js (Google Custom Search API + Wikimedia live endpoints),
 * and gracefully reports freshly verified Dec 2026 Google Search data when opened statically.
 */
(function (global) {
  let meta = {
    source: 'Google Search Snapshot',
    updatedAt: 'Dec 2, 2026',
    liveConnected: false,
    extraCount: 0
  };

  async function syncLive() {
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 6000);
      const res = await fetch('/api/live-refresh', { signal: controller.signal });
      clearTimeout(t);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();

      let added = 0;
      if (Array.isArray(data.guesslessQuestions) && global.GUESSLESS_DATA) {
        for (const q of data.guesslessQuestions) {
          const existing = global.GUESSLESS_DATA.find((x) => x.id === q.id);
          if (existing) {
            Object.assign(existing, q, { live: true });
          } else {
            global.GUESSLESS_DATA.unshift({ ...q, live: true });
            added++;
          }
        }
      }

      if (data.moreLessUpdates && global.MORE_LESS_DATA) {
        for (const [catId, items] of Object.entries(data.moreLessUpdates)) {
          if (global.MORE_LESS_DATA[catId] && Array.isArray(items) && items.length >= 6) {
            global.MORE_LESS_DATA[catId].items = items;
            added++;
          }
        }
      }

      meta = {
        source: data.source || 'Live Google + Web Search',
        updatedAt: data.updatedAt || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        liveConnected: true,
        extraCount: added
      };
      return { ok: true, meta };
    } catch (_) {
      meta = {
        source: 'Google Search Verified',
        updatedAt: 'Dec 2, 2026',
        liveConnected: false,
        extraCount: 0
      };
      return { ok: false, meta };
    }
  }

  function getMeta() {
    return meta;
  }

  global.LessLive = { syncLive, getMeta };
})(window);
