// Video "Raka Merantau" part 1. Timeline: film/merantau-lines.json. Lokasi: rumah 0, dapur 30, jalan 60, stasiun 90, gerbong 120, Jakarta 150.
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
const TL = await (await fetch('./film/merantau-lines.json')).json(), LN = TL.lines, DUR = TL.duration + 1.8;
const T = i => LN[i].t0, TE = i => LN[i].t1;
for (const [n, u, o] of [['InterB', './node_modules/@fontsource/inter/files/inter-latin-900-normal.woff2', { weight: '900' }]]) try { const f = new FontFace(n, `url(${u})`, o); await f.load(); document.fonts.add(f); } catch (e) {}
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = u => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); };
const back = u => 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2);
const group = (x = 0, y = 0, z = 0, parent = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
const [HOUSE, KIT, ROAD, STA, CAR, JKT] = [0, 30, 60, 90, 120, 150];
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

// ---------- RUMAH (x=0) ----------
{ const X = HOUSE; flat(40, 40, '#9a8566', X, -0.06, 0); tiles(X, ['#c8775a', '#bd6c50', '#d18366'], -1.9, -1.0, 14, 7, 0.29, 0.29);
  const wall = M('#e9c98a'), trim = M('#f6efe0'), wood = M('#8a5a34');
  BX(4.4, 2.7, 0.2, wall, X, 1.35, -1.25); BX(4.42, 0.5, 0.03, M('#4f8f7f'), X, 0.25, -1.13);
  BX(0.86, 2.0, 0.05, trim, X + 0.95, 1.0, -1.13); BX(0.74, 1.92, 0.04, M('#3f6fa8'), X + 0.95, 0.97, -1.1); SP(0.03, M('#f4c14e'), X + 0.68, 1.0, -1.06);
  BX(0.9, 0.8, 0.05, trim, X - 1.05, 1.45, -1.13); BX(0.8, 0.7, 0.03, M('#35506e'), X - 1.05, 1.45, -1.11); for (const k of [-0.2, 0, 0.2]) BX(0.025, 0.7, 0.02, wood, X - 1.05 + k, 1.45, -1.085);
  BX(4.5, 0.1, 0.12, wood, X, 2.62, -0.3); for (const x of [-2.0, 2.0]) CY(0.05, 2.62, wood, X + x, 1.31, -0.3); roof(4.6, 1.3, 0.3, X, 2.72, -0.1);
  pot(X - 1.65, 0, -0.75, 1.3, scene); pot(X + 1.7, 0, -0.7, 1.1, scene, '#3f8fd0');
  for (const [x, z, s] of [[-3.6, -2.6, 1.3], [3.6, -3.0, 1.5], [-1.6, -5, 1.8], [2.2, -5.5, 1.7]]) tree(X + x, z, s);
}
// sangkar burung kosong
const cage = group(HOUSE - 0.55, 1.9, -0.55);
{ const m = M('#c9a05a'); for (const y of [0, 0.3]) add(new THREE.TorusGeometry(0.17, 0.012, 8, 32), m, 0, y, 0, cage).rotation.x = PI / 2; for (let k = 0; k < 14; k++) { const a = k / 14 * 2 * PI; CY(0.005, 0.3, m, Math.cos(a) * 0.17, 0.15, Math.sin(a) * 0.17, cage); tube([[Math.cos(a) * 0.17, 0.3, Math.sin(a) * 0.17], [Math.cos(a) * 0.11, 0.4, Math.sin(a) * 0.11], [0, 0.43, 0]], 0.005, m, cage); } add(new THREE.CylinderGeometry(0.175, 0.175, 0.02, 32), M('#8a4f2a'), 0, -0.01, 0, cage); CY(0.006, 0.28, m, 0, 0.56, 0, cage); CY(0.008, 0.3, M('#8a4f2a'), 0, 0.09, 0, cage).rotation.z = PI / 2; SP(0.03, M('#f2f2ee'), 0.07, 0.02, 0.05, cage).scale.set(1, 0.5, 1); }
const houseMotor = motorSamping(scene); houseMotor.g.position.set(HOUSE - 0.35, 0, 0.45);
const lap = group(); BX(0.16, 0.1, 0.02, M('#ffd23f'), 0, 0, 0, lap);

// ---------- DAPUR (x=30) ----------
const steam = [];
{ const X = KIT; flat(12, 12, '#7a5a44', X, -0.06, 0); tiles(X, ['#b8a48c', '#c6b29a'], -2.0, -1.6, 14, 14, 0.3, 0.3);
  BX(5, 3.2, 0.1, M('#7fb0a0'), X, 1.6, -1.55); BX(0.1, 3.2, 3, M('#6f9f90'), X - 1.9, 1.6, -0.1); BX(0.1, 3.2, 3, M('#6f9f90'), X + 1.9, 1.6, -0.1);
  BX(0.8, 0.8, 0.05, M('#f6efe0'), X + 0.75, 1.75, -1.48); BX(0.7, 0.7, 0.03, M('#1b2a55'), X + 0.75, 1.75, -1.45); BX(0.02, 0.7, 0.02, M('#f6efe0'), X + 0.75, 1.75, -1.42); SP(0.05, M('#fff6d2', 0.3, { emissive: '#fff6d2' }), X + 0.92, 1.93, -1.4);
  BX(1.2, 0.04, 0.18, M('#8a5a34'), X - 0.8, 1.95, -1.42); for (let i = 0; i < 4; i++) CY(0.07, 0.2, M(['#e0483c', '#e8b02c', '#35a860', '#2f7fd8'][i]), X - 1.25 + i * 0.3, 2.07, -1.42);
  CY(0.004, 0.55, M('#3a4048'), X, 2.65, -0.55); SP(0.07, M('#fff2b0', 0.3, { emissive: '#ffe08a', emissiveIntensity: 1.2 }), X, 2.35, -0.55); glow(0.7, X, 2.35, -0.52);
  // meja masak di depan Ibu
  BX(1.55, 0.06, 0.5, M('#d9d2c2'), X - 0.35, 0.72, -0.3); BX(1.5, 0.68, 0.46, M('#a8653a'), X - 0.35, 0.35, -0.3);
  const wok = group(X - 0.85, 0.75, -0.3); BX(0.4, 0.07, 0.3, M('#3a4048'), 0, 0.035, 0, wok); lathe([[0, 0], [0.1, 0.01], [0.17, 0.07], [0.2, 0.12]], M('#2b2f34', 0.5, { side: THREE.DoubleSide }), 0, 0.075, 0, wok); for (let i = 0; i < 22; i++) BX(0.045, 0.03, 0.03, M(i % 3 ? '#c8741c' : '#d8342a'), R(-0.11, 0.11), R(0.11, 0.135), R(-0.09, 0.09), wok).rotation.y = R(0, 3);
  const plate = (x, f) => { const g = group(X + x, 0.755, -0.22); CY(0.13, 0.015, M('#f4f2ea'), 0, 0.008, 0, g); f(g); };
  plate(-0.3, g => { for (const [a, b] of [[-0.05, -0.02], [0.05, -0.04], [0.0, 0.05]]) SP(0.042, M('#c8241c'), a, 0.05, b, g).scale.set(1, 0.85, 1); });
  plate(0.04, g => { for (let i = 0; i < 26; i++) BX(0.05, 0.022, 0.03, M(i % 4 ? '#a8641c' : '#3f8a3a'), R(-0.07, 0.07), R(0.02, 0.06), R(-0.07, 0.07), g).rotation.y = R(0, 3); });
  plate(0.36, g => { SP(0.09, M('#fbfaf5'), 0, 0.02, 0, g).scale.set(1, 0.7, 1); });
  for (let i = 0; i < 9; i++) { const s = SP(0.04, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.25, depthWrite: false }), 0, 0, 0); s.castShadow = false; steam.push({ s, i, x: X + [-0.85, 0.36, -0.85][i % 3] }); }
}

