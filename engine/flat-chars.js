// Karakter 2D "boneka kertas": potongan datar bertumpuk (kepala cakram, badan pir, lengan/kaki 2 ruas, FK 2D).
// Tidak ada volume 3D -> tidak bisa menembus badan; urutan layer diatur manual. Hidup di dunia 3D sebagai plane.
import * as THREE from 'three';
export const INK = '#2b1b33';
const PPM = 300;
function part(w, h, draw) {
  const c = document.createElement('canvas'); c.width = Math.ceil(w * PPM); c.height = Math.ceil(h * PPM); const g = c.getContext('2d');
  g.translate(c.width / 2, c.height / 2); g.scale(PPM, -PPM); g.lineCap = g.lineJoin = 'round'; draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const plane = (tex, w, h, z, ox = 0, oy = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); m.position.set(ox, oy, z); m.renderOrder = Math.round(z * 1000); return m; };
const ink = (g, w = 0.017) => { g.lineWidth = w; g.strokeStyle = INK; g.stroke(); };
const shade = c => { const k = new THREE.Color(c); k.multiplyScalar(0.82); return '#' + k.getHexString(); };

function eyes(g, kind, o) {
  g.fillStyle = g.strokeStyle = INK; g.lineWidth = 0.022;
  for (const s of [-1, 1]) { const x = s * 0.108, y = -0.02;
    if (kind === 'dot') { g.beginPath(); g.arc(x, y, 0.026, 0, 7); g.fill(); }
    else if (kind === 'happy') { g.beginPath(); g.arc(x, y - 0.02, 0.05, Math.PI * 1.12, Math.PI * 1.88, true); g.stroke(); }
    else if (kind === 'closed') { g.beginPath(); g.moveTo(x - 0.05, y); g.lineTo(x + 0.05, y); g.stroke(); }
    else if (kind === 'angry') { g.beginPath(); g.moveTo(x - s * 0.05, y + 0.06); g.lineTo(x + s * 0.05, y + 0.015); g.stroke(); g.beginPath(); g.arc(x, y - 0.015, 0.022, 0, 7); g.fill(); }
    else if (kind === 'shock') { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 0.062, 0, 7); g.fill(); ink(g, 0.016); g.fillStyle = INK; g.beginPath(); g.arc(x, y - 0.005, 0.016, 0, 7); g.fill(); }
    else if (kind === 'worry') { g.beginPath(); g.arc(x, y, 0.024, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - s * 0.05, y + 0.06); g.lineTo(x + s * 0.04, y + 0.09); g.stroke(); }
    else if (kind === 'side') { g.beginPath(); g.moveTo(x - 0.05, y); g.lineTo(x + 0.05, y); g.stroke(); g.beginPath(); g.arc(x + 0.03, y - 0.03, 0.016, 0, 7); g.fill(); }
  }
}
function mouth(g, kind) {
  g.strokeStyle = INK; g.lineWidth = 0.02; const y = -0.15;
  if (kind === 'flat') { g.beginPath(); g.moveTo(-0.045, y); g.lineTo(0.045, y); g.stroke(); }
  else if (kind === 'smile') { g.beginPath(); g.arc(0, y + 0.04, 0.06, Math.PI * 1.15, Math.PI * 1.85, true); g.stroke(); g.beginPath(); g.arc(0, y + 0.065, 0.06, Math.PI * 1.15, Math.PI * 1.85, true); }
  else if (kind === 'sad') { g.beginPath(); g.arc(0, y - 0.05, 0.055, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); }
  else if (kind === 'smirk') { g.beginPath(); g.moveTo(-0.045, y); g.quadraticCurveTo(0.02, y - 0.015, 0.065, y + 0.03); g.stroke(); }
  else if (kind === 'o') { g.fillStyle = '#7a2a35'; g.beginPath(); g.ellipse(0, y, 0.032, 0.045, 0, 0, 7); g.fill(); ink(g, 0.016); }
  else if (kind === 'open') { g.fillStyle = '#7a2a35'; g.beginPath(); g.moveTo(-0.06, y + 0.03); g.quadraticCurveTo(0, y - 0.1, 0.06, y + 0.03); g.closePath(); g.fill(); ink(g, 0.016); g.fillStyle = '#e8736a'; g.beginPath(); g.ellipse(0, y - 0.035, 0.025, 0.014, 0, 0, 7); g.fill(); }
  else if (kind === 'wavy') { g.beginPath(); g.moveTo(-0.065, y); for (let i = 1; i <= 4; i++) g.lineTo(-0.065 + i * 0.0325, y + (i % 2 ? -0.017 : 0.017)); g.stroke(); }
}
function headTex(o) {
  const R = 0.3, hs = o.style === 'hijab' ? 0.86 : 1;
  return part(1.0, 1.0, g => {
    const hairC = o.hair || '#2a2220', skin = o.skin;
    if (o.style === 'hijab') { g.fillStyle = o.hijab || '#f4f1ea'; g.beginPath(); g.ellipse(0, -0.02, R * 1.22, R * 1.32, 0, 0, 7); g.fill(); ink(g); }
    if (o.style === 'ponytail') { g.fillStyle = hairC; g.beginPath(); g.ellipse(R * 0.95, -0.02, 0.09, 0.2, -0.35, 0, 7); g.fill(); ink(g); g.fillStyle = '#d9363e'; g.beginPath(); g.ellipse(R * 0.8, 0.2, 0.05, 0.03, 0.5, 0, 7); g.fill(); ink(g, 0.012); }
    if (o.style === 'bun') { g.fillStyle = hairC; g.beginPath(); g.arc(0, R * 1.08 + 0.05, 0.12, 0, 7); g.fill(); ink(g); }
    if (o.style === 'bob') { g.fillStyle = hairC; g.beginPath(); g.roundRect(-R * 1.1, -0.2, R * 2.2, R * 1.35, 0.08); g.fill(); ink(g); }
    if (o.spikesUp) { g.fillStyle = hairC; const n = 11; for (let i = 0; i < n; i++) { const x = -0.27 + i * 0.054, yb = Math.sqrt(Math.max(0, R * R - x * x)) * 0.98, L = 0.17 + 0.17 * Math.abs(Math.sin(i * 2.1)), lean = -x * 0.9; g.beginPath(); g.moveTo(x - 0.034, yb - 0.02); g.lineTo(x + lean * 0.4, yb + L); g.lineTo(x + 0.034, yb - 0.02); g.closePath(); g.fill(); ink(g, 0.012); } }
    // cakram kepala
    const r = R * hs; g.fillStyle = skin; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); ink(g, 0.02);
    g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip(); g.fillStyle = shade(skin); g.beginPath(); g.arc(-0.14, 0.1, r * 1.05, -0.9, 2.3, true); g.arc(0, 0, r, 2.3, -0.9, false); g.fill(); g.restore();
    g.beginPath(); g.arc(0, 0, r, 0, 7); ink(g, 0.02);
    if (o.blush) { g.fillStyle = 'rgba(232,115,106,0.5)'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 0.17, -0.1, 0.045, 0, 7); g.fill(); } }
    // rambut atas
    if (['cap', 'bangs', 'spike', 'ponytail', 'bob', 'bun'].includes(o.style)) { g.fillStyle = hairC; g.beginPath(); const hl = o.style === 'bangs' ? 0.1 : 0.12, a1 = Math.asin(hl / R); g.arc(0, 0, R * 1.04, a1, Math.PI - a1, false);
      const xl = -R * Math.cos(a1), xr = R * Math.cos(a1), n = 8; for (let i = 1; i <= n; i++) g.lineTo(xl + (xr - xl) * i / n, hl + (o.style === 'bangs' || o.style === 'spike' ? (i % 2 ? -0.045 : 0.01) : Math.sin(i * 1.7) * 0.012));
      g.closePath(); g.fill(); ink(g, 0.017);
      if (o.style === 'spike') { for (let i = 0; i < 7; i++) { const x = -0.2 + i * 0.067, yb = Math.sqrt(R * R - x * x) * 0.99; g.beginPath(); g.moveTo(x - 0.03, yb - 0.01); g.lineTo(x + 0.01, yb + 0.1); g.lineTo(x + 0.04, yb - 0.01); g.closePath(); g.fill(); ink(g, 0.012); } } }
    if (o.cap) { g.fillStyle = o.cap; g.beginPath(); g.moveTo(-0.33, 0.1); g.quadraticCurveTo(0, 0.5, 0.33, 0.1); g.lineTo(0.33, 0.07); g.lineTo(-0.33, 0.07); g.closePath(); g.fill(); ink(g, 0.017);
      g.fillStyle = shade(o.cap); g.beginPath(); g.roundRect(-0.36, 0.045, 0.72, 0.06, 0.03); g.fill(); ink(g, 0.014); g.fillStyle = '#e6c43a'; g.beginPath(); g.arc(0, 0.22, 0.035, 0, 7); g.fill(); ink(g, 0.01); }
    if (o.glasses) { g.lineWidth = 0.016; g.strokeStyle = INK; for (const s of [-1, 1]) { g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.arc(s * 0.108, -0.016, 0.075, 0, 7); g.fill(); g.stroke(); } g.beginPath(); g.moveTo(-0.033, -0.01); g.lineTo(0.033, -0.01); g.stroke(); }
    const [e, m] = (o.expr || 'dot:flat').split(':'); eyes(g, e, o); mouth(g, m);
    if (o.stache) { g.fillStyle = '#241a16'; g.beginPath(); g.ellipse(0, -0.1, 0.085, 0.028, 0, 0, 7); g.fill(); ink(g, 0.008); }
    if (o.sweat) { g.fillStyle = '#9fdcff'; for (const [x, y] of [[0.22, 0.12], [-0.25, 0.0]]) { g.beginPath(); g.moveTo(x, y + 0.055); g.quadraticCurveTo(x + 0.04, y - 0.02, x, y - 0.045); g.quadraticCurveTo(x - 0.04, y - 0.02, x, y + 0.055); g.fill(); ink(g, 0.009); } }
  });
}
function torsoTex(o) {
  const bw = o.bw || 1;
  return part(0.7, 0.7, g => {
    const pts = [[0.001, -0.03], [0.14, -0.02], [0.205, 0.06], [0.215, 0.16], [0.19, 0.27], [0.14, 0.37], [0.1, 0.45], [0.085, 0.5], [0.001, 0.52]].map(([x, y]) => [x * bw, y - 0.26]);
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); for (const p of pts.slice().reverse()) g.lineTo(-p[0], p[1]); g.closePath();
    g.fillStyle = o.shirt || '#f4f1ea'; g.fill(); ink(g, 0.018);
    g.save(); g.clip(); g.fillStyle = shade(o.shirt || '#f4f1ea'); g.beginPath(); g.rect(0.04 * bw, -0.4, 0.4, 1); g.fill(); g.restore(); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); for (const p of pts.slice().reverse()) g.lineTo(-p[0], p[1]); g.closePath(); ink(g, 0.018);
    g.beginPath(); g.moveTo(-0.06, 0.26); g.lineTo(0, 0.17); g.lineTo(0.06, 0.26); ink(g, 0.014);
    if (o.tie) { g.fillStyle = o.tie; g.beginPath(); g.moveTo(-0.018, 0.18); g.lineTo(0.018, 0.18); g.lineTo(0.026, 0.02); g.lineTo(0, -0.02); g.lineTo(-0.026, 0.02); g.closePath(); g.fill(); ink(g, 0.01); }
    else { g.fillStyle = INK; g.beginPath(); g.arc(0, -0.08, 0.012, 0, 7); g.fill(); }
    if (o.badge) { g.fillStyle = o.badge; g.fillRect(0.07, 0.04, 0.06, 0.04); g.lineWidth = 0.008; g.strokeRect(0.07, 0.04, 0.06, 0.04); }
  });
}
function skirtTex(o) { return part(0.8, 0.4, g => { g.fillStyle = o.skirtColor || '#8d93a0'; g.beginPath(); g.moveTo(-0.17, 0.12); g.lineTo(0.17, 0.12); g.lineTo(0.3, -0.14); g.lineTo(-0.3, -0.14); g.closePath(); g.fill(); ink(g, 0.017); }); }
function limbTex(len, color, endKind, skin, w = 0.075) {
  const H = len + 0.2;
  return part(0.4, H, g => {
    const top = H / 2 - 0.1, bot = top - len;
    g.fillStyle = color; g.beginPath(); g.roundRect(-w / 2, bot, w, len + 0.0, w / 2); g.fill(); ink(g, 0.016);
    if (endKind === 'hand') { g.fillStyle = skin; g.beginPath(); g.arc(0, bot, 0.058, 0, 7); g.fill(); ink(g, 0.015); }
    if (endKind === 'shoe') { g.fillStyle = color; }
  });
}
function shoeTex(color) { return part(0.4, 0.2, g => { g.fillStyle = color; g.beginPath(); g.ellipse(0.04, 0, 0.1, 0.055, 0, 0, 7); g.fill(); ink(g, 0.015); }); }

