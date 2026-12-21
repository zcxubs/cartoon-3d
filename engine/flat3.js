// Karakter 2D gaya referensi "ngobrol" (diukur dari screenshot): kepala besar berhelm rambut, alis bar tebal,
// badan telur, tangan mie melengkung ke luar. Satuan: 1 = ~500px screenshot, kaki di y=0, kepala atas ~2.32.
import * as THREE from 'three';
import { TRACE } from './flat3-trace.js';
import { BODY } from './flat3-body.js'
// telur mulus simetris (parametrik), bukan titik hasil trace yang bergelombang
const EGG = (() => { const out = [], N = 20; const hw = u => 0.5 * Math.pow(Math.max(0, 1 - Math.pow(2 * u - 1, 2)), 0.5) * (1.06 - 0.12 * u); const us = []; for (let i = 0; i <= N; i++) us.push(0.5 - 0.5 * Math.cos(Math.PI * i / N)); const L = us.slice(1, -1).map(u => [-hw(u), u]).reverse(); const R = us.slice(1, -1).map(u => [hw(u), u]); return [[-0.2, 1], [0.2, 1], ...R.reverse(), [0.2, 0], [-0.2, 0], ...L.reverse()].length ? [[-0.22, 0.995], [0.22, 0.995], ...us.slice(1, -1).reverse().map(u => [hw(u), u]), [0.22, 0.005], [-0.22, 0.005], ...us.slice(1, -1).map(u => [-hw(u), u])] : out; })();;
export const INK = '#0d0b14';
const PPM = 640;
function warpCanvas(c, A, seed) { const g = c.getContext('2d'), W = c.width, H = c.height, src = g.getImageData(0, 0, W, H), d = src.data, out = g.createImageData(W, H), o = out.data;
  const r = i => { const x = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453; return x - Math.floor(x); }; const P = [r(1) * 6.28, r(2) * 6.28, r(3) * 6.28, r(4) * 6.28, r(5) * 6.28, r(6) * 6.28];
  const a = A * PPM, L1 = 1.1 * PPM, L2 = 0.55 * PPM;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const sx = x + a * (Math.sin(y / L1 * 6.283 + P[0]) + 0.55 * Math.sin(y / L2 * 6.283 + P[1]) + 0.5 * Math.sin(x / L1 * 6.283 + P[2]));
    const sy = y + a * (Math.sin(x / L1 * 6.283 + P[3]) + 0.55 * Math.sin(x / L2 * 6.283 + P[4]) + 0.5 * Math.sin(y / L1 * 6.283 + P[5]));
    const x0 = Math.floor(sx), y0 = Math.floor(sy), fx = sx - x0, fy = sy - y0; if (x0 < 0 || y0 < 0 || x0 >= W - 1 || y0 >= H - 1) continue;
    let R = 0, G = 0, B = 0, Al = 0;
    for (const [dx, dy, w] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) { const k = ((y0 + dy) * W + x0 + dx) * 4, al = d[k + 3] * w; R += d[k] * al; G += d[k + 1] * al; B += d[k + 2] * al; Al += al; }
    const k = (y * W + x) * 4; if (Al > 0) { o[k] = R / Al; o[k + 1] = G / Al; o[k + 2] = B / Al; o[k + 3] = Al; } }
  g.putImageData(out, 0, 0); }
function part(w, h, cy, draw, warp) { const c = document.createElement('canvas'); c.width = Math.ceil(w * PPM); c.height = Math.ceil(h * PPM); const g = c.getContext('2d'); g.translate(c.width / 2, c.height / 2); g.scale(PPM, -PPM); g.translate(0, -cy); g.lineCap = g.lineJoin = 'round'; draw(g); if (warp) { g.setTransform(1, 0, 0, 1, 0, 0); warpCanvas(c, warp[0], warp[1]); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const plane = (tex, w, h, z, ox = 0, oy = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); m.position.set(ox, oy, z); m.renderOrder = Math.round(z * 1000); return m; };
const ink = (g, w = 0.03) => { g.lineWidth = w; g.strokeStyle = INK; g.stroke(); };
const shade = (c, k = 0.8) => { const q = new THREE.Color(c); q.multiplyScalar(k); return '#' + q.getHexString(); };
const rp = (g, p, r) => { const n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; g.beginPath(); const s = m(p[n - 1], p[0]); g.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const q = m(p[i], p[(i + 1) % n]); g.arcTo(p[i][0], p[i][1], q[0], q[1], r); } g.closePath(); };