// ---------- JALAN (x=60) ----------
const ridePack = group(ROAD, 0, 0), rideMotor = motorSamping(ridePack); BX(0.3, 0.24, 0.24, M('#cf9c5e'), -0.82, 0.76, 0, ridePack); BX(0.31, 0.03, 0.25, M('#d8342a'), -0.82, 0.76, 0, ridePack);
{ const X = ROAD; flat(60, 40, '#8a9a5a', X, -0.07, 0); BX(30, 0.04, 1.6, M('#5d626b'), X, -0.045, 0.1); for (let x = -13; x < 13; x += 1.1) BX(0.5, 0.008, 0.07, M('#f4f2ea'), X + x, -0.02, 0.65);
  // sekolah
  BX(2.6, 1.7, 0.3, M('#f4f1e6'), X - 4, 0.85, -2.3); BX(2.62, 0.5, 0.03, M('#c8342c'), X - 4, 0.25, -2.13); roof(2.8, 0.9, 0.45, X - 4, 1.75, -1.9); for (const x of [-0.85, 0, 0.85]) BX(0.45, 0.55, 0.04, M('#35506e'), X - 4 + x, 0.95, -2.12); sign(1.5, 0.22, 'SD NEGERI SUKAMAJU', '#ffffff', '#a81d14', X - 4, 1.45, -2.11);
  CY(0.02, 2.4, M('#cfd6dc'), X - 2.5, 1.2, -2.0); BX(0.4, 0.13, 0.02, M('#d8241c'), X - 2.29, 2.3, -2.0); BX(0.4, 0.13, 0.02, M('#ffffff'), X - 2.29, 2.17, -2.0);
  // lapangan + gawang
  flat(3.4, 2.2, '#5a9a3a', X, -0.04, -2.2); const w = M('#f4f2ea'); for (const x of [-0.9, 0.9]) CY(0.03, 1.1, w, X + x, 0.55, -2.4); BX(1.86, 0.06, 0.06, w, X, 1.1, -2.4); for (let x = -0.75; x < 0.9; x += 0.25) CY(0.004, 1.1, w, X + x, 0.55, -2.55); for (let y = 0.2; y < 1.1; y += 0.22) BX(1.8, 0.008, 0.008, w, X, y, -2.55); SP(0.11, w, X + 0.45, 0.11, -1.9);
  // warung
  const WX = X + 4; BX(1.9, 1.5, 0.4, M('#2f7f74'), WX, 0.75, -2.3); BX(1.7, 0.7, 0.05, M('#153f3a'), WX, 1.0, -2.08); for (let i = 0; i < 9; i++) CY(0.05, 0.2, M(['#e0483c', '#e8b02c', '#35a860', '#2f7fd8'][i % 4]), WX - 0.7 + i * 0.175, 0.95, -2.02); BX(1.9, 0.07, 0.4, M('#c98a4a'), WX, 0.65, -1.95); roof(2.1, 0.8, 0.4, WX, 1.95, -1.85); sign(1.5, 0.28, 'WARUNG BU SARI', '#ffd23f', '#a81d14', WX, 1.55, -2.07);
  for (const [x, z, s] of [[-7, -3.4, 1.4], [-1.9, -3.8, 1.3], [2.1, -3.6, 1.5], [6.3, -3.2, 1.4], [8.5, -4, 1.6]]) tree(X + x, z, s);
  for (let i = 0; i < 14; i++) pot(X - 9 + i * 1.45 + 0.4, 0, -1.05, 0.55, scene, '#8a6a4a');
}

// ---------- STASIUN (x=90) ----------
const train = group(STA, 0, -1.0), WINX = 0.05; let stSign;
{ const X = STA; flat(60, 40, '#8a8578', X, -0.07, 0); tiles(X, ['#cfcac2', '#c2bdb4', '#d8d3ca'], -7, -0.62, 47, 14, 0.3, 0.3); BX(16, 0.02, 0.12, M('#ffd23f'), X, 0.012, -0.55);
  for (const x of [-4.2, -1.9, 1.9, 4.2, 6.5]) CY(0.05, 2.9, M('#2a5f4a'), X + x, 1.45, -0.45);
  BX(15, 0.1, 0.7, M('#2a5f4a'), X, 2.95, -0.3);
  stSign = sign(1.5, 0.28, 'STASIUN SUKAMAJU', '#1c4f8a', '#ffffff', X, 2.62, -0.3);
  BX(1.1, 0.06, 0.3, M('#8a5a34'), X - 2.8, 0.44, 0.0); for (const x of [-3.25, -2.35]) BX(0.06, 0.42, 0.26, M('#5d646b'), X + x, 0.21, 0.0);
  // gerbong: badan dipotong jadi lubang jendela sungguhan
  const body = M('#e8e6de'), stripe = M('#1c6bb0'), dark = M('#16303c');
  for (let k = -3; k <= 3; k++) { const c = group(k * 4.3, 0, 0, train);
    BX(4.1, 1.2, 0.08, body, 0, 0.6, 0, c); BX(4.1, 0.14, 0.02, stripe, 0, 0.98, 0.055, c); BX(4.1, 0.4, 0.08, body, 0, 2.38, 0, c);
    for (const x of [-1.85, -0.62, 0.62, 1.85]) BX(0.4, 1.0, 0.08, body, x, 1.7, 0, c);
    BX(4.1, 2.2, 0.04, dark, 0, 1.35, -0.55, c); BX(4.1, 0.1, 0.7, M('#9aa0a6'), 0, 2.62, -0.25, c);
    for (const x of [-1.4, 1.4]) add(new THREE.TorusGeometry(0.16, 0.06, 10, 20), M('#1d1f22'), x, 0.02, 0.02, c); }
  for (const z of [-1.0, -1.4]) BX(40, 0.04, 0.05, M('#5d646b'), X, -0.04, z);
}

// ---------- DALAM GERBONG (x=120) ----------
const landT = (kind) => { const t = tx((g, w, h) => { const sk = g.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, '#7fc0f4'); sk.addColorStop(0.6, '#dff1fd'); g.fillStyle = sk; g.fillRect(0, 0, w, h);
  if (kind === 1) { for (const [col, y, a] of [['#6f8fb8', 0.55, 190], ['#4f7f6a', 0.68, 130]]) { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= 8; i++) g.lineTo(i * w / 8, h * y - (i % 2 ? a : 0)); g.lineTo(w, h); g.fill(); } }
  g.fillStyle = kind === 1 ? '#5a9a4a' : '#8fcf4a'; g.fillRect(0, h * 0.62, w, h); for (let j = 0; j < 7; j++) { g.fillStyle = j % 2 ? 'rgba(60,120,40,0.45)' : 'rgba(230,220,90,0.35)'; g.fillRect(0, h * (0.64 + j * 0.052), w, h * 0.022); }
  for (let i = 0; i < 16; i++) { const x = (i + 0.5) * w / 16 + R(-20, 20), y = h * 0.62; if (x < 40 || x > w - 40) continue; g.fillStyle = '#6a4a2a'; g.fillRect(x - 3, y - 45, 6, 45); g.fillStyle = pick(['#2f7a34', '#3f8f3a']); g.beginPath(); g.arc(x, y - 55, R(18, 30), 0, 7); g.fill(); } }, 1024, 512); t.wrapS = THREE.RepeatWrapping; return t; };
const lands = [landT(0), landT(1)];
let land;
{ const X = CAR; flat(12, 12, '#5a6068', X, -0.06, 0);
  land = add(new THREE.PlaneGeometry(4.6, 2.3), new THREE.MeshBasicMaterial({ map: lands[0], fog: false }), X, 1.55, -1.15); land.castShadow = false;
  const wall = M('#d9d4c4'), fr = M('#8a9098'), seat = M('#2a5fa8');
  BX(4.6, 0.95, 0.1, wall, X, 0.475, -0.8); BX(4.6, 0.6, 0.1, wall, X, 2.55, -0.8); for (const x of [-1.75, 1.75]) BX(1.1, 1.3, 0.1, wall, X + x, 1.6, -0.8);
  BX(2.45, 0.05, 0.14, fr, X, 0.96, -0.76); BX(2.45, 0.05, 0.14, fr, X, 2.24, -0.76); for (const x of [-1.2, 1.2]) BX(0.05, 1.3, 0.14, fr, X + x, 1.6, -0.76);
  for (const x of [-1.12, 1.12]) BX(0.16, 1.2, 0.05, M('#c8584a'), X + x, 1.62, -0.66);
  BX(3.2, 0.14, 0.42, seat, X, 0.38, -0.5); BX(3.2, 0.5, 0.1, seat, X, 0.75, -0.68); BX(3.2, 0.3, 0.3, M('#5d646b'), X, 0.15, -0.55);
  BX(2.6, 0.04, 0.3, fr, X, 2.45, -0.62); BX(0.5, 0.22, 0.24, M('#6a4a2a'), X - 0.55, 2.58, -0.62); BX(0.42, 0.18, 0.22, M('#3f6a4a'), X + 0.4, 2.56, -0.62);
}
// bekal daun pisang
const bekal = group(), bekalTutup = group(0, 0, 0, bekal), bekalBuka = group(0, 0, 0, bekal);
BX(0.3, 0.1, 0.2, M('#3f8a3a'), 0, 0, 0, bekalTutup); BX(0.31, 0.015, 0.03, M('#c9a05a'), 0, 0.055, 0, bekalTutup);
BX(0.38, 0.02, 0.26, M('#3f8a3a'), 0, -0.04, 0, bekalBuka); SP(0.09, M('#fbfaf5'), -0.06, -0.01, 0, bekalBuka).scale.set(1.1, 0.6, 1); SP(0.045, M('#c8241c'), 0.09, 0.005, 0.03, bekalBuka); for (let i = 0; i < 10; i++) BX(0.035, 0.02, 0.025, M('#a8641c'), R(0.05, 0.15), -0.02, R(-0.08, 0.0), bekalBuka);
// surat: lembar buku tulis, tulisan muncul baris demi baris
const [lc, lg] = cnv(900, 1200); const lt = new THREE.CanvasTexture(lc); lt.colorSpace = THREE.SRGBColorSpace; lt.anisotropy = 16;
const SURAT = [['Ka,', 62], ['Ibu nggak berani ngomong', 62], ['di depan kamu.', 62], ['Takut kamu nggak jadi', 63], ['berangkat.', 63], ['Uang di amplop itu', 64], ['dari burung Bapak.', 64], ['Jangan bilang Bapak', 65], ['kalau kamu tahu.', 65], ['Di sana nggak usah', 66], ['buru-buru sukses.', 66], ['Kalau capek, pulang aja.', 67], ['Nasi di rumah masih ada.', 68]];
let lKey = -1; const drawLetter = t => { const n = SURAT.filter(([, i], k) => t >= T(i) + (SURAT[k - 1]?.[1] === i ? (TE(i) - T(i)) * 0.5 : 0)).length; if (n === lKey) return; lKey = n; lg.fillStyle = '#fbf6e6'; lg.fillRect(0, 0, 900, 1200); lg.strokeStyle = '#a9c8e8'; lg.lineWidth = 3; for (let y = 150; y < 1180; y += 76) { lg.beginPath(); lg.moveTo(0, y + 14); lg.lineTo(900, y + 14); lg.stroke(); } lg.strokeStyle = '#e88a8a'; lg.beginPath(); lg.moveTo(100, 0); lg.lineTo(100, 1200); lg.stroke(); lg.fillStyle = '#23356e'; lg.textBaseline = 'alphabetic'; SURAT.slice(0, n).forEach(([s], k) => { lg.save(); lg.translate(130, 150 + k * 76); lg.rotate((k % 3 - 1) * 0.012); let px = 60; lg.font = `italic ${px}px Lora, serif`; const m = lg.measureText(s).width; if (m > 730) { px *= 730 / m; lg.font = `italic ${px}px Lora, serif`; } lg.fillText(s, 0, 0); lg.restore(); }); lt.needsUpdate = true; };
await document.fonts.load('italic 60px Lora'); drawLetter(0);
const surat = group(CAR, 1.3, 4.0); BX(1.7, 2.6, 0.04, M('#8a5a34'), 0, 0, -0.04, surat); add(new THREE.PlaneGeometry(0.78, 1.04), new THREE.MeshBasicMaterial({ map: lt }), 0, 0, 0, surat); surat.visible = false;

