// Tiny synthesized soundscape: no audio files, everything is oscillators.
// The context is created on the first user gesture, as browsers require.

let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensure();
  if (!ac || muted) return;
  const o = ac.createOscillator();
  const g = ac.createGain();
  const start = ac.currentTime + at;
  o.type = type;
  o.frequency.setValueAtTime(freq, start);
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(gain, start + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(ac.destination);
  o.start(start);
  o.stop(start + dur + 0.05);
}

export function sfxFound(streak = 0) {
  const base = 660 + Math.min(streak, 6) * 55;
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.3, 'sine', 0.16);
  tone(base * 2, 0.14, 0.34, 'triangle', 0.1);
}

export function sfxMiss() {
  tone(196, 0, 0.22, 'triangle', 0.14);
  tone(147, 0.09, 0.3, 'triangle', 0.12);
}

export function sfxHint() {
  tone(1175, 0, 0.18, 'sine', 0.1);
  tone(1568, 0.1, 0.26, 'sine', 0.1);
}

export function sfxWin() {
  [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.42, 'triangle', 0.16));
}

export function sfxClick() {
  tone(880, 0, 0.08, 'sine', 0.07);
}
