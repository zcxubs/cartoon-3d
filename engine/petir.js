// "Petir di Lapangan Upacara" (~143 s): timeline, caption, gerak mulut, kamera, efek petir/hujan, infografis, kartu tips.
// petir.html?w=720&h=1280 -> window.frame(t) mengembalikan JPEG dataURL (seek-safe: tiap frame murni fungsi dari t).
import * as THREE from 'three';
import { makeChar, CAST, toon, mk } from './ulangan-chars.js';
import { buildWorld, POLE } from './petir-world.js';
import { drawInfo } from './petir-info.js';

const Q = new URLSearchParams(location.search);
const WW = +(Q.get('w') || 540), HH = +(Q.get('h') || 960);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, YA = V(0, 1, 0);
for (const [fam, url, w] of [['Anton', './node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2', '400'], ['InterB', './node_modules/@fontsource/inter/files/inter-latin-900-normal.woff2', '900']]) {
  try { const f = new FontFace(fam, `url(${url})`, { weight: w }); await f.load(); document.fonts.add(f); } catch (e) { console.log('font not available:', fam); }
}
const TL = await (await fetch('./film/petir-timeline.json')).json();
const ENV = await (await fetch('./film/petir-env.json')).json();
const C = TL.cues, DUR = TL.duration, SN = TL.sent;
const T = i => SN[i].t0, E = i => SN[i].t1;

// ---------- renderer & cahaya ----------
const canvas = document.createElement('canvas'); canvas.width = WW; canvas.height = HH; document.body.appendChild(canvas);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(WW, HH, false); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, WW / HH, 0.05, 200);
const hemi = new THREE.HemisphereLight('#fff6e6', '#9a8d6e', 1.35); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d6', 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
sun.position.set(-6, 12, -5); sun.target.position.set(1.5, 0, 1.5); scene.add(sun, sun.target);
{ const sc = sun.shadow.camera; sc.left = sc.bottom = -9; sc.right = sc.top = 9; sc.near = 1; sc.far = 40; sc.updateProjectionMatrix(); }
const W3 = buildWorld(scene, 'Anton, InterB, sans-serif');

// ---------- tokoh ----------
const mkc = (cfg, name) => { const c = makeChar(cfg); c.name = name; scene.add(c.root); return c; };
const UN = { shirt: '#f4f1ea', pants: '#8d93a0' };
const CROWD_CFG = [
  ['budi', CAST.budi], ['sinta', CAST.sinta], ['raka', CAST.raka], ['dito', CAST.dito], ['siti', CAST.siti], ['rina', CAST.rina], ['anto', CAST.anto],
  ['x1', { ...CAST.raka, skin: '#e2a676', hair: '#2a2220', style: 'bangs', scale: 0.98 }], ['x2', { ...CAST.sinta, skin: '#c98a5c', hair: '#3b2a1d', style: 'bob', scale: 0.96 }],
  ['x3', { ...CAST.anto, skin: '#f0b98d', hair: '#6a3a1a', style: 'cap', scale: 1.0 }], ['x4', { ...CAST.siti, skin: '#d99a68', hijab: '#e9eef7', scale: 0.96 }],
  ['x5', { ...CAST.budi, skin: '#f3c39b', hair: '#1f1a1a', style: 'spike', scale: 0.99 }], ['x6', { ...CAST.rina, skin: '#e8b48a', hair: '#4a2c1a', style: 'ponytail', scale: 0.97 }], ['x7', { ...CAST.dito, glasses: false, skin: '#cf9460', hair: '#2a2220', style: 'cap', scale: 1.02 }]];
const crowd = CROWD_CFG.map(([n, cfg], i) => { const c = mkc(cfg, n); c.i = i; c.fx = (i % 7) * 1.0 - 3.0 + (i >= 7 ? 0.5 : 0); c.fz = i < 7 ? 2.3 : 3.3; c.rk = (i * 37 % 11) / 11; return c; });
const byName = n => crowd.find(c => c.name === n);
const raka = byName('raka');
const bagas = mkc({ ...CAST.bagas, style: 'cap', hl: 0.07 }, 'bagas');
const slamet = mkc({ skin: '#bf8454', hair: '#22335a', style: 'cap', hl: 0.06, shirt: '#2c3f6b', pants: '#2c3f6b', bw: 1.12, scale: 1.04, shoe: '#1f1a1f', badge: '#e6c43a' }, 'slamet');
const ratna = mkc(CAST.ratna, 'ratna');
// topi satpam + kumis Pak Slamet
{ const cap = mk(new THREE.SphereGeometry(0.315, 28, 12, 0, PI * 2, 0, PI / 2), toon('#22335a'), 0.004); cap.scale.set(1, 0.8, 0.6); cap.position.set(0, 0.1, 0.0); slamet.head.add(cap);
  const brim = mk(new THREE.BoxGeometry(0.3, 0.02, 0.14), toon('#2c4278'), 0.002); brim.position.set(0, 0.2, 0.16); slamet.head.add(brim);
  const badge = mk(new THREE.CylinderGeometry(0.04, 0.04, 0.02, 12).rotateX(PI / 2), toon('#e6c43a'), 0.002); badge.position.set(0, 0.25, 0.1); slamet.head.add(badge);
  const st = mk(new THREE.SphereGeometry(0.1, 14, 10), toon('#241a16'), 0.003); st.scale.set(0.7, 0.16, 0.3); st.position.set(0, -0.1, 0.065); slamet.head.add(st); }
// rambut Bagas yang bisa berdiri satu per satu
const SPK = []; { const hairM = toon('#1f1a1a'); for (let k = 0; k < 11; k++) { const x = -0.25 + k * 0.05; const sp = mk(new THREE.ConeGeometry(0.036, 1, 8), hairM, 0.004); const yb = Math.sqrt(Math.max(0.0, 0.3 * 0.3 - x * x)) * 0.97; sp.userData = { x, yb, k }; sp.position.set(x, yb, 0.0); sp.rotation.z = -x * 2.2; sp.visible = false; bagas.head.add(sp); SPK.push(sp); } }