// ---------- JAKARTA (x=150) ----------
const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.006, 0.14, 0.006), new THREE.MeshBasicMaterial({ color: '#bcd4ff', transparent: true, opacity: 0.55 }), 700); scene.add(rain);
const drops = Array.from({ length: 700 }, () => [JKT + R(-4, 4), R(0, 3.6), R(-5, -0.15)]);
{ const X = JKT; flat(60, 50, '#2a2f3a', X, -0.07, 0); tiles(X, ['#4a5060', '#424858', '#525868'], -6, -1.4, 40, 16, 0.3, 0.3); BX(30, 0.03, 2.4, M('#22262e'), X, -0.04, -3.2);
  for (let i = 0; i < 13; i++) { const w = R(1.2, 2.0), h = R(3.5, 9), t = tx((g, W, H) => { g.fillStyle = pick(['#1c2440', '#252d4a', '#2a2440']); g.fillRect(0, 0, W, H); for (let y = 14; y < H - 14; y += 30) for (let x = 12; x < W - 20; x += 28) { g.fillStyle = rnd() < 0.5 ? pick(['#ffd98a', '#fff2c0', '#9fd0ff']) : '#111830'; g.fillRect(x, y, 16, 18); } }, 256, Math.round(256 * h / w)); add(new THREE.BoxGeometry(w, h, 0.4), [0, 1, 2, 3].map(() => M('#1c2440')).concat([new THREE.MeshBasicMaterial({ map: t }), M('#1c2440')]), X - 11 + i * 1.8, h / 2, -6.5 - (i % 3)); }
  for (const x of [-1.6, 1.6, 4.4, -4.4]) { CY(0.035, 2.7, M('#5d646b'), X + x, 1.35, -1.6); SP(0.09, M('#fff2b0', 0.3, { emissive: '#ffe08a', emissiveIntensity: 1.4 }), X + x, 2.74, -1.6); glow(1.3, X + x, 2.74, -1.55); }
  for (const s of [-1, 1]) CY(0.035, 2.6, M('#8a9098'), X + s * 0.85, 1.3, -1.9); sign(1.6, 0.34, 'STASIUN PASAR SENEN', '#d8641c', '#ffffff', X, 2.45, -1.86);
  for (let i = 0; i < 5; i++) { const c = group(X - 6 + i * 3, 0, -3.4); BX(1.2, 0.35, 0.6, M(['#2f8fd8', '#e0782a', '#c8342c', '#35a860', '#e8b02c'][i]), 0, 0.33, 0, c); BX(0.7, 0.26, 0.55, M('#35506e'), -0.05, 0.62, 0, c); for (const x of [-0.4, 0.4]) add(new THREE.TorusGeometry(0.12, 0.05, 8, 18), M('#111'), x, 0.14, 0.31, c); for (const z of [-0.2, 0.2]) SP(0.045, M('#fff', 0.3, { emissive: '#fff2c0', emissiveIntensity: 1.5 }), 0.62, 0.35, z, c); }
}

// ---------- barang tangan ----------
const amplop = group(); BX(0.2, 0.12, 0.008, M('#c99a5a'), 0, 0, 0, amplop); tube([[-0.095, 0.055, 0.008], [0, -0.005, 0.008], [0.095, 0.055, 0.008]], 0.004, M('#8a5a2a'), amplop);
const hp = group(); BX(0.085, 0.16, 0.014, M('#16161c'), 0, 0, 0, hp); BX(0.07, 0.13, 0.004, M('#6fb8ff', 0.3, { emissive: '#3f88d0', emissiveIntensity: 0.6 }), 0, 0, 0.01, hp);
const kertas = group(); BX(0.16, 0.2, 0.006, M('#fbf6e6'), 0, 0, 0, kertas); for (let i = 0; i < 5; i++) BX(0.11, 0.008, 0.002, M('#23356e'), 0, 0.06 - i * 0.028, 0.005, kertas);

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
const IBU = { skin: '#dba678', shirt: '#8a4a86', neck: '#5d2f5a', pants: '#8a4a86', flowers: '#ffd8a0', hijab: '#2f7f68' };
const BAPAK = { skin: '#c38d60', shirt: '#6f8296', collar: '#8a9cb0', pants: '#4a4038', peci: true, stache: true, stubble: true };
const R_ = actor(RAKA), I_ = actor(IBU), P_ = actor(BAPAK), T_ = actor(WARGA1), E = [actor(RT), actor(WARGA2), actor(DEDI)];
const ALL = [R_, I_, P_, T_, ...E];
const A = (e, h) => ({ e, h });
const chest = A([235, 890], [90, 850]), ulur = A([270, 895], [300, 815]), show = A([300, 835], [285, 690]), up = A([330, 700], [340, 540]), hip = A([300, 870], [150, 960]), hold = A([240, 890], [75, 880]), lapA = A([250, 900], [105, 975]), ear = A([350, 800], [215, 640]), wave = A([340, 660], [420, 470]), behind = A([205, 900], [60, 990]), mouthA = A([270, 850], [45, 745]), pocket = A([300, 900], [170, 1010]), wipe = A([290, 880], [250, 900]);

const sched = list => t => { const o = { turn: 0, eyes: 'dot', mouth: 'flat', armL: REST, armR: REST }; const prev = { ...o }; let since = { armL: -9, armR: -9 };
  for (const [k, v] of list) { if (t < k - 1e-6) break; for (const a of ['armL', 'armR']) if (v[a] && v[a] !== o[a]) { prev[a] = o[a]; since[a] = k; } Object.assign(o, v); }
  for (const a of ['armL', 'armR']) { const u = (t - since[a]) / 0.12; if (u < 1) o[a] = lerpArm(prev[a], o[a], back(Math.max(0, u))); } return o; };
