// Video "Laris, Tapi Duitnya Nggak Ada" (stiker QRIS palsu). Timeline dari film/qris-lines.json (align audio asli).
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
const TL = await (await fetch('./film/qris-lines.json')).json(), LN = TL.lines, DUR = TL.duration;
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
const fakeQR = (g, x, y, sz, seed) => { let q = seed; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; const c = sz / 21; g.fillStyle = '#111'; for (let i = 0; i < 21; i++) for (let j = 0; j < 21; j++) if (r() < 0.48) g.fillRect(x + i * c, y + j * c, c + 0.5, c + 0.5); for (const [a, b] of [[0, 0], [14, 0], [0, 14]]) { g.fillStyle = '#fff'; g.fillRect(x + a * c - c, y + b * c - c, 9 * c, 9 * c); g.fillStyle = '#111'; g.fillRect(x + a * c, y + b * c, 7 * c, 7 * c); g.fillStyle = '#fff'; g.fillRect(x + (a + 1) * c, y + (b + 1) * c, 5 * c, 5 * c); g.fillStyle = '#111'; g.fillRect(x + (a + 2) * c, y + (b + 2) * c, 3 * c, 3 * c); } };
const qrTex = (head, seed) => tx((g, w, h) => { rrect(g, 4, 4, w - 8, h - 8, 26, '#fff', 8); rrect(g, 20, 20, w - 40, 84, 16, head); label(g, 'QRIS', w / 2, 86, 66, '#fff'); fakeQR(g, 66, 126, 268, seed); label(g, 'WARUNG BU SARI', w / 2, 448, 40, '#111'); }, 400, 480);
const unlit = map => new THREE.MeshBasicMaterial({ map, transparent: true, side: THREE.DoubleSide, fog: false });
const TABX = -0.2, TABZ = 0.16;
const tbl = new THREE.Group(); tbl.position.set(TABX, 0, TABZ); scene.add(tbl);
BX(0.46, 0.05, 0.3, woodM, 0, 0.5, 0, { parent: tbl }); for (const x of [-0.19, 0.19]) for (const z of [-0.11, 0.11]) BX(0.035, 0.48, 0.035, woodM, x, 0.24, z, { parent: tbl });
const realQR = add(new THREE.PlaneGeometry(0.22, 0.264), unlit(qrTex('#c8342c', 5)), 0, 0.665, 0.01, { parent: tbl, cast: false });
const peel = new THREE.Group(); peel.position.set(-0.11, 0.533, 0.016); tbl.add(peel);
const fakeSt = add(new THREE.PlaneGeometry(0.222, 0.266), unlit(qrTex('#2357c8', 91)), 0.111, 0.133, 0, { parent: peel, cast: false });
const card = add(new THREE.PlaneGeometry(0.3, 0.3), unlit(tx((g, w, h) => { rrect(g, 6, 6, w - 12, h - 12, 8, '#b98a52', 9); label(g, 'BAYAR', w / 2, 130, 92, '#2a1608'); label(g, 'TUNAI DULU', w / 2, 232, 64, '#2a1608'); }, 320, 320)), 0, 0.68, 0.04, { parent: tbl, cast: false });
// stiker di tangan pelaku + tas
const handSt = add(new THREE.PlaneGeometry(0.17, 0.2), unlit(qrTex('#2357c8', 91)), 0, 0, 0, { cast: false });
const bag = new THREE.Group(); scene.add(bag); BX(0.24, 0.22, 0.12, LM('#5a3a22'), 0, 0, 0, { parent: bag }); add(new THREE.TorusGeometry(0.08, 0.012, 8, 20, PI), LM('#3a2414'), 0, 0.11, 0, { parent: bag }); for (let i = 0; i < 3; i++) { const p = add(new THREE.PlaneGeometry(0.09, 0.11), unlit(qrTex('#2357c8', 91)), -0.07 + i * 0.07, 0.13, 0.02 - i * 0.01, { parent: bag, cast: false }); p.rotation.z = 0.3 - i * 0.3; }
// kamar pelaku (jauh di samping)
const RX = 40; { const wm = LM('#5a5660'), fl = LM('#6a4a36'); flat(6, 5, fl, RX, 0.001, 0); BX(6, 3.6, 0.1, wm, RX, 1.8, -1.6); BX(0.1, 3.6, 5, wm, RX - 2.4, 1.8, 0.5); BX(0.1, 3.6, 5, wm, RX + 2.4, 1.8, 0.5);
  const board = add(new THREE.PlaneGeometry(1.5, 1.05), unlit(tx((g, w, h) => { rrect(g, 4, 4, w - 8, h - 8, 10, '#c08a4a', 10); const nm = ['BAKSO PAK MIN', 'WARUNG TEH ANI', 'TOKO BERKAH', 'ES KELAPA', 'PECEL BU YUM', 'FOTOKOPI JAYA']; nm.forEach((n, i) => { const x = 30 + (i % 3) * 200, y = 34 + Math.floor(i / 3) * 210; rrect(g, x, y, 160, 180, 8, '#fff', 4); fakeQR(g, x + 30, y + 16, 100, 7 + i); label(g, n, x + 80, y + 156, 22, '#111'); }); g.strokeStyle = '#d8332f'; g.lineWidth = 5; g.beginPath(); g.moveTo(110, 60); g.lineTo(310, 270); g.lineTo(510, 60); g.stroke(); }, 640, 450)), RX + 0.1, 1.55, -1.52, { cast: false });
  BX(1.2, 0.06, 0.55, woodM, RX + 0.8, 0.6, -0.7); for (const x of [0.25, 1.35]) BX(0.06, 0.58, 0.5, woodM, RX + x, 0.29, -0.7);
  for (let i = 0; i < 14; i++) { const p = add(new THREE.PlaneGeometry(0.17, 0.2), unlit(qrTex('#2357c8', 91)), RX + R(0.35, 1.25), 0.64 + i * 0.006, -0.7 + R(-0.15, 0.15), { cast: false }); p.rotation.set(-PI / 2, 0, R(-1, 1)); }
  CY(0.02, 0.4, LM('#333'), RX + 1.25, 0.83, -0.85); add(new THREE.ConeGeometry(0.14, 0.14, 20, 1, true), new THREE.MeshLambertMaterial({ color: '#d8a12c', side: THREE.DoubleSide }), RX + 1.2, 1.08, -0.82, { cast: false }); }
