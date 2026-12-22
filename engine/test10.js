// Tes 10 detik tanpa dialog: dunia 3D halaman warung, pencahayaan + bayangan + depth of field, karakter 2D.
import * as THREE from 'three';
import { drawChar, CW, CH, OY, FOOT, RAKA, PAK, REST, lerpArm } from './char2.js';

const Q = new URLSearchParams(location.search), WW = +(Q.get('w') || 720), HH = +(Q.get('h') || 1280);
const DUR = 10, PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => ease((t - a) / (b - a));
const back = x => { x = clamp(x); const c = 1.5; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const R = (a, b) => a + rnd() * (b - a);
try { const f = new FontFace('AntonF', 'url(./node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2)'); await f.load(); document.fonts.add(f); } catch (e) {}

const canvas = document.createElement('canvas'); canvas.width = WW; canvas.height = HH; document.body.appendChild(canvas);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setSize(WW, HH, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#cfe6ee', 26, 90);
const camera = new THREE.PerspectiveCamera(40, WW / HH, 0.1, 200);

// ---------- tekstur ----------
const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tx = (draw, w, h, rep) => { const [c, g] = cnv(w, h); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
const speck = (base, cols, n, r0, r1) => (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; const x = rnd() * w, y = rnd() * h, r = R(r0, r1); for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { g.beginPath(); g.ellipse(x + dx, y + dy, r, r * 0.65, i, 0, 7); g.fill(); } } };
const LM = (color, map) => new THREE.MeshLambertMaterial({ color, map: map || null });
const T_SOIL = tx(speck('#7a5238', ['#8d6447', '#66432d', '#9a7152', '#5a3a28'], 1400, 1.5, 7), 512, 512, [7, 7]);
const T_WALL = tx(speck('#f3e2ae', ['rgba(160,120,50,0.06)', 'rgba(255,255,230,0.10)'], 500, 3, 18), 512, 512, [2, 1]);
const T_TILE = tx((g, w, h) => { g.fillStyle = '#cfc9bd'; g.fillRect(0, 0, w, h); for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) { g.fillStyle = (x + y) % 2 ? '#e4dfd2' : '#d8d2c3'; g.fillRect(x * w / 2 + 3, y * h / 2 + 3, w / 2 - 6, h / 2 - 6); } }, 256, 256, [9, 3]);
const T_WOOD = tx((g, w, h) => { g.fillStyle = '#8a5230'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? 'rgba(255,210,150,0.10)' : 'rgba(50,20,0,0.14)'; g.fillRect(rnd() * w, 0, R(2, 6), h); } }, 256, 256);
const T_GRASS = tx(speck('#5d9440', ['#6fab49', '#4c8034', '#86b854'], 1600, 1.5, 6), 512, 512, [24, 24]);

const add = (geo, mat, x, y, z, o = {}) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = o.cast !== false; m.receiveShadow = true; (o.parent || scene).add(m); return m; };
const BX = (w, h, d, mat, x, y, z, o) => add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, o);
const CY = (r, h, mat, x, y, z, o = {}) => add(new THREE.CylinderGeometry(o.rt ?? r, r, h, o.seg || 14), mat, x, y, z, o);

