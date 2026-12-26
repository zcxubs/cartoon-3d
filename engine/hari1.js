// Video "Hari Pertama Raka". Timeline: film/hari1-lines.json.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { drawChar, CW, CH, OY, FOOT, RAKA, RT, WARGA1, WARGA2, DEDI, REST, lerpArm } from './schar4.js';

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
const BX = (w, h, d, mat, x, y, z, parent) => { const r = Math.min(0.022, Math.min(w, h, d) * 0.3); return add(geos[[w, h, d]] ||= new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent); };
const CY = (r, h, mat, x, y, z, parent, rt = r, seg = 28) => add(new THREE.CylinderGeometry(rt, r, h, seg), mat, x, y, z, parent);
const SP = (r, mat, x, y, z, parent) => add(new THREE.SphereGeometry(r, 12, 9), mat, x, y, z, parent);
const tube = (pts, r, mat, parent) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 48, r, 10), mat, 0, 0, 0, parent);
const lathe = (prof, mat, x, y, z, parent) => add(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(...p)), 36), mat, x, y, z, parent);
const textPlane = (w, h, lines, bg, fg, x, y, z, parent) => { const t = tx((g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(12, 12, W - 24, H - 24); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach(([s, px], i) => { g.font = `${px}px AntonF, Impact, sans-serif`; g.fillText(s, W / 2, H * (i + 1) / (lines.length + 1), W - 50); }); }, 512, Math.round(512 * h / w)); return add(new THREE.PlaneGeometry(w, h), STD({ map: t, roughness: 0.6, side: THREE.DoubleSide }), x, y, z, parent); };

// ---------- langit + awan ----------
const skyT = tx((g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2f7fe0'); gr.addColorStop(0.3, '#5fabf2'); gr.addColorStop(0.47, '#bfe3fb'); gr.addColorStop(0.52, '#e8f4fb'); gr.addColorStop(1, '#b9a58a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 150; i++) { const cx = rnd() * w, cy = h * R(0.2, 0.46), s = R(8, 24); for (let k = 0; k < 16; k++) { const x = cx + R(-2.6, 2.6) * s, y = cy + R(-0.35, 0.35) * s, r = R(0.45, 1) * s; const c = g.createRadialGradient(x, y - r * 0.3, r * 0.2, x, y, r); c.addColorStop(0, 'rgba(255,255,255,0.95)'); c.addColorStop(0.75, 'rgba(240,247,255,0.7)'); c.addColorStop(1, 'rgba(240,247,255,0)'); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
}, 4096, 2048);
const sky = add(new THREE.SphereGeometry(90, 48, 32), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false }), 0, 0, 0); sky.castShadow = false;
{ const e = new THREE.Scene(); e.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide })));  }

// ---------- cahaya: matahari hangat, langit biru, pantulan tanah ----------
const hemi = new THREE.HemisphereLight('#dcecff', '#d9bfa0', 1.55); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff3da', 1.9); sun.position.set(4.6, 7.4, 4.8); sun.target.position.set(0, 0, -3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 11, bottom: -9, near: 1, far: 30 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.018; sun.shadow.radius = 4; scene.add(sun, sun.target);
const fill = new THREE.DirectionalLight('#bcd4ff', 0.25); fill.position.set(-6, 4, 3); scene.add(fill);


// ---------- tanaman ----------
const leafGeo = (() => { const g = new THREE.PlaneGeometry(1, 1, 3, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getY(i) + 0.5, x = p.getX(i), w = Math.pow(Math.max(0, Math.sin(u * PI)), 0.7) * 0.46; p.setXYZ(i, x * w * 2 * 0.5, u, -0.32 * u * u + Math.abs(x) * w * 0.55); } g.computeVertexNormals(); return g; })();
const leafM = c => M(c, 0.5, { side: THREE.DoubleSide, emissive: new THREE.Color(c).multiplyScalar(0.12) });
const greens = ['#4aa83c', '#63bf3f', '#368c36', '#7fca48'];
const leaf = (x, y, z, len, yaw, tilt, col, parent) => { const l = add(leafGeo, leafM(col), x, y, z, parent); l.scale.set(len * 0.95, len, len); l.rotation.set(tilt, yaw, 0, 'YXZ'); return l; };
const plant = (x, y, z, s, n, parent) => { for (let i = 0; i < n; i++) leaf(x, y + i * 0.008 * s, z, R(0.18, 0.34) * s, i * 2.4, R(0.25, 1.25), greens[i % 4], parent); };
const pot = (x, y, z, s, parent, col = '#d86f3e') => { lathe([[0, 0], [0.09, 0], [0.11, 0.02], [0.15, 0.22], [0.175, 0.23], [0.175, 0.27], [0.14, 0.27], [0.13, 0.245], [0, 0.245]], M(col, 0.6), x, y, z, parent).scale.setScalar(s); plant(x, y + 0.24 * s, z, s, 28, parent); if (rnd() < 0.5) for (let i = 0; i < 6; i++) SP(0.024 * s, M(pick(['#ff5f7a', '#ffd23f', '#ffffff']), 0.5), x + R(-0.12, 0.12) * s, y + R(0.34, 0.52) * s, z + R(-0.1, 0.12) * s, parent); };
const tree = (x, z, s) => { CY(0.14 * s, 2.6 * s, M('#80563a', 0.95), x, 1.3 * s, z, scene, 0.08 * s); const d = new THREE.Object3D(), c = new THREE.Color(), n = 900, im = new THREE.InstancedMesh(leafGeo, leafM('#57ad3c').clone(), n); im.material.color.set('#ffffff'); im.material.emissive.set('#132a0c'); const C = []; for (let k = 0; k < 8; k++) C.push([x + R(-1, 1) * s, (2.9 + R(-0.5, 0.9)) * s, z + R(-0.6, 0.6) * s, R(0.55, 0.85) * s]); for (const [a, b, cc, r] of C) SP(r * 0.42, M('#368232', 0.95), a, b, cc); for (let i = 0; i < n; i++) { const [a, b, cc, r] = C[i % 8], u = rnd() * 2 - 1, an = rnd() * 7, q = Math.sqrt(1 - u * u); d.position.set(a + q * Math.cos(an) * r, b + u * r, cc + q * Math.sin(an) * r); d.rotation.set(R(-1.2, 1.2), R(0, 7), R(-1, 1)); d.scale.setScalar(R(0.24, 0.4) * s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, c.set(pick(greens))); } im.castShadow = im.receiveShadow = true; scene.add(im); };

// ---------- genteng ----------
const tileGeo = (() => { const g = new THREE.CylinderGeometry(0.07, 0.078, 0.27, 4, 1, true, -PI / 2, PI); g.rotateX(PI / 2); return g; })();
const roof = (w, len, pitch, x, y, z, parent) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.x = pitch; (parent || scene).add(g); const nx = Math.round(w / 0.14), nz = Math.ceil(len / 0.22), im = new THREE.InstancedMesh(tileGeo, M('#ffffff', 0.55, { side: THREE.DoubleSide }), nx * nz), d = new THREE.Object3D(), c = new THREE.Color(); let n = 0; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { d.position.set(-w / 2 + 0.07 + i * 0.14, 0.025 + 0.006 * (j % 2), -j * 0.22 - 0.1); d.rotation.x = 0.05; d.updateMatrix(); im.setMatrixAt(n, d.matrix); im.setColorAt(n++, c.set(pick(['#e4532c', '#d94a26']))); } im.castShadow = im.receiveShadow = true; g.add(im); BX(w, 0.04, nz * 0.22, M('#8a4a30', 0.9), 0, -0.01, -nz * 0.11, g); BX(w + 0.04, 0.09, 0.05, M('#f5efe2', 0.6), 0, -0.02, 0.03, g); };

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
const [n_] = [0];
for (const [n, u, o] of [['InterB', './node_modules/@fontsource/inter/files/inter-latin-900-normal.woff2', { weight: '900' }]]) try { const f = new FontFace(n, `url(${u})`, o); await f.load(); document.fonts.add(f); } catch (e) {}
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = u => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); };
const back = u => 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2);
const group = (x = 0, y = 0, z = 0, parent = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

// tulisan satu baris, selalu muat di dalam bingkai
const sign = (w, h, text, bg, fg, x, y, z, parent) => { const W = 768, H = Math.round(768 * h / w), t = tx(g => { g.fillStyle = bg; g.fillRect(0, 0, W, H); const b = Math.max(3, H * 0.05); g.strokeStyle = fg; g.lineWidth = b; g.strokeRect(b, b, W - b * 2, H - b * 2); let px = H * 0.56; g.font = `${px}px AntonF, Impact, sans-serif`; const m = g.measureText(text).width; if (m > W * 0.84) { px *= W * 0.84 / m; g.font = `${px}px AntonF, Impact, sans-serif`; } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const mt = g.measureText(text); g.fillText(text, W / 2, H / 2 + (mt.actualBoundingBoxAscent - mt.actualBoundingBoxDescent) / 2); }, W, H); return add(new THREE.PlaneGeometry(w, h), STD({ map: t }), x, y, z, parent); };
const flat = (w, d, col, x, y, z) => { const m = add(new THREE.PlaneGeometry(w, d), M(col), x, y, z); m.rotation.x = -PI / 2; m.castShadow = false; return m; };
const tiles = (X, cols, x0, z0, nx, nz, sx, sz) => { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(sx - 0.012, 0.05, sz - 0.012), M('#ffffff'), nx * nz), d = new THREE.Object3D(), c = new THREE.Color(); let n = 0; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { d.position.set(X + x0 + i * sx, -0.026, z0 + j * sz); d.updateMatrix(); im.setMatrixAt(n, d.matrix); im.setColorAt(n++, c.set(pick(cols))); } im.receiveShadow = true; scene.add(im); };
const glowT = tx((g, w, h) => { const c = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); c.addColorStop(0, 'rgba(255,230,160,0.9)'); c.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = c; g.fillRect(0, 0, w, h); }, 128, 128);
const glow = (s, x, y, z) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending })); m.position.set(x, y, z); m.scale.set(s, s, 1); scene.add(m); return m; };
// motor tampak samping (depan = +x)
const motorSamping = (parent, col = '#2a3f78') => { const g = group(0, 0, 0, parent), c = M(col), blk = M('#1d1f22'), chr = M('#cfd6dc'), wheels = [];
  for (const x of [-0.55, 0.55]) { const w = group(x, 0.24, 0, g); add(new THREE.TorusGeometry(0.19, 0.055, 14, 32), blk, 0, 0, 0, w); add(new THREE.TorusGeometry(0.11, 0.016, 8, 28), chr, 0, 0, 0, w); for (let k = 0; k < 3; k++) BX(0.27, 0.016, 0.02, chr, 0, 0, 0, w).rotation.z = k * PI / 3; wheels.push(w); }
  SP(0.17, c, -0.3, 0.45, 0, g).scale.set(1.9, 0.8, 0.6); SP(0.15, c, 0.2, 0.5, 0, g).scale.set(1.4, 0.85, 0.65); BX(0.85, 0.08, 0.18, blk, -0.2, 0.6, 0, g); BX(0.32, 0.18, 0.16, M('#5d646b'), 0, 0.3, 0, g);
  tube([[0.55, 0.26, 0.08], [0.42, 0.75, 0.05], [0.36, 0.92, 0]], 0.028, chr, g); tube([[0.3, 0.92, 0.05], [0.38, 0.93, 0]], 0.018, blk, g); SP(0.07, M('#fff8d8'), 0.5, 0.75, 0, g); tube([[-0.05, 0.22, 0.09], [-0.7, 0.28, 0.09]], 0.035, chr, g);
  return { g, wheels }; };

// ---------- karakter 2D ----------
const PX = 1021, FPS = 30, OX0 = 90, TINT = new THREE.Color('#ffffff');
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
const A = (e, h) => ({ e, h });
const chest = A([235, 890], [90, 850]), ulur = A([270, 895], [300, 815]), show = A([300, 835], [285, 690]), up = A([330, 700], [340, 540]), hip = A([300, 870], [150, 960]), hold = A([240, 890], [75, 880]), lapA = A([250, 900], [105, 975]), ear = A([350, 800], [215, 640]), wave = A([340, 660], [420, 470]), behind = A([205, 900], [60, 990]), mouthA = A([270, 850], [45, 745]), pocket = A([300, 900], [170, 1010]), wipe = A([290, 880], [250, 900]);

// ---------- orang latar (tekstur dipakai bersama supaya ringan) ----------
const PALS = ['#e8503c', '#2f8fd8', '#35a860', '#e8b02c', '#7544c4', '#d8641c', '#3f6a8a', '#c8587a', '#5d6e3c', '#8a4f2a', '#e9e4d8', '#2a2a34'], SKINS = ['#ecc89c', '#d9a675', '#c98f62', '#b9825a', '#eec19a'];
const LOOKS = Array.from({ length: 16 }, (_, i) => { const L = { skin: SKINS[i % 5], shirt: PALS[(i * 5 + 1) % 12], neck: '#3a2a2a', pants: ['#3b3b44', '#3c5f93', '#4a3a30', '#2f6a52'][i % 4] };
  if (i % 3 === 0) { L.hijab = PALS[(i * 7 + 3) % 12]; L.flowers = i % 2 ? '#ffe0a0' : undefined; } else { L.hair = ['#22130d', '#1a1210', '#9a9aa2'][i % 7 === 5 ? 2 : i % 2]; if (i % 4 === 1) L.cap = PALS[(i * 3 + 2) % 12]; if (i % 4 === 2) { L.collar = '#ffffff'; delete L.neck; L.neck = '#3a2a2a'; } if (i % 5 === 1) L.stache = true; if (i % 5 === 2) L.glasses = true; }
  return L; });
