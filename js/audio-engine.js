/**
 * Polyphonic Web Audio API synthesizer engine for Songless.
 * Renders distinct timbres (synth, guitar, piano, marimba) + bass + drums
 * with zero external audio dependencies.
 */
(function (global) {
  let ctx = null;
  let activeNodes = [];
  let stopTimer = null;
  let rafId = null;

  const NOTE_MAP = {
    C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5,
    'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11
  };

  function noteToFreq(note) {
    const match = /^([A-G][#b]?)(\d)$/.exec(note);
    if (!match) return 440;
    const semitone = NOTE_MAP[match[1]];
    const octave = parseInt(match[2], 10);
    const midi = (octave + 1) * 12 + semitone;
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function stop() {
    if (stopTimer) {
      clearTimeout(stopTimer);
      stopTimer = null;
    }
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    activeNodes.forEach((n) => {
      try { n.stop(); } catch (_) {}
      try { n.disconnect(); } catch (_) {}
    });
    activeNodes = [];
  }

  function scheduleLeadNote(audioCtx, dest, freq, startTime, dur, timbre) {
    const osc = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();

    if (timbre === 'synth') {
      osc.type = 'sawtooth';
      osc2.type = 'square';
      osc2.detune.value = 7;
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2800, startTime);
      filter.frequency.exponentialRampToValueAtTime(1100, startTime + Math.max(0.08, dur));
      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(0.16, startTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur + 0.06);
    } else if (timbre === 'guitar') {
      osc.type = 'sawtooth';
      osc2.type = 'triangle';
      osc2.detune.value = 4;
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, startTime);
      filter.Q.value = 1.2;
      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(0.22, startTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur + 0.08);
    } else if (timbre === 'marimba') {
      osc.type = 'sine';
      osc2.type = 'triangle';
      osc2.frequency.value = freq * 2;
      filter.type = 'lowpass';
      filter.frequency.value = 3200;
      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(0.24, startTime + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + Math.min(dur + 0.12, 0.45));
    } else {
      // piano
      osc.type = 'triangle';
      osc2.type = 'sine';
      osc2.frequency.value = freq * 2;
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(3400, startTime);
      filter.frequency.exponentialRampToValueAtTime(900, startTime + dur + 0.1);
      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(0.18, startTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur + 0.14);
    }

    osc.frequency.setValueAtTime(freq, startTime);
    if (timbre !== 'marimba' && timbre !== 'piano') {
      osc2.frequency.setValueAtTime(freq, startTime);
    }

    const subGain = audioCtx.createGain();
    subGain.gain.value = timbre === 'marimba' ? 0.15 : 0.45;

    osc.connect(filter);
    osc2.connect(subGain);
    subGain.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(startTime);
    osc2.start(startTime);
    osc.stop(startTime + dur + 0.18);
    osc2.stop(startTime + dur + 0.18);
    activeNodes.push(osc, osc2);
  }

  function scheduleBassNote(audioCtx, dest, freq, startTime, dur) {
    const osc = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);
    filter.type = 'lowpass';
    filter.frequency.value = 380;
    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(0.26, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur + 0.08);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.12);
    activeNodes.push(osc);
  }

  function scheduleKick(audioCtx, dest, startTime) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(135, startTime);
    osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.11);
    gain.gain.setValueAtTime(0.32, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.14);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + 0.16);
    activeNodes.push(osc);
  }

  function scheduleSnare(audioCtx, dest, startTime) {
    const bufferSize = Math.floor(audioCtx.sampleRate * 0.11);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1100;
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.14, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.1);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(startTime);
    noise.stop(startTime + 0.11);
    activeNodes.push(noise);
  }

  function scheduleHat(audioCtx, dest, startTime) {
    const bufferSize = Math.floor(audioCtx.sampleRate * 0.035);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 6500;
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.055, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.03);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(startTime);
    noise.stop(startTime + 0.035);
    activeNodes.push(noise);
  }

  function playSnippet(song, durationSec, onProgress, onComplete) {
    stop();
    const audioCtx = ensureContext();
    if (!audioCtx) {
      if (onComplete) onComplete();
      return;
    }

    const master = audioCtx.createGain();
    master.gain.value = 0.85;
    master.connect(audioCtx.destination);

    const startOffset = audioCtx.currentTime + 0.04;
    const beatDur = 60 / song.bpm;
    const maxBeats = durationSec / beatDur;

    // Schedule lead
    for (const [note, beat, len] of song.lead) {
      if (beat >= maxBeats) continue;
      const noteStart = startOffset + beat * beatDur;
      const clippedLen = Math.min(len, maxBeats - beat) * beatDur;
      if (clippedLen > 0.01) {
        scheduleLeadNote(audioCtx, master, noteToFreq(note), noteStart, clippedLen, song.timbre);
      }
    }

    // Schedule bass
    for (const [note, beat, len] of song.bass) {
      if (beat >= maxBeats) continue;
      const noteStart = startOffset + beat * beatDur;
      const clippedLen = Math.min(len, maxBeats - beat) * beatDur;
      if (clippedLen > 0.01) {
        scheduleBassNote(audioCtx, master, noteToFreq(note), noteStart, clippedLen);
      }
    }

    // Schedule drums
    const totalHalfBeats = Math.ceil(maxBeats * 2);
    for (let hb = 0; hb < totalHalfBeats; hb++) {
      const beat = hb * 0.5;
      if (beat >= maxBeats) break;
      const t = startOffset + beat * beatDur;
      const stepInBar = hb % 8;
      if (song.drumPattern === 'four') {
        if (stepInBar % 2 === 0) scheduleKick(audioCtx, master, t);
        if (stepInBar === 2 || stepInBar === 6) scheduleSnare(audioCtx, master, t);
        if (stepInBar % 2 === 1) scheduleHat(audioCtx, master, t);
      } else if (song.drumPattern === 'hiphop') {
        if (stepInBar === 0 || stepInBar === 3 || stepInBar === 5) scheduleKick(audioCtx, master, t);
        if (stepInBar === 2 || stepInBar === 6) scheduleSnare(audioCtx, master, t);
        scheduleHat(audioCtx, master, t);
      } else {
        if (stepInBar === 0 || stepInBar === 4) scheduleKick(audioCtx, master, t);
        if (stepInBar === 2 || stepInBar === 6) scheduleSnare(audioCtx, master, t);
        scheduleHat(audioCtx, master, t);
      }
    }

    const wallStart = performance.now();
    function tick() {
      const elapsed = (performance.now() - wallStart) / 1000;
      const ratio = Math.min(1, elapsed / durationSec);
      if (onProgress) onProgress(ratio, elapsed);
      if (elapsed < durationSec) {
        rafId = requestAnimationFrame(tick);
      }
    }
    rafId = requestAnimationFrame(tick);

    stopTimer = setTimeout(() => {
      stop();
      if (onProgress) onProgress(0, 0);
      if (onComplete) onComplete();
    }, durationSec * 1000 + 80);
  }

  global.LessAudio = {
    playSnippet,
    stop
  };
})(window);
