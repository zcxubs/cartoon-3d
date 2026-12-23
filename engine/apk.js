// Video "Undangan yang Nguras Dompet" (file APK palsu). Timeline dari film/apk-lines.json (align audio asli).
import * as THREE from 'three';
import { drawChar, CW, CH, OY, FOOT, RAKA, PAK, REST, PHONE, SARI, DEDI, RT as PAKRT, WARGA1, WARGA2, lerpArm } from './qchar.js';

const Q = new URLSearchParams(location.search), WW = +(Q.get('w') || 720), HH = +(Q.get('h') || 1280);
const PI = Math.PI;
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

try { const f = new FontFace('InterB', 'url(./node_modules/@fontsource/inter/files/inter-latin-900-normal.woff2)', { weight: '900' }); await f.load(); document.fonts.add(f); } catch (e) {}
const TL = await (await fetch('./film/apk-lines.json')).json(), LN = TL.lines, DUR = TL.duration;
const view = document.createElement('canvas'); view.width = WW; view.height = HH; document.body.appendChild(view); const vg = view.getContext('2d');
canvas.remove();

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
const hemi = new THREE.HemisphereLight('#cfe8ff', '#a8764a', 1.25); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffe2b0', 2.7); sun.position.set(-5, 8, 6); sun.target.position.set(0, 0, -2);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; scene.add(sun, sun.target);
const sky = add(new THREE.SphereGeometry(95, 24, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: tx((g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5aa8e6'); gr.addColorStop(0.47, '#b9def2'); gr.addColorStop(0.55, '#e9f3ee'); gr.addColorStop(1, '#e9f3ee'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, 8, 256) }), 0, 0, 0, { cast: false });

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
const bulbs = []; for (const x of [-0.9, 2.0]) bulbs.push(add(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff6c8' }), x, 2.72, -2.9, { cast: false }));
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

// ---------- properti adegan ----------
const T0 = i => LN[i].t0, T1 = i => LN[i].t1;
const rrect = (g, x, y, w, h, r, fill, lw = 0, st = '#1b100b') => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = st; g.stroke(); } };
const label = (g, s, x, y, px, col, font = 'AntonF') => { g.fillStyle = col; g.textAlign = 'center'; g.font = `${px}px ${font}, Impact, sans-serif`; g.fillText(s, x, y); };
const unlit = map => new THREE.MeshBasicMaterial({ map, transparent: true, side: THREE.DoubleSide, fog: false });
const pic = (w, h, W, H, draw, x, y, z, o = {}) => add(new THREE.PlaneGeometry(w, h), unlit(tx(draw, W, H)), x, y, z, { cast: false, ...o });
// bangku plastik untuk Bu Sari
const stool = new THREE.Group(); stool.position.set(-0.82, 0, -0.2); scene.add(stool); stool.visible = false;
BX(0.4, 0.06, 0.3, LM('#2f8fd0'), 0, 0.42, 0, { parent: stool }); for (const x of [-0.16, 0.16]) for (const z of [-0.11, 0.11]) BX(0.04, 0.42, 0.04, LM('#2a7cb6'), x, 0.21, z, { parent: stool });
const room = (X, wall, floor) => { flat(6, 5, LM(floor), X, 0.001, 0); BX(6, 3.6, 0.1, LM(wall), X, 1.8, -1.6); BX(0.1, 3.6, 5, LM(wall), X - 2.4, 1.8, 0.5); BX(0.1, 3.6, 5, LM(wall), X + 2.4, 1.8, 0.5); BX(6, 0.14, 0.04, woodM, X, 0.07, -1.53); };
// rumah Jono
const JX = 40; room(JX, '#e8cfa0', '#9a6a46');
for (const [dx, y, w] of [[-0.55, 1.75, 0.42], [0.05, 1.9, 0.52], [0.7, 1.72, 0.4]]) pic(w, w * 1.15, 200, 230, (g, W, H) => { rrect(g, 4, 4, W - 8, H - 8, 10, '#6a3f22', 6); rrect(g, 22, 22, W - 44, H - 44, 6, '#bfe0ee'); for (const [x, c] of [[72, '#c8342c'], [128, '#f0ead8']]) { g.fillStyle = '#e8b48a'; g.beginPath(); g.arc(x, 100, 28, 0, 7); g.fill(); rrect(g, x - 30, 130, 60, 68, 22, c); } }, JX + dx, y, -1.53);
BX(0.9, 0.05, 0.45, woodM, JX + 0.85, 0.55, -0.5); for (const x of [0.48, 1.22]) BX(0.05, 0.53, 0.4, woodM, JX + x, 0.27, -0.5);
for (let i = 0; i < 3; i++) CY(0.15, 0.025, LM('#f6f4ee'), JX + 0.75, 0.6 + i * 0.03, -0.5, { seg: 20 });
BX(1.5, 0.45, 0.5, LM('#3f7a6a'), JX - 0.3, 0.23, -1.2); BX(1.5, 0.55, 0.16, LM('#356a5c'), JX - 0.3, 0.7, -1.46);
// kamar penipu
const KX = -40; room(KX, '#3d3a52', '#4a3830');
pic(1.6, 1.0, 640, 400, (g, W, H) => { rrect(g, 4, 4, W - 8, H - 8, 10, '#c08a4a', 10); ['PAK DARTO', 'BU SARI', 'PAK RT', 'BU YUM', 'MAS DONI', 'BU ANI'].forEach((n, i) => { const x = 30 + (i % 3) * 200, y = 30 + Math.floor(i / 3) * 180; rrect(g, x, y, 170, 150, 8, '#fff', 4); rrect(g, x + 55, y + 18, 60, 80, 10, '#2f6fe0', 4); label(g, n, x + 85, y + 134, 28, '#111'); }); g.strokeStyle = '#d8332f'; g.lineWidth = 6; g.beginPath(); g.moveTo(110, 90); g.lineTo(510, 280); g.stroke(); }, KX, 1.65, -1.53);
BX(1.1, 0.06, 0.5, woodM, KX + 0.85, 0.6, -0.55); for (const x of [0.4, 1.3]) BX(0.05, 0.58, 0.45, woodM, KX + x, 0.29, -0.55);
BX(0.5, 0.02, 0.32, LM('#333'), KX + 0.85, 0.64, -0.5); pic(0.5, 0.32, 320, 200, (g, W, H) => { rrect(g, 2, 2, W - 4, H - 4, 8, '#111'); rrect(g, 12, 12, W - 24, H - 24, 4, '#1d4f3a'); label(g, 'UNDANGAN.APK', W / 2, 92, 34, '#8dffb0'); label(g, 'KIRIM KE 200 NOMOR', W / 2, 142, 24, '#fff'); }, KX + 0.85, 0.81, -0.67);
const roomLight = new THREE.PointLight('#ffc070', 0, 6, 1.6); roomLight.position.set(JX + 0.5, 2.1, 0.8); scene.add(roomLight);
const crookLight = new THREE.PointLight('#8affc0', 0, 5, 1.6); crookLight.position.set(KX + 0.7, 1.1, 0.4); scene.add(crookLight);
const lamp = new THREE.PointLight('#ff9a70', 0, 6, 1.6); lamp.position.set(KX - 1.0, 2.0, 0.6); scene.add(lamp);

// ---------- layar HP besar ----------
const screens = {};
const phoneScreen = (key, draw) => { screens[key] = tx((g, w, h) => { rrect(g, 0, 0, w, h, 56, '#14141a'); rrect(g, 20, 20, w - 40, h - 40, 40, '#f5f7fa'); draw(g, w, h); }, 500, 940); };
const bar = (g, w, col, title) => { rrect(g, 20, 20, w - 40, 150, 40, col); label(g, title, w / 2, 130, 52, '#fff'); };
const chat = (g, w, ring) => { bar(g, w, '#1f8a6a', 'NOMOR TAK DIKENAL'); rrect(g, 45, 220, w - 90, 190, 26, '#fff', 4, '#ccd'); label(g, 'Undangan pernikahan,', w / 2, 300, 34, '#222', 'InterB'); label(g, 'mohon kehadirannya', w / 2, 355, 34, '#222', 'InterB'); rrect(g, 45, 440, w - 90, 200, 26, '#e8f1ff', 5, '#2f6fe0'); label(g, 'Undangan', w / 2 - 50, 560, 62, '#111'); label(g, '.apk', w / 2 + 125, 560, 62, ring ? '#d8332f' : '#111'); if (ring) { g.lineWidth = 12; g.strokeStyle = '#d8332f'; g.beginPath(); g.ellipse(w / 2 + 125, 538, 82, 58, -0.08, 0, 7); g.stroke(); } };
phoneScreen('chat', (g, w) => chat(g, w, false)); phoneScreen('apk', (g, w) => chat(g, w, true));
phoneScreen('instal', (g, w) => { bar(g, w, '#555c6a', 'PEMASANG APLIKASI'); rrect(g, w / 2 - 70, 250, 140, 140, 30, '#f0a020', 6); label(g, '?', w / 2, 360, 100, '#fff'); label(g, 'Undangan.apk', w / 2, 480, 56, '#111'); label(g, 'Instal aplikasi ini?', w / 2, 560, 34, '#667', 'InterB'); rrect(g, 60, 700, w - 120, 130, 60, '#22a05a', 8, '#d8332f'); label(g, 'INSTAL', w / 2, 788, 70, '#fff'); });
for (let n = 1; n <= 3; n++) phoneScreen('otp' + n, (g, w) => { bar(g, w, '#c8342c', 'PESAN MASUK'); for (let i = 0; i < n; i++) { rrect(g, 45, 220 + i * 210, w - 90, 180, 24, '#fff', 5, '#c8342c'); label(g, 'KODE RAHASIA', w / 2, 285 + i * 210, 34, '#c8342c'); label(g, ['481 ***', '902 ***', '357 ***'][i], w / 2, 370 + i * 210, 68, '#111'); } });
phoneScreen('pesawat', (g, w) => { bar(g, w, '#f08a1c', 'MODE PESAWAT'); g.fillStyle = '#f08a1c'; g.beginPath(); g.moveTo(250, 250); for (const [x, y] of [[272, 300], [275, 370], [390, 440], [390, 475], [275, 440], [270, 520], [305, 550], [305, 575], [250, 560], [195, 575], [195, 550], [230, 520], [225, 440], [110, 475], [110, 440], [225, 370], [228, 300]]) g.lineTo(x, y); g.fill(); rrect(g, 130, 660, 240, 110, 55, '#22a05a'); g.fillStyle = '#fff'; g.beginPath(); g.arc(315, 715, 45, 0, 7); g.fill(); label(g, 'AKTIF', w / 2, 860, 60, '#111'); });
phoneScreen('aman', (g, w) => { bar(g, w, '#22a05a', 'BANK'); g.beginPath(); g.arc(w / 2, 400, 120, 0, 7); g.fillStyle = '#22a05a'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 30; g.beginPath(); g.moveTo(190, 405); g.lineTo(233, 452); g.lineTo(318, 350); g.stroke(); label(g, 'REKENING DIBLOKIR', w / 2, 630, 48, '#111'); label(g, 'SALDO AMAN', w / 2, 740, 72, '#22a05a'); });
const callScr = (key, st, col) => phoneScreen(key, (g, w) => { bar(g, w, col, st); g.beginPath(); g.arc(w / 2, 390, 115, 0, 7); g.fillStyle = '#9aa3b2'; g.fill(); label(g, '?', w / 2, 435, 130, '#fff'); label(g, 'Nomor tak dikenal', w / 2, 590, 40, '#222', 'InterB'); if (key === 'call') { for (const [x, c] of [[140, '#d8332f'], [360, '#22a05a']]) { g.beginPath(); g.arc(x, 780, 72, 0, 7); g.fillStyle = c; g.fill(); } } else label(g, '00:00', w / 2, 700, 60, '#889'); });
callScr('call', 'PANGGILAN MASUK', '#2f6fe0'); callScr('end', 'PANGGILAN BERAKHIR', '#c8342c');
const big = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.752), new THREE.MeshBasicMaterial({ map: screens.chat, transparent: true, alphaTest: 0.5, fog: false })); scene.add(big);

// ---------- daun depan kamera (lapisan depan, buram) ----------
const fg = new THREE.Group(); scene.add(fg);
for (let i = 0; i < 16; i++) { const l = leaf(R(-0.025, 0.025), R(-0.05, 0.03), R(-0.03, 0.03), R(0.05, 0.1), R(0, 7), R(0.1, 1.1), greens[i % 4], fg); l.castShadow = false; }

// ---------- karakter ----------
const PX = 1021, TS = 0.75;
const actor = look => {
  const [c, g] = cnv(CW * TS, Math.round(CH * TS)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const w = CW / PX, h = CH / PX; const geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2 - (OY + CH - FOOT - 29) / PX, 0);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, fog: false }));
  mesh.castShadow = true; mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5, side: THREE.DoubleSide }); scene.add(mesh);
  let last = '';
  return { mesh, draw(S) { const k = JSON.stringify(S, (_, v) => typeof v === 'number' ? Math.round(v * 500) / 500 : v); if (k === last) return; last = k; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(TS, 0, 0, TS, 0, 0); drawChar(g, look, S); t.needsUpdate = true; } };
};
const JONO = { skin: '#d39a6c', shirt: '#2f8a86', stripes: '#7cc6c0', collar: '#3aa09a', pants: '#55504a', glasses: true, hair: '#6f6f78' };
const PENIPU = { skin: '#c98f62', shirt: '#5a3d8a', collar: '#74549f', pants: '#2e2e36', cap: '#b33a2e', stubble: true };
const CHR = { R: actor(RAKA), B: actor(SARI), D: actor(PAK), J: actor(JONO), P: actor(PENIPU), W1: actor(WARGA1), W2: actor(WARGA2) };
const SEED = { R: 0.3, B: 2.1, D: 4.0, J: 1.2, P: 5.1, W1: 3.3, W2: 0.9 };

