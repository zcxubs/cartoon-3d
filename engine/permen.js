// Video "Kembalian Permen". Timeline: film/permen-lines.json. Gaya toon (helper dari tes-toon.js). Lokasi: warung (x=0), kamar Raka (x=30).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { drawChar, CW, CH, OY, FOOT, RAKA, SARI, RT, WARGA1, WARGA2, REST, lerpArm } from './schar4.js';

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
const TL = await (await fetch('./film/permen-lines.json')).json(), LN = TL.lines, DUR = TL.duration;
const T = i => LN[i].t0, TE = i => LN[i].t1;
for (const [n, u, o] of [['InterB', './node_modules/@fontsource/inter/files/inter-latin-900-normal.woff2', { weight: '900' }]]) try { const f = new FontFace(n, `url(${u})`, o); await f.load(); document.fonts.add(f); } catch (e) {}
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = u => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); };
const back = u => 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2);
const group = (x = 0, y = 0, z = 0, parent = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

// ---------- tanah: halaman paving + jalan ----------
add(new THREE.PlaneGeometry(160, 160), M('#b9a387'), 0, -0.07, 0).rotation.x = -PI / 2;
{ const geo = new RoundedBoxGeometry(0.33, 0.06, 0.16, 2, 0.012), cols = ['#d6cfc3', '#cbc3b6', '#ded8ce'], d = new THREE.Object3D(), c = new THREE.Color();
  const im = new THREE.InstancedMesh(geo, M('#ffffff'), 26 * 52); let n = 0;
  for (let j = 0; j < 52; j++) for (let i = 0; i < 26; i++) { d.position.set(-4.6 + i * 0.34 + (j % 2) * 0.17, -0.03, 3.6 - j * 0.168); d.updateMatrix(); im.setMatrixAt(n, d.matrix); im.setColorAt(n++, c.set(pick(cols))); }
  im.receiveShadow = true; scene.add(im); }
BX(40, 0.02, 1.7, M('#7d818a'), 0, -0.02, -6.2); for (let x = -12; x < 12; x += 1.3) BX(0.6, 0.01, 0.07, M('#f4f2ea'), x, -0.004, -6.2);

// ---------- rumah & pohon latar ----------
for (let i = 0; i < 7; i++) { const g = group(-9 + i * 2.6, 0, -8.4); unit(i + 1, g); }
for (let i = 0; i < 4; i++) { const g = group(-4.9, 0, 0.6 - i * 2.6); g.rotation.y = PI / 2; if (i > 0) unit(i + 2, g); }
for (const [x, z, s] of [[-3.4, -5, 1.2], [3.6, -4.6, 1.3], [-7, -10.5, 2], [6, -11, 2.2], [0.5, -11.5, 1.8], [4.2, -0.8, 1.1]]) tree(x, z, s);
for (const [x, z, s] of [[2.0, 0.5, 1.2], [-3.3, 0.9, 1.4], [2.25, -0.3, 0.9]]) pot(x, 0, z, s, scene);

// ---------- WARUNG BU SARI ----------
const goodsCol = ['#e8362c', '#ffc41f', '#1f8fe0', '#2fae62', '#ff7a2c', '#8a5ac8', '#ffffff', '#ff5f8a'];
BX(2.1, 2.5, 0.16, M('#2f9a86'), 0.72, 1.25, -1.2);
BX(0.14, 2.5, 1.1, M('#27806f'), 1.76, 1.25, -0.7);
for (const y of [0.62, 1.04, 1.46]) { BX(1.95, 0.04, 0.24, M('#c98a4a'), 0.72, y, -1.02);
  for (let x = -0.18; x < 1.62; x += 0.13) { const k = rnd(), c = pick(goodsCol);
    if (k < 0.4) { BX(0.1, R(0.16, 0.27), 0.1, M(c), x, y + 0.13, -1.0); }
    else if (k < 0.7) { CY(0.045, 0.2, M(c), x, y + 0.12, -0.99, scene, 0.045, 12); CY(0.022, 0.05, M('#ffffff'), x, y + 0.245, -0.99, scene, 0.022, 10); }
    else { CY(0.055, 0.14, M('#dff2ff', 0.5, { transparent: true, opacity: 0.6 }), x, y + 0.09, -0.99, scene, 0.055, 14); CY(0.06, 0.03, M(c), x, y + 0.175, -0.99, scene, 0.06, 14); } } }
for (const x of [-0.3, 1.74]) CY(0.035, 2.3, M('#2a5fa8'), x, 1.15, 0.08);
BX(2.2, 0.06, 1.55, M('#d8442f'), 0.72, 2.36, -0.45).rotation.x = 0.1;
for (let k = 0; k < 11; k++) { const f = add(new THREE.CircleGeometry(0.1, 14, PI, PI), M(k % 2 ? '#ffffff' : '#d8442f', 0.7, { side: THREE.DoubleSide }), -0.29 + k * 0.201, 2.27, 0.34); f.castShadow = false; }
textPlane(1.85, 0.44, [['WARUNG BU SARI', 70], ['SEMBAKO  •  PULSA  •  GAS', 34]], '#ffd23f', '#a81d14', 0.72, 2.0, 0.12);
// rentengan sachet
for (const [x, c] of [[-0.19, '#e8362c'], [-0.06, '#1f8fe0'], [1.5, '#2fae62'], [1.63, '#ffc41f']]) for (let i = 0; i < 6; i++) { const s = BX(0.1, 0.12, 0.015, M(i % 2 ? c : '#f4f1e8'), x, 1.7 - i * 0.13, 0.06); s.castShadow = false; }
// etalase / meja kasir
BX(1.62, 0.6, 0.34, M('#e8a24a'), 0.86, 0.3, 0.1); BX(1.7, 0.05, 0.46, M('#f6e3c0'), 0.86, 0.63, 0.1);
for (const x of [0.3, 0.86, 1.42]) { BX(0.46, 0.36, 0.02, M('#bfe6ff'), x, 0.33, 0.275); for (let i = 0; i < 4; i++) BX(0.08, 0.1, 0.02, M(pick(goodsCol)), x - 0.15 + i * 0.1, 0.24, 0.29); }
// tabung gas melon + galon
for (const x of [1.95, 2.2]) { const gm = M('#57c43a'); lathe([[0, 0], [0.1, 0], [0.13, 0.06], [0.13, 0.25], [0.08, 0.31], [0, 0.32]], gm, x, 0, -0.55); add(new THREE.TorusGeometry(0.065, 0.012, 8, 24), gm, x, 0.35, -0.55).rotation.x = PI / 2; }

// ---------- permen + toples ----------
const candyCols = ['#ff3b52', '#ffc41f', '#27b95f', '#2f9bff', '#ff7ac0', '#ff8a1c'];
const cBody = new THREE.SphereGeometry(0.026, 12, 10), cEnd = new THREE.ConeGeometry(0.017, 0.028, 8);
const candy = (col, parent) => { const g = group(0, 0, 0, parent), m = M(col); const b = add(cBody, m, 0, 0, 0, g); b.scale.set(1.25, 0.95, 0.95); for (const s of [-1, 1]) add(cEnd, m, s * 0.042, 0, 0, g).rotation.z = s * PI / 2; return g; };
const candies3 = () => { const g = group(); [[-0.05, 0, 0.3], [0.05, 0.005, -0.35], [0, 0.045, 0.1]].forEach(([x, y, r], i) => { const c = candy(candyCols[i], g); c.position.set(x, y, i * 0.012); c.rotation.z = r; }); return g; };
const jar = (parent = scene) => { const g = group(0, 0, 0, parent), rim = M('#2a2f3a');
  const inside = []; for (let i = 0; i < 110; i++) { const layer = Math.floor(i / 11), a = i * 2.4, r = Math.sqrt((i % 11 + 0.5) / 11) * 0.105; const c = candy(candyCols[i % 6], g); c.position.set(Math.cos(a) * r, 0.035 + layer * 0.029 + R(0, 0.01), Math.sin(a) * r); c.rotation.set(R(-0.5, 0.5), R(0, 7), R(-0.5, 0.5)); c.scale.setScalar(0.9); c.traverse(m => m.castShadow = false); inside.push(c); }
  const glass = M('#e6f6ff', 0.3, { transparent: true, opacity: 0.2, depthWrite: false });
  add(new THREE.CylinderGeometry(0.15, 0.15, 0.34, 28, 1, true), glass, 0, 0.175, 0, g).castShadow = false;
  for (const y of [0.008, 0.345]) add(new THREE.TorusGeometry(0.15, 0.008, 8, 36), rim, 0, y, 0, g).rotation.x = PI / 2;
  const lid = CY(0.16, 0.05, M('#e0342c'), 0, 0.375, 0, g);
  return { g, lid, fill: k => inside.forEach((c, i) => c.visible = i < Math.round(k * 110)) };
};
const stock = jar(); stock.g.position.set(1.4, 0.655, 0.12); stock.g.scale.setScalar(0.8); stock.fill(0.7);
const myJar = jar();
// belanjaan di meja: beras, telur, kopi
const beras = group(); { BX(0.2, 0.26, 0.13, M('#f6f1e4'), 0, 0.13, 0, beras); BX(0.205, 0.08, 0.135, M('#2f7fd8'), 0, 0.13, 0, beras); CY(0.03, 0.05, M('#f6f1e4'), 0, 0.285, 0, beras, 0.05); }
const telur = group(); { BX(0.27, 0.04, 0.18, M('#c9a86a'), 0, 0.02, 0, telur); for (let i = 0; i < 4; i++) SP(0.04, M('#f4c79a'), -0.06 + (i % 2) * 0.12, 0.075, -0.04 + Math.floor(i / 2) * 0.08, telur).scale.set(0.9, 1.2, 0.9); }
const kopi = group(); for (let i = 0; i < 2; i++) { BX(0.085, 0.13, 0.025, M('#6a3418'), i * 0.1, 0.065, 0, kopi); BX(0.087, 0.035, 0.027, M('#ffc41f'), i * 0.1, 0.075, 0, kopi); }
const spread = group(); const spreadC = []; for (let i = 0; i < 48; i++) { const c = candy(candyCols[i % 6], spread); c.position.set(0.14 + (i % 12) * 0.072 + R(-0.015, 0.015), 0.68, 0.2 + Math.floor(i / 12) * 0.045); c.rotation.y = R(0, 7); c.scale.setScalar(0.85); spreadC.push(c); }
// barang di tangan
const soap = group(); BX(0.11, 0.07, 0.05, M('#ff7ac0'), 0, 0, 0, soap); BX(0.06, 0.072, 0.052, M('#ffffff'), 0, 0, 0, soap);
const give = candies3(), take = candies3(), ibuC = candies3(), ibuC2 = candies3(); ibuC.scale.setScalar(1.3); ibuC2.scale.setScalar(1.3); give.scale.setScalar(1.35); take.scale.setScalar(1.35);
const bag = group(); { const m = M('#2b2f36'); SP(0.11, m, 0, -0.12, 0, bag).scale.set(1, 1.15, 0.8); add(new THREE.TorusGeometry(0.04, 0.01, 6, 16), m, 0, 0.005, 0, bag); }

// ---------- warkop kecil: warga nongkrong ----------
{ const WX = -2.45, WZ = -3.6;
  for (const x of [-0.75, 0.75]) for (const z of [0.02, -0.8]) CY(0.028, 1.9, M('#2a5fa8'), WX + x, 0.95, WZ + z);
  BX(1.7, 0.06, 1.1, M('#14935a'), WX, 1.92, WZ - 0.38).rotation.x = 0.12;
  textPlane(1.45, 0.34, [['WARKOP MANG UDIN', 56], ['KOPI & GORENGAN', 36]], '#1c6b48', '#fff4d8', WX, 1.77, WZ + 0.1);
  BX(1.45, 0.07, 0.36, M('#c98a4a'), WX, 0.66, WZ); BX(1.4, 0.6, 0.05, M('#e4532c'), WX, 0.33, WZ + 0.14);
  for (const x of [-0.45, 0.05, 0.5]) { CY(0.045, 0.1, M('#ffffff'), WX + x, 0.75, WZ + 0.05); CY(0.035, 0.012, M('#5a3418'), WX + x, 0.803, WZ + 0.05); } }
// motor parkir
{ const g = group(-2.5, 0, -1.3); g.rotation.y = 1.25; const red = M('#2456c8'), blk = M('#1d1f22'), chr = M('#cfd6dc');
  for (const z of [-0.45, 0.45]) { add(new THREE.TorusGeometry(0.19, 0.06, 14, 32), blk, 0, 0.25, z, g).rotation.y = PI / 2; add(new THREE.TorusGeometry(0.11, 0.018, 8, 28), chr, 0, 0.25, z, g).rotation.y = PI / 2; }
  SP(0.2, red, 0, 0.45, -0.22, g).scale.set(0.75, 0.85, 1.8); BX(0.2, 0.08, 0.55, blk, 0, 0.64, -0.2, g); tube([[0, 0.3, 0.15], [0, 0.6, 0.35], [0, 0.88, 0.37]], 0.085, red, g); tube([[0, 0.25, 0.45], [0, 0.85, 0.36]], 0.03, chr, g); tube([[-0.25, 0.96, 0.3], [0, 0.9, 0.36], [0.25, 0.96, 0.3]], 0.02, blk, g); SP(0.055, M('#fff8d8'), 0, 0.85, 0.46, g); }
// kucing
const cat = new THREE.Group(); scene.add(cat);
const legs = [];
{ const o = M('#f29a2e'), w = M('#fff2dc'), k = M('#1b100b');
  SP(0.1, o, 0, 0.18, 0, cat).scale.set(1.5, 0.85, 0.85); SP(0.085, o, 0.16, 0.27, 0, cat); SP(0.045, w, 0.22, 0.245, 0, cat);
  for (const z of [-0.045, 0.045]) { add(new THREE.ConeGeometry(0.03, 0.065, 10), o, 0.15, 0.36, z, cat); SP(0.011, k, 0.232, 0.29, z * 0.8, cat); }
  tube([[-0.13, 0.2, 0], [-0.23, 0.27, 0], [-0.22, 0.41, 0]], 0.022, o, cat);
  for (const x of [-0.08, 0.09]) for (const z of [-0.045, 0.045]) legs.push(CY(0.022, 0.14, o, x, 0.07, z, cat)); }

// ---------- kamar Raka ----------
const HX = 30;
BX(5, 0.1, 4, M('#c98a5a'), HX, -0.05, 0); for (let x = -2.4; x < 2.5; x += 0.3) BX(0.012, 0.005, 4, M('#a86a42'), HX + x, 0.003, 0);
BX(5, 3, 0.2, M('#ffe1a8'), HX, 1.5, -1.3); BX(5.02, 0.5, 0.03, M('#e8905a'), HX, 0.25, -1.19);
BX(0.72, 0.8, 0.04, M('#fbf7ec'), HX + 0.7, 1.55, -1.18); BX(0.62, 0.7, 0.05, M('#8fd4ff'), HX + 0.7, 1.55, -1.17); BX(0.03, 0.7, 0.06, M('#fbf7ec'), HX + 0.7, 1.55, -1.16); BX(0.62, 0.03, 0.06, M('#fbf7ec'), HX + 0.7, 1.55, -1.16);
for (const s of [-1, 1]) BX(0.2, 0.86, 0.06, M('#2f9a86'), HX + 0.7 + s * 0.4, 1.55, -1.12);
BX(0.9, 0.05, 0.22, M('#a86a3a'), HX - 0.85, 1.75, -1.09); for (let i = 0; i < 6; i++) BX(0.08, R(0.2, 0.3), 0.14, M(pick(goodsCol)), HX - 1.2 + i * 0.1, 1.9, -1.09);
BX(1.2, 0.06, 0.55, M('#a8663a'), HX, 0.68, 0.15); for (const x of [-0.52, 0.52]) for (const z of [-0.05, 0.36]) BX(0.07, 0.66, 0.07, M('#8a4f2a'), HX + x, 0.33, z);
pot(HX + 1.25, 0, -0.7, 1.4, scene);
const [calC, calG] = cnv(256, 280); const calT = new THREE.CanvasTexture(calC); calT.colorSpace = THREE.SRGBColorSpace;
add(new THREE.PlaneGeometry(0.46, 0.5), new THREE.MeshBasicMaterial({ map: calT }), HX - 0.08, 1.88, -1.17).castShadow = false;
let calLast = -1; const calendar = day => { if (day === calLast) return; calLast = day; calG.fillStyle = '#fff'; calG.fillRect(0, 0, 256, 280); calG.fillStyle = '#e0342c'; calG.fillRect(0, 0, 256, 70); calG.fillStyle = '#fff'; calG.textAlign = 'center'; calG.font = '900 40px InterB, sans-serif'; calG.fillText('HARI KE', 128, 50); calG.fillStyle = '#1b100b'; calG.font = '900 140px InterB, sans-serif'; calG.fillText(String(day), 128, 220); calT.needsUpdate = true; };
const falling = candy('#ff3b52', scene); falling.scale.setScalar(1.3);

// ---------- karakter 2D ----------
const PX = 1021, FPS = 30;
const actor = look => {
  const [c, cg] = cnv(CW, CH);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  const w = CW / PX, h = CH / PX, geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2 - (OY + CH - FOOT - 29) / PX, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, fog: false }));
  m.castShadow = true; m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5, side: THREE.DoubleSide });
  scene.add(m); let last = '';
  const a = { m, look, S: {}, set(S) { a.S = S; const key = JSON.stringify(S); if (key === last) return; last = key; cg.setTransform(1, 0, 0, 1, 0, 0); cg.clearRect(0, 0, c.width, c.height); drawChar(cg, look, S); t.needsUpdate = true; },
    hand(side, z = 0.06) { const H = ((side < 0 ? a.S.armL : a.S.armR) || REST).h; m.updateMatrixWorld(); return m.localToWorld(new THREE.Vector3((540 + side * H[0] - OX0 - CW / 2) / PX, (1778 - H[1]) / PX, z)); } };
  return a;
};
const OX0 = 90;
const IBU = { skin: '#d9a070', shirt: '#2f7fc8', neck: '#1f5a90', pants: '#3f4a68', hijab: '#d8506a', flowers: '#ffe0a0' };
const R_ = actor(RAKA), S_ = actor(SARI), W1 = actor(WARGA1), W2 = actor(IBU), N1 = actor(RT), N2 = actor(WARGA2), N3 = actor({ ...WARGA2, shirt: '#8a5ac8', neck: '#5a3a88', skin: '#e0ac7e' });
const ALL = { R: R_, S: S_, W1, W2 };