// ---------- jalur & posisi ----------
const BAG0 = V(0.28, 0, -0.85), RUN_V = 3.5;
const slot = j => V(5.2 + (j % 3) * 0.55, 0, -1.0 + Math.floor(j / 3) * 0.5);
const stand = (c, p, yaw) => { c.root.position.set(p.x, 0, p.z); c.P.yaw = yaw; };
// 1 segmen lari dari a ke b mulai ts
function seg(t, ts, a, b, v) { const L = Math.hypot(b.x - a.x, b.z - a.z), d = clamp((t - ts) * v, 0, L), k = L ? d / L : 1; return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, d, run: t > ts && d < L, yaw: Math.atan2(b.x - a.x, b.z - a.z), L }; }
const bagTs = T(46) + 1.0, partyTs = T(47) - 0.12, B1 = V(6.4, 0, 1.8);
const bagPath = t => t < partyTs ? { x: BAG0.x, z: BAG0.z, run: false, d: 0, yaw: PI } : seg(t, partyTs, BAG0, B1, RUN_V);
const OFF = { raka: V(-0.15, 0, -0.55), slamet: V(-0.15, 0, 0.55) };
function pathFor(who, t, home) {
  if (who === 'bagas') return bagPath(t);
  if (who === 'raka' || who === 'slamet') {
    const off = OFF[who], meet = BAG0.clone().add(off), fin = B1.clone().add(off), ts = T(46) + 0.05, v = Math.hypot(meet.x - home.x, meet.z - home.z) / 0.95;
    if (t < partyTs) { const s = seg(t, ts, home, meet, v); return { ...s, yaw: s.run ? s.yaw : (s.d >= s.L - 1e-3 && t > ts ? PI / 2 : home.yaw) }; }
    const b = bagPath(t); return { x: b.x + off.x, z: b.z + off.z, run: b.run, d: b.d + 3, yaw: b.run ? PI / 2 : -PI / 2 };
  }
  return null;
}
const RAKA_HOME = V(raka.fx, 0, raka.fz), SLA_HOME = V(3.6, 0, -0.2);
RAKA_HOME.yaw = PI; SLA_HOME.yaw = PI;
const RATNA_HOME = V(-3.2, 0, -1.0), RATNA_FIN = V(5.6, 0, 2.9);

// ---------- gerak mulut dari volume suara asli ----------
function mouthFor(who, t) {
  const L = TL.lines.find(l => l.who === who && t >= l.t0 && t < l.t1); if (!L) return null;
  const v = ENV[L.env][Math.floor((t - L.t0 + L.src0) * 100)] ?? 0;
  return v > 0.55 ? 'open' : v > 0.2 ? 'o' : 'flat';
}
const withMouth = (e, who, t) => { const m = mouthFor(who, t); return m ? e.split(':')[0] + ':' + m : e; };
const hold = (t, i) => t >= T(i) && t < E(i) + 0.15;

// ---------- pose bantu ----------
function runPose(c, d, fast = 1) {
  const P = c.P, ph = d * PI * 2 / 1.4;
  for (const [s, o] of [['L', 0], ['R', PI]]) { const q = ph + o, b = V(s === 'L' ? -0.1 : 0.1, 0.035, 0.02);
    P['foot' + s].copy(b); P['foot' + s].z += 0.24 * Math.sin(q); P['foot' + s].y += 0.13 * Math.max(0, Math.cos(q));
    P['hand' + s].set(P['hand' + s].x, 0.62, 0.03 + 0.2 * Math.sin(q + PI)); }
  P.bob = 0.03 * Math.abs(Math.sin(ph)); P.lean.x = 0.14 * fast; P.hip.y = 0.46;
}
const idleSway = (c, t, a = 0.006) => { c.P.bob = a * Math.sin(t * 1.7 + c.i * 1.3 + (c.name.length)); c.P.hr = 0.015 * Math.sin(t * 0.9 + c.i * 2.1); };
const lookUp = (P, k, amt = 0.45) => { P.hp = -amt * k; P.lean.x = -0.04 * k; };

// ---------- murid ----------
function poseCrowd(c, t) {
  c.reset(); c.pallor = 0; c.sweat = 0; const P = c.P, i = c.i;
  idleSway(c, t);
  const slotP = slot(i);
  let x = c.fx, z = c.fz, yaw = PI, run = null;
  const ts = T(47) - 0.3 + c.rk * 0.5 + (i >= 7 ? 0.1 : 0), v = RUN_V + 0.5 * ((i * 7) % 3) * 0.4;
  if (t >= ts) { const s = seg(t, ts, V(c.fx, 0, c.fz), slotP, v); x = s.x; z = s.z; if (s.run) { yaw = s.yaw; run = s; } else yaw = -PI / 2; }
  c.root.position.set(x, 0, z); P.yaw = yaw;
  let e = 'dot:flat';
  // panas
  if (t < T(3)) { c.sweat = i % 3 === 0 || c.name === 'dito' ? 1 : 0; e = (i % 4 === 0) ? 'worry:flat' : 'dot:flat'; P.hp = 0.06; }
  // hormat bendera
  if (t >= T(1) - 0.2 && t < E(1) + 0.6) { const k = ease((t - T(1) + 0.2) / 0.35) * (1 - ease((t - E(1) - 0.3) / 0.3)); P.handR.lerp(V(0.13, 1.4, 0.14), k); P.poleArmR.lerp(V(1, 0.3, -0.3), k); }
  // menengok langit saat kilat
  const up = ease((t - T(6)) / 0.4) * (1 - ease((t - T(21)) / 0.5)); if (up > 0) { lookUp(P, up, 0.4); if (!run) e = i % 2 ? 'worry:flat' : 'dot:flat'; }
  if (t >= T(21) && t < T(46)) { const w = ease((t - T(21)) / 0.5); P.hp = lerp(P.hp, 0.0, w); if (t >= T(28)) e = i % 2 ? 'worry:wavy' : 'worry:flat'; if (t >= T(30)) { P.bob = 0.0; P.hr = 0.0; c.sweat = i % 2; } }
  if (t >= T(33) && t < T(46)) { e = i % 3 === 0 ? 'shock:o' : 'worry:flat'; c.pallor = 0.25 * ease((t - T(33)) / 1.0); }
  if (t >= T(45)) e = 'shock:o';
  if (run) { runPose(c, run.d); e = 'worry:o'; }
  else if (t >= ts && t < C.strike) { P.hp = 0.05; e = 'worry:flat'; c.sweat = i % 2; }
  if (t >= C.strike - 0.05) { const j = ease((t - C.strike + 0.05) / 0.15); P.lean.x = -0.1 * j * Math.exp(-(t - C.strike) * 2.2); e = t < C.strike + 2.5 ? 'shock:o' : 'worry:o'; P.yaw = -PI / 2; c.pallor = 0.5; }
  if (t >= C.tips0 && t < C.end) { e = i % 2 ? 'worry:flat' : 'dot:flat'; P.yaw = -PI / 2 + 0.12 * Math.sin(i); }
  c.setExpr(e); c.update(t);
}

