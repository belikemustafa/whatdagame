/**
 * Wordless — 3 to 7 letter word puzzle matching the crisp .whatdagame aesthetic:
 * Centered tile grid + Custom | [- len +] | Results control strip + QWERTY keyboard.
 */
(function (global) {
  function createWordlessGame() {
    let root = null;
    let ctx = {};
    let wordLen = 5;
    let mode = 'daily'; // 'daily' | 'unlimited' | 'custom'
    let hardMode = false;
    let target = '';
    let guesses = [];
    let current = '';
    let finished = false;
    let won = false;
    let flipRow = -1;
    let showCustom = false;
    let keyHandler = null;

    const MAX_TRIES = 6;
    const ROWS = [
      ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
      ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
      ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫']
    ];

    function activeDateKey() {
      return ctx.dateKey || global.LessStore.getTodayKey();
    }

    function getPool(len) {
      const byLen = global.WORDLESS_DATA.byLength;
      if (byLen && byLen[len]) return byLen[len];
      return { answers: global.WORDLESS_DATA.answers, validWords: global.WORDLESS_DATA.validWords };
    }

    function evaluateGuess(guess, ans) {
      const n = ans.length;
      const res = Array(n).fill('absent');
      const counts = {};
      for (let i = 0; i < n; i++) {
        if (guess[i] === ans[i]) res[i] = 'correct';
        else counts[ans[i]] = (counts[ans[i]] || 0) + 1;
      }
      for (let i = 0; i < n; i++) {
        if (res[i] !== 'correct' && counts[guess[i]] > 0) {
          res[i] = 'present';
          counts[guess[i]]--;
        }
      }
      return res;
    }

    function loadDaily(len = wordLen) {
      wordLen = Math.max(3, Math.min(7, len));
      mode = 'daily';
      showCustom = false;
      const pool = getPool(wordLen);
      const seed = global.LessStore.getDayIndex(activeDateKey()) + (wordLen - 5) * 97;
      target = pool.answers[((seed % pool.answers.length) + pool.answers.length) % pool.answers.length];
      const rec = global.LessStore.getDailyRecord('wordless', activeDateKey());
      const saved = wordLen === 5 ? rec : rec && rec.byLen && rec.byLen[wordLen];
      if (saved && saved.target === target) {
        guesses = [...(saved.guesses || [])];
        finished = !!saved.completed;
        won = !!saved.won;
        hardMode = !!saved.hardMode;
      } else {
        guesses = [];
        finished = false;
        won = false;
      }
      current = '';
      flipRow = -1;
      render();
    }

    function startUnlimited(len = wordLen) {
      wordLen = Math.max(3, Math.min(7, len));
      mode = 'unlimited';
      showCustom = false;
      const pool = getPool(wordLen);
      target = pool.answers[Math.floor(Math.random() * pool.answers.length)];
      guesses = [];
      current = '';
      finished = false;
      won = false;
      flipRow = -1;
      render();
    }

    function shakeRow() {
      if (global.LessFX) global.LessFX.play('bad');
      const el = root && root.querySelector(`[data-wrow="${guesses.length}"]`);
      if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
    }

    function submit() {
      if (finished) return;
      if (current.length < wordLen) {
        if (ctx.showToast) ctx.showToast(`Need ${wordLen} letters`);
        shakeRow();
        return;
      }
      const pool = getPool(wordLen);
      if (wordLen === 5 && !pool.validWords.has(current) && current !== target) {
        if (ctx.showToast) ctx.showToast('Not in word list');
        shakeRow();
        return;
      }
      if (hardMode && guesses.length) {
        for (const prev of guesses) {
          const ev = evaluateGuess(prev, target);
          for (let i = 0; i < wordLen; i++) {
            if (ev[i] === 'correct' && current[i] !== prev[i]) {
              if (ctx.showToast) ctx.showToast(`Position ${i + 1} must be ${prev[i]}`);
              shakeRow();
              return;
            }
            if (ev[i] === 'present' && !current.includes(prev[i])) {
              if (ctx.showToast) ctx.showToast(`Must include ${prev[i]}`);
              shakeRow();
              return;
            }
          }
        }
      }

      flipRow = guesses.length;
      guesses.push(current);
      const isWin = current === target;
      current = '';

      if (isWin || guesses.length >= MAX_TRIES) {
        finished = true;
        won = isWin;
        global.LessStore.updateStats('wordless', (s) => {
          s.played = (s.played || 0) + 1;
          if (isWin) {
            s.won = (s.won || 0) + 1;
            s.streak = (s.streak || 0) + 1;
            s.bestStreak = Math.max(s.bestStreak || 0, s.streak);
          } else {
            s.streak = 0;
          }
        });
      }

      if (mode === 'daily') {
        const existing = global.LessStore.getDailyRecord('wordless', activeDateKey()) || {};
        if (wordLen === 5) {
          global.LessStore.saveDailyRecord('wordless', {
            ...existing,
            target,
            guesses,
            completed: finished,
            won,
            hardMode,
            summary: won ? `${guesses.length}/6` : finished ? 'X/6' : ''
          }, activeDateKey());
        } else {
          const byLen = existing.byLen || {};
          byLen[wordLen] = { target, guesses, completed: finished, won, hardMode };
          global.LessStore.saveDailyRecord('wordless', {
            ...existing,
            byLen,
            completed: existing.completed || finished,
            summary: existing.summary || (won ? `${wordLen}L ${guesses.length}/6` : '')
          }, activeDateKey());
        }
        if (ctx.onStatusChange) ctx.onStatusChange();
      }

      render();
      if (finished) {
        setTimeout(() => {
          const praises = ['GENIUS!', 'MAGNIFICENT!', 'IMPRESSIVE!', 'SPLENDID!', 'GREAT!', 'PHEW!'];
          if (won && global.LessFX) { global.LessFX.play('win'); global.LessFX.confetti(); global.LessFX.burst(praises[guesses.length - 1]); }
          else if (global.LessFX) global.LessFX.play('bad');
          if (ctx.showToast) ctx.showToast(won ? praises[guesses.length - 1] : `Word was ${target}`);
        }, 420);
      } else if (global.LessFX) {
        global.LessFX.play('pop');
      }
    }

    function handleKey(k) {
      if (finished) return;
      if (k === 'ENTER') submit();
      else if (k === '⌫' || k === 'BACKSPACE') {
        if (current.length && global.LessFX) global.LessFX.play('tap');
        current = current.slice(0, -1);
        flipRow = -1;
        render();
      } else if (/^[A-Z]$/.test(k) && current.length < wordLen) {
        if (global.LessFX) global.LessFX.play('tap');
        current += k;
        flipRow = -1;
        render();
      }
    }

    function buildShare() {
      const grid = guesses
        .map((w) => evaluateGuess(w, target).map((s) => (s === 'correct' ? '🟩' : s === 'present' ? '🟨' : '⬜')).join(''))
        .join('\n');
      return `.whatdagame Wordless (${wordLen}L) ${won ? guesses.length : 'X'}/6\n${grid}`;
    }

    function render() {
      if (!root) return;
      const prio = { absent: 1, present: 2, correct: 3 };
      const keyStates = {};
      for (const g of guesses) {
        evaluateGuess(g, target).forEach((st, i) => {
          const ch = g[i];
          if (!keyStates[ch] || prio[st] > prio[keyStates[ch]]) keyStates[ch] = st;
        });
      }

      let boardHtml = '';
      for (let r = 0; r < MAX_TRIES; r++) {
        const past = r < guesses.length;
        const active = r === guesses.length && !finished;
        const word = past ? guesses[r] : active ? current : '';
        const ev = past ? evaluateGuess(word, target) : null;
        boardHtml += `<div class="wl-row" style="grid-template-columns:repeat(${wordLen}, minmax(0,1fr))" data-wrow="${r}">`;
        for (let c = 0; c < wordLen; c++) {
          const ch = word[c] || '';
          const isCur = active && c === current.length;
          const st = ev ? `tile-${ev[c]}` : ch ? 'tile-filled' : isCur ? 'tile-cursor' : '';
          const flp = r === flipRow ? 'tile-flip' : '';
          boardHtml += `<div class="wl-tile ${st} ${flp}" style="${r === flipRow ? `animation-delay:${c * 75}ms` : ''}">${ch}</div>`;
        }
        boardHtml += '</div>';
      }

      const kbHtml = ROWS.map((row) => `
        <div class="kb-row">
          ${row.map((k) => {
            const st = keyStates[k] ? `key-${keyStates[k]}` : '';
            const wide = k === 'ENTER' || k === '⌫' ? 'key-wide' : '';
            return `<button type="button" class="kb-key ${st} ${wide}" data-key="${k}">${k}</button>`;
          }).join('')}
        </div>
      `).join('');

      const boardMax = wordLen <= 3 ? 210 : wordLen === 4 ? 276 : wordLen === 5 ? 330 : wordLen === 6 ? 386 : 436;

      root.innerHTML = `
        <div class="game-shell game-wordless">
          <div class="game-toolbar" style="justify-content:center;gap:8px">
            <div class="mode-pills">
              <button type="button" class="pill-btn ${mode === 'daily' ? 'active' : ''}" id="wl-daily">Daily · ${global.LessStore.formatDisplayDate(activeDateKey())}</button>
              <button type="button" class="pill-btn ${mode === 'unlimited' ? 'active' : ''}" id="wl-unlim">Unlimited</button>
            </div>
            <label class="wl-hard-pill">
              <input type="checkbox" id="wl-hard" ${hardMode ? 'checked' : ''} ${guesses.length && !finished ? 'disabled' : ''} /> Hard
            </label>
          </div>

          ${showCustom ? `
            <form class="surface-card wl-custom-box" id="wl-custom-form">
              <input type="password" id="wl-custom-in" maxlength="7" placeholder="Enter 3–7 letter secret word..." class="text-input" />
              <button type="submit" class="btn-primary btn-sm">Start</button>
            </form>
          ` : ''}

          ${finished ? `
            <div class="result-banner ${won ? 'result-win' : 'result-lose'}">
              <div>
                <strong>${won ? `Solved in ${guesses.length}/6!` : `Word was ${target}`}</strong>
                <span class="muted-text">${wordLen}-letter ${mode} puzzle</span>
              </div>
              <div class="result-actions">
                <button type="button" class="btn-secondary btn-sm" id="wl-copy">Copy</button>
                <button type="button" class="btn-primary btn-sm" id="wl-next">Play Again</button>
              </div>
            </div>
          ` : ''}

          <div class="wl-board" data-wlen="${wordLen}" style="max-width:${boardMax}px">${boardHtml}</div>

          <div class="wl-bar-strip">
            <button type="button" class="wl-strip-btn" id="wl-custom-btn">Custom</button>
            <div class="wl-len-stepper" aria-label="Word length">
              <button type="button" class="wl-step-btn" id="wl-len-dec" ${wordLen <= 3 ? 'disabled' : ''} aria-label="Decrease letters">−</button>
              <span class="wl-step-val mono-num">${wordLen}</span>
              <button type="button" class="wl-step-btn" id="wl-len-inc" ${wordLen >= 7 ? 'disabled' : ''} aria-label="Increase letters">+</button>
            </div>
            <button type="button" class="wl-strip-btn wl-strip-green" id="wl-results-btn">Results</button>
          </div>

          <div class="wl-keyboard">${kbHtml}</div>
        </div>
      `;

      root.querySelector('#wl-daily').onclick = () => loadDaily(wordLen);
      root.querySelector('#wl-unlim').onclick = () => startUnlimited(wordLen);
      root.querySelector('#wl-hard').onchange = (e) => { hardMode = e.target.checked; if (ctx.showToast) ctx.showToast(hardMode ? 'Hard Mode on' : 'Hard Mode off'); };
      root.querySelector('#wl-custom-btn').onclick = () => { showCustom = !showCustom; render(); };
      root.querySelector('#wl-len-dec').onclick = () => { if (wordLen > 3) { if (global.LessFX) global.LessFX.play('tap'); loadDaily(wordLen - 1); } };
      root.querySelector('#wl-len-inc').onclick = () => { if (wordLen < 7) { if (global.LessFX) global.LessFX.play('tap'); loadDaily(wordLen + 1); } };
      root.querySelector('#wl-results-btn').onclick = () => {
        if (guesses.length && ctx.copyText) ctx.copyText(buildShare());
        else if (ctx.openStats) ctx.openStats();
        else if (ctx.showToast) ctx.showToast('Make a guess first to share results');
      };

      const cf = root.querySelector('#wl-custom-form');
      if (cf) {
        const ci = root.querySelector('#wl-custom-in');
        const isCoarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        if (window.innerWidth > 640 && !isCoarse) ci.focus({ preventScroll: true });
        cf.onsubmit = (e) => {
          e.preventDefault();
          const v = ci.value.trim().toUpperCase();
          if (!/^[A-Z]{3,7}$/.test(v)) { if (ctx.showToast) ctx.showToast('Enter 3 to 7 letters'); return; }
          wordLen = v.length;
          mode = 'custom';
          target = v;
          guesses = [];
          current = '';
          finished = false;
          won = false;
          showCustom = false;
          render();
          if (ctx.showToast) ctx.showToast(`Custom ${wordLen}-letter puzzle ready!`);
        };
      }
      const cp = root.querySelector('#wl-copy');
      if (cp) cp.onclick = () => { if (ctx.copyText) ctx.copyText(buildShare()); };
      const nx = root.querySelector('#wl-next');
      if (nx) nx.onclick = () => startUnlimited(wordLen);
      root.querySelectorAll('[data-key]').forEach((b) => (b.onclick = () => handleKey(b.dataset.key)));
    }

    return {
      mount(el, c) {
        root = el;
        ctx = c || {};
        keyHandler = (e) => {
          if (e.ctrlKey || e.metaKey || e.altKey) return;
          if (document.getElementById('modal-backdrop')?.classList.contains('open')) return;
          if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
          if (e.key === 'Enter') { e.preventDefault(); handleKey('ENTER'); }
          else if (e.key === 'Backspace') { e.preventDefault(); handleKey('⌫'); }
          else if (/^[a-zA-Z]$/.test(e.key)) handleKey(e.key.toUpperCase());
        };
        window.addEventListener('keydown', keyHandler);
        loadDaily(5);
      },
      unmount() {
        if (keyHandler) window.removeEventListener('keydown', keyHandler);
        root = null;
      }
    };
  }

  global.WordlessGame = createWordlessGame;
})(window);
