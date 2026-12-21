// "Kucing di Bangku" (15 dtk): dua karakter 2D hasil trace referensi di dunia malam berlapis (parallax), goyang, ekspresi, kamera atraktif + motion blur.
// malam.html?w=720&h=1280 -> window.frame(t) JPEG dataURL (seek-safe).
import * as THREE from 'three';
import { makeChar3, INK } from './flat3.js';

const Q = new URLSearchParams(location.search), WW = +(Q.get('w') || 540), HH = +(Q.get('h') || 960);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const back = x => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI;
for (const [fam, url, w] of [['InterB', './node_modules/@fontsource/inter/files/inter-latin-900-normal.woff2', '900']]) { try { const f = new FontFace(fam, `url(${url})`, { weight: w }); await f.load(); document.fonts.add(f); } catch (e) {} }
const TL = await (await fetch('./film/malam-timeline.json')).json(); const C = TL.cues, DUR = TL.duration;

// ---------- renderer ----------
const canvas = document.createElement('canvas'); canvas.width = WW; canvas.height = HH; document.body.appendChild(canvas);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); renderer.setSize(WW, HH, false); renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#1b2245');
const camera = new THREE.PerspectiveCamera(50, WW / HH, 0.05, 100);
const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c, rep) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const layer = (t, w, h, x, y, z, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, ...o })); m.position.set(x, y, z); m.renderOrder = Math.round(z * 100); scene.add(m); return m; };
const blur = (src, px) => { const [c, g] = cnv(src.width, src.height); g.filter = `blur(${px}px)`; g.drawImage(src, 0, 0); return c; };

