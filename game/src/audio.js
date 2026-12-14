// Every sound is synthesised live with WebAudio oscillators and filtered
// noise: no audio files, nothing loaded. A soft estuary bed (water, gulls)
// under short cues for cast, splash, bite, reel clicks and the catch chime.

let ctx = null;
let master = null;
let muted = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    startWaterBed();
  } catch { ctx = null; }
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

function noiseBuffer(seconds) {
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

function startWaterBed() {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(4);
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = 0.035;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.016;
  lfo.connect(lfoGain).connect(gain.gain);
  src.connect(filter).connect(gain).connect(master);
  src.start();
  lfo.start();
}

function tone(freq, dur, type, vol, slideTo, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function splashNoise(dur, vol, cutoff) {
  if (!ctx || muted) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(dur);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = cutoff;
  filter.Q.value = 0.8;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  src.connect(filter).connect(gain).connect(master);
  src.start();
}

export const sfx = {
  cast() { splashNoise(0.35, 0.05, 2400); tone(900, 0.3, 'sine', 0.02, 300); },
  plip() { tone(660, 0.14, 'sine', 0.07, 240); splashNoise(0.18, 0.06, 1500); },
  bite() { tone(1180, 0.12, 'triangle', 0.12); tone(1560, 0.16, 'triangle', 0.12, null, 0.09); },
  hook() { tone(520, 0.2, 'square', 0.05, 980); splashNoise(0.3, 0.1, 900); },
  reelTick() { tone(2100, 0.03, 'square', 0.018); },
  strain() { tone(140, 0.22, 'sawtooth', 0.035, 110); },
  snap() { tone(1600, 0.25, 'sawtooth', 0.09, 180); splashNoise(0.4, 0.08, 700); },
  coin() { tone(1320, 0.1, 'sine', 0.08); tone(1760, 0.22, 'sine', 0.08, null, 0.07); },
  catchChime(rare) {
    const notes = rare ? [784, 988, 1175, 1568] : [659, 880, 1108];
    notes.forEach((n, i) => tone(n, 0.42, 'triangle', 0.09, null, i * 0.11));
  },
  bell() { tone(523, 1.4, 'sine', 0.1); tone(1046, 1.1, 'sine', 0.04); tone(1568, 0.7, 'sine', 0.02); },
  buy() { tone(988, 0.12, 'triangle', 0.09); tone(1319, 0.2, 'triangle', 0.09, null, 0.08); },
  deny() { tone(220, 0.18, 'triangle', 0.07, 180); },
  gull() { tone(1450, 0.28, 'sine', 0.025, 980); },
};
