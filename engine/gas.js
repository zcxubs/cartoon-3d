// "Gas Bocor di Warung" (92 dtk): cerita murni, tanpa overlay edukasi 2D. Timeline dari film/gas-lines.json (hasil align audio asli).
import * as THREE from 'three';
import { makeChar3, INK } from './flat3.js';

const Q = new URLSearchParams(location.search), WW = +(Q.get('w') || 540), HH = +(Q.get('h') || 960);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const back = x => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, sw = (t, f, ph = 0) => Math.sin(t * f + ph);
try { const f = new FontFace('InterB', 'url(./node_modules/@fontsource/inter/files/inter-latin-900-normal.woff2)', { weight: '900' }); await f.load(); document.fonts.add(f); } catch (e) {}
try { const f = new FontFace('AntonF', 'url(./node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2)'); await f.load(); document.fonts.add(f); } catch (e) {}
const TL = await (await fetch('./film/gas-lines.json')).json(); const LINES = TL.lines, DUR = TL.duration;

// ---------- renderer ----------
const canvas = document.createElement('canvas'); canvas.width = WW; canvas.height = HH; document.body.appendChild(canvas);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); renderer.setSize(WW, HH, false); renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#f2dfb4');
const camera = new THREE.PerspectiveCamera(46, WW / HH, 0.05, 100);
const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c, rep) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const RO = 10000;
const layer = (t, w, h, x, y, z, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, ...o })); m.position.set(x, y, z); m.renderOrder = Math.round(z * RO); scene.add(m); return m; };
const blur = (src, px) => { const [c, g] = cnv(src.width, src.height); g.filter = `blur(${px}px)`; g.drawImage(src, 0, 0); return c; };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const box = (g, x, y, w, h, r, fill, lw = 6) => { rr(g, x, y, w, h, r); g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); };

