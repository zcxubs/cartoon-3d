// "Bola Masuk Sumur" (15 dtk): karakter 2D boneka-kertas gaya sumur di dunia 3D hangat, kamera atraktif + motion blur.
// desa.html?w=720&h=1280 -> window.frame(t) JPEG dataURL (seek-safe).
import * as THREE from 'three';
import { makeChar2, propTex, caping, peci, hairTop, beard, stache, glasses } from './flat2.js';
import { toon, mk } from './ulangan-chars.js';

const Q = new URLSearchParams(location.search), WW = +(Q.get('w') || 540), HH = +(Q.get('h') || 960);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const eout = x => { x = clamp(x); return 1 - (1 - x) * (1 - x); };
const back = x => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };   // overshoot
const lerp = (a, b, k) => a + (b - a) * k;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI;
for (const [fam, url, w] of [['Anton', './node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2', '400'], ['InterB', './node_modules/@fontsource/inter/files/inter-latin-900-normal.woff2', '900']]) { try { const f = new FontFace(fam, `url(${url})`, { weight: w }); await f.load(); document.fonts.add(f); } catch (e) {} }
const TL = await (await fetch('./film/desa-timeline.json')).json(); const C = TL.cues, DUR = TL.duration;

// ---------- renderer ----------
const canvas = document.createElement('canvas'); canvas.width = WW; canvas.height = HH; document.body.appendChild(canvas);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); renderer.setSize(WW, HH, false); renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#f6c77a'); scene.fog = new THREE.Fog('#f2b567', 22, 60);
const camera = new THREE.PerspectiveCamera(50, WW / HH, 0.05, 100);
scene.add(new THREE.HemisphereLight('#fff2d2', '#b9783a', 1.5));
const sun = new THREE.DirectionalLight('#ffd9a0', 2.4); sun.position.set(6, 8, -4); sun.target.position.set(0, 0, 1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
{ const s = sun.shadow.camera; s.left = s.bottom = -9; s.right = s.top = 9; s.near = 1; s.far = 40; s.updateProjectionMatrix(); } scene.add(sun, sun.target);
const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c, rep) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;

// ---------- dunia ----------
{ const [c, g] = cnv(1024, 1024); g.fillStyle = '#c98a45'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 3200; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,220,150,0.16)' : 'rgba(110,60,20,0.18)'; g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 3 + rnd() * 16, 2 + rnd() * 7, rnd() * 3, 0, 7); g.fill(); }
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshToonMaterial({ map: tex(c, [14, 14]), color: '#ffffff' })); gr.rotation.x = -PI / 2; gr.receiveShadow = true; scene.add(gr);
  const gm = new THREE.Mesh(new THREE.RingGeometry(11, 60, 48), new THREE.MeshToonMaterial({ color: '#7fae45' })); gm.rotation.x = -PI / 2; gm.position.y = 0.01; scene.add(gm); }