const exCache = {};
const exTex = (li, S) => exCache[li + JSON.stringify(S)] ||= (() => { const [c, g] = cnv(CW, CH); drawChar(g, LOOKS[li], S); const [d, h] = cnv(450, 865); h.drawImage(c, 0, 0, 450, 865); const t = new THREE.CanvasTexture(d); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
const exGeo = (() => { const w = CW / PX, h = CH / PX, g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2 - (OY + CH - FOOT - 29) / PX, 0); return g; })();
const extras = [];
const POSE = { diam: {}, lirik: { turn: 0.55, eyes: 'males' }, kiri: { turn: -0.55 }, ngobrol: { turn: 0.5, mouth: 'open', eyes: 'happy', armR: A([300, 835], [285, 690]) }, dengar: { turn: -0.5, mouth: 'smile' }, tidur: { eyes: 'merem', mouth: 'o' }, hp: { eyes: 'males', turn: -0.2, armL: hold, armR: hold, phone: 'ok' }, pegang: { armR: A([330, 640], [300, 330]) }, jual: { mouth: 'open', armL: A([260, 870], [150, 920]), armR: A([260, 870], [150, 920]) }, lambai: { eyes: 'happy', mouth: 'open', armR: A([340, 660], [420, 470]) }, tas: { turn: 0.5, armL: REST, armR: REST, bag: 1 } };
const extra = (li, pose, x, y, z, o = {}) => { const S = { eyes: 'dot', mouth: 'flat', armL: REST, armR: REST, ...POSE[pose], ...o.S };
  const mat = new THREE.MeshBasicMaterial({ map: exTex(li, S), alphaTest: 0.5, side: THREE.DoubleSide, fog: false });
  const m = new THREE.Mesh(exGeo, mat); m.position.set(x, y, z); m.castShadow = true; m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: mat.map, alphaTest: 0.5, side: THREE.DoubleSide }); scene.add(m);
  const e = { m, x, y, z, li, S, ...o }; if (o.walk) e.frames = [exTex(li, { ...S, walk: 0.9, walkAmt: 1 }), exTex(li, { ...S, walk: 0.9 + PI, walkAmt: 1 })]; extras.push(e); return e; };
const poseExtras = t => { for (const e of extras) { if (e.when) e.m.visible = e.when(t); if (e.walk) { const [a, b, v] = e.walk, L = b - a, u = (((e.x - a + v * t) % L) + L) % L; e.m.position.x = a + u; e.m.material.map = e.frames[Math.floor(t * 7 + e.li) % 2]; e.m.customDepthMaterial.map = e.m.material.map; e.m.position.y = e.y + Math.abs(Math.sin(t * 11 + e.li)) * 0.025; } if (e.rel) e.m.position.x = e.x + e.rel(t); e.m.rotation.y = Math.atan2(camera.position.x - e.m.position.x, camera.position.z - e.m.position.z); } };

// ---------- benda pendukung ----------
const roda = (x, y, z, r, parent) => { add(new THREE.TorusGeometry(r, r * 0.16, 8, 24), M('#2a2d32'), x, y, z, parent); for (let k = 0; k < 2; k++) BX(r * 1.8, 0.012, 0.012, M('#cfd6dc'), x, y, z, parent).rotation.z = k * PI / 2; };
const gerobak = (x, z, text, col, parent = scene, lampu) => { const g = group(x, 0, z, parent); BX(0.95, 0.42, 0.42, M(col), 0, 0.58, 0, g); BX(1.0, 0.05, 0.48, M('#c98a4a'), 0, 0.82, 0, g); BX(0.82, 0.34, 0.3, M('#bfe0ea'), 0, 1.02, -0.02, g); for (const a of [-0.45, 0.45]) CY(0.014, 0.75, M('#5d646b'), a, 1.2, 0.1, g); BX(1.08, 0.06, 0.55, M(col), 0, 1.6, 0, g); sign(0.9, 0.17, text, '#fff4d8', '#a81d14', 0, 0.6, 0.216, g); roda(-0.32, 0.2, 0.22, 0.18, g); roda(0.32, 0.2, 0.22, 0.18, g); for (let i = 0; i < 6; i++) SP(0.055, M(['#e8b02c', '#c8741c', '#f4f2ea'][i % 3]), -0.3 + i * 0.12, 0.92, 0.14, g); if (lampu) { SP(0.05, M('#fff2b0', 0.3, { emissive: '#ffe08a', emissiveIntensity: 1.4 }), 0, 1.5, 0.15, g); glow(0.9, x, 1.5, z + 0.2); } return g; };
const tenda = (x, z, text, col) => { for (const a of [-0.8, 0.8]) CY(0.025, 1.8, M('#8a9098'), x + a, 0.9, z); BX(1.8, 0.06, 0.8, M(col), x, 1.82, z - 0.1).rotation.x = 0.15; sign(1.6, 0.5, text, col, '#ffffff', x, 1.45, z + 0.12); BX(1.4, 0.05, 0.4, M('#c98a4a'), x, 0.62, z + 0.1); BX(1.4, 0.55, 0.05, M('#e8e2d2'), x, 0.31, z + 0.28); glow(1.1, x, 1.0, z + 0.3); };
const koper = (x, z, col, s = 1) => { BX(0.28 * s, 0.4 * s, 0.14 * s, M(col), x, 0.22 * s, z); tube([[x - 0.07 * s, 0.42 * s, z], [x - 0.07 * s, 0.54 * s, z], [x + 0.07 * s, 0.54 * s, z], [x + 0.07 * s, 0.42 * s, z]], 0.008, M('#3a4048')); };
const kotak = (x, y, z, s) => { BX(0.3 * s, 0.22 * s, 0.24 * s, M('#cf9c5e'), x, y + 0.11 * s, z); BX(0.31 * s, 0.03 * s, 0.25 * s, M('#d8342a'), x, y + 0.11 * s, z); };
const ayam = (x, z, ry) => { const g = group(x, 0, z); g.rotation.y = ry; SP(0.09, M('#f4ead0'), 0, 0.14, 0, g).scale.set(1.3, 1, 0.9); SP(0.05, M('#f4ead0'), 0.11, 0.25, 0, g); add(new THREE.ConeGeometry(0.018, 0.045, 8), M('#f29a2e'), 0.17, 0.25, 0, g).rotation.z = -PI / 2; SP(0.022, M('#d8342a'), 0.11, 0.31, 0, g); for (const a of [-0.03, 0.04]) CY(0.007, 0.09, M('#f29a2e'), a, 0.045, 0, g); add(new THREE.ConeGeometry(0.05, 0.13, 10), M('#c9a05a'), -0.13, 0.2, 0, g).rotation.z = 0.9; };
const tiangListrik = (x, z) => { CY(0.045, 3.4, M('#6a5a48'), x, 1.7, z); BX(0.6, 0.05, 0.05, M('#3a4048'), x, 3.2, z); };
const rumah = (x, z, col, atap) => { BX(1.7, 1.4, 0.3, M(col), x, 0.7, z); BX(0.4, 0.95, 0.04, M('#5a3a22'), x - 0.4, 0.48, z + 0.17); BX(0.55, 0.45, 0.04, M('#35506e'), x + 0.35, 0.8, z + 0.17); BX(0.57, 0.03, 0.05, M('#f6efe0'), x + 0.35, 0.8, z + 0.19); roof(1.9, 0.8, 0.5, x, 1.45, z + 0.35); };


const [YARD, KOR, KLS, KTN, KMR, TGA] = [0, 300, 340, 380, 420, 460];
const zona = () => scene.children.length;

Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, far: 160 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.mapSize.set(2048, 2048);
// seragam untuk orang latar
for (let i = 0; i < 16; i++) { const cewek = i % 2 === 0; LOOKS[i] = { skin: SKINS[i % 5], shirt: '#f6f6f1', neck: '#c9ccd2', collar: '#ffffff', pants: '#8b929c', sma: true, ...(cewek ? { rok: '#8b929c', ...(i % 6 === 4 ? { hair: '#22130d', long: true } : { hijab: '#f4f4f0' }) } : { hair: ['#22130d', '#1a1210'][i % 4 === 1 ? 0 : 1], ...(i % 5 === 3 ? { glasses: true } : {}) }) }; }
LOOKS[16] = { skin: '#d9a675', shirt: '#8a5a2a', stripes: '#e8b02c', collar: '#c9a05a', pants: '#3b3b44', hair: '#1a1210', glasses: true, stache: true };
LOOKS[17] = { skin: '#eec19a', shirt: '#c8842c', flowers: '#ffe8b0', pants: '#4a3a30', hijab: '#2f6a52', glasses: true };
const mur = (x, z, pose, i, o = {}) => extra(i % 16, pose, x, o.y || 0, z, { S: { bag: i % 3 === 0 ? 1 : 0, ...o.S } });
const jendela = (x, y, z, w, h, parent) => { BX(w + 0.08, h + 0.08, 0.04, M('#f6efe0'), x, y, z, parent); BX(w, h, 0.02, M('#35506e'), x, y, z + 0.022, parent); BX(0.03, h, 0.012, M('#f6efe0'), x, y, z + 0.036, parent); BX(w, 0.03, 0.012, M('#f6efe0'), x, y, z + 0.036, parent); };
const tiangBendera = (x, z) => { BX(0.9, 0.18, 0.9, M('#cfcac2'), x, 0.09, z); CY(0.035, 5.2, M('#dfe4e8'), x, 2.6, z); SP(0.07, M('#e8c25a'), x, 5.24, z); BX(1.0, 0.33, 0.02, M('#d8241c'), x + 0.52, 4.98, z); BX(1.0, 0.33, 0.02, M('#f8f8f4'), x + 0.52, 4.65, z); };
const semak = (x, z, s = 1) => { for (let k = 0; k < 4; k++) SP(0.2 * s, M(['#3f8f3a', '#2f7a34', '#4fa040'][k % 3]), x + (k - 1.5) * 0.22 * s, 0.14 * s, z + (k % 2) * 0.08); };
const bangku = (x, z, ry = 0) => { const g = group(x, 0, z); g.rotation.y = ry; g.userData.h = 1; BX(1.2, 0.06, 0.34, M('#8a5a34'), 0, 0.42, 0, g); BX(1.2, 0.22, 0.05, M('#8a5a34'), 0, 0.68, -0.17, g); for (const a of [-0.5, 0.5]) BX(0.07, 0.4, 0.3, M('#3a4048'), a, 0.2, 0, g); };

