// Video "Misteri Sandal Sebelah". Timeline dari film/sandal-lines.json (align audio asli).
// Lokasi: A = teras masjid (x=0), B = rumah kosong (x=40), C = dalam kolong (x=-40).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { drawChar, CW, CH, OY, FOOT, RAKA, PAK, REST, PHONE, SARI, DEDI, RT, WARGA1, WARGA2, lerpArm } from './schar.js';

const Q = new URLSearchParams(location.search), WW = +(Q.get('w') || 720), HH = +(Q.get('h') || 1280);
const PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const back = x => { x = clamp(x); const c = 1.5; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const R = (a, b) => a + rnd() * (b - a);
for (const [n, u, o] of [['AntonF', './node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2'], ['InterB', './node_modules/@fontsource/inter/files/inter-latin-900-normal.woff2', { weight: '900' }]]) try { const f = new FontFace(n, `url(${u})`, o); await f.load(); document.fonts.add(f); } catch (e) {}
const TL = await (await fetch('./film/sandal-lines.json')).json(), LN = TL.lines, DUR = TL.duration;
const T0 = i => LN[i].t0;

const canvas = document.createElement('canvas'); canvas.width = WW; canvas.height = HH;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setSize(WW, HH, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const view = document.createElement('canvas'); view.width = WW; view.height = HH; document.body.appendChild(view); const vg = view.getContext('2d');
const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#2b3566', 14, 55);
const camera = new THREE.PerspectiveCamera(34, WW / HH, 0.1, 200);

// ---------- tekstur + material (PBR dengan relief) ----------
const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tx = (draw, w, h, rep, data) => { const [c, g] = cnv(w, h); draw(g, w, h); const t = new THREE.CanvasTexture(c); if (!data) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
const speck = (base, cols, n, r0, r1) => (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; const x = rnd() * w, y = rnd() * h, r = R(r0, r1); for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { g.beginPath(); g.ellipse(x + dx, y + dy, r, r * 0.65, i, 0, 7); g.fill(); } } };
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, ...o });
const surf = (draw, rep, o = {}, size = 512, bump = 1.2) => { const s0 = sd; const map = tx(draw, size, size, rep); sd = s0; const b = tx(draw, size, size, rep, true); return M('#ffffff', { map, bumpMap: b, bumpScale: bump, ...o }); };
const soilM = surf(speck('#8a6248', ['#a07a58', '#75503a', '#b08a68', '#66452f'], 2200, 1.5, 8), [8, 8], { roughness: 0.96 }, 512, 2.5);
const grassM = surf(speck('#41703c', ['#538a45', '#325a30', '#649a4c'], 2000, 1.5, 6), [30, 30], { roughness: 0.95 });
const wallM = surf(speck('#f2ead2', ['rgba(150,120,70,0.07)', 'rgba(255,255,240,0.12)', 'rgba(90,110,90,0.05)'], 900, 3, 20), [2, 1], {}, 512, 0.6);
const greenW = surf(speck('#2f8a68', ['rgba(0,40,20,0.10)', 'rgba(220,255,230,0.08)'], 600, 3, 18), [2, 1], {}, 256, 0.6);
const oldW = surf(speck('#8d8a7c', ['rgba(40,30,20,0.22)', 'rgba(230,230,200,0.10)', 'rgba(50,80,40,0.20)'], 800, 4, 30), [2, 1], {}, 512, 2);
const wood = (base, rep) => surf((g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { g.fillStyle = i % 2 ? 'rgba(255,215,160,0.09)' : 'rgba(40,15,0,0.17)'; g.fillRect(rnd() * w, 0, R(2, 8), h); } for (let x = 0; x < w; x += w / 6) { g.fillStyle = 'rgba(20,8,0,0.55)'; g.fillRect(x, 0, 4, h); } }, rep, { roughness: 0.65 });
const woodM = wood('#8f5630'), oldWood = wood('#6d5844', [2, 1]);
const tileM = surf((g, w, h) => { g.fillStyle = '#8f9a94'; g.fillRect(0, 0, w, h); for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) { g.fillStyle = (x + y) % 2 ? '#eef2ea' : '#cfe3d6'; g.fillRect(x * w / 2 + 4, y * h / 2 + 4, w / 2 - 8, h / 2 - 8); g.fillStyle = 'rgba(40,120,90,0.35)'; g.save(); g.translate(x * w / 2 + w / 4, y * h / 2 + h / 4); g.rotate(PI / 4); g.fillRect(-18, -18, 36, 36); g.restore(); } }, [10, 3], { roughness: 0.28 }, 256, 0.6);
const goldM = M('#f2c14e', { roughness: 0.3, metalness: 0.75 });

const add = (geo, mat, x, y, z, o = {}) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = o.cast !== false; m.receiveShadow = true; (o.parent || scene).add(m); return m; };
const BX = (w, h, d, mat, x, y, z, o) => add(Math.min(w, h, d) > 0.06 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(0.025, Math.min(w, h, d) * 0.3)) : new THREE.BoxGeometry(w, h, d), mat, x, y, z, o);
const CY = (r, h, mat, x, y, z, o = {}) => add(new THREE.CylinderGeometry(o.rt ?? r, r, h, o.seg || 18), mat, x, y, z, o);
const SP = (r, mat, x, y, z, o) => add(new THREE.SphereGeometry(r, 20, 14), mat, x, y, z, o);
const flat = (w, d, mat, x, y, z) => { const m = add(new THREE.PlaneGeometry(w, d), mat, x, y, z, { cast: false }); m.rotation.x = -PI / 2; return m; };
const glowT = tx((g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }, 128, 128);
const glow = (x, y, z, s, color, op = 0.7, parent = scene) => { const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); p.position.set(x, y, z); p.scale.setScalar(s); parent.add(p); return p; };

