/**
 * More/less — Higher/lower trivia comparison across Google Searches, Spotify Streams, and Movie Ratings.
 * Supports Daily 10-round mode and Endless Streak mode.
 */
(function (global) {
  const DAILY_ROUNDS = 10;

  function createMoreLessController() {
    let root = null;
    let ctx = null;
    let catId = 'google';
    let mode = 'daily'; // 'daily' | 'endless'
    let deck = [];
    let round = 0;
    let score = 0;
    let streak = 0;
    let results = []; // boolean[]
    let revealing = false;
    let lastOutcome = null; // 'right' | 'wrong' | null
    let finished = false;
    let timerId = null;

    function activeDateKey() {
      return (ctx && ctx.dateKey) || global.LessStore.getTodayKey();
    }

    function buildDeck(category, isDaily) {
      const items = [...global.MORE_LESS_DATA[category].items];
      const rng = isDaily
        ? global.LessStore.seededRandom(global.LessStore.hashString(`${activeDateKey()}:ml:${category}`))
        : Math.random;
      for (let i = items.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [items[i], items[j]] = [items[j], items[i]];
      }
      for (let i = 1; i < items.length; i++) {
        if (items[i].value === items[i - 1].value && i + 1 < items.length) {
          [items[i], items[i + 1]] = [items[i + 1], items[i]];
        }
      }
      return items;
    }

    function startRound(nextCat = catId, nextMode = mode) {
      if (timerId) {
        clearTimeout(timerId);
        timerId = null;
      }
      catId = nextCat;
      mode = nextMode;
      deck = buildDeck(catId, mode === 'daily');
      round = 0;
      score = 0;
      streak = 0;
      results = [];
      revealing = false;
      lastOutcome = null;
      finished = false;
      render();
    }

    function animateValue(el, targetVal, formatter) {
      const start = performance.now();
      const dur = 520;
      function step(now) {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        const cur = targetVal * eased;
        el.textContent = formatter(cur);
        if (t < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = formatter(targetVal);
        }
      }
      requestAnimationFrame(step);
    }

    function makeChoice(pick) {
      if (revealing || finished) return;
      const left = deck[round % deck.length];
      const right = deck[(round + 1) % deck.length];
      const isMore = right.value >= left.value;
      const isLess = right.value <= left.value;
      const correct = (pick === 'more' && isMore) || (pick === 'less' && isLess);

      revealing = true;
      lastOutcome = correct ? 'right' : 'wrong';
      results.push(correct);
      if (correct) {
        score++;
        streak++;
        if (global.LessFX) global.LessFX.play('good');
      } else {
        if (global.LessFX) global.LessFX.play('bad');
      }

      render();

      const cat = global.MORE_LESS_DATA[catId];
      const valEl = root && root.querySelector('#ml-right-val');
      if (valEl) animateValue(valEl, right.value, cat.format);

      timerId = setTimeout(() => {
        if (!root) return;
        if (mode === 'endless' && !correct) {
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

        if (mode === 'endless' && round + 1 >= deck.length) {
          const carry = deck[round % deck.length];
          deck = [carry, ...buildDeck(catId, false).filter((x) => x.name !== carry.name)];
          round = 0;
        }

        revealing = false;
        lastOutcome = null;
        render();
      }, 1150);
    }

    function buildShareText() {
      const cat = global.MORE_LESS_DATA[catId];
      if (mode === 'daily') {
        const dots = results.map((r) => (r ? '🟢' : '🔴')).join('');
        return `More/less · ${cat.label} (${score}/${DAILY_ROUNDS})\n${dots}`;
      }
      return `More/less Endless · ${cat.label}\n🔥 Streak: ${streak}`;
    }

    function render() {
      if (!root) return;
      const cat = global.MORE_LESS_DATA[catId];
      const left = deck[round % deck.length];
      const right = deck[(round + 1) % deck.length];
      const stats = global.LessStore.getState().stats.moreLess || {};

      const catBtns = Object.values(global.MORE_LESS_DATA)
        .map(
          (c) =>
            `<button type="button" class="pill-btn ${c.id === catId ? 'active' : ''}" data-cat="${c.id}">${c.label}</button>`
        )
        .join('');

      let progressDots = '';
      if (mode === 'daily') {
        for (let i = 0; i < DAILY_ROUNDS; i++) {
          const st = i < results.length ? (results[i] ? 'dot-win' : 'dot-lose') : i === round && !finished ? 'dot-cur' : '';
          progressDots += `<span class="ml-dot ${st}"></span>`;
        }
      }

      if (finished) {
        root.innerHTML = `
          <div class="game-shell game-moreless">
            <div class="game-toolbar">
              <div class="mode-pills">${catBtns}</div>
              <div class="mode-pills">
                <button type="button" class="pill-btn ${mode === 'daily' ? 'active' : ''}" data-mode="daily">Daily 10</button>
                <button type="button" class="pill-btn ${mode === 'endless' ? 'active' : ''}" data-mode="endless">Endless</button>
              </div>
            </div>

            <div class="surface-card ml-summary">
              <div class="ml-summary-badge">${mode === 'daily' ? 'Daily 10 Complete' : 'Streak Ended'}</div>
              <h2 class="ml-summary-score mono-num">${mode === 'daily' ? `${score} / ${DAILY_ROUNDS}` : `${streak} in a row`}</h2>
              <p class="muted-text">${cat.label} · Best Endless Streak: ${stats.bestStreak || streak}</p>
              ${mode === 'daily' ? `<div class="ml-dots" style="justify-content:center;margin:16px 0">${progressDots}</div>` : ''}
              <div class="result-actions" style="justify-content:center;margin-top:20px">
                <button type="button" class="btn-secondary" id="ml-share-btn">Copy Results</button>
                <button type="button" class="btn-primary" id="ml-replay-btn">${mode === 'daily' ? 'Try Endless Mode' : 'Play Again'}</button>
              </div>
            </div>
          </div>
        `;
      } else {
        const vsClass = lastOutcome === 'right' ? 'vs-right' : lastOutcome === 'wrong' ? 'vs-wrong' : '';
        const vsLabel = lastOutcome === 'right' ? '✓' : lastOutcome === 'wrong' ? '✕' : 'VS';

        root.innerHTML = `
          <div class="game-shell game-moreless">
            <div class="game-toolbar">
              <div class="mode-pills">${catBtns}</div>
              <div class="mode-pills">
                <button type="button" class="pill-btn ${mode === 'daily' ? 'active' : ''}" data-mode="daily">Daily 10</button>
                <button type="button" class="pill-btn ${mode === 'endless' ? 'active' : ''}" data-mode="endless">Endless</button>
              </div>
            </div>

            <div class="ml-status-row">
              ${
                mode === 'daily'
                  ? `<div class="ml-dots">${progressDots}</div><span class="mono-num muted-text">Round ${round + 1}/${DAILY_ROUNDS} · Score ${score}</span>`
                  : `<span class="mono-num"><strong>Streak: ${streak}</strong></span><span class="mono-num muted-text">Best: ${Math.max(stats.bestStreak || 0, streak)}</span>`
              }
            </div>

            <div class="ml-cat-hero surface-card">
              <div class="ml-cat-art-wrap">
                <img src="assets/cat-${cat.id}.webp" alt="${cat.label}" class="clean-art-img" />
              </div>
              <div class="ml-cat-copy">
                <div class="ml-cat-eyebrow">${cat.label}</div>
                <div class="muted-text" style="font-size:0.8rem">Comparing <strong>${cat.unit}</strong> · swipe or tap to pick</div>
              </div>
            </div>

            <div class="ml-arena">
              <div class="ml-card surface-card">
                <span class="ml-card-label">${cat.label}</span>
                <h2 class="ml-card-title">${left.name}</h2>
                <p class="muted-text ml-card-sub">${left.sub}</p>
                <div class="ml-card-value mono-num">${cat.format(left.value)}</div>
                <span class="ml-card-unit">${cat.unit}</span>
              </div>

              <div class="ml-vs ${vsClass}">${vsLabel}</div>

              <div id="ml-swipe-card" class="ml-card surface-card ml-card-right ${lastOutcome ? `ml-card-${lastOutcome}` : ''}">
                <span class="ml-card-label">${cat.label}</span>
                <h2 class="ml-card-title">${right.name}</h2>
                <p class="muted-text ml-card-sub">${right.sub}</p>
                ${
                  revealing
                    ? `
                      <div class="ml-card-value mono-num" id="ml-right-val">${cat.format(0)}</div>
                      <span class="ml-card-unit">${cat.unit}</span>
                    `
                    : `
                      <div class="ml-prompt">has … than <strong>${left.name}</strong>?</div>
                      <div class="ml-choice-btns">
                        <button type="button" class="btn-more" id="ml-btn-more">▲ More</button>
                        <button type="button" class="btn-less" id="ml-btn-less">▼ Less</button>
                      </div>
                      <div class="ml-swipe-hint muted-text">Tip: tap or swipe ↑ / ↓ on mobile</div>
                    `
                }
              </div>
            </div>
          </div>
        `;
      }

      root.querySelectorAll('[data-cat]').forEach((btn) => {
        btn.addEventListener('click', () => startRound(btn.dataset.cat, mode));
      });
      root.querySelectorAll('[data-mode]').forEach((btn) => {
        btn.addEventListener('click', () => startRound(catId, btn.dataset.mode));
      });

      const moreBtn = root.querySelector('#ml-btn-more');
      const lessBtn = root.querySelector('#ml-btn-less');
      if (moreBtn) moreBtn.addEventListener('click', () => makeChoice('more'));
      if (lessBtn) lessBtn.addEventListener('click', () => makeChoice('less'));

      const swipeCard = root.querySelector('#ml-swipe-card');
      if (swipeCard && !revealing) {
        let startY = 0;
        swipeCard.addEventListener('touchstart', (e) => { startY = e.touches[0].clientY; }, { passive: true });
        swipeCard.addEventListener('touchmove', (e) => {
          const dy = e.touches[0].clientY - startY;
          if (Math.abs(dy) > 12) {
            swipeCard.style.transform = `translateY(${Math.max(-28, Math.min(28, dy * 0.35))}px)`;
          }
        }, { passive: true });
        swipeCard.addEventListener('touchend', (e) => {
          const dy = e.changedTouches[0].clientY - startY;
          swipeCard.style.transform = '';
          if (dy < -42) makeChoice('more');
          else if (dy > 42) makeChoice('less');
        });
      }

      const shareBtn = root.querySelector('#ml-share-btn');
      if (shareBtn) shareBtn.addEventListener('click', () => ctx.copyText(buildShareText()));
      const replayBtn = root.querySelector('#ml-replay-btn');
      if (replayBtn) {
        replayBtn.addEventListener('click', () => startRound(catId, 'endless'));
      }
    }

    return {
      mount(container, context) {
        root = container;
        ctx = context;
        startRound('google', 'daily');
      },
      unmount() {
        if (timerId) {
          clearTimeout(timerId);
          timerId = null;
        }
        root = null;
      }
    };
  }

  global.MoreLessGame = createMoreLessController;
})(window);
