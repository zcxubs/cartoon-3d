// Video "Toilet Seikhlasnya". Timeline: film/toilet-lines.json. Gaya toon (helper dari tes-toon.js). Lokasi: toilet terminal (x=0), halte bus (x=30).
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
const TL = await (await fetch('./film/toilet-lines.json')).json(), LN = TL.lines, DUR = TL.duration;
const T = i => LN[i].t0, TE = i => LN[i].t1;
for (const [n, u, o] of [['InterB', './node_modules/@fontsource/inter/files/inter-latin-900-normal.woff2', { weight: '900' }]]) try { const f = new FontFace(n, `url(${u})`, o); await f.load(); document.fonts.add(f); } catch (e) {}
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = u => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); };
const back = u => 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2);
const group = (x = 0, y = 0, z = 0, parent = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };


// Aturan jarak: tidak ada benda yang saling tembus; tulisan selalu >= 0.015 di depan permukaannya, tiang di luar papan.
// ---------- tanah ----------
add(new THREE.PlaneGeometry(160, 160), M('#a89a86'), 0, -0.07, 0).rotation.x = -PI / 2;
{ const geo = new RoundedBoxGeometry(0.33, 0.06, 0.16, 2, 0.012), cols = ['#cfcac2', '#c2bdb4', '#d8d3ca'], d = new THREE.Object3D(), c = new THREE.Color();
  const im = new THREE.InstancedMesh(geo, M('#ffffff'), 26 * 40); let n = 0;
  for (const X of [0, 30]) for (let j = 0; j < 20; j++) for (let i = 0; i < 26; i++) { d.position.set(X - 4.6 + i * 0.34 + (j % 2) * 0.17, -0.03, 3.6 - j * 0.168 - (X ? 0 : 0)); d.updateMatrix(); im.setMatrixAt(n, d.matrix); im.setColorAt(n++, c.set(pick(cols))); }
  im.count = n; im.receiveShadow = true; scene.add(im); }
for (const X of [0, 30]) { BX(14, 0.02, 3.4, M('#6f747d'), X, -0.045, -5.3); for (let x = -6; x < 6; x += 1.3) BX(0.6, 0.01, 0.08, M('#ffd23f'), X + x, -0.028, -4.3); }
for (const X of [0, 30]) { for (let i = 0; i < 7; i++) unit(i + 1, group(X - 9 + i * 2.6, 0, -9.4)); for (const [x, z, s] of [[-6.5, -7.6, 1.6], [5.6, -7.8, 1.8], [-1, -12, 2]]) tree(X + x, z, s); }

// tulisan: ukuran huruf selalu muat di dalam bingkai (satu baris)
const sign = (w, h, lines, bg, fg, x, y, z, parent) => { const W = 512, H = Math.round(512 * h / w), t = tx(g => { g.fillStyle = bg; g.fillRect(0, 0, W, H); const b = Math.max(3, H * 0.05); g.strokeStyle = fg; g.lineWidth = b; g.strokeRect(b, b, W - b * 2, H - b * 2); let px = H * 0.62; g.font = `${px}px AntonF, Impact, sans-serif`; const m = g.measureText(lines[0][0]).width; if (m > W * 0.86) { px *= W * 0.86 / m; g.font = `${px}px AntonF, Impact, sans-serif`; } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const mt = g.measureText(lines[0][0]); g.fillText(lines[0][0], W / 2, H / 2 + (mt.actualBoundingBoxAscent - mt.actualBoundingBoxDescent) / 2); }, W, H); return add(new THREE.PlaneGeometry(w, h), STD({ map: t }), x, y, z, parent); };
// bus
const bus = (x, z, col) => { const g = group(x, 0, z), white = M('#f4f2ea'), glass = M('#2f5f86'), blk = M('#1d1f22');
  BX(3.4, 1.35, 1.05, M(col), 0, 1.0, 0, g); BX(3.3, 0.12, 1.0, white, 0, 1.74, 0, g);
  for (let i = 0; i < 5; i++) BX(0.5, 0.48, 0.02, glass, -1.3 + i * 0.6, 1.3, 0.545, g);
  BX(3.42, 0.1, 0.02, white, 0, 0.88, 0.545, g);
  sign(1.5, 0.22, [['SUKAMAJU - KOTA', 58]], '#fff4d8', '#1d2a38', -0.2, 0.62, 0.562, g);
  for (const wx of [-1.15, 1.15]) { add(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 24), blk, wx, 0.28, 0.5, g).rotation.x = PI / 2; add(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 16), M('#cfd6dc'), wx, 0.28, 0.595, g).rotation.x = PI / 2; }
  return g; };
const busA = bus(-3.0, -5.4, '#e0782a'), busB = bus(28.6, -4.4, '#2f8fd8');