// ---------- dunia malam (lapisan) ----------
{ // langit
  const [c, g] = cnv(512, 512); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#141a3a'); gr.addColorStop(0.7, '#323b66'); gr.addColorStop(1, '#4a527c'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,250,220,${0.3 + rnd() * 0.5})`; g.beginPath(); g.arc(rnd() * 512, rnd() * 260, 0.6 + rnd() * 1.2, 0, 7); g.fill(); }
  layer(tex(c), 70, 40, 0, 12, -16, { fog: false }); }
{ // ground
  const [c, g] = cnv(1024, 1024); g.fillStyle = '#4d4856'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(160,150,190,0.10)' : 'rgba(10,8,30,0.16)'; g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 1024, 3 + rnd() * 14, 2 + rnd() * 6, rnd() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(15,12,34,0.5)'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { let x = rnd() * 1024, y = rnd() * 1024; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (rnd() - 0.5) * 110; y += (rnd() - 0.2) * 70; g.lineTo(x, y); } g.stroke(); }
  const gm = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ map: tex(c, [8, 8]) })); gm.rotation.x = -PI / 2; gm.position.set(0, 0, -6); gm.renderOrder = -50; scene.add(gm); }
{ // rumah jauh (sudah diblur = depth of field)
  const [c, g] = cnv(1536, 512); g.fillStyle = '#7d84a8'; g.fillRect(0, 150, 1536, 362); g.fillStyle = '#5a2c3a'; g.beginPath(); g.moveTo(0, 150); g.lineTo(1536, 60); g.lineTo(1536, 170); g.lineTo(0, 235); g.fill();
  g.fillStyle = '#f5d27c'; g.fillRect(1200, 250, 170, 130); g.fillRect(150, 260, 150, 120); g.fillStyle = '#343c62'; g.fillRect(640, 250, 190, 262); g.fillStyle = '#5d6490'; for (let x = 0; x < 1536; x += 96) g.fillRect(x, 400, 5, 112);
  layer(tex(blur(c, 5)), 22, 7.3, 1.5, 3.4, -7); }
{ // pagar
  const [c, g] = cnv(1536, 256); g.fillStyle = '#20243f'; for (const x of [30, 400, 790, 1180, 1500]) g.fillRect(x, 20, 34, 236); g.fillRect(0, 110, 1536, 12); g.fillRect(0, 175, 1536, 12);
  g.fillStyle = '#2a6a5e'; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(rnd() * 1536, 230 + rnd() * 30, 20 + rnd() * 30, 40 + rnd() * 30, rnd() * 0.6 - 0.3, 0, 7); g.fill(); }
  layer(tex(blur(c, 2.5)), 18, 3, 0.5, 1.4, -2.8); }
{ // bangku (dilukis, outline tebal)
  const [c, g] = cnv(1024, 256); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 7;
  g.fillStyle = '#7d7a68'; for (let i = 0; i < 3; i++) { g.beginPath(); g.roundRect(20, 70 + i * 44, 984, 36, 10); g.fill(); g.stroke(); }
  g.fillStyle = '#4e4b41'; for (const x of [90, 860]) { g.beginPath(); g.roundRect(x, 190, 46, 66, 8); g.fill(); g.stroke(); }
  g.fillStyle = 'rgba(200,210,255,0.12)'; g.fillRect(40, 76, 940, 8);
  layer(tex(c), 4.6, 1.15, 0, 0.55, -0.95); }
{ // tiang lampu + glow hangat
  const [c, g] = cnv(128, 1024); g.fillStyle = '#1a1c33'; g.fillRect(56, 120, 16, 904); g.beginPath(); g.roundRect(30, 96, 68, 34, 12); g.fill(); layer(tex(c), 0.6, 4.8, -3.4, 2.4, -2.2);
  const [r, h] = cnv(512, 512); const rg = h.createRadialGradient(256, 256, 4, 256, 256, 256); rg.addColorStop(0, 'rgba(255,232,150,0.95)'); rg.addColorStop(0.25, 'rgba(255,200,110,0.35)'); rg.addColorStop(1, 'rgba(255,190,90,0)'); h.fillStyle = rg; h.fillRect(0, 0, 512, 512);
  const gl = layer(tex(r), 5.2, 5.2, -3.4, 4.7, -2.1, { blending: THREE.AdditiveBlending }); gl.userData.lamp = true;
  const [q, p] = cnv(256, 512); const cg = p.createLinearGradient(0, 0, 0, 512); cg.addColorStop(0, 'rgba(255,215,130,0.26)'); cg.addColorStop(1, 'rgba(255,215,130,0)'); p.fillStyle = cg; p.beginPath(); p.moveTo(110, 0); p.lineTo(146, 0); p.lineTo(256, 512); p.lineTo(0, 512); p.fill(); layer(tex(q), 4.2, 5, -2.3, 2.3, -2.0, { blending: THREE.AdditiveBlending }); }
{ // daun besar di depan (blur kuat = foreground bokeh)
  const [c, g] = cnv(512, 512); g.fillStyle = '#143f3a'; g.beginPath(); g.ellipse(256, 256, 60, 230, 0.35, 0, 7); g.fill(); g.fillStyle = '#1d5a4e'; g.beginPath(); g.ellipse(300, 230, 40, 200, 0.55, 0, 7); g.fill();
  const t = tex(blur(c, 16)); layer(t, 3.4, 3.4, 2.4, 5.6, 1.8); layer(t, 3, 3, -2.9, 5.9, 1.4); }

