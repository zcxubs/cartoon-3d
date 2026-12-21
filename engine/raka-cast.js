import * as THREE from 'three';
import { makeChar3 } from './flat3.js';
const Q = new URLSearchParams(location.search), WW = +(Q.get('w') || 1080), HH = +(Q.get('h') || 1350);
const canvas = document.createElement('canvas'); canvas.width = WW; canvas.height = HH; document.body.appendChild(canvas);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); renderer.setSize(WW, HH, false); renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); const HALF_H = 1.45, HALF_W = HALF_H * WW / HH; const cam = new THREE.OrthographicCamera(-HALF_W, HALF_W, HALF_H, -HALF_H, 0.1, 50); cam.position.set(0, 0, 10);
const A = makeChar3({ stick: true, traceBody: true, bodyW: 0.46, bodyH: 0.78, legLen: 0.66, traceHead: true, seed: 3, skin: '#d08a4e', stache: true, eyes: 'happy', mouth: 'o', top: { kind: 'tee', color: '#f4f4f6', sleeve: true }, bottom: { kind: 'long', color: '#2f2a86' }, shoe: '#f6f4ee', shoeTop: '#2a63c8' });
const B = makeChar3({ stick: true, traceBody: true, bodyW: 0.46, bodyH: 0.78, legLen: 0.66, traceHead: true, seed: 8, skin: '#d9976a', eyes: 'dot', mouth: 'smile', top: { kind: 'vest', color: '#8a6420' }, bottom: { kind: 'pants', color: '#232a4e' }, shoe: '#f6f4ee', shoeTop: '#222' });
const R = makeChar3({ stick: true, traceBody: true, bodyW: 0.46, bodyH: 0.78, legLen: 0.66, traceHead: true, seed: 5, skin: '#c98558', eyes: 'dot', mouth: 'grin', hair: { color: '#14101c' }, top: { kind: 'tee', color: '#d8282c', sleeve: true }, bottom: { kind: 'pants', color: '#2d4f8a' }, shoe: '#f2f0ea', shoeTop: '#c4262a', scale: 0.95 });
A.pose({ armA: [-0.3, 0.7], armB: [0.7, 0.9] }); R.pose({ armA: [-0.3, 0.6], armB: [0.28, -0.6] }); B.pose({ armA: [-0.28, 0.6], armB: [0.28, -0.6] });
A.root.position.set(-0.85, -1.38, 0); B.root.position.set(0.88, -1.38, 0); R.root.position.set(0.02, -1.38, 0.5); scene.add(A.root); scene.add(B.root); scene.add(R.root);
const bg = document.createElement('canvas'); bg.width = WW; bg.height = HH; const g = bg.getContext('2d');
{ const raw = document.createElement('canvas'); raw.width = WW; raw.height = HH; const r = raw.getContext('2d');
  let gr = r.createLinearGradient(0, 0, 0, HH); gr.addColorStop(0, '#2a3152'); gr.addColorStop(0.55, '#454e74'); gr.addColorStop(1, '#4c4a58'); r.fillStyle = gr; r.fillRect(0, 0, WW, HH);
  // rumah (dinding terang + atap merah tua + jendela menyala)
  r.fillStyle = '#7f86a6'; r.fillRect(0, HH * 0.2, WW, HH * 0.42); r.fillStyle = '#5b2c36'; r.beginPath(); r.moveTo(0, HH * 0.2); r.lineTo(WW, HH * 0.08); r.lineTo(WW, HH * 0.22); r.lineTo(0, HH * 0.28); r.fill();
  r.fillStyle = '#f1d27a'; r.fillRect(WW * 0.9, HH * 0.3, WW * 0.1, HH * 0.12); r.fillStyle = '#3a4160'; r.fillRect(WW * 0.45, HH * 0.3, WW * 0.12, HH * 0.18);
  // tiang & pagar
  r.fillStyle = '#2a2d44'; for (const x of [0.04, 0.34, 0.66, 0.97]) r.fillRect(WW * x, HH * 0.2, WW * 0.03, HH * 0.5); r.fillRect(0, HH * 0.5, WW, HH * 0.012); r.fillRect(0, HH * 0.56, WW, HH * 0.012);
  // daun
  r.fillStyle = '#1f4f4a'; for (const [x, y, rot] of [[0.3, 0.02, 0.5], [0.55, 0.0, -0.3], [0.8, 0.04, 0.2]]) { r.save(); r.translate(WW * x, HH * y); r.rotate(rot); r.beginPath(); r.ellipse(0, HH * 0.1, WW * 0.05, HH * 0.14, 0, 0, 7); r.fill(); r.restore(); }
  // tanah & bangku
  r.fillStyle = '#5a5662'; r.fillRect(0, HH * 0.78, WW, HH * 0.22); r.fillStyle = '#6b6a5a'; for (let i = 0; i < 4; i++) r.fillRect(0, HH * (0.7 + i * 0.022), WW * 0.62, HH * 0.015); r.fillStyle = '#4c4a40'; r.fillRect(WW * 0.03, HH * 0.7, WW * 0.02, HH * 0.18);
  g.filter = 'blur(9px)'; g.drawImage(raw, -12, -12, WW + 24, HH + 24); g.filter = 'none'; }
const tx = new THREE.CanvasTexture(bg); tx.colorSpace = THREE.SRGBColorSpace; scene.background = tx;
const out = document.createElement('canvas'); out.width = WW; out.height = HH; const og = out.getContext('2d');
const noise = document.createElement('canvas'); noise.width = 256; noise.height = 256; { const n = noise.getContext('2d'), d = n.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } n.putImageData(d, 0, 0); }
function frame() { renderer.render(scene, cam); og.globalCompositeOperation = 'source-over'; og.drawImage(canvas, 0, 0);
  og.globalCompositeOperation = 'soft-light'; og.fillStyle = 'rgba(70,90,200,0.3)'; og.fillRect(0, 0, WW, HH);
  og.globalCompositeOperation = 'source-over'; const v = og.createRadialGradient(WW / 2, HH * 0.5, HH * 0.35, WW / 2, HH * 0.5, HH * 0.85); v.addColorStop(0, 'rgba(5,6,24,0)'); v.addColorStop(1, 'rgba(5,6,24,0.55)'); og.fillStyle = v; og.fillRect(0, 0, WW, HH);
  og.globalAlpha = 0.07; og.globalCompositeOperation = 'overlay'; og.fillStyle = og.createPattern(noise, 'repeat'); og.fillRect(0, 0, WW, HH); og.globalAlpha = 1; og.globalCompositeOperation = 'source-over';
  return out.toDataURL('image/jpeg', 0.95); }
window.DUR = 1; window.frame = frame; window.ready = true;
