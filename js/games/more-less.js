/**
 * More/less — Side-by-side clickable visual comparison cards matching pasted_3.png:
 * Active pill + category icon strip, dramatic framed cards with live Wikipedia thumbnails
 * (and minimalist studio art fallback), animated counter reveal, Daily 10 & Endless modes.
 */
(function (global) {
  const thumbCache = new Map();

  async function fetchWikiThumb(name) {
    const key = name.toLowerCase();
    if (thumbCache.has(key)) return thumbCache.get(key);
    try {
      const slug = encodeURIComponent(name.replace(/\s+/g, '_'));
      const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`);
      if (res.ok) {
        const data = await res.json();
        const url = (data.thumbnail && data.thumbnail.source) || (data.originalimage && data.originalimage.source) || null;
        thumbCache.set(key, url);
        return url;
      }
    } catch (_) {}
    thumbCache.set(key, null);
    return null;
  }

  function createMoreLessGame() {
    let root = null;
    let ctx = {};
    let catId = 'google';
    let mode = 'daily';
    let deck = [];
    let round = 0;
    let score = 0;
    let streak = 0;
    let results = [];
    let revealing = false;
    let pickedSide = null; // 'left' | 'right'
    let lastOutcome = null; // 'right' | 'wrong'
    let finished = false;
    let timer = null;

    const DAILY_ROUNDS = 10;
    const CAT_ICONS = { google: '🔍', spotify: '♫', youtube: '▶', movies: '🎬', populations: '🌐' };

    function activeDateKey() {
      return ctx.dateKey || global.LessStore.getTodayKey();
    }

    function buildDeck(cId, isDaily) {
      const arr = [...global.MORE_LESS_DATA[cId].items];
      const rng = isDaily
        ? global.LessStore.seededRandom(global.LessStore.hashString(`${activeDateKey()}:ml:${cId}`))
        : Math.random;
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    }

    function start(nextCat = catId, nextMode = mode) {
      if (timer) { clearTimeout(timer); timer = null; }
      catId = nextCat;
      mode = nextMode;
      deck = buildDeck(catId, mode === 'daily');
      round = 0;
      score = 0;
      streak = 0;
      results = [];
      revealing = false;
      pickedSide = null;
      lastOutcome = null;
      finished = false;
      render();
    }

    function pick(side) {
      if (revealing || finished) return;
      const left = deck[round % deck.length];
      const right = deck[(round + 1) % deck.length];
      const ok =
        (side === 'left' && left.value >= right.value) ||
        (side === 'right' && right.value >= left.value);

      revealing = true;
      pickedSide = side;
      lastOutcome = ok ? 'right' : 'wrong';
      results.push(ok);
      if (ok) {
        score++;
        streak++;
        if (global.LessFX) global.LessFX.play('good');
      } else if (global.LessFX) {
        global.LessFX.play('bad');
      }
      render();

      const cat = global.MORE_LESS_DATA[catId];
      const lEl = root && root.querySelector('#ml-lval');
      const rEl = root && root.querySelector('#ml-rval');
      const t0 = performance.now();
      (function anim(now) {
        const t = Math.min(1, (now - t0) / 480);
        const e = 1 - Math.pow(1 - t, 3);
        if (lEl) lEl.textContent = cat.format(left.value * e);
        if (rEl) rEl.textContent = cat.format(right.value * e);
        if (t < 1) requestAnimationFrame(anim);
        else {
          if (lEl) lEl.textContent = cat.format(left.value);
          if (rEl) rEl.textContent = cat.format(right.value);
        }
      })(t0);

      timer = setTimeout(() => {
        if (mode === 'endless' && !ok) {
          finished = true;
          revealing = false;
          global.LessStore.updateStats('moreLess', (s) => {
            s.played = (s.played || 0) + 1;
            s.bestStreak = Math.max(s.bestStreak || 0, streak);
          });
          if (streak >= 5 && global.LessFX) { global.LessFX.play('win'); global.LessFX.confetti(); }
          render();
          return;
        }
        round++;
        if (mode === 'daily' && round >= DAILY_ROUNDS) {
          finished = true;
          revealing = false;
          global.LessStore.updateStats('moreLess', (s) => {
            s.played = (s.played || 0) + 1;
            s.dailyBest = Math.max(s.dailyBest || 0, score);
          });
          global.LessStore.saveDailyRecord('moreLess', {
            completed: true,
            score,
            category: cat.label,
            summary: `${score}/${DAILY_ROUNDS}`
          }, activeDateKey());
          if (score >= 7 && global.LessFX) { global.LessFX.play('win'); global.LessFX.confetti(); }
          if (ctx.onStatusChange) ctx.onStatusChange();
          render();
          return;
        }
        revealing = false;
        pickedSide = null;
        lastOutcome = null;
        render();
      }, 1200);
    }

    function hydrateThumbs(left, right) {
      [
        ['#ml-bg-left', left.name],
        ['#ml-bg-right', right.name]
      ].forEach(([sel, name]) => {
        fetchWikiThumb(name).then((url) => {
          if (!url || !root) return;
          const img = root.querySelector(sel);
          if (img && img.dataset.name === name) img.src = url;
        });
      });
    }

    function render() {
      if (!root) return;
      const cat = global.MORE_LESS_DATA[catId];
      const left = deck[round % deck.length];
      const right = deck[(round + 1) % deck.length];
      const stats = global.LessStore.getState().stats.moreLess || {};
      const fallbackArt = `assets/cat-${cat.id}.webp`;

      const catTabs = Object.values(global.MORE_LESS_DATA).map((c) => {
        const active = c.id === catId;
        return `<button type="button" class="ml-cat-tab ${active ? 'active' : ''}" data-cat="${c.id}" title="${c.label}">${active ? c.label : (CAT_ICONS[c.id] || c.label)}</button>`;
      }).join('');

      const dots = Array.from({ length: DAILY_ROUNDS }, (_, i) => {
        const st = i < results.length ? (results[i] ? 'dot-win' : 'dot-lose') : i === round && !finished ? 'dot-cur' : '';
        return `<span class="ml-dot ${st}"></span>`;
      }).join('');

      if (finished) {
        root.innerHTML = `
          <div class="game-shell game-moreless-v2">
            <div class="ml-top-bar">
              <div class="ml-cat-strip">${catTabs}</div>
              <div class="mode-pills">
                <button type="button" class="pill-btn ${mode === 'daily' ? 'active' : ''}" data-mode="daily">Daily 10</button>
                <button type="button" class="pill-btn ${mode === 'endless' ? 'active' : ''}" data-mode="endless">Endless</button>
              </div>
            </div>
            <div class="surface-card ml-summary anim-card-in">
              <div class="ml-summary-badge">${mode === 'daily' ? 'Daily 10 Complete' : 'Streak Ended'}</div>
              <h2 class="ml-summary-score mono-num">${mode === 'daily' ? `${score} / ${DAILY_ROUNDS}` : `${streak} in a row`}</h2>
              <p class="muted-text">${cat.label} · Best Endless Streak: ${stats.bestStreak || streak}</p>
              ${mode === 'daily' ? `<div class="ml-dots" style="justify-content:center;margin:14px 0">${dots}</div>` : ''}
              <div class="result-actions" style="justify-content:center;margin-top:16px">
                <button type="button" class="btn-secondary" id="ml-copy">Copy Results</button>
                <button type="button" class="btn-primary" id="ml-again">${mode === 'daily' ? 'Try Endless' : 'Play Again'}</button>
              </div>
            </div>
          </div>
        `;
      } else {
        const lThumb = thumbCache.get(left.name.toLowerCase()) || fallbackArt;
        const rThumb = thumbCache.get(right.name.toLowerCase()) || fallbackArt;
        const lState = revealing && pickedSide === 'left' ? (lastOutcome === 'right' ? 'ml-pick-ok' : 'ml-pick-bad') : '';
        const rState = revealing && pickedSide === 'right' ? (lastOutcome === 'right' ? 'ml-pick-ok' : 'ml-pick-bad') : '';

        root.innerHTML = `
          <div class="game-shell game-moreless-v2">
            <div class="ml-top-bar">
              <div class="ml-cat-strip">${catTabs}</div>
              <div class="mode-pills">
                <button type="button" class="pill-btn ${mode === 'daily' ? 'active' : ''}" data-mode="daily">Daily 10</button>
                <button type="button" class="pill-btn ${mode === 'endless' ? 'active' : ''}" data-mode="endless">Endless</button>
              </div>
            </div>

            <div class="ml-status-row">
              ${mode === 'daily'
                ? `<div class="ml-dots">${dots}</div><span class="mono-num muted-text">Which has more ${cat.unit}? · ${score}/${DAILY_ROUNDS}</span>`
                : `<strong class="mono-num">Streak: ${streak}</strong><span class="mono-num muted-text">Best: ${Math.max(stats.bestStreak || 0, streak)}</span>`}
            </div>

            <div class="ml-duel-grid">
              <button type="button" class="ml-photo-card ${lState}" id="ml-pick-left" ${revealing ? 'disabled' : ''}>
                <img id="ml-bg-left" data-name="${left.name.replace(/"/g, '&quot;')}" src="${lThumb}" alt="${left.name}" class="ml-photo-bg" />
                <div class="ml-photo-scrim"></div>
                <div class="ml-photo-content">
                  <div class="ml-photo-pill">${left.name}</div>
                  <div class="ml-photo-sub">${left.sub}</div>
                  ${revealing ? `<div class="ml-photo-val mono-num" id="ml-lval">${cat.format(0)}</div><div class="ml-photo-unit">${cat.unit}</div>` : '<div class="ml-tap-cue">Tap if higher ▲</div>'}
                </div>
              </button>

              <div class="ml-duel-or ${lastOutcome === 'right' ? 'vs-right' : lastOutcome === 'wrong' ? 'vs-wrong' : ''}">
                ${lastOutcome === 'right' ? '✓' : lastOutcome === 'wrong' ? '✕' : 'OR'}
              </div>

              <button type="button" class="ml-photo-card ${rState}" id="ml-pick-right" ${revealing ? 'disabled' : ''}>
                <img id="ml-bg-right" data-name="${right.name.replace(/"/g, '&quot;')}" src="${rThumb}" alt="${right.name}" class="ml-photo-bg" />
                <div class="ml-photo-scrim"></div>
                <div class="ml-photo-content">
                  <div class="ml-photo-pill">${right.name}</div>
                  <div class="ml-photo-sub">${right.sub}</div>
                  ${revealing ? `<div class="ml-photo-val mono-num" id="ml-rval">${cat.format(0)}</div><div class="ml-photo-unit">${cat.unit}</div>` : '<div class="ml-tap-cue">Tap if higher ▲</div>'}
                </div>
              </button>
            </div>
          </div>
        `;
        hydrateThumbs(left, right);
      }

      root.querySelectorAll('[data-cat]').forEach((b) => (b.onclick = () => { if (global.LessFX) global.LessFX.play('tap'); start(b.dataset.cat, mode); }));
      root.querySelectorAll('[data-mode]').forEach((b) => (b.onclick = () => { if (global.LessFX) global.LessFX.play('tap'); start(catId, b.dataset.mode); }));
      const pl = root.querySelector('#ml-pick-left');
      const pr = root.querySelector('#ml-pick-right');
      if (pl) pl.onclick = () => pick('left');
      if (pr) pr.onclick = () => pick('right');
      const cp = root.querySelector('#ml-copy');
      if (cp) cp.onclick = () => {
        const txt = mode === 'daily' ? `.whatdagame More/less · ${cat.label} (${score}/${DAILY_ROUNDS})\n${results.map((r) => (r ? '🟢' : '🔴')).join('')}` : `.whatdagame More/less Endless · ${cat.label}\n🔥 Streak: ${streak}`;
        if (ctx.copyText) ctx.copyText(txt);
      };
      const ag = root.querySelector('#ml-again');
      if (ag) ag.onclick = () => start(catId, 'endless');
    }

    return {
      mount(el, c) {
        root = el;
        ctx = c || {};
        start('google', 'daily');
      },
      unmount() {
        if (timer) clearTimeout(timer);
        root = null;
      }
    };
  }

  global.MoreLessGame = createMoreLessGame;
})(window);
