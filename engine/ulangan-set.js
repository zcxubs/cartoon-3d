// Ruang kelas "Ulangan Mendadak" — semuanya primitif three.js (box/plane/cylinder) + tekstur canvas, tanpa model lama.
import * as THREE from 'three';
import { toon } from './ulangan-chars.js';

export const ROOM = { W: 3.2, Z0: -3.0, Z1: 3.8, H: 3.0 };
export const COLS = [-1.5, 0, 1.5], ROWS = [-0.6, 0.9, 2.4];       // posisi meja (pusat), baris dari depan (dekat papan)
export const chairZ = zd => zd + 0.55;                              // kursi di belakang meja (menjauhi papan)
export const BOARD = { y: 1.4, w: 3.36, h: 1.1, z: ROOM.Z0 + 0.03, textW: 1.6, lineY: 1.2 };

const tex = (cv, rep) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function floorTexture() {
  const [c, g] = cnv(512, 512); g.fillStyle = '#c99a62'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) { const y = i * 64; g.fillStyle = i % 2 ? '#c4935a' : '#cfa068'; g.fillRect(0, y, 512, 64); g.fillStyle = '#9a6e3e'; g.fillRect(0, y, 512, 3); for (let k = 0; k < 2; k++) g.fillRect(((i * 173 + k * 260) % 512), y, 3, 64); }
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(120,80,40,${0.05 + rnd() * 0.06})`; g.fillRect(rnd() * 512, rnd() * 512, 20 + rnd() * 60, 2); }
  return tex(c, [3, 3.4]);
}
function wallTexture() {
  const [c, g] = cnv(1024, 512); g.fillStyle = '#efe0bf'; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(190,150,100,${0.05 + rnd() * 0.07})`; g.beginPath(); g.ellipse(rnd() * 1024, rnd() * 340, 40 + rnd() * 90, 25 + rnd() * 50, rnd() * 3, 0, 7); g.fill(); }
  g.fillStyle = '#6fa89a'; g.fillRect(0, 350, 1024, 162); g.fillStyle = '#4f8b7c'; g.fillRect(0, 346, 1024, 8);
  for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(30,70,60,${0.05 + rnd() * 0.06})`; g.beginPath(); g.ellipse(rnd() * 1024, 370 + rnd() * 140, 30 + rnd() * 70, 12 + rnd() * 25, rnd() * 3, 0, 7); g.fill(); }
  return tex(c);
}

export function buildSet(scene, font = 'sans-serif') {
  const { W, Z0, Z1, H } = ROOM, g = new THREE.Group(); scene.add(g);
  const add = (m, cast = false, recv = true) => { m.castShadow = cast; m.receiveShadow = recv; g.add(m); return m; };
  const box = (w, h, d, col, x, y, z, cast = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon(col)); m.position.set(x, y, z); return add(m, cast, true); };

  // lantai & langit-langit
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, Z1 - Z0), toon('#ffffff', { map: floorTexture() })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, (Z0 + Z1) / 2); add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, Z1 - Z0), toon('#f2e9d8')); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, (Z0 + Z1) / 2); add(ceil);
  // dinding (tanpa bayangan supaya matahari bisa masuk lewat "jendela")
  const wt = wallTexture(), wm = () => toon('#ffffff', { map: wt });
  const wall = (w, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wm()); m.position.set(x, y, z); m.rotation.y = ry; return add(m); };
  wall(W * 2, H, 0, H / 2, Z0, 0);                      // depan (papan)
  wall(W * 2, H, 0, H / 2, Z1, Math.PI);                // belakang
  wall(Z1 - Z0, H, -W, H / 2, (Z0 + Z1) / 2, Math.PI / 2); // kiri (jendela)
  // kanan: ada lubang pintu (z -2.4..-1.4, tinggi 2.05)
  wall(-2.4 - Z0, H, W, H / 2, (Z0 + -2.4) / 2, -Math.PI / 2);
  wall(Z1 - (-1.4), H, W, H / 2, (Z1 + -1.4) / 2, -Math.PI / 2);
  wall(1.0, H - 2.05, W, 2.05 + (H - 2.05) / 2, -1.9, -Math.PI / 2);
  // lorong di luar pintu
  const hall = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.2), toon('#cfd9d2')); hall.rotation.y = -Math.PI / 2; hall.position.set(W + 2.6, 1.5, -2.5); add(hall);
  const hf = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 6), toon('#b9a589')); hf.rotation.x = -Math.PI / 2; hf.position.set(W + 1.3, 0.002, -2.5); add(hf);
  const hc = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 6), toon('#e9e2d2')); hc.rotation.x = Math.PI / 2; hc.position.set(W + 1.3, 3.1, -2.5); add(hc);
  // pintu
  box(0.12, 0.08, 1.12, '#5b3b24', W - 0.03, 2.07, -1.9, false);
  const door = new THREE.Group(); door.position.set(W - 0.05, 0, -1.4); g.add(door);
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.02, 0.98), toon('#9a6a3e')); leaf.position.set(0, 1.01, -0.5); leaf.castShadow = leaf.receiveShadow = true; door.add(leaf);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), toon('#e6c43a')); knob.position.set(-0.05, 1.0, -0.88); door.add(knob);

  // jendela di dinding kiri
  for (const z of [-1.7, 0.45, 2.6]) {
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.35), new THREE.MeshBasicMaterial({ color: '#fff6d8' })); gl.rotation.y = Math.PI / 2; gl.position.set(-W + 0.012, 1.8, z); g.add(gl);
    box(0.05, 0.06, 1.5, '#7a5a3a', -W + 0.03, 1.8 + 0.7, z, false); box(0.05, 0.06, 1.5, '#7a5a3a', -W + 0.03, 1.8 - 0.7, z, false);
    box(0.05, 1.4, 0.06, '#7a5a3a', -W + 0.03, 1.8, z - 0.72, false); box(0.05, 1.4, 0.06, '#7a5a3a', -W + 0.03, 1.8, z + 0.72, false); box(0.05, 1.4, 0.04, '#7a5a3a', -W + 0.03, 1.8, z, false);
  }
  // papan tulis
  box(BOARD.w + 0.16, BOARD.h + 0.16, 0.03, '#7b4f2c', 0, BOARD.y, Z0 + 0.015, false);
  const [bc, bg] = cnv(1024, 336), [base, bsg] = cnv(1024, 336);
  bsg.fillStyle = '#2f5d4b'; bsg.fillRect(0, 0, 1024, 336);
  for (let i = 0; i < 26; i++) { bsg.fillStyle = `rgba(230,240,230,${0.03 + rnd() * 0.05})`; bsg.beginPath(); bsg.ellipse(rnd() * 1024, rnd() * 336, 40 + rnd() * 120, 14 + rnd() * 40, rnd() * 3, 0, 7); bsg.fill(); }
  const boardTex = tex(bc), boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(BOARD.w, BOARD.h), new THREE.MeshBasicMaterial({ map: boardTex })); boardMesh.position.set(0, BOARD.y, BOARD.z + 0.01); g.add(boardMesh);
  box(BOARD.w, 0.05, 0.1, '#7b4f2c', 0, BOARD.y - BOARD.h / 2 - 0.02, Z0 + 0.07, false);
  const WORD = 'ULANGAN'; let fpx = 120; bg.font = `${fpx}px ${font}`; const m0 = bg.measureText(WORD).width; fpx = Math.round(fpx * (BOARD.textW / BOARD.w * 1024) / m0);
  const drawBoard = p => {
    bg.clearRect(0, 0, 1024, 336); bg.drawImage(base, 0, 0);
    const cx = 512, cy = (BOARD.y + BOARD.h / 2 - BOARD.lineY) / BOARD.h * 336, tw = BOARD.textW / BOARD.w * 1024;
    if (p > 0) { bg.save(); bg.beginPath(); bg.rect(cx - tw / 2 - 20, 0, tw * Math.min(1, p) + 20, 336); bg.clip();
      bg.font = `${fpx}px ${font}`; bg.textAlign = 'center'; bg.textBaseline = 'middle'; bg.fillStyle = '#f3f1e6'; bg.shadowColor = 'rgba(255,255,255,0.35)'; bg.shadowBlur = 6; bg.fillText(WORD, cx, cy + 6); bg.restore(); }
    boardTex.needsUpdate = true;
  };
  drawBoard(0);
  // jam dinding
  box(0.5, 0.5, 0.05, '#7b4f2c', 0, 2.55, Z0 + 0.03, false);
  const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.22, 32), new THREE.MeshBasicMaterial({ color: '#fffdf2' })); clockFace.position.set(0, 2.55, Z0 + 0.06); g.add(clockFace);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; box(0.015, 0.04, 0.005, '#2b1b33', Math.sin(a) * 0.18, 2.55 + Math.cos(a) * 0.18, Z0 + 0.065, false).rotation.z = -a; }
  const hand = (len, w, col) => { const p = new THREE.Group(); p.position.set(0, 2.55, Z0 + 0.075); const b = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.004), new THREE.MeshBasicMaterial({ color: col })); b.position.y = len / 2 - 0.02; p.add(b); g.add(p); return p; };
  const hH = hand(0.12, 0.02, '#2b1b33'), hM = hand(0.18, 0.012, '#2b1b33');
  // bendera & poster
  box(0.04, 1.4, 0.04, '#8a8a92', -2.75, 1.7, Z0 + 0.06, false);
  box(0.5, 0.17, 0.01, '#d9363e', -2.5, 2.2, Z0 + 0.06, false); box(0.5, 0.17, 0.01, '#fbfbf5', -2.5, 2.03, Z0 + 0.06, false);
  for (const [z, col] of [[-0.5, '#e8b84a'], [0.5, '#6fa8dc']]) { box(0.02, 0.7, 0.5, '#f6f0e2', W - 0.02, 1.7, z, false); box(0.025, 0.5, 0.34, col, W - 0.03, 1.7, z, false); }
  // rak buku (belakang kanan)
  box(0.34, 1.5, 1.2, '#a8754a', W - 0.2, 0.75, 2.8); for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) box(0.22, 0.22 - (k % 3) * 0.02, 0.1, ['#d9534f', '#4a8fd9', '#e8b84a', '#5cb85c'][(i + k) % 4], W - 0.2, 0.2 + i * 0.36, 2.35 + k * 0.17);
  // lampu
  for (const z of [-1.5, 0.8, 3.0]) box(1.4, 0.05, 0.2, '#fffbe6', 0, H - 0.03, z, false);

  // meja & kursi murid
  const seatCols = ['#e08a4a', '#4a8fd9', '#5cb85c'];
  ROWS.forEach((zd, r) => COLS.forEach((x, c) => {
    box(0.74, 0.04, 0.5, '#d9b07a', x, 0.56, zd);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.04, 0.54, 0.04, '#6e7886', x + sx * 0.32, 0.27, zd + sz * 0.2);
    box(0.7, 0.03, 0.03, '#6e7886', x, 0.2, zd + 0.2);
    const cz = chairZ(zd), col = seatCols[(r + c) % 3];
    box(0.42, 0.04, 0.42, col, x, 0.3, cz); box(0.42, 0.3, 0.04, col, x, 0.5, cz + 0.2);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.03, 0.29, 0.03, '#6e7886', x + sx * 0.18, 0.145, cz + sz * 0.18);
  }));
  // meja guru
  box(1.3, 0.05, 0.62, '#8a5a34', 2.1, 0.72, -2.55); box(1.3, 0.66, 0.04, '#7b4f2c', 2.1, 0.36, -2.31); for (const sx of [-1, 1]) box(0.05, 0.7, 0.55, '#7b4f2c', 2.1 + sx * 0.6, 0.35, -2.55);
  box(0.3, 0.05, 0.22, '#e8e2d0', 1.9, 0.77, -2.55);

  const setDoor = a => { door.rotation.y = a; };
  const clock = t => { const mins = 479.2 + t / 15 * 1.0; hH.rotation.z = -(mins / 720) * Math.PI * 2; hM.rotation.z = -((mins % 60) / 60) * Math.PI * 2; };
  return { group: g, drawBoard, setDoor, clock };
}