const raka = sched([
  [0, { eyes: 'dot' }], [T(1), { eyes: 'males' }], [T(2), { eyes: 'melek', turn: 0.3 }], [T(3), { eyes: 'dot', turn: 0 }], [T(4), { eyes: 'males' }],
  [T(8), { turn: -0.55, eyes: 'males' }], [T(9), { armL: show, eyes: 'dot' }], [T(10), { armL: REST }], [T(12), { eyes: 'melek', mouth: 'o', turn: -0.3 }], [T(12) + 1.0, { eyes: 'males', mouth: 'flat', turn: 0 }],
  [T(19), { turn: -0.55, eyes: 'dot', armR: show }], [T(21), { armR: REST }], [T(21) + 1.2, { eyes: 'males', turn: 0.2 }],
  [T(23), { turn: 0.5, eyes: 'dot' }], [T(24), { turn: -0.2, eyes: 'melek' }], [T(25), { turn: -0.5 }], [T(26), { turn: -0.3, eyes: 'males' }], [T(28), { eyes: 'sedih', turn: -0.55 }],
  [T(29), { turn: -0.4, eyes: 'dot' }], [T(31), { eyes: 'males' }], [T(36), { turn: 0, eyes: 'dot' }], [T(37), { eyes: 'melek', turn: 0.2 }],
  [T(39), { turn: 0.55 }], [T(40), { eyes: 'melek' }], [T(41), { armR: ulur }], [T(42), { eyes: 'dot', armR: ulur }], [T(44), { eyes: 'males', turn: 0.4 }],
  [T(45), { turn: 0.5, armR: REST, eyes: 'dot' }], [T(46), { turn: 0.55, eyes: 'melek' }], [T(49), { eyes: 'sedih' }], [T(50), { turn: 0.6, mouth: 'cemberut' }],
  [T(51), { turn: -0.55, eyes: 'melek', mouth: 'flat' }], [T(53), { turn: -0.2, eyes: 'males' }], [T(55), { turn: 0.5, eyes: 'dot' }], [T(57), { turn: 0, eyes: 'melek', mouth: 'o' }], [T(58), { eyes: 'dot', mouth: 'flat', armL: hold, armR: hold }],
  [T(60), { eyes: 'melek' }], [T(61), { eyes: 'dot' }], [T(69), { armL: hold, armR: hold, eyes: 'sedih', mouth: 'flat' }], [T(70), { eyes: 'merem', mouth: 'wavy', armR: mouthA }], [T(71), { eyes: 'sedih', mouth: 'cemberut', armR: hold }],
  [T(72), { eyes: 'melek' }], [T(73), { armR: ear, eyes: 'sedih', mouth: 'wavy' }], [T(76), { armL: mouthA, eyes: 'jepit' }], [T(77), { armL: lapA, eyes: 'sedih' }], [T(81), { eyes: 'merem' }],
  [T(84), { turn: 0, eyes: 'melek', mouth: 'flat', armL: REST, armR: REST }], [T(85), { turn: -0.55 }], [T(85) + 1.5, { turn: 0.55 }], [T(85) + 3.0, { turn: 0, eyes: 'sedih' }],
  [T(86), { eyes: 'dot', armR: pocket }], [T(87), { eyes: 'wide', mouth: 'o' }], [T(87) + 1.6, { armR: REST, armL: REST }], [T(88), { eyes: 'melek', mouth: 'wavy' }],
]);
const ibu = sched([
  [0, { turn: -0.2, eyes: 'dot' }], [T(5), { armR: wipe, turn: -0.5 }], [T(11), { eyes: 'males', turn: -0.45 }], [T(11) + 1.2, { eyes: 'sinis', mouth: 'smirk' }], [T(12), { eyes: 'happy', mouth: 'smile' }],
  [T(23), { eyes: 'dot', mouth: 'flat', turn: 0.3, armR: REST }], [T(29), { turn: 0.55 }], [T(30), { armR: show }], [T(32), { armR: REST, armL: show }], [T(34), { armL: chest }], [T(36), { eyes: 'sedih' }],
  [T(45), { eyes: 'sedih', turn: -0.5, armL: REST, armR: up }], [T(66), { eyes: 'merem', mouth: 'smile', armR: REST, turn: 0 }],
  [T(73), { eyes: 'dot', armR: ear, turn: 0.2, mouth: 'flat' }], [T(75), { eyes: 'melek' }], [T(78), { eyes: 'sedih' }], [T(80), { eyes: 'merem' }], [T(83), { eyes: 'sedih', mouth: 'smile' }],
]);
const bapak = sched([
  [0, { turn: 0.35, armR: wipe }], [T(19), { turn: 0.5 }], [T(20), { eyes: 'happy', mouth: 'smile' }], [T(22), { eyes: 'males', mouth: 'flat' }],
  [T(23), { eyes: 'dot', turn: 0.4, armR: REST }], [T(29), { turn: -0.5 }], [T(39), { armL: show }], [T(40), { armL: ulur }], [T(43), { eyes: 'happy', mouth: 'smile', turn: -0.6 }], [T(44), { eyes: 'males', mouth: 'flat', armL: REST }],
  [T(45), { turn: -0.3, armL: behind, armR: behind, eyes: 'dot' }], [T(50), { eyes: 'sedih' }],
]);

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