// ---------- blok toilet ----------
const wallC = M('#57b6c9'), trim = M('#f4f1e6'), DX = 1.55;
// dinding depan z = -0.9, dengan satu lubang pintu di x = DX
BX(1.38, 2.6, 0.2, wallC, 0.53, 1.3, -1.0); BX(0.42, 2.6, 0.2, wallC, 2.09, 1.3, -1.0); BX(0.66, 0.55, 0.2, wallC, DX, 2.325, -1.0);
BX(0.66, 2.05, 0.04, M('#10232b'), DX, 1.025, -1.45); BX(0.04, 2.05, 0.4, M('#1d3a44'), DX - 0.35, 1.025, -1.27); BX(0.04, 2.05, 0.4, M('#1d3a44'), DX + 0.35, 1.025, -1.27);
BX(1.38, 0.45, 0.03, M('#2f7f94'), 0.53, 0.225, -0.88); BX(0.42, 0.45, 0.03, M('#2f7f94'), 2.09, 0.225, -0.88);
BX(2.5, 0.12, 0.8, M('#c9452f'), 1.05, 2.72, -0.95);
sign(1.7, 0.26, [['TOILET UMUM', 66]], '#1668d8', '#ffffff', 1.05, 2.46, -0.875);
// pintu kiri (tertutup, tempat kardus) + pintu kanan (bisa dibuka ke dalam)
BX(0.72, 2.2, 0.04, trim, 0.62, 1.1, -0.875); BX(0.62, 2.12, 0.04, M('#8a5a34'), 0.62, 1.06, -0.855);
const hinge = group(DX + 0.31, 0, -0.93); BX(0.62, 2.04, 0.035, M('#8a5a34'), -0.31, 1.02, 0, hinge); SP(0.03, M('#f4c14e'), -0.54, 1.0, 0.045, hinge);
sign(0.34, 0.2, [['WC', 130]], '#ffffff', '#1d2a38', DX, 2.2, -0.875);
// keran + ember di kanan
CY(0.016, 0.16, M('#cfd6dc'), 2.12, 0.75, -0.84).rotation.x = PI / 2; lathe([[0, 0], [0.12, 0], [0.16, 0.26], [0.17, 0.27], [0.15, 0.27]], M('#2272d8'), 2.12, 0, -0.66);
// kardus tulisan (bisa diganti isinya)
const [kc, kg] = cnv(512, 320); const kt = new THREE.CanvasTexture(kc); kt.colorSpace = THREE.SRGBColorSpace; kt.anisotropy = 16;
const card = group(0.62, 1.98, -0.805); BX(0.98, 0.6, 0.02, M('#b88a52'), 0, 0, 0, card); add(new THREE.PlaneGeometry(0.94, 0.58), STD({ map: kt }), 0, 0, 0.028, card);
let kLast = -1; const kardus = n => { if (n === kLast) return; kLast = n; kg.fillStyle = '#d9ab6c'; kg.fillRect(0, 0, 512, 320); kg.textAlign = 'center'; kg.textBaseline = 'middle'; const w = (s, y, px, c = '#1b100b') => { kg.font = `900 ${px}px InterB, sans-serif`; kg.fillStyle = c; kg.fillText(s, 256, y, 480); };
  if (n === 3) { w('TOILET', 100, 92); w('3.000', 220, 128, '#c8241c'); }
  else if (n === 2) { w('BAYAR', 60, 62); w('SEIKHLASNYA', 140, 70); w('PENJAGA', 250, 86, '#c8241c'); kg.strokeStyle = '#1b100b'; kg.lineWidth = 9; kg.beginPath(); kg.moveTo(90, 200); kg.lineTo(420, 182); kg.stroke(); }
  else { w('TOILET BAYAR', 70, 60); w('SEIKHLASNYA', 160, 72); if (n === 1) w('MINIMAL 2.000', 255, 58, '#c8241c'); }
  kt.needsUpdate = true; };

// volume blok toilet (kelihatan dari serong) + sisi kanan
for (const x of [-0.11, 2.25]) BX(0.1, 2.6, 1.2, wallC, x, 1.3, -1.7); BX(2.46, 2.6, 0.1, wallC, 1.07, 1.3, -2.35); BX(2.5, 0.12, 1.3, M('#c9452f'), 1.05, 2.72, -2.0);
for (const z of [-1.45, -2.0]) BX(0.02, 0.28, 0.4, M('#2f5f86'), -0.175, 1.95, z);
BX(0.15, 1.5, 4.2, M('#f0c2a6'), 4.0, 0.75, -1.6); for (let z = -3.4; z < 0.4; z += 0.9) BX(0.19, 1.6, 0.16, M('#c9855f'), 4.0, 0.8, z);
{ const g = group(2.9, 0, -1.2); BX(0.7, 0.55, 0.5, M('#2272d8'), 0, 0.62, 0, g); BX(0.8, 0.05, 0.6, M('#ffd23f'), 0, 1.55, 0, g); for (const x of [-0.33, 0.33]) CY(0.015, 0.65, M('#5d646b'), x, 1.22, 0.22, g); for (const x of [-0.25, 0.25]) add(new THREE.TorusGeometry(0.16, 0.04, 10, 24), M('#1d1f22'), x, 0.2, 0.3, g); sign(0.62, 0.18, [['ES TEH 3000']], '#ffd23f', '#a81d14', 0, 0.62, 0.265, g); }
tree(4.9, -2.6, 1.2); tree(5.2, 0.4, 1.0);