// ---------- langit malam ----------
const skyT = tx((g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#111a48'); gr.addColorStop(0.38, '#2a3f86'); gr.addColorStop(0.5, '#6a6fae'); gr.addColorStop(0.58, '#2b3566'); gr.addColorStop(1, '#2b3566'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(255,255,255,${R(0.3, 1)})`; g.fillRect(rnd() * w, rnd() * h * 0.46, R(1, 2.2), R(1, 2.2)); } }, 1024, 1024);
add(new THREE.SphereGeometry(95, 32, 24), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: skyT }), 0, 0, 0, { cast: false });
for (const X of [0, 40]) { SP(1.3, new THREE.MeshBasicMaterial({ color: '#fdf6d8', fog: false }), X - 14, 17, -40, { cast: false }); glow(X - 14, 17, -39, 10, '#cfd8ff', 0.5); }
// pantulan lingkungan (biar material kelihatan nyata)
{ const e = new THREE.Scene(); e.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, map: skyT }))); for (const [x, y, z] of [[5, 2, 5], [-6, 3, 2]]) { const l = new THREE.Mesh(new THREE.SphereGeometry(1.3, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffd9a0' })); l.position.set(x, y, z); e.add(l); } const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(e, 0.04).texture; scene.environmentIntensity = 0.55; }

// ---------- cahaya ----------
const hemi = new THREE.HemisphereLight('#8ea2f0', '#6a4434', 0.9); scene.add(hemi);
const moon = new THREE.DirectionalLight('#c3d2ff', 1.7); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 }); moon.shadow.bias = -0.0005; moon.shadow.normalBias = 0.025; scene.add(moon, moon.target);
const PL = (color, i, dist, x, y, z) => { const l = new THREE.PointLight(color, i, dist, 1.5); l.position.set(x, y, z); scene.add(l); return l; };
PL('#ffa850', 4.2, 8, 0, 2.3, -2.3); PL('#ffc070', 2.4, 6, -2.8, 2.2, 0.4); PL('#ffc070', 2, 6, 2.8, 2.0, 0.8); // A
PL('#8fb0ff', 4, 8, 38, 2.6, 1.5); PL('#ffb060', 3, 7, 42.5, 1.8, 0.5); // B

// ---------- tanaman & detail tanah ----------
const leafShape = new THREE.Shape(); leafShape.moveTo(0, 0); leafShape.quadraticCurveTo(0.32, 0.38, 0, 1); leafShape.quadraticCurveTo(-0.32, 0.38, 0, 0);
const leafGeo = new THREE.ShapeGeometry(leafShape, 8);
{ const p = leafGeo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i); p.setZ(i, -0.34 * y * y + Math.abs(x) * 0.3); } leafGeo.computeVertexNormals(); }
const greens = ['#3f8f44', '#54a84a', '#2f7a3c', '#79b954'].map(c => M(c, { side: THREE.DoubleSide, roughness: 0.6 }));
const many = (geo, mat, n, place, cast = true) => { const im = new THREE.InstancedMesh(geo, mat, n), d = new THREE.Object3D(), c = new THREE.Color(); for (let i = 0; i < n; i++) { const col = place(d, i); d.updateMatrix(); im.setMatrixAt(i, d.matrix); if (col) im.setColorAt(i, c.set(col)); } im.castShadow = cast; im.receiveShadow = true; scene.add(im); return im; };
const leafW = M('#ffffff', { side: THREE.DoubleSide, roughness: 0.65 });
const tufts = (cx, cz, rx, rz, n, h) => { const C = []; for (let i = 0; i < n; i++) C.push([cx + R(-rx, rx), cz + R(-rz, rz), R(0.6, 1) * h]); many(leafGeo, leafW, n * 9, (d, i) => { const [x, z, s] = C[Math.floor(i / 9)]; d.position.set(x + R(-0.05, 0.05), 0, z + R(-0.05, 0.05)); d.rotation.set(R(0.05, 0.6), R(0, 7), 0, 'YXZ'); d.scale.set(s * 0.17, s * R(0.6, 1.1), s * 0.5); return ['#4c9a48', '#62b04e', '#3a8440', '#82c05a'][i % 4]; }); };
const pebbles = X => many(new THREE.DodecahedronGeometry(1), M('#ffffff', { roughness: 0.9 }), 420, d => { d.position.set(X + R(-4, 4), 0.008, R(-1.2, 4)); d.scale.set(R(0.01, 0.035), R(0.006, 0.02), R(0.01, 0.035)); d.rotation.set(R(0, 3), R(0, 7), 0); return rnd() < 0.5 ? '#b5957a' : '#7c5a44'; }, false);
const fallen = X => many(leafGeo, leafW, 90, d => { d.position.set(X + R(-3.5, 3.5), 0.012, R(-1, 3.5)); d.rotation.set(-PI / 2 + R(-0.2, 0.2), 0, R(0, 7)); d.scale.setScalar(R(0.06, 0.12)); return ['#c98a34', '#a8662c', '#c9b040'][Math.floor(rnd() * 3)]; }, false);
const tree = (x, z, s, dense = 260) => { CY(0.12 * s, 2 * s, oldWood, x, s, z, { rt: 0.07 * s }); const C = []; for (let k = 0; k < 5; k++) { C.push([x + R(-0.6, 0.6) * s, (2.1 + R(-0.2, 0.6)) * s, z + R(-0.4, 0.4) * s, R(0.45, 0.7) * s]); const [a, b, c, r] = C[k]; SP(r * 0.72, M(['#2f6e3c', '#3c8246', '#285f36'][k % 3]), a, b, c); } many(leafGeo, leafW, dense, (d, i) => { const [a, b, c, r] = C[i % 5], u = rnd() * 2 - 1, an = rnd() * 2 * PI, q = Math.sqrt(1 - u * u); d.position.set(a + q * Math.cos(an) * r, b + u * r, c + q * Math.sin(an) * r); d.rotation.set(R(-1, 1), R(0, 7), R(-1, 1)); d.scale.setScalar(R(0.13, 0.23) * s); return ['#4c9a48', '#62b04e', '#3a8440'][i % 3]; }); };
const banana = (x, z, s) => { CY(0.06 * s, 1.1 * s, M('#6f9a44'), x, 0.55 * s, z, { rt: 0.035 * s }); for (let i = 0; i < 8; i++) { const l = add(leafGeo, greens[i % 4], x, (0.9 + i * 0.05) * s, z); l.rotation.set(R(0.3, 1.1), i * 2.4, 0, 'YXZ'); l.scale.set(0.55 * s, 0.95 * s, 0.7 * s); } };
const house = (x, z, w, lit) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); BX(w, 2, 3, M(['#d9cdb6', '#c9a98c', '#a9c0c9', '#c7b0b8'][Math.floor(rnd() * 4)]), 0, 1, 0, { parent: g }); const rm = M(['#a8432f', '#8c3626', '#9a4c30'][Math.floor(rnd() * 3)]); for (const s of [-1, 1]) { const r = BX(w + 0.4, 0.14, 1.9, rm, 0, 2.4, s * 0.75, { parent: g }); r.rotation.x = s * 0.45; for (let i = 0; i < 4; i++) { const t = BX(w + 0.42, 0.04, 0.06, rm, 0, 2.4 + (i - 1.5) * -0.17, s * (0.75 + (i - 1.5) * 0.37), { parent: g }); t.rotation.x = s * 0.45; t.position.y += 0.09; } } for (const dx of [-w * 0.25, w * 0.25]) { const on = lit && rnd() < 0.8; BX(0.6, 0.7, 0.04, M('#4a2c1c'), dx, 1.15, 1.51, { parent: g }); BX(0.48, 0.58, 0.04, on ? new THREE.MeshBasicMaterial({ color: '#ffd98a' }) : M('#22304a', { roughness: 0.2 }), dx, 1.15, 1.53, { parent: g }); BX(0.03, 0.58, 0.02, M('#4a2c1c'), dx, 1.15, 1.56, { parent: g }); if (on) glow(dx, 1.15, 1.7, 1.1, '#ffb050', 0.35, g); } };
const dome = (x, y, z, s) => { CY(0.75 * s, 0.45 * s, wallM, x, y, z, { seg: 28 }); const d = add(new THREE.SphereGeometry(0.85 * s, 32, 18, 0, 2 * PI, 0, PI * 0.62), M('#1f9a72', { roughness: 0.35, metalness: 0.25 }), x, y + 0.55 * s, z); d.scale.y = 1.12; CY(0.03 * s, 0.5 * s, goldM, x, y + 1.75 * s, z); SP(0.11 * s, goldM, x, y + 1.7 * s, z); const t = add(new THREE.TorusGeometry(0.16 * s, 0.035 * s, 8, 24, PI * 1.55), goldM, x, y + 2.15 * s, z); t.rotation.z = 0.9; };
const arch = (w, h, mat, x, y, z) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, PI, 0, true); s.lineTo(w / 2, 0); s.closePath(); return add(new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }), mat, x, y, z, { cast: false }); };

