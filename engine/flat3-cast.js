import * as THREE from 'three';
import { makeChar3 } from './flat3.js';
const Q = new URLSearchParams(location.search), WW = +(Q.get('w') || 1080), HH = +(Q.get('h') || 1350);
const canvas = document.createElement('canvas'); canvas.width = WW; canvas.height = HH; document.body.appendChild(canvas);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); renderer.setSize(WW, HH, false); renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); const HALF_H = 1.45, HALF_W = HALF_H * WW / HH; const cam = new THREE.OrthographicCamera(-HALF_W, HALF_W, HALF_H, -HALF_H, 0.1, 50); cam.position.set(0, 0, 10);
const A = makeChar3({ skin: '#d08a4e', stache: true, eyes: 'happy', mouth: 'o', top: { kind: 'tee', color: '#f4f4f6', sleeve: true }, bottom: { kind: 'long', color: '#2f2a86' }, shoe: '#f6f4ee', shoeTop: '#2a63c8' });
const B = makeChar3({ skin: '#d9976a', eyes: 'dot', mouth: 'smile', top: { kind: 'vest', color: '#8a6420' }, bottom: { kind: 'pants', color: '#232a4e' }, shoe: '#f6f4ee', shoeTop: '#222' });
A.pose({ armA: [-0.3, 0.7], armB: [0.7, 0.9] }); B.pose({ armA: [-0.28, 0.6], armB: [0.28, -0.6] });
A.root.position.set(-0.55, -1.38, 0); B.root.position.set(0.58, -1.38, 0); scene.add(A.root); scene.add(B.root);
const bg = document.createElement('canvas'); bg.width = WW; bg.height = HH; const g = bg.getContext('2d');
{ const gr = g.createLinearGradient(0, 0, 0, HH); gr.addColorStop(0, '#2d3556'); gr.addColorStop(0.6, '#3a4468'); gr.addColorStop(1, '#4a4a58'); g.fillStyle = gr; g.fillRect(0, 0, WW, HH); g.fillStyle = 'rgba(20,24,44,0.45)'; g.fillRect(0, HH * 0.28, WW, HH * 0.3); g.fillStyle = 'rgba(70,66,70,0.6)'; g.fillRect(0, HH * 0.86, WW, HH * 0.14); }
const tx = new THREE.CanvasTexture(bg); tx.colorSpace = THREE.SRGBColorSpace; scene.background = tx;
function frame() { renderer.render(scene, cam); return canvas.toDataURL('image/jpeg', 0.95); }
window.DUR = 1; window.frame = frame; window.ready = true;
