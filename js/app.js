/**
 * .whatdagame App Shell — Collapsible sidebar + live activity streak countdown,
 * 9 daily games, rich visual How-to-Play modals, Archive Calendar, and all 8 Antigravity Settings themes.
 */
(function (global) {
  const GAMES = [
    {
      id: 'wordless', storeKey: 'wordless', name: 'Wordless', tag: 'Word',
      tagline: 'Guess the hidden 3–7 letter word in six tries.',
      factory: () => global.WordlessGame(),
      howHtml: `
        <p class="htp-sub">Type a word. Tiles reveal how close you are.</p>
        <div class="htp-card">
          <div class="htp-tiles">
            <span class="htp-t htp-g">W</span><span class="htp-t htp-x">E</span><span class="htp-t htp-y">A</span><span class="htp-t htp-x">R</span><span class="htp-t htp-x">Y</span>
          </div>
          <div class="htp-legend">
            <div><span class="htp-mini htp-g">W</span> Correct letter, correct spot</div>
            <div><span class="htp-mini htp-y">A</span> Correct letter, wrong spot</div>
            <div><span class="htp-mini htp-x">R</span> Not in the word</div>
          </div>
        </div>`
    },
    {
      id: 'songless', storeKey: 'songless', name: 'Songless', tag: 'Music',
      tagline: 'Hear a tiny Apple Music clip and name the track.',
      factory: () => global.SonglessGame(),
      howHtml: `
        <p class="htp-sub">Listen to a snippet. Wrong answers or Skip unlock more.</p>
        <div class="htp-card">
          <div class="htp-segs"><span style="width:10%;background:var(--tile-correct)"></span><span style="width:15%;background:var(--ink-muted)"></span><span style="width:20%"></span><span style="width:25%"></span><span style="width:30%"></span></div>
          <div class="htp-legend">
            <div><span class="htp-dot-g">▶</span> Play the current Apple Music snippet</div>
            <div><span class="htp-pill-demo">Skip</span> Unlock a longer clip (0.1s → 15s)</div>
            <div><span class="htp-mini htp-r"></span> Wrong artist &amp; song</div>
            <div><span class="htp-mini htp-y"></span> Right artist, wrong song</div>
            <div><span class="htp-mini htp-g"></span> Got it!</div>
          </div>
        </div>`
    },
    {
      id: 'spelling-bee', storeKey: 'spellingBee', name: 'Spelling Bee', tag: 'Audio',
      tagline: 'Listen to the word and spell it across 5 rounds (or Honeycomb).',
      factory: () => global.SpellingBeeGame(),
      howHtml: `
        <p class="htp-sub">Listen to the word. Spell it correctly across 5 rounds.</p>
        <div class="htp-card">
          <div class="htp-tiles">
            <span class="htp-t htp-g">A</span><span class="htp-t htp-g">P</span><span class="htp-t htp-g">P</span><span class="htp-t htp-x">L</span><span class="htp-t htp-empty"></span>
          </div>
          <div class="htp-legend">
            <div><span class="htp-dot-g">🔊</span> Click to listen</div>
            <div><span class="htp-pill-demo">Definition</span> Show the meaning</div>
            <div><span class="htp-pill-demo">Sentence</span> Use it in a sentence</div>
          </div>
        </div>`
    },
    {
      id: 'more-less', storeKey: 'moreLess', name: 'More/less', tag: 'Trivia',
      tagline: 'Tap which card ranks higher across 5 live categories.',
      factory: () => global.MoreLessGame(),
      howHtml: `
        <p class="htp-sub">Click which side has more across 5 categories.</p>
        <div class="htp-card">
          <div class="htp-duel-mini">
            <div class="htp-duel-box">🔍<br/><span>Twitter</span></div>
            <span class="muted-text">or</span>
            <div class="htp-duel-box">▶<br/><span>YouTube</span></div>
          </div>
          <div class="htp-legend" style="flex-direction:row;justify-content:center;gap:18px;margin-top:12px">
            <div><span class="htp-mini htp-g">✓</span> Correct</div>
            <div><span class="htp-mini htp-r">✕</span> Wrong</div>
          </div>
        </div>`
    },
    {
      id: 'clueless', storeKey: 'clueless', name: 'Clueless', tag: 'Logic',
      tagline: 'Track down the #1 secret word by semantic closeness.',
      factory: () => global.CluelessGame(),
      howHtml: `
        <p class="htp-sub">Type a word. The number shows how close it is to #1.</p>
        <div class="htp-card" style="display:flex;flex-direction:column;gap:6px">
          <div class="cl-vivid-row"><div class="cl-vivid-fill cl-bar-win" style="width:100%"></div><div class="cl-vivid-inner"><span>Apple</span><span>🏆</span></div></div>
          <div class="cl-vivid-row"><div class="cl-vivid-fill cl-bar-green" style="width:88%"></div><div class="cl-vivid-inner"><span>Red</span><span class="mono-num">9</span></div></div>
          <div class="cl-vivid-row"><div class="cl-vivid-fill cl-bar-green" style="width:74%"></div><div class="cl-vivid-inner"><span>Fruit</span><span class="mono-num">35</span></div></div>
          <div class="cl-vivid-row"><div class="cl-vivid-fill cl-bar-orange" style="width:45%"></div><div class="cl-vivid-inner"><span>Food</span><span class="mono-num">128</span></div></div>
          <div class="cl-vivid-row"><div class="cl-vivid-fill cl-bar-red" style="width:8%"></div><div class="cl-vivid-inner"><span>Water</span><span class="mono-num">1,521</span></div></div>
        </div>`
    },
    {
      id: 'guessless', storeKey: 'guessless', name: 'Guessless', tag: 'Numbers',
      tagline: '75 estimation questions with live facts & Fermi calculator.',
      factory: () => global.GuesslessGame(),
      howHtml: `
        <p class="htp-sub">Estimate 5 numerical questions. Closer guesses score up to 20 pts each.</p>
        <div class="htp-card">
          <div class="htp-legend">
            <div><span class="htp-pill-demo">24k / 1.3m</span> Type shorthand or tap +K/+M/+B/+T</div>
            <div><span class="htp-pill-demo">🖩</span> Open the built-in Fermi Calculator anytime</div>
            <div><span class="htp-mini htp-g">●</span> Live-verified 2026 facts refreshed from search</div>
          </div>
        </div>`
    },
    {
      id: 'linkless', storeKey: 'linkless', name: 'Linkless', tag: 'Groups',
      tagline: 'Find 4 hidden groups of 4 connected words.',
      factory: () => global.LinklessGame(),
      howHtml: `
        <p class="htp-sub">Select 4 words that share a common theme. You get 4 mistakes.</p>
        <div class="htp-card">
          <div class="htp-legend">
            <div><span class="htp-mini" style="background:#eab308"></span> Straightforward</div>
            <div><span class="htp-mini" style="background:#22c55e"></span> Medium</div>
            <div><span class="htp-mini" style="background:#3b82f6"></span> Tricky</div>
            <div><span class="htp-mini" style="background:#a855f7"></span> Devious</div>
          </div>
        </div>`
    },
    {
      id: 'mathless', storeKey: 'mathless', name: 'Mathless', tag: 'Math',
      tagline: 'Crack the hidden 8-tile math equation in six tries.',
      factory: () => global.MathlessGame(),
      howHtml: `
        <p class="htp-sub">Enter any valid 8-character equation (order of operations applies).</p>
        <div class="htp-card">
          <div class="htp-tiles">
            <span class="htp-t htp-g">9</span><span class="htp-t htp-g">*</span><span class="htp-t htp-y">8</span><span class="htp-t htp-x">-</span><span class="htp-t htp-g">1</span><span class="htp-t htp-x">4</span><span class="htp-t htp-g">=</span><span class="htp-t htp-y">5</span>
          </div>
          <div class="htp-legend">
            <div><span class="htp-mini htp-g">9</span> Right symbol, right spot</div>
            <div><span class="htp-mini htp-y">8</span> In the equation, wrong spot</div>
          </div>
        </div>`
    },
    {
      id: 'flagless', storeKey: 'flagless', name: 'Flagless', tag: 'World',
      tagline: 'Identify 5 world flags daily with region & capital hints.',
      factory: () => global.FlaglessGame(),
      howHtml: `
        <p class="htp-sub">Name the country for each flag across 5 daily rounds.</p>
        <div class="htp-card">
          <div class="htp-legend">
            <div><span class="htp-pill-demo">Hint</span> Reveal Region → Capital → Population</div>
            <div><span class="htp-mini htp-g">✓</span> Score 4/5 or 5/5 for a celebration burst</div>
          </div>
        </div>`
    }
  ];

  let activeGameId = null;
  let activeDateKey = null;
  let activeView = 'hub';
  let activeController = null;
  let archiveGameId = 'wordless';
  let archiveMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  let toastTimer = null;
  let countdownTimer = null;

  const sidebarEl = document.getElementById('wdg-sidebar');
  const scrimEl = document.getElementById('wdg-side-scrim');
  const sideNavEl = document.getElementById('side-game-nav');
  const sideActivityEl = document.getElementById('side-activity');
  const mainEl = document.getElementById('app-main');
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

  function toggleSidebar(open) {
    if (!sidebarEl) return;
    const isDesktop = window.innerWidth >= 1024;
    if (isDesktop) {
      sidebarEl.classList.toggle('collapsed', open === false ? true : open === true ? false : !sidebarEl.classList.contains('collapsed'));
    } else {
      const next = open !== undefined ? open : !sidebarEl.classList.contains('mobile-open');
      sidebarEl.classList.toggle('mobile-open', next);
      if (scrimEl) scrimEl.classList.toggle('open', next);
    }
  }

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast('Results copied!'), () => showToast('Ready to share'));
    } else {
      showToast('Copied summary');
    }
  }

  function getMidnightCountdown() {
    const now = new Date();
    const mid = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
    const diff = Math.max(0, Math.floor((mid - now) / 1000));
    const h = String(Math.floor(diff / 3600)).padStart(2, '0');
    const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
    const s = String(diff % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  }

  function renderSidebar() {
    if (sideNavEl) {
      sideNavEl.innerHTML = GAMES.map((g) => {
        const rec = global.LessStore.getDailyRecord(g.storeKey);
        const done = rec && rec.completed;
        const active = activeView === 'game' && activeGameId === g.id;
        return `
          <button type="button" class="wdg-side-item ${active ? 'active' : ''}" data-snav="${g.id}">
            <span>${g.name.toUpperCase()}</span>
            <span class="wdg-side-right">${done ? '<span class="nav-check">✓</span>' : '<span class="wdg-chev">›</span>'}</span>
          </button>
        `;
      }).join('');
      sideNavEl.querySelectorAll('[data-snav]').forEach((b) => {
        b.onclick = () => {
          if (global.LessFX) global.LessFX.play('tap');
          if (window.innerWidth < 1024) toggleSidebar(false);
          navigateTo(b.dataset.snav);
        };
      });
    }

    if (sideActivityEl) {
      const monthName = new Date().toLocaleString('en-US', { month: 'long' }).toUpperCase();
      const days = global.LessStore.getRecentActivity(7);
      const anyToday = days[days.length - 1]?.count > 0;
      sideActivityEl.innerHTML = `
        <div class="wdg-act-head">
          <span>${monthName} ACTIVITY</span>
          <span class="mono-num" id="wdg-countdown">↻ ${getMidnightCountdown()}</span>
        </div>
        <div class="wdg-act-pills">
          ${days.map((d) => `<button type="button" data-act-day="${d.dateKey}" class="wdg-day-dot ${d.count > 0 ? 'done' : ''} ${d.isToday ? 'today' : ''}" title="${d.count}/${GAMES.length} solved">${d.dayNum}</button>`).join('')}
        </div>
        <div class="wdg-act-note">${anyToday ? `${days[days.length - 1].count}/${GAMES.length} solved today — streak alive!` : 'Play a game to keep the streak alive!'}</div>
      `;
      sideActivityEl.querySelectorAll('[data-act-day]').forEach((b) => {
        b.onclick = () => {
          if (window.innerWidth < 1024) toggleSidebar(false);
          renderArchive();
        };
      });
    }
  }

  function updateChrome() {
    renderSidebar();
    if (archiveBtn) archiveBtn.classList.toggle('active', activeView === 'archive');
    if (mobileDock) {
      mobileDock.querySelectorAll('[data-dock]').forEach((b) => {
        const d = b.dataset.dock;
        b.classList.toggle('active', (d === 'hub' && (activeView === 'hub' || activeView === 'game')) || (d === 'archive' && activeView === 'archive'));
      });
    }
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
      showToast('Using Google-verified Dec 2026 pack (run node server.js for live API)');
    }
  }

  function renderHub() {
    const viewChanged = activeView !== 'hub';
    if (activeController) { activeController.unmount(); activeController = null; }
    activeView = 'hub';
    activeGameId = null;
    activeDateKey = null;
    document.body.dataset.game = 'hub';
    updateChrome();
    if (helpBtn) helpBtn.style.display = 'none';

    const todayKey = global.LessStore.getTodayKey();
    const dateStr = global.LessStore.formatDisplayDate(todayKey);
    const doneCount = global.LessStore.getTodayCompletionCount();
    const total = GAMES.length;
    const liveMeta = global.LessLive ? global.LessLive.getMeta() : { updatedAt: 'Dec 2, 2026' };
    const ringCirc = 2 * Math.PI * 22;
    const ringOffset = ringCirc * (1 - doneCount / total);
    const nextUnsolved = GAMES.find((g) => {
      const r = global.LessStore.getDailyRecord(g.storeKey);
      return !(r && r.completed);
    }) || GAMES[0];

    const cardsHtml = GAMES.map((g, idx) => {
      const rec = global.LessStore.getDailyRecord(g.storeKey);
      const isDone = rec && rec.completed;
      const inProg = rec && !isDone;
      const statusText = isDone ? `Solved${rec.summary ? ` · ${rec.summary}` : ''}` : inProg ? 'In progress' : 'Play today';
      const statusCls = isDone ? 'status-done' : inProg ? 'status-prog' : 'status-open';
      return `
        <article class="hub-card surface-card anim-card-in" style="animation-delay:${idx * 45}ms" data-open="${g.id}" tabindex="0" role="button">
          <div class="hub-card-media">
            <img src="assets/${g.id}.webp" alt="${g.name}" class="clean-art-img" loading="lazy" />
            <span class="hub-tag">${g.tag}</span>
          </div>
          <h2 class="hub-card-title">${g.name}</h2>
          <p class="hub-card-desc muted-text">${g.tagline}</p>
          <div class="hub-card-foot">
            <span class="hub-status ${statusCls}">${isDone ? '✓ ' : ''}${statusText}</span>
            <span class="hub-arrow">→</span>
          </div>
        </article>
      `;
    }).join('');

    mainEl.innerHTML = `
      <section class="hub-view stage-enter">
        <header class="hub-hero">
          <div class="hub-ring-row">
            <svg class="progress-ring" viewBox="0 0 56 56" aria-hidden="true">
              <circle cx="28" cy="28" r="22" fill="none" stroke="var(--border)" stroke-width="4.5"/>
              <circle cx="28" cy="28" r="22" fill="none" stroke="var(--tile-correct)" stroke-width="4.5" stroke-linecap="round"
                stroke-dasharray="${ringCirc.toFixed(1)}" stroke-dashoffset="${ringOffset.toFixed(1)}" transform="rotate(-90 28 28)"/>
              <text x="28" y="32" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--ink)">${doneCount}/${total}</text>
            </svg>
            <div class="hub-ring-meta">
              <div class="hub-date mono-num">${dateStr} · Daily Ritual</div>
              <div class="live-meta-note"><span class="live-dot"></span> Apple Music + Live trivia · ${liveMeta.updatedAt}</div>
            </div>
          </div>
          <h1 class="wdg-hero-title">.whatdagame</h1>
          <p class="hub-sub muted-text">Nine crisp daily puzzles — Wordless, Songless, Spelling Bee, More/less, Clueless, Guessless, Linkless, Mathless, and Flagless.</p>
          <div class="wdg-hero-cta-row">
            <button type="button" class="wdg-next-cta" id="hub-play-next">
              <span>${doneCount === total ? 'All 9 Solved Today · Replay' : `Play Next: ${nextUnsolved.name}`}</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </header>
        <div class="hub-grid">${cardsHtml}</div>
      </section>
    `;

    const playNextBtn = mainEl.querySelector('#hub-play-next');
    if (playNextBtn) {
      playNextBtn.onclick = () => { if (global.LessFX) global.LessFX.play('pop'); navigateTo(nextUnsolved.id); };
    }

    mainEl.querySelectorAll('[data-open]').forEach((card) => {
      const open = () => { if (global.LessFX) global.LessFX.play('pop'); navigateTo(card.dataset.open); };
      card.onclick = open;
      card.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } };
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
        card.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
      });
    });
    if (viewChanged) window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }

  function renderArchive() {
    const viewChanged = activeView !== 'archive';
    if (activeController) { activeController.unmount(); activeController = null; }
    activeView = 'archive';
    activeGameId = null;
    activeDateKey = null;
    document.body.dataset.game = 'archive';
    updateChrome();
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

    let totalPlayed = 0, totalCompleted = 0;
    for (const dayObj of Object.values(st.daily || {})) {
      const r = dayObj[def.storeKey];
      if (r) { totalPlayed++; if (r.completed) totalCompleted++; }
    }
    const winRate = totalPlayed ? `${Math.round((totalCompleted / totalPlayed) * 100)}%` : '—';

    let monthDone = 0, gridCells = '';
    for (let b = 0; b < firstDow; b++) gridCells += '<div class="arc-blank"></div>';
    for (let d = 1; d <= daysInMonth; d++) {
      const dk = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isFuture = dk > todayKey, isToday = dk === todayKey;
      const rec = global.LessStore.getDailyRecord(def.storeKey, dk);
      const isDone = rec && rec.completed, isProg = rec && !isDone;
      if (isDone) monthDone++;
      const cls = ['arc-day', isToday ? 'arc-today' : '', isDone ? 'arc-done' : isProg ? 'arc-prog' : ''].filter(Boolean).join(' ');
      gridCells += `<button type="button" class="${cls}" data-arc-date="${dk}" ${isFuture ? 'disabled' : ''}><span>${d}</span>${isDone ? '<span class="arc-day-sub">✓</span>' : isProg ? '<span class="arc-day-sub">•</span>' : ''}</button>`;
    }

    const nowMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const canGoNext = archiveMonth < nowMonth;

    mainEl.innerHTML = `
      <section class="stage-view stage-enter">
        <div class="wdg-game-top">
          <button type="button" class="btn-ghost btn-sm" id="arc-back">← All Games</button>
          <h1 class="wdg-stage-title">Archive</h1>
          <div style="width:82px"></div>
        </div>
        <div class="arc-shell">
          <div class="mode-pills" style="justify-content:center">
            ${GAMES.map((g) => `<button type="button" class="pill-btn ${g.id === def.id ? 'active' : ''}" data-arc-game="${g.id}">${g.name}</button>`).join('')}
          </div>
          <div class="arc-stats">
            <div class="surface-card arc-stat"><div class="arc-stat-val mono-num">${totalPlayed}</div><div class="muted-text" style="font-size:0.8rem">Days Played</div></div>
            <div class="surface-card arc-stat"><div class="arc-stat-val mono-num">${winRate}</div><div class="muted-text" style="font-size:0.8rem">Complete Rate</div></div>
            <div class="surface-card arc-stat"><div class="arc-stat-val mono-num">${monthDone}/${daysInMonth}</div><div class="muted-text" style="font-size:0.8rem">This Month</div></div>
          </div>
          <div class="surface-card arc-cal-card">
            <div class="arc-cal-head">
              <button type="button" class="btn-secondary btn-sm" id="arc-prev">← Prev</button>
              <div class="arc-cal-month">${monthNames[month]} ${year}</div>
              <button type="button" class="btn-secondary btn-sm" id="arc-next" ${canGoNext ? '' : 'disabled'}>Next →</button>
            </div>
            <div class="arc-weekdays"><span>SUN</span><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span></div>
            <div class="arc-grid">${gridCells}</div>
          </div>
        </div>
      </section>
    `;

    mainEl.querySelector('#arc-back').onclick = () => navigateTo(null);
    mainEl.querySelectorAll('[data-arc-game]').forEach((b) => (b.onclick = () => { archiveGameId = b.dataset.arcGame; renderArchive(); }));
    mainEl.querySelector('#arc-prev').onclick = () => { archiveMonth = new Date(year, month - 1, 1); renderArchive(); };
    mainEl.querySelector('#arc-next').onclick = () => { if (canGoNext) { archiveMonth = new Date(year, month + 1, 1); renderArchive(); } };
    mainEl.querySelectorAll('[data-arc-date]').forEach((b) => (b.onclick = () => navigateTo(def.id, b.dataset.arcDate)));
    if (viewChanged) window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }

  function navigateTo(gameId, dateKey = null) {
    if (!gameId) {
      try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (_) {}
      renderHub();
      return;
    }
    if (gameId === 'archive') { renderArchive(); return; }

    const def = GAMES.find((g) => g.id === gameId);
    if (!def) { renderHub(); return; }
    if (activeController) { activeController.unmount(); activeController = null; }

    const viewChanged = activeView !== 'game' || activeGameId !== def.id;
    activeView = 'game';
    activeGameId = def.id;
    activeDateKey = dateKey || global.LessStore.getTodayKey();
    document.body.dataset.game = def.id;
    const isPastDate = activeDateKey !== global.LessStore.getTodayKey();
    updateChrome();
    if (helpBtn) helpBtn.style.display = 'inline-flex';
    try { history.replaceState(null, '', '#' + def.id); } catch (_) {}

    mainEl.innerHTML = `
      <section class="stage-view stage-enter">
        <div class="wdg-game-top">
          <button type="button" class="btn-ghost btn-sm" id="stage-back">${isPastDate ? '← Archive' : '← Games'}</button>
          <div style="text-align:center">
            <h1 class="wdg-stage-title">${def.name}</h1>
            ${isPastDate ? `<div class="muted-text" style="font-size:0.78rem;margin-top:2px">Archive · ${global.LessStore.formatDisplayDate(activeDateKey)}</div>` : ''}
          </div>
          <div style="width:76px"></div>
        </div>
        <div id="game-mount"></div>
      </section>
    `;

    mainEl.querySelector('#stage-back').onclick = () => (isPastDate ? renderArchive() : navigateTo(null));
    activeController = def.factory();
    activeController.mount(mainEl.querySelector('#game-mount'), {
      dateKey: activeDateKey,
      showToast,
      copyText,
      openStats: openStatsModal,
      onStatusChange: updateChrome
    });
    if (viewChanged) window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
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
    openModal('How to Play', def.howHtml);
  }

  function openStatsModal() {
    const s = global.LessStore.getState().stats;
    const todayDone = global.LessStore.getTodayCompletionCount();
    const rows = [
      ['Wordless', `${s.wordless.won || 0}/${s.wordless.played || 0} won · Streak ${s.wordless.streak || 0}`],
      ['Songless', `${s.songless.won || 0}/${s.songless.played || 0} won · Best ${s.songless.bestStreak || 0}`],
      ['Spelling Bee', `${s.spellingBee.won || 0}/${s.spellingBee.played || 0} won · Best ${s.spellingBee.bestScore || 0}`],
      ['More/less', `Daily ${s.moreLess.dailyBest || 0}/10 · Endless ${s.moreLess.bestStreak || 0}`],
      ['Clueless', `${s.clueless.won || 0} solved${s.clueless.bestGuesses ? ` · Best ${s.clueless.bestGuesses}` : ''}`],
      ['Guessless', `Best ${(s.guessless.bestScore || 0).toFixed(1)} / 100.0`],
      ['Linkless', `${s.linkless.won || 0}/${s.linkless.played || 0} won · Streak ${s.linkless.streak || 0}`],
      ['Mathless', `${s.mathless.won || 0}/${s.mathless.played || 0} won · Streak ${s.mathless.streak || 0}`],
      ['Flagless', `Best ${s.flagless.bestScore || 0} / 5`]
    ];
    openModal('Stats & Daily Progress', `
      <div class="stats-banner">
        <div class="mono-num" style="font-size:1.75rem;font-weight:800">${todayDone} / ${GAMES.length}</div>
        <div class="muted-text">Completed on ${global.LessStore.formatDisplayDate(global.LessStore.getTodayKey())}</div>
      </div>
      <div class="stats-table">
        ${rows.map(([n, v]) => `<div class="stats-row"><strong>${n}</strong><span class="mono-num muted-text">${v}</span></div>`).join('')}
      </div>
    `);
  }

  /* ==================== ANTIGRAVITY SETTINGS THEMES ==================== */
  const ANTIGRAVITY_THEMES = [
    { id: 'auto', group: 'System', name: 'Auto', desc: 'Follows system appearance', swatches: ['#f8f6f1', '#111215', '#22c55e', '#7aa2f7'] },
    { id: 'light', group: 'Light', name: 'Light', desc: 'Clean bright paper', swatches: ['#f8f6f1', '#ffffff', '#181816', '#2b8a56'] },
    { id: 'solarized-light', group: 'Light', name: 'Solarized Light', desc: 'Warm low-glare cream', swatches: ['#fdf6e3', '#eee8d5', '#268bd2', '#859900'] },
    { id: 'colorblind-light', group: 'Light', name: 'Colorblind-Friendly Light', desc: 'High-contrast Okabe–Ito', swatches: ['#ffffff', '#eef2f6', '#0072b2', '#e69f00'] },
    { id: 'dark', group: 'Dark', name: 'Dark', desc: 'Crisp studio obsidian', swatches: ['#0d0e11', '#18191e', '#f3f4f6', '#46b932'] },
    { id: 'solarized-dark', group: 'Dark', name: 'Solarized Dark', desc: 'Deep oceanic teal', swatches: ['#002b36', '#073642', '#2aa198', '#859900'] },
    { id: 'tokyo-night', group: 'Dark', name: 'Tokyo Night', desc: 'Midnight indigo & neon', swatches: ['#1a1b26', '#24283b', '#7aa2f7', '#9ece6a'] },
    { id: 'colorblind-dark', group: 'Dark', name: 'Colorblind-Friendly Dark', desc: 'Accessible dark contrast', swatches: ['#0f131a', '#181e29', '#56b4e9', '#e69f00'] }
  ];

  let selectedTheme = 'auto';

  function resolveTheme(id) {
    if (id === 'auto') {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    return id;
  }

  function applyTheme(id) {
    selectedTheme = ANTIGRAVITY_THEMES.some((t) => t.id === id) ? id : 'auto';
    document.documentElement.setAttribute('data-theme', resolveTheme(selectedTheme));
    if (themeBtn) {
      const def = ANTIGRAVITY_THEMES.find((t) => t.id === selectedTheme);
      themeBtn.title = `Theme: ${def ? def.name : 'Auto'} (Antigravity Settings)`;
    }
  }

  function openThemeModal() {
    const groups = ['System', 'Light', 'Dark'];
    const html = groups.map((grp) => {
      const items = ANTIGRAVITY_THEMES.filter((t) => t.group === grp);
      return `
        <div class="theme-group-label">${grp}</div>
        <div class="theme-picker-grid">
          ${items.map((t) => `
            <button type="button" class="theme-option ${t.id === selectedTheme ? 'active' : ''}" data-pick-theme="${t.id}">
              <div>
                <div class="theme-option-name">${t.name}${t.id === selectedTheme ? ' ✓' : ''}</div>
                <div class="theme-option-desc">${t.desc}</div>
              </div>
              <span class="theme-swatches">${t.swatches.map((c) => `<span class="theme-swatch" style="background:${c}"></span>`).join('')}</span>
            </button>
          `).join('')}
        </div>
      `;
    }).join('');
    openModal('Appearance · Antigravity Themes', html);
    modalBody.querySelectorAll('[data-pick-theme]').forEach((b) => {
      b.onclick = () => {
        if (global.LessFX) global.LessFX.play('pop');
        const next = b.dataset.pickTheme;
        global.LessStore.setTheme(next);
        applyTheme(next);
        const def = ANTIGRAVITY_THEMES.find((t) => t.id === next);
        showToast(`Theme: ${def ? def.name : next}`);
        openThemeModal();
      };
    });
  }

  function initTheme() {
    applyTheme(global.LessStore.getTheme() || 'dark');
    if (window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      if (mq.addEventListener) mq.addEventListener('change', () => { if (selectedTheme === 'auto') applyTheme('auto'); });
    }
  }

  // Wire chrome
  document.getElementById('brand-home').onclick = (e) => { e.preventDefault(); navigateTo(null); };
  document.getElementById('side-brand-home').onclick = (e) => { e.preventDefault(); if (window.innerWidth < 1024) toggleSidebar(false); navigateTo(null); };
  document.getElementById('btn-side-open').onclick = () => toggleSidebar();
  document.getElementById('btn-side-close').onclick = () => toggleSidebar(false);
  if (scrimEl) scrimEl.onclick = () => toggleSidebar(false);
  if (archiveBtn) archiveBtn.onclick = renderArchive;
  if (syncBtn) syncBtn.onclick = triggerLiveSync;
  if (helpBtn) helpBtn.onclick = openHelpModal;
  if (statsBtn) statsBtn.onclick = openStatsModal;
  if (themeBtn) themeBtn.onclick = () => { if (global.LessFX) global.LessFX.play('tap'); openThemeModal(); };
  if (sfxBtn && global.LessFX) {
    sfxBtn.textContent = global.LessFX.isSoundOn() ? '🔊' : '🔇';
    sfxBtn.onclick = () => {
      const on = global.LessFX.toggleSound();
      sfxBtn.textContent = on ? '🔊' : '🔇';
      showToast(on ? 'Sound FX on' : 'Sound FX muted');
    };
  }
  if (mobileDock) {
    mobileDock.querySelectorAll('[data-dock]').forEach((b) => {
      b.onclick = () => {
        const d = b.dataset.dock;
        if (d === 'hub') navigateTo(null);
        else if (d === 'archive') renderArchive();
        else if (d === 'sync') triggerLiveSync();
        else if (d === 'stats') openStatsModal();
      };
    });
  }
  modalBackdrop.onclick = (e) => { if (e.target === modalBackdrop || e.target.id === 'modal-close') closeModal(); };
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  // Live midnight countdown tick in sidebar
  countdownTimer = setInterval(() => {
    const el = document.getElementById('wdg-countdown');
    if (el) el.textContent = `↻ ${getMidnightCountdown()}`;
  }, 1000);

  // Mobile keyboard & viewport stability: lock --stable-vh on width changes and prevent jump on keyboard open/close
  (function initMobileKeyboardStability() {
    const docEl = document.documentElement;
    let lastWidth = window.innerWidth;
    let savedScrollY = 0;
    let blurTimer = null;

    function isTextInput(el) {
      if (!el || el.nodeType !== 1) return false;
      if (el.isContentEditable) return true;
      const tag = el.tagName;
      if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
      if (tag === 'INPUT') {
        const t = (el.type || 'text').toLowerCase();
        return !['checkbox', 'radio', 'range', 'button', 'submit', 'reset', 'file', 'color', 'hidden'].includes(t);
      }
      return false;
    }

    function syncStableVh(force) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (!force) {
        if (isTextInput(document.activeElement) && Math.abs(w - lastWidth) < 2) return;
        if (Math.abs(w - lastWidth) < 2 && document.body.classList.contains('kb-open')) return;
      }
      lastWidth = w;
      if (h > 0) docEl.style.setProperty('--stable-vh', `${h}px`);
    }

    syncStableVh(true);

    window.addEventListener('resize', () => syncStableVh(false), { passive: true });
    window.addEventListener('orientationchange', () => {
      setTimeout(() => {
        if (!isTextInput(document.activeElement)) syncStableVh(true);
      }, 260);
    }, { passive: true });

    document.addEventListener('focusin', (e) => {
      if (!isTextInput(e.target)) return;
      if (blurTimer) { clearTimeout(blurTimer); blurTimer = null; }
      if (!document.body.classList.contains('kb-open')) {
        savedScrollY = window.scrollY || window.pageYOffset || 0;
      }
      document.body.classList.add('kb-open');

      const target = e.target;
      const stabilizeFocus = () => {
        if (document.activeElement !== target) return;
        const vv = window.visualViewport;
        const viewH = vv ? vv.height : window.innerHeight;
        const rect = target.getBoundingClientRect();
        if (rect.top >= 0 && rect.bottom <= viewH - 12) {
          const curY = window.scrollY || window.pageYOffset || 0;
          if (Math.abs(curY - savedScrollY) > 4 || window.scrollX !== 0) {
            window.scrollTo({ top: savedScrollY, left: 0, behavior: 'auto' });
          }
        } else if (window.scrollX !== 0) {
          window.scrollTo({ top: window.scrollY || 0, left: 0, behavior: 'auto' });
        }
      };
      requestAnimationFrame(stabilizeFocus);
      setTimeout(stabilizeFocus, 120);
    }, true);

    document.addEventListener('focusout', () => {
      if (blurTimer) clearTimeout(blurTimer);
      blurTimer = setTimeout(() => {
        if (isTextInput(document.activeElement)) return;
        document.body.classList.remove('kb-open');
        const maxScroll = Math.max(0, docEl.scrollHeight - window.innerHeight);
        const restoreY = Math.max(0, Math.min(savedScrollY, maxScroll));
        const curY = window.scrollY || window.pageYOffset || 0;
        if (Math.abs(curY - restoreY) > 2 || window.scrollX !== 0) {
          window.scrollTo({ top: restoreY, left: 0, behavior: 'auto' });
        }
        setTimeout(() => {
          if (!isTextInput(document.activeElement)) {
            const curY2 = window.scrollY || window.pageYOffset || 0;
            if (window.scrollX !== 0 || (restoreY === 0 && curY2 > 0 && curY2 < 240)) {
              window.scrollTo({ top: restoreY, left: 0, behavior: 'auto' });
            }
          }
        }, 180);
      }, 110);
    }, true);
  })();

  // Boot
  initTheme();
  updateChrome();
  const initialHash = window.location.hash.replace(/^#/, '');
  if (initialHash === 'archive') renderArchive();
  else if (initialHash && GAMES.some((g) => g.id === initialHash)) navigateTo(initialHash);
  else renderHub();
})(window);