// ---------- Bagas ----------
let bagasHeadW = V();
function poseBagas(t) {
  const c = bagas; c.reset(); const P = c.P; c.pallor = 0; c.sweat = 0; const S = c.S, bp = bagPath(t);
  c.root.position.set(bp.x, 0, bp.z); P.yaw = bp.run ? PI / 2 : PI;
  P.bob = 0.005 * Math.sin(t * 1.5);
  let e = 'angry:smirk';
  const hand = (side, y, dx = 0) => { const w = V(POLE.x + 0.1 + dx, y, POLE.z - 0.05); return c.worldToRig(w); };
  // sebelum s21: berdiri bosan di samping tiang; s21: tangan di pinggang
  P.handL.set(-0.3, 0.52, -0.02); P.handR.set(0.3, 0.52, -0.02); P.poleArmL.set(-1, -0.2, -0.4); P.poleArmR.set(1, -0.2, -0.4);
  if (t < T(21)) { e = 'flat:flat'; P.handL.set(-0.27, 0.6, 0.03); P.handR.set(0.27, 0.6, 0.03); P.lean.x = 0.03; }
  // menarik tali bendera (s22..s25)
  const ropeK = ease((t - T(22) + 0.2) / 0.3) * (1 - ease((t - E(25) - 0.2) / 0.4));
  if (ropeK > 0) { c.update(t); const ph = (t - T(22)) * 1.6; const yR = 1.45 - 0.55 * ((ph) % 1), yL = 1.45 - 0.55 * ((ph + 0.5) % 1);
    P.handR.lerp(hand('R', yR, 0.0), ropeK); P.handL.lerp(hand('L', yL, 0.02), ropeK); P.lean.x = -0.08 * Math.sin(ph * PI * 2) * ropeK; P.bob += 0.012 * Math.abs(Math.sin(ph * PI * 2)) * ropeK; }
  // menunjuk langit menantang (s24-s25)
  if (t >= T(24) && t < T(26)) { const k = ease((t - T(24)) / 0.3) * (1 - ease((t - E(25) - 0.2) / 0.3)); P.handL.lerp(V(-0.2, 1.5, 0.12), k * (t >= T(25) ? 1 : 0.0)); P.poleArmL.lerp(V(-0.5, 0.2, -0.4), k); if (t >= T(25)) P.hp = -0.2 * k; }
  // memegang tiang (s26 -> )
  if (t >= E(25) + 0.2 && t < T(46)) { const k = ease((t - E(25) - 0.2) / 0.4); c.update(t); P.handR.lerp(c.worldToRig(V(POLE.x + 0.07, 1.15, POLE.z - 0.04)), k); P.poleArmR.set(0.8, 0.1, -0.3); P.handL.set(-0.3, 0.52, -0.02); }
  if (t >= T(27) && t < E(27) + 0.1) { e = withMouth('angry:smirk', 'bagas', t); P.hp = -0.03 + 0.04 * Math.sin(t * 9); }
  if (t >= T(28) && t < T(31)) e = 'angry:flat';
  if (t >= T(31) && t < T(33)) { e = (t - T(31)) % 1.4 < 0.7 ? 'side:flat' : 'dot:flat'; P.hy = 0.25 * Math.sin((t - T(31)) * 2.4); }
  if (t >= T(33)) e = 'worry:flat';
  if (t >= T(34)) { e = 'shock:o'; P.lean.x = -0.05; }
  if (t >= C.pale) { const k = ease((t - C.pale) / 0.5); c.pallor = 0.9 * k; c.sweat = 1; e = 'worry:wavy'; P.hr = 0.05 * Math.sin(t * 22) * k; }
  if (t >= T(37) && t < E(37) + 0.1) { e = withMouth('worry:wavy', 'bagas', t); P.hp = -0.03 + 0.05 * Math.sin(t * 9); }
  // ditarik lari (s46..)
  if (t >= T(46) + 0.7) { e = 'shock:o'; c.pallor = 0.9; P.hand = null; }
  if (bp.run) { const k = 1; runPose(c, bp.d, 0.6); P.handL.set(-0.3, 1.0, 0.2); P.handR.set(0.3, 1.0, 0.2); P.lean.x = -0.1; e = 'shock:o'; }
  if (t >= bagTs - 0.3 && !bp.run && t < partyTs) { P.lean.x = -0.12; P.handL.set(-0.3, 0.95, 0.25); P.handR.set(0.3, 0.95, 0.25); }
  if (t >= partyTs && !bp.run) { P.yaw = lerp(PI / 2, -PI / 2, ease((t - (partyTs + bp.L / RUN_V)) / 0.5)); }
  if (t >= C.strike) { e = t < C.strike + 3 ? 'shock:o' : 'dot:flat'; c.pallor = 0.9; c.sweat = 1; P.lean.x = 0; P.hp = 0; P.handL.set(-0.27, 0.6, 0.03); P.handR.set(0.27, 0.6, 0.03); P.hr = 0.0; }
  c.pallor = Math.max(c.pallor, 0);
  c.setExpr(e); c.update(t);
  // rambut berdiri satu per satu
  const g0 = T(33), g1 = E(34) + 0.2; c.head.getWorldPosition(bagasHeadW);
  SPK.forEach((sp, k) => { const o = (k % 2 ? 5 - (k >> 1) : (k >> 1)) / 6, kk = ease((t - (g0 + o * (g1 - g0) * 0.9)) / 0.5); sp.visible = kk > 0.001;
    const L = 0.02 + 0.3 * kk * (0.85 + 0.15 * Math.sin(k * 3.1)); sp.scale.set(1, L, 1); sp.position.set(sp.userData.x, sp.userData.yb + L / 2 * 0.9, 0); sp.rotation.z = -sp.userData.x * 2.4 + 0.12 * Math.sin(t * 17 + k) * kk * (t < C.strike ? 1 : 0.15); sp.position.z = 0.0; });
  if (t >= T(35) && t < E(35)) { const q = Math.floor((t - T(35)) / (E(35) - T(35)) * SPK.length); SPK.forEach((sp, k) => { if (k === q) sp.scale.y *= 1.25; }); }
}

