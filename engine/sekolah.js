// Set SMA besar (foto pratinjau). Timeline: film/merantau-lines.json. Lokasi: rumah 0, dapur 30, jalan 60, stasiun 90, gerbong 120, Jakarta 150.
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
const sky = add(new THREE.SphereGeometry(90, 48, 32), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false }), 0, 0, 0); sky.castShadow = false;
{ const e = new THREE.Scene(); e.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide })));  }

// ---------- cahaya: matahari hangat, langit biru, pantulan tanah ----------
const hemi = new THREE.HemisphereLight('#dcecff', '#d9bfa0', 1.55); scene.add(hemi);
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
const tiles = (X, cols, x0, z0, nx, nz, sx, sz) => { const im = new THREE.InstancedMesh(new RoundedBoxGeometry(sx - 0.012, 0.05, sz - 0.012, 2, 0.008), M('#ffffff'), nx * nz), d = new THREE.Object3D(), c = new THREE.Color(); let n = 0; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { d.position.set(X + x0 + i * sx, -0.026, z0 + j * sz); d.updateMatrix(); im.setMatrixAt(n, d.matrix); im.setColorAt(n++, c.set(pick(cols))); } im.receiveShadow = true; scene.add(im); };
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


const [YARD, KOR, KLS, KTN] = [0, 50, 90, 130];
Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, far: 120 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.mapSize.set(4096, 4096);
// seragam untuk orang latar
for (let i = 0; i < 16; i++) { const cewek = i % 2 === 0; LOOKS[i] = { skin: SKINS[i % 5], shirt: '#f6f6f1', neck: '#c9ccd2', collar: '#ffffff', pants: '#8b929c', sma: true, ...(cewek ? (i % 6 === 4 ? { hair: '#22130d', long: true } : { hijab: '#f4f4f0' }) : { hair: ['#22130d', '#1a1210'][i % 4 === 1 ? 0 : 1], ...(i % 5 === 3 ? { glasses: true } : {}) }) }; }
LOOKS[16] = { skin: '#d9a675', shirt: '#8a5a2a', stripes: '#e8b02c', collar: '#c9a05a', pants: '#3b3b44', hair: '#1a1210', glasses: true, stache: true };
LOOKS[17] = { skin: '#eec19a', shirt: '#c8842c', flowers: '#ffe8b0', pants: '#4a3a30', hijab: '#2f6a52', glasses: true };
const mur = (x, z, pose, i, o = {}) => extra(i % 16, pose, x, o.y || 0, z, { S: { bag: i % 3 === 0 ? 1 : 0, ...o.S } });
const jendela = (x, y, z, w, h, parent) => { BX(w + 0.08, h + 0.08, 0.04, M('#f6efe0'), x, y, z, parent); BX(w, h, 0.02, M('#35506e'), x, y, z + 0.022, parent); BX(0.03, h, 0.012, M('#f6efe0'), x, y, z + 0.036, parent); BX(w, 0.03, 0.012, M('#f6efe0'), x, y, z + 0.036, parent); };
const tiangBendera = (x, z) => { BX(0.9, 0.18, 0.9, M('#cfcac2'), x, 0.09, z); CY(0.035, 5.2, M('#dfe4e8'), x, 2.6, z); SP(0.07, M('#e8c25a'), x, 5.24, z); BX(1.0, 0.33, 0.02, M('#d8241c'), x + 0.52, 4.98, z); BX(1.0, 0.33, 0.02, M('#f8f8f4'), x + 0.52, 4.65, z); };
const semak = (x, z, s = 1) => { for (let k = 0; k < 4; k++) SP(0.2 * s, M(['#3f8f3a', '#2f7a34', '#4fa040'][k % 3]), x + (k - 1.5) * 0.22 * s, 0.14 * s, z + (k % 2) * 0.08); };
const bangku = (x, z, ry = 0) => { const g = group(x, 0, z); g.rotation.y = ry; g.userData.h = 1; BX(1.2, 0.06, 0.34, M('#8a5a34'), 0, 0.42, 0, g); BX(1.2, 0.22, 0.05, M('#8a5a34'), 0, 0.68, -0.17, g); for (const a of [-0.5, 0.5]) BX(0.07, 0.4, 0.3, M('#3a4048'), a, 0.2, 0, g); };