// --- kepala hasil trace titik dari referensi (tokoh kiri), koordinat lokal kepala ---
const px2 = (x, y) => [(x - 245) / 500, (243 - y) / 500];
const TR_HAIR = [[250,22],[330,35],[400,75],[445,135],[462,200],[458,260],[445,298],[428,306],[425,360],[400,420],[355,455],[300,470],[250,472],[195,465],[145,440],[105,395],[80,340],[74,306],[45,303],[30,285],[28,240],[36,185],[58,130],[95,85],[150,45],[200,27]].map(p => px2(...p));
const TR_SKIN = [[78,270],[90,225],[115,195],[160,175],[250,165],[335,170],[395,195],[428,235],[432,290],[425,360],[400,420],[355,455],[300,470],[250,472],[195,465],[145,440],[105,395],[80,340],[74,306]].map(p => px2(...p));
function spline(g, P, closed = true) { const n = P.length; g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let i = 0; i < (closed ? n : n - 1); i++) { const p0 = closed ? P[(i - 1 + n) % n] : P[Math.max(0, i - 1)], p1 = P[i], p2 = closed ? P[(i + 1) % n] : P[i + 1], p3 = closed ? P[(i + 2) % n] : P[Math.min(n - 1, i + 2)]; g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]); } if (closed) g.closePath(); }

// --- fitur wajah hasil trace titik dari zoom referensi (koordinat zoom -> lokal kepala) ---
const zp = (x, y) => [(26 + (x - 572) / 2.5) / 500, (-83 - (y - 1347) / 2.5) / 500];
const ZP = a => a.map(p => zp(...p));
const TR_BROW_L = ZP([[338,990],[420,975],[520,980],[552,992],[545,1020],[480,1030],[400,1033],[345,1015]]);
const TR_BROW_R = ZP([[570,985],[640,975],[740,978],[775,990],[765,1010],[700,1027],[620,1032],[580,1030]]);
const TR_EYE_L = ZP([[360,1232],[400,1195],[445,1182],[490,1195],[518,1232]]);
const TR_EYE_R = ZP([[605,1235],[650,1195],[695,1182],[740,1195],[765,1232]]);
const TR_STACHE = ZP([[425,1348],[445,1322],[490,1305],[545,1298],[575,1312],[605,1302],[660,1305],[705,1320],[722,1345],[700,1370],[655,1378],[605,1360],[572,1352],[540,1365],[490,1375],[445,1372]]);
const TR_HATCH = [[[467,1322],[452,1368]],[[505,1318],[495,1366]],[[541,1320],[538,1362]],[[605,1320],[612,1365]],[[645,1320],[653,1366]],[[680,1325],[692,1368]]].map(l => ZP(l));
const TR_MOUTH = ZP([[617,1390],[650,1405],[668,1440],[655,1478],[620,1492],[585,1478],[568,1440],[582,1405]]);
const TR_STRANDS = [[[285,683],[283,760],[280,845]],[[312,690],[430,712],[455,790],[452,905]],[[440,695],[545,722],[590,800],[596,930]],[[580,695],[665,738],[712,815],[732,932]],[[780,722],[840,790],[878,932]]].map(l => ZP(l));
const fringeY = x => 0.16 - 0.1 * (x / 0.33) ** 2;

