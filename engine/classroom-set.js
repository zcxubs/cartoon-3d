// Indonesian SMA classroom set, built from plain three.js primitives (no external models, so the CI render has nothing to fetch).
// buildClassroom() -> { group, update(t), drawBoard(progress), chairs, SET }
import * as THREE from 'three';

export const SET = {
  X0: -5.5, X1: 5.5, Z0: -5.5, Z1: 4.65, H: 3.6,          // inner faces of the walls
  BOARD_Z: 4.62, BOARD_W: 4.6, BOARD_H: 1.2, BOARD_Y1: 2.35,   // chalkboard front surface, width, height, top edge
  ZR: [-3.0, -1.5, 0.1, 1.6], XC: [-3.3, -1.1, 1.1, 3.3],     // desk rows (back → front) and columns (left → right)
  DESK_Y: 0.7, SEAT_Y: 0.45, CHAIR_BACK: 0.52,
  CANVAS_W: 1840, CANVAS_H: 480,
};
// answer region of the board (canvas px) where Budi writes
export const ANSWER = { x: 890, y: 450, size: 92, w: 780 };   // w = on-board width (canvas px) of the answer text
// seen from the class (looking +z) the board's left is world +x, so canvas x grows toward world -x
export const boardX = px => SET.BOARD_W / 2 - (px / SET.CANVAS_W) * SET.BOARD_W;
export const boardY = py => SET.BOARD_Y1 - (py / SET.CANVAS_H) * SET.BOARD_H;

const SRGB = THREE.SRGBColorSpace;
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = SRGB; t.anisotropy = 8; return t; };
const FONT = (px, w = 'bold') => `${w} ${px}px InterB, Inter, "DejaVu Sans", Arial, sans-serif`;