export function makeFlat(o) {
  const S = o.scale || 1, bw = o.bw || 1, root = new THREE.Group(), rig = new THREE.Group(); root.add(rig); rig.scale.setScalar(S);
  const skin = o.skin, shirt = o.shirt || '#f4f1ea', pants = o.skirt ? skin : (o.pants || '#8d93a0');
  const AL = 0.27, LL = 0.25; const c = { root, rig };
  const limb = (len, color, end, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); rig.add(g);
    const up = plane(limbTex(len, color, 'none', skin), 0.4, len + 0.2, 0, 0, -len / 2); g.add(up);
    const low = new THREE.Group(); low.position.set(0, -len, 0); g.add(low); low.add(plane(limbTex(len, color, end, skin), 0.4, len + 0.2, 0.001, 0, -len / 2)); if (end === 'shoe') low.add(plane(shoeTex(o.shoe || '#3a2a2a'), 0.4, 0.2, 0.002, 0.0, -len)); const j = { up: g, low }; return j; };
  const zf = o.zf || {};
  c.legA = limb(LL, pants, 'shoe', -0.09 * bw, 0.5, 0.01); c.legB = limb(LL, pants, 'shoe', 0.09 * bw, 0.5, 0.012);
  c.armA = limb(AL, shirt, 'hand', -0.17 * bw, 0.9, zf.armA ?? 0.03); c.armB = limb(AL, shirt, 'hand', 0.17 * bw, 0.9, zf.armB ?? 0.03);
  c.torso = new THREE.Group(); c.torso.position.set(0, 0.5, 0.02); rig.add(c.torso);
  c.torso.add(plane(torsoTex(o), 0.7, 0.7, 0, 0, 0.26 + 0.0));
  if (o.skirt) c.torso.add(plane(skirtTex(o), 0.8, 0.4, 0.001, 0, 0.0));
  c.head = new THREE.Group(); c.head.position.set(0, 0.74, 0.05); c.torso.add(c.head); c.head.add(plane(headTex(o), 1.0, 1.0, 0));
  // rig mengikuti tubuh agar hip bob ikut
  c.pose = p => {
    rig.position.y = p.hipY || 0; c.torso.rotation.z = p.lean || 0; c.head.rotation.z = p.tilt || 0;
    for (const [k, v] of [['armA', p.armA], ['armB', p.armB], ['legA', p.legA], ['legB', p.legB]]) if (v) { c[k].up.rotation.z = v[0]; c[k].low.rotation.z = v[1]; }
    if (p.front) { for (const k of p.front) c[k].up.position.z = 0.07; }
    return c; };
  c.pose({});
  return c;
}
export const CAST2 = {
  bagas: { skin: '#d99a68', hair: '#1f1a1a', style: 'cap', bw: 1.25, scale: 1.04, tie: '#c0392b', spikesUp: true },
  slamet: { skin: '#bf8454', hair: '#22335a', style: 'none', cap: '#22335a', stache: true, shirt: '#2c3f6b', pants: '#2c3f6b', bw: 1.12, scale: 1.04, badge: '#e6c43a', shoe: '#1f1a1f' },
  ratna: { skin: '#f0b98d', hair: '#1f1a1a', style: 'bun', glasses: true, shirt: '#3f8f8a', skirt: true, skirtColor: '#3a3a45', scale: 1.1, bw: 1.05, shoe: '#2a2228' },
  raka: { skin: '#f0b98d', hair: '#4a2c1a', style: 'cap' },
  dito: { skin: '#f0b98d', hair: '#3b2a1d', style: 'cap', glasses: true, bw: 0.9, scale: 0.95 },
  sinta: { blush: true, skin: '#f3c39b', hair: '#2b1b1b', style: 'ponytail', skirt: true, badge: '#c0392b', scale: 0.97, skirtColor: '#8d93a0' },
  siti: { blush: true, skin: '#e8b48a', style: 'hijab', hijab: '#f4f1ea', skirt: true, scale: 0.97, skirtColor: '#8d93a0' },
  budi: { skin: '#e2a676', hair: '#2a2220', style: 'bangs', bw: 1.1, scale: 0.96 },
  rina: { blush: true, skin: '#c98a5c', hair: '#1f1a1a', style: 'bob', skirt: true, badge: '#c0392b', scale: 0.96, skirtColor: '#8d93a0' },
  anto: { skin: '#cf9460', hair: '#2a2220', style: 'spike', bw: 0.95, scale: 0.98 },
};