// ---------- TERAS: halaman kampung ----------
{ const X = HOUSE, wood = M('#8a5a34');
  BX(0.42, 0.05, 0.42, wood, X + 1.55, 0.42, -0.6); BX(0.42, 0.4, 0.05, wood, X + 1.55, 0.66, -0.8); for (const a of [-0.17, 0.17]) for (const b of [-0.17, 0.17]) CY(0.018, 0.4, wood, X + 1.55 + a, 0.2, -0.6 + b);
  BX(0.3, 0.04, 0.3, wood, X + 1.95, 0.45, -0.55); CY(0.02, 0.44, wood, X + 1.95, 0.22, -0.55); CY(0.04, 0.09, M('#6a3a1a'), X + 1.95, 0.52, -0.55);
  for (const [a, c] of [[0.6, '#2f7fd8'], [0.95, '#e0483c'], [1.3, '#35a860']]) for (const k of [-0.05, 0.05]) BX(0.07, 0.025, 0.18, M(c), X + a + k, 0.04, -0.82);
  for (const x of [-3.3, -2.2]) CY(0.025, 1.7, wood, X + x, 0.85, -1.0); tube([[X - 3.3, 1.65, -1.0], [X - 2.75, 1.57, -1.0], [X - 2.2, 1.65, -1.0]], 0.006, M('#333')); for (let i = 0; i < 4; i++) BX(0.2, 0.34, 0.015, M(['#e8503c', '#f4f2ea', '#2f8fd8', '#e8b02c'][i]), X - 3.05 + i * 0.25, 1.4, -1.0);
  for (let i = 0; i < 12; i++) { BX(0.05, 0.5, 0.04, M('#c9a05a'), X + 2.3 + i * 0.17, 0.25, -0.9); } BX(2.1, 0.04, 0.03, M('#c9a05a'), X + 3.25, 0.38, -0.87);
  rumah(X - 3.6, -3.4, '#8fc3a2'); rumah(X + 3.5, -3.6, '#ffab8e'); rumah(X + 0.2, -5.8, '#9ccaff'); ayam(X + 1.6, 0.0, 2.6); ayam(X - 2.1, 0.2, 0.4);
  CY(0.11, 0.3, M('#2272d8'), X - 1.75, 0.15, -0.2); CY(0.05, 0.05, M('#d8342a'), X - 1.75, 0.32, -0.2); sign(0.42, 0.18, 'RT 03', '#14935a', '#ffffff', X + 1.65, 1.75, -1.12);
}
// ---------- DAPUR: isi rumah ----------
{ const X = KIT;
  for (let i = 0; i < 3; i++) { const x = X + 0.05 + i * 0.22; CY(0.004, 0.25, M('#3a4048'), x, 2.22, -1.45); add(new THREE.CylinderGeometry(0.1 - i * 0.012, 0.085 - i * 0.012, 0.045, 24), M(i === 1 ? '#3a4048' : '#cfd6dc'), x, 2.0, -1.45).rotation.x = PI / 2; }
  BX(0.55, 0.05, 0.25, M('#8a5a34'), X + 1.45, 1.15, -1.4); CY(0.12, 0.2, M('#f4f2ea'), X + 1.45, 1.28, -1.4); SP(0.02, M('#e0483c'), X + 1.45, 1.3, -1.27);
  sign(0.4, 0.5, 'DESEMBER', '#fff4d8', '#a81d14', X - 1.55, 1.55, -1.48);
  const jam = group(X + 0.0, 2.45, -1.46); add(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 32), M('#f4f2ea'), 0, 0, 0, jam).rotation.x = PI / 2; add(new THREE.TorusGeometry(0.17, 0.016, 8, 32), M('#3a4048'), 0, 0, 0.02, jam); BX(0.11, 0.016, 0.008, M('#111'), 0.055, 0, 0.022, jam); BX(0.012, 0.13, 0.008, M('#111'), 0, 0.065, 0.024, jam);
  CY(0.17, 0.42, M('#7fc0f4'), X + 1.55, 0.55, -0.9); CY(0.14, 0.35, M('#8a9098'), X + 1.55, 0.18, -0.9);
  for (let i = 0; i < 10; i++) SP(0.03, M(i % 2 ? '#f4eee0' : '#b8485a'), X - 1.75 + (i % 2) * 0.03, 1.75 - i * 0.055, -1.4);
  for (let i = 0; i < 5; i++) add(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 24), M('#f4f2ea'), X + 0.95 + i * 0.05, 1.3, -1.42).rotation.z = PI / 2.3;
  BX(0.45, 0.03, 0.2, M('#8a5a34'), X + 1.05, 1.18, -1.42);
}
// ---------- JALAN: kampung pagi ----------
{ const X = ROAD;
  for (let i = -4; i <= 4; i++) tiangListrik(X + i * 2.9 + 1.4, -1.25);
  for (const y of [3.22, 3.12]) tube([[X - 12, y, -1.25], [X - 6, y - 0.12, -1.25], [X, y, -1.25], [X + 6, y - 0.12, -1.25], [X + 12, y, -1.25]], 0.006, M('#222'));
  [-10.5, -8.4, -6.3, 7, 9.1, 11.2].forEach((x, i) => rumah(X + x, -2.6, ['#ffd968', '#86dcc4', '#ffab8e', '#9ccaff', '#fff1cf', '#c9e6d0'][i]));
  for (const [x, c] of [[-7.5, '#35a860'], [2.2, '#d8641c']]) gerobak(X + x, -1.8, x < 0 ? 'SAYUR SEGAR' : 'BUBUR AYAM', c);
  for (let i = 0; i < 9; i++) ayam(X - 8 + i * 2.1, -0.95, i);
  for (let i = 0; i < 40; i++) BX(0.04, 0.34, 0.03, M('#f4f2ea'), X - 9 + i * 0.48, 0.17, -0.82);
  [[-6.8, 'jual'], [-4.9, 'lambai'], [-3.0, 'ngobrol'], [-2.6, 'dengar'], [0.9, 'lambai'], [2.9, 'jual'], [3.3, 'diam'], [5.2, 'ngobrol'], [5.6, 'dengar']].forEach(([x, p], i) => extra((i * 3 + 1) % 16, p, X + x, 0, -2.05));
}
// ---------- STASIUN: ramai ----------
{ const X = STA, night = false;
  gerobak(X - 2.55, -0.28, 'KOPI - POP MIE', '#2f6fb0'); gerobak(X + 2.7, -0.28, 'TAHU SUMEDANG', '#d8641c');
  extra(1, 'jual', X - 2.55, 0, -0.68, { when: t => t < T(48) }); extra(4, 'jual', X + 2.7, 0, -0.68, { when: t => t < T(48) });
  sign(0.55, 0.2, 'PERON 1', '#ffd23f', '#1d2a38', X - 1.9, 2.3, -0.38);
  const bd = group(X + 1.9, 2.25, -0.38); BX(0.95, 0.46, 0.04, M('#14202c'), 0, 0, -0.025, bd); sign(0.9, 0.18, 'KA EKONOMI', '#14202c', '#ffd23f', 0, 0.11, 0.0, bd); sign(0.9, 0.18, 'JAKARTA  05.45', '#14202c', '#7fe0a0', 0, -0.11, 0.0, bd);
  for (const x of [-3.5, 3.6]) { BX(0.22, 0.45, 0.22, M('#35a860'), X + x, 0.23, -0.35); }
  for (const [x, z, c, k] of [[-1.55, -0.25, '#c8342c', 1], [-1.3, -0.1, '#2f8fd8', 0.7], [1.55, -0.2, '#5d6e3c', 0.9], [3.9, 0.3, '#7544c4', 1]]) koper(X + x, z, c, k);
  kotak(X + 1.85, 0, -0.25, 1); kotak(X + 1.85, 0.22, -0.25, 0.85); kotak(X - 3.9, 0, 0.2, 1.1);
  // calon penumpang & keluarga yang mengantar (di sisi, tidak menutupi Raka)
  [[-1.75, -0.3, 'tas'], [-3.3, -0.1, 'ngobrol'], [-3.75, -0.1, 'dengar'], [1.62, -0.3, 'hp'], [3.3, -0.1, 'lambai'], [3.85, -0.25, 'lirik'], [-4.6, 0.6, 'diam'], [4.6, 0.7, 'kiri'], [-5.4, -0.1, 'hp'], [5.5, 0, 'tas']].forEach(([x, z, p], i) => extra((i * 5 + 2) % 16, p, X + x, 0, z, { when: t => t < T(48) }));
  extra(9, 'tas', X, 0, -0.05, { walk: [X - 7, X - 2.0, 0.55], when: t => t < T(48) }); extra(12, 'tas', X + 6, 0, 0.05, { walk: [X + 2.2, X + 7.5, -0.6], when: t => t < T(48) });
  // penumpang di jendela kereta lain (gerbong Raka dikosongkan)
  for (let k = -3; k <= 3; k++) for (const [x, i] of [[-1.25, 0], [0, 1], [1.25, 2]]) { if (k === 0) continue; if ((k + i + 9) % 4 === 3) continue; const e = extra((k * 3 + i + 30) % 16, ['diam', 'lirik', 'kiri', 'hp', 'tidur'][(k * 2 + i + 10) % 5], X + k * 4.3 + x, 0.36, -1.19, { rel: t => t >= T(45) ? gone(t) : 0, when: t => t < T(48) }); e.m.castShadow = false; }
}
// ---------- DALAM GERBONG: penuh penumpang + pegangan ----------
{ const X = CAR, bar = M('#d8dde2'), ora = M('#e8b02c');
  for (const z of [-0.45, 0.25]) CY(0.018, 4.6, bar, X, 2.3, z).rotation.z = PI / 2;
  const straps = [];
  for (const z of [-0.45, 0.25]) for (let i = -5; i <= 5; i++) { const g = group(X + i * 0.36 + (z > 0 ? 0.18 : 0), 2.3, z); BX(0.035, 0.24, 0.012, M('#3a4048'), 0, -0.12, 0, g); add(new THREE.TorusGeometry(0.062, 0.016, 8, 20), ora, 0, -0.3, 0, g); straps.push(g); }
  window.STRAPS = straps;
  // gerbong tertutup: langit-langit, sambungan dinding atas, dinding ujung, lampu
  const plafon = new THREE.MeshBasicMaterial({ color: '#cfcabb' }), atas = new THREE.MeshBasicMaterial({ color: '#b9b4a6' }), neon = new THREE.MeshBasicMaterial({ color: '#fffbe6' });
  const tutup = (w, h, d, m, x, y, z) => { const o = add(new THREE.BoxGeometry(w, h, d), m, X + x, y, z); o.castShadow = o.receiveShadow = false; return o; };
  tutup(8, 0.08, 7.4, plafon, 0, 2.94, 2.9); tutup(8, 0.1, 0.06, atas, 0, 2.86, -0.76);
  for (const x of [-3.45, 3.45]) { BX(2.3, 2.95, 0.1, M('#d9d4c4'), X + x, 1.475, -0.8); BX(0.7, 1.95, 0.02, M('#8a9098'), X + x, 0.98, -0.74); BX(0.45, 0.6, 0.02, M('#35506e'), X + x, 1.45, -0.725); }
  for (const x of [-2.2, -0.75, 0.75, 2.2]) tutup(0.9, 0.03, 0.16, neon, x, 2.89, -0.3);
  for (const x of [-1.22, 1.55]) CY(0.022, 2.6, bar, X + x, 1.3, -0.28);
  for (const x of [-1.6, -1.05, 1.0, 1.55]) koper(X + x, -0.62, ['#c8342c', '#2f8fd8', '#35a860', '#7544c4'][Math.floor(rnd() * 4)], 0.6), 0;
  for (let i = 0; i < 7; i++) kotak(X - 1.3 + i * 0.42 + (i % 2) * 0.05, 2.47, -0.62, 0.55 + (i % 3) * 0.12);
  sign(0.55, 0.2, 'DILARANG MEROKOK', '#ffffff', '#c8241c', X - 1.7, 1.95, -0.74); sign(0.55, 0.2, 'SUKAMAJU - SENEN', '#1c4f8a', '#ffffff', X + 1.7, 1.95, -0.74); sign(0.6, 0.14, 'GERBONG 3', '#ffd23f', '#1d2a38', X, 2.42, -0.72);
  for (const x of [-0.9, 0.9]) { add(new THREE.TorusGeometry(0.16, 0.012, 8, 28), M('#3a4048'), X + x, 2.72, -0.5); for (let k = 0; k < 3; k++) BX(0.3, 0.035, 0.008, M('#8a9098'), X + x, 2.72, -0.5).rotation.z = k * PI / 3; }
  // duduk di bangku (Raka di x = +0.2)
  [[-1.5, 'ngobrol'], [-0.75, 'tidur'], [0.98, 'hp'], [1.62, 'dengar']].forEach(([x, p], i) => extra([3, 6, 10, 13][i], p, X + x, -0.22, -0.2, { S: { sit: true }, when: t => !(x === -0.75 && t >= T(51) && t < T(55)) }));
  // berdiri di ujung lorong, pegang gantungan
  extra(5, 'pegang', X - 2.15, 0, 0.1); extra(8, 'pegang', X + 2.2, 0, 0.05); extra(14, 'pegang', X - 2.75, 0, -0.1);
}
// ---------- JAKARTA: ramai ----------
{ const X = JKT;
  gerobak(X - 2.4, -1.35, 'NASI GORENG', '#c8342c', scene, true); gerobak(X + 2.45, -1.35, 'BAKSO MALANG', '#2f6fb0', scene, true);
  tenda(X - 4.6, -1.7, 'PECEL LELE', '#14935a'); tenda(X + 4.6, -1.7, 'WARKOP 24 JAM', '#c8342c');
  extra(1, 'jual', X - 2.4, 0, -1.75); extra(7, 'jual', X + 2.45, 0, -1.75);
  [[-3.7, 'ngobrol'], [-3.3, 'dengar'], [-1.45, 'hp'], [1.5, 'ngobrol'], [1.9, 'dengar'], [3.5, 'lirik'], [-5.4, 'diam'], [5.5, 'hp']].forEach(([x, p], i) => extra((i * 7 + 4) % 16, p, X + x, 0, -1.25));
  for (let i = 0; i < 9; i++) extra((i * 3 + 2) % 16, 'tas', X - 6 + i * 1.4, 0, -2.2 - (i % 3) * 0.35, { walk: [X - 6.5, X + 6.5, (i % 2 ? -1 : 1) * (0.55 + (i % 4) * 0.18)] });
  [[-1.9, '#35a860', 'OJEK'], [3.0, '#35a860', 'OJEK']].forEach(([x, c], i) => { const m = motorSamping(scene, c); m.g.position.set(X + x, 0, -0.75); m.g.scale.setScalar(0.85); extra([11, 15][i], 'lambai', X + x - 0.15, -0.1, -0.9, { S: { sit: true } }); });
  for (const [x, tx_, c] of [[-3.6, 'HOTEL', '#c8342c'], [3.6, 'PULSA', '#7544c4'], [-1.9, 'KOST PUTRA', '#14935a']]) { sign(0.85, 0.28, tx_, c, '#ffffff', X + x, 2.15, -2.6); glow(1.0, X + x, 2.15, -2.55); }
  for (let i = 0; i < 9; i++) { const q = flat(R(0.4, 1), R(0.15, 0.35), '#6a7aa0', X + R(-4, 4), -0.002 + i * 0.0002, R(-0.8, 2)); q.material = new THREE.MeshBasicMaterial({ color: '#7a90c0', transparent: true, opacity: 0.22 }); }
}

