// sound.js — every noise Lantern Tide makes, synthesised live.
// No audio files: WebAudio oscillators and filtered noise only, so the
// game stays a handful of static files that play offline.

let ctx = null;
let master = null;
let muted = false;
let ambienceNodes = null;

export function initSound() {
  if (ctx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
}

export function resumeSound() {
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export function isMuted() { return muted; }

function tone(freq, dur, type, vol, slideTo, delay) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol || 0.2, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, lowpass, delay) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + (delay || 0);
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass || 900;
  const gain = ctx.createGain();
  gain.gain.value = vol || 0.25;
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

export const sfx = {
  castWhoosh() { noiseBurst(0.35, 0.12, 1600); tone(320, 0.3, 'sine', 0.05, 720); },
  splash(big) {
    noiseBurst(big ? 0.5 : 0.28, big ? 0.4 : 0.22, 700);
    tone(big ? 180 : 260, 0.25, 'sine', 0.12, 70);
  },
  nibble() { tone(880, 0.09, 'sine', 0.08, 660); },
  bite() {
    tone(1175, 0.16, 'triangle', 0.22, 880);
    tone(1568, 0.2, 'triangle', 0.16, 1175, 0.07);
    noiseBurst(0.2, 0.2, 900);
  },
  hookSet() { tone(520, 0.14, 'square', 0.1, 940); noiseBurst(0.15, 0.18, 1200); },
  reelClick() { tone(1400 + Math.random() * 300, 0.03, 'square', 0.03); },
  surge() { tone(196, 0.4, 'sawtooth', 0.07, 147); noiseBurst(0.35, 0.14, 500); },
  lineSnap() {
    tone(1600, 0.22, 'sawtooth', 0.16, 220);
    noiseBurst(0.18, 0.25, 2400);
  },
  escape() { tone(660, 0.35, 'sine', 0.12, 330); },
  catchFanfare(rarity) {
    const base = [523, 659, 784, 1047];
    base.forEach((f, i) => tone(f, 0.32, 'triangle', 0.18, null, i * 0.09));
    if (rarity >= 3) {
      [1319, 1568, 2093].forEach((f, i) =>
        tone(f, 0.45, 'sine', 0.16, null, 0.36 + i * 0.1));
    }
    this.splash(true);
  },
  coin() {
    tone(1568, 0.12, 'square', 0.07);
    tone(2093, 0.22, 'square', 0.07, null, 0.07);
  },
  denied() { tone(220, 0.2, 'square', 0.08, 185); },
  uiClick() { tone(740, 0.06, 'sine', 0.06, 620); },
  dayBell() {
    tone(392, 0.9, 'sine', 0.16);
    tone(587, 0.9, 'sine', 0.08, null, 0.02);
    tone(784, 0.7, 'sine', 0.05, null, 0.04);
  },
  gull() { tone(1150, 0.28, 'sawtooth', 0.025, 760); },
};

// A soft loop of filtered noise for waves, started on first input.
export function startAmbience() {
  if (!ctx || ambienceNodes) return;
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.96 + white * 0.04;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = 0.1;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.045;
  lfo.connect(lfoGain).connect(gain.gain);
  src.connect(filter).connect(gain).connect(master);
  src.start();
  lfo.start();
  ambienceNodes = { src, lfo, gain };
}
