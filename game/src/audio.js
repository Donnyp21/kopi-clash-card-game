// audio.js — tiny WebAudio warung sounds, synthesized, no files:
// glass clink on play, coin-ish ding on combo, low thud on damage,
// a little pentatonic flourish on victory. Muted until first input.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur = 0.12, type = 'sine', gain = 0.08, when = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch { /* sound is garnish, never a crash */ }
}

export const sfx = {
  play() { tone(1240, 0.09, 'triangle', 0.06); tone(1860, 0.07, 'sine', 0.04, 0.03); },
  hurt() { tone(140, 0.18, 'sawtooth', 0.07); tone(90, 0.22, 'sine', 0.09, 0.02); },
  combo() { [880, 1174, 1568].forEach((f, i) => tone(f, 0.14, 'triangle', 0.07, i * 0.07)); },
  heal() { tone(660, 0.16, 'sine', 0.06); tone(990, 0.2, 'sine', 0.05, 0.09); },
  draw() { tone(520, 0.06, 'triangle', 0.035); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.24, 'triangle', 0.08, i * 0.11)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.26, 'sine', 0.07, i * 0.14)); },
};