// ---------- halaman, gedung, gerbang ----------
const K = 1.75, awalHalaman = scene.children.length;
{ const X = YARD; flat(80, 70, '#7faa55', X, -0.09, -6); tiles(X, ['#cfcac2', '#c4bfb6', '#d6d1c8'], -11.5, -8.0, 47, 27, 0.5, 0.5); flat(23.5, 13.5, '#bdb8ae', X, -0.004, -1.5);
  flat(40, 3.4, '#5d626b', X, -0.03, 7.4); for (let x = -13; x < 13; x += 1.6) flat(0.7, 0.09, '#f4f2ea', X + x, -0.02, 7.4);
  const dinding = M('#f6ead0'), aksen = M('#2f7f8f'), lis = M('#ffffff');
  // satu sayap 2 lantai: dinding di z lokal 0, teras ke arah +z
  const FH = 2.0;
  const sayap = (px, pz, ry, w, label, gap) => { const g = group(px, 0, pz); g.rotation.y = ry; g.updateMatrixWorld(true);
    const n = Math.round(w / 1.45), sw = w / n;
    for (const lantai of [0, 1]) { const y = lantai * FH; BX(w, FH, 1.4, dinding, 0, y + FH / 2, -0.7, g); BX(w + 0.1, 0.14, 1.45, lis, 0, y + FH, 0.65, g); BX(w + 0.1, 0.16, 0.06, aksen, 0, y + FH, 1.38, g);
      for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * sw; BX(0.42, 1.3, 0.03, aksen, x - 0.34, y + 0.67, 0.02, g); SP(0.025, M('#e8c25a'), x - 0.2, y + 0.67, 0.06, g); jendela(x + 0.24, y + 1.05, 0.02, 0.58, 0.62, g); sign(0.4, 0.13, label + (lantai * n + i + 1), '#ffffff', '#1d2a38', x - 0.34, y + 1.55, 0.055, g); }
      for (let i = 0; i <= n; i++) CY(0.06, FH, lis, -w / 2 + i * sw, y + FH / 2, 1.27, g); }
    for (let x = -w / 2; x <= w / 2; x += 0.2) if (!(gap && Math.abs(x - gap) < 0.45)) CY(0.01, 0.44, aksen, x, FH + 0.28, 1.34, g);
    const rail = (a, b) => BX(b - a, 0.05, 0.05, lis, (a + b) / 2, FH + 0.51, 1.34, g); if (gap) { rail(-w / 2, gap - 0.45); rail(gap + 0.45, w / 2); } else rail(-w / 2, w / 2);
    roof(w + 0.3, 2.3, 0.36, 0, FH * 2 + 0.12, 1.55, g);
    return g; };
  // tangga dari halaman ke teras lantai 2 (naik ke arah s)
  const tangga = (x0, z, s) => { const N = 18, dx = 0.16, dy = FH / N; for (let i = 0; i < N; i++) { BX(dx + 0.02, dy * (i + 1), 0.75, M('#d9d2c0'), x0 + s * i * dx, dy * (i + 1) / 2, z); BX(dx + 0.03, 0.04, 0.78, aksen, x0 + s * i * dx, dy * (i + 1), z); if (i % 2 === 0) CY(0.014, 0.55, aksen, x0 + s * i * dx, dy * (i + 1) + 0.28, z + 0.34); } tube([[x0, dy + 0.56, z + 0.34], [x0 + s * (N - 1) * dx, FH + 0.56, z + 0.34]], 0.028, lis); };
  const belakangL = sayap(-6.6, -8.6, 0, 8.6, 'XI-', 2.9), belakangR = sayap(6.6, -8.6, 0, 8.6, 'XII-', -2.9);
  const sisiL = sayap(-11.0, -1.9, PI / 2, 10.8, 'X-'), sisiR = sayap(11.0, -1.9, -PI / 2, 10.8, 'IPS-');
  tangga(-6.4, -6.9, 1); tangga(6.4, -6.9, -1);
  // murid di teras lantai 2
  const atas = (g, x, pose, i) => { const v = new THREE.Vector3(x, 0, 0.95).applyMatrix4(g.matrixWorld); mur(v.x, v.z, pose, i, { y: FH + 0.07 }); };
  [[belakangL, -2.9, 'ngobrol'], [belakangL, -2.35, 'dengar'], [belakangL, -0.2, 'lambai'], [belakangL, 1.4, 'diam'], [belakangR, -1.3, 'lirik'], [belakangR, 0.6, 'ngobrol'], [belakangR, 1.15, 'dengar'], [belakangR, 3.0, 'hp'], [sisiL, -3.4, 'diam'], [sisiL, -1.75, 'ngobrol'], [sisiL, -1.25, 'dengar'], [sisiL, 1.5, 'lambai'], [sisiR, -2.6, 'hp'], [sisiR, 0.9, 'ngobrol'], [sisiR, 1.45, 'dengar'], [sisiR, 3.9, 'diam']].forEach(([g, x, p], i) => atas(g, x, p, i + 2));
  // blok tengah (3 tingkat + atap)
  BX(4.6, 5.6, 1.8, M('#fff4dc'), X, 2.8, -8.0); BX(4.8, 0.2, 2.1, aksen, X, 5.65, -7.95); roof(5.0, 1.9, 0.5, X, 6.05, -7.6);
  BX(1.7, 1.7, 0.05, M('#35506e'), X, 0.85, -7.08); BX(0.05, 1.7, 0.06, lis, X, 0.85, -7.04); BX(2.2, 0.16, 0.8, aksen, X, 1.85, -6.8); for (const x of [-1.0, 1.0]) CY(0.07, 1.8, lis, X + x, 0.9, -6.5);
  for (const y of [2.6, 3.65]) for (const x of [-1.55, -0.52, 0.52, 1.55]) jendela(X + x, y, -7.08, 0.7, 0.72);
  sign(4.0, 0.55, 'SMA NEGERI 1 NUSANTARA', '#1c4f8a', '#ffffff', X, 4.55, -7.06);
  const jam = group(X, 5.15, -7.05); add(new THREE.CylinderGeometry(0.26, 0.26, 0.04, 32), M('#f4f2ea'), 0, 0, 0, jam).rotation.x = PI / 2; BX(0.15, 0.022, 0.01, M('#111'), 0.075, 0, 0.03, jam); BX(0.018, 0.19, 0.01, M('#111'), 0, 0.095, 0.03, jam);
  tiangBendera(X - 1.2, -3.4);
  // lapangan basket
  flat(5.6, 4.4, '#d8743c', X + 4.6, -0.0, -2.9); for (const [w, d, x, z] of [[5.3, 0.05, 0, -2.05], [5.3, 0.05, 0, 2.05], [0.05, 4.1, -2.65, 0], [0.05, 4.1, 2.65, 0], [0.05, 4.1, 0, 0]]) flat(w, d, '#ffffff', X + 4.6 + x, 0.004, -2.9 + z);
  const ring = add(new THREE.TorusGeometry(0.55, 0.025, 8, 32), M('#ffffff'), X + 4.6, 0.01, -2.9); ring.rotation.x = -PI / 2;
  CY(0.05, 2.5, M('#5d646b'), X + 7.4, 1.25, -2.9); BX(0.06, 0.75, 1.1, M('#f4f2ea'), X + 7.3, 2.6, -2.9); add(new THREE.TorusGeometry(0.2, 0.02, 8, 24), M('#e8641c'), X + 7.05, 2.35, -2.9).rotation.x = PI / 2; SP(0.14, M('#d8641c'), X + 5.3, 0.14, -1.8);
  // gerbang + pagar
  for (const x of [-2.3, 2.3]) { BX(0.55, 2.5, 0.55, M('#c8584a'), X + x, 1.25, 4.6); BX(0.68, 0.14, 0.68, lis, X + x, 2.55, 4.6); SP(0.14, M('#fff2b0', 0.3, { emissive: '#ffe08a' }), X + x, 2.75, 4.6); }
  BX(5.2, 0.55, 0.2, M('#1c4f8a'), X, 2.95, 4.6); sign(5.0, 0.45, 'SMA NEGERI 1 NUSANTARA', '#1c4f8a', '#ffd23f', X, 2.95, 4.72);
  for (const s of [-1, 1]) { for (let i = 0; i < 50; i++) CY(0.016, 1.15, M('#2a3340'), X + s * (2.75 + i * 0.2), 0.62, 4.6); for (const y of [0.3, 1.05]) BX(9.9, 0.05, 0.04, M('#2a3340'), X + s * 7.65, y, 4.6); BX(10, 0.2, 0.3, M('#c8584a'), X + s * 7.65, 0.1, 4.6); }
  for (const [x, ry] of [[-2.0, -1.25], [2.0, 1.25]]) { const g = group(X + x, 0, 4.6); g.rotation.y = ry; const dir = x < 0 ? 1 : -1; for (let i = 0; i < 9; i++) CY(0.016, 1.3, M('#2a3340'), dir * i * 0.2, 0.68, 0, g); for (const y of [0.25, 1.2]) BX(1.7, 0.05, 0.04, M('#2a3340'), dir * 0.8, y, 0, g); }
  for (const [x, z, s] of [[-13.8, 3.4, 1.7], [13.8, 3.4, 1.7], [-14, -10, 2.2], [14, -10, 2.2], [0, -13.5, 2.8], [-7.5, -13, 2.5], [7.5, -13, 2.5], [-15, -3, 2], [15, -3, 2]]) tree(X + x, z, s);
  for (const x of [-7.6, -6.2, -4.8, -3.4, 3.4, 4.8, 6.2, 7.6]) semak(X + x, -6.35);
  for (let i = 0; i < 6; i++) { const m = motorSamping(scene, ['#2a3f78', '#c8342c', '#1d1f22', '#2f7f74'][i % 4]); m.g.position.set(X - 7.4, 0, -3.6 + i * 0.75); m.g.scale.setScalar(1.15); m.g.rotation.y = 0.25; m.g.userData.h = 1; }
  sign(1.3, 0.3, 'PARKIR SISWA', '#ffd23f', '#1d2a38', X - 7.4, 1.35, -4.3);
  bangku(X - 4.2, -1.2, 0.3); bangku(X - 3.4, -5.4);
  [[-5.0, -5.0, 'ngobrol'], [-4.5, -5.0, 'dengar'], [-2.8, -4.2, 'lambai'], [1.9, -5.0, 'ngobrol'], [2.4, -5.0, 'dengar'], [3.6, -1.6, 'lambai'], [5.8, -3.6, 'lirik'], [-5.4, 0.4, 'hp'], [-4.4, 1.8, 'ngobrol'], [-3.9, 1.8, 'dengar'], [3.4, 1.4, 'diam'], [4.0, 1.4, 'ngobrol'], [-1.9, 3.2, 'tas'], [3.1, 2.4, 'tas'], [-1.0, -1.0, 'tas'], [1.0, -4.6, 'tas'], [-6.0, 6.0, 'tas'], [3.6, 6.1, 'lambai'], [-2.9, 5.4, 'ngobrol'], [0.3, -6.0, 'diam']].forEach(([x, z, p], i) => mur(X + x, z, p, i + 1));
  extra(16, 'diam', X - 2.0, 0, -3.3); gerobak(X + 6.0, 5.7, 'CILOK - ES TEH', '#d8641c').userData.h = 1; extra(16, 'jual', X + 6.0, 0, 5.25);
}
{ const besar = group(); besar.scale.setScalar(K); const orang = new Set(extras.map(e => e.m));
  for (const o of scene.children.slice(awalHalaman)) { if (o === besar) continue; if (orang.has(o) || o.userData.h) o.position.multiplyScalar(K); else besar.add(o); }
  for (const e of extras) { e.x *= K; e.y *= K; e.z *= K; } }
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
  extra(17, 'ngobrol', X + 1.25, 0, -2.3);
  // bangku murid (murid duduk di belakang meja)
  let n = 0;
  for (const z of [-0.95, 0.15, 1.25]) for (const x of [-2.2, -0.75, 0.75, 2.2]) { BX(0.92, 0.05, 0.42, M('#c98a4a'), X + x, 0.62, z); BX(0.86, 0.14, 0.03, M('#a8743c'), X + x, 0.52, z + 0.19); for (const a of [-0.41, 0.41]) for (const b of [-0.17, 0.17]) CY(0.018, 0.6, M('#5d646b'), X + x + a, 0.3, z + b); BX(0.16, 0.02, 0.22, M(['#2f8fd8', '#e0483c', '#35a860', '#e8b02c'][n % 4]), X + x - 0.2, 0.66, z + 0.02); BX(0.13, 0.008, 0.19, M('#f4f2ea'), X + x + 0.15, 0.65, z);
    if (!(z > 1 && x === 0.75)) mur(X + x, z - 0.36, ['diam', 'lirik', 'kiri', 'tidur', 'dengar', 'hp'][n % 6], n + 1, { y: -0.22, S: { sit: true, bag: 0 } }); n++; }
}
// ---------- kantin ----------
{ const X = KTN; flat(30, 20, '#9a8a72', X, -0.06, 0); tiles(X, ['#c8775a', '#bd6c50', '#d18366'], -3.4, -1.8, 20, 18, 0.36, 0.36);
  BX(8, 3.0, 0.15, M('#ffe0a8'), X, 1.5, -2.0);
  [['BAKSO MANG UJANG', '#c8342c', -2.4], ['NASI UDUK BU YANI', '#14935a', 0], ['ES & JAJANAN', '#2f6fb0', 2.4]].forEach(([t, c, x], k) => { BX(2.1, 0.85, 0.45, M(c), X + x, 0.43, -1.35); BX(2.2, 0.06, 0.55, M('#c98a4a'), X + x, 0.88, -1.35); sign(1.95, 0.3, t, '#fff4d8', c, X + x, 2.15, -1.85); for (let i = 0; i < 8; i++) BX(0.26, 0.05, 0.5, M(i % 2 ? '#ffffff' : c), X + x - 0.91 + i * 0.26, 2.5, -1.6).rotation.x = 0.35; for (let i = 0; i < 6; i++) CY(0.06, 0.17, M(['#e8b02c', '#e0483c', '#35a860'][i % 3]), X + x - 0.75 + i * 0.3, 1.0, -1.25); extra(k === 1 ? 17 : 16, 'jual', X + x, 0, -1.75); });
  for (const [x, z] of [[-1.9, 0.1], [1.9, 0.1], [-2.3, 1.5], [2.3, 1.5]]) { BX(1.1, 0.06, 0.5, M('#8a5a34'), X + x, 0.66, z); for (const a of [-0.45, 0.45]) CY(0.03, 0.64, M('#5d646b'), X + x + a, 0.33, z); BX(1.1, 0.05, 0.22, M('#c98a4a'), X + x, 0.42, z + 0.45); for (const a of [-0.45, 0.45]) CY(0.02, 0.4, M('#5d646b'), X + x + a, 0.2, z + 0.45); for (const a of [-0.25, 0.25]) { CY(0.09, 0.05, M('#f4f2ea'), X + x + a, 0.72, z); CY(0.04, 0.12, M('#7a3f1a'), X + x + a + 0.17, 0.75, z + 0.05); } }
  [[-2.15, -0.25, 'ngobrol'], [-1.6, -0.25, 'dengar'], [1.6, -0.25, 'ngobrol'], [2.2, -0.25, 'hp']].forEach(([x, z, p], i) => mur(X + x, z, p, i + 3, { y: -0.22, S: { sit: true, bag: 0 } }));
  mur(X - 0.9, -0.75, 'lambai', 9); mur(X + 0.95, -0.7, 'tas', 12);
}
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