// ---------- halaman, gedung, gerbang ----------
{ const X = YARD, FH = 3.3;
  const dinding = M('#f4ead2'), aksen = M('#1f7a5a'), lis = M('#ffffff'), kaca = M('#33536e'), pintu = M('#2a6f57'), besi = M('#2a3340');
  // deretan batang tegak (pagar/railing) sekali gambar
  const jeruji = (list, r, h, mat, parent = scene) => { const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(r, r, h, 6), mat, list.length), d = new THREE.Object3D(); list.forEach((p, i) => { d.position.set(...p); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.castShadow = true; parent.add(im); };
  // ---- tanah, halaman, jalan ----
  flat(240, 240, '#8d9a7c', X, -0.12, -20);
  tiles(X, ['#cbc7bf', '#c3beb4', '#d2cec5'], -29.5, -37, 60, 52, 1, 1); flat(60, 52, '#b4afa5', X, -0.008, -11.5);
  flat(140, 1.8, '#c9c4ba', X, -0.02, 15.6); flat(140, 8, '#575c65', X, -0.02, 20.5); for (let x = -60; x < 60; x += 3) flat(1.4, 0.16, '#f4f2ea', X + x, -0.01, 20.5);
  // ---- blok kelas bertingkat: muka di z lokal 0, koridor ke +z ----
  const blok = (px, pz, ry, w, lantai, kelas, r0 = -w / 2, r1 = w / 2) => { const g = group(px, 0, pz); g.rotation.y = ry; g.updateMatrixWorld(true);
    const n = Math.floor(w / 3.6), sw = w / n, posts = [], H = lantai * FH;
    BX(w, H, 6, dinding, 0, H / 2, -3, g);
    for (let l = 0; l < lantai; l++) { const y = l * FH;
      for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * sw;
        BX(1.1, 2.3, 0.05, pintu, x - 0.95, y + 1.15, 0.02, g); SP(0.04, M('#e8c25a'), x - 0.55, y + 1.1, 0.07, g);
        BX(1.75, 1.25, 0.04, lis, x + 0.62, y + 1.65, 0.02, g); BX(1.63, 1.13, 0.02, kaca, x + 0.62, y + 1.65, 0.05, g); for (const a of [-0.28, 0.28]) BX(0.04, 1.13, 0.02, lis, x + 0.62 + a, y + 1.65, 0.07, g); BX(1.63, 0.04, 0.02, lis, x + 0.62, y + 1.85, 0.07, g);
        sign(0.8, 0.26, ['X', 'X', 'XI', 'XII'][l] + ' - ' + (i % 9 + 1), '#ffffff', '#1d2a38', x - 0.95, y + 2.6, 0.06, g); }
      if (l) { BX(w, 0.22, 2.3, lis, 0, y - 0.11, 1.15, g); BX(r1 - r0, 0.32, 0.1, aksen, (r0 + r1) / 2, y + 0.05, 2.3, g); BX(r1 - r0, 0.08, 0.1, lis, (r0 + r1) / 2, y + 0.95, 2.3, g); for (let x = r0 + 0.1; x < r1; x += 0.28) posts.push([x, y + 0.56, 2.3]); }
      for (let i = 0; i <= n; i++) BX(0.24, FH, 0.24, lis, -w / 2 + i * sw, y + FH / 2, 2.2, g); }
    jeruji(posts, 0.022, 0.74, aksen, g); for (const x of [r0, r1]) BX(0.24, H, 0.24, lis, x, H / 2, 2.2, g);
    BX(w, 0.35, 2.5, aksen, 0, H + 0.05, 1.15, g); BX(w, 0.04, 2.3, lis, 0, H - 0.14, 1.1, g); roof(w + 0.6, 9, 0.24, 0, H + 0.3, 2.7, g);
    return g; };
  // bentuk U menyambung: koridor belakang dan sayap bertemu di sudut pada tiap lantai
  const belakang = blok(X, -32, 0, 48, 4, 'XII', -21.8, 21.8), kiri = blok(X - 24, -14.5, PI / 2, 35, 4, 'X', -17.5, 15.3), kanan = blok(X + 24, -14.5, -PI / 2, 35, 4, 'XI', -15.3, 17.5);
  for (const s of [-1, 1]) { BX(6, 4 * FH, 6, dinding, X + s * 27, 2 * FH, -35); BX(6, 0.35, 6, aksen, X + s * 27, 4 * FH + 0.05, -35); roof(6.6, 9, 0.24, X + s * 27.1, 4 * FH + 0.3, -29.4); }
  // ---- gedung utama di tengah ----
  { const H = 4 * FH, z = -28.6; BX(12, H + 1.8, 2.6, M('#fff6e2'), X, (H + 1.8) / 2, z); BX(12.6, 0.4, 3.2, aksen, X, H + 1.95, z); roof(13, 6, 0.42, X, H + 2.2, z + 1.9);
    for (const x of [-6.2, -3.6, 3.6, 6.2]) BX(0.6, H + 1.8, 0.5, aksen, X + x, (H + 1.8) / 2, z + 1.4);
    for (let l = 1; l < 4; l++) for (const x of [-2.4, -0.8, 0.8, 2.4]) jendela(X + x, l * FH + 1.5, z + 1.32, 1.2, 1.5);
    sign(9.6, 1.15, 'SMA NEGERI 1 NUSANTARA', '#135c43', '#ffffff', X, H + 0.75, z + 1.72);
    const jam = group(X, H + 1.62, z + 1.74); add(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 32), M('#f4f2ea'), 0, 0, 0, jam).rotation.x = PI / 2; BX(0.2, 0.03, 0.01, M('#111'), 0.09, 0, 0.04, jam); BX(0.025, 0.25, 0.01, M('#111'), 0, 0.12, 0.04, jam);
    BX(6.4, 0.3, 2.2, aksen, X, 3.0, z + 2.2); for (const x of [-2.9, 2.9]) CY(0.14, 2.9, lis, X + x, 1.45, z + 3.0); BX(4.6, 2.7, 0.06, kaca, X, 1.35, z + 1.33); for (const x of [-1.15, 0, 1.15]) BX(0.08, 2.7, 0.08, lis, X + x, 1.35, z + 1.38);
    for (let i = 0; i < 3; i++) BX(7.4 - i * 0.5, 0.14, 2.8 - i * 0.6, M('#d9d5cc'), X, 0.07 + i * 0.14, z + 2.5 - i * 0.3); }
  // ---- lapangan ----
  flat(24, 30, '#b8503c', X, 0.002, -10.5); flat(20, 26, '#2f8a68', X, 0.006, -10.5);
  for (const [w, d, x, z] of [[18, 0.12, 0, -12], [18, 0.12, 0, 12], [0.12, 24, -9, 0], [0.12, 24, 9, 0], [18, 0.12, 0, 0]]) flat(w, d, '#ffffff', X + x, 0.012, -10.5 + z);
  for (const [r, c, x, z] of [[2.4, '#ffffff', 0, 0], [3.4, '#ffd23f', 0, -12], [3.4, '#ffd23f', 0, 12]]) { const o = add(new THREE.TorusGeometry(r, 0.06, 6, 48, z ? PI : PI * 2), M(c), X + x, 0.016, -10.5 + z); o.rotation.x = z < 0 ? PI / 2 : -PI / 2; }
  for (const s of [-1, 1]) { const x = X + s * 10.6; CY(0.1, 3.4, besi, x, 1.7, -10.5); BX(0.1, 1.2, 1.9, lis, x - s * 0.5, 3.5, -10.5); add(new THREE.TorusGeometry(0.34, 0.035, 8, 24), M('#e8641c'), x - s * 0.95, 3.1, -10.5).rotation.x = PI / 2; BX(0.55, 0.08, 0.08, besi, x - s * 0.25, 3.35, -10.5); }
  // tiang bendera + mimbar upacara
  BX(5, 0.35, 2.4, M('#d9d5cc'), X - 6, 0.17, -24.3); BX(2.2, 0.2, 2.2, M('#cfcac2'), X, 0.1, -24.3); CY(0.08, 10, M('#dfe4e8'), X, 5, -24.3); SP(0.14, M('#e8c25a'), X, 10.1, -24.3); BX(2.1, 0.7, 0.04, M('#d8241c'), X + 1.1, 9.55, -24.3); BX(2.1, 0.7, 0.04, M('#f8f8f4'), X + 1.1, 8.85, -24.3);
  // ---- depan: gerbang, pagar, pos satpam, parkir, musala ----
  for (const s of [-1, 1]) { BX(1.1, 4.4, 1.1, M('#135c43'), X + s * 4.6, 2.2, 14); BX(1.35, 0.25, 1.35, lis, X + s * 4.6, 4.5, 14); SP(0.24, M('#fff2b0', 0.3, { emissive: '#ffe08a' }), X + s * 4.6, 4.85, 14); }
  BX(10.4, 1.1, 0.4, M('#135c43'), X, 5.0, 14); sign(10, 0.95, 'SMA NEGERI 1 NUSANTARA', '#135c43', '#ffd23f', X, 5.0, 14.22);
  { const posts = []; for (const s of [-1, 1]) { for (let x = 5.3; x < 30; x += 0.24) posts.push([X + s * x, 1.35, 14]); BX(25, 0.1, 0.08, besi, X + s * 17.6, 1.95, 14); BX(25, 0.6, 0.45, M('#f4ead2'), X + s * 17.6, 0.3, 14); for (let x = 5.6; x < 31; x += 4) BX(0.5, 2.3, 0.5, M('#135c43'), X + s * x, 1.15, 14);
      for (let x = 0; x < 3.4; x += 0.24) posts.push([X + s * (4.1 - 0.06), 1.15, 14 - 0.6 - x]); BX(0.08, 0.1, 3.5, besi, X + s * 4.04, 1.85, 11.7); } jeruji(posts, 0.025, 1.5, besi); }
  BX(2.6, 2.6, 2.2, M('#f4ead2'), X + 7.6, 1.3, 11.6); BX(3.1, 0.22, 2.7, M('#c8342c'), X + 7.6, 2.72, 11.6); jendela(X + 7.6, 1.55, 12.72, 1.7, 0.95); sign(1.9, 0.34, 'POS SATPAM', '#ffffff', '#1d2a38', X + 7.6, 2.35, 12.73);
  for (const [z, ry] of [[6.2, PI / 2], [10.4, -PI / 2]]) for (let i = 0; i < 11; i++) { const m = motorSamping(scene, ['#2a3f78', '#c8342c', '#1d1f22', '#2f7f74', '#d9d9de'][(i + (z > 8 ? 2 : 0)) % 5]); m.g.position.set(X - 23 + i * 1.15, 0, z); m.g.scale.setScalar(1.15); m.g.rotation.y = ry; }
  for (const x of [-23.6, -18, -11.4]) for (const z of [5.2, 11.4]) CY(0.07, 2.6, besi, X + x, 1.3, z); BX(13, 0.12, 6.8, M('#3f7fa8'), X - 17.5, 2.65, 8.3); sign(3, 0.55, 'PARKIR SISWA', '#ffd23f', '#1d2a38', X - 13, 2.4, 11.75);
  BX(7, 3.4, 5, M('#eef4ea'), X + 19, 1.7, 7.5); BX(7.4, 0.3, 5.4, aksen, X + 19, 3.55, 7.5); SP(1.5, M('#2fa07a', 0.3), X + 19, 3.9, 7.5); CY(0.03, 0.8, M('#e8c25a'), X + 19, 5.6, 7.5); for (const x of [-2.2, 0, 2.2]) { BX(1.3, 2.1, 0.05, x ? kaca : pintu, X + 19 + x, 1.05, 10.02); add(new THREE.CircleGeometry(0.65, 24, 0, PI), x ? kaca : pintu, X + 19 + x, 2.1, 10.04); } sign(3, 0.45, 'MUSALA AL-ILMI', '#135c43', '#ffffff', X + 19, 3.05, 10.05);
  gerobak(X + 9.5, 15.6, 'CILOK - ES TEH', '#d8641c'); gerobak(X - 10, 15.6, 'BAKSO BAKAR', '#c8342c');
  for (const [x, z, s] of [[-27, 4, 1.4], [27, 5, 1.5], [-12.5, 12.4, 1.1], [13, 12.4, 1.1], [-16.5, -2, 1.1], [-16.5, -19, 1.1], [16.5, -2, 1.1], [16.5, -19, 1.1]]) tree(X + x, z, s);
  for (const s of [-1, 1]) for (const z of [-6, -13, -20]) { bangku(X + s * 15.6, z, -s * PI / 2); BX(1.6, 0.45, 0.7, M('#c8584a'), X + s * 15.6, 0.22, z + 3); semak(X + s * 15.6, z + 3, 1.6); }
  // ---- kota Jakarta di sekeliling ----
  { const fasad = ['#9fb4c8', '#c9b9a0', '#8aa6b4', '#d8d2c4', '#b58f7a'].map(c => tx((g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); for (let y = 10; y < h; y += 32) for (let x = 8; x < w; x += 32) { g.fillStyle = rnd() < 0.2 ? '#f6e8b0' : '#48637d'; g.fillRect(x, y, 20, 20); } }, 256, 512));
    const gedung = (x, z, w, h, d) => { const t = fasad[Math.floor(rnd() * 5)]; const m = add(new THREE.BoxGeometry(w, h, d), new THREE.MeshToonMaterial({ gradientMap: ramp, map: t }), X + x, h / 2, z); m.castShadow = false; BX(w * 0.5, 1.2, d * 0.5, M('#8a9098'), X + x, h + 0.6, z); };
    for (let x = -62; x <= 62; x += 9.5) gedung(x + R(-1.5, 1.5), -56 - R(0, 14), R(5.5, 8), R(14, 40), 6);
    for (const s of [-1, 1]) for (let z = -38; z < 18; z += 9) gedung(s * R(40, 48), z, 6, R(8, 26), R(5.5, 8)); }
  // ---- murid ----
  const bebas = ['diam', 'lirik', 'kiri', 'tas', 'hp', 'lambai']; let k = 0;
  // kelompok ngobrol di halaman
  for (const [x, z] of [[-7, -3], [6, -5], [-4, -15], [8, -17], [-12, -9], [12.5, -12], [-8, -21], [4, -21], [-5, 4], [7, 3], [13, 1], [-13, -23], [13, -23], [3, 9], [-7, 10]]) { mur(X + x, z, 'ngobrol', k++); mur(X + x + 1.0, z + 0.05, 'dengar', k++); if (k % 3 === 0) mur(X + x + 2.0, z - 0.3, 'diam', k++); }
  for (let i = 0; i < 26; i++) mur(X + R(-13, 13), R(-25, -7), bebas[i % 6], k++);
  for (const x of [-2.6, -1.4, 1.6, 3.2]) mur(X + x, 16, 'tas', k++);
  // murid di koridor lantai atas
  for (const [g, w, lantai] of [[belakang, 44, 4], [kiri, 35, 4], [kanan, 35, 4]]) for (let l = 1; l < lantai; l++) for (let x = -w / 2 + 2.5; x < w / 2 - 2; x += R(3.5, 6.5)) { const v = new THREE.Vector3(x, 0, 1.6).applyMatrix4(g.matrixWorld); if (g === kiri && l === 2 && v.z > -9) continue; mur(v.x, v.z, bebas[k % 6], k++, { y: l * FH }); if (rnd() < 0.5) { const u = new THREE.Vector3(x + 0.95, 0, 1.55).applyMatrix4(g.matrixWorld); mur(u.x, u.z, 'ngobrol', k++, { y: l * FH }); } }
  extra(16, 'diam', X - 6, 0.35, -24.3); extra(17, 'ngobrol', X - 4.5, 0.35, -24.3); extra(16, 'diam', X + 7.6, 0, 13.0); extra(16, 'jual', X + 9.5, 0, 15.1);
}
// ---------- koridor ----------
{ const X = KOR; flat(30, 20, '#7faa55', X, -0.09, 0); tiles(X, ['#e8e2d2', '#d9d2c0'], -3.5, -1.2, 20, 26, 0.36, 0.36);
  BX(9, 3.0, 0.15, M('#f6ead0'), X, 1.5, -1.35); BX(9, 0.7, 0.03, M('#2f7f8f'), X, 0.35, -1.26);
  for (const x of [-2.6, 0.2, 3.0]) { BX(0.72, 1.85, 0.05, M('#2f7f8f'), X + x - 0.7, 0.93, -1.25); SP(0.03, M('#e8c25a'), X + x - 0.45, 0.95, -1.2); jendela(X + x + 0.35, 1.35, -1.26, 0.95, 0.75); }
  ['X - 1', 'X - 2', 'X - 3'].forEach((n, i) => sign(0.5, 0.18, n, '#ffffff', '#1d2a38', X - 3.3 + i * 2.8, 2.05, -1.23));
  // mading
  BX(1.0, 0.75, 0.04, M('#8a5a34'), X + 1.45, 1.35, -1.25); BX(0.92, 0.67, 0.02, M('#c9a05a'), X + 1.45, 1.35, -1.22); sign(0.6, 0.13, 'MADING', '#ffffff', '#a81d14', X + 1.45, 1.58, -1.2); for (let i = 0; i < 6; i++) BX(0.2, 0.17, 0.006, M(['#f4f2ea', '#ffd23f', '#86dcc4', '#ffab8e'][i % 4]), X + 1.17 + (i % 3) * 0.28, 1.36 - Math.floor(i / 3) * 0.23, -1.205).rotation.z = R(-0.1, 0.1);
  BX(9, 0.12, 2.0, M('#ffffff'), X, 2.75, -0.5); for (const x of [-3.2, -1.1, 1.1, 3.2]) CY(0.07, 2.75, M('#ffffff'), X + x, 1.37, 0.4);
  bangku(X - 1.7, -1.0); pot(X + 2.35, 0, -0.9, 1.0, scene); pot(X - 0.75, 0, -0.95, 0.8, scene, '#3f8fd0'); CY(0.14, 0.42, M('#35a860'), X + 2.8, 0.21, -0.9);
  [[-1.95, 'ngobrol', -0.55], [-1.3, 'dengar', -0.55], [1.35, 'lambai', -0.75], [2.1, 'hp', -0.65], [-2.8, 'diam', -0.3], [3.0, 'tas', -0.2]].forEach(([x, p, z], i) => mur(X + x, z, p, i + 2));
}
// ---------- kelas ----------
{ const X = KLS; flat(20, 20, '#8a6a4a', X, -0.06, 0); tiles(X, ['#d9d2c0', '#cfc6b0'], -3.4, -2.6, 20, 20, 0.36, 0.36);
  BX(7.2, 3.2, 0.12, M('#f1e6c8'), X, 1.6, -2.75); BX(0.12, 3.2, 6, M('#e6d9b8'), X - 3.6, 1.6, 0); BX(0.12, 3.2, 6, M('#e6d9b8'), X + 3.6, 1.6, 0); BX(7.2, 0.6, 0.03, M('#2f7f8f'), X, 0.3, -2.67);
  BX(2.9, 1.15, 0.05, M('#8a9098'), X, 1.6, -2.66); BX(2.78, 1.03, 0.03, M('#f8f8f4'), X, 1.6, -2.62); sign(1.9, 0.26, 'MATEMATIKA', '#f8f8f4', '#1c4f8a', X, 1.9, -2.59); sign(1.6, 0.2, 'f(x) = 2x + 3', '#f8f8f4', '#1d2a38', X - 0.3, 1.55, -2.59); sign(1.2, 0.18, 'PR: hal. 27', '#f8f8f4', '#a81d14', X + 0.55, 1.28, -2.59);
  // foto presiden/wapres diganti lambang polos, jam, poster
  for (const x of [-0.45, 0.45]) { BX(0.4, 0.5, 0.03, M('#8a5a34'), X + x, 2.55, -2.66); BX(0.33, 0.43, 0.02, M('#d8c49a'), X + x, 2.55, -2.63); } SP(0.13, M('#e8b02c'), X, 2.65, -2.66).scale.set(1, 1.2, 0.3);
  const jam = group(X + 2.2, 2.45, -2.66); add(new THREE.CylinderGeometry(0.19, 0.19, 0.03, 32), M('#f4f2ea'), 0, 0, 0, jam).rotation.x = PI / 2; add(new THREE.TorusGeometry(0.19, 0.018, 8, 32), M('#3a4048'), 0, 0, 0.02, jam); BX(0.12, 0.016, 0.008, M('#111'), 0.055, 0, 0.022, jam); BX(0.012, 0.15, 0.008, M('#111'), 0, 0.07, 0.024, jam);
  sign(0.85, 0.5, 'JADWAL PIKET', '#ffd23f', '#1d2a38', X - 2.45, 1.75, -2.66); sign(0.85, 0.3, 'DILARANG RIBUT', '#ffffff', '#a81d14', X + 2.35, 1.65, -2.66);
  for (const z of [-1.2, 0.6]) for (const s of [-1, 1]) { jendela(X, 0, 0, 0.01, 0.01); const g = group(X + s * 3.52, 1.75, z); g.rotation.y = -s * PI / 2; jendela(0, 0, 0, 1.1, 0.9, g); }
  // meja guru
  BX(1.0, 0.06, 0.45, M('#8a5a34'), X - 2.1, 0.75, -1.9); BX(0.95, 0.68, 0.04, M('#a8743c'), X - 2.1, 0.37, -1.7); BX(0.3, 0.08, 0.22, M('#c8342c'), X - 2.25, 0.82, -1.9); CY(0.045, 0.1, M('#2f8fd8'), X - 1.85, 0.83, -1.9);
  // bangku murid (murid duduk di belakang meja)
  let n = 0;
  for (const z of [-0.95, 0.15, 1.25]) for (const x of [-2.2, -0.75, 0.75, 2.2]) { BX(0.92, 0.05, 0.42, M('#c98a4a'), X + x, 0.62, z); BX(0.86, 0.14, 0.03, M('#a8743c'), X + x, 0.52, z + 0.19); for (const a of [-0.41, 0.41]) for (const b of [-0.17, 0.17]) CY(0.018, 0.6, M('#5d646b'), X + x + a, 0.3, z + b); BX(0.16, 0.02, 0.22, M(['#2f8fd8', '#e0483c', '#35a860', '#e8b02c'][n % 4]), X + x - 0.2, 0.66, z + 0.02); BX(0.13, 0.008, 0.19, M('#f4f2ea'), X + x + 0.15, 0.65, z);
    n++; }
}
// ---------- kantin ----------
{ const X = KTN; flat(30, 20, '#9a8a72', X, -0.06, 0); tiles(X, ['#c8775a', '#bd6c50', '#d18366'], -3.4, -1.8, 20, 18, 0.36, 0.36);
  BX(8, 3.0, 0.15, M('#ffe0a8'), X, 1.5, -2.0);
  [['BAKSO MANG UJANG', '#c8342c', -2.4], ['NASI UDUK BU YANI', '#14935a', 0], ['ES & JAJANAN', '#2f6fb0', 2.4]].forEach(([t, c, x], k) => { BX(2.1, 0.85, 0.45, M(c), X + x, 0.43, -1.35); BX(2.2, 0.06, 0.55, M('#c98a4a'), X + x, 0.88, -1.35); sign(1.95, 0.3, t, '#fff4d8', c, X + x, 2.15, -1.85); for (let i = 0; i < 8; i++) BX(0.26, 0.05, 0.5, M(i % 2 ? '#ffffff' : c), X + x - 0.91 + i * 0.26, 2.5, -1.6).rotation.x = 0.35; for (let i = 0; i < 6; i++) CY(0.06, 0.17, M(['#e8b02c', '#e0483c', '#35a860'][i % 3]), X + x - 0.75 + i * 0.3, 1.0, -1.25); extra(k === 1 ? 17 : 16, 'jual', X + x, 0, -1.75); });
  for (const [x, z] of [[-1.9, 0.1], [1.9, 0.1], [-2.3, 1.5], [2.3, 1.5]]) { BX(1.1, 0.06, 0.5, M('#8a5a34'), X + x, 0.66, z); for (const a of [-0.45, 0.45]) CY(0.03, 0.64, M('#5d646b'), X + x + a, 0.33, z); BX(1.1, 0.05, 0.22, M('#c98a4a'), X + x, 0.42, z + 0.45); for (const a of [-0.45, 0.45]) CY(0.02, 0.4, M('#5d646b'), X + x + a, 0.2, z + 0.45); for (const a of [-0.25, 0.25]) { CY(0.09, 0.05, M('#f4f2ea'), X + x + a, 0.72, z); CY(0.04, 0.12, M('#7a3f1a'), X + x + a + 0.17, 0.75, z + 0.05); } }
  [[-2.15, -0.25, 'ngobrol'], [-1.6, -0.25, 'dengar'], [1.6, -0.25, 'ngobrol'], [2.2, -0.25, 'hp']].forEach(([x, z, p], i) => mur(X + x, z, p, i + 3, { y: -0.22, S: { sit: true, bag: 0 } }));
  mur(X - 0.9, -0.75, 'lambai', 9); mur(X + 0.95, -0.7, 'tas', 12);
}
// ---------- plafon ----------
{ const P = (c, w, d, x, y, z) => { const o = add(new THREE.BoxGeometry(w, 0.08, d), new THREE.MeshBasicMaterial({ color: c }), x, y, z); o.castShadow = o.receiveShadow = false; return o; };
  P('#d9d2c0', 9, 1.9, KOR, 2.68, -0.5); P('#d6ceb8', 9, 9, KLS, 3.24, 1.7); P('#e8c890', 9, 7.5, KTN, 3.04, 1.7);
  for (const x of [-1.8, 0, 1.8]) for (const z of [-1.4, 0.8]) P('#fffbe6', 0.9, 0.14, KLS + x, 3.19, z);
  for (const x of [-2, 2]) { P('#fffbe6', 0.9, 0.14, KTN + x, 2.99, -0.4); BX(0.12, 3.1, 7, M('#ffd890'), KTN + x * 1.9, 1.5, 1.5); } }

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
      if(blurR>0.5){ vec3 acc=col; for(int i=1;i<20;i++){ float fi=float(i), a=fi*2.39996, rr=sqrt(fi/20.)*blurR; acc+=texture2D(tC,v+vec2(cos(a),sin(a))*rr/res).rgb; } col=acc/20.; } vec2 px=vec2(res.y/1280.*1.6)/res;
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