// ---------- Pak Slamet ----------
function poseSlamet(t) {
  const c = slamet; c.reset(); const P = c.P; c.pallor = 0; c.sweat = 0; c.i = 99;
  const sp = pathFor('slamet', t, SLA_HOME); c.root.position.set(sp.x, 0, sp.z); P.yaw = (t < T(46) + 0.05) ? PI : sp.yaw;
  P.bob = 0.004 * Math.sin(t * 1.4); let e = 'flat:flat';
  const up = ease((t - T(5) + 0.1) / 0.4) * (1 - ease((t - T(21)) / 0.4)); if (up > 0) { lookUp(P, up, 0.5); e = 'flat:flat'; }
  if (t >= T(7) && t < T(21)) { P.hp = -0.18; e = 'worry:flat'; }
  // hitung dengan jari: tangan terangkat, naik tiap angka
  const cnt = (i) => { const ws = TL.count[String(i)]; return ws.filter(w => t >= w).length; };
  for (const i of [8, 13, 17]) if (t >= T(i) - 0.15 && t < E(i) + 0.4) { const n = cnt(i), k = ease((t - T(i) + 0.15) / 0.2) * (1 - ease((t - E(i) - 0.2) / 0.2)); const pulse = n ? Math.exp(-(t - TL.count[String(i)][n - 1]) * 9) : 0;
    P.handR.lerp(V(0.3, 1.3 + 0.07 * pulse, 0.18), k); P.poleArmR.set(1, 0.2, -0.4); e = withMouth('worry:flat', 'slamet', t); }
  if (t >= T(18) && t < T(21)) { e = 'shock:o'; c.sweat = 1; c.pallor = 0.3; P.lean.x = -0.08; }
  if (t >= T(19) && t < E(19)) e = withMouth('shock:o', 'slamet', t);
  if (t >= T(21) && t < T(46)) { e = t >= T(33) ? 'worry:flat' : 'flat:flat'; P.hp = 0.0; if (t >= T(30)) c.sweat = 1; }
  if (t >= T(46) + 0.05 && sp.run) { runPose(c, sp.d); e = 'worry:o'; }
  if (t >= T(46) + 0.7 && t < partyTs) { P.lean.x = 0.1; }
  if (t >= partyTs && !sp.run) P.yaw = -PI / 2;
  // menarik Bagas: tangan terjulur ke bahu Bagas
  if (t >= T(46) + 0.9 && t < C.strike - 0.3) { const b = bagPath(t); c.update(t); P.handR.copy(c.worldToRig(V(b.x, 1.05, b.z + 0.1))); P.handL.copy(P.handR).add(V(-0.05, 0, 0)); P.poleArmR.set(0.5, 0.3, -0.2); P.poleArmL.set(-0.5, 0.3, -0.2); }
  if (t >= C.strike - 0.05) { e = t < C.strike + 2.5 ? 'shock:o' : 'worry:flat'; P.yaw = -PI / 2; P.lean.x = -0.08 * Math.exp(-(t - C.strike) * 2); c.sweat = 1; }
  if (t >= T(58)) { const k = ease((t - T(58)) / 0.5); P.hp = -0.45 * k; P.yaw = -PI / 2 + 0.2 * k; e = 'worry:flat'; }
  if (t >= T(59) - 0.05) e = withMouth('worry:flat', 'slamet', t);
  c.setExpr(e); c.update(t);
}
// ---------- Bu Ratna ----------
function poseRatna(t) {
  const c = ratna; c.reset(); const P = c.P; c.pallor = 0; c.sweat = 0;
  const run0 = T(47) - 0.2; let pos = RATNA_HOME.clone(), run = null; P.yaw = PI / 2; c.i = 98;
  if (t >= run0) { const s = seg(t, run0, RATNA_HOME, RATNA_FIN, 3.3); pos.set(s.x, 0, s.z); if (s.run) { run = s; P.yaw = PI / 2; } else P.yaw = -PI / 2; }
  c.root.position.copy(pos); P.bob = 0.004 * Math.sin(t * 1.3);
  let e = 'flat:flat';
  const cup = (a, b) => ease((t - a + 0.2) / 0.25) * (1 - ease((t - b - 0.1) / 0.25));
  const k1 = cup(T(26), C.vey1_t1), k2 = cup(T(45), C.vey2_t1), k = Math.max(k1, k2);
  if (k > 0) { P.handR.lerp(V(0.12, 1.13, 0.22), k); P.poleArmR.set(1, 0.4, -0.3); P.handL.lerp(V(-0.14, 1.12, 0.22), k); P.poleArmL.set(-1, 0.4, -0.3); P.hp = -0.05 * k; e = 'worry:flat'; }
  if (t >= C.vey1_t0 && t < C.vey1_t1) e = withMouth('worry:flat', 'ratna', t);
  if (t >= C.vey2_t0 && t < C.vey2_t1) { e = withMouth('worry:flat', 'ratna', t); P.lean.x = -0.05; }
  if (run) { runPose(c, run.d); e = 'worry:o'; }
  if (t >= C.strike - 0.05) { e = 'shock:o'; c.sweat = 1; P.yaw = -PI / 2; }
  if (t >= C.tips0) e = 'worry:flat';
  c.setExpr(e); c.update(t);
}

