// Tiny WebAudio synth: no audio files, every sound is generated.
let ctx = null;
let muted = false;
export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }
function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type, vol, slideTo, delay) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + (delay || 0);
  const o = c.createOscillator(); const g = c.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(vol || 0.12, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(c.destination);
  o.start(t0); o.stop(t0 + dur + 0.02);
}
function noise(dur, vol, freq, delay) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + (delay || 0);
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 900;
  const g = c.createGain(); g.gain.setValueAtTime(vol || 0.1, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f); f.connect(g); g.connect(c.destination);
  src.start(t0);
}
export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.06); },
  draw() { noise(0.09, 0.05, 2400); },
  play() { tone(440, 0.1, 'triangle', 0.09, 660); noise(0.07, 0.04, 1800); },
  hit() { noise(0.14, 0.16, 500); tone(150, 0.14, 'square', 0.07, 70); },
  bigHit() { noise(0.25, 0.2, 320); tone(110, 0.3, 'sawtooth', 0.1, 45); },
  block() { tone(320, 0.12, 'triangle', 0.1, 210); noise(0.06, 0.05, 1200); },
  hurt() { tone(220, 0.18, 'sawtooth', 0.09, 110); },
  burn() { noise(0.3, 0.1, 700); },
  poison() { tone(520, 0.22, 'sine', 0.08, 240); },
  heal() { tone(523, 0.16, 'sine', 0.09); tone(784, 0.22, 'sine', 0.09, null, 0.1); },
  gold() { tone(988, 0.09, 'square', 0.05); tone(1319, 0.16, 'square', 0.05, null, 0.07); },
  power() { tone(392, 0.18, 'triangle', 0.1); tone(587, 0.24, 'triangle', 0.1, null, 0.1); },
  death() { tone(330, 0.4, 'sawtooth', 0.1, 55); noise(0.35, 0.12, 400); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.11, null, i * 0.13)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.1, null, i * 0.16)); },
  turn() { tone(587, 0.09, 'triangle', 0.07, 880); },
  error() { tone(180, 0.12, 'square', 0.06, 140); },
};