// ---------- dunia 3D ----------
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
scene.fog = new THREE.Fog('#d7ecf2', 14, 42);
const tx = (draw, w, h, rep) => { const [c, g] = cnv(w, h); draw(g, w, h); return tex(c, rep); };
const T_WOOD = (col, rep, dark = 'rgba(60,30,8,0.35)') => tx((g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,230,180,${0.04 + rnd() * 0.07})`; g.fillRect(rnd() * w, rnd() * h, 30 + rnd() * 140, 3); } g.strokeStyle = dark; g.lineWidth = 4; for (let y = 0; y <= h; y += h / 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }, 256, 256, rep);
const T_PLASTER = tx((g, w, h) => { g.fillStyle = '#f1dba8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(140,100,40,${rnd() * 0.07})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 2 + rnd() * 16, 0, 7); g.fill(); } }, 512, 512, [2, 1]);
const T_TILE = tx((g, w, h) => { g.fillStyle = '#e9d5ad'; g.fillRect(0, 0, w, h); g.fillStyle = '#cdb184'; for (let y = 0; y < h; y += w / 2) for (let x = 0; x < w; x += w / 2) if (((x + y) / (w / 2)) % 2 === 0) g.fillRect(x, y, w / 2, w / 2); g.strokeStyle = 'rgba(90,60,20,0.45)'; g.lineWidth = 3; for (let i = 0; i <= w; i += w / 2) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(80,50,10,${rnd() * 0.06})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 2 + rnd() * 10, 0, 7); g.fill(); } }, 256, 256, [8, 7]);
const T_GRASS = tx((g, w, h) => { g.fillStyle = '#5f9f4a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.strokeStyle = `rgba(${40 + rnd() * 40},${110 + rnd() * 70},${40 + rnd() * 30},0.7)`; g.lineWidth = 2; const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 8, y - 8 - rnd() * 12); g.stroke(); } }, 512, 512, [10, 10]);
const LM = (col, map) => new THREE.MeshLambertMaterial({ color: col, map: map || null });
const OUTM = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
const outline = (m, w, h, d, t = 0.022) => { const l = new THREE.Mesh(m.geometry, OUTM); l.scale.set(1 + 2 * t / w, 1 + 2 * t / h, 1 + 2 * t / d); m.add(l); };
const BX = (w, h, d, mat, x, y, z, o = {}) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = o.cast !== false; m.receiveShadow = true; (o.parent || scene).add(m); if (o.line !== false) outline(m, w, h, d, o.t); return m; };
const CY = (r, h, mat, x, y, z, o = {}) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, o.seg || 24), mat); m.position.set(x, y, z); m.castShadow = o.cast !== false; m.receiveShadow = true; (o.parent || scene).add(m); if (o.line !== false) { const l = new THREE.Mesh(m.geometry, OUTM); l.scale.set(1 + 0.04 / r, 1 + 0.04 / h, 1 + 0.04 / r); m.add(l); } return m; };
// cahaya
scene.add(new THREE.HemisphereLight('#dff0ff', '#e2bf8a', 1.05));
const sun = new THREE.DirectionalLight('#fff0c8', 2.3); sun.position.set(3.5, 5.5, -9); sun.target.position.set(0.5, 0, -1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -7; sc.right = 7; sc.top = 7; sc.bottom = -7; sc.near = 1; sc.far = 30; sun.shadow.bias = -0.0008; scene.add(sun, sun.target);
const fill = new THREE.DirectionalLight('#ffe9c8', 0.55); fill.position.set(-2, 4, 8); scene.add(fill);
// langit
{ const sky = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), new THREE.MeshBasicMaterial({ map: tx((g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6bb6ea'); gr.addColorStop(0.5, '#bfe3f3'); gr.addColorStop(0.62, '#e8f4ef'); gr.addColorStop(1, '#e8f4ef'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, 8, 256), side: THREE.BackSide, fog: false })); scene.add(sky);
  const cloudT = tx((g, w, h) => { g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.arc(70, 100, 40, PI, 0); g.arc(130, 80, 48, PI, 0); g.arc(190, 100, 36, PI, 0); g.lineTo(226, 120); g.lineTo(30, 120); g.closePath(); g.fill(); g.stroke(); }, 256, 140);
  for (const [x, y, z, s] of [[-8, 12, -30, 14], [10, 15, -34, 16], [22, 10, -28, 11]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s * 0.55), new THREE.MeshBasicMaterial({ map: cloudT, transparent: true, fog: false })); m.position.set(x, y, z); scene.add(m); } }
// lantai dalam + tanah luar
{ const f = new THREE.Mesh(new THREE.PlaneGeometry(8, 7), new THREE.MeshLambertMaterial({ map: T_TILE })); f.rotation.x = -PI / 2; f.position.set(0, 0, 0.2); f.receiveShadow = true; scene.add(f);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(90, 70), new THREE.MeshLambertMaterial({ map: T_GRASS })); g.rotation.x = -PI / 2; g.position.set(0, -0.01, -38); g.receiveShadow = true; scene.add(g);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 14), new THREE.MeshLambertMaterial({ color: '#e0cf9c' })); path.rotation.x = -PI / 2; path.position.set(0.5, 0.0, -9.8); path.receiveShadow = true; scene.add(path);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(40, 8), new THREE.MeshLambertMaterial({ color: '#d9c590' })); front.rotation.x = -PI / 2; front.position.set(0, -0.012, 7.7); scene.add(front); }
// dinding (dengan lubang pintu & jendela) + dinding samping + langit-langit
const WM = LM('#ffffff', T_PLASTER), WD = LM('#b97a3e', T_WOOD('#b97a3e', [3, 1]));
{ const Z = -3.4, D = 0.2, H = 3.2;
  const wall = (x0, x1, y0, y1) => BX(x1 - x0, y1 - y0, D, WM, (x0 + x1) / 2, (y0 + y1) / 2, Z, { line: false });
  wall(-4, -2.35, 0, H); wall(-2.35, -0.85, 0, 0.95); wall(-2.35, -0.85, 2.05, H); wall(-0.85, -0.15, 0, H); wall(-0.15, 1.15, 2.4, H); wall(1.15, 4, 0, H);
  for (const [x0, x1] of [[-4, -0.15], [1.15, 4]]) BX(x1 - x0, 0.9, 0.05, WD, (x0 + x1) / 2, 0.45, Z + 0.12, { cast: false });
  BX(0.2, H, 6.9, WM, -4, H / 2, -0.0, { line: false }); BX(0.2, H, 6.9, WM, 4, H / 2, 0.0, { line: false });
  BX(8.4, 0.16, 7, WD, 0, H + 0.08, 0.1, { line: false }); for (let i = 0; i < 6; i++) BX(8.2, 0.14, 0.14, LM('#7a4a22'), 0, H - 0.07, -3 + i * 1.3, { cast: false });
  // bingkai pintu & jendela
  const fr = LM('#7a4a22'); BX(0.12, 2.5, 0.28, fr, -0.2, 1.25, Z + 0.02); BX(0.12, 2.5, 0.28, fr, 1.2, 1.25, Z + 0.02); BX(1.45, 0.12, 0.28, fr, 0.5, 2.46, Z + 0.02);
  BX(0.1, 1.2, 0.28, fr, -2.4, 1.5, Z + 0.02); BX(0.1, 1.2, 0.28, fr, -0.8, 1.5, Z + 0.02); BX(1.7, 0.1, 0.34, fr, -1.6, 0.95, Z + 0.04); BX(1.6, 0.1, 0.28, fr, -1.6, 2.08, Z + 0.02); }
// daun pintu (berengsel) & daun jendela
const DOORG = new THREE.Group(); DOORG.position.set(-0.15, 0, -3.3); scene.add(DOORG); BX(1.3, 2.4, 0.07, LM('#ffffff', T_WOOD('#a8672f', [1, 2])), 0.65, 1.2, 0, { parent: DOORG }); CY(0.04, 0.1, LM('#f0c040'), 1.1, 1.15, 0.07, { parent: DOORG, line: false }).rotation.x = PI / 2;
const SHUT = BX(1.55, 1.12, 0.05, LM('#ffffff', T_WOOD('#b57a3c', [1, 1])), -1.6, 1.51, -3.26);
// meja, bangku, konter, rak, kipas, papan
{ const wd = LM('#b97a3e', T_WOOD('#c0803f', [1, 1])), wd2 = LM('#8a5628');
  BX(1.7, 0.08, 0.8, wd, -0.55, 0.82, -1.4); for (const [dx, dz] of [[-0.75, -0.32], [0.75, -0.32], [-0.75, 0.32], [0.75, 0.32]]) BX(0.07, 0.78, 0.07, wd2, -0.55 + dx, 0.39, -1.4 + dz);
  CY(0.16, 0.45, LM('#d9a24a'), -1.0, 0.225, -0.7); CY(0.16, 0.45, LM('#d9a24a'), 0.05, 0.225, -0.7);
  CY(0.18, 0.02, LM('#f5f5f5'), -0.8, 0.87, -1.4, { line: false }); CY(0.055, 0.11, LM('#cfe7ff'), -0.3, 0.92, -1.35); CY(0.055, 0.11, LM('#cfe7ff'), -0.1, 0.92, -1.5);
  // konter + etalase kaca
  BX(1.9, 1.0, 0.6, wd, -3.0, 0.5, -2.2); BX(2.0, 0.07, 0.7, LM('#e9b46a'), -3.0, 1.03, -2.2); BX(0.9, 0.38, 0.45, LM('#bfe6ff'), -3.2, 1.26, -2.25); for (let i = 0; i < 4; i++) CY(0.06, 0.1, LM(['#f5c64c', '#e8643c', '#7fc46a', '#f2a1b8'][i]), -3.45 + i * 0.16, 1.5, -2.25);
  // rak toples di dinding
  BX(1.4, 0.05, 0.25, wd2, -3.0, 1.9, -3.15); BX(1.4, 0.05, 0.25, wd2, -3.0, 2.5, -3.15); for (let i = 0; i < 5; i++) { CY(0.1, 0.22, LM(['#f5c64c', '#e8643c', '#7fc46a', '#f2a1b8', '#f5c64c'][i]), -3.5 + i * 0.25, 2.04, -3.15); CY(0.1, 0.22, LM(['#e8643c', '#f5c64c', '#f2a1b8', '#7fc46a', '#e8643c'][i]), -3.5 + i * 0.25, 2.64, -3.15); }
  // papan nama
  const sign = BX(1.5, 0.55, 0.06, LM('#2f4a3a'), -3.0, 3.05, -3.26); const st = tx((g, w, h) => { g.fillStyle = 'rgba(0,0,0,0)'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff6d8'; g.textAlign = 'center'; g.font = '84px AntonF, Impact, sans-serif'; g.fillText('WARUNG NASI', w / 2, 100); g.font = '42px AntonF, Impact, sans-serif'; g.fillText('NASI • TEH • GORENGAN', w / 2, 154); }, 512, 180); const sp = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.49), new THREE.MeshBasicMaterial({ map: st, transparent: true })); sp.position.set(-3.0, 3.05, -3.225); scene.add(sp);
  // kipas dinding + saklar + stop kontak
  const fan = new THREE.Group(); fan.position.set(-0.5, 2.55, -3.22); scene.add(fan); CY(0.06, 0.12, LM('#777'), 0, 0, 0.05, { parent: fan }).rotation.x = PI / 2; for (let i = 0; i < 3; i++) { const gg = new THREE.Group(); gg.rotation.z = i * PI * 2 / 3; fan.add(gg); BX(0.11, 0.3, 0.02, LM('#8fb3c9'), 0, 0.18, 0.08, { parent: gg }); }
  BX(0.1, 0.16, 0.03, LM('#ffffff'), -0.5, 1.45, -3.27); BX(0.04, 0.06, 0.02, LM('#c9c9c9'), -0.5, 1.45, -3.25, { line: false });
  BX(0.13, 0.17, 0.03, LM('#ffffff'), 3.1, 1.2, -3.27); for (const [dx, dy] of [[-0.03, 0.04], [0.03, 0.04], [-0.03, -0.03], [0.03, -0.03]]) BX(0.015, 0.03, 0.01, LM('#222'), 3.1 + dx, 1.2 + dy, -3.25, { line: false });
  // meja kompor + kompor
  BX(2.0, 0.08, 0.7, wd, 2.4, 0.96, -2.55); for (const [dx, dz] of [[-0.9, -0.28], [0.9, -0.28], [-0.9, 0.28], [0.9, 0.28]]) BX(0.07, 0.92, 0.07, wd2, 2.4 + dx, 0.46, -2.55 + dz);
  BX(0.95, 0.16, 0.5, LM('#8f959c'), 2.25, 1.1, -2.55); for (const dx of [-0.22, 0.22]) { CY(0.13, 0.04, LM('#2a2d36'), 2.25 + dx, 1.2, -2.55); CY(0.06, 0.05, LM('#4d5560'), 2.25 + dx, 1.22, -2.55, { line: false }); } BX(0.05, 0.08, 0.04, LM('#d33'), 2.25, 1.1, -2.28);
  // tabung gas + regulator + selang (tabung dibuat dinamis di bawah)
}
const hose = { x: 2.55, y: 0.78, z: -2.2 };
{ const curve = new THREE.CatmullRomCurve3([V(2.25, 1.08, -2.3), V(2.3, 0.85, -2.18), V(2.55, 0.72, -2.15), V(2.8, 0.75, -2.28)]); const tm = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.018, 8), new THREE.MeshLambertMaterial({ color: '#d6483a' })); tm.castShadow = true; scene.add(tm); }
const mkTabung = () => { const g = new THREE.Group(); const m = LM('#6fc15a'); const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.36, 8, 20), m); body.castShadow = false; g.add(body); const ol = new THREE.Mesh(body.geometry, OUTM); ol.scale.set(1.09, 1.05, 1.09); g.add(ol); const col = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.08, 16), LM('#8f959c')); col.position.y = 0.4; g.add(col); const reg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.1, 12), LM('#d33')); reg.position.y = 0.48; g.add(reg); const lb = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.12), new THREE.MeshBasicMaterial({ map: tx((gg, w, h) => { gg.fillStyle = '#fff'; gg.font = '70px AntonF, Impact'; gg.textAlign = 'center'; gg.fillText('LPG', w / 2, 78); }, 128, 100), transparent: true })); lb.position.set(0, 0.03, 0.172); g.add(lb); scene.add(g); return g; };
const tabung = mkTabung(), tabung2 = mkTabung();
{ const [r, h] = cnv(256, 512); const cg = h.createLinearGradient(0, 0, 0, 512); cg.addColorStop(0, 'rgba(255,240,180,0.5)'); cg.addColorStop(1, 'rgba(255,240,180,0)'); h.fillStyle = cg; h.beginPath(); h.moveTo(60, 0); h.lineTo(196, 0); h.lineTo(256, 512); h.lineTo(0, 512); h.fill();
  const rt = tex(r); for (const [k, x, w, hh, z] of [['door', 0.6, 2.4, 4.0, -2.6], ['win', -1.7, 2.1, 3.4, -2.7]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), new THREE.MeshBasicMaterial({ map: rt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.position.set(x, hh / 2 - 0.1, z); m.renderOrder = Math.round(z * RO); m.userData.shaft = k; scene.add(m); } }
// luar: pohon, semak, pagar, rumah jauh
{ const trunk = LM('#7a4a22'), leaf1 = LM('#4a9a44'), leaf2 = LM('#3a8a3a');
  for (const [x, z, s] of [[-5, -9, 1.2], [4.5, -10, 1.4], [-9, -14, 1.6], [9, -15, 1.3], [-2, -19, 1.8], [14, -22, 1.9]]) { CY(0.2 * s, 2 * s, trunk, x, s, z, { seg: 10, cast: false }); const f = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2 * s, 1), s > 1.4 ? leaf2 : leaf1); f.position.set(x, 2.6 * s, z); scene.add(f); const l = new THREE.Mesh(f.geometry, OUTM); l.scale.setScalar(1.05); f.add(l); }
  for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35 + rnd() * 0.2, 1), leaf2); f.position.set(-3 + i * 1.0 + (rnd() - 0.5), 0.3, -6.5 - rnd() * 1.5); scene.add(f); const l = new THREE.Mesh(f.geometry, OUTM); l.scale.setScalar(1.08); f.add(l); }
  for (let i = -6; i <= 6; i++) BX(0.1, 0.9, 0.1, LM('#8a5628'), i * 1.1 + 0.5, 0.45, -7.5, { cast: false }); BX(14, 0.08, 0.06, LM('#a46a34'), 0.5, 0.75, -7.5, { cast: false }); BX(14, 0.08, 0.06, LM('#a46a34'), 0.5, 0.4, -7.5, { cast: false });
  BX(7, 3.2, 4, LM('#f2eee2'), 12, 1.6, -18); BX(7.6, 0.4, 4.6, LM('#b5483c'), 12, 3.4, -18); BX(7.2, 0.2, 4.4, LM('#d4553f'), 12, 3.8, -18);
  for (let i = 0; i < 40; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 4), LM('#4f9a3c')); c.position.set(-4 + rnd() * 10, 0.15, -3.8 - rnd() * 3); scene.add(c); } }
// bayangan blob karakter
const shT = (() => { const [c, g] = cnv(256, 128); const r = g.createRadialGradient(128, 64, 4, 128, 64, 120); r.addColorStop(0, 'rgba(60,35,10,0.5)'); r.addColorStop(1, 'rgba(60,35,10,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 128); return tex(c); })();
let shadowKey = '';

// ---------- karakter ----------
const SH = (x, extra = {}) => makeChar3({ traceHead: true, scale: 0.8, ...x, ...extra });
const CH = {
  S: SH({ seed: 3, skin: '#d08a4e', stache: true, eyes: 'dot', mouth: 'smile', top: { kind: 'tee', color: '#f4f4f6', sleeve: true }, bottom: { kind: 'long', color: '#2f2a86' }, shoe: '#f6f4ee', shoeTop: '#2a63c8' }),
  B: SH({ seed: 8, skin: '#d9976a', eyes: 'dot', mouth: 'smile', top: { kind: 'vest', color: '#8a6420' }, bottom: { kind: 'pants', color: '#232a4e' }, shoe: '#f6f4ee', shoeTop: '#222' }),
  R: SH({ seed: 5, skin: '#c98558', eyes: 'dot', mouth: 'smile', scale: 0.84, top: { kind: 'tee', color: '#d8282c', sleeve: true }, bottom: { kind: 'pants', color: '#2d4f8a' }, shoe: '#f2f0ea', shoeTop: '#c4262a' }),
  I: SH({ seed: 11, skin: '#d6925f', eyes: 'dot', mouth: 'smile', bun: true, top: { kind: 'kebaya', color: '#b0305a' }, bottom: { kind: 'long', color: '#6a3a1c' }, shoe: '#e8d8b8', shoeTop: '#a0642c' }),
  K: SH({ seed: 14, skin: '#dca06c', eyes: 'dot', mouth: 'smile', scale: 0.5, top: { kind: 'tee', color: '#38a8e0', sleeve: true }, bottom: { kind: 'pants', color: '#704020' }, shoe: '#f6f4ee', shoeTop: '#38a8e0' }),
  P: SH({ seed: 17, skin: '#c5855a', eyes: 'dot', mouth: 'smile', hair: { color: '#2a1c18' }, top: { kind: 'tee', color: '#3a8f5a', sleeve: true }, bottom: { kind: 'pants', color: '#5a4a3a' }, shoe: '#f6f4ee', shoeTop: '#3a8f5a' }),
  Q: SH({ seed: 21, skin: '#d9a070', eyes: 'dot', mouth: 'grin', stache: true, hair: { color: '#2a2a2a' }, top: { kind: 'tee', color: '#e8c040', sleeve: true }, bottom: { kind: 'long', color: '#3a3a52' }, shoe: '#f6f4ee', shoeTop: '#e8c040' }),
  T: SH({ seed: 25, skin: '#c98a5c', eyes: 'dot', mouth: 'grin', stache: true, top: { kind: 'vest', color: '#e0701c' }, bottom: { kind: 'pants', color: '#2a3140' }, shoe: '#333', shoeTop: '#333' }),
};
const KEYS = Object.keys(CH);
for (const k of KEYS) { const c = CH[k]; for (const e of ['dot', 'happy', 'wide']) for (const m of ['smile', 'o', 'grin', 'flat']) { c.setExpr(e, m); } c.setExpr('dot', 'smile'); c.cur = 'dot:smile'; c.root.traverse(o => { if (o.isMesh) o.userData.ro0 = o.renderOrder; }); scene.add(c.root);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.75), new THREE.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false })); sh.rotation.x = -PI / 2; sh.position.y = 0.012; sh.renderOrder = -70000; scene.add(sh); c.shadow = sh; }
const setE = (c, e, m) => { const k = e + ':' + m; if (c.cur !== k) { c.setExpr(e, m); c.cur = k; } };

// ---------- jalur & aksi ----------
const wp = (arr, t) => { if (t <= arr[0][0]) return [arr[0][1], arr[0][2]]; for (let i = 1; i < arr.length; i++) if (t <= arr[i][0]) { const a = arr[i - 1], b = arr[i], k = ease((t - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; } const l = arr[arr.length - 1]; return [l[1], l[2]]; };
const PATH = {
  R: [[0, 3.0, 1.8], [0.6, 3.0, 1.8], [2.3, 0.35, -0.2], [43.6, 0.35, -0.2], [44.5, -1.5, -2.5], [46.0, -1.5, -2.5], [46.8, 0.15, -2.55], [48.4, 0.15, -2.55], [49.4, 1.5, -2.0], [53.2, 1.5, -2.0], [54.8, 0.5, -0.7], [56.2, 0.5, -0.7], [57.4, 3.05, -2.0], [66, 3.05, -2.0], [68, 1.0, -1.0], [76.0, 1.0, -1.0], [77.0, 2.0, -2.0], [80, 2.0, -2.0], [82.5, 0.9, -0.6], [92.2, 0.9, -0.6]],
  B: [[0, 4.2, 1.8], [5.7, 4.2, 1.8], [6.4, 0.55, -0.6], [33.8, 0.55, -0.6], [34.6, 0.1, -2.1], [36.4, 0.1, -2.1], [38.2, 0.3, -0.5], [42.0, 0.3, -0.5], [44.4, 1.0, -0.8], [47.4, 1.3, -2.0], [66.5, 1.3, -2.0], [68, 1.3, -1.0], [83.2, 1.3, -1.0], [84.5, 0.45, -0.2], [92.2, 0.45, -0.2]],
  S: [[0, -0.7, -0.7], [31.7, -0.7, -0.7], [34.0, -0.4, -2.35], [35.6, -0.4, -2.35], [38.2, -0.7, -0.8], [49.0, -0.7, -0.8], [51.0, 1.85, -2.1], [51.9, 1.85, -2.1], [53.0, 0.5, -2.7], [54.3, 0.5, -4.6], [62.0, 0.5, -4.6], [62.9, 0.5, -2.9], [64.4, -0.3, -0.8], [92.2, -0.3, -0.8]],
  I: [[0, -3.0, -2.85], [92.2, -3.0, -2.85]],
  K: [[0, -2.2, -1.9], [58, -2.2, -1.9], [60.2, 2.25, -1.4], [66.5, 2.25, -1.4], [68.8, -2.2, -1.9], [92.2, -2.2, -1.9]],
  P: [[0, -1.45, -0.95], [46.2, -1.45, -0.95], [47.4, 0.6, -2.6], [48.6, 0.5, -4.8], [84.0, 0.5, -4.8], [85.6, 0.6, -2.6], [87, -1.45, -0.95], [92.2, -1.45, -0.95]],
  Q: [[0, -2.05, -1.1], [46.4, -2.05, -1.1], [47.6, 0.4, -2.6], [48.9, 0.4, -4.9], [84.2, 0.4, -4.9], [85.8, 0.5, -2.6], [87.2, -2.05, -1.1], [92.2, -2.05, -1.1]],
  T: [[0, 0.5, -5.2], [85.2, 0.5, -5.2], [86.2, 0.5, -2.9], [88.2, 0.25, -1.1], [92.2, 0.25, -1.1]],
};
const lineAt = t => LINES.find(l => t >= l.t0 && t < l.t1 + 0.05);
const talking = (who, t) => { const L = lineAt(t); return L && L.who === who ? L : null; };
const speakerOf = t => { const L = lineAt(t); return L ? L.who : null; };
// emosi per tokoh: [mata, mulutTutup, mulutBuka]
function emo(k, t) {
  const sp = speakerOf(t), scared = (t > 6.3 && t < 9.4) || (t > 19.1 && t < 22.6), sure = t > 64 && t < 76;
  if (k === 'I' || k === 'K' || k === 'P' || k === 'Q') { if (scared || (t > 31.7 && t < 40.5)) return ['wide', 'o', 'o']; if (t > 40.5 && t < 48) return ['dot', 'flat', 'o']; if (t > 60 && t < 64) return ['happy', 'grin', 'grin']; if (t > 80) return ['happy', 'smile', 'grin']; return ['dot', 'smile', 'grin']; }
  if (k === 'T') return ['happy', 'grin', 'grin'];
  if (k === 'R') { if (t < 2.4) return ['dot', 'flat', 'o']; if (scared) return ['wide', 'o', 'o']; if (t > 61.5 && t < 64.5) return ['happy', 'grin', 'grin']; if (t > 83) return ['happy', 'smile', 'grin']; return ['dot', t < 40 ? 'flat' : 'smile', 'grin']; }
  if (k === 'S') { if (t < 6.1) return ['dot', 'smile', 'grin']; if (scared || (t > 34.4 && t < 38.8)) return ['wide', 'o', 'o']; if (t < 31) return ['dot', 'flat', 'o']; if (t > 64) return ['happy', 'smile', 'grin']; return ['dot', 'flat', 'o']; }
  if (k === 'B') { if (scared) return ['wide', 'o', 'o']; if (t > 83) return ['happy', 'smile', 'grin']; return ['dot', 'flat', 'o']; }
  return ['dot', 'smile', 'grin'];
}
// aksi lengan per tokoh: [t0,t1,nama]
const ACT = {
  R: [[0.6, 2.4, 'sniff'], [15.8, 19, 'lookdown'], [19.1, 22.5, 'shock'], [44.4, 45.9, 'open'], [46.6, 48, 'open'], [54, 55, 'idle'], [59.6, 61.7, 'brush'], [61.8, 64, 'cheer'], [76.8, 80, 'pointR'], [89.7, 92.3, 'thumb']],
  B: [[6.0, 8.9, 'grab'], [10.1, 15.8, 'pointdown'], [19.1, 22.5, 'shock'], [34.4, 36.5, 'grab'], [41.6, 44.3, 'pointL'], [45.4, 50.2, 'valve'], [56.3, 59.6, 'bowl'], [67.4, 70.5, 'pointdown'], [70.5, 76.8, 'talk'], [83.7, 89.7, 'count']],
  S: [[2.3, 6.1, 'korek'], [8.9, 10, 'shrug'], [31.7, 34.0, 'reach'], [34.0, 34.8, 'reachhold'], [39.1, 41.6, 'shrug'], [51.0, 54.2, 'carry'], [64.0, 67.4, 'scratch'], [79.9, 83.7, 'thumb']],
  I: [[6.3, 9.4, 'cheeks'], [19.1, 22.6, 'cheeks'], [76.8, 80, 'nod']],
  K: [[60.5, 64, 'pointR']],
  P: [[0, 20, 'eat']], Q: [[0, 20, 'eat']],
  T: [[86.2, 88.2, 'carry'], [88.2, 92.3, 'wave']],
};
const actOf = (k, t) => { for (const a of ACT[k] || []) if (t >= a[0] && t < a[1]) return [a[2], clamp((t - a[0]) / Math.max(0.01, a[1] - a[0])), a[0]]; return ['idle', 0, 0]; };
function armsFor(name, u, t, flip, k) {
  const talk = [[-0.38 + 0.14 * sw(t, 3.3, 1), 0.65], [0.6 + 0.5 * sw(t, 4.1), 0.95 + 0.4 * sw(t, 5.3)]];
  switch (name) {
    case 'korek': return [[-0.3, 0.6], [0.95, 1.5 + 0.1 * sw(t, 5)]];
    case 'shock': return [[-2.4 + 0.1 * sw(t, 30), 0.3], [2.4 - 0.1 * sw(t, 31), -0.3]];
    case 'grab': return [[-0.3, 0.6], [1.7, 0.1]];
    case 'pointdown': return [[-0.3 + 0.1 * sw(t, 3), 0.6], [0.45, 0.05 + 0.05 * sw(t, 4)]];
    case 'pointL': return [[-1.55, -0.1], [0.28, -0.55]];
    case 'pointR': return [[-0.3, 0.6], [1.55, 0.05]];
    case 'shrug': return [[-1.1, 1.3], [1.1, -1.3]];
    case 'reach': case 'reachhold': return [[-0.3, 0.6], [2.0, 0.2]];
    case 'scratch': return [[-0.3, 0.6], [2.4 + 0.12 * sw(t, 14), 2.2]];
    case 'carry': return [[-0.7, 1.7], [0.7, -1.7]];
    case 'thumb': return [[-0.3, 0.6], [2.2, 0.7]];
    case 'cheeks': return [[-2.0, 2.2], [2.0, -2.2]];
    case 'nod': return [[-0.3, 0.6], [0.5, -0.5]];
    case 'cheer': return [[-2.4 + 0.2 * sw(t, 8), 0.3], [2.4 - 0.2 * sw(t, 8, 1), -0.3]];
    case 'open': return [[-2.0, 0.3 + 0.2 * sw(t, 8)], [2.0, -0.3]];
    case 'brush': return [[-0.3, 0.6], [1.2 + 0.4 * sw(t, 16), 1.0]];
    case 'bowl': return [[-0.7, 1.7], [0.7, -1.7]];
    case 'valve': return [[-0.3, 0.6], [1.2, 1.2 + 0.4 * sw(t, 9)]];
    case 'count': return [[-0.5 - 0.5 * Math.abs(sw(t, 2.7)), 0.9], [0.6 + 0.9 * Math.abs(sw(t, 2.7, 1)), 1.0]];
    case 'sniff': return [[-0.3, 0.6], [1.0, 2.0]];
    case 'lookdown': return [[-0.3, 0.6], [0.3, -0.5]];
    case 'eat': return [[-0.3, 0.6], [0.6 + 0.9 * Math.abs(sw(t, 3.2 + k.charCodeAt(0) % 3)), 1.5]];
    case 'wave': return [[-0.3, 0.6], [2.2 + 0.3 * sw(t, 9), 0.7]];
    case 'talk': return talk;
    default: return null;
  }
}
const prevPos = {};
const HEAD_Y = 1.42;
function animChar(k, t) {
  const c = CH[k], S = c.o.scale || 0.8; const [x, z] = wp(PATH[k], t), [x2, z2] = wp(PATH[k], t + 0.06), sp = Math.hypot(x2 - x, z2 - z) / 0.06;
  const walking = sp > 0.15, ph = t * (sp > 2.2 ? 12 : 8.5), leg = walking ? Math.sin(ph) * (sp > 2.2 ? 0.7 : 0.45) : 0;
  const [an, u] = actOf(k, t), L = talking(k, t);
  let arms = armsFor(an, u, t, 0, k); if (!arms) arms = L ? armsFor('talk', u, t, 0, k) : [[-0.28 + 0.03 * sw(t, 1.7), 0.55], [0.28 + 0.03 * sw(t, 1.7, 1), -0.55]];
  if (walking && !L && an === 'idle') arms = [[-0.4 * Math.sin(ph) - 0.1, 0.4], [0.4 * Math.sin(ph) + 0.1, -0.4]];
  let lean = 0.02 * sw(t, 1.7, k.charCodeAt(0)), tilt = 0, hip = 0.012 * sw(t, 2.4, k.charCodeAt(0));
  if (L) { const e = 0.5 + 0.5 * sw(t, 4.0, k.charCodeAt(0)); lean += 0.05 * sw(t, 3.0); tilt = 0.08 * sw(t, 3.3, 1); hip += 0.02 * Math.abs(sw(t, 4.4)); }
  if (walking) { hip += Math.abs(Math.sin(ph)) * 0.07; lean += 0.06 * Math.min(1, sp / 2); tilt += 0.04 * Math.sin(ph); }
  if (an === 'shock') { lean = -0.1 * Math.exp(-(t - ACT[k].find(a => a[2] === 'shock' && t >= a[0] && t < a[1])[0]) * 2) + 0.03 * sw(t, 33); tilt = 0.05 * sw(t, 29); hip += Math.abs(sw(t, 12)) * 0.05; }
  if (an === 'cheer') { hip += Math.abs(sw(t, 9)) * 0.14; }
  if (an === 'lookdown' || an === 'sniff') tilt = 0.14 * Math.sin(u * PI) + 0.06; if (an === 'sniff') lean += 0.1 * Math.sin(u * PI);
  if (an === 'grab') { lean += 0.1; hip += 0.02; }
  if (an === 'nod') tilt = 0.12 * Math.abs(sw(t, 6));
  c.pose({ armA: arms[0], armB: arms[1], legA: [leg, 0], legB: [-leg, 0], hipY: hip, lean, tilt });
  // ekspresi + gerak mulut
  const [e, cl, op] = emo(k, t), L2 = L, open = L2 ? ((t - L2.t0) * 5.3 + k.charCodeAt(0)) % 1 < 0.55 : false; setE(c, e, open ? op : cl);
  const sqz = an === 'shock' ? 1 + 0.03 * sw(t, 33) : 1; c.rig.scale.set(S * sqz, S / sqz, S);
  c.root.position.set(x, 0, z); c.shadow.position.set(x, 0.012, z); c.shadow.scale.set(S / 0.8, S / 0.8, 1);
  return { x, z, sp, an, u };
}
const head = (k, dy = 0) => { const p = CH[k].root.position, S = CH[k].o.scale || 0.8; return V(p.x, p.y + CH[k].rig.position.y + S * 1.78 + dy, p.z); };
const chest = k => head(k, -0.55);

// props dinamis
const bubbleT = (() => { const [c, g] = cnv(128, 128); const r = g.createRadialGradient(54, 50, 6, 64, 64, 60); r.addColorStop(0, 'rgba(255,255,255,0.95)'); r.addColorStop(0.7, 'rgba(190,225,255,0.55)'); r.addColorStop(1, 'rgba(120,180,240,0.9)'); g.fillStyle = r; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = 'rgba(70,110,170,0.9)'; g.stroke(); return tex(c); })();
const bubbles = []; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bubbleT, transparent: true, depthWrite: false })); m.renderOrder = Math.round(-2.3 * RO) + 900; m.userData = { ph: rnd(), ox: (rnd() - 0.5) * 0.1, sz: 0.02 + rnd() * 0.035 }; scene.add(m); bubbles.push(m); }
const bowlT = (() => { const [c, g] = cnv(160, 110); box(g, 10, 30, 140, 70, 30, '#f2f2f2', 7); g.fillStyle = '#cfe7ff'; g.beginPath(); g.ellipse(80, 36, 62, 12, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); return tex(c); })();
const bowl = new THREE.Group(); { const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.1, 0.1, 20), LM('#f2f2f2')); const b2 = new THREE.Mesh(new THREE.CircleGeometry(0.135, 20), new THREE.MeshBasicMaterial({ color: '#bfe0ff' })); b2.rotation.x = -PI / 2; b2.position.y = 0.045; bowl.add(b1, b2); const ol = new THREE.Mesh(b1.geometry, OUTM); ol.scale.set(1.1, 1.1, 1.1); bowl.add(ol); } scene.add(bowl);
const flameT = (() => { const [c, g] = cnv(96, 128); g.fillStyle = '#ffb21e'; g.beginPath(); g.moveTo(48, 6); g.quadraticCurveTo(100, 70, 48, 122); g.quadraticCurveTo(-4, 70, 48, 6); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#fff3a0'; g.beginPath(); g.ellipse(48, 86, 15, 26, 0, 0, 7); g.fill(); return tex(c); })();
const korek = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.14), new THREE.MeshBasicMaterial({ map: flameT, transparent: true, depthWrite: false })); scene.add(korek);
const place = (m, pos, ro) => { m.position.copy(pos); m.renderOrder = Math.round(pos.z * RO) + ro; };

function door(t) { DOORG.rotation.y = -1.45 * ease((t - 46.4) / 1.2); const sh = ease((t - 44.7) / 1.1); SHUT.position.y = 1.51 + 1.2 * sh; const key = DOORG.rotation.y.toFixed(2) + SHUT.position.y.toFixed(2); if (key !== shadowKey) { renderer.shadowMap.needsUpdate = true; shadowKey = key; } }
function worldAt(t) {
  const info = {}; for (const k of KEYS) info[k] = animChar(k, t);
  const cam = camera.position;
  for (const k of KEYS) { const c = CH[k], r = c.root; r.rotation.y = Math.atan2(cam.x - r.position.x, cam.z - r.position.z) * 0.85; const base = Math.round(r.position.z * RO) + 500; r.traverse(o => { if (o.isMesh) o.renderOrder = base + (o.userData.ro0 || 0) % 1000; }); }
  door(t);
  // tabung: di kompor -> dibawa S -> hilang (di luar) ; tabung baru dibawa T
  const sP = CH.S.root.position, tP = CH.T.root.position;
  tabung.visible = t < 54.3; tabung2.visible = t > 85.6;
  if (t < 51.6) tabung.position.set(2.85, 0.37, -2.3); else if (t < 54.3) tabung.position.set(sP.x + 0.3, 0.58, sP.z + 0.35);
  if (t > 85.6) tabung2.position.set(tP.x + 0.3, 0.58, tP.z + 0.35);
  // selang tersambung: setelah 51.6 tabung hilang, tapi selang tetap (gelembung muncul di sambungan)
  const bT = clamp((t - 61.7) / 1.3), bW = t > 67 ? clamp(1 - (t - 67) / 2.0) : 1;
  bubbles.forEach((m, i) => { const v = bT * bW * (0.4 + 0.6 * ((i * 0.37 + m.userData.ph) % 1)); m.visible = v > 0.02; const age = (t * 0.8 + m.userData.ph * 3) % 1; const s = m.userData.sz * (0.6 + 1.2 * age) * (0.5 + v); m.scale.set(s * 1.4, s * 1.4, 1); place(m, V(hose.x + m.userData.ox + age * 0.04 * Math.sin(i), hose.y + age * 0.18 - 0.02 + 0.03 * Math.sin(i * 2), hose.z + 0.06), 900); });
  // mangkok sabun dibawa B
  const bP = CH.B.root.position; bowl.visible = t > 56.3 && t < 62.5; bowl.position.set(bP.x + 0.2, 0.88, bP.z + 0.4);
  // korek S + api
  const showFlame = t > 8.7 && t < 9.4 && false; korek.visible = (t > 3.3 && t < 6.5) || (t > 8.8 && t < 10.1); place(korek, V(sP.x + 0.38, 0.95 + 0.05 * Math.sin(t * 11), sP.z + 0.1), 3000);
  scene.children.forEach(o => { if (o.userData.shaft) { const open = o.userData.shaft === 'door' ? ease((t - 46.6) / 1.2) : ease((t - 45.0) / 1.0); o.material.opacity = 0.35 + 0.65 * open; } });
  return info;
}

// ---------- kamera ----------
const shk = (t, a) => V(Math.sin(t * 61) * a, Math.sin(t * 73 + 1) * a, 0);
const mid = (...ks) => { const v = V(); ks.forEach(k => v.add(head(k, -0.3))); return v.multiplyScalar(1 / ks.length); };
const orbit = (c, ang, R, y) => V(c.x + Math.sin(ang) * R, y, c.z + Math.cos(ang) * R);
const SHOTS = [
  [0, 2.4, u => [V(lerp(2.4, 0.3, ease(u)), lerp(3.0, 1.5, ease(u)), lerp(7.6, 5.6, ease(u))), V(-0.1, lerp(1.0, 1.15, u), -0.8), lerp(54, 46, ease(u)), 0.07 * (1 - u)]],
  [2.4, 6.3, (u, t) => [V(lerp(0.4, 0.0, u), 1.5, lerp(4.8, 3.9, u)).add(shk(t, 0.003)), mid('S', 'R'), 40, 0]],
  [6.3, 8.8, (u, t) => [V(lerp(1.2, 0.7, ease(u)), 1.4, lerp(3.8, 2.9, ease(u))).add(shk(t, 0.04 * Math.exp(-(t - 6.3) * 3))), mid('S', 'B'), lerp(40, 30, ease(u * 2)), 0.05 * Math.exp(-(t - 6.3) * 3) * sw(t, 25)]],
  [8.8, 10.1, (u, t) => [V(-0.15, 1.55, 2.5), head('S', -0.1), 30, 0]],
  [10.1, 15.85, (u, t) => [orbit(head('B'), lerp(0.55, -0.45, u), 3.4, lerp(1.4, 0.95, u)), lerp3(head('B', -0.3), V(CH.B.root.position.x + 0.1, 0.7, CH.B.root.position.z), ease((u - 0.55) * 3)), 38, 0.02 * Math.sin(u * PI)]],
  [15.85, 19.1, (u, t) => [V(CH.R.root.position.x + lerp(0.8, 0.4, u), 1.7, CH.R.root.position.z + lerp(3.2, 2.6, u)), head('R', -0.1), lerp(36, 30, u), 0]],
  [19.1, 22.4, (u, t) => [V(0.4, 1.55, lerp(3.6, 4.4, ease(u))).add(shk(t, 0.03 * Math.exp(-(t - 19.1) * 1.8))), mid('B', 'R', 'S'), lerp(30, 46, ease(u)), 0.04 * Math.exp(-(t - 19.1) * 1.5) * sw(t, 26)]],
  [22.4, 24.45, (u, t) => [V(0.8, 1.45, 3.3), mid('B', 'R'), 40, 0]],
  [24.45, 31.65, u => [orbit(mid('B', 'R'), lerp(-0.7, 0.55, u), lerp(4.4, 3.8, u), lerp(1.6, 1.35, u)), mid('B', 'R'), 40, 0.02 * Math.sin(u * PI * 2)]],
  [31.65, 34.6, (u, t) => [V(CH.S.root.position.x + 1.0, 1.25, CH.S.root.position.z + 3.2), head('S', -0.15), 40, 0]],
  [34.6, 39.1, (u, t) => [V(lerp(1.8, 1.0, u), 1.4, 1.2).add(shk(t, 0.025 * Math.exp(-(t - 34.6) * 1.5))), V(-0.2, 1.2, -2.5), lerp(42, 38, u), 0.04 * Math.exp(-(t - 34.6) * 2) * sw(t, 18)]],
  [39.1, 41.6, u => [V(-0.2, 1.5, 3.2), head('S', -0.1), 34, 0]],
  [41.6, 44.5, u => [V(lerp(0.2, 0.5, u), 1.5, lerp(3.6, 2.8, u)), lerp3(mid('B', 'S'), V(0.5, 1.4, -2.8), ease(u)), 42, 0]],
  [44.5, 46.8, (u, t) => [V(lerp(-0.2, 0.5, ease(u)), 1.3, lerp(1.8, 1.0, u)), V(lerp(-1.4, 0.5, ease(u)), 1.3, -3.2), lerp(52, 58, u), 0]],
  [46.8, 51.6, u => [V(lerp(1.6, 1.4, u), 1.35, lerp(0.8, 0.4, u)), lerp3(head('B', -0.4), V(2.1, 1.0, -2.3), 0.6), 44, 0]],
  [51.6, 54.3, u => [V(CH.S.root.position.x + 0.9, 1.15, CH.S.root.position.z + 3.0), chest('S'), 42, 0]],
  [54.3, 56.35, u => [V(0.5, 1.5, 3.0), mid('R', 'B'), 40, 0]],
  [56.35, 61.75, u => [V(lerp(2.2, 2.3, u), lerp(1.5, 1.35, u), lerp(1.6, 0.4, u)), V(2.4, lerp(1.0, 0.85, u), -2.25), lerp(46, 32, ease(u)), 0]],
  [61.75, 64.1, (u, t) => [V(2.55, 1.1, -0.9), V(2.55, 0.8, -2.2), lerp(28, 22, u), 0.02 * sw(t, 3)]],
  [64.1, 67.45, u => [V(-0.2, 1.5, 3.2), head('S', -0.1), 34, 0]],
  [67.45, 76.85, u => [orbit(V(1.0, 1.2, -1.2), lerp(-0.45, 0.5, u), 4.3, lerp(1.4, 1.7, u)), V(1.0, 1.15, -1.4), 44, 0]],
  [76.85, 79.95, u => [V(lerp(1.5, 2.2, u), 1.6, 0.8), V(2.7, 1.3, -2.9), 40, 0]],
  [79.95, 83.75, u => [V(0.0, 1.45, 3.9), mid('S', 'B', 'R'), 40, 0.02 * sw(u * 6, 1)]],
  [83.75, 89.75, u => [V(lerp(0.3, 0.2, u), lerp(1.5, 2.4, ease(u)), lerp(4.2, 8.0, ease(u))), V(0.3, 1.1, -1.2), lerp(40, 48, u), 0]],
  [89.75, 99, u => [V(0.3, 1.5, 6.6), V(0.3, 1.1, -1.0), 44, 0]],
];
function lerp3(a, b, k) { return a.clone().lerp(b, clamp(k)); }
function cameraFor(t) { poseAll(t); const S = SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1]; const u = clamp((t - S[0]) / (S[1] - S[0])), [p, tg, fov, roll] = S[2](u, t); camera.position.copy(p); camera.up.set(0, 1, 0); camera.lookAt(tg); if (roll) camera.rotateZ(roll); camera.fov = fov; camera.updateProjectionMatrix(); }
let lastT = -1; function poseAll(t) { if (t !== lastT) { worldAt(t); lastT = t; } }

// ---------- overlay 2D (hanya caption + grade) ----------
const out2 = document.createElement('canvas'); out2.width = WW; out2.height = HH; const og = out2.getContext('2d');
const acc = document.createElement('canvas'); acc.width = WW; acc.height = HH; const ag = acc.getContext('2d');
const noise = (() => { const [c, g] = cnv(256, 256); const d = g.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c; })();
const SUB = px => `900 ${px}px InterB, "DejaVu Sans", Arial, sans-serif`;
const HL = /^(berat|percikan|meledak|jangan|gelembung|buka|jendela|sabun|listrik|api|bocor|bocornya|gas|elpiji|kipas|regulator|katup|selang|stop|kontak|keluar)/i;
const RED = /^(percikan|meledak|api|bocor|bocornya|listrik)/i; const CHUNKS = []; for (const L of LINES) { const ws = L.words; let cur = []; ws.forEach((w, i) => { cur.push([w[0], w[1], RED.test(w[0].replace(/[^\p{L}]/gu, '')) ? 2 : HL.test(w[0].replace(/[^\p{L}]/gu, '')) ? 1 : 0]); const last = i === ws.length - 1, punct = /[.!?,]$/.test(w[0]); if (last || (cur.length >= 4) || (punct && cur.length >= 2)) { CHUNKS.push({ t0: cur[0][1], words: cur, who: L.who, end: L.t1 }); cur = []; } }); }
CHUNKS.forEach((c, i) => { const nx = CHUNKS[i + 1]; c.t1 = nx && nx.t0 - c.end < 0.6 && nx.who === c.who ? nx.t0 : c.end + 0.08; });
function drawSubs(t) {
  const S = CHUNKS.find(c => t >= c.t0 && t < c.t1); if (!S) return; const k = WW / 1080, px = 92 * k, fade = clamp((S.t1 - t) / 0.08);
  og.save(); og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round';
  const ws = S.words.map(([w, , hl]) => { og.font = SUB(hl ? px * 1.12 : px); return { w, hl, width: og.measureText(w.replace(/[.,]$/, '')).width }; }), gap = px * 0.3;
  const tot = ws.reduce((a, b) => a + b.width, 0) + gap * (ws.length - 1); const half = Math.ceil(ws.length / 2); const rows = tot > WW * 0.9 ? [S.words.slice(0, half), S.words.slice(half)] : [S.words];
  let idx = 0; rows.forEach((row, li) => { const rw = row.map((_, i) => ws[idx + i]); let x = (WW - (rw.reduce((a, b) => a + b.width, 0) + gap * (rw.length - 1))) / 2; const y = HH * 0.68 + li * px * 1.25;
    row.forEach(([w, tw, hl], i) => { const o = rw[i]; if (t >= tw - 0.02) { const a = ease((t - tw) / 0.08), s = 0.7 + 0.3 * back((t - tw) / 0.14); og.save(); og.translate(x + o.width / 2, y); og.scale(s, s); og.globalAlpha = a * fade; og.font = SUB(hl ? px * 1.12 : px); og.lineWidth = 15 * k; og.strokeStyle = '#2a1608'; og.strokeText(w.replace(/[.,]$/, ''), 0, 0); og.fillStyle = hl === 2 ? '#ff4136' : hl ? '#ffe21f' : '#ffffff'; og.fillText(w.replace(/[.,]$/, ''), 0, 0); og.restore(); } x += o.width + gap; }); idx += row.length; });
  og.restore();
}
const tsC = document.createElement('canvas'); tsC.width = WW; tsC.height = HH; const tg = tsC.getContext('2d');
function tiltShift() { tg.save(); tg.clearRect(0, 0, WW, HH); tg.filter = `blur(${Math.max(2, Math.round(WW / 110))}px)`; tg.drawImage(out2, 0, 0); tg.restore(); tg.globalCompositeOperation = 'destination-out'; const m = tg.createLinearGradient(0, 0, 0, HH); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(0.22, 'rgba(0,0,0,1)'); m.addColorStop(0.78, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)'); tg.fillStyle = m; tg.fillRect(0, 0, WW, HH); tg.globalCompositeOperation = 'source-over'; og.drawImage(tsC, 0, 0); }
function grade(t) {
  og.save(); og.globalCompositeOperation = 'screen'; og.globalAlpha = 0.2 + 0.25 * (t > 44.6 && t < 48 ? Math.sin((t - 44.6) / 3.4 * PI) : 0); og.filter = `blur(${Math.round(WW / 55)}px)`; og.drawImage(acc, 0, 0); og.restore();
  og.save(); og.globalCompositeOperation = 'soft-light'; og.fillStyle = 'rgba(255,196,110,0.28)'; og.fillRect(0, 0, WW, HH); og.restore();
  const vg = og.createRadialGradient(WW / 2, HH / 2, Math.min(WW, HH) * 0.45, WW / 2, HH / 2, HH * 0.82); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(60,30,6,0.34)'); og.fillStyle = vg; og.fillRect(0, 0, WW, HH);
  og.save(); og.globalAlpha = 0.05; og.globalCompositeOperation = 'overlay'; og.fillStyle = og.createPattern(noise, 'repeat'); og.translate(Math.floor(t * 210) % 64, Math.floor(t * 390) % 64); og.fillRect(-64, -64, WW + 128, HH + 128); og.restore();
  const f = Math.max(1 - ease(t / 0.4), ease((t - (DUR - 0.5)) / 0.45)); if (f > 0) { og.fillStyle = `rgba(30,16,4,${f})`; og.fillRect(0, 0, WW, HH); }
}
const fwd = t => { cameraFor(t); const d = V(); camera.getWorldDirection(d); return { d, p: camera.position.clone(), f: camera.fov }; };
function frame(t) {
  const a = fwd(t - 0.012), b = fwd(t + 0.012), ang = Math.acos(clamp(a.d.dot(b.d), -1, 1)) * 180 / PI * (1 / 0.024) / 30, mv = a.p.distanceTo(b.p) / 0.024 / 30, df = Math.abs(a.f - b.f) / 0.024 / 30;
  const K = Math.max(1, Math.min(10, Math.round(2 + ang * 1.5 + mv * 6 + df * 0.7))), shutter = 0.6 / 30;
  ag.clearRect(0, 0, WW, HH);
  for (let j = 0; j < K; j++) { const tj = K === 1 ? t : t + (j / (K - 1) - 0.5) * shutter; lastT = -1; cameraFor(tj); renderer.render(scene, camera); ag.globalAlpha = 1 / (j + 1); ag.drawImage(canvas, 0, 0); }
  ag.globalAlpha = 1; og.clearRect(0, 0, WW, HH); og.drawImage(acc, 0, 0); tiltShift(); grade(t); drawSubs(t);
  return out2.toDataURL('image/jpeg', 0.92);
}
window.DUR = Math.min(DUR, +(Q.get('dur') || 1e9)); window.frame = frame; window.ready = true;