const inR = (t, a, b) => t >= a && t < b;
const step = (t, K) => { let v = K[0][1]; for (const [a, x] of K) if (t >= a) v = x; return v; };
const POINT = { e: [300, 830], h: [425, 760] }, HIP = { e: [300, 870], h: [175, 960] }, CHEER = { e: [330, 640], h: [300, 430] }, CHIN = { e: [280, 850], h: [110, 700] }, SHOW = { e: [300, 830], h: [270, 700] }, WAVE = { e: [330, 720], h: [355, 520] };
const arm2 = (t, a, b, t0, d = 0.25) => lerpArm(a, b, back((t - t0) / d));
const off = [8, 0, -12];

// ---------- keadaan karakter ----------
function state(t) {
  const P = {}, S = {};
  for (const k in CHR) { P[k] = off; S[k] = { turn: 0, eyes: 'dot', mouth: 'smile', brow: 0.1, blink: Math.max(0, 1 - Math.abs(((t + SEED[k]) % 2.2) - 1.1) / 0.08), armL: REST, armR: REST }; }
  const set = (k, pos, o = {}) => { P[k] = pos; Object.assign(S[k], o); };
  const walk = (k, t0, t1, x0, x1, z, o = {}) => { const u = clamp((t - t0) / (t1 - t0)), m = u > 0 && u < 1 ? 1 : 0; set(k, [lerp(x0, x1, u), m * Math.abs(Math.sin((t - t0) * 9)) * 0.02, z], { walk: (t - t0) * 9, walkAmt: m, ...o }); };

  // Raka & Pak Darto di halaman
  if (t < T0(5)) {
    set('D', [0.42, 0, 0], { turn: -0.15, armL: PHONE, armR: PHONE, phone: 'bayar', mouth: 'grin', eyes: 'happy' });
    walk('R', 0.3, T0(1) + 0.3, -1.5, -0.42, 0, { turn: 0.7, mouth: 'flat', eyes: 'wide', brow: 0.9 });
    if (t >= T0(1) + 0.3) { set('R', [-0.42, 0, 0], { turn: 0.6, armR: POINT }); Object.assign(S.D, { turn: -0.7, phone: null, armL: HIP, armR: HIP, eyes: 'wide', mouth: 'flat', brow: -0.9 }); }
    if (t >= T0(2)) Object.assign(S.R, { phone: 'bayar', armR: arm2(t, POINT, PHONE, T0(2)), armL: PHONE, sweat: true });
    if (inR(t, T0(4), T0(5))) Object.assign(S.D, { armR: arm2(t, HIP, POINT, T0(4)), armL: HIP, brow: -1 });
  } else if (t < T0(12)) {
    set('D', [0.42, 0, 0], { turn: -0.1, armL: PHONE, armR: PHONE, phone: t > T0(5) + 0.9 ? 'bayar' : null, mouth: t > T0(8) ? 'grin' : 'flat', eyes: t > T0(8) ? 'happy' : 'dot', brow: t > T0(8) ? 0.8 : 0.3 });
    if (inR(t, T0(9), T0(10))) Object.assign(S.D, { armR: arm2(t, PHONE, CHEER, T0(9)), phone: null });
    if (t >= T0(10) - 0.5) walk('R', T0(10) - 0.5, T0(10) + 0.7, -1.5, -0.42, 0, { turn: 0.7, mouth: 'flat', brow: -0.4, eyes: t > T0(11) ? 'wide' : 'dot' });
  } else {
    const bu = T0(22);
    const rx = [-0.42, 0.0], dx = [0.42, 0.84];
    if (t < bu) {
      set('R', [-0.42, 0, 0], { turn: 0.55, phone: t < T0(17) ? 'bayar' : null, armL: t < T0(17) ? PHONE : REST, armR: t < T0(17) ? PHONE : REST, brow: -0.2, mouth: 'flat' });
      set('D', [0.42, 0, 0], { turn: -0.55, mouth: 'flat', brow: -0.6, armL: HIP });
      if (inR(t, T0(15), T0(17))) Object.assign(S.D, { armL: HIP, armR: HIP, brow: -1 });
      if (inR(t, T0(16), T0(17))) S.D.armR = arm2(t, HIP, POINT, T0(16));
      if (t >= T0(17)) { Object.assign(S.D, { phone: 'ok', armL: PHONE, armR: PHONE }); S.R.armR = arm2(t, REST, POINT, T0(17)); }
      if (t >= T0(21)) Object.assign(S.D, { eyes: 'wide', mouth: 'flat', brow: 0.6, sweat: true, turn: 0 });
    } else {
      walk('R', bu, bu + 0.9, rx[0], rx[1], 0); walk('D', bu, bu + 0.9, dx[0], dx[1], 0);
      walk('B', bu + 0.2, T0(23) - 0.1, -2.3, -0.84, 0, { turn: 0.7, mouth: 'o', eyes: 'wide', brow: 0.8, sweat: true });
      Object.assign(S.R, { turn: -0.7, mouth: 'flat', eyes: 'wide', brow: 0.7 }); Object.assign(S.D, { turn: -0.7, mouth: 'flat', brow: 0.6, eyes: 'wide' });
      if (inR(t, T0(24), T0(27))) Object.assign(S.B, { phone: 'ok', armL: PHONE, armR: PHONE, turn: 0, eyes: 'wide', mouth: 'o', sweat: true });
      if (inR(t, T0(27), T0(29))) { S.R.armL = arm2(t, REST, POINT, T0(27)); Object.assign(S.B, { phone: t < T0(28) + 0.4 ? 'ok' : null, armL: PHONE, armR: PHONE, turn: 0.4 }); Object.assign(S.R, { brow: -0.8 }); S.R.armL = REST; S.R.armR = arm2(t, REST, CHEER, T0(27)); }
      if (inR(t, T0(29), T0(34))) { Object.assign(S.R, { phone: 'ok', armL: PHONE, armR: { e: [300, 760], h: [190, 640] }, turn: 0, eyes: 'dot', brow: -0.3 }); Object.assign(S.D, { turn: -0.6, eyes: 'dot' }); Object.assign(S.B, { turn: 0.6, mouth: 'flat', eyes: 'wide', armL: CHIN, sweat: true }); }
      if (inR(t, T0(32) + 1.1, T0(34))) { S.B.eyes = 'happy'; S.B.mouth = 'grin'; S.B.sweat = false; S.B.armL = REST; S.R.mouth = 'grin'; S.D.mouth = 'smile'; }
      if (t >= T0(33)) { P.B = [-0.84, -0.2 * ease((t - T0(33)) / 0.35), 0.02]; }
      if (inR(t, T0(34), T0(41))) { Object.assign(S.D, { phone: 'ok', armL: PHONE, armR: PHONE, turn: 0, eyes: t < T0(37) ? 'wide' : 'happy', mouth: t < T0(37) ? 'o' : 'grin', brow: t < T0(37) ? 0.8 : -0.5 }); Object.assign(S.R, { turn: 0.7, eyes: 'dot', mouth: 'smile', brow: 0.2 }); Object.assign(S.B, { turn: 0.8, mouth: 'flat', eyes: 'dot' }); if (t >= T0(39)) { S.R.mouth = 'grin'; S.B.eyes = 'happy'; S.B.mouth = 'grin'; } }
      if (t >= T0(41)) { Object.assign(S.R, { turn: 0, mouth: 'smile', eyes: 'dot', brow: 0.3 }); Object.assign(S.D, { turn: -0.15, mouth: 'smile' }); Object.assign(S.B, { turn: 0.15, mouth: 'grin', eyes: 'happy' });
        S.R.armR = arm2(t, REST, t < T0(43) ? SHOW : POINT, T0(41)); if (t >= T0(43)) S.D.armL = arm2(t, REST, HIP, T0(43)); if (t >= T0(45)) { const w = lerpArm(REST, WAVE, back((t - T0(45)) / 0.3)); w.h[0] += Math.sin(t * 14) * 45; S.B.armL = w; S.D.armR = w; } }
    }
  }
  // Jono & penipu di tempat masing-masing
  set('J', [JX - 0.15, 0, 0], { turn: Math.sin(t * 2.2) * 0.25, phone: 'ok', armL: PHONE, armR: PHONE, brow: 0.7, eyes: t > T0(20) + 0.5 ? 'happy' : 'dot', mouth: 'smile' });
  if (t >= T0(20)) S.J.armR = arm2(t, PHONE, CHEER, T0(20));
  set('P', [KX - 0.1, 0, 0], { turn: Math.sin(t * 2.6) * 0.3, phone: 'bayar', armL: PHONE, armR: PHONE, brow: -0.7, mouth: 'grin' });
  if (t >= T0(40)) Object.assign(S.P, { eyes: 'wide', mouth: 'o', brow: 1, sweat: true, armR: arm2(t, PHONE, CHEER, T0(40)) });
  // warga mengintip di belakang
  if (t < T0(5) || inR(t, T0(24), T0(34)) || t >= T0(41)) { const up = Math.abs(Math.sin(t * 2.4)) * 0.07; const wx = t < T0(5) ? 1.75 : 2.4; set('W1', [-wx, up, -2.0], { turn: 0.7, mouth: 'o', eyes: 'wide' }); set('W2', [wx + 0.05, 0.07 - up, -2.1], { turn: -0.7, mouth: 'flat' }); }

  // ---------- tidak pernah diam: goyang, noleh, angguk, gestur; mulut cepat 2 bentuk ----------
  const talk = LN.find(l => l.who !== 'N' && t >= l.t0 && t < l.t1);
  for (const k in CHR) {
    const s = S[k], q = SEED[k], talking = talk && talk.who === k, moving = s.walkAmt;
    s.turn += Math.sin(t * 2.3 + q) * 0.16 + Math.sin(t * 4.1 + q * 2) * 0.07;
    s.tilt = (s.tilt || 0) + Math.sin(t * 3.4 + q) * 0.045 + Math.sin(t * 1.7 + q * 3) * 0.025;
    if (talking) {
      s.mouth = Math.floor((t - talk.t0) * 9) % 2 === 0 ? 'o' : 'flat';
      s.tilt += Math.sin(t * 11) * 0.04; s.brow += Math.sin(t * 7) * 0.25;
      if (s.armR === REST && !s.phone) s.armR = lerpArm(REST, SHOW, 0.45 + 0.4 * Math.sin(t * 8));
      else if (!s.phone) s.armR = { e: s.armR.e, h: [s.armR.h[0] + Math.sin(t * 10) * 22, s.armR.h[1] + Math.cos(t * 10) * 26] };
    }
    if (!moving) for (const [a, ph] of [['armL', 0], ['armR', 2]]) { const v = s[a]; if (!s.phone) s[a] = { e: [v.e[0] + Math.sin(t * 3.1 + q + ph) * 10, v.e[1]], h: [v.h[0] + Math.sin(t * 3.1 + q + ph) * 24, v.h[1] + Math.cos(t * 4 + q + ph) * 12] }; }
  }
  return { P, S, talk };
}

