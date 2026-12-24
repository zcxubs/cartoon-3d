// Tes gaya toon: warna solid + garis tepi, badan karakter anteng, kamera nahan lalu meluncur, warga di warung. (turunan gang.js) Karakter 2D, dunia 3D.
// Model tambahan: KayKit City Builder Bits (CC0, aset/kaykit/LICENSE.txt).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { drawChar, CW, CH, OY, FOOT, RAKA, SARI, RT, WARGA1, WARGA2, REST, lerpArm } from './schar3.js';

const Q = new URLSearchParams(location.search), WW = +(Q.get('w') || 1440), HH = +(Q.get('h') || 2560);
const PI = Math.PI;
let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const R = (a, b) => a + rnd() * (b - a), pick = a => a[Math.floor(rnd() * a.length)];
const lerp = (a, b, k) => a + (b - a) * k;
for (const [n, u, o] of [['AntonF', './node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2']]) try { const f = new FontFace(n, `url(${u})`, o); await f.load(); document.fonts.add(f); } catch (e) {}

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setSize(WW, HH, false); document.body.appendChild(renderer.domElement);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#d9efff', 18, 70);
const camera = new THREE.PerspectiveCamera(48, WW / HH, 0.1, 200);

const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tx = (draw, w, h, rep, data) => { const [c, g] = cnv(w, h); draw(g, w, h); const t = new THREE.CanvasTexture(c); if (!data) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
// noda halus yang dipakai semua material supaya tidak mulus seperti plastik
const speck = (g, w, h, n, r0, r1, cols) => { for (let i = 0; i < n; i++) { g.fillStyle = pick(cols); g.beginPath(); g.arc(rnd() * w, rnd() * h, R(r0, r1), 0, 7); g.fill(); } };
const blot = (g, x, y, r, rgb, a) => { const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, `rgba(${rgb},${a})`); c.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); };
const grime = tx((g, w, h) => { g.fillStyle = '#f4f2ef'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) blot(g, rnd() * w, rnd() * h, R(12, 60), pick(['110,90,70', '255,255,255', '90,95,100']), R(0.08, 0.22)); speck(g, w, h, 1400, 0.5, 1.8, ['rgba(80,60,40,0.22)', 'rgba(255,255,255,0.5)']); }, 512, 512);
const cache = {};
const ramp = new THREE.DataTexture(new Uint8Array([150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]), 3, 1); ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
const STD = o => { const { roughness, metalness, bumpMap, bumpScale, ...rest } = o; return new THREE.MeshToonMaterial({ gradientMap: ramp, ...rest }); };
const M = (color, rough = 0.78, o = {}) => cache[color + JSON.stringify(o)] ||= STD({ color, ...o });
const plaster = color => M(color);
const add = (geo, mat, x, y, z, parent = scene) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
const geos = {};
const BX = (w, h, d, mat, x, y, z, parent) => { const r = Math.min(0.022, Math.min(w, h, d) * 0.3); return add(geos[[w, h, d]] ||= new RoundedBoxGeometry(w, h, d, 3, r), mat, x, y, z, parent); };
const CY = (r, h, mat, x, y, z, parent, rt = r, seg = 28) => add(new THREE.CylinderGeometry(rt, r, h, seg), mat, x, y, z, parent);
const SP = (r, mat, x, y, z, parent) => add(new THREE.SphereGeometry(r, 24, 18), mat, x, y, z, parent);
const tube = (pts, r, mat, parent) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 48, r, 10), mat, 0, 0, 0, parent);
const lathe = (prof, mat, x, y, z, parent) => add(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(...p)), 36), mat, x, y, z, parent);
const textPlane = (w, h, lines, bg, fg, x, y, z, parent) => { const t = tx((g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(12, 12, W - 24, H - 24); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach(([s, px], i) => { g.font = `${px}px AntonF, Impact, sans-serif`; g.fillText(s, W / 2, H * (i + 1) / (lines.length + 1), W - 50); }); }, 512, Math.round(512 * h / w)); return add(new THREE.PlaneGeometry(w, h), STD({ map: t, roughness: 0.6, side: THREE.DoubleSide }), x, y, z, parent); };

