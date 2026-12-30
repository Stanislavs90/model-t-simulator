// Model T planetary transmission, with the real tooth counts. z+ is the engine side.
// Nothing here is faked: every gear angle is worked out from the teeth it touches.
import * as K from './kit.js';
import { TEETH } from './physics.js';
const { PI, TAU, clamp, mesh, grp, box, cylZ, cylX, merge, lathe, arcRing, gear, meshB, pathTag, smooth, THREE } = K;
const M = .05, C = 27 * M, W = .27, ZD = -.38, ZL = -.76, ZR = -1.14; // module, centre distance, tooth width, the three gear planes
const tube = (ro, ri, z0, z1) => arcRing(ro, ri, z1 - z0).translate(0, 0, (z0 + z1) / 2);
const cut = TAU * .74; // drums have a slice missing, so you can see in and see them turn
function drum(z0, z1, rs, back) { // cup: rim, web, hub
  const r = 1.56, web = back ? z0 + .05 : z1 - .05;
  return merge([lathe([[r, z0], [r, z1], [r - .09, z1], [r - .09, z0], [r, z0]], 60, 0, cut).rotateX(PI / 2), lathe([[rs, web - .05], [r - .05, web - .05], [r - .05, web + .05], [rs, web + .05], [rs, web - .05]], 60, 0, cut).rotateX(PI / 2)]);
}
export function spinArrow(parent, r, z, color) { // fixed in space: shows which way something turns
  const g = grp(parent, [0, 0, z]), e = PI / 2 + .5, tip = new THREE.ConeGeometry(.12, .3, 14).translate(0, .1, 0).rotateZ(e).translate(r * Math.cos(e), r * Math.sin(e), 0);
  const a = new THREE.Mesh(merge([new THREE.TorusGeometry(r, .035, 8, 30, 1).rotateZ(PI / 2 - .5), tip]), new THREE.MeshBasicMaterial({ color, toneMapped: false })); a.userData = { fx: 1, nofit: 1 }; g.add(a);
  return { g, set(v) { g.visible = Math.abs(v) > .02; g.scale.x = v < 0 ? -1 : 1; } }; // v > 0: anticlockwise about +z
}
export function buildT({ mini = false } = {}) {
  const g = grp(null), spin = grp(g), fly = grp(spin), dv = grp(spin), low = grp(spin), rev = grp(spin), Z = { ...TEETH };
  /* flywheel, magnets and the triple gears it carries */
  const fw = smooth(lathe([[.13, -.02], [2.34, -.02], [2.42, .06], [2.42, .3], [2.3, .34], [.5, .34], [.42, .5], [.13, .5]], 72).rotateX(PI / 2)); mesh(fly, fw, 'shaftC', 'cast', 'flywheel');
  mesh(fly, merge(Array.from({ length: 16 }, (_, i) => box(.2, .62, .1).translate(0, 1.98, .39).rotateZ(i / 16 * TAU))), 'magnet', 'dark', 'magneto'); mesh(fly, merge(Array.from({ length: 16 }, (_, i) => box(.26, .12, .13).translate(0, 2.24, .4).rotateZ((i + .5) / 16 * TAU))), 'fuel', 'brass', 'magneto');
  if (!mini) mesh(g, merge([arcRing(2.4, 1.7, .05).translate(0, 0, .82), ...Array.from({ length: 16 }, (_, i) => cylZ(.2, .22, .2, 16).translate(0, 2.02, .68).rotateZ(i / 16 * TAU))]), 'fuel', 'copper', 'coilring');
  mesh(fly, tube(.13, .01, -3.62, .9), 'g3', 'steel', 'shaft');
  const tri = []; for (let i = 0; i < 3; i++) {
    const a = i / 3 * TAU, p = grp(fly, [C * Math.cos(a), C * Math.sin(a), 0]), q = grp(p); mesh(p, merge([cylZ(.1, 1.45).translate(0, 0, -.66), cylZ(.16, .06).translate(0, 0, -1.4)]), 'shaftC', 'steel', 'triple');
    const G = { D: mesh(q, gear(Z.Dp, M, W, .12), 'g5', 'dblu', 'triD', [0, 0, ZD]), L: mesh(q, gear(Z.Lp, M, W, .12), 'g1', 'dred', 'triL', [0, 0, ZL]), R: mesh(q, gear(Z.Rp, M, W, .12), 'g6', 'dpur', 'triR', [0, 0, ZR]) };
    mesh(q, tube(.3, .1, ZR, ZD), 'shaftC', 'steel', 'triple'); G.L.userData.hero = i === 0; tri.push({ p, q, a, G });
  }
  /* driven gear, its long sleeve and the brake drum behind */
  const sD = mesh(dv, gear(Z.D, M, W, .15), 'g5', 'dblu', 'driven', [0, 0, ZD]); mesh(dv, tube(.24, .15, -3.02, ZD), 'g5', 'dblu', 'driven');
  mesh(dv, drum(-3.72, -3.02, .16), 'g5', 'dblu', 'brakedrum'); mesh(dv, merge([lathe([[.2, -3.86], [1.5, -3.86], [1.5, -3.78], [.2, -3.78], [.2, -3.86]], 60, 0, cut).rotateX(PI / 2), tube(.34, .1, -4.3, -3.82), box(.3, .3, .5).translate(0, 0, -4.5)]), 'g5', 'steel', 'output');
  /* low drum on the middle sleeve, reverse drum on the outer one */
  let sL = mesh(low, gear(Z.L, M, W, .27), 'g1', 'dred', 'lowgear', [0, 0, ZL]); mesh(low, tube(.34, .26, -2.3, ZL), 'g1', 'dred', 'lowgear'); mesh(low, drum(-2.9, -2.24, .28), 'g1', 'dred', 'lowdrum');
  mesh(rev, gear(Z.R, M, W, .37), 'g6', 'dpur', 'revgear', [0, 0, ZR]); mesh(rev, tube(.46, .36, -1.6, ZR), 'g6', 'dpur', 'revgear'); mesh(rev, drum(-2.12, -1.46, .38), 'g6', 'dpur', 'revdrum');
  /* paint stripes, so a held drum is plain to see */
  for (const [o, z] of [[rev, -1.79], [low, -2.57], [dv, -3.37]]) { const s = new THREE.Mesh(box(.02, .2, .64).translate(1.57, 0, z).rotateZ(-.42), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); s.userData = { fx: 1, part: 'stripe' }; o.add(s); }
  /* a white mark on every gear shows how far it has turned; number tags show its teeth */
  const mark = (o, r0, r1, z, part) => { const m = new THREE.Mesh(box(r1 - r0, .07, .012).translate((r0 + r1) / 2, 0, z - W / 2 - .008), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); m.userData = { fx: 1, part, nofit: 1 }; o.add(m); return m; };
  mark(dv, .3, .62, ZD, 'driven'); let mL = mark(low, .35, .48, ZL, 'lowgear'); mark(rev, .47, .7, ZR, 'revgear'); for (const t of tri) { mark(t.G.D, .32, .62, 0, 'triD'); mark(t.G.L, .32, .76, 0, 'triL'); mark(t.G.R, .32, .55, 0, 'triR'); } void mL;
  const tag = (o, text, part, bg, z = -1.9) => { const q = K.sprite(o, text, [0, 0, z], { size: .3, bg }); q.userData.part = part; q.visible = false; return q; }, tg = grp(g);
  const tagSun = grp(tg, [0, -.0, 0]), tagPl = tri.map(t => grp(t.p)); tag(tagSun, '27', 'tagD', '#1d6fa8'); tag(tagSun, '21', 'tagL', '#a82c1f'); tag(tagSun, '30', 'tagR', '#6f45b5'); tag(tagPl[0], '27', 'tagD', '#1d6fa8'); tag(tagPl[0], '33', 'tagL', '#a82c1f'); tag(tagPl[0], '24', 'tagR', '#6f45b5');
  /* high-gear clutch: plates on the shaft between plates on the brake drum */
  const small = [], large = []; for (let i = 0; i < 6; i++) { small.push(pathTag(mesh(fly, arcRing(1.2, .3, .028), 'g3', 'steel', 'clutch', [0, 0, 0]), 'hi')); large.push(pathTag(mesh(dv, arcRing(1.44, .75, .028), 'g2', 'friction', 'clutch', [0, 0, 0]), 'hi')); }
  mesh(fly, merge([tube(.4, .13, -3.7, -3.16), ...Array.from({ length: 6 }, (_, i) => box(.1, .1, .5).translate(.38, 0, -3.42).rotateZ(i * PI / 3))]), 'g3', 'dark', 'clutch');
  /* bands: straps that stay with the car */
  const band = (z, part, sys, id) => { const b = grp(g, [0, 0, z]), a0 = 1.32, a1 = a0 + TAU - .3; pathTag(mesh(b, arcRing(1.68, 1.62, .46, a0, a1), sys, 'dark', part), id); pathTag(mesh(b, arcRing(1.62, 1.575, .46, a0, a1), 'cut', 'friction', part), id); const ear = a => box(.34, .09, .3).translate(1.82, 0, 0).rotateZ(a); const e1 = mesh(b, ear(a0 + .02), sys, 'dark', part), e2 = mesh(b, ear(a1 - .02), sys, 'dark', part); return { b, z, e: [e1, e2] }; };
  const bR = band(-1.79, 'revband', 'gR', 'bR'), bL = band(-2.57, 'lowband', 'gR', 'bL'), bB = band(-3.37, 'brakeband', 'gR', 'bB');
  const arr = { fly: spinArrow(g, 2.62, .15, 0xffffff), rev: spinArrow(g, 2.02, -1.79, 0xc79bff), low: spinArrow(g, 2.02, -2.57, 0xff8a80), dv: spinArrow(g, 2.02, -3.37, 0x6cc8f2) };
  /* cut-away housing */
  if (!mini) mesh(g, lathe([[2.62, -1.3], [2.62, 1.0], [2.56, 1.0], [2.56, -1.3], [1.98, -1.75], [1.98, -4.0], [.7, -4.35], [.7, -4.42], [2.05, -4.06], [2.05, -1.72], [2.62, -1.3]], 60, PI * 1.22, PI * .72).rotateX(PI / 2), 'block', 'cast', 'case');
  let aC = .3, aD = .1, aL = 0, aR = 0; const live = { teeth: Z }, orbit = new THREE.Box3(new THREE.Vector3(-2.25, -2.25, -1.4), new THREE.Vector3(2.25, 2.25, -.2)), apart = { v: 0 }; let pin = 0;
  const api = {
    group: g, live, apart, orbit, view: { dir: [1.15, .42, -.62] }, solo: false, ride: false,
    path: () => { const o = []; if (pin.low > .6) o.push('bL'); if (pin.rev > .6) o.push('bR'); if (pin.brk > .6) o.push('bB'); if (pin.high > .6) o.push('hi'); return o; },
    teeth(n) { if (n === Z.L) return false; Z.L = n; Z.Lp = 54 - n; const m = sL.userData; sL.geometry.dispose(); sL.geometry = gear(n, M, W, Math.min(.27, n * M / 2 - .1)); sL.userData = m; for (const t of tri) { t.G.L.geometry.dispose(); t.G.L.geometry = gear(Z.Lp, M, W, .12); } return true; },
    update(s) { // dC: flywheel turn, dD: driven-gear turn, g: how hard each grip is on
      aC += s.dC; aD += s.dD; pin = s.g; const th = i => aC + tri[i].a, w0 = meshB(aD, Z.D, Z.Dp, th(0));
      const back = (Zs, Zp) => th(0) + (Zp / Zs) * (th(0) + PI + PI / Zp - w0); aL = back(Z.L, Z.Lp); aR = back(Z.R, Z.Rp);
      tri.forEach((t, i) => { t.q.rotation.z = meshB(aD, Z.D, Z.Dp, th(i)) - aC; t.G.L.rotation.z = i / 3 * TAU * (Z.L / Z.Lp - 1); t.G.R.rotation.z = i / 3 * TAU * (Z.R / Z.Rp - 1); t.p.visible = !(api.solo && i); });
      fly.rotation.z = aC; dv.rotation.z = aD; low.rotation.z = aL; rev.rotation.z = aR; const k = apart.v; rev.position.z = -1.15 * k; low.position.z = -2.5 * k; dv.position.z = -3.9 * k;
      const ride = api.ride ? -aC : 0; g.rotation.z = ride; // stand on the flywheel
      const sq = (b, on, dz) => { const v = 1.045 - .045 * on; b.b.scale.set(v, v, 1); b.b.position.z = b.z + dz; b.e[0].rotation.z = -.05 * on; b.e[1].rotation.z = .05 * on; }; sq(bR, s.g.rev, rev.position.z); sq(bL, s.g.low, low.position.z); sq(bB, s.g.brk, dv.position.z);
      const gap = .052 + .045 * (1 - s.g.high); small.forEach((m, i) => { m.position.z = -3.18 - i * gap; }); large.forEach((m, i) => { m.position.z = -3.18 - (i + .5) * gap; });
      const f = api.ride ? s.dC : 0, x = s.dt || .016, A = (o, v, z) => { o.set((v - f) / x * 2); o.g.position.z = z; o.g.rotation.z = -ride; }; const dL = s.dC - Z.Lp / Z.L * (s.dC - s.dD), dR = s.dC - Z.Rp / Z.R * (s.dC - s.dD); A(arr.fly, s.dC, .15); A(arr.rev, dR, -1.79 + rev.position.z); A(arr.low, dL, -2.57 + low.position.z); A(arr.dv, s.dD, -3.37 + dv.position.z); for (const n in arr) arr[n].g.visible &&= !mini && !api.noArrows;
    }
  };
  api.update({ dC: 0, dD: 0, dt: .016, g: { low: 0, rev: 0, high: 0, brk: 0 } }); return api;
}