const lineAt = t => LN.find(l => t >= l.t0 && t < l.t1);
const walk = (t, k, d, x0, z0, x1, z1) => { const u = clamp((t - k) / d); return { x: lerp(x0, x1, u), z: lerp(z0, z1, u), on: u > 0 && u < 1 }; };
const place = (a, S, p, t, seed) => {
  a.m.visible = true; S.blink = ((t + seed) % 2.9) < 0.1 ? 1 : 0;
  if (p.on) { S.walk = t * 24; S.walkAmt = 1; }
  a.set(S);
  a.m.position.set(p.x, (p.y || 0) + 0.008 + (p.on ? Math.abs(Math.sin(t * 24)) * 0.03 : 0), p.z);
  a.m.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z);
  a.m.updateMatrixWorld();
};
const at = (o, v) => { o.position.copy(v); o.rotation.y = Math.atan2(camera.position.x - v.x, camera.position.z - v.z); o.visible = true; };

// posisi jendela kereta (Raka) terhadap stasiun
const gone = t => { const u = Math.max(0, t - T(45)); return -(u < 6 ? 0.11 * u * u : 0.11 * 36 + 1.32 * (u - 6)); };
const SIT = { sit: true };
function pose(t) {
  const l = lineAt(t), Si = SHOTS[shotAt(t)], set = Si.set, tag = Si.tag;
  for (const a of ALL) a.m.visible = false;
  for (const o of [lap, amplop, hp, kertas, bekal]) o.visible = false;
  surat.visible = tag === 'surat'; drawLetter(t);
  const talk = (S, who) => { if (l && l.who === who && !(t >= T(62) && t < T(69))) S.mouth = Math.floor((t - l.t0) * 11) % 2 ? 'flat' : 'open'; return S; };
  const rs = talk(raka(t), 'R'), is = talk(ibu(t), 'I'), ps = talk(bapak(t), 'P');
  if (t >= T(71)) rs.tear = t < T(84) ? Math.round(clamp((t - T(71)) / 1.2) * 20) / 20 : 0;
  if (t >= T(80) && set === 'kit') is.tear = Math.round(clamp((t - T(80)) / 2) * 20) / 20;
  const palm = (o, a, side, dy = 0.04, z = 0.07) => { const v = a.hand(side, z); v.y += dy; at(o, v); };
  cage.rotation.z = Math.sin(t * 1.3) * 0.04; poseExtras(t); window.STRAPS.forEach((g, i) => g.rotation.z = Math.sin(t * 3.1 + i * 0.25) * 0.09);
  const bagOn = { bag: 1 }, hands = { bag: 1, kardus: 1, kresek: 1 };
  houseMotor.g.visible = t < T(23) || tag === 'flash'; houseMotor.g.position.x = HOUSE + (set === 'intro' ? -1.15 : -0.35);
  stSign.visible = t < T(45);
  train.position.x = STA + (t >= T(45) ? gone(t) : 0);

  if (set === 'intro') { place(R_, rs, { x: HOUSE + 0.45, z: 0.75 }, t, 0.7); }
  if (set === 'teras') {
    const p = tag === 'flash' ? { x: HOUSE + 0.12, z: -0.5 } : { x: HOUSE - 0.35, z: 0.05 };
    if (tag === 'flash') { place(P_, { turn: -0.6, eyes: 'sedih', mouth: 'flat', armL: behind, armR: behind }, p, t, 1.3); }
    else if (tag !== 'sangkarKosong') { if (ps.armR === wipe) ps.armR = A([290, 880], [250 + Math.round(Math.sin(t * 9) * 40), 900]); place(P_, ps, p, t, 1.3); if (t < T(19)) palm(lap, P_, 1, 0, 0.12); if (t >= T(19) && t < T(23)) place(R_, { ...rs, bag: 1 }, { x: HOUSE + 0.55, z: 0.05 }, t, 0.7); }
  }
  if (set === 'kit') {
    const night = tag === 'flash';
    place(I_, t >= T(62) && t < T(69) ? { turn: -0.35, eyes: 'merem', mouth: 'smile', armL: chest, armR: REST } : is, { x: KIT - 0.35, z: -0.75 }, t, 0.2);
    if (t >= T(8) && t < T(13)) place(R_, rs, walk(t, T(8), 0.55, KIT + 1.9, 0.25, KIT + 0.42, 0.25), t, 0.7);
    if (t >= T(73) && t < T(84)) palm(hp, I_, 1, 0.03);
  }
  steam.forEach(({ s, i, x }) => { const u = (t * 0.45 + i / 9) % 1; s.position.set(x + Math.sin(u * 7 + i) * 0.05, 0.92 + u * 0.55, -0.28); s.scale.setScalar(0.5 + u * 1.3); s.material.opacity = 0.28 * (1 - u); });
  if (set === 'jalan') {
    const x = roadX(t); ridePack.position.x = x; rideMotor.wheels.forEach(w => w.rotation.z = -t * 11);
    place(P_, { ...ps, sit: true, turn: 0.45, armL: REST, armR: ulur }, { x: x + 0.24, y: -0.06, z: 0.16 }, t, 1.3);
    place(R_, { ...rs, sit: true, armL: REST, armR: REST, bag: 1 }, { x: x - 0.42, y: -0.06, z: 0.16 }, t, 0.7);
  }
  if (set === 'peron') {
    if (t < T(45)) {
      const rx = t >= T(39) ? 0.0 : 0.0;
      place(I_, is, { x: STA - 0.7, z: 0.2 }, t, 0.2); place(R_, { ...rs, bag: 1, kardus: 1, kresek: t < T(39) ? 1 : 0 }, { x: STA + rx, z: 0.3 }, t, 0.7); place(P_, ps, t < T(39) ? { x: STA + 0.74, z: 0.1 } : walk(t, T(39), 0.4, STA + 0.74, 0.1, STA + 0.66, 0.3), t, 1.3);
      if (t >= T(39) + 0.3 && t < T(42)) palm(amplop, P_, -1, 0.04, 0.1); if (t >= T(42)) palm(amplop, R_, 1, 0.04, 0.1);
    } else {
      const wx = STA + WINX + gone(t);
      place(R_, { ...rs, armL: REST, armR: REST }, { x: wx, y: 0.36, z: -1.18 }, t, 0.7);
      if (tag !== 'jauh') place(I_, is, { x: wx + 0.78, z: -0.25, on: t > T(45) + 0.6 }, t, 0.2);
      place(P_, ps, { x: STA + 0.9, z: 0.1 }, t, 1.3);
    }
  }
  if (set === 'gerbong') {
    const seated = { x: CAR + 0.2, y: -0.22, z: -0.2 };
    place(R_, { ...rs, sit: true }, seated, t, 0.7);
    if (t >= T(51) && t < T(55)) place(T_, talk({ turn: 0.55, eyes: 'melek', mouth: 'flat', armL: REST, armR: REST, sit: true }, 'T'), { x: CAR - 0.6, y: -0.22, z: -0.2 }, t, 2.2);
    land.material.map = t >= T(56) && t < T(58) ? lands[1] : lands[0]; land.material.map.offset.x = (t * (t >= T(84) ? 0 : 0.16)) % 1;
    if (t >= T(58)) { bekal.visible = true; bekal.position.set(CAR + 0.2, 0.53, -0.02); bekalTutup.visible = t < T(59) + 0.9; bekalBuka.visible = !bekalTutup.visible; }
    if (t >= T(60) && t < T(72)) palm(kertas, R_, -1, 0.09, 0.14);
    if (t >= T(73)) palm(hp, R_, 1, 0.03, 0.12);
  }
  if (set === 'jkt') {
    place(R_, { ...rs, bag: 1, kardus: 1, kresek: t >= T(86) ? 0 : 1 }, t < T(85) ? walk(t, T(84), 0.9, JKT - 1.3, 0.2, JKT, 0.2) : { x: JKT, z: 0.2 }, t, 0.7);
  }
  if (tag === 'jkt' || set === 'jkt') drops.forEach(([x, y, z], i) => { const d = new THREE.Object3D(); d.position.set(x, ((y - t * 4.2) % 3.6 + 3.6) % 3.6, z); d.rotation.z = 0.08; d.updateMatrix(); rain.setMatrixAt(i, d.matrix); }), rain.instanceMatrix.needsUpdate = true;
}
const roadX = t => { const K = [[T(23), ROAD - 6.3], [T(24) + 0.9, ROAD - 3.9], [T(25) + 0.9, ROAD + 0.1], [T(26) + 0.9, ROAD + 3.9], [T(29), ROAD + 7]]; let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const [a, x0] = K[i], [b, x1] = K[i + 1]; return lerp(x0, x1, clamp((t - a) / (b - a))); };

