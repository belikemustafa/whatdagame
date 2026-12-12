/**
 * Spelling Bee — Dual-mode controller:
 * 1) Audio Spelling Bee (5 progressive rounds, green speaker button, Definition & Sentence cues, QWERTY keyboard)
 *    matching the exact .whatdagame / lessgames screenshots!
 * 2) Classic Honeycomb 7-letter hive toggle.
 */
(function (global) {
  function createSpellingBeeGame() {
    let root = null;
    let ctx = {};
    let variant = 'audio'; // 'audio' | 'honeycomb'
    let mode = 'daily';

    // Audio Bee state
    let words = [];
    let roundIdx = 0;
    let typed = '';
    let triesLeft = 2;
    let roundResults = []; // { word, ok, attempts }
    let showDef = false;
    let showSent = false;
    let audioFinished = false;
    let speaking = false;

    // Honeycomb state
    let hiveIdx = 0;
    let hive = null;
    let outer = [];
    let found = [];
    let hiveInp = '';
    let keyHandler = null;

    const ROWS = [
      ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
      ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
      ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫']
    ];

    function activeDateKey() {
      return ctx.dateKey || global.LessStore.getTodayKey();
    }

    function speakWord(w, rate = 0.88) {
      if (!w) return;
      if (global.speechSynthesis) {
        try {
          global.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(w.toLowerCase());
          u.lang = 'en-US';
          u.rate = rate;
          u.onstart = () => { speaking = true; const b = root && root.querySelector('#sb-speak'); if (b) b.classList.add('speaking'); };
          u.onend = () => { speaking = false; const b = root && root.querySelector('#sb-speak'); if (b) b.classList.remove('speaking'); };
          u.onerror = () => { speaking = false; };
          global.speechSynthesis.speak(u);
          return;
        } catch (_) {}
      }
      if (ctx.showToast) ctx.showToast(`Pronunciation: ${words[roundIdx]?.phonetic || w}`);
    }

    function pickAudioWords(isDaily) {
      const tiers = global.SPELLING_BEE_AUDIO;
      const seed = global.LessStore.getDayIndex(activeDateKey());
      return tiers.map((tier, ti) => {
        const idx = isDaily ? (seed + ti * 3) % tier.length : Math.floor(Math.random() * tier.length);
        return tier[idx];
      });
    }

    function loadAudio(nextMode = 'daily') {
      mode = nextMode;
      words = pickAudioWords(mode === 'daily');
      roundIdx = 0;
      typed = '';
      triesLeft = 2;
      roundResults = [];
      showDef = false;
      showSent = false;
      audioFinished = false;

      if (mode === 'daily') {
        const rec = global.LessStore.getDailyRecord('spellingBee', activeDateKey());
        const sig = words.map((x) => x.word).join(',');
        if (rec && rec.audioSig === sig && rec.audioDone) {
          roundResults = rec.audioResults || [];
          audioFinished = true;
        }
      }
      render();
    }

    function submitAudio() {
      if (audioFinished) return;
      const cur = words[roundIdx];
      if (!typed.trim()) { if (ctx.showToast) ctx.showToast('Spell the word first'); return; }
      const ok = typed.toUpperCase() === cur.word;
      if (ok) {
        if (global.LessFX) global.LessFX.play('good');
        roundResults.push({ word: cur.word, ok: true });
        advanceAudio();
      } else {
        triesLeft--;
        if (global.LessFX) global.LessFX.play('bad');
        const box = root && root.querySelector('#sb-audio-tiles');
        if (box) { box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); }
        if (triesLeft <= 0) {
          if (ctx.showToast) ctx.showToast(`Correct spelling: ${cur.word}`);
          roundResults.push({ word: cur.word, ok: false });
          advanceAudio();
        } else {
          if (ctx.showToast) ctx.showToast('Not quite — 1 more try! Listen again.');
          typed = '';
          render();
          speakWord(cur.word, 0.78);
        }
      }
    }

    function advanceAudio() {
      typed = '';
      triesLeft = 2;
      showDef = false;
      showSent = false;
      if (roundIdx + 1 >= words.length) {
        audioFinished = true;
        const score = roundResults.filter((r) => r.ok).length;
        global.LessStore.updateStats('spellingBee', (s) => {
          s.played = (s.played || 0) + 1;
          if (score >= 3) s.won = (s.won || 0) + 1;
          s.bestScore = Math.max(s.bestScore || 0, score * 20);
        });
        if (mode === 'daily') {
          const ex = global.LessStore.getDailyRecord('spellingBee', activeDateKey()) || {};
          global.LessStore.saveDailyRecord('spellingBee', {
            ...ex,
            audioSig: words.map((x) => x.word).join(','),
            audioResults: roundResults,
            audioDone: true,
            completed: true,
            summary: `${score}/5`
          }, activeDateKey());
          if (ctx.onStatusChange) ctx.onStatusChange();
        }
        if (score >= 4 && global.LessFX) { global.LessFX.play('win'); global.LessFX.confetti(); }
      } else {
        roundIdx++;
      }
      render();
    }

    // Honeycomb helpers
    function loadHive(isDaily) {
      mode = isDaily ? 'daily' : 'unlimited';
      const list = global.SPELLING_BEE_DATA;
      hiveIdx = isDaily ? global.LessStore.getDayIndex(activeDateKey()) % list.length : (hiveIdx + 1) % list.length;
      hive = list[hiveIdx];
      outer = [...hive.outer];
      const rec = isDaily ? global.LessStore.getDailyRecord('spellingBee', activeDateKey()) : null;
      found = rec && rec.hiveId === hive.id ? [...(rec.found || [])] : [];
      hiveInp = '';
      render();
    }

    const hivePts = (w) => (w.length === 4 ? 1 : w.length) + (new Set(w).size === 7 ? 7 : 0);
    const hiveScore = () => found.reduce((a, w) => a + hivePts(w), 0);

    function submitHive() {
      const w = hiveInp.toUpperCase();
      hiveInp = '';
      const allow = new Set([hive.center, ...hive.outer]);
      const fail = (m) => { if (global.LessFX) global.LessFX.play('bad'); if (ctx.showToast) ctx.showToast(m); render(); };
      if (w.length < 4) return fail('Too short (4+ letters)');
      if (![...w].every((c) => allow.has(c))) return fail('Bad letters');
      if (!w.includes(hive.center)) return fail(`Must use ${hive.center}`);
      if (found.includes(w)) return fail('Already found');
      if (!hive.wordSet.has(w)) return fail('Not in word list');
      found.push(w);
      const isPan = new Set(w).size === 7;
      if (isPan && global.LessFX) { global.LessFX.play('win'); global.LessFX.confetti(); }
      else if (global.LessFX) global.LessFX.play('good');
      if (ctx.showToast) ctx.showToast(isPan ? `PANGRAM! +${hivePts(w)}` : `+${hivePts(w)} pts`);
      if (mode === 'daily') {
        const ex = global.LessStore.getDailyRecord('spellingBee', activeDateKey()) || {};
        const sc = hiveScore();
        global.LessStore.saveDailyRecord('spellingBee', {
          ...ex,
          hiveId: hive.id,
          found,
          completed: ex.completed || sc >= Math.ceil(hive.maxScore * 0.25),
          summary: ex.summary || `${sc} pts`
        }, activeDateKey());
        if (ctx.onStatusChange) ctx.onStatusChange();
      }
      render();
    }

    function handleAudioKey(k) {
      if (audioFinished) return;
      if (k === 'ENTER') submitAudio();
      else if (k === '⌫' || k === 'BACKSPACE') {
        if (typed.length && global.LessFX) global.LessFX.play('tap');
        typed = typed.slice(0, -1);
        render();
      } else if (/^[A-Z]$/.test(k) && typed.length < words[roundIdx].word.length + 3) {
        if (global.LessFX) global.LessFX.play('tap');
        typed += k;
        render();
      }
    }

    function renderAudio() {
      const score = roundResults.filter((r) => r.ok).length;
      const roundTabs = Array.from({ length: 5 }, (_, i) => {
        const res = roundResults[i];
        const isCur = !audioFinished && i === roundIdx;
        const cls = res ? (res.ok ? 'sb-r-ok' : 'sb-r-bad') : isCur ? 'sb-r-cur' : '';
        return `
          <div class="sb-round-item">
            <div class="sb-round-box ${cls}">${i + 1}</div>
            ${isCur ? '<span class="sb-round-tri">▲</span>' : '<span class="sb-round-tri" style="opacity:0">▲</span>'}
          </div>
        `;
      }).join('');

      if (audioFinished) {
        root.innerHTML = `
          <div class="game-shell game-bee-audio">
            <div class="sb-mode-switch">
              <button type="button" class="pill-btn active" id="sb-var-audio">Audio Bee (5 Rounds)</button>
              <button type="button" class="pill-btn" id="sb-var-hive">Honeycomb</button>
            </div>
            <div class="sb-round-label muted-text">Round</div>
            <div class="sb-rounds-row">${roundTabs}</div>
            <div class="surface-card fl-summary anim-card-in" style="margin-top:16px">
              <div class="ml-summary-badge">Spelling Bee Complete</div>
              <h2 class="ml-summary-score mono-num">${score} / 5</h2>
              <div class="fl-recap-list">
                ${words.map((w, i) => `
                  <div class="fl-recap-row">
                    <div style="flex:1;text-align:left">
                      <strong>${w.word}</strong> <span class="muted-text" style="font-size:0.78rem">(${w.phonetic})</span>
                      <div class="muted-text" style="font-size:0.78rem">${w.def}</div>
                    </div>
                    <span class="${roundResults[i]?.ok ? 'status-done' : 'fl-miss'}" style="font-weight:800">${roundResults[i]?.ok ? '✓' : '✕'}</span>
                  </div>
                `).join('')}
              </div>
              <div class="result-actions" style="justify-content:center;margin-top:16px">
                <button type="button" class="btn-secondary" id="sb-a-share">Copy Results</button>
                <button type="button" class="btn-primary" id="sb-a-again">Practice 5 More</button>
              </div>
            </div>
          </div>
        `;
      } else {
        const cur = words[roundIdx];
        const tilesHtml = typed.length
          ? [...typed].map((ch, i) => {
              const match = cur.word[i] === ch;
              return `<div class="sb-letter-tile ${match ? 'sb-tile-ok' : 'sb-tile-typed'}">${ch}</div>`;
            }).join('')
          : `<div class="sb-prompt-placeholder muted-text">Spell the word.</div>`;

        const kbHtml = ROWS.map((row) => `
          <div class="kb-row">
            ${row.map((k) => `<button type="button" class="kb-key ${k === 'ENTER' || k === '⌫' ? 'key-wide' : ''}" data-ak="${k}">${k}</button>`).join('')}
          </div>
        `).join('');

        root.innerHTML = `
          <div class="game-shell game-bee-audio">
            <div class="sb-mode-switch">
              <button type="button" class="pill-btn active" id="sb-var-audio">Audio Bee (5 Rounds)</button>
              <button type="button" class="pill-btn" id="sb-var-hive">Honeycomb</button>
            </div>

            <div class="sb-round-label muted-text">Round</div>
            <div class="sb-rounds-row">${roundTabs}</div>

            <div class="sb-speaker-zone">
              <button type="button" class="sb-big-speaker" id="sb-speak" aria-label="Listen to word">🔊</button>
              <div class="muted-text" style="font-size:0.76rem;margin-top:8px">Tap to listen · ${cur.word.length} letters · ${triesLeft} ${triesLeft === 1 ? 'try' : 'tries'} left</div>
            </div>

            <div class="sb-audio-tiles" id="sb-audio-tiles">${tilesHtml}</div>

            ${showDef ? `<div class="surface-card sb-clue-card"><strong>Definition:</strong> ${cur.def} <span class="muted-text">(${cur.phonetic})</span></div>` : ''}
            ${showSent ? `<div class="surface-card sb-clue-card"><strong>Sentence:</strong> “${cur.sent}”</div>` : ''}

            <div class="sb-clue-btns">
              <button type="button" class="sb-white-btn ${showDef ? 'active' : ''}" id="sb-def-btn">Definition</button>
              <button type="button" class="sb-white-btn ${showSent ? 'active' : ''}" id="sb-sent-btn">Sentence</button>
            </div>

            <div class="wl-keyboard">${kbHtml}</div>
          </div>
        `;
      }

      root.querySelector('#sb-var-hive').onclick = () => { variant = 'honeycomb'; loadHive(true); };
      const sp = root.querySelector('#sb-speak');
      if (sp) sp.onclick = () => speakWord(words[roundIdx].word);
      const db = root.querySelector('#sb-def-btn');
      if (db) db.onclick = () => { if (global.LessFX) global.LessFX.play('tap'); showDef = !showDef; render(); };
      const sb = root.querySelector('#sb-sent-btn');
      if (sb) sb.onclick = () => { if (global.LessFX) global.LessFX.play('tap'); showSent = !showSent; render(); };
      root.querySelectorAll('[data-ak]').forEach((b) => (b.onclick = () => handleAudioKey(b.dataset.ak)));
      const sh = root.querySelector('#sb-a-share');
      if (sh) sh.onclick = () => {
        if (ctx.copyText) ctx.copyText(`.whatdagame Spelling Bee ${score}/5\n${roundResults.map((r) => (r.ok ? '🟩' : '🟥')).join('')}`);
      };
      const ag = root.querySelector('#sb-a-again');
      if (ag) ag.onclick = () => loadAudio('unlimited');
    }

    function hexPts(x, y, r) {
      return Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI / 180) * (60 * i);
        return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`;
      }).join(' ');
    }

    function renderHive() {
      const sc = hiveScore();
      const angs = [-90, -30, 30, 90, 150, 210];
      let hexes = `<g class="hex-btn" data-hl="${hive.center}"><polygon points="${hexPts(130, 126, 37)}" fill="var(--tile-present)" /><text x="130" y="133" text-anchor="middle" font-size="22" font-weight="800" fill="#18150d">${hive.center}</text></g>`;
      outer.forEach((ch, i) => {
        const a = (Math.PI / 180) * angs[i];
        const x = 130 + 69 * Math.cos(a);
        const y = 126 + 69 * Math.sin(a);
        hexes += `<g class="hex-btn" data-hl="${ch}"><polygon points="${hexPts(x, y, 37)}" fill="var(--surface-subtle)" stroke="var(--border-strong)" stroke-width="1.5" /><text x="${x.toFixed(1)}" y="${(y + 7).toFixed(1)}" text-anchor="middle" font-size="22" font-weight="800" fill="var(--ink)">${ch}</text></g>`;
      });

      root.innerHTML = `
        <div class="game-shell game-bee">
          <div class="sb-mode-switch">
            <button type="button" class="pill-btn" id="sb-var-audio">Audio Bee (5 Rounds)</button>
            <button type="button" class="pill-btn active" id="sb-var-hive">Honeycomb</button>
          </div>
          <div class="surface-card" style="padding:16px;text-align:center">
            <div style="display:flex;justify-content:space-between;font-size:0.84rem;margin-bottom:10px">
              <strong>${sc} / ${hive.maxScore} pts</strong>
              <span class="muted-text">${found.length}/${hive.words.length} words</span>
            </div>
            <div style="min-height:36px;font-size:1.5rem;font-weight:800;letter-spacing:0.12em">${hiveInp || '<span class="muted-text" style="font-size:0.9rem;letter-spacing:0">Tap hive letters</span>'}</div>
            <svg viewBox="0 0 260 252" style="width:230px;height:230px;margin:8px auto;display:block">${hexes}</svg>
            <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center">
              <button type="button" class="btn-secondary btn-sm" id="sb-h-del">Delete</button>
              <button type="button" class="btn-secondary btn-sm" id="sb-h-shuf">↻ Shuffle</button>
              <button type="button" class="btn-primary btn-sm" id="sb-h-ent">Enter</button>
              <button type="button" class="btn-ghost btn-sm" id="sb-h-new">New Hive</button>
            </div>
          </div>
          <div class="surface-card" style="padding:14px;margin-top:12px">
            <div style="font-size:0.8rem;font-weight:700;margin-bottom:8px">Found (${found.length})</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px">
              ${found.length ? [...found].sort().map((w) => `<span class="fl-hint-pill">${w}${new Set(w).size === 7 ? ' ★' : ''}</span>`).join('') : '<span class="muted-text" style="font-size:0.8rem">4+ letter words using the center letter.</span>'}
            </div>
          </div>
        </div>
      `;

      root.querySelector('#sb-var-audio').onclick = () => { variant = 'audio'; loadAudio('daily'); };
      root.querySelector('#sb-h-del').onclick = () => { hiveInp = hiveInp.slice(0, -1); render(); };
      root.querySelector('#sb-h-shuf').onclick = () => {
        for (let i = outer.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [outer[i], outer[j]] = [outer[j], outer[i]]; }
        render();
      };
      root.querySelector('#sb-h-ent').onclick = submitHive;
      root.querySelector('#sb-h-new').onclick = () => loadHive(false);
      root.querySelectorAll('[data-hl]').forEach((g) => (g.onclick = () => { if (hiveInp.length < 18) { if (global.LessFX) global.LessFX.play('tap'); hiveInp += g.dataset.hl; render(); } }));
    }

    function render() {
      if (!root) return;
      if (variant === 'audio') renderAudio();
      else renderHive();
    }

    return {
      mount(el, c) {
        root = el;
        ctx = c || {};
        keyHandler = (e) => {
          if (e.ctrlKey || e.metaKey || e.altKey) return;
          if (document.getElementById('modal-backdrop')?.classList.contains('open')) return;
          if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
          if (variant === 'audio') {
            if (e.key === 'Enter') { e.preventDefault(); handleAudioKey('ENTER'); }
            else if (e.key === 'Backspace') { e.preventDefault(); handleAudioKey('⌫'); }
            else if (/^[a-zA-Z]$/.test(e.key)) handleAudioKey(e.key.toUpperCase());
          } else {
            if (e.key === 'Enter') { e.preventDefault(); submitHive(); }
            else if (e.key === 'Backspace') { e.preventDefault(); hiveInp = hiveInp.slice(0, -1); render(); }
            else if (/^[a-zA-Z]$/.test(e.key) && hiveInp.length < 18) { hiveInp += e.key.toUpperCase(); render(); }
          }
        };
        window.addEventListener('keydown', keyHandler);
        variant = 'audio';
        loadAudio('daily');
      },
      unmount() {
        if (keyHandler) window.removeEventListener('keydown', keyHandler);
        if (global.speechSynthesis) try { global.speechSynthesis.cancel(); } catch (_) {}
        root = null;
      }
    };
  }

  global.SpellingBeeGame = createSpellingBeeGame;
})(window);
