// The Last Lighthouse — sound: every effect is synthesised with WebAudio,
// no audio files, no network. The context is created lazily on the first
// user gesture (browsers block audio before one); headless play counts too.

let ctx = null;
let master = null;
let muted = false;
let ambienceStarted = false;

/** Call from the first click/keypress; safe to call more than once. */
export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') void ctx.resume();
    startAmbience();
    return;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    startAmbience();
  } catch {
    ctx = null;
  }
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type = 'sine', vol = 0.2, when = 0, slideTo = null) {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, filterFreq, when = 0) {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime + when;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(t0);
}

// A low, looping wash of rain and wind: two detuned noise loops through a
// low-pass filter, so the storm is always there but never in the way.
function startAmbience() {
  if (!ctx || !master || ambienceStarted) return;
  ambienceStarted = true;
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02; // brown-ish, soft
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = 0.05;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start();
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.12); },
  step() { noiseBurst(0.05, 0.05, 900); },
  pickup() { tone(523, 0.12, 'sine', 0.18); tone(784, 0.18, 'sine', 0.16, 0.09); },
  wrong() { tone(220, 0.16, 'square', 0.08); tone(185, 0.22, 'square', 0.08, 0.1); },
  door() { tone(140, 0.5, 'sawtooth', 0.07, 0, 70); noiseBurst(0.4, 0.06, 500); },
  unlock() { tone(880, 0.1, 'triangle', 0.15); tone(1174, 0.16, 'triangle', 0.15, 0.09); },
  pry() { tone(90, 0.35, 'sawtooth', 0.12, 0, 55); noiseBurst(0.3, 0.1, 700, 0.05); },
  gull() { tone(1180, 0.09, 'sine', 0.1, 0, 1500); tone(1450, 0.12, 'sine', 0.09, 0.12, 1100); },
  talk() { tone(392, 0.08, 'triangle', 0.1); tone(330, 0.1, 'triangle', 0.09, 0.07); },
  pour() { noiseBurst(0.5, 0.08, 1400); },
  wipe() { noiseBurst(0.35, 0.09, 2000); },
  strike() { noiseBurst(0.12, 0.14, 3200); tone(1567, 0.2, 'sine', 0.1, 0.05); },
  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.35, 'sine', 0.16, i * 0.13));
  },
  lose() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.14, i * 0.18));
  },
  thunder() { noiseBurst(1.4, 0.16, 180); },
};