// ---------- meja penjaga + kotak uang ----------
BX(0.86, 0.05, 0.36, M('#c98a4a'), 0.62, 0.64, 0.02); BX(0.82, 0.58, 0.03, M('#2fa86a'), 0.62, 0.32, 0.17); for (const x of [0.22, 1.02]) BX(0.04, 0.6, 0.04, M('#8a4f2a'), x, 0.31, -0.13);
sign(0.6, 0.2, [['KOTAK KEBERSIHAN', 40]], '#fff4d8', '#1d2a38', 0.62, 0.42, 0.205);
const boxU = group(0.92, 0.665, 0.02); BX(0.2, 0.15, 0.16, M('#e0342c'), 0, 0.075, 0, boxU); BX(0.11, 0.008, 0.022, M('#14141c'), 0, 0.155, 0, boxU);
const roll = group(0.34, 0.665, 0.0); add(new THREE.CylinderGeometry(0.065, 0.065, 0.11, 24), M('#ffffff'), 0, 0.055, 0, roll); add(new THREE.CylinderGeometry(0.022, 0.022, 0.115, 12), M('#a8844c'), 0, 0.057, 0, roll);

// ---------- warkop, motor, kucing ----------
{ const WX = -2.45, WZ = -3.6;
  for (const x of [-0.75, 0.75]) for (const z of [0.02, -0.8]) CY(0.028, 1.9, M('#2a5fa8'), WX + x, 0.95, WZ + z);
  BX(1.7, 0.06, 1.1, M('#14935a'), WX, 1.92, WZ - 0.38).rotation.x = 0.12;
  sign(1.45, 0.27, [['WARKOP TERMINAL']], '#1c6b48', '#fff4d8', WX, 1.66, WZ + 0.2);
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


// plang terminal (tiang di luar papan)
for (const X of [0, 30]) { const x = X ? 31.0 : -2.9, z = -2.9; for (const s of [-1, 1]) CY(0.035, 2.75, M('#3a4048'), x + s * 0.82, 1.375, z); sign(1.55, 0.42, [['TERMINAL SUKAMAJU', 54]], '#14935a', '#ffffff', x, 2.5, z); }
// ---------- halte (x = 30) ----------
const HX = 30;
for (const x of [-1.5, 0.5]) CY(0.035, 2.2, M('#2a5fa8'), HX + x, 1.1, -1.0); BX(2.3, 0.07, 0.9, M('#e0342c'), HX - 0.5, 2.23, -0.85);
sign(1.1, 0.24, [['HALTE BUS', 80]], '#ffd23f', '#1d2a38', HX - 0.5, 2.05, -0.95);
BX(1.4, 0.07, 0.32, M('#c98a4a'), HX - 0.55, 0.45, -0.75); for (const x of [-1.15, 0.05]) BX(0.06, 0.42, 0.26, M('#5d646b'), HX + x, 0.21, -0.75);
pot(HX + 1.1, 0, -0.5, 1.2, scene);

// ---------- barang ----------
const coin = () => { const g = group(); add(new THREE.CylinderGeometry(0.052, 0.052, 0.014, 28), M('#f2c14e'), 0, 0, 0, g).rotation.x = PI / 2; sign(0.07, 0.05, [['500', 260]], '#f2c14e', '#5a3418', 0, 0, 0.016, g); return g; };
const gopek = coin(), gopek2 = coin();
const uang = group(); BX(0.24, 0.12, 0.008, M('#8a5ac8'), 0, 0, 0, uang); sign(0.2, 0.09, [['10.000', 150]], '#c9a8ee', '#3a1a5a', 0, 0, 0.012, uang);
const spidol = group(); CY(0.018, 0.17, M('#1d1f22'), 0, 0, 0, spidol); CY(0.02, 0.05, M('#e0342c'), 0, 0.1, 0, spidol);
const kipas = group(); { const f = add(new THREE.CircleGeometry(0.17, 20, 0, PI), M('#ffd23f', 0.7, { side: THREE.DoubleSide }), 0, 0.03, 0, kipas); CY(0.012, 0.1, M('#8a4f2a'), 0, -0.01, -0.012, kipas); }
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
const JONO = { skin: '#b9825a', shirt: '#5d6e3c', collar: '#73864c', pants: '#3b3b44', cap: '#2a3a7a', stache: true, stubble: true };
const IBU = { skin: '#d9a070', shirt: '#2f7fc8', neck: '#1f5a90', pants: '#3f4a68', hijab: '#d8506a', flowers: '#ffe0a0' };
const BAPAK = { skin: '#d3a074', shirt: '#8a4f2a', stripes: '#c98d52', collar: '#a86a3a', pants: '#2f6a52', peci: true, stache: true };
const R_ = actor(RAKA), J_ = actor(JONO), P_ = actor(BAPAK), I_ = actor(IBU), Q_ = actor({ ...WARGA2, shirt: '#e9a52e', neck: '#a8701a' }), N1 = actor(RT), N2 = actor(WARGA2), N3 = actor({ ...WARGA1, hijab: '#2f9a86', shirt: '#7a4a9c' });
const ALL = [R_, J_, P_, I_, Q_];
const A = (e, h) => ({ e, h });
const low = A([262, 860], [305, 960]), chest = A([235, 890], [90, 850]), ulur = A([270, 895], [300, 815]), show = A([300, 835], [285, 690]), point = A([300, 800], [420, 760]), up = A([330, 700], [340, 540]), hip = A([300, 870], [150, 960]), chin = A([270, 850], [70, 745]), cheek = A([330, 800], [200, 640]), hold = A([240, 890], [75, 880]), count = A([250, 900], [150, 930]), up2 = A([330, 640], [290, 330]), out10 = A([280, 880], [320, 790]);

// jadwal per tokoh: [waktu, {…}] ; nilai berlaku sampai diganti. Tangan berpindah cepat (0.1 dtk).
const sched = list => t => { const o = { turn: 0, eyes: 'dot', mouth: 'flat', armL: REST, armR: REST }; const prev = { ...o }; let since = { armL: -9, armR: -9 };
  for (const [k, v] of list) { if (t < k - 1e-6) break; for (const a of ['armL', 'armR']) if (v[a] && v[a] !== o[a]) { prev[a] = o[a]; since[a] = k; } Object.assign(o, v); }
  for (const a of ['armL', 'armR']) { const u = (t - since[a]) / 0.12; if (u < 1) o[a] = lerpArm(prev[a], o[a], back(Math.max(0, u))); } return o; };

const raka = sched([
  [0, { turn: 0.6, eyes: 'melek', mouth: 'open', armR: show }], [TE(0), { mouth: 'flat' }], [T(1), { turn: 0.1, eyes: 'males', armR: point }],
  [T(2), { turn: 0.2, eyes: 'males', armR: REST }], [T(2) + 1.3, { eyes: 'jepit', mouth: 'wavy', armL: hold, armR: hold, sweat: true }], [T(3), { turn: -0.5 }],
  [T(4), { turn: 0.55, eyes: 'jepit' }], [T(4) + 1.0, { eyes: 'melek', mouth: 'o' }], [T(6), { eyes: 'happy', mouth: 'smile', armL: REST, armR: REST, sweat: false }],
  [T(7), { turn: -0.3, eyes: 'merem', mouth: 'smile', armL: chest }], [T(7) + 2.2, { eyes: 'dot', turn: 0.5, armL: REST, armR: ulur }],
  [T(8), { turn: -0.4, armR: REST }], [T(8) + 1.4, { turn: 0.55, eyes: 'melek', mouth: 'o' }], [T(9), { mouth: 'flat', eyes: 'dot' }],
  [T(11), { eyes: 'melek', armR: ulur }], [T(13), { armR: point, eyes: 'wide' }], [T(14), { eyes: 'melek', mouth: 'o', armR: REST }], [T(15), { eyes: 'males', mouth: 'flat' }],
  [T(16), { armR: show, eyes: 'dot' }], [T(18), { armR: REST, eyes: 'melek' }], [T(19), { turn: 0, eyes: 'males' }],
  [T(20), { turn: -0.6, eyes: 'dot', mouth: 'flat' }], [T(22), { armL: show, mouth: 'smirk' }], [T(24), { turn: -0.55 }], [T(26), { turn: 0, armL: REST, eyes: 'happy', mouth: 'open' }],
  [T(27), { turn: 0.6, eyes: 'dot', mouth: 'flat' }], [T(29), { eyes: 'males', armR: point, mouth: 'smirk' }], [T(30), { eyes: 'melek', armR: REST, mouth: 'flat' }],
  [T(31), { turn: -0.5, eyes: 'dot', mouth: 'smirk' }], [T(32) + 1.4, { turn: 0.5, armL: hip, armR: hip }], [T(34), { armL: REST, armR: REST, eyes: 'dot' }],
  [T(36), { eyes: 'happy', mouth: 'smile', armR: point }], [T(37), { eyes: 'dot', armR: out10 }], [T(38) + 0.5, { armR: REST }], [T(39), { eyes: 'dot', mouth: 'flat', armR: ulur }],
  [T(40), { eyes: 'males' }], [T(40) + 2.0, { eyes: 'sinis' }], [T(41), { eyes: 'dot', armR: ulur }], [T(42) + 1.3, { turn: 0.3, eyes: 'melek' }], [T(43) + 0.8, { eyes: 'males' }], [TE(43), { turn: 0, eyes: 'datar' }],
]);
const jono = sched([
  [0, { turn: -0.5, eyes: 'males', mouth: 'flat' }], [T(7), { turn: 0.2, armL: chin }], [T(8), { armL: REST, turn: -0.5 }], [T(9), { eyes: 'sinis', armL: show, mouth: 'smirk' }],
  [T(10), { armL: ulur }], [T(12), { armL: show, eyes: 'dot' }], [T(14), { eyes: 'happy', mouth: 'smile' }], [T(16), { eyes: 'males', armL: hip, armR: hip }], [T(18), { eyes: 'sinis', armR: point }],
  [T(19), { armR: hip, mouth: 'smirk' }], [T(22), { turn: -0.6, eyes: 'dot', mouth: 'flat' }], [T(26), { turn: -0.2, eyes: 'jepit', mouth: 'cemberut', marah: true }],
  [T(27), { marah: true, eyes: 'sinis', armL: up2, armR: REST, turn: 0.3 }], [T(27) + 2.6, { marah: false, armL: show, turn: -0.4, eyes: 'males', mouth: 'smirk' }],
  [T(30), { armL: up2, turn: 0.3, eyes: 'dot' }], [T(30) + 1.8, { armL: hip, turn: -0.4, eyes: 'happy', mouth: 'smile' }],
  [T(32), { eyes: 'dot', mouth: 'flat' }], [T(33), { eyes: 'melek', mouth: 'wavy', armL: REST, armR: REST, sweat: true }], [T(33) + 2.0, { eyes: 'jepit' }],
  [T(34), { armL: up2, eyes: 'males', mouth: 'cemberut' }], [T(35), { armL: show }], [T(36), { sweat: false, armL: REST, eyes: 'dot', mouth: 'flat' }],
  [T(37) + 1.2, { eyes: 'wide', mouth: 'o' }], [T(38), { armL: ulur, eyes: 'happy', mouth: 'smile' }], [T(38) + 1.2, { armL: low }],
  [T(40), { eyes: 'merem', mouth: 'smile', armL: chest, armR: hip }], [T(41), { eyes: 'dot' }], [T(42), { turn: -0.6, eyes: 'males', mouth: 'flat' }], [T(42) + 0.9, { armL: ulur }], [T(43), { eyes: 'happy', mouth: 'smile' }],
]);
const bapak = sched([[0, { turn: 0.55 }], [T(22), { eyes: 'dot' }], [T(23), { armR: show }], [T(24), { armR: REST }], [T(26), { eyes: 'happy', mouth: 'open' }], [T(27), { eyes: 'dot', mouth: 'flat' }], [T(31), { eyes: 'males', turn: 0.65 }], [T(32), { armR: point, eyes: 'sinis', mouth: 'smirk' }], [T(33), { armR: REST, eyes: 'males' }], [T(36), { eyes: 'happy', mouth: 'smile' }]]);
const ibu = sched([[0, { turn: 0.5, eyes: 'males' }], [T(25), { eyes: 'sinis', armR: show, mouth: 'cemberut' }], [T(26), { eyes: 'happy', mouth: 'open', armR: REST }], [T(27), { eyes: 'dot', mouth: 'flat' }], [T(32) + 1.0, { eyes: 'happy', mouth: 'smile' }]]);
const ekor = sched([[0, { turn: 0.55, eyes: 'males' }], [T(20), { eyes: 'melek', mouth: 'o' }], [T(20) + 0.8, { mouth: 'flat', eyes: 'dot' }], [T(26), { eyes: 'happy', mouth: 'open' }], [T(27), { eyes: 'males', mouth: 'flat' }]]);

const SPK = { R: R_, J: J_, P: P_, I: I_ };
const lineAt = t => LN.find(l => t >= l.t0 && t < l.t1);
// jalan cepat: [mulai, lama, dariX, dariZ, keX, keZ]
const walk = (t, k, d, x0, z0, x1, z1) => { const u = clamp((t - k) / d); return { x: lerp(x0, x1, u), z: lerp(z0, z1, u), on: u > 0 && u < 1 }; };
const atHalte = t => t >= T(2) && t < T(4);
const place = (a, S, p, t, seed) => {
  a.m.visible = true;
  S.blink = ((t + seed) % 2.9) < 0.1 ? 1 : 0;
  if (p.on) { S.walk = t * 24; S.walkAmt = 1; }
  a.set(S);
  a.m.position.set(p.x, 0.008 + (p.on ? Math.abs(Math.sin(t * 24)) * 0.03 : 0), p.z);
  a.m.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z);
  a.m.updateMatrixWorld();
};
const at = (o, v) => { o.position.copy(v); o.rotation.y = Math.atan2(camera.position.x - v.x, camera.position.z - v.z); o.visible = true; };