// ---------- A: masjid ----------
flat(160, 160, grassM, 0, -0.03, 0);
flat(9.6, 7.6, soilM, 0, 0, 1.4);
BX(8.4, 3.4, 0.3, wallM, 0, 1.7, -4.0);
BX(8.44, 0.9, 0.05, greenW, 0, 0.69, -3.83); BX(8.46, 0.07, 0.08, goldM, 0, 1.17, -3.83);
BX(8.4, 0.24, 2.3, tileM, 0, 0.12, -2.65);
BX(3.6, 0.12, 0.36, tileM, 0, 0.06, -1.33);
arch(1.36, 2.35, goldM, 0, 0.24, -3.87); arch(1.18, 2.24, new THREE.MeshBasicMaterial({ color: '#e8a858' }), 0, 0.24, -3.85);
for (const s of [-1, 1]) BX(0.5, 2.0, 0.05, woodM, s * 0.55, 1.24, -3.76).rotation.y = s * -0.55;
glow(0, 1.3, -3.6, 2.8, '#ffb050', 0.22);
for (const x of [-2.6, -1.55, 1.55, 2.6]) { arch(0.7, 1.25, goldM, x, 1.3, -3.87); arch(0.58, 1.17, new THREE.MeshBasicMaterial({ color: '#d99c55' }), x, 1.34, -3.85); for (const dx of [-0.14, 0, 0.14]) BX(0.025, 1.0, 0.02, woodM, x + dx, 1.85, -3.8); BX(0.6, 0.025, 0.02, woodM, x, 1.9, -3.8); }
for (const x of [-3.7, -2.05, 2.05, 3.7]) { CY(0.1, 2.6, wallM, x, 1.54, -1.75); CY(0.16, 0.14, greenW, x, 0.31, -1.75); CY(0.15, 0.1, goldM, x, 2.82, -1.75); }
BX(8.8, 0.3, 2.7, greenW, 0, 3.02, -2.7); BX(8.9, 0.07, 2.8, goldM, 0, 2.84, -2.7);
for (let x = -4.2; x <= 4.2; x += 0.42) { const c = add(new THREE.ConeGeometry(0.13, 0.22, 4), goldM, x, 2.72, -1.33); c.rotation.set(PI, PI / 4, 0); }
dome(0, 3.45, -3.4, 1.25); dome(-2.9, 3.3, -3.6, 0.6); dome(2.9, 3.3, -3.6, 0.6);
// menara
CY(0.34, 5.2, wallM, 4.9, 2.6, -3.9, { rt: 0.27 }); for (const y of [3.6, 5.0]) { CY(0.46, 0.14, greenW, 4.9, y, -3.9); CY(0.47, 0.04, goldM, 4.9, y + 0.09, -3.9); } dome(4.9, 5.2, -3.9, 0.45);
for (const x of [-1.05, 1.05]) { CY(0.008, 0.4, M('#222'), x, 2.62, -2.0); SP(0.085, new THREE.MeshBasicMaterial({ color: '#fff0c0' }), x, 2.4, -2.0, { cast: false }); glow(x, 2.4, -1.95, 0.9, '#ffb860', 0.7); }
// kotak amal, rak, pot, jam
BX(0.34, 0.45, 0.3, woodM, -0.95, 0.47, -3.5); BX(0.18, 0.02, 0.05, M('#111'), -0.95, 0.71, -3.45);
for (const [x, z, s] of [[-1.85, -1.55, 1], [1.85, -1.55, 1], [-3.2, -2.2, 1.3], [3.2, -2.2, 1.3]]) { CY(0.11 * s, 0.26 * s, M('#c4643a'), x, 0.24 + 0.13 * s, z, { rt: 0.16 * s }); for (let i = 0; i < 16; i++) { const l = add(leafGeo, greens[i % 3], x, 0.24 + 0.24 * s + 0.012 * i, z); l.scale.setScalar(R(0.2, 0.34) * s); l.rotation.set(R(0.2, 0.9), i * 2.4, 0, 'YXZ'); } }
// beduk di pendopo kecil
const BD = [-2.55, -0.85];
for (const dx of [-0.42, 0.42]) { BX(0.09, 0.95, 0.5, woodM, BD[0] + dx, 0.47, BD[1]); }
{ const b = add(new THREE.LatheGeometry([0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => new THREE.Vector2(0.36 + Math.sin(i / 8 * PI) * 0.07, -0.55 + i * 0.1375)), 28), wood('#a4522c'), BD[0], 0.95, BD[1]); b.rotation.z = PI / 2; for (const s of [-1, 1]) { const c = CY(0.355, 0.03, M('#e9d3a4', { roughness: 0.5 }), BD[0] + s * 0.55, 0.95, BD[1]); c.rotation.z = PI / 2; const r = add(new THREE.TorusGeometry(0.36, 0.03, 8, 32), goldM, BD[0] + s * 0.55, 0.95, BD[1]); r.rotation.y = PI / 2; } }
// lampu gantung tali
for (const [x0, z0, x1, z1, y] of [[-4.4, 1.2, -2.05, -1.75, 2.6], [4.4, 1.2, 2.05, -1.75, 2.6]]) for (let i = 0; i <= 12; i++) { const u = i / 12, x = lerp(x0, x1, u), z = lerp(z0, z1, u), yy = y - Math.sin(u * PI) * 0.22; SP(0.03, new THREE.MeshBasicMaterial({ color: ['#ffd36a', '#ff8a6a', '#9ee8b0'][i % 3] }), x, yy, z, { cast: false }); glow(x, yy, z, 0.28, ['#ffc050', '#ff6a4a', '#70e0a0'][i % 3], 0.6); }
for (const x of [-4.4, 4.4]) CY(0.04, 2.7, woodM, x, 1.35, 1.2);
tufts(-2.6, 1.6, 1.1, 2.0, 90, 0.34); tufts(2.6, 1.6, 1.1, 2.0, 90, 0.34); tufts(-3.6, -1.2, 0.6, 0.6, 20, 0.45); tufts(3.6, -1.2, 0.6, 0.6, 20, 0.45);
pebbles(0); fallen(0);
banana(-4.3, -1.8, 1.5); banana(4.2, -1.6, 1.4); banana(3.5, -0.6, 0.9);
tree(-6.2, -3.5, 1.5); tree(6.8, -3.0, 1.6); tree(-5.6, 2.2, 1.2);
for (const x of [-15, -10.5, 10, 15]) house(x, R(-6, -2), R(3, 4), true);
for (let x = -20; x <= 20; x += 5.5) { house(x + R(-1, 1), R(-17, -13), R(3, 4), true); house(x + R(-1, 1), R(13, 16), R(3, 4), true); }

// ---------- B: rumah kosong ----------
const BX0 = 40;
flat(10, 8, soilM, BX0, 0, 0.6);
{ const g = new THREE.Group(); g.position.set(BX0, 0, -2.6); scene.add(g); const P = { parent: g };
  for (const x of [-2.1, -0.7, 0.7, 2.1]) for (const z of [-1.3, 0.3]) BX(0.16, 1.0, 0.16, oldWood, x, 0.5, z, P);
  BX(4.8, 0.16, 2.2, oldWood, 0, 1.06, -0.5, P); BX(4.6, 1.9, 0.14, oldW, 0, 2.1, -1.3, P); BX(0.14, 1.9, 1.7, oldW, -2.3, 2.1, -0.5, P); BX(0.14, 1.9, 1.7, oldW, 2.3, 2.1, -0.5, P);
  for (let x = -2.2; x <= 2.2; x += 0.2) BX(0.17, 1.85, 0.03, oldWood, x, 2.08 + R(-0.04, 0.03), -1.2, P).rotation.z = R(-0.015, 0.015);
  BX(0.75, 1.35, 0.06, M('#0b0d14'), -0.9, 1.83, -1.15, P); BX(0.9, 0.07, 0.07, oldW, -0.9, 2.54, -1.1, P);
  BX(0.9, 0.75, 0.06, M('#0b0d14'), 0.95, 2.15, -1.15, P); for (const a of [0.5, -0.35]) BX(1.05, 0.11, 0.04, oldWood, 0.95, 2.15, -1.09, P).rotation.z = a;
  for (const x of [-2.2, 0.1, 2.2]) BX(0.1, 1.9, 0.1, oldWood, x, 2.1, 0.5, P);
  const roof = BX(5.3, 0.12, 2.7, M('#6e3a2c'), 0, 3.25, -0.2, P); roof.rotation.x = 0.28; for (let x = -2.6; x <= 2.6; x += 0.21) { const c = CY(0.07, 2.7, M(rnd() < 0.3 ? '#4f5c3a' : '#7c4232'), x, 3.31, -0.2, { parent: g, seg: 8 }); c.rotation.x = PI / 2 + 0.28; }
  BX(2.6, 1.0, 0.04, new THREE.MeshBasicMaterial({ color: '#05060a' }), 0, 0.48, -1.35, { parent: g, cast: false });
  for (let i = 0; i < 46; i++) { const l = add(leafGeo, greens[i % 3], -2.25 + R(-0.15, 0.5), R(1.2, 3.0), 0.55, P); l.scale.setScalar(R(0.1, 0.2)); l.rotation.set(R(-1, 1), R(-1, 1), R(0, 7)); } }
tufts(BX0 - 2.7, -0.6, 0.9, 1.6, 80, 0.6); tufts(BX0 + 2.7, -0.6, 0.9, 1.6, 80, 0.6); tufts(BX0 - 2.2, 2.2, 0.8, 1.2, 40, 0.35); tufts(BX0 + 2.2, 2.2, 0.8, 1.2, 40, 0.35);
pebbles(BX0); fallen(BX0); banana(BX0 - 3.4, -2.4, 1.6); banana(BX0 + 3.5, -2.0, 1.4); tree(BX0 - 5, -5, 1.8); tree(BX0 + 5.2, -4.5, 1.6); tree(BX0 - 1, -8, 2.0); tree(BX0 + 2.5, -9, 1.7);
BX(3, 2.6, 0.3, wallM, BX0 + 6.5, 1.3, -10); dome(BX0 + 6.5, 2.8, -10, 1.2);
for (let x = -16; x <= 16; x += 5.5) if (Math.abs(x) > 6) house(BX0 + x, R(-12, -8), R(3, 4), false);

// ---------- C: dalam kolong ----------
const CX = -40;
flat(8, 7, soilM, CX, 0, 0);
BX(8, 0.14, 4, oldWood, CX, 1.95, -1.4);
for (let z = -3; z < 0.7; z += 0.55) BX(8, 0.14, 0.12, oldWood, CX, 1.82, z);
BX(8, 2.2, 0.14, oldW, CX, 1.0, -2.6);
for (const x of [-1.5, 1.5]) for (const z of [-1.8, -0.5]) BX(0.17, 1.9, 0.17, oldWood, CX + x, 0.95, z);
for (const [x, y] of [[-1.45, 1.75], [1.45, 1.75]]) add(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tx((g, w) => { g.strokeStyle = 'rgba(230,235,255,0.5)'; g.lineWidth = 2; const c = w / 2; for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(i * 0.628) * c, c + Math.sin(i * 0.628) * c); g.stroke(); } for (let r = 30; r < c; r += 32) { g.beginPath(); for (let i = 0; i <= 10; i++) g.lineTo(c + Math.cos(i * 0.628) * r, c + Math.sin(i * 0.628) * r); g.stroke(); } }, 256, 256) }), CX + x, y, -0.4, { cast: false });
pebbles(CX); fallen(CX); tufts(CX - 2.4, 0, 0.5, 1.4, 30, 0.3); tufts(CX + 2.4, 0, 0.5, 1.4, 30, 0.3);
const kolongLight = PL('#8fa8ff', 0, 7, CX - 1, 1.4, 1.2);
const torch = new THREE.SpotLight('#fff2c8', 0, 8, 0.42, 0.55, 1.1); torch.position.set(CX - 0.3, 0.75, 2.2); torch.target.position.set(CX + 0.1, 0.25, -0.8); scene.add(torch, torch.target);