// ---------- langit + awan ----------
const skyT = tx((g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2f7fe0'); gr.addColorStop(0.3, '#5fabf2'); gr.addColorStop(0.47, '#bfe3fb'); gr.addColorStop(0.52, '#e8f4fb'); gr.addColorStop(1, '#b9a58a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 150; i++) { const cx = rnd() * w, cy = h * R(0.2, 0.46), s = R(8, 24); for (let k = 0; k < 16; k++) { const x = cx + R(-2.6, 2.6) * s, y = cy + R(-0.35, 0.35) * s, r = R(0.45, 1) * s; const c = g.createRadialGradient(x, y - r * 0.3, r * 0.2, x, y, r); c.addColorStop(0, 'rgba(255,255,255,0.95)'); c.addColorStop(0.75, 'rgba(240,247,255,0.7)'); c.addColorStop(1, 'rgba(240,247,255,0)'); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
}, 4096, 2048);
add(new THREE.SphereGeometry(90, 48, 32), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false }), 0, 0, 0).castShadow = false;
{ const e = new THREE.Scene(); e.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide })));  }

// ---------- cahaya: matahari hangat, langit biru, pantulan tanah ----------
scene.add(new THREE.HemisphereLight('#dcecff', '#d9bfa0', 1.55));
const sun = new THREE.DirectionalLight('#fff3da', 1.9); sun.position.set(4.6, 7.4, 4.8); sun.target.position.set(0, 0, -3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 11, bottom: -9, near: 1, far: 30 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.018; sun.shadow.radius = 4; scene.add(sun, sun.target);
const fill = new THREE.DirectionalLight('#bcd4ff', 0.25); fill.position.set(-6, 4, 3); scene.add(fill);

// ---------- tanah: paving satu per satu, selokan ----------
add(new THREE.PlaneGeometry(160, 160), M('#b9a387', 0.95), 0, -0.06, 0).rotation.x = -PI / 2;
{ const geo = new RoundedBoxGeometry(0.235, 0.06, 0.115, 2, 0.012), cols = ['#cfc8bd', '#c4bdb2', '#d8d2c8'], d = new THREE.Object3D(), c = new THREE.Color();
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
const roof = (w, len, pitch, x, y, z, parent) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.x = pitch; parent.add(g); const nx = Math.round(w / 0.14), nz = Math.ceil(len / 0.22), im = new THREE.InstancedMesh(tileGeo, M('#ffffff', 0.55, { side: THREE.DoubleSide }), nx * nz), d = new THREE.Object3D(), c = new THREE.Color(); let n = 0; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { d.position.set(-w / 2 + 0.07 + i * 0.14, 0.025 + 0.006 * (j % 2), -j * 0.22 - 0.1); d.rotation.x = 0.05; d.updateMatrix(); im.setMatrixAt(n, d.matrix); im.setColorAt(n++, c.set(pick(['#e4532c', '#d94a26']))); } im.castShadow = im.receiveShadow = true; g.add(im); BX(w, 0.04, nz * 0.22, M('#8a4a30', 0.9), 0, -0.01, -nz * 0.11, g); BX(w + 0.04, 0.09, 0.05, M('#f5efe2', 0.6), 0, -0.02, 0.03, g); };

// ---------- satu petak kontrakan (lokal: depan menghadap +z, lebar 2.5) ----------
const walls = ['#ffd968', '#86dcc4', '#ffab8e', '#9ccaff', '#fff1cf'], doors = ['#1668d8', '#14935a', '#d8342a', '#7544c4', '#e47a10'];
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
  if (i % 2) { const t = tx((g, w, h) => { for (let k = 0; k < 10; k++) { g.fillStyle = k % 2 ? '#ffffff' : ['#e8503c', '#2f8fd8', '#2f9a6a'][i % 3]; g.fillRect(k * w / 10, 0, w / 10, h); } }, 512, 64); const a = add(new THREE.BoxGeometry(2.5, 0.035, 0.85), STD({ map: t, roughness: 0.7 }), 0, 2.38, 0.4, parent); a.rotation.x = 0.26; for (let k = 0; k < 10; k++) { const f = add(new THREE.CircleGeometry(0.125, 16, PI, PI), M(k % 2 ? '#ffffff' : ['#e8503c', '#2f8fd8', '#2f9a6a'][i % 3], 0.7, { side: THREE.DoubleSide }), -1.125 + k * 0.25, 2.26, 0.83, parent); f.castShadow = false; } }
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
{ const g = new THREE.Group(); g.position.set(-0.95, 0, -1.5); g.rotation.y = -0.95; scene.add(g);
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

// model CC0 (KayKit)
const gl = new GLTFLoader();
const model = async (name, x, y, z, ry, size) => { const o = (await gl.loadAsync(`./aset/kaykit/${name}.gltf`)).scene; const b = new THREE.Box3().setFromObject(o), s = b.getSize(new THREE.Vector3()); o.scale.setScalar(size / Math.max(s.x, s.y, s.z)); o.position.set(x, y, z); o.rotation.y = ry; o.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); scene.add(o); };
await Promise.all([model('trash_A', -1.6, 0, -2.3, 0.4, 0.55), model('box_A', 1.62, 0, -4.4, 0.3, 0.5), model('box_B', 1.55, 0, -4.95, -0.4, 0.45), model('trash_B', 1.65, 0, -5.6, 0.9, 0.55), model('bench', -1.62, 0, -7.2, PI / 2, 1.1), model('car_hatchback', 1.2, 0, -8.6, 0.12, 2.4), model('bush', -1.55, 0, -8.9, 0, 0.9)]);

// ---------- karakter 2D ----------
const PX = 1021, FPS = 30;
const actor = () => {
  const [c, cg] = cnv(CW, CH);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  const w = CW / PX, h = CH / PX, geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2 - (OY + CH - FOOT - 29) / PX, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, fog: false }));
  m.castShadow = true; m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5, side: THREE.DoubleSide });
  scene.add(m); let last = '';
  return { m, set(look, S) { const key = JSON.stringify(S); if (key === last) return; last = key; cg.setTransform(1, 0, 0, 1, 0, 0); cg.clearRect(0, 0, c.width, c.height); drawChar(cg, look, S); t.needsUpdate = true; } };
};

