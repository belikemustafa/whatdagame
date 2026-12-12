/**
 * Songless — Apple Music API preview player + segmented timeline (0.1s -> 15s)
 * matching the sleek .whatdagame design, with automatic Web Audio synth fallback.
 */
(function (global) {
  function createSonglessGame() {
    let root = null;
    let ctx = {};
    let activeCategory = 'Top Hits';
    let mode = 'daily';
    let song = null;
    let guesses = [];
    let finished = false;
    let won = false;
    let isPlaying = false;
    let searchQuery = '';
    let selectedIndex = 0;
    let liveResults = [];
    let liveSearchTimer = null;
    let audioSource = 'apple';
    let artworkUrl = null;

    const DURS = [0.1, 0.5, 2, 4, 8, 15];
    const MAX_DUR = 15;
    const MAX_TRIES = 6;

    function activeDateKey() {
      return ctx.dateKey || global.LessStore.getTodayKey();
    }

    function getPool(cat) {
      const list = global.SONGLESS_DATA.songs.filter((s) => s.categories.includes(cat));
      return list.length ? list : global.SONGLESS_DATA.songs;
    }

    function getUnlockedDuration() {
      if (finished) return MAX_DUR;
      return DURS[Math.min(guesses.length, DURS.length - 1)];
    }

    function stopAudio() {
      isPlaying = false;
      if (global.AppleMusicPlayer) global.AppleMusicPlayer.stop();
      else if (global.LessAudio) global.LessAudio.stop();
    }

    function loadTrack(cat = activeCategory, nextMode = 'daily') {
      stopAudio();
      activeCategory = cat;
      mode = nextMode;
      searchQuery = '';
      selectedIndex = 0;
      liveResults = [];
      artworkUrl = null;

      const pool = getPool(cat);
      if (mode === 'daily') {
        const seed = global.LessStore.hashString(`${activeDateKey()}:${cat}`);
        song = pool[seed % pool.length];
        const rec = global.LessStore.getDailyRecord('songless', activeDateKey());
        const saved = rec && rec.byCategory && rec.byCategory[cat];
        if (saved && saved.songId === song.id) {
          guesses = [...(saved.guesses || [])];
          finished = !!saved.completed;
          won = !!saved.won;
        } else {
          guesses = [];
          finished = false;
          won = false;
        }
      } else {
        const others = pool.filter((s) => !song || s.id !== song.id);
        song = others[Math.floor(Math.random() * others.length)] || pool[0];
        guesses = [];
        finished = false;
        won = false;
      }

      // Pre-warm Apple Music metadata/artwork silently in background
      if (global.AppleMusicPlayer && song) {
        const curSongId = song.id;
        global.AppleMusicPlayer.resolveTrack(song).then((m) => {
          if (m && song && song.id === curSongId) {
            artworkUrl = m.artwork || null;
            audioSource = 'apple';
            if (finished) render();
          }
        }).catch(() => {});
      }
      render();
    }

    function persist() {
      if (mode !== 'daily') return;
      const existing = global.LessStore.getDailyRecord('songless', activeDateKey()) || { byCategory: {} };
      existing.byCategory = existing.byCategory || {};
      existing.byCategory[activeCategory] = { songId: song.id, guesses, completed: finished, won };
      existing.completed = Object.values(existing.byCategory).some((v) => v.completed);
      existing.summary = won ? `${guesses.length}/6` : existing.completed ? 'Played' : '';
      global.LessStore.saveDailyRecord('songless', existing, activeDateKey());
      if (ctx.onStatusChange) ctx.onStatusChange();
    }

    function submitGuess(choice) {
      if (finished) return;
      stopAudio();
      if (!choice) {
        guesses.push({ type: 'skip', text: 'Skipped' });
      } else {
        const tMatch = choice.title.toLowerCase().includes(song.title.toLowerCase()) || song.title.toLowerCase().includes(choice.title.toLowerCase());
        const mainArtist = song.artist.toLowerCase().split(' ft.')[0].split(' &')[0].trim();
        const aMatch = choice.artist.toLowerCase().includes(mainArtist);
        if (tMatch && aMatch) {
          guesses.push({ type: 'correct', text: `${choice.artist} — ${choice.title}` });
          finished = true;
          won = true;
        } else if (aMatch) {
          guesses.push({ type: 'artist', text: `${choice.artist} — ${choice.title}` });
        } else {
          guesses.push({ type: 'wrong', text: `${choice.artist} — ${choice.title}` });
        }
      }

      if (!finished && guesses.length >= MAX_TRIES) {
        finished = true;
        won = false;
      }

      if (finished) {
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

      if (won && global.LessFX) { global.LessFX.play('win'); global.LessFX.confetti(); }
      else if (finished && global.LessFX) global.LessFX.play('bad');
      else if (!choice && global.LessFX) global.LessFX.play('tap');
      else if (global.LessFX) global.LessFX.play('pop');

      persist();
      searchQuery = '';
      liveResults = [];
      render();
    }

    function updatePlayUi(ratio) {
      if (!root) return;
      const fill = root.querySelector('#sl-fill');
      const btn = root.querySelector('#sl-play');
      const viz = root.querySelector('#sl-viz');
      const unlocked = getUnlockedDuration();
      if (fill) fill.style.width = `${Math.min(100, (ratio * unlocked / MAX_DUR) * 100)}%`;
      if (btn) {
        btn.classList.toggle('playing', isPlaying);
        btn.innerHTML = isPlaying ? '■' : '▶';
      }
      if (viz) viz.classList.toggle('active', isPlaying);
    }

    function togglePlay() {
      if (isPlaying) {
        stopAudio();
        updatePlayUi(0);
        return;
      }
      isPlaying = true;
      updatePlayUi(0.02);
      const dur = getUnlockedDuration();
      const onProg = (r) => updatePlayUi(r);
      const onDone = () => { isPlaying = false; updatePlayUi(0); };
      const onSrc = (info) => {
        audioSource = info.source;
        if (info.artwork) artworkUrl = info.artwork;
        const b = root && root.querySelector('#sl-src-badge');
        if (b) b.textContent = audioSource === 'apple' ? ' Apple Music Preview' : '♫ Synth Preview';
      };

      if (global.AppleMusicPlayer) {
        global.AppleMusicPlayer.playSnippet(song, dur, onProg, onDone, onSrc);
      } else if (global.LessAudio) {
        global.LessAudio.playSnippet(song, dur, onProg, onDone);
      }
    }

    function getMatches(term) {
      const t = term.trim().toLowerCase();
      if (!t) return [];
      const seen = new Set();
      const combined = [...global.SONGLESS_DATA.catalog, ...liveResults];
      return combined.filter((x) => {
        const key = `${x.artist.toLowerCase()}::${x.title.toLowerCase()}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return x.title.toLowerCase().includes(t) || x.artist.toLowerCase().includes(t);
      }).slice(0, 7);
    }

    function drawDropdown() {
      const dd = root && root.querySelector('#sl-dd');
      if (!dd) return;
      const m = getMatches(searchQuery);
      if (!m.length) { dd.innerHTML = ''; dd.classList.remove('open'); return; }
      dd.classList.add('open');
      dd.innerHTML = m.map((x, i) => `
        <button type="button" class="sl-option ${i === selectedIndex ? 'selected' : ''}" data-mi="${i}">
          <strong>${x.title}</strong>
          <span class="muted-text">${x.artist}</span>
        </button>
      `).join('');
      dd.querySelectorAll('[data-mi]').forEach((el) => {
        const pick = (e) => {
          e.preventDefault();
          submitGuess(m[Number(el.dataset.mi)]);
        };
        if ('onpointerdown' in window) el.onpointerdown = pick;
        else el.onmousedown = pick;
      });
    }

    function render() {
      if (!root) return;
      const unlocked = getUnlockedDuration();
      const unlockedPct = (unlocked / MAX_DUR) * 100;
      const fmtSec = (s) => (s < 1 ? `${s} seconds` : `${s} second${s === 1 ? '' : 's'}`);

      const catTabs = global.SONGLESS_DATA.categories.map((c) => `
        <button type="button" class="sl-tab ${c === activeCategory ? 'active' : ''}" data-cat="${c}">${c}</button>
      `).join('');

      const slots = Array.from({ length: MAX_TRIES }, (_, i) => {
        const g = guesses[i];
        if (g) {
          const icon = g.type === 'correct' ? '✓' : g.type === 'artist' ? '~' : g.type === 'skip' ? '→' : '✕';
          return `
            <div class="sl-slot-bar sl-slot-${g.type}">
              <span class="sl-slot-dot sl-dot-${g.type}">${icon}</span>
              <span class="sl-slot-label">${g.text}</span>
            </div>
          `;
        }
        return `<div class="sl-slot-bar ${i === guesses.length && !finished ? 'sl-slot-cur' : ''}"></div>`;
      }).join('');

      const segMarks = DURS.slice(0, -1).map((d) => `<div class="sl-seg-mark" style="left:${(d / MAX_DUR) * 100}%"></div>`).join('');
      const bars = '<span></span>'.repeat(6);

      root.innerHTML = `
        <div class="game-shell game-songless-v2">
          <div class="sl-tabs-bar">${catTabs}</div>

          ${finished ? `
            <div class="surface-card sl-reveal-card anim-card-in">
              <div class="sl-cover-wrap">
                <img src="${artworkUrl || 'assets/songless.webp'}" alt="${song.title}" class="clean-art-img" />
              </div>
              <div style="flex:1;min-width:0">
                <div style="font-weight:800;font-size:1.05rem">${song.title}</div>
                <div class="muted-text" style="font-size:0.84rem">${song.artist} (${song.year}) · ${won ? `Solved in ${guesses.length}/6` : 'Full preview unlocked'}</div>
              </div>
              <div class="result-actions">
                <button type="button" class="btn-secondary btn-sm" id="sl-copy">Copy</button>
                <button type="button" class="btn-primary btn-sm" id="sl-next">Next Song</button>
              </div>
            </div>
          ` : ''}

          <div class="sl-slots-stack">${slots}</div>

          <div class="sl-player-v2">
            <div class="sl-pointer-row">
              <div class="sl-pointer" style="left:${Math.min(88, Math.max(12, unlockedPct))}%">
                <span class="mono-num">${fmtSec(unlocked)}</span>
                <span class="sl-pointer-tri">▼</span>
              </div>
            </div>

            <div class="sl-track-bar">
              <div class="sl-track-unlocked" style="width:${unlockedPct}%"></div>
              <div class="sl-track-fill" id="sl-fill" style="width:0%"></div>
              ${segMarks}
            </div>

            <div class="sl-play-center">
              <div class="sl-viz" id="sl-viz">
                <div class="sl-viz-side">${bars}</div>
                <button type="button" class="sl-big-play" id="sl-play" aria-label="Play snippet">▶</button>
                <div class="sl-viz-side">${bars}</div>
              </div>
              <div class="sl-source-meta">
                <span id="sl-src-badge" class="muted-text" style="font-size:0.75rem">${audioSource === 'apple' ? ' Apple Music API' : '♫ Synth Preview'}</span>
                <button type="button" class="btn-ghost btn-sm" id="sl-shuf" style="padding:2px 8px;font-size:0.75rem">Shuffle</button>
              </div>
            </div>
          </div>

          ${!finished ? `
            <div class="sl-bottom-search">
              <div class="sl-search-wrap" style="flex:1">
                <span class="sl-search-ico">🔍</span>
                <input type="text" id="sl-in" class="text-input sl-search-input" autocomplete="off" placeholder="Search a song..." value="${searchQuery.replace(/"/g, '&quot;')}" />
                <div class="sl-dropdown" id="sl-dd"></div>
              </div>
              <button type="button" class="sl-skip-btn" id="sl-skip">${guesses.length === MAX_TRIES - 1 ? 'Give Up' : 'Skip'}</button>
            </div>
          ` : ''}
        </div>
      `;

      root.querySelectorAll('[data-cat]').forEach((b) => (b.onclick = () => { if (global.LessFX) global.LessFX.play('tap'); loadTrack(b.dataset.cat, 'daily'); }));
      root.querySelector('#sl-play').onclick = togglePlay;
      root.querySelector('#sl-shuf').onclick = () => loadTrack(activeCategory, 'unlimited');
      const sk = root.querySelector('#sl-skip');
      if (sk) sk.onclick = () => submitGuess(null);
      const cp = root.querySelector('#sl-copy');
      if (cp) cp.onclick = () => {
        const ic = guesses.map((g) => (g.type === 'correct' ? '🟩' : g.type === 'artist' ? '🟨' : g.type === 'skip' ? '⬜' : '🟥')).join('');
        if (ctx.copyText) ctx.copyText(`.whatdagame Songless (${activeCategory}) ${won ? guesses.length : 'X'}/6\n🔊 ${ic}`);
      };
      const nx = root.querySelector('#sl-next');
      if (nx) nx.onclick = () => loadTrack(activeCategory, 'unlimited');

      const inp = root.querySelector('#sl-in');
      if (inp) {
        inp.oninput = (e) => {
          searchQuery = e.target.value;
          selectedIndex = 0;
          drawDropdown();
          if (liveSearchTimer) clearTimeout(liveSearchTimer);
          if (searchQuery.trim().length >= 3 && global.AppleMusicPlayer) {
            liveSearchTimer = setTimeout(() => {
              const q = searchQuery;
              global.AppleMusicPlayer.queryAppleMusic(q).then((items) => {
                if (searchQuery === q && items.length) {
                  liveResults = items;
                  drawDropdown();
                }
              }).catch(() => {});
            }, 260);
          }
        };
        inp.onblur = () => {
          setTimeout(() => {
            const d = root && root.querySelector('#sl-dd');
            if (d) d.classList.remove('open');
          }, 150);
        };
        inp.onfocus = () => { if (searchQuery.trim()) drawDropdown(); };
        inp.onkeydown = (e) => {
          const m = getMatches(searchQuery);
          if (!m.length) return;
          if (e.key === 'ArrowDown') { e.preventDefault(); selectedIndex = (selectedIndex + 1) % m.length; drawDropdown(); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); selectedIndex = (selectedIndex - 1 + m.length) % m.length; drawDropdown(); }
          else if (e.key === 'Enter') { e.preventDefault(); submitGuess(m[Math.max(0, selectedIndex)]); }
        };
      }
    }

    return {
      mount(el, c) {
        root = el;
        ctx = c || {};
        loadTrack('Top Hits', 'daily');
      },
      unmount() {
        stopAudio();
        if (liveSearchTimer) clearTimeout(liveSearchTimer);
        root = null;
      }
    };
  }

  global.SonglessGame = createSonglessGame;
})(window);