// ======================== VIDEO ========================
const DATA = await (await fetch('./film/hari1-lines.json')).json(), LN = DATA.lines, DUR = DATA.duration + 1.8;
const T = i => LN[i].t0;
const lineAt = t => LN.find(l => t >= l.t0 && t < l.t1);
for (const o of [...document.fonts]) void o;

// ---------- kelas XII / X ----------
const papanXII = sign(1.5, 0.42, 'KELAS XII IPA 1', '#c8342c', '#ffffff', KLS - 2.45, 2.55, -2.58), papanX = sign(1.5, 0.42, 'KELAS X - 3', '#135c43', '#ffffff', KLS - 2.45, 2.55, -2.58);
// ---------- kamar Raka ----------
{ const X = KMR; flat(9, 9, '#b98a5a', X, -0.05, 0); tiles(X, ['#c99a68', '#bd8e5e', '#d2a472'], -3, -1.6, 20, 18, 0.32, 0.32);
  BX(7, 3.2, 0.12, M('#a8d8c8'), X, 1.6, -1.75); BX(0.12, 3.2, 6, M('#96c8b8'), X - 2.6, 1.6, 0); BX(0.12, 3.2, 6, M('#96c8b8'), X + 2.6, 1.6, 0);
  jendela(X - 1.75, 1.75, -1.68, 0.8, 0.9); for (const s of [-1, 1]) BX(0.16, 1.15, 0.04, M('#e8a03c'), X - 1.75 + s * 0.5, 1.72, -1.62);
  BX(1.0, 0.28, 1.7, M('#8a5a34'), X - 1.95, 0.14, -0.7); BX(0.95, 0.14, 1.65, M('#e8e8f0'), X - 1.95, 0.35, -0.7); BX(0.96, 0.06, 1.0, M('#3f6fb0'), X - 1.95, 0.44, -0.4); BX(0.6, 0.14, 0.34, M('#ffffff'), X - 1.95, 0.48, -1.3);
  BX(1.0, 2.0, 0.5, M('#c98a4a'), X + 1.9, 1.0, -1.45); BX(0.03, 1.85, 0.02, M('#7a4a24'), X + 1.9, 1.0, -1.19); for (const a of [-0.1, 0.1]) SP(0.035, M('#e8c25a'), X + 1.9 + a, 1.05, -1.18);
  BX(1.0, 2.1, 0.08, M('#8a5a34'), X + 0.6, 1.1, -1.64); BX(0.86, 1.94, 0.03, M('#d8ecf6'), X + 0.6, 1.1, -1.59);
  sign(0.62, 0.42, 'SEMANGAT!', '#ffd23f', '#1d2a38', X - 0.35, 2.3, -1.68); const jam = group(X + 1.9, 2.45, -1.66); add(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 24), M('#ffffff'), 0, 0, 0, jam).rotation.x = PI / 2; BX(0.12, 0.018, 0.01, M('#111'), 0.055, 0, 0.03, jam); BX(0.014, 0.15, 0.01, M('#111'), 0, 0.07, 0.03, jam);
  pot(X - 2.3, 0, 0.5, 0.8, scene, '#3f8fd0'); }
// ---------- tangga sekolah ----------
{ const X = TGA; flat(12, 9, '#b4afa5', X, -0.05, 0); tiles(X, ['#d9d2c0', '#cfc6b0'], -3.6, -1.4, 20, 16, 0.38, 0.38);
  BX(9, 4.4, 0.12, M('#f4ead2'), X, 2.2, -1.5); BX(9, 0.8, 0.03, M('#1f7a5a'), X, 0.4, -1.43);
  for (let i = 0; i < 11; i++) { BX(0.34, 0.17 * (i + 1), 1.1, M('#d9d5cc'), X - 1.5 + i * 0.32, 0.085 * (i + 1), -0.75); BX(0.36, 0.035, 1.13, M('#1f7a5a'), X - 1.5 + i * 0.32, 0.17 * (i + 1), -0.75); CY(0.014, 0.6, M('#1f7a5a'), X - 1.5 + i * 0.32, 0.17 * (i + 1) + 0.3, -1.25); }
  tube([[X - 1.5, 0.78, -1.25], [X + 1.7, 2.47, -1.25]], 0.035, M('#ffffff'));
  sign(0.9, 0.3, 'LANTAI 4  >', '#135c43', '#ffffff', X - 1.9, 2.2, -1.42); jendela(X + 0.4, 3.1, -1.43, 1.2, 0.9); }

