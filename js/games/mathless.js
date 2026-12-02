/**
 * Mathless — Daily 8-character equation puzzle (6 tries, green/yellow/gray feedback).
 */
(function (global) {
  function createMathlessGame() {
    let root = null;
    let ctx = {};
    let mode = 'daily';
    let target = '';
    let guesses = [];
    let current = '';
    let finished = false;
    let won = false;
    let flipRow = -1;
    let keyHandler = null;

    const MAX_TRIES = 6;
    const LEN = 8;

    function activeDateKey() {
      return ctx.dateKey || global.LessStore.getTodayKey();
    }

    function evalEq(g, t) {
      const res = Array(LEN).fill('absent');
      const cnt = {};
      for (let i = 0; i < LEN; i++) {
        if (g[i] === t[i]) res[i] = 'correct';
        else cnt[t[i]] = (cnt[t[i]] || 0) + 1;
      }
      for (let i = 0; i < LEN; i++) {
        if (res[i] !== 'correct' && cnt[g[i]] > 0) {
          res[i] = 'present';
          cnt[g[i]]--;
        }
      }
      return res;
    }

    function loadDaily() {
      mode = 'daily';
      const eqs = global.MATHLESS_DATA.equations;
      target = eqs[global.LessStore.getDayIndex(activeDateKey()) % eqs.length];
      const rec = global.LessStore.getDailyRecord('mathless', activeDateKey());
      if (rec && rec.target === target) {
        guesses = [...(rec.guesses || [])];
        finished = !!rec.completed;
        won = !!rec.won;
      } else {
        guesses = [];
        finished = false;
        won = false;
      }
      current = '';
      flipRow = -1;
      render();
    }

    function startRandom() {
      mode = 'unlimited';
      const eqs = global.MATHLESS_DATA.equations;
      target = eqs[Math.floor(Math.random() * eqs.length)];
      guesses = [];
      current = '';
      finished = false;
      won = false;
      flipRow = -1;
      render();
    }

    function shake() {
      if (global.LessFX) global.LessFX.play('bad');
      const row = root && root.querySelector(`[data-mrow="${guesses.length}"]`);
      if (row) { row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake'); }
    }

    function submit() {
      if (finished) return;
      if (current.length < LEN) { if (ctx.showToast) ctx.showToast('Fill all 8 tiles'); shake(); return; }
      const check = global.MATHLESS_DATA.validateEquation(current);
      if (!check.ok) { if (ctx.showToast) ctx.showToast(check.reason); shake(); return; }

      flipRow = guesses.length;
      guesses.push(current);
      const isWin = current === target;
      current = '';
      if (isWin || guesses.length >= MAX_TRIES) {
        finished = true;
        won = isWin;
        global.LessStore.updateStats('mathless', (s) => {
          s.played = (s.played || 0) + 1;
          if (isWin) { s.won = (s.won || 0) + 1; s.streak = (s.streak || 0) + 1; }
          else s.streak = 0;
        });
      }
      if (mode === 'daily') {
        global.LessStore.saveDailyRecord('mathless', {
          target,
          guesses,
          completed: finished,
          won,
          summary: won ? `${guesses.length}/6` : 'X/6'
        }, activeDateKey());
        if (ctx.onStatusChange) ctx.onStatusChange();
      }
      render();
      if (finished) {
        setTimeout(() => {
          if (won && global.LessFX) { global.LessFX.play('win'); global.LessFX.confetti(); global.LessFX.burst('SOLVED!'); }
          else if (global.LessFX) global.LessFX.play('bad');
          if (ctx.showToast) ctx.showToast(won ? `Solved in ${guesses.length}/6!` : `Equation was ${target}`);
        }, 420);
      } else if (global.LessFX) {
        global.LessFX.play('pop');
      }
    }

    function inputKey(k) {
      if (finished) return;
      if (k === 'ENTER') submit();
      else if (k === '⌫' || k === 'BACKSPACE') {
        if (current.length && global.LessFX) global.LessFX.play('tap');
        current = current.slice(0, -1);
        flipRow = -1;
        render();
      } else if (/^[0-9+\-*/=]$/.test(k) && current.length < LEN) {
        if (global.LessFX) global.LessFX.play('tap');
        current += k;
        flipRow = -1;
        render();
      }
    }

    function render() {
      if (!root) return;
      const prio = { absent: 1, present: 2, correct: 3 };
      const kmap = {};
      for (const g of guesses) {
        evalEq(g, target).forEach((st, i) => {
          const c = g[i];
          if (!kmap[c] || prio[st] > prio[kmap[c]]) kmap[c] = st;
        });
      }

      let rowsHtml = '';
      for (let r = 0; r < MAX_TRIES; r++) {
        const past = r < guesses.length;
        const act = r === guesses.length && !finished;
        const str = past ? guesses[r] : act ? current : '';
        const ev = past ? evalEq(str, target) : null;
        rowsHtml += `<div class="ml-eq-row" data-mrow="${r}">`;
        for (let c = 0; c < LEN; c++) {
          const ch = str[c] || '';
          const isCur = act && c === current.length;
          const st = ev ? `tile-${ev[c]}` : ch ? 'tile-filled' : isCur ? 'tile-cursor' : '';
          const flp = r === flipRow ? 'tile-flip' : '';
          rowsHtml += `<div class="wl-tile ml-eq-tile ${st} ${flp}" style="${r === flipRow ? `animation-delay:${c * 65}ms` : ''}">${ch}</div>`;
        }
        rowsHtml += '</div>';
      }

      const ROW1 = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
      const ROW2 = ['+', '-', '*', '/', '=', 'ENTER', '⌫'];
      const kbHtml = [ROW1, ROW2].map((row) => `
        <div class="kb-row">
          ${row.map((k) => {
            const st = kmap[k] ? `key-${kmap[k]}` : '';
            const wide = k === 'ENTER' || k === '⌫' ? 'key-wide' : '';
            return `<button type="button" class="kb-key ${st} ${wide}" data-mk="${k}">${k}</button>`;
          }).join('')}
        </div>
      `).join('');

      root.innerHTML = `
        <div class="game-shell game-mathless">
          <div class="game-toolbar">
            <div class="mode-pills">
              <button type="button" class="pill-btn ${mode === 'daily' ? 'active' : ''}" id="ml-eq-daily">Daily · ${global.LessStore.formatDisplayDate(activeDateKey())}</button>
              <button type="button" class="pill-btn ${mode === 'unlimited' ? 'active' : ''}" id="ml-eq-rand">Unlimited</button>
            </div>
            <span class="muted-text mono-num" style="font-size:0.8rem">8-tile equation</span>
          </div>

          ${finished ? `
            <div class="result-banner ${won ? 'result-win' : 'result-lose'}">
              <div>
                <strong>${won ? `Solved in ${guesses.length}/6!` : `Answer: ${target}`}</strong>
                <span class="muted-text">Order of operations (* / before + -)</span>
              </div>
              <div class="result-actions">
                <button type="button" class="btn-secondary btn-sm" id="ml-eq-share">Copy</button>
                <button type="button" class="btn-primary btn-sm" id="ml-eq-again">Play Another</button>
              </div>
            </div>
          ` : ''}

          <div class="ml-eq-board">${rowsHtml}</div>
          <div class="wl-keyboard">${kbHtml}</div>
        </div>
      `;

      root.querySelector('#ml-eq-daily').onclick = loadDaily;
      root.querySelector('#ml-eq-rand').onclick = startRandom;
      root.querySelectorAll('[data-mk]').forEach((b) => (b.onclick = () => inputKey(b.dataset.mk)));
      const sh = root.querySelector('#ml-eq-share');
      if (sh) sh.onclick = () => {
        const g = guesses.map((w) => evalEq(w, target).map((s) => (s === 'correct' ? '🟩' : s === 'present' ? '🟨' : '⬜')).join('')).join('\n');
        if (ctx.copyText) ctx.copyText(`.whatdagame Mathless ${won ? guesses.length : 'X'}/6\n${g}`);
      };
      const ag = root.querySelector('#ml-eq-again');
      if (ag) ag.onclick = startRandom;
    }

    return {
      mount(el, c) {
        root = el;
        ctx = c || {};
        keyHandler = (e) => {
          if (e.ctrlKey || e.metaKey || e.altKey) return;
          if (document.getElementById('modal-backdrop')?.classList.contains('open')) return;
          if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
          if (e.key === 'Enter') { e.preventDefault(); inputKey('ENTER'); }
          else if (e.key === 'Backspace') { e.preventDefault(); inputKey('⌫'); }
          else if (/^[0-9+\-*/=]$/.test(e.key)) { e.preventDefault(); inputKey(e.key); }
        };
        window.addEventListener('keydown', keyHandler);
        loadDaily();
      },
      unmount() {
        if (keyHandler) window.removeEventListener('keydown', keyHandler);
        root = null;
      }
    };
  }

  global.MathlessGame = createMathlessGame;
})(window);