const A = (e, h) => ({ e, h });
const low = A([262, 860], [305, 960]), chest = A([235, 890], [90, 850]), ulur = A([270, 895], [300, 815]), show = A([300, 835], [285, 690]), point = A([300, 800], [420, 760]), up = A([330, 700], [340, 540]), hip = A([300, 870], [150, 960]), chin = A([270, 850], [70, 745]), cheek = A([330, 800], [200, 640]), hold = A([240, 890], [75, 880]), count = A([250, 900], [150, 930]);

// jadwal per tokoh: [waktu, {…}] ; nilai berlaku sampai diganti. Tangan berpindah cepat (0.1 dtk).
const sched = list => t => { const o = { turn: 0, eyes: 'dot', mouth: 'flat', armL: REST, armR: REST }; const prev = { ...o }; let since = { armL: -9, armR: -9 };
  for (const [k, v] of list) { if (t < k - 1e-6) break; for (const a of ['armL', 'armR']) if (v[a] && v[a] !== o[a]) { prev[a] = o[a]; since[a] = k; } Object.assign(o, v); }
  for (const a of ['armL', 'armR']) { const u = (t - since[a]) / 0.12; if (u < 1) o[a] = lerpArm(prev[a], o[a], back(Math.max(0, u))); } return o; };

const raka = sched([
  [0, { turn: 0.55, armR: ulur, eyes: 'melek', mouth: 'o' }], [TE(0), { mouth: 'flat', eyes: 'dot' }],
  [T(1) + 1.0, { eyes: 'dot', turn: 0.3 }], [T(2), { turn: 0, armR: show, eyes: 'males' }],
  [T(3), { turn: 0.4, armR: ulur, eyes: 'dot' }], [T(3) + 1.6, { eyes: 'males' }],
  [T(4), { turn: 0, eyes: 'merem', armR: REST }], [T(4) + 1.4, { armR: ulur, mouth: 'flat' }], [T(4) + 2.4, { eyes: 'dot', turn: -0.1 }],
  [T(5), { turn: -0.1, armL: show, armR: ulur, eyes: 'dot' }], [T(5) + 1.7, { eyes: 'jepit', mouth: 'wavy', armL: cheek, sweat: true }],
  [T(6), { turn: 0.6, armL: REST, armR: show, eyes: 'sinis', mouth: 'cemberut', sweat: false }], [T(7), { armR: ulur }], [TE(7), { mouth: 'cemberut' }],
  [T(10), { eyes: 'males', mouth: 'flat', armR: REST, turn: 0.6 }], [T(10) + 1.0, { eyes: 'dot', mouth: 'smirk', turn: 0.15 }],
  // kamar
  [T(11), { turn: 0, armR: show, eyes: 'dot', mouth: 'smirk' }], [T(12), { armR: ulur, turn: 0.2 }], [T(12) + 2.4, { armR: REST, eyes: 'merem', armL: chin }], [T(12) + 4.0, { eyes: 'sinis', mouth: 'smirk', armL: REST, armR: show, turn: 0 }],
  // rame-rame
  [T(13), { turn: 0.55, armL: hold, armR: hold, eyes: 'dot', mouth: 'smirk' }], [T(14), { armL: REST, armR: point, mouth: 'flat' }], [T(14) + 1.4, { armR: up }],
  [T(15), { armR: REST }], [T(16), { eyes: 'happy', mouth: 'open' }], [T(17), { eyes: 'dot', mouth: 'smirk', armR: ulur, armL: low }], [T(18), { armR: point, mouth: 'smirk' }], [T(19), { armL: REST, armR: hip, eyes: 'dot' }],
  [T(21), { eyes: 'melek', armR: show }], [T(23), { eyes: 'males', armR: ulur }], [T(25), { eyes: 'sinis', armR: point }],
  [T(26), { turn: -0.6, eyes: 'melek', mouth: 'o', armR: REST }], [T(27), { mouth: 'flat' }], [T(30), { eyes: 'dot', mouth: 'smirk', armL: hip, armR: hip }],
  [T(31), { turn: 0.6, armL: REST, armR: REST }], [T(32), { eyes: 'males' }], [T(33), { eyes: 'happy', mouth: 'smile', armR: up }],
  [T(34), { turn: -0.4, eyes: 'happy', mouth: 'smile', armL: low, armR: REST }], [T(34) + 1.3, { turn: 0.55, eyes: 'melek', mouth: 'flat' }],
  [T(36), { eyes: 'dot', armR: ulur }], [T(37), { eyes: 'dot', mouth: 'flat' }], [T(37) + 1.3, { turn: 0.1, eyes: 'males' }], [TE(37), { turn: 0, eyes: 'datar' }],
]);
const sari = sched([
  [0, { turn: -0.5, mouth: 'smile', armL: REST }], [T(1), { mouth: 'open', armL: low }], [T(1) + 0.35, { mouth: 'smile', armL: ulur, eyes: 'happy' }], [T(2), { eyes: 'happy', turn: -0.3, armL: REST, armR: show }],
  [T(3), { armL: ulur, armR: REST }], [T(3) + 1.0, { armL: low }], [T(3) + 1.6, { armL: ulur }], [T(4), { eyes: 'dot', armL: REST }], [T(4) + 1.4, { armL: ulur, eyes: 'happy' }], [T(5), { armL: REST, eyes: 'dot', turn: -0.4 }],
  [T(7), { eyes: 'dot', turn: -0.55 }], [T(8), { eyes: 'merem', mouth: 'smile', armR: low }], [T(9), { eyes: 'happy', armL: show, armR: REST }], [T(10), { eyes: 'dot', armL: REST }],
  [T(13), { turn: -0.4, eyes: 'dot', mouth: 'smile', armL: REST, armR: REST }], [T(15), { eyes: 'happy', armL: show }], [T(17), { eyes: 'dot', armL: REST }], [T(19), { eyes: 'wide', mouth: 'o', armL: chest, armR: chest }],
  [T(20), { armR: point, armL: REST, eyes: 'melek' }], [T(22), { eyes: 'wide', armL: up, armR: up }], [T(24), { eyes: 'sinis', armL: hip, armR: point, marah: true }], [T(25), { armR: hip, eyes: 'melek', mouth: 'o' }],
  [T(26), { marah: false, turn: -0.7, eyes: 'melek', mouth: 'flat', armL: REST, armR: REST }], [T(28), { eyes: 'wide', mouth: 'o', sweat: true }], [T(30), { eyes: 'dot', mouth: 'wavy' }],
  [T(31), { turn: -0.2, eyes: 'males', mouth: 'cemberut', sweat: true, armL: count }], [T(31) + 1.0, { armL: REST, armR: count }], [T(31) + 1.7, { armR: REST, armL: count }], [T(31) + 2.4, { armL: REST, armR: count }], [T(31) + 3.0, { armR: REST, armL: count }],
  [T(32), { eyes: 'jepit', mouth: 'cemberut', armL: cheek, armR: REST }], [T(33), { eyes: 'merem', mouth: 'flat', sweat: false, armL: REST, turn: -0.5 }], [T(34), { eyes: 'dot', mouth: 'cemberut' }], [T(34) + 1.4, { eyes: 'melek', mouth: 'o', armR: up }],
  [T(35), { armR: REST, armL: show, eyes: 'dot' }], [T(36), { armL: REST, mouth: 'flat' }], [T(37), { eyes: 'happy', mouth: 'smile' }], [T(37) + 0.5, { armL: low }], [T(37) + 0.8, { armL: ulur }],
]);
const ibu1 = sched([[T(13), { turn: 0.5 }], [T(26), { eyes: 'melek', mouth: 'o', turn: 0.7 }], [T(27), { mouth: 'flat', turn: 0.2 }], [T(28), { armR: up, eyes: 'sinis' }], [T(29), { armR: show, eyes: 'males' }], [T(30), { eyes: 'dot', mouth: 'smirk', turn: 0.6 }], [T(33), { eyes: 'happy', mouth: 'open', armR: up }]]);
const ibu2 = sched([[T(13), { turn: 0.6 }], [T(26) + 0.25, { eyes: 'melek', mouth: 'o' }], [T(27), { mouth: 'flat' }], [T(29) + 0.4, { armR: show, eyes: 'sinis', mouth: 'cemberut' }], [T(33), { eyes: 'happy', mouth: 'smile' }]]);

