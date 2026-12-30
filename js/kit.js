// Shared 3D toolkit: looks, materials, geometry builders, belts, particle flows.
import * as THREE from 'three';

import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
export { THREE, mergeGeometries };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const PI = Math.PI, TAU = PI * 2, RAD = PI / 180;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const mod = (a, n) => ((a % n) + n) % n;

/* ---------- looks ---------- */
// finish = what the real part is made of (metallic look); sys = which system it belongs to (color-coded and X-ray looks)
const FIN = {
  dred: [0xc93a2b, .45, .4], dpur: [0x7d4fc4, .45, .4], dblu: [0x2b7fc0, .45, .38],
  alu: [0xc3c8cd, .8, .38], cast: [0x8b9298, .65, .55], steel: [0xe2e5e8, 1, .22], dark: [0x3b4046, .6, .45], iron: [0x7d7068, .7, .5],
  red: [0xc41f1b, .1, .32], cut: [0xd62a22, 0, .65], brass: [0xdca544, 1, .3], copper: [0xcf7440, 1, .34], rubber: [0x1b1c1e, 0, .85],
  plastic: [0x262a2f, 0, .5], ceramic: [0xf5f3ec, 0, .3], hv: [0xf07a13, 0, .5], blue: [0x2f6fb3, .1, .4], gold: [0xe0b050, .9, .35],
  body: [0xb9c4cf, .3, .3], friction: [0x6a5138, 0, .9], green: [0x2f7d56, .1, .5], white: [0xf4f5f6, 0, .5], yellow: [0xf0bf2c, 0, .5], glass: [0xd6e0e8, .4, .2], skinred: [0xc8201c, 0, .5], skinsilver: [0xc9d0d6, .5, .35], skincream: [0xf1e6c8, 0, .7], skinwhite: [0xf3f5f7, .1, .35], skinblack: [0x2b3036, .4, .5], skinolive: [0x5c6b48, .1, .6], wood: [0xb98a52, 0, .65], black: [0x23272c, .45, .45], cream: [0xf1e6c8, 0, .7], paper: [0xf3f5f7, .1, .35], olive: [0x5c6b48, .1, .6], sand: [0xc4ab72, .1, .6], skinsand: [0xc4ab72, .1, .6], tan: [0xcfbd97, .1, .6], skintan: [0xcfbd97, .1, .6], forest: [0x4a6138, .1, .6], skinforest: [0x4a6138, .1, .6], slate: [0x56606a, .15, .55], skinslate: [0x7d8994, .15, .55]
};
const SYS = {
  block: 0xaab4bb, head: 0x93a0a9, piston: 0xe2483d, rod: 0xf08a24, crank: 0x1f6fb5, valve: 0x7d4cc0, cam: 0xd1489a, timing: 0x44505c,
  spark: 0xf2be24, fuel: 0x2f9e5b, intake: 0x35a7d8, exhaust: 0xb5532a, oil: 0xc8921a, cool: 0x16aaa6, electric: 0xf07a13, battery: 0x2f9e5b,
  motor: 0x1f6fb5, magnet: 0xe2483d, body: 0x8fa0ac, rim: 0xaab2b8, wheel: 0x3a4149, brake: 0xe2483d, susp: 0xd1489a, steer: 0x7d4cc0, trans: 0x5b6bc0,
  g1: 0xe2483d, g2: 0xf08a24, g3: 0xe9b91f, g4: 0x2f9e5b, g5: 0x35a7d8, g6: 0x7d4cc0, gR: 0xd1489a, shaftA: 0x1f6fb5, shaftB: 0xe2483d, shaftC: 0x44505c,
  clutch: 0xf08a24, belt: 0x44505c, cut: 0xdadfe3, final: 0x16aaa6
};
export const sysHex = s => '#' + (SYS[s] ?? 0x888888).toString(16).padStart(6, '0');
const SHELL = new Set(['block', 'head', 'body']);
const cache = new Map();
const xv = `varying vec3 vN;varying vec3 vV;void main(){vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
vec4 mv=modelViewMatrix*p;vN=normalize(normalMatrix*n);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`;
const xf = `uniform vec3 c;uniform float g;varying vec3 vN;varying vec3 vV;void main(){float f=1.-abs(dot(normalize(vN),normalize(vV)));
gl_FragColor=vec4(c*(.07+pow(f,1.7))*g,1.);}`;
export function mat(look, sys, fin, state) {
  const key = look + sys + fin + state; let m = cache.get(key); if (m) return m;
  const ghost = state === 'ghost', pow = state === 'pow';
  if (look === 'xray') {
    const shell = SHELL.has(sys) || sys === 'cut';
    const c = new THREE.Color(SYS[sys] ?? 0x9fd0ff).lerp(new THREE.Color(shell ? 0x4fa8ff : 0xffffff), shell ? .8 : .18);
    m = new THREE.ShaderMaterial({ uniforms: { c: { value: c }, g: { value: ghost ? .05 : sys === 'cut' ? 0 : shell ? .22 : state === 'hi' || pow ? 1.2 : .75 } }, vertexShader: xv, fragmentShader: xf, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  } else if (look === 'color') {
    const shell = SHELL.has(sys) || fin === 'glass';
    m = new THREE.MeshStandardMaterial({ color: SYS[sys] ?? 0x99a3ab, metalness: 0, roughness: .55, side: THREE.DoubleSide, transparent: ghost || shell, opacity: ghost ? .07 : sys === 'body' ? .13 : shell ? .38 : 1, depthWrite: !(ghost || shell) });
  } else {
    const f = FIN[fin] ?? FIN.alu, shell = sys === 'body' || fin === 'glass';
    m = new THREE.MeshStandardMaterial({ color: f[0], metalness: f[1], roughness: f[2], side: THREE.DoubleSide, transparent: ghost || shell, opacity: ghost ? .075 : shell ? (fin === 'glass' ? .3 : fin.startsWith('skin') ? .3 : .2) : 1, depthWrite: !(ghost || shell) });
  }
  if (state === 'hi' && m.emissive) { m.emissive.setHex(SYS[sys] ?? 0x888888); m.emissiveIntensity = .12; }
  if (pow) { if (m.emissive) { m.color.setHex(0xff7a2a); m.metalness = look === 'color' ? 0 : .55; m.roughness = .4; m.emissive.setHex(0xff4a10); m.emissiveIntensity = .22; } else m.uniforms.c.value.set(0xff8a4a); }
  cache.set(key, m); return m;
}
// apply a look; focus = Set of part ids to keep solid (null = everything)
// pow = Set of path ids carrying power right now (glow orange)
export function applyLook(root, look, focus, pow) {
  root.traverse(o => {
    const u = o.userData; if (!u.sys) return;
    const on = !focus || focus.has(u.part);
    o.material = mat(look, u.sys, u.fin, !on ? 'ghost' : pow && u.path && pow.has(u.path) ? 'pow' : focus ? 'hi' : 'on');
    o.renderOrder = SHELL.has(u.sys) ? 2 : 0;
  });
  root.traverse(o => { if (o.userData.fx) { const on = !focus || !o.userData.part || focus.has(o.userData.part) || focus.has(o.userData.also); o.userData.dim = on ? 1 : .12; if (o.userData.op) o.material.opacity = o.userData.op * o.userData.dim; if (o.userData.flow) o.visible = on && !o.userData.hide; } });
}

/* ---------- mesh + geometry ---------- */
export function mesh(parent, geo, sys, fin, part, pos, rot) {
  const m = new THREE.Mesh(geo, mat('metal', sys, fin, 'on')); m.userData = { sys, fin, part };
  if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); parent.add(m); return m;
}
export const grp = (parent, pos, rot) => { const g = new THREE.Group(); if (pos) g.position.set(...pos); if (rot) g.rotation.set(...rot); parent?.add(g); return g; };
export const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
export const cylY = (r, h, r2 = r, s = 28) => new THREE.CylinderGeometry(r2, r, h, s);
export const cylZ = (r, h, r2 = r, s = 28) => cylY(r, h, r2, s).rotateX(PI / 2);
export const cylX = (r, h, r2 = r, s = 28) => cylY(r, h, r2, s).rotateZ(-PI / 2);
export const at = (g, x, y, z) => g.translate(x, y, z);
export const merge = a => mergeGeometries(a.map(g => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n; }));
export const smooth = (g, a = .6) => toCreasedNormals(g, a);
export const lathe = (pts, s = 36, a0 = 0, a1 = TAU) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), s, a0, a1);
export function extr(pts, d, hole) { // polygon in xy, extruded d along z, centred
  const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
  if (hole) for (const h of [].concat(hole)) { const q = new THREE.Path(); if (typeof h === 'number') q.absarc(0, 0, h, 0, TAU, true); else if (h.length === 3) q.absarc(h[0], h[1], h[2], 0, TAU, true); s.holes.push(q); }
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 28 }).translate(0, 0, -d / 2);
}
export function arcRing(ro, ri, h, a0 = 0, a1 = TAU, seg = 48) { // annular sector, axis z
  const p = []; const n = Math.max(3, Math.ceil(seg * (a1 - a0) / TAU)), full = a1 - a0 > TAU - .001;
  if (full) { for (let i = 0; i < n; i++) p.push([ro * Math.cos(i / n * TAU), ro * Math.sin(i / n * TAU)]); return smooth(extr(p, h, ri)); }
  for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); p.push([ro * Math.cos(a), ro * Math.sin(a)]); }
  for (let i = n; i >= 0; i--) { const a = lerp(a0, a1, i / n); p.push([ri * Math.cos(a), ri * Math.sin(a)]); }
  return smooth(extr(p, h));
}
function gearPts(Z, r, m, inner) {
  const p = TAU / Z, a = inner ? -.9 * m : .9 * m, d = inner ? 1.1 * m : -1.1 * m, o = [];
  for (let k = 0; k < Z; k++) for (const [f, R] of [[-.33, r + d], [-.15, r + a], [.15, r + a], [.33, r + d]]) o.push([R * Math.cos((k + f) * p), R * Math.sin((k + f) * p)]);
  return o;
}
export function gear(Z, m, w, bore = .08) { // spur gear, axis z, tooth centred on +x
  const r = Z * m / 2, holes = [bore]; const mid = (r - 1.6 * m + bore) / 2, hr = (r - 1.6 * m - bore) * .3;
  if (hr > .055) for (let i = 0; i < 6; i++) holes.push([mid * Math.cos(i * PI / 3 + .3), mid * Math.sin(i * PI / 3 + .3), Math.min(hr, mid * .4)]);
  return extr(gearPts(Z, r, m), w, holes);
}
export function ringGear(Z, m, w, wall = .12) {
  const r = Z * m / 2, R = r + 1.1 * m + wall, n = 64, o = []; for (let i = 0; i < n; i++) o.push([R * Math.cos(i / n * TAU), R * Math.sin(i / n * TAU)]);
  const s = new THREE.Shape(o.map(p => new THREE.Vector2(...p))); s.holes.push(new THREE.Path(gearPts(Z, r, m, true).reverse().map(p => new THREE.Vector2(...p))));
  return new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2);
}
export function bevel(Z, r, coneAngle, face = .3, bore = .1) { // bevel gear: big end at z=0, tapering toward +z apex
  const g = new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(gearPts(Z, r, 2 * r / Z).map(p => new THREE.Vector2(...p))); const h = new THREE.Path(); h.absarc(0, 0, bore, 0, TAU, true); s.holes.push(h); return s; })(), { depth: 1, bevelEnabled: false, curveSegments: 24 });
  const s = 1 - face, H = face * r / Math.tan(coneAngle), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const t = P.getZ(i), rr = Math.hypot(P.getX(i), P.getY(i)), k = rr > bore * 1.05 ? 1 - t * (1 - s) : 1; P.setXYZ(i, P.getX(i) * k, P.getY(i) * k, t * H); }
  g.computeVertexNormals(); return g;
}
// angle of gear B so its teeth interlock with gear A (at angle a), B lying in direction phi from A
export const meshB = (a, Za, Zb, phi) => phi + PI + PI / Zb - (Za / Zb) * (a - phi);
export const meshRing = (planet, Zp, Zr, phi) => phi + PI / Zr + (Zp / Zr) * (planet - phi);
export function sweep(pts, rad, seg = 48, sides = 14, a0 = 0, a1 = TAU) { // tube through points, rad = number or t=>r
  const c = new THREE.CatmullRomCurve3(pts.map(p => Array.isArray(p) ? V(...p) : p), false, 'centripetal'), R = typeof rad === 'function' ? rad : () => rad;
  const fr = c.computeFrenetFrames(seg), pos = [], idx = [], q = V(0, 0, 0);
  for (let i = 0; i <= seg; i++) { c.getPointAt(i / seg, q); const r = R(i / seg); for (let j = 0; j <= sides; j++) { const a = lerp(a0, a1, j / sides), n = fr.normals[i], b = fr.binormals[i], x = Math.cos(a) * r, y = Math.sin(a) * r; pos.push(q.x + n.x * x + b.x * y, q.y + n.y * x + b.y * y, q.z + n.z * x + b.z * y); } }
  const w = sides + 1; for (let i = 0; i < seg; i++) for (let j = 0; j < sides; j++) { const k = i * w + j; idx.push(k, k + 1, k + w, k + 1, k + w + 1, k + w); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); return g;
}
export const curve = pts => new THREE.CatmullRomCurve3(pts.map(p => Array.isArray(p) ? V(...p) : p), false, 'centripetal');
export function spring(r, w, turns = 6, h = 1) { const p = []; const n = turns * 14; for (let i = 0; i <= n; i++) { const a = i / n * turns * TAU; p.push(V(r * Math.cos(a), h * i / n, r * Math.sin(a))); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), n, w, 5); }
export function rod2(a, b, r, r2 = r, s = 12) { // cylinder between two points
  const A = V(...a), B = V(...b), d = B.clone().sub(A), g = new THREE.CylinderGeometry(r2, r, d.length(), s);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); return g.translate(...A.add(B).multiplyScalar(.5).toArray());
}
export function wheelBlades(n, rHub, rIn, rOut, h, twist) { // compressor / turbine / impeller wheel, axis z, inlet at +z
  const g = [lathe([[.001, h], [rHub * .55, h], [rHub, h * .5], [rOut * .55, h * .15], [rOut, 0], [rOut, -.03], [.001, -.03]], 30).rotateX(PI / 2)];
  for (let i = 0; i < n; i++) { const pos = [], idx = [], S = 8; for (let k = 0; k <= S; k++) { const t = k / S, ang = i / n * TAU + twist * t * t; const r0 = lerp(rHub * .7, rOut, t), z0 = lerp(h * .8, .0, Math.pow(t, .7)), z1 = lerp(h, h * .3, t), r1 = lerp(rIn, rOut, t * t); pos.push(r0 * Math.cos(ang), r0 * Math.sin(ang), z0, r1 * Math.cos(ang + .12 * twist), r1 * Math.sin(ang + .12 * twist), z1); if (k < S) { const q = k * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); b.setIndex(idx); b.computeVertexNormals(); g.push(b); }
  return merge(g);
}

/* ---------- belts and chains ---------- */
export function beltPath(cs) { // convex loop around circles, anticlockwise
  const mx = cs.reduce((s, c) => s + c.x, 0) / cs.length, my = cs.reduce((s, c) => s + c.y, 0) / cs.length;
  const C = [...cs].sort((a, b) => Math.atan2(a.y - my, a.x - mx) - Math.atan2(b.y - my, b.x - mx)), n = C.length, ang = [], seg = [];
  for (let i = 0; i < n; i++) { const a = C[i], b = C[(i + 1) % n], dx = b.x - a.x, dy = b.y - a.y, D = Math.hypot(dx, dy), k = (a.r - b.r) / D, q = Math.sqrt(Math.max(0, 1 - k * k)); ang.push(Math.atan2((-dx * q + dy * k) / D, (dy * q + dx * k) / D)); }
  let L = 0;
  for (let i = 0; i < n; i++) { const c = C[i], a0 = ang[(i + n - 1) % n], da = mod(ang[i] - a0, TAU); seg.push({ s: L, l: da * c.r, c, a0 }); L += da * c.r; const d = C[(i + 1) % n], a = ang[i]; const p = [c.x + c.r * Math.cos(a), c.y + c.r * Math.sin(a)], q = [d.x + d.r * Math.cos(a), d.y + d.r * Math.sin(a)], l = Math.hypot(q[0] - p[0], q[1] - p[1]); seg.push({ s: L, l, p, q }); L += l; }
  return { len: L, at(s) { s = mod(s, L); const g = seg.find(g => s <= g.s + g.l) || seg[seg.length - 1], t = s - g.s; if (g.c) { const a = g.a0 + t / g.c.r; return [g.c.x + g.c.r * Math.cos(a), g.c.y + g.c.r * Math.sin(a), a + PI / 2]; } const f = g.l ? t / g.l : 0; return [lerp(g.p[0], g.q[0], f), lerp(g.p[1], g.q[1], f), Math.atan2(g.q[1] - g.p[1], g.q[0] - g.p[0])]; } };
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = V(1, 1, 1), _p = V(0, 0, 0);
export class Belt { // chain links or belt blocks running round circles in the xy plane
  constructor(parent, circles, z, { sys = 'timing', fin = 'dark', part, w = .08, h = .035, pitch = .07, fill = .78 } = {}) {
    this.z = z; this.path = beltPath(circles); this.n = Math.round(this.path.len / pitch); this.off = 0;
    this.m = new THREE.InstancedMesh(box(this.path.len / this.n * fill, h, w), mat('metal', sys, fin, 'on'), this.n); this.m.userData = { sys, fin, part }; this.m.frustumCulled = false; parent.add(this.m); this.move(0);
  }
  set(circles) { this.path = beltPath(circles); }
  move(d) { this.off = mod(this.off + d, this.path.len); for (let i = 0; i < this.n; i++) { const [x, y, a] = this.path.at(i / this.n * this.path.len + this.off); _e.set(0, 0, a); _q.setFromEuler(_e); _m.compose(_p.set(x, y, this.z), _q, _s.set(1, 1, 1)); this.m.setMatrixAt(i, _m); } this.m.instanceMatrix.needsUpdate = true; }
}

/* ---------- particle flows ---------- */
const dot = new THREE.IcosahedronGeometry(1, 1), arrow = new THREE.ConeGeometry(1, 2.4, 10);
export class Flow { // beads (or arrows) travelling along a curve
  constructor(parent, pts, color, { n = 10, size = .035, part, also, jitter = 0, arrows = false, to } = {}) {
    const c = pts.getPointAt ? pts : curve(pts); this.S = 60; this.tab = c.getSpacedPoints(this.S); this.len = c.getLength(); this.n = n; this.t = 0; this.size = size; this.arrows = arrows;
    this.c0 = new THREE.Color(color); this.c1 = to ? new THREE.Color(to) : null;
    this.mat = new THREE.MeshBasicMaterial({ color: to ? 0xffffff : color, transparent: true, opacity: .95, toneMapped: false }); this.m = new THREE.InstancedMesh(arrows ? arrow : dot, this.mat, n); this.m.frustumCulled = false; this.m.userData = { fx: 1, flow: 1, part, also }; this.m.renderOrder = 3; parent.add(this.m);
    this.j = Array.from({ length: n }, () => [(Math.random() - .5) * jitter, (Math.random() - .5) * jitter, (Math.random() - .5) * jitter]); this.move(0);
  }
  move(d) {
    this.t = mod(this.t + d / this.len, 1); const up = V(0, 1, 0), a = V(0, 0, 0);
    for (let i = 0; i < this.n; i++) {
      const f = mod(this.t + i / this.n, 1), k = f * this.S, i0 = Math.min(this.S - 1, k | 0), A = this.tab[i0], B = this.tab[i0 + 1]; _p.lerpVectors(A, B, k - i0);
      const j = this.j[i], e = Math.min(1, Math.min(f, 1 - f) * 12); _p.x += j[0]; _p.y += j[1]; _p.z += j[2];
      if (this.arrows) _q.setFromUnitVectors(up, a.subVectors(B, A).normalize()); else _q.identity();
      _m.compose(_p, _q, _s.setScalar(this.size * e)); this.m.setMatrixAt(i, _m);
      if (this.c1) this.m.setColorAt(i, _c.copy(this.c0).lerp(this.c1, f));
    }
    this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true;
  }
  show(v) { this.m.scale.setScalar(v ? 1 : 0); }
}
const _c = new THREE.Color();
export function fx(parent, geo, color, opacity = .4, part, add) { // glowing / translucent effect mesh
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); m.userData = { fx: 1, part, dim: 1, op: opacity }; m.renderOrder = 4; parent.add(m); return m;
}
export function sprite(parent, text, pos, { size = .3, color = '#fff', bg } = {}) { // small in-scene caption

  const c = document.createElement('canvas'), x = c.getContext('2d'), F = '600 44px Barlow, "Sofia Sans", sans-serif'; x.font = F; const w = Math.ceil(x.measureText(text).width) + 36; c.width = w; c.height = 64; x.font = F; if (bg) { x.fillStyle = bg; x.beginPath(); x.roundRect(0, 0, w, 64, 12); x.fill(); } x.fillStyle = color; x.textBaseline = 'middle'; x.fillText(text, 18, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, toneMapped: false })); s.scale.set(size * w / 64, size, 1); s.position.set(...pos); s.renderOrder = 9; s.userData.fx = 1; parent.add(s); return s;
}
export function dispose(root) { root.traverse(o => { if (o.geometry && o.geometry !== dot && o.geometry !== arrow) o.geometry.dispose(); if (o.userData.fx && o.material) { o.material.map?.dispose(); o.material.dispose(); } }); root.removeFromParent(); }

export function studioEnv(renderer) { // softbox studio: gives the metal real highlights
  const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float h=p.y*.5+.5;gl_FragColor=vec4(mix(vec3(.10,.12,.15),vec3(.62,.68,.75),smoothstep(.25,.95,h)),1.);}' })));
  const L = (x, y, z, w, h, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  L(0, 12, 0, 12, 5, 9); L(11, 5, 6, 3, 10, 8); L(-11, 4, 5, 3, 9, 5); L(4, 3, -12, 9, 3, 5); L(6, -8, 6, 8, 2, 1.2);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .03).texture; p.dispose(); return t;
}
export const pathTag = (m, id) => { m.userData.path = id; return m; };
