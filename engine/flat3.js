// Karakter 2D gaya referensi "ngobrol": kepala besar, rambut bergaris, alis tebal, badan telur, tangan mie, outline tebal.
import * as THREE from 'three';
export const INK = '#17121f';
const PPM = 560;
function part(w, h, cy, draw) { const c = document.createElement('canvas'); c.width = Math.ceil(w * PPM); c.height = Math.ceil(h * PPM); const g = c.getContext('2d'); g.translate(c.width / 2, c.height / 2); g.scale(PPM, -PPM); g.translate(0, -cy); g.lineCap = g.lineJoin = 'round'; draw(g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const plane = (tex, w, h, z, ox = 0, oy = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); m.position.set(ox, oy, z); m.renderOrder = Math.round(z * 1000); return m; };
const ink = (g, w = 0.022) => { g.lineWidth = w; g.strokeStyle = INK; g.stroke(); };
const shade = (c, k = 0.8) => { const q = new THREE.Color(c); q.multiplyScalar(k); return '#' + q.getHexString(); };
const RX = 0.33, RY = 0.35;

function pattern(g, kind, col, x0, x1, y0, y1) {
  g.save(); g.strokeStyle = col; g.fillStyle = col;
  if (kind === 'stripes') { g.lineWidth = 0.011; for (let x = x0; x < x1; x += 0.05) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); } }
  else if (kind === 'batik') { for (let y = y0; y < y1; y += 0.07) for (let x = x0 + ((Math.round(y * 100) % 2) ? 0.035 : 0); x < x1; x += 0.07) { g.beginPath(); g.moveTo(x, y + 0.02); g.lineTo(x + 0.018, y); g.lineTo(x, y - 0.02); g.lineTo(x - 0.018, y); g.closePath(); g.fill(); } }
  else if (kind === 'floral') { for (let y = y0; y < y1; y += 0.085) for (let x = x0 + ((Math.round(y * 100) % 2) ? 0.04 : 0); x < x1; x += 0.08) { g.beginPath(); g.arc(x, y, 0.014, 0, 7); g.fill(); } }
  g.restore();
}