const SPK = { R: 'R', S: 'S', W: 'W1' };
const lineAt = t => LN.find(l => t >= l.t0 && t < l.t1);
// jalan cepat: [mulai, lama, dariX, dariZ, keX, keZ]
const walk = (t, k, d, x0, z0, x1, z1) => { const u = clamp((t - k) / d); return { x: lerp(x0, x1, u), z: lerp(z0, z1, u), on: u > 0 && u < 1 }; };
const home = t => t >= T(11) && t < T(13);
const place = (a, S, p, t, seed) => {
  a.m.visible = true;
  S.blink = ((t + seed) % 2.9) < 0.1 ? 1 : 0;
  if (p.on) { S.walk = t * 24; S.walkAmt = 1; }
  a.set(S);
  a.m.position.set(p.x, 0.008 + (p.on ? Math.abs(Math.sin(t * 24)) * 0.03 : 0), p.z);
  a.m.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z);
  a.m.updateMatrixWorld();
};
const at = (o, v) => { o.position.copy(v); o.visible = true; };
const TOPLES = new THREE.Vector3(0.2, 0.655, 0.16);

function pose(t) {
  const l = lineAt(t), inHome = home(t);
  const S = { R: raka(t), S: sari(t), W1: ibu1(t), W2: ibu2(t) };
  if (l && SPK[l.who]) S[SPK[l.who]].mouth = Math.floor((t - l.t0) * 11) % 2 ? 'flat' : 'open';
  for (const a of Object.values(ALL)) a.m.visible = false;
  for (const o of [give, take, soap, bag, ibuC, ibuC2, falling, beras, telur, kopi, spread]) o.visible = false;
  myJar.g.visible = false;
  let rp;
  if (inHome) rp = { x: HX - 0.12, z: -0.32, on: false };
  else if (t < T(13)) rp = walk(t, 0.02, 0.4, -1.5, 0.5, -0.52, 0.36);
  else if (t < T(34)) rp = walk(t, T(13), 0.7, -1.7, 1.1, -0.52, 0.36);
  else rp = t < T(34) + 1.3 ? walk(t, T(34) + 0.1, 0.6, -0.52, 0.36, -1.1, 0.5) : walk(t, T(34) + 1.3, 0.35, -1.1, 0.5, -0.52, 0.36);
  place(R_, S.R, rp, t, 0.7);
  if (!inHome) place(S_, S.S, { x: 0.55, z: -0.27, on: false }, t, 1.9);
  if (t >= T(13) && t < T(34)) {
    place(W1, S.W1, walk(t, T(13) + 0.2, 0.7, -3.0, 0.0, -1.22, 0.02), t, 0.2);
    place(W2, S.W2, walk(t, T(13) + 0.45, 0.8, -3.4, 0.4, -1.9, 0.3), t, 1.3);
  }
  // barang di tangan
  const hr = side => R_.hand(side), hs = side => S_.hand(side, 0.1);
  const palm = (o, v) => at(o, v.add(new THREE.Vector3(0, 0.055, 0.02)));
  if (t >= T(1) + 0.35 && t < T(2)) { if (t < T(1) + 1.0) palm(give, hs(-1)); else palm(take, hr(1)); }
  if (t >= T(2) && t < T(3)) palm(take, hr(1));
  if (t >= T(3) + 0.4 && t < T(4)) palm(take, hr(1));
  if (t >= T(4) + 1.4 && t < T(6)) palm(take, hr(1));
  if (t >= T(5) && t < T(5) + 1.7) palm(soap, hr(-1));
  if (t >= T(6) && t < T(10)) palm(take, hr(1));
  if (inHome) {
    const k = clamp((t - T(11)) / (T(12) + 4.0 - T(11)));
    at(myJar.g, new THREE.Vector3(HX + 0.3, 0.71, 0.2)); myJar.g.scale.setScalar(1.15); myJar.fill(0.04 + 0.96 * k); myJar.lid.visible = k >= 1;
    calendar(Math.max(1, Math.round(k * 30)));
    if (k < 1) { const u = (t * 3.2) % 1; at(falling, new THREE.Vector3(HX + 0.3 + Math.sin(Math.floor(t * 3.2)) * 0.05, lerp(1.45, 0.95, u * u), 0.2)); falling.rotation.z = t * 6; }
    if (t < T(12)) palm(take, hr(1));
  } else if (t >= T(13)) {
    myJar.g.scale.setScalar(t < T(14) ? 0.85 : 1); myJar.fill(t < T(31) ? 1 : 1 - 0.8 * clamp((t - T(31)) / (T(32) - T(31))));
    myJar.lid.visible = t < T(31);
    if (t < T(14)) { const a = hr(-1), b = hr(1); at(myJar.g, a.add(b).multiplyScalar(0.5).add(new THREE.Vector3(0, -0.22, 0.1))); }
    else if (t < T(17) + 0.3) at(myJar.g, new THREE.Vector3(-0.52, 0, 0.72));
    else if (t < T(34)) at(myJar.g, TOPLES);
    if (t >= T(14) + 0.4 && t < T(34)) at(beras, new THREE.Vector3(0.92, 0.655, 0.2));
    if (t >= T(14) + 0.9 && t < T(34)) at(telur, new THREE.Vector3(1.17, 0.655, 0.22));
    if (t >= T(14) + 1.5 && t < T(34)) at(kopi, new THREE.Vector3(0.7, 0.655, 0.24));
    if (t >= T(28) + 0.3 && t < T(31)) palm(ibuC, W1.hand(1));
    if (t >= T(29) + 0.4 && t < T(31)) palm(ibuC2, W2.hand(1));
    if (t >= T(31) && t < T(34)) { spread.visible = true; const n = Math.floor(48 * clamp((t - T(31)) / (T(32) - T(31)))); spreadC.forEach((c, i) => c.visible = i < n); }
    if (t >= T(34)) { const b = hr(-1); at(bag, b); }
    if (t >= T(35) && t < T(36) + 0.3) palm(give, hs(-1));
    if (t >= T(37) + 0.8 && t < T(37) + 1.3) palm(give, hs(-1));
    if (t >= T(37) + 1.3) palm(take, hr(1));
  }
  // warga nongkrong, orang lewat, kucing
  const WX = -2.45, WZ = -3.6, f = Math.floor(t / 1.7);
  place(N1, { turn: [0.5, 0.1, -0.5, 0.4][f % 4], eyes: 'dot', mouth: (t % 4.4) < 1.6 && Math.floor(t * 9) % 2 ? 'open' : 'smile', armL: REST, armR: [REST, ulur, chest, REST][f % 4] }, { x: WX - 0.38, z: WZ - 0.25 }, t, 0.4);
  place(N2, { turn: [-0.5, -0.7, -0.2, -0.6][f % 4], eyes: t >= T(19) && t < T(26) ? 'melek' : 'dot', mouth: (t % 4.4) > 2.2 && Math.floor(t * 9) % 2 ? 'open' : 'smile', armL: [ulur, REST, REST, chin][f % 4], armR: REST }, { x: WX + 0.38, z: WZ - 0.25 }, t, 2.1);
  N1.m.position.y = N2.m.position.y = -0.2;
  const cyc = (t * 0.55) % 12;
  place(N3, { turn: cyc < 6 ? 0.75 : -0.75, eyes: 'dot', mouth: 'flat' }, { x: cyc < 6 ? -5 + cyc * 1.6 : -5 + (12 - cyc) * 1.6, z: -5.2, on: true }, t, 1);
  const kx = walk(t, 0.5, 2.5, 2.6, 0.62, 1.4, 0.62), kon = kx.on;
  cat.position.set(kx.x, 0, kx.z); cat.rotation.y = PI;
  legs.forEach((g, i) => g.rotation.z = kon ? Math.sin(t * 16 + (i % 3 ? PI : 0)) * 0.45 : 0);
}