// ---------- seberang jalan: ruko ----------
{ const nama = ['FOTOKOPI', 'WARTEG BAHARI', 'ALAT TULIS', 'ES KELAPA', 'PULSA & KUOTA', 'BAKSO SOLO', 'PANGKAS RAMBUT', 'APOTEK', 'TOKO SERAGAM'], warna = ['#e8b02c', '#c8342c', '#2f8fd8', '#35a860', '#7544c4', '#d8641c', '#3f6a8a', '#14935a', '#c8587a'];
  for (let i = 0; i < 13; i++) { const x = -33 + i * 5.5, h = 6 + (i * 37 % 5), c = warna[i % 9]; BX(5.2, h, 3, M(['#f4ead2', '#d8e4ea', '#f0d8c0', '#e4e8d4'][i % 4]), x, h / 2, 29); BX(5.3, 0.2, 3.3, M(c), x, 3.1, 29); sign(4.4, 0.8, nama[i % 9], c, '#ffffff', x, 2.55, 27.42).rotation.y = PI; BX(3.6, 2.0, 0.05, M('#33536e'), x, 1.0, 27.48); for (let y = 4.4; y < h - 0.6; y += 1.8) for (const a of [-1.3, 1.3]) BX(1.5, 1.0, 0.05, M('#33536e'), x + a, y, 27.48); } }

// ---------- tokoh ----------
const SERAGAM = { shirt: '#f6f6f1', pants: '#8b929c', neck: '#c9ccd2', collar: '#ffffff', sma: true };
const L_RAKA = { ...RAKA, ...SERAGAM, nama: 'RAKA' }, L_DIMAS = { ...SERAGAM, skin: '#d29a68', hair: '#2b1a10', jambul: true, nama: 'DIMAS' }, L_SINTA = { ...SERAGAM, skin: '#f2cda2', hijab: '#ffffff', rok: '#8b929c', pin: '#ff6f9c', nama: 'SINTA' };
const L_KK = { ...SERAGAM, skin: '#c98f62', hair: '#1a1210', glasses: true, stubble: true, nama: 'BIMA' }, L_OSIS = { ...SERAGAM, skin: '#e0ac7e', hair: '#22130d', jas: '#1f3f7a', nama: 'OSIS' };
const R_ = actor(L_RAKA), D_ = actor(L_DIMAS), S_ = actor(L_SINTA), K_ = actor(L_KK), O_ = actor(L_OSIS), G_ = actor({ ...LOOKS[17], rok: '#4a3a30', sma: false }), MIR = actor(L_RAKA), HANTU = actor(L_RAKA);
const ALL = [R_, D_, S_, K_, O_, G_, MIR, HANTU];
HANTU.m.material = new THREE.MeshBasicMaterial({ map: HANTU.m.material.map, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide, fog: false }); HANTU.m.castShadow = false;

// ---------- benda kecil ----------
const mic = group(); CY(0.022, 0.2, M('#2a2d32'), 0, -0.04, 0, mic); SP(0.062, M('#9aa2ac'), 0, 0.1, 0, mic);
const uang = textPlane(0.24, 0.13, [['2000', 250]], '#d8d0b0', '#5a5a4a', 0, 0, 0); uang.castShadow = false;
const gelembung = text => { const [c, g] = cnv(640, 220); g.fillStyle = '#fff'; g.strokeStyle = '#1b100b'; g.lineWidth = 12; g.beginPath(); g.roundRect(10, 10, 620, 150, 60); g.fill(); g.stroke(); g.beginPath(); g.moveTo(270, 156); g.lineTo(320, 212); g.lineTo(350, 156); g.fill(); g.stroke(); g.fillRect(272, 140, 78, 18); g.fillStyle = '#c8241c'; g.font = '74px AntonF, Impact'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 320, 88, 580); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, depthWrite: false, fog: false })); scene.add(sp); return sp; };
const bubbles = [gelembung('RAKA PULANG!'), gelembung('PULANG, BRO!'), gelembung('HAI, PULANG!')];
const kilau = [...Array(8)].map(() => { const [c, g] = cnv(64, 64); g.fillStyle = '#ff6f9c'; g.beginPath(); g.moveTo(32, 56); g.bezierCurveTo(-8, 26, 14, -2, 32, 18); g.bezierCurveTo(50, -2, 72, 26, 32, 56); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, fog: false, depthWrite: false })); scene.add(sp); return sp; });
// bola basket, burung, bendera berkibar
const bola = SP(0.17, M('#d8641c'), 0, 0, 0);
const burung = [...Array(7)].map((_, i) => { const g = group(); for (const s of [-1, 1]) { const w = add(new THREE.PlaneGeometry(0.42, 0.11), new THREE.MeshBasicMaterial({ color: '#3a3a44', side: THREE.DoubleSide }), s * 0.21, 0, 0, g); w.castShadow = false; } return g; });

// ---------- orang latar bergerak ----------
const liveEx = (li, frames, x, y, z, o = {}) => { const e = extra(li, 'diam', x, y, z, { S: frames[0], ...o }); e.anim = frames.map(S => exTex(li, { eyes: 'dot', mouth: 'flat', armL: REST, armR: REST, ...S })); e.rate = o.rate || 3; return e; };
const F_NGOBROL = [{ turn: 0.45, mouth: 'open', eyes: 'happy', armR: A([300, 835], [285, 690]) }, { turn: 0.45, mouth: 'smile', eyes: 'happy', armR: A([290, 860], [250, 760]) }];
const F_DENGAR = [{ turn: -0.45, mouth: 'smile' }, { turn: -0.45, mouth: 'smile', eyes: 'merem' }, { turn: -0.45, mouth: 'open' }, { turn: -0.45, mouth: 'smile' }];
// murid halaman bawaan set: diberi kedip/gerak
for (const e of extras) { const S = e.S, L = LOOKS[e.li]; const v = S.mouth === 'open' ? { ...S, mouth: 'smile' } : { ...S, eyes: 'merem' }; e.anim = [exTex(e.li, S), exTex(e.li, S), exTex(e.li, S), exTex(e.li, v)]; e.rate = R(2.2, 3.6); e.phase = Math.floor(R(0, 4)); }
const nLama = extras.length;
// pejalan kaki & yang berlarian di halaman
const jalanEx = [];
for (let i = 0; i < 14; i++) { const z = i < 5 ? 15.9 : R(-24, 8), v = (i % 2 ? 1 : -1) * R(0.7, i % 4 === 0 ? 2.6 : 1.2); const e = extra((i * 3 + 1) % 16, 'diam', R(-20, 20), 0, i < 5 ? 15.3 + (i % 2) * 0.9 : z, { walk: [-21, 21, v], S: { turn: v > 0 ? 0.55 : -0.55, eyes: i % 3 ? 'dot' : 'happy', bag: 1 } }); e.lewat = true; jalanEx.push(e); }
// pemain basket
const pemain = [[-5, -13], [4, -8], [1, -16], [-3, -6], [6, -14]].map(([x, z], i) => { const e = liveEx(i * 3 + 1, [{ walk: 0.9, walkAmt: 1, armR: A([330, 640], [300, 420]) }, { walk: 4.04, walkAmt: 1, armR: A([300, 870], [260, 900]) }], x, 0, z, { rate: 6 }); e.main = true; return e; });

// ---------- barisan upacara ----------
const barisan = [];
for (let r = 0; r < 5; r++) for (let c = 0; c < 11; c++) { const x = -7 + c * 1.4 + (r % 2) * 0.35, z = -13 + r * 1.45, li = (r * 5 + c * 3) % 16; if ((r === 0 && (Math.abs(x - 1.3) < 0.8 || Math.abs(x + 1.6) < 0.8)) || (r <= 1 && Math.abs(x - 0.9) < 0.75)) continue;
  const base = { turn: 0, eyes: 'dot', mouth: 'flat', armL: REST, armR: REST };
  const e = extra(li, 'diam', x, 0, z, { S: base }); e.upacara = true; e.tex = { d: exTex(li, base), b: exTex(li, { ...base, back: true }), l1: exTex(li, { ...base, eyes: 'happy', mouth: 'grin' }), l2: exTex(li, { ...base, eyes: 'merem', mouth: 'grin', tilt: 0.1 }), t1: exTex(li, { ...base, eyes: 'happy', mouth: 'grin', armR: (c % 3 ? REST : A([330, 640], [300, 420])) }) }; e.ph = R(0, 6); barisan.push(e); }
// ---------- murid kelas ----------
const kelasEx = [];
{ let n = 0; for (const z of [-0.95, 0.15, 1.25]) for (const x of [-2.2, -0.75, 0.75, 2.2]) { n++; if (z < -0.5 && x > 0) continue; const li = (n * 3) % 16, base = { eyes: ['dot', 'males', 'dot', 'merem'][n % 4], mouth: 'flat', armL: REST, armR: REST, sit: true };
  const e = extra(li, 'diam', KLS + x, -0.22, z - 0.36, { S: base }); e.kelas = true; e.tex = { d: exTex(li, base), a: exTex(li, { ...base, turn: x < 0.7 ? 0.55 : -0.55, eyes: 'melek' }), l: exTex(li, { ...base, eyes: 'happy', mouth: 'grin' }) }; kelasEx.push(e); } }
// koridor & kantin: yang menunjuk sambil ketawa
const tunjuk = [];
const ketawa = (li, x, y, z, s) => { const base = { eyes: 'happy', mouth: 'grin', turn: s * 0.45, armL: REST, armR: REST }; const pt = A([330, 720], [430, 700]); const e = liveEx(li, [{ ...base, [s > 0 ? 'armR' : 'armL']: pt }, { ...base, [s > 0 ? 'armR' : 'armL']: A([330, 740], [420, 760]), tilt: 0.08 }], x, y, z, { rate: 5 }); e.main = true; tunjuk.push(e); return e; };
ketawa(2, KOR - 1.45, 0, -0.55, 1); ketawa(5, KOR + 1.5, 0, -0.55, -1);
ketawa(7, KTN - 1.35, 0, -0.6, 1); ketawa(10, KTN + 1.35, 0, -0.6, -1);
ketawa(4, -17.4, 0, 9.4, -1); ketawa(9, -17.4, 0, 7.4, 1);

// ---------- jadwal ekspresi ----------
const sched = list => t => { const o = { turn: 0, eyes: 'dot', mouth: 'flat', armL: REST, armR: REST }; const prev = { ...o }; let since = { armL: -9, armR: -9 };
  for (const [k, v] of list) { if (t < k - 1e-6) break; for (const a of ['armL', 'armR']) if (v[a] && v[a] !== o[a]) { prev[a] = o[a]; since[a] = k; } Object.assign(o, v); }
  for (const a of ['armL', 'armR']) { const u = (t - since[a]) / 0.12; if (u < 1) o[a] = lerpArm(prev[a], o[a], back(Math.max(0, u))); } return o; };
