// Tiny WebAudio synth for The Drowned Lantern: every sound is generated,
// nothing is loaded. Press M (or the top-bar button) to mute.

let ctx = null;
let muted = false;

export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }

function audioContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo, delay) {
  if (muted) return;
  const ac = audioContext();
  if (!ac) return;
  const t0 = ac.currentTime + (delay || 0);
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain || 0.12, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  playCard() { tone(520, 0.16, 'triangle', 0.10, 980); },
  hit() { tone(160, 0.18, 'sawtooth', 0.16, 55); tone(90, 0.22, 'sine', 0.20, 40); },
  block() { tone(340, 0.14, 'square', 0.07, 240); },
  hurt() { tone(220, 0.25, 'sawtooth', 0.14, 90); },
  poison() { tone(700, 0.3, 'sine', 0.09, 240); },
  coin() { tone(1180, 0.1, 'square', 0.06); tone(1560, 0.16, 'square', 0.06, null, 0.08); },
  heal() { tone(523, 0.22, 'sine', 0.10); tone(659, 0.22, 'sine', 0.10, null, 0.12); tone(784, 0.34, 'sine', 0.10, null, 0.24); },
  power() { tone(392, 0.3, 'triangle', 0.12); tone(587, 0.42, 'triangle', 0.12, null, 0.14); },
  death() { tone(320, 0.6, 'sawtooth', 0.13, 48); },
  victory() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, 'triangle', 0.12, null, i * 0.16)); },
  bell() { tone(196, 1.1, 'sine', 0.20); tone(294, 0.9, 'sine', 0.10); tone(98, 1.3, 'sine', 0.16); },
  click() { tone(760, 0.06, 'triangle', 0.06); },
};