// ---------- kamera: tidak pernah diam (orbit + dorong/tarik + goyang tangan) ----------
// [waktu, [x,y,z] target, [jarak awal, akhir], [sudut awal, akhir], [tinggi awal, akhir], opsi]
const C = (t, q, d, a, h = [0.15, 0.12], o = {}) => ({ t, q, d, a, h, ap: 1, fov: 34, ...o });
const one = (t, x, d = [2.6, 2.05], a = [0.35, -0.05], o = {}) => C(t, [x, 1.17, 0], d, a, [0.1, 0.06], o);
const two = (t, x, d = [4.6, 3.9], a = [-0.3, 0.2], o = {}) => C(t, [x, 1.02, 0], d, a, [0.3, 0.15], o);
const ins = (t, scr, x, a = [0.22, -0.18]) => C(t, [x, 1.05, 0.75], [1.95, 1.62], a, [0.02, 0.0], { ins: scr, ap: 1.3 });
const CUTS = [
  C(0, [0.42, 1.1, 0], [9, 2.7], [-0.7, 0.1], [4.5, 0.1], { dur: 1.3, ap: 0.6 }),
  ins(1.35, 'instal', 0.42),
  two(T0(1), 0, [4.8, 3.9], [-0.55, 0.05], { fg: 1 }),
  one(T0(2), -0.42, [2.5, 1.95], [0.45, 0.05], { shake: 1 }),
  one(T0(3), 0.42, [2.7, 1.9], [-0.4, -0.1]),
  two(T0(4), 0, [4.0, 4.5], [0.5, 0.05], { fg: -1 }),
  one(T0(4) + 1.2, 0.42, [2.2, 1.9], [-0.1, -0.45], { shake: 1 }),
  // kilas balik
  C(T0(5), [0.42, 1.0, 0], [6.5, 3.6], [0.85, 0.2], [1.6, 0.25], { fg: -1, wipe: 1, warm: 1 }),
  ins(T0(5) + 1.5, 'chat', 0.42),
  ins(T0(7), 'chat', 0.42, [-0.3, 0.15]),
  one(T0(8), 0.42, [3.0, 2.0], [-0.45, 0.15], { warm: 1 }),
  C(T0(9), [0.42, 1.0, 0], [2.6, 4.0], [0.5, -0.3], [0.05, 0.5], { fg: 1, warm: 1 }),
  two(T0(10), 0, [4.6, 3.8], [0.45, -0.1], { fg: -1, warm: 1 }),
  ins(T0(11), 'apk', 0.42, [-0.25, 0.1]),
  // kembali: penjelasan
  one(T0(12), -0.42, [2.9, 2.2], [0.5, 0.05], { wipe: 1 }),
  ins(T0(13) + 0.3, 'instal', -0.42),
  ins(T0(14), 'otp3', -0.42, [-0.25, 0.2]),
  two(T0(15), 0, [4.3, 3.9], [-0.45, 0.1], { fg: 1 }),
  one(T0(16), 0.42, [2.5, 1.85], [-0.45, -0.05], { shake: 1 }),
  two(T0(17), 0, [3.9, 4.4], [0.35, -0.35], { fg: -1 }),
  one(T0(18), 0.42, [2.6, 2.2], [0.25, -0.25]),
  // rumah Jono
  C(T0(19), [JX - 0.15, 1.1, 0], [4.0, 2.5], [-0.45, 0.05], [0.4, 0.1], { wipe: 1 }),
  C(T0(20), [JX - 0.15, 1.15, 0], [2.3, 1.9], [0.4, 0.1], [0.05, 0.02], { shake: 1 }),
  one(T0(21), 0.42, [2.8, 1.8], [-0.35, 0.05], { wipe: 1 }),
  // Bu Sari datang
  C(T0(22), [-0.3, 1.0, 0], [7.6, 6.8], [0.45, -0.1], [0.7, 0.3], { fg: 1 }),
  one(T0(23), -0.84, [2.7, 1.95], [0.55, 0.15], { shake: 2 }),
  ins(T0(24), 'otp1', -0.84),
  ins(T0(25) + 0.7, 'otp2', -0.84, [-0.2, 0.1]),
  ins(T0(25) + 1.5, 'otp3', -0.84, [0.3, -0.1]),
  C(T0(26), [0, 1.0, 0], [7.0, 7.9], [-0.55, 0.35], [0.1, 0.7], { fg: -1 }),
  one(T0(27), 0, [2.8, 1.85], [-0.4, 0.05], { shake: 2 }),
  ins(T0(28), 'pesawat', 0, [0.35, -0.1]),
  C(T0(29), [0, 1.05, 0], [3.6, 2.5], [0.6, 0.0], [0.25, 0.08], { fg: 1 }),
  two(T0(30), -0.42, [4.2, 3.7], [-0.45, 0.05], { fg: -1 }),
  C(T0(31), [0, 1.0, 0], [7.2, 7.8], [-0.5, 0.45], [0.2, 0.35], { fg: 1 }),
  one(T0(32), 0, [2.9, 2.1], [0.4, -0.15]),
  ins(T0(32) + 1.1, 'aman', 0),
  C(T0(33), [-0.7, 1.0, 0], [3.6, 2.4], [0.5, 0.05], [0.5, 0.15], { fg: -1 }),
  // telepon
  one(T0(34), 0.84, [3.0, 2.0], [-0.55, -0.05], { shake: 1 }),
  ins(T0(35), 'call', 0.84),
  C(T0(36), [KX - 0.1, 1.1, 0], [3.8, 2.0], [0.5, -0.1], [0.5, 0.05], { wipe: 1 }),
  one(T0(37), 0.84, [2.6, 1.75], [-0.4, 0.0], { wipe: 1 }),
  C(T0(38), [0, 1.02, 0], [7.4, 6.9], [-0.4, 0.25], [0.35, 0.2], { fg: 1 }),
  one(T0(39), 0.84, [2.3, 1.85], [-0.05, -0.45], { shake: 1 }),
  C(T0(40), [KX - 0.1, 1.15, 0], [2.6, 1.8], [-0.35, 0.1], [0.05, 0.02], { wipe: 1, shake: 2 }),
  ins(T0(40) + 0.8, 'end', KX - 0.1),
  // penutup
  C(T0(41), [0, 1.02, 0], [8.8, 7.4], [-0.55, 0.0], [0.9, 0.2], { wipe: 1, fg: -1 }),
  one(T0(42), 0, [2.6, 2.1], [0.35, -0.1]),
  ins(T0(43), 'apk', 0, [-0.3, 0.2]),
  C(T0(44), [0, 1.0, 0], [7.2, 7.8], [0.5, -0.3], [0.2, 0.4], { fg: 1 }),
  C(T0(45), [0, 1.0, 0], [7.8, 7.2], [-0.35, 0.15], [0.3, 0.2]),
  C(T1(45) - 0.4, [0, 0.9, -1], [6.6, 17], [0.15, 0.8], [0.3, 8], { ap: 0.5 }),
];
let CUT = null;
function cam(t) {
  let i = 0; while (i < CUTS.length - 1 && t >= CUTS[i + 1].t) i++;
  const c = CUT = CUTS[i], end = i < CUTS.length - 1 ? CUTS[i + 1].t : DUR, u = clamp((t - c.t) / (c.dur || Math.max(0.5, end - c.t)));
  const k = c.dur ? ease(u) : lerp(u, ease(u), 0.2);
  const punch = i ? 1 + 0.16 * (1 - ease((t - c.t) / 0.22)) : 1;
  const d = lerp(c.d[0], c.d[1], k) * punch, a = lerp(c.a[0], c.a[1], k), h = lerp(c.h[0], c.h[1], k);
  const q = new THREE.Vector3(...c.q), p = new THREE.Vector3(q.x + Math.sin(a) * d, q.y + h, q.z + Math.cos(a) * d);
  const sh = c.shake ? c.shake * 0.035 * Math.max(0, 1 - (t - c.t) / 0.45) : 0, n = Math.min(d, 5) * 0.009;
  p.x += Math.sin(t * 2.9) * n + Math.sin(t * 6.3) * n * 0.35 + Math.sin(t * 71) * sh; p.y += Math.sin(t * 3.7 + 1) * n * 0.8 + Math.sin(t * 57) * sh;
  q.x += Math.sin(t * 2.1 + 2) * n * 0.5; q.y += Math.sin(t * 3.0) * n * 0.4;
  camera.position.copy(p); camera.lookAt(q); camera.rotateZ(Math.sin(t * 1.6 + i) * 0.012); camera.fov = c.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  fg.visible = !!c.fg;
  if (c.fg) { const f = 0.85, hh = f * Math.tan(c.fov * PI / 360), hw = hh * WW / HH; fg.position.set(c.fg * hw * (1.15 - 0.3 * Math.sin(u * PI)), -hh * (0.75 - u * 0.25), -f).applyMatrix4(camera.matrixWorld); fg.rotation.set(Math.sin(t * 2) * 0.08, t * 0.25, Math.sin(t * 2.6) * 0.1); }
  return { c, focus: p.distanceTo(q), ap: c.ap };
}