// ---------- sandal ----------
const solePts = new THREE.Shape(); solePts.moveTo(0, -0.17); solePts.bezierCurveTo(0.09, -0.17, 0.075, -0.04, 0.08, 0.05); solePts.bezierCurveTo(0.1, 0.19, -0.09, 0.19, -0.082, 0.05); solePts.bezierCurveTo(-0.05, -0.05, -0.085, -0.17, 0, -0.17);
const soleGeo = new THREE.ExtrudeGeometry(solePts, { depth: 0.035, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3 }); soleGeo.rotateX(-PI / 2);
const strapGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.075, 0.04, 0.02], [-0.035, 0.085, -0.04], [0, 0.092, -0.085], [0.035, 0.085, -0.04], [0.075, 0.04, 0.02]].map(p => new THREE.Vector3(...p))), 20, 0.014, 8);
const SC = ['#2f7fd8', '#e0483c', '#35a860', '#e8b02c', '#9a5ac8', '#e87a2c', '#2fb0b8', '#d8588a'];
const smats = SC.map(c => M(c, { roughness: 0.5 }));
const sandal = (i, x, y, z, ry = 0, s = 1, parent = scene) => { const g = new THREE.Group(); add(soleGeo, smats[i % 8], 0, 0, 0, { parent: g }); add(strapGeo, M('#f4f1e8', { roughness: 0.4 }), 0, 0, 0, { parent: g }); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); parent.add(g); return g; };
const group = () => { const g = new THREE.Group(); scene.add(g); return g; };
const rowG = group(); for (let i = 0; i < 12; i++) sandal(i * 3, -0.94 + i * 0.17, 0.125, -1.33 + (i % 2) * 0.05, R(-0.25, 0.25), 1.05, rowG);
const bait = sandal(0, 0.55, 0.125, -1.3, 0.2, 1.35), baitGlow = glow(0.55, 0.22, -1.3, 0.55, '#9fd0ff', 0.45);
const newOne = group(); sandal(0, -0.42, 0.12, 0.55, 0.5, 2.0, newOne); { const tag = add(new THREE.PlaneGeometry(0.22, 0.13), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: tx((g, w, h) => { g.fillStyle = '#ffe14a'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8241c'; g.font = '64px AntonF, Impact'; g.textAlign = 'center'; g.fillText('BARU!', w / 2, 80); }, 180, 108) }), -0.36, 0.36, 0.6, { parent: newOne, cast: false }); tag.rotation.z = -0.2; }
const spill = group(); for (let i = 0; i < 26; i++) sandal(i, 0.45 + R(-0.45, 0.45), 0.01 + (i % 5) * 0.035, 0.55 + R(-0.3, 0.3), R(0, 7), 1.0, spill).rotation.z = R(-0.3, 0.3);
const nest = group(); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 0.28 + (i % 3) * 0.21; sandal(i, CX + Math.cos(a) * r * 1.5, 0.01 + (i % 3 === 0 ? 0.07 : 0.01), -0.55 + Math.sin(a) * r * 0.7, -a + PI / 2, 1.05, nest); }
const box = group(); BX(1.4, 0.06, 0.8, M('#b88a52'), CX, 0.04, -0.55, { parent: box }); for (const [w, d, x, z] of [[1.4, 0.05, 0, -0.95], [1.4, 0.05, 0, -0.15], [0.05, 0.8, -0.7, -0.55], [0.05, 0.8, 0.7, -0.55]]) BX(w, 0.17, d, M('#a87a44'), CX + x, 0.1, z, { parent: box }); for (let i = 0; i < 9; i++) BX(0.4, 0.03, 0.3, M(SC[i % 8], { roughness: 1 }), CX + R(-0.45, 0.45), 0.09 + i * 0.006, -0.55 + R(-0.2, 0.2), { parent: box }).rotation.y = R(0, 3);
// karung
const sack = group(); { const m = surf(speck('#c9a86a', ['#b4925a', '#dcc084', '#a8844c'], 700, 2, 6), [2, 2], { roughness: 1 }, 256, 2); const b = SP(0.23, m, 0, 0.23, 0, { parent: sack }); b.scale.set(1, 1.1, 0.85); CY(0.05, 0.12, m, 0, 0.52, 0, { parent: sack, rt: 0.1 }); add(new THREE.TorusGeometry(0.055, 0.015, 8, 20), M('#6a3a1a'), 0, 0.47, 0, { parent: sack }).rotation.x = PI / 2; }
// kresek
const bag = group(); { const m = new THREE.MeshStandardMaterial({ color: '#e8f0ff', transparent: true, opacity: 0.6, roughness: 0.25 }); const b = SP(0.13, m, 0, 0, 0, { parent: bag, cast: false }); b.scale.set(1, 1.15, 0.7); for (const s of [-1, 1]) add(new THREE.TorusGeometry(0.05, 0.01, 6, 16, PI), m, s * 0.04, 0.14, 0, { parent: bag, cast: false }); sandal(1, 0, -0.02, 0, 0, 0.8, bag).rotation.x = PI / 2; }
// benang + senter
const thread = add(new THREE.CylinderGeometry(0.006, 0.006, 1, 6), new THREE.MeshBasicMaterial({ color: '#ff4a3a' }), 0, 0, 0, { cast: false });
const stretch = (a, b) => { const v = new THREE.Vector3().subVectors(b, a); thread.position.copy(a).addScaledVector(v, 0.5); thread.scale.set(1, v.length(), 1); thread.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); };
const senter = group(); { CY(0.035, 0.22, M('#2a2a30', { metalness: 0.6, roughness: 0.3 }), 0, 0, 0, { parent: senter }); CY(0.05, 0.07, goldM, 0, 0.13, 0, { parent: senter }); glow(0, 0.19, 0, 0.35, '#fff0b0', 0.9, senter); const cone = add(new THREE.ConeGeometry(0.34, 1.5, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), 0, 0.92, 0, { parent: senter, cast: false }); cone.rotation.x = PI; }

// ---------- karakter 2D ----------
const PX = 1021, TS = 0.75;
const plane = (w, h, t, pivot) => { const geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2 - pivot, 0); const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, fog: false })); mesh.castShadow = true; mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5, side: THREE.DoubleSide }); mesh.rotation.order = 'YXZ'; scene.add(mesh); return mesh; };
const actor = look => {
  const [c, g] = cnv(CW * TS, Math.round(CH * TS)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const mesh = plane(CW / PX, CH / PX, t, (OY + CH - FOOT - 29) / PX);
  let last = '';
  return { mesh, draw(S) { const k = JSON.stringify(S, (_, v) => typeof v === 'number' ? Math.round(v * 500) / 500 : v); if (k === last) return; last = k; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(TS, 0, 0, TS, 0, 0); drawChar(g, look, S); t.needsUpdate = true; } };
};
// kucing 2D bergaris tebal
const catTex = (body, stripe, shut) => tx(g => {
  const INK = '#1b100b'; g.lineWidth = 16; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round';
  const fill = c => { g.fillStyle = c; g.fill(); g.stroke(); };
  g.beginPath(); g.moveTo(390, 410); g.quadraticCurveTo(500, 390, 460, 270); g.lineWidth = 56; g.stroke(); g.lineWidth = 30; g.strokeStyle = body; g.stroke(); g.lineWidth = 16; g.strokeStyle = INK;
  g.beginPath(); g.ellipse(270, 370, 165, 110, 0, 0, 7); fill(body);
  for (const x of [240, 300, 360]) { g.beginPath(); g.moveTo(x, 268); g.quadraticCurveTo(x + 14, 300, x + 4, 330); g.strokeStyle = stripe; g.stroke(); g.strokeStyle = INK; }
  g.beginPath(); g.moveTo(75, 215); g.lineTo(78, 70); g.lineTo(175, 135); g.quadraticCurveTo(210, 128, 245, 135); g.lineTo(335, 70); g.lineTo(338, 215); g.bezierCurveTo(365, 370, 50, 370, 75, 215); g.closePath(); fill(body);
  for (const x of [150, 265]) { if (shut) { g.beginPath(); g.moveTo(x - 28, 238); g.quadraticCurveTo(x, 260, x + 28, 238); g.stroke(); } else { g.beginPath(); g.ellipse(x, 232, 30, 36, 0, 0, 7); fill('#d8f05a'); g.beginPath(); g.ellipse(x, 232, 10, 28, 0, 0, 7); g.fillStyle = INK; g.fill(); } }
  g.beginPath(); g.moveTo(192, 280); g.lineTo(224, 280); g.lineTo(208, 297); g.closePath(); fill('#e8707a');
  g.beginPath(); g.moveTo(208, 297); g.quadraticCurveTo(190, 325, 170, 305); g.moveTo(208, 297); g.quadraticCurveTo(226, 325, 246, 305); g.stroke();
  g.lineWidth = 7; for (const s of [-1, 1]) for (const d of [-16, 14]) { g.beginPath(); g.moveTo(208 + s * 90, 290 + d * 0.5); g.lineTo(208 + s * 170, 282 + d * 1.6); g.stroke(); }
  g.lineWidth = 14; for (const x of [170, 270, 370]) { g.beginPath(); g.ellipse(x, 470, 40, 24, 0, 0, 7); fill('#fff4e0'); }
}, 512, 512);
const cat = (w, body, stripe, shut, x, z) => { const open = catTex(body, stripe, false), closed = catTex(body, stripe, true); const m = plane(w, w, shut ? closed : open, w * 0.04); m.position.set(x, 0, z); return { m, open, closed, shut }; };
const mom = cat(0.72, '#f0a048', '#b8641c', false, CX + 0.05, -0.72);
const kits = [['#f6f2e8', '#c8b8a0'], ['#f0a048', '#b8641c'], ['#8a8a94', '#55555f'], ['#f0c878', '#c8943c'], ['#4a3a34', '#2a1c16']].map(([b, s], i) => cat(0.3, b, s, true, CX - 0.62 + i * 0.31, -0.22 + (i % 2) * 0.06));
const eyePairs = []; for (let i = 0; i < 7; i++) { const g = group(); const x = CX + [-0.05, -0.75, 0.7, -0.45, 0.42, -1.05, 1.0][i], y = [0.45, 0.28, 0.33, 0.7, 0.66, 0.55, 0.62][i]; for (const s of [-1, 1]) { SP(0.026, new THREE.MeshBasicMaterial({ color: '#e6ff6a' }), x + s * 0.055, y, -0.4, { parent: g, cast: false }); glow(x + s * 0.055, y, -0.37, 0.2, '#c8ff40', 0.8, g); } eyePairs.push(g); }

const CHR = { R: actor(RAKA), B: actor(SARI), D: actor(PAK), W1: actor(WARGA1), W2: actor(WARGA2), K: actor(DEDI), T: actor(RT) };
const SEEDS = { R: 8, B: 5, D: 11, W1: 23, W2: 31, K: 41, T: 53 };
const SPEED = 8.5;
function track(seed) {
  let s = seed; const rn = (a, b) => a + ((s = (s * 16807) % 2147483647) / 2147483647) * (b - a);
  const K = [{ t: 0, lean: 0, big: 1, tilt: 0, turn: 0 }]; let t = 0, side = seed % 2 ? 1 : -1;
  while (t < DUR) { side = -side; const lean = side * rn(1.2, 2.8); t += Math.abs(lean - K[K.length - 1].lean) / SPEED; const k = { t, lean, big: rn(1, 1.04), tilt: rn(-0.035, 0.035), turn: rn(-0.2, 0.2) }; K.push(k); t += rn(0.06, 0.2); K.push({ ...k, t }); }
  return t => { let i = 1; while (i < K.length - 1 && K[i].t < t) i++; const a = K[i - 1], b = K[i], u = clamp((t - a.t) / (b.t - a.t)), o = {}; for (const n of ['lean', 'big', 'tilt', 'turn']) o[n] = lerp(a[n], b[n], u); return o; };
}
const PATHS = Object.fromEntries(Object.entries(SEEDS).map(([k, v]) => [k, track(v)]));
const SHOES = { R: '#2f7fd8', B: '#e0483c', D: '#8a5a30', W1: '#35a860', W2: '#e8b02c', K: '#9a5ac8', T: '#e87a2c' };
const POINT = { e: [300, 830], h: [425, 760] }, HIP = { e: [300, 870], h: [175, 960] }, CHEER = { e: [330, 640], h: [300, 430] }, CHIN = { e: [280, 850], h: [110, 700] }, SHOW = { e: [300, 830], h: [270, 700] }, BELLY = { e: [260, 900], h: [40, 960] }, HEAD = { e: [380, 720], h: [200, 420] }, HOLD = { e: [240, 880], h: [90, 860] };
const arm2 = (t, a, b, t0, d = 0.22) => lerpArm(a, b, back((t - t0) / d));
const inR = (t, a, b) => t >= a && t < b;

// ---------- keadaan adegan ----------
function scene_(t) {
  const P = {}, S = {};
  const set = (k, pos, o = {}) => { P[k] = pos; S[k] = { turn: 0, eyes: 'dot', mouth: 'smile', brow: 0.2, armL: REST, armR: REST, shoeR: SHOES[k], shoeL: SHOES[k], ...o }; };
  const one = { shoeL: null }; // sandal kiri hilang
  const hopOne = { shoeL: null, lift: 1 };
  const walk = (k, t0, t1, a, b, o = {}) => { const u = clamp((t - t0) / (t1 - t0)), m = u > 0 && u < 1 ? 1 : 0; set(k, [lerp(a[0], b[0], u), m * Math.abs(Math.sin((t - t0) * 9)) * 0.02, lerp(a[1], b[1], u)], { walk: (t - t0) * 9, walkAmt: m, ...o }); };
  const L = i => t >= T0(i), at = (a, b) => inR(t, T0(a), b < LN.length ? T0(b) : DUR);
  const night = k => at(9, 10) && k;
  // properti
  rowG.visible = at(5, 6); bait.visible = false; newOne.visible = at(13, 14); spill.visible = at(23, 28); box.visible = at(44, 45); nest.visible = !box.visible; sack.visible = false; bag.visible = false; thread.visible = false; senter.visible = false;
  eyePairs.forEach(g => g.visible = false); mom.m.visible = false; kits.forEach(k => k.m.visible = false);

  if (at(0, 8)) {
    set('R', [-0.42, 0, 0], L(1) ? (L(3) ? { ...hopOne, brow: -0.8, mouth: 'flat' } : { ...one, eyes: 'wide', mouth: 'o', brow: 0.9 }) : {});
    if (at(3, 4)) Object.assign(S.R, { armR: arm2(t, REST, CHEER, T0(3)) });
    if (L(4)) Object.assign(S.R, { brow: 0.8, eyes: 'wide', mouth: 'flat' });
    if (L(4)) { set('B', [0.45, 0, 0], { ...hopOne, eyes: 'wide', mouth: 'flat', brow: 0.8, sweat: L(6) }); set('D', [1.25, 0, -0.55], { ...hopOne, turn: -0.3, brow: -0.3, mouth: 'flat' }); set('W1', [-1.3, 0, -0.6], { ...hopOne, turn: 0.3, mouth: 'o', eyes: 'wide' }); set('W2', [0.05, 0.24, -2.5], { ...hopOne, mouth: 'flat' }); set('K', [-1.15, 0.24, -2.4], { ...hopOne }); set('T', [1.2, 0.24, -2.5], { ...hopOne, brow: 0.6 }); }
    if (at(6, 8)) Object.assign(S.B, { armL: HEAD, armR: HEAD, mouth: L(7) ? 'flat' : 'o' });
    if (at(7, 8)) Object.assign(S.B, { turn: 0.1, armL: HIP, armR: arm2(t, HEAD, SHOW, T0(7)), brow: -0.5 });
    if (at(5, 6)) for (const k in P) delete P[k];
  } else if (at(9, 10)) {
    set('R', [-0.45, Math.abs(Math.sin(t * 7)) * 0.05, 0], { ...hopOne, turn: 0.3, mouth: 'flat', brow: -0.7 }); set('B', [0.45, Math.abs(Math.cos(t * 7)) * 0.05, 0], { ...hopOne, turn: -0.3, mouth: 'o', eyes: 'wide' }); if (t >= T0(9) + 1.4) set('D', [1.25, 0, -0.7], { ...hopOne, turn: -0.3, brow: -0.6, mouth: 'flat' });
  } else if (at(8, 9)) {
    const u = t - T0(8), hop = Math.abs(Math.sin(t * 9)) * 0.07;
    const go = (k, x, z, v) => set(k, [x + v * u * 0.32, hop * (k < 'S' ? 1 : -1) + (k < 'S' ? 0 : 0.07), z], { ...hopOne, turn: v > 0 ? 0.6 : -0.6, mouth: 'flat', brow: -0.3 });
    go('R', -0.42, 0, -1); go('B', 0.42, 0, 1); go('D', 1.2, -0.7, 1); go('W1', -1.25, -0.7, -1);
  } else if (at(10, 12)) {
    set('W1', [-0.4, 0, 0], { ...one, armR: HOLD, mouth: 'grin' }); bag.visible = true;
    set('K', [0.45, 0, 0], { boots: true, shoeL: null, shoeR: null, turn: -0.15, mouth: 'grin', eyes: L(11) ? 'happy' : 'dot', armL: HIP, armR: HIP });
  } else if (at(12, 14)) {
    set('R', [-0.42, 0, 0], { ...one, brow: -1, mouth: 'flat', armL: HIP, armR: L(13) ? SHOW : arm2(t, REST, CHEER, T0(12)), eyes: L(13) ? 'happy' : 'dot' });
    if (at(13, 14)) delete P.R;
  } else if (at(14, 17)) {
    walk('R', T0(14), T0(14) + 1.1, [-1.5, 0.1], [-0.42, 0], { turn: 0.5, brow: -0.5 });
    if (L(15)) Object.assign(S.R, { turn: 0.5, mouth: 'grin', armR: HOLD });
    bait.visible = true; bait.position.set(0.55, 0.125, -1.3); if (L(16)) thread.visible = true;
  } else if (at(17, 18)) {
    walk('R', T0(17), T0(17) + 0.7, [-1.3, -0.4], [-2.55, -1.45], { turn: -0.3, eyes: 'dot', mouth: 'flat' });
    bait.visible = thread.visible = true;
  } else if (at(18, 20)) {
    set('R', [-2.55, 0, -1.45], { turn: 0.4, eyes: 'wide', mouth: 'flat' });
    walk('D', T0(18), T0(19) + 0.6, [1.55, 0.1], [0.45, 0.1], { turn: -0.55, eyes: 'dot', mouth: 'flat', brow: -0.4, armL: HOLD });
    sack.visible = true; bait.visible = thread.visible = true;
  } else if (at(20, 28)) {
    walk('R', T0(20), T0(20) + 0.45, [-2.1, -0.4], [-0.45, 0], { turn: 0.55, brow: -0.9, mouth: 'o' });
    if (L(21)) Object.assign(S.R, { armR: arm2(t, REST, POINT, T0(21)), mouth: 'o' });
    set('D', [0.45, 0, 0], { turn: -0.4, eyes: 'wide', mouth: 'o', brow: 0.9, sweat: true, armL: CHEER, armR: CHEER });
    if (L(22)) Object.assign(S.D, { armL: REST, armR: REST, mouth: 'flat' });
    if (L(24)) { set('W1', [-1.2, 0, -0.55], { ...one, turn: 0.5, brow: -0.8, mouth: 'flat', armR: POINT }); set('B', [1.25, 0, -0.55], { ...one, turn: -0.5, brow: -0.9, mouth: 'flat', armL: HIP, armR: HIP }); set('T', [0.02, 0.24, -2.3], { ...one, brow: -0.8, mouth: 'flat' }); S.R.mouth = 'flat'; }
    if (at(25, 27)) Object.assign(S.D, { turn: -0.1, armL: SHOW, armR: CHEER, brow: 1 });
    if (at(27, 28)) { for (const k of ['R', 'W1', 'B', 'T']) Object.assign(S[k], { brow: -1, mouth: 'flat' }); S.R.armL = HIP; S.R.armR = HIP; }
    sack.visible = true; bait.visible = thread.visible = true;
    if (at(23, 24)) for (const k in P) delete P[k];
  } else if (at(28, 33)) {
    const slide = clamp((t - T0(31)) / (T0(33) - T0(31)));
    bait.visible = thread.visible = true;
    if (slide > 0) bait.position.set(...slideAt(t)); else if (L(29)) bait.position.set(0.55 + Math.sin(t * 24) * 0.02, 0.125, -1.3);
    set('R', [-0.45, 0, 0], { turn: 0.5, eyes: 'wide', mouth: L(30) ? 'o' : 'flat', brow: 0.9, armR: L(29) ? POINT : arm2(t, REST, POINT, T0(28)) });
    if (at(30, 31)) { set('D', [0.45, 0, 0], { turn: 0.2, eyes: 'wide', mouth: 'o', brow: 0.9 }); set('B', [1.25, 0, -0.55], { ...one, eyes: 'wide', mouth: 'o', brow: 0.9 }); set('W1', [-1.25, 0, -0.55], { ...one, eyes: 'wide', mouth: 'o', brow: 0.9 }); }
  } else if (at(33, 37)) {
    bait.visible = at(33, 34);
    if (bait.visible) { const u = clamp((t - T0(33)) / 1.6); bait.position.set(BX0 + 0.1, 0.02, lerp(1.0, -3.0, u)); thread.visible = true; }
    if (L(34)) { const u = clamp((t - T0(34)) / 1.3); walk('B', T0(34), T0(34) + 1.3, [BX0 + 0.55, -0.7], [BX0 + 0.75, 0.25], { eyes: 'wide', mouth: 'o', brow: 0.9, sweat: true, ...one }); set('D', [BX0 - 0.5, 0, 0], { brow: 0.4, mouth: 'flat' }); }
    if (at(35, 36)) Object.assign(S.D, { armL: BELLY, armR: BELLY, eyes: 'happy', mouth: 'o', sweat: true });
    if (at(36, 37)) { delete P.B; delete P.D; const u = clamp((t - T0(36)) / 1.0), v = clamp((t - T0(36) - 1.1) / 1.4); set('R', [BX0 - 0.35, -u * 0.85, lerp(0.3, -1.1, v)], { brow: 0.5, mouth: 'flat', sweat: true, armR: HOLD }); senter.visible = true; senter.position.set(BX0 - 0.02, 0.86 - u * 0.62, lerp(0.35, -1.05, v)); senter.rotation.set(-1.35, -0.2, 0); }
  } else if (at(37, 42)) {
    const lit = L(39);
    if (at(37, 38)) eyePairs[0].visible = true;
    if (lit) { mom.m.visible = true; kits.forEach(k => k.m.visible = true); }
    if (at(38, 39)) { set('R', [CX - 0.1, -0.72, 0.35], { eyes: 'wide', mouth: 'flat', brow: 0.9, sweat: true, armR: HOLD }); eyePairs[0].visible = true; senter.visible = true; senter.position.set(CX + 0.24, 0.38, 0.45); senter.rotation.set(-1.45, -0.15, 0); }
    if (lit && !L(40)) set('R', [CX - 0.75, -0.72, 0.3], { turn: 0.6, eyes: 'wide', mouth: 'o', brow: 0.9 });
  } else if (at(42, 44)) {
    set('B', [BX0 + 0.05, 0, 0], { ...one, eyes: 'happy', mouth: 'grin', armL: CHIN, armR: CHIN });
    if (L(43)) { set('R', [BX0 - 0.8, 0, -0.1], { turn: 0.4, mouth: 'grin', ...one }); set('D', [BX0 + 0.9, 0, -0.1], { turn: -0.4, mouth: 'grin', eyes: 'happy', ...one }); S.B.armL = S.B.armR = REST; }
  } else if (at(44, 45)) {
    mom.m.visible = true; kits.forEach(k => k.m.visible = true);
  } else if (at(45, 48)) {
    set('D', [0.45, 0, 0], { turn: -0.45, mouth: 'flat', brow: 0.9, armR: HEAD });
    set('R', [-0.45, 0, 0], { turn: 0.45, mouth: 'smile', brow: 0.4 });
    if (L(46)) { S.R.armL = HEAD; S.R.brow = 0.9; S.D.armR = REST; S.D.mouth = 'smile'; }
    if (L(47)) { Object.assign(S.R, { turn: 0, armL: REST, mouth: 'grin', eyes: 'happy' }); Object.assign(S.D, { turn: 0, mouth: 'grin', eyes: 'happy', brow: 0.3 }); set('B', [1.3, 0, -0.6], { mouth: 'grin', eyes: 'happy', armR: CHEER }); set('W1', [-1.3, 0, -0.6], { mouth: 'grin', eyes: 'happy', armL: CHEER }); set('T', [0, 0.24, -2.3], { mouth: 'grin' }); }
  } else if (at(48, 51)) {
    walk('R', T0(48), T0(48) + 1.6, [-0.42, -1.0], [-0.42, 0], { mouth: 'grin', eyes: 'happy' });
    if (L(49)) Object.assign(S.R, { mouth: 'smile', eyes: 'dot' });
    if (L(50)) Object.assign(S.R, { shoeR: null, eyes: 'wide', mouth: 'o', brow: 1, sweat: true });
  } else if (at(51, 99)) {
    const n = L(52) ? Math.min(7, 1 + Math.floor((t - T0(52)) / 0.16)) : 1; eyePairs.forEach((g, i) => g.visible = i < n);
  }
  // ---------- hidup: pose lurus kecepatan sama, mulut bicara ----------
  const talk = LN.find(l => l.who !== 'N' && t >= l.t0 && t < l.t1);
  for (const k in P) {
    const s = S[k], p = PATHS[k](t), q = SEEDS[k]; s.turn += p.turn; s.tilt = p.tilt;
    s.blink = Math.abs(((t + q * 0.37) % 2.6) - 1.3) < 0.07 ? 1 : 0;
    if (talk && talk.who === k) s.mouth = Math.floor((t - talk.t0) * 9.5) % 2 === 0 ? 'o' : 'flat';
  }
  return { P, S, night };
}

const slideAt = t => { const k = clamp((t - T0(31)) / (T0(33) - T0(31))); return [lerp(0.55, 2.9, k), 0.01 + Math.max(0, 0.115 * (1 - k * 6)), lerp(-1.3, 0.55, Math.min(1, k * 2))]; };
// ---------- kamera: satu jalur, pindah cepat lalu merayap ----------
// [waktu, [x,y,z], jarak, sudut, tinggi, opsi]
const F = (t, q, d, a = 0, h = 0.15, o = {}) => ({ t, q, d, a, h, ...o });
const full = (t, x, a, o) => F(t, [x, 0.92, 0], 3.5, a, 0.35, o);
const med = (t, x, a, o) => F(t, [x, 1.2, 0], 2.35, a, 0.08, o);
const feet = (t, x, a, o) => F(t, [x, 0.3, 0], 1.9, a, 0.45, o);
const wide = (t, x, a, o) => F(t, [x, 1.0, -0.4], 6.4, a, 0.9, o);
const at_ = (i, d = 0) => T0(i) + d;
const SHOTS = [
  F(0, [0, 2.2, -2.5], 17, -0.5, 5.5),
  full(0.25, -0.42, -0.12, { mv: 1.4 }),
  feet(at_(1), -0.42, 0.14), feet(at_(2, 1.1), -0.3, -0.16),
  med(at_(3), -0.42, 0.1), wide(at_(4), 0, -0.14, { mv: 0.7 }), F(at_(4, 2), [0, 0.8, -0.2], 5.2, 0.12, 0.6),
  F(at_(5), [0, 0.1, -1.33], 4.5, -0.15, 2.4), F(at_(5, 1.5), [0.35, 0.1, -1.33], 2.8, 0.2, 1.3),
  med(at_(6), 0.45, -0.1), F(at_(7), [0.45, 1.22, 0], 2.0, 0.12, 0.02), F(at_(7, 1.5), [0.1, 1.05, 0], 4.4, -0.15, 0.3),
  wide(at_(8), 0, 0.1), wide(at_(9), 0.2, -0.3, { cut: 1, tag: 'MALAM KE-2' }), wide(at_(9, 1.4), -0.2, 0.3, { cut: 1, tag: 'MALAM KE-3' }),
  med(at_(10), -0.4, 0.15, { cut: 1 }), full(at_(11), 0.45, -0.15),
  med(at_(12), -0.42, -0.1), F(at_(13), [-0.42, 0.2, 0.55], 1.7, 0.25, 0.55), F(at_(13, 1.4), [-0.42, 0.2, 0.55], 1.4, -0.2, 0.4),
  full(at_(14), -0.5, 0.12, { cut: 1, tag: 'MALAM KE-4' }), F(at_(15), [0.55, 0.18, -1.3], 1.8, -0.3, 0.8), F(at_(16), [0.05, 0.6, -0.5], 3.8, 0.3, 0.7), F(at_(16, 1.4), [-0.34, 0.9, 0], 2.3, 0.2, 0.15),
  F(at_(17), [-2.2, 0.95, -1.2], 4.2, 0.2, 0.55), F(at_(18), [-0.1, 0.95, -0.3], 6.8, -0.1, 0.8), F(at_(19), [0.55, 1.0, 0.1], 2.7, -0.25, 0.2),
  F(at_(20), [-0.3, 1.1, 0], 3.6, 0.25, 0.15, { mv: 0.25 }), med(at_(21), -0.45, 0.2, { mv: 0.2 }), med(at_(22), 0.45, -0.15, { mv: 0.25 }),
  F(at_(23), [0.45, 0.2, 0.55], 2.3, 0.2, 1.3), F(at_(24), [0, 1.0, -0.4], 7.2, -0.12, 0.8), med(at_(24, 1.3), 0.45, 0.1),
  F(at_(25), [0.45, 1.2, 0], 2.1, -0.18, 0.02), F(at_(26), [0.45, 1.22, 0], 1.85, 0.1, 0.0), F(at_(27), [0, 1.0, -0.3], 5.4, 0.2, 0.5),
  F(at_(28), [-0.35, 1.05, 0], 2.2, 0.3, 0.1), F(at_(29), [0.2, 0.4, -0.9], 2.5, -0.35, 0.8), F(at_(30), [0, 0.95, -0.2], 5.6, -0.1, 0.6),
  F(at_(31), [0, 0, 0], 2.4, -0.3, 0.8, { follow: 1 }), F(at_(32), [0, 0, 0], 2.7, -0.45, 0.9, { follow: 1 }),
  F(at_(33), [BX0, 1.3, -2], 8.5, 0.3, 1.2, { cut: 1 }), F(at_(33, 0.9), [BX0, 0.5, -2], 4.2, 0.05, 0.4, { mv: 1.0 }),
  F(at_(34), [BX0 + 0.6, 1.0, 0], 3.6, -0.15, 0.25), med(at_(35), BX0 - 0.5, 0.15), F(at_(36), [BX0 - 0.3, 0.75, -0.3], 3.8, 0.3, 0.6),
  F(at_(37), [CX, 0.45, -0.4], 2.9, 0.0, 0.15, { cut: 1 }), F(at_(38), [CX, 0.42, 0.35], 1.9, 0.18, 0.12),
  F(at_(39), [CX + 0.02, 0.32, -0.7], 2.1, -0.15, 0.25, { mv: 0.25 }), F(at_(40), [CX, 0.2, -0.5], 4.3, 0.12, 1.2, { mv: 0.9 }), F(at_(40, 1.7), [CX - 0.4, 0.15, -0.5], 3.0, -0.25, 1.1), F(at_(41), [CX, 0.15, -0.2], 2.6, 0.15, 0.55),
  med(at_(42), BX0 + 0.05, -0.1, { cut: 1 }), F(at_(43), [BX0, 0.95, 0], 6.0, 0.1, 0.4),
  F(at_(44), [CX, 0.2, -0.45], 3.3, -0.15, 0.9, { cut: 1 }),
  med(at_(45), 0.45, -0.12, { cut: 1 }), med(at_(46), -0.45, 0.15), F(at_(47), [0, 1.0, -0.4], 7.6, -0.08, 0.9, { tag: 'KASUS SELESAI' }),
  full(at_(48), -0.42, 0.14, { cut: 1, tag: 'BESOKNYA' }), feet(at_(49), -0.42, -0.14), feet(at_(50), -0.55, 0.16, { mv: 0.2 }),
  F(at_(51), [CX, 0.45, -0.4], 2.4, 0.1, 0.12, { cut: 1 }), F(at_(52), [CX, 0.45, -0.4], 4.2, -0.12, 0.2, { mv: 1.2 }),
];
const creep = (s, t) => { const u = Math.max(0, t - s.t), q = s.follow ? slideAt(t) : s.q; return [...q, s.d * (1 - 0.13 * (1 - Math.exp(-u * 0.35))), s.a + Math.sin(u * 0.9) * 0.035 * (s.a >= 0 ? -1 : 1), s.h]; };
const shotAt = t => { let i = 0; while (i < SHOTS.length - 1 && t >= SHOTS[i + 1].t) i++; return i; };
function camAt(t) {
  const i = shotAt(t), s = SHOTS[i]; let v = creep(s, t);
  if (i && !s.cut) { const mv = s.mv || 0.5, u = (t - s.t) / mv; if (u < 1) { const prev = creep(SHOTS[i - 1], s.t), k = ease(u); v = v.map((x, j) => lerp(prev[j], x, k)); } }
  const [x, y, z, d, a, h] = v, n = Math.min(d, 5) * 0.0028;
  const jx = (Math.sin(t * 9.1) + Math.sin(t * 5.3 + 2) * 1.3) * n, jy = (Math.sin(t * 7.7 + 1) + Math.sin(t * 3.9) * 0.8) * n * 0.55;
  return { q: new THREE.Vector3(x + jx, y + jy, z), p: new THREE.Vector3(x + Math.sin(a) * d + jx * 0.6, y + h + jy * 0.6, z + Math.cos(a) * d), roll: Math.sin(t * 1.9 + i * 2) * 0.011, d, i };
}
function setCam(c) { camera.position.copy(c.p); camera.lookAt(c.q); camera.rotateZ(c.roll); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); }
function speed(t) {
  if (t < 0.02 || (SHOTS[shotAt(t)].cut && t - SHOTS[shotAt(t)].t < 0.05)) return 0;
  const q = camAt(t).q; let m = 0;
  for (const off of [0, 0.4]) { const a = q.clone(); a.x += off; const b = a.clone(); setCam(camAt(t - 1 / 60)); a.project(camera); setCam(camAt(t)); b.project(camera); m = Math.max(m, Math.hypot((a.x - b.x) * WW, (a.y - b.y) * HH) / 2); }
  return m * 720 / WW;
}

