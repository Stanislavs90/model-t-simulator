// Starts the sound engine and passes it the live numbers.
let ctx, node, gain, dsp, last = {}; export const audio = { on: false };
export async function soundOn(v) {
  audio.on = v; if (!v) { if (gain) gain.gain.setTargetAtTime(0, ctx.currentTime, .05); return; }
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)(); gain = ctx.createGain(); gain.gain.value = 0; const cp = ctx.createDynamicsCompressor(); gain.connect(cp); cp.connect(ctx.destination); const p = ctx.resume();
    try { await ctx.audioWorklet.addModule(new URL('dsp.js', import.meta.url)); node = new AudioWorkletNode(ctx, 'engine-dsp', { outputChannelCount: [2] }); }
    catch { dsp = new window.EngineDSP(ctx.sampleRate); node = ctx.createScriptProcessor(1024, 0, 2); node.onaudioprocess = e => dsp.run(e.outputBuffer.getChannelData(0), e.outputBuffer.getChannelData(1)); }
    node.connect(gain); if (last.kind) send(last); await p;
  }
  ctx.resume(); gain.gain.setTargetAtTime(audio.on ? audio.vol ?? .8 : 0, ctx.currentTime, .08);
}
export function volume(v) { audio.vol = v; if (gain && audio.on) gain.gain.setTargetAtTime(v, ctx.currentTime, .05); }
const send = m => { if (dsp) dsp.set(m); else node?.port.postMessage(m); };
export function voice(m) { last = { ...last, ...m }; if (node) send(m); }
document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (audio.on) ctx.resume(); });
// One-off sounds: horn, grinding gears, hand crank.
export function blip(kind) {
  if (!ctx || !audio.on) return; const t = ctx.currentTime, g = ctx.createGain(); g.connect(ctx.destination); g.gain.setValueAtTime(0, t);
  if (kind === 'grind' || kind === 'crank') { const n = ctx.createBufferSource(), L = kind === 'grind' ? .4 : .75, b = ctx.createBuffer(1, ctx.sampleRate * L, ctx.sampleRate), d = b.getChannelData(0), r = kind === 'grind' ? 95 : 9; for (let i = 0; i < d.length; i++) { const k = i / ctx.sampleRate * r % 1; d[i] = (Math.random() * 2 - 1) * Math.exp(-k * (kind === 'grind' ? 3 : 14)); } n.buffer = b; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = kind === 'grind' ? 2300 : 700; f.Q.value = 1.2; n.connect(f); f.connect(g); g.gain.setValueAtTime(kind === 'grind' ? .5 : .6, t); n.start(); return; }
  const o = ctx.createOscillator(), f = ctx.createBiquadFilter(); o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.value = 1100; o.connect(f); f.connect(g);
  if (kind === 'ahooga') { o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(620, t + .22); o.frequency.setValueAtTime(620, t + .75); o.frequency.exponentialRampToValueAtTime(170, t + 1.15); g.gain.linearRampToValueAtTime(.5, t + .05); g.gain.setValueAtTime(.5, t + .8); g.gain.linearRampToValueAtTime(0, t + 1.2); o.start(t); o.stop(t + 1.25); }
  else { o.type = 'square'; o.frequency.value = 118; f.frequency.value = 850; g.gain.linearRampToValueAtTime(.45, t + .02); g.gain.setValueAtTime(.45, t + .5); g.gain.linearRampToValueAtTime(0, t + .56); o.start(t); o.stop(t + .6); }
}
