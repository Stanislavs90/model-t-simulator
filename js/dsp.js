// Engine sound, synthesised sample by sample. Runs in an AudioWorklet, or on the main thread as a fallback.
// Every exhaust pulse is fired at the engine's true crank angle into a model of its exhaust pipes, so a
// cross-plane V8 burbles and an inline-6 sings for the same reason they do in real life.
class EngineDSP {
  constructor(sr) {
    this.sr = sr; this.p = { kind: 'piston', fires: [], rpm: 800, load: 0, boost: 0, sc: 0, two: 0, mrpm: 0, mload: 0, speed: 0, on: 1, steam: 0, srate: 0, horn: 0, roar: 0, whine: 0 }; this.ro = 0; this.wh = 0; this.b1 = 0; this.b2 = 0; this.ck = 0; this.wf = 0; this.wp = 0; this.wa = 0; this.ce = 0; this.cp = 0; this.cl = 0; this.cg = 1; this.hn = 0; this.ht = 0; this.hph = new Float64Array(6); this.pt = 9; this.rpm = 800; this.load = 0; this.mrpm = 0; this.boost = 0; this.speed = 0; this.mload = 0; this.eng = 1;
    this.cyc = 0; this.v = []; this.dl = [new Float32Array(8192), new Float32Array(8192)]; this.w = 0; this.lp = [0, 0]; this.mf = [0, 0, 0, 0]; this.hp = 0; this.hx = 0; this.nz = 0; this.nz2 = 0; this.bov = 0; this.pb = 0; this.ph = new Float64Array(8); this.seed = 1; this.r1 = [0, 0]; this.r2 = [0, 0]; this.tick = 0; this.th = 0;
  }
  set(q) { if (q.horn === 3 && this.p.horn !== 3) this.pt = 0; Object.assign(this.p, q); if (q.fires) { this.v = q.fires.map((f, i) => ({ t: f.t, b: f.b, a: 9, g: 1, d: 1 + ((i * 37) % 11 - 5) * .012 })); } }
  rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 1073741823.5 - 1; }
  osc(i, f) { this.ph[i] += f / this.sr; if (this.ph[i] > 1) this.ph[i] -= Math.floor(this.ph[i]); return Math.sin(6.283185307 * this.ph[i]); }
  run(L, R) {
    const P = this.p, sr = this.sr, n = L.length, k = 1 - Math.exp(-1 / (sr * .03));
    if (P.boost < this.pb - .02 && P.load < .15 && this.pb > .35 && this.bov < .05) this.bov = Math.min(1, this.pb); this.pb = P.boost;
    const D = P.two ? .0036 : .0082, rs = P.two ? 900 : 165, rq = P.two ? .985 : .992, c1 = 2 * rq * Math.cos(6.2832 * rs / sr), c2 = -rq * rq;
    for (let i = 0; i < n; i++) {
      this.rpm += (P.rpm - this.rpm) * k; this.load += (P.load - this.load) * k; this.mrpm += (P.mrpm - this.mrpm) * k; this.boost += (P.boost - this.boost) * k; this.speed += (P.speed - this.speed) * k; this.mload += (P.mload - this.mload) * k; this.eng += ((P.on ? 1 : 0) - this.eng) * k * .3;
      const noise = this.rnd(); this.nz += (noise - this.nz) * .25; this.nz2 += (this.nz - this.nz2) * .06; let a = 0, b = 0, out = 0, outR = 0;
      if (this.eng > .002 && this.v.length) {
        const per = P.two ? 1 : 2, dc = this.rpm / 60 / per / sr, pc = this.cyc; this.cyc += dc; if (this.cyc >= 1) this.cyc -= 1; const open = P.two ? 100 / 360 : 140 / 720, w = .00055 + (P.two ? 14 : 26) / 6 / Math.max(400, this.rpm);
        for (const c of this.v) { const t = (c.t + open) % 1; if (pc < this.cyc ? (t > pc && t <= this.cyc) : (t > pc || t <= this.cyc)) { c.a = 0; c.g = (.3 + .8 * this.load) * (1 + .09 * this.rnd() * (1.3 - this.load)); this.tick = 1; } c.a += 1 / sr; const x = c.a / (w * c.d); if (x < 12) { const e = x * Math.exp(1 - x) * c.g, s = e * (1 + .55 * this.nz * (0.4 + this.load)); if (c.b) b += s; else a += s; } }
        const damp = .16 + .4 * this.load, z = [a, b]; let y0 = 0, y1 = 0;
        for (let q = 0; q < 2; q++) { const dl = this.dl[q], dd = Math.round((D + q * .0007) * sr), y = z[q] + -.62 * this.lp[q]; this.lp[q] += (dl[(this.w - dd) & 8191] - this.lp[q]) * damp; dl[this.w] = y; const r = this.r1[q] * c1 + this.r2[q] * c2 + y * (P.two ? .03 : .012); this.r2[q] = this.r1[q]; this.r1[q] = r; const s = y * .62 + r * (P.two ? .55 : .42); if (q) y1 = s; else y0 = s; }
        this.w = (this.w + 1) & 8191; const f = Math.min(.75, (P.two ? .22 : .055) + .3 * this.load + this.rpm / 60000), m = this.mf; m[0] += (y0 - m[0]) * f; m[1] += (m[0] - m[1]) * f; m[2] += (y1 - m[2]) * f; m[3] += (m[2] - m[3]) * f;
        const mech = this.tick * noise * .05; this.tick *= .994; const intake = this.nz2 * (.4 + this.load * 2.2) * Math.min(1, this.rpm / 5000) * (.6 + .4 * Math.sin(6.2832 * this.cyc * this.v.length));
        const g = this.eng * (.8 + .5 * this.load); out = (m[1] * .8 + m[3] * .5 + intake + mech) * g; outR = (m[3] * .8 + m[1] * .5 + intake + mech) * g;
        if (P.sc) { const fr = this.rpm / 60 * 1.38 * 6; const s = (this.osc(0, fr) + .5 * this.osc(1, fr * 2) + .3 * this.osc(2, fr * 3)) * .13 * (.25 + this.load) * Math.min(1, this.rpm / 3000) * this.eng; out += s; outR += s; }
        if (P.turbo) { const s = (this.osc(3, 1800 + 6200 * this.boost) * .022 + this.nz * .05) * this.boost * this.eng; out += s; outR += s; }
      }
      if (this.bov > .002) { const s = (noise - this.nz) * .3 * this.bov * (.8 + .2 * Math.sin(6.2832 * 28 * i / sr)); out += s; outR += s; this.bov *= 1 - 5 / sr; }
      if (this.mrpm > 3) { const f = this.mrpm / 60, A = (.25 + .75 * Math.abs(this.mload)), lo = Math.min(1, this.mrpm / 1500); const s = (this.osc(4, f * 8) * .05 + this.osc(5, f * 12.02) * .038 + this.osc(6, f * 17) * .03 * A + this.osc(7, f * 24) * .02) * A * lo * (P.kind === 'ev' ? 2.2 : 1.2); out += s; outR += s; }
      if (this.speed > .5) { const s = this.nz2 * Math.min(1, this.speed / 40) * (P.kind === 'ev' ? .9 : .35); out += s; outR += s; }
      if (P.steam) { this.cp += P.srate / sr; if (this.cp >= 1) { this.cp -= 1; this.ce = 1; this.cg = .85 + .3 * Math.abs(this.rnd()); } const tau = Math.min(.15, .42 / Math.max(.5, P.srate)); this.ce *= 1 - 1 / (sr * tau); this.cl += (noise - this.cl) * (.07 + .16 * this.load); const s = this.cl * this.ce * this.cg * (.8 + 3.4 * this.load) + (noise - this.nz) * .012; out += s; outR += s; }
      this.ro += (P.roar - this.ro) * k * .25; this.wf += (P.whine - this.wf) * k * .4; this.wa += ((P.whine > 0 ? 1 : 0) - this.wa) * k; if (this.ro > .002) { this.b1 += (noise - this.b1) * .035; this.b2 += (this.b1 - this.b2) * .12; if (this.rnd() > .9985) this.ck = this.rnd(); this.ck *= .985; const s = (this.b1 * 3.2 + this.b2 * 5 + this.nz * .35 + this.ck * .5 * this.ro) * this.ro * 1.8; out += s; outR += s * .9 + this.nz * .12 * this.ro; } if (this.wa > .01) { this.wp += this.wf / sr; if (this.wp > 1) this.wp -= 1; const x = 6.2832 * this.wp, s = (Math.sin(x) * .09 + Math.sin(2 * x) * .03) * this.wa; out += s; outR += s; }
      const hw = P.horn === 1 || P.horn === 2 ? 1 : 0; this.hn += (hw - this.hn) * (hw ? 18 : 9) / sr; if (hw) this.ht = P.horn; if (this.hn > .002) { const F = this.ht === 1 ? [522, 659, 784] : [311, 370, 415, 494, 622], b = this.ht === 1 ? .94 + .06 * this.hn : 1; let s = 0; for (let j = 0; j < F.length; j++) { this.hph[j] += F[j] * b / sr; if (this.hph[j] > 1) this.hph[j] -= 1; const x = 6.2832 * this.hph[j]; s += this.ht === 1 ? Math.sin(x) + .15 * Math.sin(2 * x) : Math.sin(x) + .6 * Math.sin(2 * x) + .45 * Math.sin(3 * x) + .25 * Math.sin(4 * x); } s = s / F.length * this.hn * 1.7 + (this.ht === 1 ? (noise - this.nz) * .22 * this.hn : 0); out += s; outR += s; }
      if (this.pt < 3) { this.pt += 1 / sr; const e = Math.exp(-this.pt * 2.2) * Math.min(1, this.pt * 200), s = Math.sin(6.2832 * 1450 * this.pt) * e * 1.3; out += s; outR += s; }
      const h = out - this.hx; this.hx += h * .0035; L[i] = Math.tanh(h * .19) * .85; R[i] = Math.tanh((outR - this.hx) * .19) * .85;
    }
  }
}
if (typeof registerProcessor === 'function') registerProcessor('engine-dsp', class extends AudioWorkletProcessor { constructor() { super(); this.d = new EngineDSP(sampleRate); this.port.onmessage = e => this.d.set(e.data); } process(i, o) { const c = o[0]; this.d.run(c[0], c[1] || c[0].slice()); return true; } });
else if (typeof window !== 'undefined') window.EngineDSP = EngineDSP;