// ---------- cahaya + langit ----------
scene.add(new THREE.HemisphereLight('#cfe8ff', '#a8764a', 1.25));
const sun = new THREE.DirectionalLight('#ffe2b0', 2.7); sun.position.set(-5, 8, 6); sun.target.position.set(0, 0, -2);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; scene.add(sun, sun.target);
add(new THREE.SphereGeometry(95, 24, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: tx((g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5aa8e6'); gr.addColorStop(0.47, '#b9def2'); gr.addColorStop(0.55, '#e9f3ee'); gr.addColorStop(1, '#e9f3ee'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, 8, 256) }), 0, 0, 0, { cast: false });

// ---------- tanah ----------
const flat = (w, d, mat, x, y, z) => { const m = add(new THREE.PlaneGeometry(w, d), mat, x, y, z, { cast: false }); m.rotation.x = -PI / 2; return m; };
flat(160, 160, LM('#ffffff', T_GRASS), 0, -0.03, 0);
flat(9, 7.6, LM('#ffffff', T_SOIL), 0, 0, 0.9);
BX(9, 0.14, 1.6, LM('#ffffff', T_TILE), 0, 0.05, -2.85, { cast: false });
flat(60, 2.6, LM('#5d6066'), 0, -0.01, 6.3);
for (let x = -28; x < 29; x += 1.8) flat(0.8, 0.09, LM('#e8e4d4'), x, 0, 6.3);
for (let i = 0; i < 260; i++) add(new THREE.DodecahedronGeometry(R(0.012, 0.04)), LM(rnd() < 0.5 ? '#9c7a5e' : '#6e4c36'), R(-3.5, 3.5), 0.01, R(-2, 4), { cast: false });

// ---------- rumah warung ----------
const wallM = LM('#ffffff', T_WALL), woodM = LM('#ffffff', T_WOOD), white = LM('#f4f1e8'), redA = LM('#c4452f'), redB = LM('#a93a28');
BX(8.4, 3.5, 0.3, wallM, 0, 1.75, -3.8);
BX(8.45, 0.62, 0.04, LM('#c4703f'), 0, 0.42, -3.63);
BX(8.45, 0.05, 0.07, LM('#8c4a28'), 0, 0.75, -3.62);
// pintu + tirai
BX(1.04, 2.14, 0.06, LM('#4a2c1c'), 1.25, 1.17, -3.64);
for (let i = 0; i < 9; i++) CY(0.058, 1.9, LM(i % 2 ? '#e87a9c' : '#d8628a'), 0.82 + i * 0.108, 1.13, -3.6, { seg: 8 });
for (const x of [0.71, 1.79]) BX(0.09, 2.22, 0.14, woodM, x, 1.2, -3.58);
BX(1.17, 0.09, 0.14, woodM, 1.25, 2.33, -3.58);
for (let i = 0; i < 6; i++) BX(1.0, 0.035, 0.05, woodM, 1.25, 2.42 + i * 0.045, -3.62);
// etalase warung
BX(2.3, 1.15, 0.05, LM('#6b4a34'), -1.55, 1.45, -3.62);
for (const y of [1.02, 1.46, 1.9]) { BX(2.3, 0.05, 0.2, woodM, -1.55, y, -3.52); for (let x = -2.6; x < -0.5; x += 0.17) { const h = R(0.14, 0.3); CY(R(0.04, 0.065), h, LM(['#e8a13c', '#d8463c', '#69b45a', '#4a86c8', '#f0d35a', '#f4f1e8'][Math.floor(rnd() * 6)]), x, y + h / 2 + 0.025, -3.5, { seg: 10 }); } }
for (let x = -2.6; x < -0.5; x += 0.15) BX(0.11, R(0.16, 0.24), 0.015, LM(['#e8413c', '#2f9e62', '#f2b824', '#3b78c2'][Math.floor(rnd() * 4)]), x, 2.14, -3.45).rotation.z = R(-0.1, 0.1);
BX(2.4, 0.025, 0.025, LM('#666'), -1.55, 2.28, -3.45);
BX(2.5, 0.8, 0.5, LM('#2f7a5a'), -1.55, 0.45, -3.28); BX(2.6, 0.07, 0.6, woodM, -1.55, 0.89, -3.28);
for (let i = 0; i < 4; i++) { CY(0.11, 0.26, LM('#d9ecf2'), -2.5 + i * 0.3, 1.05, -3.2); CY(0.115, 0.05, LM('#d8463c'), -2.5 + i * 0.3, 1.2, -3.2); }
// papan nama
const signT = tx((g, w, h) => { g.fillStyle = '#1f8a4c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f7f3e4'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28); g.textAlign = 'center'; g.fillStyle = '#ffe14a'; g.font = '92px AntonF, Impact, sans-serif'; g.fillText('WARUNG BU SARI', w / 2, 122); g.fillStyle = '#fff'; g.font = '44px AntonF, Impact, sans-serif'; g.fillText('SEMBAKO · PULSA · ES BATU', w / 2, 188); }, 640, 220);
BX(1.7, 0.6, 0.06, [LM('#14633a'), LM('#14633a'), LM('#14633a'), LM('#14633a'), LM('#ffffff', signT), LM('#14633a')], -1.55, 2.55, -2.95);
// atap genteng, lisplang, tiang
BX(9, 0.13, 0.12, white, 0, 2.86, -2.45);
for (const x of [-3.9, -0.15, 2.45, 3.9]) { BX(0.16, 2.8, 0.16, white, x, 1.4, -2.45); BX(0.25, 0.16, 0.25, LM('#8c4a28'), x, 0.16, -2.45); }
const roof = new THREE.Group(); roof.position.set(0, 3.02, -2.32); roof.rotation.x = 0.42; scene.add(roof);
BX(9.4, 0.08, 2.3, redB, 0, 0, -1.1, { parent: roof });
for (let x = -4.6; x <= 4.6; x += 0.19) { const c = CY(0.075, 2.3, redA, x, 0.05, -1.1, { parent: roof, seg: 8 }); c.rotation.x = PI / 2; }
for (let z = 0; z > -2.3; z -= 0.33) BX(9.4, 0.03, 0.04, redB, 0, 0.115, z, { parent: roof });
BX(8.4, 0.06, 1.3, white, 0, 2.78, -3.05, { cast: false });
for (const x of [-0.9, 2.0]) add(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff6c8' }), x, 2.72, -2.9, { cast: false });
// meteran, bangku
BX(0.22, 0.3, 0.08, white, 2.15, 1.55, -3.6); BX(0.025, 1.0, 0.025, LM('#444'), 2.15, 2.2, -3.6);
BX(1.1, 0.07, 0.35, woodM, 3.0, 0.55, -3.3); for (const x of [2.55, 3.45]) BX(0.07, 0.5, 0.3, woodM, x, 0.3, -3.3);

// ---------- pagar bambu ----------
const bam = [LM('#d9a93e'), LM('#c8942f'), LM('#e3b851')];
for (let x = -3.6; x <= -0.55; x += 0.105) { const h = 0.66 + R(-0.03, 0.04); CY(0.034, h, bam[Math.floor(rnd() * 3)], x, h / 2, -1.25, { seg: 8 }); CY(0.037, 0.02, LM('#8c6420'), x, h * R(0.45, 0.6), -1.25, { seg: 8 }); }
for (const y of [0.22, 0.5]) { const c = CY(0.022, 3.1, bam[1], -2.07, y, -1.21, { seg: 8 }); c.rotation.z = PI / 2; }

// ---------- tanaman ----------
const leafShape = new THREE.Shape(); leafShape.moveTo(0, 0); leafShape.quadraticCurveTo(0.32, 0.38, 0, 1); leafShape.quadraticCurveTo(-0.32, 0.38, 0, 0);
const leafGeo = new THREE.ShapeGeometry(leafShape, 8);
{ const p = leafGeo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i); p.setZ(i, -0.34 * y * y + Math.abs(x) * 0.3); } leafGeo.computeVertexNormals(); }
const greens = ['#3f8f34', '#56a83e', '#2f7a30', '#74b948'].map(c => new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide }));
const leaf = (x, y, z, s, yaw, tilt, m, parent = scene) => { const l = add(leafGeo, m, x, y, z, { parent }); l.scale.setScalar(s); l.rotation.order = 'YXZ'; l.rotation.set(tilt, yaw, 0); return l; };
const sway = [];
const bush = (x, z, s, n = 14) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const m = greens[Math.floor(rnd() * 4)]; for (let i = 0; i < n; i++) leaf(0, R(0, 0.06), 0, s * R(0.7, 1.15), i / n * 2 * PI + R(-0.2, 0.2), R(0.3, 1.0), rnd() < 0.7 ? m : greens[3], g); sway.push([g, rnd() * 7]); };
const tuft = (x, z, s) => { const m = greens[Math.floor(rnd() * 4)]; for (let i = 0; i < 9; i++) { const l = leaf(x + R(-0.06, 0.06), 0, z + R(-0.05, 0.05), 1, R(0, 7), R(0.05, 0.55), m); l.scale.set(s * 0.16, s * R(0.6, 1.1), s * 0.5); } };
for (let x = -3.4; x < -0.7; x += 0.16) tuft(x + R(-0.05, 0.05), -1.05 + R(-0.05, 0.12), R(0.22, 0.34));
for (const [x, z, s] of [[-1.35, -0.5, 0.3], [1.3, -0.75, 0.36], [1.75, -0.2, 0.3], [-1.9, 0.5, 0.34], [2.3, -1.5, 0.42], [-2.7, -0.6, 0.4], [0.05, -0.95, 0.26], [1.15, 1.2, 0.24], [-1.0, 1.55, 0.27]]) bush(x, z, s);
for (let i = 0; i < 46; i++) { const side = rnd() < 0.5 ? -1 : 1; tuft(side * R(1.1, 3.2), R(-1.6, 3), R(0.1, 0.24)); }
// bedeng tanaman padat: kiri-kanan jalan setapak + depan kamera (rendah, tidak menutupi muka)
for (let i = 0; i < 230; i++) { const side = i % 2 ? 1 : -1; const z = R(-0.9, 3.6); tuft(side * R(0.82 + Math.max(0, z) * 0.02, 2.5), z, R(0.2, 0.34)); }
for (const [x, z, s, n] of [[-0.95, 0.75, 0.3, 16], [1.05, 0.55, 0.32, 16], [-1.25, 1.7, 0.36, 18], [1.3, 1.9, 0.34, 18], [-0.55, 2.45, 0.27, 14], [0.95, 2.75, 0.3, 14], [-1.8, 1.1, 0.42, 18], [1.95, 1.1, 0.4, 18], [0.12, 1.15, 0.17, 10]]) bush(x, z, s, n);
for (const [x, z] of [[-1.2, 0.3], [1.25, 0.05], [1.0, 2.2]]) for (let k = 0; k < 14; k++) tuft(x + R(-0.25, 0.25), z + R(-0.2, 0.2), R(0.18, 0.3));
const petal = LM('#fdfaf0'), heart = LM('#f4c430');
const flower = (x, z, h) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); for (let s = 0; s < 4; s++) { const dx = R(-0.11, 0.11), dz = R(-0.08, 0.08), hh = h * R(0.7, 1.1); const st = CY(0.006, hh, greens[0], dx / 2, hh / 2, dz / 2, { parent: g, seg: 5 }); st.rotation.set(dz / hh, 0, -dx / hh); for (let k = 0; k < 5; k++) { const a = k * 2 * PI / 5; const p = add(new THREE.SphereGeometry(0.022, 8, 6), petal, dx + Math.cos(a) * 0.026, hh, dz + Math.sin(a) * 0.026, { parent: g }); p.scale.y = 0.4; } add(new THREE.SphereGeometry(0.012, 8, 6), heart, dx, hh + 0.008, dz, { parent: g }); leaf(dx * 0.6, hh * R(0.2, 0.6), dz * 0.6, 0.1, R(0, 7), 0.9, greens[1], g); } sway.push([g, rnd() * 7]); };
flower(0.66, 1.75, 0.42); flower(-1.05, 0.95, 0.4); flower(1.1, 1.35, 0.3); flower(-0.85, 2.0, 0.34); flower(-1.5, -0.1, 0.45); flower(1.55, 0.5, 0.36);
// pot
for (const [x, z, s] of [[0.45, -2.3, 1], [2.05, -2.35, 1.2], [-3.3, -2.4, 1.1]]) { CY(0.11 * s, 0.26 * s, LM('#c4643a'), x, 0.25, z, { rt: 0.16 * s }); for (let i = 0; i < 12; i++) leaf(x, 0.34 + 0.02 * i, z, R(0.22, 0.34) * s, i * 2.4, R(0.2, 0.9), greens[i % 3]); }