// ---------- pasca: depth of field + grading ----------
const rt = new THREE.WebGLRenderTarget(WW, HH, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(WW, HH) });
const post = new THREE.ShaderMaterial({
  uniforms: { tC: { value: rt.texture }, tD: { value: rt.depthTexture }, res: { value: new THREE.Vector2(WW, HH) }, focus: { value: 4 }, ap: { value: 1 }, near: { value: camera.near }, far: { value: camera.far } },
  vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `uniform sampler2D tC,tD; uniform vec2 res; uniform float focus,ap,near,far; varying vec2 v;
    float dist(vec2 u){ float d=texture2D(tD,u).x; return (near*far)/(far-d*(far-near)); }
    float coc(float z){ return clamp(abs(1./focus-1./z)*ap*75.-1.1,0.,11.)*res.y/1280.; }
    void main(){
      float z=dist(v), r=coc(z); vec3 c=texture2D(tC,v).rgb; float n=1.;
      for(int i=1;i<48;i++){ float fi=float(i), rad=sqrt(fi/48.)*11.*res.y/1280., a=fi*2.39996;
        vec2 u=v+vec2(cos(a),sin(a))*rad/res; float zs=dist(u), rs=coc(zs);
        float cs= zs>z ? min(rs,r*1.6) : rs;
        float w=smoothstep(rad-1.,rad+1.,cs); c+=mix(c/n,texture2D(tC,u).rgb,w); n+=1.; }
      c/=n;
      c=mix(c, .82+.18*(1.-exp(-(c-.82)/.18)), step(.82,c));   // sorotan lampu tidak pecah
      float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,1.14);
      c*=1.-0.22*smoothstep(.35,.85,length((v-.5)*vec2(.9,1.)));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
  depthTest: false, depthWrite: false
});
const pScene = new THREE.Scene(); pScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));
const pCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

// ---------- render ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function shot(t) {
  const { P, S } = scene_(t), c0 = camAt(t), X = c0.q.x > 20 ? BX0 : c0.q.x < -20 ? CX : 0;
  moon.position.set(X - 4, 8, 6); moon.target.position.set(X, 0, -1);
  const dark = t >= T0(37) && t < T0(39) || t >= T0(51), sneak = t >= T0(18) && t < T0(21);
  moon.intensity = X === CX ? 0.1 : 1.7; hemi.intensity = X === CX ? (dark ? 0.22 : 1.1) : sneak ? 0.7 : X === BX0 ? 1.1 : 0.9; scene.environmentIntensity = X === CX ? (dark ? 0.08 : 0.3) : 0.35;
  kolongLight.intensity = X === CX ? (dark ? 0.8 : 3.5) : 0; torch.intensity = X === CX && !(t >= T0(51)) ? (t < T0(38) ? 0 : 22) : 0; scene.fog.color.set(X === CX ? '#0d1024' : '#2b3566');
  const tint = X === CX ? (dark ? '#b4b4d0' : '#fff4dc') : '#f4eefc';
  for (const k in CHR) {
    const a = CHR[k], p = P[k]; a.mesh.visible = !!p; if (!p) continue; const s = S[k]; a.draw(s);
    const pp = PATHS[k](t);
    a.mesh.position.set(...p); a.mesh.scale.setScalar(s.walkAmt ? 1 : pp.big);
    a.mesh.rotation.set(0, Math.atan2(c0.p.x - p[0], c0.p.z - p[2]), s.walkAmt ? Math.sin(s.walk) * 0.025 : -pp.lean * PI / 180);
    a.mesh.material.color.set(k === 'D' && sneak ? '#4a5078' : tint);
  }
  [mom, ...kits].forEach((c, i) => { if (!c.m.visible) return; c.m.material.map = c.shut || (t % 2.8) < 0.14 ? c.closed : c.open; c.m.scale.y = 1 + Math.sin(t * 4 + i * 1.7) * 0.025; c.m.position.y = box.visible && i ? 0.11 : 0; c.m.rotation.y = Math.atan2(c0.p.x - c.m.position.x, c0.p.z - c.m.position.z); });
  // properti yang menempel di karakter
  if (bag.visible && P.W1) { bag.position.set(P.W1[0] + 0.12, 0.68, P.W1[2] + 0.08); bag.rotation.z = Math.sin(t * 5) * 0.12; }
  if (sack.visible && P.D) { sack.position.set(P.D[0] - 0.36, t < T0(23) && P.D[1] !== undefined && S.D.walkAmt ? 0.12 : 0, P.D[2] + 0.12); sack.rotation.z = t >= T0(23) ? 1.25 : 0.08; if (t >= T0(23)) sack.position.set(0.85, 0.12, 0.3); }
  baitGlow.visible = bait.visible && t < T0(28); baitGlow.position.copy(bait.position).add(V(0, 0.1, 0));
  if (thread.visible) { const tip = bait.position.clone().add(V(0, 0.09, -0.1)); const hand = X === BX0 ? V(BX0 + 0.3, 0.02, 3) : t >= T0(31) ? V(-0.2, 0.62, 0.02) : P.R ? V(P.R[0] + 0.24, 0.6, P.R[2] + 0.02) : V(-0.3, 0.6, 0); stretch(hand, tip); }
  setCam(c0);
  return c0;
}
function draw(t, c) { post.uniforms.focus.value = c.p.distanceTo(c.q); post.uniforms.ap.value = c.d > 9 ? 0.4 : 1; renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.render(pScene, pCam); }

// ---------- caption 1-2 kata + penanda ----------
const HOT = /(sandal|kiri|kanan|hilang|lenyap|sebelah|ketahuan|kucing|sumpah|bukan|lima)/i;
const CAPS = [];
for (const l of LN) { const w = l.words; for (let i = 0; i < w.length;) { let txt = w[i][0], j = i + 1; if (j < w.length && !/[,.!?]$/.test(txt) && (txt.length + w[j][0].length) <= 13) { txt += ' ' + w[j][0]; j++; } const t0 = w[i][1], t1 = j < w.length ? w[j][1] : l.t1, hot = HOT.test(txt); txt = txt.replace(/[,.]$/, ''); CAPS.push({ t0, t1, txt: hot ? txt.toUpperCase() : txt, hot }); i = j; } }
function caption(t) {
  const c = CAPS.find((c, i) => t >= c.t0 && t < (CAPS[i + 1] ? Math.min(CAPS[i + 1].t0, c.t1 + 0.25) : c.t1 + 0.4));
  if (c) {
    const pop = 0.82 + 0.18 * back((t - c.t0) / 0.12); let px = WW * (c.hot ? 0.1 : 0.084);
    vg.font = `900 ${px}px InterB, sans-serif`; const wd = vg.measureText(c.txt).width; if (wd > WW * 0.9) px *= WW * 0.9 / wd;
    vg.save(); vg.translate(WW / 2, HH * 0.79); vg.scale(pop, pop); vg.font = `900 ${px}px InterB, sans-serif`; vg.textAlign = 'center'; vg.textBaseline = 'middle'; vg.lineJoin = 'round'; vg.lineWidth = px * 0.24; vg.strokeStyle = '#120a06'; vg.strokeText(c.txt, 0, 0); vg.fillStyle = c.hot ? '#ffe23c' : '#fff'; vg.fillText(c.txt, 0, 0); vg.restore();
  }
  const s = [...SHOTS].reverse().find(s => s.tag && t >= s.t);
  if (s && t - s.t < 1.3) { const k = back((t - s.t) / 0.22), px = WW * 0.062; vg.save(); vg.translate(WW / 2, HH * 0.16); vg.scale(k, k); vg.font = `${px}px AntonF, Impact, sans-serif`; const w = vg.measureText(s.tag).width + px; vg.beginPath(); vg.roundRect(-w / 2, -px * 0.8, w, px * 1.6, px * 0.25); vg.fillStyle = '#e8912c'; vg.fill(); vg.lineWidth = px * 0.09; vg.strokeStyle = '#fff'; vg.stroke(); vg.fillStyle = '#fff'; vg.textAlign = 'center'; vg.textBaseline = 'middle'; vg.fillText(s.tag, 0, px * 0.05); vg.restore(); }
}
function render(t) {
  const c = shot(t), sp = speed(t), N = sp < 5 ? 1 : Math.min(16, Math.ceil(sp / 2.2));
  for (let i = 0; i < N; i++) {
    const ci = N > 1 ? camAt(t - (1 / 45) * (i / (N - 1))) : c; setCam(ci); draw(t, ci);
    vg.globalAlpha = 1 / (i + 1); vg.drawImage(canvas, 0, 0);
  }
  vg.globalAlpha = 1;
  // sapuan saat pindah tempat
  for (const s of SHOTS) if (s.cut && Math.abs(t - s.t) < 0.14) { const u = (t - s.t + 0.14) / 0.28; vg.save(); vg.filter = `blur(${WW * 0.06}px)`; vg.fillStyle = '#10142c'; vg.fillRect(lerp(WW * 1.15, -WW * 1.5, u), -100, WW * 1.3, HH + 200); vg.restore(); }
  caption(t);
}
window.DUR = DUR;
window.TIMES = i => LN[i].t0;
window.frame = t => { render(t); return view.toDataURL('image/jpeg', 0.95); };
render(0); window.ready = true;
