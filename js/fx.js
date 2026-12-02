/**
 * LessFX — Playful tactile Web Audio UI sound effects and 60fps Canvas Confetti engine.
 */
(function (global) {
  let audioCtx = null;
  let soundEnabled = true;

  try {
    const saved = global.localStorage.getItem('lessgames_sfx');
    if (saved !== null) soundEnabled = saved === '1';
  } catch (_) {}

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
      tone(520, now, 0.045, 'triangle', 0.05, 360);
    } else if (type === 'pop') {
      tone(440, now, 0.075, 'sine', 0.07, 660);
    } else if (type === 'good') {
      tone(523.25, now, 0.11, 'sine', 0.08);
      tone(659.25, now + 0.07, 0.14, 'sine', 0.08);
    } else if (type === 'bad') {
      tone(220, now, 0.14, 'sawtooth', 0.045, 165);
    } else if (type === 'win') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        tone(f, now + i * 0.075, 0.24, 'triangle', 0.09);
      });
    }
  }

  function confetti(burstCount = 70) {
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

    const colors = ['#2B8A56', '#E0A630', '#D94E3B', '#2579B8', '#1D7F7A', '#181816'];
    const parts = Array.from({ length: burstCount }, () => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.45;
      const speed = 6 + Math.random() * 10;
      return {
        x: W * (0.3 + Math.random() * 0.4),
        y: H * 0.45,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.25,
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
        p.vy += 0.26;
        p.vx *= 0.99;
        p.rot += p.vr;
        p.life -= 0.014;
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

  global.LessFX = { isSoundOn, toggleSound, play, confetti };
})(window);
