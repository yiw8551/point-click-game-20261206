// Sound: tiny WebAudio synth effects, no audio files, no network.
// One job: bleeps. Created lazily on the first user gesture.

export function createSound() {
  return {
    ctx: null,
    muted: false,
  };
}

function ensure(s) {
  if (s.muted) return null;
  try {
    if (!s.ctx) s.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (s.ctx.state === 'suspended') void s.ctx.resume();
    return s.ctx;
  } catch {
    return null;
  }
}

function tone(s, freq, dur, type, gain, when, slideTo) {
  const ctx = ensure(s);
  if (!ctx) return;
  const t0 = ctx.currentTime + (when || 0);
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain || 0.12, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playClick(s) {
  tone(s, 660, 0.07, 'triangle', 0.08);
}

export function playPickup(s) {
  tone(s, 523, 0.12, 'sine', 0.12);
  tone(s, 784, 0.18, 'sine', 0.12, 0.09);
}

export function playSuccess(s) {
  [523, 659, 784, 1047].forEach((f, i) => tone(s, f, 0.22, 'sine', 0.11, i * 0.11));
}

export function playCreak(s) {
  tone(s, 180, 0.5, 'sawtooth', 0.05, 0, 90);
}

export function playSquawk(s) {
  tone(s, 1400, 0.12, 'square', 0.05, 0, 900);
  tone(s, 1200, 0.14, 'square', 0.05, 0.13, 800);
}

export function playIgnite(s) {
  const ctx = ensure(s);
  if (!ctx) return;
  // A soft noise burst for the strike, then a warm chord.
  const len = Math.floor(ctx.sampleRate * 0.25);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) * 0.25;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.connect(ctx.destination);
  src.start();
  [392, 494, 587].forEach((f, i) => tone(s, f, 0.9, 'sine', 0.07, 0.15 + i * 0.02));
}
