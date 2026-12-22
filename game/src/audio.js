// Tiny synthesized sound design — no audio files, everything is WebAudio.
// Rain is filtered noise, the clock ticks, locks clunk with a low sine thump
// plus a metallic partial. The context is created on the first user gesture.

let ctx = null;
let rainNodes = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  startRain();
  return ctx;
}

function startRain() {
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02; // brown-ish
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 900;
  const gain = ctx.createGain(); gain.gain.value = 0.035;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start();
  rainNodes = { src, gain };
}

function tone(freq, { type = 'sine', dur = 0.15, gain = 0.12, at = 0, slide = null } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ dur = 0.08, gain = 0.1, freq = 2000, at = 0 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + at;
  const len = Math.max(1, (ctx.sampleRate * dur) | 0);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.value = freq; filter.Q.value = 1.2;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t0);
}

const SOUNDS = {
  soft: () => tone(520, { type: 'triangle', dur: 0.07, gain: 0.04 }),
  pickup: () => { tone(880, { type: 'triangle', dur: 0.12, gain: 0.07 }); tone(1318, { type: 'triangle', dur: 0.18, gain: 0.06, at: 0.07 }); },
  beep: () => tone(1046, { type: 'square', dur: 0.06, gain: 0.025 }),
  buzz: () => tone(138, { type: 'sawtooth', dur: 0.22, gain: 0.05 }),
  drawer: () => { noiseBurst({ dur: 0.25, gain: 0.06, freq: 500 }); tone(196, { dur: 0.2, gain: 0.05, at: 0.05 }); },
  screw: () => { for (let i = 0; i < 4; i++) noiseBurst({ dur: 0.05, gain: 0.05, freq: 3200, at: i * 0.11 }); },
  dial: () => noiseBurst({ dur: 0.03, gain: 0.045, freq: 2600 }),
  dialLock: () => { tone(740, { type: 'triangle', dur: 0.1, gain: 0.08 }); noiseBurst({ dur: 0.05, gain: 0.07, freq: 1800 }); },
  tick: () => { noiseBurst({ dur: 0.03, gain: 0.06, freq: 4000 }); noiseBurst({ dur: 0.03, gain: 0.05, freq: 3400, at: 0.5 }); },
  rain: () => { if (rainNodes) { rainNodes.gain.gain.linearRampToValueAtTime(0.07, ctx.currentTime + 0.4); rainNodes.gain.gain.linearRampToValueAtTime(0.035, ctx.currentTime + 2.2); } },
  hint: () => { tone(659, { type: 'sine', dur: 0.25, gain: 0.05 }); tone(988, { type: 'sine', dur: 0.35, gain: 0.04, at: 0.12 }); },
  unlock: () => {
    tone(98, { dur: 0.35, gain: 0.16, slide: 65 });
    noiseBurst({ dur: 0.09, gain: 0.1, freq: 1400, at: 0.02 });
    tone(1568, { type: 'triangle', dur: 0.4, gain: 0.05, at: 0.06 });
    tone(2093, { type: 'triangle', dur: 0.5, gain: 0.035, at: 0.13 });
  },
  win: () => {
    [392, 494, 587, 784, 988].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.9, gain: 0.06, at: i * 0.14 }));
    tone(98, { dur: 0.6, gain: 0.12, slide: 65 });
    noiseBurst({ dur: 0.4, gain: 0.05, freq: 700, at: 0.1 });
  },
};

export function play(name) {
  if (!ctx) return;
  const fn = SOUNDS[name] || SOUNDS.soft;
  try { fn(); } catch { /* sound must never break the game */ }
}
