/**
 * Lessgames App Shell — Routing, Hub view, Stats/Archive modal, Help modal, Toast, and Theme switcher.
 */
(function (global) {
  const GAMES = [
    {
      id: 'wordless',
      storeKey: 'wordless',
      name: 'Wordless',
      tagline: 'Guess the hidden 5-letter word in six tries.',
      tag: 'Word',
      accent: 'accent-green',
      factory: () => global.WordlessGame(),
      help: [
        'Guess the secret <strong>5-letter word</strong> in 6 tries.',
        '<strong>Green</strong> means the letter is in the right spot. <strong>Gold</strong> means it’s in the word, in a different spot. <strong>Gray</strong> means it’s not in the word.',
        'Try <strong>Hard Mode</strong> to require reusing revealed clues, or create a <strong>Custom</strong> word to challenge a friend.'
      ],
      icon: `<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <rect x="4" y="6" width="10" height="10" rx="2.5" fill="var(--tile-correct)"/>
        <rect x="15" y="6" width="10" height="10" rx="2.5" fill="var(--tile-present)"/>
        <rect x="26" y="6" width="10" height="10" rx="2.5" fill="var(--tile-absent)"/>
        <rect x="4" y="18" width="10" height="10" rx="2.5" fill="var(--tile-correct)"/>
        <rect x="15" y="18" width="10" height="10" rx="2.5" fill="var(--tile-correct)"/>
        <rect x="26" y="18" width="10" height="10" rx="2.5" fill="var(--tile-correct)"/>
      </svg>`
    },
    {
      id: 'songless',
      storeKey: 'songless',
      name: 'Songless',
      tagline: 'Hear a tiny synth snippet and name the track.',
      tag: 'Music',
      accent: 'accent-coral',
      factory: () => global.SonglessGame(),
      help: [
        'Press <strong>Play Snippet</strong> to hear a short synthesized clip of an iconic song (starting at 0.5s).',
        'Search by title or artist to guess, or press <strong>Skip</strong> to unlock a longer clip (up to 12 seconds).',
        'Switch between <strong>Top Hits, Pop, Rock, Hip Hop, and EDM</strong> anytime.'
      ],
      icon: `<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <rect x="6" y="16" width="4" height="12" rx="2" fill="currentColor" opacity="0.45"/>
        <rect x="13" y="10" width="4" height="22" rx="2" fill="var(--accent-coral)"/>
        <rect x="20" y="6" width="4" height="28" rx="2" fill="var(--accent-coral)"/>
        <rect x="27" y="13" width="4" height="17" rx="2" fill="currentColor" opacity="0.7"/>
        <rect x="34" y="18" width="4" height="8" rx="2" fill="currentColor" opacity="0.35"/>
      </svg>`
    },
    {
      id: 'spelling-bee',
      storeKey: 'spellingBee',
      name: 'Spelling Bee',
      tagline: 'Build words from seven honeycomb letters.',
      tag: 'Words',
      accent: 'accent-gold',
      factory: () => global.SpellingBeeGame(),
      help: [
        'Form words of <strong>4 or more letters</strong> using only the 7 letters in the hive.',
        'Every word must include the <strong>highlighted center letter</strong>. Letters can be reused.',
        '4-letter words earn 1 point; longer words earn 1 point per letter. Use all 7 letters for a <strong>+7 Pangram bonus</strong>!'
      ],
      icon: `<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <polygon points="20,13 26,16.5 26,23.5 20,27 14,23.5 14,16.5" fill="var(--tile-present)"/>
        <polygon points="20,4 25,7 25,12 20,14.5 15,12 15,7" fill="currentColor" opacity="0.18"/>
        <polygon points="20,25.5 25,28 25,33 20,36 15,33 15,28" fill="currentColor" opacity="0.18"/>
        <polygon points="10.5,10 15.5,12.8 15.5,18.2 10.5,21 5.5,18.2 5.5,12.8" fill="currentColor" opacity="0.18"/>
        <polygon points="29.5,10 34.5,12.8 34.5,18.2 29.5,21 24.5,18.2 24.5,12.8" fill="currentColor" opacity="0.18"/>
      </svg>`
    },
    {
      id: 'more-less',
      storeKey: 'moreLess',
      name: 'More/less',
      tagline: 'Guess which option ranks higher across trivia.',
      tag: 'Trivia',
      accent: 'accent-blue',
      factory: () => global.MoreLessGame(),
      help: [
        'Compare two items and guess whether the right card has <strong>More ▲</strong> or <strong>Less ▼</strong> than the left card.',
        'Play across <strong>Google Searches</strong>, <strong>Spotify Streams</strong>, and <strong>Movie Ratings</strong>.',
        'Tackle the <strong>Daily 10</strong> challenge or see how far you can push your streak in <strong>Endless</strong> mode.'
      ],
      icon: `<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <path d="M13 24L20 13L27 24H13Z" fill="var(--tile-correct)"/>
        <path d="M13 27H27L20 35L13 27Z" fill="var(--accent-coral)" opacity="0.85"/>
      </svg>`
    },
    {
      id: 'clueless',
      storeKey: 'clueless',
      name: 'Clueless',
      tagline: 'Hunt down the #1 secret word by semantic closeness.',
      tag: 'Logic',
      accent: 'accent-teal',
      factory: () => global.CluelessGame(),
      help: [
        'Type any English word. The number shows how close it is in meaning to today’s secret word (<strong>#1</strong>).',
        'Guesses sort automatically from <strong>closest (green)</strong> to <strong>farthest (gray)</strong>.',
        'Stuck? Use <strong>Hint</strong> to reveal a word closer to #1.'
      ],
      icon: `<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <rect x="6" y="8" width="28" height="6" rx="3" fill="var(--tile-correct)"/>
        <rect x="6" y="17" width="20" height="6" rx="3" fill="var(--tile-present)"/>
        <rect x="6" y="26" width="11" height="6" rx="3" fill="var(--tile-absent)"/>
      </svg>`
    },
    {
      id: 'guessless',
      storeKey: 'guessless',
      name: 'Guessless',
      tagline: 'Five daily estimation questions. Closer scores higher.',
      tag: 'Numbers',
      accent: 'accent-ink',
      factory: () => global.GuesslessGame(),
      help: [
        'Answer <strong>5 estimation questions</strong> across Tech, Science, Space, Geography, History, and Culture.',
        'You can type shorthand numbers like <strong>24k</strong>, <strong>1.3m</strong>, or <strong>2.5b</strong>.',
        'Each question scores up to <strong>20.0 points</strong> based on how close your estimate is — aim for <strong>100.0</strong>!'
      ],
      icon: `<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <line x1="6" y1="22" x2="34" y2="22" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity="0.3"/>
        <circle cx="20" cy="22" r="5" fill="var(--tile-correct)"/>
        <circle cx="28" cy="22" r="3.5" fill="var(--tile-present)"/>
      </svg>`
    }
  ];

  let activeGameId = null;
  let activeDateKey = null;
  let activeView = 'hub'; // 'hub' | 'game' | 'archive'
  let activeController = null;
  let archiveGameId = 'wordless';
  let archiveMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  let toastTimer = null;

  const mainEl = document.getElementById('app-main');
  const navEl = document.getElementById('top-game-nav');
  const progressBadgeEl = document.getElementById('daily-progress-pill');
  const archiveBtn = document.getElementById('btn-archive');
  const syncBtn = document.getElementById('btn-sync');
  const sfxBtn = document.getElementById('btn-sfx');
  const mobileDock = document.getElementById('mobile-dock');
  const toastEl = document.getElementById('toast');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalBody = document.getElementById('modal-body');
  const modalTitle = document.getElementById('modal-title');
  const helpBtn = document.getElementById('btn-help');
  const statsBtn = document.getElementById('btn-stats');
  const themeBtn = document.getElementById('btn-theme');
  const brandLink = document.getElementById('brand-home');

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast('Results copied to clipboard!'),
        () => fallbackCopy(text)
      );
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Results copied to clipboard!');
    } catch (_) {
      showToast('Unable to copy automatically');
    }
    ta.remove();
  }

  function updateDailyBadge() {
    const done = global.LessStore.getTodayCompletionCount();
    if (progressBadgeEl) {
      progressBadgeEl.textContent = `${done}/6 today`;
      progressBadgeEl.classList.toggle('all-done', done === 6);
    }
    if (archiveBtn) {
      archiveBtn.classList.toggle('active', activeView === 'archive');
    }
    if (mobileDock) {
      mobileDock.querySelectorAll('[data-dock]').forEach((b) => {
        const d = b.dataset.dock;
        b.classList.toggle('active', (d === 'hub' && activeView === 'hub') || (d === 'archive' && activeView === 'archive'));
      });
    }
    renderTopNav();
  }

  async function triggerLiveSync() {
    if (syncBtn) syncBtn.classList.add('spinning');
    if (global.LessFX) global.LessFX.play('pop');
    const res = global.LessLive ? await global.LessLive.syncLive() : { ok: false, meta: { updatedAt: 'Dec 2, 2026' } };
    if (syncBtn) syncBtn.classList.remove('spinning');
    if (res.ok) {
      showToast(`Live synced (${res.meta.source})`);
      if (activeView === 'game' && activeGameId) navigateTo(activeGameId, activeDateKey);
      else if (activeView === 'hub') renderHub();
    } else {
      showToast('Using Google-verified Dec 2026 pack (run node server.js for continuous live API sync)');
    }
  }

  function renderTopNav() {
    if (!navEl) return;
    navEl.innerHTML = GAMES.map((g) => {
      const rec = global.LessStore.getDailyRecord(g.storeKey);
      const done = rec && rec.completed;
      return `
        <button type="button" class="nav-pill ${activeView === 'game' && activeGameId === g.id ? 'active' : ''}" data-nav="${g.id}">
          <span>${g.name}</span>
          ${done ? '<span class="nav-check" aria-label="Completed">✓</span>' : ''}
        </button>
      `;
    }).join('');

    navEl.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => navigateTo(btn.dataset.nav));
    });
  }

  function renderHub() {
    if (activeController) {
      activeController.unmount();
      activeController = null;
    }
    activeView = 'hub';
    activeGameId = null;
    activeDateKey = null;
    updateDailyBadge();
    if (helpBtn) helpBtn.style.display = 'none';

    const todayKey = global.LessStore.getTodayKey();
    const dateStr = global.LessStore.formatDisplayDate(todayKey);
    const doneCount = global.LessStore.getTodayCompletionCount();
    const liveMeta = global.LessLive ? global.LessLive.getMeta() : { updatedAt: 'Dec 2, 2026' };
    const ringCirc = 2 * Math.PI * 22;
    const ringOffset = ringCirc * (1 - doneCount / 6);

    const cardsHtml = GAMES.map((g, idx) => {
      const rec = global.LessStore.getDailyRecord(g.storeKey);
      const isDone = rec && rec.completed;
      const inProgress = rec && !isDone;
      const statusText = isDone
        ? `Solved${rec.summary ? ` · ${rec.summary}` : ''}`
        : inProgress
        ? 'In progress'
        : 'Play today';
      const statusCls = isDone ? 'status-done' : inProgress ? 'status-prog' : 'status-open';

      return `
        <article class="hub-card surface-card anim-card-in" style="animation-delay:${idx * 55}ms" data-open="${g.id}" tabindex="0" role="button" aria-label="Play ${g.name}">
          <div class="hub-card-media">
            <img src="assets/${g.id}.webp" alt="${g.name} minimal illustration" class="clean-art-img" loading="lazy" />
            <span class="hub-tag">${g.tag}</span>
          </div>
          <h2 class="hub-card-title">${g.name}</h2>
          <p class="hub-card-desc muted-text">${g.tagline}</p>
          <div class="hub-card-foot">
            <span class="hub-status ${statusCls}">${isDone ? '✓ ' : ''}${statusText}</span>
            <span class="hub-arrow" aria-hidden="true">→</span>
          </div>
        </article>
      `;
    }).join('');

    mainEl.innerHTML = `
      <section class="hub-view">
        <header class="hub-hero">
          <div class="hero-doodles" aria-hidden="true">
            <svg class="doodle doodle-1" viewBox="0 0 36 36"><rect x="4" y="4" width="28" height="28" rx="7" fill="var(--tile-correct)" opacity="0.22"/></svg>
            <svg class="doodle doodle-2" viewBox="0 0 36 36"><polygon points="18,3 31,10.5 31,25.5 18,33 5,25.5 5,10.5" fill="var(--tile-present)" opacity="0.24"/></svg>
            <svg class="doodle doodle-3" viewBox="0 0 36 36"><circle cx="18" cy="18" r="13" fill="var(--accent-coral)" opacity="0.18"/></svg>
          </div>

          <div class="hub-ring-row">
            <svg class="progress-ring" viewBox="0 0 56 56" aria-hidden="true">
              <circle cx="28" cy="28" r="22" fill="none" stroke="var(--border)" stroke-width="4.5"/>
              <circle cx="28" cy="28" r="22" fill="none" stroke="var(--tile-correct)" stroke-width="4.5" stroke-linecap="round"
                stroke-dasharray="${ringCirc.toFixed(1)}" stroke-dashoffset="${ringOffset.toFixed(1)}" transform="rotate(-90 28 28)"/>
              <text x="28" y="32" text-anchor="middle" font-size="12" font-weight="800" fill="var(--ink)">${doneCount}/6</text>
            </svg>
            <div class="hub-ring-meta">
              <div class="hub-date mono-num">${dateStr} · Daily Ritual</div>
              <div class="live-meta-note"><span class="live-dot"></span> Google-verified trivia · ${liveMeta.updatedAt}</div>
            </div>
          </div>

          <h1>Six daily puzzles.<br/>Playfully minimal.</h1>
          <p class="hub-sub muted-text">
            Wordless, Songless, Spelling Bee, More/less, Clueless, and Guessless — crafted for quick joy on phone or desktop.
          </p>
        </header>
        <div class="hub-grid">${cardsHtml}</div>
      </section>
    `;

    mainEl.querySelectorAll('[data-open]').forEach((card) => {
      const open = () => {
        if (global.LessFX) global.LessFX.play('pop');
        navigateTo(card.dataset.open);
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function renderArchive() {
    if (activeController) {
      activeController.unmount();
      activeController = null;
    }
    activeView = 'archive';
    activeGameId = null;
    activeDateKey = null;
    updateDailyBadge();
    if (helpBtn) helpBtn.style.display = 'none';
    try { history.replaceState(null, '', '#archive'); } catch (_) {}

    const def = GAMES.find((g) => g.id === archiveGameId) || GAMES[0];
    const st = global.LessStore.getState();
    const todayKey = global.LessStore.getTodayKey();
    const year = archiveMonth.getFullYear();
    const month = archiveMonth.getMonth();
    const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDow = new Date(year, month, 1).getDay();

    // Calculate stats for selected game across all recorded days
    let totalPlayed = 0;
    let totalCompleted = 0;
    for (const dayObj of Object.values(st.daily || {})) {
      const r = dayObj[def.storeKey];
      if (r) {
        totalPlayed++;
        if (r.completed) totalCompleted++;
      }
    }
    const winRate = totalPlayed ? `${Math.round((totalCompleted / totalPlayed) * 100)}%` : '—';

    let monthDone = 0;
    let gridCells = '';
    for (let b = 0; b < firstDow; b++) gridCells += '<div class="arc-blank"></div>';
    for (let d = 1; d <= daysInMonth; d++) {
      const dk = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isFuture = dk > todayKey;
      const isToday = dk === todayKey;
      const rec = global.LessStore.getDailyRecord(def.storeKey, dk);
      const isDone = rec && rec.completed;
      const isProg = rec && !isDone;
      if (isDone) monthDone++;
      const cls = [
        'arc-day',
        isToday ? 'arc-today' : '',
        isDone ? 'arc-done' : isProg ? 'arc-prog' : ''
      ].filter(Boolean).join(' ');
      const sub = isDone ? '✓' : isProg ? '•' : '';
      gridCells += `<button type="button" class="${cls}" data-arc-date="${dk}" ${isFuture ? 'disabled' : ''}><span>${d}</span>${sub ? `<span class="arc-day-sub">${sub}</span>` : ''}</button>`;
    }

    const nowMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const canGoNext = archiveMonth < nowMonth;

    mainEl.innerHTML = `
      <section class="stage-view">
        <div class="stage-header">
          <button type="button" class="btn-ghost btn-sm" id="arc-back">← All Games</button>
          <div class="stage-title-group">
            <h1>Archive</h1>
            <span class="muted-text stage-tagline">Play any past daily puzzle from the calendar.</span>
          </div>
        </div>

        <div class="arc-shell">
          <div class="mode-pills">
            ${GAMES.map((g) => `<button type="button" class="pill-btn ${g.id === def.id ? 'active' : ''}" data-arc-game="${g.id}">${g.name}</button>`).join('')}
          </div>

          <div class="arc-stats">
            <div class="surface-card arc-stat">
              <div class="arc-stat-val mono-num">${totalPlayed}</div>
              <div class="muted-text" style="font-size:0.82rem">Days Played</div>
            </div>
            <div class="surface-card arc-stat">
              <div class="arc-stat-val mono-num">${winRate}</div>
              <div class="muted-text" style="font-size:0.82rem">Completion Rate</div>
            </div>
            <div class="surface-card arc-stat">
              <div class="arc-stat-val mono-num">${monthDone}/${daysInMonth}</div>
              <div class="muted-text" style="font-size:0.82rem">Month Complete</div>
            </div>
          </div>

          <div class="surface-card arc-cal-card">
            <div class="arc-cal-head">
              <button type="button" class="btn-secondary btn-sm" id="arc-prev">← Prev</button>
              <div class="arc-cal-month">${monthNames[month]} ${year}</div>
              <button type="button" class="btn-secondary btn-sm" id="arc-next" ${canGoNext ? '' : 'disabled'}>Next →</button>
            </div>
            <div class="arc-weekdays">
              <span>SUN</span><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span>
            </div>
            <div class="arc-grid">${gridCells}</div>
          </div>
        </div>
      </section>
    `;

    mainEl.querySelector('#arc-back').addEventListener('click', () => navigateTo(null));
    mainEl.querySelectorAll('[data-arc-game]').forEach((btn) => {
      btn.addEventListener('click', () => {
        archiveGameId = btn.dataset.arcGame;
        renderArchive();
      });
    });
    mainEl.querySelector('#arc-prev').addEventListener('click', () => {
      archiveMonth = new Date(year, month - 1, 1);
      renderArchive();
    });
    mainEl.querySelector('#arc-next').addEventListener('click', () => {
      if (!canGoNext) return;
      archiveMonth = new Date(year, month + 1, 1);
      renderArchive();
    });
    mainEl.querySelectorAll('[data-arc-date]').forEach((btn) => {
      btn.addEventListener('click', () => navigateTo(def.id, btn.dataset.arcDate));
    });
  }

  function navigateTo(gameId, dateKey = null) {
    if (!gameId) {
      if (window.location.hash) {
        try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (_) {}
      }
      renderHub();
      return;
    }

    if (gameId === 'archive') {
      renderArchive();
      return;
    }

    const def = GAMES.find((g) => g.id === gameId);
    if (!def) {
      renderHub();
      return;
    }

    if (activeController) {
      activeController.unmount();
      activeController = null;
    }

    activeView = 'game';
    activeGameId = def.id;
    activeDateKey = dateKey || global.LessStore.getTodayKey();
    const isPastDate = activeDateKey !== global.LessStore.getTodayKey();
    updateDailyBadge();
    if (helpBtn) helpBtn.style.display = 'inline-flex';
    try { history.replaceState(null, '', '#' + def.id); } catch (_) {}

    mainEl.innerHTML = `
      <section class="stage-view">
        <div class="stage-header">
          <button type="button" class="btn-ghost btn-sm" id="stage-back">${isPastDate ? '← Archive' : '← All Games'}</button>
          <div class="stage-thumb"><img src="assets/${def.id}.webp" alt="${def.name}" class="clean-art-img" /></div>
          <div class="stage-title-group">
            <h1>${def.name}</h1>
            <span class="muted-text stage-tagline">${isPastDate ? `Archive Puzzle · ${global.LessStore.formatDisplayDate(activeDateKey)}` : def.tagline}</span>
          </div>
        </div>
        <div id="game-mount"></div>
      </section>
    `;

    mainEl.querySelector('#stage-back').addEventListener('click', () => {
      if (isPastDate) renderArchive();
      else navigateTo(null);
    });

    const mountEl = mainEl.querySelector('#game-mount');
    activeController = def.factory();
    activeController.mount(mountEl, {
      dateKey: activeDateKey,
      showToast,
      copyText,
      onStatusChange: updateDailyBadge
    });
  }

  function openModal(title, html) {
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modalBackdrop.classList.add('open');
  }

  function closeModal() {
    modalBackdrop.classList.remove('open');
  }

  function openHelpModal() {
    const def = GAMES.find((g) => g.id === activeGameId);
    if (!def) return;
    openModal(
      `How to Play ${def.name}`,
      `<ul class="help-list">${def.help.map((line) => `<li>${line}</li>`).join('')}</ul>`
    );
  }

  function openStatsModal() {
    const st = global.LessStore.getState();
    const s = st.stats;
    const todayDone = global.LessStore.getTodayCompletionCount();

    const rows = [
      { name: 'Wordless', val: `${s.wordless.won || 0}/${s.wordless.played || 0} won · Streak ${s.wordless.streak || 0}` },
      { name: 'Songless', val: `${s.songless.won || 0}/${s.songless.played || 0} won · Best ${s.songless.bestStreak || 0}` },
      { name: 'Spelling Bee', val: `Best ${s.spellingBee.bestScore || 0} pts · ${s.spellingBee.pangrams || 0} pangrams` },
      { name: 'More/less', val: `Daily Best ${s.moreLess.dailyBest || 0}/10 · Endless ${s.moreLess.bestStreak || 0}` },
      { name: 'Clueless', val: `${s.clueless.won || 0} solved${s.clueless.bestGuesses ? ` · Best ${s.clueless.bestGuesses} guesses` : ''}` },
      { name: 'Guessless', val: `Best ${(s.guessless.bestScore || 0).toFixed(1)} / 100.0` }
    ];

    openModal(
      'Stats & Daily Progress',
      `
        <div class="stats-banner">
          <div class="mono-num" style="font-size:1.75rem;font-weight:700">${todayDone} / 6</div>
          <div class="muted-text">Daily puzzles completed on ${global.LessStore.formatDisplayDate(global.LessStore.getTodayKey())}</div>
        </div>
        <div class="stats-table">
          ${rows.map((r) => `<div class="stats-row"><strong>${r.name}</strong><span class="mono-num muted-text">${r.val}</span></div>`).join('')}
        </div>
      `
    );
  }

  const ANTIGRAVITY_THEMES = [
    { id: 'auto', group: 'System', name: 'Auto', desc: 'Follows system appearance', swatches: ['#f8f6f1', '#111215', '#2b8a56', '#7aa2f7'] },
    { id: 'light', group: 'Light', name: 'Light', desc: 'Clean bright paper', swatches: ['#f8f6f1', '#ffffff', '#181816', '#2b8a56'] },
    { id: 'solarized-light', group: 'Light', name: 'Solarized Light', desc: 'Warm low-glare cream', swatches: ['#fdf6e3', '#eee8d5', '#268bd2', '#859900'] },
    { id: 'colorblind-light', group: 'Light', name: 'Colorblind-Friendly Light', desc: 'High-contrast Okabe–Ito', swatches: ['#ffffff', '#eef2f6', '#0072b2', '#e69f00'] },
    { id: 'dark', group: 'Dark', name: 'Dark', desc: 'Neutral obsidian dark', swatches: ['#111215', '#1a1c21', '#f3f4f6', '#34a868'] },
    { id: 'solarized-dark', group: 'Dark', name: 'Solarized Dark', desc: 'Deep oceanic teal', swatches: ['#002b36', '#073642', '#2aa198', '#859900'] },
    { id: 'tokyo-night', group: 'Dark', name: 'Tokyo Night', desc: 'Midnight indigo & neon', swatches: ['#1a1b26', '#24283b', '#7aa2f7', '#9ece6a'] },
    { id: 'colorblind-dark', group: 'Dark', name: 'Colorblind-Friendly Dark', desc: 'Accessible dark contrast', swatches: ['#0f131a', '#181e29', '#56b4e9', '#e69f00'] }
  ];

  let selectedTheme = 'auto';

  function resolveThemeAttr(themeId) {
    if (themeId === 'auto') {
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      return prefersDark ? 'dark' : 'light';
    }
    return themeId;
  }

  function applyTheme(themeId) {
    selectedTheme = ANTIGRAVITY_THEMES.some((t) => t.id === themeId) ? themeId : 'auto';
    const resolved = resolveThemeAttr(selectedTheme);
    document.documentElement.setAttribute('data-theme', resolved);
    if (themeBtn) {
      const def = ANTIGRAVITY_THEMES.find((t) => t.id === selectedTheme);
      themeBtn.textContent = '◐';
      themeBtn.title = `Theme: ${def ? def.name : 'Auto'} (Antigravity Settings)`;
    }
  }

  function openThemeModal() {
    const groups = ['System', 'Light', 'Dark'];
    const html = groups
      .map((grp) => {
        const items = ANTIGRAVITY_THEMES.filter((t) => t.group === grp);
        return `
          <div class="theme-group-label">${grp}</div>
          <div class="theme-picker-grid">
            ${items
              .map(
                (t) => `
                <button type="button" class="theme-option ${t.id === selectedTheme ? 'active' : ''}" data-pick-theme="${t.id}">
                  <div>
                    <div class="theme-option-name">${t.name}${t.id === selectedTheme ? ' ✓' : ''}</div>
                    <div class="theme-option-desc">${t.desc}</div>
                  </div>
                  <span class="theme-swatches" aria-hidden="true">
                    ${t.swatches.map((c) => `<span class="theme-swatch" style="background:${c}"></span>`).join('')}
                  </span>
                </button>
              `
              )
              .join('')}
          </div>
        `;
      })
      .join('');

    openModal('Appearance · Antigravity Themes', html);
    modalBody.querySelectorAll('[data-pick-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.pickTheme;
        if (global.LessFX) global.LessFX.play('pop');
        global.LessStore.setTheme(next);
        applyTheme(next);
        const def = ANTIGRAVITY_THEMES.find((t) => t.id === next);
        showToast(`Theme: ${def ? def.name : next}`);
        openThemeModal();
      });
    });
  }

  function initTheme() {
    const saved = global.LessStore.getTheme();
    applyTheme(saved || 'auto');
    if (window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const onChange = () => { if (selectedTheme === 'auto') applyTheme('auto'); };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
    }
  }

  // Wire chrome buttons
  if (brandLink) {
    brandLink.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo(null);
    });
  }
  if (archiveBtn) archiveBtn.addEventListener('click', renderArchive);
  if (syncBtn) syncBtn.addEventListener('click', triggerLiveSync);
  if (sfxBtn && global.LessFX) {
    sfxBtn.textContent = global.LessFX.isSoundOn() ? '🔊' : '🔇';
    sfxBtn.addEventListener('click', () => {
      const on = global.LessFX.toggleSound();
      sfxBtn.textContent = on ? '🔊' : '🔇';
      showToast(on ? 'Sound effects on' : 'Sound effects muted');
    });
  }
  if (mobileDock) {
    mobileDock.querySelectorAll('[data-dock]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = btn.dataset.dock;
        if (d === 'hub') navigateTo(null);
        else if (d === 'archive') renderArchive();
        else if (d === 'sync') triggerLiveSync();
        else if (d === 'stats') openStatsModal();
      });
    });
  }
  if (helpBtn) helpBtn.addEventListener('click', openHelpModal);
  if (statsBtn) statsBtn.addEventListener('click', openStatsModal);
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      if (global.LessFX) global.LessFX.play('tap');
      openThemeModal();
    });
  }
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop || e.target.id === 'modal-close') closeModal();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // Boot
  initTheme();
  updateDailyBadge();
  const initialHash = window.location.hash.replace(/^#/, '');
  if (initialHash === 'archive') {
    renderArchive();
  } else if (initialHash && GAMES.some((g) => g.id === initialHash)) {
    navigateTo(initialHash);
  } else {
    renderHub();
  }
})(window);