// ---------- KEPALA (origin = tengah kepala) ----------
function hairSil(g) { g.beginPath(); g.moveTo(-0.43, -0.1); g.lineTo(-0.43, 0.03); g.ellipse(0, 0.03, 0.43, 0.42, 0, Math.PI, 0, true); g.lineTo(0.43, -0.1); g.quadraticCurveTo(0.43, -0.15, 0.37, -0.15); g.lineTo(-0.37, -0.15); g.quadraticCurveTo(-0.43, -0.15, -0.43, -0.1); g.closePath(); }
export function headTex(o) {
  const h = o.hair || { color: '#0d0b14' };
  return part(1.3, 1.3, 0, g => {
    if (o.bun) { g.fillStyle = h.color; g.beginPath(); g.ellipse(0.0, 0.5, 0.17, 0.15, 0, 0, 7); g.fill(); ink(g, 0.03); }
    g.fillStyle = h.color; if (o.traceHead) spline(g, TR_HAIR); else hairSil(g); g.fill();
    if (o.spiky) { g.save(); g.lineJoin = 'round'; g.fillStyle = h.color; const sp = [[166, 0.58], [146, 0.66], [124, 0.62], [102, 0.70], [80, 0.66], [58, 0.70], [36, 0.62], [16, 0.56]];
      for (const [d, r1] of sp) { const a = d * Math.PI / 180, nx = Math.cos(a), ny = Math.sin(a), tx = -ny, ty = nx, w = 0.11, r0 = 0.33, cy = 0.0, k = 0.05;
        g.beginPath(); g.moveTo(nx * r0 + tx * w, cy + ny * r0 + ty * w); g.quadraticCurveTo(nx * (r1 * 0.8) + tx * w * 0.45, cy + ny * (r1 * 0.8) + ty * w * 0.45, nx * r1 + tx * k, cy + ny * r1 + ty * k); g.quadraticCurveTo(nx * (r1 * 0.8) - tx * w * 0.55, cy + ny * (r1 * 0.8) - ty * w * 0.55, nx * r0 - tx * w, cy + ny * r0 - ty * w); g.closePath(); g.fill(); }
      g.restore(); }
    // wajah
    const facePath = () => { if (o.traceHead) spline(g, TRACE.skin); else { g.beginPath(); g.ellipse(0, -0.12, 0.37, 0.355, 0, 0, 7); } };
    g.save(); if (!o.traceHead) { g.beginPath(); g.moveTo(-0.6, fringeY(-0.6)); for (let x = -0.6; x <= 0.6; x += 0.04) g.lineTo(x, fringeY(x)); g.lineTo(0.6, -0.7); g.lineTo(-0.6, -0.7); g.closePath(); g.clip(); }
    facePath(); ink(g, 0.125);
    const gr = g.createLinearGradient(-0.2, 0.2, 0.25, -0.45); gr.addColorStop(0, shade(o.skin, 1.08)); gr.addColorStop(1, shade(o.skin, 0.86)); g.fillStyle = gr; facePath(); g.fill();
    g.save(); facePath(); g.clip(); { const rg = g.createRadialGradient(0.3, -0.35, 0.05, 0.3, -0.35, 0.5); rg.addColorStop(0, 'rgba(10,12,50,0.2)'); rg.addColorStop(1, 'rgba(10,12,50,0)'); g.fillStyle = rg; g.fillRect(-0.5, -0.6, 1, 1); } g.restore();
    g.restore();
    // garis helai
    if (o.traceHead) { g.strokeStyle = 'rgba(170,168,185,0.6)'; g.lineWidth = 0.013; for (const P of TR_STRANDS) { spline(g, P, false); g.stroke(); } } else { g.strokeStyle = 'rgba(235,235,245,0.38)'; g.lineWidth = 0.011; for (let i = 0; i < 6; i++) { const x0 = -0.2 + i * 0.075; g.beginPath(); g.moveTo(x0, 0.42 - Math.abs(x0) * 0.2); g.quadraticCurveTo(x0 + 0.01, 0.3, x0 + 0.075, fringeY(x0 + 0.075) + 0.012); g.stroke(); } }
    // fitur wajah sedikit bergeser ke kanan (pandangan 3/4)
    g.save();
    if (o.traceHead) { const Hs = TRACE.holes.slice().sort((p, q) => p.bbox[1] - q.bbox[1]); // mata kiri/kanan, kumis, mulut (urut dari atas)
      const eyes = Hs.slice(0, 2).sort((p, q) => p.bbox[0] - q.bbox[0]), stache = Hs[2], mouth = Hs[3];
      g.fillStyle = INK; if (o.eyes === 'happy') for (const E of eyes) { spline(g, E.pts); g.fill(); }
      if (o.stache) { spline(g, stache.pts); g.fillStyle = INK; g.fill(); g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 0.011; for (const l of TR_HATCH) { g.beginPath(); g.moveTo(l[0][0], l[0][1]); g.lineTo(l[1][0], l[1][1]); g.stroke(); } }
      if (o.mouth === 'o') { spline(g, mouth.pts); g.fillStyle = INK; g.fill(); const cx = mouth.pts.reduce((a, p) => a + p[0], 0) / mouth.pts.length, cy = mouth.pts.reduce((a, p) => a + p[1], 0) / mouth.pts.length; g.fillStyle = '#5a0f22'; g.beginPath(); g.ellipse(cx, cy, 0.03, 0.04, 0, 0, 7); g.fill(); } }
    if (!o.traceHead) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 0.035, 0.086 + (o.browTilt || 0) * s * 0.0); g.lineTo(s * (o.traceHead ? 0.16 : 0.19), 0.076 - (o.browTilt || 0) * 0.03); g.stroke(); }
    // mata
    const e = o.eyes || 'dot'; for (const s of [-1, 1]) { const x = s * 0.105;
      if (e === 'dot') { g.fillStyle = INK; g.beginPath(); g.ellipse(x, -0.085, 0.029, 0.047, 0, 0, 7); g.fill(); }
      else if (e === 'happy' && !o.traceHead) { g.lineWidth = 0.028; g.beginPath(); g.arc(x, -0.09, o.traceHead ? 0.062 : 0.048, Math.PI * 0.08, Math.PI * 0.92, false); g.stroke(); }
      else if (e === 'wide') { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, -0.08, 0.05, 0.062, 0, 0, 7); g.fill(); ink(g, 0.016); g.fillStyle = INK; g.beginPath(); g.arc(x, -0.08, 0.02, 0, 7); g.fill(); } }
    // kumis (pita hitam dengan garis putih)
    if (o.stache && !o.traceHead) { g.fillStyle = INK; g.beginPath(); g.roundRect(-0.125, -0.205, 0.25, 0.07, 0.034); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 0.009; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 0.028 - 0.005, -0.153); g.lineTo(i * 0.028 + 0.007, -0.188); g.stroke(); } }
    const m = o.mouth || 'smile', my = o.stache ? -0.25 : -0.235;
    if (m === 'smile') { g.strokeStyle = INK; g.lineWidth = 0.036; g.beginPath(); g.arc(0, my + 0.07, 0.075, Math.PI * 1.2, Math.PI * 1.8, false); g.stroke(); }
    else if (m === 'o' && !o.traceHead) { g.fillStyle = '#6e1f2a'; g.beginPath(); g.ellipse(0, my, 0.026, 0.036, 0, 0, 7); g.fill(); ink(g, 0.02); }
    else if (m === 'grin') { g.fillStyle = '#6e1f2a'; g.beginPath(); g.moveTo(-0.1, my + 0.05); g.quadraticCurveTo(0, my - 0.15, 0.1, my + 0.05); g.closePath(); g.fill(); ink(g, 0.022); }
    else if (m === 'flat') { g.strokeStyle = INK; g.lineWidth = 0.034; g.beginPath(); g.moveTo(-0.05, my); g.lineTo(0.05, my); g.stroke(); }
    g.restore();
  }, [o.traceHead ? 0 : 0.007, o.seed || 1]);
}
// ---------- BADAN (rig coords) ----------
function teePath(g, bw) { g.beginPath(); g.moveTo(-0.11 * bw, 1.47); g.bezierCurveTo(-0.27 * bw, 1.45, -0.345 * bw, 1.3, -0.335 * bw, 1.05); g.bezierCurveTo(-0.335 * bw, 0.92, -0.33 * bw, 0.84, -0.31 * bw, 0.78); g.arcTo(-0.3 * bw, 0.7, -0.15 * bw, 0.7, 0.16); g.lineTo(0.15 * bw, 0.7); g.arcTo(0.3 * bw, 0.7, 0.31 * bw, 0.78, 0.16); g.bezierCurveTo(0.33 * bw, 0.84, 0.335 * bw, 0.92, 0.335 * bw, 1.05); g.bezierCurveTo(0.345 * bw, 1.3, 0.27 * bw, 1.45, 0.11 * bw, 1.47); g.closePath(); }
function vestPath(g, bw) { g.beginPath(); g.moveTo(-0.16 * bw, 1.46); g.bezierCurveTo(-0.3 * bw, 1.43, -0.32 * bw, 1.2, -0.3 * bw, 1.0); g.bezierCurveTo(-0.29 * bw, 0.88, -0.26 * bw, 0.78, -0.25 * bw, 0.74); g.arcTo(-0.2 * bw, 0.68, 0, 0.67, 0.07); g.arcTo(0, 0.665, 0.2 * bw, 0.7, 0.14); g.lineTo(0.22 * bw, 0.72); g.lineTo(0.25 * bw, 0.74); g.bezierCurveTo(0.26 * bw, 0.78, 0.29 * bw, 0.88, 0.3 * bw, 1.0); g.bezierCurveTo(0.32 * bw, 1.2, 0.3 * bw, 1.43, 0.16 * bw, 1.46); g.closePath(); }
function bodyTex(o) {
  const bw = o.bw || 1, T = o.top, B = o.bottom;
  return part(1.6, 1.6, 0.9, g => {
    g.scale(bw, 1);
    if (B.kind === 'pants' && !o.stick) { // celana: dua kaki lebar sampai sepatu (digambar di tekstur badan agar menyatu)
      for (const s of [-1, 1]) { rp(g, [[s * 0.02, 0.76], [s * 0.3, 0.76], [s * 0.285, 0.06], [s * 0.04, 0.06]], 0.07); g.fillStyle = B.color; g.fill(); ink(g, 0.045); g.fillStyle = 'rgba(0,0,0,0.18)'; if (s > 0) { g.beginPath(); g.rect(0.16, 0.07, 0.12, 0.66); g.fill(); } }
      g.strokeStyle = 'rgba(255,255,255,0.1)'; g.lineWidth = 0.012; g.beginPath(); g.moveTo(-0.15, 0.6); g.lineTo(-0.15, 0.1); g.stroke(); }
    if (B.kind === 'long' && !o.traceBody) { const top = 0.8, hem = o.stick ? 0.5 : 0.1; const sp = () => rp(g, [[-0.3, top], [0.3, top], [0.345, hem], [0, hem - 0.025], [-0.345, hem]], 0.075);
      sp(); g.fillStyle = B.color; g.fill(); g.save(); sp(); g.clip(); { const sg = g.createLinearGradient(0, 0.8, 0, 0.1); sg.addColorStop(0, 'rgba(255,255,255,0.1)'); sg.addColorStop(1, 'rgba(0,0,20,0.3)'); g.fillStyle = sg; g.fillRect(-0.5, 0, 1, 1); } g.strokeStyle = B.line || 'rgba(200,205,255,0.7)'; g.lineWidth = 0.011; for (const [x0, x1] of [[-0.17, -0.2], [-0.02, -0.03], [0.1, 0.13], [0.22, 0.26]]) { g.beginPath(); g.moveTo(x0, top - 0.02); g.lineTo(x1, hem); g.stroke(); } g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0.14, 0, 0.3, 1); g.restore(); sp(); ink(g, 0.05); }
    const P = o.traceBody ? ((gg, b) => spline(gg, EGG.map(p => [p[0] * (o.bodyW || 0.62) * b, (o.stick ? 0.72 : 0.6) + p[1] * (o.bodyH || 0.9)]))) : T.kind === 'vest' ? vestPath : teePath;
    P(g, 1); g.fillStyle = T.color; g.fill(); g.save(); P(g, 1); g.clip();
    g.fillStyle = shade(T.color, T.kind === 'vest' ? 0.72 : 0.9); g.beginPath(); g.ellipse(0.35, 1.05, 0.22, 0.6, 0, 0, 7); g.fill(); g.restore();
    g.save(); P(g, 1); g.clip(); const lg = g.createLinearGradient(-0.3, 1.4, 0.3, 0.7); lg.addColorStop(0, 'rgba(255,255,255,0.14)'); lg.addColorStop(0.5, 'rgba(0,0,0,0)'); lg.addColorStop(1, 'rgba(8,10,40,0.34)'); g.fillStyle = lg; g.fillRect(-0.5, 0.6, 1, 1); g.restore();
    if (o.traceBody) { const bb = o.stick ? 0.72 : 0.6, sy = bb + (o.bodyH || 0.9) * 0.30; g.save(); P(g, 1); g.clip(); g.fillStyle = B.color; g.fillRect(-0.5, 0.5, 1, sy - 0.5); const sg = g.createLinearGradient(0, sy, 0, bb); sg.addColorStop(0, 'rgba(0,0,0,0.0)'); sg.addColorStop(1, 'rgba(0,0,30,0.28)'); g.fillStyle = sg; g.fillRect(-0.5, 0.5, 1, sy - 0.5);
      g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0.14, 0.5, 0.3, sy - 0.5);
      if (B.kind === 'long') { g.strokeStyle = B.line || 'rgba(200,205,255,0.7)'; g.lineWidth = 0.011; for (const x of [-0.2, -0.07, 0.06, 0.19]) { g.beginPath(); g.moveTo(x, sy - 0.02); g.lineTo(x * 1.1, 0.58); g.stroke(); } }
      else { g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 0.011; g.beginPath(); g.moveTo(-0.1, sy - 0.03); g.lineTo(-0.1, 0.6); g.stroke(); }
      g.strokeStyle = INK; g.lineWidth = 0.02; g.beginPath(); g.moveTo(-0.4, sy); g.lineTo(0.4, sy); g.stroke(); g.restore(); }
    P(g, 1); g.lineWidth = o.traceBody ? 0.05 : 0.085; g.strokeStyle = '#1d1c40'; g.stroke(); ink(g, o.traceBody ? 0.04 : 0.05);
    g.save(); if (o.traceBody && o.stick) { const sx = (o.bodyW || 0.62) / 0.67, syy = (o.bodyH || 0.9) / 0.77; g.translate(0, 0.72 - 0.7 * syy); g.scale(sx, syy); }
    if (T.kind === 'tee') { g.strokeStyle = '#b4b8c6'; g.lineWidth = 0.02; g.beginPath(); g.arc(0, 1.44, 0.1, Math.PI * 1.08, Math.PI * 1.92, false); g.stroke(); }
    if (T.kind === 'vest') { g.fillStyle = '#c9a56e'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 0.015, 1.41); g.lineTo(s * 0.14, 1.43); g.lineTo(s * 0.115, 1.32); g.lineTo(s * 0.02, 1.36); g.closePath(); g.fill(); ink(g, 0.016); }
      g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 0.012; g.beginPath(); g.moveTo(0, 1.38); g.lineTo(0, 0.7); g.stroke();
      g.strokeStyle = shade(T.color, 0.55); g.lineWidth = 0.014; g.beginPath(); g.moveTo(-0.19, 1.2); g.lineTo(-0.19, 1.08); g.lineTo(-0.07, 1.08); g.lineTo(-0.07, 1.2); g.stroke(); g.beginPath(); g.moveTo(-0.19, 1.2); g.lineTo(-0.07, 1.2); g.stroke();
      g.fillStyle = '#fbf6e4'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(0.015, 1.28 - i * 0.158, 0.019, 0, 7); g.fill(); ink(g, 0.007); } }
    g.restore();
  }, [0.006, (o.seed || 1) + 7]);
}
function limbTex(len, w, col, bow, sleeve) {
  return part(0.5, len + 0.3, 0, g => { const top = len / 2, bot = -len / 2; const p = () => { g.beginPath(); g.moveTo(0, top); g.quadraticCurveTo(bow, 0, 0, bot); };
    p(); g.strokeStyle = shade(col, 0.45); g.lineWidth = w + 0.016; g.stroke(); p(); g.strokeStyle = col; g.lineWidth = w; g.stroke();
    if (sleeve) { const e = top - len * sleeve.frac, q = () => { g.beginPath(); g.moveTo(0, top + 0.02); g.lineTo(bow * 0.2, e); }; q(); g.strokeStyle = INK; g.lineWidth = 0.11; g.stroke(); q(); g.strokeStyle = sleeve.color; g.lineWidth = 0.082; g.stroke(); } });
}
const handTex = skin => part(0.25, 0.25, 0, g => { g.fillStyle = shade(skin, 0.8); g.beginPath(); g.arc(0, 0, 0.05, 0, 7); g.fill(); });
const shoeTex = (c, top) => part(0.5, 0.25, 0, g => { g.fillStyle = c; g.beginPath(); g.ellipse(0.02, 0, 0.14, 0.045, 0, 0, 7); g.fill(); ink(g, 0.036); g.strokeStyle = top; g.lineWidth = 0.02; g.beginPath(); g.moveTo(-0.08, 0.035); g.quadraticCurveTo(0.04, 0.05, 0.12, 0.02); g.stroke(); });