// ---------- KEPALA ----------
function hairBack(g, o) {
  const h = o.hair || {}, c = h.color || '#15131f';
  if (h.style === 'long') { g.fillStyle = c; g.beginPath(); g.moveTo(-0.36, 0.1); g.quadraticCurveTo(-0.46, -0.3, -0.34, -0.52); g.lineTo(0.34, -0.52); g.quadraticCurveTo(0.46, -0.3, 0.36, 0.1); g.closePath(); g.fill(); ink(g); }
  if (h.style === 'bun') { g.fillStyle = c; g.beginPath(); g.arc(0, 0.4, 0.13, 0, 7); g.fill(); ink(g, 0.02); }
  if (h.style === 'ponytail') { g.fillStyle = c; g.beginPath(); g.moveTo(0.28, 0.2); g.quadraticCurveTo(0.62, 0.2, 0.52, -0.26); g.quadraticCurveTo(0.44, -0.02, 0.3, 0.02); g.closePath(); g.fill(); ink(g, 0.02); }
  if (o.hijab) { g.fillStyle = o.hijab; g.beginPath(); g.ellipse(0, 0.01, 0.395, 0.41, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-0.37, -0.05); g.quadraticCurveTo(-0.5, -0.32, -0.4, -0.58); g.quadraticCurveTo(0, -0.46, 0.4, -0.58); g.quadraticCurveTo(0.5, -0.32, 0.37, -0.05); g.closePath(); g.fill(); ink(g, 0.024); }
}
function hairFront(g, o) {
  const h = o.hair; if (!h || h.style === 'bald' || o.hijab) return; const c = h.color;
  g.save(); g.beginPath(); g.ellipse(0, 0, RX, RY, 0, 0, 7); g.clip();
  const hl = h.line == null ? 0.13 : h.line; const hy = x => hl - 0.14 * (x / 0.33) ** 2 + (h.side ? 0 : 0);
  const path = () => { g.beginPath(); g.moveTo(-0.5, 0.7); g.lineTo(-0.5, hy(-0.33) - 0.1); g.lineTo(-0.33, hy(-0.33) - 0.04); for (let x = -0.33; x <= 0.33; x += 0.03) g.lineTo(x, hy(x)); g.lineTo(0.33, hy(0.33) - 0.04); g.lineTo(0.5, hy(0.33) - 0.1); g.lineTo(0.5, 0.7); g.closePath(); };
  if (h.style === 'peci') { g.fillStyle = h.hat; g.beginPath(); g.rect(-0.5, 0.2, 1, 0.5); g.fill(); }
  path(); g.fillStyle = c; g.fill();
  g.strokeStyle = h.lines || 'rgba(255,255,255,0.18)'; g.lineWidth = 0.012; for (let i = -4; i <= 4; i++) { const x = i * 0.065; g.beginPath(); g.moveTo(x * 0.35, 0.36); g.quadraticCurveTo(x * 0.8, 0.2, x * 1.02, hy(x * 1.02) + 0.01); g.stroke(); }
  path(); g.lineWidth = 0.02; g.strokeStyle = INK; g.stroke(); g.restore();
  if (h.style === 'curly') { g.fillStyle = c; for (let a = 0.25; a < Math.PI - 0.2; a += 0.34) { g.beginPath(); g.arc(Math.cos(a) * 0.33, Math.sin(a) * 0.34, 0.075, 0, 7); g.fill(); ink(g, 0.018); } g.save(); g.beginPath(); g.ellipse(0, 0, RX, RY, 0, 0, 7); g.clip(); path(); g.fillStyle = c; g.fill(); g.restore(); }
  if (h.style === 'spiky') { g.fillStyle = c; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 0.09 - 0.06, 0.32); g.lineTo(i * 0.09 + 0.01, 0.52 - Math.abs(i) * 0.03); g.lineTo(i * 0.09 + 0.07, 0.32); g.fill(); ink(g, 0.016); } }
  if (h.style === 'peci') { g.fillStyle = h.hat; g.beginPath(); g.roundRect(-0.25, 0.22, 0.5, 0.2, 0.05); g.fill(); ink(g, 0.02); }
  if (h.style === 'helm') { g.fillStyle = h.hat; g.beginPath(); g.ellipse(0, 0.1, 0.37, 0.3, 0, 0, Math.PI, false); g.closePath(); g.fill(); ink(g, 0.022); g.fillStyle = shade(h.hat, 0.8); g.fillRect(-0.37, 0.06, 0.74, 0.05); }
}
function face(g, o) {
  const e = o.eyes || 'dot', m = o.mouth || 'smile'; g.fillStyle = g.strokeStyle = INK; g.lineWidth = 0.022;
  for (const s of [-1, 1]) { const x = s * 0.115, y = -0.035;
    if (e === 'dot') { g.beginPath(); g.ellipse(x, y, 0.024, 0.032, 0, 0, 7); g.fill(); }
    else if (e === 'happy') { g.lineWidth = 0.026; g.beginPath(); g.arc(x, y - 0.035, 0.058, Math.PI * 0.1, Math.PI * 0.9, false); g.stroke(); }
    else if (e === 'wide') { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 0.055, 0, 7); g.fill(); ink(g, 0.016); g.fillStyle = INK; g.beginPath(); g.arc(x, y, 0.018, 0, 7); g.fill(); }
    else if (e === 'lid') { g.beginPath(); g.moveTo(x - 0.05, y + 0.02); g.lineTo(x + 0.05, y + 0.02); g.stroke(); g.beginPath(); g.arc(x, y - 0.01, 0.024, 0, Math.PI); g.fill(); } }
  g.strokeStyle = o.brow || INK; g.lineWidth = 0.04; const t = o.browTilt || 0;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 0.04, 0.05 + t * 0.03); g.quadraticCurveTo(s * 0.11, 0.095, s * 0.2, 0.048 - t * 0.03); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 0.026; const y = -0.15;
  if (m === 'smile') { g.beginPath(); g.arc(0, y + 0.075, 0.075, Math.PI * 1.17, Math.PI * 1.83, false); g.stroke(); }
  else if (m === 'grin') { g.fillStyle = '#6e1f2a'; g.beginPath(); g.moveTo(-0.1, y + 0.04); g.quadraticCurveTo(0, y - 0.15, 0.1, y + 0.04); g.closePath(); g.fill(); ink(g, 0.018); g.fillStyle = '#fff'; g.fillRect(-0.075, y + 0.02, 0.15, 0.025); }
  else if (m === 'o') { g.fillStyle = '#6e1f2a'; g.beginPath(); g.ellipse(0, y - 0.01, 0.03, 0.042, 0, 0, 7); g.fill(); ink(g, 0.014); }
  else if (m === 'flat') { g.beginPath(); g.moveTo(-0.055, y); g.lineTo(0.055, y); g.stroke(); }
  if (o.stache) { g.strokeStyle = o.stache; g.lineWidth = 0.014; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(i * 0.021, -0.088); g.lineTo(i * 0.021 + 0.004, -0.128 + Math.abs(i) * 0.004); g.stroke(); } g.lineWidth = 0.012; g.beginPath(); g.moveTo(-0.1, -0.085); g.quadraticCurveTo(0, -0.07, 0.1, -0.085); g.stroke(); }
  if (o.beard) { g.fillStyle = o.beard; g.beginPath(); g.moveTo(-0.13, -0.22); g.quadraticCurveTo(0, -0.5, 0.13, -0.22); g.quadraticCurveTo(0.06, -0.26, 0, -0.25); g.quadraticCurveTo(-0.06, -0.26, -0.13, -0.22); g.fill(); ink(g, 0.014); }
  if (o.glasses) { g.lineWidth = 0.016; g.strokeStyle = INK; for (const s of [-1, 1]) { g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.arc(s * 0.115, -0.03, 0.075, 0, 7); g.fill(); g.stroke(); } g.beginPath(); g.moveTo(-0.04, -0.02); g.lineTo(0.04, -0.02); g.stroke(); }
  if (o.blush) { g.fillStyle = 'rgba(226,100,100,0.4)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 0.2, -0.11, 0.045, 0.03, 0, 0, 7); g.fill(); } }
}
export function headTex(o) {
  return part(1.3, 1.3, 0, g => {
    hairBack(g, o);
    const fr = o.hijab ? [0.27, 0.3] : [RX, RY];
    g.fillStyle = o.skin; g.beginPath(); g.ellipse(0, o.hijab ? -0.03 : 0, fr[0], fr[1], 0, 0, 7); g.fill();
    g.save(); g.beginPath(); g.ellipse(0, 0, fr[0], fr[1], 0, 0, 7); g.clip(); g.fillStyle = shade(o.skin, 0.88); g.beginPath(); g.ellipse(0.2, -0.1, 0.3, 0.45, 0.2, 0, 7); g.ellipse(0.04, -0.02, 0.33, 0.43, 0.2, 0, 7, true); g.fill('evenodd'); g.restore();
    hairFront(g, o); face(g, o);
    g.beginPath(); g.ellipse(0, o.hijab ? -0.03 : 0, fr[0], fr[1], 0, 0, 7); ink(g, 0.03);
  });
}
// ---------- BADAN ----------
function eggPath(g, bw) { g.beginPath(); g.moveTo(-0.14, 0.9); g.bezierCurveTo(-0.3 * bw, 0.84, -0.36 * bw, 0.5, -0.22 * bw, 0.27); g.lineTo(0.22 * bw, 0.27); g.bezierCurveTo(0.36 * bw, 0.5, 0.3 * bw, 0.84, 0.14, 0.9); g.closePath(); }
function bodyTex(o) {
  const bw = (o.bw || 1) * 1.02, T = o.top, B = o.bottom || { kind: 'pants', color: '#1f2a44' };
  return part(1.3, 1.3, 0.65, g => {
    g.translate(0, 0.27); g.scale(1, 1.3); g.translate(0, -0.27);
    eggPath(g, bw); g.fillStyle = T.color; g.fill(); g.save(); eggPath(g, bw); g.clip();
    g.fillStyle = shade(T.color, 0.82); g.beginPath(); g.ellipse(0.32 * bw, 0.55, 0.2 * bw, 0.4, 0, 0, 7); g.fill();
    if (T.pat) pattern(g, T.pat, T.pat2, -0.4, 0.4, 0.3, 0.9);
    if (B.kind === 'pants') { g.fillStyle = B.color; g.beginPath(); g.moveTo(-0.5, 0.2); g.lineTo(-0.5, 0.4); g.quadraticCurveTo(0, 0.32, 0.5, 0.4); g.lineTo(0.5, 0.2); g.fill(); g.strokeStyle = INK; g.lineWidth = 0.016; g.beginPath(); g.moveTo(-0.4, 0.4); g.quadraticCurveTo(0, 0.31, 0.4, 0.4); g.stroke(); }
    g.restore(); eggPath(g, bw); ink(g, 0.026);
    // detail atasan
    const kind = T.kind; g.strokeStyle = INK; g.lineWidth = 0.014;
    if (kind === 'vest' || kind === 'jacket') { g.fillStyle = T.collar || shade(T.color, 1.25); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 0.02, 0.88); g.lineTo(s * 0.13, 0.9); g.lineTo(s * 0.1, 0.8); g.closePath(); g.fill(); g.stroke(); }
      if (kind === 'vest') { g.fillStyle = '#f5f0dd'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(0, 0.76 - i * 0.12, 0.016, 0, 7); g.fill(); ink(g, 0.008); } g.beginPath(); g.moveTo(-0.17 * bw, 0.62); g.lineTo(-0.17 * bw, 0.5); g.lineTo(-0.06 * bw, 0.5); g.lineTo(-0.06 * bw, 0.6); g.stroke(); }
      else { g.beginPath(); g.moveTo(0, 0.88); g.lineTo(0, 0.38); g.stroke(); } }
    else if (kind === 'singlet') { g.beginPath(); g.arc(0, 0.88, 0.1, Math.PI * 1.05, Math.PI * 1.95, true); g.stroke(); }
    else if (kind === 'tee') { g.beginPath(); g.arc(0, 0.9, 0.1, Math.PI * 1.1, Math.PI * 1.9, true); g.stroke(); }
    else if (kind === 'kebaya') { g.beginPath(); g.moveTo(-0.12, 0.89); g.lineTo(0, 0.6); g.lineTo(0.12, 0.89); g.stroke(); }
    // bawahan panjang (sarung / rok / kain)
    if (B.kind === 'long') { const hem = B.hem == null ? 0.1 : B.hem, top = 0.46;
      const sp = () => { g.beginPath(); g.moveTo(-0.27 * bw, top); g.quadraticCurveTo(0, top - 0.06, 0.27 * bw, top); g.lineTo(0.36 * bw, hem + 0.02); g.quadraticCurveTo(0, hem - 0.04, -0.36 * bw, hem + 0.02); g.closePath(); };
      sp(); g.fillStyle = B.color; g.fill(); g.save(); sp(); g.clip(); if (B.pat) pattern(g, B.pat, B.pat2, -0.4, 0.4, hem - 0.05, top); g.fillStyle = 'rgba(0,0,0,0.13)'; g.fillRect(0.12 * bw, 0, 0.3, 1); g.restore(); sp(); ink(g, 0.024);
      g.strokeStyle = INK; g.lineWidth = 0.012; g.beginPath(); g.moveTo(-0.2 * bw, top - 0.03); g.quadraticCurveTo(0, top - 0.09, 0.2 * bw, top - 0.03); g.stroke(); }
  });
}
function limbTex(len, w, col, sleeveCol, sleeveFrac, bow) {
  return part(0.4, len + 0.2, 0, g => { const top = len / 2, bot = -len / 2;
    g.lineCap = 'round'; const p = () => { g.beginPath(); g.moveTo(0, top); g.quadraticCurveTo(bow, 0, 0, bot); };
    p(); g.strokeStyle = INK; g.lineWidth = w + 0.03; g.stroke(); p(); g.strokeStyle = col; g.lineWidth = w; g.stroke();
    if (sleeveCol && sleeveFrac > 0) { const e = top - len * sleeveFrac; const q = () => { g.beginPath(); g.moveTo(0, top); g.lineTo(0, e); }; q(); g.strokeStyle = INK; g.lineWidth = w + 0.07; g.stroke(); q(); g.strokeStyle = sleeveCol; g.lineWidth = w + 0.04; g.stroke(); } });
}
const handTex = skin => part(0.2, 0.2, 0, g => { g.fillStyle = skin; g.beginPath(); g.arc(0, 0, 0.048, 0, 7); g.fill(); ink(g, 0.018); });
const shoeTex = (c, sole) => part(0.4, 0.2, 0, g => { g.fillStyle = c; g.beginPath(); g.ellipse(0.05, 0, 0.115, 0.05, 0, 0, 7); g.fill(); ink(g, 0.018); g.strokeStyle = sole; g.lineWidth = 0.018; g.beginPath(); g.moveTo(-0.04, -0.035); g.lineTo(0.15, -0.025); g.stroke(); });

