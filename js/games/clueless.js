/**
 * Clueless — Semantic proximity puzzle matching pasted_4.png:
 * Single sleek search input with #1 indicator + ••• action menu, and vivid solid heat-bar rows.
 */
(function (global) {
  function createCluelessGame() {
    let root = null;
    let ctx = {};
    let mode = 'daily';
    let puzzleIdx = 0;
    let puzzle = null;
    let guesses = [];
    let latestWord = null;
    let hintsUsed = 0;
    let finished = false;
    let gaveUp = false;
    let menuOpen = false;

    function activeDateKey() {
      return ctx.dateKey || global.LessStore.getTodayKey();
    }

    function loadDaily() {
      mode = 'daily';
      puzzleIdx = global.LessStore.getDayIndex(activeDateKey()) % global.CLUELESS_DATA.length;
      puzzle = global.CLUELESS_DATA[puzzleIdx];
      const rec = global.LessStore.getDailyRecord('clueless', activeDateKey());
      if (rec && rec.secret === puzzle.secret) {
        guesses = [...(rec.guesses || [])];
        hintsUsed = rec.hintsUsed || 0;
        finished = !!rec.completed;
        gaveUp = !!rec.gaveUp;
        latestWord = guesses[0] ? guesses[0].word : null;
      } else {
        guesses = [];
        hintsUsed = 0;
        finished = false;
        gaveUp = false;
        latestWord = null;
      }
      menuOpen = false;
      render();
    }

    function nextPuzzle() {
      mode = 'unlimited';
      puzzleIdx = (puzzleIdx + 1) % global.CLUELESS_DATA.length;
      puzzle = global.CLUELESS_DATA[puzzleIdx];
      guesses = [];
      hintsUsed = 0;
      finished = false;
      gaveUp = false;
      latestWord = null;
      menuOpen = false;
      render();
    }

    function persist() {
      if (mode !== 'daily') return;
      global.LessStore.saveDailyRecord('clueless', {
        secret: puzzle.secret,
        guesses,
        hintsUsed,
        completed: finished,
        gaveUp,
        summary: gaveUp ? 'Revealed' : finished ? `${guesses.length} tries` : ''
      }, activeDateKey());
      if (ctx.onStatusChange) ctx.onStatusChange();
    }

    function submitWord(raw) {
      if (finished) return;
      const w = (raw || '').trim().toUpperCase().replace(/[^A-Z]/g, '');
      if (w.length < 2) { if (ctx.showToast) ctx.showToast('Type a valid word'); return; }
      if (guesses.some((g) => g.word === w)) {
        latestWord = w;
        if (ctx.showToast) ctx.showToast(`Already guessed ${w}`);
        render();
        return;
      }
      const sc = puzzle.scoreWord(w);
      if (!sc) return;
      guesses.push({ word: sc.word, rank: sc.rank, hint: false });
      guesses.sort((a, b) => a.rank - b.rank);
      latestWord = sc.word;
      if (sc.rank === 1) {
        finished = true;
        gaveUp = false;
        if (global.LessFX) { global.LessFX.play('win'); global.LessFX.confetti(); }
        global.LessStore.updateStats('clueless', (s) => {
          s.played = (s.played || 0) + 1;
          s.won = (s.won || 0) + 1;
          s.bestGuesses = s.bestGuesses ? Math.min(s.bestGuesses, guesses.length) : guesses.length;
        });
        if (ctx.showToast) ctx.showToast(`Found #1 ${puzzle.secret} in ${guesses.length} tries!`);
      } else if (sc.rank <= 100 && global.LessFX) {
        global.LessFX.play('good');
      } else if (global.LessFX) {
        global.LessFX.play('pop');
      }
      persist();
      render();
    }

    function giveHint() {
      menuOpen = false;
      if (finished) return;
      const seen = new Set(guesses.map((g) => g.word));
      const best = guesses.length ? guesses[0].rank : 400;
      const tgt = Math.max(2, Math.floor(best / 2));
      const cands = puzzle.wordList.filter((x) => x.rank > 1 && !seen.has(x.word));
      if (!cands.length) { if (ctx.showToast) ctx.showToast('No hints left'); return; }
      let pick = cands[0];
      let bd = Infinity;
      for (const c of cands) {
        const d = Math.abs(c.rank - tgt);
        if (d < bd) { bd = d; pick = c; }
      }
      hintsUsed++;
      guesses.push({ word: pick.word, rank: pick.rank, hint: true });
      guesses.sort((a, b) => a.rank - b.rank);
      latestWord = pick.word;
      if (global.LessFX) global.LessFX.play('pop');
      if (ctx.showToast) ctx.showToast(`Hint: ${pick.word} (#${pick.rank})`);
      persist();
      render();
    }

    function heatMeta(rank) {
      if (rank === 1) return { cls: 'cl-bar-win', pct: 100 };
      if (rank <= 100) return { cls: 'cl-bar-green', pct: Math.max(62, 96 - rank * 0.34) };
      if (rank <= 500) return { cls: 'cl-bar-orange', pct: Math.max(24, 60 - (rank - 100) * 0.09) };
      return { cls: 'cl-bar-red', pct: Math.max(4, 22 - Math.min(18, (rank - 500) * 0.006)) };
    }

    function barHtml(g, isLat) {
      const { cls, pct } = heatMeta(g.rank);
      const dispWord = g.word.charAt(0) + g.word.slice(1).toLowerCase();
      return `
        <div class="cl-vivid-row ${isLat ? 'cl-vivid-latest' : ''}">
          <div class="cl-vivid-fill ${cls}" style="width:${pct.toFixed(1)}%"></div>
          <div class="cl-vivid-inner">
            <span class="cl-vivid-word">${dispWord}${g.hint ? '<span class="cl-hint-badge">HINT</span>' : ''}</span>
            <span class="cl-vivid-rank mono-num">${g.rank === 1 ? '🏆' : g.rank.toLocaleString()}</span>
          </div>
        </div>
      `;
    }

    function render() {
      if (!root) return;
      const latItem = latestWord ? guesses.find((g) => g.word === latestWord) : null;

      root.innerHTML = `
        <div class="game-shell game-clueless-v2">
          <div class="cl-search-bar-row">
            <form id="cl-form" class="cl-search-box">
              <span class="cl-search-ico">🔍</span>
              <input id="cl-input" type="text" autocomplete="off" ${finished ? 'disabled' : ''} placeholder="${finished ? `Solved: ${puzzle.secret}` : 'Type a word...'}" />
              <span class="cl-hash-badge mono-num">#1</span>
            </form>
            <div class="cl-menu-wrap">
              <button type="button" class="cl-dots-btn" id="cl-menu-btn" aria-label="Options">•••</button>
              ${menuOpen ? `
                <div class="cl-popover surface-card">
                  ${!finished ? '<button type="button" id="cl-hint">💡 Get Hint</button><button type="button" id="cl-giveup">🏳 Give Up</button>' : ''}
                  <button type="button" id="cl-daily">📅 Daily · ${global.LessStore.formatDisplayDate(activeDateKey())}</button>
                  <button type="button" id="cl-new">↻ New Secret Word</button>
                </div>
              ` : ''}
            </div>
          </div>

          ${finished ? `
            <div class="result-banner ${gaveUp ? 'result-lose' : 'result-win'}">
              <div>
                <strong>#1 ${puzzle.secret}</strong>
                <span class="muted-text">${gaveUp ? 'Secret revealed' : `Solved in ${guesses.length} guesses`}</span>
              </div>
              <div class="result-actions">
                <button type="button" class="btn-secondary btn-sm" id="cl-copy">Copy</button>
                <button type="button" class="btn-primary btn-sm" id="cl-next-btn">Next Word</button>
              </div>
            </div>
          ` : ''}

          ${latItem ? `
            <div class="cl-section-lbl muted-text">Latest Guess · ${guesses.length} total</div>
            ${barHtml(latItem, true)}
          ` : ''}

          <div class="cl-bars-stack">
            ${guesses.length
              ? guesses.map((g) => barHtml(g, g.word === latestWord)).join('')
              : `<div class="surface-card cl-empty-v2">
                  <div class="cl-empty-num mono-num">#1</div>
                  <p class="muted-text" style="font-size:0.86rem">Type any English word above. Lower numbers and greener bars are closer in meaning to the secret word.</p>
                </div>`}
          </div>

          ${finished ? `
            <div class="surface-card" style="padding:14px;margin-top:12px">
              <div style="font-size:0.8rem;font-weight:700;margin-bottom:8px">Closest words to ${puzzle.secret}</div>
              <div style="display:flex;flex-wrap:wrap;gap:6px">
                ${puzzle.wordList.slice(1, 15).map((x) => `<span class="fl-hint-pill">${x.word} <span class="mono-num muted-text">#${x.rank}</span></span>`).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `;

      const fm = root.querySelector('#cl-form');
      const inp = root.querySelector('#cl-input');
      if (fm && inp && !finished) {
        const isCoarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        if (window.innerWidth > 640 && !isCoarse) inp.focus({ preventScroll: true });
        fm.onsubmit = (e) => { e.preventDefault(); if (inp.value.trim()) submitWord(inp.value); };
      }
      root.querySelector('#cl-menu-btn').onclick = () => { menuOpen = !menuOpen; render(); };
      const hb = root.querySelector('#cl-hint'); if (hb) hb.onclick = giveHint;
      const gb = root.querySelector('#cl-giveup'); if (gb) gb.onclick = () => {
        menuOpen = false; finished = true; gaveUp = true;
        if (!guesses.some((g) => g.rank === 1)) guesses.unshift({ word: puzzle.secret, rank: 1, hint: true });
        latestWord = puzzle.secret;
        global.LessStore.updateStats('clueless', (s) => { s.played = (s.played || 0) + 1; });
        persist(); render();
      };
      const db = root.querySelector('#cl-daily'); if (db) db.onclick = loadDaily;
      const nb = root.querySelector('#cl-new'); if (nb) nb.onclick = nextPuzzle;
      const nx = root.querySelector('#cl-next-btn'); if (nx) nx.onclick = nextPuzzle;
      const cp = root.querySelector('#cl-copy'); if (cp) cp.onclick = () => {
        if (ctx.copyText) ctx.copyText(`.whatdagame Clueless · ${gaveUp ? 'Revealed' : `Solved in ${guesses.length} guesses`}`);
      };
    }

    return {
      mount(el, c) {
        root = el;
        ctx = c || {};
        loadDaily();
      },
      unmount() { root = null; }
    };
  }

  global.CluelessGame = createCluelessGame;
})(window);