// ---------- pohon ----------
const crownGeo = new THREE.IcosahedronGeometry(1, 2);
const crown = ['#4c9a38', '#5fae42', '#3c8532'].map(c => LM(c));
const bigLeaf = new THREE.InstancedMesh(leafGeo, new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide }), 5200); bigLeaf.castShadow = true; scene.add(bigLeaf);
let li = 0; const dm = new THREE.Object3D(), col = new THREE.Color();
const tree = (x, z, s, detail) => {
  CY(0.11 * s, 1.9 * s, LM('#7a5030'), x, 0.95 * s, z, { rt: 0.07 * s });
  for (let k = 0; k < 4; k++) {
    const cx = x + R(-0.5, 0.5) * s, cy = (2.1 + R(-0.2, 0.5)) * s, cz = z + R(-0.4, 0.4) * s, r = R(0.45, 0.7) * s;
    add(crownGeo, crown[k % 3], cx, cy, cz).scale.setScalar(r * 0.82);
    if (detail) for (let i = 0; i < 110 && li < 5200; i++) { const u = rnd() * 2 - 1, a = rnd() * 2 * PI, q = Math.sqrt(1 - u * u); dm.position.set(cx + q * Math.cos(a) * r, cy + u * r, cz + q * Math.sin(a) * r); dm.rotation.set(R(-1, 1), R(0, 7), R(-1, 1)); dm.scale.setScalar(R(0.14, 0.24)); dm.updateMatrix(); bigLeaf.setMatrixAt(li, dm.matrix); bigLeaf.setColorAt(li, col.set(['#63b342', '#82c653', '#479534'][i % 3])); li++; }
  }
};
tree(-4.9, -2.4, 1.35, true); tree(5.0, -2.8, 1.5, true); tree(-6.5, -7, 1.8, true); tree(4.2, -8, 1.9, true);
for (let i = 0; i < 90; i++) { const x = R(-32, 32), z = R(-34, 24); if (Math.abs(x) < 7 && z > -9 && z < 9) continue; if (Math.abs(z - 6.3) < 2) continue; tree(x, z, R(0.7, 1.4), false); }
bigLeaf.count = li;
// rumah tetangga
const house = (x, z, w, d) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); BX(w, 2, d, LM(['#f4efe0', '#f3dfa6', '#cfe3ea', '#f0cdb6'][Math.floor(rnd() * 4)]), 0, 1, 0, { parent: g }); const roofM = LM(['#c4452f', '#a93a28', '#b85a35'][Math.floor(rnd() * 3)]); for (const s of [-1, 1]) { const r = BX(w + 0.4, 0.14, d * 0.62, roofM, 0, 2.38, s * d * 0.25, { parent: g }); r.rotation.x = s * 0.45; } for (const dx of [-w * 0.25, w * 0.25]) BX(0.5, 0.6, 0.05, LM('#4a6b8a'), dx, 1.1, d / 2 + 0.01, { parent: g }); };
for (const x of [-16, -11, 8.6, 13.4, 18]) house(x, R(-5, -2), R(3, 4), R(3, 3.6));
for (let x = -22; x <= 22; x += 5.5) { house(x + R(-1, 1), R(-15, -12), R(3, 4), 3.4); house(x + R(-1, 1), R(-25, -21), R(3, 4.2), 3.4); house(x + R(-1, 1), R(11.5, 14), R(3, 4), 3.4); }

