// audio.js — tiny synthesized kitchen sounds via WebAudio.
// No audio files, no network: every blip is generated on the spot.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}
export function isMuted() {
  return muted;
}

function ensureContext() {
  if (ctx) return ctx;
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, dur, type, gainValue, slideTo) {
  const ac = ensureContext();
  if (!ac || muted) return;
  if (ac.state === 'suspended') ac.resume();
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  gain.gain.setValueAtTime(gainValue || 0.08, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

const SOUNDS = {
  plop: () => tone(220, 0.18, 'sine', 0.1, 90),
  action: () => tone(520, 0.1, 'triangle', 0.07, 700),
  power: () => { tone(392, 0.22, 'triangle', 0.08); setTimeout(() => tone(587, 0.26, 'triangle', 0.08), 90); },
  serve: () => { tone(660, 0.16, 'triangle', 0.1); setTimeout(() => tone(880, 0.3, 'triangle', 0.1), 110); },
  hurt: () => tone(160, 0.22, 'sawtooth', 0.06, 80),
  deny: () => tone(140, 0.12, 'square', 0.04),
  victory: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.09), i * 120)),
  coin: () => tone(1180, 0.12, 'square', 0.04, 1560),
};

export function playSound(name) {
  if (muted) return;
  const fn = SOUNDS[name];
  if (fn) {
    try {
      fn();
    } catch (err) {
      // Audio is decoration; never break the game for it.
    }
  }
}