const raka = sched([
  [0, { eyes: 'males', mouth: 'smirk' }], [T(1), { eyes: 'happy', mouth: 'smile' }],
  [T(2), { eyes: 'merem', mouth: 'smile', armR: A([270, 830], [70, 730]) }], [T(2) + 2.2, { eyes: 'happy', armR: A([300, 870], [150, 960]) }],
  [T(3), { turn: 0.55, eyes: 'dot', mouth: 'flat', armR: REST }], [T(4), { eyes: 'males', mouth: 'smirk', armL: A([300, 870], [150, 960]), armR: A([300, 870], [150, 960]) }], [T(4) + 2.4, { turn: 0, eyes: 'sinis', armR: A([350, 790], [230, 640]), armL: A([300, 870], [150, 960]) }],
  [T(5), { turn: 0, eyes: 'males', mouth: 'smirk', armL: REST, armR: REST }],
  [T(6), { eyes: 'dot', mouth: 'flat' }], [T(6) + 0.9, { eyes: 'wide', mouth: 'o' }], [T(8), { eyes: 'melek', mouth: 'o' }], [T(9), { turn: -0.55, eyes: 'melek', mouth: 'flat' }], [T(9) + 0.8, { turn: 0.55 }], [T(10), { turn: 0, eyes: 'males' }],
  [T(11), { eyes: 'dot', turn: 0.45, mouth: 'flat' }], [T(12), { turn: 0, eyes: 'males', mouth: 'smirk' }], [T(13), { eyes: 'males', mouth: 'smile' }], [T(13) + 1.6, { eyes: 'melek', mouth: 'flat' }], [T(14), { eyes: 'wide', turn: -0.45 }],
  [T(15), { eyes: 'dot', turn: 0 }], [T(16), { eyes: 'males', turn: -0.45, armR: A([300, 835], [285, 690]) }], [T(16) + 1.6, { armR: REST }],
  [T(17), { turn: 0, eyes: 'dot' }], [T(18), { turn: 0.45, eyes: 'melek' }], [T(19), { turn: 0.4, eyes: 'dot' }], [T(19) + 1.6, { eyes: 'melek', mouth: 'o' }], [T(20), { eyes: 'males', mouth: 'flat', turn: 0, armR: A([330, 800], [330, 720]) }], [T(20) + 1.6, { armR: REST, eyes: 'melek' }],
  [T(21), { turn: 0.45, eyes: 'dot', armR: A([300, 835], [285, 690]), mouth: 'open' }], [T(21) + 0.9, { eyes: 'wide', mouth: 'o', armR: REST }],
  [T(22), { turn: 0, eyes: 'dot', mouth: 'flat' }], [T(23), { eyes: 'dot' }], [T(24), { eyes: 'datar', mouth: 'flat' }], [T(24) + 2.6, { eyes: 'merem', mouth: 'wavy' }],
  [T(25), { eyes: 'dot', mouth: 'flat' }], [T(25) + 0.7, { armR: A([250, 870], [80, 800]) }], [T(26), { eyes: 'melek', mouth: 'wavy' }], [T(27), { eyes: 'dot', mouth: 'flat' }], [T(28), { eyes: 'melek' }], [T(28) + 1.4, { eyes: 'wide', mouth: 'o', blush: true }],
  [T(29), { eyes: 'melek', mouth: 'flat' }], [T(30), { eyes: 'happy', mouth: 'smile', blush: false }], [T(31), { eyes: 'dot', mouth: 'flat' }], [T(32), { eyes: 'melek', mouth: 'wavy' }], [T(33), { eyes: 'dot', mouth: 'flat' }], [T(34), { eyes: 'melek', mouth: 'flat' }], [T(34) + 2.0, { eyes: 'jepit', mouth: 'wavy', blush: true }], [T(36), { eyes: 'merem', mouth: 'wavy' }],
  [T(37), { eyes: 'males', mouth: 'flat', blush: false, armR: REST }], [T(39), { eyes: 'sedih', mouth: 'cemberut', tilt: 0.12, turn: 0.2 }],
  [T(41), { eyes: 'melek', mouth: 'flat', tilt: 0, turn: 0 }], [T(42), { turn: -0.45 }], [T(43), { eyes: 'dot' }], [T(45), { eyes: 'melek' }], [T(45) + 1.6, { eyes: 'dot', blush: true, mouth: 'smile' }],
  [T(46), { eyes: 'males', mouth: 'smirk', turn: -0.3 }], [T(46) + 1.6, { eyes: 'happy', mouth: 'grin' }], [T(47), { eyes: 'happy', mouth: 'smile', turn: -0.35 }], [T(47) + 2.8, { eyes: 'melek', mouth: 'o', turn: 0.45, blush: false }], [T(48) + 1.4, { eyes: 'males', mouth: 'flat' }],
  [T(49), { turn: 0, eyes: 'males', mouth: 'flat' }], [T(50) + 0.8, { eyes: 'happy', mouth: 'smile' }], [T(51), { eyes: 'datar', mouth: 'flat' }],
]);
const dimas = sched([[0, { eyes: 'happy', mouth: 'smile', turn: -0.4 }], [T(19), { mouth: 'grin', armL: A([330, 800], [330, 720]) }], [T(20) + 0.8, { armL: A([260, 890], [90, 880]), eyes: 'happy', mouth: 'grin' }], [T(21), { armL: REST }],
  [T(34), { eyes: 'dot', mouth: 'flat', turn: 0 }], [T(34) + 2.0, { eyes: 'happy', mouth: 'grin' }], [T(36), { turn: 0.45, armR: A([330, 700], [420, 660]) }],
  [T(47), { turn: -0.5, eyes: 'happy', mouth: 'grin', armR: REST }], [T(48), { armL: A([330, 820], [350, 760]) }], [T(50), { armL: REST, mouth: 'smile' }]]);
const sinta = sched([[0, { eyes: 'dot', mouth: 'smile' }], [T(27) + 1.0, { eyes: 'happy', mouth: 'smile', turn: 0.2 }], [T(34), { eyes: 'melek', mouth: 'flat' }], [T(34) + 2.0, { eyes: 'happy', mouth: 'open', armR: A([270, 850], [45, 745]) }],
  [T(41), { eyes: 'dot', mouth: 'smile', armR: REST, turn: 0.35 }], [T(42), { armR: A([340, 660], [420, 470]), eyes: 'happy' }], [T(43), { armR: REST }], [T(45), { eyes: 'dot' }], [T(45) + 1.4, { eyes: 'happy' }]]);

// ---------- kamera ----------
const SHOTS = [];
const LIGHT = { pagi: ['#ffffff', '#dcecff', '#d9bfa0', 1.55, '#ffe6c0', 1.9, '#ffffff'], kamar: ['#ffffff', '#fff0d8', '#b08a68', 1.5, '#ffdca8', 1.3, '#fff6ea'],
  siang: ['#ffffff', '#dcecff', '#d9bfa0', 1.55, '#fff3da', 1.9, '#ffffff'], sore: ['#ffb27a', '#ffd9b0', '#a87860', 1.3, '#ff9c5a', 1.8, '#ffe2c4'] };
// shot(waktu, set, cahaya, fov, posisi awal, lihat, opsi {p1, l1, cut})
const shot = (t, set, light, fov, p, look, o = {}) => SHOTS.push({ t, set, light, fov, p, look, ...o });
const v3 = (X, a) => [X + a[0], a[1], a[2]];
const sk = (t, set, light, X, fov, p, look, o = {}) => shot(t, set, light, fov, v3(X, p), v3(X, look), { ...o, p1: o.p1 && v3(X, o.p1), l1: o.l1 && v3(X, o.l1) });
const FZ = -17; // tempat Raka berdiri di lapangan
sk(0, 'gerbang', 'pagi', 0, 40, [1.8, 1.2, 22.8], [0, 1.6, 17.6], { p1: [0.3, 1.25, 21.6] });
sk(T(1), 'gerbang', 'pagi', 0, 62, [-1.6, 0.9, 22.0], [0, 2.6, 14], { p1: [-0.6, 1.1, 22.4] });
sk(T(2), 'kamar', 'kamar', KMR, 36, [-0.2, 1.4, 2.9], [-0.55, 1.2, 0], { cut: true, p1: [-0.4, 1.4, 2.4] });
sk(T(3), 'kamar', 'kamar', KMR, 46, [-0.5, 1.6, 3.6], [0.1, 1.1, -0.5], { cut: true, p1: [-0.2, 1.55, 3.2] });
sk(T(4), 'kamar', 'kamar', KMR, 36, [-0.6, 1.35, 3.0], [0.05, 1.15, -0.4], { p1: [0.1, 1.35, 3.0] });
sk(T(4) + 2.4, 'kamar', 'kamar', KMR, 28, [-0.5, 1.3, 3.2], [-0.45, 1.25, 0], { p1: [-0.5, 1.3, 2.8] });
sk(T(5), 'kamar', 'kamar', KMR, 22, [-0.5, 1.3, 3.2], [-0.5, 1.3, 0], { p1: [-0.5, 1.32, 2.5] });
sk(T(6), 'masuk', 'pagi', 0, 44, [1.2, 1.6, 9.0], [0, 1.5, 13.6], { cut: true, p1: [0.5, 1.5, 9.4] });
sk(T(6) + 0.95, 'masuk', 'pagi', 0, 26, [0.2, 1.3, 9.4], [0, 1.3, 13.4]);
sk(T(7), 'masuk', 'pagi', 0, 66, [0.9, 2.4, 16.8], [0, 2.4, 0], { cut: true, p1: [0.6, 6.0, 17.6], l1: [0, 6.0, -20] });
sk(T(8), 'lihat', 'pagi', 0, 70, [-12, 7, 6], [2, 6, -30], { cut: true, p1: [8, 8, 4], l1: [-4, 6, -30] });
sk(T(9), 'masuk', 'pagi', 0, 34, [-0.8, 1.5, 7.4], [0, 1.3, 11.6], { cut: true, p1: [0.8, 1.5, 7.4] });
sk(T(10), 'masuk', 'pagi', 0, 22, [0, 1.35, 7.6], [0, 1.3, 11.6], { p1: [0, 1.35, 8.2] });
sk(T(11), 'tangga', 'siang', TGA, 50, [-0.6, 1.5, 4.0], [-0.4, 1.4, -0.6], { cut: true, p1: [0.4, 2.1, 3.9], l1: [0.4, 1.9, -0.7] });
sk(T(12), 'kelas12', 'siang', KLS, 52, [-0.7, 2.1, 2.9], [0.6, 1.1, -1.2], { cut: true, p1: [0.3, 1.8, 2.1], l1: [0.75, 1.1, -1.3] });
sk(T(13), 'kelas12', 'siang', KLS, 52, [0.1, 1.75, 1.7], [0.35, 1.15, -1.3], { p1: [0.2, 1.7, 1.4] });
sk(T(14), 'kelas12', 'siang', KLS, 26, [0.0, 1.6, 2.0], [-0.2, 1.25, -1.5], { cut: true, p1: [-0.1, 1.55, 1.6] });
sk(T(15), 'kelas12', 'siang', KLS, 44, [1.5, 1.8, 2.0], [0.4, 1.15, -1.3], { cut: true });
sk(T(16), 'kelas12', 'siang', KLS, 30, [-0.3, 1.6, 1.7], [0.7, 1.25, -1.3], { cut: true, p1: [0.0, 1.55, 1.3] });
sk(T(17), 'kelas10', 'siang', KLS, 52, [-0.5, 2.3, 3.2], [1.1, 0.95, -1.2], { cut: true, p1: [0.1, 2.0, 2.4] });
sk(T(18), 'kelas10', 'siang', KLS, 28, [1.2, 1.55, 1.6], [2.2, 1.1, -1.3], { cut: true, p1: [1.6, 1.5, 1.2] });
sk(T(19), 'kelas10', 'siang', KLS, 61, [1.45, 1.75, 2.3], [1.48, 1.05, -1.3], { cut: true, p1: [1.45, 1.7, 1.9] });
sk(T(20), 'kelas10', 'siang', KLS, 56, [1.45, 1.8, 2.0], [1.48, 1.05, -1.3], { p1: [1.45, 1.6, 1.5] });
sk(T(21), 'kelas10', 'siang', KLS, 60, [1.0, 1.85, 2.4], [1.45, 1.1, -1.3], { cut: true });
sk(T(21) + 1.7, 'kumpul', 'siang', 0, 66, [16, 18, 12], [0, 0, -13], { cut: true, p1: [8, 12, 6] });
sk(T(22), 'upacara', 'siang', 0, 40, [1.6, 1.9, -13.6], [-0.7, 1.15, FZ - 0.6], { cut: true, p1: [-1.6, 1.8, -13.8] });
sk(T(23), 'upacara', 'siang', 0, 26, [0.6, 1.6, -13.0], [-0.7, 1.25, FZ - 0.6], { cut: true, p1: [0.3, 1.55, -13.8] });
sk(T(24), 'barisan', 'siang', 0, 30, [1.4, 1.6, -15.2], [0.9, 1.2, -11.6], { cut: true, p1: [1.1, 1.5, -14.6] });
sk(T(24) + 2.8, 'barisan', 'siang', 0, 42, [1.8, 1.8, -15.6], [0.9, 1.7, -11.6], { p1: [1.8, 2.1, -15.6], l1: [0.9, 2.1, -11.6] });
sk(T(25), 'maju', 'siang', 0, 46, [3.4, 2.2, -19.4], [0.5, 1.15, -14.6], { cut: true, p1: [2.6, 1.8, -19.6], l1: [0.8, 1.2, -16.6] });
sk(T(26), 'depan', 'siang', 0, 58, [1.5, 2.3, -20.6], [0.6, 1.1, -13], { cut: true, p1: [1.3, 2.6, -21], l1: [0.5, 1.2, -11] });
sk(T(26) + 2.0, 'atas', 'siang', 0, 68, [2, 2.0, -6], [-5, 4.0, -30], { cut: true, p1: [-2, 2.2, -8], l1: [-8, 7.5, -30] });
sk(T(27), 'sinta', 'siang', 0, 40, [1.2, 1.6, -16.2], [1.35, 1.2, -13], { cut: true, p1: [1.25, 1.45, -15.6] });
sk(T(28), 'sinta', 'siang', 0, 30, [1.3, 1.45, -16.2], [1.3, 1.25, -13], { p1: [1.3, 1.42, -15.6] });
sk(T(28) + 1.4, 'depan', 'siang', 0, 26, [0.8, 1.4, -13.6], [0.9, 1.3, FZ], { cut: true, p1: [0.85, 1.38, -14.4] });
sk(T(29), 'depan', 'siang', 0, 34, [0.2, 1.4, -13.8], [0.7, 1.2, FZ], { cut: true, p1: [0.5, 1.4, -14.2] });
sk(T(30), 'sinta', 'siang', 0, 30, [1.2, 1.6, -16.0], [1.3, 1.2, -13], { cut: true });
sk(T(31), 'depan', 'siang', 0, 28, [1.8, 1.45, -13.9], [0.9, 1.25, FZ], { cut: true, p1: [1.6, 1.42, -14.3] });
sk(T(32), 'depan', 'siang', 0, 40, [-2.8, 1.8, -13.4], [-0.4, 1.15, FZ - 0.4], { cut: true });
sk(T(33), 'depan', 'siang', 0, 24, [0.9, 1.4, -13.6], [0.9, 1.28, FZ], { cut: true, p1: [0.9, 1.38, -14.6] });
sk(T(34), 'hening', 'siang', 0, 62, [0, 5.2, -23], [0, 0.4, -13], { cut: true, p1: [0, 4.6, -22.4] });
sk(T(34) + 2.0, 'ledak', 'siang', 0, 44, [0.6, 2.2, -19.6], [0, 1.2, -11], { cut: true, p1: [-0.6, 2.0, -18.6] });
sk(T(35), 'ledak', 'siang', 0, 34, [0.3, 1.5, -13.4], [-0.7, 0.9, FZ - 0.6], { cut: true });
sk(T(35) + 1.6, 'guru', 'siang', 0, 26, [2.6, 1.6, -13.2], [3.5, 1.2, -17.4], { cut: true, p1: [2.8, 1.5, -13.8] });
sk(T(36), 'dimas', 'siang', 0, 28, [-0.4, 1.6, -16.6], [-1.6, 1.2, -13], { cut: true, p1: [-1.0, 1.45, -16.0] });
sk(T(37), 'koridor1', 'siang', KOR, 54, [0.9, 1.6, 4.4], [0, 1.2, -0.2], { cut: true, p1: [0.3, 1.55, 3.9] });
sk(T(38), 'koridor', 'siang', KOR, 60, [-0.5, 1.7, 4.2], [0, 1.35, -0.2], { cut: true, p1: [0.2, 1.65, 3.6] });
sk(T(38) + 1.55, 'kantin', 'siang', KTN, 62, [0.5, 1.8, 4.4], [0, 1.3, -0.3], { cut: true, p1: [-0.1, 1.75, 3.8] });
sk(T(38) + 3.0, 'parkir', 'siang', 0, 52, [-10.4, 1.9, 8.6], [-16.4, 1.3, 8.4], { cut: true, p1: [-11.2, 1.8, 8.3] });
sk(T(39), 'pulang', 'sore', 0, 40, [1.6, 1.7, 3.0], [0, 1.2, 8], { cut: true, p1: [1.0, 1.5, 4.2], l1: [0, 1.15, 9.2] });
sk(T(40), 'pulang', 'sore', 0, 62, [-0.6, 1.0, 5.0], [0, 2.2, 14], { cut: true, p1: [-0.6, 1.4, 4.0] });
sk(T(41), 'panggil', 'sore', 0, 34, [0.8, 1.5, 15.8], [0, 1.25, 10.4], { cut: true, p1: [0.4, 1.45, 15.2] });
sk(T(44), 'panggil', 'sore', 0, 30, [-0.9, 1.45, 14.6], [-0.9, 1.2, 9.4], { cut: true, p1: [-0.9, 1.45, 14.0] });
sk(T(45), 'berdua', 'sore', 0, 38, [0, 1.55, 15.4], [-0.45, 1.2, 10.4], { cut: true, p1: [-0.2, 1.5, 14.6] });
sk(T(46), 'berdua', 'sore', 0, 30, [0.6, 1.0, 14.6], [0.0, 0.9, 10.5], { cut: true, p1: [0.4, 1.0, 14.0] });
sk(T(47), 'bertiga', 'sore', 0, 46, [0.1, 1.6, 15.6], [0.05, 1.15, 10.4], { cut: true, p1: [0.1, 1.55, 15.0] });
sk(T(48), 'bertiga', 'sore', 0, 34, [1.3, 1.5, 15.2], [0.5, 1.2, 10.4], { cut: true, p1: [1.0, 1.45, 14.4] });
sk(T(49), 'bertiga', 'sore', 0, 42, [-0.2, 1.5, 15.8], [0.05, 1.2, 10.4], { cut: true, p1: [-0.2, 1.7, 16.6] });
sk(T(50), 'bertiga', 'sore', 0, 50, [0, 2.0, 16.8], [0.05, 1.5, 9], { p1: [0, 5.4, 13.4], l1: [0, 2.6, 0] });
SHOTS.sort((a, b) => a.t - b.t);
const shotAt = t => { let i = 0; while (i < SHOTS.length - 1 && t >= SHOTS[i + 1].t) i++; return i; };
const still = (i, t) => { const s = SHOTS[i], end = i + 1 < SHOTS.length ? SHOTS[i + 1].t : DUR, k = clamp((t - s.t) / Math.max(0.5, end - s.t)), e = k * (2 - k) * 0.7 + k * 0.3;
  let p = s.p.slice(), look = s.look.slice(); if (s.p1) p = p.map((v, j) => lerp(v, s.p1[j], e)); else p = p.map((v, j) => lerp(v, s.look[j], 0.08 * e)); if (s.l1) look = look.map((v, j) => lerp(v, s.l1[j], e));
  return { fov: s.fov, p, look }; };