export function makeChar3(o) {
  const S = o.scale || 1, bw = o.bw || 1, root = new THREE.Group(), rig = new THREE.Group(); root.add(rig); rig.scale.setScalar(S);
  const T = o.top, B = o.bottom, c = { root, rig }, AL = 0.4, LL = 0.34;
  const arm = (s) => { const up = new THREE.Group(); up.position.set(s * 0.255 * bw, 1.38, 0.04); rig.add(up);
    const cv = document.createElement('canvas'); const AP = 300; cv.width = cv.height = Math.ceil(2.2 * AP); const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    up.add(plane(tex, 2.2, 2.2, 0, 0, 0));
    const A = { up, low: { rotation: { z: 0 } }, s, ang: [0, 0], draw(hx, hy, bow) { const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.translate(cv.width / 2, cv.height / 2); g.scale(AP, -AP); g.lineCap = g.lineJoin = 'round';
      const dx = hx, dy = hy, len = Math.hypot(dx, dy) || 1; let nx = -dy / len, ny = dx / len; if (nx * s < 0) { nx = -nx; ny = -ny; } const cx = dx / 2 + nx * bow, cy = dy / 2 + ny * bow;
      const pt = t => [(1 - t) * (1 - t) * 0 + 2 * (1 - t) * t * cx + t * t * dx, 2 * (1 - t) * t * cy + t * t * dy + 0];
      const path = (t0, t1) => { g.beginPath(); for (let i = 0; i <= 24; i++) { const [x, y] = pt(t0 + (t1 - t0) * i / 24); i ? g.lineTo(x, y) : g.moveTo(x, y); } };
      if (o.stick) { path(0, 1); g.strokeStyle = INK; g.lineWidth = 0.06; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(dx, dy, 0.075, 0, 7); g.fill(); tex.needsUpdate = true; return; }
      path(0, 1); g.strokeStyle = shade(o.skin, 0.45); g.lineWidth = 0.066; g.stroke(); path(0, 1); g.strokeStyle = o.skin; g.lineWidth = 0.05; g.stroke();
      if (T.sleeve) { path(-0.02, 0.26); g.strokeStyle = INK; g.lineWidth = 0.088; g.stroke(); path(-0.02, 0.26); g.strokeStyle = shade(T.color, 0.86); g.lineWidth = 0.062; g.stroke(); }
      g.fillStyle = shade(o.skin, 0.45); g.beginPath(); g.arc(dx, dy, 0.058, 0, 7); g.fill(); g.fillStyle = o.skin; g.beginPath(); g.arc(dx, dy, 0.048, 0, 7); g.fill(); tex.needsUpdate = true; },
      set(a1, a2) { A.ang = [a1, a2]; const e = [AL * Math.sin(a1), -AL * Math.cos(a1)], h = [e[0] + AL * Math.sin(a1 + a2), e[1] - AL * Math.cos(a1 + a2)]; A.draw(h[0], h[1], 0.17); } };
    return A; };
  const leg = (s) => { const up = new THREE.Group(); up.position.set(s * 0.14 * bw, 0.72, 0.005 + (s > 0 ? 0.001 : 0)); rig.add(up);
    
    const low = new THREE.Group(); low.position.set(0, -LL, 0); up.add(low); 
    if (o.stick) up.add(plane(part(0.3, 1.6, 0, g => { g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 0.04; g.beginPath(); g.moveTo(0, 0.02); g.lineTo(0, -(o.legLen || 0.66) + 0.01); g.stroke(); }), 0.3, 1.6, 0.0, 0, 0));
    else low.add(plane(shoeTex(o.shoe || '#f6f4ee', o.shoeTop || '#2a63c8'), 0.5, 0.25, 0.03, s * 0.01, -LL + 0.03)); return { up, low }; };
  c.legA = leg(-1); c.legB = leg(1);
  c.torso = new THREE.Group(); c.torso.position.set(0, 0.72, 0.02); rig.add(c.torso); const bodyPlane = plane(bodyTex(o), 1.6, 1.6, 0, 0, 0.9 - 0.72); c.torso.add(bodyPlane);
  c.armA = arm(-1); c.armB = arm(1);
  c.head = new THREE.Group(); c.torso.add(c.head); c.head.position.set(0, 1.42 - 0.72, 0.05);
  c.headMesh = plane(headTex(o), 1.3, 1.3, 0, 0, 0.4); c.headMesh.scale.setScalar(0.88); c.head.add(c.headMesh); c.o = o; c.exprCache = {};
  c.setExpr = (eyes, mouth) => { const k = eyes + mouth; if (!c.exprCache[k]) c.exprCache[k] = headTex({ ...o, eyes, mouth }); c.headMesh.material.map = c.exprCache[k]; c.headMesh.material.needsUpdate = true; };
  if (o.stick) { const H = o.bodyH || 0.9, dy = (o.legLen || 0.66) - 0.72; for (const l of [c.legA, c.legB]) l.up.position.y += dy; c.torso.position.y += dy; c.head.position.y = H;
    for (const a of [c.armA, c.armB]) { a.up.position.y = 0.72 + dy + H * 0.86; a.up.position.x = a.s * (o.bodyW || 0.62) * 0.42; a.up.scale.setScalar(0.6); } }
  c.pose = p => { rig.position.y = p.hipY || 0; c.torso.rotation.z = p.lean || 0; c.head.rotation.z = p.tilt || 0;
    for (const k of ['armA', 'armB']) if (p[k]) c[k].set(p[k][0], p[k][1]);
    for (const k of ['legA', 'legB']) if (p[k]) { c[k].up.rotation.z = p[k][0]; c[k].low.rotation.z = p[k][1]; } return c; };
  c.hold = (a, tex, w, h, ox, oy, rot = 0) => { const m = plane(tex, w, h, 0.004, ox, oy); m.rotation.z = rot; c[a].up.add(m); };
  c.pose({ armA: [-0.28, 0.55], armB: [0.28, -0.55] }); return c;
}
