// The drivetrain, solved the way the real ones work: spinning masses joined by things that grip.
// Every band, clutch and brake is one "grip": it drags a slip speed toward zero, up to the torque it can hold.
export const TAU = Math.PI * 2, RPM = 60 / TAU, MPH = 2.23694, G = 9.81;
export const TEETH = { D: 27, Dp: 27, L: 21, Lp: 33, R: 30, Rp: 24 }; // drum gears and the triple gear that rolls on them
export const AT = { in: 16, inC: 31, c2: 24, c1: 18, cR: 15, idler: 18, m1: 29, m2: 23 }; // Model A gearbox teeth
export const CARS = {
  T: { name: 'Model T', mass: 850, r: .381, final: 3.64, Ie: .42, tq: 112, tr: 900, tw: 1546, drag: 1.2, idle: 430, max: 2200, wb: 2.54 },
  A: { name: 'Model A', mass: 1230, r: .38, final: 3.78, Ie: .4, tq: 174, tr: 1000, tw: 2358, drag: .42, idle: 480, max: 3000, wb: 2.63 }
};
const c31 = AT.inC / AT.in;
export const RATIO_A = { 1: c31 * AT.m1 / AT.c1, 2: c31 * AT.m2 / AT.c2, 3: 1, '-1': -c31 * AT.m1 / AT.cR, 0: 0 };
export const S = {
  car: 'T', on: false, crank: 0, we: 0, wd: 0, win: 0, thr: 0, thrT: 0, spark: .3, autoSpark: true, eff: 1, help: false, grade: 0, starve: false,
  left: 'neu', lever: 'fwd', rev: false, brk: false, // Model T: left pedal, hand lever, centre and right pedals
  gear: 0, want: null, clutchDown: false, clutch: 1, grind: 0, // Model A
  p: { c: .5, r: 0, b: 0 }, g: { low: 0, rev: 0, high: 0, brk: 0, clutch: 1, hand: 0 }, msg: null, v: 0, slip: 0, ev: []
};
export const ratioT = held => held === 'low' ? 1 - TEETH.L / TEETH.Lp : held === 'rev' ? 1 - TEETH.R / TEETH.Rp : 1; // output turns per flywheel turn
export const drumSpeeds = (we, wd) => ({ low: we - TEETH.Lp / TEETH.L * (we - wd), rev: we - TEETH.Rp / TEETH.R * (we - wd), tri: we - wd }); // tri = triple gear on its own pin
export const engTorque = (c, rpm) => c.tq * Math.max(0, 1 - ((rpm - c.tr) / c.tw) ** 2);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), ease = (a, b, dt, k) => a + (b - a) * (1 - Math.exp(-dt * k)), toward = (a, b, d) => a < b ? Math.min(b, a + d) : Math.max(b, a - d);
const say = (k, x) => S.ev.push({ k, x });
export function reset(car, keep) { Object.assign(S, { car, on: false, crank: 0, we: 0, wd: 0, win: 0, thr: 0, thrT: keep ? S.thrT : 0, left: 'neu', lever: 'fwd', rev: false, brk: false, gear: 0, want: null, clutchDown: false, clutch: 1, grind: 0, v: 0 }); S.g = { low: 0, rev: 0, high: 0, brk: 0, clutch: 1, hand: 0 }; S.p = { c: .5, r: 0, b: 0 }; }
export function start() {
  if (S.on) { S.on = false; say('off'); return; }
  if (S.car === 'T' && S.g.high > .5 && Math.abs(S.wd) < 2) { S.left = 'neu'; }
  if (S.car === 'A' && S.gear && !S.clutchDown && !S.help) { say('ingear'); S.gear = 0; }
  if (S.car === 'T' && !S.autoSpark && S.spark > .55) { say('kick'); S.we = -6; return; }
  S.crank = .9; say('crank');
}
export function gearA(n) { if (S.gear === n) return; S.want = n; S.wantT = 0; }
const el = (a, b, cap) => ({ a, b, cap, j: 0 });
export function step(dt, bench) {
  dt = Math.min(dt, .05); const c = CARS[S.car], T = S.car === 'T', rpm = S.we * RPM;
  if (S.help) helper(dt, c, bench);
  S.thr = ease(S.thr, S.thrT, dt, T ? 9 : 7);
  const opt = clamp((rpm - 350) / 1300, .06, .85); if (S.autoSpark) S.spark = ease(S.spark, S.crank > 0 || !S.on ? .05 : opt, dt, 5); S.eff = clamp(1 - .9 * (S.spark - opt) ** 2, .4, 1); S.knock = S.on && S.spark - opt > .33 && S.thr > .25;
  // feet and levers take time to move
  const g = S.g, p = S.p;
  if (T) {
    p.c = toward(p.c, S.left === 'low' ? 1 : S.left === 'high' ? 0 : .5, dt * (p.c > .7 ? 1.1 : 2.4)); const feather = clamp((rpm - 230) / 220, .12, 1); // a good foot eases off as the engine lugs
    p.r = toward(p.r, S.rev ? 1 : 0, dt * 3); p.b = toward(p.b, S.brk ? 1 : 0, dt * 4);
    g.low = S.lever === 'back' ? 0 : clamp((p.c - .72) / .28, 0, 1) * feather; g.high = S.lever === 'fwd' ? clamp((.3 - p.c) / .3, 0, 1) : 0; g.rev = clamp((p.r - .3) / .7, 0, 1) * feather; g.brk = p.b; g.hand = toward(g.hand, S.lever === 'back' ? 1 : 0, dt * 4);
  } else {
    p.b = toward(p.b, S.brk ? 1 : 0, dt * 4); g.brk = p.b; let down = S.clutchDown || S.want != null && (S.help || S.autoClutch) ? 1 : 0;
    if ((S.help || S.autoClutch) && !down && S.gear && S.on) { const lim = clamp((rpm - 520) / 480, 0, 1), locked = Math.abs(S.win - S.we) < 3 && rpm > 560; down = locked ? 0 : 1 - lim * .9; }
    p.c = toward(p.c, down, dt * (S.clutchDown || S.want != null ? 7 : 2.6)); g.clutch = clamp(1 - p.c / .75, 0, 1); shiftA(dt);
  }
  // engine
  const n = 6, h = dt / n; let r = c.r, f = c.final, Id = c.mass * r * r / (f * f) + (T ? .05 : .08), Ii = .02;
  for (let i = 0; i < n; i++) {
    let w = S.we * RPM, te = 0;
    if (S.crank > 0) { S.crank -= h; S.we = ease(S.we, 16, h, 9); if (S.crank <= 0) { S.on = true; S.we = Math.max(S.we, 40); w = S.we * RPM; say('on'); } }
    if (S.on) {
      const idle = clamp((c.idle + 40 - w) / 260, 0, .3), th = S.starve ? 0 : Math.max(idle, S.thr); te = th * engTorque(c, Math.max(w, 250)) * S.eff - (7 + w * .011) * (w > 5 ? 1 : 0) * (T ? 1 : 1.3);
      if (w < 165 && S.crank <= 0) { S.on = false; say('stall'); }
    } else if (!T && S.gear && g.clutch > .8 && w > 330 || T && g.high > .8 && w > 300) { if (S.bump !== 0) { S.on = true; say('bump'); } }
    S.we += te / c.Ie * h;
    const F = -c.mass * G * Math.sin(Math.atan(S.grade)) - c.drag * S.wd * Math.abs(S.wd) * (r / f) ** 2; S.wd += F * r / f / Id * h;
    const E = [el(0, 1, c.mass * G * .018 * r / f)]; if (!S.on && S.crank <= 0) E.push(el(1, 0, T ? 24 : 34));
    if (T) {
      const L = TEETH.Lp / TEETH.L, R = TEETH.Rp / TEETH.R; if (g.high > 0) E.push(el(1, -1, 210 * g.high)); if (g.low > 0) E.push(el(1 - L, L, 330 * g.low ** 1.6)); if (g.rev > 0) E.push(el(1 - R, R, 720 * g.rev ** 1.6)); if (g.brk > 0) E.push(el(0, 1, 330 * g.brk)); if (g.hand > 0) E.push(el(0, 1, 260 * g.hand));
    } else {
      const k = RATIO_A[S.gear]; if (S.gear) { S.win = S.wd * k; if (g.clutch > 0) E.push(el(1, -k, 260 * g.clutch ** 1.5)); } else { const j = 60 * g.clutch * h, d = S.we - S.win; S.win += clamp(d, -j / Ii, j / Ii); S.win -= S.win * h * .9; }
      if (g.brk > 0) E.push(el(0, 1, 720 * g.brk)); if (S.hand) E.push(el(0, 1, 500));
    }
    for (let k = 0; k < 14; k++) for (const e of E) { const s = e.a * S.we + e.b * S.wd, l = -s / (e.a * e.a / c.Ie + e.b * e.b / Id), j = clamp(e.j + l, -e.cap * h, e.cap * h), d = j - e.j; e.j = j; S.we += e.a * d / c.Ie; S.wd += e.b * d / Id; }
    if (S.we < 0 && S.on) S.we = 0; if (S.we < 0) S.we *= .9;
  }
  if (!T && S.gear) S.win = S.wd * RATIO_A[S.gear]; S.v = S.wd * r / f; S.slip = T ? 0 : S.we - S.win;
}
function shiftA(dt) {
  S.grind = Math.max(0, S.grind - dt); if (S.want == null) return; S.wantT += dt; const auto = S.help || S.autoClutch;
  if (S.want === 0) { S.gear = 0; S.want = null; return; }
  if (S.g.clutch > .15) { if (auto) return; if (S.wantT > .05 && !S.grind) { S.grind = .5; say('noclutch'); } if (S.wantT > .5) S.want = null; return; }
  if (S.gear) { S.gear = 0; }
  const tgt = S.wd * RATIO_A[S.want], d = Math.abs(S.win - tgt) * RPM;
  if (auto) { S.win = ease(S.win, tgt, dt, 14); if (d < 60 || S.wantT > .7) { S.gear = S.want; S.want = null; } return; }
  if (d > 420) { S.grind = .25; if (!S.ground) { S.ground = 1; say('grind'); } S.win = ease(S.win, tgt, dt, 2.2); return; }
  S.ground = 0; S.gear = S.want; S.want = null; say('in');
}
function helper(dt, c, bench) { // presses the pedals for you
  if (bench) return; const v = S.v, go = S.go, stop = S.stop, T = S.car === 'T'; S.hT = (S.hT || 0) + dt; if (!S.on && !S.crank && (go || stop)) S.crank = .9;
  const back = stop && !go && v < .5; S.thrT = go ? 1 : back && S.on ? .45 : 0; S.brk = stop && v > .5 || go && v < -.5;
  if (T) { S.lever = 'fwd'; S.rev = back && S.on; const rpm = S.we * RPM; if (S.rev || !go && v < 2.2) S.left = 'neu'; else if (S.left !== 'high' && v > 5 && S.grade < .075) { S.left = 'high'; S.hT = 0; } else if (S.left === 'high' ? (v < 2.6 || rpm < 420) && S.hT > .5 : go) S.left = 'low'; }
  else if (S.want == null && S.hT > .9) { let n = S.gear; if (back) n = -1; else if (go && v > -.5) { if (n <= 0) n = 1; else if (n === 1 && v > 4.6) n = 2; else if (n === 2 && v > 9.5 && S.grade < .07) n = 3; else if (n === 3 && v < 6.5) n = 2; else if (n === 2 && v < 2.2) n = 1; } else if (!go && !stop && Math.abs(v) < .6) n = 0; else if (!go && n === 3 && v < 6) n = 2; if (n !== S.gear) { gearA(n); S.hT = 0; } }
}