// ---------- cahaya per tempat ----------
const MOOD = {
  day: { sun: 2.7, sunC: '#ffe2b0', hemi: 1.25, hemiC: '#cfe8ff', ch: '#ffffff' },
  warm: { sun: 2.4, sunC: '#ffc070', hemi: 1.15, hemiC: '#ffe6c0', ch: '#fff0d8' },
  jono: { sun: 0.3, sunC: '#ffd0a0', hemi: 0.9, hemiC: '#ffe8d0', ch: '#fff2e0' },
  crook: { sun: 0.1, sunC: '#8090c0', hemi: 0.45, hemiC: '#8a80c0', ch: '#b4b8d8' },
};
function mood(c) {
  const where = c.q[0] > 20 ? 'jono' : c.q[0] < -20 ? 'crook' : c.warm ? 'warm' : 'day', M = MOOD[where];
  sun.intensity = M.sun; sun.color.set(M.sunC); hemi.intensity = M.hemi; hemi.color.set(M.hemiC); roomLight.intensity = where === 'jono' ? 4 : 0; crookLight.intensity = where === 'crook' ? 3 : 0; lamp.intensity = where === 'crook' ? 3 : 0;
  for (const a of Object.values(CHR)) a.mesh.material.color.set(M.ch);
}

// ---------- render ----------
function shot(t) {
  const { P, S, talk } = state(t); const info = cam(t); mood(info.c);
  for (const k in CHR) {
    const a = CHR[k], p = P[k], s = S[k], q = SEED[k]; a.mesh.visible = p !== off; if (p === off) continue; a.draw(s);
    const hop = talk && talk.who === k ? Math.abs(Math.sin(t * 9)) * 0.022 : 0;
    a.mesh.position.set(p[0] + Math.sin(t * 2.2 + q) * 0.014, p[1] + Math.abs(Math.sin(t * 3.3 + q)) * 0.014 + hop, p[2]);
    a.mesh.scale.y = 1 + Math.sin(t * 5 + q) * 0.012;
    a.mesh.rotation.y = Math.atan2(camera.position.x - p[0], camera.position.z - p[2]);
    a.mesh.rotation.z = Math.sin(t * 2.7 + q) * 0.028 + (s.walkAmt ? Math.sin(s.walk) * 0.025 : 0);
  }
  stool.visible = t >= T0(33) && t < T0(34);
  for (const [g, ph] of sway) g.rotation.z = Math.sin(t * 2.6 + ph) * 0.05;
  big.visible = !!info.c.ins; let ap = info.ap;
  if (info.c.ins) { const pop = back((t - info.c.t) / 0.24); big.material.map = screens[info.c.ins]; big.position.set(info.c.q[0] + Math.sin(t * 2.7) * 0.01, 1.09 - (1 - pop) * 0.25 + Math.sin(t * 3.9) * 0.008, 0.75); big.scale.setScalar(0.6 + 0.4 * pop); big.rotation.set(0, Math.sin(t * 2.4) * 0.14, Math.sin(t * 3.1) * 0.03); ap = 1.4; }
  post.uniforms.focus.value = info.focus; post.uniforms.ap.value = ap;
  renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.render(pScene, pCam);
}