function pose(t) {
  const l = lineAt(t), halte = atHalte(t);
  const S = new Map([[R_, raka(t)], [J_, jono(t)], [P_, bapak(t)], [I_, ibu(t)], [Q_, ekor(t)]]);
  if (l && SPK[l.who]) S.get(SPK[l.who]).mouth = Math.floor((t - l.t0) * 11) % 2 ? 'flat' : 'open';
  for (const a of ALL) a.m.visible = false;
  for (const o of [gopek, gopek2, uang, spidol, kipas]) o.visible = false;
  kardus(t < T(27) + 1.6 ? 0 : t < T(30) + 1.0 ? 1 : t < T(34) + 1.1 ? 2 : 3);
  card.scale.x = Math.abs(t - (T(34) + 1.1)) < 0.18 ? Math.max(0.04, Math.abs(t - (T(34) + 1.1)) / 0.18) : 1;   // kardus dibalik
  hinge.rotation.y = -1.45 * clamp(t >= T(7) ? (t - T(7)) / 0.15 - clamp((t - T(7) - 1.2) / 0.2) * ((t - T(7)) / 0.15) : (t >= T(3) + 0.9 && t < T(4) ? 1 : 0));
  // Raka
  let rp;
  if (halte) rp = t < T(3) ? { x: 29.55, z: 0.2, on: false } : walk(t, T(3) + 0.15, 1.1, 29.55, 0.2, 31.3, 0.35);
  else if (t >= T(7) && t < T(8)) rp = t < T(7) + 0.95 ? walk(t, T(7) + 0.25, 0.55, DX, -0.66, DX, 0.62) : walk(t, T(7) + 0.95, 0.65, DX, 0.62, -0.52, 0.38);
  else rp = { x: -0.52, z: 0.38, on: false };
  const shot = SHOTS[shotAt(t)][1];
  let jp = { x: 0.6, z: -0.33, on: false };
  if (shot === 'otsR') { rp = { x: -0.45, z: 1.1, on: false }; S.get(R_).back = true; }
  if (shot === 'otsJ') { rp = { x: -0.45, z: -0.15, on: false }; jp = { x: 0.58, z: 1.1, on: false }; S.get(J_).back = true; }
  place(R_, S.get(R_), rp, t, 0.7);
  if (!halte) place(J_, S.get(J_), jp, t, 1.9);
  if (t >= T(20) && !halte) {
    const k = T(20);
    place(I_, S.get(I_), walk(t, k, 0.6, -3.4, 0.02, -1.22, 0.02), t, 0.2);
    place(P_, S.get(P_), walk(t, k + 0.2, 0.7, -3.8, 0.4, -1.9, 0.36), t, 1.3);
    place(Q_, S.get(Q_), walk(t, k + 0.45, 0.8, -4.2, -0.3, -2.62, -0.02), t, 2.4);
  }
  // barang di tangan
  const palm = (o, a, side, dy = 0.055) => { const v = a.hand(side, a === J_ ? 0.1 : 0.07); v.y += dy; at(o, v); };
  if (t >= T(7) + 2.2 && t < T(8)) palm(gopek, R_, 1);
  if (t >= T(16) && t < T(18)) palm(gopek, R_, 1);
  if ((t >= T(27) + 0.2 && t < T(27) + 2.6) || (t >= T(30) && t < T(30) + 1.8) || (t >= T(34) && t < T(35))) palm(spidol, J_, -1, 0.05);
  if (t >= T(37) && t < T(38) + 0.3) palm(uang, R_, 1, 0.04);
  if (t >= T(38) + 0.3 && t < T(38) + 1.2) palm(uang, J_, -1, 0.04);
  if (t >= T(40) && t < T(42)) { palm(kipas, J_, -1, 0.06); kipas.rotation.z = Math.sin(t * 14) * 0.45; }
  if (t >= T(42) + 0.9 && t < T(42) + 1.5) palm(gopek, J_, -1);
  if (t >= T(42) + 1.5) palm(gopek2, R_, 1);
  // bus, warga, kucing
  busA.position.x = -3.0 + Math.max(0, t - T(36)) * 0.5; busB.position.x = 28.6 + (t < T(3) ? 0 : (t - T(3)) * 1.5);
  const f = Math.floor(t / 1.7), WX = -2.45, WZ = -3.6;
  place(N1, { turn: [0.5, 0.1, -0.5, 0.4][f % 4], eyes: 'dot', mouth: (t % 4.4) < 1.6 && Math.floor(t * 9) % 2 ? 'open' : 'smile', armL: REST, armR: [REST, ulur, chest, REST][f % 4] }, { x: WX - 0.38, z: WZ - 0.25 }, t, 0.4);
  place(N2, { turn: [-0.5, -0.7, -0.2, -0.6][f % 4], eyes: t >= T(26) && t < T(34) ? 'melek' : 'dot', mouth: (t % 4.4) > 2.2 && Math.floor(t * 9) % 2 ? 'open' : 'smile', armL: [ulur, REST, REST, chin][f % 4], armR: REST }, { x: WX + 0.38, z: WZ - 0.25 }, t, 2.1);
  N1.m.position.y = N2.m.position.y = -0.2;
  const cyc = (t * 0.55) % 12;
  place(N3, { turn: cyc < 6 ? 0.75 : -0.75, eyes: 'dot', mouth: 'flat' }, { x: cyc < 6 ? -5 + cyc * 1.6 : -5 + (12 - cyc) * 1.6, z: -2.45, on: true }, t, 1);
  const kx = walk(t, 0.5, 2.5, 2.8, 1.15, 1.25, 1.15), kon = kx.on;
  cat.position.set(kx.x, 0, kx.z); cat.rotation.y = PI;
  legs.forEach((g, i) => g.rotation.z = kon ? Math.sin(t * 16 + (i % 3 ? PI : 0)) * 0.45 : 0);
}