// ---------- warung kopi + warga ----------
const WX = -0.05, WZ = -4.2;
for (const x of [-0.75, 0.75]) for (const z of [0.02, -0.8]) CY(0.028, 2.0, M('#2a5fa8'), WX + x, 1.0, WZ + z);
BX(1.7, 0.06, 1.1, M('#14935a'), WX, 2.02, WZ - 0.38).rotation.x = 0.12;
textPlane(1.45, 0.36, [['WARKOP MANG UDIN', 58], ['KOPI & GORENGAN', 38]], '#1c6b48', '#fff4d8', WX, 1.8, WZ + 0.1);
BX(1.45, 0.07, 0.36, M('#c98a4a'), WX, 0.66, WZ); BX(1.4, 0.6, 0.05, M('#e4532c'), WX, 0.33, WZ + 0.14);
for (const x of [-0.45, -0.1, 0.5]) { CY(0.045, 0.1, M('#ffffff'), WX + x, 0.75, WZ + 0.05); CY(0.035, 0.012, M('#5a3418'), WX + x, 0.803, WZ + 0.05); }
lathe([[0, 0], [0.14, 0], [0.16, 0.05], [0, 0.05]], M('#f0c468'), WX + 0.2, 0.7, WZ); for (let i = 0; i < 9; i++) SP(0.04, M('#c8842c'), WX + 0.2 + R(-0.08, 0.08), 0.77 + R(0, 0.03), WZ + R(-0.06, 0.06));
const warga = [actor(), actor(), actor()];
// ---------- kucing ----------
const cat = new THREE.Group(); scene.add(cat);
{ const o = M('#f29a2e'), w = M('#fff2dc'), k = M('#1b100b');
  SP(0.1, o, 0, 0.18, 0, cat).scale.set(1.5, 0.85, 0.85); SP(0.085, o, 0.16, 0.27, 0, cat); SP(0.045, w, 0.22, 0.245, 0, cat);
  for (const z of [-0.045, 0.045]) { add(new THREE.ConeGeometry(0.03, 0.065, 10), o, 0.15, 0.36, z, cat); SP(0.011, k, 0.232, 0.29, z * 0.8, cat); }
  tube([[-0.13, 0.2, 0], [-0.23, 0.27, 0], [-0.22, 0.41, 0]], 0.022, o, cat); }
