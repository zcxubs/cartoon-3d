// Tes gerak di gang kontrakan: diam, jepret/geser, diam. (turunan gang.js) Karakter 2D, dunia 3D.
// Model tambahan: KayKit City Builder Bits (CC0, aset/kaykit/LICENSE.txt).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { drawChar, CW, CH, OY, FOOT, RAKA, SARI, REST, lerpArm } from './schar2.js';

const Q = new URLSearchParams(location.search), WW = +(Q.get('w') || 1440), HH = +(Q.get('h') || 2560);
const PI = Math.PI;
let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const R = (a, b) => a + rnd() * (b - a), pick = a => a[Math.floor(rnd() * a.length)];
const lerp = (a, b, k) => a + (b - a) * k;
for (const [n, u, o] of [['AntonF', './node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2']]) try { const f = new FontFace(n, `url(${u})`, o); await f.load(); document.fonts.add(f); } catch (e) {}

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setSize(WW, HH, false); document.body.appendChild(renderer.domElement);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#dfe4e8', 9, 48);
const camera = new THREE.PerspectiveCamera(48, WW / HH, 0.1, 200);

const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tx = (draw, w, h, rep, data) => { const [c, g] = cnv(w, h); draw(g, w, h); const t = new THREE.CanvasTexture(c); if (!data) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
// noda halus yang dipakai semua material supaya tidak mulus seperti plastik
const speck = (g, w, h, n, r0, r1, cols) => { for (let i = 0; i < n; i++) { g.fillStyle = pick(cols); g.beginPath(); g.arc(rnd() * w, rnd() * h, R(r0, r1), 0, 7); g.fill(); } };
const blot = (g, x, y, r, rgb, a) => { const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, `rgba(${rgb},${a})`); c.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); };
const grime = tx((g, w, h) => { g.fillStyle = '#f4f2ef'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) blot(g, rnd() * w, rnd() * h, R(12, 60), pick(['110,90,70', '255,255,255', '90,95,100']), R(0.08, 0.22)); speck(g, w, h, 1400, 0.5, 1.8, ['rgba(80,60,40,0.22)', 'rgba(255,255,255,0.5)']); }, 512, 512);
const cache = {};
const M = (color, rough = 0.78, o = {}) => cache[color + rough + JSON.stringify(o)] ||= new THREE.MeshStandardMaterial({ color, roughness: rough, map: grime, bumpMap: grime, bumpScale: rough > 0.6 ? 0.5 : 0.12, ...o });
// plester tua: belang, rembesan air, cat terkelupas, kotor cipratan di bawah, retak
const plaster = color => {
  const map = tx((g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) blot(g, rnd() * w, rnd() * h, R(30, 190), pick(['255,250,235', '110,75,45', '255,255,255']), R(0.05, 0.14));
    speck(g, w, h, 2600, 0.6, 2.6, ['rgba(255,255,255,0.12)', 'rgba(90,60,30,0.10)']);
    for (let i = 0; i < 26; i++) { const x = rnd() * w, y = R(0, h * 0.12), l = R(60, 380), gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, `rgba(75,60,45,${R(0.08, 0.2)})`); gr.addColorStop(1, 'rgba(75,60,45,0)'); g.fillStyle = gr; g.fillRect(x, y, R(5, 22), l); }
    const low = g.createLinearGradient(0, h * 0.62, 0, h); low.addColorStop(0, 'rgba(100,70,45,0)'); low.addColorStop(1, 'rgba(100,70,45,0.34)'); g.fillStyle = low; g.fillRect(0, h * 0.62, w, h * 0.38);
    for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(85,60,40,${R(0.1, 0.4)})`; g.beginPath(); g.arc(rnd() * w, h - Math.pow(rnd(), 2.5) * h * 0.22, R(1, 4), 0, 7); g.fill(); }
    for (let i = 0; i < 5; i++) { const x = rnd() * w, y = R(h * 0.25, h * 0.95), r = R(14, 38); g.beginPath(); for (let k = 0; k <= 14; k++) { const a = k / 14 * 7, q = r * R(0.55, 1.25); k ? g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.7) : g.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.7); } g.closePath(); g.fillStyle = '#cfc6b8'; g.fill(); g.strokeStyle = 'rgba(70,50,35,0.35)'; g.lineWidth = 3; g.stroke(); }
    g.strokeStyle = 'rgba(70,50,35,0.4)'; g.lineWidth = 1.6; for (let i = 0; i < 6; i++) { let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) g.lineTo(x += R(-18, 18), y += R(4, 24)); g.stroke(); }
  }, 1024, 1024);
  return new THREE.MeshStandardMaterial({ map, bumpMap: grime, bumpScale: 1.1, roughness: 0.92 });
};

const add = (geo, mat, x, y, z, parent = scene) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
const geos = {};
const BX = (w, h, d, mat, x, y, z, parent) => { const r = Math.min(0.022, Math.min(w, h, d) * 0.3); return add(geos[[w, h, d]] ||= new RoundedBoxGeometry(w, h, d, 3, r), mat, x, y, z, parent); };
const CY = (r, h, mat, x, y, z, parent, rt = r, seg = 28) => add(new THREE.CylinderGeometry(rt, r, h, seg), mat, x, y, z, parent);
const SP = (r, mat, x, y, z, parent) => add(new THREE.SphereGeometry(r, 24, 18), mat, x, y, z, parent);
const tube = (pts, r, mat, parent) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 48, r, 10), mat, 0, 0, 0, parent);
const lathe = (prof, mat, x, y, z, parent) => add(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(...p)), 36), mat, x, y, z, parent);
const textPlane = (w, h, lines, bg, fg, x, y, z, parent) => { const t = tx((g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(12, 12, W - 24, H - 24); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach(([s, px], i) => { g.font = `${px}px AntonF, Impact, sans-serif`; g.fillText(s, W / 2, H * (i + 1) / (lines.length + 1), W - 50); }); }, 512, Math.round(512 * h / w)); return add(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, side: THREE.DoubleSide }), x, y, z, parent); };

// ---------- langit + awan ----------
const skyT = tx((g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2f7fe0'); gr.addColorStop(0.3, '#5fabf2'); gr.addColorStop(0.47, '#bfe3fb'); gr.addColorStop(0.52, '#e8f4fb'); gr.addColorStop(1, '#b9a58a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 150; i++) { const cx = rnd() * w, cy = h * R(0.2, 0.46), s = R(8, 24); for (let k = 0; k < 16; k++) { const x = cx + R(-2.6, 2.6) * s, y = cy + R(-0.35, 0.35) * s, r = R(0.45, 1) * s; const c = g.createRadialGradient(x, y - r * 0.3, r * 0.2, x, y, r); c.addColorStop(0, 'rgba(255,255,255,0.95)'); c.addColorStop(0.75, 'rgba(240,247,255,0.7)'); c.addColorStop(1, 'rgba(240,247,255,0)'); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
}, 4096, 2048);
add(new THREE.SphereGeometry(90, 48, 32), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false }), 0, 0, 0).castShadow = false;
{ const e = new THREE.Scene(); e.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide }))); scene.environment = new THREE.PMREMGenerator(renderer).fromScene(e, 0.05).texture; scene.environmentIntensity = 0.3; }

// ---------- cahaya: matahari hangat, langit biru, pantulan tanah ----------
scene.add(new THREE.HemisphereLight('#a9ccff', '#c98a55', 0.8));
const sun = new THREE.DirectionalLight('#ffd095', 4.3); sun.position.set(4.6, 7.4, 4.8); sun.target.position.set(0, 0, -3); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 11, bottom: -9, near: 1, far: 30 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.018; sun.shadow.radius = 4; scene.add(sun, sun.target);
const fill = new THREE.DirectionalLight('#8fb4ff', 0.45); fill.position.set(-6, 4, 3); scene.add(fill);

// ---------- tanah: paving satu per satu, selokan ----------
add(new THREE.PlaneGeometry(160, 160), M('#b9a387', 0.95), 0, -0.06, 0).rotation.x = -PI / 2;
{ const geo = new RoundedBoxGeometry(0.235, 0.06, 0.115, 2, 0.012), cols = ['#b3a494', '#9f9082', '#c2b4a2', '#958579', '#ae9282'], d = new THREE.Object3D(), c = new THREE.Color();
  const im = new THREE.InstancedMesh(geo, M('#ffffff', 0.88), 16 * 140); let n = 0;
  for (let j = 0; j < 140; j++) for (let i = 0; i < 16; i++) { d.position.set(-1.8 + i * 0.242 + (j % 2) * 0.12, -0.03 + R(-0.003, 0.003), 4.5 - j * 0.121); d.rotation.y = R(-0.012, 0.012); d.updateMatrix(); im.setMatrixAt(n, d.matrix); im.setColorAt(n++, c.set(pick(cols))); }
  im.receiveShadow = true; scene.add(im); }
for (const s of [-1, 1]) {
  BX(0.22, 0.02, 17, M('#4a4038', 0.95), s * 2.0, -0.03, -4);
  for (let j = 0; j < 60; j++) if (j % 9 < 4) BX(0.24, 0.025, 0.035, M('#5d646b', 0.45, { metalness: 0.6 }), s * 2.0, 0.005, 3.4 - j * 0.1);
  BX(0.07, 0.07, 17, M('#9c9288', 0.9), s * 1.87, 0.0, -4);
}

// ---------- tanaman ----------
const leafGeo = (() => { const g = new THREE.PlaneGeometry(1, 1, 8, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getY(i) + 0.5, x = p.getX(i), w = Math.pow(Math.max(0, Math.sin(u * PI)), 0.7) * 0.46; p.setXYZ(i, x * w * 2 * 0.5, u, -0.32 * u * u + Math.abs(x) * w * 0.55); } g.computeVertexNormals(); return g; })();
const leafM = c => M(c, 0.5, { side: THREE.DoubleSide, emissive: new THREE.Color(c).multiplyScalar(0.12) });
const greens = ['#4aa83c', '#63bf3f', '#368c36', '#7fca48'];
const leaf = (x, y, z, len, yaw, tilt, col, parent) => { const l = add(leafGeo, leafM(col), x, y, z, parent); l.scale.set(len * 0.95, len, len); l.rotation.set(tilt, yaw, 0, 'YXZ'); return l; };
const plant = (x, y, z, s, n, parent) => { for (let i = 0; i < n; i++) leaf(x, y + i * 0.008 * s, z, R(0.18, 0.34) * s, i * 2.4, R(0.25, 1.25), greens[i % 4], parent); };
const pot = (x, y, z, s, parent, col = '#d86f3e') => { lathe([[0, 0], [0.09, 0], [0.11, 0.02], [0.15, 0.22], [0.175, 0.23], [0.175, 0.27], [0.14, 0.27], [0.13, 0.245], [0, 0.245]], M(col, 0.6), x, y, z, parent).scale.setScalar(s); plant(x, y + 0.24 * s, z, s, 28, parent); if (rnd() < 0.5) for (let i = 0; i < 6; i++) SP(0.024 * s, M(pick(['#ff5f7a', '#ffd23f', '#ffffff']), 0.5), x + R(-0.12, 0.12) * s, y + R(0.34, 0.52) * s, z + R(-0.1, 0.12) * s, parent); };
const tree = (x, z, s) => { CY(0.14 * s, 2.6 * s, M('#80563a', 0.95), x, 1.3 * s, z, scene, 0.08 * s); const d = new THREE.Object3D(), c = new THREE.Color(), n = 2200, im = new THREE.InstancedMesh(leafGeo, leafM('#57ad3c').clone(), n); im.material.color.set('#ffffff'); im.material.emissive.set('#132a0c'); const C = []; for (let k = 0; k < 8; k++) C.push([x + R(-1, 1) * s, (2.9 + R(-0.5, 0.9)) * s, z + R(-0.6, 0.6) * s, R(0.55, 0.85) * s]); for (const [a, b, cc, r] of C) SP(r * 0.42, M('#368232', 0.95), a, b, cc); for (let i = 0; i < n; i++) { const [a, b, cc, r] = C[i % 8], u = rnd() * 2 - 1, an = rnd() * 7, q = Math.sqrt(1 - u * u); d.position.set(a + q * Math.cos(an) * r, b + u * r, cc + q * Math.sin(an) * r); d.rotation.set(R(-1.2, 1.2), R(0, 7), R(-1, 1)); d.scale.setScalar(R(0.16, 0.28) * s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, c.set(pick(greens))); } im.castShadow = im.receiveShadow = true; scene.add(im); };

// ---------- genteng ----------
const tileGeo = (() => { const g = new THREE.CylinderGeometry(0.07, 0.078, 0.27, 12, 1, true, -PI / 2, PI); g.rotateX(PI / 2); return g; })();
const roof = (w, len, pitch, x, y, z, parent) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.x = pitch; parent.add(g); const nx = Math.round(w / 0.14), nz = Math.ceil(len / 0.22), im = new THREE.InstancedMesh(tileGeo, M('#ffffff', 0.55, { side: THREE.DoubleSide }), nx * nz), d = new THREE.Object3D(), c = new THREE.Color(); let n = 0; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { d.position.set(-w / 2 + 0.07 + i * 0.14, 0.025 + 0.006 * (j % 2), -j * 0.22 - 0.1); d.rotation.x = 0.05; d.updateMatrix(); im.setMatrixAt(n, d.matrix); im.setColorAt(n++, c.set(pick(['#b9523a', '#c96a45', '#9c4232', '#b35a3c', '#8a4638', '#c4774e']))); } im.castShadow = im.receiveShadow = true; g.add(im); BX(w, 0.04, nz * 0.22, M('#8a4a30', 0.9), 0, -0.01, -nz * 0.11, g); BX(w + 0.04, 0.09, 0.05, M('#f5efe2', 0.6), 0, -0.02, 0.03, g); };

// ---------- satu petak kontrakan (lokal: depan menghadap +z, lebar 2.5) ----------
const walls = ['#e6cd92', '#a3c9ba', '#dfae98', '#adc0d6', '#e4dcc8'], doors = ['#3d6f9e', '#4a7f62', '#9c5348', '#6d5a86', '#a8743c'];
function unit(i, parent) {
  const wc = walls[i % 5], dc = doors[(i * 2 + 1) % 5], white = M('#fbf7ec', 0.6), iron = M('#3a4048', 0.45, { metalness: 0.5 });
  BX(2.5, 2.75, 0.3, plaster(wc), 0, 1.375, -0.15, parent);
  BX(2.52, 0.62, 0.04, plaster(['#c9834f', '#3f8f86', '#a8584a', '#4a6fa8', '#8a8f6a'][i % 5]), 0, 0.31, 0.015, parent);
  BX(2.52, 0.04, 0.06, white, 0, 0.64, 0.02, parent);
  BX(0.9, 1.98, 0.06, white, -0.6, 1.11, 0.02, parent); BX(0.76, 1.88, 0.06, M(dc, 0.4), -0.6, 1.07, 0.05, parent);
  for (const [y, h] of [[1.55, 0.62], [0.72, 0.66]]) { BX(0.56, h, 0.025, M(dc, 0.55), -0.6, y, 0.085, parent); BX(0.46, h - 0.1, 0.02, M(dc, 0.35), -0.6, y, 0.097, parent); }
  SP(0.033, M('#f4c14e', 0.25, { metalness: 0.8 }), -0.31, 1.08, 0.12, parent);
  BX(1.02, 1.02, 0.07, white, 0.55, 1.5, 0.02, parent);
  BX(0.9, 0.9, 0.03, M('#2f5f86', 0.06, { metalness: 0.5 }), 0.55, 1.5, 0.05, parent);
  for (const s of [-1, 1]) BX(0.3, 0.86, 0.015, M(pick(['#f6e2b0', '#f3b3b8', '#c9e6d0']), 0.9), 0.55 + s * 0.27, 1.5, 0.068, parent);
  BX(0.035, 0.92, 0.04, white, 0.55, 1.5, 0.08, parent);
  for (let k = -3; k <= 3; k++) CY(0.009, 0.92, iron, 0.55 + k * 0.13, 1.5, 0.13, parent, 0.009, 8);
  for (const y of [1.28, 1.72]) BX(0.92, 0.022, 0.022, iron, 0.55, y, 0.13, parent);
  BX(1.12, 0.07, 0.2, white, 0.55, 0.96, 0.08, parent);
  // teras keramik + tiang + atap / kanopi
  for (let x = 0; x < 9; x++) for (let z = 0; z < 2; z++) BX(0.272, 0.13, 0.29, M((x + z) % 2 ? '#c95f45' : '#d8775a', 0.3), -1.11 + x * 0.278, 0.065, 0.16 + z * 0.296, parent);
  CY(0.035, 2.3, white, -1.2, 1.27, 0.55, parent);
  if (i % 2) { const t = tx((g, w, h) => { for (let k = 0; k < 10; k++) { g.fillStyle = k % 2 ? '#ffffff' : ['#e8503c', '#2f8fd8', '#2f9a6a'][i % 3]; g.fillRect(k * w / 10, 0, w / 10, h); } }, 512, 64); const a = add(new THREE.BoxGeometry(2.5, 0.035, 0.85), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }), 0, 2.38, 0.4, parent); a.rotation.x = 0.26; for (let k = 0; k < 10; k++) { const f = add(new THREE.CircleGeometry(0.125, 16, PI, PI), M(k % 2 ? '#ffffff' : ['#e8503c', '#2f8fd8', '#2f9a6a'][i % 3], 0.7, { side: THREE.DoubleSide }), -1.125 + k * 0.25, 2.26, 0.83, parent); f.castShadow = false; } }
  else roof(2.55, 0.9, 0.34, 0, 2.3, 0.85, parent);
  BX(2.52, 0.14, 0.12, white, 0, 2.78, 0.02, parent); roof(2.55, 1.6, 0.52, 0, 2.82, 0.34, parent);
  // lampu, meteran, AC, nomor
  CY(0.045, 0.05, iron, -0.06, 2.12, 0.04, parent); SP(0.07, M('#fff6d2', 0.3, { emissive: '#ffe9a0', emissiveIntensity: 0.35 }), -0.06, 2.06, 0.08, parent);
  BX(0.2, 0.27, 0.1, M('#e8ebee', 0.5), 1.1, 1.72, 0.05, parent); BX(0.12, 0.08, 0.02, M('#22282e', 0.2), 1.1, 1.76, 0.105, parent); tube([[1.1, 1.86, 0.06], [1.12, 2.3, 0.05], [1.22, 2.7, 0.04]], 0.009, M('#333333'), parent);
  if (i % 3 === 0) { BX(0.55, 0.36, 0.26, M('#eceeea', 0.45), 0.55, 0.42, 0.17, parent); const f = add(new THREE.TorusGeometry(0.12, 0.012, 8, 32), iron, 0.45, 0.42, 0.305, parent); for (let k = -3; k <= 3; k++) BX(0.24, 0.008, 0.008, iron, 0.45, 0.42 + k * 0.032, 0.305, parent); }
  textPlane(0.2, 0.17, [[String(i + 1), 280]], '#ffffff', '#1d2a38', -0.6, 2.22, 0.02, parent);
  // sandal + pot + keset
  BX(0.62, 0.025, 0.3, M('#7a9a4a', 1), -0.6, 0.142, 0.32, parent);
  const sc = M(pick(['#2f7fd8', '#e0483c', '#35a860', '#e8b02c']), 0.5); for (const s of [-1, 1]) { BX(0.085, 0.03, 0.2, sc, -0.3 + s * 0.06, 0.145, 0.5, parent); tube([[-0.34 + s * 0.06, 0.16, 0.5], [-0.3 + s * 0.06, 0.2, 0.46], [-0.26 + s * 0.06, 0.16, 0.5]], 0.008, M('#ffffff'), parent); }
  pot(1.05, 0.13, 0.4, R(0.75, 1.05), parent); if (i % 2 === 0) pot(0.68, 0.13, 0.48, R(0.55, 0.75), parent, '#3f8fd0'); pot(-1.08, 0.13, 0.3, R(0.6, 0.85), parent, '#e8e2d2');
}
for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const g = new THREE.Group(); g.position.set(s * 2.75, 0, 0.6 - i * 2.55 - (s > 0 ? 0.9 : 0)); g.rotation.y = -s * PI / 2; scene.add(g); unit(i * 2 + (s > 0 ? 1 : 0), g); }

// ---------- ujung gang ----------
BX(5.6, 1.1, 0.2, plaster('#e9dcc0'), 0, 0.55, -10.4); for (let k = -13; k <= 13; k++) CY(0.02, 0.55, M('#2f6a58', 0.5), k * 0.2, 1.36, -10.4); BX(5.6, 0.05, 0.08, M('#2f6a58', 0.5), 0, 1.6, -10.4);
for (const [x, c, z] of [[-3.2, '#f2d28c', -14], [1.0, '#bfdbe6', -16], [5, '#f0c2a6', -14.5]]) { BX(3.6, 3.1, 2, plaster(c), x, 1.55, z); roof(4, 2.0, 0.55, x, 3.1, z + 1.5, scene); for (const dx of [-0.9, 0.9]) { BX(0.8, 0.9, 0.06, M('#fbf7ec'), x + dx, 1.9, z + 1.02); BX(0.68, 0.78, 0.07, M('#2f5f86', 0.08, { metalness: 0.5 }), x + dx, 1.9, z + 1.03); } }
{ const dome = lathe([[0.9, 0], [1.02, 0.3], [0.95, 0.65], [0.7, 0.98], [0.35, 1.22], [0.05, 1.45]], M('#1fae84', 0.3, { metalness: 0.3 }), -1.2, 4.7, -22); BX(2.4, 4.8, 2, plaster('#f4efdd'), -1.2, 2.3, -22); CY(0.04, 0.7, M('#f2c14e', 0.3, { metalness: 0.8 }), -1.2, 6.4, -22); SP(0.14, M('#f2c14e', 0.3, { metalness: 0.8 }), -1.2, 6.55, -22); }
for (const [x, z, s] of [[-2.2, -12, 1.25], [2.9, -11.8, 1.1], [6.5, -18, 2], [-7, -17, 2.1], [3, -23, 2.2], [-4.6, -9, 1.3], [4.8, -6, 1.2], [-4.8, -2.5, 1.15]]) tree(x, z, s);

// ---------- barang khas gang ----------
// motor bebek
{ const g = new THREE.Group(); g.position.set(0.05, 0, -2.05); g.rotation.y = -0.95; scene.add(g);
  const red = M('#e0342c', 0.22, { metalness: 0.25 }), blk = M('#1d1f22', 0.75), chr = M('#cfd6dc', 0.18, { metalness: 0.9 });
  for (const z of [-0.52, 0.52]) { const t = add(new THREE.TorusGeometry(0.21, 0.065, 16, 36), blk, 0, 0.275, z, g); t.rotation.y = PI / 2; const h = add(new THREE.TorusGeometry(0.15, 0.018, 8, 36), chr, 0, 0.275, z, g); h.rotation.y = PI / 2; for (let k = 0; k < 6; k++) { const j = BX(0.018, 0.29, 0.018, chr, 0, 0.275, z, g); j.rotation.x = k * PI / 6; } const f = add(new THREE.TorusGeometry(0.3, 0.045, 10, 30, PI * 0.62), red, 0, 0.275, z, g); f.rotation.set(0, PI / 2, PI * 0.2); }
  tube([[0, 0.5, -0.55], [0, 0.6, -0.3], [0, 0.42, -0.02], [0, 0.43, 0.2], [0, 0.72, 0.38], [0, 0.95, 0.42]], 0.1, red, g);
  { const b = SP(0.2, red, 0, 0.56, -0.32, g); b.scale.set(0.72, 0.8, 1.75); }
  BX(0.22, 0.09, 0.62, blk, 0, 0.73, -0.27, g); BX(0.2, 0.2, 0.3, M('#777f87', 0.35, { metalness: 0.8 }), 0, 0.34, 0.02, g); tube([[0.13, 0.32, 0.1], [0.16, 0.25, -0.2], [0.17, 0.33, -0.68]], 0.045, chr, g);
  for (const s of [-1, 1]) tube([[s * 0.07, 0.28, 0.52], [s * 0.07, 0.92, 0.4]], 0.022, chr, g);
  { const h = SP(0.14, red, 0, 0.98, 0.42, g); h.scale.set(0.95, 0.8, 1); } SP(0.06, M('#fff8d8', 0.1, { emissive: '#fff0b0', emissiveIntensity: 0.3 }), 0, 0.98, 0.55, g);
  tube([[-0.3, 1.07, 0.34], [0, 1.02, 0.4], [0.3, 1.07, 0.34]], 0.02, blk, g); for (const s of [-1, 1]) { tube([[s * 0.2, 1.06, 0.36], [s * 0.27, 1.2, 0.34]], 0.008, chr, g); SP(0.045, chr, s * 0.28, 1.22, 0.34, g).scale.set(1.3, 0.8, 0.4); }
  textPlane(0.2, 0.09, [['B 3107 RK', 190]], '#111111', '#ffffff', 0, 0.55, -0.83, g); }
// drum biru, tabung gas melon, galon, ember, kursi plastik
{ const blue = M('#2272d8', 0.3); lathe([[0, 0], [0.26, 0], [0.28, 0.06], [0.29, 0.22], [0.305, 0.25], [0.29, 0.28], [0.29, 0.56], [0.305, 0.59], [0.29, 0.62], [0.28, 0.78], [0.25, 0.82], [0, 0.83]], blue, -1.52, 0, -1.55); }
for (const x of [-1.62, -1.34]) { const gm = M('#57c43a', 0.3); lathe([[0, 0], [0.1, 0], [0.1, 0.03], [0.13, 0.06], [0.13, 0.25], [0.08, 0.31], [0.03, 0.32], [0, 0.32]], gm, x, 0, -0.85 - (x + 1.5)); const t = add(new THREE.TorusGeometry(0.065, 0.012, 8, 24), gm, x, 0.35, -0.85 - (x + 1.5)); t.rotation.x = PI / 2; }
{ const gal = M('#7fd4f5', 0.08, { transparent: true, opacity: 0.82 }); lathe([[0, 0], [0.13, 0], [0.14, 0.05], [0.13, 0.1], [0.14, 0.15], [0.14, 0.32], [0.05, 0.42], [0.045, 0.47], [0, 0.47]], gal, 1.55, 0, -0.85); CY(0.052, 0.04, M('#1d62c8', 0.4), 1.55, 0.49, -0.85); }
{ const g = new THREE.Group(); g.position.set(-1.45, 0, -3.3); g.rotation.y = 0.5; scene.add(g); const pl = M('#2fa86a', 0.35); for (const x of [-0.17, 0.17]) for (const z of [-0.17, 0.17]) tube([[x * 1.15, 0, z * 1.15], [x, 0.42, z]], 0.022, pl, g); BX(0.42, 0.05, 0.4, pl, 0, 0.43, 0, g); BX(0.42, 0.34, 0.045, pl, 0, 0.72, -0.19, g).rotation.x = -0.1; }
// tiang listrik + kabel + jemuran + umbul-umbul
CY(0.11, 6.4, M('#a89f92', 0.9), -2.02, 3.2, -5.4, scene, 0.08);
for (const y of [5.6, 5.95]) BX(0.7, 0.07, 0.07, M('#4a4f55', 0.6), -2.02, y, -5.4);
for (const [a, b] of [[[-2.3, 5.6, -5.4], [3, 4.9, 1]], [[-1.75, 5.95, -5.4], [3, 5.4, -3]], [[-2.3, 5.95, -5.4], [-3, 4.6, 2]], [[-1.75, 5.6, -5.4], [2.6, 4.4, -9]]]) tube([a, [lerp(a[0], b[0], 0.5), (a[1] + b[1]) / 2 - 0.35, lerp(a[2], b[2], 0.5)], b], 0.008, M('#22262a', 0.6));
const flags = (z, y) => { const col = ['#e8362c', '#ffffff', '#ffc41f', '#1f8fe0', '#2fae62']; for (let i = 0; i <= 18; i++) { const u = i / 18, x = -2.2 + u * 4.4, yy = y - Math.sin(u * PI) * 0.28; const s = new THREE.Shape(); s.moveTo(-0.085, 0); s.lineTo(0.085, 0); s.lineTo(0, -0.19); const f = add(new THREE.ShapeGeometry(s), M(col[i % 5], 0.7, { side: THREE.DoubleSide }), x, yy, z + R(-0.02, 0.02)); f.rotation.y = R(-0.4, 0.4); } tube([[-2.2, y, z], [0, y - 0.28, z], [2.2, y, z]], 0.006, M('#333333')); };
flags(-4.3, 3.2); flags(-6.8, 3.0);
{ tube([[-2.25, 2.05, -4.5], [-1.4, 1.9, -5.4], [-1.95, 2.0, -6.4]], 0.008, M('#444444')); const col = ['#e8463c', '#ffffff', '#ffc41f', '#3a8fd8', '#8a5ac8']; for (let i = 0; i < 4; i++) { const b = BX(0.02, 0.4, 0.3, M(col[i], 0.85), lerp(-2.1, -1.55, Math.sin(i / 3 * PI)), 1.72, -4.75 - i * 0.45); b.rotation.x = R(-0.06, 0.06); } }
// plang + spanduk
{ const x = -1.05, y = 2.62, z = -3.05; textPlane(1.15, 0.46, [['GANG KENANGA', 92], ['RT 03 / RW 05', 56]], '#1c6b48', '#f4efe0', x, y, z).rotation.y = 0.3; tube([[-2.2, 3.05, z], [x, y + 0.3, z], [2.2, 3.05, z]], 0.008, M('#2c2c2c')); for (const d of [-0.45, 0.45]) tube([[x + d, y + 0.2, z - d * 0.3], [x + d * 0.9, y + 0.3, z]], 0.005, M('#2c2c2c')); }
textPlane(1.5, 0.42, [['TERIMA KOS / KONTRAKAN', 58], ['HUBUNGI BU SARI', 46]], '#ffd23f', '#b02018', 0.15, 1.0, -10.27);
// lumut, daun gugur, rumput di tepi
for (let i = 0; i < 260; i++) { const s = rnd() < 0.5 ? -1 : 1; leaf(s * R(1.72, 1.9), 0, R(-8, 3), R(0.05, 0.14), R(0, 7), R(0.1, 1.0), pick(greens)); }
for (let i = 0; i < 70; i++) { const l = leaf(R(-1.7, 1.7), 0.006, R(-7, 2.5), R(0.05, 0.085), R(0, 7), PI / 2 + R(-0.1, 0.1), pick(['#e0a030', '#c8742c', '#d8c040'])); l.castShadow = false; }
pot(-1.6, 0, 1.0, 1.5, scene); pot(1.66, 0, 0.6, 1.25, scene, '#e8e2d2');

// noda, genangan kering, dan lumut di paving
{ const t = tx((g, w, h) => { for (let i = 0; i < 90; i++) blot(g, R(60, w - 60), R(60, h - 60), R(12, 60), pick(['55,40,28', '55,40,28', '70,95,40']), R(0.12, 0.34)); speck(g, w, h, 500, 0.8, 3, ['rgba(50,35,25,0.5)', 'rgba(235,225,205,0.5)']); }, 512, 1536); const d = add(new THREE.PlaneGeometry(3.7, 11), new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.95 }), 0, 0.006, -1); d.rotation.x = -PI / 2; d.castShadow = false; }

// model CC0 (KayKit)
const gl = new GLTFLoader();
const model = async (name, x, y, z, ry, size) => { const o = (await gl.loadAsync(`./aset/kaykit/${name}.gltf`)).scene; const b = new THREE.Box3().setFromObject(o), s = b.getSize(new THREE.Vector3()); o.scale.setScalar(size / Math.max(s.x, s.y, s.z)); o.position.set(x, y, z); o.rotation.y = ry; o.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); scene.add(o); };
await Promise.all([model('trash_A', -1.6, 0, -2.3, 0.4, 0.55), model('box_A', 1.62, 0, -4.4, 0.3, 0.5), model('box_B', 1.55, 0, -4.95, -0.4, 0.45), model('trash_B', 1.65, 0, -5.6, 0.9, 0.55), model('bench', -1.62, 0, -7.2, PI / 2, 1.1), model('car_hatchback', 1.2, 0, -8.6, 0.12, 2.4), model('bush', -1.55, 0, -8.9, 0, 0.9)]);

// ---------- karakter 2D dengan gradasi halus ----------
const PX = 1021, FPS = 30;
const actor = () => {
  const [c, cg] = cnv(CW, CH);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  const w = CW / PX, h = CH / PX, geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2 - (OY + CH - FOOT - 29) / PX, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, fog: false }));
  m.castShadow = true; m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5, side: THREE.DoubleSide });
  scene.add(m); let last = '';
  return { m, set(look, S) {
    const key = JSON.stringify(S); if (key === last) return; last = key;
    cg.setTransform(1, 0, 0, 1, 0, 0); cg.globalCompositeOperation = 'source-over'; cg.clearRect(0, 0, c.width, c.height); drawChar(cg, look, S);
    cg.setTransform(1, 0, 0, 1, 0, 0); cg.globalCompositeOperation = 'source-atop';
    const side = cg.createLinearGradient(c.width * 0.25, 0, c.width * 0.8, 0); side.addColorStop(0, 'rgba(60,30,90,0.18)'); side.addColorStop(0.35, 'rgba(60,30,90,0)'); side.addColorStop(0.75, 'rgba(255,220,160,0)'); side.addColorStop(1, 'rgba(255,205,130,0.34)'); cg.fillStyle = side; cg.fillRect(0, 0, c.width, c.height);
    const down = cg.createLinearGradient(0, 0, 0, c.height); down.addColorStop(0.45, 'rgba(0,0,0,0)'); down.addColorStop(1, 'rgba(80,40,30,0.24)'); cg.fillStyle = down; cg.fillRect(0, 0, c.width, c.height);
    t.needsUpdate = true;
  } };
};

// ---------- jadwal gerak (detik). Di antara kejadian: benar-benar diam ----------
const hand = { e: [300, 830], h: [270, 700] }, point = { e: [300, 800], h: [420, 760] }, chest = { e: [235, 890], h: [90, 850] };
const at = (t, keys) => { let v = keys[0][1]; for (const [k, x] of keys) if (t >= k - 1e-6) v = x; return v; };       // jepret: ganti seketika
const slide = (t, keys) => { let v = keys[0][1]; for (const [k, x, d] of keys.slice(1)) if (t >= k) { const u = Math.min(1, (t - k) / d); v = lerp(v, x, 1 - Math.pow(1 - u, 3)); } return v; }; // kencang lalu ngerem
const talk = (t, spans, rest) => spans.some(([a, b]) => t >= a && t < b) ? (Math.floor(t * FPS / 4) % 2 ? 'flat' : 'o') : rest;
const blink = (t, list) => list.some(b => t >= b && t < b + 0.1) ? 1 : 0;
const raka = actor(), sari = actor();
// pindah cepat dengan sedikit kelewatan lalu balik (bukan ganti posisi pelan-pelan)
const back = u => 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2);
const snap = (t, keys, d = 0.22, mixF = lerp) => { let v = keys[0][1]; for (let i = 1; i < keys.length; i++) { const [k, x] = keys[i]; if (t < k) break; v = mixF(v, x, back(Math.min(1, (t - k) / d))); } return v; };
const hop = (t, list) => list.reduce((y, k) => y + (t > k && t < k + 0.34 ? Math.sin((t - k) / 0.34 * PI) * 0.085 : 0), 0);
const speaking = (t, spans) => spans.some(([a, b]) => t >= a && t < b);
const q = v => Math.round(v * 250) / 250;
const low = { e: [262, 860], h: [305, 960] }, wave = { e: [330, 760], h: [345, 560] }, open = { e: [330, 840], h: [455, 835] }, hip = { e: [300, 870], h: [150, 960] };
const TALK_R = [[5.7, 7.1]], TALK_S = [[1.7, 3.2], [4.7, 5.6], [7.5, 8.6]];

const poseRaka = t => ({
  turn: at(t, [[0, 0], [1.25, 0.8], [4.9, 0.25], [6.9, -0.7], [8.3, 0.75]]),
  tilt: q(snap(t, [[0, 0.02], [0.55, -0.09], [1.25, 0.1], [2.1, -0.06], [2.5, 0.08], [3.35, -0.13], [4.3, 0.05], [5.7, 0.11], [6.15, -0.08], [6.6, 0.09], [7.1, -0.11], [7.8, 0.06], [8.35, -0.14], [9.3, 0.1]])),
  eyes: at(t, [[0, 'dot'], [3.35, 'wide'], [5.6, 'dot'], [8.35, 'wide'], [9.3, 'happy']]),
  mouth: talk(t, TALK_R, at(t, [[0, 'smile'], [1.25, 'flat'], [3.35, 'o'], [5.0, 'flat'], [7.1, 'smile'], [8.35, 'o'], [9.3, 'grin']])),
  brow: at(t, [[0, 0], [3.35, 1], [5.6, 0], [8.35, 0.9], [9.3, 0.2]]),
  armL: snap(t, [[0, REST], [1.25, low], [2.5, REST], [3.35, open], [4.4, REST], [6.15, hip], [7.1, REST], [8.35, wave], [9.3, open]], 0.2, lerpArm),
  armR: snap(t, [[0, REST], [0.55, wave], [1.0, open], [1.25, REST], [2.1, chest], [2.5, low], [3.35, hand], [5.0, REST], [5.7, chest], [6.15, open], [6.6, point], [7.8, hip], [8.35, hand], [9.3, wave]], 0.2, lerpArm),
  walk: t * 15, walkAmt: t > 2.5 && t < 3.3 ? 0.7 : 0,
  blink: blink(t, [0.8, 2.8, 4.6, 6.4]), shoeL: '#2f7fd8', shoeR: '#2f7fd8' });
const poseSari = t => ({
  turn: at(t, [[0, -0.2], [1.5, -0.75], [4.0, 0], [4.7, -0.45], [7.4, 0.6], [8.6, -0.7]]),
  tilt: q(snap(t, [[0, -0.03], [0.4, 0.09], [1.0, -0.07], [1.7, -0.13], [2.15, 0.05], [2.6, -0.11], [3.1, 0.08], [4.0, 0.14], [4.7, -0.1], [5.2, 0.07], [6.3, -0.08], [7.4, 0.12], [7.9, -0.04], [8.3, 0.1], [8.9, -0.12], [9.5, 0.07]])),
  eyes: at(t, [[0, 'dot'], [4.0, 'wide'], [4.7, 'dot'], [7.4, 'wide'], [8.9, 'happy']]),
  mouth: talk(t, TALK_S, at(t, [[0, 'smile'], [1.5, 'flat'], [4.0, 'o'], [5.6, 'smile'], [8.9, 'grin']])),
  brow: at(t, [[0, 0], [1.7, 0.4], [4.0, 1], [4.7, -0.3], [7.4, 0.8], [8.9, 0.3]]),
  armL: snap(t, [[0, REST], [0.4, hip], [1.7, chest], [2.15, open], [2.6, point], [3.2, REST], [4.7, chest], [5.2, hip], [6.3, REST], [7.4, point], [8.3, open], [8.9, REST]], 0.2, lerpArm),
  armR: snap(t, [[0, REST], [1.0, low], [1.7, open], [2.6, hip], [3.2, REST], [4.0, hand], [4.7, open], [5.6, REST], [7.9, hand], [8.9, wave], [9.5, open]], 0.2, lerpArm),
  blink: blink(t, [1.2, 3.4, 6.0, 7.0]), shoeL: '#e0483c', shoeR: '#e0483c' });

// kamera: geser jelas dan terus jalan, satu arah per shot. [mulai, selesai, fov, dari, ke, lihat dari, lihat ke, fokus]
const SHOTS = [
  [0, 3.6, 53.5, [2.05, 1.85, 4.7], [1.2, 1.42, 3.0], [-0.5, 1.35, -0.7], [-0.34, 1.22, -0.5], 4.2],
  [3.6, 5.6, 28, [1.3, 1.25, 3.15], [0.7, 1.48, 2.6], [0.08, 1.02, 0.08], [0.08, 1.12, 0.08], 3.1],
  [5.6, 7.2, 30, [0.4, 1.18, 3.55], [1.15, 1.52, 2.95], [-0.62, 1.02, 0.45], [-0.62, 1.1, 0.45], 3.0],
  [7.2, 10, 53.5, [1.0, 1.3, 2.95], [1.95, 1.85, 4.6], [-0.34, 1.2, -0.5], [-0.5, 1.36, -0.7], 4.2],
];
let focusU = null;
const CUTS = [3.6, 5.6, 7.2], WHIP = 0.14;
const shotOf = t => { let i = 0; while (i < SHOTS.length - 1 && t >= SHOTS[i][1]) i++; return i; };
const pose = (t, shot = shotOf(t)) => {
  const [a, b, fov, p0, p1, l0, l1, foc] = SHOTS[shot], u = Math.min(1, Math.max(0, (t - a) / (b - a))), e = 0.55 * u + 0.45 * (1 - Math.pow(1 - u, 3));
  camera.fov = fov; camera.updateProjectionMatrix(); camera.position.set(...p0.map((v, i) => lerp(v, p1[i], e))); camera.lookAt(...l0.map((v, i) => lerp(v, l1[i], e)));
  for (const c of CUTS) { const d = t - c; if (Math.abs(d) < WHIP) camera.rotateY((d < 0 ? 1 : -1) * 0.3 * Math.pow(1 - Math.abs(d) / WHIP, 2)); }
  camera.updateMatrixWorld(); focusU.value = foc;
  const rx = slide(t, [[0, -0.67], [2.5, -0.5, 0.85], [6.9, -0.7, 0.6]]), sx = slide(t, [[0, -0.04], [3.0, 0.08, 0.5], [8.6, -0.08, 0.5]]);
  raka.set(RAKA, poseRaka(t)); sari.set(SARI, poseSari(t));
  for (const [ac, x, z, hops, spans, ph, leans] of [
    [raka, rx, slide(t, [[0, 0.5], [2.5, 0.42, 0.85]]), [3.35, 8.35, 9.3], TALK_R, 0, [[0, 0], [1.25, -0.07], [3.35, 0.09], [4.6, -0.03], [5.7, -0.08], [6.6, 0.07], [8.35, 0.08], [9.3, -0.06]]],
    [sari, sx, 0.08, [4.0, 8.9], TALK_S, 2, [[0, 0], [0.4, 0.04], [1.7, 0.08], [2.6, -0.06], [4.0, -0.09], [4.7, 0.06], [6.3, -0.03], [7.4, 0.09], [8.9, -0.07]]],
  ]) {
    const m = ac.m, tk = speaking(t, spans) ? (Math.floor(t * FPS / 4) % 2 ? 0.02 : -0.012) : 0;
    m.position.set(x, 0.01 + hop(t, hops), z); m.scale.set(1 - tk * 0.5, 1 + tk + 0.006 * Math.sin(t * 5.5 + ph), 1);
    m.rotation.order = 'YXZ'; m.rotation.set(0, Math.atan2(camera.position.x - x, camera.position.z - z), snap(t, leans, 0.32) + 0.022 * Math.sin(t * 2.9 + ph));
  }
};

// ---------- pasca: bayangan sudut (SSAO), blur jarak, grading ----------
const rt = new THREE.WebGLRenderTarget(WW, HH, { samples: 4, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(WW, HH) });
const post = new THREE.ShaderMaterial({
  uniforms: { tC: { value: rt.texture }, tD: { value: rt.depthTexture }, res: { value: new THREE.Vector2(WW, HH) }, P: { value: camera.projectionMatrix }, iP: { value: camera.projectionMatrixInverse }, focus: { value: 4.4 } },
  vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `uniform sampler2D tC,tD; uniform vec2 res; uniform mat4 P,iP; uniform float focus; varying vec2 v;
    vec3 pos(vec2 u){ vec4 p=iP*vec4(u*2.-1., texture2D(tD,u).x*2.-1., 1.); return p.xyz/p.w; }
    void main(){
      vec3 p=pos(v); vec2 px=1./res;
      vec3 a=pos(v+vec2(px.x,0.))-p, b=p-pos(v-vec2(px.x,0.)), c=pos(v+vec2(0.,px.y))-p, d=p-pos(v-vec2(0.,px.y));
      vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b, abs(c.z)<abs(d.z)?c:d));
      float ang=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.2832, occ=0.;
      const int N=56;
      for(int i=0;i<N;i++){
        float f=(float(i)+.5)/float(N), r=sqrt(1.-f), th=float(i)*2.39996+ang;
        vec3 t=normalize(cross(n, abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))), bt=cross(n,t);
        vec3 s=p+(t*cos(th)*r+bt*sin(th)*r+n*sqrt(f))*.32*mix(.15,1.,f*f+.1*f);
        vec4 q=P*vec4(s,1.); vec3 h=pos(q.xy/q.w*.5+.5);
        float dz=h.z-s.z; occ+=step(.012,dz)*smoothstep(1.,0.,abs(p.z-h.z)/.4);
      }
      float ao= -p.z>40. ? 1. : clamp(1.-occ/float(N)*1.15, .32, 1.);
      float z=-p.z, blur=clamp((z-focus)*.22,0.,3.2)*res.y/1280.;
      vec3 col=texture2D(tC,v).rgb; float w=1.;
      if(blur>.3) for(int i=1;i<32;i++){ float rr=sqrt(float(i)/32.)*blur, th=float(i)*2.39996; vec2 u=v+vec2(cos(th),sin(th))*rr*px; float k=step(focus+.6,-pos(u).z); col+=texture2D(tC,u).rgb*k; w+=k; }
      col/=w;
      col*=mix(vec3(.42,.34,.5),vec3(1.),ao);                 // sudut gelap agak ungu, bukan hitam
      col=mix(col, .78+.22*(1.-exp(-(col-.78)/.22)), step(.78,col));
      float l=dot(col,vec3(.2126,.7152,.0722)); col=mix(vec3(l),col,1.04);
      vec3 glow=vec3(0.);
      for(int i=1;i<=48;i++){ float rr=sqrt(float(i)/48.)*46.*res.y/1280., th=float(i)*2.39996+ang; glow+=max(texture2D(tC,v+vec2(cos(th),sin(th))*rr*px).rgb-.85,0.); }
      col+=glow/48.*vec3(1.,.86,.62)*.55;
      float ray=smoothstep(1.05,0.,length((v-vec2(1.05,.98))*vec2(.75,1.)));
      col+=vec3(1.,.72,.38)*ray*ray*(.10+.16*smoothstep(3.5,12.,z));
      col=max(col,0.);
      vec3 cv=pow(col,vec3(1./2.2)); cv=mix(cv, cv*cv*(3.-2.*cv), .28); col=pow(cv,vec3(2.2));
      float lm=dot(col,vec3(.2126,.7152,.0722));
      col*=mix(vec3(.93,.98,1.10), vec3(1.06,1.0,.91), smoothstep(.04,.5,lm));
      col*=1.-.3*smoothstep(.35,.92,length((v-.5)*vec2(.95,1.)));
      col*=1.+(fract(sin(dot(gl_FragCoord.xy,vec2(39.346,11.135)))*24634.63)-.5)*.045;
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,
  depthTest: false, depthWrite: false
});
const pScene = new THREE.Scene(); pScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));
const pCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
focusU = post.uniforms.focus;
const [outC, out] = cnv(WW, HH);
const draw = () => { renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.render(pScene, pCam); };
window.DUR = 10;
window.frame = t => {
  const shot = shotOf(t), n = CUTS.some(c => Math.abs(t - c) < WHIP + 0.02) ? 5 : 1;       // blur gerak hanya pas kamera nyambar
  for (let i = 0; i < n; i++) { pose(t + i / n / FPS * 0.9, shot); draw(); out.globalAlpha = 1 / (i + 1); out.drawImage(renderer.domElement, 0, 0); }
  return outC.toDataURL('image/jpeg', 0.96);
};
window.ready = true;