// ---------- kamera: nahan (maju tipis), pindah = meluncur cepat 0.32 dtk ----------
// sudut gantian per tokoh (seperti referensi): [fov, posisi, lihat]
const CAM = {
  dua: [44, [1.9, 1.6, 3.8], [0.0, 1.17, 0.0]], luas: [50, [2.6, 2.2, 5.4], [-0.6, 1.15, -0.3]], rame: [52, [-2.2, 1.9, 5.6], [-0.75, 1.1, 0]], antre: [42, [-2.9, 1.6, 3.8], [-1.55, 1.1, 0.1]],
  sisiR: [33, [1.35, 1.45, 2.85], [-0.5, 1.13, 0.37]], sisiJ: [34, [-1.35, 1.55, 2.3], [0.6, 1.28, -0.35]], sisiA: [33, [0.35, 1.45, 3.2], [-0.5, 1.13, 0.37]], tangan: [36, [0.9, 1.5, 3.0], [-0.34, 1.0, 0.36]],
  papan: [39, [-0.75, 1.65, 2.6], [0.62, 1.55, -0.8]], otsJ: [42, [0.35, 1.65, 2.7], [-0.03, 1.12, 0]], otsR: [42, [-0.35, 1.65, 2.7], [0.07, 1.18, 0]],
  bawah: [46, [-1.2, 0.7, 3.2], [0.04, 1.32, -0.2]], atas: [35, [-0.9, 2.45, 2.7], [0.6, 1.12, -0.33]], akhir: [29, [0.95, 1.38, 2.9], [-0.46, 1.14, 0.38]], pintu: [52, [2.4, 1.8, 4.8], [0.45, 1.15, -0.3]],
  halte: [50, [32.2, 1.8, 3.9], [29.75, 1.2, -0.4]], halteR: [36, [30.7, 1.35, 3.0], [29.55, 1.12, 0.2]],
};
// angka 1 = potong langsung (pindah tempat / posisi tokoh berubah), sisanya meluncur
const SHOTS = [
  [0, 'dua'], [T(1), 'luas'], [T(1) + 1.8, 'papan'], [T(2), 'halte', 1], [T(2) + 1.3, 'halteR'], [T(3), 'halte'],
  [T(4), 'pintu', 1], [T(4) + 1.3, 'papan'], [T(6), 'sisiR'], [T(7), 'pintu'], [T(7) + 1.7, 'tangan'],
  [T(8), 'otsJ', 1], [T(9), 'sisiJ', 1], [T(10), 'otsR', 1], [T(11), 'sisiR', 1], [T(12), 'sisiJ'], [T(13), 'papan'], [T(14), 'otsR', 1], [T(15), 'sisiR', 1], [T(16), 'tangan'], [T(18), 'bawah'], [T(19), 'sisiR'],
  [T(20), 'luas'], [T(21), 'rame'], [T(22), 'antre'], [T(26), 'rame'], [T(26) + 1.7, 'sisiJ'], [T(27), 'papan'], [T(27) + 3.0, 'bawah'], [T(29), 'sisiA'], [T(30), 'papan'], [T(30) + 2.1, 'sisiJ'],
  [T(31), 'antre'], [T(32) + 1.4, 'dua'], [T(33), 'atas'], [T(34), 'papan'], [T(36), 'sisiA'], [T(37), 'tangan'], [T(38), 'dua'], [T(39), 'sisiA'], [T(40), 'sisiJ'], [T(40) + 1.8, 'bawah'], [T(41), 'otsR', 1], [T(42), 'dua', 1], [T(42) + 1.4, 'tangan'], [T(43), 'sisiJ'], [T(43) + 1.3, 'akhir'],
];
const shotAt = t => { let i = 0; while (i < SHOTS.length - 1 && t >= SHOTS[i + 1][0]) i++; return i; };
const still = (i, t) => { const [k, n] = SHOTS[i], [fov, p, look] = CAM[n], e = 0.06 * (1 - Math.exp(-Math.max(0, t - k) * 0.45)); return { fov, p: p.map((v, j) => lerp(v, look[j], e)), look }; };
const GL = 0.32;
const gliding = t => { const i = shotAt(t); return i > 0 && !SHOTS[i][2] && t - SHOTS[i][0] < GL; };
const camAt = t => {
  const i = shotAt(t); let c = still(i, t);
  if (gliding(t)) { const a = still(i - 1, SHOTS[i][0]), e = smooth((t - SHOTS[i][0]) / GL); c = { fov: lerp(a.fov, c.fov, e), p: a.p.map((v, j) => lerp(v, c.p[j], e)), look: a.look.map((v, j) => lerp(v, c.look[j], e)) }; }
  camera.fov = c.fov; camera.updateProjectionMatrix(); camera.position.set(...c.p); camera.lookAt(...c.look); FOCUS.value = Math.hypot(c.p[0] - c.look[0], c.p[1] - c.look[1], c.p[2] - c.look[2]); camera.updateMatrixWorld();
  const X = c.look[0] > 15 ? HX : 0; sun.position.set(X + 4.6, 7.4, 4.8); sun.target.position.set(X, 0, -2); sun.target.updateMatrixWorld();
};