// ---------- kilat, guntur, hujan, cuaca ----------
const pulses = c0 => { const d = t => t - c0; return t => { const x = d(t); return (x >= 0 && x < 0.07) ? 1 : (x >= 0.07 && x < 0.13) ? 0.15 : (x >= 0.13 && x < 0.34) ? 0.85 * (1 - (x - 0.13) / 0.21) : 0; }; };
const FL = [pulses(C.flash1), pulses(C.flash2), pulses(C.flash3)], FS = pulses(C.strike);
const flashAt = t => Math.max(FL[0](t) * 0.7, FL[1](t) * 0.8, FL[2](t) * 0.95, FS(t) * 1.4);
const THUNDER = [[C.thunder1, 0.004], [C.thunder2, 0.008], [C.thunder3, 0.016], [C.strike, 0.026]];
const shakeAmp = t => THUNDER.reduce((a, [c0, m]) => a + (t >= c0 ? m * Math.exp(-(t - c0) * (m > 0.02 ? 2.2 : 3.2)) : 0), 0) + (t >= C.hum && t < C.strike ? 0.0016 * ease((t - C.hum) / 1.5) : 0);
const STORM_PTS = [[0, 0], [T(5), 0.05], [T(6), 0.35], [T(12), 0.55], [T(16), 0.75], [T(21), 0.85], [T(26), 0.95], [T(28), 1.15], [T(30), 1.4], [T(33), 1.7], [C.strike + 1, 1.7], [E(50), 1.35], [C.end, 1.15]];
const storm = t => { for (let i = 1; i < STORM_PTS.length; i++) if (t <= STORM_PTS[i][0]) { const [a, b] = [STORM_PTS[i - 1], STORM_PTS[i]]; return lerp(a[1], b[1], clamp((t - a[0]) / Math.max(b[0] - a[0], 1e-3))); } return STORM_PTS.at(-1)[1]; };
const rainCount = t => t < C.drizzle ? 0 : t < C.strike ? 40 + 330 * clamp((t - C.drizzle) / 4) : 370 + 530 * ease((t - C.strike) / 2.5);
const rainSpeed = t => t < C.hush ? 1 : t < C.strike ? 0.05 : 1;
const RDT = 0.02, RP = [0]; for (let i = 1; i <= Math.ceil(DUR / RDT) + 2; i++) RP.push(RP[i - 1] + rainSpeed(i * RDT) * RDT * 9);
const rainPhase = t => { const f = clamp(t, 0, DUR) / RDT, i = Math.floor(f); return lerp(RP[i], RP[i + 1] ?? RP[i], f - i); };
const windAmp = t => t < T(28) ? 1 : t < C.hush ? lerp(1, 0.2, (t - T(28)) / (C.hush - T(28))) : t < C.strike ? 0.0 : (0.9 + 0.6 * ease((t - C.strike) / 1.5));
const flagY = t => t < T(22) ? 1.1 : lerp(1.1, 4.45, ease((t - T(22)) / (T(26) - T(22))));
const boltAct = (c0, t) => { const x = t - c0; return (x >= 0 && x < 0.07) || (x >= 0.13 && x < 0.26); };

function world(t) {
  const st = storm(t); W3.applySky(st); const f = flashAt(t);
  sun.intensity = lerp(2.2, 0.5, clamp(st / 1.5)) + f * 1.5; hemi.intensity = lerp(1.35, 0.8, clamp(st / 1.5)) + f * 2.2;
  hemi.color.set(st > 1 ? '#c9d6ff' : '#fff6e6'); sun.color.set(st > 0.9 ? '#cfd8ff' : '#fff0d6');
  W3.clouds.rotation.y = t * 0.002;
  W3.boltOn(0, boltAct(C.flash1, t)); W3.boltOn(1, boltAct(C.flash2, t)); W3.boltOn(2, boltAct(C.flash3, t)); W3.boltOn(3, boltAct(C.strike, t));
  W3.rainSet(rainCount(t), rainPhase(t), t > C.strike ? 0.6 : 0.4);
  W3.flagPose(t, flagY(t), windAmp(t), t >= C.strike + 0.05, 0.3 + 0.7 * ease((t - T(22)) / 1.5));
  // hangus, asap, percik
  W3.scorch.visible = t >= C.strike; W3.scorch.material.opacity = ease((t - C.strike) / 0.2);
  W3.smoke.forEach((m, k) => { const u = t - C.strike - 0.15; m.visible = u > 0; if (u > 0) { const ph = ((u * 0.6 + k / 7) % 1); m.position.set(POLE.x + 0.1 * Math.sin(k + u), POLE.h + 0.1 + ph * 1.9, POLE.z); m.scale.setScalar(0.5 + ph * 1.6); m.material.opacity = 0.55 * (1 - ph) * ease(u / 0.4) * (1 - ease((u - 6) / 3)); } });
  const on = t >= C.hum && t < C.strike;
  W3.sparks.forEach((m, k) => { m.visible = on && Math.sin(t * 31 + k * 5.1) > -0.25; if (m.visible) { const a = t * 9 + k * 1.7, r = 0.22 + 0.12 * (k % 3);
    if (k < 5) m.position.set(bagasHeadW.x + Math.cos(a) * r, bagasHeadW.y + 0.1 + Math.sin(a * 1.3) * 0.25 + 0.25, bagasHeadW.z + Math.sin(a) * 0.1 - 0.05);
    else m.position.set(POLE.x + Math.cos(a) * 0.15, POLE.h + 0.08 + Math.sin(a * 1.7) * 0.12, POLE.z + Math.sin(a) * 0.15); } });
}