const roomLight = new THREE.PointLight('#ffc070', 0, 6, 1.6); roomLight.position.set(RX + 0.9, 1.35, -0.4); scene.add(roomLight);
const lamp = new THREE.PointLight('#ffd79a', 0, 9, 1.4); lamp.position.set(0, 2.3, -0.9); scene.add(lamp);
// layar HP besar (sisipan close-up di dalam dunia)
const screens = {};
const phoneScreen = (key, draw) => { screens[key] = tx((g, w, h) => { rrect(g, 0, 0, w, h, 56, '#14141a'); rrect(g, 20, 20, w - 40, h - 40, 40, '#f5f7fa'); draw(g, w, h); }, 500, 940); };
const bar = (g, w, col, title) => { rrect(g, 20, 20, w - 40, 150, 40, col); label(g, title, w / 2, 130, 54, '#fff'); };
phoneScreen('bayar', (g, w) => { bar(g, w, '#2f6fe0', 'BAYAR QRIS'); label(g, 'Nominal', w / 2, 320, 40, '#667', 'InterB'); label(g, 'Rp15.000', w / 2, 430, 100, '#111'); rrect(g, 60, 700, w - 120, 130, 60, '#f08a1c'); label(g, 'BAYAR', w / 2, 788, 70, '#fff'); });
phoneScreen('berhasil', (g, w) => { bar(g, w, '#22a05a', 'PEMBAYARAN'); g.beginPath(); g.arc(w / 2, 380, 110, 0, 7); g.fillStyle = '#22a05a'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 28; g.beginPath(); g.moveTo(195, 385); g.lineTo(235, 430); g.lineTo(315, 335); g.stroke(); label(g, 'BERHASIL', w / 2, 610, 90, '#22a05a'); label(g, 'Rp15.000', w / 2, 730, 70, '#111'); });
phoneScreen('nol', (g, w) => { bar(g, w, '#c8342c', 'WARUNG BU SARI'); label(g, 'Uang masuk hari ini', w / 2, 360, 38, '#667', 'InterB'); label(g, 'Rp0', w / 2, 540, 170, '#c8342c'); label(g, 'Belum ada transaksi', w / 2, 660, 36, '#889', 'InterB'); });
const nameScreen = (key, name, col, mark) => phoneScreen(key, (g, w) => { bar(g, w, '#2f6fe0', 'BAYAR QRIS'); label(g, 'Nama penerima', w / 2, 300, 40, '#667', 'InterB'); rrect(g, 45, 340, w - 90, 150, 22, mark, 8, col); label(g, name, w / 2, 440, 60, col); label(g, 'Rp15.000', w / 2, 620, 80, '#111'); rrect(g, 60, 700, w - 120, 130, 60, '#f08a1c'); label(g, 'BAYAR', w / 2, 788, 70, '#fff'); });
nameScreen('dedi', 'DEDI JAYA CELL', '#c8342c', '#ffe9e6'); nameScreen('sari', 'WARUNG BU SARI', '#1c8a4c', '#e6f7ec');
phoneScreen('masuk', (g, w) => { bar(g, w, '#22a05a', 'WARUNG BU SARI'); label(g, 'DANA MASUK', w / 2, 420, 76, '#22a05a'); label(g, '+Rp15.000', w / 2, 570, 96, '#111'); label(g, 'baru saja', w / 2, 660, 36, '#889', 'InterB'); });
const big = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.752), new THREE.MeshBasicMaterial({ map: screens.bayar, transparent: true, alphaTest: 0.5, fog: false })); scene.add(big);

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
const CHR = { R: actor(RAKA), B: actor(SARI), D: actor(PAK), J: actor(DEDI), T: actor(PAKRT), W1: actor(WARGA1), W2: actor(WARGA2) };