// ---------- pasca: garis tepi dari kedalaman ----------
const FOCUS = { value: 3 };
const rt = new THREE.WebGLRenderTarget(WW, HH, { samples: 4, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(WW, HH) });
const post = new THREE.ShaderMaterial({
  uniforms: { focus: FOCUS, tC: { value: rt.texture }, tD: { value: rt.depthTexture }, res: { value: new THREE.Vector2(WW, HH) } },
  vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `uniform sampler2D tC, tD; uniform vec2 res; uniform float focus; varying vec2 v;
    float zz(vec2 u){ float d=texture2D(tD,u).x; return (0.1*200.)/(200.-d*(200.-0.1)); }
    void main(){
      vec3 col=texture2D(tC,v).rgb;
      float blurR=clamp(abs(1./focus-1./zz(v))*26.-1.2,0.,8.)*res.y/1280.;
      if(blurR>0.5){ vec3 acc=col; for(int i=1;i<40;i++){ float fi=float(i), a=fi*2.39996, rr=sqrt(fi/40.)*blurR; acc+=texture2D(tC,v+vec2(cos(a),sin(a))*rr/res).rgb; } col=acc/40.; } vec2 px=vec2(res.y/1280.*1.6)/res;
      float z=zz(v), i0=1./z;
      float e=abs(1./zz(v+vec2(px.x,0.))+1./zz(v-vec2(px.x,0.))-2.*i0);
      e=max(e,abs(1./zz(v+vec2(0.,px.y))+1./zz(v-vec2(0.,px.y))-2.*i0));
      e=max(e,abs(1./zz(v+px)+1./zz(v-px)-2.*i0));
      e=max(e,abs(1./zz(v+px*vec2(1.,-1.))+1./zz(v-px*vec2(1.,-1.))-2.*i0));
      float line=smoothstep(.006,.014,e*z)*(1.-smoothstep(7.,16.,z))*(1.-smoothstep(.8,3.5,blurR));
      float l=dot(col,vec3(.299,.587,.114)); col=max(mix(vec3(l),col,1.12),0.);
      col=mix(col,vec3(.012,.006,.004),line*.92);
      gl_FragColor=vec4(pow(col,vec3(1./2.2)),1.);
    }`,
});
const pScene = new THREE.Scene(), pCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); pScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));
const [outC, out] = cnv(WW, HH);
const draw = () => { renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.render(pScene, pCam); };

// ---------- caption pendek (satu kata disorot) + penanda hari ----------
const HOT = /(ikhlas|toilet|mules|gopek|lima|ribu|kurang|kardus|minimal|harga|penjaga|kembalian)/i;
const CAPS = [];
for (const l of LN) { const w = l.words; for (let i = 0; i < w.length;) { const g = [w[i]]; let j = i + 1; while (j < w.length && g.length < 3 && !/[,.!?]$/.test(g[g.length - 1][0]) && g.map(x => x[0]).join(' ').length + w[j][0].length < 19) g.push(w[j++]); CAPS.push({ t0: g[0][1], t1: j < w.length ? w[j][1] : l.t1, w: g.map(x => x[0]) }); i = j; } }
const TAGS = [[T(2), 'SATU JAM SEBELUMNYA'], [T(20), 'ANTREAN PANJANG']];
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
