// garden-sound.js — synthesized WebAudio sounds only: no audio files, no
// network. A tiny blip synth plus a soft plucked melody loop.

let ctx = null;
let musicTimer = null;
let muted = false;

function audio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

export const gardenSound = {
  plant() { tone(420, 0.12, 'triangle', 0.16); tone(640, 0.1, 'triangle', 0.1, 0.06); },
  water() { tone(900, 0.25, 'sine', 0.1, 0, 300); tone(1200, 0.18, 'sine', 0.06, 0.08, 500); },
  harvest() { tone(523, 0.1, 'triangle', 0.18); tone(659, 0.1, 'triangle', 0.18, 0.07); tone(784, 0.16, 'triangle', 0.18, 0.14); },
  coin() { tone(988, 0.09, 'square', 0.07); tone(1319, 0.14, 'square', 0.07, 0.07); },
  weed() { tone(300, 0.12, 'sawtooth', 0.08, 0, 180); },
  pest() { tone(220, 0.1, 'square', 0.08); tone(180, 0.12, 'square', 0.08, 0.08); },
  error() { tone(160, 0.16, 'sawtooth', 0.09, 0, 110); },
  dawn() { tone(392, 0.14, 'triangle', 0.12); tone(523, 0.14, 'triangle', 0.12, 0.1); tone(659, 0.2, 'triangle', 0.12, 0.2); },
  click() { tone(700, 0.05, 'triangle', 0.08); },
};

const MELODY = [523, 659, 784, 659, 880, 784, 659, 523, 587, 659, 587, 523, 440, 523, 587, 659];
export function startGardenMusic() {
  if (musicTimer) return;
  let step = 0;
  musicTimer = setInterval(() => {
    if (muted) return;
    tone(MELODY[step % MELODY.length], 0.5, 'sine', 0.035);
    step++;
  }, 420);
}
export function stopGardenMusic() {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}
