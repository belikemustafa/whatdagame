/**
 * LessFX — Immersive Web Audio UI sound design, subtle mobile haptics,
 * floating celebration callouts, and 60fps Canvas Confetti engine.
 */
(function (global) {
  let audioCtx = null;
  let soundEnabled = true;
  let goodStreak = 0;
  let lastGoodAt = 0;

  try {
    const saved = global.localStorage.getItem('lessgames_sfx');
    if (saved !== null) soundEnabled = saved === '1';
  } catch (_) {}

  function vibrate(pattern) {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (_) {}
  }

  function ensureCtx() {
    if (!audioCtx) {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function isSoundOn() {
    return soundEnabled;
  }

  function toggleSound() {
    soundEnabled = !soundEnabled;
    try { global.localStorage.setItem('lessgames_sfx', soundEnabled ? '1' : '0'); } catch (_) {}
    if (soundEnabled) play('pop');
    return soundEnabled;
  }

  function play(type) {
    // Tactile mobile haptics (even if sound is muted)
    if (type === 'tap') vibrate(6);
    else if (type === 'good') vibrate([10, 24, 14]);
    else if (type === 'bad') vibrate([24, 22, 24]);
    else if (type === 'win') vibrate([16, 30, 16, 30, 28]);

    if (!soundEnabled) return;
    const ac = ensureCtx();
    if (!ac) return;
    const now = ac.currentTime;

    const tone = (freq, start, dur, wave = 'sine', vol = 0.08, endFreq = null) => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = wave;
      o.frequency.setValueAtTime(freq, start);
      if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, start + dur);
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(vol, start + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, start + dur);
      o.connect(g);
      g.connect(ac.destination);
      o.start(start);
      o.stop(start + dur + 0.02);
    };

    if (type === 'tap') {
      tone(540, now, 0.038, 'triangle', 0.048, 390);
    } else if (type === 'pop') {
      tone(440, now, 0.075, 'sine', 0.068, 660);
    } else if (type === 'good') {
      const t = Date.now();
      goodStreak = t - lastGoodAt < 9000 ? Math.min(6, goodStreak + 1) : 0;
      lastGoodAt = t;
      const mult = Math.pow(1.06, goodStreak);
      tone(523.25 * mult, now, 0.11, 'sine', 0.08);
      tone(659.25 * mult, now + 0.065, 0.15, 'triangle', 0.08);
    } else if (type === 'bad') {
      goodStreak = 0;
      tone(220, now, 0.14, 'sawtooth', 0.042, 155);
    } else if (type === 'win') {
      goodStreak = 0;
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        tone(f, now + i * 0.068, 0.28, i === 4 ? 'sine' : 'triangle', 0.085);
      });
    }
  }

  function burst(label = 'SOLVED!') {
    const el = document.createElement('div');
    el.className = 'fx-burst-pill';
    el.textContent = label;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1250);
  }

  function confetti(burstCount = 86) {
    let canvas = document.getElementById('less-confetti-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'less-confetti-canvas';
      canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:95;';
      document.body.appendChild(canvas);
    }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = window.innerWidth;
    const H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#46b932', '#e5b822', '#e53935', '#7aa2f7', '#2aa198', '#c59cf2'];
    const parts = Array.from({ length: burstCount }, (_, i) => {
      const fromSide = i % 3 === 0 ? 0.22 : i % 3 === 1 ? 0.5 : 0.78;
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
      const speed = 6.5 + Math.random() * 10.5;
      return {
        x: W * (fromSide + (Math.random() - 0.5) * 0.14),
        y: H * 0.52,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.5,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.26,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1
      };
    });

    function frame() {
      ctx.clearRect(0, 0, W, H);
      let alive = 0;
      for (const p of parts) {
        if (p.life <= 0) continue;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.25;
        p.vx *= 0.99;
        p.rot += p.vr;
        p.life -= 0.013;
        if (p.life > 0 && p.y < H + 30) {
          alive++;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      }
      if (alive > 0) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, W, H);
    }
    requestAnimationFrame(frame);
  }

  global.LessFX = { isSoundOn, toggleSound, play, confetti, burst, vibrate };
})(window);