// ---------- plafon ----------
{ const P = (c, w, d, x, y, z) => { const o = add(new THREE.BoxGeometry(w, 0.08, d), new THREE.MeshBasicMaterial({ color: c }), x, y, z); o.castShadow = o.receiveShadow = false; return o; };
  P('#d9d2c0', 9, 1.9, KOR, 2.68, -0.5); P('#d6ceb8', 9, 9, KLS, 3.24, 1.7); P('#e8c890', 9, 7.5, KTN, 3.04, 1.7);
  for (const x of [-1.8, 0, 1.8]) for (const z of [-1.4, 0.8]) P('#fffbe6', 0.9, 0.14, KLS + x, 3.19, z);
  for (const x of [-2, 2]) { P('#fffbe6', 0.9, 0.14, KTN + x, 2.99, -0.4); BX(0.12, 3.1, 7, M('#ffd890'), KTN + x * 1.9, 1.5, 1.5); } }
// ---------- tokoh ----------
const raka = actor({ ...RAKA, shirt: '#f6f6f1', pants: '#8b929c', neck: '#c9ccd2', collar: '#ffffff', sma: true, nama: 'RAKA' });
const VIEWS = [ // [fov, kamera, lihat, posisi Raka [x, z, y] | null]
  [72, [0.3, 1.7, 5.6], [0, 4.0, -12], [0.45, 2.0]],
  [62, [21, 22, 27], [-1.2, 0, -6], [0, 2.1]],
  [66, [1.8, 1.4, 5.0], [-3.4, 3.4, -10], [0.6, 1.4]],
  [50, [KOR + 1.5, 1.65, 3.9], [KOR - 0.1, 1.15, -0.5], [KOR + 0.1, 0.35]],
  [56, [KLS + 0.9, 2.5, 4.6], [KLS - 0.2, 0.9, -0.9], [KLS + 0.75, 0, 0.89]],
  [62, [KTN - 0.5, 2.0, 6.2], [KTN, 1.05, -0.6], [KTN + 0.1, 0.55]],
  [68, [-9.6, 2.6, -1.6], [-18, 3.3, -3.5], [-16.95, -3.3, 3.62]],
];
window.DUR = VIEWS.length;
window.frame = t => {
  const i = Math.min(VIEWS.length - 1, Math.round(t)), [fov, p, look, r] = VIEWS[i];
  camera.fov = fov; camera.updateProjectionMatrix(); camera.position.set(...p); camera.lookAt(...look); FOCUS.value = r && i !== 1 ? Math.hypot(p[0] - r[0], p[1] - 1.2 - (i !== 4 && r[2] || 0), p[2] - (i === 4 ? r[2] : r[1])) : Math.hypot(p[0] - look[0], p[1] - look[1], p[2] - look[2]); camera.updateMatrixWorld();
  sky.position.copy(camera.position); scene.fog.near = 55; scene.fog.far = 160;
  const X = look[0]; sun.position.set(X + 14, 28, 18); sun.target.position.set(X, 0, -3); sun.target.updateMatrixWorld();
  poseExtras(0);
  if (r) { const sit = i === 4, ry = r[2] !== undefined && !sit ? r[2] : 0.008; raka.m.visible = true; raka.set({ eyes: 'dot', mouth: 'flat', turn: 0, armL: REST, armR: REST, bag: sit ? 0 : 1, sit }); raka.m.position.set(r[0], sit ? -0.22 : ry, sit ? r[2] : r[1]); raka.m.rotation.y = Math.atan2(camera.position.x - r[0], camera.position.z - (sit ? r[2] : r[1])); } else raka.m.visible = false;
  draw(); out.globalAlpha = 1; out.drawImage(renderer.domElement, 0, 0);
  return outC.toDataURL('image/jpeg', 0.95);
};
window.frame(0); window.ready = true;
