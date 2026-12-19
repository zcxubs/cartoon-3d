import * as THREE from 'three';
import { makeChar2, propTex, caping, peci, helm, bun, hairTop, beard, stache, glasses, INK } from './flat2.js';
const Q = new URLSearchParams(location.search), WW = +(Q.get('w') || 1920), HH = +(Q.get('h') || 1080);
try { const f = new FontFace('Anton', 'url(./node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2)', { weight: '400' }); await f.load(); document.fonts.add(f); } catch (e) {}
const canvas = document.createElement('canvas'); canvas.width = WW; canvas.height = HH; document.body.appendChild(canvas);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); renderer.setSize(WW, HH, false); renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); const cam = new THREE.OrthographicCamera(-6.6, 6.6, 3.7125, -3.7125, 0.1, 50); cam.position.set(0, 0, 10);
const comb = (a, b) => g => { a(g); b(g); };
const LIST = [
  ['Pak Tani', { skin: '#d49a63', shirt: '#6f7a3c', shorts: '#3b3a3a', scale: 1.0, bw: 1.0, expr: 'lid:smile', back: null, front: comb(caping, comb(stache('#e8e4da'), beard('#e8e4da'))) }, { armA: [-0.25, 0.1], armB: [1.2, 0.6], legA: [-0.07, 0], legB: [0.09, 0], tilt: 0.04 }, c => c.hold('armB', propTex.hoe(), 0.8, 1.2, 0.0, 0.1)],
  ['Kakek', { skin: '#c88f5c', shirt: '#f1efe6', shorts: '#4a3a2c', scale: 0.96, bw: 0.95, expr: 'lid:smile', front: comb(peci('#1d1d22'), beard('#f2f2f2')) }, { armA: [-0.2, 0.05], armB: [0.3, 0.15], legA: [-0.06, 0], legB: [0.07, 0], lean: 0.05 }, c => c.hold('armB', propTex.cane(), 0.4, 1.0, 0.04, -0.03)],
  ['Ibu Warung', { skin: '#e0a574', shirt: '#d9663a', apron: '#f4e9cf', scale: 1.0, bw: 1.15, blush: true, expr: 'happy:smile', back: bun('#241c1c'), front: hairTop('#241c1c', 0.12) }, { armA: [-0.9, 1.5], armB: [0.2, 0.1], legA: [-0.07, 0], legB: [0.07, 0] }, c => c.hold('armB', propTex.bucket(), 0.4, 0.4, 0.0, -0.1)],
  ['Anak Kampung', { skin: '#d79c68', shirt: '#2f6fa8', shorts: '#3a3a44', scale: 0.72, bw: 0.9, expr: 'happy:grin', front: hairTop('#1b1717', 0.16) }, { hipY: 0.18, armA: [-2.5, 0.4], armB: [2.5, -0.4], legA: [-0.5, 0.8], legB: [0.5, -0.8] }, null],
  ['Pak RT', { skin: '#c78f5d', shirt: '#7a4a2a', shorts: '#2b2b30', scale: 1.04, bw: 1.2, expr: 'dot:flat', front: comb(peci('#14141a'), comb(stache('#241a16'), glasses)), pat: g => { g.strokeStyle = 'rgba(255,220,150,0.35)'; g.lineWidth = 0.02; for (let i = -3; i < 4; i++) { g.beginPath(); g.moveTo(i * 0.08, -0.3); g.lineTo(i * 0.08 + 0.1, 0.3); g.stroke(); } } }, { armA: [-0.2, 0.0], armB: [1.55, 0.05], legA: [-0.07, 0], legB: [0.1, 0], lean: -0.04 }, null],
  ['Tukang', { skin: '#bf8454', shirt: '#2f6fa8', shorts: '#6b5a3a', scale: 1.04, bw: 1.1, expr: 'dot:smile', front: comb(helm, stache('#241a16')) }, { armA: [-0.9, 1.0], armB: [1.1, 1.8], legA: [-0.08, 0], legB: [0.1, 0], lean: 0.05 }, c => c.hold('armB', propTex.hammer(), 0.6, 0.8, 0.0, 0.0)],
  ['Nenek', { skin: '#d9a77a', shirt: '#4f8a63', shorts: '#5a3a2a', scale: 0.94, bw: 1.1, expr: 'happy:smile', blush: true, back: bun('#cfcfd4'), front: hairTop('#cfcfd4', 0.13) }, { armA: [0.45, 1.2], armB: [-0.45, -1.2], legA: [-0.05, 0], legB: [0.06, 0], tilt: -0.05 }, null],
  ['Pedagang', { skin: '#cf9460', shirt: '#c0392b', shorts: '#3a3a44', scale: 1.0, bw: 1.05, expr: 'happy:grin', front: comb(caping, stache('#241a16')) }, { armA: [-2.6, 0.5], armB: [0.4, 0.2], legA: [-0.07, 0.1], legB: [0.1, 0], lean: -0.04 }, null],
];
const chars = LIST.map(([n, o, pose, extra], i) => { const c = makeChar2(o); c.pose(pose); if (extra) extra(c); const col = i % 4, row = Math.floor(i / 4); c.root.position.set(-4.95 + col * 3.3, row ? -2.8 : 0.45, 0); c.n = n; scene.add(c.root); return c; });
const bg = document.createElement('canvas'); bg.width = WW; bg.height = HH; const bgc = bg.getContext('2d'); const px = WW / 13.2;
{ const g = bgc, gr = g.createLinearGradient(0, 0, 0, HH); gr.addColorStop(0, '#d79a45'); gr.addColorStop(1, '#a8672a'); g.fillStyle = gr; g.fillRect(0, 0, WW, HH);
  let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 2600; i++) { g.fillStyle = r() > 0.5 ? 'rgba(255,225,160,0.10)' : 'rgba(90,45,10,0.12)'; g.beginPath(); g.ellipse(r() * WW, r() * HH, 3 + r() * 14, 2 + r() * 6, r() * 3, 0, 7); g.fill(); }
  const sun = g.createRadialGradient(WW * 0.9, 0, 10, WW * 0.9, 0, HH); sun.addColorStop(0, 'rgba(255,240,190,0.55)'); sun.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = sun; g.fillRect(0, 0, WW, HH);
  // bayangan panjang miring
  for (const c of chars) { const x = WW / 2 + c.root.position.x * px, y = HH / 2 - c.root.position.y * px; g.fillStyle = 'rgba(70,35,10,0.28)'; g.beginPath(); g.moveTo(x - 30, y); g.lineTo(x + 30, y); g.lineTo(x + 30 - 300 * c.rig.scale.x, y + 20 + 150); g.lineTo(x - 30 - 300 * c.rig.scale.x + 40, y + 20 + 170); g.closePath(); g.fill(); g.beginPath(); g.ellipse(x, y + 4, 60 * c.rig.scale.x, 14, 0, 0, 7); g.fill(); } }
const tx = new THREE.CanvasTexture(bg); tx.colorSpace = THREE.SRGBColorSpace; scene.background = tx;
const out = document.createElement('canvas'); out.width = WW; out.height = HH; const og = out.getContext('2d');
function frame() { renderer.render(scene, cam); og.drawImage(canvas, 0, 0); og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round'; og.font = `${34 * WW / 1920}px Anton, sans-serif`;
  for (const c of chars) { const x = WW / 2 + c.root.position.x * px, y = HH / 2 - (c.root.position.y - 0.28) * px - 0; og.lineWidth = 8; og.strokeStyle = INK; og.strokeText(c.n.toUpperCase(), x, y + 30); og.fillStyle = '#fff6d8'; og.fillText(c.n.toUpperCase(), x, y + 30); }
  og.font = `${56 * WW / 1920}px Anton, sans-serif`; og.lineWidth = 11; og.strokeText('KARAKTER BARU', WW / 2, HH * 0.06); og.fillStyle = '#fff6d8'; og.fillText('KARAKTER BARU', WW / 2, HH * 0.06); return out.toDataURL('image/jpeg', 0.95); }
window.DUR = 1; window.frame = frame; window.ready = true;