// rumah
{ const [wc, g] = cnv(512, 256); g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(150,110,70,${0.05 + rnd() * 0.06})`; g.fillRect(rnd() * 512, rnd() * 256, 20 + rnd() * 50, 2); }
  g.fillStyle = '#2a1a14'; g.fillRect(70, 70, 80, 90); g.fillRect(360, 70, 80, 90); g.fillStyle = '#4a2a18'; g.fillRect(215, 90, 80, 166);
  const hut = new THREE.Group(); const wall = mk(new THREE.BoxGeometry(5, 2.4, 3), toon('#ffffff', { map: tex(wc) }), 0.005); wall.position.y = 1.2; hut.add(wall);
  const roof = mk(new THREE.ConeGeometry(4.2, 1.9, 4), toon('#c79a3a'), 0.006); roof.rotation.y = PI / 4; roof.scale.set(1.0, 1, 0.78); roof.position.y = 3.3; hut.add(roof); hut.position.set(3.2, 0, -7); hut.rotation.y = -0.18; scene.add(hut); }
// pohon pisang/palem
const palms = [];
function palm(x, z, h, sc = 1) { const g = new THREE.Group(); const tr = mk(new THREE.CylinderGeometry(0.1 * sc, 0.16 * sc, h, 10), toon('#8a5a2e'), 0.006); tr.position.y = h / 2; tr.rotation.z = 0.06; g.add(tr);
  for (let i = 0; i < 7; i++) { const lf = new THREE.Mesh(new THREE.PlaneGeometry(0.55 * sc, 2.6 * sc, 1, 4), new THREE.MeshToonMaterial({ color: i % 2 ? '#4f9a3a' : '#5fae45', side: THREE.DoubleSide })); lf.geometry.translate(0, 1.3 * sc, 0); const p = lf.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, -Math.pow(p.getY(k) / (2.6 * sc), 2) * 0.9 * sc); lf.geometry.computeVertexNormals();
    const a = i / 7 * PI * 2; lf.rotation.set(0, 0, 0); lf.position.set(0, h, 0); const pv = new THREE.Group(); pv.rotation.y = a; lf.rotation.x = -1.05 - 0.15 * (i % 3); pv.add(lf); pv.position.set(0, h, 0); lf.position.set(0, 0, 0); lf.castShadow = true; g.add(pv); }
  g.position.set(x, 0, z); scene.add(g); palms.push(g); return g; }
palm(-3.8, -4.2, 4.2, 1.2); palm(5.8, -2.6, 3.6, 1.0); palm(-7, -1, 3.8, 1.1); palm(7.5, 3, 4.0, 1.1); palm(-5.5, 6, 3.4, 1);
for (const [x, z, r] of [[-12, -14, 5], [-3, -17, 6], [9, -16, 5.5], [16, -8, 5]]) { const h = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 12, 0, PI * 2, 0, PI / 2), toon('#7aa84a')); h.scale.y = 0.6; h.position.set(x, 0, z); scene.add(h); }
// sumur + rangka timba
const well = new THREE.Group(); scene.add(well);
{ const ring = mk(new THREE.CylinderGeometry(0.95, 1.0, 0.62, 40, 1, true), toon('#efe0b8', { side: THREE.DoubleSide }), 0.006); ring.position.y = 0.31; well.add(ring);
  const top = mk(new THREE.TorusGeometry(0.97, 0.1, 10, 40), toon('#f3e6c2'), 0.006); top.rotation.x = PI / 2; top.position.y = 0.62; well.add(top);
  const inside = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 2.2, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#5a3416', side: THREE.BackSide })); inside.position.y = -0.45; well.add(inside);
  const deep = new THREE.Mesh(new THREE.CircleGeometry(0.88, 32), new THREE.MeshBasicMaterial({ color: '#1f1208' })); deep.rotation.x = -PI / 2; deep.position.y = -1.5; well.add(deep);
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.88, 32), new THREE.MeshBasicMaterial({ color: '#3b6f8f' })); water.rotation.x = -PI / 2; water.position.y = -1.0; well.add(water);
  for (const x of [-1.25, 1.25]) { const p = mk(new THREE.CylinderGeometry(0.07, 0.07, 2.5, 8), toon('#7a4e2a'), 0.005); p.position.set(x, 1.25, 0); well.add(p); }
  const beam = mk(new THREE.CylinderGeometry(0.06, 0.06, 2.8, 8), toon('#8a5a2e'), 0.005); beam.rotation.z = PI / 2; beam.position.y = 2.5; well.add(beam); }
const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), new THREE.MeshBasicMaterial({ color: '#f3ead2' })); scene.add(rope);
const bucket = mk(new THREE.CylinderGeometry(0.2, 0.15, 0.26, 16, 1, true), toon('#2f6fa8', { side: THREE.DoubleSide }), 0.004); scene.add(bucket);
const bkBot = new THREE.Mesh(new THREE.CircleGeometry(0.15, 16), toon('#244f7a')); bkBot.rotation.x = -PI / 2; bkBot.position.y = -0.12; bucket.add(bkBot);
// bola
const ball = mk(new THREE.SphereGeometry(0.17, 20, 14), toon('#ffffff', { map: (() => { const [c, g] = cnv(128, 64); g.fillStyle = '#d83a2f'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#ffe9a0'; for (let i = 0; i < 4; i++) g.fillRect(i * 32 + 12, 0, 10, 64); return tex(c); })() }), 0.006); scene.add(ball);

// ---------- karakter ----------
const comb = (a, b) => g => { a(g); b(g); };
const DEF = {
  kid: { skin: '#d79c68', shirt: '#2f6fa8', shorts: '#3a3a44', scale: 0.8, bw: 0.9, expr: 'happy:grin', front: hairTop('#1b1717', 0.16) },
  tani: { skin: '#d49a63', shirt: '#6f7a3c', shorts: '#3b3a3a', scale: 1.0, expr: 'lid:smile', front: comb(caping, comb(stache('#e8e4da'), beard('#e8e4da'))) },
  ibu: { skin: '#e0a574', shirt: '#d9663a', apron: '#f4e9cf', scale: 1.0, bw: 1.15, blush: true, expr: 'happy:smile', back: g => { g.fillStyle = '#241c1c'; g.beginPath(); g.arc(0, 0.36, 0.11, 0, 7); g.fill(); g.lineWidth = 0.016; g.strokeStyle = '#2b1b33'; g.stroke(); }, front: hairTop('#241c1c', 0.12) },
  kakek: { skin: '#c88f5c', shirt: '#f1efe6', shorts: '#4a3a2c', scale: 0.96, bw: 0.95, expr: 'lid:smile', front: comb(peci('#1d1d22'), beard('#f2f2f2')) },
};
const ch = {}; for (const [k, o] of Object.entries(DEF)) { const c = makeChar2(o); c.name = k; scene.add(c.root); ch[k] = c; }
ch.tani.hold('armB', propTex.hoe(), 0.8, 1.2, 0, -0.26 - 0.25, PI); ch.kakek.hold('armB', propTex.cane(), 0.4, 1.0, 0.0, -0.26 - 0.1, 0);
// bayangan panjang tiap karakter (bidang datar di tanah)
const shTex = (() => { const [c, g] = cnv(128, 512); const gr = g.createLinearGradient(0, 512, 0, 0); gr.addColorStop(0, 'rgba(60,28,8,0.55)'); gr.addColorStop(1, 'rgba(60,28,8,0.0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(40, 512); g.lineTo(88, 512); g.lineTo(100, 40); g.lineTo(28, 40); g.closePath(); g.fill(); g.beginPath(); g.arc(64, 36, 40, 0, 7); g.fill(); return tex(c); })();
const mkShadow = (len, w) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, opacity: 0.8 })); m.rotation.x = -PI / 2; m.renderOrder = -5; scene.add(m); return m; };
const SD = V(-0.72, 0, 0.69);
const placeShadow = (m, p, len, lift = 0) => { m.rotation.set(-PI / 2, 0, 0); m.rotation.z = Math.atan2(SD.x, -SD.z) + PI; m.position.set(p.x + SD.x * len / 2, 0.015, p.z + SD.z * len / 2); m.material.opacity = 0.85 * (1 - clamp(lift / 1.4) * 0.6); };
for (const k in ch) ch[k].sh = mkShadow(2.4 * ch[k].rig.scale.x, 0.6 * ch[k].rig.scale.x * 1.4); const ballSh = mkShadow(0.6, 0.35);

// ---------- jalur karakter ----------
const WELL = V(0, 0, 0);
const lp = (a, b, k) => V(lerp(a.x, b.x, k), 0, lerp(a.z, b.z, k));
const KID_A = V(-3.0, 0, 2.6), KID_G = V(-1.45, 0, 1.35), KID_K = V(-2.7, 0, 2.3);
const TANI_G = V(1.75, 0, 0.95), IBU_G = V(-1.6, 0, -1.0), KAK_G = V(1.0, 0, -1.6);
const kidPos = t => t < C.kid_run ? KID_A.clone().add(V(-0.1 * ease((t - 3.4) / 0.5), 0, 0.15 * ease((t - 3.4) / 0.5))) : t < C.gather - 0.9 ? lp(V(-3.1, 0, 2.75), KID_G, eout((t - C.kid_run) / 1.5)) : t < C.walk_back ? KID_G.clone() : t < C.kick2 - 0.3 ? lp(KID_G, KID_K, ease((t - C.walk_back) / 0.9)) : KID_K.clone();
const taniPos = t => t < C.tani_in ? V(14, 0, 1.5) : lp(V(9, 0, 1.4), TANI_G, ease((t - C.tani_in) / 1.7));
const ibuPos = t => t < C.ibu_in ? V(-14, 0, -2) : lp(V(-8, 0, -2.4), IBU_G, ease((t - C.ibu_in) / 1.8));
const kakPos = t => t < C.kakek_in ? V(3, 0, -14) : lp(V(2.5, 0, -8), KAK_G, ease((t - C.kakek_in) / 2.2));
// bola
const KICK_FROM = () => kidPos(C.kick).add(V(0.4, 0.22, 0.05));
function ballAt(t) {
  if (t < C.kick) return V(KID_A.x + 0.42, 0.17 + 0.62 * Math.abs(Math.sin(PI * (t - 0.25) / 0.8)), KID_A.z + 0.05);
  if (t < 3.3) { const u = (t - C.kick) / (3.3 - C.kick), a = KICK_FROM(); return V(lerp(a.x, 0.05, u), lerp(a.y, 0.75, u) + 1.1 * Math.sin(PI * u), lerp(a.z, 0.05, u)); }
  if (t < C.plop1) { const u = (t - 3.3) / (C.plop1 - 3.3); return V(0.05, 0.75 - 2.2 * u * u, 0.05); }
  if (t < 9.0) return null;
  if (t < C.pop) return V(0.0, bucketY(t) + 0.14, 0);
  if (t < C.catch) { const u = (t - C.pop) / (C.catch - C.pop); const k = kidPos(C.catch); return V(lerp(0, k.x + 0.12, u), lerp(1.1, 1.5, u) + 1.4 * Math.sin(PI * u), lerp(0, k.z + 0.2, u)); }
  if (t < C.kick2) { const k = kidPos(t); return V(k.x + 0.1, 0.62 + 0.04 * Math.sin(t * 9), k.z + 0.18); }
  if (t < 13.3) { const u = (t - C.kick2) / (13.3 - C.kick2), a = kidPos(C.kick2).add(V(0.4, 0.22, 0.05)); return V(lerp(a.x, 0.05, u), lerp(a.y, 0.75, u) + 1.2 * Math.sin(PI * u), lerp(a.z, 0.05, u)); }
  if (t < C.plop2) { const u = (t - 13.3) / (C.plop2 - 13.3); return V(0.05, 0.75 - 2.2 * u * u, 0.05); }
  return null;
}
function bucketY(t) {
  if (t < C.bucket_down) return 1.95;
  if (t < C.bucket_low) return lerp(1.95, -0.95, eout((t - C.bucket_down) / (C.bucket_low - C.bucket_down)));
  if (t < C.bucket_up) return -0.95 + 0.05 * Math.sin(t * 9);
  if (t < C.pop) return lerp(-0.95, 1.95, ease((t - C.bucket_up) / (C.pop - C.bucket_up)));
  return 1.95 + 0.1 * Math.exp(-(t - C.pop) * 4) * Math.sin((t - C.pop) * 22);
}

// ---------- pose bantu ----------
const camRight = V(), tmpV = V();
function walk(c, t, speed, ph0 = 0) { const ph = t * 9 * (0.5 + speed) + ph0, k = clamp(speed); return { legA: [Math.sin(ph) * 0.65 * k, Math.max(0, -Math.sin(ph)) * 0.6 * k], legB: [-Math.sin(ph) * 0.65 * k, Math.max(0, Math.sin(ph)) * 0.6 * k], armA: [-Math.sin(ph) * 0.6 * k - 0.1, 0.2 * k], armB: [Math.sin(ph) * 0.6 * k + 0.1, 0.2 * k], hipY: Math.abs(Math.sin(ph)) * 0.045 * k }; }
const sideOf = (c) => { camera.updateMatrixWorld(); camRight.setFromMatrixColumn(camera.matrixWorld, 0); tmpV.set(WELL.x - c.root.position.x, 0, WELL.z - c.root.position.z); return Math.sign(tmpV.dot(camRight)) || 1; };
const sq = (c, k) => { c.rig.scale.set(c.rig.scale.x, c.rig.scale.y, 1); };
function setScale(c, base, sx, sy) { c.rig.scale.set(base * sx, base * sy, base); }
function idle(c, t, i) { return { hipY: 0.012 * Math.sin(t * 2.6 + i), armA: [-0.15 + 0.05 * Math.sin(t * 2 + i), 0.1], armB: [0.15 - 0.05 * Math.sin(t * 2 + i), 0.1], legA: [-0.05, 0], legB: [0.05, 0], tilt: 0.03 * Math.sin(t * 1.7 + i) }; }

function poseAll(t) {
  const camD = V(); // billboard menghadap kamera (poros Y)
  for (const k in ch) { const c = ch[k]; c.root.rotation.y = Math.atan2(camera.position.x - c.root.position.x, camera.position.z - c.root.position.z); }
  // ===== anak =====
  { const c = ch.kid, p = kidPos(t); c.root.position.copy(p); let pose, e = 'happy:grin', S = [1, 1];
    if (t < C.kick) { const b = Math.abs(Math.sin(PI * (t - 0.25) / 0.8)); pose = { hipY: 0.03 * b, armA: [-0.9 - 0.3 * b, 0.5], armB: [0.9 + 0.3 * b, -0.5], legA: [-0.25 * b, 0.3 * (1 - b)], legB: [0.3 * (1 - b), 0], tilt: 0.1 * Math.sin(t * 7) };
      const w = ease((t - (C.kick - 0.35)) / 0.25); if (w > 0 && t < C.kick) { pose = { ...pose, legB: [-0.9 * w, 0.2], armA: [-1.3 * w, 0.4], armB: [1.4 * w, 0], lean: 0.12 * w }; S = [1 + 0.12 * w, 1 - 0.1 * w]; } }
    else if (t < 3.45) { const u = (t - C.kick) / 1.0; pose = { legB: [lerp(1.0, 0, ease((t - C.kick) / 0.35)), 0], armA: [-1.6 + 1.2 * u, 0.3], armB: [1.5 - 1.0 * u, 0.0], lean: -0.1 * (1 - ease((t - C.kick) / 0.4)), legA: [-0.06, 0], hipY: 0.05 * Math.exp(-(t - C.kick) * 6) }; }
    else if (t < C.kid_run) { // kaget: antisipasi, lompat mundur, mata lebar
      const u = clamp((t - 3.45) / 0.35), b = Math.exp(-(t - 3.8) * 5); e = 'wide:o'; pose = { armA: [-2.5 * ease(u), 0.5], armB: [2.5 * ease(u), -0.5], legA: [-0.5, 0.7], legB: [0.5, -0.7], hipY: 0.22 * Math.sin(PI * clamp((t - 3.5) / 0.55)), tilt: 0.08 * Math.sin(t * 40) * (1 - u) };
      const s = t < 3.55 ? 1 - 0.12 * ease((t - 3.45) / 0.1) : 1 + 0.18 * b; S = [1 + 0.1 * (1 - s) * 0, s > 1 ? 1 / s * 0.5 + 0.5 : 1 / s]; S = [1 - (s - 1) * 0.6, s]; }
    else if (t < C.gather) { const sp = 1; e = 'wide:o'; pose = { ...walk(c, t, 1.0), lean: -0.18 * (kidPos(t + 0.05).x > p.x ? -1 : 1) * -1, armA: [-2.2 + Math.sin(t * 12) * 0.4, 0.5], armB: [2.2 - Math.sin(t * 12) * 0.4, -0.5] }; }
    else if (t < C.pop - 0.3) { const sd2 = sideOf(c); e = t > C.over ? 'wide:o' : 'dot:flat'; pose = { ...idle(c, t, 1), lean: -sd2 * (0.12 + 0.2 * Math.max(0, Math.sin((t - 7) * 2.4))) }; pose[sd2 > 0 ? 'armB' : 'armA'] = [sd2 * (1.35 + 0.15 * Math.sin(t * 7)), sd2 * 0.3]; if (t > C.over) { pose.hipY = 0.1 * Math.abs(Math.sin(t * 11)); pose.armA = [-2.4, 0.5]; pose.armB = [2.4, -0.5]; } }
    else if (t < C.catch + 0.5) { const u = clamp((t - (C.pop - 0.3)) / 0.5), j = clamp((t - C.catch + 0.15) / 0.35); e = 'happy:grin'; pose = { hipY: 0.28 * Math.sin(PI * clamp((t - (C.catch - 0.25)) / 0.6)), armA: [-2.7 + 0.4 * j, 0.3], armB: [2.7 - 0.4 * j, -0.3], legA: [-0.4, 0.8], legB: [0.4, -0.8], lean: 0.06 * Math.sin(t * 10) }; S = t > C.catch && t < C.catch + 0.25 ? [1.15, 0.88] : [1, 1]; }
    else if (t < C.kick2 - 0.3) { e = 'happy:grin'; pose = { ...walk(c, t, 0.9), armA: [-0.6, 1.2], armB: [0.6, -1.2], hipY: 0.05 * Math.abs(Math.sin(t * 9)) }; }
    else if (t < C.kick2 + 0.5) { const w = ease((t - (C.kick2 - 0.3)) / 0.25) * (1 - ease((t - C.kick2) / 0.2)); e = 'happy:grin'; pose = { legB: [-1.0 * w, 0.2], armA: [-1.4 * w, 0.4], armB: [1.4 * w, 0], lean: 0.12 * w, hipY: 0.03 }; S = [1 + 0.1 * w, 1 - 0.08 * w]; }
    else { const u = clamp((t - 13.3) / 0.35); e = t < C.plop2 ? 'wide:o' : 'closed:sad'; pose = { armA: [lerp(-1, -0.2, ease((t - C.plop2) / 0.5)), 0.2], armB: [lerp(1, 0.2, ease((t - C.plop2) / 0.5)), 0.2], legA: [-0.1, 0], legB: [0.1, 0], hipY: -0.04 * ease((t - C.plop2) / 0.4), lean: 0.08 * ease((t - C.plop2) / 0.6), tilt: 0.18 * ease((t - C.plop2) / 0.6) }; }
    c.pose(pose); c.setExpr(e); setScale(c, DEF.kid.scale, S[0], S[1]); }
  // ===== Pak Tani =====
  { const c = ch.tani, p = taniPos(t); c.root.position.copy(p); const sd2 = sideOf(c); let pose, e = 'lid:smile';
    if (t < C.gather) { const sp = t < C.tani_in ? 0 : 1 - ease((t - (C.gather - 0.6)) / 0.6); pose = walk(c, t, sp * 0.9); pose.lean = -sd2 * 0.0; if (t > C.tani_in) { pose.armB = [0.9, 0.9]; } e = t > 5.0 ? 'wide:flat' : 'lid:smile'; }
    else if (t < C.over) { const k = ease((t - C.poke0 + 0.3) / 0.35); e = 'lid:smile'; pose = idle(c, t, 2);
      const jab = Math.max(0, Math.sin((t - C.poke0) * 6.5)); pose.lean = -sd2 * (0.1 + 0.28 * k + 0.1 * jab); pose[sd2 > 0 ? 'armB' : 'armA'] = [sd2 * (1.35 + 0.35 * jab), sd2 * (0.1 + 0.4 * jab)]; pose.legA = [-0.1, 0]; pose.legB = [0.12, 0]; if (t < C.poke0 - 0.3) { pose.armB = [0.5, 0.2]; pose.armA = [-0.3, 0.1]; pose.lean = 0; } }
    else if (t < C.bucket_up + 0.6) { const u = (t - C.over) / 0.7; e = 'wide:o'; pose = { lean: -sd2 * (0.45 + 0.2 * ease(u)) + 0.05 * Math.sin(t * 28), armA: [-2.4 + Math.sin(t * 20) * 0.5, 0.4], armB: [2.4 - Math.sin(t * 20) * 0.5, -0.4], legA: [-0.5 * ease(u) * sd2, 0.2], legB: [0.9 * ease(u) * sd2, 0], hipY: 0.02 }; }
    else if (t < C.walk_back + 0.6) { e = 'happy:grin'; pose = { hipY: 0.2 * Math.abs(Math.sin(t * 10)), armA: [-2.6, 0.3], armB: [2.6, -0.3], legA: [-0.4, 0.7], legB: [0.4, -0.7] }; }
    else if (t < C.plop2) { e = 'happy:smile'; pose = idle(c, t, 2); }
    else { const u = ease((t - C.plop2) / 0.5); e = 'lid:sad'.replace('lid', 'closed'); pose = { ...idle(c, t, 2), lean: 0.1 * u, tilt: -0.2 * u, armA: [-0.1, 0.1], armB: [0.1, 0.1] }; }
    c.pose(pose); c.setExpr(e); if (t >= C.plop2) c.setExpr('dot:sad'); }
  // ===== Ibu =====
  { const c = ch.ibu, p = ibuPos(t); c.root.position.copy(p); const sd2 = sideOf(c); let pose, e = 'happy:smile';
    if (t < C.gather) { const sp = t < C.ibu_in ? 0 : 1 - ease((t - (C.gather - 0.5)) / 0.6); pose = walk(c, t, sp * 0.8, 1); e = t > 5.0 ? 'wide:o' : 'happy:smile'; }
    else if (t < C.pop) { e = 'dot:smile'; pose = idle(c, t, 3); pose.lean = -sd2 * (0.12 + 0.05 * Math.sin(t * 3)); const reel = t > C.bucket_up ? Math.sin(t * 14) * 0.5 : Math.sin(t * 2) * 0.1; pose.armA = [-1.1 + reel * 0.8, 1.2 - reel]; pose.armB = [1.1 - reel * 0.8, -1.2 + reel]; if (t > C.over) e = 'wide:o'; }
    else if (t < C.walk_back + 0.6) { e = 'happy:grin'; pose = { hipY: 0.18 * Math.abs(Math.sin(t * 10 + 1)), armA: [-2.6, 0.3], armB: [2.6, -0.3], legA: [-0.4, 0.7], legB: [0.4, -0.7] }; }
    else if (t < C.plop2) { e = 'happy:smile'; pose = idle(c, t, 3); }
    else { const u = ease((t - C.plop2) / 0.5); e = 'dot:sad'; pose = { ...idle(c, t, 3), lean: -0.08 * u, tilt: 0.2 * u, armA: [0.3, 1.2], armB: [-0.3, -1.2] }; }
    c.pose(pose); c.setExpr(e); }
  // ===== Kakek =====
  { const c = ch.kakek, p = kakPos(t); c.root.position.copy(p); const sd2 = sideOf(c); let pose, e = 'lid:smile';
    if (t < C.gather + 0.7) { const sp = t < C.kakek_in ? 0 : 0.55 * (1 - ease((t - (C.gather + 0.2)) / 0.6)); pose = walk(c, t, sp, 2); pose.lean = 0.08; pose.armB = [0.3, 0.2]; e = t > 5.4 ? 'wide:o' : 'lid:smile'; }
    else if (t < C.pop) { e = t > C.over ? 'wide:o' : 'lid:smile'; pose = idle(c, t, 4); pose.lean = -sd2 * 0.1 + 0.1 * 0; const wag = Math.sin(t * 5); pose[sd2 > 0 ? 'armB' : 'armA'] = [sd2 * (1.2 + 0.3 * wag), sd2 * 0.3]; if (t > C.over) { pose.hipY = 0.06 * Math.abs(Math.sin(t * 12)); pose.armA = [-2.5, 0.4]; pose.armB = [2.5, -0.4]; } }
    else if (t < C.walk_back + 0.6) { e = 'happy:grin'; pose = { hipY: 0.12 * Math.abs(Math.sin(t * 9 + 2)), armA: [-2.5, 0.3], armB: [1.4, -0.3], legA: [-0.3, 0.5], legB: [0.3, -0.5] }; }
    else if (t < C.plop2) { e = 'lid:smile'; pose = idle(c, t, 4); }
    else { const u = ease((t - C.plop2) / 0.5); e = 'dot:sad'; pose = { ...idle(c, t, 4), lean: 0.14 * u, tilt: -0.15 * u }; }
    c.pose(pose); c.setExpr(e); }
  // bayangan
  for (const k in ch) { const c = ch[k]; placeShadow(c.sh, c.root.position, 2.4 * c.rig.scale.x, c.rig.position.y); }
}

// ---------- kamera: tiap shot punya gerak, whip & zoom ----------
const shake = (t, a) => V(Math.sin(t * 61) * a, Math.sin(t * 73 + 1) * a, 0);
const headOf = c => V(c.root.position.x, 1.2 * c.rig.scale.y, c.root.position.z);
function look(p, tg, fov, roll = 0) { camera.position.copy(p); camera.up.set(0, 1, 0); camera.lookAt(tg); if (roll) camera.rotateZ(roll); camera.fov = fov; camera.updateProjectionMatrix(); }
function cameraFor(t) {
  const kid = ch.kid, bp = ballAt(t);
  if (t < 1.7) { const u = ease(t / 1.7); return look(V(lerp(7, -0.9, u), lerp(6.5, 1.5, u), lerp(10, 8.2, u)), V(lerp(0, -1.5, u), lerp(0.4, 0.9, u), lerp(0, 1.6, u)), lerp(56, 52, u), 0.12 * (1 - u)); }
  if (t < 3.3) { const kp = headOf(kid), u = ease((t - 1.7) / 1.4), w = ease((t - 2.25) / 0.45); const tg = bp ? V(lerp(kp.x, bp.x, w), lerp(kp.y, bp.y, w), lerp(kp.z, bp.z, w)) : kp; return look(V(lerp(-0.9, -1.4, u), lerp(1.5, 0.9, u), lerp(8.2, 6.0, u)), tg, 52 - 10 * w); }
  if (t < C.kid_run + 0.4) { const kp = headOf(kid), z = ease((t - 3.5) / 0.35), sh = shake(t, 0.03 * Math.exp(-(t - 3.5) * 5) * (t > 3.5 ? 1 : 0)); return look(V(-2.2, 1.25, 4.2).add(sh), kp, lerp(58, 26, z), 0.06 * Math.sin(t * 30) * Math.exp(-(t - 3.5) * 5) * (t > 3.5 ? 1 : 0)); }
  if (t < 9.0) { const u = (t - C.kid_run - 0.4) / (9.0 - C.kid_run - 0.4), th = lerp(0.5, 2.3, ease(u)); const R = lerp(4.8, 3.9, ease(u)), h = lerp(1.2, 2.5, ease(Math.min(1, u * 1.4))); return look(V(Math.sin(th) * R, h, Math.cos(th) * R), V(0, lerp(0.7, 0.9, u), 0), lerp(62, 52, u), 0.05 * Math.sin(u * PI * 2)); }
  if (t < C.catch + 0.6) { const u = (t - 9.0) / (C.catch + 0.6 - 9.0), pull = ease(u); const tg = (bp && t > C.pop - 0.2) ? V(lerp(0, bp.x, 0.7), lerp(1.0, bp.y, 0.7), lerp(0, bp.z, 0.7)) : V(0, lerp(0.5, 1.3, ease((t - 9.0) / (C.pop - 9.0))), 0); return look(V(lerp(0.4, -0.6, pull), lerp(0.5, 1.5, pull), lerp(3.0, 4.6, pull)).add(shake(t, 0.012)), tg, lerp(66, 52, pull)); }
  if (t < C.kick2 + 0.2) { const kp = headOf(kid), u = ease((t - (C.catch + 0.6)) / (C.kick2 + 0.2 - C.catch - 0.6)); return look(V(lerp(-0.6, -1.6, u), lerp(1.5, 0.9, u), lerp(4.6, 5.3, u)), V(lerp(-0.6, kp.x, u), lerp(1.0, kp.y, u), lerp(0.6, kp.z, u)), lerp(52, 46, u)); }
  if (t < C.whip_face) { const u = (t - (C.kick2 + 0.2)) / (C.whip_face - C.kick2 - 0.2), tg = bp ? V(bp.x, bp.y, bp.z) : V(0, 0, 0); return look(V(lerp(-1.6, -1.0, u), lerp(0.9, 1.4, u), lerp(5.3, 5.0, u)), V(lerp(tg.x, 0, ease(u)), lerp(tg.y, 0.4, ease(u)), lerp(tg.z, 0, ease(u))), lerp(46, 40, u)); }
  if (t < 14.15) { const tp = ch.tani, hp = headOf(tp), u = ease((t - C.whip_face) / 0.28); const from = V(0, 0.4, 0), pos = V(lerp(-1.0, 0.9, u), lerp(1.4, 1.2, u), lerp(5.0, 3.6, u)); return look(pos, V(lerp(from.x, hp.x, u), lerp(from.y, hp.y, u), lerp(from.z, hp.z, u)), lerp(40, 30, u), 0.1 * Math.sin(u * PI)); }
  { const u = (t - 14.15) / (DUR - 14.15), hp = headOf(ch.tani), kp = headOf(ch.ibu), w = ease((t - 14.4) / 0.25); return look(V(lerp(0.9, 1.0, u), lerp(1.2, 1.15, u), lerp(3.6, 3.2, u)), V(lerp(hp.x, kp.x * 0.4 + hp.x * 0.1, w), lerp(hp.y, 1.05, w), hp.z), lerp(30, 27, u) + 12 * Math.sin(w * PI)); }
}

// ---------- 2D overlay ----------
const out2 = document.createElement('canvas'); out2.width = WW; out2.height = HH; const og = out2.getContext('2d');
const acc = document.createElement('canvas'); acc.width = WW; acc.height = HH; const ag = acc.getContext('2d');
const SUB = px => `900 ${px}px InterB, "DejaVu Sans", Arial, sans-serif`;
function drawSubs(t) {
  const S = TL.subs.find(s => t >= s.t0 && t < s.t1 + 0.15); if (!S) return; const k = WW / 1080, px = 92 * k, fade = clamp((S.t1 + 0.15 - t) / 0.1);
  og.save(); og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round';
  const ws = S.words.map(([w, , hl]) => { og.font = SUB(hl ? px * 1.18 : px); return { w, hl, width: og.measureText(w).width }; }), gap = px * 0.3;
  // pecah 2 baris bila terlalu lebar
  const tot = ws.reduce((a, b) => a + b.width, 0) + gap * (ws.length - 1); const rows = tot > WW * 0.9 ? [S.words.slice(0, Math.ceil(ws.length / 2)), S.words.slice(Math.ceil(ws.length / 2))] : [S.words];
  let idx = 0; rows.forEach((row, li) => { const rw = row.map((_, i) => ws[idx + i]); let x = (WW - (rw.reduce((a, b) => a + b.width, 0) + gap * (rw.length - 1))) / 2; const y = HH * 0.13 + li * px * 1.25;
    row.forEach(([w, tw, hl], i) => { const o = rw[i]; if (t >= tw) { const a = ease((t - tw) / 0.1), s = 0.7 + 0.3 * back((t - tw) / 0.15); og.save(); og.translate(x + o.width / 2, y); og.scale(s, s); og.globalAlpha = a * fade; og.font = SUB(hl ? px * 1.18 : px); og.lineWidth = 15 * k; og.strokeStyle = '#2b1b33'; og.strokeText(w, 0, 0); og.fillStyle = hl ? '#ffe21f' : '#ffffff'; og.fillText(w, 0, 0); og.restore(); } x += o.width + gap; }); idx += row.length; });
  og.restore();
}
function grade(t) {
  og.save(); og.globalCompositeOperation = 'soft-light'; og.fillStyle = 'rgba(255,150,60,0.28)'; og.fillRect(0, 0, WW, HH); og.restore();
  const vg = og.createRadialGradient(WW / 2, HH / 2, Math.min(WW, HH) * 0.4, WW / 2, HH / 2, HH * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(70,25,0,0.38)'); og.fillStyle = vg; og.fillRect(0, 0, WW, HH);
  const fi = 1 - ease(t / 0.35), fo = ease((t - (DUR - 0.45)) / 0.4); const f = Math.max(fi, fo); if (f > 0) { og.fillStyle = `rgba(20,8,0,${f})`; og.fillRect(0, 0, WW, HH); }
}
// ---------- frame dengan motion blur (akumulasi sub-frame) ----------
const fwd = t => { cameraFor(t); const d = V(); camera.getWorldDirection(d); return { d, p: camera.position.clone(), f: camera.fov }; };
function frame(t) {
  const a = fwd(t - 0.012), b = fwd(t + 0.012), ang = Math.acos(clamp(a.d.dot(b.d), -1, 1)) * 180 / PI * (1 / 0.024) / 30, mv = a.p.distanceTo(b.p) / 0.024 / 30, df = Math.abs(a.f - b.f) / 0.024 / 30;
  const K = Math.max(1, Math.min(14, Math.round(2 + ang * 1.6 + mv * 6 + df * 0.7))), shutter = 0.6 / 30;
  ag.clearRect(0, 0, WW, HH);
  for (let j = 0; j < K; j++) { const tj = K === 1 ? t : t + (j / (K - 1) - 0.5) * shutter; cameraFor(tj); poseAll(tj); worldAt(tj); renderer.render(scene, camera); ag.globalAlpha = 1 / (j + 1); ag.drawImage(canvas, 0, 0); }
  ag.globalAlpha = 1; og.clearRect(0, 0, WW, HH); og.drawImage(acc, 0, 0); grade(t); drawSubs(t);
  return out2.toDataURL('image/jpeg', 0.92);
}
function worldAt(t) {
  const bp = ballAt(t); ball.visible = !!bp; ballSh.visible = !!bp; if (bp) { ball.position.copy(bp); ball.rotation.set(t * 9, t * 6, 0); placeShadow(ballSh, V(bp.x, 0, bp.z), 0.55, bp.y); ballSh.visible = bp.y > -0.2 && !(Math.hypot(bp.x, bp.z) < 0.9 && bp.y < 0.7 && t > 3.3 && t < C.pop - 0.5); }
  const by = bucketY(t); bucket.position.set(0, by, 0); rope.position.set(0, (2.5 + by + 0.13) / 2, 0); rope.scale.set(1, 2.5 - by - 0.13, 1);
  palms.forEach((p, i) => { p.rotation.z = 0.02 * Math.sin(t * 1.3 + i); });
}
window.DUR = Math.min(DUR, +(Q.get('dur') || 1e9)); window.frame = frame; window.ready = true;
