/**
 * Spelling Bee — Daily & Unlimited honeycomb word builder with rank progression and pangrams.
 */
(function (global) {
  const RANKS = [
    { name: 'Beginner', pct: 0 },
    { name: 'Good Start', pct: 0.04 },
    { name: 'Moving Up', pct: 0.1 },
    { name: 'Good', pct: 0.18 },
    { name: 'Solid', pct: 0.28 },
    { name: 'Nice', pct: 0.4 },
    { name: 'Great', pct: 0.54 },
    { name: 'Amazing', pct: 0.7 },
    { name: 'Genius', pct: 0.85 },
    { name: 'Queen Bee', pct: 1.0 }
  ];

  function scoreWord(word) {
    const base = word.length === 4 ? 1 : word.length;
    const isPangram = new Set(word.split('')).size === 7;
    return base + (isPangram ? 7 : 0);
  }

  function createSpellingBeeController() {
    let root = null;
    let ctx = null;
    let mode = 'daily';
    let puzzleIndex = 0;
    let puzzle = null;
    let outerLetters = [];
    let found = [];
    let input = '';
    let keydownHandler = null;
    let showWordsMobile = false;

    function getTotalScore() {
      return found.reduce((sum, w) => sum + scoreWord(w), 0);
    }

    function getRank(score, maxScore) {
      const ratio = maxScore > 0 ? score / maxScore : 0;
      let current = RANKS[0];
      for (const r of RANKS) {
        if (ratio >= r.pct) current = r;
      }
      return current;
    }

    function activeDateKey() {
      return (ctx && ctx.dateKey) || global.LessStore.getTodayKey();
    }

    function loadDaily() {
      mode = 'daily';
      const dk = activeDateKey();
      puzzleIndex = global.LessStore.getDayIndex(dk) % global.SPELLING_BEE_DATA.length;
      puzzle = global.SPELLING_BEE_DATA[puzzleIndex];
      outerLetters = [...puzzle.outer];
      const rec = global.LessStore.getDailyRecord('spellingBee', dk);
      if (rec && rec.puzzleId === puzzle.id) {
        found = [...(rec.found || [])];
      } else {
        found = [];
      }
      input = '';
      render();
    }

    function loadNextUnlimited() {
      mode = 'unlimited';
      puzzleIndex = (puzzleIndex + 1) % global.SPELLING_BEE_DATA.length;
      puzzle = global.SPELLING_BEE_DATA[puzzleIndex];
      outerLetters = [...puzzle.outer];
      found = [];
      input = '';
      render();
    }

    function persistDaily() {
      if (mode !== 'daily') return;
      const score = getTotalScore();
      const rank = getRank(score, puzzle.maxScore);
      const completed = score >= Math.ceil(puzzle.maxScore * 0.28);
      global.LessStore.saveDailyRecord('spellingBee', {
        puzzleId: puzzle.id,
        found,
        score,
        rank: rank.name,
        completed,
        summary: `${rank.name} (${score} pts)`
      }, activeDateKey());
      if (ctx.onStatusChange) ctx.onStatusChange();
    }

    function shuffleOuter() {
      for (let i = outerLetters.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [outerLetters[i], outerLetters[j]] = [outerLetters[j], outerLetters[i]];
      }
      render();
    }

    function shakeInput() {
      const el = root && root.querySelector('.sb-input-display');
      if (!el) return;
      el.classList.remove('anim-shake');
      void el.offsetWidth;
      el.classList.add('anim-shake');
    }

    function submitWord() {
      const word = input.toUpperCase();
      input = '';
      if (word.length < 4) {
        ctx.showToast('Too short (min 4 letters)');
        render();
        shakeInput();
        return;
      }
      const allowed = new Set([puzzle.center, ...puzzle.outer]);
      for (const ch of word) {
        if (!allowed.has(ch)) {
          ctx.showToast('Uses invalid letters');
          render();
          shakeInput();
          return;
        }
      }
      if (!word.includes(puzzle.center)) {
        ctx.showToast(`Missing center letter ${puzzle.center}`);
        render();
        shakeInput();
        return;
      }
      if (found.includes(word)) {
        ctx.showToast('Already found');
        render();
        shakeInput();
        return;
      }
      if (!puzzle.wordSet.has(word)) {
        ctx.showToast('Not in word list');
        render();
        shakeInput();
        return;
      }

      found.push(word);
      const pts = scoreWord(word);
      const isPan = new Set(word.split('')).size === 7;
      if (global.LessFX) {
        global.LessFX.play(isPan ? 'win' : 'good');
        if (isPan) global.LessFX.confetti();
      }
      ctx.showToast(isPan ? `PANGRAM! +${pts} pts` : `Nice! +${pts} pt${pts > 1 ? 's' : ''}`);

      global.LessStore.updateStats('spellingBee', (s) => {
        s.played = Math.max(1, s.played || 0);
        s.bestScore = Math.max(s.bestScore || 0, getTotalScore());
        if (isPan) s.pangrams = (s.pangrams || 0) + 1;
      });

      persistDaily();
      render();
    }

    function giveHint() {
      const remaining = puzzle.words.filter((w) => !found.includes(w));
      if (!remaining.length) {
        ctx.showToast('You found every single word!');
        return;
      }
      const pick = remaining[Math.floor(Math.random() * remaining.length)];
      ctx.showToast(`Hint: ${pick.slice(0, 2)}… (${pick.length} letters)`);
    }

    function buildShareText() {
      const score = getTotalScore();
      const rank = getRank(score, puzzle.maxScore);
      const panCount = found.filter((w) => new Set(w.split('')).size === 7).length;
      return `Spelling Bee · ${rank.name}\n🐝 ${score}/${puzzle.maxScore} pts · ${found.length} words${panCount ? ` · ${panCount} pangram${panCount > 1 ? 's' : ''}` : ''}`;
    }

    function renderInputChars() {
      if (!input) return '<span class="sb-placeholder">Type or click letters</span>';
      const allowed = new Set([puzzle.center, ...puzzle.outer]);
      return input
        .split('')
        .map((ch) => {
          if (ch === puzzle.center) return `<span class="sb-ch-center">${ch}</span>`;
          if (!allowed.has(ch)) return `<span class="sb-ch-bad">${ch}</span>`;
          return `<span>${ch}</span>`;
        })
        .join('');
    }

    function render() {
      if (!root) return;
      const score = getTotalScore();
      const rank = getRank(score, puzzle.maxScore);
      const ratio = puzzle.maxScore > 0 ? Math.min(1, score / puzzle.maxScore) : 0;
      const dateStr = global.LessStore.formatDisplayDate(activeDateKey());

      // Hex coordinates in a 260x260 SVG coordinate space (flat-top hexes)
      const cx = 130;
      const cy = 128;
      const r = 38;
      const dist = 70;
      const angles = [-90, -30, 30, 90, 150, 210];

      function hexPoints(x, y, radius) {
        const pts = [];
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 180) * (60 * i);
          pts.push(`${(x + radius * Math.cos(a)).toFixed(1)},${(y + radius * Math.sin(a)).toFixed(1)}`);
        }
        return pts.join(' ');
      }

      let hexSvg = `
        <g class="sb-hex sb-hex-center" data-letter="${puzzle.center}" role="button" tabindex="0" aria-label="Center letter ${puzzle.center}">
          <polygon points="${hexPoints(cx, cy, r)}"></polygon>
          <text x="${cx}" y="${cy + 7}" text-anchor="middle">${puzzle.center}</text>
        </g>
      `;

      outerLetters.forEach((letter, idx) => {
        const rad = (Math.PI / 180) * angles[idx];
        const hx = cx + dist * Math.cos(rad);
        const hy = cy + dist * Math.sin(rad);
        hexSvg += `
          <g class="sb-hex sb-hex-outer" data-letter="${letter}" role="button" tabindex="0" aria-label="Letter ${letter}">
            <polygon points="${hexPoints(hx, hy, r)}"></polygon>
            <text x="${hx.toFixed(1)}" y="${(hy + 7).toFixed(1)}" text-anchor="middle">${letter}</text>
          </g>
        `;
      });

      const sortedFound = [...found].sort();
      const foundHtml = sortedFound.length
        ? sortedFound
            .map((w) => {
              const isPan = new Set(w.split('')).size === 7;
              return `<span class="sb-word-chip ${isPan ? 'sb-pangram' : ''}">${w}${isPan ? ' ★' : ''}</span>`;
            })
            .join('')
        : '<span class="muted-text" style="font-size:0.88rem">Found words appear here. Reach <strong>Solid</strong> rank to check off today’s puzzle.</span>';

      root.innerHTML = `
        <div class="game-shell game-bee">
          <div class="game-toolbar">
            <div class="mode-pills">
              <button type="button" class="pill-btn ${mode === 'daily' ? 'active' : ''}" id="sb-mode-daily">Daily · ${dateStr}</button>
              <button type="button" class="pill-btn ${mode === 'unlimited' ? 'active' : ''}" id="sb-mode-next">New Hive</button>
            </div>
            <div class="toolbar-right">
              <button type="button" class="btn-ghost btn-sm" id="sb-hint-btn">Hint</button>
              <button type="button" class="btn-ghost btn-sm" id="sb-share-btn">Share</button>
            </div>
          </div>

          <div class="sb-rank-bar surface-card">
            <div class="sb-rank-head">
              <strong>${rank.name}</strong>
              <span class="mono-num"><strong>${score}</strong> / ${puzzle.maxScore} pts · ${found.length}/${puzzle.words.length} words</span>
            </div>
            <div class="sb-progress-track">
              <div class="sb-progress-fill" style="width:${(ratio * 100).toFixed(1)}%"></div>
            </div>
          </div>

          <div class="sb-layout">
            <div class="sb-play-col">
              <div class="sb-input-display" aria-live="polite">${renderInputChars()}<span class="sb-caret"></span></div>
              <svg class="sb-hive" viewBox="0 0 260 256" aria-label="Spelling Bee Honeycomb">
                ${hexSvg}
              </svg>
              <div class="sb-actions">
                <button type="button" class="btn-secondary" id="sb-del-btn">Delete</button>
                <button type="button" class="btn-secondary" id="sb-shuffle-btn" title="Shuffle outer letters">↻ Shuffle</button>
                <button type="button" class="btn-primary" id="sb-enter-btn">Enter</button>
              </div>
            </div>

            <div class="sb-words-col surface-card">
              <div class="sb-words-head">
                <strong>Found Words (${found.length})</strong>
                <span class="muted-text" style="font-size:0.8rem">${puzzle.pangrams.length} pangram${puzzle.pangrams.length > 1 ? 's' : ''}</span>
              </div>
              <div class="sb-words-list">${foundHtml}</div>
            </div>
          </div>
        </div>
      `;

      root.querySelector('#sb-mode-daily').addEventListener('click', loadDaily);
      root.querySelector('#sb-mode-next').addEventListener('click', loadNextUnlimited);
      root.querySelector('#sb-hint-btn').addEventListener('click', giveHint);
      root.querySelector('#sb-share-btn').addEventListener('click', () => ctx.copyText(buildShareText()));
      root.querySelector('#sb-del-btn').addEventListener('click', () => {
        input = input.slice(0, -1);
        render();
      });
      root.querySelector('#sb-shuffle-btn').addEventListener('click', shuffleOuter);
      root.querySelector('#sb-enter-btn').addEventListener('click', submitWord);

      root.querySelectorAll('.sb-hex').forEach((g) => {
        g.addEventListener('click', () => {
          if (input.length < 18) {
            input += g.dataset.letter;
            render();
          }
        });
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
            submitWord();
          } else if (e.key === 'Backspace') {
            e.preventDefault();
            input = input.slice(0, -1);
            render();
          } else if (e.key === ' ') {
            e.preventDefault();
            shuffleOuter();
          } else if (/^[a-zA-Z]$/.test(e.key) && input.length < 18) {
            input += e.key.toUpperCase();
            render();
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

  global.SpellingBeeGame = createSpellingBeeController;
})(window);
