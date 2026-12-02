/**
 * Guessless — Daily 5-question Fermi/numerical estimation game.
 * Supports shorthand inputs like 24k, 1.3m, 2.5b, 3t and logarithmic accuracy scoring (0–100).
 */
(function (global) {
  const QUESTIONS_PER_ROUND = 5;

  function parseEstimate(raw) {
    if (!raw) return null;
    const cleaned = raw.trim().toLowerCase().replace(/,/g, '').replace(/\s+/g, '');
    const m = /^(\d*\.?\d+)([kmbt])?$/.exec(cleaned);
    if (!m) return null;
    let num = parseFloat(m[1]);
    if (!isFinite(num) || num <= 0) return null;
    const mult = { k: 1e3, m: 1e6, b: 1e9, t: 1e12 };
    if (m[2]) num *= mult[m[2]];
    return num;
  }

  function formatNumber(n) {
    if (n >= 1e12) return (n / 1e12).toFixed(2).replace(/\.?0+$/, '') + ' trillion';
    if (n >= 1e9) return (n / 1e9).toFixed(2).replace(/\.?0+$/, '') + ' billion';
    if (n >= 1e6) return (n / 1e6).toFixed(2).replace(/\.?0+$/, '') + ' million';
    return Math.round(n).toLocaleString();
  }

  function scoreGuess(guess, actual) {
    if (!guess || guess <= 0) return 0;
    const ratio = guess / actual;
    if (Math.abs(ratio - 1) <= 0.015) return 20.0;
    const logErr = Math.abs(Math.log10(ratio));
    // 20 pts max per question (5 questions = 100.0 max)
    const raw = 20 * Math.max(0, 1 - logErr / 1.5);
    return Math.round(raw * 10) / 10;
  }

  function describeAccuracy(guess, actual) {
    const ratio = guess / actual;
    const pctDiff = Math.abs(ratio - 1) * 100;
    if (pctDiff <= 2) return 'Spot on!';
    if (pctDiff <= 15) return `Within ${Math.round(pctDiff)}% — Bullseye!`;
    if (ratio > 1) return `${ratio.toFixed(ratio >= 10 ? 0 : 1)}× too high`;
    return `${(1 / ratio).toFixed(1 / ratio >= 10 ? 0 : 1)}× too low`;
  }

  function createGuesslessController() {
    let root = null;
    let ctx = null;
    let mode = 'daily';
    let questions = [];
    let currentIdx = 0;
    let answers = []; // { guess, points, q }
    let showingReveal = false;
    let finished = false;
    let rawInput = '';

    function activeDateKey() {
      return (ctx && ctx.dateKey) || global.LessStore.getTodayKey();
    }

    function pickQuestions(isDaily) {
      const pool = [...global.GUESSLESS_DATA];
      if (isDaily) {
        const dayIdx = global.LessStore.getDayIndex(activeDateKey());
        const start = (dayIdx * QUESTIONS_PER_ROUND) % pool.length;
        const picked = [];
        for (let i = 0; i < QUESTIONS_PER_ROUND; i++) {
          picked.push(pool[(start + i) % pool.length]);
        }
        return picked;
      }
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      return pool.slice(0, QUESTIONS_PER_ROUND);
    }

    function loadDaily() {
      mode = 'daily';
      questions = pickQuestions(true);
      const rec = global.LessStore.getDailyRecord('guessless', activeDateKey());
      const sig = questions.map((q) => q.id).join(',');
      if (rec && rec.sig === sig) {
        answers = rec.answers || [];
        finished = !!rec.completed;
        currentIdx = finished ? QUESTIONS_PER_ROUND - 1 : answers.length;
        showingReveal = false;
      } else {
        answers = [];
        currentIdx = 0;
        showingReveal = false;
        finished = false;
      }
      rawInput = '';
      render();
    }

    function startPractice() {
      mode = 'unlimited';
      questions = pickQuestions(false);
      answers = [];
      currentIdx = 0;
      showingReveal = false;
      finished = false;
      rawInput = '';
      render();
    }

    function totalScore() {
      const sum = answers.reduce((a, b) => a + b.points, 0);
      return Math.round(sum * 10) / 10;
    }

    function submitEstimate() {
      const val = parseEstimate(rawInput);
      if (val === null) {
        ctx.showToast('Enter a positive number (e.g., 24k, 1.3m, 500)');
        return;
      }
      const q = questions[currentIdx];
      const pts = scoreGuess(val, q.answer);
      answers.push({ guess: val, points: pts, q });
      showingReveal = true;
      rawInput = '';
      if (global.LessFX) {
        global.LessFX.play(pts >= 14 ? 'good' : 'pop');
      }

      if (answers.length >= QUESTIONS_PER_ROUND) {
        const finalScore = totalScore();
        global.LessStore.updateStats('guessless', (s) => {
          s.played = (s.played || 0) + 1;
          s.bestScore = Math.max(s.bestScore || 0, finalScore);
        });
        if (finalScore >= 70 && global.LessFX) {
          global.LessFX.play('win');
          global.LessFX.confetti();
        }
        if (mode === 'daily') {
          global.LessStore.saveDailyRecord('guessless', {
            sig: questions.map((x) => x.id).join(','),
            answers,
            score: finalScore,
            completed: true,
            summary: `${finalScore.toFixed(1)}/100`
          }, activeDateKey());
          if (ctx.onStatusChange) ctx.onStatusChange();
        }
      }

      render();
    }

    function nextQuestion() {
      if (currentIdx + 1 >= QUESTIONS_PER_ROUND) {
        finished = true;
        showingReveal = false;
      } else {
        currentIdx++;
        showingReveal = false;
      }
      render();
    }

    function buildShareText() {
      const tot = totalScore().toFixed(1);
      const bars = answers
        .map((a) => (a.points >= 17 ? '🟩' : a.points >= 11 ? '🟨' : a.points >= 5 ? '🟧' : '🟥'))
        .join('');
      const dateStr = global.LessStore.formatDisplayDate(activeDateKey());
      return `Guessless · ${mode === 'daily' ? dateStr : 'Practice'}\nScore: ${tot}/100.0\n${bars}`;
    }

    function renderScaleBar(guess, actual) {
      const logRatio = Math.log10(guess / actual);
      const clamped = Math.max(-1.6, Math.min(1.6, logRatio));
      const guessPct = 50 + (clamped / 1.6) * 44;
      const leftPct = Math.min(50, guessPct);
      const widthPct = Math.abs(guessPct - 50);
      return `
        <div class="gl-scale">
          <div class="gl-scale-track">
            <div class="gl-scale-diff" style="left:${leftPct.toFixed(1)}%;width:${widthPct.toFixed(1)}%"></div>
            <div class="gl-pin gl-pin-actual" style="left:50%" title="Actual"><span>Actual</span></div>
            <div class="gl-pin gl-pin-guess" style="left:${guessPct.toFixed(1)}%" title="Your guess"><span>You</span></div>
          </div>
        </div>
      `;
    }

    function render() {
      if (!root) return;
      const dateStr = global.LessStore.formatDisplayDate(activeDateKey());
      const scoreStr = totalScore().toFixed(1);

      if (finished) {
        const breakdownHtml = answers
          .map(
            (a, i) => `
              <div class="gl-sum-row">
                <div>
                  <span class="gl-cat-chip">${a.q.category}</span>
                  <div class="gl-sum-q">${i + 1}. ${a.q.prompt}</div>
                  <div class="muted-text" style="font-size:0.84rem">
                    You: <strong>${formatNumber(a.guess)}</strong> · Actual: <strong>${formatNumber(a.q.answer)}</strong> (${describeAccuracy(a.guess, a.q.answer)})
                  </div>
                </div>
                <div class="gl-sum-pts mono-num">+${a.points.toFixed(1)}</div>
              </div>
            `
          )
          .join('');

        root.innerHTML = `
          <div class="game-shell game-guessless">
            <div class="game-toolbar">
              <div class="mode-pills">
                <button type="button" class="pill-btn ${mode === 'daily' ? 'active' : ''}" id="gl-mode-daily">Daily · ${dateStr}</button>
                <button type="button" class="pill-btn ${mode === 'unlimited' ? 'active' : ''}" id="gl-mode-practice">Practice Set</button>
              </div>
              <span class="mono-num">Score <strong>${scoreStr}</strong> / 100</span>
            </div>

            <div class="surface-card gl-final-card">
              <div class="gl-final-head">
                <div>
                  <span class="muted-text">Final Score</span>
                  <h2 class="mono-num" style="margin:4px 0 0;font-size:2.2rem">${scoreStr} <span class="muted-text" style="font-size:1rem">/ 100.0</span></h2>
                </div>
                <div class="result-actions">
                  <button type="button" class="btn-secondary btn-sm" id="gl-share-btn">Copy Results</button>
                  <button type="button" class="btn-primary btn-sm" id="gl-next-set-btn">New 5 Questions</button>
                </div>
              </div>
              <div class="gl-sum-list">${breakdownHtml}</div>
            </div>
          </div>
        `;
      } else {
        const q = questions[currentIdx];
        const latestAns = showingReveal ? answers[answers.length - 1] : null;
        const parsedPreview = parseEstimate(rawInput);

        root.innerHTML = `
          <div class="game-shell game-guessless">
            <div class="game-toolbar">
              <div class="mode-pills">
                <button type="button" class="pill-btn ${mode === 'daily' ? 'active' : ''}" id="gl-mode-daily">Daily · ${dateStr}</button>
                <button type="button" class="pill-btn ${mode === 'unlimited' ? 'active' : ''}" id="gl-mode-practice">Practice Set</button>
              </div>
              <div class="gl-score-pill mono-num">Score <strong>${scoreStr}</strong> · ${currentIdx + 1}/${QUESTIONS_PER_ROUND}</div>
            </div>

            <div class="surface-card gl-card">
              <div class="gl-card-top">
                <div style="display:flex;align-items:center;gap:6px">
                  <span class="gl-cat-chip">${q.category}</span>
                  ${q.live ? '<span class="live-chip">● Google Live</span>' : ''}
                </div>
                <span class="muted-text mono-num">Question ${currentIdx + 1} of ${QUESTIONS_PER_ROUND}</span>
              </div>
              <h2 class="gl-question">${q.prompt}</h2>

              ${
                showingReveal && latestAns
                  ? `
                    <div class="gl-reveal">
                      <div class="gl-reveal-nums">
                        <div class="gl-stat-box">
                          <span class="muted-text">Your Guess</span>
                          <strong class="mono-num">${formatNumber(latestAns.guess)}</strong>
                        </div>
                        <div class="gl-stat-box gl-stat-actual">
                          <span class="muted-text">Exact Answer</span>
                          <strong class="mono-num">${formatNumber(q.answer)}</strong>
                        </div>
                        <div class="gl-stat-box gl-stat-pts">
                          <span class="muted-text">Points</span>
                          <strong class="mono-num">+${latestAns.points.toFixed(1)}</strong>
                        </div>
                      </div>
                      ${renderScaleBar(latestAns.guess, q.answer)}
                      <div class="gl-accuracy-tag">${describeAccuracy(latestAns.guess, q.answer)}</div>
                      <p class="gl-explain">${q.explanation}</p>
                      <button type="button" class="btn-primary" id="gl-continue-btn" style="width:100%">
                        ${currentIdx + 1 >= QUESTIONS_PER_ROUND ? 'See Final Score →' : 'Next Question →'}
                      </button>
                    </div>
                  `
                  : `
                    <form id="gl-form" class="gl-form">
                      <div class="gl-input-group">
                        <input id="gl-input" type="text" inputmode="decimal" class="text-input gl-input" autocomplete="off"
                          placeholder="Enter estimate (e.g. 24k, 1.3m)..." value="${rawInput.replace(/"/g, '&quot;')}" />
                        <span class="gl-unit-badge">${q.unit}</span>
                      </div>
                      <div class="gl-quick-row">
                        <button type="button" class="gl-chip" data-sfx="k">K (×10³)</button>
                        <button type="button" class="gl-chip" data-sfx="m">M (×10⁶)</button>
                        <button type="button" class="gl-chip" data-sfx="b">B (×10⁹)</button>
                        <button type="button" class="gl-chip" data-sfx="t">T (×10¹²)</button>
                        <button type="button" class="gl-chip" id="gl-clear">Clear</button>
                      </div>
                      <div class="gl-slider-box">
                        <span class="muted-text" style="font-size:0.75rem">Quick dial</span>
                        <input id="gl-slider" type="range" min="1" max="12" step="0.05" value="${parsedPreview ? Math.max(1, Math.min(12, Math.log10(parsedPreview))).toFixed(2) : '4'}" />
                      </div>
                      <div class="gl-preview" id="gl-preview">
                        ${parsedPreview !== null ? `= <strong>${formatNumber(parsedPreview)}</strong> ${q.unit.toLowerCase()}` : 'Type a number, tap K/M/B, or slide the quick dial'}
                      </div>
                      <button type="submit" class="btn-primary" style="width:100%">Lock In Guess</button>
                    </form>
                  `
              }
            </div>
          </div>
        `;
      }

      root.querySelector('#gl-mode-daily').addEventListener('click', loadDaily);
      root.querySelector('#gl-mode-practice').addEventListener('click', startPractice);

      const form = root.querySelector('#gl-form');
      const inputEl = root.querySelector('#gl-input');
      const sliderEl = root.querySelector('#gl-slider');
      const updatePreview = () => {
        const prev = root.querySelector('#gl-preview');
        const p = parseEstimate(rawInput);
        const q = questions[currentIdx];
        if (prev) {
          prev.innerHTML = p !== null
            ? `= <strong>${formatNumber(p)}</strong> ${q.unit.toLowerCase()}`
            : 'Type a number, tap K/M/B, or slide the quick dial';
        }
      };

      if (form && inputEl) {
        inputEl.addEventListener('input', (e) => {
          rawInput = e.target.value;
          updatePreview();
        });
        root.querySelectorAll('[data-sfx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const base = rawInput.replace(/[kmbtKMBT\s]+$/g, '') || '1';
            rawInput = base + btn.dataset.sfx;
            inputEl.value = rawInput;
            if (global.LessFX) global.LessFX.play('tap');
            updatePreview();
          });
        });
        const clr = root.querySelector('#gl-clear');
        if (clr) clr.addEventListener('click', () => { rawInput = ''; inputEl.value = ''; updatePreview(); });
        if (sliderEl) {
          sliderEl.addEventListener('input', () => {
            const val = Math.round(Math.pow(10, parseFloat(sliderEl.value)));
            const compact = val >= 1e12 ? (val/1e12).toFixed(1)+'t' : val >= 1e9 ? (val/1e9).toFixed(1)+'b' : val >= 1e6 ? (val/1e6).toFixed(1)+'m' : val >= 1e3 ? (val/1e3).toFixed(1)+'k' : String(val);
            rawInput = compact.replace(/\.0([kmbt])$/, '$1');
            inputEl.value = rawInput;
            updatePreview();
          });
        }
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          submitEstimate();
        });
      }

      const contBtn = root.querySelector('#gl-continue-btn');
      if (contBtn) contBtn.addEventListener('click', nextQuestion);

      const shareBtn = root.querySelector('#gl-share-btn');
      if (shareBtn) shareBtn.addEventListener('click', () => ctx.copyText(buildShareText()));

      const nextSetBtn = root.querySelector('#gl-next-set-btn');
      if (nextSetBtn) nextSetBtn.addEventListener('click', startPractice);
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

  global.GuesslessGame = createGuesslessController;
})(window);
