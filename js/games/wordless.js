/**
 * Wordless — Daily & Unlimited 5-letter word puzzle with Hard Mode and Custom Challenges.
 */
(function (global) {
  const MAX_GUESSES = 6;
  const WORD_LEN = 5;
  const KEY_ROWS = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK']
  ];

  function evaluateGuess(guess, target) {
    const result = Array(WORD_LEN).fill('absent');
    const targetCounts = {};
    for (let i = 0; i < WORD_LEN; i++) {
      if (guess[i] === target[i]) {
        result[i] = 'correct';
      } else {
        targetCounts[target[i]] = (targetCounts[target[i]] || 0) + 1;
      }
    }
    for (let i = 0; i < WORD_LEN; i++) {
      if (result[i] === 'correct') continue;
      if (targetCounts[guess[i]] > 0) {
        result[i] = 'present';
        targetCounts[guess[i]]--;
      }
    }
    return result;
  }

  function validateHardMode(guess, prevGuesses, target) {
    for (const prev of prevGuesses) {
      const evals = evaluateGuess(prev, target);
      for (let i = 0; i < WORD_LEN; i++) {
        if (evals[i] === 'correct' && guess[i] !== prev[i]) {
          return `Letter ${i + 1} must be ${prev[i]}`;
        }
      }
      for (let i = 0; i < WORD_LEN; i++) {
        if (evals[i] === 'present' && !guess.includes(prev[i])) {
          return `Guess must contain ${prev[i]}`;
        }
      }
    }
    return null;
  }

  function createWordlessController() {
    let root = null;
    let ctx = null;
    let mode = 'daily'; // 'daily' | 'unlimited' | 'custom'
    let hardMode = false;
    let target = '';
    let guesses = [];
    let current = '';
    let finished = false;
    let won = false;
    let keydownHandler = null;
    let revealRowIndex = -1;

    function activeDateKey() {
      return (ctx && ctx.dateKey) || global.LessStore.getTodayKey();
    }

    function pickDailyTarget() {
      const idx = global.LessStore.getDayIndex(activeDateKey()) % global.WORDLESS_DATA.answers.length;
      return global.WORDLESS_DATA.answers[idx];
    }

    function pickRandomTarget() {
      const list = global.WORDLESS_DATA.answers;
      return list[Math.floor(Math.random() * list.length)];
    }

    function loadDaily() {
      mode = 'daily';
      target = pickDailyTarget();
      const rec = global.LessStore.getDailyRecord('wordless', activeDateKey());
      if (rec && rec.target === target) {
        guesses = rec.guesses ? [...rec.guesses] : [];
        finished = !!rec.completed;
        won = !!rec.won;
        hardMode = !!rec.hardMode;
      } else {
        guesses = [];
        finished = false;
        won = false;
      }
      current = '';
      revealRowIndex = -1;
      render();
    }

    function startUnlimited() {
      mode = 'unlimited';
      target = pickRandomTarget();
      guesses = [];
      current = '';
      finished = false;
      won = false;
      revealRowIndex = -1;
      render();
    }

    function startCustom(word) {
      mode = 'custom';
      target = word.toUpperCase();
      guesses = [];
      current = '';
      finished = false;
      won = false;
      revealRowIndex = -1;
      render();
      ctx.showToast('Custom challenge ready — guess the 5-letter word!');
    }

    function getKeyStates() {
      const priority = { absent: 1, present: 2, correct: 3 };
      const map = {};
      for (const g of guesses) {
        const evals = evaluateGuess(g, target);
        for (let i = 0; i < WORD_LEN; i++) {
          const ch = g[i];
          const st = evals[i];
          if (!map[ch] || priority[st] > priority[map[ch]]) {
            map[ch] = st;
          }
        }
      }
      return map;
    }

    function persistDaily() {
      if (mode !== 'daily') return;
      global.LessStore.saveDailyRecord('wordless', {
        target,
        guesses,
        completed: finished,
        won,
        hardMode,
        summary: won ? `${guesses.length}/6` : 'X/6'
      }, activeDateKey());
      if (ctx.onStatusChange) ctx.onStatusChange();
    }

    function shakeActiveRow() {
      const row = root && root.querySelector(`.wl-row[data-row="${guesses.length}"]`);
      if (!row) return;
      row.classList.remove('anim-shake');
      void row.offsetWidth;
      row.classList.add('anim-shake');
    }

    function submitGuess() {
      if (finished) return;
      if (current.length < WORD_LEN) {
        ctx.showToast('Not enough letters');
        shakeActiveRow();
        return;
      }
      if (!global.WORDLESS_DATA.validWords.has(current) && current !== target) {
        ctx.showToast('Not in word list');
        shakeActiveRow();
        return;
      }
      if (hardMode && guesses.length > 0) {
        const err = validateHardMode(current, guesses, target);
        if (err) {
          ctx.showToast(err);
          shakeActiveRow();
          return;
        }
      }

      revealRowIndex = guesses.length;
      guesses.push(current);
      const isWin = current === target;
      current = '';

      if (isWin || guesses.length >= MAX_GUESSES) {
        finished = true;
        won = isWin;
        global.LessStore.updateStats('wordless', (s) => {
          s.played = (s.played || 0) + 1;
          if (isWin) {
            s.won = (s.won || 0) + 1;
            s.streak = (s.streak || 0) + 1;
            s.bestStreak = Math.max(s.bestStreak || 0, s.streak);
            s.dist = s.dist || [0, 0, 0, 0, 0, 0];
            s.dist[guesses.length - 1]++;
          } else {
            s.streak = 0;
          }
        });
      }

      persistDaily();
      render();

      if (finished) {
        setTimeout(() => {
          if (won) {
            if (global.LessFX) { global.LessFX.play('win'); global.LessFX.confetti(); }
            const praise = ['Genius!', 'Magnificent!', 'Impressive!', 'Splendid!', 'Great!', 'Phew!'];
            ctx.showToast(praise[guesses.length - 1] || 'Solved!');
          } else {
            if (global.LessFX) global.LessFX.play('bad');
            ctx.showToast(`The word was ${target}`);
          }
        }, 420);
      } else if (global.LessFX) {
        global.LessFX.play('pop');
      }
    }

    function handleKey(key) {
      if (finished) return;
      if (key === 'ENTER') {
        submitGuess();
      } else if (key === 'BACK' || key === 'BACKSPACE') {
        if (current.length > 0) {
          current = current.slice(0, -1);
          revealRowIndex = -1;
          if (global.LessFX) global.LessFX.play('tap');
          render();
        }
      } else if (/^[A-Z]$/.test(key) && current.length < WORD_LEN) {
        current += key;
        revealRowIndex = -1;
        if (global.LessFX) global.LessFX.play('tap');
        render();
      }
    }

    function buildShareText() {
      const label = mode === 'daily'
        ? `Wordless · ${global.LessStore.formatDisplayDate(activeDateKey())}`
        : `Wordless (${mode === 'custom' ? 'Custom' : 'Unlimited'})`;
      const score = won ? `${guesses.length}/${MAX_GUESSES}` : `X/${MAX_GUESSES}`;
      const grid = guesses
        .map((g) =>
          evaluateGuess(g, target)
            .map((s) => (s === 'correct' ? '🟩' : s === 'present' ? '🟨' : '⬜'))
            .join('')
        )
        .join('\n');
      return `${label} ${score}${hardMode ? '*' : ''}\n${grid}`;
    }

    function openCustomModal() {
      const existing = root.querySelector('.wl-custom-panel');
      if (existing) {
        existing.remove();
        return;
      }
      const panel = document.createElement('div');
      panel.className = 'wl-custom-panel surface-card';
      panel.innerHTML = `
        <div class="wl-custom-head">
          <strong>Create a Custom Wordless</strong>
          <button type="button" class="btn-ghost btn-sm" id="wl-custom-close">Close</button>
        </div>
        <p class="muted-text" style="margin:6px 0 12px">Pick any 5-letter word to challenge yourself or hand your screen to a friend.</p>
        <form id="wl-custom-form" class="inline-form">
          <input id="wl-custom-input" type="password" maxlength="5" autocomplete="off" placeholder="Enter 5 letters..." class="text-input" />
          <button type="submit" class="btn-primary">Play Word</button>
        </form>
      `;
      const host = root.querySelector('.wl-custom-slot');
      host.innerHTML = '';
      host.appendChild(panel);
      const input = panel.querySelector('#wl-custom-input');
      input.focus();
      panel.querySelector('#wl-custom-close').addEventListener('click', () => panel.remove());
      panel.querySelector('#wl-custom-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const val = input.value.trim().toUpperCase();
        if (!/^[A-Z]{5}$/.test(val)) {
          ctx.showToast('Please enter exactly 5 letters (A–Z)');
          return;
        }
        panel.remove();
        startCustom(val);
      });
    }

    function render() {
      if (!root) return;
      const keyStates = getKeyStates();
      const dateStr = global.LessStore.formatDisplayDate(activeDateKey());

      let boardHtml = '';
      for (let r = 0; r < MAX_GUESSES; r++) {
        const isPast = r < guesses.length;
        const isActive = r === guesses.length && !finished;
        const word = isPast ? guesses[r] : isActive ? current : '';
        const evals = isPast ? evaluateGuess(word, target) : null;
        boardHtml += `<div class="wl-row" data-row="${r}">`;
        for (let c = 0; c < WORD_LEN; c++) {
          const ch = word[c] || '';
          const stateClass = evals ? `tile-${evals[c]}` : ch ? 'tile-filled' : '';
          const flipClass = r === revealRowIndex ? 'anim-flip' : '';
          const delayStyle = r === revealRowIndex ? `style="animation-delay:${c * 85}ms"` : '';
          boardHtml += `<div class="wl-tile ${stateClass} ${flipClass}" ${delayStyle}>${ch}</div>`;
        }
        boardHtml += '</div>';
      }

      let kbHtml = '';
      for (const row of KEY_ROWS) {
        kbHtml += '<div class="wl-kb-row">';
        for (const k of row) {
          const st = keyStates[k] ? `key-${keyStates[k]}` : '';
          const wide = k === 'ENTER' || k === 'BACK' ? 'key-wide' : '';
          const label = k === 'BACK' ? '⌫' : k;
          kbHtml += `<button type="button" class="wl-key ${st} ${wide}" data-key="${k}" aria-label="${k}">${label}</button>`;
        }
        kbHtml += '</div>';
      }

      const resultBanner = finished
        ? `
          <div class="result-banner ${won ? 'result-win' : 'result-lose'}">
            <div>
              <strong>${won ? `Solved in ${guesses.length}/${MAX_GUESSES}!` : `Out of guesses — ${target}`}</strong>
              <span class="muted-text">${mode === 'daily' ? `Daily · ${dateStr}` : mode === 'custom' ? 'Custom challenge' : 'Unlimited round'}</span>
            </div>
            <div class="result-actions">
              <button type="button" class="btn-secondary btn-sm" id="wl-share-btn">Copy Results</button>
              <button type="button" class="btn-primary btn-sm" id="wl-next-btn">Play Another</button>
            </div>
          </div>
        `
        : '';

      root.innerHTML = `
        <div class="game-shell game-wordless">
          <div class="game-toolbar">
            <div class="mode-pills">
              <button type="button" class="pill-btn ${mode === 'daily' ? 'active' : ''}" id="wl-mode-daily">Daily · ${dateStr}</button>
              <button type="button" class="pill-btn ${mode === 'unlimited' ? 'active' : ''}" id="wl-mode-unlimited">Unlimited</button>
              <button type="button" class="pill-btn ${mode === 'custom' ? 'active' : ''}" id="wl-mode-custom">Custom</button>
            </div>
            <label class="toggle-chip" title="Revealed hints must be used in subsequent guesses">
              <input type="checkbox" id="wl-hard-toggle" ${hardMode ? 'checked' : ''} ${guesses.length > 0 && !finished ? 'disabled' : ''} />
              <span>Hard Mode</span>
            </label>
          </div>
          <div class="wl-custom-slot"></div>
          ${resultBanner}
          <div class="wl-board" role="grid" aria-label="Wordless board">${boardHtml}</div>
          <div class="wl-keyboard" aria-label="On-screen keyboard">${kbHtml}</div>
        </div>
      `;

      root.querySelector('#wl-mode-daily').addEventListener('click', loadDaily);
      root.querySelector('#wl-mode-unlimited').addEventListener('click', startUnlimited);
      root.querySelector('#wl-mode-custom').addEventListener('click', openCustomModal);
      root.querySelector('#wl-hard-toggle').addEventListener('change', (e) => {
        hardMode = e.target.checked;
        ctx.showToast(hardMode ? 'Hard Mode enabled' : 'Hard Mode off');
      });

      const shareBtn = root.querySelector('#wl-share-btn');
      if (shareBtn) shareBtn.addEventListener('click', () => ctx.copyText(buildShareText()));
      const nextBtn = root.querySelector('#wl-next-btn');
      if (nextBtn) nextBtn.addEventListener('click', startUnlimited);

      root.querySelectorAll('.wl-key').forEach((btn) => {
        btn.addEventListener('click', () => handleKey(btn.dataset.key));
      });
    }

    return {
      mount(container, context) {
        root = container;
        ctx = context;
        loadDaily();
        keydownHandler = (e) => {
          if (e.ctrlKey || e.metaKey || e.altKey) return;
          if (document.querySelector('.modal-backdrop.open')) return;
          if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')) return;
          if (e.key === 'Enter') {
            e.preventDefault();
            handleKey('ENTER');
          } else if (e.key === 'Backspace') {
            e.preventDefault();
            handleKey('BACK');
          } else if (/^[a-zA-Z]$/.test(e.key)) {
            handleKey(e.key.toUpperCase());
          }
        };
        window.addEventListener('keydown', keydownHandler);
      },
      unmount() {
        if (keydownHandler) {
          window.removeEventListener('keydown', keydownHandler);
          keydownHandler = null;
        }
        root = null;
      }
    };
  }

  global.WordlessGame = createWordlessController;
})(window);