const GL = 0.3;
const gliding = t => { const i = shotAt(t); return i > 0 && !SHOTS[i].cut && SHOTS[i].set === SHOTS[i - 1].set && t - SHOTS[i].t < GL; };
const camAt = t => {
  const i = shotAt(t), s = SHOTS[i]; let c = still(i, t);
  if (gliding(t)) { const a = still(i - 1, s.t), e = smooth((t - s.t) / GL); c = { fov: lerp(a.fov, c.fov, e), p: a.p.map((v, j) => lerp(v, c.p[j], e)), look: a.look.map((v, j) => lerp(v, c.look[j], e)) }; }
  // guncangan kecil saat bel & ledakan tawa
  const q = (u, a) => t >= u && t < u + 0.6 ? Math.sin((t - u) * 55) * a * (1 - (t - u) / 0.6) : 0, sh = q(T(21) + 0.9, 0.05) + q(T(34) + 2.0, 0.07);
  camera.fov = c.fov; camera.updateProjectionMatrix(); camera.position.set(c.p[0] + sh, c.p[1] + sh * 0.6, c.p[2]); camera.lookAt(...c.look); FOCUS.value = Math.hypot(c.p[0] - c.look[0], c.p[1] - c.look[1], c.p[2] - c.look[2]); camera.updateMatrixWorld();
  const [skc, ht, hb, hi, sc, si, tint] = LIGHT[s.light]; sky.position.copy(camera.position); sky.scale.setScalar(1.8); sky.rotation.y = t * 0.004; sky.material.color.set(skc); scene.fog.color.set(skc); scene.fog.near = 70; scene.fog.far = 210; hemi.color.set(ht); hemi.groundColor.set(hb); hemi.intensity = hi; sun.color.set(sc); sun.intensity = si;
  for (const a of ALL) a.m.material.color.set(tint); for (const e of extras) e.m.material.color.set(tint);
  const X = c.look[0], dalam = X > 200, S = dalam ? 7 : ['kumpul', 'lihat', 'ledak', 'hening', 'depan'].includes(s.set) ? 34 : 12;
  Object.assign(sun.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 1, far: 140 }); sun.shadow.camera.updateProjectionMatrix();
  const cz = dalam ? -1 : c.look[2]; sun.position.set(X + 14, 28, cz + 20); sun.target.position.set(X, 0, cz); sun.target.updateMatrixWorld();
};

