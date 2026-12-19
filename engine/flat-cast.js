import * as THREE from 'three';
import { makeFlat, CAST2, INK } from './flat-chars.js';
const Q = new URLSearchParams(location.search), WW = +(Q.get('w') || 1920), HH = +(Q.get('h') || 1080);
for (const [fam, url, w] of [['Anton', './node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2', '400']]) { try { const f = new FontFace(fam, `url(${url})`, { weight: w }); await f.load(); document.fonts.add(f); } catch (e) {} }
const canvas = document.createElement('canvas'); canvas.width = WW; canvas.height = HH; document.body.appendChild(canvas);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); renderer.setSize(WW, HH, false); renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); const cam = new THREE.OrthographicCamera(-6.6, 6.6, 3.7125, -3.7125, 0.1, 50); cam.position.set(0, 0, 10);
const PI = Math.PI;
// pose per karakter (sudut: 0 = lurus ke bawah, + = ke kanan layar, PI = lurus ke atas)
const LIST = [
  ['bagas', 'KAGET: rambut berdiri', { expr: 'shock:o', sweat: true }, { armA: [-2.5, -0.4], armB: [2.5, 0.4], legA: [-0.12, 0.1], legB: [0.12, -0.1], tilt: 0.05 }],
  ['slamet', 'MENUNJUK LANGIT', { expr: 'worry:flat' }, { armA: [-0.15, 0.0], armB: [2.5, 0.25], legA: [-0.08, 0], legB: [0.1, 0], lean: -0.04, tilt: -0.12 }],
  ['ratna', 'BERTERIAK', { expr: 'worry:open' }, { armA: [-2.4, 2.2], armB: [2.4, -2.2], legA: [-0.05, 0], legB: [0.06, 0] }],
  ['raka', 'LARI', { expr: 'worry:o', sweat: true }, { lean: -0.2, tilt: -0.08, hipY: -0.04, armA: [0.9, -1.3], armB: [-1.0, 1.2], legA: [-0.9, 0.9], legB: [0.8, 0.1] }],
  ['dito', 'HORMAT', { expr: 'dot:flat' }, { armA: [-0.12, 0.0], armB: [2.5, -2.5], legA: [-0.06, 0], legB: [0.06, 0] }],
  ['sinta', 'TANGAN SILANG', { expr: 'dot:smirk' }, { armA: [0.45, 1.13], armB: [-0.45, -1.13], front: ['armB'], legA: [-0.05, 0], legB: [0.07, 0], tilt: 0.06 }],
  ['siti', 'CEMAS', { expr: 'worry:wavy', sweat: true }, { armA: [0.35, 1.2], armB: [-0.35, -1.2], legA: [-0.05, 0], legB: [0.05, 0], tilt: -0.05 }],
  ['budi', 'NGANTUK', { expr: 'closed:o' }, { armA: [-2.8, 0.6], armB: [2.8, -0.6], legA: [-0.07, 0], legB: [0.07, 0], lean: 0.1, tilt: 0.2 }],
  ['rina', 'NUNJUK', { expr: 'angry:open' }, { armA: [-0.1, 0], armB: [1.55, 0.05], legA: [-0.05, 0], legB: [0.12, 0], lean: -0.05 }],
  ['anto', 'LONCAT KAGET', { expr: 'shock:o' }, { hipY: 0.22, armA: [-2.6, 0.5], armB: [2.6, -0.5], legA: [-0.5, 0.9], legB: [0.5, -0.9] }],
  ['bagas', 'SOMBONG (pinggang)', { expr: 'angry:smirk', spikesUp: false }, { armA: [-0.7, 1.4], armB: [0.7, -1.4], legA: [-0.12, 0], legB: [0.12, 0], lean: 0.04, tilt: 0.1 }],
  ['raka', 'LAP KERINGAT', { expr: 'worry:flat', sweat: true }, { armA: [-0.1, 0], armB: [0.9, 2.1], legA: [-0.06, 0], legB: [0.06, 0], tilt: 0.1 }],
];
const chars = LIST.map(([n, lab, ov, pose], i) => { const c = makeFlat({ ...CAST2[n], ...ov }); c.pose(pose); const col = i % 6, row = Math.floor(i / 6); c.root.position.set(-5.5 + col * 2.2, row ? -2.85 : 0.35, 0); scene.add(c.root); c.label = lab; c.name = n; c.col = col; c.row = row; return c; });
// latar hangat
const [bg, bgc] = (() => { const c = document.createElement('canvas'); c.width = WW; c.height = HH; return [c, c.getContext('2d')]; })();
function drawBG(g) {
  const gr = g.createLinearGradient(0, 0, 0, HH); gr.addColorStop(0, '#ffe3b0'); gr.addColorStop(0.55, '#ffc98a'); gr.addColorStop(1, '#f0a56a'); g.fillStyle = gr; g.fillRect(0, 0, WW, HH);
  const sun = g.createRadialGradient(WW * 0.85, HH * 0.1, 10, WW * 0.85, HH * 0.1, HH * 0.8); sun.addColorStop(0, 'rgba(255,250,215,0.9)'); sun.addColorStop(1, 'rgba(255,250,215,0)'); g.fillStyle = sun; g.fillRect(0, 0, WW, HH);
  for (const row of [0, 1]) { const y = HH / 2 + (row ? 2.85 : -0.35) * -HH / 7.425 * -1; }
  g.save(); g.globalAlpha = 0.07; for (let i = 0; i < 3000; i++) { g.fillStyle = Math.random() > 0.5 ? '#8a4b1f' : '#ffffff'; g.fillRect(Math.random() * WW, Math.random() * HH, 2, 2); } g.restore();
}
drawBG(bgc);
const bgTex = new THREE.CanvasTexture(bg); bgTex.colorSpace = THREE.SRGBColorSpace; scene.background = bgTex;
// bayangan lantai & plat
const mkShadow = (x, y) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.75, 32), new THREE.MeshBasicMaterial({ color: '#7a3d1c', transparent: true, opacity: 0.28 })); m.scale.set(1, 0.18, 1); m.position.set(x, y - 0.02, -0.5); scene.add(m); };
chars.forEach(c => mkShadow(c.root.position.x, c.root.position.y));
const out = document.createElement('canvas'); out.width = WW; out.height = HH; const og = out.getContext('2d');
function frame() {
  renderer.render(scene, cam); og.drawImage(canvas, 0, 0);
  const px = WW / 13.2; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round';
  og.font = `${64 * WW / 1920}px Anton, sans-serif`; og.lineWidth = 12 * WW / 1920; og.strokeStyle = INK; og.strokeText('KARAKTER 2D: BONEKA KERTAS', WW / 2, HH * 0.065); og.fillStyle = '#fff6d8'; og.fillText('KARAKTER 2D: BONEKA KERTAS', WW / 2, HH * 0.065);
  chars.forEach(c => { const x = WW / 2 + c.root.position.x * px, y = HH / 2 - (c.root.position.y - 0.32) * px; og.font = `${28 * WW / 1920}px Anton, sans-serif`;
    const nm = `${c.name.toUpperCase()} · ${c.label}`; og.lineWidth = 7 * WW / 1920; og.strokeStyle = INK; og.strokeText(nm, x, y); og.fillStyle = '#fff'; og.fillText(nm, x, y); });
  return out.toDataURL('image/jpeg', 0.95);
}
window.DUR = 1; window.frame = frame; window.ready = true;