// ---------- kamera: nahan (maju tipis), pindah = meluncur cepat 0.32 dtk ----------
const CAM = {
  buka: [52, [0.45, 1.65, 4.4], [-0.05, 1.12, 0]], dua: [44, [0.3, 1.5, 4.1], [0.02, 1.02, 0.05]],
  raka: [33, [-0.05, 1.3, 3.2], [-0.43, 1.11, 0.36]], rakaT: [38, [-0.35, 1.3, 3.3], [-0.48, 0.98, 0.36]],
  sari: [30, [0.05, 1.38, 3.0], [0.52, 1.14, -0.27]], tangan: [36, [0.0, 1.45, 3.1], [-0.3, 0.98, 0.3]],
  meja: [49, [0.0, 1.8, 3.9], [0.04, 0.95, 0.0]], rame: [56, [-0.2, 1.75, 5.4], [-0.62, 1.0, 0]], ibu: [39, [-1.0, 1.35, 3.7], [-1.55, 1.1, 0.15]],
  luas: [60, [0.9, 2.2, 6.2], [-0.45, 1.1, -0.6]], akhir: [29, [-0.15, 1.32, 3.0], [-0.4, 1.14, 0.36]],
  kamar: [44, [HX + 0.15, 1.5, 3.7], [HX + 0.02, 1.18, -0.2]], toples: [42, [HX + 0.3, 1.45, 2.9], [HX + 0.09, 1.08, -0.1]], kamarR: [32, [HX - 0.2, 1.5, 2.9], [HX - 0.05, 1.3, -0.4]],
};
const SHOTS = [
  [0, 'buka'], [T(0) + 1.0, 'raka'], [T(1), 'dua'], [T(1) + 1.2, 'tangan'], [T(2), 'sari'], [T(3), 'dua'], [T(3) + 1.6, 'tangan'], [T(4), 'raka'], [T(4) + 1.4, 'rakaT'], [T(5), 'rakaT'], [T(5) + 1.7, 'raka'],
  [T(6), 'dua'], [T(7), 'raka'], [T(8), 'sari'], [T(10), 'raka'], [T(11), 'kamar', 1], [T(12), 'toples'], [T(12) + 2.4, 'kamarR'], [T(12) + 4.0, 'kamar'],
  [T(13), 'luas', 1], [T(13) + 1.5, 'rame'], [T(14), 'dua'], [T(14) + 1.4, 'meja'], [T(15), 'sari'], [T(16), 'raka'], [T(17), 'meja'], [T(19), 'sari'], [T(21), 'raka'], [T(22), 'sari'], [T(23), 'raka'], [T(24), 'sari'], [T(25), 'dua'],
  [T(26), 'rame'], [T(28), 'ibu'], [T(30), 'rame'], [T(31), 'sari'], [T(31) + 1.6, 'meja'], [T(32), 'sari'], [T(33), 'dua'], [T(34), 'buka'], [T(34) + 1.4, 'sari'], [T(35), 'dua'], [T(36), 'raka'], [T(37), 'sari'], [T(37) + 0.75, 'tangan'], [T(37) + 1.35, 'akhir'],
];
const shotAt = t => { let i = 0; while (i < SHOTS.length - 1 && t >= SHOTS[i + 1][0]) i++; return i; };
const still = (i, t) => { const [k, n] = SHOTS[i], [fov, p, look] = CAM[n], e = 0.06 * (1 - Math.exp(-Math.max(0, t - k) * 0.45)); return { fov, p: p.map((v, j) => lerp(v, look[j], e)), look }; };
const GL = 0.32;
const gliding = t => { const i = shotAt(t); return i > 0 && !SHOTS[i][2] && t - SHOTS[i][0] < GL; };
const camAt = t => {
  const i = shotAt(t); let c = still(i, t);
  if (gliding(t)) { const a = still(i - 1, SHOTS[i][0]), e = smooth((t - SHOTS[i][0]) / GL); c = { fov: lerp(a.fov, c.fov, e), p: a.p.map((v, j) => lerp(v, c.p[j], e)), look: a.look.map((v, j) => lerp(v, c.look[j], e)) }; }
  camera.fov = c.fov; camera.updateProjectionMatrix(); camera.position.set(...c.p); camera.lookAt(...c.look); camera.updateMatrixWorld();
  const X = c.look[0] > 15 ? HX : 0; sun.position.set(X + 4.6, 7.4, 4.8); sun.target.position.set(X, 0, -2); sun.target.updateMatrixWorld();
};