// ---------- kamera: nahan (maju tipis), pindah dalam satu tempat = meluncur cepat, pindah tempat = potong ----------
const SHOTS = [];
const LIGHT = { // [warna langit, hemi atas, hemi bawah, kuat hemi, warna matahari, kuat, warna tokoh]
  subuh: ['#7a86c0', '#aab6e8', '#8a7a70', 1.2, '#ffc9a0', 0.9, '#d9d2e0'], dapur: ['#26305a', '#ffe2b8', '#8a6a50', 1.35, '#ffcf8a', 1.0, '#ffeedd'],
  pagi: ['#ffd9b8', '#ffe8d0', '#c9a880', 1.45, '#ffd8a0', 1.8, '#fff1e2'], siang: ['#ffffff', '#dcecff', '#d9bfa0', 1.55, '#fff3da', 1.9, '#ffffff'],
  malam: ['#141c3c', '#7080b8', '#2a2a40', 1.15, '#8aa0e0', 0.6, '#b4bce0'], kenang: ['#3a3050', '#c8a0a0', '#5a4050', 1.0, '#ffb878', 0.9, '#e8cdb8'] };
// shot(waktu, set, cahaya, x dasar, fov, posisi, lihat, opsi)
const shot = (t, set, light, X, fov, p, look, o = {}) => SHOTS.push({ t, set, light, fov, p: [X + p[0], p[1], p[2]], look: [X + look[0], look[1], look[2]], ...o });
const H = HOUSE, K = KIT, S_ = STA, C = CAR, J = JKT;
shot(0, 'intro', 'subuh', H, 34, [-0.7, 1.45, 3.9], [0.45, 1.18, 0.7]);
shot(T(1), 'intro', 'subuh', H, 26, [1.4, 1.5, 3.4], [0.45, 1.3, 0.75]);
shot(T(2), 'intro', 'subuh', H, 24, [0.45, 1.42, 3.5], [0.45, 1.34, 0.75]);
shot(T(4), 'intro', 'subuh', H, 46, [-0.2, 1.0, 3.4], [0.45, 1.3, 0.7]);
shot(T(5), 'kit', 'dapur', K, 46, [1.0, 1.9, 3.4], [-0.3, 1.15, -0.5]);
shot(T(6), 'kit', 'dapur', K, 36, [-1.3, 1.6, 2.4], [-0.4, 1.15, -0.6]);
shot(T(7), 'kit', 'dapur', K, 36, [-0.35, 2.05, 0.75], [-0.33, 0.74, -0.24]);
shot(T(8), 'kit', 'dapur', K, 46, [0.4, 1.6, 3.7], [0.05, 1.12, -0.2]);
shot(T(9), 'kit', 'dapur', K, 32, [-0.65, 1.45, 3.2], [0.42, 1.2, 0.25]);
shot(T(10), 'kit', 'dapur', K, 30, [-1.15, 1.5, 1.7], [-0.35, 1.28, -0.75]);
shot(T(12), 'kit', 'dapur', K, 34, [0.1, 1.4, 3.3], [0.42, 1.12, 0.25]);
shot(T(13), 'teras', 'subuh', H, 44, [1.3, 1.6, 4.0], [-0.4, 1.15, 0.0]);
shot(T(14), 'teras', 'subuh', H, 34, [-1.9, 1.3, 3.0], [-0.35, 0.95, 0.2]);
shot(T(15), 'teras', 'subuh', H, 40, [0.5, 1.2, 3.2], [-0.48, 1.7, -0.35]);
shot(T(16), 'teras', 'subuh', H, 24, [0.2, 1.75, 2.4], [-0.55, 2.05, -0.55], { tag: 'sangkarKosong' });
shot(T(18), 'teras', 'subuh', H, 36, [-1.6, 1.55, 3.0], [-0.42, 1.55, -0.2]);
shot(T(19), 'teras', 'subuh', H, 42, [0.9, 1.55, 3.9], [0.1, 1.2, 0.05]);
shot(T(20), 'teras', 'subuh', H, 32, [0.7, 1.45, 2.9], [-0.35, 1.3, 0.05]);
shot(T(21) + 1.2, 'teras', 'subuh', H, 32, [-0.4, 1.45, 3.1], [0.55, 1.2, 0.05]);
shot(T(22), 'teras', 'subuh', H, 30, [-1.3, 1.4, 2.8], [-0.45, 1.75, -0.4]);
for (const [i, fov, dx, dy, dz, ly] of [[23, 44, 1.6, 1.5, 4.2, 1.0], [24, 46, 0.2, 1.6, 4.3, 1.05], [25, 46, -0.9, 1.3, 4.2, 1.05], [26, 46, 0.9, 1.7, 4.3, 1.05], [27, 44, -1.9, 1.35, 3.6, 1.05], [28, 42, 1.1, 1.45, 3.6, 1.15]]) shot(T(i), 'jalan', 'pagi', 0, fov, [dx, dy, dz], [-0.1, ly, 0], { follow: true, cut: i === 23 });
shot(T(29), 'peron', 'pagi', S_, 60, [3.2, 2.2, 6.2], [-0.2, 1.1, -0.3]);
shot(T(29) + 1.0, 'peron', 'pagi', S_, 46, [1.5, 1.8, 5.0], [0, 1.25, 0]);
shot(T(30), 'peron', 'pagi', S_, 34, [0.9, 1.5, 3.3], [-0.36, 1.2, 0.2]);
shot(T(34), 'peron', 'pagi', S_, 43, [-1.4, 1.55, 3.0], [-0.34, 1.2, 0.2]);
shot(T(36), 'peron', 'pagi', S_, 34, [0.55, 1.45, 3.6], [-0.35, 1.32, 0.2]);
shot(T(37), 'peron', 'pagi', S_, 27, [-0.6, 1.4, 3.6], [0.02, 1.3, 0.3]);
shot(T(38), 'peron', 'pagi', S_, 52, [2.6, 1.2, 4.2], [-0.2, 1.5, -0.6]);
shot(T(39), 'peron', 'pagi', S_, 34, [-0.5, 1.5, 3.8], [0.33, 1.15, 0.3]);
shot(T(40), 'peron', 'pagi', S_, 34, [0.0, 1.5, 3.4], [0.33, 1.12, 0.3]);
shot(T(41), 'peron', 'pagi', S_, 34, [1.3, 1.5, 3.3], [0.3, 1.2, 0.25]);
shot(T(42), 'peron', 'pagi', S_, 34, [-1.0, 1.5, 3.4], [0.3, 1.2, 0.25]);
shot(T(43), 'peron', 'pagi', S_, 27, [-0.3, 1.45, 3.4], [0.62, 1.3, 0.3]);
shot(T(45), 'peron', 'pagi', S_, 48, [1.2, 1.7, 4.4], [0.28, 1.3, -0.6], { train: 1 });
shot(T(46), 'peron', 'pagi', S_, 40, [-0.4, 1.6, 3.4], [0.45, 1.3, -0.7], { train: 1 });
shot(T(47), 'peron', 'pagi', S_, 40, [-1.2, 1.55, 3.2], [0.5, 1.3, -0.7], { train: 1 });
shot(T(48), 'peron', 'pagi', S_, 36, [-0.6, 1.5, 4.2], [0.85, 1.15, 0.1], { cut: true });
shot(T(49), 'peron', 'pagi', S_, 40, [-1.6, 1.6, 0.9], [0.9, 1.1, 0.1], { tag: 'jauh', recede: true });
shot(T(51), 'gerbong', 'siang', C, 62, [-0.5, 1.7, 4.0], [0, 1.3, -0.4]);
shot(T(51) + 1.1, 'gerbong', 'siang', C, 42, [-0.4, 1.55, 3.3], [-0.25, 1.2, -0.4]);
shot(T(53), 'gerbong', 'siang', C, 44, [0.9, 1.35, 2.5], [0.2, 1.1, -0.2]);
shot(T(55), 'gerbong', 'siang', C, 52, [-0.9, 1.5, 2.8], [0.25, 1.25, -0.5]);
shot(T(56), 'gerbong', 'siang', C, 52, [1.2, 1.4, 2.8], [0.05, 1.3, -0.5]);
shot(T(57), 'gerbong', 'siang', C, 40, [0.2, 1.25, 2.8], [0.2, 0.98, -0.2]);
shot(T(58), 'gerbong', 'siang', C, 38, [-0.8, 1.5, 2.4], [0.2, 0.95, -0.2]);
shot(T(59), 'gerbong', 'siang', C, 36, [0.6, 1.6, 2.2], [0.2, 0.86, -0.1]);
shot(T(60), 'gerbong', 'siang', C, 34, [1.0, 1.35, 2.5], [0.1, 0.95, -0.15]);
shot(T(62), 'surat', 'siang', C, 40, [0.06, 1.3, 6.05], [0.0, 1.22, 4.0], { tag: 'surat', cut: true });
shot(T(64), 'teras', 'kenang', H, 28, [0.3, 1.7, 2.4], [-0.55, 2.02, -0.55], { tag: 'sangkarKosong', cut: true });
shot(T(65), 'teras', 'kenang', H, 40, [1.2, 1.5, 3.2], [-0.25, 1.5, -0.5], { tag: 'flash' });
shot(T(66), 'surat', 'siang', C, 38, [-0.1, 1.28, 6.0], [0.0, 1.18, 4.0], { tag: 'surat', cut: true });
shot(T(67), 'kit', 'kenang', K, 36, [0.5, 1.55, 2.4], [-0.35, 1.25, -0.7], { cut: true });
shot(T(68), 'kit', 'kenang', K, 38, [0.4, 1.65, 2.3], [-0.2, 1.05, -0.45]);
shot(T(69), 'gerbong', 'siang', C, 30, [-0.3, 1.35, 2.7], [0.2, 1.1, -0.2], { cut: true });
shot(T(70), 'gerbong', 'siang', C, 26, [0.8, 1.3, 2.5], [0.2, 1.08, -0.2]);
shot(T(71), 'gerbong', 'siang', C, 20, [0.2, 1.18, 2.7], [0.2, 1.14, -0.2]);
shot(T(72), 'gerbong', 'siang', C, 36, [-0.9, 1.45, 2.6], [0.2, 1.0, -0.2]);
for (const [i, who] of [[73, 'I'], [74, 'R'], [75, 'I'], [76, 'R'], [78, 'I'], [79, 'R'], [80, 'I'], [83, 'I']]) who === 'I' ? shot(T(i), 'kit', 'dapur', K, i >= 80 ? 24 : 30, i >= 83 ? [-0.3, 1.4, 2.4] : [0.55, 1.5, 2.3], [-0.35, 1.28, -0.75], { cut: true }) : shot(T(i), 'gerbong', 'siang', C, i === 79 ? 24 : 28, i === 76 ? [-0.6, 1.3, 2.4] : [0.8, 1.35, 2.5], [0.2, 1.1, -0.2], { cut: true });
shot(T(84), 'jkt', 'malam', J, 52, [1.6, 2.1, 5.2], [-0.2, 1.4, -0.8], { cut: true });
shot(T(85), 'jkt', 'malam', J, 36, [0.1, 1.45, 3.8], [0, 1.25, 0.2]);
shot(T(85) + 2.3, 'jkt', 'malam', J, 54, [-0.9, 2.9, 4.6], [0.1, 1.0, -0.2]);
shot(T(86), 'jkt', 'malam', J, 32, [-1.1, 1.3, 3.0], [0, 1.05, 0.2]);
shot(T(87), 'jkt', 'malam', J, 30, [0.9, 1.4, 3.1], [0, 1.15, 0.2]);
shot(T(87) + 1.7, 'jkt', 'malam', J, 22, [0, 1.38, 3.6], [0, 1.3, 0.2]);
shot(T(88), 'jkt', 'malam', J, 50, [0.6, 2.4, 5.6], [0, 1.2, -0.3]);
SHOTS.sort((a, b) => a.t - b.t);
const shotAt = t => { let i = 0; while (i < SHOTS.length - 1 && t >= SHOTS[i + 1].t) i++; return i; };
const still = (i, t) => { const s = SHOTS[i], e = 0.07 * (1 - Math.exp(-Math.max(0, t - s.t) * 0.35)); let p = s.p.map((v, j) => lerp(v, s.look[j], e)), look = s.look.slice();
  if (s.follow) { const x = roadX(t); p[0] += x; look[0] += x; }
  if (s.train) { const g = gone(t); p[0] += g; look[0] += g; }
  if (s.recede) { const d = Math.max(0, t - s.t); p[0] -= d * 0.9 + d * d * 0.12; p[1] += d * 0.05; }
  return { fov: s.fov, p, look }; };