// ---------- motor ----------
{ const m = new THREE.Group(); m.position.set(1.18, 0, -1.6); m.rotation.y = -0.16; m.scale.setScalar(1.08); scene.add(m);
  const blue = new THREE.MeshPhongMaterial({ color: '#1f6fd0', shininess: 80, specular: '#99bbee' }), black = LM('#1c1c22'), chrome = new THREE.MeshPhongMaterial({ color: '#c9ced4', shininess: 90 });
  const cap = (r, l, mat, x, y, z, rz) => { const c = add(new THREE.CapsuleGeometry(r, l, 6, 14), mat, x, y, z, { parent: m }); c.rotation.z = rz; return c; };
  for (const x of [-0.46, 0.46]) { add(new THREE.TorusGeometry(0.19, 0.065, 10, 24), black, x, 0.255, 0, { parent: m }); const h = CY(0.07, 0.09, chrome, x, 0.255, 0, { parent: m }); h.rotation.x = PI / 2; cap(0.05, 0.2, blue, x, 0.48, 0, PI / 2); }
  cap(0.17, 0.4, blue, 0.2, 0.5, 0, PI / 2 + 0.08); cap(0.075, 0.5, black, 0.2, 0.72, 0, PI / 2); cap(0.07, 0.34, blue, -0.3, 0.38, 0, PI / 2);
  cap(0.11, 0.34, blue, -0.43, 0.62, 0, -0.22); cap(0.03, 0.46, chrome, -0.44, 0.52, 0, -0.3);
  const bar = CY(0.022, 0.46, black, -0.36, 0.95, 0, { parent: m }); bar.rotation.x = PI / 2; cap(0.075, 0.06, blue, -0.37, 0.9, 0, PI / 2);
  add(new THREE.SphereGeometry(0.065, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff4c0' }), -0.47, 0.9, 0, { parent: m });
  cap(0.035, 0.4, chrome, 0.3, 0.27, 0.12, PI / 2); add(new THREE.SphereGeometry(0.04, 8, 6), LM('#e03a2a'), 0.6, 0.6, 0, { parent: m });
}

// ---------- karakter ----------
const PX = 1021, TS = 0.75;
const actor = look => {
  const [c, g] = cnv(CW * TS, Math.round(CH * TS)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const w = CW / PX, h = CH / PX;
  const geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2 - (OY + CH - FOOT - 29) / PX, 0);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, fog: false }));
  mesh.castShadow = true; mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5, side: THREE.DoubleSide }); scene.add(mesh);
  const blob = flat(0.55, 0.22, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tx((q, a, b) => { const r = q.createRadialGradient(64, 32, 2, 64, 32, 62); r.addColorStop(0, 'rgba(30,15,5,0.55)'); r.addColorStop(1, 'rgba(30,15,5,0)'); q.setTransform(1, 0, 0, 0.5, 0, 16); q.fillStyle = r; q.fillRect(0, -32, 128, 128); }, 128, 64) }), 0, 0.006, 0); blob.castShadow = false;
  return { mesh, blob, draw(S) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(TS, 0, 0, TS, 0, 0); drawChar(g, look, S); t.needsUpdate = true; } };
};
const raka = actor(RAKA), pak = actor(PAK);

