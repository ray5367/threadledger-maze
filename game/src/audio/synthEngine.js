// All sound is synthesised with WebAudio: thread plucks, gate clanks, warden
// drones and a slow ink-and-gold ambient pad. No audio files, M mutes.
let ctx = null;
let muted = false;
let ambientNodes = null;
function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  if (muted || !ensure()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}
export const sfx = {
  step(streak) { tone(520 + Math.min(streak, 40) * 9, 0.07, 'triangle', 0.035); },
  backtrack() { tone(220, 0.12, 'sawtooth', 0.03, 160); },
  bump() { tone(110, 0.08, 'square', 0.04); },
  locked() { tone(180, 0.15, 'square', 0.05); tone(140, 0.2, 'square', 0.05, null, 0.1); },
  gate() { tone(90, 0.4, 'sawtooth', 0.07, 60); tone(660, 0.3, 'triangle', 0.06, null, 0.12); },
  relic() { [880, 1174, 1568].forEach((f, i) => tone(f, 0.22, 'sine', 0.07, null, i * 0.07)); },
  banish() { tone(1200, 0.5, 'sawtooth', 0.06, 120); },
  caught() { tone(392, 0.5, 'sawtooth', 0.09, 98); tone(196, 0.7, 'triangle', 0.09, 65, 0.08); },
  exit() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.08, null, i * 0.1)); },
  tick() { tone(980, 0.05, 'square', 0.025); },
  ui() { tone(740, 0.06, 'triangle', 0.04); },
};
export function startAmbient() {
  if (muted || ambientNodes || !ensure()) return;
  const gain = ctx.createGain(); gain.gain.value = 0.018;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
  const oscs = [110, 164.8, 220].map((f) => {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
    o.connect(filter); o.start(); return o;
  });
  filter.connect(gain).connect(ctx.destination);
  ambientNodes = { gain, oscs };
}
export function toggleMute() {
  muted = !muted;
  if (ambientNodes) ambientNodes.gain.gain.value = muted ? 0 : 0.018;
  return muted;
}
export const isMuted = () => muted;