// ---------- kamera ----------
const Z = (t, c0, c1) => clamp((t - c0) / Math.max(c1 - c0, 1e-3));
function look(p, tg, fov = 45, roll = 0) { camera.position.copy(p); camera.up.set(0, 1, 0); camera.lookAt(tg); if (roll) camera.rotateZ(roll); camera.fov = fov; camera.updateProjectionMatrix(); }
const hv = V();
function cameraFor(t) {
  let i = 0; while (i + 1 < SN.length && SN[i + 1].t0 <= t) i++;
  const u = Z(t, T(i), E(i)), L = (a, b, k = u) => V(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));
  const slaF = [3.4, 1.4, -1.7];
  const bagF = (a = 0) => look(V(0.3, 1.36, lerp(-3.0, -2.55, u)), V(bagas.root.position.x, 1.3, bagas.root.position.z), 34 - a);
  switch (true) {
    case i === 0: return look(L([6.5, 3.4, -7.5], [5.0, 2.6, -6.2]), V(0.5, 1.4, 2.5), 52);
    case i === 1: return look(L([-1.5, 1.35, -1.0], [-0.8, 1.35, -0.9]), V(0.2, 1.25, 2.4), 58);
    case i === 2: { const d = crowd[3]; d.head.getWorldPosition(hv); return look(L([0.5, 1.4, -0.2], [0.4, 1.38, 0.2]), hv.clone().add(V(0, -0.05, 0)), 44); }
    case i === 3 || i === 4: { const k = Z(t, T(3), E(4)); return look(L([-2.0, 1.25, -4.9], [-2.45, 1.2, -3.55], k), V(-2.6, 1.17, -2.2), 42); }
    case i === 5: return look(L([3.2, 0.8, -2.4], [3.5, 0.95, -2.2]), V(3.6, 1.45, -0.2), 54);
    case i === 6: return look(V(0.6, 1.0, -0.3), V(2.0, 5.0, 12), 62);
    case i === 7 || i === 8: return look(L([3.55, 1.45, -2.4], [3.62, 1.42, -2.1], Z(t, T(7), E(8))), V(3.6, 1.38, -0.2), 44);
    case i >= 9 && i <= 11: return look(L([-0.5, 1.8, -2.8], [0.4, 1.7, -3.0], Z(t, T(9), E(11))), V(0.3, 1.4, 2.8), 55);
    case i === 12: return look(V(-0.6, 1.0, -0.3), V(-2.5, 5.0, 12), 62);
    case i === 13: return look(L([3.55, 1.45, -2.3], [3.64, 1.42, -2.0], u), V(3.6, 1.38, -0.2), 42);
    case i === 14 || i === 15: return look(L([2.0, 1.6, -3.0], [1.4, 1.6, -3.2], Z(t, T(14), E(15))), V(-0.5, 1.5, 3), 52);
    case i === 16: return look(V(0.6, 1.0, -0.3), V(3.0, 5.0, 12), 62);
    case i === 17: return look(L([3.5, 1.45, -2.1], [3.62, 1.42, -1.8]), V(3.6, 1.38, -0.2), 38);
    case i === 18: return look(V(0, 1.25, -2.5), V(0, 1.7, 3), 60);
    case i === 19 || i === 20: return look(L([3.6, 1.42, -1.9], [3.62, 1.4, -1.5], Z(t, T(19), E(20))), V(3.6, 1.38, -0.2), 36);
    case i === 21: return bagF();
    case i >= 22 && i <= 23: { const k = Z(t, T(22), E(24)); return look(L([-3.2, 1.8, -3.2], [-2.0, 2.4, -3.3], k), V(0.2, lerp(1.6, 3.4, k), POLE.z), 58); }
    case i === 24: return look(L([0.9, 0.7, -2.6], [0.6, 0.8, -2.4]), V(0.28, 1.4, -0.95), 45);
    case i === 25: return look(L([0.5, 0.4, -2.4], [0.4, 0.45, -2.2]), V(0.28, 1.9, -1.0), 52);
    case i === 26: return look(L([-0.8, 1.38, -0.85], [-1.0, 1.38, -0.9], Z(t, T(26), C.vey1_t1 + 0.3)), V(-3.2, 1.25, -1.0), 38);
    case i === 27: return bagF();
    case i === 28: return look(V(0.3, 1.0, -3.2), L([0.3, 3.0, -0.5], [0.3, 4.2, -0.5]), 62);
    case i === 29: return look(L([-2.0, 1.9, -4.2], [-1.4, 1.7, -3.7]), V(0.3, 1.4, -0.8), 58);
    case i === 30: return look(L([-1.4, 1.7, -3.7], [-0.6, 1.55, -3.2]), V(0.3, 1.38, -0.9), 50);
    case i === 31 || i === 32: { const s = V(Math.sin(t * 53) * 0.002, Math.sin(t * 61) * 0.002, 0); return look(L([0.35, 1.4, -2.9], [0.3, 1.38, -2.4], Z(t, T(31), E(32))).add(s), V(0.28, 1.34, -0.9), 36); }
    case i >= 33 && i <= 35: { const s = V(Math.sin(t * 57) * 0.003, Math.sin(t * 67) * 0.003, 0); return look(L([0.28, 1.55, -2.7], [0.28, 1.55, -2.35], Z(t, T(33), E(35))).add(s), V(0.28, 1.5, -0.9), 36); }
    case i === 36 || i === 37 || i === 38: return look(L([0.28, 1.5, -2.5], [0.28, 1.45, -2.2], Z(t, T(36), E(38))), V(0.28, 1.4, -0.9), 34);
    case i === 45: return look(L([-0.8, 1.38, -0.85], [-1.0, 1.4, -0.95], Z(t, T(45), E(45) + 0.3)), V(-3.2, 1.25, -1.0), 36);
    case i === 46: return look(L([-1.2, 1.4, -4.2], [0.0, 1.3, -4.0]), V(0.4, 1.1, -0.9), 56);
    case i === 47: { const k = ease(Z(t, T(47) - 0.1, E(47) + 0.9)), tx = lerp(1.2, 5.8, k); return look(V(tx - 2.2, 1.5, -4.3), V(tx + 0.4, 1.1, 0.4), 58); }
    case i === 48: { if (t < C.strike - 0.35) return look(L([3.4, 1.45, -2.8], [3.6, 1.5, -2.6], Z(t, T(48), C.strike - 0.35)), V(6.2, 1.2, 1.5), 55);
      const k = Z(t, C.strike - 0.35, C.strike + 1.2); return look(L([-2.6, 1.7, -5.0], [-2.4, 1.8, -4.8], k).add(V(Math.sin(t * 70) * shakeAmp(t), Math.sin(t * 83) * shakeAmp(t), 0)), V(0.1, 3.2, POLE.z), 56); }
    case i === 49: return look(L([-1.8, 1.3, -4.0], [-1.4, 1.5, -3.6]), V(0.05, 4.3, POLE.z), 50);
    case i === 50: return look(L([1.1, 1.05, -3.0], [0.6, 1.0, -2.6]), V(0.3, 0.1, POLE.z), 46);
    case i === 51: return look(L([3.6, 1.4, 1.8], [3.9, 1.38, 1.8]), V(B1.x, 1.3, B1.z), 38);
    case i === 52: return look(L([3.9, 1.5, 1.8], [4.4, 1.5, 1.8]), V(B1.x, 1.45, B1.z), 34);
    case i >= 53 && i <= 57: return look(L([2.4, 1.7, -1.2], [3.0, 1.65, -1.0], Z(t, T(53), E(57))), V(6.4, 1.3, 1.2), 62);
    case i === 58: return look(L([3.6, 1.15, 2.3], [3.9, 1.2, 2.3]), V(6.4, 1.8, 2.3), 46);
    default: return look(L([3.9, 1.2, 2.3], [4.4, 1.28, 2.3], Z(t, T(59), E(59))), V(6.4, 1.8, 2.3), 42 - 4 * u);
  }
}