export function buildClassroom() {
  const G = new THREE.Group(); G.name = 'classroom';
  const mats = {};
  const M = (hex, o = {}) => { const k = hex + JSON.stringify(o); return (mats[k] ||= new THREE.MeshStandardMaterial({ color: hex, roughness: o.r ?? 0.8, metalness: o.m ?? 0, map: o.map || null })); };
  const box = (p, w, h, d, mat, x, y, z, o = {}) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = !!o.cast; m.receiveShadow = o.recv !== false; (p || G).add(m); return m; };
  const glow = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), toneMapped: false });
  const plane = (w, h, map, x, y, z, ry = 0, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, toneMapped: o.toneMapped ?? true })); m.position.set(x, y, z); m.rotation.y = ry; (o.parent || G).add(m); return m; };
  const { X0, X1, Z0, Z1, H } = SET, W = X1 - X0, D = Z1 - Z0, CX = (X0 + X1) / 2, CZ = (Z0 + Z1) / 2;

  // ---------- floor (cream ceramic tiles), walls (cream over a teal dado), ceiling ----------
  { const [c, g] = cv(512, 512); g.fillStyle = '#d8d0bb'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${150 + Math.random() * 60 | 0},${140 + Math.random() * 60 | 0},120,0.05)`; g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); }
    g.fillStyle = '#c4bca6'; g.fillRect(0, 0, 512, 5); g.fillRect(0, 0, 5, 512); g.fillRect(0, 253, 512, 5); g.fillRect(253, 0, 5, 512);
    const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(W / 0.9, D / 0.9);
    box(null, W, 0.1, D, new THREE.MeshStandardMaterial({ map: t, roughness: 0.38, metalness: 0 }), CX, -0.05, CZ); }
  const wallM = M('#f1e8c9', { r: 0.95 }), dadoM = M('#5fa593', { r: 0.7 }), dadoTop = M('#3f7d6c', { r: 0.7 });
  box(null, W, H, 0.2, wallM, CX, H / 2, Z0 - 0.1);                        // back wall
  box(null, W, H, 0.2, wallM, CX, H / 2, Z1 + 0.1);                        // front wall (board)
  box(null, 0.2, H, D, wallM, X0 - 0.1, H / 2, CZ);                        // left wall (windows)
  box(null, 0.2, H, D, wallM, X1 + 0.1, H / 2, CZ);                        // right wall (door)
  box(null, W, 1.1, 0.04, dadoM, CX, 0.55, Z0 + 0.02); box(null, W, 0.05, 0.06, dadoTop, CX, 1.1, Z0 + 0.03);
  box(null, 0.04, 1.1, D, dadoM, X0 + 0.02, 0.55, CZ); box(null, 0.06, 0.05, D, dadoTop, X0 + 0.03, 1.1, CZ);
  box(null, 0.04, 1.1, D, dadoM, X1 - 0.02, 0.55, CZ); box(null, 0.06, 0.05, D, dadoTop, X1 - 0.03, 1.1, CZ);
  box(null, W, 0.1, D, M('#f7f4ea'), CX, H + 0.05, CZ);
  box(null, W, 0.09, 0.03, M('#d8cfae'), CX, 0.045, Z1 - 0.015); box(null, W, 0.09, 0.03, M('#d8cfae'), CX, 0.045, Z0 + 0.015);

  // ---------- windows on the left wall, with sun shafts ----------
  const skyM = glow(1.05, 1.2, 1.45), frameM = M('#f4f2ec', { r: 0.5 });
  const shaftTex = (() => { const [c, g] = cv(256, 4); const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, 'rgba(255,238,205,0.55)'); gr.addColorStop(1, 'rgba(255,226,180,0.0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 4); return tex(c); })();
  const shaftM = new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const patchTex = (() => { const [c, g] = cv(128, 128); const gr = g.createRadialGradient(64, 64, 8, 64, 64, 64); gr.addColorStop(0, 'rgba(255,236,196,0.65)'); gr.addColorStop(0.7, 'rgba(255,226,180,0.28)'); gr.addColorStop(1, 'rgba(255,220,170,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return tex(c); })();
  for (const zc of [-3.6, -1.2, 1.2]) {
    const x = X0 + 0.03, yB = 1.3, yT = 2.8, hw = 0.95;
    box(null, 0.03, yT - yB, hw * 2, skyM, x, (yB + yT) / 2, zc, { recv: false });
    for (const dz of [-hw, -hw / 3, hw / 3, hw]) box(null, 0.07, yT - yB + 0.1, 0.07, frameM, x + 0.02, (yB + yT) / 2, zc + dz);
    for (const y of [yB - 0.03, (yB + yT) / 2, yT + 0.03]) box(null, 0.07, 0.07, hw * 2 + 0.1, frameM, x + 0.02, y, zc);
    box(null, 0.2, 0.05, hw * 2 + 0.2, M('#e6dfcf'), X0 + 0.1, yB - 0.08, zc);                                    // sill
    // sun shaft: window rectangle → patch on the floor/desks (the sun comes from the left, ~45° up)
    const fx0 = x + 1.3, fx1 = x + 2.7, v = [x, yT, zc - hw, x, yT, zc + hw, fx1, 0.03, zc + hw + 0.2, fx1, 0.03, zc - hw - 0.2, x, yB, zc - hw, x, yB, zc + hw, fx0, 0.03, zc + hw + 0.2, fx0, 0.03, zc - hw - 0.2];
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1], 2));
    geo.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7, 0, 4, 7, 0, 7, 3, 1, 5, 6, 1, 6, 2, 0, 1, 5, 0, 5, 4]);
    const sh = new THREE.Mesh(geo, shaftM); sh.renderOrder = 5; G.add(sh);
    const pt = new THREE.Mesh(new THREE.PlaneGeometry(1.5, hw * 2 + 0.7), new THREE.MeshBasicMaterial({ map: patchTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); pt.rotation.x = -Math.PI / 2; pt.position.set((fx0 + fx1) / 2, 0.012, zc); G.add(pt);
  }

  // ---------- right wall: high corridor windows, door, notice board ----------
  for (const zc of [-3.4, -1.6]) { box(null, 0.03, 0.55, 1.3, skyM, X1 - 0.03, 2.55, zc, { recv: false }); for (const dz of [-0.65, 0, 0.65]) box(null, 0.06, 0.62, 0.06, frameM, X1 - 0.04, 2.55, zc + dz); box(null, 0.06, 0.06, 1.4, frameM, X1 - 0.04, 2.27, zc); box(null, 0.06, 0.06, 1.4, frameM, X1 - 0.04, 2.83, zc); }
  box(null, 0.06, 2.15, 1.05, M('#8d6137', { r: 0.7 }), X1 - 0.04, 1.075, 2.5); box(null, 0.07, 0.4, 0.3, glow(0.9, 1.05, 1.25), X1 - 0.06, 1.65, 2.5); box(null, 0.08, 0.05, 0.12, M('#d8cfa8', { m: 0.8, r: 0.3 }), X1 - 0.08, 1.0, 2.15);
  { const [c, g] = cv(512, 320); g.fillStyle = '#b98a54'; g.fillRect(0, 0, 512, 320); g.strokeStyle = '#7a5530'; g.lineWidth = 14; g.strokeRect(7, 7, 498, 306);
    for (const [x, y, w, h, col, a] of [[40, 40, 140, 100, '#fff8e0', -0.06], [200, 30, 120, 120, '#ffd9e0', 0.05], [340, 50, 130, 90, '#dff0ff', -0.03], [60, 170, 150, 110, '#e8ffd9', 0.04], [240, 180, 120, 100, '#fff2b8', -0.05], [380, 170, 100, 120, '#f0e0ff', 0.06]]) { g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(a); g.fillStyle = col; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = '#e8442a'; g.beginPath(); g.arc(0, -h / 2 + 8, 6, 0, 7); g.fill(); g.fillStyle = '#4a4a55'; for (let k = 0; k < 4; k++) g.fillRect(-w / 2 + 12, -h / 2 + 24 + k * 16, w - 24 - (k % 2) * 30, 5); g.restore(); }
    plane(1.7, 1.06, tex(c), X1 - 0.025, 1.75, -0.6, -Math.PI / 2); }

  // ---------- back wall: posters, schedule, motto ----------
  { const [c, g] = cv(768, 200); g.fillStyle = '#8a1f2a'; g.fillRect(0, 0, 768, 200); g.strokeStyle = '#e4b84a'; g.lineWidth = 8; g.strokeRect(10, 10, 748, 180); g.fillStyle = '#f4d77a'; g.font = FONT(78); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RAJIN PANGKAL PANDAI', 384, 104);
    plane(2.9, 0.75, tex(c), 0.2, 2.95, Z0 + 0.04, 0); }
  { const [c, g] = cv(400, 520); g.fillStyle = '#fffdf2'; g.fillRect(0, 0, 400, 520); g.fillStyle = '#2b5cc8'; g.fillRect(0, 0, 400, 70); g.fillStyle = '#fff'; g.font = FONT(36); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('JADWAL PELAJARAN', 200, 36);
    g.strokeStyle = '#8a93a8'; g.lineWidth = 2; g.fillStyle = '#394055'; g.font = FONT(22, '600'); g.textAlign = 'left';
    ['Senin   Matematika', 'Selasa  Fisika', 'Rabu    B. Indonesia', 'Kamis   Kimia', 'Jumat   Olahraga'].forEach((s, i) => { g.strokeRect(14, 90 + i * 78, 372, 66); g.fillText(s, 28, 123 + i * 78); });
    plane(0.95, 1.24, tex(c), -3.3, 2.0, Z0 + 0.035, 0); }
  { const [c, g] = cv(400, 520); g.fillStyle = '#fff4d6'; g.fillRect(0, 0, 400, 520); g.fillStyle = '#c8352f'; g.fillRect(0, 0, 400, 70); g.fillStyle = '#fff'; g.font = FONT(38); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TATA TERTIB', 200, 36);
    g.fillStyle = '#3a3a44'; g.font = FONT(24, '600'); g.textAlign = 'left'; ['1. Datang tepat waktu', '2. Berseragam rapi', '3. Hormati guru', '4. Dilarang ngobrol', '5. Kerjakan PR!'].forEach((s, i) => g.fillText(s, 26, 120 + i * 70));
    plane(0.95, 1.24, tex(c), 3.8, 2.0, Z0 + 0.035, 0); }
  box(null, 1.0, 1.9, 0.5, M('#8b9aa5', { m: 0.5, r: 0.45 }), -5.0, 0.95, Z0 + 0.3);                       // locker
  box(null, 0.98, 0.01, 0.01, M('#5a666f'), -5.0, 1.2, Z0 + 0.56);

  // ---------- front wall: chalkboard, emblem, portraits, flag, clock ----------
  const BX = 0, BYC = SET.BOARD_Y1 - SET.BOARD_H / 2;
  { const fw = M('#a9743f', { r: 0.6 }), bw = SET.BOARD_W, bh = SET.BOARD_H, zf = Z1 - 0.03;
    box(null, bw + 0.2, bh + 0.2, 0.02, M('#2f4a3e', { r: 0.9 }), BX, BYC, Z1 - 0.01);                          // backing slab
    box(null, bw + 0.2, 0.1, 0.06, fw, BX, BYC + bh / 2 + 0.05, zf); box(null, bw + 0.2, 0.1, 0.06, fw, BX, BYC - bh / 2 - 0.05, zf);
    box(null, 0.1, bh, 0.06, fw, BX + bw / 2 + 0.05, BYC, zf); box(null, 0.1, bh, 0.06, fw, BX - bw / 2 - 0.05, BYC, zf); }
  box(null, SET.BOARD_W + 0.24, 0.05, 0.14, M('#8d5f33', { r: 0.6 }), BX, SET.BOARD_Y1 - SET.BOARD_H - 0.13, Z1 - 0.07);   // chalk tray
  for (const x of [-1.3, 0.3, 1.8]) box(null, 0.09, 0.012, 0.018, M('#f4f1e6'), x, SET.BOARD_Y1 - SET.BOARD_H - 0.095, Z1 - 0.1);   // chalk sticks
  box(null, 0.18, 0.05, 0.08, M('#2b2b30'), 2.0, SET.BOARD_Y1 - SET.BOARD_H - 0.09, Z1 - 0.1);                  // eraser
  const [bc, bg] = cv(SET.CANVAS_W, SET.CANVAS_H), bt = tex(bc);
  const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(SET.BOARD_W, SET.BOARD_H), new THREE.MeshBasicMaterial({ map: bt })); boardMesh.position.set(BX, BYC, SET.BOARD_Z - 0.001); boardMesh.rotation.y = Math.PI; boardMesh.receiveShadow = false; G.add(boardMesh);
  const chalkCol = '#f3f1e4', yellow = '#ffe08a';
  let _lastP = -9;
  function drawBoard(p = 0) {
    p = Math.min(1, Math.max(0, p)); if (Math.abs(p - _lastP) < 1e-4) return; _lastP = p;
    const g = bg, W2 = SET.CANVAS_W, H2 = SET.CANVAS_H;
    const gr = g.createLinearGradient(0, 0, W2, H2); gr.addColorStop(0, '#34554a'); gr.addColorStop(1, '#2b463c'); g.fillStyle = gr; g.fillRect(0, 0, W2, H2);
    // eraser smudges
    let s = 11; const R = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(235,240,225,${0.025 + R() * 0.04})`; g.save(); g.translate(R() * W2, R() * H2); g.rotate(R() * 3); g.fillRect(0, 0, 160 + R() * 300, 30 + R() * 40); g.restore(); }
    g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillStyle = chalkCol; g.strokeStyle = chalkCol;
    g.font = FONT(46); g.fillText('MATEMATIKA  |  Persamaan Linear', 56, 76); g.lineWidth = 5; g.beginPath(); g.moveTo(56, 96); g.lineTo(760, 98); g.stroke();
    g.font = FONT(44, '600');
    [['1)  3 + 4 x 2 = 11', 56, 190], ['2)  7 - 5 = 2', 56, 280], ['3)  8 : 2 = 4', 470, 190], ['4)  9 x 9 = 81', 470, 280]].forEach(([t, x, y]) => { g.save(); g.translate(x, y); g.rotate(-0.012); g.fillText(t, 0, 0); g.restore(); });
    g.save(); g.fillStyle = 'rgba(243,241,228,0.55)'; g.font = FONT(34, '600'); g.fillText('(sudah dibahas kemarin)', 56, 340); g.restore();
    // no. 5, boxed
    g.lineWidth = 7; g.strokeStyle = yellow; g.beginPath(); g.moveTo(850, 118); g.lineTo(1790, 114); g.lineTo(1792, 468); g.lineTo(854, 472); g.closePath(); g.stroke();
    g.fillStyle = yellow; g.font = FONT(96); g.font = FONT(84); g.fillText('5)  2x + 6 = 14', 890, 220); g.font = FONT(50, '600'); g.fillText('Tentukan nilai x !', 890, 300);
    // Budi's answer (chalk, revealed left → right)
    if (p > 0) { g.save(); g.font = FONT(ANSWER.size); const txt = 'x = nasi goreng', w0 = g.measureText(txt).width; g.font = FONT(ANSWER.size * ANSWER.w / w0); g.beginPath(); g.rect(ANSWER.x - 10, ANSWER.y - 140, (ANSWER.w + 30) * p, 200); g.clip();
      g.translate(ANSWER.x, ANSWER.y); g.rotate(-0.025); g.fillStyle = '#ffffff'; g.fillText(txt, 0, 0); g.restore(); }
    bt.needsUpdate = true;
  }
  drawBoard(0);

  // Garuda emblem (stylised, small), flanked by two generic framed portraits
  { const [c, g] = cv(256, 256), gold = '#e2ab20', dk = '#7a520e'; g.lineJoin = 'round';
    g.fillStyle = gold; g.strokeStyle = dk; g.lineWidth = 5;
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { g.save(); g.translate(128 + s * 22, 118 + i * 3); g.rotate(s * (0.15 + i * 0.2)); g.beginPath(); g.roundRect(s > 0 ? 0 : -86, -9, 86, 18, 9); g.fill(); g.stroke(); g.restore(); }
    for (let i = -2; i <= 2; i++) { g.save(); g.translate(128 + i * 12, 205); g.rotate(i * 0.14); g.fillRect(-5, 0, 10, 34); g.strokeRect(-5, 0, 10, 34); g.restore(); }
    g.beginPath(); g.arc(112, 62, 22, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(94, 60); g.lineTo(70, 70); g.lineTo(96, 76); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#1b1b1f'; g.beginPath(); g.arc(106, 58, 3.5, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.strokeStyle = '#1b1b1f'; g.lineWidth = 6; g.beginPath(); g.moveTo(84, 100); g.lineTo(172, 100); g.lineTo(172, 160); g.quadraticCurveTo(128, 214, 84, 160); g.closePath(); g.fill(); g.stroke();
    g.save(); g.clip(); g.fillStyle = '#d3241c'; g.fillRect(84, 100, 44, 56); g.fillRect(128, 156, 44, 70); g.fillStyle = '#1b1b1f'; g.fillRect(84, 140, 88, 16); g.restore();
    g.fillStyle = gold; g.beginPath(); g.arc(128, 134, 11, 0, 7); g.fill();
    const em = plane(0.62, 0.62, tex(c), BX, 2.95, Z1 - 0.02, Math.PI); em.material.transparent = true; em.material.side = THREE.DoubleSide; }
  for (const sx of [-1, 1]) { const [c, g] = cv(224, 288); const gr = g.createLinearGradient(0, 0, 0, 288); gr.addColorStop(0, '#9db4cc'); gr.addColorStop(1, '#5d7893'); g.fillStyle = gr; g.fillRect(0, 0, 224, 288);
    g.fillStyle = '#1c2530'; g.beginPath(); g.arc(112, 108, 42, 0, 7); g.fill(); g.beginPath(); g.moveTo(26, 288); g.quadraticCurveTo(30, 178, 112, 168); g.quadraticCurveTo(194, 178, 198, 288); g.fill(); g.fillStyle = '#e9edf2'; g.beginPath(); g.moveTo(96, 170); g.lineTo(112, 214); g.lineTo(128, 170); g.fill(); g.fillStyle = '#c8352f'; g.fillRect(108, 190, 8, 40);
    box(null, 0.5, 0.64, 0.04, M('#c99a30', { m: 0.5, r: 0.35 }), BX + sx * 1.1, 2.95, Z1 - 0.03); plane(0.42, 0.54, tex(c), BX + sx * 1.1, 2.95, Z1 - 0.054, Math.PI).material.side = THREE.DoubleSide; }
  // flag on a stand (Merah Putih)
  const flagG = new THREE.Group(); flagG.position.set(-3.5, 0, 4.2); G.add(flagG);
  { const [rc, rg] = cv(8, 8); rg.fillStyle = '#d3241c'; rg.fillRect(0, 0, 8, 8); const [wc, wg] = cv(8, 8); wg.fillStyle = '#ffffff'; wg.fillRect(0, 0, 8, 8);
    box(flagG, 0.5, 0.05, 0.5, M('#2a2a2e'), 0, 0.025, 0); box(flagG, 0.04, 2.35, 0.04, M('#c9b27a', { m: 0.5, r: 0.4 }), 0, 1.2, 0);
    const top = box(flagG, 0.9, 0.3, 0.012, M('#d3241c', { r: 0.9 }), 0.47, 2.15, 0), bot = box(flagG, 0.9, 0.3, 0.012, M('#f6f6f6', { r: 0.9 }), 0.47, 1.85, 0); flagG.userData = { top, bot };
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), M('#d9a82a', { m: 0.6, r: 0.3 })); ball.position.set(0, 2.4, 0); flagG.add(ball); }
  // wall clock (hands animate)
  const clockG = new THREE.Group(); clockG.position.set(3.6, 2.95, Z1 - 0.04); clockG.rotation.y = Math.PI; G.add(clockG);
  { const face = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 40), M('#ffffff', { r: 0.4 })); face.rotation.x = Math.PI / 2; clockG.add(face);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 10, 40), M('#26262c')); clockG.add(rim);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, t = box(clockG, 0.02, i % 3 ? 0.04 : 0.07, 0.01, M('#26262c'), Math.sin(a) * 0.25, Math.cos(a) * 0.25, 0.03); t.rotation.z = -a; }
    const hand = (len, w, col) => { const h = new THREE.Group(); const m = box(h, w, len, 0.008, M(col), 0, len / 2 - 0.02, 0); h.position.z = 0.04; clockG.add(h); return h; };
    clockG.userData = { hour: hand(0.15, 0.025, '#26262c'), min: hand(0.23, 0.018, '#26262c'), sec: hand(0.25, 0.007, '#c8352f') };
    clockG.userData.hour.rotation.z = -(1 + 48 / 60) / 12 * Math.PI * 2; clockG.userData.min.rotation.z = -48 / 60 * Math.PI * 2; }
  // class-duty poster beside the board
  { const [c, g] = cv(320, 420); g.fillStyle = '#fffbe8'; g.fillRect(0, 0, 320, 420); g.fillStyle = '#e8a21a'; g.fillRect(0, 0, 320, 64); g.fillStyle = '#fff'; g.font = FONT(36); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PIKET HARI INI', 160, 34);
    g.fillStyle = '#3a3a44'; g.font = FONT(30, '600'); g.textAlign = 'left'; ['Andi', 'Sari', 'Rudi', 'Dewi', 'Budi (lupa)'].forEach((s, i) => g.fillText('- ' + s, 30, 118 + i * 54));
    plane(0.78, 1.02, tex(c), 3.9, 1.95, Z1 - 0.03, Math.PI).material.side = THREE.DoubleSide; }

  // ---------- teacher's desk ----------
  { const T = new THREE.Group(); T.position.set(4.2, 0, 3.7); G.add(T); const wood = M('#b58650', { r: 0.6 });
    box(T, 1.3, 0.05, 0.65, wood, 0, 0.75, 0, { cast: true }); for (const [x, z] of [[-0.6, -0.28], [0.6, -0.28], [-0.6, 0.28], [0.6, 0.28]]) box(T, 0.05, 0.72, 0.05, wood, x, 0.36, z, { cast: true });
    box(T, 0.5, 0.5, 0.6, M('#9a6e3f', { r: 0.6 }), 0.4, 0.45, 0, { cast: true });
    box(T, 0.3, 0.05, 0.22, M('#3d6fb5'), -0.3, 0.805, 0.05); box(T, 0.3, 0.05, 0.22, M('#c8352f'), -0.28, 0.855, 0.06); box(T, 0.28, 0.05, 0.2, M('#2f8a5a'), -0.31, 0.905, 0.04);
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.09, 14), M('#f4f1e6')); mug.position.set(0.35, 0.82, 0.12); T.add(mug);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.1, 12), M('#c4693a')); pot.position.set(0.55, 0.83, -0.12); T.add(pot); const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), M('#4f9a3c')); leaf.position.set(0.55, 0.97, -0.12); leaf.scale.y = 0.8; T.add(leaf);
    box(T, 0.4, 0.04, 0.4, M('#6b4a2e'), 0, 0.45, -0.8, { cast: true }); box(T, 0.4, 0.4, 0.03, M('#6b4a2e'), 0, 0.68, -1.0, { cast: true }); }
  // trash bin + broom
  { const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.4, 14, 1, true), M('#d94f2a', { r: 0.5 })); bin.material.side = THREE.DoubleSide; bin.position.set(-4.7, 0.2, 3.5); bin.castShadow = true; G.add(bin); }

  // ---------- student desks + chairs ----------
  const woodTop = M('#c9985f', { r: 0.55 }), metal = M('#6b7480', { m: 0.6, r: 0.4 }), seatM = M('#d6893a', { r: 0.55 });
  const chairs = {}, desks = {};
  const bagCols = ['#3d6fb5', '#c8352f', '#2f8a5a', '#8a4fb5', '#e0a020', '#2b2f38'];
  let bi = 0;
  SET.ZR.forEach((z, iz) => SET.XC.forEach((x, ix) => {
    const D2 = new THREE.Group(); D2.position.set(x, 0, z); G.add(D2);
    box(D2, 0.86, 0.035, 0.5, woodTop, 0, SET.DESK_Y - 0.0175, 0.05, { cast: true });
    for (const [lx, lz] of [[-0.4, -0.18], [0.4, -0.18], [-0.4, 0.26], [0.4, 0.26]]) box(D2, 0.035, SET.DESK_Y - 0.03, 0.035, metal, lx, (SET.DESK_Y - 0.03) / 2, lz, { cast: true });
    box(D2, 0.8, 0.03, 0.42, M('#a77b48', { r: 0.6 }), 0, 0.5, 0.06, { cast: true });
    desks[`${ix},${iz}`] = D2;
    const C = new THREE.Group(); C.position.set(x, 0, z - SET.CHAIR_BACK); G.add(C);
    box(C, 0.42, 0.04, 0.42, seatM, 0, SET.SEAT_Y - 0.02, 0, { cast: true }); box(C, 0.42, 0.26, 0.03, seatM, 0, SET.SEAT_Y + 0.26, -0.2, { cast: true });
    for (const [lx, lz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) box(C, 0.03, SET.SEAT_Y - 0.04, 0.03, metal, lx, (SET.SEAT_Y - 0.04) / 2, lz, { cast: true });
    if ((ix * 3 + iz * 5) % 4 !== 1) box(C, 0.34, 0.38, 0.14, M(bagCols[bi++ % bagCols.length], { r: 0.85 }), 0, SET.SEAT_Y + 0.28, -0.3, { cast: true });   // backpacks hung on the chairs
    chairs[`${ix},${iz}`] = C;
  }));

  // ---------- ceiling: fluorescent tubes, fans ----------
  for (const z of [-3.2, -0.4, 2.4]) for (const x of [-2.7, 2.7]) { box(null, 1.3, 0.05, 0.22, glow(1.7, 1.7, 1.6), x, H - 0.05, z, { recv: false }); box(null, 1.36, 0.03, 0.28, M('#e5e5e0'), x, H - 0.02, z); }
  const fans = [];
  for (const [x, z] of [[-1.7, -1.6], [1.9, 1.0]]) { const f = new THREE.Group(); f.position.set(x, H - 0.4, z); G.add(f);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.36, 6), M('#d0d0d0')); rod.position.y = 0.2; f.add(rod);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.07, 14), M('#ece8da')); f.add(hub);
    const bl = new THREE.Group(); f.add(bl); for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2, b = box(bl, 0.62, 0.012, 0.13, M('#ece8da', { r: 0.6 }), Math.cos(a) * 0.4, -0.02, -Math.sin(a) * 0.4); b.rotation.y = a; b.castShadow = true; }
    fans.push(bl); }

  function update(t) {
    fans[0].rotation.y = -t * 7.2; fans[1].rotation.y = -t * 6.4 + 1;
    const U = clockG.userData; U.sec.rotation.z = -Math.floor(t + 20) * Math.PI / 30;
    const s = Math.sin(t * 2.2) * 0.05; flagG.userData.top.rotation.y = s; flagG.userData.bot.rotation.y = s * 1.4; flagG.userData.top.position.x = 0.47 - Math.abs(s) * 0.4; flagG.userData.bot.position.x = 0.47 - Math.abs(s) * 0.5;
  }
  return { group: G, update, drawBoard, chairs, desks, SET, boardCanvas: bc };
}