const GL = 0.32;
const gliding = t => { const i = shotAt(t); return i > 0 && !SHOTS[i].cut && SHOTS[i].set === SHOTS[i - 1].set && t - SHOTS[i].t < GL; };
const rain0 = new THREE.Color();
const camAt = t => {
  const i = shotAt(t), s = SHOTS[i]; let c = still(i, t);
  if (gliding(t)) { const a = still(i - 1, s.t), e = smooth((t - s.t) / GL); c = { fov: lerp(a.fov, c.fov, e), p: a.p.map((v, j) => lerp(v, c.p[j], e)), look: a.look.map((v, j) => lerp(v, c.look[j], e)) }; }
  camera.fov = c.fov; camera.updateProjectionMatrix(); camera.position.set(...c.p); camera.lookAt(...c.look); FOCUS.value = Math.hypot(c.p[0] - c.look[0], c.p[1] - c.look[1], c.p[2] - c.look[2]); camera.updateMatrixWorld();
  const [sk, ht, hb, hi, sc, si, tint] = LIGHT[s.light]; sky.position.copy(camera.position); sky.material.color.set(sk); scene.fog.color.set(sk); hemi.color.set(ht); hemi.groundColor.set(hb); hemi.intensity = hi; sun.color.set(sc); sun.intensity = si;
  for (const a of ALL) a.m.material.color.set(tint); for (const e of extras) e.m.material.color.set(tint);
  rain.visible = s.set === 'jkt';
  const X = c.look[0]; sun.position.set(X + 3.4, 6.4, 4.8); sun.target.position.set(X, 0, -1.5); sun.target.updateMatrixWorld();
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

// ---------- caption pendek (satu kata disorot), penanda, watermark ----------
const HOT = /(nangis|ibu|bapak|burung|kosong|amplop|pulang|sinyal|jakarta|kelilipan|bersambung|surat|bekal|nasi)/i;
const CAPS = [];
for (const l of LN) { const w = l.words; for (let i = 0; i < w.length;) { const g = [w[i]]; let j = i + 1; while (j < w.length && g.length < 3 && !/[,.!?]$/.test(g[g.length - 1][0]) && g.map(x => x[0]).join(' ').length + w[j][0].length < 19) g.push(w[j++]); CAPS.push({ t0: g[0][1], t1: j < w.length ? w[j][1] : l.t1, w: g.map(x => x[0]) }); i = j; } }
const TAGS = [[0.15, 'PART 1'], [T(5), 'JAM 3 PAGI'], [T(29), 'STASIUN'], [T(84), 'JAKARTA, MALAM']];
function caption(t) {
  const k = HH / 1280, i = CAPS.findIndex((c, i) => t >= c.t0 && t < (CAPS[i + 1] ? Math.min(CAPS[i + 1].t0, c.t1 + 0.25) : c.t1 + 0.3));
  if (i >= 0 && !(t >= T(88))) {
    const c = CAPS[i], words = c.w.map(w => w.replace(/[,.]$/, '')); let hot = words.findIndex(w => HOT.test(w)); if (hot < 0) hot = words.length - 1;
    let px = 50 * k; out.font = `900 ${px}px InterB, sans-serif`; const full = out.measureText(words.join(' ')).width; if (full > WW * 0.9) { px *= WW * 0.9 / full; out.font = `900 ${px}px InterB, sans-serif`; }
    let x = WW / 2 - out.measureText(words.join(' ')).width / 2; const y = HH * 0.775;
    out.textAlign = 'left'; out.textBaseline = 'middle'; out.lineJoin = 'round'; out.lineWidth = px * 0.22; out.strokeStyle = '#120a06';
    words.forEach((w, j) => { out.strokeText(w, x, y); out.fillStyle = j === hot ? '#ffe23c' : '#fff'; out.fillText(w, x, y); x += out.measureText(w + ' ').width; });
  }
  const g = TAGS.find(([a]) => t >= a && t < a + 1.6);
  if (g) { const s = back(clamp((t - g[0]) / 0.18)), px = 36 * k; out.save(); out.translate(WW / 2, HH * 0.14); out.scale(s, s); out.font = `900 ${px}px InterB, sans-serif`; const w = out.measureText(g[1]).width + px * 1.2; out.beginPath(); out.roundRect(-w / 2, -px * 0.85, w, px * 1.7, px * 0.35); out.fillStyle = '#e8362c'; out.fill(); out.lineWidth = px * 0.14; out.strokeStyle = '#fff'; out.stroke(); out.fillStyle = '#fff'; out.textAlign = 'center'; out.textBaseline = 'middle'; out.fillText(g[1], 0, px * 0.05); out.restore(); }
  if (t >= T(88)) { const s = back(clamp((t - T(88)) / 0.25)); out.fillStyle = `rgba(8,8,20,${0.45 * clamp((t - T(88)) / 0.6)})`; out.fillRect(0, 0, WW, HH); out.save(); out.translate(WW / 2, HH * 0.3); out.scale(s, s); out.textAlign = 'center'; out.textBaseline = 'middle'; out.lineJoin = 'round'; out.strokeStyle = '#120a06'; for (const [txt, y, px, col] of [['BERSAMBUNG...', 0, 76, '#ffe23c'], ['lanjut di part 2', 80, 34, '#fff']]) { out.font = `900 ${px * k}px InterB, sans-serif`; out.lineWidth = px * k * 0.2; out.strokeText(txt, 0, y * k); out.fillStyle = col; out.fillText(txt, 0, y * k); } out.restore(); }
  // watermark
  out.save(); out.globalAlpha = 0.42; out.font = `900 ${27 * k}px InterB, sans-serif`; out.textAlign = 'center'; out.textBaseline = 'middle'; out.lineJoin = 'round'; out.lineWidth = 3 * k; out.strokeStyle = '#000'; out.strokeText('Lakonara', WW / 2, HH * 0.075); out.fillStyle = '#fff'; out.fillText('Lakonara', WW / 2, HH * 0.075); out.restore();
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
