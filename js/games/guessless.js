/**
 * Guessless — Minimalist 5-round estimation game matching image_5.png:
 * 5-icon segmented round bar, big clean question card with inner unit input,
 * working pop-up Mini Calculator + Guess button, plus mobile +K/+M/+B/+T chips & Quick Dial.
 */
(function (global) {
  function createGuesslessGame() {
    let root = null;
    let ctx = {};
    let mode = 'daily';
    let questions = [];
    let qIdx = 0;
    let answers = [];
    let revealed = false;
    let finished = false;
    let rawInput = '';
    let calcOpen = false;
    let calcExpr = '';

    const CAT_ICONS = {
      Tech: '▣',
      'Live 2026': '✦',
      Space: '◉',
      Geography: '🌐',
      Science: '⚛',
      Culture: '🎬',
      Nature: '🌿',
      History: '🏛',
      Everyday: '☕'
    };

    function activeDateKey() {
      return ctx.dateKey || global.LessStore.getTodayKey();
    }

    function parseNum(str) {
      const m = /^(\d*\.?\d+)([kmbt])?$/.exec((str || '').trim().toLowerCase().replace(/,|\s+/g, ''));
      if (!m) return null;
      const n = parseFloat(m[1]);
      if (!Number.isFinite(n) || n <= 0) return null;
      return n * ({ k: 1e3, m: 1e6, b: 1e9, t: 1e12 }[m[2]] || 1);
    }

    function fmtNum(n) {
      if (n >= 1e12) return (n / 1e12).toFixed(2).replace(/\.?0+$/, '') + ' trillion';
      if (n >= 1e9) return (n / 1e9).toFixed(2).replace(/\.?0+$/, '') + ' billion';
      if (n >= 1e6) return (n / 1e6).toFixed(2).replace(/\.?0+$/, '') + ' million';
      return Math.round(n).toLocaleString();
    }

    function fmtCompact(n) {
      if (n >= 1e12) return (n / 1e12).toFixed(1).replace(/\.0$/, '') + 'T';
      if (n >= 1e9) return (n / 1e9).toFixed(1).replace(/\.0$/, '') + 'B';
      if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
      if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
      return String(Math.round(n));
    }

    function scoreEst(guess, actual) {
      if (Math.abs(guess / actual - 1) <= 0.015) return 20.0;
      const diff = Math.abs(Math.log10(guess / actual));
      return Math.round(20 * Math.max(0, 1 - diff / 1.5) * 10) / 10;
    }

    function descAcc(g, a) {
      const r = g / a;
      const pct = Math.abs(r - 1) * 100;
      if (pct <= 2) return 'Spot on!';
      if (pct <= 15) return `Within ${Math.round(pct)}% — Bullseye!`;
      return r > 1 ? `${r.toFixed(r >= 10 ? 0 : 1)}× too high` : `${(1 / r).toFixed(1 / r >= 10 ? 0 : 1)}× too low`;
    }

    function totalScore() {
      return Math.round(answers.reduce((acc, a) => acc + a.pts, 0) * 10) / 10;
    }

    function pickSet(isDaily) {
      const bank = global.GUESSLESS_DATA;
      if (isDaily) {
        const start = (global.LessStore.getDayIndex(activeDateKey()) * 5) % bank.length;
        return Array.from({ length: 5 }, (_, i) => bank[(start + i) % bank.length]);
      }
      const copy = [...bank];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy.slice(0, 5);
    }

    function loadDaily() {
      mode = 'daily';
      questions = pickSet(true);
      const sig = questions.map((q) => q.id).join(',');
      const rec = global.LessStore.getDailyRecord('guessless', activeDateKey());
      if (rec && rec.sig === sig) {
        answers = rec.answers || [];
        finished = !!rec.completed;
        qIdx = finished ? 4 : answers.length;
        revealed = false;
      } else {
        answers = [];
        qIdx = 0;
        revealed = false;
        finished = false;
      }
      rawInput = '';
      calcOpen = false;
      render();
    }

    function startPractice() {
      mode = 'unlimited';
      questions = pickSet(false);
      answers = [];
      qIdx = 0;
      revealed = false;
      finished = false;
      rawInput = '';
      calcOpen = false;
      render();
    }

    function submit() {
      const val = parseNum(rawInput);
      if (val === null) {
        if (global.LessFX) global.LessFX.play('bad');
        if (ctx.showToast) ctx.showToast('Enter a positive number (e.g. 24k, 1.3m)');
        return;
      }
      const q = questions[qIdx];
      const pts = scoreEst(val, q.answer);
      answers.push({ guess: val, pts, q });
      revealed = true;
      rawInput = '';
      calcOpen = false;
      if (pts >= 15 && global.LessFX) global.LessFX.play('good');
      else if (global.LessFX) global.LessFX.play('pop');

      if (answers.length >= 5) {
        const fin = totalScore();
        global.LessStore.updateStats('guessless', (s) => {
          s.played = (s.played || 0) + 1;
          s.bestScore = Math.max(s.bestScore || 0, fin);
        });
        if (mode === 'daily') {
          global.LessStore.saveDailyRecord('guessless', {
            sig: questions.map((x) => x.id).join(','),
            answers,
            completed: true,
            summary: `${fin.toFixed(1)}/100`
          }, activeDateKey());
          if (ctx.onStatusChange) ctx.onStatusChange();
        }
      }
      render();
    }

    function evalCalc(expr) {
      const clean = (expr || '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/[^0-9.+\-*/()]/g, '');
      if (!clean) return null;
      try {
        const v = Function(`"use strict"; return (${clean});`)();
        return Number.isFinite(v) ? v : null;
      } catch (_) {
        return null;
      }
    }

    function render() {
      if (!root) return;
      const sc = totalScore().toFixed(1);

      const roundTabs = questions.map((q, i) => {
        const ico = CAT_ICONS[q.category] || '◉';
        const isDone = i < answers.length;
        const isCur = !finished && i === qIdx;
        return `<div class="gl-icon-step ${isCur ? 'active' : isDone ? 'done' : ''}" title="${q.category}">${ico}</div>`;
      }).join('');

      if (finished) {
        root.innerHTML = `
          <div class="game-shell game-guessless-v2">
            <div class="gl-icon-bar">${roundTabs}</div>
            <div class="surface-card gl-v2-card anim-card-in">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding-bottom:14px;border-bottom:1px solid var(--border)">
                <div>
                  <div class="muted-text" style="font-size:0.78rem">Final Score</div>
                  <div class="mono-num" style="font-size:2rem;font-weight:800">${sc} <span class="muted-text" style="font-size:0.9rem;font-weight:500">/ 100.0</span></div>
                </div>
                <div class="result-actions">
                  <button type="button" class="btn-secondary btn-sm" id="gl-copy">Copy</button>
                  <button type="button" class="btn-primary btn-sm" id="gl-again">New 5 Questions</button>
                </div>
              </div>
              <div style="display:flex;flex-direction:column;gap:12px;margin-top:14px">
                ${answers.map((a, i) => `
                  <div style="display:flex;justify-content:space-between;gap:12px;padding-bottom:12px;border-bottom:1px solid var(--border)">
                    <div>
                      <span class="fl-hint-pill">${a.q.category}</span>
                      ${a.q.live ? '<span class="gl-live-pill">● Google Live</span>' : ''}
                      <div style="font-weight:700;font-size:0.88rem;margin-top:6px">${i + 1}. ${a.q.prompt}</div>
                      <div class="muted-text" style="font-size:0.78rem">You: <strong>${fmtNum(a.guess)}</strong> · Actual: <strong>${fmtNum(a.q.answer)}</strong> (${descAcc(a.guess, a.q.answer)})</div>
                    </div>
                    <span class="mono-num status-done" style="font-weight:800;flex-shrink:0">+${a.pts.toFixed(1)}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        `;
      } else {
        const q = questions[qIdx];
        const lat = revealed ? answers[answers.length - 1] : null;
        const prev = parseNum(rawInput);
        const sliderVal = prev ? Math.max(1, Math.min(12, Math.log10(prev))) : 5;

        let scaleHtml = '';
        if (lat) {
          const cl = Math.max(-1.6, Math.min(1.6, Math.log10(lat.guess / q.answer)));
          const gp = 50 + (cl / 1.6) * 44;
          scaleHtml = `
            <div style="padding:26px 18px 6px">
              <div style="position:relative;height:8px;border-radius:99px;background:var(--surface-subtle)">
                <div style="position:absolute;top:0;bottom:0;background:color-mix(in srgb, var(--tile-present) 45%, transparent);left:${Math.min(50, gp).toFixed(1)}%;width:${Math.abs(gp - 50).toFixed(1)}%"></div>
                <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:14px;height:14px;border-radius:99px;background:var(--tile-correct)"><span style="position:absolute;top:-22px;left:50%;transform:translateX(-50%);font-size:0.72rem;font-weight:700;white-space:nowrap">Actual</span></div>
                <div style="position:absolute;top:50%;left:${gp.toFixed(1)}%;transform:translate(-50%,-50%);width:14px;height:14px;border-radius:99px;background:var(--ink)"><span style="position:absolute;top:-22px;left:50%;transform:translateX(-50%);font-size:0.72rem;font-weight:700;white-space:nowrap">You</span></div>
              </div>
            </div>
          `;
        }

        root.innerHTML = `
          <div class="game-shell game-guessless-v2">
            <div class="gl-icon-bar">${roundTabs}</div>

            <div class="surface-card gl-v2-card anim-card-in">
              <div class="gl-v2-head">
                <span class="gl-v2-cat">${CAT_ICONS[q.category] || '◉'} ${q.category}${q.live ? ' <span class="gl-live-pill">● Live</span>' : ''}</span>
                <span class="mono-num muted-text">Score ${sc}</span>
                <span class="mono-num muted-text">${qIdx + 1}/5</span>
              </div>

              <h2 class="gl-v2-prompt">${q.prompt}</h2>

              ${lat ? `
                <div class="gl-rev-grid">
                  <div class="gl-rev-box"><div class="muted-text" style="font-size:0.74rem">Your Guess</div><div class="mono-num" style="font-weight:800">${fmtNum(lat.guess)}</div></div>
                  <div class="gl-rev-box"><div class="muted-text" style="font-size:0.74rem">Actual</div><div class="mono-num status-done" style="font-weight:800">${fmtNum(q.answer)}</div></div>
                  <div class="gl-rev-box"><div class="muted-text" style="font-size:0.74rem">Points</div><div class="mono-num" style="font-weight:800;color:var(--tile-present)">+${lat.pts.toFixed(1)}</div></div>
                </div>
                ${scaleHtml}
                <div style="font-weight:700;font-size:0.86rem;margin-top:8px">${descAcc(lat.guess, q.answer)}</div>
                <p class="muted-text" style="font-size:0.82rem;margin:4px 0 14px">${q.explanation}</p>
                <button type="button" class="btn-primary" id="gl-next" style="width:100%">${qIdx + 1 >= 5 ? 'See Final Score →' : 'Next Question →'}</button>
              ` : `
                <form id="gl-form">
                  <div class="gl-v2-input-wrap">
                    <input id="gl-in" type="text" inputmode="decimal" autocomplete="off" placeholder="Your estimate in ${q.unit.toLowerCase()}" value="${rawInput.replace(/"/g, '&quot;')}" />
                    <span class="gl-v2-unit">${q.unit}</span>
                  </div>
                  <div class="gl-quick-row">
                    ${['K', 'M', 'B', 'T'].map((s) => `<button type="button" class="gl-chip mono-num" data-suf="${s}">+${s}</button>`).join('')}
                    <button type="button" class="gl-chip" id="gl-clr">Clear</button>
                  </div>
                  <div class="gl-slider-box">
                    <span class="muted-text" style="font-size:0.74rem">Dial</span>
                    <input id="gl-slider" type="range" min="1" max="12" step="0.05" value="${sliderVal.toFixed(2)}" />
                    <span id="gl-prev" class="mono-num muted-text" style="font-size:0.76rem;min-width:66px;text-align:right">${prev !== null ? fmtCompact(prev) : '—'}</span>
                  </div>
                </form>
              `}
            </div>

            ${!lat ? `
              <div class="gl-v2-action-row">
                <button type="button" class="gl-calc-toggle ${calcOpen ? 'active' : ''}" id="gl-calc-btn" title="Fermi Calculator">🖩</button>
                <button type="button" class="gl-v2-guess-btn" id="gl-submit-btn">Guess</button>
              </div>
              ${calcOpen ? `
                <div class="surface-card gl-calc-pop anim-card-in">
                  <div class="gl-calc-disp mono-num" id="gl-calc-disp">${calcExpr || '0'}</div>
                  <div class="gl-calc-grid">
                    ${['7','8','9','÷','4','5','6','×','1','2','3','−','0','.','C','+'].map((k) => `<button type="button" class="gl-calc-key" data-ck="${k}">${k}</button>`).join('')}
                  </div>
                  <div style="display:flex;gap:8px;margin-top:8px">
                    <button type="button" class="btn-secondary btn-sm" style="flex:1" id="gl-calc-eq">=</button>
                    <button type="button" class="btn-primary btn-sm" style="flex:1" id="gl-calc-use">Use Result →</button>
                  </div>
                </div>
              ` : ''}
            ` : ''}

            <div class="game-toolbar" style="justify-content:center;margin-top:10px">
              <div class="mode-pills">
                <button type="button" class="pill-btn ${mode === 'daily' ? 'active' : ''}" id="gl-daily">Daily · ${global.LessStore.formatDisplayDate(activeDateKey())}</button>
                <button type="button" class="pill-btn ${mode === 'unlimited' ? 'active' : ''}" id="gl-prac">Practice</button>
              </div>
            </div>
          </div>
        `;
      }

      const db = root.querySelector('#gl-daily'); if (db) db.onclick = loadDaily;
      const pb = root.querySelector('#gl-prac'); if (pb) pb.onclick = startPractice;
      const fm = root.querySelector('#gl-form');
      const inp = root.querySelector('#gl-in');
      const syncPrev = () => {
        const p = parseNum(rawInput);
        const pv = root.querySelector('#gl-prev');
        const sl = root.querySelector('#gl-slider');
        if (pv) pv.textContent = p !== null ? fmtCompact(p) : '—';
        if (sl && p !== null) sl.value = Math.max(1, Math.min(12, Math.log10(p))).toFixed(2);
      };
      if (fm && inp) {
        const isCoarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        if (window.innerWidth > 640 && !calcOpen && !isCoarse) inp.focus({ preventScroll: true });
        inp.oninput = (e) => { rawInput = e.target.value; syncPrev(); };
        fm.onsubmit = (e) => { e.preventDefault(); submit(); };
        root.querySelectorAll('[data-suf]').forEach((b) => {
          b.onclick = () => {
            if (global.LessFX) global.LessFX.play('tap');
            const base = rawInput.trim().replace(/[kmbtKMBT]+$/, '') || '1';
            rawInput = base + b.dataset.suf.toLowerCase();
            inp.value = rawInput;
            syncPrev();
          };
        });
        const clr = root.querySelector('#gl-clr');
        if (clr) clr.onclick = () => { rawInput = ''; inp.value = ''; syncPrev(); };
        const sl = root.querySelector('#gl-slider');
        if (sl) sl.oninput = (e) => {
          const val = Math.pow(10, parseFloat(e.target.value));
          const rounded = val >= 100 ? Number(val.toPrecision(2)) : Math.round(val);
          rawInput = fmtCompact(rounded).toLowerCase();
          inp.value = rawInput;
          const pv = root.querySelector('#gl-prev');
          if (pv) pv.textContent = fmtCompact(rounded);
        };
      }
      const sb = root.querySelector('#gl-submit-btn'); if (sb) sb.onclick = submit;
      const cb = root.querySelector('#gl-calc-btn'); if (cb) cb.onclick = () => { if (global.LessFX) global.LessFX.play('tap'); calcOpen = !calcOpen; render(); };
      root.querySelectorAll('[data-ck]').forEach((b) => {
        b.onclick = () => {
          const k = b.dataset.ck;
          if (k === 'C') calcExpr = '';
          else calcExpr += k;
          const d = root.querySelector('#gl-calc-disp');
          if (d) d.textContent = calcExpr || '0';
        };
      });
      const ceq = root.querySelector('#gl-calc-eq');
      if (ceq) ceq.onclick = () => {
        const v = evalCalc(calcExpr);
        if (v !== null) { calcExpr = String(Number(v.toFixed(4))); const d = root.querySelector('#gl-calc-disp'); if (d) d.textContent = calcExpr; }
      };
      const cuse = root.querySelector('#gl-calc-use');
      if (cuse) cuse.onclick = () => {
        const v = evalCalc(calcExpr);
        if (v !== null && v > 0) { rawInput = String(Math.round(v)); calcOpen = false; render(); }
      };
      const nx = root.querySelector('#gl-next');
      if (nx) nx.onclick = () => {
        if (qIdx + 1 >= 5) {
          finished = true;
          revealed = false;
          if (totalScore() >= 65 && global.LessFX) { global.LessFX.play('win'); global.LessFX.confetti(); }
        } else {
          qIdx++;
          revealed = false;
        }
        render();
      };
      const cp = root.querySelector('#gl-copy');
      if (cp) cp.onclick = () => {
        if (ctx.copyText) ctx.copyText(`.whatdagame Guessless ${sc}/100.0\n${answers.map((a) => (a.pts >= 17 ? '🟩' : a.pts >= 11 ? '🟨' : a.pts >= 5 ? '🟧' : '🟥')).join('')}`);
      };
      const ag = root.querySelector('#gl-again'); if (ag) ag.onclick = startPractice;
    }

    return {
      mount(el, c) {
        root = el;
        ctx = c || {};
        loadDaily();
      },
      unmount() { root = null; }
    };
  }

  global.GuesslessGame = createGuesslessGame;
})(window);