export function makeChar3(o) {
  const S = o.scale || 1, bw = (o.bw || 1) * 1.02, root = new THREE.Group(), rig = new THREE.Group(); root.add(rig); rig.scale.setScalar(S);
  const AL = 0.36, LL = 0.17, c = { root, rig }; const T = o.top, B = o.bottom || { kind: 'pants', color: '#1f2a44' };
  const mk = (len, x, y, z, arm, bow) => { const up = new THREE.Group(); up.position.set(x, y, z); rig.add(up);
    const col = arm ? o.skin : (B.kind === 'pants' ? B.color : o.skin), w = arm ? 0.042 : (B.kind === 'pants' ? 0.1 : 0.04);
    const sl = arm ? (T.sleeve || 0) : 0, sc = T.color;
    up.add(plane(limbTex(len, w, col, sc, sl, bow), 0.4, len + 0.2, 0, 0, -len / 2));
    const low = new THREE.Group(); low.position.set(0, -len, 0); up.add(low); low.add(plane(limbTex(len, w, col, sc, Math.max(0, sl - 1), bow), 0.4, len + 0.2, 0.001, 0, -len / 2));
    if (arm) low.add(plane(handTex(o.skin), 0.2, 0.2, 0.003, 0, -len)); else low.add(plane(shoeTex(o.shoe || '#f2f0e6', o.sole || '#2a63c8'), 0.4, 0.2, 0.003, 0, -len + 0.005)); return { up, low }; };
  const zl = B.kind === 'long' ? 0.005 : 0.03;
  c.legA = mk(LL, -0.1 * bw, 0.36, zl, 0, 0.012); c.legB = mk(LL, 0.1 * bw, 0.36, zl + 0.001, 0, 0.012);
  c.torso = new THREE.Group(); c.torso.position.set(0, 0.36, 0.02); rig.add(c.torso); c.torso.add(plane(bodyTex(o), 1.3, 1.3, 0, 0, 0.65 - 0.36));
  c.armA = mk(AL, -0.2 * bw, 0.95, 0.04, 1, -0.08); c.armB = mk(AL, 0.2 * bw, 0.95, 0.04, 1, 0.08);
  c.head = new THREE.Group(); c.head.position.set(0, 0.84, 0.06); c.torso.add(c.head); c.head.position.set(0, 1.05 - 0.36, 0.04);
  c.headMesh = plane(headTex(o), 1.3, 1.3, 0, 0, 0.4); c.headMesh.scale.setScalar(1.3); c.head.add(c.headMesh); c.o = o; c.exprCache = { [o.eyes + o.mouth]: c.headMesh.material.map };
  c.setExpr = (eyes, mouth) => { const k = eyes + mouth; if (!c.exprCache[k]) c.exprCache[k] = headTex({ ...o, eyes, mouth }); c.headMesh.material.map = c.exprCache[k]; c.headMesh.material.needsUpdate = true; };
  c.pose = p => { rig.position.y = p.hipY || 0; c.torso.rotation.z = p.lean || 0; c.head.rotation.z = p.tilt || 0;
    for (const [k, v] of [['armA', p.armA], ['armB', p.armB], ['legA', p.legA], ['legB', p.legB]]) if (v) { c[k].up.rotation.z = v[0]; c[k].low.rotation.z = v[1]; } return c; };
  c.hold = (arm, tex, w, h, ox, oy, rot = 0) => { const m = plane(tex, w, h, 0.004, ox, oy); m.rotation.z = rot; c[arm].low.add(m); };
  c.pose({}); return c;
}