// ---------- adegan ----------
const at = (o, x, y, z) => { o.position.set(x, y, z); o.rotation.y = Math.atan2(camera.position.x - x, camera.position.z - z); o.visible = true; };
const mains = [];
const place = (a, S, x, y, z) => { a.set(S); at(a.m, x, y, z); mains.push(a.m); };
const jalan = (t, t0, t1, a, b) => { const u = clamp((t - t0) / (t1 - t0)); return { x: lerp(a[0], b[0], u), z: lerp(a[1], b[1], u), w: u > 0 && u < 1 }; };
const langkah = (S, t, on) => on ? { ...S, walk: Math.round(t * 9 * 4) / 4, walkAmt: 1 } : S;
const UP = ['atas', 'maju', 'depan', 'sinta', 'hening', 'ledak', 'guru', 'dimas', 'upacara', 'barisan'];
function pose(t) {
  const Si = SHOTS[shotAt(t)], set = Si.set, l = lineAt(t); mains.length = 0;
  for (const a of ALL) a.m.visible = false;
  mic.visible = uang.visible = false; bubbles.forEach(b => b.visible = false); kilau.forEach(k => k.visible = false);
  const talk = (S, who) => { if (l && l.who === who) S.mouth = Math.floor((t - l.t0) * 11) % 2 ? 'flat' : 'open'; return S; };
  const rs = talk(raka(t), 'R'), ds = talk(dimas(t), 'D'), ss = talk(sinta(t), 'S');
  const blink = (S, o) => { if (((t + o) % 3.1) < 0.12) S.blink = 1; return S; };
  blink(rs, 0); blink(ds, 1.1); blink(ss, 2.0);
  // latar hidup
  poseExtras(t);
  for (const e of extras) { if (e.anim && !e.walk) { e.m.material.map = e.anim[(Math.floor(t * e.rate) + (e.phase || 0)) % e.anim.length]; e.m.customDepthMaterial.map = e.m.material.map; e.m.position.y = e.y + (e.main ? Math.abs(Math.sin(t * 9 + e.x)) * 0.05 : 0); } e.m.visible = true; }
  const lapangan = UP.includes(set);
  for (const e of extras) {
    if (e.upacara) e.m.visible = lapangan || set === 'kumpul';
    else if (e.kelas) e.m.visible = set === 'kelas12' || set === 'kelas10';
    else if (pemain.includes(e)) e.m.visible = set === 'gerbang' || set === 'masuk' || set === 'lihat';
    else if (e.x < 100 && Math.abs(e.x) < 13 && e.z > -27 && e.z < 5 && e.y < 1) e.m.visible = !lapangan && set !== 'kumpul';
    if (e.lewat && (lapangan || set === 'kumpul') && e.z < 5) e.m.visible = false;
  }
  bola.visible = set === 'gerbang' || set === 'masuk' || set === 'lihat'; { const u = (t * 0.9) % 1, a = pemain[Math.floor(t * 0.9) % 5].m.position, b = pemain[(Math.floor(t * 0.9) + 1) % 5].m.position; bola.position.set(lerp(a.x, b.x, u), 0.9 + Math.sin(u * PI) * 2.2, lerp(a.z, b.z, u)); }
  burung.forEach((g, i) => { const u = (t * 0.035 + i * 0.013) % 1; g.position.set(-30 + u * 60 + (i % 3) * 1.4, 19 + (i % 4) * 0.7, -38 + (i % 2) * 2); g.children.forEach((w, k) => w.rotation.z = (k ? 1 : -1) * Math.sin(t * 9 + i) * 0.5); });
  // barisan: tampak depan/belakang sesuai arah kamera, lalu ketawa
  const lucu = t >= T(34) + 2.0 && t < T(37);
  for (const e of barisan) if (e.m.visible) { let tx = camera.position.z < e.z ? e.tex.d : e.tex.b, dy = 0; if (lucu && camera.position.z < e.z) { tx = [e.tex.l1, e.tex.l2, e.tex.t1][Math.floor(t * 6 + e.ph) % 3]; dy = Math.abs(Math.sin(t * 10 + e.ph)) * 0.09; } e.m.material.map = tx; e.m.customDepthMaterial.map = tx; e.m.position.y = dy; }
  for (const e of kelasEx) { let tx = e.tex.d; if ((set === 'kelas12' && t >= T(14)) || (set === 'kelas10' && t < T(18))) tx = e.tex.a; if (set === 'kelas12' && t >= T(16) + 1.0) tx = e.tex.l; e.m.material.map = tx; e.customDepth = tx; e.m.customDepthMaterial.map = tx; }
  papanXII.visible = set === 'kelas12'; papanX.visible = set === 'kelas10';

  const hand = (o, a, side, dy = 0, z = 0.07) => { const v = a.hand(side, z); o.position.set(v.x, v.y + dy, v.z); o.visible = true; };
  if (set === 'gerbang') { const w = jalan(t, 0, 1.5, [-1.9, 17.6], [0, 17.6]); place(R_, langkah({ ...rs, bag: 1 }, t, w.w), w.x, 0, w.z); }
  if (set === 'kamar') {
    place(R_, rs, KMR - 0.5, 0, 0.0);
    MIR.set({ ...rs, turn: -(rs.turn || 0), armL: rs.armR, armR: rs.armL }); at(MIR.m, KMR + 0.6, 0.12, -1.5); MIR.m.scale.setScalar(0.9);
  }
  if (set === 'masuk') {
    if (t < T(7)) { const w = jalan(t, T(6), T(6) + 0.9, [0, 15.2], [0, 13.4]); place(R_, langkah({ ...rs, bag: 1 }, t, w.w), w.x, 0, w.z); }
    else if (t < T(9)) place(R_, { ...rs, bag: 1, back: true }, 0, 0, 12.2);
    else place(R_, { ...rs, bag: 1 }, 0, 0, 11.6);
  }
  if (set === 'tangga') { const u = clamp((t - T(11)) / (T(12) - T(11))), i = u * 9; place(R_, langkah({ ...rs, bag: 1 }, t, true), TGA - 1.7 + i * 0.32, 0.17 * (i + 1), -0.5); }
  if (set === 'kelas12') {
    if (t < T(12) + 1.3) { const w = jalan(t, T(12), T(12) + 1.3, [2.3, -1.2], [0.75, -1.31]); place(R_, langkah({ ...rs, bag: 1 }, t, w.w), KLS + w.x, 0, w.z); }
    else if (t < T(15) + 0.5) place(R_, { ...rs, sit: true }, KLS + 0.75, -0.22, -1.31);
    else place(R_, rs, KLS + 0.75, lerp(-0.22, 0, smooth((t - T(15) - 0.5) / 0.6)), -1.31);
    if (t >= T(13)) { const w = jalan(t, T(13), T(13) + 1.4, [-2.0, -1.5], [-0.3, -1.5]); const ks = talk({ eyes: t < T(16) ? 'males' : 'sinis', mouth: 'flat', turn: 0.45, armL: REST, armR: t >= T(13) + 1.5 && t < T(14) ? A([330, 760], [500, 720]) : REST }, 'K'); if (t >= T(13) + 1.5 && t < T(14)) ks.armR = A([330, 760 - Math.round(Math.abs(Math.sin(t * 9)) * 3) * 12], [500, 720]); if (t >= T(16) + 1.0) { ks.eyes = 'happy'; ks.mouth = 'grin'; } place(K_, langkah(ks, t, w.w), KLS + w.x, 0, w.z); }
  }
  if (set === 'kelas10') {
    if (t < T(17) + 1.6) { const w = jalan(t, T(17), T(17) + 1.6, [-0.9, -1.25], [0.75, -1.31]); place(R_, langkah({ ...rs, bag: 1 }, t, w.w), KLS + w.x, 0, w.z); }
    else if (t >= T(21)) place(R_, rs, KLS + 0.75, 0, -1.31); else place(R_, { ...rs, sit: true }, KLS + 0.75, -0.22, -1.31);
    place(D_, { ...ds, sit: true }, KLS + 2.2, -0.22, -1.31);
    if (t >= T(20) + 0.2 && t < T(21)) { const a = R_.hand(1, 0.08), b = D_.hand(-1, 0.08), u = smooth((t - T(20) - 0.6) / 0.9); uang.position.lerpVectors(a, b, u); uang.position.y += 0.06 + Math.sin(u * PI) * 0.35; uang.rotation.z = Math.sin(t * 7) * 0.2; uang.visible = true; }
  }
  if (lapangan) {
    const osis = talk({ eyes: 'sinis', mouth: 'smirk', turn: t < T(23) ? Math.round(Math.sin((t - T(22)) * 2.6) * 5) / 10 : 0.4, armL: REST, armR: A([250, 870], [80, 800]) }, 'O');
    if (t >= T(23) && t < T(25)) osis.armL = A([340, 720], [470, 690]);
    const jongkok = t >= T(35) && t < T(37);
    if (t >= T(25)) { osis.armR = REST; osis.turn = 0.3; }
    if (t >= T(34) && t < T(34) + 2.0) { osis.eyes = 'melek'; osis.mouth = 'o'; }
    if (lucu) { osis.eyes = 'merem'; osis.mouth = 'grin'; osis.armL = A([270, 850], [45, 900]); if (jongkok) { osis.sit = true; osis.tilt = 0.12; } }
    place(O_, osis, -0.9, jongkok ? -0.22 + Math.abs(Math.sin(t * 11)) * 0.04 : 0, FZ - 0.6);
    if (t < T(25)) hand(mic, O_, 1, 0.02);
    const guru = { eyes: 'dot', mouth: 'flat', turn: -0.35, armL: REST, armR: REST };
    if (t >= T(35)) { guru.armR = A([330, 640], [130, 560 - (Math.floor(t * 3) % 2) * 40]); guru.eyes = 'merem'; guru.mouth = 'wavy'; }
    place(G_, guru, 3.5, 0, -17.4);
    if (set !== 'barisan' && set !== 'maju' && set !== 'atas') place(S_, ss, 1.35, 0, -13);
    if (set !== 'barisan' && set !== 'maju' && set !== 'atas') place(D_, ds, -1.6, lucu ? Math.abs(Math.sin(t * 9)) * 0.1 : 0, -13);
    if (set === 'atas') { O_.m.visible = G_.m.visible = false; mic.visible = false; }
    if (set === 'dimas') D_.set({ ...ds, turn: 0.45, armR: A([330, 700 + (Math.floor(t * 6) % 2) * 40], [440, 660 + (Math.floor(t * 6) % 2) * 60]) });
    // Raka: di barisan -> maju -> depan
    if (t < T(25)) place(R_, rs, 0.9, 0, -11.55);
    else { const w = jalan(t, T(25), T(25) + 1.0, [0.9, -11.6], [0.9, FZ]); place(R_, langkah({ ...rs, back: set === 'depan' && camera.position.z < FZ }, t, w.w), w.x, 0, w.z); if (t >= T(25) + 0.9) hand(mic, R_, 1, 0.02); }
    if (t >= T(24) + 2.8 && t < T(25)) { const u = clamp((t - T(24) - 2.8) / 1.6); HANTU.set({ eyes: 'merem', mouth: 'o', armL: A([330, 800], [380, 700]), armR: A([330, 800], [380, 700]) }); at(HANTU.m, 0.9 + Math.sin(u * 9) * 0.15, 0.25 + u * 1.5, -11.56); }
    if ((set === 'sinta' && t >= T(27) + 1.0) || (t >= T(28) + 1.4 && t < T(29))) { const c = set === 'sinta' ? [1.35, -13.05] : [0.9, FZ + 0.05]; kilau.forEach((k, i) => { const u = (t * 0.8 + i / 8) % 1; k.position.set(c[0] + (i % 2 ? 1 : -1) * (0.3 + (i % 3) * 0.08) + Math.sin(u * 6 + i) * 0.05, 0.9 + u * 0.95, c[1]); k.scale.setScalar(0.13 * Math.sin(u * PI)); k.visible = true; }); }
  }
  if (set === 'kumpul') place(R_, { eyes: 'dot', mouth: 'flat', armL: REST, armR: REST }, 0.9, 0, -11.55);
  const bubble = (i, x, y, z, t0, s = 1) => { if (t < t0) return; const k = back(clamp((t - t0) / 0.2)); bubbles[i].position.set(x, y + Math.sin(t * 8 + i) * 0.03, z); bubbles[i].scale.set(1.25 * s * k, 0.43 * s * k, 1); bubbles[i].visible = true; };
  if (set === 'koridor1') { const w = jalan(t, T(37), T(38), [-0.5, 0.35], [0.4, 0.35]); place(R_, langkah(rs, t, true), KOR + w.x, 0, w.z); }
  if (set === 'koridor') { place(R_, rs, KOR, 0, 0.35); bubble(0, KOR - 0.55, 2.25, -0.3, T(38) + 0.3, 0.85); bubble(1, KOR + 0.6, 1.95, -0.3, T(38) + 0.8, 0.8); }
  if (set === 'kantin') { place(R_, rs, KTN, 0, 0.3); bubble(2, KTN - 0.5, 2.3, -0.3, T(38) + 1.7, 0.85); bubble(0, KTN + 0.6, 1.95, -0.3, T(38) + 2.1, 0.8); }
  if (set === 'parkir') { place(R_, rs, -16.1, 0, 8.4); bubble(1, -17.2, 2.3, 9.0, T(38) + 3.1, 0.85); bubble(0, -17.2, 2.0, 7.7, T(38) + 3.6, 0.8); }
  if (set === 'pulang') { const w = jalan(t, T(39), T(41) + 0.2, [0, 6.5], [0, 10.4]); place(R_, langkah({ ...rs, bag: 1 }, t, w.w), w.x, 0, w.z); }
  if (set === 'panggil' || set === 'berdua' || set === 'bertiga') {
    const dance = t >= T(46) + 1.4 && t < T(47);
    const r = { ...rs, bag: 1 }; if (t >= T(46) && t < T(46) + 1.4) r.tilt = Math.round(Math.sin((t - T(46)) * 9) * 4) / 40; if (dance) { r.walk = Math.round(t * 14 * 4) / 4; r.walkAmt = 0.55; }
    place(R_, r, 0, dance ? Math.abs(Math.sin(t * 10)) * 0.07 : 0, 10.4);
    if (t >= T(41) + 0.2) { const w = jalan(t, T(44), T(45), [-1.3, 8.8], [-0.95, 10.4]); place(S_, langkah({ ...ss, bag: 1 }, t, w.w), w.x, 0, w.z); }
    if (set === 'bertiga') { const w = jalan(t, T(47) + 2.4, T(47) + 3.2, [3.4, 10.4], [0.98, 10.4]); if (t >= T(47) + 2.4) place(D_, langkah({ ...ds, bag: 1 }, t, w.w), w.x, 0, w.z); }
    if (t >= T(45) + 1.6 && t < T(47)) kilau.forEach((k, i) => { const u = (t * 0.7 + i / 8) % 1; k.position.set(-0.47 + Math.sin(u * 6 + i) * 0.16, 1.2 + u * 0.9, 10.35); k.scale.setScalar(0.11 * Math.sin(u * PI)); k.visible = true; });
  }
  hindari();
}
// orang latar yang menutupi tokoh utama disembunyikan
const _v = new THREE.Vector3(), _w = new THREE.Vector3();
function hindari() {
  const k = Math.tan(camera.fov * PI / 360) * camera.aspect, info = m => { m.getWorldPosition(_v); _v.y += 0.9; const d = _v.distanceTo(camera.position); _v.project(camera); return { x: _v.x, d, hw: 0.3 / (d * k), z: _v.z }; };
  const M_ = mains.filter(m => m !== MIR.m).map(info);
  const dekat = M_.length ? Math.min(...M_.map(a => a.d)) : 0;
  for (const e of extras) if ((e.kelas || e.upacara) && e.m.visible) { const q = info(e.m); if (q.d < dekat - 0.3 && M_.some(a => Math.abs(q.x - a.x) < (q.hw + a.hw) * 1.3)) e.m.visible = false; }
  for (const e of extras) { if (!e.m.visible || e.main && !pemain.includes(e)) continue; const q = info(e.m); if (q.d < 1.6) { e.m.visible = false; continue; } for (const a of M_) if (Math.abs(q.x - a.x) < (q.hw + a.hw) * 0.95 && q.d < a.d + 3 && Math.abs(a.x) < 1.2) { e.m.visible = false; break; } }
}

// ---------- pasca, caption, watermark ----------
const HOT = /(raka|pulang|utang|dimas|sinta|sma|dua|lima|ketawa|berani|ganti|julukan)/i;
const CAPS = [];
for (const l of LN) { const w = l.words; for (let i = 0; i < w.length;) { const g = [w[i]]; let j = i + 1; while (j < w.length && g.length < 3 && !/[,.!?]$/.test(g[g.length - 1][0]) && g.map(x => x[0]).join(' ').length + w[j][0].length < 19) g.push(w[j++]); CAPS.push({ t0: g[0][1], t1: j < w.length ? w[j][1] : l.t1, w: g.map(x => x[0]) }); i = j; } }
const TAGS = [[0.15, 'HARI PERTAMA'], [T(5) + 0.4, '7 MENIT KEMUDIAN'], [T(13), '5 MENIT KEMUDIAN'], [T(28) + 1.4, 'OTAK: OFFLINE'], [T(38), 'JULUKAN BARU'], [T(39), 'JAM PULANG']];
function caption(t) {
  const k = HH / 1280, i = CAPS.findIndex((c, i) => t >= c.t0 && t < (CAPS[i + 1] ? Math.min(CAPS[i + 1].t0, c.t1 + 0.25) : c.t1 + 0.3));
  if (i >= 0) {
    const c = CAPS[i], words = c.w.map(w => w.replace(/[,.]$/, '')); let hot = words.findIndex(w => HOT.test(w)); if (hot < 0) hot = words.length - 1;
    let px = 50 * k; out.font = `900 ${px}px InterB, sans-serif`; const full = out.measureText(words.join(' ')).width; if (full > WW * 0.9) { px *= WW * 0.9 / full; out.font = `900 ${px}px InterB, sans-serif`; }
    let x = WW / 2 - out.measureText(words.join(' ')).width / 2; const y = HH * 0.775;
    out.textAlign = 'left'; out.textBaseline = 'middle'; out.lineJoin = 'round'; out.lineWidth = px * 0.22; out.strokeStyle = '#120a06';
    words.forEach((w, j) => { out.strokeText(w, x, y); out.fillStyle = j === hot ? '#ffe23c' : '#fff'; out.fillText(w, x, y); x += out.measureText(w + ' ').width; });
  }
  const g = TAGS.find(([a]) => t >= a && t < a + 1.6);
  if (g) { const s = back(clamp((t - g[0]) / 0.18)), px = 36 * k; out.save(); out.translate(WW / 2, HH * 0.14); out.scale(s, s); out.font = `900 ${px}px InterB, sans-serif`; const w = out.measureText(g[1]).width + px * 1.2; out.beginPath(); out.roundRect(-w / 2, -px * 0.85, w, px * 1.7, px * 0.35); out.fillStyle = '#e8362c'; out.fill(); out.lineWidth = px * 0.14; out.strokeStyle = '#fff'; out.stroke(); out.fillStyle = '#fff'; out.textAlign = 'center'; out.textBaseline = 'middle'; out.fillText(g[1], 0, px * 0.04); out.restore(); }
  const E = T(51) + 1.9;
  if (t >= E) { const s = back(clamp((t - E) / 0.25)); out.fillStyle = `rgba(8,8,20,${0.4 * clamp((t - E) / 0.5)})`; out.fillRect(0, 0, WW, HH); out.save(); out.translate(WW / 2, HH * 0.3); out.scale(s, s); out.textAlign = 'center'; out.textBaseline = 'middle'; out.lineJoin = 'round'; out.strokeStyle = '#120a06'; for (const [txt, y, px, col] of [['BERSAMBUNG...', 0, 76, '#ffe23c'], ['RAKA JAMAN SMA', 80 * k, 38, '#ffffff']]) { out.font = `900 ${px * k}px InterB, sans-serif`; out.lineWidth = px * k * 0.2; out.strokeText(txt, 0, y); out.fillStyle = col; out.fillText(txt, 0, y); } out.restore(); }
  out.save(); out.globalAlpha = 0.42; out.font = `900 ${27 * k}px InterB, sans-serif`; out.textAlign = 'center'; out.textBaseline = 'middle'; out.lineJoin = 'round'; out.lineWidth = 3 * k; out.strokeStyle = '#000'; out.strokeText('Lakonara', WW / 2, HH * 0.075); out.fillStyle = '#fff'; out.fillText('Lakonara', WW / 2, HH * 0.075); out.restore();
}
window.DUR = DUR;
window.TIMES = i => LN[i].t0;
window.frame = t => {
  const n = gliding(t) ? 5 : 1;
  for (let i = 0; i < n; i++) { const u = t - (i / n) * 0.55 / FPS; camAt(u); pose(u); draw(); out.globalAlpha = 1 / (i + 1); out.drawImage(renderer.domElement, 0, 0); }
  out.globalAlpha = 1; caption(t);
  return outC.toDataURL('image/jpeg', 0.95);
};
window.frame(0); window.ready = true;