// ---------- caption 1-2 kata ----------
const HOT = /(instal|jangan|apk|rekening|mode|pesawat|klik|diblokir|utuh|polisi|tut\b|prasmanan|kode)/i;
const CAPS = [];
for (const l of LN) { const w = l.words; for (let i = 0; i < w.length;) { let txt = w[i][0], j = i + 1; if (j < w.length && !/[,.!?]$/.test(txt) && (txt.length + w[j][0].length) <= 13) { txt += ' ' + w[j][0]; j++; } const t0 = w[i][1], t1 = j < w.length ? w[j][1] : l.t1, hot = HOT.test(txt); txt = txt.replace(/[,.]$/, ''); CAPS.push({ t0, t1, txt: hot ? txt.toUpperCase() : txt, hot }); i = j; } }
function caption(t) {
  const c = CAPS.find((c, i) => t >= c.t0 && t < (CAPS[i + 1] ? Math.min(CAPS[i + 1].t0, c.t1 + 0.25) : c.t1 + 0.4)); if (!c) return;
  const pop = 0.82 + 0.18 * back((t - c.t0) / 0.12); let px = WW * (c.hot ? 0.1 : 0.084);
  vg.font = `900 ${px}px InterB, sans-serif`; const wd = vg.measureText(c.txt).width; if (wd > WW * 0.9) px *= WW * 0.9 / wd;
  vg.save(); vg.translate(WW / 2, HH * (CUT && CUT.ins ? 0.855 : 0.69)); vg.scale(pop, pop); vg.font = `900 ${px}px InterB, sans-serif`; vg.textAlign = 'center'; vg.textBaseline = 'middle'; vg.lineJoin = 'round'; vg.lineWidth = px * 0.24; vg.strokeStyle = '#120a06'; vg.strokeText(c.txt, 0, 0); vg.fillStyle = c.hot ? '#ffe23c' : '#fff'; vg.fillText(c.txt, 0, 0); vg.restore();
}

// ---------- bingkai: sapuan buram saat pindah tempat ----------
function render(t) {
  shot(t); vg.drawImage(canvas, 0, 0);
  for (const c of CUTS) if (c.wipe && Math.abs(t - c.t) < 0.16) { const u = (t - c.t + 0.16) / 0.32; vg.save(); vg.filter = `blur(${WW * 0.06}px)`; vg.fillStyle = '#5a3418'; vg.fillRect(lerp(WW * 1.15, -WW * 1.5, u), -100, WW * 1.3, HH + 200); vg.restore(); }
  caption(t);
}
window.DUR = DUR;
window.frame = t => { render(t); return view.toDataURL('image/jpeg', 0.95); };
render(0); window.ready = true;
