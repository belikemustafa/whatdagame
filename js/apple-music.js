/**
 * AppleMusicPlayer — Streams real 30-second previews & album art from the Apple Music
 * (iTunes Search) API with automatic precision snippet cutoff and Web Audio synth fallback.
 */
(function (global) {
  const trackCache = new Map();
  let activeAudio = null;
  let rafId = null;
  let stopTimer = null;

  function stop() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (stopTimer) { clearTimeout(stopTimer); stopTimer = null; }
    if (activeAudio) {
      try { activeAudio.pause(); activeAudio.src = ''; } catch (_) {}
      activeAudio = null;
    }
    if (global.LessAudio) global.LessAudio.stop();
  }

  async function queryAppleMusic(term) {
    const clean = (term || '').trim();
    if (!clean) return [];
    const cacheKey = clean.toLowerCase();
    if (trackCache.has(cacheKey)) return trackCache.get(cacheKey);

    // 1) Try same-origin /api/apple-music proxy first (when hosted on server.js)
    if (/^https?:/.test(global.location.protocol)) {
      try {
        const res = await fetch(`/api/apple-music?term=${encodeURIComponent(clean)}`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.results) && data.results.length) {
            trackCache.set(cacheKey, data.results);
            return data.results;
          }
        }
      } catch (_) {}
    }

    // 2) Direct Apple Music / iTunes Search API (CORS-enabled on GitHub Pages / browsers)
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 5000);
      const url = `https://itunes.apple.com/search?term=${encodeURIComponent(clean)}&media=music&entity=song&limit=6`;
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(t);
      if (res.ok) {
        const data = await res.json();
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
        if (items.length) {
          trackCache.set(cacheKey, items);
          return items;
        }
      }
    } catch (_) {}

    return [];
  }

  async function resolveTrack(song) {
    if (!song) return null;
    const query = `${song.title} ${song.artist.split(' ft.')[0].split(' &')[0]}`;
    const results = await queryAppleMusic(query);
    if (!results.length) return null;
    const tLow = song.title.toLowerCase();
    const aLow = song.artist.toLowerCase().split(' ft.')[0];
    const best =
      results.find((r) => r.title.toLowerCase().includes(tLow) && r.artist.toLowerCase().includes(aLow)) ||
      results.find((r) => r.title.toLowerCase().includes(tLow)) ||
      results[0];
    return best || null;
  }

  async function playSnippet(song, durationSec, onProgress, onDone, onSourceChange) {
    stop();
    const match = await resolveTrack(song);

    if (match && match.previewUrl) {
      try {
        const audio = new Audio(match.previewUrl);
        audio.crossOrigin = 'anonymous';
        audio.preload = 'auto';
        activeAudio = audio;

        await new Promise((resolve, reject) => {
          const onReady = () => { cleanup(); resolve(); };
          const onErr = () => { cleanup(); reject(new Error('Audio load error')); };
          const timer = setTimeout(() => { cleanup(); reject(new Error('Timeout')); }, 4500);
          function cleanup() {
            clearTimeout(timer);
            audio.removeEventListener('canplay', onReady);
            audio.removeEventListener('error', onErr);
          }
          audio.addEventListener('canplay', onReady, { once: true });
          audio.addEventListener('error', onErr, { once: true });
          audio.play().then(onReady).catch(() => {});
        });

        if (activeAudio !== audio) return;
        audio.currentTime = 0;
        await audio.play();
        if (onSourceChange) onSourceChange({ source: 'apple', artwork: match.artwork, track: match });

        const startTs = performance.now();
        const durMs = Math.max(120, durationSec * 1000);

        const tick = () => {
          if (activeAudio !== audio) return;
          const elapsed = (performance.now() - startTs) / 1000;
          const ratio = Math.min(1, elapsed / durationSec);
          if (onProgress) onProgress(ratio, Math.min(durationSec, elapsed));
          if (elapsed < durationSec && !audio.ended) {
            rafId = requestAnimationFrame(tick);
          }
        };
        rafId = requestAnimationFrame(tick);

        stopTimer = setTimeout(() => {
          if (activeAudio === audio) {
            stop();
            if (onDone) onDone();
          }
        }, durMs);
        return;
      } catch (_) {
        stop();
      }
    }

    // Fallback to built-in Web Audio API polyphonic synthesizer
    if (onSourceChange) onSourceChange({ source: 'synth', artwork: null });
    if (global.LessAudio) {
      global.LessAudio.playSnippet(song, durationSec, onProgress, onDone);
    } else if (onDone) {
      onDone();
    }
  }

  global.AppleMusicPlayer = {
    queryAppleMusic,
    resolveTrack,
    playSnippet,
    stop
  };
})(window);
