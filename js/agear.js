// Model A sliding-gear transmission and single-plate clutch. Gears really slide along the shaft into mesh.
import * as K from './kit.js';
import { AT } from './physics.js';
import { spinArrow } from './tgear.js';
const { PI, TAU, mod, mesh, grp, box, cylZ, cylX, merge, arcRing, extr, gear, meshB, pathTag, rod2, THREE } = K;
const M = .05, CD = 47 * M / 2, W = .27, tube = (ro, ri, z0, z1) => arcRing(ro, ri, z1 - z0).translate(0, 0, (z0 + z1) / 2);
const splines = (r, z0, z1, n = 8) => merge([cylZ(r, z1 - z0, r, 24), ...Array.from({ length: n }, (_, i) => box(.05, .05, z1 - z0).translate(r, 0, 0).rotateZ(i / n * TAU))]).translate(0, 0, (z0 + z1) / 2);
const dogs = (r, z, n = 12) => merge(Array.from({ length: n }, (_, i) => box(.09, .06, .12).translate(r, 0, z).rotateZ(i / n * TAU)));
export function buildA({ mini = false } = {}) {
  const g = grp(null), eng = grp(g), inn = grp(g), cl = grp(g, [0, -CD, 0]), out = grp(g), s23 = grp(out), s1R = grp(out), ix = .7725, iy = -.8854, idl = grp(g, [ix, iy, 0]), disc = grp(g), pp = grp(eng), live = {};
  /* flywheel and clutch */
  mesh(eng, merge([cylZ(1.62, .24, 1.62, 60).translate(0, 0, 3.5), cylZ(.3, .5).translate(0, 0, 3.8)]), 'crank', 'cast', 'flywheel'); mesh(eng, gear(112, .0292, .12, 1.5).translate(0, 0, 3.46), 'crank', 'steel', 'flywheel');
  pathTag(mesh(disc, merge([arcRing(1.35, .85, .07), arcRing(.9, .3, .03), arcRing(.32, .14, .2), ...Array.from({ length: 6 }, (_, i) => cylX(.06, .2).translate(.55, 0, 0).rotateZ(i * TAU / 6))]), 'clutch', 'friction', 'clutch'), 'cl');
  pathTag(mesh(pp, arcRing(1.4, .8, .12), 'shaftB', 'steel', 'clutch'), 'cl'); const springs = grp(eng); for (let i = 0; i < 12; i++) mesh(springs, K.spring(.08, .018, 4, .36).rotateX(-PI / 2), 'spark', 'steel', 'clutch', [1.12 * Math.cos(i / 12 * TAU), 1.12 * Math.sin(i / 12 * TAU), 3.0]);
  mesh(eng, merge([tube(1.5, .7, 2.52, 2.58), ...Array.from({ length: 12 }, (_, i) => box(.1, .1, .8).translate(1.5, 0, 2.98).rotateZ((i + .5) / 12 * TAU))]), 'crank', 'dark', 'clutch');
  const thr = mesh(g, merge([tube(.42, .16, -.1, .1), tube(.26, .16, -.35, 0)]), 'g3', 'brass', 'clutch', [0, 0, 2.3]);
  /* input shaft, cluster, idler */
  pathTag(mesh(inn, merge([cylZ(.13, 1.9).translate(0, 0, 2.3), splines(.13, 2.75, 3.3)]), 'shaftA', 'steel', 'input'), 'in'); pathTag(mesh(inn, gear(AT.in, M, W, .1), 'shaftA', 'gold', 'input', [0, 0, 1.5]), 'in'); pathTag(mesh(inn, dogs(.24, 1.32), 'shaftA', 'steel', 'input'), 'in');
  pathTag(mesh(cl, merge([gear(AT.inC, M, W).translate(0, 0, 1.5), tube(.3, .08, -1.5, 1.6)]), 'shaftC', 'steel', 'cluster'), 'lay'); mesh(cl, cylZ(.08, 3.7), 'shaftC', 'dark', 'cluster');
  pathTag(mesh(cl, gear(AT.c2, M, W), 'g2', 'copper', 'cluster', [0, 0, .5]), 'c2'); pathTag(mesh(cl, gear(AT.c1, M, W), 'g1', 'copper', 'cluster', [0, 0, -.45]), 'c1'); pathTag(mesh(cl, gear(AT.cR, M, W), 'g6', 'copper', 'cluster', [0, 0, -1.35]), 'cR');
  pathTag(mesh(idl, gear(AT.idler, M, W, .09), 'g6', 'brass', 'idler', [0, 0, -1.35]), 'cR'); mesh(g, cylZ(.09, .7), 'shaftC', 'dark', 'idler', [ix, iy, -1.5]);
  /* output shaft and the two sliding gears */
  pathTag(mesh(out, merge([splines(.13, -1.75, 1.2), cylZ(.13, .9).translate(0, 0, -2.2), tube(.3, .08, -2.75, -2.6), box(.3, .3, .4).translate(0, 0, -2.85)]), 'g5', 'steel', 'output'), 'out');
  const collar = z => merge([tube(.34, .2, z - .1, z + .1), tube(.44, .33, z - .1, z - .06), tube(.44, .33, z + .06, z + .1)]);
  pathTag(mesh(s23, merge([gear(AT.m2, M, W, .19), dogs(.3, .13)]), 'g2', 'blue', 'slide23'), 's23'); pathTag(mesh(s23, collar(-.24), 'g2', 'steel', 'slide23'), 's23'); pathTag(mesh(s1R, gear(AT.m1, M, W, .19), 'g1', 'blue', 'slide1R'), 's1R'); pathTag(mesh(s1R, collar(.24), 'g1', 'steel', 'slide1R'), 's1R');
  /* forks, rails, lever */
  const fork = x => { const f = grp(g); mesh(f, merge([arcRing(.52, .36, .07, .2, PI - .2), box(.09, .85, .07).translate(x, .85, 0), box(.2, .2, .26).translate(x, 1.3, 0)]), 'shaftC', 'brass', 'fork'); return f; }, f23 = fork(.14), f1R = fork(-.14); mesh(g, merge([cylZ(.05, 3.4).translate(.14, 1.3, 0), cylZ(.05, 3.4).translate(-.14, 1.3, 0)]), 'shaftC', 'steel', 'fork');
  const lev = grp(g, [0, 1.75, .1]); mesh(lev, merge([rod2([0, -.42, 0], [0, 1.6, -.25], .05), new THREE.SphereGeometry(.15, 20, 14).translate(0, 1.7, -.27), new THREE.SphereGeometry(.13, 20, 14)]), 'shaftC', 'dark', 'lever');
  if (!mini) mesh(g, extr([[1.15, -1.95], [-1.05, -1.95], [-1.25, -1.7], [-1.25, 1.0], [-1.05, 1.5], [-.95, 1.44], [-1.17, .97], [-1.17, -1.67], [-1.02, -1.87], [1.15, -1.87]], 4.0), 'block', 'cast', 'case', [0, 0, -.1]);
  const arr = [spinArrow(g, 1.85, 3.5, 0xffffff), spinArrow(g, .62, -2.35, 0x6cc8f2)];
  let aE = 0, aI = .2, aO = 0, off = 0, last = 0, z2 = .98, z1 = -.92, lx = 0, lz = 0; const st = { gear: 0, cl: 1 };
  const api = {
    group: g, live, view: { dir: [1.1, .5, -.35] },
    path: () => { const n = st.gear, on = st.cl > .5 ? ['cl', 'in', 'lay'] : []; if (!n) return on; return [...on, 'out', ...{ 1: ['c1', 's1R'], 2: ['c2', 's23'], 3: ['s23'], '-1': ['cR', 's1R'] }[n]]; },
    update(s) { // dE engine, dI input shaft, dO output
      const n = s.gear; st.gear = n; st.cl = s.clutch; aE += s.dE; aO += s.dO; const pair = { 1: [AT.c1, AT.m1], 2: [AT.c2, AT.m2], '-1': [AT.cR, AT.m1] }[n];
      aI += n ? s.dO * s.ratio : s.dI; const aC = meshB(aI, AT.in, AT.inC, -PI / 2), pI = Math.atan2(iy + CD, ix), aX = meshB(aC, AT.cR, AT.idler, pI); eng.rotation.z = aE; disc.rotation.z = inn.rotation.z = aI; cl.rotation.z = aC; idl.rotation.z = aX;
      if (pair) { const t = n < 0 ? meshB(aX, AT.idler, AT.m1, Math.atan2(-iy, -ix)) : meshB(aC, pair[0], pair[1], PI / 2), p = TAU / pair[1]; aO += mod(t - aO + p / 2, p) - p / 2; } else if (n === 3) { const p = TAU / 12; aO += mod(aI - aO + p / 2, p) - p / 2; }
      out.rotation.z = aO; const w = s.want ?? n, e = 1 - Math.exp(-(s.rdt || .016) * 11); z2 += ((n === 2 ? .5 : n === 3 ? 1.16 : .98) - z2) * e; z1 += ((n === 1 ? -.45 : n === -1 ? -1.35 : -.92) - z1) * e; s23.position.z = z2; s1R.position.z = z1; f23.position.z = z2 - .24; f1R.position.z = z1 + .24;
      const tx = w === 2 || w === 3 ? .16 : w ? -.16 : 0, tz = w === 1 || w === 3 ? .24 : w ? -.24 : 0; lx += (tx - lx) * e; lz += (tz - lz) * e; lev.rotation.set(-lz, 0, lx * 1.2); api.lev = lev.rotation;
      const o = 1 - s.clutch; disc.position.z = 3.33 - .05 * o; pp.position.z = 3.22 - .16 * o; springs.scale.z = 1 - .3 * o; springs.position.z = 2.62 * .3 * o; thr.position.z = 2.3 + .14 * o;
      const x = s.dt || .016; arr[0].set(s.dE / x * 2); arr[1].set(s.dO / x * 2); for (const a of arr) a.g.visible &&= !mini && !api.noArrows;
    }
  };
  api.update({ dE: 0, dI: 0, dO: 0, gear: 0, clutch: 1, ratio: 0, dt: .016 }); return api;
}