// ---------- karakter ----------
const mkA = () => makeChar3({ traceHead: true, seed: 3, scale: 0.8, skin: '#d08a4e', stache: true, eyes: 'happy', mouth: 'o', top: { kind: 'tee', color: '#f4f4f6', sleeve: true }, bottom: { kind: 'long', color: '#2f2a86' }, shoe: '#f6f4ee', shoeTop: '#2a63c8' });
const mkB = () => makeChar3({ traceHead: true, seed: 8, scale: 0.8, skin: '#d9976a', eyes: 'dot', mouth: 'smile', top: { kind: 'vest', color: '#8a6420' }, bottom: { kind: 'pants', color: '#232a4e' }, shoe: '#f6f4ee', shoeTop: '#222' });
const A = mkA(), B = mkB(); A.root.position.set(-0.9, 0, 0); B.root.position.set(0.95, 0, 0); scene.add(A.root, B.root);
const EXPR = { A: ['happy:o', 'happy:smile', 'dot:flat', 'wide:o', 'wide:grin', 'dot:o', 'dot:smile', 'happy:grin'], B: ['dot:smile', 'dot:grin', 'wide:o', 'wide:grin', 'dot:flat', 'happy:grin', 'happy:smile', 'dot:o'] };
const cur = new Map(); const setE = (c, e) => { const k = e; if (cur.get(c) !== k) { const [a, b] = e.split(':'); c.setExpr(a, b); cur.set(c, k); } };
for (const [c, l] of [[A, EXPR.A], [B, EXPR.B]]) for (const e of l) setE(c, e);
// bayangan lembut di tanah
const shT = (() => { const [c, g] = cnv(256, 128); const r = g.createRadialGradient(128, 64, 4, 128, 64, 120); r.addColorStop(0, 'rgba(8,8,30,0.6)'); r.addColorStop(1, 'rgba(8,8,30,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 128); return tex(c); })();
const mkSh = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.85), new THREE.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false })); m.rotation.x = -PI / 2; m.position.y = 0.01; m.renderOrder = -40; scene.add(m); return m; };
const shA = mkSh(), shB = mkSh(), shC = mkSh();
// kucing
const catT = (() => { const [c, g] = cnv(512, 512); g.lineJoin = g.lineCap = 'round'; const body = '#3c3a54';
  g.strokeStyle = body; g.lineWidth = 34; g.beginPath(); g.moveTo(330, 440); g.bezierCurveTo(470, 450, 480, 330, 410, 300); g.stroke(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
  g.fillStyle = body; g.beginPath(); g.ellipse(250, 370, 105, 120, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 9; g.stroke();
  g.beginPath(); g.arc(250, 195, 92, 0, 7); g.fill(); g.stroke(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(250 + s * 78, 150); g.lineTo(250 + s * 92, 70); g.lineTo(250 + s * 30, 112); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#c47a8c'; g.beginPath(); g.moveTo(250 + s * 70, 135); g.lineTo(250 + s * 82, 92); g.lineTo(250 + s * 44, 118); g.fill(); g.fillStyle = body; }
  for (const s of [-1, 1]) { g.fillStyle = '#ffe14a'; g.beginPath(); g.ellipse(250 + s * 36, 195, 20, 26, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); g.fillStyle = INK; g.beginPath(); g.ellipse(250 + s * 36, 195, 6, 20, 0, 0, 7); g.fill(); }
  g.fillStyle = '#c47a8c'; g.beginPath(); g.moveTo(240, 232); g.lineTo(260, 232); g.lineTo(250, 244); g.fill(); g.strokeStyle = 'rgba(230,230,255,0.7)'; g.lineWidth = 3; for (const s of [-1, 1]) for (const dy of [-6, 8]) { g.beginPath(); g.moveTo(250 + s * 40, 240 + dy); g.lineTo(250 + s * 100, 232 + dy * 2); g.stroke(); }
  g.fillStyle = '#4a4864'; for (const x of [190, 310]) { g.beginPath(); g.ellipse(x, 470, 36, 24, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 8; g.stroke(); } return tex(c); })();
const cat = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: catT, transparent: true, depthWrite: false })); cat.renderOrder = 7000; scene.add(cat);

// ---------- pose bantu ----------
const rest = { armA: [-0.28, 0.55], armB: [0.28, -0.55], legA: [-0.04, 0], legB: [0.04, 0] };
const sw = (t, f, ph = 0) => Math.sin(t * f + ph);
const headTop = (c) => { const S = c.rig.scale.y, p = c.root.position; return V(p.x + Math.sin(c.head.rotation.z + c.torso.rotation.z) * -0.25 * S, p.y + c.rig.position.y + S * 2.17, p.z); };
const jump = (t, t0, t1, h) => { const u = (t - t0) / (t1 - t0); return u > 0 && u < 1 ? Math.sin(u * PI) * h : 0; };
function poseA(t) { // Pak sarung
  let e = 'happy:o', p = { ...rest }, lean = 0, tilt = 0, hip = 0, sx = 1, sy = 1;
  const breath = 0.012 * sw(t, 2.4);
  if (t < 2.7) { const talk = Math.floor(t * 3.4) % 2; e = talk ? 'happy:o' : 'happy:smile'; lean = 0.05 * sw(t, 3.1); tilt = 0.07 * sw(t, 3.1, -0.6); p.armB = [0.55 + 0.35 * sw(t, 4.2), 0.9 + 0.3 * sw(t, 4.2, 1)]; p.armA = [-0.3 + 0.06 * sw(t, 3.1, 0.8), 0.6]; hip = Math.abs(sw(t, 3.1)) * 0.02; }
  else if (t < C.leap) { e = t < 3.1 ? 'dot:o' : 'dot:flat'; const k = ease((t - 2.7) / 0.5); lean = lerp(0, 0.1, k) + 0.01 * sw(t, 20); tilt = lerp(0, 0.1, k); p.armA = [-0.2, 0.9]; p.armB = [0.2, -0.9]; sy = 1 - 0.02 * k; }
  else if (t < C.scare_end) { const j = jump(t, C.leap, C.land + 0.05, 0.55); e = t < C.land + 0.4 ? 'wide:grin' : 'wide:o'; const a = clamp((t - C.leap) / 0.12); hip = j; const air = j > 0.02; p = { armA: air ? [-2.5, 0.2] : [-1.2, 0.8], armB: air ? [2.5, -0.2] : [1.2, -0.8], legA: air ? [-0.35, 0.8] : [-0.1, 0], legB: air ? [0.35, -0.8] : [0.1, 0] }; lean = -0.12 * Math.exp(-(t - C.land) * 3) * (t > C.land ? 1 : 0.4) + 0.1 * Math.exp(-(t - C.leap) * 5); tilt = -0.15 * Math.exp(-(t - C.leap) * 3) + 0.04 * sw(t, 25) * Math.exp(-(t - C.land) * 2); if (t < C.leap + 0.1) { sy = 1 - 0.1 * a; sx = 1 + 0.06 * a; } else if (air) { sy = 1.07; sx = 0.96; } else if (t < C.land + 0.2) { const k = 1 - (t - C.land - 0.05) / 0.15; sy = 1 - 0.12 * clamp(k); sx = 1 + 0.08 * clamp(k); } }
  else if (t < C.leap2) { const u = t - C.relief; e = u < 0.7 ? 'wide:o' : (Math.floor(t * 4.5) % 2 ? 'happy:grin' : 'happy:o'); const k = ease((u - 0.5) / 0.5); lean = 0.05 + 0.1 * sw(t, 7.5) * k; tilt = 0.1 * sw(t, 7.5, -0.7) * k; hip = Math.abs(sw(t, 7.5)) * 0.07 * k; p.armB = [lerp(0.3, 0.6, k), 1.4 + 0.5 * sw(t, 7.5) * k]; p.armA = [-0.9 * k - 0.28 * (1 - k), 1.0 * k + 0.55 * (1 - k)]; }
  else if (t < C.accept) { e = t < C.land2 + 0.15 ? 'wide:o' : (t < 11.0 || (Math.floor(t * 0.9) % 3 !== 2) ? 'dot:o' : 'wide:o'); const f = t < C.land2 ? 0 : 1; lean = 0.012 * sw(t, 1.7) * f + 0.05 * Math.exp(-(t - C.land2) * 4) * sw(t, 26) * f; tilt = (0.045 * sw(t, 1.3) + 0.04 * sw(t, 3.1)) * f; p.armA = [-0.2, 0.7]; p.armB = [0.2, -0.7]; if (t > 11.5) { tilt += 0.03 * sw(t, 11) * clamp((t - 11.5) / 0.4); lean += 0.02 * sw(t, 9); }
    if (t > C.land2 && t < C.land2 + 0.25) { const k = 1 - (t - C.land2) / 0.25; sy = 1 - 0.1 * k; sx = 1 + 0.06 * k; } }
  else { const u = clamp((t - C.accept) / 0.4); e = u < 0.2 ? 'dot:o' : 'happy:smile'; lean = 0.02 * sw(t, 2.0) * u; tilt = 0.05 * sw(t, 1.9) * u; p.armA = [-0.3, 0.6]; p.armB = [0.3, 0.2 * u - 0.55]; }
  setE(A, e); A.pose({ ...p, hipY: hip + breath, lean, tilt }); A.rig.scale.set(0.8 * sx, 0.8 * sy, 0.8);
}
function poseB(t) { // Rompi
  let e = 'dot:smile', p = { ...rest }, lean = 0, tilt = 0, hip = 0, sx = 1, sy = 1;
  const breath = 0.012 * sw(t, 2.5, 1);
  if (t < 2.7) { const talk = Math.floor(t * 2.9 + 0.5) % 2; e = talk ? 'dot:grin' : 'dot:smile'; lean = 0.04 * sw(t, 2.8, 1.5); tilt = 0.08 * sw(t, 2.8, 0.7); p.armA = [-0.4 + 0.12 * sw(t, 4, 1), 0.8 + 0.2 * sw(t, 4)]; hip = Math.abs(sw(t, 2.8, 1.5)) * 0.015; }
  else if (t < C.leap) { e = 'wide:o'; const k = ease((t - 2.7) / 0.35); lean = lerp(0, -0.09, k) + 0.01 * sw(t, 23); tilt = lerp(0, -0.12, k); p.armB = [0.1, 0.1 + 1.6 * k]; p.armA = [-0.28, 0.55]; }
  else if (t < C.scare_end) { const j = jump(t, C.leap + 0.03, C.land + 0.08, 0.6); e = t < C.land + 0.4 ? 'wide:grin' : 'wide:o'; hip = j; const air = j > 0.02; p = { armA: air ? [-2.6, 0.2] : [-1.3, 0.9], armB: air ? [2.6, -0.2] : [1.3, -0.9], legA: air ? [-0.4, 0.7] : [-0.1, 0], legB: air ? [0.4, -0.7] : [0.1, 0] }; lean = 0.14 * Math.exp(-(t - C.land) * 3) * (t > C.land ? 1 : 0.3) - 0.1 * Math.exp(-(t - C.leap) * 5); tilt = 0.15 * Math.exp(-(t - C.leap) * 3) + 0.05 * sw(t, 27) * Math.exp(-(t - C.land) * 2); const a = clamp((t - C.leap) / 0.12); if (t < C.leap + 0.12) { sy = 1 - 0.1 * a; sx = 1 + 0.06 * a; } else if (air) { sy = 1.07; sx = 0.96; } else if (t < C.land + 0.25) { const k = 1 - (t - C.land - 0.08) / 0.17; sy = 1 - 0.12 * clamp(k); sx = 1 + 0.08 * clamp(k); } }
  else if (t < C.leap2) { const u = t - C.relief; e = u < 1.2 ? 'wide:o' : 'dot:flat'; const k = ease((u - 0.8) / 0.6); lean = 0.02 * sw(t, 2.2) + 0.06 * (1 - k) * sw(t, 14); tilt = 0.12 * k + 0.03 * sw(t, 2.0); p.armB = [lerp(0.3, 2.5, k), lerp(-0.5, 2.1, k) + 0.15 * sw(t, 5) * k]; p.armA = [-0.28, 0.55]; hip = 0; }
  else { const f = clamp((t - C.laugh) / 0.2); const burst = (Math.floor(t * 1.6) % 2 === 0) ? 1 : 0.35; e = (t < C.land2) ? 'wide:o' : (Math.floor(t * 5) % 2 ? 'happy:grin' : 'happy:smile'); if (t >= C.accept) e = Math.floor(t * 2.2) % 2 ? 'happy:smile' : 'dot:smile'; const amp = (t < C.accept ? burst : 0.25) * f; lean = 0.1 * sw(t, 9.5) * amp; tilt = 0.12 * sw(t, 9.5, -0.9) * amp; hip = Math.abs(sw(t, 9.5)) * 0.08 * amp; p.armA = [-0.28 - 0.8 * amp * (0.5 + 0.5 * sw(t, 9.5)), 0.55 + 0.7 * amp]; p.armB = [0.28 + 0.8 * amp * (0.5 + 0.5 * sw(t, 9.5, 1.5)), -0.55 - 0.7 * amp]; sy = 1 + 0.03 * sw(t, 19) * amp; sx = 1 - 0.02 * sw(t, 19) * amp; }
  setE(B, e); B.pose({ ...p, hipY: hip + breath, lean, tilt }); B.rig.scale.set(0.8 * sx, 0.8 * sy, 0.8);
}
// kucing
const BENCH_TOP = V(0.1, 0.6, -0.85);
function poseCat(t) {
  let pos, sx = 1, sy = 1, rot = 0;
  if (t < C.leap) { pos = V(0.1, 0.1, -1.3); cat.visible = false; }
  else if (t < C.land) { const u = (t - C.leap) / (C.land - C.leap); pos = V(lerp(0.1, BENCH_TOP.x, u), lerp(0.1, BENCH_TOP.y, ease(u)) + Math.sin(u * PI) * 1.0, lerp(-1.3, BENCH_TOP.z, u)); sy = 1.25 - 0.2 * Math.abs(u - 0.5); sx = 0.85; rot = 0.5 - u; cat.visible = true; }
  else if (t < C.leap2) { pos = BENCH_TOP.clone(); const k = t - C.land; sy = 1 - 0.1 * Math.exp(-k * 8) * Math.abs(Math.sin(k * 20)); rot = 0.06 * sw(t, 1.8); cat.visible = true; }
  else if (t < C.land2) { const u = (t - C.leap2) / (C.land2 - C.leap2), ht = headTop(A); pos = V(lerp(BENCH_TOP.x, ht.x, ease(u)), lerp(BENCH_TOP.y, ht.y, u) + Math.sin(u * PI) * 0.9, lerp(BENCH_TOP.z, ht.z + 0.05, u)); sy = 1.2 - 0.3 * Math.abs(u - 0.5); sx = 0.88; rot = -0.4 * (0.5 - u) * 2 * 0.5; cat.visible = true; }
  else { const ht = headTop(A), k = t - C.land2; pos = ht.clone(); pos.z += 0.06; sy = 1 - 0.18 * Math.exp(-k * 9) * Math.abs(Math.cos(k * 17)); sx = 1 + 0.08 * Math.exp(-k * 9); rot = A.head.rotation.z + A.torso.rotation.z + 0.04 * sw(t, 2.1); cat.visible = true; pos.y += 0.34 * 0.0; }
  const S = 0.62; cat.scale.set(S * sx, S * sy, 1); cat.position.copy(pos); cat.position.y += 0.31 * S * sy; cat.rotation.z = rot;
}
const faceCam = () => { for (const o of [A.root, B.root, cat]) { const dx = camera.position.x - o.position.x, dz = camera.position.z - o.position.z; o.rotation.y = Math.atan2(dx, dz); } };
function worldAt(t) {
  poseA(t); poseB(t); poseCat(t); faceCam();
  for (const [s, c, k] of [[shA, A, 1], [shB, B, 1]]) { s.position.x = c.root.position.x; s.position.z = c.root.position.z; const h = c.rig.position.y; s.scale.set(1 - h * 0.35, 1 - h * 0.35, 1); s.material.opacity = 1 - clamp(h / 1.2) * 0.6; }
  shC.position.set(cat.position.x, 0.01, cat.position.z); shC.scale.set(0.5, 0.5, 1); shC.visible = cat.visible && cat.position.z < -0.5;
  scene.children.forEach(o => { if (o.userData.lamp) o.material.opacity = 0.9 + 0.1 * Math.sin(t * 37) * (Math.sin(t * 3.1) > 0.97 ? 1 : 0); });
}

// ---------- kamera ----------
const shake = (t, a) => V(Math.sin(t * 61) * a, Math.sin(t * 73 + 1) * a, 0);
function look(p, tg, fov, roll = 0) { camera.position.copy(p); camera.up.set(0, 1, 0); camera.lookAt(tg); if (roll) camera.rotateZ(roll); camera.fov = fov; camera.updateProjectionMatrix(); }
function cameraFor(t) {
  poseA(t); poseB(t); poseCat(t);
  if (t < 2.7) { const u = ease(t / 2.7); return look(V(lerp(4.2, 0.5, u), lerp(3.6, 1.5, u), lerp(10.5, 6.6, u)), V(lerp(0.4, 0, u), lerp(0.4, 1.15, u), 0), lerp(54, 48, u), 0.1 * (1 - u)); }
  if (t < C.leap) { const u = ease((t - 2.7) / (C.leap - 2.7)); return look(V(lerp(0.5, 1.0, u), lerp(1.5, 1.25, u), lerp(6.6, 4.5, u)).add(shake(t, 0.004)), V(lerp(0, 0.6, u), lerp(1.15, 1.2, u), 0), lerp(48, 40, u)); }
  if (t < C.scare_end) { const u = (t - C.leap) / (C.scare_end - C.leap), z = ease(u * 3) * (1 - ease((u - 0.5) * 2)), ex = Math.exp(-(t - C.leap) * 4); return look(V(lerp(0.1, 0.3, u), lerp(1.2, 1.5, u), lerp(4.2, 5.6, u)).add(shake(t, 0.05 * ex)), V(0, lerp(1.2, 1.15, u), 0), lerp(30, 44, ease(u)) - 6 * z, 0.08 * Math.sin(t * 28) * ex); }
  if (t < C.leap2) { const u = ease((t - C.scare_end) / (C.leap2 - C.scare_end)), th = lerp(0.3, -0.5, u), R = lerp(6.0, 5.2, u); return look(V(Math.sin(th) * R, lerp(1.3, 1.9, u), Math.cos(th) * R), V(0, lerp(1.1, 1.0, u), 0), lerp(46, 40, u), 0.03 * Math.sin(u * PI * 2)); }
  if (t < C.land2 + 0.45) { const u = ease((t - C.leap2) / (C.land2 + 0.45 - C.leap2)), cp = cat.position, ht = headTop(A); return look(V(lerp(-0.5, -0.7, u), lerp(1.6, 1.9, u), lerp(5.2, 4.2, u)).add(shake(t, t > C.land2 ? 0.02 * Math.exp(-(t - C.land2) * 6) : 0)), V(lerp(cp.x, ht.x, u), lerp(cp.y, ht.y - 0.3, u), 0), lerp(40, 36, u)); }
  if (t < C.whip) { const u = ease((t - (C.land2 + 0.45)) / (C.whip - C.land2 - 0.45)), hp = headTop(A); return look(V(lerp(-0.7, -0.55, u), lerp(1.9, 1.0, ease(u)), lerp(4.2, 2.9, u)).add(shake(t, 0.004)), V(hp.x, lerp(hp.y - 0.3, hp.y - 0.45, u), 0), lerp(36, 30, u), 0.02 * Math.sin(t * 2)); }
  if (t < C.accept) { const u = ease((t - C.whip) / 0.3), bp = headTop(B), hp = headTop(A), w = ease((t - C.whip - 0.2) / 0.6); return look(V(lerp(-0.55, 1.7, u), lerp(1.0, 1.35, u), lerp(2.9, 4.0, u)), V(lerp(hp.x, bp.x - 0.1, u), lerp(hp.y - 0.45, bp.y - 0.35, u), 0), lerp(30, 34, u) + 6 * Math.sin(u * PI), 0.12 * Math.sin(u * PI) + 0.03 * sw(t, 6) * w); }
  { const u = ease((t - C.accept) / (DUR - C.accept)); return look(V(lerp(1.7, 0.2, u), lerp(1.35, 1.9, u), lerp(4.0, 7.4, u)), V(lerp(0.5, -0.1, u), lerp(1.3, 1.3, u), 0), lerp(34, 46, u)); }
}

// ---------- overlay 2D ----------
const out2 = document.createElement('canvas'); out2.width = WW; out2.height = HH; const og = out2.getContext('2d');
const acc = document.createElement('canvas'); acc.width = WW; acc.height = HH; const ag = acc.getContext('2d');
const noise = (() => { const [c, g] = cnv(256, 256); const d = g.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c; })();
const SUB = px => `900 ${px}px InterB, "DejaVu Sans", Arial, sans-serif`;
function drawSubs(t) {
  const S = TL.subs.find(s => t >= s.t0 && t < s.t1 + 0.15); if (!S) return; const k = WW / 1080, px = 92 * k, fade = clamp((S.t1 + 0.15 - t) / 0.1);
  og.save(); og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round';
  const ws = S.words.map(([w, , hl]) => { og.font = SUB(hl ? px * 1.18 : px); return { w, hl, width: og.measureText(w).width }; }), gap = px * 0.3;
  const tot = ws.reduce((a, b) => a + b.width, 0) + gap * (ws.length - 1); const rows = tot > WW * 0.9 ? [S.words.slice(0, Math.ceil(ws.length / 2)), S.words.slice(Math.ceil(ws.length / 2))] : [S.words];
  let idx = 0; rows.forEach((row, li) => { const rw = row.map((_, i) => ws[idx + i]); let x = (WW - (rw.reduce((a, b) => a + b.width, 0) + gap * (rw.length - 1))) / 2; const y = HH * 0.13 + li * px * 1.25;
    row.forEach(([w, tw, hl], i) => { const o = rw[i]; if (t >= tw) { const a = ease((t - tw) / 0.1), s = 0.7 + 0.3 * back((t - tw) / 0.15); og.save(); og.translate(x + o.width / 2, y); og.scale(s, s); og.globalAlpha = a * fade; og.font = SUB(hl ? px * 1.18 : px); og.lineWidth = 15 * k; og.strokeStyle = '#0d0b14'; og.strokeText(w, 0, 0); og.fillStyle = hl ? '#ffe21f' : '#ffffff'; og.fillText(w, 0, 0); og.restore(); } x += o.width + gap; }); idx += row.length; });
  og.restore();
}
function grade(t) {
  // bloom lembut: salinan blur dicampur 'screen'
  og.save(); og.globalCompositeOperation = 'screen'; og.globalAlpha = 0.22; og.filter = `blur(${Math.round(WW / 60)}px)`; og.drawImage(acc, 0, 0); og.restore();
  og.save(); og.globalCompositeOperation = 'soft-light'; og.fillStyle = 'rgba(70,90,210,0.34)'; og.fillRect(0, 0, WW, HH); og.restore();
  og.save(); og.globalCompositeOperation = 'soft-light'; const wl = og.createRadialGradient(WW * 0.2, HH * 0.06, 10, WW * 0.2, HH * 0.06, HH * 0.6); wl.addColorStop(0, 'rgba(255,190,90,0.45)'); wl.addColorStop(1, 'rgba(255,190,90,0)'); og.fillStyle = wl; og.fillRect(0, 0, WW, HH); og.restore();
  const vg = og.createRadialGradient(WW / 2, HH / 2, Math.min(WW, HH) * 0.4, WW / 2, HH / 2, HH * 0.8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(4,5,22,0.5)'); og.fillStyle = vg; og.fillRect(0, 0, WW, HH);
  og.save(); og.globalAlpha = 0.07; og.globalCompositeOperation = 'overlay'; og.fillStyle = og.createPattern(noise, 'repeat'); og.translate(Math.floor(t * 30 * 7) % 64, Math.floor(t * 30 * 13) % 64); og.fillRect(-64, -64, WW + 128, HH + 128); og.restore();
  const fi = 1 - ease(t / 0.35), fo = ease((t - (DUR - 0.45)) / 0.4); const f = Math.max(fi, fo); if (f > 0) { og.fillStyle = `rgba(5,6,20,${f})`; og.fillRect(0, 0, WW, HH); }
}
const fwd = t => { cameraFor(t); const d = V(); camera.getWorldDirection(d); return { d, p: camera.position.clone(), f: camera.fov }; };
function frame(t) {
  const a = fwd(t - 0.012), b = fwd(t + 0.012), ang = Math.acos(clamp(a.d.dot(b.d), -1, 1)) * 180 / PI * (1 / 0.024) / 30, mv = a.p.distanceTo(b.p) / 0.024 / 30, df = Math.abs(a.f - b.f) / 0.024 / 30;
  const K = Math.max(1, Math.min(12, Math.round(2 + ang * 1.6 + mv * 6 + df * 0.7))), shutter = 0.6 / 30;
  ag.clearRect(0, 0, WW, HH);
  for (let j = 0; j < K; j++) { const tj = K === 1 ? t : t + (j / (K - 1) - 0.5) * shutter; cameraFor(tj); worldAt(tj); renderer.render(scene, camera); ag.globalAlpha = 1 / (j + 1); ag.drawImage(canvas, 0, 0); }
  ag.globalAlpha = 1; og.clearRect(0, 0, WW, HH); og.drawImage(acc, 0, 0); grade(t); drawSubs(t);
  return out2.toDataURL('image/jpeg', 0.92);
}
window.DUR = Math.min(DUR, +(Q.get('dur') || 1e9)); window.frame = frame; window.ready = true;