const legs = []; for (const x of [-0.08, 0.09]) for (const z of [-0.045, 0.045]) legs.push(CY(0.022, 0.14, M('#f29a2e'), x, 0.07, z, cat));

// ---------- gerak ----------
const back = u => 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2);
const snap = (t, keys, d = 0.16, f = lerp) => { let v = keys[0][1]; for (let i = 1; i < keys.length; i++) { const [k, x] = keys[i]; if (t < k) break; v = f(v, x, back(Math.min(1, (t - k) / d))); } return v; };
const at = (t, keys) => { let v = keys[0][1]; for (const [k, x] of keys) if (t >= k - 1e-6) v = x; return v; };
const talk = (t, spans, rest) => spans.some(([a, b]) => t >= a && t < b) ? ['o', 'flat', 'grin', 'flat'][Math.floor(t * FPS / 4) % 4] : rest;
const blink = (t, list) => list.some(b => t >= b && t < b + 0.1) ? 1 : 0;
// jalan cepat antar titik: [mulai, x, z, lama]
const walkPath = (t, start, moves) => { let p = start, on = false; for (const [k, x, z, d] of moves) { if (t < k) break; const u = Math.min(1, (t - k) / d); p = [lerp(p[0], x, u), lerp(p[1], z, u)]; on = u < 1; } return { x: p[0], z: p[1], on }; };
const low = { e: [262, 860], h: [305, 960] }, chest = { e: [235, 890], h: [90, 850] }, hand = { e: [300, 830], h: [270, 700] }, point = { e: [300, 800], h: [420, 760] }, wave = { e: [330, 760], h: [345, 560] }, hip = { e: [300, 870], h: [150, 960] };
const raka = actor(), sari = actor();

// ---------- kamera: nahan (maju tipis) lalu meluncur. [dari, sampai, fov, posisi awal, posisi akhir, lihat] ----------
const HOLD = [
  [0, 2.2, 58, [1.72, 1.7, 4.1], [1.6, 1.62, 3.82], [-0.2, 1.22, -0.7]],
  [2.75, 4.2, 32, [0.98, 1.4, 2.8], [0.9, 1.39, 2.62], [0.04, 1.08, 0.08]],
  [4.75, 6.2, 32, [0.36, 1.35, 3.25], [0.28, 1.34, 3.06], [-0.67, 1.08, 0.5]],
  [6.7, 8.0, 26, [0.86, 1.38, 2.82], [0.78, 1.37, 2.66], [0.06, 1.18, 0.08]],
  [8.55, 11, 58, [1.66, 1.68, 3.95], [1.9, 1.9, 4.55], [-0.2, 1.22, -0.7]],
];
const smooth = u => u * u * u * (u * (u * 6 - 15) + 10);
const gliding = t => HOLD.some((h, i) => i && t > HOLD[i - 1][1] && t < h[0]);
const camAt = t => {
  let i = 0; while (i < HOLD.length - 1 && t >= HOLD[i + 1][0]) i++;
  const [a, b, fov, p0, p1, look] = HOLD[i], nx = HOLD[i + 1];
  let pos = p0.map((v, k) => lerp(v, p1[k], Math.min(1, Math.max(0, (t - a) / (b - a))))), lk = look, f = fov;
  if (nx && t > b) { const e = smooth((t - b) / (nx[0] - b)); pos = p1.map((v, k) => lerp(v, nx[3][k], e)); lk = look.map((v, k) => lerp(v, nx[5][k], e)); f = lerp(fov, nx[2], e); }
  camera.fov = f; camera.updateProjectionMatrix(); camera.position.set(...pos); camera.lookAt(...lk); camera.updateMatrixWorld();
};

