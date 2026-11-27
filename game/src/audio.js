// Gobble Dash — WebAudio synth sound effects. No audio files, no network.
// The context is created lazily on the first user gesture (autoplay policy).
export function createAudio() {
  let ctx = null;
  let muted = false;
  let noiseBuf = null;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq0, freq1, dur, type, gain, when = 0) {
    const c = ensure();
    if (!c || muted) return;
    const t = c.currentTime + when;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq0, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq1), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noise(dur, gain, filterFreq, when = 0) {
    const c = ensure();
    if (!c || muted || !noiseBuf) return;
    const t = c.currentTime + when;
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = filterFreq;
    f.Q.value = 0.8;
    const g = c.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f).connect(g).connect(c.destination);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  return {
    unlock() { ensure(); },
    setMuted(m) { muted = m; },
    isMuted() { return muted; },
    gobble() {
      tone(320, 180, 0.09, 'square', 0.12);
      tone(300, 160, 0.09, 'square', 0.12, 0.1);
      tone(360, 200, 0.12, 'square', 0.12, 0.2);
    },
    jump() { noise(0.18, 0.1, 900); tone(280, 520, 0.14, 'sine', 0.08); },
    corn() { tone(880, 880, 0.07, 'sine', 0.12); tone(1318, 1318, 0.1, 'sine', 0.1, 0.07); },
    dodge() { noise(0.12, 0.08, 2400); },
    throwKnife() { noise(0.22, 0.09, 1800); },
    hit() { tone(160, 60, 0.25, 'sawtooth', 0.16); noise(0.2, 0.12, 300); },
    caught() {
      tone(392, 392, 0.16, 'sawtooth', 0.12);
      tone(311, 311, 0.16, 'sawtooth', 0.12, 0.16);
      tone(233, 150, 0.4, 'sawtooth', 0.14, 0.32);
    },
    escaped() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.18, 'triangle', 0.14, i * 0.13));
    },
    leg() { tone(523, 523, 0.1, 'triangle', 0.1); tone(784, 784, 0.14, 'triangle', 0.1, 0.1); },
    click() { tone(660, 660, 0.05, 'sine', 0.08); },
  };
}
