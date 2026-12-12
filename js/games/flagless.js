/**
 * Flagless — 5-round Daily World Flag Quiz with crisp geometric SVG flags and progressive hints.
 */
(function (global) {
  function createFlaglessGame() {
    let root = null;
    let ctx = {};
    let mode = 'daily';
    let rounds = [];
    let idx = 0;
    let results = [];
    let hintStep = 0;
    let query = '';
    let selIdx = 0;
    let revealed = false;
    let finished = false;
    const TOTAL = 5;

    function activeDateKey() {
      return ctx.dateKey || global.LessStore.getTodayKey();
    }

    function pickRounds(isDaily) {
      const list = [...global.FLAGLESS_DATA];
      const rng = isDaily
        ? global.LessStore.seededRandom(global.LessStore.hashString(activeDateKey() + ':flagless'))
        : Math.random;
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list.slice(0, TOTAL);
    }

    function load(nextMode = 'daily') {
      mode = nextMode;
      rounds = pickRounds(mode === 'daily');
      query = '';
      selIdx = 0;
      hintStep = 0;
      revealed = false;
      finished = false;
      results = [];
      idx = 0;

      if (mode === 'daily') {
        const rec = global.LessStore.getDailyRecord('flagless', activeDateKey());
        const sig = rounds.map((r) => r.name).join(',');
        if (rec && rec.sig === sig && rec.completed) {
          results = rec.results || [];
          finished = true;
        }
      }
      render();
    }

    function submitGuess(countryName) {
      if (revealed || finished) return;
      const target = rounds[idx];
      const ok = countryName && countryName.toLowerCase() === target.name.toLowerCase();
      revealed = true;
      results.push({ name: target.name, guess: countryName || 'Skipped', ok });
      if (ok && global.LessFX) global.LessFX.play('good');
      else if (global.LessFX) global.LessFX.play('bad');
      query = '';
      render();
    }

    function advance() {
      if (idx + 1 >= TOTAL) {
        finished = true;
        revealed = false;
        const score = results.filter((r) => r.ok).length;
        global.LessStore.updateStats('flagless', (s) => {
          s.played = (s.played || 0) + 1;
          s.bestScore = Math.max(s.bestScore || 0, score);
        });
        if (mode === 'daily') {
          global.LessStore.saveDailyRecord('flagless', {
            sig: rounds.map((r) => r.name).join(','),
            results,
            completed: true,
            summary: `${score}/${TOTAL}`
          }, activeDateKey());
          if (ctx.onStatusChange) ctx.onStatusChange();
        }
        if (score >= 4 && global.LessFX) { global.LessFX.play('win'); global.LessFX.confetti(); }
      } else {
        idx++;
        hintStep = 0;
        revealed = false;
      }
      render();
    }

    function matches(q) {
      const t = q.trim().toLowerCase();
      if (!t) return [];
      return global.FLAGLESS_DATA.filter((c) => c.name.toLowerCase().includes(t)).slice(0, 6);
    }

    function drawDropdown() {
      const dd = root && root.querySelector('#fl-dd');
      if (!dd) return;
      const m = matches(query);
      if (!m.length) { dd.innerHTML = ''; dd.classList.remove('open'); return; }
      dd.classList.add('open');
      dd.innerHTML = m.map((c, i) => `
        <button type="button" class="sl-option ${i === selIdx ? 'selected' : ''}" data-fi="${i}">
          <strong>${c.name}</strong>
          <span class="muted-text">${c.region}</span>
        </button>
      `).join('');
      dd.querySelectorAll('[data-fi]').forEach((el) => {
        const pick = (e) => {
          e.preventDefault();
          submitGuess(m[Number(el.dataset.fi)].name);
        };
        if ('onpointerdown' in window) el.onpointerdown = pick;
        else el.onmousedown = pick;
      });
    }

    function render() {
      if (!root) return;
      const score = results.filter((r) => r.ok).length;
      const dots = Array.from({ length: TOTAL }, (_, i) => {
        const r = results[i];
        const cls = r ? (r.ok ? 'dot-win' : 'dot-lose') : i === idx && !finished ? 'dot-cur' : '';
        return `<span class="ml-dot ${cls}"></span>`;
      }).join('');

      if (finished) {
        root.innerHTML = `
          <div class="game-shell game-flagless">
            <div class="game-toolbar">
              <div class="mode-pills">
                <button type="button" class="pill-btn ${mode === 'daily' ? 'active' : ''}" id="fl-daily">Daily · ${global.LessStore.formatDisplayDate(activeDateKey())}</button>
                <button type="button" class="pill-btn ${mode === 'unlimited' ? 'active' : ''}" id="fl-prac">Practice</button>
              </div>
              <span class="mono-num muted-text">Score ${score}/${TOTAL}</span>
            </div>
            <div class="surface-card fl-summary anim-card-in">
              <div class="ml-summary-badge">Daily Flags Complete</div>
              <h2 class="ml-summary-score mono-num">${score} / ${TOTAL}</h2>
              <div class="fl-recap-list">
                ${results.map((r, i) => {
                  const c = rounds[i];
                  return `
                    <div class="fl-recap-row">
                      <svg viewBox="0 0 90 60" class="fl-mini-svg">${c.svg}</svg>
                      <div style="flex:1;text-align:left">
                        <strong>${c.name}</strong>
                        <div class="muted-text" style="font-size:0.78rem">${c.capital} · ${c.region}</div>
                      </div>
                      <span class="${r.ok ? 'status-done' : 'fl-miss'}" style="font-weight:800">${r.ok ? '✓' : '✕'}</span>
                    </div>
                  `;
                }).join('')}
              </div>
              <div class="result-actions" style="justify-content:center;margin-top:16px">
                <button type="button" class="btn-secondary" id="fl-share">Copy Results</button>
                <button type="button" class="btn-primary" id="fl-again">Play 5 More</button>
              </div>
            </div>
          </div>
        `;
      } else {
        const cur = rounds[idx];
        const lat = revealed ? results[results.length - 1] : null;
        root.innerHTML = `
          <div class="game-shell game-flagless">
            <div class="game-toolbar">
              <div class="mode-pills">
                <button type="button" class="pill-btn ${mode === 'daily' ? 'active' : ''}" id="fl-daily">Daily · ${global.LessStore.formatDisplayDate(activeDateKey())}</button>
                <button type="button" class="pill-btn ${mode === 'unlimited' ? 'active' : ''}" id="fl-prac">Practice</button>
              </div>
              <div class="ml-dots">${dots}</div>
            </div>

            <div class="surface-card fl-card anim-card-in">
              <div class="fl-stage">
                <svg viewBox="0 0 90 60" class="fl-flag-svg" role="img" aria-label="Mystery country flag">${cur.svg}</svg>
              </div>

              ${hintStep > 0 || revealed ? `
                <div class="fl-hints">
                  <span class="fl-hint-pill">Region: <strong>${cur.region}</strong></span>
                  ${hintStep > 1 || revealed ? `<span class="fl-hint-pill">Capital: <strong>${cur.capital}</strong></span>` : ''}
                  ${hintStep > 2 || revealed ? `<span class="fl-hint-pill">Pop: <strong>${cur.pop}</strong></span>` : ''}
                </div>
              ` : ''}

              ${lat ? `
                <div class="fl-reveal">
                  <div class="fl-reveal-title ${lat.ok ? 'status-done' : 'fl-miss'}">${lat.ok ? `✓ Correct — ${cur.name}` : `✕ That’s ${cur.name}`}</div>
                  <button type="button" class="btn-primary" id="fl-next" style="width:100%;margin-top:12px">${idx + 1 >= TOTAL ? 'See Final Score →' : 'Next Flag →'}</button>
                </div>
              ` : `
                <div class="sl-search-row" style="margin-top:14px">
                  <div class="sl-search-wrap" style="flex:1">
                    <input type="text" id="fl-in" class="text-input" autocomplete="off" placeholder="Search country name..." value="${query.replace(/"/g, '&quot;')}" />
                    <div class="sl-dropdown" id="fl-dd"></div>
                  </div>
                  <button type="button" class="btn-secondary" id="fl-hint" ${hintStep >= 3 ? 'disabled' : ''}>Hint</button>
                  <button type="button" class="btn-ghost" id="fl-skip">Skip</button>
                </div>
              `}
            </div>
          </div>
        `;
      }

      root.querySelector('#fl-daily').onclick = () => load('daily');
      root.querySelector('#fl-prac').onclick = () => load('unlimited');
      const inp = root.querySelector('#fl-in');
      if (inp) {
        const isCoarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        if (window.innerWidth > 640 && !isCoarse) inp.focus({ preventScroll: true });
        inp.oninput = (e) => { query = e.target.value; selIdx = 0; drawDropdown(); };
        inp.onfocus = () => { if (query.trim()) drawDropdown(); };
        inp.onblur = () => {
          setTimeout(() => {
            const d = root && root.querySelector('#fl-dd');
            if (d) d.classList.remove('open');
          }, 150);
        };
        inp.onkeydown = (e) => {
          const m = matches(query);
          if (!m.length) return;
          if (e.key === 'ArrowDown') { e.preventDefault(); selIdx = (selIdx + 1) % m.length; drawDropdown(); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); selIdx = (selIdx - 1 + m.length) % m.length; drawDropdown(); }
          else if (e.key === 'Enter') { e.preventDefault(); submitGuess(m[Math.max(0, selIdx)].name); }
        };
      }
      const hb = root.querySelector('#fl-hint');
      if (hb) hb.onclick = () => { if (global.LessFX) global.LessFX.play('pop'); hintStep = Math.min(3, hintStep + 1); render(); };
      const sk = root.querySelector('#fl-skip');
      if (sk) sk.onclick = () => submitGuess(null);
      const nx = root.querySelector('#fl-next');
      if (nx) nx.onclick = advance;
      const sh = root.querySelector('#fl-share');
      if (sh) sh.onclick = () => {
        if (ctx.copyText) ctx.copyText(`.whatdagame Flagless ${score}/${TOTAL}\n${results.map((r) => (r.ok ? '🟩' : '🟥')).join('')}`);
      };
      const ag = root.querySelector('#fl-again');
      if (ag) ag.onclick = () => load('unlimited');
    }

    return {
      mount(el, c) {
        root = el;
        ctx = c || {};
        load('daily');
      },
      unmount() { root = null; }
    };
  }

  global.FlaglessGame = createFlaglessGame;
})(window);