const key = (t, K, f = back) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return lerp(K[i - 1][1], K[i][1], f((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
const inR = (t, a, b) => t >= a && t < b;
const step = (t, K) => { let v = K[0][1]; for (const [a, x] of K) if (t >= a) v = x; return v; };
const WAVE = { e: [330, 720], h: [355, 520] }, POINT = { e: [300, 830], h: [425, 760] }, HIP = { e: [300, 870], h: [175, 960] }, CHEER = { e: [330, 640], h: [300, 430] }, CHIN = { e: [280, 850], h: [110, 700] }, SHOW = { e: [300, 830], h: [270, 700] };
const arm2 = (t, a, b, t0, d = 0.3) => lerpArm(a, b, back((t - t0) / d));

// ---------- adegan ----------
// S1 siang (0 .. baris 26), S2 malam: stiker ditempel (26..30), S3 kamar (30..31), S4 siang: rencana (31..36),
// S5 malam: jebakan (36..50), S6 pagi (50..akhir)
const SC = [0, T0(26), T0(30), T0(31), T0(36), T0(50), DUR + 1];
const sceneAt = t => { let i = 0; while (t >= SC[i + 1]) i++; return i; };
const off = [8, 0, -12];
function state(t, sc) {
  const P = {}, S = {};
  for (const k in CHR) { P[k] = off; S[k] = { turn: 0, eyes: 'dot', mouth: 'smile', brow: 0.1, blink: Math.max(0, 1 - Math.abs(((t + k.charCodeAt(0) * 0.71 + k.length) % 3.1) - 1.5) / 0.09) }; }
  const set = (k, pos, o) => { P[k] = pos; Object.assign(S[k], o); };
  const walk = (k, t0, t1, x0, x1, z, o = {}) => { const u = clamp((t - t0) / (t1 - t0)), m = u > 0 && u < 1 ? 1 : 0; set(k, [lerp(x0, x1, u), m * Math.abs(Math.sin((t - t0) * 9)) * 0.02, z], { walk: (t - t0) * 9, walkAmt: m, ...o }); };
  let q = { fake: true, card: false, peel: 0, hand: null, bag: null };
  if (sc === 0) {
    const stop = T0(2);
    set('R', [0.3, 0, 0], { phone: 'bayar', armL: PHONE, armR: PHONE, turn: step(t, [[0, -0.15], [stop, -0.8], [T0(8), -0.5], [T0(16), 0], [T0(20), -0.8], [T0(22), -0.35]]), mouth: inR(t, stop, T0(4)) ? 'o' : 'smile', eyes: inR(t, stop, T0(4)) ? 'wide' : 'dot', brow: t > stop && t < T0(4) ? 1 : 0.1, sweat: inR(t, T0(3), T0(4)) });
    if (t < T0(1)) walk('B', 0, 0.01, -2, -2, 0); else walk('B', T0(1) - 0.2, stop, -1.55, -0.68, 0);
    Object.assign(S.B, { turn: step(t, [[0, 0.8], [T0(4), 0.2], [T0(8), 0], [T0(10), 0.85], [T0(16), 0.4], [T0(20), 0.8]]), eyes: inR(t, stop, T0(3)) ? 'wide' : inR(t, T0(4), T0(8)) ? 'happy' : 'dot', mouth: inR(t, T0(4), T0(8)) ? 'grin' : inR(t, T0(8), T0(22)) ? 'flat' : 'smile', brow: t > T0(12) ? -0.9 : t > T0(8) ? -0.4 : inR(t, stop, T0(3)) ? -0.8 : 0.3, armR: inR(t, stop, T0(3)) ? arm2(t, REST, POINT, stop, 0.15) : inR(t, T0(8), T0(10)) ? PHONE : inR(t, T0(12), T0(13)) ? arm2(t, REST, CHEER, T0(12)) : REST, armL: inR(t, T0(8), T0(10)) ? PHONE : t > T0(12) ? HIP : REST, phone: inR(t, T0(8), T0(10)) ? 'bayar' : null, sweat: inR(t, T0(9), T0(10)) });
    if (t >= T0(9) + 0.3) { walk('D', T0(9) + 0.3, T0(10) + 0.2, 2.1, 1.12, -0.05); Object.assign(S.D, { turn: step(t, [[0, -0.6], [T0(14), -0.2], [T0(16), 0.1]]), mouth: 'flat', brow: t > T0(12) ? -0.9 : 0.2, armL: inR(t, T0(10), T0(12)) ? arm2(t, REST, SHOW, T0(10)) : t >= T0(14) ? HIP : REST, armR: t >= T0(14) ? HIP : REST, phone: inR(t, T0(10), T0(12)) ? 'ok' : null }); if (inR(t, T0(11), T0(12))) S.D.mouth = 'smile'; }
    if (t >= T0(15) - 0.2) { walk('W1', T0(15) - 0.2, T0(15) + 1.6, -3.0, -1.55, -0.55); Object.assign(S.W1, { turn: 0.8, mouth: inR(t, T0(19), T0(22)) ? 'o' : 'flat', eyes: inR(t, T0(19), T0(22)) ? 'wide' : 'dot' }); walk('W2', T0(15), T0(15) + 1.8, 3.2, 1.9, -0.6); Object.assign(S.W2, { turn: -0.8, mouth: 'o', brow: 0.6 }); }
    if (t >= T0(22)) { walk('R', T0(22), T0(22) + 0.7, 0.3, 0.14, 0, { turn: -0.6, phone: null, armR: REST, armL: t > T0(23) - 0.2 ? arm2(t, REST, { e: [260, 930], h: [330, 1040] }, T0(23) - 0.2) : REST, mouth: 'flat', brow: -0.3, eyes: t > T0(24) ? 'wide' : 'dot' }); q.peel = clamp((t - T0(23)) / (T0(24) - T0(23))) * 0.45 + ease((t - T0(24)) / 0.25) * 0.55; if (t > T0(25)) { S.R.mouth = 'o'; S.B.mouth = 'o'; S.B.eyes = 'wide'; } }
    if (inR(t, T0(17), T0(22))) Object.assign(S.R, { eyes: 'wide', brow: t > T0(19) ? 1 : -0.5, mouth: 'flat' });
    if (inR(t, T0(21), T0(22))) S.B.turn = 0.4 + Math.sin((t - T0(21)) * 14) * 0.5;
  } else if (sc === 1) {
    const stick = T0(28), leave = T0(29);
    if (t < leave) { walk('J', T0(27) - 0.3, stick, 2.0, 0.34, 0.02, { turn: t < stick ? Math.sin(t * 3.2) * 0.8 : -0.6, mouth: 'flat', brow: -0.7 }); if (t >= stick) S.J.armL = arm2(t, REST, { e: [270, 930], h: [350, 1020] }, stick); else S.J.armR = SHOW; }
    else walk('J', leave + 0.2, leave + 2.2, 0.34, 2.4, 0.02, { turn: 0.5, mouth: 'grin', eyes: 'happy', brow: 0.3, armR: HIP });
    q.fake = t > stick + 0.9; if (t < stick + 0.9 && P.J !== off) q.hand = t < stick ? [P.J[0] + 0.3, 1.02, 0.08] : [lerp(P.J[0] - 0.36, TABX, ease((t - stick - 0.2) / 0.7)), lerp(0.7, 0.665, ease((t - stick - 0.2) / 0.7)), 0.2];
    q.bag = [P.J[0] + 0.3, 0.72, 0.06];
  } else if (sc === 2) {
    set('J', [RX - 0.3, 0, 0], { turn: step(t, [[0, 0.7], [T0(30) + 1.7, 0]]), mouth: 'grin', eyes: t > T0(30) + 1.9 ? 'happy' : 'dot', brow: -0.6, armR: t < T0(30) + 1.7 ? POINT : HIP, armL: HIP });
  } else if (sc === 3) {
    q.fake = true; q.peel = 0; const hold = T0(32);
    set('B', [-0.66, 0, 0], { turn: 0.6, mouth: inR(t, T0(31), T0(33)) ? 'flat' : 'smile', brow: t < T0(33) ? -0.8 : 0.2, armR: t < hold ? arm2(t, REST, { e: [280, 960], h: [380, 1040] }, T0(31) + 0.3) : arm2(t, { e: [280, 960], h: [380, 1040] }, REST, hold + 0.4) });
    set('R', [0.3, 0, 0], { turn: -0.8, mouth: 'flat', brow: 0.2, armL: t >= hold ? arm2(t, REST, { e: [300, 850], h: [360, 900] }, hold, 0.2) : REST });
    if (t >= T0(33)) { S.R.armL = REST; Object.assign(S.R, { turn: -0.6, mouth: 'grin', brow: 0.5 }); S.B.eyes = t > T0(33) + 1.2 ? 'happy' : 'dot'; }
    if (t >= T0(34) - 0.1) { walk('T', T0(34) - 0.1, T0(34) + 1.0, 2.3, 1.14, -0.05); Object.assign(S.T, { turn: -0.6, mouth: 'flat', brow: 0.3 }); S.B.turn = 0.85; S.B.mouth = t < T0(35) ? (Math.sin(t * 15) > 0 ? 'o' : 'smile') : 'smile'; S.R.turn = 0.7; }
    q.card = t > T0(35) + 0.5;
  } else if (sc === 4) {
    const dark = T0(37) + 0.7, lit = T1(40) - 0.55, L40 = lit;
    q.card = t < T0(36) + 0.8;
    if (t < dark) { set('R', [0.3, 0, 0], { turn: -0.5, armL: t > T0(36) + 0.3 && t < T0(36) + 1.2 ? { e: [260, 930], h: [330, 1040] } : REST, mouth: 'smile' }); set('B', [-0.68, 0, 0], { turn: 0.5, mouth: 'flat' }); set('T', [1.12, 0, -0.05], { turn: -0.4, mouth: 'flat' }); }
    const come = T0(38) + 0.4, place = T0(39) + 1.4;
    if (t >= come && t < L40) { walk('J', come, place, 2.2, 0.36, 0.02, { turn: inR(t, T0(39), place) ? Math.sin((t - T0(39)) * 6) * 0.9 : -0.5, mouth: 'flat', brow: -0.6 }); if (t > place) { S.J.armL = arm2(t, REST, { e: [270, 930], h: [350, 1020] }, place); q.hand = [P.J[0] - lerp(0.3, 0.5, ease((t - place) / 0.8)), 0.72, 0.2]; } else { S.J.armR = SHOW; q.hand = [P.J[0] + 0.3, 1.02, 0.08]; } q.bag = [P.J[0] + 0.3, 0.72, 0.06]; }
    if (t >= L40) {
      const go = T0(49) + 0.5;
      set('J', [0.36, 0, 0.02], { eyes: 'wide', mouth: inR(t, T0(43), T0(44)) ? (Math.sin(t * 16) > 0 ? 'o' : 'flat') : 'o', brow: 0.9, sweat: t > L40 + 0.3, turn: step(t, [[0, 0], [T0(41), -0.7], [T0(42), 0.8], [T0(48), 0]]), armL: t < T0(43) ? CHEER : REST, armR: t < T0(43) ? CHEER : REST, tilt: t < T0(45) ? Math.sin(t * 38) * 0.025 : 0 });
      set('R', [-0.42, 0, -0.05], { turn: 0.7, mouth: 'grin', brow: -0.4, armR: POINT });
      set('B', [-1.14, 0, -0.1], { turn: 0.8, mouth: 'flat', brow: -0.9, armL: HIP, armR: HIP });
      set('D', [1.12, 0, -0.05], { turn: -0.8, mouth: 'flat', brow: -1, armL: HIP, armR: HIP, eyes: 'dot' });
      set('T', [1.9, 0, -0.2], { turn: -0.8, mouth: 'flat', brow: -0.5 });
      if (inR(t, T0(43), T0(45))) { S.J.mouth = Math.sin(t * 16) > 0 ? 'o' : 'smile'; }
      if (t >= T0(47)) { S.D.armL = arm2(t, HIP, POINT, T0(47)); S.D.brow = -0.6; S.D.mouth = 'grin'; }
      if (t >= T0(48)) { S.J.eyes = 'dot'; S.J.mouth = 'flat'; S.J.brow = -0.2; S.J.tilt = 0.07; S.D.mouth = 'smile'; }
      q.bag = [0.66, 0.72, 0.08];
      if (t > go) { walk('J', go, go + 4.2, 0.36, 2.1, 0, { turn: 0.6, mouth: 'flat', eyes: 'closed', sweat: false, armL: REST, armR: REST, tilt: 0.06 }); walk('D', go, go + 4.2, 1.12, 2.88, -0.05, { turn: 0.8, mouth: 'smile', armL: REST, armR: REST }); walk('T', go, go + 4.2, 1.9, 3.66, -0.1, { turn: 0.7 }); Object.assign(S.R, { armR: REST, turn: 0.8 }); S.B.turn = 0.8; q.bag = [P.J[0] + 0.3, 0.72, 0.06]; }
    }
  } else {
    const yell = T0(52), smile = T0(53);
    if (t < T0(55)) { walk('R', T0(50) - 0.2, T0(50) + 1.4, 1.9, 0.3, 0, { turn: -0.6 }); if (t > T0(51)) Object.assign(S.R, { phone: 'ok', armL: PHONE, armR: PHONE, turn: t < yell ? -0.1 : -0.7, mouth: inR(t, yell, smile) ? (Math.sin(t * 17) > -0.3 ? 'grin' : 'o') : 'smile', brow: inR(t, yell, smile) ? 0.8 : 0.1 });
      set('B', [-0.68, 0, 0], { turn: 0.75, armL: t > smile ? PHONE : REST, armR: t > smile ? PHONE : REST, phone: t > smile ? 'ok' : null, eyes: t > smile + 0.9 ? 'happy' : 'dot', mouth: inR(t, T0(54), T1(54) + 0.2) ? 'o' : t > smile + 0.9 ? 'grin' : 'smile' }); }
    else { const wave = t > T0(57); set('B', [-0.82, 0, -0.05], { turn: 0.15, eyes: 'happy', mouth: 'grin', armR: REST }); set('R', [-0.02, 0, 0.02], { turn: 0, mouth: Math.sin(t * 13) > 0 && t < T0(57) ? 'smile' : 'grin', brow: 0.3, armR: arm2(t, REST, { e: [320, 780], h: [330, 620] }, T0(55) + 0.2), eyes: wave ? 'happy' : 'dot' }); set('D', [0.82, 0, -0.05], { turn: -0.15, mouth: 'smile', eyes: wave ? 'happy' : 'dot', phone: 'ok', armL: PHONE, armR: PHONE });
      if (wave) { const w = lerpArm(REST, WAVE, back((t - T0(57)) / 0.3)); w.h[0] += Math.sin(t * 14) * 45; S.B.armL = w; } }
  }
  for (const l of LN) if (l.who !== 'N' && t >= l.t0 && t < l.t1 && S[l.who]) S[l.who].mouth = Math.sin((t - l.t0) * 17) > -0.2 ? 'o' : (l.who === 'B' && l.t0 < 30 ? 'flat' : 'smile');
  return { P, S, q };
}

// ---------- kamera: tiap potongan = [waktu, dari, ke]; titik = [x tujuan, y tujuan, jarak, geser samping, tinggi] ----------
const F = (x, y, d, side = 0, h = 0.18, z = 0, fov = 34) => ({ p: new THREE.Vector3(x + side, y + h, z + d), q: new THREE.Vector3(x, y, z), fov });
const air = (px, py, pz, qx, qy, qz, fov = 42) => ({ p: new THREE.Vector3(px, py, pz), q: new THREE.Vector3(qx, qy, qz), fov });
const C = (t, a, b, o = {}) => ({ t, a, b: b || a, ap: 1, ...o });
const ins = (t, scr, x, y = 1.02) => C(t, F(x, y, 1.75, 0.02, 0.0, 0.75), F(x, y, 1.5, -0.02, 0.0, 0.75), { ins: [scr, x, y], ap: 1.3 });
const CUTS = [
  C(0, air(5, 6, 10, 0, 0.8, -2, 42), F(0.3, 0.95, 4.2, 0.3), { dur: 1.3, ap: 0.6 }),
  ins(1.45, 'bayar', 0.3),
  C(T0(1), F(-0.19, 0.98, 5.5, 0.2), F(-0.19, 0.98, 5.1, 0.1)),
  C(T0(2), F(-0.68, 1.18, 2.4, 0.25), F(-0.68, 1.2, 2.05, 0.2), { shake: 1 }),
  C(T0(3), F(0.3, 1.18, 2.5, -0.2), F(0.3, 1.2, 2.15, -0.15)),
  C(T0(4), F(-0.2, 0.95, 4.8, -1.1, 0.5), F(-0.2, 0.95, 4.6, 0.3, 0.35)),
  C(T0(5), F(-0.68, 1.02, 3.9, -0.7, 0.3), F(-0.68, 1.1, 3.0, -0.3, 0.2)),
  C(T0(7), F(-0.19, 0.95, 5.3, 0.7), F(-0.19, 0.98, 5.0, 0.3)),
  C(T0(8), F(-0.68, 1.08, 2.7, 0.2), F(-0.68, 1.1, 2.4, 0.1)),
  ins(T0(9), 'nol', -0.68),
  C(T0(10), F(0.71, 1.02, 4.9, 0.2), F(0.71, 1.05, 4.4, 0.1)),
  ins(T0(11), 'berhasil', 1.12),
  C(T0(12), F(-0.68, 1.15, 2.6, 0.45), F(-0.68, 1.18, 2.2, 0.35), { shake: 1 }),
  C(T0(14), F(1.12, 1.2, 2.3, -0.4), F(1.12, 1.2, 2.15, -0.3)),
  C(T0(14) + 1.0, F(-0.68, 1.2, 2.2, 0.4), F(-0.68, 1.2, 2.05, 0.3)),
  C(T0(15), F(0.2, 0.95, 7.4, 1.0, 0.8), F(0.2, 0.95, 7.7, -0.6, 0.9), { ap: 0.6 }),
  C(T0(16), F(0.3, 1.1, 3.0, 0.3), F(0.3, 1.05, 2.3, 0.1)),
  ins(T0(18), 'dedi', 0.3),
  C(T0(20), F(-0.19, 1.02, 4.9, 0.25), F(-0.19, 1.04, 4.6, 0.15)),
  C(T0(21), F(-0.68, 1.2, 2.3, 0.3), F(-0.68, 1.2, 2.15, 0.3)),
  C(T0(22), F(0.0, 0.92, 3.4, 0.5), F(-0.1, 0.78, 2.3, 0.3)),
  C(T0(23), F(TABX, 0.68, 1.35, 0.25, 0.12, TABZ), F(TABX, 0.67, 1.0, 0.12, 0.08, TABZ), { ap: 1.2 }),
  C(T0(24), F(TABX, 0.67, 0.78, 0.0, 0.05, TABZ), null, { shake: 2 }),
  C(T0(25), F(TABX, 0.68, 1.15, -0.2, 0.1, TABZ), F(TABX, 0.7, 1.35, -0.3, 0.12, TABZ)),
  // malam: pelaku
  C(T0(26), air(-4, 4.2, 9, 0, 1, -2, 40), air(-1.5, 2.2, 7, 0.3, 0.9, -1, 38), { ap: 0.6 }),
  C(T0(27), F(1.2, 0.95, 4.2, -0.6, 0.1), F(0.7, 0.95, 3.8, -0.3, 0.1)),
  C(T0(28), F(0.05, 0.85, 3.3, -0.3), F(TABX, 0.72, 1.9, -0.15, 0.15, TABZ)),
  C(T0(29), F(0.6, 1.1, 3.0, -0.2), F(1.4, 1.1, 3.6, 0.2)),
  // kamar pelaku
  C(T0(30), F(RX - 0.05, 0.95, 4.2, 0.6), F(RX - 0.2, 1.1, 2.9, 0.3), { ap: 0.8 }),
  C(T0(30) + 1.8, F(RX + 0.75, 0.75, 2.3, -0.3, 0.7, -0.7), F(RX + 0.8, 0.72, 1.7, -0.2, 0.55, -0.7)),
  // siang: rencana
  C(T0(31), F(-0.18, 0.95, 5.0, -0.3), F(-0.18, 0.98, 4.7, -0.2)),
  C(T0(32), F(-0.18, 0.92, 2.9, 0.2), F(-0.18, 0.95, 2.7, 0.15), { shake: 1 }),
  C(T0(33), F(0.3, 1.18, 2.5, -0.4), F(0.3, 1.2, 2.2, -0.3)),
  C(T0(34), F(0.24, 0.98, 6.9, 0.4, 0.4), F(0.24, 0.98, 6.5, 0.2, 0.35)),
  C(T0(35), F(TABX, 0.75, 2.6, 0.5, 0.3, TABZ), F(TABX, 0.68, 1.2, 0.15, 0.12, TABZ)),
  // malam: jebakan
  C(T0(36), F(TABX, 0.68, 1.3, -0.3, 0.15, TABZ), F(0.05, 0.9, 3.6, -0.2)),
  C(T0(37), F(0.2, 1.0, 5.0, 0.5, 0.4), F(0.2, 1.2, 6.0, 0.2, 0.9), { ap: 0.6 }),
  C(T0(38), F(1.3, 1.0, 4.6, -0.9, 0.1), F(0.9, 1.0, 4.0, -0.6, 0.1)),
  C(T0(39), F(0.75, 1.18, 2.7, -0.3), F(0.45, 1.1, 2.4, -0.2)),
  C(T0(40), F(TABX, 0.72, 2.0, 0.3, 0.2, TABZ), F(TABX, 0.7, 1.4, 0.2, 0.15, TABZ)),
  C(T1(40) - 0.55, F(0.36, 1.2, 1.9, 0, 0.02), F(0.36, 1.2, 2.3, 0, 0.02), { shake: 2 }),
  C(T0(41), F(0.38, 0.98, 9.4, -0.9, 0.8), F(0.38, 0.98, 9.0, 0.2, 0.7)),
  C(T0(42), F(1.12, 1.2, 2.6, -0.5), F(1.12, 1.22, 2.1, -0.35)),
  C(T0(43), F(0.36, 1.18, 2.3, 0.3), F(0.36, 1.18, 2.1, 0.25)),
  C(T0(45), F(1.12, 1.2, 2.2, -0.4), F(1.12, 1.2, 2.05, -0.35)),
  C(T0(47), F(0.74, 1.05, 3.6, -0.2), F(0.74, 1.05, 3.3, -0.1)),
  C(T0(48), F(0.36, 1.2, 2.2, 0.1), F(0.36, 1.14, 1.75, 0.05)),
  C(T0(49), F(0.9, 0.98, 7.0, -0.6, 0.5), F(2.5, 1.0, 8.2, -1.0, 1.0), { ap: 0.6 }),
  // pagi
  C(T0(50), F(1.0, 1.0, 4.6, -0.3, 0.2), F(0.1, 1.0, 3.8, 0.1, 0.2)),
  C(T0(51), F(0.3, 1.1, 2.6, 0.2), F(0.3, 1.08, 2.3, 0.1)),
  ins(T0(51) + 1.6, 'sari', 0.3),
  C(T0(52), F(0.3, 1.18, 2.3, -0.3), F(0.3, 1.2, 2.0, -0.2), { shake: 1 }),
  C(T0(53), F(-0.68, 1.15, 2.6, 0.3), F(-0.68, 1.18, 2.3, 0.2)),
  ins(T0(53) + 0.9, 'masuk', -0.68),
  C(T0(54), F(-0.68, 1.22, 2.0, 0.25), F(-0.68, 1.22, 1.85, 0.2)),
  C(T0(55), F(0.0, 1.0, 7.0, 0.0, 0.3), F(0.0, 1.05, 6.4, 0.0, 0.2)),
  C(T0(56), F(0.0, 1.0, 6.4, -0.7, 0.3), F(0.0, 1.0, 6.8, 0.6, 0.35)),
  C(T0(57), F(0.0, 1.0, 6.6, 0.0, 0.3), air(7, 10, 15, 0, 0.5, -4, 42), { ap: 0.5 }),
];
let CUT = null;
function cam(t) {
  let i = 0; while (i < CUTS.length - 1 && t >= CUTS[i + 1].t) i++;
  const c = CUT = CUTS[i], end = i < CUTS.length - 1 ? CUTS[i + 1].t : DUR, u = clamp((t - c.t) / (c.dur || Math.max(0.4, end - c.t)));
  const k = c.dur ? ease(u) : lerp(u, ease(u), 0.5);
  const p = c.a.p.clone().lerp(c.b.p, k), q = c.a.q.clone().lerp(c.b.q, k), sh = c.shake ? c.shake * 0.03 * Math.max(0, 1 - (t - c.t) / 0.45) : 0;
  p.x += Math.sin(t * 1.9) * 0.016 + Math.sin(t * 4.3) * 0.005 + Math.sin(t * 71) * sh; p.y += Math.sin(t * 2.7 + 1) * 0.011 + Math.sin(t * 57) * sh;
  camera.position.copy(p); camera.lookAt(q); camera.fov = lerp(c.a.fov, c.b.fov, k); camera.updateProjectionMatrix();
  return { c, u, focus: p.distanceTo(q), ap: c.ap };
}

// ---------- cahaya per adegan ----------
const MOOD = {
  day: { sun: 2.7, sunC: '#ffe2b0', hemi: 1.25, hemiC: '#cfe8ff', sky: '#ffffff', fog: '#cfe6ee', ch: '#ffffff', lamp: 0 },
  night: { sun: 0.55, sunC: '#7f9cff', hemi: 0.5, hemiC: '#5066b0', sky: '#1c2350', fog: '#141a3a', ch: '#7c8ac4', lamp: 3.0 },
  dark: { sun: 0.35, sunC: '#6f8cf0', hemi: 0.38, hemiC: '#42569a', sky: '#161c44', fog: '#10152e', ch: '#6676b0', lamp: 0 },
  lit: { sun: 0.55, sunC: '#7f9cff', hemi: 0.75, hemiC: '#8090c0', sky: '#1c2350', fog: '#141a3a', ch: '#fff0d8', lamp: 9 },
  room: { sun: 0.1, sunC: '#8090c0', hemi: 0.55, hemiC: '#b0a0c0', sky: '#101020', fog: '#101020', ch: '#e8cfc0', lamp: 0 },
  morning: { sun: 2.5, sunC: '#ffd8a0', hemi: 1.3, hemiC: '#e0ecff', sky: '#fff0dc', fog: '#e8e4dc', ch: '#ffffff', lamp: 0 },
};
function mood(t, sc) {
  const name = sc === 0 || sc === 3 ? 'day' : sc === 1 ? 'night' : sc === 2 ? 'room' : sc === 5 ? 'morning' : t < T0(37) + 0.7 ? 'night' : t < T1(40) - 0.55 ? 'dark' : 'lit';
  const M = MOOD[name]; sun.intensity = M.sun; sun.color.set(M.sunC); hemi.intensity = M.hemi; hemi.color.set(M.hemiC); sky.material.color.set(M.sky); scene.fog.color.set(M.fog); lamp.intensity = M.lamp; roomLight.intensity = name === 'room' ? 5 : 0;
  for (const a of Object.values(CHR)) a.mesh.material.color.set(M.ch);
  for (const b of bulbs) b.material.color.set(M.lamp || name === 'day' || name === 'morning' ? '#fff6c8' : '#3a3a48');
}

// ---------- render satu keadaan ----------
function shot(t, sc) {
  const { P, S, q } = state(t, sc); const info = cam(t); mood(t, sc);
  for (const k in CHR) { const a = CHR[k], p = P[k]; a.mesh.visible = p !== off; if (p === off) continue; const s = S[k]; s.tilt = (s.tilt || 0) + Math.sin(t * 1.7 + k.charCodeAt(0)) * 0.008; a.draw(s); a.mesh.position.set(p[0], p[1] + Math.sin(t * 2.4 + k.charCodeAt(0)) * 0.004, p[2]); a.mesh.rotation.y = Math.atan2(camera.position.x - p[0], camera.position.z - p[2]); a.mesh.rotation.z = s.walkAmt ? Math.sin(s.walk) * 0.025 : 0; }
  fakeSt.visible = q.fake; peel.rotation.z = q.peel * 0.9; peel.position.z = 0.016 + q.peel * 0.1; card.visible = q.card;
  handSt.visible = !!q.hand; if (q.hand) { handSt.position.set(...q.hand); handSt.rotation.z = Math.sin(t * 5) * 0.06; }
  bag.visible = !!q.bag; if (q.bag) bag.position.set(...q.bag);
  for (const [g, ph] of sway) g.rotation.z = Math.sin(t * 2.1 + ph) * 0.035;
  big.visible = !!info.c.ins; let ap = info.ap;
  if (info.c.ins) { const [scr, x, y] = info.c.ins, pop = back((t - info.c.t) / 0.28); big.material.map = screens[scr]; big.position.set(x, y - (1 - pop) * 0.25, 0.75); big.scale.setScalar(0.6 + 0.4 * pop); big.rotation.set(0, Math.sin(t * 1.8) * 0.07, -0.03 + Math.sin(t * 2.3) * 0.015); ap = 1.4; }
  post.uniforms.focus.value = info.focus; post.uniforms.ap.value = ap;
  renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.render(pScene, pCam);
}

// ---------- caption 1-2 kata ----------
const HOT = /^(stop|nol|berhasil|kosong|dedi|jaya|cell|sret|klik|masuk|warung bu sari)/i;
const CAPS = [];
for (const l of LN) { const w = l.words; for (let i = 0; i < w.length;) { let txt = w[i][0], j = i + 1; const hot = HOT.test(txt.replace(/["']/g, '')); if (j < w.length && !/[,.!?]$/.test(txt) && (txt.length + w[j][0].length) <= 13) { txt += ' ' + w[j][0]; j++; } const t0 = w[i][1], t1 = j < w.length ? w[j][1] : l.t1; const big_ = hot || /(Dedi|Jaya|Cell|Stop|nol|Sret|klik|Masuk)/.test(txt); txt = txt.replace(/,$/, '').replace(/\.$/, ''); CAPS.push({ t0, t1, txt: big_ ? txt.toUpperCase() : txt, hot: big_ }); i = j; } }
function caption(t) {
  const c = CAPS.find((c, i) => t >= c.t0 && t < (CAPS[i + 1] ? Math.min(CAPS[i + 1].t0, c.t1 + 0.25) : c.t1 + 0.4)); if (!c) return;
  const pop = 0.86 + 0.14 * back((t - c.t0) / 0.14); let px = WW * (c.hot ? 0.1 : 0.084);
  vg.font = `900 ${px}px InterB, sans-serif`; const wd = vg.measureText(c.txt).width; if (wd > WW * 0.9) px *= WW * 0.9 / wd;
  vg.save(); vg.translate(WW / 2, HH * (CUT && CUT.ins ? 0.85 : 0.69)); vg.scale(pop, pop); vg.font = `900 ${px}px InterB, sans-serif`; vg.textAlign = 'center'; vg.textBaseline = 'middle'; vg.lineJoin = 'round'; vg.lineWidth = px * 0.24; vg.strokeStyle = '#120a06'; vg.strokeText(c.txt, 0, 0); vg.fillStyle = c.hot ? '#ffe23c' : '#fff'; vg.fillText(c.txt, 0, 0); vg.restore();
}

// ---------- bingkai: ganti adegan dengan cross-fade 0,35 dtk ----------
const XF = 0.35;
function render(t) {
  const sc = sceneAt(t);
  if (sc > 0 && t - SC[sc] < XF) { shot(SC[sc] - 0.001, sc - 1); vg.globalAlpha = 1; vg.drawImage(canvas, 0, 0); shot(t, sc); vg.globalAlpha = ease((t - SC[sc]) / XF); vg.drawImage(canvas, 0, 0); vg.globalAlpha = 1; }
  else { shot(t, sc); vg.drawImage(canvas, 0, 0); }
  if (t > T1(40) - 0.55 && t < T1(40) - 0.3) { vg.fillStyle = `rgba(255,248,220,${1 - (t - T1(40) + 0.55) / 0.25})`; vg.fillRect(0, 0, WW, HH); }
  caption(t);
}
window.DUR = DUR;
window.frame = t => { render(t); return view.toDataURL('image/jpeg', 0.95); };
render(0); window.ready = true;