const face = (m, x, y, z) => { m.position.set(x, y, z); m.rotation.y = Math.atan2(camera.position.x - x, camera.position.z - z); };
const pose = t => {
  // tokoh utama: badan tegak; yang bergerak hanya muka, tangan, dan jalan
  const r = walkPath(t, [-1.45, -1.15], [[0.1, -0.67, 0.5, 1.0], [8.7, -0.55, 0.42, 0.35]]);
  const q = walkPath(t, [-0.04, 0.08], [[8.6, 0.16, 0.0, 0.45]]);
  raka.set(RAKA, {
    turn: at(t, [[0, 0.3], [1.15, 0.75], [4.75, 0.2], [6.2, 0.7], [8.7, -0.3], [9.4, 0.75]]),
    eyes: at(t, [[0, 'dot'], [1.3, 'wide'], [2.1, 'dot'], [5.4, 'wide'], [6.1, 'dot'], [8.0, 'wide'], [9.6, 'happy']]),
    mouth: talk(t, [[1.35, 2.3], [4.9, 6.1]], at(t, [[0, 'smile'], [6.1, 'flat'], [6.9, 'o'], [8.0, 'flat'], [9.6, 'grin']])),
    brow: at(t, [[0, 0], [1.3, 0.8], [2.4, 0], [5.4, 0.9], [6.1, -0.4], [8.0, 0.8], [9.6, 0.2]]),
    armL: snap(t, [[0, REST], [1.3, low], [2.3, REST], [5.4, hip], [6.2, REST], [9.6, wave]], 0.16, lerpArm),
    armR: snap(t, [[0, REST], [1.3, wave], [2.1, chest], [2.8, REST], [4.9, hand], [5.4, point], [6.2, REST], [8.0, chest], [9.0, REST]], 0.16, lerpArm),
    walk: t * 19, walkAmt: r.on ? 1 : 0, blink: blink(t, [0.7, 3.4, 7.3, 10.2]), shoeL: '#2f7fd8', shoeR: '#2f7fd8' });
  sari.set(SARI, {
    turn: at(t, [[0, -0.15], [1.1, -0.7], [2.75, -0.45], [6.7, 0], [8.6, 0.5], [9.3, -0.7]]),
    eyes: at(t, [[0, 'dot'], [3.9, 'happy'], [4.2, 'dot'], [6.7, 'wide'], [8.0, 'dot'], [9.7, 'happy']]),
    mouth: talk(t, [[2.9, 4.0], [8.1, 9.4]], at(t, [[0, 'smile'], [1.1, 'flat'], [4.0, 'smile'], [5.4, 'flat'], [6.7, 'o'], [9.7, 'grin']])),
    brow: at(t, [[0, 0], [2.9, 0.5], [4.2, 0], [6.7, 1], [8.1, -0.7], [9.7, 0.3]]),
    armL: snap(t, [[0, REST], [2.9, chest], [3.5, point], [4.2, REST], [6.7, hand], [8.1, hip], [9.4, REST]], 0.16, lerpArm),
    armR: snap(t, [[0, REST], [3.1, low], [4.2, REST], [6.7, hand], [8.1, point], [9.0, REST], [9.7, wave]], 0.16, lerpArm),
    sweat: t >= 6.75 && t < 8.0, walk: t * 19, walkAmt: q.on ? 1 : 0, blink: blink(t, [1.8, 5.0, 8.3]), shoeL: '#e0483c', shoeR: '#e0483c' });
  face(raka.m, r.x, 0.01 + (r.on ? Math.abs(Math.sin(t * 19)) * 0.025 : 0), r.z);
  face(sari.m, q.x, 0.01 + (q.on ? Math.abs(Math.sin(t * 19)) * 0.025 : 0), q.z);
  // warga nongkrong (kaki tertutup meja) + satu orang lewat di ujung gang
  warga[0].set(RT, { turn: at(t, [[0, 0.5], [3.2, 0.1], [6.9, -0.6], [9.8, 0.5]]), mouth: talk(t, [[0.4, 1.5], [3.3, 4.6]], 'smile'), armR: at(t, [[0, REST], [0.4, hand], [2.0, REST], [3.3, chest], [4.8, REST]]), armL: REST, blink: blink(t, [2.2, 7.4]) });
  warga[1].set(WARGA1, { turn: at(t, [[0, -0.5], [6.9, -0.75], [10.1, -0.4]]), mouth: talk(t, [[1.7, 2.9], [5.0, 6.0]], at(t, [[0, 'smile'], [6.9, 'o'], [8.6, 'smile']])), eyes: at(t, [[0, 'dot'], [6.9, 'wide'], [8.6, 'dot']]), armL: at(t, [[0, REST], [1.7, hand], [3.0, REST]]), armR: REST, blink: blink(t, [4.1]) });
  face(warga[0].m, WX - 0.38, -0.2, WZ - 0.25); face(warga[1].m, WX + 0.38, -0.2, WZ - 0.25);
  const px = lerp(1.5, -1.6, t / 11);
  warga[2].set(WARGA2, { turn: -0.75, walk: t * 9, walkAmt: 0.8, armL: REST, armR: REST });
  face(warga[2].m, px, 0.01 + Math.abs(Math.sin(t * 9)) * 0.02, -6.7);
  // kucing jalan, berhenti, lihat keributan
  const kx = t < 3 ? lerp(1.75, 0.95, t / 3) : t < 8.6 ? 0.95 : lerp(0.95, 0.55, Math.min(1, (t - 8.6) / 1.4));
  cat.position.set(kx, 0, -0.75); cat.rotation.y = PI;
  legs.forEach((l, i) => { l.rotation.z = (t < 3 || (t > 8.6 && t < 10)) ? Math.sin(t * 16 + (i % 3 ? PI : 0)) * 0.45 : 0; });
};