// ---------- overlay 2D ----------
const out2 = document.createElement('canvas'); out2.width = WW; out2.height = HH; const og = out2.getContext('2d');
const SUB = px => `900 ${px}px InterB, "DejaVu Sans", Arial, sans-serif`, ANT = px => `${px}px Anton, InterB, "DejaVu Sans", sans-serif`;
function drawSubs(t) {
  const S = TL.subs.find(s => t >= s.t0 && t < s.t1); if (!S) return;
  const k = WW / 1080, px = 78 * k, lh = px * 1.25, fade = clamp((S.t1 - t) / 0.08);
  og.save(); og.globalAlpha = fade; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round';
  S.lines.forEach((ln, li) => {
    const ws = ln.map(([w, , hl]) => { og.font = SUB(hl ? px * 1.15 : px); return { w, hl, width: og.measureText(w).width }; }), gap = px * 0.3;
    let x = (WW - (ws.reduce((a, b) => a + b.width, 0) + gap * (ws.length - 1))) / 2; const y = HH * 0.13 + li * lh;
    ln.forEach(([w, tw, hl], i) => { const o = ws[i]; if (t >= tw) { const a = ease((t - tw) / 0.1), s = 0.72 + 0.28 * a; og.save(); og.translate(x + o.width / 2, y); og.scale(s, s); og.globalAlpha = fade * a; og.font = SUB(hl ? px * 1.15 : px);
      og.lineWidth = 14 * k; og.strokeStyle = '#17101c'; og.strokeText(w, 0, 0); og.fillStyle = hl ? '#ffe21f' : '#ffffff'; og.fillText(w, 0, 0); og.restore(); } x += o.width + gap; });
  });
  og.restore();
}
const k1 = () => WW / 720;
function rrect(x, y, w, h, r) { og.beginPath(); og.roundRect(x, y, w, h, r); }
function textO(txt, x, y, px, fill, lw = 10) { og.font = ANT(px); og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round'; og.lineWidth = lw * k1(); og.strokeStyle = '#17101c'; og.strokeText(txt, x, y); og.fillStyle = fill; og.fillText(txt, x, y); }
function hudCount(t) {
  for (const i of [8, 13, 17]) if (t >= T(i) && t < E(i) + 0.45) { const ws = TL.count[String(i)], n = ws.filter(w => t >= w).length; if (!n) continue; const since = t - ws[n - 1], s = 1 + 0.35 * Math.exp(-since * 10), fade = 1 - ease((t - E(i)) / 0.45);
    og.save(); og.globalAlpha = fade; og.translate(WW / 2, HH * 0.3); og.scale(s, s); const r = 95 * k1(); og.beginPath(); og.arc(0, 0, r, 0, PI * 2); og.fillStyle = 'rgba(15,12,25,0.72)'; og.fill(); og.lineWidth = 9 * k1(); og.strokeStyle = '#ffe21f'; og.stroke();
    textO(String(n), 0, 6 * k1(), 150 * k1(), '#ffffff', 12); og.restore();
    og.save(); og.globalAlpha = fade; textO('DETIK', WW / 2, HH * 0.3 + 125 * k1(), 40 * k1(), '#ffe21f', 8); og.restore(); }
}
function hudLevel(t) {
  const lv = [[10, 12, '3 KM', 'AMAN', '#2f9e44', 'JEDA 10 DETIK'], [14, 16, '2 KM', 'WASPADA', '#f08c00', 'JEDA 6 DETIK'], [19, 21, '1 KM', 'BAHAYA', '#e03131', 'JEDA 3 DETIK']];
  for (const [a, b, km, tag, col, sub] of lv) if (t >= T(a) && t < T(b) + 0.2) { const kk = ease((t - T(a)) / 0.25) * (1 - ease((t - T(b)) / 0.2)), w = WW * 0.7, h = 230 * k1(), x = (WW - w) / 2, y = HH * 0.72;
    og.save(); og.globalAlpha = kk; og.translate(WW / 2, y + h / 2); const s = 0.8 + 0.2 * kk; og.scale(s, s); og.translate(-WW / 2, -(y + h / 2));
    rrect(x, y, w, h, 28 * k1()); og.fillStyle = col; og.fill(); og.lineWidth = 8 * k1(); og.strokeStyle = '#17101c'; og.stroke();
    textO(km, WW / 2, y + 78 * k1(), 112 * k1(), '#ffffff', 10); textO(tag, WW / 2, y + 158 * k1(), 60 * k1(), '#17101c', 0); og.font = SUB(26 * k1()); og.fillStyle = 'rgba(255,255,255,0.9)'; og.textAlign = 'center'; og.fillText(sub, WW / 2, y + 207 * k1()); og.restore(); }
}
function hudTraining(t) {
  if (t < T(23) || t > E(23) + 0.5) return; const kk = ease((t - T(23)) / 0.15) * (1 - ease((t - E(23) - 0.2) / 0.3));
  og.save(); og.globalAlpha = kk; og.translate(WW / 2, HH * 0.68); og.rotate(-0.07); const s = 1.3 - 0.3 * kk; og.scale(s, s);
  const w = WW * 0.72, h = 250 * k1(); rrect(-w / 2, -h / 2, w, h, 20 * k1()); og.fillStyle = '#fff6d8'; og.fill(); og.lineWidth = 8 * k1(); og.strokeStyle = '#17101c'; og.stroke();
  textO('21 HARI', 0, -50 * k1(), 130 * k1(), '#c0392b', 9); textO('LATIHAN', 0, 55 * k1(), 76 * k1(), '#17101c', 0);
  for (let d = 0; d < 21; d++) { const on = t >= T(23) + d * 0.045; og.fillStyle = on ? '#2f9e44' : 'rgba(0,0,0,0.15)'; og.fillRect(-w / 2 + 28 * k1() + d * ((w - 56 * k1()) / 21), 98 * k1(), 0.8 * (w - 56 * k1()) / 21, 16 * k1()); } og.restore();
}
function drawIcon(kind, cx, cy, r) {
  og.save(); og.translate(cx, cy); og.lineWidth = 9 * k1(); og.lineCap = 'round'; og.strokeStyle = '#17101c';
  if (kind === 'x') { og.fillStyle = '#e03131'; og.beginPath(); og.arc(0, 0, r, 0, PI * 2); og.fill(); og.stroke(); og.strokeStyle = '#fff'; og.lineWidth = 12 * k1(); og.beginPath(); og.moveTo(-r * 0.4, -r * 0.4); og.lineTo(r * 0.4, r * 0.4); og.moveTo(r * 0.4, -r * 0.4); og.lineTo(-r * 0.4, r * 0.4); og.stroke(); }
  else if (kind === 'ok') { og.fillStyle = '#2f9e44'; og.beginPath(); og.arc(0, 0, r, 0, PI * 2); og.fill(); og.stroke(); og.strokeStyle = '#fff'; og.lineWidth = 12 * k1(); og.beginPath(); og.moveTo(-r * 0.45, 0); og.lineTo(-r * 0.1, r * 0.35); og.lineTo(r * 0.5, -r * 0.35); og.stroke(); }
  else if (kind === 'clock') { og.fillStyle = '#fff'; og.beginPath(); og.arc(0, 0, r, 0, PI * 2); og.fill(); og.stroke(); og.beginPath(); og.moveTo(0, 0); og.lineTo(0, -r * 0.6); og.moveTo(0, 0); og.lineTo(r * 0.4, r * 0.15); og.stroke(); }
  else { og.fillStyle = '#ffcf1f'; og.beginPath(); og.moveTo(0, -r); og.lineTo(r * 1.0, r * 0.8); og.lineTo(-r * 1.0, r * 0.8); og.closePath(); og.fill(); og.stroke(); og.fillStyle = '#17101c'; og.font = ANT(r * 1.3); og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText('!', 0, r * 0.3); }
  og.restore();
}
function hudTips(t) {
  const tips = [[53, 'INGAT!', '', 'warn'], [54, 'KURANG DARI 30 DETIK', 'SEGERA MASUK GEDUNG', 'ok'], [55, 'JANGAN BERTEDUH', 'DI BAWAH POHON', 'x'], [56, 'JANGAN PEGANG TIANG', 'ATAU BENDA LOGAM', 'x'], [57, 'TUNGGU 30 MENIT', 'SETELAH GUNTUR TERAKHIR', 'clock']];
  for (const [i, l1, l2, ic] of tips) { const t0 = T(i), t1 = i === 57 ? E(57) + 0.4 : T(i + 1); if (t < t0 || t >= t1) continue; const kk = ease((t - t0) / 0.22) * (1 - ease((t - t1 + 0.1) / 0.1)), w = WW * 0.9, h = 220 * k1(), x = (WW - w) / 2, y = HH * 0.64;
    og.save(); og.globalAlpha = kk; og.translate(WW / 2, y + h / 2 + (1 - kk) * 40); og.translate(-WW / 2, -(y + h / 2)); rrect(x, y, w, h, 26 * k1()); og.fillStyle = 'rgba(16,14,30,0.9)'; og.fill(); og.lineWidth = 8 * k1(); og.strokeStyle = '#ffe21f'; og.stroke();
    drawIcon(ic, x + 95 * k1(), y + h / 2, 56 * k1());
    if (l2) { textO(l1, x + w * 0.6, y + h * 0.36, 52 * k1(), '#ffffff', 7); textO(l2, x + w * 0.6, y + h * 0.68, 40 * k1(), '#ffe21f', 6); } else textO(l1, x + w * 0.58, y + h / 2, 92 * k1(), '#ffe21f', 9); og.restore(); }
}
function grade(t) {
  const st = storm(t), heat = (t < T(3) ? 0.34 : 0.1 * (1 - ease((t - T(6)) / 1))) * (1 - ease((t - T(5)) / 1));
  og.save(); og.globalCompositeOperation = 'soft-light'; if (heat > 0) { og.fillStyle = `rgba(255,150,60,${heat})`; og.fillRect(0, 0, WW, HH); } const cold = clamp(st / 2) * 0.45; if (cold > 0) { og.fillStyle = `rgba(90,120,200,${cold})`; og.fillRect(0, 0, WW, HH); } og.restore();
  if (t >= C.hum && t < C.strike) { og.save(); og.globalCompositeOperation = 'soft-light'; og.fillStyle = `rgba(140,90,230,${0.3 * ease((t - C.hum) / 1.2)})`; og.fillRect(0, 0, WW, HH); og.restore(); }
  const vg = og.createRadialGradient(WW / 2, HH / 2, Math.min(WW, HH) * 0.35, WW / 2, HH / 2, HH * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(10,5,15,${0.4 + 0.12 * clamp(st / 1.7)})`); og.fillStyle = vg; og.fillRect(0, 0, WW, HH);
  const f = flashAt(t); if (f > 0) { og.fillStyle = `rgba(255,255,255,${Math.min(0.92, 0.5 * f)})`; og.fillRect(0, 0, WW, HH); }
  const fo = ease((t - (C.end - 0.9)) / 0.8); if (fo > 0) { og.fillStyle = `rgba(0,0,0,${fo})`; og.fillRect(0, 0, WW, HH); }
}

// ---------- frame ----------
function frame(t) {
  world(t);
  crowd.forEach(c => poseCrowd(c, t)); poseBagas(t); poseSlamet(t); poseRatna(t);
  og.clearRect(0, 0, WW, HH);
  const info = t >= T(39) && t < E(44) + 0.15;
  if (info) { const w = ease((t - T(39)) / 0.25) * (1 - ease((t - E(44) - 0.0) / 0.15)); drawInfo(og, WW, HH, t, SN, t); if (t < T(39) + 0.25) { og.fillStyle = `rgba(255,255,255,${0.5 * (1 - (t - T(39)) / 0.25)})`; og.fillRect(0, 0, WW, HH); } }
  else {
    cameraFor(t); const sa = shakeAmp(t); if (sa > 0) camera.position.add(V(Math.sin(t * 71) * sa, Math.sin(t * 83 + 1) * sa, 0));
    renderer.render(scene, camera); og.drawImage(canvas, 0, 0);
    hudCount(t); hudLevel(t); hudTraining(t); hudTips(t);
  }
  grade(t); if (!info || true) drawSubs(t);
  return out2.toDataURL('image/jpeg', 0.92);
}
window.DUR = Math.min(DUR, +(Q.get('dur') || 1e9)); window.frame = frame; window.ready = true;
