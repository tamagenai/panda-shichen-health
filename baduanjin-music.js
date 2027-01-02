// 中国风五声音阶二胡轻音乐伴奏引擎（Web Audio API，离线可用、柔和揉弦与滑音）

window.ErhuMusicPlayer = (function () {
  let ctx = null;
  let masterGain = null;
  let isPlaying = false;
  let volume = 0.28; // 0.0 - 1.0 (soft background level under voice)
  let timerId = null;
  let noteIndex = 0;

  // D 宫五声音阶 (D, E, F#, A, B) 经典二胡定弦 (D4 - A4) 舒缓旋律
  // [频率Hz, 拍数(秒), 是否滑音进入]
  const MELODY = [
    [293.66, 2.2, false], // D4
    [329.63, 1.4, true],  // E4
    [369.99, 2.4, true],  // F#4
    [440.00, 3.0, true],  // A4
    [493.88, 1.6, true],  // B4
    [440.00, 2.6, true],  // A4
    [369.99, 1.8, true],  // F#4
    [329.63, 2.8, true],  // E4

    [440.00, 2.2, false], // A4
    [493.88, 1.6, true],  // B4
    [587.33, 3.0, true],  // D5
    [493.88, 1.8, true],  // B4
    [440.00, 2.4, true],  // A4
    [369.99, 2.2, true],  // F#4
    [329.63, 1.6, true],  // E4
    [293.66, 3.4, true],  // D4

    [369.99, 2.0, false], // F#4
    [440.00, 1.8, true],  // A4
    [587.33, 2.4, true],  // D5
    [659.25, 2.6, true],  // E5
    [587.33, 2.0, true],  // D5
    [493.88, 2.2, true],  // B4
    [440.00, 3.2, true],  // A4

    [369.99, 1.8, false], // F#4
    [329.63, 1.8, true],  // E4
    [293.66, 2.4, true],  // D4
    [329.63, 1.6, true],  // E4
    [369.99, 2.2, true],  // F#4
    [293.66, 3.6, true],  // D4
  ];

  let prevFreq = 293.66;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = volume * 0.45;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    return true;
  }

  function playErhuNote(freq, dur, glide) {
    if (!ctx || !isPlaying) return;
    const now = ctx.currentTime;

    // 1. Bowed string core (sawtooth + soft triangle)
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'triangle';

    // Subtle portamento (二胡滑音)
    if (glide && prevFreq) {
      osc1.frequency.setValueAtTime(prevFreq, now);
      osc1.frequency.exponentialRampToValueAtTime(freq, now + 0.22);
      osc2.frequency.setValueAtTime(prevFreq, now);
      osc2.frequency.exponentialRampToValueAtTime(freq, now + 0.22);
    } else {
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq, now);
    }
    prevFreq = freq;

    // 2. Expressive Erhu vibrato (揉弦 ~5.2Hz, delayed gentle onset)
    const vibOsc = ctx.createOscillator();
    const vibGain = ctx.createGain();
    vibOsc.frequency.setValueAtTime(5.1, now);
    vibGain.gain.setValueAtTime(0.0, now);
    vibGain.gain.linearRampToValueAtTime(freq * 0.011, now + Math.min(0.6, dur * 0.4));
    vibOsc.connect(vibGain);
    vibGain.connect(osc1.frequency);
    vibGain.connect(osc2.frequency);

    // 3. Erhu wooden/python-skin resonant body filter
    const bodyFilter = ctx.createBiquadFilter();
    bodyFilter.type = 'bandpass';
    bodyFilter.frequency.setValueAtTime(1050, now);
    bodyFilter.Q.setValueAtTime(1.4, now);

    const warmthFilter = ctx.createBiquadFilter();
    warmthFilter.type = 'lowpass';
    warmthFilter.frequency.setValueAtTime(2200, now);

    // 4. Soft bow-swell envelope
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.32, now + Math.min(0.45, dur * 0.25));
    env.gain.setValueAtTime(0.28, now + Math.max(0.5, dur - 0.55));
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.12);

    // 5. Gentle stereo-like echo (space)
    const delay = ctx.createDelay();
    delay.delayTime.value = 0.28;
    const delayGain = ctx.createGain();
    delayGain.gain.value = 0.22;

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.5;

    osc1.connect(bodyFilter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(bodyFilter);

    bodyFilter.connect(warmthFilter);
    warmthFilter.connect(env);

    env.connect(masterGain);
    env.connect(delay);
    delay.connect(delayGain);
    delayGain.connect(masterGain);

    // 6. Soft companion Guzheng-like plucked harmonic on phrase starts
    if (!glide) {
      const padOsc = ctx.createOscillator();
      const padEnv = ctx.createGain();
      padOsc.type = 'sine';
      padOsc.frequency.setValueAtTime(freq / 2, now);
      padEnv.gain.setValueAtTime(0.0001, now);
      padEnv.gain.linearRampToValueAtTime(0.14, now + 0.08);
      padEnv.gain.exponentialRampToValueAtTime(0.0001, now + Math.min(3.5, dur * 1.4));
      padOsc.connect(padEnv);
      padEnv.connect(masterGain);
      padOsc.start(now);
      padOsc.stop(now + Math.min(3.6, dur * 1.45));
    }

    osc1.start(now);
    osc2.start(now);
    vibOsc.start(now);

    const stopAt = now + dur + 0.18;
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    vibOsc.stop(stopAt);
  }

  function scheduleNext() {
    if (!isPlaying) return;
    const [freq, dur, glide] = MELODY[noteIndex % MELODY.length];
    noteIndex = (noteIndex + 1) % MELODY.length;
    playErhuNote(freq, dur, glide);
    timerId = setTimeout(scheduleNext, Math.round(dur * 940));
  }

  function start() {
    if (isPlaying) return true;
    if (!ensureContext()) return false;
    isPlaying = true;
    scheduleNext();
    return true;
  }

  function stop() {
    isPlaying = false;
    if (timerId) {
      clearTimeout(timerId);
      timerId = null;
    }
  }

  function toggle() {
    if (isPlaying) {
      stop();
      return false;
    }
    return start();
  }

  function setVolume(v) {
    volume = Math.max(0, Math.min(1, Number(v)));
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(volume * 0.45, ctx.currentTime, 0.08);
    }
  }

  function getVolume() {
    return volume;
  }

  function getIsPlaying() {
    return isPlaying;
  }

  return {
    start,
    stop,
    toggle,
    setVolume,
    getVolume,
    getIsPlaying,
  };
})();