// ---------- pasca: garis tepi dari kedalaman (murah), warna sedikit ditegaskan ----------
const rt = new THREE.WebGLRenderTarget(WW, HH, { samples: 4, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(WW, HH) });
const post = new THREE.ShaderMaterial({
  uniforms: { tC: { value: rt.texture }, tD: { value: rt.depthTexture }, res: { value: new THREE.Vector2(WW, HH) } },
  vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `uniform sampler2D tC, tD; uniform vec2 res; varying vec2 v;
    float zz(vec2 u){ float d=texture2D(tD,u).x; return (0.1*200.)/(200.-d*(200.-0.1)); }
    void main(){
      vec3 col=texture2D(tC,v).rgb; vec2 px=vec2(res.y/1280.*1.6)/res;
      float z=zz(v), i0=1./z;
      float e=abs(1./zz(v+vec2(px.x,0.))+1./zz(v-vec2(px.x,0.))-2.*i0);
      e=max(e,abs(1./zz(v+vec2(0.,px.y))+1./zz(v-vec2(0.,px.y))-2.*i0));
      e=max(e,abs(1./zz(v+px)+1./zz(v-px)-2.*i0));
      e=max(e,abs(1./zz(v+px*vec2(1.,-1.))+1./zz(v-px*vec2(1.,-1.))-2.*i0));
      float line=smoothstep(.006,.014,e*z)*(1.-smoothstep(7.,16.,z));
      float l=dot(col,vec3(.299,.587,.114)); col=max(mix(vec3(l),col,1.12),0.);
      col=mix(col,vec3(.012,.006,.004),line*.92);
      gl_FragColor=vec4(pow(col,vec3(1./2.2)),1.);
    }`,
});
const pScene = new THREE.Scene(), pCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); pScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));
const [outC, out] = cnv(WW, HH);
const draw = () => { renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.render(pScene, pCam); };
window.DUR = 11;
window.frame = t => {
  const n = gliding(t) || gliding(t + 0.02) ? 6 : 1;          // blur gerak hanya saat kamera meluncur
  for (let i = 0; i < n; i++) { const u = t + i / n / FPS; camAt(u); pose(t); draw(); out.globalAlpha = 1 / (i + 1); out.drawImage(renderer.domElement, 0, 0); }
  return outC.toDataURL('image/jpeg', 0.95);
};
window.ready = true;
