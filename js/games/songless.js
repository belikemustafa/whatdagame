/**
 * Songless — Heardle-style music snippet guessing game powered by Web Audio API.
 * Supports Top Hits, Pop, Rock, Hip Hop, and EDM categories.
 */
(function (global) {
  const MAX_TRIES = 6;

  function createSonglessController() {
    let root = null;
    let ctx = null;
    let activeCategory = 'Top Hits';
    let mode = 'daily';
    let song = null;
    let guesses = []; // { type: 'skip' | 'wrong' | 'artist' | 'correct', text: string }
    let finished = false;
    let won = false;
    let isPlaying = false;
    let searchQuery = '';
    let selectedIndex = -1;

    function activeDateKey() {
      return (ctx && ctx.dateKey) || global.LessStore.getTodayKey();
    }

    function getPool(cat) {
      const list = global.SONGLESS_DATA.songs.filter((s) => s.categories.includes(cat));
      return list.length ? list : global.SONGLESS_DATA.songs;
    }

    function pickDailySong(cat) {
      const pool = getPool(cat);
      const seed = global.LessStore.hashString(`${activeDateKey()}:${cat}`);
      return pool[seed % pool.length];
    }

    function loadRound(cat = activeCategory, nextMode = 'daily') {
      global.LessAudio.stop();
      isPlaying = false;
      activeCategory = cat;
      mode = nextMode;
      searchQuery = '';
      selectedIndex = -1;

      if (mode === 'daily') {
        song = pickDailySong(cat);
        const rec = global.LessStore.getDailyRecord('songless', activeDateKey());
        if (rec && rec.byCat && rec.byCat[cat] && rec.byCat[cat].songId === song.id) {
          const saved = rec.byCat[cat];
          guesses = [...saved.guesses];
          finished = !!saved.completed;
          won = !!saved.won;
        } else {
          guesses = [];
          finished = false;
          won = false;
        }
      } else {
        const pool = getPool(cat);
        const choices = pool.filter((s) => !song || s.id !== song.id);
        song = choices[Math.floor(Math.random() * choices.length)] || pool[0];
        guesses = [];
        finished = false;
        won = false;
      }

      render();
    }

    function getUnlockedDuration() {
      const durs = global.SONGLESS_DATA.durations;
      if (finished) return durs[durs.length - 1];
      return durs[Math.min(guesses.length, durs.length - 1)];
    }

    function persistDaily() {
      if (mode !== 'daily') return;
      const dk = activeDateKey();
      const existing = global.LessStore.getDailyRecord('songless', dk) || { byCat: {} };
      existing.byCat = existing.byCat || {};
      existing.byCat[activeCategory] = {
        songId: song.id,
        guesses,
        completed: finished,
        won
      };
      const anyDone = Object.values(existing.byCat).some((v) => v.completed);
      const anyWon = Object.values(existing.byCat).some((v) => v.won);
      existing.completed = anyDone;
      existing.won = anyWon;
      existing.summary = won ? `${guesses.length}/6` : anyDone ? 'Played' : '';
      global.LessStore.saveDailyRecord('songless', existing, dk);
      if (ctx.onStatusChange) ctx.onStatusChange();
    }

    function submitGuess(choice) {
      if (finished) return;
      global.LessAudio.stop();
      isPlaying = false;

      if (!choice) {
        guesses.push({ type: 'skip', text: 'Skipped' });
      } else {
        const isTitle = choice.title.toLowerCase() === song.title.toLowerCase();
        const isArtist = choice.artist.toLowerCase().includes(song.artist.toLowerCase().split(' ft.')[0]);
        if (isTitle) {
          guesses.push({ type: 'correct', text: `${choice.artist} — ${choice.title}` });
          finished = true;
          won = true;
        } else if (isArtist) {
          guesses.push({ type: 'artist', text: `${choice.artist} — ${choice.title} (Right artist!)` });
        } else {
          guesses.push({ type: 'wrong', text: `${choice.artist} — ${choice.title}` });
        }
      }

      if (!finished && guesses.length >= MAX_TRIES) {
        finished = true;
        won = false;
      }

      if (finished) {
        if (won && global.LessFX) { global.LessFX.play('win'); global.LessFX.confetti(); }
        else if (global.LessFX) global.LessFX.play('bad');
        global.LessStore.updateStats('songless', (s) => {
          s.played = (s.played || 0) + 1;
          if (won) {
            s.won = (s.won || 0) + 1;
            s.streak = (s.streak || 0) + 1;
            s.bestStreak = Math.max(s.bestStreak || 0, s.streak);
          } else {
            s.streak = 0;
          }
        });
      }

      searchQuery = '';
      selectedIndex = -1;
      persistDaily();
      render();
    }

    function togglePlayback() {
      if (isPlaying) {
        global.LessAudio.stop();
        isPlaying = false;
        updatePlayUi(0, 0);
        return;
      }
      const dur = getUnlockedDuration();
      isPlaying = true;
      updatePlayUi(0.01, 0);
      global.LessAudio.playSnippet(
        song,
        dur,
        (ratio, elapsed) => updatePlayUi(ratio, elapsed),
        () => {
          isPlaying = false;
          updatePlayUi(0, 0);
        }
      );
    }

    function updatePlayUi(ratio, elapsed) {
      if (!root) return;
      const fill = root.querySelector('#sl-progress-fill');
      const timeEl = root.querySelector('#sl-elapsed');
      const btn = root.querySelector('#sl-play-btn');
      const eq = root.querySelector('#sl-eq');
      const totalMax = global.SONGLESS_DATA.durations[global.SONGLESS_DATA.durations.length - 1];
      const unlocked = getUnlockedDuration();
      if (fill) {
        fill.style.width = `${Math.min(100, (ratio * unlocked / totalMax) * 100)}%`;
      }
      if (timeEl) {
        timeEl.textContent = `${elapsed.toFixed(1)}s / ${unlocked.toFixed(1)}s`;
      }
      if (btn) {
        btn.innerHTML = isPlaying
          ? '<span class="sl-icon-stop">■</span> Stop'
          : '<span class="sl-icon-play">▶</span> Play Snippet';
      }
      if (eq) {
        eq.classList.toggle('playing', isPlaying);
      }
      const art = root.querySelector('#sl-art-wrap');
      if (art) {
        art.classList.toggle('playing', isPlaying);
      }
    }

    function getFilteredCatalog(q) {
      const term = q.trim().toLowerCase();
      if (!term) return [];
      const seen = new Set();
      return global.SONGLESS_DATA.catalog
        .filter((item) => {
          const key = `${item.artist}::${item.title}`;
          if (seen.has(key)) return false;
          seen.add(key);
          return (
            item.title.toLowerCase().includes(term) ||
            item.artist.toLowerCase().includes(term)
          );
        })
        .slice(0, 6);
    }

    function buildShareText() {
      const icons = guesses.map((g) =>
        g.type === 'correct' ? '🟩' : g.type === 'artist' ? '🟨' : g.type === 'skip' ? '⬜' : '🟥'
      );
      while (icons.length < MAX_TRIES) icons.push('⬛');
      return `Songless (${activeCategory}) ${won ? guesses.length : 'X'}/6\n🔊 ${icons.join('')}`;
    }

    function renderDropdown() {
      const listEl = root.querySelector('#sl-dropdown');
      if (!listEl) return;
      const matches = getFilteredCatalog(searchQuery);
      if (!matches.length) {
        listEl.innerHTML = '';
        listEl.classList.remove('open');
        return;
      }
      listEl.classList.add('open');
      listEl.innerHTML = matches
        .map(
          (m, idx) => `
            <button type="button" class="sl-option ${idx === selectedIndex ? 'selected' : ''}" data-idx="${idx}">
              <strong>${m.title}</strong>
              <span class="muted-text">${m.artist}</span>
            </button>
          `
        )
        .join('');
      listEl.querySelectorAll('.sl-option').forEach((el) => {
        el.addEventListener('mousedown', (e) => {
          e.preventDefault();
          const chosen = matches[Number(el.dataset.idx)];
          if (chosen) submitGuess(chosen);
        });
      });
    }

    function render() {
      if (!root) return;
      const durs = global.SONGLESS_DATA.durations;
      const totalMax = durs[durs.length - 1];
      const unlocked = getUnlockedDuration();
      const unlockedPct = (unlocked / totalMax) * 100;
      const nextStepDur = durs[Math.min(guesses.length + 1, durs.length - 1)];
      const extraSec = Math.max(0, nextStepDur - unlocked).toFixed(1);

      const catPills = global.SONGLESS_DATA.categories
        .map(
          (c) =>
            `<button type="button" class="pill-btn ${c === activeCategory ? 'active' : ''}" data-cat="${c}">${c}</button>`
        )
        .join('');

      let slotsHtml = '';
      for (let i = 0; i < MAX_TRIES; i++) {
        const g = guesses[i];
        if (g) {
          const badge = g.type === 'correct' ? '✓' : g.type === 'artist' ? '~' : g.type === 'skip' ? '→' : '✕';
          slotsHtml += `
            <div class="sl-slot sl-slot-${g.type}">
              <span class="sl-slot-badge">${badge}</span>
              <span class="sl-slot-text">${g.text}</span>
            </div>
          `;
        } else {
          slotsHtml += `
            <div class="sl-slot ${i === guesses.length && !finished ? 'sl-slot-active' : ''}">
              <span class="sl-slot-badge">${i + 1}</span>
              <span class="sl-slot-text muted-text">${i === guesses.length && !finished ? `Listening (${durs[i]}s clip)` : `${durs[i]}s`}</span>
            </div>
          `;
        }
      }

      const markersHtml = durs
        .map((d) => `<div class="sl-marker" style="left:${(d / totalMax) * 100}%"></div>`)
        .join('');

      const endBanner = finished
        ? `
          <div class="result-banner ${won ? 'result-win' : 'result-lose'}">
            <div>
              <strong>${song.title}</strong>
              <span class="muted-text">${song.artist} (${song.year}) · ${won ? `Guessed in ${guesses.length}/6` : 'Better luck next track'}</span>
            </div>
            <div class="result-actions">
              <button type="button" class="btn-secondary btn-sm" id="sl-share-btn">Copy Results</button>
              <button type="button" class="btn-primary btn-sm" id="sl-next-btn">Next Song</button>
            </div>
          </div>
        `
        : '';

      root.innerHTML = `
        <div class="game-shell game-songless">
          <div class="game-toolbar">
            <div class="mode-pills">${catPills}</div>
            <button type="button" class="btn-ghost btn-sm" id="sl-random-btn">Shuffle Track</button>
          </div>

          ${endBanner}

          <div class="sl-slots">${slotsHtml}</div>

          <div class="sl-player surface-card">
            <div class="sl-player-head">
              <div class="sl-art-wrap ${isPlaying ? 'playing' : ''}" id="sl-art-wrap">
                <img src="assets/songless.webp" alt="Vinyl record and equalizer" class="clean-art-img" />
              </div>
              <div class="sl-player-meta">
                <div class="sl-player-top">
                  <div class="sl-eq" id="sl-eq" aria-hidden="true">
                    <span></span><span></span><span></span><span></span><span></span>
                  </div>
                  <span id="sl-elapsed" class="mono-num muted-text">0.0s / ${unlocked.toFixed(1)}s</span>
                </div>
                <span class="sl-tag">${activeCategory} · Synth Clip</span>
              </div>
            </div>

            <div class="sl-timeline">
              <div class="sl-unlocked" style="width:${unlockedPct}%"></div>
              <div class="sl-progress" id="sl-progress-fill" style="width:0%"></div>
              ${markersHtml}
            </div>

            <div class="sl-controls">
              <button type="button" class="btn-primary" id="sl-play-btn">
                <span class="sl-icon-play">▶</span> Play Snippet
              </button>
              ${
                !finished
                  ? `<button type="button" class="btn-secondary" id="sl-skip-btn">${
                      guesses.length === MAX_TRIES - 1 ? 'Give Up' : `Skip (+${extraSec}s)`
                    }</button>`
                  : `<span class="muted-text" style="font-size:0.85rem">Full 12s synth riff unlocked</span>`
              }
            </div>
          </div>

          ${
            !finished
              ? `
                <div class="sl-search-wrap">
                  <input id="sl-search" type="text" class="text-input" autocomplete="off"
                    placeholder="Know it? Search by song title or artist..." value="${searchQuery.replace(/"/g, '&quot;')}" />
                  <div class="sl-dropdown" id="sl-dropdown"></div>
                </div>
              `
              : ''
          }
        </div>
      `;

      root.querySelectorAll('[data-cat]').forEach((btn) => {
        btn.addEventListener('click', () => loadRound(btn.dataset.cat, 'daily'));
      });
      root.querySelector('#sl-random-btn').addEventListener('click', () => loadRound(activeCategory, 'unlimited'));
      root.querySelector('#sl-play-btn').addEventListener('click', togglePlayback);

      const skipBtn = root.querySelector('#sl-skip-btn');
      if (skipBtn) skipBtn.addEventListener('click', () => submitGuess(null));

      const shareBtn = root.querySelector('#sl-share-btn');
      if (shareBtn) shareBtn.addEventListener('click', () => ctx.copyText(buildShareText()));

      const nextBtn = root.querySelector('#sl-next-btn');
      if (nextBtn) nextBtn.addEventListener('click', () => loadRound(activeCategory, 'unlimited'));

      const searchEl = root.querySelector('#sl-search');
      if (searchEl) {
        searchEl.addEventListener('input', (e) => {
          searchQuery = e.target.value;
          selectedIndex = 0;
          renderDropdown();
        });
        searchEl.addEventListener('keydown', (e) => {
          const matches = getFilteredCatalog(searchQuery);
          if (!matches.length) return;
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            selectedIndex = (selectedIndex + 1) % matches.length;
            renderDropdown();
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            selectedIndex = (selectedIndex - 1 + matches.length) % matches.length;
            renderDropdown();
          } else if (e.key === 'Enter') {
            e.preventDefault();
            const chosen = matches[Math.max(0, selectedIndex)];
            if (chosen) submitGuess(chosen);
          }
        });
        searchEl.addEventListener('blur', () => {
          const dd = root && root.querySelector('#sl-dropdown');
          if (dd) dd.classList.remove('open');
        });
        searchEl.addEventListener('focus', () => {
          if (searchQuery.trim()) renderDropdown();
        });
      }
    }

    return {
      mount(container, context) {
        root = container;
        ctx = context;
        loadRound('Top Hits', 'daily');
      },
      unmount() {
        global.LessAudio.stop();
        isPlaying = false;
        root = null;
      }
    };
  }

  global.SonglessGame = createSonglessController;
})(window);
