/**
 * Clueless — Semantic proximity word guessing game (#1 = secret word).
 * Each guess returns its proximity rank and heat bar, sorted closest-first.
 */
(function (global) {
  function getHeatInfo(rank) {
    if (rank === 1) return { cls: 'heat-solved', pct: 100, label: 'Secret!' };
    if (rank <= 40) return { cls: 'heat-hot', pct: Math.max(82, 100 - rank * 0.45), label: 'Burning' };
    if (rank <= 200) return { cls: 'heat-hot', pct: Math.max(60, 82 - (rank - 40) * 0.14), label: 'Very close' };
    if (rank <= 600) return { cls: 'heat-warm', pct: Math.max(36, 60 - (rank - 200) * 0.06), label: 'Warm' };
    if (rank <= 1500) return { cls: 'heat-mid', pct: Math.max(16, 36 - (rank - 600) * 0.022), label: 'Lukewarm' };
    return { cls: 'heat-cold', pct: Math.max(5, 16 - Math.min(11, (rank - 1500) / 600)), label: 'Cold' };
  }

  function createCluelessController() {
    let root = null;
    let ctx = null;
    let mode = 'daily';
    let puzzleIndex = 0;
    let puzzle = null;
    let guesses = []; // { word, rank, isHint }
    let latestWord = null;
    let hintsUsed = 0;
    let finished = false;
    let gaveUp = false;

    function activeDateKey() {
      return (ctx && ctx.dateKey) || global.LessStore.getTodayKey();
    }

    function loadDaily() {
      mode = 'daily';
      const dk = activeDateKey();
      puzzleIndex = global.LessStore.getDayIndex(dk) % global.CLUELESS_DATA.length;
      puzzle = global.CLUELESS_DATA[puzzleIndex];
      const rec = global.LessStore.getDailyRecord('clueless', dk);
      if (rec && rec.secret === puzzle.secret) {
        guesses = [...(rec.guesses || [])];
        hintsUsed = rec.hintsUsed || 0;
        finished = !!rec.completed;
        gaveUp = !!rec.gaveUp;
        latestWord = guesses.length ? guesses[0].word : null;
      } else {
        guesses = [];
        hintsUsed = 0;
        finished = false;
        gaveUp = false;
        latestWord = null;
      }
      render();
    }

    function loadNextUnlimited() {
      mode = 'unlimited';
      puzzleIndex = (puzzleIndex + 1) % global.CLUELESS_DATA.length;
      puzzle = global.CLUELESS_DATA[puzzleIndex];
      guesses = [];
      hintsUsed = 0;
      finished = false;
      gaveUp = false;
      latestWord = null;
      render();
    }

    function persistDaily() {
      if (mode !== 'daily') return;
      global.LessStore.saveDailyRecord('clueless', {
        secret: puzzle.secret,
        guesses,
        hintsUsed,
        completed: finished,
        gaveUp,
        summary: gaveUp ? 'Revealed' : finished ? `${guesses.length} guesses` : ''
      }, activeDateKey());
      if (ctx.onStatusChange) ctx.onStatusChange();
    }

    function submitWord(raw) {
      if (finished) return;
      const cleaned = raw.trim().toUpperCase().replace(/[^A-Z]/g, '');
      if (cleaned.length < 2) {
        ctx.showToast('Enter a valid English word');
        return;
      }
      if (guesses.some((g) => g.word === cleaned)) {
        latestWord = cleaned;
        ctx.showToast(`Already guessed "${cleaned}"`);
        render();
        return;
      }

      const scored = puzzle.scoreWord(cleaned);
      if (!scored) return;
      guesses.push({ word: scored.word, rank: scored.rank, isHint: false });
      guesses.sort((a, b) => a.rank - b.rank);
      latestWord = scored.word;

      if (scored.rank === 1) {
        finished = true;
        gaveUp = false;
        if (global.LessFX) { global.LessFX.play('win'); global.LessFX.confetti(); }
        global.LessStore.updateStats('clueless', (s) => {
          s.played = (s.played || 0) + 1;
          s.won = (s.won || 0) + 1;
          s.bestGuesses = s.bestGuesses ? Math.min(s.bestGuesses, guesses.length) : guesses.length;
        });
        ctx.showToast(`You found #1 ${puzzle.secret} in ${guesses.length} guesses!`);
      } else if (global.LessFX) {
        global.LessFX.play(scored.rank <= 150 ? 'good' : 'tap');
      }

      persistDaily();
      render();
    }

    function useHint() {
      if (finished) return;
      const guessedSet = new Set(guesses.map((g) => g.word));
      const bestRank = guesses.length ? guesses[0].rank : 400;
      const targetRank = Math.max(2, Math.floor(bestRank / 2));

      // Find closest unguessed word near targetRank
      const candidates = puzzle.rankedList.filter((item) => item.rank > 1 && !guessedSet.has(item.word));
      if (!candidates.length) {
        ctx.showToast('No more hints available!');
        return;
      }
      let chosen = candidates[0];
      let bestDiff = Infinity;
      for (const c of candidates) {
        const diff = Math.abs(c.rank - targetRank);
        if (diff < bestDiff) {
          bestDiff = diff;
          chosen = c;
        }
      }

      hintsUsed++;
      guesses.push({ word: chosen.word, rank: chosen.rank, isHint: true });
      guesses.sort((a, b) => a.rank - b.rank);
      latestWord = chosen.word;
      ctx.showToast(`Hint: ${chosen.word} (#${chosen.rank})`);
      persistDaily();
      render();
    }

    function giveUp() {
      if (finished) return;
      finished = true;
      gaveUp = true;
      if (!guesses.some((g) => g.rank === 1)) {
        guesses.unshift({ word: puzzle.secret, rank: 1, isHint: true });
      }
      latestWord = puzzle.secret;
      global.LessStore.updateStats('clueless', (s) => {
        s.played = (s.played || 0) + 1;
      });
      persistDaily();
      render();
    }

    function buildShareText() {
      const hot = guesses.filter((g) => g.rank <= 200).length;
      const warm = guesses.filter((g) => g.rank > 200 && g.rank <= 1000).length;
      const cold = guesses.filter((g) => g.rank > 1000).length;
      const header = gaveUp
        ? `Clueless · Gave up (${guesses.length} guesses)`
        : `Clueless · Solved in ${guesses.length} guesses${hintsUsed ? ` (${hintsUsed} hint${hintsUsed > 1 ? 's' : ''})` : ''}`;
      return `${header}\n🟢 ${hot}  🟡 ${warm}  ⚪ ${cold}`;
    }

    function renderRow(item, isLatest) {
      const heat = getHeatInfo(item.rank);
      return `
        <div class="cl-row ${isLatest ? 'cl-row-latest' : ''}">
          <div class="cl-bar ${heat.cls}" style="width:${heat.pct.toFixed(1)}%"></div>
          <div class="cl-row-content">
            <span class="cl-word">${item.word}${item.isHint ? ' <span class="cl-hint-tag">HINT</span>' : ''}</span>
            <span class="cl-rank mono-num">#${item.rank}</span>
          </div>
        </div>
      `;
    }

    function render() {
      if (!root) return;
      const dateStr = global.LessStore.formatDisplayDate(activeDateKey());
      const latestItem = latestWord ? guesses.find((g) => g.word === latestWord) : null;

      const endBanner = finished
        ? `
          <div class="result-banner ${gaveUp ? 'result-lose' : 'result-win'}">
            <div>
              <strong>#1 ${puzzle.secret}</strong>
              <span class="muted-text">${gaveUp ? 'Secret word revealed' : `Found in ${guesses.length} guesses · ${hintsUsed} hint${hintsUsed === 1 ? '' : 's'}`}</span>
            </div>
            <div class="result-actions">
              <button type="button" class="btn-secondary btn-sm" id="cl-share-btn">Copy Results</button>
              <button type="button" class="btn-primary btn-sm" id="cl-next-btn">Next Word</button>
            </div>
          </div>
        `
        : '';

      const topWordsReveal = finished
        ? `
          <div class="surface-card cl-neighbors">
            <div class="cl-neighbors-title">Closest words to <strong>${puzzle.secret}</strong></div>
            <div class="cl-neighbor-chips">
              ${puzzle.rankedList
                .slice(1, 16)
                .map((x) => `<span class="cl-nchip">${x.word} <em class="mono-num">#${x.rank}</em></span>`)
                .join('')}
            </div>
          </div>
        `
        : '';

      root.innerHTML = `
        <div class="game-shell game-clueless">
          <div class="game-toolbar">
            <div class="mode-pills">
              <button type="button" class="pill-btn ${mode === 'daily' ? 'active' : ''}" id="cl-mode-daily">Daily · ${dateStr}</button>
              <button type="button" class="pill-btn ${mode === 'unlimited' ? 'active' : ''}" id="cl-mode-next">New Secret</button>
            </div>
            <div class="toolbar-right">
              <span class="mono-num muted-text">Guesses: <strong>${guesses.length}</strong></span>
              ${
                !finished
                  ? `<button type="button" class="btn-ghost btn-sm" id="cl-hint-btn">Hint</button>
                     <button type="button" class="btn-ghost btn-sm" id="cl-giveup-btn">Give Up</button>`
                  : ''
              }
            </div>
          </div>

          ${endBanner}

          ${
            !finished
              ? `
                <form id="cl-form" class="inline-form">
                  <input id="cl-input" type="text" class="text-input" autocomplete="off"
                    placeholder="Type any word to measure closeness to #1..." />
                  <button type="submit" class="btn-primary">Guess</button>
                </form>
              `
              : ''
          }

          ${
            latestItem
              ? `<div class="cl-latest-box">
                  <span class="muted-text" style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.06em">Latest Guess</span>
                  ${renderRow(latestItem, true)}
                </div>`
              : ''
          }

          <div class="cl-list">
            ${
              guesses.length
                ? guesses.map((g) => renderRow(g, g.word === latestWord)).join('')
                : `<div class="surface-card cl-empty">
                    <div class="cl-empty-num mono-num">#1</div>
                    <p>Start guessing words to see how close you are to today’s secret word.<br/>
                    <span class="muted-text">Lower numbers mean closer in meaning. Need a nudge? Try <strong>Hint</strong>.</span></p>
                  </div>`
            }
          </div>

          ${topWordsReveal}
        </div>
      `;

      root.querySelector('#cl-mode-daily').addEventListener('click', loadDaily);
      root.querySelector('#cl-mode-next').addEventListener('click', loadNextUnlimited);

      const hintBtn = root.querySelector('#cl-hint-btn');
      if (hintBtn) hintBtn.addEventListener('click', useHint);
      const giveUpBtn = root.querySelector('#cl-giveup-btn');
      if (giveUpBtn) giveUpBtn.addEventListener('click', giveUp);
      const shareBtn = root.querySelector('#cl-share-btn');
      if (shareBtn) shareBtn.addEventListener('click', () => ctx.copyText(buildShareText()));
      const nextBtn = root.querySelector('#cl-next-btn');
      if (nextBtn) nextBtn.addEventListener('click', loadNextUnlimited);

      const form = root.querySelector('#cl-form');
      const inputEl = root.querySelector('#cl-input');
      if (form && inputEl) {
        inputEl.focus();
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const val = inputEl.value;
          if (!val.trim()) return;
          submitWord(val);
        });
      }
    }

    return {
      mount(container, context) {
        root = container;
        ctx = context;
        loadDaily();
      },
      unmount() {
        root = null;
      }
    };
  }

  global.CluelessGame = createCluelessController;
})(window);