// nilai berkunci: [[t, v], ...] dengan sedikit pantulan
const key = (t, K, f = back) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return lerp(K[i - 1][1], K[i][1], f((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
const blinkAt = (t, L) => Math.max(0, ...L.map(b => 1 - Math.abs(t - b) / 0.09));
const WAVE = { e: [330, 720], h: [355, 520] }, POINT = { e: [300, 830], h: [425, 760] }, HIP = { e: [300, 870], h: [175, 960] }, CHEER = { e: [330, 640], h: [300, 430] };

function actors(t) {
  // Raka: jalan masuk dari kanan, nyapa, ke kamera, kaget lihat motor, ketawa
  const walk = seg(t, 1.7, 3.9), rx = lerp(1.55, 0.37, walk), moving = seg(t, 1.7, 2.0) * (1 - seg(t, 3.6, 3.95));
  const wave = seg(t, 4.0, 4.35) * (1 - seg(t, 5.2, 5.55)), cheer = back((t - 8.35) / 0.4) * (t > 8.35 ? 1 : 0);
  const S = {
    turn: key(t, [[0, -0.55], [3.9, -0.55], [4.25, -0.8], [5.2, -0.8], [5.6, 0], [6.9, 0], [7.25, 0.95], [8.2, 0.95], [8.6, -0.35]]),
    blink: blinkAt(t, [3.1, 5.75, 9.6]),
    walk: walk * 17, walkAmt: moving,
    eyes: t > 7.3 && t < 8.3 ? 'wide' : (t > 8.4 || (t > 5.9 && t < 6.8)) ? 'happy' : 'dot',
    mouth: t > 7.3 && t < 8.3 ? 'o' : (t > 8.4 || (t > 4.2 && t < 6.8)) ? 'grin' : 'smile',
    brow: t > 7.3 && t < 8.3 ? 1 : 0.15,
    armR: lerpArm(REST, WAVE, 0), armL: REST,
    tilt: (t > 8.4 ? Math.sin(t * 17) * 0.035 : 0)
  };
  // lambaian tangan kiri layar (ke arah Pak)
  if (wave > 0) { const w = lerpArm(REST, WAVE, wave); w.h[0] += Math.sin(t * 16) * 55 * wave; S.armL = w; }
  if (cheer > 0) { S.armL = lerpArm(REST, CHEER, cheer); S.armR = lerpArm(REST, CHEER, cheer); }
  raka.draw(S);
  const bob = Math.abs(Math.sin(walk * 17)) * 0.022 * moving + (t > 8.4 ? Math.abs(Math.sin(t * 11)) * 0.035 : Math.sin(t * 2.6) * 0.004);
  raka.mesh.position.set(rx, bob, 0.02); raka.mesh.rotation.z = Math.sin(walk * 17) * 0.025 * moving + Math.sin(t * 1.7) * 0.008 + 0.03 * moving;
  raka.blob.position.set(rx, 0.006, 0.02);
  // Pak
  const point = seg(t, 6.75, 7.1) * (1 - seg(t, 8.15, 8.5)), laugh = t > 8.55;
  const P = {
    turn: key(t, [[0, 0.1], [2.2, 0.1], [2.6, 0.9], [5.4, 0.9], [5.8, 0.25], [6.8, 0.25], [7.1, 0.85], [8.2, 0.85], [8.55, 0.55]]),
    blink: blinkAt(t, [1.4, 4.8, 6.3]),
    eyes: laugh || (t > 4.3 && t < 5.3) ? 'happy' : 'dot',
    mouth: laugh ? 'grin' : (t > 6.95 && t < 8.1) ? 'o' : (t > 4.3 && t < 5.3) ? 'smile' : 'flat',
    brow: t > 6.9 && t < 8.3 ? 0.7 : (t < 4.1 ? -0.5 : 0.1),
    armL: HIP, armR: lerpArm(REST, POINT, back(point)), tilt: laugh ? Math.sin(t * 15 + 1) * 0.04 : 0
  };
  pak.draw(P);
  pak.mesh.position.set(-0.4, laugh ? Math.abs(Math.sin(t * 10 + 1)) * 0.02 : Math.sin(t * 2.2 + 1) * 0.004, -0.02); pak.mesh.rotation.z = Math.sin(t * 1.5 + 2) * 0.008;
  pak.blob.position.set(-0.4, 0.006, -0.02);
  return rx;
}

// ---------- kamera ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SHOTS = [ // t, posisi, target, fov, aperture
  [0.0, V(9, 13, 17), V(0, 0.5, -5), 42, 0.25],
  [1.1, V(5.2, 6.2, 11), V(0, 0.9, -3), 41, 0.4],
  [2.6, V(0.9, 1.35, 5.0), V(0.22, 0.88, 0), 34, 1],
  [3.9, V(0.45, 1.18, 4.4), V(0.05, 0.9, 0), 34, 1],
  [5.2, V(-0.25, 1.1, 4.1), V(0, 0.93, 0), 34, 1],
  [5.85, V(0.5, 1.22, 2.55), V(0.37, 1.18, 0), 34, 1.25],
  [6.75, V(0.4, 1.2, 2.3), V(0.36, 1.19, 0), 34, 1.25],
  [7.25, V(0.85, 1.12, 4.1), V(0.08, 0.95, 0), 36, 0.9],
  [8.3, V(0.6, 1.08, 3.85), V(0.02, 0.95, 0), 36, 0.9],
  [8.7, V(-0.35, 1.05, 4.2), V(0, 0.93, 0), 35, 0.9],
  [10.0, V(-1.0, 2.5, 6.6), V(0.05, 0.95, -0.6), 40, 0.6],
];
function cam(t) {
  let i = 1; while (i < SHOTS.length - 1 && t > SHOTS[i][0]) i++;
  const a = SHOTS[i - 1], b = SHOTS[i]; let k = clamp((t - a[0]) / (b[0] - a[0]));
  k = i <= 2 ? (i === 1 ? k * k : 1 - (1 - k) * (1 - k)) : ease(k);
  const p = a[1].clone().lerp(b[1], k), q = a[2].clone().lerp(b[2], k);
  p.x += Math.sin(t * 1.9) * 0.022 + Math.sin(t * 4.3) * 0.006; p.y += Math.sin(t * 2.7 + 1) * 0.014;
  camera.position.copy(p); camera.lookAt(q); camera.fov = lerp(a[3], b[3], k); camera.updateProjectionMatrix();
  return { focus: p.distanceTo(V(q.x, q.y, 0)), ap: lerp(a[4], b[4], k) };
}

// ---------- pasca: depth of field + grading ----------
const rt = new THREE.WebGLRenderTarget(WW, HH, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(WW, HH) });
const post = new THREE.ShaderMaterial({
  uniforms: { tC: { value: rt.texture }, tD: { value: rt.depthTexture }, res: { value: new THREE.Vector2(WW, HH) }, focus: { value: 4 }, ap: { value: 1 }, near: { value: camera.near }, far: { value: camera.far } },
  vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `uniform sampler2D tC,tD; uniform vec2 res; uniform float focus,ap,near,far; varying vec2 v;
    float dist(vec2 u){ float d=texture2D(tD,u).x; return (near*far)/(far-d*(far-near)); }
    float coc(float z){ return clamp(abs(1./focus-1./z)*ap*85.-1.1,0.,13.)*res.y/1280.; }
    void main(){
      float z=dist(v), r=coc(z); vec3 c=texture2D(tC,v).rgb; float n=1.;
      for(int i=1;i<48;i++){ float fi=float(i), rad=sqrt(fi/48.)*13.*res.y/1280., a=fi*2.39996;
        vec2 u=v+vec2(cos(a),sin(a))*rad/res; float zs=dist(u), rs=coc(zs);
        float cs= zs>z ? min(rs,r*1.6) : rs;           // latar tidak bocor ke objek tajam di depannya
        float w=smoothstep(rad-1.,rad+1.,cs); c+=mix(c/n,texture2D(tC,u).rgb,w); n+=1.; }
      c/=n;
      float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,1.14);
      c*=1.-0.16*smoothstep(.35,.85,length((v-.5)*vec2(.9,1.)));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
  depthTest: false, depthWrite: false
});
const pScene = new THREE.Scene(); pScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));
const pCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

function render(t) {
  actors(t);
  for (const [g, ph] of sway) g.rotation.z = Math.sin(t * 2.1 + ph) * 0.035;
  const { focus, ap } = cam(t);
  for (const a of [raka, pak]) a.mesh.rotation.y = Math.atan2(camera.position.x - a.mesh.position.x, camera.position.z - a.mesh.position.z);
  post.uniforms.focus.value = focus; post.uniforms.ap.value = ap;
  renderer.setRenderTarget(rt); renderer.render(scene, camera);
  renderer.setRenderTarget(null); renderer.render(pScene, pCam);
}
window.DUR = DUR;
window.frame = t => { render(t); return canvas.toDataURL('image/jpeg', 0.95); };
render(0); window.ready = true;