// ---------- pasca: garis tepi dari kedalaman ----------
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

// ---------- caption pendek (satu kata disorot) + penanda hari ----------
const HOT = /(permen|kembalian|duit|lima|sebulan|toples|penuh|minggu|harganya|nyerah|senin|selasa|rabu|kamis|ribu|pas)/i;
const CAPS = [];
for (const l of LN) { const w = l.words; for (let i = 0; i < w.length;) { const g = [w[i]]; let j = i + 1; while (j < w.length && g.length < 3 && !/[,.!?]$/.test(g[g.length - 1][0]) && g.map(x => x[0]).join(' ').length + w[j][0].length < 19) g.push(w[j++]); CAPS.push({ t0: g[0][1], t1: j < w.length ? w[j][1] : l.t1, w: g.map(x => x[0]) }); i = j; } }
const TAGS = [[T(2), 'SENIN'], [T(3), 'SELASA'], [T(3) + 1.6, 'RABU'], [T(4), 'KAMIS'], [T(12) + 4.0, 'SEBULAN KEMUDIAN'], [T(13), 'HARI MINGGU'], [T(32), '15 MENIT KEMUDIAN']];
function caption(t) {
  const k = HH / 1280, i = CAPS.findIndex((c, i) => t >= c.t0 && t < (CAPS[i + 1] ? Math.min(CAPS[i + 1].t0, c.t1 + 0.25) : c.t1 + 0.5));
  if (i >= 0) {
    const c = CAPS[i], words = c.w.map(w => w.replace(/[,.]$/, '')); let hot = words.findIndex(w => HOT.test(w)); if (hot < 0) hot = words.length - 1;
    let px = 50 * k; out.font = `900 ${px}px InterB, sans-serif`; const full = out.measureText(words.join(' ')).width; if (full > WW * 0.9) { px *= WW * 0.9 / full; out.font = `900 ${px}px InterB, sans-serif`; }
    let x = WW / 2 - out.measureText(words.join(' ')).width / 2; const y = HH * 0.775;
    out.textAlign = 'left'; out.textBaseline = 'middle'; out.lineJoin = 'round'; out.lineWidth = px * 0.22; out.strokeStyle = '#120a06';
    words.forEach((w, j) => { out.strokeText(w, x, y); out.fillStyle = j === hot ? '#ffe23c' : '#fff'; out.fillText(w, x, y); x += out.measureText(w + ' ').width; });
  }
  const g = TAGS.find(([a]) => t >= a && t < a + 1.2);
  if (g) { const s = back(clamp((t - g[0]) / 0.18)), px = 40 * k; out.save(); out.translate(WW / 2, HH * 0.13); out.scale(s, s); out.font = `900 ${px}px InterB, sans-serif`; const w = out.measureText(g[1]).width + px * 1.2; out.beginPath(); out.roundRect(-w / 2, -px * 0.85, w, px * 1.7, px * 0.35); out.fillStyle = '#e8362c'; out.fill(); out.lineWidth = px * 0.14; out.strokeStyle = '#fff'; out.stroke(); out.fillStyle = '#fff'; out.textAlign = 'center'; out.textBaseline = 'middle'; out.fillText(g[1], 0, px * 0.05); out.restore(); }
}
window.DUR = DUR;
window.TIMES = i => LN[i].t0;
window.frame = t => {
  const n = gliding(t) ? 8 : 1;
  for (let i = 0; i < n; i++) { const u = t - (i / n) * 0.55 / FPS; camAt(u); pose(u); draw(); out.globalAlpha = 1 / (i + 1); out.drawImage(renderer.domElement, 0, 0); }
  out.globalAlpha = 1; caption(t);
  return outC.toDataURL('image/jpeg', 0.95);
};
window.frame(0); window.ready = true;
