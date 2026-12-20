// Karakter 2D gaya referensi sumur: kepala cakram, badan gemuk berkancing, tangan & kaki GARIS tipis, tangan/sepatu mungil.
import * as THREE from 'three';
export const INK = '#2b1b33';
const PPM = 520;
function part(w, h, draw) { const c = document.createElement('canvas'); c.width = Math.ceil(w * PPM); c.height = Math.ceil(h * PPM); const g = c.getContext('2d'); g.translate(c.width / 2, c.height / 2); g.scale(PPM, -PPM); g.lineCap = g.lineJoin = 'round'; draw(g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const plane = (tex, w, h, z, ox = 0, oy = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); m.position.set(ox, oy, z); m.renderOrder = Math.round(z * 1000); return m; };
const ink = (g, w = 0.017) => { g.lineWidth = w; g.strokeStyle = INK; g.stroke(); };
const shade = (c, k = 0.8) => { const q = new THREE.Color(c); q.multiplyScalar(k); return '#' + q.getHexString(); };

function face(g, o) {
  const [e, m] = (o.expr || 'happy:smile').split(':'); g.fillStyle = g.strokeStyle = INK; g.lineWidth = 0.02;
  for (const s of [-1, 1]) { const x = s * 0.1, y = -0.01;
    if (e === 'happy') { g.beginPath(); g.arc(x, y - 0.015, 0.045, Math.PI * 1.1, Math.PI * 1.9, true); g.stroke(); }
    else if (e === 'dot') { g.beginPath(); g.arc(x, y, 0.024, 0, 7); g.fill(); }
    else if (e === 'lid') { g.beginPath(); g.moveTo(x - 0.05, y + 0.012); g.lineTo(x + 0.05, y + 0.012); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x, y - 0.02, 0.022, 0, Math.PI); g.fill(); }
    else if (e === 'closed') { g.beginPath(); g.moveTo(x - 0.05, y); g.lineTo(x + 0.05, y); g.stroke(); }
    else if (e === 'angry') { g.beginPath(); g.moveTo(x - s * 0.05, y + 0.06); g.lineTo(x + s * 0.05, y + 0.02); g.stroke(); g.beginPath(); g.arc(x, y - 0.02, 0.02, 0, 7); g.fill(); }
    else if (e === 'wide') { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 0.055, 0, 7); g.fill(); ink(g, 0.014); g.fillStyle = INK; g.beginPath(); g.arc(x, y, 0.016, 0, 7); g.fill(); } }
  g.strokeStyle = INK; g.lineWidth = 0.02; const y = -0.14;
  if (m === 'smile') { g.beginPath(); g.arc(0, y + 0.07, 0.07, Math.PI * 1.15, Math.PI * 1.85, true); g.stroke(); }
  else if (m === 'grin') { g.fillStyle = '#7a2a35'; g.beginPath(); g.moveTo(-0.09, y + 0.03); g.quadraticCurveTo(0, y - 0.13, 0.09, y + 0.03); g.closePath(); g.fill(); ink(g, 0.014); g.fillStyle = '#fff'; g.fillRect(-0.06, y + 0.015, 0.12, 0.02); }
  else if (m === 'sad') { g.beginPath(); g.arc(0, y - 0.05, 0.055, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); }
  else if (m === 'flat') { g.beginPath(); g.moveTo(-0.05, y); g.lineTo(0.05, y); g.stroke(); }
  else if (m === 'o') { g.fillStyle = '#7a2a35'; g.beginPath(); g.ellipse(0, y, 0.03, 0.04, 0, 0, 7); g.fill(); ink(g, 0.014); }
}
export function headTex(o) {
  const R = 0.3;
  return part(1.0, 1.1, g => {
    if (o.back) o.back(g);
    g.fillStyle = o.skin; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); ink(g, 0.02);
    g.save(); g.beginPath(); g.arc(0, 0, R, 0, 7); g.clip(); g.fillStyle = shade(o.skin, 0.84); g.beginPath(); g.arc(-0.15, 0.1, R * 1.05, -0.9, 2.3, true); g.arc(0, 0, R, 2.3, -0.9, false); g.fill(); g.restore();
    g.beginPath(); g.arc(0, 0, R, 0, 7); ink(g, 0.02);
    if (o.blush) { g.fillStyle = 'rgba(232,115,106,0.45)'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 0.17, -0.08, 0.04, 0, 7); g.fill(); } }
    face(g, o);
    if (o.front) o.front(g);
  });
}
function bodyTex(o) {
  return part(0.8, 0.7, g => {
    const bw = o.bw || 1, pts = [[0.001, -0.03], [0.14, -0.02], [0.215, 0.06], [0.235, 0.16], [0.21, 0.27], [0.15, 0.37], [0.1, 0.45], [0.085, 0.5], [0.001, 0.52]].map(([x, y]) => [x * bw, y - 0.26]);
    const path = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); for (const p of pts.slice().reverse()) g.lineTo(-p[0], p[1]); g.closePath(); };
    path(); g.fillStyle = o.shirt; g.fill(); g.save(); g.clip(); g.fillStyle = shade(o.shirt, 0.8); g.beginPath(); g.rect(0.05 * bw, -0.4, 0.5, 1); g.fill();
    if (o.pat) o.pat(g); g.restore(); path(); ink(g, 0.018);
    if (o.shorts) { g.fillStyle = o.shorts; g.beginPath(); g.moveTo(-0.14 * bw, -0.26); g.lineTo(0.14 * bw, -0.26); g.lineTo(0.15 * bw, -0.17); g.lineTo(-0.15 * bw, -0.17); g.closePath(); g.fill(); ink(g, 0.014); }
    if (!o.noButtons) { g.fillStyle = '#f5ecd2'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(0.0, 0.17 - i * 0.12, 0.014, 0, 7); g.fill(); ink(g, 0.007); } g.beginPath(); g.moveTo(-0.05, 0.25); g.lineTo(0, 0.19); g.lineTo(0.05, 0.25); ink(g, 0.012); }
    if (o.apron) { g.fillStyle = o.apron; g.beginPath(); g.moveTo(-0.12, 0.05); g.lineTo(0.12, 0.05); g.lineTo(0.17, -0.22); g.lineTo(-0.17, -0.22); g.closePath(); g.fill(); ink(g, 0.014); }
  });
}
const lineLimb = (len, w = 0.024) => part(0.3, len + 0.16, g => { const top = (len + 0.16) / 2 - 0.08; g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); g.moveTo(0, top); g.lineTo(0, top - len); g.stroke(); });
const handTex = skin => part(0.2, 0.2, g => { g.fillStyle = skin; g.beginPath(); g.arc(0, 0, 0.04, 0, 7); g.fill(); ink(g, 0.012); });
const shoeTex = c => part(0.34, 0.16, g => { g.fillStyle = c; g.beginPath(); g.ellipse(0.05, 0, 0.085, 0.035, 0, 0, 7); g.fill(); ink(g, 0.012); });

