// Tiny WebAudio synth: no audio files, every sound is a few oscillators.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    ctx = new AudioCtor();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, length, type = 'sine', volume = 0.16) {
  const audio = ensureContext();
  if (!audio || muted) return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  const at = audio.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(at);
  osc.stop(at + length + 0.05);
}

export function playFind(streak) {
  const base = 660 * Math.pow(1.059, Math.min(streak, 8));
  tone(base, 0, 0.16, 'sine', 0.2);
  tone(base * 1.5, 0.07, 0.22, 'sine', 0.18);
  tone(base * 2, 0.14, 0.3, 'triangle', 0.12);
}

export function playWrong() {
  tone(160, 0, 0.18, 'square', 0.07);
  tone(120, 0.05, 0.22, 'square', 0.06);
}

export function playHint() {
  tone(880, 0, 0.14, 'triangle', 0.14);
  tone(1174, 0.1, 0.2, 'triangle', 0.12);
}

export function playTick() {
  tone(1046, 0, 0.06, 'sine', 0.07);
}

export function playWin() {
  [523, 659, 784, 1046, 784, 1046].forEach((freq, i) => tone(freq, i * 0.13, 0.34, 'triangle', 0.17));
}

export function playLose() {
  [392, 349, 311, 261].forEach((freq, i) => tone(freq, i * 0.18, 0.32, 'sine', 0.14));
}
