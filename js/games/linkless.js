/**
 * Linkless — 4x4 Word Connections game (4 groups, 4 mistakes, shuffle, deselect, Archive support).
 */
(function (global) {
  function createLinklessGame() {
    let root = null;
    let ctx = {};
    let mode = 'daily';
    let puzzleIdx = 0;
    let puzzle = null;
    let remaining = [];
    let selected = [];
    let solved = [];
    let mistakes = 0;
    let finished = false;
    let won = false;
    const MAX_MISTAKES = 4;

    const TIER_CLS = ['lk-tier-0', 'lk-tier-1', 'lk-tier-2', 'lk-tier-3'];
    const TIER_EMOJI = ['🟨', '🟩', '🟦', '🟪'];

    function activeDateKey() {
      return ctx.dateKey || global.LessStore.getTodayKey();
    }

    function shuffleArr(arr, rng = Math.random) {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }

    function loadPuzzle(idx, nextMode) {
      const list = global.LINKLESS_DATA;
      mode = nextMode;
      puzzleIdx = idx % list.length;
      puzzle = list[puzzleIdx];
      selected = [];
      solved = [];
      mistakes = 0;
      finished = false;
      won = false;

      const allWords = puzzle.groups.flatMap((g) => g.words);
      if (mode === 'daily') {
        const rec = global.LessStore.getDailyRecord('linkless', activeDateKey());
        if (rec && rec.id === puzzle.id) {
          solved = rec.solved || [];
          mistakes = rec.mistakes || 0;
          finished = !!rec.completed;
          won = !!rec.won;
          const solvedSet = new Set(solved.flatMap((g) => g.words));
          remaining = shuffleArr(allWords.filter((w) => !solvedSet.has(w)), global.LessStore.seededRandom(global.LessStore.hashString(activeDateKey() + ':lk')));
          render();
          return;
        }
        remaining = shuffleArr(allWords, global.LessStore.seededRandom(global.LessStore.hashString(activeDateKey() + ':lk')));
      } else {
        remaining = shuffleArr(allWords);
      }
      render();
    }

    function persist() {
      if (mode !== 'daily') return;
      global.LessStore.saveDailyRecord('linkless', {
        id: puzzle.id,
        solved,
        mistakes,
        completed: finished,
        won,
        summary: won ? `${MAX_MISTAKES - mistakes} left` : finished ? '0 left' : ''
      }, activeDateKey());
      if (ctx.onStatusChange) ctx.onStatusChange();
    }

    function toggleWord(w) {
      if (finished) return;
      if (selected.includes(w)) {
        selected = selected.filter((x) => x !== w);
        if (global.LessFX) global.LessFX.play('tap');
      } else if (selected.length < 4) {
        selected.push(w);
        if (global.LessFX) global.LessFX.play('tap');
      }
      render();
    }

    function submit() {
      if (finished || selected.length !== 4) return;
      const selSet = new Set(selected);
      const exact = puzzle.groups.find((g) => g.words.every((w) => selSet.has(w)));
      if (exact) {
        solved.push(exact);
        remaining = remaining.filter((w) => !selSet.has(w));
        selected = [];
        if (global.LessFX) global.LessFX.play('good');
        if (solved.length === 4) {
          finished = true;
          won = true;
          if (global.LessFX) { global.LessFX.play('win'); global.LessFX.confetti(); }
          global.LessStore.updateStats('linkless', (s) => {
            s.played = (s.played || 0) + 1;
            s.won = (s.won || 0) + 1;
            s.streak = (s.streak || 0) + 1;
          });
          if (ctx.showToast) ctx.showToast('All 4 connections found!');
        }
        persist();
        render();
        return;
      }

      const oneAway = puzzle.groups.some((g) => g.words.filter((w) => selSet.has(w)).length === 3);
      mistakes++;
      if (global.LessFX) global.LessFX.play('bad');
      if (mistakes >= MAX_MISTAKES) {
        finished = true;
        won = false;
        const solvedTitles = new Set(solved.map((g) => g.title));
        for (const g of puzzle.groups) {
          if (!solvedTitles.has(g.title)) solved.push(g);
        }
        remaining = [];
        selected = [];
        global.LessStore.updateStats('linkless', (s) => {
          s.played = (s.played || 0) + 1;
          s.streak = 0;
        });
        if (ctx.showToast) ctx.showToast('Out of mistakes — answers revealed');
      } else {
        if (ctx.showToast) ctx.showToast(oneAway ? 'One away!' : 'Not a group');
      }
      persist();
      render();
    }

    function render() {
      if (!root) return;
      const dots = Array.from({ length: MAX_MISTAKES }, (_, i) =>
        `<span class="lk-dot ${i < MAX_MISTAKES - mistakes ? 'active' : ''}"></span>`
      ).join('');

      root.innerHTML = `
        <div class="game-shell game-linkless">
          <div class="game-toolbar">
            <div class="mode-pills">
              <button type="button" class="pill-btn ${mode === 'daily' ? 'active' : ''}" id="lk-daily">Daily · ${global.LessStore.formatDisplayDate(activeDateKey())}</button>
              <button type="button" class="pill-btn ${mode === 'unlimited' ? 'active' : ''}" id="lk-next">New Board</button>
            </div>
            <div class="lk-mistakes">
              <span class="muted-text" style="font-size:0.8rem">Mistakes</span>
              <div class="lk-dots">${dots}</div>
            </div>
          </div>

          <div class="lk-solved-list">
            ${solved.map((g) => `
              <div class="lk-solved-bar ${TIER_CLS[g.tier]} anim-card-in">
                <div class="lk-solved-title">${g.title}</div>
                <div class="lk-solved-words">${g.words.join(', ')}</div>
              </div>
            `).join('')}
          </div>

          ${!finished ? `
            <div class="lk-grid">
              ${remaining.map((w) => `
                <button type="button" class="lk-tile ${selected.includes(w) ? 'selected' : ''}" data-lk="${w}">${w}</button>
              `).join('')}
            </div>

            <div class="lk-actions">
              <button type="button" class="btn-secondary btn-sm" id="lk-shuf">Shuffle</button>
              <button type="button" class="btn-secondary btn-sm" id="lk-clr" ${selected.length ? '' : 'disabled'}>Deselect All</button>
              <button type="button" class="btn-primary btn-sm" id="lk-sub" ${selected.length === 4 ? '' : 'disabled'}>Submit</button>
            </div>
          ` : `
            <div class="result-banner ${won ? 'result-win' : 'result-lose'}">
              <div>
                <strong>${won ? 'Connections Complete!' : 'Board Revealed'}</strong>
                <span class="muted-text">${won ? `${MAX_MISTAKES - mistakes} mistake${MAX_MISTAKES - mistakes === 1 ? '' : 's'} remaining` : 'Try another board'}</span>
              </div>
              <div class="result-actions">
                <button type="button" class="btn-secondary btn-sm" id="lk-share">Copy Results</button>
                <button type="button" class="btn-primary btn-sm" id="lk-again">Next Board</button>
              </div>
            </div>
          `}
        </div>
      `;

      root.querySelector('#lk-daily').onclick = () => loadPuzzle(global.LessStore.getDayIndex(activeDateKey()), 'daily');
      root.querySelector('#lk-next').onclick = () => loadPuzzle(puzzleIdx + 1, 'unlimited');
      root.querySelectorAll('[data-lk]').forEach((b) => (b.onclick = () => toggleWord(b.dataset.lk)));
      const sh = root.querySelector('#lk-shuf');
      if (sh) sh.onclick = () => { if (global.LessFX) global.LessFX.play('pop'); remaining = shuffleArr(remaining); render(); };
      const cl = root.querySelector('#lk-clr');
      if (cl) cl.onclick = () => { selected = []; render(); };
      const sb = root.querySelector('#lk-sub');
      if (sb) sb.onclick = submit;
      const cp = root.querySelector('#lk-share');
      if (cp) cp.onclick = () => {
        const rows = solved.map((g) => TIER_EMOJI[g.tier].repeat(4)).join('\n');
        if (ctx.copyText) ctx.copyText(`.whatdagame Linkless\n${rows}`);
      };
      const ag = root.querySelector('#lk-again');
      if (ag) ag.onclick = () => loadPuzzle(puzzleIdx + 1, 'unlimited');
    }

    return {
      mount(el, c) {
        root = el;
        ctx = c || {};
        loadPuzzle(global.LessStore.getDayIndex(activeDateKey()), 'daily');
      },
      unmount() { root = null; }
    };
  }

  global.LinklessGame = createLinklessGame;
})(window);