export function makeChar2(o) {
  const S = o.scale || 1, bw = o.bw || 1, root = new THREE.Group(), rig = new THREE.Group(); root.add(rig); rig.scale.setScalar(S);
  const AL = 0.26, LL = 0.32, c = { root, rig, props: {} };
  const mkLimb = (len, x, y, z, end) => { const up = new THREE.Group(); up.position.set(x, y, z); rig.add(up); up.add(plane(lineLimb(len), 0.3, len + 0.16, 0, 0, -len / 2));
    const low = new THREE.Group(); low.position.set(0, -len, 0); up.add(low); low.add(plane(lineLimb(len), 0.3, len + 0.16, 0.001, 0, -len / 2));
    if (end === 'hand') low.add(plane(handTex(o.skin), 0.2, 0.2, 0.003, 0, -len)); else low.add(plane(shoeTex(o.shoe || '#f1efe6'), 0.34, 0.16, 0.003, 0, -len + 0.01)); return { up, low }; };
  c.legA = mkLimb(LL, -0.07 * bw, 0.34, 0.01, 'shoe'); c.legB = mkLimb(LL, 0.07 * bw, 0.34, 0.012, 'shoe');
  c.armA = mkLimb(AL, -0.2 * bw, 0.82, 0.03, 'hand'); c.armB = mkLimb(AL, 0.2 * bw, 0.82, 0.03, 'hand');
  c.torso = new THREE.Group(); c.torso.position.set(0, 0.34, 0.02); rig.add(c.torso); c.torso.add(plane(bodyTex(o), 0.8, 0.7, 0, 0, 0.26 + 0.0));
  c.head = new THREE.Group(); c.head.position.set(0, 0.74, 0.05); c.torso.add(c.head); c.headMesh = plane(headTex(o), 1.0, 1.1, 0); c.head.add(c.headMesh); c.o = o; c.exprCache = {}; c.expr = o.expr; c.exprCache[o.expr || 'happy:smile'] = c.headMesh.material.map;
  c.setExpr = e => { if (c.expr === e) return; c.expr = e; if (!c.exprCache[e]) c.exprCache[e] = headTex({ ...o, expr: e }); c.headMesh.material.map = c.exprCache[e]; c.headMesh.material.needsUpdate = true; };
  c.pose = p => { rig.position.y = p.hipY || 0; c.torso.rotation.z = p.lean || 0; c.head.rotation.z = p.tilt || 0;
    for (const [k, v] of [['armA', p.armA], ['armB', p.armB], ['legA', p.legA], ['legB', p.legB]]) if (v) { c[k].up.rotation.z = v[0]; c[k].low.rotation.z = v[1]; } return c; };
  c.hold = (arm, tex, w, h, ox, oy, rot = 0) => { const m = plane(tex, w, h, 0.004, ox, oy); m.rotation.z = rot; c[arm].low.add(m); };
  c.pose({}); return c;
}
export const propTex = {
  hoe: () => part(0.8, 1.2, g => { g.strokeStyle = '#7b5230'; g.lineWidth = 0.035; g.beginPath(); g.moveTo(0, -0.5); g.lineTo(0, 0.5); g.stroke(); g.fillStyle = '#9aa0aa'; g.beginPath(); g.moveTo(-0.02, 0.5); g.lineTo(0.2, 0.46); g.lineTo(0.2, 0.34); g.lineTo(-0.02, 0.38); g.closePath(); g.fill(); ink(g, 0.012); }),
  cane: () => part(0.4, 1.0, g => { g.strokeStyle = '#7b5230'; g.lineWidth = 0.03; g.beginPath(); g.moveTo(0, -0.45); g.lineTo(0, 0.38); g.arc(0.07, 0.38, 0.07, Math.PI, 0, true); g.stroke(); }),
  bucket: () => part(0.4, 0.4, g => { g.fillStyle = '#2f6fa8'; g.beginPath(); g.moveTo(-0.12, 0.1); g.lineTo(0.12, 0.1); g.lineTo(0.09, -0.12); g.lineTo(-0.09, -0.12); g.closePath(); g.fill(); ink(g, 0.014); g.beginPath(); g.arc(0, 0.1, 0.12, Math.PI, 0); ink(g, 0.01); }),
  hammer: () => part(0.6, 0.8, g => { g.strokeStyle = '#7b5230'; g.lineWidth = 0.03; g.beginPath(); g.moveTo(0, -0.3); g.lineTo(0, 0.2); g.stroke(); g.fillStyle = '#8b8f99'; g.fillRect(-0.12, 0.17, 0.24, 0.1); g.lineWidth = 0.012; g.strokeStyle = INK; g.strokeRect(-0.12, 0.17, 0.24, 0.1); }),
};
// ---- topi & rambut sebagai fungsi gambar ----
export const caping = g => { g.fillStyle = '#e3c26b'; g.beginPath(); g.moveTo(-0.46, 0.14); g.lineTo(0, 0.5); g.lineTo(0.46, 0.14); g.quadraticCurveTo(0, 0.2, -0.46, 0.14); g.closePath(); g.fill(); ink(g, 0.017); g.strokeStyle = 'rgba(120,80,20,0.5)'; g.lineWidth = 0.008; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(-0.46 + i * 0.153, 0.15); g.lineTo(0, 0.5); g.stroke(); } };
export const peci = c => g => { g.fillStyle = c; g.beginPath(); g.roundRect(-0.22, 0.22, 0.44, 0.17, 0.04); g.fill(); ink(g, 0.016); };
export const helm = g => { g.fillStyle = '#f2c230'; g.beginPath(); g.arc(0, 0.1, 0.32, Math.PI, 0); g.closePath(); g.fill(); ink(g, 0.017); g.fillStyle = '#d9a91c'; g.fillRect(-0.36, 0.08, 0.72, 0.05); g.lineWidth = 0.012; g.strokeStyle = INK; g.strokeRect(-0.36, 0.08, 0.72, 0.05); };
export const bun = c => g => { g.fillStyle = c; g.beginPath(); g.arc(0, 0.36, 0.11, 0, 7); g.fill(); ink(g, 0.016); };
export const hairTop = (c, hl = 0.1) => g => { g.fillStyle = c; g.beginPath(); const a1 = Math.asin(hl / 0.3); g.arc(0, 0, 0.31, a1, Math.PI - a1, false); g.lineTo(0.3, hl); g.lineTo(-0.3, hl); g.closePath(); g.fill(); ink(g, 0.016); };
export const beard = c => g => { g.fillStyle = c; g.beginPath(); g.moveTo(-0.08, -0.2); g.quadraticCurveTo(0, -0.4, 0.08, -0.2); g.quadraticCurveTo(0, -0.23, -0.08, -0.2); g.fill(); ink(g, 0.01); };
export const stache = c => g => { g.fillStyle = c; g.beginPath(); g.ellipse(0, -0.09, 0.08, 0.025, 0, 0, 7); g.fill(); ink(g, 0.008); };
export const glasses = g => { g.lineWidth = 0.014; g.strokeStyle = INK; for (const s of [-1, 1]) { g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.arc(s * 0.1, -0.01, 0.06, 0, 7); g.fill(); g.stroke(); } g.beginPath(); g.moveTo(-0.04, 0); g.lineTo(0.04, 0); g.stroke(); };
